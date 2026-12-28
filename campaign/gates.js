// The next wave, waiting outside every gate: the creeps that will really come, as many as will come, in their real size.
// They gather there while the countdown runs, walk in one after another when the level starts, and then the next wave gathers.
//   Gates.draw(g, S, P, c, clock, { calm, speed, walker, who, key, zoom })   walker(kind, t) gives a creep's picture; who(g, creep, c, clock) may draw one itself and say so
//   Gates.out(M, s)      which way is outside at spawn s: [dx, dy]
//   Gates.clear(g, M, c) tramples the snow there, called while the ground is painted
const Gates = (() => {
  const out = (M, s) => s.y === 0 ? [0, -1] : s.y === M.H - 1 ? [0, 1] : M.room(s.x + 1, s.y) >= 0 ? [-1, 0] : M.room(s.x - 1, s.y) >= 0 ? [1, 0] : [0, 0]; // [0, 0]: a doorway inside the map, where they line up along the wall
  let game = null, last = 0, crowd = [];
  // Places in one or two rows across the way in, the nearest to the gate first.
  const kept = new Map(); function places(n, boss) {
    const id = n + ',' + boss; if (kept.has(id)) return kept.get(id); const l = [], rows = n < 7 ? 1 : n < 23 ? 2 : 3, wide = Math.ceil(n / rows), gap = Math.min(.92, 9.4 / wide);
    for (let i = 0; i < n; i++) { const r = Math.floor(i / wide), m = Math.min(wide, n - r * wide), k = i % wide; l.push([(k - (m - 1) / 2) * gap + (r % 2 ? gap * .3 : 0), (boss ? 1.35 : 1) + r * .74]); }
    l.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); kept.set(id, l); return l;
  }
  // What stands at gate i now: whoever has still to come out of this level, or else the whole next one.
  function waiting(S, i) {
    const q = S.queue.filter(o => o.i === i).sort((a, b) => a.t - b.t); if (q.length) return q.slice(0, 30).map(o => ({ k: o.k, who: o.who, pid: o.id, due: o.t - S.t }));
    if (S.over || S.level >= Sim.len(S)) return []; const w = Sim.levelInfo(S, S.level + 1), l = Array.from({ length: w.from[i] || 0 }, () => ({ k: w.k, due: 99 })), open = Sim.SPAWNS.map((s, j) => j).filter(j => S.level + 1 >= (Sim.SPAWNS[j].from || 1)); let j = 0;
    for (const m of w.more || []) for (let n = 0; n < m.n; n++, j++) if (open[j % open.length] === i) l.push({ k: m.k, who: m.who, pid: m.id, due: 99 }); return l.slice(0, 30);
  }
  function draw(g, S, P, c, clock, { calm, speed = 1, walker, who, key, zoom = 1 }) { // zoom: how much a picture from walker is stretched, where it was drawn for another size
    const id = key ?? S; // key: the same for as long as it is the same match, where the state itself is swapped for a fresh copy now and then
    if (id !== game) { game = id; crowd = Sim.SPAWNS.map(() => null); last = clock; } const dt = Math.max(0, Math.min(.2, clock - last)); last = clock;
    Sim.SPAWNS.forEach((s, i) => {
      const [dx, dy] = out(Sim, s), want = waiting(S, i), fresh = !crowd[i], old = crowd[i] || [], now = []; const place = places(want.length, want.length === 1 && Sim.CREEPS[want[0].k].boss), inside = !dx && !dy, at = ([a, d], n) => inside ? [s.x + (n % 2 ? 1 : -1) * (1.35 + (n >> 1) * .8), s.y - .1] : dy ? [s.x + a, s.y + dy * d + (dy > 0 ? .3 : -.05)] : [s.x + dx * (d + .75), s.y + a * .8];
      // The same bodies as a moment ago, matched from the back: the one in front is the one that has gone in.
      for (let n = want.length - 1; n >= 0; n--) { const w = want[n]; let b = null; for (let m = old.length - 1; m >= 0; m--) if (old[m] && old[m].k === w.k && old[m].pid === w.pid) { b = old[m]; old[m] = null; break; }
        const [x, y] = w.due < .7 ? [s.x, s.y] : at(place[n], n); if (!b) b = { k: w.k, pid: w.pid, who: w.who, id: (i * 31 + n * 7) % 97, x: fresh ? x : x + dx * 2.5 + (dy ? (x - s.x) * .5 : 0), y: fresh ? y : y + dy * 1.6, a: fresh ? 1 : 0 };
        const ex = x - b.x, ey = y - b.y, l = Math.hypot(ex, ey), v = dt * (w.due < .7 ? 3 : 1.5) * Math.max(1, speed); b.go = l > .04; b.f = l > .04 && Math.abs(ex) > .02 ? Math.sign(ex) : dx ? -dx : x < s.x ? 1 : -1; if (l <= v) { b.x = x; b.y = y; } else { b.x += ex / l * v; b.y += ey / l * v; } b.a = Math.min(1, b.a + dt * 2); now[n] = b; }
      crowd[i] = now;
      for (const b of [...now].sort((p, q) => p.y - q.y)) {
        const q = P(b.x, b.y); if (q[0] < -c * 2 || q[1] < -c * 2 || q[0] > g.canvas.width + c * 2 || q[1] > g.canvas.height + c * 2) continue; const k = Sim.CREEPS[b.k], z = Art.SIZE[b.k], t = clock + b.id * .37, lift = k.air ? .55 + (calm ? 0 : Math.sin(clock * 3 + b.id) * .08) : calm ? 0 : b.go ? Math.abs(Math.sin(clock * 8 + b.id)) * .1 : Math.max(0, Math.sin(clock * 1.3 + b.id * 2.1) - .93) * 1.2;
        g.globalAlpha = b.a; Art.disc(g, '#2f4f5a55', q[0], q[1] + c * .26 * z, c * .28 * z, .4); g.save(); g.translate(q[0], q[1] - lift * c); if (b.f < 0) g.scale(-1, 1);
        if (!(who && who(g, b, c, clock))) { const im = walker(b.k, b.go || k.air ? t * 1 : t * .35); g.drawImage(im, -im.width / 2 * zoom, -im.height * .6 * zoom, im.width * zoom, im.height * zoom); } g.restore(); g.globalAlpha = 1;
      }
    });
  }
  // Trampled snow where they wait, so that nobody stands on a treetop.
  function clear(g, M, c) {
    for (const s of M.SPAWNS) { const [dx, dy] = out(M, s); if (!dx && !dy) continue; const x = (s.x + .5 + dx * 2) * c, y = (s.y + .5 + (dy ? dy * 1.35 : .1)) * c, r = c * (dy ? 5.5 : 2.3), f = dy ? .27 : 1; for (const [col, k] of [['#a9bcc2', 1.06], ['#d3dfe1', 1], ['#dfe8e9', .8]]) Art.disc(g, col, x, y, r * k, f); for (let i = 0; i < 46; i++) { const a = i * 2.4, d = r * Math.sqrt((i + .5) / 46) * .92; Art.disc(g, '#b7c8cd', x + Math.cos(a) * d, y + Math.sin(a) * d * f, c * .07, .6); } }
  }
  const taken = (M, x, y) => M.SPAWNS.some(s => { const [dx, dy] = out(M, s); return !dx && !dy ? false : dy ? (y - s.y) * dy > 0 && (y - s.y) * dy < 4 && Math.abs(x - s.x) < 6 : Math.abs(y - s.y) < 3 && (x - s.x) * dx > -.5 && (x - s.x) * dx < 4.6; });
  return { draw, out, clear, taken };
})();
