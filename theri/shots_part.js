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
const C0 = V(5, 0, 16), PF = V(-2.0, 0, 13.6), YF = Math.PI - 0.15; // Drehort, Fressplatz am Baum
function grow(T) { return { s: lerp(0.32, 1, ease((T - S[1].start - 0.2) / 3.2)), claw: ease((T - WP(3, 'krallen')) / 1.6), neck: ease((T - WP(5, 'hals')) / 1.6), belly: ease((T - WP(7, 'bauch')) / 1.6), beak: ease((T - WP(7, 'schnabel')) / 1.0) }; }
const TH_ = opt => { poseTheri(theri, Object.assign({ T: GT }, grow(GT), opt)); const p = theri.root.position, s = (opt.s ?? grow(GT).s); blobs[0].visible = true; blobs[0].position.set(p.x, 0.02, p.z); blobs[0].scale.set(4.2 * s, 6.5 * s, 1); blobs[0].rotation.z = -theri.root.rotation.y; };
function walkTh(a, b, k, opt = {}) { const p = a.clone().lerp(b, clamp(k)); const s = opt.s || grow(GT).s; TH_(Object.assign({ pos: p, yaw: yawTo(a, b), walk: a.distanceTo(p) / (2.6 * s) * Math.PI * 2, amp: k > 0 && k < 1 ? 1 : 0 }, opt)); return p; }
function tarbo2(opt) { tarbo(opt); if (!TB.root.visible) return; const p = TB.root.position; blobs[1].visible = true; blobs[1].position.set(p.x, 0.02, p.z); blobs[1].scale.set(4, 8, 1); blobs[1].rotation.z = -TB.root.rotation.y; }
function walkTb(a, b, k, opt = {}) { const p = a.clone().lerp(b, clamp(k)); tarbo2(Object.assign({ pos: p, yaw: yawTo(a, b), phase: a.distanceTo(p) / 3.2 * Math.PI * 2, amp: k > 0 && k < 1 ? 1 : 0, T: GT }, opt)); return p; }
// Eckpunkte der Tiere (für den Bildausschnitt)
function thPts() { const o = theri; o.root.updateMatrixWorld(true); const k = o.d.keys; const P = [o.torso.localToWorld(V(0, k[0][1], k[0][0])), headW(o), snoutW(o), o.torso.localToWorld(V(0, k[5][1] + k[5][3], k[5][0])), o.torso.localToWorld(V(0, k[5][1] - k[5][3], k[5][0])), clawTip(o, 1, 1), clawTip(o, -1, 1)];
  o.legs.forEach(l => P.push(l.ft.getWorldPosition(V(0, 0, 0)).setY(0))); return P; }
const _bx = new THREE.Box3();
function tbPts() { TB.root.updateMatrixWorld(true); _bx.makeEmpty(); const _t = new THREE.Box3();
  const walk = o => { if (!o.visible) return; if (o.isMesh && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); _t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); _bx.union(_t); } o.children.forEach(walk); }; walk(TB.root);
  const a = _bx.min, b = _bx.max; const P = []; for (const x of [a.x, b.x]) for (const y of [Math.max(0, a.y), b.y]) for (const z of [a.z, b.z]) P.push(V(x, y, z)); return P; }
// Kamera so weit zurücksetzen, dass alle Punkte ins Motiv-Band passen; dir = Richtung vom Motiv zur Kamera
window.SUBJ = []; function frame(pts, dir, fov = 40, pad = 1.08, band = BAND) { SUBJ = pts; dir = dir.clone().normalize(); const c = new THREE.Box3().setFromPoints(pts).getCenter(V(0, 0, 0)); camera.fov = fov; camera.updateProjectionMatrix();
  const bb = () => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const [x, y] = proj(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; };
  const place = d => { camera.position.copy(c).addScaledVector(dir, d); if (camera.position.y < 0.5) camera.position.y = 0.5; camera.lookAt(c); camera.updateMatrixWorld(true); };
  let lo = 1, hi = 250; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; place(m); const [x0, x1, y0, y1] = bb(); if ((x1 - x0) * pad <= band.x1 - band.x0 && (y1 - y0) * pad <= band.y1 - band.y0) hi = m; else lo = m; }
  place(hi); const [x0, x1, y0, y1] = bb(); const d = camera.position.distanceTo(c), u = Math.tan(fov * Math.PI / 360) * d / (H / 2);
  const up = V(0, 1, 0).applyQuaternion(camera.quaternion), rt = V(1, 0, 0).applyQuaternion(camera.quaternion);
  const look = c.clone().addScaledVector(up, ((band.y0 + band.y1) / 2 - (y0 + y1) / 2) * u).addScaledVector(rt, ((x0 + x1) / 2 - (band.x0 + band.x1) / 2) * u);
  return { pos: camera.position.clone(), look }; }
function headPts() { const o = theri; const k = o.d.keys, n = k[k.length - 3]; return [headW(o), snoutW(o), o.torso.localToWorld(V(0, n[1], n[0])), o.torso.localToWorld(V(0, n[1] - 0.6, n[0]))]; }
const shoot = (f, fov = 40) => { cam(f.pos, f.look, fov); sky.position.copy(camera.position); };
const dirA = (yaw, pitch) => V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
const ICON_Y = 760;
function hideAll() { poseDino(theri, { vis: false }); TB.root.visible = false; rex.root.visible = false; TREE.branch.rotation.z = -0.25; blobs.forEach(b => b.visible = false); }
function resetWorld() { TB.root.visible = false; rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { era('eu'); G.eu.visible = false; ground.material.map = floorTex; mood(md); sunAt3(C0.clone().lerp(PF, 0.5), 24); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 35; scene.fog.far = 420; hideAll(); SUBJ = []; }
const sh = (i, T, d) => ease(clamp((T - S[i].start) / (d || (S[i].end - S[i].start + 0.4)))); // Fortschritt im Satz (für ruhige Kamerafahrten)
const shots = [
  // 0: kleiner Pflanzenfresser – der Tarbosaurus kommt
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; const tT = WP(0, 'tarbosaurus'); TH_({ pos: C0, yaw: 0.9, head: 0.5 + 0.15 * Math.sin(T * 2), jaw: 0.1 * Math.max(0, Math.sin(T * 5)) });
    const k = ease(clamp((T - tT + 0.8) / 2.2)); walkTb(C0.clone().add(V(-17, 0, -11)), C0.clone().add(V(-8, 0, -5)), k, { jaw: k >= 1 ? 0.5 : 0.1 });
    shoot(frame([...thPts(), ...(T > tT - 1 ? tbPts() : [])], dirA(0.25 + 0.1 * sh(0, T), 0.16)));
    chip('🌿 PFLANZENFRESSER', 540, 470, kk(T, 0, 'pflanzenfresser'), '#2fbf5b'); chip('🦖 TARBOSAURUS', 540, 560, kk(T, 0, 'tarbosaurus'), '#e8483b'); if (TB.root.visible) label3('COUSIN VOM T-REX', TB.root.position.clone().add(V(0, 5, 0)), kk(T, 0, 'cousin'), 0, -90); },
  // 1: wächst auf 10 Meter, schwer wie ein Elefant – Kamera tief, seitlich
  (T) => { stage(1, T); TH_({ pos: C0, yaw: 1.25, head: 0.1 }); shoot(frame(thPts(), dirA(0.55 - 0.15 * sh(1, T), 0.08), 40, 1.1));
    const g = grow(T); measureV(C0.clone().add(V(-4.2 * g.s, 0.15, 1.4)), C0.clone().add(V(4.2 * g.s, 0.15, -0.6)), 0, '');
    chip('📏 10 METER LANG', 540, 470, kk(T, 1, 'zehn'), '#f3c63f'); chip('🐘 SO SCHWER WIE EIN ELEFANT', 540, 560, kk(T, 1, 'elefant'), '#f3c63f'); },
  // 2: zu schwer zum Weglaufen – Verfolgung, leicht erhöht von vorn
  (T) => { stage(2, T); const k = clamp((T - S[2].start) / 3.8); walkTh(C0, C0.clone().add(V(2.5, 0, 3.5)), k, { head: 0.15 }); walkTb(C0.clone().add(V(-15, 0, -6)), C0.clone().add(V(-5, 0, -1)), ease(k), { jaw: 0.35 + 0.2 * Math.sin(T * 4) });
    shoot(frame([...thPts(), ...tbPts()], dirA(0.15, 0.22)));
    chip('🐢 ZU LANGSAM', 540, 470, kk(T, 2, 'weglaufen'), '#e8483b'); icon(false, 540, ICON_Y, kk(T, 2, 'weglaufen')); },
  // 3: drei Krallen pro Hand (gezielte Nahaufnahme)
  (T) => { stage(3, T); const u = sh(3, T); TH_({ pos: C0, yaw: 1.5, head: 0.25, arms: { spread: 0.35, up: 0.3 + 0.1 * Math.sin(T * 1.3) } }); const tip = clawTip(theri, 1, 1); const hand = theri.tArms[1].wr.getWorldPosition(V(0, 0, 0));
    const P = [hand, tip, clawTip(theri, 1, 0), clawTip(theri, 1, 2), theri.tArms[1].wr.parent.getWorldPosition(V(0, 0, 0)), headW(theri)]; shoot(frame(P, dirA(1.5 + 0.55 - 0.15 * u, 0.12), 34, 1.25)); BOK = 0.6;
    measureV(hand.clone().add(V(0.12, -0.22, 0.25)), tip.clone().add(V(0.12, 0, 0.25)), kk(T, 3, 'halben', 0.5), 'FAST 50 CM');
    chip('🗡️ 3 KRALLEN PRO HAND', 540, 470, kk(T, 3, 'krallen'), '#f3c63f'); },
  // 4: Blätter ganz oben – Froschperspektive mit Baumkrone
  (T) => { stage(4, T); TH_({ pos: PF, yaw: YF, head: -0.25 - 0.1 * Math.sin(T * 1.5), headY: 0.1 * Math.sin(T) }); const leaf = V(-2.2, 6.6, 9);
    shoot(frame([...thPts(), leaf, V(0, 9.8, 9)], dirA(0.75 - 0.12 * sh(4, T), 0.05), 42)); ring(leaf, kk(T, 4, 'oben'), '#2fbf5b', 90); measureV(V(-4.8, 0, 9), V(-4.8, 6.4, 9), kk(T, 4, 'oben', 0.6), '6 M', true);
    chip('🍃 BERGE VON BLÄTTERN', 540, 470, kk(T, 4, 'berge'), '#2fbf5b'); chip('⬆️ DIE BESTEN GANZ OBEN', 540, 560, kk(T, 4, 'oben'), '#f3c63f'); },
  // 5: langer Hals – Äste mit den Krallen herunterziehen
  (T) => { stage(5, T); const tK = WP(5, 'krallen'); const pull = ease(clamp((T - tK - 0.3) / 1.4)), reach = ease(clamp((T - tK + 0.6) / 0.8));
    TREE.branch.rotation.z = lerp(-0.25, 0.45, pull); TH_({ pos: PF, yaw: YF, head: lerp(-0.3, 0.1, pull), jaw: pull > 0.9 ? 0.15 * Math.max(0, Math.sin(T * 6)) : 0, arms: { up: reach * (1 - 0.45 * pull) } });
    shoot(frame([...thPts(), V(-3.4, 6.4, 9), V(0, 9.8, 9)], dirA(1.15 + 0.1 * sh(5, T), 0.12), 42));
    chip('🦒 LANGER HALS', 540, 470, kk(T, 5, 'hals'), '#f3c63f'); chip('🪝 ÄSTE RUNTERZIEHEN', 540, 560, kk(T, 5, 'krallen'), '#2fbf5b'); },
  // 6: kleine Zähne (gezielte Nahaufnahme des Kopfes)
  (T) => { stage(6, T); TREE.branch.rotation.z = 0.45; TH_({ pos: PF, yaw: YF, head: 0.1, jaw: 0.25 + 0.2 * Math.sin(T * 7), arms: { up: 0.55 } });
    const u = sh(6, T); shoot(frame(headPts(), dirA(-1.65 - 0.15 * u, 0.06), 34, 1.5)); BOK = 0.6;
    chip('🦷 ZU KLEINE ZÄHNE', 540, 470, kk(T, 6, 'kleinen'), '#e8483b'); icon(false, 540, ICON_Y, kk(T, 6, 'kaum')); },
  // 7: Schnabel, dann ruhige Rückfahrt auf den Fass-Bauch
  (T) => { stage(7, T); const tB = WP(7, 'bauch'); TREE.branch.rotation.z = 0.45; TH_({ pos: PF, yaw: YF, head: 0.1, jaw: 0.12 * Math.max(0, Math.sin(T * 5)), arms: { up: 0.55 } });
    const close = frame(headPts(), dirA(-1.65, 0.06), 34, 1.5), wide = frame(thPts(), dirA(-1.35, 0.1), 40, 1.12); const k = ease(clamp((T - tB + 0.8) / 1.8));
    shoot({ pos: close.pos.lerp(wide.pos, k), look: close.look.lerp(wide.look, k) }); BOK = lerp(0.6, 1, k);
    chip('🦜 SCHNABEL', 540, 470, kk(T, 7, 'schnabel'), '#f3c63f'); chip('🛢️ BAUCH WIE EIN FASS', 540, 560, kk(T, 7, 'fass'), '#f3c63f'); chip('⏳ TAGELANG VERDAUEN', 540, 650, kk(T, 7, 'tagelang'), '#2fbf5b'); },
  // 8: der Tarbosaurus schleicht sich von hinten an – Blick vom Baum aus
  (T) => { stage(8, T); TREE.branch.rotation.z = 0.45; TH_({ pos: PF, yaw: YF, head: 0.1, jaw: 0.12 * Math.max(0, Math.sin(T * 5)), arms: { up: 0.55 } });
    const k = clamp((T - S[8].start) / 3.6); walkTb(V(13, 0, 32), V(5, 0, 22.5), k, { head: 0.25 });
    shoot(frame([...thPts(), ...tbPts()], dirA(1.65 - 0.1 * sh(8, T), 0.2), 42));
    chip('⚠️ VON HINTEN', 540, 470, kk(T, 8, 'hinten'), '#e8483b'); },
  // 9: aufrichten, Arme ausbreiten – seitliche Totale
  (T) => { stage(9, T); const tA = WP(9, 'richtest'), tS = WP(9, 'breitest'); const turn = ease(clamp((T - tA + 0.3) / 1.0)), sp = ease(clamp((T - tS) / 0.8));
    TH_({ pos: PF, yaw: lerp(YF, 0.55, turn), head: -0.1, rear: 0.12 * turn, jaw: 0.3 * sp, arms: { spread: sp, up: 0.25 * sp } }); tarbo2({ pos: V(5, 0, 22.5), yaw: yawTo(V(5, 0, 22.5), PF), T, head: 0.1, jaw: 0.15 });
    shoot(frame([...thPts(), ...tbPts()], dirA(1.1 + 0.1 * sh(9, T), 0.12), 40));
    chip('😤 AUFRICHTEN', 540, 470, kk(T, 9, 'richtest'), '#f3c63f'); chip('🗡️ KRALLEN ZEIGEN', 540, 560, kk(T, 9, 'krallen'), '#f3c63f'); },
  // 10: Tarbosaurus greift an – tiefe, dramatische Perspektive
  (T) => { stage(10, T); const tB = WP(10, 'biss'); const lunge = ease(clamp((T - tB + 0.4) / 0.7));
    TH_({ pos: PF, yaw: 0.55, head: -0.1, rear: 0.12, jaw: 0.3, arms: { spread: 1, up: 0.25 } });
    const TP = V(5, 0, 22.5).lerp(V(3, 0, 19.8), lunge); tarbo2({ pos: TP, yaw: yawTo(TP, PF), T, head: -0.15 * lunge, jaw: 0.15 + 0.6 * lunge });
    shoot(frame([...thPts(), ...tbPts()], dirA(1.35, 0.03), 40)); flash(clamp(1 - Math.abs(T - tB - 0.2) / 0.35) * 0.6);
    chip('🦖 GIBT NICHT AUF', 540, 470, kk(T, 10, 'gibt'), '#e8483b'); chip('🦴 BISS ZERBRICHT KNOCHEN', 540, 560, kk(T, 10, 'knochen'), '#e8483b'); },
  // 11: Krallenschlag – der Jäger bekommt Angst
  (T) => { stage(11, T); const tS = WP(11, 'schlägst'), tA = WP(11, 'angst'); const sw = clamp((T - tS) / 0.6), ret = ease(clamp((T - tA + 0.6) / 2.4));
    TH_({ pos: PF, yaw: 0.55, head: -0.1, rear: 0.12, jaw: 0.3, arms: { spread: 1, up: 0.25, swipe: sw } });
    const hit = clamp((T - tS - 0.25) / 0.4); const TP = V(3, 0, 19.8).add(V(0.6, 0, 0.9).multiplyScalar(ease(hit))), away = TP.clone().add(V(10, 0, 9));
    if (ret <= 0) tarbo2({ pos: TP, yaw: yawTo(TP, PF), T, head: -0.3 * Math.sin(Math.PI * hit), jaw: 0.6 * (1 - hit) + 0.1, roll: 0.08 * Math.sin(Math.PI * hit) }); else walkTb(TP, away, ret, { head: 0.2 });
    const P0 = [...thPts(), ...tbPts().map(p => p.clone().lerp(TP, 0.0))]; shoot(frame(ret > 0 ? [...thPts(), V(3, 0, 19.8), V(3, 5, 19.8)] : P0, dirA(0.25, 0.1), 40)); flash(clamp(1 - Math.abs(T - tS - 0.3) / 0.3) * 0.5, '255,255,255');
    chip('💥 ZUSCHLAGEN', 540, 470, kk(T, 11, 'schlägst'), '#f3c63f'); chip('😱 JÄGER HAT ANGST', 540, 560, kk(T, 11, 'angst'), '#2fbf5b'); },
  // 12: gab es wirklich – langsame Kreisfahrt
  (T) => { stage(12, T); TH_({ pos: C0, yaw: 1.1 + 0.1 * Math.sin(T * 0.5), head: 0.15 + 0.08 * Math.sin(T), arms: { up: 0.1 } }); shoot(frame(thPts(), dirA(-0.35 + 0.4 * sh(12, T), 0.14), 40, 1.12));
    chip('✅ GAB ES WIRKLICH', 540, 470, kk(T, 12, 'wirklich'), '#2fbf5b'); chip('⏳ VOR 70 MIO. JAHREN', 540, 560, kk(T, 12, 'siebzig'), '#f3c63f'); chip('🏆 LÄNGSTE KRALLEN', 540, 650, kk(T, 12, 'längsten'), '#f3c63f');
    mongolia(kk(T, 12, 'mongolei', 0.4), T > WP(12, 'mongolei') + 0.4 ? clamp((T - WP(12, 'mongolei') - 0.4) / 0.3) : 0); },
  // 13: Glückwunsch – Heldenpose, Untersicht im Abendlicht
  (T) => { stage(13, T, 'sunset'); TH_({ pos: C0, yaw: 1.05, head: -0.05, rear: 0.08, jaw: 0.2, arms: { spread: 0.55, elbow: -0.5 } }); shoot(frame(thPts(), dirA(1.35 - 0.1 * sh(13, T), 0.02), 42, 1.1));
    chip('🗡️ SICHELKRALLEN', 540, 470, clamp((T - S[13].start - 0.1) / 0.3)); chip('🦒 LANGER HALS', 540, 560, clamp((T - S[13].start - 0.4) / 0.3)); chip('🛢️ FASS-BAUCH', 540, 650, clamp((T - S[13].start - 0.7) / 0.3));
    title('THERIZINOSAURUS', 380, kk(T, 13, 'therizinosaurus'), 82); cta.style.display = T > WP(13, 'gebaut') + 0.4 ? 'block' : 'none'; },
];
