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
# ---- frog ----
def bubbles(d):
    y = np.zeros(int(d * SR))
    for k in range(int(d * 8)):
        s = ping(500 + rng.random() * 700, .08, 35); i = int(rng.random() * (d - .1) * SR); y[i:i + len(s)] += s * (.4 + .6 * rng.random())
    return y
def splash(): return mx(bp(rng.standard_normal(int(.6 * SR)), 600, 5000) * np.exp(-tt(.6) * 7), .4 * thump(.3, 200, 80))
def gasp_s(): n = int(.5 * SR); return bp(rng.standard_normal(n), 800, 4000) * np.linspace(.2, 1, n) * env(n, .02, .08)
def tickt(d): 
    y = np.zeros(int(d * SR))
    for k in range(int(d * 2)):
        s = ping(2400, .05, 60); i = int(k / 2 * SR); y[i:i + len(s)] += s[:len(y) - i]
    return y
def wind(d): n = int(d * SR); return bp(rng.standard_normal(n), 200, 900) * (0.6 + .4 * np.sin(np.linspace(0, d * 1.5, n))) * env(n, .5, .6)
for n in ["titanic","hypo","lab","hour","most","moment","gasp","liters","breath","swim","numb","how","pass","float","twist","ask"]: put(whoosh(.45), S[n]["start"] - .2, -12)
put(splash(), 0.1, -12); put(wind(3.3), 0, -26); put(tickt(1.3), C["first"], -16); put(thump(), C["first"], -9)
put(thump(), S["titanic"]["start"] + .2, -9); put(creak(1.5), S["titanic"]["start"] + 1, -22); put(pop(), C["blame"], -13); put(pop(), C["blame"] + .3, -13)
put(wind(2.0), S["hypo"]["start"], -24); put(sweep(1.2, 900, 300), S["hypo"]["start"] + .2, -20); put(pop(), S["hypo"]["start"] + .3, -14)
put(pop(), S["lab"]["start"] + .2, -14); put(splash(), C["test"] + .4, -13)
put(ratchet(1.8), S["hour"]["start"] + .3, -20); put(thump(), C["hr"], -9)
put(boom(), S["but"]["start"], -6)
put(pop(), S["most"]["start"] + .8, -13); put(buzzer(.3), C["notreach"], -12); put(pop(), C["notreach"] + .3, -14)
put(sweep(.9, 1200, 300), S["moment"]["start"] + .1, -16); put(splash(), S["moment"]["start"] + 1.1, -9); put(pop(), C["q"], -13)
put(pop(), S["gasp"]["start"] + .2, -14); put(gasp_s(), C["heok"] - .05, -10); put(thump(), C["heok"], -8); put(sweep(1.0, 200, 600), C["inhale"], -20)
put(thump(), S["liters"]["start"] + .2, -9); put(pop(), C["face"], -14); put(gurgle(1.4), C["water"], -16)
for k in range(8): put(gasp_s(), S["breath"]["start"] + .3 + k * .3, -22)
put(thump(), S["breath"]["start"] + 1.3, -9); put(buzzer(.25), C["nostop"], -14)
put(splash(), S["swim"]["start"] + .1, -20); put(chime(), S["swim"]["start"] + .5, -15)
put(tickt(1.5), S["numb"]["start"], -18); put(thump(), S["numb"]["start"] + .3, -10); put(sweep(1.5, 600, 200), C["stiff"], -20); put(buzzer(.3), C["fail"], -12); put(gurgle(1.0), C["fail"] + .2, -18)
put(splash(), S["how"]["start"] + .1, -20); put(pop(), S["how"]["start"] + .4, -13)
put(tickt(2.0), S["pass"]["start"] + .1, -18); put(chime(), C["min1"] + .3, -12)
put(splash(), S["float"]["start"] + .1, -20); put(snap(), S["float"]["start"] + .5, -15); put(chime(), C["back"] + .4, -14)
put(snap(), C["notcold"], -12); put(boom(), C["breathk"], -7)
put(pop(), S["ask"]["start"] + .2, -14); put(pop(), C["swimq"], -12); put(pop(), C["floatq"], -12)
out *= 10 ** (-8 / 20)
w = wave.open("out/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print("sfx ok")
