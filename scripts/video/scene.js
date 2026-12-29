// The whole film as a pure function of time: window.renderAt(seconds) draws one frame.
import './scene.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { chart, helio } from '../../src/lib/astro.js';
import { SIGNS, glyph, rng } from '../../src/lib/zodiac.js';
import { STAR_TEXT, POINTS } from '../../src/lib/cosmos.js';
import STARS from '../../src/lib/stars.json' with { type: 'json' };
import { NAV, SCENE } from '../../src/lib/ui.js';
import { COPY, LIGHT_YEARS } from './copy.js';
import { planetTexture, moonTextures, glow, glyphSprite, circle, rod, loop, paint, panel, roundRect } from './textures.js';

const query = new URLSearchParams(location.search), lang = query.get('lang') ?? 'de';
const GOLD = '#c8a96a', FG = '#f2ede4', EL = { fire: '#e8795a', earth: '#9cbf74', air: '#a7c7ef', water: '#5cc2b8' };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- time ----------
const clamp = (x) => Math.max(0, Math.min(1, x));
const io = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const sine = (k) => 0.5 - Math.cos(k * Math.PI) / 2;
const out = (k) => (k >= 1 ? 1 : 1 - 2 ** (-9 * k) * (1 - k));
const seg = (t, a, b, e = io) => e(clamp((t - a) / (b - a)));
const lerp = (a, b, k) => a + (b - a) * k;
/** 0 to 1 at `a`, back to 0 at `b`. */
const span = (t, a, b, i = 0.8, o = 0.7) => seg(t, a, a + i) * (1 - seg(t, b - o, b));
/** Keyframes [[time, [values]], ...], eased between neighbours. */
const keys = (t, list, e = io) => {
  const i = list.findIndex((k) => k[0] > t);
  if (i === 0) return list[0][1]; if (i < 0) return list.at(-1)[1];
  const [a, b] = [list[i - 1], list[i]], k = seg(t, a[0], b[0], e);
  return a[1].map((v, j) => lerp(v, b[1][j], k));
};

// ---------- stage ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(devicePixelRatio); renderer.setSize(1920, 1080, false);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 200);
const px = (x, y) => [(x - 960) * 0.0058385, (540 - y) * 0.0058385]; // 1920x1080 pixel to world at z = 0
const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const key = new THREE.DirectionalLight('#fff1dc', 1), moonLight = new THREE.DirectionalLight('#fff8ec', 1), fill = new THREE.AmbientLight('#8fa4c8', 1);
scene.add(key, key.target, moonLight, moonLight.target, fill);

/** Multiplies the opacity of everything in an object by k. */
const fade = (obj, k) => {
  obj.visible = k > 0.002;
  if (obj.visible) obj.traverse((o) => { if (!o.material) return; const m = o.material; m.userData.o ??= m.opacity; m.transparent = true; m.opacity = m.userData.o * (o.userData.k ?? 1) * k; });
};
const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); scene.add(g); return g; };

// Backdrop: near-black with two soft colour clouds, dithered so the gradients do not band.
const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: { a: { value: V(0, 0, 0) }, b: { value: V(0, 0, 0) }, ca: { value: new THREE.Color() }, cb: { value: new THREE.Color() } },
  vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
  fragmentShader: `varying vec2 p; uniform vec3 a, b, ca, cb;
    float g(vec3 c){ vec2 d = (p - c.xy) * vec2(1.78, 1.) / c.z; return exp(-dot(d, d)); }
    void main(){ vec3 c = vec3(.043,.039,.051) + 1.2 * (ca * g(a) + cb * g(b));
      c *= 1. - .18 * smoothstep(.7, 1.5, length(p));
      vec3 n = fract(52.9829189 * fract(vec3(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)) + vec3(0., .37, .71))));
      gl_FragColor = vec4(c + (n - .5) / 100., 1.); }`,
}));
back.renderOrder = -1000; back.frustumCulled = false; scene.add(back);

// Stars: a wrapping tunnel. Fast travel stretches each star into a streak.
const R = rng('video'), N = 2200, DEPTH = 70;
const starGeo = new THREE.BufferGeometry();
{
  const pos = [], seed = [];
  for (let i = 0; i < N; i++) { const a = R() * 6.283, d = 1.2 + 26 * Math.sqrt(R()), p = [Math.cos(a) * d, Math.sin(a) * d * 0.7, R() * DEPTH], s = R(), h = R(); for (const e of [0, 1]) { pos.push(...p); seed.push(s, h, e); } }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); starGeo.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 3));
}
const starUni = { travel: { value: 0 }, streak: { value: 0 }, time: { value: 0 }, scale: { value: devicePixelRatio }, dim: { value: 1 } };
const starMat = (points) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: starUni,
  vertexShader: `attribute vec3 seed; uniform float travel, streak, time, scale, dim; varying vec4 c;
    void main(){ vec3 p = position; float z = mod(p.z + travel, ${DEPTH}.); p.z = z - 62.${points ? '' : ' - seed.z * streak'};
      vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v;
      float bright = pow(seed.x, 3.); float near = smoothstep(0., 14., z) * (1. - smoothstep(${DEPTH - 9}., ${DEPTH - 2}., z));
      float tw = .82 + .18 * sin(time * (1. + seed.y * 2.) + seed.x * 90.);
      vec3 tint = mix(vec3(1., .86, .68), vec3(.74, .84, 1.), seed.y);
      ${points ? `gl_PointSize = scale * clamp((2.2 + 5. * bright) * 26. / -v.z, 1.6, 9.); c = vec4(tint, near * tw * dim * (.25 + .75 * bright));` : `c = vec4(tint, near * dim * min(.75, streak * .28) * (.2 + bright) * (1. - seed.z));`} }`,
  fragmentShader: points ? 'varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c.rgb, c.a * pow(max(0., 1. - d), 1.6)); }' : 'varying vec4 c; void main(){ gl_FragColor = c; }',
});
const starDots = new THREE.Points(starGeo, starMat(true)), starLines = new THREE.LineSegments(starGeo, starMat(false));
starDots.frustumCulled = starLines.frustumCulled = false; starDots.renderOrder = starLines.renderOrder = -900; scene.add(starDots, starLines);
const SURGE = [[-2.2, 3.6, 95], [6.9, 9.4, 26], [34, 35.9, 16], [43.2, 45, 16], [50.8, 52.6, 20], [57.9, 59.6, 24], [65.6, 67.6, 26], [69.9, 71.6, 16]];
const travel = (t) => t * 0.35 + SURGE.reduce((s, [a, b, d]) => s + d * seg(t, a, b, sine), 0);

// Shooting star: a tapered streak crossing the sky.
const meteor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(-0.5, 0, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: paint(256, 16, (c) => {
  const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgb(255 255 255 / 0)'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 8); c.lineTo(250, 4); c.arc(250, 8, 4, -1.57, 1.57); c.fill(); }) }));
scene.add(meteor);
const METEORS = [[2.0, 1500, 60, 700, 330], [71.4, 420, 90, 1150, 330], [54.8, 1840, 60, 1330, 260]];

// ---------- solar system ----------
const PERIOD = { mercury: 88, venus: 224.7, earth: 365.26, mars: 687, jupiter: 4332.6, saturn: 10759, uranus: 30688, neptune: 60182 };
const SIZE = { mercury: 0.022, venus: 0.035, earth: 0.04, mars: 0.03, jupiter: 0.085, saturn: 0.07, uranus: 0.054, neptune: 0.052 };
const TEX = Object.fromEntries(['sun', 'moon', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'].map((id) => [id, planetTexture(id)]));
const ball = new THREE.SphereGeometry(1, 40, 28);
const planet = (id, r) => { const m = new THREE.Mesh(ball, id === 'sun' ? new THREE.MeshBasicMaterial({ map: TEX.sun }) : new THREE.MeshStandardMaterial({ map: TEX[id], roughness: 1, emissive: '#ffffff', emissiveMap: TEX[id], emissiveIntensity: 0.2 })); m.scale.setScalar(r); return m; };
const squash = ([x, y, z]) => { const r = Math.hypot(x, y, z), k = (0.225 * r ** 0.42) / r; return [x * k, y * k, z * k]; };
const EPOCH = Date.UTC(2026, 11, 28);
const at = (id, days) => squash(helio(id, new Date(EPOCH + days * 864e5)));

function saturnRing(r) {
  const map = paint(256, 4, (c) => { for (let i = 0; i < 256; i++) { const k = i / 256, gap = k > 0.62 && k < 0.68 ? 0.05 : 1; c.fillStyle = `rgb(233 212 158 / ${(gap * (0.35 + 0.5 * Math.abs(Math.sin(k * 23) * Math.cos(k * 9))) * Math.min(1, (1 - k) * 12)).toFixed(3)})`; c.fillRect(i, 0, 1, 4); } });
  const g = new THREE.RingGeometry(r * 1.3, r * 2.35, 96), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) / r - 1.3) / 1.05, 0.5);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
}
/** Zodiac band in the xy plane: two rims, twelve dividers, coloured signs. */
function zodiac(r, band, tube, size, rim = GOLD, strength = 1) {
  const g = new THREE.Group(); g.add(circle(r - band, tube, rim, 0.55 * strength), circle(r + band, tube, rim, 0.55 * strength));
  g.glyphs = SIGNS.map((s, i) => {
    const a = (i * Math.PI) / 6, m = a + Math.PI / 12, c = [Math.cos(a), Math.sin(a)];
    g.add(rod([c[0] * (r - band), c[1] * (r - band), 0], [c[0] * (r + band), c[1] * (r + band), 0], tube, rim, 0.45 * strength));
    const q = glyphSprite(glyph(s), EL[s.element], size); q.position.set(Math.cos(m) * r, Math.sin(m) * r, 0); g.add(q); return q;
  });
  return g;
}
function solarSystem() {
  const g = group(), light = new THREE.PointLight('#fff0d0', 3.4, 0, 0);
  g.add(light, g.sun = planet('sun', 0.062), glow('#ffb95c', 0.95, 0.5), glow('#ffe3ac', 0.36, 0.9), g.zodiac = zodiac(1.32, 0.075, 0.0022, 0.12));
  g.light = light; g.planets = {};
  for (const id of Object.keys(PERIOD)) {
    g.add(loop(Array.from({ length: 60 }, (_, i) => at(id, (i / 60) * PERIOD[id])), 0.0019, FG, 0.26));
    const p = g.planets[id] = planet(id, SIZE[id]); g.add(p);
    if (id === 'saturn') { p.ring = saturnRing(SIZE.saturn); p.ring.rotation.x = 0.47; g.add(p.ring); }
    if (id === 'earth') g.add(p.halo = glow('#7db7ff', SIZE.earth * 5, 0.5));
  }
  const r = rng('dust'), dust = []; for (let i = 0; i < 260; i++) { const a = r() * 6.283, d = 0.56 + r() * 0.07; dust.push(Math.cos(a) * d, Math.sin(a) * d, (r() - 0.5) * 0.02); }
  const belt = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(dust, 3)), new THREE.PointsMaterial({ color: '#cdbb9b', size: 1.7 * devicePixelRatio, sizeAttenuation: false, transparent: true, opacity: 0.4, depthWrite: false })); g.add(belt);
  g.days = (d, k) => { for (const [id, m] of Object.entries(g.planets)) { m.position.set(...at(id, d)); m.rotation.set(1.57, d * 0.05, 0); m.scale.setScalar(SIZE[id] * k); m.ring?.scale.setScalar(k); m.ring?.position.copy(m.position); m.halo?.position.copy(m.position); } };
  return g;
}
const system = solarSystem();

// ---------- phone ----------
const shots = {}, SW = 780, SH = 1688;
const screenCanvas = Object.assign(document.createElement('canvas'), { width: SW * 1.5, height: SH * 1.5 }), sc = screenCanvas.getContext('2d');
const screenTex = new THREE.CanvasTexture(screenCanvas); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8;
const SRATIO = 844 / 390;
const phone = group(), phoneBody = new THREE.Group(); phone.add(phoneBody);
{
  const metal = new THREE.MeshStandardMaterial({ color: '#8d8069', metalness: 1, roughness: 0.32, envMap: env, envMapIntensity: 0.75 });
  const w = 1.075, h = SRATIO + 0.075;
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(w, h, 0.172), { depth: 0.07, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 4, curveSegments: 20 }), metal); body.position.z = -0.085;
  const bezel = new THREE.Mesh(panel(w, h, 0.172), new THREE.MeshBasicMaterial({ color: '#050406' })); bezel.position.z = 0.0005;
  const screen = new THREE.Mesh(panel(1, SRATIO, 0.135), new THREE.MeshBasicMaterial({ map: screenTex })); screen.position.z = 0.003;
  const backside = new THREE.Mesh(panel(w, h, 0.172), new THREE.MeshStandardMaterial({ color: '#0d0b10', roughness: 0.55, metalness: 0, envMap: env, envMapIntensity: 0.12 })); backside.position.z = -0.1005; backside.rotation.y = Math.PI;
  const logo = new THREE.Mesh(starShape(0.16), new THREE.MeshBasicMaterial({ color: GOLD })); logo.position.set(0, 0.1, -0.102); logo.rotation.y = Math.PI;
  phoneBody.add(body, bezel, screen, backside, logo);
  for (const [x, y] of [[0.33, 0.9], [0.33, 0.66]]) { const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 32), new THREE.MeshStandardMaterial({ color: '#8d8069', metalness: 1, roughness: 0.5, envMap: env, envMapIntensity: 0.2 })), eye = new THREE.Mesh(new THREE.CircleGeometry(0.066, 32), new THREE.MeshBasicMaterial({ color: '#050406' })); lens.rotation.x = 1.5708; lens.position.set(x, y, -0.11); eye.position.set(x, y, -0.1255); eye.rotation.y = Math.PI; phoneBody.add(lens, eye); }
}
const phoneGlow = glow('#c8a96a', 5.4, 0.2); phoneGlow.position.z = -0.6; phoneGlow.scale.set(3.6, 4.6, 1); phone.add(phoneGlow);
function starShape(r) { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, d = i % 2 ? r * 0.335 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * d, Math.cos(a) * d); } return new THREE.ShapeGeometry(s); }

// Phone path: [time, [x, y, z, rotX, rotY, rotZ, scale]]. Between chapters it spins once, and the screen changes while its back shows.
const PHONE = [
  [8, [4.2, -7.4, -3, 0.5, 1.5, 0.2, 2.3]], [9.6, [2.75, -0.02, 0, 0.02, -0.34, 0.02, 2.3]], [11, [2.75, -0.02, 0, 0.02, -0.22, 0.01, 2.3]],
  [12, [2.95, 0, -1.5, 0.04, -0.34, 0.02, 2.3]], [14.7, [2.95, 0, -1.5, 0.04, -0.3, 0.02, 2.3]], [15.6, [2.75, 0, 0, 0, -0.2, 0, 2.3]],
  [17.7, [2.75, 0, 0, 0, -0.26, 0, 2.3]], [19.3, [2.75, 0, 0, 0, -0.2 + 2 * Math.PI, 0, 2.3]], [22.5, [2.75, 0, 0, 0, -0.32 + 2 * Math.PI, 0, 2.3]],
  [23.8, [2.75, -0.2, -26, -0.9, 6.1, 0, 2.3]], [24.01, [6, -7, -2, 0, 0.6, 0, 2.3]],
  [37, [5.4, -7, -1, 0.3, 1.2, 0.2, 2.2]], [38.6, [2.35, -0.05, 0, 0.01, -0.3, 0.01, 2.25]], [43.3, [2.35, -0.05, 0, 0.01, -0.2, 0.01, 2.25]],
  [44.4, [6.6, -5, 0, 0.3, -1.6, -0.3, 2.2]], [46.2, [2.75, -7, -0.4, 0.4, -0.7, 0, 2.2]], [47.9, [2.65, -0.05, 0, 0.02, -0.24, 0, 2.2]], [50.6, [2.65, -0.05, 0, 0.02, -0.1, 0, 2.2]], [51.7, [2.75, 7, -2, -0.5, 0.5, 0, 2.2]],
];
const placePhone = (t) => {
  const [x, y, z, a, b, c, s] = keys(t, PHONE);
  phone.position.set(x, y + Math.sin(t * 0.9) * 0.035, z); phone.rotation.set(a + Math.sin(t * 0.7) * 0.012, b + Math.sin(t * 0.55) * 0.02, c); phone.scale.setScalar(s); phone.updateMatrixWorld();
};

// What the screen shows: [time, shot, transition seconds, scroll keyframes: time, [element at which to stop, its distance from the top]]
const SCREEN = [
  [0, 'home'], [12.15, 'home1', 0.12], [12.85, 'home2', 0.12], [13.55, 'home3', 0.12], [15.0, 'sign', 0.45],
  [18.6, 'chart', 0, [[19.9], [21.4, 'natal', 210]]], [30, 'home'], [38.95, 'today', 0.45, [[40.7], [41.6, 'first', 270]]], [45, 'match', 0, [[46, 'result', 6], [47, 'result', 6]]],
];
const TAPS = [[12.1, 'home', 'day'], [12.8, 'home', 'month'], [13.5, 'home', 'year'], [14.75, 'home', 'cta'], [38.75, 'home', 'today']];
const scrollOf = (t, [, name, , marks]) => (marks ? keys(t, marks.map(([a, id, top]) => [a, [id ? rect(name, id)[1] - top : 0]]))[0] : 0);
let rects = {}, lastScreen = '';
const rect = (shot, id) => rects[`${lang}-${shot}`]?.[id];
function drawScreen(t) {
  const i = SCREEN.findLastIndex((s) => s[0] <= t), [t0, name, dur = 0] = SCREEN[i], k = dur ? seg(t, t0, t0 + dur, out) : 1;
  const tap = TAPS.find(([a]) => t >= a - 0.25 && t < a + 0.55), y = scrollOf(t, SCREEN[i]);
  const id = `${name} ${k.toFixed(3)} ${y.toFixed(2)} ${tap ? t.toFixed(3) : ''}`;
  if (id === lastScreen) return; lastScreen = id;
  const u = screenCanvas.width / 390;
  const page = (shot, dx, alpha) => { sc.globalAlpha = alpha; const m = shots[shot]; if (m) sc.drawImage(m, dx * u, -(shot === name ? y : 0) * u, 390 * u, (390 * u * m.height) / m.width); };
  sc.fillStyle = '#0b0a0d'; sc.globalAlpha = 1; sc.fillRect(0, 0, screenCanvas.width, screenCanvas.height);
  if (k < 1) page(SCREEN[i - 1][1], dur > 0.3 ? -90 * k : 0, 1 - (dur > 0.3 ? 0.5 * k : 0));
  if (dur > 0.3 && k < 1) { sc.globalAlpha = 1; sc.fillStyle = '#0b0a0d'; sc.fillRect(390 * u * (1 - k), 0, 390 * u, screenCanvas.height); }
  page(name, dur > 0.3 ? 390 * (1 - k) : 0, dur > 0.3 ? 1 : k);
  const bar = shots[`${name}-bar`]; if (bar) { sc.globalAlpha = 1; const h = (390 * u * bar.height) / bar.width; sc.drawImage(bar, dur > 0.3 ? 390 * u * (1 - k) : 0, screenCanvas.height - h, 390 * u, h); }
  if (tap) {
    const r = rect(tap[1], tap[2]), a = seg(t, tap[0] - 0.25, tap[0], out) * (1 - seg(t, tap[0] + 0.15, tap[0] + 0.55)), w = seg(t, tap[0], tap[0] + 0.55, out);
    if (r) { const X = (r[0] + r[2] / 2) * u, Y = (r[1] + r[3] / 2) * u; sc.globalAlpha = a; sc.fillStyle = 'rgb(200 169 106 / 0.35)'; sc.strokeStyle = FG; sc.lineWidth = 2 * u; sc.beginPath(); sc.arc(X, Y, (22 - 4 * Math.sin(w * 3.14)) * u, 0, 7); sc.fill(); sc.stroke(); sc.globalAlpha = a * (1 - w); sc.beginPath(); sc.arc(X, Y, (22 + 40 * w) * u, 0, 7); sc.stroke(); }
  }
  screenTex.needsUpdate = true;
}

/** A piece of the screen that lifts off the phone. rect: [x, y, w, h] in CSS px. */
function liftCard(r, target) {
  const pad = 16, [x, y, w, h] = [Math.max(0, r[0] - pad), r[1] - pad, 0, 0], W = Math.min(390 - x, r[2] + 2 * pad), H = r[3] + 2 * pad, c = [W / 390, H / 390];
  const uv = [x / 390, 1 - (y + H) / 844, (x + W) / 390, 1 - y / 844];
  const g = group(new THREE.Mesh(panel(...c, 0.05, uv), new THREE.MeshBasicMaterial({ map: screenTex, transparent: true })));
  const s = roundRect(c[0] + 0.007, c[1] + 0.007, 0.053); s.holes.push(roundRect(...c, 0.05));
  const rim = new THREE.Mesh(new THREE.ShapeGeometry(s, 16), new THREE.MeshBasicMaterial({ color: GOLD, opacity: 0.75, transparent: true })); rim.position.z = 0.001;
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(c[0] * 1.35, c[1] * 1.35 + 0.2), new THREE.MeshBasicMaterial({ map: glowTex(), color: '#000', transparent: true, opacity: 0.9, depthWrite: false })); shade.position.set(0, -0.05, -0.05);
  g.add(rim, shade); g.children.forEach((m, i) => { m.renderOrder = 20 + (i === 2 ? 0 : i + 1); });
  const local = V((x + W / 2 - 195) / 390, (422 - y - H / 2) / 390, 0.01), P = V(), Q = new THREE.Quaternion(), S = V(), T = new THREE.Quaternion();
  g.lift = (k, a, tilt) => {
    phone.matrixWorld.decompose(P, Q, S);
    g.position.copy(phone.localToWorld(local.clone())).lerp(V(...target[0]), k); T.setFromEuler(new THREE.Euler(...tilt));
    g.quaternion.copy(Q).slerp(T, k); g.scale.setScalar(lerp(S.x, target[1] / c[0], k)); fade(g, a);
  };
  return g;
}
let gt; function glowTex() { return (gt ??= glow('#fff', 1).material.map); }

// ---------- birth chart wheel ----------
// Example person, the same as in capture.mjs: Sun in Leo, Moon in Capricorn, Scorpio rising.
const natal = chart({ iso: '1992-08-10', time: { hour: 14, minute: 30 }, place: { lat: 47.37, lon: 8.55, tz: 'Europe/Zurich' } });
const byId = Object.fromEntries(natal.points.map((p) => [p.id, p])), asc = byId.asc.lon, deg = Math.PI / 180;
const wheel = group(), WR = 2.42, onWheel = (lon, r, z = 0) => [Math.cos((180 + lon - asc) * deg) * r, Math.sin((180 + lon - asc) * deg) * r, z];
const wheelRing = zodiac(WR * 0.9, WR * 0.1, 0.0062, 0.4); wheelRing.rotation.z = (180 - asc) * deg; wheel.add(wheelRing, circle(WR * 0.42, 0.005, GOLD, 0.5));
const spokes = new THREE.Group(); for (let i = 0; i < 12; i++) spokes.add(rod(onWheel(i * 30, WR * 0.42), onWheel(i * 30, WR * 0.8), 0.0035, FG, 0.13)); wheel.add(spokes);
const aspects = new THREE.Group(); wheel.add(aspects);
for (const a of natal.aspects.filter((a) => a.type !== 'conjunction').slice(0, 14)) aspects.add(rod(onWheel(byId[a.a].lon, WR * 0.42), onWheel(byId[a.b].lon, WR * 0.42), 0.0045, a.type === 'square' || a.type === 'opposition' ? EL.fire : EL.air, 0.45));
const WSIZE = { sun: 0.17, moon: 0.135, mercury: 0.075, venus: 0.095, mars: 0.085, jupiter: 0.155, saturn: 0.125, uranus: 0.105, neptune: 0.105, pluto: 0.07 };
const flyers = Object.keys(WSIZE).map((id) => ({ id, show: byId[id].lon })).sort((a, b) => a.show - b.show);
for (let k = 0; k < 80; k++) flyers.forEach((p, i) => { const q = flyers[(i + 1) % flyers.length], gap = ((q.show - p.show + 540) % 360 + 360) % 360 - 180; if (gap < 13) { p.show -= (13 - gap) / 2; q.show += (13 - gap) / 2; } });
flyers.sort((a, b) => Object.keys(WSIZE).indexOf(a.id) - Object.keys(WSIZE).indexOf(b.id)).forEach((f, i) => {
  f.t = 21.55 + i * 0.09; f.end = V(...onWheel(f.show, WR * 0.62, 0.12)); f.mesh = group(planet(f.id, 1));
  if (f.id === 'saturn') { const r = saturnRing(1); r.rotation.set(1.2, 0.3, 0); f.mesh.add(r); }
  f.halo = glow(f.id === 'sun' ? '#ffb95c' : FG, 1, f.id === 'sun' ? 0.8 : 0.22); scene.add(f.halo);
  f.trail = Array.from({ length: 14 }, (_, j) => { const g = glow(f.id === 'sun' ? '#ffcf7a' : '#e6d6b4', 1, 0.5 * (1 - j / 14)); scene.add(g); return g; });
  f.start = V(0, 0, 0.02); // set in ready(): where the wheel on the phone shows this planet
});
const BIG = [['sun', 23.7, 27.2], ['moon', 27.2, 30.7], ['asc', 30.7, 34.3]].map(([id, a, b]) => {
  const p = byId[id], color = EL[p.sign.element], i = SIGNS.indexOf(p.sign), st = (180 + i * 30 - asc) * deg;
  const g = new THREE.Group(), sector = (r0, r1, o) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40, 1, st, Math.PI / 6), new THREE.MeshBasicMaterial({ color, opacity: o, transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.position.z = -0.01; return m; };
  g.add(sector(WR * 0.8, WR, 0.34), sector(WR * 0.42, WR * 0.8, 0.13)); wheel.add(g);
  if (id === 'asc') { const tip = onWheel(p.lon, WR * 1.0); g.add(rod(onWheel(p.lon + 180, WR), onWheel(p.lon, WR), 0.012, color, 1)); const h = glow(color, 1.1, 0.8); h.position.set(...tip); g.add(h); const core = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: '#eafffb' })); core.scale.setScalar(0.07); core.position.set(...tip); g.add(core); }
  return { id, a, b, g, glyph: wheelRing.glyphs[i] };
});

// ---------- moon ----------
const moonMaps = moonTextures(), moon = group(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: moonMaps.map, bumpMap: moonMaps.bump, bumpScale: 5, roughness: 1 })));
const moonGlow = glow('#d9d3c4', 1, 0.4); scene.add(moonGlow); moonGlow.renderOrder = -1;

// ---------- two linked rings ----------
const rings = [['fire', 'mars'], ['air', 'venus']].map(([el, id], i) => {
  const g = group(), r = 1.32, tint = new THREE.MeshStandardMaterial({ color: EL[el], metalness: 1, roughness: 0.28, envMap: env, envMapIntensity: 1.5 });
  g.spin = new THREE.Group(); g.add(g.spin);
  for (const [d, tube] of [[r + 0.14, 0.03], [r - 0.14, 0.018]]) g.spin.add(new THREE.Mesh(new THREE.TorusGeometry(d, tube, 14, 180), tint));
  SIGNS.forEach((s, j) => { const a = (j * Math.PI) / 6, m = a + Math.PI / 12, q = glyphSprite(glyph(s), new THREE.Color(EL[el]).lerp(new THREE.Color(FG), 0.45), 0.25); q.position.set(Math.cos(m) * r, Math.sin(m) * r, 0); g.spin.add(q, rod([Math.cos(a) * (r - 0.14), Math.sin(a) * (r - 0.14), 0], [Math.cos(a) * (r + 0.14), Math.sin(a) * (r + 0.14), 0], 0.006, EL[el], 0.8)); });
  g.bead = group(planet(id, 0.13)); g.beadGlow = glow(EL[el], 0.8, 0.5); scene.add(g.beadGlow); return g;
});
const spark = group(glow('#ffe2ae', 1, 1), glow('#ffffff', 0.35, 1));

// ---------- constellation (Leo, the example person's sign) ----------
const leo = (() => {
  const { stars, lines } = STARS.figures.leo, dir = stars.map(([ra, dec]) => V(Math.cos(dec * deg) * Math.cos(ra * deg), Math.cos(dec * deg) * Math.sin(ra * deg), Math.sin(dec * deg)));
  const c = dir.reduce((a, d) => a.add(d), V(0, 0, 0)).normalize(), e = V(-c.y, c.x, 0).normalize(), u = c.clone().cross(e);
  const flat = dir.map((d) => [-d.dot(e) / d.dot(c), d.dot(u) / d.dot(c)]), mid = [0, 1].map((i) => (Math.min(...flat.map((f) => f[i])) + Math.max(...flat.map((f) => f[i]))) / 2), size = Math.max(...flat.map((f) => Math.hypot(f[0] - mid[0], f[1] - mid[1])));
  const logs = stars.map((s) => Math.log(s[2])), lo = Math.min(...logs), hi = Math.max(...logs);
  // Positive z is towards the viewer, so near stars come forward. Distances are logarithmic, like on the site.
  return { stars, lines, points: flat.map((f, i) => V(((f[0] - mid[0]) / size) * 2.15, ((f[1] - mid[1]) / size) * 2.15, (0.5 - (logs[i] - lo) / (hi - lo)) * 3.3)) };
})();
const figure = group(), threads = new THREE.Group(); figure.add(threads);
for (const l of leo.lines) l.slice(1).forEach((b, i) => figure.add(rod(leo.points[l[i]].toArray(), leo.points[b].toArray(), 0.011, EL.fire, 0.75)));
leo.points.forEach((p, i) => {
  const r = Math.max(0.045, 0.115 - leo.stars[i][3] * 0.02), core = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: '#fffaf0' })), a = glow(EL.fire, r * 11, 0.65), b = glow('#fff3dc', r * 5, 0.8);
  core.scale.setScalar(r * 0.72); core.position.copy(p); a.position.copy(p); b.position.copy(p); figure.add(core, a, b);
  const n = Math.max(2, Math.round(Math.abs(p.z) / 0.12)); for (let j = 0; j < n; j++) threads.add(rod([p.x, p.y, (p.z * j) / n], [p.x, p.y, (p.z * (j + 0.45)) / n], 0.0055, FG, 0.45));
});
const pane = new THREE.Group(); figure.add(pane);
{ const s = roundRect(4.9, 3.5, 0.1); s.holes.push(roundRect(4.88, 3.48, 0.09)); pane.add(new THREE.Mesh(new THREE.ShapeGeometry(s, 8), new THREE.MeshBasicMaterial({ color: FG, opacity: 0.4, transparent: true, side: THREE.DoubleSide, depthWrite: false })), new THREE.Mesh(panel(4.88, 3.48, 0.09), new THREE.MeshBasicMaterial({ color: '#a7c7ef', opacity: 0.045, transparent: true, side: THREE.DoubleSide, depthWrite: false })));
  for (let i = 1; i < 6; i++) pane.add(rod([-2.44 + i * 0.813, -1.74, 0], [-2.44 + i * 0.813, 1.74, 0], 0.003, FG, 0.12)); for (let i = 1; i < 4; i++) pane.add(rod([-2.44, -1.74 + i * 0.87, 0], [2.44, -1.74 + i * 0.87, 0], 0.003, FG, 0.12)); }
const LEO_LABELS = ['Regulus', 'Denebola', 'Algieba'].map((n) => leo.stars.findIndex((s) => s[4] === n));

// ---------- text ----------
const ui = document.getElementById('ui'); ui.classList.toggle('poster', query.has('poster'));
const el = (cls, html = '', parent = ui) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; parent.append(d); return d; };
const blocks = COPY[lang].map(([a, b, layout, lines]) => {
  const e = el(`block ${layout}`);
  const spans = lines.map((raw) => {
    const [, k, color, text] = /^([#=]?)(?:\{(\w+)\})?(.*)$/.exec(raw), row = el(k === '#' ? 'h' : k === '=' ? 'h xl' : 's', '', e);
    row.innerHTML = `<span class="line"><span>${text.replace(/_(.+?)_/g, '<em>$1</em>')}</span></span>`; if (color) row.style.color = EL[color]; return row.querySelector('.line > span');
  });
  return { a, b, layout, e, spans };
});
const ICON = { // same paths as src/components/Icon.astro
  home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', today: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  chart: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v5M12 16v5M3 12h5M16 12h5', match: 'M9 7a5 5 0 1 0 0 10A5 5 0 0 0 9 7zM15 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', explore: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z' };
const tabs = el('tabs'), tabEls = Object.keys(ICON).map((id) => { const d = el('tab', `<svg viewBox="0 0 24 24"><path d="${ICON[id]}"/></svg><b>${NAV[lang][id]}</b>`, tabs); return { d, b: d.lastChild }; });
const TAB_AT = [[8.6, 0], [18.4, 2], [35, 1], [44.4, 3], [51.8, 4]];
const labels = Array.from({ length: 11 }, () => el('label'));
const frame = el('frame', `<span><svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>${SCENE[lang].open}</span>`), finger = el('finger'), finger2 = el('finger');
const project = (v) => { const p = v.clone().project(camera); return [(p.x + 1) * 960, (1 - p.y) * 540]; };
let nLabel = 0;
const label = (v, html, k, dx = 0, dy = 0) => { const e = labels[nLabel++], [x, y] = project(v); e.innerHTML = html; e.style.opacity = k; e.style.transform = `translate(${x + dx}px,${y + dy}px) translate(-50%,-50%)`; return e; };

// ---------- one frame ----------
const cloud = (t) => keys(t, [ // x, y, size and rgb of both colour clouds
  [2, [0, -0.2, 0.9, 0.1, 0.075, 0.04, 0, 0.9, 0.6, 0.015, 0.02, 0.035]], [7.6, [0, -0.2, 0.9, 0.1, 0.075, 0.04, 0, 0.9, 0.6, 0.015, 0.02, 0.035]],
  [9.6, [0.5, 0, 0.8, 0.075, 0.058, 0.032, -0.8, -0.7, 0.8, 0.012, 0.018, 0.04]], [22.5, [0.5, 0, 0.8, 0.075, 0.058, 0.032, -0.8, -0.7, 0.8, 0.012, 0.018, 0.04]],
  [24.5, [0.5, 0, 0.85, 0.075, 0.032, 0.022, -0.8, -0.7, 0.8, 0.03, 0.018, 0.012]], [27, [0.5, 0, 0.85, 0.075, 0.032, 0.022, -0.8, -0.7, 0.8, 0.03, 0.018, 0.012]],
  [28, [0.5, 0, 0.85, 0.035, 0.05, 0.024, -0.8, -0.7, 0.8, 0.012, 0.024, 0.015]], [30.500, [0.5, 0, 0.85, 0.035, 0.05, 0.024, -0.8, -0.7, 0.8, 0.012, 0.024, 0.015]],
  [31.5, [0.5, 0, 0.85, 0.012, 0.055, 0.052, -0.8, -0.7, 0.8, 0.008, 0.02, 0.03]], [34, [0.5, 0, 0.85, 0.012, 0.055, 0.052, -0.8, -0.7, 0.8, 0.008, 0.02, 0.03]],
  [36, [0.5, 0, 0.9, 0.035, 0.045, 0.075, -0.8, -0.7, 0.8, 0.02, 0.018, 0.02]], [43, [0.5, 0, 0.9, 0.035, 0.045, 0.075, -0.8, -0.7, 0.8, 0.02, 0.018, 0.02]],
  [45, [0.2, 0.1, 0.65, 0.07, 0.028, 0.02, 0.85, -0.1, 0.65, 0.022, 0.036, 0.06]], [51, [0.2, 0.1, 0.65, 0.07, 0.028, 0.02, 0.85, -0.1, 0.65, 0.022, 0.036, 0.06]],
  [53, [0.5, 0, 0.8, 0.06, 0.028, 0.026, -0.8, -0.7, 0.9, 0.012, 0.018, 0.045]], [58, [0.5, 0, 0.8, 0.06, 0.028, 0.026, -0.8, -0.7, 0.9, 0.012, 0.018, 0.045]],
  [60, [0.5, 0, 0.7, 0.085, 0.062, 0.032, -0.8, -0.7, 0.9, 0.012, 0.018, 0.04]], [61.7, [0.5, 0, 0.7, 0.085, 0.062, 0.032, -0.8, -0.7, 0.9, 0.012, 0.018, 0.04]],
  [62.9, [0, 0, 0.8, 0.085, 0.062, 0.032, 0, 0.9, 0.6, 0.015, 0.02, 0.035]], [71, [0, -0.2, 0.9, 0.08, 0.06, 0.034, 0, 0.9, 0.6, 0.015, 0.02, 0.035]]]);

const cards = {};
const FRAME0 = [1010, 130, 1790, 950]; // the panel around the solar system before full screen
window.renderAt = (t) => {
  nLabel = 0;
  // Camera: almost still, a slow drift gives parallax.
  camera.position.set(Math.sin(t * 0.21) * 0.16, Math.cos(t * 0.17) * 0.1, 10); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
  const c = cloud(t), U = back.material.uniforms; U.a.value.set(c[0], c[1], c[2]); U.ca.value.setRGB(c[3], c[4], c[5]); U.b.value.set(c[6], c[7], c[8]); U.cb.value.setRGB(c[9], c[10], c[11]);
  const speed = (travel(t + 0.02) - travel(t - 0.02)) / 0.04;
  starUni.travel.value = travel(t) + 40; starUni.streak.value = Math.max(0, speed - 1) * (0.055 + 0.09 * (1 - seg(t, 3, 5))); starUni.time.value = t; starUni.dim.value = lerp(1.15, 0.75, span(t, 8, 66, 1, 1)) + 0.9 * (1 - seg(t, 1.5, 4));

  const mt = METEORS.find(([a]) => t >= a && t < a + 0.9); meteor.visible = !!mt;
  if (mt) { const k = seg(t, mt[0], mt[0] + 0.9, sine), a = px(mt[1], mt[2]), b = px(mt[3], mt[4]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]); meteor.position.set(lerp(a[0], b[0], k) * 1.6, lerp(a[1], b[1], k) * 1.6, -6); meteor.rotation.z = ang; meteor.scale.set(3 * Math.sin(k * 3.14) + 0.01, 0.045, 1); meteor.material.opacity = Math.sin(k * 3.14); }

  // Lights per chapter
  const sys = Math.max(span(t, 1, 8.8, 2, 1), span(t, 57.9, 90, 1.2));
  key.position.set(-4, 5, 7); key.intensity = 2.6 * (1 - sys); fill.intensity = lerp(0.35, 0.1, sys);
  system.light.intensity = 3.4 * sys;

  // 1. Opening, 6b. solar system, 7. ending
  {
    const a = keys(t, [ // x, y, z, tilt, scale, yaw
      [-0.5, [0, -10, -60, -0.5, 3.4, -1.5]], [4, [0, -2.05, -2.6, -1.24, 3.5, 0]], [6.9, [0, -2.05, -2.6, -1.24, 3.5, 0]], [8.8, [0, -1.0, 7, -1.3, 3.5, 0.5]],
      [8.81, [2.6, 0, -50, -0.6, 1.95, 0]], [57.8, [2.6, 0, -50, -0.6, 1.95, -1]], [59.4, [2.57, 0, 0, -0.66, 1.43, 0]], [61.7, [2.57, 0, 0, -0.66, 1.43, 0]], [62.9, [0, -0.22, 0, -1.02, 2.3, 0]], [64.8, [0, -0.22, 0, -1.02, 2.3, 0]], [65.8, [0, -0.3, 0, -1.02, 2.95, 0]], [66.1, [0, -0.3, 0, -1.02, 2.95, 0]],
      [68.2, [0, -9, -46, -0.5, 2.5, 1.2]], [69.7, [0, -9, -46, -0.5, 2.5, 1.2]], [72, [0, -2.05, -2.6, -1.24, 3.5, 0]]]);
    const drag = 1.9 * seg(t, 63.2, 64.5, sine); // follows the finger
    system.position.set(a[0], a[1], a[2]); system.rotation.set(a[3], 0, a[5] + drag + t * 0.05, 'XYZ'); system.scale.setScalar(a[4]);
    const grow = 1 + 0.45 * span(t, 58, 62.9, 0.5, 1.1); // planets are larger while the system is small
    system.days(t < 10 ? t * 9 : t * 5, grow);
    fade(system, Math.max(span(t, 0.6, 8.8, 1.6, 0.5), span(t, 57.8, 67.4, 1, 0.8), seg(t, 70, 71.4)));
    system.updateMatrixWorld();
    const kl = span(t, 59.5, 66.2, 0.5, 0.5), big = seg(t, 61.7, 62.9);
    if (kl > 0) for (const id of ['jupiter', 'saturn', ...(big > 0.5 ? ['neptune', 'uranus'] : [])]) {
      const v = system.planets[id].getWorldPosition(V()), k = seg(t, id === 'jupiter' || id === 'saturn' ? 59.5 : 62.5, id === 'jupiter' || id === 'saturn' ? 60 : 63);
      label(v, POINTS[lang][id][0], kl * k, 0, -a[4] * SIZE[id] * grow * 171 * (id === 'saturn' ? 1.5 : 1) - 34);
    }
  }

  // Phone
  placePhone(t); drawScreen(t);
  const pk = Math.max(span(t, 8, 23.5, 0.4, 0.7), span(t, 37, 44.4, 0.3, 0.3), span(t, 46.2, 51.7, 0.3, 0.3)); fade(phone, pk);
  phoneGlow.material.opacity *= 0.9 + 0.1 * Math.sin(t);
  const dim = 1 - 0.62 * Math.max(span(t, 11.2, 15.4, 0.8, 0.8), span(t, 41.7, 43.5, 0.7, 0.5)); phoneBody.children[2].material.color.setScalar(dim);
  cards.date.lift(span(t, 11.1, 15.4, 0.95, 0.75), span(t, 11.05, 15.45, 0.12, 0.12), [0.02 + Math.sin(t) * 0.015, -0.1 + Math.sin(t * 0.8) * 0.03, 0]);
  cards.sky.lift(span(t, 41.6, 43.5, 0.8, 0.6), span(t, 41.55, 43.55, 0.12, 0.12), [0.02, -0.12 + Math.sin(t * 0.8) * 0.03, 0]);

  // 3. Chart wheel
  const wk = span(t, 22.3, 35, 1.2, 1), leave = seg(t, 34.1, 35.2);
  wheel.position.set(2.62, 0, lerp(-3, 0, seg(t, 22.4, 24)) - leave * 5); wheel.rotation.set(-0.36 + Math.sin(t * 0.5) * 0.03, 0.2 * Math.sin(t * 0.42 + 4.6), lerp(-1.9, 0, seg(t, 22, 24.2, out)) + leave * 0.6); wheel.scale.setScalar(lerp(0.35, 1, seg(t, 22, 23.8, out))); wheel.updateMatrixWorld();
  let any = 0;
  for (const b of BIG) { b.k = span(t, b.a, b.b, 0.6, 0.6); any = Math.max(any, b.k); }
  aspects.children.forEach((m, i) => { m.userData.k = seg(t, 23.2 + i * 0.06, 23.8 + i * 0.06) * (1 - 0.45 * any); });
  wheelRing.glyphs.forEach((g) => { const b = BIG.find((x) => x.glyph === g && x.k > 0); g.userData.k = 1 - 0.55 * any * (b ? 1 - b.k : 1); g.scale.setScalar(0.4 * (1 + 0.55 * (b?.k ?? 0))); });
  for (const b of BIG) b.g.traverse((o) => { o.userData.k = b.k; });
  fade(wheel, wk);
  for (const f of flyers) {
    const b = BIG.find((x) => x.id === f.id), end = wheel.localToWorld(f.end.clone()), start = phone.localToWorld(f.start.clone()), mid = start.clone().lerp(end, 0.45).add(V(-0.5, 0.9, 3.2));
    const path = (k) => start.clone().multiplyScalar((1 - k) ** 2).addScaledVector(mid, 2 * k * (1 - k)).addScaledVector(end, k * k);
    const k = seg(t, f.t, f.t + 1.5, sine), size = WSIZE[f.id] * wheel.scale.x * (1 + 1.1 * (b?.k ?? 0)) * lerp(0.5, 1, k), vis = t > f.t ? 1 - seg(t, 34, 35) : 0;
    // The Moon of the chart becomes the big moon of the next chapter.
    f.mesh.position.copy(path(k)); f.mesh.scale.setScalar(size); f.mesh.rotation.set(0.2, t * 0.4, 0.1); fade(f.mesh, vis * clamp((t - f.t) * 6) * (1 - 0.35 * any * (b ? 1 - b.k : 1)));
    f.halo.position.copy(f.mesh.position); f.halo.scale.setScalar(size * (f.id === 'sun' ? 6 : 4) * (1 + 0.5 * (b?.k ?? 0))); fade(f.halo, vis * (0.6 + 0.8 * (b?.k ?? 0)) * clamp((t - f.t) * 6));
    f.trail.forEach((g, j) => { const kj = seg(t - 0.02 - j * 0.022, f.t, f.t + 1.5, sine), on = k > 0 && kj > 0 && kj < 1; if (on) { g.position.copy(path(kj)); g.scale.setScalar(size * 2.4 * (1 - j / 16)); } fade(g, on ? clamp((k - kj) * 14) * 0.8 : 0); });
  }

  // 4. Moon
  {
    const from = wheel.localToWorld(flyers.find((f) => f.id === 'moon').end.clone()), k = seg(t, 34.1, 35.5), aside = seg(t, 36.9, 38.3), bye = seg(t, 43.2, 44.6);
    moon.position.copy(from).lerp(V(2.65, 0.05, 0), k).lerp(V(4.35, 2.05, -4.5), aside).add(V(bye * 2, bye * 4, 0)); const s = lerp(0.13, 1.78, k); moon.scale.setScalar(s); moon.rotation.set(0.12, -1.35 + t * 0.03, 0.06);
    const mk = span(t, 34.2, 44.6, 0.3, 0.3); fade(moon, mk);
    const phase = keys(t, [[34.2, [0.24]], [35.3, [0.14]], [37, [0.5]]], sine)[0], a = phase * 2 * Math.PI; // 0 new, 0.5 full
    moonLight.target.position.copy(moon.position); moonLight.position.copy(moon.position).add(V(Math.sin(a) * 6, 1, -Math.cos(a) * 6)); moonLight.intensity = 3.3 * mk; moonLight.target.updateMatrixWorld(); if (mk > 0) { key.intensity *= seg(t, 36.9, 38.2); fill.intensity *= 0.35; }
    moonGlow.position.copy(moon.position).add(V(0, 0, -0.5)); moonGlow.scale.setScalar(s * 4.6); fade(moonGlow, mk * (0.2 + 0.8 * Math.sin(phase * Math.PI) ** 2) * 0.8);
  }

  // 5. Linked rings
  {
    const k = seg(t, 43.8, 45.8, out), join = seg(t, 44.9, 46.1), up = seg(t, 46.5, 47.9), bye = seg(t, 50.6, 51.9), rk = span(t, 43.8, 51.9, 0.6, 0.6);
    rings.forEach((g, i) => {
      const s = i ? 1 : -1, d = lerp(lerp(i ? 3.6 : 1, 1.55, k), 0.78, join);
      g.position.set(2.62 + s * d * lerp(1, 1.62, up) + up * 0.62 , lerp(s * 0.25, 0, join) + lerp(0, 0.1, up) + bye * 9, lerp(i ? -2 : -16, 0, k) - up * 2.4 - bye * 12); g.rotation.set(lerp(1.2, i ? 0.5 : -0.35, k), s * lerp(-1.4, i ? -0.95 : -0.55, k) + Math.sin(t * 0.5) * 0.08, 0.2 * s); g.spin.rotation.z = s * (t * 0.16) - s * (1 - k) * 2; g.scale.setScalar(1); fade(g, rk); g.updateMatrixWorld();
      const a = s * t * 0.7 + (i ? 2.6 : 0.4), p = g.localToWorld(V(Math.cos(a) * 1.46, Math.sin(a) * 1.46, 0.02)); g.bead.position.copy(p); g.bead.rotation.y = t; fade(g.bead, rk); g.beadGlow.position.copy(p); fade(g.beadGlow, rk);
    });
    spark.position.set(2.62, 0, 0.8); spark.scale.setScalar(0.6 + 4 * seg(t, 45.7, 46.7, out)); fade(spark, span(t, 45.7, 47, 0.25, 0.9) * 0.9);
  }

  // 6a. Constellation
  {
    const k = seg(t, 51, 52.8, out), fk = span(t, 51, 58.6, 0.8, 0.6), yaw = keys(t, [[53.2, [0]], [55.6, [-0.72]], [58.4, [0.75]]], sine)[0], away = seg(t, 57.6, 58.8);
    figure.position.set(2.85, 0.05, lerp(-9, -0.7, k) - away * 14); figure.rotation.set(0.13 * seg(t, 53.2, 55), yaw, 0); figure.scale.setScalar(0.86);
    const open = seg(t, 53.2, 54.2); threads.traverse((o) => { o.userData.k = open; }); fade(figure, fk); figure.updateMatrixWorld();
    const lk = span(t, 52.6, 57.9, 0.6, 0.5); if (lk > 0) for (const i of LEO_LABELS) { const s = leo.stars[i]; label(figure.localToWorld(leo.points[i].clone()), `${STAR_TEXT[lang][s[4]]?.[0] ?? s[4]}<small>${Math.round(s[2])} ${LIGHT_YEARS[lang]}</small>`, lk, s[4] === 'Algieba' ? -120 : 0, s[4] === 'Algieba' ? -74 : 82); }
  }
  for (let i = nLabel; i < labels.length; i++) labels[i].style.opacity = 0;

  // Panel with its full screen button, then one finger turns and two fingers zoom
  {
    const big = seg(t, 61.7, 62.9), r = FRAME0.map((v, i) => lerp(v, [-4, -4, 1924, 1084][i], big));
    frame.style.opacity = span(t, 59.3, 66.4, 0.6, 0.5); Object.assign(frame.style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] - r[0] + 'px', height: r[3] - r[1] + 'px', borderRadius: lerp(44, 0, big) + 'px' });
    const press = span(t, 61.4, 61.8, 0.12, 0.2); frame.firstChild.style.opacity = 1 - seg(t, 61.7, 62.1); frame.firstChild.style.transform = `scale(${1 - 0.06 * press})`;
    const pinch = seg(t, 64.8, 65.8), two = span(t, 64.6, 66.2, 0.2, 0.3), one = keys(t, [[60.4, [1500, 760]], [61.3, [1640, 215]], [62.3, [1640, 215]], [62.31, [640, 830]], [63.2, [640, 830]], [64.5, [1230, 860]], [64.8, [990, 620]], [65.8, [1150, 400]]], sine);
    const down = Math.max(press, span(t, 63, 64.6, 0.15, 0.15), two);
    [[finger, one, Math.max(span(t, 60.4, 62.2, 0.4, 0.3), span(t, 62.7, 66.2, 0.3, 0.3))], [finger2, [840 - 210 * pinch, 700 + 170 * pinch], two]].forEach(([e, [x, y], k]) => { e.style.opacity = k; e.style.transform = `translate(${x}px,${y}px) scale(${1 - 0.2 * down})`; e.style.background = `rgb(200 169 106 / ${0.12 + 0.4 * down})`; });
  }

  renderer.render(scene, camera);

  // Text
  for (const b of blocks) {
    const on = t > b.a - 0.1 && t < b.b + 0.1; b.e.style.display = on ? '' : 'none'; if (!on) continue;
    b.spans.forEach((s, i) => {
      const start = b.a + (b.layout === 'list' && i ? [0, 0.5, 4, 5.9][i] : i * 0.11), k = seg(t, start, start + 0.95, out), o = seg(t, b.b - 0.45, b.b, sine);
      s.style.transform = `translateY(${(1 - k) * 112}%)`; s.style.opacity = 1 - o;
    });
  }
  const ti = TAB_AT.findLastIndex(([a]) => a <= t), cur = TAB_AT[ti], prev = TAB_AT[ti - 1], tk = cur ? seg(t, cur[0], cur[0] + 0.6) : 0, tabsOn = span(t, 9.2, 62, 0.6, 0.4);
  tabs.style.opacity = tabsOn;
  tabEls.forEach(({ d, b }, i) => { const k = Math.max(cur?.[1] === i ? tk : 0, prev?.[1] === i ? 1 - tk : 0); b.style.width = `${b.full * k}px`; b.style.marginLeft = `${18 * k}px`; b.style.opacity = k; d.style.background = `rgb(200 169 106 / ${0.16 * k})`; d.style.color = k > 0.5 ? GOLD : ''; });
  document.body.style.opacity = seg(t, 0, 0.35, sine) * (1 - seg(t, 74.3, 75, sine));
};

window.ready = (async () => {
  await Promise.all(['172px "Instrument Serif"', 'italic 172px "Instrument Serif"', '400 62px "Geist Variable"', '500 38px "Geist Variable"'].map((f) => document.fonts.load(f, 'Aäöüß')));
  rects = await (await fetch('/shots/rects.json')).json();
  await Promise.all([...new Set(SCREEN.map((s) => s[1]))].flatMap((n) => [n, `${n}-bar`]).map(async (n) => { const r = await fetch(`/shots/${lang}-${n}.png`); if (r.ok) shots[n] = await createImageBitmap(await r.blob()); }));
  for (const b of blocks) { if (!b.layout.includes('top')) b.e.style.marginTop = `${-b.e.offsetHeight / 2 - (b.layout ? 0 : 50)}px`; else b.e.style.top = '150px'; }
  tabEls.forEach(({ b }) => { b.style.width = 'auto'; b.full = b.offsetWidth; });
  const d = rect('home', 'form'), q = rect('home', 'cta');
  cards.date = liftCard([d[0], d[1], d[2], q[1] + q[3] - d[1]], [[2.29, 0, 1.4], 3.95]);
  const natalBox = rect('chart', 'natal');
  for (const f of flyers) { const [x, y] = onWheel(f.show, (natalBox[2] / 390) * 0.328); f.start.set((natalBox[0] + natalBox[2] / 2 - 195) / 390 + x, (422 - 210 - natalBox[3] / 2) / 390 + y, 0.02); }
  const a = rect('today', 'first'), z = rect('today', 'last'); cards.sky = liftCard([a[0], 270, a[2], z[1] + z[3] - a[1]], [[2.29, 0, 1.4], 3.95]);
})();
