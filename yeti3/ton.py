# Musik + Geräusche + Stimme -> build/mix.wav
import os; src = open('../dachs/audio.py').read(); a = src.index("# ---- Musik"); b = src.index("nb = int(DUR / bar)"); c = src.index("# ---- SFX ----"); d = src.index("CUES = [")
exec(src[:a]); exec(src[a:b])
bpm = 106; beat = 60 / bpm; bar = 4 * beat; ch = [[62, 65, 69], [58, 62, 65], [60, 65, 69], [57, 61, 64]]  # dm B F A
def zupf(f, d=.35, v=.12): tt = np.arange(int(d * SR)) / SR; return v * (np.sin(2 * np.pi * f * tt) + .45 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 9) + .2 * np.sin(8 * np.pi * f * tt) * np.exp(-tt * 20)) * np.exp(-tt * 10) * np.minimum(1, tt / .003)
def bassd(v=.4): tt = np.arange(int(.3 * SR)) / SR; return v * np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-tt * 40)) / SR) * np.exp(-tt * 13)
for k in range(int(DUR / bar) + 1):
    c_ = ch[k % 4]; t0 = k * bar; voll = 2 <= k; add(pad([note(n) for n in c_], bar + .4, .05), t0)
    for q in range(8): add(zupf(note(c_[[0, 1, 2, 1, 0, 2, 1, 2][q]] + (12 if q in (2, 6) else 0)), v=.13 if q % 2 == 0 else .08), t0 + q * beat / 2)
    for q in (0, 1.5, 2.5): add(zupf(note(c_[0] - 24), .5, .30), t0 + q * beat)
    if voll: [add(bassd(), t0 + q * beat) for q in (0, 2)]; [add(lp(rng.standard_normal(1400), .9) * np.exp(-np.arange(1400) / 260) * .05, t0 + (q + .5) * beat) for q in range(4)]
mus *= np.minimum(1, t / .4) * np.minimum(1, (DUR - t) / 1.4); exec(src[c:d])
def wusch(d=.8, g=1): return whoosh(d) * g
def bumm(): n = int(1.6 * SR); tt = np.arange(n) / SR; return 1.1 * np.sin(2 * np.pi * np.cumsum(30 + 55 * np.exp(-tt * 9)) / SR) * np.exp(-tt * 2.6) + .5 * lp(rng.standard_normal(n), .03) * np.exp(-tt * 4)
def herz(): n = int(.5 * SR); tt = np.arange(n) / SR; return .9 * np.sin(2 * np.pi * 48 * tt) * np.exp(-tt * 12) + .6 * np.where(tt > .18, np.sin(2 * np.pi * 42 * (tt - .18)) * np.exp(-np.maximum(tt - .18, 0) * 13), 0)
def tapp(g=1): n = int(.55 * SR); tt = np.arange(n) / SR; return g * (.8 * np.sin(2 * np.pi * np.cumsum(38 + 50 * np.exp(-tt * 28)) / SR) * np.exp(-tt * 9) + .35 * lp(rng.standard_normal(n), .06) * np.exp(-tt * 16))
def bruell(d=2.2, f0=62, g=1.):  # T-Rex: tiefes Brüllen mit rauer Kehle
    n = int(d * SR); tt = np.arange(n) / SR; u = tt / d; f = f0 * (1 + .55 * np.sin(np.pi * u**.7)) * (1 + .05 * lp(rng.standard_normal(n), .002) * 40 * .2); p = np.cumsum(f) / SR; x = sum((2 * ((p * k) % 1) - 1) / k for k in (1, 1.5, 2.02, 3.01)); x = np.tanh(2.2 * x * (1 + .5 * np.sin(2 * np.pi * 27 * tt))); r = lp(rng.standard_normal(n), .18) * 1.1
    return g * lp(x * .6 + r, .16) * np.minimum(1, tt / .12) * np.minimum(1, (d - tt) / (.45 * d))
def schnauf(d=.5): n = int(d * SR); tt = np.arange(n) / SR; return .5 * (lambda q: q - lp(q, .05))(lp(rng.standard_normal(n), .35)) * np.sin(np.pi * tt / d)**1.5
def knack(): n = int(.5 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n) * np.exp(-tt * 55) * 1.3 + .9 * np.sin(2 * np.pi * 120 * tt) * np.exp(-tt * 22); [x.__setitem__(slice(i, i + 900), x[i:i + 900] + rng.standard_normal(900) * np.exp(-np.arange(900) / 160) * .7) for i in (np.array([.05, .09, .16, .24]) * SR).astype(int)]; return x
def schritte(i, a, b, dt, g): [addS(tapp(), q, g) for q in np.arange(S[i]['start'] + a, S[i]['start'] + b, dt)]
W_ = lambda i, w: WT(i, w)
A = lambda i, u: S[i]['start'] + u * ((S[i + 1]['start'] if i + 1 < len(S) else DUR) - S[i]['start'])
def zisch(d=1.0, g=1.): n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = x - lp(x, .30); return g * .30 * x * np.sin(np.pi * tt / d)**.8 * (1 + .35 * np.sin(2 * np.pi * 31 * tt))
def platsch(g=1.): n = int(1.3 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); return g * (1.0 * lp(x, .25) * np.exp(-tt * 5) * np.minimum(1, tt / .015) + .5 * np.sin(2 * np.pi * np.cumsum(60 + 70 * np.exp(-tt * 18)) / SR) * np.exp(-tt * 6))
def klirr(g=1.): n = int(1.0 * SR); tt = np.arange(n) / SR; return g * .30 * sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) for f, d in ((1130, 5), (1874, 7), (2630, 9), (3410, 13), (4780, 18))) + g * .4 * rng.standard_normal(n) * np.exp(-tt * 90)
def klinge(): n = int(.8 * SR); tt = np.arange(n) / SR; return .14 * sum(np.sin(2 * np.pi * f * tt) for f in (2310, 3470, 5120)) * np.exp(-tt * 5) * np.minimum(1, tt / .02)
def kratz(d=.5): n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = lp(x, .7) - lp(x, .4); return .5 * x * np.sin(np.pi * tt / d) * (1 + np.sin(2 * np.pi * 47 * tt)) + .10 * np.sin(2 * np.pi * (2100 + 900 * tt / d) * tt) * np.sin(np.pi * tt / d)
def feuer(d=2.): n = int(d * SR); tt = np.arange(n) / SR; x = lp(rng.standard_normal(n), .05) * .8; k = (rng.random(n) > .9994) * rng.random(n) * 2.; return (x + lp(k, .5)) * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .3)
def blubb(q, n=3, g=.5): [addS(bubble(1.2), q + .5 * k, g) for k in range(n)]
def rums(q, g=1.): addS(wusch(.6), q - .32, .9 * g); addS(bumm(), q, 1.1 * g); addS(flesh(), q, .6 * g)
def prall(q, g=1.): addS(wusch(.45), q - .30, .9 * g); addS(bumm(), q, .9 * g); addS(flesh(), q, .55 * g)
def knurr(q, d=1.2, g=.5, f=84): addS(bruell(d, f), q, g)
def rascheln(d=.6, g=1.): n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = lp(x, .6) - lp(x, .2); return g * .30 * x * np.sin(np.pi * tt / d) * (.6 + .4 * np.sin(2 * np.pi * 13 * tt + 3 * np.sin(2 * np.pi * 3 * tt)))
def galopp(a, b, g=.5, dt=.33): [addS(tapp(), a + dt * k + o, g * v) for k in range(max(0, int((b - a) / dt))) for o, v in ((0, 1.), (.07, .7), (.16, .85))]
def grollen(d=1.6, g=1.): n = int(d * SR); tt = np.arange(n) / SR; p = 2 * np.pi * np.cumsum(27 + 5 * np.sin(2 * np.pi * .7 * tt)) / SR; return g * .55 * np.tanh(sum(np.sin(k * p) / k**.6 for k in range(1, 8))) * np.sin(np.pi * tt / d)**.7
def gang(i, dt=.55, g=.55, a=.25, b=None): [addS(tapp(), q, g) for q in np.arange(S[i]['start'] + a, (S[i + 1]['start'] if b is None else b) - .15, dt)]
def fauch(d=.9, g=1.): n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = lp(x, .75) - lp(x, .35); return g * .42 * x * np.minimum(1, tt / .06) * np.exp(-tt * 1.6 / d) * (1 + .2 * np.sin(2 * np.pi * 23 * tt))
def fiep(g=1.): n = int(.42 * SR); tt = np.arange(n) / SR; f = np.interp(tt / .42, [0, .3, .7, 1], [1250, 1900, 1700, 1100]); p = 2 * np.pi * np.cumsum(f) / SR; return g * .20 * (np.sin(p) + .25 * np.sin(2 * p)) * np.sin(np.pi * tt / .42)**.8   # Capybara pfeift
def kau(q, g=.5): addS(flesh(), q, g * .7); addS(gloop(.4), q + .03, g * .5)
def laub(q, g=1.): addS(rascheln(.35), q - .03, 1.6 * g); addS(knack(), q, .8 * g)
def leise(i, a, b, dt=.62, g=.25): [addS(rascheln(.4), q, g * 2) for q in np.arange(S[i]['start'] + a, S[i]['start'] + b, dt)]
def plopp(f=420, g=.5): tt = np.arange(int(.14 * SR)) / SR; return g * np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * tt / .14)) / SR) * np.exp(-tt * 22)
def gummi(d=.7, a=140, b=420, g=.35): tt = np.arange(int(d * SR)) / SR; f = a + (b - a) * tt / d + 14 * np.sin(2 * np.pi * 9 * tt); return g * np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / d)**.6
def quiek(g=.25): tt = np.arange(int(.28 * SR)) / SR; return g * np.sin(2 * np.pi * np.cumsum(900 + 700 * np.sin(np.pi * tt / .28)) / SR) * np.sin(np.pi * tt / .28)
def gacker(q, n=4, g=.30):  # Huhn gackert
    for k in range(n): d = .11 if k < n - 1 else .34; tt = np.arange(int(d * SR)) / SR; f = (520 + 60 * (k % 2)) * (1 + (.55 if k == n - 1 else .15) * np.sin(np.pi * tt / d)); addS(g * np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR) + .8 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / d)**.5, q + .17 * k)
def lauf(i, a, b, dt, g=.45): [addS(tapp(), q, g) for q in np.arange(S[i]['start'] + a, S[i]['start'] + b, dt)]
def schrei(q, g=.6, d=.9): addS(bruell(d, 190), q, g)
ENDE = lambda i: S[i + 1]['start'] if i + 1 < len(S) else DUR
for i in range(1, len(S)): addS(wusch(.45), S[i]['start'] - .22, .35)
# ---- Yeti-Geräusche
def affe(q, n=3, g=.28):  # Affe ruft: uh uh ah
    for k in range(n): d = .15 if k < n - 1 else .30; tt = np.arange(int(d * SR)) / SR; f = (430 + 90 * k) * (1 + .35 * np.sin(np.pi * tt / d)); addS(g * np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / d)**.6, q + .20 * k)
def wind(d=2., g=1.): n = int(d * SR); tt = np.arange(n) / SR; x = lp(rng.standard_normal(n), .06 ); return g * .9 * x * np.sin(np.pi * tt / d)**.7 * (1 + .4 * np.sin(2 * np.pi * .9 * tt))
def knirsch(g=1.): n = int(.26 * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = lp(x, .5) - lp(x, .12); return g * .55 * x * np.sin(np.pi * tt / .26)**.6 * (.5 + .5 * (rng.random(n) > .5))
def tritte(i, a, b, dt, g=.7): [(addS(knirsch(), q, g), addS(tapp(), q, g * .5)) for q in np.arange(S[i]['start'] + a, S[i]['start'] + b, dt)]
def klapper(q, d, g=.14): [addS(plopp(900 + 60 * (k % 3), g), q + .075 * k) for k in range(int(d / .075))]
def eisk(q, g=1.): addS(klirr(), q, .8 * g); addS(knack(), q, .7 * g); addS(klinge(), q + .05, .6 * g)
L_ = lambda i: ENDE(i) - S[i]['start']
# Echter Klang statt Comic-Geräusche
gummi = lambda *a: rascheln(min(.8, a[0])) * .9
pop = lambda *a: knirsch() * .3
sparkle = lambda *a: np.zeros(200)
quiek = lambda *a: rascheln(.2) * .5
plopp = lambda *a: knirsch() * .5
addS(wusch(.5), .05, .8); addS(bumm(), .55, .6); addS(knirsch(), .55, 1.); affe(.72, 3); q = W_(0, 'landet'); klapper(q, W_(0, 'nacht') - q - .1); eisk(W_(0, 'nacht'), 1.); addS(pop(), W_(0, 'eis'), .8); addS(sparkle(), W_(0, 'eis'), .5)
addS(wind(2.6), S[1]['start'], .8); klapper(S[1]['start'] + .1, L_(1) - .4); addS(gummi(1.2, 500, 160, .18), W_(1, 'grad') - 1.1)
q = W_(2, 'langes'); [(addS(gummi(.3, 180 + 80 * k, 400 + 90 * k, .30), q - .2 + .36 * k), addS(rascheln(.3), q - .2 + .36 * k, .8)) for k in range(3)]; addS(pop(), W_(2, 'fell') + .1, .6)
addS(sparkle(), S[3]['start'] + .1, .6); affe(W_(3, 'warm') + .2, 2, .15)
[(addS(knirsch(), q, .8), addS(rascheln(.4), q, .7)) for q in np.arange(S[4]['start'] + .1, ENDE(4) - .2, .48)]; addS(schnauf(.5), W_(4, 'kaum'), .6)
addS(wusch(.5), W_(5, 'zwei') - .2, .7); q = W_(5, 'füße'); [(addS(gummi(.4, 130 + 60 * k, 380 + 70 * k, .35), q + .1 + .45 * k), addS(pop(), q + .42 + .45 * k, .4)) for k in range(3)]
tritte(6, .05, L_(6), .285, .8); affe(W_(6, 'obendrüber'), 3, .18)
addS(wind(2.8), S[7]['start'], .7); klapper(S[7]['start'] + .6, L_(7) - .9); addS(zisch(1.6), W_(7, 'kühlt') - .1, .5)
a_, b_ = W_(8, 'wächst') - .15, W_(8, 'groß'); [(addS(gummi(.35, 110 + 45 * k, 300 + 60 * k, .36), a_ + (b_ - a_) * k / 5), addS(tapp(), a_ + (b_ - a_) * k / 5 + .2, .4 + .12 * k)) for k in range(5)]; addS(bumm(), b_ + .05, 1.)
tritte(9, .1, W_(9, 'weitem') - S[9]['start'] - .2, .63, .5); addS(pop(), W_(9, 'sieht'), .6); addS(quiek(.22), W_(9, 'sieht') + .08); addS(wusch(.6), W_(9, 'weitem'), .8); galopp(W_(9, 'weitem'), ENDE(9), .4, .24)
q = W_(10, 'fell'); addS(zisch(1.2), q, .6); addS(sparkle(), W_(10, 'weiß'), .7); galopp(W_(10, 'praktisch') - .2, W_(10, 'unsichtbar'), .25, .3); [kau(W_(10, 'unsichtbar') + .2 + .25 * k, .3) for k in range(3)]
addS(wind(3.), S[11]['start'], .6); q = W_(11, 'keuchst') - .15; tritte(11, .25, q - S[11]['start'], max(.3, (q - S[11]['start'] - .1) / 3), .8); [addS(schnauf(.4), k, .9) for k in np.arange(q, ENDE(11) - .2, .48)]
q = W_(12, 'riesige'); addS(gummi(.7, 90, 300, .42), q - .2); addS(schnauf(.7), q - .1, .8); addS(pop(), W_(12, 'brust'), .7); [addS(tapp(), k, 1.) for k in np.arange(W_(12, 'brust') + .2, ENDE(12) - .1, .166)]
knurr(S[13]['start'] + .05, 1.5, 1., 88); addS(bumm(), S[13]['start'] + .1, .9); addS(wusch(.8), S[13]['start'] + .1, .8)
rums(S[14]['start'] + .36, 1.); addS(knirsch(), S[14]['start'] + .36, 1.2); q = W_(14, 'bergsteiger'); addS(wusch(.3), q, .5); addS(klinge(), q + .22, .6); addS(knirsch(), q + .22, .7); q = W_(14, 'fußabdruck'); addS(plopp(1500, .5), q); addS(klinge(), q + .02, .7)
addS(pop(), S[15]['start'] + .05, .7); addS(wusch(.5), W_(15, 'aber') - .2, .6); [addS(wusch(.5), q, .35) for q in np.arange(W_(15, 'aber') + .4, ENDE(15) - .4, .8)]; addS(plopp(500, .4), W_(15, 'meister') + .1)
addS(wusch(.4), S[16]['start'] + .1, .5); addS(sparkle(), W_(16, 'haare'), .4); addS(wusch(.4), W_(16, 'aber') - .15, .6); knurr(W_(16, 'bären') + .1, 1., .6, 70)
[blubb(q, 2, .35) for q in np.arange(S[17]['start'] + .2, ENDE(17) - .5, .9)]; addS(platsch(.4), S[17]['start'] + .1, .6); addS(sparkle(), W_(17, 'grinst'), .5)
q = W_(18, 'yeti'); knurr(q - .15, 1.5, 1., 88); addS(bumm(), q - .05, 1.); addS(sparkle(), q, .7)
if not os.path.exists('build/voice.wav') or os.environ.get('OHNE'): w0 = wave.open('build/voice.wav', 'wb'); w0.setnchannels(1); w0.setsampwidth(2); w0.setframerate(SR); w0.writeframes(np.zeros(N, np.int16).tobytes()); w0.close()
import re, subprocess
M1 = 'mix = v + mus * 0.24 * duck + sfx * 0.55'
M2 = '''fx = np.tanh(sfx * .55 / .5) * .5 * (1 - .65 * np.clip(env / (env.max() * .35 + 1e-9), 0, 1)); mix = v + mus * .24 * duck + fx
sp = env > env.max() * .2; r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[sp]**2)) + 1e-9); print(f'beim Sprechen dB: Stimme {r(v):.1f} Musik {r(mus * .24 * duck):.1f} Effekte {r(fx):.1f}')'''
exec(src[src.index("# ---- Voice"):].replace('mus * 0.22 * duck', 'mus * 0.24 * duck').replace('v = v / (np.abs(v).max() + 1e-9) * 0.9', 'v = v / max(np.abs(v).max(), .05) * 0.9').replace(M1, M2))
# Lautheit wie auf TikTok üblich: Stimme trägt, Effekte werden begrenzt statt alles leise zu drücken
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/mix.wav', '-af', 'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=1', '-c:a', 'pcm_s16le', 'build/mix_k.wav'], check=True)
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-i', p, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
g = -14.5 - lufs('build/mix_k.wav')
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/mix_k.wav', '-af', f'volume={g:.2f}dB,aresample=176400,alimiter=limit=0.84:attack=4:release=60:level=false,aresample=44100', '-c:a', 'pcm_s16le', 'build/mix.wav'], check=True); g += -14.5 - lufs('build/mix.wav')
print('Lautheit', lufs('build/mix.wav'))
