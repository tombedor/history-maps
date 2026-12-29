{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const SIDES = { G: 'Germany and occupied', A: 'Italy, Axis-aligned', S: 'Soviet Union', B: 'Britain and allies', U: 'United States, at war from December 1941', J: 'Japan and occupied', V: 'Vichy French', N: 'Neutral' };
const CHAPTERS = [23, 24, 25];
const CITIES = ['berlin', 'moscow', 'london', 'rome', 'paris', 'warsaw', 'kiev', 'leningrad', 'bucharest', 'athens', 'belgrade', 'budapest', 'vienna', 'helsinki', 'riga', 'minsk', 'sofia'];
const FOLD = '1941-05-22'; // from this date armies can fold into their army group
const asOf = (track, d) => track.reduce((hit, t) => t[0] <= d ? t : hit, null);
const day = d => new Date(d + 'T12:00'), nice = d => day(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const secs = t => { const m = t.trim().match(/^(?:(\d+):)?(\d{1,3}):(\d\d)$/); return m && +m[3] < 60 && (!m[1] || +m[2] < 60) ? (m[1] || 0) * 3600 + m[2] * 60 + +m[3] : null; };
// Saved: the position, and each chapter's page range and length. Earlier versions kept chapter 23 alone.
const stored = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const save = () => { try { localStorage.setItem('hm', JSON.stringify({ pos, sets })); } catch {} };
let books, ch, tours, tour = null, topo, status, forces, names, water, pos, set, sets = {}, view = d3.zoomIdentity, W = 0, H = 0, shown = -1;
const svg = d3.select('#map'), land = svg.append('g'), over = svg.append('g').attr('id', 'over');
// Three maps. box is the locator's extent (centre x, y, width, height); min the smallest area a view may frame.
const MAPS = {
  europe: { proj: d3.geoConicConformal().parallels([35, 60]).rotate([-20, 0]).center([0, 50]).scale(900).translate([0, 0]), box: [0, 95, 1150, 1010], min: [190, 150], cities: CITIES },
  atlantic: { proj: d3.geoAzimuthalEqualArea().rotate([38, -38]).scale(520).translate([0, 0]).clipAngle(88), box: [0, 0, 1080, 960], min: [230, 180], cities: ['washington', 'newyork', 'london', 'berlin', 'paris', 'rome', 'moscow', 'reykjavik', 'dakar'] },
  world: { proj: d3.geoNaturalEarth1().rotate([-150, 0]).scale(260).translate([0, 0]).precision(.3), box: [0, -52, 1430, 640], min: [130, 105], cities: ['washington', 'berlin', 'moscow', 'london', 'tokyo', 'singapore', 'manila', 'vladivostok', 'pearl'] } };
let map = 'europe', proj = MAPS.europe.proj, path = d3.geoPath(proj);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const zoom = d3.zoom().scaleExtent([.25, 14]).on('zoom', e => { view = e.transform; land.attr('transform', view); $('tip').hidden = true; if (tour) { if (e.sourceEvent) tour.free = true; if (!tour.on) paint(); return; } if (!$('mapbox').classList.contains('fly')) overlay(); });

// Position is stored in the reference pagination; these convert to the reader's edition and recording.
const span = () => (set.p1 - set.p0) / (ch.last - ch.first);
const toUser = p => Math.min(set.p1, Math.floor(set.p0 + (p - ch.first) * span() + 1e-6));
const fromUser = p => ch.first + (p - set.p0) / span();
const total = () => d3.sum(ch.words), length = () => secs(set.len || '') || total() / 155 * 60;
function fromTime(s) { let w = s / length() * total(); for (let i = 0; i < ch.words.length; i++) { if (w < ch.words[i]) return ch.first + i + w / ch.words[i]; w -= ch.words[i]; } return ch.last + .99; }
const index = () => Math.max(0, d3.bisector(s => s.p).right(ch.scenes, pos + 1e-6) - 1);

// Symbols: a simplified NATO set. Crossed box infantry, oval armor.
function sign(k, side, x = 17, y = 10) {
  const w = k === 'grp' ? 30 : 24, h = k === 'grp' ? 19 : 16, a = x - w / 2, b = y - h / 2, f = `var(--u${side})`, s = 'fill="none" stroke="var(--bg)" stroke-width="1.6"';
  const art = { inf: `<path d="M${a} ${b}l${w} ${h}M${a + w} ${b}l${-w} ${h}" ${s}/>`, arm: `<ellipse cx="${x}" cy="${y}" rx="8" ry="4.6" ${s}/>`,
    grp: `<path d="M${[-10, -5, 0, 5, 10].map(d => `${x + d - 2} ${y - 3}l4 6m0-6l-4 6`).join('M')}" ${s}/>`,
    sea: `<path d="M${x - 8} ${y + 1}h16l-3 4h-10zM${x - 1} ${y + 1}v-6h4v6" fill="var(--bg)"/>`, air: `<path d="M${x} ${y}c-3-5-9-4-9 0s6 5 9 0c3-5 9-4 9 0s-6 5-9 0" ${s}/>` }[k];
  return `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="1" fill="${f}" stroke="var(--bg)" stroke-width="1.5"/>${art}`;
}
// Arrows: tapered and filled for moves that happened, dashed outline for plans, thin dashes for travel.
function arrow(p, q, kind, bend = 1) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, r = Math.min(11, L * .16);
  p = [p[0] + ux * r, p[1] + uy * r]; q = [q[0] - ux * r, q[1] - uy * r]; const l = L - 2 * r;
  const c = [(p[0] + q[0]) / 2 - uy * l * .13 * bend, (p[1] + q[1]) / 2 + ux * l * .13 * bend], at = t => [0, 1].map(i => (1 - t) ** 2 * p[i] + 2 * t * (1 - t) * c[i] + t * t * q[i]);
  const small = kind === 't', head = small ? 9 : Math.min(20, l * .45), n = 14, T = 1 - head / l, wide = small ? 0 : Math.min(5.5, 2.5 + l / 60), left = [], right = [];
  for (let i = 0; i <= n; i++) { const t = T * i / n, m = at(t), z = at(Math.min(1, t + .02)), d = Math.hypot(z[0] - m[0], z[1] - m[1]) || 1, w = 1 + (wide - 1) * i / n, o = [-(z[1] - m[1]) / d * w, (z[0] - m[0]) / d * w]; left.push([m[0] + o[0], m[1] + o[1]]); right.unshift([m[0] - o[0], m[1] - o[1]]); }
  const e = at(T), d = Math.hypot(q[0] - e[0], q[1] - e[1]), hw = small ? 5 : head * .55, o = [-(q[1] - e[1]) / d * hw, (q[0] - e[0]) / d * hw], tip = [[e[0] + o[0], e[1] + o[1]], q, [e[0] - o[0], e[1] - o[1]]];
  const pts = d3.range(0, 1.01, .08).map(at), f = a => 'M' + a.map(v => v.map(x => x.toFixed(1))).join('L');
  if (small) return { pts, s: `<path d="M${p}Q${c} ${e}" fill="none" stroke="var(--bg)" stroke-width="5" opacity=".7"/><path d="M${p}Q${c} ${e}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/><path d="${f(tip)}Z" fill="var(--ink)"/>` };
  const shape = f([...left, ...tip, ...right]) + 'Z', plan = kind !== kind.toUpperCase(), color = `var(--u${kind.toUpperCase()})`;
  return { pts, s: `<path d="${shape}" fill="${plan ? 'var(--bg)' : color}" fill-opacity="${plan ? .55 : 1}" stroke="${plan ? color : 'var(--bg)'}" stroke-width="${plan ? 1.6 : 1.4}" ${plan ? 'stroke-dasharray="5 3.5"' : ''} stroke-linejoin="round"/>` };
}
// Moving within a scene keeps the reader's zoom; only a new scene reframes the map.
function go(p, how = 'fly') {
  if (tour) leave();
  p = Math.min(books.at(-1).last + .99, Math.max(books[0].first, p));
  const b = books.find(b => p < b.last + 1) || books.at(-1); if (b !== ch) { open(b); how = 'jump'; } p = Math.max(b.first, p);
  let to = scene(p).map || 'europe'; if (!MAPS[to].topo && how === 'without') to = 'europe'; else if (!MAPS[to].topo) { const n = go.n = (go.n || 0) + 1; return fetchWorld().then(ok => n === go.n && go(p, ok ? how : 'without')); } go.n = 0;
  if (to !== map) { turn(to); shown = -1; how = 'jump'; }
  pos = p; if (how !== 'without') $('msg').textContent = ''; $('msg2').textContent = ''; $('tip').hidden = true; $('time').value = ''; save(); link();
  const fresh = index() !== shown; draw(); if (fresh) fit(how !== 'fly'); else overlay();
}
const link = () => { try { history.replaceState(null, '', '#p' + +pos.toFixed(2)); } catch {} };
const linked = () => { const m = location.hash.match(/^#p(\d+(?:\.\d+)?)$/); return m && books.some(b => +m[1] >= b.first && +m[1] < b.last + 1) ? +m[1] : null; };
const step = n => { const s = beside(n); if (s) go(s.p); };
const beside = n => ch.scenes[index() + n] || (n > 0 ? books[books.indexOf(ch) + 1]?.scenes[0] : books[books.indexOf(ch) - 1]?.scenes.at(-1));
const scene = p => { const b = books.find(b => p < b.last + 1) || books.at(-1); return b.scenes[Math.max(0, d3.bisector(s => s.p).right(b.scenes, p + 1e-6) - 1)]; };
// Until a chapter's own pages are entered, guess them from the nearest chapter that has some.
function range(b) {
  if (sets[b.chapter]) return sets[b.chapter];
  const near = d3.sort(books.filter(q => sets[q.chapter] && (sets[q.chapter].p0 !== q.first || sets[q.chapter].p1 !== q.last)), q => Math.abs(q.chapter - b.chapter))[0];
  if (!near) return { p0: b.first, p1: b.last, len: '' };
  const n = sets[near.chapter], k = (n.p1 - n.p0) / (near.last - near.first), p0 = Math.round(n.p0 + (b.first - near.first) * k);
  return { p0, p1: Math.max(p0 + 1, Math.round(n.p0 + (b.last - near.first) * k)), len: '', guess: near.chapter };
}
function open(b) {
  ch = b; tours = b.tours; set = range(b); shown = -1; $('chapter').value = b.chapter; months_ = b.range;
  $('who').innerHTML = tours.map(q => `<option value="${q.id}">${esc(q.n)}</option>`).join('');
  $('p0').value = set.p0; $('p1').value = set.p1; $('len').value = set.len; $('slide').min = ch.first; $('slide').max = ch.last + .95;
  $('edition').textContent = `Page numbers follow an edition where this chapter starts on page ${b.first} and its text ends on ${b.last}. Enter where it starts and ends in yours.` + (set.guess ? ` The pages below are estimated from what you entered for chapter ${set.guess}.` : '');
  $('when').setAttribute('aria-label', `Date on a timeline from ${nice(b.range[0])} to ${nice(b.range[1])}`);
}
const side = (id, d) => asOf(status[id] || [], d)?.[1] || 'N';
function draw() {
  const i = index(), s = ch.scenes[i];
  $('page').value = toUser(pos); $('slide').value = pos; $('slide').setAttribute('aria-valuetext', `Page ${toUser(pos)}, ${s.t}`);
  const text = `From page ${toUser(s.p)}, ${nice(s.d)}`; $('date').textContent = nice(s.d);
  $('prev').setAttribute('aria-disabled', !beside(-1)); $('next').setAttribute('aria-disabled', !beside(1));
  if (shown !== i || $('scene').dataset.text !== text) $('scene').innerHTML = `<h1 tabindex="-1">${esc(s.t)}</h1><p class="d">${text}</p><p>${esc(s.s)}</p>${s.note ? `<p class="n">Note: ${esc(s.note)}</p>` : ''}`;
  $('scene').dataset.text = text; shown = i;
  const does = { t: 'travel or message', g: 'planned move', a: 'planned move', j: 'planned move' }, name = k => ch.places[k].n;
  $('map').setAttribute('aria-label', `Map, ${nice(s.d)}: ${s.t}. Places: ${s.at.map(name).join(', ')}.` + (s.go.length ? ` Moves: ${s.go.map(([a, b, k]) => `${name(a)} to ${name(b)} (${does[k] || 'military move'})`).join('; ')}.` : ''));
  const here = ch.scenes.filter(x => x !== s && toUser(x.p) === toUser(pos)); $('more').hidden = !here.length;
  $('list').innerHTML = here.map(x => `<li><button data-p="${x.p}">${esc(x.t)}</button></li>`).join('');
  territory(s.d); when(s);
}
// Who holds what on a date: fills, borders and the fronts.
function territory(d) {
  const M = MAPS[map], own = M.topo.objects.countries.geometries.map(g => side(g.id, d)).join('');
  if (M.own !== own) { // rebuilding borders is slow, so only when a territory changes hands
    if (M.own) M.g.classed('live', true); M.own = own; // fade changes of hands, not the first colors
    M.g.selectAll('path.t').attr('fill', c => `var(--${side(c.id, d)})`);
    const geo = M.topo.objects.countries, kin = (a, b) => side(a.id, d) === side(b.id, d);
    M.g.select('.b').attr('d', path(topojson.mesh(M.topo, geo, (a, b) => a !== b && !kin(a, b))));
    M.g.select('.i').attr('d', path(topojson.mesh(M.topo, geo, (a, b) => a !== b && kin(a, b))));
  }
  if (M.front === d) return; M.front = d;
  const curve = l => d3.line().curve(d3.curveCatmullRom)(l.map(c => proj(c))), on = forces.fronts.map(f => ({ ...f, line: lineAt(f, d) })).filter(f => f.line);
  const areas = forces.areas.filter(a => a.from <= d && !(a.to <= d)).map(a => ({ ...a, d: d3.line().curve(d3.curveCatmullRomClosed)(a.poly.map(c => proj(c))) }));
  M.g.select('.taken').html(on.map(f => `<path d="${curve(f.line)}L${f.back.map(c => proj(c)).join('L')}Z" fill="var(--${f.side})"/>`).join('') + areas.map(a => `<path d="${a.d}" fill="var(--${a.side})"/>`).join(''));
  M.g.select('.fronts').html(['soft', 'front'].map(c => on.map(f => `<path class="${c} ${f.side}" vector-effect="non-scaling-stroke" d="${curve(f.line)}"/>`).join('') + (c === 'front' ? areas.map(a => `<path class="pocket" vector-effect="non-scaling-stroke" d="${a.d}"/>`).join('') : '')).join(''));
}
// A front on a date. Between dated lines it slides, stretch by stretch: letters in the data mark the same stretch on both.
function lineAt(f, d) {
  let i = f.at.length - 1; while (i >= 0 && f.at[i][0] > d) i--; if (i < 0) return null;
  const [a, b] = [f.at[i], f.at[i + 1]]; if (!b || a[0] === d) return a[1];
  const t = (day(d) - day(a[0])) / (day(b[0]) - day(a[0])), [p, q] = [a, b].map(x => x.even ||= evenly(x[1])); return p.map((c, j) => [c[0] + (q[j][0] - c[0]) * t, c[1] + (q[j][1] - c[1]) * t]);
}
function evenly(line) {
  const out = [], marks = line.map((c, i) => c[2] ? i : -1).filter(i => i >= 0);
  for (let m = 1; m < marks.length; m++) { const part = line.slice(marks[m - 1], marks[m] + 1).map(c => [c[0], c[1]]); for (let i = 0; i < 10; i++) out.push(glide(part, i / 10)); }
  return [...out, line[line.length - 1].slice(0, 2)];
}
let months_ = ['1940-06-01', '1941-07-15'];
const along = w => d3.scaleTime(months_.map(day), [18, w - 18]);
// Month names that fit, always keeping January.
function ticks(w) {
  const x = along(w), all = d3.timeMonth.range(d3.timeMonth.ceil(new Date(months_[0] + 'T00:00')), day(months_[1])), keep = [], room = m => m.getMonth() === 0 || +m === +all[0] ? 74 : 34;
  for (const m of [...all.filter((m, i) => i === 0 || m.getMonth() === 0), ...all]) if (x(m) < w - (m.getMonth() ? 26 : 34) && !keep.includes(m) && keep.every(k => Math.abs(x(k) - x(m)) > (room(k) + room(m)) / 2 + (x(m) < 40 || x(k) < 40 ? 16 : 0))) keep.push(m);
  return d3.sort(keep);
}
function when(s) {
  const el = $('when'), w = el.clientWidth, h = el.clientHeight, x = along(w), y = h - 14, narrow = w < 720;
  const months = ticks(w), X = Math.max(18, x(day(s.d)));
  el.innerHTML = `<line x1="18" x2="${w - 18}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="2"/>` +
    months.map(m => `<text x="${Math.max(18, m.getMonth() ? x(m) : Math.min(x(m), w - 58))}" y="${h < 50 ? 15 : 19}" style="${x(m) < 40 ? 'text-anchor:start;' : ''}${m.getMonth() === 0 ? 'fill:var(--ink);font-weight:600' : ''}">${m.toLocaleDateString('en-US', { month: 'short' })}${m.getMonth() === 0 || m === months[0] ? ' ' + m.getFullYear() : ''}</text>`).join('') +
    (tour ? tour.stops : ch.scenes).map(q => `<line x1="${Math.max(18, x(day(q.d)))}" x2="${Math.max(18, x(day(q.d)))}" y1="${y - 5}" y2="${y + 5}" stroke="var(--dim)" stroke-width="1.5" opacity="${tour && q.part !== s.part ? .25 : .7}"/>`).join('') +
    (day(s.d) < day(months_[0]) ? `<path d="M10 ${y}l10-7v14z" fill="var(--uS)"/>` : `<circle id="now" cx="${X}" cy="${y}" r="7" fill="var(--uS)" stroke="var(--bg)" stroke-width="2"/>`);
}
// A folded group sits on its most central German army, so it never lands in empty country or on an ally.
const middle = us => { const ps = us.map(u => proj(u.c)), [x, y] = [0, 1].map(i => d3.mean(ps, p => p[i])); return us[d3.minIndex(ps, p => Math.hypot(p[0] - x, p[1] - y))].c; };
const mine = () => forces.units.filter(u => map === 'europe' ? !u.m : u.m === 'world' || u.m === map); // which units this map shows
function live(d, k) {
  const on = mine().filter(u => !(u.end && u.end <= d)).map(u => ({ ...u, at: asOf(u.t, d), ...(u.was && d < u.was.until && u.was) })).filter(u => u.at).map(u => ({ ...u, c: [u.at[1], u.at[2]] }));
  if (d < FOLD) return on;
  const out = on.filter(u => !u.g);
  for (const [g, us] of d3.group(on.filter(u => u.g), u => u.g)) {
    const ps = us.map(u => proj(u.c)), size = Math.max(...[0, 1].map(i => d3.max(ps, p => p[i]) - d3.min(ps, p => p[i]))) * k;
    if (size < us.length * 27) out.push({ n: `${g}: ${us.map(u => u.l).join(', ')}`, l: g, k: 'grp', s: 'G', ls: g.replace('Army Group', 'AG'), g, c: middle(us.filter(u => u.s === 'G')) }); else out.push(...us);
  }
  return out;
}
const at = c => view.apply(proj(c) || [-9999, -9999]);
function frame(keys, near = 1) { // near below 1 lets a scene show a smaller area than usual
  const slim = W < 560, pts = keys.map(k => proj(ch.places[k].c));
  const [x0, x1] = d3.extent(pts, p => p[0]), [y0, y1] = d3.extent(pts, p => p[1]), [mw, mh] = MAPS[map].min.map(v => v * near), w = Math.max(x1 - x0, mw), h = Math.max(y1 - y0, mh);
  const k = Math.min((W - (slim ? 90 : 220)) / w, (H - (slim ? 135 : 160)) / h, near < 1 ? 11 : 7), cx = (x0 + x1) / 2; let cy = (y0 + y1) / 2;
  if (map === 'world') { const [, by, , bh] = MAPS.world.box, half = H / k / 2; cy = half * 2 > bh ? by : Math.min(by + bh / 2 - half, Math.max(by - bh / 2 + half, cy)); } // no empty band above or below the world
  return d3.zoomIdentity.translate(W / 2 - k * cx, H / 2 + (slim ? -2 : 8) - k * cy).scale(k);
}
function fit(jump) {
  if (tour) return aim(true);
  const s = ch.scenes[index()], t = frame([...s.at, ...s.go.flatMap(g => g.slice(0, 2))].filter(k => !(W < 560 && s.far?.includes(k))), s.near);
  if (calm.matches || jump === true) { fit.run = (fit.run || 0) + 1; $('mapbox').classList.remove('fly'); return svg.interrupt().call(zoom.transform, t); }
  $('mapbox').classList.add('fly'); const run = fit.run = (fit.run || 0) + 1, done = () => { if (run !== fit.run) return; $('mapbox').classList.remove('fly'); overlay(); };
  svg.transition().duration(550).call(zoom.transform, t).on('end interrupt cancel', done);
}
const ruler = document.createElement('canvas').getContext('2d'), FONT = { m: '600 20px "Barlow Condensed"', p: '600 16px "Barlow Condensed"', u: '600 15px "Barlow Condensed"', c: '500 13px Barlow', land: '500 13px Barlow', sea: 'italic 500 14px Barlow', river: 'italic 500 13px Barlow' };
const wide = (t, f) => { ruler.font = FONT[f]; return ruler.measureText(t).width + (f === 'land' ? t.length * 1.9 : f === 'sea' ? t.length : 0); };
const kindOf = k => map === 'europe' ? k : 'world' + k[0].toUpperCase() + k.slice(1);
// Map units per degree of longitude, to judge whether a name fits its country.
const degree = c => { const [a, b] = map === 'europe' ? [[20, 50], [21, 50]] : [[c[0] - .5, c[1]], [c[0] + .5, c[1]]], [p, q] = [proj(a), proj(b)]; return p && q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0; };
function overlay() {
  if (!ch || !W) return; if (tour) return paint();
  const s = ch.scenes[index()], slim = W < 560, boxes = [[0, 0, $('date').offsetWidth + 20, $('date').offsetHeight + 16], [W - $('tools').offsetWidth - 14, 0, W, 60], [W - (slim ? 150 : 312), H - (slim ? 54 : 66), W, H]], path_ = [], seen = [];
  const corner = inset(s); if (corner) boxes.push(corner);
  const cross = (b, o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1], hits = b => b[0] < 4 || b[1] < 4 || b[2] > W - 4 || b[3] > H - 4 || boxes.some(o => cross(b, o)), onPath = b => path_.some(([x, y]) => x > b[0] - 3 && x < b[2] + 3 && y > b[1] - 3 && y < b[3] + 3);
  const inView = ([x, y]) => x > 0 && y > 0 && x < W && y < H; let arrows = '', lines = '', dots = '', marks = '', text = '', back = '', hidden = 0;
  s.at.forEach((k, i) => { if (ch.places[k].area) return; const [x, y] = at(ch.places[k].c), r = i ? 5 : 7; boxes.push([x - r - 2, y - r - 2, x + r + 2, y + r + 2]); dots += i ? `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.4"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="var(--ink)" stroke="var(--bg)" stroke-width="2.5"/>`; });
  for (const [a, b, k, bend] of s.go) { let p = at(ch.places[a].c); const q = at(ch.places[b].c), L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1 || (k === 't' && L < 22)) continue;
    if (L < 30) p = [q[0] - (q[0] - p[0]) / L * 30, q[1] - (q[1] - p[1]) / L * 30]; // keep short moves visible: lengthen the tail, never the reach
    const r = arrow(p, q, k, bend); arrows += r.s; path_.n = (path_.n || 0) + 1; path_.push(...r.pts); }
  // Right-hand positions first, above before below, then left; avoid arrows if any position allows it.
  const label = (n, [x, y], f, gap, cls = '', tries = [1, 0]) => {
    const w = wide(n, f), h = +FONT[f].match(/(\d+)px/)[1], opts = [[x + gap, y - h * .8], [x + gap, y - h / 2], [x + gap, y - h * .15], [x - gap - w, y - h * .8], [x - gap - w, y - h / 2], [x - w / 2, y - gap - h], [x - w / 2, y + gap - 2], [x - gap - w, y - h * .15]];
    for (const strict of tries) for (const [lx, ly] of opts) { const b = [lx - 2, ly, lx + w + 2, ly + h]; if (hits(b) || (strict && onPath(b))) continue; boxes.push(b); text += `<text class="${cls}" x="${lx}" y="${ly + h * .82}">${esc(n)}</text>`; return true; }
  };
  const place = i => {
    const q = ch.places[s.at[i]], c = at(q.c), put = tries => label(q.n, c, i ? 'p' : 'm', q.area ? 0 : i ? 9 : 12, (i ? '' : 'm') + (q.area ? ' area' : ''), tries);
    if (!inView(c) || put(i ? [1] : [1, 0])) return;
    const w = wide(q.n, 'p'); // no clear spot beside the dot: set the name off on a short line, and cross an arrow only as a last resort
    for (const strict of [1, 0]) { if (!strict && put([0])) return;
      for (const r of [22, 34, 46]) for (let a = 0; a < 12; a++) {
        const x = c[0] + r * Math.cos(a * Math.PI / 6), y = c[1] + r * Math.sin(a * Math.PI / 6), left = x < c[0] - 1, b = [left ? x - w - 2 : x, y - 8, left ? x : x + w + 2, y + 8]; if (hits(b) || (strict && onPath(b))) continue;
        boxes.push(b); lines += `<path d="M${c}L${x} ${y}" stroke="var(--ink)" stroke-width="1"/>`; text += `<text x="${left ? x - 2 : x + 2}" y="${y + 5}" text-anchor="${left ? 'end' : 'start'}">${esc(q.n)}</text>`; return;
      } }
  };
  const main = map === 'europe' && lineAt(forces.fronts[0], s.d), held = main && [...main, ...forces.fronts[0].back].map(at), over_ = (u, x, y) => held && 'GAS'.includes(u.s) && d3.polygonContains(held, at(u.c)) !== d3.polygonContains(held, [x, y]);
  // When nothing military moves in the scene, armies step back so the places lead.
  const quiet = !s.go.some(g => g[2] !== 't'), near = u => d3.min(s.at, k => { const [x, y] = at(ch.places[k].c), p = at(u.c); return Math.hypot(x - p[0], y - p[1]); });
  const isLead = u => !!s.lead?.some(l => l === u.l || l === u.g), army = u => {
    const p = at(u.c), h = u.k === 'grp' ? 21 : 18, w = u.k === 'grp' ? 32 : 26; let c = null;
    // Once the armies face each other, a marker may only shift and read away from the enemy, never across the line.
    const own = s.d >= FOLD && u.c[1] > 44 ? ({ G: -1, A: -1, S: 1 }[u.s] || 0) : 0, flips = own ? [own] : [1, -1];
    search: for (const l of u.ls ? [u.l, u.ls] : [u.l]) for (const strict of [1, 0]) for (const flip of flips) for (const r of [0, 20, 34, ...(isLead(u) ? [46, 60] : own && u.k === 'grp' ? [46] : [])]) for (let a = 0; a < (r ? 8 : 1); a++) {
      const dx = r * Math.cos(a * Math.PI / 4); if (own && dx * own < -1) continue;
      const tw = wide(l, 'u') + 3, x = p[0] + dx, y = p[1] + r * Math.sin(a * Math.PI / 4), b = [x - w / 2 - (flip < 0 ? tw : 0), y - h / 2, x + w / 2 + (flip > 0 ? tw : 0), y + h / 2];
      if (!hits(b) && !over_(u, x, y) && !(strict && onPath(b))) { c = [x, y, l, flip]; boxes.push(b); break search; }
    }
    if (!c) { hidden++; return; }
    seen.push(u); const [x, y, l, flip] = c;
    if (Math.hypot(x - p[0], y - p[1]) > 9) lines += `<g opacity="${quiet ? .5 : 1}"><circle cx="${p[0]}" cy="${p[1]}" r="7" fill="var(--u${u.s})" opacity=".28"/><path d="M${p}L${x} ${y}" stroke="var(--u${u.s})" stroke-width="1.4"/></g>`;
    marks += `<g class="unit${quiet ? ' quiet' : ''}" data-n="${esc(u.n)}">${sign(u.k, u.s, x, y)}<text class="u" x="${x + flip * (w / 2 + 2)}" y="${y + 5}" text-anchor="${flip > 0 ? 'start' : 'end'}" style="fill:var(--u${u.s})">${esc(l)}</text></g>`;
  };
  let units = !$('forces').checked ? [] : d3.sort(live(s.d, view.k).filter(u => inView(at(u.c)) && !(s.hide?.[0] === u.s && (slim || !s.hide[1]))), u => u.k === 'grp' ? 0 : 1, near);
  if (quiet && slim) { const close = d3.sort(units, near).slice(0, 6); hidden += units.length - close.length; units = units.filter(u => close.includes(u)); }
  // Order of claim on space: main place, the armies the passage is about, other places, other armies.
  place(0); units.filter(isLead).forEach(army); s.at.forEach((k, i) => i && place(i)); units.filter(u => !isLead(u)).forEach(army);
  $('approx').textContent = !$('forces').checked || !(seen.length + hidden) ? '' : (slim ? 'Approximate' : 'Army positions approximate') + (hidden && !slim ? `; ${hidden} more if you zoom in` : '');
  for (const k of MAPS[map].cities) if (!s.at.includes(k)) { const p = at(ch.places[k].c); if (inView(p) && !hits([p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3]) && label(ch.places[k].n, p, 'c', 6, 'c', [1])) { boxes.push([p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3]); dots = `<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="var(--mid)"/>` + dots; } }
  for (const kind of ['land', 'sea', 'river']) for (const n of names[kindOf(kind)]) if (!(n.from > s.d) && !(n.to <= s.d)) {
    const p = at(n.c), w = wide(n.n, kind); if (n.w ? w > n.w * degree(n.c) * view.k * 1.05 : view.k < 2.2) continue;
    for (const dy of n.w > 6 ? [0, 22, -22] : [0]) { const b = [p[0] - w / 2 - 3, p[1] + dy - 8, p[0] + w / 2 + 3, p[1] + dy + 7]; if (hits(b) || onPath(b)) continue; boxes.push(b); back += `<text class="${kind}" x="${p[0]}" y="${p[1] + dy + 4}">${esc(n.n)}</text>`; break; }
  }
  $('over').dataset.arrows = path_.n || 0;
  over.html(back + arrows + lines + dots + marks + text);
  $('units').innerHTML = !$('forces').checked ? '' : (seen.map(u => `<div><svg viewBox="0 0 34 20">${sign(u.k, u.s)}</svg><span>${esc(u.n)}</span></div>`).join('') || '<p>No armies in view.</p>') + (hidden ? `<p>${hidden} more in this area. Zoom in to see them.</p>` : '');
  ruled();
}
function ruled() {
  const mid = map !== 'europe', [a, b] = (mid ? [[W / 2 - 50, H / 2], [W / 2 + 50, H / 2]] : [[W - 160, H - 20], [W - 60, H - 20]]).map(p => proj.invert(view.invert(p))), km = d3.geoDistance(a, b) * 6371, step = [25, 50, 100, 200, 250, 500, 1000, 2000, 4000].filter(v => v <= km).pop() || 25;
  $('scale').firstChild.style.width = step / km * 100 + 'px'; $('scale').lastChild.textContent = `${step} km / ${Math.round(step * .621)} mi${mid && !(W < 560) ? ' at the center' : ''}`; // wide maps change scale across the sheet
}
function inset(s) {
  const el = $('inset'), show = view.k > (map === 'europe' ? W < 560 ? 1.1 : 1.7 : W < 560 ? .8 : 1.4); el.style.display = show ? '' : 'none'; if (!show) return false;
  const w = el.clientWidth, h = el.clientHeight, M = MAPS[map], [bx, by, bw, bh] = M.box, k = Math.min(w / bw, h / bh), t = [w / 2 - bx * k, h / 2 - by * k];
  M.inset ||= path(topojson.merge(M.topo, M.topo.objects.countries.geometries));
  const pts = s.at.map(q => at(ch.places[q].c)), near = (x0, y0, x1, y1) => pts.some(([x, y]) => x > x0 - 12 && y > y0 - 12 && x < x1 + 12 && y < y1 + 12), under = near(0, H - h - 12, w + 12, H);
  el.classList.toggle('alt', under); if (under && near(W - w - 12, H - h - 72, W, H)) { el.style.display = 'none'; return false; } // places in both corners: do without
  const [x0, y0] = view.invert([0, 0]), [x1, y1] = view.invert([W, H]);
  if (el.dataset.map !== map) { el.dataset.map = map; el.innerHTML = `<g><path d="${M.inset}"/></g><rect/>`; }
  el.firstChild.setAttribute('transform', `translate(${t}) scale(${k})`); for (const [n, v] of Object.entries({ x: t[0] + x0 * k, y: t[1] + y0 * k, width: (x1 - x0) * k, height: (y1 - y0) * k })) el.lastChild.setAttribute(n, v);
  return under ? [W - w - 24, H - h - 80, W, H - 30] : [0, H - h - 20, w + 20, H];
}
function size() { const r = $('mapbox').getBoundingClientRect(); if (!r.width || (r.width === W && r.height === H)) return; W = r.width; H = r.height; if (ch) { when(tour ? tour.stops[tour.i] : ch.scenes[index()]); fit(true); } }

// Play: a tour is a list of dated stops. Everything drawn follows from the stop and the seconds spent on it.
const DAY = 864e5, iso = t => d3.timeFormat('%Y-%m-%d')(new Date(t)), hop = () => calm.matches ? 0 : 1.8;
// A tour's stops come in parts, one area each. A new part cuts to its area behind a title card, because its clock may start earlier.
const opens = i => tour.stops[i].part && tour.stops[i].part !== tour.stops[i - 1]?.part, within = q => tour.stops.filter(s => s.part === q);
const spanOf = q => { const s = within(q), m = d => day(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), a = m(s[0].d0 || s[0].d), b = m(s.at(-1).d); return a === b ? a : `${a.slice(-4) === b.slice(-4) ? a.slice(0, -5) : a} to ${b}`; };
const lasts = s => hop() + Math.max(s.secs || 0, s.s.split(' ').length * .28 + 1.5);
function start(id, on = true) {
  if (!MAPS.world.topo && tours.find(q => q.id === id).stops.some(s => s.map)) return fetchWorld().then(ok => ok && start(id, on));
  svg.interrupt(); $('mapbox').classList.remove('fly'); $('tip').hidden = true;
  tour = { ...tours.find(q => q.id === id), i: 0, e: 0, on, x2: tour?.x2 || $('speed').textContent === '2×' }; document.querySelector('main').classList.add('touring');
  $('back').textContent = `Back to page ${toUser(pos)}`; seek(0);
}
function leave() { tour = null; $('card').hidden = true; $('parts').innerHTML = ''; months_ = ch.range; document.querySelector('main').classList.remove('touring'); buttons(); shown = -1; }
function buttons() { const on = tour?.on; $('play').lastChild.textContent = on ? 'Pause' : tour && tour.i === tour.stops.length - 1 && tour.e >= lasts(tour.stops[tour.i]) ? 'Replay' : 'Play'; $('play').querySelector('path').setAttribute('d', on ? 'M3 2h5v16H3zM12 2h5v16h-5z' : 'M5 2.5v15l12-7.5z'); }
function seek(i) {
  const s = tour.stops[i]; if (!s) return;
  tour.i = i; tour.e = tour.on ? 0 : lasts(s); tour.free = false;
  const cut = (s.map || 'europe') !== map; if (cut) turn(s.map || 'europe');
  const fresh = opens(i), own = within(s.part);
  $('parts').innerHTML = s.part ? tour.stops.map((q, j) => opens(j) ? `<li><button data-i="${j}"${q.part === s.part ? ' aria-current="true"' : ''}>${esc(q.part)}<span>${spanOf(q.part)}</span></button></li>` : '').join('') : '';
  $('card').innerHTML = fresh ? `<b>${esc(s.part)}</b><span>${spanOf(s.part)}</span>` : '';
  $('scene').innerHTML = `<h1 tabindex="-1">${esc(s.t)}</h1><p class="d">Page ${toUser(s.p)}, ${s.d0 && s.d0 !== s.d ? `${nice(s.d0)} to ${nice(s.d)}` : nice(s.d)}</p><p>${esc(s.s)}</p>${s.note ? `<p class="n">Note: ${esc(s.note)}</p>` : ''}`; $('scene').dataset.text = ''; $('panel').scrollTop = 0;
  $('stop').textContent = s.part ? `${s.part}, ${own.indexOf(s) + 1} of ${own.length}` : `${i + 1} of ${tour.stops.length}`; $('read').textContent = `Go to page ${toUser(s.p)}`;
  $('map').setAttribute('aria-label', `Map, ${nice(s.d)}: ${tour.n}. ${s.t}. Places: ${s.at.map(k => ch.places[k].n).join(', ')}.`);
  $('prev').setAttribute('aria-disabled', i === 0); $('next').setAttribute('aria-disabled', i === tour.stops.length - 1);
  territory(s.d); when(s); if (cut && !fresh) tour.e = hop(); aim(!tour.on || calm.matches || cut || fresh); buttons(); run();
}
// Points the camera at the stop: at once, or as a flight that lasts the hop. Panning or zooming by hand stops it until Fit or the next stop.
function aim(now) {
  const s = tour.stops[tour.i], last = tour.stops[tour.i - 1], from = tour.side && last && last.map === s.map ? last.at : [], t = frame([...from, ...s.at, ...(s.to || []), ...(s.go || []).flatMap(g => g.slice(0, 2))], s.near), look = v => [...v.invert([W / 2, H / 2]), W / v.k];
  tour.free = false; tour.cam = d3.interpolateZoom(look(view), look(t));
  // Armies fold into their group when the target view is too tight to tell them apart; settled per stop so markers do not flip mid-move.
  tour.fold = new Map(); const end = +day(s.d);
  for (const [g, us] of d3.group(mine().filter(u => u.g && end >= +day(FOLD) && where(u, end)), u => u.g)) {
    const ps = us.map(u => where(u, end)), size = Math.max(...[0, 1].map(i => d3.max(ps, p => p[i]) - d3.min(ps, p => p[i]))) * t.k, own = us.filter(u => u.s === 'G').map(u => ({ u, c: proj.invert(where(u, end)) }));
    if (size < us.length * 27) { const c = middle(own); tour.fold.set(g, own.find(q => q.c === c).u); }
  }
  if (now) { look_(1); paint(); }
}
function look_(f) { const [x, y, w] = tour.cam(f), k = W / w; svg.call(zoom.transform, d3.zoomIdentity.translate(W / 2 - k * x, H / 2 - k * y).scale(k)); }
let ticking = 0;
function run() {
  cancelAnimationFrame(ticking); if (!tour?.on) return; let then = performance.now();
  const tick = now => {
    if (!tour?.on) return; const s = tour.stops[tour.i], h = hop();
    tour.e += Math.min(100, now - then) / 1000 * (tour.x2 ? 2 : 1); then = now;
    if (!tour.free && h && tour.e < h + .2 && !opens(tour.i)) look_(d3.easeCubicInOut(Math.min(1, tour.e / h)));
    if (tour.e >= lasts(s)) { if (tour.stops[tour.i + 1]) return seek(tour.i + 1); tour.on = false; buttons(); }
    paint(); ticking = requestAnimationFrame(tick);
  }; ticking = requestAnimationFrame(tick);
}
// A unit's map point at a moment: still at its last dated point, then gliding to the next over the days that move took.
function where(u, t) {
  if (t < u.ms[0] || t >= u.stop) return null; let i = u.ms.length - 1; while (u.ms[i] > t) i--;
  const a = u.t[i], b = u.t[i + 1], p = proj([a[1], a[2]]); if (!b) return p;
  const from = Math.max(u.ms[i], u.ms[i + 1] - (b[3]?.days ?? 5) * DAY), f = (t - from) / (u.ms[i + 1] - from); return f <= 0 ? p : glide([p, ...(b[3]?.via || []).map(c => proj(c)), proj([b[1], b[2]])], f);
}
function glide(ps, f) { const L = ps.slice(1).map((q, i) => Math.hypot(q[0] - ps[i][0], q[1] - ps[i][1])); let left = d3.sum(L) * f; for (let i = 0; i < L.length; i++) { if (left <= L[i] && L[i]) return ps[i].map((v, j) => v + (ps[i + 1][j] - v) * left / L[i]); left -= L[i]; } return ps[ps.length - 1]; }
function moment() { // the clock: runs from the last stop to this one during the hop, then through the stop's own days
  const s = tour.stops[tour.i], h = hop(), a = +day(s.d0 || s.d), b = +day(s.d), prev = tour.stops[tour.i - 1];
  if (tour.e < h && opens(tour.i)) return a;
  if (tour.e < h && prev) return +day(prev.d) + (a - day(prev.d)) * d3.easeCubicInOut(tour.e / h);
  return s.secs && !calm.matches ? a + (b - a) * Math.min(1, (tour.e - h) / s.secs) : b;
}
function paint() {
  if (!tour || !W) return;
  const s = tour.stops[tour.i], slim = W < 560, t = moment(), d = iso(t), there = tour.e >= hop(), boxes = [[0, 0, $('date').offsetWidth + 20, $('date').offsetHeight + 16], [W - $('tools').offsetWidth - 14, 0, W, 60], [W - 150, H - 54, W, H]];
  if ($('date').textContent !== nice(d)) { $('date').textContent = nice(d); territory(d); }
  $('card').hidden = there || !opens(tour.i);
  $('now')?.setAttribute('cx', Math.max(18, along($('when').clientWidth)(t)));
  const corner = inset(s); if (corner) boxes.push(corner);
  const hits = (b, m = 0) => b[0] < 4 || b[1] < 4 || b[2] > W - 4 || b[3] > H - 4 || boxes.some(o => b[0] - m < o[2] && b[2] + m > o[0] && b[1] - m < o[3] && b[3] + m > o[1]), seenAt = ([x, y]) => x > -20 && y > -20 && x < W + 20 && y < H + 20;
  let back = '', trails = '', arrows = '', dots = '', marks = '', text = ''; const sides = tour.sides ||= {};
  // Labels keep the side they had, so they do not jump about while things move.
  const label = (id, n, [x, y], f, gap, cls, order, style = '') => {
    const w = wide(n, f), h = +FONT[f].match(/(\d+)px/)[1], spot = { R: [x + gap, y - h / 2], L: [x - gap - w, y - h / 2], T: [x - w / 2, y - gap - h], B: [x - w / 2, y + gap - 2], Rt: [x + gap - 3, y - h - 3], Rb: [x + gap - 3, y + 3], Lt: [x - gap - w + 3, y - h - 3], Lb: [x - gap - w + 3, y + 3] };
    for (const o of new Set([sides[id], ...order].filter(o => o))) { const [lx, ly] = spot[o], b = [lx - 1, ly, lx + w + 2, ly + h]; if (hits(b, sides[id] === o ? 0 : 1)) continue; sides[id] = o; boxes.push(b); text += `<text class="${cls}" x="${lx}" y="${ly + h * .82}" ${style}>${esc(n)}</text>`; return true; }
    sides[id] = null;
  };
  const spot = k => at(ch.places[k].c), dot = (k, big) => { const [x, y] = spot(k), r = big ? 7 : 4.5; boxes.push([x - r, y - r, x + r, y + r]); dots += big ? `<circle cx="${x}" cy="${y}" r="7" fill="var(--ink)" stroke="var(--bg)" stroke-width="2.5"/>` : `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.4"/>`; };
  const draw_ = (a, b, k) => { const p = spot(a), q = spot(b); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 24) arrows += arrow(p, q, k).s; };
  if (tour.side) {
    // A person: where they have been, the hop they are on, and who their orders and letters go to.
    const color = `var(--u${tour.side})`, run_ = d3.maxIndex(tour.stops.slice(0, tour.i + 1), (q, i) => i && q.map !== tour.stops[i - 1].map ? i : 0), been = tour.stops.slice(Math.max(0, run_), tour.i + 1).map(q => q.at[0]), curve = (a, b) => { const p = spot(a), q = spot(b); return [p, [(p[0] + q[0]) / 2 - (q[1] - p[1]) * .14, (p[1] + q[1]) / 2 + (q[0] - p[0]) * .14], q]; };
    const old = new Set(); for (let i = 1; i < been.length - 1; i++) if (been[i] !== been[i - 1]) { const id = [been[i - 1], been[i]].join(); if (!old.has(id)) { old.add(id); const [p, c, q] = curve(been[i - 1], been[i]); trails += `<path d="M${p}Q${c} ${q}" fill="none" stroke="${color}" stroke-width="2" opacity=".28"/>`; } }
    const here = been.at(-1), prev = been.at(-2); let P = spot(here);
    if (prev && prev !== here) {
      const [p, c, q] = curve(prev, here), f = there ? 1 : d3.easeCubicInOut(tour.e / hop()), m = [0, 1].map(i => p[i] + (c[i] - p[i]) * f); P = [0, 1].map(i => m[i] + (c[i] + (q[i] - c[i]) * f - m[i]) * f);
      trails += `<path d="M${p}Q${m} ${P}" fill="none" stroke="var(--bg)" stroke-width="7" opacity=".7"/><path d="M${p}Q${m} ${P}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    boxes.push([P[0] - 15, P[1] - 15, P[0] + 15, P[1] + 15]);
    if (there) for (const k of s.to || []) draw_(here, k, 't');
    marks = `<circle cx="${P[0]}" cy="${P[1]}" r="14" fill="${color}" stroke="var(--bg)" stroke-width="2.5"/><text class="who" x="${P[0]}" y="${P[1] + 5}">${esc(tour.n[0])}</text>`;
    label('at:' + here, ch.places[here].n, spot(here), 'm', 19, 'm', ['R', 'L', 'T', 'B']);
    for (const k of new Set([...(s.to || []), prev, ...been].filter(k => k && k !== here))) if (seenAt(spot(k))) { dot(k); label(k, ch.places[k].n, spot(k), 'p', 9, '', ['R', 'L', 'T', 'B']); }
  } else {
    s.at.forEach(k => dot(k));
    if (there) for (const [a, b, k] of s.go || []) draw_(a, b, k);
    const since = +day(s.d0 || s.d), list = [];
    for (const u of mine()) { let c = where(u, t); if (!c) continue; const rep = u.g && t >= +day(FOLD) && tour.fold.get(u.g); if (rep && rep !== u) continue;
      c = view.apply(c); const v = rep ? { l: u.g, ls: u.g.replace('Army Group', 'AG'), k: 'grp', s: 'G', n: u.g } : u.was && d < u.was.until ? { ...u, ...u.was } : u, lead = s.cast.includes(v.l) || s.cast.includes(u.g); if (seenAt(c)) list.push({ u, v, c, lead }); }
    // Markers that would sit on top of each other are nudged apart, and off the cities the stop is about; trails still end at the true point.
    for (const q of list) { q.p = [...q.c]; q.w = q.v.k === 'grp' ? 17 : 14; }
    const first = s.at.filter(k => `${s.t} ${s.part}`.includes(ch.places[k].n));
    for (let i = 0; i < 8; i++) {
      for (const k of first) { const [x, y] = spot(k); for (const q of list) { const dx = q.p[0] - x, dy = q.p[1] - y, ox = q.w + 7 - Math.abs(dx), oy = 16 - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox < oy) q.p[0] += dx < 0 ? -ox : ox; else q.p[1] += dy < 0 ? -oy : oy; } } }
      for (const [a, b] of list.flatMap((a, i) => list.slice(i + 1).map(b => [a, b]))) { const dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1], ox = a.w + b.w - Math.abs(dx), oy = 19 - Math.abs(dy); if (ox <= 0 || oy <= 0) continue; const j = ox < oy ? 0 : 1, m = (j ? oy : ox) / 2 * (((j ? dy : dx) || 1) < 0 ? -1 : 1); a.p[j] -= m; b.p[j] += m; }
    }
    for (const { u, v, c, lead } of list) { if (!lead || t <= since || tour.e < hop()) continue; const n = 24, ps = []; for (let i = 0; i <= n; i++) { const p = where(u, since + (t - since) * i / n); if (p) ps.push(view.apply(p)); }
      const line = 'M' + ps.map(p => p.map(z => z.toFixed(1))).join('L'); if (Math.hypot(ps[0][0] - c[0], ps[0][1] - c[1]) > 8 || ps.length > 3) trails += `<path d="${line}" fill="none" stroke="var(--bg)" stroke-width="9" opacity=".45" stroke-linejoin="round" stroke-linecap="round"/><path d="${line}" fill="none" stroke="var(--u${v.s})" stroke-width="5" opacity=".5" stroke-linejoin="round" stroke-linecap="round"/>`; }
    for (const { p, w } of list) boxes.push([p[0] - w + 1, p[1] - 9, p[0] + w - 1, p[1] + 9]);
    const place = (k, gap = 9) => label(k, ch.places[k].n, spot(k), 'p', gap, '', ['R', 'L', 'T', 'B', 'Rt', 'Rb', 'Lt', 'Lb']), names_ = () => s.at.filter(k => !first.includes(k)).forEach(k => place(k)); let named = false; for (const k of first) place(k) || place(k, 24) || place(k, 38); // a place in the title, or in the part's name, is always named
    for (const { u, v, p: c, lead } of d3.sort(list, q => q.lead ? Math.max(0, s.cast.indexOf(q.v.l)) : 99)) { if (!lead && !named) { named = true; names_(); }
      const order = t >= +day(FOLD) && u.t[0][2] > 44 ? (v.s === 'S' ? ['R', 'Rt', 'Rb', 'B', 'T'] : ['L', 'Lt', 'Lb', 'B', 'T']) : ['R', 'L', 'T', 'B', 'Rt', 'Rb', 'Lt', 'Lb'], gap = v.k === 'grp' ? 18 : 15;
      const mark = `<g class="unit" data-n="${esc(v.n)}" opacity="${lead ? 1 : .45}">${sign(v.k, v.s, ...c)}</g>`; marks = lead ? marks + mark : mark + marks;
      if (lead || !slim) for (const l of v.ls ? [v.l, v.ls] : [v.l]) if (label(u.n, l, c, lead ? 'u' : 'c', gap, lead ? 'u' : 'c', order, lead ? `style="fill:var(--u${v.s})"` : '')) break;
    }
    if (!named) names_();
  }
  for (const k of MAPS[map].cities) { const p = spot(k); if (s.at.includes(k) || !seenAt(p) || hits([p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3])) continue; if (label('c:' + k, ch.places[k].n, p, 'c', 6, 'c', ['R', 'L'])) dots = `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="var(--mid)"/>` + dots; }
  for (const kind of ['land', 'sea']) for (const n of names[kindOf(kind)]) if (!(n.from > d) && !(n.to <= d)) { const p = at(n.c), w = wide(n.n, kind); if (n.w ? w > n.w * degree(n.c) * view.k * 1.05 : view.k < 2.2) continue; const b = [p[0] - w / 2 - 3, p[1] - 8, p[0] + w / 2 + 3, p[1] + 7]; if (hits(b)) continue; boxes.push(b); back += `<text class="${kind}" x="${p[0]}" y="${p[1] + 4}">${esc(n.n)}</text>`; }
  $('approx').textContent = tour.side ? '' : slim ? 'Approximate' : 'Army positions approximate';
  over.html(back + trails + arrows + dots + marks + text); ruled();
}
$('play').onclick = () => {
  if (!tour) return start($('who').value);
  const last = tour.i === tour.stops.length - 1 && tour.e >= lasts(tour.stops[tour.i]);
  tour.on = !tour.on; if (tour.on && last) return seek(0); if (tour.on && tour.e >= lasts(tour.stops[tour.i])) return seek(tour.i && tour.i + 1); buttons(); run();
};
$('who').onchange = () => { if (tour) start($('who').value, tour.on); };
$('speed').onclick = () => { const x2 = $('speed').textContent === '1×'; $('speed').textContent = x2 ? '2×' : '1×'; if (tour) tour.x2 = x2; };
$('read').onclick = () => { const p = tour.stops[tour.i].p; go(p); $('scene').firstChild.focus(); }; $('back').onclick = () => go(pos);

$('where').addEventListener('submit', e => {
  e.preventDefault(); const t = $('time').value.trim(), typed = +$('page').value;
  if (t) { const s = secs(t); if (s === null) return $('msg').textContent = 'Write the time as 1:05:30 or 42:10.'; if (s > length()) return $('msg').textContent = 'That is past the end of the chapter. Set its length below.'; go(fromTime(s)); $('msg').textContent = `About page ${toUser(pos)}.`; $('time').value = ''; return; }
  $('time').value = ''; if (!(typed >= set.p0 && typed <= set.p1)) { // a page of another chapter opens that chapter
    const b = typed && books.find(b => { const r = range(b); return typed >= r.p0 && typed <= r.p1; }); if (!b) return $('msg').textContent = `This site covers pages ${range(books[0]).p0} to ${range(books.at(-1)).p1}, chapters ${CHAPTERS[0]} to ${CHAPTERS.at(-1)}.`; open(b);
  }
  const p = fromUser(typed), first = ch.scenes.find(x => Math.floor(x.p) === Math.floor(p + 1e-6)); go(first && span() === 1 ? first.p : p);
});
$('page').addEventListener('input', () => { $('time').value = ''; });
$('slide').addEventListener('input', e => go(+e.target.value, 'jump'));
$('slide').addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (n) { e.preventDefault(); step(n); } });
$('mapbox').addEventListener('keydown', e => {
  if (e.target !== $('map')) return; if (tour && /^(Arrow|[-+=])/.test(e.key)) tour.free = true; const d = { ArrowRight: [-1, 0], ArrowLeft: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], z = { '+': 1.5, '=': 1.5, '-': 1 / 1.5 }[e.key];
  if (d) svg.call(zoom.translateBy, d[0] * 70 / view.k, d[1] * 70 / view.k); else if (z) svg.call(zoom.scaleBy, z); else return; e.preventDefault();
});
$('when').addEventListener('click', e => {
  const w = $('when').clientWidth, x = along(w), m = e.clientX - $('when').getBoundingClientRect().left;
  if (tour) { // inside the current part's dates, stay in that part
    const q = tour.stops[tour.i].part, own = within(q), stay = m >= x(day(own[0].d0 || own[0].d)) - 8 && m <= x(day(own.at(-1).d)) + 8;
    return seek(d3.minIndex(tour.stops, s => stay && s.part !== q ? undefined : Math.abs(x(day(s.d)) - m)));
  }
  go(ch.scenes[d3.minIndex(ch.scenes, s => Math.abs(Math.max(18, x(day(s.d))) - m))].p);
});
$('tokey').onclick = () => $('keyhead').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
addEventListener('hashchange', () => { const p = ch && linked(); if (p) go(p); });
$('chapter').onchange = () => { const b = books.find(b => b.chapter === +$('chapter').value); go(b.scenes[0].p); };
$('prev').onclick = () => tour ? seek(tour.i - 1) : step(-1); $('next').onclick = () => tour ? seek(tour.i + 1) : step(1);
$('parts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const i = b.dataset.i; seek(+i); $('parts').querySelector(`[data-i="${i}"]`).focus(); } });
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { go(+b.dataset.p); $('scene').firstChild.focus(); } });
$('forces').onchange = () => { $('tip').hidden = true; overlay(); }; $('fit').onclick = () => fit();
const nudge = f => { if (tour) tour.free = true; svg.call(zoom.scaleBy, f); }; $('zin').onclick = () => nudge(1.5); $('zout').onclick = () => nudge(1 / 1.5);
for (const id of ['p0', 'p1', 'len']) $(id).addEventListener('change', () => {
  const a = +$('p0').value, b = +$('p1').value, l = $('len').value.trim();
  if (!(a >= 1 && b > a) || (l && !secs(l))) return $('msg2').textContent = 'Check these: the last page must come after the first, and length looks like 2:35:00.';
  set = sets[ch.chapter] = { p0: a, p1: b, len: l }; shown = -1; go(pos);
});
$('map').addEventListener('click', e => {
  const u = e.target.closest('.unit'), tip = $('tip'); tip.hidden = !u; if (!u) return;
  const r = $('mapbox').getBoundingClientRect(); tip.textContent = u.dataset.n; tip.style.left = Math.max(4, Math.min(e.clientX - r.left, W - 235)) + 'px'; tip.style.top = Math.min(e.clientY - r.top + 14, H - 80) + 'px';
});
const fonts = Promise.all(['600 16px "Barlow Condensed"', '500 13px Barlow', 'italic 500 13px Barlow'].map(f => document.fonts.load(f))).catch(() => {});
// Draws the land of one map, once; turn() then shows it.
function drawLand(id) {
  const M = MAPS[id], g = M.g = land.append('g').attr('class', id), to = d3.geoPath(M.proj), geo = M.topo.objects.countries, wet = id === 'europe' ? water : { lakes: water.wide }, all = topojson.feature(M.topo, geo).features;
  const fixed = (c, d) => g.append('path').attr('class', c).attr('vector-effect', 'non-scaling-stroke').attr('d', d || null);
  g.selectAll('path.t').data(all).join('path').attr('class', 't').attr('d', to);
  g.append('clipPath').attr('id', 'ussr-' + id).append('path').attr('d', all.filter(f => side(f.id, '1941-06-22') === 'S').map(f => to(f) || '').join(''));
  const soviet = c => g.append('g').attr('clip-path', `url(#ussr-${id})`).append('g').attr('class', c); soviet('taken');
  for (const [k, l] of d3.group(wet.rivers || [], r => r.k)) fixed('r', to({ type: 'MultiLineString', coordinates: l.map(r => r.c) })).attr('stroke-width', k < 5 ? 1.7 : k < 7 ? 1.2 : .8);
  fixed('l', wet.lakes.map(l => to({ type: 'LineString', coordinates: l })).filter(d => d).map(d => d + 'Z').join(''));
  fixed('coast', to(topojson.mesh(M.topo, geo, (a, b) => a === b))); fixed('i'); fixed('b'); soviet('fronts');
}
function turn(id) { map = id; proj = MAPS[id].proj; path = d3.geoPath(proj); for (const [k, M] of Object.entries(MAPS)) M.g?.attr('display', k === id ? null : 'none'); if (tour) tour.sides = {}; }
const json = u => fetch(`data/${u}.json`).then(r => { if (!r.ok) throw Error(u); return r.json(); });
let far_; // the wide maps load when a passage first needs them
const fetchWorld = () => { $('msg').textContent = 'Loading the wide map\u2026'; return far_ ||= json('world').then(w => { const land = w.objects.countries; land.geometries = land.geometries.filter(g => g.id !== 'Antarctica'); for (const id of ['atlantic', 'world']) { MAPS[id].topo = w; drawLand(id); } turn(map); $('msg').textContent = ''; return true; }).catch(e => { far_ = null; $('msg').textContent = 'The wide map did not load. Try again.'; console.error(e); }); };
Promise.all([Promise.all(CHAPTERS.map(n => json('ch' + n))), ...['basemap', 'status', 'forces', 'labels', 'water'].map(json), fonts]).then(r => {
  [books, topo, status, forces, names, water] = r; for (const u of forces.units) { u.ms = u.t.map(q => +day(q[0])); u.stop = u.end ? +day(u.end) : Infinity; }
  MAPS.europe.topo = topo; $('chapter').innerHTML = books.map(b => `<option value="${b.chapter}">${b.chapter}. ${esc(b.title)}</option>`).join('');
  const old = stored('hm'), first = stored('hm-ch23'), good = q => q?.p1 > q?.p0; if (good(first.set)) sets[23] = first.set;
  for (const [k, q] of Object.entries(old.sets || {})) if (good(q)) sets[k] = { p0: q.p0, p1: q.p1, len: q.len || '' };
  drawLand('europe');
  const pic = s => `<svg viewBox="0 0 34 20">${s}</svg>`, item = (s, t) => `<div>${pic(s)}<span>${t}</span></div>`;
  $('key').innerHTML = item('<circle cx="17" cy="10" r="7" fill="var(--ink)"/>', 'Main place') + item('<circle cx="17" cy="10" r="4.5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.4"/>', 'Also mentioned') + item(arrow([-10, 11], [44, 11], 'G').s, 'Military move') + item(arrow([-10, 11], [44, 11], 'g').s, 'Planned move') + item(arrow([-10, 11], [44, 11], 't').s, 'Travel or message') + item('<path d="M0 10h34" stroke="var(--uG)" stroke-width="12" opacity=".18"/><path d="M0 10h34" stroke="var(--uG)" stroke-width="2.6"/>', 'Front, approximate') + item(sign('inf', 'G'), 'Army') + item(sign('arm', 'G'), 'Armor') + item(sign('grp', 'G'), 'Army group, Soviet front or district') + item(sign('sea', 'B'), 'Fleet') + item(sign('air', 'G'), 'Air force') + Object.entries(SIDES).map(([k, n]) => item(`<rect x="5" y="2" width="24" height="16" fill="var(--${k})" stroke="var(--dim)"/>`, n)).join('');
  svg.call(zoom); pos = linked() || [old.pos, first.pos].find(Number.isFinite) || books[0].first; const box = $('mapbox').getBoundingClientRect(); W = box.width; H = box.height; go(pos, 'jump');
}).catch(e => { $('msg').textContent = 'The map data did not load. Reload to try again.'; console.error(e); });
const ro = new ResizeObserver(size); ro.observe($('mapbox'));
}
