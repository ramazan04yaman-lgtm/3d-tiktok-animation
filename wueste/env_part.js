const smooth = x => x * x * (3 - 2 * x);
// ---------- Namib: Dünen, Flussbett, Wasserloch, Regenwald (Intro), Nacht ----------
const RB = V(70, 0, -10), WH = V(-70, 0, 10), JUNG = V(0, 0, 2600);
const FLATS = [[0, 0, 34], [RB.x, RB.z, 30], [WH.x, WH.z, 26]];
function DH(x, z) { let m = 1; for (const [fx, fz, r] of FLATS) m *= smooth(clamp((Math.hypot(x - fx, z - fz) - r) / 45)); if (m <= 0) return 0;
  const w = fbm(x * 0.006, z * 0.006, 4, 2) * 4; const ridge = Math.pow(Math.abs(Math.sin(x * 0.028 + z * 0.011 + w)), 1.6); return m * (16 * ridge * (0.5 + fbm(x * 0.01 + 5, z * 0.01, 2, 3)) + 6 * fbm(x * 0.02, z * 0.02, 7, 3)); }
const sandTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#d79a5e'; g.fillRect(0, 0, w, h); const r = rng(51);
  for (let i = 0; i < 1800; i++) { const x = r() * w, y = r() * h, rr = 10 + r() * 50; g.fillStyle = r() < 0.5 ? 'rgba(235,175,110,0.22)' : 'rgba(190,120,70,0.2)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.6, r() * 3, 0, 7); g.fill(); }
  for (let y = 0; y < h; y += 9) { g.strokeStyle = 'rgba(150,90,50,0.18)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + y * 0.1) * 3); g.stroke(); }
  for (let i = 0; i < 40000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,70,40' : '250,210,160'},0.35)`; g.fillRect(r() * w, r() * h, 2, 2); } }, 90);
const sandM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: sandTex, roughness: 1 });
const dunes = (() => { const g = new THREE.PlaneGeometry(1800, 1800, 450, 450); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, DH(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new THREE.Mesh(g, sandM); m.receiveShadow = true; garden.add(m); return m; })();
// trockenes Gras + tote Bäume / Akazien
const dryM = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 }); const barkM = new THREE.MeshStandardMaterial({ color: 0x5a4636, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 }), leafM = new THREE.MeshStandardMaterial({ color: 0x6a7a34, roughness: 0.9, flatShading: true });
const DGR = (() => { const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.02, 0, 0, 0.02, 0, 0, -0.012, 0.2, 0.03, 0.012, 0.2, 0.03, 0.0, 0.42, 0.1], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 30000, im = new THREE.InstancedMesh(blade, dryM, N); const r = rng(52), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let i = 0;
  while (i < N) { const cx = (r() - 0.5) * 240, cz = (r() - 0.5) * 240; const cl = 20 + Math.floor(r() * 30); for (let k = 0; k < cl && i < N; k++, i++) { const x = cx + (r() - 0.5) * 1.4, z = cz + (r() - 0.5) * 1.4; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.9, r() * 6.3, (r() - 0.5) * 0.9)); const s = 0.6 + r(); m4.compose(V(x, DH(x, z), z), q, V(s, s, s)); im.setMatrixAt(i, m4); c.setHSL(0.1 + r() * 0.03, 0.4, 0.55 + r() * 0.15); im.setColorAt(i, c); } }
  im.receiveShadow = true; garden.add(im); return im; })();
function tree(x, z, s, r, dead = false) { const y = DH(x, z); const g = grp(garden, x, y, z); g.scale.setScalar(s); g.rotation.y = r() * 6.3; const lean = (r() - 0.5) * 0.7;
  mk(sweep([V(0, 0, 0), V(lean * 0.5, 1.4, 0), V(lean, 2.8, 0.2), V(lean * 1.2, 3.5, 0.3)], u => [0.26 * (1 - 0.5 * u), 0.26 * (1 - 0.5 * u)], 10, 8), barkM, g);
  for (const [bx, bz] of [[1.5, 0.3], [-1.3, -0.4], [0.2, 1.3]]) mk(sweep([V(lean, 3.0, 0.2), V(lean + bx * 0.6, 3.7, bz * 0.6), V(lean + bx, 4.1, bz)], u => [0.1 * (1 - 0.6 * u), 0.1 * (1 - 0.6 * u)], 8, 6), barkM, g);
  if (!dead) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + r(), d = 0.6 + r() * 1.4; const c = mk(new THREE.IcosahedronGeometry(1, 1), leafM, g); c.position.set(lean + Math.cos(a) * d, 4.2 + r() * 0.3, Math.sin(a) * d); c.scale.set(1.2 + r() * 0.6, 0.35, 1.1 + r() * 0.6); } }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
{ const r = rng(53); for (let i = 0; i < 45; i++) { const a = r() * 6.283, d = 40 + Math.pow(r(), 0.8) * 260; tree(Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 0.6, r, r() < 0.4); }
  for (const [x, z, dd] of [[16, -14, 0], [-22, -8, 1], [RB.x + 18, RB.z - 12, 0], [RB.x - 20, RB.z + 6, 1], [WH.x + 16, WH.z - 14, 1]]) tree(x, z, 1.4, r, !!dd); }
// Flussbett & Wasserloch: rissiger Schlamm
const mudTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#a88a66'; g.fillRect(0, 0, w, h); const r = rng(54); const pts = []; for (let i = 0; i < 110; i++) pts.push([r() * w, r() * h]);
  const id = g.getImageData(0, 0, w, h), d = id.data; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { let a = 1e9, b = 1e9; for (const [px, py] of pts) { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const dd = (x - px - ox) ** 2 + (y - py - oy) ** 2; if (dd < a) { b = a; a = dd; } else if (dd < b) b = dd; } } const e = Math.sqrt(b) - Math.sqrt(a); const v = e < 2.2 ? 0.35 : 1 - 0.12 * Math.min(1, e / 40);
    for (const [ax, ay] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = ((y + ay) * w + x + ax) * 4; d[k] = 168 * v; d[k + 1] = 138 * v; d[k + 2] = 102 * v; } } g.putImageData(id, 0, 0); }, 10);
const mudM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: mudTex, roughness: 1, bumpMap: mudTex, bumpScale: 3, transparent: true });
function mudPatch(c, rx, rz, rot) { const g = new THREE.CircleGeometry(1, 64); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mudM); m.position.copy(c).add(V(0, 0.03, 0)); m.scale.set(rx, 1, rz); m.rotation.y = rot; m.receiveShadow = true; garden.add(m); return m; }
mudPatch(RB, 40, 9, 0.35); mudPatch(WH, 13, 10, 0);
{ const r = rng(55); for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = 6 + r() * 30; const m = mk(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0x8a6a52, roughness: 1, flatShading: true }), garden); const x = RB.x + Math.cos(a) * d * 1.4, z = RB.z + Math.sin(a) * d * 0.4; m.position.set(x, 0.05, z); const s = 0.1 + r() * 0.35; m.scale.set(s, s * 0.6, s); } }
// Grabloch im Flussbett: Loch, Erdwall, nachsickerndes Wasser
const DIG = RB.clone().add(V(-6, 0, 3));
const pitM = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 }), wellM = new THREE.MeshPhysicalMaterial({ color: 0x5a7a8a, roughness: 0.08, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.9 });
const hole = (() => { const g = grp(garden, DIG.x, 0, DIG.z); const pit = new THREE.Mesh(new THREE.CircleGeometry(1, 40), pitM); pit.rotation.x = -Math.PI / 2; pit.position.y = 0.06; g.add(pit);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.28, 10, 40), new THREE.MeshStandardMaterial({ color: 0x9a7a56, roughness: 1, bumpMap: mudTex, bumpScale: 4 })); rim.rotation.x = -Math.PI / 2; rim.scale.z = 0.55; g.add(rim); rim.castShadow = true;
  const wat = new THREE.Mesh(new THREE.CircleGeometry(0.85, 40), wellM); wat.rotation.x = -Math.PI / 2; wat.position.y = 0.07; g.add(wat); return { g, pit, rim, wat }; })();
function setHole(k, w) { hole.g.visible = k > 0.01; hole.g.scale.setScalar(Math.max(0.01, k) * 1.2); hole.wat.visible = w > 0.01; hole.wat.scale.setScalar(Math.max(0.01, w)); }
// ausgetrocknetes Wasserloch mit Wasser (für Rückblende) – Wasserfläche
const whWater = (() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), wellM); m.rotation.x = -Math.PI / 2; m.position.copy(WH).add(V(0, 0.08, 0)); m.scale.set(10, 8, 1); garden.add(m); return m; })();
// Regenwald (Intro) – weit weg
const jgM = new THREE.MeshStandardMaterial({ color: 0x2e5a26, roughness: 0.9, flatShading: true }), jgM2 = new THREE.MeshStandardMaterial({ color: 0x3e7a2e, roughness: 0.9, flatShading: true });
{ const gr = new THREE.Mesh(new THREE.CircleGeometry(160, 48), new THREE.MeshStandardMaterial({ color: 0x3a5a24, roughness: 1, map: alp2() })); gr.rotation.x = -Math.PI / 2; gr.position.copy(JUNG).add(V(0, 0.06, 0)); gr.receiveShadow = true; garden.add(gr);
  const r = rng(56); for (let i = 0; i < 130; i++) { const a = r() * 6.283, d = 7 + Math.pow(r(), 0.7) * 90; const x = JUNG.x + Math.cos(a) * d, z = JUNG.z + Math.sin(a) * d; const h = 10 + r() * 16; const t = mk(new THREE.CylinderGeometry(0.3, 0.6, h, 8), barkM, garden); t.position.set(x, h / 2, z);
    for (let k = 0; k < 4; k++) { const c = mk(new THREE.IcosahedronGeometry(1, 1), r() < 0.5 ? jgM : jgM2, garden); c.position.set(x + (r() - 0.5) * 4, h + (r() - 0.3) * 3, z + (r() - 0.5) * 4); c.scale.setScalar(2.5 + r() * 2.5); }
    if (r() < 0.6) { const f = mk(new THREE.ConeGeometry(1.4, 1.6, 7), jgM2, garden); f.position.set(x + 2, 0.8, z + 1); } } }
function alp2() { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a6a2a'; g.fillRect(0, 0, w, h); const r = rng(57); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,50,20' : '110,140,60'},0.4)`; g.fillRect(r() * w, r() * h, 3, 3); } }, 40); }
// Stimmung inkl. Nacht und Regenwald
const _mood = mood; mood = function (m) { if (m === 'night') { skyU.top.value.set(0x050a1e); skyU.hor.value.set(0x24305a); sun.color.set(0x9ab0ff); sun.intensity = 1.1; hemi.intensity = 0.45; scene.fog.color.set(0x141c34); return; }
  if (m === 'jungle') { skyU.top.value.set(0x8ab0c8); skyU.hor.value.set(0xc8dcc0); sun.color.set(0xfff0c8); sun.intensity = 2.0; hemi.intensity = 1.4; scene.fog.color.set(0x9ab89a); return; }
  if (m === 'hot') { skyU.top.value.set(0x6aa4e0); skyU.hor.value.set(0xf8e8c8); sun.color.set(0xfff2d8); sun.intensity = 3.6; hemi.intensity = 1.5; scene.fog.color.set(0xf0dcc0); return; } _mood(m); };
// Sternenhimmel (SVG)
function stars(k) { if (k <= 0) return; const r = rng(58); for (let i = 0; i < 180; i++) svg.push(`<circle cx="${(r() * 1080).toFixed(0)}" cy="${(r() * 900).toFixed(0)}" r="${(1 + r() * 2.6).toFixed(1)}" fill="#fff" opacity="${(k * (0.4 + 0.6 * r())).toFixed(2)}"/>`); }
// Sand-/Schlammwurf (SVG-Partikel auf Bahn a→b)
function throwSand(a, b, k, T, h = 1.5, n = 60, col = '200,140,90') { if (k <= 0) return; const r = rng(59); const foc = H / 2 / Math.tan(camera.fov * Math.PI / 360);
  for (let i = 0; i < n; i++) { const u = (T * 1.3 + r()) % 1; const j = V((r() - 0.5) * 1.6, (r() - 0.5) * 0.4, (r() - 0.5) * 1.6).multiplyScalar(u); const p = a.clone().lerp(b, u).add(j); p.y += Math.sin(Math.PI * u) * h; const dep = p.clone().applyMatrix4(camera.matrixWorldInverse).z; if (dep > -0.5) continue;
    const [x, y] = proj(p); const rr = (0.035 + 0.05 * r()) * foc / -dep; svg.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}" fill="rgb(${col})" opacity="${(k * 0.85 * Math.sin(Math.PI * u)).toFixed(2)}"/>`); } }
// Hitzeflimmern
function shimmer(k, T) { if (k <= 0) return; for (let i = 0; i < 9; i++) { const x = 80 + i * 115, ph = (T * 0.5 + i * 0.29) % 1; const y = 1500 - ph * 700; svg.push(`<path d="M${x} ${y} q 18 -40 0 -80 t 0 -80" fill="none" stroke="rgba(255,240,220,${(0.45 * k * Math.sin(ph * Math.PI)).toFixed(2)})" stroke-width="8" stroke-linecap="round"/>`); } }
// Staubwolke (SVG)
function dust(c, k, R, seed, n = 30, h = 3) { if (k <= 0 || k >= 1) return; const r = rng(seed); const foc = H / 2 / Math.tan(camera.fov * Math.PI / 360);
  svg.push('<defs><radialGradient id="dg"><stop offset="0" stop-color="rgb(215,160,105)" stop-opacity="0.85"/><stop offset="0.6" stop-color="rgb(215,160,105)" stop-opacity="0.35"/><stop offset="1" stop-color="rgb(215,160,105)" stop-opacity="0"/></radialGradient></defs>');
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = R * (0.3 + 0.7 * r()) * (0.4 + 0.6 * easeOut(k)); const p = V(c.x + Math.cos(a) * d, c.y + h * (0.2 + r() * 0.8) * easeOut(k), c.z + Math.sin(a) * d); const dep = p.clone().applyMatrix4(camera.matrixWorldInverse).z; if (dep > -1) continue;
    const [x, y] = proj(p); const rr = R * (0.15 + 0.18 * r()) * (0.5 + k) * foc / -dep; svg.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(0)}" fill="url(#dg)" opacity="${(0.65 * (1 - k)).toFixed(2)}"/>`); } }
