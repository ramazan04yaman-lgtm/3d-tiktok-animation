// ---------- Teufelsfrosch (Beelzebufo): Modell, Pose, Umgebung am Tümpel ----------
// Schatten fein genug für kleine Tiere
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 140 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.004;
function sunAt2(p, ext = 3) { sun.position.copy(p).add(V(-30, 34, 26)); sun.target.position.copy(p); const c = sun.shadow.camera; if (c.right !== ext) { c.left = c.bottom = -ext; c.right = c.top = ext; c.updateProjectionMatrix(); } }
// Schlammiger Tümpel statt klarem Fluss
G.water.material.color.set(0x4e5a3a); G.water.material.opacity = 0.94; G.water.material.roughness = 0.1; G.water.material.metalness = 0.3;
G.bank.material.color.set(0x4a3a26);
G.near = new THREE.Group(); scene.add(G.near);
ground.position.y = -0.02;
{ const mud = new THREE.Mesh(new THREE.CircleGeometry(3, 48), M(0x6a5436, { roughness: 0.6 })); mud.rotation.x = -Math.PI / 2; mud.position.set(0, -0.008, 0.4); G.bank.position.y = 0.006; mud.scale.set(1.5, 0.7, 1); G.near.add(mud); Object.assign(mud.material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); Object.assign(G.bank.material, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); mud.renderOrder = 1; G.bank.renderOrder = 2;
  const r = rng(77); const reedM = M(0x6a7a34, { roughness: 0.7 }), reedM2 = M(0x8a8a44, { roughness: 0.7 }); const reedG = new THREE.ConeGeometry(0.012, 1, 5); reedG.translate(0, 0.5, 0);
  for (let i = 0; i < 70; i++) { const x = (r() < 0.5 ? -1 : 1) * (2.6 + r() * 6), z = -0.6 + r() * 1.3; for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(reedG, r() < 0.5 ? reedM : reedM2); const h = 0.5 + r() * 0.9; m.scale.set(1, h, 1); m.position.set(x + (r() - 0.5) * 0.25, 0, z + (r() - 0.5) * 0.25); m.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3); m.castShadow = true; G.near.add(m); } }
  const fm = M(0x5a7a2e, { side: THREE.DoubleSide, roughness: 0.6 }); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 16, z = 1.6 + r() * 7; if (Math.abs(x) < 1.6 && z < 4) continue; const s = 0.25 + r() * 0.35; for (let k = 0; k < 8; k++) { const f = new THREE.Mesh(fernG, fm); f.scale.setScalar(s); f.position.set(x, 0, z); f.rotation.set(-0.6 - r() * 0.4, k / 8 * 6.28 + r(), 0, 'YXZ'); f.castShadow = true; G.near.add(f); } }
  const rm = M(0x6a6256, { roughness: 0.9, flatShading: true }); for (let i = 0; i < 30; i++) { const x = (r() - 0.5) * 12, z = 0.6 + r() * 6; if (Math.abs(x) < 1.0 && z < 2.5) continue; const s = 0.03 + r() * 0.12; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rm); m.position.set(x, s * 0.4, z); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; G.near.add(m); }
  cycads(G.near, 7, 81, [26, 5, 12], (x, z) => Math.abs(x) < 4.5); }
// ---------- Frosch ----------
const wartTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rng(41); for (let i = 0; i < 2200; i++) { const x = r() * w, y = r() * h, rr = 2 + r() * 5; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }, 1);
const pitTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); const r = rng(53); for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, rr = 3 + r() * 9; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }, 1);
const fBoneM = M(0xeee3c8, { roughness: 0.5, emissive: 0x2a2418 }), fMuscM = new THREE.MeshPhysicalMaterial({ color: 0xc8303a, roughness: 0.35, clearcoat: 0.6, emissive: 0x3a0508, bumpMap: muscleTex, bumpScale: 1.2 });
const fToothM = M(0xfff8e8, { roughness: 0.3, emissive: 0x222018 }), fIrisM = new THREE.MeshPhysicalMaterial({ color: 0xd8a020, roughness: 0.12, clearcoat: 1, emissive: 0x3a2400 }), fPupM = new THREE.MeshBasicMaterial({ color: 0x050505 }), fNosM = new THREE.MeshBasicMaterial({ color: 0x1a140c });
const sgnP = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
const SQ = x => Math.sqrt(Math.max(0, x));
// Rumpf + Oberkopf als ein Körper (z vorn). hw = Kopfbreite (0.55..1), flat = flach im Schlamm, gulp = voller Bauch
const FZ0 = -0.21, FZ1 = 0.235;
function fW(z, hw) { if (z < -0.05) return 0.148 * SQ(1 - Math.pow((z + 0.05) / 0.16, 2)); if (z < 0.06) return lerp(0.148, 0.165 * hw, sm(-0.05, 0.06, z)); return 0.165 * hw * SQ(1 - Math.pow((z - 0.06) / 0.175, 2)); }
function fT(z, hw, flat) { const tb = 0.118 * SQ(1 - Math.pow((z + 0.04) / 0.17, 2)) * (1 - 0.35 * flat), th = 0.08 * Math.pow(SQ(1 - Math.pow((z - 0.04) / 0.195, 2)), 1.2) * lerp(0.85, 1, hw); return lerp(tb, th, sm(-0.01, 0.05, z)); }
function fB(z, gulp) { const bb = 0.08 * SQ(1 - Math.pow((z + 0.06) / 0.15, 2)) * (1 + 0.35 * gulp * Math.exp(-Math.pow((z + 0.05) / 0.07, 2))); return lerp(bb, 0.012, sm(-0.02, 0.045, z)); }
function fSurf(z, a, hw, flat, gulp) { const ca = Math.cos(a), sa = Math.sin(a); const w = fW(z, hw), t = fT(z, hw, flat), b = fB(z, gulp); return V(w * sgnP(ca, 0.75), sa > 0 ? t * sgnP(sa, 0.8) : b * sgnP(sa, 0.9), z); }
// Unterkiefer im Kiefer-Raum (Scharnier im Ursprung)
const JH = V(0, -0.016, -0.012);
function jSurf(z, a, hw, gulp) { const ca = Math.cos(a), sa = Math.sin(a); const zz = z; const e = SQ(clamp((zz + 0.035) / 0.03)); const w = (zz < 0.06 ? fW(Math.max(zz, -0.05), hw) * lerp(0.92, 0.97, sm(-0.05, 0.06, zz)) : fW(zz, hw) * 0.97) * e;
  const d = (0.054 * Math.pow(SQ(1 - Math.pow((zz - 0.02) / 0.215, 2)), 0.8) + gulp * 0.045 * Math.exp(-Math.pow((zz - 0.03) / 0.06, 2))) * e; const top = 0.003 * e;
  return V(w * sgnP(ca, 0.75), sa > 0 ? top * sgnP(sa, 1) : d * sgnP(sa, 0.85), zz).sub(JH); }
const FR = 56, FSD = 36;
function surfGeo(R, SD) { const g = new THREE.BufferGeometry(); const idx = []; for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, b, c, b, d, c); }
  const uv = new Float32Array(R * SD * 2); for (let i = 0; i < R; i++) for (let j = 0; j < SD; j++) { uv[(i * SD + j) * 2] = i / (R - 1) * 2.5; uv[(i * SD + j) * 2 + 1] = j / SD * 4; }
  g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(R * SD * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(R * SD * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; }
const FC = new THREE.Color(), FC2 = new THREE.Color();
// Hautfarbe: Rücken grün-oliv mit dunklen Flecken, Flanken gelblich, Bauch cremefarben
function frogCol(o, x, y, z, up, c) { const P = o.pal; c.set(P.side).lerp(FC2.set(P.back), sm(0.0, 0.6, up)); const sp = fbm(x * 38 + o.seed, y * 38, z * 38, 3); c.lerp(FC2.set(P.spot), sm(0.53, 0.6, sp) * sm(-0.3, 0.2, up) * 0.85);
  if (P.stripe) c.lerp(FC2.set(P.stripe), sm(0.016, 0.006, Math.abs(x)) * sm(0.5, 0.8, up) * 0.6); c.lerp(FC2.set(P.belly), sm(-0.2, -0.65, up)); c.multiplyScalar(0.92 + 0.16 * fbm(x * 90, y * 90, z * 90, 2)); return c; }
function makeFrog(pal = {}, seed = 0) { const o = { root: new THREE.Group(), body: new THREE.Group(), seed, pal: Object.assign({ back: 0x6e8a2c, side: 0xb4a43c, spot: 0x2f3a14, belly: 0xe6d8a8, stripe: null }, pal) }; scene.add(o.root); o.root.add(o.body);
  o.mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.5, bumpMap: wartTex, bumpScale: 1.1 });
  o.upG = surfGeo(FR, FSD); o.up = new THREE.Mesh(o.upG, o.mat); o.up.castShadow = true; o.body.add(o.up);
  o.jaw = new THREE.Group(); o.jaw.position.copy(JH); o.body.add(o.jaw); o.jawG = surfGeo(40, FSD); o.jawM = new THREE.Mesh(o.jawG, o.mat); o.jawM.castShadow = true; o.jaw.add(o.jawM);
  // Zunge
  o.tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshPhysicalMaterial({ color: 0xd8707a, roughness: 0.3, clearcoat: 0.8 })); o.tongue.scale.set(0.06, 0.012, 0.08); o.tongue.position.set(0, 0.002, 0.07 - JH.z); o.jaw.add(o.tongue);
  // Zähnchen am Oberkiefer
  o.teeth = []; const tg = new THREE.ConeGeometry(0.0032, 0.011, 5); tg.rotateX(Math.PI); for (const s of [-1, 1]) for (let k = 0; k < 15; k++) { const t = new THREE.Mesh(tg, fToothM); t.userData = { s, z: 0.05 + k * 0.012 }; o.body.add(t); o.teeth.push(t); }
  // Augen
  o.eyes = []; for (const s of [-1, 1]) { const g = new THREE.Group(); o.body.add(g); const lid = new THREE.Mesh(new THREE.SphereGeometry(0.034, 20, 14), o.mat); lid.geometry = new THREE.SphereGeometry(0.034, 20, 14); paintSolid(lid.geometry, o, 0.6); lid.scale.set(1.05, 0.62, 1.12); lid.position.y = -0.013; g.add(lid);
    const eb = new THREE.Group(); g.add(eb); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.029, 24, 16), fIrisM); eb.add(ball); const pu = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), fPupM); { const dd = V(s * 0.55, 0.3, 0.78).normalize(); pu.scale.set(0.012, 0.0055, 0.003); pu.position.copy(dd).multiplyScalar(0.0285); pu.lookAt(dd.clone().multiplyScalar(10)); } eb.add(pu);
    const brow = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), o.mat); brow.geometry = new THREE.SphereGeometry(1, 16, 10); paintSolid(brow.geometry, o, 0.9); brow.scale.set(0.024, 0.009, 0.03); brow.position.set(s * 0.006, 0.012, -0.01); brow.rotation.set(0.5, 0, -s * 0.5); brow.scale.set(0.022, 0.012, 0.03); eb.add(brow); o.eyes.push({ g, eb, s }); }
  o.nos = [-1, 1].map(s => { const n = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), fNosM); n.scale.set(0.005, 0.003, 0.006); o.body.add(n); n.userData.s = s; return n; });
  // Schallblase (Quaken)
  o.sac = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xe8dcb0, roughness: 0.25, clearcoat: 0.8, transmission: 0, transparent: true, opacity: 0.95 })); o.sac.position.set(0, -0.045, 0.1 - JH.z); o.jaw.add(o.sac);
  // Röntgen: Schädel, Unterkieferknochen, Kiefermuskeln
  o.skull = new THREE.Group(); o.body.add(o.skull); { const g = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55); const m = new THREE.Mesh(g, fBoneM); m.scale.set(0.12, 0.042, 0.125); m.position.set(0, -0.006, 0.085); o.skull.add(m);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), new THREE.MeshBasicMaterial({ color: 0x2a1a14 })); h.position.set(s * 0.085, 0.03, 0.075); o.skull.add(h); } }
  o.jbone = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.13, -0.01, 0.0), V(-0.15, -0.012, 0.08), V(-0.1, -0.012, 0.18), V(0, -0.012, 0.215), V(0.1, -0.012, 0.18), V(0.15, -0.012, 0.08), V(0.13, -0.01, 0.0)].map(p => p.multiply(V(0.85, 1, 0.92)).sub(JH))), 40, 0.008, 8), fBoneM); o.jaw.add(o.jbone);
  o.musc = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), fMuscM); m.position.set(s * 0.115, 0.012, -0.005); m.rotation.set(0.5, 0, s * 0.3); o.body.add(m); return m; });
  // Knochenplatte (wächst über Kopf und Nacken)
  o.armG = surfGeo(34, 30); o.armM = new THREE.Mesh(o.armG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, bumpMap: pitTex, bumpScale: 3.5 })); o.armM.castShadow = true; o.body.add(o.armM);
  // Beine: Segmente zwischen Gelenkpunkten (Wurzel-Raum)
  const seg = (r0, r1) => { const g = new THREE.CylinderGeometry(r1, r0, 1, 16, 4, true); g.translate(0, 0.5, 0); paintSolid(g, o, 0.2); const m = new THREE.Mesh(g, o.mat); m.castShadow = true; o.root.add(m); return m; };
  const ball = r => { const g = new THREE.SphereGeometry(r, 16, 12); paintSolid(g, o, 0.3); const m = new THREE.Mesh(g, o.mat); m.castShadow = true; o.root.add(m); return m; };
  o.hind = [-1, 1].map(s => ({ s, th: seg(0.054, 0.038), sh: seg(0.034, 0.022), ft: seg(0.021, 0.015), hipB: ball(0.054), knB: ball(0.037), anB: ball(0.022), toes: [0, 1, 2, 3, 4].map(() => ({ m: seg(0.01, 0.0068), tip: ball(0.0095) })) }));
  o.fore = [-1, 1].map(s => ({ s, ua: seg(0.03, 0.023), fa: seg(0.022, 0.016), shB: ball(0.03), elB: ball(0.023), wrB: ball(0.017), toes: [0, 1, 2, 3].map(() => ({ m: seg(0.0085, 0.006), tip: ball(0.0085) })) }));
  o.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); o.key = ''; poseFrog(o, {}); return o; }
function paintSolid(g, o, upBias) { const p = g.attributes.position, n = g.attributes.normal; const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { frogCol(o, p.getX(i), p.getY(i), p.getZ(i), n.getY(i) * 0.8 + upBias * 0.2, FC); c.set([FC.r, FC.g, FC.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
function buildFrog(o, hw, flat, gulp, armor) { const key = [hw, flat, gulp, armor].map(v => v.toFixed(3)).join(); if (key === o.key) return; o.key = key;
  { const p = o.upG.attributes.position, c = o.upG.attributes.color; for (let i = 0; i < FR; i++) { const u = i / (FR - 1); const z = lerp(FZ0, FZ1, 0.5 - 0.5 * Math.cos(Math.PI * u)); for (let j = 0; j < FSD; j++) { const a = j / FSD * Math.PI * 2; const q = fSurf(z, a, hw, flat, gulp); const k = i * FSD + j; p.setXYZ(k, q.x, q.y, q.z);
    const sa = Math.sin(a); frogCol(o, q.x, q.y, q.z, sa, FC); const inner = z > 0.03 ? sm(-0.55, -0.85, sa) * sm(0.03, 0.06, z) : 0; FC.lerp(FC2.set(0xb8505a), inner); c.setXYZ(k, FC.r, FC.g, FC.b); } } p.needsUpdate = c.needsUpdate = true; o.upG.computeVertexNormals(); }
  { const p = o.jawG.attributes.position, c = o.jawG.attributes.color; const R = 40; for (let i = 0; i < R; i++) { const u = i / (R - 1); const z = lerp(-0.035, FZ1 - 0.004, 0.5 - 0.5 * Math.cos(Math.PI * u)); for (let j = 0; j < FSD; j++) { const a = j / FSD * Math.PI * 2; const q = jSurf(z, a, hw, gulp); const k = i * FSD + j; p.setXYZ(k, q.x, q.y, q.z);
    const sa = Math.sin(a); frogCol(o, q.x, q.y + JH.y, q.z + JH.z, sa * 0.8 - 0.1, FC); FC.lerp(FC2.set(0xb8505a), sm(0.35, 0.75, sa)); c.setXYZ(k, FC.r, FC.g, FC.b); } } p.needsUpdate = c.needsUpdate = true; o.jawG.computeVertexNormals(); }
  // Augen, Nasenlöcher, Zähne, Muskeln folgen der Kopfbreite
  o.eyes.forEach(e => { const z = 0.072; const w = fW(z, hw), t = fT(z, hw, flat); e.g.position.set(e.s * w * 0.6, t * 0.86 + 0.01, z); });
  o.nos.forEach(n => { const z = 0.212; n.position.set(n.userData.s * fW(z, hw) * 0.28, fT(z, hw, flat) * 0.95, z); });
  o.teeth.forEach(t => { const { s, z } = t.userData; t.position.set(s * fW(z, hw) * 0.93, -0.017, z); });
  o.skull.scale.set(hw, 1, 1); o.jbone.scale.set(hw, 1, 1);
  // Knochenplatte
  { const R = 34, SD = 30, p = o.armG.attributes.position, c = o.armG.attributes.color; const eyes = o.eyes.map(e => e.g.position); const n = V(0, 0, 0), q0 = V(0, 0, 0);
    for (let i = 0; i < R; i++) { const z = lerp(-0.075, 0.205, i / (R - 1)); for (let j = 0; j < SD; j++) { const a = lerp(0.2, Math.PI - 0.2, j / (SD - 1)); const q = fSurf(z, a, hw, flat, gulp); const qa = fSurf(z, a + 0.01, hw, flat, gulp), qz = fSurf(z + 0.002, a, hw, flat, gulp);
      n.copy(qz.sub(q)).cross(qa.sub(q)).normalize(); if (n.y < 0) n.negate(); const dC = Math.hypot((z - 0.07) / 0.16, q.x / 0.16); let k = clamp((armor * 1.35 - dC) / 0.3); for (const e of eyes) if (Math.hypot(q.x - e.x, z - e.z) < 0.04) k = Math.min(k, clamp((Math.hypot(q.x - e.x, z - e.z) - 0.03) / 0.01));
      k *= sm(0.2, 0.55, Math.sin(a)) * sm(0.205, 0.17, z) * sm(-0.075, -0.04, z); const bump = 0.004 * fbm(q.x * 70, z * 70, 3.3, 3); const off = lerp(-0.008, 0.003 + bump, k); const v = q.clone().addScaledVector(n, off); const kk2 = i * SD + j; p.setXYZ(kk2, v.x, v.y, v.z);
      FC.set(0x8a7448).lerp(FC2.set(0x5a4a2e), fbm(q.x * 50, z * 50, 1, 2)); c.setXYZ(kk2, FC.r, FC.g, FC.b); } }
    p.needsUpdate = c.needsUpdate = true; o.armG.computeVertexNormals(); o.armM.visible = armor > 0.01; } }
function fik(a, c, L1, L2, pole) { const d = c.clone().sub(a); let L = d.length(); const dir = d.clone().normalize(); L = Math.min(L, (L1 + L2) * 0.999); const x = (L1 * L1 - L2 * L2 + L * L) / (2 * L); const h = SQ(L1 * L1 - x * x); const pl = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize(); return a.clone().addScaledVector(dir, x).addScaledVector(pl, h); }
const _Y = V(0, 1, 0);
function segTo(m, a, b) { const d = b.clone().sub(a); const L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(_Y, d.normalize()); m.scale.set(1, Math.max(L, 1e-4), 1); }
// Pose. pos/yaw: Lage am Boden; lift: Körper anheben; pitch: Front hoch; ext: Hinterbeine gestreckt (Sprung); reach: Arme nach vorn; sink: im Schlamm versinken
function poseFrog(o, { pos = V(0, 0, 0), yaw = 0, s = 1, hw = 1, flat = 0, gulp = 0, armor = 0, jaw = 0, pitch = 0.2, lift = 0, ext = 0, reach = 0, roll = 0, xray = 0, musc = 0, blink = 0, croak = 0, look = 0, vis = true, T = 0, kick = 0, bodyX = 0, bodyZ = 0 } = {}) {
  o.root.visible = vis; if (!vis) return; buildFrog(o, hw, flat, gulp, armor);
  o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const breathe = 1 + 0.025 * Math.sin(T * 2.2); o.body.position.set(bodyX, 0.096 + lift - 0.006 * flat, bodyZ); o.body.rotation.set(-pitch, look, roll); o.body.scale.set(1, breathe * lerp(1, 0.8, flat), 1);
  o.jaw.rotation.x = jaw; o.tongue.visible = jaw > 0.05; o.sac.visible = croak > 0.01; o.sac.scale.set(0.07, 0.05, 0.07).multiplyScalar(Math.max(0.01, croak));
  o.eyes.forEach(e => { e.eb.scale.set(1, lerp(1, 0.12, blink), 1); });
  // Röntgen
  const x = xray > 0.01; if (o.mat.transparent !== x) { o.mat.transparent = x; o.mat.needsUpdate = true; } o.mat.opacity = lerp(1, 0.4, xray); o.mat.depthWrite = !x || xray < 0.5; o.skull.visible = o.jbone.visible = x; fBoneM.opacity = 1;
  o.musc.forEach(m => { m.visible = x && musc > 0.01; const k = Math.max(0.01, musc); m.scale.set(0.022 + 0.022 * k, 0.026 + 0.02 * k, 0.04 + 0.03 * k); });
  o.teeth.forEach(t => t.visible = jaw > 0.04 || x);
  // Beine
  o.root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(o.root.matrixWorld).invert(); const L = p => o.body.localToWorld(p.clone()).applyMatrix4(inv);
  const bodyQ = new THREE.Quaternion().setFromEuler(o.body.rotation);
  o.hind.forEach(h => { const sx = h.s; const hip = L(V(sx * 0.072, -0.018, -0.155)); const ext2 = clamp(ext + kick * 0.6 * (0.5 + 0.5 * Math.sin(T * 22 + sx * 2)));
    const gA = V(sx * 0.115, 0.022, -0.215), gF = V(sx * 0.19, 0.012, -0.125); const dir = V(sx * 0.22, -0.42, -1).normalize().applyQuaternion(bodyQ);
    const eA = hip.clone().addScaledVector(dir, 0.25), eF = eA.clone().addScaledVector(dir, 0.075); const A = gA.lerp(eA, ext2), F = gF.lerp(eF, ext2);
    const pole = V(sx * 1, 0.6, 0.7).applyQuaternion(bodyQ); const K = fik(hip, A, 0.13, 0.13, pole);
    segTo(h.th, hip, K); segTo(h.sh, K, A); segTo(h.ft, A, F); h.hipB.position.copy(hip); h.knB.position.copy(K); h.anB.position.copy(A);
    const fd = F.clone().sub(A).normalize(); const side = V(0, 1, 0).cross(fd).normalize(); if (side.lengthSq() < 0.1) side.set(1, 0, 0);
    h.toes.forEach((t, i) => { const sp = (i - 2) * 0.32 + sx * 0.12; const len = [0.035, 0.05, 0.062, 0.055, 0.04][sx > 0 ? i : 4 - i]; const d = fd.clone().applyAxisAngle(V(0, 1, 0).applyQuaternion(ext2 > 0.5 ? bodyQ : new THREE.Quaternion()), sp); const tip = F.clone().addScaledVector(d, len); if (ext2 < 0.5) tip.y = Math.max(0.004, tip.y - 0.004); segTo(t.m, F, tip); t.tip.position.copy(tip); }); });
  o.fore.forEach(f => { const sx = f.s; const sh = L(V(sx * 0.1, -0.035, 0.0)); const gH = V(sx * 0.13, 0.016, 0.08); const eH = sh.clone().add(V(sx * 0.03, -0.04, 0.1).applyQuaternion(bodyQ)); const H = gH.lerp(eH, clamp(reach));
    const E = fik(sh, H, 0.065, 0.062, V(sx * 0.8, 0.3, -1).applyQuaternion(bodyQ)); segTo(f.ua, sh, E); segTo(f.fa, E, H); f.shB.position.copy(sh); f.elB.position.copy(E); f.wrB.position.copy(H);
    f.toes.forEach((t, i) => { const a = (i - 1.5) * 0.42 - sx * 0.35; const d = V(Math.sin(a), 0, Math.cos(a)); const tip = H.clone().addScaledVector(d, [0.028, 0.034, 0.032, 0.026][i]); if (reach < 0.5) tip.y = 0.005; segTo(t.m, H, tip); t.tip.position.copy(tip); }); }); }
const frogW = (o, p) => { o.root.updateMatrixWorld(true); return o.body.localToWorld(p.clone()); };
const frogHead = (o, z = 0.1, y = 0.05) => frogW(o, V(0, y, z));
const mouthW = o => { o.root.updateMatrixWorld(true); return o.jaw.localToWorld(V(0, 0.0, 0.19)); };
// Instanzen
const frog = makeFrog({}, 0); const tiny = makeFrog({ back: 0x5f8a34, side: 0x9aa84a, spot: 0x34461c }, 3); const horn = makeFrog({ back: 0x4fa03a, side: 0x8ab43c, spot: 0x6a3a1a, belly: 0xe8e0b8, stripe: 0xa8c850 }, 7);
// Fußball
G.ball = (() => { const t = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; const r = rng(5); const pts = [[0.1, 0.5], [0.3, 0.2], [0.3, 0.8], [0.5, 0.5], [0.7, 0.2], [0.7, 0.8], [0.9, 0.5], [0.5, 0.02], [0.5, 0.98]];
  for (const [x, y] of pts) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 - 1.57; g.lineTo(x * w + Math.cos(a) * 34, y * h + Math.sin(a) * 30); } g.closePath(); g.fill(); } g.strokeStyle = '#999'; g.lineWidth = 2; for (let k = 0; k < 40; k++) { g.beginPath(); g.moveTo(r() * w, r() * h); g.lineTo(r() * w, r() * h); g.globalAlpha = 0.08; g.stroke(); } g.globalAlpha = 1; });
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 20), new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 })); m.castShadow = true; scene.add(m); return m; })();
// Schlamm-Spritzer
const mudP = (() => { const N = 90, r = rng(91); const v = []; for (let i = 0; i < N; i++) { const a = r() * 6.283, s = 0.3 + r(); v.push([Math.cos(a) * s, 1.2 + r() * 1.6, Math.sin(a) * s, 0.6 + r() * 0.8]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, size: 0.035, color: 0x5a4628, transparent: true, depthWrite: false })); p.frustumCulled = false; p.userData.v = v; scene.add(p); return p; })();
function splash(o, t, sp = 0.35) { const a = mudP.geometry.attributes.position.array; mudP.visible = t > 0 && t < 1.1; mudP.userData.v.forEach((v, i) => { const tt = clamp(t, 0, 1.1); a[i * 3] = o.x + v[0] * sp * tt; a[i * 3 + 1] = Math.max(0.03, o.y + v[1] * sp * tt - 2.2 * tt * tt * v[3]); a[i * 3 + 2] = o.z + v[2] * sp * tt; }); mudP.geometry.attributes.position.needsUpdate = true; mudP.material.opacity = 1 - clamp((t - 0.6) / 0.5); }
// Wellenringe auf dem Wasser
G.rip = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: 0xc8b890, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
function ripples(p, T, k, r = 0.5) { G.rip.forEach((m, j) => { const u = (T * 0.8 + j / 3) % 1; m.visible = k > 0; m.position.set(p.x, 0.047, p.z); m.scale.setScalar(0.05 + u * r); m.material.opacity = 0.5 * k * (1 - u); }); }
const BABY = G.mid; // kleiner Theropode (Masiakasaurus-artig) als Dino-Baby
function hideFrogs() { [frog, tiny, horn].forEach(f => f.root.visible = false); G.ball.visible = false; mudP.visible = false; G.rip.forEach(m => m.visible = false); }
