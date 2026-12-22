# Supabase 연동·운영 전환 가이드

이 문서는 샘플의 메모리 저장소(`src/store.mjs`)를 실제 Supabase 프로젝트로 바꿀 때의 순서와 매핑을 설명합니다. 1단계 파일럿에서 진행할 작업의 기준입니다.

## 1. 스키마 적용

1. Supabase 프로젝트(PostgreSQL 15+)의 SQL Editor에서 `supabase/schema.sql` 전체를 실행합니다.
2. `profiles`는 Supabase Auth의 `auth.users(id)`를 참조합니다. 사용자가 처음 로그인할 때 `profiles` 행을 만들거나, 서버에서 관리자 시드로 생성합니다.
3. 팀·팀원·멘토 매핑(`teams`, `team_members`, `team_mentors`, `team_usage_limits`, `team_access_codes`)은 service_role 또는 관리자 작업으로 생성합니다.

## 2. 저장소 매핑

| 데모(`src/store.mjs`) | Supabase 테이블/뷰 | 접근 주체 |
| --- | --- | --- |
| `teams[]` | `teams`, `team_usage_limits` | 멤버/멘토는 SELECT, 서버는 쓰기 |
| `team.demoCode` | `team_access_codes.code_hash` | **service_role 전용** |
| `questionLogs[]` | `messages` (`role='user'`) | 멤버 INSERT/SELECT, 멘토 SELECT |
| `todayRequests` | `usage_ledger` count 또는 별도 일일 카운터 RPC | 서버 쓰기, 멤버/멘토 SELECT |
| `monthCostUsd` | `usage_ledger` 월 합계 | 서버 쓰기, 멤버/멘토 SELECT |
| `progressPct` | `milestones` 가중 완료율 (`mentor_dashboard` 뷰) | 멤버 쓰기, 멘토 SELECT |
| `dashboard()` | `mentor_dashboard`, `mentor_question_log` 뷰 | 멘토/관리자 SELECT |
| `team_entry_attempts` | `team_entry_attempts` | **service_role 전용** |

## 3. 서버(Worker)에서 Supabase 쓰기

`service_role` 키는 Cloudflare 시크릿에만 둡니다.

```bash
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```

서버에서 처리할 작업:

- 팀 코드 검증 후 `team_entry_attempts`에 시도 이력 기록
- 스트림 완료 후 `messages`에 assistant 메시지 + 토큰 수 기록, `usage_ledger`에 비용 기록
- `team_usage_limits`·`usage_ledger` 기준 한도 검사 후 차감

프론트엔드가 Supabase에 직접 붙는 경우:

- 프론트는 `anon` 키와 Supabase Auth JWT만 사용합니다.
- RLS가 팀 격리를 강제하므로 클라이언트는 자기가 속한 팀의 행만 읽고 쓸 수 있습니다.
- 멘토 대시보드는 `mentor_dashboard`, `mentor_question_log` 뷰를 조회합니다. 뷰는 `security_invoker=true`라서 멘토가 배정된 팀 외에는 0건입니다.

## 4. 원자적 한도 차감 예시 방향

메모리 카운터는 Worker 아이솔레이트마다 분리되므로 운영에서는 아래 중 하나를 사용합니다.

- **PostgreSQL RPC/트랜잭션**: `usage_ledger`의 월 합계와 `team_usage_limits`를 잠가 검사·기록을 한 트랜잭션으로 처리
- **Durable Object / KV**: 팀별 분당·일일 카운터와 팀 코드 잠금을 단일 객체에서 처리

일일·월 경계는 이 샘플과 동일하게 UTC 기준으로 맞추거나, 클라이언트와 합의한 시간대(예: Asia/Seoul)로 명시해 구현합니다.

## 5. 오프라인 동기화 (서버 측 기반)

- `messages.client_message_id`는 클라이언트가 생성한 UUID입니다.
- `(team_id, client_message_id)` 부분 유니크 인덱스가 있어 같은 메시지를 재전송해도 한 번만 저장됩니다.
- `ON CONFLICT DO UPDATE`는 본인 `user` 메시지 행에 대해서만 RLS UPDATE 정책을 통과합니다.
- PWA 클라이언트가 오프라인 큐를 flush할 때 `POST /api/coach/stream` 또는 Supabase insert를 재시도하는 구조로 확장합니다.

## 6. RLS 회귀 테스트

로컬에서는 `npm run test:rls`로 PGlite에서 정책을 검증합니다. 실제 Supabase 프로젝트가 생기면 같은 시나리오(멘티 A/B, 멘토 A/B, 관리자, anon, service_role)를 스테이징 프로젝트에서 한 번 더 실행해 정책과 함수 권한을 확인합니다.
