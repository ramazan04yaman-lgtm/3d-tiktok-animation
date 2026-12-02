// ---------- Hydra: Sumpf, mehrköpfige Hydra, Eidechse, Plattwurm, Hirsch, Elefant, Herkules ----------
const G = {}; world.visible = false; GRASS.visible = false;
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, o));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Böden
const mkGround = (base, cols, seed) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed); for (let k = 0; k < 3500; k++) { g.globalAlpha = 0.1 + r() * 0.2; g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 9, 0, 7); g.fill(); } g.globalAlpha = 1; });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90); t.colorSpace = THREE.SRGBColorSpace; return t; };
G.gTri = mkGround('#a8643e', ['#8a4a2a', '#c07a4a', '#9a5a36', '#b8845a'], 3); G.gEu = mkGround('#5a6a34', ['#4a5a2a', '#6a7a3a', '#7a6a44', '#3e4e24'], 4); G.gAf = mkGround('#b89464', ['#a07c50', '#c8a878', '#8a6c44', '#d0b488'], 5);
// Pflanzen
const fernG = (() => { const g = new THREE.PlaneGeometry(0.35, 1.6, 1, 8); g.translate(0, 0.8, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * Math.sin(Math.PI * y / 1.6) * 1.4); p.setZ(i, 0.25 * y * y); } g.computeVertexNormals(); return g; })();
function ferns(group, n, seed, area, col, avoid) { const r = rng(seed); const N = n * 9; const im = new THREE.InstancedMesh(fernG, M(col, { side: THREE.DoubleSide, roughness: 0.6 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let c = 0;
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area[0], z = area[1] + r() * area[2]; if (avoid && avoid(x, z)) continue; const s = 0.6 + r() * 1.2; for (let k = 0; k < 9; k++) { m4.compose(V(x, 0, z), q.setFromEuler(new THREE.Euler(-0.5 - r() * 0.4, k / 9 * 6.28 + r(), 0, 'YXZ')), V(s, s, s)); im.setMatrixAt(c++, m4); } }
  im.count = c; im.castShadow = true; group.add(im); }
G.ash = (() => { const N = 2500, r = rng(31); const b = []; for (let i = 0; i < N; i++) b.push([(r() - 0.5) * 60, r() * 25, (r() - 0.5) * 60, r()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, size: 0.18, transparent: true, depthWrite: false, color: 0xff9a5a })); p.frustumCulled = false; p.userData.b = b; scene.add(p); return p; })();
function ashAt(T, c) { const p = G.ash.geometry.attributes.position, b = G.ash.userData.b; for (let i = 0; i < b.length; i++) { const [x, y, z, s] = b[i]; p.setXYZ(i, c.x + x + Math.sin(T + s * 9) * 0.5, ((y - T * (0.6 + s)) % 25 + 25) % 25, c.z + z); } p.needsUpdate = true; }
// ---------- Dino-Baukasten ----------
function cr4(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
function samp(keys, u) { const n = keys.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; const k = j => keys[Math.max(0, Math.min(n, j))]; return [0, 1, 2, 3].map(c => cr4(k(i - 1)[c], k(i)[c], k(i + 1)[c], k(i + 2)[c], t)); }
function tubeGeo(R, SD) { const g = new THREE.BufferGeometry(); const idx = []; for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, c, b, b, c, d); }
  const uv = new Float32Array(R * SD * 2); for (let i = 0; i < R; i++) for (let j = 0; j < SD; j++) { uv[(i * SD + j) * 2] = i / R * 8; uv[(i * SD + j) * 2 + 1] = j / SD * 2; }
  g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(R * SD * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(R * SD * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; }
const CC = new THREE.Color();
function paint(c, sa, z, d) { CC.set(d.col).lerp(new THREE.Color(d.col2), sm(-0.15, -0.65, sa)); if (d.stripe && sa > -0.2) { const s = Math.pow(0.5 + 0.5 * Math.sin(z * d.stripe), 6); CC.lerp(new THREE.Color(d.col3), s * 0.6); } c.copy(CC); }
const dtoothM = M(0xf2ead2, { roughness: 0.35 }), dclawM = M(0x2a2420, { roughness: 0.35 }), deyeM = M(0xe8b020, { roughness: 0.1, emissive: 0x3a2400 }), dpupM = new THREE.MeshBasicMaterial({ color: 0x050505 }), dmouthM = M(0x9a3a46, { roughness: 0.5 }), dnosM = new THREE.MeshBasicMaterial({ color: 0x140c08 });
// Kopf-Profil: L Länge, W Breite, H Höhe, sn (0 = kurz/hoch, 1 = lang/schmal wie Krokodil)
function headProfD(h, upper, t) { const sn = h.sn; let w = h.W * (t < 0.25 ? 1 : lerp(1, 0.42 - 0.12 * sn, Math.pow((t - 0.25) / 0.75, 0.7 - 0.3 * sn))); if (h.ros && t > 0.86) w *= 1 + 0.35 * Math.sin((t - 0.86) / 0.14 * Math.PI * 0.9);
  let top = upper ? h.H * lerp(1, 0.35 - 0.15 * sn, Math.pow(t, 0.8)) : h.H * 0.08; let bot = upper ? h.H * 0.08 : h.H * h.jw * lerp(1, 0.45, t); const e = Math.sqrt(1 - Math.pow(Math.max(0, t - 0.9) / 0.1, 2)) * (t < 0.06 ? Math.sqrt(1 - Math.pow((0.06 - t) / 0.06, 2)) : 1); return { z: t * h.L, w: w * e, top: top * e, bot: bot * e }; }
function headMesh(h, upper, mat, d) { const R = 30, SD = 20; const g = tubeGeo(R, SD); const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < R; i++) { const t = i / (R - 1); const q = headProfD(h, upper, t); for (let j = 0; j < SD; j++) { const a = j / SD * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); const k = i * SD + j;
  p.setXYZ(k, -q.w * ca, (sa > 0 ? q.top : q.bot) * sa, q.z); const inner = upper ? sm(-0.3, -0.8, sa) : sm(0.3, 0.8, sa); paint(CC, upper ? sa : sa - 0.9, q.z, d); CC.lerp(new THREE.Color(0x9a3a46), inner * 0.9); c.setXYZ(k, CC.r, CC.g, CC.b); } } g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; }
function makeDino(d) { const o = { root: new THREE.Group(), d }; scene.add(o.root); const mat = M(0xffffff, { vertexColors: true, roughness: 0.7, bumpMap: scaleTex, bumpScale: d.bump ?? 1.5 }); o.mat = mat;
  const L = d.leg; const [a1, a2, a3] = [0.45, 0.75, 0.55]; o.hipY = d.quad ? L.l1 + L.l2 + L.foot : L.l1 * Math.cos(a1) + L.l2 * Math.cos(a2) + L.l3 * Math.cos(a3) + L.foot; o.ang = [a1, a2, a3];
  o.torso = new THREE.Group(); o.torso.position.y = o.hipY; o.root.add(o.torso);
  o.R = 64; o.SD = 22; o.bodyG = tubeGeo(o.R, o.SD); o.body = new THREE.Mesh(o.bodyG, mat); o.body.castShadow = true; o.torso.add(o.body);
  // Kopf
  const nk = d.keys[d.keys.length - 1]; o.headG = new THREE.Group(); o.headG.position.set(0, nk[1], nk[0] - 0.15 * d.head.L); o.torso.add(o.headG); o.headG.rotation.x = d.head.pitch ?? 0.15;
  o.headG.add(headMesh(d.head, true, mat, d)); o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.02 * d.head.H, 0.04 * d.head.L); o.headG.add(o.jaw); const lo = headMesh(d.head, false, mat, d); lo.position.z = -0.04 * d.head.L; o.jaw.add(lo);
  const tg = d.cone ? new THREE.ConeGeometry(1, 1, 7) : (() => { const g = new THREE.ConeGeometry(1, 1, 7); g.scale(0.55, 1, 1); return g; })(); const nT = d.head.teeth ?? 14;
  for (const s of [-1, 1]) for (let k = 0; k < nT; k++) { const t = 0.2 + 0.75 * k / (nT - 1); const q = headProfD(d.head, true, t); const sz = d.head.H * (d.cone ? 0.16 : 0.2) * (0.7 + 0.5 * Math.exp(-Math.pow((t - (d.ros ? 0.9 : 0.55)) / 0.2, 2)));
    const tu = new THREE.Mesh(tg, dtoothM); tu.scale.set(sz * 0.22, sz, sz * 0.3); tu.rotation.x = Math.PI; tu.position.set(s * q.w * 0.86, -q.bot - sz * 0.35, q.z); o.headG.add(tu);
    const ql = headProfD(d.head, false, Math.min(0.97, t + 0.02)); const tl = new THREE.Mesh(tg, dtoothM); tl.scale.set(sz * 0.2, sz * 0.85, sz * 0.28); tl.position.set(s * ql.w * 0.8, ql.top + sz * 0.3, ql.z - 0.04 * d.head.L + 0.03 * d.head.L); o.jaw.add(tl); }
  o.eyes = []; for (const s of [-1, 1]) { const q = headProfD(d.head, true, 0.16); const e = new THREE.Mesh(new THREE.SphereGeometry(d.head.H * 0.13, 14, 10), deyeM); e.position.set(s * q.w * 0.82, q.top * 0.55, q.z); o.headG.add(e); const pu = new THREE.Mesh(new THREE.BoxGeometry(d.head.H * 0.03, d.head.H * 0.2, d.head.H * 0.03), dpupM); pu.position.set(s * (q.w * 0.82 + d.head.H * 0.12), q.top * 0.55, q.z); o.headG.add(pu);
    const br = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat); br.geometry = new THREE.SphereGeometry(1, 12, 8); paintGeo(br.geometry, d, 0.8); br.scale.set(d.head.H * 0.12, d.head.H * 0.06, d.head.H * 0.22); br.position.set(s * q.w * 0.78, q.top * 0.55 + d.head.H * 0.12, q.z); o.headG.add(br); }
  o.nos = [-1, 1].map(s => { const n = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), dnosM); n.scale.set(d.head.H * 0.05, d.head.H * 0.03, d.head.H * 0.1); o.headG.add(n); n.userData.s = s; return n; }); setNos(o, d.nosT ?? 0.9);
  if (d.crest) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), mat); c.geometry = new THREE.SphereGeometry(1, 14, 8); paintGeo(c.geometry, d, 1); c.scale.set(d.head.W * 0.12, d.head.H * 0.25, d.head.L * 0.16); c.position.set(0, d.head.H * 0.45, d.head.L * 0.35); o.headG.add(c); }
  // Beine
  o.legs = []; const legPair = (z, y, xw, LL, front) => { for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(s * xw, y, z); o.torso.add(hip); const th = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat); th.geometry = new THREE.SphereGeometry(1, 18, 12); paintGeo(th.geometry, d, 0.3); th.scale.set(LL.r * 1.1, LL.l1 * 0.6, LL.r * 1.6); th.position.y = -LL.l1 * 0.45; th.castShadow = true; hip.add(th);
    const kn = new THREE.Group(); kn.position.y = -LL.l1; hip.add(kn); const sh = new THREE.Mesh(new THREE.CapsuleGeometry(LL.r * 0.55, LL.l2, 4, 10), mat); sh.geometry.translate(0, -LL.l2 / 2, 0); paintGeo(sh.geometry, d, 0.2); sh.castShadow = true; kn.add(sh);
    const an = new THREE.Group(); an.position.y = -LL.l2; kn.add(an); const mt = new THREE.Mesh(new THREE.CapsuleGeometry(LL.r * 0.38, front ? 0.01 : LL.l3, 4, 8), mat); mt.geometry.translate(0, -(front ? 0 : LL.l3) / 2, 0); paintGeo(mt.geometry, d, 0.1); mt.castShadow = true; an.add(mt);
    const ft = new THREE.Group(); ft.position.y = front ? 0 : -LL.l3; an.add(ft); for (const ta of [-0.35, 0, 0.35]) { const to = new THREE.Mesh(new THREE.CapsuleGeometry(LL.r * 0.22, LL.foot * 2.2, 4, 6), mat); to.geometry.rotateX(Math.PI / 2); to.geometry.translate(0, -LL.foot * 0.6, LL.foot * 1.2); paintGeo(to.geometry, d, 0.1); to.rotation.y = ta; to.castShadow = true; ft.add(to);
      const cl = new THREE.Mesh(new THREE.ConeGeometry(LL.r * 0.16, LL.foot * 1.1, 6), dclawM); cl.rotation.x = Math.PI / 2 + 0.4; cl.position.set(Math.sin(ta) * LL.foot * 2.4, -LL.foot * 0.75, Math.cos(ta) * LL.foot * 2.4); ft.add(cl); }
    o.legs.push({ hip, kn, an, ft, s, front, ph: front ? Math.PI / 2 : 0 }); } };
  legPair(0, 0, d.hipW, L, false); if (d.quad) legPair(d.quad.z, d.quad.y, d.quad.w, d.quad.leg, true);
  // Arme (Zweibeiner)
  o.arms = []; if (d.arm) for (const s of [-1, 1]) { const A = d.arm; const sh = new THREE.Group(); sh.position.set(s * A.x, A.y, A.z); o.torso.add(sh); const ua = new THREE.Mesh(new THREE.CapsuleGeometry(A.r, A.l1, 4, 8), mat); ua.geometry.translate(0, -A.l1 / 2, 0); paintGeo(ua.geometry, d, 0); sh.add(ua); sh.rotation.x = -0.5;
    const el = new THREE.Group(); el.position.y = -A.l1; el.rotation.x = -0.9; sh.add(el); const fa = new THREE.Mesh(new THREE.CapsuleGeometry(A.r * 0.8, A.l2, 4, 8), mat); fa.geometry.translate(0, -A.l2 / 2, 0); paintGeo(fa.geometry, d, 0); el.add(fa);
    const hd = new THREE.Group(); hd.position.y = -A.l2; el.add(hd); for (let f = 0; f < 3; f++) { const fi = new THREE.Mesh(new THREE.CapsuleGeometry(A.r * 0.35, A.l2 * 0.35, 4, 6), mat); fi.geometry.translate(0, -A.l2 * 0.2, 0); paintGeo(fi.geometry, d, 0); fi.position.x = (f - 1) * A.r * 0.6; hd.add(fi);
      const cl = new THREE.Mesh(new THREE.ConeGeometry(A.r * 0.3, A.r * (f === 0 ? 3.5 * (A.thumb ?? 1) : 1.6), 6), dclawM); cl.position.set((f - 1) * A.r * 0.6, -A.l2 * 0.42 - (f === 0 ? A.r * (A.thumb ?? 1) : 0), A.r * 0.4); cl.rotation.x = Math.PI - 0.7; hd.add(cl); if (f === 0) o.thumb = cl; }
    o.arms.push(sh); }
  // Segel
  if (d.sail) { const N = 40; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3)); const col = new Float32Array(N * 2 * 3); const idx = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    for (let i = 0; i < N; i++) { const st = 0.5 + 0.5 * Math.sin(i * 1.3); const b = new THREE.Color(0x7a2a1a), t = new THREE.Color(0xe86a2a).lerp(new THREE.Color(0xf0c040), 0.3 * st); col.set([b.r, b.g, b.b], i * 6); col.set([t.r, t.g, t.b], i * 6 + 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    o.sail = new THREE.Mesh(g, M(0xffffff, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.6, bumpMap: scaleTex, bumpScale: 0.8 })); o.sail.castShadow = true; o.torso.add(o.sail); o.sailN = N; }
  o.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); poseDino(o, {}); return o; }
function paintGeo(g, d, sa) { const n = g.attributes.position.count, c = new Float32Array(n * 3); const nn = g.attributes.normal; for (let i = 0; i < n; i++) { paint(CC, nn ? nn.getY(i) * 0.9 - (1 - sa) * 0.1 : sa, 0, d); c.set([CC.r, CC.g, CC.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
function setNos(o, t) { const h = o.d.head; o.nos.forEach(n => { const q = headProfD(h, true, t); n.position.set(n.userData.s * q.w * 0.45, q.top * 0.85, q.z); n.rotation.set(-0.3, 0, 0); }); o.nosT = t; }
// pose: walk (Phase), amp, sway, jaw, head (Neigung), sail (0..1), paddle (0..1), y (Tiefe), roll, T
function poseDino(o, { pos = V(0, 0, 0), yaw = 0, walk = 0, amp = 0, jaw = 0, head = 0, headY = 0, sail = 1, paddle = 0, T = 0, vis = true, roll = 0, rear = 0, s = 1, swim = 0 } = {}) { o.root.visible = vis; if (!vis) return; const d = o.d;
  o.root.position.copy(pos); o.root.rotation.set(0, yaw, roll); o.root.scale.setScalar(s * (d.s ?? 1)); o.torso.position.y = o.hipY + Math.cos(walk * 2) * 0.04 * amp * o.hipY; o.torso.rotation.set(-rear + Math.sin(walk * 2) * 0.015 * amp, 0, Math.sin(walk) * 0.03 * amp);
  // Körper
  const p = o.bodyG.attributes.position, c = o.bodyG.attributes.color; const up = V(0, 1, 0); const cs = []; const tl = d.keys[0][0];
  for (let i = 0; i < o.R; i++) { let [z, y, rx, ry] = samp(d.keys, i / (o.R - 1)); let x = 0; if (z < -0.5) { const u = (-0.5 - z) / (-0.5 - tl); x = (Math.sin(T * (1.5 + swim * 4) - u * 3) * (0.08 + swim * 0.5) + Math.sin(walk - 1 - u * 2) * 0.25 * amp) * u * u * Math.abs(tl) * 0.5; ry *= 1 + paddle * 2.4 * sm(0.05, 0.4, u) * (1 - u * 0.4); rx *= 1 - paddle * 0.35 * u; y += paddle * 0.15 * ry * sm(0.1, 0.5, u); }
    cs.push([V(x, y, z), rx, ry]); }
  for (let i = 0; i < o.R; i++) { const [q, rx, ry] = cs[i]; const tg = cs[Math.min(o.R - 1, i + 1)][0].clone().sub(cs[Math.max(0, i - 1)][0]).normalize(); const side = tg.clone().cross(up).normalize(); const u2 = side.clone().cross(tg).normalize();
    for (let j = 0; j < o.SD; j++) { const a = j / o.SD * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); const yy = sa < 0 ? sa * 0.92 : sa; const ridge = sa > 0.85 ? (sa - 0.85) * 0.5 * ry : 0; const pp = q.clone().addScaledVector(side, ca * rx).addScaledVector(u2, yy * ry + ridge); const k = i * o.SD + j; p.setXYZ(k, pp.x, pp.y, pp.z); paint(CC, sa, q.z, d); c.setXYZ(k, CC.r, CC.g, CC.b); } }
  p.needsUpdate = true; c.needsUpdate = true; o.bodyG.computeVertexNormals();
  if (o.sail) { const sp = o.sail.geometry.attributes.position; const [z0, z1] = d.sail.z; o.sail.visible = sail > 0.01; for (let i = 0; i < o.sailN; i++) { const u = i / (o.sailN - 1); const z = lerp(z0, z1, u); let best = cs[0]; for (const e of cs) if (Math.abs(e[0].z - z) < Math.abs(best[0].z - z)) best = e; const yb = best[0].y + best[2] * 0.85; const h = d.sail.h * sail * Math.pow(Math.sin(Math.PI * u), 0.7) * (1 + 0.15 * Math.sin(u * 9)) * (1 - 0.25 * Math.pow(u - 0.45, 2));
    sp.setXYZ(i * 2, best[0].x, yb, z); sp.setXYZ(i * 2 + 1, best[0].x, yb + h, z + h * 0.06); } sp.needsUpdate = true; o.sail.geometry.computeVertexNormals(); }
  o.headG.rotation.set((d.head.pitch ?? 0.15) + head + rear * 0.8, headY, 0); o.jaw.rotation.x = jaw;
  const [a1, a2, a3] = o.ang; o.legs.forEach(l => { const ph = walk + (l.s > 0 ? Math.PI : 0) + l.ph; const sn = Math.sin(ph), sw = Math.max(0, Math.cos(ph));
    if (l.front) { l.hip.rotation.x = -sn * 0.4 * amp - rear * 0.8; l.kn.rotation.x = sw * 0.5 * amp + rear * 1.2; l.an.rotation.x = 0; l.ft.rotation.x = rear * 0.4; return; }
    l.hip.rotation.x = -a1 - sn * 0.5 * amp + rear * 0.6 + swim * (0.6 + 0.4 * Math.sin(T * 3 + l.s)); l.kn.rotation.x = a1 + a2 + sw * 0.55 * amp + swim * 0.6; l.an.rotation.x = -(a2 + a3) - sw * 0.35 * amp; l.ft.rotation.x = a3 - swim * 0.6; });
  o.arms.forEach((a, k) => { a.rotation.x = -0.5 + Math.sin(T * 1.5 + k) * 0.06 - rear * 0.6; }); }
const headW = o => { o.root.updateMatrixWorld(true); return o.headG.localToWorld(V(0, o.d.head.H * 0.3, o.d.head.L * 0.5)); };
const snoutW = o => { o.root.updateMatrixWorld(true); return o.headG.localToWorld(V(0, o.d.head.H * 0.1, o.d.head.L * 0.95)); };
const nosW = o => { o.root.updateMatrixWorld(true); return o.nos[1].getWorldPosition(V(0, 0, 0)); };
function conifers(group, n, seed, area, col, avoid, hs = 1) { const r = rng(seed); const tm = M(0x4a3424, { roughness: 0.9 }), lm = M(col, { roughness: 0.8, flatShading: true }); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area[0], z = area[1] + r() * area[2]; if (avoid && avoid(x, z)) continue; const h = (8 + r() * 10) * hs;
  const t = new THREE.Group(); t.position.set(x, 0, z); group.add(t); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * hs, 0.35 * hs, h, 7), tm); tr.position.y = h / 2; tr.castShadow = true; t.add(tr);
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.6 - k * 0.4) * hs * (0.8 + r() * 0.4), h * 0.28, 8), lm); c.position.y = h * (0.42 + k * 0.13); c.castShadow = true; t.add(c); } } }
function furGeo(r, amp, seed) { const g = new THREE.IcosahedronGeometry(r, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = fbm(v.x * 9 + seed, v.y * 9, v.z * 9, 3); v.multiplyScalar(1 + amp * (n - 0.45)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
function makeQuad(o) {
  const q = { root: new THREE.Group(), body: new THREE.Group(), o }; scene.add(q.root); q.root.add(q.body);
  const { H = 0.6, L = 0.8, R = 0.2, col = 0xffffff, col2 = col, fur = 0.15, ears = 'prick', tail = 'bushy', horns = false, beard = false, snout = 0.14 } = o;
  const m1 = new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 }), m2 = new THREE.MeshStandardMaterial({ color: col2, roughness: 0.95 }); const noseM = M(0x1a1716, { roughness: 0.4 }); q.mats = [m1, m2];
  const sp = (g, m, x, y, z, sx = 1, sy = 1, sz = 1, parent = q.body) => { const s = new THREE.Mesh(g, m); s.position.set(x, y, z); s.scale.set(sx, sy, sz); s.castShadow = true; parent.add(s); return s; };
  q.torso = sp(furGeo(R, fur, o.seed || 1), m1, 0, H + R * 0.25, 0, 1, 1, L / (2 * R)); sp(furGeo(R * 0.95, fur, 3), m1, 0, H + R * 0.35, L * 0.36, 1.02, 1.05, 1.0); sp(furGeo(R * 0.9, fur, 5), m2, 0, H + R * 0.3, -L * 0.36, 1, 1, 1);
  // Hals + Kopf
  q.neckP = new THREE.Group(); q.neckP.position.set(0, H + R * 0.6, L * 0.42); q.body.add(q.neckP);
  sp(furGeo(R * 0.62, fur, 7), m1, 0, R * 0.45, R * 0.25, 1, 1.5, 1, q.neckP);
  q.head = new THREE.Group(); q.head.position.set(0, R * 1.15, R * 0.6); q.neckP.add(q.head);
  sp(furGeo(R * 0.6, fur * 0.7, 9), m1, 0, 0, 0, 0.95, 0.9, 1.05, q.head);
  const sn = sp(new THREE.CylinderGeometry(R * 0.26, R * 0.36, snout * 1.6, 12), o.snoutCol ? M(o.snoutCol) : m1, 0, -R * 0.15, R * 0.45 + snout * 0.5, 1, 1, 1, q.head); sn.rotation.x = Math.PI / 2 + 0.1;
  sp(new THREE.SphereGeometry(R * 0.14, 10, 8), noseM, 0, -R * 0.06, R * 0.45 + snout * 1.3, 1.3, 0.9, 1, q.head);
  q.jaw = new THREE.Group(); q.jaw.position.set(0, -R * 0.33, R * 0.4); q.head.add(q.jaw); const jw = sp(new THREE.BoxGeometry(R * 0.38, R * 0.1, snout * 1.4), M(0x2a1416), 0, 0, snout * 0.7, 1, 1, 1, q.jaw);
  for (const s of [-1, 1]) { sp(new THREE.SphereGeometry(R * 0.075 * (o.eyeR || 1), 10, 8), noseM, s * R * 0.3, R * 0.14, R * 0.42, 1, 1, 0.7, q.head);
    const ear = new THREE.Mesh(ears === 'goat' ? new THREE.SphereGeometry(R * 0.25, 10, 8) : new THREE.ConeGeometry(R * 0.2, R * 0.5, 8), o.earCol ? M(o.earCol, { roughness: 0.95 }) : ears === 'floppy' ? m1 : m2);
    if (ears === 'prick') { ear.position.set(s * R * 0.3, R * 0.55, -R * 0.05); ear.rotation.z = -s * 0.2; }
    else if (ears === 'floppy') { ear.position.set(s * R * 0.5, R * 0.05, -R * 0.02); ear.rotation.z = s * 2.6; ear.scale.set(1.2, 1, 0.45); }
    else { ear.position.set(s * R * 0.62, R * 0.15, -R * 0.1); ear.scale.set(1.5, 0.45, 0.6); ear.rotation.z = -s * 0.3; }
    ear.castShadow = true; q.head.add(ear);
    if (horns) { const hn = new THREE.Mesh(new THREE.TorusGeometry(R * 0.35, R * 0.07, 6, 12, 2.2), M(0x8c7a5c)); hn.position.set(s * R * 0.2, R * 0.45, -R * 0.35); hn.rotation.set(0, Math.PI / 2, 0.6); q.head.add(hn); } }
  if (beard) sp(new THREE.ConeGeometry(R * 0.1, R * 0.4, 6), m2, 0, -R * 0.6, R * 0.75, 1, 1, 1, q.head).rotation.x = Math.PI;
  // Beine: Hüfte -> Knie
  q.legs = []; for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const hip = new THREE.Group(); hip.position.set(x * R * 0.55, H + R * 0.1, z * L * 0.36); q.body.add(hip);
    sp(furGeo(R * 0.32, fur, x + z * 3), z > 0 ? m1 : m2, 0, -H * 0.22, 0, 1, 1.9, 1, hip); const knee = new THREE.Group(); knee.position.y = -H * 0.5; hip.add(knee);
    sp(new THREE.CylinderGeometry(R * 0.14, R * 0.12, H * 0.5, 8), o.legCol ? M(o.legCol) : m1, 0, -H * 0.25, 0, 1, 1, 1, knee); sp(new THREE.SphereGeometry(R * 0.17, 8, 6), o.legCol ? M(o.legCol) : m1, 0, -H * 0.5 + R * 0.06, R * 0.06, 1, 0.6, 1.3, knee);
    q.legs.push({ hip, knee, front: z > 0, side: x }); }
  // Schwanz
  q.tail = new THREE.Group(); q.tail.position.set(0, H + R * 0.6, -L * 0.48); q.body.add(q.tail);
  const tl = tail === 'goat' ? sp(new THREE.ConeGeometry(R * 0.12, R * 0.4, 6), m2, 0, R * 0.15, -R * 0.05, 1, 1, 1, q.tail) : sp(furGeo(R * 0.28, fur * 1.3, 11), m2, 0, -R * 0.6, -R * 0.15, 1, 2.6, 1, q.tail);
  return q;
}
// o: pos, yaw, gait (Phase), run 0..1, walk 0..1, lie 0..1, headY, headP, mouth, wag, dig, jump (Beine angezogen), scale, sleep
function poseQ(q, o = {}) {
  const { pos = V(0, 0, 0), yaw = 0, gait = 0, walk = 0, run = 0, lie = 0, headY = 0, headP = 0, mouth = 0, wag = 0, dig = 0, jump = 0, scale = 1, T = 0, vis = true, crouch = 0 } = o; const { H = 0.6, R = 0.2 } = q.o;
  q.root.visible = vis; if (!vis) return; q.root.position.copy(pos); q.root.rotation.set(0, yaw, 0); q.root.scale.setScalar(scale);
  const amp = walk * 0.45 + run * 0.9; const lieY = -(H * 0.85) * lie;
  q.body.position.y = lieY - crouch * H * 0.25 + run * Math.abs(Math.sin(gait)) * 0.06 + walk * Math.abs(Math.sin(gait * 2)) * 0.015; q.body.rotation.x = dig * 0.25 - jump * 0.25 + run * 0.05 * Math.sin(gait * 2) - crouch * 0.1;
  q.legs.forEach((l, i) => { const ph = run > 0.5 ? gait + (l.front ? 0 : Math.PI * 0.6) + (l.side > 0 ? 0.35 : 0) : gait + ((l.front === (l.side < 0)) ? 0 : Math.PI);
    let hx = amp * 0.6 * Math.sin(ph), kx = -amp * 0.7 * Math.max(0, Math.cos(ph));
    if (lie > 0) { hx = lerp(hx, l.front ? -1.45 : 1.3, lie); kx = lerp(kx, l.front ? 1.2 : -2.0, lie); }
    if (dig > 0 && l.front) { hx = lerp(hx, -0.6 + 0.6 * Math.sin(T * 18 + (l.side > 0 ? Math.PI : 0)), dig); kx = lerp(kx, 0.9, dig); }
    if (jump > 0) { hx = lerp(hx, l.front ? -1.0 : 0.9, jump); kx = lerp(kx, l.front ? 1.5 : -1.4, jump); }
    l.hip.rotation.x = hx; l.knee.rotation.x = kx; });
  const sleep = o.sleep || 0; q.neckP.rotation.x = headP * 0.5 + dig * 0.6 + lie * 0.25 + sleep * 0.5; q.head.rotation.set(headP * 0.6 + sleep * 0.4, headY, 0); q.jaw.rotation.x = mouth * 0.5;
  q.tail.rotation.set(q.o.tail === 'curl' ? -0.6 - wag * 0.2 : 0.25 + run * 0.6, 0, Math.sin(T * 12) * 0.4 * wag);
}
// ---------- Sumpf ----------
ground.material.map = G.gEu; ground.material.needsUpdate = true;
G.swamp = new THREE.Group(); scene.add(G.swamp); conifers(G.swamp, 80, 18, [300, -200, 260], 0x24402a, (x, z) => Math.abs(x) < 22 && z > -25 && z < 40); ferns(G.swamp, 120, 17, [120, -40, 90], 0x4a6a2a, (x, z) => Math.abs(x) < 9 && z > -8 && z < 30);
{ const wm = M(0x2a3a2e, { roughness: 0.1, metalness: 0.3 }); [[-8, -10, 7], [9, -14, 9], [-3, -26, 12], [14, 6, 6], [-15, 4, 5]].forEach(([x, z, r]) => { const p = new THREE.Mesh(new THREE.CircleGeometry(r, 32), wm); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.02, z); G.swamp.add(p); }); }
// Häuser (Dorf)
G.village = new THREE.Group(); scene.add(G.village); { const wl = M(0xe8dcc0), rf = M(0xb84a2a); for (let k = 0; k < 5; k++) { const h = new THREE.Group(); h.position.set(4 + (k % 3) * 2.6, 0, 3 + Math.floor(k / 3) * 2.8); h.rotation.y = k * 0.4; G.village.add(h);
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 1.5), wl); b.position.y = 0.65; b.castShadow = true; h.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.9, 4), rf); r.position.y = 1.75; r.rotation.y = Math.PI / 4; r.castShadow = true; h.add(r); } }
// ---------- Hydra ----------
const hydM = M(0x2e4a2a, { roughness: 0.6, bumpMap: scaleTex, bumpScale: 3 }), bellyM = M(0x8a8a5a, { roughness: 0.7 }), spikeM = M(0xe8e0c8, { roughness: 0.4 }), xrayM = M(0x4ab0ff, { transparent: true, opacity: 0.32, emissive: 0x1a5aaa, emissiveIntensity: 0.6, depthWrite: false });
const stumpM = M(0xc8283a, { roughness: 0.5, emissive: 0x3a0008 }), sealM = M(0x7a1a26, { roughness: 0.8, bumpMap: scaleTex, bumpScale: 2 }), charM = M(0x1a1412, { roughness: 1 }), cellM = M(0x8aff6a, { emissive: 0x4aff2a, emissiveIntensity: 1.2 });
const HB = makeDino({ col: 0x2e4a2a, col2: 0x8a8a5a, col3: 0x1e321c, stripe: 2, bump: 3,
  keys: [[-5.5, -0.3, 0.05, 0.06], [-4.5, -0.1, 0.18, 0.2], [-3.2, 0.1, 0.4, 0.42], [-1.8, 0.3, 0.75, 0.72], [-0.4, 0.4, 1.0, 0.95], [1.0, 0.45, 1.05, 1.0], [2.0, 0.5, 0.9, 0.85], [2.6, 0.7, 0.7, 0.65], [2.9, 0.9, 0.5, 0.5]],
  head: { L: 0.3, W: 0.1, H: 0.1, sn: 0.5, jw: 0.5, teeth: 0 }, leg: { l1: 0.75, l2: 0.6, l3: 0.01, foot: 0.14, r: 0.3 }, hipW: 0.85, quad: { z: 2.0, y: -0.05, w: 0.75, leg: { l1: 0.7, l2: 0.55, l3: 0.01, foot: 0.13, r: 0.26 } }, arm: null });
HB.headG.visible = false; { const r = rng(4); for (let k = 0; k < 14; k++) { const u = 0.12 + k * 0.06; const kk = samp(HB.d.keys, u); const s = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45 + r() * 0.2, 6), spikeM); s.position.set(0, kk[1] + kk[3] * 0.95, kk[0]); s.rotation.x = -0.4; HB.torso.add(s); } }
const HD = { L: 0.95, W: 0.24, H: 0.3, sn: 0.55, jw: 0.5, teeth: 12 };
const hdUp = headMesh(HD, true, HB.mat, HB.d).geometry, hdLo = headMesh(HD, false, HB.mat, HB.d).geometry;
function makeHead() { const h = new THREE.Group(); scene.add(h); const up = new THREE.Mesh(hdUp, HB.mat); up.castShadow = true; up.position.z = -0.1; h.add(up); h.jaw = new THREE.Group(); h.jaw.position.set(0, -0.02, -0.12); h.add(h.jaw); const lo = new THREE.Mesh(hdLo, HB.mat); lo.castShadow = true; h.jaw.add(lo);
  const tg = new THREE.ConeGeometry(1, 1, 6); for (const s of [-1, 1]) { for (let k = 0; k < 9; k++) { const t = 0.25 + k * 0.08; const q = headProfD(HD, true, t); const tt = new THREE.Mesh(tg, dtoothM); tt.scale.set(0.018, 0.07, 0.018); tt.rotation.x = Math.PI; tt.position.set(-s * q.w * 0.85, -q.bot - 0.02, q.z - 0.1); h.add(tt); }
    const q = headProfD(HD, true, 0.18); const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), M(0xffd21a, { emissive: 0x6a4a00 })); e.position.set(-s * q.w * 0.8, q.top * 0.55, q.z - 0.1); h.add(e); const pu = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.06, 0.012), dpupM); pu.position.copy(e.position).add(V(-s * 0.04, 0, 0)); h.add(pu);
    const hn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 6), spikeM); hn.position.set(-s * 0.12, 0.2, -0.15); hn.rotation.set(-1.0, 0, -s * 0.3); h.add(hn); }
  h.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return h; }
// Hälse: Rohr entlang einer Kurve, Kopf am Ende; state: len (0..1), head (0..1), stump ('', 'bleed', 'seal', 'char'), split (0..1)
const NS = 30, NR = 12; const neckGeo = () => tubeGeo(NS, NR);
const necks = [...Array(5)].map((_, k) => { const n = { g: neckGeo(), heads: [makeHead(), makeHead()], k }; n.mesh = new THREE.Mesh(n.g, hydM); n.mesh.castShadow = true; n.mesh.frustumCulled = false; scene.add(n.mesh);
  n.cap = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, 6.283, 0, Math.PI / 2), stumpM); scene.add(n.cap); n.ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 8, 24), sealM); scene.add(n.ring);
  n.cells = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), cellM, 40); n.cells.frustumCulled = false; scene.add(n.cells); return n; });
G.nkBase = [[-0.55, 0], [0.55, 0], [0, 0.1], [-1.0, -0.15], [1.0, -0.15]];
function neckCurve(n, T, o) { HB.root.updateMatrixWorld(true); const [bx, bz] = G.nkBase[n.k]; const b = HB.torso.localToWorld(V(bx * 0.8, 0.85, 2.3 + bz)); const ang = [-0.45, 0.45, 0, -0.85, 0.85][n.k] + (o.spread || 0) * [-1, 1, 0, -1, 1][n.k];
  const L = 3.6 * (0.25 + 0.75 * (o.len ?? 1)); const yaw = HB.root.rotation.y; const dir = V(Math.sin(yaw + ang), 0, Math.cos(yaw + ang)); const sw = Math.sin(T * 1.2 + n.k * 1.7) * 0.25;
  const p1 = b.clone().add(dir.clone().multiplyScalar(L * 0.25)).add(V(sw * 0.3, L * 0.45, 0)), p2 = b.clone().add(dir.clone().multiplyScalar(L * 0.55)).add(V(sw, L * 0.8 + (o.lift || 0), 0)), p3 = b.clone().add(dir.clone().multiplyScalar(L * 0.85 + (o.reach || 0))).add(V(sw * 1.2, L * 0.9 + (o.lift || 0) - (o.dive || 0) * 2.5, 0));
  return new THREE.CatmullRomCurve3([b, p1, p2, p3]); }
function poseNeck(n, T, o = {}) { const vis = o.vis !== false; n.mesh.visible = vis; n.heads.forEach(h => h.visible = false); n.cap.visible = n.ring.visible = n.cells.visible = false; if (!vis) return;
  const c = neckCurve(n, T, o); const p = n.g.attributes.position, col = n.g.attributes.color; const up = V(0, 1, 0); const R0 = 0.42, R1 = 0.26;
  for (let i = 0; i < NS; i++) { const u = i / (NS - 1); const q = c.getPoint(u), tg = c.getTangent(u); const side = Math.abs(tg.y) > 0.95 ? V(1, 0, 0) : tg.clone().cross(up).normalize(); const u2 = side.clone().cross(tg).normalize(); const r = lerp(R0, R1, u);
    for (let j = 0; j < NR; j++) { const a = j / NR * 6.283; const pp = q.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(u2, Math.sin(a) * r); p.setXYZ(i * NR + j, pp.x, pp.y, pp.z); const cc = new THREE.Color(0x2e4a2a).lerp(new THREE.Color(0x8a8a5a), sm(-0.2, -0.7, Math.sin(a))); col.setXYZ(i * NR + j, cc.r, cc.g, cc.b); } }
  p.needsUpdate = true; col.needsUpdate = true; n.g.computeVertexNormals(); n.mesh.material = o.xray ? xrayM : hydM;
  const end = c.getPoint(1), tg = c.getTangent(1); n.end = end; n.tg = tg; const hs = o.head ?? 1, sp = o.split ?? 0;
  const place = (h, s, rot) => { h.visible = s > 0.01; if (!h.visible) return; h.position.copy(end); const look = end.clone().add(tg.clone().applyAxisAngle(V(0, 1, 0), rot).add(V(0, -0.35 - (o.dive || 0), 0))); h.lookAt(look); h.scale.setScalar(s); h.jaw.rotation.x = (o.jaw ?? 0.1) + 0.1 * Math.sin(T * 2 + n.k); };
  if (sp > 0) { place(n.heads[0], hs * sp, 0.55); place(n.heads[1], hs * sp, -0.55); } else place(n.heads[0], hs, 0);
  if (o.stump && hs < 0.6) { const cm = o.stump === 'seal' ? sealM : o.stump === 'char' ? charM : stumpM; n.cap.visible = true; n.cap.material = cm; n.cap.position.copy(end); n.cap.quaternion.setFromUnitVectors(V(0, 1, 0), tg); n.cap.scale.set(R1, 0.08, R1);
    if (o.stump === 'seal' || o.ring) { n.ring.visible = true; n.ring.position.copy(end).addScaledVector(tg, -0.05); n.ring.quaternion.setFromUnitVectors(V(0, 0, 1), tg); n.ring.scale.setScalar(R1 * lerp(1.05, 0.6, o.ring ?? 1)); } }
  if (o.cells) { n.cells.visible = true; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(); for (let i = 0; i < 40; i++) { const u = 0.35 + 0.65 * ((i * 0.618 + T * 0.15) % 1); const pp = c.getPoint(u).add(V(Math.sin(i * 7) * 0.15, Math.cos(i * 5) * 0.15, Math.sin(i * 3) * 0.15)); const s = o.cells * (0.7 + 0.5 * Math.sin(T * 4 + i)); m4.compose(pp, q4, V(s, s, s)); n.cells.setMatrixAt(i, m4); } n.cells.instanceMatrix.needsUpdate = true; } }
function poseHydra(T, o = {}) { const vis = o.vis !== false; poseDino(HB, { pos: o.pos || V(0, 0, 0), yaw: o.yaw ?? 0, T, walk: o.walk || 0, amp: o.amp || 0, vis }); HB.mat.transparent = false; HB.body.material = o.xray ? xrayM : HB.mat;
  necks.forEach((n, k) => poseNeck(n, T, Object.assign({ vis: vis && k < (o.n ?? 3), xray: o.xray }, o.all || {}, (o.nk || {})[k] || {}))); }
const neckEnd = k => necks[k].end.clone();
// Blut / Feuer-Partikel
G.blood = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), M(0xb0101a, { roughness: 0.3, emissive: 0x2a0000 }), 120); G.blood.frustumCulled = false; scene.add(G.blood);
function bloodAt(p, dir, t, k) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Z = new THREE.Matrix4().makeScale(0, 0, 0); const r = rng(3); G.blood.visible = k > 0; for (let i = 0; i < 120; i++) { const ph = (t * 1.2 + r()) % 1; const v = dir.clone().multiplyScalar(2 + r() * 2).add(V((r() - 0.5) * 1.5, r(), (r() - 0.5) * 1.5)); const pp = p.clone().addScaledVector(v, ph).add(V(0, -4.9 * ph * ph, 0)); if (pp.y < 0) pp.y = 0.02; m4.compose(pp, q, V(1, 1, 1).multiplyScalar(k)); G.blood.setMatrixAt(i, k > 0 ? m4 : Z); } G.blood.instanceMatrix.needsUpdate = true; }
G.fire = (() => { const N = 400, r = rng(8); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const col = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const c = new THREE.Color().setHSL(0.02 + r() * 0.1, 1, 0.5 + r() * 0.2); col.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, size: 0.35, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; scene.add(p); return p; })();
function fireAt(p, T, k, s = 1) { const a = G.fire.geometry.attributes.position; G.fire.visible = k > 0; G.fire.material.size = 0.35 * s; const r = rng(5); for (let i = 0; i < 400; i++) { const ph = (T * 1.6 + r()) % 1; a.setXYZ(i, p.x + (r() - 0.5) * 0.4 * s * (1 - ph), p.y + ph * 1.2 * s, p.z + (r() - 0.5) * 0.4 * s * (1 - ph)); } a.needsUpdate = true; }
// ---------- Eidechse ----------
const LIZ = makeDino({ col: 0x6a8a3a, col2: 0xd8d0a0, col3: 0x3a5a22, stripe: 18, bump: 1.5,
  keys: [[-0.26, 0.0, 0.014, 0.012], [-0.25, 0.0, 0.02, 0.018], [-0.12, 0.01, 0.03, 0.025], [0.0, 0.01, 0.04, 0.03], [0.1, 0.01, 0.042, 0.032], [0.18, 0.01, 0.035, 0.028], [0.22, 0.015, 0.03, 0.024]],
  head: { L: 0.07, W: 0.025, H: 0.022, sn: 0.4, jw: 0.5, teeth: 0 }, leg: { l1: 0.03, l2: 0.028, l3: 0.01, foot: 0.008, r: 0.01 }, hipW: 0.035, quad: { z: 0.16, y: 0, w: 0.035, leg: { l1: 0.028, l2: 0.026, l3: 0.01, foot: 0.008, r: 0.009 } }, arm: null });
G.ltail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.003, 0.24, 8), M(0x6a8a3a, { bumpMap: scaleTex, bumpScale: 1 })); G.ltail.rotation.z = Math.PI / 2; scene.add(G.ltail);
// ---------- Plattwurm ----------
const wormM = M(0x6a4a32, { roughness: 0.45, bumpMap: scaleTex, bumpScale: 0.4 }), wEyeW = M(0xf4f0e8), wEyeB = M(0x1a1410);
function wormHead() { const h = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), wormM); b.scale.set(0.09, 0.025, 0.08); h.add(b); for (const s of [-1, 1]) { const au = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 8), wormM); au.scale.z = 0.35; au.rotation.set(Math.PI / 2, 0, s * 1.1); au.position.set(s * 0.075, 0, 0.02); h.add(au);
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), wEyeW); e.position.set(s * 0.028, 0.02, 0.025); e.scale.y = 0.5; h.add(e); const eb = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), wEyeB); eb.position.set(s * 0.03, 0.028, 0.03); h.add(eb); } return h; }
G.worm = [0, 1, 2].map(k => { const g = new THREE.Group(); scene.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), wormM); b.scale.set(0.085, 0.022, 0.13); g.add(b); g.head = wormHead(); g.head.position.z = 0.13; g.add(g.head); g.head2 = wormHead(); g.head2.position.z = 0.13; g.add(g.head2); return g; });
G.dish = new THREE.Mesh(new THREE.CircleGeometry(3, 48), M(0x3a8a3a, { roughness: 0.3 })); G.dish.rotation.x = -Math.PI / 2; G.dish.position.y = 0.005; scene.add(G.dish);
function poseWorm(k, pos, { head = 1, split = 0, vis = true, yaw = 0, T = 0 } = {}) { const g = G.worm[k]; g.visible = vis; if (!vis) return; g.position.copy(pos); g.rotation.set(0, yaw, Math.sin(T * 3 + k) * 0.03); const s = Math.max(0.01, head);
  if (split > 0) { g.head.rotation.y = 0.5 * split; g.head2.rotation.y = -0.5 * split; g.head2.visible = true; g.head.scale.setScalar(s); g.head2.scale.setScalar(s * split); g.head.position.x = 0.04 * split; g.head2.position.x = -0.04 * split; } else { g.head.rotation.y = 0; g.head.position.x = 0; g.head2.visible = false; g.head.scale.setScalar(s); } }
// ---------- Hirsch, Rind, Pferd, Elefant ----------
const deer = makeQuad({ H: 0.95, L: 1.15, R: 0.25, col: 0x9a6a3e, col2: 0xd8c0a0, fur: 0.03, ears: 'prick', tail: 'goat', snout: 0.2, seed: 5 });
deer.antler = new THREE.Group(); deer.head.add(deer.antler); deer.antler.position.set(0, 0.14, -0.02); { const am = M(0xd8c8a8, { roughness: 0.6 }); for (const s of [-1, 1]) { const main = new THREE.CatmullRomCurve3([V(s * 0.06, 0, 0), V(s * 0.25, 0.3, -0.12), V(s * 0.35, 0.65, -0.05), V(s * 0.3, 0.95, 0.1)]); deer.antler.add(new THREE.Mesh(new THREE.TubeGeometry(main, 16, 0.025, 6), am));
  for (const u of [0.3, 0.55, 0.8]) { const p = main.getPoint(u); const t = new THREE.CatmullRomCurve3([p, p.clone().add(V(s * 0.03, 0.12, 0.15)), p.clone().add(V(s * 0.02, 0.26, 0.2))]); deer.antler.add(new THREE.Mesh(new THREE.TubeGeometry(t, 8, 0.016, 5), am)); } } }
const cows = [0, 1].map(i => makeQuad({ H: 0.75, L: 1.4, R: 0.38, col: i ? 0x2a2420 : 0xf0ece0, col2: i ? 0xf0ece0 : 0x2a2420, fur: 0.02, ears: 'goat', tail: 'goat', horns: true, snout: 0.18, seed: 21 + i }));
const horse = makeQuad({ H: 1.0, L: 1.3, R: 0.3, col: 0x7a4a2a, col2: 0x3a2418, fur: 0.02, ears: 'prick', tail: 'bushy', snout: 0.28, seed: 31 });
const ele = makeQuad({ H: 1.4, L: 2.2, R: 0.75, col: 0x8a8a88, col2: 0x7a7a78, fur: 0.02, ears: 'goat', tail: 'goat', snout: 0.1, seed: 41, eyeR: 0.6 });
{ const em = ele.mats[0]; const tr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.1, 0.4), V(0, -0.5, 0.6), V(0, -1.0, 0.65), V(0, -1.4, 0.75)]), 16, 0.12, 10), em); ele.head.add(tr);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 10), em); ear.scale.set(0.12, 1, 0.9); ear.position.set(s * 0.55, -0.05, -0.15); ear.rotation.y = s * 0.4; ele.head.add(ear); const tu = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.6, 8), M(0xf4ecd8)); tu.position.set(s * 0.18, -0.45, 0.55); tu.rotation.x = 2.4; ele.head.add(tu); } }
function person(col) { const g = new THREE.Group(); scene.add(g); const jm = M(col), pm = M(0x3a3028), sk = M(0xd8a888); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 4, 12), jm); b.position.y = 1.05; b.castShadow = true; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), sk); h.position.y = 1.6; g.add(h);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.6, 4, 8), pm); l.position.set(s * 0.1, 0.4, 0); l.castShadow = true; g.add(l); } g.arm = new THREE.Group(); g.arm.position.set(0.25, 1.35, 0); g.add(g.arm); const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5, 4, 8), jm); a.position.y = -0.3; g.arm.add(a); const a2 = a.clone(); a2.position.set(-0.5, -0.3 + 1.35 - 1.35, 0); return g; }
const human = person(0x2a4a8a), herc = person(0x8a6a3a), nephew = person(0x8a3a2a);
G.sword = new THREE.Group(); herc.arm.add(G.sword); G.sword.position.y = -0.6; { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, 0.015), M(0xd8dce0, { metalness: 0.8, roughness: 0.2 })); bl.position.y = -0.5; G.sword.add(bl); const gd = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 0.05), M(0x8a6a2a, { metalness: 0.6 })); G.sword.add(gd); }
G.torch = new THREE.Group(); nephew.arm.add(G.torch); G.torch.position.y = -0.6; { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.7, 8), M(0x6a4a2a)); st.position.y = -0.25; G.torch.add(st); }
function hideAll() { poseHydra(0, { vis: false }); poseDino(LIZ, { vis: false }); G.ltail.visible = false; G.worm.forEach(w => w.visible = false); G.dish.visible = false; [deer, ...cows, horse, ele].forEach(q => q.root.visible = false); [human, herc, nephew].forEach(p => p.visible = false); G.blood.visible = false; G.fire.visible = false; G.village.visible = false; rex.root.visible = false; }
function mood(m) { const P = { swamp: [0x6a8aa8, 0xd8dcc8, 0xfff0d8, 2.6, 1.5, 0xc8d0c0], lab: [0x2a4a3a, 0x3a6a4a, 0xffffff, 2.4, 1.8, 0x3a6a4a], dark: [0x0a1220, 0x1a2a40, 0xb8d0ff, 1.6, 1.0, 0x0a1220], fire: [0x3a2a3a, 0xd88a5a, 0xffb070, 2.4, 1.2, 0x8a6050], dusk: [0x4a5a9a, 0xf0a070, 0xffb070, 2.6, 1.3, 0xd8a890] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); }
