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
# ---- invisible ----
for n in ["movie","belief","retina","pass","keep","float","novel","cat","realq","frog","dye","mouse","warn","sea","mirror","twist","ask"]: put(whoosh(.45), S[n]["start"] - .2, -12)
put(thump(), 0.15, -8); put(buzzer(.25), C["lose"] - .3, -14); put(thump(.5, 140, 40), C["lose"] - .3, -8)
put(ratchet(1.6), S["movie"]["start"] + .1, -22)
for k in range(6): put(thock(), C["run"] + .05 + k * .285, -18)
put(sweep(.9, 900, 300), C["vanish"] + .2, -20); put(pop(), C["eyes"] + .15, -13); put(pop(), C["eyes"] + .35, -14)
put(boom(), S["but"]["start"], -6)
put(blips(6, 1400, .12), S["retina"]["start"] + .1, -20); put(pop(), C["ret"], -13); put(chime(), C["catchl"] + .1, -13)
put(sweep(1.0, 500, 1600), S["pass"]["start"] + .4, -22); put(pop(), S["pass"]["start"] + .2, -15); put(thump(), C["through"] + .15, -8)
put(sweep(1.8, 420, 70), S["dark"]["start"] + .2, -15); put(thump(.7, 90, 35), S["dark"]["start"] + 2.0, -7)
put(pop(), S["keep"]["start"] + .6, -13); put(pop(), S["keep"]["start"] + .8, -14)
put(chime(), S["float"]["start"] + .15, -15); put(squelch(), C["air"] + .05, -12); put(pop(), C["cups"], -13)
for k in range(2): put(squelch(), C["bob"] + k * .6, -16)
put(thump(), S["novel"]["start"] + .15, -9); put(pop(), C["book"], -14)
put(sweep(1.4, 1100, 350), S["cat"]["start"] + .3, -21); put(ping(1500, .5, 7), C["ceyes"], -14); put(snap(), C["claws"], -12)
for k in range(3): put(pop(), S["realq"]["start"] + .1 + k * .28, -13)
put(ping(900, .5, 7), S["realq"]["start"] + 1.0, -14)
put(blips(12, 900, .13), C["rbc"] + .2, -21); put(thump(), C["rbc"] + .55, -8); put(pop(), C["liver"], -13); put(chime(), C["liver"] + .4, -14)
put(thump(), C["x23"] + .05, -8); put(chime(), C["x23"] + .3, -13)
put(thump(), S["dye"]["start"] + .1, -9); put(pop(), C["snack"] - .7, -14); put(pop(), C["snack"], -13)
for k in range(5): put(drip(), C["apply"] + .2 + k * .24, -15)
for k in range(5): put(tick(), S["mouse"]["start"] + .1 + k * .17, -18)
put(pop(), C["organs"], -12); put(gurgle(1.1), C["organs"] + .3, -19)
put(pop(), S["warn"]["start"] + .3, -14); put(buzzer(.32), C["dont"], -12); put(thump(), C["dont"], -9)
put(gurgle(1.6), S["sea"]["start"] + .1, -20); put(pop(), C["glass"], -14); put(ping(700, .5, 6), C["seye"], -13)
put(blips(9, 2000, .14), S["mirror"]["start"] + .5, -20); put(chime(), C["cover"], -12)
put(sweep(1.1, 900, 300), S["twist"]["start"] + .2, -20); put(pop(), C["myeye"], -11); put(boom(), C["give"] + .1, -6); put(snap(), C["give"] + .3, -13); put(snap(), C["give"] + .42, -13)
put(pop(), S["ask"]["start"] + .2, -14); put(pop(), C["choose"], -12); put(pop(), C["no"], -12)
out *= 10 ** (-8 / 20)
w = wave.open("out/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sfx ok")
