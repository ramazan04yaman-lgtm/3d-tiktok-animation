# Urzeit-Musik (Trommeln, tief) + Geräusche + Stimme -> build/mix.wav
import os; src = open('../dachs/audio.py').read(); a = src.index("# ---- Musik"); b = src.index("nb = int(DUR / bar)"); c = src.index("# ---- SFX ----"); d = src.index("CUES = [")
exec(src[:a]); exec(src[a:b])
bpm = 96; beat = 60 / bpm; bar = 4 * beat; ch = [[50, 53, 57], [46, 50, 53], [48, 53, 57], [45, 49, 52]]  # Dm B F A
def tom(f=62, d=.7, v=.5): tt = np.arange(int(d * SR)) / SR; return v * np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-tt * 25))) / SR) * np.exp(-tt * 6)
def saite(f, d=.22, v=.10): tt = np.arange(int(d * SR)) / SR; x = 2 * ((f * tt) % 1) - 1 + .6 * (2 * ((f * 1.005 * tt) % 1) - 1); return v * lp(x, .12) * np.exp(-tt * 9) * np.minimum(1, tt / .006)
WE = S[7]['start']  # ab hier (Angriff) wird die Musik größer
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
def schlag(q, g=1.): addS(wusch(.5), q - .28, 1.2 * g); addS(klinge(), q - .15, .6 * g); addS(flesh(), q, 1.1 * g); addS(bumm(), q, .7 * g)
q = W_(0, 'hieb') + .12; addS(platsch(), S[0]['start'], .6); addS(zisch(1.4), A(0, .20), .8); addS(bruell(1.0, 96), q - 1.3, .45); addS(zisch(.7), q - .6, .8); schlag(q); addS(platsch(), q + .8, .8); addS(pop(), W_(0, 'herkules'), .6)
addS(wusch(.6), S[1]['start'], .5); [addS(herz(), S[1]['start'] + .1 + .55 * k, .8 - .1 * k) for k in range(6)]; [addS(boing(), W_(1, 'drücken') + .12 * k, .18) for k in range(3)]; addS(flesh(), W_(1, 'sofort'), .7); addS(pop(), W_(1, 'muskelringe'), .6); addS(pop(), W_(1, 'eidechse') + .45, .9); [addS(boing(), W_(1, 'eidechse') + .6 + .3 * k, .16) for k in range(5)]
[addS(wusch(.7), A(2, u), .5) for u in (.05, .3, .55)]; addS(klinge(), W_(2, 'schlag') - .2, .9); [addS(herz(), A(2, .1 + .15 * k), .6) for k in range(6)]
addS(sparkle(), W_(3, 'stammzellen') - .3, .5); addS(wusch(.5), W_(3, 'wie') - .15, .5); addS(pop(), W_(3, 'plattwurm'), .6); addS(sparkle(), W_(3, 'neuer') - .2, .5); addS(bruell(1.1, 92), W_(3, 'nachwächst') + .1, .7)
schlag(W_(4, 'schlägt') + .25); addS(platsch(), W_(4, 'schlägt') + 1.05, .6); addS(sparkle(), W_(4, 'schlägt') + .85, .3); addS(zisch(.8), W_(4, 'jedes') - .9, .7); schlag(W_(4, 'jedes') + .10); addS(platsch(), W_(4, 'jedes') + .9, .6)
q = W_(5, 'zwei') - .15; addS(sparkle(), q - .4, .4); addS(pop(), q, .8); addS(pop(), q + .22, .8); addS(bruell(.9, 96), q + .4, .5); [addS(platsch(), W_(5, 'bald') + .05 + .2 * k, .45) for k in range(5)]; [addS(zisch(.6), W_(5, 'bald') + .3 + .25 * k, .5) for k in range(4)]; addS(bruell(1.5, 74), W_(5, 'neun') - .2, .7)
[addS(growl(.9), A(6, u), .5) for u in (.05, .3)]; q = W_(6, 'vorne') + .15; addS(wusch(.8), q, 1.1); addS(platsch(), q + .6, 1.5); addS(platsch(), q + .75, 1.2); addS(bumm(), q + .6, 1.3)
[addS(tapp(), W_(7, 'vier') + .55 * k, .9) for k in range(5)]; [addS(bumm(), W_(7, 'vier') + 1.1 * k, .4) for k in range(3)]; addS(wusch(1.1), W_(7, 'dicken') - .3, 1.1); addS(wusch(1.1), W_(7, 'dicken') + .9, .9); addS(platsch(), W_(7, 'dicken') + .2, .5)
for w, o in (('schild', .2), ('zähne', .1), ('rutschen', .1), ('metall', .05)): q = W_(8, w) + o; addS(growl(.6), q - .5, .4); addS(klirr(), q, .8); addS(bumm(), q, .5); addS(kratz(), q + .05, .8)
q = W_(9, 'gift') - .15; addS(zisch(.9), q - .8, 1.0); addS(wusch(1.0), q, 1.0); addS(sizzle(1.6), q + .3, .6); addS(flesh(), q + .34, .7); addS(yelp(), q + .45, .3); addS(klirr(), q + 1.0, .3)
q = W_(10, 'verbrannte') + .1; addS(wusch(.7), W_(10, 'fackel') - .5, .8); addS(feuer(4.2), W_(10, 'fackel') - .4, .7); addS(sizzle(1.5), q, .8); addS(bruell(1.3, 88), q + .1, .65); [addS(zisch(.6), A(10, u), .5) for u in (.2, .45)]
q = W_(11, 'tauchst') + .1; [addS(platsch(), q + .62 + .14 * k, .8 - .1 * k) for k in range(4)]; addS(bubble(1.4), q + 1.0, .6); q = W_(11, 'erlischt') - .10; addS(wusch(.7), q - .65, .9); addS(platsch(), q, .8); addS(sizzle(1.4), q, 1.0)
[addS(herz(), A(12, .02) + .6 * k, .6 + .05 * k) for k in range(4)]; q = W_(12, 'hinter') - .1; [addS(platsch(), q + .25 + .3 * k, .4) for k in range(6)]; addS(growl(1.6), q + .8, .6); addS(bruell(1.6, 66), W_(12, 'neun') + .1, .9)
schritte(13, 0, A(13, 1) - S[13]['start'], .26, .5); [addS(bumm(), A(13, .05) + .65 * k, .45) for k in range(6)]; addS(bruell(1.8, 72), A(13, .30), .55); [addS(zisch(.6), A(13, .1 + .3 * k), .4) for k in range(3)]
q = W_(14, 'hydra'); addS(bumm(), q - .05, 1.3); addS(bruell(2.2, 58), q + .05, .9); addS(bruell(2.0, 83), q + .15, .4); addS(sparkle(), q, .4)
if not os.path.exists('build/voice.wav') or os.environ.get('OHNE'): w0 = wave.open('build/voice.wav', 'wb'); w0.setnchannels(1); w0.setsampwidth(2); w0.setframerate(SR); w0.writeframes(np.zeros(N, np.int16).tobytes()); w0.close()
import re, subprocess
M1 = 'mix = v + mus * 0.24 * duck + sfx * 0.55'
M2 = '''fx = np.tanh(sfx * .55 / .5) * .5 * (1 - .4 * np.clip(env / (env.max() * .35 + 1e-9), 0, 1)); mix = v + mus * .24 * duck + fx
sp = env > env.max() * .2; r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[sp]**2)) + 1e-9); print(f'beim Sprechen dB: Stimme {r(v):.1f} Musik {r(mus * .24 * duck):.1f} Effekte {r(fx):.1f}')'''
exec(src[src.index("# ---- Voice"):].replace('mus * 0.22 * duck', 'mus * 0.24 * duck').replace('v = v / (np.abs(v).max() + 1e-9) * 0.9', 'v = v / max(np.abs(v).max(), .05) * 0.9').replace(M1, M2))
# Lautheit wie auf TikTok üblich: Stimme trägt, Effekte werden begrenzt statt alles leise zu drücken
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/mix.wav', '-af', 'acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160:makeup=1', '-c:a', 'pcm_s16le', 'build/mix_k.wav'], check=True)
def lufs(p): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-i', p, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
g = -14.5 - lufs('build/mix_k.wav')
for _ in range(3): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/mix_k.wav', '-af', f'volume={g:.2f}dB,aresample=176400,alimiter=limit=0.84:attack=4:release=60:level=false,aresample=44100', '-c:a', 'pcm_s16le', 'build/mix.wav'], check=True); g += -14.5 - lufs('build/mix.wav')
print('Lautheit', lufs('build/mix.wav'))
