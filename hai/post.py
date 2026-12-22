# Bilder -> 30 fps passend zur Stimme, 1080x1920, Untertitel + Beschriftungen + Ton -> build/teil35.mp4
# python post.py [szenen, z. B. 0,1]   (ohne Angabe: alles). SCHNELL=1: ohne Bewegungs-Interpolation
import json, os, sys, re, subprocess, math; from concurrent.futures import ThreadPoolExecutor; from PIL import Image, ImageDraw, ImageFont
TL = json.load(open('build/timeline.json')); S = TL['sentences']; D0 = json.load(open('dauer.json')); SP = json.load(open('build/spur.json')); FPS = 30; W, HH = 1080, 1920; NS = len(S)
only = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else list(range(NS)); fa = {}
F = lambda s, w=900: fa.setdefault((s, w), ImageFont.truetype(f'font/M{w}.ttf', s)); nm = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
st = [0.] + [S[i]['start'] - .08 for i in range(1, NS)] + [TL['duration']]; fr = [round(x * FPS) for x in st]
def WT(i, p): return next((w['s'] for w in S[i]['words'] if nm(w['w']).startswith(p)), S[i]['start'])
def teil(i):  # Szene i auf Satzlänge strecken/stauchen und flüssig auf 30 fps bringen
    n = fr[i + 1] - fr[i]; have = len([f for f in os.listdir('build/film') if f.startswith(f'{i:02d}_')]); out = f'build/teil_{i:02d}.mkv'; key = f'{n}_{have}_{os.environ.get("SCHNELL", "")}'
    if os.path.exists(out) and os.path.exists(out + '.key') and open(out + '.key').read() == key: return out
    r = have / (n / FPS); mi = f'fps={FPS}' if os.environ.get('SCHNELL') else f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=fdiff:scd_threshold=8'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', f'{r:.5f}', '-i', f'build/film/{i:02d}_%04d.jpg', '-vf', f'{mi},scale={W}:{HH}:flags=lanczos,unsharp=5:5:0.5,tpad=stop_mode=clone:stop_duration=2', '-frames:v', str(n), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', out], check=True); open(out + '.key', 'w').write(key); return out
back = lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2; ease = lambda k: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, k)))
def text(d, xy, s, f, fill='white', sw=0, sf='black'): d.text(xy, s, font=f, fill=fill, stroke_width=sw, stroke_fill=sf, anchor='mm')
def kasten(s, rot=False):  # fertige Beschriftung als Bild
    f = F(42); w = int(f.getlength(s)) + 48 + (52 if rot else 0); im = Image.new('RGBA', (w + 8, 80), 0); d = ImageDraw.Draw(im); d.rounded_rectangle((4, 4, w + 3, 75), 36 if rot else 12, fill=(18, 18, 20, 235), outline=(232, 50, 60) if rot else 'white', width=4)
    if rot: d.ellipse((18, 18, 62, 62), fill=(232, 50, 60)); text(d, (40, 40), '!', F(34)); d.text((76, 40), s, font=f, fill='white', anchor='lm')
    else: text(d, (w / 2 + 4, 40), s, f)
    return im
# (Szene, Wort, Text, Spurpunkt, dx, dy, Dauer) / Chips: (Szene, Wort, Text)
TAGS = [(0, 'weißer', 'WEISSER HAI', 'hai', 120, -210, 1.9), (0, 'orca', 'ORCA', 'orca', 210, -300, 1.6), (1, 'schießt', 'BIS ZU 50 KM/H', 'tempo', 0, -210, 2.2), (3, 'nase', 'SUPERNASE', 'nase', 40, -230, 2.4), (5, 'busse', '24 METER', 'meter', 40, -200, 2.4), (6, 'leber', 'LEBER', 'leber', -40, -260, 2.6), (7, 'männerhand', '18 CM', 'zahn', -330, 90, 2.0), (9, 'wärmer', 'WARMER KÖRPER', 'warm', -60, -330, 1.8), (11, 'frisst', 'WAL', 'wal', 160, -190, 1.3), (12, 'orca', 'ORCA', 'orca2', -270, 60, 2.0), (12, 'größte', 'GRÖSSTER HAI', 'riese', 60, -260, 2.6)]
CHIPS = [(2, 'rudel', 'RUDELJAGD', 1.8), (4, 'gelähmt', 'SCHOCKSTARRE', 1.6), (8, 'eiskalte', 'EISKALT', 2.0), (10, 'hunger', 'RIESIGER HUNGER', 2.0)]
IM = {t[2]: kasten(t[2]) for t in TAGS} | {c[2]: kasten(c[2], True) for c in CHIPS}; WORDS = [(w['w'], w['s'], w['e'], i) for i, s in enumerate(S) for w in s['words']]
def put(im, q, x, y, k): z = max(.02, back(k)); q = q.resize((max(1, int(q.width * z)), max(1, int(q.height * z))), 1) if abs(z - 1) > .01 else q; im.alpha_composite(q, (max(0, int(min(W - q.width, max(0, x - q.width / 2)))), max(0, int(y - q.height / 2))))
def overlay(T):
    im = Image.new('RGBA', (W, HH), 0); d = ImageDraw.Draw(im); i = max(k for k in range(NS) if st[k] <= T + 1e-6); u = (T - st[i]) / (st[i + 1] - st[i])
    for s, w, tx, p, dx, dy, du in TAGS:
        a = T - WT(s, w)
        if s != i or a < 0 or a > du: continue
        k = min(1, a / .25, (du - a) / .18); P = SP[p]['p']; q = min(39.999, max(0, u * 40)); j = int(q); x, y = (P[j][m] + (P[j + 1][m] - P[j][m]) * (q - j) for m in (0, 1)); b = IM[tx]; bx = min(W - b.width / 2 - 24, max(b.width / 2 + 24, x + dx)); by = max(170, y + dy); e = ease(a / .3); ex, ey = bx + (x - bx) * e, by + (y - by) * e
        d.line((bx, by, ex, ey), fill=(0, 0, 0, 150), width=8); d.line((bx, by, ex, ey), fill='white', width=4); d.ellipse((ex - 11, ey - 11, ex + 11, ey + 11), fill='white', outline=(0, 0, 0, 170), width=3); d.ellipse((ex - 5, ey - 5, ex + 5, ey + 5), fill=(232, 176, 32)); put(im, b, bx, by, k)
    for s, w, tx, du in CHIPS:
        a = T - WT(s, w)
        if s == i and 0 <= a <= du: put(im, IM[tx], W / 2, 430, min(1, a / .25, (du - a) / .18))
    if T < 2.6: b = kasten('TEIL 35'); put(im, b, W / 2, 300, min(1, (T + .3) / .25, (2.6 - T) / .2))
    m = WT(NS - 1, 'megalodon'); cur = next((w for n, w in enumerate(WORDS) if w[1] - .03 <= T < min(w[2] + .35, WORDS[n + 1][1] - .03 if n + 1 < len(WORDS) else 1e9)), None)
    if T >= m - .03:  # Auflösung
        z = max(.02, back((T - m + .03) / .3)); g = Image.new('RGBA', (W, 260), 0); fs = 132
        while F(fs).getlength('MEGALODON') > W - 90: fs -= 4
        text(ImageDraw.Draw(g), (W / 2, 130), 'MEGALODON', F(fs), (255, 214, 64), 14); g = g.resize((max(1, int(W * z)), max(1, int(260 * z))), 1); g = g.crop(((g.width - W) // 2, 0, (g.width - W) // 2 + W, g.height)) if g.width > W else g; im.alpha_composite(g, ((W - g.width) // 2, int(430 - g.height / 2)))
    elif cur:
        s = re.sub(r'[.,!?;:]', '', cur[0]).upper().replace('ß', 'SS'); fs = 88
        while F(fs).getlength(s) > W - 110: fs -= 4
        z = .82 + .18 * min(1, max(0, (T - cur[1] + .03) / .09)); text(d, (W / 2, 1240), s, F(int(fs * z)), 'white', 9)
    return im
def main():
    with ThreadPoolExecutor(int(os.environ.get('PAR', '2'))) as ex: ps = list(ex.map(teil, only))
    open('build/teile.txt', 'w').write(''.join(f"file '{os.path.basename(p)}'\n" for p in ps)); a, b = fr[only[0]], fr[only[-1] + 1]; out = 'build/teil35.mp4' if len(only) == NS else 'build/probe.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', 'build/teile.txt', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{HH}', '-r', str(FPS), '-i', '-', '-ss', f'{a / FPS:.4f}', '-i', 'build/mix.wav', '-filter_complex', '[0:v]setpts=PTS-STARTPTS[a];[a][1:v]overlay=shortest=1:format=auto,format=yuv420p[v]', '-map', '[v]', '-map', '2:a', '-t', f'{(b - a) / FPS:.4f}', '-c:v', 'libx264', '-preset', 'slow', '-b:v', '7000k', '-maxrate', '9000k', '-bufsize', '14000k', '-profile:v', 'high', '-level', '4.1', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for n in range(a, b): p.stdin.write(overlay(n / FPS).tobytes())
    p.stdin.close(); assert p.wait() == 0; print(out, (b - a) / FPS)
if __name__ == '__main__': main()
