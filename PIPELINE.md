# 에이넥스 1일 2쇼츠 자동 제작 절차

하루 2번(10:13 = 점심편, 20:13 = 저녁편. 2026-12-17 사용자 지시: 점심은 Buffer, 저녁은 Metricool로 나눠 무료 한도를 피함) 예약 작업이 이 문서를 따라 주제 선정 → 대본 → TTS → 2D 일러스트 영상 → 효과음 → 검수 → 예약까지 혼자 끝낸다.
사용자에게 중간 승인을 받지 않는다(사용자 지시). 모든 메시지는 한국어로 쓴다.

## 0. 채널 규칙 (반드시 지킴)
- 채널: 에이넥스(유튜브 쇼츠) + 틱톡 ainexstory. 시리즈명 '알고 보면 다른 사건'.
- 주제 종류(2026-11-22 사용자 지시로 변경): **역사 사건·재난의 숨은 진짜 원인/반전**. 최신 뉴스·경제 화제는 하지 않는다.
- 공식: 말이 안 되는 사실 한 문장(숫자 포함) → 언제·어디서 → 피해를 서너 번에 걸쳐 키우기 → "그런데 말이죠," → 일상적 행동·비유로 진짜 원인 → 마지막 단어에서 뒤집으며 끝. 첫 2초에 숫자 훅.
- 길이 50~62초(과학편은 60~85초). 큰 제목은 훅과 마지막에만(그 사이에는 위쪽에 작은 주제 띠를 고정, 6단계 참고). 자막(SRT) 없음, 배경음악 없음, 믹스 -14 LUFS(최종 파일 기준 -14±0.5, 부족하면 volume으로 보정; 2026-11-23 변경).
- **두 시리즈를 번갈아 만든다(2026-11-23 사용자 지시).** `videos/LOG.md` 마지막 항목에 '[과학 what-if]'가 있으면 이번엔 역사 반전 '알고 보면 다른 사건'(아래 2~3단계 규칙), 없으면 과학 what-if '알고 보면 다른 과학'.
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
- **그림체 고르기:** 과학 what-if → `flat`(모던 플랫 벡터: 어두운 남색 우주/실험실 배경, 선 없는 2~3단 명암, 빛무리, 입자). 역사 반전 → `retro`(레트로 포스터: 종이색 + 빨강·남색·겨자·갈색, 햇살, 망점, 거친 가장자리, 어긋난 인쇄, 종이 띠 전환). 견본: `toolkit/styles2d/flat.js`(달이 사라지면), `retro.js`(1919 당밀 홍수), 사용자가 마음에 들어 한 수준이 기준이다.
- **구조:** `kit_common.js`(프레임·자막·큰 제목·주제 띠·장면 태그·출처·전환) + `kit_flat.js` 또는 `kit_retro.js`(색·필터·부품) + 영상마다 새로 쓰는 `<slug>_scenes.js`. 예시: `example_flat_scenes.js`, `example_retro_scenes.js`.
- `<slug>_scenes.js`에 정할 것: `TITLE1, TITLE2, TOPIC, SOURCE, TAGS{장면:태그}, SCN{장면이름: (lt, t, dur) => SVG 문자열}`. 장면 이름은 timeline.json의 scenes 이름과 같게. lt=장면 안 시간, t=전체 시간.
- **부품** (그대로 쓰거나 고쳐 쓰고, 주제에 필요한 사물은 같은 그림체 규칙으로 새로 그린다):
  - flat `F.`: space, lab, glow, blob, earth, moon(dissolve), astronaut(point|wave|float), person(stand|point|shrug|think|shock, 머리 short|bob|bun, glasses), bigNum, card, arrow, bars
  - retro `P.`: paper, sunburst, sun, skyline, ground, figure(run|stand|point|lift|fall, 모자 cap|top|bowler), newspaper, stamp, bigNum, factory, ship, waves, fire
- **그림 규칙:** 한 장면에 주인공 사물 1개를 크게 + 배경 2~3겹(먼 배경·중간·앞) + 움직임 2가지 이상(떠다님·회전·입자·숫자 팝 등). 사람은 얼굴을 자세히 그리지 않는다(flat은 점 눈, retro는 실루엣). 실존 인물·캐릭터를 닮게 그리지 않는다. 숫자·연도는 bigNum으로 크게.
- **마스코트 '넥스'(부엉이, 2026-12-12 추가):** 매 영상 오른쪽 아래(905,1585)에 kit가 자동으로 앉힌다. scenes 파일에 `const MASCOT = {장면: 'idle'|'shock'|'think'|'point'|'off'}`로 장면마다 반응을 정한다(훅은 shock 또는 point, 의문 제기는 think, "그런데 말이죠"는 shock, 반전 설명은 point, 마무리 질문은 think). 주인공 사물을 오른쪽 아래(x 780~1040, y 1440~1690)에 두지 않는다. 이 부분을 꼭 써야 하는 장면만 'off'.
- "그런데 말이죠" 장면 이름은 `but`으로 한다(자막을 끄고 큰 글자로 보여 줌). flat은 파란 화면, retro는 빨간 햇살 화면.
- 자막 띠(y≈1250) 근처 1150~1300에는 다른 글자를 두지 않고, 주인공 사물이 자막에 가리지 않게 배치한다. 출처 줄 y=1700, 주제 띠 y≈150, 장면 태그 y=300.
- 큰 제목은 훅 장면과 마지막 장면에서만 kit가 자동으로 띄운다(cues.titleOff로 훅 제목 끄는 시각 조정 가능).
```bash
S=/home/claude/ainex-media/toolkit/styles2d
python3 $S/mkpage2d.py flat $W/<slug>_scenes.js $W/timeline.json $W/page.html     # 역사편은 retro
python3 $S/render2d.py $W/page.html probe $W/chk 1 4 8 ...   (장면마다 1~2장, 20장 정도)
python3 /home/claude/clock/sheet.py $W/chk/s1.png ...   # 또는 ffmpeg hstack으로 묶어 Read로 확인 → 겹침·구도 수정 반복
```

## 7. 렌더 (조각 단위, 이어 하기 가능)
- 긴 백그라운드 렌더를 쓰지 않는다. `bash $S/segrun2d.sh $W/page.html <총프레임> $W/seg <번호> <작업자수>`를 `nproc`개(보통 2개) 작업자로 `timeout 540` 포그라운드 실행하고, 조각이 다 찰 때까지 반복한다(120프레임 조각, 있는 조각은 건너뜀, 프레임당 약 0.3~0.4초). 다 모이면 concat. 렌더 중에는 probe를 돌리지 않는다.
- (참고) 예전 툰 3D 방식(`toolkit/three3d`, segrun.sh)은 사용자가 따로 요청할 때만 쓴다.

## 8. 효과음·믹스
- `toolkit/tools/audio_base.py`를 복사한 뒤 put(...) 줄들을 추가(example_audio.py 참고). 장면 전환 whoosh, 숫자 thump, 팝업 pop, 반전 boom.
```bash
ffmpeg -y -i narr.mp3 -i out/sfx.wav -filter_complex "[0:a]aresample=48000,aformat=channel_layouts=mono,apad[n];[n][1:a]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11" -t <TOTAL> -ar 48000 out/mix.wav
```

## 9. 합치기·검수·경량화
- concat → mix.wav 결합 → 프레임 수, ebur128(-17±0.5), 18장 시트 확인.
- 경량: `ffmpeg -i full.mp4 -c:v libx264 -preset veryfast -crf 26 -c:a aac -b:a 128k -movflags +faststart <날짜>_<slug>.mp4`

## 10. 저장소에 올리기
```bash
cp <경량>.mp4 /home/claude/ainex-media/videos/; cd /home/claude/ainex-media
echo "- <날짜> <slug> | <유튜브 제목> | 출처: ..." >> videos/LOG.md
git add -A && git commit -m "video: <날짜> <slug>" && git -c push.negotiate=true push origin HEAD:main
```
- 공개 링크: `https://raw.githubusercontent.com/rlgns7724-afk/ainex-media/main/videos/<파일명>` (파일명은 영문·숫자만).

## 11. 예약 (Buffer 커넥터, 2026-12-12 변경)
- Metricool 무료는 한 달 20건 한도라 12/11부터 게시가 실패해서 **Buffer(무료, 채널마다 동시 예약 10개, 월 총량 제한 없음)**로 바꿨다. Metricool에는 새로 예약하지 않는다.
- organizationId `6b1d3df917cda70250298c40`(My organization), 시간대 Asia/Seoul. 채널 ID는 `list_channels`로 확인해서 쓴다(추측 금지).
- **점심편·저녁편 나눠 올리기(2026-12-17 사용자 지시).** 10:13 실행 = **점심편(12:00)**, 20:13 실행 = **저녁편(19:00)**. 지금 KST 시각이 15시 전이면 점심편, 뒤면 저녁편.
  - **점심편:** 유튜브·틱톡 모두 Buffer. 채널별로 따로, 지금 이후 비어 있는 가장 빠른 **12:00** 칸. Buffer 유튜브는 12:00 하나만 쓴다(무료 24시간 2개 한도, 붙여 두면 실패).
  - **저녁편:** 틱톡은 Buffer로 비어 있는 가장 빠른 **19:00** 칸. 유튜브는 **Metricool**(blogId 8250564, Asia/Seoul, 유튜브만, 틱톡은 Metricool에 올리지 않음)로 비어 있는 가장 빠른 19:00 칸에 `createScheduledPost`(media = raw 공개 링크, providers [{network: youtube}], youtubeData {title, type "short", privacy "public", tags, category "EDUCATION", madeForKids false, isAiGeneratedContent false}, autoPublish true). **Metricool 무료는 한 달 20건**이라, 먼저 `getScheduledPosts`로 그 달(1일~말일) Metricool 유튜브 글 수(게시됨+예약)를 세서 20 이상이거나 예약 날짜의 달이 꽉 찼으면 유튜브는 건너뛰고 틱톡만 올린 뒤 보고에 "Metricool 월 한도로 저녁편 유튜브 생략"이라고 적는다. 2026년 12월은 이미 한도가 찼다.
  - 같은 채널에 같은 날 같은 칸을 두 번 잡지 않는다. 예약 뒤 Buffer `list_posts`로 status error인 유튜브 글이 있으면 `edit_post`(customScheduled)로 비어 있는 가장 빠른 12:00 칸에 다시 잡는다.
- 영상 올리기: `upload_asset`(organizationId, url = raw.githubusercontent 공개 링크, name = 파일명.mp4) → status가 processing이면 `list_assets`로 ready까지 확인 → 같은 asset id를 유튜브·틱톡에 같이 쓴다.
- 유튜브: `create_post` channelId=유튜브, schedulingType "automatic", mode "customScheduled", dueAt "YYYY-MM-DDT12:00:00+09:00", assets [{video:{id}}], text = 설명란(결론 2줄, 출처, "영상 속 이미지는 설명을 위한 그래픽입니다.", 해시태그 4~5개; 태그 15개는 설명란 마지막 줄에 쉼표 없이 #태그로), metadata.youtube {type "short", title(앞 25자에 핵심, 끝에 #Shorts), categoryId "27"(교육), privacy "public", madeForKids false, isAiGenerated false, notifySubscribers true}.
- 틱톡: 같은 dueAt으로 별도 `create_post` channelId=틱톡, assets 같은 video id, text = 캡션 2~3문장 + 해시태그 5개, metadata.tiktok {title, isAiGenerated true}.
- **제목 검사:** 예약 전에 `python3 toolkit/tools/ytagent/title_ko.py --title "<제목>" --hook "<화면 큰 제목>" --keyword "<핵심어>"`를 돌려 ✗ 항목을 고친다.
- **밀린 영상 먼저(2026-12-12):** `videos/BACKLOG.json`에 항목이 있으면 새 영상보다 먼저, 위에서부터 순서대로 빈 칸에 예약하고(같은 형식, 거기 적힌 제목·설명 사용) 예약한 항목은 파일에서 지운 뒤 커밋한다. 대기열 10개 한도를 넘기지 않는다.
- 응답의 post id와 dueAt을 보고에 적는다.

## 12. 보고
- SendUserFile로 경량 영상 1개(status proactive) + 한국어 3~4줄: 주제, 반전 한 줄, 예약 시각, 사용 크레딧.
- 실패하면 어디서 멈췄는지와 남은 일을 같은 방식으로 알린다.
