// Plays holds without graphics: node campaign/tools/balance.js [hold 1-10|all] [easy|normal|hard] [seeds] [leaks per hold, for Gray Hold]
// A computer plays your seat with each of the five builders. It clicks about as fast as a person, and plans worse.
const Holds = require('../holds.js'), [, , which = 'all', diff = 'normal', seeds = '2', leaks = '4'] = process.argv;
for (const i of which === 'all' ? Holds.LIST.map((h, i) => i) : [+which - 1]) {
  const out = []; let time = 0;
  for (let fac = 0; fac < 5; fac++) for (let s = 1; s <= +seeds; s++) {
    const run = { won: {}, seat: [] }; for (let j = 0; j < i; j++) { if (Holds.PEOPLE[j]) run.seat[j] = s % 2; if (j < 9) (run.maze ||= {})[j] = { f: 0, w: 60, t: Sim.MAPS[Holds.LIST[j].id].mazes[0].match(/../g).slice(0, 70).map((q, n) => [...q].map(c => (parseInt(c, 36) + 1).toString(36)).join('') + (n < [11, 14, 19, 18, 28, 50, 27, 30, 36][j] * (process.env.WEAR ?? 1) ? '41' : '01')).join('') }; if (Holds.SKILLS[j]) (run.sk ||= [])[j] = (s + j) % 2; run.won[j] = { got: +leaks ? { [Holds.LIST[j].waves.at(-2)[0]]: +leaks } : {} }; }
    const g = Sim.create({ ...Holds.setup(run, i, fac, diff, s * 41), demo: 1 }); g.P[g.me].fac = fac;
    const marks = []; let l = 0; while (!g.over && g.t < 2400) { const p = g.P[g.me]; if (p.ai.cd > .5) p.ai.cd = g.t < 1 ? 5 : .5; Sim.step(g, 1 / 20); if (g.level !== l) { if (g.hero && !process.env.NOHERO) { const r = Sim.routes(g.grid)?.[0] || [], q = r[Math.max(0, r.length - 12)]; if (q) Sim.exec(g, g.me, { a: 'hero', x: q[0], y: q[1] }); } l = g.level; marks.push(g.lives); } }
    time += g.t; out.push(`${Sim.FACTIONS[fac].id.padEnd(6)} ${g.over.win ? 'won ' + g.lives : 'LOST at ' + g.level}`.padEnd(20) + marks.join(' ') + (g.hero ? `  hero ${(100 * g.hero.dealt / g.P[g.me].dealt).toFixed()}% of damage, ${g.hero.kills} kills` : '') + `  gold ${Math.round(g.P[g.me].worth)}`);
  }
  console.log(`${Holds.LIST[i].name}, ${diff}, ${Math.round(time / out.length)}s each\n  ` + out.join('\n  '));
}
