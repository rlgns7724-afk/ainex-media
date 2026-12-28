"""에이넥스 페이퍼컷 공용 효과·자막 키트 (2026-12-28 기훈님 승인 기준).
기준 문서: ainex-ops-bridge results/2026-12-28-ainex-fx-caption-standard.md
전체 예시: fx/pisa_fx2_example.py (피사의 사탑 8초, 장면별 기법)

장면마다 필요한 기법만 켠다:
  훅·분위기 첫 장면        -> volumetric(빛줄기·안개) + bloom(해·빛)
  반전·부정 한 마디        -> 효과 끄고 주인공만
  시간 흐름·규모·많아짐    -> 대량 배치(장면 코드에서 줄마다 솟아오르게) + bloom(창문)
  땅·물·바닥이 원인        -> reflection(젖은 바닥)
  모든 장면               -> 주인공 질감(texture) + grade(색보정)
순서: 장면 합성 -> reflection -> volumetric -> bloom -> grade -> 카메라 -> 넥스 -> 비네트·그레인 -> 자막(맨 위).
모든 배열은 float32 RGB 0~1, 1080x1920.
"""
import math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 1080, 1920
CAP_Y = 1250                      # 자막 첫 줄 기준선
CAP_BAND = (1140, 1460)           # 빛줄기·안개·발광이 닿으면 안 되는 자막 줄
NX, NY, NEXH = 40, 995, 170       # 넥스 위치(아래 끝 1165, 유튜브 정보창·버튼 피함)
WHITE = (255, 255, 255, 255); YEL = (255, 230, 0, 255)
FONT = '/root/.fonts/Pretendard-ExtraBold.otf'
LUMW = np.array([0.299, 0.587, 0.114], np.float32)

def cap_mask(soft=160):
    """자막 줄에서 0, 멀어질수록 1 (H,1). 빛·안개·발광에 곱한다."""
    y = np.arange(H, dtype=np.float32); c = (CAP_BAND[0] + CAP_BAND[1]) / 2
    return (1 - np.clip(1 - np.abs(y - c) / soft, 0, 1))[:, None]

def caption_layer(lines, y0=CAP_Y, size=80, ksize=88, lh=1.22, stroke=10, font=FONT, maxw=940):
    """lines = [[(글자, WHITE|YEL), ...], ...]  흰 글씨 80px + 검은 테두리 10px, 핵심어만 노랑 88px, 박스 없음.
    한 줄이 maxw(940px)를 넘으면 글자를 줄인다. 반환: (RGBA 이미지, (x,y))"""
    sc = 1.0
    while True:
        f = ImageFont.truetype(font, int(size * sc)); fk = ImageFont.truetype(font, int(ksize * sc))
        widths = [sum((fk if cl == YEL else f).getlength(t) for t, cl in segs) + 2 * stroke for segs in lines]
        if max(widths) <= maxw or sc < 0.6: break
        sc *= 0.95
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for li, segs in enumerate(lines):
        x = (W - widths[li] + 2 * stroke) / 2; yb = y0 + li * size * sc * lh
        for t, cl in segs:
            ff = fk if cl == YEL else f
            d.text((x, yb), t, font=ff, fill=cl, anchor='ls', stroke_width=int(stroke * sc + 0.5), stroke_fill=(0, 0, 0, 255))
            x += ff.getlength(t)
    a2 = Image.new('L', (W, H), 0); a2.paste(L.getchannel('A'), (0, 5))
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.putalpha(a2.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * 0.45)))
    out = Image.alpha_composite(sh, L); bb = out.getbbox(); return out.crop(bb), bb[:2]

def put_caption(img_rgb, cap, k=1.0, rise=20):
    """비네트·그레인까지 끝난 프레임(uint8 RGB) 위에 자막을 맨 마지막으로 얹는다. k: 0~1 등장."""
    im = Image.fromarray(img_rgb).convert('RGBA'); c, (x, y) = cap
    if k < 1: c = c.copy(); c.putalpha(c.getchannel('A').point(lambda v: int(v * k)))
    im.alpha_composite(c, (x, int(y + (1 - k) * rise))); return np.asarray(im.convert('RGB'))

def _radial(src, cx, cy, n=40):
    im = Image.fromarray(src.astype(np.float32), 'F'); h, w = src.shape; acc = np.zeros_like(src); wt = 0
    for i in range(n):
        s = 1 - i * 0.016; ww = 0.975 ** i
        acc += ww * np.asarray(im.transform((w, h), Image.AFFINE, (s, 0, cx * (1 - s), 0, s, cy * (1 - s)), Image.BILINEAR)); wt += ww
    return acc / wt

def volumetric(sc, occ, sun, w=1.0, t=0.0, color=(255, 226, 170), Q=4):
    """빛줄기·안개(훅·분위기 장면만). occ: 빛을 가리는 물체 알파(H,W). sun: (x,y). 1/4 해상도로 계산, 자막 줄 제외."""
    if w <= 0: return sc
    qh, qw = H // Q, W // Q
    occq = occ[:qh * Q, :qw * Q].reshape(qh, Q, qw, Q).mean((1, 3))
    yy, xx = np.mgrid[0:qh, 0:qw].astype(np.float32) * Q
    glow = np.exp(-((xx - sun[0]) ** 2 + (yy - sun[1]) ** 2) / (2 * 75 ** 2)) + 0.25 * np.exp(-((xx - sun[0]) ** 2 + (yy - sun[1]) ** 2) / (2 * 260 ** 2))
    rays = _radial(glow * (1 - occq), sun[0] / Q, sun[1] / Q) * 3.4 * (0.92 + 0.08 * math.sin(t * 1.3)) * w
    R = np.asarray(Image.fromarray(rays.astype(np.float32), 'F').resize((W, H), Image.BILINEAR))[..., None]
    R = np.clip(R, 0, 1) * cap_mask()[..., None] * (np.array(color, np.float32) / 255)
    return 1 - (1 - sc) * (1 - R * 0.85 * (1 - 0.75 * occ[..., None]))

def bloom(sc, emissive=None, w=1.0, thresh=0.88, Q=4):
    """발광 번짐. emissive: 직접 빛나는 부분 RGB(H,W,3)(창문·지도 선·핵심 숫자). None이면 밝은 부분(해)만."""
    if w <= 0: return sc
    br = np.clip(((sc @ LUMW) - thresh) / (1 - thresh), 0, 1)[..., None] * sc * w
    if emissive is not None: br = br + emissive * w
    qh, qw = H // Q, W // Q
    bq = Image.fromarray((np.clip(br[:qh * Q, :qw * Q].reshape(qh, Q, qw, Q, 3).mean((1, 3)), 0, 1) * 255).astype(np.uint8))
    b = np.asarray(bq.filter(ImageFilter.GaussianBlur(4)), np.float32) * 0.55 + np.asarray(bq.filter(ImageFilter.GaussianBlur(14)), np.float32) * 0.9
    bl = np.asarray(Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), np.float32) / 255 * 0.9
    bl = bl * cap_mask()[..., None]
    return 1 - (1 - sc) * (1 - np.clip(bl, 0, 1))

def reflection(sc, horizon, w=1.0, t=0.0, amp=3.0, base=(150, 158, 150)):
    """바닥·수면 반사(땅·물이 원인인 장면만). horizon 위 장면을 뒤집어 아래에 비춘다. 자막 줄 뒤는 25%만."""
    if w <= 0: return sc
    out = sc.copy(); n = H - horizon; src_y = np.clip(horizon - 1 - np.arange(n), 0, horizon - 1)
    yw = np.arange(n, dtype=np.float32); shf = amp * np.sin(yw * 0.05 + t * 2.0) + 0.35 * amp * np.sin(yw * 0.21 - t * 2.7)
    xi = np.clip((np.arange(W)[None, :] + shf[:, None]).astype(np.int32), 0, W - 1)
    fres = np.clip(0.55 - yw / n * 0.4, 0.12, 0.55)[:, None, None]
    water = fres * sc[src_y[:, None], xi] + (1 - fres) * (np.array(base, np.float32) / 255)
    band = cap_mask()[horizon:, :, None]; ww = w * (0.25 + 0.75 * band)
    out[horizon:] = sc[horizon:] * (1 - ww) + water * ww; return out

def texture(alpha_rgb_shape, seed=0, amt=0.10):
    """주인공 질감(종이 결·벽돌 얼룩)용 저주파 노이즈 배율 (H,W,1). 주인공 레이어 RGB에 곱한다: rgb*(1+tex)."""
    h, w = alpha_rgb_shape[:2]; r = np.random.default_rng(seed); acc = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(5):
        gh, gw = max(2, h >> (5 - o)), max(2, w >> (5 - o))
        acc += np.asarray(Image.fromarray(r.normal(0, 1, (gh, gw)).astype(np.float32), 'F').resize((w, h), Image.BICUBIC)) * amp; tot += amp; amp *= 0.55
    acc /= tot; return (acc / (np.abs(acc).max() + 1e-6) * amt)[..., None]

def grade(sc):
    """모든 장면 공통 색보정(채도 +14%, 대비 +7%, 어두운 곳 푸른기·밝은 곳 따뜻하게)."""
    lum = (sc @ LUMW)[..., None]; sc = lum + (sc - lum) * 1.14; sc = 0.5 + (sc - 0.5) * 1.07
    return sc + (1 - lum) ** 2 * np.array([-0.03, 0.006, 0.04], np.float32) + lum ** 2 * np.array([0.03, 0.008, -0.035], np.float32)
