// ---------- Savanne (realistischer Stil): trockener Boden, Grasbüschel, Akazien, Dunst, tiefe Sonne ----------
const floorTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#a08a5e'; g.fillRect(0, 0, w, h); const r = rng(401);
  for (let i = 0; i < 1600; i++) { const x = r() * w, y = r() * h, rr = 8 + r() * 70, c = r(); g.fillStyle = c < 0.4 ? 'rgba(186,162,116,0.25)' : c < 0.75 ? 'rgba(120,100,64,0.22)' : 'rgba(140,128,80,0.2)'; g.beginPath(); g.ellipse(x, y, rr, rr * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 14000; i++) { const x = r() * w, y = r() * h, c = r(); g.strokeStyle = c < 0.5 ? 'rgba(206,180,120,0.55)' : c < 0.8 ? 'rgba(130,108,66,0.5)' : 'rgba(150,140,86,0.45)'; g.lineWidth = 0.7 + r() * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 2 - r() * 6); g.stroke(); }
  for (let i = 0; i < 1400; i++) { const v = 90 + r() * 80 | 0; g.fillStyle = `rgba(${v + 20},${v + 8},${v - 14},0.7)`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 2.5, 0.8 + r() * 1.5, r() * 3, 0, 7); g.fill(); } }, 1);
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(160, 160);
const macroTex = canvasTex(512, 512, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = fbm(x / 60, y / 60, 5.3, 4), m = fbm(x / 19 + 4, y / 19, 2.2, 3); const i = (y * w + x) * 4;
  const d = clamp((n - 0.5) * 4 + 0.5); im.data[i] = lerp(96, 196, d); im.data[i + 1] = lerp(80, 170, d); im.data[i + 2] = lerp(50, 120, d); im.data[i + 3] = 255 * clamp(Math.abs(n - 0.5) * 1.5 + (m - 0.5) * 0.3, 0, 0.5); } g.putImageData(im, 0, 0); });
const macro = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: macroTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
macro.rotation.x = -Math.PI / 2; macro.position.set(0, 0.01, 30); macro.receiveShadow = true; scene.add(macro);
const NEM = new THREE.Group(); scene.add(NEM); const VEG = [];
const CLEAR = (x, z) => Math.hypot(x - 2.5, z - 25) < 13;
function addVeg(o, x, z, r, h) { o.position.set(x, 0, z); NEM.add(o); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); VEG.push({ o, x, z, r, h }); return o; }
// Blattbüschel-Textur (Alpha) für Akazienkronen und Büsche
const leafTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const r = rng(77);
  for (let i = 0; i < 900; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.6) * 118, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.8; const v = r();
    g.fillStyle = v < 0.3 ? '#3c4a1e' : v < 0.65 ? '#56662a' : v < 0.9 ? '#6e7c36' : '#8a8a46'; g.beginPath(); g.ellipse(x, y, 3 + r() * 4, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); } });
const leafM = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0xffffff });
const dryM = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9, color: 0xc8a878 });
const barkM = M(0x4a3e32, { roughness: 1, bumpMap: scaleTex, bumpScale: 1.2 });
const cardG = new THREE.PlaneGeometry(1, 1);
function limb(g, a, b, r0, r1) { const d = b.clone().sub(a), L = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 10, 3), barkM); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); }
function cluster(g, c, rx, ry, n, r, mat = leafM, flat = true) { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()); const m = new THREE.Mesh(cardG, mat);
  m.position.set(c.x + Math.cos(a) * d * rx, c.y + (r() - 0.5) * ry, c.z + Math.sin(a) * d * rx); const s = rx * (0.55 + r() * 0.35); m.scale.set(s, s, s);
  m.rotation.set(flat ? -Math.PI / 2 + (r() - 0.5) * 0.9 : r() * 6, r() * 6, flat ? (r() - 0.5) * 0.9 : r() * 6); g.add(m); } }
// Schirmakazie: schräger Stamm, gabelt sich, flache breite Krone
function acacia(x, z, s, r) { const g = new THREE.Group(), h = (3.2 + r() * 2.2) * s, lean = (r() - 0.5) * 0.5; const top = V(Math.sin(lean) * h * 0.4, h, 0);
  limb(g, V(0, 0, 0), top, 0.26 * s, 0.17 * s); const nb = 3 + Math.floor(r() * 2);
  for (let b = 0; b < nb; b++) { const a = b / nb * 6.28 + r(), L = (1.6 + r() * 1.4) * s; const e = top.clone().add(V(Math.cos(a) * L, (0.7 + r() * 0.8) * s, Math.sin(a) * L)); limb(g, top, e, 0.13 * s, 0.06 * s);
    cluster(g, e.clone().add(V(0, 0.25 * s, 0)), (1.5 + r() * 0.8) * s, 0.5 * s, 22, r); }
  cluster(g, top.clone().add(V(0, 1.4 * s, 0)), 2.6 * s, 0.5 * s, 30, r);
  g.rotation.y = r() * 6.28; return addVeg(g, x, z, 3.5 * s, h + 2 * s); }
function shrub(x, z, s, r) { const g = new THREE.Group(); cluster(g, V(0, 0.55 * s, 0), 0.9 * s, 0.8 * s, 16, r, r() < 0.5 ? leafM : dryM, false); return addVeg(g, x, z, 1 * s, 1.2 * s); }
const rockM = M(0x8a7c66, { roughness: 0.95, bumpMap: scaleTex, bumpScale: 0.6 });
function stone(x, z, s, r) { const geo = new THREE.IcosahedronGeometry(1, 3); const p = geo.attributes.position; const sd = r() * 50; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const f = 0.8 + 0.4 * fbm(v.x * 1.3 + sd, v.y * 1.3, v.z * 1.3, 3); p.setXYZ(i, v.x * f, v.y * f * 0.55, v.z * f); } geo.computeVertexNormals();
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, rockM); m.scale.setScalar(s); m.position.y = s * 0.15; m.rotation.y = r() * 6; g.add(m); return addVeg(g, x, z, s, s * 0.7); }
// Termitenhügel
function mound(x, z, s, r) { const geo = new THREE.SphereGeometry(1, 24, 16); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const yy = Math.max(0, v.y); const f = (1 - 0.65 * yy) * (0.9 + 0.2 * fbm(v.x * 3, v.y * 3, v.z * 3, 2)); p.setXYZ(i, v.x * f, Math.max(-0.1, v.y) * 2.4, v.z * f); } geo.computeVertexNormals();
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, M(0xa0764e, { roughness: 1, bumpMap: scaleTex, bumpScale: 1 })); m.scale.setScalar(s); g.add(m); return addVeg(g, x, z, s, 2.4 * s); }
{ const r = rng(410); const place = (n, fn, R0, R1, smin, smax) => { let k = 0, guard = 0; while (k < n && guard++ < n * 40) { const a = r() * 6.28, d = R0 + Math.sqrt(r()) * (R1 - R0); const x = 2.5 + Math.cos(a) * d, z = 25 + Math.sin(a) * d; if (CLEAR(x, z)) continue; fn(x, z, smin + r() * (smax - smin), r); k++; } };
  place(14, acacia, 16, 45, 0.9, 1.3); place(40, acacia, 45, 180, 1, 1.5); place(60, shrub, 13, 60, 0.6, 1.3); place(25, stone, 13, 50, 0.3, 0.9); place(5, mound, 18, 60, 0.8, 1.3); }
// ferne Hügel im Dunst
{ const r = rng(420); const hm = M(0x8c8064, { roughness: 1 }); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 260 + r() * 120; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hm); m.scale.set(60 + r() * 90, 8 + r() * 16, 40 + r() * 40); m.position.set(2.5 + Math.cos(a) * d, -2, 25 + Math.sin(a) * d); m.rotation.y = r() * 3; scene.add(m); } }
// Trockengras: Büschel aus gebogenen Halmen (instanziert), vor der Linse ausgeblendet
const tuftG = (() => { const pos = [], col = [], idx = []; const r = rng(430); const N = 11;
  for (let b = 0; b < N; b++) { const a = r() * 6.28, lean = 0.25 + r() * 0.55, h = 0.2 + r() * 0.28, w = 0.01 + r() * 0.01; const base = pos.length / 3; const dx = Math.cos(a), dz = Math.sin(a);
    for (let s = 0; s <= 4; s++) { const t = s / 4, y = h * t, off = lean * h * t * t; const ww = w * (1 - t * 0.9); for (const sd of [-1, 1]) { pos.push(dx * off + dz * ww * sd + dx * 0.03, y, dz * off - dx * ww * sd + dz * 0.03); const c = lerp(0.55, 1.05, t); col.push(c, c, c); } }
    for (let s = 0; s < 4; s++) { const i = base + s * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
const FERNS = (() => { const r = rng(440); const N = 13000; const im = new THREE.InstancedMesh(tuftG, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let k = 0; im.userData.base = [];
  while (k < N) { const a = r() * 6.28, d = Math.sqrt(r()) * 75; const x = 2.5 + Math.cos(a) * d, z = 25 + Math.sin(a) * d; const cl = Math.hypot(x - 2.5, z - 25); if (cl < 9 && r() < 0.88) continue;
    const s = (0.6 + r() * 0.7) * (cl < 9 ? 0.6 : 1); c.setHSL(0.1 + r() * 0.04, 0.32 + r() * 0.2, 0.42 + r() * 0.2); m4.compose(V(x, 0, z), q.setFromEuler(new THREE.Euler(0, r() * 6.28, 0)), V(s, s * (0.8 + r() * 0.5), s)); im.setMatrixAt(k, m4); im.setColorAt(k, c); im.userData.base.push(m4.clone()); k++; }
  im.count = k; im.castShadow = true; im.receiveShadow = true; NEM.add(im); return im; })();
// Kontaktschatten
const blobTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function blob() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; scene.add(m); return m; }
const blobs = [blob(), blob(), blob(), blob()];
// Licht: tief stehende Nachmittagssonne -> lange, weiche Schatten
sun.shadow.mapSize.set(4096, 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = 4; sun.shadow.normalBias = 0.04;
function sunAt3(p, ext = 22) { ext *= 1.35; sun.position.copy(p).add(V(-40, 22, 30)); sun.target.position.copy(p); const c = sun.shadow.camera; c.left = c.bottom = -ext; c.right = c.top = ext; c.near = 1; c.far = 180; c.updateProjectionMatrix(); }
const rim = new THREE.DirectionalLight(0xfff0d8, 0.9); scene.add(rim, rim.target);
hemi.groundColor.set(0x7a6648);
{ const _h = hideNearGrass, Z = new THREE.Matrix4().makeScale(0, 0, 0);
  hideNearGrass = function () { _h(); const c = camera.position, L = LOOK; const back = L.clone().sub(c).setY(0).normalize(); rim.position.copy(L).add(back.multiplyScalar(30)).add(V(0, 14, 0)); rim.target.position.copy(L);
    const tg = (window.SUBJ && SUBJ.length ? SUBJ : [L]).filter((_, i, a) => a.length <= 10 || i % Math.ceil(a.length / 10) === 0); const q = V(0, 0, 0);
    for (const v of VEG) { const dc = Math.hypot(v.x - c.x, v.z - c.z); let block = dc < v.r + 1.5;
      for (let j = 0; j < tg.length && !block; j++) { const p = tg[j], D = c.distanceTo(p); for (let t = 0.02; t < 0.97; t += 0.6 / Math.max(D, 1)) { q.copy(c).lerp(p, t); if (q.y < v.h + 0.4 && Math.hypot(q.x - v.x, q.z - v.z) < v.r + 0.35) { block = true; break; } } }
      v.o.visible = !block; }
    // Gras nur direkt vor der Linse und zwischen Kamera und Motiv (unter Augenhöhe) ausblenden
    const DL = Math.hypot(L.x - c.x, L.z - c.z), FR2 = Math.max(4, (0.12 * DL) ** 2); const hid = FERNS.userData.hid || (FERNS.userData.hid = new Set()), now = new Set();
    const ux = (L.x - c.x) / (DL || 1), uz = (L.z - c.z) / (DL || 1);
    FERNS.userData.base.forEach((m, i) => { const e = m.elements, dx = e[12] - c.x, dz = e[14] - c.z; if (dx * dx + dz * dz < FR2) { now.add(i); return; } if (c.y < 1.2) { const al = dx * ux + dz * uz, pe = Math.abs(-dx * uz + dz * ux); if (al > 0 && al < DL * 0.75 && pe < 0.25 + al * 0.05) now.add(i); } });
    let ch = false; for (const i of hid) if (!now.has(i)) { FERNS.setMatrixAt(i, FERNS.userData.base[i]); ch = true; } for (const i of now) if (!hid.has(i)) { FERNS.setMatrixAt(i, Z); ch = true; } FERNS.userData.hid = now; if (ch) FERNS.instanceMatrix.needsUpdate = true; }; }
mood = function (m) { const P = { day: [0x2f6cc0, 0xd8dfe2, 0xfff0da, 3.6, 1.0, 0xcdd6dc], sunset: [0x4a5aa0, 0xf0b07a, 0xffc088, 3.2, 1.0, 0xd8b498] }[m] || [0x2f6cc0, 0xd8dfe2, 0xfff0da, 3.6, 1.0, 0xcdd6dc];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); rim.color.set(m === 'sunset' ? 0xffc890 : 0xfff0d8); };
G.water.material.visible = false; G.bank.material.visible = false;
