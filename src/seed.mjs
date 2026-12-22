/**
 * In-memory demo data. In production these rows live in Supabase PostgreSQL
 * (see supabase/schema.sql); the field names below mirror that schema.
 */

export function defaultSeed(now = new Date()) {
  const ago = (minutes) => new Date(now.getTime() - minutes * 60_000).toISOString();

  return {
    teams: [
      {
        id: 'team_alpha',
        name: 'Team Alpha',
        demoCode: 'ALPHA-2026',
        dailyRequestLimit: 50,
        monthlyBudgetUsd: 5.0,
        ratePerMinute: 10,
        monthCostUsd: 1.84,
        todayRequests: 0,
        memberCount: 4,
        sessionCount: 6,
        progressPct: 66.7,
        createdAt: ago(5 * 24 * 60)
      },
      {
        id: 'team_bravo',
        name: 'Team Bravo',
        demoCode: 'BRAVO-2026',
        dailyRequestLimit: 40,
        monthlyBudgetUsd: 5.0,
        ratePerMinute: 10,
        monthCostUsd: 2.76,
        todayRequests: 0,
        memberCount: 3,
        sessionCount: 4,
        progressPct: 42.5,
        createdAt: ago(4 * 24 * 60)
      },
      {
        id: 'team_charlie',
        name: 'Team Charlie',
        demoCode: 'CHARLIE-2026',
        dailyRequestLimit: 30,
        monthlyBudgetUsd: 4.0,
        ratePerMinute: 8,
        monthCostUsd: 0.91,
        todayRequests: 0,
        memberCount: 3,
        sessionCount: 5,
        progressPct: 83.3,
        createdAt: ago(3 * 24 * 60)
      }
    ],
    questionLogs: [
      {
        id: 'seed_q1',
        teamId: 'team_alpha',
        sessionId: 'session-alpha-pricing',
        question: 'How do I validate pricing with my first 10 customers?',
        createdAt: ago(18),
        promptTokens: 210,
        completionTokens: 340,
        costUsd: 0.000615
      },
      {
        id: 'seed_q2',
        teamId: 'team_charlie',
        sessionId: 'session-charlie-pitch',
        question: 'Can you help me shorten my pitch to 30 seconds?',
        createdAt: ago(54),
        promptTokens: 180,
        completionTokens: 260,
        costUsd: 0.00048
      },
      {
        id: 'seed_q3',
        teamId: 'team_bravo',
        sessionId: 'session-bravo-interviews',
        question: 'Who should I interview first for my new service?',
        createdAt: ago(125),
        promptTokens: 190,
        completionTokens: 300,
        costUsd: 0.000545
      },
      {
        id: 'seed_q4',
        teamId: 'team_alpha',
        sessionId: 'session-alpha-pricing',
        question: 'What is a simple way to test if customers will pay?',
        createdAt: ago(260),
        promptTokens: 230,
        completionTokens: 360,
        costUsd: 0.000655
      },
      {
        id: 'seed_q5',
        teamId: 'team_charlie',
        sessionId: 'session-charlie-pitch',
        question: 'How much should I explain about the team in an investor intro?',
        createdAt: ago(410),
        promptTokens: 170,
        completionTokens: 280,
        costUsd: 0.000505
      },
      {
        id: 'seed_q6',
        teamId: 'team_bravo',
        sessionId: 'session-bravo-interviews',
        question: 'How can I write interview questions that do not lead the customer?',
        createdAt: ago(690),
        promptTokens: 200,
        completionTokens: 330,
        costUsd: 0.000595
      },
      {
        id: 'seed_q7',
        teamId: 'team_alpha',
        sessionId: 'session-alpha-pricing',
        question: 'Our trial users say it is useful but nobody is paying. What should we check?',
        createdAt: ago(1_180),
        promptTokens: 260,
        completionTokens: 390,
        costUsd: 0.000715
      },
      {
        id: 'seed_q8',
        teamId: 'team_bravo',
        sessionId: 'session-bravo-interviews',
        question: 'How do we decide between two customer segments?',
        createdAt: ago(1_560),
        promptTokens: 195,
        completionTokens: 310,
        costUsd: 0.000562
      }
    ]
  };
}
