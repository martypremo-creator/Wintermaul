// Plays full games without graphics:
//   node tools/balance.js [duo|nine] [easy|normal|hard|brutal] [games] [seat] [idle|weak]
// Computers fill every seat. "idle" makes one seat do nothing; "weak" makes it waste a third of its gold, like a new player.
const Sim = require('../sim.js');
const [, , map = 'duo', diff = 'normal', games = '3', seat, how] = process.argv;
for (let s = 1; s <= +games; s++) {
  const g = Sim.create({ map, diff, seed: s * 41, demo: 1 }), marks = [], p = seat && g.P[+seat];
  if (how === 'idle') p.ai = null;
  while (!g.over && g.t < 3000) { const l = g.level; Sim.step(g, 1 / 20); if (g.level !== l) { if (how === 'weak') p.gold *= .67; if (g.level % 5 === 0) marks.push(g.lives); } }
  console.log(`${map} ${diff}${how ? `, ${Sim.SLOTS[+seat].n} ${how}` : ''}: ${g.over.win ? 'won' : 'lost at level ' + g.level}, lives ${g.lives}, by fifth level ${marks.join(' ')}, passed ${g.P.map(p => p.passed).join(' ')}`);
}
