# 2027 연말정산 미니 웹 계산기 (yearend-tax-mini)

- **라이브**: https://rlgns7724-afk.github.io/ainex-media/yearend-tax-calc/ (HTTP 200, 2026-12-24 15:01 KST)
- **호스팅**: `rlgns7724-afk/ainex-media` 레포 `gh-pages` 브랜치 `/yearend-tax-calc/` (GitHub Pages, 무료)
- **성격**: 2026년 귀속 연말정산(2027년 1~2월 정산) 예상 환급액을 계산하는 **무료 정적 페이지**. 로그인·서버·외부 스크립트 없음. 입력값은 브라우저 밖으로 나가지 않습니다.
- **연결 상품(에이넥스 스토어)**
  - `T02` 2027 연말정산 환급 계산기 엑셀 — 9,000원 — https://smartstore.naver.com/ainex-store/products/13967502901 (메인 CTA)
  - `T01` 2027 스마트 가계부 엑셀 템플릿 — 9,900원 — https://smartstore.naver.com/ainex-store/products/13967502900
  - `T03` 2027 셀러 1인사업자 매출 순수익 정산 마스터 엑셀 — 12,000원 — https://smartstore.naver.com/ainex-store/products/13967502902
  - 스토어: https://smartstore.naver.com/ainex-store

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 계산기·계산 흐름·절세 여력·상품 CTA·FAQ·면책 (JSON-LD WebApplication + FAQPage 포함) |
| `style.css` | 모바일 우선 스타일 (최대 폭 920px, 하단 고정 요약 바) |
| `app.js` | 계산 로직 (아래 참고) |
| `favicon.svg` · `robots.txt` · `sitemap.xml` | 기본 SEO 파일 |
| `README.md` | 이 문서 (사이트 동작에는 영향 없음) |

## 계산 로직 (T02 엑셀과 동일 구조)

`projects/2027-yearend-tax/scripts/build_workbook.py`의 2026년 귀속 기준표·수식(21단계 흐름)을 그대로 옮겼습니다.

1. 근로소득공제 (소득세법 제47조, 한도 2,000만 원) → 근로소득금액
2. 인적공제: 기본 150만 원 × 인원 + 경로우대 100만 + 장애인 200만 + 한부모 100만/부녀자 50만
3. 연금보험료공제(국민연금 근로자분) · 건강·고용보험료공제
4. 신용카드 등 소득공제: 총급여 25% 문턱, 공제율 15/30/40/40/30%, 한도 300~400만(7,000만 초과 250~300만) + 추가한도 300/200만
5. 주택청약(40%, 300만 한도) · 전세대출(40%, 1,000만 한도), 합산 400만 한도
6. 소득공제 종합한도: 카드 + 주택 합계 2,500만 원 초과분
7. 과세표준 = 근로소득금액 − 소득공제 합계 → 기본세율(6~45%) 누진공제 → 산출세액
8. 근로소득세액공제 (55%/30% 공식, 총급여별 한도 74만~20만)
9. 자녀세액공제 (9세 이상 자녀 25만/55만/55만+40만·명)
10. 연금계좌 세액공제 (연금저축 600만, 합산 900만, 15%/12%)
11. 보장성보험 12%(100만 한도) · 의료비 15%(난임 30%, 미숙아 20%) · 교육비 15%(300만/900만/명) · 기부금 15%(1,000만 초과 30%, 고향사랑·정치 10만 이하 110%)
12. 월세 세액공제 (총급여 8,000만 이하 무주택 세대주, 17%/15%, 1,000만 한도)
13. 혼인세액공제 50만(2026년 혼인신고분) · 출산·입양 30/50/70만
14. 표준세액공제 13만(특별소득·특별세액·월세 공제를 하나도 신청하지 않을 때, 자동 비교)
15. 결정세액(국세) = max(0, 산출세액 − 세액공제 합계) → 지방소득세 10% → 총 결정세액
16. 기납부세액 = 기납부 소득세 + 그 10% → 예상 환급액 = 기납부세액 − 총 결정세액
17. 절세 여력: 연금계좌 남은 한도 → 세액공제 증가액, 카드 문턱까지 남은 금액, 카드 한도 여력 → 한계세율 기준 세금 감소액

검증: 엑셀 샘플과 같은 값(총급여 5,200만·기납부 56만·부양가족 3명·카드 연 2,215만·연금 400만·교육비 200만·청약 240만·전세대출 1,200만 등)을 넣으면 예상 환급액 **261,525원**(총 결정세액 354,475원)으로 계산됩니다. 헤드리스 Chromium에서 오류 0건, 라이브 URL에서도 같은 결과 확인.

## 한계·면책

- 주요 항목만 반영한 **간이** 계산기입니다. 주택자금 이자·벤처투자·우리사주·외국인 특례 등 일부 항목은 다루지 않습니다.
- 2026년 8월 세제개편안(2027년 이후 적용)은 반영하지 않았습니다. 기준 확인일 2026-12-24.
- 세금 계산은 참고용이며 세무 자문이 아닙니다. 실제 환급액은 회사 연말정산과 홈택스 결과로 확정됩니다.
- 상품 가격은 2026-12-24 확인 기준이며, 상품 링크는 2026-12-24 네이버 커머스 API 스냅샷의 채널상품번호로 확인한 URL입니다.

## 배포·갱신 방법

- **왜 ainex-media 경로인가**: GitHub 연결 토큰이 새 레포 생성 권한(`createRepository`)이 없어 `gh repo create`가 거부되었습니다. 기존 공개 Pages 레포 중 랜딩 페이지들이 모여 있는 `ainex-media`(gh-pages)에 `/yearend-tax-calc/` 폴더로 배포했습니다. 새 전용 레포(`rlgns7724-afk.github.io/yearend-tax-calc/` 등)를 쓰려면 GitHub 연결에 레포 생성 권한을 준 뒤 이 폴더를 그대로 새 레포에 push하고 `index.html`·`robots.txt`·`sitemap.xml`의 canonical/URL만 바꾸면 됩니다.
- 수정 시: 이 폴더에서 고친 뒤 `ainex-media` gh-pages의 `yearend-tax-calc/`로 복사·커밋·push (아래 명령 예시).

```
git clone --depth 1 -b gh-pages https://github.com/rlgns7724-afk/ainex-media.git /tmp/ainex-media
cp -r projects/smartstore-sourcing/yearend-tax-mini/. /tmp/ainex-media/yearend-tax-calc/   # .git·README 제외
cd /tmp/ainex-media && git add yearend-tax-calc && git commit -m "Update yearend-tax-calc" && git push origin gh-pages
```
