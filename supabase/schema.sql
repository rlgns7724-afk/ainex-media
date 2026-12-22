-- ============================================================================
-- AI Coach Backend Starter — Supabase PostgreSQL schema + Row Level Security
-- Target: PostgreSQL 15+ / Supabase (uses auth.uid(), auth.jwt(), auth.role())
--
-- Security model in one paragraph:
--   * Team data (sessions, messages, milestones) is isolated by RLS.
--   * A mentee can read/write only teams they belong to (team_members).
--   * A mentor can read only assigned teams (team_mentors) and cannot write.
--   * usage_ledger, team_access_codes, team_entry_attempts are server-write only.
--   * Mentor dashboard views use security_invoker = true so underlying RLS applies.
--   * Helper functions are SECURITY DEFINER with an empty search_path and are
--     limited to boolean membership checks (no data returned).
-- ============================================================================

-- 0. Enums -------------------------------------------------------------------
do $$ begin
  create type public.app_role as enum ('mentee', 'mentor', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.team_role as enum ('lead', 'member');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.message_role as enum ('user', 'assistant', 'system');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.milestone_status as enum ('todo', 'in_progress', 'done');
exception when duplicate_object then null; end $$;

-- 1. Tables ------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  role public.app_role not null default 'mentee',
  locale text not null default 'en' check (locale in ('en', 'lo', 'ko')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  team_id uuid not null references public.teams (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.team_role not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create table if not exists public.team_mentors (
  team_id uuid not null references public.teams (id) on delete cascade,
  mentor_id uuid not null references public.profiles (id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (team_id, mentor_id)
);

-- Server-only: stores a slow hash of each team entry code. Never exposed to clients.
create table if not exists public.team_access_codes (
  team_id uuid primary key references public.teams (id) on delete cascade,
  code_hash text not null,
  pepper_id text not null default 'v1',
  rotated_at timestamptz not null default now()
);

create table if not exists public.team_usage_limits (
  team_id uuid primary key references public.teams (id) on delete cascade,
  daily_request_limit integer not null default 50 check (daily_request_limit > 0),
  monthly_budget_usd numeric(10, 4) not null default 5.0000 check (monthly_budget_usd >= 0),
  requests_per_minute integer not null default 10 check (requests_per_minute > 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.coaching_sessions (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  created_by uuid not null default auth.uid() references public.profiles (id) on delete restrict,
  title text not null default 'Untitled session' check (char_length(title) between 1 and 120),
  status text not null default 'active' check (status in ('active', 'archived')),
  started_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists coaching_sessions_team_activity_idx
  on public.coaching_sessions (team_id, last_active_at desc);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  session_id uuid not null references public.coaching_sessions (id) on delete cascade,
  sender_user_id uuid default auth.uid() references public.profiles (id) on delete set null,
  role public.message_role not null,
  content text not null check (char_length(content) between 1 and 20000),
  -- Client-generated UUID lets the PWA retry an offline-queued message idempotently.
  client_message_id uuid,
  prompt_tokens integer not null default 0 check (prompt_tokens >= 0),
  completion_tokens integer not null default 0 check (completion_tokens >= 0),
  created_at timestamptz not null default now()
);

create index if not exists messages_team_created_idx
  on public.messages (team_id, created_at desc);
create index if not exists messages_session_created_idx
  on public.messages (session_id, created_at);
create unique index if not exists messages_team_client_message_uidx
  on public.messages (team_id, client_message_id)
  where client_message_id is not null;

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  status public.milestone_status not null default 'todo',
  weight integer not null default 1 check (weight between 1 and 100),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists milestones_team_idx on public.milestones (team_id);

-- Server-write only: one row per completed AI proxy request.
create table if not exists public.usage_ledger (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams (id) on delete cascade,
  request_id text not null unique,
  provider text not null,
  model text not null,
  prompt_tokens integer not null default 0 check (prompt_tokens >= 0),
  completion_tokens integer not null default 0 check (completion_tokens >= 0),
  cost_usd numeric(10, 6) not null default 0 check (cost_usd >= 0),
  created_at timestamptz not null default now()
);

create index if not exists usage_ledger_team_month_idx
  on public.usage_ledger (team_id, created_at desc);

-- Server-write only: team-code entry audit trail used for lockout decisions.
create table if not exists public.team_entry_attempts (
  id bigserial primary key,
  ip_hash text not null,
  team_id uuid references public.teams (id) on delete set null,
  succeeded boolean not null default false,
  attempted_at timestamptz not null default now()
);

create index if not exists team_entry_attempts_ip_time_idx
  on public.team_entry_attempts (ip_hash, attempted_at desc);

-- 2. updated_at triggers -----------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists teams_set_updated_at on public.teams;
create trigger teams_set_updated_at
  before update on public.teams
  for each row execute function public.set_updated_at();

drop trigger if exists team_usage_limits_set_updated_at on public.team_usage_limits;
create trigger team_usage_limits_set_updated_at
  before update on public.team_usage_limits
  for each row execute function public.set_updated_at();

drop trigger if exists coaching_sessions_set_updated_at on public.coaching_sessions;
create trigger coaching_sessions_set_updated_at
  before update on public.coaching_sessions
  for each row execute function public.set_updated_at();

drop trigger if exists milestones_set_updated_at on public.milestones;
create trigger milestones_set_updated_at
  before update on public.milestones
  for each row execute function public.set_updated_at();

-- 3. Membership helpers (SECURITY DEFINER, boolean only) ---------------------
create or replace function public.is_team_member(target_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.team_members tm
    where tm.team_id = target_team
      and tm.user_id = auth.uid()
  );
$$;

create or replace function public.is_team_mentor(target_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.team_mentors tm
    where tm.team_id = target_team
      and tm.mentor_id = auth.uid()
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

create or replace function public.is_team_participant(target_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    public.is_team_member(target_team)
    or public.is_team_mentor(target_team)
    or public.is_admin();
$$;

create or replace function public.session_belongs_to_team(target_session uuid, target_team uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.coaching_sessions s
    where s.id = target_session
      and s.team_id = target_team
  );
$$;

revoke all on function public.is_team_member(uuid) from public;
revoke all on function public.is_team_mentor(uuid) from public;
revoke all on function public.is_admin() from public;
revoke all on function public.is_team_participant(uuid) from public;
revoke all on function public.session_belongs_to_team(uuid, uuid) from public;

grant execute on function public.is_team_member(uuid) to authenticated, service_role;
grant execute on function public.is_team_mentor(uuid) to authenticated, service_role;
grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.is_team_participant(uuid) to authenticated, service_role;
grant execute on function public.session_belongs_to_team(uuid, uuid) to authenticated, service_role;

-- 4. Row Level Security ------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.team_mentors enable row level security;
alter table public.team_access_codes enable row level security;
alter table public.team_usage_limits enable row level security;
alter table public.coaching_sessions enable row level security;
alter table public.messages enable row level security;
alter table public.milestones enable row level security;
alter table public.usage_ledger enable row level security;
alter table public.team_entry_attempts enable row level security;

-- 4-1. profiles: own profile read/update; role cannot be changed by the client.
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or public.is_admin());

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self
  on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()) and role = 'mentee');

drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());

-- 4-2. teams: participants (members, assigned mentors, admin) can read.
drop policy if exists teams_select_participant on public.teams;
create policy teams_select_participant
  on public.teams for select
  to authenticated
  using (public.is_team_participant(id));

drop policy if exists teams_update_member on public.teams;
create policy teams_update_member
  on public.teams for update
  to authenticated
  using (public.is_team_member(id))
  with check (public.is_team_member(id));

-- 4-3. team membership and mentor assignment: read only for clients.
drop policy if exists team_members_select_participant on public.team_members;
create policy team_members_select_participant
  on public.team_members for select
  to authenticated
  using (public.is_team_participant(team_id));

drop policy if exists team_mentors_select_participant on public.team_mentors;
create policy team_mentors_select_participant
  on public.team_mentors for select
  to authenticated
  using (public.is_team_participant(team_id));

drop policy if exists team_usage_limits_select_participant on public.team_usage_limits;
create policy team_usage_limits_select_participant
  on public.team_usage_limits for select
  to authenticated
  using (public.is_team_participant(team_id));

-- 4-4. coaching_sessions: own team members read/write; mentors read only.
drop policy if exists coaching_sessions_select_participant on public.coaching_sessions;
create policy coaching_sessions_select_participant
  on public.coaching_sessions for select
  to authenticated
  using (public.is_team_participant(team_id));

drop policy if exists coaching_sessions_insert_member on public.coaching_sessions;
create policy coaching_sessions_insert_member
  on public.coaching_sessions for insert
  to authenticated
  with check (
    public.is_team_member(team_id)
    and created_by = (select auth.uid())
  );

drop policy if exists coaching_sessions_update_member on public.coaching_sessions;
create policy coaching_sessions_update_member
  on public.coaching_sessions for update
  to authenticated
  using (public.is_team_member(team_id))
  with check (public.is_team_member(team_id));

-- 4-5. messages: clients can insert only their own user message in their team.
--      Assistant messages and token counts are written by the server (service_role).
drop policy if exists messages_select_participant on public.messages;
create policy messages_select_participant
  on public.messages for select
  to authenticated
  using (public.is_team_participant(team_id));

drop policy if exists messages_insert_member_user on public.messages;
create policy messages_insert_member_user
  on public.messages for insert
  to authenticated
  with check (
    public.is_team_member(team_id)
    and role = 'user'
    and sender_user_id = (select auth.uid())
    and public.session_belongs_to_team(session_id, team_id)
  );

drop policy if exists messages_update_own_member on public.messages;
create policy messages_update_own_member
  on public.messages for update
  to authenticated
  using (
    public.is_team_member(team_id)
    and sender_user_id = (select auth.uid())
    and role = 'user'
  )
  with check (
    public.is_team_member(team_id)
    and sender_user_id = (select auth.uid())
    and role = 'user'
    and public.session_belongs_to_team(session_id, team_id)
  );

-- 4-6. milestones: own team members read/write; mentors read only.
drop policy if exists milestones_select_participant on public.milestones;
create policy milestones_select_participant
  on public.milestones for select
  to authenticated
  using (public.is_team_participant(team_id));

drop policy if exists milestones_insert_member on public.milestones;
create policy milestones_insert_member
  on public.milestones for insert
  to authenticated
  with check (public.is_team_member(team_id));

drop policy if exists milestones_update_member on public.milestones;
create policy milestones_update_member
  on public.milestones for update
  to authenticated
  using (public.is_team_member(team_id))
  with check (public.is_team_member(team_id));

-- 4-7. usage_ledger: read-only for participants; written by server.
drop policy if exists usage_ledger_select_participant on public.usage_ledger;
create policy usage_ledger_select_participant
  on public.usage_ledger for select
  to authenticated
  using (public.is_team_participant(team_id));

-- 4-8. team_access_codes and team_entry_attempts intentionally have NO policies.
--      RLS + no grants means authenticated/anon cannot read or write them.
--      The server uses service_role (or a security-definer RPC) for access.

-- 5. Column-level privileges ------------------------------------------------
-- Explicitly revoke first so Supabase default grants cannot widen access.
revoke all on table public.profiles, public.teams, public.team_members, public.team_mentors,
  public.team_access_codes, public.team_usage_limits, public.coaching_sessions, public.messages,
  public.milestones, public.usage_ledger, public.team_entry_attempts
  from anon, authenticated;

revoke all on sequence public.team_entry_attempts_id_seq from anon, authenticated;

-- Authenticated clients: least-privilege column grants.
grant select on table public.profiles to authenticated;
grant insert (id, display_name, locale) on table public.profiles to authenticated;
grant update (display_name, locale) on table public.profiles to authenticated;

grant select on table public.teams to authenticated;
grant update (name, description) on table public.teams to authenticated;

grant select on table public.team_members to authenticated;
grant select on table public.team_mentors to authenticated;
grant select on table public.team_usage_limits to authenticated;

grant select on table public.coaching_sessions to authenticated;
grant insert (team_id, title) on table public.coaching_sessions to authenticated;
grant update (title, status, last_active_at) on table public.coaching_sessions to authenticated;

grant select on table public.messages to authenticated;
grant insert (team_id, session_id, role, content, client_message_id) on table public.messages to authenticated;
grant update (content) on table public.messages to authenticated;

grant select on table public.milestones to authenticated;
grant insert (team_id, title, status, weight, due_date) on table public.milestones to authenticated;
grant update (title, status, weight, due_date) on table public.milestones to authenticated;

grant select on table public.usage_ledger to authenticated;

-- Service role (server only): full access; bypasses RLS via Supabase role attribute.
grant all on table public.profiles, public.teams, public.team_members, public.team_mentors,
  public.team_access_codes, public.team_usage_limits, public.coaching_sessions, public.messages,
  public.milestones, public.usage_ledger, public.team_entry_attempts
  to service_role;
grant usage, select on sequence public.team_entry_attempts_id_seq to service_role;

-- 6. Mentor dashboard views (security_invoker keeps RLS in force) -------------
drop view if exists public.mentor_dashboard;
create view public.mentor_dashboard
with (security_invoker = true, security_barrier = true) as
select
  t.id as team_id,
  t.name as team_name,
  (select count(*)::integer from public.team_members tm where tm.team_id = t.id) as member_count,
  (select count(*)::integer from public.coaching_sessions cs where cs.team_id = t.id) as session_count,
  (select count(*)::integer from public.messages m where m.team_id = t.id and m.role = 'user') as question_count,
  coalesce(
    (
      select round(
        100.0 * sum(case when ms.status = 'done' then ms.weight else 0 end)
        / nullif(sum(ms.weight), 0),
        1
      )
      from public.milestones ms
      where ms.team_id = t.id
    ),
    0
  )::numeric(5, 1) as progress_pct,
  coalesce(
    (
      select sum(ul.cost_usd)
      from public.usage_ledger ul
      where ul.team_id = t.id
        and ul.created_at >= date_trunc('month', now())
    ),
    0
  )::numeric(12, 6) as month_cost_usd,
  coalesce(l.monthly_budget_usd, 0)::numeric(10, 4) as monthly_budget_usd,
  coalesce(
    (select max(m.created_at) from public.messages m where m.team_id = t.id),
    t.updated_at
  ) as last_activity_at
from public.teams t
left join public.team_usage_limits l on l.team_id = t.id
where public.is_team_mentor(t.id)
   or public.is_admin()
   or (select auth.role()) = 'service_role';

drop view if exists public.mentor_question_log;
create view public.mentor_question_log
with (security_invoker = true, security_barrier = true) as
select
  m.id as message_id,
  m.team_id,
  t.name as team_name,
  m.session_id,
  coalesce(s.title, '') as session_title,
  m.content as question,
  m.created_at,
  m.prompt_tokens,
  m.completion_tokens
from public.messages m
join public.teams t on t.id = m.team_id
left join public.coaching_sessions s on s.id = m.session_id
where m.role = 'user'
  and (
    public.is_team_mentor(t.id)
    or public.is_admin()
    or (select auth.role()) = 'service_role'
  );

revoke all on table public.mentor_dashboard, public.mentor_question_log from anon, authenticated;
grant select on table public.mentor_dashboard, public.mentor_question_log to authenticated, service_role;

-- 7. Comments ----------------------------------------------------------------
comment on table public.team_access_codes is 'Server-only. Stores a slow hash of the team entry code; never expose via RLS.';
comment on table public.usage_ledger is 'Server-write only. One row per completed AI proxy request; drives monthly budget ceiling.';
comment on table public.team_entry_attempts is 'Server-write only. IP hashes of team-code attempts for lockout policy.';
comment on column public.messages.client_message_id is 'Client-generated UUID for idempotent offline sync (unique per team).';
comment on view public.mentor_dashboard is 'Read-only mentor dashboard aggregate. security_invoker=true keeps RLS active.';
comment on view public.mentor_question_log is 'Read-only mentor question log. security_invoker=true keeps RLS active.';
