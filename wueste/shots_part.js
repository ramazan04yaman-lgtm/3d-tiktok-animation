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
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function windLines(p, k, T) { if (k <= 0) return; const [x, y] = proj(p); for (let i = 0; i < 6; i++) { const yy = y - 260 + i * 95, ph = ((T * 1.6 + i * 0.37) % 1); const x0 = x - 520 + ph * 300; svg.push(`<path d="M${x0} ${yy} q 120 -30 240 0 t 240 0" fill="none" stroke="rgba(255,255,255,${(0.8 * k * Math.sin(ph * Math.PI)).toFixed(2)})" stroke-width="9" stroke-linecap="round"/>`); } }
function bar(label, v, k, col) { if (k <= 0) return; const s = back(k); svg.push(`<g transform="translate(540,1330) scale(${s}) translate(-540,-1330)"><text x="540" y="1300" text-anchor="middle" font-family="M" font-weight="900" font-size="46" fill="#fff" stroke="#000" stroke-width="9" paint-order="stroke">${label}</text><rect x="250" y="1320" width="580" height="60" rx="18" fill="#111c" stroke="#000" stroke-width="7"/><rect x="258" y="1328" width="${(564 * clamp(v)).toFixed(0)}" height="44" rx="12" fill="${col}"/></g>`); }
function counter(txt, k) { if (k <= 0) return; svg.push(`<text x="540" y="1330" text-anchor="middle" font-family="M" font-weight="900" font-size="78" fill="#ffe14a" stroke="#000" stroke-width="13" paint-order="stroke">${txt}</text>`); }
let FILT = 'none', BOK = 1;
const ele = makeE(1), herdE = [makeE(0.9), makeE(0.82), makeE(0.55), makeE(0.92)];
const zebras = [makeZebra(), makeZebra()], oryxes = [makeOryx(), makeOryx()], birds = [0, 1, 2, 3, 4].map(makeSmallBird);
const DES = { wr: 1, mud: 1, earS: 1.3, foot: 1, forest: 0 }, FOR = { wr: 0, mud: 0, earS: 0.6, foot: 0, forest: 1 };
function hideAll() { [ele, ...herdE].forEach(e => poseEle(e, { vis: false })); [...zebras, ...oryxes].forEach(o => poseDeer(o, { vis: false })); birds.forEach(b => b.root.visible = false); setHole(0, 0); whWater.visible = false; }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { mood(md); ground.visible = false; sky.visible = true; world.visible = true; GRASS.visible = false; scene.background = null; scene.fog.near = 150; scene.fog.far = 1300; hideAll(); }
const E_ = (o, opt) => poseE(o, Object.assign({}, DES, opt));
const ew = (a, b) => a.distanceTo(b) / 3.0;
function walkE(o, a, b, k, opt = {}) { const p = a.clone().lerp(b, clamp(k)); E_(o, Object.assign({ pos: p, yaw: yawTo(a, b), walk: ew(a, p) / (o.s0 * (opt.s || 1)), stride: k > 0 && k < 1 ? 0.8 : 0, trunk: 0.3, trunkSw: 1, ear: 0.15 }, opt)); return p; }
const skinPts = (() => { const r = rng(61); return [...Array(26)].map(() => V(1.02, 1.7 + r() * 1.0, -1.1 + r() * 2.2)); })();
function drops(o, k, T) { if (k <= 0) return; o.root.updateMatrixWorld(true); skinPts.forEach((lp, i) => { const kk2 = clamp(k * 3 - i / skinPts.length * 2); if (kk2 <= 0) return; const p = o.root.localToWorld(lp.clone()); const [x, y] = proj(p); const s = back(kk2) * (12 + (i % 3) * 4);
  svg.push(`<path d="M${x} ${y - s * 1.6} Q ${x + s} ${y} ${x} ${y + s} Q ${x - s} ${y} ${x} ${y - s * 1.6} Z" fill="#6ec8ff" stroke="#0a3a6a" stroke-width="3" opacity="0.95"/>`); }); }
function pathLine(a, b, k, col = '#ffe14a') { if (k <= 0) return; const n = 24; let d = ''; for (let i = 0; i <= n * k; i++) { const p = a.clone().lerp(b, i / n); const [x, y] = proj(p); d += (i ? 'L' : 'M') + x.toFixed(0) + ' ' + y.toFixed(0); } svg.push(`<path d="${d}" fill="none" stroke="#000" stroke-width="13" stroke-dasharray="2 26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-dasharray="2 26" stroke-linecap="round"/>`); }
function sunGlare(k) { if (k <= 0) return; svg.push(`<defs><radialGradient id="sg"><stop offset="0" stop-color="#fffbe8" stop-opacity="1"/><stop offset="0.25" stop-color="#fff2b0" stop-opacity="0.8"/><stop offset="1" stop-color="#ffcc60" stop-opacity="0"/></radialGradient></defs><circle cx="820" cy="260" r="${(300 * k).toFixed(0)}" fill="url(#sg)"/>`); }
const shots = [
  // 0: Waldelefant im Regenwald → plötzlich Namib → kippt um
  (T) => { const tP = WP(0, 'plötzlich'), tU = WP(0, 'umkippen'); const jung = T < tP; stage(0, T, jung ? 'jungle' : 'hot'); badge.style.display = T < 2.6 ? 'block' : 'none';
    if (jung) { const a = JUNG.clone().add(V(-3, 0, 0)), b = JUNG.clone().add(V(1.5, 0, 0)); sunAt2(JUNG, 14); scene.fog.near = 20; scene.fog.far = 140; walkE(ele, a, b, (T - S[0].start) / (tP - S[0].start + 1), FOR); cm(JUNG.clone().add(V(-1, 2.4, 11)), JUNG.clone().add(V(0, 1.9, 0)), 46, T); }
    else { sunAt2(V(0, 0, 0), 14); const r = ease(clamp((T - tU) / 0.8)); const wob = 0.06 * Math.sin(T * 9) * clamp((T - tU + 1.2) / 1.2) * (1 - r);
      E_(ele, Object.assign({}, FOR, { pos: V(0, 1.05 * Math.sin(r * 1.45), 0), yaw: 0.5, roll: wob + r * 1.45, trunk: lerp(0.2, 0.9, r), head: 0.15 + 0.2 * clamp((T - WP(0, 'schatten')) / 2), ear: 0.1, heat: 0.7 * clamp((T - WP(0, 'schatten')) / 3) }));
      const k = ease(clamp((T - tP) / 1.2)); cm(V(lerp(18, 8, k), lerp(9, 3.2, k), lerp(30, 14, k)), V(0, 1.9, 0), 44, T); shimmer(clamp((T - WP(0, 'schatten')) / 1), T); sunGlare(clamp((T - tP) / 0.5) * 0.8); dust(V(-1.5, 0, 0), clamp((T - tU - 0.5) / 1.6), 3.5, 7, 26, 2.5); }
    flash(clamp(1 - Math.abs(T - tP) / 0.25), '255,255,255'); if (jung) chip('🌴 REGENWALD-ELEFANT', 540, 470, kk(T, 0, 'regenwald'), '#2fbf5b');
    if (!jung) { chip('🏜️ NAMIB-WÜSTE', 540, 470, kk(T, 0, 'namibwüste'), '#f3c63f'); chip('⛱️ KEIN SCHATTEN', 540, 560, kk(T, 0, 'schatten'), '#e8483b'); chip('💧 KEIN WASSER', 540, 650, kk(T, 0, 'wasser'), '#e8483b'); icon(false, 540, 1340, kk(T, 0, 'umkippen')); } },
  // 1: Haut voller Falten – speichert Wasser wie ein Schwamm
  (T) => { stage(1, T, 'hot'); sunAt2(V(0, 0, 0), 10); const tF = WP(1, 'falten'), tZ = WP(1, 'zehnmal'); const wr = ease(clamp((T - tF + 0.3) / 1.2));
    E_(ele, { pos: V(0, 0, 0), yaw: Math.PI / 2, wr, mud: 0, earS: 0.6, foot: 0, forest: 1 - wr, trunk: 0.3, trunkSw: 1, ear: 0.1 });
    const z = ease(clamp((T - tZ + 0.4) / 1.4)); cm(V(lerp(0.6, 1, z), lerp(2.3, 2.6, z), lerp(11, 15, z)), V(lerp(0.2, 0.6, z), lerp(2.2, 1.9, z), 0), 40, T, 0.02);
    drops(ele, clamp((T - WP(1, 'speichert')) / 1.6), T); chip('🐘 TIEFE FALTEN', 540, 470, kk(T, 1, 'falten'), '#2fbf5b'); chip('🧽 WIE EIN SCHWAMM', 540, 560, kk(T, 1, 'schwamm'), '#2fbf5b'); chip('💧 10× MEHR WASSER', 540, 650, kk(T, 1, 'zehnmal'), '#2fbf5b'); },
  // 2: Sonne brennt auf den Rücken
  (T) => { stage(2, T, 'hot'); sunAt2(V(0, 0, 0), 10); E_(ele, { pos: V(0, 0, 0), yaw: 0.4, mud: 0, earS: 0.6, foot: 0, heat: 0, trunk: 0.4, head: 0.1, ear: 0.1 });
    const k = ease(clamp((T - S[2].start) / 2.2)); cm(V(lerp(-4, -3, k), lerp(8, 7, k), lerp(6, 5, k)), V(0, 2.8, 0), 44, T, 0.02); sunGlare(1); shimmer(1, T); chip('☀️ BRENNENDE SONNE', 540, 470, kk(T, 2, 'sonne'), '#e8483b'); },
  // 3: Sand & Schlamm mit dem Rüssel über den Körper
  (T) => { stage(3, T, 'hot'); sunAt2(V(0, 0, 0), 10); const tS = WP(3, 'sand'), tC = WP(3, 'sonnencreme'); const m = ease(clamp((T - tS) / (tC - tS + 0.5))); const thr = T > tS - 0.6 && T < tC + 1.5; const sw = 0.5 + 0.5 * Math.sin(T * 3.2);
    E_(ele, { pos: V(0, 0, 0), yaw: Math.PI / 2 - 0.25, mud: m, earS: 0.6, foot: 0, trunk: thr ? lerp(0.3, 3.2, sw) : 0.4, trunkUp: thr ? lerp(0, -1.3, sw) : 0, head: thr ? -0.2 * sw : 0.05, ear: 0.15 });
    const tip = eleTrunkTip(ele), bk = eleBack(ele); if (thr) { throwSand(tip, bk.clone().add(V(0.3, 0.1, -1.2)), clamp(sw * 1.5 - 0.3), T, 0.8, 70); throwSand(V(1.2, 0, 1.6), tip, 0.6, T * 1.3, 0.3, 30); }
    cm(V(2.6, 3.4, 15), V(1.3, 2.7, 0), 44, T); chip('🏖️ SAND', 540, 470, kk(T, 3, 'sand'), '#f3c63f'); chip('🟤 SCHLAMM', 540, 560, kk(T, 3, 'schlamm'), '#f3c63f'); chip('🧴 WIE SONNENCREME', 540, 650, kk(T, 3, 'sonnencreme'), '#2fbf5b'); },
  // 4: Hitze staut sich, schwitzen geht nicht
  (T) => { stage(4, T, 'hot'); sunAt2(V(0, 0, 0), 10); const h = ease(clamp((T - WP(4, 'hitze') + 0.3) / 1.5)); E_(ele, { pos: V(0, 0, 0), yaw: -0.25, earS: 0.6, heat: h, trunk: 0.5 + 0.2 * Math.sin(T * 2), trunkSw: 0.5, head: 0.2 * h, ear: 0.05 });
    cm(V(-2.5, 2.4, 12), V(0, 2.0, 0), 42, T); shimmer(h, T); flash(h * (0.25 + 0.15 * Math.sin(T * 5)), '255,80,20'); chip('🔥 HITZESTAU', 540, 470, kk(T, 4, 'hitze'), '#e8483b'); chip('💦 SCHWITZEN?', 540, 560, kk(T, 4, 'schwitzen'), '#e8483b'); icon(false, 540, 1340, kk(T, 4, 'nicht')); },
  // 5: Ohren zu riesigen Segeln voller Adern – wedeln kühlt das Blut
  (T) => { stage(5, T, 'hot'); sunAt2(V(0, 0, 0), 10); const tO = WP(5, 'ohren'), tSg = WP(5, 'segeln'), tA = WP(5, 'adern'), tW = WP(5, 'wedelst'), tK = WP(5, 'kühlt'); const es = lerp(0.6, 1.45, ease(clamp((T - tO) / (tSg - tO + 0.6)))); const cool = ease(clamp((T - tK) / 1.5));
    E_(ele, { pos: V(0, 0, 0), yaw: 0.15, earS: es, vein: ease(clamp((T - tA + 0.2) / 0.6)), heat: 1 - cool, ear: T > tW - 0.2 ? 1.3 : 0.1, trunk: 0.35, trunkSw: 0.6 });
    cm(V(1.5, 2.8, 12.5), V(0, 2.4, 0), 42, T); shimmer(1 - cool, T); if (cool > 0) flash(cool * 0.25 * (1 - cool), '80,170,255');
    if (T > tSg && T < tA + 1) { const a = eleEar(ele, 0); measureV(a.clone().add(V(0, -1.1 * es / 1.45, 0)), a.clone().add(V(0, 1.0 * es / 1.45, 0)), clamp((T - tSg) / 0.6), 'FAST 2 M', true); }
    chip('👂 RIESIGE OHREN', 540, 470, kk(T, 5, 'riesigen'), '#2fbf5b'); chip('🩸 VOLLER ADERN', 540, 560, kk(T, 5, 'adern'), '#2fbf5b'); chip('❄️ KÜHLT DAS BLUT', 540, 650, kk(T, 5, 'kühlt'), '#2fbf5b'); },
  // 6: das nächste Wasserloch ist eine Tagesreise entfernt
  (T) => { stage(6, T, 'hot'); sunAt2(V(-30, 0, 5), 40); const k = (T - S[6].start) / (S[6].end - S[6].start); const a = V(0, 0, 0), b = V(-10, 0, 3); walkE(ele, a, b, k * 0.6);
    const u = ease(clamp(k * 1.4)); const ep = ele.root.position.clone(); cm(ep.clone().add(V(lerp(5, 10, u), lerp(5, 16, u), lerp(14, 32, u))), ep.clone().add(V(-1 - 2.5 * u, 1.5, 0)), 46, T, 0.01);
    pathLine(ele.root.position.clone().add(V(0, 0.3, 0)), WH.clone().add(V(0, 0.3, 0)), kk(T, 6, 'wasserloch', 1.2)); emo('💧', WH.clone().add(V(0, 3, 0)), kk(T, 6, 'wasserloch'), 110); chip('🗺️ EINE TAGESREISE', 540, 470, kk(T, 6, 'tagesreise'), '#e8483b'); },
  // 7: nachts laufen – bis zu 70 km
  (T) => { stage(7, T, 'night'); const a = V(-14, 0, 6), b = V(14, 0, -2); const k = (T - S[7].start) / (S[7].end - S[7].start); const p = walkE(ele, a, b, k * 0.75, { ear: 0.25 }); sunAt2(p, 14); stars(1);
    svg.push(`<text x="830" y="330" font-size="150" text-anchor="middle" font-family="Noto Color Emoji">🌕</text>`); cm(p.clone().add(V(-2, 3.0, 15)), p.clone().add(V(1.5, 1.8, 0)), 44, T);
    const c = clamp((T - WP(7, 'schaffst')) / (WP(7, 'einmal') - WP(7, 'schaffst') + 0.4)); counter(`${Math.round(70 * ease(c))} KM`, c > 0 ? 1 : 0); chip('🌙 NACHTS', 540, 470, kk(T, 7, 'nachts'), '#9ad0ff'); chip('❄️ KÜHLER SAND', 540, 560, kk(T, 7, 'kühl'), '#9ad0ff'); },
  // 8: im weichen Sand einsinken
  (T) => { stage(8, T, 'hot'); sunAt2(V(0, 0, 0), 10); const sk = ease(clamp((T - WP(8, 'einsinken') + 0.4) / 1.0)); E_(ele, { pos: V(0, -0.75 * sk, 0), yaw: Math.PI / 2 - 0.3, foot: 0, pitch: 0.06 * sk, trunk: lerp(0.3, 0.9, sk), head: 0.15 * sk, ear: 0.3 * sk });
    cm(V(1.5, 1.4, 11), V(0.5, 1.4, 0), 42, T); dust(V(0, 0, 0), clamp((T - WP(8, 'einsinken')) / 1.4), 3, 9, 26, 1.5); chip('⚖️ TONNEN SCHWER', 540, 470, kk(T, 8, 'tonnen'), '#e8483b'); chip('⚠️ SINKT EIN', 540, 560, kk(T, 8, 'einsinken'), '#e8483b'); icon(false, 540, 1340, kk(T, 8, 'einsinken')); },
  // 9: breite, weiche Kissen-Füße
  (T) => { stage(9, T, 'hot'); sunAt2(V(0, 0, 0), 10); const tB = WP(9, 'breiter'), tG = WP(9, 'gewicht'); const f = ease(clamp((T - tB) / 1.2)); const go = clamp((T - tG + 0.5) / 3);
    const p = walkE(ele, V(-3, 0, 0), V(3, 0, 0), go, { foot: f }); const ft = eleFoot(ele, 0); const z = ease(clamp((T - tG + 0.6) / 1.2));
    cm(ft.clone().add(V(lerp(1.8, 1, z), lerp(1.2, 2.2, z), lerp(4.2, 12, z))).lerp(V(p.x + 1, 2.2, 12), z), ft.clone().add(V(0, 0.2, 0)).lerp(p.clone().add(V(0, 1.5, 0)), z), 40, T, 0.02);
    if (z < 0.5) ring(ft.clone().add(V(0, 0.05, 0)), kk(T, 9, 'breiter'), '#ffe14a', 110); chip('🦶 BREITERE FÜSSE', 540, 470, kk(T, 9, 'breiter'), '#2fbf5b'); chip('🛏️ WIE KISSEN', 540, 560, kk(T, 9, 'kissen'), '#2fbf5b'); chip('⚖️ GEWICHT VERTEILT', 540, 650, kk(T, 9, 'gewicht'), '#2fbf5b'); },
  // 10: Wasserloch ausgetrocknet
  (T) => { stage(10, T, 'hot'); sunAt2(WH, 16); const a = WH.clone().add(V(14, 0, 8)), b = WH.clone().add(V(7, 0, 4)); const k = clamp((T - S[10].start) / 1.8); walkE(ele, a, b, k, { trunk: k >= 1 ? -0.4 + 0.3 * Math.sin(T * 3) : 0.3, head: k >= 1 ? 0.3 : 0 });
    cm(WH.clone().add(V(3, 4.5, 22)), b.clone().add(V(-1.5, 1.2, 0)), 44, T); shimmer(0.6, T); chip('🕳️ WASSERLOCH', 540, 470, kk(T, 10, 'wasserloch'), '#f3c63f'); chip('☀️ AUSGETROCKNET', 540, 560, kk(T, 10, 'ausgetrocknet'), '#e8483b'); icon(false, 540, 1340, kk(T, 10, 'ausgetrocknet')); },
  // 11: graben im trockenen Flussbett, Wasser sickert nach, dann 3 Tage ohne Trinken
  (T) => { stage(11, T, 'hot'); sunAt2(DIG, 10); const tG = WP(11, 'gräbst'), tN = WP(11, 'nachsickert'), tD = WP(11, 'drei'); const dig = ease(clamp((T - tG) / (tN - tG))); const wat = ease(clamp((T - tN + 0.3) / 1.2)); setHole(Math.max(0.15, dig), wat);
    const P = DIG.clone().add(V(-3.1, 0, -0.6)); const drink = T > tN + 1.2; const sw = Math.sin(T * 4);
    E_(ele, { pos: P, yaw: yawTo(P, DIG), trunk: drink ? (sw > 0 ? 0.9 : -0.5) : 1.1 + 0.3 * sw, trunkSw: 0.3, head: drink ? 0.2 : 0.45, trunkUp: drink && sw < 0 ? 1.2 : 0, ear: 0.2, dangle: T > tG && !drink ? 0.6 : 0 });
    if (T > tG && T < tN + 0.6) throwSand(DIG, DIG.clone().add(V(2.2, 0, -1.5)), 1, T, 1.2, 40, '150,110,75');
    const k = ease(clamp((T - tN + 0.5) / 2)); cm(DIG.clone().add(V(lerp(5, 6, k), lerp(3.6, 4.4, k), lerp(9, 12, k))), DIG.clone().add(V(-1.3, lerp(0.9, 1.6, k), 0)), 42, T, 0.02);
    chip('⛏️ GRABEN IM FLUSSBETT', 540, 470, kk(T, 11, 'gräbst'), '#f3c63f'); chip('💧 WASSER VON UNTEN', 540, 560, kk(T, 11, 'nachsickert'), '#2fbf5b'); chip('⏳ 3 TAGE OHNE TRINKEN', 540, 650, kk(T, 11, 'drei'), '#2fbf5b'); },
  // 12: die älteste Kuh merkt sich jedes Wasserloch
  (T) => { stage(12, T, 'dawn'); sunAt2(V(0, 0, 0), 24); const k = (T - S[12].start) / (S[12].end - S[12].start); const a = V(-8, 0, -14), b = V(2, 0, 4); const p = walkE(ele, a, b, k * 0.8, { ear: 0.3 });
    const offs = [V(-3, 0, -5), V(2.5, 0, -7), V(-1.5, 0, -9.5), V(1.5, 0, -12)]; herdE.forEach((e, i) => { const q0 = a.clone().add(offs[i]), q1 = b.clone().add(offs[i]); walkE(e, q0, q1, k * 0.8 - 0.02 * i, { ear: 0.2 }); });
    cm(p.clone().add(V(9, 5, 16)), p.clone().add(V(-1, 1.2, -5)), 46, T); emo('🧠', eleBack(ele).add(V(0, 1.6, 0)), kk(T, 12, 'merkt'), 100);
    [V(-60, 0, -40), V(40, 0, -70), V(-20, 0, -110), V(80, 0, -30)].forEach((q, i) => emo('📍', q.clone().add(V(0, DH(q.x, q.z) + 2, 0)), clamp((T - WP(12, 'wasserloch') - i * 0.25) / 0.3), 80));
    chip('👵 ÄLTESTE KUH', 540, 470, kk(T, 12, 'älteste'), '#f3c63f'); chip('🗺️ KENNT JEDES WASSERLOCH', 540, 560, kk(T, 12, 'wasserloch'), '#2fbf5b'); chip('📅 ÜBER JAHRZEHNTE', 540, 650, kk(T, 12, 'jahrzehnte'), '#2fbf5b'); },
  // 13: gibt es wirklich – Namibia & Mali – andere Tiere trinken am Brunnen
  (T) => { stage(13, T); sunAt2(DIG, 14); setHole(1, 1); const P = DIG.clone().add(V(-3.4, 0, -1.6)); E_(ele, { pos: P, yaw: yawTo(P, DIG) + 0.4, trunk: 0.4, trunkSw: 1, ear: 0.4, head: 0.05 });
    const tZ = WP(13, 'zebras'), tO = WP(13, 'oryxantilopen'), tV = WP(13, 'vögel');
    zebras.forEach((z, i) => { const t = clamp((T - tZ + 0.8 - i * 0.3) / 1.6); const e = DIG.clone().add(V(1.6 + i * 0.6, 0, 1.1 - i * 1.6)); const s = e.clone().add(V(9, 0, 4 - i * 3)); const p = s.clone().lerp(e, ease(t)); poseDeer(z, { pos: p, yaw: yawTo(s, e) + (t >= 1 ? 0.3 * i : 0), s: 1.8, walk: s.distanceTo(p) / 1.8 / stepDist(0.3), stride: t > 0 && t < 1 ? 0.3 : 0, neck: t >= 1 ? 0.55 : -0.7, head: t >= 1 ? 1.45 : 1.1, T, vis: T > tZ - 1 }); });
    oryxes.forEach((z, i) => { const t = clamp((T - tO + 0.8 - i * 0.3) / 1.6); const e = DIG.clone().add(V(-0.4 + i * 1.2, 0, 1.9 + i * 0.2)); const s = e.clone().add(V(-3 + i * 5, 0, 9)); const p = s.clone().lerp(e, ease(t)); poseDeer(z, { pos: p, yaw: yawTo(s, e), s: 1.6, walk: s.distanceTo(p) / 1.6 / stepDist(0.3), stride: t > 0 && t < 1 ? 0.3 : 0, neck: t >= 1 ? 0.55 : -0.8, head: t >= 1 ? 1.45 : 1.1, T, vis: T > tO - 1 }); });
    birds.forEach((b, i) => { const t = clamp((T - tV + 0.6 - i * 0.12) / 1.2); if (T < tV - 0.6) return; const a = i / 5 * 6.283; const e = DIG.clone().add(V(Math.cos(a) * 1.15, 0.12, Math.sin(a) * 0.65)); const s = e.clone().add(V(4 - i, 5, 3)); poseBirdS(b, { pos: s.clone().lerp(e, ease(t)), yaw: t >= 1 ? a : yawTo(s, e), s: 1.6 }, t < 1 ? 1 : 0, T + i); });
    cm(DIG.clone().add(V(4.5, 4.2, 11.5)), DIG.clone().add(V(0, 1.0, 0)), 44, T);
    if (T < tZ - 0.2) { chip('✅ GIBT ES WIRKLICH', 540, 470, kk(T, 13, 'wirklich'), '#2fbf5b'); chip('🇳🇦 NAMIBIA', 540, 560, kk(T, 13, 'namibia'), '#f3c63f'); chip('🇲🇱 MALI', 540, 650, kk(T, 13, 'mali'), '#f3c63f'); }
    else { chip('🦓 ZEBRAS', 540, 470, kk(T, 13, 'zebras'), '#2fbf5b'); chip('🦌 ORYX-ANTILOPEN', 540, 560, kk(T, 13, 'oryxantilopen'), '#2fbf5b'); chip('🐦 VÖGEL', 540, 650, kk(T, 13, 'vögel'), '#2fbf5b'); } },
  // 14: Held in der Abendsonne
  (T) => { stage(14, T, 'dusk'); const P = V(0, 0, 0); sunAt2(P, 12); E_(ele, { pos: P, yaw: 0.55, ear: 0.6, trunk: 0.3 + 0.2 * Math.sin(T * 1.2), trunkSw: 1, head: -0.05 });
    const u = ease(clamp((T - S[14].start) / 3)); cm(V(lerp(9, 7, u), lerp(1.2, 1.8, u), lerp(12, 10, u)), V(0, 2.4, 0), 44, T, 0.03);
    chip('🐘 FALTENHAUT', 540, 470, clamp((T - S[14].start - 0.1) / 0.3)); chip('👂 KÜHL-OHREN', 540, 560, clamp((T - S[14].start - 0.4) / 0.3)); chip('🦶 KISSENFÜSSE', 540, 650, clamp((T - S[14].start - 0.7) / 0.3));
    title('WÜSTENELEFANT', 380, kk(T, 14, 'wüstenelefanten'), 100); cta.style.display = T > WP(14, 'gebaut') + 0.4 ? 'block' : 'none'; },
];
