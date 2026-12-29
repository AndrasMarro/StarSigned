import { test } from 'node:test';
import assert from 'node:assert/strict';
import { events, isRetro, solarReturn } from '../src/lib/almanac.js';
import { chart, linesNear, planetLines } from '../src/lib/astro.js';
import { chinese, moonType, nakshatra } from '../src/lib/traditions.js';
import { findPlaces } from '../src/lib/fold.js';
import { match } from '../src/lib/match.js';
import * as atlas from '../src/lib/atlas.js';
import * as ui from '../src/lib/ui.js';

const day = (d) => d.toISOString().slice(0, 10);

test('sky calendar: known events of 2024', () => {
  const list = events(new Date('2024-01-01T00:00:00Z'), 366);
  const has = (type, date, id) => assert.ok(list.some((e) => e.type === type && day(e.date) === date && (!id || e.id === id)), `${type} ${id ?? ''} ${date}`);
  has('solar', '2024-04-08'); // total eclipse over North America
  has('lunar', '2024-09-18');
  has('retro', '2024-04-01', 'mercury');
  has('direct', '2024-04-25', 'mercury');
  has('ingress', '2024-03-20'); // equinox: Sun enters Aries
  has('full', '2024-01-25');
  assert.equal(list.filter((e) => e.type === 'ingress').length, 12);
  assert.ok(isRetro('mercury', new Date('2024-04-10')));
  assert.ok(!isRetro('mercury', new Date('2024-05-10')));
  assert.deepEqual(list.map((e) => +e.date), list.map((e) => +e.date).sort((a, b) => a - b));
});

test('solar return falls on the birthday, give or take a day', () => {
  const sun = chart({ iso: '1992-07-23' }).points[0].lon;
  assert.match(day(solarReturn(sun, new Date('2025-01-01'))), /^2025-07-2[234]$/);
});

test('Chinese year starts at Chinese New Year', () => {
  assert.deepEqual(chinese('2000-02-04'), { year: 1999, animal: 3, element: 2, yang: false }); // still Earth Rabbit
  assert.deepEqual(chinese('2000-02-05'), { year: 2000, animal: 4, element: 3, yang: true }); // Metal Dragon
  assert.equal(chinese('1984-06-01').animal, 0); // Wood Rat
  assert.equal(chinese('1984-06-01').element, 0);
});

test('moon type and lunar mansion', () => {
  assert.equal(moonType(10, 350), 0);
  assert.equal(moonType(185, 0), 4);
  assert.equal(nakshatra(23.9, new Date('2000-01-01T12:00:00Z')), 0); // 0 degrees sidereal: Ashwini
  assert.equal(nakshatra(23.8, new Date('2000-01-01T12:00:00Z')), 26);
});

test('planet lines agree with the birth chart angles', () => {
  // Someone born with the Sun on the ascendant or midheaven must sit on that Sun line.
  const date = new Date('2024-03-20T12:00:00Z');
  const noon = planetLines('sun', date);
  assert.ok(Math.abs(noon.mc) < 3, `Sun culminates near Greenwich at noon UTC, got ${noon.mc}`);
  const [, rise] = noon.asc.find(([lat]) => lat === 0);
  assert.ok(Math.abs(rise - (noon.mc - 90)) < 1); // at the equator the Sun rises a quarter turn away
  assert.equal(linesNear({ lat: 51.5, lon: noon.mc }, date)[0].id, 'sun');
});

test('match is symmetric, in range and uses only pairs with text', () => {
  const a = chart({ iso: '1992-07-23' }), b = chart({ iso: '1990-12-05', time: { hour: 8, minute: 0 }, place: { name: 'Berlin', lat: 52.5, lon: 13.4, tz: 'Europe/Berlin' } });
  const x = match(a, b), y = match(b, a);
  assert.deepEqual(x.areas, y.areas);
  for (const v of [x.total, ...Object.values(x.areas)]) assert.ok(v >= 0 && v <= 100);
  assert.ok(!x.contacts.some((c) => c.a === 'moon')); // no birth time, so no Moon
  const ids = ['sun', 'moon', 'mercury', 'venus', 'mars'], el = ['fire', 'earth', 'air', 'water'];
  for (const p of el) for (const q of el) assert.ok(atlas.MATCH.en.elements[[p, q].sort().join('-')]);
  const missing = ids.flatMap((p) => ids.map((q) => `${p}-${q}`)).filter((k) => !atlas.MATCH.en.pairs[k] && !atlas.MATCH.en.pairs[k.split('-').reverse().join('-')]);
  assert.deepEqual([...new Set(missing.map((k) => k.split('-').sort().join('-')))].sort(), ['mars-mercury', 'mercury-venus']);
});

test('English and German have the same shape everywhere', () => {
  const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v);
  for (const [name, x] of [...Object.entries(ui), ...Object.entries(atlas)]) if (x.en) assert.deepEqual(shape(x.de), shape(x.en), name);
});

test('birthplace search forgives spelling', () => {
  const rows = [['Kolkata'], ['Köln'], ['Sankt Gallen'], ['Frankfurt am Main'], ['Frankfurt (Oder)'], ['Berlin'], ['Zürich'], ['Steinach'], ['Saint Petersburg']];
  const hit = (q) => findPlaces(rows, q).map((r) => r[0]);
  assert.equal(hit('Kö')[0], 'Köln');
  for (const q of ['St. Gallen', 'St Gallen', 'st.gallen', 'Sankt Gal']) assert.deepEqual(hit(q), ['Sankt Gallen'], q);
  assert.deepEqual(hit('St. Petersburg'), ['Saint Petersburg']);
  assert.deepEqual(hit('Frankfurt Main'), ['Frankfurt am Main']);
  assert.deepEqual(hit('Berlin Mitte'), ['Berlin']);
  assert.deepEqual(hit('Zuerich'), ['Zürich']);
  assert.deepEqual(hit('zurich'), ['Zürich']);
  assert.deepEqual(hit('Xyz'), []);
});
