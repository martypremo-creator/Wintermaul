// Rimewall rules engine: one team, fifty levels, a choice of maps. No drawing or page code in here, so it also runs in Node.
const Sim = (() => {
  const V = 28, MAXLV = 6, LEVELS = 40, GAP = 34, CLEAR = 10, FIRST = 45, HEAD = 20, RUSH = .12, REACH = .15, WEAK = 1.5, RESIST = .5;
  const LV = [0, 1, 2.1, 4.4, 9.3, 19.5, 41];          // damage by tower level
  const WALL = [0, 1, 2, 3.8, 7.2, 13.5, 25];           // the same for each builder's cheap first tower, so that it stays a wall
  const power = (T, l) => T.dmg * (T.fly ? WALL : LV)[l]; // damage of tower type T at level l, before any boost
  const UP = [0, 1, 2.1, 4.4, 9.2, 19];                // upgrade cost, as a multiple of base cost

  // Damage types. Every tower deals one; creeps take half as much again from the types they are weak to, and half from those they resist.
  const EL = { sharp: { n: 'Sharp', col: '#dfe6e8' }, fire: { n: 'Fire', col: '#ff6a2b' }, frost: { n: 'Frost', col: '#3fc4f5' }, poison: { n: 'Poison', col: '#7ed321' }, storm: { n: 'Storm', col: '#ffd21f' }, shadow: { n: 'Shadow', col: '#a566ff' } };
  // el: damage type. fx: bolt, lob, nova, beam, chain. air: 0 ground only, 1 both. am: damage multiplier against fliers.
  const FACTIONS = [
    { id: 'hearth', name: 'Hearthguard', blurb: 'Fire and stone. Short, brutal burns and one very big beam.', towers: [
      { n: 'Bolt tower', role: 'Cheap wall', el: 'sharp', cost: 10, fly: .5, dmg: 8, cd: 1, r: 2.6, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler. Half damage to fliers.', fin: [{ n: 'Twin shot', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Long reach', d: 'Reaches more than half as far again.', r: 4.3 }] },
      { n: 'Brazier', role: 'Burns groups', el: 'fire', cost: 35, dmg: 18, cd: .8, r: 1.8, fx: 'nova', air: 0, d: 'Burns every ground creep beside it.', fin: [{ n: 'Bonfire', d: 'Burns a ring three times as large.', r: 3.1 }, { n: 'White fire', d: 'The same ring, 20% more damage, and twice that to bosses.', m: 1.2, big: 2 }] },
      { n: 'Ember mortar', role: 'Long-range blast', el: 'fire', cost: 60, dmg: 44, cd: 2, r: 4, fx: 'lob', air: 0, splash: 1.2, d: 'Long range blast. Cannot hit fliers.', fin: [{ n: 'Carpet shells', d: 'The blast covers three times the ground.', splash: 2.1 }, { n: 'Flak shells', d: 'Its blasts also hit fliers.', air: 1 }] },
      { n: 'Skyhook', role: 'Kills fliers', el: 'sharp', cost: 50, dmg: 14, cd: 1, r: 4.2, fx: 'bolt', air: 1, am: 3, d: 'Triple damage to fliers.', fin: [{ n: 'Twin hooks', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Barbed hook', d: 'Hits 50% harder and slows what it hits by 40%.', slow: .4, st: 2, m: 1.5 }] },
      { n: 'Sun lens', role: 'Huge hits', el: 'fire', cost: 200, dmg: 185, cd: 1.6, r: 3.6, fx: 'beam', air: 1, d: 'A heavy beam that burns one creep.', fin: [{ n: 'Prism', d: 'Splits its beam over four creeps, each at 70%.', multi: 4, m: .7 }, { n: 'High noon', d: 'One beam, 50% more damage.', m: 1.5 }] }] },
    { id: 'rime', name: 'Rimeborn', blurb: 'Ice and patience. Slows and freezes keep creeps in your maze.', towers: [
      { n: 'Shard spitter', role: 'Cheap wall', el: 'sharp', cost: 10, fly: .5, dmg: 8.5, cd: 1, r: 2.7, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler. Half damage to fliers.', fin: [{ n: 'Twin shot', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Long reach', d: 'Reaches more than half as far again.', r: 4.3 }] },
      { n: 'Frost spire', role: 'Slows groups', el: 'frost', cost: 35, dmg: 16, cd: 1.2, r: 2.6, fx: 'lob', air: 1, splash: 1, slow: .4, st: 2, d: 'Frost burst that slows the group it hits by 40% for 2 seconds.', fin: [{ n: 'Deep frost', d: 'Slows by 60% in place of 40%.', slow: .6 }, { n: 'Wide frost', d: 'The burst covers almost five times the ground and does 20% more damage.', splash: 2.2, m: 1.2 }] },
      { n: 'Hailcaller', role: 'Blasts groups', el: 'storm', cost: 60, dmg: 30, cd: 1.6, r: 3.2, fx: 'lob', air: 1, splash: 1.3, d: 'Area damage that also reaches fliers.', fin: [{ n: 'Hailstorm', d: 'The blast covers four times the ground.', splash: 2.6 }, { n: 'Heavy hail', d: 'The same blast, 30% more damage, and twice the damage to bosses.', m: 1.3, big: 1.6 }] },
      { n: 'Icicle ballista', role: 'Kills fliers', el: 'sharp', cost: 50, dmg: 14, cd: 1, r: 4.2, fx: 'bolt', air: 1, am: 3, d: 'Triple damage to fliers.', fin: [{ n: 'Twin icicles', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Frozen bolt', d: 'Hits 70% harder and freezes what it hits in place for half a second.', stun: .5, m: 1.7 }] },
      { n: 'Glacier heart', role: 'Freezes groups', el: 'frost', cost: 200, dmg: 180, cd: 2.2, r: 2.3, fx: 'nova', air: 1, stun: .5, d: 'Hits everything near it and freezes it in place for half a second.', fin: [{ n: 'Long winter', d: 'Freezes for more than a second, and does 50% more damage to bosses.', stun: 1.2, big: 1.5 }, { n: 'Glacier', d: 'Reaches a third further.', r: 3.1 }] }] },
    { id: 'grave', name: 'Gravebound', blurb: 'Rot and dread. Curses make every other tower hit harder.', towers: [
      { n: 'Bone thrower', role: 'Cheap wall', el: 'sharp', cost: 10, fly: .5, dmg: 8, cd: 1, r: 2.6, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler. Half damage to fliers.', fin: [{ n: 'Twin shot', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Long reach', d: 'Reaches more than half as far again.', r: 4.3 }] },
      { n: 'Plague well', role: 'Poisons', el: 'poison', cost: 35, dmg: 7, cd: .9, r: 2.6, fx: 'bolt', air: 1, poison: 24, spread: 1, d: 'Poisons a creep, which keeps losing health for 4 seconds. Picks one that is not poisoned yet.', fin: [{ n: 'Pox', d: 'Poison twice as strong.', poison: 48 }, { n: 'Miasma', d: 'Poisons five creeps at once, with poison half as strong again.', multi: 5, poison: 36 }] },
      { n: 'Wailing post', role: 'Weakens groups', el: 'shadow', cost: 60, dmg: 27, cd: 1.5, r: 2.4, fx: 'nova', air: 1, shred: .25, d: 'Its wail curses every creep it hits. For 3 seconds they take 25% more damage from every tower.', fin: [{ n: 'Banshee', d: 'Cursed creeps take 50% more damage in place of 25%.', shred: .5 }, { n: 'Long wail', d: 'Reaches a third further.', r: 3.1 }] },
      { n: 'Crow roost', role: 'Kills fliers', el: 'sharp', cost: 50, dmg: 7, cd: 1, r: 3.8, fx: 'bolt', air: 1, am: 2.5, multi: 3, d: 'Three crows at once. Deadly to fliers.', fin: [{ n: 'Murder of crows', d: 'Six crows in place of three.', multi: 6 }, { n: 'Ravens', d: 'Hits creeps on the ground twice as hard, and fliers half as hard.', m: 2, am: .6 }] },
      { n: 'Reaper obelisk', role: 'Huge hits', el: 'shadow', cost: 200, dmg: 165, cd: 1.6, r: 3.4, fx: 'beam', air: 1, exec: 2, d: 'Finishes the wounded: double damage to creeps below 40% health.', fin: [{ n: 'Headsman', d: 'Triple damage to creeps below 40% health.', exec: 3 }, { n: 'Harvest', d: 'Reaps three creeps at once, each at 75%.', multi: 3, m: .75 }] }] },
    { id: 'wild', name: 'Wildwood', blurb: 'Thorn and storm. Roots, lightning and oaks that lift their neighbours.', towers: [
      { n: 'Thorn post', role: 'Cheap wall', el: 'sharp', cost: 10, fly: .5, dmg: 8, cd: 1, r: 2.6, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler. Half damage to fliers.', fin: [{ n: 'Twin shot', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Long reach', d: 'Reaches more than half as far again.', r: 4.3 }] },
      { n: 'Root snare', role: 'Slows one', el: 'poison', cost: 35, dmg: 20, cd: .8, r: 2.8, fx: 'bolt', air: 0, slow: .55, st: 1.6, spread: 1, d: 'Venomous roots that slow one ground creep by 55%.', fin: [{ n: 'Bramble', d: 'Snares three creeps at once, each at 80%.', multi: 3, m: .8 }, { n: 'Strangler', d: 'Slows by 75% in place of 55% and hits 50% harder, bosses harder still.', slow: .75, m: 1.5, big: 1.5 }] },
      { n: 'Storm totem', role: 'Zaps four', el: 'storm', cost: 60, dmg: 38, cd: 1.5, r: 3, fx: 'chain', air: 1, multi: 4, d: 'Lightning that jumps to four creeps.', fin: [{ n: 'Wildfire', d: 'Jumps to eight creeps and loses no strength on the way.', multi: 8, keep: 1 }, { n: 'Thunderhead', d: 'Four jumps, 50% more damage.', m: 1.5 }] },
      { n: 'Hornet hive', role: 'Kills fliers', el: 'poison', cost: 50, dmg: 7, cd: 1, r: 3.8, fx: 'bolt', air: 1, am: 2.5, multi: 3, d: 'Three hornets at once. Deadly to fliers.', fin: [{ n: 'Swarm', d: 'Five hornets in place of three.', multi: 5 }, { n: 'Numbing sting', d: 'Stings hurt 20% more and slow by 35%.', slow: .35, st: 1.5, m: 1.2 }] },
      { n: 'Elder oak', role: 'Boosts neighbors', el: 'sharp', cost: 200, dmg: 190, cd: 1.5, r: 3, fx: 'lob', air: 0, splash: .9, buff: .2, d: 'Towers within 2 tiles deal 20% more. Up to three oaks add up.', fin: [{ n: 'Mother oak', d: 'Neighbors deal 50% more in place of 20%.', buff: .5 }, { n: 'Ironwood', d: 'Its own boulders hit 20% harder.', m: 1.2 }] }] },
    // pays: gold a level, by tower level. most: how many one player may own. ramp: share added per hit on the same creep, up to rampMax.
    { id: 'brass', name: 'Brassworks', blurb: 'Machines and money. Presses that mint gold, and an arc that burns hotter the longer it holds.', towers: [
      { n: 'Nail gun', role: 'Cheap wall', el: 'sharp', cost: 10, fly: .5, dmg: 8, cd: 1, r: 2.6, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler. Half damage to fliers.', fin: [{ n: 'Twin shot', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Long reach', d: 'Reaches more than half as far again.', r: 4.3 }] },
      { n: 'Coin press', role: 'Makes gold', el: 'sharp', cost: 60, dmg: 0, cd: 1, r: 1, fx: 'none', air: 0, pays: [0, 6, 11, 19, 32, 52, 80], most: 4, d: 'Does not shoot. Pays you gold every time a level starts. You can own four.', fin: [{ n: 'Mint', d: 'Pays 115 gold a level in place of 80.', pays: [0, 6, 11, 19, 32, 52, 115] }, { n: 'Paymaster', d: 'Towers within 2 tiles deal 15% more.', buff: .15 }] },
      { n: 'Arc welder', role: 'Melts one', el: 'storm', cost: 60, dmg: 18, cd: .4, r: 2.6, fx: 'beam', air: 1, ramp: .12, rampMax: 2, d: 'Holds its arc on one creep. Every hit is stronger than the last, up to three times the damage. Made for bosses.', fin: [{ n: 'Overcharge', d: 'Heats up three times as fast, up to six times the damage.', ramp: .35, rampMax: 5 }, { n: 'Long arc', d: 'Reaches a third further.', r: 3.5 }] },
      { n: 'Harpoon gun', role: 'Kills fliers', el: 'sharp', cost: 50, dmg: 12, cd: 1, r: 4, fx: 'bolt', air: 1, am: 3, slow: .3, st: 1.5, d: 'Triple damage to fliers, and its rope slows what it hits by 30%.', fin: [{ n: 'Twin harpoons', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Anchor', d: 'Hits 20% harder and slows by 55% in place of 30%.', slow: .55, m: 1.2 }] },
      { n: 'Thunder engine', role: 'Zaps six', el: 'storm', cost: 200, dmg: 155, cd: 1.6, r: 3.3, fx: 'chain', air: 1, multi: 6, d: 'A great bolt that jumps through six creeps.', fin: [{ n: 'Tempest', d: 'Jumps through twelve creeps and loses no strength on the way.', multi: 12, keep: 1 }, { n: 'Overload', d: 'Six jumps, 50% more damage.', m: 1.5 }] }] }];

  const CREEPS = [
    { n: 'Frost rats', sp: 1.9, c: 9, hp: .8, weak: ['fire', 'poison'], res: [], d: 'A big, weak swarm' },
    { n: 'Snow wolves', sp: 2.7, c: 6, hp: .75, weak: ['storm', 'fire'], res: ['frost'], d: 'Very fast' },
    { n: 'Raiders', sp: 1.6, c: 6, hp: 1, weak: ['poison', 'frost'], res: [], d: 'Sturdy' },
    { n: 'Ice bats', sp: 1.8, c: 6, hp: .42, air: 1, weak: ['storm', 'fire'], res: ['frost'], d: 'Fly over everything, from opening to opening' },
    { n: 'Brutes', sp: 1.35, c: 4, hp: .85, weak: ['storm', 'shadow'], res: ['sharp'], d: 'Plated in iron' },
    { n: 'Shades', sp: 2, c: 5, hp: .85, free: 1, weak: ['fire', 'storm'], res: ['shadow'], d: 'Cannot be slowed or frozen for long' },
    { n: 'Bone shamans', sp: 1.5, c: 5, hp: .9, heal: 1, weak: ['shadow', 'fire'], res: ['poison'], d: 'Heal each other. More of them do not heal faster' },
    { n: 'Wyverns', sp: 1.6, c: 3, hp: .42, air: 1, weak: ['frost', 'sharp'], res: ['fire'], d: 'Tough fliers' },
    { n: 'Stone golem', sp: 1.1, c: 1, hp: 1.6, life: 3, boss: 1, weak: ['storm', 'frost'], res: ['sharp', 'poison'], d: 'Boss, one at every gate. Costs 3 lives' },
    { n: 'The Winter King', sp: 1, c: 1, hp: 1.4, life: 6, boss: 1, weak: ['fire', 'shadow'], res: ['frost'], d: 'Last boss, one at every gate. Costs 6 lives' },
    { n: 'Bone colossus', sp: 1.2, c: 1, hp: 1.6, life: 3, boss: 1, weak: ['shadow', 'sharp'], res: ['poison', 'fire'], d: 'Boss, one at every gate. Costs 3 lives' },
    { n: 'Rime troll', sp: 1.2, c: 1, hp: 1.6, life: 3, boss: 1, weak: ['fire', 'poison'], res: ['frost', 'storm'], d: 'Boss, one at every gate. Costs 3 lives' }];
  // How well a damage type works on a creep: 1.5, 1 or .5. T.pierce towers are never resisted.
  const versus = (T, k, el = T.el) => CREEPS[k].weak.includes(el) ? WEAK : CREEPS[k].res.includes(el) && !T.pierce ? RESIST : 1;
  const ORDER = [0, 1, 2, 3, 4, 0, 5, 7, 6, 8], LATE = [5, 1, 7, 2, 6, 3, 4, 5, 7, 8]; // LATE: from level 31, the hard ones come more often
  // A match is 40 levels or 30. The short one is the whole climb in fewer, bigger levels, with its bosses at 8, 15, 22 and 30.
  // 8 in a list means "the next boss": a different one every time, and the Winter King (9) last.
  const BOSSES = [8, 10, 11], cast = l => { let b = 0; return l.map(k => k === 8 ? BOSSES[b++ % 3] : k); };
  const SEQ = { 40: cast([...ORDER, ...ORDER, ...ORDER, ...LATE.slice(0, 9), 9]), 30: cast([0, 1, 2, 3, 4, 5, 6, 8, 0, 7, 1, 2, 4, 3, 8, 5, 6, 7, 1, 4, 2, 8, 5, 3, 6, 4, 7, 5, 2, 9]) };
  const len = S => S.L || 40, pace = S => M.waves ? 1 : 40 / len(S); // pace: how many levels of the long match one level stands for

  // ---- maps ----
  // slots: one per player, each a room only that player builds in. shared: a room everybody builds in.
  // spawns: s is the slot that owns the gate. doors: gaps in the cliffs, never built on.
  // paths: [spawn, side]. A map can split a stream in two by shutting different doors for each side.
  const grid9 = (n, x, y, col, d) => ({ n, col, d, x: 1 + x * 22, y: 1 + y * 12, w: 17, h: 11 }); // columns stand five tiles of woods apart, room for a base
  const span = (n, a, b) => Array.from({ length: b - a + 1 }, (_, i) => typeof n === 'string' ? [+n, a + i] : [a + i, n]); // a door: '18' is a column, 12 is a row
  const block = (x0, y0, x1, y1) => { const l = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) l.push([x, y]); return l; }, wall = (x, y0, y1) => block(x, y0, x, y1);
  const path = (x, y) => [0, 1, 2, 3, 4].flatMap(i => span(String(x + i), y, y + 2)); // a way through the woods between two columns
  const MAPS = {
    trio: {
      name: 'Three rows', d: 'A small map of three wide rows, one below the other. Creeps come in at the top and walk down through all three. You and a friend take the top and the bottom row, and a computer holds the middle.',
      W: 39, H: 37, exit: [19, 36], hp: 780, soft: .05, late: .5, packs: 1, start: 320, pay: { 1: .7, 2: 1 }, prefer: [0, 2, 1],
      slots: [
        { n: 'Red', col: '#e0342f', d: 'Front line. Two gates and first contact. What you miss lands on Yellow.', x: 1, y: 1, w: 37, h: 11 },
        { n: 'Yellow', col: '#e8c21c', d: 'The middle. Catches what Red misses, and holds two side gates of its own from level 5.', x: 1, y: 13, w: 37, h: 11 },
        { n: 'Gray', col: '#8b9499', d: 'Last line of defense. Every leak from above arrives here in two streams, and it is paid a bonus every level.', x: 1, y: 25, w: 37, h: 11 }],
      // Creeps from a side gate take turns between the two doors, so half cross all of Yellow and half reach Gray sooner.
      spawns: [{ s: 0, x: 10, y: 0 }, { s: 0, x: 28, y: 0 }, { s: 1, x: 0, y: 18, from: 5, pack: .5 }, { s: 1, x: 38, y: 18, from: 5, pack: .5 }],
      doors: [...span(12, 18, 20), ...span(24, 8, 10), ...span(24, 28, 30)],
      shut: [span(24, 28, 30), span(24, 8, 10)], paths: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1]]
    },
    duo: {
      // Marty's design for two: each holds a side, two areas deep, and both run into one shared Gray. The gates that used to open in the
      // back areas made a back see more creeps than a front, so both players left their front empty. Those gates now open in Gray:
      // a front sees its gate first, a back what the front let through, and Gray has a job of its own. They stand in Gray's two doorways, so
      // what they send takes the same way through Gray as what the sides let through, and one maze there serves both. They send no fliers:
      // anti-air in Gray would otherwise see more fliers than anti-air anywhere else.
      name: 'Last Stand', d: 'Made for two, with no computers. Each of you holds one side, two areas deep: the front has the big gate and pays full gold for a kill, the back catches what the front lets through and pays a quarter less. Both sides run together into Gray, where you both build and where two more gates open at level 7. Fliers and bosses only come from the top.',
      W: 45, H: 39, exit: [22, 38], hp: 900, soft: .5, late: .2, packs: 1, start: 260, fade: .25, aid: 1.75, home: [8, 8, 0, 0], prefer: [0, 1], group: [[0, 2], [1, 3]], notes: ['The left side, front and back. Gray is for both of you, with gates of its own from level 7.', 'The right side, front and back. Gray is for both of you, with gates of its own from level 7.'],
      slots: [
        { n: 'Red', col: '#e0342f', d: 'Left side, front. Holds the big gate, and a kill here pays in full.', x: 1, y: 1, w: 17, h: 11 }, { n: 'Teal', col: '#1fb5a3', d: 'Right side, front. Holds the big gate, and a kill here pays in full.', x: 27, y: 1, w: 17, h: 11 },
        { n: 'Red back', col: '#e0342f', d: 'Left side, back. Catches what your front lets through.', x: 1, y: 13, w: 17, h: 11 }, { n: 'Teal back', col: '#1fb5a3', d: 'Right side, back. Catches what your front lets through.', x: 27, y: 13, w: 17, h: 11 }], // one color for each player: a second one only made them wonder whose it was
      shared: { n: 'Gray', col: '#8b9499', split: true, x: 11, y: 25, w: 23, h: 13 }, halves: [{ x: 11, y: 25 }, { x: 11, y: 25 }, { x: 11, y: 25 }, { x: 11, y: 25 }], // computers work on one maze there, together
      spawns: [{ s: 0, x: 9, y: 0 }, { s: 1, x: 35, y: 0 }, { s: 2, x: 14, y: 24, from: 7, pack: .5, n: 'Gray', ground: 1 }, { s: 3, x: 30, y: 24, from: 7, pack: .5, n: 'Gray', ground: 1 }],
      doors: [...span(12, 2, 4), ...span(12, 40, 42), ...span(24, 14, 16), ...span(24, 28, 30)], shut: [[], []], paths: [[0, 0], [1, 0], [2, 0], [3, 0]]
    },
    side: {
      name: 'Neighbors', d: 'For two, with no computers. Smaller and quicker than Last Stand. Your lanes lie right next to each other, so you see each other’s maze. Both meet in the Crossing at the bottom, where you both build.',
      W: 33, H: 31, exit: [16, 30], hp: 600, soft: .2, late: .4, packs: 1, start: 160, prefer: [0, 1], group: [[0, 2], [1, 3]], notes: ['The left lane, two areas deep. The Crossing is for both of you.', 'The right lane, two areas deep. The Crossing is for both of you.'],
      slots: [
        { n: 'Red', col: '#e0342f', d: 'Left lane, front.', x: 1, y: 1, w: 15, h: 11 }, { n: 'Blue', col: '#2f62d9', d: 'Right lane, front.', x: 17, y: 1, w: 15, h: 11 },
        { n: 'Red back', col: '#e0342f', d: 'Left lane, back. A side gate opens here at level 6.', x: 1, y: 13, w: 15, h: 9 }, { n: 'Blue back', col: '#2f62d9', d: 'Right lane, back. A side gate opens here at level 6.', x: 17, y: 13, w: 15, h: 9 }],
      shared: { n: 'the Crossing', col: '#8b9499', x: 1, y: 23, w: 31, h: 7 }, halves: [{ x: 1, y: 23, w: 15, h: 7 }, { x: 17, y: 23, w: 15, h: 7 }],
      spawns: [{ s: 0, x: 8, y: 0 }, { s: 1, x: 24, y: 0 }, { s: 2, x: 0, y: 17, from: 6, pack: .5 }, { s: 3, x: 32, y: 17, from: 6, pack: .5 }],
      doors: [...span(12, 11, 13), ...span(12, 19, 21), ...span(22, 2, 4), ...span(22, 28, 30)], shut: [[], []], paths: [[0, 0], [1, 0], [2, 0], [3, 0]]
    },
    nine: {
      name: 'Nine players', d: 'The classic. Nine areas, three gates at the top, three rows deep, and Gray as the last line. You hold one area, and computers hold every area nobody picks.',
      W: 63, H: 37, exit: [31, 36], levels: 30, climb: [7.5, 29.4, 32], shell: 7, hp: 1000, soft: .7, late: .15, packs: 1, start: 100, pay: { 7: 1 }, prefer: [1, 0, 2, 4, 3, 5, 7, 6, 8],
      // House rule 'gate': two small gates in Gray's side walls, [x, y], open from level grow[0] and send a share of a top gate's ground creeps
      // that rises from grow[1] to grow[2] by level 30. House rule 'odd': the computers differ, all but the one in area keep.
      gray: { s: 7, at: [[22, 26], [40, 26]], grow: [4, .1, .35] }, odd: { keep: 7 },
      // On 30 levels the plain creeps and fliers of levels tail[0] to tail[1] are tougher, by tail[2] rising to tail[3]: a good top row held them without a scratch.
      tail: { normal: [23, 29, 1.15, 1.3] },
      slots: [
        grid9('Red', 0, 0, '#e0342f', 'Front line, left. Its own gate, first contact.'),
        grid9('Blue', 1, 0, '#2f62d9', 'Front line, middle. Its own gate, first contact.'),
        grid9('Teal', 2, 0, '#1fb5a3', 'Front line, right. Its own gate, first contact.'),
        grid9('Purple', 0, 1, '#7a3fb0', 'Second line, left. Catches leaks from Red and half of what Yellow misses.'),
        grid9('Yellow', 1, 1, '#e8c21c', 'Second line, middle. Leaks from Blue split here, left to Purple and right to Orange.'),
        grid9('Orange', 2, 1, '#ee7f1d', 'Second line, right. Catches leaks from Teal and half of what Yellow misses.'),
        grid9('Green', 0, 2, '#33a043', 'Bottom left corner. Catches what Purple misses.'),
        grid9('Gray', 1, 2, '#8b9499', 'Last line of defense. No spawn and few kills, so it is paid a bonus every level.'),
        grid9('Pink', 2, 2, '#e46bb0', 'Bottom right corner. Catches what Orange misses.')],
      spawns: [{ s: 0, x: 9, y: 0 }, { s: 1, x: 31, y: 0 }, { s: 2, x: 53, y: 0 }],
      doors: [...span(12, 8, 10), ...span(12, 30, 32), ...span(12, 52, 54), ...path(18, 17), ...path(40, 17), ...span(24, 8, 10), ...span(24, 52, 54), ...path(18, 29), ...path(40, 29)],
      // Yellow splits: side 0 leaves through Purple, side 1 through Orange.
      shut: [path(40, 17), path(18, 17)], paths: [[0, 0], [1, 0], [1, 1], [2, 1]]
    }
  };
  // The nine zones shared out three to a player: each takes a whole column, from its gate down.
  const { duo, side, nine } = MAPS; delete MAPS.duo; delete MAPS.side; delete MAPS.nine;
  MAPS.nine = nine; MAPS.thirds = { ...nine, levels: 40, climb: null, shell: null, gray: null, odd: null, tail: null, plan: 'nine', name: 'Three zones each', d: 'The classic map with three areas for each player. You hold a whole column, from its gate at the top down to the bottom. A computer holds any column nobody picks.', prefer: [0, 2, 1], notes: ['Three zones on the left, Red to Green.', 'Three zones in the middle, Blue to Gray, with Gray’s bonus.', 'Three zones on the right, Teal to Pink.'], group: [[0, 3, 6], [1, 4, 7], [2, 5, 8]] };
  // The same, shared out in rows. The bottom one sees the fewest creeps, so it is paid more.
  MAPS.rows = { ...MAPS.thirds, of: 'thirds', name: 'Three zones each, in rows', d: 'The classic map with three areas for each player. You hold a whole row, from side to side. Creeps reach the top row first and the bottom row last. A computer holds any row nobody picks.', prefer: [0, 6, 3], pay: { 6: .5, 7: 1.2, 8: .5 }, notes: ['The top row: Red, Blue and Teal. Every gate up there is yours.', 'The middle row: Purple, Yellow and Orange, with the side gates.', 'The bottom row: Green, Gray and Pink. The last line, with Gray’s bonus.'], group: [[0, 1, 2], [3, 4, 5], [6, 7, 8]] };
  MAPS.duo = duo; MAPS.side = side; const { trio } = MAPS; delete MAPS.trio; MAPS.trio = trio; // menu order
  // The same maps with more gates: plus adds one in the side of Purple and of Orange, plus2 also a small one in Green and in Pink.
  for (const id of ['nine', 'thirds', 'rows']) {
    const m = MAPS[id], side = [{ s: 3, x: 0, y: 18, from: 5, pack: .7 }, { s: 5, x: 62, y: 18, from: 5, pack: .7 }], own = id === 'rows', low = [6, 8].map(s => ({ s, x: s === 6 ? 0 : 62, y: 30, from: own ? 2 : 7, pack: own ? .7 : .4 })); // in rows one player holds the bottom, so its gates are bigger and open early
    m.plus = id + 'Plus'; m.plus2 = id + 'All'; MAPS[m.plus] = { ...m, gray: null, odd: null, base: id, hp: Math.round(m.hp * 1.3), spawns: [...m.spawns, ...side], paths: [...m.paths, [3, 0], [4, 1]] };
    MAPS[m.plus2] = { ...m, gray: null, odd: null, ...(own ? { pay: { 0: .3, 1: .3, 2: .3, 7: .6 } } : {}), base: id, hp: Math.round(m.hp * 1.45), spawns: [...m.spawns, ...side, ...low], paths: [...m.paths, [3, 0], [4, 1], [5, 0], [6, 1]] };
  }
  let LAY, TOWN, BARE, faced = false, M, W, H, EXIT, SLOTS, ROOMS, SPAWNS, DOORS, ROCK, BASES, PLANS, LANES, mapId;
  const room = (x, y) => ROOMS.findIndex(s => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h);
  // Switch the engine to a map. Everything below reads these.
  // gate: the same map with Gray's own gates (house rule 'gate'), kept beside the plain one.
  function use(id, gate) {
    if (!Object.hasOwn(MAPS, id)) id = 'nine'; const B = MAPS[id], G = B.gray;
    const m = gate && G ? B.gated ||= { ...B, lanes: null, plans: null, alts: null, gated: null, spawns: [...B.spawns, ...G.at.map(([x, y]) => ({ s: G.s, x, y, ground: 1, from: G.grow[0], grow: G.grow }))], paths: [...B.paths, ...G.at.map((_, i) => [B.spawns.length + i, 0])] } : B;
    if (m === M) return; mapId = id; M = m;
    W = M.W; H = M.H; EXIT = M.exit; SLOTS = M.slots; ROOMS = M.shared ? [...SLOTS, M.shared] : SLOTS; SPAWNS = M.spawns; DOORS = M.doors; ROCK = new Array(W * H).fill(1);
    for (const s of ROOMS) for (let x = 0; x < s.w; x++) for (let y = 0; y < s.h; y++) ROCK[(s.y + y) * W + s.x + x] = 0;
    LAY = new Array(W * H).fill(''); (M.ground || []).forEach((rows, i) => rows && rows.forEach((r, y) => [...r].forEach((q, x) => { const n = (SLOTS[i].y + y) * W + SLOTS[i].x + x; if (q === '.') return; LAY[n] = q; ROCK[n] = q === '~' ? 3 : q === '_' ? 4 : 1; }))); TOWN = M.town || (M.wild ? [-99, -99] : EXIT); BARE = null;
    for (const [x, y] of [...DOORS, EXIT, ...SPAWNS.map(s => [s.x, s.y])]) ROCK[y * W + x] = 2;
    // Bases stand in the trees beside their area, off the building ground: [x, y] is the corner of a clearing three tiles by three.
    // They keep clear of the side gates and of the ways between columns, with room below for the woodcutters.
    BASES = M.camp || SLOTS.map((s, i) => M.group && !M.group.some(q => q[0] === i) ? null : [s.x + s.w / 2 > W * .6 ? s.x + s.w + 1 : s.x - 4, s.y + (s.y === 1 ? 4 : 8)]);
    // Every opening once, as a middle point: tiles that touch belong together.
    const left = DOORS.map(d => [...d]), gaps = []; while (left.length) { const q = [left.pop()]; for (const [x, y] of q) for (let i = left.length; i--;) if (Math.abs(left[i][0] - x) + Math.abs(left[i][1] - y) < 2) q.push(...left.splice(i, 1)); gaps.push({ q, c: [0, 1].map(k => q.reduce((a, d) => a + d[k], 0) / q.length) }); }
    // Fliers fly over walls, trees and everything built, but through the same openings as the creeps on the ground, in the same order:
    // from their gate straight to the middle of each opening on the way, then to the town. A lane is the stops after the gate.
    LANES = M.lanes ||= M.paths.map(([n, side]) => {
      const bare = new Array(W * H).fill(0), D = flow(bare, side), lane = [], seen = new Set(); let [x, y] = [SPAWNS[n].x, SPAWNS[n].y];
      for (let i = 0; i < W * H && (x !== EXIT[0] || y !== EXIT[1]); i++) { const k = gaps.findIndex(g => g.q.some(d => d[0] === x && d[1] === y)); if (k >= 0 && !seen.has(k)) { seen.add(k); lane.push(gaps[k].c); } [x, y] = next(D, bare, x, y); }
      return [...lane, EXIT];
    });
    PLANS = M.plans ||= SLOTS.map((s, i) => { const own = planFor(s, i); const k = Array.isArray(M.home) ? M.home[i] : M.home ?? 24; return M.halves?.[i] ? [...own.slice(0, k), ...planFor(M.halves[i], i + SLOTS.length), ...own.slice(k)] : own; }); // a few walls at home, then the shared room, where every tower meets both sides
  }

  // Every player has a base in the trees beside their area. Woodcutters carry logs home to it, and each load that arrives pays its owner.
  // One upgrade raises everything: another woodcutter, more gold a load, and more damage for every tower its owner has. That last part
  // costs more for a player who runs more areas (each). load: gold a trip. dmg: share on top. A trip takes TRIP steps.
  const TRIP = 340, BASE = [
    { n: 'Camp', load: 3, dmg: 0 }, { n: 'Longhouse', cost: 130, each: 80, load: 6, dmg: .25 }, { n: 'Town hall', cost: 220, each: 140, load: 8, dmg: .5 },
    { n: 'Keep', cost: 350, each: 230, load: 11, dmg: .8 }, { n: 'Castle', cost: 540, each: 350, load: 15, dmg: 1.15 }, { n: 'Citadel', cost: 800, each: 520, load: 20, dmg: 1.5 }];
  const areas = (S, i) => S.P.filter(p => owner(S, p.id) === i).length;
  // How far along its trip woodcutter j of area i is, from 0 to 1. Home, and paid, at 0.
  const trip = (S, i, j) => (S.n + j * 57 + i * 13) % TRIP / TRIP;
  const cutters = (S, i) => BASES[i] ? S.P[i].base + 1 : 0;
  const wood = (S, i, l = S.P[i].base) => BASES[i] ? Math.round((l + 1) * BASE[l].load * GAP * 20 / TRIP) : 0; // what a base earns in the time of one level
  const baseCost = (S, i) => { const b = BASES[i] && BASE[S.P[i].base + 1]; return b ? b.cost + b.each * areas(S, i) : 0; };
  function improve(S, p) { const c = baseCost(S, p.id); if (!c) return 'Fully upgraded'; if (p.gold < c) return 'Not enough gold'; p.gold -= c; p.base++; return ''; }
  // Everything that raises a tower's damage, as one share on top: oaks beside it and its owner's base.
  const boost = (S, t) => (1 + t.b) * (1 + BASE[S.P[owner(S, t.o)].base].dmg) * (t.gv ? 1 + GRAVE : 1) * (1 + (S.bo?.dmg || 0)) - 1;
  // House rules: bold ideas, each of which can be switched off when a match is set up. A match remembers its own in S.rules.
  const RULES = {
    push: { n: 'Pushback', d: 'Every level you hold without a leak makes the creeps 2% tougher, up to 30%. Every life you lose eases them by 3%.' },
    strike: { n: 'Team strikes', d: 'The first time towers of two players hit the same creep within 3 seconds, it cracks: a fifth of its health is gone at once, a tenth for a boss.' },
    grave: { n: 'Boss graves', d: 'Where a boss falls, its grave stays for the rest of the match. Towers within 2.5 tiles of a grave hit 25% harder.' },
    trick: { n: 'Boss tricks', d: 'Every boss has a trick. The Stone golem roars and stops the towers beside it for a moment, the Bone colossus breaks into three when it falls, the Rime troll heals unless it is poisoned, and the Winter King calls his guard three times.' },
    air: { n: 'Heavy fliers', d: 'On the maps for two, fliers have twice the health.' },
    mate: { n: 'Stronger partner', d: 'Alone on Last Stand, the computers that hold the other side earn three quarters more gold, so that side is built up about as well as yours.' },
    gate: { n: 'Gates for Gray', d: 'On Nine players with 30 levels and gates in the top row only, two small gates open in Gray’s side walls at level 4. They send a tenth of what a top gate sends at first and a third by level 30, on top of the normal waves. No fliers and no bosses come from them.' },
    odd: { n: 'Uneven computers', d: 'On Nine players the computers are drawn anew for every match: two earn less and have a bad habit, one earns more, and each one builds its own maze and has its own favorite tower and its own way with gold. Never Gray. Nothing on the map marks them.' },
    shell: { n: 'Shelled stragglers', d: 'On Nine players with 30 levels, the last creep from each gate is small and wears a shell of ice. Nothing can hurt it until it reaches Gray, where the shell breaks.' } };
  const SQUAD = 12, LONG = 50, PUSH = { up: .02, down: .03, max: .3 }, CRACK = .2, GRAVE = .25, GRAVE_R = 2.5, ROAR = { every: 7, r: 2.4, stun: 1.2 };
  // What a boss does on a level with boss tricks: [parts it breaks into, calls for its guard]. Its health is cut to make up for it.
  // Every boss has its own trick (house rule 'trick'), and a little less health to pay for it.
  const TRICKS = { 8: { roar: 1, hp: .82, d: 'Roars: the towers beside it stop for a moment' }, 10: { parts: 3, hp: .72, d: 'Breaks into three when it falls' }, 11: { regen: .003, hp: .78, d: 'Heals all the time. Poison stops the healing' }, 9: { calls: 3, hp: .76, d: 'Calls his guard three times' } }, trick = k => TRICKS[k] || {};

  const DIFF = {
    easy: { name: 'Gentle', hp: .92, lives: 30 }, normal: { name: 'Fair', hp: 1.2, lives: 30 },
    hard: { name: 'Hard', hp: 1.75, lives: 30 }, brutal: { name: 'Brutal', hp: 2.25, lives: 20 } };

  const rnd = S => { let t = S.seed = (S.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // The last upgrade is a choice of two (fin): what the tower becomes is its type with that choice's numbers on top. m multiplies its damage.
  const final = (T, f) => (T.fv ||= T.fin.map(v => ({ ...T, ...v, dmg: T.dmg * (v.m || 1), vn: v.n, vd: v.d, n: T.n })))[f];
  const typ = (S, t) => { const T = typ0(S, t), r = S.bo?.r; return r ? (T.far ||= { ...T, r: T.r + r }) : T; }, typ0 = (S, t) => { const T = FACTIONS[S.P[t.o].fac].towers[t.k]; return t.lv >= MAXLV && t.f != null && T.fin ? final(T, t.f) : T; };
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const shut = (grid, x, y) => x < 0 || y < 0 || x >= W || y >= H || ROCK[y * W + x] === 1 || grid[y * W + x] !== 0;

  // Walking distance to the exit from every tile.
  function flow(grid, side, bx = -1, by = -1) {
    const D = new Array(W * H).fill(Infinity), q = [EXIT[1] * W + EXIT[0]];
    const wall = (x, y) => shut(grid, x, y) || (x === bx && y === by) || M.shut[side].some(d => d[0] === x && d[1] === y);
    D[q[0]] = 0;
    for (let i = 0; i < q.length; i++) {
      const c = q[i], x = c % W, y = (c - x) / W;
      for (const [dx, dy] of NB) {
        const nx = x + dx, ny = y + dy;
        if (wall(nx, ny) || (dx && dy && (wall(x + dx, y) || wall(x, y + dy)))) continue;
        const d = D[c] + (dx && dy ? 1.4142 : 1), n = ny * W + nx;
        if (d < D[n] - 1e-6) { D[n] = d; q.push(n); }
      }
    }
    return D;
  }
  function next(D, grid, x, y) {
    let best = D[y * W + x], r = [x, y];
    for (const [dx, dy] of NB) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || D[ny * W + nx] === Infinity) continue;
      if (dx && dy && (shut(grid, nx, y) || shut(grid, x, ny))) continue;
      const d = D[ny * W + nx] + (dx && dy ? 1.4142 : 1);
      if (d <= D[y * W + x] + 1e-3 && D[ny * W + nx] < best) { best = D[ny * W + nx]; r = [nx, ny]; }
    }
    return r;
  }
  const flows = (grid, bx, by) => { const a = flow(grid, 0, bx, by); return M.shut.map((l, i) => i && l.length ? flow(grid, i, bx, by) : a); };
  const sealed = D => M.paths.some(([i, f]) => D[f][SPAWNS[i].y * W + SPAWNS[i].x] === Infinity);
  // One walking route per path, or null when the extra tower would seal one of them.
  function routes(grid, bx = -1, by = -1) {
    const D = flows(grid, bx, by), g = grid.slice(); if (bx >= 0) g[by * W + bx] = -1;
    if (sealed(D)) return null;
    return M.paths.map(([n, f]) => { const s = SPAWNS[n], out = [[s.x, s.y]]; let [x, y] = out[0]; for (let i = 0; i < 900 && !(x === EXIT[0] && y === EXIT[1]); i++) { [x, y] = next(D[f], g, x, y); out.push([x, y]); } return out; });
  }

  const PLAN = {
    trio: [[1,0,1,[4,5,9,10,11,12,6,7,0,1,2,3,8,13,14,15,16,17]],[1,1,0,[4,5,6,7,12,11,10,9,8,0,1,2,16,17,15,14,13,3]],[1,0,0,[4,5,9,10,6,7,11,12,8,13,0,1,2,3,14,15,16,17]]],
duo: ["081828486888a8c8e8g3f3e3c3b3a38373634333231301112131415161718191a1b1c1d1e1f13a592a1415163736f7f6f5d4d5d6b7b6b5949535545556777675f97a9699bad9",
      "g8f8e8c8a88878684838280313234353638393a3c3d3e3f3g1f1e1d1c1b1a1918171615141312111da19eaf4f5f61716153435365756d7d6d574757655b4b5b6979695b93a597a99",
      "da30201112e9f8f7f6f5f4f3f2f123242527281904d0d1d2d3d5d6d76a696866646261c8b9a9718191a1b19939b3a39383758595a5b68887a74757493545534341c41689f9",
      "3ad0e0f1f2291918171615131211f3f4f5f6e7e8e9d9c9b99989796959243444647484a4b4c44837d3d5365556c6c7a8a7a667303132d2535251707172939291b1b0b2g88696", "m8l8k8j8i8h8g8f8e8d8c8b888786848382818acbbcadaeagahaiakala191a1b06162636465666768696a6b6c6d6e6f6g6h6i6j6k6l6m4l4k4i4h4g4f4e4c4b4a484746444342414304151618191a1c1d1e1g1h1j1k1l2j3131211h2i032533c3b3a595a5b7c7b7a997293b2d3lbdcf2fbhcm0a9jb40", "m8l8k8j8i8h8g8f8e8d8c8b888786848382818acbbcadaeagahaiakala191a1b06162636465666768696a6b6c6d6e6f6g6h6i6j6k6l6m4l4k4i4h4g4f4e4c4b4a484746444342414304151618191a1c1d1e1g1h1j1k1l2j3131211h2i032533c3b3a595a5b7c7b7a997293b2d3lbdcf2fbhcm0a9jb40", "m8l8k8j8i8h8g8f8e8d8c8b888786848382818acbbcadaeagahaiakala191a1b06162636465666768696a6b6c6d6e6f6g6h6i6j6k6l6m4l4k4i4h4g4f4e4c4b4a484746444342414304151618191a1c1d1e1g1h1j1k1l2j3131211h2i032533c3b3a595a5b7c7b7a997293b2d3lbdcf2fbhcm0a9jb40", "m8l8k8j8i8h8g8f8e8d8c8b888786848382818acbbcadaeagahaiakala191a1b06162636465666768696a6b6c6d6e6f6g6h6i6j6k6l6m4l4k4i4h4g4f4e4c4b4a484746444342414304151618191a1c1d1e1g1h1j1k1l2j3131211h2i032533c3b3a595a5b7c7b7a997293b2d3lbdcf2fbhcm0a9jb40"],
// The mazes Marty and Jamie won with, mirrored for the other side and put in the order that pays off soonest.
nine: ["81908373536393a243353734b136383a397161514131211213141516171819c3d2b4a596d1d07a8999a9b8c9d9e9f8f7f6f5f4f3f2f185756556d4d5d6d7b79778775758591133f955",
      "817093a38373b3c362d7d4d551d6d8dad991a1b1c1d1e1f2f3f4f5f6f7f8f943325465763130899a79695849392918171615141312118595a5b63435363757779897b7b8b9f1d319b5",
      "81708393b3a37362c3d5d7d451d6d8dad991a1b1c1d1e1f2f3f4f5f6f7f8f9433254657631309a8979695849392918171615141312118595a5b63435363757779897b7b8b9f1d319b5",
      "7a8a99a9b8c9d9e9f8f7f6f5f4f3f2f1d0d1d2d3d4d5d6d7b7b6b5b4b3b2b190819293949596977161514131211278796776757463131425161718293949595747373545555343331119f9",
      "b1d1e0c1a19181716151413203142535445363738393a3b3c3d3e3f221g4f5e5d5c5b5a5958575665747371617182939495969788797a7b7c7d7f6f7f8e9d9c9b9a99919f9655613",
      "9a8a7969584939291817161514131211303132333435363757565554535251708172737475767791a1b1c1d1e1f29899a7969594a3f3f4e5f6f7f8e9d9c9b9b7c7d7d5c5b5b3c3d3f1f919",
      "g4d4e3f2d5d6d7d8dad9f5f6f7f8f9f1d0d1c2b3b4b5b6b7b8b99081727377757476789a9998979695949361795a59585756555453323335343130362706151413121118192951",
      "ead9c9b9a99989796959493807162535465767778797a7b7c7d7e7f829g6f5e5d5c5b5a5958575645343331413122131415161728393a3b3c3d3f4f3f2e1d1c1b1a19111f1655417",
      "04342312353637383a39151617181911303142535455565758597081929397959496987a79787776757473a199bab9b8b7b6b5b4b3d2d3d5d4d1d0d6e7g6f5f4f3f2f1f8f9e9b1"] };
  // Where a computer puts its walls, and in what order. Eight layouts of parallel walls are possible per area; each is scored by
  // how fast the creeps' walk grows as its walls go up one by one, so a computer has a working maze long before it can afford all of it.
  function layoutFor(s, vert, flip, off, ready) {
    const n = vert ? s.w : s.h, m = vert ? s.h : s.w, walls = [], grid = new Array(W * H).fill(0);
    for (let a = 1 + off, i = 0; a < n - (vert ? 0 : 1); a += 2, i++) {
      const gap = (i + flip) % 2 ? 0 : m - 1, w = [];
      for (let j = 0; j < m; j++) { const b = gap ? j : m - 1 - j; if (b !== gap) w.push(vert ? [s.x + a, s.y + b] : [s.x + b, s.y + a]); }
      walls.push(w);
    }
    const put = (w, v) => { for (const [x, y] of w) grid[y * W + x] = v; }, walk = () => { const D = flows(grid); return sealed(D) ? -1 : M.paths.reduce((a, [n, f]) => a + Math.sqrt(D[f][SPAWNS[n].y * W + SPAWNS[n].x]), 0) / M.paths.length * 10; };
    const start = walk(), done = new Set(), order = []; let score = 0, spent = 0;
    while (done.size < walls.length) {
      let best = -1, len = -1; walls.forEach((w, i) => { if (done.has(i) || ready && i !== ready[done.size]) return; let l = 0; if (!ready) { put(w, 1); l = walk(); put(w, 0); } if (l > len) { len = l; best = i; } });
      if (best < 0) return { score: -1 };
      put(walls[best], 1); done.add(best); order.push(best); spent += walls[best].length; score += (len - start) / spent;
    }
    return { score, order, tiles: order.flatMap(i => walls[i]) };
  }
  // The search takes seconds, so its results are kept in PLAN by tools/plans.js. An area without one is searched on the spot.
  function planFor(s, i) {
    const p = M.mazes?.[i] || PLAN[M.plan || M.base || mapId]?.[i]; if (typeof p === 'string') return p.match(/../g).map(q => [s.x + parseInt(q[0], 36), s.y + parseInt(q[1], 36)]);
    if (p) return layoutFor(s, ...p).tiles;
    let best = { score: -1, tiles: [] }; for (const vert of [0, 1]) for (const flip of [0, 1]) for (const off of [0, 1]) { const l = layoutFor(s, vert, flip, off); if (l.score > best.score) best = { ...l, id: [vert, flip, off, l.order] }; }
    found[i] = best.id; return best.tiles;
  }
  const found = [];
  // Other mazes for the same areas, made by tools/alts.js, in the form of PLAN. A computer with a nature may build one of them.
  const ALT = { nine: [
    ["81708393b3a37362c3d5d7d451d6d8dad991a1b1c1d1e1f2f3f4f5f6f7f8f9433254657631309a8979695849392918171615141312118595a5b63435363757779897b7b8b9f1d319b5","01112131415161718191a1b1c1d1e1f1g3f3e3d3c3b3a393837363534333231305152535455565758595a5b5c5d5e5f5g7f7e7d7c7b7a797877767574737271709192939495969798999a9b9c9d9e9f9"],
    ["8190736383935343a2373435b136383a397161514131211213141516171819c3d2b4a596d1d0897a99a9b8c9d9e9f8f7f6f5f4f3f2f185756556d4d5d6d7b79778775758591133f955","01112131415161718191a1b1c1d1e1f1g3f3e3d3c3b3a393837363534333231305152535455565758595a5b5c5d5e5f5g7f7e7d7c7b7a797877767574737271709192939495969798999a9b9c9d9e9f9"],
    ["81908373536393a243353734b136383a397161514131211213141516171819c3d2b4a596d1d07a8999a9b8c9d9e9f8f7f6f5f4f3f2f185756556d4d5d6d7b79778775758591133f955","01112131415161718191a1b1c1d1e1f1g3f3e3d3c3b3a393837363534333231305152535455565758595a5b5c5d5e5f5g7f7e7d7c7b7a797877767574737271709192939495969798999a9b9c9d9e9f9"],
    ["9a8a7969584939291817161514131211303132333435363757565554535251708172737475767791a1b1c1d1e1f29899a7969594a3f3f4e5f6f7f8e9d9c9b9b7c7d7d5c5b5b3c3d3f1f919","g7f7e7d7c7b7a797877767574737271709192939495969798999a9b9c9d9e9f901112131415161718191a1b1c1d1e1f1g3f3e3d3c3b3a393837363534333231305152535455565758595a5b5c5d5e5f5","g6f6e6d6c6b6a696867666564636261609192939495969798999a9b9c9d9e9f904142434445464748494a4b4c4d4e4f4g1f1e1d1c1b1a1918171615141312111","g6f6e6d6c6b6a696867666564636261608182838485868788898a8b8c8d8e8f803132333435363738393a3b3c3d3e3f3g1f1e1d1c1b1a1918171615141312111"],
    ["5131204161718191a1b1c1d2g3f4e5d5c4b3a3938373635343332312e104152535455565758595a6b7c7d7f6f7f8e9d9c9b9a998877767574737161718293949596979f919a5b6f3"],
    ["7a8a99a9b8c9d9e9f8f7f6f5f4f3f2f1d0d1d2d3d4d5d6d7b7b6b5b4b3b2b190819293949596977161514131211278796776757463131425161718293949595747373545555343331119f9","07172737475767778797a7b7c7d7e7f7g9f9e9d9c9b9a9998979695949392919g1f1e1d1c1b1a191817161514131211103132333435363738393a3b3c3d3e3f3g5f5e5d5c5b5a5958575655545352515","06162636465666768696a6b6c6d6e6f6g9f9e9d9c9b9a9998979695949392919g4f4e4d4c4b4a494847464544434241401112131415161718191a1b1c1d1e1f1","06162636465666768696a6b6c6d6e6f6g8f8e8d8c8b8a8988878685848382818g3f3e3d3c3b3a393837363534333231301112131415161718191a1b1c1d1e1f1"],
    ["90919293949596979899bab9b8b7b6b5b4b3b2b1d0d1d2d3d4d5d6d7d8d9faf9f8f7f6f5f4f3f2f1101112131415161718193a393837363534333231505152535455565758597a797877767574737271"],
    [],
    ["707172737475767778791a191817161514131211303132333435363738395a5958575655545352519a999897969594939291b0b1b2b3b4b5b6b7b8b9dad9d8d7d6d5d4d3d2d1f0f1f2f3f4f5f6f7f8f9"]] };

  // A computer's area can be bought. Its gold, towers and income then belong to the buyer, its "lord".
  const owner = (S, i) => S.P[i].lord ?? i, purse = (S, i) => S.P[owner(S, i)];
  // A computer plays every column no person picked. Only if the host asked for it (o.share), two people on a map of three columns or rows
  // get the third one together instead: both build in it, and what it earns is split.
  // S.both holds its areas and the two players, or null. runs: whether player p may build, upgrade and sell in area i.
  const common = (S, i) => !!S.both && S.both.g.includes(i);
  const runs = (S, i, p) => !S.fallen?.includes(i) && owner(S, i) === p || common(S, i) && S.both.by.includes(p);
  const pay = (S, i, n) => { if (common(S, i)) for (const p of S.both.by) S.P[p].gold += n / 2; else purse(S, i).gold += n; };
  function share(S) {
    const G = M.group; if (!G || G.length !== 3) return; const by = G.filter(g => S.P[g[0]].human).map(g => g[0]), g = G.find(g => !S.P[g[0]].human && S.P[g[0]].lord == null);
    if (S.o.share && by.length === 2 && g) {
      if (S.both) return; const fresh = S.level <= FRESH && g.every(j => !S.P[j].was); let n = 0;
      for (const j of g) { const q = S.P[j]; n += q.gold; q.gold = 0; q.ai = null; q.lord = j === g[0] ? null : g[0]; q.left = 0; if (fresh) { for (const t of S.towers.filter(t => t.o === j)) { n += t.spent; q.worth -= t.spent; S.towers.splice(S.towers.indexOf(t), 1); S.grid[t.y * W + t.x] = 0; } } }
      for (const p of by) S.P[p].gold += n / 2; S.both = { g, by }; refresh(S);
    } else if (S.both) { for (const j of S.both.g) { const q = S.P[j]; if (!S.P[S.both.g[0]].human) { q.lord = null; q.ai = { cd: GRACE }; } } S.both = null; }
  }
  const price = (S, i) => S.P[i].left ? 0 : Math.round(100 + S.P[i].worth * .6); // free when a person has just left it
  const FRESH = 4, GRACE = 25;
  const held = q => { q.was = 1; }; // a person has run this area
  const buyable = (S, i, to) => to !== i && !!S.P[to].ai && S.P[to].lord == null && !S.P.some(p => p.lord === to);
  function buy(S, p, to) {
    const q = S.P[to], c = price(S, to); if (!buyable(S, p.id, to)) return SLOTS[to].n + ' is not for sale'; if (p.gold < c) return 'Not enough gold';
    p.gold += q.gold - c; q.gold = 0; q.ai = null; q.lord = p.id; held(q);
    // A person who left leaves everything they ran, so it all goes to whoever steps in.
    if (q.left) { const l = q.left; for (const r of S.P) if (r.left === l) { if (r !== q && r.ai) { p.gold += r.gold; r.gold = 0; r.ai = null; r.lord = p.id; } r.left = 0; } } return '';
  }

  // On a grouped map, a person also runs the other computer areas of their column.
  function rule(S, i) { const mine = M.group && M.group.find(g => g.includes(i)); if (mine) for (const j of mine) { const q = S.P[j]; if (j !== i && q.ai && q.lord == null) { S.P[i].gold += q.gold; q.gold = 0; q.ai = null; q.lord = i; held(q); } } }

  const gated = (id, L, rules) => !!(Object.hasOwn(MAPS, id) && MAPS[id].gray && (L === 30 || L !== 40 && MAPS[id].levels === 30) && !(rules && !rules.gate));
  function create(o) {
    if (faced) { faced = false; M = null; } use(o.map);
    const S = { v: V, map: mapId, L: M.waves ? M.waves.length : o.levels === 30 || o.levels === 40 ? o.levels : M.levels || 40, n: 0, diff: o.diff, t: 0, seed: o.seed || 1, nid: 1, P: [], grid: new Array(W * H).fill(0), towers: [], creeps: [], shots: [], fx: [], queue: [], both: null, early: [], lives: DIFF[o.diff].lives, over: null, level: 0, next: FIRST, gate: M.gated === null ? 1 : 0, leaks: 0, rush: 0, lost: {}, last: 0, push: 0, pend: [], clean: 0, graves: [],
      rules: Object.fromEntries(Object.keys(RULES).map(k => [k, o.rules && !o.rules[k] ? 0 : 1])),
      // What it takes to play this match again: how it was set up, and every order that worked as [step, player, order].
      o: { map: mapId, diff: o.diff, seed: o.seed || 1, slot: o.slot, fac: o.fac, guests: o.guests, demo: o.demo, share: o.share ? 1 : 0, rules: o.rules, levels: o.levels }, rec: [] };
    const slot = o.slot == null ? M.prefer[0] : o.slot;
    const spare = [0, 1, 2, 3]; let n = 0; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [spare[i], spare[j]] = [spare[j], spare[i]]; } // a sort with a random order differs between browsers
    SLOTS.forEach((s, i) => {
      const mate = (o.guests || []).find(m => m.slot === i), human = (i === slot || !!mate) && !o.demo;
      S.P.push({ id: i, human, fac: mate ? mate.fac : i === slot && o.fac != null ? o.fac : spare[n++ % 4], gold: M.start, kills: 0, saves: 0, dealt: 0, passed: 0, worth: 0, was: human ? 1 : 0, left: 0, lord: null, may: null, base: 0, wood: 0, ai: !human ? { cd: HEAD + rnd(S) * 5 } : null });
    });
    S.cast = natures(S); S.me = slot; for (const p of S.P) if (p.human) rule(S, p.id); refresh(S); share(S);
    S.bo = o.camp?.bo || {}; S.o.camp = o.camp; S.got = {}; if (M.lives) S.lives = M.lives + (S.bo.lives || 0);
    { const p = S.P[S.me]; p.gold += S.bo.gold || 0; p.base = S.bo.base || 0; refresh(S); }
    if (o.camp?.hero) { const q = o.camp.hero, g0 = SPAWNS[0], [x, y] = stand(S, g0.x, g0.y + 4), W_ = q.w === 'wren'; S.hero = { w: q.w, lv: q.lv, sk: q.sk || {}, c: q.c || 0, x, y, px: x, py: y, tx: x, ty: y, hp: 1, dn: 0, rest: q.sk?.wind ? 5 : 15, cd: 0, cd2: 0, kills: 0, dealt: 0, T: 0, r: W_ ? 4.5 + (q.sk?.far ? 2 : 0) : 1.6, ward: q.sk?.ward ? 3 : 0, gift: q.gift ? 1 : 0, cdg: 0, left: q.left }; if (M.spots) S.spots = M.spots.map(s => ({ ...s, st: s.st || 0, p: 0 })); }
    if (M.stood) { const p = S.P[S.me], T = FACTIONS[p.fac].towers[0]; for (const [x, y] of M.stood) { const t = { id: S.nid++, o: p.id, x, y, k: 0, lv: 1, cd: 1.2, md: 0, spent: T.cost, dealt: 0, b: 0 }; S.towers.push(t); S.grid[y * W + x] = t.id; p.worth += T.cost; } refresh(S); }
    return S;
  }
  // ---- the hero (S.o.camp.hero: { w: who, lv: level, sk: { skill: 1 }, c: how cold }) ----
  // Joren and Wren hurt creeps by a share of full health, so they matter as much in the last level as in the first.
  // They walk straight over walls, stand on open ground, and hold up ground creeps that come close.
  const stand = (S, x, y) => { let b = null, bd = 1e9; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (ROCK[j * W + i] && ROCK[j * W + i] < 3 || S.grid[j * W + i]) continue; const d = Math.hypot(i - x, j - y); if (d < bd) { bd = d; b = [i, j]; } } return b || [x, y]; };
  function strike(S, c, part) { const h = S.hero, s = CREEPS[c.k], d = c.mx * part * (s.boss ? h.sk.slayer ? .6 : .2 : 1), real = Math.min(d, Math.max(0, c.hp)); if (c.hp <= 0) return; c.hp -= d; c.by = S.me; h.dealt += real; S.P[S.me].dealt += real; if (c.hp <= 0) h.kills++; if (h.sk.brand && !s.boss) { c.po = Math.max(c.pt > 0 ? c.po : 0, c.mx * .02); c.pt = 3; } if (h.sk.pin && !s.free) { c.sf = Math.max(c.sl > 0 ? c.sf : 0, s.boss ? .15 : .3); c.sl = 1.5; } }
  function lead(S, dt) {
    const h = S.hero; if (!h) return; h.T += dt; h.px = h.x; h.py = h.y; const wren = h.w === 'wren', sk = h.sk;
    if (h.dn > 0) { h.dn -= dt; if (h.dn <= 0) { h.dn = 0; h.hp = 1; fx(S, { f: 'rise', x: h.x, y: h.y, r: 1.5, l: .6, m: .6 }, 1); } return; }
    if (S.grid[h.ty * W + h.tx]) [h.tx, h.ty] = stand(S, h.tx, h.ty); // somebody built where they stood
    const dx = h.tx - h.x, dy = h.ty - h.y, l = Math.hypot(dx, dy), v = 4.2 * dt; h.go = l > .01 ? 1 : 0; h.up = h.go && S.grid[Math.round(h.y) * W + Math.round(h.x)] ? 1 : 0;
    if (h.go) { if (l <= v) { h.x = h.tx; h.y = h.ty; } else { h.x += dx / l * v; h.y += dy / l * v; } h.at = null; return; }
    const by = S.creeps.filter(c => c.hp > 0 && !c.ug && Math.hypot(c.x - h.x, c.y - h.y) <= 7).map(c => [Math.hypot(c.x - h.x, c.y - h.y), c]).sort((a, b) => a[0] - b[0] || a[1].id - b[1].id), foot = by.filter(q => !CREEPS[q[1].k].air);
    // Held: a creep stands and fights for a while, then shoves past. A boss is held half as long.
    const most = (wren ? 1 : h.lv < 4 ? 1 : 2) + (sk.wall ? 2 : 0), long = (wren ? 1 : h.lv < 4 ? 1.5 : 3) + (sk.wall ? 1 : 0); let n = 0, pain = 0;
    for (const [d, c] of foot) { if (d > 1.05 || n >= most) break; const s = CREEPS[c.k]; if ((c.hd || 0) >= long * (s.boss || s.free ? .5 : 1)) continue; c.hd = (c.hd || 0) + dt; c.hh = S.n; n++; pain += s.boss ? .16 : .05; }
    h.hp = pain ? h.hp - pain / (1 + .12 * (h.lv - 1)) * dt : Math.min(1, h.hp + (sk.wind ? .12 : .05) * dt);
    if (h.hp <= 0) { h.hp = 0; h.dn = h.rest; h.at = null; fx(S, { f: 'down', x: h.x, y: h.y, l: 1, m: 1 }, 1); return; }
    h.cd -= dt; h.cd2 -= dt; const rate = wren ? .07 + .012 * (h.lv - 1) : .1 + .02 * (h.lv - 1) + (sk.oath ? .04 : 0);
    if (h.cd <= 0) {
      const list = by.filter(q => q[0] <= h.r).map(q => q[1]); if (wren) list.sort((a, b) => a.rem - b.rem || a.id - b.id);
      if (list.length) { h.cd = .8; h.sw = h.T; h.at = [list[0].x, list[0].y]; const many = sk.sweep || sk.split ? 3 : 1; list.slice(0, many).forEach((c, i) => { if (wren) fx(S, { f: 'dart', x: h.x, y: h.y, a: c.x, b: c.y, l: .22, m: .22 }); strike(S, c, rate * .8 * (i ? .35 : 1)); }); if (!wren) fx(S, { f: 'hew', x: (h.x + list[0].x) / 2, y: (h.y + list[0].y) / 2, l: .25, m: .25 }); }
      else h.cd = .1;
    }
    if (h.cd2 <= 0) {
      const far = sk.throw && (by.find(q => CREEPS[q[1].k].air && q[0] <= 5) || by.find(q => q[0] > h.r && q[0] <= 5));
      if (far) { h.cd2 = 2; h.sw = h.T; h.at = [far[1].x, far[1].y]; fx(S, { f: 'dart', axe: 1, x: h.x, y: h.y, a: far[1].x, b: far[1].y, l: .3, m: .3 }); strike(S, far[1], .22); }
      else if (sk.slam && foot.filter(q => q[0] <= 2.2).length > 1) { h.cd2 = 9; h.sw = h.T; for (const [d, c] of foot) if (d <= 2.2) { c.fz = Math.max(c.fz, CREEPS[c.k].boss || CREEPS[c.k].free ? .7 : 1.6); strike(S, c, .05); } fx(S, { f: 'slam', x: h.x, y: h.y, r: 2.4, l: .5, m: .5 }, 1); }
      else if (sk.volley && by.some(q => q[0] <= h.r)) { const c = by.find(q => q[0] <= h.r)[1]; h.cd2 = 8; h.sw = h.T; for (const q of S.creeps) if (q.hp > 0 && Math.hypot(q.x - c.x, q.y - c.y) <= 2.5) strike(S, q, .07); fx(S, { f: 'volley', x: c.x, y: c.y, r: 2.5, l: .6, m: .6 }, 1); }
    }
  }
  const horn = (S, t) => (S.hero && S.hero.sk.horn && !S.hero.dn && Math.hypot(S.hero.x - t.x, S.hero.y - t.y) <= 3 ? 1.35 : 1) * (S.pyre ? 1 + PYRE * S.pyre : 1);
  // ---- things to walk up to (M.spots: { id, x, y, need: seconds beside it, from: level, till: level }) ----
  const PYRE = .25, told = (S, s, ev) => fx(S, { f: 'spot', id: s.id, ev, j: S.spots.indexOf(s), x: s.x, y: s.y, l: .8, m: .8 }, 1);
  // A hero who was sent to one of them counts as beside it, also when towers keep them a little further off.
  const nearest = s => [Math.max(0, Math.min(W - 1, Math.round(s.x))), Math.max(0, Math.min(H - 1, Math.round(s.y)))];
  const beside = (S, s) => { const h = S.hero; return !!h && !h.dn && !h.go && (h.sp === S.spots.indexOf(s) || Math.hypot(h.x - s.x, h.y - s.y) <= 2.6); };
  function work(S, dt) {
    if (S.allies) for (const a of S.allies) { a.cd -= dt; if (a.cd > 0) continue; const c = S.creeps.filter(c => c.hp > 0 && Math.hypot(c.x - a.x, c.y - a.y) <= 7).sort((p, q) => p.rem - q.rem || p.id - q.id)[0]; if (!c) { a.cd = .2; continue; } a.cd = 1; a.sw = S.t; a.f = c.x >= a.x ? 1 : -1; const d = c.mx * (CREEPS[c.k].boss ? .012 : .06), real = Math.min(d, Math.max(0, c.hp)); c.hp -= d; c.by = S.me; S.P[S.me].dealt += real; fx(S, { f: 'dart', x: a.x, y: a.y, a: c.x, b: c.y, l: .25, m: .25 }); }
    if (S.spots) for (const s of S.spots) {
      if (s.id === 'pyre') { s.st = Math.max(0, s.st - dt / 150); S.pyre = s.st; if (s.st <= .3 && !s.low) { s.low = 1; told(S, s, 'low'); } }
      if (s.id === 'bell' && s.st && S.t >= s.till_) s.st = 0;
      if (s.done || S.level < (s.from || 0)) continue; if (s.from && !s.seen) { s.seen = 1; told(S, s, 'seen'); }
      if (s.till && S.level > s.till) { s.done = 1; s.st = 1; told(S, s, 'lost'); continue; }
      const near = beside(S, s) && !(s.cd > S.t);
      if (s.id === 'bricks') { // while somebody leans on the bricked door, what is behind it waits
        if (s.l !== S.level) { s.l = S.level; s.left = 14; } if (S.level >= 3 && !s.st) { s.st = 1; told(S, s, 'crack'); } const due = S.queue.some(q => q.i === 1 && q.t <= S.t + .5), hold = near && s.left > 0 && due; if (S.level >= 4 && S.queue.some(q => q.i === 1 && q.t <= S.t) && s.st < 2) { s.st = 2; told(S, s, 'open'); }
        s.on = hold ? 1 : 0; if (hold) { s.left -= dt; s.p = s.left / 14; for (const q of S.queue) if (q.i === 1) q.t += dt; if (!s.said) { s.said = 1; told(S, s, 'lean'); } } continue; }
      if (s.id === 'lantern') { s.on = 0; continue; }
      if (s.id === 'winch' && s.st) continue; if (s.id === 'stone' && s.st) continue; if (s.id === 'pyre' && s.st > .85) { s.p = 0; continue; }
      if (!near) { s.p = Math.max(0, s.p - dt / s.need); continue; } s.p += dt / s.need; if (s.p < 1) continue; s.p = 0;
      if (s.id === 'cage') { s.done = 1; s.st = 1; S.found = (S.found || 0) + 1; pay(S, S.me, 30); }
      else if (s.id === 'bell') { s.st = 1; s.till_ = S.t + 5; s.cd = S.t + 30; for (const c of S.creeps) if (CREEPS[c.k].air) { c.gd = S.t + 5; c.fz = Math.max(c.fz, 5); } }
      else if (s.id === 'sign') { s.st = s.st === 1 ? 2 : 1; s.cd = S.t + 12; S.sign = s.st; for (const c of S.creeps) if (!CREEPS[c.k].air && room(c.cx, c.cy) === 0) { c.f = s.st - 1; const n = next(S.D[c.f], S.grid, c.cx, c.cy); c.nx = n[0]; c.ny = n[1]; } for (const q of S.queue) q.f = s.st - 1; }
      else if (s.id === 'pyre') { s.st = 1; s.low = 0; }
      else if (s.id === 'winch') s.st = 1;
      else if (s.id === 'stone') s.st = 2; // the next two times he reaches for the gold, he finds nothing
      else if (s.id === 'archer') { s.done = 1; s.st = 1; (S.allies ||= []).push({ x: s.x, y: s.y, cd: 0, f: 1 }); }
      told(S, s, 'done');
    }
    // The Warden stops when Wren says his name close by. Three times.
    if (M.boss) { const c = S.creeps.find(c => c.k === 9 && !c.part), h = S.hero; if (c) { c.wd = 1; if (h && !h.dn && Math.hypot(c.x - h.x, c.y - h.y) <= 3 && !(c.hush > S.t) && (S.names || 0) < 3) { S.names = (S.names || 0) + 1; c.hush = S.t + 14; c.fz = Math.max(c.fz, 5); fx(S, { f: 'name', x: c.x, y: c.y, n: S.names, l: 1, m: 1 }, 1); } if (S.o.camp.old) recalls(S, c, dt); } }
  }
  // What the player taught Joren in part one, the Warden still knows (S.o.camp.old: { skill: 1 }): one of throw and horn, one of slam and wind.
  function recalls(S, c, dt) {
    const o = S.o.camp.old, h = S.hero, tell = k => { const first = !(S.recall ||= {})[k]; S.recall[k] = 1; fx(S, { f: 'recall', k, first, x: c.x, y: c.y, l: .8, m: .8 }, 1); }; if (c.hp <= 0) return; const up = h && !h.dn, d = up ? Math.hypot(c.x - h.x, c.y - h.y) : 99;
    c.rc = (c.rc ?? 5) - dt; if (o.horn) for (const q of S.creeps) if (q !== c && Math.hypot(q.x - c.x, q.y - c.y) <= 4) q.sl = 0;
    if (c.rc > 0 || c.fz > 0) return; if (o.horn && !S.recall?.horn) { c.rc = 6; tell('horn'); }
    else if (o.throw && d <= 6) { c.rc = 7; fx(S, { f: 'dart', axe: 1, x: c.x, y: c.y, a: h.x, b: h.y, l: .35, m: .35 }); h.hp = Math.max(.02, h.hp - .3); tell('throw'); }
    else if (o.slam && d <= 2.6) { c.rc = 9; fx(S, { f: 'slam', x: c.x, y: c.y, r: 2.6, l: .5, m: .5 }, 1); h.hp = Math.max(.02, h.hp - .2); h.cd = Math.max(h.cd, 2.5); tell('slam'); } else c.rc = .5;
  }
  // Second wind: the first time he falls, he gets up again with a quarter of his strength.
  const again = (S, c) => { if (!c.wd || c.again || !S.o.camp?.old?.wind) return false; c.again = 1; c.hp = c.mx * .25; c.fz = 2.5; (S.recall ||= {}).wind = 1; fx(S, { f: 'recall', k: 'wind', first: true, x: c.x, y: c.y, l: .8, m: .8 }, 1); return true; };
  // The King's help: everything on the field freezes and loses part of its health, and somebody gets up from the sled.
  const GIFT = { part: .4, wait: 40 };
  function gift(S) {
    const h = S.hero; if (!h || !h.gift) return 'Not yet'; if (h.dn) return 'Still getting up'; if (h.left != null && (S.dark || 0) >= h.left + 2 * (S.found || 0)) return 'Nobody is left on the sled'; if (S.t < h.cdg) return `Again in ${Math.ceil(h.cdg - S.t)} seconds`; if (!S.creeps.some(c => c.hp > 0)) return 'Nothing to turn it on';
    h.cdg = S.t + GIFT.wait; S.dark = (S.dark || 0) + 1; h.c = Math.min(1, h.c + .125); for (const c of S.creeps) { const b = CREEPS[c.k].boss, d = c.mx * GIFT.part * (b ? .33 : 1), real = Math.min(d, Math.max(0, c.hp)); c.hp -= d; c.by = S.me; h.dealt += real; S.P[S.me].dealt += real; c.fz = Math.max(c.fz, b ? 1 : 2.5); } fx(S, { f: 'gift', x: h.x, y: h.y, n: S.dark, l: 1.4, m: 1.4 }, 1); return '';
  }
  // The ward on the door: the first few that would get through are back at the gate they came in by.
  function warded(S, c) { const h = S.hero; if (!h || !h.ward || CREEPS[c.k].boss) return false; h.ward--; const s = SPAWNS[(M.paths[c.ln] || [0])[0]]; fx(S, { f: 'ward', x: c.x, y: c.y, l: 1, m: 1 }, 1); Object.assign(c, { out: 0, x: s.x, y: s.y, px: s.x, py: s.y, cx: s.x, cy: s.y, nx: s.x, ny: s.y, wp: 0, rem: 999, hd: 0, at: s.n ? SLOTS.length : s.s }); return true; }
  // ---- the ground, and what it does to a maze ----
  // ICE: how much faster feet go on it. BREAK: seconds a creep that breaks walls needs for one. It walks as if nothing were built,
  // and knocks down what is in its way: one tower in every area, then it takes the long way round like the rest. A boss never stops.
  const ICE = 1.7, BREAK = 2.4, stones = S => S.towers.filter(t => owner(S, t.o) === S.me).length;
  const breaks = (S, c) => !!M.breaks && M.breaks.includes(c.k) && !c.gh && !c.part && (CREEPS[c.k].boss || c.bk !== room(c.cx, c.cy));
  function onward(S, c) {
    c.wl = 0; if (!breaks(S, c)) return next(S.D[c.f], S.grid, c.cx, c.cy);
    const bare = BARE ||= { g: new Array(W * H).fill(0), D: null }, D = (bare.D ||= flows(bare.g))[c.f], [x, y] = next(D, bare.g, c.cx, c.cy), id = S.grid[y * W + x] || x !== c.cx && y !== c.cy && (S.grid[c.cy * W + x] || S.grid[y * W + c.cx]);
    if (id) { c.wl = id; return [c.cx, c.cy]; } return [x, y];
  }
  function bash(S, c, dt) {
    const t = S.towers.find(t => t.id === c.wl), boss = CREEPS[c.k].boss; if (!t) { c.wl = 0; return; } c.bh = (c.bh || 0) + dt; if (Math.floor(c.bh * 2) !== Math.floor((c.bh - dt) * 2)) fx(S, { f: 'bash', x: t.x, y: t.y, a: c.x, b: c.y, l: .3, m: .3 });
    if (c.bh < BREAK * (boss ? .7 : 1)) return; c.bh = 0; c.wl = 0; c.bk = room(c.cx, c.cy); const g = refund(t, S); pay(S, t.o, g); S.P[t.o].worth -= t.spent; S.towers.splice(S.towers.indexOf(t), 1); S.grid[t.y * W + t.x] = 0; S.broke = (S.broke || 0) + (t.o === S.me ? 1 : 0); fx(S, { f: 'broke', x: t.x, y: t.y, g, own: t.o === S.me ? 1 : 0, l: 1, m: 1 }, 1); refresh(S);
  }
  // The hold turns round (M.turn: at which level): the door becomes the gate and the gate becomes the door. Whatever is on the way falls down.
  function face() { const s = M.spawns[0]; EXIT = [s.x, s.y]; SPAWNS = M.spawns.map(q => ({ ...q, x: M.exit[0], y: M.exit[1] })); LANES = M.paths.map(() => [EXIT]); BARE = null; faced = true; }
  function turn(S) { face(); S.turned = 1; for (const c of S.creeps) fx(S, { f: 'gone', x: c.x, y: c.y, l: .1, m: .1 }); S.pend = S.pend.filter(l => l === S.level); S.creeps = []; S.queue = []; S.sky = {}; refresh(S); fx(S, { f: 'turn', x: EXIT[0], y: EXIT[1], l: 2, m: 2 }, 1); }
  // Towers open up hold by hold. M.tier: how many of a builder's five may be built here.
  const allow = (fac, k) => !M.tier || (FACTIONS[fac].id === 'brass' ? [0, 2, 3, 1, 4] : [0, 1, 3, 2, 4]).indexOf(k) < M.tier;
  function refresh(S) {
    S.D = flows(S.grid);
    const oaks = S.towers.filter(t => typ(S, t).buff);
    const gr = S.rules && S.rules.grave ? S.graves || [] : [];
    for (const t of S.towers) { t.gv = gr.some(q => Math.hypot(q[0] - t.x, q[1] - t.y) <= GRAVE_R) ? 1 : 0; t.b = 0; let n = 0; for (const u of oaks) if (u !== t && n < 3 && Math.hypot(u.x - t.x, u.y - t.y) <= 2.01) { n++; t.b += typ(S, u).buff; } }
    for (const c of S.creeps) if (!CREEPS[c.k].air) { const n = onward(S, c); c.nx = n[0]; c.ny = n[1]; }
  }
  // Returns '' when this player may build on the tile, or the reason they may not.
  function why(S, p, x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H || ROCK[y * W + x] === 1) return LAY[y * W + x] === '=' ? 'Cannot build on water' : 'Cannot build on cliffs';
    if (ROCK[y * W + x] === 2) return 'Gates must stay clear'; if (ROCK[y * W + x] === 3) return 'The ice won’t carry a tower'; if (ROCK[y * W + x] === 4) return 'People are standing here';
    const at = room(x, y); if (S.fallen?.includes(at)) return 'This gate has fallen'; if (at < SLOTS.length && !runs(S, at, p.id)) return `This is ${SLOTS[at].n}'s area`;
    if (S.grid[y * W + x]) return 'Tile is taken';
    for (const c of S.creeps) if (!CREEPS[c.k].air && ((c.cx === x && c.cy === y) || (c.nx === x && c.ny === y))) return 'A creep is in the way';
    const D = flows(S.grid, x, y);
    if (sealed(D)) return 'That would seal the path';
    for (const c of S.creeps) if (!CREEPS[c.k].air && D[c.f][c.cy * W + c.cx] === Infinity) return 'That would trap a creep';
    return '';
  }
  function build(S, p, k, x, y) {
    const T = FACTIONS[p.fac].towers[k]; if (!allow(p.fac, k)) return 'Not yet';
    const c = priceAt(S, T.cost, x, y); if (p.gold < c) return 'Not enough gold'; if (M.cap && p.id === S.me && stones(S) >= M.cap) return `Only ${M.cap} towers here: sell one to move it`; if (T.most && S.towers.filter(t => t.o === p.id && t.k === k).length >= T.most) return `You can own ${T.most} of these`;
    const e = why(S, p, x, y); if (e) return e;
    const t = { id: S.nid++, o: p.id, x, y, k, lv: 1, cd: 1.2, md: 0, spent: c, dealt: 0, b: 0 };
    p.gold -= c; p.worth += c; S.towers.push(t); S.grid[y * W + x] = t.id; refresh(S); return '';
  }
  const priceAt = (S, n, x, y) => S.o.camp?.foot?.includes(y * W + x) ? Math.round(n * .75) : n;
  const upCost = (S, t) => t.lv >= MAXLV ? 0 : priceAt(S, Math.round(typ(S, t).cost * UP[t.lv]), t.x, t.y);
  function upgrade(S, p, t, f) {
    if (!runs(S, t.o, p.id)) return 'That tower belongs to ' + SLOTS[t.o].n;
    const c = upCost(S, t); if (M.dull && t.k === 0) return 'These walls take no upgrades'; if (!c) return 'Fully upgraded'; if (p.gold < c) return 'Not enough gold';
    p.gold -= c; t.spent += c; S.P[t.o].worth += c; t.lv++; if (t.lv === MAXLV) { t.f = f === 1 ? 1 : 0; refresh(S); } return '';
  }
  const refund = (t, S) => Math.floor(t.spent * (M.stood ? 1 : S.bo?.sell || .75));
  function sell(S, t) { const p = S.P[t.o]; pay(S, t.o, refund(t, S)); p.worth -= t.spent; S.towers.splice(S.towers.indexOf(t), 1); S.grid[t.y * W + t.x] = 0; refresh(S); }
  function give(S, a, b, n) { n = Math.min(n, Math.floor(a.gold)); if (n <= 0) return 0; a.gold -= n; b.gold += n; return n; }

  // ---- levels ----
  // Health of a whole level across all spawns. soft eases the opening, late raises levels 13 to 30, and from there the climb eases a little, because mazes stop getting longer.
  const pool = (S, L) => M.hp * (1 + .55 * L + .13 * L * L + .0032 * L * L * L) * (M.soft + (1 - M.soft) * Math.min(1, L / 14)) * (1 + (M.climb && len(S) === 30 ? M.climb[0] * Math.max(0, Math.min(L, M.climb[2]) - M.climb[1]) / 18 : M.late * Math.max(0, Math.min(L, 30) - 12) / 18)) * (1 - .013 * Math.max(0, L - 30)) * DIFF[S.diff].hp;
  function levelInfo(S, l) {
    if (M.waves) {
      const [k, many, E, m = 1] = M.waves[Math.min(l, M.waves.length) - 1], c = CREEPS[k], from = SPAWNS.map((s, i) => l < (s.from || 1) ? 0 : c.boss ? i ? 0 : 1 : Math.max(1, Math.round(many * (s.pack || 1)))), n = from.reduce((a, b) => a + b, 0);
      return { k, from, n, hp: pool(S, E) * c.hp * m * (S.hero && M.tough || 1) * (M.ramp ? M.ramp[0] + (M.ramp[1] - M.ramp[0]) * (l - 1) / (M.waves.length - 1) : 1) / n, gold: Math.max(1, Math.round((95 + 34 * E) * (M.gold || 1) / n)), more: (S.o.camp?.extra || []).filter(q => q.l === l) };
    }
    const P = pace(S), L = l * P, k = SEQ[len(S)][Math.min(l, len(S)) - 1], c = CREEPS[k];
    const from = SPAWNS.map(s => l < (s.grow ? s.grow[0] : Math.ceil((s.from || 1) / P)) || (c.air || c.boss) && s.ground ? 0 : c.boss ? 1 : s.grow ? Math.max(1, Math.round(c.c * 1.5 * (s.grow[1] + (s.grow[2] - s.grow[1]) * Math.min(1, (l - s.grow[0]) / (30 - s.grow[0]))))) : Math.round(c.c * M.packs * (s.pack || 1) * (P > 1 ? 1.5 : 1)));
    // What a growing gate sends comes on top: the creeps of the other gates are as tough as without it.
    const n = from.reduce((a, b) => a + b, 0), hp = pool(S, L) * c.hp / from.reduce((a, b, i) => a + (SPAWNS[i].grow ? 0 : b), 0);
    return { k, from, n, hp, gold: Math.max(1, Math.round((95 + 34 * L) * P / n)) };
  }
  // Whoever stands behind the others gets fewer kills, so every level pays them extra.
  // A side gate pays its keeper too, for the extra work.
  const gatePay = (i, L) => SPAWNS.reduce((a, s) => a + (s.s === i && s.from && !s.grow && Math.ceil(L) >= s.from ? (s.pack || 1) * (12 + 4 * L) : 0), 0);
  const extra = (i, L) => Math.round((M.pay?.[i] || 0) * (14 + 5 * L) + gatePay(i, L));
  const sides = i => M.paths.filter(p => p[0] === i).map(p => p[1]);
  // What level n pays player i when it starts, what a second of an early call is worth, and the time between levels.
  const stipend = (S, i, n) => { const P = pace(S), E = M.waves ? M.waves[n - 1][2] : n * P; return Math.round((extra(i, E) + 10 + 2 * E) * P); }, hurry = (S, n) => .3 + n * pace(S) * .04, gap = S => pace(S) > 1 ? LONG : GAP;
  // A level called on top of living creeps is a bet, and only one runs at a time: the next early call waits until that level is beaten.
  const locked = S => S.hot && (S.creeps.some(c => c.l === S.hot) || S.queue.some(q => q.l === S.hot)) ? S.hot : 0;
  function call(S) {
    if (S.level >= len(S) || S.over) return;
    const early = S.level ? Math.ceil(Math.max(0, S.next)) : 0;
    // Calling a level on top of living creeps makes it tougher, and more so the more you stack.
    S.rush = early && (S.creeps.length || S.queue.length) ? S.rush + 1 : Math.max(0, S.rush - 1);
    const P = pace(S), shelled = S.rules.shell && M.shell != null && len(S) === 30 && S.level >= 1; S.level++; S.next = gap(S);
    for (const p of S.P) pay(S, p.id, stipend(S, p.id, S.level) + Math.round(early * hurry(S, S.level)));
    for (const t of S.towers) { const T = typ(S, t); if (T.pays) { const n = T.pays[t.lv]; pay(S, t.o, n); fx(S, { f: 'wood', x: t.x, y: t.y, o: owner(S, t.o), g: n, l: 1.1, m: 1.1 }); } }
    if (M.turn === S.level) turn(S);
    const w = levelInfo(S, S.level), R = S.rules, tl = M.tail && len(S) === 30 && !CREEPS[w.k].boss && M.tail[S.diff], hp = w.hp * (tl && S.level >= tl[0] && S.level <= tl[1] ? tl[2] + (tl[3] - tl[2]) * (S.level - tl[0]) / (tl[1] - tl[0]) : 1) * (1 + RUSH * S.rush) * (R.push ? 1 + S.push : 1) * (R.air && M.shared && CREEPS[w.k].air ? 2 : 1) * (R.trick && CREEPS[w.k].boss ? trick(w.k).hp : 1);
    S.pend.push(S.level);
    if (CREEPS[w.k].air) (S.sky ||= {})[S.level] = w.n; // fliers of this level still in the air or to come
    const plain = !CREEPS[w.k].air && !CREEPS[w.k].boss; // the last one out of each gate keeps its shell until Gray
    w.from.forEach((n, i) => { for (let j = 0; j < n; j++) S.queue.push({ l: S.level, f: S.sign ? S.sign - 1 : sides(i)[(j + S.level) % sides(i).length], t: S.t + j * (CREEPS[w.k].c > 7 ? .55 : .85) + (P > 1 && n > 2 && j >= n / 2 ? SQUAD : 0), i, k: w.k, hp: hp * (shelled && plain && j === n - 1 ? .3 : 1), g: w.gold, ug: 0 }); }); if (M.waves) follow(S);
  }
  // The holds above still shoot at whatever comes down the pass (S.o.camp.wear: { i: which hold, p: its share of a creep's health, c: its color }).
  function wear(S, c) { for (const w of S.o.camp?.wear || []) { const d = c.mx * w.p; c.hp -= d; (S.wore ||= {})[w.i] = (S.wore[w.i] || 0) + d; fx(S, { f: 'wear', x: c.x, y: c.y, c: w.c, i: w.i, l: .1, m: .1 }); } }
  function follow(S) {
    const gates = SPAWNS.map((s, i) => i).filter(i => S.level >= (SPAWNS[i].from || 1)), E = M.waves[S.level - 1][2]; let j = 0;
    for (const q of S.o.camp?.extra || []) if (q.l === S.level) { const c = CREEPS[q.k], hp = pool(S, E) * c.hp * q.hp / (c.boss ? 1 : c.c); for (let n = 0; n < q.n; n++, j++) { const i = gates[j % gates.length]; S.queue.push({ l: S.level, f: S.sign ? S.sign - 1 : sides(i)[j % sides(i).length], t: S.t + 2 + j * .8, i, k: q.k, hp, g: Math.round((95 + 34 * E) / 30), gh: 1, who: q.who, id: q.id }); } }
    // A gate of your own falls (M.lose: [area, level]): its towers give back half their gold, and nothing can be built there again.
    for (const [i, l] of M.lose || []) if (S.level === l) { const p = S.P[S.me]; let n = 0; S.towers = S.towers.filter(t => { if (t.o !== i) return true; n += S.spots?.some(q => q.id === 'winch' && q.room === i && q.st) ? t.spent : t.spent / 2; S.grid[t.y * W + t.x] = 0; fx(S, { f: 'gone', x: t.x, y: t.y, l: .1, m: .1 }); return false; }); p.gold += Math.floor(n); S.P[i].ai = null; (S.fallen ||= []).push(i); refresh(S); fx(S, { f: 'fall', x: SLOTS[i].x, y: SLOTS[i].y, own: 1, l: 2, m: 2 }, 1); }
    // The King takes a share of whatever is unspent, up to a level where he has to give all of it back.
    if (M.tithe) { const p = S.P[S.me], stone = S.spots?.find(q => q.id === 'stone' && q.st), [part, end] = M.tithe; if (stone && S.level !== end) { stone.st--; fx(S, { f: 'spot', id: 'stone', ev: 'kept', x: stone.x, y: stone.y, l: 1, m: 1 }, 1); } else if (S.level === end) { p.gold += S.taken || 0; fx(S, { f: 'tithe', x: 0, y: 0, g: S.taken || 0, back: 1, l: 2, m: 2 }, 1); S.taken = 0; } else if (!end || S.level < end) { const n = Math.floor(p.gold * part); p.gold -= n; S.taken = (S.taken || 0) + n; fx(S, { f: 'tithe', x: 0, y: 0, g: n, l: 2, m: 2 }, 1); } }
    // The neighbor's hold goes dark: every tower there is gone, and the ground and the gold are yours.
    if (M.fall && !S.felled && S.level >= M.fall[1] && !(S.hero && !S.hero.dn && S.level < M.fall[1] + 3 && room(Math.round(S.hero.x), Math.round(S.hero.y)) === M.fall[0] && (fx(S, { f: 'spot', id: 'lantern', ev: 'stays', x: SLOTS[0].x, y: SLOTS[0].y, l: 1, m: 1 }, 1), true))) { S.felled = 1; const lamp = S.spots?.find(q => q.id === 'lantern'); if (lamp) lamp.st = 1; const i = M.fall[0], q = S.P[i], p = S.P[S.me]; S.towers = S.towers.filter(t => { if (t.o !== i) return true; S.grid[t.y * W + t.x] = 0; fx(S, { f: 'gone', x: t.x, y: t.y, l: .1, m: .1 }); return false; }); p.gold += q.gold; q.gold = 0; q.worth = 0; q.ai = null; q.lord = S.me; refresh(S); fx(S, { f: 'fall', x: SLOTS[i].x, y: SLOTS[i].y, l: 2, m: 2 }, 1); }
  }
  function spawn(S, q) {
    const s = SPAWNS[q.i], a = CREEPS[q.k].air, off = a ? (rnd(S) - .5) * .8 : 0;
    S.creeps.push({ id: S.nid++, ug: q.ug ? 1 : 0, l: q.l, f: q.f, k: q.k, hp: q.hp, mx: q.hp, x: s.x + off, y: s.y, px: s.x + off, py: s.y, ln: M.paths.findIndex(p => p[0] === q.i && p[1] === q.f), cx: s.x, cy: s.y, nx: s.x, ny: s.y, rem: 999, at: s.n ? SLOTS.length : s.s, sl: 0, sf: 0, po: 0, pt: 0, by: 0, sh: 0, fz: 0, fi: 0, b: q.g, wp: 0, w: rnd(S) * 2, ...(q.gh ? { gh: 1 } : {}), ...(q.who ? { who: q.who, sz: 1.35, lf: 2, ...(q.id ? { pid: q.id } : {}) } : {}) }); wear(S, S.creeps.at(-1));
  }

  // A flier is gone, shot down or through. When the last one of its level is gone and none got through, the sky was held:
  // every player is paid, half of what the whole level was worth in kills, split like a kill's team half.
  function downed(S, c) {
    if (c.gh || !S.sky || S.sky[c.l] == null || --S.sky[c.l] > 0) return; delete S.sky[c.l]; if (S.lost[c.l]) return;
    const n = Math.round((95 + 34 * c.l) / 2 / S.P.length); for (const p of S.P) pay(S, p.id, n);
    fx(S, { f: 'sky', x: EXIT[0], y: EXIT[1], g: n, lv: c.l, l: 3, m: 3 }, 1);
  }

  function hurt(S, c, d, T, t) {
    if (c.ug) return; // shelled: nothing reaches it, not damage, not slow, not poison
    const s = CREEPS[c.k];
    d *= versus(T, c.k);
    if (s.air) d *= (T.am || T.fly || 1) * (1 + (S.bo?.air || 0)); if (s.boss) d *= 1 + (S.bo?.big || 0);
    if (c.sh > 0) d *= 1 + (c.sa || .25);
    if (T.exec && c.hp < c.mx * .4) d *= T.exec;
    if (T.big && s.boss) d *= T.big;
    if (S.rules.strike && !c.ck && d > 0) { // towers of two players on one creep within 3 seconds: it cracks, once
      const o = owner(S, t.o); if (c.ho !== o) { c.ho2 = c.ho; c.ht2 = c.ht; c.ho = o; } c.ht = S.t;
      if (c.ho2 != null && S.t - c.ht2 < 3) { c.ck = 1; d += c.mx * (s.boss ? CRACK / 2 : CRACK); S.cracks = (S.cracks || 0) + 1; fx(S, { f: 'crack', x: c.x, y: c.y, a: s.air ? 1 : 0, o, p: c.ho2, l: .9, m: .9 }); }
    }
    const real = Math.min(d, Math.max(0, c.hp)); t.dealt += real; S.P[t.o].dealt += real; c.hp -= d; if (d > 0) c.by = t.o;
    if (T.slow && !s.free) { const f = s.boss ? T.slow / 2 : T.slow; c.sf = Math.max(c.sl > 0 ? c.sf : 0, f); c.sl = T.st; }
    if (T.poison) { c.po = Math.max(c.pt > 0 ? c.po : 0, T.poison * LV[t.lv] * (1 + boost(S, t)) * versus(T, c.k)); c.pt = 4; }
    if (T.shred) { c.sa = Math.max(c.sh > 0 ? c.sa || 0 : 0, T.shred); c.sh = 3; }
    if (T.stun && c.fi <= 0) { c.fz = s.boss ? T.stun / 2 : T.stun; c.fi = 2.5; }
  }
  const fx = (S, f, must) => { if (must || S.fx.length < 160) S.fx.push(f); }; // must: news the players have to see, however busy the field is
  function area(S, x, y, r, d, T, t) { for (const c of S.creeps) if (c.hp > 0 && (T.air || !CREEPS[c.k].air || c.gd > S.t) && Math.hypot(c.x - x, c.y - y) <= r) hurt(S, c, d, T, t); }
  function fire(S, t, T) {
    if (T.pays) return false;
    const r = T.r + (t.lv - 1) * REACH, d = power(T, t.lv) * (1 + boost(S, t)) * horn(S, t), list = [];
    for (const c of S.creeps) {
      const dx = c.x - t.x, dy = c.y - t.y; if (dx > r || dx < -r || dy > r || dy < -r || c.hp <= 0 || c.ug) continue;
      const s = CREEPS[c.k], q = Math.hypot(dx, dy); if (q > r || (!T.air && s.air && !(c.gd > S.t))) continue;
      let v = t.md === 1 ? -c.hp : t.md === 2 ? q : c.rem;
      if (T.spread && !t.md && ((T.poison ? c.pt : c.sl) > .5 || (T.slow && s.free))) v += 5000;
      if (T.am && s.air) v -= 1e7;
      list.push([v, c]);
    }
    if (!list.length) return false;
    list.sort((a, b) => a[0] - b[0]);
    // An arc stays on its creep for as long as it can reach it.
    const c = T.ramp && list.find(l => l[1].id === t.on)?.[1] || list[0][1], F = S.P[t.o].fac;
    if (T.fx === 'nova') { area(S, t.x, t.y, r, d, T, t); fx(S, { f: 'nova', F, k: t.k, x: t.x, y: t.y, r, l: .35, m: .35 }); }
    else if (T.fx === 'beam') { if (T.ramp) { t.hot = t.on === c.id ? Math.min(T.rampMax, t.hot + T.ramp) : 0; t.on = c.id; } hurt(S, c, d * (1 + (t.hot || 0)), T, t); fx(S, { f: 'beam', F, k: t.k, x: t.x, y: t.y, a: c.x, b: c.y, l: .28, m: .28 }); if (!T.ramp) for (let i = 1, n = 1; i < list.length && n < (T.multi || 1); i++) { const q = list[i][1]; if (q === c) continue; n++; hurt(S, q, d, T, t); fx(S, { f: 'beam', F, k: t.k, x: t.x, y: t.y, a: q.x, b: q.y, l: .28, m: .28 }); } }
    else if (T.fx === 'chain') {
      let from = t, cur = c, m = d; const hit = new Set();
      for (let i = 0; i < T.multi && cur; i++) {
        hurt(S, cur, m, T, t); hit.add(cur.id); fx(S, { f: 'chain', F, k: t.k, x: from.x, y: from.y, a: cur.x, b: cur.y, l: .22, m: .22 });
        from = cur; m *= T.keep || .8; let bd = 2.2, nx = null;
        for (const q of S.creeps) if (q.hp > 0 && !hit.has(q.id)) { const e = Math.hypot(q.x - from.x, q.y - from.y); if (e < bd) { bd = e; nx = q; } }
        cur = nx;
      }
    } else for (let i = 0; i < Math.min(T.multi || 1, list.length); i++) { const q = list[i][1]; S.shots.push({ x: t.x, y: t.y, a: q.x, b: q.y, to: q.id, t: t.id, o: t.o, k: t.k, f: t.lv >= MAXLV ? t.f : null, d }); }
    return true;
  }

  // ---- uneven computers (house rule 'odd') ----
  // Every computer but Gray's gets a nature of its own, drawn from the match's seed so that it is the same for every player and in a replay.
  // m: share of its income it keeps. h: a bad habit ('air': hardly any anti-air, 'late': saves up far too long, 'short': half a maze).
  // fav: the specialist it likes. aa: how keen it is on anti-air. tall: above 1 it upgrades before its maze is done, below 1 it walls first.
  // th: how it weighs the price of an upgrade (low: a few costly ones, high: many cheap ones). base: how soon it upgrades its base.
  // fin: 0 takes either final upgrade, 1 and 2 always the same one. plan: which of its mazes it builds (0: the map's own). cut: how much of it.
  function natures(S) {
    if (!S.rules.odd || !M.odd) return null;
    let r = Math.abs(Math.floor(S.o.seed) * 48271 + 11) % 2147483647 || 7; const die = n => { r = r * 48271 % 2147483647; return r % n; }, u = () => die(1000) / 1000;
    const seats = SLOTS.map((_, i) => i).filter(i => i !== M.odd.keep), able = seats.filter(i => !S.P[i].human), used = new Set(), pick = () => { let i; do i = able[die(able.length)]; while (used.has(i)); used.add(i); return i; }; // the weak and the strong are computers: a draw on a person's seat would be wasted
    const N = SLOTS.map(() => null), alt = ALT[M.plan || M.base || mapId] || [];
    for (const i of seats) N[i] = { m: 1, h: '', fav: [1, 2, 4][die(3)], aa: .75 + u() * .6, tall: .7 + u() * .7, th: .45 + u() * .3, base: .6 + u() * .9, fin: die(3), plan: die(1 + (alt[i] || []).length), cut: .8 + u() * .2 };
    if (able.length < 3) return N;
    for (let q = 0; q < 2; q++) { const n = N[pick()]; n.m = .7; n.h = ['air', 'late', 'short'][die(3)]; if (n.h === 'short') n.cut = .5; }
    N[pick()].m = 1.3; return N;
  }
  // The maze a computer with a nature builds: one of the area's other mazes, or half of it.
  function mazeOf(i, n) {
    const key = i + ',' + n.plan + ',' + n.cut, kept = M.alts ||= {}; if (kept[key]) return kept[key];
    const a = n.plan && (ALT[M.plan || M.base || mapId] || [])[i]?.[n.plan - 1], s = SLOTS[i], all = a ? a.match(/../g).map(q => [s.x + parseInt(q[0], 36), s.y + parseInt(q[1], 36)]) : PLANS[i];
    return kept[key] = all.slice(0, Math.floor(all.length * n.cut));
  }

  function think(S, p) {
    const mine = S.towers.filter(t => t.o === p.id), n = mine.length, tw = FACTIONS[p.fac].towers, cnt = [0, 0, 0, 0, 0]; for (const t of mine) cnt[t.k]++;
    const s = SLOTS[p.id], L = S.level, N = S.cast && S.cast[p.id], plan = N ? mazeOf(p.id, N) : PLANS[p.id], lazy = N && N.h === 'air' && L < len(S), pick = t => N && N.fin ? N.fin - 1 : t.id % 2; let near = null;
    // How well a tower does against the next four levels, so computers prepare for what is coming.
    const fits = T => { let v = 0; for (let l = L + 1; l <= Math.min(len(S), L + 4); l++) { const c = levelInfo(S, l).k; v += CREEPS[c].air ? T.air ? versus(T, c) * (T.am || 1) : 0 : versus(T, c); } return .4 + v / 4; };
    // How much of the creeps' walk through this area a tower stands beside. Strong towers and upgrades go where that is highest.
    const seen = t => { near ||= (routes(S.grid) || []).flat().filter(([x, y]) => { const r = room(x, y); return r === p.id || r === SLOTS.length && !!M.halves?.[p.id]; }); let n = 0; for (const [x, y] of near) if (Math.abs(x - t.x) < 3 && Math.abs(y - t.y) < 3) n++; return n; };
    const sky = t => Math.min(...M.paths.map(([n], i) => { let [ax, ay] = [SPAWNS[n].x, SPAWNS[n].y], d = 99; for (const [bx, by] of LANES[i]) { const l = (bx - ax) ** 2 + (by - ay) ** 2, u = Math.max(0, Math.min(1, ((t.x - ax) * (bx - ax) + (t.y - ay) * (by - ay)) / l)); d = Math.min(d, Math.hypot(t.x - ax - u * (bx - ax), t.y - ay - u * (by - ay))); [ax, ay] = [bx, by]; } return SPAWNS[n].ground ? 99 : Math.round(d); }));
    const raid = !lazy && [L + 1, L + 2].some(l => l <= len(S) && CREEPS[levelInfo(S, l).k].air); // fliers are coming: anti-air first
    if (raid) { // every anti-air tower under a flight line is brought up to what the level asks for, before anything else is upgraded
      const need = Math.min(MAXLV, 1 + Math.floor(L / 8)), aa = S.towers.filter(t => t.o === p.id && typ(S, t).am && t.lv < need && sky(t) <= 4).sort((a, b) => a.lv - b.lv || a.id - b.id)[0];
      if (aa) { if (p.gold >= upCost(S, aa)) upgrade(S, p, aa, pick(aa)); return; }
    }
    // The base: upgraded once the gold it brings home and the damage it adds are worth the price.
    const bc = L > 4 && L < len(S) && n >= 14 && cnt[3] > L / 7 && baseCost(S, p.id);
    if (bc && ((wood(S, p.id, p.base + 1) - wood(S, p.id)) * (len(S) - L) * .6 + p.worth * .8 * ((1 + BASE[p.base + 1].dmg) / (1 + BASE[p.base].dmg) - 1)) * (N ? N.base : 1) > bc && p.worth > bc * 2) {
      if (p.gold >= bc) improve(S, p); else if (L % 2) return; // saves up on odd levels, spends on towers on even ones
    }
    // One thing at a time, at the pace of a person clicking: a tower, a swap or an upgrade.
    const open = plan.filter(([x, y]) => !S.grid[y * W + x]), up = plan.length - open.length;
    // Swap a cheap tower in a busy spot for a specialist. Flier defense comes first, the rest once a second wall is on its way.
    const q = Math.max(0, up - 8), like = k => N ? k === N.fav ? 1.6 : .8 : 1, want = [0, Math.min(q / 8 * like(1), tw[1].most || 99), q / 6 * like(2), lazy ? up / 45 : (up / 11 + (L > 1 ? 1 : 0)) * (N ? N.aa : 1), L > 7 ? q / 7 * like(4) : 0];
    let k = 0; if (up >= 8) for (const i of [3, ...[4, 2, 1].sort((a, b) => fits(tw[b]) - fits(tw[a]))]) if (allow(p.fac, i) && cnt[i] < Math.floor(want[i])) { k = i; break; }
    if (k) {
      if (p.gold < tw[k].cost) return;
      const c = S.towers.filter(t => t.o === p.id && t.k === 0 && t.lv < 3).map(t => [k === 3 ? -sky(t) : seen(t), t]).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id).map(a => a[1]); // anti-air goes under the fliers' lines
      if (c.length) { const t = c[Math.floor(rnd(S) * Math.min(3, c.length))]; sell(S, t); if (build(S, p, k, t.x, t.y)) build(S, p, 0, t.x, t.y); return; }
    }
    if (open.length && (up < 18 || p.worth / up > (18 + (up - 18) * .8) * (N ? N.tall : 1))) { if (p.gold < 10) return; if (open.slice(0, 6).some(([x, y]) => !build(S, p, 0, x, y))) return; }
    if (N && N.h === 'late' && L < len(S) && p.gold < 60 + L * 45) return;
    let best = null, bv = 0;
    for (const t of S.towers) { if (t.o !== p.id) continue; const c = upCost(S, t); if (!c) continue; const d = typ(S, t).am ? sky(t) : 99, u = Math.max(seen(t), d <= 3 ? 9 : d <= 5 ? 5 : 0); if (!u && !typ(S, t).am || typ(S, t).pays) continue; const v = (.2 + u * .06) * fits(typ(S, t)) * (t.k ? 1.5 : 1) * (raid && typ(S, t).am ? 4 : 1) / Math.pow(c, N ? N.th : .6); if (v > bv) { bv = v; best = t; } }
    if (best) upgrade(S, p, best, pick(best));
  }

  function step(S, dt) {
    if (S.over) return; S.n++; S.t += dt;
    if (S.level < len(S)) {
      // Nothing left to fight: the next level comes in CLEAR seconds, and the seconds saved pay as if it had been called early. Nobody "rushed".
      if (S.level && S.next > CLEAR + 1 && !S.creeps.length && !S.queue.length) { const cut = Math.floor(S.next - CLEAR); S.next -= cut; S.cut = (S.cut || 0) + cut; for (const p of S.P) pay(S, p.id, Math.round(cut * hurry(S, S.level + 1))); }
      S.next -= dt; if (S.next <= 0) call(S);
    }
    if (S.queue.length) S.queue = S.queue.filter(q => q.t > S.t || (spawn(S, q), false));
    if (S.rush && !S.creeps.length && !S.queue.length) S.rush = 0;
    // A level is judged when its last creep is gone, not when the next one is called: held clean, or how many lives it cost.
    if (S.pend.length) S.pend = S.pend.filter(l => {
      if (S.queue.some(q => q.l === l) || S.creeps.some(c => c.l === l)) return true;
      const n = S.lost[l] ? S.lost[l].lives : 0; S.clean = n ? 0 : S.clean + 1;
      if (S.rules.push) S.push = Math.round(Math.max(0, Math.min(PUSH.max, S.push + (n ? -PUSH.down * n : PUSH.up))) * 100) / 100;
      fx(S, { f: 'held', x: EXIT[0], y: EXIT[1], lv: l, n, c: S.clean, p: S.push, l: 2.5, m: 2.5 }, 1); return false; });
    for (const p of S.P) for (let j = cutters(S, p.id); j--;) if (!trip(S, p.id, j)) { const n = BASE[p.base].load; p.wood += n; pay(S, p.id, n); fx(S, { f: 'wood', x: BASES[p.id][0] + 1, y: BASES[p.id][1], o: owner(S, p.id), g: n, l: 1.1, m: 1.1 }); }
    // A computer that stands in for a person on a map made for people earns more (house rule 'mate'): whatever came in since it was
    // last looked at is topped up. A computer builds far worse than a person, and with a person's income it left its own side all but empty.
    // An uneven computer (house rule 'odd') keeps more or less of what comes in, the same way.
    const aid = M.aid && S.rules.mate ? M.aid : 0;
    for (const p of S.P) if (p.ai) { const m = p.human ? 0 : aid || S.cast && S.cast[p.id] && S.cast[p.id].m !== 1 && S.cast[p.id].m; if (m) { if (p.gold > p.ai.g) p.gold += (p.gold - p.ai.g) * (m - 1); p.ai.g = p.gold; } p.ai.cd -= dt; if (p.ai.cd <= 0) { p.ai.cd = .8 + rnd(S) * .8; think(S, p); if (m) p.ai.g = p.gold; } }
    const byId = new Map(), born = []; let grave = 0; lead(S, dt); work(S, dt);
    for (const c of S.creeps) {
      const s = CREEPS[c.k]; byId.set(c.id, c); c.px = c.x; c.py = c.y;
      if (c.pt > 0) { c.pt -= dt; const d = c.po * dt * (c.sh > 0 ? 1 + (c.sa || .25) : 1); S.P[c.by].dealt += Math.min(d, Math.max(0, c.hp)); c.hp -= d; }
      c.sl -= dt; c.sh -= dt; c.fi -= dt;
      if (s.heal) { c.w += dt; if (c.w > 2) { c.w = 0; for (const q of S.creeps) if (q.hp > 0 && !(q.hw > S.t) && Math.hypot(q.x - c.x, q.y - c.y) < 2) { q.hw = S.t + 1.95; q.hp = Math.min(q.mx, q.hp + q.mx * .025); } fx(S, { f: 'heal', x: c.x, y: c.y, r: 2, l: .5, m: .5 }); } }
      if (s.boss && S.rules.trick && !c.part) {
        const T = trick(c.k); c.w += dt; if (T.roar && c.w > ROAR.every) { c.w = 0; let n = 0; for (const t of S.towers) if (Math.hypot(t.x - c.x, t.y - c.y) <= ROAR.r) { t.cd = Math.max(t.cd, 0) + ROAR.stun; t.zz = S.t + ROAR.stun; n++; } fx(S, { f: 'roar', x: c.x, y: c.y, r: ROAR.r, n, l: .8, m: .8 }, 1); }
        if (T.regen && c.hp > 0 && c.hp < c.mx && !(c.pt > 0)) c.hp = Math.min(c.mx, c.hp + c.mx * T.regen * dt); // the troll heals, unless it is poisoned
        if (T.calls && c.hp > 0 && (c.cl || 0) < T.calls && c.hp < c.mx * (1 - ((c.cl || 0) + 1) / (T.calls + 1))) { // the Winter King calls his guard at three quarters, half and a quarter of his health
          c.cl = (c.cl || 0) + 1; const g = levelInfo(S, len(S) - 2); for (let i = 0; i < 5; i++) born.push({ ...c, id: S.nid++, k: g.k, hp: g.hp * .45, mx: g.hp * .45, b: 0, part: 1, w: 0, cl: 0, ck: 0, ho: null, ho2: null, sl: 0, sf: 0, po: 0, pt: 0, sh: 0, fz: .3 + i * .22, fi: 0, lf: 1 }); fx(S, { f: 'guard', x: c.x, y: c.y, l: 1.2, m: 1.2 }, 1); }
      }
      if (c.fz > 0) { c.fz -= dt; continue; } if (c.hh === S.n) continue;
      let step = s.sp * (c.fast || 1) * (1 - (S.bo?.slow || 0)) * (c.sl > 0 && !s.free ? 1 - c.sf : 1) * (!s.air && ROCK[c.cy * W + c.cx] === 3 ? ICE : 1) * dt;
      if (s.air) { const lane = LANES[c.ln]; let to = lane[c.wp], dx = to[0] - c.x, dy = to[1] - c.y, l = Math.hypot(dx, dy); c.rem = l; for (let i = c.wp; i < lane.length - 1; i++) c.rem += Math.hypot(lane[i + 1][0] - lane[i][0], lane[i + 1][1] - lane[i][1]); if (l <= step + (c.wp < lane.length - 1 ? .35 : 0)) { if (c.wp === lane.length - 1) c.out = 1; else c.wp++; } else { c.x += dx / l * step; c.y += dy / l * step; } }
      else {
        while (step > 0) {
          const dx = c.nx - c.x, dy = c.ny - c.y, l = Math.hypot(dx, dy);
          if (l > step) { c.x += dx / l * step; c.y += dy / l * step; break; }
          c.x = c.cx = c.nx; c.y = c.cy = c.ny; step -= l;
          if (c.cx === EXIT[0] && c.cy === EXIT[1]) { c.out = 1; break; }
          const n = onward(S, c); c.nx = n[0]; c.ny = n[1]; if (c.wl) { bash(S, c, dt); break; }
        }
        c.rem = S.D[c.f][c.ny * W + c.nx] + Math.hypot(c.nx - c.x, c.ny - c.y);
      }
      const r = room(Math.round(c.x), Math.round(c.y)); if (r >= 0 && r !== c.at) { if (S.P[c.at] && !c.ug) { S.P[c.at].passed++; if (r < S.P.length && owner(S, r) !== owner(S, c.at)) c.lk = 1; } if (c.ug && r === M.shell) { c.ug = 0; fx(S, { f: 'shell', x: c.x, y: c.y, l: .8, m: .8 }); } c.at = r; c.hop = (c.hop || 0) + 1; } // lk: somebody else let it through
    }
    if (S.creeps.length) for (const t of S.towers) { t.cd -= dt; if (t.cd <= 0) { const T = typ(S, t); t.cd = fire(S, t, T) ? T.cd : .1 + (t.id % 5) * .01; } }
    S.shots = S.shots.filter(s => {
      const c = byId.get(s.to); if (c && c.hp > 0) { s.a = c.x; s.b = c.y; }
      const dx = s.a - s.x, dy = s.b - s.y, l = Math.hypot(dx, dy), F = S.P[s.o].fac, T0 = FACTIONS[F].towers[s.k], T = s.f != null && T0.fin ? final(T0, s.f) : T0, v = (T.fx === 'lob' ? 7 : 11) * dt; // what lands is what the tower had become when it fired
      if (l > v) { s.x += dx / l * v; s.y += dy / l * v; return true; }
      const t = S.towers.find(t => t.id === s.t) || { o: s.o, lv: 1, b: 0, dealt: 0 };
      if (T.splash) { area(S, s.a, s.b, T.splash, s.d, T, t); fx(S, { f: 'boom', F, k: s.k, x: s.a, y: s.b, r: T.splash, l: .3, m: .3 }); }
      else if (c && c.hp > 0) hurt(S, c, s.d, T, t);
      return false;
    });
    S.creeps = S.creeps.filter(c => {
      if (c.hp <= 0 && !again(S, c)) {
        if (CREEPS[c.k].boss && !c.part) {
          if (S.rules.grave && c.l < len(S)) { S.graves.push([Math.round(c.x), Math.round(c.y)]); grave = 1; fx(S, { f: 'grave', x: Math.round(c.x), y: Math.round(c.y), l: 3, m: 3 }, 1); }
          const n = S.rules.trick ? trick(c.k).parts || 0 : 0; // the colossus breaks into smaller, faster ones that walk on from where it fell
          for (let i = 0; i < n; i++) born.push({ ...c, id: S.nid++, hp: c.mx * .12, mx: c.mx * .12, b: 0, part: 1, sz: .62, fast: 1.2, lf: 1, w: 0, ck: 0, ho: null, ho2: null, sl: 0, sf: 0, po: 0, pt: 0, sh: 0, fz: .25 + i * .3, fi: 0 });
        }
        // Half the bounty goes to whoever landed the kill, half is split across the team.
        // Where the map says so (fade), a kill pays in full in the first area a creep walks into and less in each one after: letting it through costs gold.
        const k = purse(S, c.by), b = c.b * (1 + (S.bo?.pay || 0)) * (M.fade ? Math.max(.25, 1 - M.fade * (c.hop || 0)) : 1); k.kills++; if (c.lk) k.saves++; const here = M.shared && ROOMS[room(Math.round(c.x), Math.round(c.y))] === M.shared, twice = here && M.shared.twice ? b : 0, team = here && M.shared.split ? S.P.filter(p => p.human && owner(S, p.id) === p.id) : [];
        if (team.length > 1) for (const p of team) p.gold += b / 2 / team.length; else k.gold += b / 2 + twice; // the killer's half. In a shared room it is split between the players, or doubled, as the map says
        for (const p of S.P) pay(S, p.id, b / 2 / S.P.length);
        fx(S, { f: 'die', x: c.x, y: c.y, o: k.id, g: Math.max(1, Math.round(b / 2 / Math.max(1, team.length) + b / 2 / S.P.length + twice)), l: .7, m: .7, air: CREEPS[c.k].air ? 1 : 0, k: c.k, vx: c.x - c.px, vy: c.y - c.py }); downed(S, c); return false;
      }
      if (c.out) { if (warded(S, c)) return true; if (!c.gh && !c.part) S.got[c.k] = (S.got[c.k] || 0) + 1; const n = c.lf || CREEPS[c.k].life || 1; S.lives = Math.max(0, S.lives - n); S.leaks++; const r = S.lost[c.l] ||= { k: c.k, n: 0, lives: 0 }; r.n++; r.lives += n; S.last = c.k; if (S.P[c.at]) S.P[c.at].passed++; fx(S, { f: 'leak', x: EXIT[0], y: EXIT[1], g: n, l: 1, m: 1 }); downed(S, c); return false; }
      return true;
    });
    if (born.length) S.creeps.push(...born); if (grave) refresh(S);
    S.fx = S.fx.filter(f => (f.l -= dt) > 0);
    if (S.lives <= 0) S.over = { win: false };
    else if (S.level >= len(S) && !S.creeps.length && !S.queue.length) S.over = { win: true };
  }
  // Every player order goes through here, so a match can be replayed identically on a friend's machine.
  // Orders may come from the network: nothing in them is trusted. Returns '' or the reason for a refusal.
  // Everything built in these areas before tower number upto turns back into all the gold it cost.
  const OFFER = 60; function clear(S, p, mine, upto, f) { for (const t of S.towers.filter(t => mine.includes(t.o) && t.id < upto)) { p.gold += t.spent; S.P[t.o].worth -= t.spent; S.towers.splice(S.towers.indexOf(t), 1); S.grid[t.y * W + t.x] = 0; } if (Number.isInteger(f) && f >= 0 && f < FACTIONS.length && !S.towers.some(t => t.o === p.id)) p.fac = f; refresh(S); }
  function exec(S, i, c) { const n = S.n, e = order(S, i, c); if (!e) S.rec.push([n, i, c]); return e; }
  function order(S, i, c) {
    const p = S.P[i], int = (v, n) => Number.isInteger(v) && v >= 0 && v < n; if (!p || S.over) return 'The game is over';
    if (c.a === 'take') {
      // Joining early means starting clean: what the computer built so far in these areas turns back into gold, and the builder is the player's own.
      const mine = (M.group && M.group.find(g => g.includes(i)) || [i]).filter(j => S.P[j].ai), fresh = mine.every(j => !S.P[j].was), clean = S.level <= FRESH && fresh; p.human = true; p.ai = null; held(p); p.left = 0;
      if (clean) clear(S, p, mine, S.nid, c.f); p.may = fresh && !clean ? [S.nid, S.t + OFFER] : null; // later on, the player may still swap it all for gold
      rule(S, i); for (const j of mine) S.P[j].left = 0; share(S); return ''; }
    if (c.a === 'leave') { p.human = false; p.ai = { cd: GRACE }; p.left = i + 1; // the computer waits a while before it builds, in case the player comes straight back
      if (!p.human) for (const q of S.P) if (q.lord === i) { q.lord = null; q.ai = { cd: GRACE }; q.left = i + 1; } // what a leaving player bought goes back to the computers
      share(S);      return ''; }
    if (c.a === 'clean') { if (!p.may || S.t > p.may[1]) return 'Too late for that'; clear(S, p, S.P.map(q => q.id).filter(j => owner(S, j) === i), p.may[0], c.f); p.may = null; return ''; }
    if (c.a === 'buy') return int(c.to, S.P.length) ? buy(S, p, c.to) : 'No such area';
    if (c.a === 'build') return int(c.k, 5) && int(c.x, W) && int(c.y, H) ? build(S, p, c.k, c.x, c.y) : 'Not a tile';
    if (c.a === 'hero') { const h = S.hero; if (!h) return 'Nobody to send'; if (!int(c.x, W) || !int(c.y, H)) return 'Not a tile'; if (h.dn) return 'Still getting up'; [h.tx, h.ty] = stand(S, c.x, c.y); h.sp = (S.spots || []).findIndex(s => { const [x, y] = nearest(s); return x === c.x && y === c.y; }); return ''; }
    if (c.a === 'gift') return gift(S);
    if (c.a === 'town') return c.to === p.base ? improve(S, p) : 'Already upgraded'; // names the level it upgrades from, so a double click buys one
    if (c.a === 'call') { if (S.level >= len(S)) return 'That was the last level'; const live = S.creeps.length || S.queue.length, n = locked(S); if (live && n) return `Beat level ${n} first: one early call at a time`; if (S.level) S.early.push([S.level + 1, i, Math.ceil(Math.max(0, S.next))]); call(S); if (live) S.hot = S.level; return ''; } // who called what early, and the seconds skipped
    if (c.a === 'give') { const q = int(c.to, S.P.length) && !common(S, c.to) && owner(S, c.to) !== i && purse(S, c.to); return q && give(S, p, q, 50) ? '' : 'No gold to give'; }
    const t = S.towers.find(t => t.id === c.id); if (!t) return 'That tower is gone'; if (!runs(S, t.o, i)) return 'That tower belongs to ' + SLOTS[t.o].n;
    if (c.a === 'up') return upgrade(S, p, t, c.f); if (c.a === 'sell') { sell(S, t); return ''; } if (c.a === 'aim') { t.md = (t.md + 1) % 3; return ''; }
    return 'Unknown order';
  }
  const save = S => JSON.stringify(S, (k, v) => k === 'D' || k === 'fx' ? undefined : v);
  function load(txt) { const S = JSON.parse(txt); if (S.v !== V) return null; if (faced) { faced = false; M = null; } use(S.map); S.fx = []; if (S.turned) face(); refresh(S); return S; }
  use('trio');
  return { GIFT, PYRE, get LAY() { return LAY; }, get TOWN() { return TOWN; }, get hearth() { return !!M.hearth; }, get cap() { return M.cap || 0; }, stones, nearest, open: allow, priceAt, V, RULES, GRAVE, GRAVE_R, trick, len, SEQ, stipend, hurry, gap, power, FRESH, GRACE, RUSH, REACH, WEAK, RESIST, EL, versus, MAXLV, LEVELS, LV, FACTIONS, CREEPS, MAPS, DIFF, use, create, step, exec, build, why, sell, refund, upgrade, upCost, give, owner, runs, common, price, buyable, room, routes, levelInfo, locked, extra, BASE, trip, cutters, wood, baseCost, boost, call, typ, save, load,
    get map() { return mapId; }, get W() { return W; }, get H() { return H; }, get SLOTS() { return SLOTS; }, get ROOMS() { return ROOMS; }, get SPAWNS() { return SPAWNS; }, get DOORS() { return DOORS; }, get ROCK() { return ROCK; }, get BASES() { return BASES; }, get EXIT() { return EXIT; }, get PLANS() { return PLANS; }, get LANES() { return LANES; }, get PATHS() { return M.paths; }, get gray() { return M.gated === null; }, layoutFor, natures, ALT, found, get group() { return M.group; }, get prefer() { return M.prefer; } };
})();
if (typeof module !== 'undefined') module.exports = Sim;
