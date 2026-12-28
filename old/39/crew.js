// The people of the game and the way each of the five builders raises a tower. Drawing only: the rules never see any of it.
// Units are tiles, as in art.js. A person faces right, with the feet at y .4. p runs from 0 to 1 over one round of a movement.
const Crew = (() => {
  const { poly, disc, line, log, cog } = Art, TAU = Math.PI * 2, GOLD = '#f3cf73', INK = '#16302f';
  const smooth = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, mod = v => v - Math.floor(v);
  // An arm or leg from a to b with a joint in between. bend 1 or -1 is the side the joint points to.
  const limb = (g, col, w, ax, ay, bx, by, l, bend) => { const dx = bx - ax, dy = by - ay, d = Math.max(.001, Math.min(Math.hypot(dx, dy), 2 * l - .001)), h = Math.sqrt(l * l - d * d / 4) * bend; line(g, col, w, ax, ay, ax + dx / 2 + dy / d * h, ay + dy / 2 - dx / d * h, bx, by); };
  const HIT = .62; // when in a swing the tool lands
  // The swing: a slow lift over the shoulder, a fast blow, a short stop where it lands.
  const swing = p => p < .46 ? .4 - smooth(p / .46) * 2.75 : p < HIT ? -2.35 + ((p - .46) / (HIT - .46)) ** 2 * 2.85 : .5 - smooth((p - HIT) / (1 - HIT)) * .1;

  // ---- looks ----
  // hip: height of the hips. t: length of the body. skin, sleeve, trousers, boots. cast: works by raising a staff instead of swinging.
  const LOOK = [
    [{ hip: .16, t: .33, w: .2, skin: '#e0b493', arm: '#8d5a3a', leg: '#4a3528', boot: '#2d1f18' }, { hip: .16, t: .28, w: .15, skin: '#e0b493', arm: '#a0704c', leg: '#4a3528', boot: '#2d1f18' }],
    [{ hip: .12, t: .42, w: .15, skin: '#f0d9c8', arm: '#5fa0c8', leg: '#3f86b5', boot: '#2a5a7c', cast: 1 }, { hip: .2, t: .27, w: .19, skin: '#6b4c3d', arm: '#6b4c3d', leg: '#dfeaf0', boot: '#3b4a56', thin: 1 }],
    [{ hip: .14, t: .38, w: .16, skin: '#efe8d3', arm: '#39363f', leg: '#39363f', boot: '#1f1b1b', cast: 1 }, { hip: .12, t: .3, w: .12, skin: '#efe8d3', arm: '#d8cfb4', leg: '#d8cfb4', boot: '#d8cfb4', thin: 1 }],
    [{ hip: .13, t: .38, w: .17, skin: '#d9b08c', arm: '#5a7d3a', leg: '#5a4130', boot: '#3a2a20', cast: 1 }, { hip: .19, t: .24, w: .14, skin: '#f0e2c4', arm: '#f0e2c4', leg: '#e2cfa6', boot: '#c7ae80' }],
    [{ hip: .15, t: .34, w: .17, skin: '#e0b493', arm: '#b98a35', leg: '#4b535a', boot: '#2b3138' }, { hip: .16, t: .3, w: .17, skin: '#8b959c', arm: '#8b959c', leg: '#59636b', boot: '#3b4247', thin: 1 }]];

  // Behind the body.
  const BACK = [
    [(g, T, own) => { poly(g, own, -.2, -.29, .02, -.32, -.08, .15, -.31, .13); poly(g, '#0003', -.2, -.29, -.12, -.3, -.2, .14, -.31, .13); }, (g, T, own) => { poly(g, '#3a261b', -.37, -.31, -.13, -.33, -.14, .04, -.35, .05); poly(g, '#b98a4a', -.35, -.29, -.15, -.31, -.16, .02, -.33, .03); poly(g, '#8a6230', -.24, -.3, -.15, -.31, -.16, .02, -.24, .025); for (const y of [-.2, -.1, 0]) line(g, '#6b4c2a', .02, -.35, y, -.15, y - .01); for (const [x, y] of [[-.3, -.35], [-.2, -.37]]) { disc(g, '#3a261b', x, y, .065); disc(g, '#c69a6d', x, y, .048); disc(g, '#8a6239', x, y, .02); } line(g, own, .035, -.14, -.3, -.02, -.2); }],
    [(g, T, own, q) => { for (const [x, y, s, k] of [[-.34, -.34, 1, 0], [-.3, -.02, .7, 2]]) { const z = y + Math.sin(q * TAU + k) * .03; poly(g, '#e9fbff', x - .05 * s, z, x, z - .15 * s, x + .05 * s, z, x, z + .1 * s); poly(g, '#7fc0de', x, z - .15 * s, x + .05 * s, z, x, z + .1 * s); } poly(g, own, -.13, -.4, .02, -.42, 0, .2, -.27, .24 + Math.sin(q * TAU) * .015); poly(g, '#0002', -.13, -.4, -.08, -.41, -.14, .22, -.27, .24); }, (g, T, own, q) => { const w = Math.sin(q * TAU) * .035; poly(g, '#0b2220', -.1, -.27, -.36, -.23 + w, -.44, -.1 + w, -.31, -.1 + w, -.12, -.13); poly(g, own, -.1, -.25, -.34, -.21 + w, -.41, -.11 + w, -.3, -.12 + w, -.12, -.15); line(g, '#ffffff80', .018, -.3, -.19 + w, -.36, -.12 + w); }],
    [(g, T, own, q) => { const w = Math.sin(q * TAU) * .02; poly(g, own, -.16, -.36, .03, -.38, .02, .18, -.05, .11 + w, -.11, .22, -.17, .13 - w, -.24, .24, -.3, .12 + w); poly(g, '#0004', -.16, -.36, -.08, -.37, -.14, .15, -.24, .24, -.3, .12 + w); }, (g, T, own, q) => { const w = Math.sin(q * TAU) * .02; poly(g, '#0b2220', -.24, -.3, .02, -.32, -.02, .08, -.09, 0 + w, -.15, .11, -.2, 0 - w, -.27, .09, -.3, -.2); poly(g, own, -.22, -.28, 0, -.3, -.04, .05, -.09, -.03 + w, -.15, .08, -.2, -.03 - w, -.26, .06, -.28, -.2); poly(g, '#0004', -.22, -.28, -.14, -.29, -.2, .02, -.26, .06, -.28, -.2); }],
    [(g, T, own) => { poly(g, own, -.17, -.36, .03, -.38, 0, .2, -.27, .2); for (let i = 0; i < 6; i++) { const x = -.2 + (i % 2) * .1 - i * .006, y = -.26 + i * .075; poly(g, i % 2 ? '#7cc45a' : '#5fae4e', x - .07, y, x, y - .06, x + .07, y, x, y + .09); } }, (g, T, own) => { for (let i = 0; i < 3; i++) { const x = -.2 - i * .02, y = -.18 + i * .09; poly(g, '#2f5a1f', x - .09, y, x, y - .08, x + .09, y, x, y + .11); poly(g, i % 2 ? '#7cc45a' : '#5fae4e', x - .07, y, x, y - .06, x + .07, y, x, y + .09); } line(g, '#f0e2c4', .04, -.3, -.2, -.3, -.3); disc(g, '#7c2f2a', -.3, -.32, .075, .7); disc(g, own, -.3, -.33, .06, .65); disc(g, '#fff', -.32, -.34, .015); }],
    [(g, T, own, q) => { poly(g, '#6f5128', -.38, -.34, -.16, -.36, -.16, .04, -.38, .04); poly(g, '#a9803f', -.38, -.34, -.29, -.35, -.29, .04, -.38, .04); line(g, GOLD, .03, -.38, -.22, -.16, -.23); line(g, GOLD, .03, -.38, -.06, -.16, -.06); line(g, '#4b535a', .06, -.32, -.34, -.32, -.52); for (let i = 0; i < 2; i++) { const a = mod(q + i / 2); g.globalAlpha = (1 - a) * .75; disc(g, '#fff', -.33 - a * .14, -.56 - a * .22, .04 + a * .07); g.globalAlpha = 1; } },
      (g, T, own, q) => { const w = Math.cos(q * TAU) * .09; line(g, '#4b535a', .04, -.16, -.14, -.27, -.14); disc(g, GOLD, -.29, -.14 - w, .055); disc(g, GOLD, -.29, -.14 + w, .055); disc(g, '#8a6a20', -.29, -.14 - w, .022); disc(g, '#8a6a20', -.29, -.14 + w, .022); }]];

  // The body, with the hips at 0, 0 and the shoulders at -T.t.
  const BODY = [
    [(g, T, own) => { poly(g, '#7c4b30', -.18, .06, .2, .06, .19, -T.t + .02, .08, -T.t - .03, -.13, -T.t - .02, -.19, -T.t + .08); poly(g, own, -.05, .1, .17, .1, .17, -T.t + .1, -.03, -T.t + .1); poly(g, '#ffffff2e', -.05, .1, .02, .1, .02, -T.t + .1, -.03, -T.t + .1); line(g, '#3a261b', .06, -.17, .01, .19, .01); disc(g, GOLD, .08, .01, .045); for (const x of [-.14, .16]) { disc(g, '#6e7b80', x, -T.t + .03, .08, .8); disc(g, '#aab6bb', x - .015, -T.t + .01, .05, .7); } },
      (g, T, own) => { poly(g, own, -.14, .08, .15, .08, .12, -T.t, -.1, -T.t); poly(g, '#00000026', -.14, .08, -.03, .08, -.03, -T.t, -.1, -T.t); line(g, '#4a3528', .045, -.13, .02, .14, .02); line(g, '#4a3528', .035, -.07, -T.t + .01, .06, .02); }],
    [(g, T, own, q) => { const w = Math.sin(q * TAU) * .015; poly(g, '#dff3fb', -.13, -T.t + .04, .12, -T.t + .04, .18, .22 + w, .06, .27, -.06, .24 - w, -.17, .27); poly(g, own, -.05, -T.t + .04, .12, -T.t + .04, .17, .18, .05, .2); line(g, '#fff', .055, -.16, .25, .17, .22); line(g, GOLD, .035, -.12, -.12, .13, -.12); disc(g, '#8df0ff', .05, -.12, .035); },
      (g, T, own) => { disc(g, '#f4fafc', 0, -.02, .2, .95); disc(g, '#cfe0e8', -.06, .02, .13, 1); disc(g, '#f9fdfe', .03, -.05, .15, .95); for (const y of [-.1, 0]) disc(g, INK, .1, y, .02); line(g, own, .085, -.13, -T.t + .06, .13, -T.t + .06); line(g, own, .07, -.1, -T.t + .08, -.2, -T.t + .2); }],
    [(g, T, own) => { poly(g, '#3b3843', -.13, .16, -.04, .1, .05, .18, .15, .12, .13, -T.t + .02, -.11, -T.t); for (let i = 0; i < 3; i++) line(g, '#d8cfb4', .03, .01, -.24 + i * .08, .12, -.23 + i * .08); line(g, own, .06, -.12, -.02, .14, -.02); disc(g, '#9be04f', .02, -.02, .035); },
      (g, T, own) => { line(g, '#efe8d3', .045, 0, .02, 0, -T.t); for (let i = 0; i < 3; i++) line(g, '#efe8d3', .038, -.1 + i * .015, -T.t + .05 + i * .075, 0, -T.t + .03 + i * .075, .11 - i * .015, -T.t + .05 + i * .075); poly(g, own, -.11, -.02, .12, -.02, .13, .1, .04, .05, -.02, .13, -.1, .07); }],
    [(g, T, own) => { poly(g, '#6d4a2f', -.14, .18, .16, .18, .13, -T.t, -.11, -T.t); poly(g, own, -.02, .18, .15, .18, .12, -T.t + .04, -.01, -T.t + .04); line(g, '#8fcf5f', .04, -.13, -.03, .15, -.01); for (const x of [-.12, -.03, .07, .14]) poly(g, x > 0 ? '#7cc45a' : '#5fae4e', x - .06, -T.t + .01, x, -T.t - .05, x + .06, -T.t + .01, x, -T.t + .13); },
      (g, T, own) => { poly(g, '#f7ecd3', -.13, .06, .13, .06, .1, -T.t, -.09, -T.t); poly(g, '#dcc79c', -.13, .06, -.03, .06, -.04, -T.t, -.09, -T.t); line(g, own, .07, -.12, -.02, .12, -.02); }],
    [(g, T, own) => { poly(g, own, -.15, .08, .17, .08, .14, -T.t, -.12, -T.t); poly(g, '#8a5a2a', -.02, .14, .15, .14, .13, -T.t + .1, 0, -T.t + .1); line(g, '#4a332a', .05, -.14, .02, .16, .02); line(g, '#dfe7e9', .03, .03, .02, .03, .11); line(g, '#dfe7e9', .03, .1, .02, .1, .09); line(g, '#4a332a', .035, -.11, -T.t + .03, .06, 0); },
      (g, T, own) => { poly(g, '#8b959c', -.16, .07, .16, .07, .18, -T.t + .02, -.18, -T.t + .02); poly(g, '#59636b', -.16, .07, -.06, .07, -.07, -T.t + .02, -.18, -T.t + .02); poly(g, own, -.04, .03, .13, .03, .14, -T.t + .07, -.04, -T.t + .07); for (const [x, y] of [[-.01, 0], [.1, 0], [-.01, -.19], [.1, -.19]]) disc(g, GOLD, x, y, .017); }]];

  // The head, drawn around its own middle.
  const HEAD = [
    [(g, own) => { disc(g, '#e0b493', .02, 0, .14); poly(g, '#d9692b', -.11, -.02, .15, 0, .17, .12, .09, .27, .05, .34, 0, .27, -.09, .14); poly(g, '#f08a44', .02, .04, .14, .04, .13, .13, .06, .26, .04, .14); disc(g, GOLD, .05, .3, .03); line(g, '#f08a44', .045, .02, .055, .15, .05); disc(g, '#d59b78', .14, 0, .04); disc(g, INK, .09, -.035, .02); poly(g, '#7f8d93', -.15, -.05, -.12, -.17, 0, -.23, .12, -.17, .17, -.05); poly(g, '#a9b6bb', -.05, -.05, -.02, -.22, .06, -.2, .06, -.05); line(g, GOLD, .035, -.15, -.055, .17, -.055); for (const s of [-1, 1]) poly(g, '#efe8d3', s * .13 - .03, -.1, s * .13 + .03, -.14, s * .24, -.28); },
      (g, own) => { disc(g, '#e0b493', .02, 0, .125); poly(g, '#8a5836', -.06, .03, .13, .03, .1, .13, .03, .16, -.04, .11); disc(g, '#d59b78', .125, .01, .032); disc(g, INK, .08, -.02, .018); poly(g, own, -.13, -.03, -.1, -.16, .02, -.21, .11, -.15, .14, -.03); line(g, '#fff', .055, -.12, -.045, .13, -.045); disc(g, '#fff', .01, -.22, .05); }],
    [(g, own) => { disc(g, '#f0d9c8', .04, .01, .115); disc(g, '#3f86b5', .1, 0, .018); line(g, '#c98f7c', .015, .09, .065, .13, .06); poly(g, own, -.15, .15, -.16, -.08, -.06, -.2, -.2, -.36, .04, -.24, .14, -.13, .04, -.11, -.04, 0, -.02, .13); line(g, '#fff', .055, .14, -.12, .03, -.11, -.045, 0, -.02, .12); poly(g, '#e9fbff', .02, -.2, .05, -.33, .08, -.19); },
      (g, own) => { disc(g, '#f9fdfe', .01, 0, .135); disc(g, '#cfe0e8', -.05, .03, .08); disc(g, INK, .05, -.03, .02); disc(g, INK, .11, -.03, .02); poly(g, '#ee7f1d', .08, 0, .24, .035, .08, .05); poly(g, own, -.12, -.09, .13, -.11, .1, -.24, -.08, -.22); line(g, INK, .045, -.17, -.08, .18, -.115); }],
    [(g, own) => { poly(g, '#26232d', -.17, .16, -.17, -.1, -.03, -.25, .12, -.21, .17, -.07, .1, .13); disc(g, '#efe8d3', .055, -.01, .1); poly(g, '#d8cfb4', .02, .05, .12, .05, .11, .12, .03, .12); disc(g, '#1f1b1b', .04, -.015, .032); disc(g, '#1f1b1b', .115, -.015, .028); disc(g, '#9be04f', .045, -.015, .017); disc(g, '#9be04f', .117, -.015, .015); poly(g, own, -.19, .16, -.18, -.11, -.04, -.27, .13, -.23, .02, -.14, -.05, 0, -.06, .15); },
      (g, own) => { disc(g, '#f4eedc', .02, -.01, .115); poly(g, '#d8cfb4', -.02, .05, .1, .05, .09, .13, 0, .13); disc(g, '#1f1b1b', .03, -.01, .032); disc(g, '#1f1b1b', .105, -.01, .026); for (const x of [.02, .055]) line(g, '#1f1b1b', .012, x, .08, x, .125); poly(g, own, -.1, -.05, .13, -.07, .08, -.14, -.05, -.14); line(g, own, .045, -.09, -.05, -.2, .02); }],
    [(g, own) => { disc(g, '#d9b08c', .04, 0, .12); poly(g, '#8a9a5a', -.05, .02, .15, .03, .13, .13, .06, .24, -.03, .13); disc(g, INK, .1, -.02, .018); disc(g, '#c89a74', .15, .01, .03); poly(g, '#4c7a35', -.13, .1, -.13, -.1, .02, -.19, .16, -.09, .03, -.06, -.05, .02); for (const s of [-1, 1]) { line(g, '#a27c52', .04, .02 + s * .05, -.14, .02 + s * .13, -.27, .02 + s * .1, -.4); line(g, '#a27c52', .032, .02 + s * .13, -.27, .02 + s * .23, -.34); } poly(g, '#7cc45a', -.05, -.14, .01, -.23, .07, -.14); },
      (g, own) => { disc(g, INK, .04, .05, .019); disc(g, INK, .1, .05, .019); disc(g, '#f3b6a6', .02, .09, .022); poly(g, '#dcc79c', -.17, .02, .2, .02, .12, .05, -.1, .05); g.fillStyle = own; g.beginPath(); g.ellipse(.015, .02, .23, .23, 0, Math.PI, TAU); g.fill(); g.fillStyle = '#ffffff40'; g.beginPath(); g.ellipse(-.03, .02, .16, .19, 0, Math.PI, TAU); g.fill(); for (const [x, y, r] of [[-.12, -.06, .035], [0, -.14, .045], [.12, -.07, .035], [.05, -.03, .02]]) disc(g, '#fff', x, y, r); }],
    [(g, own) => { disc(g, '#e0b493', .03, 0, .125); poly(g, '#6f4a22', -.02, .05, .16, .045, .13, .09, .06, .075, 0, .09); disc(g, '#d59b78', .145, .015, .032); poly(g, '#6f5128', -.13, -.03, -.1, -.17, .04, -.21, .13, -.15, .15, -.05); line(g, '#3b2a14', .04, -.12, -.045, .15, -.045); for (const x of [.04, .125]) { disc(g, GOLD, x, -.05, .052); disc(g, '#7fd8ff', x, -.05, .033); disc(g, '#fff', x - .01, -.06, .012); } line(g, own, .05, -.1, -.13, .1, -.17); },
      (g, own, q) => { poly(g, '#a9b6bb', -.12, .1, .13, .1, .14, -.09, -.1, -.11); poly(g, '#6b757c', -.12, .1, -.05, .1, -.04, -.1, -.1, -.11); disc(g, '#1d2b33', .06, -.01, .065); disc(g, '#7fd8ff', .065, -.01, .042); disc(g, '#fff', .05, -.025, .014); line(g, '#4b535a', .03, 0, -.1, 0, -.21); disc(g, q > .5 ? '#ff7a2f' : '#ffe96b', 0, -.23, .035); line(g, '#3b4247', .02, 0, .075, .11, .075); }]];

  // What they hold: drawn along x from the hand at 0. The first is the builder's, the second the woodcutter's axe.
  const axe = (blade, hi) => g => { line(g, '#6b4c3d', .045, -.07, 0, .32, 0); poly(g, blade, .22, -.02, .36, -.02, .4, .15, .29, .19, .18, .15); line(g, hi, .03, .39, .15, .29, .18, .19, .145); };
  const TOOL = [
    [g => { line(g, '#6b4c3d', .055, -.1, 0, .3, 0); poly(g, '#6e7b80', .23, -.17, .43, -.17, .43, .17, .23, .17); poly(g, '#a9b6bb', .23, -.17, .3, -.17, .3, .17, .23, .17); line(g, GOLD, .03, .23, -.09, .43, -.09); line(g, GOLD, .03, .23, .09, .43, .09); }, axe('#8b959c', '#eef4f5')],
    [(g, k) => { line(g, '#5a7f98', .045, -.3, 0, .36, 0); poly(g, '#e9fbff', .34, 0, .43, -.1, .6, 0, .43, .1); poly(g, '#7fc0de', .34, 0, .43, .1, .6, 0); if (k) { g.globalAlpha = k * .55; disc(g, '#c9f4ff', .46, 0, .1 + k * .14); g.globalAlpha = 1; } }, axe('#a7d8ec', '#fff')],
    [(g, k) => { line(g, '#4a4238', .045, -.3, 0, .4, 0); line(g, '#d8cfb4', .04, .36, 0, .46, -.11, .56, -.07); line(g, '#d8cfb4', .04, .36, 0, .46, .11, .56, .07); disc(g, '#9be04f', .48, 0, .065 + k * .04); disc(g, '#eaffc8', .48, 0, .03); if (k) { g.globalAlpha = k * .5; disc(g, '#9be04f', .48, 0, .1 + k * .14); g.globalAlpha = 1; } }, axe('#d8cfb4', '#fffbe9')],
    [(g, k) => { line(g, '#6d4a2f', .055, -.3, 0, .1, .02, .38, -.01); line(g, '#6d4a2f', .04, .36, 0, .5, .1, .56, .02); line(g, '#6d4a2f', .035, .32, 0, .44, -.1); poly(g, '#7cc45a', .42, -.06, .5, -.18, .52, -.05); poly(g, '#5fae4e', .5, .08, .62, .1, .54, .16); if (k) { g.globalAlpha = k * .5; disc(g, '#b6f08a', .46, 0, .1 + k * .14); g.globalAlpha = 1; } }, axe('#7a8a6a', '#e6f0d0')],
    [g => { line(g, '#8b959c', .06, -.1, 0, .28, 0); line(g, '#dfe7e9', .02, -.06, -.015, .26, -.015); poly(g, '#8b959c', .25, -.1, .34, -.15, .44, -.12, .36, -.04, .36, .04, .44, .12, .34, .15, .25, .1); }, g => { line(g, '#59636b', .05, -.07, 0, .24, 0); cog(g, .32, 0, .1, '#dfe7e9', '#59636b', 0); }]];

  // pose: 'idle', 'walk', 'work', 'carry' or 'cheer'. job 0: the builder, 1: a woodcutter. own: the player's color.
  function person(g, f, job, pose, p, own) {
    const T = LOOK[f][job], a = TAU * p, go = pose === 'walk' || pose === 'carry', cast = T.cast && pose === 'work', floats = f === 1 && !job; let bob = 0, lean = 0, ang = swing(p), k = 0;
    if (go) { bob = -Math.abs(Math.sin(a)) * .04; lean = pose === 'carry' ? .13 : .08; }
    if (pose === 'idle') bob = Math.sin(a) * .012;
    if (pose === 'cheer') bob = -Math.abs(Math.sin(a)) * .17;
    if (cast) { k = smooth(Math.sin(p * Math.PI)); lean = .03 - k * .05; } else if (pose === 'work') { lean = .06 + (ang + .9) * .11; bob = Math.max(0, ang) * .05; }
    if (floats) bob += -.06 + Math.sin(a) * .02;
    disc(g, '#2f4f5a66', 0, .4, .22 + (bob < -.1 ? bob * .3 : 0), .38);
    const hip = T.hip + bob, foot = i => { if (go) { const q = a + i * Math.PI; return [Math.cos(q) * .13, .37 - Math.max(0, Math.sin(q)) * .09]; } return [(i ? .1 : -.1), .37 + (pose === 'cheer' ? bob : 0)]; };
    if (!floats) for (const i of [0, 1]) { const [x, y] = foot(i); limb(g, T.leg, T.thin ? .05 : .085, (i ? .05 : -.05), hip, x, y - .02, (.38 - T.hip) * .56, -1); line(g, T.boot, T.thin ? .055 : .08, x - .01, y, x + .06, y); if (!i) { g.globalAlpha = .28; limb(g, '#000', T.thin ? .05 : .085, -.05, hip, x, y - .02, (.38 - T.hip) * .56, -1); g.globalAlpha = 1; } }
    g.save(); g.translate(0, hip); g.rotate(lean);
    const sh = -T.t + .06, w = T.thin ? .05 : .08, reach = .15; let hx, hy, ta;
    if (pose === 'work' && !cast) { hx = .03 + Math.cos(ang) * .23; hy = sh + Math.sin(ang) * .2; ta = ang + (p > .46 && p < HIT ? -.35 * (1 - (p - .46) / (HIT - .46)) : 0); }
    else if (pose === 'cheer') { hx = .16; hy = sh - .24; ta = -1.25 + Math.sin(a * 2) * .2; }
    else if (T.cast) { hx = .22; hy = sh + .16 - k * .16; ta = -Math.PI / 2 + .06; }
    else { hx = go ? .12 + Math.cos(a) * .05 : .14; hy = sh + .21; ta = go ? .5 + Math.sin(a) * .14 : .62; } // carried low and forward, clear of the face
    // The far arm, then the body, the head, and the near arm with the tool.
    const far = pose === 'carry' ? [.13, sh - .02] : pose === 'cheer' ? [-.17, sh - .23] : pose === 'work' && !cast ? [hx - Math.cos(ta) * .07, hy - Math.sin(ta) * .07] : [go ? .05 - Math.cos(a) * .14 : -.09, sh + .22];
    if (BACK[f][job]) BACK[f][job](g, T, own, p);
    limb(g, T.arm, w, -.05, sh, far[0], far[1], reach, pose === 'cheer' ? -1 : 1); disc(g, T.skin, far[0], far[1], w * .55);
    BODY[f][job](g, T, own, p); g.save(); g.translate(.02, -T.t - (f === 1 && job ? .1 : f === 3 && job ? .02 : .09) + (pose === 'work' && !cast ? Math.max(0, ang) * .03 : 0)); g.rotate(-lean * .5); HEAD[f][job](g, own, p); g.restore();
    if (pose === 'carry') { log(g, .02, sh - .04, .36); limb(g, T.arm, w, .05, sh + .02, .1, sh - .07, reach, 1); disc(g, T.skin, .1, sh - .07, w * .55); }
    else { g.save(); g.translate(hx, hy); g.rotate(ta); TOOL[f][job](g, k); g.restore(); limb(g, T.arm, w, .05, sh + .02, hx, hy, reach, pose === 'cheer' ? -1 : 1); disc(g, T.skin, hx, hy, w * .6); }
    g.restore();
  }

  // Every picture of a person is painted once per size and kept, shaded like the towers. z: pixels a tile.
  const kept = new Map(), FRAMES = 12;
  function show(g, f, job, pose, p, own, z) {
    const size = Math.max(16, Math.min(96, Math.ceil(z / 16) * 16)), i = Math.floor(mod(p) * FRAMES), id = [f, job, pose, i, own, size].join(); let im = kept.get(id);
    if (!im) { if (kept.size > 900) kept.clear(); im = document.createElement('canvas'); im.width = im.height = Math.ceil(size * 1.9); const q = im.getContext('2d'); q.translate(im.width / 2, im.height * .7); q.scale(size, size); person(q, f, job, pose, i / FRAMES, own); Art.relief(im, 2); kept.set(id, im); }
    g.drawImage(im, -.95, -1.33, 1.9, 1.9);
  }

  // Pulled home behind a woodcutter once the base is a keep: n logs.
  function sled(g, n) { disc(g, '#2f4f5a55', 0, .4, .4, .22); for (const y of [.3, .38]) line(g, '#573d27', .05, -.38, y, .3, y, .4, y - .12); line(g, '#e8d5a8', .025, .38, .24, .72, .1); for (let i = 0; i < n; i++) log(g, -.04 + (i > 1 ? .02 : 0), .2 - (i > 1 ? .13 : 0) - (i % 2) * .05 + (i % 2 ? 0 : .04), .3); }
  // The block a builder splits logs on while there is nothing to raise. p: the swing.
  function block(g, p) { disc(g, '#2f4f5a55', 0, .36, .24, .35); poly(g, '#6b4c3d', -.17, .34, .17, .34, .15, .14, -.15, .14); disc(g, '#c69a6d', 0, .14, .15, .42); if (p < HIT) { poly(g, '#8d6241', -.06, .12, .06, .12, .06, -.08, -.06, -.08); disc(g, '#e0bb8c', 0, -.08, .06, .45); } else { const a = (p - HIT) / (1 - HIT); for (const s of [-1, 1]) { g.save(); g.translate(s * (.05 + a * .25), .04 - Math.sin(a * Math.PI) * .16 + a * .2); g.rotate(s * a * 1.6); poly(g, '#e0bb8c', -.03, .1, .03, .1, .03, -.1, -.03, -.1); g.restore(); } } }
  // Splinters or sparks thrown up by a blow, a: 0 to 1 since it landed.
  function chips(g, a, col, n = 5) { if (a < 0 || a > 1) return; g.globalAlpha = 1 - a; for (let i = 0; i < n; i++) { const v = .22 + (i * 37 % 11) / 26, d = -2.6 + i * 2.1 / (n - 1); disc(g, i % 2 ? col : '#fff', Math.cos(d) * v * a * 1.5, Math.sin(d) * v * a * 1.5 + a * a * .4, .035); } g.globalAlpha = 1; }

  // ---- raising a tower, one way per builder. p: 0 to 1. all, foot and top are pictures of the tower: whole, its stonework, its weapon. ----
  // Rows a to b of a picture, counted from its top, moved down by dy tiles.
  const rows = (g, im, a, b, dy = 0) => { if (b - a > .004) g.drawImage(im, 0, im.height * a, im.width, im.height * (b - a), -1.35, -1.89 + a * 2.7 + dy, 2.7, (b - a) * 2.7); }, FOOT = .862, HEADROOM = .3;
  const rune = (g, col, r, t, al) => { g.save(); g.globalAlpha = al; g.translate(0, .26); g.scale(1, .5); g.strokeStyle = col; for (const [q, w] of [[r, .05], [r * .74, .03]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); } g.rotate(t * 1.4); g.lineWidth = .035; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU * 2 / 5; g.lineTo(Math.cos(a) * r * .74, Math.sin(a) * r * .74); } g.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; disc(g, col, Math.cos(a) * r * .87, Math.sin(a) * r * .87, .035); } g.restore(); };
  const wisps = (g, t, n, al) => { for (let i = 0; i < n; i++) { const a = mod(t * .9 + i / n), q = t * 3 + i * TAU / n, r = .42 * (1 - a * .5); g.globalAlpha = al * Math.sin(a * Math.PI); disc(g, '#9be04f', Math.cos(q) * r, .25 - a * 1.1 + Math.sin(q) * .1, .055); disc(g, '#efffd6', Math.cos(q) * r, .25 - a * 1.1 + Math.sin(q) * .1, .025); } g.globalAlpha = 1; };
  const vines = (g, p, side) => { for (const s of [0, 1]) { const pts = [], n = 18, top = Math.floor(n * p); let last; for (let i = 0; i <= top; i++) { const h = i / n, a = h * 8.5 + s * Math.PI, z = Math.sin(a); const x = Math.cos(a) * .4 * (1 - h * .3), y = .36 - h * 1.05 + z * .09; if (z > 0 === side) { if (last === i - 1 && pts.length) pts.at(-1).push(x, y); else pts.push([x, y]); last = i; } } for (const l of pts) if (l.length > 2) { line(g, '#4c3a22', .085, ...l); line(g, '#6f9a45', .045, ...l); for (let j = 2; j < l.length; j += 4) poly(g, j % 8 === 2 ? '#8fcf5f' : '#5fae4e', l[j] - .07, l[j + 1], l[j], l[j + 1] - .08, l[j] + .07, l[j + 1] - .02, l[j], l[j + 1] + .06); } } };
  const spikes = (g, p, front) => { for (const [x, y, h, w, l] of front ? [[-.33, .38, .42, .11, -.07], [.3, .4, .5, .12, .06], [-.02, .46, .3, .12, .02]] : [[-.2, .2, .85, .14, -.08], [.18, .2, 1, .15, .06], [.42, .26, .6, .11, .12], [-.42, .28, .55, .1, -.12]]) { const k = smooth(p * 1.6 - Math.abs(x) * .7); if (k < .05) continue; g.globalAlpha = front ? .82 : .95; poly(g, '#d5f1fb', x - w, y, x - w * .7 + l * .6, y - h * k * .7, x + l, y - h * k, x, y); poly(g, '#77b7d6', x, y, x + l, y - h * k, x + w * .8 + l * .6, y - h * k * .62, x + w, y); g.globalAlpha = 1; } };
  const poles = (g, p, own) => { const y = .34 - Math.min(1, p * 1.7) * 1.12; for (const s of [-1, 1]) { line(g, '#573d27', .065, s * .43, .38, s * .43, y); line(g, '#a27c52', .03, s * .43 - .012, .36, s * .43 - .012, y); } return y; };
  const RAISE = [
    (g, p, own, t, all) => { // Hammered: scaffolding, a crane, and cut stone let down course by course
      disc(g, '#8b6f58', 0, .3, .44, .45); disc(g, '#a98a6e', 0, .28, .34, .42); const y = poles(g, p, own), top = FOOT - (FOOT - HEADROOM) * smooth(p); line(g, '#573d27', .06, .43, y, -.12, y - .1); rows(g, all, top, FOOT);
      const at = -1.89 + top * 2.7, d = mod(p * 3.4), by = y + .02 + (at - y - .1) * smooth(d); if (p < .93 && at > y) { line(g, '#e8d5a8', .022, -.02, y - .08, -.02 + Math.sin(t * 5) * .03, by); poly(g, '#aab4b6', -.15, by, .11, by, .11, by + .16, -.15, by + .16); poly(g, '#7c888c', -.02, by, .11, by, .11, by + .16, -.02, by + .16); }
      line(g, '#a27c52', .06, -.47, .12, .47, .12); if (p > .4) line(g, '#a27c52', .06, -.47, -.26, .47, -.26); poly(g, own, .43, y, .43, y - .24, .68, y - .16 + Math.sin(t * 9) * .02, .43, y - .08); line(g, '#573d27', .03, .43, y, .43, y - .26); },
    (g, p, own, t, all) => { // Frozen: ice shoots up, and the tower clears inside it
      const r = .2 + p * .4; g.globalAlpha = .7; disc(g, '#c9f0fb', 0, .3, r, .48); g.globalAlpha = 1; spikes(g, p, false); g.globalAlpha = smooth(p * 1.5 - .3); rows(g, all, 0, FOOT); g.globalAlpha = 1; spikes(g, p, true); for (let i = 0; i < 6; i++) { const a = mod(t * 1.1 + i / 6), q = i * 1.05 + t * 2; g.globalAlpha = 1 - a; disc(g, '#fff', Math.cos(q) * (.75 - a * .55), .1 - a * .6 + Math.sin(q) * .2, .035); } g.globalAlpha = 1; },
    (g, p, own, t, all) => { // Summoned: a circle of runes opens and hands push the tower up out of the ground
      disc(g, '#1b2414', 0, .28, .5 * smooth(p * 4), .48); rune(g, '#9be04f', .62 * smooth(p * 3), t, .95); const dy = (1 - smooth(p)) * 1.25; rows(g, all, 0, FOOT - dy / 2.7, dy);
      for (const s of [-1, 1]) { const u = smooth(p * 3) * (1 - smooth(p * 4 - 3)), w = Math.sin(t * 9 + s) * .03; if (u > .05) { const x = s * .42 + w, y = .42 - u * .3; line(g, '#d8cfb4', .055, s * .46, .44, x, y); for (const d of [-.07, -.02, .03, .08]) line(g, '#efe8d3', .03, x, y, x + d - s * .05, y - .12); } } wisps(g, t, 7, .95); },
    (g, p, own, t, all) => { // Grown: roots wind up, and the tower swells out of them
      disc(g, '#6b5138', 0, .3, .2 + .28 * smooth(p * 3), .46); vines(g, Math.min(1, p * 1.4), false); const k = smooth(p * 1.3 - .15) * (1 + Math.sin(Math.min(1, p) * Math.PI * 3) * .09); if (k > .03) { g.save(); g.translate(0, .42); g.scale(k * (2 - k) || .01, k); g.translate(0, -.42); rows(g, all, 0, FOOT); g.restore(); } vines(g, Math.min(1, p * 1.4), true); },
    (g, p, own, t, all, foot, top) => { // Bolted together: the parts come down from above and lock in with steam
      disc(g, '#2f4f5a66', 0, .3, .25 + .2 * smooth(p * 3), .42); for (const s of [-1, 1]) cog(g, s * .47, .24, .15 * smooth(p * 4), s < 0 ? '#d8b469' : '#a9803f', '#4b3518', t * 5 * s);
      const drop = (im, a, b) => { const k = (p - a) / (b - a); if (k <= 0) return; const u = Math.min(1, k); g.save(); const sq = k > 1 ? Math.max(0, 1 - (k - 1) * 4) * .16 : 0; g.translate(0, .4); g.scale(1 + sq, 1 - sq); g.translate(0, -.4); if (u < 1) line(g, '#4b535a', .03, 0, -2.3, 0, -.5 - (1 - u * u) * 1.5); rows(g, im, 0, 1, -(1 - u * u) * 1.5); g.restore(); if (k > 1 && k < 2) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.globalAlpha = (2 - k) * .8; disc(g, '#fff', s * (.35 + (k - 1) * (.25 + i * .14)), .28 - (k - 1) * i * .16, .08 + (k - 1) * .08); g.globalAlpha = 1; } };
      drop(foot, 0, .34); drop(top, .42, .74); }];
  // Around a tower that is being upgraded. It keeps firing, so this stays light.
  const TUNE = [
    (g, p, own, t) => { poles(g, 1, own); line(g, '#a27c52', .06, -.47, .12, .47, .12); line(g, '#a27c52', .06, -.47, -.3, .47, -.3); },
    (g, p) => spikes(g, p, true), (g, p, own, t) => { rune(g, '#9be04f', .6, t, 1); wisps(g, t, 6, 1); }, (g, p) => vines(g, p, true),
    (g, p, own, t) => { for (const s of [-1, 1]) { cog(g, s * .45, .24, .16, s < 0 ? '#d8b469' : '#a9803f', '#4b3518', t * 6 * s); const a = mod(t * 2 + s * .25); g.globalAlpha *= 1 - a; disc(g, '#fff', s * (.4 + a * .3), .1 - a * .4, .06 + a * .1); } }];
  function raise(g, f, p, own, t, all, foot, top) { RAISE[f](g, Math.min(1, p), own, t, all, foot, top); }
  function tune(g, f, p, own, t) { g.save(); g.globalAlpha = Math.min(1, Math.sin(Math.min(1, p) * Math.PI) * 1.8); TUNE[f](g, p, own, t); g.restore(); }
  // What flies off when a tower is done: colors, one set per builder.
  const DONE = [['#ffd86b', '#ff7a2f'], ['#e9fbff', '#8fcfe8'], ['#9be04f', '#d8cfb4'], ['#8fcf5f', '#f3b6d0'], ['#ffffff', '#ffe96b']];
  const casts = (f, job) => !!LOOK[f][job].cast;
  return { person, show, sled, block, chips, raise, tune, casts, DONE, HIT };
})();
if (typeof module !== 'undefined') module.exports = Crew;
