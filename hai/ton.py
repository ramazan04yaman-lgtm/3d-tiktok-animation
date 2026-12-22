# Unterwasser-Musik (dunkel, treibend) + Geräusche + Stimme -> build/mix.wav
import os; src = open('../dachs/audio.py').read(); a = src.index("# ---- Musik"); b = src.index("nb = int(DUR / bar)"); c = src.index("# ---- SFX ----"); d = src.index("CUES = [")
exec(src[:a]); exec(src[a:b])
bpm = 92; beat = 60 / bpm; bar = 4 * beat; ch = [[50, 53, 57], [46, 50, 53], [48, 53, 57], [45, 49, 52]]  # Dm B F A
def tom(f=62, d=.7, v=.5): tt = np.arange(int(d * SR)) / SR; return v * np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * np.exp(-tt * 25))) / SR) * np.exp(-tt * 6)
def saite(f, d=.22, v=.10): tt = np.arange(int(d * SR)) / SR; x = 2 * ((f * tt) % 1) - 1 + .6 * (2 * ((f * 1.005 * tt) % 1) - 1); return v * lp(x, .12) * np.exp(-tt * 9) * np.minimum(1, tt / .006)
WE = S[5]['start']  # ab hier (er wächst) wird die Musik größer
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
addS(ruf(), WT(0, 'orca') - .1, .9); addS(klick(), WT(0, 'orca') + .9, .7); addS(wusch(), A(0, .55), .8); addS(wusch(.6), A(1, 0), 1); addS(wusch(1.2), WT(1, 'torpedo') - .2, 1); addS(bubble(1.6), WT(1, 'torpedo'), .5)
addS(ruf(.7, 700, 1500), WT(2, 'orcas'), .8); addS(ruf(.6, 1100, 1900), WT(2, 'rudel'), .7); addS(wusch(.5), WT(2, 'schneiden'), .9)
for k in range(5): addS(herz(), A(3, .1 + k * .18), .6)
addS(bumm(), A(4, 1.05 / 7.02), 1.1); addS(bubble(1.8), A(4, .16), .8); addS(wusch(1.2), WT(4, 'dreht'), .8); addS(herz(), WT(4, 'gelähmt'), .7); addS(ruf(.8, 800, 1300), WT(4, 'gelähmt') + .2, .5)
addS(wusch(1.6), WT(5, 'wächst') - .2, 1); addS(bumm(), WT(5, 'wächst') + .3, 1); addS(bumm(), WT(5, 'busse'), .8); addS(roar(1.6), WT(5, 'busse') + .2, .4)
addS(sparkle(), WT(6, 'leber') - .1, .5); addS(klick(), A(6, .2), .7); addS(flesh(), A(6, 2.4 / 5.61), .8); addS(ruf(.6), A(6, .6), .5)
addS(roar(1.9), A(7, .1), .6); addS(crack(), WT(7, 'zähne') + .2, .3); addS(bumm(), WT(7, 'männerhand'), .6)
addS(sizzle(1.4), WT(8, 'eiskalte'), .3); addS(crackB(), WT(8, 'eiskalte') + .2, .4); addS(ruf(.7), A(8, .15), .6)
addS(sizzle(1.6), A(9, 0), .3); addS(herz(), WT(9, 'wärmer'), 1); addS(herz(), WT(9, 'wärmer') + .8, 1); addS(wusch(1.2), A(9, .5), 1); addS(ruf(.6, 1200, 2100), WT(9, 'jagst'), .7)
addS(growl(1.6), WT(10, 'hunger') - .1, .6); addS(bubble(1.2), A(10, .3), .6); addS(wusch(.7), A(10, .35), .8)
addS(walruf(), A(11, .02), .6); addS(wusch(1.2), A(11, .22), .9); addS(bumm(), A(11, 2.75 / 6.31), 1.2); addS(flesh(), A(11, 2.75 / 6.31), .9); addS(roar(1.6), A(11, .5), .5); addS(bubble(2), A(11, .46), .7); addS(walruf(1.6), A(11, .56), .4)
addS(ruf(.6, 1300, 2300), A(12, .05), .8); addS(ruf(.6, 1400, 2400), A(12, .3), .7)
for k in range(6): addS(herz(), A(12, .1 + k * .14), .5 + .08 * k)
addS(roar(2.2), WT(12, 'größte') - .2, .7); addS(bumm(), WT(13, 'megalodon') - .05, 1.3); addS(roar(2.4), WT(13, 'megalodon') + .25, .8); addS(sparkle(), WT(13, 'megalodon'), .5)
for i, w_ in ((0, 'weißer'), (3, 'nase'), (6, 'leber'), (7, 'männerhand'), (5, 'busse'), (12, 'orca')): addS(pop(), WT(i, w_), .6)
if not os.path.exists('build/voice.wav') or os.environ.get('OHNE'): w0 = wave.open('build/voice.wav', 'wb'); w0.setnchannels(1); w0.setsampwidth(2); w0.setframerate(SR); w0.writeframes(np.zeros(N, np.int16).tobytes()); w0.close()
exec(src[src.index("# ---- Voice"):].replace('mus * 0.22 * duck', 'mus * 0.24 * duck').replace('v = v / (np.abs(v).max() + 1e-9) * 0.9', 'v = v / max(np.abs(v).max(), .05) * 0.9'))
