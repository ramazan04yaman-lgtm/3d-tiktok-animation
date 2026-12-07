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
def trumpet(d=1.0):  # Elefant trompetet
    n = int(d * SR); tt = np.arange(n) / SR; f = 330 + 160 * np.sin(np.pi * np.minimum(1, tt / (d * 0.7))) + 10 * np.sin(2 * np.pi * 9 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 10)); return 0.25 * np.tanh(2 * x) * np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.3)
for e in [(0, 'adler'), (0, 'küken'), (0, 'hase'), (1, 'elefant'), (1, 'tausend'), (2, 'wächst'), (2, 'fußballfeld'), (2, 'schatten'), (3, 'kaum'), (3, 'staub'), (4, 'klippe'), (4, 'fallen'), (4, 'wind'),
          (5, 'rund'), (5, 'halt'), (6, 'haken'), (6, 'säbel'), (6, 'schleifpapier'), (7, 'schaukelt'), (7, 'seite'), (8, 'bauch'), (8, 'steuerruder'), (9, 'weit'), (9, 'sprint'), (10, 'kaum'), (10, 'aufwinden'), (10, 'aufzug'),
          (11, 'baumstämmen'), (11, 'satt'), (12, 'nie'), (12, 'persien'), (12, 'sindbad'), (13, 'neuseeland'), (13, 'tatsächlich'), (13, 'mensch'), (14, 'vogel')]:
    addS(pop(), WT(*e), 0.8)
addS(screech(), S[0]['start'] + 0.3, 0.5); addS(trumpet(1.0), WT(0, 'elefanten'), 0.35); addS(whoosh(0.8), WT(2, 'wächst'), 0.5); addS(screech(1.2), WT(2, 'fußballfeld') + 0.4, 0.35)
t = S[3]['start'] + 0.4
while t < S[3]['end']: addS(flap(), t, 0.6); t += 1 / 1.3
addS(thud(), WT(3, 'staub'), 0.4); addS(whoosh(0.9), WT(4, 'fallen'), 0.7); addS(whoosh(1.2), WT(4, 'wind'), 0.5); addS(scratch(0.8), WT(5, 'krallen'), 0.5); addS(trumpet(0.8), WT(5, 'halt'), 0.4)
addS(whoosh(0.6), WT(6, 'haken'), 0.4); addS(scratch(0.6), WT(6, 'schuppen'), 0.4); addS(trumpet(1.2), WT(7, 'schaukelt'), 0.4)
for i in [7, 8, 9]:
    t = S[i]['start'] + 0.2
    while t < S[i]['end']: addS(flap(), t, 0.4 if i != 9 else 0.55); t += 1 / (1.2 if i == 7 else 1.0 if i == 8 else 1.15)
addS(whoosh(1.5), WT(10, 'aufwinden'), 0.35); addS(screech(), WT(11, 'oben'), 0.4); addS(sparkle(), WT(11, 'satt'), 0.5); addS(screech(), WT(13, 'haastadler'), 0.3); addS(screech(1.2), WT(14, 'vogel') - 0.3, 0.4)
addS(sparkle(), WT(14, 'gebaut'), 0.7)
# ---- Voice ----
w = wave.open('build/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
v = np.interp(np.arange(N) * (w.getframerate() / SR), np.arange(len(v)), v)
v = v / (np.abs(v).max() + 1e-9) * 0.9
env = lp(np.abs(v), 0.0008); duck = 1 - 0.45 * np.clip(env / (env.max() * 0.35), 0, 1)
mus = mus / (np.abs(mus).max() + 1e-9)
mix = v + mus * 0.22 * duck + sfx * 0.55
mix = mix / np.abs(mix).max() * 0.95
o = wave.open('build/mix.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
m = wave.open('build/music_only.wav', 'wb'); m.setnchannels(1); m.setsampwidth(2); m.setframerate(SR); m.writeframes((mus * 0.9 * 32767).astype(np.int16).tobytes()); m.close()
print('ok', DUR)
