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
function hop(u, len = 0.35, H = 0.09) { const n = Math.floor(u), f = u - n; const air = 0.6; const s = clamp(f / air); const inAir = f < air;
  return { d: (n + ease(s)) * len, lift: inAir ? H * 4 * s * (1 - s) : 0, ext: inAir ? clamp(1.5 * (1 - s)) * clamp(s * 8) : 0, pitch: inAir ? lerp(0.45, -0.05, s) : lerp(-0.05, 0.2, clamp((f - air) / 0.2)), reach: inAir ? clamp((s - 0.4) * 2.5) : 0 }; }
// Dino-Baby quer im Maul halten
function holdDino(d, f, s, T, wr = 0, extra = {}) { const m = mouthW(f); const roll = -1.35 + 0.35 * Math.sin(T * 9) * wr, yaw = f.root.rotation.y + Math.PI / 2 + 0.25 * Math.sin(T * 6.3) * wr;
  poseDino(d, Object.assign({ pos: V(0, 0, 0), yaw, roll, walk: T * 14, amp: wr > 0 ? 1 : 0, head: 0.3 * Math.sin(T * 7) * wr, jaw: 0.3 + 0.2 * Math.sin(T * 11) * wr, T: T * (1 + 3 * wr), s }, extra));
  d.root.updateMatrixWorld(true); const c = d.torso.localToWorld(V(0, 0, 0.15)); d.root.position.add(m.sub(c)); }
function sunAt3(p) { sunAt2(p); }
// ---------- Reset ----------
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; }
function stage(i, T) { era('af'); mood('af'); sunAt2(V(0, 0, 0)); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 30; scene.fog.far = 420; hideAll(); hideFrogs(); G.near.visible = true; }
const SH = V(0, 0, -0.22); // Tümpelrand im Wasser
const BURY = -0.1;
const shots = [
  // 0: Daumengroßer Frosch – eher selbst Futter
  (T) => { badge.style.display = T < 2.4 ? 'block' : 'none'; const tF = WP(0, 'futter'); const fl = Math.max(0, T - tF + 0.25); const h = hop(Math.min(fl * 2.2, 2), 0.06, 0.03);
    poseFrog(tiny, { pos: V(-h.d * 0.4, 0, 0.32 - h.d), yaw: 0.4 + (fl > 0 ? 2.6 : 0), s: 0.12, lift: h.lift, ext: h.ext, pitch: h.pitch, reach: h.reach, T, blink: clamp(1 - Math.abs(T - 2.2) / 0.12) });
    const at = ease(kk(T, 0, 'futter', 0.3)); const w0 = Math.min(T, 2.6); poseDino(BABY, { pos: V(0.06, 0, 1.25 - w0 * 0.22), yaw: Math.PI, walk: w0 * 7, amp: T < 2.6 ? 1 : 0, head: lerp(0.35, 1.0, at), jaw: lerp(0.1, 0.55, at * (1 - kk(T, 0, 'futter', 0.25) * 0) ), rear: -0.25 * at, s: 0.2, T });
    cm(V(0.13, 0.07, -0.12), V(0.02, 0.09, 0.5), 46, T); const kd = kk(T, 0, 'daumengröße'); emo('👍', frogW(tiny, V(0, 0.4, 0)), kd, 80);
    chip('🦖 BABY-DINOS JAGEN', 540, 470, kk(T, 0, 'babydinosaurier'), '#f3c63f'); chip('📏 DAUMENGROSS', 540, 560, kd, '#f3c63f'); chip('⚠️ DU BIST DAS FUTTER', 540, 650, kk(T, 0, 'futter'), '#e8483b'); },
  // 1: Wächst bis größer als ein Fußball, schwer wie eine Hauskatze
  (T) => { const g = ease(kk(T, 1, 'wächst', WP(1, 'größer') + 0.6 - WP(1, 'wächst'))); const s = lerp(0.12, 1, g); poseFrog(frog, { pos: V(0, 0, 0.35), yaw: 0.35, s, T, hw: 0.55 });
    const kb = kk(T, 1, 'fußball', 0.35); G.ball.visible = kb > 0; G.ball.position.set(0.34, 0.11, 0.62); G.ball.scale.setScalar(Math.max(0.01, back(kb))); G.ball.rotation.y = T * 0.3;
    around(V(0.1, 0, 0.42), lerp(0.55, 1.45, g), 0.75, lerp(0.12, 0.42, g), lerp(0.03, 0.08, g), T);
    if (g > 0.95) measure(frogW(frog, V(0.2, -0.09, -0.21)), frogW(frog, V(0.2, -0.09, 0.235)), kk(T, 1, 'größer', 0.5), '≈ 40 CM', 70);
    chip('🌱 WACHSEN', 540, 470, kk(T, 1, 'wächst'), '#3ddc84'); chip('⚽ GRÖSSER ALS EIN FUSSBALL', 540, 560, kb, '#f3c63f'); chip('🐈 SO SCHWER WIE EINE KATZE', 540, 650, kk(T, 1, 'hauskatze'), '#f3c63f'); },
  // 2: Dino-Baby passt nicht ins normale Froschmaul
  (T) => { const ko = ease(kk(T, 2, 'passt', 0.5)); poseFrog(frog, { pos: V(0, 0, 0.2), yaw: 0, hw: 0.55, jaw: lerp(0.05, 0.75, ko), pitch: lerp(0.2, 0.32, ko), lift: 0.015 * ko, T });
    poseDino(BABY, { pos: V(-0.32, 0, 0.82), yaw: Math.PI / 2 + 0.1, s: 0.26, head: 0.25, jaw: 0.15, T, walk: 0 });
    around(V(-0.12, 0, 0.5), 2.1, 1.3, 0.55, 0.12, T); const a = frogW(frog, V(-0.09, -0.016, 0.16)), b = frogW(frog, V(0.09, -0.016, 0.16));
    measure(a, b, kk(T, 2, 'normales', 0.4), 'ZU KLEIN', 70); icon3(false, frogHead(frog, 0.1, 0.25), kk(T, 2, 'nicht'), 0); chip('❌ PASST NICHT REIN', 540, 470, kk(T, 2, 'passt'), '#e8483b'); },
  // 3: Kopf so breit wie der Körper, Maul wie ein Koffer
  (T) => { const hw = lerp(0.55, 1, ease(kk(T, 3, 'kopf', WP(3, 'körper') - WP(3, 'kopf') + 0.3))); const km = ease(kk(T, 3, 'maul', 0.6)); poseFrog(frog, { pos: V(0, 0, 0.2), yaw: 0, hw, jaw: lerp(0.04, 1.05, km), pitch: lerp(0.2, 0.42, km), lift: 0.03 * km, T });
    around(V(0, 0, 0.32), 1.35, 0.55, 0.75, 0.08, T); const kb = kk(T, 3, 'breit', 0.5) * (T < WP(3, 'maul') ? 1 : 0); measure(frogW(frog, V(-0.17 * hw, 0.03, 0.06)), frogW(frog, V(0.17 * hw, 0.03, 0.06)), kb, 'KOPF', -40);
    measure(frogW(frog, V(-0.15, 0.03, -0.06)), frogW(frog, V(0.15, 0.03, -0.06)), kb, '= KÖRPER', 70); emo('🧳', frogHead(frog, 0.12, 0.3), kk(T, 3, 'koffer'), 100);
    chip('😮 RIESENKOPF', 540, 470, kk(T, 3, 'breit'), '#f3c63f'); chip('🧳 MAUL WIE EIN KOFFER', 540, 560, kk(T, 3, 'koffer'), '#3ddc84'); },
  // 4: Beute zappelt und rutscht wieder raus
  (T) => { const tR = WP(4, 'rausrutscht'); const out = T > tR; poseFrog(frog, { pos: V(0, 0, 0.2), yaw: -0.25, jaw: out ? lerp(0.5, 0.06, clamp((T - tR) / 0.3)) : 0.5, pitch: 0.55, lift: 0.07, reach: 0.4, T, blink: out ? 0 : 0.3 * Math.abs(Math.sin(T * 5)) });
    if (!out) holdDino(BABY, frog, 0.22, T, kk(T, 4, 'strampelt', 0.3) > 0 ? 1 : 0.25);
    else { const u = T - tR; poseDino(BABY, { pos: V(0.25 + u * 1.4, 0, 0.55 + u * 0.3), yaw: 1.35, walk: u * 18, amp: 1, s: 0.22, T, head: 0.1 }); }
    around(V(0.1, 0, 0.35), 1.7, 0.85, 0.45, 0.17, T); chip('🫨 STRAMPELT & ZAPPELT', 540, 470, kk(T, 4, 'strampelt'), '#e8483b'); chip('💨 ENTWISCHT!', 540, 560, kk(T, 4, 'rausrutscht'), '#e8483b'); },
  // 5: Kiefermuskeln wie ein Wolf, Zähnchen wie eine Zange
  (T) => { const tZ = WP(5, 'oben'); const xr = ease(kk(T, 5, 'kiefermuskeln', 0.5)) * (1 - ease(clamp((T - tZ + 0.2) / 0.4))); const mu = ease(kk(T, 5, 'kiefermuskeln', 1.2)); const bite = T > tZ - 0.2 ? 0 : 0.06 * Math.abs(Math.sin(T * 3));
    const jo = T > tZ - 0.2 ? ease(clamp((T - tZ + 0.2) / 0.5)) * (1 - ease(kk(T, 5, 'zange', 0.25))) : 0; poseFrog(frog, { pos: V(0, 0, 0.2), yaw: 0, xray: xr, musc: mu, jaw: bite + 0.75 * jo, pitch: 0.25 + 0.2 * jo, lift: 0.02 * jo, T });
    if (T < tZ - 0.2) { const h = frogHead(frog, 0.05, 0.02); cm(h.clone().add(V(0.72, 0.16, 0.36)), h, 40, T); label3('KIEFERMUSKEL', frog.musc[1].getWorldPosition(V(0, 0, 0)), kk(T, 5, 'kiefermuskeln', 0.4), 40, -260);
      gauge(540, 1330, 0.78 * ease(kk(T, 5, 'wolf', 0.6)), kk(T, 5, 'zubeißen'), '🐺 WIE EIN WOLF', '#3ddc84'); }
    else { const h = frogHead(frog, 0.16, 0.0); cm(h.clone().add(V(0.22, 0.02, 0.62)), h.clone().add(V(0, -0.02, 0)), 40, T); const tp = frogW(frog, V(0.07, -0.022, 0.19)); ring(tp, kk(T, 5, 'zähnchen') * (T < WP(5, 'zange') ? 1 : 0), '#f3c63f', 80); label3('ZÄHNCHEN', tp, kk(T, 5, 'zähnchen'), 120, 240); emo('🗜️', frogHead(frog, 0.12, 0.22), kk(T, 5, 'zange'), 100); }
    chip('💪 KIEFERMUSKELN', 540, 470, kk(T, 5, 'kiefermuskeln'), '#f3c63f'); },
  // 6: Kurze Beine – kein Wettrennen
  (T) => { const u = T - S[6].start; const h = hop(u * 1.5, 0.3, 0.08); poseFrog(frog, { pos: V(-0.6 + h.d, 0, 0.6), yaw: Math.PI / 2, lift: h.lift, ext: h.ext, pitch: h.pitch, reach: h.reach, T, armor: 0 });
    const dx = 0.1 + u * 0.55; poseDino(BABY, { pos: V(dx, 0, 0.9), yaw: Math.PI / 2, walk: u * 17, amp: 1, s: 0.22, T, head: 0.05 });
    const fx = -0.6 + h.d; const c = V(lerp(fx, dx, 0.5), 0, 0.75); cm(c.clone().add(V(0.1, 0.6, 2.6 + 1.6 * clamp((dx - fx - 0.4) / 0.8))), c.clone().add(V(0, 0.1, 0)), 42, T);
    chip('🏁 WETTRENNEN', 540, 470, kk(T, 6, 'wettrennen'), '#f3c63f'); icon3(false, frogHead(frog, 0.05, 0.3), kk(T, 6, 'kein'), 0); chip('🐢 KURZE BEINE', 540, 560, kk(T, 6, 'kurzen'), '#e8483b'); },
  // 7: Eingraben im Schlamm – nur die Augen schauen raus
  (T) => { const t0 = WP(7, 'gräbst'); const sk = ease(clamp((T - t0 + 0.1) / 1.6)); const wig = Math.sin(T * 18) * 0.05 * (sk > 0 && sk < 1 ? 1 : 0);
    poseFrog(frog, { pos: SH.clone().add(V(0, lerp(0, BURY, sk), 0)), yaw: 0.35, flat: sk, pitch: lerp(0.2, 0.0, sk), roll: wig, T, blink: clamp(1 - Math.abs(T - WP(7, 'augen') - 0.6) / 0.1) });
    splash(V(SH.x, 0.04, SH.z), (T - t0) * 0.8, 0.45); ripples(SH, T, sk, 0.6); around(SH.clone(), lerp(1.4, 1.05, sk), 0.75, lerp(0.42, 0.3, sk), 0.04, T);
    const e = frog.eyes[1].g.getWorldPosition(V(0, 0, 0)), e0 = frog.eyes[0].g.getWorldPosition(V(0, 0, 0)); ring(e.clone().add(e0).multiplyScalar(0.5), kk(T, 7, 'augen'), '#3ddc84', 95); label3('NUR DIE AUGEN', e, kk(T, 7, 'augen'), 120, -240);
    chip('🏃 NICHT RENNEN', 540, 470, kk(T, 7, 'rennst'), '#e8483b'); chip('🟫 AB IN DEN SCHLAMM', 540, 560, kk(T, 7, 'schlamm'), '#f3c63f'); },
  // 8: Warten – Stunden, Tage
  (T) => { const u = clamp((T - S[8].start) / (S[8].end - S[8].start)); const a = u * Math.PI * 3; const day = Math.sin(a) * 0.5 + 0.5; mood(day > 0.5 ? 'af' : 'sunset'); sun.position.set(Math.cos(a) * 40, 8 + 30 * day, -20); sun.target.position.set(0, 0, 0); sun.intensity *= lerp(0.5, 1, day);
    poseFrog(frog, { pos: SH.clone().add(V(0, BURY, 0)), yaw: 0.35, flat: 1, pitch: 0, T, blink: clamp(1 - Math.abs(((T * 0.9) % 1.3) - 0.65) / 0.08) }); ripples(SH, T * 0.5, 0.4, 0.4);
    around(SH.clone(), 0.9, 0.35, 0.18, 0.04, T); emo('⏳', frogHead(frog, 0.05, 0.25), kk(T, 8, 'wartest'), 90);
    chip('⏳ STUNDEN …', 540, 470, kk(T, 8, 'stunden'), '#f3c63f'); chip('📅 … TAGE', 540, 560, kk(T, 8, 'tage'), '#f3c63f'); },
  // 9: Krokodile im Tümpel
  (T) => { const u = T - S[9].start; const cp = V(-4.6 + Math.min(u, 3.6) * 0.85, -0.6, -1.15); const kl = kk(T, 9, 'lecker', 0.4); poseDino(G.croc, { pos: cp, yaw: Math.PI / 2, swim: 1, paddle: 0.4, T, jaw: 0.5 * kl * (1 - kk(T, 9, 'lecker', 1.2) * 0.5), head: -0.12 * kl, s: 0.9 });
    poseFrog(frog, { pos: SH.clone().add(V(0, BURY, 0)), yaw: 0.35, flat: 1, pitch: 0, T, look: -0.2 }); ripples(SH, T, 0.4, 0.4); ripples(V(cp.x, 0, cp.z), T, 0, 1);
    cm(V(0.75, 0.42, 0.55), V(-1.0, 0.08, -0.85), 44, T); chip('🐊 KROKODILE', 540, 470, kk(T, 9, 'krokodile'), '#e8483b'); chip('😋 FINDEN DICH LECKER', 540, 560, kk(T, 9, 'lecker'), '#e8483b'); },
  // 10: Raue Knochenplatte auf dem Kopf – hart wie Rüstung
  (T) => { const ar = ease(kk(T, 10, 'wächst', WP(10, 'knochenplatte') + 0.5 - WP(10, 'wächst'))); poseFrog(frog, { pos: V(0, 0, 0.25), yaw: 0.2, armor: ar, T });
    around(V(0, 0, 0.3), 1.05, 0.7, 0.72, 0.06, T); const top = frogHead(frog, 0.02, 0.09); ring(top, kk(T, 10, 'knochenplatte') * (T < WP(10, 'ritterrüstung') ? 1 : 0), '#f3c63f', 110); label3('KNOCHENPLATTE', top, kk(T, 10, 'knochenplatte'), -100, -300);
    burst(frogHead(frog, 0.05, 0.12), clamp((T - WP(10, 'hart')) / 0.8), 'KLONK!'); emo('🛡️', frogHead(frog, 0.05, 0.32), kk(T, 10, 'ritterrüstung'), 100); chip('🛡️ HART WIE EINE RÜSTUNG', 540, 470, kk(T, 10, 'ritterrüstung'), '#3ddc84'); },
  // 11: Dino kommt zum Trinken
  (T) => { const u = T - S[11].start; const wT = Math.min(u, 2.1); const dir = V(-0.55, 0, -1).normalize(); const p = V(0.62, 0, 1.55).addScaledVector(dir, wT * 0.55); const dr = ease(clamp((u - 2.0) / 0.6));
    poseDino(BABY, { pos: p, yaw: Math.atan2(dir.x, dir.z), walk: wT * 9, amp: u < 2.1 ? 1 : 0, head: lerp(0.15, 1.05, dr), rear: -0.32 * dr, jaw: 0.05, s: 0.22, T });
    poseFrog(frog, { pos: SH.clone().add(V(0, BURY, 0)), yaw: 0.35, flat: 1, pitch: 0, armor: 1, T, look: 0.15 }); ripples(SH, T, 0.4, 0.4);
    cm(V(-1.0, 0.32, -1.45), V(0.12, 0.08, 0.2), 42, T); chip('🦖 BEUTE IN SICHT', 540, 470, kk(T, 11, 'dinosaurier'), '#f3c63f'); emo('💧', snoutW(BABY).add(V(0, 0.12, 0)), kk(T, 11, 'trinken'), 70); },
  // 12: Angriff aus dem Schlamm – in einem Stück geschluckt
  (T) => { const t0 = WP(12, 'schießt') - 0.1, t1 = WP(12, 'packst'), t2 = WP(12, 'schluckst'); const dp = V(0.4, 0, 0.55); const dirD = V(-0.55, 0, -1).normalize(); const dPos = V(0.62, 0, 1.55).addScaledVector(dirD, 2.1 * 0.55);
    const j = clamp((T - t0) / (t1 - t0)); const fp = SH.clone().lerp(V(0.1, 0, 0.12), ease(j)); const air = T > t0 && T < t1; const yaw = 0.35 + 0.2 * ease(j);
    const lift = air ? 0.12 * Math.sin(Math.PI * j) : 0; poseFrog(frog, { pos: fp.add(V(0, T < t0 ? BURY : lerp(BURY, 0, clamp(j * 2.5)), 0)), yaw, flat: T < t0 ? 1 : 1 - clamp(j * 2), armor: 1, ext: air ? Math.sin(Math.PI * clamp(j * 1.3)) : 0, reach: air ? j : 0, pitch: air ? 0.35 : 0.3, lift: lift + (T > t1 ? 0.04 : 0), jaw: T < t0 ? 0 : T < t1 ? lerp(0.2, 1.0, clamp(j * 3)) : T < t2 ? 0.42 : lerp(0.42, 0.02, clamp((T - t2) / 0.6)), gulp: ease(clamp((T - t2 - 0.3) / 0.7)), T });
    if (T < t1) poseDino(BABY, { pos: dPos, yaw: Math.atan2(dirD.x, dirD.z), head: 1.05 - 0.6 * clamp((T - t0) / 0.3), rear: -0.32 + 0.3 * clamp((T - t0) / 0.3), jaw: 0.05, s: 0.22, T });
    else { const sw = clamp((T - t2 + 0.1) / 0.8); if (sw < 1) { holdDino(BABY, frog, 0.22 * lerp(1, 0.25, sw), T, 1 - sw); BABY.root.position.add(V(0, -0.02 * sw, 0)); } }
    splash(V(SH.x, 0.04, SH.z), (T - t0) * 0.9, 0.55); cm(V(1.45, 0.45, -0.75), V(0.12, 0.1, 0.2), 42, T);
    burst(mouthW(frog).add(V(0, 0.1, 0)), clamp((T - t1) / 0.8), 'SCHNAPP!'); burst(frogHead(frog, 0.0, 0.1), clamp((T - t2 - 0.2) / 0.9), 'GULP!'); flash(clamp(1 - Math.abs(T - t1) / 0.15) * 0.5, '255,255,255'); },
  // 13: Vor 68 Mio. Jahren auf Madagaskar, mitten unter Dinosauriern
  (T) => { const u = T - S[13].start; poseFrog(frog, { pos: V(0.1, 0, 0.7), yaw: -0.7, armor: 1, T, gulp: 0.3 });
    poseDino(CARCH, { pos: V(-14 + u * 1.3, 0, 13), yaw: Math.PI / 2, walk: u * 2.2, amp: 1, s: 0.55, T, head: 0.05 }); poseDino(G.mid2, { pos: V(4 - u * 1.2, 0, 5.5), yaw: -Math.PI / 2, walk: u * 5, amp: 1, s: 0.6, T });
    cm(V(0, 0.28, -0.5), V(0.25, 0.4, 1.8), 44, T); chip('⏳ VOR 68 MIO. JAHREN', 540, 470, kk(T, 13, '68'), '#f3c63f'); chip('🌍 MADAGASKAR', 540, 560, kk(T, 13, 'madagaskar'), '#3ddc84'); chip('🦖 MITTEN UNTER DINOS', 540, 650, kk(T, 13, 'dinosauriern'), '#f3c63f'); },
  // 14: Verwandte: Hornfrösche aus Südamerika
  (T) => { poseFrog(frog, { pos: V(-0.15, 0, 0.2), yaw: 0.45, armor: 1, T }); const kh = kk(T, 14, 'hornfrösche', 0.4); const chomp = Math.max(0, Math.sin((T - WP(14, 'jagen')) * 7)) * (T > WP(14, 'jagen') && T < WP(14, 'jagen') + 0.9 ? 1 : 0);
    poseFrog(horn, { pos: V(0.16, 0, 0.38), yaw: -0.3, s: Math.max(0.01, back(kh)) * 0.34, vis: kh > 0, T, jaw: chomp * 0.7, pitch: 0.2 + chomp * 0.2, lift: chomp * 0.01 });
    around(V(0.0, 0, 0.3), 1.5, 0.15, 0.45, 0.06, T); label3('HORNFROSCH', frogHead(horn, 0.05, 0.12), kh, 140, -220); label3('BEELZEBUFO', frogHead(frog, 0, 0.12), kk(T, 14, 'deine'), -100, -330);
    chip('🧬 NÄCHSTE VERWANDTE', 540, 470, kk(T, 14, 'verwandten'), '#3ddc84'); chip('🌎 SÜDAMERIKA', 540, 560, kk(T, 14, 'südamerika'), '#3ddc84'); chip('✅ JAGEN GENAUSO', 540, 650, kk(T, 14, 'genauso'), '#2fbf5b'); },
  // 15: Nach dem Teufel benannt – Beelzebufo
  (T) => { mood('sunset'); sunAt2(V(0, 0, 0)); const u = T - S[15].start; poseFrog(frog, { pos: V(0, 0, 0.3), yaw: 0.1, armor: 1, T, jaw: 0.06, look: 0.08 * Math.sin(T) });
    around(V(0, 0, 0.32), lerp(1.1, 0.85, ease(u / 4)), 0.35, 0.12, 0.1, T); emo('😈', frogHead(frog, 0.05, 0.33), kk(T, 15, 'teufel'), 110); flash(0.25 * kk(T, 15, 'teufel', 0.3) * (1 - kk(T, 15, 'teufel', 1.5)));
    chip('😈 NACH DEM TEUFEL BENANNT', 540, 470, kk(T, 15, 'teufel'), '#e8483b'); chip('BEELZEBUFO', 540, 560, kk(T, 15, 'beelzebufo'), '#f3c63f'); chip('„TEUFELSFROSCH“', 540, 650, kk(T, 15, 'teufelsfrosch'), '#e8483b'); },
  // 16: Glückwunsch – Teufelsfrosch
  (T) => { const u = T - S[16].start; const cr = Math.max(0, Math.sin(u * 5)) * clamp(u * 2); poseFrog(frog, { pos: V(0, 0, 0.3), yaw: 0.3, armor: 1, T, croak: cr, jaw: 0.0 });
    around(V(0, 0, 0.3), 1.2 - u * 0.05, 0.6 + u * 0.08, 0.32, 0.08, T); cta.style.display = T > WP(16, 'gebaut') ? 'block' : 'none'; chip('🐸 TEUFELSFROSCH', 540, 470, kk(T, 16, 'teufelsfrosch'), '#2fbf5b'); },
];
shots.forEach((f, i) => { shots[i] = T => { stage(i, T); f(T); }; });
