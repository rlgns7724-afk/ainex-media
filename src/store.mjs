/**
 * In-memory demo store for the local/Workers-demo API.
 *
 * Production mapping (Supabase PostgreSQL):
 *   teams, team_usage_limits, coaching_sessions, messages, milestones, usage_ledger
 * In production the worker should replace this store with:
 *   - Supabase service-role queries for writes/ledger
 *   - atomic RPC/transaction for daily + monthly counters
 *   - Durable Object / KV for hot per-minute rate limits and lockouts
 */

const round6 = (value) => Math.round((Number(value) || 0) * 1_000_000) / 1_000_000;
const round2 = (value) => Math.round((Number(value) || 0) * 100) / 100;
const round1 = (value) => Math.round((Number(value) || 0) * 10) / 10;

function utcMonthKey(date) {
  return date.toISOString().slice(0, 7);
}

function utcDayKey(date) {
  return date.toISOString().slice(0, 10);
}

export function createStore(seed, { now = () => new Date() } = {}) {
  const teams = new Map();
  const questionLogs = [];
  const codeIndex = new Map();
  let nextLogNumber = 1;

  for (const input of seed.teams ?? []) {
    const team = {
      ...input,
      monthCostUsd: Number(input.monthCostUsd ?? 0),
      todayRequests: Number(input.todayRequests ?? 0),
      monthKey: utcMonthKey(now()),
      dayKey: utcDayKey(now()),
      createdAt: input.createdAt ?? now().toISOString()
    };
    teams.set(team.id, team);
  }

  for (const log of seed.questionLogs ?? []) {
    questionLogs.push({
      promptTokens: 0,
      completionTokens: 0,
      costUsd: 0,
      ...log,
      id: log.id ?? `seed_${nextLogNumber++}`
    });
  }
  questionLogs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  function rollover(team) {
    const current = now();
    const month = utcMonthKey(current);
    if (team.monthKey !== month) {
      team.monthKey = month;
      team.monthCostUsd = 0;
    }
    const day = utcDayKey(current);
    if (team.dayKey !== day) {
      team.dayKey = day;
      team.todayRequests = 0;
    }
  }

  function setCodeIndex(index) {
    codeIndex.clear();
    for (const [hash, teamId] of index) codeIndex.set(hash, teamId);
  }

  function findTeamByCodeHash(hash) {
    const teamId = codeIndex.get(hash);
    return teamId ? teams.get(teamId) : null;
  }

  function getTeam(teamId) {
    return teams.get(teamId) ?? null;
  }

  function getMonthCost(team) {
    rollover(team);
    return team.monthCostUsd;
  }

  function teamSnapshot(team) {
    rollover(team);
    const remainingToday = Math.max(0, team.dailyRequestLimit - team.todayRequests);
    const remainingBudgetUsd = Math.max(0, team.monthlyBudgetUsd - team.monthCostUsd);
    const budgetUsedPct =
      team.monthlyBudgetUsd > 0 ? Math.min(100, round1((team.monthCostUsd / team.monthlyBudgetUsd) * 100)) : 100;

    return {
      team: { id: team.id, name: team.name },
      limits: {
        dailyRequestLimit: team.dailyRequestLimit,
        monthlyBudgetUsd: team.monthlyBudgetUsd,
        ratePerMinute: team.ratePerMinute
      },
      usage: {
        todayRequests: team.todayRequests,
        remainingToday,
        monthlyCostUsd: round6(team.monthCostUsd),
        remainingBudgetUsd: round6(remainingBudgetUsd),
        budgetUsedPct
      },
      period: { dayKey: team.dayKey, monthKey: team.monthKey }
    };
  }

  function recordSuccessfulStream(team, { question, requestId, sessionId, promptTokens, completionTokens, costUsd, createdAt }) {
    rollover(team);
    const cost = round6(costUsd);
    team.todayRequests += 1;
    team.monthCostUsd = round6(team.monthCostUsd + cost);
    questionLogs.unshift({
      id: requestId,
      teamId: team.id,
      sessionId,
      question: String(question).slice(0, 500),
      createdAt: (createdAt ?? now()).toISOString(),
      promptTokens,
      completionTokens,
      costUsd: cost
    });
    if (questionLogs.length > 500) questionLogs.length = 500;
  }

  function dashboard() {
    const rows = [];
    const teamById = new Map();
    for (const team of teams.values()) {
      rollover(team);
      teamById.set(team.id, team);
      const logs = questionLogs.filter((log) => log.teamId === team.id);
      const lastActivityAt = logs.length
        ? logs.reduce((latest, log) => (new Date(log.createdAt) > new Date(latest) ? log.createdAt : latest), logs[0].createdAt)
        : team.createdAt;
      rows.push({
        teamId: team.id,
        teamName: team.name,
        memberCount: team.memberCount ?? 0,
        sessionCount: team.sessionCount ?? 0,
        questionCount: logs.length,
        progressPct: round1(team.progressPct ?? 0),
        monthCostUsd: round6(team.monthCostUsd),
        monthlyBudgetUsd: round2(team.monthlyBudgetUsd),
        budgetUsedPct:
          team.monthlyBudgetUsd > 0 ? Math.min(100, round1((team.monthCostUsd / team.monthlyBudgetUsd) * 100)) : 100,
        lastActivityAt
      });
    }

    const totalMonthCostUsd = round6(rows.reduce((sum, row) => sum + row.monthCostUsd, 0));
    const totalMonthlyBudgetUsd = round2(rows.reduce((sum, row) => sum + row.monthlyBudgetUsd, 0));
    const totalQuestions = rows.reduce((sum, row) => sum + row.questionCount, 0);

    const recentQuestions = questionLogs.slice(0, 50).map((log) => ({
      id: log.id,
      teamId: log.teamId,
      teamName: teamById.get(log.teamId)?.name ?? 'Unknown team',
      sessionId: log.sessionId,
      question: log.question,
      createdAt: log.createdAt,
      promptTokens: log.promptTokens ?? 0,
      completionTokens: log.completionTokens ?? 0,
      costUsd: round6(log.costUsd)
    }));

    return {
      generatedAt: now().toISOString(),
      readOnly: true,
      summary: {
        teamCount: rows.length,
        totalQuestions,
        totalMonthCostUsd,
        totalMonthlyBudgetUsd,
        avgProgressPct: rows.length ? round1(rows.reduce((sum, row) => sum + row.progressPct, 0) / rows.length) : 0
      },
      teams: rows,
      recentQuestions
    };
  }

  function demoTeams() {
    return Array.from(teams.values()).map((team) => ({
      id: team.id,
      name: team.name,
      teamCode: team.demoCode,
      dailyRequestLimit: team.dailyRequestLimit,
      monthlyBudgetUsd: team.monthlyBudgetUsd
    }));
  }

  return {
    teams,
    questionLogs,
    setCodeIndex,
    findTeamByCodeHash,
    getTeam,
    getMonthCost,
    rollover,
    teamSnapshot,
    recordSuccessfulStream,
    dashboard,
    demoTeams
  };
}
