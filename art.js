// All pictures are drawn in code. Units are tiles: every sprite is drawn around (0,0) in a box about 1 wide.
const Art = (() => {
  const TAU = Math.PI * 2, INK = '#16302f';
  const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const disc = (g, c, x, y, r, s = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * s, 0, 0, TAU); g.fill(); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const PAL = [['#8d6a55', '#6b4c3d', '#b58c70', '#ff7a2f'], ['#86b6d1', '#5a8bab', '#c9e8f4', '#e9fbff'], ['#8a8577', '#625d53', '#b9b29f', '#9be04f'], ['#7c5a3a', '#573d27', '#a27c52', '#5fae4e']];

  function base(g, f, k) {
    const [m, d, l] = PAL[f], w = k === 4 ? .44 : .38;
    disc(g, '#2f4f5a44', .06, .36, w + .06, .42);
    poly(g, m, -w, .1, w, .1, w - .05, .42, -w + .05, .42); poly(g, d, .05, .1, w, .1, w - .05, .42, .05, .42);
    disc(g, l, 0, .1, w, .4); disc(g, m, 0, .11, w * .72, .38);
  }
  const TOP = [
    [ // Hearthguard
      g => { poly(g, '#6b4c3d', -.1, .1, .1, .1, .07, -.15, -.07, -.15); line(g, '#4a332a', .07, -.26, -.1, 0, -.26, .26, -.1); line(g, '#ffe0b0', .035, -.26, -.1, .26, -.1); line(g, '#ff7a2f', .06, 0, -.02, 0, -.38); },
      g => { poly(g, '#3f3a3c', -.24, -.05, .24, -.05, .15, .14, -.15, .14); poly(g, '#ff7a2f', -.2, -.05, -.17, -.28, -.07, -.18, .02, -.46, .1, -.2, .18, -.3, .2, -.05); poly(g, '#ffd86b', -.1, -.05, -.05, -.17, .02, -.29, .08, -.13, .1, -.05); },
      g => { poly(g, '#4a4546', -.2, .12, .2, .12, .3, -.26, -.05, -.36); disc(g, '#6e6869', .125, -.31, .18, .5); disc(g, '#ff7a2f', .125, -.31, .11, .45); },
      g => { line(g, '#6b4c3d', .09, 0, .1, 0, -.2); line(g, '#c9a27e', .06, -.32, -.32, 0, -.14, .32, -.32); line(g, '#f5e3c4', .025, -.32, -.32, 0, -.4, .32, -.32); poly(g, '#d2323a', 0, -.52, .09, -.34, -.09, -.34); line(g, '#4a332a', .04, 0, -.1, 0, -.4); },
      g => { poly(g, '#a27659', -.2, .12, .2, .12, .11, -.2, -.11, -.2); disc(g, '#7a5140', 0, -.32, .25); disc(g, '#ffcf4a', 0, -.32, .19); disc(g, '#fff6cf', -.05, -.37, .08); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(g, '#ff9d3b', .035, Math.cos(a) * .27, -.32 + Math.sin(a) * .27, Math.cos(a) * .34, -.32 + Math.sin(a) * .34); } }],
    [ // Rimeborn
      g => { poly(g, '#bfe6f5', -.12, .12, .12, .12, .06, -.34, -.03, -.42); poly(g, '#7fb9d6', .02, .12, .12, .12, .06, -.34); poly(g, '#dff5fc', -.22, .12, -.08, .12, -.17, -.14); },
      g => { poly(g, '#9fd3ea', -.15, .12, .15, .12, .05, -.3, -.05, -.3); for (let i = 0; i < 3; i++) { const a = i * TAU / 6; line(g, '#fff', .045, Math.cos(a) * .2, -.3 + Math.sin(a) * .2, -Math.cos(a) * .2, -.3 - Math.sin(a) * .2); } disc(g, '#4f9cc4', 0, -.3, .06); },
      g => { line(g, '#5a8bab', .09, 0, .1, 0, -.15); disc(g, '#7f9fb5', -.14, -.26, .15); disc(g, '#a9c5d6', .1, -.3, .19); disc(g, '#d5e6ee', .04, -.36, .13); for (const x of [-.17, .02, .2]) line(g, '#fff', .035, x, -.09, x - .04, .02); },
      g => { line(g, '#4d7d9c', .08, 0, .12, 0, -.1); line(g, '#5a8bab', .06, -.3, -.02, -.2, -.2, 0, -.26, .2, -.2, .3, -.02); poly(g, '#f2fcff', 0, -.54, .07, -.3, .03, .05, -.03, .05, -.07, -.3); poly(g, '#9fd3ea', 0, -.54, .07, -.3, .03, .05, 0, .05); },
      g => { poly(g, '#6fb3d4', -.3, .12, -.36, -.12, -.16, -.4, -.02, .12); poly(g, '#a9dcf0', -.16, .12, -.14, -.3, .06, -.56, .2, -.24, .18, .12); poly(g, '#4f94ba', .06, -.56, .2, -.24, .18, .12, .06, .12); poly(g, '#86c5e2', .16, .12, .32, -.22, .36, .1); disc(g, '#fff', .01, -.14, .09); disc(g, '#37b6e8', .01, -.14, .055); }],
    [ // Gravebound
      g => { line(g, '#5c4a3a', .06, 0, .12, 0, -.3); line(g, '#efe8d3', .08, -.2, -.36, .2, -.16); for (const [x, y] of [[-.22, -.41], [-.25, -.33], [.22, -.11], [.25, -.19]]) disc(g, '#efe8d3', x, y, .06); },
      g => { disc(g, '#4d483f', 0, .04, .3, .5); disc(g, '#5da02f', 0, .02, .23, .45); disc(g, '#b7ee6b', -.07, -.01, .07, .6); disc(g, '#9be04f', .1, -.14, .055); disc(g, '#9be04f', -.03, -.25, .04); line(g, '#625d53', .05, -.28, .02, -.24, -.36, .24, -.36, .28, .02); },
      g => { poly(g, '#75705f', -.15, .12, .15, .12, .19, -.38, 0, -.5, -.19, -.38); poly(g, '#5a5549', .02, .12, .15, .12, .19, -.38, .02, -.5); disc(g, '#1f1b1b', -.075, -.28, .045); disc(g, '#1f1b1b', .075, -.28, .045); disc(g, '#1f1b1b', 0, -.1, .06, 1.5); },
      g => { line(g, '#4f4032', .07, 0, .12, -.02, -.2, -.22, -.36); line(g, '#4f4032', .055, -.01, -.15, .2, -.3); for (const [x, y, s] of [[-.2, -.42, 1], [.18, -.38, -1]]) { poly(g, '#23222b', x - .12 * s, y + .06, x, y - .08, x + .13 * s, y + .02, x, y + .07); disc(g, '#23222b', x + .06 * s, y - .06, .055); poly(g, '#e6a93c', x + .1 * s, y - .08, x + .18 * s, y - .04, x + .1 * s, y - .03); } },
      g => { poly(g, '#3b3a41', -.19, .12, .19, .12, .11, -.42, 0, -.56, -.11, -.42); poly(g, '#26252b', .02, .12, .19, .12, .11, -.42, 0, -.56); g.strokeStyle = '#9be04f'; g.lineWidth = .06; g.beginPath(); g.arc(-.02, -.12, .17, -2.6, .1); g.stroke(); line(g, '#9be04f', .035, -.12, .05, .06, -.34); }],
    [ // Wildwood
      g => { line(g, '#6d4c2c', .1, 0, .12, 0, -.3); for (const [x, y, s] of [[0, -.08, -1], [0, -.2, 1], [0, -.3, -1]]) poly(g, '#5fae4e', x, y + .05, x + .27 * s, y - .13, x, y - .07); poly(g, '#a7d667', -.06, -.28, .06, -.28, 0, -.5); },
      g => { line(g, '#6d4c2c', .09, -.26, .1, -.2, -.2, -.02, -.3); line(g, '#8a6239', .08, .24, .1, .24, -.12, .06, -.22); line(g, '#573d27', .07, -.06, .12, .04, -.12, -.06, -.36); disc(g, '#5fae4e', -.04, -.36, .08); disc(g, '#5fae4e', .2, -.14, .06); },
      g => { poly(g, '#7c5a3a', -.14, .12, .14, .12, .14, -.42, -.14, -.42); poly(g, '#573d27', .03, .12, .14, .12, .14, -.42, .03, -.42); poly(g, '#a27c52', -.3, -.32, -.12, -.24, -.12, -.12); poly(g, '#8a6239', .3, -.32, .12, -.24, .12, -.12); disc(g, '#ffe96b', -.06, -.28, .035); disc(g, '#ffe96b', .06, -.28, .035); poly(g, '#ffe96b', .02, -.16, -.07, -.02, 0, -.02, -.03, .1, .08, -.06, .01, -.06); },
      g => { line(g, '#573d27', .06, -.24, .12, -.2, -.44, .1, -.44); disc(g, '#e0a63a', .06, -.2, .2, 1.15); for (const y of [-.3, -.2, -.1]) line(g, '#a8701f', .03, -.11, y, .23, y); disc(g, '#3c2711', .06, -.16, .06); disc(g, '#ffd23e', .3, -.38, .045); disc(g, '#ffd23e', -.12, .02, .04); },
      g => { poly(g, '#6d4c2c', -.11, .14, .13, .14, .07, -.2, -.07, -.2); disc(g, '#2f7043', -.2, -.24, .2); disc(g, '#2f7043', .21, -.24, .19); disc(g, '#3f8a50', 0, -.36, .27); disc(g, '#6bb560', -.08, -.44, .15); disc(g, '#eef6f2', -.02, -.56, .13, .4); disc(g, '#ffe96b', -.05, 0, .025); disc(g, '#ffe96b', .06, 0, .025); }]];

  // own: the owner's colour, shown as a band on the base.
  function tower(g, f, k, lv, own) {
    base(g, f, k); if (own) { g.strokeStyle = own; g.lineWidth = .1; g.beginPath(); g.ellipse(0, .33, .37, .13, 0, .1, Math.PI - .1); g.stroke(); } g.save(); const s = .92 + lv * .035; g.scale(s, s); TOP[f][k](g); g.restore();
    for (let i = 1; i < lv; i++) disc(g, lv === 6 ? '#f3cf73' : '#fff', (i - lv / 2) * .13, .33, .045);
  }

  const wing = (g, c, s, t, r) => { const a = Math.sin(t * 11) * .22; poly(g, c, 0, -.05, .22 * s, -.2 - a, r * s, -.05 - a, .3 * s, .05 - a * .4, .1 * s, .1); };
  const legs = (g, c, t, x, y, l) => { for (const s of [-1, 1]) line(g, c, .08, x * s, y, x * s + Math.sin(t * 9) * .07 * s, y + l); };
  const eyes = (g, c, x, y, r = .03) => { disc(g, c, x, y, r); disc(g, c, x + .11, y, r); };
  // Each creep faces right.
  const CREEP = [
    (g, t) => { line(g, '#c98f8f', .04, -.2, .08, -.38, Math.sin(t * 9) * .06); disc(g, '#8d97a3', -.02, .05, .2, .7); disc(g, '#b3bcc6', .15, 0, .1); disc(g, '#d9a4a4', .1, -.1, .05); disc(g, INK, .2, -.02, .02); },
    (g, t) => { for (const x of [-.2, .14]) line(g, '#6c7f8e', .07, x, .08, x + Math.sin(t * 14 + x * 9) * .1, .26); disc(g, '#9fb2c0', -.02, .02, .27, .5); poly(g, '#dbe6ec', .1, -.06, .2, -.28, .28, -.14, .46, -.04, .24, .08); poly(g, '#9fb2c0', -.24, 0, -.46, -.16, -.26, .09); disc(g, '#d2323a', .26, -.1, .025); },
    (g, t) => { legs(g, '#4a3528', t, .09, .14, .18); poly(g, '#a2413a', -.2, .18, .2, .18, .15, -.12, -.15, -.12); disc(g, '#e0b493', .02, -.2, .13); poly(g, '#6e7b80', -.14, -.2, -.1, -.34, .12, -.34, .17, -.2); line(g, '#efe8d3', .04, -.13, -.26, -.23, -.38); line(g, '#efe8d3', .04, .16, -.26, .25, -.38); line(g, '#6b4c3d', .05, .22, .22, .28, -.18); poly(g, '#c4d0d2', .2, -.2, .4, -.26, .38, -.04, .25, -.08); },
    (g, t) => { wing(g, '#5a7fa8', -1, t, .46); wing(g, '#7ba3cb', 1, t, .46); disc(g, '#3f618a', 0, 0, .13, 1.1); poly(g, '#3f618a', -.1, -.06, -.09, -.24, 0, -.1, .09, -.24, .1, -.06); eyes(g, '#fff', -.05, -.03); },
    (g, t) => { legs(g, '#4a4f55', t, .14, .16, .2); disc(g, '#7b6a8c', 0, 0, .3, .95); poly(g, '#8b959c', -.29, -.02, .29, -.02, .22, .24, -.22, .24); poly(g, '#6b757c', .04, -.02, .29, -.02, .22, .24, .04, .24); disc(g, '#9886aa', .06, -.27, .14); line(g, '#efe8d3', .04, .02, -.2, .03, -.27); line(g, '#efe8d3', .04, .14, -.2, .14, -.27); disc(g, '#8b959c', -.27, -.1, .1); disc(g, '#8b959c', .27, -.1, .1); },
    (g, t) => { const w = Math.sin(t * 5) * .05; g.globalAlpha *= .85; poly(g, '#4b3f63', -.18, -.1, 0, -.38, .18, -.1, .22, .16, .12, .3 + w, .04, .18, -.06, .32 - w, -.14, .18, -.26, .28); disc(g, '#171225', .03, -.14, .12, 1.1); eyes(g, '#8df0ff', -.01, -.15); },
    (g, t) => { poly(g, '#d8cfb4', -.22, .3, .2, .3, .1, -.14, -.12, -.14); poly(g, '#a89c7b', .02, .3, .2, .3, .1, -.14, .02, -.14); disc(g, '#f4eedc', 0, -.22, .14); eyes(g, INK, -.03, -.22, .035); line(g, '#6b4c3d', .05, .28, .3, .28, -.34); disc(g, '#5fe0a0', .28, -.38, .08 + Math.sin(t * 4) * .015); for (const a of [-.12, 0, .12]) line(g, '#d2323a', .04, a, -.33, a * 1.6, -.44); },
    (g, t) => { wing(g, '#2f7d86', -1, t * .6, .62); line(g, '#41a0a8', .1, -.1, .06, -.3, .12, -.46, .02); wing(g, '#4fb3ba', 1, t * .6, .62); disc(g, '#2f7d86', 0, .02, .2, .8); line(g, '#41a0a8', .1, .1, -.04, .22, -.2); poly(g, '#41a0a8', .14, -.3, .28, -.32, .44, -.2, .22, -.14); disc(g, '#ffe96b', .25, -.24, .025); },
    (g, t) => { const s = Math.sin(t * 5) * .03; poly(g, '#5d6a70', -.22, .14, -.06, .14, -.06, .38 + s, -.24, .38 + s); poly(g, '#4c585e', .06, .14, .22, .14, .24, .38 - s, .06, .38 - s); poly(g, '#8a989e', -.34, -.22, .02, -.36, .34, -.2, .26, .2, -.26, .2); poly(g, '#66747a', .06, -.34, .34, -.2, .26, .2, .06, .2); disc(g, '#8a989e', -.4, .04, .12, 1.5); disc(g, '#66747a', .4, .04, .12, 1.5); eyes(g, '#ff7a2f', -.04, -.18, .04); disc(g, '#fff', -.1, -.32, .16, .3); },
    (g, t) => { const s = Math.sin(t * 4) * .04; poly(g, '#27496a', -.26, .12, -.05, .12, -.05, .46 + s, -.3, .46 + s); poly(g, '#1d3a56', .05, .12, .26, .12, .3, .46 - s, .05, .46 - s); poly(g, '#4c86b0', -.42, -.3, 0, -.42, .42, -.3, .28, .2, -.28, .2); poly(g, '#356a92', .04, -.42, .42, -.3, .28, .2, .04, .2); poly(g, '#dff5fc', -.42, -.3, -.5, -.6, -.26, -.38); poly(g, '#dff5fc', .42, -.3, .5, -.6, .26, -.38); disc(g, '#4c86b0', 0, -.44, .17); poly(g, '#fff', -.14, -.4, .14, -.4, .06, -.2, 0, -.1, -.07, -.2); eyes(g, '#ff5a4f', -.055, -.47, .035); line(g, '#4c86b0', .15, -.42, -.22, -.5, .1); line(g, '#356a92', .15, .42, -.22, .5, .1); }];
  const SIZE = [.8, .95, 1, .9, 1.15, 1, 1, 1.15, 1.35, 1.7];
  function creep(g, k, t) { const s = SIZE[k]; g.save(); g.scale(s, s); CREEP[k](g, t); g.restore(); }

  function pine(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); disc(g, '#55788444', .12, .04, .4, .35); poly(g, '#5a4130', -.06, .05, .06, .05, .05, -.2, -.05, -.2);
    for (const [y0, w, h] of [[-.12, .42, .5], [-.42, .33, .45], [-.72, .24, .42]]) { poly(g, '#2f6b5e', -w, y0, w, y0, 0, y0 - h); poly(g, '#1f4f47', 0, y0, w, y0, 0, y0 - h); poly(g, '#f8fcfc', -w * .55, y0 - h * .45, 0, y0 - h, w * .4, y0 - h * .5, w * .1, y0 - h * .38, -w * .15, y0 - h * .52); }
    g.restore();
  }
  function rock_(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); disc(g, '#55788444', .06, .1, .36, .4); poly(g, '#7f9197', -.3, .12, -.24, -.12, -.02, -.24, .22, -.1, .3, .12); poly(g, '#61737a', .04, .12, .06, -.14, .22, -.1, .3, .12); poly(g, '#fff', -.24, -.12, -.02, -.24, .22, -.1, .02, -.08); g.restore(); }

  // The whole map at tile size c: snow rooms, cliffs with pines between them, coloured gates where creeps come in.
  function ground(cv, c, M) {
    const g = cv.getContext('2d'), w = cv.width = Math.ceil(M.W * c), h = cv.height = Math.ceil(M.H * c); let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const at = (x, y) => [(x + .5) * c, (y + .5) * c], rock = (x, y) => x < 0 || y < 0 || x >= M.W || y >= M.H || M.ROCK[y * M.W + x] === 1;
    g.fillStyle = '#a9c0c4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) disc(g, i % 2 ? '#b6cacd' : '#9db6bb', R() * w, R() * h, c * (.4 + R()), .4);
    for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (!rock(x, y)) {
      const r = M.room(x, y); g.fillStyle = r < 0 ? '#dbe4e3' : (x + y) % 2 ? '#e4edec' : '#f0f5f4'; g.fillRect(x * c, y * c, c + .6, c + .6);
      if (r >= 0) { g.globalAlpha = .1; g.fillStyle = M.ROOMS[r].col; g.fillRect(x * c, y * c, c + .6, c + .6); g.globalAlpha = 1; }
    }
    // Cliff faces drop a shadow onto the snow below them.
    for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (!rock(x, y)) {
      if (rock(x, y - 1)) { g.fillStyle = '#6d8890'; g.fillRect(x * c, y * c, c + .6, c * .2); g.fillStyle = '#6d889033'; g.fillRect(x * c, y * c + c * .2, c + .6, c * .18); }
      if (rock(x - 1, y)) { g.fillStyle = '#86a0a7'; g.fillRect(x * c, y * c, c * .1, c + .6); }
    }
    M.ROOMS.forEach(s => { g.strokeStyle = s.col; g.globalAlpha = .75; g.lineWidth = c * .09; g.strokeRect(s.x * c + c * .14, s.y * c + c * .24, s.w * c - c * .28, s.h * c - c * .36); g.globalAlpha = .3; g.fillStyle = s.col; g.font = `800 ${c * 1.5}px "Grenze Gotisch",Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const p = at(s.x + (s.w - 1) / 2, s.y + (s.h - 1) / 2); g.fillText(s.n, p[0], p[1]); g.globalAlpha = 1; });
    const gate = (x, y, col, hole) => { const p = at(x, y); g.save(); g.translate(p[0], p[1]); g.scale(c, c); disc(g, '#28474a', 0, .05, .78, .72); disc(g, hole, 0, .05, .6, .72);
      for (const s of [-1, 1]) { poly(g, '#7f9197', s * .8 - .15, .36, s * .8 + .15, .36, s * .8 + .11, -.75, s * .8 - .11, -.75); poly(g, '#61737a', s * .8 + .02, .36, s * .8 + .15, .36, s * .8 + .11, -.75, s * .8 + .02, -.75); poly(g, '#fff', s * .8 - .14, -.72, s * .8, -.88, s * .8 + .14, -.72); poly(g, col, s * .8 - .09, -.55, s * .8 + .09, -.55, s * .8 + .09, -.05, s * .8, -.17, s * .8 - .09, -.05); } g.restore(); };
    const busy = [...M.DOORS, M.EXIT, ...M.SPAWNS.map(s => [s.x, s.y])];
    for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (rock(x, y) && !busy.some(b => Math.abs(b[0] - x) < 2 && Math.abs(b[1] - y) < 2)) {
      const r = R(), p = at(x + (R() - .5) * .3, y + .28); if (r < .16) rock_(g, p[0], p[1] - c * .1, c * .95); else if (r < .82) pine(g, p[0], p[1], c * (.6 + R() * .28));
    }
    M.SPAWNS.forEach(s => gate(s.x, s.y, M.SLOTS[s.s].col, '#0b2220')); gate(M.EXIT[0], M.EXIT[1], '#d2323a', '#7d1f26');
  }
  function icon(cv, draw, z = 1) { const d = 2, s = cv.width = cv.height = 52 * d, g = cv.getContext('2d'); g.translate(s / 2, s * .58); g.scale(s * .82 * z, s * .82 * z); draw(g); }
  return { tower, creep, ground, icon, disc, line, poly, PAL, SIZE };
})();
