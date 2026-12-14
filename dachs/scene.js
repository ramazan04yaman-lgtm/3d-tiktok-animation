// "Wenn … du einen Basilisken baust" – komplett prozedurale 3D-Szene (Three.js)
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
// Tarbosaurus-Haut: rotbrauner Kopf, oliv-braun gefleckter Rücken, cremefarbener Bauch
const BACK = new THREE.Color(0x76683f), BELLY = new THREE.Color(0xe0d3b2), STRIPE = new THREE.Color(0x4a3e2c), HEADC = new THREE.Color(0x9a4a38), HEADD = new THREE.Color(0x5c2822), _hc = new THREE.Color();
function skinColor(ny, z, c, x = 0, y = 0) {
  const k = clamp((ny + 0.25) / 0.9); c.copy(BELLY).lerp(BACK, k);
  const n = Math.sin(x * 7.1 + z * 3.3) * Math.sin(y * 5.7 - z * 4.1) + 0.5 * Math.sin(x * 13 + y * 11 + z * 9);
  const h = clamp((z - 1.9) / 1.8); // Hals -> Kopf wird rötlich, Kehle bleibt hell
  if (h > 0) { _hc.copy(HEADC).lerp(HEADD, clamp(0.35 + 0.35 * n + 0.3 * k)); c.lerp(_hc, h * clamp((ny + 0.3) / 0.6)); }
  if (ny > 0.1 && Math.sin(z * 2.6 + Math.sin(z * 0.7) * 1.2) > 0.55) c.lerp(STRIPE, 0.3 * clamp((ny - 0.1) * 3) * (1 - 0.6 * h));
  if (ny > 0.05 && n > 0.6) c.lerp(STRIPE, 0.45 * (1 - 0.5 * h)); // Flecken
  c.multiplyScalar(0.9 + 0.1 * n); return c;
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
// ---------- Spinosaurus: Zeitreise (Trias, Vulkane, Europa, Afrika), Dinos, Krokodil-Verwandte, Fische ----------
const G = {}; world.visible = false; GRASS.visible = false;
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, o));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Böden
const mkGround = (base, cols, seed) => { const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed); for (let k = 0; k < 3500; k++) { g.globalAlpha = 0.1 + r() * 0.2; g.fillStyle = cols[(r() * cols.length) | 0]; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 9, 0, 7); g.fill(); } g.globalAlpha = 1; });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(90, 90); t.colorSpace = THREE.SRGBColorSpace; return t; };
G.gTri = mkGround('#a8643e', ['#8a4a2a', '#c07a4a', '#9a5a36', '#b8845a'], 3); G.gEu = mkGround('#5a6a34', ['#4a5a2a', '#6a7a3a', '#7a6a44', '#3e4e24'], 4); G.gAf = mkGround('#b89464', ['#a07c50', '#c8a878', '#8a6c44', '#d0b488'], 5);
// Fluss (alles mit z < 0 ist Wasser)
G.water = new THREE.Mesh(new THREE.PlaneGeometry(800, 400), M(0x2e5a5c, { roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.88 })); G.water.rotation.x = -Math.PI / 2; G.water.position.set(0, 0.04, -200); scene.add(G.water);
G.bank = new THREE.Mesh(new THREE.PlaneGeometry(800, 1.6), M(0x6a5a3a, { roughness: 0.95 })); G.bank.rotation.x = -Math.PI / 2; G.bank.position.set(0, 0.03, 0.4); scene.add(G.bank);
// Pflanzen
const fernG = (() => { const g = new THREE.PlaneGeometry(0.35, 1.6, 1, 8); g.translate(0, 0.8, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * Math.sin(Math.PI * y / 1.6) * 1.4); p.setZ(i, 0.25 * y * y); } g.computeVertexNormals(); return g; })();
function ferns(group, n, seed, area, col, avoid) { const r = rng(seed); const N = n * 9; const im = new THREE.InstancedMesh(fernG, M(col, { side: THREE.DoubleSide, roughness: 0.6 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(); let c = 0;
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area[0], z = area[1] + r() * area[2]; if (avoid && avoid(x, z)) continue; const s = 0.6 + r() * 1.2; for (let k = 0; k < 9; k++) { m4.compose(V(x, 0, z), q.setFromEuler(new THREE.Euler(-0.5 - r() * 0.4, k / 9 * 6.28 + r(), 0, 'YXZ')), V(s, s, s)); im.setMatrixAt(c++, m4); } }
  im.count = c; im.castShadow = true; group.add(im); }
function conifers(group, n, seed, area, col, avoid, hs = 1) { const r = rng(seed); const tm = M(0x4a3424, { roughness: 0.9 }), lm = M(col, { roughness: 0.8, flatShading: true }); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area[0], z = area[1] + r() * area[2]; if (avoid && avoid(x, z)) continue; const h = (8 + r() * 10) * hs;
  const t = new THREE.Group(); t.position.set(x, 0, z); group.add(t); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * hs, 0.35 * hs, h, 7), tm); tr.position.y = h / 2; tr.castShadow = true; t.add(tr);
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.6 - k * 0.4) * hs * (0.8 + r() * 0.4), h * 0.28, 8), lm); c.position.y = h * (0.42 + k * 0.13); c.castShadow = true; t.add(c); } } }
function cycads(group, n, seed, area, avoid) { const r = rng(seed); const tm = M(0x6a5236, { roughness: 0.95, bumpMap: scaleTex, bumpScale: 2 }), lm = M(0x5a7a2e, { side: THREE.DoubleSide, roughness: 0.6 }); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * area[0], z = area[1] + r() * area[2]; if (avoid && avoid(x, z)) continue; const h = 1.5 + r() * 4;
  const t = new THREE.Group(); t.position.set(x, 0, z); group.add(t); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, h, 9), tm); tr.position.y = h / 2; tr.castShadow = true; t.add(tr);
  for (let k = 0; k < 12; k++) { const f = new THREE.Mesh(fernG, lm); f.position.y = h; f.scale.setScalar(1.6 + r() * 0.6); f.rotation.set(-0.9 - r() * 0.4, k / 12 * 6.28, 0, 'YXZ'); f.castShadow = true; t.add(f); } } }
const clear = (x, z) => Math.abs(x) < 26 && z > -40 && z < 30;
G.tri = new THREE.Group(); scene.add(G.tri); ferns(G.tri, 120, 7, [160, -90, 160], 0x5a6a2a, (x, z) => Math.abs(x) < 6 && z > -6 && z < 40); conifers(G.tri, 50, 8, [260, -140, 200], 0x3a4a22, clear);
{ const r = rng(12); for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(20 + r() * 25, 30 + r() * 25, 18 + r() * 25, 9), M(0xa8603a, { flatShading: true, roughness: 0.95 })); m.position.set((r() - 0.5) * 500, 8, -160 - r() * 150); G.tri.add(m); } }
G.eu = new THREE.Group(); scene.add(G.eu); ferns(G.eu, 160, 17, [160, 0, 110], 0x4a7a2a, (x, z) => Math.abs(x) < 14 && z < 22); conifers(G.eu, 70, 18, [300, 14, 160], 0x2e4a24, (x, z) => Math.abs(x) < 20 && z < 30); conifers(G.eu, 40, 19, [400, -260, 60], 0x2e4a24);
G.af = new THREE.Group(); scene.add(G.af); ferns(G.af, 70, 27, [160, 0, 110], 0x6a7a34, (x, z) => Math.abs(x) < 16 && z < 26); cycads(G.af, 40, 28, [200, 8, 150], (x, z) => Math.abs(x) < 18 && z < 28); cycads(G.af, 30, 29, [400, -240, 60]);
// Vulkane
G.volc = new THREE.Group(); scene.add(G.volc); { const vm = M(0x3a2a24, { flatShading: true, roughness: 0.95 }), lava = M(0xff6a1a, { emissive: 0xff4a00, emissiveIntensity: 2.5 }); [[-60, -190, 60], [70, -230, 75], [0, -300, 50]].forEach(([x, z, h]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(h * 1.1, h, 14, 1, true), vm); c.position.set(x, h / 2, z); G.volc.add(c); const cr = new THREE.Mesh(new THREE.SphereGeometry(h * 0.16, 12, 8), lava); cr.position.set(x, h * 0.98, z); G.volc.add(cr);
  for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(h * (0.25 + k * 0.1), 12, 8), M(0x2a2220, { roughness: 1, transparent: true, opacity: 0.85 })); s.position.set(x + k * 6, h * (1.2 + k * 0.45), z - k * 4); s.userData.k = k; G.volc.add(s); } }); }
G.ash = (() => { const N = 2500, r = rng(31); const b = []; for (let i = 0; i < N; i++) b.push([(r() - 0.5) * 60, r() * 25, (r() - 0.5) * 60, r()]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, size: 0.18, transparent: true, depthWrite: false, color: 0xff9a5a })); p.frustumCulled = false; p.userData.b = b; scene.add(p); return p; })();
function ashAt(T, c) { const p = G.ash.geometry.attributes.position, b = G.ash.userData.b; for (let i = 0; i < b.length; i++) { const [x, y, z, s] = b[i]; p.setXYZ(i, c.x + x + Math.sin(T + s * 9) * 0.5, ((y - T * (0.6 + s)) % 25 + 25) % 25, c.z + z); } p.needsUpdate = true; }
// ---------- Dino-Baukasten ----------
function cr4(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
function samp(keys, u) { const n = keys.length - 1, f = u * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; const k = j => keys[Math.max(0, Math.min(n, j))]; return [0, 1, 2, 3].map(c => cr4(k(i - 1)[c], k(i)[c], k(i + 1)[c], k(i + 2)[c], t)); }
function tubeGeo(R, SD) { const g = new THREE.BufferGeometry(); const idx = []; for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, c, b, b, c, d); }
  const uv = new Float32Array(R * SD * 2); for (let i = 0; i < R; i++) for (let j = 0; j < SD; j++) { uv[(i * SD + j) * 2] = i / R * 8; uv[(i * SD + j) * 2 + 1] = j / SD * 2; }
  g.setIndex(idx); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(R * SD * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(R * SD * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; }
const CC = new THREE.Color();
function paint(c, sa, z, d) { CC.set(d.col).lerp(new THREE.Color(d.col2), sm(-0.15, -0.65, sa)); if (d.stripe && sa > -0.2) { const s = Math.pow(0.5 + 0.5 * Math.sin(z * d.stripe), 6); CC.lerp(new THREE.Color(d.col3), s * 0.6); } c.copy(CC); }
const dtoothM = M(0xf2ead2, { roughness: 0.35 }), dclawM = M(0x2a2420, { roughness: 0.35 }), deyeM = M(0xe8b020, { roughness: 0.1, emissive: 0x3a2400 }), dpupM = new THREE.MeshBasicMaterial({ color: 0x050505 }), dmouthM = M(0x9a3a46, { roughness: 0.5 }), dnosM = new THREE.MeshBasicMaterial({ color: 0x140c08 });
// Kopf-Profil: L Länge, W Breite, H Höhe, sn (0 = kurz/hoch, 1 = lang/schmal wie Krokodil)
function headProfD(h, upper, t) { const sn = h.sn; let w = h.W * (t < 0.25 ? 1 : lerp(1, 0.42 - 0.12 * sn, Math.pow((t - 0.25) / 0.75, 0.7 - 0.3 * sn))); if (h.ros && t > 0.86) w *= 1 + 0.35 * Math.sin((t - 0.86) / 0.14 * Math.PI * 0.9);
  let top = upper ? h.H * lerp(1, 0.35 - 0.15 * sn, Math.pow(t, 0.8)) : h.H * 0.08; let bot = upper ? h.H * 0.08 : h.H * h.jw * lerp(1, 0.45, t); const e = Math.sqrt(1 - Math.pow(Math.max(0, t - 0.9) / 0.1, 2)) * (t < 0.06 ? Math.sqrt(1 - Math.pow((0.06 - t) / 0.06, 2)) : 1); return { z: t * h.L, w: w * e, top: top * e, bot: bot * e }; }
function headMesh(h, upper, mat, d) { const R = 30, SD = 20; const g = tubeGeo(R, SD); const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < R; i++) { const t = i / (R - 1); const q = headProfD(h, upper, t); for (let j = 0; j < SD; j++) { const a = j / SD * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); const k = i * SD + j;
  p.setXYZ(k, -q.w * ca, (sa > 0 ? q.top : q.bot) * sa, q.z); const inner = upper ? sm(-0.3, -0.8, sa) : sm(0.3, 0.8, sa); paint(CC, upper ? sa : sa - 0.9, q.z, d); CC.lerp(new THREE.Color(0x9a3a46), inner * 0.9); c.setXYZ(k, CC.r, CC.g, CC.b); } } g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; }
function makeDino(d) { const o = { root: new THREE.Group(), d }; scene.add(o.root); const mat = M(0xffffff, { vertexColors: true, roughness: 0.7, bumpMap: scaleTex, bumpScale: d.bump ?? 1.5 }); o.mat = mat;
  const L = d.leg; const [a1, a2, a3] = [0.45, 0.75, 0.55]; o.hipY = d.quad ? L.l1 + L.l2 + L.foot : L.l1 * Math.cos(a1) + L.l2 * Math.cos(a2) + L.l3 * Math.cos(a3) + L.foot; o.ang = [a1, a2, a3];
  o.torso = new THREE.Group(); o.torso.position.y = o.hipY; o.root.add(o.torso);
  o.R = 64; o.SD = 22; o.bodyG = tubeGeo(o.R, o.SD); o.body = new THREE.Mesh(o.bodyG, mat); o.body.castShadow = true; o.torso.add(o.body);
  // Kopf
  const nk = d.keys[d.keys.length - 1]; o.headG = new THREE.Group(); o.headG.position.set(0, nk[1], nk[0] - 0.15 * d.head.L); o.torso.add(o.headG); o.headG.rotation.x = d.head.pitch ?? 0.15;
  o.headG.add(headMesh(d.head, true, mat, d)); o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.02 * d.head.H, 0.04 * d.head.L); o.headG.add(o.jaw); const lo = headMesh(d.head, false, mat, d); lo.position.z = -0.04 * d.head.L; o.jaw.add(lo);
  const tg = d.cone ? new THREE.ConeGeometry(1, 1, 7) : (() => { const g = new THREE.ConeGeometry(1, 1, 7); g.scale(0.55, 1, 1); return g; })(); const nT = d.head.teeth ?? 14;
  for (const s of [-1, 1]) for (let k = 0; k < nT; k++) { const t = 0.2 + 0.75 * k / (nT - 1); const q = headProfD(d.head, true, t); const sz = d.head.H * (d.cone ? 0.16 : 0.2) * (0.7 + 0.5 * Math.exp(-Math.pow((t - (d.ros ? 0.9 : 0.55)) / 0.2, 2)));
    const tu = new THREE.Mesh(tg, dtoothM); tu.scale.set(sz * 0.22, sz, sz * 0.3); tu.rotation.x = Math.PI; tu.position.set(s * q.w * 0.86, -q.bot - sz * 0.35, q.z); o.headG.add(tu);
    const ql = headProfD(d.head, false, Math.min(0.97, t + 0.02)); const tl = new THREE.Mesh(tg, dtoothM); tl.scale.set(sz * 0.2, sz * 0.85, sz * 0.28); tl.position.set(s * ql.w * 0.8, ql.top + sz * 0.3, ql.z - 0.04 * d.head.L + 0.03 * d.head.L); o.jaw.add(tl); }
  o.eyes = []; for (const s of [-1, 1]) { const q = headProfD(d.head, true, 0.16); const e = new THREE.Mesh(new THREE.SphereGeometry(d.head.H * 0.13, 14, 10), deyeM); e.position.set(s * q.w * 0.82, q.top * 0.55, q.z); o.headG.add(e); const pu = new THREE.Mesh(new THREE.BoxGeometry(d.head.H * 0.03, d.head.H * 0.2, d.head.H * 0.03), dpupM); pu.position.set(s * (q.w * 0.82 + d.head.H * 0.12), q.top * 0.55, q.z); o.headG.add(pu);
    const br = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat); br.geometry = new THREE.SphereGeometry(1, 12, 8); paintGeo(br.geometry, d, 0.8); br.scale.set(d.head.H * 0.12, d.head.H * 0.06, d.head.H * 0.22); br.position.set(s * q.w * 0.78, q.top * 0.55 + d.head.H * 0.12, q.z); o.headG.add(br); }
  o.nos = [-1, 1].map(s => { const n = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), dnosM); n.scale.set(d.head.H * 0.05, d.head.H * 0.03, d.head.H * 0.1); o.headG.add(n); n.userData.s = s; return n; }); setNos(o, d.nosT ?? 0.9);
  if (d.crest) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), mat); c.geometry = new THREE.SphereGeometry(1, 14, 8); paintGeo(c.geometry, d, 1); c.scale.set(d.head.W * 0.12, d.head.H * 0.25, d.head.L * 0.16); c.position.set(0, d.head.H * 0.45, d.head.L * 0.35); o.headG.add(c); }
  // Beine
  o.legs = []; const legPair = (z, y, xw, LL, front) => { for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(s * xw, y, z); o.torso.add(hip); const th = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), mat); th.geometry = new THREE.SphereGeometry(1, 18, 12); paintGeo(th.geometry, d, 0.3); th.scale.set(LL.r * 1.1, LL.l1 * 0.6, LL.r * 1.6); th.position.y = -LL.l1 * 0.45; th.castShadow = true; hip.add(th);
    const kn = new THREE.Group(); kn.position.y = -LL.l1; hip.add(kn); const sh = new THREE.Mesh(new THREE.CapsuleGeometry(LL.r * 0.55, LL.l2, 4, 10), mat); sh.geometry.translate(0, -LL.l2 / 2, 0); paintGeo(sh.geometry, d, 0.2); sh.castShadow = true; kn.add(sh);
    const an = new THREE.Group(); an.position.y = -LL.l2; kn.add(an); const mt = new THREE.Mesh(new THREE.CapsuleGeometry(LL.r * 0.38, front ? 0.01 : LL.l3, 4, 8), mat); mt.geometry.translate(0, -(front ? 0 : LL.l3) / 2, 0); paintGeo(mt.geometry, d, 0.1); mt.castShadow = true; an.add(mt);
    const ft = new THREE.Group(); ft.position.y = front ? 0 : -LL.l3; an.add(ft); for (const ta of [-0.35, 0, 0.35]) { const to = new THREE.Mesh(new THREE.CapsuleGeometry(LL.r * 0.22, LL.foot * 2.2, 4, 6), mat); to.geometry.rotateX(Math.PI / 2); to.geometry.translate(0, -LL.foot * 0.6, LL.foot * 1.2); paintGeo(to.geometry, d, 0.1); to.rotation.y = ta; to.castShadow = true; ft.add(to);
      const cl = new THREE.Mesh(new THREE.ConeGeometry(LL.r * 0.16, LL.foot * 1.1, 6), dclawM); cl.rotation.x = Math.PI / 2 + 0.4; cl.position.set(Math.sin(ta) * LL.foot * 2.4, -LL.foot * 0.75, Math.cos(ta) * LL.foot * 2.4); ft.add(cl); }
    o.legs.push({ hip, kn, an, ft, s, front, ph: front ? Math.PI / 2 : 0 }); } };
  legPair(0, 0, d.hipW, L, false); if (d.quad) legPair(d.quad.z, d.quad.y, d.quad.w, d.quad.leg, true);
  // Arme (Zweibeiner)
  o.arms = []; if (d.arm) for (const s of [-1, 1]) { const A = d.arm; const sh = new THREE.Group(); sh.position.set(s * A.x, A.y, A.z); o.torso.add(sh); const ua = new THREE.Mesh(new THREE.CapsuleGeometry(A.r, A.l1, 4, 8), mat); ua.geometry.translate(0, -A.l1 / 2, 0); paintGeo(ua.geometry, d, 0); sh.add(ua); sh.rotation.x = -0.5;
    const el = new THREE.Group(); el.position.y = -A.l1; el.rotation.x = -0.9; sh.add(el); const fa = new THREE.Mesh(new THREE.CapsuleGeometry(A.r * 0.8, A.l2, 4, 8), mat); fa.geometry.translate(0, -A.l2 / 2, 0); paintGeo(fa.geometry, d, 0); el.add(fa);
    const hd = new THREE.Group(); hd.position.y = -A.l2; el.add(hd); for (let f = 0; f < 3; f++) { const fi = new THREE.Mesh(new THREE.CapsuleGeometry(A.r * 0.35, A.l2 * 0.35, 4, 6), mat); fi.geometry.translate(0, -A.l2 * 0.2, 0); paintGeo(fi.geometry, d, 0); fi.position.x = (f - 1) * A.r * 0.6; hd.add(fi);
      const cl = new THREE.Mesh(new THREE.ConeGeometry(A.r * 0.3, A.r * (f === 0 ? 3.5 * (A.thumb ?? 1) : 1.6), 6), dclawM); cl.position.set((f - 1) * A.r * 0.6, -A.l2 * 0.42 - (f === 0 ? A.r * (A.thumb ?? 1) : 0), A.r * 0.4); cl.rotation.x = Math.PI - 0.7; hd.add(cl); if (f === 0) o.thumb = cl; }
    o.arms.push(sh); }
  // Segel
  if (d.sail) { const N = 40; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3)); const col = new Float32Array(N * 2 * 3); const idx = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    for (let i = 0; i < N; i++) { const st = 0.5 + 0.5 * Math.sin(i * 1.3); const b = new THREE.Color(0x7a2a1a), t = new THREE.Color(0xe86a2a).lerp(new THREE.Color(0xf0c040), 0.3 * st); col.set([b.r, b.g, b.b], i * 6); col.set([t.r, t.g, t.b], i * 6 + 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    o.sail = new THREE.Mesh(g, M(0xffffff, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.6, bumpMap: scaleTex, bumpScale: 0.8 })); o.sail.castShadow = true; o.torso.add(o.sail); o.sailN = N; }
  o.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); poseDino(o, {}); return o; }
function paintGeo(g, d, sa) { const n = g.attributes.position.count, c = new Float32Array(n * 3); const nn = g.attributes.normal; for (let i = 0; i < n; i++) { paint(CC, nn ? nn.getY(i) * 0.9 - (1 - sa) * 0.1 : sa, 0, d); c.set([CC.r, CC.g, CC.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
function setNos(o, t) { const h = o.d.head; o.nos.forEach(n => { const q = headProfD(h, true, t); n.position.set(n.userData.s * q.w * 0.45, q.top * 0.85, q.z); n.rotation.set(-0.3, 0, 0); }); o.nosT = t; }
// pose: walk (Phase), amp, sway, jaw, head (Neigung), sail (0..1), paddle (0..1), y (Tiefe), roll, T
function poseDino(o, { pos = V(0, 0, 0), yaw = 0, walk = 0, amp = 0, jaw = 0, head = 0, headY = 0, sail = 1, paddle = 0, T = 0, vis = true, roll = 0, rear = 0, s = 1, swim = 0 } = {}) { o.root.visible = vis; if (!vis) return; const d = o.d;
  o.root.position.copy(pos); o.root.rotation.set(0, yaw, roll); o.root.scale.setScalar(s * (d.s ?? 1)); o.torso.position.y = o.hipY + Math.cos(walk * 2) * 0.04 * amp * o.hipY; o.torso.rotation.set(-rear + Math.sin(walk * 2) * 0.015 * amp, 0, Math.sin(walk) * 0.03 * amp);
  // Körper
  const p = o.bodyG.attributes.position, c = o.bodyG.attributes.color; const up = V(0, 1, 0); const cs = []; const tl = d.keys[0][0];
  for (let i = 0; i < o.R; i++) { let [z, y, rx, ry] = samp(d.keys, i / (o.R - 1)); let x = 0; if (z < -0.5) { const u = (-0.5 - z) / (-0.5 - tl); x = (Math.sin(T * (1.5 + swim * 4) - u * 3) * (0.08 + swim * 0.5) + Math.sin(walk - 1 - u * 2) * 0.25 * amp) * u * u * Math.abs(tl) * 0.5; ry *= 1 + paddle * 2.4 * sm(0.05, 0.4, u) * (1 - u * 0.4); rx *= 1 - paddle * 0.35 * u; y += paddle * 0.15 * ry * sm(0.1, 0.5, u); }
    cs.push([V(x, y, z), rx, ry]); }
  for (let i = 0; i < o.R; i++) { const [q, rx, ry] = cs[i]; const tg = cs[Math.min(o.R - 1, i + 1)][0].clone().sub(cs[Math.max(0, i - 1)][0]).normalize(); const side = tg.clone().cross(up).normalize(); const u2 = side.clone().cross(tg).normalize();
    for (let j = 0; j < o.SD; j++) { const a = j / o.SD * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); const yy = sa < 0 ? sa * 0.92 : sa; const ridge = sa > 0.85 ? (sa - 0.85) * 0.5 * ry : 0; const pp = q.clone().addScaledVector(side, ca * rx).addScaledVector(u2, yy * ry + ridge); const k = i * o.SD + j; p.setXYZ(k, pp.x, pp.y, pp.z); paint(CC, sa, q.z, d); c.setXYZ(k, CC.r, CC.g, CC.b); } }
  p.needsUpdate = true; c.needsUpdate = true; o.bodyG.computeVertexNormals();
  if (o.sail) { const sp = o.sail.geometry.attributes.position; const [z0, z1] = d.sail.z; o.sail.visible = sail > 0.01; for (let i = 0; i < o.sailN; i++) { const u = i / (o.sailN - 1); const z = lerp(z0, z1, u); let best = cs[0]; for (const e of cs) if (Math.abs(e[0].z - z) < Math.abs(best[0].z - z)) best = e; const yb = best[0].y + best[2] * 0.85; const h = d.sail.h * sail * Math.pow(Math.sin(Math.PI * u), 0.7) * (1 + 0.15 * Math.sin(u * 9)) * (1 - 0.25 * Math.pow(u - 0.45, 2));
    sp.setXYZ(i * 2, best[0].x, yb, z); sp.setXYZ(i * 2 + 1, best[0].x, yb + h, z + h * 0.06); } sp.needsUpdate = true; o.sail.geometry.computeVertexNormals(); }
  o.headG.rotation.set((d.head.pitch ?? 0.15) + head + rear * 0.8, headY, 0); o.jaw.rotation.x = jaw;
  const [a1, a2, a3] = o.ang; o.legs.forEach(l => { const ph = walk + (l.s > 0 ? Math.PI : 0) + l.ph; const sn = Math.sin(ph), sw = Math.max(0, Math.cos(ph));
    if (l.front) { l.hip.rotation.x = -sn * 0.4 * amp - rear * 0.8; l.kn.rotation.x = sw * 0.5 * amp + rear * 1.2; l.an.rotation.x = 0; l.ft.rotation.x = rear * 0.4; return; }
    l.hip.rotation.x = -a1 - sn * 0.5 * amp + rear * 0.6 + swim * (0.6 + 0.4 * Math.sin(T * 3 + l.s)); l.kn.rotation.x = a1 + a2 + sw * 0.55 * amp + swim * 0.6; l.an.rotation.x = -(a2 + a3) - sw * 0.35 * amp; l.ft.rotation.x = a3 - swim * 0.6; });
  o.arms.forEach((a, k) => { a.rotation.x = -0.5 + Math.sin(T * 1.5 + k) * 0.06 - rear * 0.6; }); }
const headW = o => { o.root.updateMatrixWorld(true); return o.headG.localToWorld(V(0, o.d.head.H * 0.3, o.d.head.L * 0.5)); };
const snoutW = o => { o.root.updateMatrixWorld(true); return o.headG.localToWorld(V(0, o.d.head.H * 0.1, o.d.head.L * 0.95)); };
const nosW = o => { o.root.updateMatrixWorld(true); return o.nos[1].getWorldPosition(V(0, 0, 0)); };
// Arten (Maße in Metern)
function era(e) { G.tri.visible = e === 'tri' || e === 'volc'; G.volc.visible = e === 'volc'; G.eu.visible = e === 'eu'; G.af.visible = e === 'af'; G.water.visible = G.bank.visible = e === 'eu' || e === 'af'; G.ash.visible = e === 'volc';
  ground.material.map = e === 'eu' ? G.gEu : e === 'af' ? G.gAf : G.gTri; }
function mood(m) { const P = { tri: [0x8ab0d0, 0xf0d0a0, 0xffe0b0, 3.0, 1.4, 0xe8c8a0], volc: [0x3a1a12, 0xd8602a, 0xff8a4a, 2.2, 0.9, 0x8a4028], eu: [0x7aaad8, 0xe8ecd8, 0xfff0d0, 3.0, 1.5, 0xc8d8c8], af: [0x8ab4d8, 0xf2dcb0, 0xfff0c8, 3.2, 1.5, 0xead8b8], sunset: [0x5a6aa8, 0xf0a070, 0xffb070, 2.6, 1.2, 0xe0b090] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); }
const depth = z => clamp(-z * 0.22, 0, 1.6); // Wassertiefe am Ort z
// ---------- Savanne (realistischer Stil): trockener Boden, Grasbüschel, Akazien, Dunst, tiefe Sonne ----------
const floorTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#a08a5e'; g.fillRect(0, 0, w, h); const r = rng(401);
  for (let i = 0; i < 1600; i++) { const x = r() * w, y = r() * h, rr = 8 + r() * 70, c = r(); g.fillStyle = c < 0.4 ? 'rgba(186,162,116,0.25)' : c < 0.75 ? 'rgba(120,100,64,0.22)' : 'rgba(140,128,80,0.2)'; g.beginPath(); g.ellipse(x, y, rr, rr * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 14000; i++) { const x = r() * w, y = r() * h, c = r(); g.strokeStyle = c < 0.5 ? 'rgba(206,180,120,0.55)' : c < 0.8 ? 'rgba(130,108,66,0.5)' : 'rgba(150,140,86,0.45)'; g.lineWidth = 0.7 + r() * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 2 - r() * 6); g.stroke(); }
  for (let i = 0; i < 1400; i++) { const v = 90 + r() * 80 | 0; g.fillStyle = `rgba(${v + 20},${v + 8},${v - 14},0.7)`; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 2.5, 0.8 + r() * 1.5, r() * 3, 0, 7); g.fill(); } }, 1);
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(160, 160);
const macroTex = canvasTex(512, 512, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = fbm(x / 60, y / 60, 5.3, 4), m = fbm(x / 19 + 4, y / 19, 2.2, 3); const i = (y * w + x) * 4;
  const d = clamp((n - 0.5) * 4 + 0.5); im.data[i] = lerp(96, 196, d); im.data[i + 1] = lerp(80, 170, d); im.data[i + 2] = lerp(50, 120, d); im.data[i + 3] = 255 * clamp(Math.abs(n - 0.5) * 1.5 + (m - 0.5) * 0.3, 0, 0.5); } g.putImageData(im, 0, 0); });
const macro = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.MeshStandardMaterial({ map: macroTex, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
macro.rotation.x = -Math.PI / 2; macro.position.set(0, 0.01, 30); macro.receiveShadow = true; scene.add(macro);
const NEM = new THREE.Group(); scene.add(NEM); const VEG = [];
const CLEAR = (x, z) => Math.hypot(x - 2.5, z - 25) < 13;
function addVeg(o, x, z, r, h) { o.position.set(x, 0, z); NEM.add(o); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); VEG.push({ o, x, z, r, h }); return o; }
// Blattbüschel-Textur (Alpha) für Akazienkronen und Büsche
const leafTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const r = rng(77);
  for (let i = 0; i < 900; i++) { const a = r() * 6.28, d = Math.pow(r(), 0.6) * 118, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.8; const v = r();
    g.fillStyle = v < 0.3 ? '#3c4a1e' : v < 0.65 ? '#56662a' : v < 0.9 ? '#6e7c36' : '#8a8a46'; g.beginPath(); g.ellipse(x, y, 3 + r() * 4, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); } });
const leafM = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: 0xffffff });
const dryM = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9, color: 0xc8a878 });
const barkM = M(0x4a3e32, { roughness: 1, bumpMap: scaleTex, bumpScale: 1.2 });
const cardG = new THREE.PlaneGeometry(1, 1);
function limb(g, a, b, r0, r1) { const d = b.clone().sub(a), L = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 10, 3), barkM); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); }
function cluster(g, c, rx, ry, n, r, mat = leafM, flat = true) { for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()); const m = new THREE.Mesh(cardG, mat);
  m.position.set(c.x + Math.cos(a) * d * rx, c.y + (r() - 0.5) * ry, c.z + Math.sin(a) * d * rx); const s = rx * (0.55 + r() * 0.35); m.scale.set(s, s, s);
  m.rotation.set(flat ? -Math.PI / 2 + (r() - 0.5) * 0.9 : r() * 6, r() * 6, flat ? (r() - 0.5) * 0.9 : r() * 6); g.add(m); } }
// Schirmakazie: schräger Stamm, gabelt sich, flache breite Krone
function acacia(x, z, s, r) { const g = new THREE.Group(), h = (3.2 + r() * 2.2) * s, lean = (r() - 0.5) * 0.5; const top = V(Math.sin(lean) * h * 0.4, h, 0);
  limb(g, V(0, 0, 0), top, 0.26 * s, 0.17 * s); const nb = 3 + Math.floor(r() * 2);
  for (let b = 0; b < nb; b++) { const a = b / nb * 6.28 + r(), L = (1.6 + r() * 1.4) * s; const e = top.clone().add(V(Math.cos(a) * L, (0.7 + r() * 0.8) * s, Math.sin(a) * L)); limb(g, top, e, 0.13 * s, 0.06 * s);
    cluster(g, e.clone().add(V(0, 0.25 * s, 0)), (1.5 + r() * 0.8) * s, 0.5 * s, 22, r); }
  cluster(g, top.clone().add(V(0, 1.4 * s, 0)), 2.6 * s, 0.5 * s, 30, r);
  g.rotation.y = r() * 6.28; return addVeg(g, x, z, 3.5 * s, h + 2 * s); }
function shrub(x, z, s, r) { const g = new THREE.Group(); cluster(g, V(0, 0.55 * s, 0), 0.9 * s, 0.8 * s, 16, r, r() < 0.5 ? leafM : dryM, false); return addVeg(g, x, z, 1 * s, 1.2 * s); }
const rockM = M(0x8a7c66, { roughness: 0.95, bumpMap: scaleTex, bumpScale: 0.6 });
function stone(x, z, s, r) { const geo = new THREE.IcosahedronGeometry(1, 3); const p = geo.attributes.position; const sd = r() * 50; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const f = 0.8 + 0.4 * fbm(v.x * 1.3 + sd, v.y * 1.3, v.z * 1.3, 3); p.setXYZ(i, v.x * f, v.y * f * 0.55, v.z * f); } geo.computeVertexNormals();
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, rockM); m.scale.setScalar(s); m.position.y = s * 0.15; m.rotation.y = r() * 6; g.add(m); return addVeg(g, x, z, s, s * 0.7); }
// Termitenhügel
function mound(x, z, s, r) { const geo = new THREE.SphereGeometry(1, 24, 16); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const yy = Math.max(0, v.y); const f = (1 - 0.65 * yy) * (0.9 + 0.2 * fbm(v.x * 3, v.y * 3, v.z * 3, 2)); p.setXYZ(i, v.x * f, Math.max(-0.1, v.y) * 2.4, v.z * f); } geo.computeVertexNormals();
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, M(0xa0764e, { roughness: 1, bumpMap: scaleTex, bumpScale: 1 })); m.scale.setScalar(s); g.add(m); return addVeg(g, x, z, s, 2.4 * s); }
{ const r = rng(410); const place = (n, fn, R0, R1, smin, smax) => { let k = 0, guard = 0; while (k < n && guard++ < n * 40) { const a = r() * 6.28, d = R0 + Math.sqrt(r()) * (R1 - R0); const x = 2.5 + Math.cos(a) * d, z = 25 + Math.sin(a) * d; if (CLEAR(x, z)) continue; fn(x, z, smin + r() * (smax - smin), r); k++; } };
  place(14, acacia, 16, 45, 0.9, 1.3); place(40, acacia, 45, 180, 1, 1.5); place(60, shrub, 13, 60, 0.6, 1.3); place(25, stone, 13, 50, 0.3, 0.9); place(5, mound, 18, 60, 0.8, 1.3); }
// ferne Hügel im Dunst
{ const r = rng(420); const hm = M(0x8c8064, { roughness: 1 }); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 260 + r() * 120; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hm); m.scale.set(60 + r() * 90, 8 + r() * 16, 40 + r() * 40); m.position.set(2.5 + Math.cos(a) * d, -2, 25 + Math.sin(a) * d); m.rotation.y = r() * 3; scene.add(m); } }
// Trockengras: Büschel aus gebogenen Halmen (instanziert), vor der Linse ausgeblendet
const tuftG = (() => { const pos = [], col = [], idx = []; const r = rng(430); const N = 11;
  for (let b = 0; b < N; b++) { const a = r() * 6.28, lean = 0.25 + r() * 0.55, h = 0.2 + r() * 0.28, w = 0.01 + r() * 0.01; const base = pos.length / 3; const dx = Math.cos(a), dz = Math.sin(a);
    for (let s = 0; s <= 4; s++) { const t = s / 4, y = h * t, off = lean * h * t * t; const ww = w * (1 - t * 0.9); for (const sd of [-1, 1]) { pos.push(dx * off + dz * ww * sd + dx * 0.03, y, dz * off - dx * ww * sd + dz * 0.03); const c = lerp(0.55, 1.05, t); col.push(c, c, c); } }
    for (let s = 0; s < 4; s++) { const i = base + s * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
const FERNS = (() => { const r = rng(440); const N = 13000; const im = new THREE.InstancedMesh(tuftG, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let k = 0; im.userData.base = [];
  while (k < N) { const a = r() * 6.28, d = Math.sqrt(r()) * 75; const x = 2.5 + Math.cos(a) * d, z = 25 + Math.sin(a) * d; const cl = Math.hypot(x - 2.5, z - 25); if (cl < 9 && r() < 0.88) continue;
    const s = (0.6 + r() * 0.7) * (cl < 9 ? 0.6 : 1); c.setHSL(0.1 + r() * 0.04, 0.32 + r() * 0.2, 0.42 + r() * 0.2); m4.compose(V(x, 0, z), q.setFromEuler(new THREE.Euler(0, r() * 6.28, 0)), V(s, s * (0.8 + r() * 0.5), s)); im.setMatrixAt(k, m4); im.setColorAt(k, c); im.userData.base.push(m4.clone()); k++; }
  im.count = k; im.castShadow = true; im.receiveShadow = true; NEM.add(im); return im; })();
// Kontaktschatten
const blobTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
function blob() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; scene.add(m); return m; }
const blobs = [blob(), blob(), blob(), blob()];
// Licht: tief stehende Nachmittagssonne -> lange, weiche Schatten
sun.shadow.mapSize.set(4096, 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = 4; sun.shadow.normalBias = 0.04;
function sunAt3(p, ext = 22) { ext *= 1.35; sun.position.copy(p).add(V(-40, 22, 30)); sun.target.position.copy(p); const c = sun.shadow.camera; c.left = c.bottom = -ext; c.right = c.top = ext; c.near = 1; c.far = 180; c.updateProjectionMatrix(); }
const rim = new THREE.DirectionalLight(0xfff0d8, 0.9); scene.add(rim, rim.target);
hemi.groundColor.set(0x7a6648);
{ const _h = hideNearGrass, Z = new THREE.Matrix4().makeScale(0, 0, 0);
  hideNearGrass = function () { _h(); const c = camera.position, L = LOOK; const back = L.clone().sub(c).setY(0).normalize(); rim.position.copy(L).add(back.multiplyScalar(30)).add(V(0, 14, 0)); rim.target.position.copy(L);
    const tg = (window.SUBJ && SUBJ.length ? SUBJ : [L]).filter((_, i, a) => a.length <= 10 || i % Math.ceil(a.length / 10) === 0); const q = V(0, 0, 0);
    for (const v of VEG) { const dc = Math.hypot(v.x - c.x, v.z - c.z); let block = dc < v.r + 1.5;
      for (let j = 0; j < tg.length && !block; j++) { const p = tg[j], D = c.distanceTo(p); for (let t = 0.02; t < 0.97; t += 0.6 / Math.max(D, 1)) { q.copy(c).lerp(p, t); if (q.y < v.h + 0.4 && Math.hypot(q.x - v.x, q.z - v.z) < v.r + 0.35) { block = true; break; } } }
      v.o.visible = !block; }
    // Gras nur direkt vor der Linse und zwischen Kamera und Motiv (unter Augenhöhe) ausblenden
    const DL = Math.hypot(L.x - c.x, L.z - c.z), FR2 = Math.max(4, (0.12 * DL) ** 2); const hid = FERNS.userData.hid || (FERNS.userData.hid = new Set()), now = new Set();
    const ux = (L.x - c.x) / (DL || 1), uz = (L.z - c.z) / (DL || 1);
    FERNS.userData.base.forEach((m, i) => { const e = m.elements, dx = e[12] - c.x, dz = e[14] - c.z; if (dx * dx + dz * dz < FR2) { now.add(i); return; } if (c.y < 1.2) { const al = dx * ux + dz * uz, pe = Math.abs(-dx * uz + dz * ux); if (al > 0 && al < DL * 0.75 && pe < 0.25 + al * 0.05) now.add(i); } });
    let ch = false; for (const i of hid) if (!now.has(i)) { FERNS.setMatrixAt(i, FERNS.userData.base[i]); ch = true; } for (const i of now) if (!hid.has(i)) { FERNS.setMatrixAt(i, Z); ch = true; } FERNS.userData.hid = now; if (ch) FERNS.instanceMatrix.needsUpdate = true; }; }
mood = function (m) { const P = { day: [0x2f6cc0, 0xd8dfe2, 0xfff0da, 3.6, 1.0, 0xcdd6dc], sunset: [0x4a5aa0, 0xf0b07a, 0xffc088, 3.2, 1.0, 0xd8b498] }[m] || [0x2f6cc0, 0xd8dfe2, 0xfff0da, 3.6, 1.0, 0xcdd6dc];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); rim.color.set(m === 'sunset' ? 0xffc890 : 0xfff0d8); };
G.water.material.visible = false; G.bank.material.visible = false;
// ---------- Honigdachs gegen Löwe: Kobra (Schlangen-Baukasten), Dachs, Löwe, Skorpion, Bau-Querschnitt ----------
const SN_R = 150, SN_SD = 16;
const snBack = new THREE.Color(0x4a3c24), snDark = new THREE.Color(0x261c10), snBelly = new THREE.Color(0xd8c48e), snGold = new THREE.Color(0x9a8a2a);
const snMat = M(0xffffff, { vertexColors: true, roughness: 0.55, bumpMap: scaleTex, bumpScale: 1.6 });
function snakeColor(c, u, a, Lb, armor) { const sa = Math.sin(a); c.copy(snBelly).lerp(snBack, sm(-0.55, -0.1, sa));
  // Rautenmuster auf dem Rücken
  const z = u * Lb / Math.max(0.6, Lb * 0.028), side = Math.cos(a); const dia = Math.abs(((z * 0.5) % 1) - 0.5) * 2; if (sa > -0.2 && Math.abs(Math.abs(side) - dia * 0.9) < 0.18) c.lerp(snDark, 0.75);
  if (sa > 0.8) c.lerp(snDark, 0.35); if (armor > 0 && sa > -0.1) c.lerp(snGold, 0.12 * armor * (0.5 + 0.5 * Math.sin(z * 3.1))); return c; }
function makeSnake() { const o = { root: new THREE.Group() }; scene.add(o.root); o.geo = tubeGeo(SN_R, SN_SD); o.body = new THREE.Mesh(o.geo, snMat); o.body.castShadow = true; o.body.receiveShadow = true; o.root.add(o.body);
  // Kopf: breit, runde Schnauze
  o.d = { col: 0x4a3c24, col2: 0xd8c48e, col3: 0x261c10, stripe: 0, head: { L: 1, W: 0.62, H: 0.42, sn: 0.55, jw: 0.42, pitch: 0, teeth: 0 } };
  o.headG = new THREE.Group(); o.root.add(o.headG); o.headIn = new THREE.Group(); o.headG.add(o.headIn);
  const hm = M(0xffffff, { vertexColors: true, roughness: 0.5, bumpMap: scaleTex, bumpScale: 1.2 }); o.hm = hm;
  const up = headMesh(o.d.head, true, hm, o.d); up.position.z = -0.25; o.headIn.add(up); o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.02, -0.2); o.headIn.add(o.jaw); const lo = headMesh(o.d.head, false, hm, o.d); lo.position.z = -0.05; o.jaw.add(lo);
  // Augen (leuchten beim Steinblick)
  o.eyeM = M(0x1a1208, { roughness: 0.05, emissive: 0x000000, emissiveIntensity: 1 }); o.eyes = [];
  for (const s of [-1, 1]) { const q = headProfD(o.d.head, true, 0.3); const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), o.eyeM); e.position.set(s * q.w * 0.86, q.top * 0.5 + 0.02, q.z - 0.25); o.headIn.add(e); o.eyes.push(e);
    const pu = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.02), dpupM); pu.position.set(s * 0.075, 0, 0.0); e.add(pu); pu.rotation.y = s * Math.PI / 2;
    const br = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hm); br.geometry = new THREE.SphereGeometry(1, 10, 8); paintGeo(br.geometry, o.d, 0.9); br.scale.set(0.07, 0.035, 0.13); br.position.set(s * q.w * 0.8, q.top * 0.5 + 0.1, q.z - 0.25); o.headIn.add(br); }
  // Giftzähne + gespaltene Zunge
  o.fangs = [-1, 1].map(s => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 8), dtoothM); f.rotation.x = Math.PI + 0.25; f.position.set(s * 0.14, -0.06, 0.48); o.headIn.add(f); return f; });
  const tM = M(0xb0283a, { roughness: 0.4 }); o.tongue = new THREE.Group(); o.tongue.position.set(0, -0.04, 0.55); o.headIn.add(o.tongue); const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.3, 6), tM); tb.rotation.x = Math.PI / 2; tb.position.z = 0.15; o.tongue.add(tb);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.01, 0.12, 5), tM); f.rotation.set(Math.PI / 2, 0, 0); f.rotation.y = s * 0.35; f.position.set(s * 0.02, 0, 0.34); o.tongue.add(f); }
  o.hood = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), hm); o.hood.geometry = new THREE.SphereGeometry(1, 28, 18); paintGeo(o.hood.geometry, o.d, 0.9); { const hp = o.hood.geometry.attributes.position; for (let i = 0; i < hp.count; i++) hp.setXYZ(i, hp.getX(i) * 0.95, hp.getY(i) * 1.15, hp.getZ(i) * 0.14); o.hood.geometry.computeVertexNormals(); }
  o.hood.position.set(0, -0.75, -0.42); o.hood.rotation.x = 0.12; o.hood.castShadow = true; o.headIn.add(o.hood);
  // Krone aus Schuppen
  const goldM = M(0xd4a838, { roughness: 0.3, metalness: 0.35, emissive: 0x2a1c00 }); o.crown = new THREE.Group(); o.crown.position.set(0, 0.36, -0.1); o.headIn.add(o.crown);
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; const h = k % 2 ? 0.22 : 0.36; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, h, 5), goldM); sp.position.set(Math.sin(a) * 0.2, h / 2, Math.cos(a) * 0.2 * 1.25); sp.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); sp.castShadow = true; o.crown.add(sp); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 6, 18), goldM); band.rotation.x = Math.PI / 2; band.scale.set(1, 1.25, 1); o.crown.add(band);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), M(0xc0283a, { roughness: 0.1, emissive: 0x400010 })); gem.position.set(0, 0.06, 0.27); o.crown.add(gem);
  // Rüstungsplatten auf dem Rücken
  o.plates = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), M(0x2e4420, { roughness: 0.45, flatShading: true }), 60); o.plates.castShadow = true; o.root.add(o.plates);
  o.root.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return o; }
// Mittellinie: u=0 Schwanz, u=1 Kopf. Lokal: Kopf zeigt nach +z, Körper schlängelt nach -z
function snakePts(p) { const { L = 2, r = 0.07, rise = 0.25, ph = 0, amp = 1, look = 0, lunge = 0, whip = 0, coil = 0, headY = 0 } = p; const uR = 1 - Math.min(0.32, (rise + 0.4 * r) / L + 0.06); const pts = [];
  for (let i = 0; i < SN_R; i++) { const u = i / (SN_R - 1); let x, y = r, z;
    const ug = Math.min(u, uR); z = (ug - uR) * L * 0.86; const env = sm(uR, uR - 0.25, ug) * (0.35 + 0.65 * (1 - ug));
    x = Math.sin((ug * L / Math.max(1.2, L * 0.33)) * Math.PI * 2 - ph) * amp * L * 0.06 * env;
    x += whip * Math.pow(1 - ug, 2) * L * 0.5 + coil * Math.sin(ug * 9) * (1 - ug) * L * 0.08;
    if (u > uR) { const t = (u - uR) / (1 - uR); const segL = (1 - uR) * L; y = r + rise * sm(0, 1, t); z = t * segL * (0.7 - 0.3 * sm(0.3, 1, t)) - rise * 0.25 * Math.sin(Math.PI * t) + lunge * t * t * segL * 1.2; x += (look + headY) * t * t * segL * 0.6; }
    pts.push(V(x, y, z)); }
  return { pts, uR }; }
const snRad = (u, r) => r * (u < 0.3 ? 0.12 + 0.88 * Math.pow(u / 0.3, 0.7) : 1) * (u > 0.86 ? lerp(1, 0.68, sm(0.86, 0.97, u)) : 1) * (1 + 0.08 * Math.sin(u * 3.1));
function poseSnake(o, p) { const { pos = V(0, 0, 0), yaw = 0, L = 2, r = 0.07, T = 0, jaw = 0, armor = 0, crown = 0, glow = 0, tongue = 0, pitch = 0, vis = true, stone = 0 } = p; o.root.visible = vis; if (!vis) return;
  o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); const { pts } = snakePts(p); o.P = pts; o.L = L; o.r = r;
  const pa = o.geo.attributes.position, ca = o.geo.attributes.color, upv = V(0, 1, 0), c = new THREE.Color();
  for (let i = 0; i < SN_R; i++) { const u = i / (SN_R - 1); const q = pts[i]; const tg = pts[Math.min(SN_R - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); let side = tg.clone().cross(upv); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize(); const u2 = side.clone().cross(tg).normalize();
    const rr = snRad(u, r) * (1 + 0.012 * Math.sin(T * 2 - u * 8));
    for (let j = 0; j < SN_SD; j++) { const a = j / SN_SD * Math.PI * 2, ca2 = Math.cos(a), sa = Math.sin(a); const flat = sa < 0 ? 0.72 : 1; const pp = q.clone().addScaledVector(side, ca2 * rr * 1.08).addScaledVector(u2, sa * rr * flat); const k = i * SN_SD + j; pa.setXYZ(k, pp.x, pp.y, pp.z); snakeColor(c, u, a, L, armor); if (stone > 0) c.lerp(new THREE.Color(0x8a8a84), stone); ca.setXYZ(k, c.r, c.g, c.b); } }
  pa.needsUpdate = true; ca.needsUpdate = true; o.geo.computeVertexNormals();
  // Kopf am Ende der Mittellinie ausrichten
  const e = pts[SN_R - 1], e2 = pts[SN_R - 4]; const fw = e.clone().sub(e2).normalize(); o.headG.position.copy(e).addScaledVector(fw, r * 0.2); const hs = r * 3.1; o.headG.scale.setScalar(hs);
  o.headG.quaternion.setFromUnitVectors(V(0, 0, 1), V(fw.x, 0, fw.z).normalize()); o.headIn.rotation.set(-Math.asin(clamp(fw.y, -1, 1)) * 0.7 + pitch, 0, 0); o.jaw.rotation.x = jaw;
  o.tongue.visible = tongue > 0; o.tongue.scale.set(1, 1, Math.max(0.01, tongue));
  o.crown.visible = crown > 0.01; o.crown.scale.setScalar(Math.max(0.01, back(Math.min(1, crown))));
  o.hood.scale.set(lerp(0.35, 1, p.hood ?? 0), 1, 1); o.hood.visible = (p.hood ?? 0) > 0.01;
  // Platten entlang des Rückens
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(); let n = 0; if (armor > 0.01) for (let k = 0; k < 60; k++) { const u = 0.12 + k / 60 * 0.8; const i = Math.round(u * (SN_R - 1)); const q = pts[i]; const tg = pts[Math.min(SN_R - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); qq.setFromUnitVectors(V(0, 0, 1), tg); const rr = snRad(u, r); const sz = rr * 0.42 * clamp(armor * 1.4 - k / 60 * 0.4);
      m4.compose(q.clone().add(V(0, rr * 0.95, 0)), qq, V(sz * 0.9, sz * 0.55, sz * 1.5)); o.plates.setMatrixAt(n++, m4); }
  o.plates.count = n; o.plates.instanceMatrix.needsUpdate = true; o.root.updateMatrixWorld(true); }
const snHeadW = o => { o.root.updateMatrixWorld(true); return o.headIn.localToWorld(V(0, 0.1, 0.2)); };
const snMouthW = o => { o.root.updateMatrixWorld(true); return o.headIn.localToWorld(V(0, -0.05, 0.62)); };
const snEyeW = (o, s) => { o.root.updateMatrixWorld(true); return o.eyes[s > 0 ? 1 : 0].getWorldPosition(V(0, 0, 0)); };
function snPts(o) { const P = []; for (let i = 0; i < SN_R; i += 10) P.push(o.P[i].clone().applyMatrix4(o.root.matrixWorld)); P.push(o.P[SN_R - 1].clone().applyMatrix4(o.root.matrixWorld)); P.push(snHeadW(o), snMouthW(o), o.headIn.localToWorld(V(0, 0.75, 0)), o.headIn.localToWorld(V(0, -0.3, 0)), o.headIn.localToWorld(V(0.7, 0, 0)), o.headIn.localToWorld(V(-0.7, 0, 0)), o.headIn.localToWorld(V(0, 0, 0.9))); return P; }
const BAS = makeSnake();
// kleiner Basilisk für das Hahnenei
const KO = makeSnake(); KO.crown.visible = false;
// Füße auf den Boden setzen (beliebiges makeDino-Tier)
const _gb = new THREE.Box3();
function groundDino(o) { if (!o._feet) { o._feet = []; o.legs.forEach(l => l.ft.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); o._feet.push(m); } })); }
  o.root.position.y = 0; o.root.updateMatrixWorld(true); let mn = 1e9; for (const m of o._feet) { _gb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); mn = Math.min(mn, _gb.min.y); } o.root.position.y = -mn + 0.005; o.root.updateMatrixWorld(true); }
const boxPts = o => { o.root.updateMatrixWorld(true); const b = new THREE.Box3(), bb = new THREE.Box3(); o.root.traverseVisible(m => { if (!m.isMesh || m.material === ghostM2 && false) return; if (!m.geometry.boundingBox || m.geometry === o.bodyG) m.geometry.computeBoundingBox(); bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); b.union(bb); }); return [b.min, b.max, V(b.min.x, b.max.y, b.min.z), V(b.max.x, b.min.y, b.max.z)]; };
function recolor(root, fn) { root.traverse(m => { if (!m.isMesh || !m.geometry.attributes.color) return; const p = m.geometry.attributes.position, c = m.geometry.attributes.color, cc = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(cc, p.getX(i), p.getY(i), p.getZ(i), c.getX(i), c.getY(i), c.getZ(i)); c.setXYZ(i, cc.r, cc.g, cc.b); } c.needsUpdate = true; }); }
// ---------- Honigdachs: schwarz, silbergrauer Mantel von Kopf bis Schwanz ----------
const _paint0 = paint; const HD_SIL = new THREE.Color(0xa8a498), HD_BLK = new THREE.Color(0x15130f);
paint = function (c, sa, z, d) { if (d.badger) { c.copy(HD_BLK).lerp(HD_SIL, sm(0.32, 0.5, sa + 0.05 * Math.sin(z * 23)) * sm(-0.52, -0.42, z)); if (sa > 0.5) c.lerp(new THREE.Color(0xdedad0), 0.3 * (0.5 + 0.5 * Math.sin(z * 41))); return; } _paint0(c, sa, z, d); };
const HD = makeDino({ badger: true, col: 0xc4c0b4, col2: 0x15130f, col3: 0x15130f, stripe: 0, bump: 0.35, s: 1.25,
  keys: [[-0.6, 0.07, 0.016, 0.016], [-0.53, 0.045, 0.034, 0.034], [-0.44, 0.01, 0.055, 0.055], [-0.31, 0.0, 0.1, 0.09], [-0.14, 0.01, 0.118, 0.1], [0.04, 0.0, 0.116, 0.098], [0.18, -0.01, 0.104, 0.088], [0.28, 0.0, 0.082, 0.074], [0.35, 0.02, 0.068, 0.064]],
  head: { L: 0.17, W: 0.09, H: 0.088, sn: 0.5, jw: 0.42, pitch: 0.2, teeth: 8 }, leg: { l1: 0.085, l2: 0.075, l3: 0.03, foot: 0.022, r: 0.05 }, hipW: 0.095,
  quad: { z: 0.2, y: -0.015, w: 0.09, leg: { l1: 0.08, l2: 0.075, l3: 0.01, foot: 0.024, r: 0.046 } }, arm: null });
recolor(HD.headG, (c, x, y, z) => { c.copy(HD_BLK).lerp(HD_SIL, sm(0.035, 0.06, y) * sm(0.11, 0.06, z)); }); HD.eyes && HD.eyes.forEach(e => e.material = M(0x120c08, { roughness: 0.05 }));
HD.legs.forEach(l => recolor(l.hip, c => c.copy(HD_BLK)));
{ const em = M(0x111010, { roughness: 0.7 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), em); e.scale.set(1.2, 0.6, 0.5); e.position.set(s * 0.06, 0.05, 0.02); HD.headG.add(e); } }
// lange Grabkrallen an den Vorderpfoten
HD.claws = []; { const cm = M(0xb8ad94, { roughness: 0.35 }); const cg = new THREE.ConeGeometry(0.008, 0.06, 7); cg.translate(0, 0.03, 0); cg.rotateX(Math.PI / 2 + 0.5);
  HD.legs.filter(l => l.front).forEach(l => { for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(cg, cm); c.position.set((k - 2) * 0.012, -0.018, 0.02); c.rotation.y = (k - 2) * 0.12; l.ft.add(c); HD.claws.push(c); } }); }
// Knochen für die Röntgen-Ansicht (Torso-lokal)
const dboneM = M(0xf2ede2, { roughness: 0.45, emissive: 0x4a463e });
function makeBones(o, n, rs) { const g = new THREE.Group(); o.torso.add(g); g.visible = false; const sg = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < n; i++) { const u = 0.06 + 0.9 * i / (n - 1); const [z, y, rx, ry] = samp(o.d.keys, u); const v = new THREE.Mesh(sg, dboneM); const s = Math.min(rx, ry) * rs; v.scale.set(s, s, s * 1.4); v.position.set(0, y + ry * 0.35, z); g.add(v);
    if (u > 0.35 && u < 0.82 && i % 2 === 0) for (const sd of [-1, 1]) { const rb = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 16, Math.PI * 0.8), dboneM); rb.scale.set(rx * 0.85, ry * 0.85, rx * 0.85); rb.rotation.set(0, sd > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI / 2 + 0.1); rb.position.set(0, y + ry * 0.3, z); g.add(rb); } }
  const sk = new THREE.Mesh(sg, dboneM); sk.scale.set(o.d.head.W * 0.6, o.d.head.H * 0.45, o.d.head.L * 0.45); sk.position.set(0, o.d.head.H * 0.2, o.d.head.L * 0.4); o.headG.add(sk); sk.visible = false; g.userData.skull = sk;
  g.userData.legs = o.legs.map(l => { const L = l.front ? o.d.quad.leg : o.d.leg; const a = new THREE.Mesh(new THREE.CylinderGeometry(L.r * 0.18, L.r * 0.18, L.l1, 6), dboneM); a.position.y = -L.l1 / 2; l.hip.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(L.r * 0.15, L.r * 0.15, L.l2, 6), dboneM); b.position.y = -L.l2 / 2; l.kn.add(b); a.visible = b.visible = false; return [a, b]; });
  return g; }
HD.bones = makeBones(HD, 22, 0.32);
const VENOM = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0x8aff3a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); VENOM.visible = false; HD.torso.add(VENOM);
const ghostM2 = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(0xdfeaf2) } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform vec3 col; varying vec3 n; varying vec3 v; void main(){ float f = 1. - abs(dot(normalize(n), v)); float a = 0.07 + 0.75 * pow(f, 2.0); gl_FragColor = vec4(col * (0.8 + 0.4 * f), a); }' });
function xrayD(o, on) { o.root.traverse(m => { if (!m.isMesh || m.material === dboneM || m === VENOM) return; if (m.userData.om === undefined) m.userData.om = m.material; m.material = on ? ghostM2 : m.userData.om; });
  if (o.bones) { o.bones.visible = on; o.bones.userData.skull.visible = on; o.bones.userData.legs.forEach(([a, b]) => a.visible = b.visible = on); } }
function dachs({ pos = V(0, 0, 0), yaw = 0, walk = 0, amp = 0, head = 0, headY = 0, jaw = 0, T = 0, air = 0, pitch = 0, roll = 0, rear = 0, vis = true, s = 1, dig = 0 } = {}) { if (!vis) { poseDino(HD, { vis: false }); return; }
  poseDino(HD, { pos, yaw, walk, amp, head, headY, jaw, T, roll, rear, s });
  if (dig > 0) HD.legs.filter(l => l.front).forEach((l, k) => { const ph = T * 18 + k * Math.PI; l.hip.rotation.x = -0.9 + Math.sin(ph) * 0.8 * dig; l.kn.rotation.x = 0.6 + Math.cos(ph) * 0.5 * dig; });
  if (air <= 0) groundDino(HD); HD.root.position.y += air; HD.root.rotation.x = pitch; HD.root.updateMatrixWorld(true); }
const hdPts = () => boxPts(HD);
const hdHead = () => { HD.root.updateMatrixWorld(true); return HD.headG.localToWorld(V(0, HD.d.head.H * 0.3, HD.d.head.L * 0.5)); };
const hdTail = () => { HD.root.updateMatrixWorld(true); return HD.torso.localToWorld(V(0, 0.05, -0.38)); };
// ---------- Löwe ----------
const LI = makeDino({ col: 0xc08c4a, col2: 0xe6cfa2, col3: 0x9a6a34, stripe: 0, bump: 0.3, s: 1,
  keys: [[-1.75, -0.42, 0.028, 0.028], [-1.55, -0.3, 0.032, 0.032], [-1.25, -0.08, 0.038, 0.038], [-0.95, 0.06, 0.05, 0.05], [-0.72, 0.1, 0.19, 0.22], [-0.45, 0.1, 0.24, 0.27], [-0.12, 0.08, 0.245, 0.29], [0.2, 0.1, 0.25, 0.31], [0.46, 0.15, 0.23, 0.29], [0.64, 0.26, 0.17, 0.19], [0.76, 0.36, 0.14, 0.15]],
  head: { L: 0.4, W: 0.2, H: 0.24, sn: 0.3, jw: 0.45, pitch: 0.35, teeth: 10 }, leg: { l1: 0.42, l2: 0.38, l3: 0.18, foot: 0.07, r: 0.13 }, hipW: 0.17,
  quad: { z: 0.42, y: -0.06, w: 0.16, leg: { l1: 0.46, l2: 0.42, l3: 0.02, foot: 0.08, r: 0.11 } }, arm: null });
LI.legs.forEach(l => l.ft.traverse(m => { if (m.isMesh && m.material === dclawM) m.visible = false; }));
LI.mane = (() => { const g = new THREE.Group(); LI.headG.add(g); const r = rng(55); const tg = new THREE.SphereGeometry(1, 10, 8); tg.scale(0.085, 0.2, 0.07); tg.translate(0, 0.14, 0); const cols = [0x5a3418, 0x6e4220, 0x84542a, 0x4a2a14].map(c => M(c, { roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.3 }));
  for (let i = 0; i < 260; i++) { const a = r() * 6.28, ring = r(); const m = new THREE.Mesh(tg, cols[(r() * 4) | 0]); const z = 0.02 - ring * 0.36; const R = 0.2 + ring * 0.12;
    m.position.set(Math.cos(a) * R * 0.95, 0.06 + Math.sin(a) * R * 1.1, z); const out = V(Math.cos(a), Math.sin(a) * 1.1 - 0.15, -1.3 - ring).normalize(); m.quaternion.setFromUnitVectors(V(0, 1, 0), out); m.scale.setScalar(0.7 + r() * 0.6); m.castShadow = true; g.add(m); }
  return g; })();
{ const em = M(0xa06a34, { roughness: 0.8 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), em); e.scale.set(1, 1, 0.45); e.position.set(s * 0.13, 0.2, 0.04); LI.headG.add(e); } }
LI.tuft = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M(0x3a2212, { roughness: 0.9 })); LI.tuft.scale.set(1, 1, 1.6); LI.torso.add(LI.tuft);
function loewe({ pos = V(0, 0, 0), yaw = 0, walk = 0, amp = 0, head = 0, headY = 0, jaw = 0, T = 0, rear = 0, lie = 0, roll = 0, vis = true, s = 1 } = {}) { if (!vis) { poseDino(LI, { vis: false }); return; }
  poseDino(LI, { pos, yaw, walk, amp, head, headY, jaw, T, rear, roll, s });
  if (lie > 0) LI.legs.forEach(l => { l.hip.rotation.x = lerp(l.hip.rotation.x, l.front ? -1.35 : -1.1, lie); l.kn.rotation.x = lerp(l.kn.rotation.x, l.front ? 0.2 : 2.2, lie); l.an.rotation.x = lerp(l.an.rotation.x, l.front ? 1.2 : -1.0, lie); });
  const p = LI.bodyG.attributes.position; let x = 0, y = 0, z = 0; for (let j = 0; j < LI.SD; j++) { x += p.getX(j); y += p.getY(j); z += p.getZ(j); } LI.tuft.position.set(x / LI.SD, y / LI.SD, z / LI.SD - 0.04);
  if (lie > 0) { LI.root.position.y = 0; LI.torso.position.y = lerp(LI.torso.position.y, 0.3, lie); } else groundDino(LI); LI.root.updateMatrixWorld(true); }
const liPts = () => boxPts(LI);
const liHead = () => { LI.root.updateMatrixWorld(true); return LI.headG.localToWorld(V(0, LI.d.head.H * 0.3, LI.d.head.L * 0.5)); };
const liNose = () => { LI.root.updateMatrixWorld(true); return LI.headG.localToWorld(V(0, LI.d.head.H * 0.5, LI.d.head.L * 0.95)); };
// ---------- Skorpion ----------
const SC = (() => { const g = new THREE.Group(); scene.add(g); const m = M(0x5a4420, { roughness: 0.35 }); const s = new THREE.SphereGeometry(1, 14, 10);
  const add = (p, sc) => { const e = new THREE.Mesh(s, m); e.position.copy(p); e.scale.copy(sc); g.add(e); return e; };
  add(V(0, 0.02, 0), V(0.025, 0.012, 0.04)); add(V(0, 0.02, 0.04), V(0.02, 0.011, 0.02));
  for (let i = 0; i < 6; i++) { const a = -0.3 - i * 0.5; add(V(0, 0.03 + Math.sin(-a) * 0.04 + i * 0.012, -0.04 - Math.cos(a) * 0.012 * i - 0.01 * i), V(0.01, 0.01, 0.012)); }
  add(V(0, 0.105, -0.03), V(0.006, 0.006, 0.014)).rotation.x = 1;
  for (const sd of [-1, 1]) { add(V(sd * 0.03, 0.015, 0.075), V(0.006, 0.006, 0.025)).rotation.y = sd * 0.5; add(V(sd * 0.045, 0.015, 0.1), V(0.013, 0.009, 0.02)); for (let k = 0; k < 4; k++) add(V(sd * 0.035, 0.008, 0.02 - k * 0.018), V(0.028, 0.003, 0.003)).rotation.y = sd * (0.3 - k * 0.2); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false; return g; })();
// Larven
const LARV = (() => { const g = new THREE.Group(); scene.add(g); const m = M(0xf0e2c0, { roughness: 0.4 }); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.035, 4, 8), m); l.rotation.z = Math.PI / 2 + (i - 2) * 0.3; l.position.set((i - 2) * 0.05, 0.015, (i % 2) * 0.03); g.add(l); } g.visible = false; return g; })();
// ---------- Bau: Erdhügel mit Loch an der Oberfläche ----------
const BURROW = (() => { const g = new THREE.Group(); scene.add(g); const geo = new THREE.TorusGeometry(0.45, 0.22, 12, 28); geo.rotateX(Math.PI / 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, Math.max(0, y) * (0.8 + 0.4 * vnoise(p.getX(i) * 5, 0, p.getZ(i) * 5))); } geo.computeVertexNormals();
  const ring = new THREE.Mesh(geo, M(0x8a6a44, { roughness: 1, bumpMap: scaleTex, bumpScale: 1 })); ring.receiveShadow = ring.castShadow = true; g.add(ring);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), new THREE.MeshBasicMaterial({ color: 0x0e0a06 })); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.03; g.add(hole); g.visible = false; return g; })();
// ---------- Erd-Querschnitt (unterirdischer Bau) ----------
const XZ = -40, XS_W = 16, XS_H = 5;
const xsTex = canvasTex(2048, 640, (g, w, h) => { const ppm = w / XS_W; const r = rng(901); const X = x => (x - 2.5 + XS_W / 2) * ppm, Y = y => -y * ppm;
  const lay = [['#7a5a38', 0, 0.35], ['#6a4a2c', 0.35, 1.4], ['#5a3e26', 1.4, 2.8], ['#4a3220', 2.8, 5]]; for (const [c, a, b] of lay) { g.fillStyle = c; g.fillRect(0, a * ppm, w, (b - a) * ppm + 2); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,20,10' : '150,120,80'},${0.15 + r() * 0.25})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 160; i++) { const v = 100 + r() * 60 | 0; g.fillStyle = `rgb(${v},${v - 10},${v - 25})`; g.beginPath(); g.ellipse(r() * w, (0.4 + r() * 4.5) * ppm, 4 + r() * 12, 3 + r() * 8, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = '#3a2614'; for (let i = 0; i < 26; i++) { let x = r() * w, y = 0; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 50; y += 10 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  // Tunnel: Eingang links oben, schräg hinab, Kammer rechts
  const T0 = [[-3.2, 0], [-2.2, -0.45], [-1, -1.05], [0.6, -1.35], [4.5, -1.35]]; g.lineCap = 'round'; g.lineJoin = 'round';
  const path = () => { g.beginPath(); g.moveTo(X(T0[0][0] + 2.5), Y(T0[0][1])); for (const [x, y] of T0) g.lineTo(X(x + 2.5), Y(y)); };
  g.strokeStyle = '#2e1e10'; g.lineWidth = 0.9 * ppm; path(); g.stroke(); g.strokeStyle = '#1a1008'; g.lineWidth = 0.72 * ppm; path(); g.stroke();
  const gr = g.createLinearGradient(0, Y(-0.9), 0, Y(-1.75)); gr.addColorStop(0, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(70,50,30,0.25)'); g.fillStyle = gr; g.fillRect(X(0.6 + 2.5), Y(-0.95), X(4.6 + 2.5) - X(0.6 + 2.5), 0.8 * ppm); });
const XS = (() => { const g = new THREE.Group(); scene.add(g); const face = new THREE.Mesh(new THREE.BoxGeometry(XS_W, XS_H, 1), [M(0x5a3e26), M(0x5a3e26), M(0x7a5a38), M(0x5a3e26), new THREE.MeshStandardMaterial({ map: xsTex, roughness: 1, bumpMap: xsTex, bumpScale: 2 }), M(0x5a3e26)]);
  face.position.set(2.5, -XS_H / 2 - 0.005, XZ - 0.5); face.receiveShadow = true; g.add(face); g.visible = false; return g; })();
// Tunnelboden (Welt): x relativ zur Mitte 2.5
const tunnelY = x => { const P = [[-3.2, 0], [-2.2, -0.45], [-1, -1.05], [0.6, -1.35], [4.5, -1.35]]; const u = x - 2.5; if (u <= P[0][0]) return 0; for (let i = 0; i < P.length - 1; i++) if (u <= P[i + 1][0]) return lerp(P[i][1], P[i + 1][1], (u - P[i][0]) / (P[i + 1][0] - P[i][0])) - 0.33; return -1.68; };
const CLIP = new THREE.Plane(V(0, 0, -1), XZ); renderer.localClippingEnabled = true;
function underground(on) { XS.visible = on; const cp = on ? [CLIP] : []; [ground.material, macro.material, FERNS.material, leafM, dryM, barkM, rockM].forEach(m => { m.clippingPlanes = cp; m.needsUpdate = true; }); }
// ---------- Partikel: Gestank, Erde ----------
function makeCloud(N, col, size, op = 0.8) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, color: col, size, transparent: true, depthWrite: false, opacity: op })); p.frustumCulled = false; p.visible = false; scene.add(p); const r = rng(N + 7); p.userData.v = Array.from({ length: N }, () => [r() - 0.5, r() - 0.5, r() - 0.5, r()]); return p; }
const STINK = makeCloud(380, 0xb8c83a, 0.32, 0.45), DIRT = makeCloud(260, 0x6a4a2a, 0.06, 0.95), ZZZ = null;
function stink(from, dir, T, k, len = 6) { STINK.visible = k > 0; if (k <= 0) return; const a = STINK.geometry.attributes.position.array; dir = dir.clone().normalize(); const sd = V(-dir.z, 0, dir.x);
  STINK.userData.v.forEach((v, i) => { const ph = (T * 0.5 + v[3]) % 1; const d = ph * len * Math.min(1, k * 1.4); const spr = 0.15 + ph * 2.2; const q = from.clone().addScaledVector(dir, d).addScaledVector(sd, v[0] * spr * 2).add(V(0, v[1] * spr + ph * 0.8, 0)); q.y = Math.max(0.1, q.y); a.set([q.x, q.y, q.z], i * 3); });
  STINK.geometry.attributes.position.needsUpdate = true; STINK.material.opacity = 0.5 * Math.min(1, k * 2); }
function dirt(from, T, k, up = V(0, 1, 0), back = V(0, 0, -1)) { DIRT.visible = k > 0; if (k <= 0) return; const a = DIRT.geometry.attributes.position.array;
  DIRT.userData.v.forEach((v, i) => { const ph = (T * 1.6 + v[3]) % 1; const q = from.clone().addScaledVector(back, ph * (0.6 + v[2] * 0.5) * 1.5).add(V(v[0] * 0.5 * ph, 0, 0)).addScaledVector(up, Math.sin(ph * Math.PI) * (0.35 + v[1] * 0.3)); a.set([q.x, q.y, q.z], i * 3); });
  DIRT.geometry.attributes.position.needsUpdate = true; }
{ const _h2 = hideNearGrass; hideNearGrass = function () { _h2(); if (XS.visible) for (const v of VEG) if (v.z > XZ - 1.5) v.o.visible = false; }; }
{ const _m = mood; mood = function (m) { if (m !== 'night') return _m(m); skyU.top.value.set(0x0a1430); skyU.hor.value.set(0x2c3c5e); sun.color.set(0x9ab0e0); sun.intensity = 1.5; hemi.intensity = 0.5; scene.fog.color.set(0x1e2a44); rim.color.set(0x9ab4f0); }; }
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
// ruhige Kamera: keine automatische Kreisfahrt, kein Zoom-Ruck nach Schnitten, kein Wackeln
cam = function (pos, look, fov = 40) { LOOK = look.clone(); camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(look); camera.updateMatrixWorld(true); };
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
function windLines(p, k, T) { if (k <= 0) return; const [x, y] = proj(p); for (let i = 0; i < 6; i++) { const yy = y - 260 + i * 95, ph = ((T * 1.6 + i * 0.37) % 1); const x0 = x - 520 + ph * 300; svg.push(`<path d="M${x0} ${yy} q 120 -30 240 0 t 240 0" fill="none" stroke="rgba(255,255,255,${(0.8 * k * Math.sin(ph * Math.PI)).toFixed(2)})" stroke-width="9" stroke-linecap="round"/>`); } }
function bar(label, v, k, col) { if (k <= 0) return; const s = back(k); svg.push(`<g transform="translate(540,1330) scale(${s}) translate(-540,-1330)"><text x="540" y="1300" text-anchor="middle" font-family="M" font-weight="900" font-size="46" fill="#fff" stroke="#000" stroke-width="9" paint-order="stroke">${label}</text><rect x="250" y="1320" width="580" height="60" rx="18" fill="#111c" stroke="#000" stroke-width="7"/><rect x="258" y="1328" width="${(564 * clamp(v)).toFixed(0)}" height="44" rx="12" fill="${col}"/></g>`); }
function counter(txt, k) { if (k <= 0) return; svg.push(`<text x="540" y="1330" text-anchor="middle" font-family="M" font-weight="900" font-size="78" fill="#ffe14a" stroke="#000" stroke-width="13" paint-order="stroke">${txt}</text>`); }
let FILT = 'none', BOK = 1;
// ---------- Layout: Chips oben (470/560/650), Untertitel 860, Motiv immer im Band darunter ----------
const BAND = { x0: 90, x1: 990, y0: 1000, y1: 1730 };
window.SUBJ = []; function frame(pts, dir, fov = 40, pad = 1.08, band = BAND) { SUBJ = pts; dir = dir.clone().normalize(); const c = new THREE.Box3().setFromPoints(pts).getCenter(V(0, 0, 0)); camera.fov = fov; camera.updateProjectionMatrix();
  const bb = () => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const [x, y] = proj(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; };
  const place = d => { camera.position.copy(c).addScaledVector(dir, d); if (camera.position.y < 0.5) camera.position.y = 0.5; camera.lookAt(c); camera.updateMatrixWorld(true); };
  let lo = 1, hi = 250; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; place(m); const [x0, x1, y0, y1] = bb(); if ((x1 - x0) * pad <= band.x1 - band.x0 && (y1 - y0) * pad <= band.y1 - band.y0) hi = m; else lo = m; }
  place(hi); const [x0, x1, y0, y1] = bb(); const d = camera.position.distanceTo(c), u = Math.tan(fov * Math.PI / 360) * d / (H / 2);
  const up = V(0, 1, 0).applyQuaternion(camera.quaternion), rt = V(1, 0, 0).applyQuaternion(camera.quaternion);
  const look = c.clone().addScaledVector(up, ((band.y0 + band.y1) / 2 - (y0 + y1) / 2) * u).addScaledVector(rt, ((x0 + x1) / 2 - (band.x0 + band.x1) / 2) * u);
  return { pos: camera.position.clone(), look }; }
const shoot = (f, fov = 40) => { cam(f.pos, f.look, fov); sky.position.copy(camera.position); };
const dirA = (yaw, pitch) => V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
const ICON_Y = 760;
function emo2(e, x, y, k, rot = 0, size = 110) { if (k <= 0) return; svg.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="Noto Color Emoji" transform="translate(${x},${y}) rotate(${rot}) scale(${back(k)}) translate(${-x},${-y})">${e}</text>`); }
// ---------- Layout ----------
const HB = V(2.5, 0, 25); const BP = V(2.5, 0, 25.6); // Mitte des Drehorts, Bau-Eingang
const sh = (i, T, d) => ease(clamp((T - S[i].start) / (d || (S[i].end - S[i].start + 0.4))));
function HDo(opt) { dachs(Object.assign({ T: GT }, opt)); if (!HD.root.visible) return; const p = HD.root.position; blobs[0].visible = (opt.air || 0) < 0.15 && (opt.air || 0) > -0.05 && !XS.visible; blobs[0].position.set(p.x, 0.02, p.z); blobs[0].scale.set(0.55, 1.1, 1); blobs[0].rotation.z = -HD.root.rotation.y; }
function LIo(opt) { loewe(Object.assign({ T: GT }, opt)); if (!LI.root.visible) return; const p = LI.root.position; blobs[1].visible = !XS.visible; blobs[1].position.set(p.x, 0.02, p.z); blobs[1].scale.set(1.2, 2.6, 1); blobs[1].rotation.z = -LI.root.rotation.y; }
function walkD(fn, a, b, k, stride, opt = {}) { const p = a.clone().lerp(b, clamp(k)); fn(Object.assign({ pos: p, yaw: yawTo(a, b), walk: a.distanceTo(p) / stride * Math.PI * 2, amp: k > 0 && k < 1 ? 1 : 0 }, opt)); return p; }
const liMouth = () => { LI.root.updateMatrixWorld(true); return LI.headG.localToWorld(V(0, -LI.d.head.H * 0.15, LI.d.head.L * 0.8)); };
const clawW = () => HD.claws[2].getWorldPosition(V(0, 0, 0));
// Dachs im Maul des Löwen: Nacken an die Maulposition
function heldBy(T, extra = {}) { const m = liMouth(); const yaw = LI.root.rotation.y + Math.PI / 2; const fw = V(Math.sin(yaw), 0, Math.cos(yaw)); const p = m.clone().addScaledVector(fw, -0.3); HDo(Object.assign({ pos: V(p.x, 0, p.z), yaw, air: m.y - 0.33, walk: T * 14, amp: 0.8, pitch: 0.15, head: -0.2 }, extra)); }
const FLOOR = x => tunnelY(x);
function hideAll() { poseDino(HD, { vis: false }); poseDino(LI, { vis: false }); KO.root.visible = false; blobs.forEach(b => b.visible = false); [SC, LARV, BURROW, STINK, DIRT].forEach(o => o.visible = false); HD.bones.rotation.set(0, 0, 0); VENOM.visible = false; xrayD(HD, false); }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { era('eu'); G.eu.visible = false; ground.material.map = floorTex; mood(md); sunAt3(HB.clone(), 22); ground.visible = sky.visible = true; world.visible = false; GRASS.visible = false; scene.background = null; scene.fog.near = 35; scene.fog.far = 420; underground(false); hideAll(); SUBJ = []; }
// Kamera unter der Erde (Querschnitt): fester Blick auf die Tunnelwand
function shootXS(pts, yaw = 0, pitch = 0.04, fov = 34, pad = 1.3) { const f = frame(pts, dirA(yaw, pitch), fov, pad); if (f.pos.z < XZ + 1.2) f.pos.z = XZ + 1.2; shoot(f, fov); }
const shots = [
  // 0: kleiner Dachs in der Savanne – der Löwe kommt
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none';
    walkD(HDo, V(1.2, 0, 24.0), V(2.6, 0, 25.4), sh(0, T, 5.6), 0.32, { head: 0.1 });
    const kL = clamp((T - WP(0, 'löwe') + 1.2) / 3.5); walkD(LIo, V(-2.0, 0, 21.4), V(-0.3, 0, 23.0), ease(kL), 1.6, { head: 0.15 });
    shoot(frame([...hdPts(), ...liPts()], dirA(2.05 + 0.1 * sh(0, T), 0.1), 28, 1.0));
    tag('KLEINER DACHS', hdHead(), kk(T, 0, 'dachs'), 120, -330); alertChip('DER LÖWE', kk(T, 0, 'löwe')); tag('KÖNIG DER TIERE', liHead(), kk(T, 0, 'könig'), -60, -300); },
  // 1: dicke Haut – Löwenzähne kommen kaum durch
  (T) => { stage(1, T); const P = HB.clone(); HDo({ pos: P, yaw: Math.PI / 2, head: 0.05, T });
    const tB = WP(1, 'löwenzähne'); const bite = Math.max(0, Math.sin(clamp((T - tB + 0.2) / 1.4) * Math.PI * 2)); LIo({ pos: P.clone().add(V(-0.05, 0, -1.2)), yaw: 0, rear: -0.18, head: 0.6 + 0.25 * bite, jaw: 0.55 * (1 - bite) + 0.1 });
    shoot(frame([...hdPts(), liHead(), liNose()], dirA(1.85 - 0.15 * sh(1, T), 0.12), 30, 1.15), 30); BOK = 0.6;
    tag('6 MM DICKE HAUT', HD.torso.localToWorld(V(0.08, 0.12, -0.05)), kk(T, 1, 'dick'), 160, 300); icon(false, 540, ICON_Y - 40, kk(T, 1, 'kaum')); burst(HD.torso.localToWorld(V(0, 0.14, 0)), clamp((T - WP(1, 'kaum') + 0.3) / 0.9), 'TOCK!'); },
  // 2: packt dich im Nacken
  (T) => { stage(2, T); const tP = WP(2, 'packt'); const k = clamp((T - tP + 0.3) / 0.6); LIo({ pos: HB.clone().add(V(-0.6, 0, -1.0)), yaw: 0.35, head: lerp(0.6, -0.15, ease(k)), jaw: 0.15 });
    if (k > 0.1) heldBy(T); else HDo({ pos: HB.clone(), yaw: 0.35 + Math.PI / 2 });
    shoot(frame([...liPts(), ...hdPts()], dirA(1.25, 0.12), 32, 1.2), 32);
    alertChip('GEPACKT!', kk(T, 2, 'packt')); tag('NACKEN', HD.torso.localToWorld(V(0, 0.1, 0.25)), kk(T, 2, 'nacken'), 180, 320); },
  // 3: lockere Haut – umdrehen im eigenen Fell, Biss in die Nase
  (T) => { stage(3, T); const tN = WP(3, 'nase') - 0.35; const turn = clamp((T - WP(3, 'umdrehen')) / 0.9);
    if (T < tN) { LIo({ pos: HB.clone().add(V(-0.6, 0, -1.0)), yaw: 0.35, head: -0.15, jaw: 0.15 }); heldBy(T, { amp: 0.3 }); xrayD(HD, true); HD.bones.rotation.z = Math.PI * ease(turn); FILT = 'saturate(0.55) brightness(0.9) contrast(1.1)';
      shoot(frame([...hdPts()], dirA(1.45, 0.1), 26, 1.25), 26); BOK = 0.5; tag('LOCKERE HAUT', HD.torso.localToWorld(V(0, 0.16, -0.1)), kk(T, 3, 'locker'), -150, -340); tag('KÖRPER DREHT SICH', HD.torso.localToWorld(V(0, 0, 0.1)), clamp((T - WP(3, 'umdrehen')) / 0.4), 150, 330); }
    else { const kb = clamp((T - tN) / 0.35); LIo({ pos: HB.clone().add(V(-0.6, 0, -1.0)), yaw: 0.35, head: -0.15 - 0.4 * kb, jaw: 0.15 + 0.6 * kb, rear: 0.12 * kb }); const n = liNose(); const yaw = 0.35 + Math.PI; HDo({ pos: V(n.x + Math.sin(yaw) * 0.38, 0, n.z + Math.cos(yaw) * 0.38), yaw, air: n.y - 0.32, pitch: -0.35, jaw: 0.5 - 0.5 * kb, walk: T * 14, amp: 0.6 });
      shoot(frame([liHead(), n, ...hdPts()], dirA(0.55, 0.12), 30, 1.4), 30); BOK = 0.5; flash(1 - clamp((T - tN - 0.3) / 0.3)); burst(n, clamp((T - tN - 0.25) / 1.0), 'AUA!'); emo('😭', liHead().add(V(0, 0.45, 0)), clamp((T - tN - 0.5) / 0.3), 80); } },
  // 4: zehnmal schwerer – wirft dich durchs Gras
  (T) => { stage(4, T); const tS = WP(4, 'schleudert'); const k = clamp((T - tS - 0.15) / 1.1); const L0 = HB.clone().add(V(-1.4, 0, -0.4)); const p0 = HB.clone().add(V(-0.4, 0, -0.1)), p1 = HB.clone().add(V(2.8, 0, 1.4));
    const sw = Math.sin(clamp((T - tS + 0.25) / 0.5) * Math.PI); LIo({ pos: L0, yaw: Math.PI / 2, head: 0.35 + 0.3 * sw, headY: -0.5 * sw, jaw: 0.2 });
    if (k <= 0) HDo({ pos: p0, yaw: -Math.PI / 2, head: -0.1, jaw: 0.3 }); else { const p = p0.clone().lerp(p1, easeOut(k)); HDo({ pos: p, yaw: -Math.PI / 2 + k * 2, air: Math.sin(Math.PI * Math.min(1, k * 1.15)) * 1.0 + 0.01, roll: k * Math.PI * 3, walk: T * 10, amp: 0.8 }); }
    shoot(frame([...liPts(), p0, p1, p1.clone().add(V(0, 1.1, 0))], dirA(0.15, 0.12), 34, 1.15));
    alertChip('10× SCHWERER', kk(T, 4, 'zehnmal')); tag('190 KG', liHead(), kk(T, 4, 'schwerer'), -60, 360); if (k <= 0) tag('12 KG', hdHead(), kk(T, 4, 'als'), 80, -380); },
  // 5: Grabkrallen – in Sekunden im Boden
  (T) => { stage(5, T); const tD = WP(5, 'sekunden') - 0.3; const kd = clamp((T - tD) / 1.6); const P = HB.clone();
    HDo({ pos: P, yaw: -0.5, head: 0.2 + 0.3 * kd, dig: kd > 0 ? 1 : 0, air: -0.42 * ease(kd), pitch: 0.4 * clamp(kd * 3) });
    if (kd > 0) { BURROW.visible = kd > 0.35; BURROW.position.copy(P).add(V(Math.sin(-0.5) * 0.15, 0, Math.cos(-0.5) * 0.15)); BURROW.scale.setScalar(0.55 * ease(clamp((kd - 0.35) / 0.4))); dirt(P.clone().add(V(0, 0.05, 0)), T, Math.min(1, kd * 3) * (1 - clamp((kd - 0.9) / 0.1)), V(0, 1, 0), V(Math.sin(2.64), 0, Math.cos(2.64))); }
    if (kd < 0.15) { shoot(frame([clawW(), hdHead(), HD.legs.find(l => l.front).ft.getWorldPosition(V(0, 0, 0))], dirA(-0.1, 0.18), 30, 2.6), 30); BOK = 0.6; tag('4 CM GRABKRALLEN', clawW(), kk(T, 5, 'krallen'), 170, 300); }
    else { shoot(frame([P.clone().add(V(-1.4, 0, -1.4)), P.clone().add(V(1.4, 0.6, 1.4))], dirA(0.5, 0.3), 32, 1.1), 32); alertChip('IN SEKUNDEN WEG', kk(T, 5, 'sekunden')); } },
  // 6: Löwe legt sich vor den Bau und wartet
  (T) => { stage(6, T); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55); const L = BP.clone().add(V(0.2, 0, 2.3));
    const lie = clamp((T - WP(6, 'legt')) / 0.8); LIo({ pos: L, yaw: Math.PI + 0.1, lie: ease(lie), head: 0.25 + 0.1 * Math.sin(T * 0.8), headY: 0.15 * Math.sin(T * 0.5) });
    shoot(frame([...liPts(), BP, BP.clone().add(V(0, 0.3, 0))], dirA(2.0 + 0.1 * sh(6, T), 0.16), 34, 1.2));
    tag('DEIN BAU', BP.clone().add(V(0, 0.1, 0)), kk(T, 6, 'bau'), -120, 330); emo2('⏳', 540, ICON_Y - 30, kk(T, 6, 'wartet'), 10 * Math.sin(T * 3)); },
  // 7: unter der Erde: Larven, Wurzeln, Skorpione (Querschnitt)
  (T) => { stage(7, T); underground(true); const x = 2.5 + 1.6; HDo({ pos: V(x, FLOOR(x), XZ + 0.32), yaw: Math.PI / 2, air: FLOOR(x), head: 0.45, jaw: 0.25 + 0.25 * Math.sin(T * 9), T });
    LIo({ pos: V(2.5 - 2.6, 0, XZ - 0.9), yaw: Math.PI / 2, lie: 1, head: 0.2 });
    const lk = clamp((T - WP(7, 'larven') + 0.3) / 0.3) * (1 - clamp((T - WP(7, 'wurzeln')) / 0.4)); LARV.visible = lk > 0.01; LARV.position.set(x + 0.42, FLOOR(x), XZ + 0.32); LARV.scale.setScalar(Math.max(0.01, lk) * 1.3);
    const sk = clamp((T - WP(7, 'skorpione') + 0.6) / 0.3) * (1 - clamp((T - WP(7, 'skorpione') - 0.4) / 0.3)); SC.visible = sk > 0.01; SC.position.set(x + 0.48, FLOOR(x), XZ + 0.32); SC.rotation.y = -Math.PI / 2; SC.scale.setScalar(Math.max(0.01, sk) * 2.2);
    shootXS([V(x - 0.5, FLOOR(x), XZ), V(x + 0.8, FLOOR(x) + 0.75, XZ), V(-0.6, 0.6, XZ - 0.9)], 0.05, 0.04, 34, 1.15);
    tag('LARVEN', V(x + 0.42, FLOOR(x) + 0.04, XZ + 0.32), kk(T, 7, 'larven'), 120, -340); tag('WURZELN', V(x + 1.4, -0.75, XZ), kk(T, 7, 'wurzeln'), 60, -300); tag('GIFTIGER SKORPION', V(x + 0.48, FLOOR(x) + 0.06, XZ + 0.32), kk(T, 7, 'skorpione'), 0, 330); },
  // 8: Kobra im Bau
  (T) => { stage(8, T); underground(true); const x = 2.5 + 1.2; HDo({ pos: V(x, 0, XZ + 0.32), yaw: Math.PI / 2, head: 0.1, jaw: 0.3, air: FLOOR(x) });
    const tK = WP(8, 'kobra'), tB = WP(8, 'beißt'); const rr = ease(clamp((T - tK + 0.6) / 0.6)); const st = Math.sin(Math.PI * clamp((T - tB + 0.15) / 0.45));
    poseSnake(KO, { pos: V(x + 1.55, FLOOR(x + 1.55), XZ + 0.32), yaw: -Math.PI / 2, L: 1.6, r: 0.055, rise: 0.08 + 0.36 * rr, hood: rr, T, ph: T, amp: 0.3, jaw: 0.15 + 0.7 * st, lunge: 0.55 * st, tongue: Math.sin(T * 5) > 0.4 ? 1 : 0 });
    shootXS([V(x - 0.4, FLOOR(x), XZ), V(x + 2.2, FLOOR(x) + 0.75, XZ)], 0.05, 0.04, 34, 1.2); flash(clamp(st * 1.4 - 0.4) * 0.8);
    alertChip('KOBRA!', kk(T, 8, 'kobra')); tag('GIFTZÄHNE', snMouthW(KO), kk(T, 8, 'beißt'), 120, -320); },
  // 9: fast immun: Gift im Körper, umkippen, aufwachen, Kobra fressen
  (T) => { stage(9, T); underground(true); const x = 2.5 + 1.2; const tK = WP(9, 'kippst'), tW = WP(9, 'wachst'), tF = WP(9, 'frisst'); const down = ease(clamp((T - tK) / 0.4)) * (1 - ease(clamp((T - tW) / 0.5)));
    const xr = T < tK + 0.2; xrayD(HD, xr); if (xr) { FILT = 'saturate(0.6) brightness(0.92) contrast(1.1)'; VENOM.visible = true; const g = ease(clamp((T - S[9].start) / 2.2)); VENOM.position.set(0, 0.03, lerp(0.3, 0, g)); VENOM.scale.set(0.05 + 0.08 * g, 0.04 + 0.06 * g, 0.06 + 0.25 * g); VENOM.material.opacity = 0.6 - 0.25 * clamp((T - S[9].start - 2) / 1.2); }
    HDo({ pos: V(x, 0, XZ + 0.32), yaw: Math.PI / 2, air: FLOOR(x), roll: down * 1.45, head: 0.1 + (T > tF ? 0.35 : 0), jaw: T > tF ? 0.3 + 0.3 * Math.sin(T * 10) : 0.1 });
    const eat = clamp((T - tF) / 0.9); poseSnake(KO, { pos: V(x + 0.5 + 0.9 * (1 - eat) * 0 + 0.45, FLOOR(x) + 0.01, XZ + 0.32), yaw: -Math.PI / 2, L: Math.max(0.05, 1.7 * (1 - eat)), r: 0.04, rise: 0.06 + 0.25 * (1 - clamp((T - tK) / 0.6)), hood: 1 - clamp((T - tK) / 0.6), T, ph: T * 0.5, amp: 0.2, jaw: 0.1, vis: eat < 0.97 });
    shootXS([V(x - 0.4, FLOOR(x), XZ), V(x + 1.6, FLOOR(x) + 0.75, XZ)], 0.05, 0.04, 34, 1.25);
    tag('FAST IMMUN', HD.torso.localToWorld(V(0, 0.1, 0.1)), kk(T, 9, 'immun'), -100, -340); emo('💫', HD.root.position.clone().add(V(0.25, 0.35, 0)), down > 0.5 ? 1 : 0, 90); if (T > tW) emo2('❗', 540, ICON_Y - 30, clamp((T - tW) / 0.3) * (1 - clamp((T - tW - 1) / 0.3))); },
  // 10: nachts schleicht der Löwe an
  (T) => { stage(10, T, 'night'); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55);
    walkD(LIo, BP.clone().add(V(-4.5, 0, 2.4)), BP.clone().add(V(-1.6, 0, 0.8)), sh(10, T, 4.6), 2.2, { head: 0.45, amp: 0.5 });
    shoot(frame([...liPts(), BP, BP.clone().add(V(0, 0.3, 0))], dirA(1.3 - 0.15 * sh(10, T), 0.08), 30, 1.05));
    alertChip('NACHTS', kk(T, 10, 'nachts')); tag('SCHLEICHT', liHead(), kk(T, 10, 'schleicht'), 80, -320); },
  // 11: Gestank – der König flieht würgend
  (T) => { stage(11, T, 'night'); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55); const out = ease(clamp((T - S[11].start) / 0.8)); const yawD = yawTo(BP, BP.clone().add(V(1.6, 0, -0.8))) + Math.PI;
    HDo({ pos: BP.clone().add(V(0.15, 0, 0)), yaw: yawD, air: -0.35 * (1 - out) - 0.0001 * out, head: -0.1 }); if (out >= 1) groundDino(HD);
    const tS = WP(11, 'gestank') - 0.2, tR = WP(11, 'davonläuft') - 0.5; const sk = clamp((T - tS) / 0.5); stink(hdTail(), BP.clone().add(V(-1.6, 0, 0.8)).sub(BP), T, sk * (1 - clamp((T - tR - 1.5) / 1)), 3.5);
    const run = clamp((T - tR) / 2.2); const L0 = BP.clone().add(V(-1.6, 0, 0.8)); if (run <= 0) LIo({ pos: L0, yaw: yawTo(L0, BP), head: 0.3 + 0.2 * Math.sin(T * 9) * clamp((T - WP(11, 'würgend') + 0.4) / 0.3), jaw: 0.6 * clamp((T - WP(11, 'würgend') + 0.4) / 0.3), headY: 0.2 * Math.sin(T * 6) });
    else { const far = L0.clone().add(V(-6, 0, 4)); walkD(LIo, L0, far, ease(run), 2.4, { head: 0.1, yaw: yawTo(L0, far) }); }
    shoot(frame([...hdPts(), L0, L0.clone().add(V(0, 1.3, 0)), BP], dirA(0.95, 0.12), 34, 1.2)); FILT = 'brightness(1.15)';
    tag('DUFTDRÜSE', hdTail(), kk(T, 11, 'gestank'), 140, -320); emo('🤢', liHead().add(V(0, 0.5, 0)), kk(T, 11, 'würgend'), 90); alertChip('KÖNIG FLIEHT', kk(T, 11, 'davonläuft')); },
  // 12: furchtlos – Heldenpose am Tag
  (T) => { stage(12, T); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55); const P = BP.clone().add(V(0.5, 0, 0.6));
    HDo({ pos: P, yaw: 0.6 + 0.1 * Math.sin(T * 0.6), head: -0.15, headY: 0.15 * Math.sin(T * 0.9), rear: 0.08 });
    const far = BP.clone().add(V(-9, 0, 9)); walkD(LIo, BP.clone().add(V(-6, 0, 6)), far, clamp((T - S[12].start) / 6), 2.4, { head: 0.1 });
    shoot(frame([...hdPts(), hdHead().add(V(0, 0.1, 0))], dirA(0.75 - 0.12 * sh(12, T), 0.04), 30, 1.6), 30); BOK = 0.7;
    tag('DICKE HAUT', HD.torso.localToWorld(V(0, 0.12, -0.1)), clamp((T - WP(12, 'angst')) / 0.4), -200, 330); tag('GRABKRALLEN', clawW(), clamp((T - WP(12, 'giltst')) / 0.4), 170, 280); tag('GIFT-IMMUN', hdHead(), clamp((T - WP(12, 'heute')) / 0.4), 260, -120);
    title('FURCHTLOS', 380, kk(T, 12, 'furchtlosesten'), 100); },
  // 13: Glückwunsch – Abendlicht
  (T) => { stage(13, T, 'sunset'); BURROW.visible = true; BURROW.position.copy(BP); BURROW.scale.setScalar(0.55); const k = clamp((T - S[13].start) / 4); walkD(HDo, BP.clone().add(V(0.3, 0, 0.4)), BP.clone().add(V(1.2, 0, 1.5)), k, 0.32, { head: -0.05 });
    shoot(frame([...hdPts(), hdHead().add(V(0, 0.12, 0))], dirA(0.75, 0.05), 32, 1.5), 32); BOK = 0.7;
    alertChip('KÖNIG DER SAVANNE', clamp((T - S[13].start - 0.1) / 0.3)); title('HONIGDACHS', 380, kk(T, 13, 'honigdachs'), 96); cta.style.display = T > WP(13, 'gebaut') + 0.4 ? 'block' : 'none'; },
];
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
window.__ = { V, scene, camera, HD, LI, KO, hdPts, liPts, proj: (p) => proj(p) };
