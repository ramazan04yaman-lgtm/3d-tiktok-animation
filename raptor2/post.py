# Bilder -> 30 fps passend zur Stimme, 1080x1920, Untertitel + Beschriftungen + Ton -> build/raptor.mp4
# python post.py [szenen, z. B. 0,1]   (ohne Angabe: alles). SCHNELL=1: ohne Bewegungs-Interpolation
import json, os, sys, re, subprocess, math, numpy as np; from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageDraw, ImageFont
TL = json.load(open('build/timeline.json')); S = TL['sentences']; FPS = 30; W, HH = 1080, 1920; NS = len(S)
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
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', f'{r:.5f}', '-pattern_type', 'glob', '-i', f'{DIR}/{i:02d}_*.jpg', '-vf', f"settb=1/90000,setpts='({T})/TB',{mi},scale={W}:{HH}:flags=lanczos,eq=contrast=1.04:saturation=1.06,unsharp=5:5:0.6,tpad=stop_mode=clone:stop_duration=2", '-frames:v', str(n), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', out], check=True); open(out + '.key', 'w').write(key); return out
back = lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2; ease = lambda k: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, k)))
def text(d, xy, s, f, fill='white', sw=0, sf='black'): d.text(xy, s, font=f, fill=fill, stroke_width=sw, stroke_fill=sf, anchor='mm')
def kasten(s, art):  # schwarze Pille mit gelbem Rand: Haken = Lösung, Dreieck = Problem
    f = F(44); w = int(f.getlength(s)) + 122; im = Image.new('RGBA', (w + 8, 92), 0); d = ImageDraw.Draw(im); d.rounded_rectangle((4, 4, w + 3, 87), 42, fill=(8, 8, 10, 245), outline=(255, 214, 40), width=5); x, y = 52, 46
    if art: d.ellipse((x - 25, y - 25, x + 25, y + 25), fill=(40, 200, 90)); d.line((x - 12, y + 1, x - 3, y + 11, x + 13, y - 10), fill='white', width=7, joint='curve')
    else: d.polygon((x, y - 27, x + 28, y + 21, x - 28, y + 21), fill=(255, 205, 30)); d.line((x, y - 11, x, y + 6), fill=(20, 20, 20), width=7); d.ellipse((x - 4, y + 10, x + 4, y + 18), fill=(20, 20, 20))
    d.text((90, y), s, font=f, fill='white', anchor='lm'); return im
# (Szene, Wort, Text, Dauer, 1 = Lösung / 0 = Problem)
CHIPS = [(1, 'schnabel', 'NUR EIN SCHNABEL', 1.1, 0), (1, 'keine', 'KEIN FUTTER', .8, 0), (2, 'schnauze', 'LANGE SCHNAUZE', 1.1, 1), (2, 'gezackt', 'SÄGEZÄHNE', 1.3, 1), (3, 'fleisch', 'FLEISCHFRESSER', .8, 1), (4, 'kurzen', 'ZU LANGSAM', 1.4, 0), (5, 'kräftig', 'LANGE BEINE', 1.1, 1), (5, 'schwanz', 'STEIFER SCHWANZ', 1.4, 1), (6, 'schnell', 'TURBO', .6, 1), (7, 'schwerer', 'ZU LEICHT', 1.2, 0), (8, 'kralle', 'SICHELKRALLE', 1.5, 1), (9, 'stumpf', 'WIRD STUMPF', .7, 0), (10, 'hoch', 'EINKLAPPBAR', 1.3, 1), (11, 'eiskalt', 'EISKALT', .8, 0), (12, 'federn', 'FEDERKLEID', 1.0, 1), (12, 'fliegen', 'FLIEGEN GEHT NICHT', .8, 0), (13, 'krallst', 'FESTGEKRALLT', 1.1, 1), (13, 'boden', 'ERWISCHT', .8, 1), (14, 'beißt', 'GEGENWEHR', 1.3, 0), (15, 'begräbt', 'VERSCHÜTTET', 1.3, 0), (17, 'museum', '75 MIO. JAHRE SPÄTER', 1.5, 1)]
GELB = set()
IM = {c[2]: kasten(c[2], c[4]) for c in CHIPS}; WORDS = [(w['w'], w['s'], w['e'], i) for i, s in enumerate(S) for w in s['words']]
def put(im, q, x, y, k): z = max(.02, back(k)); q = q.resize((max(1, int(q.width * z)), max(1, int(q.height * z))), 1) if abs(z - 1) > .01 else q; im.alpha_composite(q, (max(0, int(min(W - q.width, max(0, x - q.width / 2)))), max(0, int(y - q.height / 2))))
def overlay(T):
    im = Image.new('RGBA', (W, HH), 0); d = ImageDraw.Draw(im); i = max(k for k in range(NS) if st[k] <= T + 1e-6); u = (T - st[i]) / (st[i + 1] - st[i]); u = float(np.interp(u, LF[i][1], LF[i][0]))
    for s, w, tx, du, _ in CHIPS:
        a = T - WT(s, w)
        if s == i and 0 <= a <= du: put(im, IM[tx], W / 2, 420, min(1, a / .25, (du - a) / .18))
    m = WT(NS - 1, 'velociraptor'); cur = next((w for n, w in enumerate(WORDS) if w[1] - .03 <= T < min(w[2] + .35, WORDS[n + 1][1] - .03 if n + 1 < len(WORDS) else 1e9)), None)
    if T >= m - .03:  # Auflösung
        z = max(.02, back((T - m + .03) / .3)); g = Image.new('RGBA', (W, 400), 0); fs = 270
        while F(fs).getlength('VELOCIRAPTOR') > W - 90: fs -= 4
        text(ImageDraw.Draw(g), (W / 2, 160), 'VELOCIRAPTOR', F(fs), (255, 214, 64), 14); g = g.resize((max(1, int(W * z)), max(1, int(400 * z))), 1); g = g.crop(((g.width - W) // 2, 0, (g.width - W) // 2 + W, g.height)) if g.width > W else g; im.alpha_composite(g, ((W - g.width) // 2, int(330 - g.height / 2)))
    elif cur:
        s = re.sub(r'[.,!?;:]', '', cur[0]).upper().replace('ß', 'SS'); fs = 88
        while F(fs).getlength(s) > W - 110: fs -= 4
        z = .82 + .18 * min(1, max(0, (T - cur[1] + .03) / .09)); text(d, (W / 2, 1310), s, F(int(fs * z)), (255, 210, 40) if nm(cur[0]) in GELB else 'white', 10)
    return im
def main():
    with ThreadPoolExecutor(int(os.environ.get('PAR', '2'))) as ex: ps = list(ex.map(teil, only))
    open('build/teile.txt', 'w').write(''.join(f"file '{os.path.basename(p)}'\n" for p in ps)); a, b = fr[only[0]], fr[only[-1] + 1]; out = ('build/roh.mp4' if os.environ.get('ROH') else 'build/raptor.mp4') if len(only) == NS else 'build/probe.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', 'build/teile.txt', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{HH}', '-r', str(FPS), '-i', '-', '-ss', f'{a / FPS:.4f}', '-i', 'build/mix.wav', '-filter_complex', f'[0:v]setpts=N/{FPS}/TB[a];[a][1:v]overlay=shortest=1:format=auto,format=yuv420p[v]', '-map', '[v]', '-map', '2:a', '-t', f'{(b - a) / FPS:.4f}', '-c:v', 'libx264', '-preset', 'slow', '-b:v', '7000k', '-maxrate', '9000k', '-bufsize', '14000k', '-profile:v', 'high', '-level', '4.1', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for n in range(a, b): p.stdin.write(overlay(n / FPS).tobytes())
    p.stdin.close(); assert p.wait() == 0; print(out, (b - a) / FPS)
if __name__ == '__main__': main()
