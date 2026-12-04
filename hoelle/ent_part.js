// ---------- Aufräumen der Bühne ----------
G.acacia.position.set(-7.5, 0, 6.5);
sav.children.forEach(m => { if (m.isMesh && m.geometry.type === 'CircleGeometry') { m.position.x = -16; m.position.z = 14; } });
sav.children.forEach(m => { if (m.isMesh && Math.hypot(m.position.x, m.position.z) < 9 && (m.geometry.type === 'ConeGeometry' || m.geometry.type === 'DodecahedronGeometry')) m.visible = false; });
// ---------- Loft-Geometrie (Querschnitte entlang z) ----------
const crm = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
// secs: [z, yc, w, up, dn]
function loft(secs, R = 40, SD = 26) { const n = secs.length - 1; const pos = [], idx = [];
  const at = u => { const f = u * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; const k = j => secs[Math.max(0, Math.min(n, j))]; return [0, 1, 2, 3, 4].map(c => crm(k(i - 1)[c], k(i)[c], k(i + 1)[c], k(i + 2)[c], t)); };
  for (let i = 0; i < R; i++) { const [z, yc, w, up, dn] = at(i / (R - 1)); for (let j = 0; j < SD; j++) { const a = j / SD * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); pos.push(Math.max(5e-4, w) * ca, yc + sa * Math.max(5e-4, sa > 0 ? up : dn), z); } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// Vertex-Farben: fn(x,y,z, nY) -> THREE.Color
function paintV(g, fn) { const p = g.attributes.position, nn = g.attributes.normal, c = new Float32Array(p.count * 3), col = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(col, p.getX(i), p.getY(i), p.getZ(i), nn ? nn.getY(i) : 0); c.set([col.r, col.g, col.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
const C_BACK = new THREE.Color(0x553824), C_SIDE = new THREE.Color(0x87603f), C_BELLY = new THREE.Color(0xb08c68), C_SNOUT = new THREE.Color(0x9a6c58), C_NOSE = new THREE.Color(0x4a2e26);
function hide(col, x, y, z, ny) { const n = fbm(x * 6 + 3, y * 6, z * 6, 3); col.copy(C_SIDE).lerp(C_BACK, clamp(ny * 1.2 + 0.1 + (n - 0.5) * 0.6)).lerp(C_BELLY, clamp(-ny * 1.3 - 0.35)); col.multiplyScalar(0.88 + 0.24 * n); }
// ---------- Entelodont ----------
const eboneM = new THREE.MeshStandardMaterial({ color: 0xeee4cc, roughness: 0.45 }), etoothM = new THREE.MeshPhysicalMaterial({ color: 0xf6f0de, roughness: 0.25, clearcoat: 0.6 });
const mouthM = new THREE.MeshStandardMaterial({ color: 0x5a1618, roughness: 0.6 }), tongM = new THREE.MeshStandardMaterial({ color: 0xb85a62, roughness: 0.5 }), eyeM = new THREE.MeshPhysicalMaterial({ color: 0x140c08, roughness: 0.05, clearcoat: 1 });
const emuscM = new THREE.MeshStandardMaterial({ color: 0xc8303a, emissive: 0x500810, roughness: 0.5 }), cableM = new THREE.MeshStandardMaterial({ color: 0xffd24a, emissive: 0x7a5a00, roughness: 0.4 });
const skullM = new THREE.MeshStandardMaterial({ color: 0xf2ead2, emissive: 0x3a3428, roughness: 0.5 });
const HEAD_U = [[-0.07, 0.05, 0.001, 0.001, 0.001], [-0.01, 0.06, 0.14, 0.15, 0.12], [0.12, 0.05, 0.2, 0.17, 0.13], [0.25, 0.03, 0.19, 0.15, 0.11], [0.4, 0.0, 0.145, 0.12, 0.085], [0.58, -0.02, 0.12, 0.1, 0.07], [0.74, -0.03, 0.11, 0.09, 0.07], [0.84, -0.03, 0.1, 0.085, 0.07], [0.88, -0.03, 0.07, 0.065, 0.055], [0.895, -0.03, 0.001, 0.001, 0.001]];
const JAW_L = [[-0.03, 0.0, 0.001, 0.001, 0.001], [0.02, -0.01, 0.12, 0.05, 0.11], [0.2, -0.02, 0.13, 0.05, 0.1], [0.4, -0.02, 0.1, 0.045, 0.075], [0.6, -0.01, 0.088, 0.04, 0.065], [0.76, 0.0, 0.08, 0.04, 0.06], [0.81, 0.0, 0.05, 0.03, 0.04], [0.82, 0.0, 0.001, 0.001, 0.001]];
const secW = (secs, z) => { for (let i = 0; i < secs.length - 1; i++) if (z >= secs[i][0] && z <= secs[i + 1][0]) { const k = (z - secs[i][0]) / (secs[i + 1][0] - secs[i][0]); return secs[i].map((v, c) => lerp(v, secs[i + 1][c], k)); } return secs[secs.length - 1]; };
function makeEnt(opt = {}) { const o = { root: new THREE.Group(), opt }; scene.add(o.root);
  const hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, bumpMap: scaleTex, bumpScale: 1.1 }); const upM = new THREE.MeshStandardMaterial({ color: 0x6e4a32, roughness: 0.92, bumpMap: scaleTex, bumpScale: 1 }), loM = new THREE.MeshStandardMaterial({ color: 0x4a3424, roughness: 0.9 }), hoofM = new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 0.55 });
  o.mats = [hm, upM, loM, hoofM]; o.hm = hm;
  const mesh = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; parent.add(x); return x; };
  // Körper (Pivot in Körpermitte)
  o.body = new THREE.Group(); o.body.position.set(0, 1.3, 0); o.root.add(o.body);
  const BODY = [[-1.25, 0.0, 0.001, 0.001, 0.001], [-1.13, 0.0, 0.2, 0.2, 0.22], [-0.9, -0.04, 0.3, 0.25, 0.3], [-0.5, -0.06, 0.33, 0.29, 0.33], [-0.1, -0.03, 0.36, 0.33, 0.37], [0.3, 0.03, 0.37, 0.38, 0.45], [0.6, 0.08, 0.33, 0.4, 0.48], [0.85, 0.12, 0.27, 0.32, 0.4], [1.02, 0.12, 0.18, 0.2, 0.25], [1.1, 0.12, 0.001, 0.001, 0.001]];
  o.torso = mesh(paintV(loft(BODY, 48, 30), hide), hm, o.body);
  // Buckel (wächst in Szene 3)
  { const p = o.torso.geometry.attributes.position; o.tBase = p.array.slice(); o.tDy = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); const q = secW(BODY, z); if (y > q[1]) o.tDy[i] = 0.14 * Math.exp(-Math.pow((z - 0.66) / 0.26, 2)) * Math.pow(clamp((y - q[1]) / Math.max(0.01, q[3])), 1.6); } o.humpV = 0; }
  // Röntgen: Nackenmuskel + Band
  o.musc = mesh(new THREE.SphereGeometry(1, 24, 16), emuscM, o.body, false); o.musc.position.set(0, 0.34, 0.62); o.musc.scale.set(0.2, 0.24, 0.42); o.musc.visible = false;
  o.cable = new THREE.Mesh(new THREE.BufferGeometry(), cableM); scene.add(o.cable); o.cable.visible = false;
  // Schwanz
  { const c = new THREE.CatmullRomCurve3([V(0, 0.18, -1.08), V(0, 0.08, -1.22), V(0, -0.2, -1.3), V(0, -0.45, -1.3)]); o.tail = new THREE.Group(); o.tail.position.set(0, 0.18, -1.08); o.body.add(o.tail);
    const t = mesh(new THREE.TubeGeometry(c, 16, 0.035, 8), upM, o.tail); t.position.set(0, -0.18, 1.08); const tf = mesh(new THREE.SphereGeometry(0.05, 10, 8), loM, o.tail); tf.position.set(0, -0.48, -0.22); tf.scale.set(0.8, 2, 0.8); }
  // Hals
  o.neck = new THREE.Group(); o.neck.position.set(0, 0.2, 0.82); o.body.add(o.neck);
  { const g = loft([[-0.25, 0, 0.001, 0.001, 0.001], [-0.15, 0, 0.25, 0.27, 0.33], [0.1, 0, 0.25, 0.27, 0.32], [0.35, 0.0, 0.21, 0.23, 0.26], [0.5, 0.0, 0.18, 0.2, 0.22], [0.58, 0.0, 0.001, 0.001, 0.001]], 30, 24); mesh(paintV(g, hide), hm, o.neck); }
  // Kopf
  o.head = new THREE.Group(); o.head.position.set(0, 0.02, 0.42); o.neck.add(o.head);
  const headCol = (c, x, y, z, ny) => { hide(c, x, y, z, ny); c.lerp(C_SNOUT, clamp((z - 0.45) / 0.3) * 0.7); };
  o.headMesh = mesh(paintV(loft(HEAD_U, 44, 30), headCol), hm, o.head);
  o.skull = mesh(loft(HEAD_U.map(s => [s[0] * 0.98 + 0.01, s[1], s[2] * 0.86, s[3] * 0.86, s[4] * 0.86]), 36, 22), skullM, o.head, false); o.skull.visible = false;
  // Nasenscheibe
  { const d = mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.04, 20), new THREE.MeshStandardMaterial({ color: 0x3a2420, roughness: 0.55 }), o.head); d.rotation.x = Math.PI / 2; d.position.set(0, -0.03, 0.885); o.mats.push(d.material);
    for (const s of [-1, 1]) { const n = mesh(new THREE.SphereGeometry(0.016, 10, 8), eyeM, o.head, false); n.position.set(s * 0.028, -0.025, 0.903); n.scale.set(0.8, 1.2, 0.4); } }
  // Augen, Brauen, Ohren
  o.eyes = []; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.027, 14, 10), eyeM, o.head, false); e.position.set(s * 0.162, 0.1, 0.27); o.eyes.push(e);
    const br = mesh(new THREE.SphereGeometry(1, 14, 10), hm, o.head); paintV(br.geometry, (c) => c.copy(C_BACK)); br.position.set(s * 0.15, 0.135, 0.27); br.scale.set(0.04, 0.025, 0.06);
    const ear = mesh(new THREE.ConeGeometry(0.05, 0.13, 10), upM, o.head); ear.position.set(s * 0.12, 0.2, 0.03); ear.rotation.set(-0.5, 0, -s * 0.45); ear.scale.z = 0.45; }
  // Knochenplatten (Wangen + Kinn) – wachsen in Szene 11
  o.flanges = []; const flG = new THREE.SphereGeometry(1, 18, 14); paintV(flG, (c, x, y, z, ny) => hide(c, x, y, z, ny * 0.5));
  for (const s of [-1, 1]) { const f = mesh(flG, hm, o.head); f.position.set(s * 0.19, -0.1, 0.2); f.userData.S = V(0.065, 0.12, 0.1); o.flanges.push(f); }
  // Unterkiefer
  o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.085, 0.08); o.head.add(o.jaw);
  o.jawMesh = mesh(paintV(loft(JAW_L, 36, 24), (c, x, y, z, ny) => { hide(c, x, y, z, ny); c.lerp(C_SNOUT, 0.35); }), hm, o.jaw);
  o.jawSkull = mesh(loft(JAW_L.map(s => [s[0], s[1], s[2] * 0.82, s[3] * 0.82, s[4] * 0.82])), skullM, o.jaw, false); o.jawSkull.visible = false;
  for (const s of [-1, 1]) { const f = mesh(flG, hm, o.jaw); f.position.set(s * 0.06, -0.09, 0.52); f.userData.S = V(0.045, 0.075, 0.065); o.flanges.push(f); }
  // Maul innen
  o.mouth = mesh(new THREE.SphereGeometry(1, 18, 12), mouthM, o.head, false); o.mouth.position.set(0, -0.09, 0.5); o.tongue = mesh(new THREE.SphereGeometry(1, 14, 10), tongM, o.jaw, false); o.tongue.position.set(0, 0.03, 0.45); o.tongue.scale.set(0.06, 0.02, 0.25);
  // Zähne: oben (Kopf), unten (Kiefer)
  o.teethF = []; o.teethB = [];
  const eTooth = (parent, kind, x, y, z, dir) => { let m; if (kind === 'c') { m = mesh(new THREE.ConeGeometry(0.022, 0.13, 10), etoothM, parent, false); m.position.set(x, y + dir * 0.05, z); m.rotation.x = dir > 0 ? 0.12 : Math.PI - 0.12; }
    else if (kind === 'i') { m = mesh(new THREE.ConeGeometry(0.012, 0.05, 8), etoothM, parent, false); m.position.set(x, y + dir * 0.018, z); m.rotation.x = dir > 0 ? 0.5 : Math.PI - 0.5; }
    else if (kind === 'p') { m = mesh(new THREE.ConeGeometry(0.022, 0.055, 4), etoothM, parent, false); m.scale.set(0.45, 1, 1.2); m.position.set(x, y + dir * 0.02, z); m.rotation.x = dir > 0 ? 0 : Math.PI; }
    else { m = mesh(new THREE.BoxGeometry(0.045, 0.035, 0.06), etoothM, parent, false); m.position.set(x, y + dir * 0.012, z); }
    (kind === 'm' ? o.teethB : o.teethF).push(m); return m; };
  for (const s of [-1, 1]) { const U = z => { const q = secW(HEAD_U, z); return [s * (q[2] - 0.03), q[1] - q[4] + 0.01]; };
    for (const z of [0.3, 0.37, 0.44]) { const [x, y] = U(z); eTooth(o.head, 'm', x, y, z, -1); } for (const z of [0.52, 0.59, 0.66]) { const [x, y] = U(z); eTooth(o.head, 'p', x, y, z, -1); }
    { const [x, y] = U(0.76); eTooth(o.head, 'c', s * 0.088, y, 0.76, -1); } for (const k of [0, 1]) eTooth(o.head, 'i', s * (0.022 + k * 0.03), -0.09, 0.855 - k * 0.012, -1);
    const L = z => { const q = secW(JAW_L, z); return [s * (q[2] - 0.028), q[1] + q[3] - 0.012]; };
    for (const z of [0.22, 0.29, 0.36]) { const [x, y] = L(z); eTooth(o.jaw, 'm', x, y, z, 1); } for (const z of [0.44, 0.51, 0.58]) { const [x, y] = L(z); eTooth(o.jaw, 'p', x, y, z, 1); }
    { const [x, y] = L(0.67); eTooth(o.jaw, 'c', s * 0.068, y, 0.67, 1); } for (const k of [0, 1]) eTooth(o.jaw, 'i', s * (0.018 + k * 0.026), 0.03, 0.775 - k * 0.012, 1); }
  // Beine (Weltgruppen in root-Koordinaten, per IK gestellt)
  const bone = (len, r0, r1, m, mass) => { const g = new THREE.Group(); o.root.add(g); const c = mesh(new THREE.CylinderGeometry(r1, r0, len, 12), m, g); c.position.y = -len / 2; const j = mesh(new THREE.SphereGeometry(r1 * 1.12, 12, 10), m, g); j.position.y = -len;
    if (mass) { const ms = mesh(new THREE.SphereGeometry(1, 20, 14), mass.m, g); ms.position.set(0, -len * mass.y, mass.z || 0); ms.scale.set(mass.sx, len * mass.sy, mass.sz); } return g; };
  o.legs = [];
  for (const [front, s] of [[1, -1], [1, 1], [0, -1], [0, 1]]) { const L = front ? { a: 0.47, b: 0.52, c: 0.34, J: V(s * 0.24, 1.36, 0.62), F: V(s * 0.24, 0, 0.7) } : { a: 0.5, b: 0.5, c: 0.36, J: V(s * 0.22, 1.36, -0.82), F: V(s * 0.23, 0, -0.86) };
    L.front = front; L.s = s;
    L.u = bone(L.a, 0.11, 0.085, upM, front ? { m: hm, y: 0.3, sy: 0.42, sx: 0.11, sz: 0.16, z: -0.01 } : { m: hm, y: 0.26, sy: 0.5, sx: 0.115, sz: 0.19, z: 0.03 });
    L.l = bone(L.b, 0.078, 0.056, front ? upM : loM, front ? { m: upM, y: 0.3, sy: 0.5, sx: 0.08, sz: 0.09 } : { m: upM, y: 0.25, sy: 0.45, sx: 0.075, sz: 0.1, z: -0.02 });
    L.k = bone(L.c, 0.05, 0.045, loM);
    // Huf: zwei Zehen + Afterklaue
    L.hoof = new THREE.Group(); o.root.add(L.hoof); { const f = mesh(new THREE.SphereGeometry(0.05, 12, 10), loM, L.hoof); f.position.y = 0.07; for (const t of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(1, 14, 10), hoofM, L.hoof); h.position.set(t * 0.03, 0.03, 0.035); h.scale.set(0.03, 0.035, 0.065); }
      const dc = mesh(new THREE.SphereGeometry(0.018, 8, 6), hoofM, L.hoof); dc.position.set(0, 0.1, -0.04); }
    paintV(L.u.children[2].geometry, hide); o.legs.push(L); }
  return o; }
const Y = V(0, -1, 0), _q = new THREE.Quaternion();
const setBone = (g, a, b) => { g.position.copy(a); g.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize()); };
function ik(J, Wp, a, b, sgn) { const d0 = Wp.clone().sub(J); const d = clamp(d0.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3); const u = d0.normalize(); const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); const p = V(1, 0, 0).cross(u).normalize(); return J.clone().addScaledVector(u, a * Math.cos(al)).addScaledVector(p, sgn * a * Math.sin(al)); }
const GAITS = { walk: { duty: 0.66, ph: [0.25, 0.75, 0, 0.5], lift: 0.16, bob: 0.025 }, trot: { duty: 0.45, ph: [0, 0.5, 0.5, 0], lift: 0.22, bob: 0.06 } };
const stepDist = (stride, gait = 'walk') => stride / GAITS[gait].duty; // Weg pro Gangzyklus
// o: pos, yaw, walk (Zyklen), stride, gait, neck (Nacken-Neigung +runter), head, headY, jaw, hump 0..1, flange 0..1, xray 0..1, T, vis, s, roll, pitch, chew, crouch, legs: Fuß-Offsets
function poseEnt(o, { pos = V(0, 0, 0), yaw = 0, walk = 0, stride = 0, gait = 'walk', neck = 0.35, head = 0.25, headY = 0, jaw = 0.08, hump = 1, flange = 1, xray = 0, T = 0, vis = true, s = 1, roll = 0, pitch = 0, crouch = 0, tail = 0, feet = null, skull = null } = {}) {
  o.root.visible = vis; o.cable.visible = false; if (!vis) return; o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const G2 = GAITS[gait]; const breath = Math.sin(T * 2.2) * 0.006;
  o.body.position.set(0, 1.3 - crouch * 0.18 - (stride > 0 ? G2.bob * Math.abs(Math.cos(walk * Math.PI * 2 * (gait === 'trot' ? 1 : 2))) : 0) + breath, 0); o.body.rotation.set(pitch + (stride > 0 ? 0.015 * Math.sin(walk * Math.PI * 4) : 0), 0, roll);
  if (Math.abs(o.humpV - hump) > 1e-4) { const p = o.torso.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, o.tBase[i * 3 + 1] + o.tDy[i] * hump); p.needsUpdate = true; o.torso.geometry.computeVertexNormals(); o.humpV = hump; }
  o.neck.rotation.set(neck + (stride > 0 ? 0.04 * Math.sin(walk * Math.PI * 4) : 0), headY * 0.4, 0); o.head.rotation.set(head, headY * 0.6, 0); o.jaw.rotation.x = jaw;
  o.mouth.scale.set(0.085, 0.03 + jaw * 0.16, 0.3); o.mouth.position.y = -0.09 - jaw * 0.08;
  o.flanges.forEach(f => { f.scale.copy(f.userData.S).multiplyScalar(Math.max(0.001, lerp(0.35, 1, flange))); });
  o.tail.rotation.set(0.15 + tail, 0, 0.18 * Math.sin(T * 2.1));
  // Röntgen
  const xr = xray > 0.01; o.mats.forEach(m => { if (m.transparent !== xr) { m.transparent = xr; m.needsUpdate = true; } m.opacity = 1 - 0.72 * xray; m.depthWrite = !xr; });
  o.skull.visible = o.jawSkull.visible = (skull ?? xray) > 0.01; o.musc.visible = false;
  // Beine
  o.root.updateMatrixWorld(true); const bm = new THREE.Matrix4().compose(o.body.position, o.body.quaternion, V(1, 1, 1)); const off = V(0, -1.3, 0);
  o.legs.forEach((L, i) => { const J = L.J.clone().add(off).applyMatrix4(bm); let F = L.F.clone(), c = L.front ? 0.06 : -0.1, lift = 0;
    if (stride > 0) { const u = ((walk + G2.ph[i]) % 1 + 1) % 1; if (u < G2.duty) F.z += stride * (0.5 - u / G2.duty); else { const v = (u - G2.duty) / (1 - G2.duty); F.z += stride * (-0.5 + ease(v)); lift = Math.sin(Math.PI * v); F.y += G2.lift * lift * (L.front ? 1 : 0.8); } }
    if (feet && feet[i]) F.add(feet[i]); if (crouch) { F.z += (L.front ? 0.12 : -0.08) * crouch; }
    c += (L.front ? 1.0 : 0.6) * lift; const P = F.clone().add(V(0, 0.07, 0)); const Wp = P.clone().add(V(0, Math.cos(c) * L.c, Math.sin(c) * L.c));
    const K = ik(J, Wp, L.a, L.b, L.front ? 1 : -1); setBone(L.u, J, K); setBone(L.l, K, Wp); setBone(L.k, Wp, P); L.hoof.position.copy(F); L.hoof.rotation.set(-0.9 * lift * (L.front ? 1 : 0.6), 0, 0); });
}
function showMuscle(o, k, T) { o.musc.visible = k > 0.01; o.musc.scale.set(0.2, 0.24, 0.4).multiplyScalar(Math.max(0.01, k) * (1 + 0.04 * Math.sin(T * 6))); o.musc.position.set(0, 0.3, 0.62);
  if (k > 0.01) { o.root.updateMatrixWorld(true); const a = o.body.localToWorld(V(0, 0.5, 0.6)), m = o.body.localToWorld(V(0, 0.48, 0.95)), b = o.head.localToWorld(V(0, 0.12, 0.0)); o.cable.geometry.dispose(); o.cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 20, 0.025 * k * o.root.scale.x, 8); o.cable.visible = true; } }
const entHead = (o, z = 0.45, y = 0) => { o.root.updateMatrixWorld(true); return o.head.localToWorld(V(0, y, z)); };
const ent = makeEnt(), rival = makeEnt(), herd = [0, 1, 2].map(() => makeEnt());
rival.hm.color.set(0xd8c8c0);
// ---------- Knochen ----------
function makeBone(L = 0.55, r = 0.035) { const g = new THREE.Group(); scene.add(g); g.halves = [];
  for (const s of [-1, 1]) { const h = new THREE.Group(); g.add(h); const sh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.1, L / 2, 12), eboneM); sh.rotation.z = Math.PI / 2; sh.position.x = s * L / 4; sh.castShadow = true; h.add(sh);
    for (const t of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(r * 1.6, 12, 10), eboneM); k.position.set(s * L / 2, t * r * 0.9, 0); k.castShadow = true; h.add(k); }
    const mw = new THREE.Mesh(new THREE.CircleGeometry(r * 0.75, 16), new THREE.MeshStandardMaterial({ color: 0xe8b83a, emissive: 0x6a4400, roughness: 0.5, side: THREE.DoubleSide })); mw.rotation.y = Math.PI / 2; mw.position.x = 0.001 * s; h.add(mw); h.marrow = mw; g.halves.push(h); }
  return g; }
function poseBone(g, { pos = V(0, 0, 0), q = null, yaw = 0, split = 0, vis = true, s = 1 } = {}) { g.visible = vis; if (!vis) return; g.position.copy(pos); if (q) g.quaternion.copy(q); else g.rotation.set(0, yaw, 0); g.scale.setScalar(s);
  g.halves.forEach((h, i) => { const sg = i ? 1 : -1; h.position.set(sg * split * 0.12, split * 0.02, 0); h.rotation.set(0, 0, sg * split * 0.5); h.marrow.visible = split > 0.01; }); }
const bones = [makeBone(), makeBone(0.4, 0.03), makeBone(0.45, 0.03)];
// Krümel
{ const n = 90; G.crumbs = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), eboneM, n); G.crumbs.castShadow = true; scene.add(G.crumbs); G.crumbs.frustumCulled = false; }
function crumbs(p, t, k) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Z = new THREE.Matrix4().makeScale(0, 0, 0); const r = rng(9); G.crumbs.visible = k > 0;
  for (let i = 0; i < 90; i++) { const v = V((r() - 0.5) * 2.2, 0.6 + r() * 1.6, (r() - 0.5) * 2.2); const tt = clamp(t) * 0.7; const pp = p.clone().addScaledVector(v, tt).add(V(0, -4.9 * tt * tt, 0)); if (pp.y < 0.01) pp.y = 0.01; q.setFromEuler(new THREE.Euler(i, i * 2, 0)); m4.compose(pp, q, V(1, 1, 1).multiplyScalar(0.012 + r() * 0.012)); G.crumbs.setMatrixAt(i, k > 0 ? m4 : Z); } G.crumbs.instanceMatrix.needsUpdate = true; }
// ---------- Kadaver (Ur-Kamel) mit Rippen ----------
G.carc = new THREE.Group(); scene.add(G.carc);
{ const cm = new THREE.MeshStandardMaterial({ color: 0x9a6a42, roughness: 0.9, bumpMap: scaleTex, bumpScale: 1 }); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), cm); b.scale.set(0.42, 0.3, 0.8); b.position.y = 0.3; b.castShadow = true; G.carc.add(b);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), cm); hd.scale.set(0.11, 0.12, 0.3); hd.position.set(0.15, 0.13, 1.15); hd.rotation.y = 0.4; hd.castShadow = true; G.carc.add(hd);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 0.6, 12), cm); nk.position.set(0.08, 0.18, 0.88); nk.rotation.set(Math.PI / 2 - 0.1, 0, -0.3); G.carc.add(nk);
  for (const [x, z, a] of [[0.35, 0.45, 1.3], [0.38, 0.25, 1.5], [0.3, -0.5, 1.4], [0.36, -0.7, 1.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.8, 8), cm); l.position.set(x + 0.35, 0.12, z); l.rotation.z = a; l.castShadow = true; G.carc.add(l); }
  const fl = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: 0xa82a2e, roughness: 0.55 })); fl.scale.set(0.3, 0.25, 0.45); fl.position.set(-0.2, 0.36, 0.05); G.carc.add(fl);
  for (let k = 0; k < 8; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 6, 16, Math.PI * 0.9), eboneM); r.position.set(-0.12, 0.3, -0.35 + k * 0.1); r.rotation.set(0, Math.PI / 2, 0.3); r.castShadow = true; G.carc.add(r); } }
// ---------- Hyaenodon (Raubtier) ----------
const hyoB = spotMat({ f: 7, bellyY: -0.6, base: 0x6a5a4a, cream: 0x9a8a72, spot: 0x2a221a, spots: 0.4 }), hyoL = spotMat({ f: 10, bellyY: -9, base: 0x4a3e32, spot: 0x2a221a, spots: 0.3 });
const hyos = [0, 1].map(() => makeQuad({ legL: 0.5, legR: 0.045, bodyL: 1.25, bodyW: 0.2, bodyH: 0.26, neckL: 0.28, neckR0: 0.15, neckR1: 0.12, headL: 0.42, headW: 0.12, headH: 0.12, snout: 0.35, tilt: 0, tailL: 0.5, tailX: -0.6, paw: true, roundEar: true, jaw: true, bodyMat: hyoB, neckMat: hyoB, legMat: hyoL, lowMat: hyoL, headMat: hyoL, earMat: hyoL, muzzle: 0x2a2018 }));
// ---------- Pferd, Schwein, Flusspferd ----------
const horseM = new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.75 }), horseL = new THREE.MeshStandardMaterial({ color: 0x3a261a, roughness: 0.8 });
const horse = makeQuad({ legL: 1.02, legR: 0.045, bodyL: 1.55, bodyW: 0.27, bodyH: 0.34, neckL: 0.68, neckR0: 0.17, neckR1: 0.1, headL: 0.55, headW: 0.1, headH: 0.13, snout: 0.45, tilt: 0, tailL: 0.7, mane: 'giraffe', bodyMat: horseM, legMat: horseM, lowMat: horseL, hoof: 0x1a1410, muzzle: 0x2a1a14 });
const pigM = new THREE.MeshStandardMaterial({ color: 0xf0a8a8, roughness: 0.7 });
const pig = makeQuad({ legL: 0.3, legR: 0.045, bodyL: 1.0, bodyW: 0.26, bodyH: 0.28, neckL: 0.12, neckR0: 0.2, neckR1: 0.17, headL: 0.32, headW: 0.15, headH: 0.15, snout: 0.15, tilt: 0, tailL: 0.12, bodyMat: pigM, legMat: pigM, lowMat: pigM, hoof: 0x8a5a50, muzzle: 0xe07c84 });
const hipM = new THREE.MeshStandardMaterial({ color: 0x6e5c66, roughness: 0.55 });
const hippo = makeQuad({ legL: 0.38, legR: 0.11, bodyL: 2.3, bodyW: 0.6, bodyH: 0.55, neckL: 0.15, neckR0: 0.42, neckR1: 0.38, headL: 0.8, headW: 0.3, headH: 0.28, snout: -0.1, tilt: 0, tailL: 0.2, roundEar: true, bodyMat: hipM, legMat: hipM, lowMat: hipM, hoof: 0x4a3a40, muzzle: 0x9a7a80, belly: 0xb08a8a });
// ---------- Wal (Skulptur auf Sockel) ----------
G.whale = new THREE.Group(); scene.add(G.whale);
{ const wm = new THREE.MeshStandardMaterial({ color: 0x4a5a6e, roughness: 0.4 }); const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector2(Math.max(0.001, 0.42 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.8) * (1 - 0.6 * t)), (t - 0.35) * 3.2)); }
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), wm); b.rotation.x = -Math.PI / 2; b.scale.y = 1; b.castShadow = true; G.whale.add(b); b.scale.set(1, 1, 0.8);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.5 })); bel.scale.set(0.3, 0.2, 1.1); bel.position.set(0, -0.2, 0.35); G.whale.add(bel);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), wm); f.scale.set(0.38, 0.04, 0.12); f.position.set(s * 0.42, -0.18, 0.45); f.rotation.set(0, s * 0.5, -s * 0.4); G.whale.add(f);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), wm); fl.scale.set(0.35, 0.03, 0.14); fl.position.set(s * 0.3, 0, -2.15); fl.rotation.y = s * 0.45; G.whale.add(fl);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), eyeM); e.position.set(s * 0.33, -0.05, 0.95); G.whale.add(e); }
  const mo = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.012, 6, 24, Math.PI * 0.6), new THREE.MeshStandardMaterial({ color: 0x1a1a22 })); mo.rotation.set(Math.PI / 2, 0, Math.PI * 0.2); mo.position.set(0, -0.12, 0.95); G.whale.add(mo); }
// Sockel
const plinth = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, 0.5, 9), new THREE.MeshStandardMaterial({ color: 0x9a8e78, roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.8, flatShading: true })); m.position.y = 0.25; m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
G.plinths = [plinth(), plinth()];
// ---------- Mensch ----------
function person(col) { const g = new THREE.Group(); scene.add(g); const jm = M(col), pm = M(0x3a3028), sk = M(0xd8a888); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.5, 4, 12), jm); b.position.y = 1.18; b.castShadow = true; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), sk); h.position.y = 1.7; h.castShadow = true; g.add(h);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), M(0x2a1c14)); hair.position.y = 1.71; g.add(hair);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.72, 4, 8), pm); l.position.set(s * 0.1, 0.44, 0); l.castShadow = true; g.add(l); const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.52, 4, 8), jm); a.position.set(s * 0.25, 1.15, 0); a.rotation.z = s * 0.08; a.castShadow = true; g.add(a);
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.22), M(0x2a2a2a)); sh.position.set(s * 0.1, 0.03, 0.04); g.add(sh); } return g; }
function M(color, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, o)); }
const human = person(0x2a5a9a);
// ---------- Futter: Wurzeln, Früchte, Nüsse ----------
G.food = new THREE.Group(); scene.add(G.food); G.foodK = [];
{ const r = rng(31); const add = (m, kind) => { m.castShadow = true; G.food.add(m); m.userData.kind = kind; G.foodK.push(m); return m; };
  const rootM = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.9 }), fruitM = new THREE.MeshStandardMaterial({ color: 0xe8782a, roughness: 0.45 }), nutM = new THREE.MeshStandardMaterial({ color: 0x6a4424, roughness: 0.7 }), meatM = new THREE.MeshStandardMaterial({ color: 0xa8303a, roughness: 0.5 });
  for (let i = 0; i < 4; i++) { const pts = [V(0, 0.02, 0)]; for (let k = 1; k < 5; k++) pts.push(V((r() - 0.5) * 0.1 + k * 0.08, 0.02 - k * 0.002, (r() - 0.5) * 0.12)); const m = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.022, 6), rootM), 'wurzel'); m.position.set(-0.75 + i * 0.12, 0, 0.3 + r() * 0.2); m.rotation.y = r() * 6; }
  for (let i = 0; i < 6; i++) { const m = add(new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), fruitM), 'frucht'); m.position.set(-0.1 + (r() - 0.5) * 0.4, 0.05, 0.75 + (r() - 0.5) * 0.3); }
  for (let i = 0; i < 9; i++) { const m = add(new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), nutM), 'nuss'); m.scale.set(1, 0.85, 1.25); m.position.set(0.55 + (r() - 0.5) * 0.35, 0.025, 0.45 + (r() - 0.5) * 0.3); }
  const aas = add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 1), meatM), 'aas'); aas.scale.set(1.3, 0.6, 1); aas.position.set(-0.85, 0.07, 1.1); }
// ---------- Alles verstecken ----------
function hideAll() { [ent, rival, ...herd].forEach(e => poseEnt(e, { vis: false })); bones.forEach(b => b.visible = false); G.crumbs.visible = false; G.carc.visible = false; [...hyos, horse, pig, hippo].forEach(q => poseQ(q, { vis: false })); G.whale.visible = false; G.plinths.forEach(p => p.visible = false); human.visible = false; G.food.visible = false; }
