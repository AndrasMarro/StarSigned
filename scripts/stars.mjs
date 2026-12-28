// Regenerates src/lib/stars.json. Usage: node scripts/stars.mjs hygdata_v41.csv constellations.lines.json
// Sources: HYG database v4.1 (github.com/astronexus/HYG-Database), d3-celestial (github.com/ofrohn/d3-celestial).
import { readFileSync, writeFileSync } from 'node:fs';

const [hyg, lineFile] = process.argv.slice(2);
const rows = readFileSync(hyg, 'utf8').trim().split('\n').map((l) => l.replaceAll('"', '').split(','));
const col = Object.fromEntries(rows.shift().map((c, i) => [c, i]));
const all = rows.slice(1).map((r) => ({
  ra: +r[col.ra] * 15, dec: +r[col.dec], ly: +r[col.dist] >= 100000 ? 0 : +r[col.dist] * 3.26156, mag: +r[col.mag], name: r[col.proper], spect: r[col.spect],
})).filter((s) => s.mag < 6.5);

const FIGURES = { Ari: 'aries', Tau: 'taurus', Gem: 'gemini', Cnc: 'cancer', Leo: 'leo', Vir: 'virgo', Lib: 'libra', Sco: 'scorpio', Sgr: 'sagittarius', Cap: 'capricorn', Aqr: 'aquarius', Psc: 'pisces',
  CMa: 'sirius', Boo: 'arcturus', Ori: 'orion', And: 'andromeda', Lyr: 'lyra', Cen: 'centaurus', Dra: 'draco' };
const round = (n, d) => +n.toFixed(d);
const near = ([ra, dec]) => {
  const k = Math.cos((dec * Math.PI) / 180);
  let best, bd = 1;
  for (const s of all) {
    const d = Math.hypot((((s.ra - ra + 540) % 360) - 180) * k, s.dec - dec) + s.mag * 0.01; // prefer the brighter of a close pair
    if (d < bd) (bd = d), (best = s);
  }
  if (!best) throw new Error(`no star near ${ra},${dec}`);
  return best;
};
const pack = (s) => [round(s.ra, 3), round(s.dec, 3), Math.round(s.ly * 10) / 10, round(s.mag, 2), s.name];

const figures = {};
for (const f of JSON.parse(readFileSync(lineFile)).features) {
  const id = FIGURES[f.id];
  if (!id) continue;
  const stars = [];
  const lines = f.geometry.coordinates.map((line) => line.map((p) => {
    const s = near(p);
    if (!stars.includes(s)) stars.push(s);
    return stars.indexOf(s);
  }));
  figures[id] = { stars: stars.map(pack), lines };
}
// The Pleiades are a cluster, not a constellation, so their figure is defined here.
const pl = ['Atlas', 'Alcyone', 'Merope', 'Electra', 'Celaeno', 'Taygeta', 'Maia', 'Pleione'].map((n) => all.find((s) => s.name === n)).filter(Boolean);
const at = (n) => pl.findIndex((s) => s.name === n);
figures.pleiades = { stars: pl.map(pack), lines: [['Pleione', 'Atlas', 'Alcyone', 'Maia', 'Electra', 'Merope', 'Alcyone'].map(at).filter((i) => i >= 0)] };

const NAMED = ['Sirius', 'Canopus', 'Arcturus', 'Vega', 'Capella', 'Rigel', 'Procyon', 'Betelgeuse', 'Altair', 'Aldebaran', 'Antares', 'Spica', 'Pollux', 'Fomalhaut', 'Regulus', 'Deneb', 'Alcyone', 'Algol', 'Rigil Kentaurus', 'Alnilam', 'Alpheratz', 'Mirach', 'Thuban', 'Eltanin', 'Polaris'];
const named = Object.fromEntries(NAMED.map((n) => {
  const s = all.find((x) => x.name === n);
  if (!s) throw new Error('missing ' + n);
  return [n, { ra: round(s.ra, 4), dec: round(s.dec, 4), ly: round(s.ly, 1), mag: s.mag, spect: s.spect }];
}));
writeFileSync(new URL('../src/lib/stars.json', import.meta.url), JSON.stringify({ named, figures }));
for (const [id, f] of Object.entries(figures)) console.log(id, f.stars.length, f.stars.filter((s) => s[4]).map((s) => s[4]).join(' '));
console.log(named);
