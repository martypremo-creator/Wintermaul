// Makes the campaign's own copy of the game out of the main game's files, one folder up: node campaign/tools/build.js
// Nothing in the main game is changed. Every change below names the text it replaces and fails loudly if a new release
// has moved it, so a newer engine is picked up by running this again and mending what no longer fits.
const fs = require('fs'), path = require('path'), up = path.join(__dirname, '../..'), here = path.join(__dirname, '..');
// The waiting wave (gates.js) comes from the main game once it is there, and until then from here.
const staged = fs.existsSync(path.join(up, 'gates.js')), extra = staged ? {} : require('./staging.js');
const source = name => { let t = fs.readFileSync(path.join(up, name), 'utf8'); for (const [a, b] of extra[name] || []) { const n = typeof a === 'string' ? t.split(a).length - 1 : a.test(t) ? 1 : 0; if (n !== 1) throw new Error(`staging, ${name}: found ${n} times: ${a}`); t = typeof a === 'string' ? t.split(a).join(b) : t.replace(a, b); } return t; };
if (staged) fs.copyFileSync(path.join(up, 'gates.js'), path.join(here, 'gates.js'));
function make(name, edits) {
  let t = source(name);
  for (const [a, b, all] of edits) { const n = t.split(a).length - 1; if (!n || n > 1 && !all) throw new Error(`${name}: found ${n} times: ${a.slice(0, 90)}`); t = t.split(a).join(b); }
  fs.writeFileSync(path.join(here, name), t);
}
// Water, ice and trodden snow inside a yard. Everything that belongs to the town hangs on Sim.TOWN, which is not always beside the door.
make('art.js', [
  ["|| M.ROCK[y * M.W + x] === 1, [ex, ey] = M.EXIT;", "|| M.ROCK[y * M.W + x] === 1 && M.LAY[y * M.W + x] !== '=', [ex, ey] = M.TOWN;"],
  ["    // Cliff faces drop a shadow onto the snow below them.\n", `    Ground.paint(g, M, c);\n    // Cliff faces drop a shadow onto the snow below them.\n`],
  ["gate(M.EXIT[0], M.EXIT[1], '#d2323a', '#7d1f26');", "if (!M.hearth) gate(M.EXIT[0], M.EXIT[1], '#d2323a', '#7d1f26');"],
]);
for (const f of ['crew.js', 'music.js', 'net.js', 'rank.js', 'style.css']) make(f, []);

// The rules of the hero, of the things to walk up to and of the King's power are written out in rules.js and go into the engine as they are.
const rules = fs.readFileSync(path.join(__dirname, 'rules.js'), 'utf8').replace(/^\/\/.*\n/, '').trimEnd();
// S.bo: what the people on the sled give (dmg, air, big, r, slow, pay, sell). S.o.camp.extra: creeps that come on top of a level.
make('sim.js', [
  ['pace = S => 40 / len(S);', 'pace = S => M.waves ? 1 : 40 / len(S);'],
  ["L: o.levels === 30", "L: M.waves ? M.waves.length : o.levels === 30"],
  // A campaign level is [creep, how many, which level of the long match it is as hard as, health on top].
  ['function levelInfo(S, l) {', `function levelInfo(S, l) {
    if (M.waves) {
      const [k, many, E, m = 1] = M.waves[Math.min(l, M.waves.length) - 1], c = CREEPS[k], from = SPAWNS.map((s, i) => l < (s.from || 1) ? 0 : c.boss ? i ? 0 : 1 : Math.max(1, Math.round(many * (s.pack || 1)))), n = from.reduce((a, b) => a + b, 0);
      return { k, from, n, hp: pool(S, E) * c.hp * m * (S.hero && M.tough || 1) * (M.ramp ? M.ramp[0] + (M.ramp[1] - M.ramp[0]) * (l - 1) / (M.waves.length - 1) : 1) / n, gold: Math.max(1, Math.round((95 + 34 * E) * (M.gold || 1) / n)), more: (S.o.camp?.extra || []).filter(q => q.l === l) };
    }`],
  ['const P = pace(S), E = n * P;', 'const P = pace(S), E = M.waves ? M.waves[n - 1][2] : n * P;'],
  ['const p = PLAN[M.plan || M.base || mapId]?.[i];', 'const p = M.mazes?.[i] || PLAN[M.plan || M.base || mapId]?.[i];'],
  ['const typ = (S, t) =>', 'const typ = (S, t) => { const T = typ0(S, t), r = S.bo?.r; return r ? (T.far ||= { ...T, r: T.r + r }) : T; }, typ0 = (S, t) =>'],
  ['* (t.gv ? 1 + GRAVE : 1) - 1;', '* (t.gv ? 1 + GRAVE : 1) * (1 + (S.bo?.dmg || 0)) - 1;'],
  ['if (s.air) d *= T.am || T.fly || 1;', 'if (s.air) d *= (T.am || T.fly || 1) * (1 + (S.bo?.air || 0)); if (s.boss) d *= 1 + (S.bo?.big || 0);'],
  ['let step = s.sp * (c.fast || 1)', 'let step = s.sp * (c.fast || 1) * (1 - (S.bo?.slow || 0))'],
  ['const refund = t => Math.floor(t.spent * .75);', 'const refund = (t, S) => Math.floor(t.spent * (M.stood ? 1 : S.bo?.sell || .75));'],
  ['pay(S, t.o, refund(t));', 'pay(S, t.o, refund(t, S));'],
  ['const k = purse(S, c.by), b = c.b *', 'const k = purse(S, c.by), b = c.b * (1 + (S.bo?.pay || 0)) *'],
  ['share(S); return S;\n  }\n  function refresh', `share(S);
    S.bo = o.camp?.bo || {}; S.o.camp = o.camp; S.got = {}; if (M.lives) S.lives = M.lives + (S.bo.lives || 0);
    { const p = S.P[S.me]; p.gold += S.bo.gold || 0; p.base = S.bo.base || 0; refresh(S); }
    if (o.camp?.hero) { const q = o.camp.hero, g0 = SPAWNS[0], [x, y] = stand(S, g0.x, g0.y + 4), W_ = q.w === 'wren'; S.hero = { w: q.w, lv: q.lv, sk: q.sk || {}, c: q.c || 0, x, y, px: x, py: y, tx: x, ty: y, hp: 1, dn: 0, rest: q.sk?.wind ? 5 : 15, cd: 0, cd2: 0, kills: 0, dealt: 0, T: 0, r: W_ ? 4.5 + (q.sk?.far ? 2 : 0) : 1.6, ward: q.sk?.ward ? 3 : 0, gift: q.gift ? 1 : 0, cdg: 0, left: q.left }; if (M.spots) S.spots = M.spots.map(s => ({ ...s, st: s.st || 0, p: 0 })); }
    if (M.stood) { const p = S.P[S.me], T = FACTIONS[p.fac].towers[0]; for (const [x, y] of M.stood) { const t = { id: S.nid++, o: p.id, x, y, k: 0, lv: 1, cd: 1.2, md: 0, spent: T.cost, dealt: 0, b: 0 }; S.towers.push(t); S.grid[y * W + x] = t.id; p.worth += T.cost; } refresh(S); }
    return S;
  }
${rules}
  // Towers open up hold by hold. M.tier: how many of a builder's five may be built here.
  const allow = (fac, k) => !M.tier || (FACTIONS[fac].id === 'brass' ? [0, 2, 3, 1, 4] : [0, 1, 3, 2, 4]).indexOf(k) < M.tier;
  function refresh`],
  ['const runs = (S, i, p) => owner(S, i) === p ||', 'const runs = (S, i, p) => !S.fallen?.includes(i) && owner(S, i) === p ||'],
  ["const at = room(x, y); if (at < SLOTS.length", "const at = room(x, y); if (S.fallen?.includes(at)) return 'This gate has fallen'; if (at < SLOTS.length"],
  ["const T = FACTIONS[p.fac].towers[k];\n    if (p.gold < T.cost)", "const T = FACTIONS[p.fac].towers[k]; if (!allow(p.fac, k)) return 'Not yet';\n    if (p.gold < T.cost)"],
  // Old footings (S.o.camp.foot: tile numbers): everything built where a tower of an earlier hold or an earlier try stood costs a quarter less.
  ["if (p.gold < T.cost) return 'Not enough gold'; if (T.most", "const c = priceAt(S, T.cost, x, y); if (p.gold < c) return 'Not enough gold'; if (M.cap && p.id === S.me && stones(S) >= M.cap) return `Only ${M.cap} towers here: sell one to move it`; if (T.most"],
  ['spent: T.cost, dealt: 0, b: 0 };\n    p.gold -= T.cost; p.worth += T.cost;', 'spent: c, dealt: 0, b: 0 };\n    p.gold -= c; p.worth += c;'],
  ['  const upCost = (S, t) => t.lv >= MAXLV ? 0 : Math.round(typ(S, t).cost * UP[t.lv]);', '  const priceAt = (S, n, x, y) => S.o.camp?.foot?.includes(y * W + x) ? Math.round(n * .75) : n;\n  const upCost = (S, t) => t.lv >= MAXLV ? 0 : priceAt(S, Math.round(typ(S, t).cost * UP[t.lv]), t.x, t.y);'],
  ['if (cnt[i] < Math.floor(want[i])) { k = i; break; }', 'if (allow(p.fac, i) && cnt[i] < Math.floor(want[i])) { k = i; break; }'],
  // The creeps you let through earlier, and the people you left, walk in with a level.
  ['  function spawn(S, q) {', `  // The holds above still shoot at whatever comes down the pass (S.o.camp.wear: { i: which hold, p: its share of a creep's health, c: its color }).
  function wear(S, c) { for (const w of S.o.camp?.wear || []) { const d = c.mx * w.p; c.hp -= d; (S.wore ||= {})[w.i] = (S.wore[w.i] || 0) + d; fx(S, { f: 'wear', x: c.x, y: c.y, c: w.c, i: w.i, l: .1, m: .1 }); } }
  function follow(S) {
    const gates = SPAWNS.map((s, i) => i).filter(i => S.level >= (SPAWNS[i].from || 1)), E = M.waves[S.level - 1][2]; let j = 0;
    for (const q of S.o.camp?.extra || []) if (q.l === S.level) { const c = CREEPS[q.k], hp = pool(S, E) * c.hp * q.hp / (c.boss ? 1 : c.c); for (let n = 0; n < q.n; n++, j++) { const i = gates[j % gates.length]; S.queue.push({ l: S.level, f: S.sign ? S.sign - 1 : sides(i)[j % sides(i).length], t: S.t + 2 + j * .8, i, k: q.k, hp, g: Math.round((95 + 34 * E) / 30), gh: 1, who: q.who, id: q.id }); } }
    // A gate of your own falls (M.lose: [area, level]): its towers give back half their gold, and nothing can be built there again.
    for (const [i, l] of M.lose || []) if (S.level === l) { const p = S.P[S.me]; let n = 0; S.towers = S.towers.filter(t => { if (t.o !== i) return true; n += S.spots?.some(q => q.id === 'winch' && q.room === i && q.st) ? t.spent : t.spent / 2; S.grid[t.y * W + t.x] = 0; fx(S, { f: 'gone', x: t.x, y: t.y, l: .1, m: .1 }); return false; }); p.gold += Math.floor(n); S.P[i].ai = null; (S.fallen ||= []).push(i); refresh(S); fx(S, { f: 'fall', x: SLOTS[i].x, y: SLOTS[i].y, own: 1, l: 2, m: 2 }, 1); }
    // The King takes a share of whatever is unspent, up to a level where he has to give all of it back.
    if (M.tithe) { const p = S.P[S.me], stone = S.spots?.find(q => q.id === 'stone' && q.st), [part, end] = M.tithe; if (stone && S.level !== end) { stone.st--; fx(S, { f: 'spot', id: 'stone', ev: 'kept', x: stone.x, y: stone.y, l: 1, m: 1 }, 1); } else if (S.level === end) { p.gold += S.taken || 0; fx(S, { f: 'tithe', x: 0, y: 0, g: S.taken || 0, back: 1, l: 2, m: 2 }, 1); S.taken = 0; } else if (!end || S.level < end) { const n = Math.floor(p.gold * part); p.gold -= n; S.taken = (S.taken || 0) + n; fx(S, { f: 'tithe', x: 0, y: 0, g: n, l: 2, m: 2 }, 1); } }
    // The neighbor's hold goes dark: every tower there is gone, and the ground and the gold are yours.
    if (M.fall && !S.felled && S.level >= M.fall[1] && !(S.hero && !S.hero.dn && S.level < M.fall[1] + 3 && room(Math.round(S.hero.x), Math.round(S.hero.y)) === M.fall[0] && (fx(S, { f: 'spot', id: 'lantern', ev: 'stays', x: SLOTS[0].x, y: SLOTS[0].y, l: 1, m: 1 }, 1), true))) { S.felled = 1; const lamp = S.spots?.find(q => q.id === 'lantern'); if (lamp) lamp.st = 1; const i = M.fall[0], q = S.P[i], p = S.P[S.me]; S.towers = S.towers.filter(t => { if (t.o !== i) return true; S.grid[t.y * W + t.x] = 0; fx(S, { f: 'gone', x: t.x, y: t.y, l: .1, m: .1 }); return false; }); p.gold += q.gold; q.gold = 0; q.worth = 0; q.ai = null; q.lord = S.me; refresh(S); fx(S, { f: 'fall', x: SLOTS[i].x, y: SLOTS[i].y, l: 2, m: 2 }, 1); }
  }
  function spawn(S, q) {`],
  ['  function spawn(S, q) {\n    const s = SPAWNS[q.i]', '  function spawn(S, q) {\n    const s = SPAWNS[q.i]'],
  ["b: q.g, wp: 0, w: rnd(S) * 2 });", "b: q.g, wp: 0, w: rnd(S) * 2, ...(q.gh ? { gh: 1 } : {}), ...(q.who ? { who: q.who, sz: 1.35, lf: 2, ...(q.id ? { pid: q.id } : {}) } : {}) }); wear(S, S.creeps.at(-1));"],
  ['f: sides(i)[(j + S.level) % sides(i).length],', 'f: S.sign ? S.sign - 1 : sides(i)[(j + S.level) % sides(i).length],'],
  ['ug: shelled && plain && j === n - 1 ? 1 : 0 }); });\n', 'ug: 0 }); }); if (M.waves) follow(S);\n'],
  // M.camp: where the base stands, on a map whose yards leave no room at the usual place.
  ['BASES = SLOTS.map((s, i) => M.group', 'BASES = M.camp || SLOTS.map((s, i) => M.group'],
  // The campaign counts its own rules versions, so a release of the main game does not throw away a hold in progress.
  [/const V = \d+,/.exec(fs.readFileSync(path.join(up, 'sim.js'), 'utf8'))[0], 'const V = 28,'],
  ['if (!S.sky || S.sky[c.l] == null', 'if (c.gh || !S.sky || S.sky[c.l] == null'],
  ['if (c.out) { const n = c.lf', 'if (c.out) { if (warded(S, c)) return true; if (!c.gh && !c.part) S.got[c.k] = (S.got[c.k] || 0) + 1; const n = c.lf'],
  ['S.creeps = S.creeps.filter(c => {\n      if (c.hp <= 0) {', 'S.creeps = S.creeps.filter(c => {\n      if (c.hp <= 0 && !again(S, c)) {'],
  ['const byId = new Map(), born = []; let grave = 0;', 'const byId = new Map(), born = []; let grave = 0; lead(S, dt); work(S, dt);'],
  ["if (q > r || (!T.air && s.air)) continue;", "if (q > r || (!T.air && s.air && !(c.gd > S.t))) continue;"],
  ["if (c.hp > 0 && (T.air || !CREEPS[c.k].air) && Math.hypot(c.x - x, c.y - y) <= r)", "if (c.hp > 0 && (T.air || !CREEPS[c.k].air || c.gd > S.t) && Math.hypot(c.x - x, c.y - y) <= r)"],
  ['if (c.fz > 0) { c.fz -= dt; continue; }', 'if (c.fz > 0) { c.fz -= dt; continue; } if (c.hh === S.n) continue;'],
  ['d = power(T, t.lv) * (1 + boost(S, t)), list = [];', 'd = power(T, t.lv) * (1 + boost(S, t)) * horn(S, t), list = [];'],
  ["if (c.a === 'town') return", "if (c.a === 'hero') { const h = S.hero; if (!h) return 'Nobody to send'; if (!int(c.x, W) || !int(c.y, H)) return 'Not a tile'; if (h.dn) return 'Still getting up'; [h.tx, h.ty] = stand(S, c.x, c.y); h.sp = (S.spots || []).findIndex(s => { const [x, y] = nearest(s); return x === c.x && y === c.y; }); return ''; }\n    if (c.a === 'gift') return gift(S);\n    if (c.a === 'town') return"],
  // The ground of a yard (M.ground: rows of signs for every area). # trees and rock, = water: no way through. ~ ice: quick to
  // walk on, and nothing can stand on it. _ trodden snow: a way for everybody, but nobody builds there.
  ['ROCK[(s.y + y) * W + s.x + x] = 0;', `ROCK[(s.y + y) * W + s.x + x] = 0;
    LAY = new Array(W * H).fill(''); (M.ground || []).forEach((rows, i) => rows && rows.forEach((r, y) => [...r].forEach((q, x) => { const n = (SLOTS[i].y + y) * W + SLOTS[i].x + x; if (q === '.') return; LAY[n] = q; ROCK[n] = q === '~' ? 3 : q === '_' ? 4 : 1; }))); TOWN = M.town || (M.wild ? [-99, -99] : EXIT); BARE = null;`],
  ['    use(o.map, gated(o.map, o.levels, o.rules));', '    if (faced) { faced = false; M = null; } use(o.map);'],
  ['let M, W, H, EXIT,', "let LAY, TOWN, BARE, faced = false, M, W, H, EXIT,"],
  ["if (ROCK[y * W + x] === 2) return 'Gates must stay clear';", "if (ROCK[y * W + x] === 2) return 'Gates must stay clear'; if (ROCK[y * W + x] === 3) return 'The ice won’t carry a tower'; if (ROCK[y * W + x] === 4) return 'People are standing here';"],
  ['ROCK[y * W + x] === 1) return \'Cannot build on cliffs\';', 'ROCK[y * W + x] === 1) return LAY[y * W + x] === \'=\' ? \'Cannot build on water\' : \'Cannot build on cliffs\';'],
  ['* (c.sl > 0 && !s.free ? 1 - c.sf : 1) * dt;', '* (c.sl > 0 && !s.free ? 1 - c.sf : 1) * (!s.air && ROCK[c.cy * W + c.cx] === 3 ? ICE : 1) * dt;'],
  ['          const n = next(S.D[c.f], S.grid, c.cx, c.cy); c.nx = n[0]; c.ny = n[1];\n', '          const n = onward(S, c); c.nx = n[0]; c.ny = n[1]; if (c.wl) { bash(S, c, dt); break; }\n'],
  ['for (const c of S.creeps) if (!CREEPS[c.k].air) { const n = next(S.D[c.f], S.grid, c.cx, c.cy);', 'for (const c of S.creeps) if (!CREEPS[c.k].air) { const n = onward(S, c);'],
  ['    const w = levelInfo(S, S.level), R = S.rules,', '    if (M.turn === S.level) turn(S);\n    const w = levelInfo(S, S.level), R = S.rules,'],
  ['use(S.map, S.gate); S.fx = []; refresh(S); return S;', 'if (faced) { faced = false; M = null; } use(S.map); S.fx = []; if (S.turned) face(); refresh(S); return S;'],
  ["const c = upCost(S, t); if (!c) return 'Fully upgraded';", "const c = upCost(S, t); if (M.dull && t.k === 0) return 'These walls take no upgrades'; if (!c) return 'Fully upgraded';"],
  ['return { V, RULES,', 'return { GIFT, PYRE, get LAY() { return LAY; }, get TOWN() { return TOWN; }, get hearth() { return !!M.hearth; }, get cap() { return M.cap || 0; }, stones, nearest, open: allow, priceAt, V, RULES,'],
]);

make('ui.js', [
  ["log = pregame(); $('lines').textContent = '';", "log = pregame(); store.set('log', JSON.stringify({ t: Date.now(), l: log })); $('lines').textContent = '';"], // nothing of the last mission stays in the next one's report
  ["Sim.EXIT[0] + t[0]", "Sim.TOWN[0] + t[0]", 1], ["Sim.EXIT[1] + t[1]", "Sim.TOWN[1] + t[1]", 1], ["const [ex, ey] = Sim.EXIT, scare", "const [ex, ey] = Sim.TOWN, scare"],
  ["Art.ground(scene.cv, t, likeMap(L, gate), RB, RB);", ""], // the setup of the main game and its picture of the map are never seen here
  // How many towers stand, where there is stone for only so many.
  ["<span class=\"tm\">${mmss(S.t)}</span>${coming()}", "${playing && Sim.cap ? `<span class=\"${Sim.stones(S) >= Sim.cap ? 'full' : ''}\">Towers<b>${Sim.stones(S)}/${Sim.cap}</b></span>` : ''}<span class=\"tm\">${mmss(S.t)}</span>${coming()}"],
  // The hero: a right click sends them, a click on them picks them and the next click sends them.
  ["Sim.BASES.forEach((b, i) => { if (b) items.push(", "if (S.hero && playing) { const h = S.hero, x = h.px + (h.x - h.px) * al, y = h.py + (h.y - h.py) * al; Hero.under(g, h, P, c, performance.now()); items.push([P(x, y)[1] + c * (h.up ? 1.2 : .15), 4, h, P(x, y)]); } if (playing) for (const o of Cast.items(P)) items.push([o.q[1] + c * .1, 5, o, o.q]); Sim.BASES.forEach((b, i) => { if (b) items.push("],
  ["    for (const [, kind, o, q] of items) {\n", "    for (const [, kind, o, q] of items) {\n      if (kind === 4) { Hero.draw(g, o, q, c, clock, calm); continue; }\n      if (kind === 5) { Cast.draw(g, o, q, c, clock, calm); continue; }\n"],
  ["      const a = f.l / f.m, q = P(f.x, f.y),", "      if (Hero.HEARD[f.f] && !once.has(f)) { once.add(f); if (playing) { Hero.HEARD[f.f](beep); Camp.did(f, S); } }\n      const a = f.l / f.m, q = P(f.x, f.y),"],
  ["      if (f.f === 'nova')", "      Hero.news(g, f, P, c, a);\n      if (f.f === 'nova')"],
  // A picked tower always builds. With nothing picked, a click on a thing to do sends the hero there, and a click on the hero picks them.
  ["    if (id) { sel = id; pan = { p: pix(e), moved: 1 }; hud(); return; }\n", "    { const [x, y] = pix(e), tx = (x - ox) / c, ty = (y - oy) / c; if (Hero.on) { sendHero(h); return; } const sp = !id && Cast.spotAt(tx, ty); if (sp) { sel = 0; sendHero(sp); return; } if (!id && Hero.near(S, tx, ty)) { Hero.on = true; sel = 0; hover = null; hud(); return; } }\n    if (id) { sel = id; pan = { p: pix(e), moved: 1 }; hud(); return; }\n"],
  ["  const up = e => { if", "  const sendHero = h => { const r = Hero.send(Math.max(0, Math.min(W - 1, h[0])), Math.max(0, Math.min(H - 1, h[1])), act); if (r) toast(r); hud(); };\n  const up = e => { if"],
  // A right click puts away what is in hand (a ping, a tower, the question before a sale). With empty hands it closes every card and sends the hero.
  ["if (pan.right) back(); else {", "if (pan.right) { if (!S.hero || !playing || aim || pick >= 0 || Hero.on || sure) back(); else { sel = 0; townOn = false; foe = null; const [x, y] = pix(e); sendHero(Cast.spotAt((x - ox) / c, (y - oy) / c) || at(e)); } } else {"],
  ["if (aim) aiming(false); else if (pick >= 0) pick = -1;", "if (aim) aiming(false); else if (Hero.on) Hero.on = false; else if (pick >= 0) pick = -1;"],
  ["else if (k === 'Q') aiming(!aim);", "else if (k === 'Q') aiming(!aim); else if (k === 'H') { if (S.hero) Hero.on = !Hero.on; } else if (k === 'C') { if (!e.repeat) Camp.ask(); }"],
  ["pick = pick === i ? -1 : i; sel = 0; hud(); };", "Hero.on = false; pick = pick === i ? -1 : i; sel = 0; hud(); };"],
  // The page of somebody who was left behind carries their name, and the boss of part two is the Warden.
  ["<h3>${s.n}</h3><em>${kind}", "<h3>${live && live.who || k === 9 && MAPS[S.map].boss || s.n}</h3><em>${kind}"], ["−${s.life || 1} ${(s.life || 1) === 1", "−${live && live.lf || s.life || 1} ${(live && live.lf || s.life || 1) === 1"],
  ["town: 9, clean: 10 }", "town: 9, clean: 10, hero: 11, gift: 12 }"], ["...(o.a === 'build' ? [o.k, o.x, o.y]", "...(o.a === 'hero' ? [o.x, o.y] : o.a === 'build' ? [o.k, o.x, o.y]"],
  ["'rimewall.' + k", "'rimewall.lastfire.' + k", 1], ["'rimewall.setup'", "'rimewall.lastfire.setup'", 1],
  [", { team: true }); opt.v = 8;", ", { team: false }); opt.v = 8; opt.rules = {};"],
  ["opt.map = 'nine' + (/Plus$|All$/.exec(opt.map) || [''])[0]; opt.slot = 1; }", "opt.map = 'c1'; opt.slot = 0; }"],
  [/const NEWS = '.*';/.exec(fs.readFileSync(path.join(up, 'ui.js'), 'utf8'))[0], "const NEWS = '';"],
  [/const OLD = \{[^}]*\}/.exec(fs.readFileSync(path.join(up, 'ui.js'), 'utf8'))[0], 'const OLD = {}'],
  // Setting off, coming back, and how it ended belong to camp.js.
  ["if (was && Net.role === 'host') Net.lobby(); invite();\n  }", "if (was && Net.role === 'host') Net.lobby(); invite(); Camp.show();\n  }\n  Camp.kept = () => !!store.get('save' + Sim.V); Camp.drop = () => store.set('save' + Sim.V, null); Camp.resume = () => $('bResume').click(); Camp.menu = () => menu(); Camp.map = () => showMap(); Camp.asks = () => wishes(); Camp.live = () => playing && !S.over ? S : null; Camp.still = () => paused; Camp.ask = () => { if (!playing || !Camp.offered(S)) return; const r = act({ a: 'gift' }); if (r) toast(r); };\n  Camp.play = o => { store.set('save' + Sim.V, null); big(); seat = o.slot; begin(Sim.create(o), true); };"],
  ["function begin(s, play, as) {", "function begin(s, play, as) { if (play) { Camp.hide(); Camp.begin(s); } else { Above.stop(); Cast.stop(); }"],
  ["const won = S.over.win, e = $('end'); store.set('save' + Sim.V, null); opt.seen++; keep();", "store.set('save' + Sim.V, null); opt.seen++; keep(); note(S.over.win ? 'The hold stood' : 'The hold fell'); setTimeout(stash); $('end').innerHTML = Camp.done(S, report(), mmss(S.t)); $('end').hidden = false; Camp.bind($('end')); Camp.paint($('end')); return; const won = S.over.win, e = $('end');"],
  ["<strong>The wall held</strong>", "<strong>The hold stands</strong>"], ["<strong>The wall fell</strong>", "<strong>The hold fell</strong>"],
  // Every hold is one night: dusk, dark, a storm, and dawn at the end. At Gray Hold the last sky is the King's.
  [/const SKY = \[.*\];/.exec(fs.readFileSync(path.join(up, 'ui.js'), 'utf8'))[0], "const SKY = [[0, [255, 140, 60, .2], .12, .3, 0], [6, [60, 60, 130, .08], .36, .3, .4], [12, [40, 60, 140, .07], .45, .5, 1], [18, [50, 60, 110, .1], .42, 1.5, .2], [25, [30, 40, 120, .07], .44, .7, .8], [30, [255, 160, 110, .18], .1, .4, 0]], KING = [30, [150, 10, 25, .13], .44, 1.2, .2];"],
  ["a = SKY[i - 1], b = SKY[i], f =", "a = SKY[i - 1], b = playing && Holds.at(S.map) === 5 && i === SKY.length - 1 ? KING : SKY[i], f ="],
  // One area, one player: no crowd of names, and towers that are still to come are shown as such.
  ["F.towers.map((t, i) => `<button class=\"it\"", "F.towers.map((t, i) => !Sim.open(p.fac, i) ? `<button class=\"it shut\" data-b=\"${i}\" disabled title=\"${t.n} opens further down the pass\"><kbd></kbd><span class=\"vs\"></span><canvas></canvas><span class=\"nm\">Later<small>${t.n}</small></span></button>` : `<button class=\"it\""],
  ["const choose = i => { if (!playing) return;", "const choose = i => { if (!playing || !Sim.open(me().fac, i)) return;"],
  ["const T = FACTIONS[me().fac].towers[b.dataset.b]; h =", "const T0 = FACTIONS[me().fac].towers[b.dataset.b], T = { ...T0, r: T0.r + (S.bo?.r || 0) }; h ="],
  ["ring(hover[0], hover[1], T.r,", "ring(hover[0], hover[1], T.r + (S.bo?.r || 0),"],
  ['    light(); if (playing) { Gates.draw(g, S, P, c, clock, { calm, speed, walker, zoom: zk, key: clip ? -1 : matchNo });', '    light(); Above.over(g, P, c, clock); if (playing) { Gates.draw(g, S, P, c, clock, { calm, speed, walker, zoom: zk, key: clip ? -1 : matchNo, who: Cast.waiting }); Cast.over(g, P, c, clock, dpr);'],
  // Old footings: a ring of stones where a tower once stood, and the lower price beside the tower you are about to put there.
  ["if (o.a === 'build') { const T = FACTIONS[me().fac].towers[o.k]; if (me().gold < T.cost)", "if (o.a === 'build') { const T = FACTIONS[me().fac].towers[o.k]; if (me().gold < Sim.priceAt(S, T.cost, o.x, o.y))"],
  ["p.gold < T.cost ? '#d2a23277'", "p.gold < Sim.priceAt(S, T.cost, ...hover) ? '#d2a23277'"],
  ["g.drawImage(im, q[0] - im.width / 2 * zk, q[1] - im.height * .7 * zk, im.width * zk, im.height * zk); g.globalAlpha = 1;\n    }\n  }", "g.drawImage(im, q[0] - im.width / 2 * zk, q[1] - im.height * .7 * zk, im.width * zk, im.height * zk); g.globalAlpha = 1; const less = Sim.priceAt(S, T.cost, ...hover); if (less < T.cost) label(`Old footing: ${less} gold`, q[0], q[1] - c * 1.1, '#8a5a00', .42);\n    }\n  }"],
  ["  function graves() {\n", "  function footings() {\n    if (!playing) return; for (const n of S.o.camp?.foot || []) { if (S.grid[n]) continue; const x = n % Sim.W, q = P(x, (n - x) / Sim.W); g.globalAlpha = .5; for (let i = 0; i < 9; i++) { const w = i * .698 + n, r = c * (.09 + (n * 7 + i * 5) % 4 * .012); Art.disc(g, '#33444d', q[0] + Math.cos(w) * c * .33, q[1] + Math.sin(w) * c * .28 + c * .03, r); Art.disc(g, i % 3 ? '#8fa1a9' : '#b9c8cf', q[0] + Math.cos(w) * c * .33, q[1] + Math.sin(w) * c * .28, r * .85); } } g.globalAlpha = 1;\n  }\n  function graves() {\n    footings();\n"],
  ["S.lives <= 10 ? 'low'", "S.lives <= 6 ? 'low'"],
  ["${called(seat) || 'You are ' + SLOTS[seat].n}</span>`", "${MAPS[S.map].name}</span>`"],
  ["${bots ? `Computers play the other ${bots === 1 ? 'area' : bots + ' areas'}. ` : ''}", "${MAPS[S.map].cue || ''} "],
  ["<b>${nm(p.id)}</b><span>${SLOTS[p.id].n}, ${FACTIONS[p.fac].name}</span>", "<b>${FACTIONS[p.fac].name}</b><span>${SLOTS[p.id].n}</span>"],
  ["<p class=\"you\">${areasText()}</p>", "<p class=\"you\">${MAPS[S.map].deed}</p>"],
  // The sled, the fires and the hero carry light of their own through the night.
  ["gate(...Sim.EXIT, 9); for (const", "gate(...Sim.EXIT, 9); if (playing) Cast.lights().forEach(([x, y, r], i) => glow(q, X(x), Y(y), u * r * fl(i + 2), 1)); for (const"],
  ["warm(...Sim.EXIT, 3, 9);", "warm(...Sim.EXIT, 3, 9); if (playing) Cast.lights().forEach(([x, y, r, w], i) => { if (w) warm(x, y, r * w, i + 2); });"],
  ["else if (S.level < 5 && !mine.some(t => t.k === 3)) m = 'Level 4 is all fliers, and they ignore walls. Anti-air towers hit them hardest.';", ""],
  ["if (S.level !== told) { if (playing", "if (S.level !== told) { if (playing && S.level > told) Camp.level(S); if (playing"],
  // What walks in on top of a level is said wherever the level is.
  ["Next<b>${w.n} ${k.n}</b>", "Next<b>${w.n} ${k.n}</b>${Camp.also(w)}"],
  [": `<strong>${S.level === Sim.len(S) ? 'Last level' : 'Level ' + S.level}</strong><span>${w.n} ${k.n}</span>`; b.className", ": `<strong>${S.level === Sim.len(S) ? 'Last level' : 'Level ' + S.level}</strong><span>${w.n} ${k.n}</span>`; b.innerHTML += Camp.come(w); b.className"],
  ["<p class=\"tr\">${w.n} creeps with ${num(w.hp)} health each</p>`; }", "<p class=\"tr\">${w.n} creeps with ${num(w.hp)} health each</p>${Camp.come(w)}`; }"],
  // The returned are pale, and the people among them still have their names.
  ["g.drawImage(im, -im.width / 2 * zk, -im.height * .6 * zk, im.width * zk, im.height * zk); } g.restore(); if (hit)", "if (o.pid || o.wd) Cast.walk(g, o, c / (o.sz || 1), clock); else { if (o.gh) g.globalAlpha = .62; g.drawImage(im, -im.width / 2 * zk, -im.height * .6 * zk, im.width * zk, im.height * zk); g.globalAlpha = 1; } } g.restore(); if (o.who) label(o.who, q[0], q[1] - c * 1.15, '#0f3a5c', .46); if (hit)"],
  ["if (off(q)) continue; Art.disc(g, '#2f4f5a40'", "if (off(q)) continue; if (o.gh) { const r = c * (.62 + (calm ? 0 : Math.sin(clock * 3 + o.id) * .06)) * (o.sz || 1); Art.disc(g, '#5fc7ff38', q[0], q[1], r); Art.disc(g, '#c9efff66', q[0], q[1], r * .6); } Art.disc(g, '#2f4f5a40'"],
  ["  const EVENT = {", "  const EVENT = {\n    turn() { bgc = 0; routeKey = ''; camera(); markT = clock; if (!calm) shake = Math.max(shake, .8); thud(.3, 1.2, 70); beep(150, 1.6, 'sine', .08, 600); note('They come from the other side now'); toast('The door is the gate now, and the gate is the door', 0, 5000); Camp.did({ f: 'turn' }, S); },\n    bash(f) { burst(f.x, f.y, '#c9b8a0', 4); beep(90 + Math.random() * 25, .12, 'square', .035, 50); },\n    broke(f) { routeKey = ''; burst(f.x, f.y, '#a98a6e', 16); if (!calm) shake = Math.max(shake, .35); thud(.18, .5, 80); note('A wall was knocked down'); Camp.did(f, S); },\n    wear(f) { if (calm) burst(f.x, f.y, f.c, 4); else Above.shot(f, clock); },\n    gone(f) { burst(f.x, f.y, '#5fc7ff', 7); },\n    fall(f) { routeKey = ''; markT = clock; if (!calm) shake = Math.max(shake, .8); thud(.3, 1.4, 60); beep(220, 2, 'sine', .07, 55); note(f.own ? 'A gate fell' : 'The neighbor fell'); Camp.did(f, S); },\n    tithe(f) { if (f.g) setTimeout(() => toast(f.back ? `The ${money(f.g)} gold he took is yours again` : `The King takes ${money(f.g)} gold`, f.back ? 0 : 1, 2600), 400); },"],
  ["else if (S.P[o].human) sign(s,", "else if (S.fallen?.includes(i)) sign(s, `Fallen: ${s.n}`, '#46606a'); else if (S.P[o].human) sign(s,"],
  ["if (play && (!wide() || SLOTS.length > 3)) goTo(seat, true);", "if (play && !wide()) goTo(S.level ? seat : MAPS[S.map].look ?? seat, true);"],
  // The last boss of part two is somebody the player has met.
  ["<b>${k.n}${l.length > 1", "<b>${MAPS[S.map].boss || k.n}${l.length > 1"], ["<strong>${k.n}</strong><span>One at every gate. Each one through costs ${k.life} lives</span>", "<strong>${MAPS[S.map].boss && w.k === 9 ? MAPS[S.map].boss : k.n}</strong><span>If it gets through, it costs ${k.life} lives</span>"],
  ["[k.n, k.boss ? .95 : .72]", "[k === CREEPS[9] && MAPS[S.map].boss || k.n, k.boss ? .95 : .72]"], [" : k.n}`, .5]]", " : k === CREEPS[9] && MAPS[S.map].boss || k.n}`, .5]]"], ["'The Winter King calls his guard.'", "`${MAPS[S.map].boss || 'The Winter King'} calls his guard.`"],
  ["Creeps will also come in at YOUR ${own.map(s => SLOTS[s.s].n).join(' and ')} gate next level", "The side gate opens next level"],
  ["const title = `Playtest: ", "const title = `Campaign playtest: "], ["`Version ${ver(BUILD)}\\n${logText()}`", "`Campaign, version ${ver(BUILD)}\\n${logText()}`"],
  ["`Your area has ${SLOTS[seat].n.toLowerCase()} marks at its corners${common_() ? `, and you both build in ${common_().n} at the bottom` : ''}. Press 1 to 5", "`Press 1 to 5"],
]);
if (/Sim\.refund\(/.test(fs.readFileSync(path.join(here, 'ui.js'), 'utf8'))) { const f = path.join(here, 'ui.js'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/Sim\.refund\(t\)/g, 'Sim.refund(t, S)')); }

// The page: the main game's, without its title battle and friends, and with the campaign's own files.
let page = source('index.html'); const B = JSON.parse(fs.readFileSync(path.join(here, 'version.json'))).version;
const swap = (a, b) => { if (!(a instanceof RegExp ? a.test(page) : page.includes(a))) throw new Error('index.html: ' + a); page = page.replace(a, b); };
swap(/data-build="[\d.]+"/, `data-build="${B}"`); swap(/<title>.*<\/title>/, '<title>Rimewall: The Last Fire</title>\n<meta name="robots" content="noindex">');
swap(/<meta name="claude:search" content="[^"]*">/, '<meta name="claude:search" content="A solo tower defense campaign set in the snowy world of Rimewall. The player holds six holds one after another down a mountain pass, builds a maze of towers in each, and picks who gets the one free seat on the sled. Whatever slips past comes back at the last hold. Night palette with firelight. Also known as a maul, mazing TD or story mode.">');
swap(/<script src="vendor[^\n]*\n/, ''); swap(/<script src="demo[^\n]*\n/, ''); swap('<h1>Rimewall</h1>', '<h1>The Last Fire</h1>');
swap('<button id="bAsk"', '<button id="bAbove" hidden title="Your old holds, shooting at every level on its way down">Show old holds</button>\n    <button id="bAsk"');
// Out of any screen: to the mission map, and to the main game's title screen.
const ways = '<button data-way="map">Mission map</button><button data-way="title">Rimewall title screen</button>';
swap('<div id="menu">', `<div id="camp"></div>\n<div id="scene" hidden></div>\n<div id="ways">${ways}</div>\n<button id="hero" hidden title="Click to pick (H), then click where to go. Or right click the map."></button>\n<div id="above" hidden></div>\n<button id="gift" hidden></button>\n<div id="talk" aria-live="polite"></div>\n<div id="menu">`); swap(/(<link rel="stylesheet" href="style\.css[^\n]*)/, '$1\n<link rel="stylesheet" href="camp.css">');
swap('<script src="gates.js', '<script src="ground.js"></script>\n<script src="gates.js'); swap(/<script src="ui\.js/, '<script src="holds.js"></script>\n<script src="story.js"></script>\n<script src="hero.js"></script>\n<script src="props.js"></script>\n<script src="cast.js"></script>\n<script src="scene.js"></script>\n<script src="above.js"></script>\n<script src="camp.js"></script>\n<script src="ui.js'); page = page.replace(/\?v=[\d.]+/g, `?v=${B}`).replace(/(camp\.css|gates\.js|ground\.js|holds\.js|story\.js|hero\.js|props\.js|cast\.js|scene\.js|above\.js|camp\.js)"/g, `$1?v=${B}"`);
fs.writeFileSync(path.join(here, 'index.html'), page); console.log('Campaign copy made, build', B);
