import json, numpy as np, wave
from scipy.signal import butter, sosfilt
SR = 48000
TL = json.load(open("timeline.json")); S = {s["name"]: s for s in TL["scenes"]}; C = TL["cues"]; T = TL["TOTAL"]
N = int(T * SR); out = np.zeros(N); rng = np.random.default_rng(7)
NARR = 10 ** (-20 / 20)
def db(x): return NARR * 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.1):
    e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, f): return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)
def hp(x, f): return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x)
def norm(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
def put(x, t0, lvl):
    i = int(t0 * SR)
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = norm(x) * db(lvl); j = min(N, i + len(x)); out[i:j] += x[:j - i]
def sweep(d, f0, f1, kind="sin"):
    ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, int(d * SR))) / SR
    return np.sin(ph) if kind == "sin" else (np.sign(np.sin(ph)) if kind == "sq" else 2 * ((ph / (2 * np.pi)) % 1) - 1)
def whoosh(d=.45, up=True):
    n = int(d * SR); x = rng.standard_normal(n); f = np.linspace(300, 3200, n) if up else np.linspace(3200, 300, n); y = np.zeros(n)
    for k in range(0, n, 2400): y[k:k + 2400] = bp(x[k:k + 2400], max(80, f[k] * .6), min(20000, f[k] * 1.6))
    return y * np.sin(np.linspace(0, np.pi, n)) ** 1.5
def thump(d=.5, f0=110, f1=38): t = tt(d); return sweep(d, f0, f1) * np.exp(-t * 7)
def ping(f=1800, d=.5, decay=9): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * decay)
def pop(): t = tt(.12); return sweep(.12, 300, 900) * np.exp(-t * 35)
def tick(): x = rng.standard_normal(int(.015 * SR)); return hp(x, 2500) * np.exp(-tt(.015) * 300)
def buzzer(d=.28): t = tt(d); return lp(sweep(d, 140, 120, "sq"), 1500) * env(len(t), .005, .05)
def boom(): t = tt(1.2); return lp(rng.standard_normal(len(t)), 220) * np.exp(-t * 4) + .6 * sweep(1.2, 70, 30) * np.exp(-t * 5)
def hum(d, f=55, cut=300): t = tt(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2 * t) + .4 * lp(rng.standard_normal(len(t)), cut)) * env(len(t), .3, .3)
def mx(*a):
    n = max(len(v) for v in a); o = np.zeros(n)
    for v in a: o[:len(v)] += v
    return o
def creak(d): n = int(d * SR); return bp(sweep(d, 180, 120, "saw"), 150, 900) * env(n, .05, .2)
def snap(): return mx(hp(rng.standard_normal(int(.08 * SR)), 2000) * np.exp(-tt(.08) * 60), .6 * thump(.2, 300, 120))
def crash(): return mx(thump(.6, 90, 40), .6 * lp(rng.standard_normal(int(.8 * SR)), 1500) * np.exp(-tt(.8) * 6))
def clack(): return mx(ping(1800, .12, 40), .5 * thump(.12, 600, 300))
def roarn(d, hi=400): n = int(d * SR); return lp(rng.standard_normal(n), hi) * env(n, .2, .4)
def drip(): return mx(ping(1400, .15, 30), .4 * ping(900, .1, 40))
def flushn(d): n = int(d * SR); return bp(rng.standard_normal(n), 300, 2500) * env(n, .05, d * .6)
def gurgle(d):
    n = int(d * SR); y = bp(rng.standard_normal(n), 150, 700) * (0.6 + .4 * np.sin(np.linspace(0, d * 40, n))); return y * env(n, .1, .4)
def steps(d):
    y = np.zeros(int(d * SR))
    for k in range(int(d * 3)):
        s = thump(.12, 160, 90); i = int(k / 3 * SR); y[i:i + len(s)] += s[:len(y) - i]
    return y

def chime(): return mx(ping(1319, .6, 5), ping(1760, .6, 5))
def ratchet(d): t = tt(d); return (np.sin(2*np.pi*14*t) > .6) * rng.normal(0, .5, len(t)) * np.exp(-((t % (1/14)) * 60))

def roarn(d, f=300): n = int(d * SR); return lp(rng.standard_normal(n), f) * env(n, .3, .6)
def murmur(d): n = int(d * SR); return bp(rng.standard_normal(n), 300, 1200) * (.6 + .4 * np.sin(2 * np.pi * 1.3 * tt(d)))
def groan(d): t = tt(d); return np.sin(2 * np.pi * (70 + 25 * np.sin(2 * np.pi * .7 * t)) * t) * env(len(t), .3, .4) * .8
def squelch(): t = tt(.35); return lp(rng.standard_normal(len(t)), 500) * np.exp(-t * 8) + .3 * np.sin(2 * np.pi * (180 - 200 * t) * t) * np.exp(-t * 6)
def roll(d): n = int(d * SR); return bp(rng.standard_normal(n), 800, 3000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 1.6 * tt(d)))) * env(n, .1, .2)
def gavel(): return mx(thump(.12, 400, 180), .5 * clack())
def shutter(): return mx(clack(), .6 * snap())
def blips(n=6, f=1600, gap=.07):
    y = np.zeros(int((n * gap + .2) * SR))
    for k in range(n): s = ping(f + (k % 3) * 300, .06, 50); i = int(k * gap * SR); y[i:i + len(s)] += s
    return y
def beeps(d, f=2400, rate=7):
    t = tt(d); return np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * rate * t) > 0) * env(len(t), .01, .05)
def slap(): return mx(thump(.15, 500, 200), .7 * hp(rng.standard_normal(int(.06 * SR)), 1500) * np.exp(-tt(.06) * 60))
def crackle(d):
    n = int(d * SR); y = np.zeros(n)
    for k in rng.integers(0, n - 2000, int(d * 40)): s = hp(rng.standard_normal(600), 1500) * np.exp(-np.arange(600) / 80); y[k:k + 600] += s * rng.uniform(.3, 1)
    return y + .5 * lp(rng.standard_normal(n), 400) * env(n, .3, .4)
def splash(): n = int(.9 * SR); return bp(rng.standard_normal(n), 400, 5000) * np.exp(-tt(.9) * 5)
for name in ["year", "sail", "guns", "crowd", "tilt", "heel", "flood", "toll", "seen", "run", "stop", "heavy", "king", "silent", "nobody", "outro", "ask"]: put(whoosh(.45), S[name]["start"] - .25, -24)
put(gurgle(3.4), 0, -30); put(thump(.4, 140, 50), .3, -18); put(creak(1.8), .9, -28); put(thump(.45, 100, 40), C["hook2"] + .3, -16)
put(thump(.35, 160, 50), C["year1"] + .1, -18); put(gurgle(2.6), C["year1"] + .3, -32); put(slap(), C["year2"] + .1, -22)
put(slap(), C["sail1"] + .9, -22); put(roll(.9), C["sail2"], -26); put(thump(.4, 180, 70), C["sail2"] + .85, -20)
for i in range(12): put(clack(), C["guns1"] + .1 + i * .06, -28)
put(thump(.45, 120, 40), C["guns1"] + .6, -15); put(murmur(1.9), C["crowd1"] + .1, -24); put(slap(), C["crowd1"] + .75, -22)
put(whoosh(1.3), C["tilt1"], -26); put(slap(), C["tilt1"] + .5, -26); put(creak(1.1), C["tilt2"], -22); put(thump(.35, 160, 60), C["tilt2"] + .3, -20)
put(whoosh(1.4), C["heel1"], -20); put(roarn(2.6, 500), C["heel1"], -26); put(creak(1.0), C["heel2"], -20); put(boom(), C["heel2"] + .75, -13); put(splash(), C["heel2"] + .75, -18)
put(slap(), C["flood1"] + .45, -22); put(splash(), C["flood2"], -16); put(flushn(1.6), C["flood2"], -20); put(gurgle(1.4), C["flood2"] + .2, -24)
put(steps(1.2), C["toll1"] + .2, -30); put(thump(.35, 160, 50), C["toll1"] + .5, -20); put(gurgle(3), C["toll1"], -28); put(thump(.55, 85, 32), C["toll2"] + .25, -13)
put(boom() * .6, C["but1"], -22); put(thump(.5, 120, 40), C["but1"] + .02, -18)
put(ping(660, 1, 4), C["seen1"] + .1, -26); put(creak(1.0), C["seen1"] + .3, -28)
for i in range(3): put(pop(), C["seen2"] + i * .15, -24)
put(roll(3.3), C["run1"] + .1, -32)
for i in range(24): put(thump(.12, 190, 90), C["run1"] + .1 + i * .145, -24)
for i in range(3): put(creak(.8), C["run1"] + .5 + i * 1.08, -26)
put(thump(.35, 160, 50), C["run1"] + .9, -20)
put(creak(1.5), C["stop1"], -22); put(thump(.35, 200, 70), C["stop2"], -22); put(gavel(), C["stop2"] + .8, -16); put(slap(), C["stop2"] + .85, -20)
put(thump(.45, 110, 38), C["heavy1"] + .3, -16); put(thump(.4, 130, 45), C["heavy1"] + .5, -18); put(slap(), C["heavy1"] + 1.0, -22)
put(mx(ping(330, 1.2, 2), .6 * ping(247, 1.2, 2)), C["king1"] + .15, -24); put(boom(), C["king2"] + .3, -22); put(boom(), C["king2"] + .9, -24)
put(pop(), C["silent1"] + .2, -24); put(buzzer(), C["silent1"] + .95, -24); put(slap(), C["silent1"] + 1.15, -20)
put(creak(1.2), C["nobody1"] + .1, -28); put(thump(.45, 110, 40), C["nobody2"] + .1, -15); put(gavel(), C["nobody2"] + .55, -20)
put(whoosh(1.0), C["outro1"] + .2, -26); put(buzzer(), C["outro2"] + .2, -24); put(hum(1.7, 50, 200), C["outro3"], -28)
for i in range(3): put(tick(), C["outro3"] + .5 + i * .3, -22)
put(thump(.5, 110, 36), C["outro4"] + .1, -12); put(boom() * .6, C["outro4"] + .1, -20); put(slap(), C["outro4"] + .7, -20)
put(pop(), C["ask2"], -22); put(pop(), C["ask3"], -22); put(gurgle(5), C["ask1"], -36); put(mx(ping(1319, 1.2, 3), ping(1760, 1.2, 3)), C["end"], -22)
w = wave.open("out/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
