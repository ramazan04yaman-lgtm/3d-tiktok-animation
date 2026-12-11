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
const DW = 0.45, BS = 2.4;
const wolf = makeWolf(), grey = makeWolf(), pack = [...Array(9)].map(makeWolf), cat = makeSmilo(), bison = makeBison();
const femur = makeBone(scene, fossilM2);
function hideAll() { [wolf, grey, ...pack, cat].forEach(o => poseCarn(o, { vis: false })); poseDeer(bison, { vis: false }); femur.visible = false; tarBones.visible = false; }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { mood(md); ground.visible = false; sky.visible = true; world.visible = true; GRASS.visible = false; scene.background = null; scene.fog.near = 120; scene.fog.far = 1100; hideAll(); tarBubbles(T); }
const W_ = (o, opt) => poseWolf(o, Object.assign({ T: GT, m: DW, fang: 1, s: 1.08 }, opt));
const C_ = (o, opt) => poseSmilo(o, Object.assign({ T: GT }, opt));
const B0 = V(0, 0, 0);
function deadBison(p, yaw = -1.57, side = 1, vis = true) { poseDeer(bison, { pos: p, yaw, s: BS, dead: 1, side, neck: 0.35, head: 0.5, headY: -0.3, T: 0, vis }); }
function walkC(fn, o, a, b, k, opt = {}, stride = 0.3, gait = 'walk') { const p = a.clone().lerp(b, clamp(k)); const s = opt.s || 1; fn(o, Object.assign({ pos: p, yaw: yawTo(a, b), walk: a.distanceTo(p) / s / stepDist(stride, gait), stride: k > 0 && k < 1 ? stride : 0, gait }, opt)); return p; }
const shots = [
  // 0: Wolf an der Beute – Säbelzahnkatze kommt und klaut sie
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; sunAt2(B0, 10); deadBison(B0); const tK = WP(0, 'säbelzahnkatze'), tW = WP(0, 'weg'); const run = clamp((T - tW + 0.6) / 1.2);
    const WP0 = V(1.6, 0, 1.6); if (run <= 0) W_(wolf, { m: 0, fang: 0, s: 1, pos: WP0, yaw: -2.4, neck: 0.4, head: 0.7, jaw: 0.3 + 0.2 * Math.sin(T * 6), T }); else walkC(W_, wolf, WP0, V(7, 0, 5), run, { m: 0, fang: 0, s: 1, neck: -0.1, head: 0.3, ear: -0.5, tailUp: -0.5 }, 0.45, 'trot');
    const ck = clamp((T - tK + 0.6) / 1.4); const CA = V(-9, 0, 4), CB = V(-3.1, 0, 1.7); walkC(C_, cat, CA, CB, ck, { neck: ck >= 1 ? -0.3 : -0.1, head: 0.35, jaw: ck >= 1 ? 0.9 : 0.1, ear: -0.6, crouch: ck >= 1 ? 0.15 : 0.35, s: 1.45 }, 0.42, 'trot');
    const k = ease(clamp((T - S[0].start) / 4)); cm(V(lerp(3, 1.5, k), lerp(2.2, 3.2, k), lerp(8, 10, k)), V(-0.3, 0.8, 0), 44, T);
    chip('🐺 WOLF', 540, 470, kk(T, 0, 'wolf'), '#9aa4b0'); chip('🐯 SÄBELZAHNKATZE', 540, 560, kk(T, 0, 'säbelzahnkatze'), '#e8483b'); icon(false, 540, 1340, kk(T, 0, 'weg')); },
  // 1: schwerer und breiter – ein Viertel mehr als jeder Wolf
  (T) => { stage(1, T); sunAt2(B0, 8); const tS = WP(1, 'schwerer'), tV = WP(1, 'viertel'); const g = ease(clamp((T - tS + 0.2) / 1.6));
    W_(wolf, { pos: V(0.2, 0, 0), yaw: Math.PI / 2 - 0.2, m: lerp(0, DW, g), s: lerp(1, 1.08, g), fang: 0, neck: -0.3, head: 0.35, ear: 0.2, T });
    const gv = clamp((T - tV + 0.3) / 0.5); W_(grey, { pos: V(-1.3, 0, 0.8), yaw: Math.PI / 2 - 0.2, m: 0, s: 1, fang: 0, neck: -0.35, head: 0.35, T, vis: gv > 0 });
    cm(V(-0.2, 1.6, 8), V(-0.4, 0.6, 0.3), 40, T, 0.02); measureV(carnBody(wolf, 0, 0.3).add(V(0, 0.2, 0)), carnBody(wolf, 0, -0.3).add(V(0, -0.2, 0)), kk(T, 1, 'breiter', 0.6), '');
    chip('💪 SCHWERER & BREITER', 540, 470, kk(T, 1, 'schwerer'), '#2fbf5b'); chip('⚖️ +25 % GEWICHT', 540, 560, kk(T, 1, 'viertel'), '#2fbf5b'); if (gv > 0) { label3('GRAUWOLF', carnHead(grey, 0.1, 0.35), gv, 0, -40); label3('DU', carnHead(wolf, 0.1, 0.4), gv, 0, -40); } },
  // 2: Dolch-Zähne – die Katze reißt den Bison weg
  (T) => { stage(2, T); sunAt2(B0, 10); const tR = WP(2, 'reißt'); const bite = ease(clamp((T - tR + 0.3) / 0.35)), drag = ease(clamp((T - tR - 0.05) / 2.6));
    const DV = V(-3.2, 0, 0.5), dv = DV.clone().multiplyScalar(drag); deadBison(B0.clone().add(dv), -1.57 + 0.2 * drag, -1); const nk = deerHead(bison, -0.02, 0.03); nk.y = 0; nk.x -= 0.12;
    const cy = Math.atan2(-DV.x, -DV.z), BITE = { yaw: cy, neck: 0.1, head: 0.45, jaw: 0.35, crouch: 0.3, ear: -0.6, s: 1.45, T: 0 };
    C_(cat, Object.assign({ pos: V(0, 0, 0) }, BITE)); const off = carnHead(cat, 0.14, -0.06); off.y = 0; const cp = nk.clone().sub(off), cpre = cp.clone().sub(V(Math.sin(cy), 0, Math.cos(cy)).multiplyScalar(0.75)), cpos = cpre.clone().lerp(cp, bite);
    C_(cat, { pos: cpre, yaw: cy, neck: -0.25, head: 0.2, jaw: 0, s: 1.45, T: 0 }); const hp = carnHead(cat, 0.12, -0.05);
    C_(cat, { pos: cpos, yaw: cy, neck: lerp(-0.25, 0.1, bite), head: lerp(0.2, 0.45, bite), jaw: lerp(0.9 + 0.1 * Math.sin(T * 3), 0.35, bite), crouch: lerp(0.15, 0.3, bite), ear: -0.6, walk: -drag * 2.4, stride: drag > 0 && drag < 1 ? 0.16 : 0, s: 1.45 });
    W_(wolf, { pos: V(2.6, 0, 2.2), yaw: -2.2, neck: -0.2, head: 0.4, ear: -0.5, crouch: 0.3, tailUp: -0.4, jaw: 0.3, fang: 0 });
    const z = 1 - ease(clamp((T - tR + 0.4) / 1.0)); cm(hp.clone().add(V(0.9, 0.3, 2.7)).lerp(V(1.0, 2.6, 7.8).add(dv), 1 - z), hp.clone().add(V(-0.25 * z, 0, 0)).lerp(V(-2.3, 0.7, 0.6).add(dv), 1 - z), 40, T, 0.02);
    if (z > 0.6 && bite <= 0) measureV(carnHead(cat, 0.12, -0.05), carnHead(cat, 0.12, -0.21), kk(T, 2, 'dolche', 0.5), '18 CM');
    chip('🗡️ ZÄHNE WIE DOLCHE', 540, 470, kk(T, 2, 'dolche'), '#e8483b'); chip('🦬 BISON WEG', 540, 560, kk(T, 2, 'bison'), '#e8483b'); },
  // 3: größere Zähne – Biss zerbeißt Knochen
  (T) => { stage(3, T); sunAt2(B0, 8); const tZ = WP(3, 'zähne'), tK = WP(3, 'knochen'); const f = ease(clamp((T - tZ + 0.2) / 1.3)); const bite = clamp((T - tK + 0.3) / 0.4); const P = V(0, 0, 0);
    W_(wolf, { pos: P, yaw: Math.PI / 2, fang: f, neck: lerp(-0.3, 0.25, bite), head: lerp(0.3, 0.6, bite), jaw: bite > 0 ? (bite < 1 ? 0.9 * (1 - bite) : 0.05) : 0.75, ear: 0.1, T });
    const hp = carnHead(wolf, 0.2, -0.04); femur.visible = bite > 0; femur.position.copy(hp.clone().add(V(0.05, -0.02, 0))); femur.rotation.set(0, 0, 0.1); femur.scale.setScalar(0.75);
    W_(wolf, { pos: P, yaw: Math.PI / 2, fang: 0, neck: -0.3, head: 0.3, jaw: 0, T: 0 }); const hc = carnHead(wolf, 0.2, -0.04); cm(hc.clone().add(V(0.7, 0.3, 2.2)), hc.clone().add(V(-0.15, -0.05, 0)), 38, T, 0.02);
    W_(wolf, { pos: P, yaw: Math.PI / 2, fang: f, neck: lerp(-0.3, 0.25, bite), head: lerp(0.3, 0.6, bite), jaw: bite > 0 ? (bite < 1 ? 0.9 * (1 - bite) : 0.05) : 0.75, ear: 0.1, T }); burst(hp.clone().add(V(0, 0.1, 0)), clamp((T - tK) / 0.7), 'KNACK!');
    chip('🦷 GRÖSSERE ZÄHNE', 540, 470, kk(T, 3, 'zähne'), '#2fbf5b'); chip('💥 STARKER BISS', 540, 560, kk(T, 3, 'biss'), '#2fbf5b'); chip('🦴 KNOCHEN ZERBEISSEN', 540, 650, kk(T, 3, 'knochen'), '#2fbf5b'); },
  // 4: allein keine Chance
  (T) => { stage(4, T); sunAt2(B0, 8); const sw = Math.max(0, Math.sin((T - S[4].start) * 4)); deadBison(V(-4.2, 0, 0.4));
    C_(cat, { pos: V(-0.9, 0, 0.3), yaw: Math.PI / 2, neck: -0.2, head: 0.3, jaw: 0.8, ear: -0.7, s: 1.5, feet: [V(0, 0.25 * sw, 0.3 * sw), null, null, null] });
    const bk = ease(clamp((T - WP(4, 'chance') + 0.3) / 0.8)); W_(wolf, { pos: V(1.5 + 0.8 * bk, 0, 0.3), yaw: -Math.PI / 2, neck: -0.1, head: 0.4, jaw: 0.6, ear: -0.4, crouch: 0.35, tailUp: -0.5 });
    cm(V(0.4, 1.6, 6.5), V(0.2, 0.7, 0.3), 42, T); chip('🐺 1 GEGEN 1 🐯', 540, 470, kk(T, 4, 'allein'), '#e8483b'); icon(false, 540, 1340, kk(T, 4, 'chance')); },
  // 5: Rudel – zehn Wölfe vertreiben die Katze
  (T) => { stage(5, T); sunAt2(B0, 12); deadBison(V(0.2, 0, -1.3)); const tR = WP(5, 'rudel'), tZ = WP(5, 'zurück'); const come = clamp((T - tR + 0.4) / 2.2); const leave = clamp((T - tZ + 0.3) / 2.5);
    const C0 = V(0, 0, 1.5), RC = V(0, 0, 0.4); const away = V(-12, 0, 7); if (leave <= 0) C_(cat, { pos: C0, yaw: 0.3 * Math.sin(T * 1.5), neck: -0.2, head: 0.3, jaw: 0.6 + 0.3 * Math.sin(T * 4), ear: -0.7, crouch: 0.25, s: 1.5 }); else walkC(C_, cat, C0, away, leave, { s: 1.5, neck: -0.1, head: 0.35, ear: -0.5, tailUp: -0.3 }, 0.45, 'trot');
    const all = [wolf, ...pack]; all.forEach((w, i) => { const a = i / all.length * 6.283 + 0.3; const E = RC.clone().add(V(Math.cos(a) * 3.9, 0, Math.sin(a) * 3.3)); const St = RC.clone().add(V(Math.cos(a) * 12, 0, Math.sin(a) * 10)); const kk2 = clamp(come * 1.2 - i * 0.03);
      if (kk2 < 1) walkC(W_, w, St, E, kk2, { neck: -0.15, head: 0.4, ear: 0.3, s: 1.05 }, 0.45, 'trot'); else W_(w, { pos: E, yaw: yawTo(E, leave > 0 ? cat.root.position : C0), neck: -0.05, head: 0.45, jaw: 0.4 + 0.2 * Math.sin(T * 5 + i), crouch: 0.2, s: 1.05 }); });
    const k = ease(clamp((T - S[5].start) / 3)); cm(V(lerp(2, 4, k), lerp(4, 7.5, k), lerp(8, 11, k)), C0.clone().add(V(0, 0.4, 0)), 46, T);
    counter(`${Math.min(10, Math.max(1, Math.round(1 + 9 * come)))} WÖLFE`, kk(T, 5, 'rudel')); chip('🐺 RUDEL', 540, 470, kk(T, 5, 'rudel'), '#2fbf5b'); chip('🐯 ZIEHT SICH ZURÜCK', 540, 560, kk(T, 5, 'zurück'), '#2fbf5b'); },
  // 6: verletzter Bison flüchtet in die Teergrube – bleibt kleben
  (T) => { stage(6, T); sunAt2(TP, 12); const tT = WP(6, 'teergrube'), tK = WP(6, 'kleben'); const run = clamp((T - S[6].start) / (tT - S[6].start + 0.8)); const sink = ease(clamp((T - tT - 0.4) / 5));
    const A = TP.clone().add(V(-14, 0, 6)), Bp = TP.clone().add(V(-0.5, 0, 0.5)); const p = A.clone().lerp(Bp, easeOut(run)); p.y = -1.0 * sink; const st = run < 1;
    poseDeer(bison, { pos: p, yaw: yawTo(A, Bp), s: BS, walk: A.distanceTo(p) / BS / stepDist(0.4, 'trot'), stride: st ? 0.4 : 0, gait: 'trot', neck: st ? -0.6 : -0.9 + 0.3 * Math.sin(T * 3), head: 0.9, roll: st ? 0 : 0.08 * Math.sin(T * 2.5), T });
    cm(TP.clone().add(V(-5, 3.2, 12)), TP.clone().add(V(-3, 0.6, 0)).lerp(p, 0.6), 46, T); if (T > tT) ring(p.clone().add(V(0, 0.05, 0)), kk(T, 6, 'kleben'), '#ffe14a', 140);
    chip('🩸 VERLETZTER BISON', 540, 470, kk(T, 6, 'verletzte'), '#f3c63f'); chip('⚫ TEERGRUBE', 540, 560, kk(T, 6, 'teergrube'), '#e8483b'); chip('🪤 KLEBT FÜR IMMER', 540, 650, kk(T, 6, 'kleben'), '#e8483b'); },
  // 7: Wölfe warten am Rand – die Katze springt zuerst hinein
  (T) => { stage(7, T); sunAt2(TP, 12); const Bp = TP.clone().add(V(-0.5, -1.0, 0.5)); poseDeer(bison, { pos: Bp.clone().add(V(0, -0.25 * clamp((T - S[7].start) / 5), 0)), yaw: 0.6, s: BS, neck: -0.9 + 0.3 * Math.sin(T * 2), head: 0.9, T });
    const all = [wolf, ...pack.slice(0, 5)]; all.forEach((w, i) => { const a = Math.PI * 0.6 + i * 0.32; const E = TP.clone().add(V(Math.cos(a) * (TPR + 1.4), 0, Math.sin(a) * (TPR + 1.4))); W_(w, { pos: E, yaw: yawTo(E, TP), crouch: 0.55, neck: -0.2, head: 0.4, ear: 0.3, tailUp: 0.1 * Math.sin(T * 2 + i), s: 1.05 }); });
    const tJ = WP(7, 'hineinspringt'), tF = WP(7, 'feststeckt'); const j = clamp((T - tJ + 0.4) / 0.9); const sink = ease(clamp((T - tJ - 0.5) / 4)); const CA = TP.clone().add(V(TPR + 3, 0, -2)), CB = TP.clone().add(V(1.2, 0, -0.4));
    if (j <= 0) C_(cat, { pos: CA, yaw: yawTo(CA, CB), neck: -0.2, head: 0.4, crouch: 0.5, ear: -0.3, s: 1.45 }); else { const p = CA.clone().lerp(CB, ease(j)); p.y = Math.sin(Math.PI * j) * 1.4 - (j >= 1 ? 0.7 * sink : 0); C_(cat, { pos: p, yaw: yawTo(CA, CB), jump: j < 1 ? Math.sin(Math.PI * j) : 0, neck: j >= 1 ? -0.5 + 0.2 * Math.sin(T * 5) : -0.2, head: 0.3, jaw: j >= 1 ? 0.8 : 0.4, ear: -0.7, roll: j >= 1 ? 0.1 * Math.sin(T * 4) : 0, s: 1.45 }); }
    cm(TP.clone().add(V(-4, 7.5, 16)), TP.clone().add(V(-2.5, 0.3, 2)), 46, T); chip('⏳ AM RAND WARTEN', 540, 470, kk(T, 7, 'wartest'), '#2fbf5b'); chip('🐯 STECKT SELBST FEST', 540, 560, kk(T, 7, 'feststeckt'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 7, 'feststeckt')); },
  // 8: gab es wirklich – bis vor 13.000 Jahren in Amerika
  (T) => { stage(8, T); const P = V(0, 0, 0); sunAt2(P, 8); W_(wolf, { pos: P, yaw: 0.6 + 0.15 * Math.sin(T * 0.4), neck: -0.4, head: 0.3, headY: 0.2 * Math.sin(T * 0.6), ear: 0.3, T });
    const k = ease(clamp((T - S[8].start) / 5)); cm(V(lerp(2.8, 1.8, k), lerp(0.7, 1.0, k), lerp(4.2, 3.4, k)), V(0, 0.75, 0), 40, T, 0.03);
    chip('✅ GAB ES WIRKLICH', 540, 470, kk(T, 8, 'wirklich'), '#2fbf5b'); chip('🌎 AMERIKA', 540, 560, kk(T, 8, 'amerika'), '#f3c63f'); chip('⏳ VOR 13.000 JAHREN', 540, 650, kk(T, 8, 'dreizehntausend'), '#f3c63f'); },
  // 9: Teergruben von Los Angeles – über 4000 gefunden
  (T) => { stage(9, T, 'grey'); sunAt2(TP, 10); tarBones.visible = true; const k = ease(clamp((T - S[9].start) / 6)); cm(TP.clone().add(V(lerp(-1, 1, k), lerp(9, 6, k), lerp(9, 7, k))), TP.clone().add(V(0, 0, 0)), 44, T, 0.01);
    const c = clamp((T - WP(9, 'viertausend') + 0.6) / 1.2); counter(`${Math.round(4000 * ease(c))}+ 💀`, c > 0 ? 1 : 0);
    chip('🙃 NICHT IMMER GEKLAPPT', 540, 470, kk(T, 9, 'geklappt'), '#e8483b'); chip('🏙️ LOS ANGELES', 540, 560, kk(T, 9, 'los'), '#f3c63f'); },
  // 10: kein echter Wolf – Abspaltung vor fast 6 Mio. Jahren
  (T) => { stage(10, T); sunAt2(B0, 8); W_(wolf, { pos: V(0.8, 0, 0), yaw: -0.5, neck: -0.35, head: 0.35, ear: 0.2, T }); W_(grey, { pos: V(-0.8, 0, 0), yaw: 0.5, m: 0, s: 1, fang: 0, neck: -0.35, head: 0.35, T });
    cm(V(0, 1.3, 5.2), V(0, 0.7, 0), 40, T, 0.02); const sp = clamp((T - WP(10, 'abgespalten') + 0.8) / 1.2);
    if (sp > 0) { const [x1, y1] = proj(carnHead(grey, 0.1, 0.5)), [x2, y2] = proj(carnHead(wolf, 0.1, 0.5)); const xm = (x1 + x2) / 2, ym = Math.min(y1, y2) - 260; const e = ease(sp);
      svg.push(`<path d="M${xm} ${ym - 120} L${xm} ${ym} M${xm} ${ym} L${lerp(xm, x1, e)} ${lerp(ym, y1 - 40, e)} M${xm} ${ym} L${lerp(xm, x2, e)} ${lerp(ym, y2 - 40, e)}" stroke="#000" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M${xm} ${ym - 120} L${xm} ${ym} M${xm} ${ym} L${lerp(xm, x1, e)} ${lerp(ym, y1 - 40, e)} M${xm} ${ym} L${lerp(xm, x2, e)} ${lerp(ym, y2 - 40, e)}" stroke="#ffe14a" stroke-width="9" fill="none" stroke-linecap="round"/>`);
      if (sp > 0.6) svg.push(`<text x="${xm}" y="${ym - 140}" text-anchor="middle" font-family="M" font-weight="900" font-size="52" fill="#ffe14a" stroke="#000" stroke-width="10" paint-order="stroke">VOR 6 MIO. JAHREN</text>`); }
    label3('GRAUWOLF', carnHead(grey, 0.1, 0.35), kk(T, 10, 'echter')); label3('SCHRECKENSWOLF', carnHead(wolf, 0.1, 0.4), kk(T, 10, 'echter'));
    chip('🧬 KEIN ECHTER WOLF', 540, 470, kk(T, 10, 'echter'), '#e8483b'); chip('👪 NUR ENTFERNT VERWANDT', 540, 560, kk(T, 10, 'verwandter'), '#f3c63f'); },
  // 11: Held – Heulen im Abendlicht
  (T) => { stage(11, T, 'dusk'); const P = V(0, 0, 0); sunAt2(P, 8); const how = clamp((T - S[11].start - 0.3) / 0.8); W_(wolf, { pos: P, yaw: 0.5, neck: lerp(-0.35, -1.0, how), head: lerp(0.35, -0.6, how), jaw: 0.35 * how, ear: 0.3, T });
    const u = ease(clamp((T - S[11].start) / 3)); cm(V(lerp(2.6, 2.0, u), lerp(0.3, 0.5, u), lerp(3.6, 3.0, u)), V(0, 0.9, 0), 44, T, 0.04);
    chip('💪 SCHWERER', 540, 470, clamp((T - S[11].start - 0.1) / 0.3)); chip('🦷 KNOCHENBRECHER', 540, 560, clamp((T - S[11].start - 0.4) / 0.3)); chip('🐺 RUDEL', 540, 650, clamp((T - S[11].start - 0.7) / 0.3));
    title('SCHRECKENSWOLF', 380, kk(T, 11, 'schreckenswolf'), 96); cta.style.display = T > WP(11, 'gebaut') + 0.4 ? 'block' : 'none'; },
];
