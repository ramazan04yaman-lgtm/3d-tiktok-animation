// ---------- Honigdachs gegen Löwe: Kobra (Schlangen-Baukasten), Dachs, Löwe, Skorpion, Bau-Querschnitt ----------
const SN_R = 150, SN_SD = 16;
const snBack = new THREE.Color(0x4a3c24), snDark = new THREE.Color(0x261c10), snBelly = new THREE.Color(0xd8c48e), snGold = new THREE.Color(0x9a8a2a);
const snMat = M(0xffffff, { vertexColors: true, roughness: 0.55, bumpMap: scaleTex, bumpScale: 1.6 });
function snakeColor(c, u, a, Lb, armor) { const sa = Math.sin(a); c.copy(snBelly).lerp(snBack, sm(-0.55, -0.1, sa));
  // Rautenmuster auf dem Rücken
  const z = u * Lb / Math.max(0.6, Lb * 0.028), side = Math.cos(a); const dia = Math.abs(((z * 0.5) % 1) - 0.5) * 2; if (sa > -0.2 && Math.abs(Math.abs(side) - dia * 0.9) < 0.18) c.lerp(snDark, 0.75);
  if (sa > 0.8) c.lerp(snDark, 0.35); if (armor > 0 && sa > -0.1) c.lerp(snGold, 0.12 * armor * (0.5 + 0.5 * Math.sin(z * 3.1))); return c; }
function makeSnake() { const o = { root: new THREE.Group() }; scene.add(o.root); o.geo = tubeGeo(SN_R, SN_SD); o.body = new THREE.Mesh(o.geo, snMat); o.body.castShadow = true; o.body.receiveShadow = true; o.root.add(o.body);
  // Kopf: breit, runde Schnauze
  o.d = { col: 0x4a3c24, col2: 0xd8c48e, col3: 0x261c10, stripe: 0, head: { L: 1, W: 0.62, H: 0.42, sn: 0.55, jw: 0.42, pitch: 0, teeth: 0 } };
  o.headG = new THREE.Group(); o.root.add(o.headG); o.headIn = new THREE.Group(); o.headG.add(o.headIn);
  const hm = M(0xffffff, { vertexColors: true, roughness: 0.5, bumpMap: scaleTex, bumpScale: 1.2 }); o.hm = hm;
  const up = headMesh(o.d.head, true, hm, o.d); up.position.z = -0.25; o.headIn.add(up); o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.02, -0.2); o.headIn.add(o.jaw); const lo = headMesh(o.d.head, false, hm, o.d); lo.position.z = -0.05; o.jaw.add(lo);
  // Augen (leuchten beim Steinblick)
  o.eyeM = M(0x1a1208, { roughness: 0.05, emissive: 0x000000, emissiveIntensity: 1 }); o.eyes = [];
  for (const s of [-1, 1]) { const q = headProfD(o.d.head, true, 0.3); const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), o.eyeM); e.position.set(s * q.w * 0.86, q.top * 0.5 + 0.02, q.z - 0.25); o.headIn.add(e); o.eyes.push(e);
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.02), dpupM); pu.position.set(s * 0.075, 0, 0.0); e.add(pu); pu.rotation.y = s * Math.PI / 2;
    const br = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hm); br.geometry = new THREE.SphereGeometry(1, 10, 8); paintGeo(br.geometry, o.d, 0.9); br.scale.set(0.07, 0.035, 0.13); br.position.set(s * q.w * 0.8, q.top * 0.5 + 0.1, q.z - 0.25); o.headIn.add(br); }
  // Giftzähne + gespaltene Zunge
  o.fangs = [-1, 1].map(s => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 8), dtoothM); f.rotation.x = Math.PI + 0.25; f.position.set(s * 0.14, -0.06, 0.48); o.headIn.add(f); return f; });
  const tM = M(0xb0283a, { roughness: 0.4 }); o.tongue = new THREE.Group(); o.tongue.position.set(0, -0.04, 0.55); o.headIn.add(o.tongue); const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.3, 6), tM); tb.rotation.x = Math.PI / 2; tb.position.z = 0.15; o.tongue.add(tb);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.01, 0.12, 5), tM); f.rotation.set(Math.PI / 2, 0, 0); f.rotation.y = s * 0.35; f.position.set(s * 0.02, 0, 0.34); o.tongue.add(f); }
  o.hood = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), hm); o.hood.geometry = new THREE.SphereGeometry(1, 28, 18); paintGeo(o.hood.geometry, o.d, 0.9); { const hp = o.hood.geometry.attributes.position; for (let i = 0; i < hp.count; i++) hp.setXYZ(i, hp.getX(i) * 0.95, hp.getY(i) * 1.15, hp.getZ(i) * 0.14); o.hood.geometry.computeVertexNormals(); }
  o.hood.position.set(0, -0.75, -0.42); o.hood.rotation.x = 0.12; o.hood.castShadow = true; o.headIn.add(o.hood);
  // Krone aus Schuppen
  const goldM = M(0xd4a838, { roughness: 0.3, metalness: 0.35, emissive: 0x2a1c00 }); o.crown = new THREE.Group(); o.crown.position.set(0, 0.36, -0.1); o.headIn.add(o.crown);
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; const h = k % 2 ? 0.22 : 0.36; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, h, 5), goldM); sp.position.set(Math.sin(a) * 0.2, h / 2, Math.cos(a) * 0.2 * 1.25); sp.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); sp.castShadow = true; o.crown.add(sp); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 6, 18), goldM); band.rotation.x = Math.PI / 2; band.scale.set(1, 1.25, 1); o.crown.add(band);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), M(0xc0283a, { roughness: 0.1, emissive: 0x400010 })); gem.position.set(0, 0.06, 0.27); o.crown.add(gem);
  // Rüstungsplatten auf dem Rücken
  o.plates = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), M(0x2e4420, { roughness: 0.45, flatShading: true }), 60); o.plates.castShadow = true; o.root.add(o.plates);
  o.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return o; }
// Mittellinie: u=0 Schwanz, u=1 Kopf. Lokal: Kopf zeigt nach +z, Körper schlängelt nach -z
function snakePts(p) { const { L = 2, r = 0.07, rise = 0.25, ph = 0, amp = 1, look = 0, lunge = 0, whip = 0, coil = 0, headY = 0 } = p; const uR = 1 - Math.min(0.32, (rise + 0.4 * r) / L + 0.06); const pts = [];
  for (let i = 0; i < SN_R; i++) { const u = i / (SN_R - 1); let x, y = r, z;
    const ug = Math.min(u, uR); z = (ug - uR) * L * 0.86; const env = sm(uR, uR - 0.25, ug) * (0.35 + 0.65 * (1 - ug));
    x = Math.sin((ug * L / Math.max(1.2, L * 0.33)) * Math.PI * 2 - ph) * amp * L * 0.06 * env;
    x += whip * Math.pow(1 - ug, 2) * L * 0.5 + coil * Math.sin(ug * 9) * (1 - ug) * L * 0.08;
    if (u > uR) { const t = (u - uR) / (1 - uR); const segL = (1 - uR) * L; y = r + rise * sm(0, 1, t); z = t * segL * (0.7 - 0.3 * sm(0.3, 1, t)) - rise * 0.25 * Math.sin(Math.PI * t) + lunge * t * t * segL * 1.2; x += (look + headY) * t * t * segL * 0.6; }
    pts.push(V(x, y, z)); }
  return { pts, uR }; }
const snRad = (u, r) => r * (u < 0.3 ? 0.12 + 0.88 * Math.pow(u / 0.3, 0.7) : 1) * (u > 0.86 ? lerp(1, 0.68, sm(0.86, 0.97, u)) : 1) * (1 + 0.08 * Math.sin(u * 3.1));
function poseSnake(o, p) { const { pos = V(0, 0, 0), yaw = 0, L = 2, r = 0.07, T = 0, jaw = 0, armor = 0, crown = 0, glow = 0, tongue = 0, pitch = 0, vis = true, stone = 0 } = p; o.root.visible = vis; if (!vis) return;
  o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); const { pts } = snakePts(p); o.P = pts; o.L = L; o.r = r;
  const pa = o.geo.attributes.position, ca = o.geo.attributes.color, upv = V(0, 1, 0), c = new THREE.Color();
  for (let i = 0; i < SN_R; i++) { const u = i / (SN_R - 1); const q = pts[i]; const tg = pts[Math.min(SN_R - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); let side = tg.clone().cross(upv); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize(); const u2 = side.clone().cross(tg).normalize();
    const rr = snRad(u, r) * (1 + 0.012 * Math.sin(T * 2 - u * 8));
    for (let j = 0; j < SN_SD; j++) { const a = j / SN_SD * Math.PI * 2, ca2 = Math.cos(a), sa = Math.sin(a); const flat = sa < 0 ? 0.72 : 1; const pp = q.clone().addScaledVector(side, ca2 * rr * 1.08).addScaledVector(u2, sa * rr * flat); const k = i * SN_SD + j; pa.setXYZ(k, pp.x, pp.y, pp.z); snakeColor(c, u, a, L, armor); if (stone > 0) c.lerp(new THREE.Color(0x8a8a84), stone); ca.setXYZ(k, c.r, c.g, c.b); } }
  pa.needsUpdate = true; ca.needsUpdate = true; o.geo.computeVertexNormals();
  // Kopf am Ende der Mittellinie ausrichten
  const e = pts[SN_R - 1], e2 = pts[SN_R - 4]; const fw = e.clone().sub(e2).normalize(); o.headG.position.copy(e).addScaledVector(fw, r * 0.2); const hs = r * 3.1; o.headG.scale.setScalar(hs);
  o.headG.quaternion.setFromUnitVectors(V(0, 0, 1), V(fw.x, 0, fw.z).normalize()); o.headIn.rotation.set(-Math.asin(clamp(fw.y, -1, 1)) * 0.7 + pitch, 0, 0); o.jaw.rotation.x = jaw;
  o.tongue.visible = tongue > 0; o.tongue.scale.set(1, 1, Math.max(0.01, tongue));
  o.crown.visible = crown > 0.01; o.crown.scale.setScalar(Math.max(0.01, back(Math.min(1, crown))));
  o.hood.scale.set(lerp(0.35, 1, p.hood ?? 0), 1, 1); o.hood.visible = (p.hood ?? 0) > 0.01;
  // Platten entlang des Rückens
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(); let n = 0; if (armor > 0.01) for (let k = 0; k < 60; k++) { const u = 0.12 + k / 60 * 0.8; const i = Math.round(u * (SN_R - 1)); const q = pts[i]; const tg = pts[Math.min(SN_R - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); qq.setFromUnitVectors(V(0, 0, 1), tg); const rr = snRad(u, r); const sz = rr * 0.42 * clamp(armor * 1.4 - k / 60 * 0.4);
      m4.compose(q.clone().add(V(0, rr * 0.95, 0)), qq, V(sz * 0.9, sz * 0.55, sz * 1.5)); o.plates.setMatrixAt(n++, m4); }
  o.plates.count = n; o.plates.instanceMatrix.needsUpdate = true; o.root.updateMatrixWorld(true); }
const snHeadW = o => { o.root.updateMatrixWorld(true); return o.headIn.localToWorld(V(0, 0.1, 0.2)); };
const snMouthW = o => { o.root.updateMatrixWorld(true); return o.headIn.localToWorld(V(0, -0.05, 0.62)); };
const snEyeW = (o, s) => { o.root.updateMatrixWorld(true); return o.eyes[s > 0 ? 1 : 0].getWorldPosition(V(0, 0, 0)); };
function snPts(o) { const P = []; for (let i = 0; i < SN_R; i += 10) P.push(o.P[i].clone().applyMatrix4(o.root.matrixWorld)); P.push(o.P[SN_R - 1].clone().applyMatrix4(o.root.matrixWorld)); P.push(snHeadW(o), snMouthW(o), o.headIn.localToWorld(V(0, 0.75, 0)), o.headIn.localToWorld(V(0, -0.3, 0)), o.headIn.localToWorld(V(0.7, 0, 0)), o.headIn.localToWorld(V(-0.7, 0, 0)), o.headIn.localToWorld(V(0, 0, 0.9))); return P; }
const BAS = makeSnake();
// kleiner Basilisk für das Hahnenei
const KO = makeSnake(); KO.crown.visible = false;
// Füße auf den Boden setzen (beliebiges makeDino-Tier)
const _gb = new THREE.Box3();
function groundDino(o) { if (!o._feet) { o._feet = []; o.legs.forEach(l => l.ft.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); o._feet.push(m); } })); }
  o.root.position.y = 0; o.root.updateMatrixWorld(true); let mn = 1e9; for (const m of o._feet) { _gb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); mn = Math.min(mn, _gb.min.y); } o.root.position.y = -mn + 0.005; o.root.updateMatrixWorld(true); }
const boxPts = o => { o.root.updateMatrixWorld(true); const b = new THREE.Box3(), bb = new THREE.Box3(); o.root.traverseVisible(m => { if (!m.isMesh || m.material === ghostM2 && false) return; if (!m.geometry.boundingBox || m.geometry === o.bodyG) m.geometry.computeBoundingBox(); bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); b.union(bb); }); return [b.min, b.max, V(b.min.x, b.max.y, b.min.z), V(b.max.x, b.min.y, b.max.z)]; };
function recolor(root, fn) { root.traverse(m => { if (!m.isMesh || !m.geometry.attributes.color) return; const p = m.geometry.attributes.position, c = m.geometry.attributes.color, cc = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(cc, p.getX(i), p.getY(i), p.getZ(i), c.getX(i), c.getY(i), c.getZ(i)); c.setXYZ(i, cc.r, cc.g, cc.b); } c.needsUpdate = true; }); }
// ---------- Honigdachs: schwarz, silbergrauer Mantel von Kopf bis Schwanz ----------
const _paint0 = paint; const HD_SIL = new THREE.Color(0xa8a498), HD_BLK = new THREE.Color(0x15130f);
paint = function (c, sa, z, d) { if (d.badger) { c.copy(HD_BLK).lerp(HD_SIL, sm(0.32, 0.5, sa + 0.05 * Math.sin(z * 23)) * sm(-0.52, -0.42, z)); if (sa > 0.5) c.lerp(new THREE.Color(0xdedad0), 0.3 * (0.5 + 0.5 * Math.sin(z * 41))); return; } _paint0(c, sa, z, d); };
const HD = makeDino({ badger: true, col: 0xc4c0b4, col2: 0x15130f, col3: 0x15130f, stripe: 0, bump: 0.35, s: 1.25,
  keys: [[-0.6, 0.07, 0.016, 0.016], [-0.53, 0.045, 0.034, 0.034], [-0.44, 0.01, 0.055, 0.055], [-0.31, 0.0, 0.1, 0.09], [-0.14, 0.01, 0.118, 0.1], [0.04, 0.0, 0.116, 0.098], [0.18, -0.01, 0.104, 0.088], [0.28, 0.0, 0.082, 0.074], [0.35, 0.02, 0.068, 0.064]],
  head: { L: 0.17, W: 0.09, H: 0.088, sn: 0.5, jw: 0.42, pitch: 0.2, teeth: 8 }, leg: { l1: 0.085, l2: 0.075, l3: 0.03, foot: 0.022, r: 0.05 }, hipW: 0.095,
  quad: { z: 0.2, y: -0.015, w: 0.09, leg: { l1: 0.08, l2: 0.075, l3: 0.01, foot: 0.024, r: 0.046 } }, arm: null });
recolor(HD.headG, (c, x, y, z) => { c.copy(HD_BLK).lerp(HD_SIL, sm(0.035, 0.06, y) * sm(0.11, 0.06, z)); }); HD.eyes && HD.eyes.forEach(e => e.material = M(0x120c08, { roughness: 0.05 }));
HD.legs.forEach(l => recolor(l.hip, c => c.copy(HD_BLK)));
{ const em = M(0x111010, { roughness: 0.7 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), em); e.scale.set(1.2, 0.6, 0.5); e.position.set(s * 0.06, 0.05, 0.02); HD.headG.add(e); } }
// lange Grabkrallen an den Vorderpfoten
HD.claws = []; { const cm = M(0xb8ad94, { roughness: 0.35 }); const cg = new THREE.ConeGeometry(0.008, 0.06, 7); cg.translate(0, 0.03, 0); cg.rotateX(Math.PI / 2 + 0.5);
  HD.legs.filter(l => l.front).forEach(l => { for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(cg, cm); c.position.set((k - 2) * 0.012, -0.018, 0.02); c.rotation.y = (k - 2) * 0.12; l.ft.add(c); HD.claws.push(c); } }); }
// Knochen für die Röntgen-Ansicht (Torso-lokal)
const dboneM = M(0xf2ede2, { roughness: 0.45, emissive: 0x4a463e });
function makeBones(o, n, rs) { const g = new THREE.Group(); o.torso.add(g); g.visible = false; const sg = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < n; i++) { const u = 0.06 + 0.9 * i / (n - 1); const [z, y, rx, ry] = samp(o.d.keys, u); const v = new THREE.Mesh(sg, dboneM); const s = Math.min(rx, ry) * rs; v.scale.set(s, s, s * 1.4); v.position.set(0, y + ry * 0.35, z); g.add(v);
    if (u > 0.35 && u < 0.82 && i % 2 === 0) for (const sd of [-1, 1]) { const rb = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 16, Math.PI * 0.8), dboneM); rb.scale.set(rx * 0.85, ry * 0.85, rx * 0.85); rb.rotation.set(0, sd > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI / 2 + 0.1); rb.position.set(0, y + ry * 0.3, z); g.add(rb); } }
  const sk = new THREE.Mesh(sg, dboneM); sk.scale.set(o.d.head.W * 0.6, o.d.head.H * 0.45, o.d.head.L * 0.45); sk.position.set(0, o.d.head.H * 0.2, o.d.head.L * 0.4); o.headG.add(sk); sk.visible = false; g.userData.skull = sk;
  g.userData.legs = o.legs.map(l => { const L = l.front ? o.d.quad.leg : o.d.leg; const a = new THREE.Mesh(new THREE.CylinderGeometry(L.r * 0.18, L.r * 0.18, L.l1, 6), dboneM); a.position.y = -L.l1 / 2; l.hip.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(L.r * 0.15, L.r * 0.15, L.l2, 6), dboneM); b.position.y = -L.l2 / 2; l.kn.add(b); a.visible = b.visible = false; return [a, b]; });
  return g; }
HD.bones = makeBones(HD, 22, 0.32);
const VENOM = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x8aff3a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); VENOM.visible = false; HD.torso.add(VENOM);
const ghostM2 = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(0xdfeaf2) } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 col; varying vec3 n; varying vec3 v; void main(){ float f = 1. - abs(dot(normalize(n), v)); float a = 0.07 + 0.75 * pow(f, 2.0); gl_FragColor = vec4(col * (0.8 + 0.4 * f), a); }' });
function xrayD(o, on) { o.root.traverse(m => { if (!m.isMesh || m.material === dboneM || m === VENOM) return; if (m.userData.om === undefined) m.userData.om = m.material; m.material = on ? ghostM2 : m.userData.om; });
  if (o.bones) { o.bones.visible = on; o.bones.userData.skull.visible = on; o.bones.userData.legs.forEach(([a, b]) => a.visible = b.visible = on); } }
function dachs({ pos = V(0, 0, 0), yaw = 0, walk = 0, amp = 0, head = 0, headY = 0, jaw = 0, T = 0, air = 0, pitch = 0, roll = 0, rear = 0, vis = true, s = 1, dig = 0 } = {}) { if (!vis) { poseDino(HD, { vis: false }); return; }
  poseDino(HD, { pos, yaw, walk, amp, head, headY, jaw, T, roll, rear, s });
  if (dig > 0) HD.legs.filter(l => l.front).forEach((l, k) => { const ph = T * 18 + k * Math.PI; l.hip.rotation.x = -0.9 + Math.sin(ph) * 0.8 * dig; l.kn.rotation.x = 0.6 + Math.cos(ph) * 0.5 * dig; });
  if (air <= 0) groundDino(HD); HD.root.position.y += air; HD.root.rotation.x = pitch; HD.root.updateMatrixWorld(true); }
const hdPts = () => boxPts(HD);
const hdHead = () => { HD.root.updateMatrixWorld(true); return HD.headG.localToWorld(V(0, HD.d.head.H * 0.3, HD.d.head.L * 0.5)); };
const hdTail = () => { HD.root.updateMatrixWorld(true); return HD.torso.localToWorld(V(0, 0.05, -0.38)); };
// ---------- Löwe ----------
const LI = makeDino({ col: 0xc08c4a, col2: 0xe6cfa2, col3: 0x9a6a34, stripe: 0, bump: 0.3, s: 1,
  keys: [[-1.75, -0.42, 0.028, 0.028], [-1.55, -0.3, 0.032, 0.032], [-1.25, -0.08, 0.038, 0.038], [-0.95, 0.06, 0.05, 0.05], [-0.72, 0.1, 0.19, 0.22], [-0.45, 0.1, 0.24, 0.27], [-0.12, 0.08, 0.245, 0.29], [0.2, 0.1, 0.25, 0.31], [0.46, 0.15, 0.23, 0.29], [0.64, 0.26, 0.17, 0.19], [0.76, 0.36, 0.14, 0.15]],
  head: { L: 0.4, W: 0.2, H: 0.24, sn: 0.3, jw: 0.45, pitch: 0.35, teeth: 10 }, leg: { l1: 0.42, l2: 0.38, l3: 0.18, foot: 0.07, r: 0.13 }, hipW: 0.17,
  quad: { z: 0.42, y: -0.06, w: 0.16, leg: { l1: 0.46, l2: 0.42, l3: 0.02, foot: 0.08, r: 0.11 } }, arm: null });
LI.legs.forEach(l => l.ft.traverse(m => { if (m.isMesh && m.material === dclawM) m.visible = false; }));
LI.mane = (() => { const g = new THREE.Group(); LI.headG.add(g); const r = rng(55); const tg = new THREE.SphereGeometry(1, 10, 8); tg.scale(0.085, 0.2, 0.07); tg.translate(0, 0.14, 0); const cols = [0x5a3418, 0x6e4220, 0x84542a, 0x4a2a14].map(c => M(c, { roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.3 }));
  for (let i = 0; i < 260; i++) { const a = r() * 6.28, ring = r(); const m = new THREE.Mesh(tg, cols[(r() * 4) | 0]); const z = 0.02 - ring * 0.36; const R = 0.2 + ring * 0.12;
    m.position.set(Math.cos(a) * R * 0.95, 0.06 + Math.sin(a) * R * 1.1, z); const out = V(Math.cos(a), Math.sin(a) * 1.1 - 0.15, -1.3 - ring).normalize(); m.quaternion.setFromUnitVectors(V(0, 1, 0), out); m.scale.setScalar(0.7 + r() * 0.6); m.castShadow = true; g.add(m); }
  return g; })();
{ const em = M(0xa06a34, { roughness: 0.8 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), em); e.scale.set(1, 1, 0.45); e.position.set(s * 0.13, 0.2, 0.04); LI.headG.add(e); } }
LI.tuft = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M(0x3a2212, { roughness: 0.9 })); LI.tuft.scale.set(1, 1, 1.6); LI.torso.add(LI.tuft);
function loewe({ pos = V(0, 0, 0), yaw = 0, walk = 0, amp = 0, head = 0, headY = 0, jaw = 0, T = 0, rear = 0, lie = 0, roll = 0, vis = true, s = 1 } = {}) { if (!vis) { poseDino(LI, { vis: false }); return; }
  poseDino(LI, { pos, yaw, walk, amp, head, headY, jaw, T, rear, roll, s });
  if (lie > 0) LI.legs.forEach(l => { l.hip.rotation.x = lerp(l.hip.rotation.x, l.front ? -1.35 : -1.1, lie); l.kn.rotation.x = lerp(l.kn.rotation.x, l.front ? 0.2 : 2.2, lie); l.an.rotation.x = lerp(l.an.rotation.x, l.front ? 1.2 : -1.0, lie); });
  const p = LI.bodyG.attributes.position; let x = 0, y = 0, z = 0; for (let j = 0; j < LI.SD; j++) { x += p.getX(j); y += p.getY(j); z += p.getZ(j); } LI.tuft.position.set(x / LI.SD, y / LI.SD, z / LI.SD - 0.04);
  if (lie > 0) { LI.root.position.y = 0; LI.torso.position.y = lerp(LI.torso.position.y, 0.3, lie); } else groundDino(LI); LI.root.updateMatrixWorld(true); }
const liPts = () => boxPts(LI);
const liHead = () => { LI.root.updateMatrixWorld(true); return LI.headG.localToWorld(V(0, LI.d.head.H * 0.3, LI.d.head.L * 0.5)); };
const liNose = () => { LI.root.updateMatrixWorld(true); return LI.headG.localToWorld(V(0, LI.d.head.H * 0.5, LI.d.head.L * 0.95)); };
// ---------- Skorpion ----------
const SC = (() => { const g = new THREE.Group(); scene.add(g); const m = M(0x5a4420, { roughness: 0.35 }); const s = new THREE.SphereGeometry(1, 14, 10);
  const add = (p, sc) => { const e = new THREE.Mesh(s, m); e.position.copy(p); e.scale.copy(sc); g.add(e); return e; };
  add(V(0, 0.02, 0), V(0.025, 0.012, 0.04)); add(V(0, 0.02, 0.04), V(0.02, 0.011, 0.02));
  for (let i = 0; i < 6; i++) { const a = -0.3 - i * 0.5; add(V(0, 0.03 + Math.sin(-a) * 0.04 + i * 0.012, -0.04 - Math.cos(a) * 0.012 * i - 0.01 * i), V(0.01, 0.01, 0.012)); }
  add(V(0, 0.105, -0.03), V(0.006, 0.006, 0.014)).rotation.x = 1;
  for (const sd of [-1, 1]) { add(V(sd * 0.03, 0.015, 0.075), V(0.006, 0.006, 0.025)).rotation.y = sd * 0.5; add(V(sd * 0.045, 0.015, 0.1), V(0.013, 0.009, 0.02)); for (let k = 0; k < 4; k++) add(V(sd * 0.035, 0.008, 0.02 - k * 0.018), V(0.028, 0.003, 0.003)).rotation.y = sd * (0.3 - k * 0.2); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; return g; })();
// Larven
const LARV = (() => { const g = new THREE.Group(); scene.add(g); const m = M(0xf0e2c0, { roughness: 0.4 }); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.035, 4, 8), m); l.rotation.z = Math.PI / 2 + (i - 2) * 0.3; l.position.set((i - 2) * 0.05, 0.015, (i % 2) * 0.03); g.add(l); } g.visible = false; return g; })();
// ---------- Bau: Erdhügel mit Loch an der Oberfläche ----------
const BURROW = (() => { const g = new THREE.Group(); scene.add(g); const geo = new THREE.TorusGeometry(0.45, 0.22, 12, 28); geo.rotateX(Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, Math.max(0, y) * (0.8 + 0.4 * vnoise(p.getX(i) * 5, 0, p.getZ(i) * 5))); } geo.computeVertexNormals();
  const ring = new THREE.Mesh(geo, M(0x8a6a44, { roughness: 1, bumpMap: scaleTex, bumpScale: 1 })); ring.receiveShadow = ring.castShadow = true; g.add(ring);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshBasicMaterial({ color: 0x0e0a06 })); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.03; g.add(hole); g.visible = false; return g; })();
// ---------- Erd-Querschnitt (unterirdischer Bau) ----------
const XZ = -40, XS_W = 16, XS_H = 5;
const xsTex = canvasTex(2048, 640, (g, w, h) => { const ppm = w / XS_W; const r = rng(901); const X = x => (x - 2.5 + XS_W / 2) * ppm, Y = y => -y * ppm;
  const lay = [['#7a5a38', 0, 0.35], ['#6a4a2c', 0.35, 1.4], ['#5a3e26', 1.4, 2.8], ['#4a3220', 2.8, 5]]; for (const [c, a, b] of lay) { g.fillStyle = c; g.fillRect(0, a * ppm, w, (b - a) * ppm + 2); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,20,10' : '150,120,80'},${0.15 + r() * 0.25})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 160; i++) { const v = 100 + r() * 60 | 0; g.fillStyle = `rgb(${v},${v - 10},${v - 25})`; g.beginPath(); g.ellipse(r() * w, (0.4 + r() * 4.5) * ppm, 4 + r() * 12, 3 + r() * 8, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = '#3a2614'; for (let i = 0; i < 26; i++) { let x = r() * w, y = 0; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 50; y += 10 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  // Tunnel: Eingang links oben, schräg hinab, Kammer rechts
  const T0 = [[-3.2, 0], [-2.2, -0.45], [-1, -1.05], [0.6, -1.35], [4.5, -1.35]]; g.lineCap = 'round'; g.lineJoin = 'round';
  const path = () => { g.beginPath(); g.moveTo(X(T0[0][0] + 2.5), Y(T0[0][1])); for (const [x, y] of T0) g.lineTo(X(x + 2.5), Y(y)); };
  g.strokeStyle = '#2e1e10'; g.lineWidth = 0.9 * ppm; path(); g.stroke(); g.strokeStyle = '#1a1008'; g.lineWidth = 0.72 * ppm; path(); g.stroke();
  const gr = g.createLinearGradient(0, Y(-0.9), 0, Y(-1.75)); gr.addColorStop(0, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(70,50,30,0.25)'); g.fillStyle = gr; g.fillRect(X(0.6 + 2.5), Y(-0.95), X(4.6 + 2.5) - X(0.6 + 2.5), 0.8 * ppm); });
const XS = (() => { const g = new THREE.Group(); scene.add(g); const face = new THREE.Mesh(new THREE.BoxGeometry(XS_W, XS_H, 1), [M(0x5a3e26), M(0x5a3e26), M(0x7a5a38), M(0x5a3e26), new THREE.MeshStandardMaterial({ map: xsTex, roughness: 1, bumpMap: xsTex, bumpScale: 2 }), M(0x5a3e26)]);
  face.position.set(2.5, -XS_H / 2 - 0.005, XZ - 0.5); face.receiveShadow = true; g.add(face); g.visible = false; return g; })();
// Tunnelboden (Welt): x relativ zur Mitte 2.5
const tunnelY = x => { const P = [[-3.2, 0], [-2.2, -0.45], [-1, -1.05], [0.6, -1.35], [4.5, -1.35]]; const u = x - 2.5; if (u <= P[0][0]) return 0; for (let i = 0; i < P.length - 1; i++) if (u <= P[i + 1][0]) return lerp(P[i][1], P[i + 1][1], (u - P[i][0]) / (P[i + 1][0] - P[i][0])) - 0.33; return -1.68; };
const CLIP = new THREE.Plane(V(0, 0, -1), XZ); renderer.localClippingEnabled = true;
function underground(on) { XS.visible = on; const cp = on ? [CLIP] : []; [ground.material, macro.material, FERNS.material, leafM, dryM, barkM, rockM].forEach(m => { m.clippingPlanes = cp; m.needsUpdate = true; }); }
// ---------- Partikel: Gestank, Erde ----------
function makeCloud(N, col, size, op = 0.8) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, color: col, size, transparent: true, depthWrite: false, opacity: op })); p.frustumCulled = false; p.visible = false; scene.add(p); const r = rng(N + 7); p.userData.v = Array.from({ length: N }, () => [r() - 0.5, r() - 0.5, r() - 0.5, r()]); return p; }
const STINK = makeCloud(380, 0xb8c83a, 0.32, 0.45), DIRT = makeCloud(260, 0x6a4a2a, 0.06, 0.95), ZZZ = null;
function stink(from, dir, T, k, len = 6) { STINK.visible = k > 0; if (k <= 0) return; const a = STINK.geometry.attributes.position.array; dir = dir.clone().normalize(); const sd = V(-dir.z, 0, dir.x);
  STINK.userData.v.forEach((v, i) => { const ph = (T * 0.5 + v[3]) % 1; const d = ph * len * Math.min(1, k * 1.4); const spr = 0.15 + ph * 2.2; const q = from.clone().addScaledVector(dir, d).addScaledVector(sd, v[0] * spr * 2).add(V(0, v[1] * spr + ph * 0.8, 0)); q.y = Math.max(0.1, q.y); a.set([q.x, q.y, q.z], i * 3); });
  STINK.geometry.attributes.position.needsUpdate = true; STINK.material.opacity = 0.5 * Math.min(1, k * 2); }
function dirt(from, T, k, up = V(0, 1, 0), back = V(0, 0, -1)) { DIRT.visible = k > 0; if (k <= 0) return; const a = DIRT.geometry.attributes.position.array;
  DIRT.userData.v.forEach((v, i) => { const ph = (T * 1.6 + v[3]) % 1; const q = from.clone().addScaledVector(back, ph * (0.6 + v[2] * 0.5) * 1.5).add(V(v[0] * 0.5 * ph, 0, 0)).addScaledVector(up, Math.sin(ph * Math.PI) * (0.35 + v[1] * 0.3)); a.set([q.x, q.y, q.z], i * 3); });
  DIRT.geometry.attributes.position.needsUpdate = true; }
{ const _h2 = hideNearGrass; hideNearGrass = function () { _h2(); if (XS.visible) for (const v of VEG) if (v.z > XZ - 1.5) v.o.visible = false; }; }
{ const _m = mood; mood = function (m) { if (m !== 'night') return _m(m); skyU.top.value.set(0x0a1430); skyU.hor.value.set(0x2c3c5e); sun.color.set(0x9ab0e0); sun.intensity = 1.5; hemi.intensity = 0.5; scene.fog.color.set(0x1e2a44); rim.color.set(0x9ab4f0); }; }
