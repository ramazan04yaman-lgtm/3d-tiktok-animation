const eyeM = new THREE.MeshPhysicalMaterial({ color: 0x8a4a10, roughness: 0.05, clearcoat: 1, emissive: 0x2a1000 }), pupilM = new THREE.MeshBasicMaterial({ color: 0x050403 }), glintM = new THREE.MeshBasicMaterial({ color: 0xffffff });
const padG = new THREE.SphereGeometry(1, 12, 8);
// ---------- Elefant ----------
const ELB = [[-1.8, 2.1, 0.001, 0.001, 0.001], [-1.72, 2.15, 0.5, 0.6, 0.7], [-1.35, 2.2, 0.88, 0.85, 1.05], [-0.6, 2.25, 1.02, 0.9, 1.2], [0.2, 2.3, 1.05, 0.95, 1.2], [0.9, 2.4, 1.0, 1.0, 1.15], [1.35, 2.48, 0.85, 0.92, 1.0], [1.65, 2.55, 0.55, 0.65, 0.7], [1.85, 2.6, 0.001, 0.001, 0.001]];
const EHD = [[-0.5, 0, 0.001, 0.001, 0.001], [-0.42, 0, 0.45, 0.5, 0.5], [-0.15, 0.05, 0.55, 0.65, 0.55], [0.15, 0.05, 0.5, 0.6, 0.5], [0.4, -0.08, 0.38, 0.45, 0.42], [0.55, -0.25, 0.26, 0.26, 0.3], [0.6, -0.35, 0.001, 0.001, 0.001]];
const elSkinM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 4 });
const ivoryM = new THREE.MeshStandardMaterial({ color: 0xf0e6cc, roughness: 0.4 }), nailM = new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: 0.6 });
const elCol = (c, x, y, z, ny) => { const n = fbm(x * 1.5 + 3, y * 1.5, z * 1.5, 3); c.set(0x8c8278).lerp(new THREE.Color(0x6e665e), clamp(n * 1.2 - 0.2)).lerp(new THREE.Color(0x9a7a5c), clamp(-ny * 0.8 + 0.1) * 0.6); };
const EGEO = (() => { const body = paintN(loftUV(ELB, 40, 30), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny)); const head = paintN(loftUV(EHD, 26, 24), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny));
  const legU = paintN(sweep([V(0, 0.15, 0), V(0, -0.4, 0), V(0, -0.9, 0)], u => [lerp(0.5, 0.36, u), lerp(0.55, 0.38, u)], 10, 16, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny));
  const legL = paintN(sweep([V(0, 0.05, 0), V(0, -0.45, 0), V(0, -0.82, 0), V(0, -0.88, 0)], u => [lerp(0.36, 0.4, u), lerp(0.38, 0.41, u)], 10, 16, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x, y - 0.9, z, ny));
  const ear = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.3); s.bezierCurveTo(0.6, 0.7, 1.3, 0.5, 1.25, -0.1); s.bezierCurveTo(1.2, -0.7, 0.6, -1.15, 0.2, -1.2); s.bezierCurveTo(0.05, -0.8, 0.05, -0.3, 0, 0.3); const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 2, curveSegments: 18 }); g.translate(0, 0, -0.03); return paintN(g, (c, x, y, z, nx, ny) => elCol(c, x, y, z, 0.2)); })();
  return { body, head, legU, legL, ear }; })();
function makeEle(sc = 1) { const o = { root: new THREE.Group(), legs: [] }; scene.add(o.root); o.s0 = sc;
  mk(EGEO.body, elSkinM, o.root);
  o.head = grp(o.root, 0, 2.6, 1.85); o.head.scale.setScalar(1.25); mk(EGEO.head, elSkinM, o.head);
  o.trunk = []; let par = grp(o.head, 0, -0.32, 0.5); o.trunk0 = par; const n = 10;
  for (let i = 0; i < n; i++) { const r0 = lerp(0.26, 0.08, i / n), r1 = lerp(0.26, 0.08, (i + 1) / n); const seg = mk(paintN(sweep([V(0, 0.02, 0), V(0, -0.11, 0), V(0, -0.24, 0)], u => [lerp(r0, r1, u), lerp(r0, r1, u) * 0.95], 6, 14, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x + i, y, z, 0)), elSkinM, par); o.trunk.push(par); par = grp(par, 0, -0.22, 0); }
  o.trunkTip = par;
  for (const sx of [-1, 1]) { const tk = mk(sweep([V(0, 0, 0), V(0, -0.35, 0.15), V(0, -0.55, 0.45), V(sx * -0.05, -0.5, 0.8)], u => [0.085 * (1 - u * 0.75), 0.085 * (1 - u * 0.75)], 16, 10, V(1, 0, 0)), ivoryM, o.head); tk.position.set(sx * 0.28, -0.3, 0.32);
    const ea = grp(o.head, sx * 0.5, 0.15, -0.1); const em = mk(EGEO.ear, elSkinM, ea); em.rotation.y = Math.PI / 2; (o.ears = o.ears || []).push(ea);
    const e = mk(new THREE.SphereGeometry(0.05, 10, 8), pupilM, o.head, false); e.position.set(sx * 0.44, 0.08, 0.18); }
  for (const [x, z] of [[-0.55, 1.05], [0.55, 1.05], [-0.55, -1.05], [0.55, -1.05]]) { const L = { u: grp(o.root, x, 1.75, z) }; mk(EGEO.legU, elSkinM, L.u); L.l = grp(L.u, 0, -0.88, 0); mk(EGEO.legL, elSkinM, L.l);
    for (let k = -1; k <= 1; k++) { const nl = mk(padG, nailM, L.l, false); nl.scale.set(0.08, 0.06, 0.05); nl.position.set(k * 0.14, -0.82, 0.29 - Math.abs(k) * 0.05); } o.legs.push(L); }
  o.tail = grp(o.root, 0, 2.3, -1.72); mk(sweep([V(0, 0, 0), V(0, -0.5, -0.12), V(0, -1.1, -0.05)], u => [0.05 * (1 - u * 0.5), 0.05 * (1 - u * 0.5)], 10, 8), elSkinM, o.tail); const tuft = mk(padG, new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 1 }), o.tail); tuft.scale.set(0.06, 0.16, 0.06); tuft.position.set(0, -1.18, -0.05);
  o.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
// pose: walk (Phase), stride, trunk (Krümmung), trunkSw, ear (Wedeln), swingX/Z (Pendel um Rücken), pivot (Pendelpunkt)
function poseEle(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; const s = (p.s || 1) * o.s0; o.root.scale.setScalar(s); o.root.position.copy(p.pos || V(0, 0, 0)); o.root.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0, 'YXZ');
  const ph = (p.walk || 0) * Math.PI * 2, st = p.stride !== undefined ? p.stride : 0; const offs = [0, 0.5, 0.75, 0.25]; const dang = p.dangle || 0;
  o.legs.forEach((L, i) => { const a = ph + offs[i] * Math.PI * 2; L.u.rotation.x = Math.sin(a) * 0.32 * st + dang * (i < 2 ? 0.35 : -0.35) * Math.sin(GT * 2 + i); L.l.rotation.x = Math.max(0, -Math.cos(a)) * 0.5 * st + dang * 0.3; });
  if (st > 0) o.root.position.y += Math.abs(Math.sin(ph * 2)) * 0.04 * s;
  const tc = p.trunk !== undefined ? p.trunk : 0.15, tsw = p.trunkSw || 0; o.trunk.forEach((g, i) => { if (i === 0) { g.rotation.set(-0.15 + (p.trunkUp || 0), 0, 0); return; } g.rotation.set(-tc * (0.1 + i * 0.03) - (p.trunkUp || 0) * 0.25, 0, tsw * 0.08 * Math.sin(GT * 1.5 - i * 0.5)); });
  o.head.rotation.set(-(p.head || 0), p.headY || 0, 0); o.ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * (0.45 + (p.ear || 0) * (0.5 + 0.5 * Math.sin(GT * 3 + i))); });
  o.tail.rotation.set(0.2, 0, 0.3 * Math.sin(GT * 2)); }
const eleBack = o => { o.root.updateMatrixWorld(true); return o.root.localToWorld(V(0, 3.25, 0.2)); };

// ---------- Wüstenelefant: Falten, Sand/Schlamm, Hitze, Ohren mit Adern, breite Füße ----------
const crackTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); const r = rng(44);
  for (let i = 0; i < 1500; i++) { let x = r() * w, y = r() * h; g.strokeStyle = `rgba(20,20,20,${0.5 + r() * 0.5})`; g.lineWidth = 1 + r() * 2.5; g.beginPath(); g.moveTo(x, y); const a0 = r() * 6.3; for (let k = 0; k < 5; k++) { const a = a0 + (r() - 0.5) * 1.6; x += Math.cos(a) * (8 + r() * 18); y += Math.sin(a) * (8 + r() * 18); g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 90; i++) { const y = r() * h; g.strokeStyle = 'rgba(30,30,30,0.35)'; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 6 + (r() - 0.5) * 6); g.stroke(); } }, 3);
const veinTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = rng(45);
  const br = (x, y, a, l, wd, d) => { if (d > 6 || l < 6) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.strokeStyle = '#ff3020'; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + (r() - 0.5) * l * 0.4, (y + y2) / 2 + (r() - 0.5) * l * 0.4, x2, y2); g.stroke(); br(x2, y2, a + 0.4 + r() * 0.3, l * 0.75, wd * 0.72, d + 1); br(x2, y2, a - 0.4 - r() * 0.3, l * 0.72, wd * 0.72, d + 1); };
  for (let k = 0; k < 4; k++) br(w * 0.08, h * (0.3 + k * 0.15), -0.6 + k * 0.4, 110, 9, 0); });
veinTex.wrapS = veinTex.wrapT = THREE.ClampToEdgeWrapping; veinTex.repeat.set(0.42, 0.42); veinTex.offset.set(0.0, 0.52);
const C_MUD = new THREE.Color(1.28, 0.86, 0.62), C_ONE = new THREE.Color(1, 1, 1), C_FOREST = new THREE.Color(0.78, 0.8, 0.84);
function makeE(sc = 1) { const o = makeEle(sc); o.skin = elSkinM.clone(); o.skin.bumpMap = crackTex; o.earM = elSkinM.clone(); o.earM.emissiveMap = veinTex; o.earM.emissive = new THREE.Color(0xff2a10);
  o.root.traverse(m => { if (m.isMesh && m.material === elSkinM) m.material = o.skin; }); o.ears.forEach(e => e.children.forEach(m => { m.material = o.earM; }));
  o.pads = o.legs.map(L => { const p = mk(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 24), nailM, L.l); p.position.y = -0.84; p.material = new THREE.MeshStandardMaterial({ color: 0x6a6058, roughness: 1 }); return p; }); return o; }
// zusätzlich: wr (Falten 0..1), mud (Sand/Schlamm 0..1), heat (Glühen 0..1), earS (Ohrgröße), vein (Adern 0..1), foot (breit 0..1), forest (Waldelefant-Färbung)
function poseE(o, p = {}) { poseEle(o, p); if (!o.root.visible) return; const wr = p.wr !== undefined ? p.wr : 1, mud = p.mud || 0, heat = p.heat || 0;
  o.skin.bumpScale = lerp(0.4, 5.5, wr); o.skin.color.copy(C_ONE).lerp(C_FOREST, p.forest || 0).lerp(C_MUD, mud); o.skin.emissive.setRGB(0.32 * heat, 0.04 * heat, 0); o.earM.bumpScale = o.skin.bumpScale * 0.6; o.earM.color.copy(o.skin.color);
  o.earM.emissiveIntensity = (p.vein || 0) * (0.9 + 0.2 * Math.sin(GT * 6)) + heat * 0.3; if (!(p.vein > 0) && !(heat > 0)) o.earM.emissiveIntensity = 0;
  const es = p.earS !== undefined ? p.earS : 1.25; o.ears.forEach(e => e.scale.set(1, es, es));
  const f = p.foot !== undefined ? p.foot : 1; o.pads.forEach(pd => pd.scale.set(lerp(0.9, 1.35, f), 1, lerp(0.9, 1.35, f))); }
const eleTrunkTip = o => { o.root.updateMatrixWorld(true); return o.trunkTip.getWorldPosition(V(0, 0, 0)); };
const eleFoot = (o, i) => { o.root.updateMatrixWorld(true); return o.pads[i].getWorldPosition(V(0, 0, 0)); };
const eleEar = (o, i) => { o.root.updateMatrixWorld(true); return o.ears[i].localToWorld(V(0, -0.3, -0.6)); };
