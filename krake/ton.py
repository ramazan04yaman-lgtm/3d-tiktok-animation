# Unterwasser-Musik (dunkel, treibend) + Geräusche + Stimme -> build/mix.wav
import os; src = open('../dachs/audio.py').read(); a = src.index("# ---- Musik"); b = src.index("nb = int(DUR / bar)"); c = src.index("# ---- SFX ----"); d = src.index("CUES = [")
exec(src[:a]); exec(src[a:b])
bpm = 92; beat = 60 / bpm; bar = 4 * beat; ch = [[50, 53, 57], [46, 50, 53], [48, 53, 57], [45, 49, 52]]  # Dm B F A
def tom(f=62, d=.7, v=.5): tt = np.arange(int(d * SR)) / SR; return v * np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-tt * 25))) / SR) * np.exp(-tt * 6)
def saite(f, d=.22, v=.10): tt = np.arange(int(d * SR)) / SR; x = 2 * ((f * tt) % 1) - 1 + .6 * (2 * ((f * 1.005 * tt) % 1) - 1); return v * lp(x, .12) * np.exp(-tt * 9) * np.minimum(1, tt / .006)
WE = S[8]['start']  # ab hier (Angriff) wird die Musik größer
for k in range(int(DUR / bar) + 1):
    c_ = ch[k % 4]; t0 = k * bar; gross = t0 >= WE - .5; add(pad([note(n) for n in c_], bar + .5, .11), t0); add(pad([note(c_[0] - 12), note(c_[0] - 24)], bar + .4, .13), t0)
    for q in range(8): add(saite(note(c_[[0, 0, 2, 0, 1, 0, 2, 1][q]] - 12 + (12 if gross and q % 2 else 0)), v=.10 if not gross else .13), t0 + q * beat / 2)
    for q in ((0, 2.5) if not gross else (0, 1.5, 2, 3, 3.5)): add(tom(58 if q == 0 else 78, v=.55 if gross else .4), t0 + q * beat)
mus *= np.minimum(1, t / .4) * np.minimum(1, (DUR - t) / 1.4); exec(src[c:d])
def wusch(d=.8, g=1): x = whoosh(d); return lp(x, .22) * 1.5 * g   # dumpfer, wie unter Wasser
def bumm(): n = int(1.6 * SR); tt = np.arange(n) / SR; return 1.1 * np.sin(2 * np.pi * np.cumsum(30 + 55 * np.exp(-tt * 9)) / SR) * np.exp(-tt * 2.6) + .5 * lp(rng.standard_normal(n), .03) * np.exp(-tt * 4)
def ruf(d=.9, f0=900, f1=1700):  # Orca-Ruf: gleitender Pfiff mit Obertönen und Echo
    n = int(d * SR); tt = np.arange(n) / SR; f = f0 + (f1 - f0) * np.sin(np.pi * tt / d * .8)**2 + 25 * np.sin(2 * np.pi * 7 * tt); p = 2 * np.pi * np.cumsum(f) / SR; x = (np.sin(p) + .5 * np.sin(2 * p) + .3 * np.sin(3 * p)) * np.sin(np.pi * tt / d)**.7; y = np.zeros(n + int(.7 * SR))
    for k, (dl, g) in enumerate(((0, 1), (.21, .4), (.43, .2), (.66, .1))): i = int(dl * SR); y[i:i + n] += g * x
    return .16 * lp(y, .35)
def klick(d=.6): y = np.zeros(int((d + .05) * SR)); [y.__setitem__(slice(i, i + 200), .3 * rng.standard_normal(200) * np.exp(-np.arange(200) / 40)) for i in (np.cumsum(.035 * .97**np.arange(18)) * SR).astype(int) if i + 200 < len(y)]; return y
def walruf(d=2.2): n = int(d * SR); tt = np.arange(n) / SR; f = 170 + 90 * np.sin(np.pi * tt / d) - 60 * tt / d; p = 2 * np.pi * np.cumsum(f) / SR; return .35 * (np.sin(p) + .5 * np.sin(2 * p) + .25 * np.sin(3 * p)) * np.sin(np.pi * tt / d)
def herz(): n = int(.5 * SR); tt = np.arange(n) / SR; return .9 * np.sin(2 * np.pi * 48 * tt) * np.exp(-tt * 12) + .6 * np.where(tt > .18, np.sin(2 * np.pi * 42 * (tt - .18)) * np.exp(-np.maximum(tt - .18, 0) * 13), 0)
A = lambda i, u: S[i]['start'] + u * ((S[i + 1]['start'] if i + 1 < len(S) else DUR) - S[i]['start'])   # Zeitpunkt als Anteil der Szene
def glub(g=1): n = int(.5 * SR); tt = np.arange(n) / SR; return g * .7 * np.sin(2 * np.pi * np.cumsum(140 + 260 * tt / .5) / SR) * np.exp(-tt * 9)
def zapp(): n = int(.35 * SR); tt = np.arange(n) / SR; return .28 * lp(np.sign(np.sin(2 * np.pi * 95 * tt)) * (1 + rng.standard_normal(n) * .6), .3) * np.sin(np.pi * tt / .35)
W_ = lambda i, w: WT(i, w)
q = W_(0, 'haps') + .05; addS(wusch(1.6), q - 1.5, 1.1); addS(growl(1.0), q - 1.0, .5); addS(crackB(), q, .5); addS(bumm(), q, 1.0); addS(bubble(1.4), q, .7); addS(pop(), W_(0, 'hai'), .6)
addS(wusch(1.0), W_(1, 'quetschst') - .4, .8); [addS(flesh(), A(1, u), .45) for u in (.3, .5, .68, .84)]; addS(glub(), A(1, .92), 1); addS(pop(), W_(1, 'felsspalte'), .6)
addS(wusch(.9), W_(2, 'schiebt') - .4, 1); addS(bumm(), W_(2, 'schiebt') + .4, 1.0); addS(bumm(), W_(2, 'schiebt') + 1.3, .6); addS(growl(1.2), W_(2, 'schiebt') + .5, .5); addS(pop(), W_(2, 'riecht'), .6)
addS(sparkle(), W_(3, 'farbe') - .35, .5); addS(sizzle(.9), W_(3, 'farbe') - .3, .3); addS(pop(), W_(3, 'farbe'), .6); addS(wusch(1.6), A(3, .45), .5)
[addS(zapp(), A(4, .15 + .12 * k), .55) for k in range(6)]; [addS(herz(), A(4, .1 + .16 * k), .6) for k in range(6)]; addS(growl(1.2), A(4, .75), .45)
q = W_(5, 'tintenwolke') - .25; addS(growl(.8), q - .9, .5); addS(wusch(1.4), q - .05, 1.4); addS(bubble(2.0), q, .8); addS(bumm(), q, .7); addS(wusch(1.3), W_(5, 'schießt') - .1, 1.2)
[addS(herz(), A(6, u), .8 - .4 * u) for u in (.05, .2, .36, .54, .75, .95)]; addS(bubble(1.2), W_(6, 'puste'), .5); addS(pop(), W_(6, 'blut'), .6)
q = W_(7, 'drei') - .15; addS(pop(), q, .8); addS(pop(), q + .28, .8); [addS(herz(), q + .3 + .59 * k, .95) for k in range(int((A(7, 1) - q) / .59))]
q = W_(8, 'reißt') + .25; addS(wusch(1.4), q - 1.4, 1.1); addS(growl(1.0), q - .7, .6); addS(flesh(), q, 1.2); addS(crackB(), q, .4); addS(bumm(), q, 1.0); addS(bubble(1.4), q + .1, .7)
addS(sparkle(), W_(9, 'wächst') - .1, .5); addS(wusch(1.8), W_(9, 'wächst') - .1, .7); [addS(pop(), W_(9, 'saugnäpfen') + .11 * k, .4) for k in range(6)]
[addS(wusch(.45), A(10, .02) + .31 * k, .35) for k in range(5)]; addS(bumm(), W_(10, 'hai') - .1, .9); [addS(herz(), W_(10, 'hai') + .6 * k, .6) for k in range(4)]
[addS(knackser, W_(11, 'sammelst') + .19 * k, .45) for k, knackser in enumerate([pop()] * 3 + [crack()] + [pop()] * 6)]; addS(crackB(), W_(11, 'rüstung') + .1, .5); addS(bumm(), W_(11, 'rüstung') + .1, .7)
q = W_(12, 'beißt') + .15; addS(wusch(.8), q - .7, 1); addS(crackB(), q, 1.0); addS(bumm(), q, 1.1); addS(growl(1.2), q + .2, .6); q = W_(12, 'schleudert') + .25; addS(wusch(1.4), q - .1, 1.3); addS(crackB(), q, .6); addS(bubble(1.4), q, .6)
q = W_(13, 'steckst') + .1; addS(flesh(), q - .5, .8); addS(flesh(), q + .4, 1.1); addS(bubble(2.2), q + .5, .8); addS(roar(1.6), q + .7, .55); addS(bubble(2.0), q + 2.2, .7); addS(growl(1.4), q + 2.4, .5); addS(wusch(1.2), W_(13, 'loslassen'), 1.1); addS(pop(), W_(13, 'kiemen'), .6)
addS(wusch(1.8), A(14, .02), 1.2); addS(bubble(1.8), A(14, .05), .6); addS(pop(), W_(14, 'keinen'), .6)
q = W_(15, 'oktopus'); addS(bumm(), q - .05, 1.3); addS(wusch(1.6), q - .3, 1.0); addS(sparkle(), q, .5); addS(bubble(1.6), q + .1, .5)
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
