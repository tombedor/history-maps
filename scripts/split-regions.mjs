// Cuts regions whose 1939-41 holder differed from the modern owner out of data/basemap.json.
// Regions are polygons in data/regions.json: {"Name": {"clip": ["Modern country"], "poly": [[lon, lat], ...]}}.
// Usage: node scripts/split-regions.mjs <node_modules with polygon-clipping, topojson-client, topojson-server, topojson-simplify> [world]
// With "world" it cuts data/world.json, adds the regions of data/regions-world.json, and simplifies the result.
// Run it on a fresh output of build-basemap.mjs, not on its own output.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const need = createRequire(resolve(process.argv[2]) + '/'), clip = need('polygon-clipping'), { feature } = need('topojson-client'), { topology } = need('topojson-server');
const world = process.argv[3] === 'world', file = world ? 'data/world.json' : 'data/basemap.json';
const topo = JSON.parse(readFileSync(file)), regions = { ...JSON.parse(readFileSync('data/regions.json')), ...(world && JSON.parse(readFileSync('data/regions-world.json'))) };
// Far-eastern Russia crosses 180 degrees; unwrap it while cutting so rings stay simple.
const turn = (g, on) => g.map(p => p.map(r => r.map(([x, y]) => on ? [x < -100 ? x + 360 : x, y] : [x > 180 ? x - 360 : x, y])));
const land = new Map(feature(topo, topo.objects.countries).features.map(f => [f.id, f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates]));
const cut = new Set(Object.values(regions).flatMap(r => r.clip || [])), before = [...land].filter(([k]) => cut.has(k)).flatMap(([, g]) => g.flat(2)).map(String), area = r => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0)) / 2;
if (land.has('Russia')) land.set('Russia', turn(land.get('Russia'), true));
for (const [name, { clip: from, poly }] of Object.entries(regions)) {
  if (name === 'about') continue;
  const ring = [[...poly, poly[0]]]; let part = [];
  for (const c of [from].flat()) {
    if (!land.has(c)) throw Error(`${name}: no territory called ${c}`);
    const hit = clip.intersection(land.get(c), ring); if (!hit.length) throw Error(`${name} does not touch ${c}`);
    part = part.length ? clip.union(part, hit) : hit; const rest = clip.difference(land.get(c), ring); rest.length ? land.set(c, rest) : land.delete(c);
  }
  land.set(name, part.filter(p => area(p[0]) > 1e-4));
}
// D3 reads outer rings clockwise and holes counterclockwise; the clipper returns the reverse.
const signed = r => r.reduce((s, [x, y], i) => { const [m, n] = r[(i + 1) % r.length]; return s + x * n - m * y; }, 0);
for (const k of [...cut, ...Object.keys(regions)]) if (land.has(k)) land.set(k, land.get(k).map(p => p.map((r, i) => (signed(r) > 0) === (i === 0) ? [...r].reverse() : r)));
land.set('Russia', turn(land.get('Russia'), false));
// Clipping adds corner points and drops ones on straight runs. Put both back into every ring, or shared borders would not match.
const fresh = [...new Set([...before, ...[...land].filter(([k]) => cut.has(k) || regions[k]).flatMap(([, g]) => g.flat(2)).map(String)])].map(p => p.split(',').map(Number));
for (const polys of land.values()) for (const p of polys) p.forEach((ring, i) => {
  p[i] = ring.flatMap((a, j) => {
    const b = ring[j + 1]; if (!b) return [a]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [x0, x1] = [Math.min(a[0], b[0]) - 1e-6, Math.max(a[0], b[0]) + 1e-6];
    const on = fresh.filter(q => q[0] >= x0 && q[0] <= x1).map(q => ({ q, t: ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / L / L })).filter(({ q, t }) => t > 1e-9 && t < 1 - 1e-9 && Math.abs((q[0] - a[0]) * (b[1] - a[1]) - (q[1] - a[1]) * (b[0] - a[0])) / L < 1e-6);
    return [a, ...on.sort((m, n) => m.t - n.t).map(o => o.q)];
  });
});
let out = topology({ countries: { type: 'FeatureCollection', features: [...land].map(([id, coordinates]) => ({ type: 'Feature', id, properties: {}, geometry: { type: 'MultiPolygon', coordinates } })) } }, 1e6);
if (world) { // coarser outlines
  const { presimplify, simplify } = need('topojson-simplify'); out = simplify(presimplify(out), .004);
  out = need('topojson-client').quantize(out, 2e4);
}
writeFileSync(file, JSON.stringify(out)); console.log(land.size, 'territories,', fresh.length, 'points checked');
