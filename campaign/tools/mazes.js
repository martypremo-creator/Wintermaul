// Works out where a computer builds in the yards of holds.js: node campaign/tools/mazes.js d2 d3 ...   MS=40000: time for one area.
// Like the main game's tools/plans.js, but on ground with trees, water, ice and gates on any side: again and again it adds the
// short wall that lengthens the walk most for its price, and keeps the best few beginnings. Prints { map: [area plans] }.
const Holds = require('../holds.js'), { fork } = require('child_process'), at36 = v => v.toString(36);
if (!process.send) {
  const jobs = process.argv.slice(2).flatMap(id => Sim.MAPS[id].slots.map((s, i) => [id, i])), out = {}; let next = 0, live = 0;
  const more = () => { while (live < 4 && next < jobs.length) { live++; const [id, i] = jobs[next++]; fork(__filename, [id, i]).on('message', m => { (out[id] ||= [])[i] = m.plan; console.error(m.note); }).on('exit', () => { live--; if (next < jobs.length) more(); else if (!live) console.log(JSON.stringify(out)); }); } }; more();
} else {
  const id = process.argv[2], zone = +process.argv[3]; Sim.use(id); const M = Sim.MAPS[id], { W, H, ROCK, SPAWNS, EXIT } = Sim, s = Sim.SLOTS[zone], N = W * H, base = new Uint8Array(N); for (let n = 0; n < N; n++) base[n] = ROCK[n] === 1 ? 1 : 0;
  const q = new Int32Array(N * 8), D = new Float64Array(N), end = EXIT[1] * W + EXIT[0], NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
  const sides = [...new Set(M.paths.map(p => p[1]))].map(f => ({ shut: M.shut[f].map(([x, y]) => y * W + x), from: M.paths.filter(p => p[1] === f).map(([i]) => [SPAWNS[i].y * W + SPAWNS[i].x, SPAWNS[i].from ? .5 : 1]) }));
  function walk(g) {
    let sum = 0; for (const f of sides) {
      for (const n of f.shut) g[n]++; D.fill(1e9); D[end] = 0; let h = 0, t = 0; q[t++] = end;
      while (h < t) { const c = q[h++], x = c % W, y = (c - x) / W; for (const [dx, dy, l] of NB) { const u = x + dx, v = y + dy, n = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || g[n] || dx && dy && (g[y * W + u] || g[v * W + x])) continue; const e = D[c] + l; if (e < D[n] - 1e-6) { D[n] = e; if (t < q.length) q[t++] = n; } } }
      for (const n of f.shut) g[n]--; for (const [n, w] of f.from) { if (D[n] > 1e8) return -1; sum += w * D[n]; }
    } return sum / sides.length;
  }
  const free = (x, y) => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h && ROCK[y * W + x] === 0, segs = [];
  for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const l = []; for (let i = 0; i < 20 && free(x + dx * i, y + dy * i); i++) { l.push((y + dy * i) * W + x + dx * i); const stop = !free(x + dx * (i + 1), y + dy * (i + 1)); if (l.length > 1 || dx) if (l.length < 5 || l.length % 2 === 0 && l.length < 14 || stop) segs.push(l.slice()); } }
  const t0 = Date.now(), first = walk(base), seen = new Set(), CAP = M.cap || (s.w > 20 ? 110 : 90), LIMIT = +process.env.MS || 40000; let best = { g: base, n: 0, v: 0, order: [], len: first, area: 0 }, beam = [best];
  while (beam.length && Date.now() - t0 < LIMIT) {
    const all = []; for (const b of beam) { const g = b.g.slice(); for (const w of segs) { const add = w.filter(c => !g[c]); if (!add.length || add.length < w.length * .7) continue; const n = b.n + add.length; if (n > CAP) continue; for (const c of add) g[c] = 1; const len = walk(g); for (const c of add) g[c] = 0; if (len < b.len + .3) continue; all.push({ b, add, len, n, rate: (len - b.len) / Math.pow(add.length, .85) + (b.len - first) / Math.max(20, b.n) * 1.2 }); } }
    all.sort((a, b) => b.rate - a.rate); const nextBeam = []; for (const a of all) { const g = a.b.g.slice(); for (const c of a.add) g[c] = 1; const k = Buffer.from(g).toString('latin1'); if (seen.has(k)) continue; seen.add(k); const area = a.b.area + a.len * a.add.length * Math.exp(-a.n / 38); nextBeam.push({ g, len: a.len, n: a.n, area, order: [...a.b.order, a.add], v: area + a.len * 38 * Math.exp(-a.n / 38) }); if (nextBeam.length >= 6) break; }
    for (const b of nextBeam) if (b.v > best.v) best = b; beam = nextBeam;
  }
  const g = best.g.slice(); let len = walk(g); for (const c of best.order.flat().reverse()) { g[c] = 0; const l = walk(g); if (l < len - .01) g[c] = 1; else len = l; }
  const tiles = best.order.flat().filter(c => g[c]); let pic = ''; for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) pic += base[y * W + x] ? '#' : g[y * W + x] ? 'o' : ROCK[y * W + x] > 2 ? '~' : '.'; pic += '\n'; }
  const upTo = n => { const h = base.slice(); tiles.slice(0, n).forEach(c => { h[c] = 1; }); return Math.round(walk(h)); };
  process.send({ plan: tiles.map(c => at36(c % W - s.x) + at36(Math.floor(c / W) - s.y)).join(''), note: `${id} ${s.n}: ${tiles.length} towers, walk ${[0, 16, 32, 48, 64, 90].map(upTo).join(' ')}\n${pic}` }, () => process.exit());
}
