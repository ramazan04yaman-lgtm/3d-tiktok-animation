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
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
let FILT = 'none', BOK = 1;
const roc = makeBird('eagle'), eagle = makeBird('eagle'), haast = makeBird('haast');
const eles = [makeEle(1), makeEle(0.92), makeEle(1.05), makeEle(0.6), makeEle(0.95)], ele = eles[0];
const chicks = [makeChick(), makeChick(), makeChick()], hare = makeHare(), moa = makeMoa();
function hideAll() { [roc, eagle, haast].forEach(o => poseBird(o, { vis: false })); eles.forEach(e => poseEle(e, { vis: false })); chicks.forEach(c => poseChick(c, { vis: false })); hare.root.visible = false; poseMoa(moa, { vis: false }); thermM.uniforms.k.value = 0; thermal.visible = false; }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { mood(md); ground.visible = false; sky.visible = true; world.visible = true; GRASS.visible = false; scene.background = null; scene.fog.near = 120; scene.fog.far = 1100; hideAll(); thermM.uniforms.t.value = T; }
// ---------- Helfer für Flug / Tragen ----------
function placeFeet(o, opts, target) { poseBird(o, Object.assign({}, opts, { pos: V(0, 0, 0) })); const f = birdFeet(o); o.root.position.copy(target).sub(f); o.root.updateMatrixWorld(true); return o.root.position.clone(); }
function hang(e, F, opts) { poseEle(e, Object.assign({}, opts, { pos: V(0, 0, 0) })); const b = eleBack(e); e.root.position.copy(F).sub(b); e.root.updateMatrixWorld(true); }
const HERD = [[V(4, 0, -2), 1.2], [V(9, 0, -7), 2.5], [V(13, 0, 1), -0.6], [V(6.5, 0, -9.5), 0.4], [V(16, 0, -5), 2.1]];
function herd(T, skip = [0], alt = null) { HERD.forEach(([p0, y], i) => { if (skip.includes(i)) return; const p = alt ? alt[i] : p0; poseEle(eles[i], { pos: p, yaw: y + 0.1 * Math.sin(T * 0.3 + i), trunk: 0.3 + 0.25 * Math.sin(T * 0.8 + i * 2), trunkSw: 1, ear: 0.2, head: -0.05 }); }); }
function chicksAt(c, s, T, opt = {}) { chicks.forEach((ch, i) => { const a = i / 3 * 6.283 + 0.6; poseChick(ch, Object.assign({ pos: c.clone().add(V(Math.cos(a) * 0.42 * s, 0, Math.sin(a) * 0.42 * s)), yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) + (opt.turn || 0), s, beg: 1, ph: i * 2.1 }, opt)); }); }
const G0 = V(-4, 0, 9);
function windLines(p, k, T) { if (k <= 0) return; const [x, y] = proj(p); for (let i = 0; i < 6; i++) { const yy = y - 260 + i * 95, ph = ((T * 1.6 + i * 0.37) % 1); const x0 = x - 520 + ph * 300; svg.push(`<path d="M${x0} ${yy} q 120 -30 240 0 t 240 0" fill="none" stroke="rgba(255,255,255,${(0.8 * k * Math.sin(ph * Math.PI)).toFixed(2)})" stroke-width="9" stroke-linecap="round"/>`); } }
function bar(label, v, k, col) { if (k <= 0) return; const s = back(k); svg.push(`<g transform="translate(540,1330) scale(${s}) translate(-540,-1330)"><text x="540" y="1300" text-anchor="middle" font-family="M" font-weight="900" font-size="46" fill="#fff" stroke="#000" stroke-width="9" paint-order="stroke">${label}</text><rect x="250" y="1320" width="580" height="60" rx="18" fill="#111c" stroke="#000" stroke-width="7"/><rect x="258" y="1328" width="${(564 * clamp(v)).toFixed(0)}" height="44" rx="12" fill="${col}"/></g>`); }
function counter(txt, k) { if (k <= 0) return; svg.push(`<text x="540" y="1330" text-anchor="middle" font-family="M" font-weight="900" font-size="78" fill="#ffe14a" stroke="#000" stroke-width="13" paint-order="stroke">${txt}</text>`); }
// Flugbahn im Aufwind (Spirale um TH)
const spiral = (u) => { const a = u * Math.PI * 2 * 1.6 + 0.6; return TH.clone().add(V(Math.cos(a) * 46, 45 + 120 * u, Math.sin(a) * 46)); };
const shots = [
  // 0: Adler mit hungrigen Küken, Hase reicht nicht – Blick zum Elefanten
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; sunAt2(N0, 6); herd(T, []);
    const tE = WP(0, 'elefanten'), tB = WP(0, 'bräuchtest'); const look = ease(clamp((T - tB) / (tE - tB + 0.3)));
    poseBird(eagle, { pos: N0.clone().add(V(0.62, -0.08, 0.15)), yaw: lerp(-1.9, -0.8, look), spread: 0, legs: 1, pitch: 0.85, neck: -0.65, head: 0.15 - 0.2 * look, headY: lerp(0.3, 0.6, look), T });
    chicksAt(N0.clone().add(V(-0.08, 0.0, 0)), 0.36, T, { beg: 1 }); hare.root.visible = T > WP(0, 'hase') - 0.2; hare.root.position.copy(N0).add(V(0.12, 0.1, 0.36)); hare.root.rotation.set(0, 1.4, Math.PI / 2 * 0.95); hare.root.scale.setScalar(0.9);
    const u = ease(clamp((T - tB + 0.2) / (tE - tB + 1.2))); const cp = N0.clone().add(V(0.7, 0.6, 3.3)).lerp(N0.clone().add(V(-3.5, 3.0, 10.5)), u); const lk = N0.clone().add(V(0.35, 0.3, 0.05)).lerp(V(4, 2.0, -2), u); cm(cp, lk, 40, T);
    chip('🦅 ADLER', 540, 470, kk(T, 0, 'adler'), '#f3c63f'); chip('🐣 HUNGRIGE KÜKEN', 540, 560, kk(T, 0, 'küken'), '#f3c63f'); chip('🐇 HASE REICHT NICHT', 540, 650, kk(T, 0, 'hase'), '#e8483b');
    if (u < 0.3) icon(false, 540, 1340, kk(T, 0, 'reicht')); label3('🐘 ELEFANT', V(4, 4.6, -2), kk(T, 0, 'elefanten'), 0, -120); },
  // 1: Adler auf dem Elefantenrücken – nur ein Fleck
  (T) => { stage(1, T); const t0 = S[1].start; const k = (T - t0) / 7; const p = V(-4, 0, 1).lerp(V(1, 0, 1), k); sunAt2(p, 8); herd(T);
    poseEle(ele, { pos: p, yaw: Math.PI / 2, walk: k * 5 / 2.3, stride: 1, trunk: 0.25, trunkSw: 1, ear: 0.25 });
    const b = eleBack(ele); placeFeet(eagle, { yaw: Math.PI / 2, spread: 0, legs: 1, pitch: 0.8, neck: -0.6, headY: 0.5 * Math.sin(T), T }, b);
    cm(p.clone().add(V(-3.5, 2.2, 12.5)), p.clone().add(V(0.5, 1.9, 0)), 40, T);
    chip('🐘 ELEFANT: 6 TONNEN', 540, 470, kk(T, 1, 'elefant'), '#9aa4b0'); chip('⚖️ = 1000 ADLER', 540, 560, kk(T, 1, 'tausend'), '#e8483b');
    ring(b.clone().add(V(0, 0.35, 0)), kk(T, 1, 'fleck'), '#ffe14a', 60); label3('DU', b.clone().add(V(0, 0.75, 0)), kk(T, 1, 'rücken'), 0, -170); },
  // 2: Wachstum auf Riesengröße – Schatten über der Herde
  (T) => { stage(2, T); const tW = WP(2, 'wächst'), tF = WP(2, 'flügel'), tB = WP(2, 'fußballfeld'), tS = WP(2, 'schatten');
    const g = ease(clamp((T - tW) / (tF - tW + 0.6))); const s = lerp(1, RS, g * g); const sp = ease(clamp((T - tF) / 0.9)); sunAt2(V(-2, 0, 0), 45); herd(T, [], [V(10, 0, -7), V(13, 0, -9.5), V(15.5, 0, -11), V(8.5, 0, -10), V(16.5, 0, -7.5)].map(v => v.add(V(-4, 0, 9))));
    poseBird(roc, { pos: G0, yaw: 0.55, spread: sp, legs: 1, pitch: lerp(0.85, 0.35, sp), neck: lerp(-0.65, -0.3, sp), dihedral: 0.2, flap: T * 0.3, amp: 0.06 * sp, s, T });
    const sh = ease(clamp((T - tS + 0.3) / 1.2)); const d = lerp(4, 68, ease(clamp((T - tW + 0.2) / (tF - tW + 1.2)))) + 20 * sh;
    const look = G0.clone().add(V(0, 0.45 * s, 0)).lerp(G0.clone().add(V(6, 4, -4)), sh); const dir = V(0.25, lerp(0.22, 0.5, sh), 1).normalize(); cm(look.clone().addScaledVector(dir, d), look, 42, T, 0.04);
    chip('📈 DU WÄCHST', 540, 470, kk(T, 2, 'wächst'), '#2fbf5b'); chip('⚽ FLÜGEL = FUSSBALLFELD', 540, 560, kk(T, 2, 'fußballfeld'), '#2fbf5b'); chip('🌑 SCHATTEN ÜBER DER HERDE', 540, 650, kk(T, 2, 'schatten'), '#2fbf5b');
    if (sp > 0.9 && sh < 0.5) measureV(birdTip(roc, 1), birdTip(roc, 0), kk(T, 2, 'fußballfeld', 0.6), ''); },
  // 3: Startversuch – nur Staub
  (T) => { stage(3, T); const t0 = S[3].start, tK = WP(3, 'kaum'), tJ = WP(3, 'jeder'); sunAt2(G0, 45); herd(T, []);
    const fl = Math.max(0, T - t0 - 0.4) * 1.3; const hop = Math.max(0, Math.sin(fl * Math.PI * 2 - 0.6)) * 2.5 * clamp((T - t0 - 0.4) / 0.6);
    poseBird(roc, { pos: G0.clone().add(V(0, hop, 0)), yaw: 0.55, spread: 1, legs: 1, pitch: 0.4, neck: -0.25, flap: fl, amp: 0.95, s: RS, T, tailSpread: 1 });
    const cyc = fl % 1; dust(G0, cyc, 20, Math.floor(fl) + 3, 22, 8);
    cm(G0.clone().add(V(28, 14, 68)), G0.clone().add(V(0, 10, 0)), 42, T, 0.03);
    chip('🏋️ ZU SCHWER ZUM STARTEN', 540, 470, kk(T, 3, 'kaum'), '#e8483b'); chip('💨 NUR STAUB', 540, 560, kk(T, 3, 'staub'), '#e8483b'); icon(false, 540, 1340, kk(T, 3, 'staub')); },
  // 4: Nest auf der Klippe – fallen lassen – der Wind trägt
  (T) => { stage(4, T); sunAt2(EDGE, 45); const tF = WP(4, 'fallen'), tW = WP(4, 'wind'); const side = V(-DIRC.z, 0, DIRC.x); const yaw = Math.atan2(DIRC.x, DIRC.z);
    chicksAt(NT.clone().add(V(0, 2.2, 0)), 6, T, { beg: 0.7 });
    const P0 = EDGE.clone().addScaledVector(DIRC, -7); let pos, pitch = 0.4, sp = 0, lg = 1; const tau = T - tF + 0.2;
    if (tau < 0) { pos = P0; sp = 0.25 * clamp((T - WP(4, 'lässt')) / 0.5); }
    else { const tw = Math.max(0.5, tW - tF + 0.2); if (tau < tw) { pos = P0.clone().addScaledVector(DIRC, 14 * tau).add(V(0, -15 * tau * tau, 0)); pitch = lerp(0.4, -0.9, clamp(tau / 0.4)); sp = 0.25; lg = 0.4; }
      else { const t2 = tau - tw; const vy0 = -30 * tw; const yW = -15 * tw * tw, xW = 14 * tw; const e = 1 - Math.exp(-2.5 * t2);
        pos = P0.clone().addScaledVector(DIRC, xW + 14 * t2 + 18 * (t2 - (1 - Math.exp(-1.5 * t2)) / 1.5)).add(V(0, yW + (vy0 - 4) * e / 2.5 + 4 * t2, 0)); pitch = lerp(-0.9, 0.1, ease(t2 / 0.8)); sp = lerp(0.25, 1, ease(t2 / 0.5)); lg = 0; } }
    poseBird(roc, { pos, yaw, spread: sp, legs: lg, pitch, neck: -0.3, s: RS, T, tailSpread: 0.8, dihedral: 0.25 });
    const fk = ease(clamp((T - tF) / 0.9)); const rb = roc.body.getWorldPosition(V(0, 0, 0)); const cp = EDGE.clone().addScaledVector(DIRC, lerp(25, 50, fk)).addScaledVector(side, lerp(62, 80, fk)).add(V(0, lerp(6, -14, fk), 0)); cm(cp, EDGE.clone().addScaledVector(DIRC, -10).add(V(0, 6, 0)).lerp(rb, fk), 46, T, 0.03);
    chip('⛰️ NEST AUF DER KLIPPE', 540, 470, kk(T, 4, 'klippe'), '#2fbf5b'); chip('🪂 EINFACH FALLEN LASSEN', 540, 560, kk(T, 4, 'fallen'), '#2fbf5b'); chip('💨 DER WIND TRÄGT DICH', 540, 650, kk(T, 4, 'wind'), '#2fbf5b');
    windLines(roc.body.getWorldPosition(V(0, 0, 0)), kk(T, 4, 'wind', 0.4), T); icon(true, 540, 1340, kk(T, 4, 'packt')); },
  // 5: Krallen rutschen am glatten Elefanten ab
  (T) => { stage(5, T); const t0 = S[5].start, tH = WP(5, 'halt'); const k = (T - t0) / 5; const p = V(-6, 0, 2).lerp(V(0, 0, 2), k); sunAt2(p, 30); herd(T);
    poseEle(ele, { pos: p, yaw: Math.PI / 2, walk: k * 6 / 2.3, stride: 1, trunk: 0.5 + 0.3 * Math.sin(T * 3), trunkSw: 2, ear: 0.6, head: 0.1 });
    const b = eleBack(ele); const sl = ease(clamp((T - WP(5, 'krallen') + 0.2) / (tH - WP(5, 'krallen') + 0.6))); const app = ease(clamp((T - t0) / 1.6));
    const tgt = b.clone().add(V(-0.4 + 2.6 * sl, 14 * (1 - app) + 0.3 + 3 * sl * sl, -0.5 * sl - 5 * (1 - app)));
    placeFeet(roc, { yaw: Math.PI / 2, spread: 1, legs: 1, reach: 0.6, pitch: 0.45 - 0.25 * sl, flap: T * 1.1, amp: 0.55, s: RS, grip: 0.35 + 0.4 * Math.sin(T * 9) * (sl > 0.05 && sl < 0.9 ? 1 : 0), tailSpread: 1, T }, tgt);
    cm(p.clone().add(V(3, 7, 34)), b.clone().add(V(1.5, 3.5, 0)), 42, T, 0.03);
    chip('🐘 RUND & GLATT', 540, 470, kk(T, 5, 'rund'), '#e8483b'); chip('🦶 KEIN HALT', 540, 560, kk(T, 5, 'halt'), '#e8483b'); icon(false, 540, 1340, kk(T, 5, 'halt'));
    for (const li of [0, 1]) ring(birdPart(roc, 'foot', li), kk(T, 5, 'krallen'), '#ffe14a', 50); },
  // 6: Krallen werden zu Säbel-Haken, raue Schuppen
  (T) => { stage(6, T); const tK = WP(6, 'krallen'), tH = WP(6, 'haken'), tS = WP(6, 'schuppen'); sunAt2(G0, 20); herd(T);
    const cl = ease(clamp((T - tK) / (tH - tK + 0.8))), sc = ease(clamp((T - tS + 0.2) / 0.8));
    poseBird(roc, { pos: G0, yaw: 0.9, spread: 0, legs: 1, pitch: 0.8, neck: -0.6, s: RS, claw: cl, scaly: sc, grip: 0.1 * Math.sin(T * 2) + 0.1, T });
    const f = birdPart(roc, 'foot', 1); const u = ease(clamp((T - tS + 0.4) / 0.8)); cm(f.clone().add(V(lerp(3, 1.5, u), lerp(2.5, 1.2, u), lerp(16, 11, u))), f.clone().add(V(0.3, -1.6, 1.5)), 42, T, 0.02);
    chip('🪝 GEBOGENE HAKEN', 540, 470, kk(T, 6, 'haken'), '#2fbf5b'); chip('⚔️ SO LANG WIE SÄBEL', 540, 560, kk(T, 6, 'säbel'), '#2fbf5b'); chip('🧱 RAUE SCHUPPEN', 540, 650, kk(T, 6, 'schleifpapier'), '#2fbf5b');
    if (u < 0.5) emo('⚔️', f.clone().add(V(2.2, 1.2, 2)), kk(T, 6, 'säbel'), 110); ring(f.clone().add(V(0, -1.6, 0.6)), kk(T, 6, 'schuppen'), '#ffe14a', 110); },
  // 7: Hochheben – Elefant schaukelt wie ein Kartoffelsack
  (T) => { stage(7, T); const t0 = S[7].start, tS = WP(7, 'schaukelt'); const k = T - t0; const up = ease(clamp(k / 2.6)); herd(T);
    const P = G0.clone().add(V(-4 + 5 * k, 4.5 + 26 * up, -4 - 3 * k)); const sw = clamp((T - tS + 0.6) / 0.6) * Math.sin((T - tS) * 3.4) * 0.6; sunAt2(P.clone().add(V(0, -15, 0)), 45);
    const F = placeFeet(roc, { yaw: 1.1, spread: 1, legs: 1, reach: 0.5, pitch: 0.25 + 0.1 * Math.sin(T * 5), roll: -0.35 * sw, flap: T * 1.2, amp: 0.85, s: RS, grip: 1, claw: 1, tailSpread: 0.9, T }, P) && birdFeet(roc);
    hang(ele, F, { yaw: 1.1 + 0.3 * sw, pitch: 0.15 * Math.sin((T - tS) * 2.6), roll: sw, dangle: 1, trunk: 1.4, trunkSw: 3, ear: 0.8, head: -0.2, trunkUp: 0.5 });
    cm(P.clone().add(V(34, -8, 52)), P.clone().add(V(0, -7, 0)), 42, T, 0.02);
    chip('🥔 WIE EIN KARTOFFELSACK', 540, 470, kk(T, 7, 'schaukelt'), '#e8483b'); chip('↪️ REISST DICH ZUR SEITE', 540, 560, kk(T, 7, 'seite'), '#e8483b'); icon(false, 540, 1340, kk(T, 7, 'seite')); },
  // 8: Fest an den Bauch gedrückt – Schwanz als Steuerruder
  (T) => { stage(8, T); const t0 = S[8].start, tB = WP(8, 'bauch'), tR = WP(8, 'steuerruder'); const k = T - t0; const P = V(-30 + 9 * k, 60 + 1.5 * k, -60 - 6 * k); sunAt2(P.clone().add(V(0, -8, 0)), 40);
    const tuck = ease(clamp((T - WP(8, 'drückst')) / 1.2)); const sw0 = (1 - tuck) * Math.sin(k * 3.4) * 0.5; const st = Math.sin((T - tR) * 1.6) * clamp((T - tR + 1.5) / 1);
    const F = placeFeet(roc, { yaw: 2.2 + 0.08 * st, spread: 1, legs: lerp(1, 0.35, tuck), pitch: 0.15, roll: -0.3 * sw0 + 0.18 * st, flap: T * 1.0, amp: 0.7, s: RS, grip: 1, claw: 1, tailSpread: 1, tailTwist: 0.45 * st, T }, P) && birdFeet(roc);
    hang(ele, F, { yaw: 2.2, roll: sw0, pitch: 0, dangle: 0.4 * (1 - tuck), trunk: 1.0, trunkSw: 1, ear: 0.3 });
    const ang = 2.2 + Math.PI + lerp(0.9, 0.6, clamp(k / 7)); cm(P.clone().add(V(Math.sin(ang) * 50, -6, Math.cos(ang) * 50)), P.clone().add(V(0, -5, 0)), 42, T, 0.02);
    chip('🤝 FEST AN DEN BAUCH', 540, 470, kk(T, 8, 'bauch'), '#2fbf5b'); chip('🧭 SCHWANZ = STEUERRUDER', 540, 560, kk(T, 8, 'steuerruder'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 8, 'steuerruder', 0.3));
    ring(birdPart(roc, 'tail').add(V(0, 0, 0)), kk(T, 8, 'schwanz'), '#ffe14a', 120); },
  // 9: Weiter Weg – jeder Flügelschlag ein Sprint
  (T) => { stage(9, T); const t0 = S[9].start; const k = T - t0; const dir = TOP.clone().sub(V(0, 0, 0)).setY(0).normalize(); const P = V(-10, 70, -40).addScaledVector(dir, 12 * k).add(V(0, 0.8 * k, 0)); sunAt2(P, 40);
    const fl = k * 1.15; const F = placeFeet(roc, { yaw: Math.atan2(dir.x, dir.z), spread: 1, legs: 0.35, pitch: 0.12, flap: fl, amp: 0.95, s: RS, grip: 1, claw: 1, tailSpread: 0.7, T }, P) && birdFeet(roc);
    hang(ele, F, { yaw: Math.atan2(dir.x, dir.z), trunk: 1.0, ear: 0.3 });
    const side = V(dir.z, 0, -dir.x); cm(P.clone().addScaledVector(side, 62).addScaledVector(dir, -8).add(V(0, -3, 0)), P.clone().add(V(0, -5, 0)), 44, T, 0.0);
    const tS = WP(9, 'flügelschlag'); const e = 1 - 0.13 * Math.max(0, Math.floor(T > tS ? (fl - (tS - t0) * 1.15) + 1 : 0)) - 0.02 * k;
    chip('📏 DER WEG IST WEIT', 540, 470, kk(T, 9, 'weit'), '#e8483b'); chip('🏃 JEDER SCHLAG = EIN SPRINT', 540, 560, kk(T, 9, 'sprint'), '#e8483b'); bar('KRAFT', e, kk(T, 9, 'flügelschlag'), e > 0.5 ? '#3ddc84' : e > 0.3 ? '#f3c63f' : '#e8483b'); },
  // 10: Kreisen im warmen Aufwind
  (T) => { stage(10, T); const t0 = S[10].start, t1 = S[10].end; const u = clamp((T - t0) / (t1 - t0 + 0.5)); const P = spiral(u), P2 = spiral(u + 0.005); thermal.visible = true; thermM.uniforms.k.value = clamp((T - WP(10, 'warmen') + 0.3) / 0.8) * 0.9 + 0.1;
    const yaw = Math.atan2(P2.x - P.x, P2.z - P.z); sunAt2(P, 40);
    const F = placeFeet(roc, { yaw, spread: 1, legs: 0.35, pitch: 0.12, roll: 0.35, flap: 0.1, amp: 0.05, dihedral: 0.18, s: RS, grip: 1, claw: 1, tailSpread: 1, tailTwist: 0.15, T }, P) && birdFeet(roc);
    hang(ele, F, { yaw, roll: 0.25, trunk: 1.0, ear: 0.4 });
    { const out = P.clone().sub(TH).setY(0).normalize(); const tg = V(-out.z, 0, out.x); cm(P.clone().addScaledVector(out, 68).addScaledVector(tg, -25).add(V(0, 4, 0)), P.clone().add(V(0, -6, 0)).lerp(TH.clone().setY(P.y), 0.25), 44, T, 0.0); }
    chip('🪶 KAUM FLÜGELSCHLÄGE', 540, 470, kk(T, 10, 'kaum'), '#2fbf5b'); chip('🔥 WARME AUFWINDE', 540, 560, kk(T, 10, 'aufwinden'), '#2fbf5b'); chip('🛗 WIE EIN AUFZUG', 540, 650, kk(T, 10, 'aufzug'), '#2fbf5b');
    counter(`⬆️ ${Math.round(400 + 1600 * u)} M`, kk(T, 10, 'stockwerk')); },
  // 11: Gipfelnest aus Baumstämmen – heute werden alle satt
  (T) => { stage(11, T); const t0 = S[11].start, tN = WP(11, 'nest'), tSa = WP(11, 'satt'); sunAt2(NT, 45); const k = T - t0;
    const land = ease(clamp((T - t0) / (tN - t0 + 1.2))); const C0 = NT.clone().add(V(0, 2.2, 0)); const drop = clamp((T - tN - 0.8) / 0.8);
    const P = C0.clone().add(V(-38 * (1 - land), 16 + 22 * (1 - land), 22 * (1 - land))).addScaledVector(DIRC, -4);
    const F = placeFeet(roc, { yaw: lerp(2.1, 2.5, land), spread: lerp(1, 0.65, ease(clamp((land - 0.8) / 0.2))) * (1 - 0.6 * drop), legs: lerp(0.4, 1, land), pitch: lerp(0.15, 0.5, land), flap: k * 1.2, amp: lerp(0.4, 0.9, land) * (1 - drop), s: RS, grip: 1 - drop, claw: 1, tailSpread: 1, T }, P.clone().add(V(0, 3.8 * (1 - drop), 0))) && birdFeet(roc);
    hang(ele, F.clone().add(V(0, -1.5 * drop, 0)), { yaw: 2.3, trunk: 0.8, ear: 0.3, roll: 0.6 * drop });
    const sat = ease(clamp((T - tSa + 0.4) / 0.6)); chicksAt(C0.clone().addScaledVector(DIRC, 7), 6, T, { beg: 1 - sat, fat: sat, blink: sat, hop: 0.3 * Math.abs(Math.sin(T * 6)) * sat, turn: 0 });
    cm(C0.clone().add(V(50, 32, 50)), C0.clone().add(V(0, 6, 0)), 44, T, 0.02);
    chip('🪵 NEST AUS BAUMSTÄMMEN', 540, 470, kk(T, 11, 'baumstämmen'), '#2fbf5b'); chip('😋 HEUTE WERDEN ALLE SATT', 540, 560, kk(T, 11, 'satt'), '#2fbf5b');
    for (let i = 0; i < 3; i++) emo('😋', chicks[i].head.getWorldPosition(V(0, 0, 0)).add(V(0, 3, 0)), clamp((T - tSa - i * 0.15) / 0.3), 80); },
  // 12: Sage aus Persien und Arabien – Sindbad
  (T) => { stage(12, T); const t0 = S[12].start; const k = T - t0; FILT = 'sepia(0.8) contrast(1.08) saturate(0.85)'; BOK = 0; sunAt2(SEA, 40); scene.fog.near = 150; scene.fog.far = 700;
    ship.root.position.copy(SEA).add(V(0, 0.1 * Math.sin(T * 1.5), 0)); ship.root.rotation.set(0.03 * Math.sin(T * 1.2), 1.3, 0.04 * Math.sin(T * 0.9));
    const P = SEA.clone().add(V(-70 + 15 * k, 42, -35 + 4 * k)); const F = placeFeet(roc, { yaw: 1.2, spread: 1, legs: 0.35, pitch: 0.1, flap: k * 0.9, amp: 0.8, s: RS, grip: 1, claw: 1, T }, P) && birdFeet(roc); hang(ele, F, { yaw: 1.2, trunk: 1.0, ear: 0.4 });
    cm(SEA.clone().add(V(40, 10, 80)), SEA.clone().add(V(-12, 24, 0)), 46, T, 0.0);
    svg.push('<rect x="22" y="22" width="1036" height="1876" rx="40" fill="none" stroke="#5a3a1a" stroke-width="22" opacity="0.9"/><rect x="46" y="46" width="988" height="1828" rx="30" fill="none" stroke="#c8a46a" stroke-width="6" opacity="0.9"/>');
    chip('📜 NUR EINE SAGE', 540, 470, kk(T, 12, 'nie'), '#c8a46a'); chip('🕌 PERSIEN & ARABIEN', 540, 560, kk(T, 12, 'persien'), '#c8a46a'); label3('⛵ SINDBAD', SEA.clone().add(V(0, 6, 0)), kk(T, 12, 'sindbad'), -60, -150); },
  // 13: Haastadler gegen Moa in Neuseeland
  (T) => { stage(13, T); const t0 = S[13].start, t1 = S[13].end; const k = T - t0; sunAt2(NZ, 20); scene.fog.near = 60; scene.fog.far = 500;
    const mp = NZ.clone().add(V(-3 + 0.9 * k, 0, 0)); const duck = ease(clamp((T - t1 + 1.0) / 0.5)); poseMoa(moa, { pos: mp, yaw: Math.PI / 2, walk: k * 0.9 / 1.6, stride: 1 - duck, duck, s: 1.15 });
    const u = clamp(k / (t1 - t0)); const dv = ease(clamp((u - 0.45) / 0.55)); const tgt = mp.clone().add(V(0.4, 2.2, 0)); const P0 = mp.clone().add(V(-10, 10, -6));
    const P = P0.clone().lerp(tgt, dv); placeFeet(haast, { yaw: yawTo(P0, tgt), spread: lerp(1, 0.85, dv), legs: dv > 0.7 ? 1 : 0.3, reach: dv, pitch: lerp(-0.3, 0.6, dv), flap: k * 1.4, amp: (1 - dv) * 0.5, s: 1.5, grip: dv > 0.95 ? 0.6 : 0, claw: 0.3, tailSpread: 1, T }, P);
    cm(mp.clone().add(V(4, 3.5, 17)), mp.clone().add(V(-3, 3.5, -2)), 50, T, 0.05);
    chip('🇳🇿 NEUSEELAND', 540, 470, kk(T, 13, 'neuseeland'), '#2fbf5b'); chip('✅ GAB ES WIRKLICH', 540, 560, kk(T, 13, 'tatsächlich'), '#2fbf5b'); chip('⚖️ SCHWERER ALS EIN MENSCH', 540, 650, kk(T, 13, 'mensch'), '#f3c63f');
    label3('🦅 HAASTADLER', birdPart(haast, 'body'), kk(T, 13, 'haastadler'), 60, -160); label3('MOA', moa.head.getWorldPosition(V(0, 0, 0)), kk(T, 13, 'laufvögel'), 120, -120); },
  // 14: Held auf dem Gipfel (Abend) – Glückwunsch
  (T) => { stage(14, T, 'dusk'); sunAt2(NT, 45); const tG = WP(14, 'gebaut'); const C0 = NT.clone().add(V(0, 2.2, 0));
    poseBird(roc, { pos: C0.clone().add(V(2.4, 1.2, 1.8)), yaw: Math.atan2(0.8, 0.59) - 0.5, spread: 0.92, legs: 1, pitch: 0.55, neck: -0.45, head: 0.1, headY: 0.3, dihedral: 0.45, flap: T * 0.25, amp: 0.05, s: RS, claw: 1, tailSpread: 0.9, jaw: kk(T, 14, 'glückwunsch', 0.4) * 0.6 * (1 - kk(T, 14, 'hast', 0.5)), T });
    chicksAt(C0.clone().add(V(-5, 0.5, -3)), 6, T, { beg: 0.3, fat: 1 });
    const u = ease(clamp((T - S[14].start) / 4)); cm(C0.clone().add(V(lerp(64, 54, u), lerp(24, 20, u), lerp(46, 32, u))), C0.clone().add(V(0, 9, 0)), 44, T, 0.03);
    chip('🦅 RIESENFLÜGEL', 540, 470, clamp((T - S[14].start - 0.1) / 0.3)); chip('🪝 SÄBELKRALLEN', 540, 560, clamp((T - S[14].start - 0.4) / 0.3)); chip('🔥 AUFWIND-SEGLER', 540, 650, clamp((T - S[14].start - 0.7) / 0.3));
    title('VOGEL ROCH', 380, kk(T, 14, 'vogel'), 110); cta.style.display = T > tG + 0.4 ? 'block' : 'none'; },
];
