#!/usr/bin/env python3
"""TTS 음성의 긴 쉼만 줄여 말을 촘촘하게 만든다 (원본은 그대로 두고 새 파일).

사용: python3 tighten.py narr.mp3 narr_t.mp3 [--over 0.40] [--keep 0.25] [--protect 12.3,40.1]
- 기준: 말소리 상위 10% 크기 − 25dB 아래를 쉼으로 본다(파형 기준).
- --over 초보다 긴 쉼만 --keep 초로 줄인다. 말끝 보호를 위해 앞뒤 0.03초 여유.
- --protect: 일부러 둔 쉼([pause] 자리, 반전 직전 등)의 대략 시각(초). 그 근처(±0.3초) 쉼은 건드리지 않는다.
- 줄인 결과의 총 단축 시간과 쉼 목록을 출력한다. 이후 타이밍(§5)은 줄인 파일로 한다.
"""
import argparse, subprocess, numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('dst')
ap.add_argument('--over', type=float, default=0.40)
ap.add_argument('--keep', type=float, default=0.25)
ap.add_argument('--pad', type=float, default=0.03)
ap.add_argument('--protect', default='')
a = ap.parse_args()
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.src, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
hop = int(SR * 0.01)
n = len(x) // hop
rms = np.sqrt(np.mean(x[:n*hop].reshape(n, hop)**2, axis=1) + 1e-12)
db = 20*np.log10(rms)
thr = np.percentile(db, 90) - 25
quiet = db < thr
prot = [float(t) for t in a.protect.split(',') if t.strip()]

gaps = []; i = 0
while i < n:
    if quiet[i]:
        j = i
        while j < n and quiet[j]: j += 1
        s, e = i*0.01, j*0.01
        if i > 0 and j < n and (e - s) > a.over and not any(s-0.3 <= p <= e+0.3 for p in prot):
            gaps.append((s, e))
        i = j
    else: i += 1

keep = []; cur = 0.0; cut = 0.0
for s, e in gaps:
    a0 = s + a.pad; b0 = e - a.pad; inner = (b0 - a0) - (a.keep - 2*a.pad)
    if inner <= 0: continue
    h = (a.keep - 2*a.pad) / 2   # 남길 쉼 = 여유 + h + h + 여유 = keep
    keep.append((cur, a0 + h)); cur = b0 - h; cut += inner
keep.append((cur, len(x)/SR))
fade = int(SR*0.004)  # 이음매 딸깍 방지: 조각 경계에 4ms 페이드
out = []
for s, e in keep:
    seg = x[int(s*SR):int(e*SR)].copy()
    if len(seg) > 2*fade:
        seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    out.append(seg)
y = (np.clip(np.concatenate(out), -1, 1)*32767).astype(np.int16)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                '-c:a', 'libmp3lame', '-b:a', '192k', a.dst], input=y.tobytes(), check=True)
print(f"기준 {thr:.1f}dB, 줄인 쉼 {len(gaps)}곳, 단축 {cut:.2f}초: {len(x)/SR:.2f} → {len(y)/SR:.2f}초")
for s, e in gaps: print(f"  {s:6.2f}~{e:6.2f} ({e-s:.2f}s)")
