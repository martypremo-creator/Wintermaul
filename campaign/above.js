// The holds above, live beside the map: the player's own old towers, small, shooting at each level on its way down the pass.
const Above = (() => {
  const EL = { sharp: '#e8f1f5', fire: '#ff9a3c', frost: '#8fe0ff', storm: '#ffe066', poison: '#a6e85a', shadow: '#c9a0ff' }, STEP = 3.2, LAG = .32, icons = {};
  let S = null, holds = [], run = null, was = 0, raf = 0, drawn = 0, box = null;
  const icon = (key, px, draw, z) => icons[key + px] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = px; Art.icon(c, draw, z); return c; })();
  // The shortest way from the gate to the way out, around the towers.
  function way(h, walls) {
    const W = h.W, open = new Set(); for (const s of h.slots) for (let x = 0; x < s.w; x++) for (let y = 0; y < s.h; y++) open.add((s.y + y) * W + s.x + x); for (const [x, y] of [...h.doors, h.exit, ...h.spawns.map(s => [s.x, s.y])]) open.add(y * W + x); for (const [x, y] of walls) open.delete(y * W + x);
    const at = h.spawns[0].y * W + h.spawns[0].x, end = h.exit[1] * W + h.exit[0], from = new Map([[at, -1]]), q = [at]; for (const n of q) { if (n === end) break; for (const m of [n - W, n + W, n % W ? n - 1 : -1, n % W < W - 1 ? n + 1 : -1]) if (open.has(m) && !from.has(m)) { from.set(m, n); q.push(m); } }
    if (!from.has(end)) return [[h.spawns[0].x, h.spawns[0].y], h.exit]; const out = []; for (let n = end; n >= 0; n = from.get(n)) out.unshift([n % W, Math.floor(n / W)]); return out;
  }
  function size() {
    const n = holds.length, room = (innerHeight - 260) / n - 24, d = Math.min(devicePixelRatio || 1, 2); box.innerHTML = '';
    for (const o of holds) {
      const h = o.h, u = Math.max(3, Math.min(Math.min(186, innerWidth * .13) / h.W, room / h.H)), e = document.createElement('div'); e.innerHTML = `<b style="--c:${h.col}">${h.name}<span></span></b><canvas></canvas>`; box.append(e);
      o.say = e.querySelector('span'); o.cv = e.querySelector('canvas'); o.u = u * d; o.cv.width = Math.round(h.W * o.u); o.cv.height = Math.round(h.H * o.u); o.cv.style.width = h.W * u + 'px'; o.told = ''; const b = o.base = document.createElement('canvas'); b.width = o.cv.width; b.height = o.cv.height; const g = b.getContext('2d');
      g.fillStyle = '#10273af0'; g.fillRect(0, 0, b.width, b.height); g.fillStyle = '#9db8c5'; for (const s of h.slots) g.fillRect(s.x * o.u, s.y * o.u, s.w * o.u, s.h * o.u); g.fillStyle = '#7f9ba9'; for (const [x, y] of [...h.doors, h.exit, ...h.spawns.map(s => [s.x, s.y])]) g.fillRect(x * o.u, y * o.u, o.u + .5, o.u + .5);
      if (!o.own) g.globalAlpha = .45; for (const t of [...o.t].sort((a, b) => a[1] - b[1])) { const px = Math.round(o.u * 1.7), im = icon(`t${o.f}.${t[2]}.${t[3]}.`, px, q => Art.tower(q, o.f, t[2], t[3])); g.drawImage(im, (t[0] + .5) * o.u - px / 2, (t[1] + .5) * o.u - px * .58, px, px); }
    }
  }
  function start(s, run_) {
    stop(); const w = s.o.camp?.wear || []; if (!w.length) return; S = s; was = S.t; run = null; box = document.getElementById('above');
    holds = w.map(({ i }) => { const z = run_.maze?.[i] || run_.ruin?.[i], h = Holds.LIST[i], t = z ? Holds.towers(z) : Holds.plain(i).map(([x, y]) => [x, y, 0, 1]); return { i, h, own: !!z, f: z ? z.f : s.P[s.me].fac, t, way: way(h, t) }; });
    size(); box.hidden = false; raf = requestAnimationFrame(tick);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; S = null; if (box) { box.hidden = true; box.innerHTML = ''; } }
  function tick(now) {
    if (!S) return; raf = requestAnimationFrame(tick); if (now - drawn < 30) return; drawn = now; if (S.over) return stop();
    // A level sets off early enough to reach the player's gate as the countdown ends. Called early, it runs the rest of the way.
    const dt = Math.max(0, Math.min(3, S.t - was)), whole = holds.length * STEP + 1.5; was = S.t; if (run) run.t += dt * (S.level >= run.l ? 3 : 1);
    if (S.level < Sim.len(S) && S.next < whole && (!run || run.l !== S.level + 1)) { const w = Sim.levelInfo(S, S.level + 1); run = { l: S.level + 1, k: w.k, n: Sim.CREEPS[w.k].boss ? 1 : Math.min(7, w.n), t: Math.max(0, whole - Math.max(0, S.next)) }; }
    holds.forEach((o, j) => {
      const n = S.wore?.[o.i] || 0, txt = n ? Camp.big(n) : ''; if (txt !== o.told) { o.told = txt; o.say.textContent = txt; }
      const g = o.cv.getContext('2d'), u = o.u, P = v => (v + .5) * u; g.drawImage(o.base, 0, 0); if (!run) return; const air = Sim.CREEPS[run.k].air, path = air ? [o.way[0], o.way.at(-1)] : o.way, big = Sim.CREEPS[run.k].boss;
      for (let k = 0; k < run.n; k++) {
        const a = (run.t - j * STEP - k * LAG) / STEP; if (a <= 0 || a >= 1) continue; const q = a * (path.length - 1), m = Math.floor(q), [x0, y0] = path[m], [x1, y1] = path[Math.min(m + 1, path.length - 1)], x = x0 + (x1 - x0) * (q - m), y = y0 + (y1 - y0) * (q - m);
        let shots = 0; for (let c = 0; c < o.t.length && shots < 3; c++) { const t = o.t[(c * 7 + k * 3) % o.t.length]; if (Math.hypot(t[0] - x, t[1] - y) > 3.2 || (S.t * 2.4 + c * .37 + k * .2) % 1 > .3) continue; shots++; g.strokeStyle = EL[Sim.FACTIONS[o.f].towers[t[2]].el] || '#fff'; g.lineWidth = Math.max(1.2, u * .2); g.globalAlpha = .95; g.beginPath(); g.moveTo(P(t[0]), P(t[1]) - u * .5); g.lineTo(P(x), P(y)); g.stroke(); g.globalAlpha = 1; }
        const px = Math.round(u * (big ? 3.4 : 2)), im = icon(`c${run.k}.`, px, c => { c.translate(0, -.08); Art.creep(c, run.k, 0); }, 1.45 / Art.SIZE[run.k]); g.drawImage(im, P(x) - px / 2, P(y) - px * .6, px, px); if (shots) { g.fillStyle = '#ff5a45'; g.beginPath(); g.arc(P(x), P(y) - u * .2, u * .28, 0, 7); g.fill(); }
      }
    });
  }
  addEventListener('resize', () => { if (S) size(); });
  return { start, stop };
})();
