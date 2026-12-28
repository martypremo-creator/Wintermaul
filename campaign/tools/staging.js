// The lines gates.js needs in the main game's files: more to see above the top wall, trampled snow outside the gates, the
// waiting wave itself, and the plates beside the gate instead of over it. build.js applies them as long as the main game has none of its own.
module.exports = {
  'art.js': [
    ['!town(x, y) && !yard(x, y)) {', '!town(x, y) && !yard(x, y) && !Gates.taken(M, x, y)) {'],
    ["    M.SPAWNS.forEach(s => gate(s.x, s.y, M.SLOTS[s.s].col, '#0b2220'));", "    Gates.clear(g, M, c); M.SPAWNS.forEach(s => gate(s.x, s.y, M.SLOTS[s.s].col, '#0b2220'));"],
  ],
  'ui.js': [
    ['fit = Math.min(w / (W + 7), h / (H + 2.4)); camera();', 'fit = Math.min(w / (W + 7), h / (H + 3.9)); camera(); // from the wave waiting above the top wall down to the first houses'],
    ['my = (H - 1) / 2 + .8;', 'my = (H - 1) / 2;'], ['cam.y = (H - 1) / 2 + .8; camera(); }', 'cam.y = (H - 1) / 2; camera(); }'], ['cam.y = (H - 1) / 2 + .8; pick = play', 'cam.y = (H - 1) / 2; pick = play'], ['(s.y === 1 ? .9 : 0)', '(s.y === 1 ? 1.4 : 0)'], ['Math.abs(cam.y - (H - 1) / 2 - .8) > 1', 'Math.abs(cam.y - (H - 1) / 2) > 1'],
    ["function tag(lines, x, y, bg, col = '#fff') {", "function tag(lines, x, y, bg, col = '#fff', side = 0) {"], ['const pad = c * .1; x = Math.max(', 'const pad = c * .1; x += side * w / 2; x = Math.max('],
    ["const at = above(s), own =", "const n = (now || info || { from: [] }).from[i] || 0, [dx, dy] = Gates.out(Sim, s), p = above(s), side = dy ? s.x > W - 8 ? -1 : 1 : 0, at = p && (dy ? [p[0] + side * c * 1.2, p[1] + c * 1.22] : dx ? [p[0] + dx * c * 1.4, p[1] - c * .37 * Math.ceil(n / 2)] : p), own ="],
    [/      \/\/ The next level's creature waits in the gateway[^\n]*\n[^\n]*\n/, ''],
    ["own ? '#d2323af0' : '#0b2220e0'); g.globalAlpha = 1; }", "own ? '#d2323af0' : '#0b2220e0', '#fff', side); g.globalAlpha = 1; }"], ["own ? '#d2323aee' : '#0b2220c0');", "own ? '#d2323aee' : '#0b2220c0', '#fff', side);"], ["'#0b2220d9', own ? '#ffd86b' : '#dfe9e8');", "'#0b2220d9', own ? '#ffd86b' : '#dfe9e8', side);"],
    ['light(); if (playing) { gateTalk();', 'light(); if (playing) { Gates.draw(g, S, P, c, clock, { calm, speed, walker }); gateTalk();'],
  ],
  'index.html': [[/(<script src="art\.js)/, '<script src="gates.js"></script>\n$1']],
};
