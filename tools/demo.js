// The battle behind the title screen: a computers-only match on the classic map, saved in the middle of level 21.
// The computers get twice the gold of a real match, so the mazes are full.
// Run after every change of V in sim.js:   node tools/demo.js > demo.js
const Sim = require('../sim.js'), S = Sim.create({ map: 'nine', diff: 'easy', seed: 7, demo: 1 });
let was = S.P.map(p => p.gold);
while (S.level < 21 && !S.over) { Sim.step(S, 1 / 20); S.P.forEach((p, i) => { if (p.gold > was[i]) p.gold += p.gold - was[i]; was[i] = p.gold; }); }
for (let i = 0; i < 20 * 6; i++) Sim.step(S, 1 / 20);
// a show, not a match: the dear towers stand at high levels, some in their final forms, and the town cannot fall
for (const t of S.towers) if (t.k) { t.lv = 3 + (t.id * 7 + t.x) % 4; if (t.lv === Sim.MAXLV) t.f = t.id % 2; } else if ((t.id + t.y) % 3 === 0) t.lv = 2 + t.id % 3;
S.lives = 999; S.fx = []; S.rec = []; S.early = []; S.lost = {};
console.error(`level ${S.level}, lives ${S.lives}, ${S.towers.length} towers, by level ${[1, 2, 3, 4, 5, 6].map(l => S.towers.filter(t => t.lv === l).length).join('/')}`);
console.log('window.DEMO = ' + JSON.stringify(Sim.save(S)) + ';');
