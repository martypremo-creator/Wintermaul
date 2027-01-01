// Plays a recorded match again and shows the board as it changed.
//   node tools/replay.js file.txt [every how many levels, default 5]      the file holds a playtest report with its RW1: line
const fs = require('fs'), zlib = require('zlib'), Sim = require('../sim.js');
const code = /RW1:([\w-]+)/.exec(fs.readFileSync(process.argv[2], 'utf8')); if (!code) { console.error('No RW1: line in that file'); process.exit(1); }
const m = JSON.parse(zlib.inflateRawSync(Buffer.from(code[1], 'base64url'), { maxOutputLength: 20e6 })), every = +process.argv[3] || 5, acts = ['build', 'up', 'sell', 'aim', 'give', 'call', 'buy', 'take', 'leave', 'town', 'clean', 'back'];
if (m.v !== Sim.V) { console.error(`Recorded with rules ${m.v}, this is ${Sim.V}. Check out the commit of version ${m.b} first.`); process.exit(1); }
const S = Sim.create(m.o); let at = 0, bad = 0, was = 0; const orders = m.r.map(([d, i, a, ...r]) => [was += d, i, a === 0 ? { a: 'build', k: r[0], x: r[1], y: r[2] } : a === 4 || a === 6 || a === 9 ? { a: acts[a], to: r[0] } : a === 7 || a === 10 ? { a: acts[a], f: r[0] } : r.length ? (r[1] != null ? { a: acts[a], id: r[0], f: r[1] } : { a: acts[a], id: r[0] }) : { a: acts[a] }]);
function show() {
  const walk = Sim.routes(S.grid) || []; console.log(`\n== level ${S.level}, step ${S.n}, ${S.lives} lives, walks ${walk.map(r => r.length).join(' ')}`);
  for (const p of S.P) { const t = S.towers.filter(t => t.o === p.id); console.log(`${Sim.SLOTS[p.id].n.padEnd(7)} ${p.human || p.lord != null ? 'person  ' : 'computer'} ${Sim.FACTIONS[p.fac].name.padEnd(11)} ${String(t.length).padStart(3)} towers worth ${String(p.worth).padStart(5)}, kills ${String(p.kills).padStart(4)}, let past ${String(p.passed).padStart(4)}, base ${p.base}, gold from wood ${p.wood}, by kind ${[0, 1, 2, 3, 4].map(k => t.filter(q => q.k === k).length).join('/')}`); }
  const on = new Set(walk.flat().map(String)); for (let y = 0; y < Sim.H; y++) { let r = ''; for (let x = 0; x < Sim.W; x++) { const t = S.towers.find(t => t.x === x && t.y === y); r += t ? t.k === 0 ? t.lv : 'abcd'[t.k - 1] : Sim.ROCK[y * Sim.W + x] === 1 ? '#' : on.has(x + ',' + y) ? '.' : ' '; } console.log(r); }
}
let seen = 0; while (S.n < m.n && !S.over) { while (at < orders.length && orders[at][0] <= S.n) { if (Sim.exec(S, orders[at][1], orders[at][2])) bad++; at++; } Sim.step(S, 1 / 20); if (S.level >= seen + every) { show(); seen = S.level; } }
show(); console.log(`\nLevels that cost lives: ${JSON.stringify(S.lost)}`);
console.log(bad || String([S.level, S.lives, S.P.map(p => p.kills)]) !== String(m.end) ? `The replay drifted from the real match (${bad} orders refused, real end ${JSON.stringify(m.end)}).` : 'The replay matches the real match exactly.');
