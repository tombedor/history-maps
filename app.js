{
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const SIDES = { G: 'Germany and occupied', A: 'Italy, Axis-aligned', B: 'Britain and allies', S: 'Soviet Union', V: 'Vichy French', N: 'Neutral' };
const CITIES = ['berlin', 'moscow', 'london', 'rome', 'paris', 'kiev', 'leningrad', 'bucharest', 'warsaw', 'athens', 'belgrade'];
const asOf = (track, d) => track.reduce((hit, t) => t[0] <= d ? t : hit, null);
const BOX = { G: ['#14191a', '#fff'], S: ['#7d1f10', '#fff'], A: ['#e3e6e8', '#14191a'], B: ['#fff', '#a3212b'] };
const nice = d => new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const secs = t => { const m = t.trim().match(/^(?:(\d+):)?(\d{1,3}):(\d\d)$/); return m && +m[3] < 60 && (!m[1] || +m[2] < 60) ? (m[1] || 0) * 3600 + m[2] * 60 + +m[3] : null; };
const load = () => { try { return JSON.parse(localStorage.getItem('hm-ch23')) || {}; } catch { return {}; } };
const save = () => { try { localStorage.setItem('hm-ch23', JSON.stringify({ pos, set })); } catch {} };
let ch, topo, status, units, pos, set, view = d3.zoomIdentity, W = 0, H = 0;
const svg = d3.select('#map'), land = svg.append('g'), over = svg.append('g');
const proj = d3.geoConicConformal().parallels([35, 60]).rotate([-20, 0]).center([0, 50]).scale(900).translate([0, 0]);
const path = d3.geoPath(proj);
const zoom = d3.zoom().scaleExtent([.25, 14]).on('zoom', e => { view = e.transform; land.attr('transform', view); overlay(); });

// Position is stored in the reference pagination; these convert to the reader's edition and recording.
const span = () => (set.p1 - set.p0) / (ch.last - ch.first);
const toUser = p => Math.round(set.p0 + (Math.floor(p + 1e-6) - ch.first) * span());
const fromUser = p => ch.first + (p - set.p0) / span();
const total = () => d3.sum(ch.words), length = () => secs(set.len || '') || total() / 155 * 60;
function fromTime(s) { let w = s / length() * total(); for (let i = 0; i < ch.words.length; i++) { if (w < ch.words[i]) return ch.first + i + w / ch.words[i]; w -= ch.words[i]; } return ch.last + .99; }
const index = () => Math.max(0, d3.bisector(s => s.p).right(ch.scenes, pos + 1e-6) - 1);

function go(p, fly = true) {
  pos = Math.min(ch.last + .99, Math.max(ch.first, p)); $('msg').textContent = ''; save(); draw(); if (fly) fit();
}
function draw() {
  const i = index(), s = ch.scenes[i], page = Math.floor(pos + 1e-6);
  $('page').value = toUser(pos); $('slide').value = pos; $('date').textContent = nice(s.d);
  $('prev').disabled = i === 0; $('next').disabled = i === ch.scenes.length - 1;
  $('scene').innerHTML = `<h3>${esc(s.t)}</h3><p class="d">${nice(s.d)}, from page ${toUser(s.p)}</p><p>${esc(s.s)}</p>${s.note ? `<p class="n">Note: ${esc(s.note)}</p>` : ''}`;
  const here = ch.scenes.filter((x, k) => k === i || Math.floor(x.p) === page);
  $('list').innerHTML = here.map(x => `<li><button data-p="${x.p}" ${x === s ? 'aria-current="true"' : ''}>${esc(x.t)}</button></li>`).join('');
  const side = id => asOf(status[id] || [], s.d)?.[1] || 'N';
  land.selectAll('path.t').attr('fill', d => `var(--${side(d.id)})`);
  const geo = topo.objects.countries;
  land.select('.b').attr('d', path(topojson.mesh(topo, geo, (a, b) => a === b || side(a.id) !== side(b.id))));
  land.select('.i').attr('d', path(topojson.mesh(topo, geo, (a, b) => a !== b && side(a.id) === side(b.id))));
  overlay(); 
}
const live = d => units.filter(u => !(u.end && u.end <= d)).map(u => ({ ...u, at: asOf(u.t, d) })).filter(u => u.at);
const at = c => view.apply(proj(c));
function fit() {
  const s = ch.scenes[index()], pts = [...s.at, ...s.go.flat()].map(k => proj(ch.places[k].c));
  let [x0, x1] = d3.extent(pts, p => p[0]), [y0, y1] = d3.extent(pts, p => p[1]);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = Math.max(x1 - x0, 190), h = Math.max(y1 - y0, 150);
  const k = Math.min((W - 110) / w, (H - 130) / h, 7), t = d3.zoomIdentity.translate(W / 2 - k * cx, H / 2 + 16 - k * cy).scale(k);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (calm ? svg : svg.transition().duration(500)).call(zoom.transform, t);
}
function overlay() {
  if (!ch || !W) return;
  const s = ch.scenes[index()], boxes = [], seen = []; let lines = '', hidden = 0;
  const hits = b => b[0] < 2 || b[1] < 2 || b[2] > W - 2 || b[3] > H - 2 || boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  const inView = ([x, y]) => x > 0 && y > 0 && x < W && y < H;
  let arrows = '', dots = '', text = '', marks = '';
  boxes.push([0, 0, 175, 42], [W - 180, 0, W, 58]);
  for (const k of s.at) { const [x, y] = at(ch.places[k].c); boxes.push([x - 7, y - 7, x + 7, y + 7]); dots += `<circle cx="${x}" cy="${y}" r="6.5" fill="var(--mark)" stroke="#14191a" stroke-width="2.5"/>`; }
  for (const [a, b] of s.go) {
    const p = at(ch.places[a].c), q = at(ch.places[b].c), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); if (L < 24) continue;
    const m = [(p[0] + q[0]) / 2 - dy * .14, (p[1] + q[1]) / 2 + dx * .14], a2 = Math.atan2(q[1] - m[1], q[0] - m[0]), e = [q[0] - 10 * Math.cos(a2), q[1] - 10 * Math.sin(a2)];
    const w = r => `${e[0] - 13 * Math.cos(a2 + r)},${e[1] - 13 * Math.sin(a2 + r)}`, d = `M${p}Q${m} ${e}M${w(.5)}L${e}L${w(-.5)}`;
    arrows += `<path class="go0" d="${d}"/><path class="go" d="${d}"/>`;
  }
  const label = (n, [x, y], cls, size) => {
    const w = n.length * size * .47 + 6, h = size + 2;
    for (const [lx, ly] of [[x + 10, y - h / 2], [x - 10 - w, y - h / 2], [x - w / 2, y - 11 - h], [x - w / 2, y + 11], [x + 7, y - 9 - h], [x + 7, y + 8]]) {
      const b = [lx, ly, lx + w, ly + h]; if (!hits(b)) { boxes.push(b); text += `<text class="${cls}" x="${lx + 3}" y="${ly + h - 4}">${esc(n)}</text>`; return true; }
    }
  };
  for (const k of s.at) label(ch.places[k].n, at(ch.places[k].c), '', 15);
  if ($('forces').checked) for (const u of live(s.d)) {
    const p = at([u.at[1], u.at[2]]); if (!inView(p)) continue;
    const w = u.l.length * 6.6 + 10; let c = null;
    for (const r of [0, 18, 30]) { for (let a = 0; a < 8 && !c; a++) { const x = p[0] + r * Math.cos(a * Math.PI / 4), y = p[1] + r * Math.sin(a * Math.PI / 4), b = [x - w / 2, y - 9, x + w / 2, y + 9]; if (!hits(b)) { c = [x, y]; boxes.push(b); } } if (c) break; }
    if (!c) { hidden++; continue; }
    seen.push(u); lines += `<line x1="${p[0]}" y1="${p[1]}" x2="${c[0]}" y2="${c[1]}" stroke="var(--ink)"/>`;
    marks += `<g class="unit" data-n="${esc(u.n)}"><rect x="${c[0] - w / 2}" y="${c[1] - 9}" width="${w}" height="18" fill="${BOX[u.s][0]}" stroke="${BOX[u.s][1]}" stroke-width="1.5"/><text class="u" style="fill:${BOX[u.s][1]}" x="${c[0]}" y="${c[1] + 4.5}">${esc(u.l)}</text></g>`;
  }
  for (const k of CITIES) if (!s.at.includes(k)) { const p = at(ch.places[k].c); if (inView(p) && label(ch.places[k].n, p, 'c', 13)) dots = `<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="var(--ink)"/>` + dots; }
  over.html(arrows + lines + dots + marks + text);
  $('units').innerHTML = seen.length ? seen.map(u => `<div><b style="background:${BOX[u.s][0]};color:${BOX[u.s][1]}">${esc(u.l)}</b> ${esc(u.n)}${u.g ? `, ${esc(u.g)}` : ''}</div>`).join('') : hidden ? '' : 'None in view.';
  if (hidden) $('units').insertAdjacentHTML('beforeend', `<p>${hidden} more in this area. Zoom in to see them.</p>`);
}
function size() { const r = $('mapbox').getBoundingClientRect(); if (!r.width || (r.width === W && r.height === H)) return; W = r.width; H = r.height; if (ch) fit(); }

$('where').addEventListener('submit', e => {
  e.preventDefault(); const t = $('time').value.trim(), typed = +$('page').value;
  if (t) { const s = secs(t); if (s === null) return $('msg').textContent = 'Write the time as 1:05:30 or 42:10.'; if (s > length()) return $('msg').textContent = 'That is past the end of the chapter. Set its length below.'; go(fromTime(s)); $('msg').textContent = `About page ${toUser(pos)}.`; $('time').value = ''; return; }
  if (!(typed >= set.p0 && typed <= set.p1)) return $('msg').textContent = `This chapter runs from page ${set.p0} to ${set.p1}.`;
  const p = fromUser(typed), first = ch.scenes.find(x => Math.floor(x.p) === Math.floor(p + 1e-6)); go(first && span() === 1 ? first.p : p);
});
$('slide').addEventListener('input', e => go(+e.target.value));
$('prev').onclick = () => go(ch.scenes[index() - 1].p); $('next').onclick = () => go(ch.scenes[index() + 1].p);
$('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.p); });
$('forces').onchange = overlay; $('fit').onclick = fit;
$('zin').onclick = () => svg.call(zoom.scaleBy, 1.5); $('zout').onclick = () => svg.call(zoom.scaleBy, 1 / 1.5);
for (const id of ['p0', 'p1', 'len']) $(id).addEventListener('change', () => {
  const a = +$('p0').value, b = +$('p1').value, l = $('len').value.trim();
  if (!(b > a) || (l && !secs(l))) return $('msg').textContent = 'Check the first page, last page and length.';
  set = { p0: a, p1: b, len: l }; go(pos, false);
});
$('map').addEventListener('click', e => {
  const u = e.target.closest('.unit'), tip = $('tip'); tip.hidden = !u; if (!u) return;
  const r = $('mapbox').getBoundingClientRect(); tip.textContent = u.dataset.n; tip.style.left = Math.max(4, Math.min(e.clientX - r.left, W - 235)) + 'px'; tip.style.top = Math.min(e.clientY - r.top + 14, H - 50) + 'px';
});
Promise.all(['data/ch23.json', 'data/basemap.json', 'data/status.json', 'data/forces.json'].map(u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); }))).then(([c, t, st, f]) => {
  ch = c; topo = t; status = st; units = f.units;
  const old = load(); set = old.set || { p0: ch.first, p1: ch.last, len: '' };
  $('p0').value = set.p0; $('p1').value = set.p1; $('len').value = set.len; $('slide').min = ch.first; $('slide').max = ch.last + .95;
  land.selectAll('path.t').data(topojson.feature(topo, topo.objects.countries).features).join('path').attr('class', 't').attr('d', path);
  land.append('path').attr('class', 'i').attr('vector-effect', 'non-scaling-stroke'); land.append('path').attr('class', 'b').attr('vector-effect', 'non-scaling-stroke');
  $('legend').innerHTML = Object.entries(SIDES).map(([k, n]) => `<span style="--c:var(--${k})">${n}</span>`).join('');
  svg.call(zoom); size(); go(old.pos || ch.first);
}).catch(e => { $('msg').textContent = 'The map data did not load. Reload to try again.'; console.error(e); });
const ro = new ResizeObserver(size); ro.observe($('mapbox'));
}
