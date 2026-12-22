// Plays full games without graphics: node tools/balance.js [easy|normal|hard|brutal] [games] [idle position 0 to 8]
// A computer fills the human position too, so this shows how a steady but unimaginative team does.
const Sim = require('../sim.js');
const [, , diff = 'normal', games = '4', idle] = process.argv;
for (let s = 1; s <= +games; s++) {
  const g = Sim.create({ diff, seed: s * 41, demo: 1, slot: 7 }), marks = [];
  if (idle) g.P[+idle].ai = null; // leave this position standing still, as if the player did nothing
  while (!g.over && g.t < 3000) { const l = g.level; Sim.step(g, 1 / 20); if (g.level !== l && g.level % 5 === 0) marks.push(g.lives); }
  console.log(`${diff}${idle ? ', ' + Sim.SLOTS[+idle].n + ' idle' : ''}: ${g.over.win ? 'won' : 'lost at level ' + g.level}, lives ${g.lives}, ${(g.t / 60).toFixed(0)} min, lives by fifth level ${marks.join(' ')}, passed ${g.P.map(p => p.passed).join(' ')}, worth ${g.P.map(p => p.worth).join(' ')}`);
}
