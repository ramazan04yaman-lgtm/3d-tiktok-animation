// ---------- Rehgarten: Garten am Waldrand, Zaun, Beete, Obstbäume, Wiese, Rehe ----------
world.children.forEach(c => { if (c !== GRASS) c.visible = false; });
const G = {}; const garden = new THREE.Group(); scene.add(garden);
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8 }, o));
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 160 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
function sunAt2(p, ext = 6) { sun.position.copy(p).add(V(-30, 30, 22)); sun.target.position.copy(p); const c = sun.shadow.camera; if (c.right !== ext) { c.left = c.bottom = -ext; c.right = c.top = ext; c.updateProjectionMatrix(); } }
function mood(m) { const P = { day: [0x7fb0de, 0xeef0dc, 0xfff0d0, 3.2, 1.5, 0xd8e0d0], dawn: [0x8aa6cc, 0xf6d8b8, 0xffd4a0, 2.6, 1.35, 0xe8d4c0], dusk: [0x5a64a0, 0xf2a46a, 0xffa868, 2.6, 1.15, 0xd8a888] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); }
{ const c = new THREE.Color(), r = rng(8); for (let i = 0; i < GRASS_BASE.length; i++) { c.setHSL(0.24 + r() * 0.05, 0.45, 0.24 + r() * 0.14); GRASS.setColorAt(i, c); } GRASS.instanceColor.needsUpdate = true; }
const box = (w, h, d, m, x, y, z, parent = garden) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
const cyl = (r0, r1, h, m, x, y, z, seg = 12, parent = garden) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; parent.add(c); return c; };
const woodTex = (base) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 240; i++) { g.strokeStyle = `rgba(60,35,15,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - .5) * 20, h / 3, x + (r() - .5) * 20, h * 2 / 3, x + (r() - .5) * 10, h); g.stroke(); } });
const woodM = M(0xffffff, { map: woodTex('#b98c58'), roughness: 0.85 }), woodDM = M(0xffffff, { map: woodTex('#7a5232'), roughness: 0.85 });
const gridTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#b8bcc0'; g.lineWidth = 3; for (let i = 2; i < 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
const meshMat = (rx, ry) => { const t = gridTex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.55, roughness: 0.4 }); };
const trunkM = M(0x5b4632, { roughness: 0.95, bumpMap: scaleTex, bumpScale: 1.5 }); const leafMs = [M(0x3d6b2a), M(0x4f7d32), M(0x2f5a24), M(0x5a8436)].map(m => (m.flatShading = true, m));
// ---------- Haus, Wald, Schuppen ----------
const FX = 6, FZ0 = -5, FZ1 = 6, GATE = 0.75; // Zaun-Rechteck, Tor im Norden
{ const r = rng(9);
  const sidingTex = canvasTex(64, 256, (g, w, hh) => { g.fillStyle = '#ece6da'; g.fillRect(0, 0, w, hh); for (let y = 0; y < hh; y += 16) { g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(0, y + 13, w, 3); } }); sidingTex.wrapS = sidingTex.wrapT = THREE.RepeatWrapping; sidingTex.repeat.set(10, 3);
  const hs = new THREE.Group(); hs.position.set(-0.5, 0, 11.5); hs.rotation.y = Math.PI; garden.add(hs); G.house = hs; box(11, 5.6, 6, M(0xffffff, { map: sidingTex }), 0, 2.8, 0, hs);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.5, 2.6, 4, 1), M(0x7a3b2e, { roughness: 0.7 })); rf.rotation.y = Math.PI / 4; rf.scale.set(1.75, 1, 1); rf.position.y = 6.9; rf.castShadow = true; hs.add(rf);
  for (const x of [-3.4, 0, 3.4]) for (const y of [1.6, 4.0]) { box(1.4, 1.25, 0.12, M(0xf7f5f0), x, y, 3.02, hs); box(1.15, 1.02, 0.05, M(0x5d7891, { roughness: 0.15, metalness: 0.3 }), x, y, 3.08, hs); }
  box(1.1, 2.1, 0.1, woodDM, 1.7, 1.05, 3.04, hs); box(4, 0.15, 2.2, M(0x9a9286), 0, 0.075, 4.1, hs);
  // Schuppen
  const sh = new THREE.Group(); sh.position.set(4.4, 0, 3.6); sh.rotation.y = -0.2; garden.add(sh); box(1.8, 1.9, 1.4, woodM, 0, 0.95, 0, sh); const sr = box(2.1, 0.08, 1.7, M(0x4c4a44), 0, 2.0, 0, sh); sr.rotation.z = 0.12; box(0.7, 1.5, 0.05, woodDM, 0.3, 0.75, 0.72, sh);
  // Laubbäume (Wald im Norden + vereinzelt)
  const tree = (x, z, s, parent = garden) => { const t = new THREE.Group(); t.position.set(x, 0, z); parent.add(t); cyl(0.14 * s, 0.24 * s, 3.6 * s, trunkM, 0, 1.8 * s, 0, 8, t);
    for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.0 + r() * 0.7) * s, 1), leafMs[k % 4]); b.position.set((r() - .5) * 2.6 * s, (3.6 + r() * 2.0) * s, (r() - .5) * 2.6 * s); b.castShadow = true; t.add(b); } return t; };
  const spruce = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); garden.add(t); cyl(0.1 * s, 0.2 * s, 2 * s, trunkM, 0, 1 * s, 0, 7, t); for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.5 - k * 0.3) * s, 2.2 * s, 9), M(0x2a4a26, { flatShading: true })); c.position.y = (2.2 + k * 1.3) * s; c.castShadow = true; t.add(c); } };
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 60, z = -9 - r() * 22, sp = r() < 0.3, sc = 1 + r() * 0.5; if (Math.abs(x) < 5 && z > -12.5) continue; if (sp) spruce(x, z, sc + 0.1); else tree(x, z, sc); }
  for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = 20 + r() * 12; const x = Math.cos(a) * d, z = Math.sin(a) * d + 4; if (z < -8) continue; tree(x, z, 0.9 + r() * 0.5); }
  // Büsche am Waldrand
  const bm = [M(0x34552a, { flatShading: true }), M(0x47682e, { flatShading: true })];
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + r() * 0.5, 1), bm[i % 2]); b.position.set((r() - 0.5) * 34, 0.3, -7.6 - r() * 1.6); b.scale.y = 0.75; if (Math.abs(b.position.x) < 4.5) b.position.z -= 2.6; b.castShadow = true; garden.add(b); }
  G.tree = tree; }
// ---------- Rosenbeet ----------
const ROSE = V(-3.0, 0, 0.6); G.buds = [];
{ const bed = new THREE.Group(); bed.position.copy(ROSE); garden.add(bed); G.roseBed = bed; box(2.6, 0.18, 1.0, woodDM, 0, 0.09, 0, bed); box(2.5, 0.03, 0.9, M(0x3b2a1e, { roughness: 1 }), 0, 0.17, 0, bed);
  const r = rng(31); const rl = M(0x2e5226, { flatShading: true }), rl2 = M(0x3c6a2c, { flatShading: true }); const budM = [M(0xc8243c, { roughness: 0.5 }), M(0xe0507a, { roughness: 0.5 })], sepM = M(0x3a6a2a);
  for (let k = 0; k < 5; k++) { const bx = (k - 2) * 0.5, bz = (k % 2 - 0.5) * 0.25; for (let j = 0; j < 6; j++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 + r() * 0.06, 1), j % 2 ? rl : rl2); l.position.set(bx + (r() - .5) * 0.26, 0.3 + r() * 0.35, bz + (r() - .5) * 0.26); l.castShadow = true; bed.add(l); }
    for (let j = 0; j < 5; j++) { const g = new THREE.Group(); const a = r() * 6.28; g.position.set(bx + Math.cos(a) * 0.17, 0.55 + r() * 0.25, bz + Math.sin(a) * 0.17); bed.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), budM[j % 2]); b.scale.set(1, 1.45, 1); b.position.y = 0.03; g.add(b); const s = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.04, 6), sepM); s.rotation.x = Math.PI; g.add(s); G.buds.push(g); } } }
const budsSet = k => G.buds.forEach((b, i) => b.visible = i / G.buds.length >= k);
// ---------- Zaun (Wildschutzzaun) ----------
G.fence = new THREE.Group(); garden.add(G.fence); G.fenceParts = [];
{ const sides = [[-FX, FZ1, -FX, FZ0], [-FX, FZ0, -GATE, FZ0], [GATE, FZ0, FX, FZ0], [FX, FZ0, FX, FZ1], [FX, FZ1, -FX, FZ1]]; const postM = M(0x6a5236, { roughness: 0.9 });
  for (const [x0, z0, x1, z1] of sides) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)); for (let i = 0; i < n; i++) { const a = V(lerp(x0, x1, i / n), 0, lerp(z0, z1, i / n)), b = V(lerp(x0, x1, (i + 1) / n), 0, lerp(z0, z1, (i + 1) / n));
      const g = new THREE.Group(); G.fence.add(g); const len = a.distanceTo(b); const pm = new THREE.Mesh(new THREE.PlaneGeometry(len, 1), meshMat(len * 4, 4)); pm.position.set((a.x + b.x) / 2, 0.5, (a.z + b.z) / 2); pm.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2; pm.castShadow = true; g.add(pm);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1, 8), postM); post.position.set(a.x, 0.5, a.z); post.castShadow = true; g.add(post); g.userData.a = a; G.fenceParts.push(g); }
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1, 8), postM); p2.position.set(x1, 0.5, z1); p2.castShadow = true; G.fenceParts[G.fenceParts.length - 1].add(p2); }
  // Tor
  const gt = new THREE.Group(); G.fence.add(gt); G.gate = gt; const gm = new THREE.Mesh(new THREE.PlaneGeometry(GATE * 2, 1), meshMat(GATE * 8, 4)); gm.position.set(0, 0.5, FZ0); gt.add(gm);
  for (const [w, h, x, y] of [[GATE * 2, 0.05, 0, 0.03], [GATE * 2, 0.05, 0, 0.98], [0.05, 1, -GATE, 0.5], [0.05, 1, GATE, 0.5]]) box(w, h, 0.05, woodDM, x, y, FZ0, gt); G.fenceParts.push(gt); }
function fenceSet(h, build = 1) { G.fence.visible = h > 0 && build > 0; const n = G.fenceParts.length; G.fenceParts.forEach((g, i) => { const k = clamp(build * n * 1.0 - i * 0.9); g.visible = k > 0; g.scale.y = Math.max(1e-3, h * back(k)); }); }
// ---------- Blumen am Tor (Tulpen / Narzissen) ----------
G.tulips = new THREE.Group(); G.narc = new THREE.Group(); garden.add(G.tulips, G.narc);
{ const r = rng(51); const stemM = M(0x3f7a2e), leafM = M(0x4a8a36, { side: THREE.DoubleSide }); const tulM = [M(0xd8202e, { roughness: 0.45 }), M(0xf0c020, { roughness: 0.45 }), M(0xe8508a, { roughness: 0.45 })];
  const petW = M(0xf8f2d8, { roughness: 0.6, side: THREE.DoubleSide }), petY = M(0xf8d838, { roughness: 0.6, side: THREE.DoubleSide }), trumpM = M(0xf2a818, { roughness: 0.5, side: THREE.DoubleSide });
  const soilM = M(0x3b2a1e, { roughness: 1 }); for (const sx of [-1, 1]) { const s = box(1.6, 0.05, 0.7, soilM, sx * 1.75, 0.025, FZ0 - 0.55); s.receiveShadow = true; }
  const cupG = new THREE.LatheGeometry([V(0.0, 0, 0), V(0.03, 0.005, 0), V(0.042, 0.03, 0), V(0.04, 0.06, 0), V(0.028, 0.085, 0)].map(v => new THREE.Vector2(v.x, v.y)), 12);
  for (let i = 0; i < 26; i++) { const sx = i % 2 ? 1 : -1; const x = sx * (1.05 + r() * 1.4), z = FZ0 - 0.3 - r() * 0.5; const h = 0.28 + r() * 0.12;
    const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.set((r() - 0.5) * 0.15, r() * 6, (r() - 0.5) * 0.15); G.tulips.add(t); const st = cyl(0.007, 0.009, h, stemM, 0, h / 2, 0, 5, t); st.castShadow = false;
    const cup = new THREE.Mesh(cupG, tulM[i % 3]); cup.position.y = h - 0.01; cup.castShadow = true; t.add(cup); t.userData.cup = cup;
    for (let k = 0; k < 2; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.22), leafM); l.position.set(0, 0.1, 0); l.rotation.set(0.3 * (k ? 1 : -1), k * 1.6, 0); l.translateY(0.02); t.add(l); }
    const n = new THREE.Group(); n.position.set(x, 0, z); n.rotation.copy(t.rotation); G.narc.add(n); cyl(0.007, 0.009, h, stemM, 0, h / 2, 0, 5, n); const hd = new THREE.Group(); hd.position.y = h; hd.rotation.x = 1.0; n.add(hd);
    for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), i % 3 ? petY : petW); p.scale.set(0.6, 0.12, 1); const a = k / 6 * Math.PI * 2; p.position.set(Math.sin(a) * 0.028, 0, Math.cos(a) * 0.028); p.rotation.y = a; hd.add(p); }
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.035, 10, 1, true), trumpM); tr.position.y = 0.017; hd.add(tr);
    for (let k = 0; k < 2; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.24), leafM); l.position.y = 0.11; l.rotation.set(0.25 * (k ? 1 : -1), k * 1.6, 0); n.add(l); } } }
function flowersSet(tul, narc, eaten = 0) { G.tulips.visible = tul > 0; G.narc.visible = narc > 0; G.tulips.children.forEach((t, i) => { t.scale.setScalar(Math.max(1e-3, tul)); t.userData.cup.visible = i / G.tulips.children.length >= eaten; }); G.narc.children.forEach((n, i) => n.scale.setScalar(Math.max(1e-3, clamp(narc * 1.6 - (i % 5) * 0.12)))); }
// ---------- Junge Obstbäume (Westseite, vor dem Zaun) ----------
G.fruit = []; const FRUIT = [V(-7.3, 0, -2.6), V(-7.3, 0, 0.2), V(-7.3, 0, 3.0)];
{ const r = rng(61); const barkM = M(0x5a4636, { roughness: 0.9, bumpMap: scaleTex, bumpScale: 1 }), woodW = M(0xd8c49a, { roughness: 0.7 }), sleeveM = M(0x3f8a3a, { roughness: 0.5, transparent: true, opacity: 0.92, side: THREE.DoubleSide, map: (() => { const t = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#9ad08a'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 6); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 10); return t; })() });
  for (const P of FRUIT) { const t = new THREE.Group(); t.position.copy(P); garden.add(t); const tr = cyl(0.035, 0.045, 1.5, barkM, 0, 0.75, 0, 10, t);
    const peel = cyl(0.037, 0.041, 0.45, woodW, 0, 0.62, 0, 10, t); peel.scale.set(1, 1, 1);
    const strips = new THREE.Group(); t.add(strips); for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.12), M(0x5a4636, { side: THREE.DoubleSide })); const a = r() * 6.28; s.position.set(Math.cos(a) * 0.045, 0.45 + r() * 0.4, Math.sin(a) * 0.045); s.rotation.set(0.4 * (r() - 0.5), a, 0.5 * (r() - 0.5)); strips.add(s); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + r(); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.6, 5), barkM); br.position.set(Math.cos(a) * 0.15, 1.55 + r() * 0.2, Math.sin(a) * 0.15); br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); t.add(br); }
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + r() * 0.1, 1), leafMs[k % 4]); b.position.set((r() - .5) * 0.6, 1.7 + r() * 0.4, (r() - .5) * 0.6); b.castShadow = true; t.add(b); }
    for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), M(0xf6e8ee)); b.position.set((r() - .5) * 0.7, 1.65 + r() * 0.5, (r() - .5) * 0.7); t.add(b); }
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 16, 1, true), sleeveM); sl.position.y = 0.5; t.add(sl); const pole = cyl(0.012, 0.012, 1.3, woodM, 0.09, 0.65, 0, 6, t);
    G.fruit.push({ t, peel, strips, sl, pole }); } }
function fruitSet(peel, sleeve) { G.fruit.forEach((f, i) => { const k = i === 0 ? peel : 0; f.peel.visible = k > 0; f.peel.scale.y = Math.max(1e-3, k); f.peel.position.y = 0.4 + 0.225 * k; f.strips.visible = k > 0.3; const s = clamp(sleeve * 3 - i * 0.5); f.sl.visible = s > 0; f.sl.scale.y = Math.max(1e-3, s); f.sl.position.y = 0.5 * s + 0.02; f.pole.visible = s > 0.5; }); }
// ---------- Wiese (Ostseite, hohes Gras) ----------
const FAWN = V(10.2, 0, 0.6), MEAD = { x0: 7.4, x1: 15, z0: -4.5, z1: 5.5 };
{ const r = rng(71); const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.012, 0, 0, 0.012, 0, 0, -0.008, 0.25, 0.03, 0.008, 0.25, 0.03, 0.0, 0.5, 0.1], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 16000; const im = new THREE.InstancedMesh(blade, M(0xffffff, { side: THREE.DoubleSide, roughness: 0.85 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  G.meadBase = []; for (let i = 0; i < N; i++) { const x = lerp(MEAD.x0, MEAD.x1, r()), z = lerp(MEAD.z0, MEAD.z1, r()); q.setFromEuler(new THREE.Euler((r() - .5) * 0.5, r() * 6.3, (r() - .5) * 0.5)); const s = 0.9 + r() * 0.8;
    m4.compose(V(x, 0, z), q, V(s, 0.55 + r() * 0.45, s)); const nest = Math.hypot(x - FAWN.x, z - FAWN.z) < 0.55; const mm = nest ? Z : m4.clone(); im.setMatrixAt(i, mm); G.meadBase.push(mm); col.setHSL(0.2 + r() * 0.06, 0.45, 0.3 + r() * 0.16); im.setColorAt(i, col); }
  im.receiveShadow = true; im.castShadow = false; garden.add(im); G.mead = im;
  const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 6, 5), M(0xffffff, { roughness: 0.6 }), 700); for (let i = 0; i < 700; i++) { const x = lerp(MEAD.x0, MEAD.x1, r()), z = lerp(MEAD.z0, MEAD.z1, r()); if (Math.hypot(x - FAWN.x, z - FAWN.z) < 0.45) { fl.setMatrixAt(i, Z); continue; } m4.makeTranslation(x, 0.3 + r() * 0.18, z); fl.setMatrixAt(i, m4); col.set([0xffffff, 0xf8e048, 0xc89ae0, 0xffffff][(r() * 4) | 0]); fl.setColorAt(i, col); } garden.add(fl); G.meadFl = fl; G.flBase = []; for (let i = 0; i < 700; i++) { const m = new THREE.Matrix4(); fl.getMatrixAt(i, m); G.flBase.push(m); } }
// ---------- Aufsitzmäher ----------
G.mower = new THREE.Group(); scene.add(G.mower);
{ const gm = M(0x3a8a3a, { roughness: 0.45, metalness: 0.2 }), bk = M(0x1a1a1a, { roughness: 0.7 }), yl = M(0xf2c62a, { roughness: 0.4 }), mw = G.mower;
  box(0.7, 0.32, 1.2, gm, 0, 0.45, 0.1, mw); box(0.6, 0.25, 0.5, gm, 0, 0.62, 0.5, mw); box(0.9, 0.1, 0.8, M(0x4a4a4a, { metalness: 0.5, roughness: 0.4 }), 0, 0.17, 0.25, mw); box(0.46, 0.1, 0.4, bk, 0, 0.7, -0.25, mw); box(0.46, 0.4, 0.08, bk, 0, 0.9, -0.45, mw);
  const st = cyl(0.015, 0.015, 0.4, bk, 0, 0.85, 0.15, 6, mw); st.rotation.x = -0.5; const sw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 18), bk); sw.position.set(0, 1.03, 0.05); sw.rotation.x = -1.1; mw.add(sw);
  for (const [x, z, rr, w] of [[-0.42, -0.35, 0.26, 0.2], [0.42, -0.35, 0.26, 0.2], [-0.36, 0.55, 0.16, 0.13], [0.36, 0.55, 0.16, 0.13]]) { const wh = cyl(rr, rr, w, bk, x, rr, z, 16, mw); wh.rotation.z = Math.PI / 2; const hub = cyl(rr * 0.45, rr * 0.45, w + 0.01, yl, x, rr, z, 12, mw); hub.rotation.z = Math.PI / 2; }
  box(0.5, 0.04, 0.04, yl, 0, 0.62, 0.76, mw); mw.visible = false; }
// ---------- Drohne mit Wärmebildkamera ----------
G.drone = new THREE.Group(); scene.add(G.drone);
{ const dm = M(0x2a2c30, { roughness: 0.4, metalness: 0.3 }), d = G.drone; box(0.22, 0.07, 0.3, dm, 0, 0, 0, d); G.rotors = [];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const a = box(0.03, 0.02, 0.26, dm, x * 0.12, 0.01, z * 0.12, d); a.rotation.y = Math.atan2(x, z); cyl(0.02, 0.02, 0.04, dm, x * 0.2, 0.03, z * 0.2, 8, d);
    const ro = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.004, 20), new THREE.MeshStandardMaterial({ color: 0x888888, transparent: true, opacity: 0.35, depthWrite: false })); ro.position.set(x * 0.2, 0.055, z * 0.2); d.add(ro); G.rotors.push(ro); }
  const camb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), M(0x111111, { roughness: 0.2 })); camb.position.set(0, -0.05, 0.12); d.add(camb); const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3020 })); led.position.set(0, 0.02, -0.16); d.add(led);
  G.cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); scene.add(G.cone); d.visible = false; G.cone.visible = false; }
// Suchbahnen (Zickzack über die Wiese)
G.path = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.85 })); scene.add(G.path); G.path.visible = false;
const LANES = (() => { const pts = []; for (let k = 0; k < 7; k++) { const z = lerp(MEAD.z1 - 0.6, MEAD.z0 + 0.6, k / 6); const xs = k % 2 ? [MEAD.x1 - 0.5, MEAD.x0 + 0.5] : [MEAD.x0 + 0.5, MEAD.x1 - 0.5]; pts.push(V(xs[0], 0.62, z), V(xs[1], 0.62, z)); } return pts; })();
const laneAt = u => { const n = LANES.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)); return LANES[i].clone().lerp(LANES[i + 1], f - i); };
function pathSet(u) { G.path.visible = u > 0.002; if (!G.path.visible) return; const pts = []; const n = Math.ceil(u * 80) + 2; for (let k = 0; k <= n; k++) pts.push(laneAt(u * k / n)); G.path.geometry.dispose(); G.path.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.01), n * 3, 0.03, 6, false); }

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
  o.mats = [hm, legM, lowM, massM]; return o; }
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
const doe = makeDeer('doe'), doe2 = makeDeer('doe'), buck = makeDeer('buck'), fawn = makeDeer('fawn');
function hideDeer() { [doe, doe2, buck, fawn].forEach(d => poseDeer(d, { vis: false })); G.mower.visible = G.drone.visible = G.cone.visible = false; G.path.visible = false; }
// Gras zwischen Kamera und Ziel ausblenden (Wiese)
let meadKey = ''; function meadClear(a, b, w = 0.4) { const key = a ? [a.x, a.z, b.x, b.z, w].map(v => v.toFixed(2)).join() : ''; if (key === meadKey) return; meadKey = key; const Z = new THREE.Matrix4().makeScale(0, 0, 0), e = new THREE.Vector3();
  for (let i = 0; i < G.meadBase.length; i++) { const m = G.meadBase[i]; let hide = false; if (a) { e.setFromMatrixPosition(m); const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; const t = clamp(((e.x - a.x) * dx + (e.z - a.z) * dz) / L2); const px = a.x + dx * t - e.x, pz = a.z + dz * t - e.z; hide = px * px + pz * pz < w * w && t < 0.97; } G.mead.setMatrixAt(i, hide ? Z : m); } G.mead.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < G.flBase.length; i++) { const m = G.flBase[i]; let hide = false; if (a) { e.setFromMatrixPosition(m); const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; const t = clamp(((e.x - a.x) * dx + (e.z - a.z) * dz) / L2); const px = a.x + dx * t - e.x, pz = a.z + dz * t - e.z; hide = px * px + pz * pz < w * w * 1.6 && t < 0.97; } G.meadFl.setMatrixAt(i, hide ? Z : m); } G.meadFl.instanceMatrix.needsUpdate = true; }
