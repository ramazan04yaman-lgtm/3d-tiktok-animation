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
const GS = 1.45, FS = 1.15;
const me = makeGoat('mark'), riv = makeGoat('mark'), fems = [makeGoat('fem'), makeGoat('fem'), makeGoat('fem')], leo = makeCarn('leo');
const PLAIN = { horn: 0, mane: 0, hoof: 0, camo: 0, s: GS }, FULL = { horn: 1, mane: 1, hoof: 1, camo: 1, s: GS, hornL: 1.25 };
function hideAll() { [me, riv, ...fems].forEach(o => poseGoat(o, { vis: false })); poseCarn(leo, { vis: false }); }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day', snow = 0) { mood(md); ground.visible = false; sky.visible = true; world.visible = true; GRASS.visible = false; scene.background = null; scene.fog.near = 60; scene.fog.far = 900; hideAll(); SNOW.value = snow; AGR.visible = snow < 0.3; }
const GP = (o, opt) => poseGoat(o, Object.assign({ T: GT }, opt));
function walkG(o, a, b, k, opts = {}, stride = 0.3, gait = 'walk') { const p = a.clone().lerp(b, clamp(k)); const s = opts.s || 1; const dist = a.distanceTo(b) * clamp(k) / s; GP(o, Object.assign({ pos: p, yaw: yawTo(a, b), walk: dist / stepDist(stride, gait), stride: k > 0 && k < 1 ? stride : 0, gait }, opts)); return p; }
// Sprung von a nach b (u 0..1), Bogenhöhe h
function hopG(o, a, b, u, h, opts = {}) { const p = a.clone().lerp(b, ease(u)); p.y += Math.sin(Math.PI * clamp(u)) * h; GP(o, Object.assign({ pos: p, yaw: opts.yaw !== undefined ? opts.yaw : yawTo(a, b), jump: u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0, pitch: (b.y - a.y > 0 ? -0.4 : 0.3) * Math.sin(Math.PI * clamp(u)) }, opts)); return p; }
const TRUNK = new THREE.CatmullRomCurve3([V(0, 0, 0), V(1.0, 1.2, 0.05), V(2.2, 2.6, -0.05), V(3.2, 3.6, 0)].map(v => v.multiplyScalar(1.25).add(TREE0)));
function tug(x, y, v, k) { if (k <= 0) return; const s = back(k); svg.push(`<g transform="translate(${x},${y}) scale(${s})"><rect x="-300" y="-26" width="600" height="52" rx="18" fill="#111c" stroke="#000" stroke-width="7"/><rect x="${(-292).toFixed(0)}" y="-18" width="${(584 * clamp(v)).toFixed(0)}" height="36" rx="12" fill="#3ddc84"/><rect x="${(-292 + 584 * clamp(v)).toFixed(0)}" y="-18" width="${(584 * (1 - clamp(v))).toFixed(0)}" height="36" rx="12" fill="#e8483b"/><line x1="0" y1="-40" x2="0" y2="40" stroke="#fff" stroke-width="6"/></g>`); }
const shots = [
  // 0: normale Ziege rutscht an der Felswand ab
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; const A = ledgeP(0, 0.35), B = ledgeP(1, 0.25); sunAt2(A, 10); const tJ = WP(0, 'schritt') - 0.5; const u = clamp((T - tJ) / 0.9);
    if (T < tJ) GP(me, Object.assign({}, PLAIN, { pos: A, yaw: Math.PI / 2 + 0.3, neck: -1.0, head: 1.0, headY: -0.3 + 0.2 * Math.sin(T * 0.8) }));
    else if (u < 0.55) hopG(me, A, B, u / 0.55 * 0.6, 1.8, Object.assign({}, PLAIN));
    else { const v = clamp((u - 0.55) / 0.45); const P = A.clone().lerp(B, 0.6 * ease(1 - v * 0.0)); const top = A.clone().lerp(B, 0.6); top.y += Math.sin(Math.PI * 0.6) * 1.8; const p = top.clone().lerp(A.clone().add(V(0.4, 0, 0)), easeOut(v)); GP(me, Object.assign({}, PLAIN, { pos: p, yaw: Math.PI / 2 + 0.2 * Math.sin(T * 20) * (1 - v), pitch: 0.4 * (1 - v), roll: 0.25 * Math.sin(T * 14) * (1 - v), jump: 0.6 * (1 - v), neck: -0.6, head: 0.8 })); }
    const k = ease(clamp((T - S[0].start) / 8)); cm(A.clone().add(V(lerp(-0.6, 1.2, k), lerp(0.8, 1.8, k), lerp(6, 9.5, k))), A.clone().add(V(lerp(-0.6, 1.2, k), lerp(0.9, 2.0, k), 0)), 42, T);
    chip('🐐 ZIEGE', 540, 470, kk(T, 0, 'ziege'), '#9aa4b0'); chip('🏔️ HOCHGEBIRGE', 540, 560, kk(T, 0, 'hochgebirge'), '#9aa4b0'); chip('🌿 GRÜN NUR AN FELSWÄNDEN', 540, 650, kk(T, 0, 'grün'), '#f3c63f'); icon(false, 540, 1340, kk(T, 0, 'abrutschen')); },
  // 1: Kletterhufe – weicher Kern, harter Rand, gespreizt – dann klettern
  (T) => { stage(1, T); const tH = WP(1, 'hufe'), tR = WP(1, 'rand'), tS = WP(1, 'spreizen'), tK = WP(1, 'klammern'); const hf = ease(clamp((T - tH) / (tR - tH + 0.5))); const A = ledgeP(0, 0.35), B = ledgeP(1, 0.25), C2 = ledgeP(2, 0.6); sunAt2(A, 12);
    const u1 = clamp((T - tS) / 0.9), u2 = clamp((T - tK + 0.2) / 0.9); const o = Object.assign({}, PLAIN, { hoof: hf });
    if (u1 <= 0) GP(me, Object.assign(o, { pos: A, yaw: Math.PI / 2 + 0.3, neck: -0.9, head: 1.1 })); else if (u2 <= 0) { if (u1 < 1) hopG(me, A, B, u1, 1.0, o); else GP(me, Object.assign(o, { pos: B, yaw: yawTo(B, C2), neck: -1.0, head: 1.0 })); } else hopG(me, B, C2, u2, 1.0, o);
    const close = 1 - ease(clamp((T - tS + 0.3) / 0.8)); const h = goatHoof(me, 0); const far = V(-1, 9, 15), farL = V(0, 9.5, WZ(9));
    if (close > 0.01) cm(h.clone().add(V(1.8, 0.7, 2.2)).lerp(far, 1 - close), h.clone().add(V(0, 0.35, 0)).lerp(farL, 1 - close), 32, T, 0.03); else cm(far, farL, 42, T);
    chip('🧽 WEICHER KERN', 540, 470, kk(T, 1, 'kern'), '#2fbf5b'); chip('🪨 HARTER RAND', 540, 560, kk(T, 1, 'rand'), '#2fbf5b'); chip('✌️ GESPREIZT WIE FINGER', 540, 650, kk(T, 1, 'finger'), '#2fbf5b');
    if (close > 0.5) for (const i of [0, 1]) ring(goatHoof(me, i).add(V(0, 0.03, 0)), kk(T, 1, 'kern'), '#ffe14a', 40); icon(true, 540, 1340, kk(T, 1, 'klammern')); },
  // 2: Winter – meterhoher Schnee, kein Grashalm
  (T) => { stage(2, T, 'dawn', ease(clamp((T - S[2].start + 0.3) / 1.6))); const P = PLAT.clone().add(V(4, -2.2, 5)); sunAt2(P, 10); snowfall(T, SNOW.value);
    GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: P, yaw: 1.1, neck: 0.3, head: 1.3, headY: 0.3 * Math.sin(T * 2), feet: [V(0, 0.05 * Math.max(0, Math.sin(T * 6)), 0.05), null, null, null] }));
    cm(P.clone().add(V(-3.5, 2.0, 6)), P.clone().add(V(0, 0.6, 0)), 42, T);
    chip('❄️ METERHOHER SCHNEE', 540, 470, kk(T, 2, 'schnee'), '#9ad0ff'); chip('🌱 KEIN EINZIGER GRASHALM', 540, 560, kk(T, 2, 'grashalm'), '#e8483b'); icon(false, 540, 1340, kk(T, 2, 'grashalm')); },
  // 3: hinunter in den Wald, auf die schiefe Eiche, Blätter in 5 m Höhe
  (T) => { stage(3, T, 'dawn', 0.7); snowfall(T, 0.5); sunAt2(TREE0, 12); const tE = WP(3, 'eichen'), tB = WP(3, 'blätter'); const u = ease(clamp((T - tE + 0.3) / (tB - tE + 0.2)));
    const start = TREE0.clone().add(V(-5, 0, 3));
    if (T < tE - 0.3) walkG(me, start.clone().add(V(-3, 0, 2)), start, clamp((T - S[3].start) / (tE - 0.3 - S[3].start)), Object.assign({}, PLAIN, { hoof: 1 }), 0.32);
    else if (u <= 0) GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: start, yaw: yawTo(start, TREE0) }));
    else { const a0 = TRUNK.getPointAt(Math.min(0.9, u * 0.9)), a1 = TRUNK.getPointAt(Math.min(0.92, u * 0.9 + 0.02)); const sl = Math.atan2(a1.y - a0.y, Math.hypot(a1.x - a0.x, a1.z - a0.z)) * (u < 0.98 ? 1 : 0.3);
      const pre = clamp(u * 8); const p = start.clone().lerp(a0.clone().add(V(0, 0.32, 0)), pre); const fo = Math.tan(sl) * 0.33;
      GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: p, yaw: Math.PI / 2, pitch: -sl, walk: u * 6, stride: u < 0.98 ? 0.22 : 0, feet: [V(0, fo, 0), V(0, fo, 0), V(0, -fo, 0), V(0, -fo, 0)], neck: u > 0.97 ? -1.4 : -0.8, head: u > 0.97 ? 0.4 + 0.15 * Math.sin(T * 5) : 1.0 })); }
    const top = TRUNK.getPointAt(0.9); const k = ease(clamp((T - tE) / 2)); cm(TREE0.clone().add(V(lerp(-4, 1, k), lerp(2.5, 4.5, k), lerp(11, 12, k))), TREE0.clone().add(V(lerp(-2.5, 2.5, k), lerp(1.2, 3.6, k), 0)), 44, T);
    chip('🌲 RUNTER IN DEN WALD', 540, 470, kk(T, 3, 'wälder'), '#2fbf5b'); chip('🌳 KLETTERT AUF BÄUME', 540, 560, kk(T, 3, 'eichen'), '#2fbf5b'); chip('📏 5 METER HOCH', 540, 650, kk(T, 3, 'fünf'), '#2fbf5b');
    measureV(V(top.x + 1.2, 0, top.z), V(top.x + 1.2, top.y + 0.6, top.z), kk(T, 3, 'fünf', 0.6), '5 M'); },
  // 4: Schneeleopard schleicht durch den Wald
  (T) => { stage(4, T, 'dawn', 0.5); const t0 = S[4].start; const k = (T - t0) / (S[4].end - t0 + 0.5); const L0 = FX.clone().add(V(-9, 0, 14)), L1 = FX.clone().add(V(-4, 0, 13)); sunAt2(L1, 12);
    const p = L0.clone().lerp(L1, k); poseCarn(leo, { pos: p, yaw: yawTo(L0, L1), walk: L0.distanceTo(L1) * k / stepDist(0.22), stride: 0.22, crouch: 0.45, neck: -0.05, head: 0.15, ear: -0.3, tailUp: 0.1, T, s: 1.1 });
    GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: FX.clone().add(V(4, 0, 9)), yaw: -2.0, neck: 0.3, head: 1.3, headY: 0.2 * Math.sin(T) }));
    cm(p.clone().add(V(1.0, 0.7, 4.2)), p.clone().add(V(0.3, 0.4, 0)), 44, T, 0.03);
    chip('🐆 SCHNEELEOPARD', 540, 470, kk(T, 4, 'schneeleopard'), '#e8483b'); chip('🤫 FAST LAUTLOS', 540, 560, kk(T, 4, 'lautlos'), '#e8483b'); },
  // 5: Fell wird steingrau – stillstehen – zu spät für ihn
  (T) => { stage(5, T, 'day', 0.3); const tF = WP(5, 'fell'), tS = WP(5, 'stein'), tSp = WP(5, 'spät'); const cam0 = ease(clamp((T - tF) / (tS - tF + 0.4))); const P = V(-26, 0, 4); sunAt2(P, 12);
    const flee = clamp((T - tSp + 0.1) / 0.8); const A = P, B = ledgeP(0, 0.15);
    if (flee <= 0) GP(me, Object.assign({}, PLAIN, { hoof: 1, camo: cam0, pos: P, yaw: 0.4, neck: -0.9, head: 1.1 })); else hopG(me, A, B, flee, 2.5, Object.assign({}, PLAIN, { hoof: 1, camo: 1 }));
    const L0 = P.clone().add(V(-7, 0, 4)), L1 = P.clone().add(V(3, 0, 2.5)); const k = clamp((T - S[5].start) / (tSp - S[5].start + 0.5)); const lp = L0.clone().lerp(L1, k); const look = clamp((T - tSp + 0.2) / 0.4);
    poseCarn(leo, { pos: lp, yaw: yawTo(L0, L1) - look * 1.2, walk: L0.distanceTo(L1) * k / stepDist(0.22), stride: look > 0.5 ? 0 : 0.22, crouch: 0.3 * (1 - look), neck: -0.1 - 0.4 * look, head: 0.2, headY: -0.8 * look, ear: 0.5 * look, T, s: 1.1 });
    cm(P.clone().add(V(1.5, 2.2, 9.5)), P.clone().add(V(-0.5, 1.2 + 2 * flee, -0.5)), 44, T);
    chip('🪨 FELL WIE STEIN', 540, 470, kk(T, 5, 'stein'), '#2fbf5b'); chip('🧍 EINFACH STILLSTEHEN', 540, 560, kk(T, 5, 'stillstehst'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 5, 'spät')); },
  // 6: Herbst – Rivale stößt dich vom Vorsprung
  (T) => { stage(6, T, 'dawn'); sunAt2(PLAT, 12); const tP = WP(6, 'stoßen'), tF = WP(6, 'felsvorsprung'); const push = clamp((T - tP) / (tF - tP + 0.6));
    const E = PLAT.clone().add(V(2.4, 0, 0.8)); const R0 = PLAT.clone().add(V(-2.5, 0, -0.5)); const fall = E.clone().add(V(3.2, -2.2, 0.8));
    if (push <= 0) GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: E, yaw: -Math.PI / 2 + 0.2, neck: -0.7, head: 1.0 })); else hopG(me, E, fall, push, 0.6, Object.assign({}, PLAIN, { hoof: 1, yaw: -Math.PI / 2 + 0.2 + 0.8 * push, roll: 0.5 * Math.sin(Math.PI * push) }));
    const rk = clamp((T - S[6].start - 0.5) / (tP - S[6].start)); walkG(riv, R0, E.clone().add(V(-1.4, 0, 0)), rk, Object.assign({}, PLAIN, { neck: -0.2 - 0.4 * clamp(push * 3), head: 1.3 }), 0.3);
    cm(PLAT.clone().add(V(2, 3.4, 10.5)), PLAT.clone().add(V(1.5, 0.2, 0)), 44, T);
    chip('🍂 HERBST', 540, 470, kk(T, 6, 'herbst'), '#f3c63f'); chip('🐐 RIVALEN', 540, 560, kk(T, 6, 'männchen'), '#e8483b'); icon(false, 540, 1340, kk(T, 6, 'felsvorsprung')); },
  // 7: Korkenzieher-Hörner – verhaken statt rammen
  (T) => { stage(7, T, 'dawn'); sunAt2(PLAT, 10); const tH = WP(7, 'hörner'), tK = WP(7, 'korkenziehern'), tB = WP(7, 'beine'), tV = WP(7, 'verhakt'); const hn = ease(clamp((T - tH) / (tK - tH + 0.8))); const hl = lerp(1, 1.25, ease(clamp((T - tB + 0.3) / 0.6)));
    const C0 = PLAT.clone(); const lock = ease(clamp((T - tV + 0.3) / 0.7)); const push = 0.06 * Math.sin(T * 3) * lock;
    GP(me, Object.assign({}, FULL, { mane: 0, horn: hn, hornL: hl, pos: C0.clone().add(V(-lerp(1.6, 0.78, lock) + push, 0, 0)), yaw: Math.PI / 2, neck: lerp(-0.8, 0.15, lock), head: lerp(1.0, 1.5, lock) }));
    GP(riv, Object.assign({}, FULL, { mane: 0, horn: hn, hornL: hl, pos: C0.clone().add(V(lerp(1.6, 0.78, lock) + push, 0, 0)), yaw: -Math.PI / 2, neck: lerp(-0.8, 0.15, lock), head: lerp(1.0, 1.5, lock) }));
    const z = 1 - ease(clamp((T - tV + 0.6) / 0.8)); const hp = goatHead(me, 0.05, 0.1); cm(hp.clone().add(V(0.5, 0.7, 3.8)).lerp(C0.clone().add(V(0, 1.6, 7.5)), 1 - z), hp.clone().lerp(C0.clone().add(V(0, 1.1, 0)), 1 - z), 42, T, 0.03);
    chip('🌀 KORKENZIEHER-HÖRNER', 540, 470, kk(T, 7, 'korkenziehern'), '#2fbf5b'); chip('📏 LÄNGER ALS DEINE BEINE', 540, 560, kk(T, 7, 'beine'), '#2fbf5b'); chip('🔒 VERHAKEN STATT RAMMEN', 540, 650, kk(T, 7, 'rammen'), '#2fbf5b'); },
  // 8: Patt – der Nacken allein reicht nicht
  (T) => { stage(8, T, 'dawn'); sunAt2(PLAT, 10); const C0 = PLAT.clone(); const push = 0.09 * Math.sin(T * 2.2);
    GP(me, Object.assign({}, FULL, { mane: 0, pos: C0.clone().add(V(-0.78 + push, 0, 0)), yaw: Math.PI / 2, neck: 0.15, head: 1.5, feet: [null, null, V(0, 0, -0.08), V(0, 0, -0.08)] }));
    GP(riv, Object.assign({}, FULL, { mane: 0, pos: C0.clone().add(V(0.78 + push, 0, 0)), yaw: -Math.PI / 2, neck: 0.15, head: 1.5, feet: [null, null, V(0, 0, -0.08), V(0, 0, -0.08)] }));
    cm(C0.clone().add(V(-1.5, 1.2, 6)), C0.clone().add(V(0, 0.9, 0)), 42, T);
    chip('💪 NACKEN REICHT NICHT', 540, 470, kk(T, 8, 'nacken'), '#e8483b'); tug(540, 1340, 0.5 + push * 2, kk(T, 8, 'gewinnen')); },
  // 9: Aufrichten und mit über 100 Kilo hineinfallen
  (T) => { stage(9, T, 'dawn'); sunAt2(PLAT, 10); const C0 = PLAT.clone(); const tH = WP(9, 'hinterbeine'), tF = WP(9, 'fallen'); const up = ease(clamp((T - tH + 0.5) / 0.7)), dn = clamp((T - tF + 0.15) / 0.3); const r = up * (1 - ease(dn)); const hit = clamp((T - tF - 0.15) / 0.6);
    GP(me, Object.assign({}, FULL, { mane: 0, pos: C0.clone().add(V(-1.15 + 0.35 * ease(dn), 0, 0)), yaw: Math.PI / 2, rear: r, neck: lerp(-0.6, 0.2, ease(dn)), head: 1.4 }));
    GP(riv, Object.assign({}, FULL, { mane: 0, pos: C0.clone().add(V(0.9 + 0.6 * easeOut(hit), 0, 0)), yaw: -Math.PI / 2, neck: 0.1, head: 1.45, roll: 0.15 * Math.sin(Math.PI * hit) }));
    cm(C0.clone().add(V(-0.3, 1.7, 8.5)), C0.clone().add(V(-0.2, 1.3, 0)), 42, T);
    burst(C0.clone().add(V(0, 1.1, 0)), clamp((T - tF - 0.1) / 0.7), 'KRACH!'); flash(clamp(1 - (T - tF - 0.1) / 0.25) * (T > tF + 0.1 ? 1 : 0), '255,255,255');
    chip('🦵 AUF DIE HINTERBEINE', 540, 470, kk(T, 9, 'hinterbeine'), '#2fbf5b'); chip('⚖️ ÜBER 100 KILO', 540, 560, kk(T, 9, 'kilo'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 9, 'hörner')); },
  // 10: Mähne – die Weibchen sehen den Stärksten
  (T) => { stage(10, T); const P = ledgeP(0, 0.5); sunAt2(P, 14); const mn = ease(clamp((T - WP(10, 'mähne') + 0.2) / 1.2));
    GP(me, Object.assign({}, FULL, { mane: mn, pos: P, yaw: 0.9, neck: -1.1, head: 0.9, headY: -0.3 }));
    fems.forEach((f, i) => GP(f, Object.assign({}, FULL, { s: FS, pos: V(-7 + i * 2.4, 0, 1.2 + (i % 2) * 1.6), yaw: 3.2 - i * 0.25, neck: -1.1, head: 0.9, headY: 0.2 })));
    const k = ease(clamp((T - S[10].start) / 5)); cm(V(lerp(-9, -6, k), lerp(2.5, 3.5, k), lerp(15, 13, k)), V(-3.5, lerp(3.2, 3.8, k), -2), 44, T, 0.02);
    chip('👀 VON WEITEM SICHTBAR', 540, 470, kk(T, 10, 'weitem'), '#2fbf5b'); chip('🦁 LANGE MÄHNE', 540, 560, kk(T, 10, 'mähne'), '#2fbf5b');
    fems.forEach((f, i) => emo('❤️', goatHead(f, 0.1, 0.35), clamp((T - WP(10, 'stärkste') - i * 0.2) / 0.3), 60)); },
  // 11: gibt es wirklich – Pakistan, Afghanistan, Indien – Nationaltier
  (T) => { stage(11, T); const P = ledgeP(2, 0.5); sunAt2(P, 14); GP(me, Object.assign({}, FULL, { pos: P, yaw: 0.6 + 0.2 * Math.sin(T * 0.4), neck: -1.1, head: 0.85, headY: 0.2 }));
    const k = ease(clamp((T - S[11].start) / 6)); cm(P.clone().add(V(lerp(5, 2, k), lerp(1, 1.8, k), lerp(9, 6.5, k))), P.clone().add(V(0, 1.0, 0)), 44, T);
    chip('✅ GIBT ES WIRKLICH', 540, 470, kk(T, 11, 'wirklich'), '#2fbf5b'); chip('🇵🇰 🇦🇫 🇮🇳 HIMALAYA & CO.', 540, 560, kk(T, 11, 'pakistan'), '#2fbf5b'); chip('🏅 NATIONALTIER PAKISTANS', 540, 650, kk(T, 11, 'nationaltier'), '#f3c63f'); },
  // 12: Hörner bis 1,5 m – Name „Schlangenfresser“ – frisst nur Pflanzen
  (T) => { stage(12, T); const P = V(-4, 0, 6); sunAt2(P, 10); const eat = clamp((T - WP(12, 'pflanzen') + 0.6) / 0.5);
    GP(me, Object.assign({}, FULL, { pos: P, yaw: Math.PI / 2, neck: lerp(-1.1, 0.4, eat), head: lerp(0.8, 1.3, eat), headY: 0.1 * Math.sin(T * 4) * eat }));
    cm(P.clone().add(V(0.9, 1.5, 6.8)), P.clone().add(V(0.8, 1.2, 0)), 44, T);
    const b = goatHead(me, 0.0, 0.08), t = hornTip(me, 1); measureV(b, t, kk(T, 12, 'eineinhalb', 0.6), '1,5 M');
    chip('📜 PERSISCH', 540, 470, kk(T, 12, 'persischen'), '#f3c63f'); chip('🐍 „SCHLANGENFRESSER“', 540, 560, kk(T, 12, 'schlangenfresser'), '#f3c63f'); chip('🌿 FRISST NUR PFLANZEN', 540, 650, kk(T, 12, 'pflanzen'), '#2fbf5b'); },
  // 13: Held bei Sonnenuntergang
  (T) => { stage(13, T, 'dusk'); const P = ledgeP(1, 0.55); sunAt2(P, 14); const tG = WP(13, 'gebaut');
    GP(me, Object.assign({}, FULL, { pos: P, yaw: 0.5, neck: -1.2, head: 0.8, headY: 0.25 }));
    const u = ease(clamp((T - S[13].start) / 4)); cm(P.clone().add(V(lerp(4, 3, u), lerp(-0.5, 0.3, u), lerp(7, 5.5, u))), P.clone().add(V(0, 1.1, 0)), 44, T, 0.04);
    chip('🧗 KLETTERHUFE', 540, 470, clamp((T - S[13].start - 0.1) / 0.3)); chip('🌀 KORKENZIEHER-HÖRNER', 540, 560, clamp((T - S[13].start - 0.4) / 0.3)); chip('🦁 MÄHNE', 540, 650, clamp((T - S[13].start - 0.7) / 0.3));
    title('MARKHOR', 380, kk(T, 13, 'markhor'), 120); cta.style.display = T > tG + 0.4 ? 'block' : 'none'; },
];
