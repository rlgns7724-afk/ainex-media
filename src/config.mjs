/**
 * Environment/config normalization shared by the Node server and Cloudflare Worker.
 * Nothing in here ever sends a secret back to the client.
 */

function randomHex(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function normalizeConfig(env = {}) {
  const raw = (key, fallback = '') => {
    const value = env[key];
    if (value === undefined || value === null || value === '') return fallback;
    return String(value);
  };
  const int = (key, fallback) => {
    const parsed = Number.parseInt(raw(key, String(fallback)), 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };
  const number = (key, fallback, { allowZero = false } = {}) => {
    const parsed = Number(raw(key, String(fallback)));
    if (!Number.isFinite(parsed)) return fallback;
    if (parsed < 0) return fallback;
    if (parsed === 0 && !allowZero) return fallback;
    return parsed;
  };

  const aiProvider = raw('AI_PROVIDER', 'mock').toLowerCase();
  if (!['mock', 'openai', 'anthropic'].includes(aiProvider)) {
    throw new Error(`Unsupported AI_PROVIDER "${aiProvider}". Use mock, openai, or anthropic.`);
  }

  const allowedOrigins = raw('ALLOWED_ORIGINS', '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  const sessionSecretFromEnv = Boolean(raw('SESSION_SECRET', ''));

  return Object.freeze({
    aiProvider,
    openaiApiKey: raw('OPENAI_API_KEY', ''),
    openaiBaseUrl: raw('OPENAI_BASE_URL', 'https://api.openai.com/v1').replace(/\/+$/, ''),
    openaiModel: raw('OPENAI_MODEL', 'gpt-4o-mini'),
    anthropicApiKey: raw('ANTHROPIC_API_KEY', ''),
    anthropicBaseUrl: raw('ANTHROPIC_BASE_URL', 'https://api.anthropic.com/v1').replace(/\/+$/, ''),
    anthropicModel: raw('ANTHROPIC_MODEL', 'claude-3-5-haiku-latest'),
    systemPrompt: raw(
      'COACH_SYSTEM_PROMPT',
      'You are a practical, encouraging startup coach for young entrepreneurs in Southeast Asia. Give concrete, step-by-step answers in the same language as the user. Keep answers focused and under 200 words.'
    ),
    maxOutputTokens: int('MAX_OUTPUT_TOKENS', 512),
    maxMessageChars: int('MAX_MESSAGE_CHARS', 4000),
    maxBodyBytes: int('MAX_BODY_BYTES', 16 * 1024),
    mockDelayMs: number('MOCK_DELAY_MS', 28, { allowZero: true }),
    priceInputPerMtok: number('PRICE_INPUT_PER_MTOK', 0.5, { allowZero: true }),
    priceOutputPerMtok: number('PRICE_OUTPUT_PER_MTOK', 1.5, { allowZero: true }),
    defaultRatePerMinute: int('DEFAULT_RATE_PER_MINUTE', 10),
    sessionSecret: raw('SESSION_SECRET', '') || randomHex(32),
    sessionSecretFromEnv,
    teamCodePepper: raw('TEAM_CODE_PEPPER', '') || randomHex(32),
    ipHashSalt: raw('IP_HASH_SALT', '') || randomHex(16),
    sessionTtlSeconds: int('SESSION_TTL_SECONDS', 3600),
    lockoutMaxFailures: int('LOCKOUT_MAX_FAILURES', 5),
    lockoutWindowMs: int('LOCKOUT_WINDOW_SECONDS', 600) * 1000,
    lockoutDurationMs: int('LOCKOUT_DURATION_SECONDS', 900) * 1000,
    demoMode: raw('DEMO_MODE', 'true').toLowerCase() !== 'false',
    allowedOrigins
  });
}

export function providerConfigured(config) {
  if (config.aiProvider === 'mock') return true;
  if (config.aiProvider === 'openai') return Boolean(config.openaiApiKey);
  if (config.aiProvider === 'anthropic') return Boolean(config.anthropicApiKey);
  return false;
}
