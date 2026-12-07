// ---------- Geometrie-Helfer ----------
// Rohr entlang einer Kurve mit elliptischem Querschnitt (rx quer, ry hoch); side = Referenzrichtung für rx
function sweep(pts, rf, R = 24, SD = 12, side = V(1, 0, 0), colFn = null) { const cv = new THREE.CatmullRomCurve3(pts); const pos = [], idx = [], uv = [], col = []; const c = new THREE.Color();
  for (let i = 0; i < R; i++) { const u = i / (R - 1); const p = cv.getPointAt(u), T = cv.getTangentAt(u); const A = side.clone().sub(T.clone().multiplyScalar(side.dot(T))).normalize(); const B = T.clone().cross(A); const [rx, ry] = rf(u);
    for (let j = 0; j < SD; j++) { const a = j / SD * Math.PI * 2; const q = p.clone().addScaledVector(A, Math.cos(a) * Math.max(4e-4, rx)).addScaledVector(B, Math.sin(a) * Math.max(4e-4, ry)); pos.push(q.x, q.y, q.z); uv.push(j / SD, u); if (colFn) { colFn(c, u, Math.sin(a)); col.push(c.r, c.g, c.b); } } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, cc = a + SD, d = b + SD; idx.push(a, b, cc, b, d, cc); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (colFn) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function loftUV(secs, R = 40, SD = 26) { const g = loft(secs, R, SD); const uv = []; for (let i = 0; i < R; i++) for (let j = 0; j < SD; j++) uv.push(j / SD, i / (R - 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; }
const mk = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; parent.add(x); return x; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// ---------- Texturen ----------
const plumeTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, w, h); const r = rng(3);
  for (let y = -16; y < h + 16; y += 14) for (let x = (y / 14 % 2) * 9; x < w + 16; x += 18) { const gr = g.createRadialGradient(x, y + 4, 1, x, y, 12); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#c4c4c4'); gr.addColorStop(1, '#6a6a6a'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 10 + r() * 2, 9, 0, 0, Math.PI); g.fill(); } }, 1);
plumeTex.repeat.set(3, 5);
const featherTex = (band) => canvasTex(128, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0e6d8'); gr.addColorStop(0.25, '#ffffff'); gr.addColorStop(1, '#b0a89c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,30,20,0.25)'; g.lineWidth = 1; for (let y = 0; y < h; y += 5) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(0, y + 26); g.moveTo(w / 2, y); g.lineTo(w, y + 26); g.stroke(); }
  if (band) { g.fillStyle = 'rgba(60,50,40,0.35)'; for (let y = 120; y < h - 60; y += 70) g.fillRect(0, y, w, 26); }
  g.fillStyle = 'rgba(30,20,12,0.45)'; g.fillRect(0, h * 0.86, w, h * 0.14); g.fillStyle = '#f4efe4'; g.fillRect(w / 2 - 2, 0, 4, h * 0.95); });
const fTex = featherTex(false), fTexB = featherTex(true);
const wrinkTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); const r = rng(77);
  for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 40, a = (r() - 0.5) * 0.8; g.strokeStyle = r() < 0.5 ? 'rgba(30,30,30,0.55)' : 'rgba(220,220,220,0.4)'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 8, x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.15)`; g.fillRect(r() * w, r() * h, 2, 2); } }, 1);
wrinkTex.repeat.set(4, 4);
// Feder-Grundform: Länge 1 entlang -z, Breite 1 (x), leicht nach unten gewölbt
function featherGeo(slot = 0) { const s = new THREE.Shape(); const N = 14; const L = [], Rr = [];
  for (let i = 0; i <= N; i++) { const t = i / N; let wd = Math.sin(Math.min(1, t / 0.18) * Math.PI / 2) * 0.5; if (t > 0.75) wd *= Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.75) / 0.25, 2))); const sl = slot ? lerp(1, 0.55, clamp((t - 0.45) / 0.25)) : 1; L.push([-wd * sl, t]); Rr.push([wd * (slot ? lerp(1, 0.75, clamp((t - 0.45) / 0.25)) : 1), t]); }
  s.moveTo(0, 0); for (const [x, y] of Rr) s.lineTo(x, y); for (let i = L.length - 1; i >= 0; i--) s.lineTo(L[i][0], L[i][1]); s.lineTo(0, 0);
  const g = new THREE.ShapeGeometry(s); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.setXY(i, x + 0.5, 1 - y); p.setXYZ(i, x, -0.05 * y * y - 0.02 * Math.abs(x), -y); } g.computeVertexNormals(); return g; }
const FG = featherGeo(0), FGS = featherGeo(1);
// ---------- Adler / Roch ----------
const EBODY = [[-0.3, 0.0, 0.001, 0.001, 0.001], [-0.27, 0.005, 0.035, 0.025, 0.025], [-0.2, 0.0, 0.07, 0.055, 0.06], [-0.1, -0.005, 0.1, 0.075, 0.09], [0.0, 0.0, 0.112, 0.085, 0.11], [0.09, 0.01, 0.105, 0.085, 0.11], [0.16, 0.03, 0.08, 0.07, 0.085], [0.21, 0.05, 0.055, 0.055, 0.055], [0.25, 0.065, 0.045, 0.045, 0.045]];
const EHEAD = [[-0.055, 0.0, 0.001, 0.001, 0.001], [-0.045, 0.0, 0.035, 0.035, 0.035], [-0.02, 0.004, 0.047, 0.046, 0.042], [0.015, 0.006, 0.046, 0.04, 0.04], [0.045, 0.0, 0.034, 0.03, 0.032], [0.065, -0.006, 0.02, 0.02, 0.022], [0.072, -0.008, 0.001, 0.001, 0.001]];
const C_DARK = new THREE.Color(0x4e3420), C_MID = new THREE.Color(0x80562e), C_GOLD = new THREE.Color(0xe0b060), C_PALE = new THREE.Color(0x9a7a54);
const yellowM = new THREE.MeshStandardMaterial({ color: 0xf0c020, roughness: 0.6, bumpMap: scaleTex, bumpScale: 1.2 });
const talonM = new THREE.MeshPhysicalMaterial({ color: 0x141210, roughness: 0.25, clearcoat: 0.8 });
const beakM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.6 });
const eyeM = new THREE.MeshPhysicalMaterial({ color: 0x8a4a10, roughness: 0.05, clearcoat: 1, emissive: 0x2a1000 }), pupilM = new THREE.MeshBasicMaterial({ color: 0x050403 }), glintM = new THREE.MeshBasicMaterial({ color: 0xffffff });
const mouthM2 = new THREE.MeshStandardMaterial({ color: 0xd8607a, roughness: 0.5 });
function talonGeo() { const base = sweep([V(0, 0, 0), V(0, 0.002, 0.012), V(0, -0.004, 0.022), V(0, -0.014, 0.028), V(0, -0.024, 0.027)], u => [0.0065 * (1 - u) + 4e-4, 0.0085 * (1 - u) + 4e-4], 14, 8);
  const hook = sweep([V(0, 0, 0), V(0, 0.01, 0.04), V(0, -0.01, 0.085), V(0, -0.05, 0.105), V(0, -0.085, 0.085), V(0, -0.098, 0.06)], u => [0.0085 * Math.pow(1 - u, 0.8) + 4e-4, 0.013 * Math.pow(1 - u, 0.8) + 4e-4], 14, 8);
  const d = new Float32Array(base.attributes.position.count * 3); for (let i = 0; i < d.length; i++) d[i] = hook.attributes.position.array[i] - base.attributes.position.array[i];
  base.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; base.morphTargetsRelative = true; return base; }
const TALON = talonGeo();
const toeGeo = sweep([V(0, 0, 0), V(0, 0.002, 0.018), V(0, 0, 0.036)], u => [0.0095 * (1 - 0.3 * u), 0.008 * (1 - 0.3 * u)], 8, 10);
const padG = new THREE.SphereGeometry(1, 12, 8);
function makeBird(kind = 'eagle') { const o = { root: new THREE.Group(), kind, w: [], feet: [] }; scene.add(o.root); const r = rng(kind === 'haast' ? 5 : 11);
  const dk = kind === 'haast' ? new THREE.Color(0x2a2018) : C_DARK, md = kind === 'haast' ? new THREE.Color(0x40302a) : C_MID;
  const plumM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: plumeTex, bumpMap: plumeTex, bumpScale: 1.5 }); o.plumM = plumM;
  const fM = (c, tex = fTex) => new THREE.MeshStandardMaterial({ color: c, map: tex, roughness: 0.85, side: THREE.DoubleSide });
  const primM = fM(0x2a1e14, fTexB), secM = fM(0x3a2818, fTexB), covM = fM(kind === 'haast' ? 0x4a3a30 : 0x8a6440), cov2M = fM(0x5a3c22), tailM = fM(0x3a2a1c, fTexB);
  o.toeM = yellowM.clone(); o.toeM.color.set(kind === 'haast' ? 0xd8b030 : 0xf0c020);
  o.body = grp(o.root, 0, 0, 0);
  const bg = paintN(loftUV(EBODY, 36, 28), (c, x, y, z, nx, ny, nz) => { const n = fbm(x * 30, y * 30, z * 30, 3); c.copy(md).lerp(dk, clamp(0.5 - ny * 0.6 + (n - 0.5))); if (z > 0.15 && ny > -0.2) c.lerp(kind === 'haast' ? C_PALE : C_GOLD, clamp((z - 0.15) * 12) * clamp(ny + 0.6)); });
  mk(bg, plumM, o.body);
  // Kopf
  o.neck = grp(o.body, 0, 0.065, 0.24); o.head = grp(o.neck, 0, 0.02, 0.03);
  const hg = paintN(loftUV(EHEAD, 28, 24), (c, x, y, z, nx, ny, nz) => { const n = fbm(x * 40, y * 40, z * 40, 3); c.copy(kind === 'haast' ? C_PALE : C_GOLD).lerp(md, clamp(0.4 - ny * 0.8 + z * 8 + (n - 0.5) * 0.6)); if (z > 0.035) c.lerp(dk, clamp((z - 0.035) * 30)); });
  mk(hg, plumM, o.head);
  const bcol = (c, u) => c.set(0xe8b820).lerp(new THREE.Color(0x4a4a52), clamp((u - 0.22) * 5)).lerp(new THREE.Color(0x15151a), clamp((u - 0.6) * 3));
  mk(sweep([V(0, 0.0, 0.045), V(0, 0.003, 0.07), V(0, -0.002, 0.095), V(0, -0.017, 0.112), V(0, -0.036, 0.115), V(0, -0.05, 0.106)], u => [0.024 * Math.pow(1 - u, 0.7) + 0.0015, 0.024 * Math.pow(1 - u, 0.9) + 0.0015], 24, 14, V(1, 0, 0), bcol), beakM, o.head);
  o.jaw = grp(o.head, 0, -0.016, 0.05); mk(sweep([V(0, 0, -0.004), V(0, -0.002, 0.025), V(0, -0.006, 0.05)], u => [0.017 * (1 - u) + 0.002, 0.009 * (1 - u) + 0.0015], 14, 12, V(1, 0, 0), (c, u) => bcol(c, u * 0.7)), beakM, o.jaw);
  mk(new THREE.SphereGeometry(1, 12, 8), mouthM2, o.head).scale.set(0.014, 0.004, 0.03); o.head.children[o.head.children.length - 1].position.set(0, -0.017, 0.075);
  for (const sx of [-1, 1]) { const e = grp(o.head, sx * 0.03, 0.012, 0.03); e.rotation.y = sx * 0.55; mk(new THREE.SphereGeometry(0.0125, 16, 12), eyeM, e, false); const p = mk(new THREE.SphereGeometry(0.0072, 12, 8), pupilM, e, false); p.position.z = 0.0072; const gl = mk(new THREE.SphereGeometry(0.0022, 8, 6), glintM, e, false); gl.position.set(0.003 * sx, 0.004, 0.0115);
    const brow = mk(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: dk, roughness: 0.9 }), o.head); brow.scale.set(0.012, 0.007, 0.026); brow.position.set(sx * 0.031, 0.024, 0.032); brow.rotation.set(0.25, sx * 0.4, sx * 0.3);
    const lid = mk(new THREE.SphereGeometry(0.0132, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: md, roughness: 0.9 }), e, false); lid.rotation.x = -1.6; (o.lids = o.lids || []).push(lid); }
  // Flügel: Schulter → Ellbogen → Handgelenk, Federn hängen an den Knochen
  for (const sx of [1, -1]) { const mir = grp(o.body); mir.scale.x = sx; const w = { sh: grp(mir, 0.065, 0.045, 0.09), fe: [] }; w.sh.rotation.order = 'YZX';
    const bone = (L, ch, th) => sweep([V(0, 0, 0), V(L * 0.5, 0.003, 0), V(L, 0, 0)], u => [ch * (1 - 0.25 * u), th], 10, 12, V(0, 0, 1));
    const cg = (L, ch, th) => { const g = bone(L, ch, th); g.translate(0, 0, -ch * 0.35); return paintN(g, (c, x, y, z, nx, ny) => c.copy(md).lerp(dk, clamp(0.4 - ny * 0.5))); };
    const lm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: plumeTex, side: THREE.DoubleSide });
    mk(cg(0.17, 0.07, 0.028), lm, w.sh); w.el = grp(w.sh, 0.16, 0, 0); mk(cg(0.21, 0.06, 0.022), lm, w.el); w.wr = grp(w.el, 0.2, 0, 0); mk(cg(0.14, 0.045, 0.017), lm, w.wr);
    const add = (par, x, y, L, Wd, m, a0, g = FG, kind2 = 's') => { const f = mk(g, m, par); f.position.set(x, y, 0); f.scale.set(Wd, 1, L); f.userData = { a0, kind2 }; w.fe.push(f); return f; };
    for (let i = 0; i < 10; i++) { const t = i / 9; add(w.wr, 0.02 + t * 0.11, -0.002 - 0.0012 * i, lerp(0.3, 0.37, Math.sin(t * 2.4)), lerp(0.07, 0.055, t), primM, lerp(0.15, 1.3, t), t > 0.35 ? FGS : FG, 'p'); }
    for (let i = 0; i < 12; i++) { const t = i / 11; add(w.el, 0.01 + t * 0.19, -0.004 + 0.0008 * i, 0.27, 0.075, secM, lerp(0.02, 0.1, t)); }
    for (let i = 0; i < 5; i++) { const t = i / 4; add(w.sh, 0.03 + t * 0.13, -0.004, lerp(0.2, 0.25, t), 0.08, secM, -0.05); }
    for (let i = 0; i < 12; i++) { const t = i / 11; add(t < 0.7 ? w.el : w.wr, t < 0.7 ? 0.02 + t / 0.7 * 0.18 : 0.02 + (t - 0.7) / 0.3 * 0.1, 0.008, 0.13, 0.07, covM, lerp(0.05, 0.5, clamp((t - 0.6) / 0.4)), FG, 'c'); }
    for (let i = 0; i < 6; i++) { const t = i / 5; add(w.sh, 0.03 + t * 0.13, 0.01, 0.12, 0.08, cov2M, 0.0, FG, 'c'); }
    o.w.push(w); }
  // Schwanz
  o.tail = grp(o.body, 0, 0.01, -0.25); o.tailF = [];
  for (let i = 0; i < 12; i++) { const f = mk(FG, tailM, o.tail); f.position.set((i / 11 - 0.5) * 0.04, 0.002 * Math.abs(i - 5.5), 0); f.scale.set(0.075, 1, 0.31); f.userData.t = i / 11 - 0.5; o.tailF.push(f); }
  // Beine
  for (const sx of [-1, 1]) { const L = { hip: grp(o.body, sx * 0.055, -0.06, 0.03) };
    mk(paintN(loftUV([[0.02, 0, 0.001, 0.001, 0.001], [0.0, 0, 0.04, 0.045, 0.04], [-0.06, 0, 0.042, 0.045, 0.04], [-0.12, 0, 0.026, 0.028, 0.026], [-0.14, 0, 0.018, 0.018, 0.018]], 16, 14).rotateX(Math.PI / 2), (c, x, y) => c.copy(md).lerp(dk, clamp(-y * 4))), plumM, L.hip);
    L.knee = grp(L.hip, 0, -0.12, 0); mk(sweep([V(0, 0, 0), V(0, -0.05, 0), V(0, -0.1, 0.005)], u => [0.016, 0.017], 10, 12, V(1, 0, 0)), o.toeM, L.knee);
    mk(sweep([V(0, 0.01, 0), V(0, -0.025, 0), V(0, -0.05, 0)], u => [0.026 * (1 - u * 0.3), 0.027 * (1 - u * 0.3)], 8, 12, V(1, 0, 0), (c, u) => c.copy(md).lerp(dk, u)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: plumeTex }), L.knee);
    L.foot = grp(L.knee, 0, -0.1, 0.005); mk(padG, o.toeM, L.foot).scale.set(0.02, 0.012, 0.022); L.toes = [];
    for (const [ay, len] of [[-0.45, 1], [0, 1.15], [0.45, 0.95], [Math.PI, 0.85]]) { const t0 = grp(L.foot, 0, 0, 0); t0.rotation.y = ay; const s1 = grp(t0, 0, 0, 0.008); mk(toeGeo, o.toeM, s1).scale.set(1, 1, len); const s2 = grp(s1, 0, 0, 0.034 * len); mk(toeGeo, o.toeM, s2).scale.set(0.9, 0.9, 0.8 * len);
      const tl = grp(s2, 0, 0.002, 0.028 * len); const tm = mk(TALON, talonM, tl); tm.morphTargetInfluences = [0]; L.toes.push({ t0, s1, s2, tl, tm, back: ay === Math.PI }); }
    o.feet.push(L); }
  o.root.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  return o; }
// pose: flap (Phase in Schlägen), amp, spread 0=angelegt..1=ausgebreitet, legs 0=angezogen..1=gestreckt, grip 0..1, claw 0..1
function poseBird(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; const s = p.s || 1; o.root.position.copy(p.pos || V(0, 0, 0)); o.root.rotation.set(0, p.yaw || 0, 0); o.root.scale.setScalar(s);
  o.body.rotation.set(-(p.pitch || 0), 0, p.roll || 0, 'YXZ'); o.body.position.y = p.bodyY !== undefined ? p.bodyY : 0.3;
  const sp = p.spread !== undefined ? p.spread : 1, fold = 1 - sp; const ph = (p.flap || 0) * Math.PI * 2, amp = p.amp !== undefined ? p.amp : 0; const fl = Math.sin(ph) * amp, up = Math.max(0, Math.cos(ph)) * amp;
  for (const w of o.w) { w.sh.rotation.set(lerp(-0.12, window.FTW || 0, fold) + (p.twist || 0), lerp(0.18 + (p.sweep || 0), 1.45, fold), lerp(fl + (p.dihedral !== undefined ? p.dihedral : 0.12), window.FZ !== undefined ? window.FZ : -0.2, fold));
    w.el.rotation.set(0, lerp(-0.1 - 0.25 * up, -2.85, fold), 0); w.wr.rotation.set(0, lerp(0.12 + 0.35 * up, 2.75, fold), lerp(-0.25 * up - 0.06 * fl, 0.0, fold)); w.el.position.y = 0.014 * fold; w.wr.position.y = 0.012 * fold;
    for (const f of w.fe) { const a = f.userData.a0 * (f.userData.kind2 === 'p' ? lerp(1, 0.6, 0.5 * up) : 1); const fa = f.parent === w.el ? 1.45 : -1.45; f.rotation.set(0.06 * (f.userData.kind2 === 'c' ? 0.5 : 1), lerp(-a, fa, fold), 0); } }
  const ts = p.tailSpread !== undefined ? p.tailSpread : 0.5; o.tail.rotation.set(p.tailUp || 0.05, 0, p.tailTwist || 0); for (const f of o.tailF) f.rotation.y = f.userData.t * lerp(0.15, 1.6, ts);
  o.neck.rotation.set(-(p.neck || 0), p.headY || 0, 0); o.head.rotation.set(-(p.head || 0), 0, p.headR || 0); o.jaw.rotation.x = 0.5 * (p.jaw || 0); for (const l of o.lids) l.rotation.x = -1.6 + 1.5 * (p.blink || 0);
  const lg = p.legs !== undefined ? p.legs : 1, gr = p.grip || 0, cl = p.claw || 0;
  o.toeM.bumpScale = lerp(1.2, 6, p.scaly || 0); o.toeM.roughness = lerp(0.6, 1, p.scaly || 0); o.toeM.color.set(o.kind === 'haast' ? 0xd8b030 : 0xf0c020).lerp(new THREE.Color(0xa08850), 0.5 * (p.scaly || 0));
  o.feet.forEach((L, li) => { const reach = p.reach || 0; L.hip.rotation.set(lerp(-1.25, 0.5, lg) + reach * 0.35 + (p.pitch || 0) * lg, 0, 0); L.knee.rotation.set(lerp(-1.2, -0.6, lg) - reach * 0.5, 0, 0); L.foot.rotation.set(lerp(1.0, 0.1, lg) + reach * 0.3 + (p.footP || 0), 0, 0);
    for (const t of L.toes) { const c = gr * (t.back ? 1.2 : 1); t.t0.rotation.x = t.back ? -0.1 - 0.6 * c : 0.1 + 0.5 * c; t.s1.rotation.x = 0.45 * c; t.s2.rotation.x = 0.6 * c; t.tl.rotation.x = 0.2 * c - 0.3 * cl * (1 - c); t.tm.morphTargetInfluences[0] = cl; t.tl.scale.setScalar(lerp(1, 1.35, cl)); } });
}
const birdPart = (o, part, li = 0) => { o.root.updateMatrixWorld(true); const t = part === 'foot' ? o.feet[li].foot : part === 'head' ? o.head : part === 'tail' ? o.tail : o.body; return t.getWorldPosition(V(0, 0, 0)); };
const birdFeet = o => birdPart(o, 'foot', 0).add(birdPart(o, 'foot', 1)).multiplyScalar(0.5);
const birdTip = (o, i) => { o.root.updateMatrixWorld(true); return o.w[i].wr.localToWorld(V(0.32, 0, -0.12)); };

// ---------- Elefant ----------
const ELB = [[-1.8, 2.1, 0.001, 0.001, 0.001], [-1.72, 2.15, 0.5, 0.6, 0.7], [-1.35, 2.2, 0.88, 0.85, 1.05], [-0.6, 2.25, 1.02, 0.9, 1.2], [0.2, 2.3, 1.05, 0.95, 1.2], [0.9, 2.4, 1.0, 1.0, 1.15], [1.35, 2.48, 0.85, 0.92, 1.0], [1.65, 2.55, 0.55, 0.65, 0.7], [1.85, 2.6, 0.001, 0.001, 0.001]];
const EHD = [[-0.5, 0, 0.001, 0.001, 0.001], [-0.42, 0, 0.45, 0.5, 0.5], [-0.15, 0.05, 0.55, 0.65, 0.55], [0.15, 0.05, 0.5, 0.6, 0.5], [0.4, -0.08, 0.38, 0.45, 0.42], [0.55, -0.25, 0.26, 0.26, 0.3], [0.6, -0.35, 0.001, 0.001, 0.001]];
const elSkinM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 4 });
const ivoryM = new THREE.MeshStandardMaterial({ color: 0xf0e6cc, roughness: 0.4 }), nailM = new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: 0.6 });
const elCol = (c, x, y, z, ny) => { const n = fbm(x * 1.5 + 3, y * 1.5, z * 1.5, 3); c.set(0x8c8278).lerp(new THREE.Color(0x6e665e), clamp(n * 1.2 - 0.2)).lerp(new THREE.Color(0x9a7a5c), clamp(-ny * 0.8 + 0.1) * 0.6); };
const EGEO = (() => { const body = paintN(loftUV(ELB, 40, 30), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny)); const head = paintN(loftUV(EHD, 26, 24), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny));
  const legU = paintN(sweep([V(0, 0.15, 0), V(0, -0.4, 0), V(0, -0.9, 0)], u => [lerp(0.5, 0.36, u), lerp(0.55, 0.38, u)], 10, 16, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny));
  const legL = paintN(sweep([V(0, 0.05, 0), V(0, -0.45, 0), V(0, -0.82, 0), V(0, -0.88, 0)], u => [lerp(0.36, 0.4, u), lerp(0.38, 0.41, u)], 10, 16, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x, y - 0.9, z, ny));
  const ear = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.3); s.bezierCurveTo(0.6, 0.7, 1.3, 0.5, 1.25, -0.1); s.bezierCurveTo(1.2, -0.7, 0.6, -1.15, 0.2, -1.2); s.bezierCurveTo(0.05, -0.8, 0.05, -0.3, 0, 0.3); const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 2, curveSegments: 18 }); g.translate(0, 0, -0.03); return paintN(g, (c, x, y, z, nx, ny) => elCol(c, x, y, z, 0.2)); })();
  return { body, head, legU, legL, ear }; })();
function makeEle(sc = 1) { const o = { root: new THREE.Group(), legs: [] }; scene.add(o.root); o.s0 = sc;
  mk(EGEO.body, elSkinM, o.root);
  o.head = grp(o.root, 0, 2.6, 1.85); o.head.scale.setScalar(1.25); mk(EGEO.head, elSkinM, o.head);
  o.trunk = []; let par = grp(o.head, 0, -0.32, 0.5); o.trunk0 = par; const n = 10;
  for (let i = 0; i < n; i++) { const r0 = lerp(0.26, 0.08, i / n), r1 = lerp(0.26, 0.08, (i + 1) / n); const seg = mk(paintN(sweep([V(0, 0.02, 0), V(0, -0.11, 0), V(0, -0.24, 0)], u => [lerp(r0, r1, u), lerp(r0, r1, u) * 0.95], 6, 14, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x + i, y, z, 0)), elSkinM, par); o.trunk.push(par); par = grp(par, 0, -0.22, 0); }
  o.trunkTip = par;
  for (const sx of [-1, 1]) { const tk = mk(sweep([V(0, 0, 0), V(0, -0.35, 0.15), V(0, -0.55, 0.45), V(sx * -0.05, -0.5, 0.8)], u => [0.085 * (1 - u * 0.75), 0.085 * (1 - u * 0.75)], 16, 10, V(1, 0, 0)), ivoryM, o.head); tk.position.set(sx * 0.28, -0.3, 0.32);
    const ea = grp(o.head, sx * 0.5, 0.15, -0.1); const em = mk(EGEO.ear, elSkinM, ea); em.rotation.y = Math.PI / 2; (o.ears = o.ears || []).push(ea);
    const e = mk(new THREE.SphereGeometry(0.05, 10, 8), pupilM, o.head, false); e.position.set(sx * 0.44, 0.08, 0.18); }
  for (const [x, z] of [[-0.55, 1.05], [0.55, 1.05], [-0.55, -1.05], [0.55, -1.05]]) { const L = { u: grp(o.root, x, 1.75, z) }; mk(EGEO.legU, elSkinM, L.u); L.l = grp(L.u, 0, -0.88, 0); mk(EGEO.legL, elSkinM, L.l);
    for (let k = -1; k <= 1; k++) { const nl = mk(padG, nailM, L.l, false); nl.scale.set(0.08, 0.06, 0.05); nl.position.set(k * 0.14, -0.82, 0.29 - Math.abs(k) * 0.05); } o.legs.push(L); }
  o.tail = grp(o.root, 0, 2.3, -1.72); mk(sweep([V(0, 0, 0), V(0, -0.5, -0.12), V(0, -1.1, -0.05)], u => [0.05 * (1 - u * 0.5), 0.05 * (1 - u * 0.5)], 10, 8), elSkinM, o.tail); const tuft = mk(padG, new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 1 }), o.tail); tuft.scale.set(0.06, 0.16, 0.06); tuft.position.set(0, -1.18, -0.05);
  o.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
// pose: walk (Phase), stride, trunk (Krümmung), trunkSw, ear (Wedeln), swingX/Z (Pendel um Rücken), pivot (Pendelpunkt)
function poseEle(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; const s = (p.s || 1) * o.s0; o.root.scale.setScalar(s); o.root.position.copy(p.pos || V(0, 0, 0)); o.root.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0, 'YXZ');
  const ph = (p.walk || 0) * Math.PI * 2, st = p.stride !== undefined ? p.stride : 0; const offs = [0, 0.5, 0.75, 0.25]; const dang = p.dangle || 0;
  o.legs.forEach((L, i) => { const a = ph + offs[i] * Math.PI * 2; L.u.rotation.x = Math.sin(a) * 0.32 * st + dang * (i < 2 ? 0.35 : -0.35) * Math.sin(GT * 2 + i); L.l.rotation.x = Math.max(0, -Math.cos(a)) * 0.5 * st + dang * 0.3; });
  if (st > 0) o.root.position.y += Math.abs(Math.sin(ph * 2)) * 0.04 * s;
  const tc = p.trunk !== undefined ? p.trunk : 0.15, tsw = p.trunkSw || 0; o.trunk.forEach((g, i) => { if (i === 0) { g.rotation.set(-0.15 + (p.trunkUp || 0), 0, 0); return; } g.rotation.set(-tc * (0.1 + i * 0.03) - (p.trunkUp || 0) * 0.25, 0, tsw * 0.08 * Math.sin(GT * 1.5 - i * 0.5)); });
  o.head.rotation.set(-(p.head || 0), p.headY || 0, 0); o.ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * (0.45 + (p.ear || 0) * (0.5 + 0.5 * Math.sin(GT * 3 + i))); });
  o.tail.rotation.set(0.2, 0, 0.3 * Math.sin(GT * 2)); }
const eleBack = o => { o.root.updateMatrixWorld(true); return o.root.localToWorld(V(0, 3.25, 0.2)); };

// ---------- Küken ----------
const downTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 5000; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.6)' : 'rgba(120,120,120,0.4)'; g.lineWidth = 1.5; const x = r() * w, y = r() * h, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); } }, 3);
function makeChick() { const o = { root: new THREE.Group() }; scene.add(o.root); const m = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 1, map: downTex, bumpMap: downTex, bumpScale: 3 });
  o.body = grp(o.root, 0, 0.28, 0); mk(new THREE.SphereGeometry(0.28, 24, 18), m, o.body).scale.set(1, 1.05, 1.1); o.belly = o.body.children[0];
  o.neck = grp(o.body, 0, 0.22, 0.08); o.head = grp(o.neck, 0, 0.12, 0.04); mk(new THREE.SphereGeometry(0.15, 20, 16), m, o.head);
  const bm = new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.4 }); o.up = mk(sweep([V(0, 0, 0.1), V(0, 0.005, 0.17), V(0, -0.02, 0.22), V(0, -0.045, 0.225)], u => [0.05 * (1 - u) + 0.004, 0.04 * (1 - u) + 0.004], 12, 10), bm, o.head);
  o.jaw = grp(o.head, 0, -0.03, 0.1); mk(sweep([V(0, 0, 0), V(0, -0.01, 0.06), V(0, -0.012, 0.1)], u => [0.04 * (1 - u) + 0.004, 0.015 * (1 - u) + 0.003], 10, 10), new THREE.MeshStandardMaterial({ color: 0xe8c030, roughness: 0.5 }), o.jaw);
  const gape = mk(new THREE.SphereGeometry(1, 12, 8), mouthM2, o.head, false); gape.scale.set(0.035, 0.012, 0.06); gape.position.set(0, -0.025, 0.15); o.gape = gape;
  for (const sx of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.03, 12, 10), pupilM, o.head, false); e.position.set(sx * 0.1, 0.03, 0.09); const gl = mk(new THREE.SphereGeometry(0.008, 6, 6), glintM, e, false); gl.position.set(0.008, 0.01, 0.024);
    const wg = grp(o.body, sx * 0.25, 0.05, 0); mk(new THREE.SphereGeometry(1, 10, 8), m, wg).scale.set(0.05, 0.14, 0.11); wg.children[0].position.y = -0.08; (o.wings = o.wings || []).push(wg); }
  for (const sx of [-1, 1]) { const f = mk(new THREE.CylinderGeometry(0.025, 0.03, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0xe8c030, roughness: 0.6 }), o.root); f.position.set(sx * 0.1, 0.05, 0.05); }
  o.root.traverse(x => { if (x.isMesh) x.castShadow = true; }); return o; }
function poseChick(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; o.root.position.copy(p.pos || V(0, 0, 0)); o.root.rotation.set(0, p.yaw || 0, 0); o.root.scale.setScalar(p.s || 1);
  const b = p.beg || 0, t = GT * 7 + (p.ph || 0); o.neck.rotation.x = -0.6 * b - 0.1 * b * Math.sin(t); o.head.rotation.x = -0.5 * b; o.jaw.rotation.x = (0.15 + 0.55 * b * (0.6 + 0.4 * Math.sin(t * 1.3))) * (p.open !== undefined ? p.open : 1); o.gape.visible = o.jaw.rotation.x > 0.1;
  o.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.2 + 0.6 * b * (0.5 + 0.5 * Math.sin(t * 2))) * (i ? 1 : -1); }); o.body.position.y = 0.28 + Math.abs(Math.sin(t)) * 0.04 * b + (p.hop || 0); o.belly.scale.set(1 + 0.25 * (p.fat || 0), 1.05 + 0.1 * (p.fat || 0), 1.1 + 0.2 * (p.fat || 0)); }

// ---------- Hase, Moa, Schiff ----------
function makeHare() { const o = { root: new THREE.Group() }; scene.add(o.root); const m = new THREE.MeshStandardMaterial({ color: 0x9a7a58, roughness: 1, map: downTex });
  mk(new THREE.SphereGeometry(0.12, 16, 12), m, o.root).scale.set(1, 0.9, 1.4); o.root.children[0].position.set(0, 0.12, 0); const h = mk(new THREE.SphereGeometry(0.065, 14, 10), m, o.root); h.position.set(0, 0.2, 0.14); h.scale.set(1, 1, 1.25);
  for (const sx of [-1, 1]) { const e = mk(new THREE.SphereGeometry(1, 10, 8), m, o.root); e.scale.set(0.018, 0.1, 0.035); e.position.set(sx * 0.03, 0.3, 0.11); e.rotation.set(-0.3, 0, sx * 0.15); const ey = mk(new THREE.SphereGeometry(0.012, 8, 6), pupilM, o.root); ey.position.set(sx * 0.048, 0.215, 0.17); }
  const tl = mk(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf4f0e8 }), o.root); tl.position.set(0, 0.15, -0.16); o.root.traverse(x => { if (x.isMesh) x.castShadow = true; }); return o; }
function makeMoa() { const o = { root: new THREE.Group() }; scene.add(o.root); const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: plumeTex, bumpMap: plumeTex, bumpScale: 3 });
  const bg = paintN(loftUV([[-0.7, 0, 0.001, 0.001, 0.001], [-0.6, 0.02, 0.3, 0.3, 0.32], [-0.3, 0.02, 0.48, 0.42, 0.5], [0.1, 0.05, 0.5, 0.45, 0.52], [0.45, 0.12, 0.36, 0.38, 0.4], [0.62, 0.2, 0.001, 0.001, 0.001]], 30, 24), (c, x, y, z, nx, ny) => c.set(0x6a4a2a).lerp(new THREE.Color(0x3a2816), clamp(0.4 - ny * 0.6 + fbm(x * 5, y * 5, z * 5) - 0.5)));
  o.body = grp(o.root, 0, 1.45, 0); mk(bg, m, o.body);
  o.neck = grp(o.body, 0, 0.25, 0.5); mk(paintN(sweep([V(0, 0, 0), V(0, 0.5, 0.2), V(0, 1.0, 0.25), V(0, 1.3, 0.35)], u => [lerp(0.2, 0.08, u), lerp(0.22, 0.09, u)], 16, 12), (c, x, y) => c.set(0x5a3e22)), m, o.neck);
  o.head = grp(o.neck, 0, 1.32, 0.38); mk(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 1 }), o.head).scale.set(1, 0.9, 1.3); mk(sweep([V(0, -0.02, 0.1), V(0, -0.04, 0.22), V(0, -0.07, 0.28)], u => [0.045 * (1 - u) + 0.005, 0.04 * (1 - u) + 0.005], 10, 8), new THREE.MeshStandardMaterial({ color: 0xc8b48a, roughness: 0.5 }), o.head);
  for (const sx of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.02, 8, 6), pupilM, o.head); e.position.set(sx * 0.08, 0.03, 0.08); }
  o.legs = []; for (const sx of [-1, 1]) { const L = { u: grp(o.root, sx * 0.25, 1.4, 0.05) }; mk(sweep([V(0, 0, 0), V(0, -0.35, 0.05), V(0, -0.7, 0)], u => [lerp(0.17, 0.09, u), lerp(0.19, 0.1, u)], 10, 10), m, L.u); L.l = grp(L.u, 0, -0.7, 0); mk(sweep([V(0, 0, 0), V(0, -0.35, -0.05), V(0, -0.68, 0)], u => [0.055, 0.06], 8, 10), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.7, bumpMap: scaleTex, bumpScale: 2 }), L.l);
    for (const a of [-0.5, 0, 0.5]) { const t = mk(sweep([V(0, 0, 0), V(0, -0.02, 0.12), V(0, -0.02, 0.22)], u => [0.03 * (1 - 0.5 * u), 0.025], 6, 8), L.l.children[0].material, L.l); t.position.y = -0.68; t.rotation.y = a; } o.legs.push(L); }
  o.root.traverse(x => { if (x.isMesh) x.castShadow = true; }); return o; }
function poseMoa(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; o.root.position.copy(p.pos); o.root.rotation.set(0, p.yaw || 0, 0); o.root.scale.setScalar(p.s || 1); const ph = (p.walk || 0) * Math.PI * 2, st = p.stride || 0;
  o.legs.forEach((L, i) => { const a = ph + i * Math.PI; L.u.rotation.x = Math.sin(a) * 0.5 * st - 0.15; L.l.rotation.x = Math.max(0, -Math.cos(a)) * 0.7 * st + 0.15; }); o.body.position.y = 1.45 + Math.abs(Math.sin(ph)) * 0.06 * st - (p.duck || 0) * 0.25; o.body.rotation.x = 0.1 + (p.duck || 0) * 0.3;
  o.neck.rotation.x = -0.15 + (p.neck || 0); o.head.rotation.x = 0.2; }
function makeShip() { const o = { root: new THREE.Group() }; scene.add(o.root); o.root.scale.setScalar(3); const wood = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.85, bumpMap: wrinkTex, bumpScale: 1 });
  const hull = loft([[-3.2, 0.9, 0.001, 0.001, 0.001], [-2.9, 0.6, 0.9, 0.4, 1.1], [-1.5, 0.5, 1.4, 0.45, 1.3], [0.5, 0.5, 1.45, 0.45, 1.3], [2.2, 0.6, 1.0, 0.4, 1.0], [3.4, 1.1, 0.2, 0.3, 0.3], [3.7, 1.5, 0.001, 0.001, 0.001]], 30, 20); const hm = mk(hull, wood, o.root); hm.position.y = 0.1;
  const deck = mk(new THREE.BoxGeometry(2.4, 0.08, 5.6), new THREE.MeshStandardMaterial({ color: 0xa07a50, roughness: 0.9 }), o.root); deck.position.y = 0.95;
  const mast = mk(new THREE.CylinderGeometry(0.08, 0.1, 7, 8), wood, o.root); mast.position.set(0, 4.3, 0.6);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 6.5); s.quadraticCurveTo(2.5, 3, 4.5, -0.5); s.lineTo(0, 0); const sail = mk(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: 0.9, side: THREE.DoubleSide }), o.root); sail.rotation.y = -Math.PI / 2; sail.position.set(0.1, 1.6, -1.6);
  const yard = mk(new THREE.CylinderGeometry(0.05, 0.05, 8.2, 6), wood, o.root); yard.position.set(0.1, 5.0, 0.6); yard.rotation.x = 0.95;
  return o; }
