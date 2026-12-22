const $ = (id) => document.getElementById(id);

class ApiError extends Error {
  constructor(status, payload = {}) {
    super(payload.error || `HTTP ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.code = payload.error || 'unknown_error';
    this.payload = payload;
  }
}

const state = {
  demoConfig: null,
  health: null,
  teamToken: null,
  teamSnapshot: null,
  mentorToken: null,
  streaming: false,
  streamAbort: null
};

async function api(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { accept: 'application/json' };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError(0, { error: 'network_error' });
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) throw new ApiError(response.status, payload || { error: 'http_error' });
  return payload;
}

function formatWait(seconds) {
  const value = Math.max(1, Number(seconds) || 0);
  if (value >= 60) return `${Math.ceil(value / 60)}분`;
  return `${value}초`;
}

function describeError(error) {
  if (!(error instanceof ApiError)) return '알 수 없는 오류가 발생했습니다.';
  const data = error.payload || {};
  switch (error.code) {
    case 'invalid_team_code':
      return `팀 코드가 올바르지 않습니다.${
        data.remainingAttempts !== undefined ? ` 남은 시도 ${data.remainingAttempts}회` : ''
      }`;
    case 'team_code_locked':
      return `시도가 너무 많아 잠겼습니다. ${formatWait(data.retryAfterSeconds)} 후 다시 시도해 주세요.`;
    case 'missing_token':
    case 'invalid_token':
    case 'token_expired':
      return '세션이 없거나 만료되었습니다. 팀 코드로 다시 입장해 주세요.';
    case 'forbidden_role':
      return '이 작업에 필요한 권한이 없습니다.';
    case 'rate_limit_exceeded':
      return `요청이 너무 빠릅니다. ${formatWait(data.retryAfterSeconds)} 후 다시 시도해 주세요.`;
    case 'daily_limit_exceeded':
      return '오늘 팀 요청 한도를 모두 사용했습니다. UTC 자정 이후 다시 사용할 수 있습니다.';
    case 'monthly_budget_exceeded':
      return '이번 달 팀 지출 상한에 도달했습니다. 관리자가 한도를 조정해야 합니다.';
    case 'provider_not_configured':
      return 'AI 제공자 키가 서버에 설정되지 않았습니다. AI_PROVIDER=mock으로 실행하거나 .env에 키를 추가해 주세요.';
    case 'upstream_error':
      return `AI 제공자 응답 오류입니다.${data.upstreamStatus ? ` (status ${data.upstreamStatus})` : ''}`;
    case 'upstream_unreachable':
      return 'AI 제공자에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';
    case 'invalid_message':
      return `질문은 1~${data.maxChars || 4000}자로 입력해 주세요.`;
    case 'origin_not_allowed':
      return '이 출처(Origin)에서는 API를 호출할 수 없습니다.';
    case 'payload_too_large':
      return '요청 본문이 너무 큽니다.';
    case 'network_error':
      return '서버에 연결하지 못했습니다. 로컬 서버가 실행 중인지 확인해 주세요.';
    default:
      return `요청을 처리하지 못했습니다. (${error.code})`;
  }
}

function showError(element, message) {
  element.textContent = message;
  element.hidden = false;
}

function clearError(element) {
  element.textContent = '';
  element.hidden = true;
}

function formatUsd(value, digits = 2) {
  return `$${(Number(value) || 0).toFixed(digits)}`;
}

function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(date);
}

function parseSseBlock(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  let event = 'message';
  const dataLines = [];
  for (const line of lines) {
    if (line.startsWith(':')) continue;
    if (line.startsWith('event:')) event = line.slice(6).trim();
    else if (line.startsWith('data:')) dataLines.push(line.slice(5).replace(/^ /, ''));
  }
  if (!dataLines.length) return null;
  try {
    return { event, data: JSON.parse(dataLines.join('\n')) };
  } catch {
    return null;
  }
}

function createBubble(role, text = '') {
  const bubble = document.createElement('div');
  bubble.className = `bubble bubble-${role}`;
  const roleLabel = document.createElement('span');
  roleLabel.className = 'bubble-role';
  roleLabel.textContent = role === 'user' ? 'You' : 'Coach';
  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  bubble.append(roleLabel, paragraph);
  const log = $('chatLog');
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
  return { bubble, paragraph };
}

function resetChatForTeam(teamName) {
  $('chatLog').replaceChildren();
  createBubble('assistant', `${teamName}에 연결되었습니다. 질문을 보내면 서버가 SSE로 토큰을 나눠 실시간으로 보내 줍니다.`);
}

function setTeamStatus(text, tone = '') {
  const el = $('teamStatus');
  el.textContent = text;
  el.classList.toggle('is-ok', tone === 'ok');
  el.classList.toggle('is-warn', tone === 'warn');
}

function renderTeamSnapshot(snapshot) {
  const { team, limits, usage } = snapshot;
  state.teamSnapshot = snapshot;
  $('usageCard').hidden = false;
  $('teamName').textContent = team.name;
  $('todayRequests').textContent = String(usage.todayRequests);
  $('dailyLimit').textContent = `/ ${limits.dailyRequestLimit}`;
  $('remainingToday').textContent = String(usage.remainingToday);
  $('monthlyCost').textContent = formatUsd(usage.monthlyCostUsd, 2);
  $('monthlyBudget').textContent = `/ ${formatUsd(limits.monthlyBudgetUsd, 2)}`;
  $('budgetBar').value = Math.min(100, Number(usage.budgetUsedPct) || 0);
  $('budgetPct').textContent = `${usage.budgetUsedPct}%`;
}

async function loadHealth() {
  const badge = $('healthBadge');
  try {
    const health = await api('/api/health');
    state.health = health;
    if (!health.providerConfigured) {
      badge.textContent = `${health.mode} · 키 미설정`;
      badge.className = 'pill pill-rose';
    } else if (health.mode === 'mock') {
      badge.textContent = 'mock 모드 · 키 없이 체험';
      badge.className = 'pill pill-indigo';
    } else {
      badge.textContent = `${health.mode} 모드 · 서버 키 연결됨`;
      badge.className = 'pill pill-emerald';
    }
  } catch (error) {
    badge.textContent = '서버 연결 실패';
    badge.className = 'pill pill-rose';
  }
}

async function loadDemoConfig() {
  const hints = $('codeHints');
  try {
    const config = await api('/api/demo/config');
    state.demoConfig = config;
    hints.replaceChildren();
    for (const team of config.teams) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip chip-code';
      button.textContent = team.teamCode;
      button.title = `${team.name} 데모 코드`;
      button.addEventListener('click', () => {
        $('teamCodeInput').value = team.teamCode;
        $('teamCodeInput').focus();
      });
      hints.appendChild(button);
    }
    if (!$('teamCodeInput').value && config.teams.length) {
      $('teamCodeInput').value = config.teams[0].teamCode;
    }
  } catch {
    hints.hidden = true;
  }
}

async function loginTeam(code) {
  clearError($('teamError'));
  const button = $('teamLoginBtn');
  button.disabled = true;
  setTeamStatus('팀 코드 확인 중…');
  try {
    const data = await api('/api/auth/team-code', { method: 'POST', body: { teamCode: code } });
    state.teamToken = data.token;
    renderTeamSnapshot(data);
    setTeamStatus(`${data.team.name} 팀으로 연결되었습니다. 세션은 ${formatDateTime(data.expiresAt)}까지 유효합니다.`, 'ok');
    $('sendBtn').disabled = false;
    $('streamMeta').textContent = `${data.team.name} 연결됨 · 질문을 보내면 SSE 스트림이 시작됩니다.`;
    $('streamError').hidden = true;
    resetChatForTeam(data.team.name);
  } catch (error) {
    setTeamStatus('입장하지 못했습니다.', 'warn');
    showError($('teamError'), describeError(error));
  } finally {
    button.disabled = false;
  }
}

async function sendMessage(message) {
  if (!state.teamToken) {
    showError($('streamError'), '먼저 팀 코드로 입장해 주세요.');
    return;
  }
  if (state.streaming) return;
  clearError($('streamError'));

  createBubble('user', message);
  const { bubble, paragraph } = createBubble('assistant', '');
  bubble.classList.add('is-streaming');
  state.streaming = true;
  state.streamAbort = new AbortController();
  $('sendBtn').disabled = true;
  $('stopBtn').hidden = false;
  $('messageInput').disabled = true;
  $('streamMeta').textContent = '스트림 연결 중…';

  const startedAt = performance.now();
  let firstTokenMs = null;
  let meta = { model: '', requestId: '' };
  let usage = null;
  let finished = false;

  try {
    const response = await fetch('/api/coach/stream', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'text/event-stream',
        authorization: `Bearer ${state.teamToken}`
      },
      body: JSON.stringify({ message, sessionId: 'demo-session' }),
      signal: state.streamAbort.signal
    });

    if (!response.ok) {
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      throw new ApiError(response.status, payload || { error: 'http_error' });
    }
    if (!response.body) throw new ApiError(502, { error: 'stream_interrupted' });

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, '\n');
      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const raw = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        boundary = buffer.indexOf('\n\n');
        const event = parseSseBlock(raw);
        if (!event) continue;
        if (event.event === 'start') {
          meta = { model: event.data.model || '', requestId: event.data.requestId || '' };
          $('streamMeta').textContent = `모델 ${meta.model} · 스트리밍 시작…`;
        } else if (event.event === 'delta') {
          if (firstTokenMs === null) firstTokenMs = Math.round(performance.now() - startedAt);
          paragraph.textContent += event.data.text || '';
          $('chatLog').scrollTop = $('chatLog').scrollHeight;
        } else if (event.event === 'usage') {
          usage = event.data;
        } else if (event.event === 'done') {
          finished = true;
        } else if (event.event === 'error') {
          throw new ApiError(502, { error: event.data.code || 'stream_interrupted' });
        }
      }
    }

    const tail = parseSseBlock(buffer);
    if (tail?.event === 'done') finished = true;
    if (!finished) throw new ApiError(502, { error: 'stream_interrupted' });

    const totalMs = Math.round(performance.now() - startedAt);
    const foot = document.createElement('span');
    foot.className = 'bubble-foot';
    foot.textContent = `${meta.model || 'model'} · 첫 토큰 ${firstTokenMs ?? '—'}ms · 총 ${totalMs}ms · ${
      usage?.promptTokens ?? 0
    }+${usage?.completionTokens ?? 0} tokens · ${formatUsd(usage?.costUsd ?? 0, 6)} · ${
      meta.requestId ? meta.requestId.slice(0, 8) : ''
    }`;
    bubble.appendChild(foot);
    $('streamMeta').textContent = `완료 · ${meta.model} · SSE 이벤트로 실시간 수신`;
  } catch (error) {
    if (error?.name === 'AbortError') {
      paragraph.textContent += '\n\n(사용자가 중단했습니다)';
      $('streamMeta').textContent = '스트림이 중단되었습니다.';
    } else {
      if (!paragraph.textContent) paragraph.textContent = '응답을 받지 못했습니다.';
      bubble.classList.add('is-error');
      showError($('streamError'), describeError(error));
      $('streamMeta').textContent = '스트림 오류';
    }
  } finally {
    bubble.classList.remove('is-streaming');
    state.streaming = false;
    state.streamAbort = null;
    $('stopBtn').hidden = true;
    $('sendBtn').disabled = !state.teamToken;
    $('messageInput').disabled = false;
    if (state.teamToken) {
      try {
        const snapshot = await api('/api/me', { token: state.teamToken });
        renderTeamSnapshot(snapshot);
      } catch {
        /* usage refresh is best-effort */
      }
    }
  }
}

function createCell(text, className = '') {
  const cell = document.createElement('td');
  if (className) cell.className = className;
  cell.textContent = text;
  return cell;
}

function renderDashboard(data) {
  const summary = data.summary;
  $('sumTeams').textContent = String(summary.teamCount);
  $('sumQuestions').textContent = String(summary.totalQuestions);
  $('sumCost').textContent = formatUsd(summary.totalMonthCostUsd, 2);
  $('sumBudget').textContent = `/ ${formatUsd(summary.totalMonthlyBudgetUsd, 2)}`;
  $('sumProgress').textContent = `${summary.avgProgressPct}%`;
  $('mentorUpdatedAt').textContent = `마지막 갱신 ${formatDateTime(data.generatedAt)} · 읽기 전용`;

  const teamsBody = $('teamsTableBody');
  teamsBody.replaceChildren();
  for (const team of data.teams) {
    const tr = document.createElement('tr');
    tr.appendChild(createCell(team.teamName, 'team-name-cell'));

    const progressTd = document.createElement('td');
    const wrap = document.createElement('div');
    wrap.className = 'progress-cell';
    const progress = document.createElement('progress');
    progress.className = `progress ${
      team.progressPct >= 80 ? 'progress-emerald' : team.progressPct >= 50 ? '' : 'progress-amber'
    }`;
    progress.max = 100;
    progress.value = Math.min(100, Math.max(0, team.progressPct));
    progress.textContent = `${team.progressPct}%`;
    const pct = document.createElement('span');
    pct.textContent = `${team.progressPct}%`;
    wrap.append(progress, pct);
    progressTd.appendChild(wrap);
    tr.appendChild(progressTd);

    tr.appendChild(createCell(String(team.memberCount), 'num'));
    tr.appendChild(createCell(String(team.sessionCount), 'num'));
    tr.appendChild(createCell(String(team.questionCount), 'num'));
    tr.appendChild(createCell(`${formatUsd(team.monthCostUsd, 2)} / ${formatUsd(team.monthlyBudgetUsd, 2)}`, 'num'));
    tr.appendChild(createCell(formatDateTime(team.lastActivityAt), 'num'));
    teamsBody.appendChild(tr);
  }
  if (!data.teams.length) {
    const tr = document.createElement('tr');
    const td = createCell('배정된 팀이 없습니다.', 'empty-cell');
    td.colSpan = 7;
    tr.appendChild(td);
    teamsBody.appendChild(tr);
  }

  const questionsBody = $('questionsTableBody');
  questionsBody.replaceChildren();
  for (const log of data.recentQuestions) {
    const tr = document.createElement('tr');
    tr.appendChild(createCell(formatDateTime(log.createdAt), 'num'));
    tr.appendChild(createCell(log.teamName, 'team-name-cell'));

    const questionTd = document.createElement('td');
    questionTd.className = 'q-cell';
    const span = document.createElement('span');
    span.textContent = log.question;
    span.title = log.question;
    questionTd.appendChild(span);
    tr.appendChild(questionTd);

    tr.appendChild(createCell(`${log.promptTokens} / ${log.completionTokens}`, 'num'));
    tr.appendChild(createCell(formatUsd(log.costUsd, 6), 'num'));
    questionsBody.appendChild(tr);
  }
  if (!data.recentQuestions.length) {
    const tr = document.createElement('tr');
    const td = createCell('아직 기록된 질문이 없습니다.', 'empty-cell');
    td.colSpan = 5;
    tr.appendChild(td);
    questionsBody.appendChild(tr);
  }
}

async function ensureMentorToken(force = false) {
  if (state.mentorToken && !force) return state.mentorToken;
  try {
    const data = await api('/api/auth/demo-mentor', { method: 'POST' });
    state.mentorToken = data.token;
    clearError($('mentorError'));
    return state.mentorToken;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      showError(
        $('mentorError'),
        '이 서버는 DEMO_MODE=false로 실행 중입니다. 운영 환경에서는 Supabase Auth가 발급한 멘토 JWT로 /api/mentor/dashboard를 호출합니다.'
      );
    } else {
      showError($('mentorError'), describeError(error));
    }
    throw error;
  }
}

async function loadMentorDashboard() {
  try {
    const token = await ensureMentorToken();
    const data = await api('/api/mentor/dashboard', { token });
    renderDashboard(data);
    $('mentorRefreshBtn').disabled = false;
    clearError($('mentorError'));
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) {
      showError($('mentorError'), describeError(error));
    }
  }
}

function bindEvents() {
  $('teamForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const code = $('teamCodeInput').value.trim();
    if (code) loginTeam(code);
  });

  $('chatForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const input = $('messageInput');
    const message = input.value.trim();
    if (!message) return;
    if (!state.teamToken) {
      showError($('streamError'), '먼저 팀 코드로 입장해 주세요.');
      return;
    }
    input.value = '';
    sendMessage(message);
  });

  $('messageInput').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      $('chatForm').requestSubmit();
    }
  });

  $('stopBtn').addEventListener('click', () => {
    state.streamAbort?.abort();
  });

  for (const button of document.querySelectorAll('[data-prompt]')) {
    button.addEventListener('click', () => {
      const input = $('messageInput');
      input.value = button.dataset.prompt || '';
      input.focus();
    });
  }

  const selectTab = (which) => {
    const mentor = which === 'mentor';
    $('tabMentee').classList.toggle('is-active', !mentor);
    $('tabMentor').classList.toggle('is-active', mentor);
    $('tabMentee').setAttribute('aria-selected', String(!mentor));
    $('tabMentor').setAttribute('aria-selected', String(mentor));
    $('menteePanel').hidden = mentor;
    $('mentorPanel').hidden = !mentor;
    if (mentor) loadMentorDashboard();
  };
  $('tabMentee').addEventListener('click', () => selectTab('mentee'));
  $('tabMentor').addEventListener('click', () => selectTab('mentor'));

  $('mentorLoadBtn').addEventListener('click', async () => {
    state.mentorToken = null;
    $('mentorRefreshBtn').disabled = true;
    await loadMentorDashboard();
  });
  $('mentorRefreshBtn').addEventListener('click', loadMentorDashboard);
}

async function init() {
  bindEvents();
  await Promise.allSettled([loadHealth(), loadDemoConfig()]);
}

init();
