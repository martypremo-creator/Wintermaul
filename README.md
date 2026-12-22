# Rimewall

A cooperative maze tower defense for one player or a few friends. One shared map, nine color positions, thirty levels, no player versus player. Computer teammates fill the positions nobody plays. Rimewall is an original game, inspired by the Warcraft 3 maul maps; its name, map, towers, creeps, art and music are its own.

**Play:** https://martypremo-creator.github.io/Wintermaul/ or download the repository and open `index.html`.

**With a friend:** press Play with a friend and send them the link. The two browsers connect directly; the free PeerJS service only introduces them. Keep the host's page open.

- Red, Blue and Teal hold the front
- Yellow catches Blue's leaks and splits them between Purple and Orange, which feed Green and Pink
- Purple and Orange also have spawns of their own
- Green and Pink hold the bottom corners and catch what gets past Purple and Orange
- Gray is the last line of defense, has no spawn, and is paid a bonus every level
- You build only in your own area; computer teammates always play the other eight
- Four builders with five towers each, six levels per tower

| File | What it holds |
| --- | --- |
| `sim.js` | Rules, map, tower and creep numbers, computer teammates. Balance changes go here. |
| `art.js` | Every picture, drawn in code |
| `music.js` | The generated score |
| `net.js` | Playing with friends |
| `ui.js` | Drawing, camera, controls, menus, saving |
| `tools/balance.js` | Plays games without graphics: `node tools/balance.js normal` |

`vendor/peerjs.min.js` is PeerJS 1.5.5 under the MIT license.
