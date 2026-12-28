// Works out other mazes for the computers of Nine players and prints the ALT table for sim.js: node tools/alts.js
// PLAN holds the one best maze of every area, so all computers built alike. These are the mazes a person might build instead:
// straight walls across or down the area, set two or three tiles apart, with a few single towers standing in the wide lanes.
// The area's own plan turned over left to right is one more, where the doors allow it.
// A maze is kept if it makes the creeps walk at least KEEP of what the area's own plan does, and the ones kept differ in kind.
const Sim = require('../sim.js'), id = process.argv[2] || 'nine', KEEP = +process.env.KEEP || .7, MOST = 4; Sim.use(id);
const { W, H, SLOTS } = Sim, len = g => { const r = Sim.routes(g); return r ? r.reduce((a, p) => a + p.length, 0) / r.length : -1; }, bare = len(new Array(W * H).fill(0));
const enc = (s, t) => t.map(([x, y]) => (x - s.x).toString(36) + (y - s.y).toString(36)).join('');
function maze(s, vert, flip, off, sp) {
  const n = vert ? s.w : s.h, m = vert ? s.h : s.w, walls = [], at = [], g = new Array(W * H).fill(0), put = (w, v) => { for (const [x, y] of w) g[y * W + x] = v; };
  for (let a = 1 + off, i = 0; a < n - (vert ? 0 : 1); a += sp[i % sp.length], i++) { const gap = (i + flip) % 2 ? 0 : m - 1, w = []; for (let j = 0; j < m; j++) { const b = gap ? j : m - 1 - j; if (b !== gap) w.push(vert ? [s.x + a, s.y + b] : [s.x + b, s.y + a]); } walls.push(w); at.push(a); }
  const done = new Set(), tiles = []; let now = bare;
  while (done.size < walls.length) { let best = -1, bl = -1; walls.forEach((w, i) => { if (done.has(i)) return; put(w, 1); const l = len(g); put(w, 0); if (l > bl) { bl = l; best = i; } }); if (bl < 0) return null; put(walls[best], 1); done.add(best); tiles.push(...walls[best]); now = bl; }
  // single towers in a lane two tiles wide, by turns against one wall and the other: the creeps have to weave
  for (let i = 0; i + 1 < at.length; i++) if (at[i + 1] - at[i] === 3) for (let j = 2, k = 0; j < m - 2; j += 2, k++) { const a = at[i] + 1 + k % 2, t = vert ? [s.x + a, s.y + j] : [s.x + j, s.y + a]; put([t], 1); const l = len(g); if (l > now + .5) { now = l; tiles.push(t); } else put([t], 0); }
  return { tiles, gain: now - bare };
}
const out = [];
SLOTS.forEach((s, i) => {
  const g = new Array(W * H).fill(0); for (const [x, y] of Sim.PLANS[i]) g[y * W + x] = 1; const own = len(g) - bare, all = [];
  for (const vert of [0, 1]) for (const [k, sp] of [[2], [3, 2], [2, 3], [3, 2, 2], [3]].entries()) { let best = null; for (const flip of [0, 1]) for (const off of [0, 1]) { const m = maze(s, vert, flip, off, sp); if (m && (!best || m.gain > best.gain)) best = { ...m, kind: (vert ? 'down' : 'across') + ' ' + sp.join('') }; } if (best) all.push(best); }
  { const tiles = Sim.PLANS[i].map(([x, y]) => [2 * s.x + s.w - 1 - x, y]), g = new Array(W * H).fill(0); for (const [x, y] of tiles) g[y * W + x] = 1; const l = len(g); if (l > 0 && tiles.some(([x, y], j) => x !== Sim.PLANS[i][j][0])) all.push({ tiles, gain: l - bare, kind: 'turned over' }); }
  const good = all.filter(m => m.gain >= own * KEEP && m.tiles.length <= Sim.PLANS[i].length * 1.3).sort((a, b) => b.gain - a.gain).slice(0, MOST);
  console.error(`${s.n}: plan ${Sim.PLANS[i].length} towers, walk +${own.toFixed(0)} | ` + all.map(m => `${m.kind} ${m.tiles.length}t +${m.gain.toFixed(0)}${good.includes(m) ? '*' : ''}`).join(', '));
  out[i] = Sim.MAPS[id].odd && i === Sim.MAPS[id].odd.keep ? [] : good.map(m => enc(s, m.tiles));
});
console.log(`${id}: ${JSON.stringify(out)}`);
