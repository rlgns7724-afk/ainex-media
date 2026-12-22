/**
 * Zero-dependency auth primitives built on Web Crypto (Node 20+ and Cloudflare Workers).
 * - HS256 session tokens for the demo API
 * - SHA-256 team-code hashing (code is never stored in plain text in the store)
 * - Team code lockout + per-team sliding-window rate limiter
 */

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function bytesToBase64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlToBytes(value) {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Team codes are compared case-insensitively and hashed with a server-side pepper. */
export function normalizeTeamCode(code) {
  return String(code ?? '').trim().toUpperCase().replace(/\s+/g, '');
}

export async function hashTeamCode(code, pepper) {
  // PBKDF2-SHA256 (100k iterations) is available in both Node and Workers.
  // For a production system, Argon2id via a service is a reasonable upgrade.
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(normalizeTeamCode(code)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const salt = encoder.encode(`ai-coach-team-code:${pepper}`);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100_000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify'
  ]);
}

export async function signToken(payload, secret) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const head = bytesToBase64Url(encoder.encode(JSON.stringify(header)));
  const body = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const data = `${head}.${body}`;
  const key = await hmacKey(secret);
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  return `${data}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

export async function verifyToken(token, secret, nowMs = Date.now()) {
  if (typeof token !== 'string') return { valid: false, reason: 'malformed' };
  const parts = token.split('.');
  if (parts.length !== 3) return { valid: false, reason: 'malformed' };
  try {
    const key = await hmacKey(secret);
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(parts[2]),
      encoder.encode(`${parts[0]}.${parts[1]}`)
    );
    if (!ok) return { valid: false, reason: 'bad_signature' };
    const payload = JSON.parse(decoder.decode(base64UrlToBytes(parts[1])));
    if (typeof payload.exp !== 'number' || payload.exp * 1000 <= nowMs) {
      return { valid: false, reason: 'expired' };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false, reason: 'malformed' };
  }
}

export function extractBearerToken(request) {
  const header = request.headers.get('authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

export function extractClientIp(request) {
  const cf = request.headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  const real = request.headers.get('x-real-ip');
  if (real) return real.trim();
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'local';
}

/** Locks a key after repeated failed team-code attempts. */
export class TeamCodeLockout {
  constructor({ maxFailures = 5, windowMs = 10 * 60_000, lockMs = 15 * 60_000, now = () => Date.now() } = {}) {
    this.maxFailures = maxFailures;
    this.windowMs = windowMs;
    this.lockMs = lockMs;
    this.now = now;
    this.records = new Map();
  }

  status(key) {
    const record = this.records.get(key);
    if (!record) return { locked: false, remainingAttempts: this.maxFailures, retryAfterSeconds: 0 };
    const t = this.now();
    if (record.lockedUntil && record.lockedUntil > t) {
      return {
        locked: true,
        remainingAttempts: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((record.lockedUntil - t) / 1000))
      };
    }
    if ((record.lockedUntil && record.lockedUntil <= t) || t - record.firstFailureAt > this.windowMs) {
      this.records.delete(key);
      return { locked: false, remainingAttempts: this.maxFailures, retryAfterSeconds: 0 };
    }
    return {
      locked: false,
      remainingAttempts: Math.max(0, this.maxFailures - record.failures),
      retryAfterSeconds: 0
    };
  }

  fail(key) {
    const t = this.now();
    const existing = this.records.get(key);
    let record;
    if (!existing || (existing.lockedUntil && existing.lockedUntil <= t) || t - existing.firstFailureAt > this.windowMs) {
      record = { failures: 0, firstFailureAt: t, lockedUntil: 0 };
    } else {
      record = existing;
    }
    record.failures += 1;
    if (record.failures >= this.maxFailures) {
      record.lockedUntil = t + this.lockMs;
    }
    this.records.set(key, record);
    return this.status(key);
  }

  reset(key) {
    this.records.delete(key);
  }
}

/** Sliding-window limiter (per team, per minute). */
export class SlidingWindowLimiter {
  constructor({ windowMs = 60_000, now = () => Date.now() } = {}) {
    this.windowMs = windowMs;
    this.now = now;
    this.hits = new Map();
  }

  check(key, limit) {
    const t = this.now();
    const active = (this.hits.get(key) || []).filter((stamp) => stamp > t - this.windowMs);
    this.hits.set(key, active);
    if (active.length >= limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((active[0] + this.windowMs - t) / 1000))
      };
    }
    return { allowed: true, remaining: limit - active.length, retryAfterSeconds: 0 };
  }

  record(key) {
    const t = this.now();
    const active = (this.hits.get(key) || []).filter((stamp) => stamp > t - this.windowMs);
    active.push(t);
    this.hits.set(key, active);
  }
}
