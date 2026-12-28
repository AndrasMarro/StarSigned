// Upcoming sky events, computed in the browser: moons, eclipses, sign changes, retrogrades, meteor showers.
import { NextGlobalSolarEclipse, NextLunarEclipse, NextMoonQuarter, SearchGlobalSolarEclipse, SearchLunarEclipse, SearchMoonQuarter, SearchSunLongitude } from 'astronomy-engine';
import { diff, inSign, longitude } from './astro.js';
import { METEORS } from './atlas.js';

const DAY = 86400000;
const speed = (id, t) => diff(longitude(id, new Date(t + DAY / 4)), longitude(id, new Date(t - DAY / 4)));
export const isRetro = (id, date = new Date()) => speed(id, +date) < 0;

/** Stations (turning points) of a planet between two instants. */
export function stations(id, from, to) {
  const step = id === 'mercury' ? 4 * DAY : 8 * DAY; // shorter than any retrograde period
  const out = [];
  for (let a = +from, va = speed(id, a); a < +to; a += step) {
    const b = a + step, vb = speed(id, b);
    if (va < 0 !== vb < 0) {
      let lo = a, hi = b;
      while (hi - lo > 3600000) { const mid = (lo + hi) / 2; (speed(id, mid) < 0) === (va < 0) ? (lo = mid) : (hi = mid); }
      if (hi <= +to) out.push({ type: vb < 0 ? 'retro' : 'direct', id, date: new Date(hi), sign: inSign(longitude(id, new Date(hi))).sign.id });
    }
    va = vb;
  }
  return out;
}

export function events(from, days) {
  const end = new Date(+from + days * DAY), out = [];
  for (let e = SearchLunarEclipse(from); e.peak.date < end; e = NextLunarEclipse(e.peak)) if (e.kind !== 'penumbral') out.push({ type: 'lunar', kind: e.kind, date: e.peak.date });
  for (let e = SearchGlobalSolarEclipse(from); e.peak.date < end; e = NextGlobalSolarEclipse(e.peak)) out.push({ type: 'solar', kind: e.kind, date: e.peak.date });
  for (let q = SearchMoonQuarter(from); q.time.date < end; q = NextMoonQuarter(q)) {
    if (q.quarter % 2) continue;
    const date = q.time.date, eclipse = out.some((e) => (e.type === 'lunar' || e.type === 'solar') && Math.abs(e.date - date) < DAY);
    if (!eclipse) out.push({ type: q.quarter ? 'full' : 'new', date, sign: inSign(longitude('moon', date)).sign.id });
  }
  for (let at = from, lon = Math.floor(longitude('sun', from) / 30) * 30; ; ) {
    lon = (lon + 30) % 360;
    at = SearchSunLongitude(lon, at, 40)?.date; // each search starts at the previous sign change
    if (!at || at >= end) break;
    out.push({ type: 'ingress', date: at, sign: inSign(lon + 1).sign.id });
  }
  for (const id of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) out.push(...stations(id, from, end));
  for (const m of METEORS) for (const y of [from.getFullYear(), from.getFullYear() + 1]) {
    const date = new Date(y, m.peak[0] - 1, m.peak[1], 12);
    if (date >= from - DAY && date < end) out.push({ type: 'meteor', id: m.id, zhr: m.zhr, sign: m.sign, date });
  }
  return out.sort((a, b) => a.date - b.date);
}

/** The moment the Sun returns to its birth position: the astrological birthday. */
export const solarReturn = (sunLon, now = new Date()) => SearchSunLongitude(sunLon, now, 367)?.date ?? null;
