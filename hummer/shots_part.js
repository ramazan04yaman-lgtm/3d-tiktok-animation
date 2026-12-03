// ---------- Helfer ----------
const flash = (k, col = '255,40,30') => { if (k > 0) svg.push(`<rect x="0" y="0" width="1080" height="1920" fill="rgba(${col},${(0.35 * k).toFixed(3)})"/>`); };
function chip(text, x, y, k, col = '#f3c63f') { if (k <= 0) return; ui.push(`<div class="pill" style="left:${x}px;top:${y}px;border-color:${col};transform:translate(-50%,-50%) scale(${back(k)})">${text}</div>`); }
function icon(ok, x, y, k) { if (k <= 0) return; const s = back(k);
  svg.push(`<g transform="translate(${x},${y}) scale(${s})"><circle r="62" fill="${ok ? '#2fbf5b' : '#fff'}" stroke="#000" stroke-width="9"/>` + (ok ? '<path d="M-30 2 L-8 24 L32 -22" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M-27 -27 L27 27 M27 -27 L-27 27" stroke="#e8323c" stroke-width="17" stroke-linecap="round"/>') + '</g>'); }
function ring(p, k, col = '#e8323c', r0 = 70) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<circle cx="${x}" cy="${y}" r="${(r0 * back(k)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="9"/>`); }
function txt3(t, p, k, size = 70, col = '#fff') { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-family="M,'Noto Color Emoji'" font-weight="900" font-size="${(size * back(k)).toFixed(1)}" fill="${col}" stroke="#000" stroke-width="9" paint-order="stroke">${t}</text>`); }
function camFix(pos, look, fov = 40) { LOOK = look.clone(); camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); camera.updateMatrixWorld(true); }
const WP = (i, pre, n) => WT(i, pre, n);
const FP = (x, z, dy = 0) => V(x, bedY(x, z) + dy, z);
function burst(p, k, text) { if (k <= 0 || k >= 1) return; const [x, y] = proj(p); const s = back(clamp(k * 3)); const a = 1 - clamp((k - 0.6) / 0.4);
  svg.push(`<g transform="translate(${x},${y - 40}) scale(${s * 1.3})" opacity="${a.toFixed(2)}"><path d="M0 -80 L22 -28 L78 -40 L38 2 L70 50 L14 32 L0 84 L-14 32 L-70 50 L-38 2 L-78 -40 L-22 -28 Z" fill="#ffe14a" stroke="#000" stroke-width="7"/><text y="14" text-anchor="middle" font-family="M" font-weight="900" font-size="30" fill="#111">${text}</text></g>`); }
function emo(e, p, k, size = 90) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="Noto Color Emoji" transform="translate(${x},${y}) scale(${back(k)}) translate(${-x},${-y})">${e}</text>`); }
const cm = (pos, look, fov, T) => cam(pos, look, fov, T, 0.003);
const around = (c, d, a, h, ly, T, fov = 40) => cm(c.clone().add(V(Math.sin(a) * d, h, Math.cos(a) * d)), c.clone().add(V(0, ly, 0)), fov, T);
const HARD = { s: new THREE.Color(0x7a2416), l: new THREE.Color(0xa8382a) }, SOFT = { s: new THREE.Color(0xe89a7a), l: new THREE.Color(0xf0b090) };
function hardness(o, h) { o.mats.shell.color.copy(SOFT.s).lerp(HARD.s, h); o.mats.leg.color.copy(SOFT.l).lerp(HARD.l, h); o.mats.shell.clearcoat = lerp(1, 0.6, h); }
const bubs = (c, T, n = 30, k = 1) => { const r = rng(5); const out = []; for (let i = 0; i < n; i++) { const ph = (T * 0.6 + r()) % 1; out.push({ p: c.clone().add(V((r() - 0.5) * 0.2 + Math.sin(T * 3 + i) * 0.02, ph * 0.8, (r() - 0.5) * 0.2)), r: (0.006 + r() * 0.01) * k }); } return out; };
// ---------- Reset ----------
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
function stage(i, T) { UTIME.value = T; underwater(0.5); shaftsUpdate(T, 0); ground.visible = world.visible = false; GRASS.visible = false; E.zap.intensity = 0; E.motes.position.set(Math.sin(T * 0.2) * 0.1, Math.sin(T * 0.3) * 0.05, T * 0.02);
  hideAll(); bubSet([]); fishSet([]); eggsSet(V(0, 0, 0), 0); hardness(lob, 1); hardness(big, 1); lob.cara.rotation.set(0, 0, 0); shed.cara.rotation.set(0, 0, 0); shed.root.children.forEach(c => c.visible = true); }
const P0 = FP(0.3, 0.5), SH = FP(0.2, 0.3), ROCK = () => FP(G.REEF.x + 0.05, G.REEF.z + 0.35);
const shots = [
  // 0: Harter Panzer, der nicht mitwächst
  (T) => { badge.style.display = T < 2.4 ? 'block' : 'none'; const x = 0.15 + T * 0.04; poseLob(lob, { pos: FP(x, 0.5), yaw: Math.PI / 2 - 0.3, walk: T * 3.2, wk: 1, T, open: [0.2 + 0.2 * Math.sin(T * 1.5), 0.15] });
    const z = ease(clamp((T - 0.5) / 3)); around(FP(x + 0.05, 0.5), lerp(0.55, 1.0, z), lerp(0.9, 0.5, z), lerp(0.12, 0.28, z), 0.06, T);
    chip(T < WP(0, 'nicht') ? '🛡️ HARTER PANZER' : '❌ WÄCHST NICHT MIT', 540, 470, clamp((T - WP(0, 'harten')) / 0.3), T < WP(0, 'nicht') ? '#f3c63f' : '#e8483b'); },
  // 1: Darunter ein neuer, weicher Panzer
  (T) => { const k = ease(clamp((T - WP(1, 'neuen')) / 0.6)); poseLob(lob, { pos: P0, yaw: 0.9, T, opacity: lerp(1, 0.35, k) }); poseLob(soft, { pos: P0, yaw: 0.9, T, s: 0.97, vis: k > 0.05 }); around(P0, 0.8, 0.6, 0.35, 0.05, T);
    label3('NEUER PANZER', headW(soft).add(V(-0.08, 0, 0)), clamp((T - WP(1, 'weichen')) / 0.3), 0, -260); chip('🆕 NEUER WEICHER PANZER', 540, 470, clamp((T - WP(1, 'bildest')) / 0.3), '#2fbf5b'); },
  // 2: Zu eng – der alte Panzer reißt hinten auf
  (T) => { const tR = WP(2, 'reißt'); const op = ease(clamp((T - tR) / 0.5)); poseLob(shed, { pos: SH, yaw: 1.2, T: 0, curl: 0.1, open: [0.1, 0.1] }); shed.cara.rotation.x = -0.32 * op; poseLob(soft, { pos: SH.clone().add(V(0, 0.01 * op, 0)), yaw: 1.2, T, s: 0.96, swell: 1 + 0.03 * Math.sin(T * 6) * (1 - op), vis: op > 0.1 });
    around(SH, 0.75, 1.9, 0.4, 0.06, T); burst(shed.cara.localToWorld(V(0, 0.05, -0.02)), clamp((T - tR) / 0.6), 'KNACK!'); if (T < tR) chip('😣 ZU ENG', 540, 470, clamp((T - WP(2, 'eng')) / 0.3), '#e8483b'); else chip('💥 PANZER REISST AUF', 540, 470, 1, '#e8483b'); },
  // 3: Rückwärts heraus – Beine, Fühler, sogar die Augenhaut
  (T) => { const u = clamp((T - WP(3, 'ziehst')) / 4.5); poseLob(shed, { pos: SH, yaw: 1.2, T: 0, curl: 0.1, open: [0.1, 0.1] }); shed.cara.rotation.x = -0.32; const back = ease(u) * 0.34; const dir = V(-Math.sin(1.2), 0, -Math.cos(1.2));
    poseLob(soft, { pos: SH.clone().addScaledVector(dir, back).add(V(0, 0.03 * Math.sin(u * Math.PI), 0)), yaw: 1.2, T, s: 0.96, legsUp: 0.4 * Math.sin(u * Math.PI), curl: 0.3 * Math.sin(u * Math.PI * 3), walk: T * 2, wk: 0.5 }); around(SH.clone().addScaledVector(dir, 0.15), 0.85, 0.4, 0.35, 0.05, T);
    label3('BEINE', soft.legs[2].cx.localToWorld(V(0, 0, 0)), clamp((T - WP(3, 'beinen')) / 0.3), -150, 220); label3('FÜHLER', headW(soft).add(V(0.05, 0.03, 0)), clamp((T - WP(3, 'fühlern')) / 0.3), 140, -240); label3('AUGEN', soft.eyes[1].localToWorld(V(0, 0.015, 0)), clamp((T - WP(3, 'augen')) / 0.3), 160, -140);
    chip('↩️ RÜCKWÄRTS RAUS', 540, 470, clamp((T - WP(3, 'ziehst')) / 0.3), '#2fbf5b'); },
  // 4: Riesige Scheren – Gelenke dünn wie ein Finger
  (T) => { poseLob(lob, { pos: P0, yaw: 0, T, xray: T > WP(4, 'gelenke') ? 1 : 0, open: [0.3, 0.2] }); const w = clawW(lob, 0); lob.root.updateMatrixWorld(true); const j = lob.claws[0].wr.localToWorld(V(0, 0, 0)); around(w.clone().lerp(j, 0.5), 0.5, -1.2, 0.18, 0, T);
    ring(j, clamp((T - WP(4, 'gelenke')) / 0.3), '#e8483b', 55); label3('GELENK', j, clamp((T - WP(4, 'finger')) / 0.3), -60, 260); chip(T < WP(4, 'gelenke') ? '🦾 RIESIGE SCHEREN' : '😬 GELENK = FINGERDICK', 540, 470, clamp((T - WP(4, 'riesigen')) / 0.3), '#e8483b'); },
  // 5: Fleisch schrumpft – wie eine Hand aus dem Handschuh
  (T) => { const tG = WP(5, 'gleiten'); if (T < tG - 0.2) { const mt = lerp(1, 0.35, ease(clamp((T - WP(5, 'schrumpft')) / 1.5))); poseLob(lob, { pos: P0, yaw: 0, T, xray: 1, meat: mt, open: [0.3, 0.2] }); const w = clawW(lob, 0); around(w, 0.45, -1.2, 0.15, 0, T);
      label3('FLEISCH', w, clamp((T - WP(5, 'fleisch')) / 0.3), 120, -240); chip('📉 FLEISCH SCHRUMPFT', 540, 470, clamp((T - WP(5, 'schrumpft')) / 0.3), '#f3c63f'); }
    else { const u = ease(clamp((T - tG) / 2.2)); poseLob(shed, { pos: SH, yaw: 1.2, T: 0, open: [0.1, 0.1] }); shed.cara.rotation.x = -0.32; shed.mats.shell.opacity = 0.55; shed.mats.leg.opacity = 0.55; poseLob(soft, { pos: SH.clone().add(V(-Math.sin(1.2) * u * 0.2, 0.01, -Math.cos(1.2) * u * 0.2)), yaw: 1.2, T, s: 0.96, open: [0, 0] });
      around(clawW(shed, 0), 0.6, 0.9, 0.25, 0, T); emo('🧤', clawW(soft, 0).add(V(0, 0.06, 0)), clamp((T - WP(5, 'handschuh')) / 0.3), 80); chip('🧤 WIE AUS DEM HANDSCHUH', 540, 470, 1, '#2fbf5b'); } },
  // 6: Weich wie Gummi – jeder Fisch will dich fressen
  (T) => { const j = 1 + 0.04 * Math.sin(T * 9); poseLob(soft, { pos: P0, yaw: 0.8, T, swell: j, open: [0.1, 0.1], walk: T * 2, wk: 0.4 }); const a = T * 0.9; poseFish(pred, { pos: P0.clone().add(V(Math.sin(a) * 0.55, 0.25, Math.cos(a) * 0.55)), yaw: a + Math.PI / 2, tail: T * 10 }); poseFish(prey, { pos: P0.clone().add(V(Math.sin(-a * 1.2 + 2) * 0.7, 0.4, Math.cos(-a * 1.2 + 2) * 0.7)), yaw: -a * 1.2 + 2 - Math.PI / 2, tail: T * 12 });
    around(P0, 1.2, 0.5, 0.45, 0.12, T); chip(T < WP(6, 'jeder') ? '🍮 WEICH WIE GUMMI' : '🐟 ALLE WOLLEN DICH', 540, 470, clamp((T - WP(6, 'weich')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(6, 'fressen')) / 0.25)); },
  // 7: Unter einem Stein verstecken – mit Wasser aufpumpen
  (T) => { const R = ROCK(); const sw = 1 + 0.15 * ease(clamp((T - WP(7, 'pumpst')) / 2)); poseLob(soft, { pos: R, yaw: Math.PI - 0.2, T, swell: sw, open: [0.1, 0.1] }); if (T > WP(7, 'pumpst')) bubSet(bubs(headW(soft), T, 25, 0.8));
    around(R, 0.9, 0.15, 0.3, 0.08, T); chip(T < WP(7, 'pumpst') ? '🪨 VERSTECKT' : '💧 MIT WASSER AUFPUMPEN', 540, 470, clamp((T - WP(7, 'versteckst')) / 0.3), '#7fc4ff'); emo('⬆️', headW(soft).add(V(0, 0.15, 0)), clamp((T - WP(7, 'größer')) / 0.3), 70); },
  // 8: Neuer Panzer härtet aus – Platz zum Wachsen
  (T) => { const h = ease(clamp((T - WP(8, 'aushärtet') + 0.3) / 1.5)); hardness(lob, h); poseLob(lob, { pos: P0, yaw: 1.0, s: 1.15, T, open: [0.2, 0.2], walk: T * 2.5, wk: 0.5 }); around(P0, 0.95, 0.7, 0.35, 0.08, T);
    chip(T < WP(8, 'hast') ? '🛡️ PANZER HÄRTET AUS' : '📏 PLATZ ZUM WACHSEN', 540, 470, clamp((T - WP(8, 'neue')) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(8, 'wachsen')) / 0.25)); },
  // 9: Viel Kalk nötig
  (T) => { poseLob(shed, { pos: SH, yaw: 1.2, T: 0, open: [0.1, 0.1] }); shed.cara.rotation.x = -0.32; poseLob(lob, { pos: FP(0.55, 0.15), yaw: -1.4, s: 1.15, T, walk: T * 3, wk: 0.6 }); around(SH.clone().add(V(0.15, 0, 0)), 1.0, 0.5, 0.4, 0.05, T);
    label3('ALTER PANZER = KALK', SH.clone().add(V(0, 0.08, 0)), clamp((T - WP(9, 'kalk')) / 0.3), -40, -260); chip('🦴 BRAUCHT VIEL KALK', 540, 470, clamp((T - WP(9, 'kalk')) / 0.3), '#f3c63f'); },
  // 10: Alten Panzer auffressen
  (T) => { const e = clamp((T - WP(10, 'frisst')) / 2.6); poseLob(shed, { pos: SH, yaw: 1.2, T: 0, open: [0.1, 0.1], s: 1 - e * 0.6, opacity: 1 - e * 0.3 }); shed.cara.rotation.x = -0.32; shed.legs.forEach((l, k) => l.cx.visible = k / 8 > e); shed.claws.forEach((c, k) => c.sh.visible = e < 0.5 + k * 0.2);
    poseLob(lob, { pos: SH.clone().add(V(0.32, 0, 0.05)), yaw: -Math.PI / 2 - 0.2, s: 1.15, T, open: [0.4 + 0.3 * Math.sin(T * 8), 0.4 + 0.3 * Math.sin(T * 8 + 2)], reach: 0.5 }); around(SH.clone().add(V(0.15, 0, 0)), 0.8, 0.3, 0.35, 0.05, T);
    for (let k = 0; k < 4; k++) burst(headW(lob).add(V(-0.05, 0.05, 0)), clamp((T - WP(10, 'frisst') - k * 0.7) / 0.5), 'MAMPF'); chip('😋 ALTEN PANZER FRESSEN', 540, 470, clamp((T - WP(10, 'frisst')) / 0.3), '#2fbf5b'); },
  // 11: Großer Fisch packt dich an der Schere
  (T) => { const tP = WP(11, 'packt'); const k = ease(clamp((T - tP + 0.8) / 0.8)); poseLob(lob, { pos: P0, yaw: 0.4, s: 1.15, T, open: [0.6, 0.5], curl: 0.1 }); const c = clawW(lob, 0); const fpos = c.clone().add(V(-0.9 * (1 - k) - 0.45, 0.15 * (1 - k) + 0.02, 0.1)); poseBig(bigFish, { pos: fpos, yaw: Math.PI / 2, tail: T * 9 });
    around(P0.clone().add(V(-0.25, 0, 0)), 1.9, 0.35, 0.45, 0.12, T); burst(c, clamp((T - tP) / 0.6), 'HAPS!'); chip('🐟 GEPACKT!', 540, 470, clamp((T - tP) / 0.3), '#e8483b'); },
  // 12: Schere abwerfen – Schwanzschlag rückwärts
  (T) => { const tW = WP(12, 'wirfst'), tS = WP(12, 'schwanzschlag'); const off = T > tW + 0.3; const fl = clamp((T - tS) / 0.8); const back = ease(fl) * 1.6;
    poseLob(lob, { pos: P0.clone().add(V(Math.sin(0.4) * -back, 0.15 * Math.sin(fl * Math.PI), Math.cos(0.4) * -back)), yaw: 0.4, s: 1.15, T, cs: [off ? 0 : 1, 1], curl: fl > 0 && fl < 1 ? Math.abs(Math.sin(fl * Math.PI * 3)) : 0, fan: fl > 0 ? 1 : 0 });
    if (!off) { const c = clawW(lob, 0); poseBig(bigFish, { pos: c.clone().add(V(-0.45, 0.02, 0.1)), yaw: Math.PI / 2, tail: T * 9 }); } else { const fx = (T - tW - 0.3) * 0.6; HL.loose.visible = true; HL.loose.scale.setScalar(1.15); HL.loose.position.copy(P0).add(V(-0.25 - fx, 0.08, 0.25)); HL.loose.rotation.set(0, Math.PI / 2, 0.3); poseBig(bigFish, { pos: HL.loose.position.clone().add(V(-0.3, 0.0, -0.1)), yaw: Math.PI / 2 + Math.PI, tail: T * 9 }); }
    if (fl > 0) bubSet(bubs(P0.clone().add(V(-back * 0.4, 0, -back * 0.9)), T, 40, 1)); around(P0.clone().add(V(-0.3, 0, -0.4)), 2.4, 0.7, 0.55, 0.12, T);
    chip(T < tS ? '✂️ SCHERE ABWERFEN' : '💨 RÜCKWÄRTS WEG', 540, 470, clamp((T - tW) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(12, 'davon')) / 0.25)); },
  // 13: Schere wächst mit jeder Häutung nach
  (T) => { const u = T - WP(13, 'jeder'); const st = clamp(Math.floor(u / 1.2) + 1, 1, 3); const g = [0.35, 0.65, 1][st - 1]; poseLob(lob, { pos: P0, yaw: 0.6, s: 1.15 + st * 0.08, T, cs: [u < 0 ? 0.15 : g, 1], open: [0.3, 0.2] }); around(P0, 1.0, 0.6, 0.35, 0.08, T);
    if (u > 0) chip(`🔁 HÄUTUNG ${st}`, 540, 300, 1, '#7fc4ff'); chip(T < WP(13, 'hörst') ? '🦾 SCHERE WÄCHST NACH' : '📈 WÄCHST IMMER WEITER', 540, 470, clamp((T - WP(13, 'häutung')) / 0.3), '#2fbf5b'); },
  // 14: Rekord – über 20 Kilo
  (T) => { poseLob(big, { pos: FP(0.05, 0.4), yaw: 0.8, s: 2.6, T, open: [0.3, 0.2], walk: T * 1.5, wk: 0.3 }); poseLob(lob, { pos: FP(0.65, 0.75), yaw: 0.5, s: 1.0, T, open: [0.2, 0.2] }); around(FP(0.3, 0.5), 2.2, 0.5, 0.7, 0.2, T);
    label3('NORMAL', headW(lob), clamp((T - WP(14, 'schwerste')) / 0.3), 120, -200); label3('REKORD', headW(big), clamp((T - WP(14, 'gefangen')) / 0.3), -100, -260); chip('⚖️ ÜBER 20 KILO', 540, 470, clamp((T - WP(14, '20')) / 0.3), '#f3c63f'); },
  // 15: Glückwunsch – Hummer
  (T) => { const u = T - S[15].start; poseLob(lob, { pos: P0, yaw: 0.5, s: 1.2, T, open: [0.6 + 0.3 * Math.sin(T * 3), 0.6 + 0.3 * Math.sin(T * 3 + 1)], reach: 0.8 }); const a = 0.2 + u * 0.35; around(P0, 1.0, a, 0.3, 0.1, T);
    cta.style.display = T > WP(15, 'gebaut') ? 'block' : 'none'; chip('🦞 HUMMER', 540, 470, clamp((T - WP(15, 'hummer')) / 0.3), '#2fbf5b'); },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); plantHide(); }; });
