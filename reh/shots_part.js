// ---------- Helfer ----------
const flash = (k, col = '255,40,30') => { if (k > 0) svg.push(`<rect x="0" y="0" width="1080" height="1920" fill="rgba(${col},${(0.35 * k).toFixed(3)})"/>`); };
function chip(text, x, y, k, col = '#f3c63f') { if (k <= 0) return; ui.push(`<div class="pill" style="left:${x}px;top:${y}px;border-color:${col};transform:translate(-50%,-50%) scale(${back(k)})">${text}</div>`); }
function icon(ok, x, y, k) { if (k <= 0) return; const s = back(k);
  svg.push(`<g transform="translate(${x},${y}) scale(${s})"><circle r="62" fill="${ok ? '#2fbf5b' : '#fff'}" stroke="#000" stroke-width="9"/>` + (ok ? '<path d="M-30 2 L-8 24 L32 -22" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M-27 -27 L27 27 M27 -27 L-27 27" stroke="#e8323c" stroke-width="17" stroke-linecap="round"/>') + '</g>'); }
const icon3 = (ok, p, k, dy = 0) => { const [x, y] = proj(p); icon(ok, x, y + dy, k); };
function ring(p, k, col = '#e8323c', r0 = 70) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<circle cx="${x}" cy="${y}" r="${(r0 * back(k)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="9"/>`); }
function burst(p, k, text) { if (k <= 0 || k >= 1) return; const [x, y] = proj(p); const s = back(clamp(k * 3)); const a = 1 - clamp((k - 0.6) / 0.4);
  svg.push(`<g transform="translate(${x},${y - 40}) scale(${s * 1.3})" opacity="${a.toFixed(2)}"><path d="M0 -80 L22 -28 L78 -40 L38 2 L70 50 L14 32 L0 84 L-14 32 L-70 50 L-38 2 L-78 -40 L-22 -28 Z" fill="#ffe14a" stroke="#000" stroke-width="7"/><text y="14" text-anchor="middle" font-family="M" font-weight="900" font-size="28" fill="#111">${text}</text></g>`); }
function emo(e, p, k, size = 90) { if (k <= 0) return; const [x, y] = proj(p); svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="Noto Color Emoji" transform="translate(${x},${y}) scale(${back(k)}) translate(${-x},${-y})">${e}</text>`); }
function measure(a, b, k, text, dy = -30) { if (k <= 0) return; const [x0, y0] = proj(a), [x1, y1] = proj(b); const xe = lerp(x0, x1, ease(k)), ye = lerp(y0, y1, ease(k));
  svg.push(`<line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#000" stroke-width="14" stroke-linecap="round"/><line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#ffe14a" stroke-width="7" stroke-linecap="round"/>`);
  if (k > 0.6) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; svg.push(`<text x="${mx}" y="${my + dy}" text-anchor="middle" font-family="M" font-weight="900" font-size="${(54 * back((k - 0.6) / 0.4)).toFixed(1)}" fill="#ffe14a" stroke="#000" stroke-width="10" paint-order="stroke">${text}</text>`); } }
const WP = (i, pre, n) => WT(i, pre, n);
const kk = (T, i, w, d = 0.3, n) => clamp((T - WP(i, w, n)) / d);
const cm = (pos, look, fov, T) => cam(pos, look, fov, T, 0.004);
const around = (c, d, a, h, ly, T, fov = 40) => cm(c.clone().add(V(Math.sin(a) * d, h, Math.cos(a) * d)), c.clone().add(V(0, ly, 0)), fov, T);
// Hüpfen: u = Sprungphase (1 = ein Sprung), liefert Strecke, Höhe, Beinstreckung
function measureV(a, b, k, text) { if (k <= 0) return; const [x0, y0] = proj(a), [x1, y1] = proj(b); const xe = lerp(x0, x1, ease(k)), ye = lerp(y0, y1, ease(k));
  svg.push(`<line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#000" stroke-width="14" stroke-linecap="round"/><line x1="${x0}" y1="${y0}" x2="${xe}" y2="${ye}" stroke="#ffe14a" stroke-width="7" stroke-linecap="round"/>`);
  for (const [x, y] of [[x0, y0], [xe, ye]]) svg.push(`<line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="#000" stroke-width="12" stroke-linecap="round"/><line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="#ffe14a" stroke-width="6" stroke-linecap="round"/>`);
  if (k > 0.6) svg.push(`<text x="${(x0 + x1) / 2 + 40}" y="${(y0 + y1) / 2 + 18}" text-anchor="start" font-family="M" font-weight="900" font-size="${(60 * back((k - 0.6) / 0.4)).toFixed(1)}" fill="#ffe14a" stroke="#000" stroke-width="10" paint-order="stroke">${text}</text>`); }
// Reh läuft von a nach b (k = 0..1), Beinphase passend zur Strecke
function walkTo(d, a, b, k, opts = {}, stride = 0.32, gait = 'walk') { const p = a.clone().lerp(b, clamp(k)); const dist = a.distanceTo(b) * clamp(k); const yaw = Math.atan2(b.x - a.x, b.z - a.z); poseDeer(d, Object.assign({ pos: p, yaw, walk: dist / stepDist(stride, gait), stride: k > 0 && k < 1 ? stride : 0, gait }, opts)); return p; }
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
// ---------- Reset ----------
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
function stage(i, T) { mood(i === 0 ? 'dawn' : i === 12 ? 'dusk' : 'day'); sunAt2(V(0, 0, 0), 9); ground.visible = sky.visible = true; world.visible = true; GRASS.visible = true; scene.background = null; scene.fog.near = 30; scene.fog.far = 260; hideDeer();
  budsSet(i === 0 ? 0 : 0.85); fenceSet(i === 0 ? 0 : i <= 3 ? 1.3 : 1.9); flowersSet(i <= 4 ? 1 : 0, i >= 5 ? 1 : 0); fruitSet(i >= 6 ? 1 : 0, i >= 7 ? 1 : 0); meadClear(null); G.mower.visible = i >= 10 && i <= 11; G.mower.position.set(7.0, 0, -3.4); G.mower.rotation.y = Math.PI / 2; }
const TR0 = FRUIT[0], TR1 = FRUIT[1], GATEP = V(0, 0, FZ0);
// Bock an einen Stamm stellen: Geweihansatz an die Rinde
function rubAt(d, trunk, side, T, rub, extra = {}) { const yaw = side > 0 ? -Math.PI / 2 : Math.PI / 2; const o = Object.assign({ pos: V(0, 0, 0), yaw, neck: 0.05, head: 1.05, headY: 0.32 * Math.sin(T * 7.5) * rub, headR: 0.25 * Math.sin(T * 7.5) * rub, crouch: 0.5, ear: -0.4, T }, extra);
  poseDeer(d, o); const h = deerHead(d, 0.03, 0.06); const tgt = trunk.clone().add(V(-side * -0.075 * -1, 0, 0)); const want = V(trunk.x - (side > 0 ? -0.07 : 0.07), h.y, trunk.z); o.pos = want.clone().sub(h).setY(0); poseDeer(d, o); }
const shots = [
  // 0: Morgens Rehe im Garten – Rosenknospen weg
  (T) => { badge.style.display = T < 2.6 ? 'block' : 'none'; const tF = WP(0, 'fressen'), tA = WP(0, 'ab'); budsSet(clamp((T - tF) / (tA + 0.5 - tF)) * 0.85); const chew = Math.sin(T * 9) * 0.05;
    const A = ROSE.clone().add(V(-0.5, 0, 0.82)); poseDeer(doe, { pos: A, yaw: Math.PI - 0.15, neck: -0.3 + chew, head: 1.4, ear: 0.2, T });
    const B0 = V(2.0, 0, 3.8), B1 = ROSE.clone().add(V(0.7, 0, 0.78)); const k2 = clamp((T - 0.2) / (tF - 0.4)); if (k2 < 1) walkTo(doe2, B0, B1, k2, { neck: -0.95, head: 1.15, T }); else poseDeer(doe2, { pos: B1, yaw: Math.PI + 0.45, neck: -0.28 - chew, head: 1.45, ear: 0.3, T });
    const u = ease(clamp((T - 0.5) / (tF - 0.3))); cm(V(lerp(1.0, -2.0, u), lerp(3.6, 1.4, u), lerp(-6.8, -1.9, u)), V(lerp(-2.2, -2.9, u), lerp(0.6, 0.62, u), lerp(2.2, 0.9, u)), 40, T);
    chip('🌲 HAUS AM WALDRAND', 540, 470, kk(T, 0, 'waldrand'), '#2fbf5b'); chip('🦌 REHE IM GARTEN', 540, 560, kk(T, 0, 'rehe'), '#e8483b'); chip('🌹 KNOSPEN WEG', 540, 650, kk(T, 0, 'rosenknospen'), '#e8483b'); icon(false, 540, 1340, kk(T, 0, 'ab', 0.25)); },
  // 1: Zaun um den ganzen Garten
  (T) => { const t0 = S[1].start, tG = WP(1, 'garten'); fenceSet(1.3, clamp((T - t0 - 0.1) / (tG - t0 + 0.2))); poseDeer(doe, { pos: V(0.6, 0, -6.8), yaw: 0.1, neck: -1.1, head: 1.0, ear: 0.6, T }); poseDeer(doe2, { pos: V(-1.2, 0, -7.4), yaw: 0.5, neck: -0.2, head: 1.3, T });
    cm(V(5.5, 6.8, -10.5), V(-0.8, 0.4, -1.2), 44, T); chip('🚧 ZAUN RUNDHERUM', 540, 470, kk(T, 1, 'zaun'), '#2fbf5b'); },
  // 2: Reh springt über 1,5 m
  (T) => { const tJ = WP(2, 'springt') + 0.05, dJ = 1.0, xJ = -6.0, z = -1.0; let x, y = 0, jp = 0, pitch = 0;
    if (T < tJ) x = xJ - 1.45 - (tJ - T) * 2.6; else if (T < tJ + dJ) { const u = (T - tJ) / dJ; x = xJ - 1.45 + u * 2.9; y = 1.2 * 4 * u * (1 - u); jp = u; pitch = lerp(-0.4, 0.4, u); } else x = xJ + 1.45 + (T - tJ - dJ) * 1.8;
    poseDeer(doe, { pos: V(x, y, z), yaw: Math.PI / 2, walk: x / stepDist(0.55, 'trot'), stride: jp > 0 ? 0 : 0.55, gait: 'trot', jump: jp, pitch, neck: -0.8, head: 1.0, ear: -0.4, T });
    cm(V(-2.8, 1.45, -3.9), V(-6.2, 0.95, -1.0), 40, T); measureV(V(-6.0, 0.02, -1.6), V(-6.0, 1.5, -1.6), kk(T, 2, 'eineinhalb', 0.5), '1,5 M');
    chip('🦌 SPRINGT 1,5 M HOCH', 540, 470, kk(T, 2, 'springt'), '#e8483b'); icon(false, 540, 1340, kk(T, 2, 'meter', 0.25)); },
  // 3: Zaun knapp 2 m hoch
  (T) => { const tB = WP(3, 'baust'), tH = WP(3, 'hoch'); const h = lerp(1.3, 1.9, ease(clamp((T - tB) / (tH - tB + 0.2)))); fenceSet(h); const t0 = S[3].start, tK = WP(3, 'knapp');
    const A = V(-9.6, 0, -1.0), B = V(-6.75, 0, -1.0); const k = clamp((T - t0) / 1.4); const look = clamp((T - tK) / 0.6);
    if (T < tH + 0.3) walkTo(doe, A, B, k, { neck: lerp(-0.9, -1.3, look), head: lerp(1.1, 0.55, look), ear: 0.7, T });
    else { const u = clamp((T - tH - 0.3) / 1.6); const yaw = lerp(Math.PI / 2, -Math.PI / 2 - 0.4, ease(clamp(u * 1.6))); const p = B.clone().add(V(-u * 1.4, 0, u * 0.5)); poseDeer(doe, { pos: p, yaw, walk: u * 3, stride: 0.3, neck: -0.9, head: 1.1, T }); }
    cm(V(-3.9, 1.7, 4.0), V(-6.5, 1.05, -1.0), 40, T); measureV(V(-5.85, 0.02, -0.55), V(-5.85, h, -0.55), kk(T, 3, 'zwei', 0.5), '≈ 2 M');
    chip('🚧 ZAUN: KNAPP 2 M', 540, 470, kk(T, 3, 'zaun'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 3, 'hoch', 0.25)); },
  // 4: Am Eingang Tulpen – Lieblingsfutter
  (T) => { const tF = WP(4, 'fressen'); flowersSet(1, 0, clamp((T - tF) / 2.2) * 0.55); const chew = Math.sin(T * 9) * 0.05; const D0 = V(2.6, 0, -8.6), D1 = V(1.75, 0, -6.45); const k = clamp((T - S[4].start) / (tF - S[4].start - 0.3));
    if (k < 1) walkTo(doe, D0, D1, k, { neck: -0.9, head: 1.1, T }); else poseDeer(doe, { pos: D1, yaw: 0.05, neck: 0.32 + chew, head: 1.05, crouch: 0.7, ear: 0.2, T });
    const u = ease(clamp((T - S[4].start) / 2.4)); cm(V(lerp(5.6, 4.4, u), lerp(2.0, 1.2, u), lerp(-8.6, -6.9, u)), V(lerp(1.0, 1.5, u), 0.42, -5.9), 40, T);
    chip('🚪 AM EINGANG', 540, 470, kk(T, 4, 'eingang'), '#f3c63f'); chip('🌷 TULPEN', 540, 560, kk(T, 4, 'tulpen'), '#f3c63f'); chip('😋 LIEBLINGSFUTTER', 540, 650, kk(T, 4, 'besonders'), '#e8483b'); },
  // 5: Narzissen – giftig, Rehe lassen sie stehen
  (T) => { const k = ease(clamp((T - WP(5, 'pflanzt')) / 0.9)); flowersSet(1 - k, k, 0.55); const tG = WP(5, 'giftig'), tL = WP(5, 'lassen'); const D1 = V(1.75, 0, -6.45);
    if (T < tL) { const sn = clamp((T - tG + 0.6) / 0.5); poseDeer(doe, { pos: D1, yaw: 0.05, neck: lerp(-0.9, 0.32, sn) - 0.5 * clamp((T - tG) / 0.4), head: lerp(1.1, 1.05, sn), crouch: 0.7 * sn, ear: sn > 0.5 ? -0.6 : 0.3, T }); }
    else { const u = clamp((T - tL) / 2.2); const yaw = lerp(0.05, Math.PI - 0.3, ease(clamp(u * 2))); poseDeer(doe, { pos: D1.clone().add(V(u * 0.6, 0, -u * 1.4)), yaw, walk: u * 4, stride: 0.3, neck: -0.95, head: 1.1, T }); }
    cm(V(5.2, 1.15, -7.2), V(1.5, 0.45, -5.95), 40, T);
    chip('🌼 NARZISSEN', 540, 470, kk(T, 5, 'narzissen'), '#2fbf5b'); chip('☠️ GIFTIG FÜR REHE', 540, 560, kk(T, 5, 'giftig'), '#e8483b'); icon(true, 540, 1340, kk(T, 5, 'stehen', 0.25)); },
  // 6: Rehbock fegt am jungen Obstbaum – Rinde ab
  (T) => { const tR = WP(6, 'reibt'), tS = WP(6, 'schält'); fruitSet(clamp((T - tR - 0.3) / (tS + 1.0 - tR)), 0); const t0 = S[6].start;
    const rub = clamp((T - tR) / 0.4); if (T < tR) { const k = clamp((T - t0) / (tR - t0)); const B0 = V(-10.2, 0, -3.4), B1 = V(-8.35, 0, -2.6); walkTo(buck, B0, B1, k, { neck: -0.8, head: 1.1, T }); }
    else rubAt(buck, TR0, -1, T, rub);
    cm(V(-9.1, 1.0, -0.6), V(-7.7, 0.55, -2.55), 40, T); label3('GEWEIH', deerHead(buck, 0.03, 0.18), kk(T, 6, 'geweih'), -200, -120);
    chip('🌱 FRÜHJAHR', 540, 470, kk(T, 6, 'frühjahr'), '#2fbf5b'); chip('🦌 REHBOCK FEGT', 540, 560, kk(T, 6, 'rehbock'), '#e8483b'); chip('🪵 RINDE AB', 540, 650, kk(T, 6, 'schält'), '#e8483b'); icon(false, 540, 1340, kk(T, 6, 'rinde', 0.25)); },
  // 7: Schutzmanschette aus Kunststoff
  (T) => { fruitSet(1, clamp((T - WP(7, 'bekommt')) / 1.6)); const tK = WP(7, 'kunststoff'); const k = clamp((T - S[7].start) / (tK - S[7].start)); const B0 = V(-9.6, 0, -1.2), B1 = V(-8.35, 0, 0.2);
    if (k < 1) walkTo(buck, B0, B1, k, { neck: -0.8, head: 1.1, T }); else rubAt(buck, TR1, -1, T, clamp((T - tK) / 0.3));
    cm(V(-10.2, 1.5, 4.3), V(-7.4, 0.6, -0.2), 40, T); chip('🛡️ SCHUTZMANSCHETTE', 540, 470, kk(T, 7, 'schutzmanschette'), '#2fbf5b'); chip('♻️ AUS KUNSTSTOFF', 540, 560, kk(T, 7, 'kunststoff'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 7, 'kunststoff', 0.25, 0) * clamp((T - tK - 0.6) / 0.3)); },
  // 8: Mai – Kitz ganz allein in der Wiese
  (T) => { poseDeer(fawn, { pos: FAWN, yaw: -1.75, s: 0.55, lie: 1, neck: -0.8, head: 1.05, ear: 0.4 + 0.2 * Math.sin(T * 1.3), blink: (T % 3.1) < 0.12 ? 1 : 0, T });
    const u = ease(clamp((T - S[8].start) / 2.8)); const cp = V(lerp(6.8, 11.0, u), lerp(3.4, 0.55, u), lerp(6.0, 1.75, u)); const lk = V(lerp(10.4, FAWN.x, u), lerp(0.3, 0.17, u), lerp(-0.2, FAWN.z, u)); meadClear(u > 0.3 ? cp : null, FAWN, 0.45 * ease(clamp((u - 0.3) / 0.4))); cm(cp, lk, 40, T);
    chip('📅 IM MAI', 540, 470, kk(T, 8, 'mai'), '#f3c63f'); chip('🦌 KITZ GANZ ALLEIN', 540, 560, kk(T, 8, 'allein'), '#f3c63f'); label3('WINZIG', FAWN.clone().add(V(0, 0.3, 0)), kk(T, 8, 'winziges'), 240, -90); },
  // 9: Liegen lassen, nicht anfassen – Mutter kommt zum Säugen
  (T) => { const tM = WP(9, 'mutter'), tS = WP(9, 'säugen'); const D = FAWN.clone().add(V(0.1, 0, -0.05)); const D0 = V(13.5, 0, -3.5);
    const km = clamp((T - tM + 0.6) / 1.5); if (km > 0) walkTo(doe, D0, D, km, { neck: km >= 1 ? -0.7 : -0.9, head: km >= 1 ? 1.25 : 1.1, ear: 0.3, T });
    const st = ease(clamp((T - tS + 0.5) / 0.8)); if (st <= 0) poseDeer(fawn, { pos: FAWN, yaw: -1.75, s: 0.55, lie: 1, neck: -0.35, head: 0.75, ear: 0.3, T });
    else { const dy = yawTo(D0, D); const fy = dy + Math.PI; const side = V(Math.cos(dy), 0, -Math.sin(dy)); const udder = D.clone().add(V(Math.sin(dy) * -0.28, 0, Math.cos(dy) * -0.28)); const fp = udder.clone().add(side.clone().multiplyScalar(0.19)).add(V(Math.sin(fy) * -0.3 * st, 0, Math.cos(fy) * -0.3 * st));
      poseDeer(fawn, { pos: FAWN.clone().lerp(fp, st), yaw: lerp(-1.75, fy + 0.25, st), s: 0.55, lie: 1 - st, neck: lerp(-0.35, -1.25, st), head: lerp(0.75, 0.15, st), ear: 0.2, tail: 0.4 * Math.max(0, Math.sin(T * 9)), T }); }
    const cp = V(FAWN.x + 0.3, 0.8, FAWN.z + 2.5); meadClear(cp, FAWN, 0.6); cm(cp, FAWN.clone().add(V(0.1, 0.32, 0)), 40, T);
    const [hx, hy] = proj(FAWN.clone().add(V(0.15, 0.2, 0))); const hk = clamp((T - WP(9, 'fasst')) / 0.3) * (1 - clamp((T - WP(9, 'denn')) / 0.3)); if (hk > 0) { svg.push(`<text x="${hx + 120 * (1 - ease(hk))}" y="${hy}" font-size="130" font-family="Noto Color Emoji" text-anchor="middle">🖐️</text>`); icon(false, hx, hy - 30, hk); }
    chip('✋ LIEGEN LASSEN', 540, 470, kk(T, 9, 'liegen'), '#2fbf5b'); chip('🚫 NICHT ANFASSEN', 540, 560, kk(T, 9, 'fasst'), '#e8483b'); chip('🦌 MUTTER KOMMT ZURÜCK', 540, 650, kk(T, 9, 'mutter'), '#2fbf5b'); chip('🍼 ZUM SÄUGEN', 540, 740, kk(T, 9, 'säugen'), '#2fbf5b'); },
  // 10: Wiese soll gemäht werden
  (T) => { poseDeer(fawn, { pos: FAWN, yaw: -1.75, s: 0.55, lie: 1, neck: -0.35, head: 0.75, ear: 0.3, T }); G.mower.position.set(8.2, 0, -2.0); cm(V(8.4, 4.0, 4.2), V(9.6, 0.2, -0.3), 40, T);
    ring(FAWN.clone().add(V(0, 0.15, 0)), kk(T, 10, 'wiese'), '#e8323c', 60); label3('KITZ', FAWN.clone().add(V(0, 0.25, 0)), kk(T, 10, 'wiese'), 160, -200); emo('⚠️', FAWN.clone().add(V(0, 0.9, 0)), kk(T, 10, 'gemäht'), 110);
    chip('📅 IN EIN PAAR TAGEN', 540, 470, kk(T, 10, 'paar'), '#f3c63f'); chip('🚜 WIRD GEMÄHT', 540, 560, kk(T, 10, 'gemäht'), '#e8483b'); },
  // 11: Vorher gründlich absuchen – Kitz duckt sich nur
  (T) => { const t0 = S[11].start, tD = WP(11, 'denn'); const u = clamp((T - t0 - 0.1) / (tD - t0 - 0.2));
    if (T < tD) { pathSet(u); const p = laneAt(u); G.drone.visible = true; G.drone.position.set(p.x, 2.3 + 0.04 * Math.sin(T * 3), p.z); G.drone.rotation.y = 0.2 * Math.sin(T); G.rotors.forEach((r, i) => r.rotation.y = T * 40 + i); G.cone.visible = true; G.cone.position.set(p.x, 1.15, p.z);
      poseDeer(fawn, { pos: FAWN, yaw: -1.75, s: 0.55, lie: 1, neck: -0.35, head: 0.75, ear: 0.3, T }); cm(V(9.2, 6.8, 10.2), V(11.0, 0.2, 0.4), 42, T);
      const found = Math.hypot(p.x - FAWN.x, p.z - FAWN.z) < 1.2 || u > 0.62; G.found = G.found || 0; const fk = clamp((u - 0.38) / 0.06); ring(FAWN.clone().add(V(0, 0.15, 0)), fk, '#ff8a2a', 55); label3('WÄRMEBILD: KITZ', FAWN.clone().add(V(0, 0.2, 0)), fk, 0, -230);
      chip('🔍 VORHER ABSUCHEN', 540, 470, kk(T, 11, 'suchst'), '#2fbf5b'); chip('🛸 DROHNE MIT WÄRMEBILD', 540, 560, kk(T, 11, 'gründlich'), '#2fbf5b'); }
    else { const k = clamp((T - tD) / 3.0); G.mower.position.set(lerp(6.4, 8.3, ease(k)), 0, FAWN.z - 0.35); const duck = clamp((T - WP(11, 'duckt') + 0.2) / 0.4);
      poseDeer(fawn, { pos: FAWN, yaw: -1.75, s: 0.55, lie: 1, neck: lerp(-0.35, 0.35, duck), head: lerp(0.75, 0.15, duck), ear: lerp(0.3, -1.2, duck), blink: duck * 0.5, T });
      const cp = V(FAWN.x + 0.5, 0.62, FAWN.z + 1.9); meadClear(cp, FAWN, 0.55); cm(cp, FAWN.clone().add(V(-0.3, 0.25, -0.1)), 42, T);
      chip('❌ RENNT NICHT WEG', 540, 470, kk(T, 11, 'rennt'), '#e8483b'); chip('🙈 DUCKT SICH NUR', 540, 560, kk(T, 11, 'duckt'), '#f3c63f'); } },
  // 12: Glückwunsch – rehsicherer Garten
  (T) => { const t0 = S[12].start; const u = clamp((T - t0) / 3.5); poseDeer(doe, { pos: V(-0.9 + u * 0.4, 0, -6.6), yaw: 0.6, walk: u * 1.2, stride: 0.25, neck: -0.95, head: 1.1, T }); poseDeer(fawn, { pos: V(-0.45 + u * 0.4, 0, -6.2), yaw: 0.5, s: 0.55, walk: u * 2, stride: 0.25, neck: -1.0, head: 1.1, T });
    poseDeer(buck, { pos: V(1.2, 0, -7.3), yaw: -0.3, neck: -1.05, head: 1.0, ear: 0.4, T }); cm(V(lerp(1.4, 0.4, u), lerp(2.3, 2.0, u), lerp(-12.4, -11.8, u)), V(0.1, 0.7, -5.9), 40, T);
    chip('🚧 2-M-ZAUN', 540, 470, kk(T, 12, 'glückwunsch'), '#2fbf5b'); chip('🌼 NARZISSEN', 540, 560, kk(T, 12, 'glückwunsch', 0.3, 0) * clamp((T - WP(12, 'glückwunsch') - 0.25) / 0.3), '#2fbf5b'); chip('🛡️ MANSCHETTEN', 540, 650, clamp((T - WP(12, 'glückwunsch') - 0.5) / 0.3), '#2fbf5b'); chip('🦌 KITZ GERETTET', 540, 740, clamp((T - WP(12, 'glückwunsch') - 0.75) / 0.3), '#2fbf5b');
    if (T > WP(12, 'gebaut') + 0.6) cta.style.display = 'block'; },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); }; });
