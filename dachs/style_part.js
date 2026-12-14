// ---------- Stil-Test: Anatomie-Labels, Warn-Chip, Röntgen-Ansicht ----------
// Label: dunkle Box mit weißem Rand, dünne Linie zum Körperpunkt, Punkt am Körper
function tag(text, p, k, dx = 0, dy = -160) { if (k <= 0) return; const [x, y] = proj(p); const fs = 42, bw = text.length * fs * 0.7 + 44, bh = 68;
  const bx = clamp(x + dx, bw / 2 + 24, W - bw / 2 - 24), by = clamp(y + dy, 120, H - 120); const e = ease(clamp(k * 1.6)); const ex = lerp(bx, x, e), ey = lerp(by, y, e); const a = clamp(k * 2.5);
  svg.push(`<g opacity="${a.toFixed(2)}"><line x1="${bx}" y1="${by}" x2="${ex}" y2="${ey}" stroke="rgba(0,0,0,0.55)" stroke-width="6"/><line x1="${bx}" y1="${by}" x2="${ex}" y2="${ey}" stroke="#fff" stroke-width="3"/>
    <circle cx="${ex}" cy="${ey}" r="10" fill="#fff" stroke="rgba(0,0,0,0.6)" stroke-width="3" opacity="${e.toFixed(2)}"/><circle cx="${ex}" cy="${ey}" r="4" fill="#e8b020" opacity="${e.toFixed(2)}"/>
    <g transform="translate(${bx},${by}) scale(${back(clamp(k * 1.4))})"><rect x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}" rx="12" fill="#141414" stroke="#fff" stroke-width="3.5"/>
    <text x="0" y="${fs * 0.36}" text-anchor="middle" font-family="M" font-weight="900" font-size="${fs}" fill="#fff" letter-spacing="1">${text}</text></g></g>`); }
// Warn-Chip oben: dunkle Pille, roter Kreis mit "!"
function alertChip(text, k, y = 470) { if (k <= 0) return; const fs = 40, bw = text.length * fs * 0.74 + 120, s = back(k);
  svg.push(`<g transform="translate(540,${y}) scale(${s})"><rect x="${-bw / 2}" y="-38" width="${bw}" height="76" rx="38" fill="#151515" stroke="#e8323c" stroke-width="4"/>
    <circle cx="${-bw / 2 + 42}" cy="0" r="22" fill="#e8323c"/><text x="${-bw / 2 + 42}" y="12" text-anchor="middle" font-family="M" font-weight="900" font-size="34" fill="#fff">!</text>
    <text x="${-bw / 2 + 78}" y="${fs * 0.36}" font-family="M" font-weight="900" font-size="${fs}" fill="#fff" letter-spacing="1">${text}</text></g>`); }
