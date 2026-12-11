// ---------- Raubtiere: Wolf ⇄ Bärenhund (Morph) und Braunbär ----------
// Querschnitte [z, yMitte, halbeBreite, oben, unten]
const CS = {
  amph: {
    body: [[-0.6, 0.05, 0.001, 0.001, 0.001], [-0.57, 0.05, 0.09, 0.09, 0.1], [-0.5, 0.05, 0.16, 0.15, 0.17], [-0.38, 0.03, 0.19, 0.17, 0.2], [-0.22, 0.0, 0.19, 0.16, 0.21], [-0.05, -0.01, 0.2, 0.16, 0.23], [0.12, 0.0, 0.215, 0.18, 0.25], [0.27, 0.03, 0.22, 0.2, 0.25], [0.4, 0.06, 0.19, 0.18, 0.21], [0.5, 0.09, 0.13, 0.13, 0.14], [0.55, 0.1, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.15, 0.15, 0.17], [0.06, 0, 0.135, 0.13, 0.15], [0.18, 0, 0.115, 0.11, 0.12], [0.26, 0, 0.1, 0.1, 0.1], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.03, 0.085, 0.085, 0.06], [-0.04, 0.035, 0.115, 0.11, 0.07], [0.03, 0.025, 0.105, 0.09, 0.06], [0.09, 0.005, 0.08, 0.07, 0.045], [0.16, -0.008, 0.064, 0.056, 0.036], [0.23, -0.014, 0.055, 0.046, 0.03], [0.275, -0.018, 0.045, 0.036, 0.026], [0.292, -0.02, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.068, 0.001, 0.001, 0.001], [-0.01, -0.068, 0.075, 0.018, 0.04], [0.06, -0.068, 0.07, 0.018, 0.038], [0.15, -0.066, 0.056, 0.016, 0.03], [0.24, -0.062, 0.044, 0.014, 0.024], [0.278, -0.06, 0.034, 0.012, 0.018], [0.29, -0.06, 0.001, 0.001, 0.001]] },
  wolf: {
    body: [[-0.6, 0.06, 0.001, 0.001, 0.001], [-0.57, 0.06, 0.07, 0.07, 0.07], [-0.5, 0.06, 0.11, 0.11, 0.11], [-0.38, 0.05, 0.12, 0.12, 0.12], [-0.22, 0.03, 0.115, 0.11, 0.11], [-0.05, 0.0, 0.12, 0.11, 0.14], [0.12, 0.0, 0.135, 0.13, 0.2], [0.27, 0.03, 0.135, 0.15, 0.21], [0.4, 0.06, 0.12, 0.13, 0.16], [0.5, 0.09, 0.09, 0.1, 0.1], [0.55, 0.1, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.11, 0.12, 0.14], [0.06, 0, 0.095, 0.1, 0.11], [0.18, 0, 0.08, 0.085, 0.085], [0.26, 0, 0.07, 0.075, 0.07], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.03, 0.07, 0.075, 0.05], [-0.04, 0.035, 0.09, 0.09, 0.06], [0.03, 0.02, 0.08, 0.07, 0.05], [0.09, 0.0, 0.055, 0.05, 0.038], [0.16, -0.012, 0.042, 0.04, 0.03], [0.23, -0.018, 0.036, 0.034, 0.025], [0.275, -0.022, 0.03, 0.028, 0.021], [0.292, -0.024, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.066, 0.001, 0.001, 0.001], [-0.01, -0.066, 0.062, 0.016, 0.034], [0.06, -0.064, 0.052, 0.016, 0.03], [0.15, -0.062, 0.038, 0.014, 0.024], [0.24, -0.058, 0.03, 0.012, 0.018], [0.278, -0.056, 0.024, 0.01, 0.014], [0.29, -0.056, 0.001, 0.001, 0.001]] },
  bear: {
    body: [[-0.6, 0.02, 0.001, 0.001, 0.001], [-0.57, 0.03, 0.12, 0.12, 0.12], [-0.5, 0.04, 0.19, 0.18, 0.19], [-0.38, 0.03, 0.22, 0.2, 0.22], [-0.22, 0.0, 0.22, 0.19, 0.23], [-0.05, -0.01, 0.22, 0.19, 0.24], [0.12, 0.01, 0.225, 0.23, 0.25], [0.27, 0.04, 0.215, 0.26, 0.24], [0.4, 0.06, 0.18, 0.2, 0.2], [0.5, 0.08, 0.12, 0.13, 0.13], [0.55, 0.09, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.16, 0.17, 0.17], [0.06, 0, 0.145, 0.145, 0.15], [0.18, 0, 0.125, 0.12, 0.12], [0.26, 0, 0.11, 0.1, 0.1], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.035, 0.095, 0.095, 0.07], [-0.04, 0.04, 0.125, 0.12, 0.08], [0.03, 0.025, 0.11, 0.09, 0.065], [0.09, 0.0, 0.075, 0.062, 0.05], [0.15, -0.01, 0.058, 0.05, 0.04], [0.2, -0.014, 0.05, 0.044, 0.034], [0.232, -0.016, 0.042, 0.036, 0.028], [0.245, -0.018, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.072, 0.001, 0.001, 0.001], [-0.01, -0.072, 0.08, 0.018, 0.042], [0.06, -0.07, 0.068, 0.018, 0.036], [0.14, -0.066, 0.05, 0.016, 0.028], [0.2, -0.062, 0.04, 0.014, 0.022], [0.232, -0.06, 0.03, 0.012, 0.016], [0.242, -0.06, 0.001, 0.001, 0.001]] } };
// Fellfarbe: Vertexfarbe = Helligkeitsmuster, Materialfarbe = Tönung (lässt sich morphen)
CS.leo = { body: CS.wolf.body.map(r => [r[0], r[1], r[2] * 1.05, r[3] * 0.95, r[4] * 0.9]), neck: CS.wolf.neck.map(r => [r[0] * 0.8, r[1], r[2] * 1.12, r[3] * 1.05, r[4] * 1.05]), head: CS.wolf.head.map(r => [r[0] * 0.56, r[1], r[2] * 1.22, r[3] * 1.14, r[4] * 1.15]), jaw: CS.wolf.jaw.map(r => [r[0] * 0.56, r[1], r[2] * 1.1, r[3], r[4]]) };
const TINT = { leo: new THREE.Color(0xccbfa4), wolf: new THREE.Color(0x9c968c), amph: new THREE.Color(0xa47a52), bear: new THREE.Color(0x8a5a34) };
const PAT = { leo: { back: 0.78, side: 0.88, belly: 1.0 }, wolf: { back: 0.42, side: 0.72, belly: 1.0 }, amph: { back: 0.48, side: 0.74, belly: 0.98 }, bear: { back: 0.78, side: 0.72, belly: 0.55 } };
function morphLoft(a, b, R, SD) { const g = loft(a, R, SD); if (b) { const g2 = loft(b, R, SD); const pa = g.attributes.position.array, pb = g2.attributes.position.array, na = g.attributes.normal.array, nb = g2.attributes.normal.array;
    g.morphAttributes.position = [new THREE.Float32BufferAttribute(pb.map((v, i) => v - pa[i]), 3)]; g.morphAttributes.normal = [new THREE.Float32BufferAttribute(nb.map((v, i) => v - na[i]), 3)]; g.morphTargetsRelative = true; } return g; }
const carnEyeM = new THREE.MeshPhysicalMaterial({ color: 0x2a1606, roughness: 0.05, clearcoat: 1 }), carnNoseM = new THREE.MeshPhysicalMaterial({ color: 0x121010, roughness: 0.35, clearcoat: 0.6 }), cClawM = M(0x2a241e, { roughness: 0.4 }), cToothM = M(0xf2ead6, { roughness: 0.35 }), cGumM = M(0x7a2a2a, { roughness: 0.6 }), cMouthM = M(0x4a1414, { roughness: 0.8 }), cTongueM = M(0xb85060, { roughness: 0.5 });
// kind: 'amph' (morpht Wolf → Bärenhund) oder 'bear'
function makeCarn(kind = 'amph') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const LEO = kind === 'leo'; const A = kind === 'amph' ? CS.wolf : LEO ? CS.leo : CS.bear, B = kind === 'amph' ? CS.amph : null; const P = PAT[kind === 'amph' ? 'wolf' : kind];
  const pat = (col, x, y, z, nx, ny, nz, faceK = 0) => { const n = fbm(x * 7 + 3, y * 7, z * 7, 3); let v = lerp(P.side, P.back, clamp(ny * 1.4 + 0.2 + (n - 0.5) * 0.6)); v = lerp(v, P.belly, clamp(-ny * 1.6 - 0.3)); v *= 0.88 + 0.24 * n; if (LEO) { const q = fbm(x * 30 + 7, y * 30, z * 30, 2); if (ny > -0.55) { if (q > 0.5 && q < 0.57) v *= 0.84; else if (q >= 0.57) v *= 0.93; } } col.setRGB(v, v, v); };
  const tint = TINT[kind === 'amph' ? 'wolf' : kind].clone(); o.tint = tint;
  const hm = new THREE.MeshStandardMaterial({ vertexColors: true, color: tint, roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }); o.hm = hm;
  const legM = new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(kind === 'bear' ? 0.62 : 0.66), roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }), lowM = new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(kind === 'bear' ? 0.5 : 0.6), roughness: 0.92, bumpMap: furTex, bumpScale: 1 }); o.legM = legM; o.lowM = lowM;
  const mesh = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; parent.add(x); return x; };
  o.morphs = [];
  const mm = (secA, secB, R, SD, paint, parent) => { const g = morphLoft(secA, secB, R, SD); paintN(g, paint); const x = mesh(g, hm, parent); if (secB) o.morphs.push(x); return x; };
  o.body = new THREE.Group(); o.root.add(o.body);
  mm(A.body, B && B.body, 56, 34, (c, x, y, z, nx, ny, nz) => pat(c, x, y, z, nx, ny, nz), o.body);
  // Hals + Kopf
  o.neck = new THREE.Group(); o.neck.position.set(0, 0.09, 0.42); o.body.add(o.neck);
  mm(A.neck, B && B.neck, 30, 26, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, ny, nz); if (kind !== 'bear') c.multiplyScalar(lerp(1, 1.15, clamp(-ny * 2 - 0.4))); }, o.neck);
  o.head = new THREE.Group(); o.head.position.set(0, 0.01, 0.25); o.neck.add(o.head);
  mm(A.head, B && B.head, 44, 30, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, ny * 0.6 + 0.25, nz); if (kind !== 'bear') { c.multiplyScalar(lerp(1, 1.25, clamp(-ny * 2.5 - 0.2) * clamp((z - 0.05) * 6))); c.multiplyScalar(lerp(1, 0.7, clamp((z - 0.2) * 12) * clamp(ny + 0.3))); } else c.multiplyScalar(lerp(1, 1.18, clamp((z - 0.12) * 8))); }, o.head);
  { const n = mesh(new THREE.SphereGeometry(0.03, 14, 10), carnNoseM, o.head); const zt = kind === 'bear' ? 0.24 : LEO ? 0.163 : 0.288; n.position.set(0, -0.012, zt - 0.004); n.scale.set(1.15, 0.75, 0.7); o.nose = n; for (const s of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 }), n, false); h.position.set(s * 0.012, -0.006, 0.022); } }
  o.eyes = []; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.016, 14, 10), carnEyeM, o.head, false); e.position.set(s * 0.066, 0.05, 0.05); o.eyes.push(e); const gl = mesh(new THREE.SphereGeometry(0.0032, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), e, false); gl.position.set(s * 0.006, 0.007, 0.011);
    const lid = mesh(new THREE.TorusGeometry(0.0165, 0.004, 6, 18), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.8 }), o.head, false); lid.position.copy(e.position); lid.rotation.y = s * 1.2; }
  // Ohren
  o.ears = []; const earG = new THREE.SphereGeometry(1, 14, 10); earG.translate(0, 1, 0); { const pa = earG.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setX(i, pa.getX(i) * (1.25 - 0.58 * y)); } earG.computeVertexNormals(); } paintN(earG, (c, x, y) => { const v = 0.55 - clamp((y - 1.5) * 0.5) * 0.2; c.setRGB(v, v, v); });
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.06, 0.1, -0.05); o.head.add(g); const e = mesh(earG, hm, g); g.userData.s = s; g.userData.e = e; o.ears.push(g); const inn = mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5a4234, roughness: 1 }), e, false); inn.position.set(0, 1.0, 0.45); inn.scale.set(0.7, 0.75, 0.5); }
  // Kiefer (aufklappbar) mit Zähnen, Zunge
  o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.04, -0.02); o.head.add(o.jaw);
  const jsA = A.jaw.map(r => [r[0] + 0.02, r[1] + 0.045, r[2], r[3], r[4]]), jsB = B && B.jaw.map(r => [r[0] + 0.02, r[1] + 0.045, r[2], r[3], r[4]]);
  mm(jsA, jsB, 30, 22, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, -0.4, nz); if (kind !== 'bear') c.multiplyScalar(1.15); }, o.jaw);
  const mi = mesh(new THREE.SphereGeometry(1, 16, 10), cMouthM, o.head, false); { const z0 = kind === 'bear' ? 0.23 : LEO ? 0.152 : 0.27; mi.position.set(0, -0.055, z0 * 0.44); mi.scale.set(0.042, 0.016, z0 * 0.52); } o.mouthIn = mi;
  const zt0 = kind === 'bear' ? 0.23 : LEO ? 0.152 : 0.27; const tg = mesh(new THREE.SphereGeometry(1, 14, 8), cTongueM, o.jaw, false); tg.position.set(0, -0.022, zt0 * 0.45); tg.scale.set(0.028, 0.008, zt0 * 0.36);
  { const cv = mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshStandardMaterial({ color: 0x2c0d0c, roughness: 0.9 }), o.head, false); cv.position.set(0, -0.06, zt0 * 0.42); cv.userData.z = zt0; o.cav = cv; }
  o.teeth = { up: [], lo: [], molUpS: [], molUpF: [], molLoS: [], molLoF: [] };
  const zt = kind === 'bear' ? 0.23 : LEO ? 0.152 : 0.27;
  for (const s of [-1, 1]) { // Eckzähne
    const cu = mesh(new THREE.ConeGeometry(0.0085, 0.05, 8), cToothM, o.head, false); cu.position.set(s * secW(A.head, zt - 0.03)[2] * 0.6, -0.055, zt - 0.03); cu.rotation.x = Math.PI; o.teeth.up.push(cu);
    const cl = mesh(new THREE.ConeGeometry(0.0075, 0.042, 8), cToothM, o.jaw, false); cl.position.set(s * 0.026, 0.0, zt - 0.025 + 0.02); o.teeth.lo.push(cl);
    for (let k = 0; k < 3; k++) { const ti = mesh(new THREE.BoxGeometry(0.007, 0.016, 0.006), cToothM, o.head, false); ti.position.set(s * (0.005 + k * 0.007), -0.046, zt - 0.008 - k * 0.004); }
    // Backenzähne: spitz (Wolf) ⇄ breit und flach (Bärenhund)
    for (let k = 0; k < 4; k++) { const z = lerp(0.19, 0.07, k / 3) * (zt / 0.27); const x = s * (secW(A.head, z)[2] * 0.55);
      const su = mesh(new THREE.ConeGeometry(0.009, 0.024, 4), cToothM, o.head, false); su.position.set(x, -0.048, z); su.rotation.set(Math.PI, 0.78, 0); su.scale.set(1, 1, 1.6); o.teeth.molUpS.push(su);
      const fu = mesh(new THREE.BoxGeometry(0.02, 0.014, 0.024), cToothM, o.head, false); fu.position.set(x, -0.047, z); o.teeth.molUpF.push(fu);
      const sl = mesh(new THREE.ConeGeometry(0.0085, 0.022, 4), cToothM, o.jaw, false); sl.position.set(x * 0.92, 0.0, z + 0.02); sl.rotation.y = 0.78; sl.scale.set(1, 1, 1.6); o.teeth.molLoS.push(sl);
      const fl = mesh(new THREE.BoxGeometry(0.018, 0.014, 0.022), cToothM, o.jaw, false); fl.position.set(x * 0.92, -0.004, z + 0.02); o.teeth.molLoF.push(fl); }
  }
  if (kind === 'bear') [...o.teeth.molUpS, ...o.teeth.molLoS].forEach(t => t.visible = false);
  // Schwanz: Kette aus Segmenten
  { const NR = 16, NS = 12; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NR * NS + 1) * 3), 3)); const idx = [];
    for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS; idx.push(a, a + NS, b, b, a + NS, b + NS); } for (let j = 0; j < NS; j++) idx.push((NR - 1) * NS + j, NR * NS, (NR - 1) * NS + (j + 1) % NS); g.setIndex(idx);
    o.tailG = g; o.tailNR = NR; o.tailNS = NS; const t = mesh(g, legM, o.body); t.frustumCulled = false; o.tailMesh = t; }
  // Beine (IK) – Knochen mit variabler Länge und Dicke
  const sphG = new THREE.SphereGeometry(1, 16, 12);
  const cap = (t, e) => Math.sqrt(1 - Math.pow(1 - Math.min(1, t / e), 2));
  const lathe = f => { const pts = []; for (let i = 24; i >= 0; i--) { const t = i / 24; pts.push(new THREE.Vector2(Math.max(1e-3, f(t) * cap(t, 0.12) * cap(1 - t, 0.1)), -t)); } const g = new THREE.LatheGeometry(pts, 18); paintN(g, (c, x, y, z, nx, ny, nz) => { const v = 0.95 + 0.1 * fbm(x * 9, y * 9, z * 9, 2); c.setRGB(v, v, v); }); return g; };
  const PROF = { fu: t => 1.0 - 0.32 * t + 0.18 * Math.sin(Math.PI * clamp(t * 1.4)), fl: t => 1.0 - 0.45 * t + 0.12 * Math.sin(Math.PI * clamp(t * 2)), hu: t => 1.0 - 0.45 * t + 0.1 * Math.sin(Math.PI * clamp(t * 1.6)), hl: t => 1.0 - 0.5 * t + 0.14 * Math.sin(Math.PI * clamp(t * 2.2)), lo: t => 1.0 - 0.15 * t };
  const segG = {}; for (const k in PROF) segG[k] = lathe(PROF[k]);
  const seg = (k, m) => { const g = new THREE.Group(); o.root.add(g); const c = mesh(segG[k], m, g); return { g, c }; };
  const segM = new THREE.MeshStandardMaterial({ vertexColors: true, color: tint, roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }); o.segM = segM;
  o.legs = [];
  for (const [front, s] of [[1, -1], [1, 1], [0, -1], [0, 1]]) { const L = { front, s }; L.u = seg(front ? 'fu' : 'hu', legM); L.l = seg(front ? 'fl' : 'hl', legM); L.k = seg('lo', lowM);
    L.paw = new THREE.Group(); o.root.add(L.paw); L.pawIn = new THREE.Group(); L.paw.add(L.pawIn);
    { const pd = mesh(sphG, lowM, L.pawIn); pd.position.set(0, 0.032, 0.008); pd.scale.set(0.048, 0.038, 0.06); L.claws = [];
      for (let t = 0; t < (kind === 'bear' ? 5 : 4); t++) { const nT = kind === 'bear' ? 5 : 4; const a = lerp(-0.62, 0.62, t / (nT - 1)); const toe = mesh(sphG, lowM, L.pawIn); toe.position.set(Math.sin(a) * 0.04, 0.022, 0.05 + Math.cos(a) * 0.018); toe.scale.set(0.017, 0.022, 0.022);
        const cw = mesh(new THREE.ConeGeometry(0.006, kind === 'bear' ? 0.04 : 0.022, 6), cClawM, L.pawIn); cw.position.set(Math.sin(a) * 0.045, 0.012, 0.072 + Math.cos(a) * 0.018); cw.rotation.x = Math.PI / 2 + 0.5; L.claws.push(cw); } }
    o.legs.push(L); }
  o.mats = [hm, legM, lowM]; return o; }
const setBone2 = (B, a, b, r, ext = 0.12) => { const d = b.clone().sub(a); const len = d.length(); B.g.position.copy(a).addScaledVector(d, -ext * 0.5 / Math.max(len, 1e-3) * len * 0); B.g.quaternion.setFromUnitVectors(_Y, d.normalize()); B.c.position.y = len * ext * 0.5; B.c.scale.set(r * 0.82, len * (1 + ext), r); return len; };
// Pose. m: Wolf(0) → Bärenhund(1); arm: dicke Vorderbeine; paw: Pfotenbreite; tail: Schwanzlänge; molar: flache Backenzähne
function poseCarn(o, { pos = V(0, 0, 0), yaw = 0, s = 1, walk = 0, stride = 0, gait = 'walk', neck = -0.35, head = 0.35, headY = 0, headR = 0, jaw = 0, ear = 0, crouch = 0, jump = 0, pitch = 0, roll = 0, feet = null, T = 0, vis = true, m = 1, arm = 1, paw = 1, tail = 1, molar = 1, tailUp = 0, blink = 0, lean = 0 } = {}) {
  o.root.visible = vis; if (!vis) return; o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const bear = o.kind === 'bear', leo = o.kind === 'leo'; if (bear) { m = 1; } if (leo) { m = 0; arm = 0; paw = 0.5; molar = 0; }
  o.morphs.forEach(x => { if (x.morphTargetInfluences) x.morphTargetInfluences[0] = m; });
  if (!bear && !leo) { o.tint.copy(TINT.wolf).lerp(TINT.amph, m); o.mats.forEach(mt => mt.color.copy(o.tint)); o.legM.color.multiplyScalar(0.66); o.lowM.color.multiplyScalar(lerp(0.75, 0.5, m)); }
  const legK = bear ? 0.92 : leo ? 0.88 : lerp(1.1, 0.96, m); const H = 0.6 * legK;
  const G2 = GAITS[gait]; const breath = Math.sin(T * 2.2) * 0.004; const bob = stride > 0 ? G2.bob * Math.abs(Math.cos(walk * Math.PI * 2 * (gait === 'trot' ? 1 : 2))) : 0;
  o.body.position.set(0, H - crouch * H * 0.55 - bob + breath, 0); o.body.rotation.set(pitch + (stride > 0 ? 0.012 * Math.sin(walk * Math.PI * 4) : 0) - crouch * 0.04, 0, roll);
  o.neck.rotation.set(neck + crouch * 0.25 + (stride > 0 ? 0.04 * Math.sin(walk * Math.PI * 4) : 0), headY * 0.45, 0); o.head.rotation.set(head, headY * 0.55, headR); o.jaw.rotation.x = jaw * 0.55;
  o.mouthIn.visible = jaw > 0.02; { const op = Math.max(0, jaw) * 0.55, zt0 = o.cav.userData.z; o.cav.visible = op > 0.01; o.cav.scale.set(0.04, 0.008 + op * zt0 * 0.42, zt0 * 0.42); o.cav.position.set(0, -0.058 - op * zt0 * 0.2, zt0 * 0.38); }
  o.ears.forEach(g => { const sd = g.userData.s; const e = g.userData.e; if (bear) e.scale.set(0.034, 0.03, 0.014); else if (leo) e.scale.set(0.03, 0.026, 0.012); else e.scale.set(lerp(0.036, 0.032, m), lerp(0.05, 0.034, m), 0.012); g.rotation.set(-0.15 + 0.2 * ear, sd * 0.2, -sd * (0.25 + 0.4 * ear) + 0.05 * Math.sin(T * 1.5 + sd)); });
  o.eyes.forEach(e => e.scale.y = Math.max(0.1, 1 - blink));
  const mol = bear ? 1 : molar; const ms = 0.55 * (1 - mol); o.teeth.molUpS.forEach(t => t.scale.set(ms, ms, ms * 1.6)); o.teeth.molLoS.forEach(t => t.scale.set(ms, ms, ms * 1.6)); [...o.teeth.molUpF, ...o.teeth.molLoF].forEach(t => { t.visible = mol > 0.02; t.scale.set(lerp(0.4, 1, mol), mol, lerp(0.4, 1, mol)); });
  // Schwanz (glatte, verjüngte Röhre)
  { const NR = o.tailNR, NS = o.tailNS; const Lt = bear ? 0.1 : leo ? (o.short ? 0.16 : 0.9) : lerp(0.4, 0.62, m) * lerp(0.72, 1, tail); const r0 = bear ? 0.06 : leo ? (o.short ? 0.05 : 0.062) : lerp(0.045, 0.07, m) * lerp(0.8, 1, tail), r1 = bear ? 0.03 : leo ? (o.short ? 0.035 : 0.058) : lerp(0.04, 0.022, m);
    let p = V(0, bear ? 0.08 : 0.07, -0.56), a = bear ? 0.3 : -0.6 + tailUp; const pts = [], dirs = [];
    for (let k = 0; k < NR; k++) { const u = k / (NR - 1); const sw = (bear ? 0 : 0.16) * Math.sin(T * 2.1 - u * 2) * u + (stride > 0 ? 0.1 * Math.sin(walk * Math.PI * 4 - u * 2) * u : 0); a -= (bear ? 0.05 : leo ? (u < 0.55 ? 0.06 : -0.11) : 0.11 - tailUp * 0.12); const d = V(Math.sin(sw) * Math.cos(a), Math.sin(a), -Math.cos(sw) * Math.cos(a)).normalize(); pts.push(p.clone()); dirs.push(d); p = p.clone().addScaledVector(d, Lt / (NR - 1)); }
    const pa = o.tailG.attributes.position; let w = 0; const up = V(0, 1, 0);
    for (let k = 0; k < NR; k++) { const u = k / (NR - 1); const d = dirs[k]; const ax = V().crossVectors(d, up).normalize(), ay = V().crossVectors(ax, d).normalize();
      const bushy = bear ? 1 : lerp(1 + 0.35 * Math.sin(Math.PI * clamp(u * 1.1)), 1, m); let r = lerp(r0, r1, Math.pow(u, 0.8)) * bushy; if (k === 0) r *= 0.9;
      for (let j = 0; j < NS; j++) { const an = j / NS * Math.PI * 2; const q = pts[k].clone().addScaledVector(ax, Math.cos(an) * r).addScaledVector(ay, Math.sin(an) * r); pa.setXYZ(w++, q.x, q.y, q.z); } }
    const tip = pts[NR - 1].clone().addScaledVector(dirs[NR - 1], r1 * 0.8); pa.setXYZ(w, tip.x, tip.y, tip.z); pa.needsUpdate = true; o.tailG.computeVertexNormals(); o.tailG.computeBoundingSphere(); }
  // Beine
  o.root.updateMatrixWorld(true); const bm = new THREE.Matrix4().compose(o.body.position, o.body.quaternion, V(1, 1, 1));
  const th = bear ? 1.35 : lerp(0.95, 1.15, m); const armK = bear ? 1.25 : lerp(1, 1.45, arm * m), pawK = bear ? 1.5 : lerp(0.9, 1.55, paw * m);
  o.legs.forEach((L, i) => { const fr = L.front; const sx = L.s * (fr ? 0.11 : 0.105) * (bear ? 1.15 : lerp(0.8, 1, m));
    const Jl = fr ? V(sx, -0.05, 0.33) : V(sx, 0.0, -0.4); const J = Jl.applyMatrix4(bm);
    const a = (fr ? 0.27 : 0.29) * legK, b = (fr ? 0.26 : 0.27) * legK, cL = (fr ? 0.07 : (bear ? 0.13 : 0.15)) * legK;
    let F = V(L.s * (fr ? 0.12 : 0.11) * (bear ? 1.2 : lerp(0.85, 1.05, m)), 0, fr ? 0.36 : -0.46); let c = fr ? 0.12 : (bear ? -1.0 : lerp(-0.35, -0.7, m)), lift = 0;
    if (stride > 0) { const u = ((walk + G2.ph[i]) % 1 + 1) % 1; if (u < G2.duty) F.z += stride * (0.5 - u / G2.duty); else { const v = (u - G2.duty) / (1 - G2.duty); F.z += stride * (-0.5 + ease(v)); lift = Math.sin(Math.PI * v); F.y += G2.lift * lift; } }
    if (crouch > 0) { F.z += (fr ? 0.2 : -0.06) * crouch; if (!fr) c = lerp(c, -1.35, crouch); else c = lerp(c, -1.2, crouch * 0.9); }
    if (jump > 0) { const k = Math.sin(Math.PI * clamp(jump)); const Jt = fr ? V(sx, -0.05, 0.75) : V(sx, -0.25, -0.85); F.lerp(Jt.applyMatrix4(bm), k); c = lerp(c, fr ? -1.2 : 0.9, k); }
    if (feet && feet[i]) F.add(feet[i]); if (lean && fr) F.z += lean;
    c += (fr ? 0.9 : 0.6) * lift; const P = F.clone().add(V(0, 0.03, 0)); const Wp = P.clone().add(V(0, Math.cos(c) * cL, Math.sin(c) * cL));
    const K = ik(J, Wp, a, b, fr ? 1 : -1);
    const rU = (fr ? 0.07 * armK : 0.105) * th, rL = (fr ? 0.05 * armK * armK : 0.058) * th, rK = (fr ? 0.03 * armK : 0.028) * th;
    setBone2(L.u, J, K, rU, 0.4); setBone2(L.l, K, Wp, rL, 0.36); setBone2(L.k, Wp, P, rK, 0.4);
    L.paw.position.copy(F); L.paw.rotation.set(-0.9 * lift + (crouch > 0 && fr ? 0 : 0), 0, 0); L.pawIn.scale.set(pawK * th, lerp(1.0, 1.35, m), pawK * th * 0.85 + 0.1); L.claws.forEach(cw => cw.scale.setScalar(bear ? 1 : lerp(1, 1.3, m))); });
}
const carnHead = (o, z = 0.2, y = 0) => { o.root.updateMatrixWorld(true); return o.head.localToWorld(V(0, y, z)); };
const carnBody = (o, z = 0, y = 0) => { o.root.updateMatrixWorld(true); return o.body.localToWorld(V(0, y, z)); };
const carnPaw = (o, i) => { o.root.updateMatrixWorld(true); return o.legs[i].paw.getWorldPosition(V(0, 0, 0)); };
