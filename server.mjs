/**
 * Zero-dependency Node server adapter (Node 20+).
 * Serves the API app from src/app.mjs and the static demo UI from public/.
 */

import http from 'node:http';
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { createApp } from './src/app.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_PUBLIC_DIR = path.join(__dirname, 'public');

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'content-length'
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

export function loadEnvFile(filePath = path.join(process.cwd(), '.env')) {
  if (!existsSync(filePath)) return;
  const contents = readFileSync(filePath, 'utf8');
  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(trimmed);
    if (!match) continue;
    const key = match[1];
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

async function readRequestBody(req, maxBytes = 1_000_000) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) return { ok: false };
    chunks.push(chunk);
  }
  return { ok: true, buffer: Buffer.concat(chunks) };
}

async function serveStatic(req, res, pathname, publicDir) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }
  if (decoded.includes('\0')) {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }
  const relative = decoded === '/' ? '/index.html' : decoded;
  const resolved = path.resolve(publicDir, `.${relative}`);
  if (resolved !== publicDir && !resolved.startsWith(publicDir + path.sep)) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  let file;
  try {
    file = await readFile(resolved);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  res.writeHead(200, {
    'content-type': MIME_TYPES[ext] || 'application/octet-stream',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'content-security-policy':
      "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
  });
  res.end(req.method === 'HEAD' ? undefined : file);
}

export function createNodeServer(app, { publicDir = DEFAULT_PUBLIC_DIR } = {}) {
  return http.createServer(async (req, res) => {
    try {
      const host = req.headers.host || '127.0.0.1';
      const url = new URL(req.url || '/', `http://${host}`);

      if (!url.pathname.startsWith('/api/')) {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8', allow: 'GET, HEAD' });
          res.end('Method not allowed');
          return;
        }
        await serveStatic(req, res, url.pathname, publicDir);
        return;
      }

      let body;
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        const result = await readRequestBody(req);
        if (!result.ok) {
          res.writeHead(413, { 'content-type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'payload_too_large' }));
          return;
        }
        body = result.buffer;
      }

      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (value === undefined || HOP_BY_HOP.has(key.toLowerCase())) continue;
        headers.set(key, Array.isArray(value) ? value.join(', ') : value);
      }

      const abortController = new AbortController();
      res.on('close', () => {
        if (!res.writableFinished) abortController.abort();
      });

      const webRequest = new Request(url, {
        method: req.method,
        headers,
        body: body && body.length > 0 ? body : undefined,
        signal: abortController.signal
      });

      const response = await app.fetch(webRequest);
      res.statusCode = response.status;
      for (const [key, value] of response.headers.entries()) res.setHeader(key, value);
      res.flushHeaders?.();

      if (
        req.method === 'HEAD' ||
        !response.body ||
        response.status === 204 ||
        response.status === 304
      ) {
        res.end();
        return;
      }

      const reader = response.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (res.destroyed) break;
          if (!res.write(value)) {
            await Promise.race([once(res, 'drain'), once(res, 'close')]);
          }
        }
      } catch {
        try {
          await reader.cancel();
        } catch {
          /* ignore */
        }
      } finally {
        try {
          reader.releaseLock();
        } catch {
          /* ignore */
        }
        if (!res.writableEnded) res.end();
      }
    } catch (error) {
      console.error('[server] request failed', error?.message || error);
      if (!res.headersSent) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'internal_error' }));
      } else if (!res.writableEnded) {
        res.end();
      }
    }
  });
}

export async function startNodeServer({ env = process.env, port = 8787, host = '127.0.0.1', app, publicDir } = {}) {
  const application = app ?? (await createApp({ env }));
  const server = createNodeServer(application, { publicDir });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.off('error', reject);
      resolve();
    });
  });
  const address = server.address();
  const actualPort = typeof address === 'object' && address ? address.port : port;
  const displayHost = host === '0.0.0.0' || host === '::' ? '127.0.0.1' : host;

  async function close() {
    await new Promise((resolve) => {
      server.close(() => resolve());
      server.closeAllConnections?.();
    });
  }

  return { server, port: actualPort, host, url: `http://${displayHost}:${actualPort}`, close };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMain) {
  loadEnvFile();
  const port = Number.parseInt(process.env.PORT || '8787', 10) || 8787;
  const host = process.env.HOST || '127.0.0.1';
  const app = await createApp({ env: process.env });
  const { url } = await startNodeServer({ app, port, host });
  const mode = (process.env.AI_PROVIDER || 'mock').toLowerCase();
  console.log(`AI Coach Backend Starter is running at ${url}`);
  console.log(`AI_PROVIDER=${mode}${mode === 'mock' ? ' (works with no API key)' : ''}`);
  console.log('Demo team codes: ALPHA-2026 / BRAVO-2026 / CHARLIE-2026');
  console.log('Press Ctrl+C to stop.');
}
