// ---------- Landschaft ----------
const RS = 18; // Roch-Größe (Adler × 26)
const savTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#b89a5a'; g.fillRect(0, 0, w, h); const r = rng(21);
  for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, rr = 6 + r() * 40; const c = r(); g.fillStyle = c < 0.4 ? 'rgba(150,120,60,0.25)' : c < 0.7 ? 'rgba(205,180,110,0.25)' : c < 0.85 ? 'rgba(120,110,60,0.22)' : 'rgba(170,110,70,0.2)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,70,30' : '230,210,150'},0.35)`; g.fillRect(r() * w, r() * h, 2, 3); } }, 60);
const sav = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: 0xffffff, map: savTex, roughness: 1 })); sav.rotation.x = -Math.PI / 2; sav.receiveShadow = true; garden.add(sav);
// Grasbüschel (instanziert, golden)
const SGR = (() => { const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.03, 0, 0, 0.03, 0, 0, -0.02, 0.3, 0.04, 0.02, 0.3, 0.04, 0.0, 0.6, 0.12], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 70000, im = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 }), N); const r = rng(5), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < N; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.6) * 110; const cx = Math.cos(a) * d, cz = Math.sin(a) * d + 5; const cl = Math.floor(r() * 7); for (let k = 0; k < 1 && i < N; k++) { const x = cx + (r() - 0.5) * 0.6, z = cz + (r() - 0.5) * 0.6;
      q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * 6.3, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 1.0; m4.compose(V(x, 0, z), q, V(s, s * (0.6 + r() * 0.8), s)); im.setMatrixAt(i, m4); c.setHSL(0.11 + r() * 0.04, 0.45 + r() * 0.15, 0.42 + r() * 0.18); im.setColorAt(i, c); } }
  im.receiveShadow = true; garden.add(im); return im; })();
// Akazien
const leafM = new THREE.MeshStandardMaterial({ color: 0x5a7a2a, roughness: 0.9, flatShading: true }), barkM = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 });
function acacia(x, z, s, r) { const g = grp(garden, x, 0, z); g.scale.setScalar(s); g.rotation.y = r() * 6.3; const lean = (r() - 0.5) * 0.6;
  mk(sweep([V(0, 0, 0), V(lean * 0.5, 1.5, 0), V(lean, 3, 0.2), V(lean * 1.2, 3.8, 0.3)], u => [0.22 * (1 - 0.5 * u), 0.22 * (1 - 0.5 * u)], 10, 8), barkM, g);
  for (const [bx, bz] of [[1.4, 0.3], [-1.2, -0.4], [0.2, 1.2]]) mk(sweep([V(lean, 3.2, 0.2), V(lean + bx * 0.6, 3.9, bz * 0.6), V(lean + bx, 4.3, bz)], u => [0.1 * (1 - 0.6 * u), 0.1 * (1 - 0.6 * u)], 8, 6), barkM, g);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + r(), d = 0.6 + r() * 1.4; const c = mk(new THREE.IcosahedronGeometry(1, 1), leafM, g); c.position.set(lean + Math.cos(a) * d, 4.4 + r() * 0.3, Math.sin(a) * d); c.scale.set(1.3 + r() * 0.6, 0.38, 1.2 + r() * 0.6); }
  const c = mk(new THREE.IcosahedronGeometry(1, 1), leafM, g); c.position.set(lean, 4.6, 0); c.scale.set(2.2, 0.45, 2.0); return g; }
{ const r = rng(31); for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = 30 + Math.pow(r(), 0.7) * 380; acacia(Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 0.8, r); }
  for (const [x, z] of [[14, -12], [-20, -6], [26, 18]]) acacia(x, z, 1.4, r); }
// Felsen
const rockM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 3, flatShading: false });
function rockGeo(seed, det = 3) { const g = new THREE.IcosahedronGeometry(1, det); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = fbm(v.x * 1.6 + seed, v.y * 1.6, v.z * 1.6, 4); v.multiplyScalar(0.75 + 0.5 * n); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  return paintN(g, (c, x, y, z, nx, ny) => { const n = fbm(x * 3 + seed, y * 3, z * 3, 3); c.set(0x9a8a78).lerp(new THREE.Color(0x6a5e52), clamp(n * 1.4 - 0.3)).lerp(new THREE.Color(0x8a7a50), clamp(ny - 0.5) * 0.5); }); }
const R0 = V(-9, 0, 12); // Felsenkuppe mit Adlernest
{ const r = rng(9); for (let i = 0; i < 9; i++) { const m = mk(rockGeo(i * 3.1), rockM, garden); const a = r() * 6.28, d = i ? 0.8 + r() * 1.6 : 0; m.position.set(R0.x + Math.cos(a) * d, i ? 0.3 : 0.6, R0.z + Math.sin(a) * d); m.scale.set(i ? 0.6 + r() * 0.6 : 1.3, i ? 0.5 + r() * 0.4 : 0.9, i ? 0.6 + r() * 0.6 : 1.2); m.rotation.y = r() * 6; } }
// Nester (Zweige / Baumstämme)
function nest(cx, cy, cz, R, n, rad, seed) { const g = grp(garden, cx, cy, cz); const r = rng(seed); const geo = new THREE.CylinderGeometry(1, 1, 1, 7); geo.rotateZ(Math.PI / 2); const im = new THREE.InstancedMesh(geo, barkM, n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = R * (0.75 + r() * 0.45), y = (r() - 0.2) * R * 0.28 + (d - R * 0.7) * 0.4; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, -a + Math.PI / 2 + (r() - 0.5) * 1.1, (r() - 0.5) * 0.5)); const L = R * (0.5 + r() * 0.6); m4.compose(V(Math.cos(a) * d, y, Math.sin(a) * d), q, V(L, rad * (0.7 + r() * 0.6), rad * (0.7 + r() * 0.6))); im.setMatrixAt(i, m4); }
  im.castShadow = im.receiveShadow = true; g.add(im); const bowl = mk(new THREE.CylinderGeometry(R * 0.85, R * 0.6, R * 0.2, 24), new THREE.MeshStandardMaterial({ color: 0x8a7a50, roughness: 1, map: savTex }), g); bowl.position.y = -R * 0.02; return g; }
const N0 = R0.clone().add(V(0.2, 1.42, 0.1)); const nestS = nest(N0.x, N0.y, N0.z, 0.45, 110, 0.014, 4);
// Berg mit Gipfelplateau (Nest) und steiler Klippe nach Südosten
const PK = V(-170, 0, -430), PH = 175, PR = 230;
const mtn = (() => { const NR = 90, NA = 160; const pos = [], idx = []; const hf = (r, a) => { const cliff = clamp(Math.cos(a - 0.35) * 1.6 - 0.2); const k = r / PR; const P0 = 0.11, P1 = 0.18; if (k < P0) return PH * (1 - k * 0.15) + (fbm(Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.1, 3, 3) - 0.5) * 1.2;
    const gentle = Math.pow(1 - clamp((k - P0) / (1 - P0)), 1.5) * (1 - P0 * 0.15); const cp = k < P1 ? 1 - (k - P0) / (P1 - P0) * 0.55 : 0.45 * Math.pow(1 - clamp((k - P1) / (1 - P1)), 1.3);
    const n = fbm(Math.cos(a) * r * 0.02 + 5, Math.sin(a) * r * 0.02, 1, 5); return PH * lerp(gentle, cp, cliff) * (0.9 + 0.2 * n) + (n - 0.5) * 14 * clamp((k - P0) * 8); };
  for (let i = 0; i < NR; i++) { const r = Math.pow(i / (NR - 1), 1.3) * PR; for (let j = 0; j < NA; j++) { const a = j / NA * 6.283; pos.push(PK.x + Math.cos(a) * r, hf(r, a), PK.z + Math.sin(a) * r); } }
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA, c = a + NA, d = b + NA; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  paintN(g, (c, x, y, z, nx, ny) => { const n = fbm(x * 0.05, y * 0.05, z * 0.05, 4); c.set(0x8a8070).lerp(new THREE.Color(0x5e564e), clamp(n * 1.6 - 0.4)); if (ny < 0.6) c.lerp(new THREE.Color(0x6a6058), 0.4); if (y < 30) c.lerp(new THREE.Color(0x8a7a48), clamp((30 - y) / 30) * clamp(ny)); if (y > 120 && ny > 0.75 && y < PH - 3) c.lerp(new THREE.Color(0xf4f4f8), clamp((ny - 0.75) * 5) * clamp((y - 120) / 30)); });
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 2 })); m.receiveShadow = true; m.castShadow = true; garden.add(m); return m; })();
const TOP = V(PK.x, PH, PK.z); const DIRC = V(Math.cos(0.35), 0, Math.sin(0.35)); const NT = TOP.clone().addScaledVector(DIRC, -6); const nestT = nest(NT.x, NT.y + 2, NT.z, 15, 150, 1.0, 7);
const EDGE = TOP.clone().addScaledVector(DIRC, 33); // Klippenkante // Klippenkante
// Fernes Gebirge
{ const r = rng(12); const m = new THREE.MeshStandardMaterial({ color: 0x8a94a8, roughness: 1, flatShading: true }), sn = new THREE.MeshStandardMaterial({ color: 0xf0f2f6, roughness: 0.9, flatShading: true });
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * 0.2, d = 800 + r() * 150, h = 120 + r() * 160; const c = mk(new THREE.ConeGeometry(h * 1.1, h, 7), m, garden, false); c.position.set(Math.cos(a) * d, h / 2 - 5, Math.sin(a) * d); c.rotation.y = r() * 3; const cap = mk(new THREE.ConeGeometry(h * 0.28, h * 0.25, 7), sn, garden, false); cap.position.set(c.position.x, h - h * 0.125 - 5 + 0.5, c.position.z); cap.rotation.y = c.rotation.y; } }
// Wolken
const cloudM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x404448, flatShading: true });
function cloud(x, y, z, s, r) { const g = grp(garden, x, y, z); g.scale.setScalar(s); for (let i = 0; i < 7; i++) { const c = mk(new THREE.IcosahedronGeometry(1, 1), cloudM, g, false); c.position.set((r() - 0.5) * 3, r() * 0.6, (r() - 0.5) * 1.6); c.scale.setScalar(0.7 + r() * 0.7); c.scale.y *= 0.7; } return g; }
const CLOUDS = []; { const r = rng(13); for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = 190 + r() * 450; CLOUDS.push(cloud(PK.x + Math.cos(a) * d, 110 + r() * 70, PK.z + Math.sin(a) * d * 0.8, 8 + r() * 10, r)); } }
// Thermik-Säule
const TH = V(-60, 0, -160); const thermM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } },
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform float t; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 1.5); float w = 0.55 + 0.45 * sin(vUv.y * 40.0 - t * 4.0 + vUv.x * 6.283 * 2.0); float fade = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.75, vUv.y); gl_FragColor = vec4(vec3(1.0, 0.5, 0.15) * f * w * fade * k * 0.45, 1.0); }' });
const thermal = new THREE.Mesh(new THREE.CylinderGeometry(55, 30, 260, 48, 1, true), thermM); thermal.position.copy(TH).add(V(0, 130, 0)); garden.add(thermal);
// Staubwolken (Sprites)
function dust(c, k, R, seed, n = 40, h = 8) { if (k <= 0 || k >= 1) return; const r = rng(seed); const foc = H / 2 / Math.tan(camera.fov * Math.PI / 360);
  svg.push('<defs><radialGradient id="dg"><stop offset="0" stop-color="rgb(205,178,128)" stop-opacity="0.85"/><stop offset="0.6" stop-color="rgb(205,178,128)" stop-opacity="0.35"/><stop offset="1" stop-color="rgb(205,178,128)" stop-opacity="0"/></radialGradient></defs>');
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = R * (0.3 + 0.7 * r()) * (0.4 + 0.6 * easeOut(k)); const p = V(c.x + Math.cos(a) * d, c.y + h * (0.2 + r() * 0.8) * easeOut(k), c.z + Math.sin(a) * d); const dep = p.clone().applyMatrix4(camera.matrixWorldInverse).z; if (dep > -1) continue;
    const [x, y] = proj(p); const rr = R * (0.15 + 0.18 * r()) * (0.5 + k) * foc / -dep; svg.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(0)}" fill="url(#dg)" opacity="${(0.65 * (1 - k)).toFixed(2)}"/>`); } }
// Meer + Schiff (Sage), Neuseeland
const SEA = V(-1500, 0, 0); const seaTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a6a8a'; g.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(255,255,255,${0.1 + r() * 0.25})`; g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 4, x + 18, y); g.stroke(); } }, 40);
const sea = new THREE.Mesh(new THREE.CircleGeometry(700, 48), new THREE.MeshStandardMaterial({ map: seaTex, color: 0xffffff, roughness: 0.3, metalness: 0.1 })); sea.rotation.x = -Math.PI / 2; sea.position.copy(SEA).add(V(0, 0.3, 0)); garden.add(sea); sea.receiveShadow = true;
const ship = makeShip(); ship.root.position.copy(SEA); garden.add(ship.root);
const NZ = V(1500, 0, 0); const nzG = new THREE.Mesh(new THREE.CircleGeometry(420, 48), new THREE.MeshStandardMaterial({ color: 0x6a8a3a, map: savTex, roughness: 1 })); nzG.rotation.x = -Math.PI / 2; nzG.position.copy(NZ).add(V(0, 0.05, 0)); nzG.receiveShadow = true; garden.add(nzG);
{ const r = rng(44); const tm = new THREE.MeshStandardMaterial({ color: 0x2e4a22, roughness: 0.9, flatShading: true }), fm = new THREE.MeshStandardMaterial({ color: 0x4a7a2a, roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = 40 + r() * 300; const x = NZ.x + Math.cos(a) * d, z = NZ.z + Math.sin(a) * d; const h = 8 + r() * 10; const t = mk(new THREE.ConeGeometry(h * 0.3, h, 7), tm, garden); t.position.set(x, h / 2 + 1.5, z); const tr = mk(new THREE.CylinderGeometry(0.25, 0.35, 3, 6), barkM, garden); tr.position.set(x, 1.5, z); }
  for (let i = 0; i < 160; i++) { const a = r() * 6.283, d = 6 + r() * 60; const f = mk(new THREE.IcosahedronGeometry(1, 0), fm, garden); f.position.set(NZ.x + Math.cos(a) * d, 0.3, NZ.z + Math.sin(a) * d); f.scale.set(1 + r(), 0.5 + r() * 0.4, 1 + r()); } }
