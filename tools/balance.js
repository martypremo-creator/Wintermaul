// Plays full games without graphics:
//   node tools/balance.js [trio|thirds|duo|nine] [easy|normal|hard|brutal] [games] [seat] [idle|weak]
//   node tools/balance.js duo normal 3 rush 20      from level 20, calls every level at once
// Computers fill every seat. "idle" makes one seat do nothing; "weak" makes it waste a third of its gold, like a new player.
const Sim = require('../sim.js');
const [, , map = 'trio', diff = 'normal', games = '3', seat, how] = process.argv, rush = seat === 'rush' ? +how : 0;
for (let s = 1; s <= +games; s++) {
  const g = Sim.create({ map, diff, seed: s * 41, demo: 1 }), marks = [], p = seat && !rush && g.P[+seat];
  if (how === 'idle') p.ai = null;
  while (!g.over && g.t < 3000) {
    const l = g.level; Sim.step(g, 1 / 20);
    if (g.level !== l) { if (how === 'weak') p.gold *= .67; if (g.level % 5 === 0) marks.push(g.lives); }
    if (rush && g.level >= rush) while (g.level < Sim.LEVELS) Sim.call(g);
  }
  const note = rush ? `, all at once from ${rush}` : how ? `, ${Sim.SLOTS[+seat].n} ${how}` : '';
  console.log(`${map} ${diff}${note}: ${g.over.win ? 'won' : 'lost at level ' + g.level}, lives ${g.lives}, by fifth level ${marks.join(' ')}, passed ${g.P.map(p => p.passed).join(' ')}`);
}
