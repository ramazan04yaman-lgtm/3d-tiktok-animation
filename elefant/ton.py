# Urzeit-Musik (Trommeln, tief) + Geräusche + Stimme -> build/mix.wav
import os; src = open('../dachs/audio.py').read(); a = src.index("# ---- Musik"); b = src.index("nb = int(DUR / bar)"); c = src.index("# ---- SFX ----"); d = src.index("CUES = [")
exec(src[:a]); exec(src[a:b])
bpm = 96; beat = 60 / bpm; bar = 4 * beat; ch = [[50, 53, 57], [46, 50, 53], [48, 53, 57], [45, 49, 52]]  # Dm B F A
def tom(f=62, d=.7, v=.5): tt = np.arange(int(d * SR)) / SR; return v * np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-tt * 25))) / SR) * np.exp(-tt * 6)
def saite(f, d=.22, v=.10): tt = np.arange(int(d * SR)) / SR; x = 2 * ((f * tt) % 1) - 1 + .6 * (2 * ((f * 1.005 * tt) % 1) - 1); return v * lp(x, .12) * np.exp(-tt * 9) * np.minimum(1, tt / .006)
WE = S[12]['start']  # ab hier (Angriff) wird die Musik größer
for k in range(int(DUR / bar) + 1):
    c_ = ch[k % 4]; t0 = k * bar; gross = t0 >= WE - .5; add(pad([note(n) for n in c_], bar + .5, .11), t0); add(pad([note(c_[0] - 12), note(c_[0] - 24)], bar + .4, .13), t0)
    for q in range(8): add(saite(note(c_[[0, 0, 2, 0, 1, 0, 2, 1][q]] - 12 + (12 if gross and q % 2 else 0)), v=.10 if not gross else .13), t0 + q * beat / 2)
    for q in ((0, 2.5) if not gross else (0, 1.5, 2, 3, 3.5)): add(tom(58 if q == 0 else 78, v=.55 if gross else .4), t0 + q * beat)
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
def tröte(d=1.7, g=1.):  # Elefant trompetet: gepresster Blechton mit Rauheit
    n = int(d * SR); tt = np.arange(n) / SR; f = np.interp(tt / d, [0, .12, .35, .7, 1], [330, 520, 610, 570, 380]) * (1 + .018 * np.sin(2 * np.pi * 6.5 * tt)) * (1 + .012 * lp(rng.standard_normal(n), .02) * 8); p = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * p) * a for k, a in ((1, .5), (2, .8), (3, .7), (4, .5), (5, .32), (6, .2), (8, .1))); x = np.tanh(1.8 * x * (1 + .35 * np.sin(2 * np.pi * 43 * tt))) + .15 * lp(rng.standard_normal(n), .5); return g * .28 * x * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .35)
def grollen(d=1.6, g=1.): n = int(d * SR); tt = np.arange(n) / SR; p = 2 * np.pi * np.cumsum(27 + 5 * np.sin(2 * np.pi * .7 * tt)) / SR; return g * .55 * np.tanh(sum(np.sin(k * p) / k**.6 for k in range(1, 8))) * np.sin(np.pi * tt / d)**.7
def gang(i, dt=.55, g=.55, a=.25, b=None): [addS(tapp(), q, g) for q in np.arange(S[i]['start'] + a, (S[i + 1]['start'] if b is None else b) - .15, dt)]
q = S[0]['start']; addS(wusch(1.1), q - .1, .8); [addS(flesh(), q + .10 + .13 * k, .28) for k in range(7)]; addS(bumm(), q + 1.1, .9); gang(0, .62, .8, 1.2); q = W_(0, 'löwe') - .1; addS(grollen(1.4), q - .5, .8); addS(yelp(), q + .25, .25); addS(rascheln(.8), q + .2, .9)
addS(grollen(1.6), W_(1, 'kopf') - .2, .5); q = W_(1, 'maul'); [addS(schnauf(.35), q + .7 * k, .7) for k in range(3)]
q = W_(2, 'nase') - .1; addS(wusch(1.2), q, .9); addS(sparkle(), q + .1, .4); addS(gloop(1.0), q, .4); q = W_(2, 'zehn'); [addS(flesh(), q + .22 * k, .16) for k in range(4)]; q = W_(2, 'keinem') - .1; addS(rascheln(.4), q, 1.); addS(munch(.9), q + .9, .5)
addS(sizzle(2.2), S[3]['start'] + .4, .45); [addS(schnauf(.45), S[3]['start'] + .3 + .62 * k, .8) for k in range(4)]; gang(3, .8, .5)
q = W_(4, 'ohren') - .35; addS(wusch(.8), q, 1.); addS(sparkle(), q + .1, .4); [addS(wusch(.55), W_(4, 'adern') + .60 * k, .55) for k in range(4)]; addS(sizzle(1.2), W_(4, 'kühlen') - .2, .3)
q = W_(5, 'tonnen') - .1; (addS(wusch(.5), q - .4, .8), addS(bumm(), q, 1.4), addS(crackB(), q, .8), addS(knack(), q + .03, .6)); q += 1.15; (addS(bumm(), q, 1.2), addS(crackB(), q, .5)) if q < S[6]['start'] else None
q = W_(6, 'polster') - .1; addS(boing(), q, .28); addS(pop(), q + .05, .5); addS(gloop(.8), q + .5, .4); [addS(lp(tapp(), .02), x, .25) for x in np.arange(W_(6, 'plötzlich'), S[7]['start'] - .2, .62)]
q = W_(7, 'dürre') - .1; addS(bumm(), q, .8); addS(sizzle(2.4), q + .1, .5); blubb(q + .3, 4, .35)
addS(wusch(2.2), S[8]['start'], .7); gang(8, .6, .6, .5); addS(wusch(1.8), W_(8, 'staub') - .6, .8)
[addS(bumm(), W_(9, w), .55) for w in ('einen', 'zwei', 'drei')]; gang(9, .6, .45, .2)
gang(10, .62, .4); knurr(S[10]['start'] + .2, 1.6, .55, 88); knurr(W_(10, 'warten') - .1, 1.5, .5, 74); [addS(herz(), W_(10, 'warten') + .62 * k, .5) for k in range(3)]
addS(wusch(1.4), S[11]['start'], .5)
q = W_(12, 'plötzlich') - .1; addS(bumm(), q, .7); q = W_(12, 'gräbt') - .3; [(addS(kratz(.35), q + .62 * k, .30), addS(rascheln(.4), q + .15 + .62 * k, .9)) for k in range(3)]
q = W_(13, 'loch') - .2; blubb(q, 4, .8); addS(platsch(.5), W_(13, 'wasser'), .6); addS(sparkle(), W_(13, 'wasser'), .6)
addS(sparkle(), S[14]['start'], .5); addS(tröte(.6, .5), W_(14, 'kalb') + .1, .35); blubb(W_(14, 'getrunken'), 3, .5)
[addS(herz(), S[15]['start'] + .1 + .8 * k, .55) for k in range(4)]; addS(sparkle(), W_(15, 'erinnert'), .5)
addS(wusch(1.4), S[16]['start'], .8); q = W_(16, 'elefanten'); addS(bumm(), q - .05, 1.2); addS(tröte(1.6), q + .05, .75); addS(sparkle(), q, .4)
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
