// ---------- Basilisk: Schlange, die wächst (Länge, Rüstung, Krone, Steinblick, Giftatem) ----------
const SN_R = 150, SN_SD = 16;
const snBack = new THREE.Color(0x3d5a26), snDark = new THREE.Color(0x203214), snBelly = new THREE.Color(0xd9c98e), snGold = new THREE.Color(0x9a8a2a);
const snMat = M(0xffffff, { vertexColors: true, roughness: 0.55, bumpMap: scaleTex, bumpScale: 1.6 });
function snakeColor(c, u, a, Lb, armor) { const sa = Math.sin(a); c.copy(snBelly).lerp(snBack, sm(-0.55, -0.1, sa));
  // Rautenmuster auf dem Rücken
  const z = u * Lb / Math.max(0.6, Lb * 0.028), side = Math.cos(a); const dia = Math.abs(((z * 0.5) % 1) - 0.5) * 2; if (sa > -0.2 && Math.abs(Math.abs(side) - dia * 0.9) < 0.18) c.lerp(snDark, 0.75);
  if (sa > 0.8) c.lerp(snDark, 0.35); if (armor > 0 && sa > -0.1) c.lerp(snGold, 0.12 * armor * (0.5 + 0.5 * Math.sin(z * 3.1))); return c; }
function makeSnake() { const o = { root: new THREE.Group() }; scene.add(o.root); o.geo = tubeGeo(SN_R, SN_SD); o.body = new THREE.Mesh(o.geo, snMat); o.body.castShadow = true; o.body.receiveShadow = true; o.root.add(o.body);
  // Kopf: breit, runde Schnauze
  o.d = { col: 0x3d5a26, col2: 0xd9c98e, col3: 0x203214, stripe: 0, head: { L: 1, W: 0.62, H: 0.42, sn: 0.55, jw: 0.42, pitch: 0, teeth: 0 } };
  o.headG = new THREE.Group(); o.root.add(o.headG); o.headIn = new THREE.Group(); o.headG.add(o.headIn);
  const hm = M(0xffffff, { vertexColors: true, roughness: 0.5, bumpMap: scaleTex, bumpScale: 1.2 }); o.hm = hm;
  const up = headMesh(o.d.head, true, hm, o.d); up.position.z = -0.25; o.headIn.add(up); o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.02, -0.2); o.headIn.add(o.jaw); const lo = headMesh(o.d.head, false, hm, o.d); lo.position.z = -0.05; o.jaw.add(lo);
  // Augen (leuchten beim Steinblick)
  o.eyeM = M(0xf2c21a, { roughness: 0.15, emissive: 0x4a3000, emissiveIntensity: 1 }); o.eyes = [];
  for (const s of [-1, 1]) { const q = headProfD(o.d.head, true, 0.3); const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), o.eyeM); e.position.set(s * q.w * 0.86, q.top * 0.5 + 0.02, q.z - 0.25); o.headIn.add(e); o.eyes.push(e);
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.02), dpupM); pu.position.set(s * 0.075, 0, 0.0); e.add(pu); pu.rotation.y = s * Math.PI / 2;
    const br = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hm); br.geometry = new THREE.SphereGeometry(1, 10, 8); paintGeo(br.geometry, o.d, 0.9); br.scale.set(0.07, 0.035, 0.13); br.position.set(s * q.w * 0.8, q.top * 0.5 + 0.1, q.z - 0.25); o.headIn.add(br); }
  // Giftzähne + gespaltene Zunge
  o.fangs = [-1, 1].map(s => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 8), dtoothM); f.rotation.x = Math.PI + 0.25; f.position.set(s * 0.14, -0.06, 0.48); o.headIn.add(f); return f; });
  const tM = M(0xb0283a, { roughness: 0.4 }); o.tongue = new THREE.Group(); o.tongue.position.set(0, -0.04, 0.55); o.headIn.add(o.tongue); const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.3, 6), tM); tb.rotation.x = Math.PI / 2; tb.position.z = 0.15; o.tongue.add(tb);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.01, 0.12, 5), tM); f.rotation.set(Math.PI / 2, 0, 0); f.rotation.y = s * 0.35; f.position.set(s * 0.02, 0, 0.34); o.tongue.add(f); }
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
  o.eyeM.emissive.setRGB(0.3 + 1.2 * glow, 0.2 + 0.9 * glow, 0.02); o.eyeM.emissiveIntensity = 1 + 3 * glow;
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
const BABY = makeSnake();
// ---------- Mungo ----------
const MG = makeDino({ col: 0x7e6c52, col2: 0xb8a888, col3: 0x4a3c2c, stripe: 34, bump: 0.5, s: 1.7,
  keys: [[-0.8, 0.07, 0.012, 0.012], [-0.7, 0.055, 0.038, 0.038], [-0.54, 0.035, 0.052, 0.052], [-0.38, 0.02, 0.062, 0.062], [-0.22, 0.02, 0.088, 0.095], [-0.07, 0.03, 0.102, 0.112], [0.08, 0.035, 0.106, 0.116], [0.22, 0.035, 0.096, 0.106], [0.32, 0.07, 0.074, 0.08], [0.39, 0.12, 0.058, 0.064], [0.44, 0.16, 0.05, 0.056]],
  head: { L: 0.15, W: 0.078, H: 0.09, sn: 0.55, jw: 0.35, pitch: 0.15, teeth: 6 }, leg: { l1: 0.1, l2: 0.09, l3: 0.035, foot: 0.016, r: 0.03 }, hipW: 0.065,
  quad: { z: 0.3, y: -0.01, w: 0.06, leg: { l1: 0.1, l2: 0.095, l3: 0.012, foot: 0.015, r: 0.026 } }, arm: null });
{ const earM = M(0x6a5a44, { roughness: 0.8 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), earM); e.scale.set(1, 0.8, 0.45); e.position.set(s * 0.05, 0.065, 0.02); MG.headG.add(e); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), M(0x1a1410, { roughness: 0.3 })); nose.position.set(0, 0.022, 0.15); nose.scale.setScalar(1.6); MG.headG.add(nose); }
const _mb = new THREE.Box3(); let _mgFeet = null;
function mgGround() { if (!_mgFeet) { _mgFeet = []; MG.legs.forEach(l => l.ft.traverse(o => { if (o.isMesh) { o.geometry.computeBoundingBox(); _mgFeet.push(o); } })); }
  MG.root.position.y = 0; MG.root.updateMatrixWorld(true); let mn = 1e9; for (const o of _mgFeet) { _mb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); mn = Math.min(mn, _mb.min.y); } MG.root.position.y = -mn + 0.005; MG.root.updateMatrixWorld(true); }
// pose: air = Höhe über Boden (Sprung), pitch = Neigung des ganzen Körpers, shake = Abschütteln
function mungo({ pos = V(0, 0, 0), yaw = 0, walk = 0, amp = 0, head = 0, headY = 0, jaw = 0, T = 0, air = 0, pitch = 0, shake = 0, rear = 0, vis = true, s = 1 } = {}) { if (!vis) { poseDino(MG, { vis: false }); return; }
  poseDino(MG, { pos, yaw, walk, amp, head, headY: headY + shake * 0.5 * Math.sin(T * 40), jaw, T, roll: shake * 0.25 * Math.sin(T * 40), rear, s });
  if (air <= 0) mgGround(); MG.root.position.y += air; MG.root.rotation.x = pitch; MG.root.updateMatrixWorld(true); }
const mgPts = () => { MG.root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(MG.root); return [b.min, b.max, V(b.min.x, b.max.y, b.min.z), V(b.max.x, b.min.y, b.max.z)]; };
// ---------- Vögel ----------
const birdM = M(0x4a5a8a, { roughness: 0.7 }), birdM2 = M(0xe0d0a0, { roughness: 0.7 }), stoneM = M(0x8a8882, { roughness: 0.95, bumpMap: scaleTex, bumpScale: 0.6 }), beakM = M(0xe0a020);
function makeBird() { const g = new THREE.Group(); scene.add(g); const parts = [];
  const add = (geo, m, p, s) => { const x = new THREE.Mesh(geo, m); x.position.set(...p); if (s) x.scale.set(...s); x.castShadow = true; x.userData.m0 = m; parts.push(x); return x; };
  g.add(add(new THREE.SphereGeometry(0.1, 12, 8), birdM, [0, 0, 0], [0.8, 0.75, 1.3])); g.add(add(new THREE.SphereGeometry(0.07, 12, 8), birdM, [0, 0.07, 0.11]));
  g.add(add(new THREE.SphereGeometry(0.07, 10, 8), birdM2, [0, -0.03, 0.03], [0.85, 0.7, 1.1])); g.add(add(new THREE.ConeGeometry(0.02, 0.06, 6), beakM, [0, 0.065, 0.19], null)); parts[parts.length - 1].rotation.x = Math.PI / 2;
  g.add(add(new THREE.BoxGeometry(0.08, 0.01, 0.12), birdM, [0, 0.01, -0.16], null));
  g.wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.06, 0.03, 0); g.add(w); const m = add(new THREE.BoxGeometry(0.22, 0.012, 0.11), birdM, [s * 0.11, 0, 0], null); w.add(m); return w; });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), dpupM); e.position.set(s * 0.045, 0.09, 0.15); g.add(e); }
  g.parts = parts; g.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); g.visible = false; return g; }
function poseBird(b, { pos, yaw = 0, flap = 0, T = 0, stone = 0, roll = 0, pitch = 0, s = 1, vis = true }) { b.visible = vis; if (!vis) return; b.position.copy(pos); b.rotation.set(pitch, yaw, roll, 'YXZ'); b.scale.setScalar(s);
  b.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (flap > 0 ? Math.sin(T * 22 + i * 0) * 0.9 * flap : -0.1); });
  b.parts.forEach(m => { m.material = stone > 0.5 ? stoneM : m.userData.m0; }); }
const BIRDS = Array.from({ length: 10 }, makeBird);
// ---------- Kräuter (Raute, gelbe Blüten) ----------
const HERB = (() => { const g = new THREE.Group(); scene.add(g); const lm = M(0x6a8a4a, { roughness: 0.7, side: THREE.DoubleSide }), fm = M(0xe8d040, { roughness: 0.5, emissive: 0x201800 }); const r = rng(77);
  for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.01, 0.35 + r() * 0.2, 5), lm); const a = r() * 6.28, d = r() * 0.18; s.position.set(Math.cos(a) * d, 0.2, Math.sin(a) * d); s.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); g.add(s);
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), lm); lf.scale.set(1, 0.3, 1.6); lf.position.copy(s.position).add(V(0, 0.1 + r() * 0.15, 0)); g.add(lf); if (i % 2) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), fm); f.position.copy(s.position).add(V(0, 0.2 + r() * 0.08, 0)); g.add(f); } }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.visible = false; return g; })();
// Schutz-Aura um den Mungo
const AURA = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x7af06a, transparent: true, opacity: 0.18, depthWrite: false })); AURA.visible = false; scene.add(AURA);
// ---------- Giftwolke / Gifttropfen (Points) ----------
function makeCloud(N, col, size) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, color: col, size, transparent: true, depthWrite: false, opacity: 0.8 })); p.frustumCulled = false; p.visible = false; scene.add(p); const r = rng(N); p.userData.v = Array.from({ length: N }, () => [r() - 0.5, r() - 0.5, r() - 0.5, r()]); return p; }
const CLOUD = makeCloud(700, 0x8ad83a, 0.9), DRIP = makeCloud(40, 0x9af040, 0.035);
// Atemwolke: strömt aus dem Maul in Richtung dir, breitet sich aus
function breath(from, dir, T, k, len = 9) { CLOUD.visible = k > 0; if (k <= 0) return; const a = CLOUD.geometry.attributes.position.array; dir = dir.clone().normalize(); const sd = V(-dir.z, 0, dir.x);
  CLOUD.userData.v.forEach((v, i) => { const ph = (T * 0.45 + v[3]) % 1; const d = ph * len * Math.min(1, k * 1.5); const spr = 0.3 + ph * 3.2; const q = from.clone().addScaledVector(dir, d).addScaledVector(sd, v[0] * spr * 2).add(V(0, v[1] * spr * 0.8 + ph * 0.6 - from.y * 0.7 * ph, 0)); q.y = Math.max(0.15, q.y); a[i * 3] = q.x; a[i * 3 + 1] = q.y; a[i * 3 + 2] = q.z; });
  CLOUD.geometry.attributes.position.needsUpdate = true; CLOUD.material.opacity = 0.55 * Math.min(1, k * 2); }
function drips(from, T, k) { DRIP.visible = k > 0; if (k <= 0) return; const a = DRIP.geometry.attributes.position.array; DRIP.userData.v.forEach((v, i) => { const ph = (T * 0.9 + v[3]) % 1; a[i * 3] = from.x + v[0] * 0.08; a[i * 3 + 1] = from.y - ph * 0.6; a[i * 3 + 2] = from.z + v[2] * 0.08; }); DRIP.geometry.attributes.position.needsUpdate = true; }
// ---------- verdorrendes Gras rund um den Basilisken ----------
const WITHER = (() => { const N = 900, g = new THREE.ConeGeometry(0.05, 0.6, 4); g.translate(0, 0.3, 0); const im = new THREE.InstancedMesh(g, M(0xffffff, { roughness: 0.8, flatShading: true }), N); const r = rng(91); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); im.userData.d = [];
  for (let i = 0; i < N; i++) { const a = r() * 6.28, d = 2 + Math.sqrt(r()) * 11; im.userData.d.push([Math.cos(a) * d, Math.sin(a) * d, d, r()]); im.setColorAt(i, c.set(0x5a8a2a)); }
  im.castShadow = true; im.visible = false; scene.add(im); return im; })();
const _wg = new THREE.Color(0x5a8a2a), _wb = new THREE.Color(0x8a6a34);
function wither(center, dir, k, T) { WITHER.visible = true; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); dir = dir.clone().normalize();
  WITHER.userData.d.forEach(([x, z, d, rr], i) => { const p = V(center.x + x, 0, center.z + z); const fwd = V(x, 0, z).normalize().dot(dir); const front = d * (1.3 - fwd * 0.6); const dead = clamp((k * 14 - front) / 2.5);
    const sc = 0.6 + rr * 0.8; q.setFromEuler(new THREE.Euler(dead * (0.9 + rr * 0.5), rr * 6.28, 0)); m4.compose(p, q, V(sc, sc * (1 - 0.45 * dead), sc)); WITHER.setMatrixAt(i, m4); WITHER.setColorAt(i, c.copy(_wg).lerp(_wb, dead)); });
  WITHER.instanceMatrix.needsUpdate = true; WITHER.instanceColor.needsUpdate = true; }
// ---------- Steinblick: zwei Lichtstrahlen aus den Augen ----------
const BEAM = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.18, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe060, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.geometry.translate(0, 0.5, 0); m.visible = false; scene.add(m); return m; });
function beams(o, target, k) { BEAM.forEach((b, i) => { b.visible = k > 0; if (k <= 0) return; const e = snEyeW(o, i ? 1 : -1); const d = target.clone().sub(e); b.position.copy(e); b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); b.scale.set(1, d.length() * Math.min(1, k * 1.5), 1); b.material.opacity = 0.45 * Math.min(1, k * 2); }); }
// ---------- Hahnenei ----------
const EGG = (() => { const g = new THREE.Group(); scene.add(g); const em = M(0xf0e6d0, { roughness: 0.6, bumpMap: scaleTex, bumpScale: 0.2 }); const gg = new THREE.SphereGeometry(0.3, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), gb = new THREE.SphereGeometry(0.3, 24, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); const top = new THREE.Mesh(gg, em), bot = new THREE.Mesh(gb, em); top.scale.set(1, 1.35, 1); bot.scale.set(1, 1.05, 1); bot.position.y = 0.32; top.position.y = 0.32; g.add(top, bot); g.top = top;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.visible = false; return g; })();
