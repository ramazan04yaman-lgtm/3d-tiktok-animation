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
const fr = (b, d = 8, a = 0.3, h = 2, ly = 2, fov = 40, T = 0) => cam(b.clone().add(V(Math.sin(a) * d, h, Math.cos(a) * d)), b.clone().add(V(0, ly, 0)), fov, T, 0.01 * d / 8);
const dateChip = (txt, k) => chip('⏪ ' + txt, 540, 300, k, '#7fc4ff');
function sizeBar(x0, x1, y, k, txt) { if (k <= 0) return; const xm = (x0 + x1) / 2; const a = ease(k); const l = lerp(xm, x0, a), r = lerp(xm, x1, a);
  svg.push(`<g opacity="${clamp(k * 2)}"><line x1="${l}" y1="${y}" x2="${r}" y2="${y}" stroke="#fff" stroke-width="8"/><line x1="${l}" y1="${y - 22}" x2="${l}" y2="${y + 22}" stroke="#fff" stroke-width="8"/><line x1="${r}" y1="${y - 22}" x2="${r}" y2="${y + 22}" stroke="#fff" stroke-width="8"/><text x="${xm}" y="${y - 20}" text-anchor="middle" font-family="M" font-weight="900" font-size="54" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">${txt}</text></g>`); }
const pX = p => proj(p)[0];
// ---------- Reset ----------
function resetWorld() { ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
const ERA = ['af', 'tri', 'tri', 'volc', 'tri', 'tri', 'eu', 'eu', 'af', 'af', 'af', 'af', 'af'];
function stage(i, T) { const e = ERA[i]; era(e); mood(i === 12 ? 'sunset' : e); sunAt(V(0, 0, 0)); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 30; scene.fog.far = e === 'volc' ? 220 : 420;
  hideAll(); setNos(SPINO, 0.62); if (e === 'volc') ashAt(T, V(0, 0, 0)); }
const shots = [
  // 0: Spinosaurus – länger als ein T-Rex – Familie hat klein angefangen
  (T) => { badge.style.display = T < 2.4 ? 'block' : 'none'; const tR = WP(0, 't'); const sp = T < tR - 0.2 ? V(-1, -depth(-3), -3) : V(-1, -0.4, -8);
    poseDino(SPINO, { pos: sp, yaw: Math.PI / 2, T, jaw: T < tR ? 0.25 + 0.1 * Math.sin(T * 2) : 0.05, head: -0.05 });
    if (T < tR - 0.2) { const h = headW(SPINO); cam(h.clone().add(V(3.2, 0.6, 5.5)), h.clone().add(V(0.3, -0.3, 0)), 40, T, 0.01); }
    else { rex.root.visible = true; rex.root.position.set(0.5, 0, 9); rex.root.rotation.set(0, Math.PI / 2, 0); rex.root.scale.setScalar(1); poseRex(rex, { t: T, jaw: 0.05 }); camFix(V(-0.8, 21, 46), V(-0.8, 1.0, 1), 40);
      sizeBar(pX(V(-9.4, 0, -8)), pX(V(5.2, 0, -8)), proj(V(0, -1.0, -8))[1] + 30, clamp((T - tR) / 0.4), '15 M'); sizeBar(pX(V(-7.1, 0, 9)), pX(V(5.7, 0, 9)), proj(V(0, -0.6, 9))[1] + 40, clamp((T - tR - 0.3) / 0.4), '13 M'); label3('T-REX', V(5, 3.4, 9), clamp((T - tR) / 0.3), -40, 260); label3('SPINOSAURUS', V(5.5, 3.0, -8), clamp((T - tR) / 0.3), -80, -200); }
    chip(T < WP(0, 'familie') ? '🦖 LÄNGER ALS T-REX' : '🔍 GANZ KLEIN ANGEFANGEN', 540, 470, clamp((T - WP(0, 'länger')) / 0.3), '#f3c63f'); },
  // 1: Vor 240 Mio. Jahren – Vorfahren so groß wie ein Hund – Krokodil-Verwandte jagen sie
  (T) => { const tK = WP(1, 'krokodil'); const ax = lerp(-0.5, 0.8, clamp((T - S[1].start) / 8)); poseDino(ANC, { pos: V(ax, 0, 0), yaw: Math.PI / 2, walk: T * 9, amp: T > tK ? 1 : 0.6, head: T > tK ? -0.2 : 0, T });
    const cx = lerp(-9, -3.5, clamp((T - tK + 0.5) / 2.5)); poseDino(G.croc, { pos: V(cx, 0, -1.2), yaw: Math.PI / 2 - 0.15, walk: T * 4, amp: T > tK - 0.5 ? 1 : 0, jaw: T > tK + 1 ? 0.4 : 0.05, T, vis: T > tK - 0.6 });
    if (T < tK - 0.3) fr(V(ax, 0, 0), 2.4, 0.2, 0.35, 0.35, 40, T); else fr(V(ax - 2.5, 0, -0.5), 11.5, 0.3, 1.6, 0.6, 40, T);
    dateChip('VOR 240 MIO. JAHREN', clamp((T - WP(1, 'vor')) / 0.3)); label3('🐕 1 M', headW(ANC), clamp((T - WP(1, 'hund')) / 0.3) * clamp((tK - T) / 0.3 + 1), 150, -180);
    if (T > tK - 0.3) label3('KROKODIL-VERWANDTE', headW(G.croc), clamp((T - tK) / 0.3), -60, -200);
    chip(T < tK ? '🦎 WINZIGE VORFAHREN' : '⚠️ GEJAGT!', 540, 470, clamp((T - WP(1, 'vorfahren')) / 0.3), T < tK ? '#f3c63f' : '#e8483b'); icon(false, 540, 1340, clamp((T - WP(1, 'jagen')) / 0.25)); },
  // 2: Auf zwei Beine – schnelle Läufer
  (T) => { const u = T - S[2].start; const up = ease(clamp((T - WP(2, 'zwei')) / 0.6)); const ax = 0.8 + u * lerp(1, 3, up); poseDino(ANC, { pos: V(ax, 0, 0), yaw: Math.PI / 2, walk: T * lerp(9, 18, up), amp: 1, rear: up * 0.38, T });
    const cx = -3.5 + u * 2.0; poseDino(G.croc, { pos: V(cx, 0, -1.2), yaw: Math.PI / 2 - 0.1, walk: T * 5, amp: 1, jaw: 0.35, T }); fr(V(ax - 1.2, 0, -0.5), 9, 1.15, 1.3, 0.5, 40, T);
    chip('🏃 ZWEI BEINE', 540, 470, clamp((T - WP(2, 'zwei')) / 0.3), '#2fbf5b'); label3('SCHNELL', headW(ANC), clamp((T - WP(2, 'schnellen')) / 0.3), 120, -180); icon(true, 540, 1340, clamp((T - WP(2, 'läufern')) / 0.25)); },
  // 3: Vor 201 Mio. Jahren – Vulkane – große Rivalen sterben aus
  (T) => { const tS = WP(3, 'sterben'); const f = ease(clamp((T - tS + 0.2) / 0.8)); poseDino(G.croc, { pos: V(-2.5, 0, -1), yaw: 0.8, roll: f * 1.4, T }); poseDino(G.croc2, { pos: V(3.2, 0, -3), yaw: -1.6, roll: -f * 1.4, T }); poseDino(G.mid, { pos: V(0.5, 0, 4), yaw: Math.PI * 0.85, s: 0.7, T });
    const u = T - S[3].start; cam(V(Math.sin(0.3 + u * 0.03) * 16, 4.5, 16), V(0, 3.5, -6), 44, T, 0.01);
    dateChip('VOR 201 MIO. JAHREN', clamp((T - WP(3, 'vor')) / 0.3)); chip(T < WP(3, 'rivalen') ? '🌋 RIESEN-VULKANE' : '💀 RIVALEN STERBEN AUS', 540, 470, clamp((T - WP(3, 'vulkane')) / 0.3), '#e8483b');
    if (T > WP(3, 'rivalen')) { label3('RIVALEN', headW(G.croc), clamp((T - WP(3, 'rivalen')) / 0.3), -100, -220); for (const c of [G.croc, G.croc2]) { const [x, y] = proj(headW(c)); const k = clamp((T - tS) / 0.3); if (k > 0) svg.push(`<g transform="translate(${x},${y}) scale(${back(k)})"><path d="M-50 -50 L50 50 M50 -50 L-50 50" stroke="#e8323c" stroke-width="18" stroke-linecap="round"/></g>`); } } },
  // 4: Vorfahren werden immer größer – herrschen über das Land
  (T) => { const u = T - S[4].start; const g = ease(clamp((T - WP(4, 'immer')) / 2.2)); const s = lerp(0.45, 2.1, g); poseDino(G.mid, { pos: V(-1 + u * 0.6, 0, 0), yaw: Math.PI / 2 - 0.3, walk: T * 3.5, amp: 1, s, T, jaw: T > WP(4, 'land') ? 0.35 : 0.05 });
    fr(V(0, 0, 0), 15, 0.25, 2.5, 3.5, 42, T); const m = Math.round(lerp(2, 8, g)); chip(T < WP(4, 'herrschen') ? `📈 ${m} METER` : '👑 HERRSCHER AN LAND', 540, 470, clamp((T - WP(4, 'werden')) / 0.3), '#f3c63f'); emo('👑', headW(G.mid).add(V(0, 1.2, 0)), clamp((T - WP(4, 'land')) / 0.3), 110); },
  // 5: Viele große Jäger kämpfen um die gleiche Beute
  (T) => { const tK = WP(5, 'kämpfen'); poseDino(G.prey, { pos: V(0, 0.6, 0), yaw: 0.2, roll: Math.PI / 2 * 0.95, T }); const r = T > tK ? 0.3 + 0.12 * Math.sin(T * 6) : 0.05;
    poseDino(G.mid, { pos: V(-5, 0, 0.8), yaw: Math.PI / 2, s: 2.1, jaw: r, head: -0.1, T }); poseDino(G.mid2, { pos: V(5, 0, -0.5), yaw: -Math.PI / 2, s: 2.2, jaw: T > tK + 0.3 ? 0.35 + 0.1 * Math.sin(T * 5 + 1) : 0.05, head: -0.1, T });
    fr(V(0, 0, 0), 32, 0.1, 4.5, 2.5, 42, T); label3('BEUTE', V(0, 1.4, 0), clamp((T - WP(5, 'beute')) / 0.3), 0, 200);
    chip('⚔️ ZU VIELE JÄGER', 540, 470, clamp((T - WP(5, 'kämpfen')) / 0.3), '#e8483b'); icon(false, 540, 1340, clamp((T - WP(5, 'beute')) / 0.25)); },
  // 6: Vor 125 Mio. Jahren – Flüsse in Europa – Fische fangen
  (T) => { const tF = WP(6, 'fangen'); const dip = clamp(1 - Math.abs(T - tF - 0.1) / 0.5); const bz = -2.2; poseDino(BARY, { pos: V(0, -depth(bz), bz), yaw: Math.PI / 2 + 0.3, head: dip * 0.9, jaw: dip * 0.4, T, walk: T * 2, amp: 0.2 });
    G.fish.forEach((f, k) => { const a = T * 0.6 + k * 1.3; poseFish(f, V(1.5 + Math.cos(a) * 2.2, -0.02, -4 + Math.sin(a) * 1.4), a + Math.PI, T + k, k !== 0 || T < tF); });
    if (T > tF) { const fw = snoutW(BARY); const f = G.fish[0]; f.visible = true; f.position.copy(fw.add(V(0, -0.05, 0))); f.rotation.set(0, Math.PI / 2 + 0.3 + Math.PI / 2, Math.sin(T * 20) * 0.3); f.scale.setScalar(0.8); }
    { const hw = headW(BARY); camFix(hw.clone().add(V(-0.5, 1.0, 9.5)), hw.clone().add(V(-0.6, -0.9, 0)), 40); } dateChip('VOR 125 MIO. JAHREN', clamp((T - WP(6, 'vor')) / 0.3));
    chip(T < WP(6, 'fangen') ? '🇪🇺 FLÜSSE IN EUROPA' : '🐟 FISCHE FANGEN', 540, 470, clamp((T - WP(6, 'flüsse')) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(6, 'fische')) / 0.25)); },
  // 7: Lange Schnauze, kegelförmige Zähne, Daumenkralle
  (T) => { const tK = WP(7, 'kegelförmige'), tD = WP(7, 'daumenkralle'); const bz = 1.5; poseDino(BARY, { pos: V(0, 0, bz), yaw: Math.PI / 2 + 0.3, jaw: T > tK - 0.3 && T < tD - 0.4 ? 0.45 : 0.08, head: 0.05, T });
    const h = snoutW(BARY), hw = headW(BARY); BARY.root.updateMatrixWorld(true); const th = BARY.thumb.getWorldPosition(V(0, 0, 0));
    if (T < tD - 0.3) { cam(hw.clone().add(V(0.6, 0.5, 3.4)), hw.clone().lerp(h, 0.4).add(V(0, -0.35, 0)), 40, T, 0.005); label3(T < tK ? 'LANGE SCHNAUZE' : 'KEGELZÄHNE', T < tK ? h : hw.clone().lerp(h, 0.55).add(V(0, -0.2, 0)), clamp((T - (T < tK ? WP(7, 'schnauze') : tK)) / 0.3), 0, T < tK ? -260 : 300); }
    else { cam(th.clone().add(V(0.4, 0.3, 2.6)), th.clone().add(V(0, 0.3, 0)), 40, T, 0.005); ring(th, clamp((T - tD) / 0.3), '#f3c63f', 70); label3('DAUMENKRALLE', th, clamp((T - tD) / 0.3), 120, -260); }
    chip(T < tK ? '🐊 WIE EIN KROKODIL' : T < tD ? '🦷 KEGELZÄHNE' : '🪝 RIESEN-KRALLE', 540, 470, clamp((T - WP(7, 'lange')) / 0.3), '#f3c63f'); },
  // 8: In Afrika wartet der Carcharodontosaurus
  (T) => { const u = T - S[8].start; const tC = WP(8, 'carcharodontosaurus'); poseDino(CARCH, { pos: V(0, 0, 14 - u * 1.4), yaw: Math.PI - 0.35, walk: T * 3, amp: 1, jaw: T > tC ? 0.45 + 0.1 * Math.sin(T * 4) : 0.05, head: T > tC ? -0.15 : 0, T });
    fr(V(0, 0, 9 - u * 1.4), 18, 2.6, 2.0, 3.8, 42, T); chip(T < tC ? '🌍 AFRIKA' : '⚠️ RIESEN-RÄUBER', 540, 470, clamp((T - WP(8, 'afrika')) / 0.3), T < tC ? '#f3c63f' : '#e8483b');
    label3('CARCHARODONTOSAURUS', headW(CARCH), clamp((T - tC) / 0.3), 0, 330); icon(false, 540, 1340, clamp((T - WP(8, 'land')) / 0.25)); },
  // 9: Ins Wasser – Nasenlöcher wandern nach hinten
  (T) => { const u = T - S[9].start; const tN = WP(9, 'nasenlöcher'); const z = lerp(6, -4, ease(clamp(u / 2.2))); poseDino(SPINO, { pos: V(0, -depth(z), z), yaw: Math.PI + 0.25, walk: T * 3, amp: u < 2.2 ? 1 : 0.1, sail: 0, head: T > WP(9, 'schnauze') ? 0.35 : 0, T });
    setNos(SPINO, lerp(0.9, 0.62, ease(clamp((T - WP(9, 'wandern')) / 1.0))));
    if (T < tN - 0.2) fr(V(0, 0, z), 18, 0.9, 3, 2.8, 42, T); else { const h = headW(SPINO); cam(h.clone().add(V(2.4, 1.6, 1.4)), h.clone().add(V(-0.3, -0.25, -0.5)), 40, T, 0.005); const n = nosW(SPINO); ring(n, clamp((T - tN) / 0.3), '#f3c63f', 45); label3('NASENLÖCHER', n, clamp((T - tN) / 0.3), -120, -260); }
    chip(T < tN ? '🌊 AB INS WASSER' : '👃 NASE NACH HINTEN', 540, 470, clamp((T - WP(9, 'gehst')) / 0.3), '#2fbf5b'); icon(true, 540, 1340, clamp((T - WP(9, 'atmen')) / 0.25)); },
  // 10: Schwere Knochen – Paddelschwanz
  (T) => { const tS = WP(10, 'schwanz'); const pd = ease(clamp((T - tS) / 1.0)); const sink = ease(clamp((T - WP(10, 'schwer')) / 1)) * 0.5; poseDino(SPINO, { pos: V(T * 0.4 - 26, -1.4 - sink + pd * 0.6, -7), yaw: Math.PI / 2, swim: pd, paddle: pd, sail: 0, head: 0.05, T });
    if (T < tS - 0.2) { fr(V(T * 0.4 - 26 + 1.5, 0, -7), 15, 0.1, 1.2, 1.2, 42, T); emo('⚓', V(T * 0.4 - 26, 2.8, -7), clamp((T - WP(10, 'ballast')) / 0.3), 100); } else { fr(V(T * 0.4 - 26 - 3, 0, -7), 19, 0.35, 3.0, 0.8, 42, T); label3('PADDEL', V(T * 0.4 - 26 - 6.5, 0.8, -7), clamp((T - WP(10, 'paddel')) / 0.3), 0, -260); }
    chip(T < tS ? '🦴 SCHWERE KNOCHEN' : '🌊 PADDEL-SCHWANZ', 540, 470, clamp((T - WP(10, 'knochen')) / 0.3), '#7fc4ff'); icon(true, 540, 1340, clamp((T - WP(10, 'paddel')) / 0.25)); },
  // 11: Riesiges Segel – Rivalen sehen es von weitem
  (T) => { const tS = WP(11, 'segel'), tR = WP(11, 'rivale'); poseDino(SPINO, { pos: V(0, -1.1, -5), yaw: Math.PI / 2 + 0.2, sail: ease(clamp((T - WP(11, 'wächst')) / 1.4)), paddle: 1, head: -0.05, T });
    if (T < tR - 0.2) fr(V(0, 0, -5), 20, 0.15, 3, 3.2, 42, T); else { poseDino(CARCH, { pos: V(-6, 0, 22), yaw: Math.PI, T }); camFix(V(-9, 7, 34), V(-1.5, 3.0, -5), 42); emo('👀', headW(CARCH).add(V(0, 1.2, 0)), clamp((T - tR) / 0.3), 100); }
    chip(T < tR ? '⛵ RIESEN-SEGEL' : '📢 WEITHIN SICHTBAR', 540, 470, clamp((T - WP(11, 'rücken')) / 0.3), '#f3c63f'); },
  // 12: Glückwunsch – Spinosaurus
  (T) => { const u = T - S[12].start; poseDino(SPINO, { pos: V(0, -1.0, -5), yaw: Math.PI / 2 + 0.2, paddle: 1, T, jaw: 0.1 + 0.05 * Math.sin(T) }); const a = 0.2 + u * 0.12; cam(V(Math.sin(a) * 22, 4.5, -5 + Math.cos(a) * 22), V(0, 3.2, -5), 42, T, 0.01);
    cta.style.display = T > WP(12, 'gebaut') ? 'block' : 'none'; chip('🦖 SPINOSAURUS', 540, 470, clamp((T - WP(12, 'spinosaurus')) / 0.3), '#2fbf5b'); },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); }; });
