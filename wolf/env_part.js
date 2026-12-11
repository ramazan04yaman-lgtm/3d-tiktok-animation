// ---------- Eiszeit-Steppe bei La Brea: Grasland, Eichen, Hügel, Teergrube ----------
const TP = V(16, 0, -2), TPR = 5.2, TARY = -0.08;
const smooth = x => x * x * (3 - 2 * x);
const noise2 = (x, z) => 0.5 * Math.sin(x * 0.19 + Math.sin(z * 0.11) * 2.1) + 0.3 * Math.sin(z * 0.23 + x * 0.07 + 1.3) + 0.2 * Math.sin((x + z) * 0.41 + Math.sin(x * 0.3));
// unregelmäßiger Grubenrand (Radiusfaktor je Winkel)
const pitK = a => 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7) + 0.03 * Math.sin(a * 13 + 2);
const pitRho = (x, z) => { const dx = x - TP.x, dz = z - TP.z; return Math.hypot(dx, dz) / (TPR * pitK(Math.atan2(dz, dx))); };
const stepTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#9a8a50'; g.fillRect(0, 0, w, h); const r = rng(91);
  for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, rr = 6 + r() * 40; const c = r(); g.fillStyle = c < 0.4 ? 'rgba(110,120,50,0.28)' : c < 0.7 ? 'rgba(180,160,90,0.25)' : 'rgba(120,95,60,0.22)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,60,30' : '210,195,140'},0.35)`; g.fillRect(r() * w, r() * h, 2, 3); } }, 70);
// Boden als Fläche mit Loch für die Teergrube (UVs in Weltkoordinaten -> nahtloser Übergang zur Uferböschung)
const GH = 2000, PITN = 120, RIM_OUT = 1.3;
const groundUV = g => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + GH) / (2 * GH); uv[i * 2 + 1] = (p.getZ(i) + GH) / (2 * GH); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); };
const steppe = (() => { const sh = new THREE.Shape([V(-GH, -GH), V(GH, -GH), V(GH, GH), V(-GH, GH)].map(v => new THREE.Vector2(v.x, v.y))); const hole = new THREE.Path();
  for (let i = 0; i < PITN; i++) { const a = -i / PITN * Math.PI * 2, rr = TPR * pitK(a) * RIM_OUT; const v = new THREE.Vector2(TP.x + Math.cos(a) * rr, -(TP.z + Math.sin(a) * rr)); i ? hole.lineTo(v.x, v.y) : hole.moveTo(v.x, v.y); } sh.holes.push(hole);
  const g = new THREE.ShapeGeometry(sh, 1); g.rotateX(-Math.PI / 2); groundUV(g); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, map: stepTex, roughness: 1 })); m.receiveShadow = true; garden.add(m); return m; })();
stepTex.repeat.set(70, 70);
// Uferböschung: Rand wölbt sich leicht auf, fällt dann zur Teeroberfläche ab; dunkler, nasser Übergang
const pitBank = (() => { const RS = [0.55, 0.8, 0.9, 0.95, 0.98, 1.0, 1.03, 1.07, 1.11, 1.16, 1.22, RIM_OUT]; const pos = [], col = [], idx = [];
  const prof = q => q <= 0.85 ? -0.4 : q <= 1.0 ? lerp(-0.4, -0.05, smooth((q - 0.85) / 0.15)) : q <= 1.08 ? lerp(-0.05, 0.07, smooth((q - 1.0) / 0.08)) : lerp(0.07, 0, smooth((q - 1.08) / (RIM_OUT - 1.08)));
  const shade = q => q < 0.99 ? [0.1, 0.08, 0.06] : q < 1.03 ? [0.2, 0.16, 0.12] : q < 1.1 ? [lerp(0.35, 0.7, (q - 1.03) / 0.07), lerp(0.3, 0.64, (q - 1.03) / 0.07), lerp(0.24, 0.55, (q - 1.03) / 0.07)] : (() => { const t = clamp((q - 1.1) / (RIM_OUT - 1.1)); return [lerp(0.7, 1, t), lerp(0.64, 1, t), lerp(0.55, 1, t)]; })();
  for (let j = 0; j < RS.length; j++) for (let i = 0; i < PITN; i++) { const a = -i / PITN * Math.PI * 2, q = RS[j], rr = TPR * pitK(a) * q; const x = TP.x + Math.cos(a) * rr, z = TP.z + Math.sin(a) * rr;
    const bump = q > 1.0 && q < RIM_OUT ? 0.035 * Math.sin(a * 17 + q * 9) * Math.sin(Math.PI * (q - 1) / (RIM_OUT - 1)) : 0; pos.push(x, j === RS.length - 1 ? 0 : prof(q) + bump, z); col.push(...shade(q)); }
  for (let j = 0; j < RS.length - 1; j++) for (let i = 0; i < PITN; i++) { const a = j * PITN + i, b = j * PITN + (i + 1) % PITN, c = a + PITN, d = b + PITN; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); groundUV(g);
  { const n = g.attributes.normal; for (let i = (RS.length - 1) * PITN; i < n.count; i++) n.setXYZ(i, 0, 1, 0); }
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, map: stepTex, vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; garden.add(m); return m; })();
// Teeroberfläche: zähe Fließfalten (Normal-Map), glänzende Pfützen neben matter Kruste, Himmel spiegelt sich
const tarNrm = (() => { const t = canvasTex(512, 512, (g, w, h) => { const im = g.createImageData(w, h), r = rng(97); const H = (x, y) => 0.6 * Math.sin(x * 0.045 + Math.sin(y * 0.03) * 3) + 0.3 * Math.sin(y * 0.07 + x * 0.02) + 0.15 * Math.sin((x - y) * 0.13 + Math.sin(x * 0.05) * 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = H(x + 1, y) - H(x - 1, y), dy = H(x, y + 1) - H(x, y - 1); const n = new THREE.Vector3(-dx * 1.6, -dy * 1.6, 1).normalize(); const o = (y * w + x) * 4; im.data[o] = (n.x * 0.5 + 0.5) * 255; im.data[o + 1] = (n.y * 0.5 + 0.5) * 255; im.data[o + 2] = (n.z * 0.5 + 0.5) * 255; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); }, 3); t.colorSpace = THREE.NoColorSpace; return t; })();
const tarRough = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, w, h); const r = rng(98); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,150,150,0.55)'); gr.addColorStop(1, 'rgba(150,150,150,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }, 3);
tarRough.colorSpace = THREE.NoColorSpace;
const tarEnv = (() => { const t = canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f9ccc'); gr.addColorStop(0.47, '#e6e4d4'); gr.addColorStop(0.53, '#6a6040'); gr.addColorStop(1, '#2a2418'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); t.mapping = THREE.EquirectangularReflectionMapping; return t; })();
const tarM = new THREE.MeshPhysicalMaterial({ color: 0x050403, roughness: 0.45, roughnessMap: tarRough, metalness: 0.0, normalMap: tarNrm, normalScale: new THREE.Vector2(0.25, 0.25), clearcoat: 0.8, clearcoatRoughness: 0.2, envMap: tarEnv, envMapIntensity: 0.12 });
const tar = (() => { const g = new THREE.CircleGeometry(1, PITN, 0); const p = g.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const a = Math.atan2(y, x), k = pitK(a) * 0.985; if (i) p.setXY(i, x * k, y * k); const e = i ? 1 : 0; col.push(lerp(0.35, 1.0, 1 - e * 0.5), lerp(0.3, 0.9, 1 - e * 0.5), lerp(0.25, 0.8, 1 - e * 0.5)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.rotateX(-Math.PI / 2); g.scale(TPR, 1, TPR); { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.3, uv.getY(i) * 1.3); }
  const m = new THREE.Mesh(g, tarM); m.position.copy(TP).add(V(0, TARY, 0)); m.receiveShadow = true; garden.add(m); return m; })();
// Blasen steigen auf und platzen (Halbkugeln auf dem Teer)
const bubbles = [...Array(10)].map((_, i) => { const m = mk(new THREE.SphereGeometry(1, 16, 10, 0, 6.283, 0, Math.PI / 2), tarM, garden, false); const r = rng(95 + i); const a = r() * 6.283, d = Math.sqrt(r()) * 0.8; m.userData = { x: TP.x + Math.cos(a) * d * TPR, z: TP.z + Math.sin(a) * d * TPR, ph: r(), sz: 0.06 + r() * 0.12 }; return m; });
function tarBubbles(T) { bubbles.forEach(b => { const u = ((T * 0.35 + b.userData.ph) % 1); b.position.set(b.userData.x, TARY - 0.005, b.userData.z); const s = Math.max(0.001, b.userData.sz * Math.sin(Math.PI * Math.min(1, u * 1.15))); b.scale.set(s, s * 0.8, s); }); }
// Knochenfeld: halb im Teer versunken, dunkel verfärbt; Rippenbögen ragen heraus
const boneTints = [0x5e432a, 0x6e5034, 0x7d5d3c, 0x8a6a46, 0x4a3420].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, bumpMap: wrinkTex, bumpScale: 0.6 }));
const ribGeo = new THREE.TorusGeometry(0.42, 0.017, 6, 18, Math.PI * 0.8);
const tarBones = (() => { const g = grp(garden, TP.x, 0, TP.z); const r = rng(96); const ok = (x, z) => pitRho(TP.x + x, TP.z + z) < 0.86;
  for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * TPR * 0.9, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!ok(x, z)) continue; const mt = boneTints[Math.floor(r() * boneTints.length)], t = r();
    if (t < 0.55) { const b = makeBone(g, mt); const s = 0.8 + r() * 0.9; b.scale.setScalar(s); b.rotation.set(r() * 6.3 * 0, r() * 6.3, (r() - 0.5) * 0.12); b.children.forEach(c => c.rotation.x += 0); b.position.set(x, TARY + 0.01 * s, z); }
    else if (t < 0.8) { const sk = makeSkull(g, mt); const s = 0.9 + r() * 0.6; sk.scale.setScalar(s); sk.rotation.set((r() - 0.5) * 0.3, r() * 6.3, (r() - 0.5) * 0.3); sk.position.set(x, TARY + 0.015 * s, z); }
    else if (t > 0.9) { const rc = grp(g, x, TARY - 0.14, z); rc.rotation.y = r() * 6.3; const n = 3 + Math.floor(r() * 3), s = 0.7 + r() * 0.5; for (let k = 0; k < n; k++) { const rib = mk(ribGeo, mt, rc); rib.position.set(0, 0, (k - n / 2) * 0.12 * s); rib.rotation.set(0, 0, 0.05 + (r() - 0.5) * 0.25); rib.scale.setScalar(s * (1 - Math.abs(k - n / 2) / n * 0.5)); } } }
  g.visible = false; return g; })();
// Eichen
const oakLeaf = new THREE.MeshStandardMaterial({ color: 0x4a5e2a, roughness: 0.9, flatShading: true }), barkM = new THREE.MeshStandardMaterial({ color: 0x4e3e30, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 });
const OAKS = []; function oak(x, z, s, r) { OAKS.push([x, z, s]); const g = grp(garden, x, 0, z); g.scale.setScalar(s); g.rotation.y = r() * 6.3; const top = V((r() - 0.5) * 0.8, 3.6, 0);
  mk(sweep([V(0, 0, 0), V(top.x * 0.3, 1.2, 0.05), V(top.x * 0.7, 2.6, -0.05), top], u => [0.3 * (1 - 0.45 * u), 0.28 * (1 - 0.45 * u)], 12, 8), barkM, g);
  for (const [bx, bz, by] of [[1, 0.4, 1], [-0.9, -0.3, 1.2], [0.2, 1, 0.9]]) mk(sweep([top, top.clone().add(V(bx * 0.6, by * 0.6, bz * 0.6)), top.clone().add(V(bx * 1.3, by * 1.0, bz * 1.3))], u => [0.13 * (1 - 0.6 * u), 0.13 * (1 - 0.6 * u)], 8, 6), barkM, g);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + r(), d = 0.8 + r() * 1.5; const c = mk(new THREE.IcosahedronGeometry(1, 1), oakLeaf, g); c.position.copy(top).add(V(Math.cos(a) * d, 0.8 + r() * 0.9, Math.sin(a) * d)); c.scale.setScalar(1 + r() * 0.6); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
{ const r = rng(93); for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 26 + Math.pow(r(), 0.7) * 240; oak(Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 0.7, r); } for (const [x, z] of [[-14, -16], [30, -14], [-22, 8]]) oak(x, z, 1.4, r); }
// Hügel in der Ferne
{ const r = rng(94); const hm = new THREE.MeshStandardMaterial({ color: 0x8a8458, roughness: 1, flatShading: true }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * 0.2, d = 420 + r() * 250, h = 40 + r() * 90; const g = new THREE.ConeGeometry(h * 2.2, h, 9, 3); const p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < h / 2 - 1) { p.setX(k, p.getX(k) * (0.8 + r() * 0.4)); p.setZ(k, p.getZ(k) * (0.8 + r() * 0.4)); } g.computeVertexNormals(); const c = mk(g, hm, garden, false); c.position.set(Math.cos(a) * d, h / 2 - 4, Math.sin(a) * d); } }
// Grasland: Büschel in drei Höhenklassen, fleckige Verteilung (Rauschfeld), farblich von grün bis strohgelb
function tuftGeo(nBl, h, spread, seed, segs = 3) { const r = rng(seed), pos = [], col = [], nrm = [], idx = [];
  for (let b = 0; b < nBl; b++) { const a = r() * 6.283, off = r() * spread, bx = Math.cos(a) * off, bz = Math.sin(a) * off; const la = a + (r() - 0.5) * 1.2, lean = (0.15 + r() * 0.45) * h, hh = h * (0.55 + r() * 0.55), w0 = 0.01 + r() * 0.009;
    const dx = Math.cos(la), dz = Math.sin(la), px = -dz, pz = dx; const base = pos.length / 3;
    for (let s = 0; s <= segs; s++) { const t = s / segs, w = s === segs ? 0 : w0 * Math.pow(1 - t, 0.7), x = bx + dx * lean * t * t, y = hh * t * (1 - 0.15 * t), z = bz + dz * lean * t * t; const c = 0.62 + 0.38 * t;
      pos.push(x - px * w, y, z - pz * w, x + px * w, y, z + pz * w); col.push(c, c, c, c, c, c); nrm.push(dx * 0.3, 0.95, dz * 0.3, dx * 0.3, 0.95, dz * 0.3); }
    for (let s = 0; s < segs; s++) { const i0 = base + s * 2; idx.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx); return g; }
const grassM = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, roughness: 0.92 });
grassM.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize( vNormal );'); }; // Rückseiten nicht abdunkeln
// Freihalten: Teergrube + Ufer, Stämme, Liegeplätze der Kadaver (sonst stechen Halme durch Körper)
const NOGRASS = [[-1.5, 0, 4.8], [0.2, -1.3, 2.6]];
function grassAllowed(x, z, cls) { const q = pitRho(x, z); if (q < RIM_OUT + 0.05) return false; if (cls > 0 && q < 1.75) return false;
  for (const [ox, oz, s] of OAKS) if (Math.hypot(x - ox, z - oz) < 0.55 * s) return false;
  if (cls > 0) for (const [cx, cz, rr] of NOGRASS) if (Math.hypot(x - cx, z - cz) < rr) return false; return true; }
const SGR = [];
{ const F = [[0, 0], [TP.x, TP.z]]; const classes = [{ n: 15000, h: 0.17, bl: 5, sp: 0.06 }, { n: 8500, h: 0.38, bl: 6, sp: 0.09 }, { n: 2600, h: 0.72, bl: 7, sp: 0.12 }];
  classes.forEach((C, cls) => { const geos = [0, 1, 2].map(v => tuftGeo(C.bl, C.h, C.sp, 300 + cls * 10 + v)); const per = Math.ceil(C.n / 3); const r = rng(400 + cls), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    geos.forEach(geo => { const im = new THREE.InstancedMesh(geo, grassM, per); im.userData.base = []; let i = 0, guard = 0;
      while (i < per && guard++ < per * 60) { const a = r() * 6.283, d = Math.pow(r(), 0.75) * 75, x = 6 + Math.cos(a) * d, z = Math.sin(a) * d; const near = Math.min(...F.map(([fx, fz]) => Math.hypot(x - fx, z - fz)));
        const n = noise2(x, z), dens = (near < 25 ? 1 : Math.max(0.12, 1 - (near - 25) / 50)) * (cls === 2 ? clamp((n - 0.05) * 2.5) : cls === 1 ? clamp(0.55 + n * 0.8) : clamp(0.8 + n * 0.4)); if (r() > dens || !grassAllowed(x, z, cls)) continue;
        q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.18, r() * 6.3, (r() - 0.5) * 0.18)); const s = 0.75 + r() * 0.5; m4.compose(V(x, 0, z), q, V(s, s * (0.8 + r() * 0.4), s)); im.setMatrixAt(i, m4); im.userData.base.push(m4.clone());
        const dry = clamp(0.5 + noise2(x * 1.7 + 40, z * 1.7) * 0.6 + (r() - 0.5) * 0.3); c.setHSL(lerp(0.2, 0.12, dry), lerp(0.38, 0.45, dry), lerp(0.36, 0.55, dry) * (0.85 + r() * 0.25)); im.setColorAt(i, c); i++; }
      im.count = i; im.receiveShadow = true; im.frustumCulled = false; garden.add(im); SGR.push(im); }); }); }
// Halme direkt vor der Linse ausblenden (sonst riesige Stacheln im Bild)
{ const _h = hideNearGrass, Z = new THREE.Matrix4().makeScale(0, 0, 0); hideNearGrass = function () { _h(); const c = camera.position;
  SGR.forEach(im => { const hid = im.userData.hid || (im.userData.hid = new Set()), now = new Set(); if (c.y < 3) im.userData.base.forEach((m, i) => { const e = m.elements, dx = e[12] - c.x, dz = e[14] - c.z; if (dx * dx + dz * dz < 1.4) now.add(i); });
    let ch = false; for (const i of hid) if (!now.has(i)) { im.setMatrixAt(i, im.userData.base[i]); ch = true; } for (const i of now) if (!hid.has(i)) { im.setMatrixAt(i, Z); ch = true; } im.userData.hid = now; if (ch) im.instanceMatrix.needsUpdate = true; }); }; }
// Stimmung
const _mood = mood; mood = function (m) { if (m === 'grey') { skyU.top.value.set(0x8a9ab0); skyU.hor.value.set(0xdcd8cc); sun.color.set(0xfff0dc); sun.intensity = 2.6; hemi.intensity = 1.4; scene.fog.color.set(0xd8d4c8); return; } _mood(m); };
// weichere, feinere Schatten
sun.shadow.mapSize.set(4096, 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = 3;
