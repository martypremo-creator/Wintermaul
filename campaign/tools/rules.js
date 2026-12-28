// Not a program by itself: tools/build.js puts this text into sim.js, where S, M, W, H, CREEPS, fx, pay and the rest are.
  // ---- the hero (S.o.camp.hero: { w: who, lv: level, sk: { skill: 1 }, c: how cold }) ----
  // Joren and Wren hurt creeps by a share of full health, so they matter as much in the last level as in the first.
  // They walk straight over walls, stand on open ground, and hold up ground creeps that come close.
  const stand = (S, x, y) => { let b = null, bd = 1e9; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (ROCK[j * W + i] && ROCK[j * W + i] < 3 || S.grid[j * W + i]) continue; const d = Math.hypot(i - x, j - y); if (d < bd) { bd = d; b = [i, j]; } } return b || [x, y]; };
  function strike(S, c, part) { const h = S.hero, s = CREEPS[c.k], d = c.mx * part * (s.boss ? h.sk.slayer ? .6 : .2 : 1), real = Math.min(d, Math.max(0, c.hp)); if (c.hp <= 0) return; c.hp -= d; c.by = S.me; h.dealt += real; S.P[S.me].dealt += real; if (c.hp <= 0) h.kills++; if (h.sk.brand && !s.boss) { c.po = Math.max(c.pt > 0 ? c.po : 0, c.mx * .02); c.pt = 3; } if (h.sk.pin && !s.free) { c.sf = Math.max(c.sl > 0 ? c.sf : 0, s.boss ? .15 : .3); c.sl = 1.5; } }
  function lead(S, dt) {
    const h = S.hero; if (!h) return; h.T += dt; h.px = h.x; h.py = h.y; const wren = h.w === 'wren', sk = h.sk;
    if (h.dn > 0) { h.dn -= dt; if (h.dn <= 0) { h.dn = 0; h.hp = 1; fx(S, { f: 'rise', x: h.x, y: h.y, r: 1.5, l: .6, m: .6 }, 1); } return; }
    if (S.grid[h.ty * W + h.tx]) [h.tx, h.ty] = stand(S, h.tx, h.ty); // somebody built where they stood
    const dx = h.tx - h.x, dy = h.ty - h.y, l = Math.hypot(dx, dy), v = 4.2 * dt; h.go = l > .01 ? 1 : 0; h.up = h.go && S.grid[Math.round(h.y) * W + Math.round(h.x)] ? 1 : 0;
    if (h.go) { if (l <= v) { h.x = h.tx; h.y = h.ty; } else { h.x += dx / l * v; h.y += dy / l * v; } h.at = null; return; }
    const by = S.creeps.filter(c => c.hp > 0 && !c.ug && Math.hypot(c.x - h.x, c.y - h.y) <= 7).map(c => [Math.hypot(c.x - h.x, c.y - h.y), c]).sort((a, b) => a[0] - b[0] || a[1].id - b[1].id), foot = by.filter(q => !CREEPS[q[1].k].air);
    // Held: a creep stands and fights for a while, then shoves past. A boss is held half as long.
    const most = (wren ? 1 : h.lv < 4 ? 1 : 2) + (sk.wall ? 2 : 0), long = (wren ? 1 : h.lv < 4 ? 1.5 : 3) + (sk.wall ? 1 : 0); let n = 0, pain = 0;
    for (const [d, c] of foot) { if (d > 1.05 || n >= most) break; const s = CREEPS[c.k]; if ((c.hd || 0) >= long * (s.boss || s.free ? .5 : 1)) continue; c.hd = (c.hd || 0) + dt; c.hh = S.n; n++; pain += s.boss ? .16 : .05; }
    h.hp = pain ? h.hp - pain / (1 + .12 * (h.lv - 1)) * dt : Math.min(1, h.hp + (sk.wind ? .12 : .05) * dt);
    if (h.hp <= 0) { h.hp = 0; h.dn = h.rest; h.at = null; fx(S, { f: 'down', x: h.x, y: h.y, l: 1, m: 1 }, 1); return; }
    h.cd -= dt; h.cd2 -= dt; const rate = wren ? .07 + .012 * (h.lv - 1) : .1 + .02 * (h.lv - 1) + (sk.oath ? .04 : 0);
    if (h.cd <= 0) {
      const list = by.filter(q => q[0] <= h.r).map(q => q[1]); if (wren) list.sort((a, b) => a.rem - b.rem || a.id - b.id);
      if (list.length) { h.cd = .8; h.sw = h.T; h.at = [list[0].x, list[0].y]; const many = sk.sweep || sk.split ? 3 : 1; list.slice(0, many).forEach((c, i) => { if (wren) fx(S, { f: 'dart', x: h.x, y: h.y, a: c.x, b: c.y, l: .22, m: .22 }); strike(S, c, rate * .8 * (i ? .35 : 1)); }); if (!wren) fx(S, { f: 'hew', x: (h.x + list[0].x) / 2, y: (h.y + list[0].y) / 2, l: .25, m: .25 }); }
      else h.cd = .1;
    }
    if (h.cd2 <= 0) {
      const far = sk.throw && (by.find(q => CREEPS[q[1].k].air && q[0] <= 5) || by.find(q => q[0] > h.r && q[0] <= 5));
      if (far) { h.cd2 = 2; h.sw = h.T; h.at = [far[1].x, far[1].y]; fx(S, { f: 'dart', axe: 1, x: h.x, y: h.y, a: far[1].x, b: far[1].y, l: .3, m: .3 }); strike(S, far[1], .22); }
      else if (sk.slam && foot.filter(q => q[0] <= 2.2).length > 1) { h.cd2 = 9; h.sw = h.T; for (const [d, c] of foot) if (d <= 2.2) { c.fz = Math.max(c.fz, CREEPS[c.k].boss || CREEPS[c.k].free ? .7 : 1.6); strike(S, c, .05); } fx(S, { f: 'slam', x: h.x, y: h.y, r: 2.4, l: .5, m: .5 }, 1); }
      else if (sk.volley && by.some(q => q[0] <= h.r)) { const c = by.find(q => q[0] <= h.r)[1]; h.cd2 = 8; h.sw = h.T; for (const q of S.creeps) if (q.hp > 0 && Math.hypot(q.x - c.x, q.y - c.y) <= 2.5) strike(S, q, .07); fx(S, { f: 'volley', x: c.x, y: c.y, r: 2.5, l: .6, m: .6 }, 1); }
    }
  }
  const horn = (S, t) => (S.hero && S.hero.sk.horn && !S.hero.dn && Math.hypot(S.hero.x - t.x, S.hero.y - t.y) <= 3 ? 1.35 : 1) * (S.pyre ? 1 + PYRE * S.pyre : 1);
  // ---- things to walk up to (M.spots: { id, x, y, need: seconds beside it, from: level, till: level }) ----
  const PYRE = .25, told = (S, s, ev) => fx(S, { f: 'spot', id: s.id, ev, j: S.spots.indexOf(s), x: s.x, y: s.y, l: .8, m: .8 }, 1);
  // A hero who was sent to one of them counts as beside it, also when towers keep them a little further off.
  const nearest = s => [Math.max(0, Math.min(W - 1, Math.round(s.x))), Math.max(0, Math.min(H - 1, Math.round(s.y)))];
  const beside = (S, s) => { const h = S.hero; return !!h && !h.dn && !h.go && (h.sp === S.spots.indexOf(s) || Math.hypot(h.x - s.x, h.y - s.y) <= 2.6); };
  function work(S, dt) {
    if (S.allies) for (const a of S.allies) { a.cd -= dt; if (a.cd > 0) continue; const c = S.creeps.filter(c => c.hp > 0 && Math.hypot(c.x - a.x, c.y - a.y) <= 7).sort((p, q) => p.rem - q.rem || p.id - q.id)[0]; if (!c) { a.cd = .2; continue; } a.cd = 1; a.sw = S.t; a.f = c.x >= a.x ? 1 : -1; const d = c.mx * (CREEPS[c.k].boss ? .012 : .06), real = Math.min(d, Math.max(0, c.hp)); c.hp -= d; c.by = S.me; S.P[S.me].dealt += real; fx(S, { f: 'dart', x: a.x, y: a.y, a: c.x, b: c.y, l: .25, m: .25 }); }
    if (S.spots) for (const s of S.spots) {
      if (s.id === 'pyre') { s.st = Math.max(0, s.st - dt / 150); S.pyre = s.st; if (s.st <= .3 && !s.low) { s.low = 1; told(S, s, 'low'); } }
      if (s.id === 'bell' && s.st && S.t >= s.till_) s.st = 0;
      if (s.done || S.level < (s.from || 0)) continue; if (s.from && !s.seen) { s.seen = 1; told(S, s, 'seen'); }
      if (s.till && S.level > s.till) { s.done = 1; s.st = 1; told(S, s, 'lost'); continue; }
      const near = beside(S, s) && !(s.cd > S.t);
      if (s.id === 'bricks') { // while somebody leans on the bricked door, what is behind it waits
        if (s.l !== S.level) { s.l = S.level; s.left = 14; } if (S.level >= 3 && !s.st) { s.st = 1; told(S, s, 'crack'); } const due = S.queue.some(q => q.i === 1 && q.t <= S.t + .5), hold = near && s.left > 0 && due; if (S.level >= 4 && S.queue.some(q => q.i === 1 && q.t <= S.t) && s.st < 2) { s.st = 2; told(S, s, 'open'); }
        s.on = hold ? 1 : 0; if (hold) { s.left -= dt; s.p = s.left / 14; for (const q of S.queue) if (q.i === 1) q.t += dt; if (!s.said) { s.said = 1; told(S, s, 'lean'); } } continue; }
      if (s.id === 'lantern') { s.on = 0; continue; }
      if (s.id === 'winch' && s.st) continue; if (s.id === 'stone' && s.st) continue; if (s.id === 'pyre' && s.st > .85) { s.p = 0; continue; }
      if (!near) { s.p = Math.max(0, s.p - dt / s.need); continue; } s.p += dt / s.need; if (s.p < 1) continue; s.p = 0;
      if (s.id === 'cage') { s.done = 1; s.st = 1; S.found = (S.found || 0) + 1; pay(S, S.me, 30); }
      else if (s.id === 'bell') { s.st = 1; s.till_ = S.t + 5; s.cd = S.t + 30; for (const c of S.creeps) if (CREEPS[c.k].air) { c.gd = S.t + 5; c.fz = Math.max(c.fz, 5); } }
      else if (s.id === 'sign') { s.st = s.st === 1 ? 2 : 1; s.cd = S.t + 12; S.sign = s.st; for (const c of S.creeps) if (!CREEPS[c.k].air && room(c.cx, c.cy) === 0) { c.f = s.st - 1; const n = next(S.D[c.f], S.grid, c.cx, c.cy); c.nx = n[0]; c.ny = n[1]; } for (const q of S.queue) q.f = s.st - 1; }
      else if (s.id === 'pyre') { s.st = 1; s.low = 0; }
      else if (s.id === 'winch') s.st = 1;
      else if (s.id === 'stone') s.st = 2; // the next two times he reaches for the gold, he finds nothing
      else if (s.id === 'archer') { s.done = 1; s.st = 1; (S.allies ||= []).push({ x: s.x, y: s.y, cd: 0, f: 1 }); }
      told(S, s, 'done');
    }
    // The Warden stops when Wren says his name close by. Three times.
    if (M.boss) { const c = S.creeps.find(c => c.k === 9 && !c.part), h = S.hero; if (c) { c.wd = 1; if (h && !h.dn && Math.hypot(c.x - h.x, c.y - h.y) <= 3 && !(c.hush > S.t) && (S.names || 0) < 3) { S.names = (S.names || 0) + 1; c.hush = S.t + 14; c.fz = Math.max(c.fz, 5); fx(S, { f: 'name', x: c.x, y: c.y, n: S.names, l: 1, m: 1 }, 1); } if (S.o.camp.old) recalls(S, c, dt); } }
  }
  // What the player taught Joren in part one, the Warden still knows (S.o.camp.old: { skill: 1 }): one of throw and horn, one of slam and wind.
  function recalls(S, c, dt) {
    const o = S.o.camp.old, h = S.hero, tell = k => { const first = !(S.recall ||= {})[k]; S.recall[k] = 1; fx(S, { f: 'recall', k, first, x: c.x, y: c.y, l: .8, m: .8 }, 1); }; if (c.hp <= 0) return; const up = h && !h.dn, d = up ? Math.hypot(c.x - h.x, c.y - h.y) : 99;
    c.rc = (c.rc ?? 5) - dt; if (o.horn) for (const q of S.creeps) if (q !== c && Math.hypot(q.x - c.x, q.y - c.y) <= 4) q.sl = 0;
    if (c.rc > 0 || c.fz > 0) return; if (o.horn && !S.recall?.horn) { c.rc = 6; tell('horn'); }
    else if (o.throw && d <= 6) { c.rc = 7; fx(S, { f: 'dart', axe: 1, x: c.x, y: c.y, a: h.x, b: h.y, l: .35, m: .35 }); h.hp = Math.max(.02, h.hp - .3); tell('throw'); }
    else if (o.slam && d <= 2.6) { c.rc = 9; fx(S, { f: 'slam', x: c.x, y: c.y, r: 2.6, l: .5, m: .5 }, 1); h.hp = Math.max(.02, h.hp - .2); h.cd = Math.max(h.cd, 2.5); tell('slam'); } else c.rc = .5;
  }
  // Second wind: the first time he falls, he gets up again with a quarter of his strength.
  const again = (S, c) => { if (!c.wd || c.again || !S.o.camp?.old?.wind) return false; c.again = 1; c.hp = c.mx * .25; c.fz = 2.5; (S.recall ||= {}).wind = 1; fx(S, { f: 'recall', k: 'wind', first: true, x: c.x, y: c.y, l: .8, m: .8 }, 1); return true; };
  // The King's help: everything on the field freezes and loses part of its health, and somebody gets up from the sled.
  const GIFT = { part: .4, wait: 40 };
  function gift(S) {
    const h = S.hero; if (!h || !h.gift) return 'Not yet'; if (h.dn) return 'Still getting up'; if (h.left != null && (S.dark || 0) >= h.left + 2 * (S.found || 0)) return 'Nobody is left on the sled'; if (S.t < h.cdg) return `Again in ${Math.ceil(h.cdg - S.t)} seconds`; if (!S.creeps.some(c => c.hp > 0)) return 'Nothing to turn it on';
    h.cdg = S.t + GIFT.wait; S.dark = (S.dark || 0) + 1; h.c = Math.min(1, h.c + .125); for (const c of S.creeps) { const b = CREEPS[c.k].boss, d = c.mx * GIFT.part * (b ? .33 : 1), real = Math.min(d, Math.max(0, c.hp)); c.hp -= d; c.by = S.me; h.dealt += real; S.P[S.me].dealt += real; c.fz = Math.max(c.fz, b ? 1 : 2.5); } fx(S, { f: 'gift', x: h.x, y: h.y, n: S.dark, l: 1.4, m: 1.4 }, 1); return '';
  }
  // The ward on the door: the first few that would get through are back at the gate they came in by.
  function warded(S, c) { const h = S.hero; if (!h || !h.ward || CREEPS[c.k].boss) return false; h.ward--; const s = SPAWNS[(M.paths[c.ln] || [0])[0]]; fx(S, { f: 'ward', x: c.x, y: c.y, l: 1, m: 1 }, 1); Object.assign(c, { out: 0, x: s.x, y: s.y, px: s.x, py: s.y, cx: s.x, cy: s.y, nx: s.x, ny: s.y, wp: 0, rem: 999, hd: 0, at: s.n ? SLOTS.length : s.s }); return true; }
  // ---- the ground, and what it does to a maze ----
  // ICE: how much faster feet go on it. BREAK: seconds a creep that breaks walls needs for one. It walks as if nothing were built,
  // and knocks down what is in its way: one tower in every area, then it takes the long way round like the rest. A boss never stops.
  const ICE = 1.7, BREAK = 2.4, stones = S => S.towers.filter(t => owner(S, t.o) === S.me).length;
  const breaks = (S, c) => !!M.breaks && M.breaks.includes(c.k) && !c.gh && !c.part && (CREEPS[c.k].boss || c.bk !== room(c.cx, c.cy));
  function onward(S, c) {
    c.wl = 0; if (!breaks(S, c)) return next(S.D[c.f], S.grid, c.cx, c.cy);
    const bare = BARE ||= { g: new Array(W * H).fill(0), D: null }, D = (bare.D ||= flows(bare.g))[c.f], [x, y] = next(D, bare.g, c.cx, c.cy), id = S.grid[y * W + x] || x !== c.cx && y !== c.cy && (S.grid[c.cy * W + x] || S.grid[y * W + c.cx]);
    if (id) { c.wl = id; return [c.cx, c.cy]; } return [x, y];
  }
  function bash(S, c, dt) {
    const t = S.towers.find(t => t.id === c.wl), boss = CREEPS[c.k].boss; if (!t) { c.wl = 0; return; } c.bh = (c.bh || 0) + dt; if (Math.floor(c.bh * 2) !== Math.floor((c.bh - dt) * 2)) fx(S, { f: 'bash', x: t.x, y: t.y, a: c.x, b: c.y, l: .3, m: .3 });
    if (c.bh < BREAK * (boss ? .7 : 1)) return; c.bh = 0; c.wl = 0; c.bk = room(c.cx, c.cy); const g = refund(t, S); pay(S, t.o, g); S.P[t.o].worth -= t.spent; S.towers.splice(S.towers.indexOf(t), 1); S.grid[t.y * W + t.x] = 0; S.broke = (S.broke || 0) + (t.o === S.me ? 1 : 0); fx(S, { f: 'broke', x: t.x, y: t.y, g, own: t.o === S.me ? 1 : 0, l: 1, m: 1 }, 1); refresh(S);
  }
  // The hold turns round (M.turn: at which level): the door becomes the gate and the gate becomes the door. Whatever is on the way falls down.
  function face() { const s = M.spawns[0]; EXIT = [s.x, s.y]; SPAWNS = M.spawns.map(q => ({ ...q, x: M.exit[0], y: M.exit[1] })); LANES = M.paths.map(() => [EXIT]); BARE = null; faced = true; }
  function turn(S) { face(); S.turned = 1; for (const c of S.creeps) fx(S, { f: 'gone', x: c.x, y: c.y, l: .1, m: .1 }); S.pend = S.pend.filter(l => l === S.level); S.creeps = []; S.queue = []; S.sky = {}; refresh(S); fx(S, { f: 'turn', x: EXIT[0], y: EXIT[1], l: 2, m: 2 }, 1); }
