// Compares two birth charts. The scoring is our own playful rule, explained on the page.
import { aspect } from './astro.js';

const IDS = ['sun', 'moon', 'mercury', 'venus', 'mars'];
const ORB = 6;
//                  conj  sextile square trine opposition
const FLOW = { conjunction: 20, sextile: 13, square: -9, trine: 20, opposition: -4 };
const HEAT = { conjunction: 22, sextile: 9, square: 14, trine: 14, opposition: 18 };
const AREAS = { heart: ['sun', 'moon', 'venus'], talk: ['mercury', 'sun', 'moon'], spark: ['mars', 'venus', 'sun'] };
const PAIR = { 'fire-fire': 8, 'earth-earth': 8, 'air-air': 8, 'water-water': 8, 'air-fire': 10, 'earth-water': 10, 'earth-fire': -4, 'fire-water': -6, 'air-earth': -4, 'air-water': -4 };

export const pairKey = (a, b) => [a, b].sort().join('-');

/** a and b are results of chart(). Returns contacts (closest first), area scores and a total, each 0-100. */
export function match(a, b) {
  const pick = (c) => c.points.filter((p) => IDS.includes(p.id) && (c.exact || p.id !== 'moon'));
  const contacts = pick(a).flatMap((p) => pick(b).map((q) => { const hit = aspect(p.lon, q.lon, ORB); return hit && { a: p.id, b: q.id, ...hit }; }))
    .filter(Boolean).sort((x, y) => x.orb - y.orb);
  const elements = pairKey(a.points[0].sign.element, b.points[0].sign.element);
  const score = (area) => {
    const ids = AREAS[area], main = area === 'talk' ? 'mercury' : area === 'spark' ? 'mars' : null;
    const sum = contacts.filter((c) => ids.includes(c.a) && ids.includes(c.b) && (!main || c.a === main || c.b === main))
      .reduce((s, c) => s + (area === 'spark' ? HEAT : FLOW)[c.type] * (1 - c.orb / (ORB * 1.5)), 0);
    return Math.round(Math.max(20, Math.min(98, 52 + PAIR[elements] + sum)));
  };
  const areas = Object.fromEntries(Object.keys(AREAS).map((k) => [k, score(k)]));
  return { contacts, elements, areas, total: Math.round((areas.heart * 2 + areas.talk + areas.spark) / 4) };
}
