# Rimewall

A single-player, cooperative maze tower defense in the spirit of the original Wintermaul for Warcraft 3. One shared map, nine color positions, thirty levels, no player versus player. Computer teammates fill the positions you don't play. All names and art are original.

**Play:** download the repository and open `index.html` in a browser. There is nothing to install.

- Red, Blue and Teal hold the front
- Yellow catches Blue's leaks and splits them between Purple and Orange, which feed Green and Pink
- Green and Pink hold the bottom corners and have spawns of their own
- Gray is the last line of defense, has no spawn, and is paid a bonus every level
- You build only in your own area; computer teammates always play the other eight
- Four builders with five towers each, six levels per tower

| File | What it holds |
| --- | --- |
| `sim.js` | Rules, map, tower and creep numbers, computer teammates. Balance changes go here. |
| `art.js` | Every picture, drawn in code |
| `music.js` | The generated score |
| `ui.js` | Drawing, camera, controls, menus, saving |
| `tools/balance.js` | Plays games without graphics: `node tools/balance.js normal` |

The first version, a player-versus-player game like Wintermaul Wars, is the first commit in the history.
