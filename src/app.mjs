/**
 * Framework-agnostic API application (Web Standards Request/Response).
 * Runs directly in Cloudflare Workers (src/worker.mjs) and Node (server.mjs).
 */

import { normalizeConfig, providerConfigured } from './config.mjs';
import { defaultSeed } from './seed.mjs';
import { createStore } from './store.mjs';
import {
  TeamCodeLockout,
  SlidingWindowLimiter,
  extractBearerToken,
  extractClientIp,
  hashTeamCode,
  sha256Hex,
  signToken,
  verifyToken
} from './auth.mjs';
import { formatSse } from './sse.mjs';
import { openProviderStream, ProviderConfigError, UpstreamError } from './providers.mjs';

const textEncoder = new TextEncoder();

function roundUsd(value) {
  return Math.round((Number(value) || 0) * 1_000_000) / 1_000_000;
}

function costOf(promptTokens, completionTokens, config) {
  return (promptTokens * config.priceInputPerMtok + completionTokens * config.priceOutputPerMtok) / 1_000_000;
}

function secondsUntilUtcMidnight(date) {
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1));
  return Math.max(1, Math.ceil((next.getTime() - date.getTime()) / 1000));
}

function resolveCors(request, config, url) {
  const origin = request.headers.get('origin');
  if (!origin) return { allowed: true, origin: null };
  if (origin === url.origin) return { allowed: true, origin };
  if (config.allowedOrigins.includes('*') || config.allowedOrigins.includes(origin)) {
    return { allowed: true, origin };
  }
  return { allowed: false, origin };
}

function corsHeaders(origin) {
  if (!origin) return {};
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type',
    'access-control-expose-headers': 'retry-after, x-request-id',
    vary: 'Origin'
  };
}

function jsonResponse(data, status, origin, extraHeaders = {}) {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...corsHeaders(origin)
  });
  for (const [key, value] of Object.entries(extraHeaders)) headers.set(key, value);
  return new Response(JSON.stringify(data), { status, headers });
}

function errorResponse(status, code, origin, fields = {}, extraHeaders = {}) {
  return jsonResponse({ error: code, ...fields }, status, origin, extraHeaders);
}

async function readJson(request, maxBytes) {
  const length = Number(request.headers.get('content-length') || 0);
  if (length && length > maxBytes) return { ok: false, status: 413, code: 'payload_too_large' };
  let text;
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400, code: 'invalid_body' };
  }
  if (textEncoder.encode(text).length > maxBytes) return { ok: false, status: 413, code: 'payload_too_large' };
  if (!text.trim()) return { ok: false, status: 400, code: 'empty_body' };
  try {
    const value = JSON.parse(text);
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      return { ok: false, status: 400, code: 'invalid_json' };
    }
    return { ok: true, value };
  } catch {
    return { ok: false, status: 400, code: 'invalid_json' };
  }
}

export async function createApp(options = {}) {
  const config = normalizeConfig(options.env ?? {});
  const nowDate = options.now ?? (() => new Date());
  const nowMs = () => nowDate().getTime();
  const seed = options.seed ?? defaultSeed(nowDate());
  const store = createStore(seed, { now: nowDate });

  const codeIndex = new Map();
  for (const team of store.teams.values()) {
    if (!team.demoCode) continue;
    const hash = await hashTeamCode(team.demoCode, config.teamCodePepper);
    team.codeHash = hash;
    codeIndex.set(hash, team.id);
  }
  store.setCodeIndex(codeIndex);

  const lockout = new TeamCodeLockout({
    maxFailures: config.lockoutMaxFailures,
    windowMs: config.lockoutWindowMs,
    lockMs: config.lockoutDurationMs,
    now: nowMs
  });
  const rateLimiter = new SlidingWindowLimiter({ windowMs: 60_000, now: nowMs });

  async function requireAuth(request, roles, origin) {
    const token = extractBearerToken(request);
    if (!token) {
      return {
        error: errorResponse(401, 'missing_token', origin, {}, { 'www-authenticate': 'Bearer' })
      };
    }
    const verified = await verifyToken(token, config.sessionSecret, nowMs());
    if (!verified.valid) {
      const code = verified.reason === 'expired' ? 'token_expired' : 'invalid_token';
      return { error: errorResponse(401, code, origin, {}, { 'www-authenticate': 'Bearer' }) };
    }
    if (!roles.includes(verified.payload.role)) {
      return { error: errorResponse(403, 'forbidden_role', origin) };
    }
    return { payload: verified.payload };
  }

  async function handleHealth(origin) {
    return jsonResponse(
      {
        ok: true,
        service: 'ai-coach-backend-starter',
        mode: config.aiProvider,
        providerConfigured: providerConfigured(config),
        demoMode: config.demoMode,
        sessionSecretFromEnv: config.sessionSecretFromEnv,
        time: nowDate().toISOString()
      },
      200,
      origin
    );
  }

  function handleDemoConfig(origin) {
    if (!config.demoMode) return errorResponse(404, 'not_found', origin);
    return jsonResponse(
      {
        demoMode: true,
        mentorDemoLogin: true,
        mode: config.aiProvider,
        teams: store.demoTeams()
      },
      200,
      origin
    );
  }

  async function handleTeamCode(request, origin) {
    const parsed = await readJson(request, config.maxBodyBytes);
    if (!parsed.ok) return errorResponse(parsed.status, parsed.code, origin);
    const { teamCode } = parsed.value;
    if (typeof teamCode !== 'string' || !teamCode.trim() || teamCode.length > 64) {
      return errorResponse(400, 'invalid_team_code', origin);
    }

    const ip = extractClientIp(request);
    const ipKey = await sha256Hex(`${config.ipHashSalt}:${ip}`);
    const before = lockout.status(ipKey);
    if (before.locked) {
      return errorResponse(
        429,
        'team_code_locked',
        origin,
        { retryAfterSeconds: before.retryAfterSeconds },
        { 'retry-after': String(before.retryAfterSeconds) }
      );
    }

    const hash = await hashTeamCode(teamCode, config.teamCodePepper);
    const team = store.findTeamByCodeHash(hash);
    if (!team) {
      const after = lockout.fail(ipKey);
      if (after.locked) {
        return errorResponse(
          429,
          'team_code_locked',
          origin,
          { retryAfterSeconds: after.retryAfterSeconds },
          { 'retry-after': String(after.retryAfterSeconds) }
        );
      }
      return errorResponse(401, 'invalid_team_code', origin, { remainingAttempts: after.remainingAttempts });
    }

    lockout.reset(ipKey);
    const nowSeconds = Math.floor(nowMs() / 1000);
    const expiresAtSeconds = nowSeconds + config.sessionTtlSeconds;
    const token = await signToken(
      {
        sub: `team:${team.id}`,
        role: 'team',
        teamId: team.id,
        iat: nowSeconds,
        exp: expiresAtSeconds
      },
      config.sessionSecret
    );

    return jsonResponse(
      {
        token,
        tokenType: 'Bearer',
        expiresAt: new Date(expiresAtSeconds * 1000).toISOString(),
        ...store.teamSnapshot(team)
      },
      200,
      origin
    );
  }

  async function handleDemoMentor(request, origin) {
    if (!config.demoMode) return errorResponse(404, 'not_found', origin);
    const nowSeconds = Math.floor(nowMs() / 1000);
    const expiresAtSeconds = nowSeconds + 3600;
    const token = await signToken(
      { sub: 'mentor:demo', role: 'mentor', iat: nowSeconds, exp: expiresAtSeconds },
      config.sessionSecret
    );
    return jsonResponse(
      { token, tokenType: 'Bearer', expiresAt: new Date(expiresAtSeconds * 1000).toISOString(), demo: true },
      200,
      origin
    );
  }

  async function handleMe(request, origin) {
    const auth = await requireAuth(request, ['team'], origin);
    if (auth.error) return auth.error;
    const team = store.getTeam(auth.payload.teamId);
    if (!team) return errorResponse(401, 'invalid_token', origin);
    return jsonResponse(store.teamSnapshot(team), 200, origin);
  }

  async function handleCoachStream(request, origin) {
    const auth = await requireAuth(request, ['team'], origin);
    if (auth.error) return auth.error;
    const team = store.getTeam(auth.payload.teamId);
    if (!team) return errorResponse(401, 'invalid_token', origin);

    const parsed = await readJson(request, config.maxBodyBytes);
    if (!parsed.ok) return errorResponse(parsed.status, parsed.code, origin);
    const rawMessage = parsed.value.message;
    const message = typeof rawMessage === 'string' ? rawMessage.trim() : '';
    if (!message || message.length > config.maxMessageChars) {
      return errorResponse(400, 'invalid_message', origin, { maxChars: config.maxMessageChars });
    }
    const sessionId =
      typeof parsed.value.sessionId === 'string' && parsed.value.sessionId.trim()
        ? parsed.value.sessionId.trim().slice(0, 80)
        : `session-${team.id}`;

    const rate = rateLimiter.check(team.id, team.ratePerMinute || config.defaultRatePerMinute);
    if (!rate.allowed) {
      return errorResponse(
        429,
        'rate_limit_exceeded',
        origin,
        { retryAfterSeconds: rate.retryAfterSeconds },
        { 'retry-after': String(rate.retryAfterSeconds) }
      );
    }

    store.rollover(team);
    if (team.todayRequests >= team.dailyRequestLimit) {
      const retryAfter = secondsUntilUtcMidnight(nowDate());
      return errorResponse(
        429,
        'daily_limit_exceeded',
        origin,
        { retryAfterSeconds: retryAfter },
        { 'retry-after': String(retryAfter) }
      );
    }

    const estimatedPromptTokens = Math.ceil((message.length + config.systemPrompt.length) / 4);
    const reserveCostUsd = costOf(estimatedPromptTokens, config.maxOutputTokens, config);
    if (store.getMonthCost(team) + reserveCostUsd > team.monthlyBudgetUsd) {
      const now = nowDate();
      const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
      const retryAfter = Math.max(1, Math.ceil((nextMonth.getTime() - now.getTime()) / 1000));
      return errorResponse(
        402,
        'monthly_budget_exceeded',
        origin,
        { retryAfterSeconds: retryAfter, monthlyBudgetUsd: team.monthlyBudgetUsd },
        { 'retry-after': String(retryAfter) }
      );
    }
    rateLimiter.record(team.id);

    const requestId = crypto.randomUUID();
    const abortController = new AbortController();
    const onAbort = () => abortController.abort();
    if (request.signal.aborted) onAbort();
    else request.signal.addEventListener('abort', onAbort, { once: true });

    let opened;
    try {
      opened = await openProviderStream(config, { message, signal: abortController.signal });
    } catch (error) {
      request.signal.removeEventListener('abort', onAbort);
      if (error instanceof ProviderConfigError) {
        return errorResponse(503, 'provider_not_configured', origin, { provider: error.provider });
      }
      if (error instanceof UpstreamError) {
        const code = error.code === 'upstream_unreachable' ? 'upstream_unreachable' : 'upstream_error';
        return jsonResponse({ error: code, requestId, upstreamStatus: error.status || null }, 502, origin);
      }
      throw error;
    }

    const stream = new ReadableStream({
      start(controller) {
        const enqueue = (event, data) => {
          try {
            controller.enqueue(textEncoder.encode(formatSse(event, data)));
          } catch {
            /* stream was cancelled by the client */
          }
        };

        (async () => {
          let fullText = '';
          let usage = { promptTokens: 0, completionTokens: 0 };
          let finishedNormally = false;
          try {
            if (abortController.signal.aborted) return;
            enqueue('start', {
              requestId,
              sessionId,
              mode: config.aiProvider,
              model: opened.model,
              mock: config.aiProvider === 'mock',
              at: nowDate().toISOString()
            });

            for await (const item of opened.iterable) {
              if (abortController.signal.aborted) break;
              if (item.type === 'delta' && item.text) {
                fullText += item.text;
                enqueue('delta', { text: item.text });
              } else if (item.type === 'usage') {
                usage = {
                  promptTokens: Number(item.promptTokens) || 0,
                  completionTokens: Number(item.completionTokens) || 0
                };
              }
            }

            if (!abortController.signal.aborted) {
              const costUsd = roundUsd(costOf(usage.promptTokens, usage.completionTokens, config));
              store.recordSuccessfulStream(team, {
                question: message,
                requestId,
                sessionId,
                promptTokens: usage.promptTokens,
                completionTokens: usage.completionTokens,
                costUsd,
                createdAt: nowDate()
              });
              enqueue('usage', {
                promptTokens: usage.promptTokens,
                completionTokens: usage.completionTokens,
                costUsd,
                monthlyCostUsd: roundUsd(store.getMonthCost(team)),
                monthlyBudgetUsd: team.monthlyBudgetUsd
              });
              enqueue('done', { requestId, finishReason: 'stop', chars: fullText.length });
              finishedNormally = true;
            }
          } catch {
            if (!abortController.signal.aborted) {
              enqueue('error', { requestId, code: 'stream_interrupted' });
            }
          } finally {
            request.signal.removeEventListener('abort', onAbort);
            if (!finishedNormally) {
              try {
                await opened.iterable.return?.();
              } catch {
                /* ignore */
              }
            }
            try {
              controller.close();
            } catch {
              /* already closed/cancelled */
            }
          }
        })();
      },
      cancel() {
        abortController.abort();
      }
    });

    const headers = new Headers({
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      'x-content-type-options': 'nosniff',
      'x-accel-buffering': 'no',
      'x-request-id': requestId,
      ...corsHeaders(origin)
    });
    return new Response(stream, { status: 200, headers });
  }

  async function handleMentorDashboard(request, origin) {
    const auth = await requireAuth(request, ['mentor'], origin);
    if (auth.error) return auth.error;
    return jsonResponse(store.dashboard(), 200, origin);
  }

  async function routeApi(request, url, cors) {
    const origin = cors.origin;
    const path = url.pathname;
    const method = request.method;

    if (path === '/api/health') {
      if (method !== 'GET') return errorResponse(405, 'method_not_allowed', origin, {}, { allow: 'GET' });
      return handleHealth(origin);
    }
    if (path === '/api/demo/config') {
      if (method !== 'GET') return errorResponse(405, 'method_not_allowed', origin, {}, { allow: 'GET' });
      return handleDemoConfig(origin);
    }
    if (path === '/api/auth/team-code') {
      if (method !== 'POST') return errorResponse(405, 'method_not_allowed', origin, {}, { allow: 'POST' });
      return handleTeamCode(request, origin);
    }
    if (path === '/api/auth/demo-mentor') {
      if (method !== 'POST') return errorResponse(405, 'method_not_allowed', origin, {}, { allow: 'POST' });
      return handleDemoMentor(request, origin);
    }
    if (path === '/api/me') {
      if (method !== 'GET') return errorResponse(405, 'method_not_allowed', origin, {}, { allow: 'GET' });
      return handleMe(request, origin);
    }
    if (path === '/api/coach/stream') {
      if (method !== 'POST') return errorResponse(405, 'method_not_allowed', origin, {}, { allow: 'POST' });
      return handleCoachStream(request, origin);
    }
    if (path === '/api/mentor/dashboard') {
      if (method !== 'GET') return errorResponse(405, 'method_not_allowed', origin, {}, { allow: 'GET' });
      return handleMentorDashboard(request, origin);
    }
    return errorResponse(404, 'not_found', origin);
  }

  async function fetchHandler(request) {
    const url = new URL(request.url);
    const cors = resolveCors(request, config, url);

    if (!url.pathname.startsWith('/api/')) {
      return errorResponse(404, 'not_found', null);
    }
    if (!cors.allowed) return errorResponse(403, 'origin_not_allowed', null);
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...corsHeaders(cors.origin), 'access-control-max-age': '600' }
      });
    }
    try {
      return await routeApi(request, url, cors);
    } catch (error) {
      console.error('[api] unhandled error', error?.message || error);
      return errorResponse(500, 'internal_error', cors.origin);
    }
  }

  return { fetch: fetchHandler };
}
