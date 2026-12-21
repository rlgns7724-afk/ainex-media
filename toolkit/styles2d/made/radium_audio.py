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
def hiss(d): n = int(d * SR); return hp(rng.standard_normal(n), 3000) * env(n, .25, .3)
for s in TL["scenes"][1:]:
    if s["name"] != "but": put(whoosh(.45), s["start"] - .25, -24)
put(hum(3.4, 55, 250), 0, -30); put(mx(ping(1319, 1.2, 3), .5 * ping(1760, 1.2, 3)), C["hook1"] + .2, -24); put(thump(.5, 110, 38), C["hook1"] + .5, -16)
put(snap(), C["hook2"] + .35, -15); put(slap(), C["hook2"] + .4, -18)
put(thump(.4, 140, 50), C["year1"] + .1, -17); put(slap(), C["year1"] + .15, -20)
for i in range(10): put(tick(), C["year2"] + i * .2, -25)
put(gavel(), C["year2"] + .1, -20)
put(murmur(4.5), C["girls1"], -32); put(gavel(), C["girls1"] + .25, -19)
put(sweep(.8, 900, 300), C["girls2"], -28); put(hum(2.5, 110, 800), C["girls2"] + .3, -34)
for i in range(12): put(ping(1500 + i * 40, .12, 30), C["girls3"] - .3 + i * .125, -27)
put(hum(2.0, 60, 400), C["radium1"], -30); put(mx(ping(1760, 1.0, 4), ping(2637, 1.0, 4)), C["radium2"], -20); put(boom() * .5, C["radium2"], -20)
put(pop(), C["safe1"] + .25, -20); put(gavel(), C["safe1"] + 1.2, -19)
for i in range(4): put(roll(.18), C["teeth1"] + i * .22, -30)
put(drip(), C["teeth2"] + .5, -18); put(drip(), C["teeth2"] + 1.0, -18); put(thump(.3, 200, 90), C["teeth2"] + .9, -20)
put(creak(.9), C["bones1"] + .3, -22); put(snap(), C["bones1"] + .5, -18)
put(snap(), C["bones2"] + .7, -12); put(crash() * .5, C["bones2"] + .72, -17); put(gavel(), C["bones2"] + .9, -18)
put(boom() * .6, C["but1"], -20); put(thump(.5, 120, 40), C["but1"] + .02, -17)
put(pop(), C["nottouch1"] + .15, -20); put(buzzer(), C["nottouch2"] + .3, -20); put(gavel(), C["nottouch2"] + .6, -18)
put(gavel(), C["lip1"] + .2, -20); put(whoosh(.5), C["lip2"], -22); put(squelch(), C["lip2"] + .55, -18); put(ping(2200, .3, 14), C["lip3"] + .5, -20); put(gavel(), C["lip3"] + .45, -19)
for i in range(11): put(pop() if i % 2 == 0 else squelch() * .5, C["repeat1"] + i * .31, -24 if i % 2 == 0 else -26)
put(hum(3.0, 70, 300), C["bone1"], -30)
for i in range(3): put(ping(900 + i * 200, .3, 12), C["bone1"] + .5 + i * .4, -22)
put(mx(ping(1319, 1.2, 3), ping(1976, 1.2, 3)), C["bone2"] + .1, -22); put(gavel(), C["bone2"] + .4, -19)
put(pop(), C["boss1"] + .2, -20); put(pop(), C["boss2"] + .05, -20); put(gavel(), C["boss2"] + .3, -18)
put(buzzer(), C["outro2"] + .4, -20); put(whoosh(.6), C["outro3"], -20)
put(boom(), C["outro4"] + .3, -12); put(thump(.5, 110, 36), C["outro4"] + .3, -13); put(gavel(), C["outro4"] + .35, -17)
put(pop(), C["ask2"], -20); put(pop(), C["ask3"], -20); put(chime(), C["end"], -22)
w = wave.open("out/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sfx ok")
