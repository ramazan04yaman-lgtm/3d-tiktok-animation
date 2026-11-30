BROWN = (0.62, 0.42, 0.25)
SHELL = (0.5, 0.33, 0.2)

def person(c, x, y=GY, s=1., g=1., rgb=None, a=1., rot=0., sy=1.):
    if a <= 0 or s <= 0.01: return
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s * sy)
    bw, bh = 96, 118
    c.move_to(-bw / 2, 0); c.line_to(-bw / 2, -bh + bw / 2); c.arc(0, -bh + bw / 2, bw / 2, math.pi, 2 * math.pi); c.line_to(bw / 2, 0); c.close_path()
    (c.set_source_rgba(*rgb, a) if rgb else col(c, g, a)); c.fill()
    c.arc(0, -bh - 46, 36, 0, 2 * math.pi); c.fill(); c.restore()

def jungle(c, T, dawn=0.):
    lg = cairo.LinearGradient(0, 0, 0, H)
    lg.add_color_stop_rgba(0, 0.1, 0.35, 0.3, 0.10 * (1 - dawn)); lg.add_color_stop_rgba(1, 0.05, 0.2, 0.18, 0.0); c.set_source(lg); c.paint()
    if dawn > 0:
        lg = cairo.LinearGradient(0, 0, 0, H); lg.add_color_stop_rgba(0, 1, 0.6, 0.25, 0.0); lg.add_color_stop_rgba(0.55, 1, 0.6, 0.25, 0.18 * dawn); lg.add_color_stop_rgba(1, 1, 0.6, 0.25, 0.0)
        c.set_source(lg); c.paint()
    for i in range(7):
        x = 60 + i * 165 + 30 * math.sin(i * 2.1)
        c.rectangle(x - 14, 0, 28 + (i % 3) * 8, H); c.set_source_rgba(0.12, 0.25, 0.22, 0.35); c.fill()
    c.new_path(); c.arc(860, 600, 44, 0, 2 * math.pi); col(c, 1, 0.8 * (1 - dawn)); c.fill()

def monkey(c, x, y=GY, s=1., T=0., tug=0., a=1., look=0.):
    c.save(); c.translate(x + tug * 6 * math.sin(T * 18), y); c.scale(s, s)
    c.move_to(-40, -20); c.curve_to(-110, -10, -120, -110, -80, -140); c.set_source_rgba(*BROWN, a); c.set_line_width(12); c.set_line_cap(cairo.LINE_CAP_ROUND); c.stroke()
    person(c, 0, 0, 0.9, rgb=BROWN, a=a, sy=0.82)
    hy = -(118 + 46) * 0.9 * 0.82
    for sx in (-1, 1):
        c.new_path(); c.arc(sx * 36, hy - 4, 15, 0, 2 * math.pi); c.set_source_rgba(*BROWN, a); c.fill()
        c.new_path(); c.arc(sx * 36, hy - 4, 8, 0, 2 * math.pi); c.set_source_rgba(0.85, 0.65, 0.45, a); c.fill()
    c.new_path(); c.save(); c.translate(0, hy + 8); c.scale(22, 16); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgba(0.85, 0.65, 0.45, a); c.fill()
    for sx in (-1, 1):
        c.new_path(); c.arc(sx * 11 + look * 4, hy - 6, 4, 0, 2 * math.pi); col(c, 0.08, a); c.fill()
    if tug > 0.3:
        for k in range(2):
            c.new_path(); c.arc(-34 - k * 10, hy - 20 + ((T * 80 + k * 20) % 30), 4, 0, 2 * math.pi); c.set_source_rgba(0.6, 0.8, 1, 0.8 * a); c.fill()
    c.restore()

def coconut(c, x, y, r, hole=1., a=1., glow=0.):
    c.new_path(); c.arc(x, y, r, 0, 2 * math.pi); c.set_source_rgba(*SHELL, a); c.fill()
    for i in range(18):
        th = i / 18 * 2 * math.pi; c.move_to(x + r * 0.82 * math.cos(th), y + r * 0.82 * math.sin(th)); c.line_to(x + r * math.cos(th), y + r * math.sin(th))
    c.set_source_rgba(0.35, 0.22, 0.12, a); c.set_line_width(3); c.stroke()
    if hole > 0:
        hr = r * 0.62 * hole
        c.new_path(); c.arc(x, y, hr + 8, 0, 2 * math.pi); c.set_source_rgba(0.95, 0.88, 0.7, a); c.fill()
        c.new_path(); c.arc(x, y, hr, 0, 2 * math.pi); c.set_source_rgba(0.08, 0.05, 0.03, a); c.fill()
        if glow > 0:
            rg = cairo.RadialGradient(x, y, 0, x, y, hr); rg.add_color_stop_rgba(0, *ACC, 0.6 * glow * a); rg.add_color_stop_rgba(1, *ACC, 0); c.set_source(rg); c.arc(x, y, hr, 0, 2 * math.pi); c.fill()

def nut(c, x, y, r, a=1.):
    c.new_path(); c.save(); c.translate(x, y); c.scale(r, r * 1.25); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*ACC, a); c.fill()
    for k in (-0.4, 0, 0.4):
        c.move_to(x + k * r, y - r); c.curve_to(x + k * r * 1.4, y, x + k * r * 1.4, y, x + k * r, y + r); c.set_source_rgba(0.6, 0.4, 0.1, a * 0.7); c.set_line_width(2); c.stroke()

def arm(c, x0, y0, x1, y1, w, rgb, a=1.):
    c.move_to(x0, y0); c.line_to(x1, y1); c.set_source_rgba(*rgb, a); c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_BUTT); c.stroke()

def hand(c, x, y, s, closed, rgb=(1, 1, 1), a=1., outline=False, rot=0.):
    """hand pointing to the right at (x,y); closed 0=open flat 1=fist"""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    def fill_or_stroke():
        if outline: c.set_source_rgba(*rgb, a); c.set_line_width(4 / s); c.stroke()
        else: c.set_source_rgba(*rgb, a); c.fill()
    rrect(c, -10, -38, 70, 76, 20); fill_or_stroke()
    for i in range(4):
        L = lerp(70, 22, closed); yy = -32 + i * 18
        rrect(c, 50, yy, L, 15, 7); fill_or_stroke()
    c.save(); c.translate(20, -38); c.rotate(lerp(-0.6, 0.6, closed)); rrect(c, 0, -10, 46 * lerp(1, 0.7, closed), 16, 8); fill_or_stroke(); c.restore()
    if closed > 0.6 and not outline:
        for i in range(3):
            c.move_to(68, -18 + i * 18); c.line_to(78, -18 + i * 18); c.set_source_rgba(0.3, 0.2, 0.12, a); c.set_line_width(2); c.stroke()
    c.restore()

def phone_in_hand(c, x, y, s, a=1., glow=1., nutk=0.):
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, -90, -170, 180, 320, 22)
    lg = cairo.LinearGradient(0, -170, 0, 150); lg.add_color_stop_rgba(0, *ACC, 0.35 * glow * a); lg.add_color_stop_rgba(1, 1, 0.5, 0.2, 0.15 * glow * a); c.set_source(lg); c.fill_preserve()
    c.set_source_rgba(1, 1, 1, a); c.set_line_width(6); c.stroke()
    if nutk > 0: nut(c, 0, -20, 40 * nutk, a)
    # fingers wrapping (outline)
    for i in range(4):
        rrect(c, -150, -60 + i * 50, 80, 40, 20); c.set_source_rgba(0.035, 0.035, 0.04, a); c.fill_preserve(); c.set_source_rgba(1, 1, 1, a); c.set_line_width(5); c.stroke()
    rrect(c, 60, -40, 60, 36, 18); c.set_source_rgba(0.035, 0.035, 0.04, a); c.fill_preserve(); c.set_source_rgba(1, 1, 1, a); c.stroke()
    c.move_to(-110, 150); c.line_to(-100, 420); c.move_to(60, 150); c.line_to(40, 420); c.set_source_rgba(1, 1, 1, a); c.stroke()
    c.restore()

def hunter(c, x, a=1., walk=0., T=0.):
    person(c, x, GY - 4 * abs(math.sin(T * 8)) * walk, 0.85, g=0.55, a=a)
    c.move_to(x - 58, GY - 222); c.line_to(x + 58, GY - 222); c.set_source_rgba(0.55, 0.42, 0.28, a); c.set_line_width(9); c.stroke()
    c.new_path(); c.arc(x, GY - 226, 32, math.pi, 2 * math.pi); c.close_path(); c.fill()

CAM = [(540, 960, 1.1, 1.0), (540, 940, 1.0, 1.04), (540, 940, 1.0, 1.04), (540, 940, 1.0, 1.05),
       (520, 960, 1.05, 1.12), (540, 960, 1.0, 1.06), (540, 960, 1.0, 1.04), (540, 960, 1.0, 1.04),
       (540, 900, 1.0, 1.05), (540, 920, 1.0, 1.03), (540, 920, 1.0, 1.03), (540, 920, 1.0, 1.06)]

def camera(T):
    si = scene_at(T); s = TL[si]; t = T - s['start']; u = t / s['dur']
    cx, cy, z0, z1 = CAM[si]
    z = lerp(z0, z1, ease(u) * 0.6 + u * 0.4)
    if si > 0:
        px, py, pz0, pz1 = CAM[si - 1]
        k = ease(t / 0.55)
        cx, cy, z = lerp(px, cx, k), lerp(py, cy, k), lerp(pz1, z, k)
    return cx, cy - 70, z * 1.22

def hud(c, T):
    si = scene_at(T); s = TL[si]; t = T - s['start']; P = s['phr']
    if si in (0, 4, 6): lab, val = "STUNDEN IN DER FALLE", (5 if si == 0 else (1 + int(8 * ap(t, 0.3, s['dur'] - 0.5)) if si == 4 else 9))
    elif si in (1, 2, 3): lab, val = "KÖDER", (1 if (si == 2 and t > 0.6) or si == 3 else 0)
    elif si == 8: lab, val = "MINUTEN AM HANDY", (5 if t < P[1] else 5 + int(55 * eout(ap(t, P[1] + 0.8, 1.5))))
    else: return
    k = 1
    rrect(c, 60, 430, 330, 118, 16); c.set_source_rgba(0.05, 0.05, 0.06, 0.88 * k); c.fill()
    c.rectangle(60, 430, 8, 118); c.set_source_rgba(*ACC, k); c.fill()
    text(c, 90, 464, lab, 20, k, 0.7, align='l', spacing=2)
    text(c, 90, 515, str(val), 50, k, rgb=ACC, align='l')

def scene_at(T):
    for i, s in enumerate(TL):
        if T < s['start'] + s['dur']: return i
    return len(TL) - 1

def draw(c, T):
    si = scene_at(T); s = TL[si]; t = T - s['start']; d = s['dur']; P = s['phr']
    if si <= 7: jungle(c, T, dawn=ap(t, 0, 1.5) if si == 6 else (1 if si == 7 else 0))
    bokeh(c, T)
    cx, cy, z = camera(T)
    for cc in (c, OV[0]):
        cc.translate(W / 2, H / 2); cc.scale(z, z); cc.translate(-cx, -cy)
    if si == 5: cta(c, t, P); return
    if si in (0, 2, 4, 6, 7): ground(c, 1)
    if si == 0:
        coconut(c, 620, GY - 50, 60, 0.0)
        c.move_to(680, GY - 50); c.line_to(760, GY - 30); c.line_to(760, GY); stroke(c, 0.6, 1, 4)
        arm(c, 520, GY - 90, 600, GY - 60, 22, BROWN)
        monkey(c, 470, GY, 1.0, T, tug=1)
        pill(c, 540, 720, "NICHTS HÄLT IHN FEST", ap(t, P[1], 0.3), 26)
    elif si == 1:
        hunter(c, 240, a=ap(t, 0, 0.4))
        k = ap(t, 0.3, 0.4)
        if k > 0:
            coconut(c, 620, 860, 200, hole=ap(t, 0.6, 1.4) * k)
            c.move_to(620, 860 - 200 - 120 * (1 - ap(t, 0.6, 1.0))); c.line_to(620, 860 - 210); stroke(c, 0.85, 1 - ap(t, 1.8, 0.3), 8)
        if t > P[1] - 0.2:
            hx = lerp(200, 520, ease(ap(t, P[1], 1.0)))
            arm(c, -100, 860, hx, 860, 70, (1, 1, 1), 0.9)
            hand(c, hx, 860, 1.0, 0, a=0.95)
            pill(c, 620, 1120, "PASST GENAU", ap(t, P[1] + 0.9, 0.3), 26)
    elif si == 2:
        coconut(c, 620, GY - 90, 90, 1.0, glow=ap(t, 0.6, 0.5))
        ny = lerp(600, GY - 90, eout(ap(t, 0.1, 0.6)))
        if t < 0.8: nut(c, 620, ny, 22)
        pill(c, 620, GY - 260, "KÖDER", ap(t, 0.6, 0.3), 24)
        hunter(c, lerp(300, -150, ease(ap(t, P[1], 1.4))), walk=1 if t > P[1] else 0, T=T)
    elif si == 3:
        c.rectangle(-300, 380, 1680, 1200); c.set_source_rgba(0.035, 0.035, 0.04, 0.0); c.fill()
        coconut(c, 640, 880, 220, 1.0, glow=1 - ap(t, 1.2, 0.4))
        if t < 1.3: nut(c, 640, 880, 30)
        pull = ap(t, P[1], 0.6)
        hx = lerp(230, 560, ease(ap(t, 0.2, 1.0))) - 40 * pull * (0.5 + 0.5 * math.sin(T * 16))
        clos = ap(t, 1.1, 0.4)
        arm(c, -100, 880, hx, 880, 76, BROWN)
        hand(c, hx, 880, 1.05, clos, rgb=BROWN)
        if clos > 0.6: nut(c, hx + 75, 880, 18)
        pill(c, 640, 600, "PACKT ZU", ap(t, 1.2, 0.3), 26, 0.85)
        if t > P[1]:
            c.new_path(); c.arc(640, 880, 140, 0, 2 * math.pi); c.set_source_rgba(*RED, 0.8 * ap(t, P[1] + 0.4, 0.3)); c.set_line_width(6); c.stroke()
            pill(c, 640, 1150, "PASST NICHT", ap(t, P[1] + 0.5, 0.3), 28)
    elif si == 4:
        coconut(c, 620, GY - 50, 60, 0.0)
        c.move_to(680, GY - 50); c.line_to(760, GY - 30); c.line_to(760, GY); stroke(c, 0.6, 1, 4)
        arm(c, 520, GY - 90, 600, GY - 60, 22, BROWN)
        monkey(c, 470, GY, 1.0, T, tug=1)
        if t > P[1]:
            k = ap(t, P[1], 0.4)
            hand(c, 300, 700, 0.8, 0, a=k, outline=True)
            text(c, 430, 700, "=", 60, k, 0.8)
            nut(c, 540, 700, 26, k * 0.35); bigx(c, 540, 700, 40, ap(t, P[1] + 0.6, 0.4), 0.8)
            pill(c, 420, 820, "HAND AUF = NUSS WEG", ap(t, P[1] + 1.0, 0.3), 24)
    elif si == 6:
        coconut(c, 620, GY - 50, 60, 0.0)
        arm(c, 520, GY - 90, 600, GY - 60, 22, BROWN)
        monkey(c, 470, GY, 1.0, T, tug=0.4, look=1)
        hunter(c, lerp(1100, 820, ease(ap(t, 0.2, 1.4))), walk=1 if t < 1.6 else 0, T=T)
        if card(c, 540, 700, 760, 170, ap(t, P[1], 0.35)):
            text(c, 0, -35, "„ICH FANGE KEINE AFFEN.", 32, 1, 0.9)
            text(c, 0, 25, "SIE HALTEN SICH SELBST FEST.“", 32, ap(t, P[1] + 1.4, 0.3), rgb=ACC); c.restore()
    elif si == 7:
        monkey(c, 470, GY, 1.0, T, tug=1)
        coconut(c, 620, GY - 50, 60, 0.0)
        arm(c, 520, GY - 90, 600, GY - 60, 22, BROWN)
        bubble(c, 330, GY - 330, "LASS LOS!", ap(t, 0.3, 0.3))
        k = ap(t, P[1], 0.5)
        if k > 0:
            c.rectangle(-300, 380, 1680, 1200); c.set_source_rgba(0.035, 0.035, 0.04, 0.95 * k); c.fill()
            hand(c, 380, 820, 2.2 * back(k), 0.0, a=k, outline=True, rot=-1.2)
    elif si == 8:
        phone_in_hand(c, 600, 820, 1.0, glow=0.7 + 0.3 * math.sin(T * 3))
        pill(c, 600, 560, "NUR 5 MINUTEN", ap(t, P[1], 0.3) * (1 - ap(t, P[1] + 1.6, 0.3)), 26)
    elif si == 9:
        c.move_to(540, 420); c.line_to(540, 1350); c.set_source_rgba(*ACC, 0.8); c.set_line_width(4); c.stroke()
        coconut(c, 270, 820, 130, 1.0)
        arm(c, -50, 820, 230, 820, 50, BROWN); hand(c, 230, 820, 0.7, 1, rgb=BROWN)
        phone_in_hand(c, 810, 820, 0.7)
        pill(c, 540, 1180, "NIEMAND ZWINGT DICH", ap(t, 0.2, 0.3), 26)
        pill(c, 540, 1260, "DU LÄSST NICHT LOS", ap(t, P[1], 0.3), 26, 0.85)
    elif si == 10:
        pill(c, 540, 560, "NICHT NUR DAS HANDY", ap(t, 0.2, 0.3), 26)
        labs = ["DER JOB", "DER FALSCHE MENSCH", "DER GROLL"]
        ws = [len(" ".join(script_words_scene10[:k])) for k in range(3)]
        for i, lab in enumerate(labs):
            k = ap(t, P[1] + i * 1.6, 0.35)
            if k <= 0: continue
            y = 720 + i * 200
            arm(c, -80, y, 300, y, 44, (1, 1, 1), k * 0.9); hand(c, 300, y, 0.6 * back(k), 1, a=k)
            nut(c, 360, y, 14, k)
            pill(c, 680, y, lab, k, 28, 0.9 if i == 0 else 0.8)
    elif si == 11:
        op = ap(t, 0.3, 1.0)
        arm(c, -80, 820, 380, 820, 70, (1, 1, 1), 0.9)
        hand(c, 380, 820, 1.2, 1 - op)
        ny = 820 + 400 * ap(t, 0.9, 0.8) ** 2
        nut(c, 470, ny, 20, 1 - ap(t, 1.5, 0.3))
        if op >= 1:
            rg = cairo.RadialGradient(470, 820, 0, 470, 820, 320); rg.add_color_stop_rgba(0, *ACC, 0.3 * ap(t, 1.3, 0.6)); rg.add_color_stop_rgba(1, *ACC, 0)
            c.set_source(rg); c.arc(470, 820, 320, 0, 2 * math.pi); c.fill()
        pill(c, 540, 600, "HAND ÖFFNEN", ap(t, 0.6, 0.3), 28)
        share_arrow(c, 760, 1120, 0.9, ap(t, P[1], 0.4))
        pill(c, 760, 1240, "SCHICK ES WEITER", ap(t, P[1] + 0.3, 0.3), 24)

script_words_scene10 = []
