// ---------- Markhor (aus dem Reh-Grundmodell umgebaut) ----------
const hornTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 7) { g.fillStyle = `rgba(30,30,30,${0.35 + 0.3 * Math.random()})`; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y + 3, w, 2); } }, 1);
const hornM = new THREE.MeshStandardMaterial({ color: 0x5e5246, roughness: 0.7, map: hornTex, bumpMap: hornTex, bumpScale: 3 });
const maneM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, bumpMap: furTex, bumpScale: 2 });
const padM = new THREE.MeshStandardMaterial({ color: 0x5a4a44, roughness: 0.95, bumpMap: scaleTex, bumpScale: 2 });
// Horn: kurzes Säbelhorn (Ziege) ⇄ Korkenzieher (Markhor), als Morph
function hornGeo(s) { const R = 60, SD = 10; const tw = t => { const L = 1.0, a = s * t * Math.PI * 2 * 2.3; const r = 0.02 + 0.09 * t; const ax = V(s * 0.28 * t, 0.85 * t, -0.3 * t).multiplyScalar(L); return ax.add(V(Math.cos(a) * r * s, 0, Math.sin(a) * r)); };
  const sc = t => V(s * 0.05 * t, 0.17 * Math.sin(t * 1.2), -0.2 * t - 0.06 * t * t);
  const rf = u => [0.034 * Math.pow(1 - u, 0.85) + 0.003, 0.024 * Math.pow(1 - u, 0.85) + 0.003];
  const N = 14; const A = sweep([...Array(N)].map((_, i) => sc(i / (N - 1))), rf, R, SD), B = sweep([...Array(N * 3)].map((_, i) => tw(i / (N * 3 - 1))), u => [0.042 * Math.pow(1 - u, 0.8) + 0.003, 0.03 * Math.pow(1 - u, 0.8) + 0.003], R, SD);
  const d = new Float32Array(A.attributes.position.count * 3); for (let i = 0; i < d.length; i++) d[i] = B.attributes.position.array[i] - A.attributes.position.array[i];
  A.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; A.morphTargetsRelative = true; return A; }
const HORN = { '-1': hornGeo(-1), '1': hornGeo(1) };
const maneCone = (() => { const g = new THREE.ConeGeometry(1, 1, 12, 4); g.rotateX(Math.PI); g.translate(0, -0.5, 0); return paintN(g, (c, x, y, z) => { c.set(0xe4dccb).lerp(new THREE.Color(0x8a8070), clamp(-y * 0.9) * 0.45); }); })();
function makeGoat(kind = 'mark') { const o = makeDeer(kind); o.goat = kind;
  o.body.children[0].scale.set(1.38, 1.3, 0.9); o.legs.forEach(L => { L.u.scale.set(1.45, 1, 1.45); L.l.scale.set(1.5, 1, 1.5); L.k.scale.set(1.6, 1, 1.6); L.hoof.scale.set(1.3, 1.2, 1.2); }); o.neck.children[0].scale.set(1.45, 1.35, 0.85); o.neck.position.set(0, 0.12, 0.38);
  o.head.children[0].scale.set(1.2, 1.15, 0.95); o.ears.forEach(g => g.scale.setScalar(0.75));
  o.horns = []; for (const s of [-1, 1]) { const h = mk(HORN[s], hornM, o.head); h.position.set(s * 0.028, 0.06, 0.01); h.morphTargetInfluences = [0]; o.horns.push(h); }
  // Bart und Mähne (Haarbüschel, hängen nach unten)
  o.mane = []; const r = rng(kind === 'mark' ? 61 : 62);
  const tuft = (parent, x, y, z, len, w) => { const m = mk(maneCone, maneM, parent); m.position.set(x, y, z); m.userData = { len, w, rx: (r() - 0.5) * 0.3, rz: (r() - 0.5) * 0.4 }; o.mane.push(m); };
  for (let i = 0; i < 44; i++) { const t = i / 43; tuft(o.neck, (r() - 0.5) * 0.11, -0.05 + t * 0.02 + r() * 0.02, -0.02 + t * 0.32, 0.16 + 0.2 * (1 - t) + r() * 0.08, 0.055 + r() * 0.02); }
  for (let i = 0; i < 40; i++) tuft(o.body, (r() - 0.5) * 0.24, -0.06 - r() * 0.05, 0.26 + r() * 0.18, 0.26 + r() * 0.14, 0.065 + r() * 0.02);
  for (let i = 0; i < 8; i++) tuft(o.head, (r() - 0.5) * 0.04, -0.045, 0.1 + r() * 0.06, 0.1 + r() * 0.05, 0.016);
  for (const s of [-1, 1]) for (const back of [0, 1]) for (let i = 0; i < 5; i++) tuft(o.body, s * (0.1 + r() * 0.05), 0.0 - r() * 0.05, back ? -0.33 + r() * 0.06 : 0.26 + r() * 0.06, 0.12 + r() * 0.06, 0.04);
  // Kletterhufe: weiche Ballen
  o.pads = []; o.legs.forEach(L => { const p = mk(new THREE.SphereGeometry(1, 12, 8), padM, L.hoof, false); p.position.set(0, 0.006, 0.006); p.scale.set(0.014, 0.006, 0.02); o.pads.push(p); L.halves = L.hoof.children.filter(c => c.geometry && c.geometry.type === 'SphereGeometry' && c.scale.z > 0.02 - 1e-4 && c.scale.x < 0.01); });
  o.matBase = o.mats.map(m => m.color.clone()); return o; }
// zusätzliche Parameter: horn 0..1 (Korkenzieher), hornL (Länge), mane 0..1, hoof 0..1 (Kletterhuf), camo 0..1 (steingrau)
function poseGoat(o, p = {}) { poseDeer(o, p); if (!o.root.visible) return; const hn = p.horn !== undefined ? p.horn : 1; const fem = o.goat === 'fem';
  o.horns.forEach(h => { h.morphTargetInfluences[0] = fem ? 0 : hn; h.scale.setScalar(fem ? 0.75 : lerp(1, 0.85, hn) * (p.hornL || 1)); });
  o.ears.forEach(g => { const sd = g.userData.s; g.rotation.set(0.1, sd * 0.2, -sd * (1.25 + 0.1 * Math.sin((p.T || 0) * 1.3 + sd))); });
  const mn = fem ? 0.15 : (p.mane !== undefined ? p.mane : 1); const sw = Math.sin((p.T || 0) * 1.7) * 0.06;
  o.mane.forEach(m => { const u = m.userData; m.visible = mn > 0.02; m.scale.set(u.w, Math.max(1e-3, u.len * lerp(0.25, 1, mn)), u.w); m.rotation.set(u.rx + sw - (p.pitch || 0) * 0.3, 0, u.rz); });
  const hf = p.hoof || 0; o.legs.forEach(L => { L.halves.forEach(h => { const sx = Math.sign(h.position.x); h.position.x = sx * lerp(0.009, 0.014, hf); h.rotation.y = sx * 0.25 * hf; }); });
  o.pads.forEach(pd => { pd.visible = hf > 0.02; pd.scale.set(0.014 * hf + 1e-3, 0.007, 0.02); });
  const c = p.camo !== undefined ? p.camo : 1; o.mats.forEach((m, i) => m.color.copy(o.matBase[i]).multiply(new THREE.Color(lerp(1, 0.86, c), lerp(1, 0.88, c), lerp(1, 0.94, c))));
}
const goatHead = (o, z = 0.2, y = 0) => deerHead(o, z, y), goatBody = (o, z = 0, y = 0) => deerBody(o, z, y);
const goatHoof = (o, i) => { o.root.updateMatrixWorld(true); return o.legs[i].hoof.getWorldPosition(V(0, 0, 0)); };
const hornTip = (o, i) => { o.root.updateMatrixWorld(true); const h = o.horns[i]; const pa = h.geometry.attributes.position, d = h.geometry.morphAttributes.position[0]; const k = pa.count - 1; const inf = h.morphTargetInfluences[0]; return h.localToWorld(V(pa.getX(k) + d.getX(k) * inf, pa.getY(k) + d.getY(k) * inf, pa.getZ(k) + d.getZ(k) * inf)); };
