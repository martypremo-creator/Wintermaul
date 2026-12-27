// Works out where computers build and prints the PLAN table for sim.js. Run after changing a map: node tools/plans.js [area number]
// For every area it grows a maze the way a person does: again and again it adds the short wall that lengthens the creeps' walk
// most for its price, looking a few walls ahead, then drops every tower the walk does not need. The order of the list is the
// order a computer builds in. Without an area number it splits the work over a few processes.
const Sim = require('../sim.js'), { fork } = require('child_process');
const MAPS = (process.env.MAPS || 'nine,duo').split(','), jobs = MAPS.flatMap(m => [...Sim.MAPS[m].slots, Sim.MAPS[m].shared].filter(Boolean).map((s, i) => [m, i])) /* a room everybody shares comes last */;
if (process.argv[2] == null) {
  const out = {}; let next = 0, live = 0;
  const more = () => { while (live < 4 && next < jobs.length) { live++; const j = next++; fork(__filename, [j], { silent: true }).on('message', m => { (out[m.map] ||= [])[m.i] = m.plan; console.error(m.note); }).on('exit', () => { live--; if (next < jobs.length) more(); else if (!live) console.log(JSON.stringify(out)); }); } }; more();
} else {
  const [id, zone] = jobs[+process.argv[2]], full = Sim.MAPS[id].plus2 || Sim.MAPS[id].plus || id; Sim.use(full);
  const M = Sim.MAPS[full], { W, H, ROCK } = Sim, s = Sim.ROOMS[zone], SW = s.w + 2, SH = s.h + 2, cell = (x, y) => (y - s.y + 1) * SW + x - s.x + 1;
  // The area with a rim one tile wide around it. Doors and gates in the rim are the ways in and out.
  const base = new Uint8Array(SW * SH).fill(1); for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) base[cell(x, y)] = 0;
  const legs = new Map(); Sim.routes(new Array(W * H).fill(0)).forEach((r, n) => {
    const k = r.map(([x, y]) => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h), a = k.indexOf(true), b = k.lastIndexOf(true); if (a < 0) return;
    const door = ([x, y]) => { const l = [[x, y]]; for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i < 3; i++) { const u = x + d[0] * i, v = y + d[1] * i; if (u < s.x - 1 || v < s.y - 1 || u > s.x + s.w || v > s.y + s.h || ROCK[v * W + u] !== 2) break; l.push([u, v]); } return l.map(p => cell(...p)); };
    const from = door(r[a - 1]), to = door(r[b + 1]), key = from.slice().sort() + '>' + to.slice().sort(); for (const c of [...from, ...to]) base[c] = 0; const w = (Sim.SPAWNS[M.paths[n][0]].from ? .4 : 1); legs.set(key, { from, to, w: Math.max(w, legs.get(key)?.w || 0) });
  });
  const L = [...legs.values()], q = new Int32Array(9000), D = new Float64Array(SW * SH), NB = [[1, 1], [-1, 1], [SW, 1], [-SW, 1], [SW + 1, 1.4142], [SW - 1, 1.4142], [1 - SW, 1.4142], [-1 - SW, 1.4142]];
  function walk(g) {
    let sum = 0; for (const l of L) {
      D.fill(1e9); let h = 0, t = 0; for (const c of l.to) { D[c] = 0; q[t++] = c; }
      while (h < t) { const c = q[h++], x = c % SW, y = (c - x) / SW; for (let i = 0; i < 8; i++) { const [o, d] = NB[i], n = c + o, dx = o === 1 || o === SW + 1 || o === 1 - SW ? 1 : o === SW || o === -SW ? 0 : -1; if (n < 0 || n >= g.length || x + dx < 0 || x + dx >= SW || g[n]) continue; if (d > 1 && (g[c + dx] || g[n - dx])) continue; const e = D[c] + d; if (e < D[n] - 1e-6) { D[n] = e; if (t < 9000) q[t++] = n; } } }
      const m = D[l.from[0]]; if (m > 1e8) return -1; sum += m * l.w;
    } return sum;
  }
  // Every straight wall, across, down or slanting, up to the full width of the area.
  const segs = []; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = []; for (let i = 0; ; i++) { const u = x + dx * i, v = y + dy * i; if (u < 0 || v < 0 || u >= s.w || v >= s.h) break; l.push(cell(s.x + u, s.y + v)); if (i && dx && dy) l.splice(-1, 0, cell(s.x + u - 1, s.y + v)); if (l.length > 1 || dx) if (l.length % 2 === 0 && (s.w < 20 || l.length < 14) || l.length < 5 || u === s.w - 1 || v === s.h - 1) segs.push(l.slice()); } }
  const t0 = Date.now(), first = walk(base), seen = new Set(), CAP = s.w > 20 ? 150 : 95, LIMIT = +process.env.MS || 60000; let best = null;
  let beam = [{ g: base, len: first, n: 0, order: [], area: 0 }];
  while (beam.length && Date.now() - t0 < LIMIT) {
    const all = []; for (const b of beam) {
      const g = b.g.slice(); for (const w of segs) { const add = w.filter(c => !g[c]); if (!add.length || add.length < w.length * .7) continue; for (const c of add) g[c] = 1; const len = walk(g); for (const c of add) g[c] = 0; if (len < b.len + .4) continue; const n = b.n + add.length; if (n > CAP) continue; all.push({ b, add, len, n, rate: (len - b.len) / Math.pow(add.length, .85) + (b.len - first) / Math.max(20, b.n) * 1.2 }); }
    }
    all.sort((a, b) => b.rate - a.rate); const nextBeam = []; for (const a of all) { const g = a.b.g.slice(); for (const c of a.add) g[c] = 1; const k = String.fromCharCode(...g); if (seen.has(k)) continue; seen.add(k); // What counts is the walk after every single tower, and the early ones count most.
      let area = a.b.area; const ways = [a.add, a.add.slice().reverse()].map(l => { const h = a.b.g.slice(); let v = 0; l.forEach((c, i) => { h[c] = 1; v += Math.max(0, walk(h)) * Math.exp(-(a.b.n + i + 1) / 38); }); return [v, l]; }).sort((x, y) => y[0] - x[0])[0]; area += ways[0];
      nextBeam.push({ g, len: a.len, n: a.n, area, order: [...a.b.order, ways[1]] }); if (nextBeam.length >= 7) break; }
    for (const b of nextBeam) { const v = b.area + b.len * 38 * Math.exp(-b.n / 38); if (!best || v > best.v) best = { ...b, v }; } beam = nextBeam;
  }
  // Take out towers that add nothing.
  const g = best.g.slice(); let len = walk(g); for (const c of best.order.flat().reverse()) { g[c] = 0; const l = walk(g); if (l < len - .01) g[c] = 1; else len = l; }
  const tiles = best.order.flat().filter(c => g[c]), at = n => { const h = base.slice(); tiles.slice(0, n).forEach(c => { h[c] = 1; }); return Math.round(walk(h)); };
  const plan = tiles.map(c => (c % SW - 1).toString(36) + (Math.floor(c / SW) - 1).toString(36)).join('');
  let pic = ''; for (let y = 0; y < SH; y++) { for (let x = 0; x < SW; x++) pic += base[y * SW + x] ? '#' : g[y * SW + x] ? 'o' : '.'; pic += '\n'; }
  process.send({ map: id, i: zone, plan, note: `${id} ${s.n}: ${tiles.length} towers, walk ${[0, 16, 32, 48, 64, 90, 150].map(at).join(' ')}\n${pic}` }); process.disconnect();
}
