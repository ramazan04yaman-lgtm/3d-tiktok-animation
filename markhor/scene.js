// "Wenn … du einen Markhor baust" – komplett prozedurale 3D-Szene (Three.js)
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
// ---------- Reh ----------
const BODY = [[-0.5, 0.03, 0.001, 0.001, 0.001], [-0.47, 0.04, 0.075, 0.08, 0.09], [-0.4, 0.035, 0.125, 0.13, 0.15], [-0.3, 0.02, 0.145, 0.15, 0.17], [-0.15, 0.0, 0.14, 0.14, 0.16], [0.0, -0.01, 0.138, 0.13, 0.16], [0.15, 0.0, 0.142, 0.14, 0.18], [0.28, 0.02, 0.138, 0.15, 0.19], [0.38, 0.05, 0.112, 0.14, 0.16], [0.45, 0.08, 0.075, 0.1, 0.11], [0.48, 0.09, 0.001, 0.001, 0.001]];
const NECK = [[-0.08, 0, 0.001, 0.001, 0.001], [-0.04, 0, 0.085, 0.09, 0.115], [0.1, 0, 0.066, 0.07, 0.085], [0.24, 0, 0.054, 0.055, 0.062], [0.34, 0, 0.05, 0.05, 0.055], [0.37, 0, 0.001, 0.001, 0.001]];
const HEAD = [[-0.045, 0.005, 0.001, 0.001, 0.001], [-0.02, 0.01, 0.05, 0.056, 0.05], [0.04, 0.012, 0.061, 0.062, 0.052], [0.1, 0.0, 0.048, 0.047, 0.042], [0.16, -0.016, 0.034, 0.034, 0.032], [0.205, -0.026, 0.027, 0.027, 0.025], [0.228, -0.03, 0.02, 0.02, 0.019], [0.236, -0.03, 0.001, 0.001, 0.001]];
const PAL = { mark: { back: 0x6a5c4c, side: 0x9a8a72, belly: 0xe0d8c8 }, fem: { back: 0x7a5a3a, side: 0xa8845a, belly: 0xdccfb4 }, doe: { back: 0x7a4426, side: 0xa65e33, belly: 0xdcc8a8 }, buck: { back: 0x6e3c22, side: 0x9a5530, belly: 0xd8c4a2 }, fawn: { back: 0x8a4a24, side: 0xb06a34, belly: 0xe0cca8 } };
const C_WHITE = new THREE.Color(0xf4eee2), C_BLACK = new THREE.Color(0x141010), C_FACE = new THREE.Color(0x7a5a40);
const deerEyeM = new THREE.MeshPhysicalMaterial({ color: 0x0c0806, roughness: 0.05, clearcoat: 1 }), deerNoseM = new THREE.MeshPhysicalMaterial({ color: 0x141010, roughness: 0.3, clearcoat: 0.6 }), hoofM = M(0x1a1612, { roughness: 0.5 }), antM = M(0x7a6248, { roughness: 0.75, bumpMap: scaleTex, bumpScale: 1.5 }), antTipM = M(0xe8dcc0, { roughness: 0.5 });
function makeDeer(kind = 'doe') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const P = PAL[kind]; const CB = new THREE.Color(P.back), CS = new THREE.Color(P.side), CY = new THREE.Color(P.belly); const spots = kind === 'fawn';
  const coat = (col, x, y, z, nx, ny, nz, yc = 0) => { const n = fbm(x * 9 + 2, y * 9, z * 9, 3); col.copy(CS).lerp(CB, clamp(ny * 1.3 + 0.15 + (n - 0.5) * 0.5)).lerp(CY, clamp(-ny * 1.5 - 0.35)); col.multiplyScalar(0.9 + 0.2 * n); };
  const hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.5 }); o.hm = hm; const legM = new THREE.MeshStandardMaterial({ color: P.side, roughness: 0.9 }), lowM = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.side).multiplyScalar(0.8), roughness: 0.9 });
  const mesh = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; parent.add(x); return x; };
  o.body = new THREE.Group(); o.root.add(o.body);
  o.torso = mesh(paintN(loft(BODY, 52, 32), (col, x, y, z, nx, ny, nz) => { const yc = secW(BODY, z)[1]; coat(col, x, y, z, nx, ny, nz);
    const rump = clamp((-0.33 - z) * 10) * clamp(-nz * 1.6 - 0.1) * clamp(1 - Math.abs(y - yc + 0.02) * 5); col.lerp(C_WHITE, clamp(rump * 1.5) * (kind === 'mark' || kind === 'fem' ? 0.15 : 1));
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
  o.mats = [hm, legM, lowM]; return o; }
const _Y = V(0, -1, 0);
const setBone = (g, a, b) => { g.position.copy(a); g.quaternion.setFromUnitVectors(_Y, b.clone().sub(a).normalize()); };
function ik(J, Wp, a, b, sgn) { const d0 = Wp.clone().sub(J); const d = clamp(d0.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3); const u = d0.normalize(); const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); const p = V(1, 0, 0).cross(u).normalize(); return J.clone().addScaledVector(u, a * Math.cos(al)).addScaledVector(p, sgn * a * Math.sin(al)); }
const GAITS = { walk: { duty: 0.66, ph: [0.25, 0.75, 0, 0.5], lift: 0.1, bob: 0.012 }, trot: { duty: 0.45, ph: [0, 0.5, 0.5, 0], lift: 0.14, bob: 0.03 } };
const stepDist = (stride, gait = 'walk') => stride / GAITS[gait].duty;
// o: pos, yaw, s, walk (Zyklen), stride, gait, neck (Halsneigung: - = hoch), head (Kopfneigung: + = Nase runter), headY, ear, lie 0..1, jump {u 0..1 Flugphase}, pitch, roll, crouch, feet, T, vis
function poseDeer(o, { pos = V(0, 0, 0), yaw = 0, s = 1, walk = 0, stride = 0, gait = 'walk', neck = -0.9, head = 1.15, headY = 0, headR = 0, ear = 0, lie = 0, jump = 0, pitch = 0, roll = 0, crouch = 0, feet = null, T = 0, vis = true, ant = 1, blink = 0, tail = 0, rear = 0 } = {}) {
  o.root.visible = vis; if (!vis) return; o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const G2 = GAITS[gait]; const breath = Math.sin(T * 2.4) * 0.003; const lk = ease(lie);
  const bob = stride > 0 ? G2.bob * Math.abs(Math.cos(walk * Math.PI * 2 * (gait === 'trot' ? 1 : 2))) : 0;
  o.body.scale.set(1, lerp(1, 1.08, lk), lerp(1, 0.8, lk)); o.body.position.set(0, lerp(0.66, 0.19, lk) - crouch * 0.08 - bob + breath, 0); o.body.position.y += rear * 0.2; o.body.position.z -= rear * 0.22; o.body.rotation.set(pitch - rear * 0.95 + crouch * 0.12 + (stride > 0 ? 0.012 * Math.sin(walk * Math.PI * 4) : 0), 0, roll);
  o.neck.rotation.set(neck + (stride > 0 ? 0.04 * Math.sin(walk * Math.PI * 4) : 0), headY * 0.45, 0); o.head.rotation.set(head, headY * 0.55, headR);
  o.ears.forEach(g => { const sd = g.userData.s; g.rotation.set(-0.25 + 0.15 * ear, sd * 0.35, -sd * (0.55 + 0.35 * ear) + 0.06 * Math.sin(T * 1.7 + sd)); });
  o.eyes.forEach(e => e.scale.y = Math.max(0.1, 1 - blink)); if (o.ant) o.ant.scale.setScalar(Math.max(1e-3, ant)); o.tail.rotation.x = -tail;
  o.root.updateMatrixWorld(true); const bm = new THREE.Matrix4().compose(o.body.position, o.body.quaternion, V(1, 1, 1)); const off = V(0, -0.66, 0);
  o.legs.forEach((L, i) => { const J = L.J.clone().add(off).applyMatrix4(bm); let F = L.F.clone(), c = L.front ? 0.04 : -0.14, lift = 0;
    if (stride > 0) { const u = ((walk + G2.ph[i]) % 1 + 1) % 1; if (u < G2.duty) F.z += stride * (0.5 - u / G2.duty); else { const v = (u - G2.duty) / (1 - G2.duty); F.z += stride * (-0.5 + ease(v)); lift = Math.sin(Math.PI * v); F.y += G2.lift * lift; } }
    if (lk > 0) { const Fl = L.front ? V(L.s * 0.07, 0.0, 0.16) : V(L.s * 0.1, 0.0, -0.1); F.lerp(Fl, lk); c = lerp(c, L.front ? -1.5 : 1.45, lk); }
    if (jump > 0) { const Jt = L.front ? V(L.s * 0.08, 0.3 + crouch * 0, 0.36) : V(L.s * 0.08, 0.25, -0.62); const Jw = Jt.clone().add(off).applyMatrix4(bm); const k = Math.sin(Math.PI * clamp(jump)); F.lerp(Jw, k); c = lerp(c, L.front ? -1.6 : 0.6, k); }
    if (rear > 0 && L.front) { const Jt = V(L.s * 0.08, 0.32, 0.4); const Jw = Jt.clone().add(off).applyMatrix4(bm); F.lerp(Jw, ease(rear)); c = lerp(c, -1.2, ease(rear)); }
    if (feet && feet[i]) F.add(feet[i]); if (crouch) F.z += (L.front ? 0.06 : -0.04) * crouch;
    c += (L.front ? 1.0 : 0.6) * lift; const P = F.clone().add(V(0, 0.035, 0)); const Wp = P.clone().add(V(0, Math.cos(c) * L.c, Math.sin(c) * L.c));
    const K = ik(J, Wp, L.a, L.b, L.front ? 1 : -1); setBone(L.u, J, K); setBone(L.l, K, Wp); setBone(L.k, Wp, P); L.hoof.position.copy(F); L.hoof.rotation.set(-0.9 * lift + (lk > 0 ? (L.front ? -1.3 : 1.2) * lk : 0), 0, 0); });
}
const deerHead = (o, z = 0.2, y = 0) => { o.root.updateMatrixWorld(true); return o.head.localToWorld(V(0, y, z)); };
const deerBody = (o, z = 0, y = 0) => { o.root.updateMatrixWorld(true); return o.body.localToWorld(V(0, y, z)); };
// ---------- Fell-Textur (kurze Striche als Bump) ----------
const furTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const r = rng(17); for (let i = 0; i < 5200; i++) { const x = r() * w, y = r() * h, l = 3 + r() * 6, a = Math.PI / 2 + (r() - 0.5) * 0.6; g.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.25 + r() * 0.3})` : `rgba(0,0,0,${0.25 + r() * 0.3})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, 6);
// ---------- Raubtiere: Wolf ⇄ Bärenhund (Morph) und Braunbär ----------
// Querschnitte [z, yMitte, halbeBreite, oben, unten]
const CS = {
  amph: {
    body: [[-0.6, 0.05, 0.001, 0.001, 0.001], [-0.57, 0.05, 0.09, 0.09, 0.1], [-0.5, 0.05, 0.16, 0.15, 0.17], [-0.38, 0.03, 0.19, 0.17, 0.2], [-0.22, 0.0, 0.19, 0.16, 0.21], [-0.05, -0.01, 0.2, 0.16, 0.23], [0.12, 0.0, 0.215, 0.18, 0.25], [0.27, 0.03, 0.22, 0.2, 0.25], [0.4, 0.06, 0.19, 0.18, 0.21], [0.5, 0.09, 0.13, 0.13, 0.14], [0.55, 0.1, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.15, 0.15, 0.17], [0.06, 0, 0.135, 0.13, 0.15], [0.18, 0, 0.115, 0.11, 0.12], [0.26, 0, 0.1, 0.1, 0.1], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.03, 0.085, 0.085, 0.06], [-0.04, 0.035, 0.115, 0.11, 0.07], [0.03, 0.025, 0.105, 0.09, 0.06], [0.09, 0.005, 0.08, 0.07, 0.045], [0.16, -0.008, 0.064, 0.056, 0.036], [0.23, -0.014, 0.055, 0.046, 0.03], [0.275, -0.018, 0.045, 0.036, 0.026], [0.292, -0.02, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.068, 0.001, 0.001, 0.001], [-0.01, -0.068, 0.075, 0.018, 0.04], [0.06, -0.068, 0.07, 0.018, 0.038], [0.15, -0.066, 0.056, 0.016, 0.03], [0.24, -0.062, 0.044, 0.014, 0.024], [0.278, -0.06, 0.034, 0.012, 0.018], [0.29, -0.06, 0.001, 0.001, 0.001]] },
  wolf: {
    body: [[-0.6, 0.06, 0.001, 0.001, 0.001], [-0.57, 0.06, 0.07, 0.07, 0.07], [-0.5, 0.06, 0.11, 0.11, 0.11], [-0.38, 0.05, 0.12, 0.12, 0.12], [-0.22, 0.03, 0.115, 0.11, 0.11], [-0.05, 0.0, 0.12, 0.11, 0.14], [0.12, 0.0, 0.135, 0.13, 0.2], [0.27, 0.03, 0.135, 0.15, 0.21], [0.4, 0.06, 0.12, 0.13, 0.16], [0.5, 0.09, 0.09, 0.1, 0.1], [0.55, 0.1, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.11, 0.12, 0.14], [0.06, 0, 0.095, 0.1, 0.11], [0.18, 0, 0.08, 0.085, 0.085], [0.26, 0, 0.07, 0.075, 0.07], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.03, 0.07, 0.075, 0.05], [-0.04, 0.035, 0.09, 0.09, 0.06], [0.03, 0.02, 0.08, 0.07, 0.05], [0.09, 0.0, 0.055, 0.05, 0.038], [0.16, -0.012, 0.042, 0.04, 0.03], [0.23, -0.018, 0.036, 0.034, 0.025], [0.275, -0.022, 0.03, 0.028, 0.021], [0.292, -0.024, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.066, 0.001, 0.001, 0.001], [-0.01, -0.066, 0.062, 0.016, 0.034], [0.06, -0.064, 0.052, 0.016, 0.03], [0.15, -0.062, 0.038, 0.014, 0.024], [0.24, -0.058, 0.03, 0.012, 0.018], [0.278, -0.056, 0.024, 0.01, 0.014], [0.29, -0.056, 0.001, 0.001, 0.001]] },
  bear: {
    body: [[-0.6, 0.02, 0.001, 0.001, 0.001], [-0.57, 0.03, 0.12, 0.12, 0.12], [-0.5, 0.04, 0.19, 0.18, 0.19], [-0.38, 0.03, 0.22, 0.2, 0.22], [-0.22, 0.0, 0.22, 0.19, 0.23], [-0.05, -0.01, 0.22, 0.19, 0.24], [0.12, 0.01, 0.225, 0.23, 0.25], [0.27, 0.04, 0.215, 0.26, 0.24], [0.4, 0.06, 0.18, 0.2, 0.2], [0.5, 0.08, 0.12, 0.13, 0.13], [0.55, 0.09, 0.001, 0.001, 0.001]],
    neck: [[-0.12, 0, 0.001, 0.001, 0.001], [-0.08, 0, 0.16, 0.17, 0.17], [0.06, 0, 0.145, 0.145, 0.15], [0.18, 0, 0.125, 0.12, 0.12], [0.26, 0, 0.11, 0.1, 0.1], [0.3, 0, 0.001, 0.001, 0.001]],
    head: [[-0.12, 0.02, 0.001, 0.001, 0.001], [-0.095, 0.035, 0.095, 0.095, 0.07], [-0.04, 0.04, 0.125, 0.12, 0.08], [0.03, 0.025, 0.11, 0.09, 0.065], [0.09, 0.0, 0.075, 0.062, 0.05], [0.15, -0.01, 0.058, 0.05, 0.04], [0.2, -0.014, 0.05, 0.044, 0.034], [0.232, -0.016, 0.042, 0.036, 0.028], [0.245, -0.018, 0.001, 0.001, 0.001]],
    jaw: [[-0.03, -0.072, 0.001, 0.001, 0.001], [-0.01, -0.072, 0.08, 0.018, 0.042], [0.06, -0.07, 0.068, 0.018, 0.036], [0.14, -0.066, 0.05, 0.016, 0.028], [0.2, -0.062, 0.04, 0.014, 0.022], [0.232, -0.06, 0.03, 0.012, 0.016], [0.242, -0.06, 0.001, 0.001, 0.001]] } };
// Fellfarbe: Vertexfarbe = Helligkeitsmuster, Materialfarbe = Tönung (lässt sich morphen)
CS.leo = { body: CS.wolf.body.map(r => [r[0], r[1], r[2] * 1.05, r[3] * 0.95, r[4] * 0.9]), neck: CS.wolf.neck.map(r => [r[0] * 0.8, r[1], r[2] * 1.12, r[3] * 1.05, r[4] * 1.05]), head: CS.wolf.head.map(r => [r[0] * 0.62, r[1], r[2] * 1.15, r[3] * 1.05, r[4] * 1.1]), jaw: CS.wolf.jaw.map(r => [r[0] * 0.62, r[1], r[2] * 1.1, r[3], r[4]]) };
const TINT = { leo: new THREE.Color(0xccbfa4), wolf: new THREE.Color(0x9c968c), amph: new THREE.Color(0xa47a52), bear: new THREE.Color(0x8a5a34) };
const PAT = { leo: { back: 0.78, side: 0.88, belly: 1.0 }, wolf: { back: 0.42, side: 0.72, belly: 1.0 }, amph: { back: 0.48, side: 0.74, belly: 0.98 }, bear: { back: 0.78, side: 0.72, belly: 0.55 } };
function morphLoft(a, b, R, SD) { const g = loft(a, R, SD); if (b) { const g2 = loft(b, R, SD); const pa = g.attributes.position.array, pb = g2.attributes.position.array, na = g.attributes.normal.array, nb = g2.attributes.normal.array;
    g.morphAttributes.position = [new THREE.Float32BufferAttribute(pb.map((v, i) => v - pa[i]), 3)]; g.morphAttributes.normal = [new THREE.Float32BufferAttribute(nb.map((v, i) => v - na[i]), 3)]; g.morphTargetsRelative = true; } return g; }
const carnEyeM = new THREE.MeshPhysicalMaterial({ color: 0x2a1606, roughness: 0.05, clearcoat: 1 }), carnNoseM = new THREE.MeshPhysicalMaterial({ color: 0x121010, roughness: 0.35, clearcoat: 0.6 }), cClawM = M(0x2a241e, { roughness: 0.4 }), cToothM = M(0xf2ead6, { roughness: 0.35 }), cGumM = M(0x7a2a2a, { roughness: 0.6 }), cMouthM = M(0x4a1414, { roughness: 0.8 }), cTongueM = M(0xb85060, { roughness: 0.5 });
// kind: 'amph' (morpht Wolf → Bärenhund) oder 'bear'
function makeCarn(kind = 'amph') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const LEO = kind === 'leo'; const A = kind === 'amph' ? CS.wolf : LEO ? CS.leo : CS.bear, B = kind === 'amph' ? CS.amph : null; const P = PAT[kind === 'amph' ? 'wolf' : kind];
  const pat = (col, x, y, z, nx, ny, nz, faceK = 0) => { const n = fbm(x * 7 + 3, y * 7, z * 7, 3); let v = lerp(P.side, P.back, clamp(ny * 1.4 + 0.2 + (n - 0.5) * 0.6)); v = lerp(v, P.belly, clamp(-ny * 1.6 - 0.3)); v *= 0.88 + 0.24 * n; if (LEO) { const q = fbm(x * 30 + 7, y * 30, z * 30, 2); if (ny > -0.55) { if (q > 0.5 && q < 0.57) v *= 0.2; else if (q >= 0.57) v *= 0.78; } } col.setRGB(v, v, v); };
  const tint = TINT[kind === 'amph' ? 'wolf' : kind].clone(); o.tint = tint;
  const hm = new THREE.MeshStandardMaterial({ vertexColors: true, color: tint, roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }); o.hm = hm;
  const legM = new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(kind === 'bear' ? 0.62 : 0.66), roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }), lowM = new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(kind === 'bear' ? 0.5 : 0.6), roughness: 0.92, bumpMap: furTex, bumpScale: 1 }); o.legM = legM; o.lowM = lowM;
  const mesh = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; parent.add(x); return x; };
  o.morphs = [];
  const mm = (secA, secB, R, SD, paint, parent) => { const g = morphLoft(secA, secB, R, SD); paintN(g, paint); const x = mesh(g, hm, parent); if (secB) o.morphs.push(x); return x; };
  o.body = new THREE.Group(); o.root.add(o.body);
  mm(A.body, B && B.body, 56, 34, (c, x, y, z, nx, ny, nz) => pat(c, x, y, z, nx, ny, nz), o.body);
  // Hals + Kopf
  o.neck = new THREE.Group(); o.neck.position.set(0, 0.09, 0.42); o.body.add(o.neck);
  mm(A.neck, B && B.neck, 30, 26, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, ny, nz); if (kind !== 'bear') c.multiplyScalar(lerp(1, 1.15, clamp(-ny * 2 - 0.4))); }, o.neck);
  o.head = new THREE.Group(); o.head.position.set(0, 0.01, 0.25); o.neck.add(o.head);
  mm(A.head, B && B.head, 44, 30, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, ny * 0.6 + 0.25, nz); if (kind !== 'bear') { c.multiplyScalar(lerp(1, 1.25, clamp(-ny * 2.5 - 0.2) * clamp((z - 0.05) * 6))); c.multiplyScalar(lerp(1, 0.7, clamp((z - 0.2) * 12) * clamp(ny + 0.3))); } else c.multiplyScalar(lerp(1, 1.18, clamp((z - 0.12) * 8))); }, o.head);
  { const n = mesh(new THREE.SphereGeometry(0.03, 14, 10), carnNoseM, o.head); const zt = kind === 'bear' ? 0.24 : LEO ? 0.18 : 0.288; n.position.set(0, -0.012, zt - 0.004); n.scale.set(1.15, 0.75, 0.7); o.nose = n; for (const s of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 }), n, false); h.position.set(s * 0.012, -0.006, 0.022); } }
  o.eyes = []; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.016, 14, 10), carnEyeM, o.head, false); e.position.set(s * 0.066, 0.05, 0.05); o.eyes.push(e); const gl = mesh(new THREE.SphereGeometry(0.0032, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), e, false); gl.position.set(s * 0.006, 0.007, 0.011);
    const lid = mesh(new THREE.TorusGeometry(0.0165, 0.004, 6, 18), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.8 }), o.head, false); lid.position.copy(e.position); lid.rotation.y = s * 1.2; }
  // Ohren
  o.ears = []; const earG = new THREE.SphereGeometry(1, 14, 10); earG.translate(0, 1, 0); { const pa = earG.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setX(i, pa.getX(i) * (1.25 - 0.58 * y)); } earG.computeVertexNormals(); } paintN(earG, (c, x, y) => { const v = 0.55 - clamp((y - 1.5) * 0.5) * 0.2; c.setRGB(v, v, v); });
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.06, 0.1, -0.05); o.head.add(g); const e = mesh(earG, hm, g); g.userData.s = s; g.userData.e = e; o.ears.push(g); const inn = mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5a4234, roughness: 1 }), e, false); inn.position.set(0, 1.0, 0.45); inn.scale.set(0.7, 0.75, 0.5); }
  // Kiefer (aufklappbar) mit Zähnen, Zunge
  o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.04, -0.02); o.head.add(o.jaw);
  const jsA = A.jaw.map(r => [r[0] + 0.02, r[1] + 0.045, r[2], r[3], r[4]]), jsB = B && B.jaw.map(r => [r[0] + 0.02, r[1] + 0.045, r[2], r[3], r[4]]);
  mm(jsA, jsB, 30, 22, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, -0.4, nz); if (kind !== 'bear') c.multiplyScalar(1.15); }, o.jaw);
  const mi = mesh(new THREE.SphereGeometry(1, 16, 10), cMouthM, o.head, false); mi.position.set(0, -0.055, 0.12); mi.scale.set(0.045, 0.018, 0.15); o.mouthIn = mi;
  const tg = mesh(new THREE.SphereGeometry(1, 14, 8), cTongueM, o.jaw, false); tg.position.set(0, -0.018, 0.13); tg.scale.set(0.034, 0.01, 0.12);
  o.teeth = { up: [], lo: [], molUpS: [], molUpF: [], molLoS: [], molLoF: [] };
  const zt = kind === 'bear' ? 0.23 : LEO ? 0.168 : 0.27;
  for (const s of [-1, 1]) { // Eckzähne
    const cu = mesh(new THREE.ConeGeometry(0.0085, 0.05, 8), cToothM, o.head, false); cu.position.set(s * secW(A.head, zt - 0.03)[2] * 0.6, -0.055, zt - 0.03); cu.rotation.x = Math.PI; o.teeth.up.push(cu);
    const cl = mesh(new THREE.ConeGeometry(0.0075, 0.042, 8), cToothM, o.jaw, false); cl.position.set(s * 0.026, 0.0, zt - 0.025 + 0.02); o.teeth.lo.push(cl);
    for (let k = 0; k < 3; k++) { const ti = mesh(new THREE.BoxGeometry(0.007, 0.016, 0.006), cToothM, o.head, false); ti.position.set(s * (0.005 + k * 0.007), -0.046, zt - 0.008 - k * 0.004); }
    // Backenzähne: spitz (Wolf) ⇄ breit und flach (Bärenhund)
    for (let k = 0; k < 4; k++) { const z = lerp(0.19, 0.07, k / 3) * (zt / 0.27); const x = s * (secW(A.head, z)[2] * 0.55);
      const su = mesh(new THREE.ConeGeometry(0.009, 0.024, 4), cToothM, o.head, false); su.position.set(x, -0.048, z); su.rotation.set(Math.PI, 0.78, 0); su.scale.set(1, 1, 1.6); o.teeth.molUpS.push(su);
      const fu = mesh(new THREE.BoxGeometry(0.02, 0.014, 0.024), cToothM, o.head, false); fu.position.set(x, -0.047, z); o.teeth.molUpF.push(fu);
      const sl = mesh(new THREE.ConeGeometry(0.0085, 0.022, 4), cToothM, o.jaw, false); sl.position.set(x * 0.92, 0.0, z + 0.02); sl.rotation.y = 0.78; sl.scale.set(1, 1, 1.6); o.teeth.molLoS.push(sl);
      const fl = mesh(new THREE.BoxGeometry(0.018, 0.014, 0.022), cToothM, o.jaw, false); fl.position.set(x * 0.92, -0.004, z + 0.02); o.teeth.molLoF.push(fl); }
  }
  if (kind === 'bear') [...o.teeth.molUpS, ...o.teeth.molLoS].forEach(t => t.visible = false);
  // Schwanz: Kette aus Segmenten
  { const NR = 16, NS = 12; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NR * NS + 1) * 3), 3)); const idx = [];
    for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS; idx.push(a, a + NS, b, b, a + NS, b + NS); } for (let j = 0; j < NS; j++) idx.push((NR - 1) * NS + j, NR * NS, (NR - 1) * NS + (j + 1) % NS); g.setIndex(idx);
    o.tailG = g; o.tailNR = NR; o.tailNS = NS; const t = mesh(g, legM, o.body); t.frustumCulled = false; o.tailMesh = t; }
  // Beine (IK) – Knochen mit variabler Länge und Dicke
  const sphG = new THREE.SphereGeometry(1, 16, 12);
  const cap = (t, e) => Math.sqrt(1 - Math.pow(1 - Math.min(1, t / e), 2));
  const lathe = f => { const pts = []; for (let i = 24; i >= 0; i--) { const t = i / 24; pts.push(new THREE.Vector2(Math.max(1e-3, f(t) * cap(t, 0.12) * cap(1 - t, 0.1)), -t)); } const g = new THREE.LatheGeometry(pts, 18); paintN(g, (c, x, y, z, nx, ny, nz) => { const v = 0.95 + 0.1 * fbm(x * 9, y * 9, z * 9, 2); c.setRGB(v, v, v); }); return g; };
  const PROF = { fu: t => 1.0 - 0.32 * t + 0.18 * Math.sin(Math.PI * clamp(t * 1.4)), fl: t => 1.0 - 0.45 * t + 0.12 * Math.sin(Math.PI * clamp(t * 2)), hu: t => 1.0 - 0.45 * t + 0.1 * Math.sin(Math.PI * clamp(t * 1.6)), hl: t => 1.0 - 0.5 * t + 0.14 * Math.sin(Math.PI * clamp(t * 2.2)), lo: t => 1.0 - 0.15 * t };
  const segG = {}; for (const k in PROF) segG[k] = lathe(PROF[k]);
  const seg = (k, m) => { const g = new THREE.Group(); o.root.add(g); const c = mesh(segG[k], m, g); return { g, c }; };
  const segM = new THREE.MeshStandardMaterial({ vertexColors: true, color: tint, roughness: 0.92, bumpMap: furTex, bumpScale: 1.2 }); o.segM = segM;
  o.legs = [];
  for (const [front, s] of [[1, -1], [1, 1], [0, -1], [0, 1]]) { const L = { front, s }; L.u = seg(front ? 'fu' : 'hu', legM); L.l = seg(front ? 'fl' : 'hl', legM); L.k = seg('lo', lowM);
    L.paw = new THREE.Group(); o.root.add(L.paw); L.pawIn = new THREE.Group(); L.paw.add(L.pawIn);
    { const pd = mesh(sphG, lowM, L.pawIn); pd.position.set(0, 0.032, 0.008); pd.scale.set(0.048, 0.038, 0.06); L.claws = [];
      for (let t = 0; t < (kind === 'bear' ? 5 : 4); t++) { const nT = kind === 'bear' ? 5 : 4; const a = lerp(-0.62, 0.62, t / (nT - 1)); const toe = mesh(sphG, lowM, L.pawIn); toe.position.set(Math.sin(a) * 0.04, 0.022, 0.05 + Math.cos(a) * 0.018); toe.scale.set(0.017, 0.022, 0.022);
        const cw = mesh(new THREE.ConeGeometry(0.006, kind === 'bear' ? 0.04 : 0.022, 6), cClawM, L.pawIn); cw.position.set(Math.sin(a) * 0.045, 0.012, 0.072 + Math.cos(a) * 0.018); cw.rotation.x = Math.PI / 2 + 0.5; L.claws.push(cw); } }
    o.legs.push(L); }
  o.mats = [hm, legM, lowM]; return o; }
const setBone2 = (B, a, b, r, ext = 0.12) => { const d = b.clone().sub(a); const len = d.length(); B.g.position.copy(a).addScaledVector(d, -ext * 0.5 / Math.max(len, 1e-3) * len * 0); B.g.quaternion.setFromUnitVectors(_Y, d.normalize()); B.c.position.y = len * ext * 0.5; B.c.scale.set(r * 0.82, len * (1 + ext), r); return len; };
// Pose. m: Wolf(0) → Bärenhund(1); arm: dicke Vorderbeine; paw: Pfotenbreite; tail: Schwanzlänge; molar: flache Backenzähne
function poseCarn(o, { pos = V(0, 0, 0), yaw = 0, s = 1, walk = 0, stride = 0, gait = 'walk', neck = -0.35, head = 0.35, headY = 0, headR = 0, jaw = 0, ear = 0, crouch = 0, jump = 0, pitch = 0, roll = 0, feet = null, T = 0, vis = true, m = 1, arm = 1, paw = 1, tail = 1, molar = 1, tailUp = 0, blink = 0, lean = 0 } = {}) {
  o.root.visible = vis; if (!vis) return; o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const bear = o.kind === 'bear', leo = o.kind === 'leo'; if (bear) { m = 1; } if (leo) { m = 0; arm = 0; paw = 0.5; molar = 0; }
  o.morphs.forEach(x => { if (x.morphTargetInfluences) x.morphTargetInfluences[0] = m; });
  if (!bear && !leo) { o.tint.copy(TINT.wolf).lerp(TINT.amph, m); o.mats.forEach(mt => mt.color.copy(o.tint)); o.legM.color.multiplyScalar(0.66); o.lowM.color.multiplyScalar(lerp(0.75, 0.5, m)); }
  const legK = bear ? 0.92 : leo ? 0.88 : lerp(1.1, 0.96, m); const H = 0.6 * legK;
  const G2 = GAITS[gait]; const breath = Math.sin(T * 2.2) * 0.004; const bob = stride > 0 ? G2.bob * Math.abs(Math.cos(walk * Math.PI * 2 * (gait === 'trot' ? 1 : 2))) : 0;
  o.body.position.set(0, H - crouch * H * 0.55 - bob + breath, 0); o.body.rotation.set(pitch + (stride > 0 ? 0.012 * Math.sin(walk * Math.PI * 4) : 0) - crouch * 0.04, 0, roll);
  o.neck.rotation.set(neck + crouch * 0.25 + (stride > 0 ? 0.04 * Math.sin(walk * Math.PI * 4) : 0), headY * 0.45, 0); o.head.rotation.set(head, headY * 0.55, headR); o.jaw.rotation.x = jaw * 0.55;
  o.mouthIn.visible = jaw > 0.02;
  o.ears.forEach(g => { const sd = g.userData.s; const e = g.userData.e; if (bear) e.scale.set(0.034, 0.03, 0.014); else if (leo) e.scale.set(0.03, 0.026, 0.012); else e.scale.set(lerp(0.036, 0.032, m), lerp(0.05, 0.034, m), 0.012); g.rotation.set(-0.15 + 0.2 * ear, sd * 0.2, -sd * (0.25 + 0.4 * ear) + 0.05 * Math.sin(T * 1.5 + sd)); });
  o.eyes.forEach(e => e.scale.y = Math.max(0.1, 1 - blink));
  const mol = bear ? 1 : molar; o.teeth.molUpS.forEach(t => t.scale.set(1 - mol, 1 - mol, (1 - mol) * 1.6)); o.teeth.molLoS.forEach(t => t.scale.set(1 - mol, 1 - mol, (1 - mol) * 1.6)); [...o.teeth.molUpF, ...o.teeth.molLoF].forEach(t => { t.visible = mol > 0.02; t.scale.set(lerp(0.4, 1, mol), mol, lerp(0.4, 1, mol)); });
  // Schwanz (glatte, verjüngte Röhre)
  { const NR = o.tailNR, NS = o.tailNS; const Lt = bear ? 0.1 : leo ? 0.9 : lerp(0.4, 0.62, m) * lerp(0.72, 1, tail); const r0 = bear ? 0.06 : leo ? 0.062 : lerp(0.045, 0.07, m) * lerp(0.8, 1, tail), r1 = bear ? 0.03 : leo ? 0.058 : lerp(0.04, 0.022, m);
    let p = V(0, bear ? 0.08 : 0.07, -0.56), a = bear ? 0.3 : -0.6 + tailUp; const pts = [], dirs = [];
    for (let k = 0; k < NR; k++) { const u = k / (NR - 1); const sw = (bear ? 0 : 0.16) * Math.sin(T * 2.1 - u * 2) * u + (stride > 0 ? 0.1 * Math.sin(walk * Math.PI * 4 - u * 2) * u : 0); a -= (bear ? 0.05 : leo ? (u < 0.55 ? 0.06 : -0.11) : 0.11 - tailUp * 0.12); const d = V(Math.sin(sw) * Math.cos(a), Math.sin(a), -Math.cos(sw) * Math.cos(a)).normalize(); pts.push(p.clone()); dirs.push(d); p = p.clone().addScaledVector(d, Lt / (NR - 1)); }
    const pa = o.tailG.attributes.position; let w = 0; const up = V(0, 1, 0);
    for (let k = 0; k < NR; k++) { const u = k / (NR - 1); const d = dirs[k]; const ax = V().crossVectors(d, up).normalize(), ay = V().crossVectors(ax, d).normalize();
      const bushy = bear ? 1 : lerp(1 + 0.35 * Math.sin(Math.PI * clamp(u * 1.1)), 1, m); let r = lerp(r0, r1, Math.pow(u, 0.8)) * bushy; if (k === 0) r *= 0.9;
      for (let j = 0; j < NS; j++) { const an = j / NS * Math.PI * 2; const q = pts[k].clone().addScaledVector(ax, Math.cos(an) * r).addScaledVector(ay, Math.sin(an) * r); pa.setXYZ(w++, q.x, q.y, q.z); } }
    const tip = pts[NR - 1].clone().addScaledVector(dirs[NR - 1], r1 * 0.8); pa.setXYZ(w, tip.x, tip.y, tip.z); pa.needsUpdate = true; o.tailG.computeVertexNormals(); o.tailG.computeBoundingSphere(); }
  // Beine
  o.root.updateMatrixWorld(true); const bm = new THREE.Matrix4().compose(o.body.position, o.body.quaternion, V(1, 1, 1));
  const th = bear ? 1.35 : lerp(0.95, 1.15, m); const armK = bear ? 1.25 : lerp(1, 1.45, arm * m), pawK = bear ? 1.5 : lerp(0.9, 1.55, paw * m);
  o.legs.forEach((L, i) => { const fr = L.front; const sx = L.s * (fr ? 0.11 : 0.105) * (bear ? 1.15 : lerp(0.8, 1, m));
    const Jl = fr ? V(sx, -0.05, 0.33) : V(sx, 0.0, -0.4); const J = Jl.applyMatrix4(bm);
    const a = (fr ? 0.27 : 0.29) * legK, b = (fr ? 0.26 : 0.27) * legK, cL = (fr ? 0.07 : (bear ? 0.13 : 0.15)) * legK;
    let F = V(L.s * (fr ? 0.12 : 0.11) * (bear ? 1.2 : lerp(0.85, 1.05, m)), 0, fr ? 0.36 : -0.46); let c = fr ? 0.12 : (bear ? -1.0 : lerp(-0.35, -0.7, m)), lift = 0;
    if (stride > 0) { const u = ((walk + G2.ph[i]) % 1 + 1) % 1; if (u < G2.duty) F.z += stride * (0.5 - u / G2.duty); else { const v = (u - G2.duty) / (1 - G2.duty); F.z += stride * (-0.5 + ease(v)); lift = Math.sin(Math.PI * v); F.y += G2.lift * lift; } }
    if (crouch > 0) { F.z += (fr ? 0.2 : -0.06) * crouch; if (!fr) c = lerp(c, -1.35, crouch); else c = lerp(c, -1.2, crouch * 0.9); }
    if (jump > 0) { const k = Math.sin(Math.PI * clamp(jump)); const Jt = fr ? V(sx, -0.05, 0.75) : V(sx, -0.25, -0.85); F.lerp(Jt.applyMatrix4(bm), k); c = lerp(c, fr ? -1.2 : 0.9, k); }
    if (feet && feet[i]) F.add(feet[i]); if (lean && fr) F.z += lean;
    c += (fr ? 0.9 : 0.6) * lift; const P = F.clone().add(V(0, 0.03, 0)); const Wp = P.clone().add(V(0, Math.cos(c) * cL, Math.sin(c) * cL));
    const K = ik(J, Wp, a, b, fr ? 1 : -1);
    const rU = (fr ? 0.07 * armK : 0.105) * th, rL = (fr ? 0.05 * armK * armK : 0.058) * th, rK = (fr ? 0.03 * armK : 0.028) * th;
    setBone2(L.u, J, K, rU, 0.4); setBone2(L.l, K, Wp, rL, 0.36); setBone2(L.k, Wp, P, rK, 0.4);
    L.paw.position.copy(F); L.paw.rotation.set(-0.9 * lift + (crouch > 0 && fr ? 0 : 0), 0, 0); L.pawIn.scale.set(pawK * th, lerp(1.0, 1.35, m), pawK * th * 0.85 + 0.1); L.claws.forEach(cw => cw.scale.setScalar(bear ? 1 : lerp(1, 1.3, m))); });
}
const carnHead = (o, z = 0.2, y = 0) => { o.root.updateMatrixWorld(true); return o.head.localToWorld(V(0, y, z)); };
const carnBody = (o, z = 0, y = 0) => { o.root.updateMatrixWorld(true); return o.body.localToWorld(V(0, y, z)); };
const carnPaw = (o, i) => { o.root.updateMatrixWorld(true); return o.legs[i].paw.getWorldPosition(V(0, 0, 0)); };
// ---------- Markhor (aus dem Reh-Grundmodell umgebaut) ----------
const hornTex = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 7) { g.fillStyle = `rgba(30,30,30,${0.35 + 0.3 * Math.random()})`; g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y + 3, w, 2); } }, 1);
const hornM = new THREE.MeshStandardMaterial({ color: 0x5e5246, roughness: 0.7, map: hornTex, bumpMap: hornTex, bumpScale: 3 });
const maneM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, bumpMap: furTex, bumpScale: 2 });
const padM = new THREE.MeshStandardMaterial({ color: 0x5a4a44, roughness: 0.95, bumpMap: scaleTex, bumpScale: 2 });
// Horn: kurzes Säbelhorn (Ziege) ⇄ Korkenzieher (Markhor), als Morph
function hornGeo(s) { const R = 60, SD = 10; const tw = t => { const L = 1.0, a = s * t * Math.PI * 2 * 2.3; const r = 0.02 + 0.09 * t; const ax = V(s * 0.28 * t, 0.85 * t, -0.3 * t).multiplyScalar(L); return ax.add(V(Math.cos(a) * r * s, 0, Math.sin(a) * r)); };
  const sc = t => V(s * 0.05 * t, 0.17 * Math.sin(t * 1.2), -0.2 * t - 0.06 * t * t);
  const rf = u => [0.034 * Math.pow(1 - u, 0.85) + 0.003, 0.024 * Math.pow(1 - u, 0.85) + 0.003];
  const N = 14; const A = sweep([...Array(N)].map((_, i) => sc(i / (N - 1))), rf, R, SD), B = sweep([...Array(N * 3)].map((_, i) => tw(i / (N * 3 - 1))), u => [0.042 * Math.pow(1 - u, 0.8) + 0.003, 0.03 * Math.pow(1 - u, 0.8) + 0.003], R, SD);
  const d = new Float32Array(A.attributes.position.count * 3); for (let i = 0; i < d.length; i++) d[i] = B.attributes.position.array[i] - A.attributes.position.array[i];
  A.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; A.morphTargetsRelative = true; return A; }
const HORN = { '-1': hornGeo(-1), '1': hornGeo(1) };
const maneCone = (() => { const g = new THREE.ConeGeometry(1, 1, 12, 4); g.rotateX(Math.PI); g.translate(0, -0.5, 0); return paintN(g, (c, x, y, z) => { c.set(0xe4dccb).lerp(new THREE.Color(0x8a8070), clamp(-y * 0.9) * 0.45); }); })();
function makeGoat(kind = 'mark') { const o = makeDeer(kind); o.goat = kind;
  o.body.children[0].scale.set(1.38, 1.3, 0.9); o.legs.forEach(L => { L.u.scale.set(1.45, 1, 1.45); L.l.scale.set(1.5, 1, 1.5); L.k.scale.set(1.6, 1, 1.6); L.hoof.scale.set(1.3, 1.2, 1.2); }); o.neck.children[0].scale.set(1.45, 1.35, 0.85); o.neck.position.set(0, 0.12, 0.38);
  o.head.children[0].scale.set(1.2, 1.15, 0.95); o.ears.forEach(g => g.scale.setScalar(0.75));
  o.horns = []; for (const s of [-1, 1]) { const h = mk(HORN[s], hornM, o.head); h.position.set(s * 0.028, 0.06, 0.01); h.morphTargetInfluences = [0]; o.horns.push(h); }
  // Bart und Mähne (Haarbüschel, hängen nach unten)
  o.mane = []; const r = rng(kind === 'mark' ? 61 : 62);
  const tuft = (parent, x, y, z, len, w) => { const m = mk(maneCone, maneM, parent); m.position.set(x, y, z); m.userData = { len, w, rx: (r() - 0.5) * 0.3, rz: (r() - 0.5) * 0.4 }; o.mane.push(m); };
  for (let i = 0; i < 44; i++) { const t = i / 43; tuft(o.neck, (r() - 0.5) * 0.11, -0.05 + t * 0.02 + r() * 0.02, -0.02 + t * 0.32, 0.16 + 0.2 * (1 - t) + r() * 0.08, 0.055 + r() * 0.02); }
  for (let i = 0; i < 40; i++) tuft(o.body, (r() - 0.5) * 0.24, -0.06 - r() * 0.05, 0.26 + r() * 0.18, 0.26 + r() * 0.14, 0.065 + r() * 0.02);
  for (let i = 0; i < 8; i++) tuft(o.head, (r() - 0.5) * 0.04, -0.045, 0.1 + r() * 0.06, 0.1 + r() * 0.05, 0.016);
  for (const s of [-1, 1]) for (const back of [0, 1]) for (let i = 0; i < 5; i++) tuft(o.body, s * (0.1 + r() * 0.05), 0.0 - r() * 0.05, back ? -0.33 + r() * 0.06 : 0.26 + r() * 0.06, 0.12 + r() * 0.06, 0.04);
  // Kletterhufe: weiche Ballen
  o.pads = []; o.legs.forEach(L => { const p = mk(new THREE.SphereGeometry(1, 12, 8), padM, L.hoof, false); p.position.set(0, 0.006, 0.006); p.scale.set(0.014, 0.006, 0.02); o.pads.push(p); L.halves = L.hoof.children.filter(c => c.geometry && c.geometry.type === 'SphereGeometry' && c.scale.z > 0.02 - 1e-4 && c.scale.x < 0.01); });
  o.matBase = o.mats.map(m => m.color.clone()); return o; }
// zusätzliche Parameter: horn 0..1 (Korkenzieher), hornL (Länge), mane 0..1, hoof 0..1 (Kletterhuf), camo 0..1 (steingrau)
function poseGoat(o, p = {}) { poseDeer(o, p); if (!o.root.visible) return; const hn = p.horn !== undefined ? p.horn : 1; const fem = o.goat === 'fem';
  o.horns.forEach(h => { h.morphTargetInfluences[0] = fem ? 0 : hn; h.scale.setScalar(fem ? 0.75 : lerp(1, 0.85, hn) * (p.hornL || 1)); });
  o.ears.forEach(g => { const sd = g.userData.s; g.rotation.set(0.1, sd * 0.2, -sd * (1.25 + 0.1 * Math.sin((p.T || 0) * 1.3 + sd))); });
  const mn = fem ? 0.15 : (p.mane !== undefined ? p.mane : 1); const sw = Math.sin((p.T || 0) * 1.7) * 0.06;
  o.mane.forEach(m => { const u = m.userData; m.visible = mn > 0.02; m.scale.set(u.w, Math.max(1e-3, u.len * lerp(0.25, 1, mn)), u.w); m.rotation.set(u.rx + sw - (p.pitch || 0) * 0.3, 0, u.rz); });
  const hf = p.hoof || 0; o.legs.forEach(L => { L.halves.forEach(h => { const sx = Math.sign(h.position.x); h.position.x = sx * lerp(0.009, 0.014, hf); h.rotation.y = sx * 0.25 * hf; }); });
  o.pads.forEach(pd => { pd.visible = hf > 0.02; pd.scale.set(0.014 * hf + 1e-3, 0.007, 0.02); });
  const c = p.camo !== undefined ? p.camo : 1; o.mats.forEach((m, i) => m.color.copy(o.matBase[i]).multiply(new THREE.Color(lerp(1, 0.86, c), lerp(1, 0.88, c), lerp(1, 0.94, c))));
}
const goatHead = (o, z = 0.2, y = 0) => deerHead(o, z, y), goatBody = (o, z = 0, y = 0) => deerBody(o, z, y);
const goatHoof = (o, i) => { o.root.updateMatrixWorld(true); return o.legs[i].hoof.getWorldPosition(V(0, 0, 0)); };
const hornTip = (o, i) => { o.root.updateMatrixWorld(true); const h = o.horns[i]; const pa = h.geometry.attributes.position, d = h.geometry.morphAttributes.position[0]; const k = pa.count - 1; const inf = h.morphTargetInfluences[0]; return h.localToWorld(V(pa.getX(k) + d.getX(k) * inf, pa.getY(k) + d.getY(k) * inf, pa.getZ(k) + d.getZ(k) * inf)); };
// ---------- Hochgebirge: Felswand mit Vorsprüngen, Geröll, Eichenwald, Schnee ----------
const SNOW = { value: 0 };
function snowify(m, thr = 0.45, U = SNOW) { m.onBeforeCompile = sh => { sh.uniforms.uSnow = U;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWN;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow; varying vec3 vWN;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.94, 0.98), uSnow * smoothstep(${thr.toFixed(2)}, ${(thr + 0.25).toFixed(2)}, vWN.y));`); };
  m.customProgramCacheKey = () => 'snow' + thr + (U === SNOW ? '' : 'c'); return m; }
const alpTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#7a7458'; g.fillRect(0, 0, w, h); const r = rng(23);
  for (let i = 0; i < 2400; i++) { const x = r() * w, y = r() * h, rr = 5 + r() * 30; const c = r(); g.fillStyle = c < 0.35 ? 'rgba(100,110,60,0.3)' : c < 0.65 ? 'rgba(140,130,110,0.3)' : c < 0.85 ? 'rgba(90,80,70,0.25)' : 'rgba(160,150,130,0.25)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '50,45,35' : '200,195,180'},0.35)`; g.fillRect(r() * w, r() * h, 2, 2); } }, 80);
const grnd = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), snowify(new THREE.MeshStandardMaterial({ color: 0xffffff, map: alpTex, roughness: 1 }), 0.3)); grnd.rotation.x = -Math.PI / 2; grnd.receiveShadow = true; garden.add(grnd);
const rockM = snowify(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: wrinkTex, bumpScale: 3 }), 0.5);
function rockGeo(seed, det = 3) { const g = new THREE.IcosahedronGeometry(1, det); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = fbm(v.x * 1.6 + seed, v.y * 1.6, v.z * 1.6, 4); v.multiplyScalar(0.75 + 0.5 * n); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
  return paintN(g, (c, x, y, z, nx, ny) => { const n = fbm(x * 3 + seed, y * 3, z * 3, 3); c.set(0x8e867a).lerp(new THREE.Color(0x5e564c), clamp(n * 1.4 - 0.3)); }); }
// Felswand (z ≈ -6, oben zurückgeneigt)
const WZ = y => -6 - y * 0.12;
const wall = (() => { const g = new THREE.PlaneGeometry(110, 48, 220, 96); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i) + 22; const n = fbm(x * 0.12, yy * 0.12, 2, 5), n2 = fbm(x * 0.6, yy * 0.6, 5, 3); const terr = 0.6 * Math.sin(yy * 1.1 + n * 3);
    p.setXYZ(i, x, yy, WZ(yy) + (n - 0.5) * 3.2 + (n2 - 0.5) * 0.6 + terr * 0.5 - Math.max(0, Math.abs(x) - 30) * 0.3); } g.computeVertexNormals();
  paintN(g, (c, x, y, z, nx, ny) => { const n = fbm(x * 0.3, y * 0.3, 1, 4); c.set(0x8a8276).lerp(new THREE.Color(0x5a524a), clamp(n * 1.5 - 0.3)).lerp(new THREE.Color(0xa09482), clamp(fbm(x * 0.05, y * 0.2, 9, 2) - 0.45)); });
  const m = new THREE.Mesh(g, rockM); m.castShadow = m.receiveShadow = true; garden.add(m); return m; })();
// Felsvorsprünge (Oberkante = y)
const LED = [{ x: -3, y: 6, w: 7, d: 1.4 }, { x: 4.5, y: 9.5, w: 6, d: 1.1 }, { x: -7, y: 12.5, w: 5, d: 0.9 }, { x: 1, y: 15, w: 5, d: 0.75 }];
LED.forEach((L, i) => { const g = new THREE.BoxGeometry(L.w, 1.2, L.d + 1.2, 40, 6, 10); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); const n = fbm(x * 0.8 + i * 7, y * 0.8, z * 0.8, 3); p.setXYZ(k, x * (1 - 0.15 * Math.max(0, -y)), y < 0 ? y - 0.6 * (1 - Math.abs(x) / L.w * 2) : y + (n - 0.5) * 0.1, z + (n - 0.5) * 0.25); } g.computeVertexNormals();
  paintN(g, (c, x, y, z) => { const n = fbm(x + i, y, z, 3); c.set(0x8a8276).lerp(new THREE.Color(0x60584e), clamp(n * 1.5 - 0.3)); });
  const m = new THREE.Mesh(g, rockM); m.position.set(L.x, L.y - 0.6, WZ(L.y) + (L.d + 1.2) / 2 - 0.9); m.castShadow = m.receiveShadow = true; garden.add(m); L.z = WZ(L.y) + L.d / 2 - 0.2 + 0.25; });
const ledgeP = (i, u = 0.5) => { const L = LED[i]; return V(L.x + (u - 0.5) * L.w * 0.8, L.y, L.z); };
// Geröll + Felsplattform (Kampfplatz)
const PLAT = V(-12, 2.2, 7);
{ const pg = rockGeo(3.3, 4); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.95) { p.setY(i, 0.95 + (y - 0.95) * 0.04); } } pg.computeVertexNormals(); } const m = new THREE.Mesh(pg, rockM); m.position.set(PLAT.x, 0.2, PLAT.z); m.scale.set(4.6, 2.1, 3.6); m.castShadow = m.receiveShadow = true; garden.add(m);
  const r = rng(5); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 80, z = -5.5 + Math.pow(r(), 2) * 5; if (Math.hypot(x - PLAT.x, z - PLAT.z) < 6) continue; const m2 = new THREE.Mesh(rockGeo(i * 1.7, 2), rockM); const s = 0.12 + Math.pow(r(), 3) * 1.1; m2.position.set(x, s * 0.3, z); m2.scale.set(s, s * 0.7, s); m2.rotation.y = r() * 6; m2.castShadow = m2.receiveShadow = true; garden.add(m2); } }
// Bergwiese: Grasbüschel (im Winter aus)
const AGR = (() => { const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.015, 0, 0, 0.015, 0, 0, -0.01, 0.12, 0.02, 0.01, 0.12, 0.02, 0.0, 0.24, 0.05], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 40000, im = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 }), N); const r = rng(8), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (let i = 0; i < N; i++) { const x = (r() - 0.5) * 90, z = -4 + Math.pow(r(), 1.3) * 45; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.5)); const s = 0.6 + r() * 1.2; m4.compose(V(x, 0, z), q, V(s, s * (0.6 + r() * 0.8), s)); im.setMatrixAt(i, m4); c.setHSL(0.18 + r() * 0.08, 0.35, 0.28 + r() * 0.16); im.setColorAt(i, c); }
  im.receiveShadow = true; garden.add(im); return im; })();
// Wald: Steineichen (schiefe Stämme) und Kiefern, östlich
const FX = V(48, 0, 10);
const oakLeaf = snowify(new THREE.MeshStandardMaterial({ color: 0x3e5a2a, roughness: 0.9, flatShading: true }), 0.55), barkM = snowify(new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 }), 0.6), pineM = snowify(new THREE.MeshStandardMaterial({ color: 0x2a4a2a, roughness: 0.9, flatShading: true }), 0.5);
function oak(x, z, s, r, lean = 0, yaw = 0) { const g = grp(garden, x, 0, z); g.scale.setScalar(s); g.rotation.y = yaw; const top = V(lean * 3.2, lean ? 3.6 : 4.2, 0);
  mk(sweep([V(0, 0, 0), V(lean * 1.0, 1.2, 0.05), V(lean * 2.2, 2.6, -0.05), top], u => [0.32 * (1 - 0.45 * u), 0.3 * (1 - 0.45 * u)], 14, 10), barkM, g);
  for (const [bx, bz, by] of [[1, 0.4, 1], [-0.9, -0.3, 1.2], [0.2, 1, 0.9]]) mk(sweep([top, top.clone().add(V(bx * 0.6, by * 0.6, bz * 0.6)), top.clone().add(V(bx * 1.3, by * 1.0, bz * 1.3))], u => [0.14 * (1 - 0.6 * u), 0.14 * (1 - 0.6 * u)], 8, 6), barkM, g);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + r(), d = 0.8 + r() * 1.3; const c = mk(new THREE.IcosahedronGeometry(1, 1), oakLeaf, g); c.position.copy(top).add(V(Math.cos(a) * d, 0.8 + r() * 0.9, Math.sin(a) * d)); c.scale.setScalar(0.9 + r() * 0.6); }
  return { g, top: top.clone().multiplyScalar(s) }; }
const TREE0 = V(44, 0, 12); const oak0 = oak(TREE0.x, TREE0.z, 1.25, rng(70), 1, 0); // schiefe Eiche zum Hochklettern (neigt nach +x)
{ const r = rng(71); for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = 7 + Math.pow(r(), 0.6) * 60; const x = FX.x + Math.cos(a) * d, z = FX.z + Math.sin(a) * d * 0.7; if (Math.hypot(x - TREE0.x, z - TREE0.z) < 6 || x < 30) continue;
    if (r() < 0.55) oak(x, z, 0.9 + r() * 0.6, r, (r() - 0.5) * 0.5, r() * 6); else { const h = 6 + r() * 8; const t = mk(new THREE.ConeGeometry(h * 0.28, h, 8), pineM, garden); t.position.set(x, h / 2 + 1.2, z); const tr = mk(new THREE.CylinderGeometry(0.15, 0.25, 2.4, 6), barkM, garden); tr.position.set(x, 1.2, z); } } }
{ const r = rng(72); for (let i = 0; i < 25; i++) { const m = new THREE.Mesh(rockGeo(i * 2.3, 3), rockM); const s = 0.6 + r() * 1.6; m.position.set(FX.x - 14 + r() * 26, s * 0.35, FX.z - 6 + r() * 16); m.scale.set(s * 1.3, s * 0.8, s); m.castShadow = m.receiveShadow = true; garden.add(m); } }
// Ferne Gipfel (Karakorum-artig, mit Schnee)
{ const r = rng(12); const pm = snowify(new THREE.MeshStandardMaterial({ color: 0x8a8e98, roughness: 1, flatShading: true }), 0.35, { value: 1 });
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + r() * 0.15, d = 380 + r() * 300, h = 140 + r() * 220; const g = new THREE.ConeGeometry(h * 0.6, h, 6, 4); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k); if (y < h / 2 - 1) { p.setX(k, p.getX(k) * (0.85 + r() * 0.3)); p.setZ(k, p.getZ(k) * (0.85 + r() * 0.3)); } } g.computeVertexNormals();
    const c = mk(g, pm, garden, false); c.position.set(Math.cos(a) * d, h / 2 - 8, Math.sin(a) * d); c.rotation.y = r() * 3; }
  const cm2 = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x404448, flatShading: true }); for (let i = 0; i < 18; i++) { const a = r() * 6.283, d = 200 + r() * 300; const g = grp(garden, Math.cos(a) * d, 70 + r() * 60, Math.sin(a) * d); g.scale.setScalar(8 + r() * 8); for (let k = 0; k < 6; k++) { const c = mk(new THREE.IcosahedronGeometry(1, 1), cm2, g, false); c.position.set((r() - 0.5) * 3, r() * 0.5, (r() - 0.5) * 1.5); c.scale.setScalar(0.7 + r() * 0.6); c.scale.y *= 0.6; } } }
// Peaks mit Schnee: eigenes Material (immer verschneit)
// Schneefall (Bildschirm-Overlay)
function snowfall(T, k) { if (k <= 0) return; const r = rng(99); for (let i = 0; i < 160; i++) { const x0 = r() * 1080, sp = 60 + r() * 120, sz = 3 + r() * 6; const y = ((r() * 1920 + T * sp) % 2000) - 40; const x = x0 + Math.sin(T * 0.8 + i) * 30; svg.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${sz.toFixed(1)}" fill="#fff" opacity="${(0.85 * k).toFixed(2)}"/>`); } }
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
const GS = 1.45, FS = 1.15;
const me = makeGoat('mark'), riv = makeGoat('mark'), fems = [makeGoat('fem'), makeGoat('fem'), makeGoat('fem')], leo = makeCarn('leo');
const PLAIN = { horn: 0, mane: 0, hoof: 0, camo: 0, s: GS }, FULL = { horn: 1, mane: 1, hoof: 1, camo: 1, s: GS, hornL: 1.25 };
function hideAll() { [me, riv, ...fems].forEach(o => poseGoat(o, { vis: false })); poseCarn(leo, { vis: false }); }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day', snow = 0) { mood(md); ground.visible = false; sky.visible = true; world.visible = true; GRASS.visible = false; scene.background = null; scene.fog.near = 60; scene.fog.far = 900; hideAll(); SNOW.value = snow; AGR.visible = snow < 0.3; }
const GP = (o, opt) => poseGoat(o, Object.assign({ T: GT }, opt));
function walkG(o, a, b, k, opts = {}, stride = 0.3, gait = 'walk') { const p = a.clone().lerp(b, clamp(k)); const s = opts.s || 1; const dist = a.distanceTo(b) * clamp(k) / s; GP(o, Object.assign({ pos: p, yaw: yawTo(a, b), walk: dist / stepDist(stride, gait), stride: k > 0 && k < 1 ? stride : 0, gait }, opts)); return p; }
// Sprung von a nach b (u 0..1), Bogenhöhe h
function hopG(o, a, b, u, h, opts = {}) { const p = a.clone().lerp(b, ease(u)); p.y += Math.sin(Math.PI * clamp(u)) * h; GP(o, Object.assign({ pos: p, yaw: opts.yaw !== undefined ? opts.yaw : yawTo(a, b), jump: u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0, pitch: (b.y - a.y > 0 ? -0.4 : 0.3) * Math.sin(Math.PI * clamp(u)) }, opts)); return p; }
const TRUNK = new THREE.CatmullRomCurve3([V(0, 0, 0), V(1.0, 1.2, 0.05), V(2.2, 2.6, -0.05), V(3.2, 3.6, 0)].map(v => v.multiplyScalar(1.25).add(TREE0)));
function tug(x, y, v, k) { if (k <= 0) return; const s = back(k); svg.push(`<g transform="translate(${x},${y}) scale(${s})"><rect x="-300" y="-26" width="600" height="52" rx="18" fill="#111c" stroke="#000" stroke-width="7"/><rect x="${(-292).toFixed(0)}" y="-18" width="${(584 * clamp(v)).toFixed(0)}" height="36" rx="12" fill="#3ddc84"/><rect x="${(-292 + 584 * clamp(v)).toFixed(0)}" y="-18" width="${(584 * (1 - clamp(v))).toFixed(0)}" height="36" rx="12" fill="#e8483b"/><line x1="0" y1="-40" x2="0" y2="40" stroke="#fff" stroke-width="6"/></g>`); }
const shots = [
  // 0: normale Ziege rutscht an der Felswand ab
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; const A = ledgeP(0, 0.35), B = ledgeP(1, 0.25); sunAt2(A, 10); const tJ = WP(0, 'schritt') - 0.5; const u = clamp((T - tJ) / 0.9);
    if (T < tJ) GP(me, Object.assign({}, PLAIN, { pos: A, yaw: Math.PI / 2 + 0.3, neck: -1.0, head: 1.0, headY: -0.3 + 0.2 * Math.sin(T * 0.8) }));
    else if (u < 0.55) hopG(me, A, B, u / 0.55 * 0.6, 1.8, Object.assign({}, PLAIN));
    else { const v = clamp((u - 0.55) / 0.45); const P = A.clone().lerp(B, 0.6 * ease(1 - v * 0.0)); const top = A.clone().lerp(B, 0.6); top.y += Math.sin(Math.PI * 0.6) * 1.8; const p = top.clone().lerp(A.clone().add(V(0.4, 0, 0)), easeOut(v)); GP(me, Object.assign({}, PLAIN, { pos: p, yaw: Math.PI / 2 + 0.2 * Math.sin(T * 20) * (1 - v), pitch: 0.4 * (1 - v), roll: 0.25 * Math.sin(T * 14) * (1 - v), jump: 0.6 * (1 - v), neck: -0.6, head: 0.8 })); }
    const k = ease(clamp((T - S[0].start) / 8)); cm(A.clone().add(V(lerp(-0.6, 1.2, k), lerp(0.8, 1.8, k), lerp(6, 9.5, k))), A.clone().add(V(lerp(-0.6, 1.2, k), lerp(0.9, 2.0, k), 0)), 42, T);
    chip('🐐 ZIEGE', 540, 470, kk(T, 0, 'ziege'), '#9aa4b0'); chip('🏔️ HOCHGEBIRGE', 540, 560, kk(T, 0, 'hochgebirge'), '#9aa4b0'); chip('🌿 GRÜN NUR AN FELSWÄNDEN', 540, 650, kk(T, 0, 'grün'), '#f3c63f'); icon(false, 540, 1340, kk(T, 0, 'abrutschen')); },
  // 1: Kletterhufe – weicher Kern, harter Rand, gespreizt – dann klettern
  (T) => { stage(1, T); const tH = WP(1, 'hufe'), tR = WP(1, 'rand'), tS = WP(1, 'spreizen'), tK = WP(1, 'klammern'); const hf = ease(clamp((T - tH) / (tR - tH + 0.5))); const A = ledgeP(0, 0.35), B = ledgeP(1, 0.25), C2 = ledgeP(2, 0.6); sunAt2(A, 12);
    const u1 = clamp((T - tS) / 0.9), u2 = clamp((T - tK + 0.2) / 0.9); const o = Object.assign({}, PLAIN, { hoof: hf });
    if (u1 <= 0) GP(me, Object.assign(o, { pos: A, yaw: Math.PI / 2 + 0.3, neck: -0.9, head: 1.1 })); else if (u2 <= 0) { if (u1 < 1) hopG(me, A, B, u1, 1.0, o); else GP(me, Object.assign(o, { pos: B, yaw: yawTo(B, C2), neck: -1.0, head: 1.0 })); } else hopG(me, B, C2, u2, 1.0, o);
    const close = 1 - ease(clamp((T - tS + 0.3) / 0.8)); const h = goatHoof(me, 0); const far = V(-1, 9, 15), farL = V(0, 9.5, WZ(9));
    if (close > 0.01) cm(h.clone().add(V(1.8, 0.7, 2.2)).lerp(far, 1 - close), h.clone().add(V(0, 0.35, 0)).lerp(farL, 1 - close), 32, T, 0.03); else cm(far, farL, 42, T);
    chip('🧽 WEICHER KERN', 540, 470, kk(T, 1, 'kern'), '#2fbf5b'); chip('🪨 HARTER RAND', 540, 560, kk(T, 1, 'rand'), '#2fbf5b'); chip('✌️ GESPREIZT WIE FINGER', 540, 650, kk(T, 1, 'finger'), '#2fbf5b');
    if (close > 0.5) for (const i of [0, 1]) ring(goatHoof(me, i).add(V(0, 0.03, 0)), kk(T, 1, 'kern'), '#ffe14a', 40); icon(true, 540, 1340, kk(T, 1, 'klammern')); },
  // 2: Winter – meterhoher Schnee, kein Grashalm
  (T) => { stage(2, T, 'dawn', ease(clamp((T - S[2].start + 0.3) / 1.6))); const P = PLAT.clone().add(V(4, -2.2, 5)); sunAt2(P, 10); snowfall(T, SNOW.value);
    GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: P, yaw: 1.1, neck: 0.3, head: 1.3, headY: 0.3 * Math.sin(T * 2), feet: [V(0, 0.05 * Math.max(0, Math.sin(T * 6)), 0.05), null, null, null] }));
    cm(P.clone().add(V(-3.5, 2.0, 6)), P.clone().add(V(0, 0.6, 0)), 42, T);
    chip('❄️ METERHOHER SCHNEE', 540, 470, kk(T, 2, 'schnee'), '#9ad0ff'); chip('🌱 KEIN EINZIGER GRASHALM', 540, 560, kk(T, 2, 'grashalm'), '#e8483b'); icon(false, 540, 1340, kk(T, 2, 'grashalm')); },
  // 3: hinunter in den Wald, auf die schiefe Eiche, Blätter in 5 m Höhe
  (T) => { stage(3, T, 'dawn', 0.7); snowfall(T, 0.5); sunAt2(TREE0, 12); const tE = WP(3, 'eichen'), tB = WP(3, 'blätter'); const u = ease(clamp((T - tE + 0.3) / (tB - tE + 0.2)));
    const start = TREE0.clone().add(V(-5, 0, 3));
    if (T < tE - 0.3) walkG(me, start.clone().add(V(-3, 0, 2)), start, clamp((T - S[3].start) / (tE - 0.3 - S[3].start)), Object.assign({}, PLAIN, { hoof: 1 }), 0.32);
    else if (u <= 0) GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: start, yaw: yawTo(start, TREE0) }));
    else { const a0 = TRUNK.getPointAt(Math.min(0.9, u * 0.9)), a1 = TRUNK.getPointAt(Math.min(0.92, u * 0.9 + 0.02)); const sl = Math.atan2(a1.y - a0.y, Math.hypot(a1.x - a0.x, a1.z - a0.z)) * (u < 0.98 ? 1 : 0.3);
      const pre = clamp(u * 8); const p = start.clone().lerp(a0.clone().add(V(0, 0.32, 0)), pre); const fo = Math.tan(sl) * 0.33;
      GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: p, yaw: Math.PI / 2, pitch: -sl, walk: u * 6, stride: u < 0.98 ? 0.22 : 0, feet: [V(0, fo, 0), V(0, fo, 0), V(0, -fo, 0), V(0, -fo, 0)], neck: u > 0.97 ? -1.4 : -0.8, head: u > 0.97 ? 0.4 + 0.15 * Math.sin(T * 5) : 1.0 })); }
    const top = TRUNK.getPointAt(0.9); const k = ease(clamp((T - tE) / 2)); cm(TREE0.clone().add(V(lerp(-4, 1, k), lerp(2.5, 4.5, k), lerp(11, 12, k))), TREE0.clone().add(V(lerp(-2.5, 2.5, k), lerp(1.2, 3.6, k), 0)), 44, T);
    chip('🌲 RUNTER IN DEN WALD', 540, 470, kk(T, 3, 'wälder'), '#2fbf5b'); chip('🌳 KLETTERT AUF BÄUME', 540, 560, kk(T, 3, 'eichen'), '#2fbf5b'); chip('📏 5 METER HOCH', 540, 650, kk(T, 3, 'fünf'), '#2fbf5b');
    measureV(V(top.x + 1.2, 0, top.z), V(top.x + 1.2, top.y + 0.6, top.z), kk(T, 3, 'fünf', 0.6), '5 M'); },
  // 4: Schneeleopard schleicht durch den Wald
  (T) => { stage(4, T, 'dawn', 0.5); const t0 = S[4].start; const k = (T - t0) / (S[4].end - t0 + 0.5); const L0 = FX.clone().add(V(-9, 0, 14)), L1 = FX.clone().add(V(-4, 0, 13)); sunAt2(L1, 12);
    const p = L0.clone().lerp(L1, k); poseCarn(leo, { pos: p, yaw: yawTo(L0, L1), walk: L0.distanceTo(L1) * k / stepDist(0.22), stride: 0.22, crouch: 0.45, neck: -0.05, head: 0.15, ear: -0.3, tailUp: 0.1, T, s: 1.1 });
    GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: FX.clone().add(V(4, 0, 9)), yaw: -2.0, neck: 0.3, head: 1.3, headY: 0.2 * Math.sin(T) }));
    cm(p.clone().add(V(1.0, 0.7, 4.2)), p.clone().add(V(0.3, 0.4, 0)), 44, T, 0.03);
    chip('🐆 SCHNEELEOPARD', 540, 470, kk(T, 4, 'schneeleopard'), '#e8483b'); chip('🤫 FAST LAUTLOS', 540, 560, kk(T, 4, 'lautlos'), '#e8483b'); },
  // 5: Fell wird steingrau – stillstehen – zu spät für ihn
  (T) => { stage(5, T, 'day', 0.3); const tF = WP(5, 'fell'), tS = WP(5, 'stein'), tSp = WP(5, 'spät'); const cam0 = ease(clamp((T - tF) / (tS - tF + 0.4))); const P = V(-26, 0, 4); sunAt2(P, 12);
    const flee = clamp((T - tSp + 0.1) / 0.8); const A = P, B = ledgeP(0, 0.15);
    if (flee <= 0) GP(me, Object.assign({}, PLAIN, { hoof: 1, camo: cam0, pos: P, yaw: 0.4, neck: -0.9, head: 1.1 })); else hopG(me, A, B, flee, 2.5, Object.assign({}, PLAIN, { hoof: 1, camo: 1 }));
    const L0 = P.clone().add(V(-7, 0, 4)), L1 = P.clone().add(V(3, 0, 2.5)); const k = clamp((T - S[5].start) / (tSp - S[5].start + 0.5)); const lp = L0.clone().lerp(L1, k); const look = clamp((T - tSp + 0.2) / 0.4);
    poseCarn(leo, { pos: lp, yaw: yawTo(L0, L1) - look * 1.2, walk: L0.distanceTo(L1) * k / stepDist(0.22), stride: look > 0.5 ? 0 : 0.22, crouch: 0.3 * (1 - look), neck: -0.1 - 0.4 * look, head: 0.2, headY: -0.8 * look, ear: 0.5 * look, T, s: 1.1 });
    cm(P.clone().add(V(1.5, 2.2, 9.5)), P.clone().add(V(-0.5, 1.2 + 2 * flee, -0.5)), 44, T);
    chip('🪨 FELL WIE STEIN', 540, 470, kk(T, 5, 'stein'), '#2fbf5b'); chip('🧍 EINFACH STILLSTEHEN', 540, 560, kk(T, 5, 'stillstehst'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 5, 'spät')); },
  // 6: Herbst – Rivale stößt dich vom Vorsprung
  (T) => { stage(6, T, 'dawn'); sunAt2(PLAT, 12); const tP = WP(6, 'stoßen'), tF = WP(6, 'felsvorsprung'); const push = clamp((T - tP) / (tF - tP + 0.6));
    const E = PLAT.clone().add(V(2.4, 0, 0.8)); const R0 = PLAT.clone().add(V(-2.5, 0, -0.5)); const fall = E.clone().add(V(3.2, -2.2, 0.8));
    if (push <= 0) GP(me, Object.assign({}, PLAIN, { hoof: 1, pos: E, yaw: -Math.PI / 2 + 0.2, neck: -0.7, head: 1.0 })); else hopG(me, E, fall, push, 0.6, Object.assign({}, PLAIN, { hoof: 1, yaw: -Math.PI / 2 + 0.2 + 0.8 * push, roll: 0.5 * Math.sin(Math.PI * push) }));
    const rk = clamp((T - S[6].start - 0.5) / (tP - S[6].start)); walkG(riv, R0, E.clone().add(V(-1.4, 0, 0)), rk, Object.assign({}, PLAIN, { neck: -0.2 - 0.4 * clamp(push * 3), head: 1.3 }), 0.3);
    cm(PLAT.clone().add(V(2, 3.4, 10.5)), PLAT.clone().add(V(1.5, 0.2, 0)), 44, T);
    chip('🍂 HERBST', 540, 470, kk(T, 6, 'herbst'), '#f3c63f'); chip('🐐 RIVALEN', 540, 560, kk(T, 6, 'männchen'), '#e8483b'); icon(false, 540, 1340, kk(T, 6, 'felsvorsprung')); },
  // 7: Korkenzieher-Hörner – verhaken statt rammen
  (T) => { stage(7, T, 'dawn'); sunAt2(PLAT, 10); const tH = WP(7, 'hörner'), tK = WP(7, 'korkenziehern'), tB = WP(7, 'beine'), tV = WP(7, 'verhakt'); const hn = ease(clamp((T - tH) / (tK - tH + 0.8))); const hl = lerp(1, 1.25, ease(clamp((T - tB + 0.3) / 0.6)));
    const C0 = PLAT.clone(); const lock = ease(clamp((T - tV + 0.3) / 0.7)); const push = 0.06 * Math.sin(T * 3) * lock;
    GP(me, Object.assign({}, FULL, { mane: 0, horn: hn, hornL: hl, pos: C0.clone().add(V(-lerp(1.6, 0.78, lock) + push, 0, 0)), yaw: Math.PI / 2, neck: lerp(-0.8, 0.15, lock), head: lerp(1.0, 1.5, lock) }));
    GP(riv, Object.assign({}, FULL, { mane: 0, horn: hn, hornL: hl, pos: C0.clone().add(V(lerp(1.6, 0.78, lock) + push, 0, 0)), yaw: -Math.PI / 2, neck: lerp(-0.8, 0.15, lock), head: lerp(1.0, 1.5, lock) }));
    const z = 1 - ease(clamp((T - tV + 0.6) / 0.8)); const hp = goatHead(me, 0.05, 0.1); cm(hp.clone().add(V(0.5, 0.7, 3.8)).lerp(C0.clone().add(V(0, 1.6, 7.5)), 1 - z), hp.clone().lerp(C0.clone().add(V(0, 1.1, 0)), 1 - z), 42, T, 0.03);
    chip('🌀 KORKENZIEHER-HÖRNER', 540, 470, kk(T, 7, 'korkenziehern'), '#2fbf5b'); chip('📏 LÄNGER ALS DEINE BEINE', 540, 560, kk(T, 7, 'beine'), '#2fbf5b'); chip('🔒 VERHAKEN STATT RAMMEN', 540, 650, kk(T, 7, 'rammen'), '#2fbf5b'); },
  // 8: Patt – der Nacken allein reicht nicht
  (T) => { stage(8, T, 'dawn'); sunAt2(PLAT, 10); const C0 = PLAT.clone(); const push = 0.09 * Math.sin(T * 2.2);
    GP(me, Object.assign({}, FULL, { mane: 0, pos: C0.clone().add(V(-0.78 + push, 0, 0)), yaw: Math.PI / 2, neck: 0.15, head: 1.5, feet: [null, null, V(0, 0, -0.08), V(0, 0, -0.08)] }));
    GP(riv, Object.assign({}, FULL, { mane: 0, pos: C0.clone().add(V(0.78 + push, 0, 0)), yaw: -Math.PI / 2, neck: 0.15, head: 1.5, feet: [null, null, V(0, 0, -0.08), V(0, 0, -0.08)] }));
    cm(C0.clone().add(V(-1.5, 1.2, 6)), C0.clone().add(V(0, 0.9, 0)), 42, T);
    chip('💪 NACKEN REICHT NICHT', 540, 470, kk(T, 8, 'nacken'), '#e8483b'); tug(540, 1340, 0.5 + push * 2, kk(T, 8, 'gewinnen')); },
  // 9: Aufrichten und mit über 100 Kilo hineinfallen
  (T) => { stage(9, T, 'dawn'); sunAt2(PLAT, 10); const C0 = PLAT.clone(); const tH = WP(9, 'hinterbeine'), tF = WP(9, 'fallen'); const up = ease(clamp((T - tH + 0.5) / 0.7)), dn = clamp((T - tF + 0.15) / 0.3); const r = up * (1 - ease(dn)); const hit = clamp((T - tF - 0.15) / 0.6);
    GP(me, Object.assign({}, FULL, { mane: 0, pos: C0.clone().add(V(-1.15 + 0.35 * ease(dn), 0, 0)), yaw: Math.PI / 2, rear: r, neck: lerp(-0.6, 0.2, ease(dn)), head: 1.4 }));
    GP(riv, Object.assign({}, FULL, { mane: 0, pos: C0.clone().add(V(0.9 + 0.6 * easeOut(hit), 0, 0)), yaw: -Math.PI / 2, neck: 0.1, head: 1.45, roll: 0.15 * Math.sin(Math.PI * hit) }));
    cm(C0.clone().add(V(-0.3, 1.7, 8.5)), C0.clone().add(V(-0.2, 1.3, 0)), 42, T);
    burst(C0.clone().add(V(0, 1.1, 0)), clamp((T - tF - 0.1) / 0.7), 'KRACH!'); flash(clamp(1 - (T - tF - 0.1) / 0.25) * (T > tF + 0.1 ? 1 : 0), '255,255,255');
    chip('🦵 AUF DIE HINTERBEINE', 540, 470, kk(T, 9, 'hinterbeine'), '#2fbf5b'); chip('⚖️ ÜBER 100 KILO', 540, 560, kk(T, 9, 'kilo'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 9, 'hörner')); },
  // 10: Mähne – die Weibchen sehen den Stärksten
  (T) => { stage(10, T); const P = ledgeP(0, 0.5); sunAt2(P, 14); const mn = ease(clamp((T - WP(10, 'mähne') + 0.2) / 1.2));
    GP(me, Object.assign({}, FULL, { mane: mn, pos: P, yaw: 0.9, neck: -1.1, head: 0.9, headY: -0.3 }));
    fems.forEach((f, i) => GP(f, Object.assign({}, FULL, { s: FS, pos: V(-7 + i * 2.4, 0, 1.2 + (i % 2) * 1.6), yaw: 3.2 - i * 0.25, neck: -1.1, head: 0.9, headY: 0.2 })));
    const k = ease(clamp((T - S[10].start) / 5)); cm(V(lerp(-9, -6, k), lerp(2.5, 3.5, k), lerp(15, 13, k)), V(-3.5, lerp(3.2, 3.8, k), -2), 44, T, 0.02);
    chip('👀 VON WEITEM SICHTBAR', 540, 470, kk(T, 10, 'weitem'), '#2fbf5b'); chip('🦁 LANGE MÄHNE', 540, 560, kk(T, 10, 'mähne'), '#2fbf5b');
    fems.forEach((f, i) => emo('❤️', goatHead(f, 0.1, 0.35), clamp((T - WP(10, 'stärkste') - i * 0.2) / 0.3), 60)); },
  // 11: gibt es wirklich – Pakistan, Afghanistan, Indien – Nationaltier
  (T) => { stage(11, T); const P = ledgeP(2, 0.5); sunAt2(P, 14); GP(me, Object.assign({}, FULL, { pos: P, yaw: 0.6 + 0.2 * Math.sin(T * 0.4), neck: -1.1, head: 0.85, headY: 0.2 }));
    const k = ease(clamp((T - S[11].start) / 6)); cm(P.clone().add(V(lerp(5, 2, k), lerp(1, 1.8, k), lerp(9, 6.5, k))), P.clone().add(V(0, 1.0, 0)), 44, T);
    chip('✅ GIBT ES WIRKLICH', 540, 470, kk(T, 11, 'wirklich'), '#2fbf5b'); chip('🇵🇰 🇦🇫 🇮🇳 HIMALAYA & CO.', 540, 560, kk(T, 11, 'pakistan'), '#2fbf5b'); chip('🏅 NATIONALTIER PAKISTANS', 540, 650, kk(T, 11, 'nationaltier'), '#f3c63f'); },
  // 12: Hörner bis 1,5 m – Name „Schlangenfresser“ – frisst nur Pflanzen
  (T) => { stage(12, T); const P = V(-4, 0, 6); sunAt2(P, 10); const eat = clamp((T - WP(12, 'pflanzen') + 0.6) / 0.5);
    GP(me, Object.assign({}, FULL, { pos: P, yaw: Math.PI / 2, neck: lerp(-1.1, 0.4, eat), head: lerp(0.8, 1.3, eat), headY: 0.1 * Math.sin(T * 4) * eat }));
    cm(P.clone().add(V(0.9, 1.5, 6.8)), P.clone().add(V(0.8, 1.2, 0)), 44, T);
    const b = goatHead(me, 0.0, 0.08), t = hornTip(me, 1); measureV(b, t, kk(T, 12, 'eineinhalb', 0.6), '1,5 M');
    chip('📜 PERSISCH', 540, 470, kk(T, 12, 'persischen'), '#f3c63f'); chip('🐍 „SCHLANGENFRESSER“', 540, 560, kk(T, 12, 'schlangenfresser'), '#f3c63f'); chip('🌿 FRISST NUR PFLANZEN', 540, 650, kk(T, 12, 'pflanzen'), '#2fbf5b'); },
  // 13: Held bei Sonnenuntergang
  (T) => { stage(13, T, 'dusk'); const P = ledgeP(1, 0.55); sunAt2(P, 14); const tG = WP(13, 'gebaut');
    GP(me, Object.assign({}, FULL, { pos: P, yaw: 0.5, neck: -1.2, head: 0.8, headY: 0.25 }));
    const u = ease(clamp((T - S[13].start) / 4)); cm(P.clone().add(V(lerp(4, 3, u), lerp(-0.5, 0.3, u), lerp(7, 5.5, u))), P.clone().add(V(0, 1.1, 0)), 44, T, 0.04);
    chip('🧗 KLETTERHUFE', 540, 470, clamp((T - S[13].start - 0.1) / 0.3)); chip('🌀 KORKENZIEHER-HÖRNER', 540, 560, clamp((T - S[13].start - 0.4) / 0.3)); chip('🦁 MÄHNE', 540, 650, clamp((T - S[13].start - 0.7) / 0.3));
    title('MARKHOR', 380, kk(T, 13, 'markhor'), 120); cta.style.display = T > tG + 0.4 ? 'block' : 'none'; },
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
window.__ = { V, scene, camera, cam, cm, poseGoat, poseCarn, me, riv, fems, leo, LED, ledgeP, PLAT, TREE0, FX, SNOW, AGR, goatHoof, goatHead, hornTip, mood, sunAt2, stage, PLAIN, FULL };
