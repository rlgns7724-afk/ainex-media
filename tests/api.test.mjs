import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { createApp } from '../src/app.mjs';
import { defaultSeed } from '../src/seed.mjs';
import { startNodeServer } from '../server.mjs';

const FIXED_NOW = new Date('2026-12-22T06:00:00.000Z');
const TEST_SECRET = 'unit-test-session-secret-not-a-production-value-0123456789';
const BASE_ENV = {
  AI_PROVIDER: 'mock',
  MOCK_DELAY_MS: '0',
  SESSION_SECRET: TEST_SECRET,
  DEMO_MODE: 'true'
};

function parseSse(text) {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n\n')
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      let event = 'message';
      const dataLines = [];
      for (const line of block.split('\n')) {
        if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).replace(/^ /, ''));
      }
      return { event, data: dataLines.length ? JSON.parse(dataLines.join('\n')) : null };
    });
}

async function makeApp({ env = {}, seed, now } = {}) {
  return createApp({
    env: { ...BASE_ENV, ...env },
    seed: seed ?? defaultSeed(FIXED_NOW),
    now: now ?? (() => new Date(FIXED_NOW))
  });
}

function request(path, { method = 'GET', body, headers = {} } = {}) {
  const finalHeaders = new Headers(headers);
  let payload;
  if (body !== undefined) {
    finalHeaders.set('content-type', 'application/json');
    payload = JSON.stringify(body);
  }
  return new Request(`http://localhost${path}`, { method, headers: finalHeaders, body: payload });
}

async function login(app, teamCode = 'ALPHA-2026', ip = '203.0.113.10') {
  const response = await app.fetch(
    request('/api/auth/team-code', {
      method: 'POST',
      body: { teamCode },
      headers: { 'x-forwarded-for': ip }
    })
  );
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return { response, data };
}

async function streamRequest(app, token, message = '우리 팀의 첫 가격 실험을 어떻게 설계할까요?', extra = {}) {
  const response = await app.fetch(
    request('/api/coach/stream', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, ...extra.headers },
      body: { message, ...extra.body }
    })
  );
  const text = await response.text();
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/event-stream')) {
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
    return { response, text, events: json ? [{ event: 'json', data: json }] : [] };
  }
  return { response, text, events: text ? parseSse(text) : [] };
}

async function startFakeUpstream(handler) {
  const server = http.createServer(handler);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve))
  };
}

test('health and demo config respond without leaking secrets', async () => {
  const app = await makeApp();
  const healthRes = await app.fetch(request('/api/health'));
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  assert.equal(health.mode, 'mock');
  assert.equal(health.providerConfigured, true);
  assert.equal(health.demoMode, true);
  const healthText = JSON.stringify(health);
  assert.equal(healthText.includes(TEST_SECRET), false);

  const configRes = await app.fetch(request('/api/demo/config'));
  assert.equal(configRes.status, 200);
  const config = await configRes.json();
  assert.equal(config.demoMode, true);
  assert.deepEqual(
    config.teams.map((team) => team.teamCode),
    ['ALPHA-2026', 'BRAVO-2026', 'CHARLIE-2026']
  );
  assert.equal(JSON.stringify(config).includes(TEST_SECRET), false);
});

test('team code login: success, 401, 5-failure lockout, and unlock after clock passes', async () => {
  let current = new Date(FIXED_NOW);
  const app = await makeApp({ now: () => new Date(current) });
  const ip = '198.51.100.7';

  const ok = await login(app, 'alpha-2026', ip);
  assert.equal(ok.response.status, 200);
  assert.equal(ok.data.team.name, 'Team Alpha');
  assert.equal(ok.data.tokenType, 'Bearer');
  assert.ok(ok.data.token.split('.').length === 3);
  assert.equal(ok.data.limits.monthlyBudgetUsd, 5);

  const badIp = '198.51.100.8';
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const bad = await login(app, 'WRONG-CODE', badIp);
    assert.equal(bad.response.status, 401);
    assert.equal(bad.data.error, 'invalid_team_code');
    assert.equal(bad.data.remainingAttempts, 5 - attempt);
  }
  const fifth = await login(app, 'WRONG-CODE', badIp);
  assert.equal(fifth.response.status, 429);
  assert.equal(fifth.data.error, 'team_code_locked');
  assert.ok(fifth.data.retryAfterSeconds > 0);
  assert.ok(Number(fifth.response.headers.get('retry-after')) > 0);

  const stillLocked = await login(app, 'ALPHA-2026', badIp);
  assert.equal(stillLocked.response.status, 429);
  assert.equal(stillLocked.data.error, 'team_code_locked');

  current = new Date(current.getTime() + 901_000);
  const unlocked = await login(app, 'ALPHA-2026', badIp);
  assert.equal(unlocked.response.status, 200);
  assert.equal(unlocked.data.team.name, 'Team Alpha');
});

test('coach stream auth: 401 missing/invalid, 403 wrong role, 405 wrong method', async () => {
  const app = await makeApp();
  const { data: log } = await login(app);

  const missing = await app.fetch(request('/api/coach/stream', { method: 'POST', body: { message: 'hello' } }));
  assert.equal(missing.status, 401);
  assert.equal((await missing.json()).error, 'missing_token');
  assert.equal(missing.headers.get('www-authenticate'), 'Bearer');

  const invalid = await app.fetch(
    request('/api/coach/stream', {
      method: 'POST',
      headers: { authorization: 'Bearer abc.def.ghi' },
      body: { message: 'hello' }
    })
  );
  assert.equal(invalid.status, 401);
  assert.equal((await invalid.json()).error, 'invalid_token');

  const mentorRes = await app.fetch(request('/api/auth/demo-mentor', { method: 'POST' }));
  const mentor = await mentorRes.json();
  const wrongRole = await streamRequest(app, mentor.token, 'hello');
  assert.equal(wrongRole.response.status, 403);
  assert.equal(wrongRole.events[0].data.error, 'forbidden_role');

  const method = await app.fetch(
    request('/api/coach/stream', {
      method: 'GET',
      headers: { authorization: `Bearer ${log.token}` }
    })
  );
  assert.equal(method.status, 405);
  assert.equal(method.headers.get('allow'), 'POST');
});

test('Node HTTP server streams SSE chunks, updates usage and mentor dashboard, and serves the demo UI', async () => {
  const seed = defaultSeed(FIXED_NOW);
  const app = await makeApp({ env: { MOCK_DELAY_MS: '18' }, seed });
  const server = await startNodeServer({ app, port: 0, host: '127.0.0.1' });

  try {
    const home = await fetch(`${server.url}/`);
    assert.equal(home.status, 200);
    assert.match(home.headers.get('content-type'), /text\/html/);
    assert.match(home.headers.get('content-security-policy'), /default-src 'self'/);
    const html = await home.text();
    assert.match(html, /AI Coach Backend Starter/);
    assert.match(html, /멘토 대시보드/);

    const traversal = await fetch(`${server.url}/..%2f..%2fpackage.json`);
    assert.ok([403, 404].includes(traversal.status));

    const loginRes = await fetch(`${server.url}/api/auth/team-code`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.20' },
      body: JSON.stringify({ teamCode: 'ALPHA-2026' })
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();

    const question = '우리 팀의 첫 가격 실험을 어떻게 설계할까요?';
    const streamRes = await fetch(`${server.url}/api/coach/stream`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'text/event-stream',
        authorization: `Bearer ${loginData.token}`
      },
      body: JSON.stringify({ message: question, sessionId: 'session-alpha-pricing' })
    });
    assert.equal(streamRes.status, 200);
    assert.match(streamRes.headers.get('content-type'), /text\/event-stream/);
    assert.equal(streamRes.headers.get('cache-control'), 'no-cache, no-transform');
    assert.equal(streamRes.headers.get('x-accel-buffering'), 'no');

    const reader = streamRes.body.getReader();
    const decoder = new TextDecoder();
    const readTimes = [];
    let bodyText = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      readTimes.push(Date.now());
      bodyText += decoder.decode(value, { stream: true });
    }
    bodyText += decoder.decode();
    const events = parseSse(bodyText);
    const deltas = events.filter((event) => event.event === 'delta');
    assert.ok(deltas.length >= 5, `expected several delta events, got ${deltas.length}`);
    assert.ok(readTimes.length >= 2, 'expected response to arrive in multiple chunks');
    assert.equal(events[0].event, 'start');
    assert.equal(events[0].data.mode, 'mock');
    assert.equal(events[0].data.mock, true);
    const assembled = deltas.map((event) => event.data.text).join('');
    assert.ok(assembled.length > 100);
    assert.ok(assembled.includes('가격 실험'));
    const usageEvent = events.find((event) => event.event === 'usage');
    assert.ok(usageEvent.data.promptTokens > 0);
    assert.ok(usageEvent.data.completionTokens > 0);
    assert.ok(usageEvent.data.costUsd > 0);
    assert.equal(events.at(-1).event, 'done');
    assert.equal(events.at(-1).data.finishReason, 'stop');

    const meRes = await fetch(`${server.url}/api/me`, {
      headers: { authorization: `Bearer ${loginData.token}` }
    });
    const me = await meRes.json();
    assert.equal(me.usage.todayRequests, 1);
    assert.equal(me.usage.remainingToday, 49);
    assert.ok(me.usage.monthlyCostUsd > 1.84);

    const mentorRes = await fetch(`${server.url}/api/auth/demo-mentor`, { method: 'POST' });
    const mentor = await mentorRes.json();
    const dashboardRes = await fetch(`${server.url}/api/mentor/dashboard`, {
      headers: { authorization: `Bearer ${mentor.token}` }
    });
    assert.equal(dashboardRes.status, 200);
    const dashboard = await dashboardRes.json();
    assert.equal(dashboard.readOnly, true);
    assert.equal(dashboard.summary.teamCount, 3);
    assert.equal(dashboard.summary.totalQuestions, 9);
    const alpha = dashboard.teams.find((team) => team.teamName === 'Team Alpha');
    assert.equal(alpha.questionCount, 4);
    assert.equal(dashboard.recentQuestions[0].question, question);
    assert.equal(dashboard.recentQuestions[0].teamName, 'Team Alpha');
  } finally {
    await server.close();
  }
});

test('per-team rate limit blocks the third request when limit is 2 per minute', async () => {
  const seed = defaultSeed(FIXED_NOW);
  seed.teams.find((team) => team.id === 'team_alpha').ratePerMinute = 2;
  const app = await makeApp({ seed });
  const { data: log } = await login(app);

  assert.equal((await streamRequest(app, log.token)).response.status, 200);
  assert.equal((await streamRequest(app, log.token)).response.status, 200);
  const third = await streamRequest(app, log.token);
  assert.equal(third.response.status, 429);
  assert.equal(third.events[0].data.error, 'rate_limit_exceeded');
  assert.ok(Number(third.response.headers.get('retry-after')) > 0);
});

test('daily request limit returns 429 daily_limit_exceeded', async () => {
  const seed = defaultSeed(FIXED_NOW);
  seed.teams.find((team) => team.id === 'team_alpha').dailyRequestLimit = 1;
  const app = await makeApp({ seed });
  const { data: log } = await login(app);

  assert.equal((await streamRequest(app, log.token)).response.status, 200);
  const second = await streamRequest(app, log.token);
  assert.equal(second.response.status, 429);
  assert.equal(second.events[0].data.error, 'daily_limit_exceeded');
  assert.ok(Number(second.response.headers.get('retry-after')) > 0);

  const me = await (await app.fetch(request('/api/me', { headers: { authorization: `Bearer ${log.token}` } }))).json();
  assert.equal(me.usage.todayRequests, 1);
  assert.equal(me.usage.remainingToday, 0);
});

test('monthly budget ceiling returns 402 before calling the provider', async () => {
  const seed = defaultSeed(FIXED_NOW);
  const alpha = seed.teams.find((team) => team.id === 'team_alpha');
  alpha.monthlyBudgetUsd = 5;
  alpha.monthCostUsd = 4.9999;
  const app = await makeApp({ seed });
  const { data: log } = await login(app);

  const blocked = await streamRequest(app, log.token);
  assert.equal(blocked.response.status, 402);
  assert.equal(blocked.events[0].data.error, 'monthly_budget_exceeded');
  assert.equal(blocked.events[0].data.monthlyBudgetUsd, 5);

  const me = await (await app.fetch(request('/api/me', { headers: { authorization: `Bearer ${log.token}` } }))).json();
  assert.equal(me.usage.todayRequests, 0);
  assert.equal(me.usage.monthlyCostUsd, 4.9999);
});

test('input validation and CORS preflight/origin enforcement', async () => {
  const app = await makeApp({ env: { ALLOWED_ORIGINS: 'https://app.example.com' } });
  const { data: log } = await login(app);

  const empty = await streamRequest(app, log.token, '   ');
  assert.equal(empty.response.status, 400);
  assert.equal(empty.events[0].data.error, 'invalid_message');

  const tooLong = await streamRequest(app, log.token, 'a'.repeat(4001));
  assert.equal(tooLong.response.status, 400);

  const invalidJsonRes = await app.fetch(
    new Request('http://localhost/api/coach/stream', {
      method: 'POST',
      headers: { authorization: `Bearer ${log.token}`, 'content-type': 'application/json' },
      body: '{not-json'
    })
  );
  assert.equal(invalidJsonRes.status, 400);
  assert.equal((await invalidJsonRes.json()).error, 'invalid_json');

  const largeRes = await app.fetch(
    request('/api/coach/stream', {
      method: 'POST',
      headers: { authorization: `Bearer ${log.token}` },
      body: { message: 'x'.repeat(20_000) }
    })
  );
  assert.equal(largeRes.status, 413);
  assert.equal((await largeRes.json()).error, 'payload_too_large');

  const preflightBad = await app.fetch(
    request('/api/coach/stream', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } })
  );
  assert.equal(preflightBad.status, 403);
  assert.equal(preflightBad.headers.get('access-control-allow-origin'), null);

  const preflightGood = await app.fetch(
    request('/api/coach/stream', { method: 'OPTIONS', headers: { origin: 'https://app.example.com' } })
  );
  assert.equal(preflightGood.status, 204);
  assert.equal(preflightGood.headers.get('access-control-allow-origin'), 'https://app.example.com');

  const goodOrigin = await streamRequest(app, log.token, 'CORS test', {
    headers: { origin: 'https://app.example.com' }
  });
  assert.equal(goodOrigin.response.status, 200);
  assert.equal(goodOrigin.response.headers.get('access-control-allow-origin'), 'https://app.example.com');

  const badOrigin = await streamRequest(app, log.token, 'CORS test', {
    headers: { origin: 'https://evil.example' }
  });
  assert.equal(badOrigin.response.status, 403);
  assert.equal(badOrigin.events[0].data.error, 'origin_not_allowed');
});

test('OpenAI-compatible upstream: key stays server-side, deltas pass through, usage is recorded, errors are safe', async () => {
  const key = 'sk-test-openai-key-for-unit-test';
  const seen = [];
  let mode = 'ok';
  const upstream = await startFakeUpstream(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    seen.push({ headers: req.headers, body });

    if (mode === 'error') {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: { message: `invalid key ${key}` } }));
      return;
    }
    if (mode === 'mid-error') {
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      res.write('data: {"choices":[{"delta":{"content":"partial"}}]}\n\n');
      res.end('data: {"error":{"message":"stream broke"}}\n\n');
      return;
    }
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    res.write('data: {"choices":[{"delta":{"content":"Hello "}}]}\n\n');
    res.write('data: {"choices":[{"delta":{"content":"from upstream"}}]}\n\n');
    res.write('data: {"choices":[],"usage":{"prompt_tokens":12,"completion_tokens":4}}\n\n');
    res.end('data: [DONE]\n\n');
  });

  try {
    const app = await makeApp({
      env: {
        AI_PROVIDER: 'openai',
        OPENAI_API_KEY: key,
        OPENAI_BASE_URL: upstream.url,
        OPENAI_MODEL: 'test-model',
        MOCK_DELAY_MS: '0'
      }
    });
    const { data: log } = await login(app);

    const first = await streamRequest(app, log.token, 'How should I price my service?');
    assert.equal(first.response.status, 200);
    assert.equal(first.text.includes(key), false);
    for (const [, value] of first.response.headers.entries()) assert.equal(String(value).includes(key), false);
    const deltas = first.events.filter((event) => event.event === 'delta').map((event) => event.data.text);
    assert.deepEqual(deltas, ['Hello ', 'from upstream']);
    const usage = first.events.find((event) => event.event === 'usage').data;
    assert.equal(usage.promptTokens, 12);
    assert.equal(usage.completionTokens, 4);
    assert.equal(usage.costUsd, 0.000012);
    assert.equal(first.events.at(-1).event, 'done');

    assert.equal(seen.length, 1);
    assert.equal(seen[0].headers.authorization, `Bearer ${key}`);
    assert.equal(seen[0].body.stream, true);
    assert.equal(seen[0].body.model, 'test-model');
    assert.deepEqual(seen[0].body.stream_options, { include_usage: true });
    assert.equal(seen[0].body.messages[0].role, 'system');
    assert.equal(seen[0].body.messages[1].content, 'How should I price my service?');

    mode = 'error';
    const failed = await streamRequest(app, log.token, 'This should fail upstream');
    assert.equal(failed.response.status, 502);
    assert.equal(failed.events[0].data.error, 'upstream_error');
    assert.equal(failed.events[0].data.upstreamStatus, 401);
    assert.equal(failed.text.includes(key), false);

    mode = 'mid-error';
    const partial = await streamRequest(app, log.token, 'This breaks midway');
    assert.equal(partial.response.status, 200);
    assert.ok(partial.events.some((event) => event.event === 'delta'));
    assert.ok(partial.events.some((event) => event.event === 'error'));
    assert.equal(partial.events.some((event) => event.event === 'done'), false);

    const me = await (await app.fetch(request('/api/me', { headers: { authorization: `Bearer ${log.token}` } }))).json();
    assert.equal(me.usage.todayRequests, 1, 'only the completed stream should count');
  } finally {
    await upstream.close();
  }
});

test('Anthropic upstream: x-api-key header, event parsing, and key not leaked', async () => {
  const key = 'sk-ant-test-key-for-unit-test';
  const seen = [];
  const upstream = await startFakeUpstream(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    seen.push({ headers: req.headers, body: JSON.parse(Buffer.concat(chunks).toString('utf8')) });
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    res.write('event: message_start\ndata: {"type":"message_start","message":{"usage":{"input_tokens":9}}}\n\n');
    res.write('event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Hi "}}\n\n');
    res.write('event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"there"}}\n\n');
    res.write('event: message_delta\ndata: {"type":"message_delta","usage":{"output_tokens":5}}\n\n');
    res.end('event: message_stop\ndata: {"type":"message_stop"}\n\n');
  });

  try {
    const app = await makeApp({
      env: {
        AI_PROVIDER: 'anthropic',
        ANTHROPIC_API_KEY: key,
        ANTHROPIC_BASE_URL: upstream.url,
        ANTHROPIC_MODEL: 'claude-test',
        MOCK_DELAY_MS: '0'
      }
    });
    const { data: log } = await login(app);
    const result = await streamRequest(app, log.token, 'Give me a short tip');
    assert.equal(result.response.status, 200);
    assert.equal(result.text.includes(key), false);
    const deltas = result.events.filter((event) => event.event === 'delta').map((event) => event.data.text);
    assert.deepEqual(deltas, ['Hi ', 'there']);
    const usage = result.events.find((event) => event.event === 'usage').data;
    assert.equal(usage.promptTokens, 9);
    assert.equal(usage.completionTokens, 5);
    assert.equal(usage.costUsd, 0.000012);
    assert.equal(result.events.at(-1).event, 'done');

    assert.equal(seen.length, 1);
    assert.equal(seen[0].headers['x-api-key'], key);
    assert.equal(seen[0].headers['anthropic-version'], '2023-06-01');
    assert.equal(seen[0].body.stream, true);
    assert.equal(seen[0].body.model, 'claude-test');
    assert.equal(seen[0].body.messages[0].content, 'Give me a short tip');
  } finally {
    await upstream.close();
  }
});

test('provider config errors return 503 and DEMO_MODE=false disables demo endpoints', async () => {
  const unconfigured = await makeApp({ env: { AI_PROVIDER: 'openai', OPENAI_API_KEY: '' } });
  const { data: log } = await login(unconfigured);
  const result = await streamRequest(unconfigured, log.token);
  assert.equal(result.response.status, 503);
  assert.equal(result.events[0].data.error, 'provider_not_configured');

  const noDemo = await makeApp({ env: { DEMO_MODE: 'false' } });
  const demoConfig = await noDemo.fetch(request('/api/demo/config'));
  assert.equal(demoConfig.status, 404);
  const demoMentor = await noDemo.fetch(request('/api/auth/demo-mentor', { method: 'POST' }));
  assert.equal(demoMentor.status, 404);
  const teamLogin = await login(noDemo, 'ALPHA-2026');
  assert.equal(teamLogin.response.status, 200);
});

test('mentor dashboard requires mentor role and rejects writes (read-only)', async () => {
  const app = await makeApp();
  const noAuth = await app.fetch(request('/api/mentor/dashboard'));
  assert.equal(noAuth.status, 401);

  const { data: log } = await login(app);
  const asTeam = await app.fetch(
    request('/api/mentor/dashboard', { headers: { authorization: `Bearer ${log.token}` } })
  );
  assert.equal(asTeam.status, 403);
  assert.equal((await asTeam.json()).error, 'forbidden_role');

  const mentorRes = await app.fetch(request('/api/auth/demo-mentor', { method: 'POST' }));
  const mentor = await mentorRes.json();
  const dashboardRes = await app.fetch(
    request('/api/mentor/dashboard', { headers: { authorization: `Bearer ${mentor.token}` } })
  );
  assert.equal(dashboardRes.status, 200);
  const dashboard = await dashboardRes.json();
  assert.equal(dashboard.readOnly, true);
  assert.equal(dashboard.summary.teamCount, 3);
  assert.equal(dashboard.summary.totalQuestions, 8);
  assert.equal(dashboard.teams.length, 3);
  assert.equal(dashboard.recentQuestions.length, 8);
  assert.ok(dashboard.teams.every((team) => team.monthCostUsd > 0));

  const write = await app.fetch(
    request('/api/mentor/dashboard', {
      method: 'POST',
      headers: { authorization: `Bearer ${mentor.token}`, 'content-type': 'application/json' },
      body: { teamId: 'team_alpha', progressPct: 100 }
    })
  );
  assert.equal(write.status, 405);
  assert.equal(write.headers.get('allow'), 'GET');
});
