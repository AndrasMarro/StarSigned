// A constellation in 3D: real directions and real distances of its stars.
import STARS from './stars.json' with { type: 'json' };
import { STAR_TEXT } from './cosmos.js';
import { mount, glow, labeler, FONT } from './scene3d.js';

const rad = Math.PI / 180;

/** Stars of a figure in viewer axes: x right, z up, y away from Earth. Looks like the night sky at yaw 0. */
function layout(id) {
  const { stars, lines } = STARS.figures[id];
  const dir = stars.map(([ra, dec]) => [Math.cos(dec * rad) * Math.cos(ra * rad), Math.cos(dec * rad) * Math.sin(ra * rad), Math.sin(dec * rad)]);
  let c = [0, 1, 2].map((i) => dir.reduce((a, d) => a + d[i], 0));
  const n = Math.hypot(...c); c = c.map((v) => v / n);
  const e = [-c[1], c[0], 0], el = Math.hypot(...e); e.forEach((_, i) => (e[i] /= el));
  const u = [c[1] * e[2] - c[2] * e[1], c[2] * e[0] - c[0] * e[2], c[0] * e[1] - c[1] * e[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const flat = dir.map((d) => [-dot(d, e) / dot(d, c), dot(d, u) / dot(d, c)]); // east is left when you look up
  const mid = [0, 1].map((i) => (Math.min(...flat.map((f) => f[i])) + Math.max(...flat.map((f) => f[i]))) / 2);
  const extent = Math.max(...flat.map((f) => Math.hypot(f[0] - mid[0], f[1] - mid[1])));
  const known = stars.map((s) => s[2]).filter(Boolean).map(Math.log);
  const lo = Math.min(...known), hi = Math.max(...known), range = Math.max(0.25, hi - lo);
  const points = flat.map((f, i) => [(f[0] - mid[0]) / extent, ((stars[i][2] ? Math.log(stars[i][2]) : (lo + hi) / 2) - (lo + hi) / 2) / range * 1.3, (f[1] - mid[1]) / extent]);
  return { stars, lines, points };
}

export function figure(canvas, id, lang) {
  const { stars, lines, points } = layout(id);
  const color = getComputedStyle(canvas).getPropertyValue('--el').trim() || '#c8a96a';
  const labels = stars.map((s, i) => [s, i]).filter(([s]) => s[4]).sort((a, b) => a[0][3] - b[0][3]).slice(0, 6).map(([, i]) => i); // brightest first
  const unit = lang === 'de' ? 'Lj.' : 'ly';
  mount(canvas, { pitch: 1.45, sway: 0.75, size: 0.72, distance: 4, draw(ctx, view) {
    const q = points.map(view.at);
    // Shadow threads show each star's depth against the plane of the sky.
    ctx.lineWidth = 1; ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgb(242 237 228 / 0.13)';
    points.forEach((p, i) => { const f = view.at([p[0], 0, p[2]]); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(q[i].x, q[i].y); ctx.stroke(); });
    ctx.setLineDash([]); ctx.strokeStyle = color; ctx.globalAlpha = 0.55;
    for (const l of lines) { ctx.beginPath(); l.forEach((i, k) => (k ? ctx.lineTo(q[i].x, q[i].y) : ctx.moveTo(q[i].x, q[i].y))); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.textAlign = 'center';
    q.map((p, i) => [p, i]).sort((a, b) => a[0].z - b[0].z).forEach(([p, i]) => {
      const r = Math.max(1.4, 5.2 - stars[i][3] * 0.8) * (0.75 + 0.25 * (p.s / view.at([0, 0, 0]).s));
      glow(ctx, p, r * 4, color, 0.5);
      ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    });
    const label = labeler(ctx);
    for (const i of labels) if (label(STAR_TEXT[lang][stars[i][4]]?.[0] ?? stars[i][4], q[i].x, q[i].y - 14, `500 12px ${FONT}`, '#f2ede4')) label(`${Math.round(stars[i][2])} ${unit}`, q[i].x, q[i].y + 20, `11px ${FONT}`, 'rgb(242 237 228 / 0.65)');
  } });
}
