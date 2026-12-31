"""(예시: 지도·지형 컷 하나만 3D로 만들어 2D 편에 끼우는 방법)
폼페이 편 지도 컷(T_FAST 23.09 ~ T_TW 28.77)을 실제 높이 지형 3D로.
x=동, z=남 (km), 높이 2.5배 과장. 베수비오 (0,0), 폼페이 (5,8).
사용: python3 map3d.py probe out_dir t1 t2 ...   /   python3 map3d.py render out.mp4
"""
import sys, os, time, math, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
from PIL import Image, ImageFilter
import gl3d, ov
from ov import fxkit
from ov import ease, lin, CREAM, INK, GOLD, ORANGE, RED, AMBER
T_FAST, T_MAP, T_TW = 23.09, 26.29, 28.77; DUR = T_TW - T_FAST; EX = 2.5
VES = np.array([0.0, 0.0]); POM = np.array([5.0, 8.0])
BAY = [(-30,-6),(-16,-6),(-10,-4),(-6,1),(-3,5),(1,9),(4,12),(6,14),(4,16.5),(-2,16.8),(-8,17.5),(-14,18.5),(-30,18.5)]

def in_poly(x, z, poly):
    inside = np.zeros(x.shape, bool); n = len(poly)
    for i in range(n):
        x1, z1 = poly[i]; x2, z2 = poly[(i + 1) % n]
        cond = ((z1 > z) != (z2 > z)) & (x < (x2 - x1) * (z - z1) / (z2 - z1 + 1e-12) + x1); inside ^= cond
    return inside

def smooth(a, lo, hi): t = np.clip((a - lo) / (hi - lo), 0, 1); return t * t * (3 - 2 * t)

def seg_dist(x, z, a, b):
    a = np.array(a, float); b = np.array(b, float); ab = b - a; px = x - a[0]; pz = z - a[1]
    h = np.clip((px * ab[0] + pz * ab[1]) / (ab @ ab), 0, 1); return np.hypot(px - ab[0] * h, pz - ab[1] * h), h

def build_terrain():
    u = np.linspace(-1, 1, 560); xs = 4 + 46 * np.sign(u) * np.abs(u) ** 1.45; zs = 4 + 46 * np.sign(u) * np.abs(u) ** 1.45; X, Z = np.meshgrid(xs, zs)
    r = np.hypot(X, Z); ang = np.arctan2(Z, X)
    n1 = gl3d.fbm2(X / 3.0, Z / 3.0, 5, 1); nr = gl3d.fbm2(X / 2.2, Z / 2.2, 5, 7, ridged=True)
    cone = 1.28 * np.exp(-(r / 3.0) ** 1.7)
    crater = -0.24 * np.exp(-(r / 0.42) ** 2) + 0.05 * np.exp(-((r - 0.48) / 0.12) ** 2)
    north = np.clip((-Z / (r + 1e-6) + 0.25) / 0.7, 0, 1)
    somma = 0.55 * np.exp(-((r - 2.5) / 0.45) ** 2) * north * (0.8 + 0.4 * nr)
    valley = -0.12 * np.exp(-((r - 1.75) / 0.3) ** 2) * north
    gm = gl3d.fbm2(X * 1.3, Z * 1.3, 3, 21)
    gull = 0.028 * np.sin(ang * 23 + 6 * n1 + 3 * gm) * (0.4 + 0.9 * gm) * smooth(r, 0.5, 1.1) * np.exp(-(r / 3.6) ** 2)
    gull += 0.012 * np.sin(ang * 57 + 11 * nr) * smooth(r, 0.6, 1.2) * np.exp(-(r / 3.0) ** 2)
    plain = 0.015 + 0.035 * n1 + 0.02 * nr
    apen = 0.75 * smooth(X + 0.25 * Z, 11, 22) * (0.45 + 0.8 * nr)
    d, hh = seg_dist(X, Z, (-17, 21.2), (12, 18.2))
    latt = 1.15 * np.exp(-(d / 1.7) ** 2) * (0.5 + 0.7 * nr) * smooth(hh, 0.0, 0.25)
    land = plain + cone + crater + somma + valley + gull + apen + latt
    # 바다: 나폴리 만(다각형) + 살레르노 만(남쪽)
    coast_s = np.where(X < 5, 22.4, 22.4 - 0.25 * (X - 5))
    water = in_poly(X, Z, BAY) | (Z > coast_s) | ((X < -19) & (Z > 16))
    m = Image.fromarray(((~water) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.0))
    dm = np.asarray(m, np.float32) / 255
    s = smooth(dm, 0.35, 0.85)
    Hkm = land * s + (-0.04) * (1 - s)
    Y = Hkm * EX
    gx, gz = np.gradient(Hkm, xs, zs, axis=(1, 0)); slope = np.hypot(gx, gz)
    # 색: 들(밀·올리브), 숲, 바위, 정상 화산재, 모래
    fields = gl3d.fbm2(X * 1.1, Z * 1.1, 3, 11)[..., None]
    c_field = np.array([0.40, 0.46, 0.27]) + (np.array([0.62, 0.56, 0.34]) - np.array([0.40, 0.46, 0.27])) * smooth(fields, 0.4, 0.62)
    c_forest = np.array([0.30, 0.37, 0.23]); c_rock = np.array([0.47, 0.38, 0.31]); c_ash = np.array([0.27, 0.24, 0.23]); c_sand = np.array([0.80, 0.72, 0.56])
    # 밭 조각보: 약간 비틀린 격자 칸마다 다른 작물색 + 칸 경계(둑) 어둡게 + 포도밭 줄무늬
    th = 0.45; U_ = X * math.cos(th) + Z * math.sin(th); V_ = -X * math.sin(th) + Z * math.cos(th)
    wn = gl3d.fbm2(X * 0.5, Z * 0.5, 2, 31) - 0.5
    gu = U_ / 0.55 + 0.6 * wn; gv = V_ / 0.38 + 0.6 * wn
    iu, iv = np.floor(gu), np.floor(gv); fu, fv = gu - iu, gv - iv
    hsh = (np.sin(iu * 127.1 + iv * 311.7) * 43758.5453) % 1.0
    PAL = np.array([[0.66, 0.56, 0.28], [0.38, 0.47, 0.21], [0.30, 0.38, 0.19], [0.56, 0.43, 0.27], [0.47, 0.50, 0.26], [0.72, 0.64, 0.38], [0.42, 0.36, 0.22]])
    pid = np.minimum((hsh * len(PAL)).astype(int), len(PAL) - 1)
    c_patch = PAL[pid] * (0.92 + 0.16 * ((hsh * 7.3) % 1.0))[..., None]
    vine = (pid == 4) | (pid == 2)
    stripe = 0.5 + 0.5 * np.sin(fu * np.pi * 14)
    c_patch = np.where(vine[..., None], c_patch * (0.82 + 0.18 * stripe)[..., None], c_patch)
    edge = np.minimum(np.minimum(fu, 1 - fu) * 0.55, np.minimum(fv, 1 - fv) * 0.38) / 0.025
    c_patch = c_patch * (0.78 + 0.22 * np.clip(edge, 0, 1))[..., None]
    kp = (smooth(r, 2.6, 3.6) * (1 - smooth(Hkm, 0.10, 0.2)) * (1 - smooth(slope, 0.12, 0.3)))[..., None]
    col = c_field * (0.9 + 0.2 * n1[..., None]); col = col * (1 - kp) + c_patch * kp
    kf = smooth(Hkm, 0.18, 0.4)[..., None]; col = col * (1 - kf) + c_forest * kf
    kr = np.clip(smooth(slope, 0.35, 0.8) * smooth(Hkm, 0.25, 0.6) + smooth(Hkm, 0.72, 0.95) * (r < 4.5), 0, 1)[..., None]; col = col * (1 - kr) + c_rock * kr
    ka = (smooth(Hkm, 0.95, 1.12) * (r < 2.0) + np.exp(-(r / 0.5) ** 2))[..., None].clip(0, 1); col = col * (1 - ka) + c_ash * ka
    ks = (smooth(dm, 0.42, 0.55) * (1 - smooth(dm, 0.6, 0.78)) * (Hkm < 0.08))[..., None]; col = col * (1 - ks) + c_sand * ks
    col = col * (0.92 + 0.16 * gl3d.vnoise2(X * 9, Z * 9, 5)[..., None])
    col = col ** 1.0
    return xs, zs, Y, col.astype('f4'), dm

def build_water(dm_full, xs, zs):
    wx = np.linspace(-40, 42, 140); wz = np.linspace(-30, 40, 120); X, Z = np.meshgrid(wx, wz)
    # 해안 근처는 옅은 청록
    xi = np.clip(np.interp(X, xs, np.arange(len(xs))), 0, len(xs) - 1).astype(int); zi = np.clip(np.interp(Z, zs, np.arange(len(zs))), 0, len(zs) - 1).astype(int)
    near = np.clip(dm_full[zi, xi] / 0.45, 0, 1)
    deep = np.array([0.035, 0.085, 0.13]); shal = np.array([0.10, 0.24, 0.26])
    col = deep + (shal - deep) * near[..., None] ** 1.5
    return wx, wz, np.zeros_like(X), col.astype('f4')

class HMap:
    def __init__(s, xs, zs, Y): s.xs, s.zs, s.Y = xs, zs, Y
    def __call__(s, x, z):
        fx = np.interp(x, s.xs, np.arange(len(s.xs))); fz = np.interp(z, s.zs, np.arange(len(s.zs)))
        i0 = np.clip(np.floor(fx).astype(int), 0, len(s.xs) - 2); j0 = np.clip(np.floor(fz).astype(int), 0, len(s.zs) - 2); u = fx - i0; v = fz - j0
        Y = s.Y; return (Y[j0, i0] * (1 - u) * (1 - v) + Y[j0, i0 + 1] * u * (1 - v) + Y[j0 + 1, i0] * (1 - u) * v + Y[j0 + 1, i0 + 1] * u * v)

def town_mesh(gl, hm):
    rng = np.random.default_rng(4); parts = []
    for _ in range(170):
        a = rng.uniform(0, 2 * np.pi); rr = np.sqrt(rng.uniform(0, 1))
        x = POM[0] + math.cos(a) * rr * 0.62; z = POM[1] + math.sin(a) * rr * 0.42
        y = float(hm(np.array([x]), np.array([z]))[0])
        sx, sz = rng.uniform(0.04, 0.09), rng.uniform(0.04, 0.09); sh = rng.uniform(0.03, 0.07)
        col = np.array([0.86, 0.80, 0.68]) if rng.random() < 0.6 else np.array([0.72, 0.38, 0.26])
        parts.append(gl3d.box_geo(x, y - 0.01, z, sx, sh, sz, col))
    return gl3d.Mesh(gl, *gl3d.merge(parts))

def flora_mesh(gl, hm, dm, xs, zs):
    rng = np.random.default_rng(12); parts = []
    def land(x, z):
        xi = int(np.clip(np.interp(x, xs, np.arange(len(xs))), 0, len(xs) - 1)); zi = int(np.clip(np.interp(z, zs, np.arange(len(zs))), 0, len(zs) - 1)); return dm[zi, xi]
    cnt = 0
    while cnt < 2600:
        x = rng.uniform(-14, 18); z = rng.uniform(-10, 22)
        if land(x, z) < 0.9 or np.hypot(x, z) < 1.4: continue
        if np.hypot(x - POM[0], (z - POM[1]) * 1.4) < 0.9: continue
        if gl3d.vnoise2(np.array([x * 0.8]), np.array([z * 0.8]), 33)[0] < 0.45: continue
        y = float(hm(np.array([x]), np.array([z]))[0])
        if y > 2.6: continue
        hgt = rng.uniform(0.09, 0.18); rad = hgt * rng.uniform(0.35, 0.5)
        g = rng.uniform(0.75, 1.1); col = np.array([0.18, 0.27, 0.15]) * g
        v, c, e, i = gl3d.lathe([(rad, 0), (rad * 0.6, hgt * 0.55), (0.0, hgt)], seg=5, col=col)
        v = v + [x, y - 0.01, z]; parts.append((v, c, e, i)); cnt += 1
    for cx, cz, n, rr in [(-4.6, 3.4, 45, 0.35), (1.2, 7.2, 25, 0.25), (4.2, 13.2, 40, 0.35), (-1.5, 5.6, 20, 0.2)]:
        for _ in range(n):
            a = rng.uniform(0, 6.28); q = np.sqrt(rng.uniform(0, 1)) * rr; x = cx + np.cos(a) * q; z = cz + np.sin(a) * q * 0.7
            y = float(hm(np.array([x]), np.array([z]))[0])
            col = np.array([0.84, 0.78, 0.66]) if rng.random() < 0.6 else np.array([0.70, 0.37, 0.25])
            parts.append(gl3d.box_geo(x, y - 0.01, z, rng.uniform(0.04, 0.08), rng.uniform(0.03, 0.06), rng.uniform(0.04, 0.08), col))
    return gl3d.Mesh(gl, *gl3d.merge(parts))

def lava_path(hm):
    # 분화구 가장자리에서 남남동 사면을 따라 내려가다 반지름 약 2.6 km에서 멈춤
    s = np.linspace(0, 1, 60); r = 0.45 + s * 2.15; a = math.atan2(8, 5) + 0.25 + 0.18 * np.sin(s * 7) * s
    x = np.cos(a) * r; z = np.sin(a) * r; y = hm(x, z) + 0.035
    return np.stack([x, y, z], -1)

def lava_mesh(gl, P, k, t):
    n = max(2, int(len(P) * k)); P = P[:n]; d = np.gradient(P, axis=0); d[:, 1] = 0; d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    side = np.stack([-d[:, 2], np.zeros(n), d[:, 0]], -1); w = 0.16 + 0.05 * np.sin(np.arange(n) * 0.9 + t * 3)
    w = w * np.minimum(1, (n - np.arange(n)) / 4 + 0.35)
    L = P - side * w[:, None]; R = P + side * w[:, None]; M = P + np.array([0, 0.02, 0])
    pos = np.vstack([L, M, R]); idx = []
    for i in range(n - 1):
        for a_, b_ in ((0, n), (n, 2 * n)):
            p0, p1, q0, q1 = a_ + i, a_ + i + 1, b_ + i, b_ + i + 1; idx += [p0, q0, p1, p1, q0, q1]
    flick = 0.8 + 0.2 * np.sin(np.arange(n) * 1.7 - t * 6)
    col = np.vstack([np.tile([0.55, 0.12, 0.05], (n, 1)), np.tile([1.0, 0.55, 0.16], (n, 1)), np.tile([0.55, 0.12, 0.05], (n, 1))])
    ex = np.vstack([np.stack([flick * 0.8, -np.ones(n), np.zeros(n)], -1), np.stack([flick * 2.2, -np.ones(n), np.zeros(n)], -1), np.stack([flick * 0.8, -np.ones(n), np.zeros(n)], -1)])
    return gl3d.Mesh(gl, pos, col, ex, np.array(idx))

class Cloud:
    def __init__(s, hm):
        rng = np.random.default_rng(9); s.hm = hm
        n = 340; s.cs = rng.uniform(0, 1, n) ** 0.8; s.clat = rng.normal(0, 0.55, n); s.cup = rng.uniform(0, 1, n); s.cseed = rng.uniform(0, 1, n); s.csz = rng.uniform(0.7, 1.3, n)
        m = 220; s.ku = rng.uniform(0, 1, m); s.kx = rng.normal(0, 1, m); s.kz = rng.normal(0, 1, m); s.kseed = rng.uniform(0, 1, m)
        A = np.array([0.3, 0.45]); B = np.array([7.6, 11.2]); s.A, s.B = A, B
    def frame(s, lt):
        F = ease(lt / 1.8) * 1.1 + 0.02 * lt
        # 화쇄류(땅을 기는 구름): s 순서대로 퍼짐
        vis = s.cs < F; cs = s.cs[vis]; age = np.clip((F - cs) / 0.25, 0, 1)
        P = s.A + (s.B - s.A) * cs[:, None]; dirv = (s.B - s.A) / np.linalg.norm(s.B - s.A); perp = np.array([-dirv[1], dirv[0]])
        wdt = 0.5 + 2.7 * cs; P = P + perp * (s.clat[vis] * wdt)[:, None]
        P = P + dirv * (0.15 * np.sin(lt * 1.3 + s.cseed[vis] * 9))[:, None]
        gy = s.hm(P[:, 0], P[:, 1]); y = np.maximum(gy, 0) + 0.25 + s.cup[vis] * (0.5 + 1.4 * cs) + 0.15 * np.sin(lt * 1.7 + s.cseed[vis] * 6)
        pos = np.stack([P[:, 0], y, P[:, 1]], -1); size = (0.55 + 1.35 * cs) * s.csz[vis] * (0.35 + 0.65 * age)
        # 화산재: 바닥은 짙은 숯빛 회색, 위로 갈수록 밝은 잿빛 (갈색 덩어리 → 회색 뭉게구름)
        up = np.clip(s.cup[vis] * 0.8 + 0.25 * cs, 0, 1); shade = (0.06 + 0.17 * up ** 1.3) * (0.85 + 0.3 * s.cseed[vis])
        col = np.stack([shade * 1.0, shade * 0.985, shade * 0.97, 0.82 * np.ones_like(cs)], -1)
        # 분연주(위로 솟는 기둥) + 우산 구름
        u = (s.ku + lt * 0.06) % 1.0; hgt = 3.3 + u * 10.5; spread = 0.25 + 1.6 * u ** 1.6 + 3.5 * np.clip((u - 0.75) / 0.25, 0, 1) ** 1.2
        dr = u ** 2 * 5
        kx = s.kx * spread + 0.35 * dr; kz = s.kz * spread * 0.8 + 0.55 * dr
        kpos = np.stack([kx, hgt, kz], -1); ksize = 0.7 + 2.4 * u; ksh = (0.10 + 0.30 * u ** 0.8) * (0.85 + 0.3 * s.kseed)
        kcol = np.stack([ksh, ksh * 0.985, ksh * 0.97, 0.88 * np.ones_like(u)], -1)
        return np.vstack([pos, kpos]), np.concatenate([size, ksize]), np.vstack([col, kcol]), np.concatenate([s.cseed[vis], s.kseed]), F

SKY = dict(zen=lin((0x22, 0x22, 0x30)), hor=lin((0x72, 0x60, 0x5C)), below=lin((0x6E, 0x5E, 0x5C)),
           sunDir=tuple(np.array([-0.70, 0.42, 0.18]) / np.linalg.norm([-0.70, 0.42, 0.18])), sunCol=(1.0, 0.76, 0.52), sunGlow=1.0)

def cam_at(lt):
    k1 = ease(lt / 3.2); k2 = ease((lt - (T_MAP - T_FAST)) / 2.3)
    def lerp(a, b, k): return np.array(a, float) + (np.array(b, float) - np.array(a, float)) * k
    K = [dict(t=(2.5, 0.6, 4.2), d=46, v=(0.103, 0.616, 0.781), fov=38, sh=0.15), dict(t=(2.4, 0.6, 4.1), d=41, v=(0.12, 0.60, 0.79), fov=38, sh=0.14),
         dict(t=(1.6, 1.2, 3.4), d=15, v=(0.50, 0.38, 0.78), fov=40, sh=-0.06)]
    c = {k: lerp(K[0][k], K[1][k], k1) for k in K[0]}; c = {k: lerp(c[k], K[2][k], k2) for k in c}
    v = c['v'] / np.linalg.norm(c['v']); e = c['t'] + v * float(c['d'])
    return e, c['t'], float(c['fov']), float(c['sh'])

class Scene:
    def __init__(s):
        t0 = time.time()
        s.gl = gl = gl3d.GL()
        xs, zs, Y, col, dm = build_terrain(); s.hm = HMap(xs, zs, Y)
        s.terrain = gl3d.grid_mesh(gl, xs, zs, Y, col)
        wx, wz, WY, wcol = build_water(dm, xs, zs); s.water = gl3d.grid_mesh(gl, wx, wz, WY, wcol)
        s.town = town_mesh(gl, s.hm); s.flora = flora_mesh(gl, s.hm, dm, xs, zs); s.lava = lava_path(s.hm); s.cloud = Cloud(s.hm)
        s.pomY = float(s.hm(np.array([POM[0]]), np.array([POM[1]]))[0])
        gl.shadow_pass([(s.terrain, None), (s.town, None), (s.flora, None)], (1.0, 0.5, 5.0), 22, SKY['sunDir'], depth=80)
        s.tops = ov.top_label("알고 보면 다른 사건")
        Wh, Yl = fxkit.WHITE, fxkit.YEL
        s.caps = ov.Captions([(T_FAST, T_MAP, [[("자동차보다 빠르게,", Wh)], [("도시를 ", Wh), ("통째로", Yl), (" 덮었어요", Wh)]]),
                              (T_MAP, T_TW, [[("용암은 ", Wh), ("폼페이까지", Yl)], [("오지도 않았어요", Wh)]])])
        s.setup_time = time.time() - t0

    def render(s, f, lt):
        gl = s.gl; t = T_FAST + lt
        e, g, fov, sh = cam_at(lt); gl.camera(e, g, fov=fov, near=0.05, far=200, shift=sh)
        hz = SKY['hor']
        gl.U.update(fogCol=lin((0x6E, 0x5E, 0x5C)), fogDen=0.016, fogFall=0.28, fogFar=(45.0, 85.0), fogBase=0.0, sunDir=SKY['sunDir'], sunCol=tuple(v * 1.55 for v in SKY['sunCol']),
                    skyCol=tuple(v * 0.55 for v in lin((0x6A, 0x74, 0x8C))), gndCol=lin((0x3A, 0x2E, 0x28)), time=t, rimAmt=0.06)
        pos, size, col, seed, F = s.cloud.frame(lt)
        kc = min(1.0, F / 1.0)
        B = s.cloud.A + (s.cloud.B - s.cloud.A) * min(1, F)
        gl.U.update(darkSeg=(float(s.cloud.A[0]), float(s.cloud.A[1]), float(B[0]), float(B[1])), darkPar=(3.4, 0.62 * kc, 0.92))
        gl.begin(SKY)
        gl.draw(s.terrain); gl.draw(s.town); gl.draw(s.flora); gl.draw_water(s.water, SKY['zen'], lin((0x5A, 0x50, 0x56)))
        kl = ease((lt - (T_MAP - T_FAST)) / 0.5)
        if kl > 0: gl.draw(s.lava_m(kl, t), emiMul=3.2, emiCol=(1.0, 0.45, 0.14))
        # 용암 앞쪽 불빛
        if kl > 0:
            n = max(2, int(len(s.lava) * kl)); fr = s.lava[n - 1]
            gl.particles([fr + [0, 0.15, 0]], [0.9 + 0.1 * math.sin(t * 9)], [[1.6, 0.6, 0.15, 0.55 * kl]], additive=True, soft=0.0)
        gl.particles(pos, size, col, seed, soft=0.3, litTop=(0.16, 0.07, 0.03), fogMul=0.25)
        # 폼페이 표시: 빛 기둥 + 붉은 점 (구름 위로 보이게)
        pul = 1 + 0.15 * math.sin(t * 5)
        P0 = np.array([POM[0], s.pomY + 0.05, POM[1]])
        gl.ctx.disable(gl3d.moderngl.DEPTH_TEST) if False else None
        gl.particles([P0 + [0, 0.4, 0]], [0.8 * pul], [[3.0, 0.35, 0.22, 0.95]], additive=True, soft=0.05)
        gl.particles([P0 + [0, 0.4, 0]], [1.6 * pul], [[1.2, 0.2, 0.12, 0.5]], additive=True, soft=0.0)
        gl.particles([P0 + [0, 0.6 + 0.9 * i, 0] for i in range(6)], [0.22] * 6, [[1.4, 0.4, 0.25, 0.35 - 0.05 * i] for i in range(6)], additive=True, soft=0.0)
        flash = 0.45 * (1 - lt / 0.22) if lt < 0.22 else 0.0
        rgb = gl.finish(frame=f, bloom=0.6, thresh=0.8, expo=0.95, vig=0.5, grain=0.04, flash=flash)
        # 2D 덮개
        L = ov.Layer()
        def ok(p): return p is not None and 60 < p[0] < 1020 and 360 < p[1] < 1120
        L.text("서기 79년, 폼페이를 덮은 것", 540, 290, 52, CREAM, outline=INK, ow=8)
        pv = gl.project((0.0, 3.35, 0.0))
        if ok(pv): L.text("베수비오", pv[0] + 30, pv[1] - 40, 44, CREAM, outline=INK, ow=7)
        pb = gl.project((-5.5, 0.0, 10.0))
        if ok(pb): L.text("나폴리 만", pb[0], pb[1], 40, CREAM, bold=False, a=0.85)
        kt = ease((lt - 0.6) / 0.4); pc = gl.project((3.2, 4.2, 4.6))
        if ok(pc): L.text("화산재 구름", pc[0], pc[1], 40, CREAM, outline=INK, ow=6, a=kt)
        pp = gl.project(tuple(P0))
        if ok(pp): L.text("폼페이", pp[0] + 30, pp[1] - 30, 52, GOLD, outline=INK, ow=8, anchor='l')
        if kl > 0:
            n = max(2, int(len(s.lava) * kl)); fe = s.lava[-1] + [0, 0.05, 0]; pe = gl.project(tuple(fe))
            if pe and kl > 0.6:
                kx = ease((kl - 0.6) / 0.4); X0, Y0 = pe[0], pe[1] + 20; r_ = 30 * kx
                L.line([(X0 - r_, Y0 - r_), (X0 + r_, Y0 + r_)], RED, 12, kx); L.line([(X0 + r_, Y0 - r_), (X0 - r_, Y0 + r_)], RED, 12, kx)
                L.text("용암은 여기까지", X0 - 50, Y0 + 15, 38, ORANGE, outline=INK, ow=6, anchor='r', a=kx)
        L.text("출처: Scientific American·National Geographic·History.com", 540, 1130, 24, CREAM, bold=False, a=0.55)
        L.paste(s.tops, (0, 0))
        ov.put_nex(L, t, 'point')
        s.caps.put(L, t)
        return ov.compose(rgb, L)

    def lava_m(s, kl, t):
        if hasattr(s, '_lm'): s._lm.vbo.release(); s._lm.ibo.release(); s._lm.vao.release(); s._lm.vao_d.release(); s._lm.vao_w.release()
        s._lm = lava_mesh(s.gl, s.lava, kl, t); return s._lm

if __name__ == '__main__':
    sc = Scene(); print('setup', round(sc.setup_time, 2), 's', flush=True)
    if sys.argv[1] == 'probe':
        out = sys.argv[2]
        for ts in sys.argv[3:]:
            lt = float(ts); t0 = time.time(); im = sc.render(int(lt * 30), lt); im.save(f'{out}/map_{ts}.png'); print(ts, round(time.time() - t0, 3), flush=True)
    else:
        f0 = 693; f1 = 864; w = ov.Writer(sys.argv[2]); t0 = time.time(); times = []
        for f in range(f0, f1):
            a = time.time(); lt = f / 30 - T_FAST; w.write(sc.render(f, lt)); times.append(time.time() - a)
        w.close(); tot = time.time() - t0
        print(f'frames {f1-f0} total {tot:.1f}s avg {np.mean(times):.3f}s/frame setup {sc.setup_time:.1f}s', flush=True)
