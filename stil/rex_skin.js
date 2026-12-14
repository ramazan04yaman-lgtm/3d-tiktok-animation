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
