// Checks every chapter source (data/chNN.mjs) and writes data/chNN.json, including its Play tours.
// Usage: node scripts/build-chapters.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { P, AREA } from '../data/places.mjs';
const CHAPTERS = [23, 24, 25], WIDE = ['washington', 'newyork', 'reykjavik', 'dakar', 'tokyo', 'singapore', 'manila', 'vladivostok', 'pearl'], CITIES = ['berlin', 'moscow', 'london', 'rome', 'paris', 'warsaw', 'kiev', 'leningrad', 'bucharest', 'athens', 'belgrade', 'budapest', 'vienna', 'helsinki', 'riga', 'minsk', 'sofia'];
const { units } = JSON.parse(readFileSync(new URL('../data/forces.json', import.meta.url))), known = new Set(units.flatMap(u => [u.l, u.g, u.was?.l]));
const inEurope = ([, x, y]) => x > -26 && x < 60 && y > 22 && y < 73, isDate = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(new Date(d));
const opt = (k, v) => v && v.length ? { [k]: v } : {}, arrow = g => { const [path, k, bend] = g.split(':'); return [...path.split('>'), k, ...(bend ? [+bend] : [])]; };
let failed = 0;
for (const n of CHAPTERS) {
  const c = (await import(`../data/ch${n}.mjs`)).default, bad = [], used = new Set([...CITIES, ...WIDE]);
  const { S, KIND = {}, LEAD = {}, HIDE = {}, FAR = {}, MAP = {}, NEAR = {}, armies = [], people = {} } = c;
  const scenes = S.map(([p, d, t, s, at, go = [], note]) => ({ p, d, t, s, at, go: go.map(g => { const a = arrow(g); a[2] ||= KIND[p]; return a; }), ...opt('note', note), ...opt('map', MAP[p]), ...opt('lead', LEAD[p]), ...opt('hide', HIDE[p]), ...opt('far', FAR[p]), ...(NEAR[p] && { near: NEAR[p] }) }));
  // A person's stop may end with the name of the map it is drawn on; an army stop too.
  let part; const moves = armies.flatMap(a => typeof a === 'string' ? (part = a, []) : [[part, a]]);
  const tours = [...(armies.length ? [{ id: 'armies', n: c.armiesName || 'The armies', stops: moves.map(([part, [p, d0, d, secs, t, s, at, cast, go = [], note, map]]) => ({ ...opt('part', part), p, d0, d, secs, t, s, at, cast, ...opt('go', go.map(arrow)), ...opt('note', note), ...opt('map', map), ...(NEAR[p] && { near: NEAR[p] }) })) }] : []),
    ...Object.entries(people).map(([id, [who, side, stops]]) => ({ id, n: who, side, stops: stops.map(([p, d, k, t, s, to, note, map]) => ({ p, d, at: [k], t, s, ...opt('to', to), ...opt('note', note), ...opt('map', map) })) }))];
  const spots = s => [...s.at, ...(s.to || []), ...(s.go || []).flatMap(g => g.slice(0, 2))];
  const check = (s, where) => {
    if (!isDate(s.d) || (s.d0 && (!isDate(s.d0) || s.d0 > s.d))) bad.push('date in ' + where);
    if (!(s.p >= c.first && s.p < c.last + 1)) bad.push('page in ' + where);
    if (s.map && !['atlantic', 'world'].includes(s.map)) bad.push('map in ' + where);
    for (const g of s.go || []) if (!'GABSUJgatj'.includes(g[2] || '?')) bad.push('arrow kind in ' + where);
    for (const u of [...(s.cast || []), ...(s.lead || [])]) if (!known.has(u)) bad.push(`${u} in ${where}`);
    for (const k of spots(s)) { used.add(k); if (!P[k]) bad.push(`${k} in ${where}`); else if (!s.map && !inEurope(P[k])) bad.push(`${k} is off the Europe map in ${where}`); }
  };
  scenes.forEach((s, i) => { check(s, s.t); if (i && s.p <= scenes[i - 1].p) bad.push('order of ' + s.t); });
  for (const t of tours) t.stops.forEach((s, i) => { check(s, `${t.id}: ${s.t}`); if (t.side && i && s.d < t.stops[i - 1].d) bad.push(`order in ${t.id}: ${s.t}`); });
  // Within a part the clock only runs forward, and a part is never picked up again later.
  moves.forEach(([q, m], i) => { const b = moves[i - 1]; if (b && b[0] === q && m[1] < b[1][2]) bad.push('clock runs back at ' + m[4]); if (b && b[0] !== q && moves.slice(0, i).some(x => x[0] === q)) bad.push(`part ${q} is split at ` + m[4]); });
  for (const [m, keys] of Object.entries({ KIND, LEAD, HIDE, FAR, MAP, NEAR })) for (const k of Object.keys(keys)) if (!S.some(s => s[0] === +k)) bad.push(`${m} has page ${k}, which is no scene`);
  if (c.words.length !== c.last - c.first + 1) bad.push(`${c.words.length} word counts for ${c.last - c.first + 1} pages`);
  if (bad.length) { console.error(`Chapter ${n}:\n  ` + bad.join('\n  ')); failed = 1; continue; }
  const places = Object.fromEntries([...used].map(k => [k, { n: P[k][0], c: P[k].slice(1), ...(AREA.includes(k) && { area: true }) }]));
  const rows = a => '[\n' + a.map(x => JSON.stringify(x)).join(',\n') + '\n]', { chapter, title, first, last, range, words } = c;
  writeFileSync(new URL(`../data/ch${n}.json`, import.meta.url), `{"chapter":${chapter},"title":${JSON.stringify(title)},"first":${first},"last":${last},"range":${JSON.stringify(range)},"words":${JSON.stringify(words)},\n"places":${JSON.stringify(places)},\n"scenes":${rows(scenes)},\n"tours":[${tours.map(t => `{"id":"${t.id}","n":${JSON.stringify(t.n)},${t.side ? `"side":"${t.side}",` : ''}"stops":${rows(t.stops)}}`).join(',\n')}]}\n`);
  console.log(`Chapter ${n}: ${scenes.length} scenes; ` + tours.map(t => `${t.id} ${t.stops.length}`).join(', '));
}
process.exitCode = failed;
