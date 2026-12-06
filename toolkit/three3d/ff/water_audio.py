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
def tick(): return ping(2400, .05, 60)
def thock(): return thump(.18, 320, 140)
def slap(): return mx(thump(.15, 500, 200), .7 * hp(rng.standard_normal(int(.06 * SR)), 1500) * np.exp(-tt(.06) * 60))
def blips(n=6, f=1600, gap=.07):
    y = np.zeros(int((n * gap + .2) * SR))
    for k in range(n): s = ping(f + (k % 3) * 300, .06, 50); i = int(k * gap * SR); y[i:i + len(s)] += s
    return y
def splash(): n = int(.35 * SR); return mx(bp(rng.standard_normal(n), 600, 5000) * np.exp(-tt(.35) * 12), .5 * thump(.2, 250, 90))
def plop(): t = tt(.25); return np.sin(2 * np.pi * (300 + 900 * t) * t) * np.exp(-t * 18)
for name in ["intro", "belief", "secret", "human", "lowg", "result", "outro"]: put(whoosh(.5) * .7, S[name]["start"] - .3, -26)
for k in range(int(C["liz"] / .17) + 26): put(splash(), .15 + k * .17, -38)
put(pop(), .6, -24); put(pop(), C["why"], -24); put(splash(), C["why"] - .1, -20); put(gurgle(1.2), C["why"] + .2, -28)
put(pop(), C["liz"] + .3, -24); put(pop(), C["two"] + .1, -24)
put(pop(), C["bel"] + .05, -24)
for j in range(5): put(plop(), C["skip"] - .3 + j * (C["fast"] - C["skip"] + .3) / 4, -24)
put(pop(), C["skip"] + .1, -24); put(whoosh(.6), C["fast"], -26); put(thock(), C["fast"] + .2, -20)
put(boom() * .5, S["twist"]["start"], -22); put(thump(.5, 120, 40), S["twist"]["start"] + .02, -18)
put(buzzer(), S["secret"]["start"] + .3, -30); put(pop(), C["hole"] + .1, -24)
put(slap(), C["slap"] + .45, -16); put(splash(), C["slap"] + .45, -20); put(pop(), C["slap"] + .05, -24)
put(gurgle(1.4), C["pocket"], -26); put(pop(), C["pocket"] + .05, -24); put(creak(1.2), C["close"] + .2, -30); put(pop(), C["close"] + .05, -24)
put(sweep(.3, 400, 1600) * env(int(.3 * SR), .01, .1), C["pull"] + .2, -22); put(pop(), C["pull"] + .05, -24); put(blips(8, 1200, .06), C["pull"] + .4, -32)
for k in range(8): put(slap(), C["pull"] + 1.4 + k * 1.6 + .3, -30)
put(pop(), C["hq"] + .05, -24); put(pop(), C["sci"], -24)
put(sweep(1.4, 200, 900, "saw") * env(int(1.4 * SR), .05, .2), C["ms30"], -34); put(thock(), C["ms30"] + .9, -18); put(pop(), C["kmh"] + .1, -24)
put(pop(), C["x15"], -24)
for k in range(15): put(tick(), C["x15"] + .3 + k * 1.7 / 15, -30)
put(thump(.3, 160, 60), C["x15"] + 2.0, -18); put(buzzer(), C["no"] + .1, -24); put(thump(.4, 120, 40), C["no"] + .1, -18)
put(pop(), C["gq"] + .05, -24); put(pop(), C["ita"] + .2, -24); put(ratchet(1.4), C["wt"] + .2, -30); put(sweep(1.4, 600, 200) * env(int(1.4 * SR), .05, .2), C["wt"] + .2, -30)
put(pop(), C["fin"] + .1, -24)
for k in range(int((S["result"]["start"] - C["jog"]) / .3)): put(splash(), C["jog"] + k * .3, -36)
put(pop(), C["jog"] + .05, -24)
for c in ["g10", "g16"]: put(thock(), C[c], -20)
put(chime(), C["all6"] + .3, -24); put(pop(), C["all6"] + .1, -24); put(pop(), C["four"] + .1, -24)
put(mx(ping(1047, .8, 4), ping(1319, .8, 4), ping(1568, .8, 4)), C["ig"] + .3, -24)
put(blips(10, 1800, .08), S["outro"]["start"] + .3, -32); put(buzzer(), C["o2"] + .05, -30); put(thump(.4, 120, 40), C["o3"] + .05, -16); put(mx(ping(1319, 1.2, 3), ping(1760, 1.2, 3)), C["end"], -22)
for k in range(int((T - S["outro"]["start"]) / .33)): put(splash(), S["outro"]["start"] + k * .33, -40)
w = wave.open("out/sfx.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
