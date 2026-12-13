// ---------- Therizinosaurus: Körper wächst (Hals, Bauch), Arme mit Sichelkrallen, Schnabel ----------
const TH_SMALL = [[-4.6, -0.5, 0.03, 0.04], [-3.6, -0.35, 0.1, 0.13], [-2.5, -0.15, 0.2, 0.26], [-1.4, 0.0, 0.32, 0.42], [-0.4, 0.08, 0.42, 0.55], [0.5, 0.1, 0.45, 0.58], [1.3, 0.2, 0.4, 0.5], [1.9, 0.45, 0.36, 0.42], [2.3, 0.8, 0.27, 0.29], [2.55, 1.15, 0.22, 0.23], [2.75, 1.4, 0.19, 0.2], [2.9, 1.55, 0.17, 0.18]];
const TH_FULL = [[-4.2, -0.75, 0.03, 0.04], [-3.3, -0.55, 0.1, 0.14], [-2.3, -0.3, 0.2, 0.28], [-1.3, -0.05, 0.36, 0.5], [-0.4, 0.05, 0.64, 0.84], [0.5, 0.12, 0.8, 1.0], [1.3, 0.4, 0.62, 0.78], [1.85, 0.9, 0.46, 0.55], [2.2, 1.55, 0.32, 0.34], [2.45, 2.3, 0.25, 0.26], [2.65, 3.0, 0.2, 0.21], [2.8, 3.5, 0.17, 0.18]];
const theri = makeDino({ col: 0x6e5a44, col2: 0xd6c6a6, col3: 0x4a3826, stripe: 2.6, bump: 1.2, keys: TH_FULL.map(k => k.slice()),
  head: { L: 0.72, W: 0.23, H: 0.33, sn: 0.2, jw: 0.4, pitch: 0.8, teeth: 7 }, leg: { l1: 1.25, l2: 1.15, l3: 0.55, foot: 0.17, r: 0.37 }, hipW: 0.52, arm: null });
// gebogene, seitlich abgeflachte Kralle: Länge 1 nach unten (-y), krümmt sich nach vorn (+z)
const clawGeo = (() => { const R = 18, SD = 8, pos = [], idx = []; const A = 1.15, rad = 1 / A;
  for (let i = 0; i < R; i++) { const u = i / (R - 1), a = u * A; const c = V(0, -rad * Math.sin(a), rad * (1 - Math.cos(a))); const t = V(0, -Math.cos(a), Math.sin(a)), n = V(0, Math.sin(a), Math.cos(a)); const r = 0.085 * Math.pow(1 - u, 0.85) + 0.003;
    for (let j = 0; j < SD; j++) { const b = j / SD * Math.PI * 2; const q = c.clone().addScaledVector(V(1, 0, 0), Math.cos(b) * r * 0.5).addScaledVector(n, Math.sin(b) * r); pos.push(q.x, q.y, q.z); } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
const thClawM = M(0x3a3028, { roughness: 0.28, metalness: 0.05 }), thBeakM = M(0x3a332c, { roughness: 0.35 }), thFeatherM = M(0x6a5640, { roughness: 0.9, side: THREE.DoubleSide });
{ const o = theri, mat = o.mat;
  const cap = (r, l, parent, y0 = 0) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 4, 10), mat); m.geometry.translate(0, -l / 2, 0); paintGeo(m.geometry, o.d, 0.2); m.castShadow = true; m.position.y = y0; parent.add(m); return m; };
  const limb = (r0, r1, l, parent) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, l, 12, 3), mat); m.geometry.translate(0, -l / 2, 0); paintGeo(m.geometry, o.d, 0.25); m.castShadow = true; parent.add(m); return m; };
  const joint = (r, parent, y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.geometry = new THREE.SphereGeometry(r, 14, 10); paintGeo(m.geometry, o.d, 0.25); m.position.y = y; m.castShadow = true; parent.add(m); return m; };
  const featherG = (() => { const g = new THREE.PlaneGeometry(0.13, 1, 1, 4); g.translate(0, -0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = -p.getY(i); p.setX(i, p.getX(i) * (1 - 0.6 * y)); p.setZ(i, -0.08 * y * y); } g.computeVertexNormals(); return g; })();
  o.tArms = [-1, 1].map(s => { const sh = new THREE.Group(); o.torso.add(sh); joint(0.22, sh, 0); limb(0.2, 0.13, 1.0, sh); const el = new THREE.Group(); el.position.y = -1.0; sh.add(el); joint(0.14, el, 0); limb(0.13, 0.085, 0.9, el);
    // Federsaum an Ober- und Unterarm (hängt nach hinten)
    for (let k = 0; k < 8; k++) { const f = new THREE.Mesh(featherG, thFeatherM); const L = 0.62 - k * 0.04; f.scale.set(1, L, 1); f.position.set(0, -0.08 - k * 0.1, -0.08); f.rotation.set(0.35 + k * 0.03, 0, 0); f.castShadow = true; el.add(f); }
    for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(featherG, thFeatherM); f.scale.set(1.1, 0.45, 1); f.position.set(0, -0.2 - k * 0.14, -0.12); f.rotation.set(0.25, 0, 0); f.castShadow = true; sh.add(f); }
    const wr = new THREE.Group(); wr.position.y = -0.9; el.add(wr); joint(0.095, wr, 0); const claws = [];
    for (let f = 0; f < 3; f++) { const fg = new THREE.Group(); fg.position.set((f - 1) * 0.065 * s, -0.04, 0.03); fg.rotation.z = (f - 1) * 0.14 * s; wr.add(fg); limb(0.05, 0.04, 0.2, fg);
      const c = new THREE.Mesh(clawGeo, thClawM); c.position.y = -0.2; c.castShadow = true; fg.add(c); claws.push({ m: c, L: [0.62, 0.72, 0.55][f] }); }
    return { sh, el, wr, claws, s }; });
  // Schnabel (oben + unten)
  const bg = new THREE.ConeGeometry(0.06, 0.24, 10); bg.rotateX(Math.PI / 2); bg.translate(0, 0, 0.12);
  o.beakU = new THREE.Mesh(bg, thBeakM); o.beakU.scale.set(1.15, 0.8, 1); o.beakU.position.set(0, 0.025, o.d.head.L * 0.8); o.headG.add(o.beakU);
  o.beakL = new THREE.Mesh(bg, thBeakM); o.beakL.scale.set(1, 0.6, 0.85); o.beakL.position.set(0, -0.035, o.d.head.L * 0.78); o.jaw.add(o.beakL);
  o.teeth = []; o.headG.traverse(m => { if (m.isMesh && m.material === dtoothM) o.teeth.push(m); }); o.teeth.forEach(t => t.userData.s0 = t.scale.clone());
  o.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); }
const lerpA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// Pose: neck/belly/claw/beak 0..1 (Wachstum), arms: { up, spread, swipe, elbow } 0..1
function poseTheri(o, opt = {}) { const { neck = 1, belly = 1, claw = 1, beak = 1, arms = {}, T = 0, vis = true } = opt; if (!vis) { poseDino(o, { vis: false }); return; }
  o.d.keys = TH_SMALL.map((k, i) => lerpA(k, TH_FULL[i], i >= 7 ? neck : belly));
  poseDino(o, Object.assign({ T }, opt)); o.body.scale.set(1 + 0.012 * Math.sin(T * 1.6), 1 + 0.018 * Math.sin(T * 1.6), 1); const nk = o.d.keys[o.d.keys.length - 1]; o.headG.position.set(0, nk[1], nk[0] - 0.1 * o.d.head.L);
  const k6 = o.d.keys[6], k7 = o.d.keys[7]; const sy = lerp(k6[1], k7[1], 0.5) - 0.05, sz = lerp(k6[0], k7[0], 0.4), sw = lerp(k6[2], k7[2], 0.5) * 0.9;
  const { up = 0, spread = 0, swipe = 0, elbow = 0 } = arms; const br = Math.sin(T * 1.3) * 0.04;
  o.tArms.forEach(A => { A.sh.position.set(A.s * sw, sy, sz); let px = lerp(-0.35, -2.5, up), pz = A.s * (0.12 + spread * 1.25), el = lerp(-0.75, -0.25, Math.max(up, spread * 0.9)) + elbow;
    if (swipe > 0) { const k = Math.sin(Math.PI * Math.min(1, swipe)); px = lerp(px, -1.6, k); pz = lerp(pz, A.s * 0.2, k); el = lerp(el, -0.1, k); }
    A.sh.rotation.set(px + br, 0, pz); A.el.rotation.set(el, 0, 0); A.wr.rotation.set(lerp(-0.3, 0.2, up), 0, 0);
    A.claws.forEach(c => { const L = 0.06 + c.L * claw; c.m.scale.set(L * 1.4, L, L); }); });
  const bk = Math.max(0.001, beak); o.beakU.scale.set(1.15 * bk, 0.8 * bk, bk); o.beakL.scale.set(bk, 0.6 * bk, 0.85 * bk); o.teeth.forEach(t => t.scale.copy(t.userData.s0).multiplyScalar(1 - 0.55 * beak)); }
const clawTip = (o, side = 1, f = 1) => { o.root.updateMatrixWorld(true); const A = o.tArms[side > 0 ? 1 : 0]; return A.claws[f].m.localToWorld(V(0, -0.85, 0.45)); };
const thHead = o => headW(o);
// ---------- Tarbosaurus = T-Rex-Modell der Basis ----------
// ---------- Tarbosaurus (gleicher Baukasten wie der Therizinosaurus): T-Rex-Silhouette ----------
const TB_KEYS = [[-6.9, -0.6, 0.04, 0.05], [-5.7, -0.38, 0.12, 0.16], [-4.4, -0.14, 0.23, 0.31], [-3.1, 0.06, 0.36, 0.48], [-1.8, 0.22, 0.52, 0.68], [-0.6, 0.32, 0.68, 0.88],
  [0.5, 0.28, 0.8, 1.06], [1.5, 0.22, 0.78, 1.02], [2.3, 0.38, 0.62, 0.78], [2.9, 0.78, 0.5, 0.58], [3.25, 1.12, 0.46, 0.52]];
{ const _p0 = paint, _r = new THREE.Color(0x7a3a2c); paint = function (c, sa, z, d) { _p0(c, sa, z, d); if (d.neckRed !== undefined && z > d.neckRed) c.lerp(_r, sm(d.neckRed, d.neckRed + 0.8, z) * sm(-0.5, 0.2, sa) * 0.85); }; }
const TB = makeDino({ col: 0x7a3a2c, col2: 0xddd0ae, col3: 0x4e2219, stripe: 1.7, bump: 2.2, keys: TB_KEYS,
  head: { L: 1.95, W: 0.56, H: 0.84, sn: 0.04, jw: 0.56, pitch: 0.32, teeth: 12 }, leg: { l1: 1.5, l2: 1.38, l3: 0.78, foot: 0.21, r: 0.52 }, hipW: 0.66,
  arm: { x: 0.5, y: -0.45, z: 2.2, r: 0.07, l1: 0.24, l2: 0.19, thumb: 0.5 } });
{ // Kopf rotbraun mit hellem Unterkiefer, Brauenwülste, dicke Oberschenkel-Muskeln
  const red = new THREE.Color(0x7a3a2c), dred = new THREE.Color(0x4e2219), c = new THREE.Color();
  TB.headG.traverse(m => { if (!m.isMesh || m.material !== TB.mat) return; const col = m.geometry.attributes.color, n = m.geometry.attributes.normal; if (!col) return; const lower = TB.jaw.children.includes(m) || m.parent === TB.jaw;
    for (let i = 0; i < col.count; i++) { c.setRGB(col.getX(i), col.getY(i), col.getZ(i)); const ny = n ? n.getY(i) : 0.5; if (c.r > c.g * 1.6 && c.b > c.g * 0.7) continue; // Mundinneres bleibt
      const k = lower ? clamp((ny + 0.2) / 0.8) * 0.7 : clamp((ny + 0.55) / 0.9); c.lerp(red.clone().lerp(dred, 0.5 + 0.5 * Math.sin(i * 0.37)), k * 0.85); col.setXYZ(i, c.r, c.g, c.b); } col.needsUpdate = true; });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), TB.mat); b.geometry = new THREE.SphereGeometry(1, 12, 8); paintGeo(b.geometry, TB.d, 0.9); b.scale.set(0.1, 0.06, 0.26); b.position.set(s * 0.36, 0.6, 0.36); b.rotation.y = s * 0.2; TB.headG.add(b);
    const col = b.geometry.attributes.color; for (let i = 0; i < col.count; i++) col.setXYZ(i, dred.r, dred.g, dred.b); }
  TB.legs.forEach(l => { const th = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), TB.mat); th.geometry = new THREE.SphereGeometry(1, 18, 12); paintGeo(th.geometry, TB.d, 0.5); th.scale.set(0.62, 1.02, 0.98); th.position.set(l.s * 0.1, -0.38, 0.14); th.castShadow = true; l.hip.add(th);
    const calf = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), TB.mat); calf.geometry = new THREE.SphereGeometry(1, 14, 10); paintGeo(calf.geometry, TB.d, 0.3); calf.scale.set(0.32, 0.6, 0.36); calf.position.set(0, -0.45, -0.1); calf.castShadow = true; l.kn.add(calf); });
  // Muskeln + Gesichtsstruktur (Low-Poly-Wülste)
  const KZ0 = TB.d.keys[0][0], KZ1 = TB.d.keys[TB.d.keys.length - 1][0], kAt = z => samp(TB.d.keys, clamp((z - KZ0) / (KZ1 - KZ0)));
  const blob = (parent, p, sc, rot = [0, 0, 0], shade = 1, det = 1) => { const g = new THREE.IcosahedronGeometry(1, det); let sa;
    if (parent === TB.torso) { const k = kAt(p[2]); sa = clamp((p[1] - k[1]) / k[3] + 0.3, -1, 1); } else if (parent === TB.jaw) sa = 0.3; else sa = clamp(p[1] / (headProfD(TB.d.head, true, clamp(p[2] / TB.d.head.L)).top + 1e-3), -1, 1);
    paint(CC, sa, p[2], TB.d); const c0 = CC.clone().multiplyScalar(shade); const n = g.attributes.position.count, cc = new Float32Array(n * 3); for (let i = 0; i < n; i++) cc.set([c0.r, c0.g, c0.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    const m = new THREE.Mesh(g, TB.mat); m.position.set(...p); m.scale.set(...sc); m.rotation.set(...rot); m.castShadow = true; parent.add(m); return m; };
  const H = TB.d.head, hp = t => headProfD(H, true, t);
  for (const s of [-1, 1]) {
    // Körper: Schulter, Brust, Hals-Stränge, Schwanzmuskel (Caudofemoralis), Rippen-Andeutung
    blob(TB.torso, [s * 0.42, 0.42, 1.95], [0.26, 0.36, 0.46], [0.3, 0, s * 0.3], 1, 2);
    blob(TB.torso, [s * 0.3, -0.05, 2.2], [0.3, 0.42, 0.4], [0.2, 0, 0], 1, 2);
    blob(TB.torso, [s * 0.3, 0.85, 2.75], [0.2, 0.25, 0.6], [-0.9, 0, s * 0.15], 1, 2);
    blob(TB.torso, [s * 0.3, 0.25, -1.3], [0.28, 0.45, 1.1], [0.05, 0, 0], 1, 2);
    blob(TB.torso, [s * 0.45, 0.55, 0.2], [0.3, 0.4, 0.85], [0, 0, s * 0.2], 1, 2);
    for (let r = 0; r < 4; r++) blob(TB.torso, [s * (0.68 - r * 0.015), 0.1 - r * 0.02, 0.5 + r * 0.35], [0.08, 0.38, 0.11], [0.15, 0, s * 0.12], 0.85, 1);
    // Gesicht: Augenwulst + Horn hinter dem Auge, Jochbein, Kiefermuskel, Lippenschuppen, Nasenhöcker
    const e = hp(0.16); blob(TB.headG, [s * e.w * 0.85, e.top * 0.82, e.z + 0.08], [0.12, 0.09, 0.22], [0.2, s * 0.2, 0], 0.75, 1);
    blob(TB.headG, [s * e.w * 0.74, e.top * 0.9, e.z - 0.2], [0.06, 0.08, 0.06], [-0.3, 0, s * 0.3], 0.6, 1);
    blob(TB.headG, [s * e.w * 0.97, e.top * 0.12, e.z + 0.1], [0.09, 0.1, 0.3], [0, s * 0.12, 0], 0.9, 1);
    blob(TB.headG, [s * e.w * 0.8, e.top * 0.3, -0.1], [0.16, 0.22, 0.2], [0, 0, 0], 0.9, 1);
    for (let k = 0; k < 9; k++) { const t = 0.22 + k * 0.085, q = hp(t); blob(TB.headG, [s * q.w * 0.96, -q.bot * 0.2 + 0.03, q.z], [0.035, 0.03, 0.05], [0, 0, 0], 0.7, 0); }
    for (let k = 0; k < 5; k++) { const t = 0.35 + k * 0.11, q = hp(t); blob(TB.headG, [s * q.w * 0.6, q.top * 0.62, q.z], [0.07, 0.035, 0.09], [0, s * 0.3, 0], 0.8, 0); }
    // Unterkiefer: Muskelwulst + Kinnschuppen
    const ql = headProfD(H, false, 0.15); blob(TB.jaw, [s * ql.w * 0.85, -ql.bot * 0.5, ql.z], [0.14, 0.2, 0.3], [0, 0, 0], 1, 1);
  }
  for (let k = 0; k < 7; k++) { const t = 0.3 + k * 0.095, q = hp(t); blob(TB.headG, [0, q.top * 0.98, q.z], [0.07 - k * 0.004, 0.05, 0.085], [0, 0, 0], 0.7, 0); } // Nasenhöcker-Reihe
  for (let k = 0; k < 16; k++) { const z = 3.0 - k * 0.55, kk = samp(TB.d.keys, clamp((z - TB.d.keys[0][0]) / (TB.d.keys[TB.d.keys.length - 1][0] - TB.d.keys[0][0]))); blob(TB.torso, [0, kk[1] + kk[3] * 1.03, z], [0.06, 0.05, 0.12].map(v => v * (0.6 + kk[3] * 0.8)), [0, 0, 0], 0.65, 0); } // Rückenschuppen
  { const lc = new THREE.Color(0x7a3a2c), dk = new THREE.Color(0x5a2820); TB.legs.forEach(l => l.hip.traverse(m => { if (!m.isMesh || m.material !== TB.mat) return; const col = m.geometry.attributes.color, n = m.geometry.attributes.normal; for (let i = 0; i < col.count; i++) { const c = lc.clone().lerp(dk, n ? clamp(-n.getY(i)) * 0.6 : 0.3); col.setXYZ(i, c.r, c.g, c.b); } col.needsUpdate = true; }));
    TB.arms.forEach(a => a.traverse(m => { if (!m.isMesh || m.material !== TB.mat) return; const col = m.geometry.attributes.color; for (let i = 0; i < col.count; i++) col.setXYZ(i, lc.r, lc.g, lc.b); col.needsUpdate = true; })); }
  TB.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); }
const _rb = new THREE.Box3(); let _tbFeet = null;
function tbGround() { if (!_tbFeet) { _tbFeet = []; TB.legs.forEach(l => l.ft.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); _tbFeet.push(o); } })); }
  TB.root.position.y = 0; TB.root.updateMatrixWorld(true); let mn = 1e9; for (const o of _tbFeet) { _rb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); mn = Math.min(mn, _rb.min.y); } TB.root.position.y = -mn + 0.01; TB.root.updateMatrixWorld(true); }
function tarbo({ pos = V(0, 0, 0), yaw = 0, s = 0.9, phase = 0, amp = 0, head = 0, jaw = 0.05, T = 0, vis = true, roll = 0 } = {}) { rex.root.visible = false; if (!vis) { poseDino(TB, { vis: false }); return; }
  poseDino(TB, { pos, yaw, s, walk: phase, amp, head: head + 0.04 * Math.sin(T * 0.7), headY: 0.06 * Math.sin(T * 0.5), jaw: jaw + 0.03 * Math.max(0, Math.sin(T * 1.6)), T, roll });
  TB.body.scale.set(1 + 0.01 * Math.sin(T * 1.6), 1 + 0.015 * Math.sin(T * 1.6), 1); tbGround(); }
// ---------- Laubbaum mit absenkbarem Ast ----------
const barkM = M(0x5a4636, { roughness: 1, bumpMap: scaleTex, bumpScale: 2 }), leafA = M(0x3e6a2a, { roughness: 0.8, flatShading: true }), leafB = M(0x5a8a32, { roughness: 0.8, flatShading: true });
function leafBlob(parent, p, s, r) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), r() < 0.5 ? leafA : leafB); m.position.copy(p); m.scale.set(s * (1 + r() * 0.4), s * (0.7 + r() * 0.3), s * (1 + r() * 0.4)); m.castShadow = true; parent.add(m); return m; }
function bigTree(x, z, h, seed, withBranch = false) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const r = rng(seed);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, h, 10), barkM); tr.position.y = h / 2; tr.castShadow = true; g.add(tr);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + r(), d = 0.8 + r() * 1.8; leafBlob(g, V(Math.cos(a) * d, h + r() * 1.6 - 0.4, Math.sin(a) * d), 1.3 + r() * 0.7, r); }
  if (withBranch) { g.branch = new THREE.Group(); g.branch.position.set(0, h * 0.74, 0); g.add(g.branch); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 3.2, 8), barkM); b.geometry.rotateZ(Math.PI / 2); b.geometry.translate(-1.6, 0, 0); b.castShadow = true; g.branch.add(b);
    for (let i = 0; i < 6; i++) leafBlob(g.branch, V(-1.2 - i * 0.38, 0.1 + r() * 0.3, (r() - 0.5) * 0.5), 0.42 + r() * 0.2, r); g.branch.rotation.z = -0.25; }
  return g; }
const TREE = bigTree(0, 9, 8.5, 41, true);
// (Hintergrund-Vegetation: siehe world_part.js)
// Mongolei-Karte (SVG)
function mongolia(k, dot) { if (k <= 0) return; const s = back(k); const P = [[40, 120], [80, 80], [140, 70], [190, 40], [250, 55], [300, 35], [360, 60], [420, 70], [470, 110], [440, 140], [470, 170], [420, 190], [360, 200], [300, 230], [230, 225], [170, 200], [110, 190], [60, 165]];
  const d = 'M' + P.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z';
  svg.push(`<g transform="translate(540,250) scale(${(0.78 * s).toFixed(3)}) translate(-255,-150)"><rect x="8" y="10" width="510" height="300" rx="30" fill="rgba(0,0,0,0.35)"/><rect x="0" y="0" width="510" height="300" rx="30" fill="#e9dcb4" stroke="#2a2218" stroke-width="7"/><path d="${d}" fill="#c89a5a" stroke="#000" stroke-width="5" stroke-linejoin="round"/>` +
    (dot > 0 ? `<circle cx="250" cy="185" r="${(16 * back(dot)).toFixed(1)}" fill="#e8323c" stroke="#fff" stroke-width="5"/>` : '') + `<text x="255" y="285" text-anchor="middle" font-family="M" font-weight="900" font-size="34" fill="#fff" stroke="#000" stroke-width="7" paint-order="stroke">MONGOLEI</text></g>`); }
