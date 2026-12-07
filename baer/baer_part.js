// ---------- Bärenhund: Flusstal, Steppe, Raubtiere, Nashorn ----------
world.children.forEach(c => { if (c !== GRASS) c.visible = false; });
const G = {}; const garden = new THREE.Group(); scene.add(garden);
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8 }, o));
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 160 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
function sunAt2(p, ext = 6) { sun.position.copy(p).add(V(-30, 30, 22)); sun.target.position.copy(p); const c = sun.shadow.camera; if (c.right !== ext) { c.left = c.bottom = -ext; c.right = c.top = ext; c.updateProjectionMatrix(); } }
function mood(m) { const P = { day: [0x7fb0de, 0xeef0dc, 0xfff0d0, 3.2, 1.5, 0xd8e0d0], dawn: [0x8aa6cc, 0xf6d8b8, 0xffd4a0, 2.6, 1.35, 0xe8d4c0], dusk: [0x5a64a0, 0xf2a46a, 0xffa868, 2.6, 1.15, 0xd8a888] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); }
{ const c = new THREE.Color(), r = rng(8); for (let i = 0; i < GRASS_BASE.length; i++) { c.setHSL(0.24 + r() * 0.05, 0.45, 0.24 + r() * 0.14); GRASS.setColorAt(i, c); } GRASS.instanceColor.needsUpdate = true; }
// ---------- Loft-Geometrie (Querschnitte entlang z) ----------
const crm = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
function loft(secs, R = 40, SD = 26) { const n = secs.length - 1; const pos = [], idx = [];
  const at = u => { const f = u * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; const k = j => secs[Math.max(0, Math.min(n, j))]; return [0, 1, 2, 3, 4].map(c => crm(k(i - 1)[c], k(i)[c], k(i + 1)[c], k(i + 2)[c], t)); };
  for (let i = 0; i < R; i++) { const [z, yc, w, up, dn] = at(i / (R - 1)); for (let j = 0; j < SD; j++) { const a = j / SD * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); pos.push(Math.max(5e-4, w) * ca, yc + sa * Math.max(5e-4, sa > 0 ? up : dn), z); } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const secW = (secs, z) => { for (let i = 0; i < secs.length - 1; i++) if (z >= secs[i][0] && z <= secs[i + 1][0]) { const k = (z - secs[i][0]) / (secs[i + 1][0] - secs[i][0]); return secs[i].map((v, c) => lerp(v, secs[i + 1][c], k)); } return secs[z < secs[0][0] ? 0 : secs.length - 1]; };
function paintN(g, fn) { const p = g.attributes.position, nn = g.attributes.normal, c = new Float32Array(p.count * 3), col = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(col, p.getX(i), p.getY(i), p.getZ(i), nn.getX(i), nn.getY(i), nn.getZ(i)); c.set([col.r, col.g, col.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
// ---------- Reh ----------
const BODY = [[-0.5, 0.03, 0.001, 0.001, 0.001], [-0.47, 0.04, 0.075, 0.08, 0.09], [-0.4, 0.035, 0.125, 0.13, 0.15], [-0.3, 0.02, 0.145, 0.15, 0.17], [-0.15, 0.0, 0.14, 0.14, 0.16], [0.0, -0.01, 0.138, 0.13, 0.16], [0.15, 0.0, 0.142, 0.14, 0.18], [0.28, 0.02, 0.138, 0.15, 0.19], [0.38, 0.05, 0.112, 0.14, 0.16], [0.45, 0.08, 0.075, 0.1, 0.11], [0.48, 0.09, 0.001, 0.001, 0.001]];
const NECK = [[-0.08, 0, 0.001, 0.001, 0.001], [-0.04, 0, 0.085, 0.09, 0.115], [0.1, 0, 0.066, 0.07, 0.085], [0.24, 0, 0.054, 0.055, 0.062], [0.34, 0, 0.05, 0.05, 0.055], [0.37, 0, 0.001, 0.001, 0.001]];
const HEAD = [[-0.045, 0.005, 0.001, 0.001, 0.001], [-0.02, 0.01, 0.05, 0.056, 0.05], [0.04, 0.012, 0.061, 0.062, 0.052], [0.1, 0.0, 0.048, 0.047, 0.042], [0.16, -0.016, 0.034, 0.034, 0.032], [0.205, -0.026, 0.027, 0.027, 0.025], [0.228, -0.03, 0.02, 0.02, 0.019], [0.236, -0.03, 0.001, 0.001, 0.001]];
const PAL = { doe: { back: 0x7a4426, side: 0xa65e33, belly: 0xdcc8a8 }, buck: { back: 0x6e3c22, side: 0x9a5530, belly: 0xd8c4a2 }, fawn: { back: 0x8a4a24, side: 0xb06a34, belly: 0xe0cca8 } };
const C_WHITE = new THREE.Color(0xf4eee2), C_BLACK = new THREE.Color(0x141010), C_FACE = new THREE.Color(0x7a5a40);
const deerEyeM = new THREE.MeshPhysicalMaterial({ color: 0x0c0806, roughness: 0.05, clearcoat: 1 }), deerNoseM = new THREE.MeshPhysicalMaterial({ color: 0x141010, roughness: 0.3, clearcoat: 0.6 }), hoofM = M(0x1a1612, { roughness: 0.5 }), antM = M(0x7a6248, { roughness: 0.75, bumpMap: scaleTex, bumpScale: 1.5 }), antTipM = M(0xe8dcc0, { roughness: 0.5 });
function makeDeer(kind = 'doe') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const P = PAL[kind]; const CB = new THREE.Color(P.back), CS = new THREE.Color(P.side), CY = new THREE.Color(P.belly); const spots = kind === 'fawn';
  const coat = (col, x, y, z, nx, ny, nz, yc = 0) => { const n = fbm(x * 9 + 2, y * 9, z * 9, 3); col.copy(CS).lerp(CB, clamp(ny * 1.3 + 0.15 + (n - 0.5) * 0.5)).lerp(CY, clamp(-ny * 1.5 - 0.35)); col.multiplyScalar(0.9 + 0.2 * n); };
  const hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.5 }); o.hm = hm; const legM = new THREE.MeshStandardMaterial({ color: P.side, roughness: 0.9 }), lowM = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.side).multiplyScalar(0.8), roughness: 0.9 });
  const mesh = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; parent.add(x); return x; };
  o.body = new THREE.Group(); o.root.add(o.body);
  o.torso = mesh(paintN(loft(BODY, 52, 32), (col, x, y, z, nx, ny, nz) => { const yc = secW(BODY, z)[1]; coat(col, x, y, z, nx, ny, nz);
    const rump = clamp((-0.33 - z) * 10) * clamp(-nz * 1.6 - 0.1) * clamp(1 - Math.abs(y - yc + 0.02) * 5); col.lerp(C_WHITE, clamp(rump * 1.5));
    if (spots && ny > -0.35 && z > -0.42 && z < 0.4) { const ang = Math.atan2(y - yc, Math.abs(x)); for (const [r0, off] of [[0.35, 0], [0.75, 0.5], [1.15, 0.25]]) if (Math.abs(ang - r0) < 0.09) { const f = ((z * 16 + off) % 1 + 1) % 1; if (Math.abs(f - 0.5) < 0.17) col.lerp(C_WHITE, 0.85); } }
  }), hm, o.body);
  // Schwänzchen (kurz, im Spiegel versteckt)
  o.tail = mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 1 }), o.body); o.tail.position.set(0, 0.07, -0.49); o.tail.scale.set(0.8, 1.2, 0.6);
  // Hals
  o.neck = new THREE.Group(); o.neck.position.set(0, 0.1, 0.36); o.body.add(o.neck);
  mesh(paintN(loft(NECK, 30, 24), (col, x, y, z, nx, ny, nz) => { coat(col, x, y, z, nx, ny, nz); col.lerp(CY, clamp(-ny * 1.4 - 0.55) * 0.6); col.lerp(C_WHITE, clamp(-ny * 2 - 1.2) * clamp(1 - Math.abs(z - 0.28) * 12) * 0.8); }), hm, o.neck);
  // Kopf
  o.head = new THREE.Group(); o.head.position.set(0, 0, 0.33); o.neck.add(o.head);
  mesh(paintN(loft(HEAD, 40, 28), (col, x, y, z, nx, ny, nz) => { coat(col, x, y, z, nx, ny * 0.5 + 0.3, nz); col.lerp(C_FACE, clamp((z - 0.05) * 6) * 0.6);
    if (z > 0.19) col.lerp(C_BLACK, clamp((z - 0.19) * 40) * clamp(ny + 0.6)); if (z > 0.15 && z < 0.2 && ny < 0.2) col.lerp(C_WHITE, clamp(1 - Math.abs(z - 0.175) * 60)); if (z > 0.19 && ny < -0.4) col.lerp(C_WHITE, 0.8);
    const ex = Math.abs(x) - 0.052, ey = y - 0.02, ez = z - 0.055; const er = Math.hypot(ey, ez); if (er < 0.028 && Math.abs(x) > 0.03) col.lerp(new THREE.Color(0xc8b494), clamp((0.028 - er) * 60) * 0.5); }), hm, o.head);
  { const n = mesh(new THREE.SphereGeometry(0.024, 14, 10), deerNoseM, o.head); n.position.set(0, -0.026, 0.224); n.scale.set(0.95, 0.72, 0.55); for (const s of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(0.007, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 }), o.head, false); h.position.set(s * 0.011, -0.024, 0.242); } }
  o.eyes = []; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.0175, 16, 12), deerEyeM, o.head, false); e.position.set(s * 0.049, 0.022, 0.055); e.scale.set(0.8, 1, 1.15); o.eyes.push(e); const gl = mesh(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), e, false); gl.position.set(s * 0.0105, 0.007, 0.01);
    const lid = mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 18), new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.8 }), o.head, false); lid.position.copy(e.position); lid.rotation.y = s * Math.PI / 2; lid.scale.set(1.15, 1, 1); }
  // Ohren (groß, oval)
  o.ears = []; const earG = new THREE.SphereGeometry(1, 16, 12); earG.translate(0, 1, 0); const innG = earG.clone(); paintN(earG, (c, x, y, z, nx, ny, nz) => { c.copy(CB).lerp(C_BLACK, clamp((y - 1.75) * 3)); }); paintN(innG, (c, x, y) => c.set(0xcdb8a2).lerp(new THREE.Color(0x8a6a52), clamp((y - 1.2) * 1.2)));
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.036, 0.05, 0.005); o.head.add(g); const e = mesh(earG, hm, g); e.scale.set(0.032, 0.055, 0.01); const inn = mesh(innG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), g, false); inn.scale.set(0.024, 0.045, 0.006); inn.position.set(0, 0.008, 0.006); g.userData.s = s; o.ears.push(g); }
  // Geweih (Bock): Stange mit Vorder- und Hintersprosse, Rose
  if (kind === 'buck') { o.ant = new THREE.Group(); o.head.add(o.ant); for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.028, 0.055, 0.035); g.rotation.set(-0.25, 0, -s * 0.18); o.ant.add(g); const ped = mesh(new THREE.TorusGeometry(0.014, 0.006, 6, 14), antM, g); ped.rotation.x = Math.PI / 2;
      const main = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0.07, -0.01), V(s * 0.012, 0.14, 0.0), V(s * 0.008, 0.2, 0.02)]); mesh(new THREE.TubeGeometry(main, 16, 0.009, 7), antM, g); const tp = mesh(new THREE.SphereGeometry(0.007, 8, 6), antTipM, g); tp.position.copy(main.getPoint(1));
      for (const [u, d] of [[0.5, V(0, 0.04, 0.045)], [0.72, V(0, 0.03, -0.045)]]) { const p0 = main.getPoint(u); const c = new THREE.CatmullRomCurve3([p0, p0.clone().add(d.clone().multiplyScalar(0.5)), p0.clone().add(d)]); mesh(new THREE.TubeGeometry(c, 8, 0.0065, 6), antM, g); const t2 = mesh(new THREE.SphereGeometry(0.005, 6, 5), antTipM, g); t2.position.copy(p0.clone().add(d)); } } }
  // Beine (IK)
  const bone = (len, r0, r1, m, mass) => { const g = new THREE.Group(); o.root.add(g); const c = mesh(new THREE.CylinderGeometry(r1, r0, len, 12), m, g); c.position.y = -len / 2; const j = mesh(new THREE.SphereGeometry(r1 * 1.15, 12, 10), m, g); j.position.y = -len;
    if (mass) { const ms = mesh(new THREE.SphereGeometry(1, 20, 14), mass.m, g); ms.position.set(0, -len * mass.y, mass.z || 0); ms.scale.set(mass.sx, len * mass.sy, mass.sz); } return g; };
  const massM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }); const massG = paintN(new THREE.SphereGeometry(1, 20, 14), (c, x, y, z, nx, ny, nz) => coat(c, x * 0.1, y * 0.1, z * 0.1, nx, ny * 0.6 + 0.1, nz));
  o.legs = [];
  for (const [front, s] of [[1, -1], [1, 1], [0, -1], [0, 1]]) { const L = front ? { a: 0.22, b: 0.24, c: 0.17, J: V(s * 0.085, 0.64, 0.3), F: V(s * 0.085, 0, 0.31) } : { a: 0.25, b: 0.27, c: 0.2, J: V(s * 0.08, 0.68, -0.33), F: V(s * 0.08, 0, -0.36) }; L.front = front; L.s = s;
    L.u = bone(L.a, front ? 0.04 : 0.05, front ? 0.03 : 0.034, legM); { const ms = new THREE.Mesh(massG, massM); ms.castShadow = true; L.u.add(ms); ms.position.set(0, -L.a * (front ? 0.3 : 0.28), front ? 0.0 : 0.015); ms.scale.set(front ? 0.042 : 0.068, L.a * (front ? 0.5 : 0.68), front ? 0.058 : 0.105); }
    L.l = bone(L.b, front ? 0.026 : 0.03, front ? 0.019 : 0.02, front ? legM : lowM, front ? null : { m: legM, y: 0.25, sy: 0.4, sx: 0.035, sz: 0.045, z: -0.01 });
    L.k = bone(L.c, 0.016, 0.015, lowM);
    L.hoof = new THREE.Group(); o.root.add(L.hoof); { const f = mesh(new THREE.SphereGeometry(0.019, 10, 8), lowM, L.hoof); f.position.set(0, 0.04, -0.004); for (const t of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(1, 12, 8), hoofM, L.hoof); h.position.set(t * 0.009, 0.014, 0.012); h.scale.set(0.009, 0.016, 0.022); }
      const dc = mesh(new THREE.SphereGeometry(0.006, 6, 5), hoofM, L.hoof); dc.position.set(0, 0.045, -0.02); }
    o.legs.push(L); }
  o.mats = [hm, legM, lowM]; return o; }
const _Y = V(0, -1, 0);
const setBone = (g, a, b) => { g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, b.clone().sub(a).normalize()); };
function ik(J, Wp, a, b, sgn) { const d0 = Wp.clone().sub(J); const d = clamp(d0.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3); const u = d0.normalize(); const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); const p = V(1, 0, 0).cross(u).normalize(); return J.clone().addScaledVector(u, a * Math.cos(al)).addScaledVector(p, sgn * a * Math.sin(al)); }
const GAITS = { walk: { duty: 0.66, ph: [0.25, 0.75, 0, 0.5], lift: 0.1, bob: 0.012 }, trot: { duty: 0.45, ph: [0, 0.5, 0.5, 0], lift: 0.14, bob: 0.03 } };
const stepDist = (stride, gait = 'walk') => stride / GAITS[gait].duty;
// o: pos, yaw, s, walk (Zyklen), stride, gait, neck (Halsneigung: - = hoch), head (Kopfneigung: + = Nase runter), headY, ear, lie 0..1, jump {u 0..1 Flugphase}, pitch, roll, crouch, feet, T, vis
function poseDeer(o, { pos = V(0, 0, 0), yaw = 0, s = 1, walk = 0, stride = 0, gait = 'walk', neck = -0.9, head = 1.15, headY = 0, headR = 0, ear = 0, lie = 0, jump = 0, pitch = 0, roll = 0, crouch = 0, feet = null, T = 0, vis = true, ant = 1, blink = 0, tail = 0 } = {}) {
  o.root.visible = vis; if (!vis) return; o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const G2 = GAITS[gait]; const breath = Math.sin(T * 2.4) * 0.003; const lk = ease(lie);
  const bob = stride > 0 ? G2.bob * Math.abs(Math.cos(walk * Math.PI * 2 * (gait === 'trot' ? 1 : 2))) : 0;
  o.body.scale.set(1, lerp(1, 1.08, lk), lerp(1, 0.8, lk)); o.body.position.set(0, lerp(0.66, 0.19, lk) - crouch * 0.08 - bob + breath, 0); o.body.rotation.set(pitch + crouch * 0.12 + (stride > 0 ? 0.012 * Math.sin(walk * Math.PI * 4) : 0), 0, roll);
  o.neck.rotation.set(neck + (stride > 0 ? 0.04 * Math.sin(walk * Math.PI * 4) : 0), headY * 0.45, 0); o.head.rotation.set(head, headY * 0.55, headR);
  o.ears.forEach(g => { const sd = g.userData.s; g.rotation.set(-0.25 + 0.15 * ear, sd * 0.35, -sd * (0.55 + 0.35 * ear) + 0.06 * Math.sin(T * 1.7 + sd)); });
  o.eyes.forEach(e => e.scale.y = Math.max(0.1, 1 - blink)); if (o.ant) o.ant.scale.setScalar(Math.max(1e-3, ant)); o.tail.rotation.x = -tail;
  o.root.updateMatrixWorld(true); const bm = new THREE.Matrix4().compose(o.body.position, o.body.quaternion, V(1, 1, 1)); const off = V(0, -0.66, 0);
  o.legs.forEach((L, i) => { const J = L.J.clone().add(off).applyMatrix4(bm); let F = L.F.clone(), c = L.front ? 0.04 : -0.14, lift = 0;
    if (stride > 0) { const u = ((walk + G2.ph[i]) % 1 + 1) % 1; if (u < G2.duty) F.z += stride * (0.5 - u / G2.duty); else { const v = (u - G2.duty) / (1 - G2.duty); F.z += stride * (-0.5 + ease(v)); lift = Math.sin(Math.PI * v); F.y += G2.lift * lift; } }
    if (lk > 0) { const Fl = L.front ? V(L.s * 0.07, 0.0, 0.16) : V(L.s * 0.1, 0.0, -0.1); F.lerp(Fl, lk); c = lerp(c, L.front ? -1.5 : 1.45, lk); }
    if (jump > 0) { const Jt = L.front ? V(L.s * 0.08, 0.3 + crouch * 0, 0.36) : V(L.s * 0.08, 0.25, -0.62); const Jw = Jt.clone().add(off).applyMatrix4(bm); const k = Math.sin(Math.PI * clamp(jump)); F.lerp(Jw, k); c = lerp(c, L.front ? -1.6 : 0.6, k); }
    if (feet && feet[i]) F.add(feet[i]); if (crouch) F.z += (L.front ? 0.06 : -0.04) * crouch;
    c += (L.front ? 1.0 : 0.6) * lift; const P = F.clone().add(V(0, 0.035, 0)); const Wp = P.clone().add(V(0, Math.cos(c) * L.c, Math.sin(c) * L.c));
    const K = ik(J, Wp, L.a, L.b, L.front ? 1 : -1); setBone(L.u, J, K); setBone(L.l, K, Wp); setBone(L.k, Wp, P); L.hoof.position.copy(F); L.hoof.rotation.set(-0.9 * lift + (lk > 0 ? (L.front ? -1.3 : 1.2) * lk : 0), 0, 0); });
}
const deerHead = (o, z = 0.2, y = 0) => { o.root.updateMatrixWorld(true); return o.head.localToWorld(V(0, y, z)); };
const deerBody = (o, z = 0, y = 0) => { o.root.updateMatrixWorld(true); return o.body.localToWorld(V(0, y, z)); };
// ---------- Fell-Textur (kurze Striche als Bump) ----------
const furTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rng(17); for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * h, l = 3 + r() * 6, a = Math.PI / 2 + (r() - 0.5) * 0.6; g.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.25 + r() * 0.3})` : `rgba(0,0,0,${0.25 + r() * 0.3})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, 6);
// ---------- Flusstal: Kiesbank, Fluss, Steppe, Wald ----------
const RX0 = 3.4, RX1 = 6.8; // Fluss zwischen x = RX0 und RX1 (läuft entlang z)
const pebTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#a89a84'; g.fillRect(0, 0, w, h); const r = rng(23); for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, s = 2 + r() * 7; const v = 120 + r() * 100 | 0; g.fillStyle = `rgb(${v},${v - 8 | 0},${v - 22 | 0})`; g.beginPath(); g.ellipse(x, y, s, s * (0.6 + r() * 0.4), r() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(x + 1, y + 1.5, s, s * 0.5, 0, 0, 3.2); g.fill(); } }, 1);
const waterTex = canvasTex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#5f8c8a'); gr.addColorStop(0.15, '#3f6f80'); gr.addColorStop(0.5, '#2f5f74'); gr.addColorStop(0.85, '#3f6f80'); gr.addColorStop(1, '#5f8c8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng(5);
  for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 40; g.strokeStyle = `rgba(230,245,250,${0.12 + r() * 0.3})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 6, y + l / 2, x + (r() - .5) * 4, y + l); g.stroke(); } });
waterTex.wrapS = waterTex.wrapT = THREE.RepeatWrapping; waterTex.repeat.set(1, 30);
{ const gr = new THREE.Mesh(new THREE.PlaneGeometry(RX0 + 1.0, 240), M(0xffffff, { map: pebTex, roughness: 0.95 })); pebTex.wrapS = pebTex.wrapT = THREE.RepeatWrapping; pebTex.repeat.set(2, 100); gr.rotation.x = -Math.PI / 2; gr.position.set((RX0 - 1.0) / 2 - 0.05, 0.012, 0); gr.receiveShadow = true; garden.add(gr); G.bank = gr;
  const gr2 = gr.clone(); gr2.geometry = new THREE.PlaneGeometry(2.6, 240); gr2.position.set(RX1 + 1.25, 0.012, 0); garden.add(gr2);
  const wat = new THREE.Mesh(new THREE.PlaneGeometry(RX1 - RX0 + 0.3, 240), new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.12, metalness: 0.15, envMapIntensity: 1 })); wat.rotation.x = -Math.PI / 2; wat.position.set((RX0 + RX1) / 2, 0.03, 0); wat.receiveShadow = true; garden.add(wat); G.water = wat;
  // Gras auf Kiesbank und Fluss entfernen
  const Z0 = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < GRASS_BASE.length; i++) { const x = GRASS_BASE[i].elements[12]; if (x > -1.3 && x < RX1 + 2.7) { GRASS_BASE[i].copy(Z0); GRASS.setMatrixAt(i, Z0); } } GRASS.instanceMatrix.needsUpdate = true;
  // Kiesel + Felsbrocken
  const r = rng(61); const pe = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), M(0xffffff, { roughness: 0.85, flatShading: true }), 2600); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  for (let i = 0; i < 2600; i++) { const far = r() < 0.25; const x = far ? lerp(RX1 + 0.05, RX1 + 2.5, r()) : lerp(-1.4, RX0 + 0.1, Math.pow(r(), 0.8)); const z = (r() - 0.5) * 60; const s = 0.015 + Math.pow(r(), 4) * 0.07; q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3)); m4.compose(V(x, 0.012 + s * 0.25, z), q, V(s * 1.3, s * 0.6, s)); pe.setMatrixAt(i, m4); const v = 0.45 + r() * 0.4; col.setRGB(v, v * 0.96, v * 0.88); pe.setColorAt(i, col); }
  pe.receiveShadow = pe.castShadow = true; garden.add(pe);
  const rockM = M(0x8a8478, { roughness: 0.9, flatShading: true }); for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25 + r() * 0.45, 1), rockM); const side = r() < 0.5; b.position.set(side ? RX0 - 0.1 + r() * 0.4 : RX1 - 0.3 + r() * 0.5, 0.05, (r() - 0.5) * 50); if (Math.abs(b.position.z) < 4 && side) b.position.z += 8; b.scale.set(1.2, 0.55, 1); b.rotation.y = r() * 3; b.castShadow = b.receiveShadow = true; garden.add(b); } }
// ---------- Bäume ----------
const trunkM = M(0x5b4632, { roughness: 0.95, bumpMap: scaleTex, bumpScale: 1.5 }); const leafMs = [M(0x3d6b2a), M(0x4f7d32), M(0x2f5a24), M(0x5a8436)].map(m => (m.flatShading = true, m));
const cyl = (r0, r1, h, m, x, y, z, seg = 12, parent = garden) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; parent.add(c); return c; };
{ const r = rng(9);
  const tree = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); garden.add(t); cyl(0.14 * s, 0.24 * s, 3.6 * s, trunkM, 0, 1.8 * s, 0, 8, t);
    for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.0 + r() * 0.7) * s, 1), leafMs[k % 4]); b.position.set((r() - .5) * 2.6 * s, (3.6 + r() * 2.0) * s, (r() - .5) * 2.6 * s); b.castShadow = true; t.add(b); } return t; };
  const spruceM = M(0x2a4a26, { flatShading: true }), spruceM2 = M(0x335a2c, { flatShading: true });
  const spruce = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); garden.add(t); cyl(0.1 * s, 0.2 * s, 2 * s, trunkM, 0, 1 * s, 0, 7, t); for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.6 - k * 0.28) * s, 2.0 * s, 9), k % 2 ? spruceM : spruceM2); c.position.y = (1.6 + k * 1.05) * s; c.castShadow = true; t.add(c); } return t; };
  // Wald im Norden und jenseits des Flusses
  for (let i = 0; i < 90; i++) { const x = -22 + r() * 46, z = -11 - r() * 26; if (x > RX0 - 1.5 && x < RX1 + 1.5) continue; (r() < 0.55 ? spruce : tree)(x, z, 0.9 + r() * 0.6); }
  for (let i = 0; i < 60; i++) { const x = RX1 + 3.2 + r() * 20, z = -10 + r() * 40; (r() < 0.5 ? spruce : tree)(x, z, 0.9 + r() * 0.6); }
  // vereinzelte Bäume in der Steppe
  for (const [x, z, s] of [[-14, -6, 1.1], [-22, 4, 1.3], [-30, -3, 1.2], [-11, 10, 1.0], [-36, 9, 1.4]]) tree(x, z, s);
  // Büsche am Waldrand
  const bm = [M(0x34552a, { flatShading: true }), M(0x47682e, { flatShading: true })];
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + r() * 0.5, 1), bm[i % 2]); b.position.set(-20 + r() * 22, 0.3, -9.5 - r() * 1.6); b.scale.y = 0.75; b.castShadow = true; garden.add(b); }
  // Berge in der Ferne
  const mM = M(0x8a96a0, { flatShading: true, roughness: 1 }), snowM = M(0xf2f4f6, { flatShading: true });
  for (const [x, z, s] of [[-140, -40, 40], [-150, 20, 52], [-130, 70, 36], [-60, -150, 48], [20, -160, 58], [80, -140, 40]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(s * 1.4, s, 7), mM); m.position.set(x, s / 2 - 2, z); garden.add(m); const c = new THREE.Mesh(new THREE.ConeGeometry(s * 1.4 * 0.28, s * 0.28, 7), snowM); c.position.set(x, s - 2 - s * 0.14 + 0.1, z); garden.add(c); } }
// ---------- Steppe mit hohem Gras (westlich) ----------
const PL = { x0: -28, x1: -5.5, z0: -9, z1: 9 };
{ const r = rng(71); const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.014, 0, 0, 0.014, 0, 0, -0.009, 0.4, 0.04, 0.009, 0.4, 0.04, 0.0, 0.8, 0.14], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 52000; const im = new THREE.InstancedMesh(blade, M(0xffffff, { side: THREE.DoubleSide, roughness: 0.85 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  G.plBase = []; for (let i = 0; i < N; i++) { let x = lerp(PL.x0, PL.x1, r()); const z = lerp(PL.z0, PL.z1, r()); if (x > PL.x1 - 2 && r() < (x - PL.x1 + 2) / 2) x -= 2; q.setFromEuler(new THREE.Euler((r() - .5) * 0.5, r() * 6.3, (r() - .5) * 0.5)); const s = 0.9 + r() * 0.8;
    m4.compose(V(x, 0, z), q, V(s, 0.75 + r() * 0.5, s)); im.setMatrixAt(i, m4); G.plBase.push(m4.clone()); col.setHSL(0.11 + r() * 0.06, 0.42 + r() * 0.1, 0.42 + r() * 0.18); im.setColorAt(i, col); }
  im.receiveShadow = true; im.castShadow = false; garden.add(im); G.plain = im;
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(PL.x1 - PL.x0 + 2, PL.z1 - PL.z0 + 2), M(0x8a7a44, { roughness: 1 })); gp.rotation.x = -Math.PI / 2; gp.position.set((PL.x0 + PL.x1) / 2 - 1, 0.01, 0); gp.receiveShadow = true; garden.add(gp);
  // normales Gras über der Steppe ausblenden
  const Z0 = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < GRASS_BASE.length; i++) { const e = GRASS_BASE[i].elements; if (e[12] < PL.x1 + 0.5 && e[14] > PL.z0 - 1 && e[14] < PL.z1 + 1) { GRASS_BASE[i].copy(Z0); GRASS.setMatrixAt(i, Z0); } } GRASS.instanceMatrix.needsUpdate = true; }
// Gras zwischen Kamera (a) und Ziel (b) ausblenden; mehrere Ziele möglich
let plKey = ''; function plainClear(a, bs = [], w = 0.5) { if (bs && !Array.isArray(bs)) bs = [bs]; const key = a ? [a.x, a.z, w, ...bs.flatMap(b => [b.x, b.z])].map(v => v.toFixed(2)).join() : ''; if (key === plKey) return; plKey = key; const Z = new THREE.Matrix4().makeScale(0, 0, 0), e = new THREE.Vector3();
  for (let i = 0; i < G.plBase.length; i++) { const m = G.plBase[i]; let hide = false; if (a) { e.setFromMatrixPosition(m); for (const b of bs) { const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; const t = clamp(((e.x - a.x) * dx + (e.z - a.z) * dz) / L2); const px = a.x + dx * t - e.x, pz = a.z + dz * t - e.z; if (px * px + pz * pz < w * w && t < 0.9) { hide = true; break; } } } G.plain.setMatrixAt(i, hide ? Z : m); } G.plain.instanceMatrix.needsUpdate = true; }
// ---------- Raubtiere: Wolf ⇄ Bärenhund (Morph) und Braunbär ----------
// Querschnitte [z, yMitte, halbeBreite, oben, unten]
const CS = {
  amph: {
    body: [[-0.6, 0.05, 0.001, 0.001, 0.001], [-0.57, 0.05, 0.09, 0.09, 0.1], [-0.5, 0.05, 0.16, 0.15, 0.17], [-0.38, 0.03, 0.19, 0.17, 0.2], [-0.22, 0.0, 0.19, 0.16, 0.21], [-0.05, -0.01, 0.2, 0.16, 0.23], [0.12, 0.0, 0.215, 0.18, 0.25], [0.27, 0.03, 0.22, 0.2, 0.25], [0.4, 0.06, 0.19, 0.18, 0.21], [0.5, 0.09, 0.13, 0.13, 0.14], [0.55, 0.1, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.15, 0.15, 0.17], [0.06, 0, 0.135, 0.13, 0.15], [0.18, 0, 0.115, 0.11, 0.12], [0.26, 0, 0.1, 0.1, 0.1], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.03, 0.085, 0.085, 0.06], [-0.04, 0.035, 0.115, 0.11, 0.07], [0.03, 0.025, 0.105, 0.09, 0.06], [0.09, 0.005, 0.08, 0.07, 0.045], [0.16, -0.008, 0.064, 0.056, 0.036], [0.23, -0.014, 0.055, 0.046, 0.03], [0.275, -0.018, 0.045, 0.036, 0.026], [0.292, -0.02, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.068, 0.001, 0.001, 0.001], [-0.01, -0.068, 0.075, 0.018, 0.04], [0.06, -0.068, 0.07, 0.018, 0.038], [0.15, -0.066, 0.056, 0.016, 0.03], [0.24, -0.062, 0.044, 0.014, 0.024], [0.278, -0.06, 0.034, 0.012, 0.018], [0.29, -0.06, 0.001, 0.001, 0.001]] },
  wolf: {
    body: [[-0.6, 0.06, 0.001, 0.001, 0.001], [-0.57, 0.06, 0.07, 0.07, 0.07], [-0.5, 0.06, 0.11, 0.11, 0.11], [-0.38, 0.05, 0.12, 0.12, 0.12], [-0.22, 0.03, 0.115, 0.11, 0.11], [-0.05, 0.0, 0.12, 0.11, 0.14], [0.12, 0.0, 0.135, 0.13, 0.2], [0.27, 0.03, 0.135, 0.15, 0.21], [0.4, 0.06, 0.12, 0.13, 0.16], [0.5, 0.09, 0.09, 0.1, 0.1], [0.55, 0.1, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.11, 0.12, 0.14], [0.06, 0, 0.095, 0.1, 0.11], [0.18, 0, 0.08, 0.085, 0.085], [0.26, 0, 0.07, 0.075, 0.07], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.03, 0.07, 0.075, 0.05], [-0.04, 0.035, 0.09, 0.09, 0.06], [0.03, 0.02, 0.08, 0.07, 0.05], [0.09, 0.0, 0.055, 0.05, 0.038], [0.16, -0.012, 0.042, 0.04, 0.03], [0.23, -0.018, 0.036, 0.034, 0.025], [0.275, -0.022, 0.03, 0.028, 0.021], [0.292, -0.024, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.066, 0.001, 0.001, 0.001], [-0.01, -0.066, 0.062, 0.016, 0.034], [0.06, -0.064, 0.052, 0.016, 0.03], [0.15, -0.062, 0.038, 0.014, 0.024], [0.24, -0.058, 0.03, 0.012, 0.018], [0.278, -0.056, 0.024, 0.01, 0.014], [0.29, -0.056, 0.001, 0.001, 0.001]] },
  bear: {
    body: [[-0.6, 0.02, 0.001, 0.001, 0.001], [-0.57, 0.03, 0.12, 0.12, 0.12], [-0.5, 0.04, 0.19, 0.18, 0.19], [-0.38, 0.03, 0.22, 0.2, 0.22], [-0.22, 0.0, 0.22, 0.19, 0.23], [-0.05, -0.01, 0.22, 0.19, 0.24], [0.12, 0.01, 0.225, 0.23, 0.25], [0.27, 0.04, 0.215, 0.26, 0.24], [0.4, 0.06, 0.18, 0.2, 0.2], [0.5, 0.08, 0.12, 0.13, 0.13], [0.55, 0.09, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.16, 0.17, 0.17], [0.06, 0, 0.145, 0.145, 0.15], [0.18, 0, 0.125, 0.12, 0.12], [0.26, 0, 0.11, 0.1, 0.1], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.035, 0.095, 0.095, 0.07], [-0.04, 0.04, 0.125, 0.12, 0.08], [0.03, 0.025, 0.11, 0.09, 0.065], [0.09, 0.0, 0.075, 0.062, 0.05], [0.15, -0.01, 0.058, 0.05, 0.04], [0.2, -0.014, 0.05, 0.044, 0.034], [0.232, -0.016, 0.042, 0.036, 0.028], [0.245, -0.018, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.072, 0.001, 0.001, 0.001], [-0.01, -0.072, 0.08, 0.018, 0.042], [0.06, -0.07, 0.068, 0.018, 0.036], [0.14, -0.066, 0.05, 0.016, 0.028], [0.2, -0.062, 0.04, 0.014, 0.022], [0.232, -0.06, 0.03, 0.012, 0.016], [0.242, -0.06, 0.001, 0.001, 0.001]] } };
// Fellfarbe: Vertexfarbe = Helligkeitsmuster, Materialfarbe = Tönung (lässt sich morphen)
const TINT = { wolf: new THREE.Color(0x9c968c), amph: new THREE.Color(0xa47a52), bear: new THREE.Color(0x8a5a34) };
const PAT = { wolf: { back: 0.42, side: 0.72, belly: 1.0 }, amph: { back: 0.48, side: 0.74, belly: 0.98 }, bear: { back: 0.78, side: 0.72, belly: 0.55 } };
function morphLoft(a, b, R, SD) { const g = loft(a, R, SD); if (b) { const g2 = loft(b, R, SD); const pa = g.attributes.position.array, pb = g2.attributes.position.array, na = g.attributes.normal.array, nb = g2.attributes.normal.array;
    g.morphAttributes.position = [new THREE.Float32BufferAttribute(pb.map((v, i) => v - pa[i]), 3)]; g.morphAttributes.normal = [new THREE.Float32BufferAttribute(nb.map((v, i) => v - na[i]), 3)]; g.morphTargetsRelative = true; } return g; }
const carnEyeM = new THREE.MeshPhysicalMaterial({ color: 0x2a1606, roughness: 0.05, clearcoat: 1 }), carnNoseM = new THREE.MeshPhysicalMaterial({ color: 0x121010, roughness: 0.35, clearcoat: 0.6 }), cClawM = M(0x2a241e, { roughness: 0.4 }), cToothM = M(0xf2ead6, { roughness: 0.35 }), cGumM = M(0x7a2a2a, { roughness: 0.6 }), cMouthM = M(0x4a1414, { roughness: 0.8 }), cTongueM = M(0xb85060, { roughness: 0.5 });
// kind: 'amph' (morpht Wolf → Bärenhund) oder 'bear'
function makeCarn(kind = 'amph') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const A = kind === 'amph' ? CS.wolf : CS.bear, B = kind === 'amph' ? CS.amph : null; const P = PAT[kind === 'amph' ? 'wolf' : 'bear'];
  const pat = (col, x, y, z, nx, ny, nz, faceK = 0) => { const n = fbm(x * 7 + 3, y * 7, z * 7, 3); let v = lerp(P.side, P.back, clamp(ny * 1.4 + 0.2 + (n - 0.5) * 0.6)); v = lerp(v, P.belly, clamp(-ny * 1.6 - 0.3)); v *= 0.88 + 0.24 * n; col.setRGB(v, v, v); };
  const tint = TINT[kind === 'amph' ? 'wolf' : 'bear'].clone(); o.tint = tint;
  const hm = new THREE.MeshStandardMaterial({ vertexColors: true, color: tint, roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }); o.hm = hm;
  const legM = new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(kind === 'bear' ? 0.62 : 0.66), roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }), lowM = new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(kind === 'bear' ? 0.5 : 0.6), roughness: 0.92, bumpMap: furTex, bumpScale: 1 }); o.legM = legM; o.lowM = lowM;
  const mesh = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; parent.add(x); return x; };
  o.morphs = [];
  const mm = (secA, secB, R, SD, paint, parent) => { const g = morphLoft(secA, secB, R, SD); paintN(g, paint); const x = mesh(g, hm, parent); if (secB) o.morphs.push(x); return x; };
  o.body = new THREE.Group(); o.root.add(o.body);
  mm(A.body, B && B.body, 56, 34, (c, x, y, z, nx, ny, nz) => pat(c, x, y, z, nx, ny, nz), o.body);
  // Hals + Kopf
  o.neck = new THREE.Group(); o.neck.position.set(0, 0.09, 0.42); o.body.add(o.neck);
  mm(A.neck, B && B.neck, 30, 26, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, ny, nz); if (kind !== 'bear') c.multiplyScalar(lerp(1, 1.15, clamp(-ny * 2 - 0.4))); }, o.neck);
  o.head = new THREE.Group(); o.head.position.set(0, 0.01, 0.25); o.neck.add(o.head);
  mm(A.head, B && B.head, 44, 30, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, ny * 0.6 + 0.25, nz); if (kind !== 'bear') { c.multiplyScalar(lerp(1, 1.25, clamp(-ny * 2.5 - 0.2) * clamp((z - 0.05) * 6))); c.multiplyScalar(lerp(1, 0.7, clamp((z - 0.2) * 12) * clamp(ny + 0.3))); } else c.multiplyScalar(lerp(1, 1.18, clamp((z - 0.12) * 8))); }, o.head);
  { const n = mesh(new THREE.SphereGeometry(0.03, 14, 10), carnNoseM, o.head); const zt = kind === 'bear' ? 0.24 : 0.288; n.position.set(0, -0.012, zt - 0.004); n.scale.set(1.15, 0.75, 0.7); o.nose = n; for (const s of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 }), n, false); h.position.set(s * 0.012, -0.006, 0.022); } }
  o.eyes = []; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.016, 14, 10), carnEyeM, o.head, false); e.position.set(s * 0.066, 0.05, 0.05); o.eyes.push(e); const gl = mesh(new THREE.SphereGeometry(0.0032, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), e, false); gl.position.set(s * 0.006, 0.007, 0.011);
    const lid = mesh(new THREE.TorusGeometry(0.0165, 0.004, 6, 18), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.8 }), o.head, false); lid.position.copy(e.position); lid.rotation.y = s * 1.2; }
  // Ohren
  o.ears = []; const earG = new THREE.SphereGeometry(1, 14, 10); earG.translate(0, 1, 0); { const pa = earG.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setX(i, pa.getX(i) * (1.25 - 0.58 * y)); } earG.computeVertexNormals(); } paintN(earG, (c, x, y) => { const v = 0.55 - clamp((y - 1.5) * 0.5) * 0.2; c.setRGB(v, v, v); });
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.06, 0.1, -0.05); o.head.add(g); const e = mesh(earG, hm, g); g.userData.s = s; g.userData.e = e; o.ears.push(g); const inn = mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5a4234, roughness: 1 }), e, false); inn.position.set(0, 1.0, 0.45); inn.scale.set(0.7, 0.75, 0.5); }
  // Kiefer (aufklappbar) mit Zähnen, Zunge
  o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.04, -0.02); o.head.add(o.jaw);
  const jsA = A.jaw.map(r => [r[0] + 0.02, r[1] + 0.045, r[2], r[3], r[4]]), jsB = B && B.jaw.map(r => [r[0] + 0.02, r[1] + 0.045, r[2], r[3], r[4]]);
  mm(jsA, jsB, 30, 22, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, -0.4, nz); if (kind !== 'bear') c.multiplyScalar(1.15); }, o.jaw);
  const mi = mesh(new THREE.SphereGeometry(1, 16, 10), cMouthM, o.head, false); mi.position.set(0, -0.055, 0.12); mi.scale.set(0.045, 0.018, 0.15); o.mouthIn = mi;
  const tg = mesh(new THREE.SphereGeometry(1, 14, 8), cTongueM, o.jaw, false); tg.position.set(0, -0.018, 0.13); tg.scale.set(0.034, 0.01, 0.12);
  o.teeth = { up: [], lo: [], molUpS: [], molUpF: [], molLoS: [], molLoF: [] };
  const zt = kind === 'bear' ? 0.23 : 0.27;
  for (const s of [-1, 1]) { // Eckzähne
    const cu = mesh(new THREE.ConeGeometry(0.0085, 0.05, 8), cToothM, o.head, false); cu.position.set(s * secW(A.head, zt - 0.03)[2] * 0.6, -0.055, zt - 0.03); cu.rotation.x = Math.PI; o.teeth.up.push(cu);
    const cl = mesh(new THREE.ConeGeometry(0.0075, 0.042, 8), cToothM, o.jaw, false); cl.position.set(s * 0.026, 0.0, zt - 0.025 + 0.02); o.teeth.lo.push(cl);
    for (let k = 0; k < 3; k++) { const ti = mesh(new THREE.BoxGeometry(0.007, 0.016, 0.006), cToothM, o.head, false); ti.position.set(s * (0.005 + k * 0.007), -0.046, zt - 0.008 - k * 0.004); }
    // Backenzähne: spitz (Wolf) ⇄ breit und flach (Bärenhund)
    for (let k = 0; k < 4; k++) { const z = lerp(0.19, 0.07, k / 3) * (zt / 0.27); const x = s * (secW(A.head, z)[2] * 0.55);
      const su = mesh(new THREE.ConeGeometry(0.009, 0.024, 4), cToothM, o.head, false); su.position.set(x, -0.048, z); su.rotation.set(Math.PI, 0.78, 0); su.scale.set(1, 1, 1.6); o.teeth.molUpS.push(su);
      const fu = mesh(new THREE.BoxGeometry(0.02, 0.014, 0.024), cToothM, o.head, false); fu.position.set(x, -0.047, z); o.teeth.molUpF.push(fu);
      const sl = mesh(new THREE.ConeGeometry(0.0085, 0.022, 4), cToothM, o.jaw, false); sl.position.set(x * 0.92, 0.0, z + 0.02); sl.rotation.y = 0.78; sl.scale.set(1, 1, 1.6); o.teeth.molLoS.push(sl);
      const fl = mesh(new THREE.BoxGeometry(0.018, 0.014, 0.022), cToothM, o.jaw, false); fl.position.set(x * 0.92, -0.004, z + 0.02); o.teeth.molLoF.push(fl); }
  }
  if (kind === 'bear') [...o.teeth.molUpS, ...o.teeth.molLoS].forEach(t => t.visible = false);
  // Schwanz: Kette aus Segmenten
  { const NR = 16, NS = 12; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NR * NS + 1) * 3), 3)); const idx = [];
    for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS; idx.push(a, a + NS, b, b, a + NS, b + NS); } for (let j = 0; j < NS; j++) idx.push((NR - 1) * NS + j, NR * NS, (NR - 1) * NS + (j + 1) % NS); g.setIndex(idx);
    o.tailG = g; o.tailNR = NR; o.tailNS = NS; const t = mesh(g, legM, o.body); t.frustumCulled = false; o.tailMesh = t; }
  // Beine (IK) – Knochen mit variabler Länge und Dicke
  const sphG = new THREE.SphereGeometry(1, 16, 12);
  const cap = (t, e) => Math.sqrt(1 - Math.pow(1 - Math.min(1, t / e), 2));
  const lathe = f => { const pts = []; for (let i = 24; i >= 0; i--) { const t = i / 24; pts.push(new THREE.Vector2(Math.max(1e-3, f(t) * cap(t, 0.12) * cap(1 - t, 0.1)), -t)); } const g = new THREE.LatheGeometry(pts, 18); paintN(g, (c, x, y, z, nx, ny, nz) => { const v = 0.95 + 0.1 * fbm(x * 9, y * 9, z * 9, 2); c.setRGB(v, v, v); }); return g; };
  const PROF = { fu: t => 1.0 - 0.32 * t + 0.18 * Math.sin(Math.PI * clamp(t * 1.4)), fl: t => 1.0 - 0.45 * t + 0.12 * Math.sin(Math.PI * clamp(t * 2)), hu: t => 1.0 - 0.45 * t + 0.1 * Math.sin(Math.PI * clamp(t * 1.6)), hl: t => 1.0 - 0.5 * t + 0.14 * Math.sin(Math.PI * clamp(t * 2.2)), lo: t => 1.0 - 0.15 * t };
  const segG = {}; for (const k in PROF) segG[k] = lathe(PROF[k]);
  const seg = (k, m) => { const g = new THREE.Group(); o.root.add(g); const c = mesh(segG[k], m, g); return { g, c }; };
  const segM = new THREE.MeshStandardMaterial({ vertexColors: true, color: tint, roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }); o.segM = segM;
  o.legs = [];
  for (const [front, s] of [[1, -1], [1, 1], [0, -1], [0, 1]]) { const L = { front, s }; L.u = seg(front ? 'fu' : 'hu', legM); L.l = seg(front ? 'fl' : 'hl', legM); L.k = seg('lo', lowM);
    L.paw = new THREE.Group(); o.root.add(L.paw); L.pawIn = new THREE.Group(); L.paw.add(L.pawIn);
    { const pd = mesh(sphG, lowM, L.pawIn); pd.position.set(0, 0.032, 0.008); pd.scale.set(0.048, 0.038, 0.06); L.claws = [];
      for (let t = 0; t < (kind === 'bear' ? 5 : 4); t++) { const nT = kind === 'bear' ? 5 : 4; const a = lerp(-0.62, 0.62, t / (nT - 1)); const toe = mesh(sphG, lowM, L.pawIn); toe.position.set(Math.sin(a) * 0.04, 0.022, 0.05 + Math.cos(a) * 0.018); toe.scale.set(0.017, 0.022, 0.022);
        const cw = mesh(new THREE.ConeGeometry(0.006, kind === 'bear' ? 0.04 : 0.022, 6), cClawM, L.pawIn); cw.position.set(Math.sin(a) * 0.045, 0.012, 0.072 + Math.cos(a) * 0.018); cw.rotation.x = Math.PI / 2 + 0.5; L.claws.push(cw); } }
    o.legs.push(L); }
  o.mats = [hm, legM, lowM]; return o; }
const setBone2 = (B, a, b, r, ext = 0.12) => { const d = b.clone().sub(a); const len = d.length(); B.g.position.copy(a).addScaledVector(d, -ext * 0.5 / Math.max(len, 1e-3) * len * 0); B.g.quaternion.setFromUnitVectors(_Y, d.normalize()); B.c.position.y = len * ext * 0.5; B.c.scale.set(r * 0.82, len * (1 + ext), r); return len; };
// Pose. m: Wolf(0) → Bärenhund(1); arm: dicke Vorderbeine; paw: Pfotenbreite; tail: Schwanzlänge; molar: flache Backenzähne
function poseCarn(o, { pos = V(0, 0, 0), yaw = 0, s = 1, walk = 0, stride = 0, gait = 'walk', neck = -0.35, head = 0.35, headY = 0, headR = 0, jaw = 0, ear = 0, crouch = 0, jump = 0, pitch = 0, roll = 0, feet = null, T = 0, vis = true, m = 1, arm = 1, paw = 1, tail = 1, molar = 1, tailUp = 0, blink = 0, lean = 0 } = {}) {
  o.root.visible = vis; if (!vis) return; o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const bear = o.kind === 'bear'; if (bear) { m = 1; }
  o.morphs.forEach(x => { if (x.morphTargetInfluences) x.morphTargetInfluences[0] = m; });
  if (!bear) { o.tint.copy(TINT.wolf).lerp(TINT.amph, m); o.mats.forEach(mt => mt.color.copy(o.tint)); o.legM.color.multiplyScalar(0.66); o.lowM.color.multiplyScalar(lerp(0.75, 0.5, m)); }
  const legK = bear ? 0.92 : lerp(1.1, 0.96, m); const H = 0.6 * legK;
  const G2 = GAITS[gait]; const breath = Math.sin(T * 2.2) * 0.004; const bob = stride > 0 ? G2.bob * Math.abs(Math.cos(walk * Math.PI * 2 * (gait === 'trot' ? 1 : 2))) : 0;
  o.body.position.set(0, H - crouch * H * 0.55 - bob + breath, 0); o.body.rotation.set(pitch + (stride > 0 ? 0.012 * Math.sin(walk * Math.PI * 4) : 0) - crouch * 0.04, 0, roll);
  o.neck.rotation.set(neck + crouch * 0.25 + (stride > 0 ? 0.04 * Math.sin(walk * Math.PI * 4) : 0), headY * 0.45, 0); o.head.rotation.set(head, headY * 0.55, headR); o.jaw.rotation.x = jaw * 0.55;
  o.mouthIn.visible = jaw > 0.02;
  o.ears.forEach(g => { const sd = g.userData.s; const e = g.userData.e; if (bear) e.scale.set(0.034, 0.03, 0.014); else e.scale.set(lerp(0.036, 0.032, m), lerp(0.05, 0.034, m), 0.012); g.rotation.set(-0.15 + 0.2 * ear, sd * 0.2, -sd * (0.25 + 0.4 * ear) + 0.05 * Math.sin(T * 1.5 + sd)); });
  o.eyes.forEach(e => e.scale.y = Math.max(0.1, 1 - blink));
  const mol = bear ? 1 : molar; o.teeth.molUpS.forEach(t => t.scale.set(1 - mol, 1 - mol, (1 - mol) * 1.6)); o.teeth.molLoS.forEach(t => t.scale.set(1 - mol, 1 - mol, (1 - mol) * 1.6)); [...o.teeth.molUpF, ...o.teeth.molLoF].forEach(t => { t.visible = mol > 0.02; t.scale.set(lerp(0.4, 1, mol), mol, lerp(0.4, 1, mol)); });
  // Schwanz (glatte, verjüngte Röhre)
  { const NR = o.tailNR, NS = o.tailNS; const Lt = bear ? 0.1 : lerp(0.4, 0.62, m) * lerp(0.72, 1, tail); const r0 = bear ? 0.06 : lerp(0.045, 0.07, m) * lerp(0.8, 1, tail), r1 = bear ? 0.03 : lerp(0.04, 0.022, m);
    let p = V(0, bear ? 0.08 : 0.07, -0.56), a = bear ? 0.3 : -0.6 + tailUp; const pts = [], dirs = [];
    for (let k = 0; k < NR; k++) { const u = k / (NR - 1); const sw = (bear ? 0 : 0.16) * Math.sin(T * 2.1 - u * 2) * u + (stride > 0 ? 0.1 * Math.sin(walk * Math.PI * 4 - u * 2) * u : 0); a -= (bear ? 0.05 : 0.11 - tailUp * 0.12); const d = V(Math.sin(sw) * Math.cos(a), Math.sin(a), -Math.cos(sw) * Math.cos(a)).normalize(); pts.push(p.clone()); dirs.push(d); p = p.clone().addScaledVector(d, Lt / (NR - 1)); }
    const pa = o.tailG.attributes.position; let w = 0; const up = V(0, 1, 0);
    for (let k = 0; k < NR; k++) { const u = k / (NR - 1); const d = dirs[k]; const ax = V().crossVectors(d, up).normalize(), ay = V().crossVectors(ax, d).normalize();
      const bushy = bear ? 1 : lerp(1 + 0.35 * Math.sin(Math.PI * clamp(u * 1.1)), 1, m); let r = lerp(r0, r1, Math.pow(u, 0.8)) * bushy; if (k === 0) r *= 0.9;
      for (let j = 0; j < NS; j++) { const an = j / NS * Math.PI * 2; const q = pts[k].clone().addScaledVector(ax, Math.cos(an) * r).addScaledVector(ay, Math.sin(an) * r); pa.setXYZ(w++, q.x, q.y, q.z); } }
    const tip = pts[NR - 1].clone().addScaledVector(dirs[NR - 1], r1 * 0.8); pa.setXYZ(w, tip.x, tip.y, tip.z); pa.needsUpdate = true; o.tailG.computeVertexNormals(); o.tailG.computeBoundingSphere(); }
  // Beine
  o.root.updateMatrixWorld(true); const bm = new THREE.Matrix4().compose(o.body.position, o.body.quaternion, V(1, 1, 1));
  const th = bear ? 1.35 : lerp(0.95, 1.15, m); const armK = bear ? 1.25 : lerp(1, 1.45, arm * m), pawK = bear ? 1.5 : lerp(0.9, 1.55, paw * m);
  o.legs.forEach((L, i) => { const fr = L.front; const sx = L.s * (fr ? 0.11 : 0.105) * (bear ? 1.15 : lerp(0.8, 1, m));
    const Jl = fr ? V(sx, -0.05, 0.33) : V(sx, 0.0, -0.4); const J = Jl.applyMatrix4(bm);
    const a = (fr ? 0.27 : 0.29) * legK, b = (fr ? 0.26 : 0.27) * legK, cL = (fr ? 0.07 : (bear ? 0.13 : 0.15)) * legK;
    let F = V(L.s * (fr ? 0.12 : 0.11) * (bear ? 1.2 : lerp(0.85, 1.05, m)), 0, fr ? 0.36 : -0.46); let c = fr ? 0.12 : (bear ? -1.0 : lerp(-0.35, -0.7, m)), lift = 0;
    if (stride > 0) { const u = ((walk + G2.ph[i]) % 1 + 1) % 1; if (u < G2.duty) F.z += stride * (0.5 - u / G2.duty); else { const v = (u - G2.duty) / (1 - G2.duty); F.z += stride * (-0.5 + ease(v)); lift = Math.sin(Math.PI * v); F.y += G2.lift * lift; } }
    if (crouch > 0) { F.z += (fr ? 0.2 : -0.06) * crouch; if (!fr) c = lerp(c, -1.35, crouch); else c = lerp(c, -1.2, crouch * 0.9); }
    if (jump > 0) { const k = Math.sin(Math.PI * clamp(jump)); const Jt = fr ? V(sx, -0.05, 0.75) : V(sx, -0.25, -0.85); F.lerp(Jt.applyMatrix4(bm), k); c = lerp(c, fr ? -1.2 : 0.9, k); }
    if (feet && feet[i]) F.add(feet[i]); if (lean && fr) F.z += lean;
    c += (fr ? 0.9 : 0.6) * lift; const P = F.clone().add(V(0, 0.03, 0)); const Wp = P.clone().add(V(0, Math.cos(c) * cL, Math.sin(c) * cL));
    const K = ik(J, Wp, a, b, fr ? 1 : -1);
    const rU = (fr ? 0.07 * armK : 0.105) * th, rL = (fr ? 0.05 * armK * armK : 0.058) * th, rK = (fr ? 0.03 * armK : 0.028) * th;
    setBone2(L.u, J, K, rU, 0.4); setBone2(L.l, K, Wp, rL, 0.36); setBone2(L.k, Wp, P, rK, 0.4);
    L.paw.position.copy(F); L.paw.rotation.set(-0.9 * lift + (crouch > 0 && fr ? 0 : 0), 0, 0); L.pawIn.scale.set(pawK * th, lerp(1.0, 1.35, m), pawK * th * 0.85 + 0.1); L.claws.forEach(cw => cw.scale.setScalar(bear ? 1 : lerp(1, 1.3, m))); });
}
const carnHead = (o, z = 0.2, y = 0) => { o.root.updateMatrixWorld(true); return o.head.localToWorld(V(0, y, z)); };
const carnBody = (o, z = 0, y = 0) => { o.root.updateMatrixWorld(true); return o.body.localToWorld(V(0, y, z)); };
const carnPaw = (o, i) => { o.root.updateMatrixWorld(true); return o.legs[i].paw.getWorldPosition(V(0, 0, 0)); };
// ---------- Totes Nashorn (auf der Seite) und Skelett ----------
const C = V(1.3, 0, 0.2); // Kadaver am Ufer
{ const g = new THREE.Group(); g.position.copy(C); g.rotation.y = 0.35; garden.add(g); G.carc = g; const fl = new THREE.Group(); g.add(fl); G.flesh = fl;
  const RB = [[-1.25, 0, 0.001, 0.001, 0.001], [-1.18, 0, 0.3, 0.32, 0.32], [-0.95, 0, 0.48, 0.5, 0.5], [-0.5, 0, 0.55, 0.58, 0.56], [0.1, 0, 0.56, 0.6, 0.58], [0.6, 0, 0.52, 0.56, 0.52], [0.95, 0, 0.4, 0.44, 0.4], [1.15, 0, 0.26, 0.28, 0.26], [1.2, 0, 0.001, 0.001, 0.001]];
  const RH = [[-0.1, 0, 0.001, 0.001, 0.001], [-0.05, 0, 0.2, 0.22, 0.2], [0.2, 0, 0.2, 0.2, 0.16], [0.45, -0.03, 0.16, 0.15, 0.12], [0.62, -0.06, 0.13, 0.11, 0.1], [0.7, -0.07, 0.001, 0.001, 0.001]];
  const skin = (c, x, y, z, nx, ny, nz) => { const n = fbm(x * 3, y * 3, z * 3, 4); const v = 0.2 + n * 0.12; c.setRGB(v, v * 0.94, v * 0.86);
    const w = clamp(1 - Math.hypot((z + 0.1) / 0.75, (y - 0.0) / 0.35)) * clamp(nx * 2); if (w > 0) c.lerp(new THREE.Color(0x6a1a16), clamp(w * 2.2)).multiplyScalar(lerp(1, 0.7 + 0.5 * fbm(x * 20, y * 20, z * 20, 2), clamp(w * 2))); };
  const skinM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, bumpMap: scaleTex, bumpScale: 1.2 });
  const body = new THREE.Mesh(paintN(loft(RB, 48, 30), skin), skinM); body.castShadow = body.receiveShadow = true;
  // liegt auf der linken Seite: lokale +x zeigt nach oben
  const side = new THREE.Group(); side.rotation.z = Math.PI / 2; side.position.y = 0.5; fl.add(side); side.add(body);
  const hd = new THREE.Mesh(paintN(loft(RH, 30, 22), skin), skinM); hd.position.set(0, -0.08, 1.1); hd.rotation.x = 0.25; hd.castShadow = true; side.add(hd);
  const hornM = M(0x5a5046, { roughness: 0.6 }); for (const [z, h, r] of [[0.58, 0.32, 0.08], [0.36, 0.16, 0.06]]) { const hn = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), hornM); hn.position.set(0, -0.1 - h / 2, z); hn.rotation.x = Math.PI + 0.35; hn.castShadow = true; hd.add(hn); }
  for (const [x, z] of [[-0.2, 0.75], [0.25, 0.75], [-0.2, -0.75], [0.25, -0.75]]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.75, 10), skinM); lg.geometry = paintN(lg.geometry, (c, x2, y2, z2) => { const v = 0.2 + fbm(x2 * 5, y2 * 5, z2 * 5) * 0.1; c.setRGB(v, v * 0.94, v * 0.86); }); lg.position.set(x, -0.62, z); lg.rotation.x = x > 0 ? 0.35 : -0.2; lg.castShadow = true; side.add(lg); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.008, 0.02), M(0x1a1612)); e.position.set(s * 0.17, 0.05, 0.12); hd.add(e); }
  // Skelett
  const bn = new THREE.Group(); g.add(bn); G.bones = bn; const bnM = M(0xe2d6bc, { roughness: 0.6, bumpMap: scaleTex, bumpScale: 0.4 }), redM = M(0x6a2018, { roughness: 0.7 });
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 2.2, 10), bnM); sp.rotation.x = Math.PI / 2; sp.position.set(-0.35, 0.12, 0); sp.castShadow = true; bn.add(sp);
  for (let k = 0; k < 11; k++) { const z = lerp(-0.6, 0.7, k / 10); const r = 0.42 + 0.12 * Math.sin(k / 10 * Math.PI); const rb = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 6, 18, Math.PI * 0.95), bnM); rb.position.set(-0.35 + r * 0.05, 0.12, z); rb.rotation.set(0, Math.PI / 2, 0); rb.rotation.order = 'YXZ'; rb.rotation.x = -0.1; rb.castShadow = true; bn.add(rb);
    if (k % 3 === 1) { const mt = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), redM); mt.position.set(-0.35, 0.12 + r * 0.7, z); mt.scale.set(1, 0.5, 1.3); bn.add(mt); } }
  for (let k = 0; k < 16; k++) { const vt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), bnM); vt.position.set(-0.4, 0.2, lerp(-1.0, 1.0, k / 15)); vt.rotation.z = 1.2; bn.add(vt); }
  const sk = new THREE.Mesh(paintN(loft(RH.map(r => [r[0], r[1], r[2] * 0.85, r[3] * 0.85, r[4] * 0.8]), 24, 16), c => c.set(0xe2d6bc)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); sk.position.set(-0.3, 0.17, 1.15); sk.rotation.set(0.1, 0, 1.4); sk.castShadow = true; bn.add(sk);
  const hn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.25, 8), hornM); hn.position.set(-0.1, 0.25, 1.68); hn.rotation.z = -1.2; bn.add(hn);
  const pel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 12, Math.PI), bnM); pel.position.set(-0.35, 0.2, -1.0); pel.rotation.set(0, Math.PI / 2, 1.2); bn.add(pel);
  for (const [x, z, a] of [[0.4, -0.9, 0.6], [0.55, 0.8, -0.4], [-0.9, 0.5, 1.2]]) { const lb = new THREE.Group(); lb.position.set(x, 0.05, z); lb.rotation.y = a; bn.add(lb); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 8), bnM); c.rotation.x = Math.PI / 2; c.castShadow = true; lb.add(c); for (const s of [-1, 1]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), bnM); kn.position.z = s * 0.3; kn.scale.set(1.3, 0.8, 0.8); lb.add(kn); } }
  bn.visible = false; }
// Knochen für das Knacken (zwei Hälften + Splitter)
{ const f = new THREE.Group(); scene.add(f); G.femur = f; const bnM = M(0xe8dcc2, { roughness: 0.55 }); f.halves = [];
  for (const s of [-1, 1]) { const h = new THREE.Group(); f.add(h); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.24, 10), bnM); c.rotation.z = Math.PI / 2; c.position.x = s * 0.12; c.castShadow = true; h.add(c); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), bnM); kn.position.x = s * 0.25; kn.scale.set(0.9, 1, 1.3); h.add(kn); const in2 = new THREE.Mesh(new THREE.CircleGeometry(0.026, 10), M(0x8a2a1e)); in2.rotation.y = s * Math.PI / 2 * -1; in2.position.x = s * 0.001; h.add(in2); f.halves.push(h); }
  f.chips = []; for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.TetrahedronGeometry(0.012 + (i % 3) * 0.005), bnM); f.add(c); f.chips.push(c); } f.visible = false; }
function carcSet(k) { G.flesh.visible = k < 0.98; G.flesh.scale.set(1, lerp(1, 0.25, ease(k)), 1); G.bones.visible = k > 0; }
function femurSet(p, quat, crack, T = 0) { const f = G.femur; f.visible = !!p; if (!p) return; f.position.copy(p); if (quat) f.quaternion.copy(quat); const k = ease(clamp(crack));
  f.halves.forEach((h, i) => { const s = i ? 1 : -1; h.position.set(s * 0.03 * k, -0.04 * k, 0); h.rotation.set(0, 0, -s * 0.5 * k); }); f.chips.forEach((c, i) => { const a = i * 2.4; const v = crack > 0 && crack < 1.5 ? crack : 0; c.visible = v > 0.02 && v < 1.4; c.position.set(Math.cos(a) * 0.12 * v, 0.1 * v - 0.12 * v * v, Math.sin(a) * 0.1 * v); c.rotation.set(v * 9 + i, v * 7, 0); }); }
