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
def tick(): return ping(2400, .05, 60)
def thock(): return thump(.18, 320, 140)
def giggle(n=5, f=900):
    y = np.zeros(int((n * .13 + .2) * SR))
    for k in range(n): s = sweep(.09, f + k * 40, f * 1.3 + k * 40) * np.exp(-tt(.09) * 20); i = int(k * .13 * SR); y[i:i + len(s)] += s
    return y
def servo(d): t = tt(d); return bp(sweep(d, 300, 500, "saw"), 200, 1500) * (0.6 + .4 * np.sin(2 * np.pi * 3 * t)) * env(len(t), .05, .1)
# ---- elevator ----
def wind(d, lo=200, hi=900): n = int(d * SR); return bp(rng.standard_normal(n), lo, hi) * (.75 + .25 * np.sin(2 * np.pi * 1.7 * tt(d))) * env(n, .15, .25)
def fly(d): t = tt(d); return (lp(sweep(d, 92, 84, "saw"), 700) + .6 * lp(sweep(d, 95, 86, "saw"), 700)) * np.linspace(.2, 1, len(t)) * env(len(t), .1, .05)
def spring(): t = tt(.9); return np.sin(2 * np.pi * (170 + 60 * np.sin(2 * np.pi * 5 * t) * np.exp(-t * 3)) * t) * np.exp(-t * 4)
def s0(n): return S[n]["start"]
def dur(n): return S[n]["end"] - S[n]["start"]
for n in [k for k in S if k not in ("hook", "but")]: put(whoosh(.45), s0(n) - .2, -13)
put(wind(dur("hook")), 0, -19); put(thump(), .12, -8); put(snap(), .45, -14); put(sweep(1.4, 900, 260), .5, -24)
put(creak(.8), s0("snap") + .1, -18); put(snap(), C["cut"], -6); put(clack(), C["cut"] + .08, -12); put(wind(1.7), C["drop"] - .2, -18); put(sweep(1.3, 800, 250), C["drop"], -24)
put(wind(dur("belief") - .3), s0("belief"), -22); put(pop(), C["leap"], -12); put(slap(), C["leap"] + .5, -16)
put(boom(), s0("but"), -6)
put(sweep(C["kmh"] + .3 - s0("speed") - .4, 160, 620), s0("speed") + .4, -23); put(wind(2.2), s0("speed") + .4, -22); put(crash(), C["kmh"] + .35, -6)
put(sweep(.3, 250, 600), s0("jump") + .35, -18); put(thump(), C["v105"] - .05, -11); put(pop(), C["v105"] + .25, -14); put(buzzer(.22), C["v105"] + .65, -15)
put(hum(2.6, 110), s0("float") + .1, -26); put(blips(4, 900, .18), s0("float") + .4, -22); put(buzzer(.2), C["hard"] + .1, -16)
put(thock(), s0("lie") + .85, -10); put(ping(700, .4, 8), s0("lie") + .95, -15)
for i in range(5): put(tick(), s0("debate") + .45 + i * .12, -20)
put(pop(), C["spread"], -14); put(pop(), C["brain"], -12); put(ping(900, .4, 7), C["brain"] + .3, -16); put(thump(), C["legs"] + .1, -12)
put(pop(), s0("split") + .15, -13); put(pop(), s0("split") + .5, -13); put(snap(), s0("split") + .3, -16)
for i in range(5): put(snap(), C["cut2"] + i * .1, -13)
put(wind(1.6), C["cut2"] + .4, -19); put(creak(.5), C["bite"] - .05, -9); put(clack(), C["bite"], -7); put(thump(), C["bite"] + .02, -7); put(chime(), C["bite"] + .4, -13)
put(hum(2.0, 60), s0("real"), -22); put(ping(600, .8, 4), s0("real") + .5, -15)
put(thump(), s0("nyc") + .12, -9); put(pop(), s0("nyc") + .95, -15); put(pop(), C["tower"] + .25, -15)
put(fly(1.25), s0("crash") - .05, -15); put(boom(), s0("crash") + 1.15, -4); put(crash(), s0("crash") + 1.15, -7)
for i in range(6): put(snap(), C["six"] + .15 + i * .22, -10)
put(pop(), C["allcut"], -14)
put(chime(), s0("betty") + .4, -17); put(wind(1.6), C["fall75"] - .2, -16); put(sweep(1.4, 900, 180), C["fall75"] - .2, -21); put(thump(), C["fall75"] + 1.2, -9)
for d in (.05, .5, .95): put(thock(), s0("alive") + d, -11)
put(chime(), C["surv"] + .05, -9)
put(sweep(.3, 250, 600), s0("notjump") + .1, -19); put(buzzer(.3), s0("notjump") + .5, -12)
put(flushn(2.6), s0("air") + .1, -22); put(pop(), s0("air") + .85, -15); put(sweep(.8, 500, 200), C["slow"], -20)
put(hum(3.2, 65), s0("pile"), -22); put(ratchet(1.0), s0("pile") + .05, -19); put(ping(600, .7, 5), s0("pile") + .45, -16); put(spring(), C["coil"] + .1, -14)
put(wind(.6), s0("rope"), -16); put(crash(), s0("rope") + .55, -8); put(spring(), s0("rope") + .6, -10); put(chime(), C["reveal"] + .1, -10); put(pop(), C["reveal"] + .75, -13)
put(pop(), s0("ask") + .2, -12); put(pop(), s0("ask") + .55, -12)
out *= 10 ** (-8 / 20)
w = wave.open("out/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sfx ok")
