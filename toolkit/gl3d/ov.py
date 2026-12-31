"""2D 덮개(글자·넥스·자막). 페이퍼컷과 같은 규격(fxkit·up4)을 PIL로 옮긴 것.
3D 화면 위에 올라가는 모든 글자는 여기서 그린다.
"""
import math, sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
PAPERCUT = os.path.join(os.path.dirname(HERE), 'papercut')
sys.path.insert(0, PAPERCUT)
import fxkit, up4
W, H = 1080, 1920; FPS = 30
NAVY = (0x1E, 0x2A, 0x3A); CREAM = (0xF2, 0xEC, 0xE1); SAGE = (0x8F, 0xA3, 0x9A); AMBER = (0xE9, 0xA2, 0x3B); RED = (0xC8, 0x3A, 0x2A)
ORANGE = (0xE8, 0x6A, 0x2C); INK = (0x0E, 0x14, 0x1E); GOLD = (0xF0, 0xC0, 0x60); NEON = (0x7A, 0xE0, 0xFF); LITC = (0xFF, 0xD2, 0x7A)
FB = os.path.expanduser('~/.fonts/Pretendard-Bold.otf'); FR = os.path.expanduser('~/.fonts/Pretendard-Regular.otf')
_F = {}
def font(size, bold=True):
    k = (int(size), bold)
    if k not in _F: _F[k] = ImageFont.truetype(FB if bold else FR, int(size))
    return _F[k]
def ease(t): t = min(1, max(0, t)); return t * t * (3 - 2 * t)
def lin(rgb): return tuple((v / 255) ** 2.2 for v in rgb)
def C(rgb, a=1.0): return (rgb[0], rgb[1], rgb[2], int(255 * max(0, min(1, a))))

class Layer:
    def __init__(self): self.im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def text(self, s, X, Y, size, col, anchor='c', outline=None, ow=8, bold=True, a=1.0):
        if a <= 0.01: return
        L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        an = {'c': 'ms', 'l': 'ls', 'r': 'rs'}[anchor]
        kw = dict(font=font(size, bold), anchor=an, fill=C(col, 1))
        if outline is not None: kw.update(stroke_width=max(1, int(round(ow / 2))), stroke_fill=C(outline, 1))
        d.text((X, Y), s, **kw)
        if a < 1: L.putalpha(L.getchannel('A').point(lambda v: int(v * a)))
        self.im.alpha_composite(L)
    def line(self, pts, col, w, a=1.0):
        if a > 0.01: self.d.line(pts, fill=C(col, a), width=int(w), joint='curve')
    def paste(self, img, xy, a=1.0):
        if a < 1: img = img.copy(); img.putalpha(img.getchannel('A').point(lambda v: int(v * a)))
        self.im.alpha_composite(img, (int(xy[0]), int(xy[1])))

def top_label(s_txt, y=205, size=38):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L); f = font(size)
    w1 = f.getlength("● "); w2 = f.getlength(s_txt); X = (W - w1 - w2) / 2
    d.text((X, y), "● ", font=f, anchor='ls', fill=C(AMBER))
    d.text((X + w1, y), s_txt, font=f, anchor='ls', fill=C(CREAM, 0.92), stroke_width=4, stroke_fill=C(INK, 0.9))
    return L

NEXD = os.path.join(PAPERCUT, 'nex'); NEX = {}
def nex(e):
    if e not in NEX:
        im = Image.open(f'{NEXD}/nex_{e}.png').convert('RGBA'); w = int(im.width * fxkit.NEXH / im.height); NEX[e] = im.resize((w, fxkit.NEXH), Image.LANCZOS)
    return NEX[e]
def put_nex(lay, t, e, nk=1.0):
    """넥스 위치는 PIPELINE §0 규칙(fxkit.NX, NY = 40, 995) 그대로."""
    br = 1 + 0.02 * math.sin(2 * math.pi * t / 3); im = nex(e); h = max(1, int(round(fxkit.NEXH * br)))
    im2 = im.resize((im.width, h), Image.BILINEAR)
    lay.paste(im2, (fxkit.NX, fxkit.NY + fxkit.NEXH * (1 - br) + (1 - nk) * 30), nk)

class Captions:
    """자막: 흰 80 + 검은 테두리 10, 노랑 88, y=1250 (fxkit 규격).
    up4=True면 up4.caption_layer_kw로 노란 핵심어 1개만 0.3초 팝업(2027-01-01 10:13 회차부터 필수).
    caps: [(시작, 끝, 줄들)] 또는 (시작, 끝, 줄들, kw=(줄, 조각))."""
    def __init__(self, caps, up4_on=True):
        self.up4 = up4_on; self.L = []
        for c in caps:
            a, b, l = c[:3]; kw = c[3] if len(c) > 3 else None
            if up4_on: self.L.append((a, b, up4.caption_layer_kw(l, kw=kw)))
            else: self.L.append((a, b, fxkit.caption_layer(l)))
    def put(self, lay, t):
        for a, b, cap in self.L:
            if not (a <= t < b): continue
            k = 1.0 if a == 0 else ease((t - a) / 0.2); off = (1 - k) * 20
            if not self.up4:
                im, xy = cap; lay.paste(im, (xy[0], xy[1] + off), k); continue
            body, (x, y), kimg, (cx, cy) = cap
            lay.paste(body, (x, y + off), k)
            if kimg is not None:
                s = up4.kw_pop(t - a)
                kk = kimg if s == 1.0 else kimg.resize((max(1, int(kimg.width * s)), max(1, int(kimg.height * s))), Image.BICUBIC)
                lay.paste(kk, (cx - kk.width / 2, cy - kk.height / 2 + off), k)

def compose(rgb, lay):
    im = Image.fromarray(rgb).convert('RGBA'); im.alpha_composite(lay.im); return im.convert('RGB')

class Writer:
    def __init__(self, out, fps=FPS):
        self.p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                                   '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    def write(self, im): self.p.stdin.write(im.tobytes())
    def close(self): self.p.stdin.close(); self.p.wait()
