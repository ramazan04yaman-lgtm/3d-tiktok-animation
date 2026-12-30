# Beschriftung + Leuchten für die Stilprobe -> build/stil_gold.png, build/stil_angler.png
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

FT = ['../rex/font/M900.ttf']
def f(s):
    q = ImageFont.truetype(FT[0], s)
    try: q.set_variation_by_axes([900])
    except Exception: pass
    return q
def mach(a, schild, ok, wort):
    im = Image.open(f'build/{a}.png').convert('RGB').resize((1080, 1920), Image.LANCZOS)
    hell = im.point(lambda v: max(0, v - 165) * 2)
    if a == 'angler': im = ImageChops.screen(im, hell.filter(ImageFilter.GaussianBlur(60)).point(lambda v: min(255, int(v * 1.5)))); im = ImageChops.screen(im, hell.filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(v * .4)))
    d = ImageDraw.Draw(im); g = f(44); w = d.textlength(schild, font=g); x0 = 540 - (w + 118) / 2; y = 205
    d.rounded_rectangle((x0, y, x0 + w + 118, y + 84), 42, fill=(8, 8, 10), outline=(255, 214, 40), width=5); cx, cy = x0 + 48, y + 42
    if ok: d.ellipse((cx - 25, cy - 25, cx + 25, cy + 25), fill=(40, 200, 90)); d.line((cx - 12, cy + 1, cx - 3, cy + 11, cx + 13, cy - 10), fill='white', width=7, joint='curve')
    else: d.polygon((cx, cy - 26, cx + 28, cy + 22, cx - 28, cy + 22), fill=(255, 205, 30)); d.line((cx, cy - 10, cx, cy + 7), fill=(20, 20, 20), width=7); d.ellipse((cx - 4, cy + 11, cx + 4, cy + 19), fill=(20, 20, 20))
    d.text((x0 + 86, cy), schild, font=g, fill='white', anchor='lm'); d.text((540, 1255), wort, font=f(74), fill='white', stroke_width=9, stroke_fill='black', anchor='mm'); im.save(f'build/stil_{a}.png'); return im
A = mach('gold', 'ZU DUNKEL', False, 'TIEFSEE'); B = mach('angler', 'LEUCHTKÖDER', True, 'GLÜCKWUNSCH')
C = Image.new('RGB', (1000, 889)); C.paste(A.resize((500, 889)), (0, 0)); C.paste(B.resize((500, 889)), (500, 0)); C.save('build/b2.png')
