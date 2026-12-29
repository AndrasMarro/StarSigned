// 3D globe with the lines where each planet was rising, setting, highest or lowest at birth.
import LAND from './land.json' with { type: 'json' };
import { mount, labeler, glow, FONT, GLYPHS } from './scene3d.js';
import { PLANETS, PLANET_GLYPH, planetLines } from './astro.js';

const rad = Math.PI / 180;
export const LINE_COLOR = { sun: '#ffcf7a', moon: '#e6e9f2', mercury: '#c9b8f0', venus: '#8fd6a2', mars: '#f07f5f', jupiter: '#e6a86a', saturn: '#c9b98f', uranus: '#7fe0e6', neptune: '#7fa2ff', pluto: '#d98fb0' };
const DASH = { mc: [], asc: [], ic: [2, 5], dsc: [8, 5] };
const point = (lat, lon, r = 1) => { const c = Math.cos(lat * rad) * r; return [c * Math.cos(lon * rad), c * Math.sin(lon * rad), Math.sin(lat * rad) * r]; };

/** place: {lat, lon} of birth; returns {show(ids)} to filter planets and {look(place)} to turn to a place and mark it. */
export function globe(canvas, date, place) {
  const land = [];
  for (let i = 0; i < LAND.length; i += 2) land.push(point(LAND[i], LAND[i + 1]));
  const lines = PLANETS.flatMap((id) => {
    const l = planetLines(id, date);
    const meridian = (lon) => Array.from({ length: 49 }, (_, i) => point(-72 + i * 3, lon, 1.004));
    const curve = (c) => c.map(([lat, lon]) => point(lat, lon, 1.004));
    return [['mc', meridian(l.mc)], ['ic', meridian(l.ic)], ['asc', curve(l.asc)], ['dsc', curve(l.dsc)]].map(([angle, pts]) => ({ id, angle, pts }));
  });
  let shown = new Set(['sun', 'moon', 'venus', 'jupiter']);
  let home = place && point(place.lat, place.lon, 1.01);
  const angle = (p) => ({ pitch: 1.57 - (p?.lat ?? 20) * rad * 0.8, yaw: -Math.PI / 2 - (p?.lon ?? 10) * rad });

  const scene = mount(canvas, { ...angle(place), spin: 0.05, size: 0.8, distance: 5, minPitch: 0.4, maxPitch: 2.6, draw(ctx, view, { w, h }) {
    const c = view.at([0, 0, 0]), R = c.s * 1.02;
    const halo = ctx.createRadialGradient(c.x, c.y, R * 0.9, c.x, c.y, R * 1.25);
    halo.addColorStop(0, 'rgb(167 199 239 / 0.22)'); halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);
    const sea = ctx.createRadialGradient(c.x - R * 0.35, c.y - R * 0.4, R * 0.1, c.x, c.y, R);
    sea.addColorStop(0, '#1a2236'); sea.addColorStop(1, '#0c0e15');
    ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9d2c4';
    const d = Math.max(1.5, R / 125);
    for (const p of land) { const q = view.at(p); if (q.z < 0.12) continue; ctx.globalAlpha = 0.3 + q.z * 0.6; ctx.fillRect(q.x - d / 2, q.y - d / 2, d, d); }
    ctx.lineWidth = 1.6;
    const label = labeler(ctx);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const front of [false, true]) for (const { id, angle, pts } of lines) {
      if (!shown.has(id)) continue;
      ctx.strokeStyle = LINE_COLOR[id]; ctx.globalAlpha = front ? 0.95 : 0.1; ctx.setLineDash(DASH[angle]);
      ctx.beginPath();
      let pen = false, top = null;
      for (const p of pts) {
        const q = view.at(p);
        if ((q.z > 0.1) !== front) { pen = false; continue; }
        pen ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); pen = true;
        if (!top || Math.abs(q.y - c.y + R * 0.45) < Math.abs(top.y - c.y + R * 0.45)) top = q;
      }
      ctx.stroke(); ctx.setLineDash([]);
      if (front && top) { ctx.globalAlpha = 1; label(PLANET_GLYPH[id] + '\uFE0E ' + angle.toUpperCase(), top.x, top.y, `500 12px ${GLYPHS}`, LINE_COLOR[id], 16); }
    }
    ctx.globalAlpha = 1;
    if (home) { const q = view.at(home); if (q.z > 0.05) { glow(ctx, q, 16, '#ffffff', 0.8); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q.x, q.y, 3.5, 0, 7); ctx.fill(); } }
  } });
  return { look(p) { home = point(p.lat, p.lon, 1.01); scene.turn(angle(p)); }, show(ids) { shown = new Set(ids); scene.repaint(); } };
}
