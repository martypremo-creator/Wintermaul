// Rimewall rules engine. No drawing or page code in here, so it also runs in Node for balance tests.
const Sim = (() => {
  const W = 20, H = 11, MID = 5, MAXLV = 6, PAY = 15, DEEP = 660;
  const LV = [0, 1, 2.1, 4.4, 9.3, 19.5, 41];          // damage by tower level
  const UP = [0, 1, 2.1, 4.4, 9.2, 19];                // upgrade cost, as a multiple of base cost

  // fx: bolt, lob, nova, beam, chain. air: 0 ground only, 1 both. am: damage multiplier against fliers.
  const FACTIONS = [
    { id: 'hearth', name: 'Hearthguard', blurb: 'Fire and stone. Short, brutal burns and one very big beam.', towers: [
      { n: 'Bolt tower', cost: 10, dmg: 8, cd: 1, r: 2.6, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler.' },
      { n: 'Brazier', cost: 35, dmg: 11, cd: .8, r: 1.8, fx: 'nova', air: 0, d: 'Burns every ground creep beside it.' },
      { n: 'Ember mortar', cost: 60, dmg: 26, cd: 2, r: 4, fx: 'lob', air: 0, splash: 1.2, d: 'Long range blast. Cannot hit fliers.' },
      { n: 'Skyhook', cost: 50, dmg: 14, cd: 1, r: 4.2, fx: 'bolt', air: 1, am: 3, d: 'Triple damage to fliers.' },
      { n: 'Sun lens', cost: 140, dmg: 155, cd: 1.6, r: 3.6, fx: 'beam', air: 1, pierce: 1, d: 'Heavy beam that ignores armour.' }] },
    { id: 'rime', name: 'Rimeborn', blurb: 'Ice and patience. Slows and freezes keep creeps in your maze.', towers: [
      { n: 'Shard spitter', cost: 10, dmg: 8.5, cd: 1, r: 2.7, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler.' },
      { n: 'Frost spire', cost: 35, dmg: 10, cd: 1.2, r: 2.6, fx: 'lob', air: 1, splash: 1, slow: .4, st: 2, d: 'Slows a small group by 40%.' },
      { n: 'Hailcaller', cost: 60, dmg: 23, cd: 1.6, r: 3.2, fx: 'lob', air: 1, splash: 1.3, d: 'Area damage that also reaches fliers.' },
      { n: 'Icicle ballista', cost: 50, dmg: 14, cd: 1, r: 4.2, fx: 'bolt', air: 1, am: 3, d: 'Triple damage to fliers.' },
      { n: 'Glacier heart', cost: 140, dmg: 80, cd: 2.2, r: 2.3, fx: 'nova', air: 1, stun: .5, d: 'Hits everything near it and freezes briefly.' }] },
    { id: 'grave', name: 'Gravebound', blurb: 'Rot and dread. Curses make every other tower hit harder.', towers: [
      { n: 'Bone thrower', cost: 10, dmg: 8, cd: 1, r: 2.6, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler.' },
      { n: 'Plague well', cost: 35, dmg: 4, cd: .9, r: 2.6, fx: 'bolt', air: 1, poison: 13, pierce: 1, spread: 1, d: 'Poison for 4 seconds. Picks fresh targets.' },
      { n: 'Wailing post', cost: 60, dmg: 15, cd: 1.5, r: 2.4, fx: 'nova', air: 1, shred: .25, d: 'Cursed creeps take 25% more damage.' },
      { n: 'Crow roost', cost: 50, dmg: 7, cd: 1, r: 3.8, fx: 'bolt', air: 1, am: 2.5, multi: 3, d: 'Three crows at once. Deadly to fliers.' },
      { n: 'Reaper obelisk', cost: 140, dmg: 125, cd: 1.6, r: 3.4, fx: 'beam', air: 1, exec: 2, d: 'Double damage below 40% health.' }] },
    { id: 'wild', name: 'Wildwood', blurb: 'Thorn and storm. Roots, lightning and oaks that lift their neighbours.', towers: [
      { n: 'Thorn post', cost: 10, dmg: 8, cd: 1, r: 2.6, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler.' },
      { n: 'Root snare', cost: 35, dmg: 8, cd: .8, r: 2.8, fx: 'bolt', air: 0, slow: .55, st: 1.6, spread: 1, d: 'Slows one ground creep by 55%.' },
      { n: 'Storm totem', cost: 60, dmg: 24, cd: 1.5, r: 3, fx: 'chain', air: 1, multi: 4, d: 'Lightning that jumps to four creeps.' },
      { n: 'Hornet hive', cost: 50, dmg: 7, cd: 1, r: 3.8, fx: 'bolt', air: 1, am: 2.5, multi: 3, d: 'Three hornets at once. Deadly to fliers.' },
      { n: 'Elder oak', cost: 140, dmg: 72, cd: 1.5, r: 3, fx: 'lob', air: 0, splash: .9, buff: .25, d: 'Towers within 2 tiles deal 25% more.' }] }];

  const SENDS = [
    { n: 'Frost rats', c: 4, cost: 12, hp: 26, sp: 1.9, inc: 1, at: 0, d: 'Cheap swarm' },
    { n: 'Snow wolves', c: 3, cost: 25, hp: 66, sp: 2.7, inc: 2, at: 45, d: 'Very fast' },
    { n: 'Raiders', c: 3, cost: 50, hp: 185, sp: 1.6, inc: 4, at: 90, d: 'Sturdy' },
    { n: 'Ice bats', c: 4, cost: 70, hp: 58, sp: 1.7, inc: 5, at: 150, air: 1, d: 'Fly over mazes' },
    { n: 'Brutes', c: 2, cost: 125, hp: 800, sp: 1.3, arm: .4, inc: 9, at: 210, d: 'Armoured' },
    { n: 'Shades', c: 3, cost: 200, hp: 900, sp: 2, free: 1, inc: 13, at: 285, d: 'Cannot be slowed' },
    { n: 'Bone shamans', c: 2, cost: 320, hp: 2200, sp: 1.5, heal: 1, inc: 20, at: 360, d: 'Heal others' },
    { n: 'Wyverns', c: 2, cost: 450, hp: 1000, sp: 1.6, air: 1, inc: 26, at: 440, d: 'Tough fliers' },
    { n: 'Stone golem', c: 1, cost: 750, hp: 15500, sp: 1.1, arm: .5, inc: 40, at: 530, life: 3, d: 'Costs 3 lives' },
    { n: 'Colossus', c: 1, cost: 1600, hp: 46000, sp: 1, arm: .3, inc: 76, at: 660, life: 8, d: 'Costs 8 lives' }];

  const DIFF = {
    easy: { name: 'Gentle', think: 2.6, eco: .72, skill: .6 },
    normal: { name: 'Fair', think: 1.4, eco: .9, skill: .85 },
    hard: { name: 'Hard', think: .7, eco: 1, skill: 1 },
    brutal: { name: 'Brutal', think: .4, eco: 1.3, skill: 1.1 } };
  const NAMES = ['Osgrim', 'Velka', 'Tormund', 'Isaura', 'Brannoch', 'Signy'];
  const STOCK = 6, RESTOCK = 3.5, WAVES = 30;

  const rnd = S => { let t = S.seed = (S.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const typ = (p, t) => FACTIONS[p.fac].towers[t.k];
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  // Distance to the exit from every tile; -1 where blocked or cut off.
  function flow(grid, bx = -1, by = -1) {
    const D = new Array(W * H).fill(Infinity), q = [MID * W + W - 1];
    const wall = (x, y) => x < 0 || y < 0 || x >= W || y >= H || grid[y * W + x] || (x === bx && y === by);
    D[q[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const c = q[i], x = c % W, y = (c - x) / W;
      for (const [dx, dy] of NB) {
        const nx = x + dx, ny = y + dy;
        if (wall(nx, ny) || (dx && dy && (wall(x + dx, y) || wall(x, y + dy)))) continue;
        const d = D[c] + (dx && dy ? 1.4142 : 1), n = ny * W + nx;
        if (d < D[n] - 1e-6) { D[n] = d; q.push(n); }
      }
    }
    return D;
  }
  function next(D, grid, x, y) {
    let best = D[y * W + x], r = [x, y];
    for (const [dx, dy] of NB) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (dx && dy && (grid[y * W + nx] || grid[ny * W + x])) continue;
      const d = D[ny * W + nx] + (dx && dy ? 1.4142 : 1);
      if (D[ny * W + nx] < Infinity && d <= D[y * W + x] + 1e-3 && D[ny * W + nx] < best) { best = D[ny * W + nx]; r = [nx, ny]; }
    }
    return r;
  }
  function route(grid, bx, by) {
    const D = flow(grid, bx, by);
    if (D[MID * W] === Infinity) return null;
    const g = grid.slice(); if (bx >= 0) g[by * W + bx] = -1;
    const out = [[0, MID]]; let [x, y] = out[0];
    for (let i = 0; i < 400 && !(x === W - 1 && y === MID); i++) { [x, y] = next(D, g, x, y); out.push([x, y]); }
    return out;
  }

  function create(o) {
    const S = { v: 1, mode: o.mode, diff: o.diff, t: 0, seed: o.seed || 1, nid: 1, P: [], lives: [0, 0], max: [0, 0], over: null, pay: 0, wave: 0, nextWave: 25, log: [] };
    const per = o.mode === 'solo' ? 1 : +o.mode, teams = o.mode === 'solo' ? 1 : 2;
    const facs = [0, 1, 2, 3].sort(() => rnd(S) - .5);
    for (let tm = 0; tm < teams; tm++) for (let i = 0; i < per; i++) {
      const id = S.P.length, human = id === 0 && !o.demo;
      const P = { id, team: tm, human, name: human ? 'You' : NAMES[id], fac: id === 0 && o.fac != null ? o.fac : facs[id % 4], gold: 130, inc: 24, target: 0,
        stock: SENDS.map(() => 3), rest: SENDS.map(() => 0), grid: new Array(W * H).fill(0), towers: [], creeps: [], shots: [], fx: [], leaks: 0, kills: 0, sent: 0, worth: 0, recent: 0 };
      if (!human) P.ai = { cd: rnd(S), flip: rnd(S) < .5 ? 1 : 0, press: 0, airp: 0, save: 0, style: rnd(S), push: 90 + rnd(S) * 60 };
      S.P.push(P);
    }
    for (const p of S.P) p.target = (S.P.find(q => q.team !== p.team) || p).id;
    for (let i = 0; i < teams; i++) S.lives[i] = S.max[i] = o.mode === 'solo' ? 20 : 20 + 20 * per;
    S.P.forEach(refresh);
    return S;
  }
  function refresh(p) {
    p.D = flow(p.grid);
    for (const t of p.towers) {
      t.b = 0;
      for (const u of p.towers) if (u !== t && typ(p, u).buff && Math.hypot(u.x - t.x, u.y - t.y) <= 2.01) t.b = typ(p, u).buff;
    }
    for (const c of p.creeps) if (!SENDS[c.k].air) { const n = next(p.D, p.grid, c.cx, c.cy); c.nx = n[0]; c.ny = n[1]; }
  }
  // Returns '' when the tile is legal, or the reason it is not.
  function why(p, x, y) {
    if (x < 1 || y < 0 || x > W - 2 || y >= H) return 'Gates must stay clear';
    if (p.grid[y * W + x]) return 'Tile is taken';
    for (const c of p.creeps) if (!SENDS[c.k].air && ((c.cx === x && c.cy === y) || (c.nx === x && c.ny === y))) return 'A creep is in the way';
    const D = flow(p.grid, x, y);
    if (D[MID * W] === Infinity) return 'That would seal the path';
    for (const c of p.creeps) if (!SENDS[c.k].air && D[c.cy * W + c.cx] === Infinity) return 'That would trap a creep';
    return '';
  }
  function build(S, p, k, x, y) {
    const T = FACTIONS[p.fac].towers[k];
    if (p.gold < T.cost) return 'Not enough gold';
    const e = why(p, x, y); if (e) return e;
    const t = { id: S.nid++, x, y, k, lv: 1, cd: 0, md: 0, spent: T.cost, dealt: 0, b: 0 };
    p.gold -= T.cost; p.worth += T.cost; p.towers.push(t); p.grid[y * W + x] = t.id; refresh(p); return '';
  }
  const upCost = (p, t) => t.lv >= MAXLV ? 0 : Math.round(typ(p, t).cost * UP[t.lv]);
  function upgrade(p, t) {
    const c = upCost(p, t); if (!c) return 'Fully upgraded'; if (p.gold < c) return 'Not enough gold';
    p.gold -= c; t.spent += c; p.worth += c; t.lv++; return '';
  }
  const refund = t => Math.floor(t.spent * .75);
  function sell(p, t) { p.gold += refund(t); p.worth -= t.spent; p.towers.splice(p.towers.indexOf(t), 1); p.grid[t.y * W + t.x] = 0; refresh(p); }
  function spawn(S, p, k, n, mul, bounty) {
    const s = SENDS[k];
    for (let i = 0; i < n; i++) p.creeps.push({ id: S.nid++, k, hp: s.hp * mul, mx: s.hp * mul, x: -.6 - i * .55, y: MID, px: -1, py: MID, cx: 0, cy: MID, nx: 0, ny: MID, oy: s.air ? (rnd(S) - .5) * 3 : (rnd(S) - .5) * .3, sl: 0, sf: 0, po: 0, pt: 0, sh: 0, fz: 0, fi: 0, b: bounty, w: rnd(S) * 6 });
  }
  const hpMul = S => S.t < DEEP ? 1 : Math.pow(1.25, (S.t - DEEP) / 60);
  function send(S, p, k) {
    const s = SENDS[k], q = S.P[p.target];
    if (S.mode === 'solo') return 'No rivals here';
    if (S.t < s.at) return 'Not unlocked yet';
    if (p.stock[k] < 1) return 'Restocking';
    if (p.gold < s.cost) return 'Not enough gold';
    p.gold -= s.cost; p.inc += s.inc; p.stock[k]--; p.sent += s.cost; q.recent += s.cost;
    spawn(S, q, k, s.c, hpMul(S), Math.max(1, Math.round(s.cost * .2 / s.c))); return '';
  }
  function waveInfo(n) {
    const boss = n % 10 === 0, k = boss ? (n === 30 ? 9 : 8) : [0, 1, 2, 3, 4, 0, 5, 7, 6][(n - 1) % 10];
    const total = 95 * Math.pow(1.265, n - 1) * (SENDS[k].air ? .2 : 1) * (boss ? 1.1 : 1) * (SENDS[k].arm ? .7 : 1);
    const c = boss ? 1 : [12, 9, 8, 8, 5, 8, 7, 5, 6, 1][k];
    return { k, c, mul: total / c / SENDS[k].hp };
  }
  function callWave(S) {
    if (S.wave >= WAVES) return;
    const early = S.wave ? Math.ceil(Math.max(0, S.nextWave)) : 0, p = S.P[0];
    S.wave++; p.gold += early * (1 + Math.floor(S.wave / 3));
    const w = waveInfo(S.wave), pool = 18 + 7 * S.wave;
    spawn(S, p, w.k, w.c, w.mul, Math.max(1, Math.round(pool / w.c)));
    p.inc += 3 + Math.floor(S.wave * 1.6); S.nextWave = 32;
  }

  function hurt(p, c, d, T, t) {
    const s = SENDS[c.k];
    if (s.arm && !T.pierce) d *= 1 - s.arm;
    if (s.air && T.am) d *= T.am;
    if (c.sh > 0) d *= 1.25;
    if (T.exec && c.hp < c.mx * .4) d *= T.exec;
    c.hp -= d; if (t) t.dealt += Math.min(d, Math.max(0, c.hp + d));
    if (T.slow && !s.free) { c.sl = T.st; c.sf = Math.max(c.sl > 0 ? c.sf : 0, T.slow); }
    if (T.poison && t) { c.po = Math.max(c.pt > 0 ? c.po : 0, T.poison * LV[t.lv] * (1 + t.b)); c.pt = 4; }
    if (T.shred) c.sh = 3;
    if (T.stun && c.fi <= 0) { c.fz = T.stun; c.fi = 2.5; }
  }
  const fx = (p, f) => { if (p.fx.length < 90) p.fx.push(f); };
  function area(p, x, y, r, d, T, t) { for (const c of p.creeps) if (c.hp > 0 && c.x > -.5 && (T.air || !SENDS[c.k].air) && Math.hypot(c.x - x, c.y - y) <= r) hurt(p, c, d, T, t); }
  function fire(p, t, T) {
    const r = T.r + (t.lv - 1) * .08, d = T.dmg * LV[t.lv] * (1 + t.b), list = [];
    for (const c of p.creeps) {
      if (c.hp <= 0 || c.x < -.4 || (!T.air && SENDS[c.k].air)) continue;
      const q = Math.hypot(c.x - t.x, c.y - t.y); if (q > r) continue;
      let v = c.rem;
      if (t.md === 1) v = -c.hp; else if (t.md === 2) v = q;
      if (T.spread && !t.md) v += (T.poison ? c.pt : c.sl) > .5 || (T.slow && SENDS[c.k].free) ? 500 : 0;
      if (T.am && SENDS[c.k].air) v -= 1e6;
      list.push([v, c]);
    }
    if (!list.length) return false;
    list.sort((a, b) => a[0] - b[0]);
    const c = list[0][1]; t.an = Math.atan2(c.y - t.y, c.x - t.x);
    if (T.fx === 'nova') { area(p, t.x, t.y, r, d, T, t); fx(p, { f: 'nova', x: t.x, y: t.y, r, k: t.k, l: .35, m: .35 }); }
    else if (T.fx === 'beam') { hurt(p, c, d, T, t); fx(p, { f: 'beam', x: t.x, y: t.y, a: c.x, b: c.y, l: .28, m: .28 }); }
    else if (T.fx === 'chain') {
      let from = t, cur = c, m = d; const hit = new Set();
      for (let i = 0; i < T.multi && cur; i++) {
        hurt(p, cur, m, T, t); hit.add(cur.id); fx(p, { f: 'chain', x: from.x, y: from.y, a: cur.x, b: cur.y, l: .22, m: .22 });
        from = cur; m *= .8; let bd = 2.2, nx = null;
        for (const q of p.creeps) if (q.hp > 0 && q.x > -.4 && !hit.has(q.id)) { const e = Math.hypot(q.x - from.x, q.y - from.y); if (e < bd) { bd = e; nx = q; } }
        cur = nx;
      }
    } else for (let i = 0; i < Math.min(T.multi || 1, list.length); i++) { const q = list[i][1]; p.shots.push({ x: t.x, y: t.y, a: q.x, b: q.y, to: q.id, t: t.id, k: t.k, d }); }
    return true;
  }

  function lane(S, p, dt) {
    const byId = new Map();
    for (const c of p.creeps) {
      const s = SENDS[c.k]; byId.set(c.id, c); c.px = c.x; c.py = c.y;
      if (c.pt > 0) { c.pt -= dt; c.hp -= c.po * dt * (c.sh > 0 ? 1.25 : 1); }
      c.sl -= dt; c.sh -= dt; c.fi -= dt;
      if (s.heal) { c.w += dt; if (c.w > 2) { c.w = 0; for (const q of p.creeps) if (q.hp > 0 && Math.hypot(q.x - c.x, q.y - c.y) < 2) q.hp = Math.min(q.mx, q.hp + q.mx * .04); fx(p, { f: 'heal', x: c.x, y: c.y, r: 2, l: .5, m: .5 }); } }
      if (c.fz > 0) { c.fz -= dt; continue; }
      let step = s.sp * (c.sl > 0 && !s.free ? 1 - c.sf : 1) * dt;
      if (c.x < 0 || s.air) {
        c.x += step; if (s.air) { const e = Math.min(1, Math.max(0, c.x / 3), Math.max(0, (W - 1 - c.x) / 3)); c.y = MID + c.oy * e; c.rem = W - 1 - c.x; } else c.rem = 999 - c.x;
        if (!s.air && c.x >= 0) { c.x = 0; const n = next(p.D, p.grid, 0, MID); c.nx = n[0]; c.ny = n[1]; }
        continue;
      }
      while (step > 0) {
        const dx = c.nx - c.x, dy = c.ny - c.y, l = Math.hypot(dx, dy);
        if (l > step) { c.x += dx / l * step; c.y += dy / l * step; break; }
        c.x = c.cx = c.nx; c.y = c.cy = c.ny; step -= l;
        if (c.cx === W - 1 && c.cy === MID) break;
        const n = next(p.D, p.grid, c.cx, c.cy); c.nx = n[0]; c.ny = n[1];
      }
      c.rem = p.D[c.ny * W + c.nx] + Math.hypot(c.nx - c.x, c.ny - c.y);
    }
    for (const t of p.towers) { t.cd -= dt; if (t.cd <= 0) { const T = typ(p, t); t.cd = fire(p, t, T) ? T.cd : .1; } }
    p.shots = p.shots.filter(s => {
      const c = byId.get(s.to); if (c && c.hp > 0) { s.a = c.x; s.b = c.y; }
      const dx = s.a - s.x, dy = s.b - s.y, l = Math.hypot(dx, dy), T = FACTIONS[p.fac].towers[s.k], v = (T.fx === 'lob' ? 7 : 11) * dt;
      if (l > v) { s.x += dx / l * v; s.y += dy / l * v; return true; }
      const t = p.towers.find(t => t.id === s.t) || { lv: 1, b: 0, dealt: 0 };
      if (T.splash) { area(p, s.a, s.b, T.splash, s.d, T, t); fx(p, { f: 'boom', x: s.a, y: s.b, r: T.splash, l: .3, m: .3 }); }
      else if (c && c.hp > 0) hurt(p, c, s.d, T, t);
      return false;
    });
    p.creeps = p.creeps.filter(c => {
      if (c.hp <= 0) { p.gold += c.b; p.kills++; fx(p, { f: 'die', x: c.x, y: c.y, k: c.k, g: c.b, l: .7, m: .7 }); return false; }
      if (c.x >= W - 1 - .02 && (SENDS[c.k].air || c.cy === MID)) {
        const n = SENDS[c.k].life || 1; S.lives[p.team] = Math.max(0, S.lives[p.team] - n); p.leaks += n;
        fx(p, { f: 'leak', x: W - 1, y: MID, g: n, l: 1, m: 1 }); if (p.ai) { p.ai.press = 1; if (SENDS[c.k].air) p.ai.airp = 1; } return false;
      }
      return true;
    });
    p.fx = p.fx.filter(f => (f.l -= dt) > 0);
    p.recent *= Math.pow(.5, dt / 45);
  }

  // ---- rivals and allies ----
  const WALLS = [3, 4, 2, 5, 1, 6, 0, 7];
  function plan(p) {
    const out = [];
    for (const w of WALLS) { const gap = (w + p.ai.flip) % 2 ? 0 : H - 1; for (let i = 0; i < H; i++) { const y = gap ? i : H - 1 - i; if (y !== gap) out.push([2 + 2 * w, y]); } }
    return out;
  }
  function defend(S, p) {
    const a = p.ai, cnt = [0, 0, 0, 0, 0]; for (const t of p.towers) cnt[t.k]++;
    const n = p.towers.length, tw = FACTIONS[p.fac].towers;
    // Swap a filler tower on a good tile for a specialist.
    const want = [0, n / 9, n / 7, n / 14 + (S.t > 100 ? 1 : 0) + a.airp * 3, S.t > 240 ? n / 9 : 0];
    let k = 0; for (const i of [3, 4, 2, 1]) if (n >= 9 && cnt[i] < Math.floor(want[i])) { k = i; break; }
    if (k) {
      if (p.gold < tw[k].cost) return 'wait';
      const c = p.towers.filter(t => t.k === 0 && t.lv < 3).sort((u, v) => (Math.abs(u.y - MID) + Math.abs(u.x - 9) * .3) - (Math.abs(v.y - MID) + Math.abs(v.x - 9) * .3));
      if (c.length) { const t = c[Math.floor(rnd(S) * Math.min(4, c.length))]; sell(p, t); if (build(S, p, k, t.x, t.y)) build(S, p, 0, t.x, t.y); return 'ok'; }
    }
    const spot = plan(p).find(([x, y]) => !p.grid[y * W + x]);
    const avg = n ? p.worth / n : 0;
    if (spot && (n < 40 || avg > 20 + (n - 40) * .5)) { if (p.gold < 10) return 'wait'; for (const [x, y] of plan(p)) if (!p.grid[y * W + x] && !build(S, p, 0, x, y)) return 'ok'; }
    let best = null, bv = 0;
    for (const t of p.towers) { const c = upCost(p, t); if (!c) continue; const v = (1.6 - Math.abs(t.y - MID) * .05 - Math.abs(t.x - 9) * .03) * (t.k ? 1.5 : 1) * (t.k === 3 ? .7 + a.airp : 1) / Math.pow(c, .6); if (v > bv) { bv = v; best = t; } }
    if (!best) return 'none';
    return upgrade(p, best) ? 'wait' : 'ok';
  }
  function think(S, p) {
    const a = p.ai, D = DIFF[p.team === 0 && S.P[0].human ? 'normal' : S.diff];
    a.press *= .93; a.airp *= .985;
    const full = p.D[MID * W];
    for (const c of p.creeps) { const g = SENDS[c.k].air ? c.x / W : 1 - Math.min(1, c.rem / full); if (g > .55) { a.press = Math.max(a.press, g); if (SENDS[c.k].air) a.airp = Math.max(a.airp, g); } }
    const need = (90 + S.t * .5 + p.recent * 1.9) * D.skill;
    for (let i = 0; i < 6; i++) {
      if (p.worth < need || a.press > .6) { if (defend(S, p) !== 'ok') return; continue; }
      if (S.mode === 'solo') { if (defend(S, p) !== 'ok') return; continue; }
      const foes = S.P.filter(q => q.team !== p.team);
      // Spread the pressure early on; later, sometimes gang up on whoever is leaking.
      if (rnd(S) < .25) p.target = (S.t > 300 && rnd(S) < .3 ? foes.slice().sort((x, y) => (y.leaks - y.worth / 400) - (x.leaks - x.worth / 400))[0] : foes.slice().sort((x, y) => x.recent - y.recent)[0]).id;
      // Between pushes buy steady income; when a push is due, save up and dump everything at once.
      const pushing = S.t > a.push;
      if (pushing && p.gold < p.inc * (1.2 + a.style) && S.t < a.push + 40) return;
      let k = -1; for (let j = SENDS.length - 1; j >= 0; j--) if (S.t >= SENDS[j].at && p.stock[j] >= 1 && p.gold >= SENDS[j].cost) { k = j; break; }
      if (pushing && S.t > a.push + 48) a.push = S.t + 70 + rnd(S) * 60;
      if (k < 0 || (!pushing && rnd(S) < .35)) { if (p.gold > p.inc * .8 && defend(S, p) === 'ok') continue; return; }
      if (!pushing && k > 0 && rnd(S) < .3) k--;
      if (send(S, p, k)) return;
    }
  }

  function step(S, dt) {
    if (S.over) return; S.t += dt; S.pay += dt;
    if (S.pay >= PAY) { S.pay -= PAY; for (const p of S.P) p.gold += Math.round(p.inc * (p.ai && !(p.team === 0 && S.P[0].human) ? DIFF[S.diff].eco : p.ai ? .9 : 1)); S.paid = S.t; }
    if (S.mode === 'solo') { if (S.wave < WAVES) { S.nextWave -= dt; if (S.nextWave <= 0) callWave(S); } }
    for (const p of S.P) {
      for (let i = 0; i < SENDS.length; i++) if (S.t >= SENDS[i].at && p.stock[i] < STOCK) { p.rest[i] += dt; if (p.rest[i] >= RESTOCK) { p.rest[i] = 0; p.stock[i]++; } }
      if (p.ai) { p.ai.cd -= dt; if (p.ai.cd <= 0) { p.ai.cd = DIFF[p.team === 0 && S.P[0].human ? 'normal' : S.diff].think * (.7 + rnd(S) * .6); think(S, p); } }
      lane(S, p, dt);
    }
    if (S.lives[0] <= 0) S.over = { win: 1 };
    else if (S.mode !== 'solo' && S.lives[1] <= 0) S.over = { win: 0 };
    else if (S.mode === 'solo' && S.wave >= WAVES && !S.P[0].creeps.length) S.over = { win: 0 };
  }
  const save = S => JSON.stringify(S, (k, v) => k === 'D' || k === 'fx' ? undefined : v);
  function load(txt) { const S = JSON.parse(txt); if (S.v !== 1) return null; for (const p of S.P) { p.fx = []; refresh(p); } return S; }
  return { W, H, MID, MAXLV, PAY, DEEP, LV, FACTIONS, SENDS, DIFF, STOCK, WAVES, create, step, build, why, sell, refund, upgrade, upCost, send, route, waveInfo, callWave, typ, save, load, hpMul };
})();
if (typeof module !== 'undefined') module.exports = Sim;
