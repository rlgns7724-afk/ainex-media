"""에이넥스 2D 즉시 체감 4종 (2026-12-31 기훈님 승인, ops-bridge shared/requests/2026-12-31-claude-video-upgrade-ab-pilot.md).
병자호란 1호 다음 신규 편부터 모든 페이퍼컷 렌더러(fs.py)에서 쓴다. numpy + Pillow만 사용(새 설치 없음).
기존 fxkit.py는 그대로 두고 이 파일만 추가로 import 한다.

  1) 리듬 카메라   beat_cam(sc, t, st, en, idx)     : 1.5초마다 줌인·줌아웃·패닝 방향을 바꿔 정지 화면이 2초 이상 머물지 않게
  2) 1톤 색보정    film_grade(sc, mood) + air_haze(sc, t) : 편 전체 무드 1개로 색 통일 + 필름 톤 곡선 + 하이라이트 번짐 + 옅은 대기(비네트는 기존 그대로)
  3) 핵심어 팝업   caption_layer_kw(lines) / kw_pop(t_rel) : 자막 한 덩어리에 노란 핵심어 1개만 0.3초 동안 1.0→1.15→1.0
  4) 강조 효과음   ACCENTS 규칙(PIPELINE §0) + accent_plan(...) : 훅·핵심 전환·반전(·클라이맥스) 3~4곳만 크게, 나머지는 작게

render() 안 순서(굵은 것이 새로 들어감):
  장면 합성 -> reflection -> volumetric -> bloom
  -> **up4.air_haze(sc, t)** -> **up4.film_grade(sc, MOOD)** (fxkit.grade 대신)
  -> **up4.beat_cam(sc, t, st, en, idx)** -> from_np -> 전환 플래시 -> 상단 라벨 -> 넥스 -> 비네트·그레인
  -> 자막(맨 마지막, 핵심어는 **kw_pop** 크기로 따로 그림)
토론 A/B 변수(길이 36~42초, 첫 줄 1.5초 이하)와 대본·지도·사실은 이 파일과 무관하게 그대로 둔다.
"""
import math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 1080, 1920
CAP_BAND = (1140, 1460)
LUMW = np.array([0.299, 0.587, 0.114], np.float32)

# ---------------------------------------------------------------- 공용 도우미
def _capm(soft=160):
    y = np.arange(H, dtype=np.float32); c = (CAP_BAND[0] + CAP_BAND[1]) / 2
    return (1 - np.clip(1 - np.abs(y - c) / soft, 0, 1))[:, None]
CAPM = _capm()

def _down(a, q):
    h, w = a.shape[:2]; hq, wq = h // q, w // q
    return a[:hq * q, :wq * q].reshape(hq, q, wq, q, *a.shape[2:]).mean((1, 3))
def _up(a, size=(W, H)):
    if a.ndim == 2: return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize(size, Image.BILINEAR))
    return np.stack([_up(a[..., i], size) for i in range(a.shape[2])], -1)
def _box(a, r, ax):
    if r < 1: return a
    pad = [(0, 0)] * a.ndim; pad[ax] = (r + 1, r)
    c = np.cumsum(np.pad(a, pad, mode='edge'), axis=ax, dtype=np.float64)
    n = a.shape[ax]
    hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=ax); lo = np.take(c, np.arange(0, n), axis=ax)
    return ((hi - lo) / (2 * r + 1)).astype(np.float32)
def _blur(a, r):
    a = a.astype(np.float32); b = max(1, int(round(r * 0.58)))
    for _ in range(3): a = _box(_box(a, b, 0), b, 1)
    return a
def ease(u):
    u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)

# ---------------------------------------------------------------- 1) 리듬 카메라
BEAT = 1.5          # 초. 이 간격마다 움직임 방향이 바뀐다
CAM_Z = 0.045       # 최대 줌 4.5% (화면 가장자리 잘림 최소)
CAM_P = 36          # 최대 패닝 36px
# 박자마다 고르는 동작: (줌 변화, 가로 이동, 세로 이동)  — 순서대로 돌며 같은 동작이 연달아 나오지 않음
MOVES = [(+1, 0, 0), (0, +1, 0), (-1, 0, -0.4), (0, -1, 0), (+1, +0.5, 0.3), (0, 0, +1)]

def cam_state(t, st, en, idx=0):
    """장면(st~en) 안에서 t 시각의 (줌, dx, dy). 박자 경계에서도 끊기지 않게 이어진다(장면 시작은 1.0,0,0)."""
    z, dx, dy = 0.0, 0.0, 0.0
    tt = t - st; k = 0
    while tt > 0:
        seg = min(BEAT, tt); u = ease(seg / BEAT)
        mz, mx, my = MOVES[(idx * 2 + k) % len(MOVES)]
        nz = min(1.0, max(0.0, z + mz * 0.5)); nx = max(-1, min(1, dx + mx * 0.6)); ny = max(-1, min(1, dy + my * 0.6))
        if seg < BEAT:
            return 1 + CAM_Z * (z + (nz - z) * u), CAM_P * (dx + (nx - dx) * u), CAM_P * (dy + (ny - dy) * u)
        z, dx, dy = nz, nx, ny; tt -= BEAT; k += 1
    return 1 + CAM_Z * z, CAM_P * dx, CAM_P * dy

def beat_cam(sc, t, st, en, idx=0, on=True):
    """sc: float32 (H,W,3). 줌은 가운데(약간 위, 피사체 쪽) 기준. on=False면 그대로(숫자표 1컷 등 흔들면 안 되는 장면)."""
    if not on: return sc
    z, dx, dy = cam_state(t, st, en, idx)
    zz = max(z, 1 + 2 * max(abs(dx), abs(dy)) / W + 0.004)   # 패닝해도 빈 가장자리가 안 보이게 최소 줌 확보
    cx, cy = W / 2, H * 0.42
    # 출력 (u,v) -> 입력 ((u-cx)/zz + cx - dx/zz, ...)
    a, e = 1 / zz, 1 / zz
    c = cx - cx / zz - dx / zz; f = cy - cy / zz - dy / zz
    u8 = (np.clip(sc, 0, 1) * 255 + 0.5).astype(np.uint8)
    im = Image.fromarray(u8).transform((W, H), Image.AFFINE, (a, 0, c, 0, e, f), resample=Image.BILINEAR)
    return np.asarray(im, np.float32) / 255.0

# ---------------------------------------------------------------- 2) 1톤 색보정 + 대기
MOODS = {
    #           그림자 색           하이라이트 색        번짐 색            채도
    'night':  ((0.10, 0.16, 0.30), (1.00, 0.80, 0.52), (1.0, 0.52, 0.24), 1.06),  # 과학·밤·실내(기본)
    'warm':   ((0.22, 0.14, 0.10), (1.00, 0.86, 0.62), (1.0, 0.55, 0.25), 1.04),  # 역사·종이·노을
    'danger': ((0.30, 0.06, 0.06), (1.00, 0.70, 0.45), (1.0, 0.35, 0.18), 1.10),  # 위기·반전 장면만
    'cold':   ((0.06, 0.14, 0.22), (0.85, 0.95, 1.00), (0.6, 0.75, 1.0), 0.96),   # 바다·겨울·우주
}
_x = np.linspace(0, 1, 1024, dtype=np.float32)
_s = 1 / (1 + np.exp(-5.2 * (_x - 0.5))); _s0, _s1 = 1 / (1 + math.exp(2.6)), 1 / (1 + math.exp(-2.6))
CURVE = (0.04 + (0.55 * _x + 0.45 * (_s - _s0) / (_s1 - _s0)) * 0.95).astype(np.float32)   # 필름 톤 곡선(검정 살짝 들고, 밝은 곳 부드럽게)

_LUT = {}
def _lut(mood):
    """무드별 색 변환표(128x128x128, uint8). 톤 곡선·채도·그림자/하이라이트 색은 화소 위치와 무관하므로 미리 계산."""
    if mood not in _LUT:
        shc, hic, hac, sat = MOODS[mood]
        v = (np.arange(128, dtype=np.float32) + 0.5) / 128
        r, g, b = np.meshgrid(v, v, v, indexing='ij')
        x = np.stack([r, g, b], -1).reshape(-1, 3)
        y = np.interp(x, _x, CURVE).astype(np.float32)
        l3 = (y @ LUMW)[:, None]
        y = l3 + (y - l3) * sat
        ws = (np.clip(1 - l3 * 2.2, 0, 1) ** 1.5) * 0.32; wh = np.clip((l3 - 0.55) * 2.2, 0, 1) * 0.22
        y = y + (np.asarray(shc, np.float32) - y) * ws
        y = y * (1 + wh * (np.asarray(hic, np.float32) - 1))
        _LUT[mood] = (np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)
    return _LUT[mood]

def film_grade(sc, mood='night', halation=0.5):
    """fxkit.grade() 대신. 편마다 무드 1개를 정해 모든 장면에 같은 값을 쓴다(위기 장면만 'danger' 허용).
    톤 곡선(검정 살짝 들고 밝은 곳 부드럽게) + 채도 + 그림자/하이라이트 색 + 하이라이트 번짐(할레이션).
    아주 밝은 종이·화면이 주인공인 장면(효과 끄는 장면)은 halation=0."""
    hac = MOODS[mood][2]
    q7 = sc * 127.99; np.clip(q7, 0, 127, out=q7); q7 = q7.astype(np.int32)
    flat = (q7[..., 0] << 14) | (q7[..., 1] << 7) | q7[..., 2]
    y = _lut(mood)[flat].astype(np.float32); y *= 1 / 255
    if halation > 0:
        q = np.clip(sc[2::4, 2::4], 0, 1); lq = q @ LUMW
        br = np.clip((lq - 0.50) / 0.40, 0, 1)
        hb = (_blur(br, 5) * 0.6 + _blur(br, 14) * 0.9) * (1 - 0.85 * lq)   # 밝은 면 자체는 덜, 주변 번짐 위주
        hl = _up(np.clip(hb * halation, 0, 1))[..., None] * CAPM[..., None]
        y += (1 - y) * (hl * np.asarray(hac, np.float32))                  # 스크린 합성
    return y

_NZ = {}
def _fog(t, speed=18.0, seed=11):
    hq, wq = H // 8, W // 8
    if seed not in _NZ:
        r = np.random.default_rng(seed)
        _NZ[seed] = (_up(r.random((9, 6)).astype(np.float32), (wq * 2, hq)), _up(r.random((20, 12)).astype(np.float32), (wq * 2, hq)))
    a, b = _NZ[seed]
    o1 = int(t * speed / 8) % wq; o2 = int(t * speed * 1.7 / 8) % wq
    return np.clip((0.65 * a[:, o1:o1 + wq] + 0.35 * b[:, o2:o2 + wq] - 0.25) / 0.6, 0, 1)

def air_haze(sc, t, depth=None, amt=0.35):
    """옅은 대기: 먼 배경(어둡고 채도 낮은 곳, 또는 depth 0~1)에 공기색을 섞고 안개를 천천히 흘린다. 자막 줄 제외."""
    if amt <= 0: return sc
    q = np.clip(sc[4::8, 4::8], 0, 1)
    if depth is None:
        dq = np.clip(1 - (q @ LUMW) * 2.4, 0, 1) * np.clip(1 - (q.max(-1) - q.min(-1)) * 2.0, 0.2, 1); dq = _blur(dq, 3)
    else:
        dq = _down(depth.astype(np.float32), 8)
    top = q[: q.shape[0] // 4].reshape(-1, 3).mean(0)
    color = np.clip(top * 0.5 + np.array([0.42, 0.50, 0.66], np.float32) * 0.5, 0, 1)
    yy = np.linspace(0, 1, q.shape[0], dtype=np.float32)[:, None]
    prof = 0.55 + 0.45 * np.clip((yy - 0.72) / 0.2, 0, 1) + 0.25 * np.clip((0.25 - yy) / 0.25, 0, 1)
    wf = _up(np.clip(dq * (0.45 + 0.55 * _fog(t)) * prof, 0, 1))[..., None] * (CAPM[..., None] * amt)
    return sc + (color - sc) * wf

# ---------------------------------------------------------------- 3) 핵심어 팝업 자막
WHITE = (255, 255, 255, 255); YEL = (255, 230, 0, 255)
FONT = '/root/.fonts/Pretendard-ExtraBold.otf'
POP = 0.30; POP_S = 0.15; POP_DELAY = 0.12

def kw_pop(t_rel):
    """자막 등장 후 경과(초) -> 핵심어 배율. 0.12초 뒤 0.3초 동안 1.0 -> 1.15 -> 1.0, 그 뒤 1.0."""
    u = (t_rel - POP_DELAY) / POP
    if u <= 0 or u >= 1: return 1.0
    return 1.0 + POP_S * math.sin(math.pi * u) * (1 - 0.35 * u)

def _shadowed(L):
    a2 = Image.new('L', L.size, 0); a2.paste(L.getchannel('A'), (0, 5))
    sh = Image.new('RGBA', L.size, (0, 0, 0, 0)); sh.putalpha(a2.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * 0.45)))
    return Image.alpha_composite(sh, L)

def caption_layer_kw(lines, kw=None, y0=1250, size=80, ksize=88, lh=1.22, stroke=10, font=FONT, maxw=940):
    """fxkit.caption_layer와 같은 모양(흰 80px + 검은 테두리 10px, 노랑 88px, y=1250)인데
    핵심어 1개(kw=(줄번호, 조각번호), 없으면 첫 노란 조각)를 따로 떼어 준다.
    반환: (본문 RGBA, (x,y), 핵심어 RGBA 또는 None, 핵심어 중심 (cx,cy))
    그리는 법: 본문을 (x,y)에 그리고, 핵심어를 kw_pop(t-자막시작) 배율로 중심 (cx,cy) 기준 확대해 그린다."""
    if kw is None:
        kw = next(((li, si) for li, segs in enumerate(lines) for si, (_, cl) in enumerate(segs) if cl == YEL), None)
    sc = 1.0
    while True:
        f = ImageFont.truetype(font, int(size * sc)); fk = ImageFont.truetype(font, int(ksize * sc))
        widths = [sum((fk if cl == YEL else f).getlength(t) for t, cl in segs) + 2 * stroke for segs in lines]
        if max(widths) <= maxw or sc < 0.6: break
        sc *= 0.95
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    K = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dk = ImageDraw.Draw(K)
    sw = int(stroke * sc + 0.5)
    for li, segs in enumerate(lines):
        x = (W - widths[li] + 2 * stroke) / 2; yb = y0 + li * size * sc * lh
        for si, (t, cl) in enumerate(segs):
            ff = fk if cl == YEL else f
            (dk if (li, si) == kw else d).text((x, yb), t, font=ff, fill=cl, anchor='ls', stroke_width=sw, stroke_fill=(0, 0, 0, 255))
            x += ff.getlength(t)
    body = _shadowed(L); bb = body.getbbox()
    if kw is None or K.getbbox() is None:
        return body.crop(bb), bb[:2], None, (0, 0)
    kimg = _shadowed(K); kb = kimg.getbbox()
    return body.crop(bb), bb[:2], kimg.crop(kb), ((kb[0] + kb[2]) / 2, (kb[1] + kb[3]) / 2)

def put_caption_kw(img_rgb, cap, t_rel, k=1.0, rise=20):
    """PIL로 합성하는 렌더러용(카이로 렌더러는 같은 값을 cairo scale로 쓰면 됨). img_rgb: uint8 (H,W,3)."""
    body, (x, y), kimg, (cx, cy) = cap
    im = Image.fromarray(img_rgb).convert('RGBA'); off = int((1 - k) * rise)
    if k < 1: body = body.copy(); body.putalpha(body.getchannel('A').point(lambda v: int(v * k)))
    im.alpha_composite(body, (x, y + off))
    if kimg is not None:
        s = kw_pop(t_rel); kk = kimg if s == 1.0 else kimg.resize((max(1, int(kimg.width * s)), max(1, int(kimg.height * s))), Image.BICUBIC)
        if k < 1: kk = kk.copy(); kk.putalpha(kk.getchannel('A').point(lambda v: int(v * k)))
        im.alpha_composite(kk, (int(cx - kk.width / 2), int(cy - kk.height / 2) + off))
    return np.asarray(im.convert('RGB'))

def cairo_caption_kw(x, body_surf, bxy, kw_surf, kc, kw_size, t_rel, k=1.0, rise=20):
    """카이로 렌더러(fs.py)용. caption_layer_kw 결과를 pil2surf로 바꾼 뒤 자막 자리에서 호출.
    body_surf=pil2surf(본문), bxy=본문 (x,y), kw_surf=pil2surf(핵심어) 또는 None, kc=핵심어 중심, kw_size=(핵심어 폭, 높이)."""
    off = (1 - k) * rise
    x.save(); x.translate(bxy[0], bxy[1] + off); x.set_source_surface(body_surf, 0, 0); x.paint_with_alpha(k); x.restore()
    if kw_surf is not None:
        s = kw_pop(t_rel)
        x.save(); x.translate(kc[0], kc[1] + off); x.scale(s, s); x.translate(-kw_size[0] / 2, -kw_size[1] / 2)
        x.set_source_surface(kw_surf, 0, 0); x.paint_with_alpha(k); x.restore()

# ---------------------------------------------------------------- 4) 강조 효과음 3~4곳
ACCENT_DB = -10      # 강조 3~4곳
SMALL_DB_MAX = -22   # 나머지 작은 소리(전환 휙·톡)는 이보다 작게
def accent_plan(t_hook=0.0, t_turn=None, t_twist=None, t_climax=None):
    """강조 효과음 시각표. sfx.py에서 put(소리, 시각, ACCENT_DB)로 쓰고, 다른 소리는 SMALL_DB_MAX 이하로.
    훅(0~1초 안)·핵심 전환('그런데 말이죠' 등)·반전은 필수, 클라이맥스는 선택(총 3~4곳)."""
    pts = [('hook', t_hook, 'thump+whoosh'), ('turn', t_turn, 'thump+whoosh'), ('twist', t_twist, 'thump+ping')]
    if t_climax is not None: pts.append(('climax', t_climax, 'thump+pop'))
    assert all(p[1] is not None for p in pts[:3]), '훅·핵심 전환·반전 시각은 꼭 넣는다'
    assert 0 <= t_hook <= 1.0, '훅 강조음은 0~1초 안'
    return pts
