"""에이넥스 3D 편 공통 틀 (moderngl + EGL, GPU 없이 CPU로 그림).
편마다 새로 쓰는 것은 `<slug>3d.py` 하나: `class Ep(ep3d.Base)`에 build()(모형 만들기)와 sc_<장면>() 함수들, 그리고 아래 값들.

  END, SCENES=[(시작초, '장면이름'), ...], CAPS=[(시작, 끝, 줄들[, kw])], TOP, SUB=(글, 끝초) 또는 None,
  MOOD('night'|'warm'|'cold'), NEX={'장면': 'idle'|'shock'|'think'|'point'|'off'}, DANGER={'장면'}(film_grade 'danger'), FLAT={'장면'}(beat_cam·haze 끔)

장면 함수: sc_<이름>(s, lt, t, dur, L) -> dict(bloom=.., thresh=.., vig=..)  (lt=장면 안 시간, L=2D 덮개 Layer)
  안에서 s.bg(위, 아래) -> s.light(...) -> s.look(눈, 시선) 순서로 부른 뒤 s.gl.draw(...)로 그린다.

실행 (편 파일 경로를 첫 인자로):
  python3 ep3d.py <slug>3d.py probe <폴더> 0.5 3.2 ...          정지컷
  python3 ep3d.py <slug>3d.py seg <폴더> <작업자번호> <작업자수>     120프레임 조각 렌더(있는 조각은 건너뜀, timeout 540 안에서 반복)
  python3 ep3d.py <slug>3d.py join <폴더> <mix.wav> <out.mp4>       조각 합치기 + 소리 입히기
  python3 ep3d.py <slug>3d.py bench <폴더>                         프레임당 시간 측정(장면마다 3장)
"""
import sys, os, time, math, glob, subprocess, importlib.util, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import gl3d, ov, up4
from gl3d import trs, merge, box_geo, lathe, icosphere, vnoise3
from ov import ease, lin

SEG = 120

def G(v, a=1.0): return tuple(x * a for x in lin(v))
def B(cx, cy, cz, sx, sy, sz, col, emi=0.0): return box_geo(cx, cy - sy / 2, cz, sx, sy, sz, col, (emi, -1, 0))   # 가운데 기준 상자
def sphere_geo(c, r, col, sub=2, emi=0.0):
    v, f = icosphere(sub); return v * np.asarray(r, float) + np.asarray(c, float), np.tile(col, (len(v), 1)), np.tile((emi, -1, 0), (len(v), 1)), f
def mesh(gl, parts): return gl3d.Mesh(gl, *merge(parts))

class Base:
    END = 40.0; FPS = 30; SCENES = []; CAPS = []; TOP = "알고 보면 다른 과학"; SUB = None
    MOOD = 'night'; NEX = {}; DANGER = set(); FLAT = set(); UP4 = True

    def __init__(s):
        t0 = time.time(); s.gl = gl3d.GL(); s.N = int(round(s.END * s.FPS))
        s.build()
        s.tops = ov.top_label(s.TOP); s.sub = ov.top_label(s.SUB[0], 265, 34) if s.SUB else None
        s.caps = ov.Captions(s.CAPS, s.UP4)
        names = [n for _, n in s.SCENES]; starts = [a for a, _ in s.SCENES]
        s._sc = [(a, b, n, getattr(s, 'sc_' + n)) for a, b, n in zip(starts, starts[1:] + [s.END + 1], names)]
        s.setup = time.time() - t0

    def build(s): pass

    # ----- 카메라·조명 (bg -> light -> look 순서) -----
    def bg(s, top, bot, mid=None):
        mid = mid or tuple((np.array(top) + np.array(bot)) / 2); s._bg = (top, bot, mid)
    def light(s, sun=(0.4, 0.7, 0.6), sunc=(1, 0.9, 0.8), si=1.6, sky=(0.3, 0.3, 0.4), gnd=(0.1, 0.08, 0.1), fog=(0, 0, 0), den=0.0, shadow=False):
        d = np.array(sun, float); d /= np.linalg.norm(d)
        s.gl.U.update(sunDir=tuple(d), sunCol=tuple(np.array(sunc) * si), skyCol=sky, gndCol=gnd, fogCol=fog, fogDen=den, fogFall=0.0, fogFar=(0.0, 0.0), rimAmt=0.25, darkPar=(1, 0, 0.8))
        s.gl.use_shadow = 1.0 if shadow else 0.0
    def look(s, eye, tgt, fov=40, shift=0.0, dolly=0.0):
        e = np.array(eye, float); g = np.array(tgt, float); e = g + (e - g) * (1 - dolly)
        s.gl.camera(e, g, fov=fov, near=0.05, far=200, shift=shift)
        top, bot, mid = s._bg
        s.gl.begin(dict(zen=G(top), hor=G(mid), below=G(bot), sunDir=(0, 1, 0), sunCol=(0, 0, 0), sunGlow=0.0))
    def at(s, px, py, d):
        """화면 픽셀 (px, py)에 보이는, 카메라에서 d만큼 떨어진 3D 점. 2D 원본과 같은 자리에 물체를 둘 때 쓴다(look 다음에)."""
        iv = np.linalg.inv(s.gl.VP); x = px / 540 - 1; y = 1 - py / 960
        a = iv @ [x, y, -1, 1]; c = iv @ [x, y, 1, 1]; a = a[:3] / a[3]; c = c[:3] / c[3]
        r = (c - a) / np.linalg.norm(c - a); return s.gl.eye + r * d
    def P(s, p): return s.gl.project(p)   # 3D 점 -> 화면 픽셀 (화면 밖이면 None)

    # ----- 빛 입자 -----
    def glow(s, p, size, col, a): s.gl.particles([p], [size], [list(col) + [a]], additive=True, soft=0.0)
    def dots(s, pos, size, col, a, additive=True, soft=0.0):
        pos = np.asarray(pos, float); n = len(pos); a = np.broadcast_to(np.asarray(a, float), (n,))
        s.gl.particles(pos, np.broadcast_to(np.asarray(size, float), (n,)), np.hstack([np.tile(col, (n, 1)), a[:, None]]), additive=additive, soft=soft)

    # ----- 한 프레임 -----
    def nex_of(s, name, t):
        return s.NEX.get(name, 'idle')
    def render(s, f, t):
        L = ov.Layer(); s.gl.U.update(tint=(1, 1, 1), emiMul=1.0, alpha=1.0); s.gl.lit = [0.0] * 8
        for i, (a, b, name, fn) in enumerate(s._sc):
            if a <= t < b: idx, st, en = i, a, min(b, s.END); post = fn(t - a, t, en - a, L) or {}; break
        flash = 0.45 * (1 - (t - st) / 0.22) if idx > 0 and t - st < 0.22 else 0.0
        neutral = dict(sat=1.0, lift=(0, 0, 0), gain=(0, 0, 0)) if s.UP4 else {}
        rgb = s.gl.finish(frame=f, bloom=post.get('bloom', 0.5), thresh=post.get('thresh', 0.8), expo=post.get('expo', 1.0),
                          vig=post.get('vig', 0.5), grain=0.04, flash=flash, **neutral)
        img = np.asarray(ov.compose(rgb, L), np.float32) / 255.0          # 장면 글자는 카메라와 같이 움직이게 먼저 합친다
        if s.UP4:
            flat = name in s.FLAT
            if not flat: img = up4.air_haze(img, t)
            img = up4.film_grade(img, 'danger' if name in s.DANGER else s.MOOD, halation=0 if flat else 0.5)
            img = up4.beat_cam(img, t, st, en, idx, on=not flat)
        img = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)
        T = ov.Layer(); T.paste(s.tops, (0, 0))
        if s.sub and t < s.SUB[1]: T.paste(s.sub, (0, 0), 0.9)
        e = s.nex_of(name, t)
        if e != 'off': ov.put_nex(T, t, e, ease((t - 0.3) / 0.35))
        s.caps.put(T, t)
        return ov.compose(img, T)

# ---------------------------------------------------------------- 실행
def load(path):
    spec = importlib.util.spec_from_file_location('ep', os.path.abspath(path)); m = importlib.util.module_from_spec(spec)
    sys.path.insert(0, os.path.dirname(os.path.abspath(path))); spec.loader.exec_module(m); return m.Ep

def main(argv):
    Ep = load(argv[1]); cmd = argv[2]
    if cmd == 'join':
        d, mix, out = argv[3], argv[4], argv[5]; ep_n = int(round(Ep.END * Ep.FPS)); nseg = (ep_n + SEG - 1) // SEG
        segs = [f'{d}/s{i:03d}.mp4' for i in range(nseg)]; miss = [p for p in segs if not os.path.exists(p)]
        if miss: print('MISSING', len(miss), miss[:3]); return 1
        with open(f'{d}/list.txt', 'w') as fh: fh.writelines(f"file '{os.path.abspath(p)}'\n" for p in segs)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{d}/list.txt', '-i', mix, '-map', '0:v', '-map', '1:a',
                        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f'{Ep.END:.3f}', out], check=True)
        print('JOINED', out); return 0
    ep = Ep(); print('setup', round(ep.setup, 2), 's', flush=True); d = argv[3]; os.makedirs(d, exist_ok=True)
    if cmd == 'probe':
        for ts in argv[4:]:
            t = float(ts); a = time.time(); ep.render(int(t * ep.FPS), t).save(f'{d}/p_{ts}.png'); print(ts, round(time.time() - a, 3), flush=True)
    elif cmd == 'bench':
        T = []
        for a, b, name, _ in ep._sc:
            for k in (0.2, 0.5, 0.8):
                t = a + (min(b, ep.END) - a) * k; a0 = time.time(); ep.render(int(t * ep.FPS), t); T.append(time.time() - a0)
        print(f'BENCH avg {np.mean(T):.3f}s/frame max {np.max(T):.3f}s  -> {ep.N} frames ~ {np.mean(T) * ep.N / 60:.1f} min (1 worker)', flush=True)
    elif cmd == 'seg':
        wi, wn = int(argv[4]), int(argv[5]); nseg = (ep.N + SEG - 1) // SEG
        for i in range(wi, nseg, wn):
            out = f'{d}/s{i:03d}.mp4'
            if os.path.exists(out): continue
            tmp = f'{d}/.s{i:03d}.tmp.mp4'; a0 = time.time(); w = ov.Writer(tmp)
            for f in range(i * SEG, min((i + 1) * SEG, ep.N)): w.write(ep.render(f, f / ep.FPS))
            w.close(); os.replace(tmp, out); print(f'SEG {i} {time.time() - a0:.1f}s', flush=True)
        print('WORKER DONE', wi, flush=True)
    return 0

if __name__ == '__main__':
    sys.exit(main(sys.argv))
