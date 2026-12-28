# Entwurf zusammensetzen (1280x720, 20 fps): python entwurf.py [von bis]  -> build/entwurf.mp4
import sys, os, json, math, subprocess, glob, wave, numpy as np; from multiprocessing import Pool; from PIL import Image, ImageDraw, ImageFont; from text import K, VK, BK, TEILE
Z = json.load(open('build/zeit.json')); FPS = 20; W, H = 1280, 720; fc = {}
def F(s): return fc.setdefault(s, ImageFont.truetype('../rex/font/M900.ttf', s))
ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); OR, GR, RO, DK = (244, 140, 40), (90, 170, 80), (225, 55, 55), (22, 30, 28)
def T(d, x, y, s, f=48, c='white', a='mm'): d.text((x, y), s, font=F(f), fill=c, anchor=a, align='center')
def grund(c=DK): im = Image.new('RGB', (W, H), c); return im, ImageDraw.Draw(im)
def auge(d, x, y, r, c=(250, 215, 90)): d.ellipse((x - r * 1.5, y - r, x + r * 1.5, y + r), fill='white', outline='black', width=5); d.ellipse((x - r * .8, y - r * .8, x + r * .8, y + r * .8), fill=c); d.ellipse((x - r * .35, y - r * .35, x + r * .35, y + r * .35), fill='black')
def gesicht(d, x, y, r, k=1.): d.ellipse((x - r, y - r * 1.2, x + r, y + r * 1.2), fill=(250, 222, 190), outline='black', width=6); [auge(d, x + s * r * .42, y - r * .2, r * .17 * k, (80, 120, 200)) for s in (-1, 1)]; d.polygon([(x, y), (x - r * .12, y + r * .32), (x + r * .12, y + r * .32)], fill=(225, 185, 150)); d.arc((x - r * .4, y + r * .3, x + r * .4, y + r * .8), 10, 170, fill=(180, 60, 60), width=9)
def balken(d, k):  # Bestand 1900 / 2010 / heute
    for j, (n, v, c) in enumerate((('1900', 100000, OR), ('2010', 3200, RO), ('heute', 5500, GR))):
        if j >= len(k): break
        x = 330 + 310 * j; h = 400 * v / 100000 * k[j]; d.rectangle((x - 80, 560 - max(h, 4), x + 80, 560), fill=c); T(d, x, 598, n, 40); T(d, x, 540 - h, f'ca. {v:,}'.replace(',', '.'), 40, c)
    T(d, 800, 95, 'DEINE ART WELTWEIT', 46)
def g(n, e, t):
    im, d = grund()
    if n == 'zehn':
        T(d, W / 2, 150, '10 JAGDEN', 60)
        for j in range(10): a = ez(j * .07, j * .07 + .1, e); x = 190 + 100 * j; y = 340; (d.ellipse((x - 42 * a, y - 42 * a, x + 42 * a, y + 42 * a), fill=GR if j == 9 else RO), T(d, x, y - 2, '✓' if 0 else ('JA' if j == 9 else 'X'), 36)) if a > .05 else None
        T(d, W / 2, 480, '9 × DANEBEN', 56, RO) if e > .65 else None
    elif n in ('sensor3', 'sensor2'):
        A = [((225, 60, 60), 'ROT'), ((80, 190, 80), 'GRÜN'), ((80, 130, 235), 'BLAU')]; T(d, W / 2, 120, 'MENSCH' if n == 'sensor3' else 'HIRSCH', 64)
        for j, (c, s) in enumerate(A): a = ez(.45 + j * .13, .52 + j * .13, e) if n == 'sensor3' else 1; x = 340 + 300 * j; aus = n == 'sensor2' and j == 0; q = ez(.4, .6, e) if aus else 0; c = tuple(int(v * (1 - q) + 55 * q) for v in c); r = 100 * a; d.ellipse((x - r, 340 - r, x + r, 340 + r), fill=c); T(d, x, 340, s, int(44 * a) + 1); (d.line((x - 90, 430, x + 90, 250), fill=RO, width=14) if q > .9 else None)
    elif n == 'farben':
        T(d, W / 2, 120, 'FARBEN IM SÄUGETIERFELL', 52); C = [(25, 20, 18), (85, 50, 28), (150, 85, 35), (215, 120, 35), (235, 175, 80), (240, 230, 205)]
        for j, c in enumerate(C): d.rectangle((160 + 160 * j, 230, 310 + 160 * j, 400), fill=c, outline=(120, 120, 120))
        q = ez(.25, .35, e); T(d, W / 2, 490, 'GRÜN: NICHT DABEI', 50, GR) if q > .5 else None
    elif n == 'laut':
        for j, (s, v, c) in enumerate((('HUND', 1., RO), ('DEIN TIER', .08, GR))):
            x = 380 + 520 * j; T(d, x, 170, s, 60); T(d, x, 520, 'KRALLEN DRAUSSEN' if j == 0 else 'KRALLEN IN DER HÜLLE', 34, c)
            for b in range(11): h = 10 + 130 * v * abs(math.sin(t * 9 + b * 1.7)) * abs(math.sin(t * 3.5)); d.rounded_rectangle((x - 165 + b * 30, 350 - h, x - 147 + b * 30, 350 + h), 8, fill=c)
    elif n == 'burger':
        T(d, W / 2, 90, '30 KILO FLEISCH  =  ca. 90 BURGER', 44)
        for j in range(int(90 * ez(.45, .95, e))): x, y = 165 + 56 * (j % 18), 170 + 78 * (j // 18); d.pieslice((x - 22, y - 22, x + 22, y + 18), 180, 360, fill=(222, 150, 70)); d.rectangle((x - 24, y, x + 24, y + 7), fill=(95, 50, 30)); d.rounded_rectangle((x - 22, y + 9, x + 22, y + 18), 5, fill=(222, 150, 70))
    elif n == 'katze':
        d.rectangle((0, 470, W, H), fill=(120, 105, 75)); d.ellipse((560, 500, 1000, 600), fill=(90, 160, 200)); x = 230 + 120 * math.sin(min(e * 5, 1.57)); y = 440
        d.ellipse((x - 90, y - 50, x + 90, y + 40), fill=(130, 130, 135)); d.ellipse((x + 50, y - 110, x + 140, y - 25), fill=(130, 130, 135)); [d.polygon([(x + q, y - 95), (x + q + 12, y - 140), (x + q + 32, y - 98)], fill=(130, 130, 135)) for q in (55, 102)]; [d.rectangle((x + q, y + 20, x + q + 16, y + 90), fill=(110, 110, 115)) for q in (-70, -40, 40, 66)]; [d.ellipse((x + q, y - 80, x + q + 12, y - 64), fill=(250, 220, 90)) for q in (82, 110)]; T(d, 780, 400, 'NEIN, DANKE', 50)
    elif n == 'maske_frage': r = 150 + 8 * math.sin(t * 3); gesicht(d, W / 2, 330, r); T(d, W / 2 + 330, 300, '?', 220, OR); T(d, W / 2 - 330, 300, '?', 220, OR)
    elif n == 'karte':
        d.rectangle((0, 0, W, H), fill=(40, 85, 120)); d.polygon([(0, 0), (W, 0), (W, 330), (1000, 380), (900, 470), (780, 430), (700, 500), (600, 440), (480, 510), (330, 480), (180, 600), (0, 690)], fill=(150, 140, 95)); d.polygon([(400, 400), (900, 380), (890, 465), (780, 425), (700, 495), (600, 435), (490, 505), (410, 485)], fill=(50, 120, 60)); d.line([(660, 0), (640, 150), (690, 290), (655, 470)], fill='white', width=5); T(d, 300, 200, 'INDIEN', 54); T(d, 930, 200, 'BANGLADESCH', 54); q = 1 + .06 * math.sin(t * 4); T(d, 650, 440, 'SUNDARBANS', int(40 * q), OR); T(d, 200, 60, 'Skizze', 26)
    elif n == 'maske':
        d.rectangle((0, 520, W, H), fill=(45, 70, 45)); x = 800; d.rounded_rectangle((x - 110, 400, x + 110, 620), 50, fill=(60, 110, 170)); d.ellipse((x - 95, 190, x + 95, 420), fill=(60, 42, 30)); a = ez(.25, .45, e); gesicht(d, x - 0, 305 - 300 * (1 - a), 85) if a > 0 else None
        tx = 160 + 150 * e; [d.ellipse((tx + q * 95 - 26, 420, tx + q * 95 + 26, 472), fill=OR) for q in (-1, 1)]; d.ellipse((tx - 120, 430, tx + 120, 640), fill=OR); [d.polygon([(tx + q, 440), (tx + q + 24, 440), (tx + q + 12, 500)], fill='black') for q in (-60, -12, 36)]; [auge(d, tx + q * 48, 540, 20) for q in (-1, 1)]; T(d, x, 120, 'VON HINTEN', 44)
    elif n == 'frage': T(d, 380, 240, 'A', 150, OR); T(d, 380, 400, 'FALSCHE AUGEN', 46); T(d, 900, 240, 'B', 150, GR); T(d, 900, 400, 'WEGWEISER FÜR\nDIE JUNGEN', 46)
    elif n == 'berlin':
        a = ez(.1, .5, e); r = 235 * a; d.ellipse((640 - r, 320 - r, 640 + r, 320 + r), fill=(60, 105, 60), outline=OR, width=8); q = ez(.65, .8, e); r2 = 205 * q; d.ellipse((640 - r2, 320 - r2, 640 + r2, 320 + r2), fill=(190, 60, 60)) if q > .02 else None; T(d, 640, 320, 'BERLIN\n891 km²', 46) if q > .8 else None; T(d, 1060, 130, 'DEIN REVIER:\nbis über 1.000 km²', 40, OR)
    elif n == 'popcorn':
        r = np.random.default_rng(3); [(lambda x, y, s: [d.ellipse((x + a - s, y + b - s, x + a + s, y + b + s), fill=(255, 246 - 10 * j, 205 - 15 * j)) for j, (a, b) in enumerate(((0, 0), (s, -s * .5), (-s, -s * .3), (0, -s)))])(300 + 680 * r.random(), 560 - ((t * 200 * (.6 + r.random()) + 500 * r.random()) % 520), 14 + 10 * r.random()) for _ in range(38)]; d.rectangle((0, 0, W, 120), fill=DK); T(d, W / 2, 65, 'RIECHT NACH POPCORN', 54, OR)
    elif n == 'faultier':
        r = np.random.default_rng(1); d.rectangle((0, 150, W, 185), fill=(95, 65, 40)); d.ellipse((470, 210, 830, 430), fill=(135, 120, 85)); [d.rounded_rectangle((x, 160, x + 44, 330), 20, fill=(120, 105, 72)) for x in (500, 740)]; d.ellipse((770, 290, 920, 430), fill=(205, 190, 150)); [d.ellipse((x, 340, x + 22, 362), fill='black') for x in (805, 865)]; d.arc((820, 365, 875, 405), 10, 170, fill='black', width=5)
        for q in range(int(260 * ez(.45, .8, e))): a, b = r.uniform(0, 6.28), r.random()**.5; x, y = 650 + 165 * b * math.cos(a), 320 + 95 * b * math.sin(a); d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=(80, 150, 70))
        T(d, 650, 520, 'ALGEN IM FELL', 50, GR) if e > .55 else None
    elif n == 'spiegel':
        d.ellipse((420, 130, 860, 570), fill=(235, 235, 225)); d.arc((420, 130, 860, 570), -65, 65, fill=(90, 230, 190), width=26); d.ellipse((395, 270, 480, 430), fill=(250, 210, 80)); a = ez(.05, .4, e); b = ez(.4, .7, e); d.line((80, 350, 80 + 755 * a, 350), fill=(255, 225, 90), width=12); d.line((835, 350, 835 - 755 * b, 250), fill=(90, 230, 190), width=12) if b > .02 else None; T(d, 1060, 350, 'SPIEGEL', 50, (90, 230, 190)); T(d, 200, 420, 'LICHT', 44, (255, 225, 90))
    elif n == 'tempo':
        for j, (s, v, k, c) in enumerate((('DU', 50, 200, OR), ('GEPARD', 100, 50, (235, 200, 90)))): y = 200 + 200 * j; d.rounded_rectangle((300, y, 300 + 6.5 * v * ez(.1, .6, e) + 12, y + 90), 14, fill=c); T(d, 165, y + 45, s, 46); T(d, 1090, y + 45, f'{v} km/h\n{k} kg', 38, c)
    elif n == 'speise':
        T(d, W / 2, 100, 'SPEISEKARTE', 60, OR)
        for j, (s, q) in enumerate((('HIRSCH', 'oft'), ('WILDSCHWEIN', 'oft'), ('JUNGER ELEFANT', 'selten'), ('JUNGES NASHORN', 'selten'))):
            if e > (.25, .4, .62, .8)[j]: T(d, 260, 220 + 90 * j, s, 48, a='lm'); T(d, 1020, 220 + 90 * j, q, 48, GR if j < 2 else RO, 'rm')
    elif n == 'elf':
        T(d, W / 2, 110, 'DEIN BAUPLAN: 11 TEILE', 50, OR)
        for j in range(11): a = ez(j * .05, j * .05 + .08, e); x = 190 + 300 * (j % 4) + (150 if j > 7 else 0); y = 230 + 115 * (j // 4); (d.rounded_rectangle((x - 130 * a, y - 42 * a, x + 130 * a, y + 42 * a), 14, fill=(45, 60, 62), outline=(120, 140, 140), width=4), T(d, x, y, f'{j + 1}  ?', 44)) if a > .1 else None
    elif n == 'bissvergleich':
        T(d, W / 2, 110, 'BISSKRAFT PRO cm² (Schätzwerte)', 44)
        for j, (s, v, c) in enumerate((('MENSCH', 11, (170, 170, 170)), ('DEIN TIER', 70, OR))): y = 200 + 170 * j; d.rounded_rectangle((380, y, 392 + 9 * v * ez(.1 + .2 * j, .4 + .3 * j, e), y + 100), 14, fill=c); T(d, 210, y + 50, s, 44); T(d, 1130, y + 50, f'{v} kg', 50, c)
    elif n == 'wahl':
        T(d, W / 2, 110, 'WELCHES TEIL WILLST DU?', 54, OR)
        for j, q in enumerate(TEILE): x = 190 + 300 * (j % 4) + (150 if j > 7 else 0); y = 230 + 115 * (j // 4); m = int(e * 30) % 11 == j; d.rounded_rectangle((x - 138, y - 42, x + 138, y + 42), 14, fill=OR if m else (45, 60, 62)); T(d, x, y, q, 32)
    elif n == 'pfoten':
        for x, k, s in ((360, .32, 'HAUSKATZE'), (860, 1., 'DU')): a = k * (.7 + .3 * ez(0, .3, e)); y = 350; d.ellipse((x - 110 * a, y - 40 * a, x + 110 * a, y + 130 * a), fill=(120, 75, 70)); [d.ellipse((x + q * a - 42 * a, y + v * a - 52 * a, x + q * a + 42 * a, y + v * a + 52 * a), fill=(120, 75, 70)) for q, v in ((-140, -60), (-52, -120), (52, -120), (140, -60))]; T(d, x, 540, s, 46)
    elif n == 'zahl1': balken(d, [ez(.35, .8, e)])
    elif n == 'zahl2': balken(d, [1, ez(.05, .3, e)])
    elif n == 'zahl3': balken(d, [1, 1, ez(.35, .7, e)])
    elif n == 'ende': T(d, W / 2, 210, 'NÄCHSTES VIDEO', 44); [T(d, W / 2 + q * 170, 350, '♥' if 0 else '', 10) for q in (-1, 0, 1)]; [(lambda x, s: (d.pieslice((x - s, 320 - s, x, 320), 0, 360, fill=RO), d.pieslice((x, 320 - s, x + s, 320), 0, 360, fill=RO), d.polygon([(x - s * .93, 320 - s * .28), (x + s * .93, 320 - s * .28), (x, 320 + s)], fill=RO)))(W / 2 + q * 200, 75 + 8 * math.sin(t * 6 + q)) for q in (-1, 0, 1)]; T(d, W / 2, 500, 'JÄGER MIT DREI HERZEN', 54)
    return im
def teile_text(s, n=7):
    w = s.split(); o = []; c = []
    for x in w:
        c.append(x)
        if len(c) >= n or x[-1] in '.!?:' or (x[-1] == ',' and len(c) >= 4): o.append(' '.join(c)); c = []
    if c: o.append(' '.join(c))
    L = [len(x) + 4 for x in o]; p = np.cumsum([0] + L) / sum(L); return [(p[i], p[i + 1], x) for i, x in enumerate(o)]
def plan():  # Bauplan-Hintergrund
    im = Image.new('RGB', (W, H), (16, 48, 92)); d = ImageDraw.Draw(im)
    for x in range(0, W, 40): d.line((x, 0, x, H), fill=(34, 74, 126) if x % 200 else (58, 104, 162))
    for y in range(0, H, 40): d.line((0, y, W, y), fill=(34, 74, 126) if y % 200 else (58, 104, 162))
    return im
def aufplan(p): v = Image.open(p).convert('RGBA').resize((W, H), 3); b = plan(); b.paste(v, (0, 0), v); return b
def karte_(d, n, L, a, li=False):  # Werte-Karte, fährt von rechts herein
    w = max([F(44).getlength(n)] + [F(28).getlength(x) for x in L]) + 60; h = 88 + 44 * len(L); x = -w + (w + 30) * a if li else W - (w + 30) * a; y = 110; d.rounded_rectangle((x, y, x + w, y + h), 16, fill=(15, 20, 24), outline=OR, width=5); d.text((x + 28, y + 42), n, font=F(44), fill=OR, anchor='lm'); [d.text((x + 28, y + 96 + 44 * j), q, font=F(28), fill='white', anchor='lm') for j, q in enumerate(L)]
def segment(i):
    kap, tx, b, stufe, kt = K[i]; t0, L = Z[i]; n = round((t0 + L) * FPS) - round(t0 * FPS) if i else round((t0 + L) * FPS); out = f'build/s/{i:02d}.mkv'; os.makedirs('build/s', exist_ok=True); P = []
    if b[0] != 'g':
        f = sorted(glob.glob(f'build/b/{BK[i]}_*.[jp][pn]g')); ORD = 'build/b'
        if f and b[0] == 'st':
            ORD = 'build/p'; os.makedirs(ORD, exist_ok=True)
            for q in f: aufplan(q).save(f'{ORD}/{os.path.basename(q)[:-4]}.jpg', quality=93)
            f = sorted(glob.glob(f'{ORD}/{BK[i]}_*.jpg'))
        if not f: im, d = grund(); T(d, W / 2, 330, 'Bild fehlt', 50); P = [im]
        elif len(f) == 1: P = [Image.open(f[0]).convert('RGB').resize((1440, 810), 3)]; P = [P[0].point([int(255 * (v / 255)**(1 / 1.7)) for v in range(256)] * 3)] if len(b) > 6 else P
        else:
            q = subprocess.run(['ffmpeg', '-v', 'error', '-framerate', f'{(len(f) - 1) / (n / FPS):.4f}', '-pattern_type', 'glob', '-i', f'{ORD}/{BK[i]}_*.jpg', '-vf', ('eq=gamma=1.7:saturation=1.1,' if len(b) > 6 else '') + f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:vsbmc=1:scd=none,scale={W}:{H}:flags=bicubic,tpad=stop_mode=clone:stop_duration=9', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout; A = np.frombuffer(q, np.uint8).reshape(-1, H, W, 3)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-pix_fmt', 'yuv420p', '-threads', '1', out], stdin=subprocess.PIPE); C = teile_text(tx); spr = L - .28
    for j in range(n):
        e = j / max(1, n - 1); t = j / FPS
        if b[0] == 'g': im = g(b[1], e, t)
        elif P and P[0].width == 1440: z = (e if i % 2 else 1 - e); w = 1440 - 130 * z; h = w * 9 / 16; x = (1440 - w) * (.3 + .4 * z); y = (810 - h) / 2; im = P[0].resize((W, H), 2, box=(x, y, x + w, y + h))
        elif P: im = P[0].copy()
        else: im = Image.fromarray(A[min(j, len(A) - 1)])
        d = ImageDraw.Draw(im); neu = stufe > (K[i - 1][3] if i else 0); karte_(d, kt[0], kt[1], ez(.35, .8, t), b[0] == 'st' and b[2] in ('maul', 'maulvorn', 'gesicht', 'hinten')) if kt else None
        for q in range(11): x = W / 2 - 165 + 33 * q; an = q < stufe; rr = 11 + (6 * abs(math.sin(t * 5)) if neu and q == stufe - 1 and t < 2.5 else 0); d.ellipse((x - rr, 33 - rr, x + rr, 33 + rr), fill=OR if an else (60, 60, 60), outline='black', width=3)
        if 'einen Tiger gebaut' in tx and t > .9: d.text((W / 2, 170), 'TIGER', font=F(int(170 * min(1, .5 + (t - .9) * 2.5))), fill=(255, 214, 64), stroke_width=12, stroke_fill='black', anchor='mm')
        s = next((x for a, b_, x in C if a <= t / spr < b_), C[-1][2]); fs = 40 if F(40).getlength(s) < W - 80 else 28
        d.text((W / 2, 660), s, font=F(fs), fill='white', stroke_width=5, stroke_fill='black', anchor='mm'); q = t0 + t; m = f'ENTWURF   Szene {i + 1}   {int(q // 60)}:{int(q % 60):02d}'; wm = F(24).getlength(m); d.rounded_rectangle((W - wm - 44, 14, W - 14, 52), 10, fill=(0, 0, 0)); d.text((W - 29, 33), m, font=F(24), fill=(255, 210, 60), anchor='rm'); wk = F(24).getlength(kap); d.rounded_rectangle((14, 14, wk + 44, 52), 10, fill=(0, 0, 0)); d.text((29, 33), kap, font=F(24), fill='white', anchor='lm')
        p.stdin.write(im.tobytes())
    p.stdin.close(); assert p.wait() == 0; return i
if __name__ == '__main__':
    w0 = wave.open(f'build/v/{VK[0]}.wav'); sr = w0.getframerate(); X = np.zeros(int((Z[-1][0] + Z[-1][1] + .5) * sr), np.float32)
    for i, (t0, L) in enumerate(Z): w = wave.open(f'build/v/{VK[i]}.wav'); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; a = int(t0 * sr); X[a:a + len(x)] += x
    o = wave.open('build/stimme.wav', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(X, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
    with Pool(3) as q: list(q.imap_unordered(segment, [int(x) - 1 for x in sys.argv[1:]] or range(len(K))))
    open('build/liste.txt', 'w').write(''.join(f"file 's/{i:02d}.mkv'\n" for i in range(len(K)))); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'build/liste.txt', '-i', 'build/stimme.wav', '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', 'build/entwurf.mp4'], check=True); print('fertig')
