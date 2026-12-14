# Synthetisiert eigene Hintergrundmusik + SFX und mischt sie mit dem Voice-over
import json, wave, re, numpy as np
SR = 44100
TL = json.load(open('build/timeline.json')); S = TL['sentences']; DUR = TL['duration']
N = int(DUR * SR); t = np.arange(N) / SR
rng = np.random.default_rng(1)
def WT(i, pre, n=0):
    for w in S[i]['words']:
        if re.sub(r'[^a-zäöüß0-9]', '', w['w'].lower()).startswith(pre):
            if n == 0: return w['s']
            n -= 1
    return S[i]['start']
def lp(x, a):  # einfacher Tiefpass
    y = np.empty_like(x); acc = 0.0
    from scipy.signal import lfilter
    return lfilter([a], [1, a - 1], x)
def note(f): return 440 * 2 ** ((f - 69) / 12)
# ---- Musik: 100 BPM, Am F C G, Pizzicato-Arpeggio + Pad + Bass ----
bpm = 100; beat = 60 / bpm; bar = beat * 4
chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
mus = np.zeros(N)
def add(sig, start):
    i = int(start * SR); 
    if i >= N: return
    j = min(N, i + len(sig)); mus[i:j] += sig[:j - i]
def pluck(f, d=0.5, v=0.25):
    tt = np.arange(int(d * SR)) / SR; env = np.exp(-tt * 9) * (1 - np.exp(-tt * 400))
    return v * env * (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) + 0.1 * np.sin(6 * np.pi * f * tt))
def pad(fs, d, v=0.07):
    tt = np.arange(int(d * SR)) / SR; s = np.zeros_like(tt)
    for f in fs:
        for det in (-0.12, 0.12):
            ph = 2 * np.pi * f * (1 + det / 100) * tt; s += 2 * ((ph / (2 * np.pi)) % 1) - 1
    s = lp(s, 0.04); env = np.minimum(1, tt / 0.6) * np.minimum(1, (d - tt) / 0.6)
    return v * s * env / len(fs)
nb = int(DUR / bar) + 1
pattern = [0, 1, 2, 1, 0, 2, 1, 2]
for b in range(nb):
    c = chords[b % 4]; t0 = b * bar
    add(pad([note(n) for n in c], bar + 0.4), t0)
    add(pluck(note(c[0] - 24), 1.2, 0.35) * 0.6, t0); add(pluck(note(c[0] - 24), 1.2, 0.3) * 0.5, t0 + 2 * beat)
    for k in range(8):
        n = c[pattern[k]] + 12 + (12 if k == 7 else 0)
        add(pluck(note(n), 0.45, 0.13 if k % 2 else 0.17), t0 + k * beat / 2)
    for k in range(8):  # leise Hi-Hat
        hl = int(0.05 * SR); hh = rng.standard_normal(hl) * np.exp(-np.arange(hl) / SR * 80); hh = hh - lp(hh, 0.3)
        add(hh * (0.035 if k % 2 else 0.02), t0 + k * beat / 2)
    for k in (0, 2):  # weicher Kick
        kl = int(0.3 * SR); kt = np.arange(kl) / SR; f = 50 + 70 * np.exp(-kt * 30)
        add(0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-kt * 9), t0 + k * beat)
fade = np.minimum(1, t / 0.3) * np.minimum(1, (DUR - t) / 1.2); mus *= fade
# ---- SFX ----
sfx = np.zeros(N)
def addS(sig, start, g=1):
    i = int(start * SR); j = min(N, i + len(sig)); 
    if i < N: sfx[i:j] += g * sig[:j - i]
def whoosh(d=0.45):
    n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n)
    a = 0.02 + 0.25 * np.sin(np.pi * tt / d) ** 2; y = np.zeros(n); acc = 0
    from scipy.signal import lfilter
    # zeitvariabler Tiefpass grob in Blöcken
    out = np.zeros(n); B = 512
    for i in range(0, n, B):
        aa = a[i]; out[i:i + B] = lfilter([aa], [1, aa - 1], x[i:i + B])
    return out * np.sin(np.pi * tt / d) ** 2 * 1.6
def pop():
    n = int(0.12 * SR); tt = np.arange(n) / SR; f = 900 * np.exp(-tt * 18) + 300
    return 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30)
def crack():
    n = int(1.2 * SR); x = np.zeros(n)
    for k in range(14):
        i = int(rng.uniform(0, 0.7) * SR); l = int(0.04 * SR); x[i:i + l] += rng.standard_normal(l) * np.exp(-np.arange(l) / SR * 120) * rng.uniform(0.4, 1)
    tt = np.arange(n) / SR; x += 0.6 * np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 5) * rng.standard_normal(n) * 0.3
    return x * 0.9
def splash():
    n = int(1.0 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = x - lp(x, 0.2)
    return 0.6 * x * np.exp(-tt * 4) * np.minimum(1, tt / 0.02)
def sparkle():
    n = int(1.0 * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for k, f in enumerate([1568, 2093, 2637, 3136]):
        d = int(k * 0.07 * SR); s[d:] += 0.08 * np.sin(2 * np.pi * f * tt[:n - d]) * np.exp(-tt[:n - d] * 6)
    return s
def roar(d=1.8):
    n = int(d * SR); tt = np.arange(n) / SR; f0 = 70 + 25 * np.sin(np.pi * tt / d)
    ph = 2 * np.pi * np.cumsum(f0) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 12))
    x = x * (1 + 0.6 * rng.standard_normal(n)); x = lp(x, 0.08)
    env = np.minimum(1, tt / 0.15) * np.minimum(1, (d - tt) / 0.5); return 0.9 * x * env / np.abs(x).max()
def thud():
    n = int(0.6 * SR); tt = np.arange(n) / SR; return 0.9 * np.sin(2 * np.pi * (40 + 40 * np.exp(-tt * 12)) * tt) * np.exp(-tt * 6) + 0.2 * lp(rng.standard_normal(n), 0.05) * np.exp(-tt * 8)
def step():  # schwerer Dino-Schritt: tiefer Schlag + Erdrieseln
    n = int(0.5 * SR); tt = np.arange(n) / SR
    return 1.0 * np.sin(2 * np.pi * (34 + 46 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 9) + 0.25 * lp(rng.standard_normal(n), 0.08) * np.exp(-tt * 14)
def flesh():  # Biss ins Fleisch: dumpfer Schlag + nasses Reißen
    n = int(0.7 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); wet = lp(x, 0.25) - lp(x, 0.02)
    wob = 0.5 + 0.5 * np.sin(2 * np.pi * 23 * tt + 3 * np.sin(2 * np.pi * 5 * tt))
    return 0.9 * wet * wob * np.exp(-tt * 5) * np.minimum(1, tt / 0.01) + 0.8 * np.sin(2 * np.pi * (55 + 60 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 10)
def hiss(d):  # Schuppen schleifen über Sand
    n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = x - lp(x, 0.15)
    return 0.25 * x * (0.6 + 0.4 * np.sin(2 * np.pi * 1.1 * tt) ** 2) * np.minimum(1, tt / 0.3) * np.minimum(1, (d - tt) / 0.3)
def breath(d):
    n = int(d * SR); tt = np.arange(n) / SR; x = lp(rng.standard_normal(n), 0.08) - lp(rng.standard_normal(n), 0.01)
    return 0.6 * x * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * tt) ** 2) * np.minimum(1, tt / 0.2) * np.minimum(1, (d - tt) / 0.3)
for i, s in enumerate(S[1:], 1): addS(whoosh(), s['start'] - 0.2, 0.45)
def bark():  # tiefes Bellen eines großen Hundes
    d = 0.28; n = int(d * SR); tt = np.arange(n) / SR; f = 180 + 140 * np.exp(-tt * 14); ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 9)) + 0.6 * rng.standard_normal(n) * np.exp(-tt * 20); env = np.minimum(1, tt / 0.01) * np.exp(-tt * 9)
    return 0.45 * np.tanh(1.8 * s) * env
def howl(d=2.2):  # Wolfsheulen
    n = int(d * SR); tt = np.arange(n) / SR; f = 380 + 170 * np.sin(np.pi * np.minimum(1, tt / (d * 0.8))) + 6 * np.sin(2 * np.pi * 5 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
    return 0.22 * (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.minimum(1, tt / 0.3) * np.minimum(1, (d - tt) / 0.5)
def zap():
    n = int(0.5 * SR); tt = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * 120 * tt)) * 0.5 + rng.standard_normal(n) * 0.6
    return 0.5 * x * np.exp(-tt * 7) * (0.6 + 0.4 * (rng.random(n) > 0.5))
def scratch(d):
    n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = lp(x, 0.2) - lp(x, 0.03)
    return 0.6 * x * np.abs(np.sin(2 * np.pi * 4.5 * tt)) ** 2
def yelp():
    d = 0.35; n = int(d * SR); tt = np.arange(n) / SR; f = 900 + 500 * np.sin(np.pi * tt / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return 0.3 * np.tanh(2 * np.sin(ph)) * np.sin(np.pi * tt / d)
def peck(): n = int(0.05 * SR); tt = np.arange(n) / SR; return 0.5 * rng.standard_normal(n) * np.exp(-tt * 120)
def munch(d):  # Knabbern
    n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = x - lp(x, 0.3)
    return 0.35 * x * (np.abs(np.sin(2 * np.pi * 6.5 * tt)) ** 6)
def boing():
    n = int(0.25 * SR); tt = np.arange(n) / SR; f = 300 + 500 * tt / 0.25
    return 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 10)
def click():
    n = int(0.08 * SR); tt = np.arange(n) / SR; return 0.8 * rng.standard_normal(n) * np.exp(-tt * 90) + 0.5 * np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 40)
def growl(d=1.2):
    n = int(d * SR); tt = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(90 + 15 * np.sin(2 * np.pi * 3 * tt)) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 8)) * (1 + 0.5 * rng.standard_normal(n)); x = lp(x, 0.1)
    return 0.5 * x / np.abs(x).max() * np.minimum(1, tt / 0.2) * np.minimum(1, (d - tt) / 0.3)
def tick_(d=0.04):
    n = int(d * SR); tt = np.arange(n) / SR; return 0.4 * rng.standard_normal(n) * np.exp(-tt * 120)
def buzz(d):
    n = int(d * SR); tt = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * 190 * tt + 3 * np.sin(2 * np.pi * 9 * tt)))
    return 0.12 * lp(x, 0.2) * np.minimum(1, tt / 0.1) * np.minimum(1, (d - tt) / 0.1)
def snap():
    n = int(0.15 * SR); tt = np.arange(n) / SR; return 0.8 * rng.standard_normal(n) * np.exp(-tt * 60) + 0.5 * np.sin(2 * np.pi * 220 * tt) * np.exp(-tt * 30)
def crack():
    n = int(0.5 * SR); x = np.zeros(n)
    for k in range(10):
        i = int(rng.uniform(0, 0.25) * SR); l = int(0.03 * SR); x[i:i + l] += rng.standard_normal(l) * np.exp(-np.arange(l) / SR * 150) * rng.uniform(0.4, 1)
    return x * 0.8
def bubble(d=1.0):
    n = int(d * SR); s = np.zeros(n)
    for k in range(12):
        i = int(rng.uniform(0, d - 0.08) * SR); l = int(0.06 * SR); tt = np.arange(l) / SR; f = rng.uniform(500, 1100) * (1 + tt * 8)
        s[i:i + l] += 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 50)
    return s
def munch(d):
    n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = x - lp(x, 0.3)
    return 0.35 * x * (np.abs(np.sin(2 * np.pi * 3.5 * tt)) ** 6)
def engine(d, f=55):  # Mäher-Motor, leise
    n = int(d * SR); tt = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f + 4 * np.sin(2 * np.pi * 0.7 * tt)) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 6)) + 0.3 * rng.standard_normal(n)
    return 0.25 * lp(x, 0.05) * np.minimum(1, tt / 0.4) * np.minimum(1, (d - tt) / 0.4)
def screech(d=0.9):  # Adlerschrei
    n = int(d * SR); tt = np.arange(n) / SR; f = 2300 - 900 * (tt / d) + 120 * np.sin(2 * np.pi * 28 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
    return 0.16 * (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * rng.standard_normal(n) * 0.3) * np.minimum(1, tt / 0.03) * np.exp(-tt * 2.2)
def flap():  # tiefer Flügelschlag
    n = int(0.35 * SR); tt = np.arange(n) / SR; return 0.7 * lp(rng.standard_normal(n), 0.03) * np.sin(np.pi * tt / 0.35) ** 2
def growlC(d=1.0, f0=95):  # Fauchen/Knurren der Katze
    n = int(d * SR); tt = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f0 + 20 * np.sin(2 * np.pi * 3 * tt)) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 8)) * (1 + 0.7 * rng.standard_normal(n)); x = lp(x, 0.12)
    return 0.6 * x / np.abs(x).max() * np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.3)
def hissC(d=0.7):
    n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = x - lp(x, 0.4); return 0.4 * x * np.minimum(1, tt / 0.03) * np.exp(-tt * 3)
def yelpW():
    d = 0.35; n = int(d * SR); tt = np.arange(n) / SR; f = 900 + 500 * np.sin(np.pi * tt / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return 0.3 * np.tanh(2 * np.sin(ph)) * np.sin(np.pi * tt / d)
def howlW(d=2.2):
    n = int(d * SR); tt = np.arange(n) / SR; f = 380 + 170 * np.sin(np.pi * np.minimum(1, tt / (d * 0.8))) + 6 * np.sin(2 * np.pi * 5 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
    return 0.22 * (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.minimum(1, tt / 0.3) * np.minimum(1, (d - tt) / 0.5)
def crackB():
    n = int(0.5 * SR); x = np.zeros(n)
    for k in range(10):
        i = int(rng.uniform(0, 0.25) * SR); l = int(0.03 * SR); x[i:i + l] += rng.standard_normal(l) * np.exp(-np.arange(l) / SR * 150) * rng.uniform(0.4, 1)
    return x * 0.9
def gloop(d=1.2):  # Teer blubbert
    n = int(d * SR); s = np.zeros(n)
    for k in range(6):
        i = int(rng.uniform(0, d - 0.15) * SR); l = int(0.12 * SR); tt = np.arange(l) / SR; f = rng.uniform(90, 180) * (1 + tt * 4)
        s[i:i + l] += 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 25)
    return s
def bellow(d=1.0):  # Bison brüllt
    n = int(d * SR); tt = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(70 + 15 * np.sin(np.pi * tt / d)) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 10)) * (1 + 0.3 * rng.standard_normal(n))
    return 0.45 * lp(x, 0.15) / 3 * np.minimum(1, tt / 0.1) * np.minimum(1, (d - tt) / 0.3)
def cluck(d=0.5):  # Gackern: kurze, nasale Pulse
    out = np.zeros(int(d * SR))
    for k, t0 in enumerate([0, 0.11, 0.2, 0.34]):
        n = int(0.07 * SR); tt = np.arange(n) / SR; f = 520 + 140 * (k % 2); x = np.sign(np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 40) * (1 + 0.3 * rng.standard_normal(n)); i0 = int(t0 * SR); out[i0:i0 + n] += lp(x, 0.25)[:len(out) - i0] * 0.4
    return out
def sizzle(d=1.4):  # Dampf zischt
    n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = x - lp(x, 0.2); return 0.25 * x * np.minimum(1, tt / 0.15) * np.minimum(1, (d - tt) / 0.4)
CUES = [(0, 'dachs'), (0, 'löwe'), (0, 'könig'), (1, 'dick'), (2, 'packt'), (2, 'nacken'), (3, 'locker'), (3, 'umdrehen'), (4, 'zehnmal'), (4, 'schwerer'), (4, 'als'), (5, 'krallen'), (5, 'sekunden'),
        (6, 'bau'), (7, 'larven'), (7, 'wurzeln'), (7, 'skorpione'), (8, 'kobra'), (9, 'immun'), (10, 'nachts'), (10, 'schleicht'), (11, 'gestank'), (11, 'davonläuft'), (12, 'angst'), (12, 'giltst'), (12, 'heute')]
EX = [(1, 'löwenzähne'), (1, 'kaum'), (3, 'nase'), (4, 'schleudert'), (5, 'eingräbst'), (6, 'legt'), (6, 'wartet'), (7, 'frisst'), (8, 'beißt'), (9, 'kippst'), (9, 'wachst'), (9, 'frisst'), (11, 'würgend'), (12, 'furchtlosesten'), (13, 'honigdachs'), (13, 'gebaut')]
miss = [e for e in CUES + EX if WT(*e) == S[e[0]]['start'] and not re.sub(r'[^a-zäöüß]', '', S[e[0]]['words'][0]['w'].lower()).startswith(e[1])]
print('fehlend:', miss)
for e in CUES: addS(pop(), WT(*e), 0.7)
for k in range(5): addS(step(), WT(0, 'löwe') - 0.8 + k * 0.5, 0.35)
addS(roar(1.8), WT(0, 'könig'), 0.65)
addS(growl(0.9), WT(1, 'löwenzähne') - 0.2, 0.5); addS(flesh(), WT(1, 'löwenzähne') + 0.3, 0.4); addS(thud(), WT(1, 'kaum'), 0.5)
addS(whoosh(0.3), WT(2, 'packt') - 0.2, 0.5); addS(flesh(), WT(2, 'packt'), 0.6); addS(growl(1.2), WT(2, 'hält'), 0.45)
addS(scratch(0.6), WT(3, 'umdrehen'), 0.45); addS(whoosh(0.3), WT(3, 'nase') - 0.4, 0.5); addS(flesh(), WT(3, 'nase') - 0.1, 0.7); addS(roar(1.2), WT(3, 'nase') + 0.2, 0.6)
addS(whoosh(0.6), WT(4, 'schleudert'), 0.8); addS(thud(), WT(4, 'schleudert') + 1.0, 0.6)
for k in range(3): addS(hiss(0.25), WT(4, 'gras') + k * 0.15, 0.3)
for k in range(10): addS(scratch(0.12), WT(5, 'sekunden') - 0.3 + k * 0.16, 0.35)
addS(thud(), WT(6, 'legt') + 0.6, 0.45); addS(growl(1.6), WT(6, 'wartet'), 0.35)
for k in range(6): addS(munch(0.25), WT(7, 'frisst') + k * 0.35, 0.4)
for k in range(4): addS(munch(0.25), WT(7, 'skorpione') + 0.2 + k * 0.3, 0.45); addS(crack(), WT(7, 'skorpione') + 0.3, 0.35)
addS(hissC(1.2), WT(8, 'kobra') - 0.2, 0.55); addS(whoosh(0.25), WT(8, 'beißt') - 0.15, 0.5); addS(flesh(), WT(8, 'beißt'), 0.6); addS(yelp(), WT(8, 'beißt') + 0.2, 0.35)
addS(bubble(1.2), WT(9, 'körper'), 0.3); addS(thud(), WT(9, 'kippst') + 0.3, 0.5); addS(boing(), WT(9, 'wachst'), 0.35)
for k in range(5): addS(munch(0.25), WT(9, 'frisst') + k * 0.3, 0.45)
for k in range(5): addS(step(), WT(10, 'schleicht') - 0.4 + k * 0.55, 0.2); addS(growlC(1.0, 80), WT(10, 'bau'), 0.35)
addS(sizzle(2.0), WT(11, 'versprühst'), 0.45); addS(growlC(0.6, 140), WT(11, 'würgend'), 0.4)
for k in range(6): addS(step(), WT(11, 'davonläuft') + k * 0.3, 0.4 - k * 0.05)
addS(sparkle(), WT(12, 'furchtlosesten'), 0.6); addS(sparkle(), WT(13, 'honigdachs'), 0.6); addS(sparkle(), WT(13, 'gebaut'), 0.7)
# ---- Voice ----
w = wave.open('build/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
v = np.interp(np.arange(N) * (w.getframerate() / SR), np.arange(len(v)), v)
v = v / (np.abs(v).max() + 1e-9) * 0.9
env = lp(np.abs(v), 0.0008); duck = 1 - 0.45 * np.clip(env / (env.max() * 0.35 + 1e-9), 0, 1)
mus = mus / (np.abs(mus).max() + 1e-9)
mix = v + mus * 0.22 * duck + sfx * 0.55
mix = mix / np.abs(mix).max() * 0.95
o = wave.open('build/mix.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
m = wave.open('build/music_only.wav', 'wb'); m.setnchannels(1); m.setsampwidth(2); m.setframerate(SR); m.writeframes((mus * 0.9 * 32767).astype(np.int16).tobytes()); m.close()
print('ok', DUR)
