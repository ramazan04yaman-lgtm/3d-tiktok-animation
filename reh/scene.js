// "Wenn … du einen rehsicheren Garten baust" – komplett prozedurale 3D-Szene (Three.js)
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
// ---------- Rehgarten: Garten am Waldrand, Zaun, Beete, Obstbäume, Wiese, Rehe ----------
world.children.forEach(c => { if (c !== GRASS) c.visible = false; });
const G = {}; const garden = new THREE.Group(); scene.add(garden);
const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8 }, o));
Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 160 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
function sunAt2(p, ext = 6) { sun.position.copy(p).add(V(-30, 30, 22)); sun.target.position.copy(p); const c = sun.shadow.camera; if (c.right !== ext) { c.left = c.bottom = -ext; c.right = c.top = ext; c.updateProjectionMatrix(); } }
function mood(m) { const P = { day: [0x7fb0de, 0xeef0dc, 0xfff0d0, 3.2, 1.5, 0xd8e0d0], dawn: [0x8aa6cc, 0xf6d8b8, 0xffd4a0, 2.6, 1.35, 0xe8d4c0], dusk: [0x5a64a0, 0xf2a46a, 0xffa868, 2.6, 1.15, 0xd8a888] }[m];
  skyU.top.value.set(P[0]); skyU.hor.value.set(P[1]); sun.color.set(P[2]); sun.intensity = P[3]; hemi.intensity = P[4]; scene.fog.color.set(P[5]); }
{ const c = new THREE.Color(), r = rng(8); for (let i = 0; i < GRASS_BASE.length; i++) { c.setHSL(0.24 + r() * 0.05, 0.45, 0.24 + r() * 0.14); GRASS.setColorAt(i, c); } GRASS.instanceColor.needsUpdate = true; }
const box = (w, h, d, m, x, y, z, parent = garden) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };
const cyl = (r0, r1, h, m, x, y, z, seg = 12, parent = garden) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; parent.add(c); return c; };
const woodTex = (base) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 240; i++) { g.strokeStyle = `rgba(60,35,15,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 2; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - .5) * 20, h / 3, x + (r() - .5) * 20, h * 2 / 3, x + (r() - .5) * 10, h); g.stroke(); } });
const woodM = M(0xffffff, { map: woodTex('#b98c58'), roughness: 0.85 }), woodDM = M(0xffffff, { map: woodTex('#7a5232'), roughness: 0.85 });
const gridTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#b8bcc0'; g.lineWidth = 3; for (let i = 2; i < 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
const meshMat = (rx, ry) => { const t = gridTex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.55, roughness: 0.4 }); };
const trunkM = M(0x5b4632, { roughness: 0.95, bumpMap: scaleTex, bumpScale: 1.5 }); const leafMs = [M(0x3d6b2a), M(0x4f7d32), M(0x2f5a24), M(0x5a8436)].map(m => (m.flatShading = true, m));
// ---------- Haus, Wald, Schuppen ----------
const FX = 6, FZ0 = -5, FZ1 = 6, GATE = 0.75; // Zaun-Rechteck, Tor im Norden
{ const r = rng(9);
  const sidingTex = canvasTex(64, 256, (g, w, hh) => { g.fillStyle = '#ece6da'; g.fillRect(0, 0, w, hh); for (let y = 0; y < hh; y += 16) { g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(0, y + 13, w, 3); } }); sidingTex.wrapS = sidingTex.wrapT = THREE.RepeatWrapping; sidingTex.repeat.set(10, 3);
  const hs = new THREE.Group(); hs.position.set(-0.5, 0, 11.5); hs.rotation.y = Math.PI; garden.add(hs); G.house = hs; box(11, 5.6, 6, M(0xffffff, { map: sidingTex }), 0, 2.8, 0, hs);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 4.5, 2.6, 4, 1), M(0x7a3b2e, { roughness: 0.7 })); rf.rotation.y = Math.PI / 4; rf.scale.set(1.75, 1, 1); rf.position.y = 6.9; rf.castShadow = true; hs.add(rf);
  for (const x of [-3.4, 0, 3.4]) for (const y of [1.6, 4.0]) { box(1.4, 1.25, 0.12, M(0xf7f5f0), x, y, 3.02, hs); box(1.15, 1.02, 0.05, M(0x5d7891, { roughness: 0.15, metalness: 0.3 }), x, y, 3.08, hs); }
  box(1.1, 2.1, 0.1, woodDM, 1.7, 1.05, 3.04, hs); box(4, 0.15, 2.2, M(0x9a9286), 0, 0.075, 4.1, hs);
  // Schuppen
  const sh = new THREE.Group(); sh.position.set(4.4, 0, 3.6); sh.rotation.y = -0.2; garden.add(sh); box(1.8, 1.9, 1.4, woodM, 0, 0.95, 0, sh); const sr = box(2.1, 0.08, 1.7, M(0x4c4a44), 0, 2.0, 0, sh); sr.rotation.z = 0.12; box(0.7, 1.5, 0.05, woodDM, 0.3, 0.75, 0.72, sh);
  // Laubbäume (Wald im Norden + vereinzelt)
  const tree = (x, z, s, parent = garden) => { const t = new THREE.Group(); t.position.set(x, 0, z); parent.add(t); cyl(0.14 * s, 0.24 * s, 3.6 * s, trunkM, 0, 1.8 * s, 0, 8, t);
    for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.0 + r() * 0.7) * s, 1), leafMs[k % 4]); b.position.set((r() - .5) * 2.6 * s, (3.6 + r() * 2.0) * s, (r() - .5) * 2.6 * s); b.castShadow = true; t.add(b); } return t; };
  const spruce = (x, z, s) => { const t = new THREE.Group(); t.position.set(x, 0, z); garden.add(t); cyl(0.1 * s, 0.2 * s, 2 * s, trunkM, 0, 1 * s, 0, 7, t); for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.5 - k * 0.3) * s, 2.2 * s, 9), M(0x2a4a26, { flatShading: true })); c.position.y = (2.2 + k * 1.3) * s; c.castShadow = true; t.add(c); } };
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 60, z = -9 - r() * 22, sp = r() < 0.3, sc = 1 + r() * 0.5; if (Math.abs(x) < 5 && z > -12.5) continue; if (sp) spruce(x, z, sc + 0.1); else tree(x, z, sc); }
  for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = 20 + r() * 12; const x = Math.cos(a) * d, z = Math.sin(a) * d + 4; if (z < -8) continue; tree(x, z, 0.9 + r() * 0.5); }
  // Büsche am Waldrand
  const bm = [M(0x34552a, { flatShading: true }), M(0x47682e, { flatShading: true })];
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + r() * 0.5, 1), bm[i % 2]); b.position.set((r() - 0.5) * 34, 0.3, -7.6 - r() * 1.6); b.scale.y = 0.75; if (Math.abs(b.position.x) < 4.5) b.position.z -= 2.6; b.castShadow = true; garden.add(b); }
  G.tree = tree; }
// ---------- Rosenbeet ----------
const ROSE = V(-3.0, 0, 0.6); G.buds = [];
{ const bed = new THREE.Group(); bed.position.copy(ROSE); garden.add(bed); G.roseBed = bed; box(2.6, 0.18, 1.0, woodDM, 0, 0.09, 0, bed); box(2.5, 0.03, 0.9, M(0x3b2a1e, { roughness: 1 }), 0, 0.17, 0, bed);
  const r = rng(31); const rl = M(0x2e5226, { flatShading: true }), rl2 = M(0x3c6a2c, { flatShading: true }); const budM = [M(0xc8243c, { roughness: 0.5 }), M(0xe0507a, { roughness: 0.5 })], sepM = M(0x3a6a2a);
  for (let k = 0; k < 5; k++) { const bx = (k - 2) * 0.5, bz = (k % 2 - 0.5) * 0.25; for (let j = 0; j < 6; j++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 + r() * 0.06, 1), j % 2 ? rl : rl2); l.position.set(bx + (r() - .5) * 0.26, 0.3 + r() * 0.35, bz + (r() - .5) * 0.26); l.castShadow = true; bed.add(l); }
    for (let j = 0; j < 5; j++) { const g = new THREE.Group(); const a = r() * 6.28; g.position.set(bx + Math.cos(a) * 0.17, 0.55 + r() * 0.25, bz + Math.sin(a) * 0.17); bed.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), budM[j % 2]); b.scale.set(1, 1.45, 1); b.position.y = 0.03; g.add(b); const s = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.04, 6), sepM); s.rotation.x = Math.PI; g.add(s); G.buds.push(g); } } }
const budsSet = k => G.buds.forEach((b, i) => b.visible = i / G.buds.length >= k);
// ---------- Zaun (Wildschutzzaun) ----------
G.fence = new THREE.Group(); garden.add(G.fence); G.fenceParts = [];
{ const sides = [[-FX, FZ1, -FX, FZ0], [-FX, FZ0, -GATE, FZ0], [GATE, FZ0, FX, FZ0], [FX, FZ0, FX, FZ1], [FX, FZ1, -FX, FZ1]]; const postM = M(0x6a5236, { roughness: 0.9 });
  for (const [x0, z0, x1, z1] of sides) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)); for (let i = 0; i < n; i++) { const a = V(lerp(x0, x1, i / n), 0, lerp(z0, z1, i / n)), b = V(lerp(x0, x1, (i + 1) / n), 0, lerp(z0, z1, (i + 1) / n));
      const g = new THREE.Group(); G.fence.add(g); const len = a.distanceTo(b); const pm = new THREE.Mesh(new THREE.PlaneGeometry(len, 1), meshMat(len * 4, 4)); pm.position.set((a.x + b.x) / 2, 0.5, (a.z + b.z) / 2); pm.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2; pm.castShadow = true; g.add(pm);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1, 8), postM); post.position.set(a.x, 0.5, a.z); post.castShadow = true; g.add(post); g.userData.a = a; G.fenceParts.push(g); }
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1, 8), postM); p2.position.set(x1, 0.5, z1); p2.castShadow = true; G.fenceParts[G.fenceParts.length - 1].add(p2); }
  // Tor
  const gt = new THREE.Group(); G.fence.add(gt); G.gate = gt; const gm = new THREE.Mesh(new THREE.PlaneGeometry(GATE * 2, 1), meshMat(GATE * 8, 4)); gm.position.set(0, 0.5, FZ0); gt.add(gm);
  for (const [w, h, x, y] of [[GATE * 2, 0.05, 0, 0.03], [GATE * 2, 0.05, 0, 0.98], [0.05, 1, -GATE, 0.5], [0.05, 1, GATE, 0.5]]) box(w, h, 0.05, woodDM, x, y, FZ0, gt); G.fenceParts.push(gt); }
function fenceSet(h, build = 1) { G.fence.visible = h > 0 && build > 0; const n = G.fenceParts.length; G.fenceParts.forEach((g, i) => { const k = clamp(build * n * 1.0 - i * 0.9); g.visible = k > 0; g.scale.y = Math.max(1e-3, h * back(k)); }); }
// ---------- Blumen am Tor (Tulpen / Narzissen) ----------
G.tulips = new THREE.Group(); G.narc = new THREE.Group(); garden.add(G.tulips, G.narc);
{ const r = rng(51); const stemM = M(0x3f7a2e), leafM = M(0x4a8a36, { side: THREE.DoubleSide }); const tulM = [M(0xd8202e, { roughness: 0.45 }), M(0xf0c020, { roughness: 0.45 }), M(0xe8508a, { roughness: 0.45 })];
  const petW = M(0xf8f2d8, { roughness: 0.6, side: THREE.DoubleSide }), petY = M(0xf8d838, { roughness: 0.6, side: THREE.DoubleSide }), trumpM = M(0xf2a818, { roughness: 0.5, side: THREE.DoubleSide });
  const soilM = M(0x3b2a1e, { roughness: 1 }); for (const sx of [-1, 1]) { const s = box(1.6, 0.05, 0.7, soilM, sx * 1.75, 0.025, FZ0 - 0.55); s.receiveShadow = true; }
  const cupG = new THREE.LatheGeometry([V(0.0, 0, 0), V(0.03, 0.005, 0), V(0.042, 0.03, 0), V(0.04, 0.06, 0), V(0.028, 0.085, 0)].map(v => new THREE.Vector2(v.x, v.y)), 12);
  for (let i = 0; i < 26; i++) { const sx = i % 2 ? 1 : -1; const x = sx * (1.05 + r() * 1.4), z = FZ0 - 0.3 - r() * 0.5; const h = 0.28 + r() * 0.12;
    const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.set((r() - 0.5) * 0.15, r() * 6, (r() - 0.5) * 0.15); G.tulips.add(t); const st = cyl(0.007, 0.009, h, stemM, 0, h / 2, 0, 5, t); st.castShadow = false;
    const cup = new THREE.Mesh(cupG, tulM[i % 3]); cup.position.y = h - 0.01; cup.castShadow = true; t.add(cup); t.userData.cup = cup;
    for (let k = 0; k < 2; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.22), leafM); l.position.set(0, 0.1, 0); l.rotation.set(0.3 * (k ? 1 : -1), k * 1.6, 0); l.translateY(0.02); t.add(l); }
    const n = new THREE.Group(); n.position.set(x, 0, z); n.rotation.copy(t.rotation); G.narc.add(n); cyl(0.007, 0.009, h, stemM, 0, h / 2, 0, 5, n); const hd = new THREE.Group(); hd.position.y = h; hd.rotation.x = 1.0; n.add(hd);
    for (let k = 0; k < 6; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), i % 3 ? petY : petW); p.scale.set(0.6, 0.12, 1); const a = k / 6 * Math.PI * 2; p.position.set(Math.sin(a) * 0.028, 0, Math.cos(a) * 0.028); p.rotation.y = a; hd.add(p); }
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.035, 10, 1, true), trumpM); tr.position.y = 0.017; hd.add(tr);
    for (let k = 0; k < 2; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.24), leafM); l.position.y = 0.11; l.rotation.set(0.25 * (k ? 1 : -1), k * 1.6, 0); n.add(l); } } }
function flowersSet(tul, narc, eaten = 0) { G.tulips.visible = tul > 0; G.narc.visible = narc > 0; G.tulips.children.forEach((t, i) => { t.scale.setScalar(Math.max(1e-3, tul)); t.userData.cup.visible = i / G.tulips.children.length >= eaten; }); G.narc.children.forEach((n, i) => n.scale.setScalar(Math.max(1e-3, clamp(narc * 1.6 - (i % 5) * 0.12)))); }
// ---------- Junge Obstbäume (Westseite, vor dem Zaun) ----------
G.fruit = []; const FRUIT = [V(-7.3, 0, -2.6), V(-7.3, 0, 0.2), V(-7.3, 0, 3.0)];
{ const r = rng(61); const barkM = M(0x5a4636, { roughness: 0.9, bumpMap: scaleTex, bumpScale: 1 }), woodW = M(0xd8c49a, { roughness: 0.7 }), sleeveM = M(0x3f8a3a, { roughness: 0.5, transparent: true, opacity: 0.92, side: THREE.DoubleSide, map: (() => { const t = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#9ad08a'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 6); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 10); return t; })() });
  for (const P of FRUIT) { const t = new THREE.Group(); t.position.copy(P); garden.add(t); const tr = cyl(0.035, 0.045, 1.5, barkM, 0, 0.75, 0, 10, t);
    const peel = cyl(0.037, 0.041, 0.45, woodW, 0, 0.62, 0, 10, t); peel.scale.set(1, 1, 1);
    const strips = new THREE.Group(); t.add(strips); for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.12), M(0x5a4636, { side: THREE.DoubleSide })); const a = r() * 6.28; s.position.set(Math.cos(a) * 0.045, 0.45 + r() * 0.4, Math.sin(a) * 0.045); s.rotation.set(0.4 * (r() - 0.5), a, 0.5 * (r() - 0.5)); strips.add(s); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + r(); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.6, 5), barkM); br.position.set(Math.cos(a) * 0.15, 1.55 + r() * 0.2, Math.sin(a) * 0.15); br.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); t.add(br); }
    for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + r() * 0.1, 1), leafMs[k % 4]); b.position.set((r() - .5) * 0.6, 1.7 + r() * 0.4, (r() - .5) * 0.6); b.castShadow = true; t.add(b); }
    for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), M(0xf6e8ee)); b.position.set((r() - .5) * 0.7, 1.65 + r() * 0.5, (r() - .5) * 0.7); t.add(b); }
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 16, 1, true), sleeveM); sl.position.y = 0.5; t.add(sl); const pole = cyl(0.012, 0.012, 1.3, woodM, 0.09, 0.65, 0, 6, t);
    G.fruit.push({ t, peel, strips, sl, pole }); } }
function fruitSet(peel, sleeve) { G.fruit.forEach((f, i) => { const k = i === 0 ? peel : 0; f.peel.visible = k > 0; f.peel.scale.y = Math.max(1e-3, k); f.peel.position.y = 0.4 + 0.225 * k; f.strips.visible = k > 0.3; const s = clamp(sleeve * 3 - i * 0.5); f.sl.visible = s > 0; f.sl.scale.y = Math.max(1e-3, s); f.sl.position.y = 0.5 * s + 0.02; f.pole.visible = s > 0.5; }); }
// ---------- Wiese (Ostseite, hohes Gras) ----------
const FAWN = V(10.2, 0, 0.6), MEAD = { x0: 7.4, x1: 15, z0: -4.5, z1: 5.5 };
{ const r = rng(71); const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.012, 0, 0, 0.012, 0, 0, -0.008, 0.25, 0.03, 0.008, 0.25, 0.03, 0.0, 0.5, 0.1], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 16000; const im = new THREE.InstancedMesh(blade, M(0xffffff, { side: THREE.DoubleSide, roughness: 0.85 }), N); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  G.meadBase = []; for (let i = 0; i < N; i++) { const x = lerp(MEAD.x0, MEAD.x1, r()), z = lerp(MEAD.z0, MEAD.z1, r()); q.setFromEuler(new THREE.Euler((r() - .5) * 0.5, r() * 6.3, (r() - .5) * 0.5)); const s = 0.9 + r() * 0.8;
    m4.compose(V(x, 0, z), q, V(s, 0.55 + r() * 0.45, s)); const nest = Math.hypot(x - FAWN.x, z - FAWN.z) < 0.55; const mm = nest ? Z : m4.clone(); im.setMatrixAt(i, mm); G.meadBase.push(mm); col.setHSL(0.2 + r() * 0.06, 0.45, 0.3 + r() * 0.16); im.setColorAt(i, col); }
  im.receiveShadow = true; im.castShadow = false; garden.add(im); G.mead = im;
  const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 6, 5), M(0xffffff, { roughness: 0.6 }), 700); for (let i = 0; i < 700; i++) { const x = lerp(MEAD.x0, MEAD.x1, r()), z = lerp(MEAD.z0, MEAD.z1, r()); if (Math.hypot(x - FAWN.x, z - FAWN.z) < 0.45) { fl.setMatrixAt(i, Z); continue; } m4.makeTranslation(x, 0.3 + r() * 0.18, z); fl.setMatrixAt(i, m4); col.set([0xffffff, 0xf8e048, 0xc89ae0, 0xffffff][(r() * 4) | 0]); fl.setColorAt(i, col); } garden.add(fl); G.meadFl = fl; G.flBase = []; for (let i = 0; i < 700; i++) { const m = new THREE.Matrix4(); fl.getMatrixAt(i, m); G.flBase.push(m); } }
// ---------- Aufsitzmäher ----------
G.mower = new THREE.Group(); scene.add(G.mower);
{ const gm = M(0x3a8a3a, { roughness: 0.45, metalness: 0.2 }), bk = M(0x1a1a1a, { roughness: 0.7 }), yl = M(0xf2c62a, { roughness: 0.4 }), mw = G.mower;
  box(0.7, 0.32, 1.2, gm, 0, 0.45, 0.1, mw); box(0.6, 0.25, 0.5, gm, 0, 0.62, 0.5, mw); box(0.9, 0.1, 0.8, M(0x4a4a4a, { metalness: 0.5, roughness: 0.4 }), 0, 0.17, 0.25, mw); box(0.46, 0.1, 0.4, bk, 0, 0.7, -0.25, mw); box(0.46, 0.4, 0.08, bk, 0, 0.9, -0.45, mw);
  const st = cyl(0.015, 0.015, 0.4, bk, 0, 0.85, 0.15, 6, mw); st.rotation.x = -0.5; const sw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 18), bk); sw.position.set(0, 1.03, 0.05); sw.rotation.x = -1.1; mw.add(sw);
  for (const [x, z, rr, w] of [[-0.42, -0.35, 0.26, 0.2], [0.42, -0.35, 0.26, 0.2], [-0.36, 0.55, 0.16, 0.13], [0.36, 0.55, 0.16, 0.13]]) { const wh = cyl(rr, rr, w, bk, x, rr, z, 16, mw); wh.rotation.z = Math.PI / 2; const hub = cyl(rr * 0.45, rr * 0.45, w + 0.01, yl, x, rr, z, 12, mw); hub.rotation.z = Math.PI / 2; }
  box(0.5, 0.04, 0.04, yl, 0, 0.62, 0.76, mw); mw.visible = false; }
// ---------- Drohne mit Wärmebildkamera ----------
G.drone = new THREE.Group(); scene.add(G.drone);
{ const dm = M(0x2a2c30, { roughness: 0.4, metalness: 0.3 }), d = G.drone; box(0.22, 0.07, 0.3, dm, 0, 0, 0, d); G.rotors = [];
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const a = box(0.03, 0.02, 0.26, dm, x * 0.12, 0.01, z * 0.12, d); a.rotation.y = Math.atan2(x, z); cyl(0.02, 0.02, 0.04, dm, x * 0.2, 0.03, z * 0.2, 8, d);
    const ro = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.004, 20), new THREE.MeshStandardMaterial({ color: 0x888888, transparent: true, opacity: 0.35, depthWrite: false })); ro.position.set(x * 0.2, 0.055, z * 0.2); d.add(ro); G.rotors.push(ro); }
  const camb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), M(0x111111, { roughness: 0.2 })); camb.position.set(0, -0.05, 0.12); d.add(camb); const led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3020 })); led.position.set(0, 0.02, -0.16); d.add(led);
  G.cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); scene.add(G.cone); d.visible = false; G.cone.visible = false; }
// Suchbahnen (Zickzack über die Wiese)
G.path = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.85 })); scene.add(G.path); G.path.visible = false;
const LANES = (() => { const pts = []; for (let k = 0; k < 7; k++) { const z = lerp(MEAD.z1 - 0.6, MEAD.z0 + 0.6, k / 6); const xs = k % 2 ? [MEAD.x1 - 0.5, MEAD.x0 + 0.5] : [MEAD.x0 + 0.5, MEAD.x1 - 0.5]; pts.push(V(xs[0], 0.62, z), V(xs[1], 0.62, z)); } return pts; })();
const laneAt = u => { const n = LANES.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)); return LANES[i].clone().lerp(LANES[i + 1], f - i); };
function pathSet(u) { G.path.visible = u > 0.002; if (!G.path.visible) return; const pts = []; const n = Math.ceil(u * 80) + 2; for (let k = 0; k <= n; k++) pts.push(laneAt(u * k / n)); G.path.geometry.dispose(); G.path.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.01), n * 3, 0.03, 6, false); }

// ---------- Loft-Geometrie (Querschnitte entlang z) ----------
const crm = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
function loft(secs, R = 40, SD = 26) { const n = secs.length - 1; const pos = [], idx = [];
  const at = u => { const f = u * n, i = Math.min(n - 1, Math.floor(f)), t = f - i; const k = j => secs[Math.max(0, Math.min(n, j))]; return [0, 1, 2, 3, 4].map(c => crm(k(i - 1)[c], k(i)[c], k(i + 1)[c], k(i + 2)[c], t)); };
  for (let i = 0; i < R; i++) { const [z, yc, w, up, dn] = at(i / (R - 1)); for (let j = 0; j < SD; j++) { const a = j / SD * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); pos.push(Math.max(5e-4, w) * ca, yc + sa * Math.max(5e-4, sa > 0 ? up : dn), z); } }
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < SD; j++) { const a = i * SD + j, b = i * SD + (j + 1) % SD, c = a + SD, d = b + SD; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const secW = (secs, z) => { for (let i = 0; i < secs.length - 1; i++) if (z >= secs[i][0] && z <= secs[i + 1][0]) { const k = (z - secs[i][0]) / (secs[i + 1][0] - secs[i][0]); return secs[i].map((v, c) => lerp(v, secs[i + 1][c], k)); } return secs[z < secs[0][0] ? 0 : secs.length - 1]; };
function paintN(g, fn) { const p = g.attributes.position, nn = g.attributes.normal, c = new Float32Array(p.count * 3), col = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(col, p.getX(i), p.getY(i), p.getZ(i), nn.getX(i), nn.getY(i), nn.getZ(i)); c.set([col.r, col.g, col.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
// ---------- Reh ----------
const BODY = [[-0.5, 0.03, 0.001, 0.001, 0.001], [-0.47, 0.04, 0.075, 0.08, 0.09], [-0.4, 0.035, 0.125, 0.13, 0.15], [-0.3, 0.02, 0.145, 0.15, 0.17], [-0.15, 0.0, 0.14, 0.14, 0.16], [0.0, -0.01, 0.138, 0.13, 0.16], [0.15, 0.0, 0.142, 0.14, 0.18], [0.28, 0.02, 0.138, 0.15, 0.19], [0.38, 0.05, 0.112, 0.14, 0.16], [0.45, 0.08, 0.075, 0.1, 0.11], [0.48, 0.09, 0.001, 0.001, 0.001]];
const NECK = [[-0.08, 0, 0.001, 0.001, 0.001], [-0.04, 0, 0.085, 0.09, 0.115], [0.1, 0, 0.066, 0.07, 0.085], [0.24, 0, 0.054, 0.055, 0.062], [0.34, 0, 0.05, 0.05, 0.055], [0.37, 0, 0.001, 0.001, 0.001]];
const HEAD = [[-0.045, 0.005, 0.001, 0.001, 0.001], [-0.02, 0.01, 0.05, 0.056, 0.05], [0.04, 0.012, 0.061, 0.062, 0.052], [0.1, 0.0, 0.048, 0.047, 0.042], [0.16, -0.016, 0.034, 0.034, 0.032], [0.205, -0.026, 0.027, 0.027, 0.025], [0.228, -0.03, 0.02, 0.02, 0.019], [0.236, -0.03, 0.001, 0.001, 0.001]];
const PAL = { doe: { back: 0x7a4426, side: 0xa65e33, belly: 0xdcc8a8 }, buck: { back: 0x6e3c22, side: 0x9a5530, belly: 0xd8c4a2 }, fawn: { back: 0x8a4a24, side: 0xb06a34, belly: 0xe0cca8 } };
const C_WHITE = new THREE.Color(0xf4eee2), C_BLACK = new THREE.Color(0x141010), C_FACE = new THREE.Color(0x7a5a40);
const deerEyeM = new THREE.MeshPhysicalMaterial({ color: 0x0c0806, roughness: 0.05, clearcoat: 1 }), deerNoseM = new THREE.MeshPhysicalMaterial({ color: 0x141010, roughness: 0.3, clearcoat: 0.6 }), hoofM = M(0x1a1612, { roughness: 0.5 }), antM = M(0x7a6248, { roughness: 0.75, bumpMap: scaleTex, bumpScale: 1.5 }), antTipM = M(0xe8dcc0, { roughness: 0.5 });
function makeDeer(kind = 'doe') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const P = PAL[kind]; const CB = new THREE.Color(P.back), CS = new THREE.Color(P.side), CY = new THREE.Color(P.belly); const spots = kind === 'fawn';
  const coat = (col, x, y, z, nx, ny, nz, yc = 0) => { const n = fbm(x * 9 + 2, y * 9, z * 9, 3); col.copy(CS).lerp(CB, clamp(ny * 1.3 + 0.15 + (n - 0.5) * 0.5)).lerp(CY, clamp(-ny * 1.5 - 0.35)); col.multiplyScalar(0.9 + 0.2 * n); };
  const hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.5 }); o.hm = hm; const legM = new THREE.MeshStandardMaterial({ color: P.side, roughness: 0.9 }), lowM = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.side).multiplyScalar(0.8), roughness: 0.9 });
  const mesh = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; parent.add(x); return x; };
  o.body = new THREE.Group(); o.root.add(o.body);
  o.torso = mesh(paintN(loft(BODY, 52, 32), (col, x, y, z, nx, ny, nz) => { const yc = secW(BODY, z)[1]; coat(col, x, y, z, nx, ny, nz);
    const rump = clamp((-0.33 - z) * 10) * clamp(-nz * 1.6 - 0.1) * clamp(1 - Math.abs(y - yc + 0.02) * 5); col.lerp(C_WHITE, clamp(rump * 1.5));
    if (spots && ny > -0.35 && z > -0.42 && z < 0.4) { const ang = Math.atan2(y - yc, Math.abs(x)); for (const [r0, off] of [[0.35, 0], [0.75, 0.5], [1.15, 0.25]]) if (Math.abs(ang - r0) < 0.09) { const f = ((z * 16 + off) % 1 + 1) % 1; if (Math.abs(f - 0.5) < 0.17) col.lerp(C_WHITE, 0.85); } }
  }), hm, o.body);
  // Schwänzchen (kurz, im Spiegel versteckt)
  o.tail = mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 1 }), o.body); o.tail.position.set(0, 0.07, -0.49); o.tail.scale.set(0.8, 1.2, 0.6);
  // Hals
  o.neck = new THREE.Group(); o.neck.position.set(0, 0.1, 0.36); o.body.add(o.neck);
  mesh(paintN(loft(NECK, 30, 24), (col, x, y, z, nx, ny, nz) => { coat(col, x, y, z, nx, ny, nz); col.lerp(CY, clamp(-ny * 1.4 - 0.55) * 0.6); col.lerp(C_WHITE, clamp(-ny * 2 - 1.2) * clamp(1 - Math.abs(z - 0.28) * 12) * 0.8); }), hm, o.neck);
  // Kopf
  o.head = new THREE.Group(); o.head.position.set(0, 0, 0.33); o.neck.add(o.head);
  mesh(paintN(loft(HEAD, 40, 28), (col, x, y, z, nx, ny, nz) => { coat(col, x, y, z, nx, ny * 0.5 + 0.3, nz); col.lerp(C_FACE, clamp((z - 0.05) * 6) * 0.6);
    if (z > 0.19) col.lerp(C_BLACK, clamp((z - 0.19) * 40) * clamp(ny + 0.6)); if (z > 0.15 && z < 0.2 && ny < 0.2) col.lerp(C_WHITE, clamp(1 - Math.abs(z - 0.175) * 60)); if (z > 0.19 && ny < -0.4) col.lerp(C_WHITE, 0.8);
    const ex = Math.abs(x) - 0.052, ey = y - 0.02, ez = z - 0.055; const er = Math.hypot(ey, ez); if (er < 0.028 && Math.abs(x) > 0.03) col.lerp(new THREE.Color(0xc8b494), clamp((0.028 - er) * 60) * 0.5); }), hm, o.head);
  { const n = mesh(new THREE.SphereGeometry(0.024, 14, 10), deerNoseM, o.head); n.position.set(0, -0.026, 0.224); n.scale.set(0.95, 0.72, 0.55); for (const s of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(0.007, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 }), o.head, false); h.position.set(s * 0.011, -0.024, 0.242); } }
  o.eyes = []; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.0175, 16, 12), deerEyeM, o.head, false); e.position.set(s * 0.049, 0.022, 0.055); e.scale.set(0.8, 1, 1.15); o.eyes.push(e); const gl = mesh(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), e, false); gl.position.set(s * 0.0105, 0.007, 0.01);
    const lid = mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 18), new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.8 }), o.head, false); lid.position.copy(e.position); lid.rotation.y = s * Math.PI / 2; lid.scale.set(1.15, 1, 1); }
  // Ohren (groß, oval)
  o.ears = []; const earG = new THREE.SphereGeometry(1, 16, 12); earG.translate(0, 1, 0); const innG = earG.clone(); paintN(earG, (c, x, y, z, nx, ny, nz) => { c.copy(CB).lerp(C_BLACK, clamp((y - 1.75) * 3)); }); paintN(innG, (c, x, y) => c.set(0xcdb8a2).lerp(new THREE.Color(0x8a6a52), clamp((y - 1.2) * 1.2)));
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.036, 0.05, 0.005); o.head.add(g); const e = mesh(earG, hm, g); e.scale.set(0.032, 0.055, 0.01); const inn = mesh(innG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), g, false); inn.scale.set(0.024, 0.045, 0.006); inn.position.set(0, 0.008, 0.006); g.userData.s = s; o.ears.push(g); }
  // Geweih (Bock): Stange mit Vorder- und Hintersprosse, Rose
  if (kind === 'buck') { o.ant = new THREE.Group(); o.head.add(o.ant); for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.028, 0.055, 0.035); g.rotation.set(-0.25, 0, -s * 0.18); o.ant.add(g); const ped = mesh(new THREE.TorusGeometry(0.014, 0.006, 6, 14), antM, g); ped.rotation.x = Math.PI / 2;
      const main = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0.07, -0.01), V(s * 0.012, 0.14, 0.0), V(s * 0.008, 0.2, 0.02)]); mesh(new THREE.TubeGeometry(main, 16, 0.009, 7), antM, g); const tp = mesh(new THREE.SphereGeometry(0.007, 8, 6), antTipM, g); tp.position.copy(main.getPoint(1));
      for (const [u, d] of [[0.5, V(0, 0.04, 0.045)], [0.72, V(0, 0.03, -0.045)]]) { const p0 = main.getPoint(u); const c = new THREE.CatmullRomCurve3([p0, p0.clone().add(d.clone().multiplyScalar(0.5)), p0.clone().add(d)]); mesh(new THREE.TubeGeometry(c, 8, 0.0065, 6), antM, g); const t2 = mesh(new THREE.SphereGeometry(0.005, 6, 5), antTipM, g); t2.position.copy(p0.clone().add(d)); } } }
  // Beine (IK)
  const bone = (len, r0, r1, m, mass) => { const g = new THREE.Group(); o.root.add(g); const c = mesh(new THREE.CylinderGeometry(r1, r0, len, 12), m, g); c.position.y = -len / 2; const j = mesh(new THREE.SphereGeometry(r1 * 1.15, 12, 10), m, g); j.position.y = -len;
    if (mass) { const ms = mesh(new THREE.SphereGeometry(1, 20, 14), mass.m, g); ms.position.set(0, -len * mass.y, mass.z || 0); ms.scale.set(mass.sx, len * mass.sy, mass.sz); } return g; };
  const massM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }); const massG = paintN(new THREE.SphereGeometry(1, 20, 14), (c, x, y, z, nx, ny, nz) => coat(c, x * 0.1, y * 0.1, z * 0.1, nx, ny * 0.6 + 0.1, nz));
  o.legs = [];
  for (const [front, s] of [[1, -1], [1, 1], [0, -1], [0, 1]]) { const L = front ? { a: 0.22, b: 0.24, c: 0.17, J: V(s * 0.085, 0.64, 0.3), F: V(s * 0.085, 0, 0.31) } : { a: 0.25, b: 0.27, c: 0.2, J: V(s * 0.08, 0.68, -0.33), F: V(s * 0.08, 0, -0.36) }; L.front = front; L.s = s;
    L.u = bone(L.a, front ? 0.04 : 0.05, front ? 0.03 : 0.034, legM); { const ms = new THREE.Mesh(massG, massM); ms.castShadow = true; L.u.add(ms); ms.position.set(0, -L.a * (front ? 0.3 : 0.28), front ? 0.0 : 0.015); ms.scale.set(front ? 0.042 : 0.068, L.a * (front ? 0.5 : 0.68), front ? 0.058 : 0.105); }
    L.l = bone(L.b, front ? 0.026 : 0.03, front ? 0.019 : 0.02, front ? legM : lowM, front ? null : { m: legM, y: 0.25, sy: 0.4, sx: 0.035, sz: 0.045, z: -0.01 });
    L.k = bone(L.c, 0.016, 0.015, lowM);
    L.hoof = new THREE.Group(); o.root.add(L.hoof); { const f = mesh(new THREE.SphereGeometry(0.019, 10, 8), lowM, L.hoof); f.position.set(0, 0.04, -0.004); for (const t of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(1, 12, 8), hoofM, L.hoof); h.position.set(t * 0.009, 0.014, 0.012); h.scale.set(0.009, 0.016, 0.022); }
      const dc = mesh(new THREE.SphereGeometry(0.006, 6, 5), hoofM, L.hoof); dc.position.set(0, 0.045, -0.02); }
    o.legs.push(L); }
  o.mats = [hm, legM, lowM, massM]; return o; }
const _Y = V(0, -1, 0);
const setBone = (g, a, b) => { g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, b.clone().sub(a).normalize()); };
function ik(J, Wp, a, b, sgn) { const d0 = Wp.clone().sub(J); const d = clamp(d0.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3); const u = d0.normalize(); const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); const p = V(1, 0, 0).cross(u).normalize(); return J.clone().addScaledVector(u, a * Math.cos(al)).addScaledVector(p, sgn * a * Math.sin(al)); }
const GAITS = { walk: { duty: 0.66, ph: [0.25, 0.75, 0, 0.5], lift: 0.1, bob: 0.012 }, trot: { duty: 0.45, ph: [0, 0.5, 0.5, 0], lift: 0.14, bob: 0.03 } };
const stepDist = (stride, gait = 'walk') => stride / GAITS[gait].duty;
// o: pos, yaw, s, walk (Zyklen), stride, gait, neck (Halsneigung: - = hoch), head (Kopfneigung: + = Nase runter), headY, ear, lie 0..1, jump {u 0..1 Flugphase}, pitch, roll, crouch, feet, T, vis
function poseDeer(o, { pos = V(0, 0, 0), yaw = 0, s = 1, walk = 0, stride = 0, gait = 'walk', neck = -0.9, head = 1.15, headY = 0, headR = 0, ear = 0, lie = 0, jump = 0, pitch = 0, roll = 0, crouch = 0, feet = null, T = 0, vis = true, ant = 1, blink = 0, tail = 0 } = {}) {
  o.root.visible = vis; if (!vis) return; o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const G2 = GAITS[gait]; const breath = Math.sin(T * 2.4) * 0.003; const lk = ease(lie);
  const bob = stride > 0 ? G2.bob * Math.abs(Math.cos(walk * Math.PI * 2 * (gait === 'trot' ? 1 : 2))) : 0;
  o.body.scale.set(1, lerp(1, 1.08, lk), lerp(1, 0.8, lk)); o.body.position.set(0, lerp(0.66, 0.19, lk) - crouch * 0.08 - bob + breath, 0); o.body.rotation.set(pitch + crouch * 0.12 + (stride > 0 ? 0.012 * Math.sin(walk * Math.PI * 4) : 0), 0, roll);
  o.neck.rotation.set(neck + (stride > 0 ? 0.04 * Math.sin(walk * Math.PI * 4) : 0), headY * 0.45, 0); o.head.rotation.set(head, headY * 0.55, headR);
  o.ears.forEach(g => { const sd = g.userData.s; g.rotation.set(-0.25 + 0.15 * ear, sd * 0.35, -sd * (0.55 + 0.35 * ear) + 0.06 * Math.sin(T * 1.7 + sd)); });
  o.eyes.forEach(e => e.scale.y = Math.max(0.1, 1 - blink)); if (o.ant) o.ant.scale.setScalar(Math.max(1e-3, ant)); o.tail.rotation.x = -tail;
  o.root.updateMatrixWorld(true); const bm = new THREE.Matrix4().compose(o.body.position, o.body.quaternion, V(1, 1, 1)); const off = V(0, -0.66, 0);
  o.legs.forEach((L, i) => { const J = L.J.clone().add(off).applyMatrix4(bm); let F = L.F.clone(), c = L.front ? 0.04 : -0.14, lift = 0;
    if (stride > 0) { const u = ((walk + G2.ph[i]) % 1 + 1) % 1; if (u < G2.duty) F.z += stride * (0.5 - u / G2.duty); else { const v = (u - G2.duty) / (1 - G2.duty); F.z += stride * (-0.5 + ease(v)); lift = Math.sin(Math.PI * v); F.y += G2.lift * lift; } }
    if (lk > 0) { const Fl = L.front ? V(L.s * 0.07, 0.0, 0.16) : V(L.s * 0.1, 0.0, -0.1); F.lerp(Fl, lk); c = lerp(c, L.front ? -1.5 : 1.45, lk); }
    if (jump > 0) { const Jt = L.front ? V(L.s * 0.08, 0.3 + crouch * 0, 0.36) : V(L.s * 0.08, 0.25, -0.62); const Jw = Jt.clone().add(off).applyMatrix4(bm); const k = Math.sin(Math.PI * clamp(jump)); F.lerp(Jw, k); c = lerp(c, L.front ? -1.6 : 0.6, k); }
    if (feet && feet[i]) F.add(feet[i]); if (crouch) F.z += (L.front ? 0.06 : -0.04) * crouch;
    c += (L.front ? 1.0 : 0.6) * lift; const P = F.clone().add(V(0, 0.035, 0)); const Wp = P.clone().add(V(0, Math.cos(c) * L.c, Math.sin(c) * L.c));
    const K = ik(J, Wp, L.a, L.b, L.front ? 1 : -1); setBone(L.u, J, K); setBone(L.l, K, Wp); setBone(L.k, Wp, P); L.hoof.position.copy(F); L.hoof.rotation.set(-0.9 * lift + (lk > 0 ? (L.front ? -1.3 : 1.2) * lk : 0), 0, 0); });
}
const deerHead = (o, z = 0.2, y = 0) => { o.root.updateMatrixWorld(true); return o.head.localToWorld(V(0, y, z)); };
const deerBody = (o, z = 0, y = 0) => { o.root.updateMatrixWorld(true); return o.body.localToWorld(V(0, y, z)); };
const doe = makeDeer('doe'), doe2 = makeDeer('doe'), buck = makeDeer('buck'), fawn = makeDeer('fawn');
function hideDeer() { [doe, doe2, buck, fawn].forEach(d => poseDeer(d, { vis: false })); G.mower.visible = G.drone.visible = G.cone.visible = false; G.path.visible = false; }
// Gras zwischen Kamera und Ziel ausblenden (Wiese)
let meadKey = ''; function meadClear(a, b, w = 0.4) { const key = a ? [a.x, a.z, b.x, b.z, w].map(v => v.toFixed(2)).join() : ''; if (key === meadKey) return; meadKey = key; const Z = new THREE.Matrix4().makeScale(0, 0, 0), e = new THREE.Vector3();
  for (let i = 0; i < G.meadBase.length; i++) { const m = G.meadBase[i]; let hide = false; if (a) { e.setFromMatrixPosition(m); const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; const t = clamp(((e.x - a.x) * dx + (e.z - a.z) * dz) / L2); const px = a.x + dx * t - e.x, pz = a.z + dz * t - e.z; hide = px * px + pz * pz < w * w && t < 0.97; } G.mead.setMatrixAt(i, hide ? Z : m); } G.mead.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < G.flBase.length; i++) { const m = G.flBase[i]; let hide = false; if (a) { e.setFromMatrixPosition(m); const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz; const t = clamp(((e.x - a.x) * dx + (e.z - a.z) * dz) / L2); const px = a.x + dx * t - e.x, pz = a.z + dz * t - e.z; hide = px * px + pz * pz < w * w * 1.6 && t < 0.97; } G.meadFl.setMatrixAt(i, hide ? Z : m); } G.meadFl.instanceMatrix.needsUpdate = true; }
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
  { const fd = camera.position.distanceTo(LOOK); bokeh.enabled = fd < 11 && scene.background === null; bokeh.uniforms.focus.value = fd; bokeh.uniforms.aperture.value = 0.00022 * clamp((11 - fd) / 5) * clamp(fd / 6); }
  hideNearGrass(); composer.render(); labEl.innerHTML = ui.join(''); svgEl.innerHTML = svg.join(''); caption(T); return i;
};
await document.fonts.load('900 50px M'); await document.fonts.load('50px "Noto Color Emoji"');
window.renderAt(0.5); window.READY = true;
window.STATS = () => { let tris = 0, verts = 0, meshes = 0; const seen = new Set(); rex.root.traverse(o => { if (o.isMesh && !(o.material && o.material.side === THREE.BackSide)) { meshes++; const g = o.geometry; const n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; tris += n * (o.isInstancedMesh ? o.count : 1); if (!seen.has(g)) { seen.add(g); verts += g.attributes.position.count * (o.isInstancedMesh ? o.count : 1); } } }); return { meshes, tris: Math.round(tris), verts }; };
window.__ = { deerHead, camera, LOOK, doe, doe2, buck, fawn, G, V, scene, poseDeer, cam };
