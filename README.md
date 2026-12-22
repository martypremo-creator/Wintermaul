# Rimewall

A cooperative maze tower defense for one player or a few friends. Thirty levels, no player versus player. Computer teammates fill the positions nobody plays. Rimewall is an original game, inspired by the Warcraft 3 maul maps; its name, map, towers, creeps, art and music are its own.

**Play:** https://martypremo-creator.github.io/Wintermaul/ or download the repository and open `index.html`.

**With a friend:** press Play with a friend and send them the link. The two browsers connect directly; the free PeerJS service only introduces them. Keep the host's page open. Press Enter to chat.

Three maps:

- **Two players:** the nine-player idea in three rows. Red holds two gates at the top, a computer holds Yellow in the middle, and Gray is the last line and is paid a bonus every level
- **Side by side:** one gate each, both streams meet in the Crossing, where both players build
- **Nine players:** Red, Blue and Teal hold the three top gates; Yellow splits its leaks between Purple and Orange, which feed Green and Pink; Gray is last and is paid a bonus every level

You build only in your own area, and computers play every position a person does not. You can give a teammate gold, or buy out a computer's area for its towers, its ground and its income.

- Four builders with five towers each, six levels per tower, and a new look at every level
- Bosses come through every gate at once
- Calling a level while creeps are still alive pays bonus gold but makes the new creeps 12% tougher, and more for each level you stack

| File | What it holds |
| --- | --- |
| `sim.js` | Rules, map, tower and creep numbers, computer teammates. Balance changes go here. |
| `art.js` | Every picture, drawn in code |
| `music.js` | The generated score |
| `net.js` | Playing with friends |
| `ui.js` | Drawing, camera, controls, menus, saving |
| `tools/balance.js` | Plays games without graphics: `node tools/balance.js trio normal` |

`vendor/peerjs.min.js` is PeerJS 1.5.5 under the MIT license.
