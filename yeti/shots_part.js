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
const dateChip = (txt, k) => chip(txt, 540, 300, k, '#7fc4ff');
const fr = (b, d = 3, a = 0.3, h = 0.6, ly = 0.5, fov = 40, T = 0) => cam(b.clone().add(V(Math.sin(a) * d, h, Math.cos(a) * d)), b.clone().add(V(0, ly, 0)), fov, T, 0.004 * d / 3);
// ---------- Reset ----------
function resetWorld() { ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
const SPOT = [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
function stage(i, T) { const sp = SPOT[i]; G.spring.visible = !!sp; G.mount.visible = !sp; G.moon.visible = i === 11; mood(sp ? 'snow' : i === 6 || i === 7 ? 'wind' : i === 11 ? 'night' : i === 14 ? 'dusk' : 'mount'); sunAt(V(0, 0, 0)); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 15; scene.fog.far = sp ? 70 : 500;
  hideAll(); if (sp) steamAt(T); const w = i === 6 || i === 7 ? 1.2 : sp ? 0.1 : 0.3; snowAt(T, camera.position.clone().lerp(LOOK, 0.6), w, i === 12 || i === 14 ? 0.3 : 1, sp ? 0.04 : 0.06); }
const SIT = V(0.3, -0.14, 0.7), OUT = V(0.7, 0, 3.3);
const bosses = (T, extra = {}) => { poseApe(boss1, Object.assign({ pos: V(-0.9, -0.14, -0.2), yaw: 0.5, s: 1.2, sit: 1, T, headY: 0.3 * Math.sin(T * 0.5) }, extra)); poseApe(boss2, { pos: V(1.0, -0.14, -0.5), yaw: -0.5, s: 1.15, sit: 1, T, headY: -0.3 * Math.sin(T * 0.4) }); };
const shots = [
  // 0: Schneeaffe in der heißen Quelle, während es schneit
  (T) => { badge.style.display = T < 2.4 ? 'block' : 'none'; poseApe(ape, { pos: SIT, sit: 1, T, headP: 0.1 * Math.sin(T * 0.8), headY: 0.2 * Math.sin(T * 0.5) }); bosses(T);
    const z = ease(clamp((T - 0.3) / 4)); const h = headW(ape); cam(h.clone().add(V(lerp(0.15, 1.2, z), lerp(0.05, 0.9, z), lerp(0.7, 3.6, z))), h.clone().add(V(0, lerp(0, -0.3, z), 0)), 40, T, 0.003);
    chip(T < WP(0, 'schneit') ? '♨️ HEISSE QUELLE' : '❄️ UND ES SCHNEIT', 540, 470, clamp((T - WP(0, 'dampfenden')) / 0.3), '#7fc4ff'); },
  // 1: Warme Plätze nur für ranghohe Affen
  (T) => { poseApe(ape, { pos: SIT, sit: 1, T, headY: -0.5 }); bosses(T); fr(V(0, 0, 0), 4.6, 0.15, 1.7, 0.2, 40, T);
    emo('👑', headW(boss1).add(V(0, 0.28, 0)), clamp((T - WP(1, 'ranghohen')) / 0.3), 80); emo('👑', headW(boss2).add(V(0, 0.28, 0)), clamp((T - WP(1, 'ranghohen') - 0.15) / 0.3), 80); label3('DU', headW(ape), clamp((T - WP(1, 'aber')) / 0.3), 120, 220);
    chip('👑 NUR FÜR RANGHOHE', 540, 470, clamp((T - WP(1, 'plätze')) / 0.3), '#f3c63f'); icon(false, 540, 1340, clamp((T - WP(1, 'affen')) / 0.25)); },
  // 2: Rausgeschubst – nasses Fell friert fest
  (T) => { const tR = WP(2, 'rausgeschubst'); const k = ease(clamp((T - tR) / 0.9)); const fz = ease(clamp((T - WP(2, 'friert')) / 0.8)); const p = SIT.clone().lerp(OUT, k); p.y += Math.sin(k * Math.PI) * 0.4;
    poseApe(ape, { pos: p, sit: k < 1 ? 0 : 1, up: 0, T, frost: fz, shiver: fz, cross: fz, yaw: k > 0 && k < 1 ? 0.3 : 0 }); bosses(T, { pos: V(-0.4 + k * 0.6, -0.14, 0.4), yaw: 0.8, sit: 1 - clamp((T - tR + 0.4) / 0.3) * clamp((tR + 0.8 - T) / 0.3) });
    fr(V(0.4, 0, 1.6), 5.2, 0.35, 1.5, 0.3, 40, T); burst(headW(ape).add(V(0, 0.2, 0)), clamp((T - tR) / 0.7), 'SCHUBS!'); if (fz > 0) emo('❄️', headW(ape).add(V(0.15, 0.22, 0)), fz, 70);
    chip(T < WP(2, 'nasses') ? '😤 RAUSGESCHUBST' : '🥶 FELL FRIERT FEST', 540, 470, clamp((T - tR) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(2, 'fest')) / 0.25)); },
  // 3: Dickes Winterfell – braucht kein Bad mehr
  (T) => { const g = ease(clamp((T - WP(3, 'wächst')) / 2.2)); poseApe(ape, { pos: OUT, sit: 1, T, fur: lerp(1, 2.4, g), frost: 1 - g, shiver: 1 - g, cross: 1 - g * 0.8, headY: 0.2 * Math.sin(T * 0.7) });
    fr(OUT, 2.2, 0.25, 0.55, 0.25, 40, T); label3('WINTERFELL', headW(ape).add(V(0.1, -0.15, 0)), clamp((T - WP(3, 'winterfell')) / 0.3), 180, -200);
    chip(T < WP(3, 'bis') ? '🧥 DICKES WINTERFELL' : '♨️ KEIN BAD MEHR NÖTIG', 540, 470, clamp((T - WP(3, 'wächst')) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(3, 'brauchst')) / 0.25)); },
  // 4: Hoch in die Berge – Schnee bis zur Brust
  (T) => { const u = T - S[4].start; const x = -1 + u * 0.35; const sink = ease(clamp((T - WP(4, 'schnee')) / 0.8)) * 0.17; poseApe(ape, { pos: V(x, -sink, 0), yaw: Math.PI / 2, walk: T * 5, amp: 1, fur: 2.4, T });
    printsSet([...Array(12).keys()].map(k => [x - 0.35 - k * 0.28, (k % 2 ? 0.07 : -0.07), Math.PI / 2, 0.06])); fr(V(x, 0, 0), lerp(9, 3.2, ease(clamp(u / 2))), 0.45, lerp(3, 0.6, ease(clamp(u / 2))), 0.25, 40, T);
    chip(T < WP(4, 'wo') ? '🏔️ HOCH IN DIE BERGE' : '❄️ SCHNEE BIS ZUR BRUST', 540, 470, clamp((T - WP(4, 'ziehst')) / 0.3), '#7fc4ff'); },
  // 5: Auf zwei Beinen durch den Tiefschnee
  (T) => { const u = T - S[5].start; const x = 1.2 + u * 0.3; const up = ease(clamp((T - WP(5, 'stellst')) / 0.8)); poseApe(ape, { pos: V(x, -0.17 + up * 0.05, 0), yaw: Math.PI / 2, up, walk: T * 4, amp: 1, fur: 2.4, T });
    printsSet([...Array(14).keys()].map(k => [x - 0.35 - k * 0.26, (k % 2 ? 0.07 : -0.07), Math.PI / 2, 0.06])); fr(V(x, 0, 0), 3.0, 0.4, 0.7, 0.4, 40, T);
    chip('🧍 AUF ZWEI BEINEN', 540, 470, clamp((T - WP(5, 'zwei')) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(5, 'tiefschnee')) / 0.25)); },
  // 6: Auf fast 5000 m – kleiner Körper verliert Wärme
  (T) => { poseApe(ape, { pos: V(0, -0.1, 0), up: 1, T, fur: 2.4, shiver: 1, cross: 1, headP: 0.3 }); fr(V(0, 0, 0), 3.4, 0.3, 0.9, 0.4, 40, T); emo('🥶', headW(ape).add(V(0, 0.35, 0)), clamp((T - WP(6, 'wärme')) / 0.3), 90);
    dateChip('⛰️ FAST 5.000 M', clamp((T - WP(6, 'fast')) / 0.3)); chip('🌬️ ZU KLEIN = ZU KALT', 540, 470, clamp((T - WP(6, 'kleiner')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(6, 'wärme')) / 0.25)); },
  // 7: Du wirst größer, viel größer
  (T) => { const g = ease(clamp((T - WP(7, 'größer') + 0.2) / 2.0)); const s = lerp(1, 3.0, g); poseApe(ape, { pos: V(0, -0.1, 0), up: 1, s, T, fur: 2.4, shiver: 1 - g, cross: 1 - g });
    fr(V(0, 0, 0), lerp(3.4, 8.5, g), 0.3, lerp(0.9, 2.2, g), lerp(0.4, 1.4, g), 40, T); chip(`📈 ${(lerp(0.6, 2.5, g)).toFixed(1).replace('.', ',')} M GROSS`, 540, 470, clamp((T - WP(7, 'wirst')) / 0.3), '#f3c63f'); },
  // 8: Braunes Fell fällt im Schnee auf
  (T) => { poseApe(ape, { pos: V(0, -0.1, 0), up: 1, s: 3, T, fur: 2.4, headY: 0.4 * Math.sin(T * 0.8) }); fr(V(0, 0, 0), 16, 0.5, 3, 1.4, 40, T); ring(headW(ape).add(V(0, -0.6, 0)), clamp((T - WP(8, 'braunes')) / 0.3), '#e8483b', 160);
    chip('👀 BRAUN FÄLLT AUF', 540, 470, clamp((T - WP(8, 'fell')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(8, 'weitem')) / 0.25)); },
  // 9: Fell wird heller, bis es fast weiß ist
  (T) => { const c = ease(clamp((T - WP(9, 'heller') + 0.5) / 2.2)); poseApe(ape, { pos: V(0, -0.1, 0), up: 1, s: 3, T, fur: 2.4, col: c, yeti: c * 0.8 }); fr(V(0, 0, 0), 9, 0.25, 2.2, 1.4, 40, T);
    chip(c < 0.6 ? '🎨 FELL WIRD HELLER' : '⚪ FAST WEISS', 540, 470, clamp((T - WP(9, 'wird')) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(9, 'weiß')) / 0.25)); },
  // 10: Füße breit und flach wie Schneeschuhe
  (T) => { const u = T - S[10].start; const fw = lerp(1, 2.4, ease(clamp((T - WP(10, 'breit')) / 1.2))); const sink = lerp(0.15, 0.02, ease(clamp((T - WP(10, 'breit')) / 1.2))); const x = u * 0.5;
    poseApe(ape, { pos: V(x, -sink, 0), yaw: Math.PI / 2, up: 1, s: 3, T, fur: 2.4, col: 1, yeti: 0.8, footW: fw, walk: T * 3, amp: 0.8 }); const f = footW(ape); fr(V(x - 0.3, 0, 0), 5.2, 0.6, 0.45, 0.45, 40, T);
    printsSet([...Array(10).keys()].map(k => [x - 0.6 - k * 0.7, (k % 2 ? 0.22 : -0.22), Math.PI / 2, 0.12 * fw])); label3('SCHNEESCHUH-FÜSSE', f, clamp((T - WP(10, 'schneeschuhe')) / 0.3), 0, -300);
    chip(T < WP(10, 'werden') ? '⬇️ EINSINKEN' : '🦶 BREITE FÜSSE', 540, 470, clamp((T - WP(10, 'weil')) / 0.3), '#7fc4ff'); icon(true, 540, 1340, clamp((T - WP(10, 'schneeschuhe') - 0.3) / 0.25)); },
  // 11: Allein, nachts – nur Spuren
  (T) => { const u = T - S[11].start; const tS = WP(11, 'spuren'); const z = -u * 0.9; const gone = T > WP(11, 'niemand'); poseApe(ape, { pos: V(0, -0.02, z), yaw: Math.PI, up: 1, s: 3, T, fur: 2.4, col: 1, yeti: 0.8, footW: 2.4, walk: T * 3, amp: 0.8, vis: !gone });
    printsSet([...Array(30).keys()].map(k => [(k % 2 ? 0.22 : -0.22), z + 0.6 + k * 0.7, Math.PI, 0.29]).filter(p => p[1] < 8)); if (!gone) fr(V(0, 0, z), 9, 0.2, 3.5, 1.6, 40, T); else cam(V(0.8, 1.6, 4), V(0, 0, -4), 42, T, 0.003);
    chip(T < WP(11, 'niemand') ? '🌙 ALLEIN & NACHTS' : '👣 NUR SPUREN', 540, 470, clamp((T - WP(11, 'lebst')) / 0.3), '#7fc4ff'); },
  // 12: 1951 – Foto vom Fußabdruck, über 30 cm
  (T) => { const tZ = WP(12, 'fußabdruck'); G.big.visible = true; G.big.position.set(0, 0, 0); G.big.scale.setScalar(1); printsSet([...Array(12).keys()].map(k => [(k % 2 ? 0.22 : -0.22), -1 - k * 0.7, Math.PI, 0.29]));
    G.climber.visible = true; G.climber.position.set(0.9, 0, 1.5); G.climber.rotation.set(0, Math.PI + 0.5, 0); if (T < tZ - 0.2) fr(V(0.4, 0, 0.6), 6.5, 0.6, 2.2, 0.9, 40, T); else cam(V(0.25, 1.1, 0.75), V(0.05, 0, 0.05), 40, T, 0.002);
    if (T > WP(12, 'fotografieren') && T < WP(12, 'fotografieren') + 0.25) flash(1 - (T - WP(12, 'fotografieren')) / 0.25, '255,255,255');
    dateChip('📷 1951', clamp((T - WP(12, '1951')) / 0.3)); chip(T < WP(12, 'über') ? '🏔️ MOUNT EVEREST' : '📏 ÜBER 30 CM', 540, 470, clamp((T - WP(12, 'mount')) / 0.3), '#f3c63f'); if (T > WP(12, 'über')) label3('30+ CM', V(0, 0, 0.05), clamp((T - WP(12, 'über')) / 0.3), -150, -280); },
  // 13: Die Menschen im Himalaya haben einen Namen für dich
  (T) => { const u = T - S[13].start; poseApe(ape, { pos: V(0, 0, -8), yaw: 0.4, up: 1, s: 3, T, fur: 2.4, col: 1, yeti: 0.8, footW: 2.4, headY: 0.4 * Math.sin(T * 0.6) }); cam(V(2 + u * 0.1, 1.2, 10), V(0, 3, -8), 36, T, 0.003);
    chip(T < WP(13, 'namen') ? '🏔️ HIMALAYA' : '❓ DER YETI', 540, 470, clamp((T - WP(13, 'menschen')) / 0.3), '#f3c63f'); },
  // 14: Glückwunsch – Yeti
  (T) => { const u = T - S[14].start; poseApe(ape, { pos: V(0, -0.02, 0), yaw: 0.2, up: 1, s: 3, T, fur: 2.4, col: 1, yeti: 0.8, footW: 2.4, raise: T > WP(14, 'yeti') - 0.2 ? ease(clamp((T - WP(14, 'yeti') + 0.2) / 0.5)) : 0 }); const a = 0.1 + u * 0.15; cam(V(Math.sin(a) * 7, 1.6, Math.cos(a) * 7), V(0, 1.4, 0), 40, T, 0.003);
    cta.style.display = T > WP(14, 'gebaut') ? 'block' : 'none'; chip('❄️ YETI', 540, 470, clamp((T - WP(14, 'yeti')) / 0.3), '#2fbf5b'); },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); }; });
