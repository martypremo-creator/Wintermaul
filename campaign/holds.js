// The Last Fire: two parts, ten holds, what comes at each, what is said there, and who asks for a seat on the sled.
// Balance lives here. tough: how much more health everything has now that a hero fights there too. A wave is [creep, how many at a full gate, which level of the long match it is as hard as, health on top].
// Creeps: 0 rats, 1 wolves, 2 raiders, 3 bats, 4 brutes, 5 shades, 6 shamans, 7 wyverns, 8 golem, 9 the Winter King, 10 colossus, 11 troll.
if (typeof module !== 'undefined') globalThis.Sim = require('./sim.js');
const Holds = (() => {
  const RED = '#e0342f', BLUE = '#2f62d9', PURPLE = '#7a3fb0', YELLOW = '#e8c21c', GREEN = '#33a043', GRAY = '#8b9499', row = (y, a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, y]);
  const one = { packs: 1, soft: .7, late: .15, prefer: [0], lives: 20 };
  // The ground of each yard, so that no two of them want the same maze. The signs are explained in tools/build.js.
  const YARD = {
    river: ['.................', '.................', '.................', '.........=====...', '....===========~~', '==~~=====.....=~~', '==~~=............', '.................', '.................', '.................', '.................'],
    ruins: ['...................', '...................', '....####....###....', '...................', '...........#.......', '..##.......#....##.', '...........#.......', '.....###...........', '...........#####...', '.##................', '.......##.......##.', '...................', '...................'],
    stones: ['.................', '..##.....##......', '..##.....##...##.', '..............##.', '.....##..........', '.....##.....##...', '............##...', '.##..............', '.................'],
    pond: ['.................', '.................', '....~~~~~~~~~....', '...~~~~~~~~~~~...', '...~~~~~~~~~~~...', '....~~~~~~~~~....', '.................', '.................', '.................'],
square: ['.......................', '.........#####.........', '.......................', '....#.............#....', '....#.............#....', '....#..#.......#..#....', '....#..#_______#..#....', '....#..#_______#..#....', '....#..#_______#..#....', '....#..#.......#..#....', '....#.............#....', '....#.............#....', '.......................', '.........#####.........', '.......................'],
    wood: ['..............##.....', '..##......#.####.....', '...##.....#..####....', '...##.....#.....#.#..', '#...#.....###...###..', '##..##....#.###..#...', '.....#....##.....#...', '..#..###..####...#...', '..#######....#.......', '..######....##.......', '..#.##.##............', '.....#....#..........', '.....##...##.####....'],
    statues: ['.....................', '.....................', '.....................', '......#.......#......', '.....................', '.....................', '......#.......#......', '.....................', '.....................', '......#.......#......', '.....................', '.....................', '.....................'],
    ashes: Array.from({ length: 14 }, (_, y) => y > 4 && y < 9 ? '.........#####.........' : '.......................') };
  // King's Road in version 8 began with these walls standing. Kept so that a mission begun there opens; nothing new uses it.
  const STOOD = [[3, 1, 9], [3, 12, 20], [6, 4, 12], [6, 15, 21], [9, 1, 8], [9, 11, 19], [11, 5, 14]].flatMap(([y, a, b]) => row(y, a, b));
  const LIST = [
    { id: 'c1', ramp: [.32, 1.35], name: 'Red Hold', col: RED, tier: 2, W: 19, H: 13, exit: [9, 12], hp: 420, start: 130, slots: [{ n: 'Red', col: RED, x: 1, y: 1, w: 17, h: 11 }], spawns: [{ s: 0, x: 9, y: 0 }], doors: [],
      spots: [{ id: 'cage', x: 19.4, y: 9, need: 3, from: 2, till: 4 }, { id: 'cage', x: 19.4, y: 3, need: 3, from: 5, till: 7 }],
      waves: [[0, 6, 1], [2, 5, 2], [1, 6, 3], [0, 12, 4], [4, 4, 5], [2, 8, 6], [1, 8, 7], [0, 20, 8, 1.3]],
      deed: 'Two hay carts lie tipped over by the right wall. Send Joren to one, and after 3 seconds two more people reach the sled.',
      job: 'Hold the top of the pass while the people pack the sled. Your towers are the maze: make the walk long.' },
    { id: 'd2', was: { id: 'c2' }, ground: [YARD.river], tough: 1.7, ramp: [.45, 1.7], name: 'Blue Hold', col: BLUE, tier: 3, W: 19, H: 13, exit: [15, 12], hp: 420, start: 190, slots: [{ n: 'Blue', col: BLUE, x: 1, y: 1, w: 17, h: 11 }], spawns: [{ s: 0, x: 3, y: 0 }], doors: [],
      spots: [{ id: 'bell', x: 19.6, y: 8, need: 1 }],
      waves: [[2, 7, 3], [3, 6, 4], [0, 14, 5], [1, 8, 6], [3, 8, 7], [4, 5, 8], [7, 3, 9], [2, 9, 10], [3, 12, 11, 1.2]],
      deed: 'Send Joren to the chapel bell and he rings it. Every flier lands for 5 seconds, where all of your towers can hit it.',
      job: 'A river cuts the yard in two, with ice over it in two places. Creeps run on ice, and no tower stands on it. Fliers pass over everything.' },
    { id: 'd3', was: { id: 'c3' }, ground: [YARD.ruins], tough: 1.2, ramp: [.5, 2.05], name: 'Purple Hold', col: PURPLE, tier: 4, W: 21, H: 15, exit: [16, 14], hp: 500, start: 260, slots: [{ n: 'Purple', col: PURPLE, x: 1, y: 1, w: 19, h: 13 }], spawns: [{ s: 0, x: 4, y: 0 }, { s: 0, x: 0, y: 9, from: 4, pack: .6 }], doors: [],
      spots: [{ id: 'bricks', x: -.25, y: 9 }],
      waves: [[2, 7, 5], [0, 14, 6], [4, 5, 7], [1, 7, 8], [6, 6, 9], [3, 8, 10], [2, 9, 11], [0, 18, 12], [4, 6, 13], [8, 1, 13, .6]],
      deed: 'Joren can lean on the bricked-up gate and keep it shut a while longer. And from here on somebody offers him help, at a price.',
      job: 'The walls of old houses still stand in the yard, and a maze has to use them. A second gate opens in the left wall at level 4. A Stone golem comes last.' },
    { id: 'd4', was: { id: 'c4' }, ground: [null, YARD.stones, YARD.pond], ramp: [.5, 1.9], name: 'Yellow Hold', col: YELLOW, tier: 5, W: 37, H: 23, exit: [18, 22], hp: 760, start: 360, group: [[0, 1, 2]], camp: [[6, 2], null, null],
      slots: [{ n: 'Yellow', col: YELLOW, x: 10, y: 1, w: 17, h: 9 }, { n: 'Left yard', col: YELLOW, x: 1, y: 11, w: 17, h: 9 }, { n: 'Right yard', col: YELLOW, x: 19, y: 11, w: 17, h: 9 }], spawns: [{ s: 0, x: 18, y: 0 }],
      doors: [...row(10, 11, 13), ...row(10, 23, 25), ...row(20, 14, 16), ...row(20, 20, 22), ...row(21, 14, 22)], shut: [row(10, 23, 25), row(10, 11, 13)], paths: [[0, 0], [0, 1]],
      spots: [{ id: 'sign', x: 18, y: 10, need: 1.5 }],
      waves: [[0, 16, 7], [2, 10, 8], [5, 8, 9], [1, 10, 10], [7, 4, 11], [4, 8, 12], [6, 8, 13], [5, 10, 14], [3, 14, 15], [2, 14, 16], [10, 1, 16, 1.1]],
      deed: 'Send Joren to the signpost at the fork and he turns it. Everyone takes the road it points to.',
      job: 'The creeps split in two below the first yard. The left yard is full of boulders, and the right one is a frozen pond.' },
    { id: 'd5', was: { id: 'c5' }, breaks: [4, 11], tough: .95, ramp: [.55, 2.25], name: 'Green Hold', col: GREEN, tier: 5, W: 19, H: 25, exit: [14, 24], hp: 640, gold: 1.15, start: 420, fall: [0, 6], prefer: [1],
      slots: [{ n: 'Hanne’s yard', col: BLUE, x: 1, y: 1, w: 17, h: 11 }, { n: 'Green', col: GREEN, x: 1, y: 13, w: 17, h: 11 }], spawns: [{ s: 0, x: 14, y: 0 }], doors: row(12, 2, 4),
      spots: [{ id: 'lantern', x: 19.4, y: 7 }],
      waves: [[2, 8, 8], [0, 16, 9], [1, 9, 10], [4, 7, 11], [3, 9, 12], [5, 9, 13], [6, 8, 14], [4, 6, 15], [7, 5, 16], [1, 13, 17], [11, 1, 18, .8]],
      deed: 'Hanne’s yard falls at level 6. While Joren stands in it with her, she holds out, for up to three levels.',
      job: 'Brutes don’t walk your maze here. They go straight for the door and knock down the first tower in their way. The Rime troll knocks down all of them. Hanne holds the yard above yours.' },
    { id: 'd6', was: { id: 'c6', H: 16, exit: [12, 15], slots: [{ n: 'Gray', col: GRAY, x: 1, y: 1, w: 23, h: 14 }], spawns: [{ s: 0, x: 4, y: 0 }, { s: 0, x: 20, y: 0 }] }, hearth: 1, camp: [[-4, 11]], ground: [YARD.square], town: [12, 16],
      lanes: [[[5, 4], [12, 3], [19, 4], [20, 12], [12, 14], [12, 8]], [[19, 13], [12, 14], [5, 13], [4, 4], [12, 3], [12, 8]], [[19, 3], [20, 13], [12, 14], [12, 8]], [[5, 14], [4, 4], [12, 3], [12, 8]]],
      tough: 1.2, ramp: [.09, 1.9], name: 'Gray Hold', col: GRAY, tier: 5, W: 25, H: 17, exit: [12, 8], hp: 760, start: 780, lives: 25, slots: [{ n: 'Gray', col: GRAY, x: 1, y: 1, w: 23, h: 15 }], spawns: [{ s: 0, x: 0, y: 8 }, { s: 0, x: 24, y: 8 }, { s: 0, x: 12, y: 0, from: 5, pack: .7 }, { s: 0, x: 12, y: 16, from: 9, pack: .7 }], doors: [],
      spots: [{ id: 'pyre', x: 12, y: 8, need: 3, st: 1 }],
      waves: [[2, 5, 11], [0, 7, 12], [1, 4, 12], [4, 3, 13], [3, 5, 15], [5, 6, 16], [2, 7, 17], [6, 5, 18], [7, 3, 19], [0, 14, 20], [4, 5, 21], [1, 8, 22], [5, 8, 23], [9, 1, 24, .85]],
      deed: 'The bonfire makes all towers up to 25% stronger, and it burns down. Joren can feed it.',
      job: 'The last fire burns in the middle, and they come for it from all sides: left and right at first, from the top at level 5, from below at level 9. What you let through comes back here, and so does everyone who stayed.' },
    // Part two: Captain Wren, and the Warden who held Gray Hold.
    { id: 'c7', tough: 1.2, ramp: [.35, 1.05], name: 'The Thorn Gates', col: '#4f9d6b', tier: 5, W: 21, H: 31, exit: [10, 30], hp: 760, start: 480, group: [[0, 1, 2]], look: 2, lose: [[2, 5], [1, 9]],
      slots: [{ n: 'Last Gate', col: '#4f9d6b', x: 1, y: 21, w: 19, h: 9 }, { n: 'Second Gate', col: '#4f9d6b', x: 1, y: 11, w: 19, h: 9 }, { n: 'First Gate', col: '#4f9d6b', x: 1, y: 1, w: 19, h: 9 }], spawns: [{ s: 2, x: 10, y: 0 }], doors: [...row(10, 3, 5), ...row(20, 15, 17)],
      spots: [{ id: 'winch', x: 21.2, y: 7, need: 3, room: 2 }, { id: 'winch', x: 21.2, y: 17, need: 3, room: 1 }],
      waves: [[2, 8, 8], [1, 9, 9], [0, 16, 10], [5, 8, 11], [4, 8, 12], [3, 9, 13], [6, 8, 14], [2, 12, 15], [1, 12, 16], [7, 5, 17], [4, 10, 18], [5, 12, 19], [10, 1, 20, .8]],
      deed: 'Each lost gate has a winch. If Wren turns it before the gate falls, you get all the gold back instead of half.',
      job: 'Three gates, one behind the other. The First Gate falls at level 5 and the Second at level 9, whatever you do. Towers lost with a gate give back half their gold.' },
    { id: 'e8', was: { id: 'c8', spawns: [{ s: 0, x: 4, y: 0 }] }, mid: { id: 'd8', stood: STOOD }, ground: [YARD.statues], tough: 1.05, ramp: [.14, 1.4], name: 'The King’s Road', col: '#5b8fc9', tier: 5, W: 23, H: 15, exit: [18, 14], hp: 620, start: 580, tithe: [.25, 0], slots: [{ n: 'The road', col: '#5b8fc9', x: 1, y: 1, w: 21, h: 13 }], spawns: [{ s: 0, x: 4, y: 0 }, { s: 0, x: 22, y: 3, from: 5, pack: .6 }], doors: [],
      spots: [{ id: 'stone', x: 23.7, y: 11, need: 3 }],
      waves: [[2, 8, 10], [1, 9, 11], [2, 12, 12], [4, 7, 13], [3, 9, 14], [1, 12, 15], [6, 8, 16], [2, 14, 17], [4, 10, 18], [7, 5, 19], [2, 18, 20], [11, 1, 20, .7]],
      deed: 'The King counts through the stone by the road. Send Wren to it and he takes nothing for the next two levels.',
      job: 'A second gate opens in the right wall at level 5, close to the way out. Whenever a level starts, the King takes a quarter of the gold you have not spent.' },
    { id: 'd9', was: { id: 'c9', spawns: [{ s: 0, x: 18, y: 0 }, { s: 0, x: 0, y: 3, from: 6, pack: .6 }] }, ground: [YARD.wood], turn: 6, wild: 1, tough: 1.2, ramp: [.17, 1.35], name: 'The Quiet', col: '#8f7bd0', tier: 5, W: 23, H: 15, exit: [4, 14], hp: 640, start: 560, tithe: [.33, 6], slots: [{ n: 'The birches', col: '#8f7bd0', x: 1, y: 1, w: 21, h: 13 }], spawns: [{ s: 0, x: 18, y: 0 }], doors: [],
      spots: [{ id: 'archer', x: 23.6, y: 5, need: 4, from: 6 }, { id: 'archer', x: 23.6, y: 11, need: 4, from: 6 }, { id: 'archer', x: -1.6, y: 11, need: 4, from: 6 }],
      waves: [[5, 8, 11], [0, 16, 12], [2, 10, 13], [3, 9, 14], [4, 7, 15], [5, 8, 16], [1, 9, 17], [6, 7, 18], [7, 4, 19], [0, 20, 20], [4, 9, 21], [8, 1, 21, .8]],
      deed: 'From level 6 three of her archers stand frozen beside the road. Wren can wake them, and they shoot for you.',
      job: 'Thick woods, and little room between the trees. Until level 6 the King takes a third of your unspent gold at every level. Then Wren turns on him: the gold comes back, and from there on they come in where they used to go out.' },
    { id: 'd10', was: { id: 'c10' }, ground: [YARD.ashes], breaks: [4, 9], tough: .98, ramp: [.06, 1.35], name: 'The Warden’s Door', col: '#c9b37a', tier: 5, W: 25, H: 16, exit: [12, 15], hp: 800, start: 860, lives: 25, boss: 'The Warden', slots: [{ n: 'The gate', col: '#c9b37a', x: 1, y: 1, w: 23, h: 14 }], spawns: [{ s: 0, x: 4, y: 0 }, { s: 0, x: 20, y: 0 }], doors: [],
      waves: [[2, 5, 13], [1, 5, 14], [5, 4, 15], [3, 5, 16], [4, 4, 17], [0, 12, 18], [6, 3, 19], [7, 2, 20], [2, 7, 21], [5, 7, 22], [10, 1, 22, .7], [1, 10, 23], [4, 8, 24], [9, 1, 25, .85]],
      deed: 'Send Wren close to the Warden and she says his name. He stops for 5 seconds. It works three times.',
      job: 'He knows your mazes. His Brutes go straight for the door and knock down the first tower in their way, and the Warden knocks down all of them. Everyone he saved walks with him.' }];
  // Where a computer builds in each hold: Hanne in her yard, and every hold when tools/balance.js plays it. Worked out by the main game's tools/plans.js.
  const MAZES = {
    c1: ["f6e6d6c6a69686665646261606g3f3e3c3b3a38373634333231301112131415161718191a1b1c1d1e1f1g8f8e8d8c8b8a89888786858483829184a1435547594b5d40af57a"],
    c2: ["0111213151617181a1b1c1d1e1f1g9f9e9d9b9a99989796949392919f2f3f4f6f718171615141333343536375857565554c8c6c5c4929394966387777375d342e5b3a5a7d7"],
    c3: ["ecebeae8e7e6e4e3e2b0b1b2b3b4b5b6b7b8b9baf1g1h1cbab9b8b7b6b5b4b3b2b1b091929394959697989d198979694939291404142444546172737576781717785756573635333230515251261i3h3g3f5g5h5i7h7g7f9"],
    c4: ["03132333435363738393a3b3c3d3e3f3g5f5e5d5c5b5a5958575655545352515g1f1e1d1c1b1a191817161514131211107172737475767778797a7b7c7d7e8f7","g4f4e4c4b4a4847464443424d8e8f7f6d51716151312a0a1b2c2d2c0e111383736f2555657787776959697b8b7b63032d653626181g04193","051525355565758595a5c5d5e5f53827174657g3f3e3d3c3b3a3938373635343332313405061718191a1b1c11211d1e1f1f6f77831d8d7b6b77797"],
    c5: ["c0d1e2f23a29191817161514131211e3e4e5e7e8f9g4303132343536377a7978767574737148596756d9c9b9a98393a3c39897b4b5b69695c7514354d59091f062f6b799","302011cac9d9e8f81213141516171819f7f6f5f4f3f23a3938373635343332505152535456575859e1d1c1b1657585a5b5c5a29282d3d4d6737a79787796979899b8b7b39071f194fa"],
    c6: ["m9l9k9j9i9g9f9e9c9b989796949392919adbccbdbebgbhbibkblb1a1b1c0717274757678797a7b7c6d6e6g6h6i6k6l6m4l4k4j4i4h4g4f4e4d4c4b48474644434240111214151618191a1b1c2d2e2g2h2i2k2l213153d3c3b5a5b5c7d7c7b9a32537293a5365576l7d8f7h8l1b2d0lcddfchd95j7aajcf1h0j1"],
    c7: ["i6h6g6f6d6c6b6a6867666463626e0f0g1h2h317151413121138g430313233e5e4e3e23457555453525170717273749594939291b0b1b2b3c4d2i078h4b497", "e84030f7g7h7211112h6h5h4h3h2h113141617f0f1f2f3f4f5484746454442606162636465666788878685848381e5d6c7b7a792a2b2c2d1a0a6a5a4c3332527b0d3", "061626364656768696b6c6d6f6g6h6i4h4g4f4e4d4c4b4a494847464544434241402122232425262728292a2b2d2e2f2g2h2486738a0c1e0h1h788a7c8f0e7"],
    c8: ["4042444648494agcgbgag8g7g6g4g3g2h1i1j131211b2b3b5b6b7b8b9babbbcbf1e1d1c1b1a1918161da09192911727374767778d9d8d6d5d4c3e3f58999a9b9b3a394b8b7b6b5959697031323352515k3j3i3h5i5j5k7j7i7h9i9j91617jajb5365576993e7eb"],
    c9: ["091929394959698999a9b9cadaeagahaiak7j7i7g7f7e7c7b797877757473727174c2b3b5b1bg0g1h1i1j27a7b9c9bjbbbdc16141312j3j4214041424445666564636261338082838485a6a5a4a3j5b2b1i5h5g5f5e5d5c5c2d2e2f3g3h3c4d8f9h8j9fb00hcd0k091e325"] };
  MAZES.c10 = MAZES.c6; const OLD = { ...MAZES };
  // The same for the grounds of version 8, worked out by tools/mazes.js.
  Object.assign(MAZES, { d5: MAZES.c5,
    d2: ["24341828384858788898b8c8e8f8g8f6e2303221f112g367a6a7865152537071729192d0c1c5c6193a00597a99baa1d9"],
    d3: ["a7a9aaabacb3f9808182848688893848f18bd6e6f6i6g2h3f4b1h1h8d007175a5b5c3a2bd41121311645556443a1930b953b7bhb12136536"],
    d4: ["112131415161718191a1b1c1d1e1f1g103132333435363738393a3b3c3d3e3f3152535455565758595a5b5c5d5e5f5g507172737475767778797a7b7c7d7e7f7", "b0c073833646b7b8d443041424505111e8f8e17194959697777857f5g5", "06162636465666768696a6b6c7d7e7f73860314151221314f1f2f3f4f5f611d0d1d2"],
    d9: ["i8i9ibj2977071727475251b1151j6k6j863fagahaf6f8139183i0c2j4ka1709e485"],
    e8: ["4042444648494agcgbgag8g7g6g4g3g2h1i1j131211b2b3b5b6b7b8b9babbbcbf1e1d1c1b1a1918161da09192911727374767778d9d8d6d5d4c3f58999a9b9b3a394b8b7b6b5959697031323352515k3j3i3h5i5j5k7j7i7h9i9j91617jajb53655793e7eb"],
    d10: ["3b4b5b7b8b9babbbdbebfbgbhbibjbkblbmb2a05152545657585e9f9g9h9i9j9k9l9171819314151617191a1b1d1e1f1h1i1j1k1l1m11222l3l4l5l6l7l8g2g3g4g5e3e4f6c2c3a3a48283535433i3j3k3h6i6j536373868696a49578977j7ca1b1c3d"],
    d6: ["5a6a8a9abacadaeagaha303132e2e3e4627282j25170g1g2g3i1k1ce8494b4c463jckda3l1l3m3k4k5k6k7k8k9kalb8c3c2dldc2c5f0m86c7c5d08281112131516171d2a7eabdcfbfcfdiehdcc2436m93d1a1b"] });
  LIST.forEach((h, i) => {
    h.n = i; const { n, was, ...m } = h, map = (m, z) => ({ ...one, mazes: z, d: h.job, shut: [[], []], paths: m.spawns.map((_, i) => [i, 0]), ...m }); Sim.MAPS[h.id] = map(m, MAZES[h.id]);
    // The same hold on its old open yard, for holds begun or won before version 8.
    if (was) { const { ground, cap, breaks, stood, dull, turn, wild, hearth, town, lanes, ...o } = m; h.was = { ...o, ...was }; Sim.MAPS[was.id] = map(h.was, OLD[was.id]); if (h.mid) Sim.MAPS[h.mid.id] = map({ ...h.was, ...h.mid }, OLD[was.id]); }
  });
  const at = id => LIST.findIndex(h => h.id === id || h.was?.id === id || h.mid?.id === id), geo = (i, z) => { const h = LIST[i]; return z && h.was && z.m !== h.id ? h.was : h; };

  // Two people ask for the one seat after each of the first five holds. do: what they give for the rest of the campaign.
  const PEOPLE = [
    [{ id: 'orla', n: 'Orla, the smith', job: 1, d: 'All towers deal 12% more damage', do: { dmg: .12 }, t: 'Her hammer is wrapped in her child’s coat. She has not said where the child is.' }, { id: 'tam', n: 'Tam, the woodcutter', job: 0, d: '80 more gold at the start of every hold', do: { gold: 80 }, t: 'He has carried the wood in every night for thirty years, and he keeps counting the sticks.' }],
    [{ id: 'ede', n: 'Sister Ede', job: 1, d: 'Fliers take 30% more damage', do: { air: .3 }, t: 'She has the bell clapper under her shawl, and holds it still with both hands.' }, { id: 'joss', n: 'Joss, the lookout', job: 0, d: 'All towers reach 0.4 tiles further', do: { r: .4 }, t: 'He has not closed his eyes since the bell stopped. They are very dry, and very clear.' }],
    [{ id: 'brann', n: 'Brann, the mason', job: 0, d: 'Selling a tower gives back all its gold', do: { sell: 1 }, t: 'There is mortar under his nails, still wet. He says it never set.' }, { id: 'karr', n: 'Widow Karr', job: 1, d: 'Every kill pays 12% more gold', do: { pay: .12 }, t: 'She has sewn her coins into her hem, and she clinks when she breathes.' }],
    [{ id: 'ilse', n: 'Ilse, the midwife', job: 1, d: '6 more lives in every hold', do: { lives: 6 }, t: 'She has washed her hands again and again in the snow, and they are steaming.' }, { id: 'hob', n: 'Hob, the gravedigger', job: 0, d: 'Bosses take 30% more damage', do: { big: .3 }, t: 'He dug eleven this week. This morning he filled in eleven, and none of them were heavy.' }],
    [{ id: 'marit', n: 'Marit, Hanne’s mother', job: 1, d: 'Your base starts as a Longhouse: +25% damage, more wood', do: { base: 1 }, t: 'She has laid the good blanket on the seat beside her, folded, for one more.' }, { id: 'nils', n: 'Nils, the lantern boy', job: 0, d: 'Creeps walk 8% slower', do: { slow: .08 }, t: 'He walks behind the sled with his light, and nothing on the road will step into it.' }], null,
    // Part two: Wren keeps one of two memories each time, and the King has the other.
    [{ id: 'aim', n: 'How to breathe before the shot', d: 'All towers deal 15% more damage', do: { dmg: .15 }, t: 'Her father’s hand flat between her shoulders, and the string against her lip.' }, { id: 'wood', n: 'Every path in the wood', d: 'Creeps walk 10% slower', do: { slow: .1 }, t: 'Where the ground is soft, and where the roots lift, and which stone turns underfoot.' }],
    [{ id: 'sis', n: 'Her sister’s name', d: '8 more lives in every hold', do: { lives: 8 }, t: 'Two short sounds, called up a stair in the evening, when the soup was on the table.' }, { id: 'eye', n: 'The view from the high wall', d: 'All towers reach 0.5 tiles further', do: { r: .5 }, t: 'The whole wood in October, red to the edge of the sky, and smoke standing over one roof.' }],
    [{ id: 'face', n: 'His face without the crown', d: 'Bosses take 35% more damage', do: { big: .35 }, t: 'Tired, unshaven, a year ago at the gate, asking whether she had any bread to spare.' }, { id: 'oath', n: 'The oath of the Thorn Gates', d: '200 more gold at the start of the last hold', do: { gold: 200 }, t: 'Forty voices in the frost, and one of them hers, and none of them quite together.' }]];
  // The hero grows by one level for every hold held, and learns one of two things there.
  const SKILLS = [
    [{ id: 'sweep', n: 'Wide swing', d: 'Every swing hits three creeps' }, { id: 'wall', n: 'Shield wall', d: 'Holds two more creeps, and each one longer' }],
    [{ id: 'throw', n: 'Axe throw', d: 'Throws an axe at fliers and creeps up to 5 tiles away' }, { id: 'horn', n: 'War horn', d: 'Towers within 3 tiles of him deal 35% more damage' }],
    [{ id: 'slam', n: 'Ground slam', d: 'Stuns everything around him every 9 seconds' }, { id: 'wind', n: 'Second wind', d: 'Gets up after 5 seconds instead of 15, and heals twice as fast' }],
    [{ id: 'slayer', n: 'Giant killer', d: 'Triple damage to bosses' }, { id: 'brand', n: 'Burning axe', d: 'Everything he hits goes on burning' }],
    [{ id: 'oath', n: 'For those who stayed', d: 'Hits much harder' }, { id: 'ward', n: 'Not past me', d: 'The first three creeps to reach the door are thrown back to the gate' }], null,
    [{ id: 'split', n: 'Three arrows', d: 'Every shot hits three creeps' }, { id: 'pin', n: 'Pinning shot', d: 'Everything she hits is slowed by 30%' }],
    [{ id: 'far', n: 'The long shot', d: 'Reaches 2 tiles further' }, { id: 'horn', n: 'Captain’s call', d: 'Towers within 3 tiles of her deal 35% more damage' }],
    [{ id: 'volley', n: 'Volley', d: 'Arrows rain on a whole group every 8 seconds' }, { id: 'slayer', n: 'Between the eyes', d: 'Triple damage to bosses' }]];
  const level = (run, at) => 1 + Object.keys(run.won).filter(i => part(+i) === part(at) && +i < at).length, learned = (run, at) => Object.fromEntries((run.sk || []).map((s, i) => s != null && SKILLS[i] && i < at && part(i) === part(at) ? [SKILLS[i][s].id, 1] : null).filter(Boolean));
  const hero = (run, at) => ({ w: at < 6 ? 'joren' : 'wren', lv: level(run, at), sk: learned(run, at), c: at === 7 ? 1 : at < 6 ? Math.min(1, dark(run, at) / 8) : 0, gift: at > 1 && at < 6 ? 1 : 0, left: at < 6 ? sled(run, at) : null });
  // The people on Pell's sled. Eight set out; every hold adds those who were found and the one who got the seat; every use of
  // the King's power takes one. Only the try that held the hold counts.
  const START = 8, sum = (run, at, k) => Object.entries(run.won).reduce((a, [i, w]) => a + (+i < Math.min(6, at) ? w[k] || 0 : 0), 0), dark = (run, at) => sum(run, at, 'dark'), sled = (run, at) => Math.max(0, START + 2 * sum(run, at, 'found') + run.seat.filter((s, i) => s != null && i < Math.min(5, at)).length - dark(run, at));
  const GONE = ['Pia', 'Old Anders', 'The Holm boy', 'Bettan', 'Signe', 'Rolf', 'Mother Agda', 'Little Mats', 'Jon the piper', 'Elsa Holm', 'The baker', 'Father Lorens', 'Greta', 'Nob', 'Aunt Sif', 'Kettil'];
  const HANNE = 'Hanne', first = p => p.id === 'karr' ? 'Widow Karr' : p.id === 'ede' ? 'Sister Ede' : p.n.split(',')[0];

  // run: { won: { holdIndex: { lives, got: {creep: n} } }, seat: [index picked after hold i] }
  const part = i => i < 6 ? 0 : 1, bonus = (run, at) => run.seat.reduce((o, s, i) => { if (s != null && PEOPLE[i] && part(i) === part(at) && i < at) for (const [k, v] of Object.entries(PEOPLE[i][s].do)) o[k] = (o[k] || 0) + v; return o; }, {});
  const passed = (run, i) => Object.entries(run.won[i]?.got || {}).map(([k, n]) => [+k, n]);
  // What stood in a hold when it ended: { f: builder, t: 'x y tower level' for each tower, w: tiles the creeps had to walk }.
  // run.maze[i]: from the hold that counts. run.ruin[i]: from the last time it fell.
  const num = v => parseInt(v, 36), towers = z => (z?.t.match(/.{4}/g) || []).map(q => [...q].map(num));
  const layout = S => ({ m: S.map, f: S.P[S.me].fac, t: S.towers.filter(t => Sim.owner(S, t.o) === S.me).map(t => [t.x, t.y, t.k, t.lv].map(v => v.toString(36)).join('')).join(''), w: Math.round((Sim.routes(S.grid) || []).reduce((a, r) => a + r.length, 0) / (Sim.routes(S.grid)?.length || 1)) });
  // Every hold above still shoots: it takes up to 3% off the health of everything that comes down the pass in each later hold of its part.
  // The full share is for a hold with as much gold in its towers as a computer puts there (PAR). A hold that fell gives half of what it had.
  const PAR = [2200, 2900, 3800, 3600, 5600, 10000, 5400, 5900, 7300, 9000], COST = [0, 1, 2, 4.1, 8.5, 17.7, 36.7]; // COST: gold in a tower by level, as a multiple of its price
  const worth = z => towers(z).reduce((a, [, , k, l]) => a + Sim.FACTIONS[z.f].towers[k].cost * COST[l], 0);
  const share = (run, i) => { const z = run.maze?.[i], q = z || run.ruin?.[i]; return !q ? run.won[i] ? .015 : 0 : Math.round(Math.max(z ? .005 : .002, .03 * Math.min(1, worth(q) / PAR[i]) * (z ? 1 : .5)) * 1000) / 1000; };
  const wear = (run, at) => LIST.map((h, i) => ({ i, p: i < at && part(i) === part(at) ? share(run, i) : 0, c: h.col })).filter(w => w.p);
  // Two of part two's holds stand on ground from part one. Without a maze of the player's own there, a plain one lies under the snow.
  const UNDER = { 9: 5 }, plain = i => { const s = LIST[i].slots[0]; return ((MAZES[LIST[i].id] || [''])[0].match(/../g) || []).slice(0, 70).map(q => [s.x + num(q[0]), s.y + num(q[1])]); };
  const foot = (run, i) => { const h = LIST[i]; if (h.stood) return []; const from = UNDER[i], l = [...(from == null ? [] : run.maze?.[from] ? towers(run.maze[from]) : plain(from)), ...towers(run.ruin?.[i])]; return [...new Set(l.filter(([x, y]) => h.slots.some(s => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h)).map(([x, y]) => y * h.W + x))]; };
  // At Gray Hold: on even levels what one earlier hold let through, on odd ones who was left there, and Hanne near the end.
  function extra(run) {
    const l = []; for (let i = 0; i < 5; i++) { for (const [k, n] of passed(run, i)) l.push({ l: 2 + i * 2, k, n, hp: Sim.CREEPS[k].boss ? .3 : .45 }); if (run.seat[i] != null) l.push({ l: 3 + i * 2, k: 5, n: 1, hp: 2.2, who: first(PEOPLE[i][1 - run.seat[i]]), id: PEOPLE[i][1 - run.seat[i]].id }); }
    l.push({ l: 13, k: 5, n: 1, hp: 3, who: HANNE, id: 'hanne' }); for (let n = 0; n < Math.min(GONE.length, dark(run, 5)); n++) l.push({ l: 2 + n % 11, k: 2, n: 1, hp: 1.1, who: GONE[n], id: 'gone' + n }); return l;
  }
  // Whoever was left at one hold comes in with the creeps at the next.
  const after = (run, i) => { const s = run.seat[i - 1], p = PEOPLE[i - 1]; return i > 0 && i < 5 && s != null ? [{ l: 4, k: 2, n: 1, hp: 1.8, who: first(p[1 - s]), id: p[1 - s].id }] : []; };
  // At the Warden's door the people from the sled walk in, one every other level.
  const saved = run => PEOPLE.slice(0, 5).map((p, i) => first(p[run.seat[i] ?? 0])), escort = run => saved(run).map((who, i) => ({ l: 3 + i * 2, k: 5, n: 1, hp: 2.4, who, id: PEOPLE[i][run.seat[i] ?? 0].id }));
  const setup = (run, i, fac, diff, seed) => { const b = bonus(run, i); return { map: LIST[i].id, slot: Sim.MAPS[LIST[i].id].prefer[0], fac, diff, seed: seed || Math.floor(Math.random() * 1e9), rules: { push: 0, strike: 0, grave: 1, trick: 1, air: 0 }, camp: { bo: b, extra: i === 5 ? extra(run) : i === 9 ? escort(run) : after(run, i), foot: foot(run, i), wear: wear(run, i), hero: hero(run, i), ...(i === 9 ? { old: learned(run, 5) } : {}) } }; };
  return { LIST, at, geo, PEOPLE, setup, passed, first, saved, bonus, part, SKILLS, hero, HANNE, START, GONE, dark, sled, layout, towers, share, wear, plain, foot, UNDER };
})();
if (typeof module !== 'undefined') module.exports = Holds;
