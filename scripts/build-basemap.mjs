// Cuts Natural Earth 1:50m countries (npm world-atlas) down to the theatre and
// splits off territories whose 1940-41 status differed from their modern owner.
// Then run scripts/split-regions.mjs on the result.
// Usage: node scripts/build-basemap.mjs <path to world-atlas/countries-50m.json> [world]
// With "world" it keeps every country, simplifies them and writes data/world.json instead.
import { readFileSync, writeFileSync } from 'node:fs';
const topo = JSON.parse(readFileSync(process.argv[2]));
const { scale: [kx, ky], translate: [tx, ty] } = topo.transform;
const lines = topo.arcs.map(a => { let x = 0, y = 0; return a.map(p => [(x += p[0]) * kx + tx, (y += p[1]) * ky + ty]); });
const ring = r => r.flatMap(i => i < 0 ? [...lines[~i]].reverse() : lines[i]);
const inside = ([x, y], pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [d, e] = pts[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const splits = { Russia: { Kaliningrad: [[21.2, 54.7]] }, Greece: { Crete: [[24.9, 35.2]], Rhodes: [[28.0, 36.2], [27.16, 35.59], [27.09, 36.8], [26.98, 37.0], [27.84, 36.59], [26.37, 36.58]] } };
const world = process.argv[3] === 'world', near = pts => world || pts.some(([x, y]) => x > -26 && x < 64 && y > 13 && y < 73);
const out = [];
for (const g of topo.objects.countries.geometries) {
  const name = g.properties.name;
  let polys = (g.type === 'Polygon' ? [g.arcs] : g.arcs || []).filter(p => near(ring(p[0])));
  for (const [part, pts] of Object.entries(splits[name] || {})) {
    const hit = polys.filter(p => pts.some(pt => inside(pt, ring(p[0]))));
    if (!hit.length) throw new Error('split not found: ' + part);
    polys = polys.filter(p => !hit.includes(p));
    out.push({ type: 'MultiPolygon', id: part, arcs: hit });
  }
  if (polys.length) out.push({ type: 'MultiPolygon', id: name, arcs: polys });
}
const map = new Map(), arcs = [];
const re = i => { const k = i < 0 ? ~i : i; if (!map.has(k)) { map.set(k, arcs.length); arcs.push(topo.arcs[k]); } const n = map.get(k); return i < 0 ? ~n : n; };
for (const g of out) g.arcs = g.arcs.map(p => p.map(r => r.map(re)));
writeFileSync(world ? 'data/world.json' : 'data/basemap.json', JSON.stringify({ type: 'Topology', transform: topo.transform, arcs, objects: { countries: { type: 'GeometryCollection', geometries: out } } }));
console.log(out.length, 'territories:', out.map(g => g.id).join(', '));
