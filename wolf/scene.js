// "Wenn … du einen Schreckenswolf baust" – komplett prozedurale 3D-Szene (Three.js)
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
const PAL = { bison: { back: 0x3a2618, side: 0x4e3424, belly: 0x3e2a1c }, mark: { back: 0x6a5c4c, side: 0x9a8a72, belly: 0xe0d8c8 }, fem: { back: 0x7a5a3a, side: 0xa8845a, belly: 0xdccfb4 }, doe: { back: 0x7a4426, side: 0xa65e33, belly: 0xdcc8a8 }, buck: { back: 0x6e3c22, side: 0x9a5530, belly: 0xd8c4a2 }, fawn: { back: 0x8a4a24, side: 0xb06a34, belly: 0xe0cca8 } };
const C_WHITE = new THREE.Color(0xf4eee2), C_BLACK = new THREE.Color(0x141010), C_FACE = new THREE.Color(0x7a5a40);
const deerEyeM = new THREE.MeshPhysicalMaterial({ color: 0x0c0806, roughness: 0.05, clearcoat: 1 }), deerNoseM = new THREE.MeshPhysicalMaterial({ color: 0x141010, roughness: 0.3, clearcoat: 0.6 }), hoofM = M(0x1a1612, { roughness: 0.5 }), antM = M(0x7a6248, { roughness: 0.75, bumpMap: scaleTex, bumpScale: 1.5 }), antTipM = M(0xe8dcc0, { roughness: 0.5 });
function makeDeer(kind = 'doe') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const P = PAL[kind]; const CB = new THREE.Color(P.back), CS = new THREE.Color(P.side), CY = new THREE.Color(P.belly); const spots = kind === 'fawn';
  const coat = (col, x, y, z, nx, ny, nz, yc = 0) => { const n = fbm(x * 9 + 2, y * 9, z * 9, 3); col.copy(CS).lerp(CB, clamp(ny * 1.3 + 0.15 + (n - 0.5) * 0.5)).lerp(CY, clamp(-ny * 1.5 - 0.35)); col.multiplyScalar(0.9 + 0.2 * n); };
  const hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, bumpMap: scaleTex, bumpScale: 0.5 }); o.hm = hm; const legM = new THREE.MeshStandardMaterial({ color: P.side, roughness: 0.9 }), lowM = new THREE.MeshStandardMaterial({ color: new THREE.Color(P.side).multiplyScalar(0.8), roughness: 0.9 });
  const mesh = (g, m, parent, cast = true) => { const x = new THREE.Mesh(g, m); x.castShadow = cast; parent.add(x); return x; };
  o.body = new THREE.Group(); o.root.add(o.body);
  o.torso = mesh(paintN(loft(BODY, 52, 32), (col, x, y, z, nx, ny, nz) => { const yc = secW(BODY, z)[1]; coat(col, x, y, z, nx, ny, nz);
    const rump = clamp((-0.33 - z) * 10) * clamp(-nz * 1.6 - 0.1) * clamp(1 - Math.abs(y - yc + 0.02) * 5); col.lerp(C_WHITE, clamp(rump * 1.5) * (kind === 'mark' || kind === 'fem' ? 0.15 : kind === 'bison' ? 0 : 1));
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
function poseDeer(o, { pos = V(0, 0, 0), yaw = 0, s = 1, walk = 0, stride = 0, gait = 'walk', neck = -0.9, head = 1.15, headY = 0, headR = 0, ear = 0, lie = 0, jump = 0, pitch = 0, roll = 0, crouch = 0, feet = null, T = 0, vis = true, ant = 1, blink = 0, tail = 0, rear = 0, dead = 0, side = 1 } = {}) {
  o.root.visible = vis; if (!vis) return; o.root.position.copy(pos); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s);
  const G2 = GAITS[gait]; const breath = Math.sin(T * 2.4) * 0.003; const lk = ease(lie);
  const bob = stride > 0 ? G2.bob * Math.abs(Math.cos(walk * Math.PI * 2 * (gait === 'trot' ? 1 : 2))) : 0;
  o.body.scale.set(1, lerp(1, 1.08, lk), lerp(1, 0.8, lk)); o.body.position.set(0, lerp(0.66, 0.19, lk) - crouch * 0.08 - bob + breath, 0); o.body.position.y += rear * 0.2; o.body.position.z -= rear * 0.22; if (dead > 0) { o.body.position.y = lerp(o.body.position.y, 0.25, dead); roll += 1.38 * dead * side; } o.body.rotation.set(pitch - rear * 0.95 + crouch * 0.12 + (stride > 0 ? 0.012 * Math.sin(walk * Math.PI * 4) : 0), 0, roll);
  o.neck.rotation.set(neck + (stride > 0 ? 0.04 * Math.sin(walk * Math.PI * 4) : 0), headY * 0.45, 0); o.head.rotation.set(head, headY * 0.55, headR);
  o.ears.forEach(g => { const sd = g.userData.s; g.rotation.set(-0.25 + 0.15 * ear, sd * 0.35, -sd * (0.55 + 0.35 * ear) + 0.06 * Math.sin(T * 1.7 + sd)); });
  o.eyes.forEach(e => e.scale.y = Math.max(0.1, 1 - blink)); if (o.ant) o.ant.scale.setScalar(Math.max(1e-3, ant)); o.tail.rotation.x = -tail;
  o.root.updateMatrixWorld(true); const bm = new THREE.Matrix4().compose(o.body.position, o.body.quaternion, V(1, 1, 1)); const off = V(0, -0.66, 0);
  o.legs.forEach((L, i) => { const J = L.J.clone().add(off).applyMatrix4(bm); let F = L.F.clone(), c = L.front ? 0.04 : -0.14, lift = 0;
    if (stride > 0) { const u = ((walk + G2.ph[i]) % 1 + 1) % 1; if (u < G2.duty) F.z += stride * (0.5 - u / G2.duty); else { const v = (u - G2.duty) / (1 - G2.duty); F.z += stride * (-0.5 + ease(v)); lift = Math.sin(Math.PI * v); F.y += G2.lift * lift; } }
    if (lk > 0) { const Fl = L.front ? V(L.s * 0.07, 0.0, 0.16) : V(L.s * 0.1, 0.0, -0.1); F.lerp(Fl, lk); c = lerp(c, L.front ? -1.5 : 1.45, lk); }
    if (jump > 0) { const Jt = L.front ? V(L.s * 0.08, 0.3 + crouch * 0, 0.36) : V(L.s * 0.08, 0.25, -0.62); const Jw = Jt.clone().add(off).applyMatrix4(bm); const k = Math.sin(Math.PI * clamp(jump)); F.lerp(Jw, k); c = lerp(c, L.front ? -1.6 : 0.6, k); }
    if (rear > 0 && L.front) { const Jt = V(L.s * 0.08, 0.32, 0.4); const Jw = Jt.clone().add(off).applyMatrix4(bm); F.lerp(Jw, ease(rear)); c = lerp(c, -1.2, ease(rear)); }
    if (dead > 0) { const Fd = L.J.clone().add(off).add(V(0, -0.6, L.front ? 0.1 : -0.06)).applyMatrix4(bm); Fd.y = Math.max(0.05, Fd.y); F.lerp(Fd, dead); c = lerp(c, L.front ? 1.25 : -1.1, dead); }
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
CS.leo = { body: CS.wolf.body.map(r => [r[0], r[1], r[2] * 1.05, r[3] * 0.95, r[4] * 0.9]), neck: CS.wolf.neck.map(r => [r[0] * 0.8, r[1], r[2] * 1.12, r[3] * 1.05, r[4] * 1.05]), head: CS.wolf.head.map(r => [r[0] * 0.56, r[1], r[2] * 1.22, r[3] * 1.14, r[4] * 1.15]), jaw: CS.wolf.jaw.map(r => [r[0] * 0.56, r[1], r[2] * 1.1, r[3], r[4]]) };
const TINT = { leo: new THREE.Color(0xccbfa4), wolf: new THREE.Color(0x9c968c), amph: new THREE.Color(0xa47a52), bear: new THREE.Color(0x8a5a34) };
const PAT = { leo: { back: 0.78, side: 0.88, belly: 1.0 }, wolf: { back: 0.42, side: 0.72, belly: 1.0 }, amph: { back: 0.48, side: 0.74, belly: 0.98 }, bear: { back: 0.78, side: 0.72, belly: 0.55 } };
function morphLoft(a, b, R, SD) { const g = loft(a, R, SD); if (b) { const g2 = loft(b, R, SD); const pa = g.attributes.position.array, pb = g2.attributes.position.array, na = g.attributes.normal.array, nb = g2.attributes.normal.array;
    g.morphAttributes.position = [new THREE.Float32BufferAttribute(pb.map((v, i) => v - pa[i]), 3)]; g.morphAttributes.normal = [new THREE.Float32BufferAttribute(nb.map((v, i) => v - na[i]), 3)]; g.morphTargetsRelative = true; } return g; }
const carnEyeM = new THREE.MeshPhysicalMaterial({ color: 0x2a1606, roughness: 0.05, clearcoat: 1 }), carnNoseM = new THREE.MeshPhysicalMaterial({ color: 0x121010, roughness: 0.35, clearcoat: 0.6 }), cClawM = M(0x2a241e, { roughness: 0.4 }), cToothM = M(0xf2ead6, { roughness: 0.35 }), cGumM = M(0x7a2a2a, { roughness: 0.6 }), cMouthM = M(0x4a1414, { roughness: 0.8 }), cTongueM = M(0xb85060, { roughness: 0.5 });
// kind: 'amph' (morpht Wolf → Bärenhund) oder 'bear'
function makeCarn(kind = 'amph') { const o = { root: new THREE.Group(), kind }; scene.add(o.root); const LEO = kind === 'leo'; const A = kind === 'amph' ? CS.wolf : LEO ? CS.leo : CS.bear, B = kind === 'amph' ? CS.amph : null; const P = PAT[kind === 'amph' ? 'wolf' : kind];
  const pat = (col, x, y, z, nx, ny, nz, faceK = 0) => { const n = fbm(x * 7 + 3, y * 7, z * 7, 3); let v = lerp(P.side, P.back, clamp(ny * 1.4 + 0.2 + (n - 0.5) * 0.6)); v = lerp(v, P.belly, clamp(-ny * 1.6 - 0.3)); v *= 0.88 + 0.24 * n; if (LEO) { const q = fbm(x * 30 + 7, y * 30, z * 30, 2); if (ny > -0.55) { if (q > 0.5 && q < 0.57) v *= 0.84; else if (q >= 0.57) v *= 0.93; } } col.setRGB(v, v, v); };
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
  { const n = mesh(new THREE.SphereGeometry(0.03, 14, 10), carnNoseM, o.head); const zt = kind === 'bear' ? 0.24 : LEO ? 0.163 : 0.288; n.position.set(0, -0.012, zt - 0.004); n.scale.set(1.15, 0.75, 0.7); o.nose = n; for (const s of [-1, 1]) { const h = mesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: 0x000000 }), n, false); h.position.set(s * 0.012, -0.006, 0.022); } }
  o.eyes = []; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.016, 14, 10), carnEyeM, o.head, false); e.position.set(s * 0.066, 0.05, 0.05); o.eyes.push(e); const gl = mesh(new THREE.SphereGeometry(0.0032, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), e, false); gl.position.set(s * 0.006, 0.007, 0.011);
    const lid = mesh(new THREE.TorusGeometry(0.0165, 0.004, 6, 18), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.8 }), o.head, false); lid.position.copy(e.position); lid.rotation.y = s * 1.2; }
  // Ohren
  o.ears = []; const earG = new THREE.SphereGeometry(1, 14, 10); earG.translate(0, 1, 0); { const pa = earG.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setX(i, pa.getX(i) * (1.25 - 0.58 * y)); } earG.computeVertexNormals(); } paintN(earG, (c, x, y) => { const v = 0.55 - clamp((y - 1.5) * 0.5) * 0.2; c.setRGB(v, v, v); });
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.06, 0.1, -0.05); o.head.add(g); const e = mesh(earG, hm, g); g.userData.s = s; g.userData.e = e; o.ears.push(g); const inn = mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0x5a4234, roughness: 1 }), e, false); inn.position.set(0, 1.0, 0.45); inn.scale.set(0.7, 0.75, 0.5); }
  // Kiefer (aufklappbar) mit Zähnen, Zunge
  o.jaw = new THREE.Group(); o.jaw.position.set(0, -0.04, -0.02); o.head.add(o.jaw);
  const jsA = A.jaw.map(r => [r[0] + 0.02, r[1] + 0.045, r[2], r[3], r[4]]), jsB = B && B.jaw.map(r => [r[0] + 0.02, r[1] + 0.045, r[2], r[3], r[4]]);
  mm(jsA, jsB, 30, 22, (c, x, y, z, nx, ny, nz) => { pat(c, x, y, z, nx, -0.4, nz); if (kind !== 'bear') c.multiplyScalar(1.15); }, o.jaw);
  const mi = mesh(new THREE.SphereGeometry(1, 16, 10), cMouthM, o.head, false); { const z0 = kind === 'bear' ? 0.23 : LEO ? 0.152 : 0.27; mi.position.set(0, -0.055, z0 * 0.44); mi.scale.set(0.042, 0.016, z0 * 0.52); } o.mouthIn = mi;
  const zt0 = kind === 'bear' ? 0.23 : LEO ? 0.152 : 0.27; const tg = mesh(new THREE.SphereGeometry(1, 14, 8), cTongueM, o.jaw, false); tg.position.set(0, -0.022, zt0 * 0.45); tg.scale.set(0.028, 0.008, zt0 * 0.36);
  { const cv = mesh(new THREE.SphereGeometry(1, 18, 12), new THREE.MeshStandardMaterial({ color: 0x2c0d0c, roughness: 0.9 }), o.head, false); cv.position.set(0, -0.06, zt0 * 0.42); cv.userData.z = zt0; o.cav = cv; }
  o.teeth = { up: [], lo: [], molUpS: [], molUpF: [], molLoS: [], molLoF: [] };
  const zt = kind === 'bear' ? 0.23 : LEO ? 0.152 : 0.27;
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
  o.mouthIn.visible = jaw > 0.02; { const op = Math.max(0, jaw) * 0.55, zt0 = o.cav.userData.z; o.cav.visible = op > 0.01; o.cav.scale.set(0.04, 0.008 + op * zt0 * 0.42, zt0 * 0.42); o.cav.position.set(0, -0.058 - op * zt0 * 0.2, zt0 * 0.38); }
  o.ears.forEach(g => { const sd = g.userData.s; const e = g.userData.e; if (bear) e.scale.set(0.034, 0.03, 0.014); else if (leo) e.scale.set(0.03, 0.026, 0.012); else e.scale.set(lerp(0.036, 0.032, m), lerp(0.05, 0.034, m), 0.012); g.rotation.set(-0.15 + 0.2 * ear, sd * 0.2, -sd * (0.25 + 0.4 * ear) + 0.05 * Math.sin(T * 1.5 + sd)); });
  o.eyes.forEach(e => e.scale.y = Math.max(0.1, 1 - blink));
  const mol = bear ? 1 : molar; const ms = 0.55 * (1 - mol); o.teeth.molUpS.forEach(t => t.scale.set(ms, ms, ms * 1.6)); o.teeth.molLoS.forEach(t => t.scale.set(ms, ms, ms * 1.6)); [...o.teeth.molUpF, ...o.teeth.molLoF].forEach(t => { t.visible = mol > 0.02; t.scale.set(lerp(0.4, 1, mol), mol, lerp(0.4, 1, mol)); });
  // Schwanz (glatte, verjüngte Röhre)
  { const NR = o.tailNR, NS = o.tailNS; const Lt = bear ? 0.1 : leo ? (o.short ? 0.16 : 0.9) : lerp(0.4, 0.62, m) * lerp(0.72, 1, tail); const r0 = bear ? 0.06 : leo ? (o.short ? 0.05 : 0.062) : lerp(0.045, 0.07, m) * lerp(0.8, 1, tail), r1 = bear ? 0.03 : leo ? (o.short ? 0.035 : 0.058) : lerp(0.04, 0.022, m);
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
// ---------- Eiszeit-Tiere: Schreckenswolf, Säbelzahnkatze, Bison, Knochen ----------
// Schreckenswolf = Wolf-Modell, m 0 (Grauwolf) … 0.45 (Schreckenswolf); fang: Zahngröße
function makeWolf() { const o = makeCarn('amph'); o.teethBase = [...o.teeth.up, ...o.teeth.lo].map(t => t.scale.clone()); return o; }
function poseWolf(o, p = {}) { poseCarn(o, Object.assign({ arm: 0.4, paw: 0.5, tail: 1, molar: 0 }, p)); if (!o.root.visible) return; const f = lerp(1, 1.7, p.fang || 0); [...o.teeth.up, ...o.teeth.lo].forEach((t, i) => t.scale.copy(o.teethBase[i]).multiplyScalar(f)); }
// Säbelzahnkatze (Smilodon): Leopard-Basis, ohne Rosetten, Stummelschwanz, Säbelzähne
const sabreM = new THREE.MeshPhysicalMaterial({ color: 0xf2ead6, roughness: 0.3, clearcoat: 0.5 });
// Säbelzahn: seitlich abgeflachter, nach hinten gekrümmter Dolch, der zur Spitze schmaler wird
const sabreGeo = (() => { const g = new THREE.ConeGeometry(1, 1, 14, 12); const p = g.attributes.position, L = 0.16; for (let i = 0; i < p.count; i++) { const t = clamp(p.getY(i) + 0.5), f = 1 - t > 1e-4 ? 1 / (1 - t) : 0; const thick = 0.0075 * (1 - 0.6 * t), wide = 0.017 * (1 - 0.55 * t);
  p.setXYZ(i, p.getX(i) * f * thick * (1 - t * t), -L * t, p.getZ(i) * f * wide * (1 - t * t) - 0.035 * t * t); } g.computeVertexNormals(); return g; })();
function makeSmilo() { const o = makeCarn('leo'); o.short = true; o.mats.forEach(m => m.color.set(0xc09060)); if (o.segM) o.segM.color.set(0xc09060);
  o.body.children[0].scale.set(1.22, 1.15, 0.95); o.neck.children[0].scale.set(1.25, 1.2, 1);
  o.teeth.up.forEach(t => t.visible = false); o.sabres = [];
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.037, -0.05, 0.118); o.head.add(g); const m = new THREE.Mesh(sabreGeo, sabreM); m.castShadow = true; g.add(m); o.sabres.push(g); }
  o.teeth.lo.forEach(t => t.scale.setScalar(0.55));
  return o; }
function poseSmilo(o, p = {}) { poseCarn(o, Object.assign({ s: 1.45 }, p)); if (!o.root.visible) return; o.mats.forEach(m => m.color.set(0xc09060)); const tl = p.sabre || 1; o.sabres.forEach(g => g.scale.set(1, tl, 1)); }
// Bison (aus dem Reh-Grundmodell): Buckel, zotteliges Vorderteil, kurze Hörner
const bisonFurM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, bumpMap: furTex, bumpScale: 3 });
const shagCone = (() => { const g = new THREE.ConeGeometry(1, 1, 10, 3); g.rotateX(Math.PI); g.translate(0, -0.5, 0); return paintN(g, (c, x, y) => { c.set(0x3a2618).lerp(new THREE.Color(0x24160e), clamp(-y)); }); })();
const shagM2 = new THREE.MeshStandardMaterial({ color: 0x5a3c24, roughness: 1, bumpMap: furTex, bumpScale: 3 });
const bHornM = new THREE.MeshStandardMaterial({ color: 0x1c1814, roughness: 0.45 });
function makeBison() { const o = makeDeer('bison'); o.body.children[0].scale.set(1.6, 1.75, 1.02); o.neck.children[0].scale.set(1.9, 1.9, 0.8); o.neck.position.set(0, 0.06, 0.36); o.head.children[0].scale.set(2.1, 2.0, 1.15); o.head.position.y -= 0.03; o.ears.forEach(g => g.scale.setScalar(0.6));
  o.legs.forEach(L => { L.u.scale.set(2.1, 1, 2.1); L.l.scale.set(1.75, 1, 1.75); L.k.scale.set(1.55, 1, 1.55); L.hoof.scale.set(1.4, 1.2, 1.3); });
  const hump = new THREE.Mesh(paintN(new THREE.SphereGeometry(1, 24, 16), (c, x, y) => c.set(0x4a3020).lerp(new THREE.Color(0x2a1a10), clamp(-y))), bisonFurM); hump.position.set(0, 0.15, 0.26); hump.scale.set(0.24, 0.27, 0.34);
  const cape = new THREE.Mesh(paintN(new THREE.SphereGeometry(1, 24, 16), (c, x, y) => c.set(0x5a3c24).lerp(new THREE.Color(0x2e1d12), clamp(-y * 1.3))), bisonFurM); cape.position.set(0, 0.02, 0.3); cape.scale.set(0.26, 0.3, 0.26); cape.castShadow = true; o.body.add(cape); hump.castShadow = true; o.body.add(hump);
  const r = rng(81); for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(shagCone, bisonFurM); m.castShadow = true; const on = i < 26 ? o.neck : o.body; m.material = shagM2; if (i < 26) m.position.set((r() - 0.5) * 0.18, -0.02 + r() * 0.12, r() * 0.28); else m.position.set((r() - 0.5) * 0.3, 0.05 + r() * 0.15, 0.15 + r() * 0.25); m.scale.set(0.06 + r() * 0.03, 0.14 + r() * 0.12, 0.06 + r() * 0.03); m.rotation.set((r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4); on.add(m); }
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(shagCone, bisonFurM); m.position.set((r() - 0.5) * 0.05, -0.05, 0.08 + r() * 0.08); m.scale.set(0.025, 0.1 + r() * 0.05, 0.025); o.head.add(m); }
  for (const s of [-1, 1]) { const h = mk(sweep([V(0, 0, 0), V(s * 0.05, 0.01, 0), V(s * 0.085, 0.05, 0.01), V(s * 0.09, 0.09, 0.02)], u => [0.018 * (1 - 0.8 * u) + 0.002, 0.018 * (1 - 0.8 * u) + 0.002], 14, 8), bHornM, o.head); h.position.set(s * 0.06, 0.05, 0.0); }
  o.tail.scale.set(0.6, 2.5, 0.6); return o; }
// Knochen (Oberschenkel) und Schädel für die Teergrube
const fossilM = new THREE.MeshStandardMaterial({ color: 0x9a7a56, roughness: 0.6 }), fossilM2 = new THREE.MeshStandardMaterial({ color: 0xe8dcc0, roughness: 0.7 });
// Oberschenkelknochen: taillierter Schaft, verdickte Gelenkenden mit Doppelknauf
const femurGeo = (() => { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = (t - 0.5) * 0.5; const end = Math.pow(Math.abs(t - 0.5) * 2, 6); pts.push(new THREE.Vector2(0.026 + 0.018 * end + 0.004 * Math.sin(t * Math.PI), x)); } const g = new THREE.LatheGeometry(pts, 14); g.rotateZ(Math.PI / 2); return g; })();
const knobGeo = new THREE.SphereGeometry(0.05, 14, 10);
function makeBone(parent, m = fossilM) { const g = new THREE.Group(); parent.add(g); mk(femurGeo, m, g); for (const x of [-0.25, 0.25]) for (const z of [-0.026, 0.026]) { const k = mk(knobGeo, m, g); k.position.set(x + Math.sign(x) * 0.012, (z > 0 ? 0.004 : -0.004), z); k.scale.set(0.9, 0.85, 0.8 + (x > 0 ? 0 : 0.15)); } g.traverse(q => { if (q.isMesh) q.castShadow = true; }); return g; }
// Schädel: lange Schnauze, Augenhöhlen, Jochbögen, Unterkiefer
const skullGeo = (() => { const g = new THREE.SphereGeometry(1, 20, 14); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); const sn = clamp(z); p.setZ(i, z * (z > 0 ? 2.3 : 1)); p.setY(i, y * lerp(1, 0.55, sn)); p.setX(i, p.getX(i) * lerp(1, 0.5, sn)); } g.computeVertexNormals(); g.scale(0.085, 0.07, 0.085); return g; })();
const socketM = new THREE.MeshStandardMaterial({ color: 0x140d08, roughness: 1 });
function makeSkull(parent, m) { const g = new THREE.Group(); parent.add(g); const c = mk(skullGeo, m, g); for (const s of [-1, 1]) { const e = mk(new THREE.SphereGeometry(0.024, 10, 8), socketM, g, false); e.position.set(s * 0.05, 0.028, 0.045); const zy = mk(new THREE.CapsuleGeometry(0.012, 0.07, 4, 8), m, g); zy.rotation.x = Math.PI / 2; zy.position.set(s * 0.07, 0.0, 0.03); }
  const jaw = mk(new THREE.BoxGeometry(0.07, 0.02, 0.17), m, g); jaw.position.set(0, -0.055, 0.09); jaw.rotation.x = 0.12; for (const s of [-1, 1]) { const f = mk(new THREE.ConeGeometry(0.008, 0.045, 6), m, g); f.rotation.x = Math.PI; f.position.set(s * 0.02, -0.04, 0.17); } return g; }
// ---------- Eiszeit-Steppe bei La Brea: Grasland, Eichen, Hügel, Teergrube ----------
const TP = V(16, 0, -2), TPR = 5.2, TARY = -0.08;
const smooth = x => x * x * (3 - 2 * x);
const noise2 = (x, z) => 0.5 * Math.sin(x * 0.19 + Math.sin(z * 0.11) * 2.1) + 0.3 * Math.sin(z * 0.23 + x * 0.07 + 1.3) + 0.2 * Math.sin((x + z) * 0.41 + Math.sin(x * 0.3));
// unregelmäßiger Grubenrand (Radiusfaktor je Winkel)
const pitK = a => 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7) + 0.03 * Math.sin(a * 13 + 2);
const pitRho = (x, z) => { const dx = x - TP.x, dz = z - TP.z; return Math.hypot(dx, dz) / (TPR * pitK(Math.atan2(dz, dx))); };
const stepTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#9a8a50'; g.fillRect(0, 0, w, h); const r = rng(91);
  for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, rr = 6 + r() * 40; const c = r(); g.fillStyle = c < 0.4 ? 'rgba(110,120,50,0.28)' : c < 0.7 ? 'rgba(180,160,90,0.25)' : 'rgba(120,95,60,0.22)'; g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,60,30' : '210,195,140'},0.35)`; g.fillRect(r() * w, r() * h, 2, 3); } }, 70);
// Boden als Fläche mit Loch für die Teergrube (UVs in Weltkoordinaten -> nahtloser Übergang zur Uferböschung)
const GH = 2000, PITN = 120, RIM_OUT = 1.3;
const groundUV = g => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + GH) / (2 * GH); uv[i * 2 + 1] = (p.getZ(i) + GH) / (2 * GH); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); };
const steppe = (() => { const sh = new THREE.Shape([V(-GH, -GH), V(GH, -GH), V(GH, GH), V(-GH, GH)].map(v => new THREE.Vector2(v.x, v.y))); const hole = new THREE.Path();
  for (let i = 0; i < PITN; i++) { const a = -i / PITN * Math.PI * 2, rr = TPR * pitK(a) * RIM_OUT; const v = new THREE.Vector2(TP.x + Math.cos(a) * rr, -(TP.z + Math.sin(a) * rr)); i ? hole.lineTo(v.x, v.y) : hole.moveTo(v.x, v.y); } sh.holes.push(hole);
  const g = new THREE.ShapeGeometry(sh, 1); g.rotateX(-Math.PI / 2); groundUV(g); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, map: stepTex, roughness: 1 })); m.receiveShadow = true; garden.add(m); return m; })();
stepTex.repeat.set(70, 70);
// Uferböschung: Rand wölbt sich leicht auf, fällt dann zur Teeroberfläche ab; dunkler, nasser Übergang
const pitBank = (() => { const RS = [0.55, 0.8, 0.9, 0.95, 0.98, 1.0, 1.03, 1.07, 1.11, 1.16, 1.22, RIM_OUT]; const pos = [], col = [], idx = [];
  const prof = q => q <= 0.85 ? -0.4 : q <= 1.0 ? lerp(-0.4, -0.05, smooth((q - 0.85) / 0.15)) : q <= 1.08 ? lerp(-0.05, 0.07, smooth((q - 1.0) / 0.08)) : lerp(0.07, 0, smooth((q - 1.08) / (RIM_OUT - 1.08)));
  const shade = q => q < 0.99 ? [0.1, 0.08, 0.06] : q < 1.03 ? [0.2, 0.16, 0.12] : q < 1.1 ? [lerp(0.35, 0.7, (q - 1.03) / 0.07), lerp(0.3, 0.64, (q - 1.03) / 0.07), lerp(0.24, 0.55, (q - 1.03) / 0.07)] : (() => { const t = clamp((q - 1.1) / (RIM_OUT - 1.1)); return [lerp(0.7, 1, t), lerp(0.64, 1, t), lerp(0.55, 1, t)]; })();
  for (let j = 0; j < RS.length; j++) for (let i = 0; i < PITN; i++) { const a = -i / PITN * Math.PI * 2, q = RS[j], rr = TPR * pitK(a) * q; const x = TP.x + Math.cos(a) * rr, z = TP.z + Math.sin(a) * rr;
    const bump = q > 1.0 && q < RIM_OUT ? 0.035 * Math.sin(a * 17 + q * 9) * Math.sin(Math.PI * (q - 1) / (RIM_OUT - 1)) : 0; pos.push(x, j === RS.length - 1 ? 0 : prof(q) + bump, z); col.push(...shade(q)); }
  for (let j = 0; j < RS.length - 1; j++) for (let i = 0; i < PITN; i++) { const a = j * PITN + i, b = j * PITN + (i + 1) % PITN, c = a + PITN, d = b + PITN; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); groundUV(g);
  { const n = g.attributes.normal; for (let i = (RS.length - 1) * PITN; i < n.count; i++) n.setXYZ(i, 0, 1, 0); }
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, map: stepTex, vertexColors: true, roughness: 0.95 })); m.receiveShadow = true; garden.add(m); return m; })();
// Teeroberfläche: zähe Fließfalten (Normal-Map), glänzende Pfützen neben matter Kruste, Himmel spiegelt sich
const tarNrm = (() => { const t = canvasTex(512, 512, (g, w, h) => { const im = g.createImageData(w, h), r = rng(97); const H = (x, y) => 0.6 * Math.sin(x * 0.045 + Math.sin(y * 0.03) * 3) + 0.3 * Math.sin(y * 0.07 + x * 0.02) + 0.15 * Math.sin((x - y) * 0.13 + Math.sin(x * 0.05) * 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = H(x + 1, y) - H(x - 1, y), dy = H(x, y + 1) - H(x, y - 1); const n = new THREE.Vector3(-dx * 1.6, -dy * 1.6, 1).normalize(); const o = (y * w + x) * 4; im.data[o] = (n.x * 0.5 + 0.5) * 255; im.data[o + 1] = (n.y * 0.5 + 0.5) * 255; im.data[o + 2] = (n.z * 0.5 + 0.5) * 255; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); }, 3); t.colorSpace = THREE.NoColorSpace; return t; })();
const tarRough = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, w, h); const r = rng(98); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, rr = 20 + r() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,150,150,0.55)'); gr.addColorStop(1, 'rgba(150,150,150,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } }, 3);
tarRough.colorSpace = THREE.NoColorSpace;
const tarEnv = (() => { const t = canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6f9ccc'); gr.addColorStop(0.47, '#e6e4d4'); gr.addColorStop(0.53, '#6a6040'); gr.addColorStop(1, '#2a2418'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); t.mapping = THREE.EquirectangularReflectionMapping; return t; })();
const tarM = new THREE.MeshPhysicalMaterial({ color: 0x050403, roughness: 0.45, roughnessMap: tarRough, metalness: 0.0, normalMap: tarNrm, normalScale: new THREE.Vector2(0.25, 0.25), clearcoat: 0.8, clearcoatRoughness: 0.2, envMap: tarEnv, envMapIntensity: 0.12 });
const tar = (() => { const g = new THREE.CircleGeometry(1, PITN, 0); const p = g.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const a = Math.atan2(y, x), k = pitK(a) * 0.985; if (i) p.setXY(i, x * k, y * k); const e = i ? 1 : 0; col.push(lerp(0.35, 1.0, 1 - e * 0.5), lerp(0.3, 0.9, 1 - e * 0.5), lerp(0.25, 0.8, 1 - e * 0.5)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.rotateX(-Math.PI / 2); g.scale(TPR, 1, TPR); { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.3, uv.getY(i) * 1.3); }
  const m = new THREE.Mesh(g, tarM); m.position.copy(TP).add(V(0, TARY, 0)); m.receiveShadow = true; garden.add(m); return m; })();
// Blasen steigen auf und platzen (Halbkugeln auf dem Teer)
const bubbles = [...Array(10)].map((_, i) => { const m = mk(new THREE.SphereGeometry(1, 16, 10, 0, 6.283, 0, Math.PI / 2), tarM, garden, false); const r = rng(95 + i); const a = r() * 6.283, d = Math.sqrt(r()) * 0.8; m.userData = { x: TP.x + Math.cos(a) * d * TPR, z: TP.z + Math.sin(a) * d * TPR, ph: r(), sz: 0.06 + r() * 0.12 }; return m; });
function tarBubbles(T) { bubbles.forEach(b => { const u = ((T * 0.35 + b.userData.ph) % 1); b.position.set(b.userData.x, TARY - 0.005, b.userData.z); const s = Math.max(0.001, b.userData.sz * Math.sin(Math.PI * Math.min(1, u * 1.15))); b.scale.set(s, s * 0.8, s); }); }
// Knochenfeld: halb im Teer versunken, dunkel verfärbt; Rippenbögen ragen heraus
const boneTints = [0x5e432a, 0x6e5034, 0x7d5d3c, 0x8a6a46, 0x4a3420].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, bumpMap: wrinkTex, bumpScale: 0.6 }));
const ribGeo = new THREE.TorusGeometry(0.42, 0.017, 6, 18, Math.PI * 0.8);
const tarBones = (() => { const g = grp(garden, TP.x, 0, TP.z); const r = rng(96); const ok = (x, z) => pitRho(TP.x + x, TP.z + z) < 0.86;
  for (let i = 0; i < 70; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * TPR * 0.9, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!ok(x, z)) continue; const mt = boneTints[Math.floor(r() * boneTints.length)], t = r();
    if (t < 0.55) { const b = makeBone(g, mt); const s = 0.8 + r() * 0.9; b.scale.setScalar(s); b.rotation.set(r() * 6.3 * 0, r() * 6.3, (r() - 0.5) * 0.12); b.children.forEach(c => c.rotation.x += 0); b.position.set(x, TARY + 0.01 * s, z); }
    else if (t < 0.8) { const sk = makeSkull(g, mt); const s = 0.9 + r() * 0.6; sk.scale.setScalar(s); sk.rotation.set((r() - 0.5) * 0.3, r() * 6.3, (r() - 0.5) * 0.3); sk.position.set(x, TARY + 0.015 * s, z); }
    else if (t > 0.9) { const rc = grp(g, x, TARY - 0.14, z); rc.rotation.y = r() * 6.3; const n = 3 + Math.floor(r() * 3), s = 0.7 + r() * 0.5; for (let k = 0; k < n; k++) { const rib = mk(ribGeo, mt, rc); rib.position.set(0, 0, (k - n / 2) * 0.12 * s); rib.rotation.set(0, 0, 0.05 + (r() - 0.5) * 0.25); rib.scale.setScalar(s * (1 - Math.abs(k - n / 2) / n * 0.5)); } } }
  g.visible = false; return g; })();
// Eichen
const oakLeaf = new THREE.MeshStandardMaterial({ color: 0x4a5e2a, roughness: 0.9, flatShading: true }), barkM = new THREE.MeshStandardMaterial({ color: 0x4e3e30, roughness: 1, bumpMap: wrinkTex, bumpScale: 2 });
const OAKS = []; function oak(x, z, s, r) { OAKS.push([x, z, s]); const g = grp(garden, x, 0, z); g.scale.setScalar(s); g.rotation.y = r() * 6.3; const top = V((r() - 0.5) * 0.8, 3.6, 0);
  mk(sweep([V(0, 0, 0), V(top.x * 0.3, 1.2, 0.05), V(top.x * 0.7, 2.6, -0.05), top], u => [0.3 * (1 - 0.45 * u), 0.28 * (1 - 0.45 * u)], 12, 8), barkM, g);
  for (const [bx, bz, by] of [[1, 0.4, 1], [-0.9, -0.3, 1.2], [0.2, 1, 0.9]]) mk(sweep([top, top.clone().add(V(bx * 0.6, by * 0.6, bz * 0.6)), top.clone().add(V(bx * 1.3, by * 1.0, bz * 1.3))], u => [0.13 * (1 - 0.6 * u), 0.13 * (1 - 0.6 * u)], 8, 6), barkM, g);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + r(), d = 0.8 + r() * 1.5; const c = mk(new THREE.IcosahedronGeometry(1, 1), oakLeaf, g); c.position.copy(top).add(V(Math.cos(a) * d, 0.8 + r() * 0.9, Math.sin(a) * d)); c.scale.setScalar(1 + r() * 0.6); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }
{ const r = rng(93); for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 26 + Math.pow(r(), 0.7) * 240; oak(Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 0.7, r); } for (const [x, z] of [[-14, -16], [30, -14], [-22, 8]]) oak(x, z, 1.4, r); }
// Hügel in der Ferne
{ const r = rng(94); const hm = new THREE.MeshStandardMaterial({ color: 0x8a8458, roughness: 1, flatShading: true }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * 0.2, d = 420 + r() * 250, h = 40 + r() * 90; const g = new THREE.ConeGeometry(h * 2.2, h, 9, 3); const p = g.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < h / 2 - 1) { p.setX(k, p.getX(k) * (0.8 + r() * 0.4)); p.setZ(k, p.getZ(k) * (0.8 + r() * 0.4)); } g.computeVertexNormals(); const c = mk(g, hm, garden, false); c.position.set(Math.cos(a) * d, h / 2 - 4, Math.sin(a) * d); } }
// Grasland: Büschel in drei Höhenklassen, fleckige Verteilung (Rauschfeld), farblich von grün bis strohgelb
function tuftGeo(nBl, h, spread, seed, segs = 3) { const r = rng(seed), pos = [], col = [], nrm = [], idx = [];
  for (let b = 0; b < nBl; b++) { const a = r() * 6.283, off = r() * spread, bx = Math.cos(a) * off, bz = Math.sin(a) * off; const la = a + (r() - 0.5) * 1.2, lean = (0.15 + r() * 0.45) * h, hh = h * (0.55 + r() * 0.55), w0 = 0.01 + r() * 0.009;
    const dx = Math.cos(la), dz = Math.sin(la), px = -dz, pz = dx; const base = pos.length / 3;
    for (let s = 0; s <= segs; s++) { const t = s / segs, w = s === segs ? 0 : w0 * Math.pow(1 - t, 0.7), x = bx + dx * lean * t * t, y = hh * t * (1 - 0.15 * t), z = bz + dz * lean * t * t; const c = 0.62 + 0.38 * t;
      pos.push(x - px * w, y, z - pz * w, x + px * w, y, z + pz * w); col.push(c, c, c, c, c, c); nrm.push(dx * 0.3, 0.95, dz * 0.3, dx * 0.3, 0.95, dz * 0.3); }
    for (let s = 0; s < segs; s++) { const i0 = base + s * 2; idx.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx); return g; }
const grassM = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, side: THREE.DoubleSide, roughness: 0.92 });
grassM.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize( vNormal );'); }; // Rückseiten nicht abdunkeln
// Freihalten: Teergrube + Ufer, Stämme, Liegeplätze der Kadaver (sonst stechen Halme durch Körper)
const NOGRASS = [[-1.5, 0, 4.8], [0.2, -1.3, 2.6]];
function grassAllowed(x, z, cls) { const q = pitRho(x, z); if (q < RIM_OUT + 0.05) return false; if (cls > 0 && q < 1.75) return false;
  for (const [ox, oz, s] of OAKS) if (Math.hypot(x - ox, z - oz) < 0.55 * s) return false;
  if (cls > 0) for (const [cx, cz, rr] of NOGRASS) if (Math.hypot(x - cx, z - cz) < rr) return false; return true; }
const SGR = [];
{ const F = [[0, 0], [TP.x, TP.z]]; const classes = [{ n: 15000, h: 0.17, bl: 5, sp: 0.06 }, { n: 8500, h: 0.38, bl: 6, sp: 0.09 }, { n: 2600, h: 0.72, bl: 7, sp: 0.12 }];
  classes.forEach((C, cls) => { const geos = [0, 1, 2].map(v => tuftGeo(C.bl, C.h, C.sp, 300 + cls * 10 + v)); const per = Math.ceil(C.n / 3); const r = rng(400 + cls), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    geos.forEach(geo => { const im = new THREE.InstancedMesh(geo, grassM, per); im.userData.base = []; let i = 0, guard = 0;
      while (i < per && guard++ < per * 60) { const a = r() * 6.283, d = Math.pow(r(), 0.75) * 75, x = 6 + Math.cos(a) * d, z = Math.sin(a) * d; const near = Math.min(...F.map(([fx, fz]) => Math.hypot(x - fx, z - fz)));
        const n = noise2(x, z), dens = (near < 25 ? 1 : Math.max(0.12, 1 - (near - 25) / 50)) * (cls === 2 ? clamp((n - 0.05) * 2.5) : cls === 1 ? clamp(0.55 + n * 0.8) : clamp(0.8 + n * 0.4)); if (r() > dens || !grassAllowed(x, z, cls)) continue;
        q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.18, r() * 6.3, (r() - 0.5) * 0.18)); const s = 0.75 + r() * 0.5; m4.compose(V(x, 0, z), q, V(s, s * (0.8 + r() * 0.4), s)); im.setMatrixAt(i, m4); im.userData.base.push(m4.clone());
        const dry = clamp(0.5 + noise2(x * 1.7 + 40, z * 1.7) * 0.6 + (r() - 0.5) * 0.3); c.setHSL(lerp(0.2, 0.12, dry), lerp(0.38, 0.45, dry), lerp(0.36, 0.55, dry) * (0.85 + r() * 0.25)); im.setColorAt(i, c); i++; }
      im.count = i; im.receiveShadow = true; im.frustumCulled = false; garden.add(im); SGR.push(im); }); }); }
// Halme direkt vor der Linse ausblenden (sonst riesige Stacheln im Bild)
{ const _h = hideNearGrass, Z = new THREE.Matrix4().makeScale(0, 0, 0); hideNearGrass = function () { _h(); const c = camera.position;
  SGR.forEach(im => { const hid = im.userData.hid || (im.userData.hid = new Set()), now = new Set(); if (c.y < 3) im.userData.base.forEach((m, i) => { const e = m.elements, dx = e[12] - c.x, dz = e[14] - c.z; if (dx * dx + dz * dz < 1.4) now.add(i); });
    let ch = false; for (const i of hid) if (!now.has(i)) { im.setMatrixAt(i, im.userData.base[i]); ch = true; } for (const i of now) if (!hid.has(i)) { im.setMatrixAt(i, Z); ch = true; } im.userData.hid = now; if (ch) im.instanceMatrix.needsUpdate = true; }); }; }
// Stimmung
const _mood = mood; mood = function (m) { if (m === 'grey') { skyU.top.value.set(0x8a9ab0); skyU.hor.value.set(0xdcd8cc); sun.color.set(0xfff0dc); sun.intensity = 2.6; hemi.intensity = 1.4; scene.fog.color.set(0xd8d4c8); return; } _mood(m); };
// weichere, feinere Schatten
sun.shadow.mapSize.set(4096, 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.radius = 3;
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
const DW = 0.45, BS = 2.4;
const wolf = makeWolf(), grey = makeWolf(), pack = [...Array(9)].map(makeWolf), cat = makeSmilo(), bison = makeBison();
const femur = makeBone(scene, fossilM2);
function hideAll() { [wolf, grey, ...pack, cat].forEach(o => poseCarn(o, { vis: false })); poseDeer(bison, { vis: false }); femur.visible = false; tarBones.visible = false; }
function resetWorld() { rex.root.visible = false; ui = []; svg = []; badge.style.display = 'none'; cta.style.display = 'none'; FILT = 'none'; BOK = 1; }
function stage(i, T, md = 'day') { mood(md); ground.visible = false; sky.visible = true; world.visible = true; GRASS.visible = false; scene.background = null; scene.fog.near = 120; scene.fog.far = 1100; hideAll(); tarBubbles(T); }
const W_ = (o, opt) => poseWolf(o, Object.assign({ T: GT, m: DW, fang: 1, s: 1.08 }, opt));
const C_ = (o, opt) => poseSmilo(o, Object.assign({ T: GT }, opt));
const B0 = V(0, 0, 0);
function deadBison(p, yaw = -1.57, side = 1, vis = true) { poseDeer(bison, { pos: p, yaw, s: BS, dead: 1, side, neck: 0.35, head: 0.5, headY: -0.3, T: 0, vis }); }
function walkC(fn, o, a, b, k, opt = {}, stride = 0.3, gait = 'walk') { const p = a.clone().lerp(b, clamp(k)); const s = opt.s || 1; fn(o, Object.assign({ pos: p, yaw: yawTo(a, b), walk: a.distanceTo(p) / s / stepDist(stride, gait), stride: k > 0 && k < 1 ? stride : 0, gait }, opt)); return p; }
const shots = [
  // 0: Wolf an der Beute – Säbelzahnkatze kommt und klaut sie
  (T) => { stage(0, T); badge.style.display = T < 2.6 ? 'block' : 'none'; sunAt2(B0, 10); deadBison(B0); const tK = WP(0, 'säbelzahnkatze'), tW = WP(0, 'weg'); const run = clamp((T - tW + 0.6) / 1.2);
    const WP0 = V(1.6, 0, 1.6); if (run <= 0) W_(wolf, { m: 0, fang: 0, s: 1, pos: WP0, yaw: -2.4, neck: 0.4, head: 0.7, jaw: 0.3 + 0.2 * Math.sin(T * 6), T }); else walkC(W_, wolf, WP0, V(7, 0, 5), run, { m: 0, fang: 0, s: 1, neck: -0.1, head: 0.3, ear: -0.5, tailUp: -0.5 }, 0.45, 'trot');
    const ck = clamp((T - tK + 0.6) / 1.4); const CA = V(-9, 0, 4), CB = V(-3.1, 0, 1.7); walkC(C_, cat, CA, CB, ck, { neck: ck >= 1 ? -0.3 : -0.1, head: 0.35, jaw: ck >= 1 ? 0.9 : 0.1, ear: -0.6, crouch: ck >= 1 ? 0.15 : 0.35, s: 1.45 }, 0.42, 'trot');
    const k = ease(clamp((T - S[0].start) / 4)); cm(V(lerp(3, 1.5, k), lerp(2.2, 3.2, k), lerp(8, 10, k)), V(-0.3, 0.8, 0), 44, T);
    chip('🐺 WOLF', 540, 470, kk(T, 0, 'wolf'), '#9aa4b0'); chip('🐯 SÄBELZAHNKATZE', 540, 560, kk(T, 0, 'säbelzahnkatze'), '#e8483b'); icon(false, 540, 1340, kk(T, 0, 'weg')); },
  // 1: schwerer und breiter – ein Viertel mehr als jeder Wolf
  (T) => { stage(1, T); sunAt2(B0, 8); const tS = WP(1, 'schwerer'), tV = WP(1, 'viertel'); const g = ease(clamp((T - tS + 0.2) / 1.6));
    W_(wolf, { pos: V(0.2, 0, 0), yaw: Math.PI / 2 - 0.2, m: lerp(0, DW, g), s: lerp(1, 1.08, g), fang: 0, neck: -0.3, head: 0.35, ear: 0.2, T });
    const gv = clamp((T - tV + 0.3) / 0.5); W_(grey, { pos: V(-1.3, 0, 0.8), yaw: Math.PI / 2 - 0.2, m: 0, s: 1, fang: 0, neck: -0.35, head: 0.35, T, vis: gv > 0 });
    cm(V(-0.2, 1.6, 8), V(-0.4, 0.6, 0.3), 40, T, 0.02); measureV(carnBody(wolf, 0, 0.3).add(V(0, 0.2, 0)), carnBody(wolf, 0, -0.3).add(V(0, -0.2, 0)), kk(T, 1, 'breiter', 0.6), '');
    chip('💪 SCHWERER & BREITER', 540, 470, kk(T, 1, 'schwerer'), '#2fbf5b'); chip('⚖️ +25 % GEWICHT', 540, 560, kk(T, 1, 'viertel'), '#2fbf5b'); if (gv > 0) { label3('GRAUWOLF', carnHead(grey, 0.1, 0.35), gv, 0, -40); label3('DU', carnHead(wolf, 0.1, 0.4), gv, 0, -40); } },
  // 2: Dolch-Zähne – die Katze reißt den Bison weg
  (T) => { stage(2, T); sunAt2(B0, 10); const tR = WP(2, 'reißt'); const bite = ease(clamp((T - tR + 0.3) / 0.35)), drag = ease(clamp((T - tR - 0.05) / 2.6));
    const DV = V(-3.2, 0, 0.5), dv = DV.clone().multiplyScalar(drag); deadBison(B0.clone().add(dv), -1.57 + 0.2 * drag, -1); const nk = deerHead(bison, -0.02, 0.03); nk.y = 0; nk.x -= 0.12;
    const cy = Math.atan2(-DV.x, -DV.z), BITE = { yaw: cy, neck: 0.1, head: 0.45, jaw: 0.35, crouch: 0.3, ear: -0.6, s: 1.45, T: 0 };
    C_(cat, Object.assign({ pos: V(0, 0, 0) }, BITE)); const off = carnHead(cat, 0.14, -0.06); off.y = 0; const cp = nk.clone().sub(off), cpre = cp.clone().sub(V(Math.sin(cy), 0, Math.cos(cy)).multiplyScalar(0.75)), cpos = cpre.clone().lerp(cp, bite);
    C_(cat, { pos: cpre, yaw: cy, neck: -0.25, head: 0.2, jaw: 0, s: 1.45, T: 0 }); const hp = carnHead(cat, 0.12, -0.05);
    C_(cat, { pos: cpos, yaw: cy, neck: lerp(-0.25, 0.1, bite), head: lerp(0.2, 0.45, bite), jaw: lerp(0.9 + 0.1 * Math.sin(T * 3), 0.35, bite), crouch: lerp(0.15, 0.3, bite), ear: -0.6, walk: -drag * 2.4, stride: drag > 0 && drag < 1 ? 0.16 : 0, s: 1.45 });
    W_(wolf, { pos: V(2.6, 0, 2.2), yaw: -2.2, neck: -0.2, head: 0.4, ear: -0.5, crouch: 0.3, tailUp: -0.4, jaw: 0.3, fang: 0 });
    const z = 1 - ease(clamp((T - tR + 0.4) / 1.0)); cm(hp.clone().add(V(0.9, 0.3, 2.7)).lerp(V(1.0, 2.6, 7.8).add(dv), 1 - z), hp.clone().add(V(-0.25 * z, 0, 0)).lerp(V(-2.3, 0.7, 0.6).add(dv), 1 - z), 40, T, 0.02);
    if (z > 0.6 && bite <= 0) measureV(carnHead(cat, 0.12, -0.05), carnHead(cat, 0.12, -0.21), kk(T, 2, 'dolche', 0.5), '18 CM');
    chip('🗡️ ZÄHNE WIE DOLCHE', 540, 470, kk(T, 2, 'dolche'), '#e8483b'); chip('🦬 BISON WEG', 540, 560, kk(T, 2, 'bison'), '#e8483b'); },
  // 3: größere Zähne – Biss zerbeißt Knochen
  (T) => { stage(3, T); sunAt2(B0, 8); const tZ = WP(3, 'zähne'), tK = WP(3, 'knochen'); const f = ease(clamp((T - tZ + 0.2) / 1.3)); const bite = clamp((T - tK + 0.3) / 0.4); const P = V(0, 0, 0);
    W_(wolf, { pos: P, yaw: Math.PI / 2, fang: f, neck: lerp(-0.3, 0.25, bite), head: lerp(0.3, 0.6, bite), jaw: bite > 0 ? (bite < 1 ? 0.9 * (1 - bite) : 0.05) : 0.75, ear: 0.1, T });
    const hp = carnHead(wolf, 0.2, -0.04); femur.visible = bite > 0; femur.position.copy(hp.clone().add(V(0.05, -0.02, 0))); femur.rotation.set(0, 0, 0.1); femur.scale.setScalar(0.75);
    W_(wolf, { pos: P, yaw: Math.PI / 2, fang: 0, neck: -0.3, head: 0.3, jaw: 0, T: 0 }); const hc = carnHead(wolf, 0.2, -0.04); cm(hc.clone().add(V(0.7, 0.3, 2.2)), hc.clone().add(V(-0.15, -0.05, 0)), 38, T, 0.02);
    W_(wolf, { pos: P, yaw: Math.PI / 2, fang: f, neck: lerp(-0.3, 0.25, bite), head: lerp(0.3, 0.6, bite), jaw: bite > 0 ? (bite < 1 ? 0.9 * (1 - bite) : 0.05) : 0.75, ear: 0.1, T }); burst(hp.clone().add(V(0, 0.1, 0)), clamp((T - tK) / 0.7), 'KNACK!');
    chip('🦷 GRÖSSERE ZÄHNE', 540, 470, kk(T, 3, 'zähne'), '#2fbf5b'); chip('💥 STARKER BISS', 540, 560, kk(T, 3, 'biss'), '#2fbf5b'); chip('🦴 KNOCHEN ZERBEISSEN', 540, 650, kk(T, 3, 'knochen'), '#2fbf5b'); },
  // 4: allein keine Chance
  (T) => { stage(4, T); sunAt2(B0, 8); const sw = Math.max(0, Math.sin((T - S[4].start) * 4)); deadBison(V(-4.2, 0, 0.4));
    C_(cat, { pos: V(-0.9, 0, 0.3), yaw: Math.PI / 2, neck: -0.2, head: 0.3, jaw: 0.8, ear: -0.7, s: 1.5, feet: [V(0, 0.25 * sw, 0.3 * sw), null, null, null] });
    const bk = ease(clamp((T - WP(4, 'chance') + 0.3) / 0.8)); W_(wolf, { pos: V(1.5 + 0.8 * bk, 0, 0.3), yaw: -Math.PI / 2, neck: -0.1, head: 0.4, jaw: 0.6, ear: -0.4, crouch: 0.35, tailUp: -0.5 });
    cm(V(0.4, 1.6, 6.5), V(0.2, 0.7, 0.3), 42, T); chip('🐺 1 GEGEN 1 🐯', 540, 470, kk(T, 4, 'allein'), '#e8483b'); icon(false, 540, 1340, kk(T, 4, 'chance')); },
  // 5: Rudel – zehn Wölfe vertreiben die Katze
  (T) => { stage(5, T); sunAt2(B0, 12); deadBison(V(0.2, 0, -1.3)); const tR = WP(5, 'rudel'), tZ = WP(5, 'zurück'); const come = clamp((T - tR + 0.4) / 2.2); const leave = clamp((T - tZ + 0.3) / 2.5);
    const C0 = V(0, 0, 1.5), RC = V(0, 0, 0.4); const away = V(-12, 0, 7); if (leave <= 0) C_(cat, { pos: C0, yaw: 0.3 * Math.sin(T * 1.5), neck: -0.2, head: 0.3, jaw: 0.6 + 0.3 * Math.sin(T * 4), ear: -0.7, crouch: 0.25, s: 1.5 }); else walkC(C_, cat, C0, away, leave, { s: 1.5, neck: -0.1, head: 0.35, ear: -0.5, tailUp: -0.3 }, 0.45, 'trot');
    const all = [wolf, ...pack]; all.forEach((w, i) => { const a = i / all.length * 6.283 + 0.3; const E = RC.clone().add(V(Math.cos(a) * 3.9, 0, Math.sin(a) * 3.3)); const St = RC.clone().add(V(Math.cos(a) * 12, 0, Math.sin(a) * 10)); const kk2 = clamp(come * 1.2 - i * 0.03);
      if (kk2 < 1) walkC(W_, w, St, E, kk2, { neck: -0.15, head: 0.4, ear: 0.3, s: 1.05 }, 0.45, 'trot'); else W_(w, { pos: E, yaw: yawTo(E, leave > 0 ? cat.root.position : C0), neck: -0.05, head: 0.45, jaw: 0.4 + 0.2 * Math.sin(T * 5 + i), crouch: 0.2, s: 1.05 }); });
    const k = ease(clamp((T - S[5].start) / 3)); cm(V(lerp(2, 4, k), lerp(4, 7.5, k), lerp(8, 11, k)), C0.clone().add(V(0, 0.4, 0)), 46, T);
    counter(`${Math.min(10, Math.max(1, Math.round(1 + 9 * come)))} WÖLFE`, kk(T, 5, 'rudel')); chip('🐺 RUDEL', 540, 470, kk(T, 5, 'rudel'), '#2fbf5b'); chip('🐯 ZIEHT SICH ZURÜCK', 540, 560, kk(T, 5, 'zurück'), '#2fbf5b'); },
  // 6: verletzter Bison flüchtet in die Teergrube – bleibt kleben
  (T) => { stage(6, T); sunAt2(TP, 12); const tT = WP(6, 'teergrube'), tK = WP(6, 'kleben'); const run = clamp((T - S[6].start) / (tT - S[6].start + 0.8)); const sink = ease(clamp((T - tT - 0.4) / 5));
    const A = TP.clone().add(V(-14, 0, 6)), Bp = TP.clone().add(V(-0.5, 0, 0.5)); const p = A.clone().lerp(Bp, easeOut(run)); p.y = -1.0 * sink; const st = run < 1;
    poseDeer(bison, { pos: p, yaw: yawTo(A, Bp), s: BS, walk: A.distanceTo(p) / BS / stepDist(0.4, 'trot'), stride: st ? 0.4 : 0, gait: 'trot', neck: st ? -0.6 : -0.9 + 0.3 * Math.sin(T * 3), head: 0.9, roll: st ? 0 : 0.08 * Math.sin(T * 2.5), T });
    cm(TP.clone().add(V(-5, 3.2, 12)), TP.clone().add(V(-3, 0.6, 0)).lerp(p, 0.6), 46, T); if (T > tT) ring(p.clone().add(V(0, 0.05, 0)), kk(T, 6, 'kleben'), '#ffe14a', 140);
    chip('🩸 VERLETZTER BISON', 540, 470, kk(T, 6, 'verletzte'), '#f3c63f'); chip('⚫ TEERGRUBE', 540, 560, kk(T, 6, 'teergrube'), '#e8483b'); chip('🪤 KLEBT FÜR IMMER', 540, 650, kk(T, 6, 'kleben'), '#e8483b'); },
  // 7: Wölfe warten am Rand – die Katze springt zuerst hinein
  (T) => { stage(7, T); sunAt2(TP, 12); const Bp = TP.clone().add(V(-0.5, -1.0, 0.5)); poseDeer(bison, { pos: Bp.clone().add(V(0, -0.25 * clamp((T - S[7].start) / 5), 0)), yaw: 0.6, s: BS, neck: -0.9 + 0.3 * Math.sin(T * 2), head: 0.9, T });
    const all = [wolf, ...pack.slice(0, 5)]; all.forEach((w, i) => { const a = Math.PI * 0.6 + i * 0.32; const E = TP.clone().add(V(Math.cos(a) * (TPR + 1.4), 0, Math.sin(a) * (TPR + 1.4))); W_(w, { pos: E, yaw: yawTo(E, TP), crouch: 0.55, neck: -0.2, head: 0.4, ear: 0.3, tailUp: 0.1 * Math.sin(T * 2 + i), s: 1.05 }); });
    const tJ = WP(7, 'hineinspringt'), tF = WP(7, 'feststeckt'); const j = clamp((T - tJ + 0.4) / 0.9); const sink = ease(clamp((T - tJ - 0.5) / 4)); const CA = TP.clone().add(V(TPR + 3, 0, -2)), CB = TP.clone().add(V(1.2, 0, -0.4));
    if (j <= 0) C_(cat, { pos: CA, yaw: yawTo(CA, CB), neck: -0.2, head: 0.4, crouch: 0.5, ear: -0.3, s: 1.45 }); else { const p = CA.clone().lerp(CB, ease(j)); p.y = Math.sin(Math.PI * j) * 1.4 - (j >= 1 ? 0.7 * sink : 0); C_(cat, { pos: p, yaw: yawTo(CA, CB), jump: j < 1 ? Math.sin(Math.PI * j) : 0, neck: j >= 1 ? -0.5 + 0.2 * Math.sin(T * 5) : -0.2, head: 0.3, jaw: j >= 1 ? 0.8 : 0.4, ear: -0.7, roll: j >= 1 ? 0.1 * Math.sin(T * 4) : 0, s: 1.45 }); }
    cm(TP.clone().add(V(-4, 7.5, 16)), TP.clone().add(V(-2.5, 0.3, 2)), 46, T); chip('⏳ AM RAND WARTEN', 540, 470, kk(T, 7, 'wartest'), '#2fbf5b'); chip('🐯 STECKT SELBST FEST', 540, 560, kk(T, 7, 'feststeckt'), '#2fbf5b'); icon(true, 540, 1340, kk(T, 7, 'feststeckt')); },
  // 8: gab es wirklich – bis vor 13.000 Jahren in Amerika
  (T) => { stage(8, T); const P = V(0, 0, 0); sunAt2(P, 8); W_(wolf, { pos: P, yaw: 0.6 + 0.15 * Math.sin(T * 0.4), neck: -0.4, head: 0.3, headY: 0.2 * Math.sin(T * 0.6), ear: 0.3, T });
    const k = ease(clamp((T - S[8].start) / 5)); cm(V(lerp(2.8, 1.8, k), lerp(0.7, 1.0, k), lerp(4.2, 3.4, k)), V(0, 0.75, 0), 40, T, 0.03);
    chip('✅ GAB ES WIRKLICH', 540, 470, kk(T, 8, 'wirklich'), '#2fbf5b'); chip('🌎 AMERIKA', 540, 560, kk(T, 8, 'amerika'), '#f3c63f'); chip('⏳ VOR 13.000 JAHREN', 540, 650, kk(T, 8, 'dreizehntausend'), '#f3c63f'); },
  // 9: Teergruben von Los Angeles – über 4000 gefunden
  (T) => { stage(9, T, 'grey'); sunAt2(TP, 10); tarBones.visible = true; const k = ease(clamp((T - S[9].start) / 6)); cm(TP.clone().add(V(lerp(-1, 1, k), lerp(9, 6, k), lerp(9, 7, k))), TP.clone().add(V(0, 0, 0)), 44, T, 0.01);
    const c = clamp((T - WP(9, 'viertausend') + 0.6) / 1.2); counter(`${Math.round(4000 * ease(c))}+ 💀`, c > 0 ? 1 : 0);
    chip('🙃 NICHT IMMER GEKLAPPT', 540, 470, kk(T, 9, 'geklappt'), '#e8483b'); chip('🏙️ LOS ANGELES', 540, 560, kk(T, 9, 'los'), '#f3c63f'); },
  // 10: kein echter Wolf – Abspaltung vor fast 6 Mio. Jahren
  (T) => { stage(10, T); sunAt2(B0, 8); W_(wolf, { pos: V(0.8, 0, 0), yaw: -0.5, neck: -0.35, head: 0.35, ear: 0.2, T }); W_(grey, { pos: V(-0.8, 0, 0), yaw: 0.5, m: 0, s: 1, fang: 0, neck: -0.35, head: 0.35, T });
    cm(V(0, 1.3, 5.2), V(0, 0.7, 0), 40, T, 0.02); const sp = clamp((T - WP(10, 'abgespalten') + 0.8) / 1.2);
    if (sp > 0) { const [x1, y1] = proj(carnHead(grey, 0.1, 0.5)), [x2, y2] = proj(carnHead(wolf, 0.1, 0.5)); const xm = (x1 + x2) / 2, ym = Math.min(y1, y2) - 260; const e = ease(sp);
      svg.push(`<path d="M${xm} ${ym - 120} L${xm} ${ym} M${xm} ${ym} L${lerp(xm, x1, e)} ${lerp(ym, y1 - 40, e)} M${xm} ${ym} L${lerp(xm, x2, e)} ${lerp(ym, y2 - 40, e)}" stroke="#000" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M${xm} ${ym - 120} L${xm} ${ym} M${xm} ${ym} L${lerp(xm, x1, e)} ${lerp(ym, y1 - 40, e)} M${xm} ${ym} L${lerp(xm, x2, e)} ${lerp(ym, y2 - 40, e)}" stroke="#ffe14a" stroke-width="9" fill="none" stroke-linecap="round"/>`);
      if (sp > 0.6) svg.push(`<text x="${xm}" y="${ym - 140}" text-anchor="middle" font-family="M" font-weight="900" font-size="52" fill="#ffe14a" stroke="#000" stroke-width="10" paint-order="stroke">VOR 6 MIO. JAHREN</text>`); }
    label3('GRAUWOLF', carnHead(grey, 0.1, 0.35), kk(T, 10, 'echter')); label3('SCHRECKENSWOLF', carnHead(wolf, 0.1, 0.4), kk(T, 10, 'echter'));
    chip('🧬 KEIN ECHTER WOLF', 540, 470, kk(T, 10, 'echter'), '#e8483b'); chip('👪 NUR ENTFERNT VERWANDT', 540, 560, kk(T, 10, 'verwandter'), '#f3c63f'); },
  // 11: Held – Heulen im Abendlicht
  (T) => { stage(11, T, 'dusk'); const P = V(0, 0, 0); sunAt2(P, 8); const how = clamp((T - S[11].start - 0.3) / 0.8); W_(wolf, { pos: P, yaw: 0.5, neck: lerp(-0.35, -1.0, how), head: lerp(0.35, -0.6, how), jaw: 0.35 * how, ear: 0.3, T });
    const u = ease(clamp((T - S[11].start) / 3)); cm(V(lerp(2.6, 2.0, u), lerp(0.3, 0.5, u), lerp(3.6, 3.0, u)), V(0, 0.9, 0), 44, T, 0.04);
    chip('💪 SCHWERER', 540, 470, clamp((T - S[11].start - 0.1) / 0.3)); chip('🦷 KNOCHENBRECHER', 540, 560, clamp((T - S[11].start - 0.4) / 0.3)); chip('🐺 RUDEL', 540, 650, clamp((T - S[11].start - 0.7) / 0.3));
    title('SCHRECKENSWOLF', 380, kk(T, 11, 'schreckenswolf'), 96); cta.style.display = T > WP(11, 'gebaut') + 0.4 ? 'block' : 'none'; },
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
window.__ = { V, scene, camera, cam, cm, poseWolf, poseSmilo, poseDeer, wolf, grey, pack, cat, bison, TP, mood, sunAt2, stage };
