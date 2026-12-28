// Lists moves in forces.json whose path crosses water (land units) or land (fleets). Short crossings can be right: gulfs, straits, islands.
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), d3 = require('../vendor/d3.min.js'), topojson = require('../vendor/topojson-client.min.js'), read = f => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url)));
const shapes = f => { const topo = read(f); return topojson.feature(topo, topo.objects.countries).features; }, europe = shapes('basemap.json'), world = shapes('world.json');
for (const u of read('forces.json').units) u.t.forEach((q, i) => { if (!i || u.k === 'air') return; const land = u.m ? world : europe; const pts = [u.t[i - 1].slice(1, 3), ...(q[3]?.via || []), q.slice(1, 3)]; let wrong = 0, n = 0;
  for (let j = 1; j < pts.length; j++) for (let f = 0; f <= 1; f += .1) { const p = d3.geoInterpolate(pts[j - 1], pts[j])(f), dry = land.some(c => d3.geoContains(c, p)); n++; if (dry === (u.k === 'sea')) wrong++; }
  if (wrong) console.log(`${u.l} to ${q[0]}: ${Math.round(wrong / n * 100)}% of the way`); });
