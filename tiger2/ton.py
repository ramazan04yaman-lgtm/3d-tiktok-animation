# Urzeit-Musik (Trommeln, tief) + Geräusche + Stimme -> build/mix.wav
import os; src = open('../dachs/audio.py').read(); a = src.index("# ---- Musik"); b = src.index("nb = int(DUR / bar)"); c = src.index("# ---- SFX ----"); d = src.index("CUES = [")
exec(src[:a]); exec(src[a:b])
bpm = 96; beat = 60 / bpm; bar = 4 * beat; ch = [[50, 53, 57], [46, 50, 53], [48, 53, 57], [45, 49, 52]]  # Dm B F A
def tom(f=62, d=.7, v=.5): tt = np.arange(int(d * SR)) / SR; return v * np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-tt * 25))) / SR) * np.exp(-tt * 6)
def saite(f, d=.22, v=.10): tt = np.arange(int(d * SR)) / SR; x = 2 * ((f * tt) % 1) - 1 + .6 * (2 * ((f * 1.005 * tt) % 1) - 1); return v * lp(x, .12) * np.exp(-tt * 9) * np.minimum(1, tt / .006)
WE = S[6]['start']  # ab hier (Angriff) wird die Musik größer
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
def grollen(d=1.6, g=1.): n = int(d * SR); tt = np.arange(n) / SR; p = 2 * np.pi * np.cumsum(27 + 5 * np.sin(2 * np.pi * .7 * tt)) / SR; return g * .55 * np.tanh(sum(np.sin(k * p) / k**.6 for k in range(1, 8))) * np.sin(np.pi * tt / d)**.7
def gang(i, dt=.55, g=.55, a=.25, b=None): [addS(tapp(), q, g) for q in np.arange(S[i]['start'] + a, (S[i + 1]['start'] if b is None else b) - .15, dt)]
def fauch(d=.9, g=1.): n = int(d * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); x = lp(x, .75) - lp(x, .35); return g * .42 * x * np.minimum(1, tt / .06) * np.exp(-tt * 1.6 / d) * (1 + .2 * np.sin(2 * np.pi * 23 * tt))
def fiep(g=1.): n = int(.42 * SR); tt = np.arange(n) / SR; f = np.interp(tt / .42, [0, .3, .7, 1], [1250, 1900, 1700, 1100]); p = 2 * np.pi * np.cumsum(f) / SR; return g * .20 * (np.sin(p) + .25 * np.sin(2 * p)) * np.sin(np.pi * tt / .42)**.8   # Capybara pfeift
def kau(q, g=.5): addS(flesh(), q, g * .7); addS(gloop(.4), q + .03, g * .5)
def laub(q, g=1.): addS(rascheln(.35), q - .03, 1.6 * g); addS(knack(), q, .8 * g)
def leise(i, a, b, dt=.62, g=.25): [addS(rascheln(.4), q, g * 2) for q in np.arange(S[i]['start'] + a, S[i]['start'] + b, dt)]
z = W_(0, 'nicht') - .2; galopp(S[0]['start'], z, .75, .36); addS(wusch(1.0), S[0]['start'], .5); addS(rascheln(.8), z - .4, .9); [addS(schnauf(.4), z + .5 + .5 * k, .8) for k in range(4)]
leise(1, .1, 3.2); addS(grollen(1.2), S[1]['start'] + .8, .35)
q = W_(2, 'leuchtet') + .1; leise(2, .1, 1.2); addS(sparkle(), q - .3, .35); addS(fiep(), q + .15, .6); galopp(q + .4, S[3]['start'], .55, .30); addS(rascheln(.6), q + .4, .8)
q = W_(3, 'schwarze') - .1; [addS(wusch(.3), q + .13 * k, .35) for k in range(7)]; addS(sparkle(), q + .8, .5); q = W_(3, 'hirsche') - .15; addS(wusch(.7), q, .9); addS(pop(), q + .4, .4)
laub(W_(4, 'verrät') - .1, 1.1); laub(W_(4, 'schritt') + .12, 1.1); addS(fiep(), W_(4, 'verrät') + .15, .35)
q = W_(5, 'ballen') - .35; addS(gloop(.8), q, .6); addS(pop(), q + .5, .5); q = W_(5, 'krallen') + .15; [addS(klinge(), q + .07 * k, .30) for k in range(4)]; addS(tapp(), q + 1.35, .3)
q = W_(6, 'klappt') - .15; addS(wusch(.9), q, 1.2); addS(fauch(.8), q + .15, .9); addS(bumm(), q + .75, .9); addS(rascheln(.7), q + .75, 1.1); galopp(q + .4, S[7]['start'], .55, .28)
[kau(q, .5) for q in np.arange(S[7]['start'] + .3, W_(7, 'brauchst') - .5, .42)]; addS(fauch(1.1), W_(7, 'brauchst') + .4, .35); addS(grollen(1.4), W_(7, 'tagelang') - .1, .45)
[addS(schnauf(.20), q, .55) for q in np.arange(S[8]['start'] + .1, S[9]['start'] - .2, .27)]
q = W_(9, 'fluss') - .1; gang(9, .5, .35, .1, q); addS(platsch(1.1), q, 1.); [addS(gloop(.7), q + .8 + .7 * k, .35) for k in range(4)]
knurr(S[10]['start'] + .15, 1.0, .55, 78); knurr(S[10]['start'] + .95, 1.0, .7, 62); addS(bumm(), S[10]['start'] + .1, .7)
q = W_(11, 'kratzspuren') - .25; addS(kratz(.5), q, 1.0); addS(kratz(.5), q + .55, 1.0); addS(knack(), q + .1, .4); q = W_(11, 'brüllen') - .35; addS(bruell(2.3, 58), q, 1.15); addS(bumm(), q + .1, .9)
leise(12, .1, 3.2, .5); [addS(fiep(.8), W_(12, 'verlieren') + .1 + .75 * k, .5) for k in range(2)]
q = W_(13, 'weiße') - .2; addS(sparkle(), q, .6); addS(pop(), q + .3, .5); leise(13, 2.4, 4.2, .5)
addS(wusch(1.4), S[14]['start'], .7); q = W_(14, 'tiger'); addS(bumm(), q - .05, 1.2); addS(bruell(1.5, 66), q, 1.); addS(sparkle(), q, .4)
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
