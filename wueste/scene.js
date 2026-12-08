// "Wenn … du einen Wüstenelefanten baust" – komplett prozedurale 3D-Szene (Three.js)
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
const eyeM = new THREE.MeshPhysicalMaterial({ color: 0x8a4a10, roughness: 0.05, clearcoat: 1, emissive: 0x2a1000 }), pupilM = new THREE.MeshBasicMaterial({ color: 0x050403 }), glintM = new THREE.MeshBasicMaterial({ color: 0xffffff });
const padG = new THREE.SphereGeometry(1, 12, 8);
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

// ---------- Wüstenelefant: Falten, Sand/Schlamm, Hitze, Ohren mit Adern, breite Füße ----------
const crackTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, w, h); const r = rng(44);
  for (let i = 0; i < 1500; i++) { let x = r() * w, y = r() * h; g.strokeStyle = `rgba(20,20,20,${0.5 + r() * 0.5})`; g.lineWidth = 1 + r() * 2.5; g.beginPath(); g.moveTo(x, y); const a0 = r() * 6.3; for (let k = 0; k < 5; k++) { const a = a0 + (r() - 0.5) * 1.6; x += Math.cos(a) * (8 + r() * 18); y += Math.sin(a) * (8 + r() * 18); g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 90; i++) { const y = r() * h; g.strokeStyle = 'rgba(30,30,30,0.35)'; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 6 + (r() - 0.5) * 6); g.stroke(); } }, 3);
const veinTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const r = rng(45);
  const br = (x, y, a, l, wd, d) => { if (d > 6 || l < 6) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.strokeStyle = '#ff3020'; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + (r() - 0.5) * l * 0.4, (y + y2) / 2 + (r() - 0.5) * l * 0.4, x2, y2); g.stroke(); br(x2, y2, a + 0.4 + r() * 0.3, l * 0.75, wd * 0.72, d + 1); br(x2, y2, a - 0.4 - r() * 0.3, l * 0.72, wd * 0.72, d + 1); };
  for (let k = 0; k < 4; k++) br(w * 0.08, h * (0.3 + k * 0.15), -0.6 + k * 0.4, 110, 9, 0); });
veinTex.wrapS = veinTex.wrapT = THREE.ClampToEdgeWrapping; veinTex.repeat.set(0.42, 0.42); veinTex.offset.set(0.0, 0.52);
const C_MUD = new THREE.Color(1.28, 0.86, 0.62), C_ONE = new THREE.Color(1, 1, 1), C_FOREST = new THREE.Color(0.78, 0.8, 0.84);
function makeE(sc = 1) { const o = makeEle(sc); o.skin = elSkinM.clone(); o.skin.bumpMap = crackTex; o.earM = elSkinM.clone(); o.earM.emissiveMap = veinTex; o.earM.emissive = new THREE.Color(0xff2a10);
  o.root.traverse(m => { if (m.isMesh && m.material === elSkinM) m.material = o.skin; }); o.ears.forEach(e => e.children.forEach(m => { m.material = o.earM; }));
  o.pads = o.legs.map(L => { const p = mk(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 24), nailM, L.l); p.position.y = -0.84; p.material = new THREE.MeshStandardMaterial({ color: 0x6a6058, roughness: 1 }); return p; }); return o; }
// zusätzlich: wr (Falten 0..1), mud (Sand/Schlamm 0..1), heat (Glühen 0..1), earS (Ohrgröße), vein (Adern 0..1), foot (breit 0..1), forest (Waldelefant-Färbung)
function poseE(o, p = {}) { poseEle(o, p); if (!o.root.visible) return; const wr = p.wr !== undefined ? p.wr : 1, mud = p.mud || 0, heat = p.heat || 0;
  o.skin.bumpScale = lerp(0.4, 5.5, wr); o.skin.color.copy(C_ONE).lerp(C_FOREST, p.forest || 0).lerp(C_MUD, mud); o.skin.emissive.setRGB(0.32 * heat, 0.04 * heat, 0); o.earM.bumpScale = o.skin.bumpScale * 0.6; o.earM.color.copy(o.skin.color);
  o.earM.emissiveIntensity = (p.vein || 0) * (0.9 + 0.2 * Math.sin(GT * 6)) + heat * 0.3; if (!(p.vein > 0) && !(heat > 0)) o.earM.emissiveIntensity = 0;
  const es = p.earS !== undefined ? p.earS : 1.25; o.ears.forEach(e => e.scale.set(1, es, es));
  const f = p.foot !== undefined ? p.foot : 1; o.pads.forEach(pd => pd.scale.set(lerp(0.9, 1.35, f), 1, lerp(0.9, 1.35, f))); }
const eleTrunkTip = o => { o.root.updateMatrixWorld(true); return o.trunkTip.getWorldPosition(V(0, 0, 0)); };
const eleFoot = (o, i) => { o.root.updateMatrixWorld(true); return o.pads[i].getWorldPosition(V(0, 0, 0)); };
const eleEar = (o, i) => { o.root.updateMatrixWorld(true); return o.ears[i].localToWorld(V(0, -0.3, -0.6)); };
// ---------- Reh ----------
const BODY = [[-0.5, 0.03, 0.001, 0.001, 0.001], [-0.47, 0.04, 0.075, 0.08, 0.09], [-0.4, 0.035, 0.125, 0.13, 0.15], [-0.3, 0.02, 0.145, 0.15, 0.17], [-0.15, 0.0, 0.14, 0.14, 0.16], [0.0, -0.01, 0.138, 0.13, 0.16], [0.15, 0.0, 0.142, 0.14, 0.18], [0.28, 0.02, 0.138, 0.15, 0.19], [0.38, 0.05, 0.112, 0.14, 0.16], [0.45, 0.08, 0.075, 0.1, 0.11], [0.48, 0.09, 0.001, 0.001, 0.001]];
const NECK = [[-0.08, 0, 0.001, 0.001, 0.001], [-0.04, 0, 0.085, 0.09, 0.115], [0.1, 0, 0.066, 0.07, 0.085], [0.24, 0, 0.054, 0.055, 0.062], [0.34, 0, 0.05, 0.05, 0.055], [0.37, 0, 0.001, 0.001, 0.001]];
const HEAD = [[-0.045, 0.005, 0.001, 0.001, 0.001], [-0.02, 0.01, 0.05, 0.056, 0.05], [0.04, 0.012, 0.061, 0.062, 0.052], [0.1, 0.0, 0.048, 0.047, 0.042], [0.16, -0.016, 0.034, 0.034, 0.032], [0.205, -0.026, 0.027, 0.027, 0.025], [0.228, -0.03, 0.02, 0.02, 0.019], [0.236, -0.03, 0.001, 0.001, 0.001]];
const PAL = { zebra: { back: 0xf2f0ea, side: 0xf2f0ea, belly: 0xf2f0ea }, oryx: { back: 0xa89a88, side: 0xbcae9a, belly: 0xf2eee6 }, mark: { back: 0x6a5c4c, side: 0x9a8a72, belly: 0xe0d8c8 }, fem: { back: 0x7a5a3a, side: 0xa8845a, belly: 0xdccfb4 }, doe: { back: 0x7a4426, side: 0xa65e33, belly: 0xdcc8a8 }, buck: { back: 0x6e3c22, side: 0x9a5530, belly: 0xd8c4a2 }, fawn: { back: 0x8a4a24, side: 0xb06a34, belly: 0xe0cca8 } };
const C_WHITE = new THREE.Color(0xf4eee2), C_BLACK = new THREE.Color(0x141010), C_FACE = new THREE.Color(0x7a5a40);
const deerEyeM = new THREE.MeshPhysicalMaterial({ color: 0x0c0806, roughness: 0.05, clearcoat: 1 }), deerNoseM = new THREE.MeshPhysicalMaterial({ color: 0x141010, roughness: 0.3, clearcoat: 0.6 }), hoofM = M(0x1a1612, { roughness: 0.5 }), antM = M(0x7a6248, { roughness: 0.75, bumpMap: scaleTex, bumpScale: 1.5 }), antTipM = M(0xe8dcc0, { roughness: 0.5 });
function makeDeer(kind = 'doe') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const P = PAL[kind]; const CB = new THREE.Color(P.back), CS = new THREE.Color(P.side), CY = new THREE.Color(P.belly); const spots = kind === 'fawn';
  const coat = (col, x, y, z, nx, ny, nz, yc = 0) => { const n = fbm(x * 9 + 2, y * 9, z * 9, 3); col.copy(CS).lerp(CB, clamp(ny * 1.3 + 0.15 + (n - 0.5) * 0.5)).lerp(CY, clamp(-ny * 1.5 - 0.35)); col.multiplyScalar(0.9 + 0.2 * n); if (kind === 'zebra') { const st = Math.sin(z * 52 + Math.sin(y * 9) * 1.2 + x * 4); if (st > 0.15 && ny > -0.85) col.setRGB(0.07, 0.06, 0.06); } if (kind === 'oryx') { col.lerp(C_BLACK, clamp(1 - Math.abs(ny + 0.35) * 9) * 0.9); } };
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
// ---------- Zebra, Oryx, Vögel (Brunnen-Gäste) ----------
function makeZebra() { const o = makeDeer('zebra'); o.body.children[0].scale.set(1.2, 1.25, 1.0); o.neck.children[0].scale.set(1.4, 1.5, 1.0); o.head.children[0].scale.set(1.15, 1.2, 1.25); o.legs.forEach(L => { L.u.scale.set(1.3, 1, 1.3); L.l.scale.set(1.3, 1, 1.3); L.k.scale.set(1.3, 1, 1.3); });
  const mane = mk(new THREE.BoxGeometry(0.02, 0.06, 0.34), new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 1 }), o.neck); mane.position.set(0, 0.07, 0.16); mane.rotation.x = -0.12; o.ears.forEach(g => g.scale.setScalar(0.8)); return o; }
function makeOryx() { const o = makeDeer('oryx'); o.body.children[0].scale.set(1.2, 1.15, 1.05); o.neck.children[0].scale.set(1.25, 1.2, 0.9); o.ears.forEach(g => g.scale.setScalar(0.75));
  const hm = new THREE.MeshStandardMaterial({ color: 0x1e1a16, roughness: 0.6 }); for (const s of [-1, 1]) { const h = mk(sweep([V(0, 0, 0), V(0, 0.2, -0.12), V(0, 0.42, -0.26), V(0, 0.62, -0.4)], u => [0.014 * (1 - 0.8 * u) + 0.002, 0.014 * (1 - 0.8 * u) + 0.002], 16, 8), hm, o.head); h.position.set(s * 0.025, 0.05, 0.02); h.rotation.z = -s * 0.06; } return o; }
const birdM = new THREE.MeshStandardMaterial({ color: 0x5a4a3e, roughness: 0.8, side: THREE.DoubleSide });
function makeSmallBird() { const g = new THREE.Group(); scene.add(g); const b = mk(new THREE.SphereGeometry(1, 12, 8), birdM, g); b.scale.set(0.06, 0.06, 0.12); const hd = mk(new THREE.SphereGeometry(0.045, 10, 8), birdM, g); hd.position.set(0, 0.05, 0.1);
  const bk = mk(new THREE.ConeGeometry(0.012, 0.05, 6), new THREE.MeshStandardMaterial({ color: 0xd8a030 }), g); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.045, 0.16); const w = [];
  for (const s of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(s * 0.04, 0.03, 0); g.add(wg); const sh = new THREE.Shape(); sh.moveTo(0, 0.06); sh.lineTo(s * 0.2, 0.0); sh.lineTo(0, -0.08); sh.lineTo(0, 0.06); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), birdM); m.rotation.x = -Math.PI / 2; wg.add(m); w.push(wg); }
  return { root: g, w }; }
function poseBirdS(o, p, flap, T) { o.root.visible = true; o.root.position.copy(p.pos); o.root.rotation.set(p.pitch || 0, p.yaw || 0, 0); const s = p.s || 1; o.root.scale.setScalar(s); o.w.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * flap * Math.sin(T * 30 + i * 0.1) * 0.9; }); }
const smooth = x => x * x * (3 - 2 * x);
// ---------- Namib: Dünen, Flussbett, Wasserloch, Regenwald (Intro), Nacht ----------
const RB = V(70, 0, -10), WH = V(-70, 0, 10), JUNG = V(0, 0, 2600);
const FLATS = [[0, 0, 34], [RB.x, RB.z, 30], [WH.x, WH.z, 26]];
function DH(x, z) { let m = 1; for (const [fx, fz, r] of FLATS) m *= smooth(clamp((Math.hypot(x - fx, z - fz) - r) / 45)); if (m <= 0) return 0;
  const w = fbm(x * 0.006, z * 0.006, 4, 2) * 4; const ridge = Math.pow(Math.abs(Math.sin(x * 0.028 + z * 0.011 + w)), 1.6); return m * (16 * ridge * (0.5 + fbm(x * 0.01 + 5, z * 0.01, 2, 3)) + 6 * fbm(x * 0.02, z * 0.02, 7, 3)); }
const sandTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#d79a5e'; g.fillRect(0, 0, w, h); const r = rng(51);
  for (let i = 0; i < 1800; i++) { const x = r() * w, y = r() * h, rr = 10 + r() * 50; g.fillStyle = r() < 0.5 ? 'rgba(235,175,110,0.22)' : 'rgba(190,120,70,0.2)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.6, r() * 3, 0, 7); g.fill(); }
  for (let y = 0; y < h; y += 9) { g.strokeStyle = 'rgba(150,90,50,0.18)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * 0.03 + y * 0.1) * 3); g.stroke(); }
  for (let i = 0; i < 40000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,70,40' : '250,210,160'},0.35)`; g.fillRect(r() * w, r() * h, 2, 2); } }, 90);
const sandM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: sandTex, roughness: 1 });
const dunes = (() => { const g = new THREE.PlaneGeometry(1800, 1800, 450, 450); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, DH(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = new THREE.Mesh(g, sandM); m.receiveShadow = true; garden.add(m); return m; })();
// trockenes Gras + tote Bäume / Akazien
const dryM = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.9 }); const barkM = new THREE.MeshStandardMaterial({ color: 0x5a4636, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 }), leafM = new THREE.MeshStandardMaterial({ color: 0x6a7a34, roughness: 0.9, flatShading: true });
const DGR = (() => { const blade = new THREE.BufferGeometry(); blade.setAttribute('position', new THREE.Float32BufferAttribute([-0.02, 0, 0, 0.02, 0, 0, -0.012, 0.2, 0.03, 0.012, 0.2, 0.03, 0.0, 0.42, 0.1], 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
  const N = 30000, im = new THREE.InstancedMesh(blade, dryM, N); const r = rng(52), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let i = 0;
  while (i < N) { const cx = (r() - 0.5) * 240, cz = (r() - 0.5) * 240; const cl = 20 + Math.floor(r() * 30); for (let k = 0; k < cl && i < N; k++, i++) { const x = cx + (r() - 0.5) * 1.4, z = cz + (r() - 0.5) * 1.4; q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.9, r() * 6.3, (r() - 0.5) * 0.9)); const s = 0.6 + r(); m4.compose(V(x, DH(x, z), z), q, V(s, s, s)); im.setMatrixAt(i, m4); c.setHSL(0.1 + r() * 0.03, 0.4, 0.55 + r() * 0.15); im.setColorAt(i, c); } }
  im.receiveShadow = true; garden.add(im); return im; })();
function tree(x, z, s, r, dead = false) { const y = DH(x, z); const g = grp(garden, x, y, z); g.scale.setScalar(s); g.rotation.y = r() * 6.3; const lean = (r() - 0.5) * 0.7;
  mk(sweep([V(0, 0, 0), V(lean * 0.5, 1.4, 0), V(lean, 2.8, 0.2), V(lean * 1.2, 3.5, 0.3)], u => [0.26 * (1 - 0.5 * u), 0.26 * (1 - 0.5 * u)], 10, 8), barkM, g);
  for (const [bx, bz] of [[1.5, 0.3], [-1.3, -0.4], [0.2, 1.3]]) mk(sweep([V(lean, 3.0, 0.2), V(lean + bx * 0.6, 3.7, bz * 0.6), V(lean + bx, 4.1, bz)], u => [0.1 * (1 - 0.6 * u), 0.1 * (1 - 0.6 * u)], 8, 6), barkM, g);
  if (!dead) { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + r(), d = 0.6 + r() * 1.4; const c = mk(new THREE.IcosahedronGeometry(1, 1), leafM, g); c.position.set(lean + Math.cos(a) * d, 4.2 + r() * 0.3, Math.sin(a) * d); c.scale.set(1.2 + r() * 0.6, 0.35, 1.1 + r() * 0.6); } }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
{ const r = rng(53); for (let i = 0; i < 45; i++) { const a = r() * 6.283, d = 40 + Math.pow(r(), 0.8) * 260; tree(Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 0.6, r, r() < 0.4); }
  for (const [x, z, dd] of [[16, -14, 0], [-22, -8, 1], [RB.x + 18, RB.z - 12, 0], [RB.x - 20, RB.z + 6, 1], [WH.x + 16, WH.z - 14, 1]]) tree(x, z, 1.4, r, !!dd); }
// Flussbett & Wasserloch: rissiger Schlamm
const mudTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#a88a66'; g.fillRect(0, 0, w, h); const r = rng(54); const pts = []; for (let i = 0; i < 110; i++) pts.push([r() * w, r() * h]);
  const id = g.getImageData(0, 0, w, h), d = id.data; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { let a = 1e9, b = 1e9; for (const [px, py] of pts) { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const dd = (x - px - ox) ** 2 + (y - py - oy) ** 2; if (dd < a) { b = a; a = dd; } else if (dd < b) b = dd; } } const e = Math.sqrt(b) - Math.sqrt(a); const v = e < 2.2 ? 0.35 : 1 - 0.12 * Math.min(1, e / 40);
    for (const [ax, ay] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = ((y + ay) * w + x + ax) * 4; d[k] = 168 * v; d[k + 1] = 138 * v; d[k + 2] = 102 * v; } } g.putImageData(id, 0, 0); }, 10);
const mudM = new THREE.MeshStandardMaterial({ color: 0xffffff, map: mudTex, roughness: 1, bumpMap: mudTex, bumpScale: 3, transparent: true });
function mudPatch(c, rx, rz, rot) { const g = new THREE.CircleGeometry(1, 64); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mudM); m.position.copy(c).add(V(0, 0.03, 0)); m.scale.set(rx, 1, rz); m.rotation.y = rot; m.receiveShadow = true; garden.add(m); return m; }
mudPatch(RB, 40, 9, 0.35); mudPatch(WH, 13, 10, 0);
{ const r = rng(55); for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = 6 + r() * 30; const m = mk(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0x8a6a52, roughness: 1, flatShading: true }), garden); const x = RB.x + Math.cos(a) * d * 1.4, z = RB.z + Math.sin(a) * d * 0.4; m.position.set(x, 0.05, z); const s = 0.1 + r() * 0.35; m.scale.set(s, s * 0.6, s); } }
// Grabloch im Flussbett: Loch, Erdwall, nachsickerndes Wasser
const DIG = RB.clone().add(V(-6, 0, 3));
const pitM = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 }), wellM = new THREE.MeshPhysicalMaterial({ color: 0x5a7a8a, roughness: 0.08, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.9 });
const hole = (() => { const g = grp(garden, DIG.x, 0, DIG.z); const pit = new THREE.Mesh(new THREE.CircleGeometry(1, 40), pitM); pit.rotation.x = -Math.PI / 2; pit.position.y = 0.06; g.add(pit);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.28, 10, 40), new THREE.MeshStandardMaterial({ color: 0x9a7a56, roughness: 1, bumpMap: mudTex, bumpScale: 4 })); rim.rotation.x = -Math.PI / 2; rim.scale.z = 0.55; g.add(rim); rim.castShadow = true;
  const wat = new THREE.Mesh(new THREE.CircleGeometry(0.85, 40), wellM); wat.rotation.x = -Math.PI / 2; wat.position.y = 0.07; g.add(wat); return { g, pit, rim, wat }; })();
function setHole(k, w) { hole.g.visible = k > 0.01; hole.g.scale.setScalar(Math.max(0.01, k) * 1.2); hole.wat.visible = w > 0.01; hole.wat.scale.setScalar(Math.max(0.01, w)); }
// ausgetrocknetes Wasserloch mit Wasser (für Rückblende) – Wasserfläche
const whWater = (() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), wellM); m.rotation.x = -Math.PI / 2; m.position.copy(WH).add(V(0, 0.08, 0)); m.scale.set(10, 8, 1); garden.add(m); return m; })();
// Regenwald (Intro) – weit weg
const jgM = new THREE.MeshStandardMaterial({ color: 0x2e5a26, roughness: 0.9, flatShading: true }), jgM2 = new THREE.MeshStandardMaterial({ color: 0x3e7a2e, roughness: 0.9, flatShading: true });
{ const gr = new THREE.Mesh(new THREE.CircleGeometry(160, 48), new THREE.MeshStandardMaterial({ color: 0x3a5a24, roughness: 1, map: alp2() })); gr.rotation.x = -Math.PI / 2; gr.position.copy(JUNG).add(V(0, 0.06, 0)); gr.receiveShadow = true; garden.add(gr);
  const r = rng(56); for (let i = 0; i < 130; i++) { const a = r() * 6.283, d = 7 + Math.pow(r(), 0.7) * 90; const x = JUNG.x + Math.cos(a) * d, z = JUNG.z + Math.sin(a) * d; const h = 10 + r() * 16; const t = mk(new THREE.CylinderGeometry(0.3, 0.6, h, 8), barkM, garden); t.position.set(x, h / 2, z);
    for (let k = 0; k < 4; k++) { const c = mk(new THREE.IcosahedronGeometry(1, 1), r() < 0.5 ? jgM : jgM2, garden); c.position.set(x + (r() - 0.5) * 4, h + (r() - 0.3) * 3, z + (r() - 0.5) * 4); c.scale.setScalar(2.5 + r() * 2.5); }
    if (r() < 0.6) { const f = mk(new THREE.ConeGeometry(1.4, 1.6, 7), jgM2, garden); f.position.set(x + 2, 0.8, z + 1); } } }
function alp2() { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a6a2a'; g.fillRect(0, 0, w, h); const r = rng(57); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,50,20' : '110,140,60'},0.4)`; g.fillRect(r() * w, r() * h, 3, 3); } }, 40); }
// Stimmung inkl. Nacht und Regenwald
const _mood = mood; mood = function (m) { if (m === 'night') { skyU.top.value.set(0x050a1e); skyU.hor.value.set(0x24305a); sun.color.set(0x9ab0ff); sun.intensity = 1.1; hemi.intensity = 0.45; scene.fog.color.set(0x141c34); return; }
  if (m === 'jungle') { skyU.top.value.set(0x8ab0c8); skyU.hor.value.set(0xc8dcc0); sun.color.set(0xfff0c8); sun.intensity = 2.0; hemi.intensity = 1.4; scene.fog.color.set(0x9ab89a); return; }
  if (m === 'hot') { skyU.top.value.set(0x6aa4e0); skyU.hor.value.set(0xf8e8c8); sun.color.set(0xfff2d8); sun.intensity = 3.6; hemi.intensity = 1.5; scene.fog.color.set(0xf0dcc0); return; } _mood(m); };
// Sternenhimmel (SVG)
function stars(k) { if (k <= 0) return; const r = rng(58); for (let i = 0; i < 180; i++) svg.push(`<circle cx="${(r() * 1080).toFixed(0)}" cy="${(r() * 900).toFixed(0)}" r="${(1 + r() * 2.6).toFixed(1)}" fill="#fff" opacity="${(k * (0.4 + 0.6 * r())).toFixed(2)}"/>`); }
// Sand-/Schlammwurf (SVG-Partikel auf Bahn a→b)
function throwSand(a, b, k, T, h = 1.5, n = 60, col = '200,140,90') { if (k <= 0) return; const r = rng(59); const foc = H / 2 / Math.tan(camera.fov * Math.PI / 360);
  for (let i = 0; i < n; i++) { const u = (T * 1.3 + r()) % 1; const j = V((r() - 0.5) * 1.6, (r() - 0.5) * 0.4, (r() - 0.5) * 1.6).multiplyScalar(u); const p = a.clone().lerp(b, u).add(j); p.y += Math.sin(Math.PI * u) * h; const dep = p.clone().applyMatrix4(camera.matrixWorldInverse).z; if (dep > -0.5) continue;
    const [x, y] = proj(p); const rr = (0.035 + 0.05 * r()) * foc / -dep; svg.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(1)}" fill="rgb(${col})" opacity="${(k * 0.85 * Math.sin(Math.PI * u)).toFixed(2)}"/>`); } }
// Hitzeflimmern
function shimmer(k, T) { if (k <= 0) return; for (let i = 0; i < 9; i++) { const x = 80 + i * 115, ph = (T * 0.5 + i * 0.29) % 1; const y = 1500 - ph * 700; svg.push(`<path d="M${x} ${y} q 18 -40 0 -80 t 0 -80" fill="none" stroke="rgba(255,240,220,${(0.45 * k * Math.sin(ph * Math.PI)).toFixed(2)})" stroke-width="8" stroke-linecap="round"/>`); } }
// Staubwolke (SVG)
function dust(c, k, R, seed, n = 30, h = 3) { if (k <= 0 || k >= 1) return; const r = rng(seed); const foc = H / 2 / Math.tan(camera.fov * Math.PI / 360);
  svg.push('<defs><radialGradient id="dg"><stop offset="0" stop-color="rgb(215,160,105)" stop-opacity="0.85"/><stop offset="0.6" stop-color="rgb(215,160,105)" stop-opacity="0.35"/><stop offset="1" stop-color="rgb(215,160,105)" stop-opacity="0"/></radialGradient></defs>');
  for (let i = 0; i < n; i++) { const a = r() * 6.283, d = R * (0.3 + 0.7 * r()) * (0.4 + 0.6 * easeOut(k)); const p = V(c.x + Math.cos(a) * d, c.y + h * (0.2 + r() * 0.8) * easeOut(k), c.z + Math.sin(a) * d); const dep = p.clone().applyMatrix4(camera.matrixWorldInverse).z; if (dep > -1) continue;
    const [x, y] = proj(p); const rr = R * (0.15 + 0.18 * r()) * (0.5 + k) * foc / -dep; svg.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rr.toFixed(0)}" fill="url(#dg)" opacity="${(0.65 * (1 - k)).toFixed(2)}"/>`); } }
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
window.__ = { V, scene, camera, cam, cm, poseE, poseEle, poseDeer, ele, herdE, zebras, oryxes, birds, DES, FOR, RB, WH, DIG, JUNG, mood, sunAt2, stage, setHole, eleFoot, eleEar };
