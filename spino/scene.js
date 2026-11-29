// "Wenn … du ein Spinosaurus bist" – komplett prozedurale 3D-Szene (Three.js)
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
const SPINO = makeDino({ col: 0x5a4a3a, col2: 0xc8b898, col3: 0x3a2e24, stripe: 2.2, cone: true, ros: true, nosT: 0.62,
  keys: [[-8.4, -0.75, 0.03, 0.05], [-7, -0.6, 0.09, 0.15], [-5.5, -0.4, 0.15, 0.26], [-4, -0.2, 0.22, 0.38], [-2.5, -0.02, 0.32, 0.5], [-1, 0.06, 0.45, 0.62], [0.3, 0.05, 0.55, 0.74], [1.5, 0.0, 0.58, 0.76], [2.6, 0.08, 0.46, 0.58], [3.4, 0.45, 0.3, 0.36], [4.1, 0.9, 0.24, 0.28], [4.6, 1.1, 0.22, 0.25]],
  head: { L: 1.85, W: 0.24, H: 0.34, sn: 1, jw: 0.55, pitch: 0.2, teeth: 16 }, leg: { l1: 1.0, l2: 0.95, l3: 0.5, foot: 0.13, r: 0.24 }, hipW: 0.42,
  arm: { x: 0.36, y: -0.35, z: 2.3, r: 0.09, l1: 0.55, l2: 0.45, thumb: 2.2 }, sail: { z: [-2.4, 3.2], h: 1.8 } });
const CARCH = makeDino({ col: 0x6a5a48, col2: 0xd0c0a0, col3: 0x8a3a2a, stripe: 1.4, crest: true,
  keys: [[-7.6, -0.4, 0.03, 0.05], [-6.4, -0.2, 0.1, 0.16], [-5, 0.05, 0.18, 0.3], [-3.5, 0.25, 0.28, 0.45], [-2, 0.4, 0.42, 0.62], [-0.6, 0.48, 0.6, 0.85], [0.6, 0.45, 0.72, 0.98], [1.7, 0.35, 0.72, 0.95], [2.6, 0.55, 0.55, 0.7], [3.2, 1.0, 0.42, 0.52], [3.6, 1.35, 0.38, 0.46]],
  head: { L: 1.75, W: 0.42, H: 0.78, sn: 0.1, jw: 0.5, pitch: 0.25, teeth: 13 }, leg: { l1: 1.55, l2: 1.4, l3: 0.85, foot: 0.17, r: 0.34 }, hipW: 0.62, arm: { x: 0.5, y: -0.45, z: 2.2, r: 0.1, l1: 0.4, l2: 0.35 } });
const ANC = makeDino({ col: 0x8a6a3a, col2: 0xd8c8a0, col3: 0x5a3a22, stripe: 9, s: 1,
  keys: [[-0.62, -0.02, 0.006, 0.008], [-0.48, 0.0, 0.014, 0.02], [-0.33, 0.01, 0.024, 0.034], [-0.18, 0.02, 0.036, 0.05], [-0.04, 0.02, 0.05, 0.065], [0.08, 0.02, 0.055, 0.07], [0.18, 0.03, 0.045, 0.055], [0.25, 0.07, 0.025, 0.03], [0.3, 0.11, 0.022, 0.026]],
  head: { L: 0.1, W: 0.028, H: 0.04, sn: 0.4, jw: 0.5, pitch: 0.2, teeth: 7 }, leg: { l1: 0.1, l2: 0.11, l3: 0.07, foot: 0.015, r: 0.022 }, hipW: 0.045, bump: 0.3,
  quad: { z: 0.15, y: -0.02, w: 0.045, leg: { l1: 0.07, l2: 0.06, l3: 0.01, foot: 0.012, r: 0.016 } }, arm: null });
const BARY = makeDino({ col: 0x5e6a3e, col2: 0xd0c8a0, col3: 0x3a4422, stripe: 3, cone: true, ros: true, nosT: 0.85,
  keys: [[-5, -0.3, 0.02, 0.04], [-4, -0.2, 0.07, 0.12], [-3, -0.08, 0.12, 0.2], [-2, 0.05, 0.18, 0.3], [-1, 0.12, 0.28, 0.4], [0, 0.12, 0.36, 0.48], [0.9, 0.1, 0.38, 0.5], [1.7, 0.15, 0.3, 0.4], [2.3, 0.45, 0.2, 0.24], [2.8, 0.8, 0.16, 0.19], [3.1, 0.95, 0.15, 0.18]],
  head: { L: 1.1, W: 0.15, H: 0.22, sn: 1, jw: 0.55, pitch: 0.25, teeth: 15 }, leg: { l1: 0.85, l2: 0.8, l3: 0.45, foot: 0.1, r: 0.17 }, hipW: 0.3, arm: { x: 0.26, y: -0.25, z: 1.5, r: 0.07, l1: 0.45, l2: 0.38, thumb: 2.6 } });
G.mid = makeDino({ col: 0x7a5a3a, col2: 0xd8c8a0, col3: 0x4a3222, stripe: 4,
  keys: [[-2.4, -0.15, 0.01, 0.02], [-1.9, -0.1, 0.035, 0.06], [-1.4, -0.04, 0.06, 0.1], [-0.9, 0.02, 0.09, 0.15], [-0.4, 0.05, 0.14, 0.2], [0.1, 0.05, 0.17, 0.24], [0.6, 0.06, 0.16, 0.22], [1.0, 0.15, 0.1, 0.12], [1.3, 0.35, 0.08, 0.09], [1.45, 0.45, 0.075, 0.085]],
  head: { L: 0.42, W: 0.08, H: 0.15, sn: 0.3, jw: 0.5, pitch: 0.2, teeth: 10 }, leg: { l1: 0.45, l2: 0.45, l3: 0.27, foot: 0.05, r: 0.08 }, hipW: 0.15, arm: { x: 0.12, y: -0.12, z: 0.75, r: 0.035, l1: 0.18, l2: 0.15 } });
G.mid2 = makeDino(Object.assign({}, G.mid.d, { col: 0x5a4a3e, col3: 0x8a3a22 }));
function makeCroc(col) { return makeDino({ col, col2: 0xb8a880, col3: 0x2e2a1e, stripe: 5, bump: 3,
  keys: [[-3.2, -0.05, 0.02, 0.03], [-2.6, -0.02, 0.07, 0.07], [-1.9, 0.0, 0.13, 0.12], [-1.1, 0.03, 0.22, 0.18], [-0.3, 0.05, 0.32, 0.26], [0.5, 0.06, 0.34, 0.27], [1.3, 0.06, 0.3, 0.24], [1.8, 0.07, 0.2, 0.17], [2.1, 0.08, 0.17, 0.14]],
  head: { L: 0.85, W: 0.17, H: 0.2, sn: 0.8, jw: 0.5, pitch: 0.05, teeth: 12 }, leg: { l1: 0.32, l2: 0.3, l3: 0.01, foot: 0.06, r: 0.11 }, hipW: 0.3, quad: { z: 1.45, y: -0.02, w: 0.28, leg: { l1: 0.3, l2: 0.28, l3: 0.01, foot: 0.05, r: 0.09 } }, arm: null }); }
G.croc = makeCroc(0x5a4e34); G.croc2 = makeCroc(0x4a4430); G.prey = makeDino({ col: 0x7a7a5a, col2: 0xc8c0a0, col3: 0x5a5a3a, stripe: 3,
  keys: [[-3, 0.0, 0.03, 0.04], [-2.2, 0.1, 0.12, 0.15], [-1.2, 0.2, 0.3, 0.35], [0, 0.3, 0.6, 0.6], [1.2, 0.3, 0.62, 0.6], [2, 0.4, 0.4, 0.4], [2.6, 0.8, 0.18, 0.2], [3.2, 1.2, 0.14, 0.15]],
  head: { L: 0.5, W: 0.12, H: 0.18, sn: 0.2, jw: 0.4, pitch: 0.4, teeth: 0 }, leg: { l1: 0.8, l2: 0.6, l3: 0.01, foot: 0.1, r: 0.2 }, hipW: 0.45, quad: { z: 1.6, y: 0, w: 0.4, leg: { l1: 0.7, l2: 0.55, l3: 0.01, foot: 0.1, r: 0.17 } }, arm: null });
// Fische
const fishG = (() => { const g = new THREE.SphereGeometry(1, 16, 10); g.scale(0.12, 0.2, 0.6); return g; })();
function makeFish(col) { const f = new THREE.Group(); scene.add(f); const b = new THREE.Mesh(fishG, M(col, { roughness: 0.3, metalness: 0.35 })); b.castShadow = true; f.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.35, 3), M(col, { roughness: 0.4 })); t.scale.z = 0.15; t.rotation.x = Math.PI / 2; t.position.z = -0.7; f.add(t); f.userData.t = t;
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dpupM); e.position.set(0.09, 0.05, 0.4); f.add(e); const e2 = e.clone(); e2.position.x = -0.09; f.add(e2); return f; }
G.fish = [0x8a9aa0, 0x9a8a6a, 0x7a8a8a, 0xa0a090, 0x6a7a80].map(makeFish);
function poseFish(f, pos, yaw, T, vis = true, s = 1) { f.visible = vis; if (!vis) return; f.position.copy(pos); f.rotation.set(0, yaw, 0); f.scale.setScalar(s); f.userData.t.rotation.y = Math.sin(T * 12) * 0.4; }
function hideAll() { [SPINO, CARCH, ANC, BARY, G.mid, G.mid2, G.croc, G.croc2, G.prey].forEach(o => poseDino(o, { vis: false })); G.fish.forEach(f => f.visible = false); rex.root.visible = false; }
function era(e) { G.tri.visible = e === 'tri' || e === 'volc'; G.volc.visible = e === 'volc'; G.eu.visible = e === 'eu'; G.af.visible = e === 'af'; G.water.visible = G.bank.visible = e === 'eu' || e === 'af'; G.ash.visible = e === 'volc';
  ground.material.map = e === 'eu' ? G.gEu : e === 'af' ? G.gAf : G.gTri; }
function mood(m) { const P = { tri: [0x8ab0d0, 0xf0d0a0, 0xffe0b0, 3.0, 1.4, 0xe8c8a0], volc: [0x3a1a12, 0xd8602a, 0xff8a4a, 2.2, 0.9, 0x8a4028], eu: [0x7aaad8, 0xe8ecd8, 0xfff0d0, 3.0, 1.5, 0xc8d8c8], af: [0x8ab4d8, 0xf2dcb0, 0xfff0c8, 3.2, 1.5, 0xead8b8], sunset: [0x5a6aa8, 0xf0a070, 0xffb070, 2.6, 1.2, 0xe0b090] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); }
const depth = z => clamp(-z * 0.22, 0, 1.6); // Wassertiefe am Ort z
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
  { const u = T - Math.max(S[i].start, CUT); renderer.domElement.style.filter = T > 0.3 && u < 0.12 ? `blur(${((1 - u / 0.12) * 7).toFixed(1)}px)` : 'none'; }
  { const fd = camera.position.distanceTo(LOOK); bokeh.enabled = fd < 11 && scene.background === null; bokeh.uniforms.focus.value = fd; bokeh.uniforms.aperture.value = 0.00022 * clamp((11 - fd) / 5); }
  hideNearGrass(); composer.render(); labEl.innerHTML = ui.join(''); svgEl.innerHTML = svg.join(''); caption(T); return i;
};
await document.fonts.load('900 50px M'); await document.fonts.load('50px "Noto Color Emoji"');
window.renderAt(0.5); window.READY = true;
window.STATS = () => { let tris = 0, verts = 0, meshes = 0; const seen = new Set(); rex.root.traverse(o => { if (o.isMesh && !(o.material && o.material.side === THREE.BackSide)) { meshes++; const g = o.geometry; const n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; tris += n * (o.isInstancedMesh ? o.count : 1); if (!seen.has(g)) { seen.add(g); verts += g.attributes.position.count * (o.isInstancedMesh ? o.count : 1); } } }); return { meshes, tris: Math.round(tris), verts }; };
window.__ = { camera, LOOK, SPINO, CARCH, ANC, BARY, G, V, rex, scene, poseDino };
