// What lies inside a yard besides snow: water, ice and trodden snow (see YARD in holds.js). Painted once, under everything else.
const Ground = (() => {
  const same = (M, x, y, q) => x >= 0 && y >= 0 && x < M.W && y < M.H && M.LAY[y * M.W + x] === q;
  // One smooth shape out of all the tiles with sign q, its edge pulled in by k of a tile and rounded where two sides are open.
  function shape(g, M, c, q, k) {
    g.beginPath(); for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (same(M, x, y, q)) {
      const l = same(M, x - 1, y, q), r = same(M, x + 1, y, q), u = same(M, x, y - 1, q), d = same(M, x, y + 1, q), X = (x + (l ? -.01 : k)) * c, Y = (y + (u ? -.01 : k)) * c, w = (1 + (l ? .01 : -k) + (r ? .01 : -k)) * c, h = (1 + (u ? .01 : -k) + (d ? .01 : -k)) * c, o = c * .42;
      g.roundRect(X, Y, w, h, [l || u ? 0 : o, r || u ? 0 : o, r || d ? 0 : o, l || d ? 0 : o]);
    }
  }
  function paint(g, M, c) {
    let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647, each = (q, f) => { for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (same(M, x, y, q)) f(x, y); };
    if (M.LAY.includes('_')) { shape(g, M, c, '_', -.12); g.fillStyle = '#b9aa98'; g.fill(); shape(g, M, c, '_', .04); g.fillStyle = '#cbbfae'; g.fill(); each('_', (x, y) => { for (let i = 0; i < 7; i++) Art.disc(g, i % 2 ? '#b3a491' : '#ded5c8', (x + R()) * c, (y + R()) * c, c * (.05 + R() * .09), .6); }); }
    if (M.LAY.includes('=')) {
      shape(g, M, c, '=', -.1); g.fillStyle = '#f7fbfc'; g.fill(); shape(g, M, c, '=', .02); g.fillStyle = '#7fa3b1'; g.fill(); shape(g, M, c, '=', .12); g.fillStyle = '#2d5a70'; g.fill(); g.save(); shape(g, M, c, '=', .12); g.clip();
      each('=', (x, y) => { for (let i = 0; i < 2; i++) { const X = (x + R()) * c, Y = (y + R()) * c, l = c * (.25 + R() * .5); Art.line(g, i ? '#5f8ea3' : '#22495c', c * .06, X - l, Y, X, Y - c * .05, X + l, Y); } if (R() < .4) { const X = (x + R()) * c, Y = (y + R()) * c, z = c * (.14 + R() * .16); Art.poly(g, '#d9ecf3', X - z, Y, X - z * .3, Y - z * .6, X + z, Y - z * .3, X + z * .6, Y + z * .5, X - z * .4, Y + z * .5); } }); g.restore();
    }
    if (M.LAY.includes('~')) {
      shape(g, M, c, '~', -.06); g.fillStyle = '#eef8fb'; g.fill(); shape(g, M, c, '~', .05); g.fillStyle = '#8fc4d8'; g.fill(); shape(g, M, c, '~', .14); g.fillStyle = '#a9d8e8'; g.fill(); g.save(); shape(g, M, c, '~', .12); g.clip();
      each('~', (x, y) => { const X = (x + R()) * c, Y = (y + R()) * c, l = c * (.3 + R() * .6), a = R() * 3; g.globalAlpha = .75; Art.line(g, '#dff4fb', c * .05, X, Y, X + Math.cos(a) * l * .5, Y + Math.sin(a) * l * .5 + c * .06, X + Math.cos(a) * l, Y + Math.sin(a) * l); g.globalAlpha = .4; Art.line(g, '#fff', c * .11, (x + .2) * c, (y + .75) * c, (x + .65) * c, (y + .3) * c); g.globalAlpha = 1; }); g.restore();
    }
  }
  // The same in small, for the pictures of old holds: R(x, y, w, h, color) fills tiles.
  const COL = { '#': '#3f6a5c', '=': '#2d5a70', '~': '#a9d8e8', _: '#cbbfae' }, small = (h, R) => (h.ground || []).forEach((rows, i) => rows && rows.forEach((r, y) => [...r].forEach((q, x) => { if (COL[q]) R(h.slots[i].x + x, h.slots[i].y + y, 1, 1, COL[q]); })));
  return { paint, small };
})();
