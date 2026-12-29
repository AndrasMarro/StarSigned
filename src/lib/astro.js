// Birth chart maths on top of astronomy-engine. Loaded only on pages that need it.
import { Body, Constellation, Ecliptic, Equator, EquatorFromVector, GeoVector, HelioVector, MakeTime, Observer, RotateVector, Rotation_EQJ_ECL, Rotation_EQJ_ECT, Rotation_EQJ_EQD, SiderealTime, Spherical, VectorFromSphere, e_tilt } from 'astronomy-engine';
import { SIGNS } from './zodiac.js';
import STARS from './stars.json' with { type: 'json' };

const DAY = 86400000;
const rad = Math.PI / 180;
const norm = (x) => ((x % 360) + 360) % 360;
/** Signed difference a - b in -180..180. */
export const diff = (a, b) => norm(a - b + 180) - 180;

export const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
export const PLANET_GLYPH = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', node: '☊', asc: 'AC', mc: 'MC' };
const bodyOf = (id) => Body[id[0].toUpperCase() + id.slice(1)];

/** Split an ecliptic longitude into sign and degrees. */
export const inSign = (lon) => ({ sign: SIGNS[Math.floor(norm(lon) / 30) % 12], deg: norm(lon) % 30 });

/** Tropical longitude of a body, seen from Earth, equinox of date. */
export const longitude = (id, date) => {
  if (id === 'node') return norm(125.04452 - 0.0529537648 * ((date - Date.UTC(2000, 0, 1, 12)) / DAY)); // mean lunar node
  return Ecliptic(GeoVector(bodyOf(id), date, true)).elon;
};

const starLon = (ra, dec, date) => {
  const t = MakeTime(date);
  const s = RotateVector(Rotation_EQJ_ECT(t), VectorFromSphere(new Spherical(dec, ra, 1), t));
  return norm(Math.atan2(s.y, s.x) / rad);
};
export const fixedStar = (name, date) => starLon(STARS.named[name].ra, STARS.named[name].dec, date);
/** Sagittarius A*, the centre of the Milky Way. */
export const galacticCenter = (date) => starLon(266.4168, -29.0078, date);

const FORMATS = {};
/** Offset of a time zone from UTC in ms at a given instant (includes historical rules and summer time). */
export function tzOffset(tz, utc) {
  const f = (FORMATS[tz] ??= new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
  const p = Object.fromEntries(f.formatToParts(utc).map((x) => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(utc / 1000) * 1000;
}
export function localToUtc(iso, hour, minute, tz) {
  const [y, m, d] = iso.split('-').map(Number);
  const wall = Date.UTC(y, m - 1, d, hour, minute);
  const guess = wall - tzOffset(tz, wall);
  return new Date(wall - tzOffset(tz, guess));
}

/** Ascendant and midheaven for an instant and place. */
export function angles(date, lat, lon) {
  const ramc = norm(SiderealTime(date) * 15 + lon) * rad;
  const eps = e_tilt(MakeTime(date)).tobl * rad;
  const phi = lat * rad;
  return {
    asc: norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / rad),
    mc: norm(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) / rad),
  };
}

const ASPECTS = [['conjunction', 0], ['sextile', 60], ['square', 90], ['trine', 120], ['opposition', 180]];
export function aspect(a, b, orb) {
  const sep = Math.abs(diff(a, b));
  const hit = ASPECTS.find(([, deg]) => Math.abs(sep - deg) <= orb);
  return hit && { type: hit[0], orb: Math.abs(sep - hit[1]) };
}

/** 1 star per lineage keeps the comparison fair. */
export const LINEAGES = { sirius: 'Sirius', pleiades: 'Alcyone', arcturus: 'Arcturus', orion: 'Alnilam', andromeda: 'Alpheratz', lyra: 'Vega', centaurus: 'Rigil Kentaurus', draco: 'Thuban' };
const CONTACT_STARS = ['Sirius', 'Canopus', 'Arcturus', 'Vega', 'Capella', 'Rigel', 'Procyon', 'Betelgeuse', 'Altair', 'Aldebaran', 'Antares', 'Spica', 'Pollux', 'Fomalhaut', 'Regulus', 'Deneb', 'Alcyone', 'Algol'];
// Slow planets share a position with a whole generation, so only the fast ones decide the star line.
const PERSONAL = ['sun', 'moon', 'asc', 'mercury', 'venus', 'mars'];

/** Planets within `orb` degrees of a bright star or the Galactic Center, closest first. */
export function starContacts(points, date, orb = 2) {
  const stars = [...CONTACT_STARS.map((n) => [n, fixedStar(n, date)]), ['Galactic Center', galacticCenter(date)]];
  return points.flatMap((p) => stars.map(([star, lon]) => ({ star, point: p.id, orb: Math.abs(diff(p.lon, lon)) })))
    .filter((c) => c.orb <= orb).sort((a, b) => a.orb - b.orb);
}

/** Maya Tzolk'in day: tone 1-13 and day sign 0-19 (Imix = 0), GMT correlation 584283. */
export function tzolkin(iso) {
  const days = Math.round(Date.parse(iso + 'T00:00:00Z') / DAY) + 2440588 - 584283;
  return { tone: (((days + 3) % 13) + 13) % 13 + 1, sign: (((days + 19) % 20) + 20) % 20 };
}

export const positions = (date) => [...PLANETS, 'node'].map((id) => ({ id, lon: longitude(id, date) }));

/**
 * Full chart. time = {hour, minute} or null, place = {lat, lon, tz} or null.
 * Without both, positions are for noon and `alt` holds the other sign a body may have been in that day.
 */
export function chart({ iso, time, place }) {
  const exact = !!(time && place);
  const tz = place?.tz ?? 'UTC';
  const date = exact ? localToUtc(iso, time.hour, time.minute, tz) : localToUtc(iso, 12, 0, tz);
  const span = exact ? 0 : place ? DAY / 2 : DAY * 1.08; // unknown zone: the date lasts 50 hours worldwide
  const ang = exact ? angles(date, place.lat, place.lon) : null;
  const house = (lon) => (ang ? ((Math.floor(norm(lon) / 30) - Math.floor(ang.asc / 30) + 12) % 12) + 1 : null); // whole sign houses

  const points = positions(date).map(({ id, lon }) => {
    const ends = span ? [-span, span].map((s) => inSign(longitude(id, new Date(+date + s))).sign) : [];
    const { sign, deg } = inSign(lon);
    return { id, lon, sign, deg, house: house(lon), alt: ends.find((s) => s !== sign) ?? null,
      retro: !['sun', 'moon', 'node'].includes(id) && diff(longitude(id, new Date(+date + DAY / 2)), longitude(id, new Date(+date - DAY / 2))) < 0 };
  });
  if (ang) for (const id of ['asc', 'mc']) points.push({ id, lon: ang[id], ...inSign(ang[id]), house: house(ang[id]), alt: null, retro: false });

  // The Moon moves up to 15 degrees a day, so its aspects mean nothing without a birth time.
  const solid = points.filter((p) => p.id !== 'node' && p.id !== 'mc' && (exact || p.id !== 'moon'));
  const aspects = solid.flatMap((a, i) => solid.slice(i + 1).map((b) => {
    const luminary = [a.id, b.id].some((x) => x === 'sun' || x === 'moon');
    const hit = aspect(a.lon, b.lon, luminary ? 8 : 6);
    return hit && { a: a.id, b: b.id, ...hit };
  })).filter(Boolean).sort((x, y) => x.orb - y.orb);

  const balance = { fire: 0, earth: 0, air: 0, water: 0, cardinal: 0, fixed: 0, mutable: 0 };
  for (const p of points) {
    if (p.id === 'node' || p.id === 'mc') continue;
    const w = ['sun', 'moon', 'asc'].includes(p.id) ? 2 : 1;
    balance[p.sign.element] += w;
    balance[p.sign.modality] += w;
  }
  const sun = points[0].sign;
  // Ties go to the Sun's own element or modality.
  const top = (keys, own) => keys.reduce((a, b) => (balance[b] > balance[a] || (balance[b] === balance[a] && b === own) ? b : a));

  const lineages = Object.entries(LINEAGES).map(([id, star]) => {
    const lon = fixedStar(star, date);
    const best = solid.filter((p) => PERSONAL.includes(p.id)).map((p) => ({ point: p.id, orb: Math.abs(diff(p.lon, lon)) })).sort((a, b) => a.orb - b.orb)[0];
    return { id, star, ...best };
  }).sort((a, b) => a.orb - b.orb);

  const eq = Equator(Body.Sun, date, new Observer(0, 0, 0), false, true);
  return { date, exact, offset: place ? tzOffset(tz, +date) / 60000 : null, points, aspects, balance, lineages,
    archetype: [top(['fire', 'earth', 'air', 'water'], sun.element), top(['cardinal', 'fixed', 'mutable'], sun.modality)],
    contacts: starContacts(solid, date), galacticCenter: galacticCenter(date), sunConstellation: Constellation(eq.ra, eq.dec).symbol, tzolkin: tzolkin(iso) };
}

/** Today's slow and fast planets against a birth chart, tightest first. */
export function transits(natal, now) {
  const targets = natal.points.filter((p) => !['node', 'mc'].includes(p.id) && (natal.exact || p.id !== 'moon'));
  return positions(now).filter((p) => p.id !== 'moon' && p.id !== 'node')
    .flatMap((t) => targets.map((n) => { const hit = aspect(t.lon, n.lon, 3); return hit && { now: t.id, natal: n.id, ...hit }; }))
    .filter(Boolean).sort((a, b) => a.orb - b.orb);
}

/**
 * Astrocartography: where on Earth a planet was exactly rising (asc), setting (dsc), culminating (mc) or at its lowest (ic).
 * mc and ic are meridians (longitudes); asc and dsc are lists of [lat, lon], closed off where the planet never crosses the horizon.
 */
export function planetLines(id, date) {
  const t = MakeTime(date);
  const eq = EquatorFromVector(RotateVector(Rotation_EQJ_EQD(t), GeoVector(bodyOf(id), t, true)));
  const mc = diff(eq.ra * 15 - SiderealTime(t) * 15, 0);
  const asc = [], dsc = [];
  for (let lat = -72; lat <= 72; lat += 3) {
    const c = -Math.tan(lat * rad) * Math.tan(eq.dec * rad);
    if (Math.abs(c) > 1) continue; // circumpolar here
    const h = Math.acos(c) / rad;
    asc.push([lat, diff(mc - h, 0)]);
    dsc.push([lat, diff(mc + h, 0)]);
  }
  return { mc, ic: diff(mc + 180, 0), asc, dsc };
}

/** Planet lines passing near a place, closest first. `km` is measured east-west along the parallel. */
export function linesNear({ lat, lon }, date, km = 700) {
  return PLANETS.flatMap((id) => {
    const l = planetLines(id, date);
    const lonAt = { mc: l.mc, ic: l.ic };
    for (const a of ['asc', 'dsc']) {
      const i = l[a].findIndex(([y]) => y > lat);
      if (i > 0) { const [y0, x0] = l[a][i - 1], [y1, x1] = l[a][i]; lonAt[a] = x0 + diff(x1, x0) * ((lat - y0) / (y1 - y0)); }
    }
    return Object.entries(lonAt).map(([angle, x]) => ({ id, angle, km: Math.abs(diff(x, lon)) * 111.32 * Math.cos(lat * rad) }));
  }).filter((l) => l.km <= km).sort((a, b) => a.km - b.km);
}

/** Heliocentric ecliptic position in AU, for the 3D solar system. */
const ECL = Rotation_EQJ_ECL();
export const helio = (id, date) => { const v = RotateVector(ECL, HelioVector(bodyOf(id), date)); return [v.x, v.y, v.z]; };
/** Unit vector of a star in J2000 ecliptic axes. */
export const starDir = (name) => { const s = STARS.named[name]; const v = RotateVector(ECL, VectorFromSphere(new Spherical(s.dec, s.ra, 1), new Date())); return [v.x, v.y, v.z]; };
