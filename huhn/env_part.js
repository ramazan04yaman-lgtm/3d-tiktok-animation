// ---------- Sulawesi: Vulkansand, Vulkan mit Dampf, Regenwaldrand, Felsen, heiße Zone, Erdschnitt ----------
const VOLC = V(-80, 0, -750), HOT = V(-60, 0, -330), ZC = 0.35;
const noise2 = (x, z) => 0.5 * Math.sin(x * 0.19 + Math.sin(z * 0.11) * 2.1) + 0.3 * Math.sin(z * 0.23 + x * 0.07 + 1.3) + 0.2 * Math.sin((x + z) * 0.41 + Math.sin(x * 0.3));
const sandTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#6e6258'; g.fillRect(0, 0, w, h); const r = rng(21);
  for (let i = 0; i < 1800; i++) { const x = r() * w, y = r() * h, rr = 8 + r() * 50, c = r(); g.fillStyle = c < 0.4 ? 'rgba(60,52,46,0.22)' : c < 0.75 ? 'rgba(140,124,108,0.2)' : 'rgba(96,80,64,0.2)'; g.beginPath(); g.ellipse(x, y, rr, rr * (0.5 + r() * 0.5), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 60000; i++) { const c = r(); g.fillStyle = c < 0.45 ? 'rgba(40,34,30,0.5)' : c < 0.9 ? 'rgba(170,156,140,0.45)' : 'rgba(230,220,200,0.6)'; g.fillRect(r() * w, r() * h, 1.5, 1.5); } }, 60);
const sandM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: sandTex, roughness: 1, bumpMap: sandTex, bumpScale: 0.6 });
const GH = 1500;
const sandGround = (() => { const g = new THREE.PlaneGeometry(2 * GH, 2 * GH, 1, 1); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, sandM); m.receiveShadow = true; garden.add(m); return m; })();
// Bodenwellen/Dünen in der Nähe (flache Hügelchen, nur Optik am Rand)
{ const r = rng(22); for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = 14 + r() * 60; const x = Math.cos(a) * d, z = Math.sin(a) * d - 10; const s = 2 + r() * 5; const m = mk(new THREE.SphereGeometry(1, 20, 8, 0, 6.283, 0, Math.PI / 2), sandM, garden, false); m.position.set(x, -0.02, z); m.scale.set(s, 0.15 + r() * 0.3, s * (0.6 + r() * 0.6)); m.rotation.y = r() * 3; } }
// Vulkan: breiter Kegel mit Kraterrand, Rinnen, dunklere Lava-Hänge
const volcano = (() => { const g = new THREE.Group(); g.position.copy(VOLC); garden.add(g); const R = 380, H = 210, N = 96, RS = 22; const pos = [], col = [], idx = []; const r = rng(23);
  for (let j = 0; j <= RS; j++) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = j / RS; const gul = 1 + 0.06 * Math.sin(a * 9 + q * 3) + 0.04 * Math.sin(a * 23); const rr = lerp(R, 24, Math.pow(q, 0.85)) * gul; let y = H * (1 - Math.pow(1 - q, 1.6)) * (j === RS ? 0.97 : 1);
    pos.push(Math.cos(a) * rr, y, Math.sin(a) * rr); const c = new THREE.Color(0x4a443e).lerp(new THREE.Color(0x2a2624), q).lerp(new THREE.Color(0x4a5a34), (1 - q) * 0.55 * clamp(0.6 + Math.sin(a * 5) * 0.5)); const gg = 0.5 + 0.5 * Math.sin(a * 9 + q * 3); c.multiplyScalar(0.93 + 0.1 * gg); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < RS; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, flatShading: true })); g.add(m);
  const crater = new THREE.Mesh(new THREE.CircleGeometry(24, 40), new THREE.MeshBasicMaterial({ color: 0xff7a2a })); crater.rotation.x = -Math.PI / 2; crater.position.y = H * 0.97 - 3; g.add(crater); return g; })();
// Dampf / Rauch: weiche Puffs (Sprites)
// (Points statt Sprites: GTAO blendet Points aus, Sprites würden als schwarze Quadrate verschatten)
function plume(n, seed) { const arr = []; for (let i = 0; i < n; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const sp = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, color: 0xf2f0ec, transparent: true, opacity: 0.5, depthWrite: false, size: 1, sizeAttenuation: true })); sp.frustumCulled = false; sp.userData.ph = (i * 0.618034 + seed * 0.137) % 1; sp.visible = false; garden.add(sp); arr.push(sp); } return arr; }
const volPlume = plume(40, 300), vents = [0, 1, 2, 3, 4].map(k => plume(14, 400 + k * 20));
// p: Quelle, h: Steighöhe, w: Breite, sz: Größe
function steam(arr, p, T, h = 3, w = 0.6, sz = 0.8, op = 0.5, speed = 0.25, col = 0xf2f0ec) { arr.forEach((s, i) => { const u = (T * speed + s.userData.ph) % 1; s.visible = true; const sw = Math.sin(u * 5 + i) * w * u; s.position.set(p.x + sw + u * w * 0.8, p.y + u * h, p.z + Math.cos(u * 4 + i) * w * u * 0.5); s.material.size = sz * (0.4 + u * 1.6) * 2; s.material.opacity = op * Math.sin(Math.PI * Math.min(1, u * 1.3)) * (1 - u * 0.4); s.material.color.set(col); }); }
const hideSteam = () => { volPlume.concat(...vents).forEach(s => s.visible = false); };
// heiße Zone am Vulkanfuß: glühende Risse im Boden
const hotTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = rng(24); g.lineCap = 'round';
  for (let k = 0; k < 26; k++) { let x = w / 2 + (r() - 0.5) * w * 0.6, y = h / 2 + (r() - 0.5) * h * 0.6; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 9; s++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.lineTo(x, y); } g.strokeStyle = `rgba(255,${120 + r() * 80 | 0},40,0.95)`; g.lineWidth = 2 + r() * 5; g.stroke(); }
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,90,20,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const hotZone = (() => { const g = grp(garden, HOT.x, 0, HOT.z); const d = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshBasicMaterial({ map: hotTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.position.y = 0.01; g.add(d);
  const dark = new THREE.Mesh(new THREE.CircleGeometry(8, 48), new THREE.MeshStandardMaterial({ color: 0x2a2220, roughness: 1, transparent: true, opacity: 0.6, depthWrite: false })); dark.rotation.x = -Math.PI / 2; dark.position.y = 0.005; g.add(dark); return g; })();
// Felsen (Lavabrocken)
const rockM = new THREE.MeshStandardMaterial({ color: 0x3a3532, roughness: 0.95, flatShading: true });
function rock(x, z, s, r) { const g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = 0.75 + r() * 0.45; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.65, p.getZ(i) * f); } g.computeVertexNormals(); const m = mk(g, rockM, garden); m.position.set(x, s * 0.25, z); m.scale.setScalar(s); m.rotation.y = r() * 6; return m; }
{ const r = rng(25); for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = 4 + Math.pow(r(), 0.6) * 80; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) < 3 && z > -3 && z < 6) continue; rock(x, z, 0.15 + r() * r() * 1.4, r); }
  for (let i = 0; i < 14; i++) { const a = r() * 6.283, d = 2 + r() * 6; rock(HOT.x + Math.cos(a) * d, HOT.z + Math.sin(a) * d, 0.2 + r() * 0.7, r); } }
// Regenwald: Palmen + Laubbäume + Farne am Rand
const leafM = new THREE.MeshStandardMaterial({ color: 0x2f5a26, roughness: 0.9, flatShading: true, side: THREE.DoubleSide }), leafM2 = new THREE.MeshStandardMaterial({ color: 0x3e6e2c, roughness: 0.9, flatShading: true }), trunkM = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1, bumpMap: scaleTex, bumpScale: 1.5 });
const frondG = (() => { const g = new THREE.PlaneGeometry(0.5, 3, 4, 10); g.translate(0, 1.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); const w = Math.sin(Math.PI * y / 3); p.setX(i, x * w * (1 + 0.4 * Math.abs(Math.sin(y * 9)))); p.setZ(i, -Math.pow(y / 3, 2) * 1.4); } g.rotateX(-Math.PI / 2 + 0.6); g.computeVertexNormals(); return g; })();
function palm(x, z, s, r) { const g = grp(garden, x, 0, z); g.scale.setScalar(s); const lean = V((r() - 0.5) * 1.6, 7, (r() - 0.5) * 1.6); mk(sweep([V(0, 0, 0), V(lean.x * 0.3, 3, lean.z * 0.3), lean], u => [0.22 * (1 - 0.35 * u), 0.22 * (1 - 0.35 * u)], 14, 8), trunkM, g);
  for (let i = 0; i < 9; i++) { const f = mk(frondG, leafM, g); f.position.copy(lean); f.rotation.set(0, i / 9 * 6.283 + r() * 0.3, 0); f.rotateX(-0.2 + r() * 0.4); } return g; }
function broad(x, z, s, r) { const g = grp(garden, x, 0, z); g.scale.setScalar(s); const top = V((r() - 0.5), 6, 0); mk(sweep([V(0, 0, 0), V(top.x * 0.4, 3, 0), top], u => [0.35 * (1 - 0.4 * u), 0.35 * (1 - 0.4 * u)], 12, 8), trunkM, g);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + r(), d = 0.8 + r() * 2.2; const c = mk(new THREE.IcosahedronGeometry(1, 1), r() < 0.5 ? leafM2 : leafM, g); c.position.copy(top).add(V(Math.cos(a) * d, 0.6 + r() * 1.8, Math.sin(a) * d)); c.scale.set(1.6 + r(), 1.1 + r() * 0.6, 1.6 + r()); } return g; }
const fernG2 = (() => { const g = new THREE.PlaneGeometry(0.3, 1.2, 1, 6); g.translate(0, 0.6, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * Math.sin(Math.PI * y / 1.2)); p.setZ(i, -y * y * 0.35); } g.computeVertexNormals(); return g; })();
const TREES = [];
{ const r = rng(26); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 140, z = -16 - r() * 60; const s = 0.8 + r() * 0.7; if (Math.abs(Math.atan2(x, -z) + 0.14) < 0.42) { r(); r(); r(); continue; } TREES.push(r() < 0.45 ? palm(x, z, s, r) : broad(x, z, s * 1.2, r)); }
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = 25 + r() * 40; const x = Math.cos(a) * d, z = Math.sin(a) * d; if (z < -14) continue; TREES.push(palm(x, z, 0.8 + r() * 0.5, r)); }
  const im = new THREE.InstancedMesh(fernG2, leafM, 1800); const m4 = new THREE.Matrix4(); let c = 0;
  for (let i = 0; i < 200; i++) { const x = (r() - 0.5) * 120, z = -13 - r() * 30; const s = 0.7 + r() * 1.2; if (Math.abs(Math.atan2(x, -z) + 0.14) < 0.32) continue; for (let k = 0; k < 9; k++) m4.compose(V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5 + r() * 0.4, k / 9 * 6.28, 0, 'YXZ')), V(s, s, s)), im.setMatrixAt(c++, m4); }
  im.count = c; im.castShadow = true; garden.add(im); }
// Hügel in der Ferne (bewaldet)
{ const r = rng(27); const hm = new THREE.MeshStandardMaterial({ color: 0x3e5a34, roughness: 1, flatShading: true }); for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (i / 21 - 0.5) * 3.6, d = 380 + r() * 200, h = 18 + r() * 30; if (Math.abs(a + Math.PI / 2 + 0.1) < 0.5) continue; const m = mk(new THREE.ConeGeometry(h * 2.4, h, 9, 2), hm, garden, false); m.position.set(Math.cos(a) * d, h / 2 - 2, Math.sin(a) * d); m.rotation.y = r() * 3; } }
// Erdschnitt (Querschnitt durch den Sand): Oberseite bis ZC, Stirnfläche mit Schichten, Kammer, Tunnel
const strataTex = canvasTex(512, 512, (g, w, h) => { const bands = ['#6e6258', '#5e5248', '#7a6a58', '#4e443c', '#665848', '#3e3630', '#58483c']; let y = 0; const r = rng(28); while (y < h) { const t = 20 + r() * 70; g.fillStyle = bands[(r() * bands.length) | 0]; g.fillRect(0, y, w, t); y += t; }
  for (let i = 0; i < 30000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(30,24,20,0.4)' : 'rgba(180,165,150,0.35)'; g.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(40,36,34,0.9)'; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 9, 2 + r() * 6, r() * 3, 0, 7); g.fill(); } });
const CUT_ = (() => { const g = grp(garden, 0, 0, 0); g.visible = false;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(2 * GH, GH), sandM); top.rotation.x = -Math.PI / 2; top.position.set(0, 0, ZC - GH / 2); top.receiveShadow = true; g.add(top);
  strataTex.wrapS = strataTex.wrapT = THREE.RepeatWrapping; strataTex.repeat.set(12, 1); const face = new THREE.Mesh(new THREE.PlaneGeometry(24, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, map: strataTex, roughness: 1 })); face.position.set(0, -1, ZC); face.receiveShadow = true; g.add(face);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2, ZC + 15); g.add(floor);
  // Kammer (dunkles Loch in der Stirnfläche)
  const holeM2 = new THREE.MeshBasicMaterial({ color: 0x1a1410 }); g.chamber = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), holeM2); g.chamber.scale.set(1.25, 0.85, 1); g.chamber.position.set(0, -0.92, ZC + 0.002); g.add(g.chamber);
  // gegrabener Gang der Eltern (verfüllt, etwas heller) + Fluchttunnel des Kükens
  g.shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 1), new THREE.MeshBasicMaterial({ color: 0x8a7a68, transparent: true, opacity: 0.55 })); g.shaft.geometry.translate(0, 0.5, 0); g.shaft.position.set(0.0, -0.92, ZC + 0.001); g.add(g.shaft);
  g.tunnel = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 1), holeM2); g.tunnel.geometry.translate(0, 0.5, 0); g.tunnel.position.set(0.05, -0.92, ZC + 0.003); g.add(g.tunnel);
  return g; })();
// Sandspritzer (Scharren) und aufgewirbelte Körner
const sandSpray = (() => { const N = 220, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, size: 0.035, color: 0x8a7a68, transparent: true, depthWrite: false })); p.frustumCulled = false; garden.add(p); p.visible = false; return p; })();
function spray(p, dir, T, k, n = 220, h = 0.35) { sandSpray.visible = k > 0; if (k <= 0) return; const a = sandSpray.geometry.attributes.position, r = rng(9); for (let i = 0; i < 220; i++) { const u = (T * 2.2 + r()) % 1, sp = 0.4 + r() * 0.8, ang = (r() - 0.5) * 1.2; const d = dir.clone().applyAxisAngle(V(0, 1, 0), ang);
  if (i >= n) { a.setXYZ(i, 0, -50, 0); continue; } a.setXYZ(i, p.x + d.x * u * sp, p.y + Math.max(0, h * 4 * u * (1 - u) * sp), p.z + d.z * u * sp); } a.needsUpdate = true; }
// Stimmung
mood = function (m) { const P = { day: [0x6fa8dc, 0xe8eedc, 0xfff2d8, 3.1, 1.45, 0xd4dccc], hot: [0x8a8aa0, 0xf0c8a0, 0xffd0a0, 3.0, 1.3, 0xd8b8a0], dark: [0x202838, 0x3a3a44, 0xb0b8d0, 0.6, 0.35, 0x303038], dusk: [0x5a64a0, 0xf2a46a, 0xffa868, 2.6, 1.15, 0xd8a888] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); };
sun.shadow.mapSize.set(4096, 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = 3;
