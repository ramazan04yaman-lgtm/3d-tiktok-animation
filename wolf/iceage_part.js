// ---------- Eiszeit-Tiere: Schreckenswolf, Säbelzahnkatze, Bison, Knochen ----------
// Schreckenswolf = Wolf-Modell, m 0 (Grauwolf) … 0.45 (Schreckenswolf); fang: Zahngröße
function makeWolf() { const o = makeCarn('amph'); o.teethBase = [...o.teeth.up, ...o.teeth.lo].map(t => t.scale.clone()); return o; }
function poseWolf(o, p = {}) { poseCarn(o, Object.assign({ arm: 0.4, paw: 0.5, tail: 1, molar: 0 }, p)); if (!o.root.visible) return; const f = lerp(1, 1.7, p.fang || 0); [...o.teeth.up, ...o.teeth.lo].forEach((t, i) => t.scale.copy(o.teethBase[i]).multiplyScalar(f)); }
// Säbelzahnkatze (Smilodon): Leopard-Basis, ohne Rosetten, Stummelschwanz, Säbelzähne
const sabreM = new THREE.MeshStandardMaterial({ color: 0xf0e6cc, roughness: 0.35 });
function makeSmilo() { const o = makeCarn('leo'); o.short = true; o.mats.forEach(m => m.color.set(0xc09060)); if (o.segM) o.segM.color.set(0xc09060);
  o.body.children[0].scale.set(1.22, 1.15, 0.95); o.neck.children[0].scale.set(1.25, 1.2, 1);
  o.teeth.up.forEach(t => t.visible = false); o.sabres = [];
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.032, -0.05, 0.135); o.head.add(g); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.004, -0.09, -0.03, -0.17); sh.quadraticCurveTo(-0.012, -0.09, -0.02, 0); sh.lineTo(0, 0);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 12 }); geo.translate(0, 0, -0.004); geo.rotateY(-Math.PI / 2); const m = new THREE.Mesh(geo, sabreM); m.castShadow = true; g.add(m); o.sabres.push(g); }
  return o; }
function poseSmilo(o, p = {}) { poseCarn(o, Object.assign({ s: 1.45 }, p)); if (!o.root.visible) return; o.mats.forEach(m => m.color.set(0xc09060)); const tl = p.sabre || 1; o.sabres.forEach(g => g.scale.set(1.7, 1.2 * tl, 1.3)); }
// Bison (aus dem Reh-Grundmodell): Buckel, zotteliges Vorderteil, kurze Hörner
const bisonFurM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, bumpMap: furTex, bumpScale: 3 });
const shagCone = (() => { const g = new THREE.ConeGeometry(1, 1, 10, 3); g.rotateX(Math.PI); g.translate(0, -0.5, 0); return paintN(g, (c, x, y) => { c.set(0x3a2618).lerp(new THREE.Color(0x24160e), clamp(-y)); }); })();
const shagM2 = new THREE.MeshStandardMaterial({ color: 0x5a3c24, roughness: 1, bumpMap: furTex, bumpScale: 3 });
const bHornM = new THREE.MeshStandardMaterial({ color: 0x1c1814, roughness: 0.45 });
function makeBison() { const o = makeDeer('bison'); o.body.children[0].scale.set(1.5, 1.45, 1.15); o.neck.children[0].scale.set(1.9, 1.9, 0.8); o.neck.position.set(0, 0.06, 0.36); o.head.children[0].scale.set(2.1, 2.0, 1.15); o.head.position.y -= 0.03; o.ears.forEach(g => g.scale.setScalar(0.6));
  o.legs.forEach(L => { L.u.scale.set(1.6, 1, 1.6); L.l.scale.set(1.6, 1, 1.6); L.k.scale.set(1.8, 1, 1.8); L.hoof.scale.set(1.5, 1.3, 1.4); });
  const hump = new THREE.Mesh(paintN(new THREE.SphereGeometry(1, 24, 16), (c, x, y) => c.set(0x4a3020).lerp(new THREE.Color(0x2a1a10), clamp(-y))), bisonFurM); hump.position.set(0, 0.15, 0.26); hump.scale.set(0.24, 0.27, 0.34);
  const cape = new THREE.Mesh(paintN(new THREE.SphereGeometry(1, 24, 16), (c, x, y) => c.set(0x5a3c24).lerp(new THREE.Color(0x2e1d12), clamp(-y * 1.3))), bisonFurM); cape.position.set(0, 0.02, 0.3); cape.scale.set(0.26, 0.3, 0.26); cape.castShadow = true; o.body.add(cape); hump.castShadow = true; o.body.add(hump);
  const r = rng(81); for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(shagCone, bisonFurM); m.castShadow = true; const on = i < 26 ? o.neck : o.body; m.material = shagM2; if (i < 26) m.position.set((r() - 0.5) * 0.18, -0.02 + r() * 0.12, r() * 0.28); else m.position.set((r() - 0.5) * 0.3, 0.05 + r() * 0.15, 0.15 + r() * 0.25); m.scale.set(0.06 + r() * 0.03, 0.14 + r() * 0.12, 0.06 + r() * 0.03); m.rotation.set((r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4); on.add(m); }
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(shagCone, bisonFurM); m.position.set((r() - 0.5) * 0.05, -0.05, 0.08 + r() * 0.08); m.scale.set(0.025, 0.1 + r() * 0.05, 0.025); o.head.add(m); }
  for (const s of [-1, 1]) { const h = mk(sweep([V(0, 0, 0), V(s * 0.05, 0.01, 0), V(s * 0.085, 0.05, 0.01), V(s * 0.09, 0.09, 0.02)], u => [0.018 * (1 - 0.8 * u) + 0.002, 0.018 * (1 - 0.8 * u) + 0.002], 14, 8), bHornM, o.head); h.position.set(s * 0.06, 0.05, 0.0); }
  o.tail.scale.set(0.6, 2.5, 0.6); return o; }
// Knochen (Oberschenkel) und Schädel für die Teergrube
const fossilM = new THREE.MeshStandardMaterial({ color: 0x9a7a56, roughness: 0.6 }), fossilM2 = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.7 });
function makeBone(parent, m = fossilM) { const g = new THREE.Group(); parent.add(g); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 10), m); c.rotation.z = Math.PI / 2; g.add(c); for (const x of [-0.26, 0.26]) for (const z of [-0.03, 0.03]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), m); k.position.set(x, 0, z); g.add(k); } g.traverse(q => { if (q.isMesh) q.castShadow = true; }); return g; }
const skullGeo = (() => { const g = new THREE.SphereGeometry(1, 16, 12); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setZ(i, z * (z > 0 ? 2.2 : 1)); p.setY(i, p.getY(i) * (z > 0.3 ? 0.6 : 1)); } g.computeVertexNormals(); g.scale(0.09, 0.08, 0.09); return g; })();
