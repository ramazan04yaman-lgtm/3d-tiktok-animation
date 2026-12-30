# Urzeit-Musik (Trommeln, tief) + Geräusche + Stimme -> build/mix.wav
import os; src = open('../dachs/audio.py').read(); a = src.index("# ---- Musik"); b = src.index("nb = int(DUR / bar)"); c = src.index("# ---- SFX ----"); d = src.index("CUES = [")
exec(src[:a]); exec(src[a:b])
bpm = 112; beat = 60 / bpm; bar = 4 * beat; ch = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [52, 56, 59]]  # am F C E, verspielt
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
for i in range(1, len(S)): addS(wusch(.45), S[i]['start'] - .22, .35)
addS(platsch(1.), .05, 1.); blubb(.6, 4, .4); q = W_(0, 'mitter'); knurr(q - .5, 1.2, .7, 66); addS(quiek(), q + .2)
q = W_(1, 'anleuchtet'); addS(plopp(300), q); addS(klinge(), q + .05, .5); [addS(sparkle(), W_(1, 'glitzern') + .55 * k, .45) for k in range(3)]
q = W_(2, 'schwarz'); addS(gummi(1.1, 380, 120), q - .7); addS(pop(), q + .45, .5)
addS(wusch(1.5), S[3]['start'] + .3, .7); knurr(S[3]['start'] + .5, 1.0, .35, 74)
q = W_(4, 'nichts'); addS(grollen(1.1), q - .1, .9)
q = W_(5, 'angel'); addS(gummi(.9, 160, 520), q - .3); addS(pop(), q + .6, .6); [addS(plopp(500 + 60 * (k % 7), .22), W_(5, 'leuchtende') + .11 * k) for k in range(12)]; addS(sparkle(), W_(5, 'laterne'), .7)
[addS(plopp(360 + 40 * k, .25), S[6]['start'] + .3 + .3 * k) for k in range(5)]
[(addS(plopp(240, .6), W_(7, w)), addS(gummi(.25, 500, 300, .25), W_(7, w) + .05)) for w in ('goldfischmaul', 'rutscht')]; addS(wusch(.5), W_(7, 'wieder'), .7)
q = W_(8, 'riesig'); addS(gummi(1.2, 90, 300, .45), q - .8); addS(bumm(), q + .15, .6); [addS(klinge(), W_(8, 'zähne') + .13 * k, .35) for k in range(6)]
q = W_(9, 'rein'); addS(plopp(300, .5), q); addS(knack(), q + .32, .9); addS(bumm(), q + .32, .6); [kau(q + .8 + .33 * k, .5) for k in range(3)]
addS(grollen(1.8), S[10]['start'] + .3, .4)
q = W_(11, 'magen'); addS(gummi(.9, 120, 330), q - .3); q = W_(11, 'größer'); addS(gloop(.9), q, .9); addS(gummi(1.0, 90, 240, .4), q + .1); addS(bumm(), q + .15, .6)
q = W_(12, 'mahlzeit'); addS(bruell(.6, 95), q + .1, .5); blubb(q + .4, 3, .4)
q = W_(13, 'partner'); addS(plopp(520), q); addS(gummi(.8, 420, 180, .25), S[14]['start'] - .9)
q = W_(14, 'fest'); [addS(plopp(600, .2), S[14]['start'] + .2 * k) for k in range(6)]; addS(knack(), q, .6); addS(quiek(.2), q + .05); [addS(plopp(500 + 90 * k, .25), q + .5 + .25 * k) for k in range(5)]
addS(pop(), S[15]['start'] + .25, .6); addS(sparkle(), S[15]['start'] + .4, .4)
q = W_(16, 'albtraum'); addS(bruell(1.6, 58), q - .1, 1.1); addS(bumm(), q, 1.); addS(quiek(.35), q + .3); addS(wusch(.7), q + .45, 1.)
q = W_(17, 'anglerfisch'); addS(bumm(), q - .05, 1.); addS(sparkle(), q, .7); blubb(q + .3, 3, .4)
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
