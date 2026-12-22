/**
 * Provider adapters: mock (zero-key local demo), OpenAI-compatible, and Anthropic.
 * API keys are read only from server env and are attached only to the upstream request.
 */

import { chunkText, parseSseStream } from './sse.mjs';

export class UpstreamError extends Error {
  constructor(status, code) {
    super(code);
    this.name = 'UpstreamError';
    this.status = status;
    this.code = code;
  }
}

export class ProviderConfigError extends Error {
  constructor(provider) {
    super(`Provider "${provider}" is selected but its API key is not configured.`);
    this.name = 'ProviderConfigError';
    this.provider = provider;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildMockCoachReply(message) {
  const snippet = message.replace(/\s+/g, ' ').trim().slice(0, 64);
  if (/[\uAC00-\uD7A3]/.test(message)) {
    return [
      `좋은 질문이에요. "${snippet}"에 대해 실전 순서로 정리해 드릴게요.`,
      '먼저 고객 5명에게 같은 질문을 직접 해 보고, 가장 자주 나온 답을 한 문장으로 적어 보세요.',
      '그 문장을 이번 주에 확인할 수 있는 작은 실험 하나로 바꾸고, 성공 기준 숫자를 정하세요.',
      '결과는 팀 세션에 남기고, 멘토 대시보드의 진행률에 반영하면 됩니다.',
      '오늘 바로 할 일은 고객 3명에게 연락해 질문 1개를 묻는 것입니다. 어떤 고객군부터 확인하고 싶으세요?'
    ].join('\n\n');
  }
  return [
    `Great question. Here is a simple, practical way to approach "${snippet}".`,
    'First, ask five customers the same question and write the most common answer in one sentence.',
    'Turn that sentence into one small experiment you can check this week, with a clear success number.',
    'Record the result in your team session so your mentor can follow your progress on the dashboard.',
    'Your next step today is to contact three customers and ask one focused question. Which customer group will you start with?'
  ].join('\n\n');
}

async function* mockIterable(message, config, signal) {
  const text = buildMockCoachReply(message);
  const chunks = chunkText(text, 16);
  let completionCharacters = 0;

  for (const chunk of chunks) {
    if (signal?.aborted) throw new UpstreamError(0, 'aborted');
    if (config.mockDelayMs > 0) await sleep(config.mockDelayMs);
    completionCharacters += chunk.length;
    yield { type: 'delta', text: chunk };
  }

  yield {
    type: 'usage',
    promptTokens: Math.ceil((message.length + config.systemPrompt.length) / 4),
    completionTokens: Math.max(1, Math.ceil(completionCharacters / 2.5))
  };
}

async function* openaiIterable(body, config, message) {
  let promptTokens = 0;
  let completionTokens = 0;
  let usageSeen = false;
  let completionCharacters = 0;

  for await (const event of parseSseStream(body)) {
    if (event.data.trim() === '[DONE]') break;
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      continue;
    }
    if (payload.error) throw new UpstreamError(502, 'upstream_stream_error');
    const delta = payload.choices?.[0]?.delta?.content;
    if (typeof delta === 'string' && delta.length > 0) {
      completionCharacters += delta.length;
      yield { type: 'delta', text: delta };
    }
    if (payload.usage) {
      promptTokens = Number(payload.usage.prompt_tokens) || 0;
      completionTokens = Number(payload.usage.completion_tokens) || 0;
      usageSeen = true;
    }
  }

  if (!usageSeen) {
    promptTokens = Math.ceil((message.length + config.systemPrompt.length) / 4);
    completionTokens = Math.max(1, Math.ceil(completionCharacters / 4));
  }
  yield { type: 'usage', promptTokens, completionTokens };
}

async function* anthropicIterable(body, config, message) {
  let promptTokens = 0;
  let completionTokens = 0;
  let completionCharacters = 0;

  for await (const event of parseSseStream(body)) {
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      continue;
    }
    if (payload.type === 'message_start') {
      promptTokens = Number(payload.message?.usage?.input_tokens) || 0;
    } else if (payload.type === 'content_block_delta') {
      const text = payload.delta?.text;
      if (typeof text === 'string' && text.length > 0) {
        completionCharacters += text.length;
        yield { type: 'delta', text };
      }
    } else if (payload.type === 'message_delta') {
      if (payload.usage?.output_tokens !== undefined) {
        completionTokens = Number(payload.usage.output_tokens) || 0;
      }
    } else if (payload.type === 'error') {
      throw new UpstreamError(502, 'upstream_stream_error');
    }
  }

  if (!promptTokens) promptTokens = Math.ceil((message.length + config.systemPrompt.length) / 4);
  if (!completionTokens) completionTokens = Math.max(1, Math.ceil(completionCharacters / 4));
  yield { type: 'usage', promptTokens, completionTokens };
}

export async function openProviderStream(config, { message, signal }) {
  if (config.aiProvider === 'mock') {
    return { provider: 'mock', model: 'mock-coach-v1', iterable: mockIterable(message, config, signal) };
  }

  if (config.aiProvider === 'openai') {
    if (!config.openaiApiKey) throw new ProviderConfigError('openai');
    const url = `${config.openaiBaseUrl}/chat/completions`;
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${config.openaiApiKey}`
        },
        body: JSON.stringify({
          model: config.openaiModel,
          stream: true,
          stream_options: { include_usage: true },
          max_tokens: config.maxOutputTokens,
          messages: [
            { role: 'system', content: config.systemPrompt },
            { role: 'user', content: message }
          ]
        }),
        signal
      });
    } catch {
      throw new UpstreamError(0, 'upstream_unreachable');
    }
    if (!response.ok || !response.body) {
      try {
        await response.body?.cancel();
      } catch {
        /* ignore */
      }
      throw new UpstreamError(response.status, 'upstream_error');
    }
    return { provider: 'openai', model: config.openaiModel, iterable: openaiIterable(response.body, config, message) };
  }

  if (config.aiProvider === 'anthropic') {
    if (!config.anthropicApiKey) throw new ProviderConfigError('anthropic');
    const url = `${config.anthropicBaseUrl}/messages`;
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': config.anthropicApiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: config.anthropicModel,
          max_tokens: config.maxOutputTokens,
          stream: true,
          system: config.systemPrompt,
          messages: [{ role: 'user', content: message }]
        }),
        signal
      });
    } catch {
      throw new UpstreamError(0, 'upstream_unreachable');
    }
    if (!response.ok || !response.body) {
      try {
        await response.body?.cancel();
      } catch {
        /* ignore */
      }
      throw new UpstreamError(response.status, 'upstream_error');
    }
    return {
      provider: 'anthropic',
      model: config.anthropicModel,
      iterable: anthropicIterable(response.body, config, message)
    };
  }

  throw new ProviderConfigError(config.aiProvider);
}
