# gl3d: 코드 3D 화면 도구 (moderngl + EGL, GPU 없이 CPU로)

그림·영상 생성 AI 없이, 크레딧 없이 3D 장면을 그린다. 페이퍼컷(2D)과 같은 1080x1920·30fps, 같은 자막·넥스·상단 라벨 규격, 같은 up4 4종(리듬 카메라·1톤 색보정·핵심어 팝업)을 쓴다. 대본·TTS·타이밍·효과음·믹스·검수·올리기는 PIPELINE 그대로이고, 바뀌는 것은 §6 화면과 §7 렌더뿐이다.

## 파일
- `gl3d.py`: 렌더 엔진. HDR + MSAA, 면 단위 음영(로우폴리), 그림자, 안개, 하늘, 물, 빛 입자(빌보드), 부위별 발광(lit[8]), 빛번짐·ACES·비네트·그레인·전환 플래시, 글자 붙인 판(TexQuad).
  - 도형: `box_geo`(아래 기준) / `ep3d.B`(가운데 기준), `icosphere`, `lathe`(회전체), `grid_mesh`(높이 지형), `merge`, 노이즈 `vnoise3`·`fbm2`.
- `ov.py`: 3D 화면 위 2D 덮개. 상단 라벨, 넥스(NX,NY=40,995), 자막(up4 핵심어 팝업), ffmpeg 기록기.
- `ep3d.py`: 편 공통 틀(장면 순서·전환 플래시·up4 후처리·넥스·자막)과 실행 명령(probe/seg/join/bench).
- `examples/brain/brain3d.py`: 「뇌 10%」 편 전체(38.6초, 13장면). 새 편은 이 파일을 복사해 장면만 바꾼다.
- `examples/pompeii/map3d.py`: 실제 높이 지형 지도 컷 한 장면(2D 편 안에 3D 컷 하나만 끼울 때의 예시).

## 새 편 만들기
1. `examples/brain/brain3d.py`를 `$W/<slug>3d.py`로 복사한다.
2. 위쪽 시각(T1, T2…)을 timeline.json 장면 시작값으로, `SCENES`·`CAPS`(자막 덩어리, 노란 조각은 `Y`)·`TOP`·`SUB`·`NEX`(장면별 넥스 표정)·`MOOD`를 바꾼다.
3. `build()`에서 이 편에 필요한 모형을 만든다(한 번만 실행됨). 주인공 사물 1개를 크게, 배경 2~3겹.
4. 장면마다 `sc_<이름>(s, lt, t, dur, L)`을 쓴다. 순서: `s.bg(위색, 아래색)` → `s.light(...)` → `s.look(눈, 시선, dolly=0.05*ease(lt/dur))` → `s.gl.draw(...)`.
   - 2D 원본과 같은 화면 자리에 두려면 `c = s.at(px, py, 거리)`(look 다음).
   - 3D 물체 옆에 글자: `p = s.P(3D점)`이 화면 좌표(밖이면 None) → `L.text(...)`.
   - 반환값 `dict(bloom=0.5, thresh=0.8, vig=0.5)`.
5. 정지컷: `python3 $G/ep3d.py $W/<slug>3d.py probe $W/chk 0.5 3.2 ...` → 시트로 묶어 확인(가림, 빈 화면, 자막 띠 1150~1300 겹침, 넥스 자리).
6. 렌더(§7과 같은 조각 방식): `timeout 540 python3 $G/ep3d.py $W/<slug>3d.py seg $W/seg <번호> <작업자수>`를 작업자 2개로 동시에, 조각이 다 찰 때까지 반복. 그다음 `python3 $G/ep3d.py $W/<slug>3d.py join $W/seg out/mix.wav $W/full.mp4`.

## 규칙
- 2D 그림 규칙(§6)과 같다: 주인공 사물 크게, 움직임 2가지 이상, 사람 얼굴은 자세히 그리지 않음, 실존 인물·캐릭터를 닮게 그리지 않음.
- 넥스 자리(왼쪽 아래)와 자막 띠(y≈1250)에 주인공 사물을 두지 않는다.
- 밝은 종이·화면이 주인공인 장면은 `FLAT`에 넣는다(흔들기·대기 끔, 할레이션 0). 위기·반전 장면만 `DANGER` 허용.
- 검수: 프레임을 108x192로 뽑아 어두운 픽셀 비율을 보되, 밤 장면은 일부러 어두우니 직접 열어 확인한다. ebur128, 프레임 수, 18장 시트는 §9 그대로.

## 속도 (뇌 10% 편, 1158프레임, up4 4종 포함)
- 2코어·작업자 2개: 프레임당 실효 약 0.43초 → 약 8분. 4코어: 약 5분.
- 시간 대부분은 up4 후처리(프레임당 약 0.22초, 2D와 같은 비용)와 CPU 3D 그리기(약 0.2초)다.
- 첫 프레임과 장면 첫 컷은 셰이더 준비로 1초 넘게 걸린다(정상).

## 설치 (setup.sh에 들어 있음)
`apt-get install -y libegl1 libegl-mesa0 libgl1-mesa-dri` + `pip install --break-system-packages moderngl`. 브라우저(크로미움)는 필요 없다.
