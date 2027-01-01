// Rimewall rules engine: one team, fifty levels, a choice of maps. No drawing or page code in here, so it also runs in Node.
const Sim = (() => {
  const V = 51, MAXLV = 6, LEVELS = 40, GAP = 34, CLEAR = 10, FIRST = 45, HEAD = 20, RUSH = .12, REACH = .15, WEAK = 1.5, RESIST = .5, HEALS = .5, MEND = .4; // MEND: the same for the Rime troll's own healing.  HEALS: the share of its health a creep can get back from shamans in its whole life
  const LV = [0, 1, 2.1, 4.4, 9.3, 19.5, 41];          // damage by tower level
  const WALL = [0, 1, 2, 3.8, 7.2, 13.5, 25];           // the same for each builder's cheap first tower, so that it stays a wall
  const power = (T, l) => T.dmg * (T.fly || T.wall ? WALL : LV)[l]; // damage of tower type T at level l, before any boost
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
      { n: 'Hornet hive', role: 'Kills fliers', el: 'poison', cost: 50, dmg: 7, gang: 1, cd: 1, r: 3.8, fx: 'bolt', air: 1, am: 2.5, multi: 3, d: 'Three hornets at once. With fewer targets they gang up on one. Deadly to fliers.', fin: [{ n: 'Swarm', d: 'Five hornets in place of three.', multi: 5 }, { n: 'Numbing sting', d: 'Stings hurt 20% more and slow by 35%.', slow: .35, st: 1.5, m: 1.2 }] },
      { n: 'Elder oak', role: 'Big hits, boosts neighbors', el: 'sharp', cost: 200, dmg: 190, cd: 1.5, r: 3, fx: 'lob', air: 0, splash: .9, buff: .2, d: 'Lobs boulders at ground creeps, and towers within 2 tiles deal 20% more. Up to three oaks add up.', fin: [{ n: 'Mother oak', d: 'Neighbors deal 50% more in place of 20%.', buff: .5 }, { n: 'Ironwood', d: 'Its own boulders hit 20% harder.', m: 1.2 }] }] },
    // pays: gold a level, by tower level. most: how many one player may own. ramp: share added per hit on the same creep, up to rampMax.
    { id: 'brass', name: 'Brassworks', blurb: 'Machines and money. Presses that mint gold, and an arc that burns hotter the longer it holds.', towers: [
      { n: 'Nail gun', role: 'Cheap wall', el: 'sharp', cost: 10, fly: .5, dmg: 8, cd: 1, r: 2.6, fx: 'bolt', air: 1, d: 'Cheap and steady. Good maze filler. Half damage to fliers.', fin: [{ n: 'Twin shot', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Long reach', d: 'Reaches more than half as far again.', r: 4.3 }] },
      { n: 'Coin press', role: 'Makes gold', el: 'sharp', cost: 35, dmg: 0, cd: 1, r: 1, fx: 'none', air: 0, pays: [0, 7, 13, 23, 41, 72, 110], most: 8, d: 'Does not shoot. Pays you gold every time a level starts. You can own eight.', fin: [{ n: 'Mint', d: 'Pays 162 gold a level in place of 110.', pays: [0, 7, 13, 23, 41, 72, 162] }, { n: 'Paymaster', d: 'Towers within 2 tiles deal 15% more.', buff: .15 }] },
      { n: 'Arc welder', role: 'Melts one', el: 'storm', cost: 60, dmg: 18, cd: .4, r: 2.6, fx: 'beam', air: 1, ramp: .12, rampMax: 2, d: 'Holds its arc on one creep. Every hit is stronger than the last, up to three times the damage. Made for bosses.', fin: [{ n: 'Overcharge', d: 'Heats up three times as fast, up to six times the damage.', ramp: .35, rampMax: 5 }, { n: 'Long arc', d: 'Reaches a third further.', r: 3.5 }] },
      { n: 'Harpoon gun', role: 'Kills fliers', el: 'sharp', cost: 50, dmg: 12, cd: 1, r: 4, fx: 'bolt', air: 1, am: 3, slow: .3, st: 1.5, d: 'Triple damage to fliers, and its rope slows what it hits by 30%.', fin: [{ n: 'Twin harpoons', d: 'Shoots two creeps at once.', multi: 2 }, { n: 'Anchor', d: 'Hits 20% harder and slows by 55% in place of 30%.', slow: .55, m: 1.2 }] },
      { n: 'Thunder engine', role: 'Zaps six', el: 'storm', cost: 200, dmg: 155, cd: 1.6, r: 3.3, fx: 'chain', air: 1, multi: 6, d: 'A great bolt that jumps through six creeps.', fin: [{ n: 'Tempest', d: 'Jumps through twelve creeps and loses no strength on the way.', multi: 12, keep: 1 }, { n: 'Overload', d: 'Six jumps, 50% more damage.', m: 1.5 }] }] },
    // The maze is the weapon. fx grind: no shots, hurts every ground creep within r (reach never grows). fast: times the damage to creeps of 1.8 tiles a second and up.
    // key: walls next to it grind this much harder. fx roll: a stone rolls down the longest straight lane beside the tower, back: and returns.
    // echo: share added for every further time the lane comes past, turns: and for every corner. net: seconds a flier is held on the ground.
    // fx gate: shuts for shut seconds; creeps that reach it are hit and walk back the way they came, each creep once per bridge.
    { id: 'stone', name: 'Stonewrights', blurb: 'The maze is the weapon. Walls that grind, stones that roll down your lanes, and a bridge that sends creeps back.', towers: [
      { n: 'Rubble wall', role: 'Cheap wall', el: 'sharp', cost: 10, wall: 1, pierce: 1, dmg: 5.5, cd: .5, r: 1.6, fx: 'grind', air: 0, d: 'Does not shoot. Grinds every ground creep that walks right past it, and no armor helps. Away from the lane it does nothing.', fin: [{ n: 'Spikes', d: 'Twice the damage to fast creeps: rats, wolves and shades.', fast: 2 }, { n: 'Keystone', d: 'Rubble walls that touch it grind 30% harder. Up to two keystones add up.', key: .3 }] },
      { n: 'Millstone', role: 'Crushes a lane', el: 'sharp', cost: 60, pierce: 1, dmg: 75, cd: 2.2, r: 1.5, fx: 'roll', air: 0, d: 'Rolls a stone down a straight lane beside it, until it hits a wall. Starts with the longest lane, and you can turn it. Crushes every ground creep on the way, and no armor helps.', fin: [{ n: 'Bounce', d: 'The stone rolls back and crushes everything a second time.', back: 1 }, { n: 'Boulder', d: 'Twice the damage, but a third slower.', m: 2, cd: 3 }] },
      { n: 'Echo stone', role: 'Tight lanes', el: 'storm', cost: 60, dmg: 29, cd: 1.3, r: 2.6, fx: 'beam', air: 1, echo: .5, d: 'Hits one creep, half as hard again for every further time the lane comes past it.', fin: [{ n: 'Chorus', d: 'Hits as many creeps at once as the lane comes past.', chorus: 1, m: .75 }, { n: 'Deep echo', d: 'Every corner in reach counts too.', turns: 1 }] },
      { n: 'Net tower', role: 'Grounds fliers', el: 'sharp', cost: 50, dmg: 17, cd: 1, r: 4.2, fx: 'bolt', air: 1, am: 3, net: 2, d: 'Triple damage to fliers, and its net pulls them to the ground for 2 seconds, where walls and millstones reach them.', fin: [{ n: 'Wide net', d: 'Nets three creeps at once, each at 70%.', multi: 3, m: .7 }, { n: 'Weighted net', d: 'Holds fliers down for 4 seconds.', net: 4, m: 1.2 }] },
      { n: 'Drawbridge', role: 'Turns them back', el: 'sharp', cost: 200, pierce: 1, dmg: 460, cd: 12, r: 1.5, fx: 'gate', air: 0, shut: 4, d: 'Shuts for 4 seconds in every 12. Ground creeps that reach it are hit hard and walk back the way they came. Each creep turns only once here, bosses for half as long.', fin: [{ n: 'Portcullis', d: 'Hits twice as hard.', m: 2 }, { n: 'Long bridge', d: 'Shuts for 6 seconds in place of 4.', shut: 6, m: 1.3 }] }] }];

  const CREEPS = [
    { n: 'Frost rats', sp: 1.9, c: 9, hp: .8, weak: ['fire', 'poison'], res: [], d: 'A big, weak swarm' },
    { n: 'Snow wolves', sp: 2.7, c: 6, hp: .75, weak: ['storm', 'fire'], res: ['frost'], d: 'Very fast' },
    { n: 'Raiders', sp: 1.6, c: 6, hp: 1, weak: ['poison', 'frost'], res: [], d: 'Sturdy' },
    { n: 'Ice bats', sp: 1.8, c: 6, hp: .42, air: 1, weak: ['storm', 'fire'], res: ['frost'], d: 'Fly over everything, from opening to opening' },
    { n: 'Brutes', sp: 1.35, c: 4, hp: .85, weak: ['storm', 'shadow'], res: ['sharp'], d: 'Plated in iron' },
    { n: 'Shades', sp: 2, c: 5, hp: .85, free: 1, weak: ['fire', 'storm'], res: ['shadow'], d: 'Cannot be slowed or frozen for long' },
    { n: 'Bone shamans', sp: 1.5, c: 5, hp: .9, heal: 1, weak: ['shadow', 'fire'], res: ['poison'], d: 'Heal each other. More of them do not heal faster, and a creep can be healed for half its health in all, no more' },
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
  const len = S => S.L || 40, pace = S => 40 / len(S); // pace: how many levels of the long match one level stands for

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
      long: {n: [8, 7, 8, 0, 12, 12, 10, 0, 10, 0, 12, 10, 10, 0, 10, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.75, 0.85, 0.9, 1, 1, 1, 1, 1, 1], gap: 0.3},
      name: 'Three rows', d: 'A small map of three wide rows, one below the other. Creeps come in at the top and walk down through all three. You and a friend take the top and the bottom row, and a computer holds the middle.',
      W: 39, H: 37, exit: [19, 36],
      // On 30 levels: bigger early waves, and with the house rule 'gate' stronger side gates (pack), two small gates in Gray and a little more health in all.
      mob: { n: [14, 10, 9, 0, 12, 12, 10, 0, 14, 0, 0, 10, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [.75, .85, .9, 1, 1, 1, 1, 1, 1], gap: .3 }, gray: {s: 2, at: [[0, 26], [38, 26]], grow: [4, 0.45, 0.9], crowd: 1, pack: 0.8, hp: 800, long: {grow: [7, 0.1, 0.2], pack: 0.5, hp: 720, crowd: 0}}, camp: { 0: [3], 1: [10.4, 1] }, // Yellow's base stands above its side gate, clear of Gray's
      hp: 780, soft: .05, late: .5, packs: 1, start: 320, pay: { 1: .7, 2: 1 }, prefer: [0, 2, 1],
      slots: [
        { n: 'Red', col: '#e0342f', d: 'Front line. Two gates and first contact. What you miss lands on Yellow.', x: 1, y: 1, w: 37, h: 11 },
        { n: 'Yellow', col: '#e8c21c', d: 'The middle. Catches what Red misses, and holds two side gates of its own from level 5.', x: 1, y: 13, w: 37, h: 11 },
        { n: 'Gray', col: '#8b9499', d: 'Last line of defense. Every leak from above arrives here in two streams, and it is paid a bonus every level. On 30 levels two small gates open here at level 6.', x: 1, y: 25, w: 37, h: 11 }],
      // Creeps from a side gate take turns between the two doors, so half cross all of Yellow and half reach Gray sooner.
      spawns: [{ s: 0, x: 10, y: 0 }, { s: 0, x: 28, y: 0 }, { s: 1, x: 0, y: 18, from: 5, pack: .5 }, { s: 1, x: 38, y: 18, from: 5, pack: .5 }],
      doors: [...span(12, 18, 20), ...span(24, 8, 10), ...span(24, 28, 30)],
      shut: [span(24, 28, 30), span(24, 8, 10)], paths: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1]]
    },
    tri: {
      // One area each at the corners of a triangle, and one big room in the middle that all three streams run into. For two or three people.
      name: 'Crossroads', d: 'For three. Creeps come from three sides: the top, the left and the right. Each of you holds one side, and all three ways run into one big room in the middle where everybody builds. With fewer people, computers hold the other roads.',
      mob: { n: [40, 24, 20, 0, 18, 23, 18, 0, 45, 0, 25, 23, 14, 0, 0, 16, 12, 0, 18, 10, 14, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [1, 1, 1, 1, 1, 1, 1, 1, 1], gap: .25 },
      hp40: 490, late40: .1, W: 59, H: 27, exit: [29, 26], levels: 30, hp: 550, soft: .5, late: .2, packs: 1, start: 300, fade: .35, /* one area each means one level pay each: softer than Three of us */ aid: 1.3, home: 24, prefer: [1, 0, 2], group: [[0], [1], [2]],
      notes: ['The left side, with a gate of its own. The middle is for everybody.', 'The top, with a gate of its own. The middle is for everybody.', 'The right side, with a gate of its own. The middle is for everybody.'],
      slots: [
        { n: 'Red', col: '#e0342f', d: 'The left side, with a big gate.', x: 1, y: 11, w: 15, h: 15 }, { n: 'Blue', col: '#2f62d9', d: 'The top, with a big gate.', x: 17, y: 1, w: 25, h: 9 }, { n: 'Teal', col: '#1fb5a3', d: 'The right side, with a big gate.', x: 43, y: 11, w: 15, h: 15 }],
      shared: { n: 'The middle', col: '#8b9499', split: true, x: 17, y: 11, w: 25, h: 15 }, halves: Array.from({ length: 3 }, () => ({ x: 17, y: 11, w: 25, h: 15 })),
      spawns: [{ s: 0, x: 0, y: 23 }, { s: 1, x: 38, y: 0 }, { s: 2, x: 58, y: 23 }],
      doors: [...span(10, 18, 20), [16, 12], [16, 13], [16, 14], [42, 12], [42, 13], [42, 14]], shut: [[], []], paths: [[0, 0], [1, 0], [2, 0]]
    },
    three: {
      // Made for exactly three people. Each holds a front with a gate of its own, and the second area under a neighbor: what you let
      // through is that neighbor's work. All three streams meet in one last room where everybody builds.
      name: 'Three of us', d: 'Made for three, with no computers when three play. Each of you holds a front area with its own big gate, and the second area behind a neighbor: under Red builds Blue, under Blue builds Teal, under Teal builds Red. All three ways meet in Gray at the bottom, where all of you build. Kills pay the most at the front. Fliers and bosses only come from the top.',
      mob: { n: [40, 24, 20, 0, 18, 23, 18, 0, 45, 0, 25, 23, 14, 0, 0, 16, 12, 0, 18, 10, 14, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [1, 1, 1, 1, 1, 1, 1, 1, 1], gap: .25 },
      long: { n: [40, 24, 20, 0, 18, 45, 23, 0, 18, 0, 45, 25, 23, 0, 14, 35, 16, 0, 12, 0, 20, 18, 14, 0, 10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [1, 1, 1, 1, 1, 1, 1, 1, 1], gap: .25 }, hp40: 620, late40: .1, // 40 levels were tougher than 30 here and had no crowds
      W: 59, H: 29, exit: [29, 28], levels: 30, hp: 700, soft: .5, late: .2, packs: 1, start: 150, fade: .35, aid: 1.3, home: 24, prefer: [0, 1, 2], group: [[0, 5], [1, 3], [2, 4]],
      notes: ['The left front, and the second area under Teal on the right. Gray is for all three of you.', 'The middle front, and the second area under Red on the left. Gray is for all three of you.', 'The right front, and the second area under Blue in the middle. Gray is for all three of you.'],
      slots: [
        { n: 'Red', col: '#e0342f', d: 'Left front, with a big gate. Blue stands behind you.', x: 1, y: 1, w: 17, h: 11 }, { n: 'Blue', col: '#2f62d9', d: 'Middle front, with a big gate. Teal stands behind you.', x: 21, y: 1, w: 17, h: 11 }, { n: 'Teal', col: '#1fb5a3', d: 'Right front, with a big gate. Red stands behind you.', x: 41, y: 1, w: 17, h: 11 },
        { n: 'Blue back', col: '#2f62d9', d: 'Under Red. Catches what Red lets through, and a small side gate opens here at level 4.', x: 1, y: 13, w: 17, h: 11 }, { n: 'Teal back', col: '#1fb5a3', d: 'Under Blue. Catches what Blue lets through, and a small side gate opens here at level 4.', x: 21, y: 13, w: 17, h: 11 }, { n: 'Red back', col: '#e0342f', d: 'Under Teal. Catches what Teal lets through, and a small side gate opens here at level 4.', x: 41, y: 13, w: 17, h: 11 }],
      shared: { n: 'Gray', col: '#8b9499', split: true, x: 12, y: 25, w: 35, h: 3 /* low on purpose: with a taller room it paid to leave every other area empty */ }, halves: Array.from({ length: 6 }, () => ({ x: 12, y: 25, w: 35, h: 3 })),
      spawns: [{ s: 0, x: 9, y: 0 }, { s: 1, x: 29, y: 0 }, { s: 2, x: 49, y: 0 }, { s: 3, x: 0, y: 18, from: 4, pack: .8, ground: 1 }, { s: 4, x: 20, y: 18, from: 4, pack: .8, ground: 1 }, { s: 5, x: 58, y: 18, from: 4, pack: .8, ground: 1 }],
      doors: [...span(12, 2, 4), ...span(12, 22, 24), ...span(12, 54, 56), ...span(24, 14, 16), ...span(24, 34, 36), ...span(24, 42, 44)], shut: [[], []], paths: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]
    },
    duo: {
      mob: {n: [16, 10, 8, 0, 8, 10, 8, 0, 20, 0, 11, 10, 6, 0, 0, 7, 6, 0, 8, 6, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.9, 0.9, 0.9, 1, 1.05, 1.05, 1.02, 1, 1.01], gap: 0.25}, long: {n: [16, 10, 8, 0, 8, 20, 10, 0, 8, 0, 20, 11, 10, 0, 6, 16, 7, 0, 6, 0, 13, 8, 6, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.9, 0.9, 0.9, 1, 1.05, 1.02, 1.05, 1, 1.02, 1, 1.01], gap: 0.25}, gray: {crowd: 1, s: 2, at: [[0, 18, 2, 0], [44, 18, 3, 0]], grow: [4, 0.15, 0.35], long: {grow: [5, 0.1, 0.2]}},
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
      mob: {n: [20, 12, 10, 0, 10, 13, 10, 0, 25, 0, 14, 13, 8, 0, 0, 9, 7, 0, 10, 6, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.9, 0.9, 0.9, 1, 1.05, 1.05, 1.02, 1, 1.01], gap: 0.25}, long: {n: [20, 12, 10, 0, 10, 25, 13, 0, 10, 0, 25, 14, 13, 0, 8, 20, 9, 0, 7, 0, 17, 10, 8, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.9, 0.9, 0.9, 1, 1.05, 1.02, 1.05, 1, 1.02, 1, 1.01], gap: 0.25},
      of: 'duo', /* listed under Last Stand in the setup: Marty calls them one map in two layouts */ name: 'Neighbors', d: 'For two, with no computers. Smaller and quicker than Last Stand. Your lanes lie right next to each other, so you see each other’s maze. Both meet in the Crossing at the bottom, where you both build.',
      W: 33, H: 31, exit: [16, 30], camp: [[15], [15]], /* the bases stand beside the backs, out of the way of the side gates */ hp: 600, hp40: 540, late40: .2, soft: .2, late: .4, packs: 1, start: 160, fade: .35, /* issue 46: both fronts stayed empty and the backs did 86% of the damage, so a kill pays in full only in the front */ prefer: [0, 1], group: [[0, 2], [1, 3]], notes: ['The left lane, two areas deep. The Crossing is for both of you. A kill pays in full in the first area a creep walks into, 65% in the second and 30% in the third.', 'The right lane, two areas deep. The Crossing is for both of you. A kill pays in full in the first area a creep walks into, 65% in the second and 30% in the third.'],
      slots: [
        { n: 'Red', col: '#e0342f', d: 'Left lane, front. A side gate opens here at level 6.', x: 1, y: 1, w: 15, h: 11 }, { n: 'Blue', col: '#2f62d9', d: 'Right lane, front. A side gate opens here at level 6.', x: 17, y: 1, w: 15, h: 11 },
        { n: 'Red back', col: '#e0342f', d: 'Left lane, back.', x: 1, y: 13, w: 15, h: 9 }, { n: 'Blue back', col: '#2f62d9', d: 'Right lane, back.', x: 17, y: 13, w: 15, h: 9 }],
      shared: { n: 'the Crossing', col: '#8b9499', x: 1, y: 23, w: 31, h: 7 }, halves: [{ x: 1, y: 23, w: 15, h: 7 }, { x: 17, y: 23, w: 15, h: 7 }],
      spawns: [{ s: 0, x: 8, y: 0 }, { s: 1, x: 24, y: 0 }, { s: 0, x: 0, y: 9, from: 6, pack: .5 }, { s: 1, x: 32, y: 9, from: 6, pack: .5 }] /* the side gates stood in the backs until rules 48: a tower there met both streams, so nobody built in front (issue 46, research) */,
      doors: [...span(12, 11, 13), ...span(12, 19, 21), ...span(22, 2, 4), ...span(22, 28, 30)], shut: [[], []], paths: [[0, 0], [1, 0], [2, 0], [3, 0]]
    },
    nine: {
      name: 'Nine players', d: 'The classic. Nine areas, three gates at the top, three rows deep, and Gray as the last line. You hold one area, and computers hold every area nobody picks.',
      W: 63, H: 37, exit: [31, 36], levels: 30, climb: [7.5, 29.4, 32], shell: 7, hp: 1000, soft: .7, late: .15, packs: 1, start: 100, pay: { 7: 1 }, prefer: [1, 0, 2, 4, 3, 5, 7, 6, 8],
      // House rule 'gate': two small gates in Gray's side walls, [x, y], open from level grow[0] and send a share of a top gate's ground creeps
      // that rises from grow[1] to grow[2] by level 30. House rule 'odd': the computers differ, all but the one in area keep.
      // Swarms: how many ordinary creeps each gate at the top sends by level (0: as always), how much tougher the level is in all, and the seconds between two of them.
      mob: {"n":[100,60,50,0,36,45,36,0,90,0,50,45,28,0,0,32,24,0,36,20,28,0,0,0,0,0,0,0,0,0],"h":[4.4,1.6,1.4,1,1.2,1.2,1.1,1,1.05],"gap":0.2},
      long: {n: [25, 15, 13, 0, 13, 31, 16, 0, 13, 0, 31, 18, 16, 0, 10, 25, 11, 0, 8, 0, 21, 13, 10, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [1, 1, 1, 1, 1.05, 1.02, 1.05, 1, 1.02, 1, 1.01], gap: 0.25}, gray: { s: 7, at: [[22, 26], [40, 26]], grow: [4, .1, .35], long: {grow: [5, 0.1, 0.2]}, crowd: 1, /* in a mob round their share is a share of the mob */ yellow: { s: 4, at: [[22, 14], [40, 14]], side: [1, 0], grow: [4, .12, .2], camp: [19.4, 1] } }, odd: { keep: 7 },
      // Yellow's base stands at its upper corner with a small yard (the 1), and Blue's a little higher, so that Yellow's woodcutters keep clear of Gray's small gate
      // further down and of the passage to Purple. camp: area, then [row, small yard].
      camp: { 1: [3], 4: [12, 1] },
      mid: 1.2, // fliers stop over the middle of every area on their way, a fifth to a third further than before, and have this much more health for it
      // On 30 levels the plain creeps and fliers of levels tail[0] to tail[1] are tougher, by tail[2] rising to tail[3]: a good top row held them without a scratch.
      tail: { normal: [23, 29, 1.1, 1.2] },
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
  MAPS.nine = nine; MAPS.thirds = { ...nine, mob: {n: [20, 12, 10, 0, 10, 13, 10, 0, 25, 0, 14, 13, 8, 0, 0, 9, 7, 0, 10, 6, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.9, 0.9, 0.9, 1, 1.05, 1.05, 1.02, 1, 1.01], gap: 0.25}, long: {n: [20, 12, 10, 0, 10, 25, 13, 0, 10, 0, 25, 14, 13, 0, 8, 20, 9, 0, 7, 0, 17, 10, 8, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.9, 0.9, 0.9, 1, 1.05, 1.02, 1.05, 1, 1.02, 1, 1.01], gap: 0.25}, aid: 1.5, aidTo: [0, 1, 2, 3, 4, 5], levels: 40, climb: null, shell: null, gray: /* small gates in the side walls and the inner walls: [x, y, area, door side] */ {s: 7, at: [[0, 18, 3, 0], [62, 18, 5, 1], [0, 30, 6, 0], [62, 30, 8, 1], [22, 14, 4, 1], [40, 14, 4, 0], [22, 26, 7, 0], [40, 26, 7, 0]], grow: [3, 0.25, 0.38], long: {grow: [4, 0.15, 0.12]}}, odd: null, tail: null, plan: 'nine', name: 'Three zones each', d: 'The classic map with three areas for each player. You hold a whole column, from its gate at the top down to the bottom. A computer holds any column nobody picks.', prefer: [0, 2, 1], notes: ['Three zones on the left, Red to Green.', 'Three zones in the middle, Blue to Gray, with Gray’s bonus.', 'Three zones on the right, Teal to Pink.'], group: [[0, 3, 6], [1, 4, 7], [2, 5, 8]] };
  // The same, shared out in rows. The bottom one sees the fewest creeps, so it is paid more.
  MAPS.rows = { ...MAPS.thirds, mob: {n: [20, 12, 10, 0, 10, 13, 10, 0, 25, 0, 14, 13, 8, 0, 0, 9, 7, 0, 10, 6, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.9, 0.9, 0.9, 1, 1.04, 1.04, 1.02, 1, 1.01], gap: 0.25}, long: {n: [10, 6, 6, 0, 6, 15, 8, 0, 6, 0, 15, 8, 8, 0, 6, 12, 6, 0, 6, 0, 10, 6, 6, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], h: [0.9, 0.9, 0.9, 1, 1.02, 1.01, 1.02, 1, 1.01, 1, 1], gap: 0.25}, gray: {s: 7, at: [[0, 30, 6, 0], [62, 30, 8, 1], [22, 26, 7, 0], [40, 26, 7, 0]], grow: [4, 0.15, 0.3], long: {grow: [6, 0.05, 0.05], hp: 920}}, aid: null, aidTo: null, of: 'thirds', name: 'Three zones each, in rows', d: 'The classic map with three areas for each player. You hold a whole row, from side to side. Creeps reach the top row first and the bottom row last. A computer holds any row nobody picks.', prefer: [0, 6, 3], pay: { 6: .5, 7: 1.2, 8: .5 }, notes: ['The top row: Red, Blue and Teal. Every gate up there is yours.', 'The middle row: Purple, Yellow and Orange, with the side gates.', 'The bottom row: Green, Gray and Pink. The last line, with Gray’s bonus.'], group: [[0, 1, 2], [3, 4, 5], [6, 7, 8]] };
  MAPS.duo = duo; MAPS.side = side; const { trio } = MAPS; delete MAPS.trio; MAPS.trio = trio; { const { three } = MAPS; delete MAPS.three; MAPS.three = three; const { tri } = MAPS; delete MAPS.tri; MAPS.tri = tri; } // menu order
  // The same maps with more gates: plus adds one in the side of Purple and of Orange, plus2 also a small one in Green and in Pink.
  for (const id of ['nine', 'thirds', 'rows']) {
    const m = MAPS[id], side = [{ s: 3, x: 0, y: 18, from: 5, pack: .7 }, { s: 5, x: 62, y: 18, from: 5, pack: .7 }], own = id === 'rows', low = [6, 8].map(s => ({ s, x: s === 6 ? 0 : 62, y: 30, from: own ? 2 : 7, pack: own ? .7 : .4 })); // in rows one player holds the bottom, so its gates are bigger and open early
    m.plus = id + 'Plus'; m.plus2 = id + 'All'; MAPS[m.plus] = { ...m, ...(id === 'nine' ? { long: null } : own ? { mob: null, long: null } : {}) /* mobs only on the two that matches with friends use: thirdsPlus and rowsAll */, gray: null, odd: null, base: id, hp: Math.round(m.hp * 1.3), spawns: [...m.spawns, ...side], paths: [...m.paths, [3, 0], [4, 1]] };
    MAPS[m.plus2] = { ...m, ...(id === 'nine' ? { long: null } : own ? {} : { mob: null, long: null }), gray: null, odd: null, ...(own ? { pay: { 0: .3, 1: .3, 2: .3, 7: .6 } } : {}), base: id, hp: Math.round(m.hp * 1.45), spawns: [...m.spawns, ...side, ...low], paths: [...m.paths, [3, 0], [4, 1], [5, 0], [6, 1]] };
  }
  // the versions friends get by themselves: two big gates more in columns, four more in rows
  // (mob rounds for these two wait for numbers that an opening with towers in one area only can survive)
  let M, W, H, EXIT, SLOTS, ROOMS, SPAWNS, DOORS, ROCK, BASES, PLANS, LANES, mapId;
  const room = (x, y) => ROOMS.findIndex(s => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h);
  // Switch the engine to a map. Everything below reads these.
  // gate: the same map with Gray's own gates (house rule 'gate'), kept beside the plain one.
  function use(id, gate) {
    if (!Object.hasOwn(MAPS, id)) id = 'nine'; const B = MAPS[id], G = gate & 4 ? { ...B.gray, ...B.gray.long } : B.gray; /* bit 4: the gates of the 40 level match, with numbers of their own in gray.long */
    // gate: 1 Gray's two small gates, 2 Yellow's, 3 both. Each mix is a map of its own, made once.
    const g = G ? (+gate || 0) & (G.yellow ? 3 : 1) && (+gate || 0) & ((G.yellow ? 3 : 1) | 4) : 0, Y = g & 2 ? G.yellow : null, more = [...(g & 1 ? G.at.map(([x, y, a = G.s, e = 0]) => ({ s: a, e, x, y, ground: 1, from: G.grow[0], grow: G.grow })) : []), ...(Y ? Y.at.map(([x, y]) => ({ s: Y.s, x, y, ground: 1, from: Y.grow[0], grow: Y.grow })) : [])];
    const m = g ? (B.gated ||= {})[g] ||= { ...B, gray: G, hp: G.hp || B.hp, lanes: null, plans: null, alts: null, gated: null, gbits: g, camp: Y && Y.camp ? { ...B.camp, [Y.s]: Y.camp } : B.camp, spawns: [...(G.pack ? B.spawns.map(s => s.pack ? { ...s, pack: G.pack } : s) : B.spawns), ...more], paths: [...B.paths, ...more.map((q, i) => [B.spawns.length + i, q.e != null ? q.e : Y.side[Y.at.findIndex(a => a[0] === q.x && a[1] === q.y)]])] } : B;
    if (m === M) return; mapId = id; M = m;
    W = M.W; H = M.H; EXIT = M.exit; SLOTS = M.slots; ROOMS = M.shared ? [...SLOTS, M.shared] : SLOTS; SPAWNS = M.spawns; DOORS = M.doors; ROCK = new Array(W * H).fill(1);
    for (const s of ROOMS) for (let x = 0; x < s.w; x++) for (let y = 0; y < s.h; y++) ROCK[(s.y + y) * W + s.x + x] = 0;
    for (const [x, y] of [...DOORS, EXIT, ...SPAWNS.map(s => [s.x, s.y])]) ROCK[y * W + x] = 2;
    // Bases stand in the trees beside their area, off the building ground: [x, y] is the corner of a clearing three tiles by three.
    // They keep clear of the side gates and of the ways between columns, with room below for the woodcutters.
    BASES = SLOTS.map((s, i) => M.group && !M.group.some(q => q[0] === i) ? null : [s.x + s.w / 2 > W * .6 ? s.x + s.w + 1 : s.x - 4, ...(M.camp && M.camp[i] || [s.y + (s.y === 1 ? 4 : 8)])]);
    // Every opening once, as a middle point: tiles that touch belong together.
    const left = DOORS.map(d => [...d]), gaps = []; while (left.length) { const q = [left.pop()]; for (const [x, y] of q) for (let i = left.length; i--;) if (Math.abs(left[i][0] - x) + Math.abs(left[i][1] - y) < 2) q.push(...left.splice(i, 1)); gaps.push({ q, c: [0, 1].map(k => q.reduce((a, d) => a + d[k], 0) / q.length) }); }
    // Fliers fly over walls, trees and everything built, but through the same openings as the creeps on the ground, in the same order:
    // from their gate straight to the middle of each opening on the way, then to the town. A lane is the stops after the gate.
    LANES = M.lanes ||= M.paths.map(([n, side]) => {
      const bare = new Array(W * H).fill(0), D = flow(bare, side), lane = [], seen = new Set(); let [x, y] = [SPAWNS[n].x, SPAWNS[n].y];
      // On maps with mid, the middle of every area on the way is a stop too: whoever holds it gets a fair shot at them (Marty, Dec 29).
      const mids = M.mid && !SPAWNS[n].ground, been = new Set();
      for (let i = 0; i < W * H && (x !== EXIT[0] || y !== EXIT[1]); i++) { const k = gaps.findIndex(g => g.q.some(d => d[0] === x && d[1] === y)); if (k >= 0 && !seen.has(k)) { seen.add(k); lane.push(gaps[k].c); }
        const r = mids ? SLOTS.findIndex(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) : -1; if (r >= 0 && !been.has(r)) { been.add(r); const s = SLOTS[r]; lane.push([s.x + (s.w - 1) / 2, s.y + (s.h - 1) / 2]); }
        [x, y] = next(D, bare, x, y); }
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
  const boost = (S, t) => (1 + t.b) * (1 + BASE[S.P[owner(S, t.o)].base].dmg) * (t.gv ? 1 + GRAVE : 1) - 1;
  // House rules: bold ideas, each of which can be switched off when a match is set up. A match remembers its own in S.rules.
  const RULES = {
    push: { n: 'Pushback', d: 'Every level you hold without a leak makes the creeps 2% tougher, up to 30%. Every life you lose eases them by 3%.' },
    strike: { n: 'Team strikes', d: 'The first time towers of two players hit the same creep within 3 seconds, it cracks: a fifth of its health is gone at once, a tenth for a boss.' },
    grave: { n: 'Boss graves', d: 'Where a boss falls, its grave stays for the rest of the match. Towers within 2.5 tiles of a grave hit 25% harder.' },
    trick: { n: 'Boss tricks', d: 'Every boss has a trick. The Stone golem roars and stops the towers beside it for a moment, the Bone colossus breaks into three when it falls, the Rime troll heals unless fire or poison hits it, at most two fifths of its health, and the Winter King calls his guard three times.' },
    air: { n: 'Heavy fliers', d: 'On the maps for two, fliers have twice the health.' },
    mate: { n: 'Stronger partner', d: 'Alone on Last Stand, the computers that hold the other side earn three quarters more gold, so that side is built up about as well as yours. On Three zones each in columns, the computers in the top and middle areas of a column nobody picked earn half more.' },
    gate: { n: 'Gates for the back', d: 'Small gates in the side walls give the areas at the back something of their own to hold, on top of the normal waves. Nine players, Three rows and Last Stand have two of them, Three zones each up to eight, all from about level 3 to 7. They send between a twentieth and three fifths of what a top gate sends. Not on Neighbors, and not when so many big gates are switched on that the back has its own. No fliers and no bosses come from them.' },
    ygate: { n: 'Gates for Yellow', off: 1, d: 'On Nine players with 30 levels and gates in the top row only, two small gates open in Yellow’s side walls at level 4. They send an eighth of what a top gate sends at first and a fifth by level 30, on top of the normal waves. No fliers and no bosses come from them. Off unless you switch it on.' },
    odd: { n: 'Uneven computers', d: 'On Nine players the computers are drawn anew for every match: three are weak and two are strong: they earn less or more than the rest and build worse or better. Each one builds its own maze, no two alike, and has its own favorite tower. Never Gray. Nothing on the map marks them.' },
    mob: { n: 'Mob rounds', d: 'The creeps on the ground come as mobs in most levels up to about 21, close on each other’s heels and each one weak: on Nine players with 30 levels a hundred Frost rats from every top gate on level 1, on the other maps and with 40 levels up to fifty. The first levels are tougher in all, so the front lets some through and the areas behind it get work. A level pays the same gold in all.' },
    vote: { n: 'Vote on early levels', d: 'With several people in a match, “Start now” is a vote. The next level starts early once more than half of the people have pressed it: both of two, two of three, three of four. Computers have no vote. Alone, it starts at once.' },
    shell: { n: 'Shelled stragglers', d: 'On Nine players with 30 levels, the last creep from each gate is small and wears a shell of ice. Nothing can hurt it until it reaches Gray, where the shell breaks.' } };
  const SQUAD = 12, LONG = 50, PUSH = { up: .02, down: .03, max: .3 }, CRACK = .2, GRAVE = .25, GRAVE_R = 2.5, ROAR = { every: 7, r: 2.4, stun: 1.2 };
  // What a boss does on a level with boss tricks: [parts it breaks into, calls for its guard]. Its health is cut to make up for it.
  // Every boss has its own trick (house rule 'trick'), and a little less health to pay for it.
  const TRICKS = { 8: { roar: 1, hp: .82, d: 'Roars: the towers beside it stop for a moment' }, 10: { parts: 3, hp: .72, d: 'Breaks into three when it falls' }, 11: { regen: .003, hp: .78, d: 'Heals up to 40% of its health. Fire and poison stop the healing' }, 9: { calls: 3, hp: .76, d: 'Calls his guard three times' } }, trick = k => TRICKS[k] || {};

  const DIFF = {
    easy: { name: 'Gentle', hp: .92, lives: 30 }, normal: { name: 'Fair', hp: 1.2, lives: 30 },
    hard: { name: 'Hard', hp: 1.75, lives: 30 }, brutal: { name: 'Brutal', hp: 2.25, lives: 20 } };

  const rnd = S => { let t = S.seed = (S.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // The last upgrade is a choice of two (fin): what the tower becomes is its type with that choice's numbers on top. m multiplies its damage.
  const final = (T, f) => (T.fv ||= T.fin.map(v => ({ ...T, ...v, dmg: T.dmg * (v.m || 1), vn: v.n, vd: v.d, n: T.n })))[f];
  const typ = (S, t) => { const T = FACTIONS[S.P[t.o].fac].towers[t.k]; return t.lv >= MAXLV && t.f != null && T.fin ? final(T, t.f) : T; };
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
    three: [[1,0,0,[1,2,3,0,4,5,6,7]],[1,0,0,[1,2,3,0,4,5,6,7]],[1,1,0,[6,5,4,0,1,2,3,7]],[1,1,0,[6,5,4,1,0,2,3,7]],[1,1,0,[6,5,4,1,0,2,3,7]],[1,0,0,[1,2,3,6,7,4,5,0]],[1,0,1,[10,9,8,14,11,7,6,5,4,3,2,12,13,1,0,15,16]],[1,0,1,[10,9,8,14,11,7,6,5,4,3,2,12,13,1,0,15,16]],[1,0,1,[10,9,8,14,11,7,6,5,4,3,2,12,13,1,0,15,16]],[1,0,1,[10,9,8,14,11,7,6,5,4,3,2,12,13,1,0,15,16]],[1,0,1,[10,9,8,14,11,7,6,5,4,3,2,12,13,1,0,15,16]],[1,0,1,[10,9,8,14,11,7,6,5,4,3,2,12,13,1,0,15,16]]],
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
    const p = PLAN[M.plan || M.base || mapId]?.[i]; if (typeof p === 'string') return p.match(/../g).map(q => [s.x + parseInt(q[0], 36), s.y + parseInt(q[1], 36)]);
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
  const runs = (S, i, p) => owner(S, i) === p || common(S, i) && S.both.by.includes(p);
  // Where a player's gold came from, for the match report: got = [kills, level pay, wood, coin presses]. Counted, never used by the rules.
  const got = (p, w, n) => { if (w != null) (p.got ||= [0, 0, 0, 0])[w] += n; };
  const pay = (S, i, n, w) => { if (common(S, i)) for (const p of S.both.by) { S.P[p].gold += n / 2; got(S.P[p], w, n / 2); } else { const p = purse(S, i); p.gold += n; got(p, w, n); } };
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

  const gated = (id, L, rules) => { const B = Object.hasOwn(MAPS, id) && MAPS[id], G = B && B.gray; if (!G) return 0; const n = L === 30 || L === 40 ? L : B.levels || 40; if (n === 40 && !G.long) return 0; const g = (rules && !rules.gate ? 0 : 1) + (rules && rules.ygate && G.yellow ? 2 : 0); return g && g + (n === 40 ? 4 : 0); };
  function create(o) {
    use(o.map, gated(o.map, o.levels, o.rules));
    const S = { v: V, map: mapId, L: o.levels === 30 || o.levels === 40 ? o.levels : M.levels || 40, n: 0, diff: o.diff, t: 0, seed: o.seed || 1, nid: 1, P: [], grid: new Array(W * H).fill(0), towers: [], creeps: [], shots: [], fx: [], queue: [], both: null, early: [], lives: DIFF[o.diff].lives, over: null, level: 0, next: FIRST, gate: M.gbits || 0, leaks: 0, rush: 0, lost: {}, last: 0, push: 0, pend: [], clean: 0, graves: [],
      rules: Object.fromEntries(Object.keys(RULES).map(k => [k, RULES[k].off ? (o.rules && o.rules[k] ? 1 : 0) : o.rules && !o.rules[k] ? 0 : 1])), // a rule marked off is only on when asked for
      // What it takes to play this match again: how it was set up, and every order that worked as [step, player, order].
      o: { map: mapId, diff: o.diff, seed: o.seed || 1, slot: o.slot, fac: o.fac, guests: o.guests, demo: o.demo, share: o.share ? 1 : 0, rules: o.rules, levels: o.levels }, rec: [] };
    const slot = o.slot == null ? M.prefer[0] : o.slot;
    const spare = [0, 1, 2, 3]; let n = 0; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [spare[i], spare[j]] = [spare[j], spare[i]]; } // a sort with a random order differs between browsers
    SLOTS.forEach((s, i) => {
      const mate = (o.guests || []).find(m => m.slot === i), human = (i === slot || !!mate) && !o.demo;
      S.P.push({ id: i, human, fac: mate ? mate.fac : i === slot && o.fac != null ? o.fac : spare[n++ % 4], gold: M.start, kills: 0, saves: 0, dealt: 0, passed: 0, worth: 0, was: human ? 1 : 0, left: 0, lord: null, may: null, base: 0, wood: 0, ai: !human ? { cd: HEAD + rnd(S) * 5 } : null });
    });
    S.cast = natures(S); S.me = slot; for (const p of S.P) if (p.human) rule(S, p.id); refresh(S); share(S); return S;
  }
  // What a Stonewright's towers make of the maze: t.rl the longest straight lane that touches a millstone [first tile dx, dy, direction dx, dy, tiles], t.ec how often the lane comes past an echo stone.
  const AX = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const lane = (S, x, y) => { let b = [0, 0, 0, 0, 0]; for (const [ax, ay] of AX) { const X = x + ax, Y = y + ay; if (shut(S.grid, X, Y)) continue; for (const [dx, dy] of AX) { if (dx === -ax && dy === -ay) continue; let n = 1; while (n < 20 && !shut(S.grid, X + dx * n, Y + dy * n)) n++; if (n > b[4]) b = [ax, ay, dx, dy, n]; } } return b; };
  // Every straight lane a millstone at x, y can use, clockwise by the way the stone rolls: up, right, down, left. Stubs of one or two tiles only count when there is nothing longer.
  const TURN = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const lanes = (S, x, y) => { const l = []; for (const [dx, dy] of TURN) for (const [ax, ay] of TURN) { const X = x + ax, Y = y + ay; if (shut(S.grid, X, Y) || dx === -ax && dy === -ay) continue; let n = 1; while (n < 20 && !shut(S.grid, X + dx * n, Y + dy * n)) n++; l.push([ax, ay, dx, dy, n]); } const long = l.filter(o => o[4] > 2); return long.length ? long : l; };
  // The lane its owner turned it to (t.dir), as long as that lane is open, or else the longest.
  const aimed = (S, t) => { if (t.dir) { const l = lanes(S, t.x, t.y).find(o => o.slice(0, 4).join() === t.dir); if (l) return l; } return lane(S, t.x, t.y); };
  const walked = S => M.paths.map(([n, f]) => { const s = SPAWNS[n], out = [[s.x, s.y]]; let [x, y] = out[0]; for (let i = 0; i < 900 && !(x === EXIT[0] && y === EXIT[1]); i++) { const q = next(S.D[f], S.grid, x, y); if (q[0] === x && q[1] === y) break; [x, y] = q; out.push(q); } return out; });
  const ECHO = 2.6, echoes = (ways, x, y) => { let most = 0, bends = 0; for (const w of ways) { let n = 0, t = 0, on = 0; for (let i = 0; i < w.length; i++) { const near = Math.hypot(w[i][0] - x, w[i][1] - y) <= ECHO; if (near && !on) n++; on = near; if (near && i && i < w.length - 1 && (w[i][0] - w[i - 1][0]) * (w[i + 1][0] - w[i][0]) + (w[i][1] - w[i - 1][1]) * (w[i + 1][1] - w[i][1]) <= 0) t++; } if (n > most || n === most && t > bends) { most = n; bends = t; } } return [Math.min(6, most), Math.min(6, bends)]; };
  function lay(S) {
    let ways = null; S.brg = 0;
    for (const t of S.towers) { const T = FACTIONS[S.P[t.o].fac].towers[t.k]; if (T.fx === 'roll') t.rl = aimed(S, t); else if (T.echo) t.ec = echoes(ways ||= walked(S), t.x, t.y); else if (T.shut) S.brg = 1; }
  }
  // What a spot is worth to a tower that lives off the maze: the lane a stone would roll down, or how often the lane comes past. For the page, and the same numbers the rules use.
  const spot = (S, T, x, y) => T.fx === 'roll' ? { rl: lane(S, x, y) } : T.echo ? { ec: echoes(walked(S), x, y) } : null;
  const echo = (T, t) => T.echo && t.ec ? 1 + T.echo * (Math.max(0, t.ec[0] - 1) + (T.turns ? t.ec[1] * .5 : 0)) : 1;
  function refresh(S) {
    S.D = flows(S.grid); lay(S);
    const oaks = S.towers.filter(t => typ(S, t).buff), keys = S.towers.filter(t => typ(S, t).key);
    const gr = S.rules && S.rules.grave ? S.graves || [] : [];
    for (const t of S.towers) { t.gv = gr.some(q => Math.hypot(q[0] - t.x, q[1] - t.y) <= GRAVE_R) ? 1 : 0; t.b = 0; let n = 0; for (const u of oaks) if (u !== t && n < 3 && Math.hypot(u.x - t.x, u.y - t.y) <= 2.01) { n++; t.b += typ(S, u).buff; } if (keys.length && typ(S, t).fx === 'grind') { let n = 0; for (const u of keys) if (u !== t && n < 2 && Math.abs(u.x - t.x) <= 1 && Math.abs(u.y - t.y) <= 1) { n++; t.b += typ(S, u).key; } } }
    for (const c of S.creeps) if (!CREEPS[c.k].air && !(c.bk > 0)) { const n = next(S.D[c.f], S.grid, c.cx, c.cy); c.nx = n[0]; c.ny = n[1]; }
  }
  // Returns '' when this player may build on the tile, or the reason they may not.
  function why(S, p, x, y) {
    if (x < 0 || y < 0 || x >= W || y >= H || ROCK[y * W + x] === 1) return 'Cannot build on cliffs';
    if (ROCK[y * W + x] === 2) return 'Gates must stay clear';
    const at = room(x, y); if (at < SLOTS.length && !runs(S, at, p.id)) return `This is ${SLOTS[at].n}'s area`;
    if (S.grid[y * W + x]) return 'Tile is taken';
    for (const c of S.creeps) if (!CREEPS[c.k].air && ((c.cx === x && c.cy === y) || (c.nx === x && c.ny === y))) return 'A creep is in the way';
    const D = flows(S.grid, x, y);
    if (sealed(D)) return 'That would seal the path';
    for (const c of S.creeps) if (!CREEPS[c.k].air && D[c.f][c.cy * W + c.cx] === Infinity) return 'That would trap a creep';
    return '';
  }
  function build(S, p, k, x, y) {
    const T = FACTIONS[p.fac].towers[k];
    if (p.gold < T.cost) return 'Not enough gold'; if (T.most && S.towers.filter(t => t.o === p.id && t.k === k).length >= T.most) return `You can own ${T.most} of these`;
    const e = why(S, p, x, y); if (e) return e;
    const t = { id: S.nid++, o: p.id, x, y, k, lv: 1, cd: 1.2, md: 0, spent: T.cost, dealt: 0, b: 0 };
    p.gold -= T.cost; p.worth += T.cost; S.towers.push(t); S.grid[y * W + x] = t.id; refresh(S); return '';
  }
  const upCost = (S, t) => t.lv >= MAXLV ? 0 : Math.round(typ(S, t).cost * UP[t.lv]);
  function upgrade(S, p, t, f) {
    if (!runs(S, t.o, p.id)) return 'That tower belongs to ' + SLOTS[t.o].n;
    const c = upCost(S, t); if (!c) return 'Fully upgraded'; if (p.gold < c) return 'Not enough gold';
    p.gold -= c; t.spent += c; S.P[t.o].worth += c; t.lv++; if (t.lv === MAXLV) { t.f = f === 1 ? 1 : 0; refresh(S); } return '';
  }
  const refund = t => Math.floor(t.spent * .75);
  // A sale can be taken back for a few seconds, at the price it paid: a slip of the hand should not cost a tower (issue 46).
  const BACK = 6;
  function sell(S, t) { const p = S.P[t.o]; if (!common(S, t.o)) { const q = purse(S, t.o); q.sold = (q.sold || []).filter(r => S.t - r.at <= BACK); q.sold.push({ t: { ...t }, at: S.t, g: refund(t) }); } pay(S, t.o, refund(t)); p.worth -= t.spent; S.towers.splice(S.towers.indexOf(t), 1); S.grid[t.y * W + t.x] = 0; refresh(S); }
  function give(S, a, b, n) { n = Math.min(n, Math.floor(a.gold)); if (n <= 0) return 0; a.gold -= n; b.gold += n; return n; }

  // ---- levels ----
  // Health of a whole level across all spawns. soft eases the opening, late raises levels 13 to 30, and from there the climb eases a little, because mazes stop getting longer.
  const pool = (S, L) => (len(S) === 40 && M.hp40 || M.hp) * (1 + .55 * L + .13 * L * L + .0032 * L * L * L) * (M.soft + (1 - M.soft) * Math.min(1, L / 14)) * (1 + (M.climb && len(S) === 30 ? M.climb[0] * Math.max(0, Math.min(L, M.climb[2]) - M.climb[1]) / 18 : (len(S) === 40 && M.late40 != null ? M.late40 : M.late) * Math.max(0, Math.min(L, 30) - 12) / 18)) * (1 - .013 * Math.max(0, L - 30)) * DIFF[S.diff].hp;
  const mobs = S => len(S) === 30 ? M.mob : M.long; // the mobs of this length
  const swarm = (S, l) => { const c = CREEPS[SEQ[len(S)][Math.min(l, len(S)) - 1]]; return mobs(S) && S.rules.mob !== 0 && !c.air && !c.boss && mobs(S).n[l - 1] || 0; };
  function levelInfo(S, l) {
    const P = pace(S), L = l * P, k = SEQ[len(S)][Math.min(l, len(S)) - 1], c = CREEPS[k], mob = swarm(S, l);
    const from = SPAWNS.map(s => l < (s.grow ? s.grow[0] : Math.ceil((s.from || 1) / P)) || (c.air || c.boss) && s.ground ? 0 : c.boss ? 1 : s.grow ? Math.max(1, Math.round((mob && M.gray?.crowd ? mob : c.c * 1.5) * (s.grow[1] + (s.grow[2] - s.grow[1]) * Math.min(1, (l - s.grow[0]) / (len(S) - s.grow[0]))))) : mob ? Math.round(mob * (s.pack || 1)) : Math.round(c.c * M.packs * (s.pack || 1) * (P > 1 ? 1.5 : 1)));
    // What a growing gate sends comes on top: the creeps of the other gates are as tough as without it.
    const n = from.reduce((a, b) => a + b, 0), hp = pool(S, L) * (mob && mobs(S).h[l - 1] || 1) * c.hp / from.reduce((a, b, i) => a + (SPAWNS[i].grow ? 0 : b), 0);
    return { k, from, n, hp, gold: mob ? (95 + 34 * L) * P / n : Math.max(1, Math.round((95 + 34 * L) * P / n)) };
  }
  // Whoever stands behind the others gets fewer kills, so every level pays them extra.
  // A side gate pays its keeper too, for the extra work.
  const gatePay = (i, L) => SPAWNS.reduce((a, s) => a + (s.s === i && s.from && !s.grow && Math.ceil(L) >= s.from ? (s.pack || 1) * (12 + 4 * L) : 0), 0);
  const extra = (i, L) => Math.round((M.pay?.[i] || 0) * (14 + 5 * L) + gatePay(i, L));
  const sides = i => M.paths.filter(p => p[0] === i).map(p => p[1]);
  // What level n pays player i when it starts, what a second of an early call is worth, and the time between levels.
  const stipend = (S, i, n) => { const P = pace(S), E = n * P; return Math.round((extra(i, E) + 10 + 2 * E) * P); }, hurry = (S, n) => .3 + n * pace(S) * .04, gap = S => pace(S) > 1 ? LONG : GAP;
  // A level called on top of living creeps is a bet, and only one runs at a time: the next early call waits until that level is beaten.
  // How many people must press “Start now” before the next level starts early: more than half of them (VOTE), or one with the house rule off or alone.
  const VOTE = .5, folk = S => S.P.filter(p => p.human).length, votes = S => S.rules.vote === 0 || folk(S) < 2 ? 1 : Math.floor(folk(S) * VOTE) + 1;
  const locked = S => S.hot && (S.creeps.some(c => c.l === S.hot) || S.queue.some(q => q.l === S.hot)) ? S.hot : 0;
  function call(S) {
    if (S.level >= len(S) || S.over) return;
    const early = S.level ? Math.ceil(Math.max(0, S.next)) : 0; S.vote = null; // a vote on starting early ends with the level it was about
    // Calling a level on top of living creeps makes it tougher, and more so the more you stack.
    S.rush = early && (S.creeps.length || S.queue.length) ? S.rush + 1 : Math.max(0, S.rush - 1);
    const P = pace(S), shelled = S.rules.shell && M.shell != null && len(S) === 30 && S.level >= 1; S.level++; S.next = gap(S);
    for (const p of S.P) pay(S, p.id, stipend(S, p.id, S.level) + Math.round(early * hurry(S, S.level)), 1);
    for (const t of S.towers) { const T = typ(S, t); if (T.pays) { const n = T.pays[t.lv]; pay(S, t.o, n, 3); fx(S, { f: 'wood', x: t.x, y: t.y, o: owner(S, t.o), g: n, l: 1.1, m: 1.1 }); } }
    const w = levelInfo(S, S.level), R = S.rules, tl = M.tail && len(S) === 30 && !CREEPS[w.k].boss && M.tail[S.diff], hp = w.hp * (tl && S.level >= tl[0] && S.level <= tl[1] ? tl[2] + (tl[3] - tl[2]) * (S.level - tl[0]) / (tl[1] - tl[0]) : 1) * (1 + RUSH * S.rush) * (R.push ? 1 + S.push : 1) * (R.air && M.shared && M.group?.length !== 3 && CREEPS[w.k].air ? 2 : 1) /* only the maps for two: on the maps for three it doubled the fliers by mistake until rules 47 */ * (M.mid && CREEPS[w.k].air ? M.mid : 1) * (R.trick && CREEPS[w.k].boss ? trick(w.k).hp : 1);
    S.pend.push(S.level);
    if (CREEPS[w.k].air) (S.sky ||= {})[S.level] = w.n; // fliers of this level still in the air or to come
    const plain = !CREEPS[w.k].air && !CREEPS[w.k].boss; // the last one out of each gate keeps its shell until Gray
    w.from.forEach((n, i) => { for (let j = 0; j < n; j++) S.queue.push({ l: S.level, f: sides(i)[(j + S.level) % sides(i).length], t: S.t + j * (swarm(S, S.level) && !SPAWNS[i].grow ? mobs(S).gap : CREEPS[w.k].c > 7 ? .55 : .85) + (P > 1 && n > 2 && j >= n / 2 && !(swarm(S, S.level) && !SPAWNS[i].grow) ? SQUAD : 0), i, k: w.k, hp: hp * (shelled && plain && j === n - 1 ? .3 : 1), g: w.gold, ug: shelled && plain && j === n - 1 ? 1 : 0 }); });
  }
  function spawn(S, q) {
    const s = SPAWNS[q.i], a = CREEPS[q.k].air, off = a ? (rnd(S) - .5) * .8 : 0;
    S.creeps.push({ id: S.nid++, ug: q.ug ? 1 : 0, l: q.l, f: q.f, k: q.k, hp: q.hp, mx: q.hp, x: s.x + off, y: s.y, px: s.x + off, py: s.y, ln: M.paths.findIndex(p => p[0] === q.i && p[1] === q.f), cx: s.x, cy: s.y, nx: s.x, ny: s.y, rem: 999, at: s.n ? SLOTS.length : s.s, sl: 0, sf: 0, po: 0, pt: 0, by: 0, sh: 0, fz: 0, fi: 0, b: q.g, wp: 0, w: rnd(S) * 2 });
  }

  // A flier is gone, shot down or through. When the last one of its level is gone and none got through, the sky was held:
  // every player is paid, half of what the whole level was worth in kills, split like a kill's team half.
  function downed(S, c) {
    if (!S.sky || S.sky[c.l] == null || --S.sky[c.l] > 0) return; delete S.sky[c.l]; if (S.lost[c.l]) return;
    const n = Math.round((95 + 34 * c.l) / 2 / S.P.length); for (const p of S.P) pay(S, p.id, n, 1);
    fx(S, { f: 'sky', x: EXIT[0], y: EXIT[1], g: n, lv: c.l, l: 3, m: 3 }, 1);
  }

  function hurt(S, c, d, T, t) {
    if (c.ug) return; // shelled: nothing reaches it, not damage, not slow, not poison
    const s = CREEPS[c.k];
    d *= versus(T, c.k);
    if (s.air) d *= T.am || T.fly || 1;
    if (c.sh > 0) d *= 1 + (c.sa || .25);
    if (T.exec && c.hp < c.mx * .4) d *= T.exec;
    if (T.big && s.boss) d *= T.big; if (T.fast && s.sp >= 1.8) d *= T.fast;
    if (S.rules.strike && !c.ck && d > 0) { // towers of two players on one creep within 3 seconds: it cracks, once
      const o = owner(S, t.o); if (c.ho !== o) { c.ho2 = c.ho; c.ht2 = c.ht; c.ho = o; } c.ht = S.t;
      if (c.ho2 != null && S.t - c.ht2 < 3) { c.ck = 1; d += c.mx * (s.boss ? CRACK / 2 : CRACK); S.cracks = (S.cracks || 0) + 1; fx(S, { f: 'crack', x: c.x, y: c.y, a: s.air ? 1 : 0, o, p: c.ho2, l: .9, m: .9 }); }
    }
    const real = Math.min(d, Math.max(0, c.hp)); t.dealt += real; S.P[t.o].dealt += real; c.hp -= d; if (d > 0) c.by = t.o;
    if (T.slow && !s.free) { const f = s.boss ? T.slow / 2 : T.slow; c.sf = Math.max(c.sl > 0 ? c.sf : 0, f); c.sl = T.st; }
    if (d > 0 && c.k === 11 && CREEPS[11].weak.includes(T.el)) c.nh = S.t + 3; // fire and poison close the troll's healing for three seconds
    if (T.poison) { c.po = Math.max(c.pt > 0 ? c.po : 0, T.poison * LV[t.lv] * (1 + boost(S, t)) * versus(T, c.k)); c.pt = 4; }
    if (T.shred) { c.sa = Math.max(c.sh > 0 ? c.sa || 0 : 0, T.shred); c.sh = 3; }
    if (T.net && s.air && !(c.gi > S.t)) { c.gd = T.net; c.gi = S.t + T.net + 3; } // held on the ground, then free for three seconds at least
    if (T.stun && c.fi <= 0) { c.fz = s.boss ? T.stun / 2 : T.stun; c.fi = 2.5; }
  }
  const aloft = c => CREEPS[c.k].air && !(c.gd > 0); // in the air right now: a net holds a flier on the ground for a while
  const fx = (S, f, must) => { if (must || S.fx.length < 160) S.fx.push(f); }; // must: news the players have to see, however busy the field is
  function area(S, x, y, r, d, T, t) { for (const c of S.creeps) if (c.hp > 0 && (T.air || !aloft(c)) && Math.hypot(c.x - x, c.y - y) <= r) hurt(S, c, d, T, t); }
  const turns = (c, t, T) => c.hp > 0 && !c.ug && !CREEPS[c.k].air && !(c.bk > 0) && c.tr && c.tr.length > 2 && !(c.br && c.br.includes(t.id)) && Math.hypot(c.x - t.x, c.y - t.y) <= T.r; // a creep this bridge can send back
  function fire(S, t, T) {
    if (T.pays) return false;
    if (T.fx === 'grind') { let hit = 0; const d = power(T, t.lv) * (1 + boost(S, t)); for (const c of S.creeps) if (c.hp > 0 && !c.ug && Math.abs(c.x - t.x) <= T.r && Math.abs(c.y - t.y) <= T.r && !aloft(c) && Math.hypot(c.x - t.x, c.y - t.y) <= T.r) { hurt(S, c, d, T, t); hit = 1; } if (hit) t.gr = S.t; return !!hit; }
    if (T.fx === 'roll') {
      const [ax, ay, dx, dy, n] = t.rl || [0, 0, 0, 0, 0], X = t.x + ax, Y = t.y + ay; if (!n || !S.creeps.some(c => { if (c.hp <= 0 || c.ug || aloft(c)) return false; const a = (c.x - X) * dx + (c.y - Y) * dy, b = Math.abs((c.x - X) * dy) + Math.abs((c.y - Y) * dx); return a > -.6 && a < n && b <= .7; })) return false;
      S.shots.push({ x: X, y: Y, t: t.id, o: t.o, k: t.k, f: t.lv >= MAXLV ? t.f : null, d: power(T, t.lv) * (1 + boost(S, t)), v: [dx, dy], g: n - .6, n: n - .6, h: [] }); return true;
    }
    if (T.fx === 'gate') { if (!S.creeps.some(c => turns(c, t, T))) return false; t.sh = S.t + T.shut; fx(S, { f: 'gate', x: t.x, y: t.y, l: .5, m: .5 }); return true; }
    const r = T.r + (t.lv - 1) * REACH, d = power(T, t.lv) * (1 + boost(S, t)) * echo(T, t), many = T.chorus && t.ec ? Math.max(1, t.ec[0]) : T.multi || 1, list = [];
    for (const c of S.creeps) {
      const dx = c.x - t.x, dy = c.y - t.y; if (dx > r || dx < -r || dy > r || dy < -r || c.hp <= 0 || c.ug) continue;
      const s = CREEPS[c.k], q = Math.hypot(dx, dy); if (q > r || (!T.air && aloft(c))) continue;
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
    else if (T.fx === 'beam') { if (T.ramp) { t.hot = t.on === c.id ? Math.min(T.rampMax, t.hot + T.ramp) : 0; t.on = c.id; } hurt(S, c, d * (1 + (t.hot || 0)), T, t); fx(S, { f: 'beam', F, k: t.k, x: t.x, y: t.y, a: c.x, b: c.y, l: .28, m: .28 }); if (!T.ramp) for (let i = 1, n = 1; i < list.length && n < many; i++) { const q = list[i][1]; if (q === c) continue; n++; hurt(S, q, d, T, t); fx(S, { f: 'beam', F, k: t.k, x: t.x, y: t.y, a: q.x, b: q.y, l: .28, m: .28 }); } }
    else if (T.fx === 'chain') {
      let from = t, cur = c, m = d; const hit = new Set();
      for (let i = 0; i < T.multi && cur; i++) {
        hurt(S, cur, m, T, t); hit.add(cur.id); fx(S, { f: 'chain', F, k: t.k, x: from.x, y: from.y, a: cur.x, b: cur.y, l: .22, m: .22 });
        from = cur; m *= T.keep || .8; let bd = 2.2, nx = null;
        for (const q of S.creeps) if (q.hp > 0 && !hit.has(q.id)) { const e = Math.hypot(q.x - from.x, q.y - from.y); if (e < bd) { bd = e; nx = q; } }
        cur = nx;
      }
    } else for (let i = 0, pl = T.gang ? (list.filter(l => CREEPS[l[1].k].air).length ? list.filter(l => CREEPS[l[1].k].air) : list) : list; i < (T.gang ? T.multi : Math.min(T.multi || 1, list.length)); i++) { const q = pl[i % pl.length][1]; S.shots.push({ x: t.x, y: t.y, a: q.x, b: q.y, to: q.id, t: t.id, o: t.o, k: t.k, f: t.lv >= MAXLV ? t.f : null, d }); }
    return true;
  }

  // ---- uneven computers (house rule 'odd') ----
  // Every computer but Gray's gets a nature of its own, drawn from the match's seed so that it is the same for every player and in a replay.
  // m: share of its income it keeps. h: a bad habit ('air': hardly any anti-air, 'late': saves up far too long, 'short': half a maze).
  // fav: the specialist it likes. aa: how keen it is on anti-air. tall: above 1 it upgrades before its maze is done, below 1 it walls first.
  // th: how it weighs the price of an upgrade (low: a few costly ones, high: many cheap ones). base: how soon it upgrades its base.
  // fin: 0 takes either final upgrade, 1 and 2 always the same one. plan: which of its mazes it builds (0: the map's own). cut: how much of it.
  // A way of building per strength (tier 0 weak, 1 normal, 2 strong); u: a little spread so that two of a kind are not twins.
  const WAYS = [{"like":0.55,"fav":0.55,"tall":0.35,"th":0.95,"base":0.5,"aa":0.8},{"like":0.8,"fav":1.6,"tall":1,"th":0.6,"base":1,"aa":1},{"like":0.45,"fav":2.4,"tall":1,"th":0.35,"base":1.6,"aa":1.1}];
  // Mazes per area as [tier, family, tiles in the order they are built]. No two in a match look alike.
  const MAZES = { nine: [[[2,"plan","81908373536393a243353734b136383a397161514131211213141516171819c3d2b4a596d1d07a8999a9b8c9d9e9f8f7f6f5f4f3f2f185756556d4d5d6d7b79778775758591133f955"],[2,"across2","g1f1e1d1c1b1a191817161514131211107172737475767778797a7b7c7d7e7f7g9f9e9d9c9b9a9998979695949392919g5f5e5d5c5b5a595857565554535251503132333435363738393a3b3c3d3e3f3"],[2,"halves","01112131415161718191a1b1c1d1e1f19a999897g3f3e3d3c3b3a393837363534333231305152535455565758595a5b5c5d5e5f5b6b7b8b9dad9d8d7f6f7f8f97677787936"],[2,"arrow0","405162738493a2b12132435465768796a5b4c3d2e1f002132435465768798a99a8b7c6d5e4f3162738495abac9d8e7f6g5eaf9"],[1,"arrow1","09182736455463728192a3b4c5d6e7f839485766758495a6b7c8d9ea5a69788798a9152433425160a0b1c2d3e4f5g6d0e1f2"],[1,"slant3/","f1e2d3c4b5a69788796ad0c1b2a3948576675849g3f4e5d6c7b8a991827364554637281970615243342516f7e8d9ca"],[1,"slant3\\","112233445566778899aa30415263748596a7b8c903142536475869718293a4b5c6d7e8f91728394a90a1b2c3d4e5f6"],[1,"across3","g1f1e1d1c1b1a191817161514131211104142434445464748494a4b4c4d4e4f4g7f7e7d7c7b7a7978777675747372717"],[0,"slant4/","f1e2d3c4b5a69788796ac0b1a2938475665748397162534435261708g4f5e6d7c8b9"],[0,"slant4\\","60718293a4b5c6d7e8f931425364758697a8b9ca0213243546576879b1c2d3e4f5g6"],[0,"down2","8a898887868584838281a0a1a2a3a4a5a6a7a8a9606162"],[0,"down3","8a898887868584838281b0b1b2b3b4b5b6b7b8b9"],[0,"road","70718182a0a1a283a384a485a586a687a788a889a98aaa"]],[[2,"plan","817093a38373b3c362d7d4d551d6d8dad991a1b1c1d1e1f2f3f4f5f6f7f8f943325465763130899a79695849392918171615141312118595a5b63435363757779897b7b8b9f1d319b5"],[2,"across2","g1f1e1d1c1b1a191817161514131211107172737475767778797a7b7c7d7e7f7g9f9e9d9c9b9a9998979695949392919g5f5e5d5c5b5a595857565554535251503132333435363738393a3b3c3d3e3f3"],[2,"halves","01112131415161718191a1b1c1d1e1f1g3f3e3d3c3b3a393837363534333231305152535455565758595a5b5c5d5e5f59a999897b6b7b8b9dad9d8d7f6f7f8f95a597677787936"],[2,"arrow0","405162738493a2b12132435465768796a5b4c3d2e1f002132435465768798a99a8b7c6d5e4f3162738495abac9d8e7f6g5eaf9"],[1,"arrow1","09182736455463728192a3b4c5d6e7f839485766758495a6b7c8d9ea5a69788798a9152433425160a0b1c2d3e4f5g6d0e1f2"],[1,"slant3/","f1e2d3c4b5a69788796ad0c1b2a3948576675849g3f4e5d6c7b8a991827364554637281970615243342516f7e8d9ca"],[1,"slant3\\","112233445566778899aa30415263748596a7b8c903142536475869718293a4b5c6d7e8f91728394a90a1b2c3d4e5f6"],[1,"across3","g1f1e1d1c1b1a191817161514131211104142434445464748494a4b4c4d4e4f4g7f7e7d7c7b7a7978777675747372717"],[0,"slant4/","f1e2d3c4b5a69788796ac0b1a2938475665748397162534435261708g4f5e6d7c8b9"],[0,"slant4\\","60718293a4b5c6d7e8f931425364758697a8b9ca0213243546576879b1c2d3e4f5g6"],[0,"down2","8a89888786858483828160616263646566676869a0a1a2a3a4a5a6a7a8a9"],[0,"down3","8a89888786858483828150515253545556575859b0b1b2b3b4b5b6b7b8b9"],[0,"road","708160616282838485868788896a8aa0a1a2a3a4a5a6a7a8a9aa"]],[[2,"plan","81708393b3a37362c3d5d7d451d6d8dad991a1b1c1d1e1f2f3f4f5f6f7f8f9433254657631309a8979695849392918171615141312118595a5b63435363757779897b7b8b9f1d319b5"],[2,"across2","g1f1e1d1c1b1a191817161514131211107172737475767778797a7b7c7d7e7f7g9f9e9d9c9b9a9998979695949392919g5f5e5d5c5b5a595857565554535251503132333435363738393a3b3c3d3e3f3"],[2,"halves","01112131415161718191a1b1c1d1e1f19a999897g3f3e3d3c3b3a393837363534333231305152535455565758595a5b5c5d5e5f5b6b7b8b9dad9d8d7f6f7f8f95a597677787936"],[2,"arrow0","405162738493a2b12132435465768796a5b4c3d2e1f002132435465768798a99a8b7c6d5e4f3162738495abac9d8e7f6g5eaf9"],[1,"arrow1","09182736455463728192a3b4c5d6e7f839485766758495a6b7c8d9ea5a69788798a9152433425160a0b1c2d3e4f5g6d0e1f2"],[1,"slant3/","f1e2d3c4b5a69788796ad0c1b2a3948576675849g3f4e5d6c7b8a991827364554637281970615243342516f7e8d9ca"],[1,"slant3\\","112233445566778899aa30415263748596a7b8c903142536475869718293a4b5c6d7e8f91728394a90a1b2c3d4e5f6"],[1,"across3","g1f1e1d1c1b1a191817161514131211104142434445464748494a4b4c4d4e4f4g7f7e7d7c7b7a7978777675747372717"],[0,"slant4/","f1e2d3c4b5a69788796ac0b1a2938475665748397162534435261708g4f5e6d7c8b9"],[0,"slant4\\","60718293a4b5c6d7e8f931425364758697a8b9ca0213243546576879b1c2d3e4f5g6"],[0,"down2","8a89888786858483828160616263646566676869a0a1a2"],[0,"down3","8a89888786858483828150515253545556575859"],[0,"road","70819160616282838485868788896a8aa3b0b2a5a7a9"]],[[2,"plan","7a8a99a9b8c9d9e9f8f7f6f5f4f3f2f1d0d1d2d3d4d5d6d7b7b6b5b4b3b2b190819293949596977161514131211278796776757463131425161718293949595747373545555343331119f9"],[2,"arrow1","5968778697a8b9ca1a2938475665748394a5b6c7d8e9172635445362718091a2b3c4d5e6f7g8051423324150b0c1d2e3f41120e0f1g2"],[2,"slant3\\","112233445566778899aa30415263748596a7b8c9718293a4b5c6d7e8f9ga0314253647586990a1b2c3d4e5f61728394ad1e2f3g4"],[2,"across2","g7f7e7d7c7b7a797877767574737271709192939495969798999a9b9c9d9e9f905152535455565758595a5b5c5d5e5f5g3f3e3d3c3b3a393837363534333231301112131415161718191a1b1c1d1e1f1"],[2,"halves","aaa903132333435363738393a3b3c3d3e3f3g1f1e1d1c1b1a1918171615141312111g5f5e5d5c5b5a5958575655545352515g66a696867464748492a29282786878889c6"],[1,"halvesdown","g7f7e7d7c7b7a797877767574737271709192939495969798999a9b9c9d9e9f97071727374959493929115145554d5d434b4f4"],[1,"arrow0","405162738493a2b12132435465768796a5b4c3d2e1f002132435465768798a99a8b7c6d5e4f3162738495abac9d8e7f6g5eaf9"],[1,"across3","g7f7e7d7c7b7a797877767574737271704142434445464748494a4b4c4d4e4f4g1f1e1d1c1b1a1918171615141312111"],[0,"slant4\\","112233445566778899aa405162738495a6b7c8d991a2b3c4d5e6f7g8041526374859c0d1e2f3"],[1,"slant3/","a0918273645546372819c1b2a39485766758493a61524334251607f1e2d3c4b5a6978879f4e5d6c7b8a99a40312213g6f7e8d9"],[1,"down2","9a999897969594939291f0f1f2f3f4f5f6f7f8f9b0b1b2b3b4b5b6b7b8b9dad9d8d7d6d5d4d3d2d170717273747576777879"],[0,"slant4/","f1e2d3c4b5a69788796ac0b1a2938475665748397162534435261708g4f5e6d7c8b9f9ea"],[0,"down3","aaa9a8a7a6a5a4a3a2a1d0d1d2d3d4d5d6d7d8d970717273747576777879"],[0,"rings","21314151617191a1b1c1d1e1f1f2f3f4f5f6f7f8f9e9d9c9b9a999897969594939291933537357373635"],[0,"road","8081a0a182a283a384a485a586a687a788a889a98af5f6g5g7e6e7f8d7d8c8c9dac3c5d4e3g3"]],[[2,"plan","b1d1e0c1a19181716151413203142535445363738393a3b3c3d3e3f221g4f5e5d5c5b5a5958575665747371617182939495969788797a7b7c7d7f6f7f8e9d9c9b9a99919f9655613"],[2,"arrow0","5061728392a131425364758695a4b3c2d1e001122334455667788998a7b6c5d4e3f20718293adae9f8"],[1,"down2","707172737475767778791a191817161514131211b0b1b2b3b4b5b6b7b8b9dad9d8d7d6d5d4d3d2d1f0f1f2f3f4f5f6f7f8f9303132333435363738395a5958575655545352519a999897969594939291"],[1,"slant3/","a0918273645546372819c1b2a39485766758493ag0f1e2d3c4b5a6978879f4e5d6c7b8a99a6152433425160740312213g6f7e8d9"],[1,"slant3\\","60718293a4b5c6d7e8f9415263748596a7b8c9da001122334455667788991425364758697aa1b2c3d4e5f6g7c0d1e2f306172839"],[1,"across2","g1f1e1d1c1b1a191817161514131211103132333435363738393a3b3c3d3e3f3g5f5e5d5c5b5a59585756555453525150717"],[1,"halves","g1f1e1d1c1b1a191817161514131211103132333435363738393a3b3c3d3e3f3g5f5e5d5c5b5a59585756555453525153676b6f617"],[1,"across3","g1f1e1d1c1b1a191817161514131211104142434445464748494a4b4c4d4e4f4g7f7e7d7c7b7a7978777675747372717"],[0,"down3","707172737475767778794a49484746454443424110111213141516171819d0d1d2d3d4d5d6d7d8d9aaa9a8a7a6a5a4a3a2a1"],[0,"slant4/","a0918273645546372819d1c2b3a495867768594ag2f3e4d5c6b7a8995142332415062011f7e8d9ca"],[0,"slant4\\","60718293a4b5c6d7e8f931425364758697a8b9ca02132435465768791728394ab1c2d3e4f5g6e0f1"],[0,"rings","1413121121314151617191a1b1c1d1e1f1f2f3f4f5f6f7171615"],[0,"road","71808150724163325423243545141526360507279192a2b0a3b3c1b4c4d2c5d5e3d6e6f4e7f7g5"],[0,"pillars","71515333151791b1b3d3f5f773311393d1f311f1"]],[[2,"plan","9a8a7969584939291817161514131211303132333435363757565554535251708172737475767791a1b1c1d1e1f29899a7969594a3f3f4e5f6f7f8e9d9c9b9b7c7d7d5c5b5b3c3d3f1f919"],[2,"arrow1","4a5968778697a8b92938475665748394a5b6c7d8e9fa08172635445362718091a2b3c4d5e6f71423324150b0c1d2e3f4g5021120e0f1"],[2,"slant3/","f1e2d3c4b5a69788796ad0c1b2a39485766758499182736455463728190ag3f4e5d6c7b8a97061524334251631221304f7e8d9ca"],[2,"across2","07172737475767778797a7b7c7d7e7f7g9f9e9d9c9b9a9998979695949392919g5f5e5d5c5b5a595857565554535251503132333435363738393a3b3c3d3e3f3g1f1e1d1c1b1a1918171615141312111"],[1,"halves","5a595857g5f5e5d5c5b5a59585756555453525153637383903132333435363738393a3b3c3d3e3f3g1f1e1d1c1b1a19181716151413121111a191817767778799a9998b6f6"],[1,"halvesdown","07172737475767778797a7b7c7d7e7f7g9f9e9d9c9b9a9998979695949392919b0b1b2b3b495949392917071727415145554d5d434f4"],[1,"arrow0","02132435465768798a99a8b7c6d5e4f32132435465768796a5b4c3d2e1f0405162738493a2b1162738495abac9d8e7f6g508192aeaf9"],[1,"across3","07172737475767778797a7b7c7d7e7f7g4f4e4d4c4b4a494847464544434241401112131415161718191a1b1c1d1e1f1"],[0,"slant4/","f1e2d3c4b5a69788796ac0b1a293847566574839716253443526170840312213g4f5e6d7c8b9"],[1,"slant3\\","60718293a4b5c6d7e8f9415263748596a7b8c9daa1b2c3d4e5f6g71122334455667788991425364758697a06172839c0d1e2f3"],[1,"down2","7a79787776757473727110111213141516171819505152535455565758593a39383736353433323190919293949596979899"],[1,"sides","7a79787776757473727110111213141516171819505152535455565758593a39383736353433323193a397a7a1a5a9"],[0,"down3","7a797877767574737271404142434445464748491a191817161514131211a0a1a2a3a4a5a6a7a8a9"],[0,"slant4\\","60718293a4b5c6d7e8f931425364758697a8b9ca1728394a0213243546576879b1c2d3e4f5g6"],[0,"rings","1413121121314151617191f2f3f4f5f6f7f8f9e9d9c9b9a999897969594939291918171615"],[0,"road","0507151618262737383a48495969898a60618081628263836484658566866787880323344543"]],[[2,"plan","g4d4e3f2d5d6d7d8dad9f5f6f7f8f9f1d0d1c2b3b4b5b6b7b8b99081727377757476789a9998979695949361795a59585756555453323334313051"],[2,"arrow0","61728392a1b02031425364758695a4b3c2d1122334455667788998a7b6c5d4e3f2g10415263748596aaab9c8d7e6f518293adae9f8g7"],[2,"slant3/","a0918273645546372819c1b2a39485766758493ag0f1e2d3c4b5a6978879f4e5d6c7b8a99a6152433425160740312213g6f7e8d9"],[1,"down2","90919293949596979899bab9b8b7b6b5b4b3b2b1d0d1d2d3d4d5d6d7d8d9faf9f8f7f6f5f4f3f2f17a797877767574737271"],[1,"across2","g3f3e3d3c3b3a393837363534333231301112131415161718191a1b1c1d1e1f105152535455565758595a5b5c5d5e5f5g7f7"],[1,"across3","g4f4e4d4c4b4a494847464544434241401112131415161718191a1b1c1d1e1f107172737475767778797a7b7c7d7e7f7"],[1,"halves","g3f3e3d3c3b3a393837363534333231301112131415161718191a1b1c1d1e1f105152535455565758595a5b5c5d5e5f53676b6f6f7"],[0,"down3","a0a1a2a3a4a5a6a7a8a9dad9d8d7d6d5d4d3d2d17a797877767574737271"],[0,"road","808191a092a2b0a3b3b4c4c5d5e4d6e6f4f5e7f7g56163748596a7b8c9e9g9"]],[],[[2,"plan","04342312353637383a39151617181911303142535455565758597081929397959496987a79787776757473a199bab9b8b7b6b5b4b3d2d3d4d1d0b1"],[2,"arrow0","5061728392a131425364758695a4b3c2d1e001122334455667788998a7b6c5d4e3f215263748596aaab9c8d7e6f5g40718293adae9f8"],[2,"slant3\\","60718293a4b5c6d7e8f9415263748596a7b8c9da001122334455667788991425364758697aa1b2c3d4e5f6g706172839c0d1e2f3"],[1,"down2","707172737475767778791a191817161514131211303132333435363738395a5958575655545352519a999897969594939291"],[1,"sides","707172737475767778791a191817161514131211303132333435363738395a59585756555453525193a397a7a1a5a9"],[1,"across2","03132333435363738393a3b3c3d3e3f3g1f1e1d1c1b1a1918171615141312111g5f5e5d5c5b5a59585756555453525150717"],[1,"across3","04142434445464748494a4b4c4d4e4f4g1f1e1d1c1b1a1918171615141312111g7f7e7d7c7b7a7978777675747372717"],[1,"halves","03132333435363738393a3b3c3d3e3f3g1f1e1d1c1b1a1918171615141312111g5f5e5d5c5b5a59585756555453525153676b6f617"],[0,"down3","707172737475767778794a49484746454443424110111213141516171819aaa9a8a7a6a5a4a3a2a1"],[0,"road","607180815062725363445424354514152636050727a1a39485766758092949"]]] };
  function natures(S) {
    if (!S.rules.odd || !M.odd) return null;
    let r = Math.abs(Math.floor(S.o.seed) * 48271 + 11) % 2147483647 || 7; const die = n => { r = r * 48271 % 2147483647; return Math.floor(r / 2147483647 * n); }, u = () => die(1000) / 1000; for (let i = 0; i < 4; i++) die(2); // a few turns first, so that seeds close to each other part ways
    const seats = SLOTS.map((_, i) => i).filter(i => i !== M.odd.keep), able = seats.filter(i => !S.P[i].human), used = new Set(), soft = new Set(), pick = t => { const free = able.filter(i => !used.has(i)), far = t ? free : free.filter(i => !soft.has(i % 3)), l = far.length ? far : free, i = l[die(l.length)]; used.add(i); if (!t) soft.add(i % 3); return i; }; // never two weak ones in the same column, where everything they let past would fall on whoever stands below; // the weak and the strong are computers: a draw on a person's seat would be wasted
    const N = SLOTS.map(() => null), kinds = MAZES[M.plan || M.base || mapId] || [];
    for (const i of seats) N[i] = { m: 1, tier: 1, h: '', fav: [1, 2, 4][die(3)], fin: die(3), plan: 0, cut: .85 + u() * .15 };
    // What shows in a match is who earns how much, and the shape of the maze; the other habits barely move a kill. So five seats
    // earn clearly less or more than the rest, and nobody builds half a maze or forgets the fliers any more.
    for (const [t, m] of able.length >= 5 ? [[0,0.75],[0,0.75],[0,0.85],[2,1.25],[2,1.4]] : able.length >= 3 ? [[0,0.75],[0,0.85],[2,1.35]] : []) { const n = N[pick(t)]; n.tier = t; n.m = m; }
    // Its way of building, and a maze of a kind nobody else in this match has. Seats with the fewest kinds left choose first.
    const cells = t => t.map(([x, y]) => y * 17 + x), turn = c => c.map(q => q - 2 * (q % 17) + 16), near = (a, b) => { const q = new Set(b); let n = 0; for (const c of a) if (q.has(c)) n++; return n / (a.length + b.length - n); };
    const like = (a, b) => Math.max(near(a, b), near(a, turn(b)), near(a.slice(0, 28), b.slice(0, 28)), near(a.slice(0, 28), turn(b.slice(0, 28))));
    const pool = i => [...(kinds[i] || []).filter(k => k[0] === N[i].tier).map(k => ({ kind: k[1], maze: k[2], c: cells(k[2].match(/../g).map(q => [parseInt(q[0], 36), parseInt(q[1], 36)])) }))];
    const pools = SLOTS.map((_, i) => N[i] && kinds[i] ? pool(i) : []), built = [], sort = k => k.kind.replace(/[0-9]/g, m => k.kind.startsWith('arrow') ? m : ''), worst = k => built.reduce((a, b) => Math.max(a, sort(k) === sort(b) && k.kind !== 'plan' ? 1 : like(k.c, b.c)), 0); // rows of the same slant look alike however far apart they stand
    for (const i of seats) { const n = N[i], w = WAYS[n.tier]; for (const k of ['tall', 'th', 'base', 'aa']) n[k] = w[k] * (.85 + u() * .3); n.like = w.like; n.keen = w.fav; }
    // Whoever has the fewest mazes left that look like none already taken goes next and draws one of them. If somebody
    // ends up with a look-alike, the draw starts over, twelve times at most, and the draw with the least alike pair counts.
    let best = null;
    for (let n = 0; n < 12 && !(best && best.w < 0.45); n++) {
      const todo = able.filter(i => pools[i].length), got = []; let w = 0; built.length = 0;
      while (todo.length) {
        const free = todo.map(i => pools[i].map(k => [worst(k), k])), ok = free.map(l => l.filter(q => q[0] < 0.45)); let j = 0; ok.forEach((l, q) => { if (l.length < ok[j].length) j = q; });
        const [v, k] = ok[j].length ? ok[j][die(ok[j].length)] : free[j].reduce((a, b) => b[0] < a[0] ? b : a); w = Math.max(w, v); got.push([todo[j], k]); built.push(k); todo.splice(j, 1);
      }
      if (!best || w < best.w) best = { w, got };
    }
    if (best) for (const [i, k] of best.got) { N[i].kind = k.kind; N[i].maze = k.maze; }
    return N;
  }
  // The maze a computer with a nature builds: one of the area's other mazes, or half of it.
  function mazeOf(i, n) {
    const key = i + ',' + (n.kind || n.plan) + ',' + n.cut, kept = M.alts ||= {}; if (kept[key]) return kept[key];
    const a = n.maze, s = SLOTS[i], all = a ? a.match(/../g).map(q => [s.x + parseInt(q[0], 36), s.y + parseInt(q[1], 36)]) : PLANS[i];
    return kept[key] = all.slice(0, Math.floor(all.length * n.cut));
  }

  function think(S, p) {
    const mine = S.towers.filter(t => t.o === p.id), n = mine.length, tw = FACTIONS[p.fac].towers, cnt = [0, 0, 0, 0, 0]; for (const t of mine) cnt[t.k]++;
    const s = SLOTS[p.id], L = S.level, N = S.cast && S.cast[p.id], plan = N ? mazeOf(p.id, N) : PLANS[p.id], lazy = N && N.h === 'air' && L < len(S), pick = t => N && N.fin ? N.fin - 1 : t.id % 2; let near = null;
    // How well a tower does against the next four levels, so computers prepare for what is coming.
    const fits = T => { let v = 0; for (let l = L + 1; l <= Math.min(len(S), L + 4); l++) { const c = levelInfo(S, l).k; v += CREEPS[c].air ? T.air ? versus(T, c) * (T.am || 1) : 0 : versus(T, c); } return .4 + v / 4; };
    // How much of the creeps' walk through this area a tower stands beside. Strong towers and upgrades go where that is highest.
    const seen = t => { near ||= (routes(S.grid) || []).flat().filter(([x, y]) => { const r = room(x, y); return r === p.id || r === SLOTS.length && !!M.halves?.[p.id]; }); let n = 0; for (const [x, y] of near) if (Math.abs(x - t.x) < 3 && Math.abs(y - t.y) < 3) n++; return n; };
    const fit = (k, t) => { const T = tw[k]; if (T.fx === 'roll') return lane(S, t.x, t.y)[4]; if (T.echo) { const e = echoes(ways ||= walked(S), t.x, t.y); return e[0] * 3 + e[1]; } return seen(t); }; let ways = null;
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
    const q = Math.max(0, up - 8), like = k => N ? k === N.fav ? N.keen : N.like : 1, want = [0, Math.min(q / 8 * like(1), tw[1].most || 99), q / 6 * like(2), lazy ? up / 45 : (up / (tw[0].fx === 'grind' ? 7 : 11) + (L > 1 ? 1 : 0)) * (N ? N.aa : 1), L > 7 ? q / 7 * like(4) : 0];
    let k = 0; if (up >= 8) for (const i of [3, ...[4, 2, 1].sort((a, b) => fits(tw[b]) - fits(tw[a]))]) if (cnt[i] < Math.floor(want[i])) { k = i; break; }
    if (!k && tw[0].fx === 'grind' && up >= 4 && cnt[2] < 2) k = 2; // walls that only grind need help before the maze is long
    if (k) {
      if (p.gold < tw[k].cost) return;
      const c = S.towers.filter(t => t.o === p.id && t.k === 0 && t.lv < 3).map(t => [k === 3 ? -sky(t) : fit(k, t), t]).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id).map(a => a[1]); // anti-air goes under the fliers' lines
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
      if (S.level && S.next > CLEAR + 1 && !S.creeps.length && !S.queue.length) { const cut = Math.floor(S.next - CLEAR); S.next -= cut; S.cut = (S.cut || 0) + cut; for (const p of S.P) pay(S, p.id, Math.round(cut * hurry(S, S.level + 1)), 1); }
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
    for (const p of S.P) for (let j = cutters(S, p.id); j--;) if (!trip(S, p.id, j)) { const n = BASE[p.base].load; p.wood += n; pay(S, p.id, n, 2); fx(S, { f: 'wood', x: BASES[p.id][0] + 1, y: BASES[p.id][1], o: owner(S, p.id), g: n, l: 1.1, m: 1.1 }); }
    // A computer that stands in for a person on a map made for people earns more (house rule 'mate'): whatever came in since it was
    // last looked at is topped up. A computer builds far worse than a person, and with a person's income it left its own side all but empty.
    // An uneven computer (house rule 'odd') keeps more or less of what comes in, the same way.
    const aid = M.aid && S.rules.mate ? M.aid : 0;
    for (const p of S.P) if (p.ai) { const m = p.human ? 0 : aid && (!M.aidTo || M.aidTo.includes(p.id)) && aid || S.cast && S.cast[p.id] && S.cast[p.id].m !== 1 && S.cast[p.id].m; if (m) { if (p.gold > p.ai.g) p.gold += (p.gold - p.ai.g) * (m - 1); p.ai.g = p.gold; } p.ai.cd -= dt; if (p.ai.cd <= 0) { p.ai.cd = .8 + rnd(S) * .8; think(S, p); if (m) p.ai.g = p.gold; } }
    const byId = new Map(), born = []; let grave = 0;
    for (const c of S.creeps) {
      const s = CREEPS[c.k]; byId.set(c.id, c); c.px = c.x; c.py = c.y;
      if (c.pt > 0) { c.pt -= dt; const d = c.po * dt * (c.sh > 0 ? 1 + (c.sa || .25) : 1); S.P[c.by].dealt += Math.min(d, Math.max(0, c.hp)); c.hp -= d; }
      c.sl -= dt; c.sh -= dt; c.fi -= dt;
      if (s.heal) { c.w += dt; if (c.w > 2) { c.w = 0; for (const q of S.creeps) if (q.hp > 0 && !(q.hw > S.t) && Math.hypot(q.x - c.x, q.y - c.y) < 2) { q.hw = S.t + 1.95; if ((q.hl || 0) < HEALS) { const h = Math.min(q.mx * .025, q.mx - q.hp); q.hl = (q.hl || 0) + h / q.mx; q.hp += h; } } fx(S, { f: 'heal', x: c.x, y: c.y, r: 2, l: .5, m: .5 }); } }
      if (s.boss && S.rules.trick && !c.part) {
        const T = trick(c.k); c.w += dt; if (T.roar && c.w > ROAR.every) { c.w = 0; let n = 0; for (const t of S.towers) if (Math.hypot(t.x - c.x, t.y - c.y) <= ROAR.r) { t.cd = Math.max(t.cd, 0) + ROAR.stun; t.zz = S.t + ROAR.stun; n++; } fx(S, { f: 'roar', x: c.x, y: c.y, r: ROAR.r, n, l: .8, m: .8 }, 1); }
        if (T.regen && c.hp > 0 && c.hp < c.mx && !(c.pt > 0) && !(c.nh > S.t) && !(c.hr >= MEND)) { const h = Math.min(c.mx - c.hp, c.mx * T.regen * dt); c.hr = (c.hr || 0) + h / c.mx; c.hp += h; } // the troll heals, unless it is poisoned or was just hit with fire or poison, and never more than MEND of its health in its whole life
        if (T.calls && c.hp > 0 && (c.cl || 0) < T.calls && c.hp < c.mx * (1 - ((c.cl || 0) + 1) / (T.calls + 1))) { // the Winter King calls his guard at three quarters, half and a quarter of his health
          c.cl = (c.cl || 0) + 1; const g = levelInfo(S, len(S) - 2); for (let i = 0; i < 5; i++) born.push({ ...c, tr: [], br: [], bk: 0, id: S.nid++, k: g.k, hp: g.hp * .45, mx: g.hp * .45, b: 0, part: 1, w: 0, cl: 0, ck: 0, ho: null, ho2: null, sl: 0, sf: 0, po: 0, pt: 0, sh: 0, fz: .3 + i * .22, fi: 0, lf: 1 }); fx(S, { f: 'guard', x: c.x, y: c.y, l: 1.2, m: 1.2 }, 1); }
      }
      if (c.fz > 0) { c.fz -= dt; continue; }
      if (c.gd > 0) { c.gd -= dt; continue; }
      if (c.bk > 0 && (c.bk -= dt) <= 0) { c.bk = 0; const n = next(S.D[c.f], S.grid, c.cx, c.cy); c.nx = n[0]; c.ny = n[1]; } // turns round again at once, just as refresh() would have it: a friend who loads the match here must see the same
      let step = s.sp * (c.fast || 1) * (c.sl > 0 && !s.free ? 1 - c.sf : 1) * dt;
      if (s.air) { const lane = LANES[c.ln]; let to = lane[c.wp], dx = to[0] - c.x, dy = to[1] - c.y, l = Math.hypot(dx, dy); c.rem = l; for (let i = c.wp; i < lane.length - 1; i++) c.rem += Math.hypot(lane[i + 1][0] - lane[i][0], lane[i + 1][1] - lane[i][1]); if (l <= step + (c.wp < lane.length - 1 ? .35 : 0)) { if (c.wp === lane.length - 1) c.out = 1; else c.wp++; } else { c.x += dx / l * step; c.y += dy / l * step; } }
      else {
        while (step > 0) {
          const dx = c.nx - c.x, dy = c.ny - c.y, l = Math.hypot(dx, dy);
          if (l > step) { c.x += dx / l * step; c.y += dy / l * step; break; }
          c.x = c.cx = c.nx; c.y = c.cy = c.ny; step -= l;
          if (c.cx === EXIT[0] && c.cy === EXIT[1]) { c.out = 1; break; }
          if (c.bk > 0) { const q = c.tr.pop(); if (q != null && S.grid[q] === 0) { c.nx = q % W; c.ny = (q - c.nx) / W; continue; } c.bk = 0; c.tr = []; } // on its way back from a drawbridge
          if (S.brg) { (c.tr ||= []).push(c.cy * W + c.cx); if (c.tr.length > 24) c.tr.shift(); }
          const n = next(S.D[c.f], S.grid, c.cx, c.cy); c.nx = n[0]; c.ny = n[1];
        }
        c.rem = S.D[c.f][c.ny * W + c.nx] + Math.hypot(c.nx - c.x, c.ny - c.y);
      }
      const r = room(Math.round(c.x), Math.round(c.y)); if (r >= 0 && r !== c.at && !(c.bk > 0)) { if (S.P[c.at] && !c.ug) { S.P[c.at].passed++; if (r < S.P.length && owner(S, r) !== owner(S, c.at)) c.lk = 1; } if (c.ug && r === M.shell) { c.ug = 0; fx(S, { f: 'shell', x: c.x, y: c.y, l: .8, m: .8 }); } c.at = r; c.hop = (c.hop || 0) + 1; } // lk: somebody else let it through
    }
    if (S.creeps.length) for (const t of S.towers) { t.cd -= dt; if (t.cd <= 0) { const T = typ(S, t); t.cd = fire(S, t, T) ? T.cd : .1 + (t.id % 5) * .01; } }
    if (S.brg) for (const t of S.towers) if (t.sh > S.t) { const T = typ(S, t); for (const c of S.creeps) if (turns(c, t, T)) { // a shut drawbridge turns back whatever reaches it
      (c.br ||= []).push(t.id); hurt(S, c, power(T, t.lv) * (1 + boost(S, t)), T, t); c.bk = (t.sh - S.t) * (CREEPS[c.k].boss ? .5 : 1); const at = c.cy * W + c.cx; if (c.tr[c.tr.length - 1] === at) c.tr.pop(); c.nx = c.cx; c.ny = c.cy; } }
    S.shots = S.shots.filter(s => {
      if (s.v) { // a rolling stone
        const t = S.towers.find(t => t.id === s.t) || { o: s.o, lv: 1, b: 0, dealt: 0 }, T0 = FACTIONS[S.P[s.o].fac].towers[s.k], T = s.f != null && T0.fin ? final(T0, s.f) : T0, l = Math.min(s.g, 8 * dt);
        s.x += s.v[0] * l; s.y += s.v[1] * l; s.g -= l;
        for (const c of S.creeps) if (c.hp > 0 && !c.ug && !s.h.includes(c.id) && !aloft(c) && Math.abs(c.x - s.x) <= .75 && Math.abs(c.y - s.y) <= .75) { s.h.push(c.id); hurt(S, c, s.d, T, t); }
        if (s.g > 1e-6) return true; if (!T.back || s.z) return false; s.z = 1; s.g = s.n; s.v = [-s.v[0], -s.v[1]]; s.h = []; return true;
      }
      const c = byId.get(s.to); if (c && c.hp > 0) { s.a = c.x; s.b = c.y; }
      const dx = s.a - s.x, dy = s.b - s.y, l = Math.hypot(dx, dy), F = S.P[s.o].fac, T0 = FACTIONS[F].towers[s.k], T = s.f != null && T0.fin ? final(T0, s.f) : T0, v = (T.fx === 'lob' ? 7 : 11) * dt; // what lands is what the tower had become when it fired
      if (l > v) { s.x += dx / l * v; s.y += dy / l * v; return true; }
      const t = S.towers.find(t => t.id === s.t) || { o: s.o, lv: 1, b: 0, dealt: 0 };
      if (T.splash) { area(S, s.a, s.b, T.splash, s.d, T, t); fx(S, { f: 'boom', F, k: s.k, x: s.a, y: s.b, r: T.splash, l: .3, m: .3 }); }
      else if (c && c.hp > 0) hurt(S, c, s.d, T, t);
      return false;
    });
    S.creeps = S.creeps.filter(c => {
      if (c.hp <= 0) {
        if (CREEPS[c.k].boss && !c.part) {
          if (S.rules.grave && c.l < len(S)) { S.graves.push([Math.round(c.x), Math.round(c.y)]); grave = 1; fx(S, { f: 'grave', x: Math.round(c.x), y: Math.round(c.y), l: 3, m: 3 }, 1); }
          const n = S.rules.trick ? trick(c.k).parts || 0 : 0; // the colossus breaks into smaller, faster ones that walk on from where it fell
          for (let i = 0; i < n; i++) born.push({ ...c, tr: [], br: [], bk: 0, id: S.nid++, hp: c.mx * .12, mx: c.mx * .12, b: 0, part: 1, sz: .62, fast: 1.2, lf: 1, w: 0, ck: 0, ho: null, ho2: null, sl: 0, sf: 0, po: 0, pt: 0, sh: 0, fz: .25 + i * .3, fi: 0 });
        }
        // Half the bounty goes to whoever landed the kill, half is split across the team.
        // Where the map says so (fade), a kill pays in full in the first area a creep walks into and less in each one after: letting it through costs gold.
        const k = purse(S, c.by), b = c.b * (M.fade ? Math.max(.25, 1 - M.fade * (c.hop || 0)) : 1); k.kills++; if (c.lk) k.saves++; const here = M.shared && ROOMS[room(Math.round(c.x), Math.round(c.y))] === M.shared, twice = here && M.shared.twice ? b : 0, team = here && M.shared.split ? S.P.filter(p => p.human && owner(S, p.id) === p.id) : [];
        if (team.length > 1) for (const p of team) { p.gold += b / 2 / team.length; got(p, 0, b / 2 / team.length); } else { k.gold += b / 2 + twice; got(k, 0, b / 2 + twice); } // the killer's half. In a shared room it is split between the players, or doubled, as the map says
        for (const p of S.P) pay(S, p.id, b / 2 / S.P.length, 0);
        fx(S, { f: 'die', x: c.x, y: c.y, o: k.id, g: Math.max(1, Math.round(b / 2 / Math.max(1, team.length) + b / 2 / S.P.length + twice)), l: .7, m: .7, air: CREEPS[c.k].air ? 1 : 0, k: c.k, vx: c.x - c.px, vy: c.y - c.py }); downed(S, c); return false;
      }
      if (c.out) { const n = c.lf || CREEPS[c.k].life || 1; S.lives = Math.max(0, S.lives - n); S.leaks++; const r = S.lost[c.l] ||= { k: c.k, n: 0, lives: 0 }; r.n++; r.lives += n; S.last = c.k; if (S.P[c.at]) S.P[c.at].passed++; fx(S, { f: 'leak', x: EXIT[0], y: EXIT[1], g: n, l: 1, m: 1 }); downed(S, c); return false; }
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
    if (c.a === 'leave') { p.human = false; p.ai = { cd: GRACE }; p.left = i + 1; if (S.vote) S.vote = S.vote.filter(j => j !== i); // the computer waits a while before it builds, in case the player comes straight back
      if (!p.human) for (const q of S.P) if (q.lord === i) { q.lord = null; q.ai = { cd: GRACE }; q.left = i + 1; } // what a leaving player bought goes back to the computers
      share(S);      return ''; }
    if (c.a === 'clean') { if (!p.may || S.t > p.may[1]) return 'Too late for that'; clear(S, p, S.P.map(q => q.id).filter(j => owner(S, j) === i), p.may[0], c.f); p.may = null; return ''; }
    if (c.a === 'back') { const l = (p.sold || []).filter(r => S.t - r.at <= BACK); p.sold = null; if (!l.length) return 'Too late for that'; let e = '', n = 0;
      for (const r of l) { const o = S.P[r.t.o]; if (!o || !runs(S, r.t.o, i)) continue; if (p.gold < r.g) { e = 'Not enough gold'; continue; } const w = why(S, p, r.t.x, r.t.y); if (w) { e = w; continue; } p.gold -= r.g; o.worth += r.t.spent; S.towers.push(r.t); S.grid[r.t.y * W + r.t.x] = r.t.id; n++; }
      if (n) refresh(S); return n ? '' : e || 'Too late for that'; }
    if (c.a === 'buy') return int(c.to, S.P.length) ? buy(S, p, c.to) : 'No such area';
    if (c.a === 'build') return int(c.k, 5) && int(c.x, W) && int(c.y, H) ? build(S, p, c.k, c.x, c.y) : 'Not a tile';
    if (c.a === 'town') return c.to === p.base ? improve(S, p) : 'Already upgraded'; // names the level it upgrades from, so a double click buys one
    if (c.a === 'call') { if (S.level >= len(S)) return 'That was the last level'; const live = S.creeps.length || S.queue.length, n = locked(S); if (live && n) return `Beat level ${n} first: one early call at a time`; if (c.l != null && c.l !== S.level + 1) return 'That level has begun'; // a press that arrives late must not count for the level after
      // House rule 'vote': with several people the first press opens a vote (S.vote: the seats that pressed, the asker first), and the level starts when enough have.
      const need = votes(S); if (need > 1 || S.vote) { const v = S.vote ||= []; if (!v.includes(i)) v.push(i); else if (v.length < need) return 'You have asked already'; if (v.length < need) return ''; i = v[0]; }
      if (S.level) S.early.push([S.level + 1, i, Math.ceil(Math.max(0, S.next))]); call(S); if (live) S.hot = S.level; return ''; } // who called what early, and the seconds skipped
    if (c.a === 'give') { const q = int(c.to, S.P.length) && !common(S, c.to) && owner(S, c.to) !== i && purse(S, c.to); return q && give(S, p, q, 50) ? '' : 'No gold to give'; }
    const t = S.towers.find(t => t.id === c.id); if (!t) return 'That tower is gone'; if (!runs(S, t.o, i)) return 'That tower belongs to ' + SLOTS[t.o].n;
    if (c.a === 'up') return upgrade(S, p, t, c.f); if (c.a === 'sell') { sell(S, t); return ''; } if (c.a === 'aim' && typ(S, t).fx === 'roll') { const l = lanes(S, t.x, t.y), i = l.findIndex(o => o.slice(0, 4).join() === String((t.rl || []).slice(0, 4))); if (!l.length) return 'No lane beside it'; t.rl = l[(i + 1) % l.length]; t.dir = t.rl.slice(0, 4).join(); return ''; } if (c.a === 'aim') { t.md = (t.md + 1) % 3; return ''; }
    return 'Unknown order';
  }
  const save = S => JSON.stringify(S, (k, v) => k === 'D' || k === 'fx' ? undefined : v);
  function load(txt) { const S = JSON.parse(txt); if (S.v !== V) return null; use(S.map, S.gate); S.fx = []; refresh(S); return S; }
  use('trio');
  return { V, HEALS, RULES, GRAVE, GRAVE_R, trick, len, SEQ, stipend, hurry, gap, power, FRESH, GRACE, RUSH, REACH, WEAK, RESIST, EL, versus, MAXLV, LEVELS, LV, FACTIONS, CREEPS, MAPS, DIFF, use, create, step, exec, build, why, sell, refund, upgrade, upCost, lanes, give, owner, runs, common, price, buyable, room, routes, levelInfo, locked, votes, extra, BASE, trip, cutters, wood, baseCost, boost, call, typ, spot, echo, save, load,
    MEND, get map() { return mapId; }, get W() { return W; }, get H() { return H; }, get SLOTS() { return SLOTS; }, get ROOMS() { return ROOMS; }, get SPAWNS() { return SPAWNS; }, get DOORS() { return DOORS; }, get ROCK() { return ROCK; }, get BASES() { return BASES; }, get EXIT() { return EXIT; }, get PLANS() { return PLANS; }, get LANES() { return LANES; }, get PATHS() { return M.paths; }, get gray() { return M.gated === null; }, layoutFor, natures, ALT, found, get group() { return M.group; }, get prefer() { return M.prefer; } };
})();
if (typeof module !== 'undefined') module.exports = Sim;
