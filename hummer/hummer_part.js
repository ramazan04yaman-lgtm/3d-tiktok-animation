// ---------- Hummer: Meeresgrund, Riff, Hummer mit Gelenken, Häutung, Fisch ----------
const E = { bank: new THREE.Group() }; const WY = 0, BED = -1.5; // Wasseroberfläche / Flussgrund
const UTIME = { value: 0 };
const riverG = new THREE.Group(); scene.add(riverG);
// Schlamm-Textur
const mudTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#cbb68a'; g.fillRect(0, 0, w, h); const r = rng(31);
  for (let k = 0; k < 2600; k++) { g.globalAlpha = 0.08 + r() * 0.12; g.fillStyle = ['#b8a274', '#dcc89c', '#a8925f', '#e6d6b0'][(r() * 4) | 0]; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 14, 2 + r() * 8, r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 0.18; g.strokeStyle = '#a08a5a'; g.lineWidth = 2; for (let y = 0; y < h; y += 22) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + 6 * Math.sin(x * 0.05 + y)); g.stroke(); } g.globalAlpha = 1; });
mudTex.wrapS = mudTex.wrapT = THREE.RepeatWrapping; mudTex.repeat.set(14, 14);
function causticMat(m, k = 1) { m.onBeforeCompile = sh => { sh.uniforms.uT = UTIME; sh.uniforms.uC = { value: k }; E.caus = E.caus || []; E.caus.push(sh.uniforms.uC);
  sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = 'uniform float uT, uC; varying vec3 vWP;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 p = vWP.xz * 2.2; float a = 0.5 + 0.5 * sin(p.x * 3.1 + sin(p.y * 2.3 + uT * 1.3) * 1.7 + uT * 0.9); float b = 0.5 + 0.5 * sin(p.y * 3.4 + sin(p.x * 2.7 - uT * 1.1) * 1.6 - uT * 0.7);
    float c = pow(a * b, 4.0) * 2.2 + pow(1.0 - abs(a - b), 14.0) * 0.6; diffuseColor.rgb += c * uC * vec3(0.75, 0.78, 0.5) * smoothstep(-2.5, -0.3, vWP.y); }`); }; m.customProgramCacheKey = () => 'caus' + k; return m; }
{ // Flussgrund mit leichten Wellen / Mulden
  const g = new THREE.PlaneGeometry(70, 70, 180, 180); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, BED + (fbm(x * 0.35, 0, z * 0.35, 4) - 0.5) * 0.55 + 0.03 * Math.sin(x * 4 + z * 1.3)); } g.computeVertexNormals();
  E.bed = new THREE.Mesh(g, causticMat(new THREE.MeshStandardMaterial({ map: mudTex, roughness: 0.95, bumpMap: mudTex, bumpScale: 1.2 }))); E.bed.receiveShadow = true; riverG.add(E.bed); }
const bedY = (x, z) => BED + (fbm(x * 0.35, 0, z * 0.35, 4) - 0.5) * 0.55 + 0.03 * Math.sin(x * 4 + z * 1.3);
// Wasseroberfläche
const waveTex = canvasTex(256, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 128 + 120 * (fbm(x / 22, y / 22, 3, 3) - 0.5) * 2; const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
waveTex.wrapS = waveTex.wrapT = THREE.RepeatWrapping; waveTex.repeat.set(30, 30);
E.surfM = new THREE.MeshStandardMaterial({ color: 0x5a5a32, roughness: 0.12, metalness: 0.2, bumpMap: waveTex, bumpScale: 1.5, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
E.surf = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), E.surfM); E.surf.rotation.x = -Math.PI / 2; E.surf.position.y = WY; scene.add(E.surf);
// Lichtstrahlen von oben
const shaftTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,250,210,0.9)'); gr.addColorStop(0.6, 'rgba(255,250,210,0.25)'); gr.addColorStop(1, 'rgba(255,250,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(0.5, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = s; g.fillRect(0, 0, w, h); });
E.shafts = []; { const r = rng(9); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.35 + r() * 0.5, 3.2), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.geometry.translate(0, -1.6, 0); m.userData.p = V((r() - 0.5) * 7, WY, (r() - 0.5) * 6 - 1); m.userData.ph = r() * 6; scene.add(m); E.shafts.push(m); } }
function shaftsUpdate(T, k = 1) { E.shafts.forEach(m => { m.visible = false; m.position.copy(m.userData.p); m.lookAt(camera.position.x, m.position.y, camera.position.z); m.rotateZ(0.25); m.material.opacity = 0.1 * k * (0.7 + 0.3 * Math.sin(T * 0.9 + m.userData.ph)); }); }
// Schwebeteilchen
{ const n = 2600, r = rng(17), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (r() - 0.5) * 9; a[i * 3 + 1] = BED + r() * 1.6; a[i * 3 + 2] = (r() - 0.5) * 9 - 0.5; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  E.motes = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xe8f6f4, size: 0.018, map: dotTex, transparent: true, opacity: 0.7, depthWrite: false })); scene.add(E.motes); }
// Wasserpflanzen, Steine, Laub
E.plantBase = [];
{ const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.006, 0, 0, 0.006, 0, 0, -0.004, 0.14, 0.015, 0.004, 0.14, 0.015, 0, 0.3, 0.05], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 2200, r = rng(5); const im = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  for (let i = 0; i < N; i++) { let x, z; do { x = (r() - 0.5) * 12; z = (r() - 0.5) * 12 - 1; } while (Math.hypot(x, z + 0.3) < 1.0 && r() < 0.85); const cl = Math.floor(r() * 30); const ox = Math.cos(cl) * 4.5, oz = Math.sin(cl * 1.7) * 3.5;
    if (r() < 0.6) { x = ox + (r() - 0.5) * 1.2; z = oz + (r() - 0.5) * 1.2; } q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * 6.3, (r() - 0.5) * 0.6)); const s = 0.5 + r() * 0.9;
    m4.compose(V(x, bedY(x, z) - 0.02, z), q, V(s, s * (0.8 + r()), s)); im.setMatrixAt(i, m4); E.plantBase.push(m4.clone()); col.setHSL(0.28 + r() * 0.1, 0.5, 0.22 + r() * 0.14); im.setColorAt(i, col); } riverG.add(im); E.plants = im;
  const stoneM = new THREE.MeshStandardMaterial({ color: 0x6a6650, roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.6 }); E.stones = [];
  const st = [[0.55, -0.55, 0.16], [-0.9, -0.9, 0.22], [1.6, 0.6, 0.3], [-2.0, -0.6, 0.35], [0.2, -1.8, 0.25], [-1.3, 1.0, 0.18], [2.4, -1.6, 0.4], [-0.3, 0.9, 0.12]];
  st.forEach(([x, z, s]) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 2), stoneM); m.scale.set(s * 1.3, s * 0.7, s); m.position.set(x, bedY(x, z) + s * 0.25, z); m.rotation.y = x * 3; m.castShadow = m.receiveShadow = true; riverG.add(m); E.stones.push(m); });
  const leaf = new THREE.CircleGeometry(0.03, 7); leaf.scale(1, 0.5, 1); leaf.rotateX(-Math.PI / 2); const NL = 700; const lm = new THREE.InstancedMesh(leaf, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: THREE.DoubleSide }), NL);
  for (let i = 0; i < NL; i++) { const x = (r() - 0.5) * 10, z = (r() - 0.5) * 10 - 1; m4.compose(V(x, bedY(x, z) + 0.012, z), q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.4, r() * 6.3, 0)), V(1, 1, 1).multiplyScalar(0.7 + r())); lm.setMatrixAt(i, m4); col.setHSL(0.07 + r() * 0.04, 0.5, 0.18 + r() * 0.12); lm.setColorAt(i, col); } riverG.add(lm); }

// ---------- Fische ----------
const fishBodyG = (() => { const g = new THREE.SphereGeometry(1, 14, 10); g.scale(0.07, 0.2, 0.45); return g; })();
const fishTailG = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.36, 0, 0.17, -0.62, 0, -0.17, -0.62], 3)); g.computeVertexNormals(); return g; })();
const fishM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.45 }), fishTM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, side: THREE.DoubleSide });
const NF = 260; E.fb = new THREE.InstancedMesh(fishBodyG, fishM, NF); E.ft = new THREE.InstancedMesh(fishTailG, fishTM, NF); E.fb.frustumCulled = E.ft.frustumCulled = false; scene.add(E.fb, E.ft);
{ const r = rng(3), c = new THREE.Color(); for (let i = 0; i < NF; i++) { c.setHSL(0.55 + r() * 0.08, 0.25, 0.62 + r() * 0.15); E.fb.setColorAt(i, c); c.setHSL(0.0, 0.7, 0.45 + r() * 0.1); E.ft.setColorAt(i, c); } }
// list: [{p, yaw, pitch, s, roll, tail}] – maximal NF
function fishSet(list) { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Z = new THREE.Matrix4().makeScale(0, 0, 0), e = new THREE.Euler(), mt = new THREE.Matrix4(), tw = new THREE.Matrix4();
  for (let i = 0; i < NF; i++) { const f = list[i]; if (!f) { E.fb.setMatrixAt(i, Z); E.ft.setMatrixAt(i, Z); continue; } e.set(-(f.pitch || 0), f.yaw || 0, f.roll || 0, 'YXZ'); q.setFromEuler(e); const s = f.s || 0.12;
    m4.compose(f.p, q, V(s, s, s)); E.fb.setMatrixAt(i, m4); tw.makeTranslation(0, 0, -0.36).multiply(new THREE.Matrix4().makeRotationY(Math.sin(f.tail || 0) * 0.5)).multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.36)); mt.multiplyMatrices(m4, tw); E.ft.setMatrixAt(i, mt); }
  E.fb.instanceMatrix.needsUpdate = E.ft.instanceMatrix.needsUpdate = true; E.fb.visible = E.ft.visible = list.length > 0; }
function makeFish(body, tail, s) { const g = new THREE.Group(); const b = new THREE.Mesh(fishBodyG, new THREE.MeshStandardMaterial({ color: body, roughness: 0.35, metalness: 0.3 })); const t = new THREE.Mesh(fishTailG, new THREE.MeshStandardMaterial({ color: tail, roughness: 0.5, side: THREE.DoubleSide }));
  const dor = new THREE.Mesh(fishTailG, t.material); dor.rotation.x = -Math.PI / 2 - 0.3; dor.scale.setScalar(0.55); dor.position.set(0, 0.25, 0.1);
  const eyeM = new THREE.MeshBasicMaterial({ color: 0x080808 }); for (const sg of [-1, 1]) { const ey = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), eyeM); ey.position.set(sg * 0.05, 0.05, 0.3); g.add(ey); }
  g.add(b, t, dor); g.scale.setScalar(s); scene.add(g); g.userData.tail = t; b.castShadow = true; return g; }
function poseFish(f, { pos, yaw = 0, pitch = 0, roll = 0, tail = 0, vis = true }) { f.visible = vis; if (!vis) return; f.position.copy(pos); f.rotation.set(-pitch, yaw, roll, 'YXZ'); f.userData.tail.rotation.y = Math.sin(tail) * 0.45; }
const prey = makeFish(0xb8b4a0, 0xc06a3a, 0.32), pred = makeFish(0x8a8a70, 0xa03a30, 0.45);

// ---------- Blasen, Eier, Schaumnest ----------
const bubM = new THREE.MeshPhysicalMaterial({ color: 0xf4f6ec, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.55, clearcoat: 1, emissive: 0x404438 });
const NB = 520; E.bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), bubM, NB); E.bub.frustumCulled = false; scene.add(E.bub);
function bubSet(list) { const m4 = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0), q = new THREE.Quaternion(); for (let i = 0; i < NB; i++) { const b = list[i]; if (!b) { E.bub.setMatrixAt(i, Z); continue; } m4.compose(b.p, q, V(b.r, b.r, b.r)); E.bub.setMatrixAt(i, m4); } E.bub.instanceMatrix.needsUpdate = true; E.bub.visible = list.length > 0; }
const NE = 90; E.eggs = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), new THREE.MeshPhysicalMaterial({ color: 0xf0a43a, roughness: 0.2, clearcoat: 1, emissive: 0x3a1800, transparent: true, opacity: 0.92 }), NE); E.eggs.frustumCulled = false; scene.add(E.eggs);
E.eggBase = []; { const r = rng(61); for (let i = 0; i < NE; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.16; E.eggBase.push(V(Math.cos(a) * d, (r() - 0.5) * 0.05, Math.sin(a) * d * 0.8)); } }
function eggsSet(center, k = 1, eaten = 0) { const m4 = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0), q = new THREE.Quaternion(); E.eggs.visible = k > 0;
  for (let i = 0; i < NE; i++) { if (i < eaten * NE) { E.eggs.setMatrixAt(i, Z); continue; } const s = 0.011 * back(clamp(k * 1.5 - i / NE * 0.5)); m4.compose(center.clone().add(E.eggBase[i]), q, V(s, s, s)); E.eggs.setMatrixAt(i, m4); } E.eggs.instanceMatrix.needsUpdate = true; }
// Schaumnest: Blasen direkt unter der Oberfläche
E.foamBase = []; { const r = rng(88); for (let i = 0; i < 480; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.6) * 0.42; const rr = 0.008 + r() * 0.022; E.foamBase.push({ p: V(Math.cos(a) * d, -rr - r() * 0.07 * (1 - d / 0.45), Math.sin(a) * d * 0.85), r: rr, t: r() }); } }

// ---------- Blitz-Licht ----------
E.zap = new THREE.PointLight(0xbfe8ff, 0, 4, 1.5); scene.add(E.zap);

// ---------- Stimmung ----------
function underwater(murk = 1) { scene.background = new THREE.Color(0x2a6a7c); scene.fog.color.set(0x2a6a7c); scene.fog.near = 0.1; scene.fog.far = lerp(7.5, 2.0, clamp(murk - 1)); if (murk < 1) scene.fog.far = 7.5;
  hemi.color.set(0xd2f0f4); hemi.groundColor.set(0x3a5a50); hemi.intensity = 1.7; sun.color.set(0xfff0c0); sun.intensity = 2.0; sun.position.set(-2, 12, 3); sun.target.position.set(0, BED, 0);
  E.surfM.color.set(0xc8f0f4); E.surfM.emissive.set(0x4a9aa8); E.surfM.opacity = 0.92; E.surfM.side = THREE.BackSide; riverG.visible = true; E.bank.visible = false; sky.visible = false; E.motes.visible = true; (E.caus || []).forEach(u => u.value = 1); }
function above() { scene.background = null; sky.visible = true; skyU.top.value.set(0x8ab0cf); skyU.hor.value.set(0xeae4cc); scene.fog.color.set(0xd6d8c4); scene.fog.near = 12; scene.fog.far = 70;
  hemi.color.set(0xf3ede2); hemi.groundColor.set(0x4a5a2c); hemi.intensity = 1.5; sun.color.set(0xffdcaa); sun.intensity = 3.0; sun.position.set(-14, 14, 12); sun.target.position.set(0, 0, 0);
  E.surfM.color.set(0x6e6c42); E.surfM.emissive.set(0x1a1a0c); E.surfM.opacity = 0.9; E.surfM.side = THREE.FrontSide; riverG.visible = true; E.bank.visible = true; E.motes.visible = false; shaftsUpdate(0, 0); }
function plantHide() { const c = camera.position, Z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < E.plantBase.length; i++) { const e = E.plantBase[i].elements; const dx = e[12] - c.x, dz = e[14] - c.z; E.plants.setMatrixAt(i, dx * dx + dz * dz < 0.9 ? Z : E.plantBase[i]); } E.plants.instanceMatrix.needsUpdate = true; }
// ---------- Riff mit Spalte ----------
const G = {}; G.REEF = V(-1.4, 0, -1.6); const rockM = new THREE.MeshStandardMaterial({ color: 0x7a7468, roughness: 0.9, bumpMap: scaleTex, bumpScale: 2 });
{ const r = rng(71); const rock = (x, z, sx, sy, sz, seed) => { const g = new THREE.DodecahedronGeometry(1, 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + 0.18 * (fbm(v.x * 2 + seed, v.y * 2, v.z * 2, 2) - 0.5)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
    const m = new THREE.Mesh(g, rockM); m.scale.set(sx, sy, sz); m.position.set(x, bedY(x, z) + sy * 0.45, z); m.castShadow = m.receiveShadow = true; riverG.add(m); return m; };
  const R = G.REEF; G.rockA = rock(R.x - 0.6, R.z, 0.55, 0.6, 0.7, 1); G.rockB = rock(R.x + 0.6, R.z, 0.55, 0.55, 0.7, 2); // Spalte bei x = R.x
  for (let i = 0; i < 9; i++) rock(R.x + (r() - 0.5) * 4, R.z - 1.2 - r() * 1.5, 0.3 + r() * 0.5, 0.3 + r() * 0.5, 0.3 + r() * 0.5, i + 5);
  // Korallen / Schwämme
  const cm = [0xe8704a, 0xd84a7a, 0xf2b84a, 0x9a5ad8].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
  for (let i = 0; i < 30; i++) { const x = R.x + (r() - 0.5) * 5, z = R.z - 0.5 - r() * 2.5; const g = new THREE.Group(); g.position.set(x, bedY(x, z), z); const m = cm[(r() * 4) | 0];
    for (let k = 0; k < 5; k++) { const h = 0.1 + r() * 0.25; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, h, 7), m); c.position.set((r() - 0.5) * 0.12, h / 2, (r() - 0.5) * 0.12); c.rotation.set((r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6); g.add(c); const t = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), m); t.position.copy(c.position).add(V(0, h / 2, 0)); g.add(t); } riverG.add(g); } }
// ---------- Hummer ----------
const HL = {}; const shellTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rng(31); for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? '#5a5a5a' : '#a8a8a8'; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); g.fill(); } });
shellTex.wrapS = shellTex.wrapT = THREE.RepeatWrapping; shellTex.repeat.set(3, 3);
function lobMats(soft) { const base = soft ? 0xe89a7a : 0x7a2416, spot = soft ? 0xd8826a : 0x4a1410; return { shell: new THREE.MeshPhysicalMaterial({ color: base, roughness: soft ? 0.25 : 0.42, clearcoat: soft ? 1 : 0.6, clearcoatRoughness: 0.25, bumpMap: shellTex, bumpScale: soft ? 0.3 : 1.2, transparent: true, opacity: 1 }),
  dark: new THREE.MeshStandardMaterial({ color: spot, roughness: 0.4 }), leg: new THREE.MeshPhysicalMaterial({ color: soft ? 0xf0b090 : 0xa8382a, roughness: 0.35, clearcoat: 0.5, transparent: true, opacity: 1 }), eye: new THREE.MeshPhysicalMaterial({ color: 0x0a0a0a, roughness: 0.05, clearcoat: 1 }), meat: new THREE.MeshStandardMaterial({ color: 0xf4ece4, roughness: 0.6 }) }; }
const seg = (r0, r1, len, m, rs = 8) => { const g = new THREE.CylinderGeometry(r1, r0, len, rs); g.translate(0, len / 2, 0); const s = new THREE.Mesh(g, m); s.castShadow = true; return s; };
const ell = (rx, ry, rz, m, ws = 18) => { const s = new THREE.Mesh(new THREE.SphereGeometry(1, ws, Math.round(ws * 0.7)), m); s.scale.set(rx, ry, rz); s.castShadow = true; return s; };
function makeClaw(L, mats, sg, crusher) { // L: Gruppe am Ende des Arms; Schere entlang +z
  const c = new THREE.Group(); L.add(c); const w = crusher ? 0.034 : 0.026, len = crusher ? 0.1 : 0.115;
  const palm = ell(w, w * 0.62, len * 0.55, mats.shell); palm.position.z = len * 0.45; c.add(palm); c.palm = palm;
  const fix = new THREE.Mesh(new THREE.ConeGeometry(w * 0.45, len * 0.75, 10), mats.shell); fix.rotation.x = Math.PI / 2; fix.position.set(-sg * w * 0.35, -w * 0.05, len * 1.25); fix.scale.set(1, 0.55, 1); fix.castShadow = true; c.add(fix);
  c.dact = new THREE.Group(); c.dact.position.set(sg * w * 0.4, w * 0.1, len * 0.9); c.add(c.dact); const dc = new THREE.Mesh(new THREE.ConeGeometry(w * 0.4, len * 0.78, 10), mats.shell); dc.rotation.x = Math.PI / 2; dc.position.z = len * 0.36; dc.scale.set(1, 0.55, 1); dc.castShadow = true; c.dact.add(dc);
  for (let k = 0; k < 6; k++) { const t = ell(0.004, 0.004, 0.004, mats.dark, 6); t.position.set(-sg * w * 0.2, -w * 0.25, len * (1.0 + k * 0.07)); c.add(t); } // Zähnchen
  for (let k = 0; k < 14; k++) { const t = ell(0.003, 0.003, 0.003, mats.dark, 5); const a = k * 2.3; t.position.set(Math.cos(a) * w * 0.95, Math.sin(a) * w * 0.55, len * (0.15 + (k % 7) * 0.1)); c.add(t); }
  c.meat = ell(w * 0.75, w * 0.45, len * 0.45, mats.meat); c.meat.position.z = len * 0.45; c.meat.visible = false; c.add(c.meat); return c; }
function makeLobster(soft = false) { const o = { root: new THREE.Group(), mats: lobMats(soft) }; scene.add(o.root); const m = o.mats;
  o.body = new THREE.Group(); o.body.position.y = 0.07; o.root.add(o.body);
  // Kopfbrust-Panzer
  o.cara = new THREE.Group(); o.body.add(o.cara); { const g = new THREE.SphereGeometry(1, 32, 20); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = (z + 1) / 2; p.setXYZ(i, x * (1 - 0.35 * t * t), y * (y > 0 ? 1 : 0.7) * (1 - 0.25 * t), z); } g.computeVertexNormals();
    const c = new THREE.Mesh(g, m.shell); c.scale.set(0.045, 0.042, 0.1); c.position.set(0, 0.008, 0.075); c.castShadow = true; o.cara.add(c); o.caraMesh = c; }
  const groove = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 30, Math.PI), m.dark); groove.scale.set(0.043, 0.04, 0.04); groove.position.set(0, 0.008, 0.1); o.cara.add(groove);
  const ros = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.05, 6), m.shell); ros.rotation.x = Math.PI / 2; ros.position.set(0, 0.025, 0.19); o.cara.add(ros);
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.003, 0.012, 5), m.dark); sp.position.set(s * 0.012, 0.03, 0.15 - k * 0.012); sp.rotation.x = 0.6; o.cara.add(sp); }
  // Augen
  o.eyes = [-1, 1].map(s => { const st = new THREE.Group(); st.position.set(s * 0.012, 0.028, 0.168); o.cara.add(st); const stalk = seg(0.005, 0.004, 0.016, m.leg, 6); stalk.rotation.set(0.9, 0, -s * 0.5); st.add(stalk); const e = ell(0.0075, 0.0075, 0.0075, m.eye, 10); e.position.set(s * 0.007, 0.01, 0.013); st.add(e); return st; });
  // Fühler (lang) + Antennulae
  o.ant = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.018, 0.012, 0.175); o.cara.add(g); const curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(s * 0.04, 0.03, 0.08), V(s * 0.1, 0.02, 0.2), V(s * 0.16, -0.02, 0.34), V(s * 0.2, -0.05, 0.44)]);
    const tb = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.0035, 6), m.leg); g.add(tb); const base = seg(0.007, 0.005, 0.03, m.shell, 6); base.rotation.x = Math.PI / 2 - 0.2; g.add(base); return g; });
  o.antl = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.006, 0.02, 0.18); o.cara.add(g); for (const d of [-1, 1]) { const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(s * 0.01 + d * 0.004, 0.02, 0.03), V(s * 0.02 + d * 0.01, 0.035, 0.07)]), 12, 0.0018, 5), m.leg); g.add(tb); } return g; });
  // Mundwerkzeuge
  o.mouth = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.008, -0.022, 0.16); o.cara.add(g); const a = seg(0.004, 0.002, 0.03, m.leg, 5); a.rotation.x = 2.3; g.add(a); return g; });
  // Hinterleib: 6 Segmente + Schwanzfächer
  o.tail = []; let parent = o.body; let z = 0.0; for (let k = 0; k < 6; k++) { const g = new THREE.Group(); g.position.set(0, k === 0 ? 0.006 : -0.001, k === 0 ? 0.004 : -0.03); parent.add(g); const w = 0.046 - k * 0.003, h = 0.026 - k * 0.0015;
    const s = ell(w, h, 0.03, m.shell, 22); s.position.set(0, 0.002, -0.016); s.scale.y = h * (1 - 0.0); g.add(s); const top = ell(w * 0.92, h * 0.35, 0.027, m.dark, 16); top.position.set(0, h * 0.72, -0.012); g.add(top); for (const sd of [-1, 1]) { const pl = ell(0.012, 0.016, 0.017, m.shell, 10); pl.position.set(sd * (w - 0.004), -0.01, -0.017); pl.rotation.z = sd * 0.3; g.add(pl);
      const sw = seg(0.003, 0.002, 0.022, m.leg, 5); sw.position.set(sd * 0.015, -0.02, -0.015); sw.rotation.set(2.6, 0, sd * 0.3); g.add(sw); g.userData['sw' + sd] = sw; }
    
    o.tail.push(g); parent = g; }
  o.fan = new THREE.Group(); o.fan.position.set(0, 0.0, -0.035); parent.add(o.fan); o.fanP = []; for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.38; const f = new THREE.Group(); f.rotation.y = a; o.fan.add(f); const fl = ell(0.016, 0.004, 0.032, m.shell, 12); fl.position.z = -0.03; f.add(fl); const rim = ell(0.016, 0.0035, 0.008, m.dark, 8); rim.position.z = -0.058; f.add(rim); o.fanP.push(f); }
  // Laufbeine: 4 Paare, je 3 Glieder
  o.legs = []; for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const cx = new THREE.Group(); cx.position.set(s * 0.034, -0.022, 0.125 - k * 0.026); o.body.add(cx);
    const f = new THREE.Group(); cx.add(f); const s1 = seg(0.0055, 0.0045, 0.055, m.leg, 6); f.add(s1); const kn = new THREE.Group(); kn.position.y = 0.055; f.add(kn); const kj = ell(0.005, 0.005, 0.005, m.dark, 6); kn.add(kj);
    const s2 = seg(0.0045, 0.0035, 0.06, m.leg, 6); kn.add(s2); const an = new THREE.Group(); an.position.y = 0.06; kn.add(an); const s3 = seg(0.0033, 0.0012, 0.028, m.dark, 5); an.add(s3); o.legs.push({ cx, f, kn, an, s, k, ph: ((k % 2) ^ (s > 0 ? 1 : 0)) ? Math.PI : 0 }); }
  // Scheren-Arme: Merus, Carpus, Schere
  o.claws = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 0.032, -0.012, 0.145); o.body.add(sh); const me = seg(0.011, 0.009, 0.07, m.shell, 8); me.rotation.x = Math.PI / 2; sh.add(me);
    const el = new THREE.Group(); el.position.z = 0.07; sh.add(el); const kj = ell(0.011, 0.01, 0.012, m.shell, 8); el.add(kj); const ca = seg(0.01, 0.012, 0.04, m.shell, 8); ca.rotation.x = Math.PI / 2; el.add(ca);
    const wr = new THREE.Group(); wr.position.z = 0.04; el.add(wr); const claw = makeClaw(wr, m, s, s < 0); return { sh, el, wr, claw, s }; });
  o.root.traverse(x => { if (x.isMesh) x.frustumCulled = false; }); return o; }
// pose: walk (Phase), wk, curl (Schwanz unter den Bauch), clawOpen [l, r], reach, clawScale [l, r], lid (Panzer auf), soft, meat (Röntgen), T
function poseLob(o, { pos = V(0, 0, 0), yaw = 0, pitch = 0, s = 1, walk = 0, wk = 0, curl = 0, open = [0.2, 0.2], reach = 0, cs = [1, 1], T = 0, vis = true, xray = 0, meat = 1, fan = 0, lift = 0, legsUp = 0, antY = 0, swell = 1, opacity = 1 } = {}) { o.root.visible = vis; if (!vis) return;
  o.root.position.copy(pos); o.root.rotation.set(pitch, yaw, 0, 'YXZ'); o.root.scale.setScalar(s); o.body.position.y = 0.07 + lift + Math.abs(Math.sin(walk * 2)) * 0.002 * wk; o.body.scale.set(swell, swell, swell);
  [o.mats.shell, o.mats.leg, o.mats.dark].forEach(mt => { mt.transparent = true; mt.opacity = opacity * (xray ? 0.35 : 1); mt.depthWrite = opacity > 0.95 && !xray; });
  // Fühler + Augen + Mund (ständig lebendig)
  o.ant.forEach((a, k) => a.rotation.set(0.15 * Math.sin(T * 1.3 + k * 2) + antY * 0.4, 0.25 * Math.sin(T * 0.9 + k) , 0)); o.antl.forEach((a, k) => a.rotation.set(0.3 * Math.sin(T * 7 + k), 0, 0));
  o.eyes.forEach((e, k) => e.rotation.set(0.1 * Math.sin(T * 0.7 + k), 0.2 * Math.sin(T * 0.5 + k * 3), 0)); o.mouth.forEach((mm, k) => mm.rotation.set(0.35 * Math.sin(T * 9 + k * 1.5), 0, 0));
  // Schwanz
  o.tail.forEach((g, k) => { g.rotation.x = -curl * (k === 0 ? 0.25 : 0.42) + 0.03 * Math.sin(T * 1.1 - k * 0.6) * (1 - curl) + (k === 0 ? 0.05 : 0); ['sw-1', 'sw1'].forEach(n => g.userData[n].rotation.x = 2.6 + 0.35 * Math.sin(T * 6 - k * 0.9)); });
  o.fanP.forEach((f, k) => f.rotation.y = (k - 2) * (0.38 + fan * 0.12));
  // Laufbeine: Wellengang, Fuß am Boden
  o.legs.forEach(l => { const ph = walk + l.ph + l.k * 0.5; const sw = Math.sin(ph), up = Math.max(0, Math.cos(ph)); const sg = l.s;
    l.cx.rotation.set(0, sg * (0.25 - l.k * 0.25) + sw * 0.32 * wk, 0); l.f.rotation.set(0, 0, -sg * (1.05 - up * 0.35 * wk - legsUp * 0.6)); l.kn.rotation.set(0, 0, -sg * (-2.3 + up * 0.25 * wk + legsUp * 0.8)); l.an.rotation.set(0, 0, -sg * (-0.35)); });
  // Scheren
  o.claws.forEach((c, k) => { const sg = c.s; const sc = cs[k]; c.sh.visible = sc > 0.01; c.sh.scale.setScalar(Math.max(0.01, sc)); c.sh.rotation.set(-0.25 + reach * 0.2 + Math.sin(T * 0.8 + k) * 0.03, sg * (0.55 - reach * 0.35), 0); c.el.rotation.set(0.15, -sg * (1.25 - reach * 0.9), 0); c.wr.rotation.set(-0.1, sg * 0.25, 0);
    c.claw.dact.rotation.y = -sg * 0.55 * (open[k] ?? 0); c.claw.meat.visible = !!xray; c.claw.meat.scale.set(c.claw.palm.scale.x * 0.75 * meat, c.claw.palm.scale.y * 0.7 * meat, c.claw.palm.scale.z * 0.8 * meat); }); }
const lob = makeLobster(false), soft = makeLobster(true), shed = makeLobster(false), big = makeLobster(false);
shed.mats.shell.color.set(0x8a4a38); shed.mats.leg.color.set(0x9a5a48);
const LP = () => V(0, bedY(0, 0), 0); const headW = o => { o.root.updateMatrixWorld(true); return o.cara.localToWorld(V(0, 0.03, 0.17)); }; const clawW = (o, k) => { o.root.updateMatrixWorld(true); return o.claws[k].claw.localToWorld(V(0, 0, 0.06)); };
// loses Scherenteil (abgeworfen)
HL.loose = new THREE.Group(); scene.add(HL.loose); { const g = new THREE.Group(); HL.loose.add(g); makeClaw(g, lob.mats, -1, true); }
// großer Fisch (Raubfisch)
function makeBigFish() { const f = new THREE.Group(); scene.add(f); const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector2(Math.max(0.002, 0.13 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.9)), (t - 0.5) * 0.9)); }
  const g = new THREE.LatheGeometry(pts, 28); g.rotateX(Math.PI / 2); g.scale(0.7, 1, 1); const p = g.attributes.position; const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); const col = new THREE.Color(0x3a4a2a).lerp(new THREE.Color(0xd8d4b0), clamp(0.5 - y * 6)); if (Math.sin(z * 40) > 0.6 && y > 0) col.multiplyScalar(0.8); c.set([col.r, col.g, col.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
  const b = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.35, clearcoat: 0.6, bumpMap: scaleTex, bumpScale: 0.6 })); b.castShadow = true; f.add(b); const fm = new THREE.MeshStandardMaterial({ color: 0x5a6a3a, roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const fin = (w, h, x, y, z, ry, rz) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(w * 0.4, h * 1.1, w, h * 0.2); sh.lineTo(w, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), fm); m.position.set(x, y, z); m.rotation.set(0, ry, rz); f.add(m); return m; };
  fin(0.3, 0.1, 0, 0.085, 0.12, Math.PI / 2, 0); fin(0.14, 0.06, 0, -0.08, -0.12, Math.PI / 2, Math.PI); f.userData.t = new THREE.Group(); f.userData.t.position.z = -0.45; f.add(f.userData.t); for (const s of [-1, 1]) { const t = fin(0.2, 0.14, 0, 0, 0, Math.PI / 2, s * 0.5 + (s < 0 ? Math.PI : 0)); f.remove(t); t.position.set(0, 0, 0); t.rotation.set(0, -Math.PI / 2, s > 0 ? 0.35 : Math.PI - 0.35); f.userData.t.add(t); }
  for (const s of [-1, 1]) { const pf = fin(0.08, 0.05, s * 0.08, -0.03, 0.2, s * 0.4 + Math.PI / 2, -s * 0.6); const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshPhysicalMaterial({ color: 0xd8c040, clearcoat: 1, roughness: 0.1 })); e.position.set(s * 0.065, 0.035, 0.33); f.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0x050505 })); pu.position.set(s * 0.08, 0.037, 0.34); f.add(pu); }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 16), new THREE.MeshStandardMaterial({ color: 0x8a6a5a })); mouth.position.set(0, -0.01, 0.445); f.add(mouth); f.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return f; }
const bigFish = makeBigFish(); const poseBig = (f, { pos, yaw = 0, tail = 0, vis = true }) => { f.visible = vis; if (!vis) return; f.position.copy(pos); f.rotation.set(0, yaw, 0); f.scale.setScalar(1.3); f.userData.t.rotation.y = Math.sin(tail) * 0.4; };
function hideAll() { [lob, soft, shed, big].forEach(o => poseLob(o, { vis: false })); HL.loose.visible = false; poseBig(bigFish, { pos: V(0, 0, 0), vis: false }); poseFish(prey, { pos: V(0, 0, 0), vis: false }); poseFish(pred, { pos: V(0, 0, 0), vis: false }); rex.root.visible = false; }
