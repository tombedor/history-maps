// Cuts Natural Earth rivers (1:10m) and natural lakes (1:50m) to the theatre and simplifies them.
// Usage: node scripts/build-water.mjs <dir holding node_modules/shapefile> <rivers.shp> <lakes.shp>
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const shp = createRequire(process.argv[2] + '/')('shapefile');
const thin = (p, e) => { // Douglas-Peucker
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); let m = 0, k = 0;
  p.forEach(([x, y], i) => { const d = L ? Math.abs(dy * (x - a[0]) - dx * (y - a[1])) / L : Math.hypot(x - a[0], y - a[1]); if (d > m) [m, k] = [d, i]; });
  return m > e ? [...thin(p.slice(0, k + 1), e).slice(0, -1), ...thin(p.slice(k), e)] : [a, b];
};
const wide = []; // large lakes of the whole world, for the Atlantic and Pacific maps
const near = p => p.some(([x, y]) => x > -12 && x < 56 && y > 22 && y < 71), r = p => p.map(c => c.map(v => +v.toFixed(3)));
const name = f => (f.properties.name || '').replace(/\0/g, ''), rivers = [], lakes = [];
for (const f of (await shp.read(process.argv[3])).features) {
  const k = f.properties.scalerank; if (!f.geometry || k > 8 || /canal|csatorna/i.test(name(f))) continue;
  for (const p of f.geometry.type[0] === 'M' ? f.geometry.coordinates : [f.geometry.coordinates]) if (near(p)) rivers.push({ k, c: r(thin(p, .02)) });
}
for (const f of (await shp.read(process.argv[4])).features) {
  if (/reservoir/i.test(f.properties.featurecla) || /Rybinsk|Tsimlyansk|Nasser|Kakhov|Kremen|Samara|Kuybyshev|Volgograd|Saratov/i.test(name(f))) continue; // built after 1941 or out of period
  for (const p of f.geometry.type[0] === 'M' ? f.geometry.coordinates : [f.geometry.coordinates]) { if (near(p[0])) lakes.push(r(thin(p[0], .01))); if (f.properties.scalerank <= 0) wide.push(r(thin(p[0], .05))); }
}
writeFileSync('data/water.json', JSON.stringify({ rivers, lakes, wide }));
console.log(rivers.length, 'river lines,', lakes.length, 'lakes,', wide.length, 'large lakes worldwide');
