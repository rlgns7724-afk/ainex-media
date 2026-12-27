#!/bin/bash
# 새 작업 공간에서 에이넥스 영상 도구를 복원한다.
set -e
R=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p /home/claude/three3d /home/claude/clock
cp -r $R/toolkit/three3d/. /home/claude/three3d/
cp $R/toolkit/tools/tl_common.py $R/toolkit/tools/onset.py /home/claude/
cp $R/toolkit/tools/sheet.py /home/claude/clock/sheet.py
cd /home/claude/three3d && npm i --silent three@0.169.0 >/dev/null
pip install -q --break-system-packages sherpa-onnx scipy numpy pillow >/dev/null 2>&1 || true
M=/home/claude/asr/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17
if [ ! -f $M/model.onnx ]; then mkdir -p /home/claude/asr && cd /home/claude/asr && curl -sSL -o sv.tar.bz2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17.tar.bz2 && tar xjf sv.tar.bz2 && rm sv.tar.bz2; fi
# 페이퍼컷(Manim + cairo + Pretendard) 도구 (2026-12-27 저녁 추가: 새 컨테이너에 없었음)
python3 -c "import manim,cairo,cv2" 2>/dev/null || { (apt-get install -y -q libpango1.0-dev libcairo2-dev pkg-config >/dev/null 2>&1 || (apt-get update -q >/dev/null 2>&1 && apt-get install -y -q libpango1.0-dev libcairo2-dev pkg-config >/dev/null 2>&1)); pip install -q --break-system-packages manim pycairo opencv-python-headless >/dev/null 2>&1; }
fc-list | grep -q "Pretendard" || { mkdir -p ~/.fonts /tmp/pret && curl -sL -o /tmp/pret.zip https://github.com/orioncactus/pretendard/releases/download/v1.3.9/Pretendard-1.3.9.zip && unzip -q -o /tmp/pret.zip -d /tmp/pret && find /tmp/pret -path "*public/static/*" -name "Pretendard-*.otf" -exec cp {} ~/.fonts/ \; && fc-cache -f >/dev/null; }
# Manim 프레임: manim render -t --format=mov --fps 30 -r 780,860 scenes.py S1 → ffmpeg -pix_fmt rgba cf_S1/%05d.png (--format png는 마지막 장면 1장만 나옴). 예시 toolkit/papercut/pisa
echo "SETUP OK"
fc-list | grep -q "Noto Sans CJK KR" || echo "경고: Noto Sans CJK KR 글꼴 없음 (retro 그림체 제목용)"
