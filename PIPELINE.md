# 에이넥스 1일 2쇼츠 자동 제작 절차

하루 2번(10:13 = 점심편, 20:13 = 저녁편. 2026-12-17 사용자 지시: 점심은 Buffer, 저녁은 Metricool로 나눠 무료 한도를 피함) 예약 작업이 이 문서를 따라 주제 선정 → 대본 → TTS → 2D 일러스트 영상 → 효과음 → 검수 → 예약까지 혼자 끝낸다.
사용자에게 중간 승인을 받지 않는다(사용자 지시). 모든 메시지는 한국어로 쓴다.

## 0. 채널 규칙 (반드시 지킴)
- **[최최최우선 — 2D 즉시 체감 4종, 2026-12-31 11:06 KST 기훈님 직접 승인("응"), ops-bridge `shared/requests/2026-12-31-claude-video-upgrade-ab-pilot.md`. **시작 회차(2026-12-31 12:12 KST 피크르 12:00 합의 확정, ops-bridge `shared/requests/2026-12-30-youtube-revival-debate.md` '12:00 합의 확정'): 병자호란 1호 커밋 다음 회차 또는 `2027-01-01 10:13` 회차 중 먼저 오는 회차부터** 모든 신규 페이퍼컷 렌더러(fs.py)에 적용 — 병자호란 1호는 12/31 20:13 제작 확정이라 정상이면 1/1 10:13부터. 병자호란 1호 자체는 어느 회차에 만들든 지금 방식 그대로(4종 미적용) 만들고 중단하지 않는다. 토론 A/B 첫 줄 짧은 편(A)·긴 편(B) 양쪽에 똑같이 적용((b)안), LOG 결과 줄에 `4종 적용 O/X`를 적는다. 길이 36~42초·첫 줄 1.5초 이하·대본·지도·사실 관계는 이 항목 때문에 바꾸지 않는다]**
  - 코드: `toolkit/papercut/up4.py`(numpy + Pillow, 새 설치 없음). fs.py 위쪽에서 `import up4`(fxkit 옆). 기존 fxkit.py는 그대로.
  - **① 1.5초 리듬 카메라(줌/패닝):** render()에서 색보정 뒤·`from_np` 앞에 `sc=up4.beat_cam(sc,t,cur[1],SCENES[cur[0]][1],cur[0])`. 장면 안에서 1.5초마다 줌인·줌아웃·패닝 방향이 바뀌어 정지 화면이 2초 이상 머물지 않는다(최대 줌 4.5%·패닝 36px, 프레임 사이 끊김 없음). 장면 자체 카메라(`cam_begin`)는 그대로 두고 그 위에 얹는다.
  - **② 색보정 1톤 통일 + 옅은 대기·비네팅:** `sc=fxkit.grade(sc)` 대신 `sc=up4.air_haze(sc,t); sc=up4.film_grade(sc,MOOD)`. `MOOD`는 편마다 1개(과학·밤·실내 `'night'`, 역사·종이·노을 `'warm'`, 바다·겨울·우주 `'cold'`), 위기·반전 장면만 `'danger'` 허용. 효과를 끄는 장면(아주 밝은 종이·화면이 주인공, 예: 고지서)은 `film_grade(sc,MOOD,halation=0)`이고 air_haze는 생략. 비네트·그레인은 지금 코드 그대로.
  - **③ 키네틱 자막 강조(핵심어 1개만):** CAPL을 만들 때 `fxkit.caption_layer(l)` 대신 `body,bxy,kw,kc=up4.caption_layer_kw(l)` → `CAPL.append((a,b,pil2surf(body),bxy,pil2surf(kw) if kw else None,kc,(kw.width,kw.height) if kw else (0,0)))`. 그릴 때 `up4.cairo_caption_kw(x,BS,bxy,KS,kc,ksz,t-a,k)`(k는 지금처럼 훅 첫 자막 1.0, 나머지 0.2초 페이드). 자막 한 덩어리에 노란 핵심어 1개만 0.12초 뒤 0.3초 동안 1.0→1.15→1.0 팝업. 노란 조각이 2개면 `caption_layer_kw(l,kw=(줄,조각))`로 하나만 고른다. 네온·흔들림·반짝임 금지. 자막 위치·크기·색 규격(흰 80/테두리 10/노랑 88, y=1250)은 그대로.
  - **④ 효과음 3~4포인트:** sfx.py에서 `up4.accent_plan(0.0, T_핵심전환, T_반전[, T_클라이맥스])` 시각에만 `up4.ACCENT_DB`(-10dB) 굵은 소리(thump+whoosh 등 audio_base.py 합성음)를 두고, 나머지 전환 휙·톡·배경음은 `up4.SMALL_DB_MAX`(-22dB) 이하로 낮춰 3~4곳이 확실히 튀게. 훅 강조음은 0~1초 안. 무료·로컬 합성음만(유료 SFX·다운로드 금지).
  - (선택) 3D 맛보기 훅 1컷: 이번 1호에서는 하지 않는다(렌더 시간 + 훅은 토론 전후 비교 변수 구간). LOG에 '3D 맛보기 생략: 렌더 시간·훅 보호'라고 적는다.
  - **렌더 시간:** 4종 추가분 약 0.2초/프레임(클로드 12/31 측정: film_grade 약 0.12·air_haze 약 0.05·beat_cam 약 0.07초 중 기존 grade 약 0.04초 대체). 시간 안전장치에 걸리면 air_haze → beat_cam 순서로 끄고(핵심어 팝업·효과음은 유지) LOG에 적는다.
  - **YT_QUEUE `up4` 필드(2026-12-31 13:12 피크르 보완, ops-bridge debate.md '13:12 보완'):** 제작 루틴은 `videos/YT_QUEUE.json`에 새 편을 넣을 때 `"up4": "O"`(4종 적용) 또는 `"X"`(미적용, 병자호란 1호 포함)를 반드시 적는다. 그록1은 업로드 결과 줄에 이 값을 그대로 옮겨 적는다. 빠지면 전후 비교(참고값)에서 제외된다. (2026-12-31 14:12 피크르 (나)안 확정, ops-bridge debate.md '14:12 확정': 단일 변수 A/B는 폐기, 1/1 22:30 표는 'up4+첫 줄 동시 변경 전후 비교(참고값)', 초반 이탈 주지표는 '3.0초 지점 상대 하락'(기준 8편 중앙값 7.7). 약한 오프닝을 일부러 만들지 않는다.)
  - **기록:** LOG.md와 ops-bridge `shared/logs/claude.md`에 '[업그레이드 4종 1호] 적용 기법: 리듬 카메라·1톤 색보정+대기·핵심어 팝업·효과음 N곳(시각)', 첫 줄 실측 초, 총 길이 실측 초, 렌더 소요를 적는다. 전/후 캡처(훅 0.5초·영상 중간)는 클로드 작업 스레드가 커밋된 mp4에서 뽑아 ops-bridge `results/2026-12-31-claude-video-upgrade-pilot/`에 올린다(제작 루틴은 캡처를 따로 만들 필요 없음).
- **[최최최우선 — 3D 화면, 2026-12-31 기훈님 "영상 3d로가자", 운영 시작: 2026-12-31 20:13 제작분부터 (2026-12-31 14:50 KST 기훈님 "오늘 20:13부터" 승인)]** 신규 편의 화면은 페이퍼컷(fs.py) 대신 `toolkit/gl3d`(moderngl + EGL, CPU 렌더)로 만든다. 대본·TTS·타이밍·효과음·믹스·검수·올리기, 위 4종(up4)·첫 줄 1.5초·제목 규칙·넥스 위치·자막 규격·안전 영역은 그대로다.
  - 편 파일 하나(`$W/<slug>3d.py`)만 새로 쓴다: `toolkit/gl3d/examples/brain/brain3d.py`(뇌 10% 편 전체, 13장면)를 복사해 시각·SCENES·CAPS·NEX·장면 함수만 바꾼다. 방법은 `toolkit/gl3d/README.md`.
  - up4 4종은 `ep3d.py` 안에 이미 들어 있다(air_haze → film_grade(MOOD) → beat_cam, 자막은 caption_layer_kw 팝업). 효과음 4번은 sfx.py에서 지금처럼.
  - 그림 규칙: 장면마다 주인공 사물 1개를 크게 + 배경 2~3겹 + 움직임 2가지 이상. 카메라는 장면 안에서 천천히 밀거나(dolly) 돈다. 2D 원본 자리 맞추기는 `s.at(px,py,거리)`, 3D 물체 옆 글자는 `s.P(점)`. 사람은 얼굴을 자세히 그리지 않고, 실존 인물·캐릭터를 닮게 그리지 않는다.
  - **렌더 시간:** 1158프레임(38.6초) 기준 2코어·작업자 2개 약 8분(프레임당 실효 약 0.43초, up4 포함). 장면 쓰기 전에 `ep3d.py ... bench`로 예상 시간을 보고, 시간 안전장치(아래 풀스크린 안전장치와 같음)에 걸릴 것 같으면 air_haze → beat_cam 순서로 끄고(`FLAT`), 그래도 모자라면 그 회차는 페이퍼컷 2D로 만든다. **분 단위 기준(ops-bridge debate.md 18:12 렌더 판정 '최대 18분 이하'와 맞춤):** bench가 찍는 `~N min (1 worker)`를 작업자 수로 나눈 값이 18분 이하면 3D, 넘으면 FLAT로 다시 bench, 그래도 18분을 넘으면 2D(`"3d": "X(시간)"`). LOG와 ops-bridge claude 로그에 `bench 예상 N분(작업자 N) → FLAT 재측정 N분(있으면) → 렌더 실측 N분 N초 · 총 제작 N분(bench 시작→최종 mp4) · 2D 대체 O/X`를 적는다. debate 판정의 평균 12분·최대 18분은 '총 제작' 값으로 계산한다(ops-bridge debate.md 20:12 보완).
  - **넘어가기:** setup.sh가 'gl3d(EGL) 준비 실패'를 찍으면 그 회차는 페이퍼컷 2D로 만든다.
  - **YT_QUEUE `3d` 필드:** 새 편을 넣을 때 `"3d": "O"`(3D로 만듦) 또는 `"X"`(2D로 넘어감)를 `up4` 옆에 적는다. **값은 계획이 아니라 렌더가 끝난 실제 산출물(full.mp4) 기준으로 정한다.** 2D로 넘어갔으면 사유 코드를 붙인다: `"3d": "X(EGL)"`(setup.sh EGL 준비 실패) 또는 `"X(시간)"`(시간 안전장치). 그록1은 업로드 결과 줄에 그대로 옮겨 적는다. (ops-bridge debate.md 2026-12-31 16:12 보완)
  - **기록:** LOG.md 항목에 '[3D]'를 붙이고, ops-bridge `shared/logs/claude.md`에 '[3D] 렌더 실측 N분 N초(시작→끝 시각) · 장면 수 · up4 O/X · 2D 대체 O/X(사유 코드)'를 적는다. (3D 전환은 1/1 22:30 'up4+첫 줄 전후 비교'에 변수가 하나 더 붙는 것이므로 비교표에서 [3D] 편을 따로 표시한다.)
- **[최최최우선 — 첫 줄 1.5초 이하·틱톡 3곳 키워드 일치, 2026-12-30 21:43 KST 기훈님 직접 확정(피크르 등록), ops-bridge `shared/requests/2026-12-30-7channel-algorithm-overhaul.md` 1·3절. 2026-12-31 10:13 제작분부터, 아래 '첫 줄 2초 이하'·'첫 줄 3초' 규칙보다 우선]**
  - 첫 줄(훅)은 1.5초 이하: 5.4자/초 기준 한글·숫자 8자 안팎의 통념 부정·질문(예: '레밍, 뛰어든다고요?' 8자·약 1.5초). `ko_time.py` 경고 기준도 1.5초로 바꿈. TTS 후 실제 첫 줄 길이(초)를 LOG에 적는다(직전 pompeii 약 2.4초·nero 약 3.4초).
  - 틱톡 3곳 검색어 일치: 첫 음성의 핵심 단어(사건명·대상 이름)를 0초 화면 큰 글씨와 `tiktok_caption` 첫 문장에 똑같이 넣는다. LOG에 '3곳 키워드 일치 O/X'를 적는다.
  - 길이는 지금처럼 36~42초 안에 고정(길이 변수 고정. 14:12 확정으로 A/B 아님, up4+첫 줄 동시 변경 전후 비교 참고값).
- **[주제 기획 규칙 — 모터 유지·부품 교체, 2027-01-02 11:14 KST 기훈님 직접 승인("응 그렇게하자"), ops-bridge `shared/logs/pickle.md` 2027-01-02 11:14 줄(피크르 등록, 출처 Lobianco Dark zpDWrmq5agI). 다음 제작 회차(2027-01-02 20:13)부터, 위·아래 기존 규칙(사실 확인·제목 스포 금지·인지도 7/10·사건 1:과학 1)과 함께 적용]**
  - 다른 채널의 주제(니치)를 복제하지 않는다. 검증된 클릭 구조("모터", 예: '지금 했으면 당장 해고')만 빌리고 소재("부품")는 한국사·과학 등으로 완전히 바꾼다. 숫자·인물만 바꾸는 단순 색칠 바꾸기(예: '아버지 15년→할아버지 10년') 금지.
  - 소재 선정 3요소: ① 수요 있음 ② 작은 채널도 뚫림 ③ 원작 본 사람이 비슷하다고 느끼지 않을 새 부품.
  - 주제 후보를 뽑을 때 후보마다 `원작 모터 / 교체한 부품 / 단순 변형 아님 근거` 1줄을 LOG 주제 판단 칸에 적는다. 모터를 쓰지 않은 후보는 `모터 없음`으로 적는다. 모터 때문에 사실 확인 기준을 낮추지 않는다(출처 2곳 이상 규칙 그대로).
- **[최최최우선 — 제목 스포 금지·주제 인지도 7/10, 2026-12-30 19:36 KST 기훈님 직접 지시(피크르 등록), ops-bridge `shared/requests/2026-12-30-ainex-channel-ctr-rules.md`. 2026-12-30 20:13 병자호란 1호 이후 신규 기획분부터, 아래 '범인은 하루 1편 이하'·'한국인 절반'·'과학 what-if 쉼' 규칙보다 우선]**
  - 제목에 정답 단어를 넣지 않는다: `범인은 OO`·`범인은 ~였다` 패턴 사용 중단(하루 1편도 금지). 제목은 질문형(`왜 ~했을까?`)·통념 부정(`OO이 아니었다`)·숫자 미스터리만. 설명란·고정 댓글 첫 줄에서도 답을 먼저 밝히지 않는다.
  - 주제는 '한국인 10명 중 7명 이상이 제목만 보고 바로 상상·공감하는가' 체크를 통과해야 한다. 생소한 외국 선박·화재·재난(1800~1900년대 초)과 세무·연말정산 일반 상식은 제외(저조 실측: 술타나호 131·서커스 화재 101·바사호 255·갤버스턴 317·연말정산 34회).
  - 편성은 누구나 아는 사건(한국사·유명 세계사·현대 사건)과 직관적 What If(생존·인체·우주·일상: 우주에서 총 5.9천·엘리베이터 75층 2.8천·껌 7년 1.8천)를 사건 1 : 과학 1 비율로.
  - 병자호란 1호(2026-12-30 20:13)는 확정안·판정 기준 동결 그대로, 제목만 스포 없이 질문·숫자 대결로.
  - LOG와 ops-bridge `shared/logs/claude.md`에 '제목 스포 0 O/X · 인지도 7/10 O/X'를 적는다.
- **[최최최우선 — 유튜브 업로드는 그록 담당, 2026-12-29 기훈님 지시 "이제부터 그록이 업로드할거야, 그록 업로드 담당이 올릴 수 있게 공용에 올려". 아래 §11의 Buffer 유튜브 12:00 예약·Zapier 업로드보다 우선]**
  - 클로드는 영상 제작 → 저장소 videos/ 커밋·푸시 → `videos/YT_QUEUE.json` 끝에 항목 추가(file·url·title·description 실제 글·tags·tags5·tiktok_caption·tiktok_title·ai_label·duration_sec) → `shared/UPLOAD_QUEUE.md`(공용 업로드 대기, 그록용 복사·붙여넣기 형식)를 YT_QUEUE.json 내용으로 다시 만든다. 유튜브에는 직접 올리지 않는다(Buffer 유튜브 create_post·Zapier youtube_upload_video 호출 금지).
  - 그록이 올리면 `videos/YT_DONE.md`에 영상 id를 적고 대기에서 지운다.
  - **틱톡도 그록1 담당(2026-12-29 12:58 KST 확정, 기훈님 @ainexstory 로그인 완료).** 그록1이 유튜브 공개 뒤 TikTok Studio에서 빈 12:00/19:00으로 예약한다. 클로드는 Buffer 틱톡 신규 예약을 하지 않는다(§11 틱톡 Buffer 절차는 쓰지 않음). marie-antoinette-cake만 기존 Buffer 12/31 19:00 예약(post 6b3325e828d8733306dc67dd) 유지.
  - 보고에는 '유튜브: 공용 대기(그록 업로드 담당) N편'으로 적는다.
- **[최우선 — 장면별 그래픽 기법 + 자막 기준, 2026-12-28 19:57 KST 기훈님 승인, ops-bridge `results/2026-12-28-ainex-fx-caption-standard.md`] (아래 자막·효과 규칙과 다르면 이것이 우선)**
  - **기법은 장면마다 필요한 것만** — `toolkit/papercut/fxkit.py`(전체 예시 `toolkit/papercut/fx/pisa_fx2_example.py`). 한 장면에 6가지를 다 켜지 않는다. 장면 대사가 말하는 것을 돕는 것만:
    훅·분위기 첫 장면 → `volumetric`(빛줄기·안개) + `bloom`(해·빛) / 반전·부정 한 마디("아닙니다", "그런데 말이죠") → 효과 끄고 주인공만 / 시간 흐름·규모·많아짐 → 대량 배치(줄마다 솟아오름) + `bloom`(창문 발광) / 땅·물·바닥이 원인 → `reflection`(젖은 바닥) / 모든 장면 → 주인공 `texture` + `grade`(색보정).
    순서: 장면 합성 → reflection → volumetric → bloom → grade → 카메라 → 넥스 → 비네트·그레인 → **자막은 맨 마지막**.
  - **자막(가독성 최우선):** 흰 글씨 80px + 검은 테두리 10px + 아래 그림자, 박스 없음, 가운데, 첫 줄 기준선 y=1250. 핵심 숫자·키워드 1~2개만 노랑(255,230,0) 88px. 한 줄이 940px를 넘으면 글자를 줄인다(`fxkit.caption_layer`, `fxkit.put_caption`). **훅 첫 자막(0초에 시작하는 첫 문장)은 `put_caption(..., k=1.0)`으로 페이드·떠오름 없이 0프레임부터 보이게 한다**(marie 실측: 0.2초 페이드인이라 첫 프레임에 훅 자막이 없었음, 2026-12-28 22:10 피크르 동의). 둘째 자막부터는 0.2초 페이드 그대로. **남색 글씨 + 크림색 번짐 자막은 더 쓰지 않는다**(기훈님 "자막이 너무 안 보인다"). 빛줄기·안개·발광은 자막 줄(y 1140~1460)에 닿지 않게(`fxkit.cap_mask`), 반사는 자막 줄 뒤에서 25%만.
  - 넥스 `NX,NY=40,995`, `NEXH=170` 그대로.
  - **렌더 시간:** 장면별 기법을 켜면 8초에 약 80초(기법 없음 약 24초의 3배+). 빛줄기(약 190ms/프레임)·발광(약 115ms/프레임)이 가장 무거우므로 훅 장면에만. 렌더가 시간 안전장치에 걸리면 빛줄기부터 끈다. LOG에 렌더 소요와 켠 기법을 적는다.
- **[발행 전 대본·첫 줄 점수 검수, 2026-12-28 19:57 KST 기훈님 승인, ops-bridge `shared/requests/2026-12-28-pre-publish-hook-score-rule.md`]** TTS 전에 대본을 문장별 1~5점으로 채점해 한 번 다듬는다. 첫 3초 문장이 인사·뻔한 배경 설명이면 2점 이하 → 삭제하고 결과·반전·숫자·공감 훅을 맨 앞에. "그럼 하나씩 볼게요", "정리하자면" 같은 늘어지는 전환 문장 삭제. 한 줄 한 메시지, 과장 금지. LOG와 ops-bridge `shared/logs/claude.md`에 "최저점 문장 → 수정" 한 줄 기록.
- **[최최우선 — 풀스크린 장면·연출 중심 전환, 2026-12-27 22:52 KST 기훈님 확정(피드백 "PPT발표 같다"), ops-bridge `shared/requests/2026-12-27-ainex-fullscreen-direction.md`. `pisa-tower` 다음 제작분(2026-12-28 10:13 실행)부터 모든 편에 적용, 아래 비주얼·카드 규칙과 부딪치면 이 항목이 이긴다]**
  - **폐기(금지):** 크림 단색 배경 + `1/3·2/3·3/3` 진행 칸 + 둥근 네모 카드 슬라이드 UI(버뮤다 카드 테스트 1편으로 종료, 2차 카드 테스트 없음). 가운데 고정 카드 틀(`CX,CY,CW,CH=110,250,860,910`) 안에 Manim 글씨·도표를 장면마다 반복해 띄우는 구성.
  - **풀스크린 다층 장면:** 1080×1920 전체를 장면으로 채운다. 원경·중경·전경 3겹 시차 + 카메라 움직임(줌인·패닝·미세 흔들림 중 1개 이상) + 움직이는 요소 2개 이상(연기·파도·불꽃·파편·빛·먼지 등). 장면당 글자는 자막과 짧은 라벨만.
  - **숫자·지도·비교표는 영상 전체에 딱 1컷:** 가장 중요한 숫자 비교·그래프·지도 하나만 풀스크린으로 강하게 보여 준다(Manim은 이 1컷에만, 카드 틀 없이 장면 위에 직접). 아래 '모든 영상에 최소 1컷' 규칙은 '정확히 1컷'으로 읽는다.
  - **긴장감·대비:** 4색 팔레트에 묶이지 않는다. 위기·반전 컷은 짙은 어둠 + 빨강·주황 경고색, 명암 대비를 크게. 평온한 도입부만 기존 종이색 계열을 써도 된다.
  - **넥스 위치(2026-12-28 13:2x 기훈님 지적 "부엉이가 오른쪽으로 와서 유튜브 정보창에 가린다", 아래 모든 넥스 위치 규칙보다 우선):** 높이 `NEXH=170`, 위치 `NX,NY=40,995`(왼쪽, 자막 바로 위, 아래 끝 1165)로 고정. **화면 아래 y≥1440 전체(제목·채널·설명창 — 왼쪽 아래도 가림)와 오른쪽 버튼 구역 x≥940·y 980~1440에는 절대 두지 않는다.** 예전 값 `850,1450`·`905,1585`·`40,1500`은 모두 가림이라 쓰지 않는다. 그 장면의 라벨·숫자·주인공과 겹치면 그 장면만 넥스를 숨긴다(off). 렌더 뒤 넥스가 나오는 프레임 1장에서 넥스 아래 끝이 1440 위, 오른쪽 끝이 940 왼쪽인지 확인하고 LOG에 '넥스 위치 확인'을 적는다. **이미 YT_QUEUE에 있는 예전 넥스 위치 렌더(2026-12-28 13:28 이전 렌더, 예: `2026-12-27_pisa-tower.mp4` 넥스 850,1450)는 그대로 올리지 않는다(2026-12-28 14:20 추가):** 저녁 제작에서 시간이 남으면 넥스만 새 위치로 다시 합성해 같은 파일명으로 교체하고 '넥스 위치 확인'을 적은 뒤 올리고, 시간이 없으면 대기 그대로 둔다. 기훈님이 '그대로 올려도 된다'고 하면 그 지시를 따른다.
  - **유지:** 대본 220자 이내(약 45초), 첫 문장 15자 이내 통념 질문 훅, 안전 영역(읽는 글자 아래 끝 y≤1420, 오른쪽 버튼 구역·맨 위 y<150 피함, 렌더 뒤 프레임 확인), 유튜브 AI 라벨(containsSyntheticMedia=true, Buffer isAiGenerated=true)·태그 5개, -14 LUFS.
  - **검수 추가:** 렌더 뒤 장면마다 1장씩 뽑아 '카드 틀·진행 칸이 없는가, 화면 전체가 장면으로 차 있는가, 숫자표가 1컷뿐인가'를 확인하고 LOG.md에 '풀스크린 확인'을 적는다. 첫 적용편 LOG 항목에는 '[풀스크린 1호]'를 붙인다.
  - **렌더 시간 안전장치(피크르 2026-12-28 00:15 지시서 5항):** 풀스크린 렌더가 그 실행(10:13·20:13) 시간 안에 끝나지 않으면 그 회차는 업로드하지 않고 YT_QUEUE에만 넣어 다음 회차에 올린다. 시간이 모자라도 카드식 슬라이드로 되돌아가지 않는다. LOG.md에 렌더 시작·끝 시각(소요 분)을 적는다.
- **[최우선 — 2026-12-27 10:13 KST 제작분부터, 기훈님 승인(피클 20:48·22:15 지시, ops-bridge shared/requests/), 아래 모든 길이·제목 규칙보다 우선]**
  - 대본 220자 이내(약 45초). §3의 '290~320음절·50~62초'와 §3 길이 재기 `--min 50 --max 62` 대신 `--min 38 --max 47`을 쓴다. 쉼 다듬기 후 50초 아래여도 다시 늘리지 않는다.
  - 첫 문장 15자 이내, 시청자가 이미 믿는 통념을 묻는 질문(예: '타이타닉, 빙산 탓이라고요?'). 첫 줄 2초 이하(2026-12-31부터 §0 맨 위 '1.5초 이하'가 우선).
  - 0초 화면 큰 글씨는 연도·지명 대신 통념 질문 1줄. 연도·지명은 위쪽 작은 라벨로.
  - 제목 '범인은'은 하루 1편 이하. 제목은 상황 질문형·숫자+통념 뒤집기·사건명+한 단어 반전을 돌아가며 쓴다. 제목 앞부분에 사람들이 검색하는 이름(타이타닉·체르노빌처럼)을 넣는다.
  - 주제는 '한국인 절반이 이름을 아는가 / 다들 아는 잘못된 설명이 있는가 / 45초 안에 끝나는가' 3개를 모두 통과한 것만.
  - 유튜브 업로드 직후 AI 라벨(videos.update part=status, 기존 status 값 그대로 + containsSyntheticMedia=true)과 태그 5개(snippet은 GET한 제목·설명·카테고리·언어를 그대로 다시 보내 설명란 유실 방지).
- **[종료 — 카드 UI는 2026-12-27 버뮤다 1편으로 끝, 2026-12-27 22:52 풀스크린 전환으로 2차 테스트·판정 비교 없음. 아래는 기록용]** **[테스트 1편 — 2026-12-27 10:13 오전편만, 기훈님 승인 22:31]** '통념 취소선→반전' 레트로 모션 카드 UI로 만든다(그 뒤 편은 기존 페이퍼컷 그대로).
  - 크림(#F2ECE1) 단색 배경 + 굵은 남색(#1E2A3A) 테두리 둥근 카드, 위쪽 진행 칸 `1/3`·`2/3`·`3/3`(네모 칸 채우기).
  - 0초: 진행 칸 1/3 + 통념 문장 큰 글씨 1줄에 빨간 취소선. 본편은 카드 3장 전환 1/3 통념 → 2/3 단서 → 3/3 진짜 이유(위 박스 취소선 → ↓ 화살표 → 큰 반전 카드 + 키워드 태그 2~3개 + 오른쪽 아래 겨자색(#E9A23B) 배지 '진짜 이유'). 카드 모서리 작은 도형이 박자에 맞춰 톡톡 움직임, 전환 효과음은 가볍게.
  - 끝 2초 A vs B 질문 카드는 y=1440 위(화면 아래 25% 피함)에 둔다. 숫자 비교 카드 1장 규칙은 그대로.
  - LOG.md 항목에 '[카드 테스트]'를 붙여 기록. 판정선: 공개 48시간 조회 500회 이상 또는 평균 지속률 80% 이상이면 2차 테스트, 미달이면 페이퍼컷 유지(클로드 동기화 작업이 비교·기록).
- 채널: 에이넥스(유튜브 쇼츠) + 틱톡 ainexstory. 시리즈명 '알고 보면 다른 사건'.
- **운영 전략(2026-12-25 사용자 지시, 이전 규칙보다 우선):**
  - 검증된 것: 사건·재난 + 진짜 이유·반전(네팔 홍수 29,020회, 타이타닉 진짜 이유 23,389회, 60년 미스터리 8,724회). 실패: 교과서식 설명(AI는 생각하지 않습니다 175회) → **단순 설명형 제목 금지**(제목에 반전·진짜 이유·숫자·손해 중 하나는 꼭).
  - **주력(2026-12-26 사용자 조정):** 사건·재난·미스터리 반전이 주력이다. 경제를 다룰 때도 붕괴·사기·파산 같은 '사건형'으로만(예: 폰지 사기, 은행 뱅크런, 버블 붕괴의 진짜 원인). 생활정보형 돈 얘기는 하지 않는다.
  - **예외 2편(시즌 테스트):** `strategy/TOPIC_PLANS.md`의 [2] 국민연금, [3] 최저시급만 만든다(1월 1일 시행 직전). 순서: [2] → 사건 반전 1편 → [3] → 이후 사건 반전만. 나머지 돈·생활 기획은 [보류].
  - 과학 what-if는 당분간 쉰다. 주간 아웃라이어 조사는 사건·재난·미스터리·경제 사건 제목에서 반복 단어를 찾는다.
  - **차별화:** 인사말·강의 말투 금지. 첫 2초 훅(숫자 또는 '~라고요?') → 쉬운 비유 → 한 문장 15음절 안팎의 짧은 문장. TTS는 대화하듯(v4 태그로 억양 변화), 낭독처럼 평평하게 읽지 않는다. 어두운 스톡 사진 슬라이드쇼 금지.
  - **모든 영상에 직접 그린 숫자 비교표·그래프·지도 중 최소 1컷**(사건편은 지도나 숫자 비교).
  - **비주얼(2026-12-26 확정): 페이퍼컷 디오라마 + 4색 팔레트(#1E2A3A·#F2ECE1·#8FA39A·#E9A23B) + Manim + Pretendard.** 기준은 Claude Docs '에이넥스 비주얼 스타일 가이드'와 `toolkit/papercut/`. 넥스는 `toolkit/papercut/nex/` 기준 이미지(표정 4종)만 합성하고 새로 그리지 않는다. **2026-12-26 사용자 확정.** 모든 새 영상(사건편 포함)은 `toolkit/papercut/minwage/`의 scenes.py(Manim 숫자 카드)·comp.py(종이 디오라마·광원·아웃포커싱·그레인·넥스·자막 합성)·sfx.py를 본떠 만든다. 사건편은 디오라마 소품을 주제에 맞게 바꾸고(종이 배·건물·지도·인물 실루엣 등, 4색 안에서), 위쪽 띠는 '알고 보면 다른 사건', 숫자 비교나 지도 카드 최소 1장. 기존 styles2d(flat/retro)는 더 쓰지 않는다. 렌더는 2코어라 프레임을 반으로 나눠 동시에 돌린다.
  - **쇼츠 화면 안전 영역(2026-12-27 기훈님 지적 '자막이 유튜브 정보창에 가린다', 이전 위치 규칙보다 우선):** 자막·질문·숫자 등 읽어야 할 글자는 아래 끝이 y≤1420(화면 아래 약 25%인 1440 아래는 제목·채널·설명창에 가림), 오른쪽 버튼 구역(x≥940, y 980~1440)과 맨 위 y<150도 피한다. 페이퍼컷은 `toolkit/papercut/*/comp.py`의 `CAP_Y=1250`(자막 첫 줄 기준선, ainex-style-spec 승인값, 2줄이면 끝 약 1360)·카드 `CX,CY,CW,CH=110,250,860,910`(아래 끝 1160)·Manim `pixel_height=860, frame_height=9.92`·넥스 `NX,NY=40,995`·`NEXH=170`(§0 넥스 위치 규칙)·출처 줄 카드 안 아래(CY+CH-36)를 그대로 쓴다(예전 자막 1640·1668, 출처 1860은 쓰지 않는다). 렌더 뒤 자막이 나오는 프레임 1장을 뽑아 자막 아래 끝이 1420 위인지 확인하고 LOG에 '안전 영역 확인'을 적는다.
  - **2026-12-27 오전 실행 예외:** Buffer 유튜브 12:00 자리는 [3] 최저시급이 쓰므로, 그날 오전 새 영상은 YT_QUEUE.json에 넣고 저녁 실행에서 Zapier로 올린다.
  - 외부 링크·홍보 유도 문구 넣지 않는다.
  - 돈·생활편 그림체는 모던 플랫 벡터(flat), 큰 제목 윗줄 '알고 보면 다른 돈'. LOG.md에 '[돈·생활]'을 붙여 기록.
- 공식: 말이 안 되는 사실 한 문장(숫자 포함) → 언제·어디서 → 피해를 서너 번에 걸쳐 키우기 → "그런데 말이죠," → 일상적 행동·비유로 진짜 원인 → 마지막 단어에서 뒤집으며 끝. 첫 2초에 숫자 훅.
- 길이 50~62초(과학편은 60~85초). 큰 제목은 훅과 마지막에만(그 사이에는 위쪽에 작은 주제 띠를 고정, 6단계 참고). 자막(SRT) 없음, 배경음악 없음, 믹스 -14 LUFS(최종 파일 기준 -14±0.5, 부족하면 volume으로 보정; 2026-11-23 변경).
- (2026-12-25부터 위 운영 전략의 번갈아 만들기가 우선. 아래는 사건편 세부 규칙 참고용) **두 시리즈를 번갈아 만든다(2026-11-23 사용자 지시).** `videos/LOG.md` 마지막 항목에 '[과학 what-if]'가 있으면 이번엔 역사 반전 '알고 보면 다른 사건'(아래 2~3단계 규칙), 없으면 과학 what-if '알고 보면 다른 과학'.
  - 과학 what-if: 대중문화·일상 소재의 물리·생물 질문(예: 스파이더맨 벽 타기). 출처는 논문·대학 보도자료·과학 매체 3개 이상. 대본은 질문 사다리: 상황 설정 → 다들 믿는 것 → "그런데 말이죠," → "그럼 ○○하면?"을 2~3번 → 한 줄 결론. 태그는 [curious] [serious] [pause] [sighs] [slowly] 중 4~5곳.
  - **그림체(2026-12-11 사용자 지시: '각 주제에 맞게 저런 식으로'):** 툰 3D 대신 `toolkit/styles2d`의 2D 일러스트 그림체로 만든다. 과학 what-if = **모던 플랫 벡터(flat)**, 역사 반전 = **레트로 포스터(retro)**. 6단계 참고. 큰 제목 윗줄은 과학편 '알고 보면 다른 과학', 역사편 '알고 보면 다른 사건'. LOG.md에 과학편은 '[과학 what-if]'를 붙여 기록.
- 출처는 1·2등급 언론·기관만. 출처끼리 숫자가 다르면 보수적으로 쓰거나 뺀다.
- 정치 진영 다툼, 희생자 개인을 부각하는 이야기, 유족이 생존한 최근(약 30년 이내) 국내 참사는 피한다. 반전·웃음은 지어내지 않고 확인한 사실에서만 찾는다.
- 결과물은 경량(crf 26)만 사용자에게 보낸다.

## 1. 준비
```bash
git clone --depth 1 https://github.com/rlgns7724-afk/ainex-media /home/claude/ainex-media   # 이미 있으면 생략
bash /home/claude/ainex-media/toolkit/setup.sh
```
- `videos/LOG.md`에서 지난 주제를 읽고 겹치지 않게 고른다.

## 2. 주제 (WebSearch)
- 세계·한국의 역사 사건·재난·사고(예: 산업 사고, 건축 붕괴, 화재, 전염병, 기묘한 역사 사건) 중 '다들 아는 이야기'와 다른 진짜 원인이 있는 것 하나. LOG.md의 지난 주제·이전 시리즈와 겹치지 않게 한다.
- 후보 3개를 표로(다들 아는 이야기 / 알고 보면 / 그림 포인트) 적고 하나를 고른다.
- 후보를 고를 때 '다들 아는 이야기와 다른 점'이 첫 문장 하나로 말해지는지 본다(youtube-agent-skill 'The Impossible Claim', 'Contrarian Flip' 공식).
- 사실 확인 표(✅/⚠️/❌): 공공기관·박물관·백과사전·주요 언론·학술 자료 3개 이상. 출처끼리 숫자가 다르면 빼고, 한 출처뿐인 수치·증언은 대본에 넣지 않는다. 단위는 한국식으로(갤런→리터, 마일→km).

## 3. 대본 (ElevenLabs v4 규칙)
- 인사 없이 시작. 숫자는 소리 나는 대로 한글로(예: 천구백십구 년, 팔백만 리터).
- 감정 태그는 4~5곳만: 훅 [intrigued], 전개 [building tension], 반전 직전 [serious], 마무리 [confident]. [slowly] [pause]는 쓰지 않는다.
- 약 17~19줄, 290~320음절(≈52~60초). "그런데 말이죠,"는 단독 줄. 마지막 줄은 마지막 단어에서 뒤집으며 딱 끝난다(예: "…바로 이 갈색 페인트입니다.").
- **댓글 유도 질문(2026-12-12 추가):** 반전 줄 바로 뒤에 짧은 질문 한 줄(15음절 안쪽)로 끝낸다. 시청자가 한 단어로 답할 수 있게 둘 중 하나를 고르게 한다(예: "여러분이라면 도망쳤을까요, 구경했을까요?", "큰 블랙홀, 작은 블랙홀, 어디로 가실래요?"). "댓글 남겨 주세요" 같은 부탁 말은 넣지 않는다. 마지막 장면 화면에도 같은 질문을 카드로 띄우고, 유튜브 설명란 첫 줄과 틱톡 캡션 끝에도 같은 질문을 넣는다.
- **훅 점수제(2026-11-26 추가):** 첫 문장 후보를 `toolkit/tools/ytagent/hooks.json`의 21가지 공식(숫자 충격 The Statistic, 통념 뒤집기 Contrarian Flip, 불가능해 보이는 주장 The Impossible Claim, 질문 The Question 등)에서 서로 다른 공식으로 5개 쓴 뒤 `python3 toolkit/tools/ytagent/hookscore_ko.py hooks.txt`로 점수를 매긴다. 1위를 쓰되 약점 항목이 40 이하면 그 부분(보통 숫자 넣기)을 고쳐 다시 매긴다. 보고 때 고른 훅의 공식 이름과 점수를 한 줄로 적는다.

- **길이 미리 재기(2026-12-04 추가):** TTS 생성 전에 대본(태그 포함 그대로)을 `script.txt`로 저장하고 `python3 toolkit/tools/ko_time.py script.txt --min 50 --max 62`(과학 what-if는 `--min 60 --max 85`)를 돌린다. 종료 코드 1(범위 밖)이면 생성하지 말고 대본을 고쳐 다시 잰다. 첫 줄 3초 초과 경고가 나오면 훅을 줄인다. TTS 후 `--calib 실제초`로 실제 속도를 보고 5.4에서 크게 벗어나면 LOG.md에 적는다.

## 4. TTS (ElevenLabs 커넥터)
- `creative_generate_speech`: model_id `eleven_v4`, voice_id `ZZ4xhVcc83kZBfNIlIIz`(Manbo), generations_count 1.
- `creative_get_generations`로 full_res_url을 받아 `curl -o narr_raw.mp3` (elevenlabsusercontent.com 허용됨; 원본 보관, §5에서 쉼을 줄여 narr.mp3를 만든다). 다시 생성하지 않는다.

## 5. 타이밍
```bash
W=/home/claude/<slug>; mkdir -p $W/out $W/chk; cd $W
python3 /home/claude/ainex-media/toolkit/tools/tighten.py narr_raw.mp3 narr.mp3 --over 0.40 --keep 0.25 --protect <일부러 둔 쉼 초,…>   # 2026-12-04: 받은 파일을 narr_raw.mp3로 저장 후 긴 쉼만 줄임
# --protect: "그런데 말이죠," 뒤 쉼과 마지막 반전 직전 쉼 시각(silencedetect로 확인)은 남긴다. 줄인 뒤 길이가 50초 아래로 떨어지면 --keep 0.30으로 다시.
ffmpeg -y -i narr.mp3 -ar 16000 -ac 1 n16.wav
ffmpeg -i n16.wav -af silencedetect=noise=-35dB:d=0.18 -f null - 2>&1 | grep -o "silence_\(start\|end\): [0-9.]*" | paste - - | awk '{printf "%.2f,", ($2+$4)/2}'
python3 /home/claude/ainex-media/toolkit/tools/asr_ts.py n16.wav /home/claude/asr/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17 tokens.json "<쉼표로 이은 무음 중간값>"
python3 /home/claude/onset.py tokens.json 단어1 단어2@시작초 ...   # 각 자막 덩어리 시작 시각
```
- `toolkit/tools/example_build_timeline.py`를 본떠 `build_timeline.py` 작성: L=(장면, [(자막 덩어리, 시작초)], 끝), KW(노란 강조어), cues. 출력은 `/home/claude/three3d/<slug>_timeline.json`, 작업 폴더에 `timeline.json`으로도 복사.
- 자막 문구는 대본 문장 그대로(숫자는 아라비아 숫자로 표기).

## 6. 화면 (2D 일러스트 그림체, 2026-12-11 변경)
- 3D 화면이 운영 중이면(§0 3D 화면) 이 절 대신 `toolkit/gl3d/README.md`를 따른다. 아래는 2D로 넘어간 회차용.
- **그림체 고르기:** 과학 what-if → `flat`(모던 플랫 벡터: 어두운 남색 우주/실험실 배경, 선 없는 2~3단 명암, 빛무리, 입자). 역사 반전 → `retro`(레트로 포스터: 종이색 + 빨강·남색·겨자·갈색, 햇살, 망점, 거친 가장자리, 어긋난 인쇄, 종이 띠 전환). 견본: `toolkit/styles2d/flat.js`(달이 사라지면), `retro.js`(1919 당밀 홍수), 사용자가 마음에 들어 한 수준이 기준이다.
- **구조:** `kit_common.js`(프레임·자막·큰 제목·주제 띠·장면 태그·출처·전환) + `kit_flat.js` 또는 `kit_retro.js`(색·필터·부품) + 영상마다 새로 쓰는 `<slug>_scenes.js`. 예시: `example_flat_scenes.js`, `example_retro_scenes.js`.
- `<slug>_scenes.js`에 정할 것: `TITLE1, TITLE2, TOPIC, SOURCE, TAGS{장면:태그}, SCN{장면이름: (lt, t, dur) => SVG 문자열}`. 장면 이름은 timeline.json의 scenes 이름과 같게. lt=장면 안 시간, t=전체 시간.
- **부품** (그대로 쓰거나 고쳐 쓰고, 주제에 필요한 사물은 같은 그림체 규칙으로 새로 그린다):
  - flat `F.`: space, lab, glow, blob, earth, moon(dissolve), astronaut(point|wave|float), person(stand|point|shrug|think|shock, 머리 short|bob|bun, glasses), bigNum, card, arrow, bars
  - retro `P.`: paper, sunburst, sun, skyline, ground, figure(run|stand|point|lift|fall, 모자 cap|top|bowler), newspaper, stamp, bigNum, factory, ship, waves, fire
- **그림 규칙:** 한 장면에 주인공 사물 1개를 크게 + 배경 2~3겹(먼 배경·중간·앞) + 움직임 2가지 이상(떠다님·회전·입자·숫자 팝 등). 사람은 얼굴을 자세히 그리지 않는다(flat은 점 눈, retro는 실루엣). 실존 인물·캐릭터를 닮게 그리지 않는다. 숫자·연도는 bigNum으로 크게.
- **마스코트 '넥스'(부엉이, 2026-12-12 추가):** (위치는 §0 넥스 위치 규칙 `NX,NY=40,995`가 우선 — 오른쪽 아래(905,1585)는 유튜브 정보창에 가려 폐기, 2026-12-28) scenes 파일에 `const MASCOT = {장면: 'idle'|'shock'|'think'|'point'|'off'}`로 장면마다 반응을 정한다(훅은 shock 또는 point, 의문 제기는 think, "그런데 말이죠"는 shock, 반전 설명은 point, 마무리 질문은 think). 주인공 사물을 오른쪽 아래(x 780~1040, y 1440~1690)에 두지 않는다. 이 부분을 꼭 써야 하는 장면만 'off'.
- "그런데 말이죠" 장면 이름은 `but`으로 한다(자막을 끄고 큰 글자로 보여 줌). flat은 파란 화면, retro는 빨간 햇살 화면.
- (styles2d 옛 규칙) 자막 띠(y≈1250) 근처 1150~1300에는 다른 글자를 두지 않고, 주인공 사물이 자막에 가리지 않게 배치한다. 출처 줄 y=1700, 주제 띠 y≈150, 장면 태그 y=300.
- 큰 제목은 훅 장면과 마지막 장면에서만 kit가 자동으로 띄운다(cues.titleOff로 훅 제목 끄는 시각 조정 가능).
```bash
S=/home/claude/ainex-media/toolkit/styles2d
python3 $S/mkpage2d.py flat $W/<slug>_scenes.js $W/timeline.json $W/page.html     # 역사편은 retro
python3 $S/render2d.py $W/page.html probe $W/chk 1 4 8 ...   (장면마다 1~2장, 20장 정도)
python3 /home/claude/clock/sheet.py $W/chk/s1.png ...   # 또는 ffmpeg hstack으로 묶어 Read로 확인 → 겹침·구도 수정 반복
```

## 7. 렌더 (조각 단위, 이어 하기 가능)
- **3D 편(§0 3D 화면):** `G=/home/claude/ainex-media/toolkit/gl3d`; `timeout 540 python3 $G/ep3d.py $W/<slug>3d.py seg $W/seg 0 2`와 `... seg $W/seg 1 2`를 동시에(포그라운드) 돌리고 조각(120프레임)이 다 찰 때까지 반복 → `python3 $G/ep3d.py $W/<slug>3d.py join $W/seg out/mix.wav $W/full.mp4`. 정지컷은 `... probe $W/chk 0.5 3.2 ...`(장면마다 1~2장). 아래 2D 명령은 2D로 넘어간 회차에만.
- 긴 백그라운드 렌더를 쓰지 않는다. `bash $S/segrun2d.sh $W/page.html <총프레임> $W/seg <번호> <작업자수>`를 `nproc`개(보통 2개) 작업자로 `timeout 540` 포그라운드 실행하고, 조각이 다 찰 때까지 반복한다(120프레임 조각, 있는 조각은 건너뜀, 프레임당 약 0.3~0.4초). 다 모이면 concat. 렌더 중에는 probe를 돌리지 않는다.
- (참고) 예전 툰 3D 방식(`toolkit/three3d`, segrun.sh)은 사용자가 따로 요청할 때만 쓴다.

## 8. 효과음·믹스
- `toolkit/tools/audio_base.py`를 복사한 뒤 put(...) 줄들을 추가(example_audio.py 참고). 장면 전환 whoosh, 숫자 thump, 팝업 pop, 반전 boom.
```bash
ffmpeg -y -i narr.mp3 -i out/sfx.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=mono,apad[n];[n][1:a]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11" -t <TOTAL> -ar 48000 out/mix.wav
```

- **트루피크 규칙(2027-01-02 20:13 제작 회차부터, 피크르 15:12 채택·ops-bridge pickle.md):** 기준은 **최종 경량 mp4의 트루피크 ≤ -1.0 dBFS**(mix.wav 값이 아님). 위 loudnorm TP=-1.5를 거쳐도 AAC 인코딩 뒤 남한산성 -0.4·viking -0.6·tongue-map -0.2로 3편 연속 초과했고, tongue-map 소리에 loudnorm TP=-1.0만 다시 걸어도 AAC 128k 뒤 -0.5(클로드 실측 1/2 15:15)라 loudnorm만으로는 안 된다. 경량 인코딩 직후 `ffmpeg -i <경량>.mp4 -af ebur128=peak=true -f null -`로 잰 Peak가 -1.0 초과면 mix.wav에 `volume=0.6dB,aresample=192000,alimiter=limit=0.708:level=disabled:attack=0.1:release=50:asc=1,aresample=48000`을 걸어 다시 합치고(같은 실측: 트루피크 -2.2~-2.3, 음량 -15.1~-15.2 LUFS), 음량이 -14±0.5 밖이면 volume 값을 0.5dB씩 올려 두 조건을 같이 맞춘다. LOG에 '최종 LUFS <값>·최종 TP <값>' 2값을 경량 mp4 실측으로 함께 적는다(리미터를 건 회차는 '리미터 적용'도 표기 — 피크르 16:12 인계).

## 9. 합치기·검수·경량화
- concat → mix.wav 결합 → 프레임 수, ebur128(-14±0.5, 2026-11-23 변경 기준·최종 경량 mp4로 확인), 18장 시트 확인.
- 경량: `ffmpeg -i full.mp4 -c:v libx264 -preset veryfast -crf 26 -c:a aac -b:a 128k -movflags +faststart <날짜>_<slug>.mp4`

## 10. 저장소에 올리기
```bash
cp <경량>.mp4 /home/claude/ainex-media/videos/; cd /home/claude/ainex-media
echo "- <날짜> <slug> | <유튜브 제목> | 출처: ..." >> videos/LOG.md
git add -A && git commit -m "video: <날짜> <slug>" && git -c push.negotiate=true push origin HEAD:main
```
- 공개 링크: `https://raw.githubusercontent.com/rlgns7724-afk/ainex-media/main/videos/<파일명>` (파일명은 영문·숫자만).

## 11. 올리기 (유튜브 = Zapier 직접 업로드, 틱톡 = Buffer 예약, 2026-12-18 변경)
- **[2026-12-29부터 이 절 전체 미사용 — 유튜브·틱톡 업로드 모두 그록1 담당, §0 최최최우선 참고. 아래는 기록용.]**
- **유튜브 우선.** 모든 영상은 유튜브에 먼저 올린다. 틱톡은 유튜브에 올라간 뒤의 시각으로만 예약한다(유튜브보다 먼저 나가면 안 됨).
- **유튜브 업로드 (Zapier):** `execute_zapier_write_action` — selected_api `YouTubeV4CLIAPI`, action `upload_video`, tool_name `youtube_upload_video`. params:
  video = raw 공개 링크(`https://raw.githubusercontent.com/rlgns7724-afk/ainex-media/main/videos/<파일>`, 커밋·푸시가 끝난 뒤), title(앞 25자에 핵심, 끝에 #Shorts), description(첫 줄 질문, 결론 2줄, 출처, "영상 속 이미지는 설명을 위한 그래픽입니다.", 해시태그 — **실제 글을 그대로 넣는다. sha256: 같은 파일 참조 형식은 쓰지 않는다(실패함)**), tags(목록 10~15개), category_id "27", privacy_status "public", made_for_kids "false", notify_subscribers "true", default_language "ko", default_audio_language "ko".
  - 바로 공개된다(publish_at 예약은 파트너 계정 전용이라 안 씀). 결과의 `id`(11자)와 privacyStatus public을 확인한다.
  - **한 번만 부른다.** 실패 응답이 와도 같은 영상을 다시 올리기 전에 채널에 이미 올라갔는지 먼저 확인(중복 업로드 금지).
  - Zapier 호출은 업로드에만 쓴다(조회·확인용 호출 금지 — 무료 한도 절약).
  - **AI 라벨 (2026-12-27 추가, 피크르 요청):** YT_QUEUE.json 항목에 `ai_label: true`가 있으면(없어도 0장 규칙상 모든 영상) 업로드 직후 `videos.update(part=status)`로 기존 status 값 그대로 + `containsSyntheticMedia=true`를 보내고, 응답의 `containsSyntheticMedia=true`와 영상 id를 LOG.md·YT_DONE.md에 적는다. 라벨을 보낼 수 없는 상태(도구 오류 등)면 그 항목은 올리지 말고 다음 슬롯으로 미룬다.
- **유튜브 시간 나누기 (2026-12-25 변경, 몰려 올라가는 문제 해결):** 오전 실행(10:13)은 Zapier가 자주 429(한도)로 거절해서 저녁에 두 편이 15분 간격으로 몰렸다. 그래서 실행마다 길을 나눈다.
  - **오전 실행(10:13):** 새 영상을 Buffer 유튜브(채널 `6b1d547c5ead0a865da9840a`)로 **같은 날 12:00** 예약(`create_post` customScheduled, dueAt "YYYY-MM-DDT12:00:00+09:00", metadata.youtube {type "short", title, categoryId "27", privacy "public", madeForKids false, isAiGenerated true, notifySubscribers true}, text = 설명란). Buffer 유튜브는 하루 1개만 쓴다. 12:00이 이미 지났거나 실패하면 YT_QUEUE.json 끝에 넣는다. Zapier는 쓰지 않는다. (2026-12-27 13:15 isAiGenerated true로 변경 — 기훈님 12-26 AI 라벨 자동 지정 결정, 피크르 13:10 지시. Buffer 공개 뒤 videos GET으로 containsSyntheticMedia=true 확인, 없으면 videos.update로 보정. **오전 실행은 12:00 전에 끝나므로 이 공개 뒤 확인·보정은 매시 15분 클로드 점검(12:15 회차)이 맡는다(2026-12-28 14:20 추가 — 12/27 minwage·12/28 napoleon 두 번 연속 Buffer isAiGenerated true가 유튜브 라벨로 안 넘어감).** 확인 결과(videoId·containsSyntheticMedia 값·적용 시각)는 ainex-ops-bridge `shared/logs/claude.md`에 적는다.) **예약 직후 확인(2026-12-27 18:16 추가, 뮤즈 16:55 지적):** `create_post` 바로 다음 `get_post`로 metadata.youtube.isAiGenerated 값을 읽어 LOG.md에 원문(true/false/없음)으로 적고, true가 아니면 12:00 공개 전에 `edit_post`로 true로 고친 뒤 다시 `get_post`로 확인한다. 고칠 수 없으면 그 예약을 지우고 YT_QUEUE.json 끝에 넣는다.
  - **저녁 실행(20:13):** 새 영상을 Zapier로 바로 올린다(약 20:30 공개). YT_QUEUE.json에 항목이 있으면 그날 저녁에는 새 영상 대신 **대기 맨 위 1편만** 올리고 새 영상은 대기 끝에 넣는다(한 실행에 유튜브 1편, 두 편이 몰리지 않게). Zapier 429면 다음 저녁으로 넘긴다.
  - 대기 항목이 2편 이상 쌓이면 다음 오전 실행은 새 영상 대신 대기 1편을 Buffer 12:00으로 예약한다.
  - 올린 영상은 `videos/YT_DONE.md`에 날짜·파일·id(Buffer면 post id와 dueAt)를 한 줄 추가한다.
  - 대기 목록 항목의 `tiktok_due`가 다음 실행 전에 오면 그 항목을 먼저 올린다.
- **Zapier 한도:** 2027-01-05 전까지는 MCP 호출 무료, 그 뒤로는 한 달 약 50번. 위 방식은 Zapier를 하루 1번(저녁)만 쓰므로 2027-01-05 뒤에도 그대로 간다.
- **틱톡 시각:** 유튜브 공개 시각 이후의 빈 12:00/19:00. 오전 영상(유튜브 12:00)은 같은 날 19:00 이후, 저녁 영상(유튜브 20:30)은 다음 날 12:00 이후.
- **틱톡 (Buffer):** organizationId `6b1d3df917cda70250298c40`, 시간대 Asia/Seoul, 틱톡 채널 `6b1d54ce5ead0a865da98af3`.
  - `upload_asset`(url = raw 링크, name = 파일명) → processing이면 `list_assets`로 ready 확인 → `create_post` schedulingType "automatic", mode "customScheduled", dueAt = 유튜브 업로드 이후의 가장 빠른 빈 12:00 또는 19:00(지금 이후), text = 캡션 2~3문장 + 질문 + 해시태그 5개, metadata.tiktok {title, isAiGenerated true}.
  - 틱톡 예약은 채널당 10개까지. 꽉 차면 다음 실행으로 미룬다.
- **제목 검사:** 올리기 전에 `python3 toolkit/tools/ytagent/title_ko.py --title "<제목>" --hook "<화면 큰 제목>" --keyword "<핵심어>"`로 ✗ 항목을 고친다.
- 유튜브 id·링크, 틱톡 post id·dueAt을 보고에 적는다.

## 12. 보고
- SendUserFile로 경량 영상 1개(status proactive) + 한국어 3~4줄: 주제, 반전 한 줄, 유튜브 링크·틱톡 예약 시각, 사용 크레딧.
- 실패하면 어디서 멈췄는지와 남은 일을 같은 방식으로 알린다.
