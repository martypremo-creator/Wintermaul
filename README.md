# Rimewall

A single-player maze tower defense in the spirit of the Warcraft 3 map Wintermaul Wars, with computer players in the other lanes. All names and art are original.

**Play:** download the repository and open `index.html` in a browser. There is nothing to install.

- Modes: alone (30 waves), 1v1, 2v2 and 3v3, with computer allies and rivals
- Four builders with five towers each, six levels per tower
- Ten kinds of creep to send; every pack raises your income
- Matches save themselves in the browser

| File | What it holds |
| --- | --- |
| `sim.js` | Rules, tower and creep numbers, computer players. Balance changes go here. |
| `art.js` | Every picture, drawn in code |
| `ui.js` | Board drawing, controls, menus, saving |
| `tools/balance.js` | Plays matches without graphics to check balance: `node tools/balance.js 1 normal` |
