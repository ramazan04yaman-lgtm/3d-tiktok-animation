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
// Röntgen: Haut wird zur durchscheinenden Hülle, Giftdrüsen + Wirbelsäule sichtbar
const ghostM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(0xdfeaf2) } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 col; varying vec3 n; varying vec3 v; void main(){ float f = 1. - abs(dot(normalize(n), v)); float a = 0.06 + 0.75 * pow(f, 2.2); gl_FragColor = vec4(col * (0.8 + 0.4 * f), a); }' });
const glandM = M(0xd8382a, { roughness: 0.35, emissive: 0x7a1408, emissiveIntensity: 1.2 }), xboneM = M(0xf4efe4, { roughness: 0.5, emissive: 0x403c36 });
const XR = (() => { const g = new THREE.Group(); BAS.headIn.add(g); g.visible = false;
  for (const s of [-1, 1]) { const gl = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), glandM); gl.scale.set(0.12, 0.09, 0.2); gl.position.set(s * 0.19, -0.03, -0.12); g.add(gl);
    const a = V(s * 0.17, -0.04, 0.03), b = V(s * 0.14, -0.05, 0.44), d = b.clone().sub(a); const du = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, d.length(), 8), glandM); du.position.copy(a).addScaledVector(d, 0.5); du.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(du); }
  // Schädel angedeutet
  const sk = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), xboneM); sk.scale.set(0.17, 0.11, 0.3); sk.position.set(0, 0.06, 0.02); g.add(sk);
  const sn = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), xboneM); sn.scale.set(0.1, 0.06, 0.25); sn.position.set(0, 0.0, 0.42); g.add(sn);
  const sp = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), xboneM, 80); sp.frustumCulled = false; scene.add(sp); sp.visible = false; g.userData.spine = sp; return g; })();
function xray(on) { BAS.root.traverse(m => { if (!m.isMesh || XR.children.includes(m) || BAS.fangs.includes(m)) return; if (m.userData.om === undefined) m.userData.om = m.material; if (m.isInstancedMesh) { m.visible = !on; return; } m.material = on ? ghostM : m.userData.om; });
  XR.visible = on; const sp = XR.userData.spine; sp.visible = on; if (!on) return; const m4 = new THREE.Matrix4(); BAS.root.updateMatrixWorld(true);
  for (let i = 0; i < 80; i++) { const u = 0.08 + 0.8 * i / 79; const p = snW(BAS, u); const s = BAS.r * 0.32 * (u < 0.3 ? 0.5 + u / 0.6 : 1); m4.compose(p, new THREE.Quaternion(), V(s, s, s * 1.3)); sp.setMatrixAt(i, m4); } sp.instanceMatrix.needsUpdate = true; }
const shots0 = shots.slice();
// Basilisk in voller Größe
const BIG = (T, opt = {}) => { const L = 8; poseSnake(BAS, Object.assign({ pos: HB, yaw: 0, T, ph: T * 1.2, amp: 0.35, L, r: L * 0.034, rise: 0.09 * L + 0.12, armor: 0.25, crown: 1, tongue: Math.max(0, Math.sin(T * 3.1)) > 0.6 ? 1 : 0 }, opt)); };
const eyeW = s => BAS.eyes[s].getWorldPosition(V(0, 0, 0));
shots[0] = (T) => { stage(0, T); xray(false); BIG(T, { jaw: 0.1, look: 0.15 }); const k = clamp((T - S[0].start) / 5.5); walkMg(V(5.5, 0, 28.5), V(3.4, 0, 25.4), ease(k), { head: 0.1 });
  shoot(frame([snHeadW(BAS), snW(BAS, 0.8), snW(BAS, 0.8).setY(0), ...mgPts()], dirA(2.35, 0.1), 30, 1.2)); alertChip('SCHLANGENJÄGER', clamp((T - S[0].start - 0.3) / 0.3)); tag('MUNGO', MG.root.position.clone().add(V(0, 0.5, 0)), clamp((T - S[0].start - 1) / 0.5), 150, -260); };
shots[1] = (T) => { stage(1, T); xray(false); BIG(T, { jaw: 0.55, look: -0.1, tongue: 0 }); MGo({ pos: HB.clone().add(V(0.6, 0, 3.5)), yaw: Math.PI + 0.2, head: 0.05 });
  const h = snHeadW(BAS); SUBJ = [h]; shoot(frame([h, snMouthW(BAS), snW(BAS, 0.9), h.clone().add(V(0, 0.5, 0))], dirA(0.75, -0.02), 30, 1.35), 30); BOK = 0.7;
  tag('GIFTZÄHNE', BAS.fangs[1].getWorldPosition(V(0, 0, 0)), clamp((T - S[1].start - 0.3) / 0.5), 200, 260); tag('SCHLITZPUPILLE', eyeW(1), clamp((T - S[1].start - 1.2) / 0.5), 60, -300); };
shots[2] = (T) => { stage(2, T); BIG(T, { jaw: 0.35, look: -0.1, tongue: 0 }); xray(true); FILT = 'saturate(0.5) brightness(0.85) contrast(1.1)';
  const h = snHeadW(BAS); SUBJ = [h]; shoot(frame([h, snMouthW(BAS), snW(BAS, 0.88), h.clone().add(V(0, 0.4, 0))], dirA(1.3, 0.12), 30, 1.3), 30); BOK = 0.5;
  tag('GIFTDRÜSE', XR.children[2].getWorldPosition(V(0, 0, 0)), clamp((T - S[2].start - 0.3) / 0.5), -150, -330); tag('GIFTKANAL', XR.children[3].getWorldPosition(V(0, 0, 0)), clamp((T - S[2].start - 1.0) / 0.5), 160, 300); };
shots[3] = (T) => { stage(3, T); xray(false); BIG(T, { jaw: 0.1 }); MG.mat.bumpScale = 0.5; const p = V(3.0, 0, 26.6); MGo({ pos: p, yaw: Math.PI + 0.5, head: 0.15, headY: 0.2, T });
  shoot(frame([...mgPts(), p.clone().add(V(0, 0.7, 0))], dirA(-1.4, 0.12), 30, 1.3), 30); BOK = 0.8; alertChip('FAST IMMUN', clamp((T - S[3].start - 0.2) / 0.3));
  tag('DICKES FELL', MG.root.position.clone().add(V(0, 0.45, 0)), clamp((T - S[3].start - 0.6) / 0.5), -180, 300); tag('BLITZ-REFLEXE', snoutW(MG), clamp((T - S[3].start - 1.3) / 0.5), 160, -220); };
for (let i = 4; i < shots.length; i++) shots[i] = (T) => { xray(false); shots0[i](T); };
