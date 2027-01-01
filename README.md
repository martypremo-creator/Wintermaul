# Rimewall

A cooperative maze tower defense for one player or a few friends. Forty levels, no player versus player. Computer teammates fill the positions nobody plays. Rimewall is an original game, inspired by the Warcraft 3 maul maps; its name, map, towers, creeps, art and music are its own.

**Play:** https://martypremo-creator.github.io/Wintermaul/ or download the repository and open `index.html`.

**With a friend:** press Play with a friend and send them the link. The two browsers connect directly; the free PeerJS service only introduces them. Keep the host's page open. The link stays the same on your computer, so it can be reused. Press Enter to chat, and copy the chat with a match report from the end screen or Options.

Four maps:

- **Two players:** the nine-player idea in three rows of 37 by 11. Red holds two gates at the top. Two side gates open into Yellow at level 5, and their creeps split between crossing Yellow and dropping straight to Gray. Yellow and Gray are paid a bonus every level
- **Three zones each:** the nine-player map divided by three, so each of up to three players runs a whole column
- **Two sides:** made for two players. Each holds one side, two areas deep, with a side gate into each back area at level 6. Both sides run together into Gray at the bottom middle, where both build and every kill pays double
- **Nine players:** Red, Blue and Teal hold the three top gates; Yellow splits its leaks between Purple and Orange, which feed Green and Pink; Gray is last and is paid a bonus every level. A switch in the menu adds side gates for Purple and Orange from level 5

You build only in your own area, and computers play every position a person does not. You can give a teammate gold, or buy out a computer's area for its towers, its ground and its income.

- Five builders with five towers each, six levels per tower, and a new look at every level
- Fliers cross walls but keep to their lane, from door to door
- Every match is recorded. Send playtest opens a GitHub issue with the chat, the scores and the recording; `node tools/replay.js file.txt` plays it again
- Six damage types. Every creep is weak to two of them (+50%) and may resist others (half), shown under the coming levels
- Bosses come through every gate at once
- Calling a level while creeps are still alive pays bonus gold but makes the new creeps 12% tougher, and more for each level you stack

| File | What it holds |
| --- | --- |
| `sim.js` | Rules, map, tower and creep numbers, computer teammates. Balance changes go here. |
| `art.js` | Every picture, drawn in code |
| `music.js`, `music/` | The war drums, which piece plays when, and the wind. `tools/music/` writes the recordings; credits in `music/CREDITS.md` |
| `net.js` | Playing with friends |
| `ui.js` | Drawing, camera, controls, menus, saving |
| `version.json` | The newest version, a whole number shown in the game as 0.0.21. An open page compares it with its own and offers a reload. On a release, raise it together with `data-build` and the `?v=` numbers in `index.html` |
| `tools/plans.js` | Works out where computers build. Run it after changing a map |
| `tools/balance.js` | Plays games without graphics: `node tools/balance.js trio normal` |

`vendor/peerjs.min.js` is PeerJS 1.5.5 under the MIT license.

## Bases, pings and joining late

- **Pace:** nothing runs behind the menu. Level 1 comes 45 seconds after the start, computers wait about 20 seconds before their first tower, then do one thing at a time. With a friend, the match holds until they have picked a color.
- **Bases:** every player has a base in the trees beside their area. Woodcutters carry logs home to it and each load is gold. Upgrading the base (click it, or press G) adds a woodcutter, makes loads worth more and raises the damage of all your towers. Prices and effects are in `BASE` in `sim.js`. The walk you see is the one the rules pay for (`trip`).
- **Pings:** press Q and click the map or the minimap, or Alt+click.
- **Joining late:** up to level 4 a new player starts clean. After that they can keep what the computer built or clear it for all the gold it cost.
- **Saves:** a save is a kill on a creep that another player let through. The end screen gives the player with the most saves the Goalie badge.
- **Computer mazes:** on the nine-area maps they are the mazes from the first won playtest, mirrored for the other side. `tools/plans.js` searches for new ones after a map change.
