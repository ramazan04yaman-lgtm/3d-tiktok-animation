// ---------- Hochgebirge: Felswand mit Vorsprüngen, Geröll, Eichenwald, Schnee ----------
const SNOW = { value: 0 };
function snowify(m, thr = 0.45, U = SNOW) { m.onBeforeCompile = sh => { sh.uniforms.uSnow = U;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWN;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow; varying vec3 vWN;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.94, 0.98), uSnow * smoothstep(${thr.toFixed(2)}, ${(thr + 0.25).toFixed(2)}, vWN.y));`); };
  m.customProgramCacheKey = () => 'snow' + thr + (U === SNOW ? '' : 'c'); return m; }
const alpTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#7a7458'; g.fillRect(0, 0, w, h); const r = rng(23);
  for (let i = 0; i < 2400; i++) { const x = r() * w, y = r() * h, rr = 5 + r() * 30; const c = r(); g.fillStyle = c < 0.35 ? 'rgba(100,110,60,0.3)' : c < 0.65 ? 'rgba(140,130,110,0.3)' : c < 0.85 ? 'rgba(90,80,70,0.25)' : 'rgba(160,150,130,0.25)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '50,45,35' : '200,195,180'},0.35)`; g.fillRect(r() * w, r() * h, 2, 2); } }, 80);
const grnd = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), snowify(new THREE.MeshStandardMaterial({ color: 0xffffff, map: alpTex, roughness: 1 }), 0.3)); grnd.rotation.x = -Math.PI / 2; grnd.receiveShadow = true; garden.add(grnd);
const rockM = snowify(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 3 }), 0.5);
function rockGeo(seed, det = 3) { const g = new THREE.IcosahedronGeometry(1, det); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = fbm(v.x * 1.6 + seed, v.y * 1.6, v.z * 1.6, 4); v.multiplyScalar(0.75 + 0.5 * n); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  return paintN(g, (c, x, y, z, nx, ny) => { const n = fbm(x * 3 + seed, y * 3, z * 3, 3); c.set(0x8e867a).lerp(new THREE.Color(0x5e564c), clamp(n * 1.4 - 0.3)); }); }
// Felswand (z ≈ -6, oben zurückgeneigt)
const WZ = y => -6 - y * 0.12;
const wall = (() => { const g = new THREE.PlaneGeometry(110, 48, 220, 96); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i) + 22; const n = fbm(x * 0.12, yy * 0.12, 2, 5), n2 = fbm(x * 0.6, yy * 0.6, 5, 3); const terr = 0.6 * Math.sin(yy * 1.1 + n * 3);
    p.setXYZ(i, x, yy, WZ(yy) + (n - 0.5) * 3.2 + (n2 - 0.5) * 0.6 + terr * 0.5 - Math.max(0, Math.abs(x) - 30) * 0.3); } g.computeVertexNormals();
  paintN(g, (c, x, y, z, nx, ny) => { const n = fbm(x * 0.3, y * 0.3, 1, 4); c.set(0x8a8276).lerp(new THREE.Color(0x5a524a), clamp(n * 1.5 - 0.3)).lerp(new THREE.Color(0xa09482), clamp(fbm(x * 0.05, y * 0.2, 9, 2) - 0.45)); });
  const m = new THREE.Mesh(g, rockM); m.castShadow = m.receiveShadow = true; garden.add(m); return m; })();
// Felsvorsprünge (Oberkante = y)
const LED = [{ x: -3, y: 6, w: 7, d: 1.4 }, { x: 4.5, y: 9.5, w: 6, d: 1.1 }, { x: -7, y: 12.5, w: 5, d: 0.9 }, { x: 1, y: 15, w: 5, d: 0.75 }];
LED.forEach((L, i) => { const g = new THREE.BoxGeometry(L.w, 1.2, L.d + 1.2, 40, 6, 10); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); const n = fbm(x * 0.8 + i * 7, y * 0.8, z * 0.8, 3); p.setXYZ(k, x * (1 - 0.15 * Math.max(0, -y)), y < 0 ? y - 0.6 * (1 - Math.abs(x) / L.w * 2) : y + (n - 0.5) * 0.1, z + (n - 0.5) * 0.25); } g.computeVertexNormals();
  paintN(g, (c, x, y, z) => { const n = fbm(x + i, y, z, 3); c.set(0x8a8276).lerp(new THREE.Color(0x60584e), clamp(n * 1.5 - 0.3)); });
  const m = new THREE.Mesh(g, rockM); m.position.set(L.x, L.y - 0.6, WZ(L.y) + (L.d + 1.2) / 2 - 0.9); m.castShadow = m.receiveShadow = true; garden.add(m); L.z = WZ(L.y) + L.d / 2 - 0.2 + 0.25; });
const ledgeP = (i, u = 0.5) => { const L = LED[i]; return V(L.x + (u - 0.5) * L.w * 0.8, L.y, L.z); };
// Geröll + Felsplattform (Kampfplatz)
const PLAT = V(-12, 2.2, 7);
{ const pg = rockGeo(3.3, 4); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.95) { p.setY(i, 0.95 + (y - 0.95) * 0.04); } } pg.computeVertexNormals(); } const m = new THREE.Mesh(pg, rockM); m.position.set(PLAT.x, 0.2, PLAT.z); m.scale.set(4.6, 2.1, 3.6); m.castShadow = m.receiveShadow = true; garden.add(m);
  const r = rng(5); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 80, z = -5.5 + Math.pow(r(), 2) * 5; if (Math.hypot(x - PLAT.x, z - PLAT.z) < 6) continue; const m2 = new THREE.Mesh(rockGeo(i * 1.7, 2), rockM); const s = 0.12 + Math.pow(r(), 3) * 1.1; m2.position.set(x, s * 0.3, z); m2.scale.set(s, s * 0.7, s); m2.rotation.y = r() * 6; m2.castShadow = m2.receiveShadow = true; garden.add(m2); } }
// Bergwiese: Grasbüschel (im Winter aus)
const AGR = (() => { const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.015, 0, 0, 0.015, 0, 0, -0.01, 0.12, 0.02, 0.01, 0.12, 0.02, 0.0, 0.24, 0.05], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 40000, im = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 }), N); const r = rng(8), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < N; i++) { const x = (r() - 0.5) * 90, z = -4 + Math.pow(r(), 1.3) * 45; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5)); const s = 0.6 + r() * 1.2; m4.compose(V(x, 0, z), q, V(s, s * (0.6 + r() * 0.8), s)); im.setMatrixAt(i, m4); c.setHSL(0.18 + r() * 0.08, 0.35, 0.28 + r() * 0.16); im.setColorAt(i, c); }
  im.receiveShadow = true; garden.add(im); return im; })();
// Wald: Steineichen (schiefe Stämme) und Kiefern, östlich
const FX = V(48, 0, 10);
const oakLeaf = snowify(new THREE.MeshStandardMaterial({ color: 0x3e5a2a, roughness: 0.9, flatShading: true }), 0.55), barkM = snowify(new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 }), 0.6), pineM = snowify(new THREE.MeshStandardMaterial({ color: 0x2a4a2a, roughness: 0.9, flatShading: true }), 0.5);
function oak(x, z, s, r, lean = 0, yaw = 0) { const g = grp(garden, x, 0, z); g.scale.setScalar(s); g.rotation.y = yaw; const top = V(lean * 3.2, lean ? 3.6 : 4.2, 0);
  mk(sweep([V(0, 0, 0), V(lean * 1.0, 1.2, 0.05), V(lean * 2.2, 2.6, -0.05), top], u => [0.32 * (1 - 0.45 * u), 0.3 * (1 - 0.45 * u)], 14, 10), barkM, g);
  for (const [bx, bz, by] of [[1, 0.4, 1], [-0.9, -0.3, 1.2], [0.2, 1, 0.9]]) mk(sweep([top, top.clone().add(V(bx * 0.6, by * 0.6, bz * 0.6)), top.clone().add(V(bx * 1.3, by * 1.0, bz * 1.3))], u => [0.14 * (1 - 0.6 * u), 0.14 * (1 - 0.6 * u)], 8, 6), barkM, g);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + r(), d = 0.8 + r() * 1.3; const c = mk(new THREE.IcosahedronGeometry(1, 1), oakLeaf, g); c.position.copy(top).add(V(Math.cos(a) * d, 0.8 + r() * 0.9, Math.sin(a) * d)); c.scale.setScalar(0.9 + r() * 0.6); }
  return { g, top: top.clone().multiplyScalar(s) }; }
const TREE0 = V(44, 0, 12); const oak0 = oak(TREE0.x, TREE0.z, 1.25, rng(70), 1, 0); // schiefe Eiche zum Hochklettern (neigt nach +x)
{ const r = rng(71); for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = 7 + Math.pow(r(), 0.6) * 60; const x = FX.x + Math.cos(a) * d, z = FX.z + Math.sin(a) * d * 0.7; if (Math.hypot(x - TREE0.x, z - TREE0.z) < 6 || x < 30) continue;
    if (r() < 0.55) oak(x, z, 0.9 + r() * 0.6, r, (r() - 0.5) * 0.5, r() * 6); else { const h = 6 + r() * 8; const t = mk(new THREE.ConeGeometry(h * 0.28, h, 8), pineM, garden); t.position.set(x, h / 2 + 1.2, z); const tr = mk(new THREE.CylinderGeometry(0.15, 0.25, 2.4, 6), barkM, garden); tr.position.set(x, 1.2, z); } } }
{ const r = rng(72); for (let i = 0; i < 25; i++) { const m = new THREE.Mesh(rockGeo(i * 2.3, 3), rockM); const s = 0.6 + r() * 1.6; m.position.set(FX.x - 14 + r() * 26, s * 0.35, FX.z - 6 + r() * 16); m.scale.set(s * 1.3, s * 0.8, s); m.castShadow = m.receiveShadow = true; garden.add(m); } }
// Ferne Gipfel (Karakorum-artig, mit Schnee)
{ const r = rng(12); const pm = snowify(new THREE.MeshStandardMaterial({ color: 0x8a8e98, roughness: 1, flatShading: true }), 0.35, { value: 1 });
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + r() * 0.15, d = 380 + r() * 300, h = 140 + r() * 220; const g = new THREE.ConeGeometry(h * 0.6, h, 6, 4); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); if (y < h / 2 - 1) { p.setX(k, p.getX(k) * (0.85 + r() * 0.3)); p.setZ(k, p.getZ(k) * (0.85 + r() * 0.3)); } } g.computeVertexNormals();
    const c = mk(g, pm, garden, false); c.position.set(Math.cos(a) * d, h / 2 - 8, Math.sin(a) * d); c.rotation.y = r() * 3; }
  const cm2 = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x404448, flatShading: true }); for (let i = 0; i < 18; i++) { const a = r() * 6.283, d = 200 + r() * 300; const g = grp(garden, Math.cos(a) * d, 70 + r() * 60, Math.sin(a) * d); g.scale.setScalar(8 + r() * 8); for (let k = 0; k < 6; k++) { const c = mk(new THREE.IcosahedronGeometry(1, 1), cm2, g, false); c.position.set((r() - 0.5) * 3, r() * 0.5, (r() - 0.5) * 1.5); c.scale.setScalar(0.7 + r() * 0.6); c.scale.y *= 0.6; } } }
// Peaks mit Schnee: eigenes Material (immer verschneit)
// Schneefall (Bildschirm-Overlay)
function snowfall(T, k) { if (k <= 0) return; const r = rng(99); for (let i = 0; i < 160; i++) { const x0 = r() * 1080, sp = 60 + r() * 120, sz = 3 + r() * 6; const y = ((r() * 1920 + T * sp) % 2000) - 40; const x = x0 + Math.sin(T * 0.8 + i) * 30; svg.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${sz.toFixed(1)}" fill="#fff" opacity="${(0.85 * k).toFixed(2)}"/>`); } }
