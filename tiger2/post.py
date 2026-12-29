# Bilder -> 30 fps passend zur Stimme, 1080x1920, Untertitel + Beschriftungen + Ton -> build/tiger.mp4
# python post.py [szenen, z. B. 0,1]   (ohne Angabe: alles). SCHNELL=1: ohne Bewegungs-Interpolation
import json, os, sys, re, subprocess, math, numpy as np; from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageDraw, ImageFont
TL = json.load(open('build/timeline.json')); S = TL['sentences']; SP = json.load(open('build/spur.json')); FPS = 30; W, HH = 1080, 1920; NS = len(S)
only = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else list(range(NS)); fa = {}
F = lambda s, w=900: fa.setdefault((s, w), ImageFont.truetype(f'font/M{w}.ttf', s)); nm = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
st = [0.] + [S[i]['start'] - .08 for i in range(1, NS)] + [TL['duration']]; fr = [round(x * FPS) for x in st]
def WT(i, p): return next((w['s'] for w in S[i]['words'] if nm(w['w']).startswith(p)), S[i]['start'])
Z = json.load(open('zeiten.json')); zs = [0.] + [Z['sentences'][i]['start'] - .08 for i in range(1, NS)] + [Z['duration']]
def lauf(i):  # Zeitverlauf: Stelle im gerenderten Bild (0..1) <-> Stelle im gesprochenen Satz (0..1), weich an die Wörter angepasst
    L = st[i + 1] - st[i]; K = zs[i + 1] - zs[i]; g = np.linspace(0, 1, 201); x = [0.] + [(w['s'] - zs[i]) / K for w in Z['sentences'][i]['words']] + [1.]; y = [0.] + [(w['s'] - st[i]) / L for w in S[i]['words']] + [1.]
    d = np.interp(g, x, np.array(y) - np.array(x)); b = .30 / L * 200; k = np.exp(-.5 * (np.arange(-90, 91) / b)**2); k /= k.sum(); v = np.convolve(np.r_[-d[90:0:-1], d, -d[-2:-92:-1]], k, 'valid'); v[0] = v[-1] = 0
    h = np.clip(np.diff(g + v), .6 / 200, 1.6 / 200); return g, np.r_[0, np.cumsum(h) / h.sum()]
LF = [lauf(i) for i in range(NS)]
DIR = 'build/roh' if os.environ.get('ROH') else 'build/film'
def teil(i):  # Szene i auf Satzlänge strecken/stauchen und flüssig auf 30 fps bringen
    n = fr[i + 1] - fr[i]; have = len([f for f in os.listdir(DIR) if f.startswith(f'{i:02d}_')]); out = f'{DIR}_{i:02d}.mkv'; g, v = LF[i]; key = f'{n}_{have}_{np.abs(v - g).max():.5f}_{v[70]:.5f}_{os.environ.get("SCHNELL", "")}_{max(os.path.getmtime(f"{DIR}/{f}") for f in os.listdir(DIR) if f.startswith(f"{i:02d}_")):.0f}'
    if os.path.exists(out) and os.path.exists(out + '.key') and open(out + '.key').read() == key: return out
    kn = np.linspace(0, 1, 21); tz = np.interp(kn, g, v) * n / FPS; T = '+'.join(f'{(tz[k + 1] - tz[k]) / (have / 20):.6f}*clip(N-{k * have / 20:.3f},0,{have / 20:.3f})' for k in range(20)); r = have / (n / FPS); mi = f'fps={FPS}' if os.environ.get('SCHNELL') or os.environ.get('ROH') else f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=fdiff:scd_threshold=8'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', f'{r:.5f}', '-pattern_type', 'glob', '-i', f'{DIR}/{i:02d}_*.jpg', '-vf', f"settb=1/90000,setpts='({T})/TB',{mi},scale={W}:{HH}:flags=lanczos,eq=contrast=1.10:saturation=1.16:brightness=-0.012,unsharp=5:5:0.5,tpad=stop_mode=clone:stop_duration=2", '-frames:v', str(n), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', out], check=True); open(out + '.key', 'w').write(key); return out
back = lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2; ease = lambda k: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, k)))
def text(d, xy, s, f, fill='white', sw=0, sf='black'): d.text(xy, s, font=f, fill=fill, stroke_width=sw, stroke_fill=sf, anchor='mm')
def kasten(s, rot=False):  # fertige Beschriftung als Bild
    f = F(42); w = int(f.getlength(s)) + 48 + (52 if rot else 0); im = Image.new('RGBA', (w + 8, 80), 0); d = ImageDraw.Draw(im); d.rounded_rectangle((4, 4, w + 3, 75), 36 if rot else 12, fill=(18, 18, 20, 235), outline=(232, 50, 60) if rot else 'white', width=4)
    if rot: d.ellipse((18, 18, 62, 62), fill=(232, 50, 60)); text(d, (40, 40), '!', F(34)); d.text((76, 40), s, font=f, fill='white', anchor='lm')
    else: text(d, (w / 2 + 4, 40), s, f)
    return im
# (Szene, Wort, Text, Spurpunkt, dx, dy, Dauer) / Chips: (Szene, Wort, Text)
TAGS = [(3, 'schwarze', 'SCHWARZE STREIFEN', 'st3', 120, -300, 1.3), (5, 'ballen', 'WEICHE BALLEN', 'ba5', -140, 330, 1.1), (5, 'krallen', 'KRALLEN EINGEZOGEN', 'kr5', -140, 240, 1.5), (13, 'weiße', 'WEISSE OHRFLECKEN', 'oh13', 0, 420, 1.3)]
CHIPS = [(0, 'verfolgen', 'BEUTE WEG', .6), (1, 'schleichst', 'ANSCHLEICHEN', 1.3), (2, 'leuchtet', 'ZU AUFFÄLLIG', 1.2), (3, 'hirsche', 'SO SIEHT ES DER HIRSCH', 1.9), (4, 'verrät', 'ZU LAUT', .6), (6, 'zehnte', '1 VON 10', .8), (7, 'dreißig', 'BIS ZU 30 KG', 1.5), (8, 'warm', 'ZU HEISS', .7), (10, 'revier', 'RIVALE', .6), (11, 'drei', '3 KM WEIT', 1.0), (12, 'verlieren', 'JUNGES VERLOREN', 1.4)]
GELB = set('dschungel beute schleichst oranges fell leuchtet schwarze streifen hirsche orange grün laub verrät ballen krallen zehnte jagd dreißig kilo mittagshitze fluss wasser tiger revier kratzspuren duft brüllen kilometer jungen gras ohren weiße flecken'.split())
TAGS = [(*t[:6], min([t[6]] + [WT(b[0], b[1]) - WT(t[0], t[1]) for b in TAGS if b[0] == t[0] and WT(b[0], b[1]) > WT(t[0], t[1])])) for t in TAGS]  # nie zwei Schilder gleichzeitig
IM = {t[2]: kasten(t[2]) for t in TAGS} | {c[2]: kasten(c[2], True) for c in CHIPS}; WORDS = [(w['w'], w['s'], w['e'], i) for i, s in enumerate(S) for w in s['words']]
def put(im, q, x, y, k): z = max(.02, back(k)); q = q.resize((max(1, int(q.width * z)), max(1, int(q.height * z))), 1) if abs(z - 1) > .01 else q; im.alpha_composite(q, (max(0, int(min(W - q.width, max(0, x - q.width / 2)))), max(0, int(y - q.height / 2))))
def overlay(T):
    im = Image.new('RGBA', (W, HH), 0); d = ImageDraw.Draw(im); i = max(k for k in range(NS) if st[k] <= T + 1e-6); u = (T - st[i]) / (st[i + 1] - st[i]); u = float(np.interp(u, LF[i][1], LF[i][0]))
    for s, w, tx, p, dx, dy, du in TAGS:
        a = T - WT(s, w)
        if s != i or a < 0 or a > du: continue
        k = min(1, a / .25, (du - a) / .18); P = SP[p]['p']; q = min(39.999, max(0, u * 40)); j = int(q); x, y = (P[j][m] + (P[j + 1][m] - P[j][m]) * (q - j) for m in (0, 1)); b = IM[tx]; bx = min(W - b.width / 2 - 24, max(b.width / 2 + 24, x + dx)); by = max(170, y + dy); e = ease(a / .3); ex, ey = bx + (x - bx) * e, by + (y - by) * e
        d.line((bx, by, ex, ey), fill=(0, 0, 0, 150), width=8); d.line((bx, by, ex, ey), fill='white', width=4); d.ellipse((ex - 11, ey - 11, ex + 11, ey + 11), fill='white', outline=(0, 0, 0, 170), width=3); d.ellipse((ex - 5, ey - 5, ex + 5, ey + 5), fill=(232, 176, 32)); put(im, b, bx, by, k)
    for s, w, tx, du in CHIPS:
        a = T - WT(s, w)
        if s == i and 0 <= a <= du: put(im, IM[tx], W / 2, 430, min(1, a / .25, (du - a) / .18))
    m = WT(NS - 1, 'tiger'); cur = next((w for n, w in enumerate(WORDS) if w[1] - .03 <= T < min(w[2] + .35, WORDS[n + 1][1] - .03 if n + 1 < len(WORDS) else 1e9)), None)
    if T >= m - .03:  # Auflösung
        z = max(.02, back((T - m + .03) / .3)); g = Image.new('RGBA', (W, 400), 0); fs = 270
        while F(fs).getlength('TIGER') > W - 90: fs -= 4
        text(ImageDraw.Draw(g), (W / 2, 160), 'TIGER', F(fs), (255, 214, 64), 14); g = g.resize((max(1, int(W * z)), max(1, int(400 * z))), 1); g = g.crop(((g.width - W) // 2, 0, (g.width - W) // 2 + W, g.height)) if g.width > W else g; im.alpha_composite(g, ((W - g.width) // 2, int(330 - g.height / 2)))
    elif cur:
        s = re.sub(r'[.,!?;:]', '', cur[0]).upper().replace('ß', 'SS'); fs = 88
        while F(fs).getlength(s) > W - 110: fs -= 4
        z = .82 + .18 * min(1, max(0, (T - cur[1] + .03) / .09)); text(d, (W / 2, 1240), s, F(int(fs * z)), (255, 210, 40) if nm(cur[0]) in GELB else 'white', 10)
    return im
def main():
    with ThreadPoolExecutor(int(os.environ.get('PAR', '2'))) as ex: ps = list(ex.map(teil, only))
    open('build/teile.txt', 'w').write(''.join(f"file '{os.path.basename(p)}'\n" for p in ps)); a, b = fr[only[0]], fr[only[-1] + 1]; out = ('build/roh.mp4' if os.environ.get('ROH') else 'build/tiger.mp4') if len(only) == NS else 'build/probe.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', 'build/teile.txt', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{HH}', '-r', str(FPS), '-i', '-', '-ss', f'{a / FPS:.4f}', '-i', 'build/mix.wav', '-filter_complex', f'[0:v]setpts=N/{FPS}/TB[a];[a][1:v]overlay=shortest=1:format=auto,format=yuv420p[v]', '-map', '[v]', '-map', '2:a', '-t', f'{(b - a) / FPS:.4f}', '-c:v', 'libx264', '-preset', 'slow', '-b:v', '7000k', '-maxrate', '9000k', '-bufsize', '14000k', '-profile:v', 'high', '-level', '4.1', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for n in range(a, b): p.stdin.write(overlay(n / FPS).tobytes())
    p.stdin.close(); assert p.wait() == 0; print(out, (b - a) / FPS)
if __name__ == '__main__': main()
