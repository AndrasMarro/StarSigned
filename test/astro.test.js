import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Body, Horizon, Observer, RotateVector, Rotation_ECT_EQD, SearchMoonPhase, Spherical, VectorFromSphere, EquatorFromVector, MakeTime } from 'astronomy-engine';
import { angles, chart, diff, fixedStar, galacticCenter, localToUtc, longitude, transits, tzolkin } from '../src/lib/astro.js';
import { numerology } from '../src/lib/numerology.js';
import { sky } from '../src/lib/zodiac.js';
import { fold } from '../src/lib/fold.js';

const berlin = { lat: 52.52, lon: 13.41, tz: 'Europe/Berlin' };

test('local birth time to UTC, including historical summer time', () => {
  assert.equal(localToUtc('1990-07-15', 14, 30, 'Europe/Berlin').toISOString(), '1990-07-15T12:30:00.000Z');
  assert.equal(localToUtc('1975-07-15', 14, 30, 'Europe/Berlin').toISOString(), '1975-07-15T13:30:00.000Z'); // no DST in Germany then
  assert.equal(localToUtc('1990-01-15', 14, 30, 'Asia/Kolkata').toISOString(), '1990-01-15T09:00:00.000Z');
});

test('ascendant lies on the eastern horizon and MC on the meridian', () => {
  for (const [lat, lon] of [[52.5, 13.4], [-33.9, 151.2], [1.3, 103.8], [40.7, -74]]) for (let h = 0; h < 24; h += 5) {
    const date = new Date(Date.UTC(1990, 6, 15, h, 20));
    const a = angles(date, lat, lon);
    const hor = (l) => {
      const t = MakeTime(date);
      const eq = EquatorFromVector(RotateVector(Rotation_ECT_EQD(t), VectorFromSphere(new Spherical(0, l, 1), t)));
      return Horizon(date, new Observer(lat, lon, 0), eq.ra, eq.dec, null);
    };
    const asc = hor(a.asc), mc = hor(a.mc);
    assert.ok(Math.abs(asc.altitude) < 0.05 && asc.azimuth < 180, `asc ${lat} ${h} ${asc.altitude} ${asc.azimuth}`);
    assert.ok(Math.min(Math.abs(diff(mc.azimuth, 0)), Math.abs(diff(mc.azimuth, 180))) < 0.1, `mc ${mc.azimuth}`);
  }
});

test('known chart: Albert Einstein, Ulm 1879', () => {
  const at = new Date(Date.UTC(1879, 2, 14, 10, 50));
  assert.ok(Math.abs(diff(longitude('sun', at), 353.5)) < 0.1);
  assert.ok(Math.abs(diff(longitude('moon', at), 254.5)) < 0.3);
  const a = angles(at, 48.4, 10);
  assert.ok(Math.abs(diff(a.asc, 101.6)) < 0.7, a.asc);
});

test('fixed stars and Galactic Center (J2000)', () => {
  const y2k = new Date(Date.UTC(2000, 0, 1));
  assert.ok(Math.abs(diff(fixedStar('Sirius', y2k), 104.08)) < 0.05);
  assert.ok(Math.abs(diff(fixedStar('Regulus', y2k), 149.83)) < 0.05);
  assert.ok(Math.abs(diff(galacticCenter(y2k), 266.85)) < 0.05);
});

test('chart with and without birth time', () => {
  const c = chart({ iso: '1990-07-15', time: { hour: 14, minute: 30 }, place: berlin });
  assert.equal(c.points[0].sign.id, 'cancer');
  assert.equal(c.offset, 120);
  assert.equal(c.points.find((p) => p.id === 'asc').house, 1);
  assert.ok(transits(c, new Date(Date.UTC(2026, 0, 1))).every((t) => t.orb <= 3));
  const noTime = chart({ iso: '1990-07-15', time: null, place: null });
  assert.equal(noTime.points.some((p) => p.id === 'asc'), false);
  assert.ok(noTime.aspects.every((a) => a.a !== 'moon' && a.b !== 'moon'));
  assert.equal(chart({ iso: '2000-03-20', time: null, place: null }).points[0].alt.id !== undefined, true); // cusp day
});

test('Tzolkin', () => {
  assert.deepEqual(tzolkin('2012-12-21'), { tone: 4, sign: 19 }); // 4 Ajaw
  assert.deepEqual(tzolkin('2012-12-22'), { tone: 5, sign: 0 });
});

test('numerology', () => {
  const n = numerology('1990-07-15', 'Jörg Müßig', 2026);
  // joerg muessig: 1+6+5+9+7=28, 4+3+5+1+1+9+7=30 -> 58 -> 13 -> 4
  assert.equal(n.expression, 4);
  assert.equal(n.birthday, 6);
  assert.equal(n.personalYear, reduceCheck(7 + 6 + 1));
  assert.equal(numerology('1990-07-15', '李').expression, null);
  assert.equal(fold('Łódź'), 'lodz');
});
const reduceCheck = (n) => (n > 9 ? reduceCheck([...String(n)].reduce((a, c) => a + +c, 0)) : n);

test('light sky() formula agrees with the full ephemeris', () => {
  for (let i = 0; i < 60; i++) {
    const t = new Date(Date.UTC(2026, 0, 1 + i * 11, i % 24));
    const s = sky(t);
    const exactPhase = ((longitude('moon', t) - longitude('sun', t) + 360) % 360) / 360;
    assert.ok(Math.abs(diff(s.phase * 360, exactPhase * 360)) < 0.8);
    assert.ok(s.nextFull > t && s.nextNew > t);
    const near = SearchMoonPhase(180, t, 40)?.date;
    if (near - t > 3 * 86400000) assert.ok(Math.abs(s.nextFull - near) < 2 * 3600000, `${s.nextFull} ${near}`);
  }
});
