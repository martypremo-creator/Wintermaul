// Plays full games without graphics: node tools/balance.js [team size 1 to 9] [easy|normal|hard|brutal] [games] [idle]
// A computer fills the human position too, so this shows how a steady but unimaginative team does.
const Sim = require('../sim.js');
const [, , size = '9', diff = 'normal', games = '4', idle] = process.argv;
for (let s = 1; s <= +games; s++) {
  const g = Sim.create({ size: +size, diff, seed: s * 41, demo: 1, slot: 7 }), marks = [];
  if (idle) g.P[7].ai = null; // leave Gray standing still, as if the player did nothing
  while (!g.over && g.t < 3000) { const l = g.level; Sim.step(g, 1 / 20); if (g.level !== l && g.level % 5 === 0) marks.push(g.lives); }
  console.log(`team ${size} ${diff}: ${g.over.win ? 'won' : 'lost at level ' + g.level}, lives ${g.lives}, ${(g.t / 60).toFixed(0)} min, lives by fifth level ${marks.join(' ')}, passed ${g.P.map(p => p.passed).join(' ')}, worth ${g.P.map(p => p.worth).join(' ')}`);
}
