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
# ---- halifax cues ----
def splash(d=1.2): n = int(d * SR); return mx(lp(rng.standard_normal(n), 2500) * np.exp(-tt(d) * 3), .5 * thump(.5, 90, 35))
def water(d): n = int(d * SR); return bp(rng.standard_normal(n), 200, 900) * (.7 + .3 * np.sin(2 * np.pi * .4 * tt(d))) * env(n, .4, .4)
def fire(d): n = int(d * SR); return bp(rng.standard_normal(n), 400, 3000) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 3.3 * tt(d)))) * env(n, .3, .3)
def glass():
    n = int(.9 * SR); y = np.zeros(n)
    for k in range(40):
        s = ping(2500 + (k * 397) % 3500, .25, 25); i = int((k * .017 + (k % 5) * .01) * SR); y[i:i + len(s)] += s[:n - i]
    return mx(y, .6 * hp(rng.standard_normal(n), 3000) * np.exp(-tt(.9) * 5))
def bigboom(): return mx(boom(), .8 * lp(rng.standard_normal(int(2.5 * SR)), 150) * np.exp(-tt(2.5) * 1.6))
put(bigboom(), .25, -12); put(roarn(3.2, 250), .4, -26); put(thump(.5, 120, 40), C["n2000"] + .05, -18); put(pop(), C["eye"], -24); put(glass(), C["eye"] + .25, -26)
put(whoosh(.5, False), C["rewind"] - .45, -22); put(sweep(.4, 2400, 400) * env(int(.4 * SR), .01, .1), C["rewind"] - .3, -30)
put(water(S["collide"]["end"] - C["rewind"]), C["rewind"], -38); put(pop(), C["halifax"], -24)
put(whoosh(.4), S["collide"]["start"] - .2, -24); put(pop(), C["mb"] - .3, -24); put(pop(), C["mb"] + .3, -24); put(crash(), C["hit"], -14); put(groan(1.4), C["hit"] + .1, -26)
put(whoosh(.4), S["cargo"]["start"] - .2, -24)
for i in range(4): put(pop(), S["cargo"]["start"] + .3 + i * .25, -26)
for i in range(14): put(clack(), S["cargo"]["start"] + .25 + i * (C["ton"] + .9 - S["cargo"]["start"] - .25) / 14, -32)
put(thump(.5, 110, 40), C["ton"] - .05, -16); put(ping(1500, .4, 7), C["ton"] + 1, -26)
put(whoosh(.4), S["drift"]["start"] - .2, -24); put(fire(S["blast"]["end"] - S["drift"]["start"] - 1.6), S["drift"]["start"], -32); put(water(4), S["drift"]["start"], -40); put(pop(), C["crew"], -24)
for i in range(6): put(tick(), C["m20"] - .2 + i * .25, -28)
put(bigboom(), C["boom"] - .02, -10); put(thump(.6, 90, 30), C["boom"], -14); put(roarn(2.5, 300), C["boom"] + .2, -24)
put(whoosh(.5), S["biggest"]["start"] - .2, -22); put(pop(), C["atom"], -24); put(pop(), C["big"] - .1, -22); put(slap(), C["big"] + .45, -16)
put(whoosh(.4), S["toll"]["start"] - .2, -24); put(blips(10, 900, .07), C["dead"], -30); put(thump(.5, 110, 40), C["dead"] + .1, -18); put(blips(12, 1200, .07), C["hurt"], -32); put(thump(.4, 130, 45), C["hurt"] + .1, -20)
put(boom() * .6, S["twist"]["start"], -22); put(thump(.5, 120, 40), S["twist"]["start"] + .02, -18)
put(whoosh(.5, False), S["gap"]["start"] - .2, -22)
for i in range(int((C["g20"] + .6 - S["gap"]["start"]) / .25)): put(tick(), S["gap"]["start"] + .3 + i * .25, -30)
put(ping(1200, .6, 6), C["g20"] - .1, -22)
put(whoosh(.5, False), S["nobody"]["start"] - .45, -22); put(sweep(.4, 2400, 400) * env(int(.4 * SR), .01, .1), S["nobody"]["start"] - .3, -30); put(murmur(S["window"]["start"] - S["nobody"]["start"]), S["nobody"]["start"], -36); put(fire(S["glass"]["start"] - S["nobody"]["start"]), S["nobody"]["start"], -38)
for i in range(4): put(pop(), S["nobody"]["start"] + .3 + i * .15, -28)
put(pop(), C["what"] - .1, -24); put(buzzer(), C["unk"], -26)
put(whoosh(.4), S["watch"]["start"] - .2, -24); put(steps(2.5), C["work"] - .5, -34); put(pop(), C["work"], -26); put(steps(2.5), C["kids"] - .5, -34); put(pop(), C["kids"], -26); put(ping(900, .5, 6), C["look"], -24)
put(whoosh(.4), S["window"]["start"] - .2, -24); put(pop(), C["win"] - .1, -22)
put(roarn(1.0, 300), C["wave"] - .3, -22); put(boom(), C["wave"] - .05, -14); put(creak(.6), C["wave"] + .2, -28); put(glass(), C["shatter"], -12); put(glass(), C["shatter"] + .25, -20)
put(pop(), C["shard"] - .1, -22); put(sweep(.5, 600, 2400) * env(int(.5 * SR), .01, .1), C["eyes"], -28); put(slap(), C["fly"] + .1, -16); put(thump(.4, 120, 40), C["fly"] + .3, -20)
put(whoosh(.5), S["outro"]["start"] - .2, -22); put(pop(), C["o1"] + .2, -22); put(pop(), C["o2"] + .2, -22); put(boom(), C["endw"] + .05, -16); put(thump(.5, 120, 40), C["endw"] + .1, -14)
w = wave.open("out/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
