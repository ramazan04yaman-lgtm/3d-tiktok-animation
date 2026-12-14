// ---------- Helfer ----------
const flash = (k, col = '255,40,30') => { if (k > 0) svg.push(`<rect x="0" y="0" width="1080" height="1920" fill="rgba(${col},${(0.35 * k).toFixed(3)})"/>`); };
function chip(text, x, y, k, col = '#f3c63f') { if (k <= 0) return; ui.push(`<div class="pill" style="left:${x}px;top:${y}px;border-color:${col};transform:translate(-50%,-50%) scale(${back(k)})">${text}</div>`); }
function title(text, y, k, size = 92, col = '#ffe14a') { if (k <= 0) return; const s = back(k); svg.push(`<text x="540" y="${y}" text-anchor="middle" font-family="M" font-weight="900" font-size="${size}" fill="${col}" stroke="#000" stroke-width="16" paint-order="stroke" transform="translate(540,${y}) scale(${s}) translate(-540,${-y})">${text}</text>`); }
function icon(ok, x, y, k) { if (k <= 0) return; const s = back(k);
  svg.push(`<g transform="translate(${x},${y}) scale(${s})"><circle r="62" fill="${ok ? '#2fbf5b' : '#fff'}" stroke="#000" stroke-width="9"/>` + (ok ? '<path d="M-30 2 L-8 24 L32 -22" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M-27 -27 L27 27 M27 -27 L-27 27" stroke="#e8323c" stroke-width="17" stroke-linecap="round"/>') + '</g>'); }
function ring(p, k, col = '#e8323c', r0 = 70) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<circle cx="${x}" cy="${y}" r="${(r0 * back(k)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="9"/>`); }
function burst(p, k, text) { if (k <= 0 || k >= 1) return; const [x, y] = proj(p); const s = back(clamp(k * 3)); const a = 1 - clamp((k - 0.6) / 0.4);
  svg.push(`<g transform="translate(${x},${y - 40}) scale(${s * 1.3})" opacity="${a.toFixed(2)}"><path d="M0 -80 L22 -28 L78 -40 L38 2 L70 50 L14 32 L0 84 L-14 32 L-70 50 L-38 2 L-78 -40 L-22 -28 Z" fill="#ffe14a" stroke="#000" stroke-width="7"/><text y="14" text-anchor="middle" font-family="M" font-weight="900" font-size="28" fill="#111">${text}</text></g>`); }
function emo(e, p, k, size = 90) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="Noto Color Emoji" transform="translate(${x},${y}) scale(${back(k)}) translate(${-x},${-y})">${e}</text>`); }
function measureV(a, b, k, text, left = false) { if (k <= 0) return; const [x0, y0] = proj(a), [x1, y1] = proj(b); const xe = lerp(x0, x1, ease(k)), ye = lerp(y0, y1, ease(k));
  svg.push(`<line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#000" stroke-width="14" stroke-linecap="round"/><line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#ffe14a" stroke-width="7" stroke-linecap="round"/>`);
  for (const [x, y] of [[x0, y0], [xe, ye]]) svg.push(`<line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="#000" stroke-width="12" stroke-linecap="round"/><line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="#ffe14a" stroke-width="6" stroke-linecap="round"/>`);
  if (k > 0.6) svg.push(`<text x="${(x0 + x1) / 2 + (left ? -40 : 40)}" y="${(y0 + y1) / 2 + 18}" text-anchor="${left ? 'end' : 'start'}" font-family="M" font-weight="900" font-size="${(54 * back((k - 0.6) / 0.4)).toFixed(1)}" fill="#ffe14a" stroke="#000" stroke-width="10" paint-order="stroke">${text}</text>`); }
const WP = (i, pre, n) => WT(i, pre, n);
const kk = (T, i, w, d = 0.3, n) => clamp((T - WP(i, w, n)) / d);
const cm = (pos, look, fov, T, up = 0.085) => { cam(pos, look.clone().add(V(0, pos.distanceTo(look) * up, 0)), fov, T, 0.004); sky.position.copy(camera.position); };
// ruhige Kamera: keine automatische Kreisfahrt, kein Zoom-Ruck nach Schnitten, kein Wackeln
cam = function (pos, look, fov = 40) { LOOK = look.clone(); camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); camera.updateMatrixWorld(true); };
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function windLines(p, k, T) { if (k <= 0) return; const [x, y] = proj(p); for (let i = 0; i < 6; i++) { const yy = y - 260 + i * 95, ph = ((T * 1.6 + i * 0.37) % 1); const x0 = x - 520 + ph * 300; svg.push(`<path d="M${x0} ${yy} q 120 -30 240 0 t 240 0" fill="none" stroke="rgba(255,255,255,${(0.8 * k * Math.sin(ph * Math.PI)).toFixed(2)})" stroke-width="9" stroke-linecap="round"/>`); } }
function bar(label, v, k, col) { if (k <= 0) return; const s = back(k); svg.push(`<g transform="translate(540,1330) scale(${s}) translate(-540,-1330)"><text x="540" y="1300" text-anchor="middle" font-family="M" font-weight="900" font-size="46" fill="#fff" stroke="#000" stroke-width="9" paint-order="stroke">${label}</text><rect x="250" y="1320" width="580" height="60" rx="18" fill="#111c" stroke="#000" stroke-width="7"/><rect x="258" y="1328" width="${(564 * clamp(v)).toFixed(0)}" height="44" rx="12" fill="${col}"/></g>`); }
function counter(txt, k) { if (k <= 0) return; svg.push(`<text x="540" y="1330" text-anchor="middle" font-family="M" font-weight="900" font-size="78" fill="#ffe14a" stroke="#000" stroke-width="13" paint-order="stroke">${txt}</text>`); }
let FILT = 'none', BOK = 1;
// ---------- Layout: Chips oben (470/560/650), Untertitel 860, Motiv immer im Band darunter ----------
const BAND = { x0: 90, x1: 990, y0: 1000, y1: 1730 };
window.SUBJ = []; function frame(pts, dir, fov = 40, pad = 1.08, band = BAND) { SUBJ = pts; dir = dir.clone().normalize(); const c = new THREE.Box3().setFromPoints(pts).getCenter(V(0, 0, 0)); camera.fov = fov; camera.updateProjectionMatrix();
  const bb = () => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const [x, y] = proj(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; };
  const place = d => { camera.position.copy(c).addScaledVector(dir, d); if (camera.position.y < 0.5) camera.position.y = 0.5; camera.lookAt(c); camera.updateMatrixWorld(true); };
  let lo = 1, hi = 250; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; place(m); const [x0, x1, y0, y1] = bb(); if ((x1 - x0) * pad <= band.x1 - band.x0 && (y1 - y0) * pad <= band.y1 - band.y0) hi = m; else lo = m; }
  place(hi); const [x0, x1, y0, y1] = bb(); const d = camera.position.distanceTo(c), u = Math.tan(fov * Math.PI / 360) * d / (H / 2);
  const up = V(0, 1, 0).applyQuaternion(camera.quaternion), rt = V(1, 0, 0).applyQuaternion(camera.quaternion);
  const look = c.clone().addScaledVector(up, ((band.y0 + band.y1) / 2 - (y0 + y1) / 2) * u).addScaledVector(rt, ((x0 + x1) / 2 - (band.x0 + band.x1) / 2) * u);
  return { pos: camera.position.clone(), look }; }
const shoot = (f, fov = 40) => { cam(f.pos, f.look, fov); sky.position.copy(camera.position); };
const dirA = (yaw, pitch) => V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
const ICON_Y = 760;
function emo2(e, x, y, k, rot = 0, size = 110) { if (k <= 0) return; svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="Noto Color Emoji" transform="translate(${x},${y}) rotate(${rot}) scale(${back(k)}) translate(${-x},${-y})">${e}</text>`); }
// ---------- Layout ----------
const HB = V(2.5, 0, 25); const BP = V(2.5, 0, 25.6); // Mitte des Drehorts, Bau-Eingang
const sh = (i, T, d) => ease(clamp((T - S[i].start) / (d || (S[i].end - S[i].start + 0.4))));
function HDo(opt) { dachs(Object.assign({ T: GT }, opt)); if (!HD.root.visible) return; const p = HD.root.position; blobs[0].visible = (opt.air || 0) < 0.15 && (opt.air || 0) > -0.05 && !XS.visible; blobs[0].position.set(p.x, 0.02, p.z); blobs[0].scale.set(0.55, 1.1, 1); blobs[0].rotation.z = -HD.root.rotation.y; }
function LIo(opt) { loewe(Object.assign({ T: GT }, opt)); if (!LI.root.visible) return; const p = LI.root.position; blobs[1].visible = !XS.visible; blobs[1].position.set(p.x, 0.02, p.z); blobs[1].scale.set(1.2, 2.6, 1); blobs[1].rotation.z = -LI.root.rotation.y; }
function walkD(fn, a, b, k, stride, opt = {}) { const p = a.clone().lerp(b, clamp(k)); fn(Object.assign({ pos: p, yaw: yawTo(a, b), walk: a.distanceTo(p) / stride * Math.PI * 2, amp: k > 0 && k < 1 ? 1 : 0 }, opt)); return p; }
const liMouth = () => { LI.root.updateMatrixWorld(true); return LI.headG.localToWorld(V(0, -LI.d.head.H * 0.15, LI.d.head.L * 0.8)); };
const clawW = () => HD.claws[2].getWorldPosition(V(0, 0, 0));
// Dachs im Maul des Löwen: Nacken an die Maulposition
function heldBy(T, extra = {}) { const m = liMouth(); const yaw = LI.root.rotation.y + Math.PI / 2; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); const p = m.clone().addScaledVector(fw, -0.3); HDo(Object.assign({ pos: V(p.x, 0, p.z), yaw, air: m.y - 0.33, walk: T * 14, amp: 0.8, pitch: 0.15, head: -0.2 }, extra)); }
const FLOOR = x => tunnelY(x);
function hideAll() { poseDino(HD, { vis: false }); poseDino(LI, { vis: false }); KO.root.visible = false; blobs.forEach(b => b.visible = false); [SC, LARV, BURROW, STINK, DIRT].forEach(o => o.visible = false); HD.bones.rotation.set(0, 0, 0); VENOM.visible = false; xrayD(HD, false); }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { era('eu'); G.eu.visible = false; ground.material.map = floorTex; mood(md); sunAt3(HB.clone(), 22); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 35; scene.fog.far = 420; underground(false); hideAll(); SUBJ = []; }
// Kamera unter der Erde (Querschnitt): fester Blick auf die Tunnelwand
function shootXS(pts, yaw = 0, pitch = 0.04, fov = 34, pad = 1.3) { const f = frame(pts, dirA(yaw, pitch), fov, pad); if (f.pos.z < XZ + 1.2) f.pos.z = XZ + 1.2; shoot(f, fov); }
const shots = [
  // 0: kleiner Dachs in der Savanne – der Löwe kommt
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none';
    walkD(HDo, V(1.2, 0, 24.0), V(2.6, 0, 25.4), sh(0, T, 5.6), 0.32, { head: 0.1 });
    const kL = clamp((T - WP(0, 'löwe') + 1.2) / 3.5); walkD(LIo, V(-2.0, 0, 21.4), V(-0.3, 0, 23.0), ease(kL), 1.6, { head: 0.15 });
    shoot(frame([...hdPts(), ...liPts()], dirA(2.05 + 0.1 * sh(0, T), 0.1), 28, 1.0));
    tag('KLEINER DACHS', hdHead(), kk(T, 0, 'dachs'), 120, -330); alertChip('DER LÖWE', kk(T, 0, 'löwe')); tag('KÖNIG DER TIERE', liHead(), kk(T, 0, 'könig'), -60, -300); },
  // 1: dicke Haut – Löwenzähne kommen kaum durch
  (T) => { stage(1, T); const P = HB.clone(); HDo({ pos: P, yaw: Math.PI / 2, head: 0.05, T });
    const tB = WP(1, 'löwenzähne'); const bite = Math.max(0, Math.sin(clamp((T - tB + 0.2) / 1.4) * Math.PI * 2)); LIo({ pos: P.clone().add(V(-0.05, 0, -1.2)), yaw: 0, rear: -0.18, head: 0.6 + 0.25 * bite, jaw: 0.55 * (1 - bite) + 0.1 });
    shoot(frame([...hdPts(), liHead(), liNose()], dirA(1.85 - 0.15 * sh(1, T), 0.12), 30, 1.15), 30); BOK = 0.6;
    tag('6 MM DICKE HAUT', HD.torso.localToWorld(V(0.08, 0.12, -0.05)), kk(T, 1, 'dick'), 160, 300); icon(false, 540, ICON_Y - 40, kk(T, 1, 'kaum')); burst(HD.torso.localToWorld(V(0, 0.14, 0)), clamp((T - WP(1, 'kaum') + 0.3) / 0.9), 'TOCK!'); },
  // 2: packt dich im Nacken
  (T) => { stage(2, T); const tP = WP(2, 'packt'); const k = clamp((T - tP + 0.3) / 0.6); LIo({ pos: HB.clone().add(V(-0.6, 0, -1.0)), yaw: 0.35, head: lerp(0.6, -0.15, ease(k)), jaw: 0.15 });
    if (k > 0.1) heldBy(T); else HDo({ pos: HB.clone(), yaw: 0.35 + Math.PI / 2 });
    shoot(frame([...liPts(), ...hdPts()], dirA(1.25, 0.12), 32, 1.2), 32);
    alertChip('GEPACKT!', kk(T, 2, 'packt')); tag('NACKEN', HD.torso.localToWorld(V(0, 0.1, 0.25)), kk(T, 2, 'nacken'), 180, 320); },
  // 3: lockere Haut – umdrehen im eigenen Fell, Biss in die Nase
  (T) => { stage(3, T); const tN = WP(3, 'nase') - 0.35; const turn = clamp((T - WP(3, 'umdrehen')) / 0.9);
    if (T < tN) { LIo({ pos: HB.clone().add(V(-0.6, 0, -1.0)), yaw: 0.35, head: -0.15, jaw: 0.15 }); heldBy(T, { amp: 0.3 }); xrayD(HD, true); HD.bones.rotation.z = Math.PI * ease(turn); FILT = 'saturate(0.55) brightness(0.9) contrast(1.1)';
      shoot(frame([...hdPts()], dirA(1.45, 0.1), 26, 1.25), 26); BOK = 0.5; tag('LOCKERE HAUT', HD.torso.localToWorld(V(0, 0.16, -0.1)), kk(T, 3, 'locker'), -150, -340); tag('KÖRPER DREHT SICH', HD.torso.localToWorld(V(0, 0, 0.1)), clamp((T - WP(3, 'umdrehen')) / 0.4), 150, 330); }
    else { const kb = clamp((T - tN) / 0.35); LIo({ pos: HB.clone().add(V(-0.6, 0, -1.0)), yaw: 0.35, head: -0.15 - 0.4 * kb, jaw: 0.15 + 0.6 * kb, rear: 0.12 * kb }); const n = liNose(); const yaw = 0.35 + Math.PI; HDo({ pos: V(n.x + Math.sin(yaw) * 0.38, 0, n.z + Math.cos(yaw) * 0.38), yaw, air: n.y - 0.32, pitch: -0.35, jaw: 0.5 - 0.5 * kb, walk: T * 14, amp: 0.6 });
      shoot(frame([liHead(), n, ...hdPts()], dirA(0.55, 0.12), 30, 1.4), 30); BOK = 0.5; flash(1 - clamp((T - tN - 0.3) / 0.3)); burst(n, clamp((T - tN - 0.25) / 1.0), 'AUA!'); emo('😭', liHead().add(V(0, 0.45, 0)), clamp((T - tN - 0.5) / 0.3), 80); } },
  // 4: zehnmal schwerer – wirft dich durchs Gras
  (T) => { stage(4, T); const tS = WP(4, 'schleudert'); const k = clamp((T - tS - 0.15) / 1.1); const L0 = HB.clone().add(V(-1.4, 0, -0.4)); const p0 = HB.clone().add(V(-0.4, 0, -0.1)), p1 = HB.clone().add(V(2.8, 0, 1.4));
    const sw = Math.sin(clamp((T - tS + 0.25) / 0.5) * Math.PI); LIo({ pos: L0, yaw: Math.PI / 2, head: 0.35 + 0.3 * sw, headY: -0.5 * sw, jaw: 0.2 });
    if (k <= 0) HDo({ pos: p0, yaw: -Math.PI / 2, head: -0.1, jaw: 0.3 }); else { const p = p0.clone().lerp(p1, easeOut(k)); HDo({ pos: p, yaw: -Math.PI / 2 + k * 2, air: Math.sin(Math.PI * Math.min(1, k * 1.15)) * 1.0 + 0.01, roll: k * Math.PI * 3, walk: T * 10, amp: 0.8 }); }
    shoot(frame([...liPts(), p0, p1, p1.clone().add(V(0, 1.1, 0))], dirA(0.15, 0.12), 34, 1.15));
    alertChip('10× SCHWERER', kk(T, 4, 'zehnmal')); tag('190 KG', liHead(), kk(T, 4, 'schwerer'), -60, 360); if (k <= 0) tag('12 KG', hdHead(), kk(T, 4, 'als'), 80, -380); },
  // 5: Grabkrallen – in Sekunden im Boden
  (T) => { stage(5, T); const tD = WP(5, 'sekunden') - 0.3; const kd = clamp((T - tD) / 1.6); const P = HB.clone();
    HDo({ pos: P, yaw: -0.5, head: 0.2 + 0.3 * kd, dig: kd > 0 ? 1 : 0, air: -0.42 * ease(kd), pitch: 0.4 * clamp(kd * 3) });
    if (kd > 0) { BURROW.visible = kd > 0.35; BURROW.position.copy(P).add(V(Math.sin(-0.5) * 0.15, 0, Math.cos(-0.5) * 0.15)); BURROW.scale.setScalar(0.55 * ease(clamp((kd - 0.35) / 0.4))); dirt(P.clone().add(V(0, 0.05, 0)), T, Math.min(1, kd * 3) * (1 - clamp((kd - 0.9) / 0.1)), V(0, 1, 0), V(Math.sin(2.64), 0, Math.cos(2.64))); }
    if (kd < 0.15) { shoot(frame([clawW(), hdHead(), HD.legs.find(l => l.front).ft.getWorldPosition(V(0, 0, 0))], dirA(-0.1, 0.18), 30, 2.6), 30); BOK = 0.6; tag('4 CM GRABKRALLEN', clawW(), kk(T, 5, 'krallen'), 170, 300); }
    else { shoot(frame([P.clone().add(V(-1.4, 0, -1.4)), P.clone().add(V(1.4, 0.6, 1.4))], dirA(0.5, 0.3), 32, 1.1), 32); alertChip('IN SEKUNDEN WEG', kk(T, 5, 'sekunden')); } },
  // 6: Löwe legt sich vor den Bau und wartet
  (T) => { stage(6, T); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55); const L = BP.clone().add(V(0.2, 0, 2.3));
    const lie = clamp((T - WP(6, 'legt')) / 0.8); LIo({ pos: L, yaw: Math.PI + 0.1, lie: ease(lie), head: 0.25 + 0.1 * Math.sin(T * 0.8), headY: 0.15 * Math.sin(T * 0.5) });
    shoot(frame([...liPts(), BP, BP.clone().add(V(0, 0.3, 0))], dirA(2.0 + 0.1 * sh(6, T), 0.16), 34, 1.2));
    tag('DEIN BAU', BP.clone().add(V(0, 0.1, 0)), kk(T, 6, 'bau'), -120, 330); emo2('⏳', 540, ICON_Y - 30, kk(T, 6, 'wartet'), 10 * Math.sin(T * 3)); },
  // 7: unter der Erde: Larven, Wurzeln, Skorpione (Querschnitt)
  (T) => { stage(7, T); underground(true); const x = 2.5 + 1.6; HDo({ pos: V(x, FLOOR(x), XZ + 0.32), yaw: Math.PI / 2, air: FLOOR(x), head: 0.45, jaw: 0.25 + 0.25 * Math.sin(T * 9), T });
    LIo({ pos: V(2.5 - 2.6, 0, XZ - 0.9), yaw: Math.PI / 2, lie: 1, head: 0.2 });
    const lk = clamp((T - WP(7, 'larven') + 0.3) / 0.3) * (1 - clamp((T - WP(7, 'wurzeln')) / 0.4)); LARV.visible = lk > 0.01; LARV.position.set(x + 0.42, FLOOR(x), XZ + 0.32); LARV.scale.setScalar(Math.max(0.01, lk) * 1.3);
    const sk = clamp((T - WP(7, 'skorpione') + 0.6) / 0.3) * (1 - clamp((T - WP(7, 'skorpione') - 0.4) / 0.3)); SC.visible = sk > 0.01; SC.position.set(x + 0.48, FLOOR(x), XZ + 0.32); SC.rotation.y = -Math.PI / 2; SC.scale.setScalar(Math.max(0.01, sk) * 2.2);
    shootXS([V(x - 0.5, FLOOR(x), XZ), V(x + 0.8, FLOOR(x) + 0.75, XZ), V(-0.6, 0.6, XZ - 0.9)], 0.05, 0.04, 34, 1.15);
    tag('LARVEN', V(x + 0.42, FLOOR(x) + 0.04, XZ + 0.32), kk(T, 7, 'larven'), 120, -340); tag('WURZELN', V(x + 1.4, -0.75, XZ), kk(T, 7, 'wurzeln'), 60, -300); tag('GIFTIGER SKORPION', V(x + 0.48, FLOOR(x) + 0.06, XZ + 0.32), kk(T, 7, 'skorpione'), 0, 330); },
  // 8: Kobra im Bau
  (T) => { stage(8, T); underground(true); const x = 2.5 + 1.2; HDo({ pos: V(x, 0, XZ + 0.32), yaw: Math.PI / 2, head: 0.1, jaw: 0.3, air: FLOOR(x) });
    const tK = WP(8, 'kobra'), tB = WP(8, 'beißt'); const rr = ease(clamp((T - tK + 0.6) / 0.6)); const st = Math.sin(Math.PI * clamp((T - tB + 0.15) / 0.45));
    poseSnake(KO, { pos: V(x + 1.55, FLOOR(x + 1.55), XZ + 0.32), yaw: -Math.PI / 2, L: 1.6, r: 0.055, rise: 0.08 + 0.36 * rr, hood: rr, T, ph: T, amp: 0.3, jaw: 0.15 + 0.7 * st, lunge: 0.55 * st, tongue: Math.sin(T * 5) > 0.4 ? 1 : 0 });
    shootXS([V(x - 0.4, FLOOR(x), XZ), V(x + 2.2, FLOOR(x) + 0.75, XZ)], 0.05, 0.04, 34, 1.2); flash(clamp(st * 1.4 - 0.4) * 0.8);
    alertChip('KOBRA!', kk(T, 8, 'kobra')); tag('GIFTZÄHNE', snMouthW(KO), kk(T, 8, 'beißt'), 120, -320); },
  // 9: fast immun: Gift im Körper, umkippen, aufwachen, Kobra fressen
  (T) => { stage(9, T); underground(true); const x = 2.5 + 1.2; const tK = WP(9, 'kippst'), tW = WP(9, 'wachst'), tF = WP(9, 'frisst'); const down = ease(clamp((T - tK) / 0.4)) * (1 - ease(clamp((T - tW) / 0.5)));
    const xr = T < tK + 0.2; xrayD(HD, xr); if (xr) { FILT = 'saturate(0.6) brightness(0.92) contrast(1.1)'; VENOM.visible = true; const g = ease(clamp((T - S[9].start) / 2.2)); VENOM.position.set(0, 0.03, lerp(0.3, 0, g)); VENOM.scale.set(0.05 + 0.08 * g, 0.04 + 0.06 * g, 0.06 + 0.25 * g); VENOM.material.opacity = 0.6 - 0.25 * clamp((T - S[9].start - 2) / 1.2); }
    HDo({ pos: V(x, 0, XZ + 0.32), yaw: Math.PI / 2, air: FLOOR(x), roll: down * 1.45, head: 0.1 + (T > tF ? 0.35 : 0), jaw: T > tF ? 0.3 + 0.3 * Math.sin(T * 10) : 0.1 });
    const eat = clamp((T - tF) / 0.9); poseSnake(KO, { pos: V(x + 0.5 + 0.9 * (1 - eat) * 0 + 0.45, FLOOR(x) + 0.01, XZ + 0.32), yaw: -Math.PI / 2, L: Math.max(0.05, 1.7 * (1 - eat)), r: 0.04, rise: 0.06 + 0.25 * (1 - clamp((T - tK) / 0.6)), hood: 1 - clamp((T - tK) / 0.6), T, ph: T * 0.5, amp: 0.2, jaw: 0.1, vis: eat < 0.97 });
    shootXS([V(x - 0.4, FLOOR(x), XZ), V(x + 1.6, FLOOR(x) + 0.75, XZ)], 0.05, 0.04, 34, 1.25);
    tag('FAST IMMUN', HD.torso.localToWorld(V(0, 0.1, 0.1)), kk(T, 9, 'immun'), -100, -340); emo('💫', HD.root.position.clone().add(V(0.25, 0.35, 0)), down > 0.5 ? 1 : 0, 90); if (T > tW) emo2('❗', 540, ICON_Y - 30, clamp((T - tW) / 0.3) * (1 - clamp((T - tW - 1) / 0.3))); },
  // 10: nachts schleicht der Löwe an
  (T) => { stage(10, T, 'night'); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55);
    walkD(LIo, BP.clone().add(V(-4.5, 0, 2.4)), BP.clone().add(V(-1.6, 0, 0.8)), sh(10, T, 4.6), 2.2, { head: 0.45, amp: 0.5 });
    shoot(frame([...liPts(), BP, BP.clone().add(V(0, 0.3, 0))], dirA(1.3 - 0.15 * sh(10, T), 0.08), 30, 1.05));
    alertChip('NACHTS', kk(T, 10, 'nachts')); tag('SCHLEICHT', liHead(), kk(T, 10, 'schleicht'), 80, -320); },
  // 11: Gestank – der König flieht würgend
  (T) => { stage(11, T, 'night'); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55); const out = ease(clamp((T - S[11].start) / 0.8)); const yawD = yawTo(BP, BP.clone().add(V(1.6, 0, -0.8))) + Math.PI;
    HDo({ pos: BP.clone().add(V(0.15, 0, 0)), yaw: yawD, air: -0.35 * (1 - out) - 0.0001 * out, head: -0.1 }); if (out >= 1) groundDino(HD);
    const tS = WP(11, 'gestank') - 0.2, tR = WP(11, 'davonläuft') - 0.5; const sk = clamp((T - tS) / 0.5); stink(hdTail(), BP.clone().add(V(-1.6, 0, 0.8)).sub(BP), T, sk * (1 - clamp((T - tR - 1.5) / 1)), 3.5);
    const run = clamp((T - tR) / 2.2); const L0 = BP.clone().add(V(-1.6, 0, 0.8)); if (run <= 0) LIo({ pos: L0, yaw: yawTo(L0, BP), head: 0.3 + 0.2 * Math.sin(T * 9) * clamp((T - WP(11, 'würgend') + 0.4) / 0.3), jaw: 0.6 * clamp((T - WP(11, 'würgend') + 0.4) / 0.3), headY: 0.2 * Math.sin(T * 6) });
    else { const far = L0.clone().add(V(-6, 0, 4)); walkD(LIo, L0, far, ease(run), 2.4, { head: 0.1, yaw: yawTo(L0, far) }); }
    shoot(frame([...hdPts(), L0, L0.clone().add(V(0, 1.3, 0)), BP], dirA(0.95, 0.12), 34, 1.2)); FILT = 'brightness(1.15)';
    tag('DUFTDRÜSE', hdTail(), kk(T, 11, 'gestank'), 140, -320); emo('🤢', liHead().add(V(0, 0.5, 0)), kk(T, 11, 'würgend'), 90); alertChip('KÖNIG FLIEHT', kk(T, 11, 'davonläuft')); },
  // 12: furchtlos – Heldenpose am Tag
  (T) => { stage(12, T); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55); const P = BP.clone().add(V(0.5, 0, 0.6));
    HDo({ pos: P, yaw: 0.6 + 0.1 * Math.sin(T * 0.6), head: -0.15, headY: 0.15 * Math.sin(T * 0.9), rear: 0.08 });
    const far = BP.clone().add(V(-9, 0, 9)); walkD(LIo, BP.clone().add(V(-6, 0, 6)), far, clamp((T - S[12].start) / 6), 2.4, { head: 0.1 });
    shoot(frame([...hdPts(), hdHead().add(V(0, 0.1, 0))], dirA(0.75 - 0.12 * sh(12, T), 0.04), 30, 1.6), 30); BOK = 0.7;
    tag('DICKE HAUT', HD.torso.localToWorld(V(0, 0.12, -0.1)), clamp((T - WP(12, 'angst')) / 0.4), -200, 330); tag('GRABKRALLEN', clawW(), clamp((T - WP(12, 'giltst')) / 0.4), 170, 280); tag('GIFT-IMMUN', hdHead(), clamp((T - WP(12, 'heute')) / 0.4), 260, -120);
    title('FURCHTLOS', 380, kk(T, 12, 'furchtlosesten'), 100); },
  // 13: Glückwunsch – Abendlicht
  (T) => { stage(13, T, 'sunset'); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55); const k = clamp((T - S[13].start) / 4); walkD(HDo, BP.clone().add(V(0.3, 0, 0.4)), BP.clone().add(V(1.2, 0, 1.5)), k, 0.32, { head: -0.05 });
    shoot(frame([...hdPts(), hdHead().add(V(0, 0.12, 0))], dirA(0.75, 0.05), 32, 1.5), 32); BOK = 0.7;
    alertChip('KÖNIG DER SAVANNE', clamp((T - S[13].start - 0.1) / 0.3)); title('HONIGDACHS', 380, kk(T, 13, 'honigdachs'), 96); cta.style.display = T > WP(13, 'gebaut') + 0.4 ? 'block' : 'none'; },
];
