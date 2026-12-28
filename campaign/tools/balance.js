// Plays holds without graphics: node campaign/tools/balance.js [hold 1-10|all] [easy|normal|hard] [seeds] [leaks per hold, for Gray Hold]
// A computer plays your seat with each of the five builders. It clicks about as fast as a person, and plans worse.
const Holds = require('../holds.js'), [, , which = 'all', diff = 'normal', seeds = '2', leaks = '4'] = process.argv;
// The hero goes to whatever there is to do, and back to the end of the walk. KING=1: the King is asked whenever he answers and eight creeps are there.
function deed(g) {
  const h = g.hero; if (!h || process.env.NOHERO || h.dn) return; if (process.env.KING && h.gift && g.creeps.length >= 8 && g.t >= h.cdg) Sim.exec(g, g.me, { a: 'gift' }); if (h.go) return;
  const s = process.env.NODEED ? null : (g.spots || []).find(s => !s.done && g.level >= Math.max(1, s.from || 0) && !(s.cd > g.t) && (s.id === 'cage' || s.id === 'archer' || s.id === 'bell' && g.creeps.filter(c => Sim.CREEPS[c.k].air).length > 2 || (s.id === 'winch' || s.id === 'stone') && !s.st || s.id === 'pyre' && s.st < .4));
  const r = Sim.routes(g.grid)?.[0] || [], [x, y] = s ? Sim.nearest(s) : r[Math.max(0, r.length - 12)] || [h.tx, h.ty]; if (g.spots?.[h.sp] !== s || !s && h.sp >= 0) Sim.exec(g, g.me, { a: 'hero', x, y });
}
for (const i of which === 'all' ? Holds.LIST.map((h, i) => i) : [+which - 1]) {
  const out = []; let time = 0;
  for (let fac = 0; fac < 5; fac++) for (let s = 1; s <= +seeds; s++) {
    const run = { won: {}, seat: [] }; for (let j = 0; j < i; j++) { if (Holds.PEOPLE[j]) run.seat[j] = s % 2; if (j < 9) (run.maze ||= {})[j] = { m: Holds.LIST[j].id, f: 0, w: 60, t: Sim.MAPS[Holds.LIST[j].id].mazes[0].match(/../g).slice(0, 70).map((q, n) => [...q].map(c => (parseInt(c, 36) + 1).toString(36)).join('') + (n < [11, 14, 19, 18, 28, 50, 27, 30, 36][j] * (process.env.WEAR ?? 1) ? '41' : '01')).join('') }; if (Holds.SKILLS[j]) (run.sk ||= [])[j] = (s + j) % 2; run.won[j] = { got: +leaks ? { [Holds.LIST[j].waves.at(-2)[0]]: +leaks } : {} }; }
    const g = Sim.create({ ...Holds.setup(run, i, fac, diff, s * 41), demo: 1 }); g.P[g.me].fac = fac;
    // King's Road: the walls that stand there are taken down and put up again where the computer wants them. STAY=1 leaves them.
    if (Holds.LIST[i].stood && !process.env.STAY) { const p = g.P[g.me], keep = Sim.MAPS[g.map].cap; for (const t of [...g.towers]) Sim.sell(g, t); for (const [x, y] of Sim.PLANS[g.me].slice(0, keep - 6)) Sim.build(g, p, 0, x, y); }
    const marks = []; let l = 0; while (!g.over && g.t < 2400) { const p = g.P[g.me]; if (p.ai.cd > .5) p.ai.cd = g.t < 1 ? 5 : .5; Sim.step(g, 1 / 20); if (g.level !== l) { if (g.hero && !process.env.NOHERO) { const r = Sim.routes(g.grid)?.[0] || [], q = r[Math.max(0, r.length - 12)]; if (q) Sim.exec(g, g.me, { a: 'hero', x: q[0], y: q[1] }); } l = g.level; marks.push(g.lives); } if (g.n % 20 === 0) deed(g); }
    time += g.t; out.push(`${Sim.FACTIONS[fac].id.padEnd(6)} ${g.over.win ? 'won ' + g.lives : 'LOST at ' + g.level}`.padEnd(20) + marks.join(' ') + (g.hero ? `  hero ${(100 * g.hero.dealt / g.P[g.me].dealt).toFixed()}% of damage, ${g.hero.kills} kills` : '') + (g.dark ? `, King ${g.dark}` : '') + `  gold ${Math.round(g.P[g.me].worth)}`);
  }
  console.log(`${Holds.LIST[i].name}, ${diff}, ${Math.round(time / out.length)}s each\n  ` + out.join('\n  '));
}
