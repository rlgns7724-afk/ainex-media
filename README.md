# AI Coach Backend Starter

공개 위치: <https://github.com/rlgns7724-afk/ainex-media/tree/ai-coach-backend-starter>

```bash
git clone -b ai-coach-backend-starter https://github.com/rlgns7724-afk/ainex-media.git ai-coach-backend-starter
```

청년 창업가 AI 코칭 PWA를 위한 **실서비스 백엔드 참고 구현**입니다.
노코드 프로토타입 뒤에 비어 있던 서버 계층을 **SSE 스트리밍 AI 프록시 + Supabase PostgreSQL(RLS) + 읽기 전용 멘토 대시보드**로 채우는 최소 구조를 보여줍니다.

- **API 키는 서버에만** 보관합니다. 브라우저에는 절대 내려가지 않습니다.
- **키 없이 바로 실행**됩니다. 기본 `AI_PROVIDER=mock` 모드가 SSE로 응답을 토큰 단위로 스트리밍합니다.
- 같은 앱 코어(`src/app.mjs`)가 **Cloudflare Workers와 Node 20+**에서 그대로 동작합니다.
- Supabase 스키마·RLS는 **실제 PostgreSQL(PGlite WASM)**에서 역할별 격리 매트릭스 자동화 테스트를 통과했습니다.
- 자동화 테스트 **21개 전부 통과** (`npm test`).

| 멘티 AI 코칭 (SSE 스트리밍) | 멘토 대시보드 (읽기 전용) |
| --- | --- |
| ![멘티 화면](docs/demo-mentee.png) | ![멘토 화면](docs/demo-mentor.png) |

---

## 1. 이 저장소가 증명하는 것

이 프로젝트는 위시켓 `#160254`(청년 창업가 AI 코칭 웹앱 백엔드 구축)의 공개 요구사항을 기준으로 만들었습니다. 공고의 5개 서버 영역과 이 저장소의 구현을 1:1로 맞춘 표입니다.

| 요구 영역 | 이 저장소에서 구현·검증한 것 | 실제 프로젝트에서 추가할 것 |
| --- | --- | --- |
| **AI API 프록시 + SSE** | `POST /api/coach/stream`. `mock` / OpenAI 호환 / Anthropic 어댑터. API 키는 서버 환경변수로만 전달. SSE 이벤트(`start → delta* → usage → done`). 업스트림 오류 상태 매핑·키 비노출 테스트 | 실제 제공자 키 시크릿 등록, 모델·가격표 확정, 하트비트·유휴 타임아웃, Cloudflare 배포 |
| **팀별 사용 한도·월 지출 상한** | 분당 슬라이딩 윈도우, 일일 요청 한도, 월 예산 사전 예약 검사(`402 monthly_budget_exceeded`), 성공 요청만 원장 기록 | Supabase RPC/트랜잭션 또는 Durable Object로 원자적 차감, 관리자 알림 |
| **Supabase PostgreSQL + RLS** | `supabase/schema.sql`: 11개 테이블, `team_members`/`team_mentors` 기반 격리, `security_invoker` 집계 뷰 2개, 컬럼 단위 권한, JWT claims(`auth.uid()`) 정책 | 실제 Supabase 프로젝트 적용, 서버 저장소를 service-role 쿼리로 교체, 백업·모니터링 |
| **팀 코드 입장 인증 + 반복 실패 잠금** | PBKDF2-SHA256(100k) 코드 해시, 5회 실패 시 15분 잠금(`429`), IP 해시 기반, 세션 토큰 만료 | `team_entry_attempts` 감사 로그 저장, 분산 환경 잠금(Durable Object/KV), 코드 회전 절차 |
| **멘토 대시보드** | 읽기 전용 집계 뷰 `mentor_dashboard`, 질문 로그 뷰 `mentor_question_log`, 읽기 전용 API·최소 UI. 팀 토큰은 `403`, 쓰기 요청은 `405` | 실제 배정 팀 매핑, 멘토 로그인 방식 확정, 필요 시 페이징·필터 추가 |
| **오프라인 동기화 기반** | `messages.client_message_id` + 팀별 부분 유니크 인덱스로 멱등 재전송(`ON CONFLICT DO UPDATE`) 검증 | PWA 큐 처리(클라이언트 담당), 충돌 규칙·세션 복구 흐름 확정 |
| **보안·인수인계** | CORS 허용 목록, CSP, 입력 크기 제한, 비밀값 스캔 테스트, 보안 체크리스트 문서 | 보안 점검 보고서 최종본, 운영 문서, 코드 설명 세션 |

> **정직한 범위 표시**: 이 저장소는 *참고 구현 샘플*입니다. 데모 API는 메모리 저장소와 데모용 멘토 로그인(`/api/auth/demo-mentor`)을 사용합니다. 실제 Supabase 프로젝트·실제 AI 키와의 연결은 1단계 파일럿에서 이 구조를 그대로 교체하는 방식으로 진행합니다.

---

## 2. 빠른 실행 (API 키 없이 1분)

요구 사항: **Node.js 20+**

```bash
npm install
npm start
```

- 브라우저: <http://127.0.0.1:8787>
- 데모 팀 코드: `ALPHA-2026` / `BRAVO-2026` / `CHARLIE-2026`
- 멘토 화면: **멘토 대시보드** 탭을 누르면 데모 멘토 토큰이 자동 발급됩니다.
- 기본은 `AI_PROVIDER=mock`이라 **API 키가 없어도** SSE 스트리밍, 한도, 대시보드가 모두 동작합니다.

실제 모델을 붙이려면 `.env.example`을 `.env`로 복사한 뒤 서버에만 키를 둡니다.

```bash
cp .env.example .env
# .env (gitignore 대상)
# AI_PROVIDER=openai
# OPENAI_API_KEY=...
# OPENAI_MODEL=gpt-4o-mini
# SESSION_SECRET=<32바이트 이상 랜덤 문자열>
```

Anthropic을 쓰려면 `AI_PROVIDER=anthropic`, `ANTHROPIC_API_KEY=...`, `ANTHROPIC_MODEL=...`을 설정합니다.

### 테스트

```bash
npm test
```

최근 실행 결과(2026-12-22): **21 tests / 21 pass / 0 fail** (약 2.8초)

- `tests/api.test.mjs` (12): 실제 Node HTTP 서버에서 SSE 스트림이 여러 청크로 도착하는지, 401/403/405, 5회 실패 잠금과 해제, 분당·일일·월 상한, CORS·입력 검증, 가짜 OpenAI/Anthropic 업스트림으로 **키가 서버에만 머무는지**, 데모 모드 비활성, 멘토 읽기 전용
- `tests/rls.test.mjs` (8): PGlite(PostgreSQL 19 WASM)에 `supabase/schema.sql`을 **실제 실행**한 뒤 멘티 A/B, 멘토 A/B, 관리자, anon, service_role 역할별 격리·집계·쓰기 차단을 검증
- `tests/secrets.test.mjs` (1): `.env` 커밋, 개인키, 실제 API 키, JWT, 휴대폰 번호 패턴 스캔

> PGlite은 실제 PostgreSQL 엔진의 WASM 빌드입니다. 로컬 테스트에서는 Supabase가 제공하는 `auth.uid()`, `auth.jwt()`, `auth.role()`과 동일한 시맨틱을 테스트 프렐루드에서 모사했습니다. 실제 Supabase 프로젝트에 `schema.sql`을 적용한 뒤에도 같은 매트릭스를 한 번 더 확인합니다.

추가로 헤드리스 Chromium으로 `팀 코드 입장 → SSE 응답 → 멘토 대시보드` UI 흐름을 스모크 테스트했고, 그 결과가 위 스크린샷입니다. 이 UI 스모크는 `npm test`에는 포함되지 않습니다.

---

## 3. 아키텍처 (텍스트 다이어그램)

```text
[PWA · 영어/라오스어]
   │  HTTPS + Bearer 세션 토큰
   ▼
[Cloudflare Worker (src/worker.mjs) 또는 Node 서버 (server.mjs)]
   │  같은 App 코어 (src/app.mjs, Web Standards Request/Response)
   │
   ├─ POST /api/auth/team-code
   │      팀 코드 → PBKDF2 해시 비교 → 5회 실패 시 15분 잠금
   │      → HMAC 세션 토큰(팀/멘토 역할, 만료)
   │
   ├─ POST /api/coach/stream   (Authorization: Bearer <team token>)
   │      ① 입력 검증(4,000자·16KB 제한)
   │      ② 분당 요청 한도 (슬라이딩 윈도우)
   │      ③ 팀 일일 요청 한도
   │      ④ 월 지출 상한 사전 예약 검사 (초과 시 402)
   │      ⑤ AI 제공자 어댑터
   │           mock | OpenAI 호환 | Anthropic
   │           API 키는 서버 → 업스트림 요청에만 사용
   │      ⑥ SSE 응답
   │           event: start  { requestId, model, mock }
   │           event: delta  { text }  ← 여러 번
   │           event: usage  { promptTokens, completionTokens, costUsd }
   │           event: done   { requestId, finishReason }
   │      ⑦ 성공 시 usage_ledger(메모리 데모)에 비용·질문 기록
   │
   ├─ GET  /api/mentor/dashboard  (Authorization: Bearer <mentor token>)
   │      읽기 전용 집계: 팀별 진행률·질문 수·월 비용·최근 질문 로그
   │
   └─ 정적 데모 UI (public/index.html, app.js, styles.css)
   │
   ▼
[Supabase PostgreSQL]
   teams · team_members · team_mentors · team_access_codes
   team_usage_limits · coaching_sessions · messages · milestones
   usage_ledger · team_entry_attempts · profiles
   RLS 정책 + 컬럼 단위 GRANT
   VIEW mentor_dashboard, mentor_question_log  (security_invoker = true)
```

### 요청 흐름 한 줄 요약

1. 멘티가 팀 코드로 입장하면 서버가 해시 검증 후 **팀 토큰**을 발급합니다.
2. 질문을 보내면 서버가 한도·월 상한을 검사하고, 제공자 스트림을 **SSE로 중계**합니다. 키는 서버 밖으로 나가지 않습니다.
3. 응답이 끝나면 토큰·비용을 `usage_ledger`에 남기고, 멘토는 배정된 팀의 집계만 읽기 전용으로 조회합니다.

---

## 4. API 레퍼런스

| Method | Path | 인증 | 설명 |
| --- | --- | --- | --- |
| `GET` | `/api/health` | 없음 | 모드·제공자 설정 여부·데모 모드 (비밀값 없음) |
| `GET` | `/api/demo/config` | 없음 | 데모 모드에서만 팀 코드 목록 반환 (운영 `DEMO_MODE=false` 시 404) |
| `POST` | `/api/auth/team-code` | 없음 | `{ teamCode }` → 팀 세션 토큰·사용량 스냅샷 |
| `POST` | `/api/auth/demo-mentor` | 없음 | 데모 모드 전용 멘토 토큰 |
| `GET` | `/api/me` | 팀 토큰 | 팀 한도·오늘/이번 달 사용량 |
| `POST` | `/api/coach/stream` | 팀 토큰 | `{ message, sessionId? }` → `text/event-stream` |
| `GET` | `/api/mentor/dashboard` | 멘토 토큰 | 읽기 전용 대시보드 집계 + 최근 질문 50건 |

### SSE 이벤트 예시

```text
event: start
data: {"requestId":"...","sessionId":"demo-session","mode":"mock","model":"mock-coach-v1","mock":true,"at":"..."}

event: delta
data: {"text":"좋은 질문이에요. "}

event: delta
data: {"text":"\"우리 팀의 첫 가격 실험..."}

event: usage
data: {"promptTokens":61,"completionTokens":113,"costUsd":0.0002,"monthlyCostUsd":1.8402,"monthlyBudgetUsd":5}

event: done
data: {"requestId":"...","finishReason":"stop","chars":281}
```

### 주요 오류 코드

| HTTP | `error` | 의미 |
| --- | --- | --- |
| 400 | `invalid_team_code` / `invalid_message` / `invalid_json` | 입력 형식 오류 |
| 401 | `missing_token` / `invalid_token` / `token_expired` / `invalid_team_code` | 인증 실패 |
| 403 | `forbidden_role` / `origin_not_allowed` | 권한·CORS 거부 |
| 402 | `monthly_budget_exceeded` | 팀 월 지출 상한 도달 (`Retry-After` 포함) |
| 413 | `payload_too_large` | 본문 제한 초과 (기본 16KB) |
| 429 | `team_code_locked` / `rate_limit_exceeded` / `daily_limit_exceeded` | 잠금·분당 한도·일일 한도 (`Retry-After` 포함) |
| 502 | `upstream_error` / `upstream_unreachable` | AI 제공자 오류 (키·업스트림 본문 비노출) |
| 503 | `provider_not_configured` | 제공자 선택했지만 서버 키 없음 |
| 500 | `internal_error` | 서버 내부 오류 |

업스트림 스트림이 중간에 끊기면 이미 시작된 SSE 연결에 `event: error`를 보내고 `done`을 보내지 않습니다. 실패한 요청은 일일 요청 수·비용에 포함하지 않습니다.

---

## 5. Supabase 스키마 + RLS

### 테이블·역할

- `profiles` — 앱 역할: `mentee`, `mentor`, `admin` (본인 프로필만 조회/수정, `role` 컬럼은 클라이언트가 수정 불가)
- `teams`, `team_members(team_role: lead/member)`, `team_mentors` — 팀 멤버와 배정 멘토
- `team_access_codes` — **서버 전용** 팀 코드 해시
- `team_usage_limits` — 일일 요청 한도, 월 예산, 분당 한도
- `coaching_sessions`, `messages`, `milestones` — 팀 코칭 데이터
- `usage_ledger` — **서버 전용** 비용 원장
- `team_entry_attempts` — **서버 전용** 팀 코드 시도 감사 로그

### 접근 규칙 요약

| 주체 | 조회 | 쓰기 |
| --- | --- | --- |
| 팀 멤버(멘티) | 본인 팀의 세션·메시지·마일스톤·사용량·한도 | 본인 팀 세션/마일스톤 생성·수정, 본인 `user` 메시지 삽입·내용 수정만 |
| 배정 멘토 | 배정된 팀의 데이터 + `mentor_dashboard`/`mentor_question_log` | **없음 (읽기 전용)** |
| 관리자 | 모든 팀 + 프로필 | 클라이언트 쓰기는 없음(서버 service_role 사용) |
| anon | 없음 | 없음 |
| service_role | 서버 작업 전용 (`usage_ledger`, `team_access_codes`, assistant 메시지 등) | 전체 |

### 설계 포인트

- 모든 앱 테이블에 **RLS 활성화**. `team_access_codes`, `team_entry_attempts`는 정책 없이 권한도 회수해 완전 차단.
- `is_team_member`, `is_team_mentor`, `is_admin`, `is_team_participant`, `session_belongs_to_team`은 `SECURITY DEFINER` + `set search_path = ''`인 **불리언 멤버십 함수**만 노출해 정책 재귀를 피했습니다.
- **컬럼 단위 GRANT**로 `profiles.role`, `teams.id`, `messages.team_id` 같은 권한 상승·이동 컬럼 수정을 막습니다.
- `messages` INSERT 정책은 `team_member AND role='user' AND sender_user_id=auth.uid() AND session_belongs_to_team(session_id, team_id)`를 강제합니다. assistant 메시지·토큰 수는 서버만 씁니다.
- `mentor_dashboard`, `mentor_question_log` 뷰는 `security_invoker = true`라서 뷰를 통해 우회할 수 없습니다.
- `messages.client_message_id` 부분 유니크 인덱스로 오프라인 재전송을 멱등하게 처리합니다.

### Supabase에 적용하는 방법

1. Supabase 프로젝트 → SQL Editor에서 `supabase/schema.sql` 실행 (PostgreSQL 15+).
2. `profiles` / 팀 / 멘토 매핑은 관리자·서버 작업으로 생성합니다.
3. 프론트는 Supabase Auth 세션 JWT로 직접 Supabase에 접근하거나, Worker를 통해 접근합니다. Worker는 **service_role 키를 서버 시크릿**으로만 보관합니다.
4. 더 자세한 매핑과 운영 전환 순서는 [`docs/supabase-integration.md`](docs/supabase-integration.md)를 참고하세요.

---

## 6. Cloudflare Workers 배포

- 진입점: `src/worker.mjs` (`export default { fetch }`)
- 설정: `wrangler.toml`
  - `/api/*` → Worker (`src/app.mjs` 재사용)
  - 나머지 → `public/` 정적 자산 (`ASSETS` 바인딩)
- 시크릿은 `wrangler secret put SESSION_SECRET`, `wrangler secret put OPENAI_API_KEY` 처럼 등록하고 파일에 넣지 않습니다.

```bash
# 예시 (Cloudflare 계정 로그인 필요)
npx wrangler dev
npx wrangler secret put SESSION_SECRET
npx wrangler deploy
```

> 이 저장소에서는 Node 서버 실행과 테스트만 검증했습니다. Cloudflare 계정 자격증명이 없어 실제 `wrangler deploy`는 실행하지 않았습니다.

### 운영으로 가기 전에 바꿀 것

| 데모 구현 | 운영 권장 |
| --- | --- |
| 메모리 저장소 (`src/store.mjs`) | Supabase 테이블 조회/쓰기 (service_role은 Worker 서버에만) |
| 메모리 분당·일일·월 카운터 | Durable Object 또는 PostgreSQL 원자적 RPC/트랜잭션 |
| 메모리 팀 코드 잠금 | `team_entry_attempts` + Durable Object/KV 분산 잠금 |
| 데모 멘토 토큰 (`/api/auth/demo-mentor`) | Supabase Auth 멘토 세션 JWT 검증, `DEMO_MODE=false` |
| SSE considerations | 15초 `: ping` 하트비트, 업스트림 유휴 타임아웃, 요청 ID 로깅 |

---

## 7. 실제 적용 시 2주 1단계 파일럿 범위

이 저장소는 1단계 파일럿의 **출발점(0일차 기준선)**입니다. 30일·200만 원에 5개 영역을 한 번에 다 넣는 대신, 아래 2주 파일럿으로 핵심 위험(키 유출, 팀 데이터 혼선, 비용 폭주)을 먼저 제거하는 것을 권장합니다. 상세 일정은 [`docs/pilot-2week.md`](docs/pilot-2week.md)에 있습니다.

| 구간 | 범위 | 산출물 |
| --- | --- | --- |
| Day 1 | 착수 미팅, 기존 프론트 개발 환경·호스팅·CORS·화면 흐름 확인, 작업지시서와 본 샘플의 차이 정리 | 연동 체크리스트, 확정 범위 |
| Day 2–4 | Supabase 프로젝트에 `schema.sql` 적용, 서버 저장소를 Supabase로 교체, 팀 코드 해시·잠금·세션 발급, RLS 역할별 테스트 | 실제 Supabase 스키마 + 통과한 RLS 테스트 |
| Day 5–7 | Cloudflare Worker에 SSE 프록시 배포, 실제 AI 키 시크릿 연결, mock/실제 전환, 분당·일일·월 상한, 오류·타임아웃 처리 | 스테이징 API, 실제 프론트에서 스트리밍 확인 |
| Day 8–9 | 멘토 읽기 전용 대시보드 API·최소 화면(또는 기존 화면 연결), 팀별 진행률·질문 로그 | 멘토 조회 화면 1개 |
| Day 10 | 기존 프론트 1개 화면 end-to-end 연동 확인, 자동화 테스트 정리, 운영 문서 초안, 60분 코드 설명 | 테스트 결과, 운영 문서 초안, 인수인계 기록 |

**1단계 완료 기준(검수 방법)**

- 멘티 팀 코드 로그인 → 질문 전송 → 프론트에서 SSE 응답이 실시간으로 표시되고 DB에 세션·메시지가 저장됨
- 다른 팀 JWT로 조회/수정 시도 시 RLS가 0건 또는 거부 (두 팀 계정으로 수동 + 자동 검증)
- API 키가 브라우저 네트워크 응답과 저장소 어디에도 나타나지 않음
- 일일 한도·월 상한 도달 시 각각 `429`/`402`로 차단되고 관리자 조회 가능
- 멘토 계정은 배정된 팀의 진행률·질문 로그만 조회하고 쓰기 요청은 거부됨
- `npm test`에 해당하는 자동화 테스트 통과 및 운영 문서·코드 설명 완료

**2단계(파일럿 이후, 약 2~3주)** — 오프라인 임시 저장 후 동기화 마무리(서버 멱등 수신은 1단계에 이미 포함), 보안 점검 보고서 최종본, 운영 문서 완성, 현장 테스트 지원.

---

## 8. 파일 구조

```text
ai-coach-backend-starter/
├── README.md
├── LICENSE
├── .env.example
├── .gitignore
├── package.json
├── wrangler.toml
├── server.mjs                 # Node 20+ 어댑터 + 정적 서빙
├── src/
│   ├── app.mjs                # 라우팅·인증·한도·SSE 파이프라인 (Workers/Node 공용)
│   ├── worker.mjs             # Cloudflare Workers 진입점
│   ├── config.mjs             # 환경변수 정규화 (비밀값은 서버에만)
│   ├── auth.mjs               # HMAC 토큰, PBKDF2 팀 코드 해시, 잠금, 레이트리밋
│   ├── providers.mjs          # mock / OpenAI 호환 / Anthropic 스트리밍 어댑터
│   ├── sse.mjs                # SSE 포맷·파서·청크 분할
│   ├── seed.mjs               # 데모 데이터 (Supabase 필드와 1:1)
│   └── store.mjs              # 메모리 데모 저장소 (운영 시 Supabase로 교체)
├── public/
│   ├── index.html             # 데모 UI (멘티 코칭 + 멘토 대시보드)
│   ├── app.js                 # SSE 클라이언트·대시보드 렌더링
│   └── styles.css
├── supabase/
│   └── schema.sql             # 테이블·인덱스·RLS·뷰·컬럼 권한 전체 SQL
├── tests/
│   ├── api.test.mjs           # SSE·인증·한도·CORS·제공자 어댑터 12개
│   ├── rls.test.mjs           # PGlite 실제 PostgreSQL RLS 매트릭스 8개
│   └── secrets.test.mjs       # 비밀값·개인정보 패턴 스캔 1개
└── docs/
    ├── demo-mentee.png
    ├── demo-mentor.png
    ├── pilot-2week.md         # 2주 1단계 파일럿 상세 범위
    ├── security-checklist.md  # 구현된 보안 통제 + 운영 전 체크리스트
    └── supabase-integration.md
```

---

## 9. 알려진 한계 (정직하게)

- 데모 API의 잠금·한도·사용량은 **프로세스 메모리** 기준입니다. Cloudflare Workers는 요청이 여러 아이솔레이트에 분산되므로 운영에서는 Durable Object 또는 PostgreSQL 트랜잭션으로 옮겨야 합니다.
- `/api/auth/demo-mentor`는 데모 전용입니다. 운영에서는 `DEMO_MODE=false`로 끄고 Supabase Auth 멘토 JWT를 검증해야 합니다.
- 팀 코드 해시는 Workers/Node 공용 Web Crypto에 맞춰 PBKDF2-SHA256 10만 회를 사용했습니다. 더 강한 Argon2id가 필요하면 서버 측 해시 서비스나 라이브러리로 교체할 수 있습니다.
- 실제 AI 제공자와의 과금·속도 제한은 가짜 업스트림 테스트로만 검증했습니다. 실제 키로의 호출은 1단계 파일럿에서 확인합니다.
- 오프라인 PWA 클라이언트 큐는 포함되지 않았습니다. 서버 측 멱등 수신(`client_message_id`)과 RLS는 준비·검증되어 있습니다.

---

MIT License · Copyright (c) 2026 Ainex Studio (에이넥스 스튜디오)
