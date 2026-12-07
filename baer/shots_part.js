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
const cm = (pos, look, fov, T, up = 0.085) => cam(pos, look.clone().add(V(0, pos.distanceTo(look) * up, 0)), fov, T, 0.004);
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
// Tier läuft von a nach b (k = 0..1), Beinphase passend zur Strecke
function walkC(o, a, b, k, opts = {}, stride = 0.3, gait = 'walk') { const p = a.clone().lerp(b, clamp(k)); const s = opts.s || 1; const dist = a.distanceTo(b) * clamp(k) / s; poseCarn(o, Object.assign({ pos: p, yaw: yawTo(a, b), walk: dist / stepDist(stride, gait), stride: k > 0 && k < 1 ? stride : 0, gait }, opts)); return p; }
function walkD(d, a, b, k, opts = {}, stride = 0.32, gait = 'walk') { const p = a.clone().lerp(b, clamp(k)); const s = opts.s || 1; const dist = a.distanceTo(b) * clamp(k) / s; poseDeer(d, Object.assign({ pos: p, yaw: yawTo(a, b), walk: dist / stepDist(stride, gait), stride: k > 0 && k < 1 ? stride : 0, gait }, opts)); return p; }
const WOLF = { m: 0, arm: 0, paw: 0, tail: 0, molar: 0, s: 1.0 };
const AMPH = { m: 1, arm: 1, paw: 1, tail: 1, molar: 1, s: 1.8 };
const BEAR_S = 1.75, DS = 1.45;
const amph = makeCarn('amph'), wolf2 = makeCarn('amph'), bear = makeCarn('bear');
const herd = [makeDeer('buck'), makeDeer('doe'), makeDeer('doe')];
function hideAll() { [amph, wolf2, bear].forEach(o => poseCarn(o, { vis: false })); herd.forEach(d => poseDeer(d, { vis: false })); femurSet(null); }
// ---------- Reset ----------
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
function stage(i, T) { mood(i === 11 ? 'dusk' : i === 0 ? 'dawn' : 'day'); sunAt2(V(-2, 0, 0), 9); ground.visible = sky.visible = true; world.visible = true; GRASS.visible = true; scene.background = null; scene.fog.near = 30; scene.fog.far = 260; hideAll(); plainClear(null);
  carcSet(i <= 3 ? 0 : 1); waterTex.offset.y = -T * 0.05; }
const ON = C.clone().add(V(-1.05, 0, 0.3)); // Fressplatz am Kadaver (Westseite)
const shots = [
  // 0: Wolf am toten Nashorn – Bär schiebt ihn weg
  (T) => { badge.style.display = T < 2.6 ? 'block' : 'none'; const tS = WP(0, 'schiebt'), tB = WP(0, 'bär'); const push = clamp((T - tS + 0.15) / 0.55);
    const tug = Math.sin(T * 6);
    const W0 = ON.clone().add(V(-0.05, 0, 0.35)), W1 = W0.clone().add(V(-0.7, 0, 1.6));
    if (push <= 0) poseCarn(amph, Object.assign({}, WOLF, { pos: W0.clone().add(V(-0.03 * tug, 0, 0)), yaw: Math.PI / 2 - 0.25, neck: 0.5, head: 0.55, jaw: 0.35 + 0.2 * tug, ear: 0.3, crouch: 0.15 + 0.08 * tug, T }));
    else { const k = easeOut(push); poseCarn(amph, Object.assign({}, WOLF, { pos: W0.clone().lerp(W1, k), yaw: Math.PI / 2 - 0.25 + 1.0 * k, roll: 0.35 * Math.sin(Math.PI * push), walk: push * 2.5, stride: push < 1 ? 0.3 : 0, gait: 'trot', neck: lerp(0.5, -0.2, k), head: 0.35, ear: -0.8 * k, tailUp: -0.4 * k, T })); }
    const B0 = V(-0.6, 0, -8.5), B1 = ON.clone().add(V(-0.25, 0, -0.35)); const kb = clamp((T - tB + 1.2) / (tS - tB + 1.0));
    if (T < tS) walkC(bear, B0, B1, kb, { s: BEAR_S, neck: -0.2, head: 0.45, T }, 0.32);
    else { const k = ease(clamp((T - tS) / 0.9)); poseCarn(bear, { pos: B1.clone().lerp(ON, k), yaw: lerp(yawTo(B0, B1), Math.PI / 2 - 0.1, k), s: BEAR_S, neck: lerp(-0.1, 0.45, k), head: 0.5, jaw: 0.2 * k, walk: k * 1.2, stride: k < 1 ? 0.25 : 0, T }); }
    const u = ease(clamp((T - 0.3) / 7.5)); cm(V(lerp(-2.6, -2.9, u), lerp(1.8, 1.5, u), lerp(6.6, 5.8, u)), V(lerp(0.9, 0.5, u), 0.5, lerp(0.1, 0.2, u)), 44, T);
    chip('🐺 WOLF', 540, 470, kk(T, 0, 'wolf'), '#9aa4b0'); chip('🦏 TOTES NASHORN', 540, 560, kk(T, 0, 'nashorn'), '#f3c63f'); chip('🐻 BÄR KOMMT', 540, 650, kk(T, 0, 'bär'), '#e8483b'); icon(false, 540, 1340, kk(T, 0, 'schiebt', 0.25)); },
  // 1: so groß wie der Bär, Tellerpfoten, langer schwerer Schwanz
  (T) => { const tK = WP(1, 'körper'), tB = WP(1, 'bären'), tP = WP(1, 'pfoten'), tL = WP(1, 'langen'), tSw = WP(1, 'schwanz');
    const g = ease(clamp((T - tK) / (tB - tK + 0.4))), pw = ease(clamp((T - tP) / 0.7)), tl = ease(clamp((T - tL) / 1.0));
    poseCarn(bear, { pos: ON.clone().add(V(0.1, 0, -0.6)), yaw: Math.PI / 2 + 0.15, s: BEAR_S, neck: 0.45 + 0.05 * Math.sin(T * 5), head: 0.5, jaw: 0.15 + 0.1 * Math.sin(T * 5), T });
    const AP = V(-1.4, 0, 1.25); poseCarn(amph, { pos: AP, yaw: Math.PI / 2 + 0.05, s: lerp(1.0, AMPH.s, g), m: g, arm: 0, paw: pw, tail: tl, molar: 0, neck: -0.25, head: 0.4, ear: 0.2, tailUp: 0.1 * Math.sin(T * 2), T });
    const u = ease(clamp((T - tP + 0.3) / 0.9)), v = ease(clamp((T - tL + 0.2) / 0.9));
    const look = V(-0.6, 0.6, 0.6).lerp(V(-1.2, 0.5, 1.0), u * (1 - v)).lerp(carnBody(amph, -0.4).add(V(0.4, -0.2, 0)), v);
    const cp = V(-0.8, 1.5, 10.8).lerp(V(-1.0, 1.0, 7.0), u * (1 - v)).lerp(V(-3.6, 1.2, 8.4), v); cm(cp, look, 46, T);
    chip('🐻 SO GROSS WIE EIN BÄR', 540, 470, kk(T, 1, 'groß'), '#2fbf5b');
    if (v < 0.5) { for (const li of [0, 1]) ring(carnPaw(amph, li).add(V(0, 0.05, 0)), kk(T, 1, 'pfoten'), '#ffe14a', 46); emo('🍽️', carnPaw(amph, 1).add(V(0.5, 0.15, 0.4)), kk(T, 1, 'teller'), 80); }
    chip('🐾 TELLERGROSSE PFOTEN', 540, 560, kk(T, 1, 'pfoten'), '#2fbf5b'); chip('➰ LANGER, SCHWERER SCHWANZ', 540, 650, kk(T, 1, 'schwanz'), '#2fbf5b');
    if (v > 0.3) ring(carnBody(amph, -0.55, -0.35).add(V(-0.25, 0, 0)), kk(T, 1, 'schwanz'), '#ffe14a', 90); },
  // 2: Bär schiebt – Vorderbeine werden dick – hält dagegen
  (T) => { const tS = WP(2, 'stärker'), tV = WP(2, 'vorderbeine'), tD = WP(2, 'dagegenhalten'); const t0 = S[2].start;
    const slide = ease(clamp((T - t0 - 0.4) / (tS - t0 + 0.6))) * 0.8; const arm = ease(clamp((T - tV) / 1.0)); const hold = clamp((T - tD + 0.6) / 0.5);
    const jit = 0.02 * Math.sin(T * 13) * hold; const back2 = slide - 0.25 * hold;
    const AX = -1.9 - back2, BX = AX + 2.35; const tr = Math.sin(T * 9) * (1 - hold) * (T > t0 + 0.4 ? 1 : 0);
    poseCarn(amph, Object.assign({}, AMPH, { pos: V(AX + jit, 0, 0.75), yaw: Math.PI / 2, arm, neck: -0.05, head: 0.45, jaw: 0.25 + 0.2 * hold, ear: -0.6, crouch: 0.22 + 0.12 * hold, lean: -0.08 * (1 - hold), walk: back2 * 2.2, stride: (T < tS + 0.6 && T > t0 + 0.4) ? 0.12 : 0, T }));
    poseCarn(bear, { pos: V(BX + jit, 0, 0.55), yaw: -Math.PI / 2, s: BEAR_S, neck: 0.0, head: 0.5, jaw: 0.3, ear: -0.5, crouch: 0.25, walk: back2 * 2.2 + tr * 0.02, stride: (T < tS + 0.6 && T > t0 + 0.4) ? 0.12 : 0, T });
    const vk = ease(clamp((T - tV + 0.2) / 0.6)) * (1 - ease(clamp((T - tD + 0.4) / 0.6)));
    cm(V(lerp(-0.6, -1.7, vk), lerp(1.7, 1.0, vk), lerp(10.8, 5.6, vk)), V(lerp(-0.7, -1.4, vk), lerp(0.75, 0.5, vk), 0.6), 46, T);
    if (vk > 0.4) { ring(carnPaw(amph, 1).lerp(carnBody(amph, 0.33, -0.2), 0.45), kk(T, 2, 'vorderbeine'), '#2fbf5b', 95); }
    chip('🐻 BÄR IST STÄRKER', 540, 470, kk(T, 2, 'stärker'), '#e8483b'); chip('💪 DICKE VORDERBEINE', 540, 560, kk(T, 2, 'vorderbeine'), '#2fbf5b'); chip('🛑 HÄLT DAGEGEN', 540, 650, kk(T, 2, 'dagegenhalten'), '#2fbf5b'); },
  // 3: Jetzt muss der Bär gehen
  (T) => { const t0 = S[3].start; const k = ease(clamp((T - t0) / 1.2)); const AX = lerp(-1.95, -1.2, k);
    poseCarn(amph, Object.assign({}, AMPH, { pos: V(AX, 0, 0.75), yaw: Math.PI / 2, neck: -0.1, head: 0.45, jaw: 0.35, ear: -0.5, crouch: 0.2 * (1 - k), walk: k * 1.4, stride: k < 1 ? 0.2 : 0, T }));
    const tg = clamp((T - t0 - 0.7) / 1.4); const bp = V(AX + 2.35 + 0.2 * k, 0, 0.55); if (tg <= 0) poseCarn(bear, { pos: bp, yaw: -Math.PI / 2, s: BEAR_S, neck: 0.1, head: 0.5, ear: -0.8, crouch: 0.15, walk: k, stride: 0.15, T });
    else walkC(bear, bp, bp.clone().add(V(1.6, 0, -3.0)), tg, { s: BEAR_S, neck: 0.2, head: 0.5, ear: -0.9, T }, 0.32);
    cm(V(-0.2, 1.9, 10.8), V(0.0, 0.75, 0.2), 46, T);
    chip('👋 BÄR MUSS GEHEN', 540, 470, kk(T, 3, 'gehen'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 3, 'nicht', 0.25)); },
  // 4: Fleisch weg → Knochen; Backenzähne breit & flach, knacken Knochen
  (T) => { const tF = WP(4, 'fleisch'), tK = WP(4, 'knochen'), tZ = WP(4, 'backenzähne'), tBr = WP(4, 'breit'), tFl = WP(4, 'flach'), tKn = WP(4, 'knacken'), tK2 = WP(4, 'knochen', 1), tN = WP(4, 'nüsse');
    if (T < tZ - 0.15) { carcSet(ease(clamp((T - tF) / (tK - tF + 0.6)))); const chew = Math.sin(T * 6);
      poseCarn(amph, Object.assign({}, AMPH, { molar: 0, pos: ON.clone().add(V(-0.1, 0, 0.1)), yaw: Math.PI / 2 - 0.1, neck: 0.55 + 0.06 * chew, head: 0.6, jaw: 0.3 + 0.2 * chew, crouch: 0.1, T }));
      const u = ease(clamp((T - S[4].start) / 3.0)); cm(V(lerp(-5.4, -4.4, u), lerp(2.6, 2.9, u), lerp(6.8, 5.8, u)), V(0.2, 0.5, 0.2), 44, T);
      chip('🥩 FLEISCH WEG', 540, 470, kk(T, 4, 'fleisch'), '#e8483b'); chip('🦴 NUR NOCH KNOCHEN', 540, 560, kk(T, 4, 'knochen'), '#f3c63f'); }
    else { CUT = tZ - 0.15; carcSet(1); const mol = ease(clamp((T - tBr) / (tFl - tBr + 0.4))); const bite = clamp((T - tKn) / 0.35), crack = clamp((T - tK2 + 0.05) / 0.5) * 1.4;
      const jaw = T < tKn ? lerp(0.15, 0.7, ease(clamp((T - tZ) / 0.5))) : lerp(0.7, 0.3, ease(bite)) + (crack > 0 ? 0.05 * Math.sin(T * 30) * (1 - clamp(crack)) : 0);
      const AP = V(-1.0, 0, 1.8); poseCarn(amph, Object.assign({}, AMPH, { molar: mol, pos: AP, yaw: Math.PI / 2 + 0.25, neck: -0.25, head: 0.25, headY: 0.0, jaw, ear: -0.2, T }));
      amph.root.updateMatrixWorld(true); const hp = carnHead(amph, 0.13, -0.05); const q = new THREE.Quaternion(); amph.head.getWorldQuaternion(q);
      if (T > tKn - 0.2) { const fp = amph.jaw.localToWorld(V(0, 0.01, 0.15)).lerp(hp, 0.5); femurSet(fp.add(V(0, 0, 0)), q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.1, 0))), crack, T); G.femur.scale.setScalar(0.5); }
      const cp = amph.head.localToWorld(V(-1.1, 0.12, 0.45)), lk = amph.head.localToWorld(V(0, -0.04, 0.1)); cm(cp, lk, 38, T, 0.03);
      label3('BACKENZÄHNE', amph.head.localToWorld(V(0, -0.06, 0.12)), kk(T, 4, 'backenzähne'), 0, -360);
      chip('🦷 BREIT UND FLACH', 540, 470, kk(T, 4, 'breit'), '#2fbf5b'); chip('🥜 KNACKEN WIE NÜSSE', 540, 560, kk(T, 4, 'knacken'), '#2fbf5b');
      burst(amph.head.localToWorld(V(0, -0.06, 0.12)), clamp((T - tK2 + 0.05) / 0.8), 'KNACK!'); } },
  // 5: Zu schwer für die Hetzjagd → lauert im hohen Gras
  (T) => { const tL = WP(5, 'legst'), t0 = S[5].start;
    if (T < tL - 0.15) { const u = clamp((T - t0) / (tL - t0)); const ax = lerp(-6.0, -11.5, u); 
      poseCarn(amph, Object.assign({}, AMPH, { pos: V(ax, 0, 0.4), yaw: -Math.PI / 2, walk: (-6.0 - ax) / AMPH.s / stepDist(0.42, 'trot'), stride: 0.42, gait: 'trot', neck: -0.15, head: 0.4, jaw: 0.4, ear: -0.2, T }));
      herd.forEach((d, i) => { const dx = lerp(-9.5, -21, u) - i * 1.6, dz = [-0.2, 1.4, -1.5][i]; poseDeer(d, { pos: V(dx, 0, dz), yaw: -Math.PI / 2, s: DS * (i ? 0.92 : 1), walk: -dx / DS / stepDist(0.55, 'trot'), stride: 0.55, gait: 'trot', neck: -1.0, head: 1.0, ant: 2.0, T }); });
      const cp = V(ax + 0.6, 1.8, 10.2), lk = V(ax - 2.0, 0.7, 0.2); plainClear(cp, [V(ax, 0, 0.4)], 0.7); cm(cp, lk, 46, T);
      chip('⚖️ ZU SCHWER', 540, 470, kk(T, 5, 'schwer'), '#e8483b'); chip('🦌 HIRSCHE ZU SCHNELL', 540, 560, kk(T, 5, 'hirsche'), '#e8483b'); icon(false, 540, 1340, kk(T, 5, 'jagen', 0.25)); }
    else { CUT = tL - 0.15; const AMB = V(-12, 0, 0.4); const k = ease(clamp((T - tL + 0.1) / 0.7)); poseCarn(amph, Object.assign({}, AMPH, { pos: AMB, yaw: -Math.PI / 2, crouch: k, neck: lerp(-0.2, 0.05, k), head: 0.45, ear: -0.5 * k, blink: 0, T }));
      const v = clamp((T - tL) / (S[5].end - tL + 2.5)); herd.forEach((d, i) => { const a = V(-19.5 - i * 0.9, 0, [-0.4, 1.1, -1.6][i]), b = V(-14.4 - i * 0.8, 0, [-0.3, 0.9, -1.3][i]); const p = walkD(d, a, b, v, { s: DS * (i ? 0.92 : 1), neck: i === 1 ? 0.2 : -0.9, head: i === 1 ? 1.5 : 1.1, ant: 2.0, T }, 0.3); });
      const cp = V(-10.6, 1.4, 6.6), lk = V(-13.4, 0.5, -0.2); plainClear(cp, [AMB.clone().add(V(-0.3, 0, 0))], 0.55); cm(cp, lk, 42, T);
      chip('🌾 LAUERT IM HOHEN GRAS', 540, 470, kk(T, 5, 'legst'), '#2fbf5b'); chip('⏳ WARTET', 540, 560, kk(T, 5, 'wartest'), '#f3c63f'); } },
  // 6: Ein Sprung – Jagd vorbei
  (T) => { const tSp = WP(6, 'sprung'), tV = WP(6, 'vorbei'); const AMB = V(-12, 0, 0.4); const j = clamp((T - tSp + 0.15) / 0.55);
    const tgt = V(-14.1, 0, 0.0); const p = AMB.clone().lerp(tgt, ease(j)); p.y = Math.sin(Math.PI * j) * 0.55;
    poseCarn(amph, Object.assign({}, AMPH, { pos: p, yaw: yawTo(AMB, tgt), crouch: j <= 0 ? 1 : j >= 1 ? 0.35 : 0, jump: j > 0 && j < 1 ? j : 0, pitch: j > 0 && j < 1 ? -0.25 * Math.sin(Math.PI * j * 1.2) : 0, neck: -0.1, head: 0.4, jaw: j > 0.3 ? 0.9 : 0.2, ear: -0.9, T }));
    const st = clamp((T - tSp) / 0.35); herd.forEach((d, i) => { const b = V(-14.4 - i * 0.8, 0, [-0.3, 0.9, -1.3][i]); const fl = clamp((T - tSp - 0.1 * i) / 1.6); const dst = b.clone().add(V(-3.5 - i, 0, (i - 1) * 1.6)); const pp = b.clone().lerp(dst, ease(fl)); if (i === 0) pp.y = 0;
      poseDeer(d, { pos: pp, yaw: lerp(Math.PI / 2, yawTo(b, dst), clamp(st * 2)), s: DS * (i ? 0.92 : 1), walk: fl * 4, stride: fl > 0 && fl < 1 ? 0.5 : 0, gait: 'trot', neck: -1.1, head: 1.0, ear: 0.5, ant: 2.0, T, vis: i > 0 || T < tSp + 0.45 }); });
    const cp = V(-13.0, 1.7, 8.0), lk = V(-13.3, 0.6, 0.0); plainClear(cp, [AMB, tgt], 0.7); cm(cp, lk, 44, T);
    burst(tgt.clone().add(V(0, 0.9, 0)), clamp((T - tSp - 0.25) / 0.9), 'SPRUNG!'); flash(clamp(1 - Math.abs(T - tSp - 0.45) / 0.15), '255,255,255');
    chip('⚡ EIN SPRUNG', 540, 470, kk(T, 6, 'sprung'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 6, 'vorbei', 0.25)); },
  // 7: Dieses Tier gab es wirklich – kein Bär, kein Hund
  (T) => { const A = V(-0.6, 0, 2.3); poseCarn(amph, Object.assign({}, AMPH, { pos: A, yaw: 0.35, neck: -0.3, head: 0.4, ear: 0.2, T }));
    const kb = kk(T, 7, 'kein', 0.5), kh = kk(T, 7, 'kein', 0.5, 1);
    poseCarn(bear, { pos: V(1.55, 0, 1.4), yaw: -0.5, s: BEAR_S * 0.9, neck: -0.2, head: 0.45, T, vis: kb > 0 });
    poseCarn(wolf2, Object.assign({}, WOLF, { pos: V(-2.7, 0, 3.0), yaw: 0.7, neck: -0.4, head: 0.3, ear: 0.4, T, vis: kh > 0 }));
    const u = ease(clamp((T - S[7].start) / 5)); cm(V(lerp(-0.3, -0.6, u), lerp(2.0, 1.8, u), lerp(14.0, 13.0, u)), V(-0.5, 0.8, 2.1), 48, T);
    label3('BÄR', carnBody(bear, 0.2, 0.3), kb, 60, -260); label3('WOLF', carnBody(wolf2, 0.1, 0.2), kh, -60, -240); icon(false, ...proj(carnBody(bear, 0, 0.5)).map((v, i) => v + (i ? -230 : 0)), 0);
    chip('✅ GAB ES WIRKLICH', 540, 470, kk(T, 7, 'wirklich'), '#2fbf5b'); chip('❌ KEIN BÄR', 540, 560, kb, '#e8483b'); chip('❌ KEIN HUND', 540, 650, kh, '#e8483b'); chip('🧬 VERWANDT MIT BEIDEN', 540, 740, kk(T, 7, 'verwandter'), '#2fbf5b'); },
  // 8: über eine halbe Tonne – schwerer als die meisten Grizzlys
  (T) => { const A = V(-1.6, 0, 0.9), B = V(1.0, 0, 0.6); poseCarn(amph, Object.assign({}, AMPH, { s: 1.95, pos: A, yaw: Math.PI / 2, neck: -0.25, head: 0.4, T })); poseCarn(bear, { pos: B, yaw: -Math.PI / 2, s: 1.6, neck: -0.15, head: 0.45, T });
    cm(V(-0.3, 1.8, 12.8), V(-0.3, 0.9, 0.7), 48, T);
    const ka = kk(T, 8, 'wogen', 0.6), kb2 = kk(T, 8, 'grizzly', 0.6);
    const ha = carnBody(amph, 0.2, 0.25), hb = carnBody(bear, 0.25, 0.3); label3('ÜBER 500 KG', ha, ka, -80, -260); label3('GRIZZLY', hb, kb2, 80, -240);
    chip('⚖️ ÜBER EINE HALBE TONNE', 540, 470, kk(T, 8, 'halbe'), '#2fbf5b'); chip('🐻 SCHWERER ALS DIE MEISTEN GRIZZLYS', 540, 560, kk(T, 8, 'grizzly'), '#2fbf5b'); },
  // 9: Name: Amphicyon – „zweideutiger Hund“ – Bärenhund
  (T) => { const A = C.clone().add(V(-1.2, 0, 0.6)); const tB = WP(9, 'bärenhund'); const roar = ease(clamp((T - tB + 0.1) / 0.3)) * (1 - ease(clamp((T - tB - 1.3) / 0.4)));
    poseCarn(amph, Object.assign({}, AMPH, { pos: A, yaw: Math.PI / 2 + 0.6, neck: lerp(-0.3, -0.5, roar), head: lerp(0.4, 0.1, roar), jaw: roar, ear: -0.6 * roar, T }));
    const u = (T - S[9].start) / 7; const a = -0.3 + u * 0.9; cm(A.clone().add(V(Math.sin(a) * -7.2, 1.6, Math.cos(a) * 7.2)), A.clone().add(V(0.4, 0.85, 0.3)), 44, T);
    title('AMPHICYON', 520, kk(T, 9, 'name', 0.35), 110); title('„ZWEIDEUTIGER HUND“', 620, kk(T, 9, 'zweideutiger', 0.35), 64, '#ffffff'); chip('🐻🐕 BÄRENHUND', 540, 730, kk(T, 9, 'bärenhund'), '#2fbf5b'); },
  // 10: lebte auf vier Kontinenten, über 10 Millionen Jahre
  (T) => { const t0 = S[10].start; const u = clamp((T - t0) / (S[10].end - t0 + 0.4)); const a = V(-0.6, 0, 5.5), b = V(0.1, 0, -2.5);
    const p = walkC(amph, a, b, u, Object.assign({}, AMPH, { neck: -0.3, head: 0.4, ear: 0.2, T }), 0.34); cm(p.clone().add(V(-7.6, 1.9, 2.6)), p.clone().add(V(0, 0.75, -0.6)), 44, T);
    chip('🌍 EUROPA', 540, 470, kk(T, 10, 'europa'), '#2fbf5b'); chip('🌏 ASIEN', 540, 560, kk(T, 10, 'asien'), '#2fbf5b'); chip('🌍 AFRIKA', 540, 650, kk(T, 10, 'afrika'), '#2fbf5b'); chip('🌎 NORDAMERIKA', 540, 740, kk(T, 10, 'nordamerika'), '#2fbf5b');
    title('ÜBER 10 MIO. JAHRE', 1320, kk(T, 10, 'zehn', 0.35), 80); },
  // 11: Glückwunsch – Amphicyon
  (T) => { const t0 = S[11].start; const u = clamp((T - t0) / 3.5); const A = V(-0.3, 0, 1.6);
    poseCarn(amph, Object.assign({}, AMPH, { pos: A, yaw: 1.25, neck: -0.35, head: 0.35, headY: -0.5, ear: 0.2, T }));
    cm(V(lerp(1.4, 0.8, u), lerp(0.8, 0.95, u), lerp(10.4, 9.4, u)), A.clone().add(V(0.2, 0.8, 0.0)), 42, T);
    const g = WP(11, 'glückwunsch'); chip('🐻 GROSS WIE EIN BÄR', 540, 470, kk(T, 11, 'glückwunsch'), '#2fbf5b'); chip('💪 DICKE VORDERBEINE', 540, 560, clamp((T - g - 0.25) / 0.3), '#2fbf5b'); chip('🦷 KNOCHENKNACKER', 540, 650, clamp((T - g - 0.5) / 0.3), '#2fbf5b'); chip('🌾 LAUERJÄGER', 540, 740, clamp((T - g - 0.75) / 0.3), '#2fbf5b');
    if (T > WP(11, 'gebaut') + 0.6) cta.style.display = 'block'; },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); }; });
