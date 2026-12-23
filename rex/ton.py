# Urzeit-Musik (Trommeln, tief) + Geräusche + Stimme -> build/mix.wav
import os; src = open('../dachs/audio.py').read(); a = src.index("# ---- Musik"); b = src.index("nb = int(DUR / bar)"); c = src.index("# ---- SFX ----"); d = src.index("CUES = [")
exec(src[:a]); exec(src[a:b])
bpm = 96; beat = 60 / bpm; bar = 4 * beat; ch = [[50, 53, 57], [46, 50, 53], [48, 53, 57], [45, 49, 52]]  # Dm B F A
def tom(f=62, d=.7, v=.5): tt = np.arange(int(d * SR)) / SR; return v * np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-tt * 25))) / SR) * np.exp(-tt * 6)
def saite(f, d=.22, v=.10): tt = np.arange(int(d * SR)) / SR; x = 2 * ((f * tt) % 1) - 1 + .6 * (2 * ((f * 1.005 * tt) % 1) - 1); return v * lp(x, .12) * np.exp(-tt * 9) * np.minimum(1, tt / .006)
WE = S[8]['start']  # ab hier (Angriff) wird die Musik größer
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
ti = W_(0, 'spießt') + .55; schritte(0, 0, ti - S[0]['start'], .24, .55); addS(bellow(1.0), ti - .9, .55); addS(wusch(.6), ti - .15, 1.1); addS(knack(), ti, .35); addS(tapp(), ti, 1.1); addS(yelp(), ti + .1, .45); addS(tapp(), ti + 1.75, 1.1); addS(pop(), W_(0, 'kleiner'), .6); addS(pop(), W_(0, 'triceratops'), .6)
addS(wusch(1.6), W_(1, 'wächst') - .1, .9); [addS(tapp(), W_(1, 'wächst') + k * .55, .5 + .15 * k) for k in range(5)]; addS(bruell(1.7), W_(1, 'schwerer') + .45, .75); addS(bumm(), W_(1, 'schwerer') + .4, .8)
schritte(2, .2, 5.6, .72, .45); addS(growl(1.2), S[2]['start'] + .9, .7); addS(bruell(.9, 70), S[2]['start'] + 3.3, .45); addS(bellow(.9), S[2]['start'] + 2.2, .45); addS(pop(), W_(2, 'nackenschild'), .6)
addS(growl(1.6), S[3]['start'] + .1, .6); addS(sparkle(), W_(3, 'zähne'), .35); q = W_(3, 'zertrümmern') + .25; addS(knack(), q, 1.2); addS(crack(), q, .45); addS(bumm(), q, .5)
[addS(boing(), W_(4, 'schwer') + k * .5, .25) for k in range(2)]; q = W_(4, 'umkippst') + .25; addS(wusch(.7), q - .6, .9); addS(bumm(), q, 1.2); addS(tapp(), q, 1.2)
addS(wusch(1.5), W_(5, 'riesiger'), 1); addS(bumm(), W_(5, 'schwanz') + .4, .5); addS(boing(), W_(5, 'schrumpfen'), .5); addS(pop(), W_(5, 'stummeln'), .7)
[addS(tapp(), S[6]['start'] + .3 + k * .95, .35) for k in range(5)]; [addS(herz(), S[6]['start'] + .5 + k * .85, .5) for k in range(5)]; addS(schnauf(.7), W_(6, 'nicht'), .4)
[addS(schnauf(.45), S[7]['start'] + .5 + k * .75, .7) for k in range(6)]; addS(sparkle(), W_(7, 'nase'), .4)
[addS(tapp(), S[8]['start'] + .1 + k * .55, .75) for k in range(4)]; q = W_(8, 'horn') + .15; schritte(8, W_(8, 'stürmt') - S[8]['start'] - .1, q - S[8]['start'], .19, .55); addS(bellow(.9), W_(8, 'stürmt'), .5); addS(knack(), q, .5); addS(bumm(), q, 1.0); addS(bruell(1.6, 78), q + .1, .75)
addS(wusch(.5), S[9]['start'] + .6, .5); addS(tapp(), S[9]['start'] + 1.9, .25); [addS(tapp(), W_(9, 'schleichst') + k * .9, .13) for k in range(3)]; addS(schnauf(.6), W_(9, 'schleichst') + .4, .3)
[addS(herz(), S[10]['start'] + .1 + k * .62, .6 + .06 * k) for k in range(8)]; addS(growl(1.2), W_(10, 'umdreht') - .1, .45)
a_, b_ = W_(11, 'zu') + .10, W_(11, 'bricht') + .05; addS(wusch(.7), a_ - .6, 1.1); addS(tapp(), a_, 1.1); addS(knack(), a_, .4); addS(bellow(1.2), a_ + .3, .5); addS(growl(1.8), a_ + .9, .6); addS(growl(1.6), a_ + 2.6, .6); addS(knack(), b_, 1.5); addS(crackB(), b_, .7); addS(bumm(), b_, 1.2); addS(bellow(1.0), b_ + .35, .5)
schritte(12, 0, 5.2, .21, .5); schritte(12, .1, 5.2, .52, .6); addS(bruell(2.0), S[12]['start'] + 1.6, .6); addS(bellow(.8), S[12]['start'] + .4, .4)
[addS(tapp(), S[13]['start'] + k * .5, .8) for k in range(3)]; q = W_(13, 'trex'); addS(bumm(), q - .05, 1.3); addS(bruell(2.4, 58), q + .1, .9); addS(sparkle(), q, .4)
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
