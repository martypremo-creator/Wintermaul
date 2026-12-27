// The Last Fire: six holds down the pass, what comes at each, what is said there, and who asks for a seat on the sled.
// Balance lives here. A wave is [creep, how many at a full gate, which level of the long match it is as hard as, health on top].
// Creeps: 0 rats, 1 wolves, 2 raiders, 3 bats, 4 brutes, 5 shades, 6 shamans, 7 wyverns, 8 golem, 9 the Winter King, 10 colossus, 11 troll.
if (typeof module !== 'undefined') globalThis.Sim = require('./sim.js');
const Holds = (() => {
  const RED = '#e0342f', BLUE = '#2f62d9', PURPLE = '#7a3fb0', YELLOW = '#e8c21c', GREEN = '#33a043', GRAY = '#8b9499', row = (y, a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, y]);
  const one = { packs: 1, soft: .7, late: .15, prefer: [0], lives: 20 };
  const LIST = [
    { id: 'c1', ramp: [.32, 1.35], name: 'Red Hold', col: RED, tier: 2, W: 19, H: 13, exit: [9, 12], hp: 420, start: 130, slots: [{ n: 'Red', col: RED, x: 1, y: 1, w: 17, h: 11 }], spawns: [{ s: 0, x: 9, y: 0 }], doors: [],
      waves: [[0, 6, 1], [2, 5, 2], [1, 6, 3], [0, 12, 4], [4, 4, 5], [2, 8, 6], [1, 8, 7], [0, 20, 8, 1.3]],
      tale: 'The watch at Red Hold has not rung its bell for three mornings. The stove is still warm, the bread is cut, and every pair of boots by the door has been turned to face uphill.',
      job: 'Hold the top of the pass while the people pack the sled. Your towers are the maze: make the walk long.',
      verse: [5, 'Up on the ridge the bell begins to ring. The rope hangs still.'],
      won: 'By morning the yard is trodden flat and the sled is loaded. The stove has gone out by itself, and there are more boots by the door than there were last night.' },
    { id: 'c2', ramp: [.45, 1.7], name: 'Blue Hold', col: BLUE, tier: 3, W: 19, H: 13, exit: [15, 12], hp: 420, start: 190, slots: [{ n: 'Blue', col: BLUE, x: 1, y: 1, w: 17, h: 11 }], spawns: [{ s: 0, x: 3, y: 0 }], doors: [],
      waves: [[2, 7, 3], [3, 6, 4], [0, 14, 5], [1, 8, 6], [3, 8, 7], [4, 5, 8], [7, 3, 9], [2, 9, 10], [3, 12, 11, 1.2]],
      tale: 'The wind drops at Blue Hold and the sky goes on moving. They have stopped the chapel clock with a rag and wound wool around the bell, because the things in the air come down to whatever ticks.',
      job: 'Fliers come here, and they pass over every wall. Anti-air towers are open to you now.',
      verse: [7, 'Something heavy settles on the chapel roof, and the snow slides off in one long sheet.'],
      won: 'The rafters are scored white from end to end with the marks of claws. Under them, on the inside of the door, the marks are lower down, and small.' },
    { id: 'c3', ramp: [.45, 2], name: 'Purple Hold', col: PURPLE, tier: 4, W: 21, H: 15, exit: [16, 14], hp: 500, start: 260, slots: [{ n: 'Purple', col: PURPLE, x: 1, y: 1, w: 19, h: 13 }], spawns: [{ s: 0, x: 4, y: 0 }, { s: 0, x: 0, y: 9, from: 4, pack: .6 }], doors: [],
      waves: [[2, 7, 5], [0, 14, 6], [4, 5, 7], [1, 7, 8], [6, 6, 9], [3, 8, 10], [2, 9, 11], [0, 18, 12], [4, 6, 13], [8, 1, 13, .6]],
      tale: 'There is a second door in the cellar at Purple Hold. The mason bricked it up himself the winter the snow came early, and tonight there is frost on the wrong side of the mortar.',
      job: 'One gate at the top. A second one opens in the left wall at level 4. A Stone golem comes last.',
      verse: [4, 'The bricks come out of the cellar wall one at a time, and are set down on the far side in a neat row.'],
      won: 'The golem goes down on its knees in the yard and stays there, and the snow begins to cover it. The cold that comes up through the cellar smells of turned earth.' },
    { id: 'c4', ramp: [.5, 1.9], name: 'Yellow Hold', col: YELLOW, tier: 5, W: 37, H: 23, exit: [18, 22], hp: 760, start: 360, group: [[0, 1, 2]],
      slots: [{ n: 'Yellow', col: YELLOW, x: 10, y: 1, w: 17, h: 9 }, { n: 'Left yard', col: YELLOW, x: 1, y: 11, w: 17, h: 9 }, { n: 'Right yard', col: YELLOW, x: 19, y: 11, w: 17, h: 9 }], spawns: [{ s: 0, x: 18, y: 0 }],
      doors: [...row(10, 11, 13), ...row(10, 23, 25), ...row(20, 14, 16), ...row(20, 20, 22), ...row(21, 14, 22)], shut: [row(10, 23, 25), row(10, 11, 13)], paths: [[0, 0], [0, 1]],
      waves: [[0, 16, 7], [2, 10, 8], [5, 8, 9], [1, 10, 10], [7, 4, 11], [4, 8, 12], [6, 8, 13], [5, 10, 14], [3, 14, 15], [2, 14, 16], [10, 1, 16, 1.1]],
      tale: 'The road splits at Yellow Hold, and so do they. Half go left and half go right, and they sort themselves at the fork without a sound, the way a congregation finds its pews.',
      job: 'All three yards are yours. The creeps split in two below the first one, so what you build at the top meets all of them.',
      verse: [6, 'Two lines of lanterns come down the road, keeping step.'],
      won: 'In the morning the signpost at the fork has been turned. Both its arms point down the hill, to the town.' },
    { id: 'c5', ramp: [0.5, 2.1], name: 'Green Hold', col: GREEN, tier: 5, W: 19, H: 25, exit: [14, 24], hp: 640, gold: 1.15, start: 420, fall: [0, 6], prefer: [1],
      slots: [{ n: 'Hanne’s yard', col: BLUE, x: 1, y: 1, w: 17, h: 11 }, { n: 'Green', col: GREEN, x: 1, y: 13, w: 17, h: 11 }], spawns: [{ s: 0, x: 14, y: 0 }], doors: row(12, 2, 4),
      waves: [[2, 8, 8], [0, 16, 9], [1, 9, 10], [4, 7, 11], [3, 9, 12], [5, 9, 13], [6, 8, 14], [2, 12, 15], [7, 5, 16], [1, 13, 17], [11, 1, 18, .8]],
      tale: 'Hanne keeps the upper yard and you keep the lower. She has sent her mother down to you on the sled, wrapped in the good blanket, and she raises her lantern to you across the snow.',
      job: 'You hold the lower yard. Hanne holds the one above it with towers of her own, and what gets past her comes to you.',
      verse: [6, 'Hanne’s lantern goes out. After a while it is lit again, and it is carried lower than she carried it.'], fell: 'Her towers are gone. Her yard and her gold are yours.',
      won: 'Her lantern is still burning on the gatepost. The glass has iced over from the inside, and there is a hand in the ice.' },
    { id: 'c6', ramp: [.18, 1.45], name: 'Gray Hold', col: GRAY, tier: 5, W: 25, H: 16, exit: [12, 15], hp: 760, start: 620, lives: 25, slots: [{ n: 'Gray', col: GRAY, x: 1, y: 1, w: 23, h: 14 }], spawns: [{ s: 0, x: 4, y: 0 }, { s: 0, x: 20, y: 0 }], doors: [],
      waves: [[2, 5, 11], [0, 9, 12], [1, 6, 13], [4, 4, 14], [3, 6, 15], [5, 6, 16], [2, 7, 17], [6, 5, 18], [7, 3, 19], [0, 14, 20], [4, 5, 21], [1, 8, 22], [5, 8, 23], [9, 1, 24, .85]],
      tale: 'This is the last door before the town. Everything that got past you on the way down has been standing in the trees since dusk, and the ones you left behind are standing with it, in the order they were left.',
      job: 'Two gates, one wall, and nobody behind you. What you let through comes back here, and so does everyone who stayed. The Winter King comes last.',
      verse: [14, 'He comes on foot. The snow takes no print of him, and the dogs in the town lie down.'],
      won: 'The King goes down in the gateway and the snow closes over him. In the town a shutter opens, then another, and the smoke from the last fire goes straight up.' }];
  // Where a computer builds in each hold: Hanne in her yard, and every hold when tools/balance.js plays it. Worked out by the main game's tools/plans.js.
  const MAZES = {
    c1: ["f6e6d6c6a69686665646261606g3f3e3c3b3a38373634333231301112131415161718191a1b1c1d1e1f1g8f8e8d8c8b8a89888786858483829184a1435547594b5d40af57a"],
    c2: ["0111213151617181a1b1c1d1e1f1g9f9e9d9b9a99989796949392919f2f3f4f6f718171615141333343536375857565554c8c6c5c4929394966387777375d342e5b3a5a7d7"],
    c3: ["ecebeae8e7e6e4e3e2b0b1b2b3b4b5b6b7b8b9baf1g1h1cbab9b8b7b6b5b4b3b2b1b091929394959697989d198979694939291404142444546172737576781717785756573635333230515251261i3h3g3f5g5h5i7h7g7f9"],
    c4: ["03132333435363738393a3b3c3d3e3f3g5f5e5d5c5b5a5958575655545352515g1f1e1d1c1b1a191817161514131211107172737475767778797a7b7c7d7e8f7","g4f4e4c4b4a4847464443424d8e8f7f6d51716151312a0a1b2c2d2c0e111383736f2555657787776959697b8b7b63032d653626181g04193","051525355565758595a5c5d5e5f53827174657g3f3e3d3c3b3a3938373635343332313405061718191a1b1c11211d1e1f1f6f77831d8d7b6b77797"],
    c5: ["c0d1e2f23a29191817161514131211e3e4e5e7e8f9g4303132343536377a7978767574737148596756d9c9b9a98393a3c39897b4b5b69695c7514354d59091f062f6b799","302011cac9d9e8f81213141516171819f7f6f5f4f3f23a3938373635343332505152535456575859e1d1c1b1657585a5b5c5a29282d3d4d6737a79787796979899b8b7b39071f194fa"],
    c6: ["m9l9k9j9i9g9f9e9c9b989796949392919adbccbdbebgbhbibkblb1a1b1c0717274757678797a7b7c6d6e6g6h6i6k6l6m4l4k4j4i4h4g4f4e4d4c4b48474644434240111214151618191a1b1c2d2e2g2h2i2k2l213153d3c3b5a5b5c7d7c7b9a32537293a5365576l7d8f7h8l1b2d0lcddfchd95j7aajcf1h0j1"] };
  LIST.forEach((h, i) => { h.n = i; const { n, tale, won, verse, fell, ...m } = h; Sim.MAPS[h.id] = { ...one, mazes: MAZES[h.id], d: h.job, shut: [[], []], paths: h.spawns.map((_, i) => [i, 0]), ...m }; });

  // Two people ask for the one seat after each of the first five holds. do: what they give for the rest of the campaign.
  const PEOPLE = [
    [{ id: 'orla', n: 'Orla, the smith', job: 1, d: 'All towers deal 12% more damage', do: { dmg: .12 }, t: 'Her hammer is wrapped in her child’s coat. She has not said where the child is.' }, { id: 'tam', n: 'Tam, the woodcutter', job: 0, d: '80 more gold at the start of every hold', do: { gold: 80 }, t: 'He has carried the wood in every night for thirty years, and he keeps counting the sticks.' }],
    [{ id: 'ede', n: 'Sister Ede', job: 1, d: 'Fliers take 30% more damage', do: { air: .3 }, t: 'She has the bell clapper under her shawl, and holds it still with both hands.' }, { id: 'joss', n: 'Joss, the lookout', job: 0, d: 'All towers reach 0.4 tiles further', do: { r: .4 }, t: 'He has not closed his eyes since the bell stopped. They are very dry, and very clear.' }],
    [{ id: 'brann', n: 'Brann, the mason', job: 0, d: 'Selling a tower gives back all its gold', do: { sell: 1 }, t: 'There is mortar under his nails, still wet. He says it never set.' }, { id: 'karr', n: 'Widow Karr', job: 1, d: 'Every kill pays 12% more gold', do: { pay: .12 }, t: 'She has sewn her coins into her hem, and she clinks when she breathes.' }],
    [{ id: 'ilse', n: 'Ilse, the midwife', job: 1, d: '6 more lives in every hold', do: { lives: 6 }, t: 'She has washed her hands again and again in the snow, and they are steaming.' }, { id: 'hob', n: 'Hob, the gravedigger', job: 0, d: 'Bosses take 30% more damage', do: { big: .3 }, t: 'He dug eleven this week. This morning he filled in eleven, and none of them were heavy.' }],
    [{ id: 'marit', n: 'Marit, Hanne’s mother', job: 1, d: 'Your base starts as a Longhouse: +25% damage, more wood', do: { base: 1 }, t: 'She has laid the good blanket on the seat beside her, folded, for one more.' }, { id: 'nils', n: 'Nils, the lantern boy', job: 0, d: 'Creeps walk 8% slower', do: { slow: .08 }, t: 'He walks behind the sled with his light, and nothing on the road will step into it.' }]];
  const HANNE = 'Hanne', first = p => p.id === 'karr' ? 'Widow Karr' : p.id === 'ede' ? 'Sister Ede' : p.n.split(',')[0];

  // run: { won: { holdIndex: { lives, got: {creep: n} } }, seat: [index picked after hold i] }
  const bonus = run => run.seat.reduce((o, s, i) => { if (s != null && PEOPLE[i]) for (const [k, v] of Object.entries(PEOPLE[i][s].do)) o[k] = (o[k] || 0) + v; return o; }, {});
  const passed = (run, i) => Object.entries(run.won[i]?.got || {}).map(([k, n]) => [+k, n]);
  // At Gray Hold: on even levels what one earlier hold let through, on odd ones who was left there, and Hanne near the end.
  function extra(run) {
    const l = []; for (let i = 0; i < 5; i++) { for (const [k, n] of passed(run, i)) l.push({ l: 2 + i * 2, k, n, hp: Sim.CREEPS[k].boss ? .3 : .45 }); if (run.seat[i] != null) l.push({ l: 3 + i * 2, k: 5, n: 1, hp: 2.2, who: first(PEOPLE[i][1 - run.seat[i]]) }); }
    l.push({ l: 13, k: 5, n: 1, hp: 3, who: HANNE }); return l;
  }
  const setup = (run, i, fac, diff, seed) => { const b = { ...bonus(run) }; return { map: LIST[i].id, slot: Sim.MAPS[LIST[i].id].prefer[0], fac, diff, seed: seed || Math.floor(Math.random() * 1e9), rules: { push: 0, strike: 0, grave: 1, trick: 1, air: 0 }, camp: { bo: b, extra: i === 5 ? extra(run) : [] } }; };
  return { LIST, PEOPLE, setup, passed, first, HANNE };
})();
if (typeof module !== 'undefined') module.exports = Holds;
