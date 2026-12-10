// ---------- Eiszeit-Steppe bei La Brea: Grasland, Eichen, Hügel, Teergrube ----------
const TP = V(16, 0, -2), TPR = 5.2;
const stepTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#9a8a50'; g.fillRect(0, 0, w, h); const r = rng(91);
  for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, rr = 6 + r() * 40; const c = r(); g.fillStyle = c < 0.4 ? 'rgba(110,120,50,0.28)' : c < 0.7 ? 'rgba(180,160,90,0.25)' : 'rgba(120,95,60,0.22)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,60,30' : '210,195,140'},0.35)`; g.fillRect(r() * w, r() * h, 2, 3); } }, 70);
const steppe = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: 0xffffff, map: stepTex, roughness: 1 })); steppe.rotation.x = -Math.PI / 2; steppe.receiveShadow = true; garden.add(steppe);
// Grasbüschel (gold-grün), nicht in der Teergrube
const SGR = (() => { const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.02, 0, 0, 0.02, 0, 0, -0.014, 0.22, 0.03, 0.014, 0.22, 0.03, 0.0, 0.45, 0.08], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 60000, im = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 }), N); const r = rng(92), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let i = 0;
  while (i < N) { const x = (r() - 0.5) * 160, z = (r() - 0.5) * 160; if (Math.hypot(x - TP.x, z - TP.z) < TPR + 0.8) continue; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * 6.3, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 1.1; m4.compose(V(x, 0, z), q, V(s, s * (0.6 + r() * 0.8), s)); im.setMatrixAt(i, m4); c.setHSL(0.13 + r() * 0.07, 0.4, 0.36 + r() * 0.18); im.setColorAt(i, c); i++; }
  im.receiveShadow = true; garden.add(im); return im; })();
// Eichen
const oakLeaf = new THREE.MeshStandardMaterial({ color: 0x4a5e2a, roughness: 0.9, flatShading: true }), barkM = new THREE.MeshStandardMaterial({ color: 0x4e3e30, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 });
function oak(x, z, s, r) { const g = grp(garden, x, 0, z); g.scale.setScalar(s); g.rotation.y = r() * 6.3; const top = V((r() - 0.5) * 0.8, 3.6, 0);
  mk(sweep([V(0, 0, 0), V(top.x * 0.3, 1.2, 0.05), V(top.x * 0.7, 2.6, -0.05), top], u => [0.3 * (1 - 0.45 * u), 0.28 * (1 - 0.45 * u)], 12, 8), barkM, g);
  for (const [bx, bz, by] of [[1, 0.4, 1], [-0.9, -0.3, 1.2], [0.2, 1, 0.9]]) mk(sweep([top, top.clone().add(V(bx * 0.6, by * 0.6, bz * 0.6)), top.clone().add(V(bx * 1.3, by * 1.0, bz * 1.3))], u => [0.13 * (1 - 0.6 * u), 0.13 * (1 - 0.6 * u)], 8, 6), barkM, g);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + r(), d = 0.8 + r() * 1.5; const c = mk(new THREE.IcosahedronGeometry(1, 1), oakLeaf, g); c.position.copy(top).add(V(Math.cos(a) * d, 0.8 + r() * 0.9, Math.sin(a) * d)); c.scale.setScalar(1 + r() * 0.6); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
{ const r = rng(93); for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 26 + Math.pow(r(), 0.7) * 240; oak(Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 0.7, r); } for (const [x, z] of [[-14, -16], [30, -14], [-22, 8]]) oak(x, z, 1.4, r); }
// Hügel in der Ferne
{ const r = rng(94); const hm = new THREE.MeshStandardMaterial({ color: 0x8a8458, roughness: 1, flatShading: true }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * 0.2, d = 420 + r() * 250, h = 40 + r() * 90; const g = new THREE.ConeGeometry(h * 2.2, h, 9, 3); const p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < h / 2 - 1) { p.setX(k, p.getX(k) * (0.8 + r() * 0.4)); p.setZ(k, p.getZ(k) * (0.8 + r() * 0.4)); } g.computeVertexNormals(); const c = mk(g, hm, garden, false); c.position.set(Math.cos(a) * d, h / 2 - 4, Math.sin(a) * d); } }
// Teergrube: glänzend schwarz, unregelmäßiger Rand, Blasen, Knochen
const tarM = new THREE.MeshPhysicalMaterial({ color: 0x050403, roughness: 0.12, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 });
const tar = (() => { const g = new THREE.CircleGeometry(1, 96, 0); const p = g.attributes.position; for (let i = 1; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const a = Math.atan2(y, x); const k = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7); p.setXY(i, x * k, y * k); } g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, tarM); m.position.copy(TP).add(V(0, 0.03, 0)); m.scale.setScalar(TPR); m.receiveShadow = true; garden.add(m);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.18, 96), new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 1, bumpMap: wrinkTex, bumpScale: 3 })); rim.rotation.x = -Math.PI / 2; rim.position.copy(TP).add(V(0, 0.025, 0)); rim.scale.setScalar(TPR); garden.add(rim); return m; })();
const bubbles = [...Array(8)].map((_, i) => { const m = mk(new THREE.SphereGeometry(1, 16, 10, 0, 6.283, 0, Math.PI / 2), tarM, garden, false); const r = rng(95 + i); m.userData = { x: TP.x + (r() - 0.5) * TPR * 1.2, z: TP.z + (r() - 0.5) * TPR * 1.2, ph: r(), sz: 0.08 + r() * 0.12 }; return m; });
function tarBubbles(T) { bubbles.forEach(b => { const u = ((T * 0.35 + b.userData.ph) % 1); b.position.set(b.userData.x, 0.03, b.userData.z); b.scale.setScalar(Math.max(0.001, b.userData.sz * Math.sin(Math.PI * u))); }); }
// Knochenfeld in der Grube (für die Fakten)
const tarBones = (() => { const g = grp(garden, TP.x, 0.02, TP.z); const r = rng(96); for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * TPR * 0.9; if (r() < 0.6) { const b = makeBone(g); b.position.set(Math.cos(a) * d, 0.02, Math.sin(a) * d); b.rotation.set(0, r() * 6.3, (r() - 0.5) * 0.4); b.scale.setScalar(1 + r()); }
    else { const s = mk(skullGeo, fossilM, g); s.position.set(Math.cos(a) * d, 0.04, Math.sin(a) * d); s.rotation.set((r() - 0.5) * 0.6, r() * 6.3, 0); s.scale.setScalar(1 + r() * 0.6); } } g.visible = false; return g; })();
// Stimmung
const _mood = mood; mood = function (m) { if (m === 'grey') { skyU.top.value.set(0x8a9ab0); skyU.hor.value.set(0xdcd8cc); sun.color.set(0xfff0dc); sun.intensity = 2.6; hemi.intensity = 1.4; scene.fog.color.set(0xd8d4c8); return; } _mood(m); };
