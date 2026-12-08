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
# ---- eastland cues ----
def splash(d=1.2): n = int(d * SR); return mx(lp(rng.standard_normal(n), 2500) * np.exp(-tt(d) * 3), .5 * thump(.5, 90, 35))
def water(d): n = int(d * SR); return bp(rng.standard_normal(n), 200, 900) * (.7 + .3 * np.sin(2 * np.pi * .4 * tt(d))) * env(n, .4, .4)
put(water(3.5), 0, -36); put(thump(.4, 140, 45), C["n6"] + .05, -20); put(thump(.5, 120, 40), C["n844"] + .05, -16); put(boom() * .7, C["n844"] + .1, -22)
put(whoosh(.5, False), C["rewind"] - .45, -22); put(sweep(.4, 2400, 400) * env(int(.4 * SR), .01, .1), C["rewind"] - .3, -30)
put(water(S["dock"]["end"] - C["rewind"]), C["rewind"], -38); put(pop(), C["y1915"] + .3, -24)
put(whoosh(.4), S["board"]["start"] - .2, -24); put(murmur(5.5), S["board"]["start"], -36); put(pop(), C["picnic"], -24); put(steps(3), C["picnic"] + .5, -36)
for i in range(20): put(tick(), C["n2500"] + i * .06, -30)
put(ping(1500, .4, 7), C["n2500"] + 1.2, -24); put(chime(), C["ship"], -28)
put(whoosh(.4), S["tilt"]["start"] - .2, -24); put(pop(), C["tied"], -24); put(creak(1.6), C["lean"] - .3, -24); put(groan(2.0), C["lean"], -28); put(pop(), C["lean"], -26)
put(creak(1.2), C["roll"] - .2, -22); put(splash(1.4), C["splash"] - .1, -16); put(thump(.6, 90, 35), C["splash"], -18)
put(whoosh(.5), S["dock"]["start"] - .2, -24); put(pop(), C["dock"] + .2, -24); put(thump(.4, 130, 45), C["d6"], -18)
put(whoosh(.4), S["toll"]["start"] - .2, -24); put(pop(), C["storm"] - .1, -24); put(buzzer(), C["storm"] + .35, -26); put(pop(), C["ice"] - .1, -24); put(buzzer(), C["ice"] + .35, -26)
put(blips(10, 900, .07), C["many"], -30); put(thump(.5, 110, 40), C["trap"] + .4, -16)
put(boom() * .6, S["twist"]["start"], -22); put(thump(.5, 120, 40), S["twist"]["start"] + .02, -18)
put(whoosh(.5, False), S["heavy"]["start"] - .2, -22); put(pop(), C["heavy"] - .2, -24); put(pop(), C["cg"] - .1, -24); put(creak(1.4), C["wobble"], -26); put(slap(), C["before"] + .15, -18)
put(whoosh(.4), S["law"]["start"] - .2, -24); put(pop(), C["law"] - .3, -24); put(gavel(), C["law"] + .45, -16)
put(whoosh(.4), S["titanic"]["start"] - .2, -24); put(pop(), C["titanic"], -24); put(gurgle(1.8), C["sink"] - .2, -26); put(pop(), C["boatsq"] - .2, -24)
for i in range(18): put(pop(), C["boatsq"] + i * (C["more"] + 1.0 - C["boatsq"]) / 18, -32)
put(whoosh(.5), S["boats"]["start"] - .2, -22); put(water(9.5), S["boats"]["start"], -40)
for i in range(5): put(thump(.18, 220, 110), C["lb"] + .1 + (i + 6) * .28, -26)
for i in range(16): put(clack(), C["raft"] + .2 + i * .14, -32)
put(pop(), C["top"], -24); put(pop(), C["weight"], -24); put(ping(900, .5, 6), C["cgw"] - .2, -24); put(sweep(.8, 300, 900) * env(int(.8 * SR), .05, .2), C["higher"], -28); put(creak(1.2), C["lift"] + .1, -26)
put(whoosh(.5), S["outro"]["start"] - .2, -22); put(creak(1.6), C["flip"] - .3, -22); put(splash(1.6), C["flip"] + .9, -16); put(boom(), C["endw"] + .1, -18); put(thump(.5, 120, 40), C["endw"] + .15, -14)
w = wave.open("out/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
