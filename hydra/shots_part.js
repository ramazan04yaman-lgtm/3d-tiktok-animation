// ---------- Helfer ----------
const flash = (k, col = '255,40,30') => { if (k > 0) svg.push(`<rect x="0" y="0" width="1080" height="1920" fill="rgba(${col},${(0.35 * k).toFixed(3)})"/>`); };
function chip(text, x, y, k, col = '#f3c63f') { if (k <= 0) return; ui.push(`<div class="pill" style="left:${x}px;top:${y}px;border-color:${col};transform:translate(-50%,-50%) scale(${back(k)})">${text}</div>`); }
function icon(ok, x, y, k) { if (k <= 0) return; const s = back(k);
  svg.push(`<g transform="translate(${x},${y}) scale(${s})"><circle r="62" fill="${ok ? '#2fbf5b' : '#fff'}" stroke="#000" stroke-width="9"/>` + (ok ? '<path d="M-30 2 L-8 24 L32 -22" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M-27 -27 L27 27 M27 -27 L-27 27" stroke="#e8323c" stroke-width="17" stroke-linecap="round"/>') + '</g>'); }
function ring(p, k, col = '#e8323c', r0 = 70) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<circle cx="${x}" cy="${y}" r="${(r0 * back(k)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="9"/>`); }
function waves(p, T, k, col = '#ffffff') { if (k <= 0) return; const [x, y] = proj(p); for (let j = 0; j < 3; j++) { const u = ((T * 1.4 + j / 3) % 1); svg.push(`<circle cx="${x}" cy="${y}" r="${(30 + u * 150).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(10 * (1 - u)).toFixed(1)}" opacity="${(k * (1 - u)).toFixed(2)}"/>`); } }
function emo(e, p, k, size = 90, dy = 0) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<text x="${x}" y="${y + dy}" text-anchor="middle" font-size="${size}" font-family="Noto Color Emoji" transform="translate(${x},${y + dy}) scale(${back(k)}) translate(${-x},${-(y + dy)})">${e}</text>`); }
function camFix(pos, look, fov = 40) { LOOK = look.clone(); camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); camera.updateMatrixWorld(true); }
const WP = (i, pre, n) => WT(i, pre, n);
function burst(p, k, text) { if (k <= 0 || k >= 1) return; const [x, y] = proj(p); const s = back(clamp(k * 3)); const a = 1 - clamp((k - 0.6) / 0.4);
  svg.push(`<g transform="translate(${x},${y - 40}) scale(${s * 1.3})" opacity="${a.toFixed(2)}"><path d="M0 -80 L22 -28 L78 -40 L38 2 L70 50 L14 32 L0 84 L-14 32 L-70 50 L-38 2 L-78 -40 L-22 -28 Z" fill="#ffe14a" stroke="#000" stroke-width="7"/><text y="14" text-anchor="middle" font-family="M" font-weight="900" font-size="30" fill="#111">${text}</text></g>`); }
const fr = (b, d = 3, a = 0.3, h = 0.6, ly = 0.5, fov = 40, T = 0) => cam(b.clone().add(V(Math.sin(a) * d, h, Math.cos(a) * d)), b.clone().add(V(0, ly, 0)), fov, T, 0.004 * d / 3);
const txt = (x, y, s, t, col = '#fff', size = 44) => svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-family="M" font-weight="900" font-size="${size}" fill="${col}" stroke="#000" stroke-width="9" paint-order="stroke" opacity="${s}">${t}</text>`);
function panel(k) { if (k <= 0) return; svg.push(`<rect x="70" y="${640}" width="940" height="620" rx="40" fill="#0c1a2a" opacity="${(0.92 * k).toFixed(2)}" stroke="#4ab0ff" stroke-width="6"/>`); }
// Blutgefäß mit Muskelringen (close 0..1)
function vessel(k, close, T) { if (k <= 0) return; panel(k); const y = 960, h = lerp(120, 20, close); svg.push(`<g opacity="${k}"><path d="M150 ${y - 120} L930 ${y - 120} M150 ${y + 120} L930 ${y + 120}" stroke="#ff8a8a" stroke-width="10"/>`);
  for (let i = 0; i < 16; i++) { const x = 160 + ((i * 50 + T * 260 * (1 - close)) % 760); const r = x > 520 && close > 0.5 ? 0 : 26; svg.push(`<circle cx="${x}" cy="${y + Math.sin(i * 2) * 50}" r="${r}" fill="#e8283a"/>`); }
  for (const x of [470, 580]) svg.push(`<ellipse cx="${x}" cy="${y}" rx="34" ry="${(120 + 20 - (120 - h)).toFixed(1)}" fill="none" stroke="#f3c63f" stroke-width="26"/>`); svg.push('</g>'); txt(525, 760, k, 'MUSKELRINGE', '#f3c63f'); if (close > 0.8) txt(525, 1200, k, 'ZU! ✅', '#3ddc84', 56); }
function cancer(k, g, T) { if (k <= 0) return; panel(k); const r = rng(3); for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 230 * g; const ph = clamp(g * 1.5 - i / 90); if (ph <= 0) continue; svg.push(`<circle cx="${540 + Math.cos(a) * d}" cy="${960 + Math.sin(a) * d * 0.9}" r="${(26 * ph).toFixed(1)}" fill="${i % 3 ? '#c83a4a' : '#e86a6a'}" stroke="#4a0a12" stroke-width="4" opacity="${k}"/>`); } txt(540, 720, k, 'KREBS', '#ff6a6a', 64); }
const dateChip = (t, k) => chip(t, 540, 300, k, '#7fc4ff');
// ---------- Reset ----------
function resetWorld() { ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
function stage(i, T) { mood(i === 13 ? 'fire' : i === 14 ? 'dusk' : 'swamp'); sunAt(V(0, 0, 0)); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 30; scene.fog.far = 300; G.swamp.visible = true; hideAll(); }
function lab() { ground.visible = sky.visible = false; G.swamp.visible = false; scene.background = new THREE.Color(0x2e7a3a); G.dish.visible = true; mood('lab'); }
const HC = V(0, 0, 0), HCAM = (T, d = 17, a = 0.25, ly = 4.2) => fr(HC, d, a, 4.0, ly, 40, T);
const WRM = (k, x, z) => V(x, 0.03, z);
const shots = [
  // 0: Kopf ab – verblutet in Minuten
  (T) => { badge.style.display = T < 2.4 ? 'block' : 'none'; const tC = WP(0, 'abschlägt'); const cut = T > tC; const fall = clamp((T - tC) / 0.8);
    poseHydra(T, { nk: { 0: { head: cut ? 0 : 1, stump: 'bleed' }, 1: { jaw: 0.4 }, 2: { jaw: 0.3 } } }); if (cut) { const e = neckEnd(0); const h = necks[0].heads[1]; h.visible = true; h.position.copy(e).add(V(-0.5 * fall, -e.y * fall * fall + 0.3, 0.3 * fall)); h.rotation.set(fall * 2, 0, fall); h.scale.setScalar(1); bloodAt(e, necks[0].tg, T, 1); }
    HCAM(T, 18, 0.2); if (T > tC - 0.15 && T < tC + 0.15) flash(1, '255,255,255'); burst(neckEnd(0).add(V(0, 0.5, 0)), clamp((T - tC) / 0.6), 'ZACK!');
    chip(!cut ? '⚔️ KOPF AB' : '🩸 VERBLUTEN IN MINUTEN', 540, 470, clamp((T - WP(0, 'kopf')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(0, 'minuten')) / 0.25)); },
  // 1: Wie eine Eidechse – Muskelringe drücken Gefäße zu
  (T) => { const tM = WP(1, 'muskelringe'); if (T < tM - 0.3) { const tA = WP(1, 'abwirft'); const d = clamp((T - tA) / 0.4); poseDino(LIZ, { pos: V(0.1 * d, 0, 0), yaw: Math.PI / 2, T, walk: T * 6, amp: d > 0 ? 1 : 0.3 }); G.ltail.visible = true; G.ltail.position.set(-0.4 - d * 0.15, 0.012, 0); G.ltail.rotation.set(0, Math.sin(T * 25) * 0.5 * d, Math.PI / 2);
      cam(V(0.0, 1.9, 1.1), V(-0.05, 0, 0), 40, T, 0.001); label3('SCHWANZ AB', G.ltail.position.clone(), clamp((T - tA) / 0.3), -60, -260); chip('🦎 WIE EINE EIDECHSE', 540, 470, clamp((T - WP(1, 'eidechse')) / 0.3), '#2fbf5b'); }
    else { poseHydra(T, { nk: { 0: { head: 0, stump: 'bleed', ring: 1 - clamp((T - tM) / 1.5) } } }); fr(neckEnd(0).sub(V(0, 2, 0)), 6, 0.3, 2.5, 1.6, 40, T); vessel(clamp((T - tM + 0.2) / 0.3), ease(clamp((T - WP(1, 'sofort')) / 0.6)), T); chip('🔒 GEFÄSSE ZU', 540, 470, clamp((T - tM) / 0.3), '#2fbf5b'); } },
  // 2: Blutet nicht mehr – aber kein Kopf
  (T) => { poseHydra(T, { nk: { 0: { head: 0, stump: 'seal', ring: 0.3 } } }); fr(neckEnd(0).sub(V(0, 2.5, 0)), 7, 0.35, 2.5, 2.0, 40, T); ring(neckEnd(0), clamp((T - WP(2, 'kopf')) / 0.3), '#e8483b', 90);
    chip(T < WP(2, 'hast') ? '✅ KEIN BLUT MEHR' : '❌ ABER KEIN KOPF', 540, 470, clamp((T - WP(2, 'blutest')) / 0.3), T < WP(2, 'hast') ? '#2fbf5b' : '#e8483b'); icon(T < WP(2, 'hast'), 540, 1340, clamp((T - WP(2, 'mehr')) / 0.25)); },
  // 3: Stammzellen wie ein Plattwurm – jedes Stück bekommt einen Kopf
  (T) => { const tP = WP(3, 'schneidet'); if (T < tP - 0.2) { poseHydra(T, { xray: true, nk: { 0: { head: 0, stump: 'seal', cells: ease(clamp((T - WP(3, 'stammzellen')) / 0.6)) } } }); HCAM(T, 16, 0.3); chip('🧬 STAMMZELLEN', 540, 470, clamp((T - WP(3, 'füllst')) / 0.3), '#3ddc84'); }
    else { lab(); const cut = ease(clamp((T - WP(3, 'stücke')) / 0.5)), grow = ease(clamp((T - WP(3, 'wächst')) / 1.2)); G.worm.forEach((w, k) => poseWorm(k, WRM(k, 0, (1 - k) * (0.28 + cut * 0.15)), { head: k === 0 ? 1 : grow, T }));
      cam(V(0.15, 1.5, 0.5), V(0, 0, 0), 40, T, 0.002); if (cut > 0) for (let k = 0; k < 2; k++) { const [x, y] = proj(V(0, 0.04, 0.21 - k * 0.43 - 0.0)); svg.push(`<path d="M${x - 140} ${y} L${x + 140} ${y}" stroke="#fff" stroke-width="8" stroke-dasharray="20 14" opacity="${1 - cut * 0.7}"/>`); }
      if (grow > 0.8) for (let k = 1; k < 3; k++) label3('NEUER KOPF', G.worm[k].position.clone().add(V(0, 0, 0.13)), clamp((T - WP(3, 'kopf')) / 0.3), k === 1 ? 260 : -260, -60); chip('🪱 PLATTWURM', 540, 470, clamp((T - tP) / 0.3), '#3ddc84'); } },
  // 4: Plattwurm winzig – dein Kopf so groß wie ein Pferd
  (T) => { const tP = WP(4, 'pferd'); if (T < WP(4, 'dein')) { lab(); poseWorm(0, WRM(0, 0, 0), { T }); cam(V(0.1, 1.6, 0.9), V(0, 0, 0), 40, T, 0.001); label3('1 CM', V(0, 0.03, 0.1), clamp((T - WP(4, 'winzig')) / 0.3), 0, -200); chip('🔍 NUR 1 CM', 540, 470, clamp((T - WP(4, 'winzig')) / 0.3), '#3ddc84'); }
    else { poseHydra(T, { nk: { 0: { head: 1, jaw: 0.3 } }, n: 3 }); const e = neckEnd(0); poseQ(horse, { pos: V(-5, 0, 6), yaw: 0.6, T }); horse.root.visible = true; fr(V(-3, 0, 4), 14, 0.3, 3, 2.5, 40, T); label3('KOPF', e, clamp((T - WP(4, 'kopf')) / 0.3), 0, -200); label3('PFERD', V(-5, 1.6, 6), clamp((T - tP) / 0.3), 0, -200); chip('🐴 KOPF = PFERD', 540, 470, clamp((T - WP(4, 'kopf')) / 0.3), '#e8483b'); } },
  // 5: So schnell wie ein Hirschgeweih – bis zu 2 cm am Tag
  (T) => { const tH = WP(5, 'hirschgeweih'); if (T < tH + 1.6) { const g = ease(clamp((T - tH + 0.4) / 2.0)); poseQ(deer, { pos: V(0, 0, 0), yaw: 0.7, T, headP: -0.1 }); deer.root.visible = true; deer.antler.scale.setScalar(Math.max(0.01, g)); fr(V(0, 0, 0), 3.4, 0.6, 1.2, 1.2, 40, T); chip('🦌 HIRSCHGEWEIH', 540, 470, clamp((T - tH) / 0.3), '#f3c63f'); }
    else { const g = ease(clamp((T - tH - 1.6) / 2.4)); poseHydra(T, { nk: { 0: { head: g, len: 1, stump: 'seal' } } }); fr(neckEnd(0).sub(V(0, 2.5, 0)), 7.5, 0.3, 2.5, 2.2, 40, T); dateChip(`📅 TAG ${Math.round(g * 30)}`, 1); chip('📏 2 CM AM TAG', 540, 470, 1, '#f3c63f'); } },
  // 6: Hirsch holt Mineralien aus den Knochen – Skelett zerbröselt
  (T) => { const tS = WP(6, 'skelett'); if (T < WP(6, 'bei') - 0.2) { poseQ(deer, { pos: V(0, 0, 0), yaw: 0.9, T }); deer.root.visible = true; deer.antler.scale.setScalar(1); deer.mats.forEach(m => { m.transparent = true; m.opacity = 0.45; }); fr(V(0, 0, 0), 3.6, 0.9, 1.2, 1.1, 40, T);
      const p1 = proj(V(0.2, 1.1, -0.1)), p2 = proj(deer.head.localToWorld(V(0, 0.5, 0))); const k = clamp((T - WP(6, 'mineralien')) / 0.4); if (k > 0) for (let i = 0; i < 6; i++) { const u = (T * 0.8 + i / 6) % 1; svg.push(`<circle cx="${lerp(p1[0], p2[0], u)}" cy="${lerp(p1[1], p2[1], u)}" r="14" fill="#f4f0d8" stroke="#000" stroke-width="4" opacity="${k}"/>`); }
      label3('MINERALIEN', V(0.2, 1.1, -0.1), k, 160, 240); chip('🦴 AUS DEN KNOCHEN', 540, 470, clamp((T - WP(6, 'holt')) / 0.3), '#f3c63f'); }
    else { deer.mats.forEach(m => { m.transparent = false; m.opacity = 1; }); poseHydra(T, { xray: true, n: 3 }); HCAM(T, 17, 0.2); if (T > tS) for (let i = 0; i < 6; i++) emo('💥', V(Math.sin(i * 2) * 1.5, 1 + (i % 3), Math.cos(i * 3)), clamp((T - tS - i * 0.12) / 0.3), 70); chip('💀 SKELETT ZERBRÖSELT', 540, 470, clamp((T - WP(6, 'bei')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(6, 'zerbröseln')) / 0.25)); } },
  // 7: Frisst alles – Rinder, Pferde, ganze Dörfer
  (T) => { const tR = WP(7, 'rinder'), tP = WP(7, 'pferde'), tD = WP(7, 'dörfer'); G.village.visible = T < tD + 0.4; poseQ(cows[0], { pos: V(-3.5, 0, 5), yaw: 0.4, T, vis: T < tR + 0.5 }); poseQ(cows[1], { pos: V(-2, 0, 6.5), yaw: -0.3, T, vis: T < tR + 0.6 }); poseQ(horse, { pos: V(1.5, 0, 6.5), yaw: 2.4, T, vis: T < tP + 0.5 });
    const dv = t0 => clamp(1 - Math.abs(T - t0) / 0.5); poseHydra(T, { n: 3, nk: { 0: { dive: dv(tR + 0.2), reach: 2 * dv(tR + 0.2), jaw: 0.5 }, 2: { dive: dv(tP + 0.2), reach: 2 * dv(tP + 0.2), jaw: 0.5 }, 1: { dive: dv(tD + 0.2), reach: 2.5 * dv(tD + 0.2), jaw: 0.5 } } }); HCAM(T, 22, 0.1, 3.2);
    for (const [t0, p, s] of [[tR, V(-2.8, 1, 5.7), '🐄'], [tP, V(1.5, 1.2, 6.5), '🐎'], [tD, V(6, 2, 4), '🏠']]) if (T > t0) emo('✅', p, clamp((T - t0 - 0.4) / 0.3), 70);
    chip('🍖 FRISST ALLES', 540, 470, clamp((T - WP(7, 'frisst')) / 0.3), '#f3c63f'); },
  // 8: Warum zwei Köpfe?
  (T) => { poseHydra(T, { nk: { 0: { head: 0, stump: 'seal' } } }); fr(neckEnd(0).sub(V(0, 2.5, 0)), 6, 0.2, 2.5, 2.2, 40, T); emo('❓', neckEnd(0).add(V(0, 0.8, 0)), clamp((T - WP(8, 'warum')) / 0.3), 130); chip('❓ WARUM ZWEI?', 540, 470, clamp((T - WP(8, 'warum')) / 0.3), '#7fc4ff'); },
  // 9: Schwert schneidet nie glatt – jede zerfranste Wunde wird ein Kopf
  (T) => { const tW = WP(9, 'plattwurm'); if (T < tW - 0.2) { poseHydra(T, { nk: { 0: { head: 0, stump: 'bleed' } } }); fr(neckEnd(0).sub(V(0, 2.5, 0)), 5, 0.2, 2.5, 2.2, 40, T); const [x, y] = proj(neckEnd(0)); const k = clamp((T - WP(9, 'schwert')) / 0.3);
      if (k > 0) svg.push(`<path d="M${x - 130} ${y} l30 -25 l25 30 l30 -30 l20 25 l30 -30 l25 30 l30 -25 l25 20" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" opacity="${k}"/>`); chip('⚔️ NIE GLATT', 540, 470, clamp((T - WP(9, 'schwert')) / 0.3), '#e8483b'); }
    else if (T < WP(9, 'eigener') - 0.3) { lab(); poseWorm(0, WRM(0, 0, 0), { split: ease(clamp((T - WP(9, 'zerfransten')) / 1)), T }); cam(V(0.05, 0.55, 0.35), V(0, 0, 0.05), 40, T, 0.001); chip('🪱 GESPALTEN = 2 KÖPFE', 540, 470, clamp((T - tW) / 0.3), '#3ddc84'); }
    else { const g = ease(clamp((T - WP(9, 'eigener') + 0.3) / 1.4)); poseHydra(T, { nk: { 0: { head: g, split: 1, stump: 'seal' } } }); fr(neckEnd(0).sub(V(0, 2.5, 0)), 7, 0.2, 2.5, 2.2, 40, T); chip('👥 ZWEI NEUE KÖPFE', 540, 470, 1, '#f3c63f'); } },
  // 10: Zellen, die sich so schnell teilen, werden zu Krebs
  (T) => { poseHydra(T, { xray: true, nk: { 0: { split: 1, cells: 1 } } }); HCAM(T, 17, 0.25); cancer(clamp((T - WP(10, 'werden')) / 0.3), clamp((T - WP(10, 'werden')) / 1.6), T); chip('⚠️ SCHNELLE ZELLTEILUNG', 540, 470, clamp((T - WP(10, 'zellen')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(10, 'krebs')) / 0.25)); },
  // 11: Wie der Elefant – 20 Kopien eines Anti-Krebs-Gens, Mensch nur eine
  (T) => { poseQ(ele, { pos: V(-1.2, 0, 0), yaw: 0.5, T, walk: 0 }); ele.root.visible = true; human.visible = true; human.position.set(1.6, 0, 1.2); human.rotation.y = -0.4; fr(V(0, 0, 0.3), 9.5, 0.15, 1.6, 1.7, 40, T);
    const kE = clamp((T - WP(11, 'zwanzig')) / 0.3), kM = clamp((T - WP(11, 'mensch')) / 0.3); if (kE > 0) { txt(330, 640, kE, '×20', '#3ddc84', 90); for (let i = 0; i < 20; i++) { const a = clamp((T - WP(11, 'zwanzig') - i * 0.05) / 0.2); if (a > 0) svg.push(`<text x="${170 + (i % 5) * 70}" y="${730 + Math.floor(i / 5) * 70}" font-size="54" font-family="Noto Color Emoji" opacity="${a}">🧬</text>`); } }
    if (kM > 0) { txt(830, 900, kM, '×1', '#ff6a6a', 90); svg.push(`<text x="800" y="990" font-size="54" font-family="Noto Color Emoji" opacity="${kM}">🧬</text>`); } chip('🐘 ANTI-KREBS-GEN', 540, 470, clamp((T - WP(11, 'elefant')) / 0.3), '#2fbf5b'); },
  // 12: Fast unbesiegbar – aber Stammzellen überleben kein Feuer
  (T) => { const tF = WP(12, 'feuer'); poseHydra(T, { n: 5, nk: { 0: { split: 1 } }, all: { jaw: 0.45 + 0.15 * Math.sin(T * 3) } }); HCAM(T, 20, 0.15, 4.5); chip(T < WP(12, 'aber') ? '💪 FAST UNBESIEGBAR' : '🔥 ABER FEUER …', 540, 470, clamp((T - WP(12, 'jetzt')) / 0.3), T < WP(12, 'aber') ? '#2fbf5b' : '#e8483b');
    if (T > tF - 0.3) { fireAt(neckEnd(1).add(V(0, -0.2, 0)), T, 1, 1.4); } icon(false, 540, 1340, clamp((T - tF) / 0.25)); },
  // 13: Herkules schlägt ab, Neffe brennt aus – nichts wächst nach
  (T) => { const tS = WP(13, 'schlug'), tV = WP(13, 'verbrannte'), tN = WP(13, 'nichts'); const cut = T > tS + 0.2, burn = T > tV; poseHydra(T, { n: 3, nk: { 2: { head: cut ? 0 : 1, stump: burn ? 'char' : 'bleed', jaw: 0.4 } } });
    herc.visible = nephew.visible = true; herc.position.set(-1.5, 0, 7); herc.rotation.y = Math.PI - 0.2; herc.arm.rotation.set(T < tS + 0.2 ? -2.6 + clamp((T - tS) / 0.25) * 2.4 : -0.6, 0, 0); nephew.position.set(1.5, 0, 7.2); nephew.rotation.y = Math.PI + 0.3; nephew.arm.rotation.set(burn ? -2.3 : -0.9, 0, 0);
    G.torch.updateMatrixWorld(true); fireAt(burn ? neckEnd(2).add(V(0, -0.2, 0)) : G.torch.localToWorld(V(0, -0.6, 0)), T, 1, burn ? 1.3 : 0.5); if (!burn && cut) bloodAt(neckEnd(2), necks[2].tg, T, 0.7);
    fr(V(0, 0, 3), 17, 0.25, 3.2, 3.6, 40, T); label3('HERKULES', V(-1.5, 1.8, 7), clamp((T - WP(13, 'herkules')) / 0.3), -60, -200); label3('NEFFE', V(1.5, 1.8, 7.2), clamp((T - WP(13, 'neffe')) / 0.3), 60, -200);
    chip(T < tV ? '⚔️ KOPF AB …' : T < tN ? '🔥 STUMPF AUSGEBRANNT' : '🚫 NICHTS WÄCHST NACH', 540, 470, clamp((T - WP(13, 'genau')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - tN - 0.4) / 0.25)); },
  // 14: Glückwunsch – Hydra
  (T) => { const u = T - S[14].start; poseHydra(T, { n: 5, nk: { 0: { split: 1 } }, all: { jaw: 0.5 + 0.2 * Math.sin(T * 2.5) } }); const a = 0.1 + u * 0.18; cam(V(Math.sin(a) * 19, 5, Math.cos(a) * 19), V(0, 4.4, 0), 42, T, 0.005);
    cta.style.display = T > WP(14, 'gebaut') ? 'block' : 'none'; chip('🐉 HYDRA', 540, 470, clamp((T - WP(14, 'hydra')) / 0.3), '#2fbf5b'); },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); }; });
