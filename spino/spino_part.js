// ---------- Spinosaurus: Zeitreise (Trias, Vulkane, Europa, Afrika), Dinos, Krokodil-Verwandte, Fische ----------
const G = {}; world.visible = false; GRASS.visible = false;
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, o));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Böden
const mkGround = (base, cols, seed) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed); for (let k = 0; k < 3500; k++) { g.globalAlpha = 0.1 + r() * 0.2; g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 9, 0, 7); g.fill(); } g.globalAlpha = 1; });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90); t.colorSpace = THREE.SRGBColorSpace; return t; };
G.gTri = mkGround('#a8643e', ['#8a4a2a', '#c07a4a', '#9a5a36', '#b8845a'], 3); G.gEu = mkGround('#5a6a34', ['#4a5a2a', '#6a7a3a', '#7a6a44', '#3e4e24'], 4); G.gAf = mkGround('#b89464', ['#a07c50', '#c8a878', '#8a6c44', '#d0b488'], 5);
// Fluss (alles mit z < 0 ist Wasser)
G.water = new THREE.Mesh(new THREE.PlaneGeometry(800, 400), M(0x2e5a5c, { roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.88 })); G.water.rotation.x = -Math.PI / 2; G.water.position.set(0, 0.04, -200); scene.add(G.water);
G.bank = new THREE.Mesh(new THREE.PlaneGeometry(800, 1.6), M(0x6a5a3a, { roughness: 0.95 })); G.bank.rotation.x = -Math.PI / 2; G.bank.position.set(0, 0.03, 0.4); scene.add(G.bank);
// Pflanzen
const fernG = (() => { const g = new THREE.PlaneGeometry(0.35, 1.6, 1, 8); g.translate(0, 0.8, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * Math.sin(Math.PI * y / 1.6) * 1.4); p.setZ(i, 0.25 * y * y); } g.computeVertexNormals(); return g; })();
function ferns(group, n, seed, area, col, avoid) { const r = rng(seed); const N = n * 9; const im = new THREE.InstancedMesh(fernG, M(col, { side: THREE.DoubleSide, roughness: 0.6 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let c = 0;
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area[0], z = area[1] + r() * area[2]; if (avoid && avoid(x, z)) continue; const s = 0.6 + r() * 1.2; for (let k = 0; k < 9; k++) { m4.compose(V(x, 0, z), q.setFromEuler(new THREE.Euler(-0.5 - r() * 0.4, k / 9 * 6.28 + r(), 0, 'YXZ')), V(s, s, s)); im.setMatrixAt(c++, m4); } }
  im.count = c; im.castShadow = true; group.add(im); }
function conifers(group, n, seed, area, col, avoid, hs = 1) { const r = rng(seed); const tm = M(0x4a3424, { roughness: 0.9 }), lm = M(col, { roughness: 0.8, flatShading: true }); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area[0], z = area[1] + r() * area[2]; if (avoid && avoid(x, z)) continue; const h = (8 + r() * 10) * hs;
  const t = new THREE.Group(); t.position.set(x, 0, z); group.add(t); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * hs, 0.35 * hs, h, 7), tm); tr.position.y = h / 2; tr.castShadow = true; t.add(tr);
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.6 - k * 0.4) * hs * (0.8 + r() * 0.4), h * 0.28, 8), lm); c.position.y = h * (0.42 + k * 0.13); c.castShadow = true; t.add(c); } } }
function cycads(group, n, seed, area, avoid) { const r = rng(seed); const tm = M(0x6a5236, { roughness: 0.95, bumpMap: scaleTex, bumpScale: 2 }), lm = M(0x5a7a2e, { side: THREE.DoubleSide, roughness: 0.6 }); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area[0], z = area[1] + r() * area[2]; if (avoid && avoid(x, z)) continue; const h = 1.5 + r() * 4;
  const t = new THREE.Group(); t.position.set(x, 0, z); group.add(t); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, h, 9), tm); tr.position.y = h / 2; tr.castShadow = true; t.add(tr);
  for (let k = 0; k < 12; k++) { const f = new THREE.Mesh(fernG, lm); f.position.y = h; f.scale.setScalar(1.6 + r() * 0.6); f.rotation.set(-0.9 - r() * 0.4, k / 12 * 6.28, 0, 'YXZ'); f.castShadow = true; t.add(f); } } }
const clear = (x, z) => Math.abs(x) < 26 && z > -40 && z < 30;
G.tri = new THREE.Group(); scene.add(G.tri); ferns(G.tri, 120, 7, [160, -90, 160], 0x5a6a2a, (x, z) => Math.abs(x) < 6 && z > -6 && z < 40); conifers(G.tri, 50, 8, [260, -140, 200], 0x3a4a22, clear);
{ const r = rng(12); for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(20 + r() * 25, 30 + r() * 25, 18 + r() * 25, 9), M(0xa8603a, { flatShading: true, roughness: 0.95 })); m.position.set((r() - 0.5) * 500, 8, -160 - r() * 150); G.tri.add(m); } }
G.eu = new THREE.Group(); scene.add(G.eu); ferns(G.eu, 160, 17, [160, 0, 110], 0x4a7a2a, (x, z) => Math.abs(x) < 14 && z < 22); conifers(G.eu, 70, 18, [300, 14, 160], 0x2e4a24, (x, z) => Math.abs(x) < 20 && z < 30); conifers(G.eu, 40, 19, [400, -260, 60], 0x2e4a24);
G.af = new THREE.Group(); scene.add(G.af); ferns(G.af, 70, 27, [160, 0, 110], 0x6a7a34, (x, z) => Math.abs(x) < 16 && z < 26); cycads(G.af, 40, 28, [200, 8, 150], (x, z) => Math.abs(x) < 18 && z < 28); cycads(G.af, 30, 29, [400, -240, 60]);
// Vulkane
G.volc = new THREE.Group(); scene.add(G.volc); { const vm = M(0x3a2a24, { flatShading: true, roughness: 0.95 }), lava = M(0xff6a1a, { emissive: 0xff4a00, emissiveIntensity: 2.5 }); [[-60, -190, 60], [70, -230, 75], [0, -300, 50]].forEach(([x, z, h]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(h * 1.1, h, 14, 1, true), vm); c.position.set(x, h / 2, z); G.volc.add(c); const cr = new THREE.Mesh(new THREE.SphereGeometry(h * 0.16, 12, 8), lava); cr.position.set(x, h * 0.98, z); G.volc.add(cr);
  for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(h * (0.25 + k * 0.1), 12, 8), M(0x2a2220, { roughness: 1, transparent: true, opacity: 0.85 })); s.position.set(x + k * 6, h * (1.2 + k * 0.45), z - k * 4); s.userData.k = k; G.volc.add(s); } }); }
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
// Arten (Maße in Metern)
const SPINO = makeDino({ col: 0x5a4a3a, col2: 0xc8b898, col3: 0x3a2e24, stripe: 2.2, cone: true, ros: true, nosT: 0.62,
  keys: [[-8.4, -0.75, 0.03, 0.05], [-7, -0.6, 0.09, 0.15], [-5.5, -0.4, 0.15, 0.26], [-4, -0.2, 0.22, 0.38], [-2.5, -0.02, 0.32, 0.5], [-1, 0.06, 0.45, 0.62], [0.3, 0.05, 0.55, 0.74], [1.5, 0.0, 0.58, 0.76], [2.6, 0.08, 0.46, 0.58], [3.4, 0.45, 0.3, 0.36], [4.1, 0.9, 0.24, 0.28], [4.6, 1.1, 0.22, 0.25]],
  head: { L: 1.85, W: 0.24, H: 0.34, sn: 1, jw: 0.55, pitch: 0.2, teeth: 16 }, leg: { l1: 1.0, l2: 0.95, l3: 0.5, foot: 0.13, r: 0.24 }, hipW: 0.42,
  arm: { x: 0.36, y: -0.35, z: 2.3, r: 0.09, l1: 0.55, l2: 0.45, thumb: 2.2 }, sail: { z: [-2.4, 3.2], h: 1.8 } });
const CARCH = makeDino({ col: 0x6a5a48, col2: 0xd0c0a0, col3: 0x8a3a2a, stripe: 1.4, crest: true,
  keys: [[-7.6, -0.4, 0.03, 0.05], [-6.4, -0.2, 0.1, 0.16], [-5, 0.05, 0.18, 0.3], [-3.5, 0.25, 0.28, 0.45], [-2, 0.4, 0.42, 0.62], [-0.6, 0.48, 0.6, 0.85], [0.6, 0.45, 0.72, 0.98], [1.7, 0.35, 0.72, 0.95], [2.6, 0.55, 0.55, 0.7], [3.2, 1.0, 0.42, 0.52], [3.6, 1.35, 0.38, 0.46]],
  head: { L: 1.75, W: 0.42, H: 0.78, sn: 0.1, jw: 0.5, pitch: 0.25, teeth: 13 }, leg: { l1: 1.55, l2: 1.4, l3: 0.85, foot: 0.17, r: 0.34 }, hipW: 0.62, arm: { x: 0.5, y: -0.45, z: 2.2, r: 0.1, l1: 0.4, l2: 0.35 } });
const ANC = makeDino({ col: 0x8a6a3a, col2: 0xd8c8a0, col3: 0x5a3a22, stripe: 9, s: 1,
  keys: [[-0.62, -0.02, 0.006, 0.008], [-0.48, 0.0, 0.014, 0.02], [-0.33, 0.01, 0.024, 0.034], [-0.18, 0.02, 0.036, 0.05], [-0.04, 0.02, 0.05, 0.065], [0.08, 0.02, 0.055, 0.07], [0.18, 0.03, 0.045, 0.055], [0.25, 0.07, 0.025, 0.03], [0.3, 0.11, 0.022, 0.026]],
  head: { L: 0.1, W: 0.028, H: 0.04, sn: 0.4, jw: 0.5, pitch: 0.2, teeth: 7 }, leg: { l1: 0.1, l2: 0.11, l3: 0.07, foot: 0.015, r: 0.022 }, hipW: 0.045, bump: 0.3,
  quad: { z: 0.15, y: -0.02, w: 0.045, leg: { l1: 0.07, l2: 0.06, l3: 0.01, foot: 0.012, r: 0.016 } }, arm: null });
const BARY = makeDino({ col: 0x5e6a3e, col2: 0xd0c8a0, col3: 0x3a4422, stripe: 3, cone: true, ros: true, nosT: 0.85,
  keys: [[-5, -0.3, 0.02, 0.04], [-4, -0.2, 0.07, 0.12], [-3, -0.08, 0.12, 0.2], [-2, 0.05, 0.18, 0.3], [-1, 0.12, 0.28, 0.4], [0, 0.12, 0.36, 0.48], [0.9, 0.1, 0.38, 0.5], [1.7, 0.15, 0.3, 0.4], [2.3, 0.45, 0.2, 0.24], [2.8, 0.8, 0.16, 0.19], [3.1, 0.95, 0.15, 0.18]],
  head: { L: 1.1, W: 0.15, H: 0.22, sn: 1, jw: 0.55, pitch: 0.25, teeth: 15 }, leg: { l1: 0.85, l2: 0.8, l3: 0.45, foot: 0.1, r: 0.17 }, hipW: 0.3, arm: { x: 0.26, y: -0.25, z: 1.5, r: 0.07, l1: 0.45, l2: 0.38, thumb: 2.6 } });
G.mid = makeDino({ col: 0x7a5a3a, col2: 0xd8c8a0, col3: 0x4a3222, stripe: 4,
  keys: [[-2.4, -0.15, 0.01, 0.02], [-1.9, -0.1, 0.035, 0.06], [-1.4, -0.04, 0.06, 0.1], [-0.9, 0.02, 0.09, 0.15], [-0.4, 0.05, 0.14, 0.2], [0.1, 0.05, 0.17, 0.24], [0.6, 0.06, 0.16, 0.22], [1.0, 0.15, 0.1, 0.12], [1.3, 0.35, 0.08, 0.09], [1.45, 0.45, 0.075, 0.085]],
  head: { L: 0.42, W: 0.08, H: 0.15, sn: 0.3, jw: 0.5, pitch: 0.2, teeth: 10 }, leg: { l1: 0.45, l2: 0.45, l3: 0.27, foot: 0.05, r: 0.08 }, hipW: 0.15, arm: { x: 0.12, y: -0.12, z: 0.75, r: 0.035, l1: 0.18, l2: 0.15 } });
G.mid2 = makeDino(Object.assign({}, G.mid.d, { col: 0x5a4a3e, col3: 0x8a3a22 }));
function makeCroc(col) { return makeDino({ col, col2: 0xb8a880, col3: 0x2e2a1e, stripe: 5, bump: 3,
  keys: [[-3.2, -0.05, 0.02, 0.03], [-2.6, -0.02, 0.07, 0.07], [-1.9, 0.0, 0.13, 0.12], [-1.1, 0.03, 0.22, 0.18], [-0.3, 0.05, 0.32, 0.26], [0.5, 0.06, 0.34, 0.27], [1.3, 0.06, 0.3, 0.24], [1.8, 0.07, 0.2, 0.17], [2.1, 0.08, 0.17, 0.14]],
  head: { L: 0.85, W: 0.17, H: 0.2, sn: 0.8, jw: 0.5, pitch: 0.05, teeth: 12 }, leg: { l1: 0.32, l2: 0.3, l3: 0.01, foot: 0.06, r: 0.11 }, hipW: 0.3, quad: { z: 1.45, y: -0.02, w: 0.28, leg: { l1: 0.3, l2: 0.28, l3: 0.01, foot: 0.05, r: 0.09 } }, arm: null }); }
G.croc = makeCroc(0x5a4e34); G.croc2 = makeCroc(0x4a4430); G.prey = makeDino({ col: 0x7a7a5a, col2: 0xc8c0a0, col3: 0x5a5a3a, stripe: 3,
  keys: [[-3, 0.0, 0.03, 0.04], [-2.2, 0.1, 0.12, 0.15], [-1.2, 0.2, 0.3, 0.35], [0, 0.3, 0.6, 0.6], [1.2, 0.3, 0.62, 0.6], [2, 0.4, 0.4, 0.4], [2.6, 0.8, 0.18, 0.2], [3.2, 1.2, 0.14, 0.15]],
  head: { L: 0.5, W: 0.12, H: 0.18, sn: 0.2, jw: 0.4, pitch: 0.4, teeth: 0 }, leg: { l1: 0.8, l2: 0.6, l3: 0.01, foot: 0.1, r: 0.2 }, hipW: 0.45, quad: { z: 1.6, y: 0, w: 0.4, leg: { l1: 0.7, l2: 0.55, l3: 0.01, foot: 0.1, r: 0.17 } }, arm: null });
// Fische
const fishG = (() => { const g = new THREE.SphereGeometry(1, 16, 10); g.scale(0.12, 0.2, 0.6); return g; })();
function makeFish(col) { const f = new THREE.Group(); scene.add(f); const b = new THREE.Mesh(fishG, M(col, { roughness: 0.3, metalness: 0.35 })); b.castShadow = true; f.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.35, 3), M(col, { roughness: 0.4 })); t.scale.z = 0.15; t.rotation.x = Math.PI / 2; t.position.z = -0.7; f.add(t); f.userData.t = t;
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dpupM); e.position.set(0.09, 0.05, 0.4); f.add(e); const e2 = e.clone(); e2.position.x = -0.09; f.add(e2); return f; }
G.fish = [0x8a9aa0, 0x9a8a6a, 0x7a8a8a, 0xa0a090, 0x6a7a80].map(makeFish);
function poseFish(f, pos, yaw, T, vis = true, s = 1) { f.visible = vis; if (!vis) return; f.position.copy(pos); f.rotation.set(0, yaw, 0); f.scale.setScalar(s); f.userData.t.rotation.y = Math.sin(T * 12) * 0.4; }
function hideAll() { [SPINO, CARCH, ANC, BARY, G.mid, G.mid2, G.croc, G.croc2, G.prey].forEach(o => poseDino(o, { vis: false })); G.fish.forEach(f => f.visible = false); rex.root.visible = false; }
function era(e) { G.tri.visible = e === 'tri' || e === 'volc'; G.volc.visible = e === 'volc'; G.eu.visible = e === 'eu'; G.af.visible = e === 'af'; G.water.visible = G.bank.visible = e === 'eu' || e === 'af'; G.ash.visible = e === 'volc';
  ground.material.map = e === 'eu' ? G.gEu : e === 'af' ? G.gAf : G.gTri; }
function mood(m) { const P = { tri: [0x8ab0d0, 0xf0d0a0, 0xffe0b0, 3.0, 1.4, 0xe8c8a0], volc: [0x3a1a12, 0xd8602a, 0xff8a4a, 2.2, 0.9, 0x8a4028], eu: [0x7aaad8, 0xe8ecd8, 0xfff0d0, 3.0, 1.5, 0xc8d8c8], af: [0x8ab4d8, 0xf2dcb0, 0xfff0c8, 3.2, 1.5, 0xead8b8], sunset: [0x5a6aa8, 0xf0a070, 0xffb070, 2.6, 1.2, 0xe0b090] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); }
const depth = z => clamp(-z * 0.22, 0, 1.6); // Wassertiefe am Ort z
