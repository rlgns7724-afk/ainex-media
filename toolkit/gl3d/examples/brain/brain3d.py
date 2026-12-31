"""「뇌 10%」 편(38.6초) 3D 판 — ep3d 편 파일 예시. 타이밍·자막·넥스·글자 위치는 2D 원본(toolkit/papercut/brain/fs.py) 그대로.
  python3 ../../ep3d.py brain3d.py probe chk 0.5 3.5 12.5
  python3 ../../ep3d.py brain3d.py seg seg 0 1   (timeout 540으로 반복)   ->   join seg mix.wav out.mp4
"""
import math, numpy as np
from PIL import Image, ImageDraw
import ep3d, gl3d, ov
from ep3d import G, B, sphere_geo, mesh, trs, merge, box_geo, lathe, icosphere, vnoise3
from ov import ease, lin, NAVY, CREAM, SAGE, AMBER, RED, ORANGE, INK, GOLD, NEON, LITC
Wh, Y = ov.fxkit.WHITE, ov.fxkit.YEL
T1, T2, T3, T4, T_BUT, T6, T7, T8, T9, T10, T_TW, T_END, END = 1.89, 4.62, 7.48, 10.2, 13.83, 14.94, 17.74, 21.35, 24.2, 26.33, 30.8, 34.19, 38.6
L10 = [0.06, 0.04, 0.05, 0.05, 1.0, 0.03]
REG = [(-190, -20, 150, 170), (40, -120, 170, 120), (235, 10, 105, 140), (10, 115, 190, 80), (-45, -95, 70, 150), (175, 180, 110, 62)]
LIT_W = tuple(v * 0.9 for v in lin(LITC)); NEON_W = tuple(v * 0.9 for v in lin(NEON))

# ---------- 뇌 모형 ----------
def gyri(q, seed):
    """도메인 왜곡한 매끈한 띠 무늬: 0=고랑 중심, 1=이랑 위."""
    w = np.stack([vnoise3(q * 0.9, seed + 1), vnoise3(q * 0.9 + 17, seed + 2), vnoise3(q * 0.9 + 31, seed + 3)], -1) - 0.5
    q2 = q + w * 2.2
    n = vnoise3(q2, seed) * 0.65 + vnoise3(q2 * 2.1 + 5, seed + 7) * 0.35
    r = np.abs(n * 2 - 1)   # 0 근처가 고랑 선
    return np.clip(r / 0.16, 0, 1)

def brain_geo(sub=6):
    v0, f0 = icosphere(sub); parts = []
    K = np.array([1.0, 0.70, 0.47])
    for side in (1, -1):
        p = v0 * K; p[:, 2] = np.maximum(p[:, 2] * side, -0.40) * side
        p[:, 1] = np.where(p[:, 1] < -0.32, -0.32 + (p[:, 1] + 0.32) * 0.55, p[:, 1])
        p[:, 1] += 0.06 * np.exp(-((p[:, 0] + 0.2) / 0.7) ** 2)
        nrm = v0 / K; nrm /= np.linalg.norm(nrm, axis=1, keepdims=True)
        q = p * 3.0 + np.array([0, 0, 9.0 * side])
        g = gyri(q, 3)
        medial = np.clip((p[:, 2] * side + 0.36) / 0.08, 0, 1)
        sulc = (1 - g) ** 2
        p = p - nrm * (0.05 * sulc * medial)[:, None] + nrm * (0.012 * g)[:, None]
        p[:, 2] += 0.43 * side
        crest = np.array(lin((0xD2, 0xB8, 0xAA))); dk = np.array(lin((0x4A, 0x32, 0x32)))
        col = dk + (crest - dk) * (g ** 0.6)[:, None]
        parts.append((p, col, g, f0))
    v1, f1 = icosphere(4); p = v1 * np.array([0.40, 0.24, 0.62]) + np.array([0.60, -0.58, 0.0])
    st = (0.5 + 0.5 * np.sin(p[:, 1] * 70 + 2.5 * vnoise3(p * 6, 4))) ** 4
    p = p - v1 * (0.02 * st)[:, None]
    cb, cd = np.array(lin((0xC4, 0xA6, 0x9C))), np.array(lin((0x4A, 0x32, 0x34))); col = cb + (cd - cb) * st[:, None]
    parts.append((p, col, 1 - st, f1))
    sv, sc, se, si = lathe([(0.16, 0.0), (0.14, -0.25), (0.11, -0.5)], seg=16, col=lin((0xA8, 0x8C, 0x84)))
    sv = (trs((0.22, -0.32, 0), rz=-0.25)[:3, :3] @ sv.T).T + np.array([0.22, -0.32, 0])
    parts.append((sv, sc, np.full(len(sv), 0.3), si))
    P, C, Gc, I = [], [], [], []; off = 0
    for p, c, g, f in parts: P.append(p); C.append(c); Gc.append(g); I.append(np.asarray(f) + off); off += len(p)
    P = np.vstack(P); C = np.vstack(C); Gc = np.concatenate(Gc); I = np.concatenate(I)
    W = []
    for i, (rx, ry, ax, ay) in enumerate(REG):
        cx, cy = rx / 300, -ry / 300; rr = max(ax, ay) / 300 * 1.1
        w = np.exp(-(((P[:, 0] - cx) ** 2 + (P[:, 1] - cy) ** 2) / rr ** 2) ** 2)
        if i == 5: w = w * (P[:, 1] < -0.3)
        else: w = w * (P[:, 1] > -0.45)
        W.append(w)
    W = np.stack(W, -1); o = np.argsort(-W, 1); best = np.take_along_axis(W, o[:, :1], 1)[:, 0]; sec = np.take_along_axis(W, o[:, 1:2], 1)[:, 0]
    rid = o[:, 0].astype(float); rw = best * np.clip((best - sec) / (0.35 * best + 1e-6), 0, 1) ** 0.7
    rid[best < 0.02] = -1
    EX = np.stack([np.zeros(len(P)), rid, rw * (0.25 + 0.75 * Gc)], -1)
    return P, C, EX, I


# ---------- 2D 덮개 보조 ----------
def stamp(L, cx, cy, rot, s, label, k, col=RED):
    if k <= 0.01: return
    S = 2; im = Image.new('RGBA', (600 * S, 220 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((40 * S, 30 * S, 560 * S, 190 * S), radius=20 * S, outline=ov.C(col, 0.9), width=12 * S)
    d.text((300 * S, 138 * S), label, font=ov.font(86 * S), fill=ov.C(col, 0.95), anchor='ms')
    im = im.rotate(-math.degrees(rot), resample=Image.BICUBIC, expand=True)
    w, h = int(im.width * s / S), int(im.height * s / S); im = im.resize((max(1, w), max(1, h)), Image.LANCZOS)
    L.paste(im, (cx - w / 2, cy - h / 2), k)

def bigX(L, cx, cy, r, k, col=RED, lw=22):
    if k <= 0.01: return
    for a, b in (((cx - r * k, cy - r * k * 0.6), (cx + r * k, cy + r * k * 0.6)), ((cx + r * k, cy - r * k * 0.6), (cx - r * k, cy + r * k * 0.6))):
        L.line([a, b], col, lw, k)
        for p in (a, b): L.d.ellipse((p[0] - lw / 2, p[1] - lw / 2, p[0] + lw / 2, p[1] + lw / 2), fill=ov.C(col, k))

def pill(L, x, y, lab, k):
    if k <= 0.01: return
    L.d.rounded_rectangle((x - 80, y - 50, x + 80, y + 20), radius=30, fill=ov.C(INK, 0.7 * k)); L.text(lab, x, y, 40, GOLD, a=k)

def bill_texture():
    S = 2; im = Image.new('RGBA', (620 * S, 760 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, 620 * S, 760 * S), radius=16 * S, fill=ov.C(CREAM))
    def T(s, x, y, size, col): d.text(((x + 310) * S, (y + 380) * S), s, font=ov.font(size * S), fill=ov.C(col), anchor='ms')
    T("전기 요금", 0, -280, 72, INK)
    for j in range(4): d.rectangle(((-240 + 310) * S, (-200 + j * 60 + 380) * S, (240 + 310) * S, (-186 + j * 60 + 380) * S), fill=ov.C(INK, 0.3))
    T("뇌", -150, 120, 80, NAVY); T("20%", 130, 130, 120, RED)
    d.rectangle(((-250 + 310) * S, (190 + 380) * S, (250 + 310) * S, (196 + 380) * S), fill=ov.C(INK))
    return im


class Ep(ep3d.Base):
    END = END; MOOD = 'night'; TOP = "알고 보면 다른 과학"; SUB = ("영화 속 그 이야기", T1)
    SCENES = [(0.0, 'hook'), (T1, 'movie'), (T2, 'store'), (T3, 'power'), (T4, 'chart'), (T_BUT, 'but'), (T6, 'bill'), (T7, 'scan'),
              (T8, 'coffee'), (T9, 'sleep'), (T10, 'origin'), (T_TW, 'twist'), (T_END, 'end')]
    NEX = dict(hook='shock', chart='off', but='off', bill='think', end='think', scan='point', coffee='point', sleep='point', origin='point', twist='point')
    FLAT = {'bill', 'but'}       # 밝은 종이(고지서)·"그런데 말이죠" 화면은 흔들기·대기 끔
    CAPS = ([(0.0, T1, [[("뇌", Y), (", ", Wh), ("10%", Y), ("만 써요?", Wh)]]),
        (T1, T2, [[("영화에선 나머지를 깨우면", Wh)], [("천재", Y), ("가 되죠", Wh)]]),
        (T2, T3, [[("나머지 ", Wh), ("90%", Y), ("는", Wh)], [("잠든 창고라는 거예요", Wh)]]),
        (T3, T4, [[("근데 이 창고,", Wh)], [("전기", Y), ("를 엄청 먹어요", Wh)]]),
        (T4, T_BUT, [[("몸무게는 2~3%인데,", Wh)], [("에너지는 ", Wh), ("20%", Y), ("나 쓰거든요", Wh)]]),
        (T6, T7, [[("안 쓰는 창고에", Wh)], [("이런 ", Wh), ("전기세", Y), ("를 낼까요?", Wh)]]),
        (T7, T8, [[("뇌를 찍어 보면, 하루 동안", Wh)], [("거의 ", Wh), ("모든 곳", Y), ("에 불이 켜져요", Wh)]]),
        (T8, T9, [[("커피 한 잔 따를 때도", Wh)], [("여기저기가 ", Wh), ("같이", Y), (" 일하죠", Wh)]]),
        (T9, T10, [[("잠잘 때도", Wh)], [("뇌는 ", Wh), ("안 쉬어요", Y)]]),
        (T10, T_TW, [[("백여 년 전, ", Wh), ("능력의 일부", Y), ("만", Wh)], [("쓴다는 말이 숫자로 부풀었던 거죠", Wh)]]),
        (T_TW, T_END, [[("10%만 쓰는 게 아니라,", Wh)], [("매일 다", Y), (" 쓰고 있었어요", Wh)]]),
        (T_END, END, [[("여러분, ", Wh), ("10%설", Y)], [("믿었어요, 안 믿었어요?", Wh)]])])

    def build(s):
        gl = s.gl; R = np.random.default_rng(7)
        s.brain_m = gl3d.Mesh(gl, *brain_geo(6))
        # 별·신경 점
        s.nebula = R.uniform([-9, -14, -14], [9, 14, -4], (260, 3)); s.nph = R.uniform(0, 6.28, 260)
        s.star_p = R.uniform([-30, 2, -40], [30, 40, -38], (220, 3)); s.sph = R.uniform(0, 6.28, 220)
        # 영화관
        seats = []
        for row in range(3):
            for i in range(9):
                x = -4 + i * 1.0 + (row % 2) * 0.5; z = 2.2 + row * 1.0; y = -2.6 - row * 0.05
                seats += [B(x, y, z, 0.8, 0.9, 0.7, G((0x10, 0x0A, 0x0E))), sphere_geo((x, y + 1.15, z + 0.1), (0.28, 0.33, 0.28), G((0x0A, 0x07, 0x0A)), 2)]
        s.cinema = mesh(gl, seats + [B(0, -3.2, 0, 14, 0.2, 14, G((0x14, 0x0C, 0x10))), B(0, 0.6, -2.4, 7.6, 5.2, 0.1, G((0x05, 0x05, 0x08)))])
        s.screen = mesh(gl, [B(0, 0.6, -2.3, 7.0, 4.6, 0.05, G((0x0C, 0x16, 0x2C)), 1.0)])
        # 창고(방 10칸)
        wh = [B(0, 0.0, 0, 9.4, 6.4, 3.0, G((0x3A, 0x2C, 0x24))), B(0, -3.35, 0, 40, 0.3, 40, G((0x2A, 0x2E, 0x36)))]
        rv, rc, re, ri = lathe([(1, 0), (0, 1)], seg=4, col=G((0x5A, 0x3A, 0x22)))
        wh.append(((trs((0, 0, 0), ry=math.pi / 4, s=(7.4, 2.0, 2.6))[:3, :3] @ rv.T).T + [0, 3.2, 0], rc, re, ri))
        s.rooms = []
        for i in range(10):
            r, c = i // 5, i % 5; x = -3.6 + c * 1.8; y = 2.0 - r * 2.6
            wh.append(B(x, y - 1.05, 1.52, 1.5, 2.1, 0.06, G((0x52, 0x40, 0x34))))
            s.rooms.append((x, y, 1.58))
        s.warehouse = mesh(gl, wh)
        s.win_on = mesh(gl, [B(0, 0, 0, 1.15, 1.45, 0.04, G(LITC), 2.2)]); s.win_off = mesh(gl, [B(0, 0, 0, 1.15, 1.45, 0.04, G((0x14, 0x14, 0x1C)))])
        # 계기판
        dv, dc, de, di = lathe([(0, 0), (1, 0), (1, 0.12), (0.95, 0.16), (0, 0.16)], seg=40, col=G(CREAM))
        s.gauge = mesh(gl, [((trs(rx=math.pi / 2)[:3, :3] @ dv.T).T, dc, de, di), B(0, 0, 0, 0.12, 1.0, 0.06, G(RED), 0.6)])
        s.dial = mesh(gl, [((trs(rx=math.pi / 2)[:3, :3] @ dv.T).T, dc, de, di)])
        s.needle = mesh(gl, [B(0, -0.06, 0.2, 0.09, 0.8, 0.05, G(RED), 0.8)])
        # 막대그래프
        s.platform = mesh(gl, [B(0, -0.15, 0, 9, 0.3, 4.5, G((0x22, 0x2C, 0x40))), B(0, -0.01, 0, 8.0, 0.02, 0.05, G(CREAM, 0.6))])
        s.unit_box = mesh(gl, [B(0, 0, 0, 1, 1, 1, (1, 1, 1))])
        s.bar_gold = mesh(gl, [B(0, 0, 0, 1, 1, 1, G(GOLD), 0.9)])
        # 고지서·책상
        s.bill = gl3d.TexQuad(gl, bill_texture(), 3.1, 3.8)
        s.desk = mesh(gl, [B(0, -2.6, 0, 14, 0.3, 10, G((0x4A, 0x32, 0x22)))])
        # 부엌
        pot = lathe([(0.0, 0), (0.55, 0), (0.6, 0.1), (0.6, 0.9), (0.5, 1.05), (0.25, 1.15), (0.0, 1.18)], seg=24, col=G((0x9A, 0x9C, 0xA4)))
        cupv = lathe([(0.0, 0), (0.42, 0), (0.5, 0.75), (0.46, 0.78), (0.38, 0.12), (0.0, 0.1)], seg=28, col=G(CREAM))
        coffee = sphere_geo((0, 0.7, 0), (0.4, 0.02, 0.4), G((0x4A, 0x2A, 0x18)), 2)
        hv, hc, he, hi = lathe([(0.07, -0.25), (0.07, 0.25)], seg=8, col=G(CREAM)); hv = (trs(rz=math.pi / 2)[:3, :3] @ hv.T).T
        s.counter = mesh(gl, [B(0, -2.3, 0, 16, 0.4, 8, G((0x2A, 0x18, 0x10))), B(0, 1.0, -3.5, 16, 8, 0.2, G((0x5A, 0x3C, 0x26)))])
        s.cup = mesh(gl, [cupv, coffee, (hv * [1, 1, 1] + [0.55, 0.42, 0], hc, he, hi)])
        s.pot = mesh(gl, [pot, B(-0.75, 0.75, 0, 0.5, 0.12, 0.14, G((0x9A, 0x9C, 0xA4))), B(0.72, 0.55, 0, 0.18, 0.7, 0.16, G((0x22, 0x1C, 0x18)))])
        # 침실
        s.bed = mesh(gl, [B(0, -2.0, 0, 7.0, 0.8, 3.0, G((0x2A, 0x22, 0x3A))), B(-3.4, -1.8, 0, 0.2, 1.6, 3.1, G((0x24, 0x1C, 0x30))),
                          sphere_geo((-2.6, -1.2, 0), (0.75, 0.3, 1.0), G(CREAM), 2), sphere_geo((-2.3, -0.75, 0.1), (0.42, 0.42, 0.4), G((0x10, 0x12, 0x20)), 2),
                          B(0, -3.0, 0, 30, 0.2, 30, G((0x14, 0x16, 0x26)))])
        s.blanket = mesh(gl, [sphere_geo((0.6, -1.25, 0), (2.6, 0.45, 1.45), G((0x8A, 0x9A, 0xBA)), 3)])
        s.moon = mesh(gl, [sphere_geo((0, 0, 0), (1, 1, 1), G(CREAM), 3, 2.5)])
        # 책
        bk = [B(0, -0.06, 0, 4.4, 0.12, 3.0, G((0x5A, 0x22, 0x1A)))]
        for sd in (-1, 1):
            for j in range(6): bk.append(B(sd * 1.05, 0.0 + j * 0.03 - 0.02 * abs(sd), 0, 2.0, 0.03, 2.8, G((0xEC, 0xE0, 0xC4), 0.96 + 0.01 * j)))
            for j in range(7): bk.append(B(sd * 1.05, 0.2, -1.1 + j * 0.34, 1.6, 0.005, 0.06, G(INK, 0.35)))
        s.book = mesh(gl, bk); s.table = mesh(gl, [B(0, -0.4, 0, 14, 0.3, 10, G((0x4A, 0x34, 0x22)))])
        s.balloon = mesh(gl, [sphere_geo((0, 0, 0), (1, 1.08, 1), G(RED), 4, 0.25)])

    # ----- 이 편 전용 도우미 -----
    def brain(s, M, lit, col=LIT_W, k=1.0, emi=1.0):
        s.gl.draw(s.brain_m, M, lit=list(lit) + [0, 0], litCol=tuple(c * emi for c in col), emiMul=0.0)
    def neurons(s, t, a=0.35, col=NEON):
        n = s.nebula; tw = 0.5 + 0.5 * np.sin(t * 2 + s.nph)
        pos = n + np.stack([np.sin(t * 0.5 + s.nph) * 0.3, np.cos(t * 0.4 + s.nph) * 0.3, np.zeros(len(n))], -1)
        c = np.array(G(col, 2.0)); s.gl.particles(pos, np.full(len(n), 0.09), np.hstack([np.tile(c, (len(n), 1)), (a * tw)[:, None]]), additive=True, soft=0.0)
    def stars(s, t, a=0.8):
        tw = 0.4 + 0.6 * np.abs(np.sin(t * 1.5 + s.sph)); c = np.array(G(CREAM, 2.0))
        s.gl.particles(s.star_p, np.full(len(s.star_p), 0.18), np.hstack([np.tile(c, (len(s.star_p), 1)), (a * tw)[:, None]]), additive=True, soft=0.0)
    def sparks(s, c, scale, t, n=14, col=LITC, a=0.9):
        P = []; C = []
        for i in range(n):
            ph = (t * 1.3 + i * 0.37) % 1; ang = i * 2.4; r = (0.4 + ph * 0.87) * scale
            P.append((c[0] + math.cos(ang) * r * 1.3, c[1] + math.sin(ang) * r * 0.9, c[2] + 0.6 * math.sin(i))); C.append(list(G(col, 2.5)) + [a * (1 - ph)])
        s.gl.particles(P, [0.06 * scale + 0.03] * n, C, additive=True, soft=0.0)
    def _warehouse(s, t, zz=True, L=None):
        s.gl.draw(s.warehouse)
        for i, (x, y, z) in enumerate(s.rooms):
            if i == 0: s.gl.draw(s.win_on, trs((x, y - 0.95, z)), emiMul=0.7 + 0.12 * math.sin(t * 5), emiCol=(1, 1, 1))
            else: s.gl.draw(s.win_off, trs((x, y - 0.95, z)))
        x0, y0, z0 = s.rooms[0]; s.glow((x0, y0 - 0.95, z0 + 0.4), 1.6, G(LITC, 1.0), 0.25 + 0.08 * math.sin(t * 5))
        if L is not None and zz:
            for i, (x, y, z) in enumerate(s.rooms[1:], 1):
                ph = (t * 0.6 + i * 0.21) % 1; p = s.P((x, y - 0.2, z + 0.2))
                if p: L.text("z", p[0] + ph * 30, p[1] - ph * 40, 40 + ph * 14, CREAM, a=0.6 * (1 - ph))
    def _bolt(s, L, cx, cy, sc, k):
        pts = [(10, -60), (-25, 5), (2, 5), (-12, 60), (28, -10), (2, -10)]; L.d.polygon([(cx + x * sc, cy + y * sc) for x, y in pts], fill=ov.C(GOLD, k))
    def sc_but(s, lt, t, dur, L):
        s.bg((0x14, 0x1E, 0x4A), (0x14, 0x1E, 0x4A)); s.light()
        s.look((0, 0, 6), (0, 0, 0), fov=60)
        R = np.random.default_rng(5); n = 300; a = R.uniform(0, 6.28, n); r = R.uniform(1.2, 6, n); z0 = R.uniform(0, 1, n)
        z = -30 + ((z0 + t * 0.9) % 1) * 34
        pos = np.stack([np.cos(a) * r, np.sin(a) * r, z], -1); c = np.array(G(NEON, 1.5))
        s.gl.particles(pos, np.full(n, 0.08), np.hstack([np.tile(c, (n, 1)), (0.6 * np.clip((z + 30) / 20, 0, 1))[:, None]]), additive=True, soft=0.0)
        k = ease(lt / 0.25); sc = 1.25 - 0.25 * k
        L.text("그런데 말이죠", 540 + math.sin(t * 40) * 3 * (1 - k), 930 + (sc - 1) * 0, int(130 * sc), CREAM, outline=INK, ow=14, a=k)
        return dict(bloom=0.5, thresh=0.6, vig=0.85)
    def _clock(s, L, cx, cy, r, frac):
        L.d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=ov.C(INK, 0.8))
        L.d.pieslice((cx - r * 0.9, cy - r * 0.9, cx + r * 0.9, cy + r * 0.9), -90, -90 + 360 * frac, fill=ov.C(GOLD, 0.85))
        L.d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=ov.C(CREAM), width=6); L.text("24시간", cx, cy + r + 70, 56, CREAM, outline=INK, ow=8)

    # ----- 장면 (화면 좌표로 2D 원본과 같은 자리에 배치) -----
    def sc_hook(s, lt, t, dur, L):
        s.bg((0x06, 0x08, 0x14), (0x16, 0x12, 0x2A)); s.light(sun=(-0.3, 0.6, 0.75), sky=G((0x34, 0x36, 0x44)), gnd=G((0x10, 0x0C, 0x0C)), si=0.9, sunc=(1.0, 0.92, 0.82))
        s.look((0, 0.4, 7.0), (0, 0.4, 0), dolly=0.10 * ease(lt / dur)); s.neurons(t, 0.25)
        p = 0.85 + 0.15 * math.sin(t * 6); c = s.at(540, 720, 6.6); M = trs(c, ry=0.35 + 0.15 * lt, rx=0.18, s=1.0)
        s.glow(c + (-0.3, 0.5, -0.5), 3.2, G(LITC, 0.9), 0.35 * p); s.brain(M, [v * p for v in L10])
        L.text("뇌 10%?", 540, 470, 150, GOLD, outline=INK, ow=16)
        return dict(bloom=0.8, thresh=0.75)
    def sc_movie(s, lt, t, dur, L):
        s.bg((0x0C, 0x08, 0x10), (0x2A, 0x18, 0x1C)); s.light(sun=(0.3, 0.6, 0.4), sunc=G(NEON), si=0.35, sky=G((0x18, 0x18, 0x24)), gnd=G((0x10, 0x08, 0x0C)))
        s.look((0.0, 0.2, 15.0), (0, -1.0, 0), fov=30, dolly=0.05 * ease(lt / dur))
        k = ease((lt - 0.2) / 1.8); fl = 1.0 + 0.15 * math.sin(t * 37)
        s.gl.draw(s.screen, emiMul=(0.05 + 0.12 * k) * fl, emiCol=(0.5, 0.7, 1.0)); s.gl.draw(s.cinema)
        c = s.at(540, 640, 15.5); M = trs(c, ry=0.35 + 0.3 * lt, rx=0.15, s=1.15)
        s.glow(c + (0, 0, -0.3), 4.0, G(NEON, 1.0), 0.35 * k)
        s.brain(M, [min(1, k * 1.3 + (0.3 if i == 4 else 0)) for i in range(6)], col=NEON_W); s.sparks(c + (0, 0, 0.4), 1.2, t, col=NEON, a=k)
        L.text(f"{int(10 + 90 * k)}%", 540, 450, 110, NEON, outline=INK, ow=12)
        kk = ease((lt - 1.2) / 0.4); L.text("천재?", 540, 940, 96, GOLD, outline=INK, ow=12, a=kk)
        return dict(bloom=0.6, thresh=0.85)
    def sc_store(s, lt, t, dur, L):
        s.bg((0x0E, 0x12, 0x22), (0x2A, 0x2E, 0x3E)); s.light(sun=(-0.5, 0.6, 0.7), sunc=(0.7, 0.75, 1.0), si=0.8, sky=G((0x34, 0x38, 0x58)), gnd=G((0x14, 0x12, 0x18)))
        s.look((1.2, 1.0, 26.0), (0, -2.3, 0), fov=40, dolly=0.05 * ease(lt / dur)); s.stars(t, 0.5); s._warehouse(t, True, L)
        k = ease((lt - 0.3) / 0.4); L.text("90%", 770, 360, 96, GOLD, outline=INK, ow=12, a=k); L.text("10%", 200, 360, 64, LITC, outline=INK, ow=10, a=k)
        return dict(bloom=0.6, thresh=0.8)
    def sc_power(s, lt, t, dur, L):
        s.bg((0x10, 0x0E, 0x1A), (0x3A, 0x22, 0x1A)); s.light(sun=(0.5, 0.6, 0.7), sunc=(1.0, 0.78, 0.55), si=0.85, sky=G((0x40, 0x30, 0x40)), gnd=G((0x18, 0x10, 0x0C)))
        s.look((-1.2, 1.0, 26.0), (0, -2.3, 0), fov=40, dolly=0.06 * ease(lt / dur)); s._warehouse(t, True, L)
        G0 = s.at(540, 340, 23.0); s.gl.draw(s.dial, trs(G0, s=1.05)); s.gl.draw(s.needle, trs(G0 + (0, 0, 0.14), rz=-t * 9.0, s=1.05), emiMul=1.0, emiCol=(1, 1, 1))
        for i in range(4):
            ph = (t * 1.8 + i * 0.25) % 1; x = [110, 260, 820, 970][i]; s._bolt(L, x, 330 - ph * 60, 1.1, 1 - ph)
        s.sparks(s.at(540, 560, 24.5), 2.0, t, n=16, col=GOLD, a=0.6)
        return dict(bloom=0.6, thresh=0.75)
    def sc_chart(s, lt, t, dur, L):
        s.bg((0x10, 0x16, 0x26), NAVY); s.light(sun=(-0.4, 0.8, 0.6), sunc=(1, 0.95, 0.85), si=1.3, sky=G((0x50, 0x60, 0x80)), gnd=G((0x14, 0x18, 0x24)))
        s.look((2.0, 4.0, 24.0), (0.2, 0.3, 0), fov=40, dolly=0.04 * ease(lt / dur)); s.neurons(t, 0.15)
        s.gl.draw(s.platform); k1 = ease((lt - 0.2) / 0.6); k2 = ease((lt - 1.6) / 0.9); U = 0.24
        h1 = max(0.01, 2.5 * U * k1); h2 = max(0.01, 20 * U * k2)
        s.gl.draw(s.unit_box, trs((-1.9, h1 / 2, 0), s=(2.4, h1, 1.8)), tint=G(SAGE)); s.gl.draw(s.bar_gold, trs((1.9, h2 / 2, 0), s=(2.4, h2, 1.8)), emiMul=0.25 * k2, emiCol=G(GOLD))
        if k2 > 0: s.glow((1.9, h2, 0.7), 3.0, G(GOLD, 1.0), 0.25 * k2)
        L.text("뇌가 차지하는 몫", 540, 300, 64, CREAM, outline=INK, ow=10)
        a = s.P((-1.9, h1, 0.9)); b2 = s.P((1.9, h2, 0.9)); fa = s.P((-1.9, 0, 1.6)); fb = s.P((1.9, 0, 1.6))
        if a: L.text("2~3%", a[0], a[1] - 60, 72, CREAM, outline=INK, ow=10, a=k1)
        if b2 and k2 > 0: L.text(f"{int(round(20 * k2))}%", b2[0], b2[1] - 70, 100, GOLD, outline=INK, ow=12, a=k2)
        if fa: L.text("몸무게", fa[0], fa[1] + 70, 52, CREAM, outline=INK, ow=8)
        if fb: L.text("에너지", fb[0], fb[1] + 70, 52, GOLD, outline=INK, ow=8)
        L.text("출처: Scientific American · MIT 맥거번 연구소 · Medical News Today", 540, 1135, 24, CREAM, bold=False, a=0.6)
        return dict(bloom=0.5, thresh=0.85)
    def sc_bill(s, lt, t, dur, L):
        s.bg((0x1A, 0x16, 0x1E), (0x3A, 0x2A, 0x26)); s.light(sun=(-0.3, 0.8, 0.6), sunc=(1, 0.88, 0.72), si=1.2, sky=G((0x60, 0x50, 0x58)), gnd=G((0x20, 0x14, 0x10)))
        s.look((0.6, 1.5, 11.0), (0, 0.4, 0), fov=40, dolly=0.05 * ease(lt / dur))
        c = s.at(540, 720, 11.0); s.gl.draw(s.desk, trs((0, c[1] - 0.6, 0)))
        M = trs(c, rz=-0.06 + 0.02 * math.sin(t * 2), rx=-0.12, ry=0.12 + 0.05 * math.sin(t * 1.1))
        s.gl.draw(s.unit_box, M @ trs((0.08, -0.08, -0.06), s=(3.1, 3.8, 0.02)), tint=(0.02, 0.015, 0.015))
        s.bill.draw(M); k = ease((lt - 0.8) / 0.4); L.text("?", 880, 520, int(260 * (0.7 + 0.3 * k)), GOLD, outline=INK, ow=16, a=k)
        return dict(bloom=0.2, thresh=1.2)
    def sc_scan(s, lt, t, dur, L):
        s.bg((0x04, 0x10, 0x18), (0x0A, 0x24, 0x30)); s.light(sun=(0.3, 0.7, 0.6), sunc=G(NEON), si=0.5, sky=G((0x24, 0x3C, 0x48)), gnd=G((0x04, 0x0C, 0x10)))
        s.look((0, 0.3, 7.6), (0, 0.3, 0), fov=40, dolly=0.07 * ease(lt / dur))
        if not hasattr(s, 'grid'):
            gp = [B(x, 0, -3.0, 0.012, 14, 0.012, G(NEON), 1.0) for x in np.arange(-7, 7.1, 0.7)] + [B(0, y, -3.0, 14, 0.012, 0.012, G(NEON), 1.0) for y in np.arange(-7, 7.1, 0.7)]
            s.grid = mesh(s.gl, gp)
        s.gl.draw(s.grid, emiMul=0.15, emiCol=(1, 1, 1))
        fr = ease(lt / (dur * 0.85)); lit = [ease(fr * 6 - i * 0.8) for i in range(6)]
        c = s.at(540, 740, 7.2); M = trs(c, ry=0.35 + 0.5 * math.sin(lt * 0.5), rx=0.15, s=0.95)
        s.brain(M, [v * (0.8 + 0.2 * math.sin(t * 5 + i)) for i, v in enumerate(lit)])
        sy = 1.0 - ((t * 0.9) % 2.0)
        s.gl.particles([c + (-1.4 + 0.14 * i, sy, 1.0) for i in range(21)], [0.12] * 21, [list(G(NEON, 1.4)) + [0.35]] * 21, additive=True, soft=0.0)
        s._clock(L, 880, 330, 90, fr)
        return dict(bloom=0.6, thresh=0.75)
    def sc_coffee(s, lt, t, dur, L):
        s.bg((0x3A, 0x26, 0x1A), (0x6A, 0x46, 0x2A)); s.light(sun=(-0.5, 0.7, 0.6), sunc=(1, 0.82, 0.62), si=1.4, sky=G((0x80, 0x60, 0x48)), gnd=G((0x30, 0x1C, 0x10)))
        s.look((0.4, 1.4, 11.0), (0, 0.2, 0), fov=40, dolly=0.05 * ease(lt / dur))
        cup = s.at(560, 1000, 10.6); s.gl.draw(s.counter, trs((0, cup[1] - 1.15 + 2.3 - 0.2, 0)))
        s.gl.draw(s.cup, trs(cup, s=1.0))
        pc = cup + (1.35, 1.5, -0.2); Mp = trs(pc, rz=0.9, s=0.65); s.gl.draw(s.pot, Mp)
        sp = (Mp @ [-1.0, 0.75, 0, 1])[:3]; top = cup + (0.05, 0.72, 0)
        st = [sp + (top - sp) * (i / 8) + (0, 0.15 * math.sin(math.pi * i / 8), 0) for i in range(9)]
        s.gl.particles(st, [0.07] * 9, [list(G((0x4A, 0x2A, 0x18), 1.0)) + [0.95]] * 9, soft=0.4, fogMul=0.0)
        for i in range(3):
            ph = (t * 0.7 + i / 3) % 1; s.gl.particles([cup + (-0.3 + 0.3 * i + 0.1 * math.sin(t * 3 + i), 0.9 + ph * 1.2, 0)], [0.25 + 0.2 * ph], [[0.9, 0.9, 0.9, 0.22 * (1 - ph)]], soft=0.1, fogMul=0.0)
        lit = [0.5 + 0.5 * math.sin(t * 4 + i * 1.7) for i in range(6)]
        c = s.at(540, 560, 11.0); M = trs(c, ry=0.35 + 0.2 * math.sin(lt * 0.7), rx=0.18, s=0.85); s.glow(c + (0, 0, -0.5), 3.0, G(LITC, 0.8), 0.22); s.brain(M, lit)
        for i, (lx, ly, lab) in enumerate(((200, 330, "보기"), (880, 330, "손"), (170, 620, "균형"), (900, 620, "기억"))): pill(L, lx, ly, lab, ease((lt - 0.3 - i * 0.3) / 0.3))
        return dict(bloom=0.45, thresh=0.85)
    def sc_sleep(s, lt, t, dur, L):
        s.bg((0x06, 0x0A, 0x1E), (0x14, 0x1E, 0x3A)); s.light(sun=(0.6, 0.6, 0.4), sunc=(0.6, 0.7, 1.0), si=0.8, sky=G((0x30, 0x3A, 0x60)), gnd=G((0x08, 0x0A, 0x14)))
        s.look((0.3, 3.0, 14.0), (0, -1.0, 0), fov=40, dolly=0.05 * ease(lt / dur)); s.stars(t, 0.8)
        bed = s.at(560, 960, 14.0); s.gl.draw(s.bed, trs(bed + (0, 1.0, 0), s=0.65)); s.gl.draw(s.blanket, trs(bed + (0, 1.0 + 0.02 * math.sin(t * 2), 0), s=0.65))
        mn = s.at(880, 300, 30.0); s.gl.draw(s.moon, trs(mn, s=0.8), emiMul=0.45, emiCol=(1, 1, 1)); s.glow(mn + (0, 0, -0.5), 3.0, G(CREAM, 0.6), 0.2)
        lit = [0.55 + 0.45 * math.sin(t * 3 + i) for i in range(6)]
        c = s.at(540, 600, 14.0); M = trs(c, ry=0.35 + 0.15 * lt, rx=0.18, s=1.0); s.glow(c + (0, 0, -0.5), 3.4, G(NEON, 0.8), 0.22); s.brain(M, lit, col=NEON_W)
        for i in range(3):
            ph = (t * 0.5 + i / 3) % 1
            pts = [(X, 440 + i * 50 + math.sin(X / 30 + t * 6) * 14 * (1 - ph) - ph * 30) for X in range(330, 751, 20)]
            L.line(pts, NEON, 5, 0.6 * (1 - ph))
        hp = s.P(bed + (-1.5, 0.5, 0.1))
        for i in range(3):
            ph = (t * 0.6 + i / 3) % 1
            if hp: L.text("z", hp[0] + 20 + ph * 70, hp[1] - 40 - ph * 140, 44 + 20 * ph, CREAM, a=0.8 * (1 - ph))
        return dict(bloom=0.5, thresh=0.75)
    def sc_origin(s, lt, t, dur, L):
        s.bg((0x3A, 0x2E, 0x22), (0x7A, 0x5E, 0x3A)); s.light(sun=(-0.4, 0.8, 0.5), sunc=(1, 0.85, 0.65), si=1.3, sky=G((0x90, 0x78, 0x58)), gnd=G((0x30, 0x20, 0x14)))
        s.look((0, 5.5, 9.0), (0, 0.4, 0), fov=40, dolly=0.05 * ease(lt / dur))
        bk = s.at(540, 1010, 10.0); s.gl.draw(s.table, trs((0, bk[1] - 0.2 + 0.4 - 0.15, 0))); s.gl.draw(s.book, trs(bk, s=0.9))
        R = np.random.default_rng(2); dp = R.uniform([-4, -0.5, -2], [4, 5, 2], (60, 3)); dp[:, 1] = (dp[:, 1] + t * 0.15) % 5.5 - 0.5
        s.gl.particles(dp, np.full(60, 0.04), np.tile(list(G(CREAM, 2.0)) + [0.35], (60, 1)), additive=True, soft=0.0)
        kb = ease((lt - 1.8) / 1.6); k1 = ease((lt - 0.2) / 0.4)
        if kb > 0:
            r = 0.28 + 0.30 * kb; bc = s.at(560, 435 + 10 * math.sin(t * 3), 9.0)
            s.gl.draw(s.balloon, trs(bc, s=r), emiMul=0.15, emiCol=G(RED, 2.0)); s.glow(bc, r * 3.0, G(RED, 1.5), 0.25 * kb)
            p0 = s.P(bc - (0, r * 1.08, 0))
            if p0: L.line([p0[:2], (540, 560)], INK, 4, 0.6 * kb)
            pc = s.P(bc); sz = int(40 + 80 * kb)
            if pc: L.text("10%", pc[0], pc[1] + sz * 0.35, sz, CREAM, outline=INK, ow=10, a=kb)
        if k1 > 0:
            L.d.rounded_rectangle((170, 590, 910, 730), radius=30, fill=ov.C(CREAM, 0.95 * k1)); L.d.polygon([(500, 720), (540, 800), (590, 720)], fill=ov.C(CREAM, 0.95 * k1))
            L.text("“능력의 일부만 쓴다”", 540, 685, 58, INK, a=k1)
        k = ease(lt / 0.4); L.text("1907년", 160, 330, 64, GOLD, outline=INK, ow=10, anchor='l', a=k)
        return dict(bloom=0.4, thresh=0.85)
    def sc_twist(s, lt, t, dur, L):
        s.bg((0x14, 0x08, 0x10), (0x40, 0x18, 0x14)); s.light(sun=(0.4, 0.7, 0.6), sunc=(1, 0.82, 0.72), si=0.85, sky=G((0x48, 0x30, 0x3C)), gnd=G((0x18, 0x08, 0x08)))
        s.look((0, 0.3, 7.6), (0, 0.3, 0), fov=40, dolly=0.08 * ease(lt / dur))
        k2 = ease((lt - 1.3) / 0.6); c = s.at(540, 740, 7.2); M = trs(c, ry=0.35 + 0.25 * lt, rx=0.15, s=0.95)
        s.glow(c + (0, 0.1, -0.6), 4.5, G(LITC, 1.0), 0.15 + 0.3 * k2); s.brain(M, [0.2 + 0.8 * k2] * 6); s.sparks(c + (0, 0, 0.4), 3.0, t, a=k2)
        k1 = ease(lt / 0.3); L.text("10%만", 540, 420, 110, CREAM, outline=INK, ow=12, a=k1 * (1 - 0.4 * k2)); bigX(L, 540, 385, 190, k1 * (1 - 0.4 * k2))
        stamp(L, 540, 760, 0.06, 1.4 - 0.3 * k2, "매일 다", k2)
        return dict(bloom=0.35 + 0.4 * k2, thresh=0.8)
    def sc_end(s, lt, t, dur, L):
        s.bg((0x06, 0x08, 0x14), (0x16, 0x12, 0x2A)); s.light(sun=(-0.3, 0.6, 0.75), sky=G((0x30, 0x2C, 0x48)), gnd=G((0x0C, 0x0A, 0x14)), si=0.8, sunc=(0.95, 0.9, 1.0))
        s.look((0, 0.3, 7.6), (0, 0.3, 0), fov=40, dolly=-0.05 * ease(lt / dur)); s.neurons(t, 0.3)
        c = s.at(540, 760, 7.2); M = trs(c, ry=0.35 + 0.2 * lt, rx=0.15, s=0.92); s.glow(c + (0, 0.1, -0.6), 4.2, G(LITC, 1.0), 0.3)
        s.brain(M, [0.75 + 0.2 * math.sin(t * 3 + i) for i in range(6)]); s.sparks(c + (0, 0, 0.4), 3.0, t, a=0.6)
        k = ease(lt / 0.5); L.text("믿었다?", 290, 400, 96, GOLD, outline=INK, ow=12, a=k); L.text("VS", 540, 400, 64, CREAM, outline=INK, ow=10, a=k); L.text("안 믿었다?", 810, 400, 88, AMBER, outline=INK, ow=12, a=k)
        return dict(bloom=0.7, thresh=0.75)
