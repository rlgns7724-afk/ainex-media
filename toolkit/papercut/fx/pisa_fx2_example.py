#!/usr/bin/env python3
"""에이넥스 6가지 그래픽 기법 시험판 v2 (피사의 사탑 첫 8초, 페이퍼컷 2.5D 합성).
v2: 장면마다 필요한 기법만 켬 + 자막을 ainex-style-spec 승인값(흰 글씨, 검은 테두리 10px, 핵심 노랑 88px)으로.
  S1 0~2.71  훅 "피사의 사탑, 일부러 기울였다고요?"  → 질감(탑) + 빛줄기·안개 + 해 발광 + 색보정
  S2 2.71~3.79 "아닙니다."                           → 질감 + 색보정 (빛줄기 사라짐)
  S3 3.79~6.31 "짓기 시작한 지 5년 만에 기울었죠"     → 대량 배치(마을이 솟아오름) + 창문 발광 + 색보정
  S4 6.31~8    "3층까지 올리자, 땅이 한쪽으로 꺼졌거든요" → 바닥 반사(젖은 땅) + 탑이 더 기울고 가라앉음 + 색보정
usage: fx2.py A B out.mp4|out.png   env TIMING=1.  업로드·예약·파이프라인과 무관한 단독 시험 (2026-12-28 클로드)."""
import sys, os, time, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920; FPS = 30; DUR = 8.0; N = int(DUR * FPS)
D = os.environ.get('FXDATA', '/home/claude/fxdata')
TIMING = os.environ.get('TIMING') == '1'
NAVYi, CREAMi, SAGEi, AMBERi = (30, 42, 58), (242, 236, 225), (143, 163, 154), (233, 162, 59)
f3 = lambda c: np.array(c, np.float32) / 255
NAVY, CREAM, SAGE, AMBER = f3(NAVYi), f3(CREAMi), f3(SAGEi), f3(AMBERi)
HZ = 1080; WT = HZ + 18
SUN = (505.0, 660.0)
TBX, TBY = 640, HZ + 4
NX, NY, NEXH = 40, 995, 170
CAP_Y = 1250
S2, S3, S4 = 2.71, 3.79, 6.31
rng = np.random.default_rng(7)
T = {}
def tick(k, t0):
    T[k] = T.get(k, 0) + time.time() - t0; return time.time()
def to_f(im):
    a = np.asarray(im, np.float32) / 255; al = a[..., 3:4]
    return np.concatenate([a[..., :3] * al, al], -1)
def over(d, s): return s + d * (1 - s[..., 3:4])
def blurA(im, r): return im.filter(ImageFilter.GaussianBlur(r)) if r > 0 else im
def ease(t): t = min(1.0, max(0.0, t)); return t * t * (3 - 2 * t)
def fbm(h, w, oct=5, seed=0):
    r = np.random.default_rng(seed); acc = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(oct):
        gh, gw = max(2, h >> (oct - o)), max(2, w >> (oct - o))
        g = Image.fromarray(r.normal(0, 1, (gh, gw)).astype(np.float32), 'F').resize((w, h), Image.BICUBIC)
        acc += np.asarray(g) * amp; tot += amp; amp *= 0.55
    acc /= tot; return acc / (np.abs(acc).max() + 1e-6)
def shadowed(layer, dx, dy, r, op):
    al = layer.getchannel('A'); sh = Image.new('RGBA', layer.size, NAVYi + (0,))
    a2 = Image.new('L', layer.size, 0); a2.paste(al, (int(dx), int(dy)))
    sh.putalpha(blurA(a2, r).point(lambda v: int(v * op)))
    return Image.alpha_composite(sh, layer)

# ---- 장면별 기법 세기 (0~1) ----
def w_vol(t): return 1 - ease((t - 2.9) / 0.9)                 # S1만, S2에서 사라짐
def w_sun(t): return 1 - ease((t - 2.9) / 0.9)                 # 해 발광 S1
def w_win(t): return 0.75 * ease((t - 4.4) / 0.6)              # 창문 발광 S3부터
def k_row(t, i): return ease((t - S3 - 0.12 * i) / 0.55)       # 마을 솟아오름 S3
def w_refl(t): return ease((t - S4) / 0.5)                     # 젖은 땅 반사 S4
def tilt(t): return -4.0 - 2.0 * ease((t - S4 - 0.2) / 1.2)    # S4 더 기욺
def sink(t): return 10.0 * ease((t - S4 - 0.2) / 1.2)
def light_x(t): return -0.9 + 0.5 * ease(t / S3)               # 훅 동안 빛이 탑을 훑음

# ---------------- 하늘·언덕·돔 ----------------
y = np.arange(H, dtype=np.float32)[:, None, None] / HZ
SKY = (f3((228, 220, 206)) * (1 - y) + f3((238, 231, 218)) * y).clip(0, 1) * np.ones((1, W, 1), np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
sd = np.hypot(xx - SUN[0], yy - SUN[1]); sun_disc = np.clip(47 - sd, 0, 1)[..., None]
SKY = SKY * (1 - sun_disc) + f3((250, 238, 210)) * sun_disc
def hills(base, amp, colr, a, ph, fr):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    pts = [(-20, H)] + [(x, base - amp * (0.6 + 0.4 * math.sin(x / W * math.pi * fr + ph)) * (0.7 + 0.3 * math.sin(x / 97 + ph)))
                        for x in range(-20, W + 41, 10)] + [(W + 40, H)]
    d.polygon(pts, fill=colr + (255,)); L.putalpha(L.getchannel('A').point(lambda v: int(v * a))); return L
hl = Image.alpha_composite(hills(HZ, 330, SAGEi, 0.45, 0.4, 2.2), hills(HZ + 10, 190, SAGEi, 0.75, 2.0, 3.1))
HILLF = to_f(blurA(hl, 9))
dm = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(dm)
d.rectangle([140, HZ - 70, 360, HZ], fill=NAVYi + (255,)); d.pieslice([188, HZ - 132, 312, HZ - 8], 180, 360, fill=NAVYi + (255,))
d.rectangle([244, HZ - 152, 256, HZ - 128], fill=NAVYi + (255,)); DOME = to_f(shadowed(dm, 10, 8, 8, 0.25))
cy = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(cy)
for x, h in ((420, 170), (470, 130), (790, 120), (860, 140), (980, 150)):
    d.ellipse([x - h * 0.11, HZ - h, x + h * 0.11, HZ], fill=SAGEi + (255,))
CYP = to_f(blurA(shadowed(cy, 14, 10, 10, 0.25), 4.5))
ONE = np.ones((H, W, 1), np.float32)
BASE = over(np.concatenate([SKY, ONE], -1), HILLF)
def mixsky(c, k): return tuple(int(c[i] * (1 - k) + (238, 231, 218)[i] * k) for i in range(3))
def jit(c, j): return tuple(int(min(255, max(0, v * j))) for v in c)
# 1) 대량 배치: 4줄 약 190개
ROWS = [(985, 0.42, 80, 3.0, 0.60), (1015, 0.58, 55, 2.0, 0.42), (1045, 0.78, 38, 1.0, 0.22), (1078, 1.0, 20, 0.0, 0.0)]
ROWF, ROWE = [], []
for ri, (yb, s, cnt, br, fade) in enumerate(ROWS):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); E = Image.new('L', (W, H), 0); d = ImageDraw.Draw(L); de = ImageDraw.Draw(E)
    for x in np.sort(rng.uniform(-40, W + 40, cnt)):
        if ri == 3 and 470 < x < 800: continue
        kind = rng.choice(['house', 'house', 'block', 'cyp']); base = NAVYi if rng.random() < 0.6 else SAGEi
        c = mixsky(jit(base, rng.uniform(0.9, 1.1)), fade); yb2 = yb + rng.uniform(-6, 6) * s
        if kind == 'cyp':
            h = rng.uniform(110, 180) * s; w = h * 0.22
            d.ellipse([x - w / 2, yb2 - h, x + w / 2, yb2], fill=mixsky(jit(SAGEi, 0.82), fade) + (255,)); continue
        if kind == 'house': w, h = rng.uniform(60, 110) * s, rng.uniform(50, 80) * s
        else: w, h = rng.uniform(50, 80) * s, rng.uniform(100, 170) * s
        d.rectangle([x - w / 2, yb2 - h, x + w / 2, yb2], fill=c + (255,))
        if kind == 'house':
            rh = rng.uniform(30, 45) * s; d.polygon([(x - w / 2 - 6 * s, yb2 - h + 1), (x + w / 2 + 6 * s, yb2 - h + 1), (x, yb2 - h - rh)], fill=c + (255,))
        ww, wh = 7 * s, 10 * s; nx_ = max(1, int((w - 10 * s) // (16 * s))); ny_ = max(1, int((h - 14 * s) // (22 * s)))
        for i in range(nx_):
            for j in range(ny_):
                wx = x - w / 2 + 8 * s + i * 16 * s + 2 * s; wy = yb2 - h + 10 * s + j * 22 * s; lit = rng.random() < 0.35 and ri > 0
                d.rectangle([wx, wy, wx + ww, wy + wh], fill=(mixsky(AMBERi, fade * 0.5) if lit else jit(c, 0.8)) + (255,))
                if lit: de.rectangle([wx, wy, wx + ww, wy + wh], fill=int(255 * (1 - fade)))
    L = blurA(shadowed(L, 6 * s, 5 * s, 5, 0.22), br); E = blurA(E, br)
    ROWF.append(to_f(L)); ROWE.append(np.asarray(E, np.float32) / 255)
EMW = np.maximum.reduce(ROWE)
def shiftv(a, dy):
    if dy <= 0: return a
    o = np.zeros_like(a); o[dy:] = a[:-dy]; return o
def compose_bf(t):
    ks = [k_row(t, i) for i in range(4)]
    b = over(BASE, CYP * (1 - ks[0]))
    for i in range(3):
        if ks[i] > 0: b = over(b, shiftv(ROWF[i], int((1 - ks[i]) * 140 * ROWS[i][1])) * ks[i])
    b = over(b, DOME)
    f = shiftv(ROWF[3], int((1 - ks[3]) * 160)) * ks[3]
    return b, f
CACHE = {}
for name, tt in (('plain', 0.0), ('inst', DUR)):
    b, f = compose_bf(tt); CACHE[name] = (b, f, over(b, f)[..., :3], np.maximum(np.maximum(HILLF[..., 3], DOME[..., 3]), f[..., 3]))
def state_of(t):
    ks = [k_row(t, i) for i in range(4)]
    if ks[0] <= 0: return 'plain', ks
    if min(ks) >= 1: return 'inst', ks
    return 'trans', ks

# ---------------- 탑 (2) PBR 질감) ----------------
TW, TH = 270, 640; cx = TW / 2
ly, lx = np.mgrid[0:TH, 0:TW].astype(np.float32)
bounds = [80, 150, 220, 290, 360, 430, 500]
hw = np.where(ly < 80, 92, 118).astype(np.float32)
corn = np.zeros_like(ly, bool)
for b in bounds: corn |= (np.abs(ly - b) <= 4)
corn |= ly < 6
hwc = np.where(corn, hw + 6, hw); alpha_t = np.clip(hwc - np.abs(lx - cx) + 0.5, 0, 1)
hmap = 0.55 + 0.04 * fbm(TH, TW, 5, 11)
alb = np.ones((TH, TW, 3), np.float32) * f3((236, 228, 212)); alb *= (1 + 0.06 * fbm(TH, TW, 5, 12))[..., None]
rough = 0.5 + 0.15 * fbm(TH, TW, 4, 13)
brick = (ly >= 500) | (ly < 80); row = (ly // 13).astype(int)
mort = ((ly % 13) < 2) | (((lx + (row % 2) * 17) % 34) < 2)
hmap = np.where(brick & mort, hmap - 0.3, hmap); gal = np.zeros_like(ly, bool)
for top, bot in zip(bounds[:-1], bounds[1:]):
    band = (ly > top + 4) & (ly < bot - 4); m = (lx - cx) % 30; dcol = np.minimum(m, 30 - m)
    hmap = np.where(band & (dcol < 5), 0.6 + 0.25 * np.cos(dcol / 5 * np.pi / 2), hmap)
    gal |= band & (dcol >= 5) & ((ly > top + 22) | (((15 - dcol) ** 2 + (ly - (top + 22)) ** 2) < 100)) & (ly < bot - 8) & (ly > top + 12)
    hmap = np.where(band & (ly >= bot - 8), 0.72, hmap)
m = (lx - cx + 23) % 46; dcol = np.minimum(m, 46 - m)
gal |= (ly > 18) & (ly < 72) & (dcol > 6) & ((ly > 36) | (((23 - dcol) ** 2 + (ly - 36) ** 2) < 290))
hmap = np.where(gal, 0.12, hmap); hmap = np.where(corn, 0.95, hmap)
sc_ = Image.new('L', (TW, TH), 0); dsc = ImageDraw.Draw(sc_)
for _ in range(90):
    x0, y0 = rng.uniform(0, TW), rng.uniform(0, TH); ln = rng.uniform(8, 40); an = rng.uniform(0, math.pi)
    dsc.line([x0, y0, x0 + ln * math.cos(an), y0 + ln * math.sin(an)], fill=255, width=1)
hmap -= 0.12 * np.asarray(sc_, np.float32) / 255
streak = np.asarray(Image.fromarray(rng.normal(0, 1, (TH // 60 + 2, TW // 3)).astype(np.float32), 'F').resize((TW, TH), Image.BICUBIC))
alb *= (1 - 0.16 * np.clip(streak, 0, 1.5))[..., None]; alb *= (1 - 0.2 * (ly / TH) ** 3)[..., None]
alb = np.where(gal[..., None], f3((78, 80, 88)) * (0.8 + 0.2 * (ly % 70) / 70)[..., None], alb)
alb = np.where(corn[..., None], alb * 1.05, alb); rough = np.where(gal, 0.95, rough)
gy, gx = np.gradient(hmap)
nx0 = np.clip((lx - cx) / hwc, -0.97, 0.97); nz0 = np.sqrt(1 - nx0 ** 2)
nrm = np.stack([nx0 - gx * 3.0, -gy * 3.0, nz0], -1); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
AO = (0.55 + 0.45 * np.clip(hmap / 0.6, 0, 1))[..., None]
KS = (0.35 * (1 - rough) + 0.04)[..., None]; PEX = ((1 - rough) * 80 + 4)
AMB = f3((107, 112, 122)); SUNC = f3((255, 237, 204))
PAD = 90
def place_tower(t):
    Lv = np.array([light_x(t), -0.45, 0.6], np.float32); Lv /= np.linalg.norm(Lv)
    Hv = Lv + np.array([0, 0, 1], np.float32); Hv /= np.linalg.norm(Hv)
    dif = np.clip(nrm @ Lv, 0, 1)[..., None]; sp = np.clip(nrm @ Hv, 0, 1) ** PEX
    rgb = alb * (AMB + dif * SUNC * 0.85) * AO + KS * sp[..., None] * SUNC
    a = np.concatenate([np.clip(rgb, 0, 1), alpha_t[..., None]], -1)
    im = Image.fromarray((a * 255).astype(np.uint8), 'RGBA')
    cv = Image.new('RGBA', (TW + 2 * PAD, TH + PAD), (0, 0, 0, 0)); cv.paste(im, (PAD, PAD))
    cv = cv.rotate(tilt(t), resample=Image.BICUBIC, center=(PAD + cx, PAD + TH))
    return to_f(cv), int(TBX - (PAD + cx)), int(TBY - (PAD + TH) + sink(t))
def tower_shadow(Ta):
    al = Image.fromarray((Ta[..., 3] * 255).astype(np.uint8), 'L'); s2 = Image.new('L', al.size, 0); s2.paste(al, (12, 8))
    s2 = np.asarray(blurA(s2, 9), np.float32) / 255 * 0.25
    S = np.zeros_like(Ta); S[..., :3] = NAVY * s2[..., None]; S[..., 3] = s2; return S

# ---------------- 바닥·젖은 땅 (3) 반사) ----------------
L_ = H - WT; rr = np.arange(L_, dtype=np.float32) / L_
WBASE = (f3((168, 168, 156)) * (1 - rr[:, None]) + f3((190, 186, 172)) * rr[:, None])[:, None, :] * np.ones((1, W, 1), np.float32)
FLOOR = (f3((217, 207, 191)) * (1 - rr[:, None]) + f3((234, 226, 212)) * rr[:, None])[:, None, :] * np.ones((1, W, 1), np.float32)
SRC_Y = (2 * HZ - (WT + np.arange(L_))).astype(np.int32)
AMP = 0.8 + 4.5 * rr ** 1.2
ywat = WT + np.arange(L_, dtype=np.float32)
capband = np.clip(1 - np.abs(ywat - 1300) / 130, 0, 1) ** 0.7     # 자막 줄(약 1170~1430) 뒤는 반사를 약하게
FRES = ((0.70 - 0.38 * rr) * (1 - 0.75 * capband))[:, None, None]
XS = np.arange(W, dtype=np.float32)

# ---------------- 빛줄기·안개 (5), 1/4 해상도) ----------------
Q = 4; QW, QH = W // Q, H // Q
qy, qx = np.mgrid[0:QH, 0:QW].astype(np.float32) * Q
GLOW_Q = (np.exp(-((qx - SUN[0]) ** 2 + (qy - SUN[1]) ** 2) / (2 * 75 ** 2)) + 0.25 * np.exp(-((qx - SUN[0]) ** 2 + (qy - SUN[1]) ** 2) / (2 * 260 ** 2))).astype(np.float32)
FOGN = (fbm(QH, QW * 2, 5, 21) * 0.5 + 0.5).astype(np.float32)
FOGB = np.exp(-((np.arange(QH) * Q - (HZ - 60)) / 170.0) ** 2).astype(np.float32)[:, None]
CAPQ = (1 - np.clip(1 - np.abs(np.arange(QH) * Q - 1300) / 160, 0, 1))[:, None].astype(np.float32)   # 자막 줄엔 빛 안 닿게
def qdown(a): return a.reshape(QH, Q, QW, Q).mean((1, 3))
def qup(a): return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((W, H), Image.BILINEAR))
def radial(src, n=48):
    im = Image.fromarray(src, 'F'); acc = np.zeros_like(src); wt = 0; sx, sy = SUN[0] / Q, SUN[1] / Q
    for i in range(n):
        s = 1 - i * 0.016; w = 0.975 ** i
        acc += w * np.asarray(im.transform((QW, QH), Image.AFFINE, (s, 0, sx * (1 - s), 0, s, sy * (1 - s)), Image.BILINEAR)); wt += w
    return acc / wt

# ---------------- 자막 (ainex-style-spec: 흰색 80px, 검은 테두리 10px, 핵심 노랑 88px, 기준선 1250) ----------------
FB = f'{D}/pret/Pretendard-ExtraBold.otf'; FS = f'{D}/pret/Pretendard-SemiBold.otf'
WHITE = (255, 255, 255, 255); YEL = (255, 230, 0, 255)
def caption_layer(lines, y0=CAP_Y, size=80, ksize=88, lh=1.22, stroke=10):
    sc = 1.0
    while True:
        f = ImageFont.truetype(FB, int(size * sc)); fk = ImageFont.truetype(FB, int(ksize * sc))
        widths = [sum((fk if cl == YEL else f).getlength(t) for t, cl in segs) + 2 * stroke for segs in lines]
        if max(widths) <= 940 or sc < 0.6: break
        sc *= 0.95
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for li, segs in enumerate(lines):
        x = (W - widths[li] + 2 * stroke) / 2; yb = y0 + li * size * sc * lh
        for t, cl in segs:
            ff = fk if cl == YEL else f
            d.text((x, yb), t, font=ff, fill=cl, anchor='ls', stroke_width=int(stroke * sc + 0.5), stroke_fill=(0, 0, 0, 255))
            x += ff.getlength(t)
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); a2 = Image.new('L', (W, H), 0); a2.paste(L.getchannel('A'), (0, 5))
    sh.putalpha(blurA(a2, 9).point(lambda v: int(v * 0.45)))
    out = Image.alpha_composite(sh, L); bb = out.getbbox(); return out.crop(bb), bb[:2], bb, sc
def top_layer():
    f = ImageFont.truetype(FS, 38); segs = [("● ", AMBERi + (255,)), ("알고 보면 다른 사건", NAVYi + (199,))]
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L); tw = sum(f.getlength(t) for t, _ in segs); x = (W - tw) / 2
    for t, cl in segs: d.text((x, 205), t, font=f, fill=cl, anchor='ls'); x += f.getlength(t)
    g = Image.new('RGBA', (W, H), CREAMi + (0,)); g.putalpha(blurA(L.getchannel('A'), 14).point(lambda v: int(v * 0.85)))
    out = Image.alpha_composite(g, L); bb = out.getbbox(); return out.crop(bb), bb[:2]
TOP, TOPXY = top_layer()
CAPS = [(0.0, S2, [[("피사의 사탑,", WHITE)], [("일부러", YEL), (" 기울였다고요?", WHITE)]]),
        (S2, S3, [[("아닙니다.", WHITE)]]),
        (S3, S4, [[("짓기 시작한 지", WHITE)], [("5년", YEL), (" 만에 기울었죠", WHITE)]]),
        (S4, DUR, [[("3층", YEL), ("까지 올리자,", WHITE)], [("땅이 한쪽으로 꺼졌거든요", WHITE)]])]
CAPL = [(a, b) + caption_layer(l)[:3] for a, b, l in CAPS]
def load_nex(e):
    im = Image.open(f'{D}/nex_{e}.png').convert('RGBA'); w = int(im.width * NEXH / im.height); return im.resize((w, NEXH), Image.LANCZOS)
NEX = {e: load_nex(e) for e in ['idle', 'shock', 'think', 'point']}
NSH = Image.new('RGBA', (W, H), NAVYi + (0,)); m = Image.new('L', (W, H), 0)
ImageDraw.Draw(m).ellipse([NX + NEXH * 0.39 - NEXH * 0.3, NY + NEXH - 17, NX + NEXH * 0.39 + NEXH * 0.3, NY + NEXH + 1], fill=255)
NSH.putalpha(blurA(m, 7).point(lambda v: int(v * 0.35)))
def nex_expr(t):
    if 0.3 <= t < S2: return 'shock'
    if S2 <= t < S4: return 'point'
    return 'think'
GR = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]
VIG = (1 - 0.22 * (((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H * 0.45) / (H * 0.7)) ** 2)).clip(0.7, 1)[..., None].astype(np.float32)
del xx, yy, sd
LUMW = np.array([0.299, 0.587, 0.114], np.float32)

def frame(fi):
    t = fi / FPS; t0 = time.time()
    Ta, OX, OY = place_tower(t); th_, tw_ = Ta.shape[:2]; t0 = tick('pbr', t0)
    state, ks = state_of(t)
    if state in CACHE: bk, fr, ABV, MS = CACHE[state]
    else:
        bk, fr = compose_bf(t); ABV = over(bk, fr)[..., :3]; MS = np.maximum(np.maximum(HILLF[..., 3], DOME[..., 3]), fr[..., 3])
    t0 = tick('inst', t0)
    sc = ABV.copy(); y0_, x0_ = max(0, OY), max(0, OX); y1_, x1_ = min(H, OY + th_), min(W, OX + tw_)
    Tc = Ta[y0_ - OY:y1_ - OY, x0_ - OX:x1_ - OX]
    reg = over(over(bk[y0_:y1_, x0_:x1_], tower_shadow(Tc)), Tc); reg = over(reg, fr[y0_:y1_, x0_:x1_])
    sc[y0_:y1_, x0_:x1_] = reg[..., :3]
    t0 = tick('scene', t0)
    wr = w_refl(t)
    if wr > 0:   # 3) 반사: S4 젖은 땅에서만, 자막 줄 뒤는 약하게
        src = np.asarray(Image.fromarray((sc[SRC_Y.min():HZ] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), np.float32) / 255
        sy = SRC_Y - SRC_Y.min(); shf = AMP * np.sin(ywat * 0.05 + t * 2.0) + 0.35 * AMP * np.sin(ywat * 0.21 - t * 2.7)
        xi = np.clip((XS[None, :] + shf[:, None]).astype(np.int32), 0, W - 1)
        water = FRES * src[sy[:, None], xi] * f3((205, 210, 200)) + (1 - FRES) * WBASE
        sc[WT:] = FLOOR * (1 - wr) + water * wr
    else:
        sc[WT:] = FLOOR
    sc[HZ:WT] = f3((205, 194, 176)); sc[HZ:HZ + 2] *= 0.78
    t0 = tick('refl', t0)
    wv = w_vol(t)
    if wv > 0:   # 5) 빛줄기·안개: S1 훅에서만, 자막 줄엔 닿지 않게
        M = MS.copy(); M[y0_:y1_, x0_:x1_] = np.maximum(M[y0_:y1_, x0_:x1_], Tc[..., 3]); M[HZ:] = 1
        rays = radial(GLOW_Q * (1 - qdown(M))) * 3.4 * (0.92 + 0.08 * math.sin(t * 1.3)) * wv * CAPQ
        fog = np.roll(FOGN, -(int(t * 9) % QW), 1)[:, :QW] * 0.6 + np.roll(FOGN, int(t * 4) % QW, 1)[:, QW:] * 0.4
        fa = np.clip(fog * FOGB * 0.32 * (0.7 + rays * 1.5), 0, 0.5) * wv * CAPQ
        R = qup(rays)[..., None] * f3((255, 226, 170)); FA = qup(fa)[..., None]
        sc = 1 - (1 - sc) * (1 - np.clip(R, 0, 1) * 0.85 * (1 - 0.75 * M[..., None]))
        sc = sc * (1 - FA) + f3((247, 238, 220)) * FA
    t0 = tick('vol', t0)
    ws = w_sun(t); ww = w_win(t) * (min(ks[1:]) ** 3)
    if ws > 0 or ww > 0:   # 4) 발광: S1 해, S3~ 창문
        br = np.zeros_like(sc)
        if ws > 0: br += np.clip(((sc @ LUMW) - 0.88) / 0.12, 0, 1)[..., None] * sc * ws
        if ww > 0: br += (EMW * ww)[..., None] * f3((255, 200, 110))
        bq = Image.fromarray((np.clip(br.reshape(QH, Q, QW, Q, 3).mean((1, 3)), 0, 1) * 255).astype(np.uint8))
        b1 = np.asarray(bq.filter(ImageFilter.GaussianBlur(4)), np.float32); b2 = np.asarray(bq.filter(ImageFilter.GaussianBlur(14)), np.float32)
        bl = np.asarray(Image.fromarray(np.clip(b1 * 0.55 + b2 * 0.9, 0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32) / 255 * 0.9
        sc = 1 - (1 - sc) * (1 - np.clip(bl, 0, 1))
    t0 = tick('bloom', t0)
    # 6) 색보정: 전 장면
    lum = (sc @ LUMW)[..., None]; sc = lum + (sc - lum) * 1.14; sc = 0.5 + (sc - 0.5) * 1.07
    sc = sc + (1 - lum) ** 2 * np.array([-0.03, 0.006, 0.04], np.float32) + lum ** 2 * np.array([0.03, 0.008, -0.035], np.float32)
    t0 = tick('grade', t0)
    img = Image.fromarray((np.clip(sc, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    s = 1 + 0.035 * ease(t / DUR); c0x, c0y = 540, 1000
    img = img.transform((W, H), Image.AFFINE, (1 / s, 0, c0x - c0x / s, 0, 1 / s, c0y - c0y / s), Image.BILINEAR)
    img.alpha_composite(TOP, TOPXY)
    nk = ease((t - 0.3) / 0.35)
    if nk > 0:
        nx = NEX[nex_expr(t)]; brz = 1 + 0.02 * math.sin(2 * math.pi * t / 3); nb = nx.resize((nx.width, int(NEXH * brz)), Image.BILINEAR)
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.alpha_composite(NSH); lay.alpha_composite(nb, (NX, NY + NEXH - nb.height))
        if nk < 1: lay.putalpha(lay.getchannel('A').point(lambda v: int(v * nk)))
        img.alpha_composite(lay, (0, int((1 - nk) * 30)))
    rgb = np.asarray(img.convert('RGB'), np.float32) / 255 * VIG     # 비네트·그레인은 자막 전에 (자막은 깨끗하게)
    gr = np.repeat(np.repeat(GR[(fi // 3) % 6], 2, 0), 2, 1)[..., None] * 0.022
    img = Image.fromarray((np.clip(rgb + gr, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    for a, b, im, xy, bb in CAPL:
        if a <= t < b:
            k = ease((t - a) / 0.2); c2 = im
            if k < 1: c2 = im.copy(); c2.putalpha(im.getchannel('A').point(lambda v: int(v * k)))
            img.alpha_composite(c2, (xy[0], int(xy[1] + (1 - k) * 20)))
    tick('ui', t0); return np.asarray(img.convert('RGB'))

if __name__ == '__main__':
    a0, a1, outp = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    if outp.endswith('.png'):
        Image.fromarray(frame(a0)).save(outp); sys.exit(0)
    ff = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', outp], stdin=subprocess.PIPE)
    for fi in range(a0, min(a1, N)): ff.stdin.write(frame(fi).tobytes())
    ff.stdin.close(); ff.wait()
    if TIMING:
        n = min(a1, N) - a0; print('ms/frame', {k: round(v / n * 1000, 1) for k, v in T.items()}, 'total', round(sum(T.values()) / n * 1000, 1))
    print('ok', a0, a1)
