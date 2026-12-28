// Procedural textures and small mesh helpers. Everything is seeded: the same frame always looks the same.
import * as THREE from 'three';
import { rng } from '../../src/lib/zodiac.js';

const table = Float32Array.from({ length: 4096 }, ((r) => () => r())(rng('noise')));
const lat = (x, y, z) => table[(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & 4095];
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const s = (v) => v * v * (3 - 2 * v), u = s(x - xi), v = s(y - yi), w = s(z - zi), m = (a, b, k) => a + (b - a) * k;
  const e = (k) => m(m(lat(xi, yi, zi + k), lat(xi + 1, yi, zi + k), u), m(lat(xi, yi + 1, zi + k), lat(xi + 1, yi + 1, zi + k), u), v);
  return m(e(0), e(1), w);
}
export function fbm(x, y, z, n = 5) { let a = 0, k = 0.5; for (let i = 0; i < n; i++) { a += k * noise(x, y, z); x = x * 2 + 7.1; y = y * 2 + 3.7; z = z * 2 + 1.3; k /= 2; } return a; }

const texture = (canvas, color = true) => { const t = new THREE.CanvasTexture(canvas); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export function paint(w, h, draw, color) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return texture(c, color); }

/** Equirectangular texture from f(x, y, z on the unit sphere) => [r, g, b]. */
function globe(w, f, color) {
  return paint(w, w / 2, (ctx, W, H) => {
    const img = ctx.createImageData(W, H);
    for (let j = 0, i = 0; j < H; j++) {
      const th = (j / H) * Math.PI, y = Math.cos(th), k = Math.sin(th);
      for (let q = 0; q < W; q++) { const a = (q / W) * Math.PI * 2; const c = f(k * Math.cos(a), y, k * Math.sin(a)); img.data[i++] = c[0]; img.data[i++] = c[1]; img.data[i++] = c[2]; img.data[i++] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }, color);
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const step = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// Same light and shade pairs as src/lib/orrery.js, with surface detail.
const PLANET = {
  sun: ['#fff0c4', '#ffb347'], moon: ['#e9e4da', '#8d877d'], mercury: ['#d8cfc4', '#7d7165'], venus: ['#f6e3b4', '#c79a58'], mars: ['#f0936b', '#8f3f25'],
  jupiter: ['#f2d9b8', '#a8714a'], saturn: ['#f3dfa6', '#b8955a'], uranus: ['#c3eef0', '#83c3c8'], neptune: ['#8fb1ff', '#4767c9'], pluto: ['#e0cbb8', '#8a6f5c'],
};
export function planetTexture(id) {
  if (id === 'earth') return globe(512, (x, y, z) => {
    const land = step(0.5, 0.55, fbm(x * 1.7 + 4, y * 1.7, z * 1.7 + 2)), cloud = step(0.52, 0.72, fbm(x * 3 + 9, y * 5, z * 3));
    return mix(mix(mix([42, 104, 184], [98, 142, 92], land), [230, 238, 245], step(0.86, 0.93, Math.abs(y))), [245, 249, 255], cloud * 0.85);
  });
  const [a, b] = PLANET[id].map(rgb);
  const gas = ['jupiter', 'saturn', 'uranus', 'neptune', 'venus'].includes(id), k = { jupiter: 7, saturn: 9, uranus: 2, neptune: 3, venus: 4 }[id];
  return globe(256, (x, y, z) => mix(a, b, gas ? step(0.25, 0.75, fbm(x * 0.7, y * k + fbm(x * 2, y * 4, z * 2) * 1.1, z * 0.7, 4)) : step(0.3, 0.62, fbm(x * 3, y * 3, z * 3))));
}

/** Moon colour and height maps with maria and a few hundred craters. */
export function moonTextures() {
  const r = rng('moon craters');
  const craters = Array.from({ length: 420 }, () => { const z = r() * 2 - 1, a = r() * 6.283, k = Math.sqrt(1 - z * z); return [k * Math.cos(a), z, k * Math.sin(a), 0.012 + 0.11 * r() ** 5, r()]; });
  const height = (x, y, z) => {
    let h = 0, bright = 0;
    for (const [cx, cy, cz, s, f] of craters) {
      const dx = x - cx, dy = y - cy, dz = z - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) / s;
      if (d < 1) h += (d * d - 0.75) * 0.9 * Math.min(1, s * 16); else if (d < 1.5) h += (1.5 - d) * 0.45 * Math.min(1, s * 16);
      if (f > 0.93 && d < 9) bright += 0.35 * (1 - d / 9) * step(0.45, 0.7, noise(Math.atan2(dy, dx) * 5 + cx * 9, cy * 9, 1));
    }
    return [h, bright];
  };
  const cache = [];
  const map = globe(2048, (x, y, z) => {
    const [h, bright] = height(x, y, z); cache.push(h);
    const mare = step(0.4, 0.5, fbm(x * 1.5 + 2.2, y * 1.5 + 5, z * 1.5, 3) + 0.22 * (fbm(x * 9, y * 9, z * 9, 4) - 0.47)), grain = fbm(x * 16, y * 16, z * 16, 5) - 0.48;
    const v = 208 - mare * 82 + grain * 130 + h * 30 + bright * 30;
    return [v, v * 0.975, v * 0.93];
  });
  let i = 0;
  const bump = globe(2048, (x, y, z) => { const v = 128 + cache[i++] * 70 + (fbm(x * 18, y * 18, z * 18, 3) - 0.44) * 60; return [v, v, v]; }, false);
  return { map, bump };
}

const glowMap = paint(256, 256, (c) => {
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, `rgb(255 255 255 / ${((1 - i / 16) ** 2.6).toFixed(4)})`);
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
});
export function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size); return s;
}
export function glyphSprite(char, color, size) {
  const map = paint(160, 160, (c) => { c.font = "112px 'Noto Sans Symbols'"; c.textAlign = 'center'; c.fillStyle = '#fff'; const m = c.measureText(char); c.fillText(char, 80, 80 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false }));
  s.scale.setScalar(size); return s;
}

const flat = (color, opacity) => new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false });
export const circle = (r, tube, color, opacity) => new THREE.Mesh(new THREE.TorusGeometry(r, tube, 5, 200), flat(color, opacity));
export function rod(a, b, r, color, opacity) {
  const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5, 1, true), flat(color, opacity));
  m.position.copy(va).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}
export const loop = (pts, r, color, opacity) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), true), 220, r, 5, true), flat(color, opacity));

export function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, 1.5 * Math.PI); return s;
}
/** Flat rounded panel whose UVs cover [u0, v0, u1, v1] of a texture. */
export function panel(w, h, r, [u0, v0, u1, v1] = [0, 0, 1, 1]) {
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 16), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, u0 + (u1 - u0) * (p.getX(i) / w + 0.5), v0 + (v1 - v0) * (p.getY(i) / h + 0.5));
  return g;
}
