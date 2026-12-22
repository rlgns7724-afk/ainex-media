import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const SCHEMA_PATH = fileURLToPath(new URL('../supabase/schema.sql', import.meta.url));

const IDS = {
  teamAlpha: 'a0000000-0000-4000-8000-000000000001',
  teamBravo: 'b0000000-0000-4000-8000-000000000002',
  leadAlpha: '10000000-0000-4000-8000-000000000001',
  memberAlpha: '10000000-0000-4000-8000-000000000002',
  leadBravo: '20000000-0000-4000-8000-000000000001',
  memberBravo: '20000000-0000-4000-8000-000000000002',
  mentorAlpha: '30000000-0000-4000-8000-000000000001',
  mentorBravo: '30000000-0000-4000-8000-000000000002',
  admin: '40000000-0000-4000-8000-000000000001',
  sessionAlpha: '50000000-0000-4000-8000-000000000001',
  sessionBravo: '50000000-0000-4000-8000-000000000002',
  msgAlphaUser: '60000000-0000-4000-8000-000000000001',
  msgAlphaAssistant: '60000000-0000-4000-8000-000000000002',
  msgBravoUser: '60000000-0000-4000-8000-000000000003',
  clientMessage: '70000000-0000-4000-8000-000000000001',
  offlineRetryMessage: '80000000-0000-4000-8000-000000000001'
};

let db;

const PRELUDE = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create table auth.users (
  id uuid primary key,
  email text,
  created_at timestamptz not null default now()
);

create or replace function auth.jwt()
returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb);
$$;

create or replace function auth.uid()
returns uuid language sql stable as $$
  select nullif(auth.jwt() ->> 'sub', '')::uuid;
$$;

create or replace function auth.role()
returns text language sql stable as $$
  select coalesce(nullif(auth.jwt() ->> 'role', ''), current_user::text);
$$;

grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.jwt() to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
grant execute on function auth.role() to anon, authenticated, service_role;
`;

const SEED = `
insert into auth.users (id, email) values
  ('${IDS.leadAlpha}', 'lead-alpha@example.test'),
  ('${IDS.memberAlpha}', 'member-alpha@example.test'),
  ('${IDS.leadBravo}', 'lead-bravo@example.test'),
  ('${IDS.memberBravo}', 'member-bravo@example.test'),
  ('${IDS.mentorAlpha}', 'mentor-alpha@example.test'),
  ('${IDS.mentorBravo}', 'mentor-bravo@example.test'),
  ('${IDS.admin}', 'admin@example.test');

insert into public.profiles (id, display_name, role, locale) values
  ('${IDS.leadAlpha}', 'Alpha Lead', 'mentee', 'en'),
  ('${IDS.memberAlpha}', 'Alpha Member', 'mentee', 'lo'),
  ('${IDS.leadBravo}', 'Bravo Lead', 'mentee', 'en'),
  ('${IDS.memberBravo}', 'Bravo Member', 'mentee', 'en'),
  ('${IDS.mentorAlpha}', 'Mentor Alpha', 'mentor', 'en'),
  ('${IDS.mentorBravo}', 'Mentor Bravo', 'mentor', 'lo'),
  ('${IDS.admin}', 'Program Admin', 'admin', 'ko');

insert into public.teams (id, name, description) values
  ('${IDS.teamAlpha}', 'Team Alpha', 'Coffee subscription experiment'),
  ('${IDS.teamBravo}', 'Team Bravo', 'Local delivery service');

insert into public.team_members (team_id, user_id, role) values
  ('${IDS.teamAlpha}', '${IDS.leadAlpha}', 'lead'),
  ('${IDS.teamAlpha}', '${IDS.memberAlpha}', 'member'),
  ('${IDS.teamBravo}', '${IDS.leadBravo}', 'lead'),
  ('${IDS.teamBravo}', '${IDS.memberBravo}', 'member');

insert into public.team_mentors (team_id, mentor_id) values
  ('${IDS.teamAlpha}', '${IDS.mentorAlpha}'),
  ('${IDS.teamBravo}', '${IDS.mentorBravo}');

insert into public.team_access_codes (team_id, code_hash) values
  ('${IDS.teamAlpha}', 'hash-alpha-demo'),
  ('${IDS.teamBravo}', 'hash-bravo-demo');

insert into public.team_usage_limits (team_id, daily_request_limit, monthly_budget_usd, requests_per_minute) values
  ('${IDS.teamAlpha}', 50, 5.0000, 10),
  ('${IDS.teamBravo}', 30, 4.0000, 5);

insert into public.coaching_sessions (id, team_id, created_by, title, last_active_at) values
  ('${IDS.sessionAlpha}', '${IDS.teamAlpha}', '${IDS.leadAlpha}', 'Pricing experiments', now() - interval '2 hours'),
  ('${IDS.sessionBravo}', '${IDS.teamBravo}', '${IDS.leadBravo}', 'Customer interviews', now() - interval '1 day');

insert into public.messages (id, team_id, session_id, sender_user_id, role, content, client_message_id, prompt_tokens, completion_tokens, created_at) values
  ('${IDS.msgAlphaUser}', '${IDS.teamAlpha}', '${IDS.sessionAlpha}', '${IDS.leadAlpha}', 'user',
   'How do I validate pricing?', '${IDS.clientMessage}', 120, 0, now() - interval '2 hours'),
  ('${IDS.msgAlphaAssistant}', '${IDS.teamAlpha}', '${IDS.sessionAlpha}', null, 'assistant',
   'Ask five customers the same question.', null, 0, 180, now() - interval '119 minutes'),
  ('${IDS.msgBravoUser}', '${IDS.teamBravo}', '${IDS.sessionBravo}', '${IDS.leadBravo}', 'user',
   'Who should I interview first?', null, 90, 0, now() - interval '1 day');

insert into public.milestones (team_id, title, status, weight) values
  ('${IDS.teamAlpha}', 'Interview 5 customers', 'done', 2),
  ('${IDS.teamAlpha}', 'Test landing page', 'todo', 1),
  ('${IDS.teamBravo}', 'Interview 3 customers', 'in_progress', 1);

insert into public.usage_ledger (team_id, request_id, provider, model, prompt_tokens, completion_tokens, cost_usd, created_at) values
  ('${IDS.teamAlpha}', 'req_alpha_month', 'openai', 'gpt-4o-mini', 100, 200, 1.250000,
   date_trunc('month', now()) + interval '1 hour'),
  ('${IDS.teamBravo}', 'req_bravo_month', 'openai', 'gpt-4o-mini', 100, 200, 0.750000,
   date_trunc('month', now()) + interval '1 hour'),
  ('${IDS.teamAlpha}', 'req_alpha_old', 'openai', 'gpt-4o-mini', 100, 200, 9.990000,
   date_trunc('month', now()) - interval '1 day');
`;

function claimsFor(userId, role = 'authenticated') {
  return { sub: userId, role };
}

async function withRole(claims, fn, role = 'authenticated') {
  await db.exec('begin');
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await db.exec(`set local role ${role}`);
    const result = await fn();
    await db.exec('rollback');
    return result;
  } catch (error) {
    try {
      await db.exec('rollback');
    } catch {
      /* ignore rollback failure */
    }
    throw error;
  }
}

async function rows(sql, params) {
  const result = await db.query(sql, params);
  return result.rows;
}

// Expected SQL errors abort the current transaction in PostgreSQL, so each one is
// wrapped in a savepoint and rolled back to keep the rest of the role test running.
async function expectError(fn, pattern) {
  await db.exec('savepoint expected_error');
  let failed = false;
  try {
    await fn();
  } catch (error) {
    failed = true;
    assert.match(String(error?.message || error), pattern);
  } finally {
    await db.exec('rollback to savepoint expected_error');
  }
  assert.ok(failed, 'expected query to fail');
}

before(async () => {
  const schema = await readFile(SCHEMA_PATH, 'utf8');
  db = new PGlite();
  await db.exec(PRELUDE);
  await db.exec(schema);
  await db.exec(SEED);
});

after(async () => {
  await db?.close();
});

test('schema enables RLS on every app table and marks mentor views security_invoker', async () => {
  const tables = [
    'profiles',
    'teams',
    'team_members',
    'team_mentors',
    'team_access_codes',
    'team_usage_limits',
    'coaching_sessions',
    'messages',
    'milestones',
    'usage_ledger',
    'team_entry_attempts'
  ];
  const rels = await rows(
    `select c.relname, c.relkind, c.relrowsecurity, c.reloptions
     from pg_class c
     join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('r', 'v')`
  );
  const byName = new Map(rels.map((row) => [row.relname, row]));
  for (const table of tables) {
    assert.equal(byName.get(table)?.relrowsecurity, true, `${table} must have RLS enabled`);
  }

  for (const viewName of ['mentor_dashboard', 'mentor_question_log']) {
    const view = byName.get(viewName);
    assert.ok(view, `${viewName} view should exist`);
    const options = String(view.reloptions || '');
    assert.match(options, /security_invoker=true/);
    assert.match(options, /security_barrier=true/);
  }

  const policies = await rows(`select tablename, count(*)::int as count from pg_policies where schemaname = 'public' group by tablename`);
  const policyCount = new Map(policies.map((row) => [row.tablename, row.count]));
  assert.equal(policyCount.get('team_access_codes') ?? 0, 0);
  assert.equal(policyCount.get('team_entry_attempts') ?? 0, 0);
  for (const table of ['profiles', 'teams', 'messages', 'milestones', 'usage_ledger']) {
    assert.ok((policyCount.get(table) ?? 0) > 0, `${table} should have policies`);
  }

  const helperNames = [
    'is_team_member',
    'is_team_mentor',
    'is_admin',
    'is_team_participant',
    'session_belongs_to_team'
  ];
  const funcs = await rows(
    `select p.proname, p.prosecdef, p.proconfig
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = any($1::text[])`,
    [helperNames]
  );
  assert.equal(funcs.length, helperNames.length);
  for (const fn of funcs) {
    assert.equal(fn.prosecdef, true, `${fn.proname} must be SECURITY DEFINER`);
    assert.ok(
      (fn.proconfig || []).some((entry) => String(entry).startsWith('search_path')),
      `${fn.proname} must pin search_path`
    );
  }
});

test('mentee sees only their own team rows across every team-scoped table', async () => {
  await withRole(claimsFor(IDS.leadAlpha), async () => {
    const teams = await rows('select id, name from public.teams');
    assert.deepEqual(teams.map((row) => row.id), [IDS.teamAlpha]);

    const members = await rows('select user_id from public.team_members');
    assert.deepEqual(members.map((row) => row.user_id).sort(), [IDS.leadAlpha, IDS.memberAlpha].sort());

    const mentors = await rows('select mentor_id from public.team_mentors');
    assert.deepEqual(mentors.map((row) => row.mentor_id), [IDS.mentorAlpha]);

    const sessions = await rows('select id, team_id from public.coaching_sessions');
    assert.deepEqual(sessions.map((row) => row.id), [IDS.sessionAlpha]);

    const messages = await rows('select id, team_id from public.messages');
    assert.deepEqual(messages.map((row) => row.id).sort(), [IDS.msgAlphaUser, IDS.msgAlphaAssistant].sort());

    const milestones = await rows('select title, team_id from public.milestones');
    assert.equal(milestones.length, 2);
    assert.ok(milestones.every((row) => row.team_id === IDS.teamAlpha));

    const ledger = await rows('select request_id, team_id from public.usage_ledger');
    assert.deepEqual(ledger.map((row) => row.request_id).sort(), ['req_alpha_month', 'req_alpha_old']);

    const limits = await rows('select team_id, monthly_budget_usd from public.team_usage_limits');
    assert.deepEqual(limits.map((row) => row.team_id), [IDS.teamAlpha]);
  });

  await withRole(claimsFor(IDS.leadBravo), async () => {
    const teams = await rows('select id from public.teams');
    assert.deepEqual(teams.map((row) => row.id), [IDS.teamBravo]);
    const messages = await rows('select id from public.messages');
    assert.deepEqual(messages.map((row) => row.id), [IDS.msgBravoUser]);
    const ledger = await rows('select request_id from public.usage_ledger');
    assert.deepEqual(ledger.map((row) => row.request_id), ['req_bravo_month']);
  });
});

test('server-only tables and write columns are denied to mentees', async () => {
  await withRole(claimsFor(IDS.leadAlpha), async () => {
    await expectError(() => db.query('select * from public.team_access_codes'), /permission denied/i);
    await expectError(() => db.query('select * from public.team_entry_attempts'), /permission denied/i);
    await expectError(
      () =>
        db.query(
          `insert into public.team_usage_limits (team_id, monthly_budget_usd) values ($1, 999)`,
          [IDS.teamAlpha]
        ),
      /permission denied/i
    );
    await expectError(
      () =>
        db.query(
          `insert into public.usage_ledger (team_id, request_id, provider, model, cost_usd)
           values ($1, 'spoofed', 'mock', 'mock', 0)`,
          [IDS.teamAlpha]
        ),
      /permission denied/i
    );
    await expectError(
      () =>
        db.query(`update public.team_usage_limits set monthly_budget_usd = 999 where team_id = $1`, [
          IDS.teamAlpha
        ]),
      /permission denied/i
    );
  });
});

test('mentee updates only own team and own profile; role and id escalation are blocked', async () => {
  await withRole(claimsFor(IDS.leadAlpha), async () => {
    const ownUpdate = await db.query(`update public.teams set name = 'Team Alpha Updated' where id = $1`, [
      IDS.teamAlpha
    ]);
    assert.equal(ownUpdate.affectedRows, 1);

    const crossUpdate = await db.query(`update public.teams set name = 'Hacked' where id = $1`, [
      IDS.teamBravo
    ]);
    assert.equal(crossUpdate.affectedRows, 0);

    const visible = await rows('select name from public.teams where id = $1', [IDS.teamAlpha]);
    assert.equal(visible[0].name, 'Team Alpha Updated');

    await expectError(
      () => db.query(`update public.teams set id = gen_random_uuid() where id = $1`, [IDS.teamAlpha]),
      /permission denied/i
    );

    const profileUpdate = await db.query(`update public.profiles set display_name = 'Alpha Lead 2' where id = $1`, [
      IDS.leadAlpha
    ]);
    assert.equal(profileUpdate.affectedRows, 1);

    const otherProfile = await db.query(
      `update public.profiles set display_name = 'Changed' where id = $1`,
      [IDS.leadBravo]
    );
    assert.equal(otherProfile.affectedRows, 0);

    await expectError(
      () => db.query(`update public.profiles set role = 'admin' where id = $1`, [IDS.leadAlpha]),
      /permission denied/i
    );
  });

  const bravoAfter = await rows('select name from public.teams where id = $1', [IDS.teamBravo]);
  assert.equal(bravoAfter[0].name, 'Team Bravo');
});

test('mentee message inserts are scoped to own team, own sender and user role; offline retry is idempotent', async () => {
  await withRole(claimsFor(IDS.leadAlpha), async () => {
    const ownSession = await db.query(
      `insert into public.coaching_sessions (team_id, title) values ($1, 'New session') returning id, created_by`,
      [IDS.teamAlpha]
    );
    assert.equal(ownSession.rows[0].created_by, IDS.leadAlpha);

    await expectError(
      () => db.query(`insert into public.coaching_sessions (team_id, title) values ($1, 'Cross team')`, [IDS.teamBravo]),
      /row-level security/i
    );

    const inserted = await db.query(
      `insert into public.messages (team_id, session_id, role, content, client_message_id)
       values ($1, $2, 'user', 'Offline queued question', $3)
       returning id, sender_user_id, role, content`,
      [IDS.teamAlpha, IDS.sessionAlpha, IDS.offlineRetryMessage]
    );
    assert.equal(inserted.affectedRows, 1);
    assert.equal(inserted.rows[0].sender_user_id, IDS.leadAlpha);
    assert.equal(inserted.rows[0].role, 'user');

    const retried = await db.query(
      `insert into public.messages (team_id, session_id, role, content, client_message_id)
       values ($1, $2, 'user', 'Edited by offline retry', $3)
       on conflict (team_id, client_message_id) where client_message_id is not null
       do update set content = excluded.content
       returning content`,
      [IDS.teamAlpha, IDS.sessionAlpha, IDS.offlineRetryMessage]
    );
    assert.equal(retried.rows[0].content, 'Edited by offline retry');
    const sameId = await rows(
      'select count(*)::int as count from public.messages where team_id = $1 and client_message_id = $2',
      [IDS.teamAlpha, IDS.offlineRetryMessage]
    );
    assert.equal(sameId[0].count, 1);

    await expectError(
      () =>
        db.query(
          `insert into public.messages (team_id, session_id, role, content)
           values ($1, $2, 'user', 'Wrong team session')`,
          [IDS.teamAlpha, IDS.sessionBravo]
        ),
      /row-level security/i
    );

    await expectError(
      () =>
        db.query(
          `insert into public.messages (team_id, session_id, role, content)
           values ($1, $2, 'assistant', 'Spoofed assistant message')`,
          [IDS.teamAlpha, IDS.sessionAlpha]
        ),
      /row-level security/i
    );

    await expectError(
      () =>
        db.query(
          `insert into public.messages (team_id, session_id, role, content, sender_user_id)
           values ($1, $2, 'user', 'Spoofed sender', $3)`,
          [IDS.teamAlpha, IDS.sessionAlpha, IDS.leadBravo]
        ),
      /permission denied/i
    );

    const ownMessageUpdate = await db.query(
      `update public.messages set content = 'Edited by owner' where id = $1`,
      [IDS.msgAlphaUser]
    );
    assert.equal(ownMessageUpdate.affectedRows, 1);

    const otherTeamMessage = await db.query(
      `update public.messages set content = 'Cross-team edit' where id = $1`,
      [IDS.msgBravoUser]
    );
    assert.equal(otherTeamMessage.affectedRows, 0);

    await expectError(
      () => db.query(`update public.messages set role = 'assistant' where id = $1`, [IDS.msgAlphaUser]),
      /permission denied/i
    );
    await expectError(
      () => db.query(`update public.messages set team_id = $1 where id = $2`, [IDS.teamBravo, IDS.msgAlphaUser]),
      /permission denied/i
    );

    const milestoneUpdate = await db.query(`update public.milestones set status = 'done' where team_id = $1`, [
      IDS.teamAlpha
    ]);
    assert.equal(milestoneUpdate.affectedRows, 2);
  });
});

test('mentor can read only assigned teams and cannot write', async () => {
  await withRole(claimsFor(IDS.mentorAlpha), async () => {
    const teams = await rows('select id from public.teams');
    assert.deepEqual(teams.map((row) => row.id), [IDS.teamAlpha]);
    const messages = await rows('select id from public.messages');
    assert.deepEqual(messages.map((row) => row.id).sort(), [IDS.msgAlphaUser, IDS.msgAlphaAssistant].sort());

    const updateTeam = await db.query(`update public.teams set name = 'Mentor edit' where id = $1`, [
      IDS.teamAlpha
    ]);
    assert.equal(updateTeam.affectedRows, 0);

    const updateMilestones = await db.query(`update public.milestones set status = 'done' where team_id = $1`, [
      IDS.teamAlpha
    ]);
    assert.equal(updateMilestones.affectedRows, 0);

    await expectError(
      () =>
        db.query(
          `insert into public.messages (team_id, session_id, role, content)
           values ($1, $2, 'user', 'Mentor message')`,
          [IDS.teamAlpha, IDS.sessionAlpha]
        ),
      /row-level security|permission denied/i
    );
    await expectError(
      () => db.query(`insert into public.milestones (team_id, title) values ($1, 'Mentor milestone')`, [IDS.teamAlpha]),
      /row-level security|permission denied/i
    );
  });

  await withRole(claimsFor(IDS.mentorBravo), async () => {
    const teams = await rows('select id from public.teams');
    assert.deepEqual(teams.map((row) => row.id), [IDS.teamBravo]);
    const messages = await rows('select id from public.messages');
    assert.deepEqual(messages.map((row) => row.id), [IDS.msgBravoUser]);
  });
});

test('mentor dashboard views aggregate the right values and apply RLS to mentees', async () => {
  await withRole(claimsFor(IDS.mentorAlpha), async () => {
    const dashboard = await rows('select * from public.mentor_dashboard');
    assert.equal(dashboard.length, 1);
    const row = dashboard[0];
    assert.equal(row.team_id, IDS.teamAlpha);
    assert.equal(row.team_name, 'Team Alpha');
    assert.equal(row.member_count, 2);
    assert.equal(row.session_count, 1);
    assert.equal(row.question_count, 1);
    assert.equal(Number(row.progress_pct), 66.7);
    assert.equal(Number(row.month_cost_usd), 1.25);
    assert.equal(Number(row.monthly_budget_usd), 5);
    assert.ok(row.last_activity_at instanceof Date);

    const log = await rows('select * from public.mentor_question_log order by created_at');
    assert.equal(log.length, 1);
    assert.equal(log[0].team_id, IDS.teamAlpha);
    assert.equal(log[0].question, 'How do I validate pricing?');
    assert.equal(log[0].session_title, 'Pricing experiments');
  });

  await withRole(claimsFor(IDS.mentorBravo), async () => {
    const dashboard = await rows('select * from public.mentor_dashboard');
    assert.equal(dashboard.length, 1);
    const row = dashboard[0];
    assert.equal(row.team_id, IDS.teamBravo);
    assert.equal(row.member_count, 2);
    assert.equal(row.session_count, 1);
    assert.equal(row.question_count, 1);
    assert.equal(Number(row.progress_pct), 0);
    assert.equal(Number(row.month_cost_usd), 0.75);
    assert.equal(Number(row.monthly_budget_usd), 4);
  });

  await withRole(claimsFor(IDS.leadAlpha), async () => {
    const dashboard = await rows('select * from public.mentor_dashboard');
    assert.equal(dashboard.length, 0);
    const log = await rows('select * from public.mentor_question_log');
    assert.equal(log.length, 0);
  });

  await withRole(claimsFor(IDS.admin, 'admin'), async () => {
    const teams = await rows('select id from public.teams');
    assert.equal(teams.length, 2);
    const dashboard = await rows('select team_id from public.mentor_dashboard order by team_name');
    assert.equal(dashboard.length, 2);
    const log = await rows('select team_id from public.mentor_question_log');
    assert.equal(log.length, 2);
  });

  await withRole({ role: 'service_role' }, async () => {
    const dashboard = await rows('select team_id from public.mentor_dashboard order by team_name');
    assert.equal(dashboard.length, 2);
  }, 'service_role');
});

test('anon has no access to app tables or mentor views', async () => {
  await withRole({ role: 'anon' }, async () => {
    await expectError(() => db.query('select * from public.teams'), /permission denied/i);
    await expectError(() => db.query('select * from public.mentor_dashboard'), /permission denied/i);
  }, 'anon');
});
