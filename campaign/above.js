// The player's own old holds, as they were left: stacked down the pass on the mission map, and live beside the map
// during a hold, where they shoot at each level on its way down and their last shots land in the player's own yard.
const Above = (() => {
  const EL = { sharp: '#f2f7fa', fire: '#ff9a3c', frost: '#8fe0ff', storm: '#ffe066', poison: '#a6e85a', shadow: '#c9a0ff' }, STEP = 3.2, LAG = .32, ROOM = 3.9, FLAT = .68, $ = i => document.getElementById(i), kept = new Map();
  let S = null, holds = [], run = null, was = 0, raf = 0, drawn = 0, box = null, bolts = [], large = -1;
  const keep = (key, make) => { let v = kept.get(key); if (!v) { if (kept.size > 1200) kept.clear(); v = make(); kept.set(key, v); } return v; };
  const tower = (f, k, l, u, col) => keep(['t', f, k, l, u, col].join(), () => { const c = document.createElement('canvas'), z = Math.ceil(u * 2.7); c.width = c.height = z; const g = c.getContext('2d'); g.translate(z / 2, z * .7); g.scale(u, u); Art.tower(g, f, k, l, col); return u > 11 ? Art.relief(c, u > 20 ? 2 : 1) : c; });
  const beast = (k, u, i) => keep(['c', k, u, i].join(), () => { const c = document.createElement('canvas'), z = Math.ceil(u * 2.6 * Math.max(1, Art.SIZE[k] * .8)); c.width = c.height = z; const g = c.getContext('2d'); g.translate(z / 2, z * .6); g.scale(u, u); Art.creep(g, k, i / 6 * 2.094); return u > 11 ? Art.relief(c, 1) : c; });
  // The shortest way from the gate to the way out, around the towers.
  function way(h, walls) {
    const W = h.W, open = new Set(); for (const s of h.slots) for (let x = 0; x < s.w; x++) for (let y = 0; y < s.h; y++) open.add((s.y + y) * W + s.x + x); for (const [x, y] of [...h.doors, h.exit, ...h.spawns.map(s => [s.x, s.y])]) open.add(y * W + x); for (const [x, y] of walls) open.delete(y * W + x); (h.ground || []).forEach((rows, i) => rows && rows.forEach((r, y) => [...r].forEach((q, x) => { if (q === '#' || q === '=') open.delete((h.slots[i].y + y) * W + h.slots[i].x + x); })));
    const at = h.spawns[0].y * W + h.spawns[0].x, end = h.exit[1] * W + h.exit[0], from = new Map([[at, -1]]), q = [at]; for (const n of q) { if (n === end) break; for (const m of [n - W, n + W, n % W ? n - 1 : -1, n % W < W - 1 ? n + 1 : -1]) if (open.has(m) && !from.has(m)) { from.set(m, n); q.push(m); } }
    if (!from.has(end)) return [[h.spawns[0].x, h.spawns[0].y], h.exit]; const out = []; for (let n = end; n >= 0; n = from.get(n)) out.unshift([n % W, Math.floor(n / W)]); return out;
  }
  // One old hold as the player left it. t: its towers, own: whether they are the player's.
  function old(i, r, fac) { const z = r.maze?.[i] || r.ruin?.[i], h = Holds.geo(i, z), t = z ? Holds.towers(z) : Holds.plain(i).map(([x, y]) => [x, y, 0, 1]); return { i, h, own: !!z, fell: !r.won[i], f: z ? z.f : fac || 0, t: t.sort((a, b) => a[1] - b[1]), way: way(h, t) }; }
  // A terrace cut into the slope, seen from the front and above, with every tower on it. u: pixels a tile.
  const X = (o, u, x) => (x + .5) * u, Y = (o, u, y) => ((y + .5) * FLAT + 1.5) * u, wide = h => h.W, tall = h => h.H * FLAT + 2.7;
  function plate(o, u) {
    const h = o.h, c = document.createElement('canvas'); c.width = Math.ceil(wide(h) * u); c.height = Math.ceil(tall(h) * u); const g = c.getContext('2d'), R = (x, y, w, d, col, dy = 0) => { g.fillStyle = col; g.fillRect(x * u, ((y) * FLAT + 1.5) * u + dy * u, w * u, d * FLAT * u); };
    g.fillStyle = '#2b3f4c'; g.fillRect(0, 1.5 * u + h.H * FLAT * u, h.W * u, u); g.fillStyle = '#3d5564'; for (let x = 0; x < h.W; x += 1.6) g.fillRect((x + .1) * u, (1.62 + h.H * FLAT) * u, 1.4 * u, .36 * u); g.fillStyle = '#334a58'; for (let x = -.8; x < h.W; x += 1.6) g.fillRect(Math.max(0, x + .1) * u, (2.05 + h.H * FLAT) * u, 1.4 * u, .4 * u);
    R(0, 0, h.W, h.H, '#8ba7b3'); for (const s of h.slots) { R(s.x - .2, s.y - .2, s.w + .4, s.h + .4, '#5f7c8a'); R(s.x, s.y, s.w, s.h, '#dbe6ea'); for (let x = 0; x < s.w; x++) for (let y = 0; y < s.h; y++) if ((x + y) % 2) R(s.x + x, s.y + y, 1, 1, '#d1dfe5'); }
    Ground.small(h, R); for (const [x, y] of h.doors) R(x, y, 1, 1, '#dbe6ea'); for (const s of h.spawns) R(s.x, s.y, 1, 1, '#4a2a2a'); R(h.exit[0], h.exit[1], 1, 1, '#8a3a2c'); R(0, h.H - .25, h.W, .35, '#f4f8fa');
    if (o.fell) g.globalAlpha = .4; for (const [x, y, k, l] of o.t) { const im = tower(o.f, k, l, u, h.col); g.drawImage(im, X(o, u, x) - im.width / 2, Y(o, u, y) - im.height * .7); } return c;
  }
  // The old hold with n of kind k walking through it, a: how far the first one is. Returns nothing; draws on g at 0, 0.
  function play(g, o, u, base, k, n, at, clock) {
    g.drawImage(base, 0, 0); if (k == null) return; const C = Sim.CREEPS[k], path = C.air ? [o.way[0], o.way.at(-1)] : o.way, F = Sim.FACTIONS[o.f].towers;
    for (let j = 0; j < n; j++) {
      const a = at(j); if (a <= 0 || a >= 1) continue; const q = a * (path.length - 1), m = Math.floor(q), [x0, y0] = path[m], [x1, y1] = path[Math.min(m + 1, path.length - 1)], x = x0 + (x1 - x0) * (q - m), y = y0 + (y1 - y0) * (q - m), px = X(o, u, x), py = Y(o, u, y), im = beast(k, u, Math.floor(clock * 9 + j) % 6);
      g.fillStyle = '#16303f55'; g.beginPath(); g.ellipse(px, py + u * .25, u * .34, u * .14, 0, 0, 7); g.fill(); g.save(); g.translate(px, py - (C.air ? u * .6 : 0)); if (x1 < x0) g.scale(-1, 1); g.drawImage(im, -im.width / 2, -im.height * .6); g.restore();
      let shots = 0; for (let c = 0; c < o.t.length && shots < 3; c++) { const t = o.t[(c * 7 + j * 3) % o.t.length]; if (Math.hypot(t[0] - x, t[1] - y) > 3.2 || (clock * 2.4 + c * .37 + j * .2) % 1 > .3) continue; shots++; const sx = X(o, u, t[0]), sy = Y(o, u, t[1]) - u * .6; g.strokeStyle = EL[F[t[2]].el] || '#fff'; g.globalAlpha = .4; g.lineWidth = Math.max(2, u * .3); g.beginPath(); g.moveTo(sx, sy); g.lineTo(px, py - u * .1); g.stroke(); g.globalAlpha = 1; g.lineWidth = Math.max(1, u * .11); g.stroke(); }
      if (shots) { g.fillStyle = '#fff'; g.globalAlpha = .8; g.beginPath(); g.arc(px, py - u * .1, u * .22, 0, 7); g.fill(); g.globalAlpha = 1; }
    }
  }

  // ---- beside the map ----
  // They stand in a column of their own: the field gives up that strip of the window, so nothing ever lies on top of it.
  const shown = () => { try { return localStorage.getItem('rimewall.lastfire.above') !== '0'; } catch { return true; } };
  function show(on) { try { localStorage.setItem('rimewall.lastfire.above', on ? '1' : '0'); } catch { } large = -1; if (S) size(); }
  function room(px) { $('stage').style.marginRight = px ? px + 'px' : ''; }
  function size() {
    const on = shown() && innerWidth > 860, n = holds.length, d = Math.min(devicePixelRatio || 1, 2), st = $('stage').getBoundingClientRect(), all = $('stage').parentElement.clientWidth, fit = st.height / (Sim.H + ROOM), free = all - (Sim.W + 7) * fit - 24;
    $('bAbove').hidden = on || innerWidth <= 860; box.hidden = !on; box.innerHTML = '<p>Your old holds<button data-hide title="Give the field the whole window">Hide</button></p>'; box.querySelector('[data-hide]').onclick = () => show(false); let wide_ = 0;
    for (const o of holds) {
      const h = o.h, big = large === o.i, side = Math.max(150, Math.min(all * .28, 390, free)), u = big ? Math.min((all * .46 - 24) / wide(h), (st.height - 80) / tall(h)) : Math.max(3, Math.min(side / wide(h), ((st.height - 40) / n - 24) / tall(h))), e = document.createElement('button'); e.title = big ? 'Click to make it small again' : `${h.name}: click to look at it large`; e.innerHTML = `<b style="--c:${h.col}">${h.name}<span></span></b><canvas></canvas>`; e.onclick = () => { large = big ? -1 : o.i; size(); }; if (large < 0 || big) box.append(e);
      o.say = e.querySelector('span'); o.cv = e.querySelector('canvas'); o.u = Math.max(3, Math.floor(u * d)); o.base = plate(o, o.u); o.cv.width = o.base.width; o.cv.height = o.base.height; o.cv.style.width = o.cv.width / d + 'px'; o.el = e; o.told = ''; if (e.isConnected) wide_ = Math.max(wide_, o.cv.width / d);
    }
    const w = on ? Math.ceil(Math.max(170, wide_ + 24)) : 0; box.style.width = w + 'px'; box.style.top = st.top + 'px'; box.style.height = st.height + 'px'; room(w);
  }
  function start(s, run_) {
    stop(); const w = s.o.camp?.wear || []; if (!w.length) return; S = s; was = S.t; run = null; box = $('above'); large = -1; holds = w.map(({ i }) => old(i, run_, s.P[s.me].fac));
    $('bAbove').onclick = () => show(true); size(); raf = requestAnimationFrame(tick);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; S = null; bolts = []; large = -1; $('bAbove').hidden = true; room(0); if (box) { box.hidden = true; box.innerHTML = ''; } }
  function tick(now) {
    if (!S) return; raf = requestAnimationFrame(tick); if (now - drawn < 30) return; drawn = now; if (S.over) return stop();
    // A level sets off early enough to reach the player's gate as the countdown ends. Called early, it runs the rest of the way.
    const dt = Math.max(0, Math.min(3, S.t - was)), whole = holds.length * STEP + 1.5; was = S.t; if (run) run.t += dt * (S.level >= run.l ? 3 : 1);
    if (S.level < Sim.len(S) && S.next < whole && (!run || run.l !== S.level + 1)) { const w = Sim.levelInfo(S, S.level + 1); run = { l: S.level + 1, k: w.k, n: Sim.CREEPS[w.k].boss ? 1 : Math.min(8, w.n), t: Math.max(0, whole - Math.max(0, S.next)) }; }
    holds.forEach((o, j) => {
      const n = S.wore?.[o.i] || 0, txt = n ? Camp.big(n) : ''; if (txt !== o.told) { o.told = txt; o.say.textContent = txt; o.el.classList.remove('hit'); void o.el.offsetWidth; if (n) o.el.classList.add('hit'); }
      play(o.cv.getContext('2d'), o, o.u, o.base, run?.k, run?.n || 0, k => (run.t - j * STEP - k * LAG) / STEP, S.t);
    });
  }
  // The last shots of every old hold come over the wall and land on what walks in at the gate.
  function shot(f, clock) { if (bolts.length > 60) return; const o = holds.find(o => o.i === f.i); if (o) bolts.push({ o, x: f.x, y: f.y, c: f.c, t: clock + Math.random() * .25, el: EL[Sim.FACTIONS[o.f].towers[(o.t[Math.floor(Math.random() * o.t.length)] || [0, 0, 0])[2]].el] || '#fff', n: f.n }); }
  function over(g, P, c, clock) {
    if (!bolts.length || !S) return; const r = $('cv').getBoundingClientRect(), d = $('cv').width / r.width; bolts = bolts.filter(b => clock - b.t < 1);
    for (const b of bolts) {
      const a = (clock - b.t) / .42; if (a < 0) continue; let q = b.o.cv.getBoundingClientRect(); if (!q.width) q = { left: r.right, width: 0, top: r.top + r.height * .3, height: 0 }; const x0 = (q.left - r.left + q.width * .3) * d, y0 = (q.top - r.top + q.height * .5) * d, [x1, y1] = P(b.x, b.y), at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * c * 1.6];
      if (a < 1) { const [x, y] = at(a), [u, v] = at(Math.max(0, a - .16)); g.globalAlpha = .45; Art.line(g, b.el, c * .3, u, v, x, y); g.globalAlpha = 1; Art.line(g, '#fff', c * .1, u, v, x, y); Art.disc(g, b.el, x, y, c * .16); }
      else { const k = (clock - b.t - .42) / .58; g.globalAlpha = 1 - k; g.strokeStyle = b.el; g.lineWidth = c * .1; g.beginPath(); g.arc(x1, y1, c * (.2 + k * .5), 0, 7); g.stroke(); g.globalAlpha = 1; }
    }
  }
  addEventListener('resize', () => { if (S) size(); });

  // ---- on the mission map: the terrace as a picture, and a canvas on top of it that keeps it alive ----
  const still = (i, r, px) => { const z = r.maze?.[i] || r.ruin?.[i]; return z && keep(['p', i, z.t, z.f, px, !r.won[i]].join(), () => { const o = old(i, r, 0), u = Math.max(5, Math.round(px / wide(o.h))); return { o, u, base: plate(o, u), w: wide(o.h), h: tall(o.h) }; }); };
  let life = 0; function alive(root, r) {
    cancelAnimationFrame(life); const l = [...root.querySelectorAll('canvas[data-old]')].map(cv => { const i = +cv.dataset.old, p = still(i, r, 420); cv.width = p.base.width; cv.height = p.base.height; return { cv, p, i, k: Holds.LIST[i].waves }; }); if (!l.length) return; let last = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const go = now => { if (!l[0].cv.isConnected) return; if (!calm) life = requestAnimationFrame(go); if (now - last < 40) return; last = now; const T = now / 1000; for (const { cv, p, i, k } of l) { const g = cv.getContext('2d'), long = p.o.way.length / 5, a = (T + i * 3) / long, w = k[Math.floor(a) % k.length][0], n = Sim.CREEPS[w].boss ? 1 : 6; g.clearRect(0, 0, cv.width, cv.height); play(g, p.o, p.u, p.base, w, n, j => a % 1 * 1.35 - j * .05, T); } }; life = requestAnimationFrame(go);
  }
  return { start, stop, shot, over, still, alive };
})();
