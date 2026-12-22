# 보안 체크리스트

이 문서는 샘플에 구현된 통제와 실제 서비스 전환 시 추가할 통제를 구분합니다.

## 이미 구현·테스트된 통제

| 항목 | 구현 | 검증 |
| --- | --- | --- |
| API 키 서버 은닉 | 제공자 키는 `src/config.mjs`에서 서버 env로만 읽고 업스트림 요청 헤더에만 사용 | 가짜 OpenAI/Anthropic 업스트림 테스트에서 키 헤더 전달 확인, 응답·헤더·오류 본문에 키 미포함 확인 |
| SSE 스트리밍 | `text/event-stream`, `Cache-Control: no-cache, no-transform`, `X-Accel-Buffering: no` | Node HTTP 서버 테스트에서 여러 청크 수신 확인 |
| 인증 실패 처리 | 팀/멘토 토큰 서명·만료 검증, 역할 검사 | missing/invalid 401, wrong role 403, wrong method 405 테스트 |
| 팀 코드 보관 | PBKDF2-SHA256 10만 회 해시, 대소문자·공백 정규화 | 로그인 테스트, 코드 평문 저장 없음 |
| 반복 실패 잠금 | 동일 IP 해시 5회 실패 시 15분 잠금, `Retry-After` | 4회 401 → 5회 429 → 시간 경과 후 해제 테스트 |
| 분당·일일 한도 | 팀별 슬라이딩 윈도우, UTC 일일 카운터 | 429 `rate_limit_exceeded`, `daily_limit_exceeded` 테스트 |
| 월 지출 상한 | 최대 출력 토큰 기준 사전 예약 비용으로 초과 차단(402), 성공 요청만 원장 기록 | 402 테스트, 실패·중단 스트림 미집계 테스트 |
| 입력 검증 | 메시지 1~4,000자, JSON 본문 16KB 제한, 잘못된 JSON 400 | 400/413 테스트 |
| CORS | 동일 origin + `ALLOWED_ORIGINS` 허용 목록, preflight 204/403 | 허용/차단 origin 테스트 |
| 보안 헤더 | HTML/JS/CSS에 CSP, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'` | Node 서버 테스트에서 CSP 확인 |
| 경로 탐색 방지 | 정적 서버 경로 resolve 후 `public/` 밖 거부 | `/..%2f..%2fpackage.json` 403/404 테스트 |
| Supabase RLS | 모든 앱 테이블 RLS, SECURITY DEFINER 불리언 헬퍼 + `search_path=''`, 컬럼 단위 GRANT, `security_invoker` 뷰 | PGlite 실제 PostgreSQL 역할별 8개 테스트 |
| 서버 전용 테이블 | `team_access_codes`, `team_entry_attempts`, `usage_ledger` 쓰기 차단 | mentee/anon `permission denied` 테스트 |
| 오프라인 멱등성 | `(team_id, client_message_id)` 부분 유니크 + `ON CONFLICT DO UPDATE` | 재전송 시 행 1개 유지 테스트 |
| 비밀값 커밋 방지 | `.gitignore`에 `.env`, `.dev.vars`; `.env.example`은 플레이스홀더만 | `tests/secrets.test.mjs` 스캔 |
| 데모 기능 차단 | `DEMO_MODE=false` 시 `/api/demo/config`, `/api/auth/demo-mentor` 404 | 테스트 |

## 실제 서비스 전환 시 추가할 통제

- [ ] `DEMO_MODE=false`, `SESSION_SECRET`·제공자 키·`TEAM_CODE_PEPPER`·`IP_HASH_SALT`를 Cloudflare 시크릿/Supabase Secrets로 등록
- [ ] Supabase `service_role` 키는 Worker 서버 시크릿에만 두고 절대 프론트 번들·저장소에 넣지 않음
- [ ] 분당·일일·월 한도를 Durable Object 또는 PostgreSQL 원자적 RPC/트랜잭션으로 차감 (아이솔레이트 간 경쟁 조건 제거)
- [ ] 팀 코드 잠금을 `team_entry_attempts` 감사 로그와 Durable Object/KV로 분산 처리, 관리자 코드 회전 절차 문서화
- [ ] 멘토 인증을 Supabase Auth JWT 검증(서명·만료·역할·배정 팀)으로 교체
- [ ] 업스트림 호출에 연결·유휴 타임아웃, 지수 백오프, SSE `: ping` 하트비트 추가
- [ ] 로그에 프롬프트 원문·개인정보·토큰을 남기지 않고 요청 ID만 상관관계용으로 기록
- [ ] Supabase 백업·복구 절차, RLS 정책 회귀 테스트를 CI에 고정
- [ ] 의존성 취약점 점검(`npm audit`), Cloudflare WAF/속도 제한 보조 규칙 검토
- [ ] 청년 창업가 개인정보(이름·연락처·사업 아이디어) 보존 기간·삭제 요청·접근 최소화 정책 확정
- [ ] 운영 전 실제 Supabase 프로젝트에서 두 팀·두 멘토 계정으로 RLS 수동 침투 테스트 실시
- [ ] 보안 점검 보고서에 위 항목별 결과와 잔여 위험 기록
