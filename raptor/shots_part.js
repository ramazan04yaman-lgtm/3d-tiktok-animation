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
  svg.push(`<g transform="translate(${x},${y - 40}) scale(${s * 1.3})" opacity="${a.toFixed(2)}"><path d="M0 -80 L22 -28 L78 -40 L38 2 L70 50 L14 32 L0 84 L-14 32 L-70 50 L-38 2 L-78 -40 L-22 -28 Z" fill="#ffe14a" stroke="#000" stroke-width="7"/><text y="14" text-anchor="middle" font-family="M" font-weight="900" font-size="34" fill="#111">${text}</text></g>`); }
const fr = (b, d = 3, a = 0.3, h = 0.6, ly = 0.5, fov = 40, T = 0) => cam(b.clone().add(V(Math.sin(a) * d, h, Math.cos(a) * d)), b.clone().add(V(0, ly, 0)), fov, T, 0.004 * d / 3);
// ---------- Reset ----------
function resetWorld() { ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
function stage(i, T) { mood(i === 11 ? 'sunset' : i === 10 ? 'dig' : i === 9 ? 'storm' : 'day'); sunAt(V(0, 0, 0)); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 20; scene.fog.far = i === 9 ? 60 : 300;
  hideAll(); G.ash.visible = false; }
const RP = V(0, 0, 0), FEA = i => i < 5 ? 0 : 1;
const shots = [
  // 0: Nicht so groß wie im Film – so groß wie ein Truthahn
  (T) => { badge.style.display = T < 2.4 ? 'block' : 'none'; const tF = WP(0, 'film'), tS = WP(0, 'sondern'); const s = T < tF - 0.3 ? 1 : lerp(3.4, 1, ease(clamp((T - tS) / 0.9)));
    poseRap(RAP, { pos: RP, yaw: 1.25, s, T, jaw: T < 1.5 ? 0.3 * Math.max(0, Math.sin(T * 3)) : 0.05, feathers: 0, head: 0.05 });
    if (T < tF - 0.3) { const h = headW(RAP); cam(h.clone().add(V(0.45, 0.1, 0.75)), h.clone().add(V(0.03, -0.04, 0)), 40, T, 0.002); } else { const z = ease(clamp((T - tS) / 0.9)); camFix(V(3.2, 1.9, 9.8).lerp(V(1.1, 0.75, 3.3), z), V(0.7, 1.25, 0).lerp(V(-0.1, 0.42, 0), z), 40); }
    if (T > tF - 0.3 && T < tS + 0.3) { label3('🎬 IM FILM', headW(RAP), clamp((T - tF) / 0.3), -120, -200); }
    if (T > tS + 0.6) { emo('🦃', V(-0.6, 0.25, 0.3), clamp((T - WP(0, 'truthahn')) / 0.3), 150); label3('ECHT: ~50 CM', headW(RAP), clamp((T - tS - 0.6) / 0.3), 120, -220); }
    chip(T < tS ? '🎬 RIESIG IM FILM?' : '🦃 SO GROSS WIE EIN TRUTHAHN', 540, 470, clamp((T - WP(0, 'gar')) / 0.3), T < tS ? '#e8483b' : '#2fbf5b'); if (T > tS - 0.1 && T < tS + 0.8) icon(false, 540, 1340, clamp((T - tS + 0.1) / 0.25)); },
  // 1: Geheimwaffe – Sichelkralle an jedem Fuß
  (T) => { const tS = WP(1, 'sichelkralle'); poseRap(RAP, { pos: RP, yaw: 1.2, T, feathers: 0, sickle: 0.15 + 0.1 * Math.sin(T * 2), head: 0.1 });
    if (T < WP(1, 'riesige') - 0.2) fr(RP, 2.2, 0.6, 0.35, 0.45, 40, T); else { const c = sickleW(); cam(c.clone().add(V(0.42, 0.1, 0.42)), c.clone().add(V(0, 0.04, 0)), 40, T, 0.001); ring(c, clamp((T - tS) / 0.3), '#f3c63f', 110); label3('SICHELKRALLE', c, clamp((T - tS) / 0.3), 0, -330); }
    chip('🗡️ GEHEIMWAFFE', 540, 470, clamp((T - WP(1, 'geheimwaffe')) / 0.3), '#f3c63f'); },
  // 2: Beim Laufen würde die Kralle stumpf
  (T) => { const u = T - S[2].start; poseRap(RAP, { pos: V(-0.4 + u * 0.35, 0, 0), yaw: Math.PI / 2, walk: T * 7, amp: 1, sickle: 1, T, feathers: 0 }); const c = sickleW();
    fr(V(-0.1 + u * 0.35, 0, 0), 2.7, 0.35, 0.55, 0.45, 40, T); if (T > WP(2, 'boden')) { emo('💥', c.clone().add(V(0.05, -0.02, 0)), clamp(Math.sin(T * 7) * 2), 70); } label3('STUMPF!', c, clamp((T - WP(2, 'stumpf')) / 0.3), 60, -300);
    chip('⚠️ KRALLE WIRD STUMPF', 540, 470, clamp((T - WP(2, 'laufen')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(2, 'werden')) / 0.25)); },
  // 3: Kralle beim Gehen hochklappen
  (T) => { const u = T - S[3].start; const k = ease(clamp((T - WP(3, 'klappst')) / 0.6)); poseRap(RAP, { pos: V(u * 0.35, 0, 0), yaw: Math.PI / 2, walk: T * 7, amp: 1, sickle: lerp(1, 0, k), T, feathers: 0 }); const c = sickleW();
    fr(V(0.3 + u * 0.35, 0, 0), 2.6, 0.45, 0.5, 0.42, 40, T); emo('⬆️', c.clone().add(V(0, 0.12, 0)), clamp((T - WP(3, 'oben')) / 0.3) * clamp((WP(3, 'damit') + 1 - T) / 0.3), 70);
    chip('⬆️ HOCHGEKLAPPT', 540, 470, clamp((T - WP(3, 'klappst')) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(3, 'berührt')) / 0.25)); },
  // 4: Wüste in der Mongolei – nachts eiskalt
  (T) => { const tN = WP(4, 'nachts'); const n = ease(clamp((T - tN + 0.3) / 0.8)); mood(n > 0.5 ? 'night' : 'day'); poseRap(RAP, { pos: RP, yaw: 1.3, T, feathers: 0, head: n * 0.25 }); RAP.root.position.x += n > 0.5 ? Math.sin(T * 40) * 0.004 : 0;
    const u = T - S[4].start; cam(V(Math.sin(0.3 + u * 0.05) * 4.5, 1.2, Math.cos(0.3 + u * 0.05) * 4.5), V(0, 0.7, 0), 42, T, 0.004);
    chip(T < tN ? '🏜️ WÜSTE IN DER MONGOLEI' : '🥶 NACHTS EISKALT', 540, 470, clamp((T - WP(4, 'wüste')) / 0.3), T < tN ? '#f3c63f' : '#7fc4ff'); if (T > tN) emo('🥶', headW(RAP).add(V(0, 0.25, 0)), clamp((T - WP(4, 'eiskalt')) / 0.3), 90); },
  // 5: Federn wachsen – obwohl du nicht fliegen kannst
  (T) => { const tF = WP(5, 'federn'); const f = ease(clamp((T - tF + 0.2) / 1.2)); mood(T < WP(5, 'obwohl') ? 'night' : 'dawn'); const fl = T > WP(5, 'fliegen') - 0.3 ? 1 : 0; poseRap(RAP, { pos: V(0, fl * Math.abs(Math.sin(T * 7)) * 0.08, 0), yaw: 1.25, T, feathers: f, flap: fl, head: -0.1 });
    fr(RP, 2.4, 0.4, 0.5, 0.42, 40, T); chip(T < WP(5, 'obwohl') ? '🪶 WARME FEDERN' : '🚫 KANN NICHT FLIEGEN', 540, 470, clamp((T - tF) / 0.3), '#f3c63f'); icon(T < WP(5, 'obwohl'), 540, 1340, clamp((T - (T < WP(5, 'obwohl') ? WP(5, 'halten') : WP(5, 'kannst'))) / 0.25)); },
  // 6: Protoceratops – schwerer als du, kräftiger Schnabel
  (T) => { const u = T - S[6].start; const px = lerp(2.4, 1.0, ease(clamp(u / 2))); poseDino(PROTO, { pos: V(px, 0, -0.2), yaw: -Math.PI / 2, walk: T * 4, amp: u < 2 ? 1 : 0, jaw: T > WP(6, 'schnabel') ? 0.25 + 0.15 * Math.sin(T * 6) : 0, T }); poseRap(RAP, { pos: V(-0.5, 0, 0.1), yaw: Math.PI / 2, T, head: -0.05 });
    fr(V(0.3, 0, 0), 5.5, 0.15, 1.0, 0.45, 40, T); label3('PROTOCERATOPS', headW(PROTO), clamp((T - WP(6, 'protoceratops')) / 0.3), 60, -260); label3('SCHNABEL', beakW(), clamp((T - WP(6, 'schnabel')) / 0.3), -60, 260);
    chip(T < WP(6, 'kräftigen') ? '⚖️ SCHWERER ALS DU' : '🦜 KRÄFTIGER SCHNABEL', 540, 470, clamp((T - WP(6, 'schwerer')) / 0.3), '#e8483b'); },
  // 7: Draufspringen, festhalten, zu Boden drücken
  (T) => { const tS = WP(7, 'springst'), tD = WP(7, 'drückst'); const j = ease(clamp((T - tS) / 0.6)); const a = V(-0.5, 0, 0.1), b = V(1.1, 0.5, -0.2); const p = a.clone().lerp(b, j); p.y += Math.sin(j * Math.PI) * 0.5;
    const down = ease(clamp((T - tD) / 0.6)); poseDino(PROTO, { pos: V(1.0, -down * 0.12, -0.2), yaw: -Math.PI / 2, roll: down * 0.35, jaw: 0.2, head: down * 0.3, T }); poseRap(RAP, { pos: p.add(V(0, -down * 0.12, 0)), yaw: lerp(Math.PI / 2, -Math.PI / 2 + 0.2, j), T, rear: -0.2 * j, sickle: j, flap: j > 0.2 ? 0.6 : 0, walk: T * 9, amp: 1 - j });
    fr(V(0.6, 0, 0), 4.8, 0.25, 1.3, 0.72, 40, T); if (T > WP(7, 'krallen')) ring(sickleW(), clamp((T - WP(7, 'krallen')) / 0.3), '#f3c63f', 60);
    chip(T < WP(7, 'hältst') ? '🦘 DRAUFSPRINGEN' : T < tD ? '🗡️ KRALLEN REIN' : '💪 ZU BODEN DRÜCKEN', 540, 470, clamp((T - tS) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(7, 'boden')) / 0.25)); },
  // 8: Protoceratops wehrt sich – beißt in den Arm
  (T) => { const tB = WP(8, 'beißt'); const b = ease(clamp((T - tB + 0.3) / 0.4)); poseDino(PROTO, { pos: V(1.0, -0.12, -0.2), yaw: -Math.PI / 2, roll: 0.35 - b * 0.2, jaw: b < 1 ? 0.45 * b : 0.15, head: -0.6 * b, headY: 1.1 * b, T, rear: 0.15 * b });
    poseRap(RAP, { pos: V(1.1, 0.4, -0.2), yaw: -Math.PI / 2 + 0.2, T, rear: -0.2, sickle: 1, flap: 0.6 * (1 - b) + 0.2 * Math.sin(T * 20) * b, head: 0.3 * b, jaw: 0.4 * b });
    fr(V(0.8, 0, -0.1), 3.8, 0.45, 1.2, 0.72, 40, T); burst(beakW().add(V(0, 0.1, 0)), clamp((T - tB) / 0.7), 'HAPS!');
    chip(T < tB ? '😠 ER WEHRT SICH' : '😬 BISS IN DEN ARM', 540, 470, clamp((T - WP(8, 'wehrt')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(8, 'arm')) / 0.25)); },
  // 9: Sanddüne bricht zusammen
  (T) => { const tB = WP(9, 'bricht'); const k = ease(clamp((T - tB) / 1.6)); poseDino(PROTO, { pos: V(1.0, -0.12, -0.2), yaw: -Math.PI / 2, roll: 0.15, jaw: 0.15, head: -0.6, headY: 1.1, T, rear: 0.15 }); poseRap(RAP, { pos: V(1.1, 0.4, -0.2), yaw: -Math.PI / 2 + 0.2, T, rear: -0.2, sickle: 1, flap: 0.2, head: 0.3 });
    G.dune.visible = true; G.dune.position.set(lerp(-1, 0.6, k), lerp(3.2, 0.2, k), lerp(-6, -0.3, k)); G.dune.scale.set(lerp(6, 4, k), lerp(3, 1.4, k), lerp(4, 3, k)); G.ash.visible = k > 0; G.ash.material.color.set(0xe0c090); G.ash.material.size = 0.05; ashAt(T * 3, V(0.5, 0, 0));
    cam(V(1.5, 1.9, 6.0), V(0.6, 1.0, -0.3), 44, T, 0.04 * k * (1 - k) * 4); chip('🏜️ DÜNE BRICHT EIN', 540, 470, clamp((T - tB) / 0.3), '#e8483b'); if (k > 0.7) flash(clamp((k - 0.7) / 0.3), '220,190,140'); },
  // 10: Nach 75 Mio. Jahren – ineinander verkeilt (Fossil)
  (T) => { const tM = WP(10, 'mitten'); fossil(RAP, true); fossil(PROTO, true); poseDino(PROTO, { pos: V(0.6, -0.25, 0), yaw: -Math.PI / 2 - 0.3, roll: 0.15, jaw: 0.15, head: -0.4, headY: 0.7, T: 0 }); poseRap(RAP, { pos: V(-0.2, 0.08, 0.55), yaw: -Math.PI / 2 + 0.4, roll: -1.2, T: 0, sickle: 1, head: 0.4, jaw: 0.3, flap: 0.3 });
    const u = T - S[10].start; cam(V(0.1 + Math.sin(u * 0.08) * 0.6, 4.0, 3.9), V(0.1, 0.0, -0.1), 40, T, 0.002); chip(T < tM ? '🦴 NACH 75 MIO. JAHREN' : '⚔️ MITTEN IM KAMPF', 540, 470, clamp((T - WP(10, 'findet')) / 0.3), '#f3c63f');
    label3('VELOCIRAPTOR', headW(RAP), clamp((T - WP(10, 'ineinander')) / 0.3), -150, -260); label3('PROTOCERATOPS', headW(PROTO), clamp((T - WP(10, 'ineinander') - 0.2) / 0.3), 140, 300); icon(true, 540, 1340, clamp((T - WP(10, 'kampf')) / 0.25)); },
  // 11: Glückwunsch – Velociraptor
  (T) => { const u = T - S[11].start; poseRap(RAP, { pos: RP, yaw: 1.3, T, head: -0.1, jaw: 0.15 + 0.1 * Math.sin(T * 2), flap: 0.15 }); const a = 0.1 + u * 0.15; cam(V(Math.sin(a) * 2.8, 0.8, Math.cos(a) * 2.8), V(0, 0.5, 0), 40, T, 0.002);
    cta.style.display = T > WP(11, 'gebaut') ? 'block' : 'none'; chip('🦖 VELOCIRAPTOR', 540, 470, clamp((T - WP(11, 'velociraptor')) / 0.3), '#2fbf5b'); },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); }; });
