// "Wenn … du den Vogel Roch baust" – komplett prozedurale 3D-Szene (Three.js)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const W = 1080, H = 1920;
const TL = await (await fetch('build/timeline.json')).json();
const S = TL.sentences;

// ---------- Helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
function vnoise(x, y, z) { const h = (i, j, k) => { let n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); }; const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf); const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h(xi, yi, zi), h(xi + 1, yi, zi), u), L(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v), L(L(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), L(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w); }
function fbm(x, y, z, o = 4) { let a = 0.5, f = 1, t = 0; for (let i = 0; i < o; i++) { t += a * vnoise(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return t; }
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const norm = s => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
function WT(i, pre, n = 0) {
  let c = 0; for (const w of S[i].words) if (norm(w.w).startsWith(pre)) { if (c++ === n) return w.s; }
  console.warn('word not found', i, pre); return S[i].start;
}
const END = i => S[i].end;

// ---------- Renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Number(new URLSearchParams(location.search).get('pr') || 0.6)); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 1200);
// Umgebungsverschattung: dunklere Falten, Achseln, Maulinneres -> mehr Tiefe
const composer = new EffectComposer(renderer); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, W, H); gtao.blendIntensity = 0.9;
gtao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.6, thickness: 1.2, scale: 1.25, samples: 12 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
composer.addPass(gtao);
// Tiefenunschärfe für Nahaufnahmen (Fokus folgt dem Blickpunkt der Kamera)
const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: 0.00022, maxblur: 0.0065 }); composer.addPass(bokeh);
composer.addPass(new OutputPass());
// Color Grading: mehr Kontrast, warme Lichter, kühlere Schatten, Vignette
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uVig: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uVig; varying vec2 vUv;
  void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(c, c * vec3(0.96, 0.99, 1.05), smoothstep(0.5, 0.0, l)); c = mix(c, c * vec3(1.05, 1.0, 0.93), smoothstep(0.45, 1.0, l));
    c = (c - 0.5) * 1.09 + 0.5; l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, 1.1);
    vec2 d = vUv - 0.5; d.x *= 0.5625; float v = smoothstep(0.75, 0.3, length(d) * 1.3); c *= mix(1.0, mix(0.84, 1.0, v), uVig);
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }` }); composer.addPass(grade);

const hemi = new THREE.HemisphereLight(0xf3ede2, 0x4a5a2c, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd9a6, 3.1); // warme, tief stehende Sonne
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
function sunAt(p) { sun.position.copy(p).add(V(-26, 21, 24)); sun.target.position.copy(p); }

// ---------- Texturen ----------
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); } return t;
}
const grassTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#34491c'; g.fillRect(0, 0, w, h); const r = rng(3);
  for (let i = 0; i < 26000; i++) { const v = r(); g.strokeStyle = v < .3 ? '#26391a' : v < .6 ? '#4a6528' : v < .85 ? '#3c5420' : '#5d7a33'; g.lineWidth = 0.6 + r() * 1.2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y - 4 - r() * 8); g.stroke(); }
  for (let i = 0; i < 25; i++) { g.fillStyle = 'rgba(70,60,35,0.18)'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 30, 6 + r() * 15, r() * 3, 0, 7); g.fill(); }
}, 90);
const [scaleTex, scaleColTex] = (() => {
  const S = 1024, cell = 64, G = S / cell; const r = rng(77); const pts = []; const grid = Array.from({ length: G * G }, () => []);
  const wrapD = d => d > S / 2 ? d - S : d < -S / 2 ? d + S : d;
  for (let k = 0; k < 80000 && pts.length < 2600; k++) {
    const x = r() * S, y = r() * S; const band = 0.5 + 0.5 * Math.sin(y / S * Math.PI * 4 + Math.sin(x / S * Math.PI * 2) * 1.5);
    const rad = 6 + band * 10 * r() + (r() < 0.06 ? 8 : 0); const gx = Math.floor(x / cell), gy = Math.floor(y / cell); let ok = true;
    for (let dx = -1; dx <= 1 && ok; dx++) for (let dy = -1; dy <= 1 && ok; dy++) for (const q of grid[((gy + dy + G) % G) * G + ((gx + dx + G) % G)]) {
      const ddx = wrapD(q[0] - x), ddy = wrapD(q[1] - y); if (ddx * ddx + ddy * ddy < Math.pow((q[2] + rad) * 0.85, 2)) { ok = false; break; } }
    if (!ok) continue; const q = [x, y, rad, r()]; pts.push(q); grid[gy * G + gx].push(q);
  }
  const hc = document.createElement('canvas'), cc = document.createElement('canvas'); hc.width = hc.height = cc.width = cc.height = S;
  const hi = hc.getContext('2d').createImageData(S, S), ci = cc.getContext('2d').createImageData(S, S); const H = hi.data, C = ci.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell); let f1 = 1e9, f2 = 1e9, best = null, bd = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const q of grid[((gy + dy + G) % G) * G + ((gx + dx + G) % G)]) {
      const ddx = wrapD(q[0] - x), ddy = wrapD(q[1] - y); const dist = Math.sqrt(ddx * ddx + ddy * ddy); const d = dist - q[2] * 0.6;
      if (d < f1) { f2 = f1; f1 = d; best = q; bd = dist; } else if (d < f2) f2 = d; }
    const groove = Math.min(1, (f2 - f1) / 3.2); const dome = Math.max(0, 1 - Math.pow(bd / (best[2] * 1.7), 2));
    const i = (y * S + x) * 4; const hv = 30 + 210 * groove * (0.5 + 0.5 * dome); H[i] = H[i + 1] = H[i + 2] = hv; H[i + 3] = 255;
    const L = (0.8 + 0.2 * best[3]) * (0.5 + 0.5 * groove) * (0.94 + 0.06 * dome) * 255; C[i] = L; C[i + 1] = L * 0.965; C[i + 2] = L * 0.92; C[i + 3] = 255;
  }
  hc.getContext('2d').putImageData(hi, 0, 0); cc.getContext('2d').putImageData(ci, 0, 0);
  const th = new THREE.CanvasTexture(hc), tc = new THREE.CanvasTexture(cc); tc.colorSpace = THREE.SRGBColorSpace;
  for (const t of [th, tc]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; } return [th, tc];
})();
const dotTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

// ---------- Himmel / Landschaft ----------
const skyU = { top: { value: new THREE.Color(0x9fb7cf) }, hor: { value: new THREE.Color(0xf2e3cc) } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 top,hor; varying vec3 p; void main(){float h=clamp(normalize(p).y*2.0,0.,1.); gl_FragColor=vec4(mix(hor,top,pow(h,0.6)),1.);}'
})); scene.add(sky);
scene.fog = new THREE.Fog(0xe9e0cf, 40, 320);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0xffffff, map: grassTex, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const world = new THREE.Group(); scene.add(world);
let GRASS = null; const GRASS_BASE = []; let grassHidden = new Set();
function hideNearGrass() { // Halme direkt vor der Linse ausblenden (sonst wirken sie wie riesige Stacheln)
  if (!GRASS || !GRASS.visible) return; const c = camera.position, P = new THREE.Vector3(), Z = new THREE.Matrix4().makeScale(0, 0, 0); const now = new Set();
  if (c.y < 3) for (let i = 0; i < GRASS_BASE.length; i++) { const e = GRASS_BASE[i].elements; const dx = e[12] - c.x, dz = e[14] - c.z; if (dx * dx + dz * dz < 4.0) now.add(i); }
  for (const i of grassHidden) if (!now.has(i)) GRASS.setMatrixAt(i, GRASS_BASE[i]); for (const i of now) GRASS.setMatrixAt(i, Z);
  grassHidden = now; GRASS.instanceMatrix.needsUpdate = true; }
{
  const r = rng(42);
  // Grashalme (instanziert) um den Drehort
  const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.018, 0, 0, 0.018, 0, 0, -0.012, 0.13, 0.025, 0.012, 0.13, 0.025, 0.0, 0.27, 0.07], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const bm = new THREE.MeshStandardMaterial({ color: 0x4b6a26, side: THREE.DoubleSide, roughness: 0.85 });
  const N = 42000; const im = new THREE.InstancedMesh(blade, bm, N); const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const col = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 34; const x = Math.cos(a) * d, z = Math.sin(a) * d + 4;
    q.setFromEuler(new THREE.Euler((r() - .5) * 0.5, r() * 6.3, (r() - .5) * 0.5)); const s = 0.6 + r() * 1.1;
    m4.compose(V(x, 0, z), q, V(s, s * (0.7 + r() * 0.8), s)); im.setMatrixAt(i, m4);
    col.setHSL(0.22 + r() * 0.05, 0.4, 0.2 + r() * 0.15); im.setColorAt(i, col); GRASS_BASE.push(m4.clone());
  }
  im.receiveShadow = true; world.add(im); GRASS = im;
  // Araukarien (wie Etagenbäume)
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x5b4632, roughness: 0.9 });
  const leafM = new THREE.MeshStandardMaterial({ color: 0x46613a, roughness: 0.8 });
  const leafM2 = new THREE.MeshStandardMaterial({ color: 0x55703f, roughness: 0.8 });
  // Nadelbäume: Stamm + dunkler Kern + viele hängende Nadelzweige (instanziert)
  const needleTex = canvasTex(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const rr = rng(11); g.strokeStyle = '#3b2e20'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 64); g.lineTo(250, 64); g.stroke();
    for (let x = 4; x < 250; x += 2.2) { const W = 58 * Math.pow(Math.sin(Math.PI * Math.min(1, x / 240) * 0.5 + 0.2), 1.2) * (1 - x / 300); for (const sg of [-1, 1]) for (let k = 0; k < 2; k++) {
      const L = W * (0.55 + rr() * 0.45); g.strokeStyle = ['#203a1c', '#2c4a22', '#36592a', '#476b33'][(rr() * 4) | 0]; g.lineWidth = 1.2 + rr() * 1.3; g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 6 + rr() * 8, 64 + sg * L); g.stroke(); } } });
  const needleM = new THREE.MeshStandardMaterial({ map: needleTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85 });
  const coreM = new THREE.MeshStandardMaterial({ color: 0x23361e, roughness: 0.95 });
  const branchG = new THREE.PlaneGeometry(1, 0.5, 6, 1); branchG.translate(0.5, 0, 0); branchG.rotateX(-Math.PI / 2); { const p = branchG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, -0.35 * x * x); } branchG.computeVertexNormals(); }
  const branchMs = []; const r2 = rng(4242);
  const tree = (x, z, h) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * h / 10, 0.3 * h / 10, h, 9), trunkM); tr.position.y = h / 2; tr.castShadow = true; g.add(tr);
    const core = new THREE.Mesh(new THREE.ConeGeometry(h / 11, h * 0.72, 10), coreM); core.position.y = h * 0.62; core.castShadow = true; g.add(core);
    { const n0 = 4 + (r() * 4 | 0); for (let k = 0; k < n0; k++) r(); } // alte Zufallsfolge beibehalten (Farne/Stämme bleiben an ihrem Platz)
    const tiers = 11 + (r2() * 4 | 0);
    for (let k = 0; k < tiers; k++) { const f = k / tiers; const y = h * (0.28 + 0.72 * f); const len = (1 - f) * h / 4.2 + 0.5; const nb = 6 + (r2() * 3 | 0);
      for (let j = 0; j < nb; j++) { const yaw = j / nb * Math.PI * 2 + r2() * 0.6 + k; const droop = 0.15 + r2() * 0.35;
        const m4 = new THREE.Matrix4().compose(V(x, y + (r2() - .5) * 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, -droop, 'YXZ')), V(len * (0.8 + r2() * 0.4), 1, len * 0.5)); branchMs.push(m4); } }
    world.add(g);
  };
  for (let i = 0; i < 90; i++) { const a = r() * Math.PI * 2, d = 26 + r() * 150; tree(Math.cos(a) * d, Math.sin(a) * d, 9 + r() * 12); }
  { const im = new THREE.InstancedMesh(branchG, needleM, branchMs.length); branchMs.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = true; im.receiveShadow = true; world.add(im); }
  // Büsche / Farne
  const frondTex = canvasTex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#3d5a22'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 32); g.lineTo(250, 32); g.stroke();
    for (let x = 6; x < 246; x += 7) { const L = 28 * Math.sin(Math.PI * x / 256) + 3; for (const sg of [-1, 1]) { const gr = g.createLinearGradient(x, 32, x + 6, 32 + sg * L); gr.addColorStop(0, '#47672a'); gr.addColorStop(1, '#6f8f3c'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, 32); g.quadraticCurveTo(x + 8, 32 + sg * L * 0.6, x + 4, 32 + sg * L); g.quadraticCurveTo(x + 1, 32 + sg * L * 0.5, x, 32); g.fill(); } } });
  const frondM = new THREE.MeshStandardMaterial({ map: frondTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 });
  const frondGeo = (len, arch) => { const g = new THREE.PlaneGeometry(1, 0.26, 10, 1); g.translate(0.5, 0, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * len, (arch * x - (arch + 0.35) * x * x) * len + Math.abs(y) * 0.15 * len, y * len); } g.computeVertexNormals(); return g; };
  const fg1 = frondGeo(1, 0.8), fg2 = frondGeo(1, 0.4);
  const fern = (x, z, sc) => { const gr = new THREE.Group(); gr.position.set(x, 0, z); const n = 7 + (r() * 4 | 0); for (let k = 0; k < n; k++) { const f = new THREE.Mesh(r() < .5 ? fg1 : fg2, frondM); f.rotation.y = k / n * Math.PI * 2 + r() * 0.4; f.scale.setScalar(sc * (0.75 + r() * 0.4)); f.castShadow = true; gr.add(f); } world.add(gr); };
  for (let i = 0; i < 140; i++) { const a = r() * Math.PI * 2, d = 11 + r() * 45; fern(Math.cos(a) * d, Math.sin(a) * d, 0.7 + r() * 0.9); }
  const palmTrunkM = new THREE.MeshStandardMaterial({ color: 0x6a553d, roughness: 0.9, bumpMap: scaleTex, bumpScale: 1.5 });
  const palm = (x, z, h) => { const gr = new THREE.Group(); gr.position.set(x, 0, z); const bend = (r() - .5) * 0.25; let top = V(0, 0, 0);
    for (let k = 0; k < 8; k++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, h / 8 + 0.05, 10), palmTrunkM); const y = (k + 0.5) * h / 8; seg.position.set(bend * y * y / h, y, 0); seg.rotation.z = -bend * 2 * y / h; seg.castShadow = true; gr.add(seg); top = V(bend * h, h, 0); }
    for (let k = 0; k < 10; k++) { const f = new THREE.Mesh(fg2, frondM); f.position.copy(top); f.rotation.y = k / 10 * Math.PI * 2; f.scale.setScalar(3.2 + r()); f.castShadow = true; gr.add(f); } world.add(gr); };
  for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = 24 + r() * 70; palm(Math.cos(a) * d, Math.sin(a) * d, 6 + r() * 5); }
  const logM = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.95, bumpMap: scaleTex, bumpScale: 2 });
  for (let i = 0; i < 7; i++) { const a = r() * Math.PI * 2, d = 14 + r() * 30; const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.3 + r() * 0.15, 0.36 + r() * 0.15, 6 + r() * 5, 16), logM); lg.rotation.z = Math.PI / 2; lg.rotation.y = r() * 3; lg.position.set(Math.cos(a) * d, 0.32, Math.sin(a) * d); lg.castShadow = lg.receiveShadow = true; world.add(lg); }
  // Berge
  const mm = new THREE.MeshStandardMaterial({ color: 0x75866c, roughness: 1 });
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 330 + r() * 150; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mm); m.scale.set(90 + r() * 90, 18 + r() * 30, 70 + r() * 60); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); world.add(m); }
  // See
  const lake = new THREE.Mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshStandardMaterial({ color: 0x8aa3ae, roughness: 0.08, metalness: 0.35 })); lake.rotation.x = -Math.PI / 2; lake.position.set(-50, 0.03, 45); lake.scale.y = 0.6; world.add(lake); const lake2 = lake.clone(); lake2.position.set(10, 0.03, -70); lake2.scale.set(2.4, 1.0, 1); world.add(lake2);
  // Wolken
  const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xc4cbd1, transparent: true, opacity: 0.7, fog: false });
  for (let i = 0; i < 24; i++) { const g = new THREE.Group(); const a = r() * Math.PI * 2, d = 260 + r() * 200; g.position.set(Math.cos(a) * d, 70 + r() * 70, Math.sin(a) * d);
    for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(10 + r() * 12, 10, 8), cm); c.position.set((r() - .5) * 40, (r() - .5) * 5, (r() - .5) * 15); c.scale.y = 0.45; g.add(c); } world.add(g); }
  // Felsen
  const rockM = new THREE.MeshStandardMaterial({ color: 0x6f7a5c, roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.6 });
  for (let i = 0; i < 25; i++) { const a = r() * Math.PI * 2, d = 14 + r() * 40; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + r() * 1.2, 3), rockM); m.position.set(Math.cos(a) * d, 0.1, Math.sin(a) * d); m.castShadow = true; world.add(m); }
}

// ---------- Outline-Material ----------
function outlineMat(color, o = 0.06) {
  const u = { uO: { value: o }, uA: { value: 0 } };
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, transparent: true, depthWrite: false });
  m.onBeforeCompile = sh => { sh.uniforms.uO = u.uO; sh.uniforms.uA = u.uA; sh.vertexShader = 'uniform float uO;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal*uO;');
    sh.fragmentShader = 'uniform float uA;\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, uA );'); };
  m.userData.u = u; return m;
}

// ---------- Haut ----------
const BACK = new THREE.Color(0xae8a60), BELLY = new THREE.Color(0xeadbbb), STRIPE = new THREE.Color(0x7d5a3a);
function skinColor(ny, z, c, x = 0, y = 0) {
  const k = clamp((ny + 0.25) / 0.9); c.copy(BELLY).lerp(BACK, k);
  if (ny > 0.15 && Math.sin(z * 2.6 + Math.sin(z * 0.7) * 1.2) > 0.55) c.lerp(STRIPE, 0.22 * clamp((ny - 0.15) * 3));
  const n = Math.sin(x * 7.1 + z * 3.3) * Math.sin(y * 5.7 - z * 4.1) + 0.5 * Math.sin(x * 13 + y * 11 + z * 9);
  c.multiplyScalar(0.93 + 0.07 * n); if (ny > 0.3 && n > 0.95) c.lerp(STRIPE, 0.22);
  return c;
}
let COLB = 0; function colorize(geo, zOff = 0, us = 1.3, vs = 0.8) {
  geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal; const cols = new Float32Array(p.count * 3); const c = new THREE.Color();
  if (geo.attributes.uv && (us !== 1 || vs !== 1)) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * us, uv.getY(i) * vs); }
  for (let i = 0; i < p.count; i++) { skinColor(Math.min(1, n.getY(i) * (1 - COLB * 0.5) + COLB), p.getZ(i) + zOff, c, p.getX(i), p.getY(i)); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); return geo;
}
function colorFlat(geo, ny = 0.75) { colorize(geo); const col = geo.attributes.color, p = geo.attributes.position; const c = new THREE.Color(); for (let i = 0; i < col.count; i++) { skinColor(ny, 4 + p.getZ(i), c, p.getX(i), p.getY(i)); col.setXYZ(i, c.r, c.g, c.b); } return geo; }
const skinM = new THREE.MeshStandardMaterial({ vertexColors: true, map: scaleColTex, roughness: 0.48, bumpMap: scaleTex, bumpScale: 2.6 });
const skinVar = sh => { sh.fragmentShader = sh.fragmentShader
  .replace('#include <bumpmap_pars_fragment>', 'float gFine = 0.0;\nvec4 scaleSample(sampler2D t, vec2 uv) { vec4 a = texture2D(t, uv), b = texture2D(t, uv * 2.6 + vec2(0.37, 0.11)), c = texture2D(t, uv * 1.6 + vec2(0.71, 0.29)); return gFine < 0.5 ? mix(a, c, gFine * 2.0) : mix(c, b, gFine * 2.0 - 1.0); }\n' + THREE.ShaderChunk.bumpmap_pars_fragment.replaceAll('texture2D( bumpMap,', 'scaleSample( bumpMap,'))
  .replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment.replace('texture2D( map,', 'scaleSample( map,'))
  .replace('void main() {', 'void main() {\n  gFine = smoothstep(0.30, 0.70, dot(vColor.rgb, vec3(0.333)));'); };
skinM.onBeforeCompile = skinVar; skinM.customProgramCacheKey = () => 'skinVar';
const cheekM = skinM.clone(); cheekM.side = THREE.DoubleSide; cheekM.onBeforeCompile = skinVar; cheekM.customProgramCacheKey = () => 'skinVar2';
const scuteM = new THREE.MeshStandardMaterial({ color: 0x5f3f25, roughness: 0.6, bumpMap: scaleTex, bumpScale: 1.0 });
const clawM = new THREE.MeshStandardMaterial({ color: 0x2b2520, roughness: 0.35 });
const toothM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.22, sheen: 0.3, sheenColor: new THREE.Color(0xfff2d8) }); // Zahnschmelz-Glanz
const pinkM = new THREE.MeshStandardMaterial({ color: 0xc4566a, roughness: 0.5 });
const tongueM = new THREE.MeshStandardMaterial({ color: 0xd06a78, roughness: 0.45, bumpMap: scaleTex, bumpScale: 0.3 });
const throatM = new THREE.MeshStandardMaterial({ color: 0x2a0b0e, roughness: 0.9 });
const boneM = new THREE.MeshStandardMaterial({ color: 0xf1e9d6, roughness: 0.55 });
const skullBoneM = new THREE.MeshStandardMaterial({ color: 0xf1e9d6, roughness: 0.5, transparent: true, opacity: 0.9 }); // Röntgen: Zahnwurzeln sichtbar
const holeM = new THREE.MeshBasicMaterial({ color: 0x15100c });
const muscleTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8f1f22'; g.fillRect(0, 0, w, h); const r = rng(9);
  for (let i = 0; i < 900; i++) { const x = r() * w; g.strokeStyle = r() < 0.5 ? 'rgba(60,8,12,0.55)' : 'rgba(205,85,80,0.45)'; g.lineWidth = 0.8 + r() * 2.2; g.beginPath(); g.moveTo(x, -5); g.bezierCurveTo(x + (r() - .5) * 14, h * 0.33, x + (r() - .5) * 14, h * 0.66, x + (r() - .5) * 10, h + 5); g.stroke(); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(235,215,200,0.85)'); gr.addColorStop(0.1, 'rgba(235,215,200,0)'); gr.addColorStop(0.9, 'rgba(235,215,200,0)'); gr.addColorStop(1, 'rgba(235,215,200,0.85)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const muscleM = new THREE.MeshPhysicalMaterial({ map: muscleTex, bumpMap: muscleTex, bumpScale: 2.2, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, emissive: 0x1a0003 }); // Muskelfasern + Sehnen an den Enden
const darkM = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.3 });

// Loft entlang einer Wirbelsäule: keys [z, y, rx, ry]
const KEYS = [[-7.6, 2.15, 0.025, 0.03], [-6.6, 2.32, 0.08, 0.1], [-5.5, 2.5, 0.15, 0.2], [-4.3, 2.68, 0.25, 0.33], [-3.0, 2.86, 0.38, 0.49], [-1.8, 3.0, 0.54, 0.67], [-0.6, 3.08, 0.72, 0.88],
  [0.4, 3.0, 0.92, 1.14], [1.3, 2.88, 0.95, 1.2], [2.1, 3.02, 0.84, 1.06], [2.75, 3.3, 0.72, 0.9], [3.2, 3.6, 0.62, 0.78], [3.55, 3.84, 0.55, 0.68]];
function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
function sampleKeys(u) { const n = KEYS.length - 1; const f = u * n; const i = Math.min(n - 1, Math.floor(f)); const t = f - i;
  const k = j => KEYS[Math.max(0, Math.min(n, j))]; return [0, 1, 2, 3].map(c => cr(k(i - 1)[c], k(i)[c], k(i + 1)[c], k(i + 2)[c], t)); }
const RINGS = 90, SIDES = 28;
function makeLoft() {
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(RINGS * SIDES * 3), uv = new Float32Array(RINGS * SIDES * 2); const idx = [];
  for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES, c = a + SIDES, d = b + SIDES; idx.push(a, c, b, b, c, d); }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) { uv[(i * SIDES + j) * 2] = i / RINGS * 5.5; uv[(i * SIDES + j) * 2 + 1] = j / SIDES * 1.7; }
  g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3)); return g;
}
function updateLoft(g, { tail = 1, sway = 0, droop = 0, t = 0, breath = 0 }) {
  const pos = g.attributes.position.array; const cs = [];
  for (let i = 0; i < RINGS; i++) { let [z, y, rx, ry] = sampleKeys(i / (RINGS - 1)); let x = 0;
    const bf = 1 + breath * 0.028 * Math.sin(t * 1.6) * Math.exp(-Math.pow((z - 1.0) / 0.9, 2)); rx *= bf; ry *= bf; // Atmung: Brustkorb hebt sich
    if (z < 0) { const d = -z * tail; z = -d; x = sway * Math.pow(d / 7, 1.8) * 1.2 + 0.14 * Math.sin(t * 1.9 - d * 0.55) * Math.pow(d / 7, 1.5); y -= droop * Math.pow(d / 7, 2) * 0.8 - 0.05 * Math.sin(t * 1.4 - d * 0.5) * d / 7; rx *= lerp(1, 1.12, clamp((tail - 1) * 3)); ry *= lerp(1, 1.12, clamp((tail - 1) * 3)); }
    cs.push([V(x, y, z), rx, ry]); }
  const up = V(0, 1, 0); const n = g.attributes.color.array; const c = new THREE.Color();
  for (let i = 0; i < RINGS; i++) {
    const [p, rx, ry] = cs[i]; const tg = cs[Math.min(RINGS - 1, i + 1)][0].clone().sub(cs[Math.max(0, i - 1)][0]).normalize();
    const side = tg.clone().cross(up).normalize(); const u2 = side.clone().cross(tg).normalize();
    for (let j = 0; j < SIDES; j++) { const a = j / SIDES * Math.PI * 2; const ca = Math.cos(a), sa = Math.sin(a);
      const zz = p.z; const nf = Math.exp(-Math.pow((zz - 2.75) / 0.55, 2)) * 0.028 * Math.pow(0.5 + 0.5 * Math.sin(zz * 34 + ca * 2), 2); // Halsfalten
      const bf2 = sa < -0.45 && zz > -1.2 && zz < 2.2 ? 0.016 * (-sa - 0.45) * 1.8 * Math.max(0, Math.sin(zz * 21)) : 0; // Bauchschuppen-Rillen
      const mult = 1 + nf + bf2;
      const yy = sa < 0 ? sa * 1.0 : sa; const q = p.clone().addScaledVector(side, ca * rx * mult).addScaledVector(u2, yy * ry * mult); const k = (i * SIDES + j) * 3;
      pos[k] = q.x; pos[k + 1] = q.y; pos[k + 2] = q.z; skinColor(sa * 0.95, q.z, c); n[k] = c.r; n[k + 1] = c.g; n[k + 2] = c.b; }
  }
  g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
  const sc = g.userData.scutes; if (sc) { // Rückenschuppen-Reihen (echte 3D-Höcker) folgen dem Körper
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), P = V(0, 0, 0); let n = 0;
    for (let i = 6; i < RINGS - 10; i++) for (const dj of [0, -3, 3]) { if (dj && i % 2) continue; const j = SIDES / 4 + dj; const k = (i * SIDES + j) * 3; P.set(pos[k], pos[k + 1], pos[k + 2]);
      const ry = cs[i][2]; const sz = (dj ? 0.035 : 0.06) * Math.min(1, 0.25 + ry) * (0.85 + 0.3 * Math.abs(Math.sin(i * 12.9898)));
      const tg = cs[Math.min(RINGS - 1, i + 1)][0].clone().sub(cs[Math.max(0, i - 1)][0]).normalize(); q.setFromUnitVectors(V(0, 0, 1), tg);
      m4.compose(P, q, V(sz * 0.8, sz * 0.55, sz * 1.3)); sc.setMatrixAt(n++, m4); }
    sc.count = n; sc.instanceMatrix.needsUpdate = true; }
}
// ---------- Kopf: Loft mit Superellipsen-Querschnitten (exakte Oberflächenfunktion) ----------
const SE = 2.15; // Superellipsen-Exponent: etwas kantiger, knöcherner Querschnitt
const sgnPow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
function headProf(upper, t) {
  let z, w, top, bot;
  if (upper) {
    z = lerp(-0.18, 1.62, t);
    w = t < 0.3 ? lerp(0.56, 0.44, t / 0.3) : t < 0.55 ? lerp(0.44, 0.35, (t - 0.3) / 0.25) : lerp(0.35, 0.31, (t - 0.55) / 0.45);
    top = t < 0.25 ? lerp(0.72, 0.6, t / 0.25) : lerp(0.6, 0.4, Math.pow((t - 0.25) / 0.75, 0.8));
    if (t > 0.42 && t < 0.9) top += 0.01 * Math.max(0, Math.sin((t - 0.42) * 42)); // raue Nasenknochen
    bot = 0.075;
  } else {
    z = lerp(-0.1, 1.67, t);
    w = lerp(0.52, 0.3, Math.pow(t, 0.9));
    top = 0.06;
    bot = t < 0.2 ? lerp(0.38, 0.46, t / 0.2) : lerp(0.46, 0.27, (t - 0.2) / 0.8); // massiver, tiefer Unterkiefer
  }
  const eb = t < 0.13 ? Math.sqrt(1 - Math.pow((0.13 - t) / 0.13, 2)) : 1;
  const ef = t > 0.84 ? Math.pow(Math.max(0, 1 - Math.pow((t - 0.84) / 0.16, 2)), 0.42) : 1; // stumpfe, kräftige Schnauze
  const e = eb * ef; return { z, w: w * e, top: top * e, bot: bot * e };
}
function headSurf(upper, t, phi, k = 1) {
  const p = headProf(upper, t); const c = Math.cos(phi), s = Math.sin(phi);
  return V(p.w * sgnPow(c, 2 / SE) * k, (s > 0 ? p.top : p.bot) * sgnPow(s, 2 / SE) * k, p.z);
}
function headNormal(upper, t, phi) { const p = headProf(upper, t); const q = headSurf(upper, t, phi); const h = q.y > 0 ? p.top : p.bot;
  return V(q.x / Math.max(1e-3, p.w * p.w), q.y / Math.max(1e-3, h * h), 0).normalize(); }
const MOUTH = new THREE.Color(0xb34e60), HEADTOP = new THREE.Color(0x7a5537);
function headGeo(upper) {
  const R = 56, SD = 40; const pos = [], idx = [], uv = [];
  for (let i = 0; i < R; i++) { const t = i / (R - 1); for (let j = 0; j < SD; j++) { const q = headSurf(upper, t, j / SD * Math.PI * 2); pos.push(q.x, q.y, q.z); uv.push(t * 1.1, j / SD * 1.1); } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  colorize(g, 4, 1, 1); const n = g.attributes.normal, col = g.attributes.color; const c = new THREE.Color();
  for (let i = 0; i < n.count; i++) { const ny = n.getY(i); const m = upper ? clamp((-ny - 0.55) * 4) : clamp((ny - 0.55) * 4);
    if (m > 0) { c.setRGB(col.getX(i), col.getY(i), col.getZ(i)).lerp(MOUTH, m); col.setXYZ(i, c.r, c.g, c.b); }
    if (upper && ny > 0.5) { c.setRGB(col.getX(i), col.getY(i), col.getZ(i)).lerp(HEADTOP, clamp((ny - 0.5) * 2.5) * 0.55); col.setXYZ(i, c.r, c.g, c.b); } }
  return g;
}
// ---------- Zähne: dick, D-förmig, nach hinten gebogen, mit gezackten Schneidkanten ----------
function toothGeo(r) {
  // t=0: Wurzelende, t=0.3: Zahnfleischlinie, t=1: Spitze. Kräftig, D-förmig, bananenförmig nach hinten gebogen, gezackte Kanten
  const R = 36, SD = 18, curv = 0.3 + r() * 0.16, fat = 0.95 + r() * 0.25, dens = 13 + r() * 5; const pos = [], idx = [], col = [];
  const tint = new THREE.Color(0xd9c08a).lerp(new THREE.Color(0xf0e6cc), r()); const crown = new THREE.Color(0xf4ecd8).lerp(tint, 0.25), neck = new THREE.Color(0xcfae6c).lerp(tint, 0.3), rootC = new THREE.Color(0x9c7646), tipC = new THREE.Color(0xfbf8ef); const c = new THREE.Color();
  for (let i = 0; i < R; i++) { const t = i / (R - 1); const tp = clamp((t - 0.3) / 0.7), tr = clamp(t / 0.3); const y = 0.42 - 1.42 * t;
    let a, b; if (t < 0.3) { const k = Math.sin(tr * Math.PI / 2); a = 0.2 * fat * (0.5 + 0.5 * k); b = 0.15 * fat * (0.5 + 0.5 * k); }
    else { a = 0.27 * fat * Math.pow(1 - tp, 0.68) * (1 + 0.1 * Math.sin(tp * Math.PI)); b = 0.185 * fat * Math.pow(1 - tp, 0.8); }
    const zc = -curv * Math.pow(tp, 1.5) + 0.05 * Math.sin(tp * Math.PI);
    if (t < 0.3) c.copy(rootC).lerp(neck, tr); else { c.copy(neck).lerp(crown, clamp(tp * 1.6)); if (tp > 0.8) c.lerp(tipC, (tp - 0.8) * 3); }
    if (t >= 0.3 && tp < 0.12) c.multiplyScalar(0.86 + tp * 1.1);
    for (let j = 0; j < SD; j++) { const ph = j / SD * Math.PI * 2; const cw = Math.pow(Math.abs(Math.cos(ph)), 14);
      const saw = tp > 0.04 && tp < 0.93 ? Math.pow(0.5 + 0.5 * Math.sin(tp * Math.PI * 2 * dens), 3) : 0; const serr = 0.012 * cw * saw * (1 - tp * 0.5) + 0.006 * Math.cos(ph * 6) * (1 - tp);
      pos.push(b * Math.sin(ph), y, (a + serr) * Math.cos(ph) + zc); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c2 = a + SD, d = b + SD; idx.push(a, c2, b, b, c2, d); }
  const pole = pos.length / 3; pos.push(0, 0.45, 0); col.push(rootC.r, rootC.g, rootC.b); for (let j = 0; j < SD; j++) idx.push(pole, j, (j + 1) % SD);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Wangenhaut / Mundwinkel: verbindet Ober- und Unterkiefer und dehnt sich beim Öffnen
function makeCheek(s) { const K = 12, M = 7; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K * M * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(K * M * 3), 3));
  const uv = []; for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) uv.push(k / K * 2, m / M * 0.6); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const idx = []; for (let k = 0; k < K - 1; k++) for (let m = 0; m < M - 1; m++) { const a = k * M + m, b = a + 1, c = a + M, d = c + 1; idx.push(a, c, b, b, c, d); } g.setIndex(idx); g.userData = { K, M, s }; return g; }
function updateCheek(g, ang) { const { K, M, s } = g.userData; const pos = g.attributes.position.array, col = g.attributes.color.array; const c = new THREE.Color(); const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let k = 0; k < K; k++) { const w = k / (K - 1); const z = lerp(-0.12, 0.42, w); const pu = headProf(true, (z + 0.18) / 1.8); const U = V(s * pu.w * 0.97, -0.045, z);
    const zl = z + 0.15; const pl = headProf(false, clamp((zl + 0.1) / 1.77)); const Ll = V(s * pl.w * 0.97, 0.03, zl);
    const L = V(Ll.x, Ll.y * ca - Ll.z * sa, Ll.y * sa + Ll.z * ca).add(V(0, -0.05, -0.15)).lerp(U, Math.pow(w, 1.7));
    for (let m = 0; m < M; m++) { const v = m / (M - 1); const p = U.clone().lerp(L, v); p.x += s * Math.sin(Math.PI * v) * (0.03 * (1 - w) - 0.05 * clamp(ang * 1.5) * (1 - w));
      const i = (k * M + m) * 3; pos[i] = p.x; pos[i + 1] = p.y; pos[i + 2] = p.z; skinColor(0.15 - v * 0.7, z + 4, c, p.x, p.y); col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; } }
  g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals(); }
const TOOTH_L0 = 0.12;
const gumM = new THREE.MeshPhysicalMaterial({ color: 0xcf6c7e, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.35, bumpMap: scaleTex, bumpScale: 0.25 });
function surfPlace(parent, mesh, upper, t, phi, k, sx, sy, thick) {
  const p = headSurf(upper, t, phi, k); const n = headNormal(upper, t, phi); mesh.position.copy(p); mesh.lookAt(p.clone().add(n)); mesh.scale.set(sx, sy, thick); parent.add(mesh); return mesh;
}

// ---------- T-Rex ----------
let EYE = null;
function makeRex() {
  const root = new THREE.Group(); const torso = new THREE.Group(); torso.position.set(0, 3.0, 0); root.add(torso);
  const ol = outlineMat(0xffe27a, 0.07);
  const loftG = makeLoft();
  const scutes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), scuteM, RINGS * 3); scutes.castShadow = true; loftG.userData.scutes = scutes; updateLoft(loftG, {});
  const body = new THREE.Mesh(loftG, skinM); body.position.set(0, -3.0, 0); body.castShadow = true; body.receiveShadow = true; torso.add(body); body.add(scutes);
  const bodyOl = new THREE.Mesh(loftG, ol); bodyOl.position.copy(body.position); torso.add(bodyOl);
  // Kopf
  const headG = new THREE.Group(); headG.position.set(0, 0.85, 3.5); torso.add(headG);
  const skin = new THREE.Group(), skull = new THREE.Group(); headG.add(skin, skull);
  const upG = headGeo(true), loG = headGeo(false);
  const up = new THREE.Mesh(upG, skinM); up.castShadow = true; skin.add(up); skin.add(new THREE.Mesh(upG, ol));
  const jaw = new THREE.Group(); jaw.position.set(0, -0.05, -0.15); headG.add(jaw); // Gelenk hinten am Schädel
  const jawSkin = new THREE.Group(), jawSkull = new THREE.Group(); jaw.add(jawSkin, jawSkull);
  const lo = new THREE.Mesh(loG, skinM); lo.castShadow = true; jawSkin.add(lo); jawSkin.add(new THREE.Mesh(loG, ol));
  const skullUp = new THREE.Mesh(upG, skullBoneM), skullLo = new THREE.Mesh(loG, skullBoneM); skull.add(skullUp); jawSkull.add(skullLo);
  // Mundraum
  const palate = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), pinkM); palate.scale.set(0.3, 0.04, 0.75); palate.position.set(0, -0.06, 0.7); headG.add(palate);
  for (let k = 0; k < 8; k++) { const rg = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.3 - k * 0.018, 4, 8), pinkM); rg.rotation.z = Math.PI / 2; rg.position.set(0, -0.098, 0.3 + k * 0.11); headG.add(rg); } // Gaumenfalten
  const throat = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), throatM); throat.scale.set(0.3, 0.2, 0.34); throat.position.set(0, -0.14, 0.02); headG.add(throat); // dunkle, tiefe Mundhöhle
  const tongueG = new THREE.SphereGeometry(1, 28, 16); { const tp = tongueG.attributes.position; for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i); tp.setXYZ(i, x * (0.75 + 0.25 * (1 - z) / 2), y + (y > 0 ? -0.35 * Math.exp(-x * x * 40) : 0), z); } tongueG.computeVertexNormals(); }
  const tongue = new THREE.Mesh(tongueG, tongueM); tongue.scale.set(0.25, 0.07, 0.62); tongue.position.set(0, 0.03, 0.82); jaw.add(tongue);
  const cheeks = [-1, 1].map(s => { const g = makeCheek(s); updateCheek(g, 0.05); const m = new THREE.Mesh(g, cheekM); m.castShadow = true; skin.add(m); return g; });
  const neckBlend = new THREE.Mesh(colorize(new THREE.SphereGeometry(1, 28, 20)), skinM); neckBlend.scale.set(0.56, 0.64, 0.5); neckBlend.position.set(0, -0.1, -0.22); skin.add(neckBlend); // Übergang Hals -> Kopf
  // Zähne + Zahnfleisch
  const r = rng(321); const geos = Array.from({ length: 8 }, () => toothGeo(r)); const teeth = [];
  const addTooth = (parent, x, y, z, size, lower, s) => { const m = new THREE.Mesh(geos[(r() * geos.length) | 0], toothM); m.position.set(x, y, z);
    m.rotation.set((r() - .5) * 0.14, (r() - .5) * 0.3, (lower ? Math.PI : 0) + s * (0.07 + r() * 0.06) * (lower ? -1 : 1)); m.userData.base = size * (0.78 + r() * 0.42); m.castShadow = true; parent.add(m); teeth.push(m);
    const gb = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), gumM); gb.position.set(x, y + (lower ? -0.005 : 0.005), z); gb.scale.set(0.05, 0.03, 0.06); gb.userData.tooth = m; (lower ? gumBulbsLo : gumBulbsUp).push(gb); return m; };
  const gumBulbsUp = [], gumBulbsLo = [];
  for (const s of [-1, 1]) {
    const upZ = []; const gumUp = [], gumLo = [];
    // Zwischenkiefer: kleine, dicht stehende Schneidezähne vorne
    for (let k = 0; k < 4; k++) { const t = 0.955 - k * 0.022; const p = headProf(true, t); const x = s * p.w * 0.78, z = p.z - 0.01; addTooth(headG, x, -0.045, z, 0.55, false, s); upZ.push(z); gumUp.push(V(x, -0.03, z)); }
    // Oberkiefer: 12 Zähne, größte im vorderen Drittel, unregelmäßige Abstände
    let t = 0.86;
    for (let k = 0; k < 12; k++) { const p = headProf(true, t); const x = s * p.w * 0.84, z = p.z; const size = 0.5 + 0.65 * Math.exp(-Math.pow((k - 3) / 3.4, 2)); addTooth(headG, x, -0.05, z, size, false, s); upZ.push(z); gumUp.push(V(x, -0.035, z)); t -= 0.05 + (r() - .5) * 0.018; }
    gumUp.sort((a, b) => a.z - b.z); upZ.sort((a, b) => a - b);
    // Unterkiefer: Zähne stehen innen und versetzt zwischen den oberen (Verzahnung)
    for (let k = 0; k < upZ.length - 1; k++) { const zAbs = (upZ[k] + upZ[k + 1]) / 2 + (r() - .5) * 0.02; const zl = zAbs + 0.15; const tl = (zl + 0.1) / 1.77; if (tl < 0.25 || tl > 0.96) continue;
      const p = headProf(false, tl); const x = s * p.w * 0.74; const kk = (0.96 - tl) / 0.7 * 12; const size = 0.45 + 0.6 * Math.exp(-Math.pow((kk - 2.5) / 3.6, 2));
      addTooth(jaw, x, 0.045, zl, size, true, s); gumLo.push(V(x, 0.035, zl)); }
    gumLo.sort((a, b) => a.z - b.z);
    const mkGum = (pts, parent) => { const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.032, 10); const p = tg.attributes.position, n = tg.attributes.normal;
      for (let i = 0; i <= 120; i++) for (let j = 0; j <= 10; j++) { const id = i * 11 + j; const bump = 0.011 * Math.pow(0.5 + 0.5 * Math.sin(i / 120 * pts.length * Math.PI * 2), 1.5) + 0.003 * Math.sin(i * 1.7 + j); p.setXYZ(id, p.getX(id) + n.getX(id) * bump, p.getY(id) + n.getY(id) * bump, p.getZ(id) + n.getZ(id) * bump); }
      tg.computeVertexNormals(); const g = new THREE.Mesh(tg, gumM); g.scale.set(1, 0.85, 1); parent.add(g); }; // durchgehender, gewellter Zahnfleischwulst
    mkGum(gumUp, skin); mkGum(gumLo, jawSkin);  gumBulbsUp.length = 0; gumBulbsLo.length = 0;
  }
  // Augen: tief in der Augenhöhle, abgeflacht, Iris mit Schlitzpupille, Ober-/Unterlid, glänzende Hornhaut
  const irisTex = canvasTex(256, 256, (g) => { g.fillStyle = '#0b0703'; g.fillRect(0, 0, 256, 256); const gr = g.createRadialGradient(128, 128, 30, 128, 128, 112); gr.addColorStop(0, '#fff07a'); gr.addColorStop(0.55, '#ffd21f'); gr.addColorStop(0.9, '#e09a00'); gr.addColorStop(1, '#5a3300');
    g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,90,0,0.35)'; for (let k = 0; k < 60; k++) { g.beginPath(); g.moveTo(128 + 40 * Math.cos(k / 60 * 6.283), 128 + 40 * Math.sin(k / 60 * 6.283)); g.lineTo(128 + 108 * Math.cos(k / 60 * 6.283), 128 + 108 * Math.sin(k / 60 * 6.283)); g.stroke(); }
    g.fillStyle = '#050302'; g.beginPath(); g.arc(128, 128, 44, 0, 7); g.fill(); });
  const irisM = new THREE.MeshStandardMaterial({ map: irisTex, roughness: 0.25 });
  const eyeBallM = new THREE.MeshStandardMaterial({ color: 0x1d1006, roughness: 0.4 });
  const corneaM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.2 });
  const socketM = new THREE.MeshStandardMaterial({ color: 0x24150c, roughness: 0.85 }); EYE = { irisM, eyeBallM, corneaM, socketM };
  const eyeGs = [];
  for (const s of [-1, 1]) {
    const P = a => s > 0 ? a : Math.PI - a; const phi = P(0.8), t = 0.2;
    const sock = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), socketM); surfPlace(skin, sock, true, t, phi, 0.975, 0.078, 0.062, 0.03);
    const ep = headSurf(true, t, phi, 0.975); const en = headNormal(true, t, phi); const eg = new THREE.Group(); eg.position.copy(ep); eg.lookAt(ep.clone().add(en.clone().add(V(0, 0.1, 0.25)).normalize())); eg.position.addScaledVector(en, 0.012); eg.scale.setScalar(1.45); headG.add(eg); eyeGs.push(eg);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), eyeBallM); ball.scale.set(0.054, 0.05, 0.022); eg.add(ball);
    const iris = new THREE.Mesh(new THREE.CircleGeometry(1, 32), irisM); iris.scale.set(0.05, 0.047, 1); iris.position.z = 0.021; eg.add(iris);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); glint.position.set(-0.016 * s, 0.016, 0.03); eg.add(glint); // Lichtreflex
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.28, 10, 28), socketM); ring.scale.set(0.058, 0.048, 0.05); ring.position.z = -0.004; eg.add(ring); // tiefe Augenhöhle
    const cornea = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), corneaM); cornea.rotation.x = Math.PI / 2; cornea.scale.set(0.05, 0.022, 0.041); cornea.position.z = 0.006; eg.add(cornea);
    const lidU = new THREE.Mesh(colorFlat(new THREE.SphereGeometry(1, 20, 12)), skinM); lidU.scale.set(0.074, 0.026, 0.034); lidU.position.set(0, 0.05, 0.0); eg.add(lidU);
    const lidL = new THREE.Mesh(colorFlat(new THREE.SphereGeometry(1, 20, 12)), skinM); lidL.scale.set(0.066, 0.02, 0.028); lidL.position.set(0, -0.05, -0.002); eg.add(lidL);
    const brow = new THREE.Mesh(colorFlat(new THREE.SphereGeometry(1, 18, 12)), skinM); surfPlace(skin, brow, true, 0.18, P(1.05), 0.985, 0.13, 0.06, 0.06); brow.rotateZ(-s * 0.25);
    const lac = new THREE.Mesh(colorFlat(new THREE.SphereGeometry(1, 16, 10)), skinM); surfPlace(skin, lac, true, 0.3, P(1.2), 0.975, 0.07, 0.035, 0.035);
    const rim = new THREE.Mesh(colorFlat(new THREE.TorusGeometry(1, 0.38, 10, 20)), skinM); surfPlace(skin, rim, true, 0.93, P(0.98), 0.995, 0.064, 0.042, 0.035);
    const nos = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), throatM); surfPlace(skin, nos, true, 0.93, P(0.98), 0.985, 0.05, 0.028, 0.015);
  }
  // Schädelfenster: Antorbital-, Augen-, Schläfenfenster, Nasenloch (+ Unterkieferfenster)
  const holes = [], muscles = [];
  const holeShape = (parent, upper, t, phi, sx, sy) => { const g = new THREE.Group(); const p = headSurf(upper, t, phi, 0.99); const n = headNormal(upper, t, phi); g.position.copy(p); g.lookAt(p.clone().add(n)); parent.add(g);
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), holeM); m.scale.set(sx, sy, 0.03); g.add(m); return g; };
  const lowerHoles = [];
  for (const s of [-1, 1]) {
    const P = a => s > 0 ? a : Math.PI - a;
    holes.push(holeShape(skull, true, 0.52, P(0.42), 0.2, 0.095));
    const orb = holeShape(skull, true, 0.2, P(0.8), 0.07, 0.1); const ok = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), holeM); ok.scale.set(0.035, 0.07, 0.03); ok.position.set(0, -0.11, 0); orb.add(ok); holes.push(orb); // Schlüsselloch-Form
    holes.push(holeShape(skull, true, 0.05, P(0.45), 0.075, 0.15));
    holes.push(holeShape(skull, true, 0.935, P(0.95), 0.06, 0.035));
    lowerHoles.push(holeShape(jawSkull, false, 0.22, s > 0 ? -0.55 : Math.PI + 0.55, 0.13, 0.06));
    const mu = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), muscleM); surfPlace(skull, mu, true, 0.06, P(0.5), 1.0, 0.085, 0.3, 0.065); mu.rotateZ(s * 0.35); muscles.push(mu);
    const mu2 = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), muscleM); surfPlace(jawSkull, mu2, false, 0.1, s > 0 ? -0.35 : Math.PI + 0.35, 1.0, 0.08, 0.2, 0.06); mu2.rotateZ(-s * 0.3); muscles.push(mu2);
  }
  holes.push(...lowerHoles);
  // Öffnungen werden per Shader tatsächlich aus dem Knochen geschnitten (Blick ins Innere auf Zahnwurzeln und Muskeln)
  const holeData = list => { const out = []; for (const g of list) { g.updateMatrix(); const q = g.quaternion; const N = V(0, 0, 1).applyQuaternion(q), X = V(1, 0, 0).applyQuaternion(q);
      g.children.forEach(ch => { ch.visible = false; out.push({ c: ch.position.clone().applyQuaternion(q).add(g.position), n: N, x: X, s: new THREE.Vector2(ch.scale.x, ch.scale.y) }); }); } return out; };
  const holeK = [];
  const cutMat = list => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide, bumpMap: scaleTex, bumpScale: 0.15 }); const M = 12; const pad = a => { while (a.length < M) a.push(a[0]); return a; };
    const U = { uC: { value: pad(list.map(h => h.c)) }, uN: { value: pad(list.map(h => h.n)) }, uT: { value: pad(list.map(h => h.x)) }, uS: { value: pad(list.map(h => h.s)) }, uK: { value: 0 }, uCount: { value: list.length } }; holeK.push(U.uK);
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vObj = transformed;');
      sh.fragmentShader = 'uniform vec3 uC[12]; uniform vec3 uN[12]; uniform vec3 uT[12]; uniform vec2 uS[12]; uniform float uK; uniform int uCount; varying vec3 vObj;\n' + sh.fragmentShader
        .replace('void main() {', 'void main() {\n for (int i = 0; i < 12; i++) { if (i >= uCount) break; vec3 d = vObj - uC[i]; float dn = dot(d, uN[i]); if (abs(dn) < 0.2) { vec3 ty = cross(uN[i], uT[i]); float a = dot(d, uT[i]) / (uS[i].x * uK + 1e-4); float b = dot(d, ty) / (uS[i].y * uK + 1e-4); if (a * a + b * b < 1.0) discard; } }')
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', `float hN = fract(sin(dot(floor(vObj * 55.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          float hB = sin(vObj.x * 13.0 + vObj.y * 7.0) * sin(vObj.z * 9.0 - vObj.y * 11.0);
          vec3 bc = mix(vec3(0.80, 0.70, 0.52), vec3(0.95, 0.90, 0.78), smoothstep(-0.25, 0.35, vObj.y) * 0.7 + 0.3 * hB * 0.5 + 0.15) * (0.94 + 0.06 * hN);
          float sut = 1.0 - 0.55 * smoothstep(0.012, 0.0, abs(vObj.z - 0.05 + 0.025 * sin(vObj.y * 70.0) + 0.012 * sin(vObj.x * 130.0))) * step(0.05, vObj.y)
                         - 0.45 * smoothstep(0.01, 0.0, abs(vObj.z - 0.75 + 0.02 * sin(vObj.x * 90.0 + vObj.y * 40.0))) * step(0.0, vObj.y);
          vec4 diffuseColor = vec4( bc * sut * (gl_FrontFacing ? 1.0 : 0.38), opacity );`); };
    m.customProgramCacheKey = () => 'cut' + list.length; return m; };
  skullUp.material = cutMat(holeData(holes.slice(0, 8))); skullLo.material = cutMat(holeData(lowerHoles));
  const mouthMark = new THREE.Object3D(); mouthMark.position.set(0, -0.03, 0.9); headG.add(mouthMark);
  // Hinterbeine: massiver Oberschenkel mit Muskelgruppen, weicher Übergang zum Rumpf, Wadenmuskel, segmentierte Zehen mit Ballen + Afterkralle
  const legs = [];
  const loftL = (path, rad, us, vs, rings = 36, segs = 30) => { const curve = new THREE.CatmullRomCurve3(path); const pos = [], uv = [], idx = []; for (let i = 0; i <= rings; i++) { const u = i / rings; const p = curve.getPoint(u), T = curve.getTangent(u); const sd = V(1, 0, 0).addScaledVector(T, -T.x).normalize(), f = sd.clone().cross(T).normalize(); const [rx, rz] = rad(u); for (let j = 0; j <= segs; j++) { const a = j / segs * Math.PI * 2; const q = p.clone().addScaledVector(sd, Math.cos(a) * rx).addScaledVector(f, Math.sin(a) * rz); pos.push(q.x, q.y, q.z); uv.push(j / segs, u); } } for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + 1, c = a + segs + 1, d = c + 1; idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return colorize(g, 0, us, vs); }; const capsG = (rad, len) => { const g = colorize(new THREE.CapsuleGeometry(rad, len, 6, 14)); g.translate(0, -len / 2, 0); return g; };
  const withOl = (parent, mesh) => { parent.add(mesh); const o = new THREE.Mesh(mesh.geometry, ol); o.position.copy(mesh.position); o.rotation.copy(mesh.rotation); o.scale.copy(mesh.scale); parent.add(o); return mesh; };
  const ell3 = (sx, sy, sz, seg = 28) => { const m = new THREE.Mesh(colorize(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7))), skinM); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };
  const toeClawG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, -0.015, 0.06), V(0, -0.06, 0.1)]), 10, 0.024, 7);
  for (const s of [-1, 1]) { COLB = 0.45;
    const hb = ell3(0.5, 0.78, 0.98); hb.position.set(s * 0.46, -0.12, 0.02); withOl(torso, hb); // Hüftmuskulatur (Übergang)
    const hip = new THREE.Group(); hip.position.set(s * 0.62, 3.0, 0.1); root.add(hip);
    const thigh = new THREE.Mesh(colorize(new THREE.SphereGeometry(1, 40, 28), 0, 4.5, 3), skinM); thigh.scale.set(0.6, 1.1, 0.9); thigh.position.set(0, -0.6, 0.1); thigh.rotation.x = -0.3; thigh.castShadow = true; withOl(hip, thigh); const thighL = new THREE.Mesh(loftL([V(0, -0.45, 0.08), V(s * 0.02, -0.95, 0.3), V(0, -1.32, 0.45)], u => [lerp(0.5, 0.3, Math.pow(u, 0.8)), lerp(0.62, 0.33, Math.pow(u, 0.8))], 3, 1.2, 20, 30), skinM); thighL.castShadow = true; withOl(hip, thighL); // Oberschenkel-Muskelkeule + glatter Übergang zum Knie
    const quad = ell3(0.34, 0.6, 0.36); quad.position.set(s * 0.05, -0.78, 0.36); quad.rotation.x = -0.55; hip.add(quad); // Oberschenkelstrecker
    const knee = new THREE.Group(); knee.position.set(0, -1.3, 0.45); hip.add(knee);
    const kj = ell3(0.31, 0.3, 0.33, 20); knee.add(kj);
    const shinG = new THREE.Group(); shinG.rotation.x = 0.45; knee.add(shinG);
    const shinGeo = loftL([V(0, 0.08, 0), V(0, -0.4, -0.03), V(0, -0.85, -0.02), V(0, -1.2, 0)], u => [lerp(0.3, 0.17, u), lerp(0.32, 0.18, u) + 0.07 * Math.exp(-Math.pow((u - 0.3) / 0.2, 2))], 2.6, 1.8); const shin = new THREE.Mesh(shinGeo, skinM); shin.castShadow = true; withOl(shinG, shin);
    const calf = ell3(0.22, 0.5, 0.25); calf.position.set(0, -0.36, -0.1); withOl(shinG, calf); // Wadenmuskel
    const ankle = new THREE.Group(); ankle.position.set(0, -1.12, -0.55); knee.add(ankle);
    const aj = ell3(0.2, 0.18, 0.2, 18); ankle.add(aj);
    const metG = loftL([V(0, 0.06, 0), V(0, -0.45, 0.01), V(0, -0.97, 0)], u => [lerp(0.19, 0.15, u), lerp(0.17, 0.12, u) * (1 + 0.12 * Math.sin(u * Math.PI))], 1.8, 1.4, 20, 22);
    const met = new THREE.Mesh(metG, skinM); met.rotation.x = -0.35; met.castShadow = true; ankle.add(met);
    const foot = new THREE.Group(); foot.position.set(0, -0.88, 0.32); ankle.add(foot);
    const pad = ell3(0.26, 0.1, 0.25, 18); pad.position.set(0, -0.03, -0.02); foot.add(pad);
    for (const [ang, len] of [[-0.32, 0.85], [0, 1], [0.32, 0.85]]) {
      const toe = new THREE.Group(); toe.rotation.y = ang; foot.add(toe); let z = 0.04;
      [[0.1, 0.17], [0.088, 0.14], [0.075, 0.11]].forEach(([rad, l], k) => { const seg = new THREE.Mesh(capsG(rad, l * len), skinM); seg.rotation.x = -Math.PI / 2 - 0.08 * k; seg.position.set(0, -0.02 - k * 0.012, z); seg.castShadow = true; toe.add(seg);
        const tp = ell3(rad * 0.95, rad * 0.45, l * len * 0.45, 12); tp.position.set(0, -0.065 - k * 0.01, z + l * len * 0.5); toe.add(tp); z += l * len + 0.02; });
      const cl = new THREE.Mesh(toeClawG, clawM); cl.scale.setScalar(1.45); cl.position.set(0, -0.05, z - 0.03); cl.castShadow = true; toe.add(cl);
    }
    const dew = new THREE.Group(); dew.position.set(-s * 0.1, 0.16, -0.06); dew.rotation.y = -s * 1.2; foot.add(dew); const dt = new THREE.Mesh(capsG(0.035, 0.08), skinM); dt.rotation.x = -Math.PI / 2 - 0.4; dew.add(dt);
    const dc = new THREE.Mesh(toeClawG, clawM); dc.scale.setScalar(0.6); dc.position.set(0, -0.03, 0.1); dew.add(dc);
    legs.push({ hip, knee, ankle, s }); COLB = 0;
  }
  // Arme: kurz und kräftig, Oberarm + Unterarm, Hand mit zwei Krallenfingern (+ verkümmerter dritter Mittelhandknochen)
  const arms = [];
  const clawG = (() => { const c = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, -0.03, 0.04), V(0, -0.08, 0.05)]); return new THREE.TubeGeometry(c, 10, 0.012, 6); })();
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.54, -0.42, 1.62); torso.add(sh);
    const delt = new THREE.Mesh(colorize(new THREE.SphereGeometry(1, 16, 12)), skinM); delt.scale.set(0.12, 0.15, 0.14); sh.add(delt);
    const ua = new THREE.Mesh(capsG(0.085, 0.3), skinM); ua.rotation.x = 0.55; ua.castShadow = true; sh.add(ua);
    const el = new THREE.Group(); el.position.set(0, -0.27, 0.16); sh.add(el);
    const fa = new THREE.Mesh(capsG(0.065, 0.2), skinM); fa.rotation.x = -0.85; el.add(fa);
    const hand = new THREE.Group(); hand.position.set(0, -0.15, 0.2); hand.rotation.y = -s * 0.35; el.add(hand);
    const palm = new THREE.Mesh(colorize(new THREE.SphereGeometry(1, 12, 8)), skinM); palm.scale.set(0.05, 0.035, 0.065); hand.add(palm);
    for (const fx of [-0.028, 0.028]) {
      const f1 = new THREE.Group(); f1.position.set(fx, -0.01, 0.05); f1.rotation.x = 0.5; hand.add(f1);
      f1.add(new THREE.Mesh(capsG(0.022, 0.07), skinM));
      const f2 = new THREE.Group(); f2.position.y = -0.09; f2.rotation.x = 0.5; f1.add(f2); f2.add(new THREE.Mesh(capsG(0.019, 0.05), skinM));
      const cl = new THREE.Mesh(clawG, clawM); cl.position.y = -0.07; cl.rotation.x = 0.3; f2.add(cl);
    }
    const vest = new THREE.Mesh(capsG(0.012, 0.03), skinM); vest.position.set(s * 0.05, -0.01, 0.02); vest.rotation.z = s * 0.8; hand.add(vest);
    arms.push(sh);
  }
  root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  return { root, torso, body, loftG, headG, jaw, skin, skull, jawSkin, jawSkull, eyeGs, teeth, holes, muscles, legs, arms, mouthMark, ol, palate, tongue, cheeks, holeK };
}
function poseRex(r, { phase = 0, amp = 0, head = 0, jaw = 0.05, t = 0, breathe = 1, pitch = 0, tail = 1, sway = null, arm = 1, teeth = 1, skull = 0, holes = 0, muscles = 0, droop = 0 } = {}) {
  for (const l of r.legs) {
    const ph = phase + (l.s > 0 ? Math.PI : 0); const sn = Math.sin(ph), cs = Math.cos(ph);
    const swing = Math.pow(Math.max(0, cs), 1.3), stance = Math.max(0, -cs); // Schwungphase: Bein angehoben und nach vorne / Standphase: Fuß am Boden
    l.hip.rotation.x = (-sn * 0.44 - swing * 0.18) * amp;
    l.knee.rotation.x = (swing * 0.78 + stance * 0.06) * amp;
    l.ankle.rotation.x = (-swing * 0.5 + stance * 0.22 * Math.max(0, sn)) * amp; // Abrollen über die Zehen
  }
  const bob = Math.cos(phase * 2) * 0.055 * amp; // zwei Auf-/Ab-Bewegungen pro Doppelschritt
  r.torso.position.y = 3.0 + bob + Math.sin(t * 1.6) * 0.02 * breathe - 0.05 * amp;
  r.torso.rotation.x = pitch + Math.sin(phase * 2 + 0.6) * 0.012 * amp; r.torso.rotation.z = Math.sin(phase) * 0.03 * amp; r.torso.rotation.y = Math.sin(phase) * 0.045 * amp;
  // Kopf: Blick bleibt stabil (gleicht Körperbewegung aus) + leichte, natürliche Suchbewegungen
  r.headG.rotation.x = head - jaw * 0.12 - bob * 0.5 + Math.sin(t * 1.6 + 0.6) * 0.012 * breathe + Math.sin(t * 0.37) * 0.015;
  r.headG.rotation.y = -Math.sin(phase) * 0.04 * amp + (Math.sin(t * 0.6) * 0.05 + Math.sin(t * 1.7 + 1) * 0.015) * breathe; r.headG.rotation.z = Math.sin(t * 0.45) * 0.025 * breathe - Math.sin(phase) * 0.02 * amp;
  const ja = jaw + Math.max(0, Math.sin(t * 1.6)) * 0.012 * breathe; r.jaw.rotation.x = ja; r.cheeks.forEach(g => updateCheek(g, ja));
  updateLoft(r.loftG, { tail, sway: sway === null ? Math.sin(t * 1.3) * 0.22 * (1 - amp * 0.5) + Math.sin(phase - 0.8) * 0.38 * amp : sway, droop: droop - bob * 0.6, t, breath: breathe });
  r.arms.forEach(a => { a.scale.setScalar(arm); a.rotation.x = Math.sin(t * 2 + a.position.x) * 0.1; });
  r.teeth.forEach(m => { const b = m.userData.base; const L = Math.max(0.001, teeth * b) * TOOTH_L0; const th = Math.max(0.001, b * lerp(0.8, 1.5, clamp((teeth - 0.8) / 1.5))) * TOOTH_L0; m.scale.set(th, L, th); });
  r.skin.visible = r.jawSkin.visible = skull < 0.5; r.skull.visible = r.jawSkull.visible = skull >= 0.5; r.eyeGs.forEach(e => e.visible = skull < 0.5);
  r.holes.forEach(h => { h.visible = holes > 0; }); r.holeK.forEach(u => u.value = holes > 0 ? Math.max(0, back(holes * 1.3)) : 0);
  r.muscles.forEach((m, i) => { const k = back(muscles * 1.3 - i * 0.08); m.visible = muscles > 0; m.scale.set(...(m.userData.s ?? (m.userData.s = m.scale.toArray())).map(v => v * Math.max(0.001, k))); });
}
const rex = makeRex(); scene.add(rex.root);
// Maul auf Ziel ausrichten
function alignMouth(target) { rex.root.updateMatrixWorld(true); const p = rex.mouthMark.getWorldPosition(V(0, 0, 0)); rex.root.position.add(target.clone().sub(p)); rex.root.updateMatrixWorld(true); }
// ---------- Vogel Roch: Savanne, Berg, Riesenadler, Elefanten ----------
world.children.forEach(c => { if (c !== GRASS) c.visible = false; });
const G = {}; const garden = new THREE.Group(); scene.add(garden);
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8 }, o));
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 160 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
function sunAt2(p, ext = 6) { const f = Math.max(1, ext / 8); sun.position.copy(p).add(V(-30, 30, 22).multiplyScalar(f * 1.5)); sun.target.position.copy(p); const c = sun.shadow.camera; if (c.right !== ext || c.far !== 160 * f + 60) { c.left = c.bottom = -ext; c.right = c.top = ext; c.far = 160 * f + 60; c.updateProjectionMatrix(); } }
function mood(m) { const P = { day: [0x7fb0de, 0xeef0dc, 0xfff0d0, 3.2, 1.5, 0xd8e0d0], dawn: [0x8aa6cc, 0xf6d8b8, 0xffd4a0, 2.6, 1.35, 0xe8d4c0], dusk: [0x5a64a0, 0xf2a46a, 0xffa868, 2.6, 1.15, 0xd8a888] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); }
{ const c = new THREE.Color(), r = rng(8); for (let i = 0; i < GRASS_BASE.length; i++) { c.setHSL(0.24 + r() * 0.05, 0.45, 0.24 + r() * 0.14); GRASS.setColorAt(i, c); } GRASS.instanceColor.needsUpdate = true; }
// ---------- Loft-Geometrie (Querschnitte entlang z) ----------
const crm = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
function loft(secs, R = 40, SD = 26) { const n = secs.length - 1; const pos = [], idx = [];
  const at = u => { const f = u * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; const k = j => secs[Math.max(0, Math.min(n, j))]; return [0, 1, 2, 3, 4].map(c => crm(k(i - 1)[c], k(i)[c], k(i + 1)[c], k(i + 2)[c], t)); };
  for (let i = 0; i < R; i++) { const [z, yc, w, up, dn] = at(i / (R - 1)); for (let j = 0; j < SD; j++) { const a = j / SD * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); pos.push(Math.max(5e-4, w) * ca, yc + sa * Math.max(5e-4, sa > 0 ? up : dn), z); } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const secW = (secs, z) => { for (let i = 0; i < secs.length - 1; i++) if (z >= secs[i][0] && z <= secs[i + 1][0]) { const k = (z - secs[i][0]) / (secs[i + 1][0] - secs[i][0]); return secs[i].map((v, c) => lerp(v, secs[i + 1][c], k)); } return secs[z < secs[0][0] ? 0 : secs.length - 1]; };
function paintN(g, fn) { const p = g.attributes.position, nn = g.attributes.normal, c = new Float32Array(p.count * 3), col = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(col, p.getX(i), p.getY(i), p.getZ(i), nn.getX(i), nn.getY(i), nn.getZ(i)); c.set([col.r, col.g, col.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
// ---------- Geometrie-Helfer ----------
// Rohr entlang einer Kurve mit elliptischem Querschnitt (rx quer, ry hoch); side = Referenzrichtung für rx
function sweep(pts, rf, R = 24, SD = 12, side = V(1, 0, 0), colFn = null) { const cv = new THREE.CatmullRomCurve3(pts); const pos = [], idx = [], uv = [], col = []; const c = new THREE.Color();
  for (let i = 0; i < R; i++) { const u = i / (R - 1); const p = cv.getPointAt(u), T = cv.getTangentAt(u); const A = side.clone().sub(T.clone().multiplyScalar(side.dot(T))).normalize(); const B = T.clone().cross(A); const [rx, ry] = rf(u);
    for (let j = 0; j < SD; j++) { const a = j / SD * Math.PI * 2; const q = p.clone().addScaledVector(A, Math.cos(a) * Math.max(4e-4, rx)).addScaledVector(B, Math.sin(a) * Math.max(4e-4, ry)); pos.push(q.x, q.y, q.z); uv.push(j / SD, u); if (colFn) { colFn(c, u, Math.sin(a)); col.push(c.r, c.g, c.b); } } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, cc = a + SD, d = b + SD; idx.push(a, b, cc, b, d, cc); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); if (colFn) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function loftUV(secs, R = 40, SD = 26) { const g = loft(secs, R, SD); const uv = []; for (let i = 0; i < R; i++) for (let j = 0; j < SD; j++) uv.push(j / SD, i / (R - 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; }
const mk = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; parent.add(x); return x; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
// ---------- Texturen ----------
const plumeTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, w, h); const r = rng(3);
  for (let y = -16; y < h + 16; y += 14) for (let x = (y / 14 % 2) * 9; x < w + 16; x += 18) { const gr = g.createRadialGradient(x, y + 4, 1, x, y, 12); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#c4c4c4'); gr.addColorStop(1, '#6a6a6a'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, 10 + r() * 2, 9, 0, 0, Math.PI); g.fill(); } }, 1);
plumeTex.repeat.set(3, 5);
const featherTex = (band) => canvasTex(128, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f0e6d8'); gr.addColorStop(0.25, '#ffffff'); gr.addColorStop(1, '#b0a89c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(40,30,20,0.25)'; g.lineWidth = 1; for (let y = 0; y < h; y += 5) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(0, y + 26); g.moveTo(w / 2, y); g.lineTo(w, y + 26); g.stroke(); }
  if (band) { g.fillStyle = 'rgba(60,50,40,0.35)'; for (let y = 120; y < h - 60; y += 70) g.fillRect(0, y, w, 26); }
  g.fillStyle = 'rgba(30,20,12,0.45)'; g.fillRect(0, h * 0.86, w, h * 0.14); g.fillStyle = '#f4efe4'; g.fillRect(w / 2 - 2, 0, 4, h * 0.95); });
const fTex = featherTex(false), fTexB = featherTex(true);
const wrinkTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#888'; g.fillRect(0, 0, w, h); const r = rng(77);
  for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, l = 10 + r() * 40, a = (r() - 0.5) * 0.8; g.strokeStyle = r() < 0.5 ? 'rgba(30,30,30,0.55)' : 'rgba(220,220,220,0.4)'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (r() - 0.5) * 8, x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.15)`; g.fillRect(r() * w, r() * h, 2, 2); } }, 1);
wrinkTex.repeat.set(4, 4);
// Feder-Grundform: Länge 1 entlang -z, Breite 1 (x), leicht nach unten gewölbt
function featherGeo(slot = 0) { const s = new THREE.Shape(); const N = 14; const L = [], Rr = [];
  for (let i = 0; i <= N; i++) { const t = i / N; let wd = Math.sin(Math.min(1, t / 0.18) * Math.PI / 2) * 0.5; if (t > 0.75) wd *= Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.75) / 0.25, 2))); const sl = slot ? lerp(1, 0.55, clamp((t - 0.45) / 0.25)) : 1; L.push([-wd * sl, t]); Rr.push([wd * (slot ? lerp(1, 0.75, clamp((t - 0.45) / 0.25)) : 1), t]); }
  s.moveTo(0, 0); for (const [x, y] of Rr) s.lineTo(x, y); for (let i = L.length - 1; i >= 0; i--) s.lineTo(L[i][0], L[i][1]); s.lineTo(0, 0);
  const g = new THREE.ShapeGeometry(s); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.setXY(i, x + 0.5, 1 - y); p.setXYZ(i, x, -0.05 * y * y - 0.02 * Math.abs(x), -y); } g.computeVertexNormals(); return g; }
const FG = featherGeo(0), FGS = featherGeo(1);
// ---------- Adler / Roch ----------
const EBODY = [[-0.3, 0.0, 0.001, 0.001, 0.001], [-0.27, 0.005, 0.035, 0.025, 0.025], [-0.2, 0.0, 0.07, 0.055, 0.06], [-0.1, -0.005, 0.1, 0.075, 0.09], [0.0, 0.0, 0.112, 0.085, 0.11], [0.09, 0.01, 0.105, 0.085, 0.11], [0.16, 0.03, 0.08, 0.07, 0.085], [0.21, 0.05, 0.055, 0.055, 0.055], [0.25, 0.065, 0.045, 0.045, 0.045]];
const EHEAD = [[-0.055, 0.0, 0.001, 0.001, 0.001], [-0.045, 0.0, 0.035, 0.035, 0.035], [-0.02, 0.004, 0.047, 0.046, 0.042], [0.015, 0.006, 0.046, 0.04, 0.04], [0.045, 0.0, 0.034, 0.03, 0.032], [0.065, -0.006, 0.02, 0.02, 0.022], [0.072, -0.008, 0.001, 0.001, 0.001]];
const C_DARK = new THREE.Color(0x4e3420), C_MID = new THREE.Color(0x80562e), C_GOLD = new THREE.Color(0xe0b060), C_PALE = new THREE.Color(0x9a7a54);
const yellowM = new THREE.MeshStandardMaterial({ color: 0xf0c020, roughness: 0.6, bumpMap: scaleTex, bumpScale: 1.2 });
const talonM = new THREE.MeshPhysicalMaterial({ color: 0x141210, roughness: 0.25, clearcoat: 0.8 });
const beakM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.6 });
const eyeM = new THREE.MeshPhysicalMaterial({ color: 0x8a4a10, roughness: 0.05, clearcoat: 1, emissive: 0x2a1000 }), pupilM = new THREE.MeshBasicMaterial({ color: 0x050403 }), glintM = new THREE.MeshBasicMaterial({ color: 0xffffff });
const mouthM2 = new THREE.MeshStandardMaterial({ color: 0xd8607a, roughness: 0.5 });
function talonGeo() { const base = sweep([V(0, 0, 0), V(0, 0.002, 0.012), V(0, -0.004, 0.022), V(0, -0.014, 0.028), V(0, -0.024, 0.027)], u => [0.0065 * (1 - u) + 4e-4, 0.0085 * (1 - u) + 4e-4], 14, 8);
  const hook = sweep([V(0, 0, 0), V(0, 0.01, 0.04), V(0, -0.01, 0.085), V(0, -0.05, 0.105), V(0, -0.085, 0.085), V(0, -0.098, 0.06)], u => [0.0085 * Math.pow(1 - u, 0.8) + 4e-4, 0.013 * Math.pow(1 - u, 0.8) + 4e-4], 14, 8);
  const d = new Float32Array(base.attributes.position.count * 3); for (let i = 0; i < d.length; i++) d[i] = hook.attributes.position.array[i] - base.attributes.position.array[i];
  base.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; base.morphTargetsRelative = true; return base; }
const TALON = talonGeo();
const toeGeo = sweep([V(0, 0, 0), V(0, 0.002, 0.018), V(0, 0, 0.036)], u => [0.0095 * (1 - 0.3 * u), 0.008 * (1 - 0.3 * u)], 8, 10);
const padG = new THREE.SphereGeometry(1, 12, 8);
function makeBird(kind = 'eagle') { const o = { root: new THREE.Group(), kind, w: [], feet: [] }; scene.add(o.root); const r = rng(kind === 'haast' ? 5 : 11);
  const dk = kind === 'haast' ? new THREE.Color(0x2a2018) : C_DARK, md = kind === 'haast' ? new THREE.Color(0x40302a) : C_MID;
  const plumM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: plumeTex, bumpMap: plumeTex, bumpScale: 1.5 }); o.plumM = plumM;
  const fM = (c, tex = fTex) => new THREE.MeshStandardMaterial({ color: c, map: tex, roughness: 0.85, side: THREE.DoubleSide });
  const primM = fM(0x2a1e14, fTexB), secM = fM(0x3a2818, fTexB), covM = fM(kind === 'haast' ? 0x4a3a30 : 0x8a6440), cov2M = fM(0x5a3c22), tailM = fM(0x3a2a1c, fTexB);
  o.toeM = yellowM.clone(); o.toeM.color.set(kind === 'haast' ? 0xd8b030 : 0xf0c020);
  o.body = grp(o.root, 0, 0, 0);
  const bg = paintN(loftUV(EBODY, 36, 28), (c, x, y, z, nx, ny, nz) => { const n = fbm(x * 30, y * 30, z * 30, 3); c.copy(md).lerp(dk, clamp(0.5 - ny * 0.6 + (n - 0.5))); if (z > 0.15 && ny > -0.2) c.lerp(kind === 'haast' ? C_PALE : C_GOLD, clamp((z - 0.15) * 12) * clamp(ny + 0.6)); });
  mk(bg, plumM, o.body);
  // Kopf
  o.neck = grp(o.body, 0, 0.065, 0.24); o.head = grp(o.neck, 0, 0.02, 0.03);
  const hg = paintN(loftUV(EHEAD, 28, 24), (c, x, y, z, nx, ny, nz) => { const n = fbm(x * 40, y * 40, z * 40, 3); c.copy(kind === 'haast' ? C_PALE : C_GOLD).lerp(md, clamp(0.4 - ny * 0.8 + z * 8 + (n - 0.5) * 0.6)); if (z > 0.035) c.lerp(dk, clamp((z - 0.035) * 30)); });
  mk(hg, plumM, o.head);
  const bcol = (c, u) => c.set(0xe8b820).lerp(new THREE.Color(0x4a4a52), clamp((u - 0.22) * 5)).lerp(new THREE.Color(0x15151a), clamp((u - 0.6) * 3));
  mk(sweep([V(0, 0.0, 0.045), V(0, 0.003, 0.07), V(0, -0.002, 0.095), V(0, -0.017, 0.112), V(0, -0.036, 0.115), V(0, -0.05, 0.106)], u => [0.024 * Math.pow(1 - u, 0.7) + 0.0015, 0.024 * Math.pow(1 - u, 0.9) + 0.0015], 24, 14, V(1, 0, 0), bcol), beakM, o.head);
  o.jaw = grp(o.head, 0, -0.016, 0.05); mk(sweep([V(0, 0, -0.004), V(0, -0.002, 0.025), V(0, -0.006, 0.05)], u => [0.017 * (1 - u) + 0.002, 0.009 * (1 - u) + 0.0015], 14, 12, V(1, 0, 0), (c, u) => bcol(c, u * 0.7)), beakM, o.jaw);
  mk(new THREE.SphereGeometry(1, 12, 8), mouthM2, o.head).scale.set(0.014, 0.004, 0.03); o.head.children[o.head.children.length - 1].position.set(0, -0.017, 0.075);
  for (const sx of [-1, 1]) { const e = grp(o.head, sx * 0.03, 0.012, 0.03); e.rotation.y = sx * 0.55; mk(new THREE.SphereGeometry(0.0125, 16, 12), eyeM, e, false); const p = mk(new THREE.SphereGeometry(0.0072, 12, 8), pupilM, e, false); p.position.z = 0.0072; const gl = mk(new THREE.SphereGeometry(0.0022, 8, 6), glintM, e, false); gl.position.set(0.003 * sx, 0.004, 0.0115);
    const brow = mk(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: dk, roughness: 0.9 }), o.head); brow.scale.set(0.012, 0.007, 0.026); brow.position.set(sx * 0.031, 0.024, 0.032); brow.rotation.set(0.25, sx * 0.4, sx * 0.3);
    const lid = mk(new THREE.SphereGeometry(0.0132, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: md, roughness: 0.9 }), e, false); lid.rotation.x = -1.6; (o.lids = o.lids || []).push(lid); }
  // Flügel: Schulter → Ellbogen → Handgelenk, Federn hängen an den Knochen
  for (const sx of [1, -1]) { const mir = grp(o.body); mir.scale.x = sx; const w = { sh: grp(mir, 0.065, 0.045, 0.09), fe: [] }; w.sh.rotation.order = 'YZX';
    const bone = (L, ch, th) => sweep([V(0, 0, 0), V(L * 0.5, 0.003, 0), V(L, 0, 0)], u => [ch * (1 - 0.25 * u), th], 10, 12, V(0, 0, 1));
    const cg = (L, ch, th) => { const g = bone(L, ch, th); g.translate(0, 0, -ch * 0.35); return paintN(g, (c, x, y, z, nx, ny) => c.copy(md).lerp(dk, clamp(0.4 - ny * 0.5))); };
    const lm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: plumeTex, side: THREE.DoubleSide });
    mk(cg(0.17, 0.07, 0.028), lm, w.sh); w.el = grp(w.sh, 0.16, 0, 0); mk(cg(0.21, 0.06, 0.022), lm, w.el); w.wr = grp(w.el, 0.2, 0, 0); mk(cg(0.14, 0.045, 0.017), lm, w.wr);
    const add = (par, x, y, L, Wd, m, a0, g = FG, kind2 = 's') => { const f = mk(g, m, par); f.position.set(x, y, 0); f.scale.set(Wd, 1, L); f.userData = { a0, kind2 }; w.fe.push(f); return f; };
    for (let i = 0; i < 10; i++) { const t = i / 9; add(w.wr, 0.02 + t * 0.11, -0.002 - 0.0012 * i, lerp(0.3, 0.37, Math.sin(t * 2.4)), lerp(0.07, 0.055, t), primM, lerp(0.15, 1.3, t), t > 0.35 ? FGS : FG, 'p'); }
    for (let i = 0; i < 12; i++) { const t = i / 11; add(w.el, 0.01 + t * 0.19, -0.004 + 0.0008 * i, 0.27, 0.075, secM, lerp(0.02, 0.1, t)); }
    for (let i = 0; i < 5; i++) { const t = i / 4; add(w.sh, 0.03 + t * 0.13, -0.004, lerp(0.2, 0.25, t), 0.08, secM, -0.05); }
    for (let i = 0; i < 12; i++) { const t = i / 11; add(t < 0.7 ? w.el : w.wr, t < 0.7 ? 0.02 + t / 0.7 * 0.18 : 0.02 + (t - 0.7) / 0.3 * 0.1, 0.008, 0.13, 0.07, covM, lerp(0.05, 0.5, clamp((t - 0.6) / 0.4)), FG, 'c'); }
    for (let i = 0; i < 6; i++) { const t = i / 5; add(w.sh, 0.03 + t * 0.13, 0.01, 0.12, 0.08, cov2M, 0.0, FG, 'c'); }
    o.w.push(w); }
  // Schwanz
  o.tail = grp(o.body, 0, 0.01, -0.25); o.tailF = [];
  for (let i = 0; i < 12; i++) { const f = mk(FG, tailM, o.tail); f.position.set((i / 11 - 0.5) * 0.04, 0.002 * Math.abs(i - 5.5), 0); f.scale.set(0.075, 1, 0.31); f.userData.t = i / 11 - 0.5; o.tailF.push(f); }
  // Beine
  for (const sx of [-1, 1]) { const L = { hip: grp(o.body, sx * 0.055, -0.06, 0.03) };
    mk(paintN(loftUV([[0.02, 0, 0.001, 0.001, 0.001], [0.0, 0, 0.04, 0.045, 0.04], [-0.06, 0, 0.042, 0.045, 0.04], [-0.12, 0, 0.026, 0.028, 0.026], [-0.14, 0, 0.018, 0.018, 0.018]], 16, 14).rotateX(Math.PI / 2), (c, x, y) => c.copy(md).lerp(dk, clamp(-y * 4))), plumM, L.hip);
    L.knee = grp(L.hip, 0, -0.12, 0); mk(sweep([V(0, 0, 0), V(0, -0.05, 0), V(0, -0.1, 0.005)], u => [0.016, 0.017], 10, 12, V(1, 0, 0)), o.toeM, L.knee);
    mk(sweep([V(0, 0.01, 0), V(0, -0.025, 0), V(0, -0.05, 0)], u => [0.026 * (1 - u * 0.3), 0.027 * (1 - u * 0.3)], 8, 12, V(1, 0, 0), (c, u) => c.copy(md).lerp(dk, u)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, map: plumeTex }), L.knee);
    L.foot = grp(L.knee, 0, -0.1, 0.005); mk(padG, o.toeM, L.foot).scale.set(0.02, 0.012, 0.022); L.toes = [];
    for (const [ay, len] of [[-0.45, 1], [0, 1.15], [0.45, 0.95], [Math.PI, 0.85]]) { const t0 = grp(L.foot, 0, 0, 0); t0.rotation.y = ay; const s1 = grp(t0, 0, 0, 0.008); mk(toeGeo, o.toeM, s1).scale.set(1, 1, len); const s2 = grp(s1, 0, 0, 0.034 * len); mk(toeGeo, o.toeM, s2).scale.set(0.9, 0.9, 0.8 * len);
      const tl = grp(s2, 0, 0.002, 0.028 * len); const tm = mk(TALON, talonM, tl); tm.morphTargetInfluences = [0]; L.toes.push({ t0, s1, s2, tl, tm, back: ay === Math.PI }); }
    o.feet.push(L); }
  o.root.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  return o; }
// pose: flap (Phase in Schlägen), amp, spread 0=angelegt..1=ausgebreitet, legs 0=angezogen..1=gestreckt, grip 0..1, claw 0..1
function poseBird(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; const s = p.s || 1; o.root.position.copy(p.pos || V(0, 0, 0)); o.root.rotation.set(0, p.yaw || 0, 0); o.root.scale.setScalar(s);
  o.body.rotation.set(-(p.pitch || 0), 0, p.roll || 0, 'YXZ'); o.body.position.y = p.bodyY !== undefined ? p.bodyY : 0.3;
  const sp = p.spread !== undefined ? p.spread : 1, fold = 1 - sp; const ph = (p.flap || 0) * Math.PI * 2, amp = p.amp !== undefined ? p.amp : 0; const fl = Math.sin(ph) * amp, up = Math.max(0, Math.cos(ph)) * amp;
  for (const w of o.w) { w.sh.rotation.set(lerp(-0.12, window.FTW || 0, fold) + (p.twist || 0), lerp(0.18 + (p.sweep || 0), 1.45, fold), lerp(fl + (p.dihedral !== undefined ? p.dihedral : 0.12), window.FZ !== undefined ? window.FZ : -0.2, fold));
    w.el.rotation.set(0, lerp(-0.1 - 0.25 * up, -2.85, fold), 0); w.wr.rotation.set(0, lerp(0.12 + 0.35 * up, 2.75, fold), lerp(-0.25 * up - 0.06 * fl, 0.0, fold)); w.el.position.y = 0.014 * fold; w.wr.position.y = 0.012 * fold;
    for (const f of w.fe) { const a = f.userData.a0 * (f.userData.kind2 === 'p' ? lerp(1, 0.6, 0.5 * up) : 1); const fa = f.parent === w.el ? 1.45 : -1.45; f.rotation.set(0.06 * (f.userData.kind2 === 'c' ? 0.5 : 1), lerp(-a, fa, fold), 0); } }
  const ts = p.tailSpread !== undefined ? p.tailSpread : 0.5; o.tail.rotation.set(p.tailUp || 0.05, 0, p.tailTwist || 0); for (const f of o.tailF) f.rotation.y = f.userData.t * lerp(0.15, 1.6, ts);
  o.neck.rotation.set(-(p.neck || 0), p.headY || 0, 0); o.head.rotation.set(-(p.head || 0), 0, p.headR || 0); o.jaw.rotation.x = 0.5 * (p.jaw || 0); for (const l of o.lids) l.rotation.x = -1.6 + 1.5 * (p.blink || 0);
  const lg = p.legs !== undefined ? p.legs : 1, gr = p.grip || 0, cl = p.claw || 0;
  o.toeM.bumpScale = lerp(1.2, 6, p.scaly || 0); o.toeM.roughness = lerp(0.6, 1, p.scaly || 0); o.toeM.color.set(o.kind === 'haast' ? 0xd8b030 : 0xf0c020).lerp(new THREE.Color(0xa08850), 0.5 * (p.scaly || 0));
  o.feet.forEach((L, li) => { const reach = p.reach || 0; L.hip.rotation.set(lerp(-1.25, 0.5, lg) + reach * 0.35 + (p.pitch || 0) * lg, 0, 0); L.knee.rotation.set(lerp(-1.2, -0.6, lg) - reach * 0.5, 0, 0); L.foot.rotation.set(lerp(1.0, 0.1, lg) + reach * 0.3 + (p.footP || 0), 0, 0);
    for (const t of L.toes) { const c = gr * (t.back ? 1.2 : 1); t.t0.rotation.x = t.back ? -0.1 - 0.6 * c : 0.1 + 0.5 * c; t.s1.rotation.x = 0.45 * c; t.s2.rotation.x = 0.6 * c; t.tl.rotation.x = 0.2 * c - 0.3 * cl * (1 - c); t.tm.morphTargetInfluences[0] = cl; t.tl.scale.setScalar(lerp(1, 1.35, cl)); } });
}
const birdPart = (o, part, li = 0) => { o.root.updateMatrixWorld(true); const t = part === 'foot' ? o.feet[li].foot : part === 'head' ? o.head : part === 'tail' ? o.tail : o.body; return t.getWorldPosition(V(0, 0, 0)); };
const birdFeet = o => birdPart(o, 'foot', 0).add(birdPart(o, 'foot', 1)).multiplyScalar(0.5);
const birdTip = (o, i) => { o.root.updateMatrixWorld(true); return o.w[i].wr.localToWorld(V(0.32, 0, -0.12)); };

// ---------- Elefant ----------
const ELB = [[-1.8, 2.1, 0.001, 0.001, 0.001], [-1.72, 2.15, 0.5, 0.6, 0.7], [-1.35, 2.2, 0.88, 0.85, 1.05], [-0.6, 2.25, 1.02, 0.9, 1.2], [0.2, 2.3, 1.05, 0.95, 1.2], [0.9, 2.4, 1.0, 1.0, 1.15], [1.35, 2.48, 0.85, 0.92, 1.0], [1.65, 2.55, 0.55, 0.65, 0.7], [1.85, 2.6, 0.001, 0.001, 0.001]];
const EHD = [[-0.5, 0, 0.001, 0.001, 0.001], [-0.42, 0, 0.45, 0.5, 0.5], [-0.15, 0.05, 0.55, 0.65, 0.55], [0.15, 0.05, 0.5, 0.6, 0.5], [0.4, -0.08, 0.38, 0.45, 0.42], [0.55, -0.25, 0.26, 0.26, 0.3], [0.6, -0.35, 0.001, 0.001, 0.001]];
const elSkinM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 4 });
const ivoryM = new THREE.MeshStandardMaterial({ color: 0xf0e6cc, roughness: 0.4 }), nailM = new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: 0.6 });
const elCol = (c, x, y, z, ny) => { const n = fbm(x * 1.5 + 3, y * 1.5, z * 1.5, 3); c.set(0x8c8278).lerp(new THREE.Color(0x6e665e), clamp(n * 1.2 - 0.2)).lerp(new THREE.Color(0x9a7a5c), clamp(-ny * 0.8 + 0.1) * 0.6); };
const EGEO = (() => { const body = paintN(loftUV(ELB, 40, 30), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny)); const head = paintN(loftUV(EHD, 26, 24), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny));
  const legU = paintN(sweep([V(0, 0.15, 0), V(0, -0.4, 0), V(0, -0.9, 0)], u => [lerp(0.5, 0.36, u), lerp(0.55, 0.38, u)], 10, 16, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x, y, z, ny));
  const legL = paintN(sweep([V(0, 0.05, 0), V(0, -0.45, 0), V(0, -0.82, 0), V(0, -0.88, 0)], u => [lerp(0.36, 0.4, u), lerp(0.38, 0.41, u)], 10, 16, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x, y - 0.9, z, ny));
  const ear = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.3); s.bezierCurveTo(0.6, 0.7, 1.3, 0.5, 1.25, -0.1); s.bezierCurveTo(1.2, -0.7, 0.6, -1.15, 0.2, -1.2); s.bezierCurveTo(0.05, -0.8, 0.05, -0.3, 0, 0.3); const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 2, curveSegments: 18 }); g.translate(0, 0, -0.03); return paintN(g, (c, x, y, z, nx, ny) => elCol(c, x, y, z, 0.2)); })();
  return { body, head, legU, legL, ear }; })();
function makeEle(sc = 1) { const o = { root: new THREE.Group(), legs: [] }; scene.add(o.root); o.s0 = sc;
  mk(EGEO.body, elSkinM, o.root);
  o.head = grp(o.root, 0, 2.6, 1.85); o.head.scale.setScalar(1.25); mk(EGEO.head, elSkinM, o.head);
  o.trunk = []; let par = grp(o.head, 0, -0.32, 0.5); o.trunk0 = par; const n = 10;
  for (let i = 0; i < n; i++) { const r0 = lerp(0.26, 0.08, i / n), r1 = lerp(0.26, 0.08, (i + 1) / n); const seg = mk(paintN(sweep([V(0, 0.02, 0), V(0, -0.11, 0), V(0, -0.24, 0)], u => [lerp(r0, r1, u), lerp(r0, r1, u) * 0.95], 6, 14, V(1, 0, 0)), (c, x, y, z, nx, ny) => elCol(c, x + i, y, z, 0)), elSkinM, par); o.trunk.push(par); par = grp(par, 0, -0.22, 0); }
  o.trunkTip = par;
  for (const sx of [-1, 1]) { const tk = mk(sweep([V(0, 0, 0), V(0, -0.35, 0.15), V(0, -0.55, 0.45), V(sx * -0.05, -0.5, 0.8)], u => [0.085 * (1 - u * 0.75), 0.085 * (1 - u * 0.75)], 16, 10, V(1, 0, 0)), ivoryM, o.head); tk.position.set(sx * 0.28, -0.3, 0.32);
    const ea = grp(o.head, sx * 0.5, 0.15, -0.1); const em = mk(EGEO.ear, elSkinM, ea); em.rotation.y = Math.PI / 2; (o.ears = o.ears || []).push(ea);
    const e = mk(new THREE.SphereGeometry(0.05, 10, 8), pupilM, o.head, false); e.position.set(sx * 0.44, 0.08, 0.18); }
  for (const [x, z] of [[-0.55, 1.05], [0.55, 1.05], [-0.55, -1.05], [0.55, -1.05]]) { const L = { u: grp(o.root, x, 1.75, z) }; mk(EGEO.legU, elSkinM, L.u); L.l = grp(L.u, 0, -0.88, 0); mk(EGEO.legL, elSkinM, L.l);
    for (let k = -1; k <= 1; k++) { const nl = mk(padG, nailM, L.l, false); nl.scale.set(0.08, 0.06, 0.05); nl.position.set(k * 0.14, -0.82, 0.29 - Math.abs(k) * 0.05); } o.legs.push(L); }
  o.tail = grp(o.root, 0, 2.3, -1.72); mk(sweep([V(0, 0, 0), V(0, -0.5, -0.12), V(0, -1.1, -0.05)], u => [0.05 * (1 - u * 0.5), 0.05 * (1 - u * 0.5)], 10, 8), elSkinM, o.tail); const tuft = mk(padG, new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 1 }), o.tail); tuft.scale.set(0.06, 0.16, 0.06); tuft.position.set(0, -1.18, -0.05);
  o.root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
// pose: walk (Phase), stride, trunk (Krümmung), trunkSw, ear (Wedeln), swingX/Z (Pendel um Rücken), pivot (Pendelpunkt)
function poseEle(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; const s = (p.s || 1) * o.s0; o.root.scale.setScalar(s); o.root.position.copy(p.pos || V(0, 0, 0)); o.root.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0, 'YXZ');
  const ph = (p.walk || 0) * Math.PI * 2, st = p.stride !== undefined ? p.stride : 0; const offs = [0, 0.5, 0.75, 0.25]; const dang = p.dangle || 0;
  o.legs.forEach((L, i) => { const a = ph + offs[i] * Math.PI * 2; L.u.rotation.x = Math.sin(a) * 0.32 * st + dang * (i < 2 ? 0.35 : -0.35) * Math.sin(GT * 2 + i); L.l.rotation.x = Math.max(0, -Math.cos(a)) * 0.5 * st + dang * 0.3; });
  if (st > 0) o.root.position.y += Math.abs(Math.sin(ph * 2)) * 0.04 * s;
  const tc = p.trunk !== undefined ? p.trunk : 0.15, tsw = p.trunkSw || 0; o.trunk.forEach((g, i) => { if (i === 0) { g.rotation.set(-0.15 + (p.trunkUp || 0), 0, 0); return; } g.rotation.set(-tc * (0.1 + i * 0.03) - (p.trunkUp || 0) * 0.25, 0, tsw * 0.08 * Math.sin(GT * 1.5 - i * 0.5)); });
  o.head.rotation.set(-(p.head || 0), p.headY || 0, 0); o.ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * (0.45 + (p.ear || 0) * (0.5 + 0.5 * Math.sin(GT * 3 + i))); });
  o.tail.rotation.set(0.2, 0, 0.3 * Math.sin(GT * 2)); }
const eleBack = o => { o.root.updateMatrixWorld(true); return o.root.localToWorld(V(0, 3.25, 0.2)); };

// ---------- Küken ----------
const downTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 5000; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.6)' : 'rgba(120,120,120,0.4)'; g.lineWidth = 1.5; const x = r() * w, y = r() * h, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); } }, 3);
function makeChick() { const o = { root: new THREE.Group() }; scene.add(o.root); const m = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 1, map: downTex, bumpMap: downTex, bumpScale: 3 });
  o.body = grp(o.root, 0, 0.28, 0); mk(new THREE.SphereGeometry(0.28, 24, 18), m, o.body).scale.set(1, 1.05, 1.1); o.belly = o.body.children[0];
  o.neck = grp(o.body, 0, 0.22, 0.08); o.head = grp(o.neck, 0, 0.12, 0.04); mk(new THREE.SphereGeometry(0.15, 20, 16), m, o.head);
  const bm = new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.4 }); o.up = mk(sweep([V(0, 0, 0.1), V(0, 0.005, 0.17), V(0, -0.02, 0.22), V(0, -0.045, 0.225)], u => [0.05 * (1 - u) + 0.004, 0.04 * (1 - u) + 0.004], 12, 10), bm, o.head);
  o.jaw = grp(o.head, 0, -0.03, 0.1); mk(sweep([V(0, 0, 0), V(0, -0.01, 0.06), V(0, -0.012, 0.1)], u => [0.04 * (1 - u) + 0.004, 0.015 * (1 - u) + 0.003], 10, 10), new THREE.MeshStandardMaterial({ color: 0xe8c030, roughness: 0.5 }), o.jaw);
  const gape = mk(new THREE.SphereGeometry(1, 12, 8), mouthM2, o.head, false); gape.scale.set(0.035, 0.012, 0.06); gape.position.set(0, -0.025, 0.15); o.gape = gape;
  for (const sx of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.03, 12, 10), pupilM, o.head, false); e.position.set(sx * 0.1, 0.03, 0.09); const gl = mk(new THREE.SphereGeometry(0.008, 6, 6), glintM, e, false); gl.position.set(0.008, 0.01, 0.024);
    const wg = grp(o.body, sx * 0.25, 0.05, 0); mk(new THREE.SphereGeometry(1, 10, 8), m, wg).scale.set(0.05, 0.14, 0.11); wg.children[0].position.y = -0.08; (o.wings = o.wings || []).push(wg); }
  for (const sx of [-1, 1]) { const f = mk(new THREE.CylinderGeometry(0.025, 0.03, 0.12, 8), new THREE.MeshStandardMaterial({ color: 0xe8c030, roughness: 0.6 }), o.root); f.position.set(sx * 0.1, 0.05, 0.05); }
  o.root.traverse(x => { if (x.isMesh) x.castShadow = true; }); return o; }
function poseChick(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; o.root.position.copy(p.pos || V(0, 0, 0)); o.root.rotation.set(0, p.yaw || 0, 0); o.root.scale.setScalar(p.s || 1);
  const b = p.beg || 0, t = GT * 7 + (p.ph || 0); o.neck.rotation.x = -0.6 * b - 0.1 * b * Math.sin(t); o.head.rotation.x = -0.5 * b; o.jaw.rotation.x = (0.15 + 0.55 * b * (0.6 + 0.4 * Math.sin(t * 1.3))) * (p.open !== undefined ? p.open : 1); o.gape.visible = o.jaw.rotation.x > 0.1;
  o.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.2 + 0.6 * b * (0.5 + 0.5 * Math.sin(t * 2))) * (i ? 1 : -1); }); o.body.position.y = 0.28 + Math.abs(Math.sin(t)) * 0.04 * b + (p.hop || 0); o.belly.scale.set(1 + 0.25 * (p.fat || 0), 1.05 + 0.1 * (p.fat || 0), 1.1 + 0.2 * (p.fat || 0)); }

// ---------- Hase, Moa, Schiff ----------
function makeHare() { const o = { root: new THREE.Group() }; scene.add(o.root); const m = new THREE.MeshStandardMaterial({ color: 0x9a7a58, roughness: 1, map: downTex });
  mk(new THREE.SphereGeometry(0.12, 16, 12), m, o.root).scale.set(1, 0.9, 1.4); o.root.children[0].position.set(0, 0.12, 0); const h = mk(new THREE.SphereGeometry(0.065, 14, 10), m, o.root); h.position.set(0, 0.2, 0.14); h.scale.set(1, 1, 1.25);
  for (const sx of [-1, 1]) { const e = mk(new THREE.SphereGeometry(1, 10, 8), m, o.root); e.scale.set(0.018, 0.1, 0.035); e.position.set(sx * 0.03, 0.3, 0.11); e.rotation.set(-0.3, 0, sx * 0.15); const ey = mk(new THREE.SphereGeometry(0.012, 8, 6), pupilM, o.root); ey.position.set(sx * 0.048, 0.215, 0.17); }
  const tl = mk(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: 0xf4f0e8 }), o.root); tl.position.set(0, 0.15, -0.16); o.root.traverse(x => { if (x.isMesh) x.castShadow = true; }); return o; }
function makeMoa() { const o = { root: new THREE.Group() }; scene.add(o.root); const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: plumeTex, bumpMap: plumeTex, bumpScale: 3 });
  const bg = paintN(loftUV([[-0.7, 0, 0.001, 0.001, 0.001], [-0.6, 0.02, 0.3, 0.3, 0.32], [-0.3, 0.02, 0.48, 0.42, 0.5], [0.1, 0.05, 0.5, 0.45, 0.52], [0.45, 0.12, 0.36, 0.38, 0.4], [0.62, 0.2, 0.001, 0.001, 0.001]], 30, 24), (c, x, y, z, nx, ny) => c.set(0x6a4a2a).lerp(new THREE.Color(0x3a2816), clamp(0.4 - ny * 0.6 + fbm(x * 5, y * 5, z * 5) - 0.5)));
  o.body = grp(o.root, 0, 1.45, 0); mk(bg, m, o.body);
  o.neck = grp(o.body, 0, 0.25, 0.5); mk(paintN(sweep([V(0, 0, 0), V(0, 0.5, 0.2), V(0, 1.0, 0.25), V(0, 1.3, 0.35)], u => [lerp(0.2, 0.08, u), lerp(0.22, 0.09, u)], 16, 12), (c, x, y) => c.set(0x5a3e22)), m, o.neck);
  o.head = grp(o.neck, 0, 1.32, 0.38); mk(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 1 }), o.head).scale.set(1, 0.9, 1.3); mk(sweep([V(0, -0.02, 0.1), V(0, -0.04, 0.22), V(0, -0.07, 0.28)], u => [0.045 * (1 - u) + 0.005, 0.04 * (1 - u) + 0.005], 10, 8), new THREE.MeshStandardMaterial({ color: 0xc8b48a, roughness: 0.5 }), o.head);
  for (const sx of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.02, 8, 6), pupilM, o.head); e.position.set(sx * 0.08, 0.03, 0.08); }
  o.legs = []; for (const sx of [-1, 1]) { const L = { u: grp(o.root, sx * 0.25, 1.4, 0.05) }; mk(sweep([V(0, 0, 0), V(0, -0.35, 0.05), V(0, -0.7, 0)], u => [lerp(0.17, 0.09, u), lerp(0.19, 0.1, u)], 10, 10), m, L.u); L.l = grp(L.u, 0, -0.7, 0); mk(sweep([V(0, 0, 0), V(0, -0.35, -0.05), V(0, -0.68, 0)], u => [0.055, 0.06], 8, 10), new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.7, bumpMap: scaleTex, bumpScale: 2 }), L.l);
    for (const a of [-0.5, 0, 0.5]) { const t = mk(sweep([V(0, 0, 0), V(0, -0.02, 0.12), V(0, -0.02, 0.22)], u => [0.03 * (1 - 0.5 * u), 0.025], 6, 8), L.l.children[0].material, L.l); t.position.y = -0.68; t.rotation.y = a; } o.legs.push(L); }
  o.root.traverse(x => { if (x.isMesh) x.castShadow = true; }); return o; }
function poseMoa(o, p = {}) { o.root.visible = p.vis !== false; if (!o.root.visible) return; o.root.position.copy(p.pos); o.root.rotation.set(0, p.yaw || 0, 0); o.root.scale.setScalar(p.s || 1); const ph = (p.walk || 0) * Math.PI * 2, st = p.stride || 0;
  o.legs.forEach((L, i) => { const a = ph + i * Math.PI; L.u.rotation.x = Math.sin(a) * 0.5 * st - 0.15; L.l.rotation.x = Math.max(0, -Math.cos(a)) * 0.7 * st + 0.15; }); o.body.position.y = 1.45 + Math.abs(Math.sin(ph)) * 0.06 * st - (p.duck || 0) * 0.25; o.body.rotation.x = 0.1 + (p.duck || 0) * 0.3;
  o.neck.rotation.x = -0.15 + (p.neck || 0); o.head.rotation.x = 0.2; }
function makeShip() { const o = { root: new THREE.Group() }; scene.add(o.root); o.root.scale.setScalar(3); const wood = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.85, bumpMap: wrinkTex, bumpScale: 1 });
  const hull = loft([[-3.2, 0.9, 0.001, 0.001, 0.001], [-2.9, 0.6, 0.9, 0.4, 1.1], [-1.5, 0.5, 1.4, 0.45, 1.3], [0.5, 0.5, 1.45, 0.45, 1.3], [2.2, 0.6, 1.0, 0.4, 1.0], [3.4, 1.1, 0.2, 0.3, 0.3], [3.7, 1.5, 0.001, 0.001, 0.001]], 30, 20); const hm = mk(hull, wood, o.root); hm.position.y = 0.1;
  const deck = mk(new THREE.BoxGeometry(2.4, 0.08, 5.6), new THREE.MeshStandardMaterial({ color: 0xa07a50, roughness: 0.9 }), o.root); deck.position.y = 0.95;
  const mast = mk(new THREE.CylinderGeometry(0.08, 0.1, 7, 8), wood, o.root); mast.position.set(0, 4.3, 0.6);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 6.5); s.quadraticCurveTo(2.5, 3, 4.5, -0.5); s.lineTo(0, 0); const sail = mk(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: 0.9, side: THREE.DoubleSide }), o.root); sail.rotation.y = -Math.PI / 2; sail.position.set(0.1, 1.6, -1.6);
  const yard = mk(new THREE.CylinderGeometry(0.05, 0.05, 8.2, 6), wood, o.root); yard.position.set(0.1, 5.0, 0.6); yard.rotation.x = 0.95;
  return o; }
// ---------- Landschaft ----------
const RS = 18; // Roch-Größe (Adler × 26)
const savTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#b89a5a'; g.fillRect(0, 0, w, h); const r = rng(21);
  for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, rr = 6 + r() * 40; const c = r(); g.fillStyle = c < 0.4 ? 'rgba(150,120,60,0.25)' : c < 0.7 ? 'rgba(205,180,110,0.25)' : c < 0.85 ? 'rgba(120,110,60,0.22)' : 'rgba(170,110,70,0.2)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,70,30' : '230,210,150'},0.35)`; g.fillRect(r() * w, r() * h, 2, 3); } }, 60);
const sav = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: 0xffffff, map: savTex, roughness: 1 })); sav.rotation.x = -Math.PI / 2; sav.receiveShadow = true; garden.add(sav);
// Grasbüschel (instanziert, golden)
const SGR = (() => { const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.03, 0, 0, 0.03, 0, 0, -0.02, 0.3, 0.04, 0.02, 0.3, 0.04, 0.0, 0.6, 0.12], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 70000, im = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 }), N); const r = rng(5), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < N; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.6) * 110; const cx = Math.cos(a) * d, cz = Math.sin(a) * d + 5; const cl = Math.floor(r() * 7); for (let k = 0; k < 1 && i < N; k++) { const x = cx + (r() - 0.5) * 0.6, z = cz + (r() - 0.5) * 0.6;
      q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.6, r() * 6.3, (r() - 0.5) * 0.6)); const s = 0.6 + r() * 1.0; m4.compose(V(x, 0, z), q, V(s, s * (0.6 + r() * 0.8), s)); im.setMatrixAt(i, m4); c.setHSL(0.11 + r() * 0.04, 0.45 + r() * 0.15, 0.42 + r() * 0.18); im.setColorAt(i, c); } }
  im.receiveShadow = true; garden.add(im); return im; })();
// Akazien
const leafM = new THREE.MeshStandardMaterial({ color: 0x5a7a2a, roughness: 0.9, flatShading: true }), barkM = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 });
function acacia(x, z, s, r) { const g = grp(garden, x, 0, z); g.scale.setScalar(s); g.rotation.y = r() * 6.3; const lean = (r() - 0.5) * 0.6;
  mk(sweep([V(0, 0, 0), V(lean * 0.5, 1.5, 0), V(lean, 3, 0.2), V(lean * 1.2, 3.8, 0.3)], u => [0.22 * (1 - 0.5 * u), 0.22 * (1 - 0.5 * u)], 10, 8), barkM, g);
  for (const [bx, bz] of [[1.4, 0.3], [-1.2, -0.4], [0.2, 1.2]]) mk(sweep([V(lean, 3.2, 0.2), V(lean + bx * 0.6, 3.9, bz * 0.6), V(lean + bx, 4.3, bz)], u => [0.1 * (1 - 0.6 * u), 0.1 * (1 - 0.6 * u)], 8, 6), barkM, g);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + r(), d = 0.6 + r() * 1.4; const c = mk(new THREE.IcosahedronGeometry(1, 1), leafM, g); c.position.set(lean + Math.cos(a) * d, 4.4 + r() * 0.3, Math.sin(a) * d); c.scale.set(1.3 + r() * 0.6, 0.38, 1.2 + r() * 0.6); }
  const c = mk(new THREE.IcosahedronGeometry(1, 1), leafM, g); c.position.set(lean, 4.6, 0); c.scale.set(2.2, 0.45, 2.0); return g; }
{ const r = rng(31); for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = 30 + Math.pow(r(), 0.7) * 380; acacia(Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 0.8, r); }
  for (const [x, z] of [[14, -12], [-20, -6], [26, 18]]) acacia(x, z, 1.4, r); }
// Felsen
const rockM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 3, flatShading: false });
function rockGeo(seed, det = 3) { const g = new THREE.IcosahedronGeometry(1, det); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = fbm(v.x * 1.6 + seed, v.y * 1.6, v.z * 1.6, 4); v.multiplyScalar(0.75 + 0.5 * n); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  return paintN(g, (c, x, y, z, nx, ny) => { const n = fbm(x * 3 + seed, y * 3, z * 3, 3); c.set(0x9a8a78).lerp(new THREE.Color(0x6a5e52), clamp(n * 1.4 - 0.3)).lerp(new THREE.Color(0x8a7a50), clamp(ny - 0.5) * 0.5); }); }
const R0 = V(-9, 0, 12); // Felsenkuppe mit Adlernest
{ const r = rng(9); for (let i = 0; i < 9; i++) { const m = mk(rockGeo(i * 3.1), rockM, garden); const a = r() * 6.28, d = i ? 0.8 + r() * 1.6 : 0; m.position.set(R0.x + Math.cos(a) * d, i ? 0.3 : 0.6, R0.z + Math.sin(a) * d); m.scale.set(i ? 0.6 + r() * 0.6 : 1.3, i ? 0.5 + r() * 0.4 : 0.9, i ? 0.6 + r() * 0.6 : 1.2); m.rotation.y = r() * 6; } }
// Nester (Zweige / Baumstämme)
function nest(cx, cy, cz, R, n, rad, seed) { const g = grp(garden, cx, cy, cz); const r = rng(seed); const geo = new THREE.CylinderGeometry(1, 1, 1, 7); geo.rotateZ(Math.PI / 2); const im = new THREE.InstancedMesh(geo, barkM, n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = R * (0.75 + r() * 0.45), y = (r() - 0.2) * R * 0.28 + (d - R * 0.7) * 0.4; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, -a + Math.PI / 2 + (r() - 0.5) * 1.1, (r() - 0.5) * 0.5)); const L = R * (0.5 + r() * 0.6); m4.compose(V(Math.cos(a) * d, y, Math.sin(a) * d), q, V(L, rad * (0.7 + r() * 0.6), rad * (0.7 + r() * 0.6))); im.setMatrixAt(i, m4); }
  im.castShadow = im.receiveShadow = true; g.add(im); const bowl = mk(new THREE.CylinderGeometry(R * 0.85, R * 0.6, R * 0.2, 24), new THREE.MeshStandardMaterial({ color: 0x8a7a50, roughness: 1, map: savTex }), g); bowl.position.y = -R * 0.02; return g; }
const N0 = R0.clone().add(V(0.2, 1.42, 0.1)); const nestS = nest(N0.x, N0.y, N0.z, 0.45, 110, 0.014, 4);
// Berg mit Gipfelplateau (Nest) und steiler Klippe nach Südosten
const PK = V(-170, 0, -430), PH = 175, PR = 230;
const mtn = (() => { const NR = 90, NA = 160; const pos = [], idx = []; const hf = (r, a) => { const cliff = clamp(Math.cos(a - 0.35) * 1.6 - 0.2); const k = r / PR; const P0 = 0.11, P1 = 0.18; if (k < P0) return PH * (1 - k * 0.15) + (fbm(Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.1, 3, 3) - 0.5) * 1.2;
    const gentle = Math.pow(1 - clamp((k - P0) / (1 - P0)), 1.5) * (1 - P0 * 0.15); const cp = k < P1 ? 1 - (k - P0) / (P1 - P0) * 0.55 : 0.45 * Math.pow(1 - clamp((k - P1) / (1 - P1)), 1.3);
    const n = fbm(Math.cos(a) * r * 0.02 + 5, Math.sin(a) * r * 0.02, 1, 5); return PH * lerp(gentle, cp, cliff) * (0.9 + 0.2 * n) + (n - 0.5) * 14 * clamp((k - P0) * 8); };
  for (let i = 0; i < NR; i++) { const r = Math.pow(i / (NR - 1), 1.3) * PR; for (let j = 0; j < NA; j++) { const a = j / NA * 6.283; pos.push(PK.x + Math.cos(a) * r, hf(r, a), PK.z + Math.sin(a) * r); } }
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA, c = a + NA, d = b + NA; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  paintN(g, (c, x, y, z, nx, ny) => { const n = fbm(x * 0.05, y * 0.05, z * 0.05, 4); c.set(0x8a8070).lerp(new THREE.Color(0x5e564e), clamp(n * 1.6 - 0.4)); if (ny < 0.6) c.lerp(new THREE.Color(0x6a6058), 0.4); if (y < 30) c.lerp(new THREE.Color(0x8a7a48), clamp((30 - y) / 30) * clamp(ny)); if (y > 120 && ny > 0.75 && y < PH - 3) c.lerp(new THREE.Color(0xf4f4f8), clamp((ny - 0.75) * 5) * clamp((y - 120) / 30)); });
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 2 })); m.receiveShadow = true; m.castShadow = true; garden.add(m); return m; })();
const TOP = V(PK.x, PH, PK.z); const DIRC = V(Math.cos(0.35), 0, Math.sin(0.35)); const NT = TOP.clone().addScaledVector(DIRC, -6); const nestT = nest(NT.x, NT.y + 2, NT.z, 15, 150, 1.0, 7);
const EDGE = TOP.clone().addScaledVector(DIRC, 33); // Klippenkante // Klippenkante
// Fernes Gebirge
{ const r = rng(12); const m = new THREE.MeshStandardMaterial({ color: 0x8a94a8, roughness: 1, flatShading: true }), sn = new THREE.MeshStandardMaterial({ color: 0xf0f2f6, roughness: 0.9, flatShading: true });
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * 0.2, d = 800 + r() * 150, h = 120 + r() * 160; const c = mk(new THREE.ConeGeometry(h * 1.1, h, 7), m, garden, false); c.position.set(Math.cos(a) * d, h / 2 - 5, Math.sin(a) * d); c.rotation.y = r() * 3; const cap = mk(new THREE.ConeGeometry(h * 0.28, h * 0.25, 7), sn, garden, false); cap.position.set(c.position.x, h - h * 0.125 - 5 + 0.5, c.position.z); cap.rotation.y = c.rotation.y; } }
// Wolken
const cloudM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x404448, flatShading: true });
function cloud(x, y, z, s, r) { const g = grp(garden, x, y, z); g.scale.setScalar(s); for (let i = 0; i < 7; i++) { const c = mk(new THREE.IcosahedronGeometry(1, 1), cloudM, g, false); c.position.set((r() - 0.5) * 3, r() * 0.6, (r() - 0.5) * 1.6); c.scale.setScalar(0.7 + r() * 0.7); c.scale.y *= 0.7; } return g; }
const CLOUDS = []; { const r = rng(13); for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = 190 + r() * 450; CLOUDS.push(cloud(PK.x + Math.cos(a) * d, 110 + r() * 70, PK.z + Math.sin(a) * d * 0.8, 8 + r() * 10, r)); } }
// Thermik-Säule
const TH = V(-60, 0, -160); const thermM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } },
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform float t; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 1.5); float w = 0.55 + 0.45 * sin(vUv.y * 40.0 - t * 4.0 + vUv.x * 6.283 * 2.0); float fade = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.75, vUv.y); gl_FragColor = vec4(vec3(1.0, 0.5, 0.15) * f * w * fade * k * 0.45, 1.0); }' });
const thermal = new THREE.Mesh(new THREE.CylinderGeometry(55, 30, 260, 48, 1, true), thermM); thermal.position.copy(TH).add(V(0, 130, 0)); garden.add(thermal);
// Staubwolken (Sprites)
function dust(c, k, R, seed, n = 40, h = 8) { if (k <= 0 || k >= 1) return; const r = rng(seed); const foc = H / 2 / Math.tan(camera.fov * Math.PI / 360);
  svg.push('<defs><radialGradient id="dg"><stop offset="0" stop-color="rgb(205,178,128)" stop-opacity="0.85"/><stop offset="0.6" stop-color="rgb(205,178,128)" stop-opacity="0.35"/><stop offset="1" stop-color="rgb(205,178,128)" stop-opacity="0"/></radialGradient></defs>');
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = R * (0.3 + 0.7 * r()) * (0.4 + 0.6 * easeOut(k)); const p = V(c.x + Math.cos(a) * d, c.y + h * (0.2 + r() * 0.8) * easeOut(k), c.z + Math.sin(a) * d); const dep = p.clone().applyMatrix4(camera.matrixWorldInverse).z; if (dep > -1) continue;
    const [x, y] = proj(p); const rr = R * (0.15 + 0.18 * r()) * (0.5 + k) * foc / -dep; svg.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(0)}" fill="url(#dg)" opacity="${(0.65 * (1 - k)).toFixed(2)}"/>`); } }
// Meer + Schiff (Sage), Neuseeland
const SEA = V(-1500, 0, 0); const seaTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a6a8a'; g.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(255,255,255,${0.1 + r() * 0.25})`; g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 4, x + 18, y); g.stroke(); } }, 40);
const sea = new THREE.Mesh(new THREE.CircleGeometry(700, 48), new THREE.MeshStandardMaterial({ map: seaTex, color: 0xffffff, roughness: 0.3, metalness: 0.1 })); sea.rotation.x = -Math.PI / 2; sea.position.copy(SEA).add(V(0, 0.3, 0)); garden.add(sea); sea.receiveShadow = true;
const ship = makeShip(); ship.root.position.copy(SEA); garden.add(ship.root);
const NZ = V(1500, 0, 0); const nzG = new THREE.Mesh(new THREE.CircleGeometry(420, 48), new THREE.MeshStandardMaterial({ color: 0x6a8a3a, map: savTex, roughness: 1 })); nzG.rotation.x = -Math.PI / 2; nzG.position.copy(NZ).add(V(0, 0.05, 0)); nzG.receiveShadow = true; garden.add(nzG);
{ const r = rng(44); const tm = new THREE.MeshStandardMaterial({ color: 0x2e4a22, roughness: 0.9, flatShading: true }), fm = new THREE.MeshStandardMaterial({ color: 0x4a7a2a, roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = 40 + r() * 300; const x = NZ.x + Math.cos(a) * d, z = NZ.z + Math.sin(a) * d; const h = 8 + r() * 10; const t = mk(new THREE.ConeGeometry(h * 0.3, h, 7), tm, garden); t.position.set(x, h / 2 + 1.5, z); const tr = mk(new THREE.CylinderGeometry(0.25, 0.35, 3, 6), barkM, garden); tr.position.set(x, 1.5, z); }
  for (let i = 0; i < 160; i++) { const a = r() * 6.283, d = 6 + r() * 60; const f = mk(new THREE.IcosahedronGeometry(1, 0), fm, garden); f.position.set(NZ.x + Math.cos(a) * d, 0.3, NZ.z + Math.sin(a) * d); f.scale.set(1 + r(), 0.5 + r() * 0.4, 1 + r()); } }
// ---------- UI ----------
const $ = id => document.getElementById(id);
const capEl = $('cap'), labEl = $('labels'), svgEl = $('svg'), badge = $('badge'), cta = $('cta');
let ui = [], svg = [];
function proj(p) { const v = p.clone().project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
function pill(text, x, y, k, color = '#f3c63f') { return; if (k <= 0) return; ui.push(`<div class="pill" style="left:${x}px;top:${y}px;border-color:${color};transform:translate(-50%,-50%) scale(${back(k)})">${text}</div>`); }
function label3(text, p, k, dx = 0, dy = -140) { if (k <= 0) return; const [x, y] = proj(p); const half = text.length * 13 + 20; const lx = clamp(x + dx, half + 30, W - half - 30), ly = clamp(y + dy, 120, H - 120);
  const ex = lerp(lx, x, ease(k)), ey = lerp(ly + 6, y, ease(k)); const ang = Math.atan2(ey - (ly + 6), ex - lx); const ah = (a, r) => `${ex - Math.cos(ang + a) * r},${ey - Math.sin(ang + a) * r}`;
  svg.push(`<g opacity="${clamp(k * 2)}"><line x1="${lx}" y1="${ly + 6}" x2="${ex}" y2="${ey}" stroke="#3a3a3a" stroke-width="7" stroke-linecap="round"/><line x1="${lx}" y1="${ly + 6}" x2="${ex}" y2="${ey}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <polygon points="${ex},${ey} ${ah(0.45, 22)} ${ah(-0.45, 22)}" fill="#fff" stroke="#3a3a3a" stroke-width="3"/></g>`);
  ui.push(`<div class="lab" style="left:${lx}px;top:${ly}px;transform:translate(-50%,-100%) scale(${back(k)})">${text}</div>`); }
function gauge(x, y, val, k, text, col) {
  if (k <= 0) return; const R = 150; const arc = (a0, a1, c) => { const p0 = [x + R * Math.cos(Math.PI + a0 * Math.PI), y + R * Math.sin(Math.PI + a0 * Math.PI)], p1 = [x + R * Math.cos(Math.PI + a1 * Math.PI), y + R * Math.sin(Math.PI + a1 * Math.PI)]; return `<path d="M${p0[0]} ${p0[1]} A${R} ${R} 0 0 1 ${p1[0]} ${p1[1]}" stroke="${c}" stroke-width="34" fill="none"/>`; };
  const ang = Math.PI + clamp(val) * Math.PI; const nx = x + (R - 30) * Math.cos(ang), ny = y + (R - 30) * Math.sin(ang);
  svg.push(`<g transform="translate(${x},${y}) scale(${back(k) * 0.78}) translate(${-x},${-y})">
    <path d="M${x - R - 30} ${y + 10} A${R + 30} ${R + 30} 0 0 1 ${x + R + 30} ${y + 10} Z" fill="#fff" stroke="#000" stroke-width="8"/>
    ${arc(0.02, 0.33, '#e8483b')}${arc(0.34, 0.66, '#f3c63f')}${arc(0.67, 0.98, '#3ddc84')}
    <text x="${x}" y="${y - 62}" text-anchor="middle" font-family="M" font-weight="900" font-size="30" fill="#111">BEISSKRAFT</text>
    <line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" stroke="#111" stroke-width="12" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="16" fill="#111"/>
    <text x="${x}" y="${y + 92}" text-anchor="middle" font-family="M" font-weight="900" font-size="64" fill="${col}" stroke="#000" stroke-width="12" paint-order="stroke">${text}</text></g>`);
}

// ---------- Kamera ----------
let LOOK = V(0, 0, 0), CUT = 0, GT = 0, GI = 0;
function cam(pos, look, fov = 40, t = 0, shake = 0.03) {
  LOOK = look.clone();
  camera.position.copy(pos).add(V(Math.sin(t * 1.1) * shake, Math.sin(t * 1.7 + 1) * shake, Math.cos(t * 0.9) * shake));
  camera.fov = fov;
  // sanfte Kreisfahrt um den Blickpunkt (keine starren Standbilder) + kurzer Zoom-Push nach jedem Schnitt
  const u = GT - Math.max(S[GI].start, CUT); const off = camera.position.clone().sub(look).applyAxisAngle(V(0, 1, 0), 0.05 * u * (GI % 2 ? 1 : -1));
  if (GT > 0.3 && u < 0.35) { const k = easeOut(u / 0.35); off.multiplyScalar(1 + (1 - k) * 0.12); camera.fov += (1 - k) * 7; }
  camera.position.copy(look).add(off);
  camera.updateProjectionMatrix(); camera.lookAt(look); camera.updateMatrixWorld(true);
}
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
let FILT = 'none', BOK = 1;
const roc = makeBird('eagle'), eagle = makeBird('eagle'), haast = makeBird('haast');
const eles = [makeEle(1), makeEle(0.92), makeEle(1.05), makeEle(0.6), makeEle(0.95)], ele = eles[0];
const chicks = [makeChick(), makeChick(), makeChick()], hare = makeHare(), moa = makeMoa();
function hideAll() { [roc, eagle, haast].forEach(o => poseBird(o, { vis: false })); eles.forEach(e => poseEle(e, { vis: false })); chicks.forEach(c => poseChick(c, { vis: false })); hare.root.visible = false; poseMoa(moa, { vis: false }); thermM.uniforms.k.value = 0; thermal.visible = false; }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { mood(md); ground.visible = false; sky.visible = true; world.visible = true; GRASS.visible = false; scene.background = null; scene.fog.near = 120; scene.fog.far = 1100; hideAll(); thermM.uniforms.t.value = T; }
// ---------- Helfer für Flug / Tragen ----------
function placeFeet(o, opts, target) { poseBird(o, Object.assign({}, opts, { pos: V(0, 0, 0) })); const f = birdFeet(o); o.root.position.copy(target).sub(f); o.root.updateMatrixWorld(true); return o.root.position.clone(); }
function hang(e, F, opts) { poseEle(e, Object.assign({}, opts, { pos: V(0, 0, 0) })); const b = eleBack(e); e.root.position.copy(F).sub(b); e.root.updateMatrixWorld(true); }
const HERD = [[V(4, 0, -2), 1.2], [V(9, 0, -7), 2.5], [V(13, 0, 1), -0.6], [V(6.5, 0, -9.5), 0.4], [V(16, 0, -5), 2.1]];
function herd(T, skip = [0], alt = null) { HERD.forEach(([p0, y], i) => { if (skip.includes(i)) return; const p = alt ? alt[i] : p0; poseEle(eles[i], { pos: p, yaw: y + 0.1 * Math.sin(T * 0.3 + i), trunk: 0.3 + 0.25 * Math.sin(T * 0.8 + i * 2), trunkSw: 1, ear: 0.2, head: -0.05 }); }); }
function chicksAt(c, s, T, opt = {}) { chicks.forEach((ch, i) => { const a = i / 3 * 6.283 + 0.6; poseChick(ch, Object.assign({ pos: c.clone().add(V(Math.cos(a) * 0.42 * s, 0, Math.sin(a) * 0.42 * s)), yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) + (opt.turn || 0), s, beg: 1, ph: i * 2.1 }, opt)); }); }
const G0 = V(-4, 0, 9);
function windLines(p, k, T) { if (k <= 0) return; const [x, y] = proj(p); for (let i = 0; i < 6; i++) { const yy = y - 260 + i * 95, ph = ((T * 1.6 + i * 0.37) % 1); const x0 = x - 520 + ph * 300; svg.push(`<path d="M${x0} ${yy} q 120 -30 240 0 t 240 0" fill="none" stroke="rgba(255,255,255,${(0.8 * k * Math.sin(ph * Math.PI)).toFixed(2)})" stroke-width="9" stroke-linecap="round"/>`); } }
function bar(label, v, k, col) { if (k <= 0) return; const s = back(k); svg.push(`<g transform="translate(540,1330) scale(${s}) translate(-540,-1330)"><text x="540" y="1300" text-anchor="middle" font-family="M" font-weight="900" font-size="46" fill="#fff" stroke="#000" stroke-width="9" paint-order="stroke">${label}</text><rect x="250" y="1320" width="580" height="60" rx="18" fill="#111c" stroke="#000" stroke-width="7"/><rect x="258" y="1328" width="${(564 * clamp(v)).toFixed(0)}" height="44" rx="12" fill="${col}"/></g>`); }
function counter(txt, k) { if (k <= 0) return; svg.push(`<text x="540" y="1330" text-anchor="middle" font-family="M" font-weight="900" font-size="78" fill="#ffe14a" stroke="#000" stroke-width="13" paint-order="stroke">${txt}</text>`); }
// Flugbahn im Aufwind (Spirale um TH)
const spiral = (u) => { const a = u * Math.PI * 2 * 1.6 + 0.6; return TH.clone().add(V(Math.cos(a) * 46, 45 + 120 * u, Math.sin(a) * 46)); };
const shots = [
  // 0: Adler mit hungrigen Küken, Hase reicht nicht – Blick zum Elefanten
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; sunAt2(N0, 6); herd(T, []);
    const tE = WP(0, 'elefanten'), tB = WP(0, 'bräuchtest'); const look = ease(clamp((T - tB) / (tE - tB + 0.3)));
    poseBird(eagle, { pos: N0.clone().add(V(0.62, -0.08, 0.15)), yaw: lerp(-1.9, -0.8, look), spread: 0, legs: 1, pitch: 0.85, neck: -0.65, head: 0.15 - 0.2 * look, headY: lerp(0.3, 0.6, look), T });
    chicksAt(N0.clone().add(V(-0.08, 0.0, 0)), 0.36, T, { beg: 1 }); hare.root.visible = T > WP(0, 'hase') - 0.2; hare.root.position.copy(N0).add(V(0.12, 0.1, 0.36)); hare.root.rotation.set(0, 1.4, Math.PI / 2 * 0.95); hare.root.scale.setScalar(0.9);
    const u = ease(clamp((T - tB + 0.2) / (tE - tB + 1.2))); const cp = N0.clone().add(V(0.7, 0.6, 3.3)).lerp(N0.clone().add(V(-3.5, 3.0, 10.5)), u); const lk = N0.clone().add(V(0.35, 0.3, 0.05)).lerp(V(4, 2.0, -2), u); cm(cp, lk, 40, T);
    chip('🦅 ADLER', 540, 470, kk(T, 0, 'adler'), '#f3c63f'); chip('🐣 HUNGRIGE KÜKEN', 540, 560, kk(T, 0, 'küken'), '#f3c63f'); chip('🐇 HASE REICHT NICHT', 540, 650, kk(T, 0, 'hase'), '#e8483b');
    if (u < 0.3) icon(false, 540, 1340, kk(T, 0, 'reicht')); label3('🐘 ELEFANT', V(4, 4.6, -2), kk(T, 0, 'elefanten'), 0, -120); },
  // 1: Adler auf dem Elefantenrücken – nur ein Fleck
  (T) => { stage(1, T); const t0 = S[1].start; const k = (T - t0) / 7; const p = V(-4, 0, 1).lerp(V(1, 0, 1), k); sunAt2(p, 8); herd(T);
    poseEle(ele, { pos: p, yaw: Math.PI / 2, walk: k * 5 / 2.3, stride: 1, trunk: 0.25, trunkSw: 1, ear: 0.25 });
    const b = eleBack(ele); placeFeet(eagle, { yaw: Math.PI / 2, spread: 0, legs: 1, pitch: 0.8, neck: -0.6, headY: 0.5 * Math.sin(T), T }, b);
    cm(p.clone().add(V(-3.5, 2.2, 12.5)), p.clone().add(V(0.5, 1.9, 0)), 40, T);
    chip('🐘 ELEFANT: 6 TONNEN', 540, 470, kk(T, 1, 'elefant'), '#9aa4b0'); chip('⚖️ = 1000 ADLER', 540, 560, kk(T, 1, 'tausend'), '#e8483b');
    ring(b.clone().add(V(0, 0.35, 0)), kk(T, 1, 'fleck'), '#ffe14a', 60); label3('DU', b.clone().add(V(0, 0.75, 0)), kk(T, 1, 'rücken'), 0, -170); },
  // 2: Wachstum auf Riesengröße – Schatten über der Herde
  (T) => { stage(2, T); const tW = WP(2, 'wächst'), tF = WP(2, 'flügel'), tB = WP(2, 'fußballfeld'), tS = WP(2, 'schatten');
    const g = ease(clamp((T - tW) / (tF - tW + 0.6))); const s = lerp(1, RS, g * g); const sp = ease(clamp((T - tF) / 0.9)); sunAt2(V(-2, 0, 0), 45); herd(T, [], [V(10, 0, -7), V(13, 0, -9.5), V(15.5, 0, -11), V(8.5, 0, -10), V(16.5, 0, -7.5)].map(v => v.add(V(-4, 0, 9))));
    poseBird(roc, { pos: G0, yaw: 0.55, spread: sp, legs: 1, pitch: lerp(0.85, 0.35, sp), neck: lerp(-0.65, -0.3, sp), dihedral: 0.2, flap: T * 0.3, amp: 0.06 * sp, s, T });
    const sh = ease(clamp((T - tS + 0.3) / 1.2)); const d = lerp(4, 68, ease(clamp((T - tW + 0.2) / (tF - tW + 1.2)))) + 20 * sh;
    const look = G0.clone().add(V(0, 0.45 * s, 0)).lerp(G0.clone().add(V(6, 4, -4)), sh); const dir = V(0.25, lerp(0.22, 0.5, sh), 1).normalize(); cm(look.clone().addScaledVector(dir, d), look, 42, T, 0.04);
    chip('📈 DU WÄCHST', 540, 470, kk(T, 2, 'wächst'), '#2fbf5b'); chip('⚽ FLÜGEL = FUSSBALLFELD', 540, 560, kk(T, 2, 'fußballfeld'), '#2fbf5b'); chip('🌑 SCHATTEN ÜBER DER HERDE', 540, 650, kk(T, 2, 'schatten'), '#2fbf5b');
    if (sp > 0.9 && sh < 0.5) measureV(birdTip(roc, 1), birdTip(roc, 0), kk(T, 2, 'fußballfeld', 0.6), ''); },
  // 3: Startversuch – nur Staub
  (T) => { stage(3, T); const t0 = S[3].start, tK = WP(3, 'kaum'), tJ = WP(3, 'jeder'); sunAt2(G0, 45); herd(T, []);
    const fl = Math.max(0, T - t0 - 0.4) * 1.3; const hop = Math.max(0, Math.sin(fl * Math.PI * 2 - 0.6)) * 2.5 * clamp((T - t0 - 0.4) / 0.6);
    poseBird(roc, { pos: G0.clone().add(V(0, hop, 0)), yaw: 0.55, spread: 1, legs: 1, pitch: 0.4, neck: -0.25, flap: fl, amp: 0.95, s: RS, T, tailSpread: 1 });
    const cyc = fl % 1; dust(G0, cyc, 20, Math.floor(fl) + 3, 22, 8);
    cm(G0.clone().add(V(28, 14, 68)), G0.clone().add(V(0, 10, 0)), 42, T, 0.03);
    chip('🏋️ ZU SCHWER ZUM STARTEN', 540, 470, kk(T, 3, 'kaum'), '#e8483b'); chip('💨 NUR STAUB', 540, 560, kk(T, 3, 'staub'), '#e8483b'); icon(false, 540, 1340, kk(T, 3, 'staub')); },
  // 4: Nest auf der Klippe – fallen lassen – der Wind trägt
  (T) => { stage(4, T); sunAt2(EDGE, 45); const tF = WP(4, 'fallen'), tW = WP(4, 'wind'); const side = V(-DIRC.z, 0, DIRC.x); const yaw = Math.atan2(DIRC.x, DIRC.z);
    chicksAt(NT.clone().add(V(0, 2.2, 0)), 6, T, { beg: 0.7 });
    const P0 = EDGE.clone().addScaledVector(DIRC, -7); let pos, pitch = 0.4, sp = 0, lg = 1; const tau = T - tF + 0.2;
    if (tau < 0) { pos = P0; sp = 0.25 * clamp((T - WP(4, 'lässt')) / 0.5); }
    else { const tw = Math.max(0.5, tW - tF + 0.2); if (tau < tw) { pos = P0.clone().addScaledVector(DIRC, 14 * tau).add(V(0, -15 * tau * tau, 0)); pitch = lerp(0.4, -0.9, clamp(tau / 0.4)); sp = 0.25; lg = 0.4; }
      else { const t2 = tau - tw; const vy0 = -30 * tw; const yW = -15 * tw * tw, xW = 14 * tw; const e = 1 - Math.exp(-2.5 * t2);
        pos = P0.clone().addScaledVector(DIRC, xW + 14 * t2 + 18 * (t2 - (1 - Math.exp(-1.5 * t2)) / 1.5)).add(V(0, yW + (vy0 - 4) * e / 2.5 + 4 * t2, 0)); pitch = lerp(-0.9, 0.1, ease(t2 / 0.8)); sp = lerp(0.25, 1, ease(t2 / 0.5)); lg = 0; } }
    poseBird(roc, { pos, yaw, spread: sp, legs: lg, pitch, neck: -0.3, s: RS, T, tailSpread: 0.8, dihedral: 0.25 });
    const fk = ease(clamp((T - tF) / 0.9)); const rb = roc.body.getWorldPosition(V(0, 0, 0)); const cp = EDGE.clone().addScaledVector(DIRC, lerp(25, 50, fk)).addScaledVector(side, lerp(62, 80, fk)).add(V(0, lerp(6, -14, fk), 0)); cm(cp, EDGE.clone().addScaledVector(DIRC, -10).add(V(0, 6, 0)).lerp(rb, fk), 46, T, 0.03);
    chip('⛰️ NEST AUF DER KLIPPE', 540, 470, kk(T, 4, 'klippe'), '#2fbf5b'); chip('🪂 EINFACH FALLEN LASSEN', 540, 560, kk(T, 4, 'fallen'), '#2fbf5b'); chip('💨 DER WIND TRÄGT DICH', 540, 650, kk(T, 4, 'wind'), '#2fbf5b');
    windLines(roc.body.getWorldPosition(V(0, 0, 0)), kk(T, 4, 'wind', 0.4), T); icon(true, 540, 1340, kk(T, 4, 'packt')); },
  // 5: Krallen rutschen am glatten Elefanten ab
  (T) => { stage(5, T); const t0 = S[5].start, tH = WP(5, 'halt'); const k = (T - t0) / 5; const p = V(-6, 0, 2).lerp(V(0, 0, 2), k); sunAt2(p, 30); herd(T);
    poseEle(ele, { pos: p, yaw: Math.PI / 2, walk: k * 6 / 2.3, stride: 1, trunk: 0.5 + 0.3 * Math.sin(T * 3), trunkSw: 2, ear: 0.6, head: 0.1 });
    const b = eleBack(ele); const sl = ease(clamp((T - WP(5, 'krallen') + 0.2) / (tH - WP(5, 'krallen') + 0.6))); const app = ease(clamp((T - t0) / 1.6));
    const tgt = b.clone().add(V(-0.4 + 2.6 * sl, 14 * (1 - app) + 0.3 + 3 * sl * sl, -0.5 * sl - 5 * (1 - app)));
    placeFeet(roc, { yaw: Math.PI / 2, spread: 1, legs: 1, reach: 0.6, pitch: 0.45 - 0.25 * sl, flap: T * 1.1, amp: 0.55, s: RS, grip: 0.35 + 0.4 * Math.sin(T * 9) * (sl > 0.05 && sl < 0.9 ? 1 : 0), tailSpread: 1, T }, tgt);
    cm(p.clone().add(V(3, 7, 34)), b.clone().add(V(1.5, 3.5, 0)), 42, T, 0.03);
    chip('🐘 RUND & GLATT', 540, 470, kk(T, 5, 'rund'), '#e8483b'); chip('🦶 KEIN HALT', 540, 560, kk(T, 5, 'halt'), '#e8483b'); icon(false, 540, 1340, kk(T, 5, 'halt'));
    for (const li of [0, 1]) ring(birdPart(roc, 'foot', li), kk(T, 5, 'krallen'), '#ffe14a', 50); },
  // 6: Krallen werden zu Säbel-Haken, raue Schuppen
  (T) => { stage(6, T); const tK = WP(6, 'krallen'), tH = WP(6, 'haken'), tS = WP(6, 'schuppen'); sunAt2(G0, 20); herd(T);
    const cl = ease(clamp((T - tK) / (tH - tK + 0.8))), sc = ease(clamp((T - tS + 0.2) / 0.8));
    poseBird(roc, { pos: G0, yaw: 0.9, spread: 0, legs: 1, pitch: 0.8, neck: -0.6, s: RS, claw: cl, scaly: sc, grip: 0.1 * Math.sin(T * 2) + 0.1, T });
    const f = birdPart(roc, 'foot', 1); const u = ease(clamp((T - tS + 0.4) / 0.8)); cm(f.clone().add(V(lerp(3, 1.5, u), lerp(2.5, 1.2, u), lerp(16, 11, u))), f.clone().add(V(0.3, -1.6, 1.5)), 42, T, 0.02);
    chip('🪝 GEBOGENE HAKEN', 540, 470, kk(T, 6, 'haken'), '#2fbf5b'); chip('⚔️ SO LANG WIE SÄBEL', 540, 560, kk(T, 6, 'säbel'), '#2fbf5b'); chip('🧱 RAUE SCHUPPEN', 540, 650, kk(T, 6, 'schleifpapier'), '#2fbf5b');
    if (u < 0.5) emo('⚔️', f.clone().add(V(2.2, 1.2, 2)), kk(T, 6, 'säbel'), 110); ring(f.clone().add(V(0, -1.6, 0.6)), kk(T, 6, 'schuppen'), '#ffe14a', 110); },
  // 7: Hochheben – Elefant schaukelt wie ein Kartoffelsack
  (T) => { stage(7, T); const t0 = S[7].start, tS = WP(7, 'schaukelt'); const k = T - t0; const up = ease(clamp(k / 2.6)); herd(T);
    const P = G0.clone().add(V(-4 + 5 * k, 4.5 + 26 * up, -4 - 3 * k)); const sw = clamp((T - tS + 0.6) / 0.6) * Math.sin((T - tS) * 3.4) * 0.6; sunAt2(P.clone().add(V(0, -15, 0)), 45);
    const F = placeFeet(roc, { yaw: 1.1, spread: 1, legs: 1, reach: 0.5, pitch: 0.25 + 0.1 * Math.sin(T * 5), roll: -0.35 * sw, flap: T * 1.2, amp: 0.85, s: RS, grip: 1, claw: 1, tailSpread: 0.9, T }, P) && birdFeet(roc);
    hang(ele, F, { yaw: 1.1 + 0.3 * sw, pitch: 0.15 * Math.sin((T - tS) * 2.6), roll: sw, dangle: 1, trunk: 1.4, trunkSw: 3, ear: 0.8, head: -0.2, trunkUp: 0.5 });
    cm(P.clone().add(V(34, -8, 52)), P.clone().add(V(0, -7, 0)), 42, T, 0.02);
    chip('🥔 WIE EIN KARTOFFELSACK', 540, 470, kk(T, 7, 'schaukelt'), '#e8483b'); chip('↪️ REISST DICH ZUR SEITE', 540, 560, kk(T, 7, 'seite'), '#e8483b'); icon(false, 540, 1340, kk(T, 7, 'seite')); },
  // 8: Fest an den Bauch gedrückt – Schwanz als Steuerruder
  (T) => { stage(8, T); const t0 = S[8].start, tB = WP(8, 'bauch'), tR = WP(8, 'steuerruder'); const k = T - t0; const P = V(-30 + 9 * k, 60 + 1.5 * k, -60 - 6 * k); sunAt2(P.clone().add(V(0, -8, 0)), 40);
    const tuck = ease(clamp((T - WP(8, 'drückst')) / 1.2)); const sw0 = (1 - tuck) * Math.sin(k * 3.4) * 0.5; const st = Math.sin((T - tR) * 1.6) * clamp((T - tR + 1.5) / 1);
    const F = placeFeet(roc, { yaw: 2.2 + 0.08 * st, spread: 1, legs: lerp(1, 0.35, tuck), pitch: 0.15, roll: -0.3 * sw0 + 0.18 * st, flap: T * 1.0, amp: 0.7, s: RS, grip: 1, claw: 1, tailSpread: 1, tailTwist: 0.45 * st, T }, P) && birdFeet(roc);
    hang(ele, F, { yaw: 2.2, roll: sw0, pitch: 0, dangle: 0.4 * (1 - tuck), trunk: 1.0, trunkSw: 1, ear: 0.3 });
    const ang = 2.2 + Math.PI + lerp(0.9, 0.6, clamp(k / 7)); cm(P.clone().add(V(Math.sin(ang) * 50, -6, Math.cos(ang) * 50)), P.clone().add(V(0, -5, 0)), 42, T, 0.02);
    chip('🤝 FEST AN DEN BAUCH', 540, 470, kk(T, 8, 'bauch'), '#2fbf5b'); chip('🧭 SCHWANZ = STEUERRUDER', 540, 560, kk(T, 8, 'steuerruder'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 8, 'steuerruder', 0.3));
    ring(birdPart(roc, 'tail').add(V(0, 0, 0)), kk(T, 8, 'schwanz'), '#ffe14a', 120); },
  // 9: Weiter Weg – jeder Flügelschlag ein Sprint
  (T) => { stage(9, T); const t0 = S[9].start; const k = T - t0; const dir = TOP.clone().sub(V(0, 0, 0)).setY(0).normalize(); const P = V(-10, 70, -40).addScaledVector(dir, 12 * k).add(V(0, 0.8 * k, 0)); sunAt2(P, 40);
    const fl = k * 1.15; const F = placeFeet(roc, { yaw: Math.atan2(dir.x, dir.z), spread: 1, legs: 0.35, pitch: 0.12, flap: fl, amp: 0.95, s: RS, grip: 1, claw: 1, tailSpread: 0.7, T }, P) && birdFeet(roc);
    hang(ele, F, { yaw: Math.atan2(dir.x, dir.z), trunk: 1.0, ear: 0.3 });
    const side = V(dir.z, 0, -dir.x); cm(P.clone().addScaledVector(side, 62).addScaledVector(dir, -8).add(V(0, -3, 0)), P.clone().add(V(0, -5, 0)), 44, T, 0.0);
    const tS = WP(9, 'flügelschlag'); const e = 1 - 0.13 * Math.max(0, Math.floor(T > tS ? (fl - (tS - t0) * 1.15) + 1 : 0)) - 0.02 * k;
    chip('📏 DER WEG IST WEIT', 540, 470, kk(T, 9, 'weit'), '#e8483b'); chip('🏃 JEDER SCHLAG = EIN SPRINT', 540, 560, kk(T, 9, 'sprint'), '#e8483b'); bar('KRAFT', e, kk(T, 9, 'flügelschlag'), e > 0.5 ? '#3ddc84' : e > 0.3 ? '#f3c63f' : '#e8483b'); },
  // 10: Kreisen im warmen Aufwind
  (T) => { stage(10, T); const t0 = S[10].start, t1 = S[10].end; const u = clamp((T - t0) / (t1 - t0 + 0.5)); const P = spiral(u), P2 = spiral(u + 0.005); thermal.visible = true; thermM.uniforms.k.value = clamp((T - WP(10, 'warmen') + 0.3) / 0.8) * 0.9 + 0.1;
    const yaw = Math.atan2(P2.x - P.x, P2.z - P.z); sunAt2(P, 40);
    const F = placeFeet(roc, { yaw, spread: 1, legs: 0.35, pitch: 0.12, roll: 0.35, flap: 0.1, amp: 0.05, dihedral: 0.18, s: RS, grip: 1, claw: 1, tailSpread: 1, tailTwist: 0.15, T }, P) && birdFeet(roc);
    hang(ele, F, { yaw, roll: 0.25, trunk: 1.0, ear: 0.4 });
    { const out = P.clone().sub(TH).setY(0).normalize(); const tg = V(-out.z, 0, out.x); cm(P.clone().addScaledVector(out, 68).addScaledVector(tg, -25).add(V(0, 4, 0)), P.clone().add(V(0, -6, 0)).lerp(TH.clone().setY(P.y), 0.25), 44, T, 0.0); }
    chip('🪶 KAUM FLÜGELSCHLÄGE', 540, 470, kk(T, 10, 'kaum'), '#2fbf5b'); chip('🔥 WARME AUFWINDE', 540, 560, kk(T, 10, 'aufwinden'), '#2fbf5b'); chip('🛗 WIE EIN AUFZUG', 540, 650, kk(T, 10, 'aufzug'), '#2fbf5b');
    counter(`⬆️ ${Math.round(400 + 1600 * u)} M`, kk(T, 10, 'stockwerk')); },
  // 11: Gipfelnest aus Baumstämmen – heute werden alle satt
  (T) => { stage(11, T); const t0 = S[11].start, tN = WP(11, 'nest'), tSa = WP(11, 'satt'); sunAt2(NT, 45); const k = T - t0;
    const land = ease(clamp((T - t0) / (tN - t0 + 1.2))); const C0 = NT.clone().add(V(0, 2.2, 0)); const drop = clamp((T - tN - 0.8) / 0.8);
    const P = C0.clone().add(V(-38 * (1 - land), 16 + 22 * (1 - land), 22 * (1 - land))).addScaledVector(DIRC, -4);
    const F = placeFeet(roc, { yaw: lerp(2.1, 2.5, land), spread: lerp(1, 0.65, ease(clamp((land - 0.8) / 0.2))) * (1 - 0.6 * drop), legs: lerp(0.4, 1, land), pitch: lerp(0.15, 0.5, land), flap: k * 1.2, amp: lerp(0.4, 0.9, land) * (1 - drop), s: RS, grip: 1 - drop, claw: 1, tailSpread: 1, T }, P.clone().add(V(0, 3.8 * (1 - drop), 0))) && birdFeet(roc);
    hang(ele, F.clone().add(V(0, -1.5 * drop, 0)), { yaw: 2.3, trunk: 0.8, ear: 0.3, roll: 0.6 * drop });
    const sat = ease(clamp((T - tSa + 0.4) / 0.6)); chicksAt(C0.clone().addScaledVector(DIRC, 7), 6, T, { beg: 1 - sat, fat: sat, blink: sat, hop: 0.3 * Math.abs(Math.sin(T * 6)) * sat, turn: 0 });
    cm(C0.clone().add(V(50, 32, 50)), C0.clone().add(V(0, 6, 0)), 44, T, 0.02);
    chip('🪵 NEST AUS BAUMSTÄMMEN', 540, 470, kk(T, 11, 'baumstämmen'), '#2fbf5b'); chip('😋 HEUTE WERDEN ALLE SATT', 540, 560, kk(T, 11, 'satt'), '#2fbf5b');
    for (let i = 0; i < 3; i++) emo('😋', chicks[i].head.getWorldPosition(V(0, 0, 0)).add(V(0, 3, 0)), clamp((T - tSa - i * 0.15) / 0.3), 80); },
  // 12: Sage aus Persien und Arabien – Sindbad
  (T) => { stage(12, T); const t0 = S[12].start; const k = T - t0; FILT = 'sepia(0.8) contrast(1.08) saturate(0.85)'; BOK = 0; sunAt2(SEA, 40); scene.fog.near = 150; scene.fog.far = 700;
    ship.root.position.copy(SEA).add(V(0, 0.1 * Math.sin(T * 1.5), 0)); ship.root.rotation.set(0.03 * Math.sin(T * 1.2), 1.3, 0.04 * Math.sin(T * 0.9));
    const P = SEA.clone().add(V(-70 + 15 * k, 42, -35 + 4 * k)); const F = placeFeet(roc, { yaw: 1.2, spread: 1, legs: 0.35, pitch: 0.1, flap: k * 0.9, amp: 0.8, s: RS, grip: 1, claw: 1, T }, P) && birdFeet(roc); hang(ele, F, { yaw: 1.2, trunk: 1.0, ear: 0.4 });
    cm(SEA.clone().add(V(40, 10, 80)), SEA.clone().add(V(-12, 24, 0)), 46, T, 0.0);
    svg.push('<rect x="22" y="22" width="1036" height="1876" rx="40" fill="none" stroke="#5a3a1a" stroke-width="22" opacity="0.9"/><rect x="46" y="46" width="988" height="1828" rx="30" fill="none" stroke="#c8a46a" stroke-width="6" opacity="0.9"/>');
    chip('📜 NUR EINE SAGE', 540, 470, kk(T, 12, 'nie'), '#c8a46a'); chip('🕌 PERSIEN & ARABIEN', 540, 560, kk(T, 12, 'persien'), '#c8a46a'); label3('⛵ SINDBAD', SEA.clone().add(V(0, 6, 0)), kk(T, 12, 'sindbad'), -60, -150); },
  // 13: Haastadler gegen Moa in Neuseeland
  (T) => { stage(13, T); const t0 = S[13].start, t1 = S[13].end; const k = T - t0; sunAt2(NZ, 20); scene.fog.near = 60; scene.fog.far = 500;
    const mp = NZ.clone().add(V(-3 + 0.9 * k, 0, 0)); const duck = ease(clamp((T - t1 + 1.0) / 0.5)); poseMoa(moa, { pos: mp, yaw: Math.PI / 2, walk: k * 0.9 / 1.6, stride: 1 - duck, duck, s: 1.15 });
    const u = clamp(k / (t1 - t0)); const dv = ease(clamp((u - 0.45) / 0.55)); const tgt = mp.clone().add(V(0.4, 2.2, 0)); const P0 = mp.clone().add(V(-10, 10, -6));
    const P = P0.clone().lerp(tgt, dv); placeFeet(haast, { yaw: yawTo(P0, tgt), spread: lerp(1, 0.85, dv), legs: dv > 0.7 ? 1 : 0.3, reach: dv, pitch: lerp(-0.3, 0.6, dv), flap: k * 1.4, amp: (1 - dv) * 0.5, s: 1.5, grip: dv > 0.95 ? 0.6 : 0, claw: 0.3, tailSpread: 1, T }, P);
    cm(mp.clone().add(V(4, 3.5, 17)), mp.clone().add(V(-3, 3.5, -2)), 50, T, 0.05);
    chip('🇳🇿 NEUSEELAND', 540, 470, kk(T, 13, 'neuseeland'), '#2fbf5b'); chip('✅ GAB ES WIRKLICH', 540, 560, kk(T, 13, 'tatsächlich'), '#2fbf5b'); chip('⚖️ SCHWERER ALS EIN MENSCH', 540, 650, kk(T, 13, 'mensch'), '#f3c63f');
    label3('🦅 HAASTADLER', birdPart(haast, 'body'), kk(T, 13, 'haastadler'), 60, -160); label3('MOA', moa.head.getWorldPosition(V(0, 0, 0)), kk(T, 13, 'laufvögel'), 120, -120); },
  // 14: Held auf dem Gipfel (Abend) – Glückwunsch
  (T) => { stage(14, T, 'dusk'); sunAt2(NT, 45); const tG = WP(14, 'gebaut'); const C0 = NT.clone().add(V(0, 2.2, 0));
    poseBird(roc, { pos: C0.clone().add(V(2.4, 1.2, 1.8)), yaw: Math.atan2(0.8, 0.59) - 0.5, spread: 0.92, legs: 1, pitch: 0.55, neck: -0.45, head: 0.1, headY: 0.3, dihedral: 0.45, flap: T * 0.25, amp: 0.05, s: RS, claw: 1, tailSpread: 0.9, jaw: kk(T, 14, 'glückwunsch', 0.4) * 0.6 * (1 - kk(T, 14, 'hast', 0.5)), T });
    chicksAt(C0.clone().add(V(-5, 0.5, -3)), 6, T, { beg: 0.3, fat: 1 });
    const u = ease(clamp((T - S[14].start) / 4)); cm(C0.clone().add(V(lerp(64, 54, u), lerp(24, 20, u), lerp(46, 32, u))), C0.clone().add(V(0, 9, 0)), 44, T, 0.03);
    chip('🦅 RIESENFLÜGEL', 540, 470, clamp((T - S[14].start - 0.1) / 0.3)); chip('🪝 SÄBELKRALLEN', 540, 560, clamp((T - S[14].start - 0.4) / 0.3)); chip('🔥 AUFWIND-SEGLER', 540, 650, clamp((T - S[14].start - 0.7) / 0.3));
    title('VOGEL ROCH', 380, kk(T, 14, 'vogel'), 110); cta.style.display = T > tG + 0.4 ? 'block' : 'none'; },
];
// ---------- Untertitel ----------
function caption(T) {
  let cur = null;
  for (const s of S) for (let i = 0; i < s.words.length; i++) { const w = s.words[i]; const nx = s.words[i + 1] ? s.words[i + 1].s : s.end + 0.12; if (T >= w.s - 0.03 && T < nx) cur = w; }
  if (!cur) { capEl.textContent = ''; return; }
  capEl.textContent = cur.w.replace(/[.,!?;:]/g, '').toUpperCase();
  const k = clamp((T - cur.s + 0.03) / 0.09); capEl.style.transform = `scale(${lerp(1.18, 1, k)})`;
}
window.renderAt = (T) => {
  resetWorld(); let i = 0; for (let k = 0; k < S.length; k++) if (T >= S[k].start - 0.05) i = k;
  CUT = 0; GT = T; GI = i; scene.updateMatrixWorld(true); shots[i](T); if (window.DBG) window.DBG(); scene.updateMatrixWorld(true);
  { const u = T - Math.max(S[i].start, CUT); renderer.domElement.style.filter = T > 0.3 && u < 0.12 ? `blur(${((1 - u / 0.12) * 7).toFixed(1)}px) ${FILT}` : FILT; }
  { const fd = camera.position.distanceTo(LOOK); bokeh.enabled = fd < 11 && scene.background === null; bokeh.uniforms.focus.value = fd; bokeh.uniforms.aperture.value = 0.00022 * clamp((11 - fd) / 5) * clamp(fd / 6) * BOK; }
  hideNearGrass(); composer.render(); labEl.innerHTML = ui.join(''); svgEl.innerHTML = svg.join(''); caption(T); return i;
};
await document.fonts.load('900 50px M'); await document.fonts.load('50px "Noto Color Emoji"');
window.renderAt(0.5); window.READY = true;
window.STATS = () => { let tris = 0, verts = 0, meshes = 0; const seen = new Set(); rex.root.traverse(o => { if (o.isMesh && !(o.material && o.material.side === THREE.BackSide)) { meshes++; const g = o.geometry; const n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; tris += n * (o.isInstancedMesh ? o.count : 1); if (!seen.has(g)) { seen.add(g); verts += g.attributes.position.count * (o.isInstancedMesh ? o.count : 1); } } }); return { meshes, tris: Math.round(tris), verts }; };
window.__ = { V, scene, camera, cam, cm, poseBird, poseEle, poseChick, poseMoa, roc, ele, eles, chicks, hare, eagle, haast, moa, birdFeet, PK, TOP, EDGE, NT, R0, N0, TH, SEA, NZ, ship, thermM, mood, sunAt2, stage, SGR, thermal };
