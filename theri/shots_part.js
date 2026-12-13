// ---------- Helfer ----------
const flash = (k, col = '255,40,30') => { if (k > 0) svg.push(`<rect x="0" y="0" width="1080" height="1920" fill="rgba(${col},${(0.35 * k).toFixed(3)})"/>`); };
function chip(text, x, y, k, col = '#f3c63f') { if (k <= 0) return; ui.push(`<div class="pill" style="left:${x}px;top:${y}px;border-color:${col};transform:translate(-50%,-50%) scale(${back(k)})">${text}</div>`); }
function title(text, y, k, size = 92, col = '#ffe14a') { if (k <= 0) return; const s = back(k); svg.push(`<text x="540" y="${y}" text-anchor="middle" font-family="M" font-weight="900" font-size="${size}" fill="${col}" stroke="#000" stroke-width="16" paint-order="stroke" transform="translate(540,${y}) scale(${s}) translate(-540,${-y})">${text}</text>`); }
function icon(ok, x, y, k) { if (k <= 0) return; const s = back(k);
  svg.push(`<g transform="translate(${x},${y}) scale(${s})"><circle r="62" fill="${ok ? '#2fbf5b' : '#fff'}" stroke="#000" stroke-width="9"/>` + (ok ? '<path d="M-30 2 L-8 24 L32 -22" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M-27 -27 L27 27 M27 -27 L-27 27" stroke="#e8323c" stroke-width="17" stroke-linecap="round"/>') + '</g>'); }
function ring(p, k, col = '#e8323c', r0 = 70) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<circle cx="${x}" cy="${y}" r="${(r0 * back(k)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="9"/>`); }
function burst(p, k, text) { if (k <= 0 || k >= 1) return; const [x, y] = proj(p); const s = back(clamp(k * 3)); const a = 1 - clamp((k - 0.6) / 0.4);
  svg.push(`<g transform="translate(${x},${y - 40}) scale(${s * 1.3})" opacity="${a.toFixed(2)}"><path d="M0 -80 L22 -28 L78 -40 L38 2 L70 50 L14 32 L0 84 L-14 32 L-70 50 L-38 2 L-78 -40 L-22 -28 Z" fill="#ffe14a" stroke="#000" stroke-width="7"/><text y="14" text-anchor="middle" font-family="M" font-weight="900" font-size="28" fill="#111">${text}</text></g>`); }
function emo(e, p, k, size = 90) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="Noto Color Emoji" transform="translate(${x},${y}) scale(${back(k)}) translate(${-x},${-y})">${e}</text>`); }
function measureV(a, b, k, text, left = false) { if (k <= 0) return; const [x0, y0] = proj(a), [x1, y1] = proj(b); const xe = lerp(x0, x1, ease(k)), ye = lerp(y0, y1, ease(k));
  svg.push(`<line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#000" stroke-width="14" stroke-linecap="round"/><line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#ffe14a" stroke-width="7" stroke-linecap="round"/>`);
  for (const [x, y] of [[x0, y0], [xe, ye]]) svg.push(`<line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="#000" stroke-width="12" stroke-linecap="round"/><line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="#ffe14a" stroke-width="6" stroke-linecap="round"/>`);
  if (k > 0.6) svg.push(`<text x="${(x0 + x1) / 2 + (left ? -40 : 40)}" y="${(y0 + y1) / 2 + 18}" text-anchor="${left ? 'end' : 'start'}" font-family="M" font-weight="900" font-size="${(54 * back((k - 0.6) / 0.4)).toFixed(1)}" fill="#ffe14a" stroke="#000" stroke-width="10" paint-order="stroke">${text}</text>`); }
const WP = (i, pre, n) => WT(i, pre, n);
const kk = (T, i, w, d = 0.3, n) => clamp((T - WP(i, w, n)) / d);
const cm = (pos, look, fov, T, up = 0.085) => { cam(pos, look.clone().add(V(0, pos.distanceTo(look) * up, 0)), fov, T, 0.004); sky.position.copy(camera.position); };
// ruhige Kamera: keine automatische Kreisfahrt, kein Zoom-Ruck nach Schnitten, kein Wackeln
cam = function (pos, look, fov = 40) { LOOK = look.clone(); camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); camera.updateMatrixWorld(true); };
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function windLines(p, k, T) { if (k <= 0) return; const [x, y] = proj(p); for (let i = 0; i < 6; i++) { const yy = y - 260 + i * 95, ph = ((T * 1.6 + i * 0.37) % 1); const x0 = x - 520 + ph * 300; svg.push(`<path d="M${x0} ${yy} q 120 -30 240 0 t 240 0" fill="none" stroke="rgba(255,255,255,${(0.8 * k * Math.sin(ph * Math.PI)).toFixed(2)})" stroke-width="9" stroke-linecap="round"/>`); } }
function bar(label, v, k, col) { if (k <= 0) return; const s = back(k); svg.push(`<g transform="translate(540,1330) scale(${s}) translate(-540,-1330)"><text x="540" y="1300" text-anchor="middle" font-family="M" font-weight="900" font-size="46" fill="#fff" stroke="#000" stroke-width="9" paint-order="stroke">${label}</text><rect x="250" y="1320" width="580" height="60" rx="18" fill="#111c" stroke="#000" stroke-width="7"/><rect x="258" y="1328" width="${(564 * clamp(v)).toFixed(0)}" height="44" rx="12" fill="${col}"/></g>`); }
function counter(txt, k) { if (k <= 0) return; svg.push(`<text x="540" y="1330" text-anchor="middle" font-family="M" font-weight="900" font-size="78" fill="#ffe14a" stroke="#000" stroke-width="13" paint-order="stroke">${txt}</text>`); }
let FILT = 'none', BOK = 1;
const C0 = V(5, 0, 16);
function grow(T) { return { s: lerp(0.32, 1, ease((T - S[1].start - 0.2) / 3.2)), claw: ease((T - WP(3, 'krallen')) / 1.6), neck: ease((T - WP(5, 'hals')) / 1.6), belly: ease((T - WP(7, 'bauch')) / 1.6), beak: ease((T - WP(7, 'schnabel')) / 1.0) }; }
const TH_ = opt => poseTheri(theri, Object.assign({ T: GT }, grow(GT), opt));
function walkTh(a, b, k, opt = {}) { const p = a.clone().lerp(b, clamp(k)); const s = opt.s || grow(GT).s; TH_(Object.assign({ pos: p, yaw: yawTo(a, b), walk: a.distanceTo(p) / (2.6 * s) * Math.PI * 2, amp: k > 0 && k < 1 ? 1 : 0 }, opt)); return p; }
function walkTb(a, b, k, opt = {}) { const p = a.clone().lerp(b, clamp(k)); tarbo(Object.assign({ pos: p, yaw: yawTo(a, b), phase: a.distanceTo(p) / 3.2 * Math.PI * 2, amp: k > 0 && k < 1 ? 1 : 0, T: GT }, opt)); return p; }
function hideAll() { poseDino(theri, { vis: false }); rex.root.visible = false; TREE.branch.rotation.z = -0.25; }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'eu') { era('eu'); mood(md); sunAt(C0); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 40; scene.fog.far = 700; hideAll(); }
const shots = [
  // 0: kleiner Pflanzenfresser – Tarbosaurus jagt ihn
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; const tT = WP(0, 'tarbosaurus'); TH_({ pos: C0, yaw: 0.9, head: 0.5 + 0.15 * Math.sin(T * 2), jaw: 0.1 * Math.max(0, Math.sin(T * 5)) });
    const k = ease(clamp((T - tT + 0.8) / 2.2)); walkTb(C0.clone().add(V(-20, 0, -12)), C0.clone().add(V(-6.5, 0, -5)), k, { jaw: k >= 1 ? 0.5 : 0.1 });
    cm(C0.clone().add(V(2, 3.2, 17)), C0.clone().add(V(-3.2, 2.4, -2)), 42, T, 0.02);
    chip('🌿 PFLANZENFRESSER', 540, 470, kk(T, 0, 'pflanzenfresser'), '#2fbf5b'); chip('🦖 TARBOSAURUS', 540, 560, kk(T, 0, 'tarbosaurus'), '#e8483b'); label3('COUSIN VOM T-REX', C0.clone().add(V(-6.5, 6, -5)), kk(T, 0, 'cousin')); },
  // 1: wächst auf 10 Meter, schwer wie ein Elefant
  (T) => { stage(1, T); const g = grow(T); TH_({ pos: C0, yaw: 1.2, head: 0.1 }); const u = ease(clamp((T - S[1].start) / 3.5)); cm(C0.clone().add(V(lerp(5, 9, u), lerp(3, 4.5, u), lerp(8, 17, u))), C0.clone().add(V(0, lerp(2, 3.4, u), -3)), 42, T, 0.02);
    chip('📏 10 METER LANG', 540, 470, kk(T, 1, 'zehn'), '#f3c63f'); chip('🐘 SO SCHWER WIE EIN ELEFANT', 540, 560, kk(T, 1, 'elefant'), '#f3c63f'); },
  // 2: zu schwer zum Weglaufen
  (T) => { stage(2, T); const k = clamp((T - S[2].start) / 3.8); walkTh(C0, C0.clone().add(V(2.5, 0, 3.5)), k, { head: 0.15 }); walkTb(C0.clone().add(V(-16, 0, -4)), C0.clone().add(V(-3.5, 0, 0)), ease(k), { jaw: 0.35 + 0.2 * Math.sin(T * 4) });
    cm(C0.clone().add(V(1, 4.5, 14.5)), C0.clone().add(V(-0.8, 2.8, 0)), 54, T, 0.02);
    chip('🐢 ZU LANGSAM', 540, 470, kk(T, 2, 'weglaufen'), '#e8483b'); icon(false, 540, 1340, kk(T, 2, 'weglaufen')); },
  // 3: drei Krallen pro Hand, fast ein halber Meter
  (T) => { stage(3, T); TH_({ pos: C0, yaw: 1.5, head: 0.2, arms: { spread: 0.1 } }); const tip = clawTip(theri, 1, 1); const hand = theri.tArms[1].wr.getWorldPosition(V(0, 0, 0));
    cm(hand.clone().add(V(1.5, 0.6, 7.5)), hand.clone().add(V(0, -0.2, 0)), 40, T, 0); BOK = 0.6;
    measureV(hand.clone().add(V(0.1, -0.25, 0.2)), tip.clone().add(V(0.1, 0, 0.2)), kk(T, 3, 'halben', 0.5), 'FAST 50 CM');
    chip('🗡️ 3 KRALLEN PRO HAND', 540, 470, kk(T, 3, 'krallen'), '#f3c63f'); },
  // 4: Berge von Blättern – die besten ganz oben
  (T) => { stage(4, T); const P = V(-2.0, 0, 13.6); TH_({ pos: P, yaw: Math.PI - 0.15, head: -0.25 - 0.1 * Math.sin(T * 1.5), headY: 0.1 * Math.sin(T) });
    cm(V(5, 2.5, 26), V(-1.5, 4.5, 10), 44, T, 0.02); const leaf = V(-2.2, 6.4, 9); ring(leaf, kk(T, 4, 'oben'), '#2fbf5b', 90); measureV(V(-4.6, 0, 11.5), V(-4.6, 6.4, 11.5), kk(T, 4, 'oben', 0.6), '6 M', true);
    chip('🍃 BERGE VON BLÄTTERN', 540, 470, kk(T, 4, 'berge'), '#2fbf5b'); chip('⬆️ DIE BESTEN GANZ OBEN', 540, 560, kk(T, 4, 'oben'), '#f3c63f'); },
  // 5: langer Hals – Äste mit den Krallen herunterziehen
  (T) => { stage(5, T); const P = V(-2.0, 0, 13.6), tK = WP(5, 'krallen'); const pull = ease(clamp((T - tK - 0.3) / 1.4)); const reach = ease(clamp((T - tK + 0.6) / 0.8));
    TREE.branch.rotation.z = lerp(-0.25, 0.45, pull); TH_({ pos: P, yaw: Math.PI - 0.15, head: lerp(-0.3, 0.1, pull), jaw: pull > 0.9 ? 0.15 * Math.max(0, Math.sin(T * 6)) : 0, arms: { up: reach * (1 - 0.45 * pull) } });
    cm(V(6, 3, 27), V(-1.5, 4.5, 10), 44, T, 0.02);
    chip('🦒 LANGER HALS', 540, 470, kk(T, 5, 'hals'), '#f3c63f'); chip('🪝 ÄSTE RUNTERZIEHEN', 540, 560, kk(T, 5, 'krallen'), '#2fbf5b'); },
  // 6: kleine Zähne – kaum zerkauen
  (T) => { stage(6, T); const P = V(-2.0, 0, 13.6); TREE.branch.rotation.z = 0.45; TH_({ pos: P, yaw: Math.PI - 0.15, head: 0.1, jaw: 0.25 + 0.2 * Math.sin(T * 7), arms: { up: 0.55 } });
    const h = thHead(theri); cm(h.clone().add(V(3.6, 0.2, 0.6)), h.clone().add(V(0, -0.2, 0)), 40, T, 0); BOK = 0.6;
    chip('🦷 ZU KLEINE ZÄHNE', 540, 470, kk(T, 6, 'kleinen'), '#e8483b'); icon(false, 540, 1340, kk(T, 6, 'kaum')); },
  // 7: Schnabel + Fass-Bauch, verdaut tagelang
  (T) => { stage(7, T); const P = V(-2.0, 0, 13.6), tB = WP(7, 'bauch'); TREE.branch.rotation.z = 0.45; TH_({ pos: P, yaw: Math.PI - 0.15, head: 0.1, jaw: 0.12 * Math.max(0, Math.sin(T * 5)), arms: { up: 0.55 } });
    if (T < tB - 0.3) { const h = thHead(theri); cm(h.clone().add(V(3.6, 0.2, 0.6)), h.clone().add(V(0, -0.2, 0)), 40, T, 0); BOK = 0.6; } else { cm(V(9, 3.5, 22), V(-2, 3.2, 12.5), 42, T, 0.02); }
    chip('🦜 SCHNABEL', 540, 470, kk(T, 7, 'schnabel'), '#f3c63f'); chip('🛢️ BAUCH WIE EIN FASS', 540, 560, kk(T, 7, 'fass'), '#f3c63f'); chip('⏳ TAGELANG VERDAUEN', 540, 650, kk(T, 7, 'tagelang'), '#2fbf5b'); },
  // 8: beim Fressen schleicht sich der Tarbosaurus von hinten an
  (T) => { stage(8, T); const P = V(-2.0, 0, 13.6); TREE.branch.rotation.z = 0.45; TH_({ pos: P, yaw: Math.PI - 0.15, head: 0.1, jaw: 0.12 * Math.max(0, Math.sin(T * 5)), arms: { up: 0.55 } });
    const k = clamp((T - S[8].start) / 3.6); walkTb(V(10, 0, 32), V(4.5, 0, 22), k, { head: 0.25 });
    cm(V(-7, 5.5, 4), V(1.5, 3.2, 20), 46, T, 0.02);
    chip('⚠️ VON HINTEN', 540, 470, kk(T, 8, 'hinten'), '#e8483b'); },
  // 9: aufrichten, Arme ausbreiten, Krallen zeigen
  (T) => { stage(9, T); const P = V(-2.0, 0, 13.6), tA = WP(9, 'richtest'), tS = WP(9, 'breitest'); const turn = ease(clamp((T - tA + 0.3) / 1.0)), sp = ease(clamp((T - tS) / 0.8));
    TH_({ pos: P, yaw: lerp(Math.PI - 0.15, 0.55, turn), head: -0.1, rear: 0.12 * turn, jaw: 0.3 * sp, arms: { spread: sp, up: 0.25 * sp } });
    tarbo({ pos: V(4.5, 0, 22), yaw: yawTo(V(4.5, 0, 22), P), T, head: 0.1, jaw: 0.15 });
    cm(V(-9, 3.5, 28), V(0.5, 3.2, 17), 46, T, 0.02);
    chip('😤 AUFRICHTEN', 540, 470, kk(T, 9, 'richtest'), '#f3c63f'); chip('🗡️ KRALLEN ZEIGEN', 540, 560, kk(T, 9, 'krallen'), '#f3c63f'); },
  // 10: Tarbosaurus gibt nicht auf – Biss zerbricht Knochen
  (T) => { stage(10, T); const P = V(-2.0, 0, 13.6), tB = WP(10, 'biss'); const lunge = ease(clamp((T - tB + 0.4) / 0.7));
    TH_({ pos: P, yaw: 0.55, head: -0.1, rear: 0.12, jaw: 0.3, arms: { spread: 1, up: 0.25 } });
    const TP = V(4.5, 0, 22).lerp(V(2.6, 0, 19.5), lunge); tarbo({ pos: TP, yaw: yawTo(TP, P), T, head: -0.15 * lunge, jaw: 0.15 + 0.6 * lunge });
    cm(V(-14, 4, 29), V(0.3, 3.5, 16.5), 44, T, 0.02); flash(clamp(1 - Math.abs(T - tB - 0.2) / 0.35) * 0.6);
    chip('🦖 GIBT NICHT AUF', 540, 470, kk(T, 10, 'gibt'), '#e8483b'); chip('🦴 BISS ZERBRICHT KNOCHEN', 540, 560, kk(T, 10, 'knochen'), '#e8483b'); },
  // 11: Krallenschlag – der Jäger bekommt Angst
  (T) => { stage(11, T); const P = V(-2.0, 0, 13.6), tS = WP(11, 'schlägst'), tA = WP(11, 'angst'); const sw = clamp((T - tS) / 0.6); const ret = ease(clamp((T - tA + 0.6) / 2.4));
    TH_({ pos: P, yaw: 0.55, head: -0.1, rear: 0.12, jaw: 0.3, arms: { spread: 1, up: 0.25, swipe: sw } });
    const hit = clamp((T - tS - 0.25) / 0.4); const TP = V(2.6, 0, 19.5).add(V(0.6, 0, 0.9).multiplyScalar(ease(hit))); const away = TP.clone().add(V(14, 0, 14));
    if (ret <= 0) tarbo({ pos: TP, yaw: yawTo(TP, P), T, head: -0.3 * Math.sin(Math.PI * hit), jaw: 0.6 * (1 - hit) + 0.1, roll: 0.08 * Math.sin(Math.PI * hit) });
    else walkTb(TP, away, ret, { head: 0.2 });
    cm(V(-14, 4, 29), V(0.6, 3.5, 16.8), 44, T, 0.02); flash(clamp(1 - Math.abs(T - tS - 0.3) / 0.3) * 0.5, '255,255,255');
    chip('💥 ZUSCHLAGEN', 540, 470, kk(T, 11, 'schlägst'), '#f3c63f'); chip('😱 JÄGER HAT ANGST', 540, 560, kk(T, 11, 'angst'), '#2fbf5b'); },
  // 12: gab es wirklich – vor 70 Mio. Jahren in der Mongolei, längste Krallen
  (T) => { stage(12, T); TH_({ pos: C0, yaw: 1.1 + 0.1 * Math.sin(T * 0.5), head: 0.15 + 0.08 * Math.sin(T), arms: { up: 0.1 } });
    cm(C0.clone().add(V(8, 3, 12)), C0.clone().add(V(0, 3.2, 0)), 44, T, 0.02);
    chip('✅ GAB ES WIRKLICH', 540, 470, kk(T, 12, 'wirklich'), '#2fbf5b'); chip('⏳ VOR 70 MIO. JAHREN', 540, 560, kk(T, 12, 'siebzig'), '#f3c63f'); mongolia(kk(T, 12, 'mongolei', 0.4), kk(T, 12, 'mongolei', 0.3) * (T > WP(12, 'mongolei') + 0.4 ? 1 : 0)); chip('🏆 LÄNGSTE KRALLEN', 540, 650, kk(T, 12, 'längsten'), '#f3c63f'); },
  // 13: Glückwunsch – Therizinosaurus
  (T) => { stage(13, T, 'sunset'); const u = ease(clamp((T - S[13].start) / 2.5)); TH_({ pos: C0, yaw: 0.7, head: -0.05, rear: 0.08, jaw: 0.2, arms: { spread: 0.55, elbow: -0.5 } });
    cm(C0.clone().add(V(lerp(6, 5, u), 1.2, lerp(11, 9, u))), C0.clone().add(V(0, lerp(4.2, 4.0, u), 0)), 44, T, 0.02);
    chip('🗡️ SICHELKRALLEN', 540, 470, clamp((T - S[13].start - 0.1) / 0.3)); chip('🦒 LANGER HALS', 540, 560, clamp((T - S[13].start - 0.4) / 0.3)); chip('🛢️ FASS-BAUCH', 540, 650, clamp((T - S[13].start - 0.7) / 0.3));
    title('THERIZINOSAURUS', 380, kk(T, 13, 'therizinosaurus'), 82); cta.style.display = T > WP(13, 'gebaut') + 0.4 ? 'block' : 'none'; },
];
