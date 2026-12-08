// Shot library: each shot builds a scene and returns update(u, t) (+ optional overlay)
import * as THREE from 'three';
import * as L from './lib.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const LARRY = { skin: 0xf1b78f, shirt: 0xe8472f, sleeve: 0xe8472f, pants: 0x3e5a87, hair: 0x5b3a1f };
const FRIEND1 = { skin: 0xc68a5e, shirt: 0x2e9e5b, pants: 0x3d3d3d, hair: 0x1d1d1d, mustache: false };
const FRIEND2 = { skin: 0xf6c9a5, shirt: 0xf2c230, pants: 0x6b4f35, hair: 0xc9952b, mustache: false };
const COP = { skin: 0xe2a77f, shirt: 0x1f3a6b, pants: 0x1a2a4a, hair: 0x2a2a2a, badge: true, mustache: true };

export let ENV = null; export function setEnv(e) { ENV = e; }
const easeOut = u => 1 - Math.pow(1 - u, 3);
function cam(ctx, p0, p1, t0, t1, u, fov = 50, eo = false) {
  const e = eo ? easeOut(u) : ease(u); ctx.camera.fov = fov; ctx.camera.updateProjectionMatrix();
  ctx.camera.position.copy(p0).lerp(p1, e);
  const T = ctx.T, h = ctx.hand ?? 1, d = ctx.camera.position.distanceTo(t0) * 0.006 + 0.004;
  ctx.camera.position.x += (Math.sin(T * 1.9) + 0.5 * Math.sin(T * 4.3 + 2)) * d * h; ctx.camera.position.y += (Math.sin(T * 1.6 + 1) + 0.5 * Math.sin(T * 3.7)) * d * h;
  ctx.camera.lookAt(t0.clone().lerp(t1, e));
  ctx.camera.rotateZ((Math.sin(T * 1.3) * 0.006 + (ctx.roll ?? 0)) * h);
}
function orbit(ctx, tg, r0, r1, a0, a1, y0, y1, u, fov = 50) {
  const e = ease(u), r = r0 + (r1 - r0) * e, a = a0 + (a1 - a0) * e, y = y0 + (y1 - y0) * e;
  const p = V(tg.x + Math.sin(a) * r, y, tg.z + Math.cos(a) * r); cam(ctx, p, p, tg, tg, u, fov);
}
let SUNTEX = null;
function sun(scene, dir, col = '#fff6d8', size = 260) {
  if (!SUNTEX) SUNTEX = L.canvasTex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,250,220,1)'); r.addColorStop(0.3, 'rgba(255,230,170,0.35)'); r.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: SUNTEX, color: col, fog: false, depthWrite: false, transparent: true }));
  sp.position.copy(V(...dir).normalize().multiplyScalar(900)); sp.scale.setScalar(size); scene.add(sp); return sp;
}
function lights(scene, o = {}) {
  if (ENV) scene.environment = ENV;
  scene.add(new THREE.HemisphereLight(o.sky ?? 0xcfe6ff, o.ground ?? 0x5a7a3a, (o.hi ?? 1.1) * 0.75));
  const dir = o.dir ?? [6, 10, 7];
  const s = new THREE.DirectionalLight(o.sun ?? 0xfff1d6, o.si ?? 2.6); s.position.set(...dir); s.castShadow = true;
  s.shadow.mapSize.set(2048, 2048); const c = s.shadow.camera; const r = o.sr ?? 6; c.left = c.bottom = -r; c.right = c.top = r; c.near = 0.5; c.far = 60; s.shadow.bias = -0.0004; s.shadow.normalBias = 0.02;
  if (o.target) { s.target.position.copy(o.target); scene.add(s.target); s.position.add(o.target); }
  scene.add(s);
  const rim = new THREE.DirectionalLight(o.rim ?? 0xd6e8ff, o.ri ?? 1.3); rim.position.set(-dir[0], dir[1] * 0.5 + 2, -dir[2]); if (o.target) { rim.target.position.copy(o.target); scene.add(rim.target); rim.position.add(o.target); } scene.add(rim);
  if (o.sunSprite !== false) sun(scene, dir, o.sunCol);
  return s;
}
function garden(scene, o = {}) {
  scene.background = L.skyTex('#2f86e0', '#8cc4f2', '#e3f1fb');
  scene.fog = new THREE.Fog(0xd6e9f8, 60, 420);
  const gr = L.mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: L.grassTex(), roughness: 1, envMapIntensity: 0.3 }), 0, 0, 0, scene); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  L.reseed(21); scene.add(L.makeGrass(o.grassN ?? 4500, 11, o.gx ?? 0, o.gz ?? 0));
  const h = L.makeHouse(); h.position.set(o.hx ?? -3, 0, o.hz ?? -9); scene.add(h);
  const f = L.makeFence(40); f.position.set(0, 0, -14); scene.add(f); scene.add(L.makeFlowers(36, -14, 14, -13.6));
  for (let i = 0; i < 4; i++) { const n = L.makeHouse([0xd8e3ee, 0xf1e1c6, 0xe6d0d0][i % 3], [0x4a4f5a, 0x7a3a2a][i % 2]); n.position.set(-30 + i * 18, 0, -26); scene.add(n); }
  for (const [x, z, s] of [[6, -7, 1.2], [-11, -5, 1], [13, -16, 1.4], [-18, -17, 1.3], [9, 4, 1], [-8, 9, 1.1], [16, -2, 1.2]]) { const t = L.makeTree(s); t.position.set(x, 0, z); scene.add(t); }
  if (o.jeep !== false) { const j = L.makeJeep(); j.position.set(o.jx ?? 6.5, 0, o.jz ?? -3.5); j.rotation.y = 0.6; scene.add(j); }
  const mb = L.makeMailbox(); mb.position.set(4.2, 0, 3.5); scene.add(mb);
  L.reseed(33); scene.add(L.makeBirds(5, V(-12, 14, -30)));
  for (let i = 0; i < 6; i++) { const c = L.makeCloud(6 + L.RNG() * 5); c.position.set(-160 + i * 60 + L.RNG() * 20, 45 + L.RNG() * 25, -200 - L.RNG() * 60); scene.add(c); }
  const hl = L.makeHills(); scene.add(hl);
  return lights(scene, o);
}
function highSky(scene, o = {}) {
  scene.background = L.skyTex(o.top ?? '#1a63c9', o.mid ?? '#7fb6ec', o.bot ?? '#d6e8f7');
  scene.fog = new THREE.Fog(new THREE.Color(o.fog ?? 0xbcd6ef), 300, 3500);
  const gr = L.mesh(new THREE.PlaneGeometry(20000, 20000), new THREE.MeshStandardMaterial({ map: L.cityTex(), roughness: 1, envMapIntensity: 0.2 }), 0, o.alt ?? -1200, 0, scene); gr.rotation.x = -Math.PI / 2;
  gr.material.map.repeat.set(40, 40);
  L.reseed(o.seed ?? 3);
  for (let i = 0; i < (o.near === false ? 0 : 18); i++) { const c = L.makeCloud(1.5 + L.RNG() * 3); const a = L.RNG() * 6.28, d = 22 + L.RNG() * 80; c.position.set(Math.cos(a) * d, -25 + L.RNG() * 30, Math.sin(a) * d); scene.add(c); }
  for (let i = 0; i < 26; i++) { const c = L.makeCloud(8 + L.RNG() * 8); const a = L.RNG() * 6.28, d = 60 + L.RNG() * 300; c.position.set(Math.cos(a) * d, -70 - L.RNG() * 30, Math.sin(a) * d); c.scale.y *= 0.4; scene.add(c); }
  const hl = L.makeHills(); hl.position.y = (o.alt ?? -1200); hl.scale.setScalar(6); scene.add(hl);
  if (o.streaks !== false) scene.add(L.makeWindStreaks(30, 7));
  const s = lights(scene, { sky: 0xdcecff, ground: 0x9fb0c0, hi: 1.3, si: 2.8, ...o }); return s;
}
function flyer(scene, expr = 'grin', pose = 'sit', n = 45) {
  const g = new THREE.Group(); scene.add(g); const rig = new THREE.Group(); g.add(rig);
  const ch = L.makeChair(); rig.add(ch);
  const lr = L.makeGuy(LARRY); lr.pose(pose); lr.expr(expr); lr.g.position.set(0, -0.16, -0.08); rig.add(lr.g);
  L.reseed(11); const b = L.makeBalloons(n); rig.add(b.g);
  L.tick((t, T) => { rig.rotation.z = Math.sin(T * 1.1) * 0.035 * L.WIND.v; rig.rotation.x = Math.sin(T * 0.8 + 1) * 0.03 * L.WIND.v; rig.rotation.y = Math.sin(T * 0.5) * 0.06;
    if (!lr.noLegs) lr.legs.forEach((l, i) => { l.knee.rotation.x = 1.45 + Math.sin(T * 3.2 + i * 2) * 0.14; l.hip.rotation.x = -1.5 + Math.sin(T * 2.1 + i) * 0.05; }); });
  return { g, lr, b, ch, rig };
}
function guy(scene, P, x, y, z, ry = 0) { const c = L.makeGuy(P); c.g.position.set(x, y, z); c.g.rotation.y = ry; scene.add(c.g); return c; }
function popIn(obj, u, at = 0) { const k = clamp((u - at) * 6); const s = k < 1 ? Math.sin(k * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) * k : 1; obj.scale.setScalar(Math.max(0.001, s)); }
function talk(c, t, e = 'shock') { c.expr(e, 0.5 + 0.5 * Math.abs(Math.sin(t * 14))); }
function flail(c, t, k = 1) { c.arms[0].sh.rotation.set(Math.sin(t * 11) * 0.5 * k, 0, -2.2 + Math.sin(t * 9) * 0.5 * k); c.arms[1].sh.rotation.set(Math.cos(t * 10) * 0.5 * k, 0, 2.2 + Math.cos(t * 8) * 0.5 * k); c.arms[0].el.rotation.z = -0.4 + Math.sin(t * 13) * 0.4; c.arms[1].el.rotation.z = 0.4 + Math.cos(t * 12) * 0.4; }
function tremble(c, t, k = 1) { c.head.rotation.z = Math.sin(t * 47) * 0.02 * k; c.head.rotation.y = Math.sin(t * 31) * 0.02 * k; }
function sweat(c) { const d = L.mesh(L.sph(0.03, 12), L.mat(0x9fd8ff, { r: 0.05, phys: true, cc: 1, env: 1.2 }), 0.26, 0.15, 0.2, c.head); d.scale.set(0.8, 1.3, 0.8); return t => { const k = (t * 0.9) % 1; d.position.set(0.27, 0.15 - k * 0.3, 0.2); d.visible = k < 0.95; }; }
const CAPHAT = (c, col = 0x1f3a6b) => { L.mesh(L.cyl(0.32, 0.36, 0.16), col, 0, 0.32, 0, c.head); L.mesh(L.box(0.5, 0.04, 0.22), 0x111111, 0, 0.25, 0.28, c.head); L.mesh(L.box(0.07, 0.07, 0.02), L.mat(0xf5c542, { m: 0.8, r: 0.3 }), 0, 0.33, 0.33, c.head); };
const REPORTER = { skin: 0xf3c7a8, shirt: 0x2a2f3a, sleeve: 0x2a2f3a, pants: 0x2a2f3a, hair: 0xa85a2a, mustache: false, tie: 0xb31b1b };
const PILOT = { skin: 0xe9b48c, shirt: 0xffffff, pants: 0x222222, hair: 0x888888, tie: 0x1d2a44 };
function mic() { const m = new THREE.Group(); L.mesh(L.cyl(0.025, 0.02, 0.3), 0x222222, 0, 0, 0, m); L.mesh(L.sph(0.06), L.mat(0x555555, { r: 0.9, fab: true }), 0, 0.17, 0, m); L.mesh(L.box(0.08, 0.06, 0.08), 0xd62828, 0, 0.08, 0, m); return m; }

// ================= VIDEO 02 – Victor Lustig =================
const LUSTIG = { skin: 0xf0c8a8, shirt: 0x2f3440, sleeve: 0x2f3440, pants: 0x2f3440, hair: 0x161616, tie: 0x9b1d2a, suit: true, shoes: 0x111111, armSkin: false };
const POISSON = { skin: 0xf2b48e, shirt: 0x6b4a32, sleeve: 0x6b4a32, pants: 0x6b4a32, hair: 0x9a9a9a, suit: true, tie: 0x2a4a7a, belly: true, bignose: true, armSkin: false };
const WIFE = { skin: 0xf6cdb0, shirt: 0x2e7d6b, sleeve: 0x2e7d6b, pants: 0xf6cdb0, hair: 0x6a2e1e, female: true, dress: 0x2e7d6b, shoes: 0x5a1a1a };
const GENDARME = { skin: 0xe8b08a, shirt: 0x1d2a4a, sleeve: 0x1d2a4a, pants: 0x1d2a4a, hair: 0x333333, badge: true, armSkin: false };
const AGENT = { skin: 0xe2b090, shirt: 0xb59a6a, sleeve: 0xb59a6a, pants: 0x3a3a3a, hair: 0x4a3020, suit: true, tie: 0x222222, mustache: false, armSkin: false };
const DEALERS = [
  { skin: 0xe9b48c, shirt: 0x4a5a3a, pants: 0x4a5a3a, hair: 0x3a2a1a, suit: true, tie: 0x6a1a1a, armSkin: false, hat: 'bowler' },
  { skin: 0xc68a5e, shirt: 0x3a3f5a, pants: 0x3a3f5a, hair: 0x111111, suit: true, tie: 0xb38a2a, armSkin: false, mustache: false, hat: 'fedora' },
  { skin: 0xf3c7a8, shirt: 0x5a3a4a, pants: 0x5a3a4a, hair: 0xb07a3a, suit: true, tie: 0x2a5a2a, armSkin: false, hat: 'fedora' },
  { skin: 0xdba383, shirt: 0x555555, pants: 0x555555, hair: 0x777777, suit: true, tie: 0x1a2a6a, armSkin: false, mustache: false, hat: 'bowler' },
  { skin: 0xf0c09a, shirt: 0x2a4a4a, pants: 0x2a4a4a, hair: 0x5a3a1a, suit: true, tie: 0x8a3a1a, armSkin: false, hat: 'fedora' }];
function fedora(c, col = 0x2a2a2a) { const h = new THREE.Group(); h.position.set(0, 0.27, -0.01); h.rotation.x = -0.12; c.head.add(h); L.mesh(L.cyl(0.46, 0.46, 0.03, 32), L.mat(col, { fab: true, r: 0.9 }), 0, 0, 0, h); L.mesh(L.cyl(0.29, 0.32, 0.24, 32), L.mat(col, { fab: true, r: 0.9 }), 0, 0.13, 0, h); L.mesh(L.cyl(0.322, 0.322, 0.06, 32), 0x111111, 0, 0.04, 0, h); return h; }
function bowler(c, col = 0x1a1a1a) { const h = new THREE.Group(); h.position.set(0, 0.25, -0.01); c.head.add(h); L.mesh(L.cyl(0.42, 0.42, 0.03, 32), L.mat(col, { r: 0.4 }), 0, 0, 0, h); const d = L.mesh(new THREE.SphereGeometry(0.31, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), L.mat(col, { r: 0.35 }), 0, 0.01, 0, h); d.scale.y = 1.1; return h; }
function kepi(c) { const h = new THREE.Group(); h.position.set(0, 0.27, 0); c.head.add(h); L.mesh(L.cyl(0.3, 0.33, 0.3, 32), L.mat(0x1d2a4a, { fab: true }), 0, 0.12, 0, h); L.mesh(L.cyl(0.3, 0.3, 0.03, 32), 0xa3202a, 0, 0.28, 0, h); const v = L.mesh(L.box(0.4, 0.03, 0.18), 0x111111, 0, -0.02, 0.32, h); v.rotation.x = 0.25; L.mesh(L.box(0.08, 0.06, 0.02), L.mat(0xd9b44a, { m: 0.9 }), 0, 0.14, 0.33, h); return h; }
function person(s, P, x, y, z, ry = 0) { const c = guy(s, P, x, y, z, ry); if (P.hat === 'bowler') bowler(c); if (P.hat === 'fedora') fedora(c, 0x3a3020); return c; }
function lustig(s, x = 0, y = 0, z = 0, ry = 0) { const c = guy(s, LUSTIG, x, y, z, ry); c.hat = fedora(c); return c; }
function poisson(s, x = 0, y = 0, z = 0, ry = 0) { const c = guy(s, POISSON, x, y, z, ry); c.hat = bowler(c, 0x3a2a1a); return c; }
function parisStreet(s, o = {}) {
  s.background = L.skyTex(o.top ?? '#4b8fd6', o.mid ?? '#a9cdef', o.bot ?? '#f3e6cf'); s.fog = new THREE.Fog(o.fog ?? 0xe9e2d4, 40, 380);
  const gr = L.mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: L.cobbleTex(), roughness: 0.75, envMapIntensity: 0.5 }), 0, 0, 0, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  L.mesh(L.box(200, 0.18, 4), L.mat(0xb9b2a4, { r: 0.8 }), 0, 0.09, -6, s);
  L.reseed(o.seed ?? 4);
  for (let i = -6; i <= 6; i++) { if (o.gap !== false && Math.abs(i) <= 1) continue; const b = L.makeParisBuilding(10, 13 + (i % 3) * 1.5, 8, [0xffffff, 0xf3ead8, 0xfff4e0][((i % 3) + 3) % 3]); b.position.set(i * 10.2, 0, -12); s.add(b); }
  for (let i = -5; i <= 5; i += 2) { const lp = L.makeStreetLamp(); lp.position.set(i * 5 + 2.5, 0, -4.5); s.add(lp); if (o.night) { const pl = new THREE.PointLight(0xffc27a, 18, 14); pl.position.set(i * 5 + 2.5, 4.2, -4.3); s.add(pl); lp.userData.lamp.material = L.mat(0xfff2c0, { e: 0xffc060, ei: 3 }); } }
  if (o.gap === false || Math.abs(o.cafeX ?? 0) > 15) { const aw = L.makeAwning(7); aw.position.set(o.cafeX ?? 0, 3.0, -7.4); s.add(aw); } else { const aw = L.makeAwning(7); aw.position.set(-20.4, 3.0, -7.4); s.add(aw); } for (let i = 0; i < 3; i++) { const t = L.makeCafeTable(); t.position.set((o.cafeX ?? 0) - 2.5 + i * 2.5, 0.18, -5.4); s.add(t); }
  for (const x of [-14, 14, -34, 34]) { const t = L.makeTree(0.9); t.position.set(x, 0, -5.8); s.add(t); }
  const e = L.makeEiffel(); e.position.set(o.ex ?? 0, 0, o.ez ?? -150); e.scale.setScalar(o.es ?? 1.6); s.add(e);
  if (o.citroen) { const cl = L.makeCitroenLetters(); cl.userData.letters.forEach((m, i) => { const y = 55 - i * 3.4; const hw = (5.6 - (y - 30.6) / 30 * 4.2) / Math.SQRT2; m.position.set(0, y, hw + 0.3); m.scale.setScalar(0.9); }); e.add(cl); s.userData.citroen = cl; }
  // --- Paris 1925 street life
  const signs = [['BOULANGERIE', '#7a2632'], ['TABAC', '#1d2a4a'], ['PHARMACIE', '#1d4a2a'], ['CAFÉ', '#3a2a1a'], ['CHAPELLERIE', '#2a2a2a'], ['FLEURISTE', '#4a2a4a']];
  [-6, -4, -2, 2, 4, 6].forEach((i, k) => { if (o.gap === false && Math.abs(i) <= 1) return; const sg = L.shopSign(signs[k][0], signs[k][1]); sg.position.set(i * 10.2, 2.75, -7.93); s.add(sg); });
  for (let i = -6; i <= 6; i++) { if (o.gap !== false && Math.abs(i) <= 1) continue; for (const x of [-2.6, 2.6]) { const fb = L.makeFlowerBox(1.4); fb.position.set(i * 10.2 + x, 4.6, -7.85); s.add(fb); } }
  if (o.props !== false) { const mc = L.makeMorrisColumn(); mc.position.set(-7.5, 0.18, -5.6); s.add(mc); const me = L.makeMetroEntrance(); me.position.set(8.5, 0.18, -5.0); s.add(me); }
  if (o.cars) { const cars = [[L.makeCar1920(0x1d2a44), o.cars[0], 1], [L.makeCar1920(0x7a1d22), o.cars[1], -1], [L.makeCar1920(0x2d4a2d), o.cars[0], 1]]; cars.forEach(([c, z, d], i) => { c.rotation.y = d > 0 ? 0 : Math.PI; s.add(c); L.tick(t => { c.position.set(((i * 23 + t * 5 * d + 60) % 120 - 60) * 1, 0, z); c.userData.wheels.forEach(w => w.rotation.z = -t * 15 * d * 0); c.userData.wheels.forEach(w => w.rotation.z = -t * 15); }); }); }
  if (o.gap !== false) { const lawn = L.mesh(new THREE.PlaneGeometry(30, 400), L.mat(0x5d9a3e, { r: 1 }), 0, 0.03, -212, s); lawn.rotation.x = -Math.PI / 2; lawn.castShadow = false; }
  s.add(L.makeBirds(6, V(-10, 18, -30)));
  for (let i = 0; i < 5; i++) { const c = L.makeCloud(7 + L.RNG() * 5); c.position.set(-150 + i * 70, 70 + L.RNG() * 20, -300); s.add(c); }
  const L_ = lights(s, { sky: o.sky ?? 0xdfe9f7, ground: 0x8a7a66, hi: o.hi ?? 1.1, si: o.si ?? 2.6, dir: o.dir ?? [8, 11, 7], sun: o.sun, sunCol: o.sunCol, target: o.target ?? V(0, 1, 0), sunSprite: !o.night });
  if (o.night) s.environment = null; return L_;
}
function towerSite(s, o = {}) {
  parisStreet(s, { ...o, ex: 0, ez: -60, es: 1.1, target: o.target ?? V(0, 1, 0) });
  const lawn = L.mesh(new THREE.PlaneGeometry(80, 70), L.mat(0x5d9a3e, { r: 1 }), 0, 0.02, -40, s); lawn.rotation.x = -Math.PI / 2; lawn.castShadow = false;
}
function viewTex() { return L.canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a9be0'); gr.addColorStop(1, '#f6e2c0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#c8b9a0'; for (let i = 0; i < 12; i++) g.fillRect(i * 44, h * 0.68 - (i % 3) * 18, 40, h); g.strokeStyle = '#5a4030'; g.lineWidth = 5; const x = w * 0.62; g.beginPath(); g.moveTo(x - 70, h * 0.75); g.quadraticCurveTo(x - 20, h * 0.4, x, h * 0.12); g.quadraticCurveTo(x + 20, h * 0.4, x + 70, h * 0.75); g.moveTo(x - 45, h * 0.6); g.lineTo(x + 45, h * 0.6); g.moveTo(x - 25, h * 0.42); g.lineTo(x + 25, h * 0.42); g.stroke(); }); }
function hotelRoom(s, o = {}) {
  s.background = new THREE.Color(0x1a1010); if (ENV) s.environment = ENV;
  const wp = L.wallpaperTex(); const room = L.mesh(L.box(16, 6, 12), new THREE.MeshStandardMaterial({ color: o.tint ?? 0xffffff, map: wp, roughness: 0.85, side: THREE.BackSide, envMapIntensity: 0.3 }), 0, 3, 0, s); room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.35, envMapIntensity: 0.7 }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2;
  L.mesh(L.box(16, 1.1, 0.1), L.mat(0x3a1e14, { r: 0.4 }), 0, 0.55, -5.95, s);
  const win = L.mesh(new THREE.PlaneGeometry(2.6, 3.2), new THREE.MeshBasicMaterial({ map: viewTex() }), 3.5, 2.8, -5.93, s); win.castShadow = false;
  L.mesh(L.box(2.8, 0.15, 0.15), L.mat(0xd9b44a, { m: 0.8, r: 0.3 }), 3.5, 4.45, -5.9, s);
  const curtains = []; for (const x of [2.0, 5.0]) curtains.push(L.mesh(L.box(0.7, 3.8, 0.15), L.mat(0x8a1d22, { fab: true, r: 0.9 }), x, 2.5, -5.8, s));
  for (const x of [-4, -1]) { L.mesh(L.box(1.4, 1.8, 0.08), L.mat(0xd9b44a, { m: 0.8, r: 0.3 }), x, 3, -5.92, s); L.mesh(L.box(1.2, 1.6, 0.05), L.mat([0x3a4a6a, 0x6a4a3a][x < -2 ? 0 : 1], { r: 0.8 }), x, 3, -5.88, s); }
  const ch = L.makeChandelier(); ch.position.set(0, 4.6, 0); s.add(ch);
  for (const [x, z] of [[-7, -5], [7, -5], [-7, 5], [7, 5]]) { const c = L.makeColumn(6); c.position.set(x, 0, z); s.add(c); }
  for (const x of [-6.5, -2.2, 6.5]) { const sc = L.makeSconce(); sc.position.set(x, 2.6, -5.95); s.add(sc); }
  const rug = L.mesh(new THREE.PlaneGeometry(7, 4), new THREE.MeshStandardMaterial({ map: L.canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#7a1d22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b44a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44); g.fillStyle = 'rgba(217,180,74,0.5)'; g.beginPath(); g.ellipse(w / 2, h / 2, 40, 26, 0, 0, 7); g.fill(); }), roughness: 0.95 }), 0, 0.015, 0, s); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  lights(s, { sky: 0xffe2c0, ground: 0x4a2a1a, hi: 0.9, si: 1.4, dir: [3, 8, 2], sun: 0xffe0b0, sunSprite: false, sr: 6, target: V(0, 1, 0) });
  if (o.table !== false) { L.mesh(L.box(5, 0.08, 1.8), L.mat(0xf4f1ea, { fab: true, r: 0.8 }), 0, 0.8, 0, s); for (const [x, z] of [[-2.3, -0.8], [2.3, -0.8], [-2.3, 0.8], [2.3, 0.8]]) L.mesh(L.cyl(0.06, 0.06, 0.78), 0x3a1e14, x, 0.39, z, s); for (let i = 0; i < 3; i++) { const c = L.mesh(L.cyl(0.04, 0.06, 0.25), L.mat(0xd9b44a, { m: 0.9, r: 0.2 }), -1.5 + i * 1.5, 0.96, 0, s); }
    for (let i = 0; i < 6; i++) { const gl = L.makeGlass(); gl.position.set(-1.6 + (i % 3) * 1.6, 0.84, i < 3 ? -0.55 : 0.55); s.add(gl); }
    const tray = L.mesh(L.cyl(0.12, 0.1, 0.03, 16), L.mat(0x888888, { m: 0.8, r: 0.3 }), 0.8, 0.86, 0.3, s); L.mesh(L.cap(0.018, 0.12), L.mat(0x5a3a22), 0.8, 0.89, 0.3, s).rotation.z = Math.PI / 2; const sm = L.makeCigarSmoke(); sm.position.set(0.87, 0.9, 0.3); s.add(sm); }
  return { curtains, win };
}
function meeting(s, dealersN = 5, withPoisson = true, seed = 0) {
  const R = hotelRoom(s); const ds = []; const seats = [[-1.6, -1.25, 0], [0, -1.25, 0], [1.6, -1.25, 0], [-1.6, 1.25, Math.PI], [0, 1.25, Math.PI], [1.6, 1.25, Math.PI]];
  let po = null;
  seats.slice(0, dealersN + (withPoisson ? 1 : 0)).forEach(([x, z, ry], i) => {
    const ch = L.makeChairWood(); ch.position.set(x, 0, z); ch.rotation.y = ry; s.add(ch);
    let c; if (withPoisson && i === 1) { c = poisson(s, x, 0, z + (z < 0 ? -0.05 : 0.05), ry); po = c; } else c = person(s, DEALERS[(i + seed) % DEALERS.length], x, 0, z + (z < 0 ? -0.05 : 0.05), ry);
    c.pose('sit'); c.g.position.y = -0.2; c.expr('smile'); ds.push(c);
  });
  const lu = lustig(s, -3.2, 0, 0, Math.PI / 2, false); lu.pose('stand point'); lu.expr('smug');
  return { R, ds, po, lu };
}
const LADIES = [{ dress: 0xc0392b, shirt: 0xc0392b, sleeve: 0xc0392b, hat: 0x2a2a2a }, { dress: 0x2a6fb0, shirt: 0x2a6fb0, sleeve: 0x2a6fb0, hat: 0xe0c060 }, { dress: 0xd98a2a, shirt: 0xd98a2a, sleeve: 0xd98a2a, hat: 0x6a2a4a }];
function lady(s, x, z, ry, i = 0) { const L0 = LADIES[i % 3]; const c = guy(s, { ...WIFE, ...L0, hair: [0x2a1a10, 0xc9952b, 0x6a2e1e][i % 3], skin: [0xf6cdb0, 0xe8b08a, 0xf3c7a8][i % 3] }, x, 0, z, ry); L.clocheHat(c.head, L0.hat); return c; }
function newsboy(s, x, z, ry) { const c = guy(s, { skin: 0xf3c7a8, shirt: 0xd8cbb0, sleeve: 0xd8cbb0, pants: 0x4a3a2a, hair: 0xb07a3a, kid: true, s: 0.72 }, x, 0, z, ry); L.flatCap(c.head); return c; }
function rubHands(c, t) { c.arms[0].sh.rotation.set(-1.0, 0.5, -0.1); c.arms[1].sh.rotation.set(-1.0, -0.5, 0.1); c.arms[0].el.rotation.set(-0.6 + Math.sin(t * 16) * 0.15, 0, 0); c.arms[1].el.rotation.set(-0.6 - Math.sin(t * 16) * 0.15, 0, 0); }
function crossArms(c) { c.arms[0].sh.rotation.set(-1.1, 0.7, -0.2); c.arms[1].sh.rotation.set(-1.1, -0.7, 0.2); c.arms[0].el.rotation.set(-1.7, 0, 0); c.arms[1].el.rotation.set(-1.7, 0, 0); }
function walk(c, t, sp = 9) { c.legs.forEach((l, i) => { l.hip.rotation.x = Math.sin(t * sp + i * Math.PI) * 0.5; l.knee.rotation.x = Math.max(0, Math.sin(t * sp + i * Math.PI + 1)) * 0.6; }); c.arms.forEach((a, i) => a.sh.rotation.x = -Math.sin(t * sp + i * Math.PI) * 0.45); c.g.position.y = Math.abs(Math.sin(t * sp)) * 0.04; }
function coinRain(s, n = 50, area = 4, col = 0xf5c542, cz = 0) { const m = L.mat(col, { m: 0.9, r: 0.25, env: 1.2 }); const cs = []; for (let i = 0; i < n; i++) { const c = L.mesh(L.cyl(0.07, 0.07, 0.015, 16), m, (Math.random() - 0.5) * area, 0, cz + (Math.random() - 0.5) * area * 0.6, s); c.userData = { ph: Math.random(), sp: 2 + Math.random() * 2 }; cs.push(c); } return (t, y0 = 4) => cs.forEach((c, i) => { const k = (t * c.userData.sp * 0.25 + c.userData.ph) % 1; c.position.y = y0 - k * y0; c.rotation.set(t * 5 + i, t * 3, 0); }); }
function billRain(s, n = 40, area = 4) { const bs = []; for (let i = 0; i < n; i++) { const b = L.makeBill(); b.position.set((Math.random() - 0.5) * area, 0, (Math.random() - 0.5) * area * 0.7); b.userData = { ph: Math.random(), sp: 0.8 + Math.random() * 0.6 }; s.add(b); bs.push(b); } return (t, y0 = 4) => bs.forEach((b, i) => { const k = (t * b.userData.sp * 0.3 + b.userData.ph) % 1; b.position.y = y0 - k * y0; b.rotation.set(Math.sin(t * 3 + i) * 1.2, t * 2 + i, Math.cos(t * 2.5 + i) * 0.8); }); }

function stampTex(txt, col = '#d11') { return L.canvasTex(1024, 300, (g, w, h) => { g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); g.strokeStyle = col; g.lineWidth = 26; g.beginPath(); g.roundRect(-w / 2 + 20, -h / 2 + 20, w - 40, h - 40, 30); g.stroke(); g.lineWidth = 8; g.beginPath(); g.roundRect(-w / 2 + 50, -h / 2 + 50, w - 100, h - 100, 18); g.stroke(); g.fillStyle = col; g.font = '900 150px Inter Display'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 10); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.6})`; g.fillRect(Math.random() * w - w / 2, Math.random() * h - h / 2, 3 + Math.random() * 6, 2 + Math.random() * 4); } }); }
const backOut = k => k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2);
function chip(g, W, H, txt, bg, x, y, k = 1, fs = 0.046) {
  if (k <= 0) return; const s = W * fs; g.save(); g.font = `900 ${s}px "Inter Display"`; const tw = g.measureText(txt).width; const pw = tw + s * 1.5, ph = s * 1.8;
  const e = backOut(clamp(k)); g.translate(x, y); g.scale(e, e); g.globalAlpha = clamp(k * 3);
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = s * 0.6; g.shadowOffsetY = s * 0.15; g.fillStyle = bg; g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); g.fill();
  g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = s * 0.09; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, s * 0.06); g.restore();
}
function stamp2d(g, W, H, txt, k, col = '#e8202a', y = 0.3, rot = -0.14) {
  if (k <= 0) return; const e = clamp(k / 0.25); const sc = 2.4 - 1.4 * (1 - Math.pow(1 - e, 3)); const s = W * 0.15;
  g.save(); g.translate(W / 2, H * y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = clamp(e * 2); g.font = `900 ${s}px "Inter Display"`; const tw = g.measureText(txt).width;
  g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = s * 0.3; g.strokeText(txt, -tw / 2, 0); g.fillStyle = col; g.textBaseline = 'middle'; g.fillText(txt, -tw / 2, 0);
  g.strokeStyle = col; g.lineWidth = s * 0.09; g.beginPath(); g.roundRect(-tw / 2 - s * 0.35, -s * 0.72, tw + s * 0.7, s * 1.35, s * 0.2); g.stroke(); g.restore();
}
function qmarks(g, W, H, T, k, x = 0.7, y = 0.26) { if (k <= 0) return; [[0, 0, 1], [-0.12, 0.05, 0.7], [0.11, 0.07, 0.8]].forEach(([dx, dy, s], i) => { const kk = backOut(clamp(k * 3 - i * 0.4)); if (kk <= 0) return; const sz = W * 0.13 * s * kk; g.save(); g.translate(W * (x + dx), H * (y + dy) + Math.sin(T * 5 + i * 2) * W * 0.012); g.rotate(Math.sin(T * 3 + i) * 0.15); g.font = `900 ${sz}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = sz * 0.16; g.strokeStyle = '#000'; g.strokeText('?', 0, 0); g.fillStyle = '#FFD60A'; g.fillText('?', 0, 0); g.restore(); }); }
function bolts(g, W, H, T, x, y, n = 4, k = 1) { if (k <= 0) return; g.save(); g.lineJoin = 'round'; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + T * 0.8; const fl = (Math.sin(T * 23 + i * 5) > -0.3) ? 1 : 0; if (!fl) continue; const r0 = W * 0.07, r1 = W * 0.17; g.save(); g.translate(W * x, H * y); g.rotate(a); g.beginPath(); g.moveTo(r0, 0); g.lineTo(r0 + (r1 - r0) * 0.4, -W * 0.02); g.lineTo(r0 + (r1 - r0) * 0.55, W * 0.015); g.lineTo(r1, -W * 0.005); g.strokeStyle = '#000'; g.lineWidth = W * 0.016; g.stroke(); g.strokeStyle = '#FFD60A'; g.lineWidth = W * 0.009; g.stroke(); g.restore(); } g.restore(); }
function scopeRing(g, W, H, k = 1) { const R = W * 0.47 * k + 2; g.save(); g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H * 0.4, Math.max(2, R), 0, Math.PI * 2, true); g.fill(); const rg = g.createRadialGradient(W / 2, H * 0.4, R * 0.75, W / 2, H * 0.4, R); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, 'rgba(0,0,0,0.85)'); g.fillStyle = rg; g.beginPath(); g.arc(W / 2, H * 0.4, R, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - R * 0.9, H * 0.4); g.lineTo(W / 2 + R * 0.9, H * 0.4); g.moveTo(W / 2, H * 0.4 - R * 0.9); g.lineTo(W / 2, H * 0.4 + R * 0.9); g.stroke(); for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(W / 2 + i * R * 0.1, H * 0.4 - 8); g.lineTo(W / 2 + i * R * 0.1, H * 0.4 + 8); g.stroke(); } g.restore(); }
function arrow(col = 0xff7a1a, len = 0.9) { const a = new THREE.Group(); const m = L.mat(col, { r: 0.3, phys: true, cc: 0.8, e: col, ei: 0.25 }); L.mesh(L.cyl(0.06, 0.06, len, 16), m, 0, len / 2 + 0.22, 0, a); const h = L.mesh(new THREE.ConeGeometry(0.16, 0.3, 20), m, 0, 0.15, 0, a); h.rotation.x = Math.PI; return a; }
let SPARK = null; function sparkle(s, col = 0xffffff, size = 0.4) { if (!SPARK) SPARK = L.canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(62, 4, 4, 120); g.fillRect(4, 62, 120, 4); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: SPARK, color: col, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending })); sp.scale.setScalar(size); s.add(sp); return sp; }


// ================= VIDEO 04 – Der Hauptmann von Köpenick =================
const VOIGT_CIV = { skin: 0xe9b48c, shirt: 0x6a5a48, sleeve: 0x6a5a48, pants: 0x4a4038, hair: 0xa8a8a8, suit: true, tie: 0x3a2a1a, armSkin: false, shoes: 0x2a1a10 };
const VOIGT_CAP = { skin: 0xe9b48c, shirt: 0x24324e, sleeve: 0x24324e, pants: 0x15151c, hair: 0xa8a8a8, armSkin: false, shoes: 0x0a0a0a, collar: true };
const SOLDIERS = [0xe9b48c, 0xf3c7a8, 0xd9a07a, 0xf0c09a, 0xe2a77f, 0xf6c9a5].map((sk, i) => ({ skin: sk, shirt: 0x2a3a5e, sleeve: 0x2a3a5e, pants: 0x1a1a22, hair: [0x3a2a1a, 0xc9952b, 0x1d1d1d, 0x6a3a1a][i % 4], mustache: i % 2 === 0, armSkin: false, shoes: 0x0a0a0a }));
const MAYOR = { skin: 0xf2b48e, shirt: 0x2a2a2a, sleeve: 0x2a2a2a, pants: 0x2a2a2a, hair: 0xe0e0e0, suit: true, tie: 0x8a1a1a, belly: true, bignose: true, armSkin: false };
const CLERK = [{ skin: 0xf3c7a8, shirt: 0x5a5a5a, sleeve: 0x5a5a5a, pants: 0x3a3a3a, hair: 0x5a3a1a, suit: true, tie: 0x2a2a6a, glasses: true, mustache: false, armSkin: false }, { skin: 0xe2b090, shirt: 0x4a4a3a, sleeve: 0x4a4a3a, pants: 0x3a3a3a, hair: 0x9a9a9a, suit: true, tie: 0x6a1a1a, armSkin: false }];
const KAISER = { skin: 0xf0c8a8, shirt: 0x1d2a44, sleeve: 0x1d2a44, pants: 0x111118, hair: 0x6a4a2a, armSkin: false, mustache: false };
const JUDGE = { skin: 0xe9b48c, shirt: 0x111111, sleeve: 0x111111, pants: 0x111111, hair: 0xdddddd, armSkin: false, glasses: true };
const COPDE = { skin: 0xe2a77f, shirt: 0x1d3a5a, sleeve: 0x1d3a5a, pants: 0x15151c, hair: 0x2a2a2a, mustache: true, armSkin: false, badge: true };
const gold = () => L.mat(0xe0b84a, { m: 0.9, r: 0.25, env: 1.1 });
function pickel(c, g2 = false) { const h = new THREE.Group(); h.position.set(0, 0.2, -0.01); c.head.add(h); const bk = L.mat(0x111114, { r: 0.18, phys: true, cc: 1, env: 1.2 });
  const d = L.mesh(new THREE.SphereGeometry(0.34, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bk, 0, 0, 0, h); d.scale.set(1, 1.05, 1.05); L.mesh(L.box(0.5, 0.03, 0.2), bk, 0, 0.0, 0.3, h).rotation.x = 0.2; L.mesh(L.box(0.5, 0.03, 0.16), bk, 0, 0.02, -0.3, h).rotation.x = -0.3;
  const m = g2 ? gold() : L.mat(0xd8dde3, { m: 0.9, r: 0.2 }); L.mesh(L.cyl(0.07, 0.09, 0.08, 16), m, 0, 0.36, 0, h); L.mesh(new THREE.ConeGeometry(0.045, 0.24, 12), m, 0, 0.52, 0, h); const pl = L.mesh(L.sph(0.11, 16), gold(), 0, 0.17, 0.3, h); pl.scale.set(1, 1.2, 0.25); return h; }
function schirm(c) { const h = new THREE.Group(); h.position.set(0, 0.25, 0); h.rotation.x = -0.08; c.head.add(h); const bl = L.mat(0x1d2a44, { fab: true, r: 0.8 });
  L.mesh(L.cyl(0.38, 0.31, 0.14, 32), bl, 0, 0.1, 0, h); L.mesh(L.cyl(0.315, 0.315, 0.06, 32), L.mat(0xb3202a, { fab: true }), 0, 0.02, 0, h); const v = L.mesh(L.box(0.42, 0.025, 0.2), L.mat(0x0a0a0a, { r: 0.2, phys: true, cc: 1 }), 0, -0.02, 0.32, h); v.rotation.x = 0.3; L.mesh(L.sph(0.035, 12), gold(), 0, 0.05, 0.32, h); return h; }
function uniformTrim(c, o = {}) { const g = c.g; const gm = gold(); L.mesh(L.cyl(0.13, 0.15, 0.09), L.mat(o.collar ?? 0xb3202a, { fab: true }), 0, 1.31, 0, g);
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) L.mesh(L.sph(0.018, 10), gm, sx * 0.07, 1.22 - i * 0.07, 0.205, g);
  L.mesh(L.cyl(0.27, 0.27, 0.06, 24), L.mat(o.belt ?? 0x6a6a6a, { m: 0.6, r: 0.4 }), 0, 0.84, 0, g).scale.set(1, 1, 0.8);
  if (o.epaul !== false) for (const sx of [-1, 1]) { const e = L.mesh(L.box(0.16, 0.03, 0.14), gm, sx * 0.26, 1.33, 0, g); e.rotation.z = sx * -0.25; for (let i = 0; i < 4; i++) L.mesh(L.cyl(0.012, 0.012, 0.06, 6), gm, sx * (0.32 + 0.0), 1.29, -0.05 + i * 0.035, g); }
  if (o.sabre) { const sb = new THREE.Group(); sb.position.set(-0.27, 0.8, 0.05); sb.rotation.set(0.15, 0, -0.35); g.add(sb); L.mesh(L.box(0.035, 0.9, 0.06), L.mat(0xd8dde3, { m: 0.9, r: 0.2 }), 0, -0.45, 0, sb); L.mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI), gm, 0, 0.02, 0, sb); }
}
function voigt(s, cap = true, x = 0, y = 0, z = 0, ry = 0) { const c = guy(s, cap ? VOIGT_CAP : VOIGT_CIV, x, y, z, ry); if (cap) { uniformTrim(c, { sabre: true }); c.hat = schirm(c); } else c.hat = L.flatCap(c.head, 0x4a4a3a);
  for (const sx of [-1, 1]) { const m = L.mesh(L.cap(0.045, 0.14), L.mat(0xb8b8b8, { r: 0.9, fab: true }), sx * 0.09, -0.12, 0.31, c.face); m.rotation.z = Math.PI / 2 + sx * 0.25; } return c; }
function soldier(s, i, x, z, ry = 0, rifle = true) { const c = guy(s, SOLDIERS[i % 6], x, 0, z, ry); uniformTrim(c, { epaul: false, collar: 0xb3202a, belt: 0x111111 }); pickel(c); if (rifle) { const r = new THREE.Group(); L.mesh(L.cyl(0.02, 0.02, 1.1, 8), L.mat(0x2b2b2b, { m: 0.8, r: 0.3 }), 0, 0.3, 0, r); L.mesh(L.box(0.07, 0.6, 0.1), L.mat(0x6a3a1a, { r: 0.5 }), 0, -0.3, 0, r); c.arms[1].hand.add(r); r.position.set(0, 0.1, 0.05); c.rifle = r; } return c; }
function shoulderArms(c) { c.arms[1].sh.rotation.set(-0.35, 0, 0.25); c.arms[1].el.rotation.x = -1.6; if (c.rifle) c.rifle.rotation.set(1.6, 0, 0.3); }
function salute(c, k = 1) { c.arms[1].sh.rotation.set(-1.0 * k, 0, (0.15 + 1.45 * k)); c.arms[1].el.rotation.set(0, 0, 1.9 * k); }
function brickTex(rep = 6) { return L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9cbb3'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = -(y / 16 % 2) * 16; x < w; x += 32) { g.fillStyle = ['#a8432f', '#b54a33', '#9a3b2a', '#bd5a3e'][Math.floor(Math.random() * 4)]; g.fillRect(x + 1, y + 1, 30, 14); } }, rep); }
function flagImp(w = 1.2) { const t = L.canvasTex(96, 64, (g, W, H) => { g.fillStyle = '#111'; g.fillRect(0, 0, W, H / 3); g.fillStyle = '#fff'; g.fillRect(0, H / 3, W, H / 3); g.fillStyle = '#d11'; g.fillRect(0, 2 * H / 3, W, H / 3); }); const f = new THREE.Group(); L.mesh(L.cyl(0.03, 0.03, 2.4), L.mat(0xe0e0e0, { m: 0.6 }), 0, 1.2, 0, f); const fl = L.mesh(new THREE.PlaneGeometry(w, w * 0.66, 12, 4), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 }), w / 2, 2.1, 0, f); f.userData.fl = fl; L.tick((t) => { const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 4 - t * 6) * 0.06 * (x + w / 2)); } p.needsUpdate = true; }); return f; }
function berlinStreet(s, o = {}) {
  s.background = L.skyTex(o.top ?? '#5b8fcf', o.mid ?? '#b2cde8', o.bot ?? '#ece4d6'); s.fog = new THREE.Fog(o.fog ?? 0xe4ded4, 30, 260);
  const gr = L.mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: L.cobbleTex(), roughness: 0.8, envMapIntensity: 0.5 }), 0, 0, 0, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  L.mesh(L.box(200, 0.18, 4), L.mat(0xb0aba0, { r: 0.8 }), 0, 0.09, -6, s); L.reseed(o.seed ?? 8);
  const tints = [0xf0e6d0, 0xe0d4bc, 0xd8c9a8, 0xe9dcc4, 0xcfd4d8];
  for (let i = -6; i <= 6; i++) { const b = L.makeParisBuilding(10, 13 + ((i + 6) % 3) * 1.6, 8, tints[(i + 6) % 5]); b.position.set(i * 10.2, 0, -12); s.add(b); }
  const signs = [['SCHUHMACHER', '#3a2a1a'], ['BÄCKEREI', '#7a2632'], ['KOLONIALWAREN', '#1d4a2a'], ['APOTHEKE', '#1d2a4a'], ['TRÖDEL', '#4a2a1a'], ['TABAK', '#2a2a2a']];
  [-3, -2, -1, 1, 2, 3].forEach((i, k) => { const sg = L.shopSign(signs[k][0], signs[k][1], '#e9c76a'); sg.position.set(i * 10.2, 2.75, -7.93); s.add(sg); });
  for (let i = -5; i <= 5; i += 2) { const lp = L.makeStreetLamp(); lp.position.set(i * 5 + 2.5, 0, -4.5); s.add(lp); if (o.night) { const pl = new THREE.PointLight(0xffc27a, 18, 14); pl.position.set(i * 5 + 2.5, 4.2, -4.3); s.add(pl); lp.userData.lamp.material = L.mat(0xfff2c0, { e: 0xffc060, ei: 3 }); } }
  for (const x of [-15, 15, -35, 35]) { const t = L.makeTree(0.9); t.position.set(x, 0, -5.8); s.add(t); }
  for (const x of [-20.4, 0, 20.4]) { const f = flagImp(); f.position.set(x + 2, 8, -7.9); f.rotation.z = -0.5; s.add(f); }
  s.add(L.makeBirds(6, V(-10, 18, -30))); for (let i = 0; i < 5; i++) { const c = L.makeCloud(7 + L.RNG() * 5); c.position.set(-150 + i * 70, 70 + L.RNG() * 20, -300); s.add(c); }
  const r = lights(s, { sky: o.sky ?? 0xdfe9f7, ground: 0x8a7a66, hi: o.hi ?? 1.1, si: o.si ?? 2.5, dir: o.dir ?? [8, 11, 7], sun: o.sun, sunCol: o.sunCol, target: o.target ?? V(0, 1, -2), sunSprite: !o.night, sr: o.sr ?? 6 });
  if (o.night) s.environment = null; return r;
}
function rathausExt(s, o = {}) {
  s.background = L.skyTex(o.top ?? '#4f8fd6', o.mid ?? '#a9cdef', o.bot ?? '#f3e6cf'); s.fog = new THREE.Fog(o.fog ?? 0xe9e2d4, 40, 300);
  const gr = L.mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: L.cobbleTex(), roughness: 0.8, envMapIntensity: 0.5 }), 0, 0, 0, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  const bm = new THREE.MeshStandardMaterial({ map: brickTex(8), roughness: 0.85, envMapIntensity: 0.4 }); const z0 = -14;
  L.mesh(L.box(28, 12, 10), bm, 0, 6, z0 - 5, s); L.mesh(L.box(28.6, 0.6, 10.6), L.mat(0xe6dcc8, { r: 0.7 }), 0, 12.2, z0 - 5, s);
  const roof = L.mesh(new THREE.CylinderGeometry(0.1, 7.5, 5, 4, 1), L.mat(0x4a5560, { r: 0.6, m: 0.3 }), 0, 15, z0 - 5, s); roof.scale.set(2.6, 1, 0.95); roof.rotation.y = Math.PI / 4;
  const tm = new THREE.MeshStandardMaterial({ map: brickTex(3), roughness: 0.85 }); L.mesh(L.box(5, 26, 5), tm, 0, 13, z0 + 0.5, s); L.mesh(new THREE.ConeGeometry(3.8, 7, 4), L.mat(0x3f6a5a, { r: 0.5, m: 0.4 }), 0, 29.5, z0 + 0.5, s).rotation.y = Math.PI / 4;
  const clk = L.mesh(new THREE.CircleGeometry(1.4, 40), L.mat(0xf6f0e0, { r: 0.4 }), 0, 21, z0 + 3.02, s); for (const [l, a] of [[0.9, 0.3], [1.2, 2.2]]) { const hnd = L.mesh(L.box(0.1, l, 0.05), L.mat(0x111111), 0, 21, z0 + 3.06, s); hnd.geometry.translate(0, l / 2, 0); hnd.rotation.z = a; }
  const wm = L.mat(0x2a3a5a, { r: 0.15, phys: true, cc: 1, env: 1.3 }), fm = L.mat(0xf2ead8, { r: 0.6 });
  for (let r = 0; r < 3; r++) for (let i = -6; i <= 6; i++) { if (Math.abs(i) <= 1) continue; const x = i * 2, y = 2.6 + r * 3.4; L.mesh(L.box(1.0, 1.9, 0.1), wm, x, y, z0 + 0.03, s); L.mesh(L.box(1.25, 0.18, 0.2), fm, x, y + 1.05, z0 + 0.05, s); L.mesh(L.box(1.2, 0.12, 0.25), fm, x, y - 1.0, z0 + 0.08, s); }
  for (let r = 0; r < 2; r++) L.mesh(L.box(1.2, 2.2, 0.1), wm, 0, 13 + r * 4, z0 + 3.02, s);
  const door = L.mesh(L.box(2.6, 3.6, 0.2), L.mat(0x4a2a16, { r: 0.5 }), 0, 1.8, z0 + 3.0, s); const arch = L.mesh(new THREE.TorusGeometry(1.5, 0.25, 8, 24, Math.PI), fm, 0, 3.6, z0 + 3.05, s); s.userData.door = door;
  for (let i = 0; i < 3; i++) L.mesh(L.box(6 - i, 0.2, 1.2), L.mat(0xcfc6b4, { r: 0.8 }), 0, 0.1 + i * 0.2, z0 + 3.6 - i * 0.35, s);
  const sign = L.mesh(new THREE.PlaneGeometry(4, 0.8), new THREE.MeshStandardMaterial({ map: L.canvasTex(512, 100, (g, w, h) => { g.fillStyle = '#2a1a10'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9c76a'; g.font = '900 64px Inter Display'; g.textAlign = 'center'; g.fillText('RATHAUS', w / 2, 74); }), roughness: 0.5 }), 0, 5.0, z0 + 3.05, s);
  for (const x of [-6, 6]) { const f = flagImp(1.4); f.position.set(x, 12.4, z0 + 0.2); s.add(f); }
  for (const x of [-10, 10]) { const t = L.makeTree(1.1); t.position.set(x, 0, z0 + 6); s.add(t); } for (const x of [-4.5, 4.5]) { const lp = L.makeStreetLamp(); lp.position.set(x, 0, z0 + 5); s.add(lp); }
  s.add(L.makeBirds(5, V(-8, 24, -30))); L.reseed(3); for (let i = 0; i < 5; i++) { const c = L.makeCloud(7 + L.RNG() * 5); c.position.set(-150 + i * 70, 70 + L.RNG() * 20, -300); s.add(c); }
  lights(s, { sky: 0xdfe9f7, ground: 0x8a7a66, hi: o.hi ?? 1.1, si: o.si ?? 2.6, dir: o.dir ?? [8, 12, 9], sun: o.sun, sunCol: o.sunCol, target: V(0, 2, -8), sr: 16 });
}
function amt(s, o = {}) {
  s.background = new THREE.Color(0x1a1a14); if (ENV) s.environment = ENV;
  const wt = L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9cfae'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a5a3a'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = 'rgba(0,0,0,0.15)'; for (let x = 0; x < w; x += 64) g.fillRect(x, h * 0.62, 3, h); g.fillStyle = '#3a2a1a'; g.fillRect(0, h * 0.6, w, 8); });
  const room = L.mesh(L.box(12, 4.5, 10), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.85, side: THREE.BackSide, envMapIntensity: 0.3 }), 0, 2.25, 0, s); room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(12, 10), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.4, envMapIntensity: 0.6 }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2;
  const win = L.mesh(new THREE.PlaneGeometry(2, 2.4), new THREE.MeshBasicMaterial({ map: L.skyTex('#5b8fcf', '#b2cde8', '#ece4d6') }), 3.2, 2.6, -4.98, s); win.castShadow = false; for (const y of [1.4, 3.8]) L.mesh(L.box(2.2, 0.1, 0.1), L.mat(0xf2ead8), 3.2, y, -4.95, s); L.mesh(L.box(0.08, 2.4, 0.1), L.mat(0xf2ead8), 3.2, 2.6, -4.95, s);
  const por = L.mesh(new THREE.PlaneGeometry(1.0, 1.3), new THREE.MeshStandardMaterial({ map: L.canvasTex(200, 260, (g, w, h) => { g.fillStyle = '#5a4a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2a44'; g.beginPath(); g.ellipse(w / 2, h * 0.95, 80, 90, 0, 0, 7); g.fill(); g.fillStyle = '#f0c8a8'; g.beginPath(); g.arc(w / 2, h * 0.45, 45, 0, 7); g.fill(); g.strokeStyle = '#5a3a1a'; g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2 - 35, h * 0.5); g.quadraticCurveTo(w / 2 - 10, h * 0.55, w / 2 - 40, h * 0.38); g.moveTo(w / 2 + 35, h * 0.5); g.quadraticCurveTo(w / 2 + 10, h * 0.55, w / 2 + 40, h * 0.38); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(w / 2, h * 0.27, 40, Math.PI, 0); g.fill(); g.fillStyle = '#e0b84a'; g.fillRect(w / 2 - 4, h * 0.08, 8, 30); }), roughness: 0.6 }), -1.5, 2.9, -4.98, s);
  L.mesh(L.box(1.15, 1.45, 0.05), gold(), -1.5, 2.9, -5.0, s);
  const desk = new THREE.Group(); desk.position.set(0, 0, -1.6); s.add(desk); const wd = L.mat(0x5a3a22, { r: 0.45, phys: true, cc: 0.3 }); L.mesh(L.box(2.6, 0.08, 1.1), wd, 0, 0.82, 0, desk); L.mesh(L.box(2.5, 0.78, 1.0), L.mat(0x4a2e1a, { r: 0.5 }), 0, 0.39, 0, desk);
  for (let i = 0; i < 5; i++) L.mesh(L.box(0.4, 0.008, 0.55), L.mat(0xf6f1e4), -0.7 + Math.sin(i) * 0.02, 0.87 + i * 0.01, 0.1, desk); const ink = L.mesh(L.cyl(0.06, 0.07, 0.08), L.mat(0x111111, { r: 0.2, phys: true, cc: 1 }), 0.8, 0.9, 0.2, desk);
  const stamp = new THREE.Group(); stamp.position.set(0.35, 0.86, 0.15); desk.add(stamp); L.mesh(L.cyl(0.07, 0.07, 0.05), L.mat(0xb3202a), 0, 0.025, 0, stamp); L.mesh(L.cyl(0.025, 0.025, 0.14), L.mat(0x3a2a1a), 0, 0.12, 0, stamp); L.mesh(L.sph(0.05), L.mat(0x3a2a1a), 0, 0.2, 0, stamp); s.userData.stamp = stamp;
  for (let k = 0; k < 2; k++) { const sh = new THREE.Group(); sh.position.set(-4.5 + k * 9, 0, -4.4); s.add(sh); L.mesh(L.box(2, 2.8, 0.6), L.mat(0x4a2e1a), 0, 1.4, 0, sh); for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) L.mesh(L.box(0.18, 0.5, 0.45), L.mat([0xc9a24a, 0x8a3a2a, 0x3a5a7a, 0xd9cfae][(i + r) % 4], { r: 0.8 }), -0.75 + i * 0.21, 0.4 + r * 0.65, 0.1, sh); }
  const clk = L.mesh(new THREE.CircleGeometry(0.35, 32), L.mat(0xf6f0e0), 1.2, 3.3, -4.97, s); L.mesh(new THREE.TorusGeometry(0.35, 0.04, 8, 32), gold(), 1.2, 3.3, -4.96, s);
  const pl = new THREE.PointLight(0xffd9a0, 8, 7); pl.position.set(0, 3.5, -1); s.add(pl);
  lights(s, { sky: 0xfff0dc, ground: 0x5a4a30, hi: 1.0, si: 2.0, dir: [4, 7, 3], sunSprite: false, sr: 5, target: V(0, 1, -1.5) });
  return { desk, stamp };
}
function shop(s) {
  s.background = new THREE.Color(0x1a120c); if (ENV) s.environment = ENV;
  const room = L.mesh(L.box(9, 4, 8), L.mat(0x7a5434, { r: 0.8, fab: true }), 0, 2, 0, s); room.material = room.material.clone(); room.material.side = THREE.BackSide; room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(9, 8), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.5 }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2;
  const wd = L.mat(0x5a3a22, { r: 0.5 }); L.mesh(L.box(3.2, 1.0, 0.8), wd, -1.6, 0.5, -1.2, s);
  for (let k = 0; k < 3; k++) { L.mesh(L.box(3, 0.06, 0.5), wd, 2.2, 0.8 + k * 0.8, -3.7, s); for (let i = 0; i < 6; i++) { const t = i % 3; const p = t === 0 ? L.mesh(L.cyl(0.12, 0.15, 0.3), L.mat([0xb87333, 0x6a8a9a, 0xc9a24a][k], { m: 0.7, r: 0.3 }), 0.9 + i * 0.5, 0.98 + k * 0.8, -3.7, s) : t === 1 ? L.mesh(L.box(0.3, 0.25, 0.3), L.mat(0x8a6a3a, { r: 0.8 }), 0.9 + i * 0.5, 0.96 + k * 0.8, -3.7, s) : L.mesh(L.sph(0.13), L.mat(0xd8dde3, { m: 0.8, r: 0.3 }), 0.9 + i * 0.5, 0.96 + k * 0.8, -3.7, s); } }
  L.mesh(L.cyl(0.03, 0.03, 3.2), L.mat(0x888888, { m: 0.8 }), -2.6, 1.9, -3.2, s).rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const j = L.mesh(L.box(0.5, 0.8, 0.12), L.mat([0x6a4a32, 0x3a4a3a, 0x5a2a2a, 0x2a2a3a, 0x7a6a4a][i], { fab: true, r: 0.9 }), -3.9 + i * 0.6, 1.4, -3.2, s); j.rotation.y = 0.3; }
  const uni = new THREE.Group(); uni.position.set(1.6, 0, -2.2); s.add(uni); L.mesh(L.cyl(0.03, 0.04, 1.2), L.mat(0x3a2a1a), 0, 0.6, 0, uni); const tor = L.mesh(L.cap(0.26, 0.42), L.mat(0x24324e, { fab: true, r: 0.85 }), 0, 1.45, 0, uni); tor.scale.set(1, 1, 0.8);
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) L.mesh(L.sph(0.018, 10), gold(), sx * 0.07, 1.62 - i * 0.07, 0.205, uni); for (const sx of [-1, 1]) L.mesh(L.box(0.16, 0.03, 0.14), gold(), sx * 0.26, 1.75, 0, uni); L.mesh(L.cyl(0.13, 0.15, 0.09), L.mat(0xb3202a, { fab: true }), 0, 1.73, 0, uni);
  const hat = new THREE.Group(); hat.position.set(0, 1.9, 0); uni.add(hat); L.mesh(L.cyl(0.38, 0.31, 0.14, 32), L.mat(0x1d2a44, { fab: true }), 0, 0.1, 0, hat); L.mesh(L.cyl(0.315, 0.315, 0.06, 32), L.mat(0xb3202a), 0, 0.02, 0, hat); L.mesh(L.box(0.42, 0.025, 0.2), L.mat(0x0a0a0a, { r: 0.2 }), 0, -0.02, 0.32, hat).rotation.x = 0.3;
  const tag = L.mesh(new THREE.PlaneGeometry(0.4, 0.22), new THREE.MeshStandardMaterial({ map: L.canvasTex(160, 90, (g, w, h) => { g.fillStyle = '#f1ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3202a'; g.font = '900 36px Inter Display'; g.textAlign = 'center'; g.fillText('BILLIG!', w / 2, 58); }), side: THREE.DoubleSide }), 0.35, 1.2, 0.25, uni); tag.rotation.z = -0.2;
  const pl = new THREE.PointLight(0xffc880, 10, 8); pl.position.set(0, 3.4, 0); s.add(pl); L.mesh(L.sph(0.12), L.mat(0xffffff, { e: 0xffd9a0, ei: 3 }), 0, 3.5, 0, s);
  lights(s, { sky: 0xffe2c0, ground: 0x4a2a1a, hi: 0.9, si: 1.6, dir: [3, 8, 4], sun: 0xffe0b0, sunSprite: false, sr: 5, target: V(0, 1, -1.5) });
  return { uni };
}
function trainScene(s) {
  s.background = L.skyTex('#4b8fd6', '#a9cdef', '#f3e6cf'); s.fog = new THREE.Fog(0xe9e2d4, 40, 300);
  const gr = L.mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ map: L.grassTex(), roughness: 1 }), 0, 0, 0, s); gr.rotation.x = -Math.PI / 2;
  for (const z of [-0.9, 0.9]) L.mesh(L.box(400, 0.1, 0.12), L.mat(0x777777, { m: 0.8 }), 0, 0.12, z * 1.2, s); for (let i = -60; i < 60; i++) L.mesh(L.box(0.3, 0.08, 3.4), 0x4a3020, i * 1.2, 0.05, 0, s);
  L.reseed(6); for (let i = 0; i < 30; i++) { const t = L.makeTree(1 + L.RNG()); t.position.set(-120 + L.RNG() * 240, 0, -15 - L.RNG() * 60); s.add(t); }
  const tr = L.makeTrain(); s.add(tr); const st = L.makeSteam(); s.add(st);
  const cars = []; for (let i = 0; i < 2; i++) { const c = new THREE.Group(); L.mesh(L.box(6, 2.6, 2.6), L.mat(0x2a4a2a, { r: 0.5, phys: true, cc: 0.4 }), 0, 2.3, 0, c); L.mesh(L.box(6.2, 0.2, 2.8), L.mat(0x222222), 0, 3.7, 0, c); for (let k = 0; k < 4; k++) L.mesh(L.box(0.8, 0.8, 2.62), L.mat(0xf6e8c0, { e: 0x6a5a3a, ei: 0.4 }), -2.1 + k * 1.4, 2.6, 0, c); for (const x of [-2, 2]) for (const z of [-1.1, 1.1]) { const w = L.mesh(L.cyl(0.55, 0.55, 0.2, 16), L.mat(0x8a1d22), x, 0.6, z, c); w.rotation.x = Math.PI / 2; } s.add(c); cars.push(c); }
  lights(s, { target: V(0, 1, 0), sr: 20 }); return { tr, st, cars };
}
function cellRoom(s) { s.background = new THREE.Color(0x14171a); if (ENV) s.environment = ENV; const room = L.mesh(L.box(5, 3.4, 5), L.mat(0x8a8f94, { r: 0.95, fab: true }), 0, 1.7, 0, s); room.material = room.material.clone(); room.material.side = THREE.BackSide; room.castShadow = false; s.add(new THREE.HemisphereLight(0xa0b0c0, 0x202020, 0.6)); const w = new THREE.SpotLight(0xdfe8ff, 30, 10, 0.5, 0.6); w.position.set(0, 3, -3); w.target.position.set(0, 1, 1.2); w.castShadow = true; s.add(w); s.add(w.target); }
function prisonGate(s, o = {}) {
  s.background = L.skyTex(o.top ?? '#6b8fb8', o.mid ?? '#b9cbe0', o.bot ?? '#e9e4da'); s.fog = new THREE.Fog(0xe0dcd4, 30, 200);
  const gr = L.mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: L.cobbleTex(), roughness: 0.85 }), 0, 0, 0, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  const bm = new THREE.MeshStandardMaterial({ map: brickTex(10), roughness: 0.9, color: 0xc0b0a0 }); L.mesh(L.box(40, 6, 1.2), bm, 0, 3, -6, s); L.mesh(L.box(6, 8, 2), bm, 0, 4, -6, s);
  const gate = new THREE.Group(); gate.position.set(-1.6, 0, -4.9); s.add(gate); const gm = L.mat(0x2a2d30, { m: 0.8, r: 0.35 }); for (let i = 0; i < 9; i++) L.mesh(L.cyl(0.04, 0.04, 4.2, 8), gm, 0.18 + i * 0.36, 2.1, 0, gate); for (const y of [0.3, 2.1, 4.0]) L.mesh(L.box(3.3, 0.12, 0.08), gm, 1.6, y, 0, gate);
  L.mesh(L.box(3.4, 4.4, 0.3), L.mat(0x111111), 0, 2.2, -5.2, s); const sg = L.mesh(new THREE.PlaneGeometry(3.6, 0.6), new THREE.MeshStandardMaterial({ map: L.canvasTex(512, 86, (g, w, h) => { g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9e4da'; g.font = '900 54px Inter Display'; g.textAlign = 'center'; g.fillText('GEFÄNGNIS', w / 2, 64); }) }), 0, 5.2, -4.95, s);
  lights(s, { sky: 0xdfe9f7, ground: 0x7a7a70, hi: 1.1, si: o.si ?? 2.4, dir: [6, 10, 8], target: V(0, 1, -3), sr: 8, sun: o.sun, sunCol: o.sunCol });
  return { gate };
}
function courtRoom(s) {
  s.background = new THREE.Color(0x140e0a); if (ENV) s.environment = ENV;
  const room = L.mesh(L.box(12, 5, 10), L.mat(0x6a4a2e, { r: 0.7, fab: true }), 0, 2.5, 0, s); room.material = room.material.clone(); room.material.side = THREE.BackSide; room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(12, 10), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.4 }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2;
  const wd = L.mat(0x4a2a16, { r: 0.45, phys: true, cc: 0.3 }); L.mesh(L.box(5, 0.5, 2), wd, 0, 0.25, -3, s); L.mesh(L.box(4.4, 1.3, 0.6), wd, 0, 1.15, -2.2, s); L.mesh(L.box(4.6, 0.08, 0.8), L.mat(0x3a1e10), 0, 1.84, -2.2, s);
  const eagle = L.mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e0b84a'; g.beginPath(); g.arc(w / 2, h / 2, 120, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2 + 90, 110); g.lineTo(w / 2 + 40, 200); g.lineTo(w / 2, 170); g.lineTo(w / 2 - 40, 200); g.lineTo(w / 2 - 90, 110); g.closePath(); g.fill(); }), transparent: true }), 0, 3.7, -4.95, s);
  const pl = new THREE.PointLight(0xffd9a0, 10, 9); pl.position.set(0, 4, 0); s.add(pl);
  lights(s, { sky: 0xfff0dc, ground: 0x4a3020, hi: 0.9, si: 1.8, dir: [3, 8, 5], sunSprite: false, sr: 5, target: V(0, 1, -1.5) });
}
function kaiser(s, x, z, ry) { const c = guy(s, KAISER, x, 0, z, ry); uniformTrim(c, { belt: 0xe0b84a }); pickel(c, true); for (const sx of [-1, 1]) { const m = L.mesh(L.cap(0.035, 0.16), L.mat(0x6a4a2a, { r: 0.8, fab: true }), sx * 0.1, -0.1, 0.31, c.face); m.rotation.z = sx * 0.55; } const sash = L.mesh(L.box(0.06, 0.62, 0.02), L.mat(0xe8a020), 0.0, 1.05, 0.215, c.g); sash.rotation.z = 0.6; return c; }
function ringLoop(g, W, H, T, k) { if (k <= 0) return; const cx = W / 2, cy = H * 0.24, R = W * 0.2; g.save(); g.globalAlpha = clamp(k * 3); g.lineWidth = W * 0.018; g.strokeStyle = '#FFD60A'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke(); const a = T * 3;
  for (const [ang, txt, col] of [[a, 'PASS', '#2a8fd6'], [a + Math.PI, 'ARBEIT', '#e8202a']]) chip(g, W, H, txt, col, cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, k * 2, 0.05);
  for (const ang of [a + Math.PI / 2, a - Math.PI / 2]) { g.save(); g.translate(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); g.rotate(ang + Math.PI / 2); g.fillStyle = '#FFD60A'; g.beginPath(); g.moveTo(W * 0.03, 0); g.lineTo(-W * 0.02, -W * 0.025); g.lineTo(-W * 0.02, W * 0.025); g.fill(); g.restore(); } g.restore(); }
function bubble(g, W, H, txt, t, x = 0.68, y = 0.3, col = '#111') { const k = clamp(t * 5); if (k <= 0) return; g.save(); g.translate(W * x, H * y); g.rotate(-0.1); g.scale(backOut(k), backOut(k)); g.font = `900 ${W * 0.062}px "Inter Display"`; const tw = g.measureText(txt).width; const bw = tw + W * 0.1; g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = W * 0.008; g.beginPath(); g.roundRect(-bw / 2, -W * 0.08, bw, W * 0.16, W * 0.05); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-W * 0.08, W * 0.08); g.lineTo(-W * 0.14, W * 0.17); g.lineTo(-W * 0.02, W * 0.08); g.fill(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 4); g.restore(); }
function squad(s, n, x0, z0, dx = 0.9, dz = 0, ry = 0, rifle = true) { const a = []; for (let i = 0; i < n; i++) { const c = soldier(s, i, x0 + i * dx, z0 + i * dz + (i % 2) * 0.25, ry, rifle); c.pose('stand'); a.push(c); } return a; }

// ================= VIDEO 05 – Der Emu-Krieg (Australien 1932) =================
const KHAKI = 0x8f8355;
const FARMER = { skin: 0xe2a77f, shirt: 0x5f86b3, sleeve: 0x5f86b3, pants: 0x5a4a3a, hair: 0x6a4a2a, mustache: true, shoes: 0x3a2a1a };
const MEREDITH = { skin: 0xf0c09a, shirt: KHAKI, sleeve: KHAKI, pants: 0x7a6f48, hair: 0x5a3a1a, mustache: true, armSkin: false, shoes: 0x3a2210 };
const DIGGERS = [{ skin: 0xe9b48c, shirt: KHAKI, sleeve: KHAKI, pants: 0x7a6f48, hair: 0xc9952b, mustache: false, armSkin: false, shoes: 0x3a2210 },
  { skin: 0xd9a07a, shirt: KHAKI, sleeve: KHAKI, pants: 0x7a6f48, hair: 0x2a1a10, mustache: true, armSkin: false, shoes: 0x3a2210 }];
const MINISTER = { skin: 0xf2b48e, shirt: 0x34363d, sleeve: 0x34363d, pants: 0x34363d, hair: 0xd0d0d0, suit: true, tie: 0x1d3a7a, glasses: true, armSkin: false };
const DIRT = 0xc9733f;
function slouchHat(par, col = 0x7a6040, y = 0.24, sc = 1) {
  const h = new THREE.Group(); h.position.set(0, y, -0.01); h.scale.setScalar(sc); par.add(h); const m = L.mat(col, { fab: true, r: 0.9, ds: true });
  const br = L.mesh(new THREE.RingGeometry(0.26, 0.52, 40, 1, 5 * Math.PI / 4, 3 * Math.PI / 2), m, 0, 0, 0, h); br.rotation.x = -Math.PI / 2;
  const up = new THREE.Group(); up.position.set(-0.27, 0, 0); up.rotation.z = -1.3; h.add(up); const gl = new THREE.RingGeometry(0.26, 0.52, 12, 1, 3 * Math.PI / 4, Math.PI / 2); gl.rotateX(-Math.PI / 2); gl.translate(0.27, 0, 0); L.mesh(gl, m, 0, 0, 0, up);
  L.mesh(L.sph(0.05, 12), gold(), -0.1, 0, 0, up).scale.set(1, 0.3, 1);
  const cr = L.mesh(L.cyl(0.27, 0.32, 0.28, 32), L.mat(col, { fab: true, r: 0.9 }), 0, 0.13, 0, h); L.mesh(L.cyl(0.325, 0.325, 0.07, 32), L.mat(0x3a2a1a, { fab: true }), 0, 0.04, 0, h);
  const dn = L.mesh(L.box(0.06, 0.05, 0.4), L.mat(new THREE.Color(col).multiplyScalar(0.7).getHex()), 0, 0.27, 0, h); return h; }
function officerCap(c) { const h = new THREE.Group(); h.position.set(0, 0.25, 0); h.rotation.x = -0.08; c.head.add(h); const km = L.mat(KHAKI, { fab: true, r: 0.8 });
  L.mesh(L.cyl(0.38, 0.31, 0.15, 32), km, 0, 0.1, 0, h); L.mesh(L.cyl(0.315, 0.315, 0.07, 32), L.mat(0xb3202a, { fab: true }), 0, 0.02, 0, h); const v = L.mesh(L.box(0.42, 0.025, 0.2), L.mat(0x3a2210, { r: 0.25, phys: true, cc: 1 }), 0, -0.02, 0.32, h); v.rotation.x = 0.3; L.mesh(L.sph(0.04, 12), gold(), 0, 0.08, 0.33, h); return h; }
function samBrowne(c) { const b = L.mat(0x5a3218, { r: 0.4, phys: true, cc: 0.5 }); const st = L.mesh(L.box(0.05, 0.7, 0.02), b, 0, 1.03, 0.22, c.g); st.rotation.z = 0.55; L.mesh(L.cyl(0.262, 0.262, 0.07), b, 0, 0.8, 0, c.g).scale.z = 0.82; for (const sx of [-1, 1]) { L.mesh(L.box(0.1, 0.1, 0.012), L.mat(0x7a6f48), sx * 0.12, 1.15, 0.212, c.g); L.mesh(L.sph(0.014, 8), gold(), sx * 0.12, 1.19, 0.22, c.g); } }
function digger(s, i, x, z, ry = 0) { const c = guy(s, DIGGERS[i % 2], x, 0, z, ry); c.hat = slouchHat(c.head, 0x8a7048); samBrowne(c); return c; }
function meredith(s, x, z, ry = 0) { const c = guy(s, MEREDITH, x, 0, z, ry); c.hat = officerCap(c); samBrowne(c); for (const sx of [-1, 1]) { const e = L.mesh(L.box(0.16, 0.03, 0.14), gold(), sx * 0.26, 1.33, 0, c.g); e.rotation.z = sx * -0.25; } L.mesh(L.box(0.12, 0.06, 0.02), L.mat(0xb3202a), -0.12, 1.2, 0.215, c.g); return c; }
function farmer(s, x, z, ry = 0) { const c = guy(s, FARMER, x, 0, z, ry); c.hat = slouchHat(c.head, 0x6a5038); return c; }
// ---- Emu
const EMUBODY = [0x5a4a3c, 0x4e4034, 0x63523f];
function makeEmu(o = {}) {
  const g = new THREE.Group(); const fm = L.mat(o.col ?? EMUBODY[0], { r: 0.95, fab: true }), fm2 = L.mat(o.col2 ?? 0x43372c, { r: 0.95, fab: true });
  const skin = L.mat(0x7d8fa8, { r: 0.55, phys: true, sheen: 0.4 }), legM = L.mat(0x6b6a66, { r: 0.6 }), dark = L.mat(0x2e2a28, { r: 0.4 });
  const body = new THREE.Group(); body.position.y = 1.2; g.add(body);
  const b = L.mesh(L.sph(0.5, 32), fm, 0, 0, 0, body); b.scale.set(0.85, 0.78, 1.15);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const tf = L.mesh(new THREE.ConeGeometry(0.13, 0.42, 7), i % 2 ? fm : fm2, Math.cos(a) * 0.36, -0.22, Math.sin(a) * 0.45 - 0.05, body); tf.rotation.set(Math.PI + Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
  const tail = L.mesh(L.sph(0.3, 20), fm2, 0, -0.08, -0.5, body); tail.scale.set(0.8, 0.9, 0.9);
  for (let i = 0; i < 5; i++) { const tf = L.mesh(new THREE.ConeGeometry(0.1, 0.35, 6), fm2, -0.2 + i * 0.1, -0.15, -0.62, body); tf.rotation.set(Math.PI - 0.7, 0, (i - 2) * 0.15); }
  const neck = new THREE.Group(); neck.position.set(0, 0.22, 0.42); neck.rotation.x = 0.15; body.add(neck);
  L.mesh(L.cap(0.13, 0.22), fm, 0, 0.12, 0, neck);
  const nk = L.mesh(L.cap(0.075, 0.6), skin, 0, 0.45, 0, neck);
  const head = new THREE.Group(); head.position.set(0, 0.82, 0.04); neck.add(head);
  const hd = L.mesh(L.sph(0.15, 28), skin, 0, 0, 0, head); hd.scale.set(0.95, 0.95, 1.1);
  const tuft = L.mesh(L.sph(0.12, 16), fm2, 0, 0.08, -0.05, head); tuft.scale.set(0.9, 0.6, 1.2);
  const beak = L.mesh(L.cap(0.05, 0.12), dark, 0, -0.03, 0.17, head); beak.rotation.x = Math.PI / 2 - 0.15; beak.scale.set(1.3, 1, 0.6);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.06, 0.1); head.add(jaw); const lb = L.mesh(L.cap(0.035, 0.1), dark, 0, 0, 0.07, jaw); lb.rotation.x = Math.PI / 2; lb.scale.set(1.3, 1, 0.5);
  const eyes = [], pupils = [], brows = [];
  for (const sx of [-1, 1]) {
    const ew = L.mesh(L.sph(0.075, 20), L.mat(0xffffff, { r: 0.2 }), sx * 0.09, 0.04, 0.09, head); ew.scale.set(0.8, 1, 0.8); eyes.push(ew);
    const pu = new THREE.Group(); pu.position.set(sx * 0.1, 0.04, 0.145); head.add(pu); L.mesh(L.sph(0.04, 16), L.mat(0xb5542a, { r: 0.3 }), 0, 0, 0, pu).scale.z = 0.5; L.mesh(L.sph(0.022, 12), L.mat(0x050505), 0, 0, 0.01, pu).scale.z = 0.5; L.mesh(L.sph(0.008, 8), L.mat(0xffffff, { e: 0xffffff, ei: 0.6 }), 0.01, 0.012, 0.02, pu); pupils.push(pu);
    const br = L.mesh(L.box(0.1, 0.022, 0.03), dark, sx * 0.09, 0.12, 0.12, head); brows.push(br);
  }
  const legs = [];
  for (const sx of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(sx * 0.17, -0.25, 0.02); body.add(hip);
    L.mesh(L.cap(0.11, 0.22), fm2, 0, -0.08, 0, hip);
    L.mesh(L.cap(0.055, 0.36), legM, 0, -0.32, 0, hip);
    const knee = new THREE.Group(); knee.position.set(0, -0.52, 0); hip.add(knee);
    L.mesh(L.sph(0.06, 12), legM, 0, 0, 0, knee); L.mesh(L.cap(0.045, 0.36), legM, 0, -0.22, 0, knee);
    const foot = new THREE.Group(); foot.position.set(0, -0.42, 0); knee.add(foot);
    for (const a of [-0.45, 0, 0.45]) { const toe = L.mesh(L.cap(0.03, 0.14), legM, Math.sin(a) * 0.08, -0.01, Math.cos(a) * 0.08, foot); toe.rotation.set(Math.PI / 2, 0, -a); }
    legs.push({ hip, knee, foot });
  }
  const ph = Math.random() * 10;
  const e = { g, body, neck, head, jaw, eyes, pupils, brows, legs, ph };
  e.expr = (k = 'normal') => {
    const ang = k === 'angry' ? 0.5 : k === 'smug' ? 0.25 : k === 'shock' ? -0.3 : k === 'sad' ? -0.4 : 0;
    e.brows.forEach((br, i) => { const sx = i ? 1 : -1; br.rotation.z = sx * ang * -1; br.position.y = k === 'shock' ? 0.15 : 0.12; br.position.x = sx * 0.09; });
    e.pupils.forEach(p => p.scale.setScalar(k === 'shock' ? 0.7 : 1)); e.jaw.rotation.x = k === 'shock' ? 0.5 : k === 'happy' ? 0.3 : 0;
    if (k === 'smug') e.eyes.forEach(x => x.scale.set(0.8, 0.75, 0.8)); else e.eyes.forEach(x => x.scale.set(0.8, 1, 0.8));
  };
  e.look = (x, y) => e.pupils.forEach((p, i) => { p.position.x = (i ? 1 : -1) * 0.1 + x * 0.02; p.position.y = 0.04 + y * 0.02; });
  e.stand = (T) => { e.legs.forEach(l => { l.hip.rotation.x = 0; l.knee.rotation.x = 0.0; l.foot.rotation.x = 0; }); e.body.position.y = 1.2 + Math.sin(T * 2 + e.ph) * 0.01; e.neck.rotation.x = 0.15 + Math.sin(T * 1.3 + e.ph) * 0.05; e.head.rotation.y = Math.sin(T * 0.9 + e.ph) * 0.35; e.head.rotation.x = 0; };
  e.run = (T, sp = 14, k = 1) => { const p = T * sp + e.ph; e.legs.forEach((l, i) => { const q = p + i * Math.PI; l.hip.rotation.x = -Math.sin(q) * 0.75 * k; l.knee.rotation.x = Math.max(0, Math.sin(q + 1.4)) * 1.3 * k; l.foot.rotation.x = -Math.max(0, Math.sin(q + 1.4)) * 0.6 * k; });
    e.body.position.y = 1.15 + Math.abs(Math.sin(p)) * 0.12 * k; e.body.rotation.x = 0.12 * k; e.neck.rotation.x = 0.35 * k + Math.sin(p * 2) * 0.08 * k; e.head.rotation.x = -0.3 * k; e.head.rotation.y = 0; };
  e.peck = (T, sp = 4) => { e.stand(T); const k = Math.pow(Math.max(0, Math.sin(T * sp + e.ph)), 2); e.neck.rotation.x = 0.2 + k * 1.75; e.head.rotation.x = k * 0.4; e.jaw.rotation.x = k * 0.3; };
  e.expr('normal'); g.scale.setScalar(o.s ?? 1); return e;
}
function emu(s, x, z, ry = 0, o = {}) { const e = makeEmu({ col: EMUBODY[Math.floor(Math.random() * 3)], ...o }); e.g.position.set(x, 0, z); e.g.rotation.y = ry; s.add(e.g); e.userData = { x0: x, z0: z }; return e; }
function herd(s, n, cx, cz, rx, rz, ry = 0, seed = 5, minD = 1.3) { L.reseed(seed); const a = []; let tries = 0; while (a.length < n && tries++ < n * 40) { const x = cx + (L.RNG() - 0.5) * 2 * rx, z = cz + (L.RNG() - 0.5) * 2 * rz; if (a.some(e => Math.hypot(e.g.position.x - x, e.g.position.z - z) < minD)) continue; const e = emu(s, x, z, ry + (L.RNG() - 0.5) * 0.4, { s: 0.92 + L.RNG() * 0.16 }); e.ph = L.RNG() * 10; a.push(e); } return a; }
// ---- dust puffs
let DUSTTEX = null;
function dust(s, n = 30, col = 0xd99a6a) { if (!DUSTTEX) DUSTTEX = L.canvasTex(128, 128, (g, w, h) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.85)'); r.addColorStop(0.5, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const ps = []; for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: DUSTTEX, color: col, transparent: true, depthWrite: false, opacity: 0.6 })); sp.userData.ph = i / n; s.add(sp); ps.push(sp); }
  // emit(T, getPos(i) -> Vector3 source, dirBack)
  return (T, src, rate = 1.2, life = 1.0, size = 1.6) => ps.forEach((p, i) => { const k = (T * rate + p.userData.ph) % 1; const o = src(i, Math.floor(T * rate + p.userData.ph)); if (!o) { p.visible = false; return; } p.visible = true; p.position.set(o.x + (Math.sin(i * 7.3) * 0.5) * k, 0.25 + k * 0.9 * size * 0.5, o.z + (Math.cos(i * 3.1) * 0.5) * k); p.scale.setScalar(size * (0.3 + k)); p.material.opacity = 0.55 * (1 - k); }); }
// ---- props
function makeLewis() { const g = new THREE.Group(); const gm = L.mat(0x2b2b2d, { m: 0.8, r: 0.35 }), wd = L.mat(0x6a3a1a, { r: 0.5 });
  L.mesh(L.cyl(0.075, 0.075, 0.8, 20), gm, 0, 0, 0.45, g).rotation.x = Math.PI / 2; for (let i = 0; i < 7; i++) L.mesh(L.cyl(0.08, 0.08, 0.02, 20), gm, 0, 0, 0.15 + i * 0.1, g).rotation.x = Math.PI / 2;
  L.mesh(L.cyl(0.025, 0.025, 0.25, 10), gm, 0, 0, 0.95, g).rotation.x = Math.PI / 2; L.mesh(L.cyl(0.045, 0.03, 0.08, 12), gm, 0, 0, 1.07, g).rotation.x = Math.PI / 2;
  L.mesh(L.box(0.12, 0.14, 0.4), gm, 0, 0, -0.1, g); const mag = new THREE.Group(); mag.position.set(0, 0.12, -0.05); g.add(mag); L.mesh(L.cyl(0.2, 0.2, 0.06, 28), gm, 0, 0, 0, mag); for (let i = 0; i < 12; i++) L.mesh(L.box(0.02, 0.065, 0.18), L.mat(0x3a3a3c, { m: 0.7 }), Math.sin(i / 12 * 6.28) * 0.1, 0, Math.cos(i / 12 * 6.28) * 0.1, mag).rotation.y = i / 12 * 6.28;
  const st = L.mesh(L.box(0.07, 0.14, 0.45), wd, 0, -0.04, -0.5, g); st.rotation.x = 0.12; L.mesh(L.box(0.04, 0.12, 0.05), wd, 0, -0.12, -0.22, g);
  for (const sx of [-1, 1]) { const lg = L.mesh(L.cyl(0.012, 0.012, 0.5, 6), gm, sx * 0.1, -0.22, 0.7, g); lg.rotation.set(0.25, 0, sx * 0.3); }
  const fl = sparkle(g, 0xffc040, 0.7); fl.position.set(0, 0, 1.2); fl.visible = false; g.userData = { mag, flash: fl }; return g; }
function tracers(s, n = 10) { const m = L.mat(0xffe08a, { e: 0xffc040, ei: 3 }); const bs = []; for (let i = 0; i < n; i++) { const b = L.mesh(L.cap(0.025, 0.5), m, 0, -10, 0, s); b.castShadow = false; b.userData.ph = i / n; bs.push(b); }
  return (T, from, dir, spread = 0.15, range = 30, on = true) => bs.forEach((b, i) => { if (!on) { b.visible = false; return; } const k = (T * 3 + b.userData.ph) % 1; const d = dir.clone().normalize(); const sx = Math.sin(i * 12.9 + Math.floor(T * 3 + b.userData.ph) * 4.1) * spread, sy = Math.cos(i * 7.7 + Math.floor(T * 3 + b.userData.ph) * 2.3) * spread * 0.5; const dd = V(d.x + sx * d.z, d.y + sy, d.z - sx * d.x).normalize(); b.visible = true; b.position.copy(from).addScaledVector(dd, k * range); b.quaternion.setFromUnitVectors(V(0, 1, 0), dd); }); }
function fire(gun, T, on = true) { const f = gun.userData.flash; f.visible = on && ((T * 16) % 1) < 0.45; f.scale.setScalar(0.5 + ((T * 37) % 1) * 0.5); f.material.rotation = T * 20; gun.position.z = gun.userData.z0 ?? gun.position.z; if (on) gun.userData.mag.rotation.y = T * 8; }
function makeTruck(col = 0x2f4a3a) { const g = new THREE.Group(); const m = L.mat(col, { r: 0.45, phys: true, cc: 0.5 }), bk = L.mat(0x151515, { r: 0.5 }), wd = L.mat(0x7a5a38, { r: 0.7 });
  L.mesh(L.box(1.5, 0.15, 5.2), bk, 0, 0.75, 0, g); L.mesh(L.box(1.1, 0.75, 1.5), m, 0, 1.2, 1.75, g); const gr = L.mesh(L.box(0.95, 0.65, 0.05), L.mat(0xb0b0b0, { m: 0.9, r: 0.3 }), 0, 1.2, 2.52, g);
  L.mesh(L.box(1.6, 1.25, 1.2), m, 0, 1.55, 0.45, g); L.mesh(L.box(1.65, 0.08, 1.35), bk, 0, 2.2, 0.45, g); L.mesh(L.box(1.3, 0.55, 0.05), L.mat(0x9fc6e0, { r: 0.05, m: 0.5, phys: true, cc: 1 }), 0, 1.75, 1.06, g);
  for (const sx of [-1, 1]) { L.mesh(L.box(0.05, 0.5, 0.8), L.mat(0x9fc6e0, { r: 0.05, m: 0.5 }), sx * 0.81, 1.75, 0.45, g); const fe = L.mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 20, 1, false, 0, Math.PI), m, sx * 0.72, 0.75, 1.75, g); fe.rotation.z = Math.PI / 2; fe.rotation.y = Math.PI / 2; L.mesh(L.sph(0.12, 14), L.mat(0xfff6c8, { e: 0xfff0a0, ei: 0.4 }), sx * 0.42, 1.45, 2.5, g); }
  L.mesh(L.box(1.8, 0.12, 2.9), wd, 0, 0.9, -1.45, g); for (const sx of [-1, 1]) L.mesh(L.box(0.08, 0.45, 2.9), wd, sx * 0.88, 1.15, -1.45, g); L.mesh(L.box(1.8, 0.45, 0.08), wd, 0, 1.15, -2.88, g);
  const wheels = []; for (const [x, z] of [[0.82, 1.75], [-0.82, 1.75], [0.82, -1.6], [-0.82, -1.6]]) { const w = new THREE.Group(); w.position.set(x, 0.45, z); g.add(w); L.mesh(L.cyl(0.45, 0.45, 0.22, 24), 0x1a1a1a, 0, 0, 0, w).rotation.z = Math.PI / 2; L.mesh(L.cyl(0.24, 0.24, 0.24, 16), L.mat(0xa82a2a, { r: 0.4 }), 0, 0, 0, w).rotation.z = Math.PI / 2; for (let k = 0; k < 6; k++) { const sp = L.mesh(L.box(0.25, 0.04, 0.04), L.mat(0xd8d0c0), 0, 0, 0, w); sp.rotation.x = k / 6 * Math.PI; } wheels.push(w); }
  g.userData.wheels = wheels; return g; }
function ammoBox(n = 1) { const g = new THREE.Group(); const m = L.mat(0x4a5a32, { r: 0.6 }); L.mesh(L.box(0.6, 0.35, 0.35), m, 0, 0.175, 0, g); L.mesh(L.box(0.62, 0.06, 0.37), L.mat(0x3a4a28), 0, 0.33, 0, g); L.mesh(L.box(0.15, 0.03, 0.04), L.mat(0x222222), 0, 0.37, 0, g);
  const lb = L.mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshStandardMaterial({ map: L.canvasTex(160, 80, (q, w, h) => { q.fillStyle = '#d8cfa8'; q.fillRect(0, 0, w, h); q.fillStyle = '#222'; q.font = '900 30px Inter Display'; q.textAlign = 'center'; q.fillText('.303', w / 2, 34); q.font = '700 18px Inter Display'; q.fillText('1000 SCHUSS', w / 2, 62); }) }), 0, 0.18, 0.176, g); return g; }
function makeGum(sc = 1) { const g = new THREE.Group(); const bark = L.mat(0xe8e0d0, { r: 0.8 }); L.mesh(L.cyl(0.14, 0.24, 3.2, 10), bark, 0, 1.6, 0, g);
  for (const [a, l] of [[0.6, 1.8], [-0.7, 1.6], [0.1, 1.4]]) { const b = L.mesh(L.cyl(0.06, 0.12, l, 8), bark, Math.sin(a) * l * 0.4, 3.0 + l * 0.35, 0, g); b.rotation.z = -a; }
  const lm = [L.mat(0x7a9a5a, { r: 0.9, fab: true }), L.mat(0x6a8a4e, { r: 0.9 }), L.mat(0x8aa868, { r: 0.9 })];
  for (let i = 0; i < 7; i++) { const c = L.mesh(L.sph(0.9, 14), lm[i % 3], (L.RNG() - 0.5) * 2.6, 3.9 + L.RNG() * 1.2, (L.RNG() - 0.5) * 1.6, g); c.scale.set(1.1 + L.RNG() * 0.4, 0.55, 1); }
  g.scale.setScalar(sc); return g; }
function makeWindmill() { const g = new THREE.Group(); const m = L.mat(0x9aa0a6, { m: 0.7, r: 0.4 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const lg = L.mesh(L.cyl(0.04, 0.05, 7.2, 6), m, x * 0.45, 3.5, z * 0.45, g); lg.rotation.set(-z * 0.12, 0, x * 0.12); }
  for (let i = 1; i < 6; i++) { const w = 1.6 - i * 0.22; for (const [x, z, ry] of [[0, 1, 0], [0, -1, 0], [1, 0, Math.PI / 2], [-1, 0, Math.PI / 2]]) { const b = L.mesh(L.box(w, 0.05, 0.05), m, x * w / 2, i * 1.25, z * w / 2, g); b.rotation.y = ry; } }
  const hub = new THREE.Group(); hub.position.set(0, 7.3, 0.4); g.add(hub); const fan = new THREE.Group(); hub.add(fan); for (let i = 0; i < 14; i++) { const bl = L.mesh(L.box(0.3, 1.5, 0.03), L.mat(0xd8dde3, { m: 0.6, r: 0.35 }), 0, 0.95, 0, fan); bl.geometry = bl.geometry.clone(); bl.rotation.set(0, 0.35, 0); const p = new THREE.Group(); p.rotation.z = i / 14 * Math.PI * 2; p.add(bl); fan.add(p); }
  L.mesh(L.cyl(0.18, 0.18, 0.3, 12), m, 0, 0, 0, hub).rotation.x = Math.PI / 2; const tl = L.mesh(L.box(0.04, 0.9, 1.6), L.mat(0xb3202a, { r: 0.6 }), 0, 0.1, -1.6, hub); L.mesh(L.box(0.06, 0.06, 1.6), m, 0, 0, -0.9, hub);
  L.tick((t, T) => { fan.rotation.z = T * 2.5; }); return g; }
function wheat(n, x0, x1, z0, z1, seed = 4, mask = null) { L.reseed(seed); const geo = new THREE.CylinderGeometry(0.012, 0.016, 1, 4); geo.translate(0, 0.5, 0); const hg = L.cap(0.035, 0.16); hg.translate(0, 1.05, 0);
  const sm = new THREE.InstancedMesh(geo, L.mat(0xc9a248, { r: 0.9 }), n), hm = new THREE.InstancedMesh(hg, L.mat(0xe6bd5a, { r: 0.8, fab: true }), n); const d = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const x = x0 + (x1 - x0) * L.RNG(), z = z0 + (z1 - z0) * L.RNG(); if (mask && !mask(x, z)) continue; d.position.set(x, 0, z); d.rotation.set((L.RNG() - 0.5) * 0.3, L.RNG() * 6, (L.RNG() - 0.5) * 0.3); d.scale.set(1, 0.75 + L.RNG() * 0.4, 1); d.updateMatrix(); sm.setMatrixAt(k, d.matrix); hm.setMatrixAt(k, d.matrix); k++; }
  sm.count = hm.count = k; sm.castShadow = hm.castShadow = true; sm.receiveShadow = true; const g = new THREE.Group(); g.add(sm, hm); return g; }
function wireFence(len = 20, posts = 1) { const g = new THREE.Group(); const pm = L.mat(0x6a4a2a, { r: 0.8 }), wm = L.mat(0x8a8a8a, { m: 0.8, r: 0.4 }); const ps = [];
  for (let i = 0; i <= len / 2.5; i++) { const p = L.mesh(L.cyl(0.06, 0.07, 1.3, 8), pm, -len / 2 + i * 2.5, 0.65, 0, g); ps.push(p); }
  const ws = []; for (const y of [0.4, 0.75, 1.1]) ws.push(L.mesh(L.cyl(0.008, 0.008, len, 4), wm, 0, y, 0, g)); ws.forEach(w => w.rotation.z = Math.PI / 2); g.userData = { ps, ws }; return g; }
function dirtTex() { return L.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c9733f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = Math.random(); g.fillStyle = v < 0.5 ? `rgba(150,70,35,${Math.random() * 0.35})` : `rgba(235,160,100,${Math.random() * 0.3})`; const r = 1 + Math.random() * 4; g.fillRect(Math.random() * w, Math.random() * h, r, r); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,120,70,${0.25 + Math.random() * 0.3})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 8, 0, 7); g.fill(); } }, 40); }
function outback(s, o = {}) {
  s.background = L.skyTex(o.top ?? '#2f7fd6', o.mid ?? '#8cc0ee', o.bot ?? '#f6dcb4'); s.fog = new THREE.Fog(o.fog ?? 0xefcfa8, o.f0 ?? 50, o.f1 ?? 420);
  const gr = L.mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: dirtTex(), roughness: 1, envMapIntensity: 0.3 }), 0, 0, 0, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  L.reseed(o.seed ?? 12);
  const scrubG = new THREE.SphereGeometry(0.5, 10, 8); const scrub = new THREE.InstancedMesh(scrubG, L.mat(0x8a9a5a, { r: 0.95, fab: true }), 260); const d = new THREE.Object3D();
  for (let i = 0; i < 260; i++) { let x, z; do { x = (L.RNG() - 0.5) * 160; z = -L.RNG() * 150 + 20; } while (o.clear && Math.abs(x - o.clear[0]) < o.clear[2] && Math.abs(z - o.clear[1]) < o.clear[3]); d.position.set(x, 0.12, z); const sc = 0.4 + L.RNG() * 0.8; d.scale.set(sc * 1.3, sc * 0.6, sc); d.rotation.y = L.RNG() * 6; d.updateMatrix(); scrub.setMatrixAt(i, d.matrix); }
  scrub.castShadow = true; s.add(scrub);
  for (let i = 0; i < (o.trees ?? 9); i++) { let x = (L.RNG() - 0.5) * 120, z = -20 - L.RNG() * 90; if (o.clear && Math.abs(x - o.clear[0]) < o.clear[2] + 4 && Math.abs(z - o.clear[1]) < o.clear[3] + 4) x += 30 * Math.sign(x || 1); const t = makeGum(0.8 + L.RNG() * 0.6); t.position.set(x, 0, z); t.rotation.y = L.RNG() * 6; s.add(t); }
  const hm = L.mat(o.hill ?? 0xb8603a, { r: 1, env: 0.1 }); for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (i / 17 - 0.5) * 2.6; const h = L.mesh(new THREE.CylinderGeometry(20 + L.RNG() * 25, 35 + L.RNG() * 30, 10 + L.RNG() * 22, 7), hm, Math.cos(a) * 360, 2, Math.sin(a) * 360, s); h.castShadow = false; }
  for (let i = 0; i < 6; i++) { const c = L.makeCloud(7 + L.RNG() * 6); c.position.set(-200 + i * 80 + L.RNG() * 20, 55 + L.RNG() * 25, -280 - L.RNG() * 60); s.add(c); }
  s.add(L.makeBirds(4, V(-10, 20, -40)));
  if (o.farm) { const h = L.makeHouse(0xeee4cc, 0x8f969c); h.position.set(o.farm[0], 0, o.farm[1]); h.rotation.y = o.farm[2] ?? 0; s.add(h); const tk = L.mesh(L.cyl(1.0, 1.0, 1.8, 20), L.mat(0xb8bec4, { m: 0.7, r: 0.4 }), o.farm[0] + 5.5, 2.6, o.farm[1], s); L.mesh(L.box(1.8, 1.7, 1.8), L.mat(0x6a4a2a), o.farm[0] + 5.5, 0.85, o.farm[1], s); const wm = makeWindmill(); wm.position.set(o.farm[0] - 8, 0, o.farm[1] - 3); s.add(wm); }
  if (o.wheat) s.add(wheat(o.wheat.n ?? 5000, ...o.wheat.r, o.wheat.seed ?? 4, o.wheat.mask));
  if (o.fence) { const f = wireFence(o.fence[2] ?? 30); f.position.set(o.fence[0], 0, o.fence[1]); f.rotation.y = o.fence[3] ?? 0; s.add(f); s.userData.fence = f; }
  return lights(s, { sky: o.sky ?? 0xdfe9f7, ground: 0xa0603a, hi: o.hi ?? 1.15, si: o.si ?? 2.8, dir: o.dir ?? [7, 11, 6], sun: o.sun ?? 0xfff0d0, sunCol: o.sunCol, target: o.target ?? V(0, 1, 0), sr: o.sr ?? 8, sunSprite: o.sunSprite });
}
const DUSK = { top: '#2b2a6b', mid: '#e3735a', bot: '#ffc27a', fog: 0xf2a070, sun: 0xffb070, dir: [-8, 4, -12], sunCol: '#ffcf8a', si: 2.0, hill: 0x8a4a3a };
function speedLines(g, W, H, T, k = 1, dir = 1) { if (k <= 0) return; g.save(); g.globalAlpha = 0.5 * k; g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const y = H * (0.15 + ((i * 0.137) % 1) * 0.7); const x = ((i * 0.31 + T * 2.5 * (1 + i % 3 * 0.3)) % 1.4 - 0.2) * W; g.lineWidth = W * (0.004 + (i % 3) * 0.002); g.beginPath(); g.moveTo(dir > 0 ? W - x : x, y); g.lineTo(dir > 0 ? W - x - W * 0.18 : x + W * 0.18, y); g.stroke(); } g.restore(); }
function gauge(g, W, H, v, max = 60, k = 1, x = 0.5, y = 0.27) { if (k <= 0) return; const R = W * 0.2, cx = W * x, cy = H * y; g.save(); g.globalAlpha = clamp(k * 3); const sc = backOut(clamp(k * 2)); g.translate(cx, cy); g.scale(sc, sc);
  g.fillStyle = 'rgba(15,18,30,0.85)'; g.beginPath(); g.arc(0, 0, R * 1.12, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = W * 0.008; g.stroke(); const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
  for (let i = 0; i <= 12; i++) { const a = a0 + (a1 - a0) * i / 12; g.strokeStyle = i >= 10 ? '#FF453A' : '#fff'; g.lineWidth = W * (i % 2 ? 0.004 : 0.008); g.beginPath(); g.moveTo(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82); g.lineTo(Math.cos(a) * R * 0.98, Math.sin(a) * R * 0.98); g.stroke(); if (i % 2 === 0) { g.fillStyle = '#fff'; g.font = `800 ${W * 0.03}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i * 5), Math.cos(a) * R * 0.64, Math.sin(a) * R * 0.64); } }
  const a = a0 + (a1 - a0) * clamp(v / max); g.strokeStyle = '#FFD60A'; g.lineWidth = W * 0.012; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85); g.stroke(); g.fillStyle = '#FFD60A'; g.beginPath(); g.arc(0, 0, W * 0.02, 0, 7); g.fill();
  g.fillStyle = '#FFD60A'; g.font = `900 ${W * 0.06}px "Inter Display"`; g.textAlign = 'center'; g.fillText(Math.round(v) + ' km/h', 0, R * 0.62); g.restore(); }
function counter(g, W, H, label, val, k, col = '#FFD60A', y = 0.26) { if (k <= 0) return; const s = W * 0.12; g.save(); g.translate(W / 2, H * y); const sc = backOut(clamp(k * 3)); g.scale(sc, sc); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = `900 ${s}px "Inter Display"`; g.lineWidth = s * 0.16; g.strokeStyle = '#000'; const txt = Math.round(val).toLocaleString('de-DE'); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0);
  g.font = `900 ${s * 0.4}px "Inter Display"`; g.lineWidth = s * 0.08; g.strokeText(label, 0, s * 0.72); g.fillStyle = '#fff'; g.fillText(label, 0, s * 0.72); g.restore(); }
function haha(g, W, H, T, t, txt = 'HA HA!', pts = [[0.25, 0.22, -0.2, 0.1], [0.75, 0.27, 0.2, 0.4], [0.32, 0.4, -0.1, 0.7]]) { g.save(); g.font = `900 ${W * 0.08}px "Inter Display"`; g.fillStyle = '#FFD60A'; g.strokeStyle = '#000'; g.lineWidth = W * 0.012; g.textAlign = 'center'; for (const [x, y, a, d] of pts) { if (t < d) continue; g.save(); g.translate(W * x, H * y + Math.sin(T * 12 + x * 9) * 10); g.rotate(a); const sc = backOut(clamp((t - d) * 5)); g.scale(sc, sc); g.strokeText(txt, 0, 0); g.fillText(txt, 0, 0); g.restore(); } g.restore(); }
function aimGun(c, gun) { c.arms[0].sh.rotation.set(-1.45, 0.35, 0); c.arms[1].sh.rotation.set(-1.3, -0.3, 0); c.arms[0].el.rotation.x = -0.3; c.arms[1].el.rotation.x = -0.4; }
function prone(c, gun) { c.g.rotation.x = Math.PI / 2 - 0.05; c.g.position.y = 0.25; c.legs.forEach(l => { l.hip.rotation.x = 0; l.knee.rotation.x = 0; }); c.arms.forEach(a => { a.sh.rotation.set(-2.9, 0, 0); a.el.rotation.x = 0; }); c.head.rotation.x = -1.2; }
function gunPost(s, x, z, ry = 0) { const gun = makeLewis(); gun.position.set(x, 0.55, z); gun.rotation.y = ry; s.add(gun); for (let i = 0; i < 6; i++) { const sb = L.mesh(L.cap(0.18, 0.35), L.mat(0xb89a6a, { fab: true, r: 0.95 }), x + Math.sin(ry) * 0.9 + Math.cos(ry) * (-1.0 + i * 0.4), 0.18, z + Math.cos(ry) * 0.9 - Math.sin(ry) * (-1.0 + i * 0.4), s); sb.rotation.z = Math.PI / 2; sb.rotation.y = ry; } return gun; }
function shells(s, n, x, z, r = 0.8) { const m = L.mat(0xd9a23a, { m: 0.9, r: 0.25 }); const a = []; for (let i = 0; i < n; i++) { const c = L.mesh(L.cyl(0.02, 0.02, 0.09, 8), m, x + (Math.random() - 0.5) * r * 2, 0.02, z + (Math.random() - 0.5) * r * 2, s); c.rotation.set(Math.PI / 2, Math.random() * 6, Math.random() * 6); c.castShadow = false; a.push(c); } return a; }

// ================= VIDEO 06 – Pickles & der WM-Pokal (London 1966) =================
const R_ = () => L.RNG();
const DAVID = { skin: 0xf2c4a0, shirt: 0x4a6b8f, sleeve: 0x4a6b8f, pants: 0x3a3a44, hair: 0x2a1a10, mustache: false, shoes: 0x2a1a10, armSkin: false };
const BOBBY = { skin: 0xe9b48c, shirt: 0x1b2340, sleeve: 0x1b2340, pants: 0x1b2340, hair: 0x3a2a1a, mustache: true, armSkin: false, shoes: 0x0a0a0a };
const BOBBY2 = { ...BOBBY, skin: 0xf3c7a8, hair: 0xb07a3a, mustache: false };
const GUARD = { skin: 0xf0c09a, shirt: 0x4a5560, sleeve: 0x4a5560, pants: 0x2f353c, hair: 0x9a9a9a, mustache: true, armSkin: false, badge: true, belly: true };
const GUARD2 = { ...GUARD, skin: 0xe2a77f, hair: 0x3a2a1a, belly: false, mustache: false };
const THIEF = { skin: 0xe2b090, shirt: 0x2a2a30, sleeve: 0x2a2a30, pants: 0x1a1a1e, hair: 0x111111, mustache: true, armSkin: false, shoes: 0x111111 };
const BLACKMAILER = { skin: 0xeab890, shirt: 0xb09a6a, sleeve: 0xb09a6a, pants: 0x5a4a3a, hair: 0x3a3a3a, suit: true, tie: 0x5a1a1a, mustache: true, armSkin: false };
const DETECTIVE = { skin: 0xf0c8a8, shirt: 0x5a4632, sleeve: 0x5a4632, pants: 0x5a4632, hair: 0x6a4a2a, suit: true, tie: 0x1d2a44, mustache: false, armSkin: false };
const OFFICIAL = { skin: 0xf2b48e, shirt: 0x3a3c44, sleeve: 0x3a3c44, pants: 0x3a3c44, hair: 0xd0d0d0, suit: true, tie: 0x9b1d2a, glasses: true, belly: true, armSkin: false };
const CIVS = [{ skin: 0xf3c7a8, shirt: 0x8a6a3a, sleeve: 0x8a6a3a, pants: 0x3a3a3a, hair: 0x5a3a1a, suit: true, tie: 0x2a2a6a, armSkin: false, hat: 'bowler' },
  { ...WIFE, dress: 0xd9822b, shirt: 0xd9822b, sleeve: 0xd9822b, hair: 0xc9952b },
  { skin: 0xc68a5e, shirt: 0x2e7d6b, sleeve: 0x2e7d6b, pants: 0x2a2a2a, hair: 0x111111, mustache: false, armSkin: false },
  { ...WIFE, dress: 0x3a6fb0, shirt: 0x3a6fb0, sleeve: 0x3a6fb0, hair: 0x2a1a10, skin: 0xe8b08a },
  { skin: 0xf0c09a, shirt: 0x5a5a5a, sleeve: 0x5a5a5a, pants: 0x5a5a5a, hair: 0xdddddd, suit: true, tie: 0x8a1a1a, armSkin: false, glasses: true, hat: 'fedora' }];
const ENG = i => ({ skin: [0xf3c7a8, 0xe9b48c, 0xf6c9a5, 0xf0c09a][i % 4], shirt: 0xd0202a, sleeve: 0xd0202a, pants: 0xf4f4f4, hair: [0x2a1a10, 0xc9952b, 0x5a3a1a, 0x111111][i % 4], mustache: false, shoes: 0x111111 });
const GER = i => ({ skin: [0xf3c7a8, 0xe9b48c, 0xf6c9a5][i % 3], shirt: 0xf6f6f6, sleeve: 0xf6f6f6, pants: 0x111111, hair: [0x5a3a1a, 0xc9952b, 0x2a1a10][i % 3], mustache: false, shoes: 0x111111 });

function bobbyHelmet(c) { const h = new THREE.Group(); h.position.set(0, 0.2, -0.01); c.head.add(h); const m = L.mat(0x141a2e, { r: 0.45, fab: true });
  const d = L.mesh(new THREE.SphereGeometry(0.345, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0, 0, h); d.scale.set(1, 1.5, 1.08);
  L.mesh(new THREE.TorusGeometry(0.35, 0.035, 8, 32), m, 0, 0.01, 0, h).rotation.x = Math.PI / 2;
  const sil = L.mat(0xd8dde2, { m: 0.9, r: 0.25 }); L.mesh(L.sph(0.045, 12), sil, 0, 0.53, 0, h);
  const st = L.mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 8), sil, 0, 0.2, 0.33, h); st.rotation.x = Math.PI / 2 - 0.3; return h; }
function bobby(s, x, z, ry = 0, i = 0) { const c = guy(s, i % 2 ? BOBBY2 : BOBBY, x, 0, z, ry); c.hat = bobbyHelmet(c); for (let k = 0; k < 4; k++) L.mesh(L.sph(0.018, 8), L.mat(0xd8dde2, { m: 0.9, r: 0.25 }), 0, 1.24 - k * 0.12, 0.215, c.g); return c; }
function guard(s, x, z, ry = 0, i = 0) { const c = guy(s, i ? GUARD2 : GUARD, x, 0, z, ry); CAPHAT(c, 0x2a3038); return c; }
function thief(s, x, z, ry = 0) { const c = guy(s, THIEF, x, 0, z, ry); c.hat = L.flatCap(c.head, 0x2a2a2a); return c; }
function civ(s, i, x, z, ry = 0) { return person(s, CIVS[i % CIVS.length], x, 0, z, ry); }
function tiptoe(c, t, sp = 6) { c.legs.forEach((l, i) => { l.hip.rotation.x = Math.sin(t * sp + i * Math.PI) * 0.45 - 0.1; l.knee.rotation.x = 0.4 + Math.max(0, Math.sin(t * sp + i * Math.PI)) * 0.7; }); c.g.position.y = Math.abs(Math.sin(t * sp)) * 0.05; c.body.rotation.x = 0.18; }

// ---- Pickles (black & white collie mix)
function makeDog(o = {}) {
  const g = new THREE.Group(); const blk = L.mat(0x1d1b1e, { r: 0.8, fab: true }), wht = L.mat(0xf4f1ea, { r: 0.85, fab: true }), tan = L.mat(0xc0783a, { r: 0.8, fab: true });
  const nm = L.mat(0x0c0c0c, { r: 0.12, phys: true, cc: 1 }), pink = L.mat(0xe8707e, { r: 0.45, phys: true, cc: 0.6 }), dark = L.mat(0x3a0d12, { r: 0.9 });
  const body = new THREE.Group(); body.position.y = 0.48; g.add(body);
  const torso = L.mesh(L.cap(0.19, 0.4), blk, 0, 0, 0, body); torso.rotation.x = Math.PI / 2;
  const chest = L.mesh(L.sph(0.16, 24), wht, 0, -0.03, 0.24, body); chest.scale.set(0.95, 1.15, 0.85);
  const belly = L.mesh(L.sph(0.15, 24), wht, 0, -0.09, 0.02, body); belly.scale.set(0.85, 0.6, 1.7);
  const neck = new THREE.Group(); neck.position.set(0, 0.08, 0.3); body.add(neck);
  const nk = L.mesh(L.cap(0.1, 0.14), blk, 0, 0.1, 0.03, neck); nk.rotation.x = 0.45;
  const nkw = L.mesh(L.cap(0.085, 0.1), wht, 0, 0.06, 0.08, neck); nkw.rotation.x = 0.45;
  const collar = L.mesh(new THREE.TorusGeometry(0.105, 0.022, 8, 24), L.mat(o.collar ?? 0xd62828, { r: 0.35, phys: true, cc: 0.6 }), 0, 0.1, 0.04, neck); collar.rotation.x = Math.PI / 2 + 0.45;
  const tag = L.mesh(L.cyl(0.03, 0.03, 0.008, 16), L.mat(0xf2c14e, { m: 1, r: 0.2 }), 0, 0.02, 0.15, neck); tag.rotation.x = Math.PI / 2 + 0.3;
  const head = new THREE.Group(); head.position.set(0, 0.22, 0.08); head.scale.setScalar(1.25); neck.add(head);
  L.mesh(L.sph(0.16, 32), blk, 0, 0, 0, head).scale.set(1, 0.95, 1);
  const blaze = L.mesh(L.sph(0.05, 16), wht, 0, 0.07, 0.125, head); blaze.scale.set(0.5, 1.7, 0.5);
  const muz = L.mesh(L.sph(0.095, 24), wht, 0, -0.05, 0.14, head); muz.scale.set(0.85, 0.72, 1.15);
  L.mesh(L.sph(0.034, 16), nm, 0, -0.015, 0.25, head).scale.set(1.35, 1, 1);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.08, 0.1); head.add(jaw);
  L.mesh(L.sph(0.07, 16), wht, 0, -0.01, 0.06, jaw).scale.set(0.8, 0.45, 1.1);
  const mouthIn = L.mesh(L.sph(0.06, 16), dark, 0, 0.014, 0.06, jaw); mouthIn.scale.set(0.75, 0.3, 1.0);
  const tongue = L.mesh(L.cap(0.035, 0.07), pink, 0, -0.03, 0.13, jaw); tongue.rotation.x = 1.25; tongue.scale.set(1.2, 1, 0.5);
  const pupils = [], brows = [];
  for (const sx of [-1, 1]) {
    const ew = L.mesh(L.sph(0.05, 24), L.mat(0xffffff, { r: 0.2 }), sx * 0.066, 0.035, 0.122, head); ew.scale.set(1, 1.1, 0.7);
    const pu = new THREE.Group(); pu.position.set(sx * 0.066, 0.035, 0.148); head.add(pu); pu.userData.x0 = sx * 0.066;
    L.mesh(L.sph(0.029, 16), L.mat(0x2a1a10, { r: 0.1, phys: true, cc: 1 }), 0, 0, 0, pu); L.mesh(L.sph(0.009, 8), L.mat(0xffffff, { e: 0xffffff, ei: 1 }), 0.01, 0.012, 0.024, pu);
    const br = L.mesh(L.sph(0.022, 12), tan, sx * 0.062, 0.1, 0.125, head); br.scale.set(1.4, 0.7, 0.6); brows.push(br); pupils.push(pu);
  }
  const ears = []; for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * 0.11, 0.11, -0.02); head.add(p); const e = L.mesh(L.sph(0.075, 16), blk, sx * 0.02, -0.07, 0, p); e.scale.set(0.45, 1.25, 0.9); ears.push(p); }
  const legs = []; for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const hp = new THREE.Group(); hp.position.set(sx * 0.1, -0.06, sz * 0.2); body.add(hp);
    if (sz < 0) L.mesh(L.sph(0.11, 16), blk, 0, -0.04, 0, hp).scale.set(0.75, 1, 1.1);
    L.mesh(L.cap(0.055, 0.2), sz > 0 ? wht : blk, 0, -0.17, 0, hp); L.mesh(L.cap(0.05, 0.12), wht, 0, -0.32, 0, hp);
    L.mesh(L.sph(0.058, 16), wht, 0, -0.4, 0.03, hp).scale.set(1, 0.65, 1.35); legs.push(hp); }
  const tail = new THREE.Group(); tail.position.set(0, 0.08, -0.36); body.add(tail);
  L.mesh(L.cap(0.05, 0.16), blk, 0, 0.1, -0.05, tail).rotation.x = -0.5; L.mesh(L.cap(0.045, 0.12), wht, 0, 0.23, -0.13, tail).rotation.x = -0.9;
  const d = { g, body, neck, head, jaw, tongue, ears, legs, tail, pupils, brows, tag };
  d.look = (x, y) => pupils.forEach(p => { p.position.x = p.userData.x0 + x * 0.016; p.position.y = 0.035 + y * 0.016; });
  d.reset = () => { body.rotation.set(0, 0, 0); body.position.set(0, 0.48, 0); body.scale.set(1, 1, 1); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); head.position.set(0, 0.22, 0.08); legs.forEach(l => l.rotation.set(0, 0, 0)); jaw.rotation.x = 0; tongue.visible = mouthIn.visible = false; ears.forEach((e, i) => e.rotation.set(0, 0, (i ? 1 : -1) * 0.35)); brows.forEach(b => b.position.y = 0.1); };
  d.wag = (t, sp = 14, a = 0.55) => tail.rotation.set(-0.2, Math.sin(t * sp) * a, 0);
  d.pant = (t, k = 1) => { jaw.rotation.x = (0.32 + Math.sin(t * 18) * 0.06) * k; tongue.visible = mouthIn.visible = k > 0; };
  d.happy = (t) => { d.pant(t); brows.forEach(b => b.position.y = 0.115); };
  d.stand = (t) => { d.reset(); d.wag(t, 10, 0.4); body.scale.y = 1 + Math.sin(t * 3) * 0.012; };
  d.walk = (t, sp = 9, k = 1) => { d.reset(); legs.forEach((l, i) => l.rotation.x = Math.sin(t * sp + [0, Math.PI, Math.PI, 0][i]) * 0.55 * k); body.position.y = 0.48 + Math.abs(Math.sin(t * sp)) * 0.025 * k; head.rotation.x = Math.sin(t * sp * 2) * 0.03; d.wag(t, 12, 0.35); ears.forEach((e, i) => e.rotation.x = Math.sin(t * sp * 2 + i) * 0.15); };
  d.run = (t, sp = 15) => { d.walk(t, sp, 1.5); body.rotation.x = Math.sin(t * sp) * 0.06; ears.forEach(e => e.rotation.x = -0.6); };
  d.sniff = (t) => { d.reset(); neck.rotation.x = 0.95; head.rotation.x = 0.35; head.rotation.y = Math.sin(t * 2.5) * 0.25; head.position.z = 0.08 + Math.sin(t * 22) * 0.008; d.wag(t, 16, 0.5); legs[0].rotation.x = legs[1].rotation.x = 0.15; body.rotation.x = 0.12; body.position.y = 0.45; };
  d.sit = (t) => { d.reset(); body.rotation.x = -0.35; body.position.y = 0.47; legs[0].rotation.x = legs[1].rotation.x = 0.35; legs[2].rotation.x = legs[3].rotation.x = -0.25; neck.rotation.x = 0.2; d.wag(t, 9, 0.3); };
  d.reset(); return d;
}
function dog(s, x, z, ry = 0, sc = 1) { const d = makeDog(); d.g.position.set(x, 0, z); d.g.rotation.y = ry; d.g.scale.setScalar(sc); s.add(d.g); return d; }
function leash(s, col = 0xb3202a) { const m = L.mat(col, { r: 0.5 }); let me = null; const a = V(0, 0, 0), b = V(0, 0, 0);
  return (from, to, sag = 0.25) => { if (me) { s.remove(me); me.geometry.dispose(); } s.updateMatrixWorld(true); from.getWorldPosition(a); to.getWorldPosition(b); const mid = a.clone().lerp(b, 0.5); mid.y -= sag; me = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 16, 0.014, 6), m); s.add(me); }; }

// ---- the trophy (generic golden winged-figure cup on a blue base)
function makeCup(sc = 1) {
  const g = new THREE.Group(); g.scale.setScalar(sc); const gm = L.mat(0xf3c24a, { m: 1, r: 0.16, env: 1.7 }), lap = L.mat(0x1f3f99, { r: 0.22, phys: true, cc: 1, env: 1.2 });
  L.mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.1, 8), lap, 0, 0.05, 0, g); L.mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 8), gm, 0, 0.115, 0, g);
  const pts = [[0.085, 0], [0.07, 0.025], [0.045, 0.08], [0.035, 0.15], [0.045, 0.22], [0.05, 0.25], [0.035, 0.28], [0.02, 0.29], [0.001, 0.295]].map(([x, y]) => new THREE.Vector2(x, y));
  L.mesh(new THREE.LatheGeometry(pts, 24), gm, 0, 0.13, 0, g); L.mesh(L.sph(0.03, 16), gm, 0, 0.44, 0.03, g);
  const ws = new THREE.Shape(); ws.moveTo(0, 0); ws.quadraticCurveTo(0.06, 0.04, 0.12, 0.2); ws.quadraticCurveTo(0.08, 0.17, 0.05, 0.14); ws.quadraticCurveTo(0.04, 0.08, 0, 0.05); ws.lineTo(0, 0);
  const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
  for (const sx of [-1, 1]) { const w = L.mesh(wg, gm, sx * 0.02, 0.3, -0.03, g); w.scale.x = sx; w.rotation.y = sx * -0.3; }
  for (const sx of [-1, 1]) { const a = L.mesh(L.cyl(0.012, 0.012, 0.12, 8), gm, sx * 0.05, 0.47, 0.02, g); a.rotation.z = sx * 0.4; }
  L.mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.1, 8, 1, true), L.mat(0xf3c24a, { m: 1, r: 0.16, env: 1.7, ds: true }), 0, 0.56, 0.02, g);
  L.mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 8), gm, 0, 0.51, 0.02, g); L.mesh(new THREE.TorusGeometry(0.105, 0.008, 6, 8), gm, 0, 0.61, 0.02, g).rotation.x = Math.PI / 2;
  return g;
}
function cupGlint(s, cup, n = 3) { const sp = []; for (let i = 0; i < n; i++) sp.push(sparkle(s, 0xfff2c0, 0.3)); return t => { cup.updateMatrixWorld(true); const p = V(0, 0, 0); cup.getWorldPosition(p); const sc = cup.getWorldScale(V(0, 0, 0)).x; sp.forEach((x, i) => { const k = (t * 0.9 + i / n) % 1; x.position.set(p.x + Math.sin(i * 2.4) * 0.09 * sc, p.y + (0.25 + i * 0.12) * sc, p.z + 0.12 * sc); x.scale.setScalar(Math.sin(k * Math.PI) * 0.35 * sc + 0.001); x.material.rotation = t * 2 + i; }); }; }
function vitrine(s, x, z, withCup = true) { const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g);
  L.mesh(L.box(0.8, 1.0, 0.8), L.mat(0x3a2418, { r: 0.4, phys: true, cc: 0.5 }), 0, 0.5, 0, g); const gm = L.mat(0xd9b44a, { m: 0.9, r: 0.3 }); L.mesh(L.box(0.84, 0.05, 0.84), gm, 0, 1.02, 0, g);
  L.mesh(L.box(0.5, 0.08, 0.5), L.mat(0x8a1a2a, { r: 0.9, fab: true }), 0, 1.08, 0, g);
  const gl = L.mesh(L.box(0.78, 0.85, 0.78), L.mat(0xe6f4ff, { t: 0.13, r: 0.02, phys: true, env: 1.6 }), 0, 1.47, 0, g); gl.castShadow = false;
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.mesh(L.box(0.03, 0.85, 0.03), gm, a * 0.39, 1.47, b * 0.39, g); L.mesh(L.box(0.82, 0.03, 0.82), gm, 0, 1.9, 0, g);
  let cup = null; if (withCup) { cup = makeCup(0.85); cup.position.set(0, 1.12, 0); g.add(cup); } g.userData.cup = cup; return g; }

// ---- London set pieces
let BRICK = null; const brickM = () => new THREE.MeshStandardMaterial({ map: BRICK || (BRICK = brickTex(3)), roughness: 0.9, envMapIntensity: 0.3 });
function terrace(s, x0, n, z, o = {}) { const g = new THREE.Group(); g.position.set(x0, 0, z); g.rotation.y = o.ry ?? 0; s.add(g); const bm = brickM(); const wf = L.mat(0xf4f1ea, { r: 0.6 }), gl = L.mat(o.night ? 0xffd27a : 0x2a3a5a, o.night ? { e: 0xffb050, ei: 1.2 } : { r: 0.1, phys: true, cc: 1, env: 1.2 }), roof = L.mat(0x4a4f58, { r: 0.7 });
  const doors = [0x1d3a6a, 0x8a1d22, 0x2d5a3a, 0x1a1a1a, 0xd9a520];
  for (let i = 0; i < n; i++) { const x = i * 5; L.mesh(L.box(5, 6, 5), bm, x, 3, -2.5, g);
    for (const [sz, rz] of [[-1.3, -0.6], [-3.7, 0.6]]) L.mesh(L.box(5.1, 0.15, 3.0), roof, x, 6.75, sz, g).rotation.x = rz;
    L.mesh(L.box(0.7, 1.4, 0.7), bm, x + 2.1, 7.3, -2.5, g); for (const cx of [-0.15, 0.15]) L.mesh(L.cyl(0.08, 0.08, 0.35, 10), L.mat(0xa85a3a), x + 2.1 + cx, 8.1, -2.5, g);
    for (const [wx, wy] of [[-1.2, 1.7], [-1.2, 4.3], [1.2, 4.3]]) { L.mesh(L.box(1.15, 1.55, 0.08), wf, x + wx, wy, 0.02, g); L.mesh(L.box(0.95, 1.35, 0.08), gl, x + wx, wy, 0.05, g); L.mesh(L.box(0.06, 1.35, 0.1), wf, x + wx, wy, 0.07, g); L.mesh(L.box(1.3, 0.1, 0.25), wf, x + wx, wy - 0.8, 0.1, g); }
    L.mesh(L.box(1.2, 2.3, 0.08), wf, x + 1.3, 1.15, 0.02, g); L.mesh(L.box(0.95, 2.1, 0.1), L.mat(doors[(i + (o.seed ?? 0)) % 5], { r: 0.35, phys: true, cc: 0.6 }), x + 1.3, 1.05, 0.05, g); L.mesh(L.sph(0.04, 8), L.mat(0xd9b44a, { m: 0.9, r: 0.3 }), x + 1.65, 1.05, 0.12, g);
    L.mesh(L.box(1.4, 0.15, 0.5), L.mat(0xd8d2c4), x + 1.3, 0.075, 0.25, g); }
  return g; }
function hedge(s, len, x, z, h = 1.1, seed = 3) { const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g); L.reseed(seed); const m = L.mat(0x3d7a35, { r: 0.95 }), m2 = L.mat(0x4f8f3f, { r: 0.95 });
  L.mesh(L.box(len, h * 0.85, 0.8), m, 0, h * 0.42, 0, g); for (let i = 0; i < len * 4; i++) L.mesh(L.sph(0.22 + R_() * 0.12, 10), i % 2 ? m : m2, -len / 2 + R_() * len, h * (0.25 + R_() * 0.65), (R_() - 0.5) * 0.85, g); return g; }
function makeBus(dest = 'WEMBLEY') { const g = new THREE.Group(); const red = L.mat(0xc8102e, { r: 0.4, phys: true, cc: 0.6 }), gl = L.mat(0x2a3a4a, { r: 0.1, phys: true, cc: 1, env: 1.2 }), cream = L.mat(0xf0e6c8, { r: 0.6 }), blk = L.mat(0x151515, { r: 0.6 });
  L.mesh(L.box(8.4, 2.0, 2.5), red, 0, 1.45, 0, g); L.mesh(L.box(8.4, 1.9, 2.5), red, 0, 3.4, 0, g); L.mesh(L.box(8.42, 0.18, 2.52), cream, 0, 2.5, 0, g); L.mesh(L.box(8.2, 0.25, 2.4), red, 0, 4.45, 0, g);
  for (const z of [-1.26, 1.26]) for (let i = 0; i < 6; i++) { L.mesh(L.box(1.1, 0.8, 0.04), gl, -3.3 + i * 1.25, 1.9, z, g); L.mesh(L.box(1.1, 0.8, 0.04), gl, -3.3 + i * 1.25, 3.6, z, g); }
  L.mesh(L.box(0.04, 0.8, 2.0), gl, 4.21, 1.9, 0, g); L.mesh(L.box(0.04, 0.8, 2.0), gl, 4.21, 3.6, 0, g);
  const dt = L.canvasTex(256, 48, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd860'; c.font = '900 34px Inter Display'; c.textAlign = 'center'; c.fillText(dest, w / 2, 37); });
  const dp = L.mesh(new THREE.PlaneGeometry(1.6, 0.3), new THREE.MeshBasicMaterial({ map: dt }), 4.215, 4.2, 0, g); dp.rotation.y = Math.PI / 2;
  const wheels = []; for (const [x, z] of [[2.8, 1.1], [-2.6, 1.1], [2.8, -1.1], [-2.6, -1.1]]) { const w = L.mesh(L.cyl(0.5, 0.5, 0.35, 20), blk, x, 0.5, z, g); w.rotation.x = Math.PI / 2; wheels.push(w); }
  for (const z of [-0.9, 0.9]) L.mesh(L.sph(0.12, 12), L.mat(0xfff6c8, { e: 0xfff0a0, ei: 0.6 }), 4.22, 0.9, z, g); g.userData.wheels = wheels; return g; }
function phoneBox() { const g = new THREE.Group(); const red = L.mat(0xc8102e, { r: 0.4, phys: true, cc: 0.5 }), gl = L.mat(0xd6e6f0, { t: 0.4, r: 0.1 }); L.mesh(L.box(1.0, 2.5, 1.0), red, 0, 1.25, 0, g); L.mesh(L.box(1.1, 0.2, 1.1), red, 0, 2.6, 0, g); const top = L.mesh(L.cyl(0.05, 0.62, 0.3, 4), red, 0, 2.85, 0, g); top.rotation.y = Math.PI / 4;
  for (const [rx, x, z] of [[0, 0, 0.51], [Math.PI / 2, 0.51, 0], [-Math.PI / 2, -0.51, 0]]) { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rx; g.add(p); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) L.mesh(L.box(0.22, 0.24, 0.02), gl, -0.25 + c * 0.25, 0.75 + r * 0.27, 0.01, p);
    const sg = L.mesh(new THREE.PlaneGeometry(0.8, 0.16), new THREE.MeshStandardMaterial({ map: L.canvasTex(256, 52, (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 34px Inter Display'; c.textAlign = 'center'; c.fillText('TELEPHONE', w / 2, 38); }), emissive: 0xffffff, emissiveIntensity: 0.25 }), 0, 2.6, 0.06, p); }
  return g; }
function pillarBox() { const g = new THREE.Group(); const red = L.mat(0xc8102e, { r: 0.35, phys: true, cc: 0.6 }); L.mesh(L.cyl(0.28, 0.3, 1.3, 24), red, 0, 0.65, 0, g); L.mesh(L.sph(0.3, 24), red, 0, 1.3, 0, g).scale.y = 0.5; L.mesh(L.box(0.3, 0.05, 0.05), L.mat(0x111111), 0, 1.05, 0.28, g); L.mesh(L.cyl(0.32, 0.32, 0.1, 24), L.mat(0x111111), 0, 0.05, 0, g); return g; }
function blueLamp() { const g = new THREE.Group(); const t = L.canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#2a5ad6'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 26px Inter Display'; c.textAlign = 'center'; c.fillText('POLICE', w / 2, 42); });
  const m = new THREE.MeshStandardMaterial({ map: t, emissive: 0x6a9aff, emissiveMap: t, emissiveIntensity: 1.6 }); L.mesh(L.box(0.5, 0.45, 0.5), m, 0, 0, 0, g); L.mesh(L.cyl(0.05, 0.3, 0.2, 4), L.mat(0x111111), 0, 0.32, 0, g).rotation.y = Math.PI / 4; L.mesh(L.box(0.06, 0.6, 0.06), L.mat(0x111111), 0, -0.5, -0.2, g); return g; }
function makeBall() { const t = L.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#c9772e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a3a12'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 22, 0); c.lineTo(i * 22 + 11, h); c.stroke(); } for (let y = 20; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
  return new THREE.Mesh(L.sph(0.11, 24), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 })); }
function magnifier() { const g = new THREE.Group(); L.mesh(new THREE.TorusGeometry(0.1, 0.015, 8, 24), L.mat(0x2a2a2a, { m: 0.6 }), 0, 0, 0, g); L.mesh(L.cyl(0.095, 0.095, 0.01, 24), L.mat(0xcfe8ff, { t: 0.35, phys: true, r: 0.05 }), 0, 0, 0, g).rotation.x = Math.PI / 2; const hd = L.mesh(L.cyl(0.018, 0.022, 0.18, 8), L.mat(0x5a3a1a), 0, -0.19, 0, g); return g; }
function newspaperPack() { const g = new THREE.Group(); const t = L.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e9e2cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; c.font = '900 30px Liberation Serif, serif'; c.fillText('THE DAILY', 20, 40); c.fillStyle = '#555'; for (let y = 60; y < h; y += 10) c.fillRect(14 + (y % 30 ? 0 : 120), y, (y % 30 ? 230 : 110), 4); }, 1);
  L.mesh(L.box(0.32, 0.16, 0.48), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), 0, 0.08, 0, g); const st = L.mat(0xd8c9a0, { r: 0.9 }); L.mesh(L.box(0.33, 0.165, 0.015), st, 0, 0.08, 0.05, g); L.mesh(L.box(0.015, 0.165, 0.49), st, 0.02, 0.08, 0, g); return g; }
function crowdTex() { L.reseed(77); const t = L.canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#24242a'; g.fillRect(0, 0, w, h); const cols = ['#e8e2d6', '#c8202a', '#f2c230', '#3a5a9a', '#e9b48c', '#f0c8a8', '#ffffff', '#2a8a4a', '#c8202a']; for (let r = 0; r < 16; r++) for (let i = 0; i < 128; i++) { g.fillStyle = cols[(R_() * cols.length) | 0]; g.beginPath(); g.arc(i * 8 + 4 + (r % 2) * 4, r * 16 + 8, 3.5, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); return t; }
function pitchTex() { return L.canvasTex(1024, 683, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#3f8f3a' : '#47a042'; g.fillRect(i * w / 16, 0, w / 16 + 1, h); } g.strokeStyle = '#f4f4f4'; g.lineWidth = 4; const m = 20; g.strokeRect(m, m, w - 2 * m, h - 2 * m); g.beginPath(); g.moveTo(w / 2, m); g.lineTo(w / 2, h - m); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 7); g.stroke(); for (const x of [m, w - m - 150]) { g.strokeRect(x, h / 2 - 180, 150, 360); g.strokeRect(x === m ? m : w - m - 50, h / 2 - 80, 50, 160); } }); }
function goalFrame(s, x, dir = 1) { const g = new THREE.Group(); g.position.set(x, 0, 0); g.rotation.y = dir > 0 ? 0 : Math.PI; s.add(g); const wm = L.mat(0xf8f8f8, { r: 0.3, phys: true, cc: 0.6 });
  for (const z of [-3.66, 3.66]) L.mesh(L.cyl(0.06, 0.06, 2.44, 12), wm, 0, 1.22, z, g); const cb = L.mesh(L.cyl(0.06, 0.06, 7.44, 12), wm, 0, 2.44, 0, g); cb.rotation.x = Math.PI / 2;
  const nt = L.canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; for (let i = 0; i <= w; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(8, 3);
  const nm = new THREE.MeshStandardMaterial({ map: nt, transparent: true, side: THREE.DoubleSide, roughness: 0.9, depthWrite: false });
  const back = L.mesh(new THREE.PlaneGeometry(7.4, 2.4), nm, 1.8, 1.2, 0, g); back.rotation.y = Math.PI / 2; back.castShadow = false;
  const top = L.mesh(new THREE.PlaneGeometry(1.8, 7.4), nm, 0.9, 2.42, 0, g); top.rotation.x = -Math.PI / 2; top.castShadow = false;
  for (const z of [-3.68, 3.68]) { const sd = L.mesh(new THREE.PlaneGeometry(1.8, 2.4), nm, 0.9, 1.2, z, g); sd.castShadow = false; }
  return g; }
function stadium(s, o = {}) {
  s.background = L.skyTex(o.top ?? '#4b8fd6', o.mid ?? '#a9cdef', o.bot ?? '#f3e6cf'); s.fog = new THREE.Fog(0xe9e2d4, 120, 600); if (ENV) s.environment = ENV;
  const out = L.mesh(new THREE.PlaneGeometry(900, 900), L.mat(0x3a7a35, { r: 1 }), 0, -0.02, 0, s); out.rotation.x = -Math.PI / 2; out.castShadow = false;
  const p = L.mesh(new THREE.PlaneGeometry(105, 68), new THREE.MeshStandardMaterial({ map: pitchTex(), roughness: 0.95, envMapIntensity: 0.3 }), 0, 0, 0, s); p.rotation.x = -Math.PI / 2; p.castShadow = false;
  const ct = crowdTex(); const cm = new THREE.MeshStandardMaterial({ map: ct, roughness: 0.9 }); const roofM = L.mat(0x3a3a40, { r: 0.6 }), wallM = L.mat(0xd8d2c4, { r: 0.8 });
  for (const [x, z, ry, len] of [[0, -46, 0, 140], [0, 46, Math.PI, 140], [-66, 0, Math.PI / 2, 100], [66, 0, -Math.PI / 2, 100]]) { const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = ry; s.add(st);
    const pl = L.mesh(new THREE.PlaneGeometry(len, 26), cm, 0, 7, -6, st); pl.rotation.x = -0.55; pl.castShadow = false; L.mesh(L.box(len, 2, 1), wallM, 0, 1, 4.6, st); L.mesh(L.box(len, 0.6, 16), roofM, 0, 18, -10, st); L.mesh(L.box(len, 18, 1), wallM, 0, 9, -18, st); }
  for (const x of [-9, 9]) { const tw = new THREE.Group(); tw.position.set(x, 0, -66); s.add(tw); const wm = L.mat(0xf2efe6, { r: 0.6 }); L.mesh(L.cyl(3.2, 3.6, 26, 16), wm, 0, 13, 0, tw); L.mesh(L.sph(3.3, 20), wm, 0, 26, 0, tw).scale.y = 0.8; L.mesh(L.cyl(0.08, 0.08, 6, 6), L.mat(0x333333), 0, 31, 0, tw); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; L.mesh(L.box(0.6, 3, 0.3), L.mat(0x2a3a4a), Math.sin(a) * 3.35, 20, Math.cos(a) * 3.35, tw).rotation.y = a; } }
  if (o.goals !== false) { goalFrame(s, -52.5, 1); goalFrame(s, 52.5, -1); }
  lights(s, { sky: 0xdfe9f7, ground: 0x5a7a3a, hi: 1.15, si: 2.6, dir: o.dir ?? [20, 30, 14], target: o.target ?? V(0, 0, 0), sr: o.sr ?? 40, sunSprite: true });
}
function londonStreet(s, o = {}) {
  const night = !!o.night; s.background = night ? L.skyTex('#0a1030', '#1c2a5a', '#3a4a7a') : L.skyTex(o.top ?? '#5b8fcf', o.mid ?? '#b2cde8', o.bot ?? '#ece4d6'); s.fog = new THREE.Fog(night ? 0x141c3a : (o.fog ?? 0xdcd8d0), 25, 200);
  const road = L.mesh(new THREE.PlaneGeometry(600, 600), L.mat(0x4a4a4e, { r: 0.9 }), 0, 0, 0, s); road.rotation.x = -Math.PI / 2; road.castShadow = false;
  for (let i = -30; i < 30; i++) L.mesh(L.box(1.5, 0.01, 0.12), L.mat(0xf2f2f2), i * 4, 0.01, 2.0, s);
  L.mesh(L.box(300, 0.15, 3), L.mat(0xb8b4ac, { r: 0.85 }), 0, 0.075, -4.5, s); L.mesh(L.box(300, 0.18, 0.2), L.mat(0x9a968e), 0, 0.09, -3.0, s);
  const gz = o.gardens ? -8 : -6; if (o.gardens) { L.mesh(L.box(300, 0.12, 4), L.mat(0x4f8f3f, { r: 0.95 }), 0, 0.06, -8, s); }
  terrace(s, -42, 18, gz - (o.gardens ? 2 : 0), { night, seed: o.seed ?? 0 });
  if (o.gardens) for (let i = 0; i < 18; i++) hedge(s, 3.4, -42 + i * 5 - 0.8, -6.3, 1.1, 30 + i);
  for (let i = -5; i <= 5; i++) { const lp = L.makeStreetLamp(); lp.position.set(i * 9 + 3, 0, -3.4); s.add(lp); if (night) { const pl = new THREE.PointLight(0xffc27a, 20, 14); pl.position.set(i * 9 + 3, 4.0, -3.2); s.add(pl); lp.userData.lamp.material = L.mat(0xfff2c0, { e: 0xffc060, ei: 3 }); } }
  if (o.props) { const pb = phoneBox(); pb.position.set(o.props[0], 0.15, -5.2); s.add(pb); const px = pillarBox(); px.position.set(o.props[1], 0.15, -3.8); s.add(px); }
  if (!night) { s.add(L.makeBirds(5, V(-10, 18, -30))); L.reseed(4); for (let i = 0; i < 5; i++) { const c = L.makeCloud(7 + L.RNG() * 5); c.position.set(-150 + i * 70, 70 + L.RNG() * 20, -300); s.add(c); } }
  const r = lights(s, { sky: night ? 0x3a4a8a : 0xdfe9f7, ground: 0x6a6a66, hi: night ? 0.35 : (o.hi ?? 1.1), si: night ? 0.5 : (o.si ?? 2.5), sun: night ? 0x8aa0ff : o.sun, dir: o.dir ?? [8, 11, 7], sunCol: o.sunCol, target: o.target ?? V(0, 1, -3), sunSprite: !night && o.sunSprite !== false, sr: o.sr ?? 8 });
  if (night) s.environment = null; return r;
}
function stampsTex(seed = 1) { L.reseed(seed); return L.canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#1d3a2a'; g.fillRect(0, 0, w, h); const cols = ['#c8202a', '#2a5ad6', '#e8a020', '#3a8a4a', '#7a3a8a', '#d9822b']; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = 20 + c * 80, y = 20 + r * 90; g.fillStyle = '#f4f1ea'; g.fillRect(x, y, 64, 76); g.fillStyle = cols[(R_() * 6) | 0]; g.fillRect(x + 6, y + 6, 52, 64); g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.arc(x + 32, y + 34, 13, 0, 7); g.fill(); g.fillRect(x + 18, y + 48, 28, 10); g.fillStyle = '#1d3a2a'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(x + k * 9 + 1, y, 2.5, 0, 7); g.arc(x + k * 9 + 1, y + 76, 2.5, 0, 7); g.fill(); } } }); }
function hall(s, o = {}) {
  s.background = new THREE.Color(0x120e0a); if (ENV) s.environment = ENV;
  const room = L.mesh(L.box(16, 6, 14), L.mat(0x6a2e2a, { r: 0.85, fab: true }), 0, 3, 0, s); room.material = room.material.clone(); room.material.side = THREE.BackSide; room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(16, 14), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.4, envMapIntensity: 0.6 }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2;
  const wd = L.mat(0x3a2418, { r: 0.5 }), gm = L.mat(0xd9b44a, { m: 0.9, r: 0.3 }); L.mesh(L.box(16, 1.2, 0.1), wd, 0, 0.6, -6.94, s);
  for (let i = -2; i <= 2; i++) { L.mesh(L.box(2.4, 1.8, 0.04), gm, i * 3, 2.7, -6.96, s); L.mesh(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshStandardMaterial({ map: stampsTex(i + 10), roughness: 0.7 }), i * 3, 2.7, -6.93, s); }
  for (const sx of [-1, 1]) for (let i = -1; i <= 1; i++) { const p = L.mesh(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshStandardMaterial({ map: stampsTex(i + 20 + sx), roughness: 0.7 }), sx * 7.93, 2.7, i * 3.5, s); p.rotation.y = -sx * Math.PI / 2; }
  const bn = L.mesh(new THREE.PlaneGeometry(9, 0.9), new THREE.MeshStandardMaterial({ map: L.canvasTex(1024, 100, (g, w, h) => { g.fillStyle = '#1d2a44'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9c76a'; g.font = '900 56px Inter Display'; g.textAlign = 'center'; g.fillText('BRIEFMARKEN-AUSSTELLUNG 1966', w / 2, 70); }), roughness: 0.6 }), 0, 4.8, -6.9, s);
  for (const x of [-5, 5]) { const c = L.makeColumn(6); c.position.set(x, 0, -4); s.add(c); }
  let vit = null; if (o.case !== false) { vit = vitrine(s, 0, -1.5, o.cup !== false); for (const [x, z] of [[-1, -2.5], [1, -2.5], [-1, -0.5], [1, -0.5]]) { L.mesh(L.cyl(0.04, 0.05, 0.9, 10), gm, x, 0.45, z, s); L.mesh(L.sph(0.06, 10), gm, x, 0.92, z, s); } for (const [x, z, ry, l] of [[0, -2.5, 0, 2], [0, -0.5, 0, 2], [-1, -1.5, Math.PI / 2, 2], [1, -1.5, Math.PI / 2, 2]]) { const rp = L.mesh(L.cyl(0.025, 0.025, l, 8), L.mat(0xa3202a, { fab: true }), x, 0.8, z, s); rp.rotation.set(Math.PI / 2, 0, ry ? 0 : Math.PI / 2); if (ry) rp.rotation.set(Math.PI / 2, 0, 0); } }
  const sp = new THREE.SpotLight(0xfff2d8, 60, 14, 0.38, 0.5); sp.position.set(0, 5.8, 1); sp.target.position.set(0, 1.2, -1.5); sp.castShadow = true; s.add(sp); s.add(sp.target);
  lights(s, { sky: 0xfff0dc, ground: 0x4a3020, hi: 1.0, si: 1.5, dir: [3, 8, 5], sunSprite: false, sr: 6, target: V(0, 1, -1.5) });
  return { vit };
}
function office(s) {
  s.background = new THREE.Color(0x120e0a); if (ENV) s.environment = ENV;
  const room = L.mesh(L.box(10, 4, 9), L.mat(0xcdbf9a, { r: 0.85, fab: true }), 0, 2, 0, s); room.material = room.material.clone(); room.material.side = THREE.BackSide; room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(10, 9), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.4 }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2;
  L.mesh(L.box(10, 1.1, 0.06), L.mat(0x5a3a22, { r: 0.5 }), 0, 0.55, -4.47, s);
  const win = L.mesh(new THREE.PlaneGeometry(2, 2.2), new THREE.MeshBasicMaterial({ map: L.skyTex('#5b8fcf', '#b2cde8', '#ece4d6') }), 2.6, 2.2, -4.47, s); for (const y of [1.1, 3.3]) L.mesh(L.box(2.2, 0.1, 0.08), L.mat(0xf2ead8), 2.6, y, -4.44, s); L.mesh(L.box(0.08, 2.2, 0.08), L.mat(0xf2ead8), 2.6, 2.2, -4.44, s);
  const ps = L.mesh(new THREE.PlaneGeometry(1.2, 1.6), new THREE.MeshStandardMaterial({ map: L.canvasTex(300, 400, (g, w, h) => { g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202a'; g.fillRect(0, 0, w, 90); g.fillStyle = '#fff'; g.font = '900 54px Inter Display'; g.textAlign = 'center'; g.fillText('WM 1966', w / 2, 66); g.fillStyle = '#1d2a6a'; g.beginPath(); g.arc(w / 2, 230, 90, 0, 7); g.fill(); g.fillStyle = '#f3c24a'; g.beginPath(); g.moveTo(w / 2 - 30, 290); g.lineTo(w / 2 + 30, 290); g.lineTo(w / 2 + 15, 230); g.lineTo(w / 2 + 50, 170); g.lineTo(w / 2 - 50, 170); g.lineTo(w / 2 - 15, 230); g.fill(); g.fillStyle = '#111'; g.font = '800 30px Inter Display'; g.fillText('ENGLAND', w / 2, 370); }), roughness: 0.7 }), -1.6, 2.4, -4.46, s);
  const bs = L.makeBookshelf(); bs.position.set(-3.8, 0, -4.2); s.add(bs);
  const desk = new THREE.Group(); desk.position.set(0, 0, -1.6); s.add(desk); const wd = L.mat(0x5a3a22, { r: 0.45, phys: true, cc: 0.3 }); L.mesh(L.box(2.4, 0.08, 1.1), wd, 0, 0.82, 0, desk); L.mesh(L.box(2.3, 0.78, 1.0), L.mat(0x4a2e1a, { r: 0.5 }), 0, 0.39, 0, desk);
  for (let i = 0; i < 4; i++) L.mesh(L.box(0.4, 0.008, 0.55), L.mat(0xf6f1e4), -0.7, 0.87 + i * 0.01, 0.1, desk);
  const pl = new THREE.PointLight(0xffd9a0, 8, 7); pl.position.set(0, 3.4, -0.5); s.add(pl);
  lights(s, { sky: 0xfff0dc, ground: 0x5a4a30, hi: 1.0, si: 2.0, dir: [4, 7, 3], sunSprite: false, sr: 5, target: V(0, 1, -1.5) });
  return { desk };
}
function makePhone() { const g = new THREE.Group(); const bm = L.mat(0x111111, { r: 0.2, phys: true, cc: 1 }); L.mesh(L.box(0.26, 0.1, 0.22), bm, 0, 0.05, 0, g); L.mesh(L.box(0.2, 0.06, 0.15), bm, 0, 0.12, -0.01, g);
  L.mesh(L.cyl(0.065, 0.065, 0.012, 24), L.mat(0xe8e2d0, { r: 0.4 }), 0, 0.1, 0.085, g).rotation.x = 0.5;
  const hs = new THREE.Group(); hs.position.set(0, 0.18, -0.01); g.add(hs); L.mesh(L.cap(0.025, 0.2), bm, 0, 0.02, 0, hs).rotation.z = Math.PI / 2; for (const x of [-0.12, 0.12]) L.mesh(L.sph(0.045, 16), bm, x, -0.005, 0, hs).scale.y = 0.7;
  g.userData.hs = hs; return g; }
function interrogation(s) {
  s.background = new THREE.Color(0x0c0c10); if (ENV) s.environment = null;
  const room = L.mesh(L.box(7, 3.4, 7), L.mat(0x6a7078, { r: 0.95, fab: true }), 0, 1.7, 0, s); room.material = room.material.clone(); room.material.side = THREE.BackSide; room.castShadow = false;
  const tbl = new THREE.Group(); s.add(tbl); L.mesh(L.box(1.6, 0.06, 0.9), L.mat(0x5a4a3a, { r: 0.6 }), 0, 0.8, 0, tbl); for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) L.mesh(L.cyl(0.03, 0.03, 0.8), L.mat(0x333333, { m: 0.6 }), x, 0.4, z, tbl);
  const lamp = new THREE.Group(); lamp.position.set(0, 3.4, 0); s.add(lamp); L.mesh(L.cyl(0.01, 0.01, 1.2), L.mat(0x111111), 0, -0.6, 0, lamp); const sh = L.mesh(new THREE.ConeGeometry(0.3, 0.25, 20, 1, true), L.mat(0x2a3a2a, { ds: true, m: 0.5, r: 0.4 }), 0, -1.25, 0, lamp);
  L.mesh(L.sph(0.07, 12), L.mat(0xffffff, { e: 0xfff0c0, ei: 4 }), 0, -1.32, 0, lamp);
  const sp = new THREE.SpotLight(0xfff0c8, 50, 8, 0.7, 0.6); sp.position.set(0, 2.05, 0); sp.target.position.set(0, 0, 0); sp.castShadow = true; lamp.add(sp); s.add(sp.target); sp.position.set(0, -1.35, 0);
  s.add(new THREE.HemisphereLight(0xa0b0c0, 0x303030, 1.1)); const fill = new THREE.DirectionalLight(0xffe8c8, 1.2); fill.position.set(2, 3, -2); s.add(fill);
  return { lamp, tbl };
}
function studioScene(s) { s.background = new THREE.Color(0x0e0e14); if (ENV) s.environment = ENV;
  const fl = L.mesh(new THREE.PlaneGeometry(30, 30), L.mat(0x2a2a30, { r: 0.6 }), 0, 0, 0, s); fl.rotation.x = -Math.PI / 2;
  const cyc = L.mesh(new THREE.CylinderGeometry(6, 6, 6, 32, 1, true, Math.PI * 0.6, Math.PI * 0.8), L.mat(0x5a7ab0, { r: 0.9, ds: true }), 0, 3, 0, s); cyc.rotation.y = Math.PI; cyc.castShadow = false;
  const sp = new THREE.SpotLight(0xfff4e0, 120, 14, 0.45, 0.5); sp.position.set(2, 6, 4); sp.target.position.set(0, 0.6, 0); sp.castShadow = true; s.add(sp); s.add(sp.target);
  s.add(new THREE.HemisphereLight(0xb0c0e0, 0x202020, 0.6)); }
function tvCamera() { const g = new THREE.Group(); const gm = L.mat(0x3a3e46, { m: 0.6, r: 0.4 }); for (let i = 0; i < 3; i++) { const lg = L.mesh(L.cyl(0.03, 0.03, 1.3, 8), gm, Math.sin(i * 2.1) * 0.3, 0.6, Math.cos(i * 2.1) * 0.3, g); lg.rotation.set(Math.cos(i * 2.1) * 0.35, 0, -Math.sin(i * 2.1) * 0.35); }
  L.mesh(L.box(0.6, 0.5, 0.9), L.mat(0x6a6e76, { m: 0.5, r: 0.35 }), 0, 1.45, 0, g); const t = L.mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 8), L.mat(0x222222, { m: 0.5 }), 0, 1.5, 0.7, g); t.rotation.x = Math.PI / 2; L.mesh(L.cyl(0.14, 0.14, 0.02, 16), L.mat(0x3a5a8a, { r: 0.05, phys: true, cc: 1, env: 1.5 }), 0, 1.5, 0.96, g).rotation.x = Math.PI / 2;
  const lt = L.mesh(L.box(0.25, 0.12, 0.06), L.mat(0xff2020, { e: 0xff2020, ei: 2 }), 0, 1.78, 0.3, g); g.userData.tally = lt; return g; }
function canTex() { return L.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d62828'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.fillRect(0, 34, w, 60); g.fillStyle = '#111'; g.font = '900 28px Inter Display'; g.textAlign = 'center'; g.fillText('HUNDEFUTTER', w / 2, 74); g.fillStyle = '#fff'; g.font = '800 18px Inter Display'; g.fillText('★ PREMIUM ★', w / 2, 24); g.fillText('FÜR HELDEN', w / 2, 118); }); }
function confetti(s, n = 120, area = 4, y0 = 4, seed = 9) { L.reseed(seed); const cols = [0xff4d6d, 0xffd23f, 0x3bceac, 0x4d96ff, 0xffffff, 0xc8202a]; const ps = []; for (let i = 0; i < n; i++) { const p = L.mesh(new THREE.PlaneGeometry(0.06, 0.1), L.mat(cols[i % 6], { ds: true, r: 0.6 }), 0, 0, 0, s); p.castShadow = false; p.userData = { x: (R_() - 0.5) * area, z: (R_() - 0.5) * area, ph: R_(), sp: 0.6 + R_() * 0.5 }; ps.push(p); }
  return (t, cx = 0, cz = 0) => ps.forEach((p, i) => { const d = p.userData; const k = (t * d.sp * 0.25 + d.ph) % 1; p.position.set(cx + d.x + Math.sin(t * 2 + i) * 0.2, y0 - k * y0, cz + d.z); p.rotation.set(t * 3 + i, t * 2 + i * 0.3, t + i); }); }
function sniffLines(g, W, H, T, x, y, k = 1) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 3); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = W * 0.008; for (let i = 0; i < 3; i++) { const ph = (T * 2.2 + i / 3) % 1; g.globalAlpha = clamp(k * 3) * Math.sin(ph * Math.PI); g.beginPath(); const cx = W * x + (i - 1) * W * 0.05, cy = H * y - ph * H * 0.06; g.moveTo(cx, cy); g.bezierCurveTo(cx + W * 0.03, cy - H * 0.01, cx - W * 0.03, cy - H * 0.02, cx, cy - H * 0.03); g.stroke(); } g.restore(); }
function calendar(g, W, H, day, k, flip = 0) { if (k <= 0) return; const w = W * 0.36, h = W * 0.42, x = W / 2 - w / 2, y = H * 0.11; g.save(); g.globalAlpha = clamp(k * 3);
  const card = (d) => { g.fillStyle = '#fbf8f0'; g.fillRect(x, y + h * 0.26, w, h * 0.74); g.fillStyle = '#111'; g.font = `900 ${W * 0.17}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(d), W / 2, y + h * 0.63); };
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 24; g.fillStyle = '#fbf8f0'; g.beginPath(); g.roundRect(x, y, w, h, W * 0.02); g.fill(); g.shadowColor = 'transparent';
  card(day); g.fillStyle = '#d62828'; g.beginPath(); g.roundRect(x, y, w, h * 0.26, [W * 0.02, W * 0.02, 0, 0]); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${W * 0.05}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MÄRZ 1966', W / 2, y + h * 0.13);
  if (flip > 0 && flip < 1) { g.save(); g.translate(x, y + h * 0.26); g.rotate(-flip * 1.1); g.translate(-flip * W * 0.05, flip * flip * H * 0.15); g.globalAlpha *= 1 - flip; g.fillStyle = '#f1ede2'; g.fillRect(0, 0, w, h * 0.74); g.fillStyle = '#111'; g.font = `900 ${W * 0.17}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(day - 1), w / 2, h * 0.37); g.restore(); }
  g.restore(); }
function stampFit(g, W, H, txt, k, col = '#e8202a', y = 0.3, rot = -0.14, sz = 0.15) { if (k <= 0) return; g.save(); g.font = `900 ${W * sz}px "Inter Display"`; const tw = g.measureText(txt).width; g.restore(); const f = Math.min(1, W * 0.62 / tw); g.save(); g.translate(W / 2, H * y); g.scale(f, f); g.translate(-W / 2, -H * y); stamp2d(g, W, H, txt, k, col, y, rot); g.restore(); }
function scoreboard(g, W, H, k, y = 0.2) { if (k <= 0) return; const e = backOut(clamp(k)); g.save(); g.translate(W / 2, H * y); g.scale(e, e); g.globalAlpha = clamp(k * 3); const w = W * 0.86, h = W * 0.15; g.fillStyle = 'rgba(12,14,22,0.85)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, W * 0.03); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 3; g.stroke();
  g.textBaseline = 'middle'; g.font = `900 ${W * 0.05}px "Inter Display"`; g.textAlign = 'left'; g.fillStyle = '#ff5a5a'; g.fillText('ENGLAND', -w / 2 + W * 0.04, 2); g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText('DEUTSCHLAND', w / 2 - W * 0.04, 2); g.textAlign = 'center'; g.fillStyle = '#FFD60A'; g.font = `900 ${W * 0.075}px "Inter Display"`; g.fillText('4:2', W * 0.03, 2); g.restore(); }
function glow(g, W, H, x, y, r, col = 'rgba(255,220,120,', k = 1) { if (k <= 0) return; const gr = g.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r); gr.addColorStop(0, col + (0.55 * k) + ')'); gr.addColorStop(1, col + '0)'); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }

// ================= VIDEO 07 – Wojtek, der Soldatenbär (1942–1963) =================
const UNI = 0x7d7448, UNI2 = 0x6b6440;
const POLE = i => ({ skin: [0xf0c09a, 0xe9b48c, 0xf3c7a8, 0xdba383, 0xf6c9a5][i % 5], shirt: i % 2 ? UNI : UNI2, sleeve: i % 2 ? UNI : UNI2, pants: UNI2, hair: [0x5a3a1a, 0x2a1a10, 0xc9952b, 0x3a2a1a, 0x8a5a2a][i % 5], mustache: i % 3 === 0, armSkin: false, shoes: 0x2a1a10 });
const BOY = { skin: 0xc68a5e, shirt: 0xe8dcc0, sleeve: 0xe8dcc0, pants: 0x6a5a40, hair: 0x111111, mustache: false, kid: true, s: 0.72, shoes: 0x5a3a1a };
const SPY = { skin: 0xe2b090, shirt: 0x2a2a30, sleeve: 0x2a2a30, pants: 0x1a1a1e, hair: 0x111111, mustache: true, suit: true, tie: 0x6a1a1a, armSkin: false, shoes: 0x111111 };
const BRIT = { skin: 0xf3c7a8, shirt: KHAKI, sleeve: KHAKI, pants: 0x7a6f48, hair: 0xb07a3a, mustache: true, armSkin: false, shoes: 0x2a1a10 };
const VET = { skin: 0xf0c09a, shirt: 0x4a4a52, sleeve: 0x4a4a52, pants: 0x3a3a40, hair: 0xdcdcdc, mustache: true, suit: true, tie: 0xb3202a, armSkin: false };
function beret(par, col = 0x3b3a2c, y = 0.24, sc = 1) { const h = new THREE.Group(); h.position.set(0.03, y, 0); h.rotation.z = -0.22; h.scale.setScalar(sc); par.add(h); const b = L.mesh(L.sph(0.35, 28), L.mat(col, { fab: true, r: 0.95 }), 0, 0.03, 0, h); b.scale.set(1.05, 0.36, 1.05); L.mesh(new THREE.TorusGeometry(0.31, 0.035, 8, 28), L.mat(0x2a2a20, { r: 0.8 }), 0, -0.02, 0, h).rotation.x = Math.PI / 2; L.mesh(L.box(0.07, 0.08, 0.02), gold(), -0.1, 0.02, 0.31, h).rotation.y = -0.3; return h; }
function pole(s, i, x, z, ry = 0) { const c = guy(s, POLE(i), x, 0, z, ry); c.hat = beret(c.head); L.mesh(L.cyl(0.262, 0.262, 0.07), L.mat(0x9a9068, { fab: true }), 0, 0.8, 0, c.g).scale.z = 0.82; return c; }
function bronze(o) { const m = L.mat(0x7a5a32, { m: 0.85, r: 0.38, env: 1.2 }); o.traverse(x => { if (x.isMesh) x.material = m; }); }

// ---- the bear
function makeBear(o = {}) {
  const col = o.col ?? 0x6e4424, col2 = o.col2 ?? 0xa8774a;
  const fur = L.mat(col, { r: 0.95, fab: true }), fur2 = L.mat(col2, { r: 0.9, fab: true }), nose = L.mat(0x16100c, { r: 0.15, phys: true, cc: 1 }), dark = L.mat(0x2a0e08, { r: 0.9 }), pink = L.mat(0xd8707a, { r: 0.45, phys: true, cc: 0.5 }), claw = L.mat(0xe8dcc0, { r: 0.4 });
  const g = new THREE.Group(); const HIP = 0.55;
  const body = new THREE.Group(); body.position.y = HIP; g.add(body);
  const torso = L.mesh(L.cap(0.42, 0.42), fur, 0, 0.5, 0, body); torso.scale.set(1.05, 1, 0.9);
  const belly = L.mesh(L.sph(0.34, 28), fur2, 0, 0.42, 0.2, body); belly.scale.set(0.95, 1.2, 0.6);
  const neck = new THREE.Group(); neck.position.set(0, 0.95, 0.05); body.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.27, 0.03); neck.add(head); head.scale.setScalar(o.cub ? 1.5 : 1);
  L.mesh(L.sph(0.3, 32), fur, 0, 0, 0, head).scale.set(1.08, 0.97, 0.98);
  for (const sx of [-1, 1]) L.mesh(L.sph(0.14, 20), fur, sx * 0.17, -0.09, 0.1, head).scale.set(1, 0.85, 0.9);
  const snout = L.mesh(L.sph(0.15, 24), fur2, 0, -0.07, 0.24, head); snout.scale.set(1.05, 0.78, 1.0);
  L.mesh(L.sph(0.058, 16), nose, 0, -0.025, 0.38, head).scale.set(1.35, 0.9, 1);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.14, 0.2); head.add(jaw);
  L.mesh(L.sph(0.1, 16), fur2, 0, -0.02, 0.06, jaw).scale.set(0.9, 0.45, 1.0);
  const mouthIn = L.mesh(L.sph(0.085, 16), dark, 0, 0.02, 0.07, jaw); mouthIn.scale.set(0.8, 0.35, 0.9);
  const tongue = L.mesh(L.sph(0.05, 12), pink, 0, 0.01, 0.1, jaw); tongue.scale.set(1, 0.4, 1.2);
  const pupils = [], brows = [], eyes = [];
  for (const sx of [-1, 1]) {
    const ew = L.mesh(L.sph(0.062, 24), L.mat(0xffffff, { r: 0.2 }), sx * 0.115, 0.07, 0.235, head); ew.scale.set(1, 1.12, 0.6); eyes.push(ew);
    const pu = new THREE.Group(); pu.position.set(sx * 0.115, 0.07, 0.268); pu.userData.x0 = sx * 0.115; head.add(pu);
    L.mesh(L.sph(0.036, 16), L.mat(0x1a0d06, { r: 0.1, phys: true, cc: 1 }), 0, 0, 0, pu).scale.z = 0.6; L.mesh(L.sph(0.011, 8), L.mat(0xffffff, { e: 0xffffff, ei: 1 }), 0.012, 0.014, 0.02, pu); pupils.push(pu);
    const br = L.mesh(L.cap(0.016, 0.07), L.mat(0x3a2210, { r: 0.8 }), sx * 0.11, 0.16, 0.245, head); br.rotation.z = Math.PI / 2; br.userData.sx = sx; brows.push(br);
  }
  const ears = []; for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * 0.21, 0.21, -0.03); head.add(e); L.mesh(L.sph(0.1, 16), fur, 0, 0, 0, e).scale.set(1, 1, 0.55); L.mesh(L.sph(0.058, 12), fur2, 0, -0.005, 0.035, e).scale.set(1, 1, 0.4); ears.push(e); }
  const arms = []; for (const sx of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(sx * 0.4, 0.78, 0.02); body.add(sh);
    L.mesh(L.cap(0.14, 0.26), fur, 0, -0.2, 0, sh); const el = new THREE.Group(); el.position.set(0, -0.4, 0); sh.add(el); L.mesh(L.cap(0.125, 0.2), fur, 0, -0.15, 0, el);
    const hand = new THREE.Group(); hand.position.set(0, -0.34, 0); el.add(hand); L.mesh(L.sph(0.14, 20), fur, 0, 0, 0, hand).scale.set(1, 0.85, 1.05);
    for (let k = -1; k <= 1; k++) L.mesh(new THREE.ConeGeometry(0.018, 0.06, 8), claw, k * 0.05, -0.09, 0.1, hand).rotation.x = Math.PI / 2 + 0.6;
    arms.push({ sh, el, hand, sx }); }
  const legs = []; for (const sx of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(sx * 0.22, 0.02, 0); body.add(hip);
    L.mesh(L.cap(0.17, 0.16), fur, 0, -0.12, 0, hip); const knee = new THREE.Group(); knee.position.set(0, -0.3, 0); hip.add(knee); L.mesh(L.cap(0.14, 0.08), fur, 0, -0.08, 0, knee);
    const foot = L.mesh(L.sph(0.15, 20), fur, 0, -0.2, 0.07, knee); foot.scale.set(1, 0.55, 1.4); L.mesh(L.sph(0.09, 14), fur2, 0, -0.24, 0.17, knee).scale.set(1, 0.3, 0.6);
    legs.push({ hip, knee }); }
  L.mesh(L.sph(0.09, 14), fur, 0, 0.1, -0.38, body);
  const b = { g, body, torso, neck, head, jaw, tongue, mouthIn, ears, arms, legs, pupils, brows, eyes, HIP };
  b.reset = () => { body.position.set(0, HIP, 0); body.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); torso.scale.y = 1;
    arms.forEach(a => { a.sh.rotation.set(0, 0, a.sx * 0.18); a.el.rotation.set(0, 0, 0); }); legs.forEach(l => { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); });
    jaw.rotation.x = 0; tongue.visible = false; ears.forEach(e => e.rotation.set(0, 0, 0)); brows.forEach(br => { br.position.y = 0.16; br.rotation.z = Math.PI / 2; });
    eyes.forEach(e => e.scale.set(1, 1.12, 0.6)); pupils.forEach(p => p.scale.setScalar(1)); };
  b.look = (x, y) => pupils.forEach(p => { p.position.x = p.userData.x0 + x * 0.02; p.position.y = 0.07 + y * 0.022; });
  b.expr = (k, t = 0) => {
    if (k === 'happy') { jaw.rotation.x = 0.32 + Math.sin(t * 6) * 0.04; tongue.visible = true; brows.forEach(br => br.position.y = 0.178); }
    if (k === 'roar') { jaw.rotation.x = 0.8; tongue.visible = true; brows.forEach(br => { br.rotation.z = Math.PI / 2 - br.userData.sx * 0.5; br.position.y = 0.145; }); }
    if (k === 'shock') { jaw.rotation.x = 0.45; pupils.forEach(p => p.scale.setScalar(0.65)); eyes.forEach(e => e.scale.set(1.15, 1.3, 0.65)); brows.forEach(br => br.position.y = 0.2); }
    if (k === 'sly') { jaw.rotation.x = 0.12; brows.forEach(br => br.rotation.z = Math.PI / 2 - br.userData.sx * 0.25); }
    if (k === 'sad') { brows.forEach(br => { br.rotation.z = Math.PI / 2 + br.userData.sx * 0.4; br.position.y = 0.15; }); }
    if (k === 'chew') { jaw.rotation.x = Math.abs(Math.sin(t * 9)) * 0.28; }
    if (k === 'sleep') { eyes.forEach(e => e.scale.set(1, 0.12, 0.6)); pupils.forEach(p => p.scale.setScalar(0.01)); }
  };
  b.ears = (k) => ears.forEach((e, i) => { e.rotation.z = (i ? -1 : 1) * 0.25 * k; e.position.y = 0.21 + 0.03 * k; });
  b.stand = t => { b.reset(); torso.scale.y = 1 + Math.sin(t * 2.2) * 0.015; head.rotation.z = Math.sin(t * 1.1) * 0.05; };
  b.walk2 = (t, sp = 6, k = 1) => { b.reset(); legs.forEach((l, i) => { const q = t * sp + i * Math.PI; l.hip.rotation.x = Math.sin(q) * 0.45 * k; l.knee.rotation.x = Math.max(0, Math.sin(q + 1)) * 0.5 * k; });
    arms.forEach((a, i) => a.sh.rotation.x = -Math.sin(t * sp + i * Math.PI) * 0.35 * k); body.position.y = HIP + Math.abs(Math.sin(t * sp)) * 0.03; body.rotation.z = Math.sin(t * sp) * 0.06 * k; };
  b.four = (t, sp = 0, k = 1) => { b.reset(); const th = 1.22; body.rotation.x = th; body.position.y = HIP + 0.04 + (sp ? Math.abs(Math.sin(t * sp)) * 0.025 : Math.sin(t * 2) * 0.005); neck.rotation.x = -th + 0.25; head.rotation.x = 0.05;
    arms.forEach((a, i) => { const q = t * sp + i * Math.PI; a.sh.rotation.set(-th + (sp ? Math.sin(q) * 0.4 * k : 0), 0, a.sx * 0.04); a.el.rotation.x = sp ? -Math.max(0, Math.sin(q + 1)) * 0.35 * k : 0; });
    legs.forEach((l, i) => { const q = t * sp + (1 - i) * Math.PI; l.hip.rotation.x = -th + (sp ? Math.sin(q) * 0.4 * k : 0); l.knee.rotation.x = sp ? Math.max(0, Math.sin(q + 1)) * 0.5 * k : 0; }); };
  b.sit = t => { b.reset(); body.position.y = 0.22; body.rotation.x = -0.12; legs.forEach((l, i) => { l.hip.rotation.set(-1.45, 0, (i ? 1 : -1) * 0.28); l.knee.rotation.x = 0.15; });
    arms.forEach(a => { a.sh.rotation.set(-0.35, 0, a.sx * 0.3); a.el.rotation.x = -0.3; }); torso.scale.y = 1 + Math.sin(t * 2.2) * 0.015; };
  b.carry = (t, sp = 0) => { if (sp) b.walk2(t, sp, 0.7); else b.stand(t); arms.forEach(a => { a.sh.rotation.set(-1.05, 0, -a.sx * 0.12); a.el.rotation.set(-0.75, 0, 0); }); };
  b.salute = (k = 1) => { const a = arms[0]; a.sh.rotation.set(-1.2 * k, 0, -a.sx * (0.18 + 1.0 * k)); a.el.rotation.set(-0.2 * k, 0, -a.sx * -1.0 * k); a.el.rotation.x = -1.7 * k; };
  b.wave = (t, i = 0) => { const a = arms[i]; a.sh.rotation.set(0, 0, a.sx * 2.5); a.el.rotation.set(0, 0, a.sx * (0.3 + Math.sin(t * 9) * 0.45)); };
  b.reset(); if (o.cub) g.scale.setScalar(0.3); if (o.s) g.scale.setScalar(o.s); return b;
}
function bear(s, x, z, ry = 0, o = {}) { const b = makeBear(o); b.g.position.set(x, 0, z); b.g.rotation.y = ry; s.add(b.g); if (o.beret) b.cap = beret(b.head, 0x3b3a2c, 0.24, 0.78); return b; }

// ---- props
function rod(p, q, r, m, par) { const d = q.clone().sub(p); const c = L.mesh(L.cyl(r, r, d.length(), 6), m, 0, 0, 0, par); c.position.copy(p).add(q).multiplyScalar(0.5); c.lookAt(q); c.rotateX(Math.PI / 2); return c; }
function tent(col = 0xb8a878, sc = 1) { const g = new THREE.Group(); const m = L.mat(col, { fab: true, r: 0.95 }); L.mesh(L.cyl(1.6, 1.6, 0.9, 28), m, 0, 0.45, 0, g); L.mesh(new THREE.ConeGeometry(1.75, 2.0, 28), m, 0, 1.9, 0, g); L.mesh(L.cyl(0.03, 0.03, 0.4, 6), L.mat(0x5a3a1a), 0, 3.0, 0, g);
  const door = L.mesh(new THREE.PlaneGeometry(0.8, 1.3), L.mat(0x2a2418, { ds: true }), 0, 0.65, 1.61, g); door.castShadow = false; const rm = L.mat(0xd8cfb0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + 0.3; rod(V(Math.sin(a) * 1.65, 0.9, Math.cos(a) * 1.65), V(Math.sin(a) * 2.8, 0, Math.cos(a) * 2.8), 0.008, rm, g); }
  g.scale.setScalar(sc); return g; }
function sandTex(seed = 3) { const r = L.mulberry(seed); return L.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d8b27a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(160,110,60,${r() * 0.25})` : `rgba(250,225,175,${r() * 0.3})`; const q = 1 + r() * 3; g.fillRect(r() * w, r() * h, q, q); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(170,120,70,${0.12 + r() * 0.12})`; g.lineWidth = 2; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 20 * (r() - 0.5), w * 0.6, y - 20, w, y + 10 * (r() - 0.5)); g.stroke(); } }, 30); }
function grassTex2(seed = 5, base = '#5f9a3e') { const r = L.mulberry(seed); return L.canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? `rgba(40,90,30,${r() * 0.35})` : `rgba(150,200,90,${r() * 0.3})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 2 + r() * 4); } }, 40); }
function mountains(s, R = 320, n = 18, col = 0xa07a58, seed = 7, snow = true) { const r = L.mulberry(seed); const m = L.mat(col, { r: 1, env: 0.1 }), sm = L.mat(0xf4f4f8, { r: 0.8 });
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.6; const h = 40 + r() * 70, w = 50 + r() * 40, R2 = R + r() * 60; const x = Math.cos(a) * R2, z = Math.sin(a) * R2; const ry = r() * 3;
    const mt = L.mesh(new THREE.ConeGeometry(w, h, 7), m, x, h / 2 - 2, z, s); mt.rotation.y = ry; mt.castShadow = false;
    if (snow && h > 80) { const c = L.mesh(new THREE.ConeGeometry(w * 0.29, h * 0.29, 7), sm, x, h - 2 - h * 0.145 + 0.2, z, s); c.rotation.y = ry; c.castShadow = false; } } }
function ground(s, tex, rough = 1) { const gr = L.mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: tex, roughness: rough, envMapIntensity: 0.3 }), 0, 0, 0, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; return gr; }
function desert(s, o = {}) {
  s.background = L.skyTex(o.top ?? '#3a86d8', o.mid ?? '#9cc8ef', o.bot ?? '#f4e2c0'); s.fog = new THREE.Fog(o.fog ?? 0xf0dcb8, o.f0 ?? 60, o.f1 ?? 480);
  ground(s, sandTex()); mountains(s, 330, 18, o.mcol ?? 0xa47c5a);
  L.reseed(o.seed ?? 14); const d = new THREE.Object3D();
  const rk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0), L.mat(0x9a8468, { r: 0.95 }), 110), sc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.4, 8, 6), L.mat(0x8a9a5a, { r: 0.95, fab: true }), 110);
  for (const [im, k] of [[rk, 0], [sc, 1]]) for (let i = 0; i < 110; i++) { let x, z; do { x = (R_() - 0.5) * 140; z = 12 - R_() * 140; } while (o.clear && Math.abs(x - o.clear[0]) < o.clear[2] && Math.abs(z - o.clear[1]) < o.clear[3]);
    d.position.set(x, k ? 0.1 : 0.05, z); const q = 0.3 + R_() * (k ? 0.9 : 0.7); d.scale.set(q * 1.3, q * (k ? 0.6 : 0.5), q); d.rotation.set(0, R_() * 6, 0); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
  rk.castShadow = sc.castShadow = true; s.add(rk, sc);
  if (o.camp) for (const [x, z, r, c] of o.camp) { const t = tent(c ?? 0xb8a878); t.position.set(x, 0, z); t.rotation.y = r ?? 0; s.add(t); }
  for (let i = 0; i < 5; i++) { const c = L.makeCloud(6 + R_() * 5); c.position.set(-200 + i * 90, 70 + R_() * 20, -300); s.add(c); }
  return lights(s, { sky: 0xe8f0ff, ground: 0xb08a5a, hi: o.hi ?? 1.15, si: o.si ?? 2.8, dir: o.dir ?? [7, 11, 6], sun: o.sun ?? 0xfff0d0, sunCol: o.sunCol, target: o.target ?? V(0, 1, 0), sr: o.sr ?? 8, sunSprite: o.sunSprite });
}
const SUNSET = { top: '#2b2a6b', mid: '#e3735a', bot: '#ffc27a', fog: 0xf2a070, sun: 0xffb070, dir: [-8, 4, -12], sunCol: '#ffcf8a', si: 2.0, mcol: 0x8a5a4a };
function crate(lbl = 'MUNITION', sc = 1) { const g = new THREE.Group(); const w = L.mat(0x9a7a4a, { r: 0.75 }), w2 = L.mat(0x7a5a32, { r: 0.75 }); L.mesh(L.box(0.7, 0.42, 0.42), w, 0, 0.21, 0, g);
  for (const x of [-0.33, 0.33]) L.mesh(L.box(0.05, 0.44, 0.44), w2, x, 0.21, 0, g); L.mesh(L.box(0.72, 0.05, 0.44), w2, 0, 0.4, 0, g);
  const t = L.canvasTex(256, 128, (q, W, H) => { q.fillStyle = '#9a7a4a'; q.fillRect(0, 0, W, H); q.fillStyle = '#1d1d1a'; q.font = '900 46px Inter Display'; q.textAlign = 'center'; q.fillText(lbl, W / 2, 62); q.font = '800 26px Inter Display'; q.fillText('▲ 25 PFD ▲', W / 2, 104); });
  for (const sz of [1, -1]) { const p = L.mesh(new THREE.PlaneGeometry(0.58, 0.29), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), 0, 0.2, sz * 0.212, g); if (sz < 0) p.rotation.y = Math.PI; p.castShadow = false; }
  g.scale.setScalar(sc); return g; }
function bottle(kind = 'vodka') { const g = new THREE.Group(); const gl = L.mat(kind === 'beer' ? 0x5a3a12 : 0xd8e8e8, { t: kind === 'beer' ? 0.9 : 0.45, r: 0.05, phys: true, cc: 1, env: 1.5 });
  L.mesh(L.cyl(0.055, 0.055, 0.24, 20), gl, 0, 0.12, 0, g); L.mesh(L.cyl(0.02, 0.055, 0.08, 20), gl, 0, 0.28, 0, g); L.mesh(L.cyl(0.02, 0.02, 0.07, 12), gl, 0, 0.35, 0, g);
  if (kind === 'vodka') { L.mesh(L.cyl(0.048, 0.048, 0.2, 20), L.mat(0xfafaf4, { r: 0.3 }), 0, 0.105, 0, g); L.mesh(L.sph(0.028, 12), L.mat(0xe8707e, { r: 0.6 }), 0, 0.4, 0, g).scale.y = 1.4; }
  const lt = L.canvasTex(256, 96, (q, W, H) => { q.fillStyle = kind === 'beer' ? '#e8c84a' : '#b3202a'; q.fillRect(0, 0, W, H); q.fillStyle = kind === 'beer' ? '#3a1a0a' : '#fff'; q.font = '900 50px Inter Display'; q.textAlign = 'center'; q.fillText(kind === 'beer' ? 'PIWO' : 'WÓDKA', W / 2, 66); });
  const lb = L.mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.09, 24, 1, true), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.6 }), 0, 0.12, 0, g); lb.rotation.y = -Math.PI / 2; return g; }
function cigPack() { const g = new THREE.Group(); const t = L.canvasTex(128, 160, (q, W, H) => { q.fillStyle = '#f2efe6'; q.fillRect(0, 0, W, H); q.fillStyle = '#c8202a'; q.beginPath(); q.arc(W / 2, H * 0.45, 40, 0, 7); q.fill(); q.fillStyle = '#fff'; q.font = '900 22px Inter Display'; q.textAlign = 'center'; q.fillText('ZIGA', W / 2, H * 0.47); q.fillStyle = '#111'; q.font = '800 16px Inter Display'; q.fillText('RETTEN', W / 2, H * 0.85); });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }); L.mesh(L.box(0.13, 0.16, 0.05), [L.mat(0xf2efe6), L.mat(0xf2efe6), L.mat(0xf2efe6), L.mat(0xf2efe6), m, m], 0, 0.08, 0, g);
  for (let i = 0; i < 3; i++) L.mesh(L.cyl(0.009, 0.009, 0.08, 8), L.mat(i ? 0xf6f2ea : 0xd98a3a), -0.03 + i * 0.03, 0.18, 0, g); return g; }
function choco() { const g = new THREE.Group(); const t = L.canvasTex(256, 128, (q, W, H) => { q.fillStyle = '#2a4ab0'; q.fillRect(0, 0, W, H); q.fillStyle = '#f2c230'; q.font = '900 44px Inter Display'; q.textAlign = 'center'; q.fillText('SCHOKO', W / 2, 78); q.fillStyle = '#fff'; q.fillRect(0, 10, W, 6); q.fillRect(0, H - 16, W, 6); });
  L.mesh(L.box(0.36, 0.035, 0.18), [L.mat(0x2a4ab0), L.mat(0x2a4ab0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), L.mat(0x2a4ab0), L.mat(0x2a4ab0), L.mat(0x2a4ab0)], 0, 0.018, 0, g); L.mesh(L.box(0.1, 0.036, 0.181), L.mat(0xd8d8dc, { m: 0.9, r: 0.25 }), 0.14, 0.018, 0, g); return g; }
function tinCan() { const g = new THREE.Group(); const t = L.canvasTex(256, 96, (q, W, H) => { q.fillStyle = '#c8202a'; q.fillRect(0, 0, W, H); q.fillStyle = '#fff'; q.font = '900 40px Inter Display'; q.textAlign = 'center'; q.fillText('FLEISCH', W / 2, 62); });
  L.mesh(L.cyl(0.1, 0.1, 0.13, 28), L.mat(0xc8ccd2, { m: 0.9, r: 0.3 }), 0, 0.065, 0, g); const lb = L.mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.09, 28, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), 0, 0.065, 0, g); lb.rotation.y = -Math.PI / 2; return g; }
function pocketKnife() { const g = new THREE.Group(); L.mesh(L.box(0.2, 0.03, 0.05), L.mat(0xc8202a, { r: 0.3, phys: true, cc: 0.8 }), 0, 0.015, 0, g); L.mesh(L.box(0.035, 0.032, 0.035), L.mat(0xffffff), 0, 0.017, 0, g); const bl = L.mesh(L.box(0.17, 0.008, 0.035), L.mat(0xd8dde2, { m: 1, r: 0.15 }), 0.17, 0.03, 0, g); bl.rotation.y = 0.25; return g; }
function lantern() { const g = new THREE.Group(); L.mesh(L.cyl(0.07, 0.08, 0.03, 16), L.mat(0x3a3a3a, { m: 0.7 }), 0, 0.015, 0, g); L.mesh(L.cyl(0.055, 0.055, 0.16, 16), L.mat(0xffd890, { e: 0xffb040, ei: 2.5, t: 0.9 }), 0, 0.11, 0, g); L.mesh(L.cyl(0.03, 0.07, 0.05, 16), L.mat(0x3a3a3a, { m: 0.7 }), 0, 0.21, 0, g); return g; }
function makeShip() { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-3, -13); sh.lineTo(3, -13); sh.lineTo(3, 6); sh.quadraticCurveTo(2.6, 10, 0, 13.5); sh.quadraticCurveTo(-2.6, 10, -3, 6); sh.closePath();
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); L.mesh(hg, L.mat(0x434a52, { r: 0.5, m: 0.3 }), 0, -3, 0, g);
  const dk = new THREE.ShapeGeometry(sh); dk.rotateX(-Math.PI / 2); L.mesh(dk, L.mat(0x9a8462, { r: 0.8 }), 0, 1.21, 0, g).castShadow = false;
  const band = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); band.rotateX(-Math.PI / 2); const bm = L.mesh(band, L.mat(0xa82a2a, { r: 0.5 }), 0, -1.65, 0, g); bm.scale.set(1.004, 1, 1.002);
  const wh = L.mat(0xeeeae0, { r: 0.5 }), dkm = L.mat(0x1d2a3a, { r: 0.2, m: 0.4 });
  L.mesh(L.box(5, 2.4, 8), wh, 0, 2.4, -1.5, g); L.mesh(L.box(4.2, 1.6, 4.5), wh, 0, 4.4, -0.5, g); L.mesh(L.box(4.4, 0.6, 2), wh, 0, 5.5, 0.6, g);
  for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) L.mesh(L.box(0.02, 0.4, 0.6), dkm, sx * 2.51, 2.6, -5 + i * 1.1, g);
  for (let i = 0; i < 6; i++) L.mesh(L.box(0.6, 0.35, 0.02), dkm, -1.7 + i * 0.68, 5.55, 1.61, g);
  L.mesh(L.cyl(0.8, 0.9, 3.2, 24), L.mat(0x1a1a1a, { r: 0.5 }), 0, 6.5, -2.5, g); L.mesh(L.cyl(0.82, 0.82, 0.6, 24), L.mat(0xd8a82a, { r: 0.5 }), 0, 7.4, -2.5, g);
  for (const z of [8, -9]) { L.mesh(L.cyl(0.08, 0.1, 7, 8), L.mat(0x3a3a3a, { m: 0.6 }), 0, 4.6, z, g); L.mesh(L.box(3, 0.08, 0.08), L.mat(0x3a3a3a), 0, 6.5, z, g); }
  for (const sx of [-1, 1]) for (const z of [-3.5, 0.5]) { const lb = L.mesh(L.cap(0.35, 1.4), L.mat(0xe8742a, { r: 0.5 }), sx * 2.75, 3.9, z, g); lb.rotation.x = Math.PI / 2; }
  for (const sx of [-1, 1]) for (let i = 0; i < 16; i++) L.mesh(L.cyl(0.13, 0.13, 0.05, 16), L.mat(0xd8dde2, { m: 0.8, r: 0.25 }), sx * 3.02, -0.4, -11 + i * 1.3, g).rotation.z = Math.PI / 2;
  return g; }
function harborSet(s, o = {}) { s.background = L.skyTex('#4b8fd6', '#a9cdef', '#f3e6cf'); s.fog = new THREE.Fog(0xe9e2d4, 60, 520);
  const wt = L.makeWater(0x2f6a86); wt.position.y = -1.4; s.add(wt);
  const q = L.mesh(L.box(60, 2, 30), L.mat(0xa8a090, { r: 0.85 }), 15 + 0.5, -1, 0, s); q.receiveShadow = true; L.mesh(L.box(0.4, 0.12, 60), L.mat(0xe8d23a, { r: 0.6 }), -14.2, 0.06, 0, s);
  const sh = makeShip(); sh.position.set(-18.5, 0, 0); s.add(sh);
  for (const z of [-8, 0, 8]) { L.mesh(L.cyl(0.18, 0.22, 0.4, 14), L.mat(0x2a2a2a, { m: 0.6 }), -14, 0.2, z, s); }
  L.reseed(o.seed ?? 3); for (let i = 0; i < 10; i++) { const c = crate(i % 3 ? 'MUNITION' : 'PROVIANT'); c.position.set(-9 + (i % 4) * 0.8 + R_() * 0.2, (i > 7 ? 0.42 : 0), 4 + Math.floor(i / 4) * 0.55); c.rotation.y = (R_() - 0.5) * 0.3; s.add(c); }
  const crn = new THREE.Group(); crn.position.set(-6, 0, -10); s.add(crn); const cm = L.mat(0xd8a82a, { r: 0.5, m: 0.3 }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) L.mesh(L.box(0.25, 8, 0.25), cm, x, 4, z, crn); L.mesh(L.box(2.4, 1.6, 2.4), cm, 0, 8.6, 0, crn); const jib = L.mesh(L.box(12, 0.4, 0.4), cm, -5, 9.4, 0, crn); jib.rotation.z = 0.15;
  for (let i = 0; i < 4; i++) { const h = L.makeHouse([0xe9dcc4, 0xf1e1c6, 0xd8c8b0][i % 3], [0x8a3b2e, 0xa85a3a][i % 2]); h.position.set(8 + i * 6, 0, -14 - (i % 2) * 3); h.scale.setScalar(1.3); s.add(h); }
  s.add(L.makeBirds(6, V(-10, 14, -10)));
  return lights(s, { sky: 0xdfe9f7, ground: 0x8a7a66, hi: 1.15, si: 2.7, dir: [9, 11, 6], target: o.target ?? V(-8, 1, 0), sr: o.sr ?? 10 }); }
function tentInside(s, o = {}) { s.background = new THREE.Color(0x1a140c); if (ENV) s.environment = ENV;
  const m = L.mat(o.col ?? 0xb8a878, { fab: true, r: 0.95, ds: true }); const wall = L.mesh(new THREE.CylinderGeometry(4.2, 4.2, 1.6, 40, 1, true), m, 0, 0.8, 0, s); wall.castShadow = false; const roof = L.mesh(new THREE.ConeGeometry(4.4, 3.6, 40, 1, true), m, 0, 3.4, 0, s); roof.castShadow = false;
  L.mesh(L.cyl(0.06, 0.06, 5.2, 10), L.mat(0x6a4a2a), 0, 2.6, 0, s); const fl = L.mesh(new THREE.CircleGeometry(4.2, 40), L.mat(0x8a7454, { r: 1, fab: true }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const night = !!o.night; s.add(new THREE.HemisphereLight(night ? 0x5a6a9a : 0xfff0d0, 0x4a3a22, night ? 0.45 : 1.0));
  const pl = new THREE.PointLight(0xffb860, night ? 14 : 8, 9, 1.6); pl.position.set(o.lx ?? 1.2, 1.4, o.lz ?? 1.0); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); s.add(pl); const ln = lantern(); ln.position.set(o.lx ?? 1.2, 1.15, o.lz ?? 1.0); s.add(ln); const lt = L.mesh(L.box(0.4, 0.05, 0.4), L.mat(0x6a4a2a), o.lx ?? 1.2, 1.12, o.lz ?? 1.0, s);
  if (!night) { const sun = new THREE.DirectionalLight(0xfff0d0, 1.2); sun.position.set(3, 8, 5); s.add(sun); }
  return pl; }
function tileTex() { return L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9fb8c8'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 5 === 0 ? '#5a8aa8' : '#e8f0f4'; g.fillRect(x * 32 + 2, y * 32 + 2, 28, 28); } }, 4); }
function bathhouse(s) { s.background = new THREE.Color(0x101820); if (ENV) s.environment = ENV;
  const room = L.mesh(L.box(8, 3.6, 7), new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 0.25, side: THREE.BackSide, envMapIntensity: 0.6 }), 0, 1.8, 0, s); room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(8, 7), new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 0.2, color: 0xb8c8d0 }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2;
  const pm = L.mat(0xb8bec4, { m: 0.9, r: 0.25 }); for (const x of [-2.5, -0.8, 0.9]) { L.mesh(L.cyl(0.03, 0.03, 1.2, 8), pm, x, 2.8, -3.45, s); const h = L.mesh(L.cyl(0.13, 0.05, 0.1, 16), pm, x, 2.2, -3.3, s); h.rotation.x = 0.5; L.mesh(L.cyl(0.03, 0.03, 0.2, 8), pm, x, 2.25, -3.4, s).rotation.x = Math.PI / 2; }
  const rail = L.mesh(L.cyl(0.02, 0.02, 3, 8), pm, 2.6, 2.5, -2.0, s); rail.rotation.x = Math.PI / 2;
  const cur = new THREE.Group(); cur.position.set(2.6, 0, -2.0); s.add(cur); const ct = L.canvasTex(128, 128, (g, w, h) => { for (let x = 0; x < 8; x++) { g.fillStyle = x % 2 ? '#e8e2d0' : '#2a6fb0'; g.fillRect(x * 16, 0, 16, h); } });
  for (let i = 0; i < 9; i++) { const p = L.mesh(L.box(0.02, 2.3, 0.34), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.8 }), Math.sin(i * 1.7) * 0.06, 1.3, -1.35 + i * 0.3, cur); p.rotation.y = Math.sin(i) * 0.3; }
  L.mesh(L.box(1.8, 0.08, 0.4), L.mat(0x8a5a32, { r: 0.6 }), -1.5, 0.45, 2.8, s); for (const x of [-2.2, -0.8]) L.mesh(L.box(0.08, 0.45, 0.35), L.mat(0x6a4a2a), x, 0.22, 2.8, s);
  const tw = L.mesh(L.box(0.5, 0.05, 0.35), L.mat(0xf2f2ee, { fab: true }), -1.4, 0.51, 2.8, s);
  const door = L.mesh(L.box(1.4, 2.4, 0.06), L.mat(0x2a2a2a), -3.98, 1.2, 0.5, s); door.rotation.y = Math.PI / 2; const doorLight = new THREE.PointLight(0xfff0d0, 8, 6); doorLight.position.set(-3.5, 2, 0.5); s.add(doorLight);
  s.add(new THREE.HemisphereLight(0xd8eaff, 0x4a5a6a, 1.0)); const d = new THREE.DirectionalLight(0xffffff, 1.4); d.position.set(2, 6, 4); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); const c = d.shadow.camera; c.left = c.bottom = -5; c.right = c.top = 5; s.add(d);
  if (!DUSTTEX) dust(s, 0); const st = []; for (let i = 0; i < 16; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: DUSTTEX, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0.3 })); sp.userData.ph = i / 16; s.add(sp); st.push(sp); }
  L.tick((t, T) => st.forEach((sp, i) => { const k = (T * 0.15 + sp.userData.ph) % 1; sp.position.set(-2.5 + (i % 4) * 1.4 + Math.sin(T * 0.5 + i) * 0.4, 0.5 + k * 3, -2.8 + (i % 3) * 0.6); sp.scale.setScalar(1.5 + k * 2); sp.material.opacity = 0.28 * Math.sin(k * Math.PI); }));
  return cur; }
function emblemDraw(g, r, col = '#5a3418') { // bear carrying a shell, centred at 0,0, radius r
  g.save(); g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = r * 0.09; g.strokeStyle = '#b3202a'; g.stroke(); g.lineWidth = r * 0.03; g.strokeStyle = '#3a2a1a'; g.beginPath(); g.arc(0, 0, r * 0.88, 0, 7); g.stroke();
  g.fillStyle = col; const e = (x, y, a, b, rot = 0) => { g.beginPath(); g.ellipse(x * r, y * r, a * r, b * r, rot, 0, 7); g.fill(); };
  e(-0.02, 0.12, 0.25, 0.34, 0.15); e(0.08, -0.32, 0.17, 0.15); e(-0.02, -0.44, 0.06, 0.06); e(0.17, -0.44, 0.06, 0.06); e(0.24, -0.3, 0.1, 0.07, 0.2);
  e(-0.12, 0.5, 0.09, 0.2, 0.25); e(0.12, 0.5, 0.09, 0.2, -0.3); e(-0.2, 0.68, 0.12, 0.05); e(0.2, 0.68, 0.12, 0.05);
  g.save(); g.translate(r * 0.08, -r * 0.62); g.rotate(-0.5); g.fillStyle = '#c9902a'; g.beginPath(); g.roundRect(-r * 0.09, -r * 0.05, r * 0.18, r * 0.42, r * 0.02); g.fill(); g.fillStyle = '#9a9aa2'; g.beginPath(); g.moveTo(-r * 0.09, -r * 0.05); g.quadraticCurveTo(0, -r * 0.3, r * 0.09, -r * 0.05); g.fill(); g.restore();
  g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(-r * 0.12, -r * 0.05); g.lineTo(-r * 0.02, -r * 0.48); g.moveTo(r * 0.12, -r * 0.02); g.lineTo(r * 0.2, -r * 0.42); g.stroke(); g.restore(); }
function emblemTex() { return L.canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); emblemDraw(g, w * 0.46); }); }
function soldbuch(g, W, H, k, T) { if (k <= 0) return; const e = 1 - Math.pow(1 - clamp(k), 3); const w = W * 0.78, h = W * 0.56; g.save(); g.translate(W / 2, H * 0.22 + (1 - e) * H * 0.5); g.rotate(-0.05 + (1 - e) * 0.3);
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#e9dfc4'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, W * 0.015); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#7a1d22'; g.fillRect(-w / 2, -h / 2, w, h * 0.2); g.fillStyle = '#fff'; g.font = `900 ${W * 0.06}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOLDBUCH', 0, -h / 2 + h * 0.1);
  const rows = [['NAME', 'WOJTEK'], ['DIENSTGRAD', 'SOLDAT'], ['EINHEIT', '22. KOMPANIE'], ['NUMMER', '']]; g.textAlign = 'left';
  rows.forEach(([a, b], i) => { const y = -h / 2 + h * (0.31 + i * 0.165); const kk = clamp(k * 4 - 1 - i * 0.6); if (kk <= 0) return; g.globalAlpha = kk; g.fillStyle = '#6a5a3a'; g.font = `800 ${W * 0.03}px "Inter Display"`; g.fillText(a, -w / 2 + W * 0.04, y); g.fillStyle = '#1a2a6a'; g.font = `900 ${W * 0.048}px "Inter Display"`;
    if (b) g.fillText(b, -w / 2 + W * 0.25, y); else { g.fillRect(-w / 2 + W * 0.25, y - W * 0.02, W * 0.2, W * 0.04); } g.strokeStyle = 'rgba(90,70,40,0.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2 + W * 0.04, y + W * 0.035); g.lineTo(w / 2 - W * 0.22, y + W * 0.035); g.stroke(); g.globalAlpha = 1; });
  const pk = clamp(k * 4 - 3.2); if (pk > 0) { g.save(); g.translate(w / 2 - W * 0.12, h * 0.12); g.scale(1 + (1 - pk) * 1.5, 1 + (1 - pk) * 1.5); g.globalAlpha = pk; g.fillStyle = '#5a3418'; const p = (x, y, a, b) => { g.beginPath(); g.ellipse(x * W, y * W, a * W, b * W, 0, 0, 7); g.fill(); }; p(0, 0.02, 0.05, 0.04); p(-0.045, -0.04, 0.016, 0.02); p(-0.015, -0.06, 0.016, 0.02); p(0.017, -0.06, 0.016, 0.02); p(0.047, -0.04, 0.016, 0.02); g.restore(); }
  g.restore(); }
function chevrons(par, n = 2, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); const m = L.mat(0xf2e6b0, { r: 0.5 }); for (let i = 0; i < n; i++) for (const sx of [-1, 1]) { const b = L.mesh(L.box(0.13, 0.03, 0.02), m, sx * 0.05, -i * 0.05, 0, g); b.rotation.z = sx * 0.55; } return g; }
function castle(s, x, z, sc = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); s.add(g); const rk = L.mat(0x5a5a52, { r: 1 }), st = L.mat(0xa89a80, { r: 0.9 }), rf = L.mat(0x4a4a52, { r: 0.7 });
  const r = L.mesh(new THREE.DodecahedronGeometry(14, 1), rk, 0, 2, 0, g); r.scale.set(1.6, 0.75, 1); r.castShadow = false;
  L.mesh(L.box(26, 5, 10), st, 0, 13, 0, g); for (let i = 0; i < 13; i++) L.mesh(L.box(1, 1, 10.4), st, -12 + i * 2, 16, 0, g);
  L.mesh(L.box(8, 9, 7), st, -6, 18, -1, g); L.mesh(new THREE.ConeGeometry(5.5, 3, 4), rf, -6, 24, -1, g).rotation.y = Math.PI / 4; L.mesh(L.cyl(2.2, 2.4, 12, 16), st, 8, 17, 1, g); L.mesh(new THREE.ConeGeometry(2.6, 3.5, 16), rf, 8, 24.7, 1, g);
  L.mesh(L.box(10, 6, 6), st, 2, 17, -2, g); const fl = L.mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshStandardMaterial({ map: L.canvasTex(128, 80, (q, w, h) => { q.fillStyle = '#1d5fc4'; q.fillRect(0, 0, w, h); q.strokeStyle = '#fff'; q.lineWidth = 14; q.beginPath(); q.moveTo(0, 0); q.lineTo(w, h); q.moveTo(w, 0); q.lineTo(0, h); q.stroke(); }), side: THREE.DoubleSide }), -4.8, 28, -1, g);
  L.mesh(L.cyl(0.08, 0.08, 4, 6), L.mat(0x222222), -6, 27, -1, g); L.tick((t, T) => { fl.rotation.y = Math.sin(T * 2) * 0.2; }); return g; }
function greenLand(s, o = {}) { s.background = L.skyTex(o.top ?? '#5a86b8', o.mid ?? '#b8cde0', o.bot ?? '#e8eef2'); s.fog = new THREE.Fog(o.fog ?? 0xdde6ec, 60, 500); ground(s, grassTex2());
  const hm = L.mat(0x5f8a48, { r: 1, env: 0.1 }); L.reseed(o.seed ?? 8); for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i / 13 - 0.5) * 2.6; const h = L.mesh(L.sph(60 + R_() * 40, 20), hm, Math.cos(a) * 340, -30, Math.sin(a) * 340, s); h.scale.y = 0.5 + R_() * 0.3; h.castShadow = false; }
  for (let i = 0; i < 7; i++) { const c = L.makeCloud(7 + R_() * 6); c.position.set(-220 + i * 75, 55 + R_() * 20, -260); s.add(c); }
  return lights(s, { sky: 0xdfe9f7, ground: 0x5a7a3a, hi: o.hi ?? 1.2, si: o.si ?? 2.2, dir: o.dir ?? [7, 10, 6], target: o.target ?? V(0, 1, 0), sr: o.sr ?? 8 }); }
function zooSet(s, o = {}) { const L_ = greenLand(s, { ...o, sr: 9 }); const rk = L.mat(0x8a8478, { r: 0.95 });
  L.reseed(5); for (let i = 0; i < 7; i++) { const r = L.mesh(new THREE.DodecahedronGeometry(0.9 + R_() * 0.9, 0), rk, -4 + i * 1.3 + R_() * 0.4, 0.3, -5.5 - R_() * 1.5, s); r.rotation.set(R_(), R_(), R_()); }
  const pool = L.mesh(new THREE.CircleGeometry(1.6, 32), L.mat(0x3a7aa0, { r: 0.1, m: 0.2, phys: true, cc: 1 }), 3.2, 0.03, -3.2, s); pool.rotation.x = -Math.PI / 2; pool.scale.y = 0.6;
  L.mesh(L.box(14, 0.6, 0.3), L.mat(0xb8a888, { r: 0.9 }), 0, 0.3, 1.2, s); const bars = L.makeBars(14, 1.6); bars.position.set(0, 0.6, 1.2); s.add(bars);
  const sg = L.shopSign('EDINBURGH ZOO', '#1d4a2a', '#f4e6c0', 3.4); sg.position.set(-3.6, 2.7, 1.45); s.add(sg); L.mesh(L.cyl(0.06, 0.06, 2.6, 8), L.mat(0x3a3a3a), -5.1, 1.3, 1.4, s); L.mesh(L.cyl(0.06, 0.06, 2.6, 8), L.mat(0x3a3a3a), -2.1, 1.3, 1.4, s);
  for (const [x, z, sc] of [[-7, -7, 1.2], [6.5, -7.5, 1.4], [9, -2, 1]]) { const t = L.makeTree(sc); t.position.set(x, 0, z); s.add(t); }
  const path = L.mesh(new THREE.PlaneGeometry(30, 2.4), L.mat(0xc8b89a, { r: 0.9 }), 0, 0.02, 2.8, s); path.rotation.x = -Math.PI / 2; path.castShadow = false; return L_; }
function cassinoSet(s, o = {}) { s.background = L.skyTex(o.top ?? '#5a6a8a', o.mid ?? '#c8a890', o.bot ?? '#f0c8a0'); s.fog = new THREE.Fog(o.fog ?? 0xc8b0a0, 40, 400);
  ground(s, grassTex2(9, '#8a8a52'));
  const hm = L.mat(0x7a7a4a, { r: 1, env: 0.1 }), rk = L.mat(0x9a9080, { r: 1 }); const hill = L.mesh(new THREE.CylinderGeometry(22, 95, 60, 12), hm, 0, 28, -170, s); hill.castShadow = false;
  for (const [x, z, r, h] of [[-90, -150, 70, 35], [95, -160, 80, 42], [-150, -220, 90, 50], [160, -230, 90, 45]]) L.mesh(new THREE.CylinderGeometry(r * 0.3, r, h, 10), hm, x, h / 2 - 2, z, s).castShadow = false;
  const mo = new THREE.Group(); mo.position.set(0, 58, -170); s.add(mo); const wm = L.mat(0xeee4cc, { r: 0.8 }), rf = L.mat(0x9a4a30, { r: 0.7 }), wn = L.mat(0x3a3028);
  L.mesh(L.box(34, 7, 14), wm, 0, 3.5, 0, mo); L.mesh(L.box(34.4, 1.2, 14.4), rf, 0, 7.4, 0, mo); L.mesh(L.box(10, 6, 10), wm, 0, 9, 0, mo); L.mesh(new THREE.ConeGeometry(7.2, 3, 4), rf, 0, 13.5, 0, mo).rotation.y = Math.PI / 4;
  for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) L.mesh(L.box(0.8, 1.4, 0.1), wn, -15 + i * 2, 2 + r * 2.6, 7.05, mo);
  L.reseed(o.seed ?? 6); for (let i = 0; i < 40; i++) { const r = L.mesh(new THREE.DodecahedronGeometry(0.4 + R_() * 1.2, 0), rk, (R_() - 0.5) * 80, 0.2, -10 - R_() * 70, s); r.rotation.set(R_(), R_(), R_()); }
  for (let i = 0; i < 14; i++) { const t = L.makeTree(0.7 + R_() * 0.5); t.position.set((R_() - 0.5) * 90, 0, -15 - R_() * 60); s.add(t); }
  return lights(s, { sky: 0xffe0c0, ground: 0x6a6a4a, hi: o.hi ?? 1.05, si: o.si ?? 2.3, dir: o.dir ?? [-6, 7, 8], sun: 0xffd0a0, target: o.target ?? V(0, 1, 0), sr: o.sr ?? 9 }); }
function smokeCols(s, pts, col = 0x8a8a8a, size = 8, n = 8) { if (!DUSTTEX) dust(s, 0); const ps = []; pts.forEach((p, j) => { for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: DUSTTEX, color: col, transparent: true, depthWrite: false, opacity: 0.7 })); sp.userData = { p, ph: i / n, j }; s.add(sp); ps.push(sp); } });
  return T => ps.forEach(sp => { const { p, ph, j } = sp.userData; const k = (T * 0.1 + ph + j * 0.13) % 1; sp.position.set(p.x + Math.sin(k * 3 + j) * size * 0.3 + k * size * 0.9, p.y + k * size * 2.4, p.z); sp.scale.setScalar(size * (0.5 + k * 1.3)); sp.material.opacity = 0.75 * Math.sin(Math.min(1, k * 1.3) * Math.PI * 0.95 + 0.05); }); }
function flashes(s, pts, size = 10) { const fs = pts.map(p => { const f = sparkle(s, 0xffa040, size); f.position.copy(p); return f; }); return T => fs.forEach((f, i) => { const k = (T * 0.7 + i * 0.37) % 1; f.visible = k < 0.12; f.scale.setScalar(size * (0.5 + k * 6)); f.material.opacity = 1 - k * 6; }); }
function zzz(g, W, H, T, x, y, k = 1) { if (k <= 0) return; g.save(); g.textAlign = 'center'; g.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const ph = (T * 0.5 + i / 3) % 1; const sz = W * (0.05 + ph * 0.05); g.globalAlpha = k * Math.sin(ph * Math.PI); g.font = `900 ${sz}px "Inter Display"`; g.lineWidth = sz * 0.15; g.strokeStyle = '#000'; const px = W * x + ph * W * 0.08 + Math.sin(T * 3 + i) * W * 0.01, py = H * y - ph * H * 0.1; g.strokeText('Z', px, py); g.fillStyle = '#fff'; g.fillText('Z', px, py); } g.restore(); }
function heightBar(g, W, H, k, frac, x = 0.86) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 3); const y0 = H * 0.55, y1 = H * 0.14; g.fillStyle = 'rgba(10,12,30,0.55)'; g.beginPath(); g.roundRect(W * x - W * 0.035, y1 - W * 0.02, W * 0.07, y0 - y1 + W * 0.04, W * 0.035); g.fill();
  const yy = y0 - (y0 - y1) * frac; const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#4CFF7A'); gr.addColorStop(1, '#FFD60A'); g.fillStyle = gr; g.beginPath(); g.roundRect(W * x - W * 0.022, yy, W * 0.044, y0 - yy, W * 0.022); g.fill();
  g.font = `900 ${W * 0.04}px "Inter Display"`; g.textAlign = 'right'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 8; g.fillText('GRÖSSE', W * x - W * 0.05, yy + W * 0.015); g.restore(); }
function emblem2d(g, W, H, k, x = 0.5, y = 0.25, r = 0.22) { if (k <= 0) return; const e = backOut(clamp(k)); g.save(); g.translate(W * x, H * y); g.scale(e, e); g.rotate((1 - clamp(k)) * -0.6); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, W * r, 0, 7); g.fill(); g.shadowColor = 'transparent'; emblemDraw(g, W * r); g.restore(); }
function ctaOverlay(g, W, H, u) {
  const kL = clamp((u - 0.45) * 4), kS = clamp((u - 0.62) * 4);
  if (u > 0.4) { const e = backOut(clamp((u - 0.4) * 5)); const liked = kL > 0.5; g.save(); g.translate(W * 0.28, H * 0.11); g.scale(e * (liked ? 1 + 0.15 * Math.sin(clamp((kL - 0.5) * 2) * Math.PI) : 1), e); g.fillStyle = 'rgba(15,15,20,0.75)'; g.beginPath(); g.arc(0, 0, W * 0.11, 0, 7); g.fill();
    g.fillStyle = liked ? '#ff2d55' : '#fff'; g.beginPath(); const r0 = W * 0.045; g.moveTo(0, r0 * 1.3); g.bezierCurveTo(-r0 * 2.2, -r0 * 0.2, -r0 * 0.9, -r0 * 1.7, 0, -r0 * 0.6); g.bezierCurveTo(r0 * 0.9, -r0 * 1.7, r0 * 2.2, -r0 * 0.2, 0, r0 * 1.3); g.fill(); g.restore();
    g.save(); g.globalAlpha = clamp((u - 0.4) * 5); g.font = `900 ${W * 0.045}px "Inter Display"`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 10; g.fillText('LIKE', W * 0.28, H * 0.11 + W * 0.17); g.restore(); }
  if (u > 0.5) { const e = backOut(clamp((u - 0.5) * 5)); const done = kS > 0.5; g.save(); g.translate(W * 0.66, H * 0.11); g.scale(e * (done ? 0.95 : 1), e); g.fillStyle = done ? '#5a5a62' : '#e8202a'; g.beginPath(); g.roundRect(-W * 0.2, -W * 0.065, W * 0.4, W * 0.13, W * 0.065); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${W * 0.05}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(done ? 'ABONNIERT ✓' : 'ABONNIEREN', 0, 3); g.restore(); }
  const cx = u < 0.55 ? W * 0.28 : W * 0.66, tap = (u > 0.42 && u < 0.5) || (u > 0.6 && u < 0.68); if (u > 0.38 && u < 0.85) { g.save(); g.translate(cx + W * 0.03, H * 0.11 + W * 0.04); g.scale(tap ? 0.85 : 1, tap ? 0.85 : 1); g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = W * 0.006; g.beginPath(); g.arc(0, 0, W * 0.03, 0, 7); g.fill(); g.stroke(); g.restore(); }
  chip(g, W, H, 'GLEICH GEHT’S WEITER', '#2a5ad6', W / 2, H * 0.25, (u - 0.1) * 3, 0.045); }
function camp(s, o = {}) { return desert(s, { camp: [[-5, -7, 0.3], [4.5, -9, -0.4], [-1, -13, 0], [9, -4, -0.8], [-10, -3, 0.6]], clear: [0, -4, 14, 12], ...o }); }

// ================= VIDEO 08 – Die Taschenuhr von Gallipoli (1915) =================
const OTC = 0x8b8660;
const OTTO = i => ({ skin: [0xe9b48c, 0xdba383, 0xf0c09a, 0xc68a5e, 0xe2a77f][i % 5], shirt: OTC, sleeve: OTC, pants: 0x7a7550, hair: [0x2a1a10, 0x111111, 0x3a2a1a][i % 3], mustache: i % 2 === 0, armSkin: false, shoes: 0x3a2a1a });
const KEMAL = { skin: 0xf0c8a8, shirt: 0x6e6e5a, sleeve: 0x6e6e5a, pants: 0x5e5e4c, hair: 0xb08a50, mustache: false, armSkin: false, shoes: 0x1a1a1a };
const KEMAL_SUIT = { skin: 0xf0c8a8, shirt: 0x26262e, sleeve: 0x26262e, pants: 0x26262e, hair: 0xb08a50, mustache: false, suit: true, tie: 0x9b1d2a, armSkin: false, shoes: 0x111111 };
const LIMAN = { skin: 0xf2c4a0, shirt: 0x6a7062, sleeve: 0x6a7062, pants: 0x5a6052, hair: 0xd0d0d0, mustache: true, armSkin: false, shoes: 0x111111, belly: true };
const ENTENTE = i => ({ skin: [0xf3c7a8, 0xe9b48c, 0xf6c9a5][i % 3], shirt: KHAKI, sleeve: KHAKI, pants: 0x7a6f48, hair: [0xc9952b, 0x5a3a1a, 0x2a1a10][i % 3], mustache: i % 2 === 1, armSkin: false, shoes: 0x3a2210 });
function kalpak(c, col = 0x6a6458) { const h = new THREE.Group(); h.position.set(0, 0.2, 0); c.head.add(h); L.mesh(L.cyl(0.33, 0.35, 0.3, 32), L.mat(col, { fab: true, r: 1 }), 0, 0.15, 0, h); L.mesh(L.sph(0.33, 24), L.mat(col, { fab: true, r: 1 }), 0, 0.28, 0, h).scale.set(1, 0.18, 1); return h; }
function kabalak(c) { const h = new THREE.Group(); h.position.set(0, 0.17, 0); c.head.add(h); const m = L.mat(0x9a9468, { fab: true, r: 0.95 }); L.mesh(L.sph(0.37, 28), m, 0, 0.02, 0, h).scale.set(1, 0.72, 1.02); for (let i = 0; i < 3; i++) { const t = L.mesh(new THREE.TorusGeometry(0.33 - i * 0.07, 0.045, 8, 28), m, 0, 0.0 + i * 0.09, 0, h); t.rotation.x = Math.PI / 2 + (i - 1) * 0.15; } return h; }
function gcap(c) { const h = new THREE.Group(); h.position.set(0, 0.25, 0); h.rotation.x = -0.06; c.head.add(h); L.mesh(L.cyl(0.37, 0.31, 0.15, 32), L.mat(0x6a7062, { fab: true }), 0, 0.1, 0, h); L.mesh(L.cyl(0.315, 0.315, 0.07, 32), L.mat(0xb3202a, { fab: true }), 0, 0.02, 0, h); const v = L.mesh(L.box(0.42, 0.025, 0.2), L.mat(0x111111, { r: 0.25, phys: true, cc: 1 }), 0, -0.02, 0.32, h); v.rotation.x = 0.3; L.mesh(L.sph(0.035, 12), gold(), 0, 0.08, 0.33, h); return h; }
function otto(s, i, x, z, ry = 0) { const c = guy(s, OTTO(i), x, 0, z, ry); c.hat = kabalak(c); L.mesh(L.cyl(0.262, 0.262, 0.07), L.mat(0x6a5a3a, { fab: true }), 0, 0.8, 0, c.g).scale.z = 0.82; return c; }
function kemal(s, x, z, ry = 0) { const c = guy(s, KEMAL, x, 0, z, ry); c.hat = kalpak(c); L.mesh(L.cyl(0.262, 0.262, 0.07), L.mat(0x4a3018, { r: 0.4, phys: true, cc: 0.5 }), 0, 0.8, 0, c.g).scale.z = 0.82; for (const sx of [-1, 1]) L.mesh(L.box(0.06, 0.05, 0.02), L.mat(0xb3202a), sx * 0.07, 1.3, 0.13, c.g); return c; }
function liman(s, x, z, ry = 0) { const c = guy(s, LIMAN, x, 0, z, ry); c.hat = gcap(c); for (const sx of [-1, 1]) { const e = L.mesh(L.box(0.16, 0.03, 0.14), gold(), sx * 0.26, 1.33, 0, c.g); e.rotation.z = sx * -0.25; } return c; }
function entente(s, i, x, z, ry = 0) { const c = guy(s, ENTENTE(i), x, 0, z, ry); c.hat = slouchHat(c.head, 0x8a7048); return c; }
function binoculars() { const g = new THREE.Group(); const m = L.mat(0x1a1a1a, { r: 0.4 }); for (const sx of [-1, 1]) { L.mesh(L.cyl(0.04, 0.05, 0.16, 16), m, sx * 0.05, 0, 0, g).rotation.x = Math.PI / 2; } L.mesh(L.box(0.06, 0.03, 0.05), m, 0, 0, 0, g); return g; }
function flagTex() { return L.canvasTex(300, 200, (q, w, h) => { q.fillStyle = '#e30a17'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.beginPath(); q.arc(w * 0.38, h / 2, h * 0.25, 0, 7); q.fill(); q.fillStyle = '#e30a17'; q.beginPath(); q.arc(w * 0.42, h / 2, h * 0.2, 0, 7); q.fill(); q.fillStyle = '#fff'; q.save(); q.translate(w * 0.56, h / 2); q.rotate(-Math.PI / 2); q.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? h * 0.05 : h * 0.125; const a = i / 10 * Math.PI * 2; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.fill(); q.restore(); }); }
function flag(s, x, y, z, w = 1.5, pole = 3) { const g = new THREE.Group(); g.position.set(x, y, z); s.add(g); L.mesh(L.cyl(0.03, 0.035, pole, 8), L.mat(0xd8d8d8, { m: 0.7, r: 0.3 }), 0, pole / 2, 0, g); L.mesh(L.sph(0.06, 10), gold(), 0, pole + 0.03, 0, g);
  const geo = new THREE.PlaneGeometry(w, w * 0.66, 24, 6); geo.translate(w / 2, 0, 0); const base = geo.attributes.position.array.slice(); const f = L.mesh(geo, new THREE.MeshStandardMaterial({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 }), 0, pole - w * 0.36, 0, g);
  L.tick((t, T) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = base[i * 3]; p.setZ(i, Math.sin(x0 * 3 - T * 6) * 0.08 * x0 / w * 1.5); } p.needsUpdate = true; geo.computeVertexNormals(); }); return g; }
function dialTex(crack = false) { return L.canvasTex(512, 512, (g, w, h) => { const c = w / 2; g.fillStyle = '#f6efdc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a1a'; g.lineWidth = 6; g.beginPath(); g.arc(c, c, c * 0.92, 0, 7); g.stroke();
  const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; g.fillStyle = '#1a1208'; g.font = '700 54px Liberation Serif, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  R.forEach((t, i) => { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.save(); g.translate(c + Math.cos(a) * c * 0.72, c + Math.sin(a) * c * 0.72); g.rotate(a + Math.PI / 2); g.fillText(t, 0, 0); g.restore(); });
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.86, c + Math.sin(a) * c * 0.86); g.lineTo(c + Math.cos(a) * c * 0.9, c + Math.sin(a) * c * 0.9); g.stroke(); }
  g.lineWidth = 3; g.beginPath(); g.arc(c, c * 1.45, c * 0.16, 0, 7); g.stroke();
  if (crack) { const r = L.mulberry(4); g.strokeStyle = 'rgba(40,40,40,0.85)'; g.lineWidth = 3; const ox = c * 1.35, oy = c * 0.7; for (let i = 0; i < 9; i++) { let x = ox, y = oy; g.beginPath(); g.moveTo(x, y); const a = i / 9 * 6.28 + r(); for (let k = 0; k < 5; k++) { x += Math.cos(a + (r() - 0.5) * 0.8) * 40; y += Math.sin(a + (r() - 0.5) * 0.8) * 40; g.lineTo(x, y); } g.stroke(); } g.fillStyle = 'rgba(60,50,40,0.5)'; g.beginPath(); g.arc(ox, oy, 26, 0, 7); g.fill(); } }); }
function pocketWatch(o = {}) { const g = new THREE.Group(); const gm = L.mat(o.col ?? 0xe0b84a, { m: 1, r: 0.22, env: 1.3 });
  const cs = L.mesh(L.cyl(1, 1, 0.28, 64), gm, 0, 0, 0, g); cs.rotation.x = Math.PI / 2; L.mesh(new THREE.TorusGeometry(0.97, 0.07, 12, 64), gm, 0, 0, 0.14, g); L.mesh(new THREE.TorusGeometry(0.97, 0.07, 12, 64), gm, 0, 0, -0.14, g);
  const face = L.mesh(new THREE.CircleGeometry(0.92, 64), new THREE.MeshStandardMaterial({ map: dialTex(!!o.dent), roughness: 0.5 }), 0, 0, 0.145, g); face.castShadow = false;
  const hm = L.mat(0x1a1208, { r: 0.3, m: 0.5 }); const hh = new THREE.Group(); hh.position.z = 0.16; g.add(hh); L.mesh(L.box(0.06, 0.45, 0.015), hm, 0, 0.2, 0, hh); const mh = new THREE.Group(); mh.position.z = 0.17; g.add(mh); L.mesh(L.box(0.04, 0.72, 0.015), hm, 0, 0.33, 0, mh); L.mesh(L.cyl(0.05, 0.05, 0.03, 16), gm, 0, 0, 0.18, g).rotation.x = Math.PI / 2;
  const sh = new THREE.Group(); sh.position.set(0, -0.4, 0.165); g.add(sh); L.mesh(L.box(0.015, 0.14, 0.01), L.mat(0xb3202a), 0, 0.06, 0, sh);
  const gl = L.mesh(new THREE.CircleGeometry(0.93, 64), L.mat(0xffffff, { t: 0.12, r: 0.02, phys: true, cc: 1, env: 2 }), 0, 0, 0.2, g); gl.castShadow = false;
  L.mesh(L.cyl(0.1, 0.12, 0.2, 16), gm, 0, 1.08, 0, g); const ring = L.mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 24), gm, 0, 1.3, 0, g);
  const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(V(Math.sin(k * 2.2) * 1.6 * k, 1.45 + Math.sin(k * Math.PI) * 0.4 - k * 2.6, -0.3 * k)); } const chain = L.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.03, 6), gm, 0, 0, 0, g); chain.visible = o.chain !== false;
  if (o.dent) { const sd = L.mesh(new THREE.DodecahedronGeometry(0.16, 0), L.mat(0x3a3a3c, { m: 0.8, r: 0.5 }), 0.34, 0.27, 0.22, g); sd.scale.set(1.2, 0.8, 0.6); sd.rotation.set(0.4, 0.8, 0.2); for (let i = 0; i < 6; i++) { const d = L.mesh(L.sph(0.08, 10), L.mat(0xb08a38, { m: 1, r: 0.35 }), 0.34 + Math.cos(i) * 0.15, 0.27 + Math.sin(i) * 0.15, 0.17, g); d.scale.z = 0.4; } }
  const w = { g, hh, mh, sh, stopped: !!o.dent }; w.time = (T, base = 10.15) => { const tt = w.stopped ? 0 : T; const hrs = base + tt / 3600 * 60; hh.rotation.z = -(hrs % 12) / 12 * Math.PI * 2; mh.rotation.z = -(hrs % 1) * Math.PI * 2; sh.rotation.z = -Math.floor(tt) / 60 * Math.PI * 2 * (w.stopped ? 0 : 1) - (w.stopped ? 1.2 : 0); }; w.time(0); return w; }
function battleship(col = 0x6a7078) { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, -13); sh.quadraticCurveTo(2.6, -9, 2.6, -5); sh.lineTo(2.6, 8); sh.quadraticCurveTo(2.4, 11, 0, 14); sh.quadraticCurveTo(-2.4, 11, -2.6, 8); sh.lineTo(-2.6, -5); sh.quadraticCurveTo(-2.6, -9, 0, -13);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: false }); hg.rotateX(-Math.PI / 2); const m = L.mat(col, { r: 0.55, m: 0.3 }); L.mesh(hg, m, 0, -2.2, 0, g); const dk = new THREE.ShapeGeometry(sh); dk.rotateX(-Math.PI / 2); L.mesh(dk, L.mat(0x8a7a62, { r: 0.8 }), 0, 1.21, 0, g).castShadow = false;
  const sm = L.mat(new THREE.Color(col).multiplyScalar(1.15).getHex(), { r: 0.5, m: 0.2 }); L.mesh(L.box(3.2, 1.6, 7), sm, 0, 2, 0.5, g); L.mesh(L.box(2.4, 1.2, 2), sm, 0, 3.4, -2.2, g); for (let i = 0; i < 5; i++) L.mesh(L.box(0.35, 0.25, 0.02), L.mat(0x1a2a3a), -0.8 + i * 0.4, 3.5, -3.21, g);
  const funnels = []; for (const z of [0, 2.6]) { L.mesh(L.cyl(0.6, 0.7, 3.2, 20), L.mat(0x3a3a3e, { r: 0.5 }), 0, 4.1, z, g); funnels.push(V(0, 5.8, z)); }
  for (const z of [-3.6, 5]) { L.mesh(L.cyl(0.09, 0.12, 6, 8), L.mat(0x2a2a2a, { m: 0.6 }), 0, 5, z, g); L.mesh(L.box(2.6, 0.08, 0.08), L.mat(0x2a2a2a), 0, 6.6, z, g); }
  const turrets = []; for (const [z, d] of [[-7.2, -1], [8.2, 1]]) { const t = new THREE.Group(); t.position.set(0, 1.6, z); g.add(t); L.mesh(L.cyl(1.1, 1.25, 0.8, 24), sm, 0, 0, 0, t); for (const sx of [-0.3, 0.3]) { const b = L.mesh(L.cyl(0.13, 0.15, 3.2, 12), L.mat(0x2a2a2e, { m: 0.6 }), sx, 0.1, d * 2.2, t); b.rotation.x = Math.PI / 2 - d * 0.08; } turrets.push(t); }
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) L.mesh(L.cyl(0.08, 0.08, 1.2, 8), L.mat(0x2a2a2e), sx * 2.7, 0.6, -3 + i * 1.4, g).rotation.z = Math.PI / 2;
  g.userData = { funnels, turrets }; return g; }
function rowboat(s, x, z, ry = 0, n = 3, seed = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; s.add(g); const hull = L.mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), L.mat(0x7a5232, { r: 0.7, ds: true }), 0, 0.35, 0, g); hull.scale.set(0.8, 0.5, 2.4);
  const cs = []; for (let i = 0; i < n; i++) { const c = L.makeGuy(ENTENTE(i + seed)); c.g.scale.setScalar(0.85); c.pose('sit'); c.g.position.set(0, -0.15, -1.3 + i * 1.0); g.add(c.g); c.hat = slouchHat(c.head, 0x8a7048); cs.push(c); } return { g, cs }; }
function mine() { const g = new THREE.Group(); const m = L.mat(0x5a5a62, { m: 0.7, r: 0.3, env: 1.4 }); L.mesh(L.sph(0.45, 24), m, 0, 0, 0, g); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = (i % 2 ? 0.4 : -0.3); const c = L.mesh(L.cyl(0.04, 0.06, 0.2, 8), m, Math.cos(a) * Math.cos(b) * 0.47, Math.sin(b) * 0.47, Math.sin(a) * Math.cos(b) * 0.47, g); c.lookAt(c.position.clone().multiplyScalar(3)); c.rotateX(Math.PI / 2); } L.mesh(L.cyl(0.04, 0.06, 0.2, 8), m, 0, 0.5, 0, g); return g; }
function seaSet(s, o = {}) { const night = !!o.night; s.background = L.skyTex(o.top ?? (night ? '#05081a' : '#4b8fd6'), o.mid ?? (night ? '#1a2a5a' : '#a9cdef'), o.bot ?? (night ? '#3a4a7a' : '#f3e6cf')); s.fog = new THREE.Fog(o.fog ?? (night ? 0x1a2240 : 0xe9e2d4), 60, 700);
  const wt = L.makeWater(o.water ?? (night ? 0x10203a : 0x2f6a86)); s.add(wt);
  const lm = L.mat(o.land ?? (night ? 0x2a3020 : 0x9a8a5a), { r: 1, env: 0.1 }); L.reseed(o.seed ?? 5); for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1; const h = L.mesh(L.sph(40 + R_() * 30, 18), lm, side * (130 + R_() * 40), -15, -100 - i * 50, s); h.scale.set(1, 0.45 + R_() * 0.2, 1.4); h.castShadow = false; }
  if (night) { sun(s, [-6, 5, -12], '#e8eeff', 120); s.add(new THREE.HemisphereLight(0x5a6aa0, 0x0a0a1a, 0.7)); const d = new THREE.DirectionalLight(0xa0b4ff, 1.0); d.position.set(-6, 8, -10); s.add(d); if (ENV) s.environment = ENV; return d; }
  for (let i = 0; i < 6; i++) { const c = L.makeCloud(7 + R_() * 6); c.position.set(-220 + i * 85, 60 + R_() * 20, -300); s.add(c); }
  return lights(s, { sky: 0xdfe9f7, ground: 0x5a7a8a, hi: o.hi ?? 1.15, si: o.si ?? 2.6, dir: o.dir ?? [8, 10, 6], sun: o.sun, sunCol: o.sunCol, target: o.target ?? V(0, 1, 0), sr: o.sr ?? 20, sunSprite: o.sunSprite }); }
function coast(s, o = {}) { // hillside above the sea (camera looks towards -z = sea)
  const night = !!o.night; s.background = L.skyTex(o.top ?? '#4b8fd6', o.mid ?? '#a9cdef', o.bot ?? '#f3e6cf'); s.fog = new THREE.Fog(o.fog ?? 0xe9e2d4, 40, 600);
  const wt = L.makeWater(o.water ?? 0x2f6a86); wt.position.y = -8; s.add(wt);
  const gr = L.mesh(new THREE.PlaneGeometry(300, 120), new THREE.MeshStandardMaterial({ map: grassTex2(11, o.grass ?? '#9a8f5a'), roughness: 1, envMapIntensity: 0.3 }), 0, 0, 40, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; gr.material.map.repeat.set(12, 5);
  const cl = L.mat(o.cliff ?? 0xa8865a, { r: 1 }); L.reseed(o.seed ?? 9); for (let i = 0; i < 24; i++) { const r = L.mesh(new THREE.DodecahedronGeometry(3 + R_() * 3, 0), cl, -70 + i * 6 + R_() * 2, -4 - R_() * 2, -20 - R_() * 3, s); r.rotation.set(R_(), R_(), R_()); r.castShadow = false; }
  const bush = new THREE.InstancedMesh(new THREE.SphereGeometry(0.4, 8, 6), L.mat(0x6a7a3a, { r: 0.95, fab: true }), 140); const d = new THREE.Object3D(); for (let i = 0; i < 140; i++) { let x, z; do { x = (R_() - 0.5) * 60; z = -18 + R_() * 45; } while (o.clear && Math.abs(x - o.clear[0]) < o.clear[2] && Math.abs(z - o.clear[1]) < o.clear[3]); d.position.set(x, 0.12, z); const q = 0.4 + R_() * 0.9; d.scale.set(q * 1.3, q * 0.6, q); d.updateMatrix(); bush.setMatrixAt(i, d.matrix); } bush.castShadow = true; s.add(bush);
  const hm = L.mat(o.hill ?? 0x8a8a52, { r: 1, env: 0.1 }); for (const [x, z, r] of [[-60, 40, 40], [50, 50, 45], [0, 80, 50]]) { const h = L.mesh(L.sph(r, 18), hm, x, -r * 0.55, z, s); h.castShadow = false; }
  for (const [x, z, ry] of (o.ships ?? [[-30, -160, 0.4], [25, -210, -0.3], [70, -260, 0.2]])) { const b = battleship(0x7a8088); b.position.set(x, -8, z); b.rotation.y = ry; b.scale.setScalar(1.2); s.add(b); }
  if (o.trench) { const sm = L.mat(0xb89a6a, { fab: true, r: 0.95 }); for (let i = 0; i < 30; i++) { const sb = L.mesh(L.cap(0.18, 0.35), sm, -8 + i * 0.55, 0.15 + (i % 2) * 0.18, o.trench, s); sb.rotation.z = Math.PI / 2; } }
  return lights(s, { sky: 0xdfe9f7, ground: 0x7a7a4a, hi: o.hi ?? 1.15, si: o.si ?? 2.6, dir: o.dir ?? [7, 10, 8], sun: o.sun, sunCol: o.sunCol, target: o.target ?? V(0, 1, 0), sr: o.sr ?? 8, sunSprite: o.sunSprite }); }
const DUSK8 = { top: '#2b2a6b', mid: '#e3735a', bot: '#ffc27a', fog: 0xf2a070, sun: 0xffb070, dir: [-8, 4, -12], sunCol: '#ffcf8a', si: 2.0 };
function blast(s, pos, size = 3, col = 0x8a8478) { if (!DUSTTEX) dust(s, 0); const fl = sparkle(s, 0xffa040, size); fl.position.copy(pos); const ps = []; for (let i = 0; i < 7; i++) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: DUSTTEX, color: col, transparent: true, depthWrite: false, opacity: 0.8 })); s.add(p); ps.push(p); }
  return t => { const on = t >= 0; fl.visible = on && t < 0.3; fl.scale.setScalar(size * (1 + Math.max(0, t) * 8)); fl.material.opacity = 1 - Math.max(0, t) * 3.3;
    ps.forEach((p, i) => { p.visible = on && t < 3; const a = i / 7 * 6.28; const k = Math.min(1, Math.max(0, t) * 1.5); p.position.set(pos.x + Math.cos(a) * size * 0.45 * k, pos.y + size * 0.15 + k * size * 0.5 + (i % 2) * size * 0.2, pos.z + Math.sin(a) * size * 0.3 * k); p.scale.setScalar(size * (0.35 + k * 0.9)); p.material.opacity = 0.85 * Math.max(0, 1 - t / 3); }); }; }
function funnelSmoke(s, ship, n = 10) { if (!DUSTTEX) dust(s, 0); const ps = []; ship.userData.funnels.forEach((f, j) => { for (let i = 0; i < n; i++) { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: DUSTTEX, color: 0x3a3a3e, transparent: true, depthWrite: false, opacity: 0.6 })); p.userData = { f, ph: i / n + j * 0.37 }; s.add(p); ps.push(p); } });
  const w = new THREE.Vector3(); return T => ps.forEach(p => { const k = (T * 0.35 + p.userData.ph) % 1; w.copy(p.userData.f); ship.localToWorld(w); p.position.set(w.x + k * 6, w.y + k * 4, w.z + k * 2); p.scale.setScalar(1.2 + k * 4); p.material.opacity = 0.6 * (1 - k); }); }
function mapOverlay(g, W, H, k, prog = 1, mines = 0) { if (k <= 0) return; const x0 = W * 0.06, y0 = H * 0.1, w = W * 0.88, h = H * 0.48; g.save(); g.globalAlpha = clamp(k * 3); const e = backOut(clamp(k * 2)); g.translate(W / 2, y0 + h / 2); g.scale(e, e); g.translate(-W / 2, -(y0 + h / 2));
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#3a7ab8'; g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.fill(); g.shadowColor = 'transparent'; g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.clip();
  const P = (a, b) => [x0 + a * w, y0 + b * h]; const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,60,30,0.5)'; g.lineWidth = 3; g.stroke(); };
  poly([[0, 0], [1, 0], [1, 0.12], [0.62, 0.22], [0.44, 0.4], [0.33, 0.58], [0.24, 0.74], [0.14, 0.86], [0, 0.92]], '#e8d8a8');
  poly([[1, 0.3], [0.7, 0.36], [0.5, 0.52], [0.4, 0.68], [0.33, 0.84], [0.28, 1], [1, 1]], '#d9c690');
  g.restore(); const lab = (t, a, b, sz, col = '#3a2a1a', rot = 0) => { const [x, y] = P(a, b); g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${W * sz}px "Inter Display"`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(t, 0, 0); g.restore(); };
  lab('GALLIPOLI', 0.2, 0.62, 0.04, '#3a2a1a', -0.9); lab('DARDANELLEN', 0.5, 0.42, 0.034, '#fff', -0.85); lab('ÄGÄIS', 0.12, 0.97, 0.03, '#fff'); lab('ISTANBUL', 0.8, 0.07, 0.045);
  const [ix, iy] = P(0.93, 0.13); g.fillStyle = '#d62828'; g.beginPath(); g.arc(ix, iy, W * 0.02, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke();
  const path = [[0.1, 1.02], [0.26, 0.8], [0.36, 0.64], [0.47, 0.47], [0.62, 0.3], [0.8, 0.2], [0.92, 0.14]]; const n = path.length - 1; const pp = clamp(prog) * n;
  g.strokeStyle = '#ff453a'; g.lineWidth = W * 0.012; g.setLineDash([W * 0.025, W * 0.018]); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= Math.floor(pp); i++) { const [x, y] = P(...path[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  const fi = Math.floor(pp), fr = pp - fi; let hx, hy; if (fi < n) { const [ax, ay] = P(...path[fi]), [bx, by] = P(...path[fi + 1]); hx = ax + (bx - ax) * fr; hy = ay + (by - ay) * fr; g.lineTo(hx, hy); } else [hx, hy] = P(...path[n]); g.stroke(); g.setLineDash([]);
  if (prog > 0) { g.fillStyle = '#ff453a'; g.beginPath(); g.arc(hx, hy, W * 0.018, 0, 7); g.fill(); }
  for (let i = 0; i < mines; i++) { const [mx, my] = P(0.42 + i * 0.035, 0.5 - i * 0.012); g.fillStyle = '#111'; g.beginPath(); g.arc(mx, my, W * 0.01, 0, 7); g.fill(); }
  g.restore(); }
function quote(g, W, H, k1, k2) { const L2 = [['ICH BEFEHLE EUCH', '#fff', k1], ['NICHT ANZUGREIFEN.', '#fff', k1 - 0.15], ['ICH BEFEHLE EUCH', '#fff', k2], ['ZU STERBEN.', '#FF453A', k2 - 0.15]];
  L2.forEach(([t, c, k], i) => { if (k <= 0) return; const e = clamp(k * 3); g.save(); g.globalAlpha = e; g.translate(W / 2, H * (0.12 + i * 0.065 + (i > 1 ? 0.03 : 0))); const sc = 1.3 - 0.3 * (1 - Math.pow(1 - e, 3)); g.scale(sc, sc); g.font = `900 ${W * (i === 3 ? 0.085 : 0.065)}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = W * 0.014; g.strokeStyle = '#000'; g.strokeText(t, 0, 0); g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); }); }
function shard(s) { const m = L.mesh(new THREE.DodecahedronGeometry(0.06, 0), L.mat(0x2a2a2c, { m: 0.8, r: 0.5 }), 0, -50, 0, s); m.scale.set(1.3, 0.7, 0.6); const tr = L.mesh(L.cyl(0.012, 0.03, 1, 6), L.mat(0xffe0a0, { e: 0xffb040, ei: 2, t: 0.6 }), 0, -50, 0, s); tr.castShadow = false;
  return (a, b, k) => { const on = k > 0 && k < 1; m.visible = tr.visible = on; if (!on) return; m.position.copy(a).lerp(b, k); m.rotation.set(k * 20, k * 13, 0); const back = a.clone().lerp(b, Math.max(0, k - 0.25)); tr.position.copy(back).add(m.position).multiplyScalar(0.5); tr.scale.y = back.distanceTo(m.position); tr.lookAt(m.position); tr.rotateX(Math.PI / 2); }; }
function tentHQ(s) { const pl = tentInside(s, { col: 0xc8b890, lx: -1.8, lz: -1.2 }); const tb = new THREE.Group(); s.add(tb); L.mesh(L.box(2.0, 0.07, 1.2), L.mat(0x7a5232, { r: 0.6 }), 0, 0.8, 0, tb); for (const [x, z] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) L.mesh(L.box(0.07, 0.8, 0.07), L.mat(0x4a3018), x, 0.4, z, tb);
  const mp = L.mesh(new THREE.PlaneGeometry(1.7, 1.0), new THREE.MeshStandardMaterial({ map: L.canvasTex(512, 300, (q, w, h) => { const W2 = w, H2 = h; q.save(); q.scale(1, 1); const fake = { save() { }, restore() { } }; q.fillStyle = '#3a7ab8'; q.fillRect(0, 0, w, h); q.fillStyle = '#e8d8a8'; q.beginPath(); q.moveTo(0, 0); q.lineTo(w, 0); q.lineTo(w, h * 0.15); q.lineTo(w * 0.6, h * 0.25); q.lineTo(w * 0.42, h * 0.45); q.lineTo(w * 0.3, h * 0.7); q.lineTo(w * 0.15, h * 0.9); q.lineTo(0, h); q.fill(); q.fillStyle = '#d9c690'; q.beginPath(); q.moveTo(w, h * 0.35); q.lineTo(w * 0.62, h * 0.45); q.lineTo(w * 0.45, h * 0.7); q.lineTo(w * 0.35, h); q.lineTo(w, h); q.fill(); q.strokeStyle = '#d62828'; q.lineWidth = 6; for (let i = 0; i < 4; i++) { q.beginPath(); q.moveTo(w * (0.05 + i * 0.05), h * (0.98 - i * 0.03)); q.lineTo(w * (0.15 + i * 0.05), h * (0.78 - i * 0.04)); q.stroke(); } q.restore(); }), roughness: 0.8 }), 0, 0.84, 0, tb); mp.rotation.x = -Math.PI / 2; mp.castShadow = false;
  const lp = lantern(); lp.position.set(0.8, 0.84, -0.4); s.add(lp); return tb; }


// ================= VIDEO 09 – Beethovens Neunte (Wien 1824) =================
const LVB_Y = { skin: 0xf0c09a, shirt: 0x2a3a5a, sleeve: 0x2a3a5a, pants: 0x2a2a30, hair: 0x2a1c14, mustache: false, suit: true, tie: 0xb3202a, armSkin: false, shoes: 0x111111 };
const LVB_O = { ...LVB_Y, hair: 0x8a8480, shirt: 0x1f2a3e, sleeve: 0x1f2a3e };
const COATS = [0x2a3a5a, 0x4a2a2a, 0x2a4a3a, 0x3a3a3a, 0x5a4a32, 0x3a2a4a, 0x6a5a40];
const GENT = i => ({ skin: [0xf3c7a8, 0xe9b48c, 0xf6c9a5, 0xf0c09a, 0xe2a77f][i % 5], shirt: COATS[i % 7], sleeve: COATS[i % 7], pants: [0x2a2a30, 0xd8cfb8, 0x3a3428][i % 3], hair: [0x2a1a10, 0x6a4a2a, 0xb08a50, 0x888888, 0x111111][i % 5], mustache: i % 3 === 1, suit: true, tie: 0xf4f2ee, armSkin: false, shoes: 0x111111 });
const DRESSES = [0xc0392b, 0x2a6fb0, 0xd98a2a, 0x6a2a6a, 0x2e7d6b, 0xe8c0c8, 0xf2efe6];
const DAME = i => ({ skin: [0xf6cdb0, 0xe8b08a, 0xf3c7a8][i % 3], shirt: DRESSES[i % 7], sleeve: DRESSES[i % 7], pants: DRESSES[i % 7], dress: DRESSES[i % 7], hair: [0x2a1a10, 0xc9952b, 0x6a2e1e, 0x3a2418][i % 4], female: true, mustache: false, armSkin: false, shoes: 0x2a1a10 });
const UNGER = { skin: 0xf6d2b8, shirt: 0xf4efe4, sleeve: 0xf4efe4, pants: 0xf4efe4, dress: 0xf4efe4, hair: 0x3a2418, female: true, mustache: false, armSkin: false, shoes: 0x6a4a3a };
function wildHair(c, col, seed = 3, n = 34) { const m = L.mat(col, { r: 0.85 }); const r = L.mulberry(seed); const g = new THREE.Group(); c.head.add(g); const up = V(0, 1, 0);
  for (let i = 0; i < n; i++) { let d; do { d = V(r() * 2 - 1, r() * 1.3 - 0.35, r() * 2 - 1.1); } while (d.length() < 0.3 || (d.normalize().z > 0.35 && d.y < 0.62)); const len = 0.12 + r() * 0.16; const p = L.mesh(L.cap(0.055 + r() * 0.02, len), m, d.x * 0.33, d.y * 0.33 + 0.04, d.z * 0.33 - 0.02, g); p.quaternion.setFromUnitVectors(up, d.clone().add(V((r() - 0.5) * 0.5, 0.2, (r() - 0.5) * 0.4)).normalize()); }
  for (const sx of [-1, 1]) { const sb = L.mesh(L.cap(0.05, 0.16), m, sx * 0.32, -0.08, 0.02, g); sb.rotation.z = sx * 0.15; } return g; }
function lvb(s, x, y, z, ry = 0, old = true) { const c = guy(s, old ? LVB_O : LVB_Y, x, y, z, ry); c.hair2 = wildHair(c, old ? 0x8a8480 : 0x2a1c14, 7); for (const sx of [-1, 1]) { const tl = L.mesh(L.box(0.1, 0.5, 0.06), c.P.shirt, sx * 0.14, 0.62, -0.17, c.g); tl.rotation.x = 0.12; } return c; }
function gent(s, i, x, y, z, ry = 0, hat = false) { const c = guy(s, GENT(i), x, y, z, ry); if (hat) c.hat = topHat(c.head, [0x1a1a1a, 0x3a2a1a, 0x2a2a3a][i % 3]); return c; }
function dame(s, i, x, y, z, ry = 0) { return guy(s, DAME(i), x, y, z, ry); }
function topHat(par, col = 0x1a1a1a) { const h = new THREE.Group(); h.position.set(0, 0.27, 0); par.add(h); const m = L.mat(col, { r: 0.55, fab: true }); L.mesh(L.cyl(0.44, 0.44, 0.03, 28), m, 0, 0, 0, h); L.mesh(L.cyl(0.29, 0.27, 0.46, 28), m, 0, 0.24, 0, h); L.mesh(L.cyl(0.28, 0.28, 0.06, 28), L.mat(0x7a1d22, { fab: true }), 0, 0.05, 0, h); return h; }
function freeHat(s, col = 0x1a1a1a) { const g = new THREE.Group(); s.add(g); const m = L.mat(col, { r: 0.55, fab: true }); L.mesh(L.cyl(0.4, 0.4, 0.03, 20), m, 0, 0, 0, g); L.mesh(L.cyl(0.27, 0.25, 0.42, 20), m, 0, 0.22, 0, g); return g; }
function hanky(c, side = 1) { const p = L.mesh(new THREE.PlaneGeometry(0.28, 0.28, 6, 6), L.mat(0xffffff, { ds: true, r: 0.8, fab: true }), 0, -0.22, 0.05, c.arms[side].hand); p.castShadow = false; const base = p.geometry.attributes.position.array.slice(); return T => { const a = p.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const y = base[i * 3 + 1]; a.setZ(i, Math.sin(base[i * 3] * 9 + T * 14) * 0.04 * (0.14 - y) * 6); } a.needsUpdate = true; }; }
function cheerArm(c, t, i = 0, both = false) { const w = Math.sin(t * 9 + i * 1.7); c.arms[1].sh.rotation.set(-0.2, 0, 2.5 + w * 0.3); c.arms[1].el.rotation.set(0, 0, 0.3 + w * 0.3); if (both) { c.arms[0].sh.rotation.set(-0.2, 0, -2.5 - w * 0.3); c.arms[0].el.rotation.set(0, 0, -0.3 - w * 0.3); } else { c.arms[0].sh.rotation.set(-0.3, 0, -0.3); } c.g.position.y = (c.y0 ?? 0) + Math.max(0, Math.sin(t * 9 + i * 2.3)) * 0.06; }
function clapArms(c, t, i = 0) { const k = Math.abs(Math.sin(t * 11 + i)); c.arms[0].sh.rotation.set(-1.15, 0.55 * (1 - k * 0.5), -0.1); c.arms[1].sh.rotation.set(-1.15, -0.55 * (1 - k * 0.5), 0.1); c.arms[0].el.rotation.set(-0.9, 0, 0); c.arms[1].el.rotation.set(-0.9, 0, 0); }
function conduct(c, t, k = 1, wild = 1) { const a = Math.sin(t * 6.5), b = Math.cos(t * 6.5); c.arms[1].sh.rotation.set(-1.4 - a * 0.6 * k * wild, 0, 0.5 + b * 0.5 * k * wild); c.arms[1].el.rotation.set(-0.3 - Math.max(0, a) * 0.5 * k, 0, 0); c.arms[0].sh.rotation.set(-1.4 - b * 0.5 * k * wild, 0, -0.5 - a * 0.4 * k * wild); c.arms[0].el.rotation.set(-0.3, 0, 0); c.head.rotation.x = -0.08 + a * 0.06 * k * wild; c.body.rotation.x = -0.04 * k; }
function baton(c) { const b = L.mesh(L.cyl(0.008, 0.012, 0.45, 8), L.mat(0xf4f1ea, { r: 0.4 }), 0, -0.25, 0.15, c.arms[1].hand); b.rotation.x = 1.2; return b; }
// --- notes
let NOTETEX = null;
function noteTex() { if (NOTETEX) return NOTETEX; NOTETEX = [0, 1].map(k => L.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round';
    const head = (x, y) => { g.save(); g.translate(x, y); g.rotate(-0.4); g.beginPath(); g.ellipse(0, 0, 17, 12, 0, 0, 7); g.fill(); g.restore(); };
    if (k === 0) { head(46, 98); g.beginPath(); g.moveTo(60, 94); g.lineTo(60, 18); g.stroke(); g.beginPath(); g.moveTo(60, 18); g.quadraticCurveTo(98, 34, 86, 72); g.stroke(); }
    else { head(30, 100); head(92, 88); g.beginPath(); g.moveTo(44, 96); g.lineTo(44, 24); g.stroke(); g.beginPath(); g.moveTo(106, 84); g.lineTo(106, 12); g.stroke(); g.lineWidth = 16; g.beginPath(); g.moveTo(44, 26); g.lineTo(106, 14); g.stroke(); } })); return NOTETEX; }
function notes(s, n, c, area = [2, 2, 1], o = {}) { const T2 = noteTex(); const ps = []; const r = L.mulberry(o.seed ?? 5); for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T2[i % 2], color: o.col ?? 0xffd36a, transparent: true, depthWrite: false, fog: false })); sp.userData = { x: (r() - 0.5) * area[0], z: (r() - 0.5) * area[2], ph: r(), sp: 0.5 + r() * 0.5, w: r() * 6 }; s.add(sp); ps.push(sp); }
  return (T, k = 1, mode = 'rise') => ps.forEach(p => { const d = p.userData; const q = (T * d.sp * (o.speed ?? 0.35) + d.ph) % 1; let x = c.x + d.x + Math.sin(T * 1.5 + d.w) * 0.2, y, z = c.z + d.z;
    if (mode === 'swirl') { const a = T * 1.2 * d.sp + d.ph * 6.28; x = c.x + Math.cos(a) * area[0] * 0.5; z = c.z + Math.sin(a) * area[2] * 0.5; y = c.y + (d.x / area[0]) * area[1] + Math.sin(T * 2 + d.w) * 0.1; p.material.opacity = k; }
    else if (mode === 'fall') { y = c.y + area[1] * (1 - q) * 0.6; p.material.opacity = k * (1 - q) * 0.9; }
    else { y = c.y + q * area[1]; p.material.opacity = k * Math.sin(q * Math.PI); }
    p.position.set(x, y, z); const sc = (o.size ?? 0.3) * (mode === 'fall' ? 1 - q * 0.6 : 1); p.scale.setScalar(sc); p.material.rotation = Math.sin(T * 2 + d.w) * 0.3; p.visible = k > 0.01; }); }
// --- grand piano (keyboard faces +z, body extends to -z)
function grandPiano() { const g = new THREE.Group(); const blk = L.mat(0x0e0e10, { r: 0.12, phys: true, cc: 1, env: 1.3 });
  const sh = new THREE.Shape(); sh.moveTo(-0.75, 0); sh.lineTo(0.75, 0); sh.lineTo(0.75, 0.45); sh.bezierCurveTo(0.75, 0.9, 0.05, 0.95, 0.0, 1.5); sh.bezierCurveTo(-0.05, 1.85, -0.2, 2.0, -0.45, 2.0); sh.lineTo(-0.75, 2.0); sh.lineTo(-0.75, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }); geo.rotateX(-Math.PI / 2); L.mesh(geo, blk, 0, 0.62, 0, g);
  const inner = new THREE.ShapeGeometry(sh); inner.rotateX(-Math.PI / 2); inner.scale(0.94, 1, 0.97); L.mesh(inner, L.mat(0xc8a060, { m: 0.7, r: 0.35 }), 0, 0.9, -0.03, g).castShadow = false;
  for (let i = 0; i < 12; i++) L.mesh(L.box(0.006, 0.006, 1.6 - i * 0.07), L.mat(0xd8d8d8, { m: 1, r: 0.2 }), -0.62 + i * 0.1, 0.915, -0.85 - i * 0.02, g);
  const lidG = new THREE.Group(); lidG.position.set(-0.76, 0.94, 0); g.add(lidG); const lg = new THREE.ShapeGeometry(sh); lg.rotateX(-Math.PI / 2); lg.translate(0.75, 0, 0); const lid = L.mesh(lg, L.mat(0x0e0e10, { r: 0.12, phys: true, cc: 1, env: 1.3, ds: true }), 0, 0, 0, lidG); lidG.rotation.z = 0.55;
  const prop = L.mesh(L.cyl(0.012, 0.012, 0.75, 8), blk, 0.55, 1.2, -0.95, g); prop.rotation.z = 0.35;
  for (const [x, z] of [[-0.6, -0.15], [0.6, -0.15], [-0.5, -1.8]]) { L.mesh(L.cyl(0.06, 0.045, 0.62, 12), blk, x, 0.31, z, g); L.mesh(L.sph(0.05, 10), L.mat(0xd9b44a, { m: 0.9, r: 0.25 }), x, 0.03, z, g); }
  L.mesh(L.box(1.56, 0.06, 0.24), blk, 0, 0.66, 0.11, g); for (const sx of [-1, 1]) L.mesh(L.box(0.05, 0.14, 0.24), blk, sx * 0.79, 0.73, 0.11, g); L.mesh(L.box(1.5, 0.16, 0.03), blk, 0, 0.84, 0.0, g);
  const keys = []; const wm = L.mat(0xf6f2e8, { r: 0.25, phys: true, cc: 0.6 }), bm = L.mat(0x111111, { r: 0.2, phys: true, cc: 0.8 }); const nW = 30, kw = 1.5 / nW;
  for (let i = 0; i < nW; i++) { const kg = new THREE.Group(); kg.position.set(-0.75 + kw * (i + 0.5), 0.71, 0.02); g.add(kg); L.mesh(L.box(kw * 0.92, 0.03, 0.2), wm, 0, 0, 0.1, kg).castShadow = false; keys.push(kg);
    if ([0, 1, 3, 4, 5].includes(i % 7) && i < nW - 1) { const bg = new THREE.Group(); bg.position.set(-0.75 + kw * (i + 1), 0.735, 0.02); g.add(bg); L.mesh(L.box(kw * 0.55, 0.035, 0.12), bm, 0, 0, 0.06, bg).castShadow = false; keys.push(bg); } }
  L.mesh(L.box(0.5, 0.3, 0.02), L.mat(0xf2ead8, { r: 0.8 }), 0, 1.03, -0.03, g).rotation.x = -0.25;
  const bench = new THREE.Group(); bench.position.set(0, 0, 0.7); g.add(bench); L.mesh(L.box(0.8, 0.08, 0.36), L.mat(0x6a1d22, { fab: true }), 0, 0.5, 0, bench); for (const [x, z] of [[-0.35, -0.14], [0.35, -0.14], [-0.35, 0.14], [0.35, 0.14]]) L.mesh(L.box(0.05, 0.46, 0.05), blk, x, 0.23, z, bench);
  g.userData = { keys, lid: lidG, bench }; return g; }
function playKeys(keys, T, k = 1, seed = 1) { keys.forEach((kg, i) => { const v = Math.sin(T * 7 + i * 2.1 + seed) * Math.sin(T * 3.3 + i * 0.7); kg.rotation.x = v > 0.55 ? 0.06 * k : 0; }); }
function pianist(c, T, k = 1) { c.pose('sit'); const a = Math.sin(T * 8), b = Math.cos(T * 7); c.arms[0].sh.rotation.set(-1.0 + a * 0.05 * k, 0.25 + b * 0.12 * k, -0.15); c.arms[1].sh.rotation.set(-1.0 + b * 0.05 * k, -0.25 + a * 0.12 * k, 0.15); c.arms[0].el.rotation.set(-0.55, 0, 0); c.arms[1].el.rotation.set(-0.55, 0, 0); c.body.rotation.y = Math.sin(T * 1.2) * 0.08 * k; c.head.rotation.x = 0.1 + Math.sin(T * 2.4) * 0.05 * k; }
// --- rooms
let WINTEX = null;
function viennaWin(night = false) { return L.canvasTex(256, 320, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#0a1030' : '#6aa8e8'); gr.addColorStop(1, night ? '#2a3a6a' : '#f4e6c8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = night ? '#121628' : '#b9a68a'; for (let i = 0; i < 9; i++) { const bh = 70 + (i * 37) % 60; g.fillRect(i * 30 - 5, h - bh, 32, bh); g.beginPath(); g.moveTo(i * 30 - 5, h - bh); g.lineTo(i * 30 + 11, h - bh - 20); g.lineTo(i * 30 + 27, h - bh); g.fill(); }
  g.fillStyle = night ? '#1a1e34' : '#8a7a62'; g.fillRect(w * 0.6, h * 0.25, 22, h); g.beginPath(); g.moveTo(w * 0.6 - 4, h * 0.26); g.lineTo(w * 0.6 + 11, h * 0.04); g.lineTo(w * 0.6 + 26, h * 0.26); g.fill();
  if (night) { g.fillStyle = '#ffd27a'; for (let i = 0; i < 14; i++) g.fillRect((i * 53) % w, h - 30 - (i * 29) % 60, 5, 7); g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 71) % w, (i * 37) % (h * 0.5), 2, 2); }
  g.strokeStyle = '#f2ead8'; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.lineWidth = 8; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h * 0.45); g.lineTo(w, h * 0.45); g.stroke(); }); }
function candle(s, x, y, z, light = true) { const g = new THREE.Group(); g.position.set(x, y, z); s.add(g); L.mesh(L.cyl(0.07, 0.08, 0.03, 16), L.mat(0xd9b44a, { m: 0.9, r: 0.25 }), 0, 0.015, 0, g); L.mesh(L.cyl(0.03, 0.03, 0.2, 12), L.mat(0xf6f0dc, { r: 0.6 }), 0, 0.12, 0, g); const f = sparkle(g, 0xffc060, 0.16); f.position.set(0, 0.25, 0); const fl = L.mesh(L.sph(0.018, 10), L.mat(0xffe0a0, { e: 0xffb040, ei: 3 }), 0, 0.245, 0, g); fl.scale.y = 1.8; fl.castShadow = false;
  let pl = null; if (light) { pl = new THREE.PointLight(0xffb060, 6, 6, 1.6); pl.position.set(0, 0.35, 0); g.add(pl); } L.tick((t, T) => { const k = 1 + Math.sin(T * 17) * 0.06 + Math.sin(T * 7.3) * 0.05; f.scale.setScalar(0.16 * k); if (pl) pl.intensity = 6 * k; }); return g; }
function quill(c) { const q = new THREE.Group(); c.arms[1].hand.add(q); q.position.set(0, -0.1, 0.06); const f = L.mesh(new THREE.ConeGeometry(0.035, 0.32, 8), L.mat(0xf4f1ea, { r: 0.8, fab: true }), 0, 0.12, 0, q); f.scale.z = 0.25; L.mesh(L.cyl(0.004, 0.006, 0.12, 6), L.mat(0x2a2a2a), 0, -0.05, 0, q); q.rotation.set(0.6, 0, -0.3); return q; }
function sheetTex(seed = 1, ink = 1) { return L.canvasTex(256, 340, (g, w, h) => { g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, w, h); const r = L.mulberry(seed); g.strokeStyle = '#3a3028'; g.lineWidth = 1.4; for (let s = 0; s < 6; s++) { const y0 = 28 + s * 52; for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(14, y0 + l * 6); g.lineTo(w - 14, y0 + l * 6); g.stroke(); } if (s / 6 < ink) { g.fillStyle = '#1a1410'; for (let n = 0; n < 14; n++) { const x = 24 + n * 16 + r() * 4, y = y0 + Math.floor(r() * 9) * 3; g.beginPath(); g.ellipse(x, y, 4, 3, -0.4, 0, 7); g.fill(); g.fillRect(x + 3, y - 18, 1.5, 18); } } } }); }
function roomLVB(s, o = {}) { const night = !!o.night; s.background = new THREE.Color(0x120c08); if (ENV) s.environment = ENV;
  const wall = L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9b48c'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,90,50,0.18)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 12, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(90,70,40,${0.05 + (i % 5) * 0.02})`; g.beginPath(); g.arc((i * 97) % w, (i * 61) % h, 10 + i % 14, 0, 7); g.fill(); } }); wall.wrapS = wall.wrapT = THREE.RepeatWrapping; wall.repeat.set(4, 2);
  const room = L.mesh(L.box(10, 4.6, 9), new THREE.MeshStandardMaterial({ map: wall, roughness: 0.95, side: THREE.BackSide, envMapIntensity: 0.25, color: night ? 0x9a8a78 : 0xffffff }), 0, 2.3, 0, s); room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(10, 9), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.55, color: 0xc8a888, envMapIntensity: 0.5 }), 0, 0.01, 0, s); fl.rotation.x = -Math.PI / 2;
  L.mesh(L.box(10, 0.25, 0.08), L.mat(0x5a3a22, { r: 0.6 }), 0, 0.12, -4.46, s);
  const win = L.mesh(new THREE.PlaneGeometry(1.6, 2.1), new THREE.MeshBasicMaterial({ map: viennaWin(night) }), o.winX ?? 1.8, 2.3, -4.44, s); win.castShadow = false; L.mesh(L.box(1.9, 0.12, 0.25), L.mat(0xf2ead8), o.winX ?? 1.8, 1.2, -4.38, s);
  const pf = L.mesh(L.box(1.0, 1.2, 0.05), L.mat(0xd9b44a, { m: 0.8, r: 0.3 }), -2.6, 2.6, -4.43, s); L.mesh(new THREE.PlaneGeometry(0.85, 1.05), new THREE.MeshStandardMaterial({ map: L.canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8a070'; g.beginPath(); g.ellipse(w / 2, h * 0.42, 26, 32, 0, 0, 7); g.fill(); g.fillStyle = '#2a3a5a'; g.fillRect(w * 0.2, h * 0.7, w * 0.6, h * 0.3); }), roughness: 0.8 }), -2.6, 2.6, -4.4, s);
  L.reseed(o.seed ?? 4); for (let i = 0; i < (o.mess ?? 10); i++) { const p = L.mesh(new THREE.PlaneGeometry(0.32, 0.42), new THREE.MeshStandardMaterial({ map: sheetTex(i + 1), roughness: 0.9, side: THREE.DoubleSide }), -3 + R_() * 6, 0.02 + i * 0.001, -1 + R_() * 4, s); p.rotation.set(-Math.PI / 2, 0, R_() * 6); p.castShadow = false; }
  const lt = lights(s, { sky: night ? 0x8090c0 : 0xffe8c8, ground: 0x4a3020, hi: night ? 0.35 : 0.95, si: night ? 0.5 : 1.8, dir: [3, 6, 5], sun: night ? 0x8aa0ff : 0xfff0d8, sunSprite: false, sr: 5, target: V(0, 1, 0) });
  return lt; }
function desk(s, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; s.add(g); const w = L.mat(0x6a4224, { r: 0.45, phys: true, cc: 0.3 }); L.mesh(L.box(1.6, 0.07, 0.8), w, 0, 0.78, 0, g); for (const [a, b] of [[-0.72, -0.33], [0.72, -0.33], [-0.72, 0.33], [0.72, 0.33]]) L.mesh(L.box(0.07, 0.78, 0.07), L.mat(0x3a2414), a, 0.39, b, g);
  for (let i = 0; i < 6; i++) { const p = L.mesh(new THREE.PlaneGeometry(0.34, 0.44), new THREE.MeshStandardMaterial({ map: sheetTex(30 + i), roughness: 0.9 }), -0.45 + (i % 3) * 0.08, 0.82 + i * 0.004, -0.1 + (i % 2) * 0.05, g); p.rotation.set(-Math.PI / 2, 0, (i - 3) * 0.12); p.castShadow = false; }
  L.mesh(L.cyl(0.05, 0.05, 0.07, 14), L.mat(0x1a1a2a, { r: 0.2, phys: true, cc: 1 }), 0.55, 0.85, -0.2, g); return g; }
function hoerrohr() { const g = new THREE.Group(); const m = L.mat(0xc8a04a, { m: 1, r: 0.25, env: 1.3 }); const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(new THREE.Vector2(0.015 + Math.pow(k, 2.6) * 0.13, k * 0.42)); } const b = L.mesh(new THREE.LatheGeometry(pts, 28), L.mat(0xc8a04a, { m: 1, r: 0.25, env: 1.3, ds: true }), 0, 0, 0, g); const tb = L.mesh(L.cyl(0.016, 0.016, 0.16, 10), m, 0, -0.07, 0, g); return g; }
let HEFTC = null;
function heft() { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 360; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group();
  const m = L.mesh(new THREE.PlaneGeometry(0.9, 0.63), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), 0, 0, 0, g); m.rotation.x = -Math.PI / 2; m.castShadow = false; L.mesh(L.box(0.92, 0.02, 0.65), L.mat(0x5a3a22, { r: 0.7 }), 0, -0.012, 0, g);
  const lines = [['Wie geht es Ihnen,', 'Herr Beethoven?'], ['Die Proben beginnen', 'morgen!']];
  const draw = (k) => { const x = cv.getContext('2d'); x.fillStyle = '#f2e8cc'; x.fillRect(0, 0, 512, 360); x.fillStyle = '#d8c8a0'; x.fillRect(254, 0, 4, 360); x.strokeStyle = 'rgba(90,110,160,0.35)'; x.lineWidth = 2; for (let y = 60; y < 360; y += 40) { x.beginPath(); x.moveTo(16, y); x.lineTo(240, y); x.moveTo(272, y); x.lineTo(496, y); x.stroke(); }
    x.font = 'italic 700 30px "Liberation Serif", serif'; x.fillStyle = '#1e2a4a'; let shown = k * 4; lines.forEach((L2, p) => L2.forEach((ln, j) => { const idx = p * 2 + j; const f = clamp(shown - idx); if (f <= 0) return; const n = Math.ceil(ln.length * f); x.fillText(ln.slice(0, n), (p ? 272 : 16), 180 + j * 40 + (p ? 60 : 0)); }));
    x.fillStyle = 'rgba(60,40,20,0.5)'; x.font = '600 18px "Liberation Serif", serif'; x.fillText('1823', 440, 340); tex.needsUpdate = true; };
  draw(0); g.userData.draw = draw; return g; }
function theatreRoom(s, o = {}) { s.background = new THREE.Color(0x120808); if (ENV) s.environment = ENV;
  const red = L.mat(0x6e1a20, { r: 0.9, fab: true }), cream = L.mat(0xefe2c6, { r: 0.5 }), gm = L.mat(0xd9b44a, { m: 0.9, r: 0.3, env: 1.2 });
  const room = L.mesh(L.box(20, 11, 26), L.mat(0x5a161a, { r: 0.9, fab: true }), 0, 5.5, 0.5, s); room.material = room.material.clone(); room.material.side = THREE.BackSide; room.castShadow = false;
  const fl = L.mesh(new THREE.PlaneGeometry(20, 26), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.5, envMapIntensity: 0.5, color: 0xb08868 }), 0, 0.01, 0.5, s); fl.rotation.x = -Math.PI / 2;
  const st = L.mesh(L.box(16, 0.9, 8.4), L.mat(0x5a3a22, { r: 0.55 }), 0, 0.45, -7.2, s); L.mesh(new THREE.PlaneGeometry(16, 8.4), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.4, color: 0xd0a878 }), 0, 0.905, -7.2, s).rotation.x = -Math.PI / 2;
  L.mesh(L.box(16, 0.9, 0.1), gm, 0, 0.45, -2.98, s);
  for (const sx of [-1, 1]) { L.mesh(L.box(1.4, 11, 0.8), cream, sx * 8.6, 5.5, -3.2, s); L.mesh(L.box(0.25, 10, 0.85), gm, sx * 7.85, 5, -3.2, s); for (let i = 0; i < 5; i++) { const cu = L.mesh(L.cyl(0.32, 0.4, 7.6, 14), red, sx * (7.2 - i * 0.28), 4.7, -3.45 - i * 0.05, s); cu.scale.z = 0.5; } }
  L.mesh(L.box(18, 1.8, 0.8), cream, 0, 8.6, -3.2, s); L.mesh(L.box(15.6, 0.2, 0.85), gm, 0, 7.7, -3.2, s); for (let i = 0; i < 12; i++) { const v = L.mesh(L.sph(0.75, 16), red, -7 + i * 1.27, 7.35, -3.5, s); v.scale.set(1, 0.5, 0.3); }
  L.mesh(L.box(16, 11, 0.2), L.mat(0x3a2418, { r: 0.8 }), 0, 5.5, -11.3, s);
  for (const sx of [-1, 1]) for (const y of [3.0, 5.4]) { L.mesh(L.box(0.2, 0.9, 13), cream, sx * 8.0, y, 4.5, s); L.mesh(L.box(0.24, 0.12, 13), gm, sx * 7.98, y + 0.45, 4.5, s); L.mesh(L.box(2, 0.15, 13), cream, sx * 9, y - 0.45, 4.5, s); for (let i = 0; i < 6; i++) L.mesh(L.box(0.22, 0.12, 0.12), gm, sx * 7.97, y, -1.2 + i * 2.2, s); }
  for (const y of [3.0, 5.4]) { L.mesh(L.box(16, 0.9, 0.2), cream, 0, y, 12.0, s); L.mesh(L.box(16, 0.12, 0.24), gm, 0, y + 0.45, 11.98, s); }
  const balc = []; for (const sx of [-1, 1]) for (const y of [3.0, 5.4]) for (let i = 0; i < 11; i++) balc.push([sx * 8.6, y + 0.55, -1.2 + i * 1.15]); for (const y of [3.0, 5.4]) for (let i = 0; i < 13; i++) balc.push([-6 + i * 1.0, y + 0.55, 12.6]);
  const bh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 12, 8), L.mat(0xe9b48c, { r: 0.6 }), balc.length), bb = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22, 0.25, 4, 8), L.mat(0xffffff, { r: 0.8, fab: true }), balc.length); const d = new THREE.Object3D(); balc.forEach(([x, y, z], i) => { d.position.set(x, y + 0.42, z); d.updateMatrix(); bh.setMatrixAt(i, d.matrix); d.position.set(x, y, z); d.updateMatrix(); bb.setMatrixAt(i, d.matrix); bb.setColorAt(i, new THREE.Color(COATS[i % 7]).lerp(new THREE.Color(DRESSES[i % 7]), (i % 3) / 2)); }); s.add(bh, bb);
  for (const p of [[0, 8.3, 4], [0, 8.6, -6.5]]) { const ch = L.makeChandelier(); ch.position.set(...p); ch.scale.setScalar(p[2] > 0 ? 2.2 : 1.4); s.add(ch); const pl = new THREE.PointLight(0xffd8a0, p[2] > 0 ? 40 : 25, 18, 1.5); pl.position.set(p[0], p[1] - 0.8, p[2]); s.add(pl); }
  for (let i = 0; i < 14; i++) { const f = L.mesh(L.sph(0.05, 8), L.mat(0xffe0a0, { e: 0xffb040, ei: 2.5 }), -6.5 + i, 0.95, -3.1, s); f.castShadow = false; }
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const sc = L.makeSconce(); sc.position.set(sx * 9.9, 2, -1 + i * 4.5); sc.rotation.y = -sx * Math.PI / 2; s.add(sc); }
  const sp = new THREE.SpotLight(0xfff0d0, 140, 26, 0.55, 0.6); sp.position.set(0, 9, 3); sp.target.position.set(0, 1, -6); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); s.add(sp, sp.target);
  lights(s, { sky: 0xffe2c0, ground: 0x4a2a1a, hi: 0.8, si: 1.2, dir: [2, 9, 6], sun: 0xffe0b0, sunSprite: false, sr: 9, target: V(0, 1, -4) }); return {}; }
function audienceInst(s, o = {}) { const pts = []; const r = L.mulberry(o.seed ?? 11); for (let row = 0; row < (o.rows ?? 9); row++) for (let i = 0; i < (o.cols ?? 15); i++) { const x = -6.2 + i * 0.88 + (row % 2) * 0.3 + (r() - 0.5) * 0.15, z = (o.z0 ?? 1.2) + row * 1.15; if (o.skip && o.skip(x, z)) continue; pts.push({ x, z, ph: r() * 6.28, h: 0.92 + r() * 0.12, c: r() < 0.4 ? DRESSES[i % 7] : COATS[(i + row) % 7], hat: r() < 0.3 }); }
  const n = pts.length, bodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.24, 0.55, 4, 10), L.mat(0xffffff, { r: 0.85, fab: true }), n), heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 14, 10), L.mat(0xffffff, { r: 0.55 }), n), arms = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.06, 0.42, 3, 6), L.mat(0xffffff, { r: 0.85, fab: true }), n * 2), hk = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 0.24), L.mat(0xffffff, { ds: true, r: 0.8 }), n);
  const SK = [0xf3c7a8, 0xe9b48c, 0xf6c9a5, 0xf0c09a, 0xe2a77f]; pts.forEach((p, i) => { bodies.setColorAt(i, new THREE.Color(p.c)); heads.setColorAt(i, new THREE.Color(SK[i % 5])); arms.setColorAt(i * 2, new THREE.Color(p.c)); arms.setColorAt(i * 2 + 1, new THREE.Color(p.c)); }); bodies.castShadow = heads.castShadow = true; s.add(bodies, heads, arms, hk);
  const hats = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.16, 0.3, 12), L.mat(0x1a1a1a, { r: 0.6 }), n); s.add(hats);
  const d = new THREE.Object3D(); const set = (T, stand = 1, cheer = 0, hanky = 0) => { pts.forEach((p, i) => { const by = cheer * Math.max(0, Math.sin(T * 8 + p.ph)) * 0.12; const y0 = 0.62 * stand + 0.35 + by; d.rotation.set(0, 0, 0); d.scale.set(1, p.h * (0.75 + 0.25 * stand), 1); d.position.set(p.x, y0, p.z); d.updateMatrix(); bodies.setMatrixAt(i, d.matrix); d.scale.set(1, 1, 1); d.position.set(p.x, y0 + 0.55 * p.h, p.z); d.updateMatrix(); heads.setMatrixAt(i, d.matrix);
      d.position.set(p.x, y0 + 0.55 * p.h + 0.3, p.z); d.updateMatrix(); hats.setMatrixAt(i, p.hat && cheer < 0.5 ? d.matrix : new THREE.Matrix4().makeScale(0, 0, 0));
      for (const sx of [-1, 1]) { const up = cheer * (0.6 + 0.4 * Math.sin(T * 9 + p.ph + sx)); d.rotation.set(0, 0, sx * (0.15 + up * 2.6)); d.position.set(p.x + sx * (0.27 + up * 0.05), y0 + 0.25 + up * 0.35, p.z); d.updateMatrix(); arms.setMatrixAt(i * 2 + (sx > 0 ? 1 : 0), d.matrix); }
      const hv = hanky * (i % 3 === 0 ? 1 : 0); d.rotation.set(0, 0, Math.sin(T * 12 + p.ph) * 0.5); d.position.set(p.x + 0.45, y0 + 1.05 + Math.sin(T * 9 + p.ph) * 0.05, p.z); d.scale.setScalar(hv); d.updateMatrix(); hk.setMatrixAt(i, d.matrix); d.scale.setScalar(1); });
    bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = arms.instanceMatrix.needsUpdate = hk.instanceMatrix.needsUpdate = hats.instanceMatrix.needsUpdate = true; };
  set(0); return set; }
function violin() { const g = new THREE.Group(); const w = L.mat(0x8a3a14, { r: 0.3, phys: true, cc: 0.8 }); const b = L.mesh(L.sph(0.1, 16), w, 0, 0, 0, g); b.scale.set(1, 1.7, 0.35); L.mesh(L.box(0.03, 0.22, 0.02), L.mat(0x1a1a1a), 0, 0.25, 0.02, g); L.mesh(L.sph(0.025, 8), w, 0, 0.37, 0.02, g); return g; }
function bow() { const g = new THREE.Group(); L.mesh(L.cyl(0.005, 0.005, 0.6, 6), L.mat(0x3a2414), 0, 0.3, 0, g); L.mesh(L.box(0.004, 0.56, 0.004), L.mat(0xf4f1ea), 0.02, 0.3, 0, g); return g; }
function cello() { const g = new THREE.Group(); const w = L.mat(0x7a3410, { r: 0.3, phys: true, cc: 0.8 }); const b = L.mesh(L.sph(0.25, 18), w, 0, 0.45, 0, g); b.scale.set(1, 1.6, 0.4); L.mesh(L.box(0.05, 0.6, 0.04), L.mat(0x1a1a1a), 0, 1.1, 0.05, g); L.mesh(L.cyl(0.01, 0.01, 0.3, 6), L.mat(0x888888, { m: 1 }), 0, 0.05, 0, g); return g; }
function stand(s, x, y, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; s.add(g); const m = L.mat(0x222222, { m: 0.6, r: 0.4 }); L.mesh(L.cyl(0.012, 0.012, 1.0, 6), m, 0, 0.5, 0, g); const p = L.mesh(L.box(0.42, 0.3, 0.02), m, 0, 1.05, 0, g); p.rotation.x = -0.5; const sh = L.mesh(new THREE.PlaneGeometry(0.38, 0.27), new THREE.MeshStandardMaterial({ map: sheetTex(x * 10 + z | 0), roughness: 0.9 }), 0, 1.06, 0.02, g); sh.rotation.x = -0.5; return g; }
function musician(s, i, x, z, ry, kind = 'v') { const y = 0.9; const ch = L.makeChairWood(0x3a2a2a); ch.position.set(x, y, z); ch.rotation.y = ry; s.add(ch); const c = gent(s, i + 3, x, y - 0.2, z, ry); c.pose('sit'); c.y0 = y - 0.2; c.kind = kind;
  if (kind === 'v') { const v = violin(); c.g.add(v); v.position.set(-0.12, 1.3, 0.3); v.rotation.set(-1.2, 0, 0.9); const bw = bow(); c.arms[1].hand.add(bw); bw.rotation.set(0, 0, 1.3); c.inst = v; }
  else { const ce = cello(); ce.position.set(0, 0.1, 0.42); ce.rotation.x = -0.25; c.g.add(ce); const bw = bow(); c.arms[1].hand.add(bw); bw.rotation.set(0, 0, 1.5); c.inst = ce; }
  stand(s, x + Math.sin(ry) * 0.7, y, z + Math.cos(ry) * 0.7, ry + Math.PI); return c; }
function playInst(c, T, k = 1, i = 0) { c.pose('sit'); const b = Math.sin(T * 5 + i) * k; if (c.kind === 'v') { c.arms[0].sh.rotation.set(-1.4, 0.7, -0.4); c.arms[0].el.rotation.set(-1.2, 0, 0); c.arms[1].sh.rotation.set(-0.9 + b * 0.15, -0.35, 0.4 + b * 0.35); c.arms[1].el.rotation.set(-0.9 + b * 0.4, 0, 0); c.head.rotation.z = 0.25 * (k > 0.3 ? 1 : k); }
  else { c.arms[0].sh.rotation.set(-0.9, 0.2, -0.2); c.arms[0].el.rotation.set(-1.0, 0, 0); c.arms[1].sh.rotation.set(-0.6, -0.2, 0.3 + b * 0.25); c.arms[1].el.rotation.set(-0.5 + b * 0.3, 0, 0); c.head.rotation.z = 0; } }
function orchestra(s, o = {}) { const ms = []; let k = 0; for (let r = 0; r < 2; r++) { const n = r ? 7 : 5, R = r ? 3.7 : 2.3; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * (r ? 1.9 : 1.7); const x = Math.sin(a) * R, z = -3.6 - Math.cos(a) * R; if (o.skip && o.skip(x, z)) { k++; continue; } ms.push(musician(s, k, x, z, -a, (k % 4 === 3) ? 'c' : 'v')); k++; } } return ms; }
function choir(s, o = {}) { const cs = []; for (let r = 0; r < 2; r++) { const n = r ? 8 : 7; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.0 + (r ? 0 : 0); const y = 0.9 + 0.25 + r * 0.35, z = -9.4 - r * 0.9; const c = (i + r) % 2 ? dame(s, i + r * 3, x, y, z, 0) : gent(s, i + r * 5, x, y, z, 0); c.pose('holdR'); const p = L.mesh(new THREE.PlaneGeometry(0.22, 0.3), L.mat(0xf4ecd6, { ds: true }), 0, -0.1, 0.12, c.arms[1].hand); p.rotation.x = -0.9; cs.push(c); } }
  for (let r = 0; r < 2; r++) { const rs = L.mesh(L.box(9, 0.25 + r * 0.35, 0.9), L.mat(0x4a2e1a, { r: 0.6 }), 0, 0.9 + (0.25 + r * 0.35) / 2, -9.4 - r * 0.9, s); } return cs; }
function sing(c, T, i = 0, k = 1) { c.expr('grin', 0.4 + 0.6 * Math.abs(Math.sin(T * 5 + i)) * k); c.head.rotation.x = -0.12; c.arms[1].sh.rotation.set(-1.1, 0, 0.1); c.arms[1].el.rotation.set(-0.6, 0, 0); }
function euFlagTex() { return L.canvasTex(300, 200, (q, w, h) => { q.fillStyle = '#003399'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffcc00'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const cx = w / 2 + Math.cos(a) * h * 0.33, cy = h / 2 + Math.sin(a) * h * 0.33; q.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? h * 0.018 : h * 0.045; const b = k / 10 * Math.PI * 2 - Math.PI / 2; q.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r); } q.fill(); } }); }
function flagT(s, tex, x, y, z, w = 1.5, pole = 3) { const g = new THREE.Group(); g.position.set(x, y, z); s.add(g); L.mesh(L.cyl(0.03, 0.035, pole, 8), L.mat(0xd8d8d8, { m: 0.7, r: 0.3 }), 0, pole / 2, 0, g); L.mesh(L.sph(0.06, 10), gold(), 0, pole + 0.03, 0, g);
  const geo = new THREE.PlaneGeometry(w, w * 0.66, 24, 6); geo.translate(w / 2, 0, 0); const base = geo.attributes.position.array.slice(); L.mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 }), 0, pole - w * 0.36, 0, g);
  L.tick((t, T) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = base[i * 3]; p.setZ(i, Math.sin(x0 * 3 - T * 5) * 0.08 * x0 / w * 1.5); } p.needsUpdate = true; geo.computeVertexNormals(); }); return g; }
function cobbleTex() { return L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#6a6258'; g.fillRect(0, 0, w, h); const r = L.mulberry(8); for (let y = 0; y < h; y += 20) for (let x = (y / 20 % 2) * 12; x < w; x += 24) { const v = 120 + r() * 50 | 0; g.fillStyle = `rgb(${v},${v - 8},${v - 18})`; g.beginPath(); g.roundRect(x + 1, y + 1, 21, 17, 6); g.fill(); } }); }
function viennaStreet(s, o = {}) { s.background = L.skyTex(o.top ?? '#3f86d6', o.mid ?? '#9cc8ef', o.bot ?? '#f3e6cf'); s.fog = new THREE.Fog(o.fog ?? 0xe9e2d4, 40, 260);
  const ct = cobbleTex(); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(10, 40); const gr = L.mesh(new THREE.PlaneGeometry(40, 160), new THREE.MeshStandardMaterial({ map: ct, roughness: 0.9, envMapIntensity: 0.3 }), 0, 0, -50, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  const tints = [0xf6e7c4, 0xe9d4b0, 0xf2d6c2, 0xdcd8c8, 0xf4e2a8, 0xe8cfc0]; for (const sx of [-1, 1]) for (let i = 0; i < (o.n ?? 9); i++) { const b = L.makeParisBuilding(9, 13 + (i % 3) * 2, 8, tints[(i + (sx > 0 ? 3 : 0)) % 6]); b.position.set(sx * 9.5, 0, 6 - i * 10); b.rotation.y = -sx * Math.PI / 2; s.add(b); }
  const sd = new THREE.Group(); sd.position.set(0, 0, -110); s.add(sd); const stn = L.mat(0xcbb894, { r: 0.9 }); L.mesh(L.box(14, 18, 12), stn, 0, 9, 0, sd); L.mesh(L.box(5, 40, 5), stn, 4, 20, 4, sd); L.mesh(new THREE.ConeGeometry(3.6, 26, 4), stn, 4, 53, 4, sd).rotation.y = Math.PI / 4;
  const roofT = L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#2a3a2a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = (x + y) % 64 ? '#e8b830' : '#2a6a5a'; g.beginPath(); g.moveTo(x, y + 32); g.lineTo(x + 16, y); g.lineTo(x + 32, y + 32); g.fill(); } }); const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 8.5, 9, 4, 1), new THREE.MeshStandardMaterial({ map: roofT, roughness: 0.6 })); rf.position.set(0, 22.5, 0); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.85; sd.add(rf);
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const l = L.makeStreetLamp(); l.position.set(sx * 4.6, 0, 2 - i * 12); l.scale.setScalar(0.8); s.add(l); }
  L.reseed(o.seed ?? 6); for (let i = 0; i < 5; i++) { const c = L.makeCloud(6 + R_() * 5); c.position.set(-80 + i * 40, 55 + R_() * 15, -180); s.add(c); }
  return lights(s, { sky: 0xdfe9f7, ground: 0x7a6a5a, hi: o.hi ?? 1.1, si: o.si ?? 2.5, dir: o.dir ?? [6, 10, 7], sun: o.sun, sunCol: o.sunCol, target: o.target ?? V(0, 1, 0), sr: o.sr ?? 8, sunSprite: o.sunSprite ?? false }); }
function theatreFront(s) { const g = new THREE.Group(); g.position.set(0, 0, -9); s.add(g); const st = L.mat(0xf0e2c0, { r: 0.8 }), dk = L.mat(0xd8c8a0, { r: 0.8 }); L.mesh(L.box(22, 14, 6), st, 0, 7, -3, g); L.mesh(L.box(22, 0.5, 6.4), dk, 0, 14.1, -3, g);
  const ped = new THREE.Shape(); ped.moveTo(-7, 0); ped.lineTo(7, 0); ped.lineTo(0, 2.6); ped.closePath(); L.mesh(new THREE.ExtrudeGeometry(ped, { depth: 0.6, bevelEnabled: false }), dk, 0, 11.4, 0.2, g);
  for (let i = 0; i < 6; i++) { const c = L.makeColumn(10.4); c.position.set(-6.25 + i * 2.5, 0.6, 0.6); c.scale.set(1, 1, 1); g.add(c); } L.mesh(L.box(15, 0.6, 1.8), dk, 0, 0.3, 0.6, g); L.mesh(L.box(15, 0.8, 1.2), dk, 0, 11.0, 0.6, g);
  for (let i = 0; i < 3; i++) { const d = L.mesh(L.box(1.8, 3.2, 0.1), L.mat(0xffd27a, { e: 0xffb050, ei: 1.0 }), -3.75 + i * 3.75, 2.2, -0.0, g); d.castShadow = false; } for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const w = L.mesh(L.box(1.2, 1.8, 0.1), L.mat(0xffd27a, { e: 0xffb050, ei: 0.9 }), -6.25 + i * 2.5, 5.6 + r * 3, -0.0, g); w.castShadow = false; }
  const bn = L.mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshStandardMaterial({ map: L.canvasTex(1024, 250, (q, w, h) => { q.fillStyle = '#f4ead2'; q.fillRect(0, 0, w, h); q.strokeStyle = '#7a1d22'; q.lineWidth = 12; q.strokeRect(10, 10, w - 20, h - 20); q.fillStyle = '#7a1d22'; q.textAlign = 'center'; q.font = '700 54px "Liberation Serif", serif'; q.fillText('GROSSE MUSIKALISCHE AKADEMIE', w / 2, 90); q.fillStyle = '#1a1a1a'; q.font = '900 74px "Liberation Serif", serif'; q.fillText('L. VAN BEETHOVEN', w / 2, 180); q.font = '600 36px "Liberation Serif", serif'; q.fillText('7. MAI 1824', w / 2, 228); }), roughness: 0.8 }), 0, 9.3, 1.32, g); bn.castShadow = false; return g; }
function mutedIcon(g, W, H, k, x = 0.5, y = 0.2, sz = 0.11) { if (k <= 0) return; const e = backOut(clamp(k)); g.save(); g.translate(W * x, H * y); g.scale(e, e); g.globalAlpha = clamp(k * 3); const r = W * sz; g.fillStyle = 'rgba(15,15,20,0.75)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#fff';
  g.beginPath(); g.moveTo(-r * 0.5, -r * 0.18); g.lineTo(-r * 0.28, -r * 0.18); g.lineTo(0, -r * 0.45); g.lineTo(0, r * 0.45); g.lineTo(-r * 0.28, r * 0.18); g.lineTo(-r * 0.5, r * 0.18); g.closePath(); g.fill(); g.strokeStyle = '#FF453A'; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(r * 0.15, -r * 0.25); g.lineTo(r * 0.6, r * 0.25); g.moveTo(r * 0.6, -r * 0.25); g.lineTo(r * 0.15, r * 0.25); g.stroke(); g.restore(); }
function hearBar(g, W, H, k, frac, x = 0.86) { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k * 3); const y0 = H * 0.55, y1 = H * 0.16; g.fillStyle = 'rgba(10,12,30,0.55)'; g.beginPath(); g.roundRect(W * x - W * 0.035, y1 - W * 0.02, W * 0.07, y0 - y1 + W * 0.04, W * 0.035); g.fill();
  const yy = y0 - (y0 - y1) * frac; const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#FF453A'); gr.addColorStop(1, '#4CFF7A'); g.fillStyle = gr; g.beginPath(); g.roundRect(W * x - W * 0.022, yy, W * 0.044, Math.max(2, y0 - yy), W * 0.022); g.fill();
  g.font = `900 ${W * 0.04}px "Inter Display"`; g.textAlign = 'right'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowBlur = 8; g.fillText('GEHÖR', W * x - W * 0.05, yy + W * 0.015); g.fillText(Math.round(frac * 100) + '%', W * x - W * 0.05, yy + W * 0.06); g.restore(); }
function hallSetup(s, o = {}) { theatreRoom(s); const aud = audienceInst(s, o.aud ?? {}); const ms = o.orch === false ? [] : orchestra(s, o.orchO ?? {}); const ch = o.choir === false ? [] : choir(s); return { aud, ms, ch }; }

// ================= VIDEO 10 – Die Varusschlacht (9 n. Chr.) =================
const SKINS = [0xf0b48a, 0xe2a77f, 0xc68a5e, 0xf3c7a8, 0xd9a07a];
const metal = () => L.mat(0xb8bec8, { m: 0.85, r: 0.3, env: 1.1 });
const bronzeM = () => L.mat(0xb08040, { m: 0.85, r: 0.32, env: 1.1 });
const woodM = () => L.mat(0x6b4a2b, { r: 0.8 });
const leatherM = () => L.mat(0x5a3a1e, { r: 0.7 });
function tunicSkirt(c, col, sc = 1) { const m = L.mat(col, { fab: true, r: 0.9, ds: true }); const sk = L.mesh(new THREE.CylinderGeometry(0.27 * sc, 0.34 * sc, 0.26, 24, 1, true), m, 0, 0.66, 0, c.g); sk.scale.z = 0.85;
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.32; const st = L.mesh(L.box(0.06, 0.2, 0.02), leatherM(), Math.sin(a) * 0.3 * sc, 0.63, Math.cos(a) * 0.27 * sc, c.g); st.rotation.y = a; st.rotation.x = 0.12; } }
function segmentata(c) { const m = metal(); for (let i = 0; i < 5; i++) L.mesh(L.cyl(0.272, 0.272, 0.068, 28), m, 0, 0.84 + i * 0.085, 0, c.g).scale.z = 0.84;
  for (const sx of [-1, 1]) { const p = L.mesh(new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, sx * 0.3, 1.29, 0, c.g); p.scale.set(1, 0.6, 1.15); p.rotation.z = sx * -0.35; } }
function helmet(o = {}) { const h = new THREE.Group(); const m = o.gold ? bronzeM() : metal(); const r = 0.385;
  L.mesh(new THREE.SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.29), m, 0, 0, 0, h);
  L.mesh(new THREE.SphereGeometry(r, 32, 16, Math.PI, Math.PI, 0, Math.PI * 0.56), m, 0, 0, 0, h);
  const br = L.mesh(new THREE.TorusGeometry(0.3, 0.028, 8, 32, Math.PI), m, 0, 0.235, 0.0, h); br.rotation.x = Math.PI / 2; br.scale.set(1.04, 1.12, 1);
  const ng = L.mesh(L.box(0.6, 0.03, 0.2), m, 0, -0.05, -0.38, h); ng.rotation.x = -0.45;
  for (const sx of [-1, 1]) { const ck = L.mesh(L.box(0.05, 0.26, 0.17), m, sx * 0.355, -0.16, 0.05, h); ck.rotation.z = sx * 0.12; }
  L.mesh(L.sph(0.045, 12), bronzeM(), 0, r + 0.02, 0, h);
  if (o.crest === 'long') { const cr = L.mesh(L.box(0.06, 0.17, 0.56), L.mat(o.col ?? 0xc8202a, { fab: true, r: 1 }), 0, r + 0.1, -0.02, h); cr.scale.y = 1; }
  if (o.crest === 'trans') L.mesh(L.box(0.62, 0.18, 0.07), L.mat(o.col ?? 0xc8202a, { fab: true, r: 1 }), 0, r + 0.09, 0, h);
  if (o.crest === 'mohawk') { const cr = L.mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 24, 1, false, 0, Math.PI), L.mat(o.col ?? 0xc8202a, { fab: true, r: 1 }), 0, r - 0.05, -0.04, h); cr.rotation.set(0, 0, Math.PI / 2); cr.scale.set(1, 1, 1.15); }
  if (o.wings) for (const sx of [-1, 1]) { const w = L.mesh(L.box(0.04, 0.42, 0.22), m, sx * 0.36, 0.25, -0.05, h); w.rotation.z = sx * -0.45; }
  return h; }
function galea(c, o = {}) { const h = helmet(o); h.position.set(0, 0.07, -0.01); c.head.add(h); return h; }
let SCUTEX = null;
function scutumTex() { return SCUTEX || (SCUTEX = L.canvasTex(256, 384, (g, w, h) => { g.fillStyle = '#a8191f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c230'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#f2c230'; for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(w / 2, h / 2 + sy * 40); g.lineTo(w / 2 - 34, h / 2 + sy * 150); g.lineTo(w / 2, h / 2 + sy * 112); g.lineTo(w / 2 + 34, h / 2 + sy * 150); g.closePath(); g.fill(); }
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + sx * 30, h / 2 - 10); g.quadraticCurveTo(w / 2 + sx * 90, h / 2 - 50, w / 2 + sx * 104, h / 2 - 130); g.lineTo(w / 2 + sx * 66, h / 2 - 20); g.closePath(); g.fill(); }
  g.beginPath(); g.arc(w / 2, h / 2, 40, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; g.stroke(); })); }
function scutum() { const g = new THREE.Group(); const R = 1.1, th = 0.66; const geo = new THREE.CylinderGeometry(R, R, 1.05, 16, 1, true, -th / 2, th); geo.translate(0, 0, -R);
  L.mesh(geo, new THREE.MeshStandardMaterial({ map: scutumTex(), roughness: 0.6, side: THREE.DoubleSide, envMapIntensity: 0.5 }), 0, 0, 0, g); L.mesh(L.sph(0.08, 16), bronzeM(), 0, 0, 0.02, g).scale.z = 0.6; return g; }
const RSHT = {};
function roundShield(seed = 0) { const k = seed % 4; const cols = [['#8a2a1a', '#e8c070'], ['#2a4a6a', '#e8e0d0'], ['#3a5a2a', '#d8b060'], ['#6a4a2a', '#c83a2a']][k];
  const tex = RSHT[k] || (RSHT[k] = L.canvasTex(256, 256, (g, w, h) => { const r = L.mulberry(k + 3); g.fillStyle = cols[0]; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(r() * w, 0, 3, h); }
    g.strokeStyle = cols[1]; g.lineWidth = 16; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(i * Math.PI / 2 + k) * 140, h / 2 + Math.sin(i * Math.PI / 2 + k) * 140); g.stroke(); } g.beginPath(); g.arc(w / 2, h / 2, 112, 0, 7); g.stroke(); }));
  const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }); const g = new THREE.Group(); const d = new THREE.Mesh(L.cyl(0.42, 0.42, 0.05, 32), [woodM(), face, face]); d.rotation.x = Math.PI / 2; d.castShadow = true; g.add(d);
  L.mesh(L.sph(0.09, 16), metal(), 0, 0, 0.03, g).scale.z = 0.6; return g; }
function spear(len = 2.2, o = {}) { const g = new THREE.Group(); L.mesh(L.cyl(0.022, 0.022, len, 8), woodM(), 0, len / 2, 0, g);
  if (o.pilum) { L.mesh(L.cyl(0.009, 0.009, 0.5, 6), metal(), 0, len + 0.2, 0, g); L.mesh(new THREE.ConeGeometry(0.028, 0.12, 6), metal(), 0, len + 0.5, 0, g); }
  else L.mesh(new THREE.ConeGeometry(0.05, 0.28, 8), metal(), 0, len + 0.13, 0, g); return g; }
function holdSpear(c, sp, side = 1) { const a = c.arms[side]; a.hand.add(sp); sp.position.set(0, -0.95, 0.04); return (extra = 0) => { sp.rotation.x = -(a.sh.rotation.x + a.el.rotation.x) + extra; }; }
const GHAIR = [0xd9a845, 0xa0522d, 0x5a3a22, 0xc98a3a, 0x3a2a1a, 0xe0c070];
const GCLOTH = [0x6b5a3a, 0x4a6040, 0x7a4a2a, 0x5a5a4a, 0x8a6a3a, 0x3e4a5a];
function longHair(c, col, len = 0.3) { const b = L.mesh(L.cap(0.2, len), L.mat(col, { r: 0.8 }), 0, -0.1 - len * 0.3, -0.2, c.head); b.scale.set(1.4, 1, 0.75); b.rotation.x = 0.15; return b; }
function beard(c, col, big = 1) { const b = L.mesh(L.sph(0.2, 24), L.mat(col, { r: 0.9, fab: true }), 0, -0.37, 0.12, c.head); b.scale.set(1.05 * big, 0.72 * big, 0.75); return b; }
function furCape(c, col = 0x6a5038) { const t = L.mesh(new THREE.TorusGeometry(0.27, 0.11, 10, 24), L.mat(col, { fab: true, r: 1 }), 0, 1.3, -0.02, c.g); t.rotation.x = Math.PI / 2; t.scale.set(1.15, 0.85, 1);
  L.mesh(new THREE.CylinderGeometry(0.31, 0.44, 0.85, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9), L.mat(col, { fab: true, r: 1, ds: true }), 0, 0.9, 0, c.g); return t; }
function cloak(c, col) { L.mesh(new THREE.CylinderGeometry(0.31, 0.5, 1.15, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8), L.mat(col, { fab: true, r: 0.9, ds: true }), 0, 0.8, -0.02, c.g); L.mesh(L.sph(0.05, 12), bronzeM(), 0.2, 1.3, 0.19, c.g); }
function germane(s, i, x, z, ry = 0, o = {}) { const hc = GHAIR[i % GHAIR.length]; const cl = GCLOTH[i % 6];
  const c = guy(s, { skin: SKINS[(i + 1) % 5], shirt: cl, sleeve: cl, pants: [0x5a4a32, 0x4a3a2a, 0x6a5a40][i % 3], hair: hc, shoes: 0x3a2a1a, mustache: false, collar: false }, x, 0, z, ry);
  longHair(c, hc, 0.18 + (i % 3) * 0.08); if (i % 4 !== 3) beard(c, hc, 0.9 + (i % 3) * 0.1); if (o.fur !== false && i % 2 === 0) furCape(c, [0x6a5038, 0x8a7a60, 0x4a3a2a][i % 3]);
  if (o.shield !== false) { const sh = roundShield(i); sh.position.set(-0.36, 0.95, 0.26); sh.rotation.y = -0.45; c.g.add(sh); c.shield = sh; }
  if (o.spear !== false) { c.sp = spear(2.0); c.hs = holdSpear(c, c.sp); }
  return c; }
function legionary(s, i, x, z, ry = 0, o = {}) { const sk = SKINS[i % 5];
  const c = guy(s, { skin: sk, shirt: 0xa8191f, sleeve: 0xa8191f, pants: sk, hair: [0x2a1a10, 0x5a3a22, 0x1d1d1d, 0x6a4a2a][i % 4], shoes: 0x5a3a1e, mustache: i % 3 === 1, collar: false }, x, 0, z, ry);
  tunicSkirt(c, 0xa8191f); if (o.armor !== false) segmentata(c); c.helm = galea(c, { crest: o.crest });
  if (o.shield !== false) { c.shield = scutum(); c.g.add(c.shield); shieldSide(c); }
  if (o.spear !== false) { c.sp = spear(2.0, { pilum: true }); c.hs = holdSpear(c, c.sp); }
  return c; }
function shieldSide(c) { c.shield.position.set(-0.42, 0.92, 0.1); c.shield.rotation.set(0, -1.15, 0); }
function shieldFront(c, k = 1) { c.shield.position.set(-0.42 + 0.32 * k, 0.95 + 0.05 * k, 0.1 + 0.36 * k); c.shield.rotation.set(0, -1.15 * (1 - k), 0); }
function shieldUp(c) { c.shield.position.set(0, 2.25, 0.15); c.shield.rotation.set(-1.45, 0, 0); c.arms.forEach((a, i) => { a.sh.rotation.set(-0.3, 0, i ? 2.6 : -2.6); a.el.rotation.set(0, 0, i ? 0.4 : -0.4); }); }
function varusC(s, x, z, ry = 0, o = {}) { const c = guy(s, { skin: 0xf1c29a, shirt: 0xc9a24a, sleeve: 0xa8191f, pants: 0xf1c29a, hair: 0xb0b0b0, shoes: 0x5a3a1e, mustache: false, collar: false, belly: true }, x, 0, z, ry);
  c.torso.material = bronzeM(); tunicSkirt(c, 0xa8191f, 1.22); cloak(c, 0xa8191f); if (o.helm) c.helm = galea(c, { crest: 'trans', gold: true }); return c; }
function arminiusC(s, x, z, ry = 0, o = {}) { const hc = 0xd9a845;
  const P = o.kid ? { skin: 0xf3c7a8, shirt: 0xe8e0d0, sleeve: 0xe8e0d0, pants: 0xf3c7a8, hair: hc, shoes: 0x6a4a2a, mustache: false, collar: false, kid: true, s: 0.68 }
    : { skin: 0xf3c7a8, shirt: o.roman ? 0x8a8f98 : 0x4a6040, sleeve: o.roman ? 0x2a3a6a : 0x4a6040, pants: o.roman ? 0xf3c7a8 : 0x5a4a32, hair: hc, shoes: 0x4a3018, mustache: false, collar: false };
  const c = guy(s, P, x, 0, z, ry); longHair(c, hc, o.kid ? 0.12 : 0.22);
  if (o.kid) tunicSkirt(c, 0xe8e0d0);
  if (o.roman) { c.torso.material = metal(); tunicSkirt(c, 0x2a3a6a); cloak(c, 0x2a3a6a); if (o.helm) c.helm = galea(c, { crest: 'long', col: 0x2a3a6a }); }
  else if (!o.kid) furCape(c, 0x6a5038);
  return c; }
function laurel(c) { const m = L.mat(0x4a8a3a, { r: 0.6 }); const h = new THREE.Group(); h.position.set(0, 0.2, -0.01); c.head.add(h); const t = L.mesh(new THREE.TorusGeometry(0.335, 0.018, 6, 32), m, 0, 0, 0, h); t.rotation.x = Math.PI / 2;
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; if (Math.cos(a) < -0.9) continue; const lf = L.mesh(L.sph(0.05, 10), m, Math.sin(a) * 0.34, 0.03, Math.cos(a) * 0.34, h); lf.scale.set(0.45, 0.3, 1.2); lf.rotation.y = a + 0.6; } return h; }
function toga(c, stripe = 0x6a1a5a) { const w = L.mat(0xf2eee4, { fab: true }); const sh = L.mesh(L.box(0.2, 1.0, 0.05), w, 0.04, 1.0, 0.2, c.g); sh.rotation.z = 0.62; L.mesh(L.box(0.045, 1.0, 0.055), L.mat(stripe, { fab: true }), -0.02, 0.98, 0.205, c.g).rotation.z = 0.62; }
function augustusC(s, x, z, ry = 0) { const c = guy(s, { skin: 0xf1c29a, shirt: 0xf2eee4, sleeve: 0xf2eee4, pants: 0xf2eee4, dress: 0xf2eee4, hair: 0xb8b0a0, mustache: false, collar: false, shoes: 0x5a3a1e }, x, 0, z, ry); toga(c); laurel(c); return c; }
function romanCiv(s, i, x, z, ry = 0) { const sk = SKINS[(i + 3) % 5]; const fem = i % 3 === 1; const col = [0xf2eee4, 0xd8c8a0, 0x8a6a9a, 0x6a8aaa][i % 4];
  const c = guy(s, { skin: sk, shirt: col, sleeve: col, pants: col, dress: col, female: fem, hair: [0x2a1a10, 0x6a3a1a, 0x1d1d1d][i % 3], mustache: false, collar: false, shoes: 0x5a3a1e }, x, 0, z, ry); if (!fem) toga(c, 0xf2eee4); return c; }
function segestesC(s, x, z, ry = 0) { const c = guy(s, { skin: 0xe8b898, shirt: 0x6a2a2a, sleeve: 0x6a2a2a, pants: 0x4a3a2a, hair: 0xc8c8c0, shoes: 0x3a2a1a, mustache: false, collar: false }, x, 0, z, ry);
  longHair(c, 0xc8c8c0, 0.3); beard(c, 0xd8d8d0, 1.15); furCape(c, 0x8a7a60); const tq = L.mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 24), gold(), 0, 1.36, 0.07, c.g); tq.rotation.x = Math.PI / 2 - 0.3; return c; }
function follower(s, i, x, z, ry = 0, kid = false) { const col = [0xb89a6a, 0x8a6a9a, 0x6a8aaa, 0xa05a3a][i % 4];
  return guy(s, { skin: SKINS[(i + 2) % 5], shirt: col, sleeve: col, pants: col, dress: kid ? undefined : col, female: !kid, hair: [0x2a1a10, 0x6a3a1a, 0xc98a3a][i % 3], mustache: false, collar: false, shoes: 0x4a3018, ...(kid ? { kid: true, s: 0.62 } : {}) }, x, 0, z, ry); }
function wagon(o = {}) { const g = new THREE.Group(); const w = woodM(), w2 = L.mat(0x8a6a42, { r: 0.8 });
  L.mesh(L.box(1.3, 0.12, 2.4), w, 0, 0.75, 0, g); for (const sx of [-1, 1]) L.mesh(L.box(0.06, 0.4, 2.4), w2, sx * 0.62, 0.98, 0, g); for (const sz of [-1, 1]) L.mesh(L.box(1.3, 0.4, 0.06), w2, 0, 0.98, sz * 1.18, g);
  const wheels = []; for (const sx of [-1, 1]) for (const sz of [-0.8, 0.8]) { const wh = new THREE.Group(); wh.position.set(sx * 0.72, 0.42, sz); g.add(wh); const t = L.mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 24), w, 0, 0, 0, wh); t.rotation.y = Math.PI / 2;
    for (let k = 0; k < 4; k++) { const sp = L.mesh(L.box(0.04, 0.78, 0.04), w2, 0, 0, 0, wh); sp.rotation.x = k * Math.PI / 4; } L.mesh(L.cyl(0.08, 0.08, 0.14, 12), w, 0, 0, 0, wh).rotation.z = Math.PI / 2; wheels.push(wh); }
  for (let k = 0; k < 4; k++) L.mesh(L.sph(0.25, 14), L.mat(0xc8b088, { fab: true }), (k % 2 - 0.5) * 0.55, 1.05, 0.3 + (k >> 1) * 0.4, g).scale.set(1, 0.7, 1.2);
  if (o.cover !== false) { const cv = L.mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.5, 20, 1, true, Math.PI / 2, Math.PI), L.mat(0xe0d4b0, { fab: true, ds: true }), 0, 1.15, -0.4, g); cv.rotation.x = Math.PI / 2; }
  L.mesh(L.box(0.08, 0.08, 1.6), w, 0, 0.6, 1.95, g); g.userData.wheels = wheels; return g; }
function makeHorse(col = 0x7a4a2a) { const g = new THREE.Group(); const m = L.mat(col, { r: 0.55, phys: true, sheen: 0.4, sheenC: 0xffd0a0 }), dk = L.mat(0x2a1a10, { r: 0.8, fab: true });
  const body = L.mesh(L.cap(0.34, 0.85), m, 0, 1.25, 0, g); body.rotation.x = Math.PI / 2;
  const neck = new THREE.Group(); neck.position.set(0, 1.42, 0.55); g.add(neck); const nk = L.mesh(L.cap(0.17, 0.5), m, 0, 0.28, 0.12, neck); nk.rotation.x = 0.55;
  const mane = L.mesh(L.box(0.07, 0.62, 0.1), dk, 0, 0.36, -0.02, neck); mane.rotation.x = 0.55;
  const head = new THREE.Group(); head.position.set(0, 0.6, 0.3); neck.add(head); const hd = L.mesh(L.cap(0.13, 0.34), m, 0, -0.06, 0.18, head); hd.rotation.x = 1.2; L.mesh(L.sph(0.125, 16), m, 0, -0.15, 0.4, head).scale.set(1, 0.85, 1.1);
  for (const sx of [-1, 1]) { L.mesh(L.sph(0.035, 10), L.mat(0x111111, { r: 0.1 }), sx * 0.12, 0.04, 0.16, head); const e = L.mesh(new THREE.ConeGeometry(0.04, 0.14, 8), m, sx * 0.07, 0.17, 0.0, head); e.rotation.z = sx * -0.2; L.mesh(L.sph(0.022, 8), dk, sx * 0.05, -0.18, 0.5, head); }
  const tail = new THREE.Group(); tail.position.set(0, 1.4, -0.72); g.add(tail); const tl = L.mesh(L.cap(0.07, 0.55), dk, 0, -0.3, -0.1, tail); tl.rotation.x = -0.35;
  const legs = []; for (const [sx, sz] of [[-0.18, 0.5], [0.18, 0.5], [-0.18, -0.5], [0.18, -0.5]]) { const hip = new THREE.Group(); hip.position.set(sx, 1.1, sz); g.add(hip); L.mesh(L.cyl(0.1, 0.075, 0.56), m, 0, -0.27, 0, hip);
    const knee = new THREE.Group(); knee.position.y = -0.55; hip.add(knee); L.mesh(L.cyl(0.06, 0.055, 0.46), m, 0, -0.22, 0, knee); L.mesh(L.cyl(0.075, 0.085, 0.1, 12), dk, 0, -0.48, 0, knee); legs.push({ hip, knee }); }
  L.mesh(L.box(0.56, 0.08, 0.62), L.mat(0x8a2a1a, { fab: true }), 0, 1.6, -0.02, g); for (const sx of [-1, 1]) L.mesh(L.box(0.02, 0.4, 0.4), L.mat(0x8a2a1a, { fab: true }), sx * 0.34, 1.4, -0.02, g);
  return { g, legs, neck, head, tail }; }
function gallop(h, t, sp = 11) { h.legs.forEach((l, i) => { const ph = [0, 0.4, 3.4, 3.0][i]; l.hip.rotation.x = Math.sin(t * sp + ph) * 0.65; l.knee.rotation.x = Math.max(0, -Math.sin(t * sp + ph + 0.9)) * (i < 2 ? 1.1 : -0.9); });
  h.g.position.y = Math.abs(Math.sin(t * sp)) * 0.12; h.neck.rotation.x = Math.sin(t * sp) * 0.12; h.tail.rotation.x = -0.6 + Math.sin(t * sp * 0.5) * 0.2; }
function rideOn(h, c) { h.g.add(c.g); h.g.scale.setScalar(1.3); c.g.scale.setScalar(1 / 1.3); c.g.position.set(0, 0.92, -0.05); c.g.rotation.set(0, 0, 0); return () => { c.legs.forEach((l, i) => { l.hip.rotation.set(-1.25, 0, i ? 0.45 : -0.45); l.knee.rotation.x = 1.1; }); }; }
let FTEX = null, MTEX = null;
function forestFloorTex() { return FTEX || (FTEX = L.canvasTex(512, 512, (g, w, h) => { const r = L.mulberry(12); g.fillStyle = '#4e4a2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = r(); g.fillStyle = v < 0.35 ? `rgba(110,80,40,${r() * 0.5})` : v < 0.7 ? `rgba(60,90,40,${r() * 0.5})` : `rgba(170,120,50,${r() * 0.4})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); g.fill(); } }, 40)); }
function mudTex() { if (MTEX) return MTEX; MTEX = L.canvasTex(256, 512, (g, w, h) => { const r = L.mulberry(14); g.fillStyle = '#5c4630'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(40,28,16,${r() * 0.4})` : `rgba(140,110,70,${r() * 0.3})`; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 10, 2 + r() * 5, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,20,10,0.5)'; g.lineWidth = 8; for (const x of [w * 0.3, w * 0.7]) { g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * 0.05) * 6, y); g.stroke(); } });
  MTEX.wrapS = MTEX.wrapT = THREE.RepeatWrapping; MTEX.repeat.set(1, 50); return MTEX; }
function trees(s, o = {}) { const r = L.mulberry(o.seed ?? 5); const n = o.n ?? 240; const pts = []; let tries = 0; const hw = (o.pw ?? 4.5) / 2 + 1.0;
  while (pts.length < n && tries < n * 30) { tries++; const x = (r() - 0.5) * (o.ax ?? 110), z = (o.z0 ?? 22) - r() * (o.az ?? 150); if (o.clear ? o.clear(x, z) : Math.abs(x - (o.px ?? 0)) < hw) continue; pts.push([x, z, 0.75 + r() * 0.6, r()]); }
  const trunkM = L.mat(0x4a3622, { r: 0.95 }); const spr = pts.filter(p => p[3] < 0.5), dec = pts.filter(p => p[3] >= 0.5);
  const tr = new THREE.InstancedMesh(L.cyl(0.2, 0.32, 1, 8), trunkM, pts.length); const cone = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 9), L.mat(0xffffff, { r: 0.9 }), spr.length * 4); const ball = new THREE.InstancedMesh(L.sph(1, 14), L.mat(0xffffff, { r: 0.9, fab: true }), dec.length * 5);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), C = new THREE.Color();
  const gA = new THREE.Color(o.leaf ?? 0x2f5a2a), gB = new THREE.Color(o.leaf2 ?? 0x40702e);
  pts.forEach((p, i) => { const h = 10 * p[2]; M.compose(P.set(p[0], h / 2, p[1]), Q.identity(), S.set(p[2] * 1.1, h, p[2] * 1.1)); tr.setMatrixAt(i, M); });
  spr.forEach((p, i) => { for (let k = 0; k < 4; k++) { const w = (2.5 - k * 0.5) * p[2], hh = 3.0 * p[2]; M.compose(P.set(p[0], (3.4 + k * 2.0) * p[2] + hh / 2, p[1]), Q.identity(), S.set(w, hh, w)); cone.setMatrixAt(i * 4 + k, M); cone.setColorAt(i * 4 + k, C.copy(gA).multiplyScalar(0.7 + 0.2 * Math.sin(i * 3.1))); } });
  dec.forEach((p, i) => { for (let k = 0; k < 5; k++) { const a = k * 1.3 + p[3] * 9; const rr = k ? 1.5 : 0; const sc = (k ? 1.7 : 2.1) * p[2]; M.compose(P.set(p[0] + Math.cos(a) * rr * p[2], (k ? 8.2 + 0.5 * Math.sin(a * 2) : 9.3) * p[2], p[1] + Math.sin(a) * rr * p[2]), Q.identity(), S.set(sc, sc * 0.8, sc)); ball.setMatrixAt(i * 5 + k, M); ball.setColorAt(i * 5 + k, C.copy(gA).lerp(gB, (Math.sin(i * 7.7 + k) + 1) / 2)); } });
  for (const im of [tr, cone, ball]) { im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; s.add(im); }
  const nb = o.bushes ?? 160; const bush = new THREE.InstancedMesh(L.sph(1, 10), L.mat(0xffffff, { r: 1, fab: true }), nb); let bi = 0, bt = 0;
  while (bi < nb && bt < nb * 20) { bt++; const x = (r() - 0.5) * 60, z = 12 - r() * 90; if (o.clear ? o.clear(x, z) : Math.abs(x - (o.px ?? 0)) < hw - 0.6) continue; const sc = 0.4 + r() * 0.6; M.compose(P.set(x, sc * 0.3, z), Q.identity(), S.set(sc * 1.3, sc * 0.7, sc * 1.3)); bush.setMatrixAt(bi, M); bush.setColorAt(bi, C.copy(gB).multiplyScalar(0.6 + r() * 0.4)); bi++; }
  bush.count = bi; bush.instanceMatrix.needsUpdate = true; if (bush.instanceColor) bush.instanceColor.needsUpdate = true; s.add(bush);
  return pts; }
function forestSet(s, o = {}) { const night = o.night;
  s.background = night ? L.skyTex('#070b16', '#121a2c', '#1c2436') : L.skyTex(o.top ?? '#5a6a7a', o.mid ?? '#98a4a8', o.bot ?? '#b8bcb0');
  s.fog = new THREE.Fog(night ? 0x101624 : (o.fogC ?? 0x8a9488), o.f0 ?? 8, o.f1 ?? 60);
  lights(s, { sky: night ? 0x4a5a7a : 0xc8d4d8, ground: 0x3a3a20, hi: night ? 0.45 : (o.hi ?? 1.0), sun: night ? 0x8aa0d0 : (o.sun ?? 0xfff0d0), si: night ? 0.5 : (o.si ?? 1.8), dir: o.dir ?? [5, 10, 4], sr: o.sr ?? 9, target: o.target ?? V(0, 0, 0), sunSprite: false, ri: night ? 0.4 : 1.0 });
  ground(s, forestFloorTex());
  if (o.path !== false) { const p = L.mesh(new THREE.PlaneGeometry(o.pw ?? 4.5, 300), new THREE.MeshStandardMaterial({ map: mudTex(), roughness: o.wet ? 0.3 : 0.75, metalness: o.wet ? 0.15 : 0, envMapIntensity: 0.6 }), o.px ?? 0, 0.012, -100, s); p.rotation.x = -Math.PI / 2; p.castShadow = false; p.receiveShadow = true; }
  if (o.puddles) { const pm = L.mat(0x3a3a40, { r: 0.05, m: 0.4, env: 1.4 }); const r = L.mulberry(9); for (let i = 0; i < o.puddles; i++) { const pd = L.mesh(new THREE.CircleGeometry(0.3 + r() * 0.5, 20), pm, (r() - 0.5) * 3.5, 0.02, 4 - r() * 14, s); pd.rotation.x = -Math.PI / 2; pd.scale.x = 1.6; pd.castShadow = false; } }
  return trees(s, o); }
function rain2d(g, W, H, T, k = 1, n = 170) { if (k <= 0) return; g.save(); g.strokeStyle = `rgba(210,225,240,${0.32 * k})`; g.lineWidth = W * 0.0022; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = (i * 0.6180339) % 1, b = (i * 0.4142135) % 1; const sp = 1.3 + (i % 5) * 0.15; const y = ((b + T * sp) % 1) * H * 1.1 - H * 0.05; const x = a * W * 1.1 - y * 0.12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + W * 0.012, y - H * 0.05); g.stroke(); } g.restore(); }
let FLTEX = null;
function flameTex() { return FLTEX || (FLTEX = L.canvasTex(128, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h * 0.72, 4, w / 2, h * 0.62, w * 0.55); r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.3, 'rgba(255,190,60,0.95)'); r.addColorStop(0.7, 'rgba(255,90,20,0.55)'); r.addColorStop(1, 'rgba(255,40,0,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(w / 2, 0); g.bezierCurveTo(w * 0.95, h * 0.45, w, h * 0.78, w / 2, h); g.bezierCurveTo(0, h * 0.78, w * 0.05, h * 0.45, w / 2, 0); g.fill(); })); }
function campfire(s, x, y, z, sc = 1, o = {}) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(sc); s.add(g); const lm = L.mat(0x4a3018, { r: 0.9 });
  if (o.logs !== false) { for (let i = 0; i < 5; i++) { const lg = new THREE.Group(); lg.rotation.y = i / 5 * Math.PI * 2; g.add(lg); const l = L.mesh(L.cyl(0.06, 0.08, 0.8, 8), lm, 0, 0.22, 0.2, lg); l.rotation.x = -0.75; }
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; L.mesh(new THREE.DodecahedronGeometry(0.1, 0), L.mat(0x6a6a66, { r: 0.9 }), Math.cos(a) * 0.5, 0.05, Math.sin(a) * 0.5, g); } }
  const fl = []; for (let i = 0; i < 5; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(sp); fl.push(sp); }
  const pl = new THREE.PointLight(0xff8a3a, o.li ?? 10, o.ld ?? 10, 1.6); pl.position.set(0, 0.8, 0); g.add(pl);
  return T => { fl.forEach((f, i) => { const k = Math.sin(T * 13 + i * 2) * 0.5 + Math.sin(T * 23 + i) * 0.3; const s0 = i ? 0.62 : 1; f.scale.set((0.5 + 0.08 * k) * s0, (0.95 + 0.22 * k) * s0, 1); f.position.set(i ? Math.cos(i * 1.6) * 0.15 : 0, (i ? 0.38 : 0.5) + 0.04 * k, i ? Math.sin(i * 1.6) * 0.15 : 0); }); pl.intensity = (o.li ?? 10) * (1 + 0.15 * Math.sin(T * 17) + 0.1 * Math.sin(T * 29)); }; }
function aquila() { const g = new THREE.Group(); const gm = gold(); L.mesh(L.cyl(0.03, 0.035, 2.8, 8), woodM(), 0, 1.4, 0, g); const top = new THREE.Group(); top.position.y = 2.82; g.add(top);
  L.mesh(L.box(0.07, 0.08, 0.07), gm, 0, 0, 0, top); L.mesh(L.sph(0.11, 16), gm, 0, 0.14, 0, top).scale.set(0.8, 1.2, 0.9); L.mesh(L.sph(0.065, 12), gm, 0, 0.3, 0.04, top); L.mesh(new THREE.ConeGeometry(0.025, 0.08, 8), gm, 0, 0.29, 0.12, top).rotation.x = Math.PI / 2;
  for (const sx of [-1, 1]) { const w = L.mesh(L.box(0.34, 0.2, 0.025), gm, sx * 0.2, 0.25, -0.02, top); w.rotation.z = sx * 0.6; }
  const wr = L.mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 24), L.mat(0x6a8a3a, { m: 0.3, r: 0.5 }), 0, -0.2, 0, top); return g; }
function vexTex(txt = 'LEG XIX') { const [a, b] = txt.split(' '); return L.canvasTex(256, 300, (g, w, h) => { g.fillStyle = '#a8191f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c230'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#f2c230'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 60px "Inter Display"'; g.fillText(a, w / 2, h * 0.3); g.font = `900 ${b && b.length > 4 ? 74 : 92}px "Inter Display"`; g.fillText(b ?? '', w / 2, h * 0.62); for (let i = 0; i < 6; i++) g.fillRect(22 + i * 38, h - 18, 16, 18); }); }
function vexillum(txt = 'LEG XIX', sc = 1) { const g = new THREE.Group(); L.mesh(L.cyl(0.03, 0.035, 3.2, 8), woodM(), 0, 1.6, 0, g); L.mesh(L.cyl(0.02, 0.02, 0.92, 6), woodM(), 0, 3.0, 0.02, g).rotation.z = Math.PI / 2;
  const geo = new THREE.PlaneGeometry(0.8, 0.95, 10, 10); const base = geo.attributes.position.array.slice(); L.mesh(geo, new THREE.MeshStandardMaterial({ map: vexTex(txt), roughness: 0.8, side: THREE.DoubleSide }), 0, 2.5, 0.04, g); L.mesh(L.sph(0.05, 10), gold(), 0, 3.25, 0, g);
  L.tick((t, T) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y0 = base[i * 3 + 1], x0 = base[i * 3]; p.setZ(i, Math.sin(x0 * 4 + T * 3) * 0.05 * (0.5 - y0)); } p.needsUpdate = true; }); g.scale.setScalar(sc); return g; }
function ridgeTent(col = 0xc8b48a) { const g = new THREE.Group(); const m = L.mat(col, { fab: true, r: 0.95, ds: true });
  for (const sx of [-1, 1]) { const p = L.mesh(L.box(1.45, 0.03, 2.6), m, sx * 0.5, 0.6, 0, g); p.rotation.z = -sx * 0.82; }
  const tri = new THREE.Shape(); tri.moveTo(-1.0, 0); tri.lineTo(1.0, 0); tri.lineTo(0, 1.14); tri.closePath(); const tg = new THREE.ShapeGeometry(tri);
  L.mesh(tg, m, 0, 0.02, -1.3, g); L.mesh(tg, L.mat(0x2a2016, { ds: true }), 0, 0.02, 1.29, g).scale.set(0.55, 0.8, 1); return g; }
function palisade(s, len = 40, x = 0, z = -12, ry = 0) { const n = Math.floor(len / 0.32); const im = new THREE.InstancedMesh(L.cyl(0.15, 0.16, 1, 8), L.mat(0x7a5a38, { r: 0.9 }), n); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(); const e = new THREE.Euler(0, ry, 0);
  for (let i = 0; i < n; i++) { const h = 2.6 + Math.sin(i * 2.3) * 0.15; const lx = -len / 2 + i * 0.32; P.set(x + Math.cos(ry) * lx, h / 2, z - Math.sin(ry) * lx); M.compose(P, Q.setFromEuler(e), S.set(1, h, 1)); im.setMatrixAt(i, M); } im.castShadow = true; im.receiveShadow = true; s.add(im); return im; }
function campSet(s, o = {}) { const night = o.night;
  s.background = night ? L.skyTex('#070b16', '#162038', '#2a3450') : L.skyTex('#3f7fd0', '#9cc6ec', '#e6eef0'); s.fog = new THREE.Fog(night ? 0x141c2c : 0xc8d8e0, 30, 220);
  lights(s, { dir: o.dir ?? [7, 9, 5], sr: o.sr ?? 9, target: o.target ?? V(0, 0, 0), hi: night ? 0.4 : 1.05, si: night ? 0.45 : 2.4, sun: night ? 0x8aa0d0 : 0xfff0d6, sunSprite: false });
  ground(s, grassTex2(5, '#6a8a3e')); const r = L.mulberry(4);
  for (let i = 0; i < 14; i++) { const t = ridgeTent([0xc8b48a, 0xb8a078, 0xd0c098][i % 3]); const row = Math.floor(i / 7); t.position.set(-11 + (i % 7) * 3.4 + row * 1.2, 0, -7 - row * 4.2); s.add(t); }
  palisade(s, 70, 0, -17); for (const sx of [-1, 1]) palisade(s, 30, sx * 18, -3, Math.PI / 2);
  for (let i = 0; i < 6; i++) { const tr = L.makeTree(1.2 + r() * 0.5); tr.position.set(-40 + i * 16 + r() * 5, 0, -26 - r() * 10); s.add(tr); }
  const hl = L.makeHills(); s.add(hl); return {}; }
let RUGT = null, CLT = null;
function rugTex() { return RUGT || (RUGT = L.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#7a1d22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e2b450'; g.lineWidth = 14; g.strokeRect(30, 30, w - 60, h - 60); g.lineWidth = 6; g.strokeRect(60, 60, w - 120, h - 120); g.fillStyle = '#e2b450'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) { g.save(); g.translate(96 + i * 46, 96 + j * 46); g.rotate(Math.PI / 4); g.fillRect(-8, -8, 16, 16); g.restore(); } })); }
function clothTex() { return CLT || (CLT = L.canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#e4d6b4' : '#a8291f'; g.fillRect(x, 0, 32, h); } g.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); }, 4)); }
function curule() { const g = new THREE.Group(); const gm = gold(); L.mesh(L.box(0.62, 0.06, 0.46), L.mat(0x7a1d22, { fab: true }), 0, 0.56, 0, g); for (const sz of [-0.2, 0.2]) for (const s2 of [-1, 1]) { const l = L.mesh(L.box(0.62, 0.04, 0.04), gm, 0, 0.28, sz, g); l.rotation.z = s2 * 0.75; } return g; }
function praetorium(s, o = {}) { const night = o.night; s.background = new THREE.Color(night ? 0x0c0a08 : 0x2a1e14); if (ENV) s.environment = ENV;
  s.add(new THREE.HemisphereLight(0xffe8c8, 0x3a2a1a, night ? 0.25 : 0.8));
  const fl = L.mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: L.parquetTex(), roughness: 0.7 }), 0, 0, 0, s); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const rug = L.mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshStandardMaterial({ map: rugTex(), roughness: 0.95 }), 0, 0.01, -0.6, s); rug.rotation.x = -Math.PI / 2; rug.castShadow = false;
  const cm = new THREE.MeshStandardMaterial({ map: clothTex(), roughness: 0.95, side: THREE.DoubleSide }); const back = L.mesh(new THREE.PlaneGeometry(10, 4.2), cm, 0, 2.1, -3.6, s); back.castShadow = false;
  for (const sx of [-1, 1]) { const w = L.mesh(new THREE.PlaneGeometry(10, 4.2), cm, sx * 4.2, 2.1, 0, s); w.rotation.y = -sx * Math.PI / 2; w.castShadow = false; }
  for (const sx of [-1, 1]) { const rf = L.mesh(new THREE.PlaneGeometry(5.2, 10), L.mat(0xd8c8a0, { fab: true, ds: true }), sx * 2.1, 4.9, 0, s); rf.rotation.set(Math.PI / 2, -sx * 0.32, 0); rf.castShadow = false; }
  for (const x of [-3.2, 3.2]) { const a = vexillum(x < 0 ? 'LEG XVIII' : 'LEG XIX', 0.95); a.position.set(x, 0, -3.1); s.add(a); }
  const aq = aquila(); aq.position.set(2.2, 0, -3.2); s.add(aq);
  const tb = new THREE.Group(); tb.position.set(o.tx ?? 1.6, 0, o.tz ?? -1.2); s.add(tb); L.mesh(L.box(1.6, 0.08, 0.9), woodM(), 0, 0.82, 0, tb); for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) L.mesh(L.cyl(0.04, 0.04, 0.8), woodM(), x, 0.4, z, tb);
  const mp = L.mesh(new THREE.PlaneGeometry(1.0, 0.6), L.mat(0xe8d6a8, { r: 0.9 }), 0, 0.87, 0, tb); mp.rotation.x = -Math.PI / 2; mp.castShadow = false;
  const brz = []; for (const x of [-2.6, 2.9]) { const b = new THREE.Group(); b.position.set(x, 0, -2.0); s.add(b); L.mesh(L.cyl(0.04, 0.06, 0.9, 8), bronzeM(), 0, 0.45, 0, b); L.mesh(new THREE.SphereGeometry(0.28, 16, 8, 0, 7, Math.PI / 2, Math.PI / 2), bronzeM(), 0, 1.05, 0, b); brz.push(campfire(s, x, 0.95, -2.0, 0.45, { logs: false, li: night ? 9 : 5, ld: 9 })); }
  const k = new THREE.PointLight(0xffd8a0, night ? 6 : 14, 12, 1.5); k.position.set(0, 3.6, 0.5); s.add(k);
  if (!night) { const d = new THREE.DirectionalLight(0xfff0d6, 1.6); d.position.set(3, 8, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const c = d.shadow.camera; c.left = c.bottom = -5; c.right = c.top = 5; d.shadow.bias = -0.0004; s.add(d); }
  return T => brz.forEach(f => f(T)); }
function marbleTex() { return L.canvasTex(512, 512, (g, w, h) => { const r = L.mulberry(31); for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { const v = 225 + r() * 20 | 0; g.fillStyle = (x + y) / 128 % 2 ? `rgb(${v},${v - 6},${v - 14})` : `rgb(${v - 40},${v - 50},${v - 40})`; g.fillRect(x, y, 128, 128); } g.strokeStyle = 'rgba(120,110,100,0.25)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); } }, 8); }
function temple(s, x, z, ry = 0, n = 6, sc = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(sc); s.add(g); const m = L.mat(0xf0e9de, { r: 0.3, phys: true, cc: 0.4 });
  L.mesh(L.box(n * 1.6 + 1.2, 0.6, 6), m, 0, 0.3, 0, g); for (let i = 0; i < n; i++) { const c = L.makeColumn(5); c.position.set(-(n - 1) * 0.8 + i * 1.6, 0.6, 2.4); g.add(c); } L.mesh(L.box(n * 1.6 + 0.8, 4.6, 4), L.mat(0xe8dcc4, { r: 0.6 }), 0, 2.9, -0.8, g);
  L.mesh(L.box(n * 1.6 + 1.0, 0.6, 5.8), m, 0, 5.9, 0, g); const tri = new THREE.Shape(); const hw = (n * 1.6 + 1.0) / 2; tri.moveTo(-hw, 0); tri.lineTo(hw, 0); tri.lineTo(0, 1.6); tri.closePath(); const pd = L.mesh(new THREE.ExtrudeGeometry(tri, { depth: 5.6, bevelEnabled: false }), L.mat(0xd8c8a8, { r: 0.5 }), 0, 6.2, -2.8, g); return g; }
function romeSet(s, o = {}) { s.background = L.skyTex('#2f7ad8', '#8cc0ee', '#f4eee0'); s.fog = new THREE.Fog(0xf0e8dc, 40, 260); lights(s, { dir: [6, 10, 5], sr: 9, target: o.target ?? V(0, 0, 0), sunSprite: false, si: 2.6 });
  const fl = L.mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: marbleTex(), roughness: 0.35, envMapIntensity: 0.6 }), 0, 0, 0, s); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  temple(s, 0, -14, 0, 6); temple(s, -14, -4, Math.PI / 2, 5, 0.9); temple(s, 15, -5, -Math.PI / 2, 5, 0.9);
  for (let i = 0; i < 6; i++) { const c = L.makeColumn(4.5); c.position.set(-6 + i * 2.4, 0, -6); s.add(c); }
  return {}; }
function palaceSet(s) { s.background = new THREE.Color(0x1c140e); if (ENV) s.environment = ENV; s.add(new THREE.HemisphereLight(0xfff0d8, 0x4a3a2a, 0.8));
  const fl = L.mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: marbleTex(), roughness: 0.2, envMapIntensity: 0.8 }), 0, 0, 0, s); fl.rotation.x = -Math.PI / 2; fl.castShadow = false;
  const wl = L.mesh(new THREE.PlaneGeometry(14, 7), L.mat(0x8a2a22, { r: 0.8, fab: true }), 0, 3.5, -3.5, s); wl.castShadow = false;
  for (const x of [-3.4, -1.7, 1.7, 3.4]) { const c = L.makeColumn(6); c.position.set(x, 0, -2.8); s.add(c); } for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const c = L.makeColumn(6); c.position.set(sx * 4.6, 0, -1 + i * 2.4); s.add(c); }
  const dr = L.mesh(L.box(1.6, 3.2, 0.12), L.mat(0x5a3418, { r: 0.5 }), 0, 1.6, -3.42, s); L.mesh(L.sph(0.06, 10), gold(), 0.55, 1.6, -3.33, s);
  const k = new THREE.PointLight(0xffd8a0, 16, 14, 1.5); k.position.set(0, 4.5, 1.5); s.add(k); const d = new THREE.DirectionalLight(0xfff0d6, 1.4); d.position.set(3, 8, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const c = d.shadow.camera; c.left = c.bottom = -5; c.right = c.top = 5; d.shadow.bias = -0.0004; s.add(d); return {}; }
function volley(s, list) { const ms = list.map(() => { const sp = spear(1.8); s.add(sp); sp.visible = false; return sp; }); const up = V(0, 1, 0), dir = V(), p = V(), q = V();
  const pos = (o, u, out) => out.copy(o.a).lerp(o.b, u).add(V(0, Math.sin(u * Math.PI) * (o.arc ?? 1.2), 0));
  return t => list.forEach((o, i) => { const sp = ms[i]; const k = (t - o.t0) / o.d; sp.visible = k > 0; if (k <= 0) return; const kk = Math.min(1, k);
    if (kk >= 1) { pos(o, 0.97, p); pos(o, 1, q); dir.subVectors(q, p).normalize(); sp.position.copy(o.b).addScaledVector(dir, -1.6); }
    else { pos(o, kk, p); pos(o, Math.min(1, kk + 0.02), q); dir.subVectors(q, p).normalize(); sp.position.copy(p).addScaledVector(dir, -1.9); }
    sp.quaternion.setFromUnitVectors(up, dir); }); }
function legionInst(s, pts, o = {}) { const n = pts.length; const mk = (geo, m, k = 1) => { const im = new THREE.InstancedMesh(geo, m, n * k); im.castShadow = true; im.receiveShadow = true; s.add(im); return im; };
  const parts = [[mk(L.cap(0.26, 0.42), L.mat(0xa8191f, { fab: true })), V(0, 1.02, 0), V(1, 1, 0.8)], [mk(L.cyl(0.272, 0.272, 0.36, 16), metal()), V(0, 1.02, 0), V(1, 1, 0.84)], [mk(L.sph(0.33, 16), L.mat(0xe8b090, { r: 0.5 })), V(0, 1.62, 0.02), V(1, 1.05, 0.95)],
    [mk(new THREE.SphereGeometry(0.385, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), metal()), V(0, 1.69, 0), V(1, 1, 1)], [mk(L.box(0.72, 1.02, 0.06), new THREE.MeshStandardMaterial({ map: scutumTex(), roughness: 0.6 })), o.front ? V(-0.1, 0.98, 0.45) : V(-0.42, 0.95, 0.1), V(1, 1, 1)],
    [mk(L.cyl(0.02, 0.02, 2.3, 6), woodM()), V(0.4, 1.25, 0.05), V(1, 1, 1)]];
  const legs = mk(L.cap(0.1, 0.55), L.mat(0xe0a880, { r: 0.6 }), 2); const M = new THREE.Matrix4(), B = new THREE.Matrix4(), Lm = new THREE.Matrix4(), Q = new THREE.Quaternion(), Qs = new THREE.Quaternion(), E = new THREE.Euler(), S1 = V(1, 1, 1), P = V();
  const shY = o.front ? 0 : -1.15;
  const set = (T, march = 1, dz = 0, dx = 0) => { pts.forEach((p, i) => { const bob = Math.abs(Math.sin(T * 8 + i * 1.7)) * 0.045 * march; const px = p[0] + dx, pz = p[1] + dz; B.compose(P.set(px, bob, pz), Q.setFromEuler(E.set(0, p[2] ?? 0, 0)), S1);
      parts.forEach(([im, off, sc], j) => { Lm.compose(off, j === 4 ? Qs.setFromEuler(E.set(0, shY, 0)) : Qs.identity(), sc); M.multiplyMatrices(B, Lm); im.setMatrixAt(i, M); });
      for (let k = 0; k < 2; k++) { const sw = Math.sin(T * 8 + i * 1.7 + k * Math.PI) * 0.45 * march; Lm.compose(V((k ? 0.12 : -0.12) + 0, 0.42, Math.sin(sw) * 0.2), Qs.setFromEuler(E.set(sw, 0, 0)), S1); M.multiplyMatrices(B, Lm); legs.setMatrixAt(i * 2 + k, M); } });
    parts.forEach(([im]) => im.instanceMatrix.needsUpdate = true); legs.instanceMatrix.needsUpdate = true; };
  set(0, 0); return { set, pts }; }
function marchPts(rows, cols, z0, dz, dx = 1.05, ry = Math.PI, x0 = 0, seed = 3) { const r = L.mulberry(seed); const out = []; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) out.push([x0 + (j - (cols - 1) / 2) * dx + (r() - 0.5) * 0.15, z0 + i * dz + (r() - 0.5) * 0.2, ry]); return out; }
function earthWall(s, len = 30, z = -3, h = 1.4) { const g = new THREE.Group(); g.position.z = z; s.add(g); const sh = new THREE.Shape(); sh.moveTo(-1.4, 0); sh.lineTo(1.0, 0); sh.lineTo(0.35, h); sh.lineTo(-0.5, h); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }); geo.translate(0, 0, -len / 2); const w = L.mesh(geo, new THREE.MeshStandardMaterial({ map: grassTex2(8, '#6a7a3a'), roughness: 1 }), 0, 0, 0, g); w.rotation.y = Math.PI / 2;
  const n = Math.floor(len / 0.5); const im = new THREE.InstancedMesh(L.cyl(0.08, 0.09, 1, 6), L.mat(0x7a5a38, { r: 0.9 }), n); const M = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M.makeScale(1, 0.9 + Math.sin(i * 2.1) * 0.15, 1); M.setPosition(-len / 2 + i * 0.5, h + 0.42, -0.1); im.setMatrixAt(i, M); } im.castShadow = true; g.add(im); return g; }
function germaniaMap(g, W, H, k, mode, prog = 1, T = 0) { if (k <= 0) return; const x0 = W * 0.06, y0 = H * 0.1, w = W * 0.88, h = H * 0.47; g.save(); g.globalAlpha = clamp(k * 3); const e = backOut(clamp(k * 2)); g.translate(W / 2, y0 + h / 2); g.scale(e, e); g.translate(-W / 2, -(y0 + h / 2));
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#e8d6a8'; g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.fill(); g.shadowColor = 'transparent'; g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.clip();
  const P = (a, b) => [x0 + a * w, y0 + b * h]; const poly = (pts, col, st) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = 3; g.stroke(); } };
  const r = L.mulberry(5); for (let i = 0; i < 260; i++) { const a = r(), b = 0.2 + r() * 0.8; if (a < 0.17 + b * 0.03) continue; const [x, y] = P(a, b); g.fillStyle = `rgba(60,100,50,${0.25 + r() * 0.25})`; g.beginPath(); g.arc(x, y, W * (0.008 + r() * 0.01), 0, 7); g.fill(); }
  poly([[0, 0], [1, 0], [1, 0.08], [0.75, 0.1], [0.6, 0.16], [0.45, 0.13], [0.3, 0.18], [0.15, 0.15], [0, 0.2]], '#6a9ac8', 'rgba(40,60,90,0.4)');
  const river = (pts) => { g.strokeStyle = '#3a78c0'; g.lineWidth = W * 0.012; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
  const RH = [[0.06, 0.19], [0.12, 0.3], [0.17, 0.45], [0.15, 0.6], [0.2, 0.78], [0.16, 1.0]];
  if (mode !== 'route') poly([[0, 0.2], ...RH, [0, 1]], 'rgba(200,30,30,0.3)');
  river(RH); river([[0.43, 0.13], [0.45, 0.3], [0.48, 0.42], [0.5, 0.6], [0.47, 0.78], [0.5, 1]]); river([[0.62, 0.11], [0.7, 0.28], [0.79, 0.45], [0.86, 0.62], [0.95, 0.82], [1, 0.9]]);
  const lab = (t, a, b, sz, col = '#3a2a1a', rot = 0) => { const [x, y] = P(a, b); g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${W * sz}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = W * 0.008; g.strokeStyle = 'rgba(255,250,235,0.8)'; g.strokeText(t, 0, 0); g.fillStyle = col; g.fillText(t, 0, 0); g.restore(); };
  lab('NORDSEE', 0.3, 0.07, 0.035, '#fff'); lab('RHEIN', 0.1, 0.5, 0.034, '#1a4a8a', -1.35); lab('WESER', 0.53, 0.66, 0.03, '#1a4a8a', -1.4); lab('ELBE', 0.84, 0.47, 0.042, '#1a4a8a', 1.0);
  lab('GERMANIEN', 0.6, 0.86, 0.05, '#3a2a1a'); if (mode !== 'route') lab('ROM', 0.06, 0.82, 0.045, '#a8191f', -0.2);
  const arrow = (pts, p, col, dash) => { const n = pts.length - 1, pp = clamp(p) * n; if (pp <= 0) return; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = W * 0.014; g.lineCap = 'round'; if (dash) g.setLineDash([W * 0.025, W * 0.02]); g.beginPath(); let hx, hy, ax, ay;
    for (let i = 0; i <= Math.floor(pp) && i <= n; i++) { const [x, y] = P(...pts[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    const fi = Math.min(n - 1, Math.floor(pp)), fr = pp - fi; [ax, ay] = P(...pts[fi]); const [bx, by] = P(...pts[fi + 1]); hx = ax + (bx - ax) * Math.min(1, fr); hy = ay + (by - ay) * Math.min(1, fr); g.lineTo(hx, hy); g.stroke(); g.setLineDash([]);
    const an = Math.atan2(by - ay, bx - ax); g.save(); g.translate(hx, hy); g.rotate(an); g.beginPath(); g.moveTo(W * 0.035, 0); g.lineTo(-W * 0.015, -W * 0.028); g.lineTo(-W * 0.015, W * 0.028); g.closePath(); g.fill(); g.restore(); };
  if (mode === 'conquer') { lab('9 N. CHR.', 0.78, 0.2, 0.05, '#a8191f'); arrow([[0.2, 0.62], [0.42, 0.52], [0.62, 0.46], [0.76, 0.45]], prog, '#d62828');
    if (prog > 0.95) { const [x, y] = P(0.79, 0.45); g.strokeStyle = '#d62828'; g.lineWidth = W * 0.008; g.beginPath(); g.arc(x, y, W * (0.05 + 0.01 * Math.sin(T * 6)), 0, 7); g.stroke(); } }
  if (mode === 'route') { const [cx, cy] = P(0.49, 0.44); g.fillStyle = '#a8191f'; g.beginPath(); g.moveTo(cx, cy - W * 0.035); g.lineTo(cx + W * 0.035, cy + W * 0.02); g.lineTo(cx - W * 0.035, cy + W * 0.02); g.closePath(); g.fill(); lab('SOMMERLAGER', 0.62, 0.38, 0.03, '#a8191f');
    arrow([[0.47, 0.47], [0.33, 0.53], [0.2, 0.58]], 1, 'rgba(90,80,70,0.55)', true); lab('GEPLANT', 0.32, 0.6, 0.026, 'rgba(70,60,50,0.8)');
    arrow([[0.47, 0.42], [0.42, 0.34], [0.35, 0.32], [0.3, 0.38]], prog, '#d62828');
    if (prog >= 1) { const [tx, ty] = P(0.29, 0.4); const kk = backOut(clamp((T % 100) * 0 + 1)); g.save(); g.translate(tx, ty); g.fillStyle = '#d62828'; g.beginPath(); g.arc(0, 0, W * 0.045, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = W * 0.008; g.beginPath(); g.moveTo(-W * 0.022, -W * 0.022); g.lineTo(W * 0.022, W * 0.022); g.moveTo(W * 0.022, -W * 0.022); g.lineTo(-W * 0.022, W * 0.022); g.stroke(); g.restore(); lab('FALLE!', 0.29, 0.29, 0.045, '#d62828'); } }
  if (mode === 'retreat') { arrow([[0.74, 0.45], [0.55, 0.47], [0.36, 0.5], [0.22, 0.52]], prog, '#d62828', true); if (prog > 0.6) { const [x, y] = P(0.84, 0.47); const kk = clamp((prog - 0.6) * 3); g.strokeStyle = '#d62828'; g.lineWidth = W * 0.014; g.beginPath(); g.moveTo(x - W * 0.07 * kk, y - W * 0.05 * kk); g.lineTo(x + W * 0.07 * kk, y + W * 0.05 * kk); g.moveTo(x + W * 0.07 * kk, y - W * 0.05 * kk); g.lineTo(x - W * 0.07 * kk, y + W * 0.05 * kk); g.stroke(); }
    if (prog >= 1) lab('GRENZE: RHEIN', 0.3, 0.72, 0.04, '#a8191f', -0.2); }
  g.restore(); g.restore(); }
function bubble2(g, W, H, lines, t, x = 0.5, y = 0.22, col = '#d62828') { const k = clamp(t * 5); if (k <= 0) return; g.save(); g.translate(W * x, H * y); g.rotate(-0.05); g.scale(backOut(k), backOut(k)); const fs = W * 0.07; g.font = `900 ${fs}px "Inter Display"`; const tw = Math.max(...lines.map(l => g.measureText(l).width)); const bw = tw + W * 0.1, bh = fs * 1.25 * lines.length + W * 0.06;
  g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = W * 0.008; g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, W * 0.05); g.fill(); g.stroke(); g.beginPath(); g.moveTo(W * 0.06, bh / 2 - 2); g.lineTo(W * 0.13, bh / 2 + W * 0.09); g.lineTo(W * 0.15, bh / 2 - 2); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { g.fillStyle = i === lines.length - 1 ? col : '#111'; g.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.25 + 4); }); g.restore(); }
function bigQuote(g, W, H, rows, t) { rows.forEach(([txt, col, d, sz], i) => { const k = clamp((t - d) * 4); if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(W / 2, H * (0.13 + i * 0.075)); const sc = 1.35 - 0.35 * (1 - Math.pow(1 - k, 3)); g.scale(sc, sc); g.font = `900 ${W * (sz ?? 0.072)}px "Inter Display"`; const tw = g.measureText(txt).width; if (tw > W * 0.9) { const f = W * 0.9 / tw; g.scale(f, f); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = W * 0.016; g.strokeStyle = '#000'; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); }); }
function eyesGlow(s, pts) { const m = L.mat(0xffe27a, { e: 0xffd040, ei: 2.5 }); const ps = pts.map(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, y, z); s.add(g); for (const sx of [-1, 1]) L.mesh(L.sph(0.045, 8), m, sx * 0.09, 0, 0, g).scale.y = 0.6; return g; });
  return T => ps.forEach((g, i) => { const b = (T * 0.8 + i * 0.37) % 2.3; g.visible = b > 0.15; g.scale.y = b > 0.15 && b < 0.25 ? 0.2 : 1; }); }
function akimbo(c) { c.arms[0].sh.rotation.set(0, 0, -0.65); c.arms[0].el.rotation.set(0, 0, 1.7); c.arms[1].sh.rotation.set(0, 0, 0.65); c.arms[1].el.rotation.set(0, 0, -1.7); }
function aim3(ctx, v) { const p = v.clone().project(ctx.camera); return [(p.x + 1) / 2, (1 - p.y) / 2]; }

// ================= VIDEO 11 – Die 300 bei den Thermopylen (480 v. Chr.) =================
const HOPT = {};
function hoplonTex(k = 0) { const cols = [['#b8862e', '#a8191f', 'L'], ['#b8862e', '#1f3a6b', 'O'], ['#b8862e', '#2a6a3a', 'S'], ['#c09040', '#6a2a6a', 'O']][k % 4];
  return HOPT[k % 4] || (HOPT[k % 4] = L.canvasTex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w * 0.4, h * 0.4, 10, w / 2, h / 2, w * 0.6); r.addColorStop(0, '#e8c070'); r.addColorStop(1, cols[0]); g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7a5418'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, 118, 0, 7); g.stroke(); g.fillStyle = cols[1]; g.strokeStyle = cols[1]; g.lineWidth = 26; g.lineCap = 'round';
    if (cols[2] === 'L') { g.beginPath(); g.moveTo(w * 0.74, h * 0.28); g.lineTo(w * 0.24, h / 2); g.lineTo(w * 0.74, h * 0.72); g.stroke(); }
    else if (cols[2] === 'S') { g.beginPath(); g.arc(w / 2, h / 2, 46, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 60, h / 2 + Math.sin(a) * 60); g.lineTo(w / 2 + Math.cos(a) * 90, h / 2 + Math.sin(a) * 90); g.stroke(); } }
    else { g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.stroke(); } })); }
function hoplon(k = 0) { const g = new THREE.Group(); const face = new THREE.MeshStandardMaterial({ map: hoplonTex(k), metalness: 0.55, roughness: 0.38, envMapIntensity: 1.0 }); const d = new THREE.Mesh(L.cyl(0.46, 0.46, 0.06, 32), [bronzeM(), face, face]); d.rotation.x = Math.PI / 2; d.castShadow = true; g.add(d);
  const rim = L.mesh(new THREE.TorusGeometry(0.46, 0.035, 8, 32), bronzeM(), 0, 0, 0.02, g); return g; }
function spartan(s, i, x, z, ry = 0, o = {}) { const sk = SKINS[(i + 1) % 5]; const cl = o.cloak ?? 0xb3202a;
  const c = guy(s, { skin: sk, shirt: 0xb3202a, sleeve: sk, pants: sk, hair: o.hair ?? [0x2a1a10, 0x5a3a22, 0x1d1d1d][i % 3], shoes: 0x5a3a1e, mustache: false, collar: false, ...(o.P || {}) }, x, 0, z, ry);
  c.torso.material = bronzeM(); tunicSkirt(c, o.tunic ?? 0xb3202a); cloak(c, cl); if (o.beard !== false) { const b = beard(c, o.hair ?? [0x2a1a10, 0x5a3a22, 0x1d1d1d][i % 3], 0.8); b.position.y = -0.36; }
  for (const l of c.legs) L.mesh(L.cyl(0.11, 0.1, 0.3, 16), bronzeM(), 0, -0.15, 0.01, l.knee);
  if (o.helm !== false) c.helm = galea(c, { gold: true, crest: o.crest ?? 'mohawk', col: o.crestCol ?? 0xc8202a });
  if (o.shield !== false) { c.shield = hoplon(o.sym ?? 0); c.g.add(c.shield); hopSide(c); }
  if (o.spear !== false) { c.sp = spear(2.6); c.hs = holdSpear(c, c.sp); }
  return c; }
function hopSide(c) { c.shield.position.set(-0.5, 1.0, 0.1); c.shield.rotation.set(0, -1.2, 0); }
function hopFront(c, k = 1) { c.shield.position.set(-0.5 + 0.42 * k, 1.0 + 0.05 * k, 0.1 + 0.42 * k); c.shield.rotation.set(0, -1.2 * (1 - k), 0); }
function spearFwd(c) { c.arms[1].sh.rotation.set(-1.2, 0, 0.25); c.arms[1].el.rotation.x = -0.2; c.hs && c.hs(Math.PI / 2 - 0.1); }
function spearUp(c) { c.arms[1].sh.rotation.set(-0.35, 0, 0.15); c.arms[1].el.rotation.x = -1.1; c.hs && c.hs(); }
function leonidasC(s, x, z, ry = 0, o = {}) { const c = spartan(s, 0, x, z, ry, { hair: 0x2a1a10, crest: 'mohawk', crestCol: 0xf2eee4, ...o }); return c; }
const PCOL = [0x6a2a8a, 0xd8a020, 0x1f5a9a, 0x2a8a6a, 0xc84a2a, 0x8a2a4a];
function tiara(c, col = 0xd8c8a0, tall = 0.32) { const h = new THREE.Group(); h.position.set(0, 0.2, -0.02); c.head.add(h); const m = L.mat(col, { fab: true, r: 0.9 }); L.mesh(L.cyl(0.33, 0.36, tall, 24), m, 0, tall / 2, 0, h); L.mesh(L.sph(0.33, 20), m, 0, tall, 0, h).scale.y = 0.4; for (const sx of [-1, 1]) { const f = L.mesh(L.box(0.08, 0.3, 0.22), m, sx * 0.34, -0.2, 0.0, h); } return h; }
let WICKT = null;
function wickerTex() { return WICKT || (WICKT = L.canvasTex(128, 192, (g, w, h) => { g.fillStyle = '#b89a5a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = y / 8 % 2 ? 'rgba(90,60,20,0.35)' : 'rgba(255,240,200,0.2)'; g.fillRect(0, y, w, 4); } for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(80,50,20,0.4)'; g.fillRect(x, 0, 3, h); } g.strokeStyle = '#6a4a20'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); })); }
function wicker() { const g = new THREE.Group(); L.mesh(L.box(0.62, 0.95, 0.05), new THREE.MeshStandardMaterial({ map: wickerTex(), roughness: 0.9 }), 0, 0, 0, g); return g; }
function persian(s, i, x, z, ry = 0, o = {}) { const sk = [0xd9a07a, 0xc68a5e, 0xe2a77f, 0xb07a50][i % 4]; const rc = o.robe ?? PCOL[i % PCOL.length]; const pc = o.pants ?? PCOL[(i + 2) % PCOL.length];
  const c = guy(s, { skin: sk, shirt: rc, sleeve: rc, pants: pc, dress: rc, hair: 0x1d1410, shoes: 0x6a4a2a, mustache: false, collar: false }, x, 0, z, ry);
  const b = beard(c, 0x1d1410, 0.85); b.scale.y *= 1.25; b.position.y = -0.4; longHair(c, 0x1d1410, 0.12); c.hat = tiara(c, o.hat ?? [0xd8c8a0, 0xe8e0d0, 0xc8b080][i % 3], o.tall ?? 0.28);
  L.mesh(L.cyl(0.265, 0.265, 0.07, 24), L.mat(o.belt ?? 0xd8a020, { m: 0.5, r: 0.4 }), 0, 0.82, 0, c.g).scale.z = 0.82;
  if (o.shield !== false) { c.shield = wicker(); c.g.add(c.shield); c.shield.position.set(-0.42, 0.95, 0.15); c.shield.rotation.set(0, -1.1, 0); }
  if (o.spear !== false) { c.sp = spear(1.9); c.hs = holdSpear(c, c.sp); if (o.imm) L.mesh(L.sph(0.07, 12), gold(), 0, 0, 0, c.sp); }
  if (o.bow) { const bw = new THREE.Group(); const ar = L.mesh(new THREE.TorusGeometry(0.5, 0.02, 6, 24, Math.PI * 0.8), woodM(), 0, 0, 0, bw); ar.rotation.z = Math.PI * 0.6; c.arms[0].hand.add(bw); bw.rotation.set(0, Math.PI / 2, 0); c.bow = bw; }
  return c; }
function immortal(s, i, x, z, ry = 0) { return persian(s, i, x, z, ry, { robe: [0xe8d070, 0x2a4a9a, 0xe8e0d0][i % 3], pants: 0x5a2a6a, hat: 0xf2eee4, belt: 0xe0b84a, imm: true, tall: 0.22 }); }
function xerxesC(s, x, z, ry = 0) { const c = guy(s, { skin: 0xd9a07a, shirt: 0x5a1a7a, sleeve: 0x5a1a7a, pants: 0x5a1a7a, dress: 0x5a1a7a, hair: 0x140c08, mustache: false, collar: false, shoes: 0xd8a020, belly: true }, x, 0, z, ry);
  const b = beard(c, 0x140c08, 1.0); b.scale.y *= 1.6; b.position.y = -0.46; longHair(c, 0x140c08, 0.2); const cr = new THREE.Group(); cr.position.set(0, 0.22, -0.01); c.head.add(cr); L.mesh(L.cyl(0.34, 0.3, 0.38, 24), gold(), 0, 0.19, 0, cr); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; L.mesh(L.box(0.08, 0.12, 0.04), gold(), Math.sin(a) * 0.33, 0.44, Math.cos(a) * 0.33, cr).rotation.y = a; }
  L.mesh(L.sph(0.05, 10), L.mat(0xd62828, { r: 0.2, phys: true, cc: 1 }), 0, 0.22, 0.33, cr); L.mesh(L.box(0.12, 0.95, 0.05), gold(), 0, 0.95, 0.3, c.g); return c; }
function throne() { const g = new THREE.Group(); const gm = gold(); L.mesh(L.box(1.1, 0.12, 0.8), gm, 0, 0.58, 0, g); L.mesh(L.box(1.1, 1.2, 0.1), gm, 0, 1.2, -0.38, g); for (const sx of [-1, 1]) { L.mesh(L.box(0.1, 0.4, 0.8), gm, sx * 0.55, 0.8, 0, g); L.mesh(L.box(0.1, 0.58, 0.1), gm, sx * 0.5, 0.29, 0.35, g); L.mesh(L.box(0.1, 0.58, 0.1), gm, sx * 0.5, 0.29, -0.35, g); }
  L.mesh(L.box(0.9, 0.1, 0.7), L.mat(0x8a1a3a, { fab: true }), 0, 0.68, 0, g); return g; }
let ROCKT = null, SANDT2 = null;
function rockTex() { return ROCKT || (ROCKT = L.canvasTex(512, 512, (g, w, h) => { const r = L.mulberry(17); g.fillStyle = '#9a8670'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(70,55,40,${r() * 0.35})` : `rgba(210,195,170,${r() * 0.3})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6); } g.strokeStyle = 'rgba(50,40,30,0.5)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 40; y += r() * 30; g.lineTo(x, y); } g.stroke(); } }, 4)); }
function sandTex2() { return SANDT2 || (SANDT2 = L.canvasTex(512, 512, (g, w, h) => { const r = L.mulberry(19); g.fillStyle = '#c8aa7a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(140,110,70,${r() * 0.3})` : `rgba(240,220,180,${r() * 0.3})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(110,100,90,${0.4 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4, r() * 3, 0, 7); g.fill(); } }, 30)); }
function passSet(s, o = {}) { const ev = o.evening; s.background = o.night ? L.skyTex('#070b16', '#121a2c', '#1c2436') : ev ? L.skyTex('#2b2a6b', '#e3735a', '#ffc27a') : L.skyTex('#2f7ad8', '#8cc4f2', '#f4e8d0');
  s.fog = new THREE.Fog(o.night ? 0x101624 : ev ? 0xe8a070 : 0xdce8f0, o.f0 ?? 30, o.f1 ?? 260);
  lights(s, { dir: o.dir ?? (ev ? [8, 4, -3] : [8, 10, 4]), sr: o.sr ?? 9, target: o.target ?? V(0, 0, 0), sunSprite: false, sun: o.night ? 0x8aa0d0 : ev ? 0xffb070 : 0xfff0d6, si: o.night ? 0.5 : ev ? 2.0 : 2.5, hi: o.night ? 0.4 : 1.0, sky: o.night ? 0x4a5a7a : 0xcfe6ff, ground: 0x8a7a5a });
  const wt = L.makeWater(o.night ? 0x1a2a4a : 0x2a6a9a); wt.position.y = -0.4; s.add(wt);
  const land = L.mesh(L.box(60, 1, 600), new THREE.MeshStandardMaterial({ map: sandTex2(), roughness: 1 }), -26.5, -0.5, -100, s); land.castShadow = false; land.receiveShadow = true;
  const sl = L.mesh(new THREE.PlaneGeometry(3, 600), new THREE.MeshStandardMaterial({ map: sandTex2(), roughness: 1 }), 4.3, -0.22, -100, s); sl.rotation.set(-Math.PI / 2, 0.15, 0); sl.castShadow = false; sl.receiveShadow = true;
  const r = L.mulberry(o.seed ?? 3); const n = o.rocks ?? 320; const rk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.95 }), n); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), P = V(), E = new THREE.Euler(), C = new THREE.Color();
  for (let i = 0; i < n; i++) { const x = -(o.cliffX ?? 4.5) - r() * 22, z = 25 - r() * 200; const h = Math.max(0.5, (-x - (o.cliffX ?? 4.5)) * 1.6 + r() * 4); const sc = 1.5 + r() * 3.5; M.compose(P.set(x, h * 0.5 + r() * h * 0.6, z), Q.setFromEuler(E.set(r() * 3, r() * 3, r() * 3)), S.set(sc, sc * (1 + h * 0.08), sc)); rk.setMatrixAt(i, M); rk.setColorAt(i, C.setHSL(0.08, 0.2, 0.45 + r() * 0.2)); }
  rk.castShadow = true; rk.receiveShadow = true; s.add(rk); if (rk.instanceColor) rk.instanceColor.needsUpdate = true;
  mountains(s, 260, 14, 0x8a7a68, 9, false);
  const bn = 60; const bush = new THREE.InstancedMesh(L.sph(1, 10), L.mat(0xffffff, { r: 1, fab: true }), bn); for (let i = 0; i < bn; i++) { const x = -(o.cliffX ?? 4.5) - r() * 6, z = 20 - r() * 120; const sc = 0.4 + r() * 0.7; M.compose(P.set(x, sc * 0.4 + Math.max(0, (-x - 4.5) * 1.2), z), Q.identity(), S.set(sc * 1.3, sc * 0.8, sc * 1.3)); bush.setMatrixAt(i, M); bush.setColorAt(i, C.setHSL(0.25, 0.35, 0.25 + r() * 0.1)); } s.add(bush); if (bush.instanceColor) bush.instanceColor.needsUpdate = true;
  if (o.wall !== undefined) { const wm = new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.95, color: 0xd8d0c0 }); for (let k = 0; k < 14; k++) { const x = -4.4 + k * 0.62; if (Math.abs(x) < 1.0) continue; L.mesh(L.box(0.6, 1.3 + Math.sin(k * 2.1) * 0.2, 0.9), wm, x, 0.65, o.wall, s); } }
  return {}; }
function persianInst(s, pts, o = {}) { const n = pts.length; const mk = (geo, m, k = 1) => { const im = new THREE.InstancedMesh(geo, m, n * k); im.castShadow = true; im.receiveShadow = true; s.add(im); return im; };
  const body = mk(L.cap(0.28, 0.5), L.mat(0xffffff, { fab: true })), head = mk(L.sph(0.33, 14), L.mat(0xd09a72, { r: 0.5 })), hat = mk(L.cyl(0.3, 0.33, 0.32, 14), L.mat(0xffffff, { fab: true })), brd = mk(L.sph(0.2, 10), L.mat(0x1d1410, { r: 0.9 })), sh = mk(L.box(0.6, 0.95, 0.06), new THREE.MeshStandardMaterial({ map: wickerTex(), roughness: 0.9 })), sp = mk(L.cyl(0.02, 0.02, 2.1, 6), woodM()), legs = mk(L.cap(0.1, 0.55), L.mat(0xffffff, { fab: true }), 2);
  const C = new THREE.Color(); pts.forEach((p, i) => { const rc = (o.imm ? [0xe8d070, 0x2a4a9a, 0xe8e0d0] : PCOL)[i % (o.imm ? 3 : PCOL.length)]; body.setColorAt(i, C.setHex(rc)); hat.setColorAt(i, C.setHex(o.imm ? 0xf2eee4 : [0xd8c8a0, 0xe8e0d0, 0xc8b080][i % 3])); for (let k = 0; k < 2; k++) legs.setColorAt(i * 2 + k, C.setHex(PCOL[(i + 2) % PCOL.length])); });
  [body, hat, legs].forEach(im => im.instanceColor.needsUpdate = true);
  const parts = [[body, V(0, 1.0, 0), V(1, 1, 0.82)], [head, V(0, 1.62, 0.02), V(1, 1.05, 0.95)], [hat, V(0, 1.95, 0), V(1, 1, 1)], [brd, V(0, 1.4, 0.2), V(1, 1.2, 0.8)], [sh, o.front ? V(-0.05, 1.0, 0.42) : V(-0.42, 0.95, 0.12), V(1, 1, 1)], [sp, o.fwd ? V(0.35, 1.25, 0.6) : V(0.38, 1.25, 0.05), V(1, 1, 1)]];
  const M = new THREE.Matrix4(), B = new THREE.Matrix4(), Lm = new THREE.Matrix4(), Q = new THREE.Quaternion(), Qs = new THREE.Quaternion(), E = new THREE.Euler(), S1 = V(1, 1, 1), P = V();
  const set = (T, march = 1, dz = 0, dx = 0, fn) => { pts.forEach((p, i) => { let px = p[0] + dx, pz = p[1] + dz, py = 0, rx = 0; if (fn) { const r = fn(i, p); if (r) { px = r[0] ?? px; pz = r[1] ?? pz; py = r[2] ?? 0; rx = r[3] ?? 0; } }
      const bob = Math.abs(Math.sin(T * 8 + i * 1.7)) * 0.05 * march; B.compose(P.set(px, bob + py, pz), Q.setFromEuler(E.set(rx, p[2] ?? 0, 0)), S1);
      parts.forEach(([im, off, sc], j) => { Lm.compose(off, j === 4 && !o.front ? Qs.setFromEuler(E.set(0, -1.1, 0)) : j === 5 && o.fwd ? Qs.setFromEuler(E.set(Math.PI / 2 - 0.15, 0, 0)) : Qs.identity(), sc); M.multiplyMatrices(B, Lm); im.setMatrixAt(i, M); });
      for (let k = 0; k < 2; k++) { const sw = Math.sin(T * 8 + i * 1.7 + k * Math.PI) * 0.45 * march; Lm.compose(V(k ? 0.12 : -0.12, 0.42, Math.sin(sw) * 0.2), Qs.setFromEuler(E.set(sw, 0, 0)), S1); M.multiplyMatrices(B, Lm); legs.setMatrixAt(i * 2 + k, M); } });
    [body, head, hat, brd, sh, sp, legs].forEach(im => im.instanceMatrix.needsUpdate = true); };
  set(0, 0); return { set, pts }; }
function crowdPts(n, x0, x1, z0, z1, ry = 0, seed = 5, minD = 0.95) { const r = L.mulberry(seed); const out = []; let t = 0; while (out.length < n && t < n * 40) { t++; const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (out.some(p => Math.hypot(p[0] - x, p[1] - z) < minD)) continue; out.push([x, z, ry + (r() - 0.5) * 0.3]); } return out; }
function arrowMesh() { const g = new THREE.Group(); L.mesh(L.cyl(0.012, 0.012, 0.8, 5), woodM(), 0, 0.4, 0, g); L.mesh(new THREE.ConeGeometry(0.025, 0.08, 5), metal(), 0, 0.84, 0, g); for (let k = 0; k < 3; k++) { const f = L.mesh(L.box(0.004, 0.1, 0.05), L.mat(0xe8e0d0), 0, 0.06, 0, g); f.rotation.y = k * 2.1; f.position.set(Math.sin(k * 2.1) * 0.02, 0.06, Math.cos(k * 2.1) * 0.02); } return g; }
function arrowCloud(s, n = 700, c = V(0, 14, -10), area = [30, 6, 40], dir = V(0, -0.15, 1)) { const im = new THREE.InstancedMesh(L.cyl(0.03, 0.03, 1.0, 4), L.mat(0x2a2016, { r: 0.9 }), n); im.castShadow = true; s.add(im); const r = L.mulberry(55); const base = Array.from({ length: n }, () => [r() - 0.5, r() - 0.5, r()]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()), S = V(1, 1, 1), P = V();
  return (T, k = 1) => { im.visible = k > 0; base.forEach((b, i) => { const z = ((b[2] + T * 0.25) % 1 - 0.5) * area[2]; P.set(c.x + b[0] * area[0], c.y + b[1] * area[1] + z * dir.y, c.z + z); M.compose(P, Q, S.setScalar(k)); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; }; }
function trireme(o = {}) { const g = new THREE.Group(); const hm = L.mat(o.hull ?? 0x5a3a22, { r: 0.6 }); const hull = L.mesh(L.cap(0.9, 9), hm, 0, 0.5, 0, g); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.55);
  L.mesh(L.box(1.6, 0.12, 9.4), L.mat(0x8a6a42, { r: 0.7 }), 0, 0.98, 0, g); const ram = L.mesh(new THREE.ConeGeometry(0.22, 1.2, 10), bronzeM(), 0, 0.15, 5.6, g); ram.rotation.x = Math.PI / 2;
  for (const sx of [-1, 1]) { const e = L.mesh(L.sph(0.2, 14), L.mat(0xffffff, { r: 0.3 }), sx * 0.62, 0.75, 4.3, g); e.scale.set(0.3, 1, 1.4); L.mesh(L.sph(0.1, 10), L.mat(0x111111), sx * 0.7, 0.75, 4.35, g).scale.set(0.3, 1, 1); }
  const stern = L.mesh(L.cyl(0.08, 0.18, 1.6, 8), hm, 0, 1.6, -5.2, g); stern.rotation.x = 0.7;
  L.mesh(L.cyl(0.07, 0.08, 5.5, 8), woodM(), 0, 3.5, 0.4, g); const sail = L.mesh(new THREE.PlaneGeometry(3.4, 2.8, 8, 8), new THREE.MeshStandardMaterial({ map: o.sailTex ?? null, color: o.sail ?? 0xf2eee4, side: THREE.DoubleSide, roughness: 0.9 }), 0, 4.2, 0.5, g);
  L.mesh(L.cyl(0.04, 0.04, 3.8, 6), woodM(), 0, 5.6, 0.48, g).rotation.z = Math.PI / 2;
  const oars = []; for (const sx of [-1, 1]) for (let k = 0; k < 12; k++) { const p = new THREE.Group(); p.position.set(sx * 0.85, 0.7, -3.8 + k * 0.7); g.add(p); const oar = L.mesh(L.cyl(0.025, 0.025, 2.4, 5), L.mat(0xc8a878, { r: 0.7 }), sx * 1.1, -0.4, 0, p); oar.rotation.z = sx * 1.1; oars.push({ p, sx }); }
  g.userData.row = T => oars.forEach(({ p, sx }, i) => { p.rotation.y = sx * Math.sin(T * 3) * 0.35; p.rotation.x = Math.cos(T * 3) * 0.15; }); return g; }
function sailTex(col = '#a8191f', sym = 'L') { return L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f2eee4'; g.fillRect(0, 0, w, h); g.fillStyle = col; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 28, h); g.fillStyle = '#f2eee4'; g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.fill(); g.strokeStyle = col; g.lineWidth = 22; g.lineCap = 'round'; if (sym === 'L') { g.beginPath(); g.moveTo(w * 0.38, h * 0.62); g.lineTo(w / 2, h * 0.36); g.lineTo(w * 0.62, h * 0.62); g.stroke(); } else { g.beginPath(); g.arc(w / 2, h / 2, 34, 0, 7); g.stroke(); } }); }
function greeceMap(g, W, H, k, mode, prog = 1, T = 0) { if (k <= 0) return; const x0 = W * 0.06, y0 = H * 0.1, w = W * 0.88, h = H * 0.47; g.save(); g.globalAlpha = clamp(k * 3); const e = backOut(clamp(k * 2)); g.translate(W / 2, y0 + h / 2); g.scale(e, e); g.translate(-W / 2, -(y0 + h / 2));
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#5a9ad0'; g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.fill(); g.shadowColor = 'transparent'; g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.clip();
  const P = (a, b) => [x0 + a * w, y0 + b * h]; const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.strokeStyle = 'rgba(90,70,40,0.5)'; g.lineWidth = 3; g.stroke(); };
  poly([[0, 0], [0.55, 0], [0.5, 0.12], [0.42, 0.2], [0.4, 0.32], [0.45, 0.42], [0.5, 0.5], [0.44, 0.57], [0.37, 0.55], [0.33, 0.62], [0.38, 0.7], [0.36, 0.82], [0.31, 0.9], [0.22, 0.96], [0.14, 0.86], [0.17, 0.72], [0.1, 0.66], [0, 0.62]], '#e8d6a8');
  poly([[0.55, 0], [1, 0], [1, 0.1], [0.82, 0.13], [0.7, 0.1], [0.6, 0.08]], '#e8d6a8'); poly([[1, 0.16], [0.84, 0.2], [0.8, 0.35], [0.86, 0.5], [0.81, 0.66], [0.9, 0.8], [1, 0.84]], mode === 'invade' ? '#e8b8a0' : '#e8d6a8');
  const r = L.mulberry(8); for (let i = 0; i < 14; i++) { const [x, y] = P(0.55 + r() * 0.22, 0.3 + r() * 0.6); g.fillStyle = '#e8d6a8'; g.beginPath(); g.arc(x, y, W * (0.008 + r() * 0.01), 0, 7); g.fill(); }
  const lab = (t, a, b, sz, col = '#3a2a1a', rot = 0) => { const [x, y] = P(a, b); g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${W * sz}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = W * 0.008; g.strokeStyle = 'rgba(255,250,235,0.8)'; g.strokeText(t, 0, 0); g.fillStyle = col; g.fillText(t, 0, 0); g.restore(); };
  const dot = (a, b, col, rr = 0.016) => { const [x, y] = P(a, b); g.fillStyle = col; g.beginPath(); g.arc(x, y, W * rr, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); };
  lab('GRIECHENLAND', 0.2, 0.42, 0.04); lab('PERSERREICH', 0.92, 0.44, 0.032, '#a8191f', -1.3); lab('ÄGÄIS', 0.65, 0.6, 0.035, '#fff'); dot(0.27, 0.82, '#1f3a6b'); lab('SPARTA', 0.27, 0.87, 0.03); dot(0.43, 0.55, '#1f3a6b'); lab('ATHEN', 0.5, 0.6, 0.03);
  const arrow = (pts, p, col, dash) => { const n = pts.length - 1, pp = clamp(p) * n; if (pp <= 0) return; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = W * 0.014; g.lineCap = 'round'; if (dash) g.setLineDash([W * 0.025, W * 0.02]); g.beginPath(); for (let i = 0; i <= Math.floor(pp) && i <= n; i++) { const [x, y] = P(...pts[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    const fi = Math.min(n - 1, Math.floor(pp)), fr = pp - fi; const [ax, ay] = P(...pts[fi]), [bx, by] = P(...pts[fi + 1]); const hx = ax + (bx - ax) * Math.min(1, fr), hy = ay + (by - ay) * Math.min(1, fr); g.lineTo(hx, hy); g.stroke(); g.setLineDash([]); const an = Math.atan2(by - ay, bx - ax); g.save(); g.translate(hx, hy); g.rotate(an); g.beginPath(); g.moveTo(W * 0.035, 0); g.lineTo(-W * 0.015, -W * 0.028); g.lineTo(-W * 0.015, W * 0.028); g.closePath(); g.fill(); g.restore(); };
  if (mode === 'invade') { lab('480 V. CHR.', 0.2, 0.08, 0.05, '#a8191f'); arrow([[0.9, 0.3], [0.85, 0.12], [0.65, 0.12], [0.48, 0.2], [0.39, 0.34]], prog, '#d62828'); if (prog > 0.95) { dot(0.37, 0.36, '#d62828', 0.022); lab('THERMOPYLEN', 0.25, 0.32, 0.034, '#d62828'); } }
  if (mode === 'salamis') { dot(0.37, 0.36, '#555'); lab('THERMOPYLEN', 0.25, 0.32, 0.03, '#555'); arrow([[0.39, 0.37], [0.43, 0.48], [0.42, 0.55]], prog, '#d62828', true); if (prog > 0.9) { const [x, y] = P(0.41, 0.585); g.fillStyle = '#2a8a4a'; g.beginPath(); g.arc(x, y, W * (0.035 + 0.006 * Math.sin(T * 6)), 0, 7); g.fill(); lab('SALAMIS', 0.55, 0.52, 0.04, '#1a5a2a'); } }
  g.restore(); g.restore(); }
function passMap(g, W, H, k, prog = 1, T = 0) { if (k <= 0) return; const x0 = W * 0.08, y0 = H * 0.1, w = W * 0.84, h = H * 0.45; g.save(); g.globalAlpha = clamp(k * 3); const e = backOut(clamp(k * 2)); g.translate(W / 2, y0 + h / 2); g.scale(e, e); g.translate(-W / 2, -(y0 + h / 2));
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#5a9ad0'; g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.fill(); g.shadowColor = 'transparent'; g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.clip();
  const P = (a, b) => [x0 + a * w, y0 + b * h]; g.fillStyle = '#a08a6a'; g.beginPath(); g.moveTo(...P(0, 0)); g.lineTo(...P(0.58, 0)); g.bezierCurveTo(...P(0.5, 0.35), ...P(0.58, 0.65), ...P(0.5, 1)); g.lineTo(...P(0, 1)); g.closePath(); g.fill();
  g.fillStyle = '#d8c090'; g.beginPath(); g.moveTo(...P(0.58, 0)); g.lineTo(...P(0.68, 0)); g.bezierCurveTo(...P(0.6, 0.35), ...P(0.68, 0.65), ...P(0.6, 1)); g.lineTo(...P(0.5, 1)); g.bezierCurveTo(...P(0.58, 0.65), ...P(0.5, 0.35), ...P(0.58, 0)); g.fill();
  const r = L.mulberry(4); for (let i = 0; i < 50; i++) { const [x, y] = P(r() * 0.45, r()); g.fillStyle = `rgba(90,70,50,${0.3 + r() * 0.3})`; g.beginPath(); g.moveTo(x, y - W * 0.03); g.lineTo(x + W * 0.03, y + W * 0.02); g.lineTo(x - W * 0.03, y + W * 0.02); g.fill(); }
  const lab = (t, a, b, sz, col = '#3a2a1a', rot = 0) => { const [x, y] = P(a, b); g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${W * sz}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = W * 0.008; g.strokeStyle = 'rgba(255,250,235,0.8)'; g.strokeText(t, 0, 0); g.fillStyle = col; g.fillText(t, 0, 0); g.restore(); };
  lab('BERGE', 0.22, 0.12, 0.04); lab('MEER', 0.85, 0.5, 0.045, '#fff');
  const [sx, sy] = P(0.6, 0.45); g.fillStyle = '#1f3a6b'; g.beginPath(); g.roundRect(sx - W * 0.05, sy - W * 0.02, W * 0.1, W * 0.04, W * 0.02); g.fill(); lab('SPARTANER', 0.6, 0.38, 0.03, '#1f3a6b');
  const arrow = (pts, p, col, dash) => { const n = pts.length - 1, pp = clamp(p) * n; if (pp <= 0) return; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = W * 0.016; g.lineCap = 'round'; if (dash) g.setLineDash([W * 0.025, W * 0.02]); g.beginPath(); for (let i = 0; i <= Math.floor(pp) && i <= n; i++) { const [x, y] = P(...pts[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    const fi = Math.min(n - 1, Math.floor(pp)), fr = pp - fi; const [ax, ay] = P(...pts[fi]), [bx, by] = P(...pts[fi + 1]); const hx = ax + (bx - ax) * Math.min(1, fr), hy = ay + (by - ay) * Math.min(1, fr); g.lineTo(hx, hy); g.stroke(); g.setLineDash([]); const an = Math.atan2(by - ay, bx - ax); g.save(); g.translate(hx, hy); g.rotate(an); g.beginPath(); g.moveTo(W * 0.04, 0); g.lineTo(-W * 0.018, -W * 0.032); g.lineTo(-W * 0.018, W * 0.032); g.closePath(); g.fill(); g.restore(); };
  arrow([[0.6, 0.98], [0.6, 0.55]], 1, '#d62828'); lab('PERSER', 0.72, 0.9, 0.035, '#d62828');
  arrow([[0.48, 0.95], [0.3, 0.75], [0.22, 0.45], [0.3, 0.18], [0.5, 0.1], [0.6, 0.3]], prog, '#d62828', true); if (prog > 0.3) lab('GEHEIMER WEG', 0.18, 0.6, 0.032, '#d62828', -1.3);
  g.restore(); g.restore(); }
function torch(c) { const g = new THREE.Group(); L.mesh(L.cyl(0.03, 0.035, 0.7, 6), woodM(), 0, 0.35, 0, g); c.arms[1].hand.add(g); g.position.set(0, -0.15, 0.05); const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.position.y = 0.8; f.scale.set(0.35, 0.6, 1); g.add(f); const pl = new THREE.PointLight(0xff9a40, 4, 6, 1.6); pl.position.y = 0.8; g.add(pl); return T => { f.scale.set(0.33 + Math.sin(T * 15) * 0.03, 0.6 + Math.sin(T * 21) * 0.08, 1); g.rotation.x = -(c.arms[1].sh.rotation.x + c.arms[1].el.rotation.x); }; }
function coinBag() { const g = new THREE.Group(); L.mesh(L.sph(0.16, 16), L.mat(0x8a6a3a, { fab: true }), 0, 0, 0, g).scale.set(1, 1.1, 1); L.mesh(L.cyl(0.05, 0.08, 0.08, 10), L.mat(0x8a6a3a, { fab: true }), 0, 0.17, 0, g); for (let i = 0; i < 4; i++) L.mesh(L.cyl(0.04, 0.04, 0.01, 12), gold(), -0.04 + i * 0.03, 0.12, 0.08, g).rotation.x = 1.2; return g; }
function stele() { const g = new THREE.Group(); const m = L.mat(0xe0d8c8, { r: 0.6 }); L.mesh(L.box(1.6, 0.3, 1.0), m, 0, 0.15, 0, g); L.mesh(L.box(1.1, 1.8, 0.35), m, 0, 1.2, 0, g); const hm = helmet({ gold: true, crest: 'long' }); hm.position.set(0, 2.15, 0); g.add(hm); const sh = hoplon(0); sh.position.set(0, 1.25, 0.2); sh.scale.setScalar(0.85); g.add(sh); return g; }

// ================= VIDEO 12 – Hannibal über die Alpen (218 v. Chr.) =================
// ---- the elephant (cartoon, faces +z)
function elephant(o = {}) {
  const g = new THREE.Group(); const col = o.col ?? 0x8e939c; const m = L.mat(col, { r: 0.75, phys: true, sheen: 0.35, sheenC: 0xd8e0ea });
  const pink = L.mat(0xd8a0a0, { r: 0.8 }); const rig = new THREE.Group(); g.add(rig);
  const body = L.mesh(L.sph(1, 32), m, 0, 2.05, -0.1, rig); body.scale.set(1.05, 0.95, 1.4);
  const head = new THREE.Group(); head.position.set(0, 2.55, 1.3); rig.add(head);
  L.mesh(L.sph(0.72, 32), m, 0, 0, 0, head).scale.set(1, 1.02, 0.95);
  L.mesh(L.sph(0.42, 20), m, 0, -0.33, 0.42, head).scale.set(1, 1, 0.9);
  const ears = [-1, 1].map(sx => { const e = new THREE.Group(); e.position.set(sx * 0.5, 0.05, -0.12); head.add(e);
    const ea = L.mesh(L.sph(0.62, 24), m, sx * 0.42, -0.12, 0, e); ea.scale.set(0.78, 1.0, 0.12);
    const ei = L.mesh(L.sph(0.5, 20), pink, sx * 0.42, -0.12, 0.05, e); ei.scale.set(0.72, 0.9, 0.08); e.userData.sx = sx; return e; });
  const eyes = [], pupils = [], brows = [];
  for (const sx of [-1, 1]) { const ew = L.mesh(L.sph(0.15, 20), L.mat(0xffffff, { r: 0.2, phys: true, cc: 1 }), sx * 0.32, 0.16, 0.55, head); ew.scale.set(1, 1.15, 0.6); eyes.push(ew);
    const p = L.mesh(L.sph(0.085, 16), L.mat(0x141414, { r: 0.1, phys: true, cc: 1 }), sx * 0.33, 0.15, 0.63, head); pupils.push(p);
    L.mesh(L.sph(0.025, 8), L.mat(0xffffff, { e: 0xffffff, ei: 1 }), sx * 0.31, 0.19, 0.68, head);
    const b = L.mesh(L.box(0.24, 0.05, 0.05), L.mat(0x4a4e56, { r: 0.8 }), sx * 0.32, 0.36, 0.56, head); brows.push(b); }
  // trunk: chain of segments
  const trunk = []; let par = new THREE.Group(); par.position.set(0, -0.5, 0.62); head.add(par); const N = 9;
  for (let i = 0; i < N; i++) { const r0 = 0.25 - i * 0.017, r1 = 0.25 - (i + 1) * 0.017, len = 0.21; const sg = i ? new THREE.Group() : par; if (i) { sg.position.y = -0.2; par.add(sg); }
    L.mesh(new THREE.CylinderGeometry(r0, r1, len, 16), m, 0, -len / 2, 0, sg); L.mesh(L.sph(r1, 14), m, 0, -len, 0, sg); trunk.push(sg); par = sg; }
  L.mesh(L.sph(0.1, 12), L.mat(0x5a5e66, { r: 0.8 }), 0, -0.22, 0, trunk[N - 1]).scale.y = 0.4;
  for (const sx of [-1, 1]) { const t = L.mesh(new THREE.ConeGeometry(0.075, 0.6, 12), L.mat(0xf4efe2, { r: 0.35, phys: true, cc: 0.5 }), sx * 0.3, -0.62, 0.62, head); t.rotation.x = 1.9; t.rotation.z = sx * -0.15; }
  const legs = []; for (const [sx, sz] of [[-0.58, 0.8], [0.58, 0.8], [-0.58, -0.95], [0.58, -0.95]]) { const hip = new THREE.Group(); hip.position.set(sx, 1.55, sz); rig.add(hip);
    L.mesh(L.cyl(0.34, 0.37, 1.55, 20), m, 0, -0.78, 0, hip); for (let k = -1; k <= 1; k++) L.mesh(L.sph(0.07, 10), L.mat(0xf0e8d8, { r: 0.5 }), k * 0.15, -1.5, 0.32, hip).scale.set(1, 0.8, 0.6); legs.push(hip); }
  const tail = new THREE.Group(); tail.position.set(0, 2.3, -1.45); rig.add(tail); L.mesh(L.cyl(0.04, 0.03, 0.8, 8), m, 0, -0.4, 0, tail); L.mesh(L.sph(0.08, 10), L.mat(0x2a2a2a, { fab: true }), 0, -0.82, 0, tail).scale.y = 1.6; tail.rotation.x = 0.3;
  if (o.blanket !== false) { const bc = o.blanket ?? 0xa8191f; const gb = L.mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.75, 32, 1, true, -1.15, 2.3), L.mat(0xe0b84a, { r: 0.5, m: 0.4, ds: true }), 0, 2.0, -0.15, rig); gb.rotation.set(Math.PI / 2, 0, 0); gb.scale.set(1, 1, 0.92);
    const rb = L.mesh(new THREE.CylinderGeometry(1.115, 1.115, 1.55, 32, 1, true, -1.05, 2.1), L.mat(bc, { fab: true, r: 0.9, ds: true }), 0, 2.0, -0.15, rig); rb.rotation.set(Math.PI / 2, 0, 0); rb.scale.set(1, 1, 0.92); }
  if (o.snow) { const sm = L.mat(0xffffff, { r: 0.6 }); L.mesh(L.sph(0.5, 16), sm, 0, 0.62, -0.05, head).scale.set(1, 0.28, 0.9); L.mesh(L.sph(0.8, 18), sm, 0, 3.0, -0.3, rig).scale.set(1, 0.18, 1.2); }
  let rider = null; if (o.rider) { rider = o.rider; rig.add(rider.g); rider.g.position.set(0, 2.32, 0.6); rider.g.rotation.set(0, 0, 0); }
  const sitRider = () => { if (!rider) return; rider.legs.forEach((l, i) => { l.hip.rotation.set(-1.35, 0, i ? 0.75 : -0.75); l.knee.rotation.x = 1.0; }); };
  const mood = (e = 'happy', k = 1) => { const sc = e === 'scared' || e === 'shock' ? 1.25 : 1; eyes.forEach(ew => ew.scale.set(sc, 1.15 * sc, 0.6)); pupils.forEach((p, i) => p.scale.setScalar(e === 'scared' || e === 'shock' ? 0.7 : 1));
    brows.forEach((b, i) => { const sx = i ? 1 : -1; b.position.y = e === 'scared' || e === 'shock' ? 0.44 : e === 'angry' ? 0.31 : 0.37; b.rotation.z = (e === 'angry' ? 0.45 : e === 'scared' || e === 'sad' ? -0.4 : e === 'happy' ? -0.1 : 0) * sx * k; }); };
  const trunkPose = (base = 0.35, curl = 0.1, sway = 0, T = 0) => trunk.forEach((sg, i) => { sg.rotation.x = i === 0 ? -base : -curl; sg.rotation.z = sway * Math.sin(T * 2 + i * 0.5) * 0.12; });
  const walk = (t, k = 1, sp = 4) => { legs.forEach((l, i) => { const ph = [0, Math.PI, Math.PI, 0][i]; l.rotation.x = Math.sin(t * sp + ph) * 0.32 * k; });
    rig.position.y = Math.abs(Math.sin(t * sp)) * 0.06 * k; rig.rotation.z = Math.sin(t * sp) * 0.03 * k; ears.forEach(e => e.rotation.y = e.userData.sx * (0.35 + Math.sin(t * sp * 0.7) * 0.15)); tail.rotation.z = Math.sin(t * sp * 0.6) * 0.3; sitRider(); };
  const flap = (T, a = 0.2) => ears.forEach(e => e.rotation.y = e.userData.sx * (0.35 + Math.sin(T * 6) * a));
  mood('happy'); trunkPose(); walk(0, 0);
  return { g, rig, head, ears, trunk, legs, tail, mood, trunkPose, walk, flap, sitRider, rider }; }
// ---- Carthaginians
const CSKIN = [0xc68a5e, 0xb07a50, 0xd9a07a, 0x8a5a3a, 0xe2a77f];
const CTEX = {};
function carthTex(k = 0) { k = k % 3; const cols = [['#e8dcc0', '#5a1a6a'], ['#5a1a6a', '#e0b84a'], ['#d8c8a0', '#a8191f']][k];
  return CTEX[k] || (CTEX[k] = L.canvasTex(256, 256, (g, w, h) => { g.fillStyle = cols[0]; g.fillRect(0, 0, w, h); g.strokeStyle = cols[1]; g.lineWidth = 12; g.beginPath(); g.arc(w / 2, h / 2, 116, 0, 7); g.stroke(); g.fillStyle = cols[1];
    // Tanit-like symbol: disc head, bar arms, triangle body
    g.beginPath(); g.arc(w / 2, h * 0.33, 26, 0, 7); g.fill(); g.fillRect(w / 2 - 62, h * 0.43, 124, 16); g.beginPath(); g.moveTo(w / 2, h * 0.44); g.lineTo(w / 2 - 52, h * 0.76); g.lineTo(w / 2 + 52, h * 0.76); g.closePath(); g.fill(); })); }
function carthShield(k = 0) { const g = new THREE.Group(); const face = new THREE.MeshStandardMaterial({ map: carthTex(k), roughness: 0.6, envMapIntensity: 0.6 }); const d = new THREE.Mesh(L.cyl(0.46, 0.46, 0.06, 32), [bronzeM(), face, face]); d.rotation.x = Math.PI / 2; d.castShadow = true; g.add(d);
  L.mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 32), bronzeM(), 0, 0, 0.02, g); return g; }
function carthC(s, i, x, z, ry = 0, o = {}) { const sk = CSKIN[i % 5]; const tc = o.tunic ?? [0x5a1a6a, 0xe8dcc0, 0xa8191f][i % 3];
  const c = guy(s, { skin: sk, shirt: 0xe8dcb8, sleeve: sk, pants: sk, hair: [0x1d1410, 0x2a1a10, 0x140c08][i % 3], shoes: 0x5a3a1e, mustache: false, collar: false, ...(o.P || {}) }, x, 0, z, ry);
  c.torso.material = L.mat(0xe8dcb8, { fab: true, r: 0.8 }); tunicSkirt(c, tc); if (i % 2 === 0 && o.beard !== false) { const b = beard(c, 0x1d1410, 0.75); b.position.y = -0.36; }
  if (o.helm !== false) c.helm = galea(c, { gold: true, crest: 'long', col: o.crestCol ?? [0xf2eee4, 0x5a1a6a, 0xa8191f][i % 3] });
  if (o.shield !== false) { c.shield = carthShield(o.sym ?? i); c.g.add(c.shield); hopSide(c); }
  if (o.spear !== false) { c.sp = spear(2.3); c.hs = holdSpear(c, c.sp); }
  return c; }
function hannibalC(s, x, z, ry = 0, o = {}) {
  if (o.kid) { const c = guy(s, { skin: 0xc68a5e, shirt: 0xf2eee4, sleeve: 0xc68a5e, pants: 0xc68a5e, hair: 0x1d1410, shoes: 0x5a3a1e, mustache: false, collar: false, kid: true, s: 0.68 }, x, 0, z, ry); tunicSkirt(c, 0x5a1a6a); return c; }
  const c = guy(s, { skin: 0xc68a5e, shirt: 0x5a1a6a, sleeve: 0xc68a5e, pants: 0xc68a5e, hair: 0x140c08, shoes: 0x4a2a1a, mustache: false, collar: false }, x, 0, z, ry);
  c.torso.material = bronzeM(); tunicSkirt(c, 0x5a1a6a); cloak(c, 0x6a1a7a); const b = beard(c, 0x140c08, 0.85); b.position.y = -0.36;
  for (const l of c.legs) L.mesh(L.cyl(0.11, 0.1, 0.3, 16), bronzeM(), 0, -0.15, 0.01, l.knee);
  if (o.helm !== false) c.helm = galea(c, { gold: true, crest: 'long', col: 0xf2eee4 });
  if (o.sword) { const sw = new THREE.Group(); L.mesh(L.box(0.06, 0.8, 0.02), metal(), 0, 0.5, 0, sw); L.mesh(L.box(0.22, 0.04, 0.05), gold(), 0, 0.1, 0, sw); L.mesh(L.cyl(0.025, 0.025, 0.14, 8), leatherM(), 0, 0.02, 0, sw); c.arms[1].hand.add(sw); sw.position.y = -0.05; sw.rotation.x = Math.PI; c.sword = sw; }
  return c; }
function hamilcarC(s, x, z, ry = 0) { const c = guy(s, { skin: 0xb07a50, shirt: 0x8a1a2a, sleeve: 0xb07a50, pants: 0xb07a50, hair: 0x8a8a8a, shoes: 0x4a2a1a, mustache: false, collar: false }, x, 0, z, ry);
  c.torso.material = bronzeM(); tunicSkirt(c, 0x8a1a2a, 1.05); cloak(c, 0x5a1a6a); const b = beard(c, 0xa0a0a0, 1.05); b.position.y = -0.37; return c; }
function carthInst(s, pts, o = {}) { const n = pts.length; const mk = (geo, m, k = 1) => { const im = new THREE.InstancedMesh(geo, m, n * k); im.castShadow = true; im.receiveShadow = true; s.add(im); return im; };
  const body = mk(L.cap(0.26, 0.42), L.mat(0xffffff, { fab: true })), head = mk(L.sph(0.33, 14), L.mat(0xffffff, { r: 0.5 })), hel = mk(new THREE.SphereGeometry(0.37, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), bronzeM()), crest = mk(L.box(0.06, 0.16, 0.5), L.mat(0xffffff, { fab: true })),
    sh = mk(new THREE.CircleGeometry(0.46, 24), new THREE.MeshStandardMaterial({ map: carthTex(0), roughness: 0.6, side: THREE.DoubleSide })), sp = mk(L.cyl(0.02, 0.02, 2.3, 6), woodM()), legs = mk(L.cap(0.1, 0.55), L.mat(0xffffff, { r: 0.6 }), 2);
  const C = new THREE.Color(); pts.forEach((p, i) => { body.setColorAt(i, C.setHex([0x5a1a6a, 0xe8dcc0, 0xa8191f, 0xe8dcc0][i % 4])); head.setColorAt(i, C.setHex(CSKIN[i % 5])); crest.setColorAt(i, C.setHex([0xf2eee4, 0x5a1a6a, 0xa8191f][i % 3])); for (let k = 0; k < 2; k++) legs.setColorAt(i * 2 + k, C.setHex(CSKIN[i % 5])); });
  [body, head, crest, legs].forEach(im => im.instanceColor.needsUpdate = true);
  const parts = [[body, V(0, 1.02, 0), V(1, 1, 0.82)], [head, V(0, 1.62, 0.02), V(1, 1.05, 0.95)], [hel, V(0, 1.69, 0), V(1, 1, 1)], [crest, V(0, 2.1, -0.02), V(1, 1, 1)], [sh, o.front ? V(-0.05, 1.0, 0.45) : V(-0.48, 1.0, 0.1), V(1, 1, 1)], [sp, V(0.38, 1.25, 0.05), V(1, 1, 1)]];
  const M = new THREE.Matrix4(), B = new THREE.Matrix4(), Lm = new THREE.Matrix4(), Q = new THREE.Quaternion(), Qs = new THREE.Quaternion(), E = new THREE.Euler(), S1 = V(1, 1, 1), P = V();
  const set = (T, march = 1, dz = 0, dx = 0, fn) => { pts.forEach((p, i) => { let px = p[0] + dx, pz = p[1] + dz, ry = p[2] ?? 0; if (fn) { const r = fn(i, p); if (r) { px = r[0] ?? px; pz = r[1] ?? pz; ry = r[2] ?? ry; } }
      const bob = Math.abs(Math.sin(T * 8 + i * 1.7)) * 0.05 * march; B.compose(P.set(px, bob, pz), Q.setFromEuler(E.set(0, ry, 0)), S1);
      parts.forEach(([im, off, sc], j) => { Lm.compose(off, j === 4 && !o.front ? Qs.setFromEuler(E.set(0, -1.2, 0)) : Qs.identity(), sc); M.multiplyMatrices(B, Lm); im.setMatrixAt(i, M); });
      for (let k = 0; k < 2; k++) { const sw = Math.sin(T * 8 + i * 1.7 + k * Math.PI) * 0.45 * march; Lm.compose(V(k ? 0.12 : -0.12, 0.42, Math.sin(sw) * 0.2), Qs.setFromEuler(E.set(sw, 0, 0)), S1); M.multiplyMatrices(B, Lm); legs.setMatrixAt(i * 2 + k, M); } });
    [body, head, hel, crest, sh, sp, legs].forEach(im => im.instanceMatrix.needsUpdate = true); };
  set(0, 0); return { set, pts }; }
function legionInstF(s, pts, o = {}) { const L2 = legionInst(s, pts, o); return { pts, set: (T, march = 1, dz = 0, dx = 0, fn) => { if (!fn) return L2.set(T, march, dz, dx); const save = pts.map(p => [...p]); pts.forEach((p, i) => { const r = fn(i, p); if (r) { p[0] = r[0] ?? p[0]; p[1] = r[1] ?? p[1]; p[2] = r[2] ?? p[2]; } }); L2.set(T, march, dz, dx); pts.forEach((p, i) => { p[0] = save[i][0]; p[1] = save[i][1]; p[2] = save[i][2]; }); } }; }
// ---- landscapes
let SNOWT = null, FIELDT = null;
function snowTex() { return SNOWT || (SNOWT = L.canvasTex(512, 512, (g, w, h) => { const r = L.mulberry(23); g.fillStyle = '#eef3f9'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.6 ? `rgba(160,180,210,${r() * 0.18})` : `rgba(255,255,255,${r() * 0.6})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 14, 1 + r() * 5, r() * 3, 0, 7); g.fill(); } }, 40)); }
function fieldTex() { return FIELDT || (FIELDT = L.canvasTex(512, 512, (g, w, h) => { const r = L.mulberry(29); const cols = ['#7cb342', '#9ccc65', '#c5d86d', '#8bc34a', '#d4c06a', '#6aa84f']; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = 'rgba(80,60,30,0.35)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }, 30)); }
function peaks(s, o = {}) { const r = L.mulberry(o.seed ?? 11); const m = L.mat(o.col ?? 0x6a7385, { r: 1, env: 0.1 }), sm = L.mat(0xf6f8fc, { r: 0.7 }); const n = o.n ?? 26, R = o.R ?? 140;
  for (let i = 0; i < n; i++) { const a = (o.a0 ?? -Math.PI) + (i / n) * (o.span ?? Math.PI * 2) + r() * 0.1; const h = (o.h ?? 70) * (0.6 + r() * 0.8), w = h * (0.55 + r() * 0.3), R2 = R * (0.8 + r() * 0.6); const x = Math.cos(a) * R2 + (o.cx ?? 0), z = Math.sin(a) * R2 + (o.cz ?? 0); const ry = r() * 3; const y0 = o.y ?? -4;
    const mt = L.mesh(new THREE.ConeGeometry(w, h, 6), m, x, y0 + h / 2, z, s); mt.rotation.y = ry; mt.castShadow = false;
    const c = L.mesh(new THREE.ConeGeometry(w * 0.46, h * 0.46, 6), sm, x, y0 + h - h * 0.23 + 0.3, z, s); c.rotation.y = ry; c.castShadow = false; } }
function snowRocks(s, n, area, seed = 5, sc = 1) { const r = L.mulberry(seed); const rk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.95, color: 0x9aa0aa }), n), cap = new THREE.InstancedMesh(L.sph(1, 10), L.mat(0xf6f8fc, { r: 0.7 }), n);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(), P = V();
  for (let i = 0; i < n; i++) { const [x, z, y] = area(r); const k = (0.6 + r() * 1.6) * sc; M.compose(P.set(x, (y ?? 0) + k * 0.3, z), Q.setFromEuler(E.set(r(), r() * 3, r())), S.set(k, k * 0.8, k)); rk.setMatrixAt(i, M); M.compose(P.set(x, (y ?? 0) + k * 0.85, z), Q.identity(), S.set(k * 0.8, k * 0.25, k * 0.8)); cap.setMatrixAt(i, M); }
  rk.castShadow = rk.receiveShadow = true; cap.receiveShadow = true; s.add(rk); s.add(cap); }
function alpsSet(s, o = {}) { const st = o.storm, ev = o.evening;
  s.background = st ? L.skyTex('#6a7a8e', '#a8b4c2', '#dfe5ec') : ev ? L.skyTex('#2b3a7b', '#e38a6a', '#ffd0a0') : L.skyTex('#2a6fd0', '#86bff0', '#e8f2fb');
  s.fog = new THREE.Fog(st ? 0xd8dee6 : ev ? 0xe8b8a0 : 0xe0ecf6, o.f0 ?? (st ? 12 : 40), o.f1 ?? (st ? 95 : 420));
  lights(s, { dir: o.dir ?? [7, 10, 5], sr: o.sr ?? 9, target: o.target ?? V(0, 0, 0), sunSprite: false, sky: 0xdfeaff, ground: 0xb8c4d4, hi: st ? 1.35 : 1.1, si: st ? 1.3 : ev ? 2.0 : 2.6, sun: ev ? 0xffc090 : 0xfff4e0 });
  const sm = new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.85, envMapIntensity: 0.4 });
  if (o.ledge) { const W2 = o.ledgeW ?? 3.2; const p = L.mesh(L.box(W2, 40, 400), new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.95, color: 0xa8aeb8 }), 0, -20, -100, s); p.castShadow = false;
    const top = L.mesh(new THREE.PlaneGeometry(W2, 400), sm, 0, 0.01, -100, s); top.rotation.x = -Math.PI / 2; top.castShadow = false;
    const wt = o.wallTop ?? 20; const wall = L.mesh(L.box(14, 40, 400), new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.95, color: 0x9aa0aa }), -W2 / 2 - 7, wt - 20, -100, s); wall.castShadow = false; const wtop = L.mesh(new THREE.PlaneGeometry(14, 400), sm, -W2 / 2 - 7, wt + 0.02, -100, s); wtop.rotation.x = -Math.PI / 2; wtop.castShadow = false;
    snowRocks(s, 60, r => [-W2 / 2 - 0.5 - r() * 2, 25 - r() * 200, r() * Math.min(8, wt)], 7); snowRocks(s, 40, r => [-W2 / 2 - 0.4, 25 - r() * 200, 0], 8, 0.5);
    const vl = L.mesh(new THREE.PlaneGeometry(2000, 2000), sm, 0, -70, 0, s); vl.rotation.x = -Math.PI / 2; vl.castShadow = false;
    peaks(s, { y: -70, h: 130, R: 160, seed: o.seed ?? 11 }); }
  else if (o.plateau) { const p = L.mesh(L.box(400, 60, 40), sm, 0, -30, 10, s); p.castShadow = false; p.receiveShadow = true; const vl = L.mesh(new THREE.PlaneGeometry(3000, 1500), new THREE.MeshStandardMaterial({ map: fieldTex(), roughness: 1, envMapIntensity: 0.2 }), 0, -60, -750, s); vl.rotation.x = -Math.PI / 2; vl.castShadow = false; fieldTex().repeat.set(36, 18);
    peaks(s, { y: -60, h: 150, R: 120, n: 8, seed: o.seed ?? 11, a0: -0.6, span: 1.0, cz: -60 }); peaks(s, { y: -60, h: 150, R: 120, n: 8, seed: (o.seed ?? 11) + 3, a0: Math.PI - 0.4, span: 1.0, cz: -60 }); }
  else { const gr = L.mesh(new THREE.PlaneGeometry(2000, 2000), sm, 0, 0, 0, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; gr.receiveShadow = true;
    if (o.rocks !== 0) snowRocks(s, o.rocks ?? 70, r => { let x, z; do { x = (r() - 0.5) * 70; z = 15 - r() * 90; } while (Math.abs(x - (o.pathX ?? 0)) < (o.pathW ?? 4)); return [x, z]; }, o.seed ?? 5);
    peaks(s, { R: o.R ?? 150, h: o.h ?? 80, seed: o.seed ?? 11 }); }
  return {}; }
function landSet(s, o = {}) { s.background = L.skyTex(o.top ?? '#2f7ad8', o.mid ?? '#8cc4f2', o.bot ?? '#f4ead8'); s.fog = new THREE.Fog(o.fog ?? 0xe8e4d8, o.f0 ?? 40, o.f1 ?? 320);
  lights(s, { dir: o.dir ?? [7, 10, 5], sr: o.sr ?? 9, target: o.target ?? V(0, 0, 0), sunSprite: false, ground: 0x8a7a5a, sun: o.sun ?? 0xfff0d6 });
  const tex = o.dry ? sandTex2() : o.field ? fieldTex() : L.grassTex(); const gr = L.mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: tex, roughness: 1, envMapIntensity: 0.3, color: o.tint ?? (o.dry ? 0xe0e4b8 : 0xffffff) }), 0, 0, 0, s); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
  if (o.field) tex.repeat.set(30, 30);
  mountains(s, o.R ?? 220, 14, o.mcol ?? (o.dry ? 0x8a9070 : 0x6a8a5a), o.seed ?? 9, !!o.snowy);
  const r = L.mulberry(o.seed ?? 9); for (let i = 0; i < (o.trees ?? 14); i++) { const t = L.makeTree(0.9 + r() * 0.6); let x, z, k = 0; do { x = (r() - 0.5) * 120; z = 10 - r() * 90; } while (Math.abs(x) < (o.clear ?? 6) && ++k < 50); t.position.set(x, 0, z); s.add(t); }
  return {}; }
function snow2d(g, W, H, T, k = 1, n = 140, wind = 0.3) { if (k <= 0) return; g.save(); const r = L.mulberry(77); g.fillStyle = '#fff';
  for (let i = 0; i < n; i++) { const sz = 2 + r() * 9, sp = 0.08 + r() * 0.12 + sz * 0.012, x0 = r(), y0 = r(); const y = ((y0 + T * sp) % 1) * H * 1.1 - H * 0.05; const x = ((x0 + T * sp * wind + Math.sin(T * 1.5 + i) * 0.01) % 1 + 1) % 1 * W; g.globalAlpha = k * (0.5 + r() * 0.5); g.beginPath(); g.arc(x, y, sz * W / 1080, 0, 7); g.fill(); }
  g.restore(); }
function amphora() { const pts = [[0, 0], [0.12, 0.02], [0.2, 0.15], [0.22, 0.35], [0.17, 0.52], [0.08, 0.62], [0.07, 0.75], [0.1, 0.78], [0, 0.78]].map(([x, y]) => new THREE.Vector2(x, y)); const g = new THREE.Group();
  L.mesh(new THREE.LatheGeometry(pts, 20), L.mat(0xc0703a, { r: 0.7 }), 0, 0, 0, g); for (const sx of [-1, 1]) { const h = L.mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12, Math.PI), L.mat(0xc0703a, { r: 0.7 }), sx * 0.12, 0.62, 0, g); h.rotation.z = sx * Math.PI / 2; } return g; }
function raft() { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const l = L.mesh(L.cyl(0.2, 0.2, 4.6, 10), woodM(), -1.8 + i * 0.45, 0.1, 0, g); l.rotation.x = Math.PI / 2; }
  const e = L.mesh(L.box(3.9, 0.22, 4.2), L.mat(0x6a4a2a, { r: 1 }), 0, 0.38, 0, g); const r = L.mulberry(4); for (let i = 0; i < 26; i++) L.mesh(new THREE.ConeGeometry(0.06, 0.2, 4), L.mat(0x5a8a2a), (r() - 0.5) * 3.6, 0.55, (r() - 0.5) * 3.9, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) L.mesh(L.cyl(0.05, 0.05, 0.8, 6), woodM(), sx * 1.9, 0.6, sz * 2.0, g); return g; }
function romeWall(s, z = -6, len = 40) { const m = new THREE.MeshStandardMaterial({ map: rockTex(), roughness: 0.9, color: 0xe8dcc8 }); L.mesh(L.box(len, 6, 2), m, 0, 3, z, s);
  for (let x = -len / 2 + 0.5; x < len / 2; x += 1.4) L.mesh(L.box(0.8, 0.8, 2), m, x, 6.4, z, s);
  for (const x of [-7, 7]) { L.mesh(L.box(3.2, 8.5, 3.2), m, x, 4.25, z, s); for (let k = -1; k <= 1; k += 2) for (let j = -1; j <= 1; j += 2) L.mesh(L.box(0.8, 0.8, 0.8), m, x + k * 1.2, 8.9, z + j * 1.2, s); }
  L.mesh(L.box(3.4, 4.2, 2.2), L.mat(0x3a2a1a, { r: 0.9 }), 0, 2.1, z + 0.05, s); }
function medMap(g, W, H, k, mode, prog = 1, T = 0) { if (k <= 0) return; const x0 = W * 0.05, y0 = H * 0.1, w = W * 0.9, h = H * 0.46; g.save(); g.globalAlpha = clamp(k * 3); const e = backOut(clamp(k * 2)); g.translate(W / 2, y0 + h / 2); g.scale(e, e); g.translate(-W / 2, -(y0 + h / 2));
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#5a9ad0'; g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.fill(); g.shadowColor = 'transparent'; g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.clip();
  const P = (a, b) => [x0 + a * w, y0 + b * h]; const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.strokeStyle = 'rgba(90,70,40,0.5)'; g.lineWidth = 3; g.stroke(); };
  const land = '#e8d6a8';
  poly([[0, 0], [1, 0], [1, 0.16], [0.86, 0.22], [0.78, 0.2], [0.7, 0.26], [0.64, 0.24], [0.58, 0.26], [0.5, 0.31], [0.42, 0.28], [0.36, 0.34], [0.3, 0.32], [0.24, 0.36], [0.2, 0.52], [0.13, 0.6], [0.04, 0.62], [0, 0.6]], land); // Europe + Spain
  poly([[0.58, 0.26], [0.64, 0.24], [0.7, 0.26], [0.69, 0.34], [0.74, 0.43], [0.82, 0.5], [0.86, 0.55], [0.9, 0.6], [0.87, 0.63], [0.83, 0.6], [0.82, 0.66], [0.78, 0.7], [0.77, 0.62], [0.72, 0.54], [0.65, 0.46], [0.6, 0.38]], land); // Italy
  poly([[0.7, 0.71], [0.79, 0.72], [0.74, 0.78]], land); poly([[0.49, 0.46], [0.53, 0.46], [0.53, 0.6], [0.49, 0.6]], land); // Sicily, Sardinia
  poly([[0, 0.8], [0.2, 0.76], [0.4, 0.78], [0.5, 0.74], [0.56, 0.76], [0.58, 0.84], [0.7, 0.9], [0.86, 0.88], [1, 0.9], [1, 1], [0, 1]], '#e8c898'); // Africa
  // Alps
  for (let i = 0; i < 9; i++) { const [x, y] = P(0.44 + i * 0.03, 0.26 - Math.sin(i * 0.7) * 0.02); g.fillStyle = '#8a8070'; g.beginPath(); g.moveTo(x, y - W * 0.035); g.lineTo(x + W * 0.03, y + W * 0.015); g.lineTo(x - W * 0.03, y + W * 0.015); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - W * 0.035); g.lineTo(x + W * 0.012, y - W * 0.015); g.lineTo(x - W * 0.012, y - W * 0.015); g.fill(); }
  const lab = (t, a, b, sz, col = '#3a2a1a', rot = 0) => { const [x, y] = P(a, b); g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${W * sz}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = W * 0.008; g.strokeStyle = 'rgba(255,250,235,0.85)'; g.strokeText(t, 0, 0); g.fillStyle = col; g.fillText(t, 0, 0); g.restore(); };
  const dot = (a, b, col, rr = 0.016) => { const [x, y] = P(a, b); g.fillStyle = col; g.beginPath(); g.arc(x, y, W * rr, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); };
  const arrow = (pts, p, col, dash) => { const n = pts.length - 1, pp = clamp(p) * n; if (pp <= 0) return; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = W * 0.014; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash([W * 0.025, W * 0.02]); g.beginPath(); for (let i = 0; i <= Math.floor(pp) && i <= n; i++) { const [x, y] = P(...pts[i]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    const fi = Math.min(n - 1, Math.floor(pp)), fr = pp - fi; const [ax, ay] = P(...pts[fi]), [bx, by] = P(...pts[fi + 1]); const hx = ax + (bx - ax) * Math.min(1, fr), hy = ay + (by - ay) * Math.min(1, fr); g.lineTo(hx, hy); g.stroke(); g.setLineDash([]); const an = Math.atan2(by - ay, bx - ax); g.save(); g.translate(hx, hy); g.rotate(an); g.beginPath(); g.moveTo(W * 0.035, 0); g.lineTo(-W * 0.015, -W * 0.028); g.lineTo(-W * 0.015, W * 0.028); g.closePath(); g.fill(); g.restore(); };
  lab('MITTELMEER', 0.35, 0.66, 0.034, '#fff'); lab('ALPEN', 0.56, 0.17, 0.03, '#4a4030');
  const romeP = [0.66, 0.4], carthP = [0.52, 0.76], spainP = [0.16, 0.5];
  const pulse = 1 + 0.15 * Math.sin(T * 6);
  if (mode === 'rivals') { lab('218 V. CHR.', 0.2, 0.08, 0.05, '#a8191f'); dot(...romeP, '#d62828', 0.022 * pulse); lab('ROM', romeP[0] + 0.1, romeP[1], 0.045, '#a8191f'); dot(...carthP, '#6a1a7a', 0.022 * pulse); lab('KARTHAGO', carthP[0], carthP[1] + 0.07, 0.042, '#5a1a6a');
    if (prog > 0.3) { g.save(); g.globalAlpha *= clamp((prog - 0.3) * 3); const [x, y] = P(0.59, 0.58); g.font = `900 ${W * 0.08}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = W * 0.01; g.strokeText('⚔', x, y); g.fillText('⚔', x, y); g.restore(); } }
  if (mode === 'route' || mode === 'wins') { dot(...romeP, '#d62828'); lab('ROM', romeP[0] + 0.08, romeP[1], 0.038, '#a8191f'); dot(...carthP, '#6a1a7a'); lab('KARTHAGO', carthP[0], carthP[1] + 0.07, 0.036, '#5a1a6a'); dot(...spainP, '#6a1a7a'); lab('SPANIEN', 0.13, 0.42, 0.036, '#5a1a6a');
    if (mode === 'route') { arrow([[0.5, 0.72], [0.56, 0.6], [0.63, 0.47]], 1, 'rgba(120,120,130,0.8)', true); const [mx, my] = P(0.56, 0.6); g.save(); g.strokeStyle = '#d62828'; g.lineWidth = W * 0.012; g.lineCap = 'round'; const q = W * 0.03; g.beginPath(); g.moveTo(mx - q, my - q); g.lineTo(mx + q, my + q); g.moveTo(mx + q, my - q); g.lineTo(mx - q, my + q); g.stroke(); g.restore(); }
    arrow([[0.17, 0.5], [0.24, 0.4], [0.33, 0.33], [0.42, 0.3], [0.5, 0.23], [0.58, 0.29], [0.62, 0.35]], mode === 'wins' ? 1 : prog, '#6a1a7a');
    if (mode === 'route' && prog > 0.55) lab('ÜBER DIE ALPEN!', 0.46, 0.12, 0.04, '#6a1a7a');
    if (mode === 'wins') { [['TREBIA', 0.6, 0.31, 0.15], ['TRASIMENISCHER SEE', 0.66, 0.38, 0.45], ['CANNAE', 0.8, 0.5, 0.8]].forEach(([t, a, b, d]) => { const kk = clamp((prog - d) * 5); if (kk <= 0) return; const [x, y] = P(a, b); g.save(); g.translate(x, y); g.scale(backOut(kk), backOut(kk)); g.fillStyle = '#FFD60A'; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = (i % 2 ? 0.4 : 1) * W * 0.035; const an = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore(); lab(t, a + (a > 0.75 ? -0.02 : 0.0), b - 0.055, 0.028, '#6a1a7a'); }); } }
  g.restore(); g.restore(); }
function pincer(g, W, H, k, p, T) { if (k <= 0) return; const x0 = W * 0.08, y0 = H * 0.1, w = W * 0.84, h = H * 0.44; g.save(); g.globalAlpha = clamp(k * 3); const e = backOut(clamp(k * 2)); g.translate(W / 2, y0 + h / 2); g.scale(e, e); g.translate(-W / 2, -(y0 + h / 2));
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#b8c87a'; g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.fill(); g.shadowColor = 'transparent';
  const P = (a, b) => [x0 + a * w, y0 + b * h]; const sq = (a, b, col, s = 0.028) => { const [x, y] = P(a, b); g.fillStyle = col; g.fillRect(x - W * s / 2, y - W * s / 2, W * s, W * s); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; g.strokeRect(x - W * s / 2, y - W * s / 2, W * s, W * s); };
  const p1 = clamp(p * 1.6), p2 = clamp((p - 0.45) * 2.2); const ep1 = ease(p1), ep2 = ease(p2);
  // Romans: big block pushing up (north)
  const ry = 0.78 - 0.22 * ep1; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) sq(0.3 + j * 0.05, ry + i * 0.04 - (j > 1 && j < 7 ? 0 : 0) * ep2, '#d62828', 0.032);
  // Carthaginian infantry: crescent bulging toward Romans, then bending back
  for (let j = 0; j < 13; j++) { const a = (j - 6) / 6; const bulge = 0.12 * (1 - a * a); const cy = 0.42 + bulge * (1 - 2 * ep1) - 0.0 + Math.abs(a) * 0.0; const cx = 0.2 + j * 0.05; const wing = Math.abs(a) > 0.75 ? ep2 * 0.18 : 0; sq(cx + (a < 0 ? -0.02 : 0.02) * ep2, cy + wing, '#6a1a7a'); }
  // cavalry closing behind
  for (let j = 0; j < 5; j++) { const t = ep2; const lx = 0.08 + t * (0.25 + j * 0.035), rx = 0.92 - t * (0.25 + j * 0.035); const yy = 0.3 + t * 0.62; sq(lx, yy, '#2a5ad6', 0.026); sq(rx, yy, '#2a5ad6', 0.026); }
  const lab = (t, a, b, sz, col) => { const [x, y] = P(a, b); g.font = `900 ${W * sz}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = W * 0.008; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  lab('KARTHAGER', 0.5, 0.12, 0.04, '#6a1a7a'); lab('RÖMER', 0.5, ry + 0.3 > 0.97 ? 0.96 : ry + 0.3, 0.04, '#a8191f');
  if (p1 > 0.2 && p2 < 0.3) { const [x, y] = P(0.5, 0.48); g.save(); g.translate(x, y); g.fillStyle = '#fff'; g.font = `900 ${W * 0.034}px "Inter Display"`; g.textAlign = 'center'; g.strokeStyle = '#000'; g.lineWidth = 6; g.strokeText('MITTE WEICHT ZURÜCK', 0, -W * 0.06); g.fillText('MITTE WEICHT ZURÜCK', 0, -W * 0.06); g.restore(); }
  g.restore(); }
function helmIcons(g, W, H, k, lost, y = 0.4) { if (k <= 0) return; const n = 10; for (let i = 0; i < n; i++) { const kk = clamp(k * 3 - i * 0.12); if (kk <= 0) continue; const x = W * (0.12 + i * 0.084), yy = H * y; const gone = i >= n - Math.round(lost * 5);
    g.save(); g.translate(x, yy); g.scale(backOut(kk), backOut(kk)); g.globalAlpha = gone ? 0.35 : 1; g.fillStyle = gone ? '#777' : '#d9a24a'; g.beginPath(); g.arc(0, 0, W * 0.035, Math.PI, 0); g.lineTo(W * 0.035, W * 0.025); g.lineTo(-W * 0.035, W * 0.025); g.closePath(); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 3; g.stroke(); g.fillStyle = gone ? '#999' : '#f2eee4'; g.fillRect(-W * 0.008, -W * 0.06, W * 0.016, W * 0.03); g.restore(); } }

// ================= VIDEO 13 – Schloss Itter (Mai 1945) =================
const OD = 0x6e6b40, OD2 = 0x5c5a36, FG = 0x6a7062, FG2 = 0x585e52, SSG = 0x3a3e42, SSG2 = 0x2a2d30;
const SKN = [0xf0c09a, 0xe9b48c, 0xf3c7a8, 0xdba383, 0xf6c9a5, 0xc68a5e], HRS = [0x5a3a1a, 0x2a1a10, 0xc9952b, 0x3a2a1a, 0x8a5a2a];
const GI = (i, sh, pa, o = {}) => ({ skin: SKN[i % 6], shirt: sh, sleeve: sh, pants: pa, hair: HRS[i % 5], mustache: false, armSkin: false, shoes: 0x2a1a10, ...o });
const REYNAUD = { skin: 0xf0c8a8, shirt: 0x2a2e38, sleeve: 0x2a2e38, pants: 0x2a2e38, hair: 0x1a1a1a, suit: true, tie: 0x8a1a2a, mustache: false, armSkin: false, shoes: 0x111111 };
const DALADIER = { skin: 0xe9b48c, shirt: 0x5a4a3a, sleeve: 0x5a4a3a, pants: 0x5a4a3a, hair: 0x9a9a9a, suit: true, tie: 0x2a3a6a, belly: true, mustache: false, armSkin: false, shoes: 0x111111 };
const WEYGAND = { skin: 0xf2c4a0, shirt: 0x7a7458, sleeve: 0x7a7458, pants: 0x6a644c, hair: 0xe0e0e0, mustache: true, armSkin: false, shoes: 0x1a1a1a };
const BOROTRA = { skin: 0xe2a77f, shirt: 0xf4f2ea, sleeve: 0xf4f2ea, pants: 0xf4f2ea, hair: 0x1a1a1a, mustache: false, armSkin: false, shoes: 0xf4f4f4 };
const COOK = { skin: 0xf0c09a, shirt: 0xf6f6f2, sleeve: 0xf6f6f2, pants: 0x3a3a44, hair: 0x6a4a2a, mustache: true, armSkin: true, shoes: 0x2a1a10, belly: true };
const HY = 16, CX = 8, CZ = 6, CH = 3.9;
function hillY(x, z) { const r = Math.hypot(x, z); return r <= 15 ? HY : Math.max(0, HY * (1 - (r - 15) / 45)); }
function m1(c, col = 0x56562f) { const h = new THREE.Group(); h.position.set(0, 0.12, -0.01); c.head.add(h); const m = L.mat(col, { r: 0.75 });
  const d = L.mesh(new THREE.SphereGeometry(0.4, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0, 0, h); d.scale.set(1.04, 0.98, 1.1);
  const rim = L.mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 32), m, 0, 0.0, 0, h); rim.rotation.x = Math.PI / 2; rim.scale.set(1.04, 1.1, 1); return h; }
function stahl(c, col = 0x545a4e) { const h = new THREE.Group(); h.position.set(0, 0.12, -0.01); c.head.add(h); const m = L.mat(col, { r: 0.7, ds: true });
  const d = L.mesh(new THREE.SphereGeometry(0.39, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0, 0, h); d.scale.set(1.04, 1.05, 1.1);
  const sk = L.mesh(new THREE.CylinderGeometry(0.405, 0.47, 0.2, 28, 1, true, 1.05, Math.PI * 2 - 2.1), m, 0, -0.1, 0, h); sk.scale.z = 1.1;
  L.mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 28, Math.PI * 0.62), m, 0, 0.0, 0.0, h).rotation.set(Math.PI / 2, 0, -Math.PI * 0.81); return h; }
function belt(c, col = 0x3a2a1a) { L.mesh(L.cyl(0.262, 0.262, 0.07), L.mat(col, { r: 0.5 }), 0, 0.8, 0, c.g).scale.z = 0.82; }
function gunUp(c) { const g = L.makeGun(); c.g.add(g); c.gun = g; const f = sparkle(g, 0xffc040, 0.55); f.position.set(0, 0, 0.9); f.visible = false; g.userData.fl = f; gunMode(c, 'port'); return g; }
function gunMode(c, m = 'aim', T = 0, firing = false) { const g = c.gun; if (!g) return; g.visible = m !== 'none';
  if (m === 'aim') { g.position.set(0.1, 1.38, 0.22); g.rotation.set(0, 0, 0); aimGun(c); }
  else if (m === 'port') { g.position.set(0.05, 1.0, 0.32); g.rotation.set(-1.15, 0, 0.25); c.arms[0].sh.rotation.set(-0.7, 0, -0.2); c.arms[0].el.rotation.set(-0.9, 0, 0); c.arms[1].sh.rotation.set(-0.35, 0, 0.25); c.arms[1].el.rotation.set(-0.9, 0, 0); }
  else if (m === 'up') { g.position.set(0.25, 1.5, 0.15); g.rotation.set(-1.45, 0, 0); }
  const f = g.userData.fl; f.visible = firing && ((T * 7 + c.g.position.x) % 1) < 0.3; f.scale.setScalar(0.45 + ((T * 23) % 1) * 0.4); }
function usC(s, i, x, z, ry = 0, o = {}) { const c = guy(s, GI(i, OD, OD2), x, o.y ?? 0, z, ry); c.hat = m1(c); belt(c); if (o.gun !== false) gunUp(c); return c; }
function deC(s, i, x, z, ry = 0, o = {}) { const c = guy(s, GI(i + 2, FG, FG2, { mustache: i % 3 === 1 }), x, o.y ?? 0, z, ry); c.hat = stahl(c); belt(c, 0x1a1a1a); if (o.gun !== false) gunUp(c); return c; }
function ssC(s, i, x, z, ry = 0, o = {}) { const c = guy(s, GI(i + 1, SSG, SSG2, { mustache: i % 2 === 0 }), x, o.y ?? 0, z, ry); c.hat = stahl(c, 0x2c3034); belt(c, 0x111111); if (o.gun !== false) gunUp(c); c.expr('angry'); return c; }
function ganglC(s, x, z, ry = 0, o = {}) { const c = guy(s, GI(1, FG, FG2, { hair: 0x3a2a1a, skin: 0xf0c4a0 }), x, o.y ?? 0, z, ry); const h = new THREE.Group(); h.position.set(0, 0.25, 0); h.rotation.x = -0.06; c.head.add(h);
  L.mesh(L.cyl(0.38, 0.31, 0.16, 32), L.mat(0x646a5c, { fab: true }), 0, 0.1, 0, h); L.mesh(L.cyl(0.315, 0.315, 0.07, 32), L.mat(0x2a4a34, { fab: true }), 0, 0.02, 0, h); const v = L.mesh(L.box(0.42, 0.025, 0.2), L.mat(0x111111, { r: 0.25, phys: true, cc: 1 }), 0, -0.02, 0.32, h); v.rotation.x = 0.3; L.mesh(L.box(0.3, 0.02, 0.02), L.mat(0xd8d8d8, { m: 0.9, r: 0.3 }), 0, 0.03, 0.315, h);
  c.hat = h; belt(c, 0x2a1a10); for (const sx of [-1, 1]) { const e = L.mesh(L.box(0.15, 0.03, 0.13), L.mat(0xc8c8c0, { m: 0.7, r: 0.4 }), sx * 0.26, 1.33, 0, c.g); e.rotation.z = sx * -0.25; } for (const sx of [-1, 1]) L.mesh(L.box(0.06, 0.05, 0.02), L.mat(0x3a5a3a), sx * 0.07, 1.3, 0.13, c.g); if (o.gun) gunUp(c); return c; }
function leeC(s, x, z, ry = 0, o = {}) { const c = usC(s, 0, x, z, ry, { gun: o.gun ?? false, y: o.y }); for (const dx of [-0.035, 0.035]) L.mesh(L.box(0.035, 0.1, 0.02), L.mat(0xf4f4f4, { e: 0x777777, ei: 0.3 }), dx, 0.22, 0.43, c.hat);
  const cg = L.mesh(L.cyl(0.022, 0.025, 0.2, 10), L.mat(0x6a3a1a, { r: 0.6 }), 0.09, -0.14, 0.38, c.head); cg.rotation.set(Math.PI / 2 - 0.2, 0.5, 0); L.mesh(L.cyl(0.024, 0.024, 0.02, 10), L.mat(0xff6a20, { e: 0xff4a10, ei: 2 }), 0.14, -0.13, 0.47, c.head).rotation.set(Math.PI / 2 - 0.2, 0.5, 0); return c; }
function frC(s, k, x, z, ry = 0, o = {}) { const c = guy(s, [REYNAUD, DALADIER, WEYGAND, BOROTRA][k], x, o.y ?? 0, z, ry); if (k === 2) c.hat = kepi(c); if (k === 3) { c.hat = beret(c.head, 0x1a1e2e); if (o.racket !== false) { const r = racket(); c.arms[1].hand.add(r); r.position.set(0, -0.08, 0.05); c.racket = r; } } if (k === 1) c.g.scale.setScalar(1.04); if (k === 0) c.g.scale.setScalar(0.92); return c; }
function racket() { const g = new THREE.Group(); const wd = L.mat(0xc8a070, { r: 0.5 }); L.mesh(L.cyl(0.022, 0.026, 0.3, 10), wd, 0, -0.12, 0, g); const hd = new THREE.Group(); hd.position.y = -0.45; g.add(hd); L.mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 28), wd, 0, 0, 0, hd).scale.y = 1.3;
  const st = L.canvasTex(64, 64, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = 'rgba(240,235,220,0.9)'; q.lineWidth = 2; for (let i = 0; i < w; i += 7) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i, h); q.stroke(); q.beginPath(); q.moveTo(0, i); q.lineTo(w, i); q.stroke(); } });
  const p = L.mesh(new THREE.CircleGeometry(0.125, 24), new THREE.MeshStandardMaterial({ map: st, transparent: true, side: THREE.DoubleSide }), 0, 0, 0, hd); p.scale.y = 1.3; p.rotation.y = Math.PI / 2; hd.children[0].rotation.y = Math.PI / 2; return g; }
function toque(c) { const h = new THREE.Group(); h.position.set(0, 0.22, 0); c.head.add(h); const m = L.mat(0xfafafa, { r: 0.8, fab: true }); L.mesh(L.cyl(0.3, 0.3, 0.22, 24), m, 0, 0.1, 0, h); const p = L.mesh(L.sph(0.37, 20), m, 0, 0.36, 0, h); p.scale.set(1, 0.65, 1); return h; }
function cookC(s, x, z, ry = 0, o = {}) { const c = guy(s, COOK, x, o.y ?? 0, z, ry); c.hat = toque(c); const ap = L.mesh(L.box(0.46, 0.6, 0.04), L.mat(0xffffff, { r: 0.9, fab: true }), 0, 0.72, 0.27, c.g); return c; }
function tube(par, a, b, r, m) { const d = b.clone().sub(a); const t = L.mesh(L.cyl(r, r, d.length(), 8), m, 0, 0, 0, par); t.position.copy(a).add(b).multiplyScalar(0.5); t.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return t; }
function bicycle() { const g = new THREE.Group(); const fm = L.mat(0x1a4a8a, { r: 0.35, m: 0.4 }), tm = L.mat(0x151515, { r: 0.6 }), cm = L.mat(0xcfcfcf, { m: 0.85, r: 0.3 }); const wheels = [];
  for (const z of [-0.58, 0.58]) { const w = new THREE.Group(); w.position.set(0, 0.36, z); g.add(w); L.mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 30), tm, 0, 0, 0, w).rotation.y = Math.PI / 2; for (let k = 0; k < 6; k++) L.mesh(L.cyl(0.006, 0.006, 0.66, 4), cm, 0, 0, 0, w).rotation.x = k * Math.PI / 6; wheels.push(w); }
  const RH = V(0, 0.36, -0.58), FH = V(0, 0.36, 0.58), BB = V(0, 0.33, -0.05), SE = V(0, 0.86, -0.25), HD = V(0, 0.88, 0.42);
  for (const [a, b] of [[RH, BB], [RH, SE], [BB, SE], [SE, HD], [BB, HD], [HD, FH]]) tube(g, a, b, 0.028, fm);
  L.mesh(L.box(0.5, 0.035, 0.035), cm, 0, 1.0, 0.38, g); tube(g, HD, V(0, 1.0, 0.38), 0.022, cm); L.mesh(L.box(0.14, 0.06, 0.24), L.mat(0x3a2418, { r: 0.5 }), 0, 0.92, -0.27, g);
  const cr = new THREE.Group(); cr.position.copy(BB); g.add(cr); for (const sx of [-1, 1]) { const a = new THREE.Group(); a.rotation.x = sx > 0 ? 0 : Math.PI; cr.add(a); L.mesh(L.box(0.02, 0.17, 0.03), cm, sx * 0.1, -0.085, 0, a); L.mesh(L.box(0.1, 0.025, 0.07), tm, sx * 0.15, -0.17, 0, a); }
  const bk = L.mesh(L.box(0.3, 0.2, 0.22), L.mat(0x8a5a2a, { r: 0.8 }), 0, 1.0, 0.62, g);
  g.userData = { wheels, cr, spin: t => { wheels.forEach(w => w.rotation.x = t); cr.rotation.x = t * 0.6; } }; return g; }
function rideBike(c, b, t) { b.userData.spin(t * 9); c.g.position.set(0, 0.02, -0.27); c.g.rotation.set(0.12, 0, 0); c.legs.forEach((l, i) => { const q = t * 5.4 + i * Math.PI; l.hip.rotation.x = -1.05 + Math.sin(q) * 0.35; l.knee.rotation.x = 1.0 + Math.cos(q) * 0.35; }); c.arms.forEach(a => { a.sh.rotation.set(-1.05, 0, 0); a.el.rotation.set(-0.3, 0, 0); }); }
let STONET = null; function stoneTex() { return STONET || (STONET = L.canvasTex(512, 512, (g, w, h) => { const r = L.mulberry(31); g.fillStyle = '#e2dac8'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = -((y / 32) % 2) * 32; x < w; x += 64) { const v = 205 + r() * 35 | 0; g.fillStyle = `rgb(${v},${v - 8},${v - 22})`; g.fillRect(x + 2, y + 2, 60, 28); } for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(90,80,60,${r() * 0.15})`; g.fillRect(r() * w, r() * h, 2, 2); } }, 3)); }
function itterCastle(s, o = {}) { const g = new THREE.Group(); g.position.y = o.y ?? HY; s.add(g);
  const st = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.92 }), rf = L.mat(0x9a3e2a, { r: 0.6 }), dk = L.mat(0x1e1a18, { r: 0.9 }), wd = L.mat(0x6a4626, { r: 0.8 }), win = o.lit ? L.mat(0xffd890, { e: 0xffb050, ei: 2.2 }) : dk;
  const X = CX, Z = CZ, T = 1.2, H = CH, GW = 3.0; const B = (w, h, d, x, y, z, m = st) => L.mesh(L.box(w, h, d), m, x, y, z, g);
  B(2 * X + T, H, T, 0, H / 2, -Z); B(T, H, 2 * Z, -X, H / 2, 0); B(T, H, 2 * Z, X, H / 2, 0); const fw = X - GW / 2; for (const sx of [-1, 1]) B(fw, H, T, sx * (GW / 2 + fw / 2), H / 2, Z);
  B(GW, H - 2.9, T, 0, 2.9 + (H - 2.9) / 2, Z);
  const merl = (x0, z0, x1, z1, nx, nz) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6); for (let i = 0; i <= n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; if (nz > 0 && Math.abs(x) < 2.3) continue; B(nx ? 0.45 : 0.9, 1.1, nz ? 0.45 : 0.9, x + nx * 0.375, H + 0.55, z + nz * 0.375); } };
  merl(-X, Z, X, Z, 0, 1); merl(-X, -Z, X, -Z, 0, -1); merl(-X, -Z, -X, Z, -1, 0); merl(X, -Z, X, Z, 1, 0);
  B(GW + 2, 3.0, 2.4, 0, H + 1.5, Z); for (let i = 0; i < 4; i++) B(0.8, 0.9, 0.45, -2.1 + i * 1.4, H + 3.45, Z + 1.0); B(0.35, 1.0, 0.05, 0, H + 1.6, Z + 1.22, win); B(GW, 0.25, T + 0.2, 0, 2.95, Z);
  const doors = []; for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * GW / 2, 0, Z + 0.35); g.add(p); const d = L.mesh(L.box(GW / 2, 2.85, 0.14), wd, -sx * GW / 4, 1.43, 0, p); for (let k = 0; k < 3; k++) L.mesh(L.box(GW / 2, 0.08, 0.17), L.mat(0x2a2a2a, { m: 0.7 }), -sx * GW / 4, 0.4 + k * 1.0, 0, p); doors.push(p); }
  for (const sx of [-1, 1]) { L.mesh(L.cyl(1.7, 1.85, 7.6, 20), st, sx * X, 3.8, Z, g); L.mesh(new THREE.ConeGeometry(2.15, 2.8, 20), rf, sx * X, 7.6 + 1.4, Z, g); B(0.3, 0.8, 0.05, sx * X, 5.6, Z + 1.78, win); }
  B(5, 12, 5, -3.5, 6, -3.2); L.mesh(new THREE.ConeGeometry(3.9, 3.6, 4), rf, -3.5, 13.8, -3.2, g).rotation.y = Math.PI / 4; for (const [x, y] of [[-4.6, 7], [-2.4, 7], [-3.5, 9.6], [-4.6, 4.4], [-2.4, 4.4]]) B(0.55, 0.9, 0.05, x, y, -0.68, win);
  B(7, 7, 4.2, 3.4, 3.5, -3.5); const pr = L.mesh(new THREE.ConeGeometry(4.6, 2.6, 4), rf, 3.4, 8.3, -3.5, g); pr.rotation.y = Math.PI / 4; pr.scale.set(1.08, 1, 0.66); for (let i = 0; i < 4; i++) for (const y of [2.2, 4.8]) B(0.55, 0.9, 0.05, 1.0 + i * 1.6, y, -1.38, win);
  B(2 * X, 0.04, 2 * Z, 0, 0.02, 0, L.mat(0xa89c84, { r: 0.95 }));
  g.userData = { doors, open: k => doors.forEach((d, i) => d.rotation.y = (i ? -1 : 1) * k * 1.6) }; g.userData.open(o.open ?? 0); return g; }
function sherman(o = {}) { const g = new THREE.Group(); const m = L.mat(o.col ?? 0x5d6438, { r: 0.6 }), dk = L.mat(0x2a2a26, { r: 0.75 }), wm = L.mat(0x3a3a34, { r: 0.6 });
  for (const sx of [-1, 1]) { L.mesh(L.box(0.62, 0.95, 5.4), dk, sx * 1.32, 0.52, 0, g); for (let k = 0; k < 6; k++) L.mesh(L.cyl(0.34, 0.34, 0.66, 16), wm, sx * 1.32, 0.42, -2.0 + k * 0.8, g).rotation.z = Math.PI / 2; }
  L.mesh(L.box(2.4, 1.0, 4.4), m, 0, 1.45, -0.35, g); const gl = L.mesh(L.box(2.4, 0.2, 1.6), m, 0, 1.3, 2.3, g); gl.rotation.x = -0.75; L.mesh(L.box(2.4, 0.7, 0.9), m, 0, 1.05, 2.2, g);
  const tex = L.canvasTex(512, 128, (q, w, h) => { q.fillStyle = '#5d6438'; q.fillRect(0, 0, w, h); const star = (cx, cy, r) => { q.fillStyle = '#f4f4f0'; q.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.4 : r, a = -Math.PI / 2 + i * Math.PI / 5; q.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } q.fill(); };
    star(w * 0.5, h * 0.5, h * 0.36); q.font = '900 30px "Inter Display"'; q.fillStyle = '#f4f4f0'; q.textAlign = 'center'; if (o.name) { q.fillText('BESOTTEN', w * 0.17, h * 0.45); q.fillText('JENNY', w * 0.17, h * 0.75); } });
  for (const sx of [-1, 1]) { const p = L.mesh(new THREE.PlaneGeometry(4.3, 1.0), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), sx * 1.205, 1.45, -0.35, g); p.rotation.y = sx * Math.PI / 2; if (sx < 0) p.scale.x = -1; }
  const tu = new THREE.Group(); tu.position.set(0, 1.95, -0.2); g.add(tu); const tb = L.mesh(L.cyl(0.95, 1.05, 0.85, 24), m, 0, 0.42, 0, tu); tb.scale.z = 1.15; L.mesh(L.box(0.9, 0.6, 0.4), m, 0, 0.42, 1.15, tu);
  const br = L.mesh(L.cyl(0.08, 0.09, 2.6, 12), dk, 0, 0.45, 2.55, tu); br.rotation.x = Math.PI / 2; L.mesh(L.cyl(0.4, 0.42, 0.14, 16), m, 0.25, 0.9, -0.2, tu);
  const fl = sparkle(tu, 0xffb040, 2.2); fl.position.set(0, 0.45, 4.0); fl.visible = false; g.userData = { tu, fl, hatch: V(0.25, 2.8, -0.4) }; return g; }
function alps(s, o = {}) { const r = L.mulberry(o.seed ?? 13); const rm = L.mat(o.rock ?? 0x7a8090, { r: 1, env: 0.1 }), sm = L.mat(0xf6f8fc, { r: 0.75 }), fm = L.mat(o.green ?? 0x4f7a3e, { r: 1, env: 0.1 });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + r() * 0.2, R = 330 + r() * 120, h = 150 + r() * 130, w = 110 + r() * 60, x = Math.cos(a) * R, z = Math.sin(a) * R; const mt = L.mesh(new THREE.ConeGeometry(w, h, 7), rm, x, h / 2 - 4, z, s); mt.rotation.y = r() * 3; mt.castShadow = false;
    const c = L.mesh(new THREE.ConeGeometry(w * 0.36, h * 0.36, 7), sm, x, h - 4 - h * 0.18 + 0.3, z, s); c.rotation.y = mt.rotation.y; c.castShadow = false; }
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2 + r(), R = 190 + r() * 60, h = 50 + r() * 50, w = 70 + r() * 40; const hm = L.mesh(new THREE.ConeGeometry(w, h, 9), fm, Math.cos(a) * R, h / 2 - 3, Math.sin(a) * R, s); hm.castShadow = false; } }
function itterSet(s, o = {}) { const ev = o.evening, dn = o.dawn;
  s.background = ev ? L.skyTex('#2a2f6a', '#c86a5a', '#ffb070') : dn ? L.skyTex('#3a4a7a', '#a8909a', '#f0c8a0') : L.skyTex('#3f7fd0', '#9cc6ee', '#e6f0f6');
  s.fog = new THREE.Fog(ev ? 0xc88a70 : dn ? 0xc8b0a8 : 0xd8e6f0, o.f0 ?? 120, o.f1 ?? 900); ground(s, grassTex2(5, o.grass ?? '#5f9a3e')).material.map.repeat.set(60, 60);
  const gm = new THREE.MeshStandardMaterial({ map: grassTex2(7, '#5a9238'), roughness: 1 }); gm.map.repeat.set(12, 4); const hl = L.mesh(new THREE.CylinderGeometry(15, 60, HY, 28), gm, 0, HY / 2, 0, s); hl.castShadow = false; hl.receiveShadow = true;
  const rk = L.mat(0x8a8478, { r: 1 }); const rr = L.mulberry(9); for (let i = 0; i < 26; i++) { const a = rr() * 6.28, d = 18 + rr() * 34; const r0 = L.mesh(new THREE.DodecahedronGeometry(0.8 + rr() * 1.6, 0), rk, Math.cos(a) * d, hillY(Math.cos(a) * d, Math.sin(a) * d), Math.sin(a) * d, s); r0.rotation.set(rr(), rr(), rr()); if (Math.abs(Math.cos(a) * d) < 4 && Math.sin(a) > 0) r0.visible = false; }
  const n = Math.hypot(45, HY); const rd = L.mesh(new THREE.PlaneGeometry(4, n), L.mat(0xb8a27e, { r: 1 }), 0, HY / 2 + 0.06, 37.5, s); rd.rotation.x = -Math.atan2(45, HY); rd.castShadow = false;
  const rd2 = L.mesh(new THREE.PlaneGeometry(4, 600), L.mat(0xb8a27e, { r: 1 }), 0, 0.04, 70, s); rd2.rotation.set(-Math.PI / 2, 0, Math.PI / 2); rd2.castShadow = false;
  const rd3 = L.mesh(new THREE.PlaneGeometry(4, 40), L.mat(0xb8a27e, { r: 1 }), 0, 0.04, 80, s); rd3.rotation.x = -Math.PI / 2; rd3.castShadow = false;
  alps(s); trees(s, { n: o.trees ?? 170, ax: 360, az: 420, z0: 220, seed: 4, leaf: 0x24502a, leaf2: 0x3a6a2e, bushes: 0, clear: (x, z) => Math.hypot(x, z) < 64 || Math.abs(z - 70) < 6 || (Math.abs(x) < 6 && z > 60 && z < 100) || (o.clear ? o.clear(x, z) : false) });
  for (let i = 0; i < 6; i++) { const c = L.makeCloud(8 + i % 3 * 3); c.position.set(-300 + i * 120, 120 + (i % 2) * 30, -380); s.add(c); }
  const c = o.castle === false ? null : itterCastle(s, { y: HY, lit: o.lit, open: o.open });
  lights(s, { sky: ev ? 0xffc0a0 : 0xdfe9f7, ground: 0x5a7a3a, hi: ev ? 0.8 : dn ? 0.85 : 1.15, sun: ev ? 0xffa070 : dn ? 0xffc8a0 : 0xfff1d6, si: ev ? 1.6 : dn ? 1.7 : 2.5, dir: o.dir ?? (ev ? [-10, 5, 6] : dn ? [12, 6, 8] : [7, 10, 6]), target: o.target ?? V(0, HY, 0), sr: o.sr ?? 12, sunSprite: o.sun ?? false });
  return c; }
function wallPos(i) { return -7.2 + 1.6 * i; }
function runC(c, t, sp = 15, k = 1) { c.legs.forEach((l, i) => { l.hip.rotation.x = Math.sin(t * sp + i * Math.PI) * 0.8 * k; l.knee.rotation.x = Math.max(0, Math.sin(t * sp + i * Math.PI + 1)) * 1.0 * k; }); c.arms.forEach((a, i) => { a.sh.rotation.x = -Math.sin(t * sp + i * Math.PI) * 0.9 * k; a.el.rotation.x = -1.0; }); }
function candle2(s, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); s.add(g); L.mesh(L.cyl(0.05, 0.05, 0.3, 14), L.mat(0xf4ecd8, { r: 0.6 }), 0, 0.15, 0, g); const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.set(0.09, 0.18, 1); f.position.y = 0.38; g.add(f); const pl = new THREE.PointLight(0xffa050, 3, 4, 1.6); pl.position.y = 0.5; g.add(pl); return T => { f.scale.set(0.09 + Math.sin(T * 17) * 0.01, 0.18 + Math.sin(T * 11) * 0.02, 1); pl.intensity = 3 + Math.sin(T * 13) * 0.4; }; }
function ammoBar(g, W, H, k, frac, T) { if (k <= 0) return; const e = backOut(clamp(k)); g.save(); g.translate(W / 2, H * 0.3); g.scale(e, e); const w = W * 0.6, h = W * 0.09; g.fillStyle = 'rgba(10,12,20,0.75)'; g.beginPath(); g.roundRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 18); g.fill();
  const n = 10; for (let i = 0; i < n; i++) { const on = i < Math.ceil(frac * n); g.fillStyle = on ? (frac < 0.35 ? '#ff453a' : '#ffd60a') : 'rgba(255,255,255,0.15)'; if (frac < 0.35 && on && (T * 4) % 1 < 0.5) g.fillStyle = '#ff8a80'; g.beginPath(); g.roundRect(-w / 2 + i * w / n + 3, -h / 2, w / n - 6, h, 6); g.fill(); }
  g.font = `900 ${W * 0.045}px "Inter Display"`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('MUNITION', 0, -h / 2 - W * 0.04); g.restore(); }
function labelAt(ctx, g, W, H, obj, dy, txt, col, k, fs = 0.04) { const p = V(); obj.getWorldPosition(p); p.y += dy; p.project(ctx.camera); if (p.z > 1) return; chip(g, W, H, txt, col, (p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, k, fs); }
function spdLines(g, W, H, T, k = 1, dir = 1) { if (k <= 0) return; g.save(); g.strokeStyle = `rgba(255,255,255,${0.45 * k})`; g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = ((i * 0.618) % 1) * H, ph = (T * 3 + i * 0.37) % 1; const x = dir > 0 ? W * (1.2 - ph * 1.6) : W * (-0.2 + ph * 1.6); g.lineWidth = W * (0.003 + (i % 3) * 0.002); g.beginPath(); g.moveTo(x, y); g.lineTo(x + dir * W * 0.18, y); g.stroke(); } g.restore(); }

// ================= VIDEO 14 – Der Weihnachtsfrieden (1914) =================
const FG14 = 0x7c8270, FG14b = 0x666b5c, KH14 = 0x8f8355, KH14b = 0x766c46;
const W14 = (i, sh, pa, o = {}) => ({ skin: SKN[i % 6], shirt: sh, sleeve: sh, pants: pa, hair: HRS[i % 5], mustache: i % 2 === 0, armSkin: false, shoes: 0x2a1a10, ...o });
const TZ = 24, TF = -1.1; // trench line |z| and trench floor height
function clothify(h, col) { const m = L.mat(col, { fab: true, r: 0.9 }); h.traverse(x => { if (x.isMesh) x.material = m; }); return h; }
function feldm(c) { const h = new THREE.Group(); h.position.set(0, 0.24, 0); c.head.add(h); L.mesh(L.cyl(0.34, 0.33, 0.17, 28), L.mat(0x7c8270, { fab: true }), 0, 0.08, 0, h); L.mesh(L.cyl(0.335, 0.335, 0.06, 28), L.mat(0xb3202a, { fab: true }), 0, 0.02, 0, h); L.mesh(L.sph(0.035, 10), L.mat(0xe8e0c0, { r: 0.4 }), 0, 0.06, 0.33, h); return h; }
function tommyCap(c) { const h = new THREE.Group(); h.position.set(0, 0.25, 0); h.rotation.x = -0.08; c.head.add(h); const km = L.mat(KH14, { fab: true, r: 0.9 });
  L.mesh(L.cyl(0.39, 0.32, 0.13, 28), km, 0, 0.1, 0, h).scale.z = 1.05; L.mesh(L.cyl(0.32, 0.32, 0.08, 28), L.mat(KH14b, { fab: true }), 0, 0.02, 0, h); const v = L.mesh(L.box(0.4, 0.025, 0.18), L.mat(0x4a3018, { r: 0.4 }), 0, -0.02, 0.32, h); v.rotation.x = 0.3; L.mesh(L.box(0.08, 0.08, 0.02), L.mat(0xc8a040, { m: 0.8, r: 0.3 }), 0, 0.09, 0.33, h); return h; }
function deW(s, i, x, z, ry = 0, o = {}) { const c = guy(s, W14(i, FG14, FG14b), x, o.y ?? TF, z, ry); c.hat = (o.cap ?? i % 3 === 2) ? feldm(c) : clothify(pickel(c), 0x8f907a); belt(c, 0x1a1a1a); if (o.gun) gunUp(c); c.side = 'de'; return c; }
function brW(s, i, x, z, ry = Math.PI, o = {}) { const c = guy(s, W14(i + 3, KH14, KH14b), x, o.y ?? TF, z, ry); c.hat = tommyCap(c); belt(c, 0x6a4a22); if (o.gun) gunUp(c); c.side = 'br'; return c; }
function genDE(s, x, z, ry = 0) { const c = guy(s, W14(0, 0x6e7466, 0x5a5e52, { mustache: true, hair: 0xd8d8d8, belly: true }), x, 0, z, ry); c.hat = pickel(c, true); uniformTrim(c, { collar: 0xb3202a, belt: 0x111111 }); return c; }
function genBR(s, x, z, ry = 0) { const c = guy(s, W14(1, KH14, KH14b, { mustache: true, hair: 0xd8d8d8, belly: true }), x, 0, z, ry); c.hat = officerCap(c); samBrowne(c); for (const sx of [-1, 1]) L.mesh(L.box(0.06, 0.05, 0.02), L.mat(0xb3202a), sx * 0.07, 1.3, 0.13, c.g); return c; }
function xmasTree(sc = 1) { const g = new THREE.Group(); g.scale.setScalar(sc); const gm = L.mat(0x1f5a2e, { r: 0.85 }); L.mesh(L.cyl(0.04, 0.05, 0.25, 8), L.mat(0x5a3a1e), 0, 0.12, 0, g);
  for (let k = 0; k < 3; k++) L.mesh(new THREE.ConeGeometry(0.38 - k * 0.1, 0.42, 12), gm, 0, 0.38 + k * 0.24, 0, g);
  L.mesh(new THREE.OctahedronGeometry(0.07, 0), L.mat(0xffd84a, { e: 0xffb020, ei: 1.5, m: 0.6 }), 0, 1.12, 0, g);
  const fl = []; const pts = [[0.3, 0.32], [-0.28, 0.36], [0.05, 0.3], [0.2, 0.58], [-0.2, 0.6], [0.12, 0.82], [-0.1, 0.84]]; pts.forEach(([x, y], i) => { const a = i * 2.3; const cx = Math.cos(a) * Math.abs(x) * 0.9, cz = Math.sin(a) * Math.abs(x) * 0.9 + 0.08;
    L.mesh(L.cyl(0.012, 0.012, 0.07, 6), L.mat(0xf6f0dc), cx, y + 0.1, cz, g); const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); f.scale.set(0.05, 0.1, 1); f.position.set(cx, y + 0.17, cz); g.add(f); fl.push(f); });
  const pl = new THREE.PointLight(0xffb860, 2.5, 5, 1.6); pl.position.y = 0.7; g.add(pl);
  g.userData.flick = T => { fl.forEach((f, i) => f.scale.set(0.05 + Math.sin(T * 13 + i) * 0.008, 0.1 + Math.sin(T * 9 + i * 2) * 0.015, 1)); pl.intensity = 2.5 + Math.sin(T * 11) * 0.3; }; return g; }
let FROSTT = null; function frostTex() { return FROSTT || (FROSTT = L.canvasTex(512, 512, (g, w, h) => { const r = L.mulberry(21); g.fillStyle = '#c8c6bc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const v = r(); g.fillStyle = v < 0.45 ? `rgba(90,70,50,${r() * 0.35})` : `rgba(250,252,255,${r() * 0.6})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 8, 1 + r() * 4, r() * 3, 0, 7); g.fill(); } }, 30)); }
function trenchSet(s, o = {}) { const nt = o.night, fr = o.frost, rn = o.rain;
  s.background = nt ? L.skyTex('#04071a', '#0e1838', '#24305a') : rn ? L.skyTex('#5a626e', '#8a929a', '#a8aeb2') : L.skyTex('#7aa0d0', '#cfdcea', '#f6ece0');
  s.fog = new THREE.Fog(nt ? 0x101a36 : rn ? 0x8a9096 : 0xe6e6e4, o.f0 ?? 30, o.f1 ?? 260);
  const gm = new THREE.MeshStandardMaterial({ map: (fr || nt) ? frostTex() : mudTex(), roughness: rn ? 0.4 : 0.95, metalness: rn ? 0.1 : 0, color: nt ? 0xb0b8d0 : 0xffffff }); gm.map.wrapS = gm.map.wrapT = THREE.RepeatWrapping; gm.map.repeat.set(40, 12);
  const B = (w, h, d, x, y, z) => { const b = L.mesh(L.box(w, h, d), gm, x, y, z, s); b.castShadow = false; b.receiveShadow = true; return b; };
  B(240, 2, 2 * TZ - 1, 0, -1, 0); for (const sz of [-1, 1]) { B(240, 1, 3, 0, TF - 0.5, sz * (TZ + 1)); B(240, 2, 80, 0, -1, sz * (TZ + 2.5 + 40)); }
  const bm = new THREE.InstancedMesh(L.box(0.62, 0.22, 0.36), L.mat(nt ? 0x8a8070 : 0xb8a880, { r: 0.95, fab: true }), 2 * 2 * 110); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sx = new THREE.Vector3(1, 1, 1); let k = 0; const rr = L.mulberry(3);
  for (const sz of [-1, 1]) for (let row = 0; row < 2; row++) for (let i = 0; i < 110; i++) { const x = -44 + i * 0.8 + (row ? 0.4 : 0); if (row && (i % 3 === 1)) { M.compose(P.set(0, -50, 0), Q.identity(), Sx); } else M.compose(P.set(x, 0.11 + row * 0.2, sz * (TZ - 0.6 - row * 0.05)), Q.setFromAxisAngle(V(0, 1, 0), (rr() - 0.5) * 0.2), Sx); bm.setMatrixAt(k++, M); }
  bm.castShadow = true; bm.receiveShadow = true; s.add(bm);
  if (o.wire !== false) for (const sz of [-1, 1]) { const wf = wireFence(90); wf.position.set(0, 0, sz * 16); s.add(wf); }
  const cr = L.mulberry(o.seed ?? 8), dk = L.mat(0x3a2e22, { r: 1 }); for (let i = 0; i < 16; i++) { const x = (cr() - 0.5) * 60, z = (cr() - 0.5) * 28; if (Math.abs(x) < 6 && Math.abs(z) < 6) continue; const d = L.mesh(new THREE.CircleGeometry(1 + cr() * 1.5, 18), dk, x, 0.015, z, s); d.rotation.x = -Math.PI / 2; d.castShadow = false; const t = L.mesh(new THREE.TorusGeometry(1.2 + cr() * 1.4, 0.25, 6, 18), gm, x, 0.02, z, s); t.rotation.x = -Math.PI / 2; t.scale.z = 0.5; t.castShadow = false; }
  const tm = L.mat(0x3a2a1e, { r: 1 }); for (const [x, z, h] of [[-14, -40, 6], [9, -46, 5], [22, 38, 7], [-25, 44, 5.5], [30, -8, 4.5], [-30, 6, 5]]) { const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g); L.mesh(L.cyl(0.12, 0.25, h, 7), tm, 0, h / 2, 0, g); for (const [a, y] of [[0.9, 0.6], [-0.7, 0.75]]) { const b = L.mesh(L.cyl(0.05, 0.08, h * 0.35, 6), tm, Math.sin(a) * h * 0.12, h * y, 0, g); b.rotation.z = -a; } }
  if (nt) { const st = new THREE.BufferGeometry(); const p = []; const r2 = L.mulberry(5); for (let i = 0; i < 700; i++) { const a = r2() * 6.28, e = 0.15 + r2() * 1.2; p.push(Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.sin(a) * Math.cos(e) * 900); } st.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); s.add(new THREE.Points(st, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false })));
    const mn = sparkle(s, 0xe8f0ff, 60); mn.position.set(-200, 260, -600); mn.material.fog = false; }
  return lights(s, { sky: nt ? 0x5a6a9a : 0xdfe6ee, ground: nt ? 0x202838 : 0x6a5a48, hi: nt ? 0.55 : rn ? 0.9 : 1.1, sun: nt ? 0x9ab0e0 : fr ? 0xffe0c0 : 0xfff1d6, si: nt ? 0.7 : rn ? 0.9 : 2.2, dir: o.dir ?? (nt ? [-6, 10, -4] : [8, 7, 5]), target: o.target ?? V(0, 0, 0), sr: o.sr ?? 9, sunSprite: false, ri: nt ? 0.5 : 1.0 }); }
function photoCard() { const t = L.canvasTex(256, 192, (q, w, h) => { q.fillStyle = '#efe4c8'; q.fillRect(0, 0, w, h); q.fillStyle = '#b89a6a'; q.fillRect(12, 12, w - 24, h - 24); q.fillStyle = '#6a4a2a';
  for (const [x, y, r] of [[80, 70, 22], [130, 62, 24], [180, 90, 15]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.beginPath(); q.ellipse(x, y + r * 2.6, r * 1.3, r * 1.6, 0, 0, 7); q.fill(); } });
  const m = L.mesh(new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.6 })); return m; }
function notes2d(ctx, g, W, H, obj, T, k = 1, col = '#FFD60A') { if (k <= 0) return; const p = V(); obj.getWorldPosition(p); p.y += 0.5; p.project(ctx.camera); if (p.z > 1) return; const x0 = (p.x * 0.5 + 0.5) * W, y0 = (-p.y * 0.5 + 0.5) * H;
  g.save(); g.textAlign = 'center'; g.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const ph = (T * 0.6 + i / 3 + x0 * 0.001) % 1; const sz = W * 0.06; g.globalAlpha = k * Math.sin(ph * Math.PI); g.font = `900 ${sz}px "Inter Display"`; const x = x0 + Math.sin(T * 2 + i * 2) * W * 0.04 + (i - 1) * W * 0.03, y = y0 - ph * H * 0.12; g.lineWidth = sz * 0.14; g.strokeStyle = '#000'; g.strokeText(i % 2 ? '♫' : '♪', x, y); g.fillStyle = col; g.fillText(i % 2 ? '♫' : '♪', x, y); } g.restore(); }
function carol(c, T, i = 0) { c.expr('grin', 0.4 + 0.5 * Math.abs(Math.sin(T * 3.2 + i))); c.head.rotation.z = Math.sin(T * 1.6 + i) * 0.08; }
function frontMap(g, W, H, k, prog, T) { if (k <= 0) return; const x0 = W * 0.06, y0 = H * 0.11, w = W * 0.88, h = H * 0.46; const e = backOut(clamp(k)); g.save(); g.globalAlpha = clamp(k * 3); g.translate(W / 2, y0 + h / 2); g.scale(e, e); g.translate(-W / 2, -(y0 + h / 2));
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 30; g.fillStyle = '#e9dcb8'; g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.fill(); g.shadowColor = 'transparent'; g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, W * 0.04); g.clip();
  const P = (a, b) => [x0 + a * w, y0 + b * h]; g.fillStyle = '#6a9ac8'; g.beginPath(); [[0, 0], [0.62, 0], [0.55, 0.05], [0.42, 0.08], [0.33, 0.12], [0.24, 0.2], [0.12, 0.24], [0, 0.26]].forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.fill();
  g.beginPath(); [[0, 0], [0.22, 0], [0.18, 0.08], [0.06, 0.14], [0, 0.13]].forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.fillStyle = '#c8d8a8'; g.fill();
  const line = [[0.25, 0.19], [0.3, 0.3], [0.36, 0.42], [0.48, 0.5], [0.6, 0.55], [0.66, 0.68], [0.7, 0.8], [0.72, 0.95]]; const n = Math.max(2, Math.ceil(line.length * clamp(prog)));
  g.strokeStyle = '#c8202a'; g.lineWidth = W * 0.014; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([W * 0.025, W * 0.014]); g.beginPath(); line.slice(0, n).forEach(([a, b], i) => { const [x, y] = P(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]);
  g.font = `900 ${W * 0.036}px "Inter Display"`; g.textAlign = 'center'; const lab = (t, a, b, c = '#3a2a1a') => { const [x, y] = P(a, b); g.fillStyle = c; g.fillText(t, x, y); }; lab('GROSSBRITANNIEN', 0.2, 0.07); lab('NORDSEE', 0.42, 0.04, '#fff'); lab('FRANKREICH', 0.32, 0.72); lab('DEUTSCHLAND', 0.78, 0.3); lab('WESTFRONT', 0.6, 0.86, '#c8202a');
  const [fx, fy] = P(0.28, 0.24); const pu = 1 + 0.15 * Math.sin(T * 6); g.fillStyle = '#FFD60A'; g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.arc(fx, fy, W * 0.022 * pu, 0, 7); g.fill(); g.stroke(); g.restore();
  chip(g, W, H, 'FLANDERN', '#c8202a', fx + W * 0.16, fy, clamp(k * 3 - 1), 0.04); g.restore(); }

export const SHOTS = {
  // ---------- HOOK ----------
  h_drop(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 6 }); const c = deW(s, 0, 0, 0, 0, { y: 0, gun: true }); const b = brW(s, 1, 2.2, -3.5, Math.PI + 0.3, { y: 0 });
    const r = (u, t) => { c.pose('stand'); const k = clamp((u - 0.3) * 3); gunMode(c, 'port'); if (k > 0) { const g = c.gun; g.position.set(0.05 + 0.3 * k, 1.0 - 0.95 * k * k, 0.32 + 0.3 * k); g.rotation.set(-1.15 + (1.15 - Math.PI / 2) * k * 0 - 0.4 * k, 0, 0.25 + 1.2 * k); c.pose('armsUp'); }
      c.expr(k > 0.5 ? 'grin' : 'squint', 0.7); b.pose('stand'); b.expr(k > 0.6 ? 'smile' : 'squint');
      cam(ctx, V(0.6, 1.5, 4.6), V(0.3, 1.45, 3.7), V(0, 1.2, 0), V(0, 1.1, 0), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.6, 90, 0.2); chip(g, W, H, 'WEIHNACHTEN 1914', '#b3202a', W / 2, H * 0.15, (t - 0.2) * 3, 0.06); };
    return r;
  },
  h_party(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, 0), sr: 6 }); const tr = xmasTree(1.1); tr.position.set(0, 0, -0.4); s.add(tr); const ps = [deW(s, 0, -1.3, 0.2, 0.5, { y: 0 }), deW(s, 2, -0.6, 1.1, 0.25, { y: 0, cap: true }), brW(s, 0, 1.3, 0.2, -0.5, { y: 0 }), brW(s, 1, 0.6, 1.2, -0.2, { y: 0 })];
    const r = (u, t) => { tr.userData.flick(ctx.T); ps.forEach((c, i) => { c.pose(i % 2 ? 'cheer' : 'stand'); carol(c, ctx.T, i); if (i % 2 === 0) { c.arms[i ? 0 : 1].sh.rotation.set(-0.3, 0, (i ? -1 : 1) * 1.2); } }); ctx.grade = 'warm';
      cam(ctx, V(0.3, 1.4, 5.4), V(0.2, 1.35, 4.6), V(0, 1.0, 0.3), V(0, 1.0, 0.3), u, 52); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.7, 120, 0.2); chip(g, W, H, 'MIT DEM FEIND', '#2a7a3a', W / 2, H * 0.15, (u - 0.15) * 3, 0.06); };
    return r;
  },
  h_tale(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, 0), sr: 20 }); for (let i = 0; i < 5; i++) { const t = xmasTree(0.7); t.position.set(-8 + i * 4, 0.35, -TZ + 0.6); s.add(t); }
    const r = (u, t) => { cam(ctx, V(14, 9, 34), V(10, 7, 30), V(0, 0, -5), V(0, 0, -8), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.5, 80, 0.2); qmarks(g, W, H, T, clamp(u * 3) * (u < 0.5 ? 1 : 0), 0.5, 0.2); stampFit(g, W, H, 'WAHR!', (u - 0.5) * 2.5, '#2a9a3a', 0.2, -0.1); };
    return r;
  },
  // ---------- FRONT ----------
  map(ctx) {
    const s = ctx.scene; trenchSet(s, { rain: true, target: V(0, 0, 0), sr: 20 });
    const r = (u, t) => { cam(ctx, V(10, 12, 40), V(8, 11, 36), V(0, 0, 0), V(0, 0, 0), u, 50); };
    r.overlay = (g, W, H, u, T, t) => frontMap(g, W, H, t * 2.5, clamp((u - 0.15) * 1.6), T);
    return r;
  },
  trenches(ctx) {
    const s = ctx.scene; trenchSet(s, { rain: true, target: V(0, 0, 0), sr: 28 }); const ps = []; for (let i = 0; i < 6; i++) { ps.push(deW(s, i, -10 + i * 4, -TZ - 0.4, 0)); ps.push(brW(s, i, -9 + i * 4, TZ + 0.4)); }
    const r = (u, t) => { ps.forEach(c => { c.pose('stand'); c.expr('squint'); }); cam(ctx, V(20, 22, 38), V(15, 26, 30), V(-2, 0, 0), V(-2, 0, 0), u, 52); };
    r.overlay = (g, W, H, u, T, t) => { const k = clamp((u - 0.35) * 3); if (k > 0) { const a = V(-4, 0.3, -TZ).project(ctx.camera), b = V(-4, 0.3, TZ).project(ctx.camera); const ax = (a.x * 0.5 + 0.5) * W, ay = (-a.y * 0.5 + 0.5) * H, bx = (b.x * 0.5 + 0.5) * W, by = (-b.y * 0.5 + 0.5) * H;
        g.save(); g.globalAlpha = k; g.strokeStyle = '#FFD60A'; g.lineWidth = W * 0.01; g.setLineDash([W * 0.03, W * 0.015]); g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); g.stroke(); g.restore(); chip(g, W, H, 'NUR 50 M', '#c8202a', (ax + bx) / 2, (ay + by) / 2, (u - 0.6) * 3, 0.05); }
      labelAt(ctx, g, W, H, ps[4].head, 1.5, 'DEUTSCHE', '#4a5246', (u - 0.05) * 3, 0.04); labelAt(ctx, g, W, H, ps[5].head, 1.5, 'BRITEN', '#8a7a3a', (u - 0.2) * 3, 0.04); };
    return r;
  },
  nomans(ctx) {
    const s = ctx.scene; trenchSet(s, { rain: true, target: V(0, 0, 8), sr: 12 }); const fl = flashes(s, [V(-20, 3, -60), V(15, 4, -70), V(30, 3, 60)], 5);
    const r = (u, t) => { fl(ctx.T); cam(ctx, V(-3, 0.7, 20), V(-1, 0.9, 14), V(2, 0.6, 0), V(2, 0.8, -6), u, 52); };
    r.overlay = (g, W, H, u, T, t) => { rain2d(g, W, H, T, 0.6); chip(g, W, H, 'NIEMANDSLAND', '#3a3f48', W / 2, H * 0.15, (u - 0.05) * 3, 0.06); chip(g, W, H, 'LEBENSGEFAHR', '#b3202a', W / 2, H * 0.22, (u - 0.45) * 3, 0.05); };
    return r;
  },
  mud(ctx) {
    const s = ctx.scene; trenchSet(s, { rain: true, target: V(0, TF, TZ), sr: 6 }); const c = brW(s, 1, 0, TZ + 0.5, Math.PI, { gun: true });
    const r = (u, t) => { c.pose('clutch'); gunMode(c, 'port'); c.expr('sad'); tremble(c, ctx.T, 2.5); c.look(0, -0.3); cam(ctx, V(0.5, 1.1, TZ - 1.1), V(0.3, 1.0, TZ - 0.9), V(0, TF + 1.4, TZ + 0.5), V(0, TF + 1.45, TZ + 0.5), u, 52); };
    r.overlay = (g, W, H, u, T, t) => { rain2d(g, W, H, T, 1, 220); chip(g, W, H, 'KALT', '#1f5aa8', W * 0.25, H * 0.15, (u - 0.05) * 3, 0.05); chip(g, W, H, 'NASS', '#1f7aa8', W / 2, H * 0.15, (u - 0.25) * 3, 0.05); chip(g, W, H, 'SCHLAMM', '#6a4a22', W * 0.75, H * 0.15, (u - 0.45) * 3, 0.05); };
    return r;
  },
  homesick(ctx) {
    const s = ctx.scene; trenchSet(s, { rain: true, target: V(0, TF, -TZ), sr: 6 }); const c = deW(s, 1, 0, -TZ - 0.5, 0); const lt = L.makeLetter(0); c.arms[1].hand.add(lt); lt.position.set(0, -0.12, 0.12); lt.scale.setScalar(0.5); lt.rotation.set(-0.4, 0, 0);
    const r = (u, t) => { c.pose('holdR'); c.arms[1].sh.rotation.set(-1.0, 0, 0.3); c.arms[1].el.rotation.x = -0.9; c.expr(u > 0.5 ? 'sad' : 'dream', 0.7); c.look(0.2, -0.5); cam(ctx, V(0.5, 1.1, -TZ + 1.1), V(0.3, 1.0, -TZ + 0.9), V(0, TF + 1.35, -TZ - 0.5), V(0, TF + 1.4, -TZ - 0.5), u, 52); };
    r.overlay = (g, W, H, u, T, t) => { rain2d(g, W, H, T, 0.7); chip(g, W, H, 'ZU WEIHNACHTEN', '#b3202a', W / 2, H * 0.14, (u - 0.25) * 3, 0.05); chip(g, W, H, 'WIEDER ZU HAUSE?', '#2a7a3a', W / 2, H * 0.21, (u - 0.45) * 3, 0.05); };
    return r;
  },
  // ---------- HEILIGABEND ----------
  eve(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, TZ), sr: 6 }); const c = brW(s, 0, 1.6, TZ + 0.5, Math.PI - 0.3); const ts = []; for (let i = 0; i < 6; i++) { const t = xmasTree(0.55); t.position.set(-7.5 + i * 3, 0.33, -TZ + 0.55); s.add(t); ts.push(t); }
    const r = (u, t) => { ts.forEach(x => x.userData.flick(ctx.T)); c.pose('stand'); c.expr(u > 0.4 ? 'shock' : 'squint', 0.6); cam(ctx, V(-2.2, 0.85, TZ + 2.2), V(-2.0, 0.8, TZ + 1.9), V(-0.5, 0.3, -TZ), V(-0.5, 0.35, -TZ), u, 30); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.5, 80, 0.2); chip(g, W, H, 'HEILIGABEND', '#b3202a', W / 2, H * 0.15, (u - 0.05) * 3, 0.06); qmarks(g, W, H, T, (u - 0.5) * 2, 0.5, 0.28); };
    return r;
  },
  trees(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, -TZ), sr: 6 }); const ts = []; for (let i = 0; i < 4; i++) { const t = xmasTree(0.6); t.position.set(-2.7 + i * 1.8, 0.33, -TZ + 0.55); s.add(t); ts.push(t); }
    const ds = [0, 1, 2].map(i => deW(s, i, -1.8 + i * 1.8, -TZ - 0.4, 0));
    const r = (u, t) => { ts.forEach(x => x.userData.flick(ctx.T)); ds.forEach(c => { c.pose('stand'); c.expr('smile'); }); ctx.grade = 'warm'; cam(ctx, V(0.6, 0.9, -TZ + 6.0), V(0.3, 0.75, -TZ + 4.4), V(0, 0.55, -TZ), V(0, 0.55, -TZ), u, 48); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.5, 80, 0.2); chip(g, W, H, 'WEIHNACHTSBÄUME!', '#2a7a3a', W / 2, H * 0.15, (u - 0.15) * 3, 0.06); };
    return r;
  },
  sing(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, -TZ), sr: 6 }); const ts = []; for (let i = 0; i < 3; i++) { const t = xmasTree(0.6); t.position.set(-1.9 + i * 1.9, 0.33, -TZ + 0.55); s.add(t); ts.push(t); }
    const ds = [deW(s, 0, -0.95, -TZ - 0.4, 0.1), deW(s, 2, 0.95, -TZ - 0.4, -0.1, { cap: true })];
    const r = (u, t) => { ts.forEach(x => x.userData.flick(ctx.T)); ds.forEach((c, i) => { c.pose('stand'); carol(c, ctx.T, i); c.look(0, 0.3); }); ctx.grade = 'warm'; cam(ctx, V(0.3, 0.7, -TZ + 3.3), V(0.2, 0.65, -TZ + 2.7), V(0, 0.4, -TZ - 0.4), V(0, 0.45, -TZ - 0.4), u, 48); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.5, 80, 0.2); ds.forEach((c, i) => notes2d(ctx, g, W, H, c.head, T + i * 0.4, clamp(u * 4))); chip(g, W, H, '„STILLE NACHT“', '#1f3a8a', W / 2, H * 0.14, (u - 0.1) * 3, 0.06); };
    return r;
  },
  listen(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, TZ), sr: 6 }); const bs = [brW(s, 0, -0.9, TZ + 0.4, Math.PI - 0.1), brW(s, 2, 0.9, TZ + 0.4, Math.PI + 0.1)];
    const r = (u, t) => { bs.forEach((c, i) => { c.pose('stand'); c.expr(u > 0.4 ? 'smile' : 'shock', 0.6); c.arms[i ? 0 : 1].sh.rotation.set(-0.3, 0, (i ? -1 : 1) * 2.6); c.arms[i ? 0 : 1].el.rotation.z = (i ? -1 : 1) * 1.3; c.look(0, 0.2); }); cam(ctx, V(-6.4, TF + 1.8, TZ + 0.55), V(-5.8, TF + 1.7, TZ + 0.5), V(0.6, TF + 1.3, TZ + 0.2), V(0.6, TF + 1.35, TZ + 0.2), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.5, 80, 0.2); chip(g, W, H, 'DIE BRITEN HÖREN ZU', '#8a7a3a', W / 2, H * 0.15, (u - 0.1) * 3, 0.05); };
    return r;
  },
  singback(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, TZ), sr: 6 }); const bs = [brW(s, 0, -0.9, TZ + 0.4, Math.PI - 0.1), brW(s, 2, 0.9, TZ + 0.4, Math.PI + 0.1), brW(s, 4, 2.6, TZ + 0.4, Math.PI + 0.2)];
    const r = (u, t) => { bs.forEach((c, i) => { c.pose('stand'); carol(c, ctx.T, i); c.look(0, 0.3); }); ctx.grade = 'warm'; cam(ctx, V(0.8, 0.8, TZ - 3.6), V(0.6, 0.7, TZ - 3.0), V(0.4, 0.4, TZ + 0.4), V(0.5, 0.45, TZ + 0.4), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.5, 80, 0.2); bs.forEach((c, i) => notes2d(ctx, g, W, H, c.head, T + i * 0.3, clamp(u * 4), '#4CFF7A')); chip(g, W, H, 'UND SINGEN ZURÜCK', '#2a7a3a', W / 2, H * 0.15, (u - 0.1) * 3, 0.055); };
    return r;
  },
  cta(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, -TZ), sr: 6 }); const tr = xmasTree(0.8); tr.position.set(-1.1, 0.33, -TZ + 0.6); s.add(tr); const c = deW(s, 1, 0.5, -TZ + 0.3, 0.2, { y: 0.3 });
    const r = (u, t) => { tr.userData.flick(ctx.T); c.pose('stand'); c.arms[1].sh.rotation.set(0, 0, 2.4 + Math.sin(ctx.T * 6) * 0.3); c.expr('grin', 0.7); ctx.grade = 'warm'; cam(ctx, V(0.2, 1.4, -TZ + 5.5), V(0.1, 1.35, -TZ + 4.6), V(-0.2, 1.4, -TZ), V(-0.2, 1.4, -TZ), u, 50); };
    r.overlay = (g, W, H, u) => { snow2d(g, W, H, ctx.T, 0.5, 80, 0.2); ctaOverlay(g, W, H, u); };
    return r;
  },
  // ---------- WEIHNACHTSMORGEN ----------
  morning(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 20, dir: [-4, 3, -10] }); const sn = sun(s, [-4, 3, -10], '#ffe0b0', 300);
    const r = (u, t) => { cam(ctx, V(4, 1.6, 20), V(3, 2.6, 14), V(0, 1.5, -10), V(0, 2.5, -20), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, '25. DEZEMBER', '#b3202a', W / 2, H * 0.15, (u - 0.05) * 3, 0.06); chip(g, W, H, 'WEIHNACHTSMORGEN', '#c86a1a', W / 2, H * 0.22, (u - 0.3) * 3, 0.045); };
    return r;
  },
  climb(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, -TZ), sr: 6 }); const c = deW(s, 0, 0, -TZ - 0.4, 0); const o = [deW(s, 1, -1.8, -TZ - 0.4, 0), deW(s, 2, 1.8, -TZ - 0.4, 0, { cap: true })];
    const r = (u, t) => { const k = clamp((u - 0.1) / 0.5); c.g.position.y = TF + (0 - TF) * Math.sin(Math.min(1, k) * Math.PI / 2); c.g.position.z = -TZ - 0.4 + k * 2.6; c.pose('armsUp'); if (k >= 1) walk(c, t, 6), c.g.position.y = Math.abs(Math.sin(t * 6)) * 0.04, c.g.position.z = -TZ + 2.2 + (u - 0.6) * 4, c.pose('armsUp'); c.expr(k > 0.6 ? 'smile' : 'scared', 0.6);
      o.forEach(x => { x.pose('stand'); x.expr('shock', 0.5); }); cam(ctx, V(1.2, 1.2, -TZ + 8), V(0.8, 1.2, -TZ + 7), V(0, 0.6, -TZ), V(0, 1.0, -TZ + 1.5), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'OHNE WAFFEN', '#2a7a3a', W / 2, H * 0.15, (u - 0.4) * 3, 0.06); };
    return r;
  },
  noshot(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, TZ), sr: 6 }); const c = brW(s, 1, 0, TZ + 0.4, Math.PI, { gun: true });
    const r = (u, t) => { c.pose('stand'); const lw = u > 0.45; gunMode(c, lw ? 'port' : 'aim'); if (lw) { c.gun.position.y = 1.0 - clamp((u - 0.45) * 3) * 0.3; } c.expr(lw ? 'smile' : 'squint', 0.6); cam(ctx, V(0.3, 0.6, TZ - 2.6), V(0.2, 0.6, TZ - 2.2), V(0, 0.4, TZ + 0.4), V(0, 0.45, TZ + 0.4), u, 48); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'NIEMAND SCHIESST', '#2a7a3a', W / 2, H * 0.15, (u - 0.4) * 3, 0.06); };
    return r;
  },
  more(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 16 }); const ps = []; for (let i = 0; i < 7; i++) { ps.push(deW(s, i, -6 + i * 2, -TZ + 2 + (i % 2) * 1.5, 0, { y: 0, cap: i % 2 === 0 })); ps.push(brW(s, i, -5 + i * 2, TZ - 2 - (i % 2) * 1.5, Math.PI, { y: 0 })); }
    const r = (u, t) => { ps.forEach((c, i) => { const sd = c.side === 'de' ? 1 : -1; c.pose('stand'); walk(c, t + i * 0.3, 6); c.g.position.z = sd * (-TZ + 2 + ((i >> 1) % 2) * 1.5) + sd * t * 2.6; c.expr('smile'); }); cam(ctx, V(5, 7, -36), V(4, 5.5, -31), V(0, 0.5, 0), V(0, 0.8, 0), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'IMMER MEHR', '#2a7a3a', W / 2, H * 0.15, (u - 0.1) * 3, 0.06); };
    return r;
  },
  handshake(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 6 }); const a = deW(s, 0, -0.55, 0, Math.PI / 2 - 0.25, { y: 0 }), b = brW(s, 1, 0.55, 0, -Math.PI / 2 + 0.25, { y: 0 });
    const r = (u, t) => { [a, b].forEach((c, i) => { c.pose('stand'); c.arms[1].sh.rotation.set(-1.1, i ? 0.25 : -0.25, 0); c.arms[1].el.rotation.x = -0.2 + Math.sin(ctx.T * 6) * 0.15; c.expr('grin', 0.6); c.look(i ? -0.6 : 0.6, 0); });
      cam(ctx, V(0.4, 1.6, 4.2), V(0.2, 1.55, 3.0), V(0, 1.4, 0), V(0, 1.45, 0), u, 48); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'FEINDE GEBEN SICH', '#3a3f48', W / 2, H * 0.14, (u - 0.1) * 3, 0.05); chip(g, W, H, 'DIE HAND', '#2a7a3a', W / 2, H * 0.21, (u - 0.3) * 3, 0.06); };
    return r;
  },
  gifts(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 6 }); const a = deW(s, 2, -0.6, 0, Math.PI / 2 - 0.3, { y: 0, cap: true }), b = brW(s, 0, 0.6, 0, -Math.PI / 2 + 0.3, { y: 0 }); const ch = choco(); a.arms[1].hand.add(ch); ch.position.set(0, -0.1, 0.08); ch.rotation.set(0, 0, Math.PI / 2); const cg = cigPack(); b.arms[1].hand.add(cg); cg.position.set(0, -0.1, 0.06); cg.rotation.x = Math.PI;
    const bt = L.mesh(L.cyl(0.03, 0.03, 0.012, 14), L.mat(0xd8c070, { m: 0.9, r: 0.2 }), 0, -0.08, 0.06, a.arms[0].hand); bt.rotation.x = Math.PI / 2; const gl = sparkle(s, 0xfff2c0, 0.25);
    const r = (u, t) => { [a, b].forEach((c, i) => { c.pose('stand'); c.arms[1].sh.rotation.set(-1.15, i ? 0.25 : -0.25, 0); c.arms[1].el.rotation.x = -0.25; c.expr('grin', 0.6); c.look(i ? -0.5 : 0.5, -0.2); }); const k3 = u > 0.66; a.arms[0].sh.rotation.set(k3 ? -1.2 : 0, k3 ? 0.3 : 0, -0.12); bt.visible = k3; const p = V(); bt.getWorldPosition(p); gl.position.copy(p); gl.visible = k3; gl.scale.setScalar(0.25 + 0.1 * Math.sin(ctx.T * 8));
      cam(ctx, V(0.3, 1.5, 3.0), V(0.1, 1.45, 2.4), V(0, 1.25, 0), V(0, 1.3, 0), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'SCHOKOLADE', '#6a3a1a', W / 2, H * 0.14, (u - 0.05) * 3, 0.05); chip(g, W, H, 'ZIGARETTEN', '#8a7a3a', W / 2, H * 0.205, (u - 0.35) * 3, 0.05); chip(g, W, H, 'KNÖPFE', '#c8a020', W / 2, H * 0.27, (u - 0.65) * 3, 0.05); };
    return r;
  },
  photos(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 6 }); const a = deW(s, 1, -0.45, 0, Math.PI / 2 - 0.5, { y: 0 }), b = brW(s, 2, 0.55, 0.2, -Math.PI / 2 + 0.6, { y: 0 }); const pc = photoCard(); a.arms[1].hand.add(pc); pc.position.set(0, -0.12, 0.1); pc.rotation.set(-1.2, 0, 0);
    const r = (u, t) => { a.pose('stand'); a.arms[1].sh.rotation.set(-1.25, -0.4, 0); a.arms[1].el.rotation.x = -0.3; a.expr('smile'); a.look(0.4, -0.4); b.pose('stand'); b.expr(u > 0.4 ? 'grin' : 'smile', 0.6); b.look(-0.5, -0.4); b.head.rotation.x = 0.25;
      cam(ctx, V(0.9, 1.7, 2.4), V(0.6, 1.65, 1.9), V(0, 1.3, 0.1), V(0, 1.35, 0.1), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'FOTOS VON ZUHAUSE', '#c86a1a', W / 2, H * 0.15, (u - 0.1) * 3, 0.055); };
    return r;
  },
  graves(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 7 }); const wm = L.mat(0x6a4a2a, { r: 0.8 }); for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.position.set(-2.1 + i * 1.4, 0, -1.2); s.add(g); L.mesh(L.box(0.08, 1.0, 0.06), wm, 0, 0.5, 0, g); L.mesh(L.box(0.5, 0.08, 0.06), wm, 0, 0.75, 0, g); const m = L.mesh(L.sph(0.4, 12), L.mat(0x5a4a3a, { r: 1 }), 0, -0.25, 0.4, g); m.scale.set(1, 0.4, 1.6); }
    const ps = [deW(s, 0, -1.8, 1.2, 0.2, { y: 0 }), deW(s, 2, -0.6, 1.5, 0.1, { y: 0, cap: true }), brW(s, 0, 0.6, 1.5, -0.1, { y: 0 }), brW(s, 1, 1.8, 1.2, -0.2, { y: 0 })]; ps.forEach(c => c.hat.visible = false);
    const r = (u, t) => { ps.forEach(c => { c.pose('clutch'); c.expr('sad'); c.head.rotation.x = 0.35; c.look(0, -0.6); }); ctx.grade = 'sad'; cam(ctx, V(0.3, 2.0, -5.0), V(0.2, 1.9, -4.4), V(0, 1.1, 0.6), V(0, 1.1, 0.6), u, 52); };
    r.overlay = (g, W, H, u, T, t) => { };
    return r;
  },
  football(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 10, wire: false }); const ball = makeBall(); ball.scale.setScalar(1.4); s.add(ball);
    const caps = []; for (const [x, z] of [[-1.2, -6], [1.2, -6], [-1.2, 6], [1.2, 6]]) { const h = new THREE.Group(); h.position.set(x, 0, z); s.add(h); L.mesh(L.cyl(0.18, 0.18, 0.1, 16), L.mat(z < 0 ? 0x7c8270 : KH14, { fab: true }), 0, 0.05, 0, h); L.mesh(L.cyl(0.185, 0.185, 0.035, 16), L.mat(z < 0 ? 0xb3202a : KH14b), 0, 0.02, 0, h); caps.push(h); }
    const de = [deW(s, 0, -0.8, -1.5, 0, { y: 0, cap: true }), deW(s, 1, 1.4, -3, 0, { y: 0, cap: true })], br = [brW(s, 0, 0.6, 1.4, Math.PI, { y: 0 }), brW(s, 3, -1.5, 3, Math.PI, { y: 0 })]; const all = [...de, ...br];
    const r = (u, t) => { const ph = (t * 0.55) % 1, seg = Math.floor(t * 0.55) % 2; const A = seg ? V(0.6, 0, 1.2) : V(-0.8, 0, -1.3), B = seg ? V(-0.8, 0, -1.3) : V(0.6, 0, 1.2); ball.position.lerpVectors(A, B, ph); ball.position.y = 0.16 + Math.sin(ph * Math.PI) * 1.6; ball.rotation.x = t * 8;
      all.forEach((c, i) => { c.pose('stand'); runC(c, t + i * 0.7, 9, 0.6); c.expr('grin', 0.7); c.g.position.x += Math.sin(t * 1.3 + i) * 0.01; c.g.rotation.y = (c.side === 'de' ? 0 : Math.PI) + Math.sin(t + i) * 0.3; });
      cam(ctx, V(6.5, 2.4, 3.5), V(5.8, 2.2, 2.0), V(0, 0.9, 0), V(0, 0.9, -0.5), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'FUSSBALL IM', '#2a7a3a', W / 2, H * 0.14, (u - 0.05) * 3, 0.055); chip(g, W, H, 'NIEMANDSLAND', '#3a3f48', W / 2, H * 0.21, (u - 0.2) * 3, 0.055); labelAt(ctx, g, W, H, caps[0], 0.5, 'MÜTZEN = TOR', '#c86a1a', (u - 0.55) * 3, 0.035); };
    return r;
  },
  generals(ctx) {
    const s = ctx.scene; s.background = new THREE.Color(0x3a3430); lights(s, { dir: [3, 6, 5], sr: 4, sunSprite: false, hi: 0.9, si: 1.8 }); const room = L.mesh(L.box(10, 5, 16), new THREE.MeshStandardMaterial({ color: 0x8a7a62, roughness: 0.9, side: THREE.BackSide }), 0, 2.5, 0, s); room.castShadow = false;
    const a = genDE(s, -1.1, 0, 0.15), b = genBR(s, 1.1, 0, -0.15); const np = L.makeNewspaper('WEIHNACHTEN MIT DEM FEIND!', 'FRONT-ZEITUNG', 'FLANDERN — 1914'); a.arms[1].hand.add(np); np.scale.setScalar(0.35); np.position.set(0, -0.1, 0.15); np.rotation.x = -1.2;
    const r = (u, t) => { [a, b].forEach((c, i) => { c.pose('stand'); c.expr(u > 0.3 ? 'angry' : 'shock', 0.8); c.look(i ? -0.5 : 0.5, 0); tremble(c, ctx.T, u > 0.5 ? 2 : 0); }); a.arms[1].sh.rotation.set(-1.1, 0, 0.2); a.arms[1].el.rotation.x = -0.4; b.arms[1].sh.rotation.set(-0.3, 0, 2.6); b.arms[1].el.rotation.z = 0.8 + Math.sin(ctx.T * 10) * 0.3;
      cam(ctx, V(0, 1.75, 5.2), V(0, 1.7, 4.4), V(0, 1.5, 0), V(0, 1.55, 0), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'DIE GENERÄLE', '#3a3f48', W / 2, H * 0.14, (u - 0.05) * 3, 0.055); stampFit(g, W, H, 'VERBOTEN!', (u - 0.5) * 2.5, '#e8202a', 0.23, -0.1); };
    return r;
  },
  // ---------- DANACH ----------
  warback(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, TZ), sr: 6 }); const bs = [brW(s, 0, -0.9, TZ + 0.4, Math.PI, { gun: true }), brW(s, 2, 0.9, TZ + 0.4, Math.PI, { gun: true })]; const fl = flashes(s, [V(-8, 1, -TZ - 2), V(6, 1, -TZ - 2), V(-20, 4, -60)], 3);
    const r = (u, t) => { fl(ctx.T); bs.forEach((c, i) => { c.pose('stand'); gunMode(c, 'aim', ctx.T + i, u > 0.4); c.expr('sad'); }); ctx.grade = 'night'; ctx.shake = u > 0.4 ? 0.12 : 0; cam(ctx, V(6.4, TF + 1.8, TZ + 0.55), V(5.8, TF + 1.7, TZ + 0.5), V(-0.6, TF + 1.3, TZ + 0.1), V(-0.6, TF + 1.35, TZ + 0.1), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'DER KRIEG GEHT WEITER', '#b3202a', W / 2, H * 0.15, (u - 0.1) * 3, 0.05); };
    return r;
  },
  years(ctx) {
    const s = ctx.scene; trenchSet(s, { rain: true, target: V(0, 0, 0), sr: 20 }); const fl = flashes(s, [V(-8, 1, -TZ - 2), V(6, 1, -TZ - 2), V(10, 1, TZ + 2)], 4);
    const r = (u, t) => { fl(ctx.T); ctx.grade = 'night'; cam(ctx, V(14, 10, 30), V(12, 14, 26), V(0, 0, 0), V(0, 0, 0), u, 50); };
    r.overlay = (g, W, H, u, T, t) => { rain2d(g, W, H, T, 0.5); const y = 1914 + Math.min(4, Math.floor(clamp((u - 0.1) * 1.4) * 4.99)); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${W * 0.22}px "Inter Display"`; g.lineJoin = 'round'; g.lineWidth = W * 0.03; g.strokeStyle = '#000'; g.strokeText(String(y), W / 2, H * 0.22); g.fillStyle = y >= 1918 ? '#FFD60A' : '#fff'; g.fillText(String(y), W / 2, H * 0.22); g.restore(); chip(g, W, H, 'NOCH FAST 4 JAHRE', '#b3202a', W / 2, H * 0.32, (u - 0.6) * 3, 0.05); };
    return r;
  },
  human(ctx) {
    const s = ctx.scene; trenchSet(s, { frost: true, target: V(0, 0, 0), sr: 6 }); const tr = xmasTree(1.0); tr.position.set(0, 0, -0.9); s.add(tr); const a = deW(s, 0, -0.6, 0, Math.PI / 2 - 0.2, { y: 0 }), b = brW(s, 1, 0.6, 0, -Math.PI / 2 + 0.2, { y: 0 });
    const r = (u, t) => { tr.userData.flick(ctx.T); [a, b].forEach((c, i) => { c.pose('stand'); c.expr('smile'); c.look(i ? -0.6 : 0.6, 0); }); a.arms[1].sh.rotation.set(-0.5, 0, 0.8); b.arms[0].sh.rotation.set(-0.5, 0, -0.8); ctx.grade = 'warm';
      orbit(ctx, V(0, 1.4, 0), 4.6, 3.8, -0.5, 0.4, 1.7, 1.6, u, 48); };
    r.overlay = (g, W, H, u, T, t) => { chip(g, W, H, 'DER FEIND IST AUCH', '#3a3f48', W / 2, H * 0.14, (u - 0.3) * 3, 0.05); chip(g, W, H, 'NUR EIN MENSCH', '#2a7a3a', W / 2, H * 0.21, (u - 0.5) * 3, 0.06); };
    return r;
  },
  finale_title(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, 0), sr: 6 }); const tr = xmasTree(1.2); tr.position.set(0, 0, -0.6); s.add(tr); const ps = [deW(s, 0, -1.0, 0.3, 0.4, { y: 0 }), brW(s, 1, 1.0, 0.3, -0.4, { y: 0 })];
    const r = (u, t) => { tr.userData.flick(ctx.T); ps.forEach((c, i) => { c.pose('stand'); carol(c, ctx.T, i); }); ps[0].arms[1].sh.rotation.set(-0.3, 0, 1.4); ps[1].arms[0].sh.rotation.set(-0.3, 0, -1.4); ctx.grade = 'warm'; ctx.flash = clamp(1 - t * 4) * 0.6;
      orbit(ctx, V(0, 1.6, 0), 7, 6, 0.3, 0.0, 2.6, 2.2, u, 50); };
    r.overlay = (g, W, H, u, T, t) => { snow2d(g, W, H, T, 0.6, 100, 0.2); bigText(g, 'DER WEIHNACHTS-', W / 2, H * 0.12, W * 0.1, t / 1.2); bigText(g, 'FRIEDEN', W / 2, H * 0.185, W * 0.13, t / 1.2 - 0.1); bigText(g, '1914', W / 2, H * 0.25, W * 0.08, t / 1.2 - 0.2);
      if (t > 0.9) { g.save(); g.globalAlpha = clamp((t - 0.9) * 3); g.font = `800 ${W * 0.042}px "Inter Display"`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 12; g.fillText('EINE WAHRE GESCHICHTE', W / 2, H * 0.3); g.restore(); } };
    return r;
  },
  question(ctx) {
    const s = ctx.scene; trenchSet(s, { night: true, target: V(0, 0, -TZ), sr: 6 }); const tr = xmasTree(0.8); tr.position.set(-1.0, 0.33, -TZ + 0.6); s.add(tr); const c = deW(s, 1, 0.6, -TZ + 0.5, -0.1, { y: 0 });
    const r = (u, t) => { tr.userData.flick(ctx.T); c.pose('stand'); akimbo(c); c.expr(Math.sin(t * 0.8) > 0 ? 'smug' : 'smile'); ctx.grade = 'warm'; cam(ctx, V(0, 1.9, -TZ + 6.2), V(0, 1.9, -TZ + 5.6), V(-0.2, 1.3, -TZ), V(-0.2, 1.3, -TZ), u, 48); };
    r.overlay = (g2, W, H, u, T, t) => { snow2d(g2, W, H, T, 0.4, 70, 0.2);
      const k = clamp(t * 3); if (k <= 0) return; const e2 = 1 - Math.pow(1 - k, 3);
      g2.save(); g2.globalAlpha = e2; g2.fillStyle = 'rgba(10,12,30,0.55)'; g2.beginPath(); g2.roundRect(W * 0.05, H * 0.1, W * 0.9, H * 0.25, W * 0.05); g2.fill(); g2.restore();
      g2.save(); g2.translate(W / 2, H * 0.165); g2.scale(0.8 + 0.2 * e2, 0.8 + 0.2 * e2); g2.globalAlpha = e2; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
      const line = (txt, y, size, col) => { g2.font = `900 ${size}px "Inter Display"`; const tw = g2.measureText(txt).width; const f = Math.min(1, W * 0.84 / tw); g2.save(); g2.scale(f, f); g2.lineWidth = size * 0.18; g2.strokeStyle = '#000'; g2.strokeText(txt, 0, y / f); g2.fillStyle = col; g2.fillText(txt, 0, y / f); g2.restore(); };
      line('HÄTTEST DU DICH', 0, W * 0.075, '#fff'); line('RAUSGETRAUT?', W * 0.11, W * 0.085, '#FFD60A'); g2.restore();
      const bb = clamp(t * 3 - 1.2); if (bb > 0) { const pulse = 1 + 0.05 * Math.sin(T * 8);
        [['JA, KLAR!', '#3a9a4a', -1], ['NIEMALS', '#d62828', 1]].forEach(([tx, c2, sx]) => { g2.save(); g2.translate(W / 2 + sx * W * 0.21, H * 0.41 - W * 0.1); g2.scale(bb * pulse, bb * pulse); g2.fillStyle = c2; g2.strokeStyle = '#000'; g2.lineWidth = W * 0.008; g2.beginPath(); g2.roundRect(-W * 0.19, -W * 0.06, W * 0.38, W * 0.12, W * 0.06); g2.fill(); g2.stroke(); g2.fillStyle = '#fff'; g2.font = `900 ${W * 0.048}px "Inter Display"`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(tx, 0, 4); g2.restore(); });
        g2.save(); g2.globalAlpha = bb; g2.font = `800 ${W * 0.042}px "Inter Display"`; g2.textAlign = 'center'; g2.fillStyle = '#fff'; g2.shadowColor = 'rgba(0,0,0,0.7)'; g2.shadowBlur = 10; g2.fillText('SCHREIB ES IN DIE KOMMENTARE', W / 2, H * 0.48 - W * 0.1); g2.restore(); }
    };
    return r;
  },
};

export function bigText(g, txt, x, y, size, u) {
  const k = clamp(u * 5); if (k <= 0) return; const sc = 1.6 - 0.6 * (1 - Math.pow(1 - k, 3));
  g.save(); g.translate(x, y); g.scale(sc, sc); g.font = `900 ${size}px "Inter Display"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(txt).width; if (w > 0.9 * g.canvas.width / sc) { const f = 0.9 * g.canvas.width / sc / w; g.scale(f, f); }
  for (let i = 12; i > 0; i--) { g.fillStyle = `rgb(${90 - i * 4},${90 - i * 4},${100 - i * 4})`; g.fillText(txt, i * 0.6, i * 0.9); }
  const gr = g.createLinearGradient(0, -size / 2, 0, size / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c9d3dd'); g.fillStyle = gr; g.fillText(txt, 0, 0);
  g.lineWidth = size * 0.03; g.strokeStyle = '#3a3f48'; g.strokeText(txt, 0, 0); g.restore();
}
export { guy, lights, fedora, magnifier, bear, beret, dog, cam, sparkle, pocketWatch, kemal, lvb, grandPiano };
