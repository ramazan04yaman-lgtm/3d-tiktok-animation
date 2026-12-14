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
const HB = V(2, 0, 22); // Kopfbasis der Schlange (Blick nach +z, Körper liegt Richtung -z)
const STUMP = (() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.3, 9), M(0x5a4636, { roughness: 1, bumpMap: scaleTex, bumpScale: 2 })); m.position.set(2.8, 0.5, 27.2); m.scale.set(1, 0.77, 1); m.castShadow = true; m.receiveShadow = true; scene.add(m); m.visible = false; return m; })();
function grow(T) { const L = lerp(2.6, 12, ease((T - WP(3, 'wächst')) / 2.8)); return { L, r: L * 0.034, rise: 0.09 * L + 0.12, armor: ease((T - WP(3, 'schuppen')) / 1.5), crown: clamp((T - WP(9, 'krone')) / 1.0) }; }
const BA = (opt = {}) => { const g = grow(GT); poseSnake(BAS, Object.assign({ pos: HB, yaw: 0, T: GT, ph: GT * 1.2, amp: 0.35, tongue: Math.max(0, Math.sin(GT * 3.1)) > 0.6 ? 1 : 0 }, g, opt)); };
const snW = (o, u) => o.P[Math.round(clamp(u) * (SN_R - 1))].clone().applyMatrix4(o.root.matrixWorld);
function MGo(opt) { mungo(Object.assign({ T: GT }, opt)); if (!MG.root.visible) return; const p = MG.root.position; blobs[0].visible = (opt.air || 0) < 0.3; blobs[0].position.set(p.x, 0.02, p.z); blobs[0].scale.set(0.8, 1.6, 1); blobs[0].rotation.z = -MG.root.rotation.y; }
function walkMg(a, b, k, opt = {}) { const p = a.clone().lerp(b, clamp(k)); MGo(Object.assign({ pos: p, yaw: yawTo(a, b), walk: a.distanceTo(p) / 0.55 * Math.PI * 2, amp: k > 0 && k < 1 ? 1 : 0 }, opt)); return p; }
const frontPts = (u0 = 0.7) => { const P = snPts(BAS).slice(); for (let u = u0; u <= 1; u += 0.05) P.push(snW(BAS, u)); return P.filter((p, i) => i >= Math.floor(u0 * 15) || i >= 15); };
function hideAll() { poseDino(MG, { vis: false }); BAS.root.visible = BABY.root.visible = false; rex.root.visible = false; blobs.forEach(b => b.visible = false); BIRDS.forEach(b => b.visible = false); HERB.visible = AURA.visible = CLOUD.visible = DRIP.visible = WITHER.visible = EGG.visible = STUMP.visible = false; BEAM.forEach(b => b.visible = false); }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { era('eu'); G.eu.visible = false; ground.material.map = floorTex; mood(md); sunAt3(HB.clone().add(V(0, 0, 2)), 22); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 35; scene.fog.far = 420; hideAll(); SUBJ = []; }
const sh = (i, T, d) => ease(clamp((T - S[i].start) / (d || (S[i].end - S[i].start + 0.4))));
const MG0 = V(2.4, 0, 25.8); // Mungo vor der Schlange
const shots = [
  // 0: kleine Schlange – der Mungo kommt
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; BA({ jaw: 0.08 });
    const k = clamp((T - S[0].start - 0.6) / 3.2); walkMg(V(4.5, 0, 30.5), MG0, ease(k), { head: 0.1 });
    shoot(frame([...snPts(BAS), ...mgPts()], dirA(2.6 + 0.15 * sh(0, T), 0.3), 38, 1.12));
    chip('🐍 KLEINE SCHLANGE', 540, 470, kk(T, 0, 'schlange'), '#2fbf5b'); chip('⚠️ DER MUNGO', 540, 560, kk(T, 0, 'mungo'), '#e8483b'); label3('SCHLANGENJÄGER NR. 1', MG.root.position.clone().add(V(0, 0.9, 0)), kk(T, 0, 'gefährlichste'), 0, -90); },
  // 1: Supergift – gezielte Nahaufnahme der Giftzähne
  (T) => { stage(1, T); const tB = WP(1, 'biss'); const st = Math.sin(Math.PI * clamp((T - tB + 0.3) / 0.7)); BA({ jaw: lerp(0.25, 1.0, Math.max(st, clamp((T - S[1].start) / 0.6) * 0.6)), lunge: 0.6 * st, tongue: 0 });
    MGo({ pos: HB.clone().add(V(0.3, 0, 2.8)), yaw: Math.PI, head: 0.05 }); const m = snMouthW(BAS); drips(BAS.fangs[0].getWorldPosition(V(0, 0, 0)), T, 1); SUBJ = [m];
    const f = frame([snHeadW(BAS), m, snW(BAS, 0.86), BAS.headIn.localToWorld(V(0, -0.6, 0.4))], dirA(1.35, 0.1), 34, 1.5); shoot(f, 34); BOK = 0.6;
    chip('🧪 SUPERGIFT', 540, 470, kk(T, 1, 'gift'), '#2fbf5b'); chip('🐴 1 BISS = PFERD UMGEWORFEN', 540, 560, kk(T, 1, 'pferd'), '#f3c63f'); emo2('🐴', 540, 690, kk(T, 1, 'pferd'), 90 * ease(clamp((T - WP(1, 'umwirft')) / 0.5))); },
  // 2: Mungo ist immun und schüttelt sich
  (T) => { stage(2, T); const tB = S[2].start + 0.3; const st = Math.sin(Math.PI * clamp((T - tB) / 0.7)); BA({ jaw: 0.2 + 0.7 * st, lunge: 1.0 * st });
    const sk = clamp((T - WP(2, 'schüttelt')) / 0.25) * (1 - clamp((T - WP(2, 'schüttelt') - 1.2) / 0.3)); MGo({ pos: HB.clone().add(V(0.25, 0, 2.3)), yaw: Math.PI, head: 0.1, shake: sk, jaw: 0.2 * st });
    shoot(frame([...snPts(BAS).slice(-8), ...mgPts()], dirA(2.75 - 0.15 * sh(2, T), 0.3), 36, 1.15));
    chip('🛡️ FAST IMMUN', 540, 470, kk(T, 2, 'immun'), '#e8483b'); icon(false, 540, ICON_Y, kk(T, 2, 'immun')); },
  // 3: wächst auf Buslänge, Schuppen wie eine Rüstung – Kamera fährt zurück
  (T) => { stage(3, T); BA({ jaw: 0.05, amp: 0.45 }); MGo({ pos: MG0.clone().add(V(1.0, 0, 1.2 * ease((T - WP(3, 'wächst')) / 2))), yaw: Math.PI + 0.3, head: 0.25 });
    const P = snPts(BAS); shoot(frame(P, dirA(0.55 - 0.1 * sh(3, T), 0.42), 40, 1.1));
    const t0 = snW(BAS, 0.02).setY(0.1), t1 = snW(BAS, 1).setY(0.1); measureV(t0.add(V(BAS.r * 3 + 0.4, 0, 0)), t1.add(V(BAS.r * 3 + 0.4, 0, 0)), kk(T, 3, 'bus', 0.6), '12 M');
    chip('🚌 SO LANG WIE EIN BUS', 540, 470, kk(T, 3, 'bus'), '#f3c63f'); chip('🛡️ SCHUPPEN WIE RÜSTUNG', 540, 560, kk(T, 3, 'rüstung'), '#f3c63f'); },
  // 4: Mungo ist zu schnell – Zickzack, dann sitzt er im Nacken
  (T) => { stage(4, T); const tN = WP(4, 'sitzt'), tZ = WP(4, 'zubeißen'); const st = Math.sin(Math.PI * clamp((T - tZ + 0.2) / 0.6)); BA({ jaw: 0.15 + 0.8 * st, lunge: 0.5 * st, look: 0.6 * Math.sin(T * 1.6) });
    const neck = () => snW(BAS, 0.9).add(V(0, BAS.r * 0.95, 0)); const z = clamp((T - S[4].start) / (tN - 0.6 - S[4].start));
    if (T < tN - 0.6) { const p = MG0.clone().add(V(2.2 * Math.sin(z * Math.PI * 3), 0, -1.5 * z)); MGo({ pos: p, yaw: Math.PI + 0.9 * Math.cos(z * Math.PI * 3), walk: T * 26, amp: 1, head: 0 }); windLines(MG.root.position.clone().add(V(0, 0.3, 0)), 0.7, T); }
    else { const j = ease(clamp((T - tN + 0.6) / 0.6)); const a = MG0.clone().add(V(0, 0, -1.5)), b = neck(); const p = a.clone().lerp(b, j); MGo({ pos: V(p.x, 0, p.z), yaw: Math.PI, air: lerp(0, b.y, j) + Math.sin(Math.PI * j) * 1.2, pitch: 0, head: 0.3, jaw: j >= 1 ? 0.5 : 0 }); }
    shoot(frame([...snPts(BAS).slice(-10), ...mgPts()], dirA(0.85, 0.22), 40, 1.15));
    chip('⚡ ZU SCHNELL', 540, 470, kk(T, 4, 'schnell'), '#e8483b'); chip('😱 IM NACKEN', 540, 560, kk(T, 4, 'nacken'), '#e8483b'); },
  // 5: Steinblick – ein Vogel erstarrt zu Stein
  (T) => { stage(5, T); const tB = WP(5, 'blick'), tS = WP(5, 'stein'); const gl = ease(clamp((T - tB + 0.2) / 0.6)); BA({ jaw: 0.1, glow: gl, rise: grow(T).rise * 1.25, look: -0.15 });
    STUMP.visible = true; const bp = V(2.8, 1.12, 27.2); const stn = clamp((T - tS - 0.4) / 0.2); const fall = clamp((T - WP(5, 'schaut') + 0.2) / 0.7);
    poseBird(BIRDS[0], { pos: bp.clone().add(V(0.3 * ease(fall), -1.15 * fall * fall, 0)), yaw: Math.PI, T, flap: 0, stone: stn, roll: -1.5 * ease(fall), s: 3 });
    beams(BAS, BIRDS[0].position.clone().add(V(0, 0.08, 0)), T > tS - 0.1 ? clamp((T - tS + 0.1) / 0.4) * (1 - clamp((T - tS - 1.6) / 0.4)) : 0);
    shoot(frame([...snPts(BAS).slice(-7), bp.clone().add(V(0, 0.4, 0)), bp.clone().setY(0)], dirA(1.95 - 0.15 * sh(5, T), 0.1), 38, 1.3)); BOK = 0.8;
    chip('👁️ STEINBLICK', 540, 470, kk(T, 5, 'blick'), '#f3c63f'); chip('🗿 ZU STEIN ERSTARRT', 540, 560, kk(T, 5, 'erstarren'), '#f3c63f'); },
  // 6: Mungo jagt mit der Nase und schaut nicht hin
  (T) => { stage(6, T); BA({ jaw: 0.1, glow: 0.8 + 0.2 * Math.sin(T * 6), rise: grow(T).rise * 1.25, look: -0.1 }); const k = clamp((T - S[6].start) / 3.2);
    walkMg(V(5.2, 0, 28.5), V(3.0, 0, 25.0), k, { head: 0.55 + 0.08 * Math.sin(T * 9), headY: 0.2 * Math.sin(T * 2.2) });
    beams(BAS, MG.root.position.clone().add(V(0, 0.3, 0)), 0.7);
    shoot(frame([...mgPts(), snHeadW(BAS), snW(BAS, 0.85)], dirA(2.1, 0.1), 36, 1.2));
    chip('👃 JAGT MIT DER NASE', 540, 470, kk(T, 6, 'nase'), '#2fbf5b'); chip('🙈 SCHAUT NICHT HIN', 540, 560, kk(T, 6, 'schaut'), '#2fbf5b'); },
  // 7: Giftatem – Gras verdorrt, Vögel fallen vom Himmel
  (T) => { stage(7, T); const tA = WP(7, 'atem'), tV = WP(7, 'vögel'); BA({ jaw: 0.75, rise: grow(T).rise * 1.1 }); const m = snMouthW(BAS); const k = clamp((T - tA + 0.2) / 3);
    breath(m, V(0, -0.15, 1), T, k, 12); wither(HB.clone().add(V(0, 0, 2)), V(0, 0, 1), clamp((T - WP(7, 'gras')) / 3.5), T);
    BIRDS.slice(0, 6).forEach((b, i) => { const x0 = -4 + i * 1.3, tf = tV + 0.5 + i * 0.15; const tt = T - tV; const fl = Math.max(0, T - tf); const p = V(x0 + tt * 3.2, 5.2 + (i % 3) * 0.7 - 4.9 * fl * fl, 27 + (i % 2) * 2 - i * 0.3); if (p.y < 0.15) p.y = 0.15;
      poseBird(b, { pos: p, yaw: Math.PI / 2, T: T + i, flap: fl > 0 ? 0 : 1, roll: fl > 0 ? Math.min(3, fl * 5) : 0, pitch: fl > 0 ? Math.min(1.2, fl * 2) : 0, s: 3 }); });
    shoot(frame([snHeadW(BAS), snW(BAS, 0.6), HB.clone().add(V(-5, 0, 12)), HB.clone().add(V(5, 0, 12)), V(-2, 6.5, 28)], dirA(0.75, 0.12), 42, 1.05));
    chip('☠️ GIFTATEM', 540, 470, kk(T, 7, 'atem'), '#2fbf5b'); chip('🍂 GRAS VERDORRT', 540, 560, kk(T, 7, 'gras'), '#f3c63f'); chip('🐦 VÖGEL FALLEN', 540, 650, kk(T, 7, 'vögel'), '#e8483b'); },
  // 8: Mungo frisst bittere Kräuter – Schutz-Aura
  (T) => { stage(8, T); BA({ jaw: 0.25, rise: grow(T).rise * 1.1 }); const hp = V(4.6, 0, 30.5); HERB.visible = true; HERB.position.copy(hp); HERB.scale.setScalar(1.4); wither(HB.clone().add(V(0, 0, 2)), V(0, 0, 1), 1, T);
    const mp = hp.clone().add(V(-0.55, 0, -0.25)); MGo({ pos: mp, yaw: yawTo(mp, hp), head: 0.6, jaw: 0.3 * Math.max(0, Math.sin(T * 12)), T });
    const au = ease(clamp((T - WP(8, 'schützen') + 0.2) / 0.6)); AURA.visible = au > 0; AURA.position.copy(MG.root.position).add(V(0, 0.35, 0)); AURA.scale.setScalar(1.05 * back(au) + 0.001); AURA.material.opacity = 0.2 + 0.06 * Math.sin(T * 5);
    shoot(frame([...mgPts(), hp.clone().add(V(0, 0.6, 0)), hp.clone().add(V(0.4, 0, 0))], dirA(0.4 + 0.1 * sh(8, T), 0.16), 34, 1.5)); BOK = 0.7;
    chip('🌿 BITTERE KRÄUTER', 540, 470, kk(T, 8, 'kräuter'), '#2fbf5b'); chip('🛡️ GESCHÜTZT', 540, 560, kk(T, 8, 'schützen'), '#2fbf5b'); },
  // 9: Krone – König der Schlangen, alle Tiere fliehen
  (T) => { stage(9, T); BA({ jaw: 0.15, rise: grow(T).rise * 1.3, pitch: -0.1 }); const tF = WP(9, 'fliehen');
    BIRDS.forEach((b, i) => { const a = i / BIRDS.length * Math.PI * 2 + 0.4; const p0 = HB.clone().add(V(Math.cos(a) * (5 + i % 3), 0.05, 4 + Math.sin(a) * 4)); const tt = Math.max(0, T - tF + 0.6 - i * 0.08); const dir = V(Math.cos(a), 0, Math.sin(a));
      poseBird(b, { pos: p0.clone().addScaledVector(dir, tt * 5).add(V(0, tt * 3.2, 0)), yaw: Math.atan2(dir.x, dir.z), T: T + i, flap: tt > 0 ? 1 : 0, pitch: tt > 0 ? -0.3 : 0, s: 2.6 }); });
    shoot(frame([...snPts(BAS).slice(-7), snW(BAS, 0.75)], dirA(0.45 - 0.2 * sh(9, T), 0.02), 36, 1.35));
    chip('👑 KRONE AUS SCHUPPEN', 540, 470, kk(T, 9, 'krone'), '#f3c63f'); chip('🏃 ALLE TIERE FLIEHEN', 540, 560, kk(T, 9, 'fliehen'), '#e8483b'); title('KÖNIG DER SCHLANGEN', 680, kk(T, 9, 'könig'), 64); },
  // 10: der Mungo schleicht sich von hinten an und springt
  (T) => { stage(10, T); BA({ jaw: 0.1, rise: grow(T).rise * 1.3, look: 0.1 * Math.sin(T) }); const tJ = WP(10, 'springt'); const a = V(5.5, 0, 8), b = snW(BAS, 0.35).add(V(2.0, 0, 0)).setY(0);
    if (T < tJ) walkMg(a, b, clamp((T - S[10].start) / (tJ - S[10].start)), { head: -0.1, amp: 0.7 }); else { const j = clamp((T - tJ) / 0.8); MGo({ pos: b.clone().add(V(-1.0 * j, 0, 0)), yaw: -Math.PI / 2, air: Math.sin(Math.PI * Math.min(j, 0.5)) * 1.6, pitch: -0.5, head: 0.2, jaw: 0.6 }); }
    shoot(frame([...snPts(BAS), ...mgPts()], dirA(-2.35, 0.28), 40, 1.08));
    chip('🥷 VON HINTEN', 540, 470, kk(T, 10, 'hinten'), '#e8483b'); },
  // 11: Schwanzpeitsche – der Jäger fliegt und bekommt Angst
  (T) => { stage(11, T); const tP = WP(11, 'peitschst'), tH = tP + 0.7, tL = WP(11, 'plötzlich'); const wh = Math.sin(Math.PI * clamp((T - tP + 0.1) / 1.6)) * 1.25; BA({ jaw: 0.3, rise: grow(T).rise * 1.3, whip: wh, look: -0.3 * wh });
    const b0 = snW(BAS, 0.35).add(V(1.0, 0, 0)).setY(0); const land = b0.clone().add(V(9, 0, 5)); let p;
    if (T < tH) MGo({ pos: b0, yaw: -Math.PI / 2, air: 1.3 + 0.1 * Math.sin(T * 3), pitch: -0.5, head: 0.2, jaw: 0.6 });
    else if (T < tL + 0.3) { const f = clamp((T - tH) / (tL + 0.3 - tH)); p = b0.clone().lerp(land, f); MGo({ pos: p, yaw: -Math.PI / 2, air: 1.3 + Math.sin(Math.PI * f) * 3.5 - 1.3 * f, pitch: f * 9, head: 0 }); }
    else walkMg(land, land.clone().add(V(9, 0, 4)), clamp((T - tL - 0.3) / 2.8), { head: 0.2 });
    flash(clamp(1 - Math.abs(T - tH) / 0.25) * 0.6, '255,255,255');
    shoot(frame([...snPts(BAS), b0.clone().add(V(0, 2, 0)), ...(T > tH ? mgPts() : [])], dirA(1.2, 0.28), 42, 1.08));
    chip('💥 SCHWANZPEITSCHE', 540, 470, kk(T, 11, 'schwanz'), '#f3c63f'); chip('😱 JÄGER HAT ANGST', 540, 560, kk(T, 11, 'angst'), '#2fbf5b'); },
  // 12: gab es nie – Mittelalter, Hahnenei
  (T) => { stage(12, T); FILT = 'sepia(0.45) saturate(0.85)'; BA({ jaw: 0.05, rise: grow(T).rise * 0.8, look: 0.25, coil: 0.6 }); const ep = HB.clone().add(V(-1.6, 0, 4.5)); EGG.visible = true; EGG.position.copy(ep); EGG.scale.setScalar(1.6);
    const tS = WP(12, 'schlüpft'); const cr = clamp((T - tS) / 0.6); EGG.top.position.y = 0.32 + 0.5 * ease(cr); EGG.top.rotation.z = -0.9 * ease(cr); EGG.rotation.z = 0.06 * Math.sin(T * 30) * clamp((T - tS + 0.8) / 0.2) * (1 - cr);
    if (cr > 0.3) poseSnake(BABY, { pos: ep.clone().add(V(0, 0.15, 0)), yaw: 0.6, L: 0.7, r: 0.06, rise: 0.45 * ease((cr - 0.3) / 0.7), T, ph: 0, amp: 0, crown: 1, tongue: Math.sin(T * 4) > 0.5 ? 1 : 0, jaw: 0.1 });
    shoot(frame([ep, ep.clone().add(V(0, 1.4, 0)), snHeadW(BAS), snW(BAS, 0.8)], dirA(0.15 + 0.15 * sh(12, T), 0.18), 38, 1.3));
    chip('❌ GAB ES NIE', 540, 470, kk(T, 12, 'nie'), '#e8483b'); chip('🏰 MITTELALTER', 540, 560, kk(T, 12, 'mittelalter'), '#f3c63f'); chip('🐓 AUS DEM EI EINES HAHNS', 540, 650, kk(T, 12, 'hahns'), '#f3c63f'); },
  // 13: Glückwunsch – Heldenpose im Abendlicht
  (T) => { stage(13, T, 'sunset'); BA({ jaw: 0.35, rise: grow(T).rise * 1.35, glow: 0.35, look: 0.08 * Math.sin(T) }); shoot(frame([...snPts(BAS).slice(-9), snW(BAS, 0.6)], dirA(0.65 - 0.15 * sh(13, T), 0.04), 40, 1.25));
    chip('👑 KRONE', 540, 470, clamp((T - S[13].start - 0.1) / 0.3)); chip('👁️ STEINBLICK', 540, 560, clamp((T - S[13].start - 0.4) / 0.3)); chip('☠️ GIFTATEM', 540, 650, clamp((T - S[13].start - 0.7) / 0.3));
    title('BASILISK', 380, kk(T, 13, 'basilisken'), 92); cta.style.display = T > WP(13, 'gebaut') + 0.4 ? 'block' : 'none'; },
];
