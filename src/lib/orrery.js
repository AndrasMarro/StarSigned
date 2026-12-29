// 3D solar system with planets at their real heliocentric positions.
import { helio, starDir } from './astro.js';
import { mount, sphere, glow, labeler, FONT, GLYPHS } from './scene3d.js';
import { SIGNS, glyph, rng } from './zodiac.js';
import { POINTS, STAR_TEXT } from './cosmos.js';

// [radius px at scale 1, light, shade, period in days]
const LOOK = {
  mercury: [3.2, '#d8cfc4', '#2a2622', 88], venus: [5, '#f6e3b4', '#4a3a1c', 224.7], earth: [5.2, '#a9d3f5', '#11263f', 365.26], mars: [4.2, '#f0936b', '#3d160c', 687],
  jupiter: [11, '#f2d9b8', '#4b3220', 4332.6], saturn: [9.5, '#f3dfa6', '#4a3b1a', 10759], uranus: [7, '#c3eef0', '#16393f', 30688], neptune: [7, '#8fb1ff', '#141f4d', 60182], pluto: [2.6, '#e0cbb8', '#2f241d', 90560],
};
const STARS = ['Sirius', 'Aldebaran', 'Regulus', 'Spica', 'Antares', 'Fomalhaut', 'Arcturus', 'Vega', 'Altair', 'Pollux', 'Alcyone'];
const ELEMENT = { fire: '#e8795a', earth: '#9cbf74', air: '#a7c7ef', water: '#5cc2b8' };
const EARTH = { en: 'Earth', de: 'Erde' };
const RING = 1.32;

/** Compress distances: 30 AU would otherwise push the inner planets into the Sun. */
const squash = ([x, y, z]) => { const r = Math.hypot(x, y, z); const k = (0.225 * r ** 0.42) / r; return [x * k, y * k, z * k]; };

/** onSelect(id) makes planets selectable by click or tap. */
export function orrery(canvas, lang, date = new Date(), onSelect) {
  const ids = Object.keys(LOOK);
  const orbits = Object.fromEntries(ids.map((id) => [id, Array.from({ length: 97 }, (_, i) => squash(helio(id, new Date(+date + (i / 96) * LOOK[id][3] * 86400000))))]));
  const r = rng('sphere');
  const dust = Array.from({ length: 220 }, () => { const z = r() * 2 - 1, a = r() * 6.283, k = Math.sqrt(1 - z * z); return [[1.9 * k * Math.cos(a), 1.9 * k * Math.sin(a), 1.9 * z], r()]; });
  const stars = STARS.map((n) => [starDir(n).map((v) => v * 1.62), STAR_TEXT[lang][n][0]]);
  let pos, hits = [], selected = null;
  const set = (d) => { pos = ids.map((id) => [id, squash(helio(id, d))]); };
  set(date);

  const scene = mount(canvas, { pitch: 0.95, yaw: 0.4, spin: 0.04, size: 0.76, distance: 4.2, onTap: onSelect && ((x, y) => {
    const near = hits.map((t) => ({ id: t.id, d: Math.hypot(t.x - x, t.y - y) - t.r })).sort((a, b) => a.d - b.d)[0];
    if (near && near.d < 22) select(near.id);
  }), draw(ctx, view, { w }) {
    hits = [];
    const small = w < 520, k = small ? 0.72 : 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [p, m] of dust) { const q = view.at(p); ctx.globalAlpha = 0.12 + m * 0.45; ctx.fillStyle = '#f2ede4'; ctx.fillRect(q.x, q.y, 0.6 + m, 0.6 + m); }
    ctx.globalAlpha = 1;
    for (const [p, name] of stars) {
      const q = view.at(p);
      glow(ctx, q, 9, '#fff6dd', 0.9);
    }
    // Zodiac band around the ecliptic
    for (const rr of [RING - 0.07, RING + 0.07]) {
      ctx.beginPath();
      for (let a = 0; a <= 72; a++) { const q = view.at([rr * Math.cos(a * 0.0873), rr * Math.sin(a * 0.0873), 0]); a ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }
      ctx.strokeStyle = 'rgb(200 169 106 / 0.3)'; ctx.lineWidth = 1; ctx.stroke();
    }
    SIGNS.forEach((s, i) => {
      const a = (i * 30 * Math.PI) / 180, m = a + Math.PI / 12;
      const p = view.at([(RING - 0.07) * Math.cos(a), (RING - 0.07) * Math.sin(a), 0]), q = view.at([(RING + 0.07) * Math.cos(a), (RING + 0.07) * Math.sin(a), 0]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      const g = view.at([RING * Math.cos(m), RING * Math.sin(m), 0]);
      ctx.font = `${0.085 * g.s}px ${GLYPHS}`; ctx.fillStyle = ELEMENT[s.element]; ctx.fillText(glyph(s), g.x, g.y);
    });
    // Orbits
    for (const id of ids) {
      ctx.beginPath();
      orbits[id].forEach((p, i) => { const q = view.at(p); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); });
      ctx.closePath(); ctx.strokeStyle = 'rgb(242 237 228 / 0.14)'; ctx.stroke();
    }
    const sun = view.at([0, 0, 0]);
    const things = [...pos.map(([id, p]) => ({ id, p, q: view.at(p) })), { id: 'sun', q: sun }].sort((a, b) => a.q.z - b.q.z);
    const names = [];
    for (const { id, p, q } of things) {
      hits.push({ id, x: q.x, y: q.y, r: id === 'sun' ? 14 : (LOOK[id][0] * k * q.s) / sun.s });
      if (id === selected) { ctx.strokeStyle = '#c8a96a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, hits.at(-1).r * (id === 'saturn' ? 2.2 : 1) + 7, 0, 7); ctx.stroke(); ctx.lineWidth = 1; }
      if (id === 'sun') { glow(ctx, q, 46 * k, '#ffcf7a', 0.55); glow(ctx, q, 20 * k, '#fff3d6'); ctx.fillStyle = '#ffe9b8'; ctx.beginPath(); ctx.arc(q.x, q.y, 9 * k, 0, 7); ctx.fill(); continue; }
      const [size, light, shade] = LOOK[id];
      const rad = (size * k * q.s) / sun.s;
      if (id === 'saturn') ring(ctx, view, p, rad / q.s, false);
      sphere(ctx, q, rad, sun, [light, shade]);
      if (id === 'saturn') ring(ctx, view, p, rad / q.s, true);
      names.push([id, q.x, q.y, rad * (id === 'saturn' ? 1.8 : 1) + 9]);
    }
    // Labels last, most important first: Earth, planets, then stars.
    const label = labeler(ctx);
    for (const t of hits) label.block(t.x, t.y, t.r * 0.9);
    names.sort((a, b) => (b[0] === 'earth') - (a[0] === 'earth') || ids.indexOf(a[0]) - ids.indexOf(b[0]));
    for (const [id, x, y, up] of names) {
      const put = (dy) => label(id === 'earth' ? EARTH[lang] : POINTS[lang][id][0], x, y + dy, `${small ? 11 : 12}px ${FONT}`, id === 'earth' ? '#f2ede4' : 'rgb(242 237 228 / 0.75)');
      put(-up) || put(up);
    }
    for (const [p, name] of stars) { const q = view.at(p); label(name, q.x, q.y + 14, `11px ${FONT}`, 'rgb(242 237 228 / 0.55)'); }
  } });
  function select(id) { selected = id; scene.repaint(); onSelect(id); }
  return { select, set(d) { set(d); scene.repaint(); } };
}

/** Saturn's rings, tilted 27 degrees; drawn in two halves so they pass behind and in front of the planet. */
function ring(ctx, view, [x, y, z], r, front) {
  const centre = view.at([x, y, z]).z;
  for (const [k, width, color] of [[1.6, 0.35, 'rgb(233 212 158 / 0.75)'], [2.1, 0.22, 'rgb(233 212 158 / 0.45)']]) {
    ctx.strokeStyle = color; ctx.lineWidth = width * r * view.at([x, y, z]).s;
    ctx.beginPath();
    const pt = (i) => { const a = (i / 64) * 2 * Math.PI, u = Math.cos(a) * r * k, v = Math.sin(a) * r * k; return view.at([x + u, y + v * 0.891, z + v * 0.454]); };
    for (let i = 0, pen = false; i < 64; i++) {
      if ((pt(i + 0.5).z >= centre) !== front) { pen = false; continue; }
      const a = pt(i), b = pt(i + 1);
      if (!pen) ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y); pen = true;
    }
    ctx.stroke();
  }
  ctx.lineWidth = 1;
}
