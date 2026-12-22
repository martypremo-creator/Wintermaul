// Plays full matches without graphics: node tools/balance.js [mode 1|2|3] [easy|normal|hard|brutal]
// A computer of "Fair" skill stands in for the human player and the script prints how often it wins.
const Sim = require('../sim.js');
const [, , mode = '1', diff = 'normal'] = process.argv;
let wins = 0; const mins = [], N = 6;
for (let s = 1; s <= N; s++) {
  const g = Sim.create({ mode, diff, seed: s * 41, fac: s % 4 });
  g.P[0].ai = { cd: 0, flip: s % 2, press: 0, airp: 0, save: 0, style: .5, push: 100 };
  while (!g.over && g.t < 2000) Sim.step(g, 1 / 20);
  if (g.over && g.over.win === 0) wins++;
  mins.push((g.t / 60).toFixed(0));
}
console.log(`mode ${mode}, ${diff}: ${wins} of ${N} won, match minutes ${mins.join(', ')}`);
