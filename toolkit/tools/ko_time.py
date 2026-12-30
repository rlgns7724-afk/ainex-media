#!/usr/bin/env python3
"""TTS 생성 전 대본 길이 어림 (크레딧 낭비 방지).

사용: python3 ko_time.py script.txt [--cps 5.4] [--min 50] [--max 62]
- [태그]와 공백·문장부호는 세지 않는다. 한글 음절·영문·숫자만 센다.
- 줄마다 글자 수, 초, 누적 시간을 표로 보여 주고, 범위를 벗어나면 경고하며 종료 코드 1.
- 첫 줄이 1.5초를 넘으면 경고(훅은 짧게, 2026-12-30 21:43 기훈님 확정).
- 기본 속도 5.4자/초 = Manbo v4 기준(290~320음절 ≈ 52~60초). 실제 TTS 길이를 재면
  --calib 실제초 로 다음 번에 쓸 속도를 알려 준다.
"""
import re, sys, argparse

ap = argparse.ArgumentParser()
ap.add_argument('file')
ap.add_argument('--cps', type=float, default=5.4)
ap.add_argument('--min', type=float, default=50)
ap.add_argument('--max', type=float, default=62)
ap.add_argument('--pause', type=float, default=0.25, help='줄 사이 쉼(초)')
ap.add_argument('--calib', type=float, help='실제 TTS 길이(초) → 실제 속도 계산')
a = ap.parse_args()

lines = [l.rstrip() for l in open(a.file, encoding='utf-8') if l.strip()]
tot = 0.0; chars_all = 0; warn = []
print(f"{'#':>2} {'자':>4} {'초':>5} {'누적':>6}  대본")
for i, l in enumerate(lines, 1):
    body = re.sub(r'\[[^\]]*\]', '', l)
    n = len(re.findall(r'[가-힣A-Za-z0-9]', body))
    s = n / a.cps
    tot += s + (a.pause if i < len(lines) else 0)
    chars_all += n
    print(f"{i:>2} {n:>4} {s:>5.1f} {tot:>6.1f}  {l[:40]}")
    if i == 1 and s > 1.5: warn.append(f"첫 줄 {s:.1f}초 → 1.5초 안으로 줄이기(8자 안팎)")
    if s > 6.0: warn.append(f"{i}번째 줄 {s:.1f}초 → 둘로 나누기")
print(f"\n총 {chars_all}자, 예상 {tot:.1f}초 (속도 {a.cps}자/초, 범위 {a.min:.0f}~{a.max:.0f}초)")
if tot > a.max: warn.append(f"예상 {tot:.1f}초 > {a.max:.0f}초 → 약 {int((tot-a.max)*a.cps)+1}자 줄이기")
if tot < a.min: warn.append(f"예상 {tot:.1f}초 < {a.min:.0f}초 → 약 {int((a.min-tot)*a.cps)+1}자 늘리기")
if a.calib:
    gaps = a.pause * (len(lines) - 1)
    print(f"실제 {a.calib:.1f}초 → 실제 속도 {chars_all/max(a.calib-gaps,1):.2f}자/초")
for w in warn: print("⚠️", w)
sys.exit(1 if any('초 >' in w or '초 <' in w for w in warn) else 0)
