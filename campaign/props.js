// The things the campaign's heroes walk up to. Drawn by the main game's build thread, in the style of the builders:
// flat shapes with a firm dark outline. Units are tiles, the foot of a prop is at y .4, x 0 is its middle.
//   Props.draw(g, id, state, t, calm)   t in seconds; calm = no moving parts
//   Props.IDS                            every id this file knows
const Props = (() => {
  const TAU = Math.PI * 2, INK = '#16302f', SKIN = '#e0b493';
  const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const disc = (g, c, x, y, r, s = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, r * s), 0, 0, TAU); g.fill(); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const shape = (g, c, ...p) => { line(g, INK, .07, ...p, p[0], p[1]); poly(g, c, ...p); }; // a filled outline
  const ball = (g, c, x, y, r, s = 1) => { disc(g, INK, x, y, r + .035, s); disc(g, c, x, y, r, s); };
  const bar = (g, c, w, ...p) => { line(g, INK, w + .07, ...p); line(g, c, w, ...p); };
  const shadow = (g, w) => disc(g, '#2f4f5a55', .04, .4, w, .26);
  const glow = (g, c, x, y, r, a) => { const A = g.globalAlpha, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = A * a; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = A; };
  const fire = (g, x, y, s, w, cols = ['#ff7a2f', '#ffb02e', '#ffe96b']) => cols.forEach((c, i) => { const k = s * (1 - i * .27), v = w * (i % 2 ? -1 : 1); if (!i) line(g, INK, .07, x - .2 * k, y, x - .27 * k, y - .3 * k, x - .1 * k + v, y - .55 * k, x + v * 2, y - k, x + .1 * k + v, y - .55 * k, x + .27 * k, y - .3 * k, x + .2 * k, y); poly(g, c, x - .2 * k, y, x - .27 * k, y - .3 * k, x - .1 * k + v, y - .55 * k, x + v * 2, y - k, x + .1 * k + v, y - .55 * k, x + .27 * k, y - .3 * k, x + .2 * k, y); });
  // A small person bundled against the cold: a blanket, a face, a hood.
  const fig = (g, x, y, c, d) => { ball(g, c, x, y - .08, .1, 1.05); poly(g, d, x + .01, y - .18, x + .1, y - .08, x + .07, y + .02, x + .01, y + .02); ball(g, SKIN, x, y - .22, .055); poly(g, d, x - .075, y - .21, x, y - .33, x + .075, y - .21, x + .05, y - .25, x - .05, y - .25); disc(g, INK, x - .018, y - .22, .011); disc(g, INK, x + .022, y - .22, .011); };
  const WRAP = [['#a2413a', '#7c2f2a'], ['#3f7a8a', '#2c5966'], ['#8a6f3a', '#66512a'], ['#6b5a8c', '#4c3f66'], ['#4f8a5a', '#386642'], ['#b0763a', '#855628']];

  const DRAW = {
    // A long sled, 2.4 wide: up to sixteen bundled people in two rows, and a lantern on a pole at the front.
    sled(g, n, t, calm) {
      n = Math.max(0, Math.min(16, Math.round(n))); disc(g, '#2f4f5a55', 0, .42, 1.25, .13);
      for (const y of [.4, .31]) bar(g, '#573d27', .05, -1.12, y, .9, y, 1.08, y - .1, 1.16, y - .26);
      for (const x of [-.95, -.45, .05, .55]) bar(g, '#573d27', .045, x, .4, x, .2);
      shape(g, '#9a7650', -1.08, .22, .98, .22, .98, .1, -1.08, .1); poly(g, '#6b4c3d', -1.08, .22, .98, .22, .98, .17, -1.08, .17); for (const x of [-.7, -.3, .1, .5]) line(g, '#573d27', .02, x, .1, x, .22);
      bar(g, '#573d27', .05, -1.06, .1, -1.06, -.22); bar(g, '#573d27', .04, -1.06, -.2, -.6, -.2);
      for (let r = 1; r >= 0; r--) for (let i = 0; i < 8; i++) { const k = r * 8 + i; if (k >= n) continue; const [c, d] = WRAP[(k * 5 + r) % WRAP.length], bob = calm ? 0 : Math.sin(t * 1.6 + k * 1.9) * .008; fig(g, -.88 + i * .225 + r * .1, .1 - r * .13 + bob, c, d); }
      if (n) { shape(g, '#d9cdb4', -1.0, .12, .9, .12, .9, .02, -1.0, .02); for (let x = -.9; x < .9; x += .2) line(g, '#b9ad94', .02, x, .03, x + .06, .11); } // one blanket over their knees
      const f = calm ? 1 : .85 + Math.sin(t * 9) * .08 + Math.sin(t * 23) * .05; bar(g, '#573d27', .045, 1.02, .2, 1.02, -.52, 1.2, -.58); line(g, INK, .02, 1.2, -.58, 1.2, -.5);
      glow(g, '#ffd36b', 1.2, -.4, .5, .5 * f); shape(g, '#3b3f45', 1.12, -.5, 1.28, -.5, 1.28, -.3, 1.12, -.3); poly(g, '#ffd36b', 1.14, -.48, 1.26, -.48, 1.26, -.32, 1.14, -.32); poly(g, '#fff6d0', 1.17, -.45, 1.23, -.45, 1.23, -.35, 1.17, -.35);
    },
    // A bell under a small roof. Ringing, it swings and the air shakes.
    bell(g, s, t, calm) {
      shadow(g, .6); const a = s && !calm ? Math.sin(t * 7) * .5 : s ? .35 : 0;
      for (const x of [-.42, .42]) { bar(g, '#6b4c3d', .09, x, .4, x, -.7); line(g, '#8a6a4a', .03, x - .02, .36, x - .02, -.66); }
      bar(g, '#573d27', .08, -.5, -.68, .5, -.68); shape(g, '#a2413a', -.62, -.72, 0, -1.02, .62, -.72); poly(g, '#7c2f2a', 0, -.72, 0, -1.02, .62, -.72); poly(g, '#f2f8fa', -.3, -.87, 0, -1.02, .3, -.87, .14, -.86, 0, -.93, -.14, -.86);
      g.save(); g.translate(0, -.64); g.rotate(a); line(g, INK, .05, 0, 0, 0, .1); shape(g, '#d6a531', -.07, .08, .07, .08, .15, .36, .26, .5, -.26, .5, -.15, .36); poly(g, '#a37a1c', .01, .08, .07, .08, .15, .36, .26, .5, .01, .5); line(g, '#fff0b0', .03, -.1, .2, -.15, .42); line(g, '#8a6212', .035, -.25, .47, .25, .47);
      ball(g, '#5a3c00', s && !calm ? Math.sin(t * 7 + 1.2) * .09 : 0, .56, .045); g.restore();
      if (s && !calm) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i * .5) % 1; g.globalAlpha = (1 - u) * .8; g.strokeStyle = '#fff3b0'; g.lineWidth = .035; g.beginPath(); g.arc(0, -.2, .45 + u * .4, e > 0 ? -.5 : Math.PI - .5, e > 0 ? .5 : Math.PI + .5); g.stroke(); } g.globalAlpha = 1;
    },
    // A cellar door in the left wall, bricked up: whole, cracked, broken open.
    bricks(g, s) {
      shadow(g, .55); shape(g, '#8f9da3', -.65, .4, -.65, -.5, -.4, -.82, .12, -.82, .4, -.5, .4, .4); poly(g, '#6f7d83', .12, -.82, .4, -.5, .4, .4, .22, .4, .22, -.46, .04, -.68); poly(g, '#f2f8fa', -.6, -.56, -.4, -.82, .12, -.82, .34, -.58, .1, -.74, -.36, -.74);
      const hole = [-.5, .4, -.5, -.42, -.32, -.66, .04, -.66, .22, -.42, .22, .4]; shape(g, s > 1 ? '#120e0a' : '#a4553a', ...hole);
      if (s < 2) { g.save(); g.beginPath(); for (let i = 0; i < hole.length; i += 2) g.lineTo(hole[i], hole[i + 1]); g.clip(); for (let r = 0; r < 9; r++) { const y = .4 - r * .125; line(g, '#e3d6c0', .02, -.5, y, .22, y); for (let x = -.5 + (r % 2 ? .09 : 0); x < .22; x += .18) line(g, '#e3d6c0', .02, x, y, x, y - .125); } poly(g, '#00000022', -.14, .4, .22, .4, .22, -.66, -.14, -.66);
        if (s) { for (const [x, y] of [[-.23, -.1], [-.05, .15], [-.32, .15]]) poly(g, '#2a1712', x, y, x + .18, y, x + .18, y + .125, x, y + .125); line(g, '#2a1712', .04, -.36, -.6, -.2, -.36, -.3, -.18, -.1, .02, -.2, .2, -.02, .4); } g.restore(); }
      else { poly(g, '#a4553a', -.5, .4, -.5, -.42, -.4, -.3, -.44, -.1, -.36, .08, -.42, .4); poly(g, '#a4553a', .22, .4, .22, -.3, .14, -.12, .18, .1, .1, .4); glow(g, '#ffb347', -.14, .1, .4, .25); for (const [x, y, a] of [[-.3, .34, .3], [-.05, .36, -.2], [.3, .36, .5], [.5, .37, -.4], [.12, .3, 1]]) { g.save(); g.translate(x, y); g.rotate(a); shape(g, '#a4553a', -.09, -.045, .09, -.045, .09, .045, -.09, .045); g.restore(); } }
    },
    // A signpost at a fork: both arms, only the left one, or only the right one.
    sign(g, s) {
      shadow(g, .3); bar(g, '#6b4c3d', .1, 0, .4, 0, -.82); line(g, '#8a6a4a', .03, -.025, .36, -.025, -.78); shape(g, '#f2f8fa', -.1, -.8, 0, -.92, .1, -.8);
      if (s !== 2) { shape(g, '#c9a27e', .06, -.66, -.46, -.66, -.64, -.54, -.46, -.42, .06, -.42); poly(g, '#a8845f', .06, -.5, -.46, -.5, -.5, -.42, .06, -.42); for (const y of [-.59, -.51]) line(g, '#4a332a', .03, -.4, y, -.06, y); disc(g, '#3b3f45', 0, -.54, .03); }
      if (s !== 1) { shape(g, '#b99672', -.06, -.34, .46, -.34, .64, -.22, .46, -.1, -.06, -.1); poly(g, '#96764f', -.06, -.18, .46, -.18, .5, -.1, -.06, -.1); for (const y of [-.27, -.19]) line(g, '#4a332a', .03, .06, y, .4, y); disc(g, '#3b3f45', 0, -.22, .03); }
      for (const x of [-.14, .12]) shape(g, '#f2f8fa', x - .1, .4, x - .04, .32, x + .08, .33, x + .12, .4);
    },
    // A lantern on a gatepost: warm, out, or blue and hung with ice.
    lantern(g, s, t, calm) {
      shadow(g, .34); const f = calm ? 1 : .85 + Math.sin(t * 8) * .08 + Math.sin(t * 21) * .05, col = ['#ffd36b', '#39424a', '#8fe0ff'][s] || '#ffd36b';
      shape(g, '#8f9da3', -.22, .4, .22, .4, .17, -.34, -.17, -.34); poly(g, '#6f7d83', .03, .4, .22, .4, .17, -.34, .03, -.34); for (const y of [.14, -.1]) line(g, '#5d6a70', .02, -.19, y, .19, y); shape(g, '#a9b6bb', -.25, -.34, .25, -.34, .16, -.46, -.16, -.46);
      if (s !== 1) glow(g, col, 0, -.64, .62, .55 * f);
      shape(g, '#3b3f45', -.13, -.46, .13, -.46, .13, -.76, 0, -.9, -.13, -.76); poly(g, col, -.09, -.5, .09, -.5, .09, -.74, -.09, -.74); if (s !== 1) poly(g, '#ffffffc0', -.04, -.54, .04, -.54, .04, -.7, -.04, -.7); line(g, '#3b3f45', .025, 0, -.5, 0, -.74); line(g, INK, .03, 0, -.9, 0, -.98); g.strokeStyle = INK; g.lineWidth = .03; g.beginPath(); g.arc(0, -1.02, .045, 0, TAU); g.stroke();
      if (s === 2) { for (const [x, l] of [[-.2, .16], [-.08, .24], [.06, .18], [.19, .26]]) shape(g, '#dff6ff', x - .035, -.34, x + .035, -.34, x, -.34 + l); for (const [x, l] of [[-.11, .1], [.1, .13]]) poly(g, '#dff6ff', x - .025, -.46, x + .025, -.46, x, -.46 + l); poly(g, '#dff6ff', -.2, .4, -.17, .1, -.08, .26, 0, .12, .1, .3, .2, .16, .21, .4); }
      else shape(g, '#f2f8fa', -.24, -.36, -.14, -.44, .14, -.44, .24, -.36);
    },
    // A great fire. state from 0 (embers) to 1 (as high as a house).
    pyre(g, s, t, calm) {
      s = Math.max(0, Math.min(1, +s || 0)); const h = .32 + s * 1.25, w = calm ? 0 : Math.sin(t * 6) * .04; disc(g, '#2f4f5a55', 0, .42, .75, .22); glow(g, '#ff9a3c', 0, .1, .7 + s * .9, .35 + s * .25);
      for (const e of [-1, 1]) fire(g, e * .26, .22, h * .55, -w * e);
      fire(g, 0, .26, h, w);
      bar(g, '#573d27', .11, -.56, .38, .34, .12); bar(g, '#6b4c3d', .11, .56, .38, -.34, .12); bar(g, '#7a5632', .1, -.5, .34, .5, .34); for (const x of [-.56, .56]) ball(g, '#c9a27e', x, .38, .045); line(g, '#ff7a2f', .03, -.3, .34, .3, .34);
      if (!calm) for (let i = 0; i < 4 + Math.round(s * 6); i++) { const u = (t * (.5 + s * .4) + i * .37) % 1, x = Math.sin(i * 2.7 + t * 1.3) * (.2 + s * .25); g.globalAlpha = 1 - u; disc(g, i % 2 ? '#ffe96b' : '#ff7a2f', x, .1 - h * .6 - u * (.5 + s * .8), .03 * (1.2 - u)); } g.globalAlpha = 1;
    },
    // A gate winch: a drum on two trestles, a chain to the ground, a crank that turns.
    winch(g, s, t, calm) {
      shadow(g, .6); const a = s && !calm ? t * 4 : .7;
      for (const x of [-.34, .34]) { bar(g, '#6b4c3d', .08, x - .16, .4, x, -.18); bar(g, '#573d27', .08, x + .16, .4, x, -.18); bar(g, '#6b4c3d', .05, x - .1, .2, x + .1, .2); }
      shape(g, '#9a7650', -.3, -.34, .3, -.34, .3, -.02, -.3, -.02); poly(g, '#6b4c3d', -.3, -.14, .3, -.14, .3, -.02, -.3, -.02); for (let i = 0; i < 5; i++) { const x = -.24 + i * .12 + (s && !calm ? (t * .3) % .12 - .06 : 0); line(g, '#3b3f45', .045, x, -.33, x + .03, -.03); }
      for (const x of [-.32, .32]) { ball(g, '#59636a', x, -.18, .19, 1); disc(g, '#8b959c', x, -.18, .13); disc(g, '#3b3f45', x, -.18, .04); }
      for (let i = 0; i < 6; i++) { const u = i / 5, x = .22 + u * .42, y = -.02 + u * .42; g.save(); g.translate(x, y); g.rotate(.8 + (i % 2) * 1.2); disc(g, INK, 0, 0, .06, .6); disc(g, '#aab4b8', 0, 0, .04, .5); g.restore(); }
      const hx = -.36 + Math.cos(a) * .24, hy = -.18 + Math.sin(a) * .24; bar(g, '#3b3f45', .05, -.36, -.18, hx, hy); bar(g, '#c9a27e', .06, hx, hy, hx - .14, hy); ball(g, '#c9d3d6', -.36, -.18, .04);
    },
    // The King's standing stone, 1.8 tall: its runes burn blue until it is silenced.
    stone(g, s, t, calm) {
      shadow(g, .5); const lit = !s, p = calm ? .8 : .7 + Math.sin(t * 2.4) * .3, rune = lit ? '#8fe0ff' : '#2f3a40';
      if (lit) glow(g, '#58b8ff', 0, -.55, 1.15, .4 * p);
      shape(g, '#66747a', -.36, .4, -.42, -.55, -.24, -1.24, .08, -1.4, .32, -.95, .4, .4); poly(g, '#8a989e', -.36, .4, -.42, -.55, -.24, -1.24, .08, -1.4, -.02, -.9, -.08, .4); poly(g, '#4c585e', .2, .4, .22, -.9, .08, -1.4, .32, -.95, .4, .4); poly(g, '#f2f8fa', -.26, -1.18, .08, -1.4, .26, -1.08, .1, -1.24, -.1, -1.18);
      const R = [[-.1, -.98, [-.08, .1, 0, -.1, .08, .1]], [-.06, -.62, [-.09, -.1, .09, .1, .09, -.1, -.09, .1]], [-.08, -.26, [0, -.11, 0, .11, .1, 0, 0, -.11]], [-.04, .1, [-.09, 0, 0, -.1, .09, 0, 0, .1, -.09, 0]]];
      for (const [x, y, q] of R) { const pts = q.map((v, i) => v + (i % 2 ? y : x)); if (lit) { g.globalAlpha = p; line(g, '#dff6ff', .075, ...pts); g.globalAlpha = 1; } line(g, rune, .04, ...pts); }
      if (!lit) line(g, '#2f3a40', .035, .1, -1.3, .02, -.9, .14, -.6, .04, -.3, .16, .1); else if (!calm) for (let i = 0; i < 5; i++) { const u = (t * .35 + i * .21) % 1, x = Math.sin(i * 2.3 + t) * .5; g.globalAlpha = (1 - u) * .9; disc(g, '#dff6ff', x, .2 - u * 1.5, .03); } g.globalAlpha = 1;
      for (const x of [-.4, .34]) shape(g, '#f2f8fa', x - .12, .4, x - .04, .3, x + .1, .32, x + .14, .4);
    },
    // An archer frozen in ice, bow half drawn. Shattering, the ice flies apart and the archer stands free.
    archer(g, s, t, calm) {
      shadow(g, .5); const free = !!s, body = free ? '#4f8a5a' : '#3f7896', dark = free ? '#386642' : '#2c5a74', skin = free ? SKIN : '#9fc8dc';
      const man = () => { for (const e of [-1, 1]) line(g, free ? '#4a3528' : dark, .08, e * .07, .12, e * .09, .38); poly(g, body, -.17, .16, .17, .16, .13, -.3, -.13, -.3); poly(g, dark, .02, .16, .17, .16, .13, -.3, .02, -.3); disc(g, skin, .02, -.42, .12); poly(g, dark, -.12, -.44, .02, -.62, .16, -.44, .1, -.5, -.06, -.5);
        g.strokeStyle = free ? '#6b4c3d' : dark; g.lineWidth = .05; g.beginPath(); g.arc(.2, -.16, .34, -1.15, 1.15); g.stroke(); line(g, free ? '#f5e3c4' : '#cfeaf5', .018, .34, -.47, .1, -.16, .34, .15); line(g, free ? '#c9d3d6' : '#cfeaf5', .03, -.02, -.16, .56, -.16); line(g, body, .07, -.1, -.24, .1, -.16); };
      if (!free) { shape(g, '#9fdcf5', -.42, .4, -.5, -.5, -.22, -.98, .24, -1.02, .64, -.5, .6, .4); man(); g.globalAlpha = .55; poly(g, '#bfeaff', -.42, .4, -.5, -.5, -.22, -.98, .24, -1.02, .64, -.5, .6, .4); g.globalAlpha = 1; poly(g, '#ffffffb0', -.4, .3, -.46, -.48, -.22, -.92, -.14, -.6, -.3, -.3); line(g, '#ffffff', .03, .3, -.8, .5, -.46); line(g, '#ffffff', .025, .36, -.3, .5, .2); poly(g, '#f2f8fa', -.3, -.9, -.22, -.98, .24, -1.02, .34, -.9, .1, -.94, -.1, -.9); }
      else { man(); const u = calm ? .6 : (t * .9) % 1; g.globalAlpha = calm ? 1 : 1 - u * u; for (const [x, y, a, z] of [[-.5, -.5, -.6, 1], [.62, -.56, .7, 1.1], [-.56, .1, -1.2, .8], [.66, .06, 1.1, .9], [.06, -1.0, .1, .9], [-.3, -.9, -.4, .7], [.4, -.94, .5, .7]]) { g.save(); g.translate(x * (.7 + u * .7), y * (.7 + u * .7) + u * u * .3); g.rotate(a + u * 2); g.scale(z, z); shape(g, '#bfeaff', -.09, .06, 0, -.14, .1, .04, .02, .12); poly(g, '#fff', -.09, .06, 0, -.14, 0, .04); g.restore(); } g.globalAlpha = 1; for (const x of [-.36, .3, 0]) shape(g, '#dff6ff', x - .1, .4, x - .02, .3, x + .1, .4); }
    },
    // A hay cart. Two people hide under it, or it stands empty.
    cage(g, s, t, calm) {
      shadow(g, .7); poly(g, '#1a2a2c', -.5, .12, .5, .12, .46, .4, -.46, .4);
      if (!s) for (const [x, k] of [[-.14, 0], [.14, 1]]) { const b = calm ? 0 : Math.sin(t * 1.3 + k * 2) * .008; ball(g, WRAP[k * 2][0], x, .33, .11, .7); ball(g, SKIN, x, .24 + b, .06); poly(g, WRAP[k * 2][1], x - .08, .25 + b, x, .13 + b, x + .08, .25 + b, x + .05, .21 + b, x - .05, .21 + b); const blink = !calm && (t * .7 + k * .37) % 1 > .94; if (!blink) { disc(g, '#fff', x - .022, .245 + b, .016); disc(g, '#fff', x + .026, .245 + b, .016); disc(g, INK, x - .02, .247 + b, .009); disc(g, INK, x + .028, .247 + b, .009); } }
      bar(g, '#6b4c3d', .06, .6, .08, .98, .34); for (const x of [-.42, .42]) { ball(g, '#6b4c3d', x, .27, .15); disc(g, '#3a261b', x, .27, .1); for (let i = 0; i < 4; i++) line(g, '#9a7650', .025, x - Math.cos(i * .785) * .1, .27 - Math.sin(i * .785) * .1, x + Math.cos(i * .785) * .1, .27 + Math.sin(i * .785) * .1); disc(g, '#c9d3d6', x, .27, .03); }
      shape(g, '#9a7650', -.64, .14, .64, .14, .58, 0, -.58, 0); poly(g, '#6b4c3d', -.64, .14, .64, .14, .62, .09, -.62, .09); for (const x of [-.6, .6]) bar(g, '#6b4c3d', .05, x, .02, x * 1.06, -.3);
      shape(g, '#e3c25a', -.58, 0, -.56, -.36, -.26, -.62, .14, -.64, .52, -.4, .58, 0); poly(g, '#c9a53e', .1, 0, .14, -.64, .52, -.4, .58, 0); for (const [x, y, a] of [[-.4, -.2, .4], [-.2, -.42, -.3], [.05, -.3, .5], [.3, -.34, -.5], [-.05, -.1, -.2], [.38, -.12, .3], [-.44, -.04, -.4]]) line(g, '#fff0a8', .025, x, y, x + Math.cos(a) * .14, y - Math.sin(a) * .14); for (const x of [-.5, -.1, .34]) line(g, '#e3c25a', .03, x, .14, x - .03, .24);
    },
  };
  function draw(g, id, state = 0, t = 0, calm = false) { const f = DRAW[id]; if (!f) return false; g.save(); f(g, state, t, calm); g.restore(); return true; }
  return { draw, IDS: Object.keys(DRAW) };
})();
if (typeof module !== 'undefined') module.exports = Props;
