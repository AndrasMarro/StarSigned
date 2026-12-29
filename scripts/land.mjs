// Regenerates src/lib/land.json, the dots of the 3D globe: [lat, firstLon, ...] runs on an even grid.
// Usage: npm i --no-save world-atlas topojson-client d3-geo && node scripts/land.mjs   (Natural Earth, public domain)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(process.env.GEO_MODULES ?? import.meta.url);
const { feature } = require('topojson-client');
const { geoContains } = await import(require.resolve('d3-geo'));
const world = require('world-atlas/land-110m.json');
const land = feature(world, world.objects.land);
const dots = [];
for (let lat = -58; lat <= 82; lat += 1.8) {
  const n = Math.round((360 / 1.8) * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i < n; i++) { const lon = -180 + (i * 360) / n; if (geoContains(land, [lon, lat])) dots.push(+lat.toFixed(1), +lon.toFixed(1)); }
}
writeFileSync(new URL('../src/lib/land.json', import.meta.url), JSON.stringify(dots));
console.log(dots.length / 2, 'dots');
