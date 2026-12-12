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
const NEST = V(0, 0, 0);
const bird = makeBird(), mom = makeBird(), chick = makeBird();
const nest = (() => { const g = grp(garden, 0, 0, 0); const m = new THREE.MeshStandardMaterial({ color: 0x9a7a48, roughness: 1, bumpMap: scaleTex, bumpScale: 3 }); const t = mk(new THREE.TorusGeometry(0.17, 0.06, 10, 28), m, g); t.rotation.x = Math.PI / 2; t.scale.set(1, 1, 0.55); t.position.y = 0.03;
  const r = rng(71); for (let i = 0; i < 40; i++) { const s = mk(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 4), m, g); const a = r() * 6.28; s.position.set(Math.cos(a) * 0.18, 0.04 + r() * 0.03, Math.sin(a) * 0.18); s.rotation.set(Math.PI / 2, 0, a + 1.2 + r() * 0.6); } g.visible = false; return g; })();
const glow = (() => { const t = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,150,50,1)'); gr.addColorStop(0.5, 'rgba(255,90,20,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.renderOrder = 2; m.material.polygonOffset = true; m.material.polygonOffsetFactor = -4; garden.add(m); m.visible = false; return m; })();
function glowAt(p, r, k) { glow.visible = k > 0; if (k <= 0) return; glow.position.set(p.x, 0.02, p.z); glow.scale.setScalar(r); glow.material.opacity = k; }
const mAt = T => ease(clamp((T - 6) / 38)); // Huhn -> Hammerhuhn
function hideAll() { [bird, mom, chick].forEach(b => poseBird(b, { vis: false })); poseDino(waran, { vis: false }); [eggBig, eggSmall, ...eggN].forEach(e => e.visible = false); nest.visible = false; CUT_.visible = false; sandGround.visible = true; hideSteam(); sandSpray.visible = false; glow.visible = false; }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { mood(md); ground.visible = false; sky.visible = true; world.visible = true; GRASS.visible = false; scene.background = null; scene.fog.near = 120; scene.fog.far = 1300; hideAll();
  steam(volPlume, VOLC.clone().add(V(0, 204, 0)), T, 260, 60, 90, 0.55, 0.035, 0xe8e4de); }
const B_ = (b, opt) => poseBird(b, Object.assign({ T: GT, m: mAt(GT) }, opt));
function walkB(b, a, c, k, opt = {}) { const p = a.clone().lerp(c, clamp(k)); const s = opt.s || 1; B_(b, Object.assign({ pos: p, yaw: yawTo(a, c), walk: a.distanceTo(p) / (0.18 * s) * Math.PI * 2, stepK: k > 0 && k < 1 ? 1 : 0 }, opt)); return p; }
const W_ = opt => poseDino(waran, Object.assign({ T: GT }, opt));
function walkW(a, c, k, opt = {}) { const p = a.clone().lerp(c, clamp(k)); W_(Object.assign({ pos: p, yaw: yawTo(a, c), walk: a.distanceTo(p) / 0.5 * Math.PI * 2, amp: k > 0 && k < 1 ? 1 : 0 }, opt)); return p; }
const snout = () => snoutW(waran);
// Duftlinien: wellige Linien von a nach b
function scent(a, b, k, T) { if (k <= 0) return; const [x0, y0] = proj(a), [x1, y1] = proj(b); for (let i = 0; i < 3; i++) { const o = (i - 1) * 26, ph = T * 6 + i; let d = `M${x0} ${y0 + o}`; for (let s = 1; s <= 12; s++) { const u = s / 12; d += ` L${lerp(x0, x1, u * k).toFixed(1)} ${(lerp(y0, y1, u * k) + o + Math.sin(u * 12 + ph) * 14).toFixed(1)}`; }
  svg.push(`<path d="${d}" fill="none" stroke="#000" stroke-width="11" stroke-linecap="round" opacity="0.6"/><path d="${d}" fill="none" stroke="#9cff6a" stroke-width="5" stroke-linecap="round"/>`); } }
function thermo(x, y, val, k, ok) { if (k <= 0) return; const s = back(k); const f = clamp((val - 20) / 40); const col = ok ? '#2fbf5b' : val > 40 ? '#e8483b' : '#f3c63f';
  svg.push(`<g transform="translate(${x},${y}) scale(${s})"><rect x="-26" y="-170" width="52" height="250" rx="26" fill="#fff" stroke="#000" stroke-width="8"/><circle cy="100" r="46" fill="${col}" stroke="#000" stroke-width="8"/><rect x="-13" y="${(60 - 210 * f).toFixed(1)}" width="26" height="${(210 * f + 50).toFixed(1)}" fill="${col}"/>
    <text x="70" y="10" font-family="M" font-weight="900" font-size="78" fill="${col}" stroke="#000" stroke-width="12" paint-order="stroke">${Math.round(val)}°C</text></g>`); }
function sulawesi(k, dot) { if (k <= 0) return; const s = back(k); const P = [[95, 60], [150, 45], [210, 30], [270, 18], [288, 26], [276, 37], [215, 52], [160, 70], [120, 88], [132, 108], [176, 102], [216, 112], [228, 124], [186, 131], [142, 136], [154, 160], [188, 184], [208, 214], [196, 226], [166, 202], [136, 182], [126, 214], [132, 264], [119, 287], [104, 271], [100, 222], [88, 180], [80, 130], [85, 90]];
  const d = 'M' + P.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z';
  svg.push(`<g transform="translate(540,1300) scale(${(1.25 * s).toFixed(3)}) translate(-185,-150)"><rect x="20" y="0" width="330" height="310" rx="30" fill="#2d7fc0" stroke="#000" stroke-width="7"/><path d="${d}" fill="#7ac35a" stroke="#000" stroke-width="5" stroke-linejoin="round"/>` +
    (dot > 0 ? `<circle cx="112" cy="128" r="${(16 * back(dot)).toFixed(1)}" fill="#e8323c" stroke="#fff" stroke-width="5"/>` : '') + `<text x="185" y="300" text-anchor="middle" font-family="M" font-weight="900" font-size="30" fill="#fff" stroke="#000" stroke-width="6" paint-order="stroke">SULAWESI</text></g>`); }
const shots = [
  // 0: Huhn brütet im Nest – Waran kommt, Huhn flieht, Waran frisst die Eier
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; sunAt2(NEST, 5); nest.visible = true; const tW = WP(0, 'waran'), tE = WP(0, 'weg'); const flee = clamp((T - tW - 0.5) / 1.0);
    const ep = [V(-0.06, 0.02, 0.03), V(0.06, 0.02, 0.04), V(0, 0.02, -0.06)]; eggN.forEach((e, k) => poseEgg(e, { pos: ep[k], rot: k * 1.3, vis: T < tE + 0.15 + k * 0.45 }));
    if (flee <= 0) B_(bird, { m: 0, pos: V(0, 0.02, 0), yaw: 0.6, sit: 1, look: -0.1 + 0.15 * Math.sin(T * 2), T });
    else walkB(bird, V(0, 0.02, 0), V(-1.1, 0, 0.9), flee, { m: 0, wings: flee < 1 ? 0.8 : 0, flap: T * 28, beak: 0.6, look: -0.2 });
    const wk = ease(clamp((T - tW + 0.4) / 1.6)); walkW(V(3.6, 0, -1.4), V(1.28, 0, 0.02), wk, { head: wk >= 1 ? 0.35 + 0.1 * Math.sin(T * 5) : 0.05, jaw: wk >= 1 ? 0.25 + 0.2 * Math.max(0, Math.sin(T * 7)) : 0 }); warTongue(wk < 1 ? 0.8 : 0, T);
    cm(V(0.7, 1.0, 3.3), V(0.35, 0.15, 0), 40, T, 0.04);
    chip('🐔 HUHN', 540, 470, kk(T, 0, 'huhn'), '#f3c63f'); chip('🦎 WARAN', 540, 560, kk(T, 0, 'waran'), '#e8483b'); icon(false, 540, 1340, kk(T, 0, 'weg')); },
  // 1: nicht mehr selbst brüten – Ei in den warmen Vulkansand legen
  (T) => { stage(1, T); sunAt2(NEST, 5); const tL = WP(1, 'legst'), tW = WP(1, 'warme'); const lay = clamp((T - tL) / 0.8);
    const st = ease(clamp((T - tL - 1.0) / 1.2)); walkB(bird, V(0.05, 0, 0.12), V(0.42, 0, 0.3), st, { sit: Math.sin(Math.PI * lay) * 0.6, look: 0.1 });
    poseEgg(eggBig, { pos: V(0.2, 0, -0.08), rot: 0.4, vis: T > tL + 0.4 }); const gk = clamp((T - tW + 0.2) / 0.6); glowAt(V(0.2, 0, -0.08), 0.45, gk * (0.8 + 0.2 * Math.sin(T * 4)));
    const u = ease(clamp((T - S[1].start) / 6)); cm(V(lerp(1.2, 0.8, u), lerp(0.5, 0.4, u), lerp(3.2, 2.3, u)), V(-0.35, lerp(1.0, 0.85, u), -2.5), 40, T, 0.0);
    chip('🚫 KEIN BRÜTEN MEHR', 540, 470, kk(T, 1, 'brütest'), '#e8483b'); chip('🌋 VULKAN', 540, 560, kk(T, 1, 'vulkan'), '#f39a3f'); chip('🔥 WARMER BODEN BRÜTET', 540, 650, kk(T, 1, 'warme'), '#f3c63f'); },
  // 2: direkt am Vulkan zu heiß – Ei wird hart gekocht
  (T) => { stage(2, T, 'hot'); sunAt2(HOT, 6); const tH = WP(2, 'heiß'), tK = WP(2, 'hart'); const P = HOT.clone().add(V(0.4, 0, 1.2));
    poseEgg(eggBig, { pos: P, rot: 0.9 }); vents.forEach((v, k) => steam(v, HOT.clone().add(V(Math.cos(k * 1.3) * 2.4 - 0.5, 0, Math.sin(k * 1.3) * 2.2 - 1)), T, 3.5, 0.5, 0.9, 0.45, 0.22));
    const ck = clamp((T - tK + 0.3) / 0.6); steam(vents[4], P.clone().add(V(0, 0.08, 0)), T, 0.9 * ck + 0.01, 0.12, 0.25, 0.7 * ck, 0.6);
    B_(bird, { pos: P.clone().add(V(0.5, 0, -0.35)), yaw: -1.9, look: 0.3, beak: 0.3 * Math.max(0, Math.sin(T * 9)) });
    flash(clamp(1 - Math.abs(T - tH) / 0.35) * 0.8); cm(P.clone().add(V(0.9, 0.55, 1.9)), P.clone().add(V(-0.25, 0.65, -1)), 40, T, 0);
    thermo(250, 1330, lerp(30, 70, ease(clamp((T - S[2].start - 0.3) / (tH - S[2].start)))), kk(T, 2, 'direkt'), false);
    chip('🌡️ VIEL ZU HEISS', 540, 470, kk(T, 2, 'heiß'), '#e8483b'); chip('🥚 HART GEKOCHT', 540, 560, kk(T, 2, 'hart'), '#e8483b'); icon(false, 760, 1340, kk(T, 2, 'gekocht')); },
  // 3: mit dem Schnabel den Boden prüfen – bis 35 Grad
  (T) => { stage(3, T); sunAt2(NEST, 5); const t0 = S[3].start, tG = WP(3, 'fünfunddreißig'); const SP = [V(0.75, 0, 0.1), V(0.25, 0, -0.1), V(-0.25, 0, 0.1), V(-0.75, 0, -0.05)]; const TEMP = [52, 45, 39, 35];
    const n = SP.length, seg = (tG + 0.2 - t0) / n; const i = Math.max(0, Math.min(n - 1, Math.floor((T - t0) / seg))), u = clamp((T - t0 - i * seg) / seg);
    const a = SP[Math.max(0, i - 1)].clone().add(V(0.12, 0, 0)), b = SP[i].clone().add(V(0.12, 0, 0)); const mv = clamp(u / 0.35); const pk = i === 0 ? Math.max(0, Math.sin(clamp((u) / 0.6) * Math.PI)) : (u > 0.35 ? Math.max(0, Math.sin(clamp((u - 0.35) / 0.5) * Math.PI)) : 0);
    if (i === 0 || mv >= 1) B_(bird, { pos: b, yaw: -Math.PI / 2, peck: pk, beak: 0.2 * pk }); else walkB(bird, a, b, mv, { yaw: -Math.PI / 2 });
    const done = T > tG; if (done) { B_(bird, { pos: SP[3].clone().add(V(0.12, 0, 0)), yaw: -Math.PI / 2 + 0.6 * clamp((T - tG) / 0.5), peck: Math.max(0, 1 - (T - tG) / 0.4) * 0.6, look: -0.1 }); glowAt(SP[3], 0.3, 0.6); }
    cm(V(0.05, 0.75, 2.6), V(0, 0.2, 0), 40, T, 0);
    const shown = done ? 3 : (u > 0.55 || i > 0 ? (u > 0.55 ? i : i - 1) : -1); if (shown >= 0) thermo(220, 1330, TEMP[shown], 1, shown === 3);
    if (done) { ring(SP[3].clone().add(V(0, 0.02, 0)), clamp((T - tG) / 0.3), '#2fbf5b', 60); icon(true, 760, 1340, clamp((T - tG) / 0.3)); }
    chip('👃 SCHNABEL = THERMOMETER', 540, 470, kk(T, 3, 'schnabel'), '#f3c63f'); chip('🎯 GENAU 35 °C', 540, 560, kk(T, 3, 'fünfunddreißig'), '#2fbf5b'); },
  // 4: ohne Mutter – Küken ganz allein
  (T) => { stage(4, T); sunAt2(NEST, 6); const tM = WP(4, 'mutter'), tA = WP(4, 'allein'); const go = ease(clamp((T - tM + 0.3) / 3.5));
    walkB(mom, V(0.3, 0, -0.3), V(1.8, 0, -4.5), go, {}); B_(chick, { pal: 'chick', s: 0.42, pos: V(-0.15, 0, 0.5), yaw: 0.3 + 0.5 * Math.sin(T * 0.9), look: -0.15 + 0.1 * Math.sin(T * 3), headX: 0.01 * Math.sin(T * 4) });
    cm(V(-0.5, 0.42, 1.9), V(0.05, 0.25, -0.2), 40, T, 0.02);
    chip('👩 KEINE MUTTER', 540, 470, kk(T, 4, 'mutter'), '#e8483b'); chip('🐣 VOM 1. TAG ALLEIN', 540, 560, kk(T, 4, 'allein'), '#f3c63f'); },
  // 5: Riesenei – fünfmal so groß, randvoll Dotter
  (T) => { stage(5, T); sunAt2(NEST, 3); const tF = WP(5, 'fünfmal'), tD = WP(5, 'dotter'), tP = WP(5, 'proviantpaket');
    const sk = clamp((T - S[5].start) / 0.5); poseEgg(eggBig, { pos: V(0.05, 0, 0), lie: false, s: lerp(0.53, 1, ease(clamp((T - tF + 0.2) / 0.9))), xray: clamp((T - tD + 0.2) / 0.5) }); eggBig.yolk.scale.setScalar(1.12);
    poseEgg(eggSmall, { pos: V(-0.09, 0, 0.02), lie: false });
    cm(V(0.0, 0.17, 0.62), V(0, 0.08, 0), 40, T, 0); BOK = 0.4;
    label3('HÜHNEREI', eggSmall.position.clone().add(V(0, 0.03, 0)), kk(T, 5, 'hühnerei'), -120, -160); label3('DEIN EI', eggBig.position.clone().add(V(0, 0.06, 0)), kk(T, 5, 'hühnerei'), 140, -240);
    chip('🥚 5× SO GROSS', 540, 470, kk(T, 5, 'fünfmal'), '#f3c63f'); chip('🟡 RANDVOLL DOTTER', 540, 560, kk(T, 5, 'dotter'), '#f39a3f'); emo('🎒', eggBig.position.clone().add(V(0.09, 0.04, 0)), kk(T, 5, 'proviantpaket'), 110); },
  // 6: Waran riecht das Riesenei
  (T) => { stage(6, T); sunAt2(V(-0.8, 0, -0.4), 5); const tR = WP(6, 'riecht'); poseEgg(eggBig, { pos: V(0.3, 0, 0.2), rot: 0.3 });
    const wk = ease(clamp((T - S[6].start + 0.2) / 2.6)); walkW(V(-4.2, 0, -2.4), V(-1.15, 0, -0.55), wk, { head: 0.1, headY: 0.1 * Math.sin(T * 2) }); warTongue(0.9, T);
    B_(bird, { pos: V(0.9, 0, -0.2), yaw: -1.2, look: 0.1, beak: 0.4 * clamp((T - tR) / 0.3) });
    cm(V(1.3, 1.1, 3.0), V(-0.6, 0.2, -0.3), 40, T, 0.02); scent(eggBig.position.clone().add(V(0, 0.05, 0)), snout(), clamp((T - tR + 0.3) / 0.8), T);
    chip('👅 RIECHT ES SOFORT', 540, 470, kk(T, 6, 'riecht'), '#e8483b'); chip('⚠️ OBEN IM SAND', 540, 560, kk(T, 6, 'oben'), '#e8483b'); },
  // 7: fast einen Meter tief eingraben – Erdschnitt
  (T) => { stage(7, T); sunAt2(V(0, 0, 0), 5); sandGround.visible = false; CUT_.visible = true; const tM = WP(7, 'meter'), tW = WP(7, 'waran'); const fill = clamp((T - S[7].start) / (tM - S[7].start + 0.3));
    CUT_.shaft.scale.y = 0.92; CUT_.shaft.material.opacity = 0.55; CUT_.tunnel.scale.y = 0.001; CUT_.chamber.visible = true;
    poseEgg(eggBig, { pos: V(0, -0.92 - 0.04, ZC - 0.02), rot: 0 }); const BP = V(0.05, 0, ZC - 0.22);
    B_(bird, { pos: BP, yaw: Math.PI * 0.85, dig: T * 16, digK: T < tW ? 1 : 0, look: 0.2 }); spray(BP.clone().add(V(0, 0.02, 0.05)), V(0.2, 0, 1), T, T < tW ? 1 : 0, 160, 0.25);
    const wk = ease(clamp((T - tW + 0.6) / 1.4)); walkW(V(-3.4, 0, -1.6), V(-1.35, 0, -0.35), wk, { head: wk >= 1 ? 0.3 : 0.1 }); warTongue(0.9, T);
    cm(V(0.2, 0.2, 2.7), V(0, -0.4, 0), 42, T, 0);
    measureV(V(-0.32, 0, ZC + 0.02), V(-0.32, -0.92, ZC + 0.02), kk(T, 7, 'meter', 0.6), '≈ 1 M', true);
    chip('⛏️ TIEF EINGRABEN', 540, 470, kk(T, 7, 'gräbst'), '#f3c63f'); chip('🦎 KOMMT NICHT RAN', 540, 560, kk(T, 7, 'waran'), '#2fbf5b'); },
  // 8: nach zwei Monaten schlüpft das Küken – allein im Dunkeln
  (T) => { stage(8, T); sunAt2(V(0, 0, 0), 5); sandGround.visible = false; CUT_.visible = true; const tS = WP(8, 'schlüpft'), tK = WP(8, 'küken'); CUT_.shaft.scale.y = 0.92; CUT_.shaft.material.opacity = 0.25; CUT_.tunnel.scale.y = 0.001;
    const crack = clamp((T - tS + 0.2) / 0.4), out = clamp((T - tK - 0.1) / 0.5);
    if (out < 1) poseEgg(eggBig, { pos: V(0, -0.96, ZC - 0.02), crack, tilt: crack * 0.08 * Math.sin(T * 25) * (1 - out) });
    if (out > 0) B_(chick, { pal: 'chick', s: 0.36 * lerp(0.6, 1, out), pos: V(0, -1.0, ZC - 0.01), yaw: 0.2, sit: 0.8, look: 0.2 - 0.3 * Math.sin(T * 2) });
    cm(V(0.15, -0.72, 1.55), V(0, -0.9, ZC), 40, T, 0); FILT = 'brightness(0.62) saturate(0.85)'; BOK = 0.5;
    chip('📅 NACH 2 MONATEN', 540, 470, kk(T, 8, 'monaten'), '#f3c63f'); chip('🌑 ALLEIN IM DUNKELN', 540, 560, kk(T, 8, 'dunkeln'), '#9aa4b0'); },
  // 9: zwei Tage nach oben graben – mit fertigen Federn heraus
  (T) => { stage(9, T); sunAt2(V(0, 0, 0), 5); sandGround.visible = false; CUT_.visible = true; const tH = WP(9, 'heraus'); CUT_.shaft.scale.y = 0.92; CUT_.shaft.material.opacity = 0.25;
    const up = ease(clamp((T - S[9].start - 0.2) / (tH - S[9].start - 0.4))); CUT_.tunnel.scale.y = Math.max(0.001, up * 0.92);
    if (T < tH) B_(chick, { pal: 'chick', s: 0.36, pos: V(0.05, -1.0 + up * 0.96, ZC - 0.01), yaw: 0.0, pitch: -0.9, dig: T * 14, digK: 1, look: -0.4, wings: 0, vis: true });
    else { const e = clamp((T - tH) / 0.6); B_(chick, { pal: 'chick', s: 0.38, pos: V(0.05, 0, ZC - 0.12), yaw: 0.6, wings: Math.sin(Math.PI * clamp((T - tH - 0.3) / 1.0)) * 0.9, flap: T * 20, roll: 0.05 * Math.sin(T * 30) * (1 - e) }); }
    cm(V(0.2, 0.05, 2.7), V(0, -0.42, 0), 42, T, 0);
    chip('⏱️ 2 TAGE GRABEN', 540, 470, kk(T, 9, 'tage'), '#f3c63f'); chip('🪶 SCHON MIT FEDERN', 540, 560, kk(T, 9, 'federn'), '#2fbf5b'); },
  // 10: oben wartet der Waran
  (T) => { stage(10, T); sunAt2(V(0.6, 0, -0.3), 5); const tW = WP(10, 'waran'); B_(chick, { pal: 'chick', s: 0.4, pos: V(0, 0, 0), yaw: 1.0, look: -0.2, beak: 0.3 });
    const k = ease(clamp((T - S[10].start + 0.1) / 1.2)); W_({ pos: V(lerp(2.6, 1.75, k), 0, lerp(-1.2, -0.8, k)), yaw: -1.9, walk: k * 6, amp: k < 1 ? 1 : 0, jaw: 0.5 * clamp((T - tW) / 0.4), head: -0.05 }); warTongue(1, T);
    cm(V(-0.65, 0.32, 1.35), V(0.7, 0.22, -0.5), 40, T, 0); flash(clamp(1 - Math.abs(T - tW - 0.1) / 0.35) * 0.7);
    chip('🦎 DER WARAN WARTET', 540, 470, kk(T, 10, 'wartet'), '#e8483b'); },
  // 11: fliegt am selben Tag davon – Eltern nie getroffen
  (T) => { stage(11, T); sunAt2(V(0, 0, 0), 6); const tF = WP(11, 'fliegt'); const fk = clamp((T - tF) / 2.6), e = easeOut(fk);
    const P = V(lerp(0, -1.8, e), Math.pow(fk, 0.8) * 2.6, lerp(0, -2.4, e)); B_(chick, { pal: 'chick', s: 0.45, pos: P, yaw: fk > 0 ? Math.PI + 0.6 : 1.0, wings: fk > 0 ? 1 : 0, flap: T * 26, pitch: fk > 0 ? -0.3 : 0, sit: 0 });
    const snap = clamp((T - tF - 0.15) / 0.35); W_({ pos: V(lerp(1.75, 1.35, snap), 0, lerp(-0.8, -0.6, snap)), yaw: -1.9, jaw: snap < 1 ? 0.6 * Math.sin(Math.PI * snap) : 0.1, head: -0.3 * Math.sin(Math.PI * snap) }); warTongue(snap >= 1 ? 0.7 : 0, T);
    const lk = V(lerp(0.4, P.x * 0.8, e), lerp(0.3, P.y * 0.75 + 0.1, e), lerp(-0.3, P.z * 0.7, e)); cm(V(lerp(0.9, 0.6, e), lerp(0.6, 1.4, e), lerp(3.6, 2.4, e)), lk, 40, T, 0);
    chip('🕊️ FLIEGT AM 1. TAG', 540, 470, kk(T, 11, 'fliegt'), '#2fbf5b'); chip('👪 ELTERN: NIE GESEHEN', 540, 560, kk(T, 11, 'eltern'), '#9aa4b0'); },
  // 12: gibt es wirklich – nur auf Sulawesi, vom Aussterben bedroht
  (T) => { stage(12, T); sunAt2(V(0, 0, 0), 4); B_(bird, { m: 1, pos: V(0, 0, 0), yaw: 1.35 + 0.15 * Math.sin(T * 0.6), look: 0.05 * Math.sin(T * 1.7), peck: Math.max(0, Math.sin((T - S[12].start) * 1.4 - 2)) * 0.5 });
    cm(V(0.85, 0.42, 1.9), V(0, 0.3, 0), 40, T, 0);
    chip('✅ GIBT ES WIRKLICH', 540, 470, kk(T, 12, 'wirklich'), '#2fbf5b'); sulawesi(kk(T, 12, 'insel', 0.4), kk(T, 12, 'sulawesi')); chip('⚠️ VOM AUSSTERBEN BEDROHT', 540, 560, kk(T, 12, 'aussterben'), '#e8483b'); },
  // 13: Glückwunsch – Hammerhuhn
  (T) => { stage(13, T, 'dusk'); sunAt2(V(0, 0, 0), 4); const u = ease(clamp((T - S[13].start) / 2.5)); B_(bird, { m: 1, pos: V(0, 0, 0), yaw: 1.25, look: -0.15, beak: 0.15 * Math.max(0, Math.sin(T * 3)) });
    poseEgg(eggBig, { pos: V(-0.22, 0, 0.12), rot: 0.5 }); cm(V(lerp(0.75, 0.6, u), 0.22, lerp(1.7, 1.4, u)), V(0, lerp(0.36, 0.33, u), 0), 42, T, 0);
    chip('🌋 VULKAN-BRUTKASTEN', 540, 470, clamp((T - S[13].start - 0.1) / 0.3)); chip('🥚 RIESENEI', 540, 560, clamp((T - S[13].start - 0.4) / 0.3)); chip('🐣 FLIEGT SOFORT', 540, 650, clamp((T - S[13].start - 0.7) / 0.3));
    title('HAMMERHUHN', 380, kk(T, 13, 'hammerhuhn'), 100); cta.style.display = T > WP(13, 'gebaut') + 0.4 ? 'block' : 'none'; },
];
