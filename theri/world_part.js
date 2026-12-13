// ---------- Nemegt-Flussaue (Kreidezeit, Mongolei): abwechslungsreiche Vegetation, Waldboden, Licht ----------
// Waldboden: Moos, Erde, Laubstreu – feine Kachel + großflächige Variation (keine sichtbare Wiederholung)
const floorTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#5a6e32'; g.fillRect(0, 0, w, h); const r = rng(301);
  for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h, rr = 10 + r() * 60, c = r(); g.fillStyle = c < 0.35 ? 'rgba(96,78,48,0.22)' : c < 0.7 ? 'rgba(110,138,58,0.22)' : 'rgba(64,84,36,0.25)'; g.beginPath(); g.ellipse(x, y, rr, rr * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 9000; i++) { const x = r() * w, y = r() * h, c = r(); g.strokeStyle = c < 0.5 ? 'rgba(130,160,70,0.5)' : c < 0.8 ? 'rgba(60,80,34,0.55)' : 'rgba(120,96,60,0.5)'; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 5, y - 3 - r() * 6); g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${130 + r() * 40 | 0},${100 + r() * 30 | 0},${50 + r() * 20 | 0},0.6)`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2, r() * 3, 0, 7); g.fill(); } }, 1);
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(140, 140);
const macroTex = canvasTex(512, 512, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = fbm(x / 70, y / 70, 3.1, 4), m = fbm(x / 23 + 9, y / 23, 1.7, 3); const i = (y * w + x) * 4;
  const dirt = clamp((n - 0.5) * 4); im.data[i] = lerp(70, 120, dirt); im.data[i + 1] = lerp(96, 92, dirt); im.data[i + 2] = lerp(40, 58, dirt); im.data[i + 3] = 255 * clamp(Math.abs(n - 0.48) * 1.6 + (m - 0.5) * 0.4, 0, 0.55); } g.putImageData(im, 0, 0); });
const macro = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: macroTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
macro.rotation.x = -Math.PI / 2; macro.position.set(0, 0.01, 60); macro.receiveShadow = true; scene.add(macro);
// Vegetationsgruppe + Liste für das Ausblenden vor der Linse
const NEM = new THREE.Group(); scene.add(NEM); const VEG = [];
const CLEAR = (x, z) => (x > -9 && x < 14 && z > 5 && z < 30) || z < 3; // Drehort + Fluss frei halten
const greens = [0x3e6a2a, 0x4f7a30, 0x5a8a36, 0x35602a, 0x6a8a3a, 0x48702c].map(c => M(c, { roughness: 0.85, flatShading: true }));
const barks = [0x5a4636, 0x4a3a2e, 0x6a5440, 0x54483a].map(c => M(c, { roughness: 1, bumpMap: scaleTex, bumpScale: 2 }));
function addVeg(o, x, z, r, h) { o.position.set(x, 0, z); NEM.add(o); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); VEG.push({ o, x, z, r, h }); return o; }
// Laubbaum, drei Kronenformen
function leafTree(x, z, s, r) { const g = new THREE.Group(), type = Math.floor(r() * 3), h = (6 + r() * 5) * s, bk = barks[Math.floor(r() * barks.length)], lean = (r() - 0.5) * 0.12;
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.45 * s, h, 9), bk); tr.position.y = h / 2; tr.rotation.z = lean; g.add(tr); const top = V(-Math.sin(lean) * h, h, 0);
  for (let b = 0; b < 3; b++) { const a = r() * 6.28, L = (1.2 + r()) * s; const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.13 * s, L, 6), bk); br.position.copy(top).add(V(Math.cos(a) * L * 0.35, -h * (0.1 + r() * 0.15), Math.sin(a) * L * 0.35)); br.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); g.add(br); }
  const gm = () => greens[Math.floor(r() * greens.length)]; const blob = (p, sc) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), gm()); m.position.copy(p); m.scale.copy(sc); m.rotation.y = r() * 6; g.add(m); };
  if (type === 0) for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = r() * 2 * s; blob(top.clone().add(V(Math.cos(a) * d, (r() * 1.6 - 0.2) * s, Math.sin(a) * d)), V(1, 0.8, 1).multiplyScalar((1.2 + r() * 0.8) * s)); }
  else if (type === 1) for (let i = 0; i < 6; i++) blob(top.clone().add(V((r() - 0.5) * 0.8 * s, (i * 0.7 - 1.2) * s, (r() - 0.5) * 0.8 * s)), V(1.3 - i * 0.12, 0.9, 1.3 - i * 0.12).multiplyScalar((1.1 + r() * 0.3) * s));
  else for (let l = 0; l < 2; l++) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + r(), d = (1.4 - l * 0.6) * s; blob(top.clone().add(V(Math.cos(a) * d, l * 0.8 * s - 0.3 * s, Math.sin(a) * d)), V(1.6, 0.45, 1.6).multiplyScalar((0.9 + r() * 0.4) * s)); }
  g.rotation.y = r() * 6.28; return addVeg(g, x, z, 3 * s, h + 2 * s); }
// Nadelbaum (Araukarie / Zypresse)
function conifer(x, z, s, r) { const g = new THREE.Group(), h = (9 + r() * 9) * s, lm = greens[3 + Math.floor(r() * 3)];
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.4 * s, h, 8), barks[1]); tr.position.y = h / 2; g.add(tr);
  if (r() < 0.5) for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.4 - k * 0.32) * s * (0.85 + r() * 0.3), h * 0.22, 8), lm); c.position.y = h * (0.38 + k * 0.11); c.rotation.y = r() * 3; g.add(c); }
  else for (let k = 0; k < 5; k++) { const y = h * (0.45 + k * 0.12); for (let j = 0; j < 4; j++) { const a = j / 4 * 6.28 + k, L = (2.2 - k * 0.35) * s; const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), lm); c.position.set(Math.cos(a) * L * 0.6, y, Math.sin(a) * L * 0.6); c.scale.set(L * 0.6, 0.5 * s, L * 0.6); g.add(c); } }
  return addVeg(g, x, z, 2.5 * s, h); }
// Baumfarn
const frondG = (() => { const g = new THREE.PlaneGeometry(0.5, 2.4, 2, 8); g.translate(0, 1.2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * Math.sin(Math.PI * y / 2.4) * 1.6); p.setZ(i, -y * y * 0.18); } g.computeVertexNormals(); return g; })();
const frondM = M(0x4e7a2c, { side: THREE.DoubleSide, roughness: 0.7 });
function treeFern(x, z, s, r) { const g = new THREE.Group(), h = (2.5 + r() * 3) * s; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.22 * s, h, 7), barks[2]); tr.position.y = h / 2; g.add(tr);
  for (let k = 0; k < 11; k++) { const f = new THREE.Mesh(frondG, frondM); f.position.y = h; f.scale.setScalar(s * (0.8 + r() * 0.4)); f.rotation.set(-0.6 - r() * 0.5, k / 11 * 6.28 + r() * 0.3, 0, 'YXZ'); g.add(f); } return addVeg(g, x, z, 2 * s, h + 1); }
// Palmfarn (Cycas)
function cycad(x, z, s, r) { const g = new THREE.Group(), h = (0.6 + r() * 1.4) * s; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * s, 0.4 * s, h, 9), barks[0]); tr.position.y = h / 2; g.add(tr);
  for (let k = 0; k < 14; k++) { const f = new THREE.Mesh(frondG, frondM); f.position.y = h; f.scale.setScalar(0.6 * s * (0.8 + r() * 0.4)); f.rotation.set(-0.9 - r() * 0.5, k / 14 * 6.28, 0, 'YXZ'); g.add(f); } return addVeg(g, x, z, 1.4 * s, h + 1); }
// Busch
function bush(x, z, s, r) { const g = new THREE.Group(); const n = 3 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), greens[Math.floor(r() * greens.length)]); m.position.set((r() - 0.5) * 1.6 * s, (0.4 + r() * 0.4) * s, (r() - 0.5) * 1.6 * s); m.scale.set(1, 0.75, 1).multiplyScalar((0.6 + r() * 0.5) * s); g.add(m); } return addVeg(g, x, z, 1.4 * s, 1.2 * s); }
// Felsen + Totholz
const rockMs = [0x7a7468, 0x6a645a, 0x8a8274].map(c => M(c, { roughness: 0.95, flatShading: true }));
function rock(x, z, s, r) { const geo = new THREE.IcosahedronGeometry(1, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const f = 0.75 + r() * 0.45; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.6, p.getZ(i) * f); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, rockMs[Math.floor(r() * 3)]); m.scale.setScalar(s); m.position.y = s * 0.2; m.rotation.y = r() * 6; const g = new THREE.Group(); g.add(m); return addVeg(g, x, z, s, s); }
function log(x, z, s, r) { const g = new THREE.Group(); const L = (3 + r() * 3) * s; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.32 * s, L, 9), barks[Math.floor(r() * 4)]); m.rotation.z = Math.PI / 2; m.position.y = 0.26 * s; g.add(m); g.rotation.y = r() * 6; return addVeg(g, x, z, L / 2, 0.6 * s); }
// Verteilung: dichter am Waldrand, lichter am Drehort, Ufer frei
{ const r = rng(310); const place = (n, fn, xr, z0, z1, smin, smax) => { let k = 0, guard = 0; while (k < n && guard++ < n * 30) { const x = (r() - 0.5) * xr, z = z0 + r() * (z1 - z0); if (CLEAR(x, z)) continue; fn(x, z, smin + r() * (smax - smin), r); k++; } };
  place(70, leafTree, 220, 30, 160, 0.8, 1.3); place(30, leafTree, 120, 5, 30, 0.8, 1.2); place(45, conifer, 260, 45, 200, 0.8, 1.3); place(30, treeFern, 120, 4, 70, 0.8, 1.3); place(45, cycad, 120, 4, 60, 0.8, 1.4);
  place(90, bush, 140, 4, 80, 0.7, 1.4); place(40, rock, 120, 3, 80, 0.3, 1.1); place(14, log, 100, 4, 60, 0.8, 1.2);
  // gegenüberliegendes Ufer: geschlossener Waldsaum
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 420, z = -95 - r() * 70; (r() < 0.5 ? conifer : leafTree)(x, z, 1 + r() * 0.6, r); } }
// Bodenfarne (instanziert) mit Ausblenden vor der Linse
const FERNS = (() => { const r = rng(320); const N = 2600; const im = new THREE.InstancedMesh(fernG, M(0x557f2e, { side: THREE.DoubleSide, roughness: 0.65 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let k = 0; im.userData.base = [];
  for (let i = 0; i < 300 && k < N - 9; i++) { const x = (r() - 0.5) * 150, z = 3 + r() * 90; if (x > -7 && x < 12 && z > 7 && z < 27) continue; const s = 0.4 + r() * 0.8; c.setHSL(0.22 + r() * 0.06, 0.45, 0.3 + r() * 0.12);
    for (let j = 0; j < 9; j++) { m4.compose(V(x, 0, z), q.setFromEuler(new THREE.Euler(-0.5 - r() * 0.4, j / 9 * 6.28 + r(), 0, 'YXZ')), V(s, s, s)); im.setMatrixAt(k, m4); im.setColorAt(k, c); im.userData.base.push(m4.clone()); k++; } }
  im.count = k; im.castShadow = true; im.receiveShadow = true; NEM.add(im); return im; })();
// Kontaktschatten unter den Füßen (weicher dunkler Fleck)
const blobTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function blob() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; scene.add(m); return m; }
const blobs = [blob(), blob(), blob(), blob()];
// Licht: Sonne mit scharfer, großer Schattenkarte; Gegenlicht für klare Silhouetten
sun.shadow.mapSize.set(4096, 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = 2.5; sun.shadow.normalBias = 0.04;
function sunAt3(p, ext = 22) { sun.position.copy(p).add(V(-30, 34, 26)); sun.target.position.copy(p); const c = sun.shadow.camera; c.left = c.bottom = -ext; c.right = c.top = ext; c.near = 1; c.far = 160; c.updateProjectionMatrix(); }
const rim = new THREE.DirectionalLight(0xfff0d8, 1.1); scene.add(rim, rim.target);
// pro Bild: Gegenlicht ausrichten, Vegetation zwischen Kamera und Motiv ausblenden
{ const _h = hideNearGrass, Z = new THREE.Matrix4().makeScale(0, 0, 0), seg = new THREE.Line3(), cp = V(0, 0, 0);
  hideNearGrass = function () { _h(); const c = camera.position, L = LOOK; const back = L.clone().sub(c).setY(0).normalize(); rim.position.copy(L).add(back.multiplyScalar(30)).add(V(0, 14, 0)); rim.target.position.copy(L);
    const tg = (window.SUBJ && SUBJ.length ? SUBJ : [L]).filter((_, i, a) => a.length <= 10 || i % Math.ceil(a.length / 10) === 0); const q = V(0, 0, 0);
    for (const v of VEG) { const dc = Math.hypot(v.x - c.x, v.z - c.z); const DL = Math.hypot(L.x - c.x, L.z - c.z); let block = dc < Math.max(v.r + 2.5, 0.3 * DL) || (v.h < 7 && dc < 0.62 * DL && dc > 0 && V(v.x - c.x, 0, v.z - c.z).normalize().dot(V(L.x - c.x, 0, L.z - c.z).normalize()) > 0.8);
      for (let j = 0; j < tg.length && !block; j++) { const p = tg[j], D = c.distanceTo(p); for (let t = 0.02; t < 0.97; t += 0.6 / Math.max(D, 1)) { q.copy(c).lerp(p, t); if (q.y < v.h + 0.4 && Math.hypot(q.x - v.x, q.z - v.z) < v.r + 0.35) { block = true; break; } } }
      v.o.visible = !block; }
    const FR2 = Math.max(22, (0.3 * Math.hypot(L.x - c.x, L.z - c.z)) ** 2); const hid = FERNS.userData.hid || (FERNS.userData.hid = new Set()), now = new Set(); FERNS.userData.base.forEach((m, i) => { const e = m.elements, dx = e[12] - c.x, dz = e[14] - c.z; if (dx * dx + dz * dz < FR2) now.add(i); });
    let ch = false; for (const i of hid) if (!now.has(i)) { FERNS.setMatrixAt(i, FERNS.userData.base[i]); ch = true; } for (const i of now) if (!hid.has(i)) { FERNS.setMatrixAt(i, Z); ch = true; } FERNS.userData.hid = now; if (ch) FERNS.instanceMatrix.needsUpdate = true; }; }
// einheitliche Tagesstimmung; Abendlicht nur am Schluss (gleiche Grundhelligkeit)
mood = function (m) { const P = { day: [0x6f9fd2, 0xdfe6d8, 0xfff0d6, 3.2, 1.35, 0xcdd8d4], sunset: [0x5c6aa4, 0xf0b07a, 0xffc088, 3.0, 1.25, 0xd8b498] }[m] || [0x6f9fd2, 0xdfe6d8, 0xfff0d6, 3.2, 1.35, 0xcdd8d4];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); rim.color.set(m === 'sunset' ? 0xffc890 : 0xfff0d8); };
