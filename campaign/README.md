# The Last Fire

The solo campaign, not linked from the main game. It runs on its own copy of the engine, so a release of the main game cannot break it.

- `holds.js`: the ten holds of both parts, their waves, maps, words, and the people on the sled. Balance changes go here.
- `camp.js`, `camp.css`: the pass, the sled, the pages between holds, saved progress.
- `story.js`: the people, their faces and every line they say. `scene.js` plays the scenes and the short lines during a hold.
- A finished hold keeps its towers in the saved progress (`Holds.layout`). `worn` weakens what returns at Gray Hold by the length of that maze, `foot` lays old footings (25% off) after a loss, on The King’s Road (Purple Hold) and at The Warden’s Door (Gray Hold).
- Everything else is made from the main game's files: `node campaign/tools/build.js`. Do not edit those copies; add the change to `build.js`, which stops with a message if a new release moved the text it changes.
- `node campaign/tools/balance.js [hold 1-10|all] [easy|normal|hard] [seeds] [leaks per hold]` plays holds without graphics.
