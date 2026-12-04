// ---------- Helfer ----------
const flash = (k, col = '255,40,30') => { if (k > 0) svg.push(`<rect x="0" y="0" width="1080" height="1920" fill="rgba(${col},${(0.35 * k).toFixed(3)})"/>`); };
function chip(text, x, y, k, col = '#f3c63f') { if (k <= 0) return; ui.push(`<div class="pill" style="left:${x}px;top:${y}px;border-color:${col};transform:translate(-50%,-50%) scale(${back(k)})">${text}</div>`); }
function icon(ok, x, y, k) { if (k <= 0) return; const s = back(k);
  svg.push(`<g transform="translate(${x},${y}) scale(${s})"><circle r="62" fill="${ok ? '#2fbf5b' : '#fff'}" stroke="#000" stroke-width="9"/>` + (ok ? '<path d="M-30 2 L-8 24 L32 -22" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M-27 -27 L27 27 M27 -27 L-27 27" stroke="#e8323c" stroke-width="17" stroke-linecap="round"/>') + '</g>'); }
const icon3 = (ok, p, k, dy = 0) => { const [x, y] = proj(p); icon(ok, x, y + dy, k); };
function ring(p, k, col = '#e8323c', r0 = 70) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<circle cx="${x}" cy="${y}" r="${(r0 * back(k)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="9"/>`); }
function burst(p, k, text) { if (k <= 0 || k >= 1) return; const [x, y] = proj(p); const s = back(clamp(k * 3)); const a = 1 - clamp((k - 0.6) / 0.4);
  svg.push(`<g transform="translate(${x},${y - 40}) scale(${s * 1.3})" opacity="${a.toFixed(2)}"><path d="M0 -80 L22 -28 L78 -40 L38 2 L70 50 L14 32 L0 84 L-14 32 L-70 50 L-38 2 L-78 -40 L-22 -28 Z" fill="#ffe14a" stroke="#000" stroke-width="7"/><text y="14" text-anchor="middle" font-family="M" font-weight="900" font-size="30" fill="#111">${text}</text></g>`); }
function emo(e, p, k, size = 90) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="Noto Color Emoji" transform="translate(${x},${y}) scale(${back(k)}) translate(${-x},${-y})">${e}</text>`); }
function measure(a, b, k, text) { if (k <= 0) return; const [x0, y0] = proj(a), [x1, y1] = proj(b); const xe = lerp(x0, x1, ease(k)), ye = lerp(y0, y1, ease(k));
  svg.push(`<line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#000" stroke-width="14" stroke-linecap="round"/><line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#ffe14a" stroke-width="7" stroke-linecap="round"/>`);
  if (k > 0.6) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; svg.push(`<text x="${mx}" y="${my - 30}" text-anchor="middle" font-family="M" font-weight="900" font-size="${(58 * back((k - 0.6) / 0.4)).toFixed(1)}" fill="#ffe14a" stroke="#000" stroke-width="10" paint-order="stroke">${text}</text>`); } }
function hline(y3, xa, xb, z, k, text) { measure(V(xa, y3, z), V(xb, y3, z), k, text); }
const WP = (i, pre, n) => WT(i, pre, n);
const kk = (T, i, w, d = 0.3, n) => clamp((T - WP(i, w, n)) / d);
const cm = (pos, look, fov, T) => cam(pos, look, fov, T, 0.01);
const around = (c, d, a, h, ly, T, fov = 40) => cm(c.clone().add(V(Math.sin(a) * d, h, Math.cos(a) * d)), c.clone().add(V(0, ly, 0)), fov, T);
function holdBone(b, o, z, split = 0, s = 1) { o.root.updateMatrixWorld(true); const q = new THREE.Quaternion(); o.head.getWorldQuaternion(q); poseBone(b, { pos: o.head.localToWorld(V(0, -0.075, z)), q, split, s }); }
const chew = (T, k = 1, f = 5) => 0.1 + 0.22 * k * Math.abs(Math.sin(T * f));
const walkPos = (p0, dir, walk, stride, gait = 'walk') => p0.clone().addScaledVector(dir.clone().normalize(), walk * stepDist(stride, gait));
function sunAt2(p) { sun.position.copy(p).add(V(24, 22, 15)); sun.target.position.copy(p); }
// ---------- Reset ----------
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
function stage(i, T) { mood('day'); sunAt2(V(0, 0, 0)); ground.visible = sky.visible = true; world.visible = false; sav.visible = true; GRASS.visible = true; scene.background = null; scene.fog.near = 40; scene.fog.far = 320; dust(V(0, 0, 0), T, 0); hideAll(); G.food.position.set(0, 0, 0); G.foodK.forEach(m => m.visible = true); }
const CARC = V(2.6, 0, 3.2);
const shots = [
  // 0: Knochen knacken -> Mark
  (T) => { badge.style.display = T < 2.4 ? 'block' : 'none'; const kn = kk(T, 0, 'nussknacker', 0.25); poseEnt(ent, { pos: V(0, 0, 0), yaw: 0.15, neck: 0.3, head: 0.2, jaw: kn > 0 ? 0.06 : chew(T, 1, 3.2), T });
    holdBone(bones[0], ent, 0.42, kn, 1); crumbs(entHead(ent, 0.42, -0.08), (T - WP(0, 'nussknacker')) * 1.3, kn);
    const z = ease(clamp((T - 0.3) / 5)); around(V(0.2, 0, 0.6), lerp(7.6, 6.4, z), 0.62, lerp(1.9, 1.5, z), 1.0, T);
    chip('🦴 KNOCHENMARK', 540, 470, kk(T, 0, 'fette'), '#f3c63f'); burst(entHead(ent, 0.42, -0.08), clamp((T - WP(0, 'nussknacker')) / 0.9), 'KNACK!'); if (kn > 0) emo('🥜', entHead(ent, 0.5, 0.35), kk(T, 0, 'nussknacker'), 80); },
  // 1: Schädel 1 m, spitze Zähne vorn, Mahlzähne hinten
  (T) => { const xr = ease(kk(T, 1, 'schädel', 0.5)); const kc = kk(T, 1, 'kekse', 0.2); poseEnt(ent, { pos: V(0, 0, 0), yaw: 0, neck: 0.25, head: 0.15, jaw: T > WP(1, 'mahlzähnen') ? (kc > 0 ? 0.06 : 0.3) : lerp(0.08, 0.35, kk(T, 1, 'spitzen', 0.4)), T, xray: xr * 0.75, skull: xr });
    if (T > WP(1, 'mahlzähnen') - 0.2) { holdBone(bones[1], ent, 0.3, kc, 0.8); crumbs(entHead(ent, 0.3, -0.08), (T - WP(1, 'kekse')) * 1.3, kc); }
    const h = entHead(ent, 0.45); cm(h.clone().add(V(3.4, 0.35, 0.9)), h.clone().add(V(0, -0.05, 0)), 40, T);
    measure(entHead(ent, -0.05, 0.28), entHead(ent, 0.9, 0.28), kk(T, 1, 'meter', 0.6), '≈ 1 METER');
    const kf = kk(T, 1, 'spitzen'), kb = kk(T, 1, 'breiten'); ring(entHead(ent, 0.72, -0.1), kf * (T < WP(1, 'breiten') ? 1 : 0), '#e8323c', 90); label3('FLEISCH', entHead(ent, 0.72, -0.15), kf, 60, 240);
    ring(entHead(ent, 0.36, -0.1), kb * (T < WP(1, 'kekse') + 0.6 ? 1 : 0), '#3ddc84', 90); label3('KNOCHEN', entHead(ent, 0.36, -0.15), kb, -80, 260);
    burst(entHead(ent, 0.3, -0.05), clamp((T - WP(1, 'kekse')) / 0.9), 'KRACH!'); },
  // 2: Zu schwerer Kopf zieht die Schnauze zum Boden
  (T) => { const k = ease(kk(T, 2, 'kopf', 1.6)); poseEnt(ent, { pos: V(0, 0, 0), yaw: -0.2, hump: 0, neck: lerp(0.35, 1.05, k), head: lerp(0.25, 0.55, k), pitch: 0.06 * k, crouch: 0.25 * k, jaw: 0.08, T, feet: [V(0, 0, 0.12 * k), V(0, 0, 0.12 * k), null, null] });
    around(V(0, 0, 0.4), 7.8, 0.75, 1.6, 0.9, T); chip('⚠️ ZU SCHWER', 540, 470, kk(T, 2, 'schwerer'), '#e8483b'); emo('⬇️', entHead(ent, 0.5, 0.55), kk(T, 2, 'boden'), 110); },
  // 3: Muskelbuckel wächst und hält den Kopf wie ein Kran
  (T) => { const hg = ease(kk(T, 3, 'nacken', 1.2)); const up = ease(kk(T, 3, 'hält', 1.0)); const xr = ease(kk(T, 3, 'muskelbuckel', 0.4)) * (1 - ease(kk(T, 3, 'kran', 0.6, 0) * 0));
    poseEnt(ent, { pos: V(0, 0, 0), yaw: -0.2, hump: hg, neck: lerp(1.05, 0.3, up), head: lerp(0.55, 0.15, up), pitch: 0.06 * (1 - up), crouch: 0.25 * (1 - up), T, xray: xr * 0.7, feet: [V(0, 0, 0.12 * (1 - up)), V(0, 0, 0.12 * (1 - up)), null, null] });
    showMuscle(ent, xr, T); around(V(0, 0, 0.3), 7.8, 0.95, 2.2, 1.1, T);
    chip('💪 MUSKELBUCKEL', 540, 470, kk(T, 3, 'muskelbuckel'), '#f3c63f'); label3('MUSKEL', ent.body.localToWorld(V(0, 0.45, 0.6)), kk(T, 3, 'muskelbuckel', 0.4, 0), 220, -120); emo('🏗️', ent.body.localToWorld(V(0, 1.0, 1.0)), kk(T, 3, 'kran'), 110); },
  // 4: Die besten Knochen gehören anderen Räubern
  (T) => { G.carc.visible = true; G.carc.position.copy(CARC); G.carc.rotation.y = 0.5; const kt = ease(kk(T, 4, 'teilen', 0.4));
    hyos.forEach((h, i) => { const p = CARC.clone().add(V(i ? 1.1 : -0.9, 0, i ? 0.4 : -0.6)); poseQ(h, { pos: p, yaw: lerp(i ? -2.0 : 1.2, -2.2 + i * 0.4, kt), neckP: lerp(-0.3, 0.2, kt), headP: lerp(0.9, 0.1, kt), jaw: lerp(0.15 + 0.15 * Math.abs(Math.sin(T * 4 + i)), 0.9, kt), T, scale: 1.25 }); });
    const w = T * 0.7; poseEnt(ent, { pos: walkPos(V(-3.6, 0, -2.6), V(1, 0, 1.1), w - 0.7 * S[4].start, 0.45), yaw: 0.73, walk: w, stride: 0.45, neck: 0.3, head: 0.25, T });
    cm(V(-7.5, 4.6, -9.6), V(0.6, 0.5, 1.4), 40, T);
    chip('🍖 BEUTE VON ANDEREN', 540, 470, kk(T, 4, 'beute'), '#f3c63f'); chip('❌ WILL NICHT TEILEN', 540, 560, kk(T, 4, 'teilen'), '#e8483b'); },
  // 5: So groß wie ein Mann an der Schulter, so schwer wie ein Pferd, lange Renn-Beine
  (T) => { const tH = WP(5, 'schwer'), tR = WP(5, 'beinen'); const run = T > tR;
    if (!run) { poseEnt(ent, { pos: V(0, 0, 0), yaw: 0, neck: 0.3, head: 0.22, T, jaw: 0.08 });
      if (T < tH) { human.visible = true; human.position.set(0.95, 0, 1.25); human.rotation.y = 1.2; around(V(0.3, 0, 0.7), 8.4, 0.75, 1.6, 1.0, T); hline(1.8, 0, 0.95, 1.25, kk(T, 5, 'schulter', 0.5), '≈ 1,8 M'); label3('MENSCH', V(0.95, 1.85, 1.25), kk(T, 5, 'mann'), 120, -150); }
      else { poseQ(horse, { pos: V(2.6, 0, -1.1), yaw: 0.05, neckP: 1.0, headP: 0.6, T, walk: 0 }); around(V(0.7, 0, 1.2), 10.5, 0.85, 2.0, 1.0, T); chip('⚖️ WIE EIN PFERD', 540, 470, kk(T, 5, 'pferd'), '#f3c63f'); label3('ca. 700 KG', ent.body.localToWorld(V(0, 0.6, 0.4)), kk(T, 5, 'pferd', 0.3), -150, -110); } }
    else { const w = (T - tR) * 1.6; const p = walkPos(V(0, 0, -1), V(0, 0, 1), w, 0.9, 'trot'); poseEnt(ent, { pos: p, yaw: 0, walk: w, stride: 0.9, gait: 'trot', neck: 0.28, head: 0.25, T }); dust(p, T, 1, V(0, 0, -1));
      around(p.clone().add(V(0, 0, 0.6)), 9.0, 0.9, 1.5, 1.0, T); chip('🏃 RENN-BEINE', 540, 470, kk(T, 5, 'langen'), '#3ddc84'); } },
  // 6: Ankunft – Räuber machen Platz
  (T) => { G.carc.visible = true; G.carc.position.copy(CARC); G.carc.rotation.y = 0.5; const u = T - S[6].start; const w = u * 1.6; const dir = V(1, 0, 1.1).normalize(); const p0 = CARC.clone().addScaledVector(dir, -2.2 - stepDist(0.9, 'trot') * 1.6 * (S[6].end - S[6].start - 0.8));
    const p = walkPos(p0, dir, Math.min(w, 1.6 * (S[6].end - S[6].start - 0.8)), 0.9, 'trot'); const arrived = u > S[6].end - S[6].start - 0.8; poseEnt(ent, { pos: p, yaw: Math.atan2(dir.x, dir.z), walk: w, stride: arrived ? 0 : 0.9, gait: 'trot', neck: 0.3, head: 0.25, jaw: arrived ? 0.5 : 0.1, T }); dust(p, T, arrived ? 0 : 1, dir.clone().negate());
    const kf = ease(kk(T, 6, 'räuber', 0.4)); hyos.forEach((h, i) => { const away = V(i ? 1 : 0.5, 0, i ? -0.2 : 1).normalize(); const fl = Math.max(0, T - WP(6, 'räuber')); const p0h = CARC.clone().add(V(i ? 1.1 : -0.9, 0, i ? 0.4 : -0.6)); poseQ(h, { pos: p0h.clone().addScaledVector(away, fl * fl * 1.2 + fl * 2.5), yaw: lerp(-2.2 + i * 0.4, Math.atan2(away.x, away.z), kf), walk: T * 14, walkK: kf, neckP: 0.1, headP: 0.2, T, scale: 1.25 }); });
    cm(V(-7.5, 4.6, -9.6), V(0.8, 0.5, 1.6), 40, T); chip('😱 PLATZ DA!', 540, 470, kk(T, 6, 'platz'), '#e8483b'); },
  // 7: Fleisch gibt es nicht jeden Tag
  (T) => { const w = T * 0.6; const p = walkPos(V(-1.2, 0, -2.0), V(0.4, 0, 1), w - 0.6 * S[7].start, 0.4); poseEnt(ent, { pos: p, yaw: Math.atan2(0.4, 1), walk: w, stride: 0.4, neck: 0.8, head: 0.5, crouch: 0.1, T, jaw: 0.06 + 0.04 * Math.abs(Math.sin(T * 8)) });
    around(p.clone().add(V(0, 0, 0.6)), 9.5, 0.7, 2.4, 0.8, T); chip('❌ KEIN FLEISCH', 540, 470, kk(T, 7, 'fleisch'), '#e8483b'); },
  // 8: Frisst alles: Aas, Wurzeln, Früchte, Nüsse, Knochen
  (T) => { G.food.visible = true; poseBone(bones[2], { pos: V(0.15, 0.04, 1.35), yaw: 0.6 });
    const tgt = [[-0.85, 1.1, 'aas'], [-0.6, 0.45, 'wurzeln'], [-0.1, 0.75, 'früchte'], [0.55, 0.45, 'nüsse'], [0.15, 1.35, 'knochen']]; let cur = tgt[0]; for (const t of tgt) if (T > WP(8, t[2]) - 0.5) cur = t;
    const p = V(cur[0] * 0.6, 0, cur[1] - 1.55); const yaw = Math.atan2(cur[0] - p.x, cur[1] - p.z) * 0.6;
    poseEnt(ent, { pos: p, yaw, neck: 0.95, head: 0.55, crouch: 0.15, jaw: chew(T, 1, 6), T, feet: [V(0, 0, 0.1), V(0, 0, 0.1), null, null] });
    around(V(-0.1, 0, 0.2), 7.6, 0.55, 3.2, 0.6, T, 42); chip('✅ FRISST ALLES', 540, 470, kk(T, 8, 'alles'), '#2fbf5b');
    [['🥩', V(-0.85, 0.5, 1.1)], ['🌱', V(-0.6, 0.5, 0.45)], ['🍎', V(-0.1, 0.5, 0.75)], ['🌰', V(0.55, 0.5, 0.45)], ['🦴', V(0.15, 0.5, 1.35)]].forEach(([e, q], i) => emo(e, q, kk(T, 8, tgt[i][2]), 80)); },
  // 9: Gefährlichster Gegner: ein anderer wie du
  (T) => { const u = T - S[9].start; const w = u * 0.8; poseEnt(ent, { pos: V(-0.35, 0, -2.4), yaw: 0.05, neck: 0.3, head: 0.15, T, jaw: 0.1 + 0.3 * kk(T, 9, 'anderer', 0.4) }); poseEnt(rival, { pos: walkPos(V(0.35, 0, 3.4), V(0, 0, -1), Math.min(w, 1.6), 0.5), yaw: Math.PI + 0.05, walk: w, stride: w < 1.6 ? 0.5 : 0, neck: 0.3, head: 0.15, jaw: 0.1 + 0.4 * kk(T, 9, 'anderer', 0.4), T });
    around(V(0, 0, 0.3), 13, 0.75, 4.5, 0.9, T, 42); chip('⚔️ RIVALE', 540, 470, kk(T, 9, 'gegner'), '#e8483b'); },
  // 10: Gesicht gegen Gesicht, Bisse in den Kopf
  (T) => { const bt = [WP(10, 'beißt'), WP(10, 'gegenseitig'), WP(10, 'kopf')]; let b0 = 0, b1 = 0; bt.forEach((t, i) => { const k = clamp(1 - Math.abs(T - t) / 0.35); if (i % 2) b1 = Math.max(b1, k); else b0 = Math.max(b0, k); });
    const sw = Math.sin(T * 3.2) * 0.08; poseEnt(ent, { pos: V(-0.32, 0, -1.55 + 0.15 * b0 + sw), yaw: -0.04, neck: 0.3 - 0.1 * b0, head: 0.1, headY: 0.25 * b0, jaw: 0.2 + 0.5 * Math.abs(Math.sin(T * 2.5)) * (1 - b0) + 0.6 * b0 * (1 - b0) * 4 * 0.25, T, feet: [V(0, 0, 0.15), V(0, 0, -0.1), V(0, 0, 0.1), V(0, 0, -0.1)] });
    poseEnt(rival, { pos: V(0.32, 0, 1.55 - 0.15 * b1 + sw), yaw: Math.PI - 0.04, neck: 0.3 - 0.1 * b1, head: 0.1, headY: 0.25 * b1, jaw: 0.2 + 0.5 * Math.abs(Math.sin(T * 2.5 + 1)) * (1 - b1) + 0.15 * b1, T, feet: [V(0, 0, -0.1), V(0, 0, 0.15), V(0, 0, -0.1), V(0, 0, 0.1)] });
    const sh = (b0 + b1) * 0.06; cam(V(9.6, 2.8, 4.2), V(0, 1.15, 0), 40, T, 0.02 + sh); chip('🥊 GESICHT GEGEN GESICHT', 540, 470, kk(T, 10, 'gesicht'), '#e8483b');
    bt.forEach((t, i) => burst(entHead(i % 2 ? rival : ent, 0.75), clamp((T - t) / 0.8), 'BISS!')); flash(Math.max(b0, b1) * 0.35); },
  // 11: Knochenplatten an Wangen und Kiefer = Helm für die Augen
  (T) => { const g = ease(kk(T, 11, 'knochenplatten', 1.0)); poseEnt(ent, { pos: V(0, 0, 0), yaw: 0, neck: 0.3, head: 0.12, flange: g, jaw: 0.08, T });
    const h = entHead(ent, 0.4); cm(h.clone().add(V(2.4, 0.15, 0.6)), h.clone().add(V(0, -0.08, 0)), 40, T);
    ring(entHead(ent, 0.2, -0.12).add(V(0.19, 0, 0)), kk(T, 11, 'wangen') * (T < WP(11, 'augen') ? 1 : 0), '#f3c63f', 80); label3('WANGE', entHead(ent, 0.2, -0.12).add(V(0.2, 0, 0)), kk(T, 11, 'wangen'), 120, 260);
    ent.root.updateMatrixWorld(true); const chin = ent.jaw.localToWorld(V(0.06, -0.1, 0.52)); ring(chin, kk(T, 11, 'kiefer') * (T < WP(11, 'augen') ? 1 : 0), '#f3c63f', 70); label3('KIEFER', chin, kk(T, 11, 'kiefer'), -120, 220);
    const eye = ent.eyes[1].getWorldPosition(V(0, 0, 0)); ring(eye, kk(T, 11, 'augen'), '#3ddc84', 75); emo('🛡️', eye.clone().add(V(0, 0.32, 0)), kk(T, 11, 'schützen'), 95); chip('🪖 WIE EIN HELM', 540, 470, kk(T, 11, 'helm'), '#3ddc84'); },
  // 12: Du bist gar kein Schwein
  (T) => { poseEnt(ent, { pos: V(-0.4, 0, 0), yaw: 0.35, neck: 0.3, head: 0.2, jaw: 0.08, T }); const kp = kk(T, 12, 'du', 0.4); poseQ(pig, { pos: V(1.5, 0, 1.6), yaw: -0.5, neckP: 0.3, headP: 0.3, T, scale: Math.max(0.01, back(kp)) * 1.1, vis: kp > 0 });
    around(V(0.4, 0, 0.8), 9.0, 0.6, 2.0, 0.9, T); icon3(false, V(1.5, 1.4, 1.6), kk(T, 12, 'kein'), 0); chip('🐷 KEIN SCHWEIN', 540, 470, kk(T, 12, 'schwein'), '#e8483b'); },
  // 13: Nächste Verwandte: Flusspferde und Wale
  (T) => { poseEnt(ent, { pos: V(0, 0, -0.6), yaw: 0.15, neck: 0.3, head: 0.2, jaw: 0.08, T }); const kh = kk(T, 13, 'flusspferde', 0.4), kw = kk(T, 13, 'wale', 0.4);
    poseQ(hippo, { pos: V(-1.35, 0, 1.3), yaw: 0.6, neckP: 0.1, headP: 0.15, T, jaw: 0, scale: Math.max(0.01, back(kh)), vis: kh > 0 });
    G.plinths[0].visible = kw > 0; G.plinths[0].position.set(1.6, 0.25, -1.6); G.plinths[0].scale.set(1.5, 1, 1.5); G.whale.visible = kw > 0; G.whale.position.set(1.6, 0.98, -1.6); G.whale.rotation.set(0, -0.9, 0); G.whale.scale.setScalar(Math.max(0.01, back(kw)) * 0.7);
    around(V(0, 0, 0.2), 10, 0.1, 2.8, 0.9, T, 48); label3('FLUSSPFERD', V(-1.35, 1.3, 1.3), kh, 60, 280); label3('WAL', V(1.6, 1.6, -1.6), kw, -60, -260); icon3(true, V(-1.35, 1.6, 1.3), kk(T, 13, 'und'), 0); icon3(true, V(1.6, 1.4, -1.6), kk(T, 13, 'wale', 0.3), 0);
    chip('🧬 NÄCHSTE VERWANDTE', 540, 470, kk(T, 13, 'verwandten'), '#3ddc84'); },
  // 14: Vor über 30 Mio. Jahren in Nordamerika und Asien – Höllenschwein
  (T) => { mood('dusk'); sunAt2(V(0, 0, 0)); const u = T - S[14].start; const dir = V(1, 0, 0.25).normalize(); const all = [ent, ...herd]; const offs = [V(0, 0, 0), V(-3.2, 0, 2.2), V(-5.8, 0, -1.6), V(-8.6, 0, 1.0)];
    all.forEach((e, i) => { const w = u * 0.75 + i * 0.37; poseEnt(e, { pos: walkPos(V(-3, 0, -1).add(offs[i]), dir, u * 0.75, 0.55), yaw: Math.atan2(dir.x, dir.z), walk: w, stride: 0.55, neck: 0.32, head: 0.22, T: T + i, s: 1 - i * 0.04 }); });
    const c = walkPos(V(-6, 0, -0.8), dir, u * 0.75, 0.55); cm(c.clone().addScaledVector(dir, 11).add(V(-3.2, 3.2, 8.5)), c.clone().add(V(0.5, 0.9, 0)), 42, T);
    chip('⏳ VOR 30 MIO. JAHREN', 540, 470, kk(T, 14, '30'), '#f3c63f'); chip('🌎 NORDAMERIKA + ASIEN', 540, 560, kk(T, 14, 'nordamerika'), '#3ddc84'); chip('😈 „HÖLLENSCHWEIN“', 540, 650, kk(T, 14, 'höllenschwein'), '#e8483b'); },
  // 15: Glückwunsch – Höllenschwein
  (T) => { const u = T - S[15].start; const roar = ease(kk(T, 15, 'höllenschwein', 0.4)); poseEnt(ent, { pos: V(0, 0, 0), yaw: 0.2, neck: lerp(0.3, 0.05, roar), head: lerp(0.2, -0.15, roar), jaw: lerp(0.1, 0.75, roar), T });
    around(V(0, 0, 0.6), 8.0 - u * 0.3, 0.5 + u * 0.2, 1.6, 1.1, T); cta.style.display = T > WP(15, 'gebaut') ? 'block' : 'none'; chip('🐗 HÖLLENSCHWEIN', 540, 470, kk(T, 15, 'höllenschwein'), '#2fbf5b'); },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); }; });
