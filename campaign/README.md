# The Last Fire

The solo campaign, not linked from the main game. It runs on its own copy of the engine, so a release of the main game cannot break it.

- `holds.js`: the ten holds of both parts, their waves, maps, words, and the people on the sled. Balance changes go here.
- `camp.js`, `camp.css`: the pass, the sled, the pages between holds, saved progress.
- `hero.js`: Joren (part one) and Wren (part two) on the field: how they look at each level, the card in the corner, what a click does. Their rules (`lead`, `strike`) are in `tools/build.js`, their skills in `holds.js`. They hurt creeps by a share of full health; `tough` on a hold makes up for it.
- `story.js`: the people, their faces and every line they say. `scene.js` plays the scenes and the short lines during a hold. `above.js` shows the earlier holds live beside the map.
- The ground of each hold is drawn as text in `YARD` in `holds.js` (`#` rock or trees, `=` water, `~` ice, `_` trodden snow) and painted by `ground.js`. No two holds should be won by the same maze: `turn` is the level at which gate and door swap, `breaks` are levels whose creeps knock towers down. Never start a hold with a maze already standing or with a tower limit (Marty: "i dont think i like this better then mazing myself"). After a change of ground run `node campaign/tools/mazes.js <map id>`, which works out where a computer builds. `was` is the open yard used up to version 7, kept so that old saves open.
- A finished hold keeps its towers in the saved progress (`Holds.layout`). `share` turns the gold in them into up to 3% off the health of everything in each later hold of the same part (half for a hold that fell). `foot` lays old footings (25% off) after a loss, on The King’s Road (Purple Hold) and at The Warden’s Door (Gray Hold). `WEAR=0` in front of `balance.js` plays almost without it.
- Everything else is made from the main game's files: `node campaign/tools/build.js`. Do not edit those copies; add the change to `build.js`, which stops with a message if a new release moved the text it changes.
- `node campaign/tools/balance.js [hold 1-10|all] [easy|normal|hard] [seeds] [leaks per hold]` plays holds without graphics.
