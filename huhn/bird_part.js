// ---------- Vogel: Huhn (m = 0) -> Hammerhuhn/Maleo (m = 1), Küken, Eier ----------
const PAL = {
  hen: { back: 0x9a5426, belly: 0xc98a4a, neck: 0xd08a3a, tail: 0x2a2620, wingTip: 0x5a3018, leg: 0xd8b048, beak: 0xd8b060, face: 0xd8322c },
  maleo: { back: 0x18171a, belly: 0xe2a594, neck: 0x1c1b1e, tail: 0x141316, wingTip: 0x0e0d10, leg: 0x707070, beak: 0xd9a27a, face: 0xe8d070 },
  chick: { back: 0x6a4a2e, belly: 0xb08a62, neck: 0x7a5636, tail: 0x4a3420, wingTip: 0x3a2a1a, leg: 0x8a8070, beak: 0x9a8a70, face: 0x7a5636 } };
const _ca = new THREE.Color(), _cb = new THREE.Color();
const mixC = (a, b, k) => _ca.set(a).lerp(_cb.set(b), k);
const featherBump = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rng(51);
  for (let y = -10; y < h + 10; y += 9) for (let x = (y / 9 % 2) * 6; x < w + 10; x += 12) { const gr = g.createRadialGradient(x, y + 3, 1, x, y, 9); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 7, 9, 0, 0, 7); g.fill(); } }, 4);
featherBump.colorSpace = THREE.NoColorSpace;
function makeBird() {
  const b = { root: new THREE.Group(), body: new THREE.Group() }; scene.add(b.root); b.root.add(b.body);
  const FM = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, bumpMap: featherBump, bumpScale: 1.2 });
  b.M = { back: FM(0), belly: FM(0), neck: FM(0), tail: FM(0), tip: FM(0), leg: M(0, { roughness: 0.55, bumpMap: scaleTex, bumpScale: 0.6 }), beak: M(0, { roughness: 0.4 }), face: M(0, { roughness: 0.5 }) };
  b.M.tip.side = THREE.DoubleSide;
  const sph = (r, m, x, y, z, sx = 1, sy = 1, sz = 1, parent = b.body, seg = 20) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), m); s.position.set(x, y, z); s.scale.set(sx, sy, sz); s.castShadow = true; s.receiveShadow = true; parent.add(s); return s; };
  // Rumpf: Rücken + Brust/Bauch
  sph(0.12, b.M.back, 0, 0.1, -0.01, 1, 0.92, 1.45); b.bellyS = sph(0.108, b.M.belly, 0, 0.068, 0.04, 0.92, 0.8, 1.2); sph(0.09, b.M.belly, 0, 0.12, 0.1, 0.98, 1.05, 0.95);
  // Flügel gefaltet (Seiten) + ausgebreitet (Flug)
  b.wings = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(s * 0.085, 0.15, 0.06); b.body.add(piv);
    const fold = sph(0.1, b.M.back, s * 0.02, -0.03, -0.1, 0.32, 0.62, 1.45, piv); fold.rotation.x = -0.15; const ft = sph(0.06, b.M.tip, s * 0.02, -0.02, -0.22, 0.3, 0.45, 1.6, piv); ft.rotation.x = -0.3;
    const sh = new THREE.Shape(); sh.moveTo(0, 0.05); sh.bezierCurveTo(0.12, 0.08, 0.26, 0.05, 0.36, -0.02); sh.lineTo(0.33, -0.1); sh.lineTo(0.26, -0.14); sh.bezierCurveTo(0.17, -0.17, 0.06, -0.16, 0, -0.1); sh.lineTo(0, 0.05);
    const wg = new THREE.ShapeGeometry(sh, 10); wg.rotateX(-Math.PI / 2); const sp = new THREE.Mesh(wg, b.M.tip); sp.scale.x = s; sp.castShadow = true; piv.add(sp);
    const cov = new THREE.Mesh(wg, b.M.back); cov.scale.set(0.62, 1, 0.7); cov.position.set(0, 0.004, 0); sp.add(cov); return { piv, fold, ft, sp, s }; });
  // Schwanz: Fächer aus Federblättern
  b.tail = new THREE.Group(); b.tail.position.set(0, 0.16, -0.15); b.body.add(b.tail);
  b.tailF = []; for (let k = 0; k < 7; k++) { const a = (k / 6 - 0.5) * 1.1; const f = new THREE.Group(); f.rotation.set(0, 0, a); b.tail.add(f); const leaf = sph(0.07, b.M.tail, 0, 0.0, -0.07, 0.25, 0.08, 1, f, 12); leaf.rotation.x = 0.0; b.tailF.push(f); }
  // Hals (Kugelkette) + Kopf
  b.neck = []; for (let k = 0; k < 7; k++) b.neck.push(sph(0.052 - k * 0.0035, b.M.neck, 0, 0, 0, 1, 1, 1, b.body, 16));
  b.head = new THREE.Group(); b.body.add(b.head); sph(0.042, b.M.neck, 0, 0, 0, 0.9, 0.95, 1.12, b.head);
  b.faceS = [-1, 1].map(s => sph(0.024, b.M.face, s * 0.026, 0.004, 0.012, 0.45, 0.9, 1.15, b.head, 14));
  b.beak = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.05, 10), b.M.beak); b.beak.geometry.translate(0, 0.025, 0); b.beak.position.set(0, -0.002, 0.036); b.beak.castShadow = true; b.head.add(b.beak);
  b.lowBeak = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.04, 10), b.M.beak); b.lowBeak.geometry.translate(0, 0.02, 0); b.lowBeak.position.set(0, -0.012, 0.032); b.head.add(b.lowBeak);
  for (const s of [-1, 1]) { sph(0.0085, M(0x120c08, { roughness: 0.15 }), s * 0.034, 0.008, 0.016, 1, 1, 1, b.head, 10); sph(0.0028, M(0xffffff, { emissive: 0x888888 }), s * 0.041, 0.012, 0.02, 1, 1, 1, b.head, 6); }
  // Kamm + Kehllappen (Huhn) / schwarzer Helm (Hammerhuhn)
  const combM = M(0xd8282a, { roughness: 0.5 }); b.comb = new THREE.Group(); b.comb.position.set(0, 0.034, 0.01); b.head.add(b.comb);
  for (let k = 0; k < 5; k++) sph(0.013 + 0.003 * Math.sin(k / 4 * Math.PI), combM, 0, 0.012 + 0.008 * Math.sin(k / 4 * Math.PI), 0.022 - k * 0.012, 0.35, 1.2, 0.8, b.comb, 10);
  b.wattle = [-1, 1].map(s => sph(0.012, combM, s * 0.006, -0.03, 0.03, 0.5, 1.3, 0.9, b.head, 10));
  b.casque = sph(0.027, M(0x232226, { roughness: 0.3 }), 0, 0.036, -0.02, 0.62, 1.35, 1.05, b.head, 16); b.casque.rotation.x = -0.75;
  // Beine: Schenkel (befiedert) -> Fersengelenk -> Lauf -> Zehen
  b.legs = [-1, 1].map(s => { const hip = new THREE.Group(); hip.position.set(s * 0.05, 0.04, 0.01); b.body.add(hip);
    const th = sph(0.04, b.M.belly, 0, -0.035, 0, 0.8, 1.35, 0.9, hip, 12);
    const kn = new THREE.Group(); kn.position.y = -0.085; hip.add(kn); const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.011, 1, 8), b.M.leg); tb.geometry.translate(0, -0.5, 0); tb.castShadow = true; kn.add(tb);
    const an = new THREE.Group(); kn.add(an); const ft = new THREE.Group(); an.add(ft);
    for (const [a, l] of [[-0.5, 0.055], [0, 0.065], [0.5, 0.055], [Math.PI, 0.035]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0055, l, 6), b.M.leg); t.geometry.rotateX(Math.PI / 2); t.geometry.translate(0, 0.004, l / 2); t.rotation.y = a; t.castShadow = true; ft.add(t); }
    return { hip, th, kn, tb, an, ft, s }; });
  b.root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  return b;
}
// Pose. m: 0 Huhn .. 1 Hammerhuhn; pal: 'chick' für Küken; peck 0..1 (Kopf zum Boden), look: Kopfneigung, sit 0..1 (brüten), dig (Phase, Scharren), wings 0..1, flap Phase
function poseBird(b, o = {}) {
  const { pos = V(0, 0, 0), yaw = 0, s = 1, m = 1, pal = null, walk = 0, stepK = 0, peck = 0, look = 0, headX = 0, sit = 0, dig = 0, digK = 0, wings = 0, flap = 0, beak = 0, pitch = 0, T = 0, vis = true, roll = 0 } = o;
  b.root.visible = vis; if (!vis) return; b.root.position.copy(pos); b.root.rotation.set(0, yaw, roll); b.root.scale.setScalar(s);
  const A = PAL.hen, B = pal ? PAL[pal] : PAL.maleo, k = pal ? 1 : m;
  b.M.back.color.copy(mixC(A.back, B.back, k)); b.M.belly.color.copy(mixC(A.belly, B.belly, k)); b.M.neck.color.copy(mixC(A.neck, B.neck, k)); b.M.tail.color.copy(mixC(A.tail, B.tail, k));
  b.M.tip.color.copy(mixC(A.wingTip, B.wingTip, k)); b.M.leg.color.copy(mixC(A.leg, B.leg, k)); b.M.beak.color.copy(mixC(A.beak, B.beak, k)); b.M.face.color.copy(mixC(A.face, B.face, k));
  const mm = pal === 'chick' ? 0 : m; // Küken: kein Helm, kein Kamm
  const cs = pal === 'chick' ? 0.001 : Math.max(0.001, 1 - m); b.comb.scale.setScalar(cs); b.wattle.forEach(w => w.scale.set(0.5 * cs, 1.3 * cs, 0.9 * cs)); b.casque.scale.set(0.62 * Math.max(0.001, mm), 1.35 * Math.max(0.001, mm), 1.05 * Math.max(0.001, mm));
  b.faceS.forEach(f => f.visible = pal !== 'chick');
  // Beine: Länge wächst zum Hammerhuhn
  const l1 = 0.085, l2 = pal === 'chick' ? 0.1 : lerp(0.085, 0.12, m); const a1 = 0.55; const hipH = 0.04 + (l1 + l2) * Math.cos(a1) * 0.97;
  const bob = stepK * Math.abs(Math.sin(walk)) * 0.012; b.body.position.set(0, hipH - 0.04 + bob - sit * (hipH - 0.04 + 0.01), 0); b.body.rotation.set(pitch + peck * 0.35 + digK * 0.25, 0, Math.sin(walk) * 0.03 * stepK);
  b.legs.forEach((L, i) => { L.tb.scale.y = l2; L.an.position.y = -l2; const ph = walk + i * Math.PI, kick = digK * Math.max(0, Math.sin(dig + i * Math.PI));
    let h = a1 + stepK * 0.45 * Math.sin(ph) + sit * 1.0 + kick * 0.9 - (peck * 0.35 + digK * 0.25), kn = -2 * a1 - stepK * 0.5 * Math.max(0, Math.cos(ph)) - sit * 1.9 - kick * 0.5;
    L.hip.rotation.x = h; L.kn.position.y = -l1; L.kn.rotation.x = kn; L.ft.rotation.x = -(h + kn) - pitch; L.th.visible = true; });
  // Hals-Bezier: Brustansatz -> Kopf
  const Hn = V(0, 0.27, 0.12), Hp = V(0, 0.02 - (hipH - 0.04) * (1 - sit) + 0.04, 0.3); const H = Hn.clone().lerp(Hp, ease(peck)); H.y += 0.006 * Math.sin(T * 2.3) * (1 - peck); H.x += headX;
  const B0 = V(0, 0.15, 0.1), C = V(0, lerp(B0.y, H.y, 0.6), lerp(B0.z, H.z, 0.35) + 0.015);
  b.neck.forEach((q, j) => { const t = j / (b.neck.length - 1) * 0.92; q.position.copy(B0.clone().multiplyScalar((1 - t) ** 2).add(C.clone().multiplyScalar(2 * t * (1 - t))).add(H.clone().multiplyScalar(t * t))); });
  b.head.position.copy(H); b.head.rotation.set(look + peck * 1.0 - (peck * 0.35 + digK * 0.25) - pitch, 0, 0); b.beak.rotation.x = Math.PI / 2 - beak * 0.2; b.lowBeak.rotation.x = Math.PI / 2 + beak * 0.45;
  // Schwanz: Huhn steil aufgestellt, Hammerhuhn kurz und hängend
  b.tail.rotation.x = lerp(-0.9, 0.15, pal === 'chick' ? 1 : m); b.tail.scale.setScalar(pal === 'chick' ? 0.45 : lerp(1.35, 0.75, m)); b.tailF.forEach((f, j) => f.rotation.z = (j / 6 - 0.5) * lerp(1.1, 0.7, m));
  b.wings.forEach(w => { const sp = wings, fl = Math.sin(flap) * 1.0 * sp; w.fold.visible = w.ft.visible = sp < 0.3; w.sp.visible = sp >= 0.3; w.piv.rotation.set(0, 0, w.s * (lerp(-1.3, 0.1, sp) + fl)); w.sp.rotation.set(0, w.s * lerp(1.2, 0.1, sp), 0); });
}
const birdHead = (b, z = 0.04) => { b.root.updateMatrixWorld(true); return b.head.localToWorld(V(0, 0, z)); };
// ---------- Eier ----------
const eggGeo = (() => { const pts = []; const N = 24; for (let i = 0; i <= N; i++) { const t = i / N, y = t; const yy = 2 * t - 1, r = 0.37 * Math.sqrt(Math.max(0, 1 - yy * yy)) * (1 - 0.13 * yy); pts.push(new THREE.Vector2(Math.max(0.0001, r), y - 0.5)); } const g = new THREE.LatheGeometry(pts, 28); g.computeVertexNormals(); return g; })(); // Länge 1 (y), Breite ~0.74
const eggTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); const r = rng(61); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(150,90,60,${0.05 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3, r() * 3, 0, 7); g.fill(); } });
const maleoEggM = new THREE.MeshPhysicalMaterial({ color: 0xe9c0a0, map: eggTex, roughness: 0.55, clearcoat: 0.15 }), henEggM = new THREE.MeshPhysicalMaterial({ color: 0xe8c6a2, map: eggTex, roughness: 0.5, clearcoat: 0.2 });
function makeEgg(mat, L) { const g = new THREE.Group(); scene.add(g); const top = new THREE.Mesh(eggGeo, mat); top.castShadow = true; top.receiveShadow = true; g.add(top); g.userData.L = L; g.scale.setScalar(L); g.shell = top;
  // Röntgen-Inhalt: Dotter
  g.yolk = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 16), M(0xf2a020, { roughness: 0.35, emissive: 0x6a3000, emissiveIntensity: 0.4 })); g.yolk.position.y = -0.03; g.yolk.visible = false; g.add(g.yolk);
  g.white = new THREE.Mesh(eggGeo, new THREE.MeshPhysicalMaterial({ color: 0xfff8e0, transparent: true, opacity: 0.25, roughness: 0.1, depthWrite: false })); g.white.scale.setScalar(0.94); g.white.visible = false; g.add(g.white);
  // Risse
  const crM = new THREE.LineBasicMaterial({ color: 0x2a1a10 }); const pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2; pts.push(V(Math.cos(a) * 0.37, 0.08 + 0.05 * (i % 2 ? 1 : -1), Math.sin(a) * 0.37)); } g.crack = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), crM); g.crack.visible = false; g.add(g.crack);
  return g; }
// xray 0..1 macht die Schale durchsichtig
function poseEgg(e, { pos = V(0, 0, 0), lie = true, rot = 0, s = 1, xray = 0, crack = 0, vis = true, tilt = 0 } = {}) { e.visible = vis; if (!vis) return; const L = e.userData.L * s; e.scale.setScalar(L);
  e.rotation.set(0, rot, 0); if (lie) e.rotation.z = Math.PI / 2 + tilt; else e.rotation.x = tilt; e.position.copy(pos); e.position.y += lie ? L * 0.37 : L * 0.5;
  const m = e.shell.material; m.transparent = xray > 0; m.opacity = 1 - 0.75 * xray; m.depthWrite = xray < 0.5; e.yolk.visible = e.white.visible = xray > 0; e.crack.visible = crack > 0; e.crack.scale.setScalar(1 + 0.02 * crack); }
const eggBig = makeEgg(maleoEggM, 0.11), eggSmall = makeEgg(henEggM, 0.058), eggN = [0, 1, 2].map(() => makeEgg(henEggM, 0.058));
