// All pictures are drawn in code. Units are tiles: every sprite is drawn around (0,0) in a box about 1 wide.
const Art = (() => {
  const TAU = Math.PI * 2, INK = '#16302f';
  const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  const disc = (g, c, x, y, r, s = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * s, 0, 0, TAU); g.fill(); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const PAL = [['#8d6a55', '#6b4c3d', '#b58c70', '#ff7a2f'], ['#86b6d1', '#5a8bab', '#c9e8f4', '#e9fbff'], ['#8a8577', '#625d53', '#b9b29f', '#9be04f'], ['#7c5a3a', '#573d27', '#a27c52', '#5fae4e'], ['#a9803f', '#6f5128', '#d8b469', '#ffe96b']];

  // ---- towers ----
  // A tower is drawn from its level n: each level adds to the weapon itself, and the stonework under it grows to match.
  const flame = (g, x, y, s, hot = '#ffd86b') => { poly(g, '#ff7a2f', x - .1 * s, y, x - .08 * s, y - .16 * s, x - .03 * s, y - .1 * s, x + .01 * s, y - .28 * s, x + .06 * s, y - .12 * s, x + .1 * s, y - .17 * s, x + .1 * s, y); poly(g, hot, x - .05 * s, y, x - .02 * s, y - .1 * s, x + .01 * s, y - .17 * s, x + .05 * s, y - .06 * s, x + .05 * s, y); };
  const shard = (g, x, y, w, h, tilt = 0) => { poly(g, '#c9ecf8', x - w, y, x - w * .7 + tilt * .6, y - h * .7, x + tilt, y - h, x, y); poly(g, '#6fb0d0', x, y, x + tilt, y - h, x + w * .8 + tilt * .6, y - h * .62, x + w, y); };
  const skull = (g, x, y, s) => { disc(g, '#efe8d3', x, y, .09 * s); poly(g, '#d8cfb4', x - .05 * s, y + .05 * s, x + .05 * s, y + .05 * s, x + .04 * s, y + .13 * s, x - .04 * s, y + .13 * s); disc(g, '#1f1b1b', x - .035 * s, y, .024 * s); disc(g, '#1f1b1b', x + .035 * s, y, .024 * s); };
  const leaf = (g, x, y, s, a, c = '#5fae4e') => { g.save(); g.translate(x, y); g.rotate(a); poly(g, c, 0, 0, .06 * s, -.1 * s, 0, -.24 * s, -.06 * s, -.1 * s); g.restore(); };
  const bow = (g, y, w, tip, gilt) => { const c = gilt ? '#c8962e' : '#6b4630', l = [-w, y - .15, -w * .6, y - .03, 0, y + .02, w * .6, y - .03, w, y - .15]; line(g, '#2a1a12', .115, ...l); line(g, c, .07, ...l); line(g, '#ffe0b0', .025, -w, y - .15, 0, y - .2, w, y - .15); line(g, '#2a1a12', .09, 0, y + .04, 0, y - .36); line(g, tip, .05, 0, y + .04, 0, y - .34); poly(g, '#2a1a12', 0, y - .5, .085, y - .3, -.085, y - .3); poly(g, '#e6eef0', 0, y - .46, .055, y - .32, -.055, y - .32); }; // a crossbow: curved limbs, string, a bolt with a steel head
  const crow = (g, x, y, s) => { poly(g, '#23222b', x - .12 * s, y + .06, x, y - .08, x + .13 * s, y + .02, x, y + .07); disc(g, '#23222b', x + .06 * s, y - .06, .055); poly(g, '#e6a93c', x + .1 * s, y - .08, x + .18 * s, y - .04, x + .1 * s, y - .03); };
  const GOLD = '#f3cf73';
  const TOP = [
    [ // Hearthguard
      (g, n) => { poly(g, '#4a332a', -.13, .1, .13, .1, .09, -.15 - n * .02, -.09, -.15 - n * .02); poly(g, '#8a6a4a', -.13, .1, 0, .1, 0, -.15 - n * .02, -.09, -.15 - n * .02); line(g, '#c9d3d6', .03, -.12, .02, .12, .02); if (n > 4) bow(g, -.34, .22, GOLD, 1); if (n > 2) bow(g, -.2, .25 + n * .01, '#ffb02e', n > 3); bow(g, -.02, .26 + n * .02, '#ff7a2f', n > 5); if (n > 1) for (const s of [-1, 1]) line(g, '#ff7a2f', .045, s * .09, -.05, s * .11, -.32); if (n > 3) flame(g, 0, n > 4 ? -.62 : -.5, .6); },
      (g, n) => { if (n > 2) for (const s of [-1, 1]) flame(g, s * .25, .02, .8 + n * .08); poly(g, '#3f3a3c', -.24, -.05, .24, -.05, .15, .14, -.15, .14); if (n > 3) line(g, GOLD, .045, -.25, -.05, .25, -.05); const h = 1 + (n - 1) * .13; poly(g, '#ff7a2f', -.2, -.05, -.17, -.28 * h, -.07, -.18 * h, .02, -.46 * h, .1, -.2 * h, .18, -.3 * h, .2, -.05); poly(g, '#ffd86b', -.1, -.05, -.05, -.17 * h, .02, -.29 * h, .08, -.13 * h, .1, -.05); if (n > 4) poly(g, '#e9fbff', -.05, -.05, -.02, -.12 * h, .02, -.2 * h, .05, -.05); },
      (g, n) => { const tube = (x, y, s) => { poly(g, '#4a4546', x - .2 * s, y + .38 * s, x + .2 * s, y + .38 * s, x + .3 * s, y, x - .05 * s, y - .1 * s); if (n > 3) line(g, GOLD, .04, x - .12 * s, y + .14 * s, x + .24 * s, y + .2 * s); disc(g, '#6e6869', x + .125 * s, y - .05 * s, .18 * s, .5); disc(g, n > 4 ? '#ffe08a' : '#ff7a2f', x + .125 * s, y - .05 * s, .11 * s, .45); }; if (n > 4) tube(-.02, -.42, .72); if (n > 2) { tube(-.27, -.2, .75); tube(.17, -.2, .75); } tube(0, n > 2 ? -.12 : -.26, .9 + n * .04); if (n > 1) flame(g, .12, n > 2 ? -.16 : -.32, .5 + n * .06); },
      (g, n) => { const arms = (y, w) => { line(g, n > 3 ? '#c8962e' : '#c9a27e', .06, -w, y - .18, 0, y, w, y - .18); line(g, '#f5e3c4', .025, -w, y - .18, 0, y - .26, w, y - .18); }; line(g, '#6b4c3d', .09, 0, .1, 0, -.2 - n * .03); if (n > 2) arms(-.02, .28); if (n > 4) arms(-.32, .3); arms(-.14, .32); line(g, '#4a332a', .04, 0, -.1, 0, -.4 - n * .03); for (const x of n > 4 ? [-.17, 0, .17] : n > 1 ? [-.08, .08] : [0]) poly(g, n > 5 ? GOLD : '#d2323a', x, -.52 - n * .03, x + .09, -.34 - n * .03, x - .09, -.34 - n * .03); },
      (g, n) => { // Sun lens: a caged ember that ends as a sun on a gilded throne
        const y = -.3 - n * .025, r = .2 + n * .022; if (n > 2) for (const s of [-1, 1]) { poly(g, '#8a5a40', s * .36, .12, s * .24, .12, s * .27, y - .06, s * .33, y - .06); disc(g, n > 3 ? GOLD : '#c98a55', s * .3, y - .08, .05); } poly(g, '#a27659', -.2, .12, .2, .12, .11, y + .12, -.11, y + .12); if (n > 1) line(g, GOLD, .035, -.16, .02, .16, .02);
        const k = 6 + n * 2; for (let i = 0; i < k; i++) { const a = i * TAU / k, l = i % 2 && n > 3 ? .16 : .08; poly(g, i % 2 ? '#ffcf4a' : '#ff9d3b', Math.cos(a - .12) * (r + .03), y + Math.sin(a - .12) * (r + .03), Math.cos(a) * (r + l + n * .012), y + Math.sin(a) * (r + l + n * .012), Math.cos(a + .12) * (r + .03), y + Math.sin(a + .12) * (r + .03)); }
        disc(g, n > 3 ? '#c8962e' : '#7a5140', 0, y, r + .04); disc(g, '#ffb02e', 0, y, r); disc(g, '#ffdf6e', 0, y, r * .8); disc(g, '#fff6cf', -.03, y - .03, r * (.3 + n * .05)); if (n > 4) for (const s of [-1, 1]) flame(g, s * .3, y - .1, .7); if (n > 5) poly(g, GOLD, -.17, y - r - .06, -.2, y - r - .24, -.08, y - r - .14, 0, y - r - .32, .08, y - r - .14, .2, y - r - .24, .17, y - r - .06); }],
    [ // Rimeborn
      (g, n) => { // Shard spitter: a wolf's head carved from dark stone, spitting ice
        const y = -.2 - n * .012; if (n > 2) for (const s of [-1, 1]) shard(g, s * .27, .12, .07, .16 + n * .025, s * .05); poly(g, '#39506b', -.2, .14, .2, .14, .17, -.04, -.17, -.04); poly(g, '#4c6888', -.24, y - .02, -.2, y - .3 - n * .012, -.08, y - .16, .08, y - .16, .2, y - .3 - n * .012, .24, y - .02, .14, y + .2, -.14, y + .2); poly(g, '#39506b', .02, y - .16, .08, y - .16, .2, y - .3 - n * .012, .24, y - .02, .14, y + .2, .02, y + .2); poly(g, '#101f30', -.11, y + .06, .11, y + .06, .08, y + .19, -.08, y + .19);
        for (const x of [-.08, 0, .08]) poly(g, '#eefaff', x - .03, y + .06, x + .03, y + .06, x, y + .15); const e = n > 3 ? '#7ff0ff' : '#cfeaf5'; for (const s of [-1, 1]) { disc(g, e, s * .1, y - .04, .035 + n * .002); if (n > 1) shard(g, s * .2, y - .2, .035, .1 + n * .025, s * .06); } if (n > 4) poly(g, GOLD, -.15, y - .15, -.09, y - .27, -.03, y - .19, 0, y - .32, .03, y - .19, .09, y - .27, .15, y - .15); },
      (g, n) => { const y = -.27 - n * .03, r = .17 + n * .025; if (n > 2) for (const s of [-1, 1]) shard(g, s * .24, .12, .07, .2 + n * .04, s * .05); poly(g, '#9fd3ea', -.15, .12, .15, .12, .05, y, -.05, y); const star = (y, r, w) => { for (let i = 0; i < 3; i++) { const a = i * TAU / 6 + TAU / 12, c = Math.cos(a) * r, s = Math.sin(a) * r; line(g, '#5a9cc0', w + .03, c, y + s, -c, y - s); line(g, '#fff', w, c, y + s, -c, y - s); if (n > 3) for (const e of [-1, 1]) disc(g, '#dff5fc', c * e, y + s * e, .04); } disc(g, '#4f9cc4', 0, y, .06); }; if (n > 4) star(y + .24, r * .62, .035); star(y, r, .045); },
      (g, n) => { line(g, '#5a8bab', .09, 0, .1, 0, -.15); const s = .9 + n * .07, y = -.28 - n * .015; for (let i = 0; i < 2 + n; i++) { const x = (i / (1 + n) - .5) * .5 * s; line(g, n > 3 ? '#8fe0ff' : '#fff', .035, x, y + .17, x - .04, y + .27 + (i % 2) * .05); } if (n > 4) disc(g, '#5f7f97', 0, y - .14, .2 * s); disc(g, '#7f9fb5', -.16 * s, y + .02, .15 * s); disc(g, n > 2 ? '#8fb0c4' : '#a9c5d6', .13 * s, y - .02, .19 * s); disc(g, '#d5e6ee', .02, y - .08, .13 * s); if (n > 2) poly(g, '#ffe96b', .02, y + .08, -.07, y + .24, 0, y + .23, -.03, y + .38, .09, y + .2, .02, y + .2); },
      (g, n) => { // Icicle ballista: a timber bow as wide as the tower, loaded with ice
        const y = -.2 - n * .02, wood = n > 4 ? '#c8962e' : '#7c5231', dark = '#4f3320'; line(g, dark, .08, -.16, .14, 0, y + .1, .16, .14); const bow_ = (y, w) => { line(g, dark, .1, -w, y + .12, -w * .6, y - .05, 0, y - .1, w * .6, y - .05, w, y + .12); line(g, wood, .06, -w, y + .11, -w * .6, y - .06, 0, y - .11, w * .6, y - .06, w, y + .11); line(g, '#eef3f1', .02, -w, y + .11, 0, y + .16, w, y + .11); };
        if (n > 3) bow_(y + .16, .36); bow_(y, .36 + n * .012); const bolt = (x, l) => { poly(g, '#eefaff', x, y - .3 - l, x + .06, y - .12 - l, x + .03, y + .16, x - .03, y + .16, x - .06, y - .12 - l); poly(g, '#7fc4e6', x, y - .3 - l, x + .06, y - .12 - l, x + .03, y + .16, x, y + .16); }; if (n > 2) { bolt(-.15, -.06); bolt(.15, -.06); } bolt(0, n * .025); if (n > 1) line(g, wood, .06, -.1 - n * .02, y + .13, .1 + n * .02, y + .13); if (n > 5) poly(g, GOLD, 0, y - .5, .05, y - .43, 0, y - .36, -.05, y - .43); },
      (g, n) => { // Glacier heart: a beating core held in a ring of standing ice, violet in its depths
        const y = -.24 - n * .035, r = .15 + n * .017, k = 3 + n; const ice = (x, b, w, h, t) => { poly(g, '#8f9fe8', x - w, b, x + t, b - h, x, b); poly(g, '#4a55b0', x, b, x + t, b - h, x + w, b); poly(g, '#dfe6ff', x - w * .5, b - h * .3, x + t, b - h, x - w * .15, b - h * .35); };
        for (let i = 0; i < k; i++) { const u = (i / (k - 1) - .5) * 2; ice(u * .36, .1, .08 + n * .004, .34 + n * .045 - Math.abs(u) * .08 + (i % 2) * .07, u * .13); } disc(g, '#2c2f73', 0, y, r + .07); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, c = Math.cos(a), s = Math.sin(a); if (n > 2) poly(g, i % 2 ? '#7fd8ff' : '#dff5fc', c * (r + .04) - s * .03, y + s * (r + .04) + c * .03, c * (r + .13 + n * .008), y + s * (r + .13 + n * .008), c * (r + .04) + s * .03, y + s * (r + .04) - c * .03); }
        disc(g, '#3f7dff', 0, y, r); disc(g, '#5fd6ff', -.01, y - .01, r * .76); disc(g, '#effcff', -.03, y - .04, r * .38); ice(-.24, .17, .08, .2 + n * .018, -.06); ice(.25, .17, .08, .17 + n * .018, .05); if (n > 4) line(g, GOLD, .045, -.33, .1, -.12, .17, .14, .17, .34, .1); if (n > 5) poly(g, GOLD, -.15, y - r - .07, -.19, y - r - .22, -.07, y - r - .14, 0, y - r - .3, .07, y - r - .14, .19, y - r - .22, .15, y - r - .07); }],
    [ // Gravebound
      (g, n) => { line(g, '#5c4a3a', .06, 0, .12, 0, -.3 - n * .02); const bone = (y, t) => { line(g, '#efe8d3', .08, -.2, y - .1 * t, .2, y + .1 * t); for (const s of [-1, 1]) { disc(g, '#efe8d3', s * .23, y + .1 * t * s - .04, .055); disc(g, '#efe8d3', s * .24, y + .1 * t * s + .04, .055); } }; if (n > 2) bone(-.1, -1); bone(-.26, 1); if (n > 4) bone(-.42, -1); if (n > 1) skull(g, 0, -.38 - n * .03, .9 + n * .07); if (n > 3) for (const s of [-1, 1]) poly(g, '#d8cfb4', s * .06, -.45 - n * .03, s * .22, -.6 - n * .03, s * .1, -.36 - n * .03); },
      (g, n) => { const q = 1 + n * .03; if (n > 2) for (const s of [-1, 1]) line(g, '#5da02f', .06, s * .24, .06, s * (.32 + n * .01), -.14, s * .24, -.2 - n * .02); disc(g, '#4d483f', 0, .04, .3 * q, .5); disc(g, '#5da02f', 0, .02, .23 * q, .45); disc(g, '#b7ee6b', -.07, -.01, .07 + n * .012, .6); for (let i = 0; i < n + 1; i++) disc(g, i % 2 ? '#b7ee6b' : '#9be04f', [.1, -.03, .04, -.12, .14, -.05, .06][i], [-.14, -.25, -.33, -.13, -.27, -.42, -.5][i], .035 + (i % 3) * .012); line(g, n > 3 ? '#8a8577' : '#625d53', .05, -.28, .02, -.24, -.36, 0, -.42 - n * .015, .24, -.36, .28, .02); if (n > 1) skull(g, 0, -.44 - n * .015, .8 + n * .06); },
      (g, n) => { if (n > 2) for (const s of [-1, 1]) { poly(g, '#6a6555', s * .33, .12, s * .17, .12, s * .15, -.18 - n * .02, s * .35, -.18 - n * .02); disc(g, '#1f1b1b', s * .25, -.08, .04, 1.4); } const t = -.38 - n * .03; poly(g, '#75705f', -.15, .12, .15, .12, .19, t, 0, t - .12, -.19, t); poly(g, '#5a5549', .02, .12, .15, .12, .19, t, .02, t - .12); const eye = n > 3 ? '#b98cff' : '#1f1b1b'; disc(g, eye, -.075, t + .1, .045); disc(g, eye, .075, t + .1, .045); disc(g, '#1f1b1b', 0, t + .28, .05 + n * .006, 1.6); if (n > 1) for (const s of [-1, 1]) poly(g, '#3b372f', s * .15, t + .02, s * (.28 + n * .012), t - .12 - n * .02, s * .07, t - .06); if (n > 4) { disc(g, '#b98cff', 0, t - .16, .06); disc(g, '#f0e4ff', 0, t - .16, .03); } },
      (g, n) => { line(g, '#4f4032', .07, 0, .12, -.02, -.2, -.22, -.36); line(g, '#4f4032', .055, -.01, -.15, .2, -.3); if (n > 2) { line(g, '#4f4032', .055, 0, -.2, .02, -.5); disc(g, '#6b5a3e', .02, -.5, .13, .5); } if (n > 4) { line(g, '#4f4032', .05, 0, -.02, .32, -.08); crow(g, .32, -.14, -1); } crow(g, -.2, -.42, 1); crow(g, .18, -.38, -1); if (n > 1) crow(g, -.02, n > 2 ? -.58 : -.2, 1); if (n > 3) crow(g, -.28, -.1, 1); if (n > 5) poly(g, GOLD, -.05, -.66, -.07, -.76, 0, -.71, .05, -.8, .08, -.71, .15, -.76, .13, -.66); },
      (g, n) => { // Reaper obelisk: rises, wakes, and takes up its scythe
        const t = -.42 - n * .05; if (n > 3) for (const s of [-1, 1]) { poly(g, '#2d2c33', s * .4, .13, s * .22, .13, s * .27, t + .3, s * .35, t + .24); line(g, '#9be04f', .025, s * .31, .04, s * .31, t + .4); } if (n > 2) { line(g, '#6b5a3e', .05, .3, .14, .2, t - .1); poly(g, '#dfe7e4', .2, t - .14, -.12, t - .2, -.34, t - .02, -.1, t - .1, .2, t - .04); } poly(g, '#3b3a41', -.19, .12, .19, .12, .11, t, 0, t - .14, -.11, t); poly(g, '#26252b', .02, .12, .19, .12, .11, t, 0, t - .14); for (let i = 0; i < Math.min(4, n); i++) line(g, '#9be04f', .03, -.09, .02 - i * .13, 0, -.05 - i * .13, .08, .02 - i * .13); if (n > 1) skull(g, 0, t + .02, 1 + n * .08); if (n > 4) { disc(g, '#9be04f', -.035, t + .02, .035); disc(g, '#9be04f', .04, t + .02, .035); } if (n > 5) poly(g, GOLD, -.12, t - .07, -.15, t - .22, -.06, t - .14, 0, t - .28, .06, t - .14, .15, t - .22, .12, t - .07); }],
    [ // Wildwood
      (g, n) => { const t = -.3 - n * .04; line(g, '#6d4c2c', .09 + n * .006, 0, .12, 0, t); for (let i = 0; i < 2 + n; i++) { const s = i % 2 ? 1 : -1, y = -.02 - i * .075; poly(g, i % 3 ? '#5fae4e' : '#4c9a3f', 0, y + .05, (.22 + n * .015) * s, y - .13, 0, y - .06); } if (n > 2) for (const s of [-1, 1]) line(g, '#4c7a35', .045, 0, .1, s * .22, .06, s * .3, -.08); poly(g, '#a7d667', -.06, t + .02, .06, t + .02, 0, t - .2); if (n > 3) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; disc(g, n > 4 ? '#ff8fb8' : '#fff', Math.cos(a) * .08, t - .06 + Math.sin(a) * .08, .055); } disc(g, '#ffd23e', 0, t - .06, .05); } },
      (g, n) => { line(g, '#6d4c2c', .09, -.26, .1, -.2, -.2, -.02, -.3); line(g, '#8a6239', .08, .24, .1, .24, -.12, .06, -.22); line(g, '#573d27', .07, -.06, .12, .04, -.12, -.06, -.36 - n * .02); if (n > 2) { line(g, '#6d4c2c', .07, -.34, .14, -.36, -.1, -.24, -.24); line(g, '#573d27', .07, .34, .14, .36, -.16, .2, -.34); } if (n > 4) line(g, '#8a6239', .07, .02, .1, .16, -.24, .04, -.54); if (n > 3) { disc(g, '#ffe96b', 0, -.04, .09, .7); disc(g, '#24401d', 0, -.04, .035, 1.6); } const L = [[-.04, -.36], [.2, -.14], [-.2, -.2], [.2, -.34], [-.24, -.24], [.04, -.52], [-.34, -.06]]; for (let i = 0; i < n + 1; i++) leaf(g, L[i][0], L[i][1] + .04, 1, (i % 2 ? 1 : -1) * .6, i % 2 ? '#5fae4e' : '#7cc45a'); },
      (g, n) => { const face = (y, s, c, d, e) => { poly(g, c, -.15 * s, y, .15 * s, y, .15 * s, y - .27, -.15 * s, y - .27); poly(g, d, .03, y, .15 * s, y, .15 * s, y - .27, .03, y - .27); disc(g, e, -.06, y - .17, .035); disc(g, e, .06, y - .17, .035); line(g, '#3a2816', .03, -.06, y - .07, .06, y - .07); }, k = n > 4 ? 4 : n > 2 ? 3 : 2, h = .21; for (let i = 0; i < k; i++) face(.12 - i * h, 1.1 - i * .07, i % 2 ? '#a2573a' : '#7c5a3a', i % 2 ? '#7d3f29' : '#573d27', n > 3 ? '#fff6b8' : '#ffe96b'); const t = .12 - (k - 1) * h - .16; for (const s of [-1, 1]) { poly(g, '#a27c52', s * (.28 + n * .02), t - .1, s * .13, t - .02, s * .13, t + .12); if (n > 2) poly(g, '#5fae4e', s * (.24 + n * .01), t + .12, s * .13, t + .16, s * .13, t + .27); } if (n > 1) poly(g, '#ffe96b', .03, t - .32 - n * .01, -.08, t - .12, 0, t - .13, -.03, t - .02, .1, t - .2, .02, t - .2); },
      (g, n) => { line(g, '#573d27', .06, -.24, .12, -.2, -.48, .14, -.48); if (n > 3) line(g, '#573d27', .05, .14, -.48, .36, -.42); const hive = (x, y, s) => { disc(g, n > 4 ? '#f0b93a' : '#e0a63a', x, y, .2 * s, 1.15); for (const d of [-.1, 0, .1]) line(g, '#a8701f', .03 * s, x - .17 * s, y + d * s, x + .17 * s, y + d * s); disc(g, '#3c2711', x, y + .05 * s, .06 * s); }; if (n > 2) hive(-.2, -.1, .55 + n * .02); if (n > 3) hive(.33, -.26, .6 + n * .02); hive(.06, -.2, .92 + n * .045); for (let i = 0; i < n + 1; i++) { const x = [.3, -.12, -.3, .22, -.02, .4, -.32][i], y = [-.42, .04, -.3, .06, -.62, 0, -.5][i]; disc(g, '#fff9', x - .02, y - .035, .03); disc(g, '#ffd23e', x, y, .04); disc(g, '#3c2711', x + .015, y, .018); } },
      (g, n) => { // Elder oak: from sapling to a blossoming giant with a face
        const w = .1 + n * .018, y = -.2 - n * .05, r = .82 + n * .1; if (n > 2) for (const s of [-1, 1]) line(g, '#573d27', .06, s * .06, .08, s * .24, .12, s * .36, .2); poly(g, '#6d4c2c', -w - .03, .14, w + .03, .14, w * .7, y, -w * .7, y); poly(g, '#573d27', .03, .14, w + .03, .14, w * .7, y, .03, y); const C = n > 5 ? ['#a8701f', '#d99a2b', '#ffd86b'] : ['#2f7043', '#3f8a50', '#6bb560']; disc(g, C[0], -.23 * r, y - .04, .19 * r); disc(g, C[0], .24 * r, y - .04, .18 * r); if (n > 3) { disc(g, C[0], -.14 * r, y - .3 * r, .18 * r); disc(g, C[0], .16 * r, y - .3 * r, .17 * r); } disc(g, C[1], 0, y - .15 * r, .27 * r); disc(g, C[2], -.08 * r, y - .24 * r, .14 * r); disc(g, C[2], .15 * r, y - .1 * r, .07 * r); if (n > 1) for (let i = 0; i < n * 2; i++) disc(g, n > 5 ? '#fff6cf' : n > 3 ? '#ff9fc2' : '#eef6f2', Math.cos(i * 2.4) * (.08 + .024 * i) * r, y - .13 * r + Math.sin(i * 2.4) * (.06 + .02 * i) * r, .032); disc(g, '#ffe96b', -.05, -.02, .02 + n * .003); disc(g, '#ffe96b', .05, -.02, .02 + n * .003); if (n > 3) line(g, '#2f1d0e', .025, -.05, .07, 0, .09, .05, .07); }]];
  // Brassworks: cogs, rivets, copper coils and coins.
  const cog = (g, x, y, r, c, hub = '#3b3f45', a = 0) => { for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8, u = Math.cos(q), v = Math.sin(q); poly(g, c, x + u * r * .8 - v * r * .2, y + v * r * .8 + u * r * .2, x + u * r * 1.28 - v * r * .14, y + v * r * 1.28 + u * r * .14, x + u * r * 1.28 + v * r * .14, y + v * r * 1.28 - u * r * .14, x + u * r * .8 + v * r * .2, y + v * r * .8 - u * r * .2); } disc(g, c, x, y, r); disc(g, hub, x, y, r * .42); };
  const coin = (g, x, y, r = .09) => { disc(g, '#9a6a14', x, y + .025, r, .5); disc(g, GOLD, x, y, r, .5); disc(g, '#fff3c0', x - r * .2, y - .01, r * .5, .4); };
  const bolt = (g, x, y, s, c = '#ffe96b') => poly(g, c, x + .03 * s, y - .2 * s, x - .08 * s, y + .02 * s, x, y + .01 * s, x - .03 * s, y + .2 * s, x + .09 * s, y - .04 * s, x + .01 * s, y - .03 * s);
  TOP.push([
    (g, n) => { // Nail gun: a stubby brass barrel per two levels, on a cog
      cog(g, 0, .04, .17 + n * .008, '#8b959c'); const k = n > 4 ? 3 : n > 2 ? 2 : 1, h = .3 + n * .03; { const x = -.16 - (k - 1) * .085; poly(g, '#3b3f45', x - .15, .08, x, .08, x, -.12, x - .15, -.12); poly(g, '#59636a', x - .13, .06, x - .02, .06, x - .02, -.1, x - .13, -.1); for (const e of [-.105, -.075, -.045]) line(g, '#dfe7e9', .018, x + e, -.1, x + e, -.2); const u = -x; disc(g, '#3b3f45', u - .06, -.06, .085); disc(g, '#f4f1e4', u - .06, -.06, .06); line(g, '#d2323a', .02, u - .06, -.06, u - .03, -.1); } /* a box of nails on one side, a pressure gauge on the other */ for (let i = 0; i < k; i++) { const x = (i - (k - 1) / 2) * .17; poly(g, '#6f5128', x - .08, .06, x + .08, .06, x + .06, -h, x - .06, -h); poly(g, '#d8b469', x - .08, .06, x - .01, .06, x - .01, -h, x - .06, -h); line(g, n > 3 ? GOLD : '#a9803f', .045, x - .075, -h * .45, x + .075, -h * .45); poly(g, '#dfe7e9', x - .025, -h, x + .025, -h, x, -h - .15); } if (n > 1) for (const s of [-1, 1]) disc(g, '#ffe96b', s * .21, -.02, .035); },
    (g, n) => { // Coin press: a screw press over a growing heap of coins
      const h = .42 + n * .03; if (n > 4) cog(g, .27, -h + .06, .1, GOLD, '#6f5128', .2); for (const s of [-1, 1]) { poly(g, '#6f5128', s * .27, .14, s * .19, .14, s * .19, -h, s * .27, -h); line(g, '#d8b469', .025, s * .21, .12, s * .21, -h); } poly(g, n > 3 ? '#c8962e' : '#a9803f', -.33, -h, .33, -h, .28, -h - .11, -.28, -h - .11); line(g, '#8b959c', .08, 0, -h, 0, -.16); line(g, '#dfe7e9', .025, -.03, -h + .04, .03, -h + .08, -.03, -h + .14, .03, -h + .18); poly(g, '#59636b', -.16, -.18, .16, -.18, .13, -.08, -.13, -.08); line(g, '#3b3f45', .05, -.2, -h - .15, .2, -h - .15); for (const s of [-1, 1]) disc(g, '#d2323a', s * .2, -h - .15, .04);
      for (let i = 0; i < 2 + n * 2; i++) coin(g, [0, -.13, .13, -.06, .08, -.2, .2, 0, -.12, .12, -.02, .05, -.08, .16][i], .1 - Math.floor(i / 3) * .035 + (i % 2) * .02, .085); if (n > 5) coin(g, 0, -h - .28, .13); },
    (g, n) => { // Arc welder: copper coil between two prongs, with the arc caught in the gap
      const h = .22 + n * .03; poly(g, '#4b535a', -.2, .13, .2, .13, .15, -.02, -.15, -.02); for (let i = 0; i < 2 + Math.ceil(n / 2); i++) line(g, i % 2 ? '#e08b4a' : '#b8622b', .06, -.14, -.02 - i * .06, .14, -.05 - i * .06); const t = -.08 - h * .6; for (const s of [-1, 1]) { line(g, '#59636b', .075, s * .12, t + .08, s * (.25 + n * .008), t - h * .5, s * .1, t - h); disc(g, n > 3 ? GOLD : '#d8b469', s * .1, t - h, .05); } if (n > 2) for (const s of [-1, 1]) { line(g, '#b8622b', .05, s * .28, .13, s * .31, -.16); disc(g, '#ffe96b', s * .31, -.19, .05); } disc(g, '#fff6b866', 0, t - h * .5, .12 + n * .012); bolt(g, 0, t - h * .5, .8 + n * .13, n > 4 ? '#fff' : '#ffe96b'); },
    (g, n) => { // Harpoon gun: one long barbed spear with its rope on a drum
      disc(g, '#6f5128', -.14, .02, .12 + n * .006); for (const r of [.09, .05]) { g.strokeStyle = '#e8d5a8'; g.lineWidth = .022; g.beginPath(); g.arc(-.14, .02, r, 0, TAU); g.stroke(); } line(g, '#4b535a', .1, .04, .12, .02, -.12); if (n > 3) line(g, GOLD, .05, -.1, -.1, .16, -.14); const spear = (x, l) => { line(g, '#7c5231', .055, x, .04, x, -.36 - l); poly(g, '#dfe7e9', x - .1, -.33 - l, x, -.62 - l, x + .1, -.33 - l, x, -.4 - l); poly(g, '#8b959c', x, -.62 - l, x + .1, -.33 - l, x, -.4 - l); }; if (n > 2) { spear(-.2, -.12 + n * .01); spear(.24, -.12 + n * .01); } spear(.02, n * .025); if (n > 1) line(g, '#e8d5a8', .025, -.14, -.08, -.04, -.2, .02, -.12); if (n > 4) cog(g, .2, .04, .09, GOLD); },
    (g, n) => { // Thunder engine: a boiler, a great flywheel, and a crown of lightning
      const y = -.24 - n * .02; if (n > 2) for (const s of [-1, 1]) { poly(g, '#59636b', s * .4, .13, s * .27, .13, s * .29, y - .18, s * .38, y - .18); disc(g, '#ffe96b', s * .335, y - .2, .05 + n * .004); } poly(g, '#6f5128', -.25, .14, .25, .14, .23, y, -.23, y); poly(g, '#a9803f', -.25, .14, -.02, .14, -.02, y, -.23, y); disc(g, '#d8b469', 0, y, .23, .42); for (const h of [.02, -.12]) line(g, n > 3 ? GOLD : '#4b3518', .03, -.24, h, .24, h); cog(g, 0, -.05, .13 + n * .012, n > 3 ? GOLD : '#8b959c', '#2b3138', n * .2);
      const t = y - .2 - n * .02; line(g, '#4b535a', .09, 0, y, 0, t); for (let i = 0; i < 1 + Math.ceil(n / 2); i++) line(g, '#e08b4a', .05, -.09, y - .04 - i * .06, .09, y - .06 - i * .06); disc(g, '#ffe96b55', 0, t, .2 + n * .02); disc(g, '#dfe7e9', 0, t, .11 + n * .008); disc(g, '#fff', -.03, t - .03, .05); if (n > 1) for (const s of [-1, 1]) { g.save(); g.translate(s * (.17 + n * .012), t - .03); g.rotate(s * .9); bolt(g, 0, 0, .8 + n * .08); g.restore(); } if (n > 4) bolt(g, 0, t - .24, 1.1, '#fff6b8'); if (n > 5) poly(g, GOLD, -.15, t - .1, -.19, t - .25, -.07, t - .17, 0, t - .33, .07, t - .17, .19, t - .25, .15, t - .1); }]);
  const POST = [(g, x, y, s) => { poly(g, '#4a332a', x - .04, y + .16, x + .04, y + .16, x + .05, y, x - .05, y); flame(g, x, y + .01, .75 * s); }, (g, x, y, s) => shard(g, x, y + .16, .06 * s, .34 * s, Math.sign(x) * .04), (g, x, y, s) => { line(g, '#5c4a3a', .035, x, y + .16, x, y); skull(g, x, y - .04, .8 * s); }, (g, x, y, s) => { leaf(g, x, y + .16, 1.25 * s, Math.sign(x) * .5); leaf(g, x, y + .16, 1.1 * s, Math.sign(x) * -.15, '#7cc45a'); }, (g, x, y, s) => { line(g, '#6f5128', .06, x, y + .16, x, y); cog(g, x, y - .03, .07 * s, '#d8b469'); }];

  // The stonework. All of it is painted in the owner's colour, so it is clear whose tower it is without marking the ground.
  const hue = (f, k) => Sim.EL[Sim.FACTIONS[f].towers[k].el].col;
  function base(g, f, k, n, own) {
    const [m, d, l] = PAL[f], w = (k === 4 ? .42 : .36) + n * .008, h = (n - 1) * .02, c = own || d;
    disc(g, '#2f4f5a44', .06, .39, w + (n > 2 ? .15 : .07), .42);
    if (n > 2) { const u = w + .09; poly(g, '#9aa8ad', -u, .33, u, .33, u - .04, .49, -u + .04, .49); poly(g, '#6f7d83', .05, .33, u, .33, u - .04, .49, .05, .49); line(g, '#dfe8ea', .025, -u, .33, u, .33); if (n > 4) for (const s of [-1, 1]) { disc(g, '#5a3c00', s * (u - .07), .41, .05); disc(g, GOLD, s * (u - .07), .41, .035); } } // from level 3 the tower stands on a stone step, gold studs at 5
    if (n > 2) for (const s of [-1, 1]) POST[f](g, s * (w - .01), -.04 - h, .75 + n * .07);
    poly(g, c, -w, .1 - h, w, .1 - h, w - .02, .28, -w + .02, .28); poly(g, c, -w - .01, .24, w + .01, .24, w - .04, .43, -w + .04, .43);
    poly(g, '#0000002e', .05, .1 - h, w, .1 - h, w - .02, .24, w + .01, .24, w - .04, .43, .05, .43); line(g, '#0003', .025, -w + .01, .245, w - .01, .245);
    if (n > 1) line(g, n > 3 ? GOLD : l, .035, -w, .24, w, .24); if (n > 4) line(g, GOLD, .03, -w + .04, .42, w - .04, .42);
    disc(g, c, 0, .1 - h, w, .4); disc(g, '#ffffff66', 0, .1 - h, w, .4); disc(g, hue(f, k), 0, .108 - h, w * .84, .38); disc(g, m, 0, .118 - h, w * (.74 - n * .035), .38);
  }
  // What every tower of a builder stands in, from level 1: stakes, ice, bones, roots or brass. w widens it for the big tower.
  const COLLAR = [
    (g, n, w) => { for (const x of [-.29, -.15, 0, .15, .29]) { const h = .1 + n * .012 + (x ? 0 : .03); poly(g, '#3a261b', x * w - .065, .13, x * w + .065, .13, x * w + .065, -h + .03, x * w, -h - .05, x * w - .065, -h + .03); poly(g, '#9a7650', x * w - .05, .12, x * w + .05, .12, x * w + .05, -h + .03, x * w, -h - .03, x * w - .05, -h + .03); poly(g, '#6b4c3d', x * w + .005, .12, x * w + .05, .12, x * w + .05, -h + .03, x * w + .005, -h - .025); } line(g, '#3b4247', .045, -.33 * w, .06, .33 * w, .06); for (const x of [-.22, 0, .22]) disc(g, '#c9d3d6', x * w, .06, .018); },
    (g, n, w) => { for (const [x, l] of [[-.3, -.1], [-.16, -.04], [.16, .04], [.3, .1]]) { const h = .16 + n * .02 + Math.abs(l) * .4; poly(g, '#2f6f96', x * w - .07, .13, x * w + .07, .13, x * w + l, -h - .02); poly(g, '#9fdcf5', x * w - .055, .12, x * w + .055, .12, x * w + l, -h); poly(g, '#e9fbff', x * w - .055, .12, x * w - .01, .12, x * w + l, -h); } },
    (g, n, w) => { for (const s of [-1, 1]) { for (const x of [.3, .2]) { line(g, '#3a3528', .075, s * x * w, .12, s * (x + .04) * w, -.02 - n * .01, s * (x - .07) * w, -.12 - n * .012); line(g, '#efe8d3', .045, s * x * w, .12, s * (x + .04) * w, -.02 - n * .01, s * (x - .07) * w, -.12 - n * .012); } disc(g, '#3a3528', s * .33 * w, .1, .075); disc(g, '#f4eedc', s * .33 * w, .1, .06); disc(g, INK, s * .33 * w - .02, .09, .014); disc(g, INK, s * .33 * w + .02, .09, .014); } },
    (g, n, w) => { for (const s of [-1, 1]) { line(g, '#3d2a16', .085, s * .34 * w, .13, s * .3 * w, 0, s * .2 * w, -.06 - n * .01); line(g, '#7a5632', .055, s * .34 * w, .13, s * .3 * w, 0, s * .2 * w, -.06 - n * .01); for (const [x, y, r] of [[.33, -.02, .5], [.24, -.1, -.3], [.36, .08, 1]]) { g.save(); g.translate(s * x * w, y - n * .008); g.rotate(s * r); poly(g, '#2f5a1f', 0, -.1, .06, 0, 0, .1, -.06, 0); poly(g, '#7ec850', 0, -.085, .045, 0, 0, .085, -.045, 0); g.restore(); } } },
    (g, n, w) => { poly(g, '#3b2a10', -.33 * w, .13, .33 * w, .13, .29 * w, -.01, -.29 * w, -.01); poly(g, '#c9a04a', -.31 * w, .12, .31 * w, .12, .275 * w, .005, -.275 * w, .005); poly(g, '#8f6a22', .04, .12, .31 * w, .12, .275 * w, .005, .04, .005); for (const x of [-.22, -.08, .08, .22]) disc(g, '#fff0c0', x * w, .065, .02); line(g, '#3b2a10', .085, .3 * w, .06, .4 * w, .06, .4 * w, -.1 - n * .01); line(g, '#b87333', .055, .3 * w, .06, .4 * w, .06, .4 * w, -.1 - n * .01); disc(g, '#ffffffb0', .4 * w, -.17 - n * .01, .05); },
  ];
  const grow = (k, n) => k === 4 ? (1.02 + n * .095) * (n > 5 ? 1.14 : 1) : (1 + n * .07) * (n > 5 ? 1.09 : 1); // the weapon is what tells towers apart: big from level 1
  function tower(g, f, k, lv, own, part = 0) {
    if (part < 2) {
    // Light on the snow in the colour of the damage type: none at level 1, a wide pool at level 6.
    if (lv > 1) { const r = .42 + lv * .055, q = g.createRadialGradient(0, 0, .1, 0, 0, r); q.addColorStop(0, hue(f, k)); q.addColorStop(1, hue(f, k) + '00'); g.save(); g.translate(0, .3); g.scale(1, .55); g.globalAlpha = .25 + lv * .11; g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
    base(g, f, k, lv, own); g.save(); g.translate(0, -(lv - 1) * .02); COLLAR[f](g, lv, k === 4 ? 1.16 : 1); g.restore(); }
    if (part !== 1) { g.save(); g.translate(0, -(lv - 1) * .02); const s = grow(k, lv); g.scale(s, s); TOP[f][k](g, lv); g.restore(); }
    if (own && lv > 1 && part !== 2) { const gold = lv > 4; poly(g, gold ? '#5a3c00' : '#0b2220', -.13, .2, .13, .2, .13, .37, 0, .44, -.13, .37); poly(g, gold ? GOLD : lv > 2 ? '#e8eef0' : '#c98a55', -.105, .22, .105, .22, .105, .355, 0, .41, -.105, .355); g.fillStyle = '#12201f'; g.font = '800 .2px "Alegreya Sans",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(0, .3); g.scale(.05, .05); g.font = '800 4px "Alegreya Sans",sans-serif'; g.fillText(lv, 0, .1); g.restore(); }
  }
  // Small things that never stop moving, one kind per damage type, at every level: t seconds, i the tower's id.
  function idle(g, f, k, lv, t, i) {
    const e = Sim.FACTIONS[f].towers[k].el, col = hue(f, k), n = 2 + (lv > 2) + (lv > 4), h = k === 4 ? .75 : .5, fr = x => x - Math.floor(x);
    for (let j = 0; j < n; j++) {
      const a = fr(t * (e === 'storm' ? 1.1 : .45) + j / n + i * .37), b = Math.sin(i * 5.1 + j * 2.4) * .22, z = Math.sin(a * Math.PI); g.globalAlpha = z;
      if (e === 'fire') { disc(g, a < .5 ? '#ffd86b' : '#ff7a2f', b + Math.sin(t * 5 + j) * .04, -.2 - a * h, .045 * (1.3 - a)); }
      else if (e === 'frost') { const x = b + Math.sin(t * 2 + j * 3) * .08, y = -h + a * .7; line(g, '#fff', .025, x - .045, y, x + .045, y); line(g, '#fff', .025, x, y - .045, x, y + .045); }
      else if (e === 'poison') { g.strokeStyle = col; g.lineWidth = .025; g.beginPath(); g.arc(b, -.1 - a * h, .03 + a * .03, 0, TAU); g.stroke(); }
      else if (e === 'storm') { if (a < .3) { const x = b * 1.6, y = -.35 + b; line(g, '#fff6b8', .035, x, y - .16, x + .06, y - .04, x - .03, y, x + .04, y + .14); } }
      else if (e === 'shadow') { const q = t * 1.6 + j * TAU / n; disc(g, col, Math.cos(q) * .3, -.25 + Math.sin(q) * .11, .04); }
      else if (j < 2 && a < .35) { const x = b, y = -.3 + b * .5, r = .09 * z; line(g, '#fff', .025, x - r, y, x + r, y); line(g, '#fff', .025, x, y - r, x, y + r); }
    }
    g.globalAlpha = 1;
  }
  // Townsfolk, about half a builder tall. work: chopping, otherwise walking.
  function folk(g, c, t, run) {
    const s = Math.sin(t * (run ? 14 : 8)) * .07; disc(g, '#2f4f5a55', 0, .3, .15, .4); for (const e of [-1, 1]) line(g, '#3a2a20', .06, e * .04, .14, e * .04 + s * e, .29);
    poly(g, c, -.13, .2, .13, .2, .08, -.08, -.08, -.08); disc(g, '#e0b493', .02, -.14, .085); poly(g, '#6d4a37', -.08, -.15, .11, -.15, .02, -.29); if (run) for (const e of [-1, 1]) line(g, c, .05, e * .08, 0, e * .17, -.16 - Math.abs(s));
  }
  function raven(g, t) { const w = Math.sin(t * 9) * .16; line(g, '#23222b', .05, -.3, -w, 0, .03, .3, -w); disc(g, '#23222b', 0, .03, .06); }

  // Moving light over high-level towers: level 4 and up for the big tower, 5 and up for the rest.
  const lively = (k, lv) => lv > (k === 4 ? 3 : 4);
  function aura(g, f, k, lv, t) {
    const big = k === 4, y = big ? -.42 - lv * .05 : -.3, r = big ? .5 + lv * .035 : .4, col = hue(f, k), q = big ? lv : lv - 2;
    if (big && lv > 4) { const p = .5 + Math.sin(t * 2.4) * .12; g.globalAlpha = p * .45; for (let i = 0; i < 8; i++) { const a = t * .35 + i * TAU / 8, e = r + .28 + (i % 2) * .14; poly(g, col, Math.cos(a - .1) * .3, y + Math.sin(a - .1) * .3, Math.cos(a) * e, y + Math.sin(a) * e, Math.cos(a + .1) * .3, y + Math.sin(a + .1) * .3); } }
    g.globalAlpha = 1; for (let i = 0; i < q; i++) { const a = t * 1.3 + i * TAU / q, x = Math.cos(a) * r, z = y + .16 + Math.sin(a) * r * .38; g.globalAlpha = Math.sin(a) < -.2 ? .45 : 1; disc(g, '#16302f55', x, z, .06); disc(g, col, x, z, .042); disc(g, '#fff', x - .01, z - .01, .018); }
    g.globalAlpha = 1;
  }

  // Fully upgraded: a turning ring of runes on the snow and a shaft of light behind the tower. Both are painted once per colour and kept.
  const kept = {}; function glowRing(col) {
    if (kept[col]) return kept[col]; const cv = document.createElement('canvas'); cv.width = cv.height = 192; const g = cv.getContext('2d'); g.translate(96, 96); const q = g.createRadialGradient(0, 0, 20, 0, 0, 94); q.addColorStop(0, col); q.addColorStop(.8, col + 'dd'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(-96, -96, 192, 192); g.beginPath(); g.arc(0, 0, 84, 0, TAU); const d = g.createRadialGradient(0, 0, 10, 0, 0, 84); d.addColorStop(0, col); d.addColorStop(.55, '#16122ecc'); d.addColorStop(1, '#16122ef2'); g.fillStyle = d; g.fill();
    for (const [r, w, c] of [[84, 7, GOLD], [61, 3, GOLD]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); g.translate(0, -73); g.strokeStyle = i % 3 ? '#fff' : GOLD; g.lineWidth = 3; g.beginPath(); const z = [[-5, 7, 0, -7, 5, 7], [0, -7, 0, 7, 6, 0, 0, -7], [-5, -6, 5, 6, 5, -6, -5, 6], [-5, 0, 0, -7, 5, 0, 0, 7, -5, 0]][i % 4]; for (let j = 0; j < z.length; j += 2) g.lineTo(z[j], z[j + 1]); g.stroke(); g.restore(); }
    return kept[col] = cv;
  }
  function shaft(col) { const id = 's' + col; if (kept[id]) return kept[id]; const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const g = cv.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, col + '00'); q.addColorStop(1, col + 'cc'); g.fillStyle = q; g.fillRect(0, 0, 64, 128); g.globalCompositeOperation = 'destination-in'; const e = g.createLinearGradient(0, 0, 64, 0); e.addColorStop(0, '#0000'); e.addColorStop(.5, '#000'); e.addColorStop(1, '#0000'); g.fillStyle = e; g.fillRect(0, 0, 64, 128); return kept[id] = cv; }
  function crowned(g, f, k, t) { // drawn under the tower
    const col = hue(f, k), r = k === 4 ? 1.02 : .86; g.save(); g.translate(0, .26); g.scale(1, .56); g.rotate(t * .5); g.drawImage(glowRing(col), -r, -r, r * 2, r * 2); g.restore();
    g.globalAlpha = .75 + Math.sin(t * 2.2) * .2; g.drawImage(shaft(col), -.5, -1.7, 1, 2); g.globalAlpha = 1;
  }
  function crown(g, f, k, t) { // drawn over it: a star of light at the top, and shards that circle it
    const col = hue(f, k), y = k === 4 ? -1.02 : -.8, z = .17 + Math.sin(t * 3) * .03; for (const [c, m] of [[col, 1.5], ['#fff', .8]]) for (const a of [0, Math.PI / 2]) { const x = Math.cos(a) * z * m, w = Math.sin(a) * z * m; poly(g, c, -x, y - w, -w * .16, y + x * .16, x, y + w, w * .16, y - x * .16); }
    for (let i = 0; i < 3; i++) { const a = t * 1.1 + i * TAU / 3, x = Math.cos(a) * .5, w = -.25 + Math.sin(a) * .2; g.globalAlpha = Math.sin(a) < 0 ? .5 : 1; poly(g, GOLD, x, w - .13, x + .05, w, x, w + .1, x - .05, w); poly(g, '#fff8dc', x, w - .13, x + .02, w, x, w + .1, x - .05, w); } g.globalAlpha = 1;
  }
  // What a tower's final form wears, so that the two choices of one tower never look alike. Drawn in two passes, behind the
  // tower (back = 1) and in front of it. kind says what the choice does: orbit (shoots n at once), reach, wide (bigger blast),
  // power (hits harder), bind (slows or freezes), venom, curse, blade, bond (boosts neighbors), coin, wing (reaches fliers), arc.
  // Every kind of final form has a colour of its own (the tower is dyed in it, and so are its shots) and a big piece that
  // changes the tower's outline, so the two choices of one tower can be told apart at a glance.
  const TONE = { orbit: '#ffb62e', reach: '#3ddc84', power: '#ff3b5c', bind: '#58b8ff', wide: '#ff8a2a', wing: '#f2f8ff', venom: '#7be04a', curse: '#b46bff', blade: '#d2323a', bond: '#8fe36b', coin: '#ffd23d', arc: '#6be0ff' };
  const flavor = v => v.pays ? 'coin' : v.buff ? 'bond' : v.air ? 'wing' : v.ramp || v.rampMax ? 'arc' : v.exec ? 'blade' : v.shred ? 'curse' : v.poison && !v.multi ? 'venom' : v.stun || v.slow ? 'bind' : v.multi ? 'orbit' : v.splash ? 'wide' : v.r ? 'reach' : 'power';
  // A few finals have a colour that fits their name better than the colour of their kind.
  const TINT = { Bonfire: '#ff8a2a', 'White fire': '#ffffff', 'Wide frost': '#eef6ff', Hailstorm: '#ffe14a', 'Heavy hail': '#9a7bff', Ironwood: '#b4bcc4', Thunderhead: '#6be0ff', Ravens: '#7a6bd0', Miasma: '#b46bff' }, tone = v => TINT[v.n] || TONE[flavor(v)];
  const shape = (g, c, ...p) => { line(g, INK, .09, ...p, p[0], p[1]); poly(g, c, ...p); };
  const knob = (g, c, x, y, r) => { disc(g, INK, x, y, r + .04); disc(g, c, x, y, r); disc(g, '#ffffffb0', x - r * .3, y - r * .3, r * .35); };
  function frame(g, kind, t, back, top, c) {
    const lite = '#fff', two = [-1, 1];
    if (kind === 'orbit') { if (back) return; for (const s of two) { line(g, INK, .15, s * .2, -.16, s * .62, -.36); line(g, '#9a7a3a', .08, s * .2, -.16, s * .62, -.36); line(g, INK, .17, s * .66, -.42, s * .9, -.78); line(g, c, .1, s * .66, -.42, s * .9, -.78); knob(g, c, s * .66, -.4, .14); } }
    else if (kind === 'reach') { if (back) return; const w = Math.sin(t * 3) * .05, y = top - .95; line(g, INK, .12, 0, top + .1, 0, y); line(g, '#e3ecee', .055, 0, top + .1, 0, y); shape(g, c, 0, y, .56, y + .14 + w, 0, y + .32); poly(g, '#ffffff70', 0, y, .56, y + .14 + w, 0, y + .12); line(g, INK, .11, -.24, top - .38, .24, top - .38); line(g, c, .055, -.24, top - .38, .24, top - .38); knob(g, lite, 0, y - .04, .07); }
    else if (kind === 'power') { if (!back) return; const p = 1 + Math.sin(t * 4) * .05, o = [], m = []; for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + t * .25, r = (i % 2 ? .5 : .88) * p; o.push(Math.cos(a) * r, top + .22 + Math.sin(a) * r); m.push(Math.cos(a) * r * .72, top + .22 + Math.sin(a) * r * .72); } shape(g, c, ...o); poly(g, '#ffc2b0', ...m); disc(g, c, 0, top + .22, .34); }
    else if (kind === 'bind') { if (back) return; for (const s of two) { shape(g, c, s * .32, .12, s * .8, -.12, s * .88, -.62, s * .58, -1.02, s * .68, -.58, s * .56, -.2); poly(g, '#ffffffb0', s * .72, -.2, s * .8, -.58, s * .64, -.9, s * .72, -.58); } }
    else if (kind === 'wide') { if (!back) return; disc(g, INK, 0, .22, .98, .56); disc(g, c, 0, .22, .92, .55); disc(g, '#6b3210', 0, .22, .7, .52); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .4, x = Math.cos(a) * .81, y = .22 + Math.sin(a) * .44; disc(g, INK, x, y, .1); disc(g, '#ffe3a8', x, y, .06); } }
    else if (kind === 'venom') { if (back) return; for (const s of two) { line(g, INK, .18, s * .25, -.3, s * .62, -.44, s * .68, -.14); line(g, '#3d6b2a', .1, s * .25, -.3, s * .62, -.44, s * .68, -.14); const u = (t * .9 + (s > 0 ? .5 : 0)) % 1; knob(g, c, s * .68, -.06 + u * .42, .09 * (1 - u * .5)); } }
    else if (kind === 'curse') { if (back) return; for (const s of two) shape(g, c, s * .14, top + .04, s * .62, top - .52, s * .46, top - .02, s * .3, top + .18); knob(g, lite, 0, top + .1, .1); disc(g, c, 0, top + .1, .05); }
    else if (kind === 'bond') { if (!back) return; g.lineWidth = .17; g.strokeStyle = INK; g.beginPath(); g.ellipse(0, top + .25, .78, .78, 0, 0, TAU); g.stroke(); g.lineWidth = .09; g.strokeStyle = c; g.stroke(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * .4, x = Math.cos(a) * .78, y = top + .25 + Math.sin(a) * .78; shape(g, i % 2 ? '#ffd0e8' : c, x, y - .17, x + .11, y, x, y + .17, x - .11, y); } }
    else if (kind === 'coin') { if (back) return; for (const s of two) for (let i = 0; i < 4; i++) { disc(g, INK, s * .64, .3 - i * .085, .2, .42); disc(g, i % 2 ? '#e0a92c' : c, s * .64, .29 - i * .085, .17, .4); } }
    else if (kind === 'arc') { if (back) return; for (const s of two) { line(g, INK, .14, s * .22, top + .2, s * .54, top - .45); line(g, '#cfd9dc', .07, s * .22, top + .2, s * .54, top - .45); knob(g, c, s * .54, top - .47, .1); } if (Math.floor(t * 12) % 3) { const j = Math.sin(t * 40) * .08; line(g, c, .09, -.54, top - .47, -.2, top - .62 + j, .12, top - .36 - j, .54, top - .47); line(g, lite, .035, -.54, top - .47, -.2, top - .62 + j, .12, top - .36 - j, .54, top - .47); } }
  }
  // A tower sprite dyed in the colour of its final form. The foot keeps the owner's colour.
  function dye(cv, tone, a, foot) {
    const s = document.createElement('canvas'); s.width = cv.width; s.height = cv.height; const q = s.getContext('2d'); q.drawImage(cv, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = tone; q.fillRect(0, 0, s.width, s.height);
    const g = cv.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, cv.width, foot); g.clip(); g.globalCompositeOperation = 'color'; g.globalAlpha = a; g.drawImage(s, 0, 0); g.restore(); return cv;
  }
  // The whole final form in one call, for pictures: a card, a sheet. px is the size of a tile in pixels.
  const made = {};
  function final(g, f, k, i, own, t, px = 48) {
    const v = Sim.FACTIONS[f].towers[k].fin[i], kind = flavor(v), col = Sim.FACTIONS[f].towers[k].el === 'sharp' ? '#ffe08a' : hue(f, k), top = k === 4 ? -1.15 : -.85, id = [f, k, i, own, px].join('/');
    let im = made[id]; if (!im) { im = made[id] = document.createElement('canvas'); const z = Math.ceil(px * 3.4); im.width = im.height = z; const q = im.getContext('2d'); q.translate(z / 2, z * .7); q.scale(px * 1.14, px * 1.14); tower(q, f, k, Sim.MAXLV, own); dye(im, tone(v), .62, z * .7 + px * .06); }
    crowned(g, f, k, t); finale(g, kind, v.multi || 0, t, col, 1, top, tone(v)); g.drawImage(im, -im.width / 2 / px, -im.height * .7 / px, im.width / px, im.height / px); crown(g, f, k, t); finale(g, kind, v.multi || 0, t, col, 0, top, tone(v));
  }
  function finale(g, kind, n, t, col, back, top = -.85, c = TONE[kind]) {
    const lite = '#fff', A = g.globalAlpha; frame(g, kind, t, back, top, c);
    if (kind === 'orbit') { const k = Math.max(2, Math.min(6, n)); for (let i = 0; i < k; i++) { const a = t * 1.9 + i * TAU / k, s = Math.sin(a); if ((s < 0) !== !!back) continue; const x = Math.cos(a) * .62, y = -.34 + s * .2; for (let j = 3; j > 0; j--) { const b = a - j * .16; g.globalAlpha = A * (back ? .3 : .5) * (1 - j * .25); disc(g, col, Math.cos(b) * .62, -.34 + Math.sin(b) * .2, .12 - j * .02); } g.globalAlpha = A * (back ? .6 : 1); disc(g, '#12302e', x, y, .155); disc(g, col, x, y, .13); disc(g, lite, x - .025, y - .03, .06); } }
    else if (kind === 'reach') { if (!back) return; for (let i = 0; i < 2; i++) { const u = (t * .45 + i * .5) % 1; g.globalAlpha = A * (1 - u) * .8; g.strokeStyle = i ? lite : col; g.lineWidth = .05; g.beginPath(); g.ellipse(0, .22, .5 + u * 1.15, (.5 + u * 1.15) * .56, 0, 0, TAU); g.stroke(); } }
    else if (kind === 'wide') { if (!back) return; g.strokeStyle = col; g.lineWidth = .07; g.setLineDash([.22, .16]); g.lineDashOffset = -t * .5; g.globalAlpha = A * .85; g.beginPath(); g.ellipse(0, .22, 1.08, .6, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.strokeStyle = lite; g.lineWidth = .025; g.globalAlpha = A * .6; g.beginPath(); g.ellipse(0, .22, .96, .53, 0, 0, TAU); g.stroke(); }
    else if (kind === 'power') { if (back) return; const y = -.82, p = .5 + Math.sin(t * 4) * .5; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * .6, r0 = .2, r1 = .36 + (i % 2 ? .1 : .2) * (.6 + p * .4); g.globalAlpha = A * (.55 + p * .4); poly(g, i % 2 ? '#ffd86b' : col, Math.cos(a - .12) * r0, y + Math.sin(a - .12) * r0, Math.cos(a) * r1, y + Math.sin(a) * r1, Math.cos(a + .12) * r0, y + Math.sin(a + .12) * r0); } g.globalAlpha = A * (.3 + p * .25); disc(g, col, 0, y, .34); g.globalAlpha = A; disc(g, lite, 0, y, .09 + p * .03); }
    else if (kind === 'bind') { const k = 4; for (let i = 0; i < k; i++) { const a = -t * 1.3 + i * TAU / k, s = Math.sin(a); if ((s < 0) !== !!back) continue; const x = Math.cos(a) * .58, y = .02 + s * .2; g.globalAlpha = A * (back ? .6 : 1); poly(g, '#12302e', x, y - .36, x + .13, y - .02, x, y + .16, x - .13, y - .02); poly(g, col, x, y - .32, x + .1, y - .02, x, y + .13, x - .1, y - .02); poly(g, lite, x, y - .32, x + .03, y - .02, x, y + .13, x - .1, y - .02); } if (back) { g.globalAlpha = A * .22; g.fillStyle = col; g.beginPath(); g.ellipse(0, .24, .8, .44, 0, 0, TAU); g.fill(); } }
    else if (kind === 'venom') { if (back) return; for (let i = 0; i < 6; i++) { const u = (t * .5 + i * .37) % 1, x = Math.sin(i * 2.4 + t) * .34, y = .1 - u * 1.1; g.globalAlpha = A * (1 - u) * .95; disc(g, '#12302e', x, y, .085 + (i % 3) * .03); disc(g, col, x, y, .07 + (i % 3) * .03); disc(g, lite, x - .02, y - .02, .025); } }
    else if (kind === 'curse') { if (back) return; for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) { const u = ((t * .35 + i / 3) % 1) + j * .03, a = u * 7 + i * 2.1, r = .5 * (1 - u * .6); if (u > 1) continue; g.globalAlpha = A * (1 - u) * (.75 - j * .09); disc(g, j ? col : lite, Math.cos(a) * r, .1 - u * 1.25 + Math.sin(a) * r * .3, .07 - j * .007); } }
    else if (kind === 'blade') { if (back) return; const y = -1.12 + Math.sin(t * 2) * .04, w = Math.sin(t * 1.4) * .25; g.save(); g.translate(0, y); g.rotate(w); g.scale(1.5, 1.5); poly(g, '#3a1216', -.42, -.02, -.2, -.2, .2, -.2, .42, -.02, .2, -.1, -.2, -.1); poly(g, col, -.38, -.03, -.19, -.17, .19, -.17, .38, -.03, .2, -.12, -.2, -.12); poly(g, lite, -.3, -.06, -.17, -.15, .0, -.165, -.17, -.13); g.restore(); g.globalAlpha = A * (.4 + Math.sin(t * 5) * .3); disc(g, lite, .3 * Math.cos(w), y - .1 + .3 * Math.sin(w), .05); }
    else if (kind === 'bond') { if (!back) return; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8, u = (t * .7 + i * .25) % 1; for (let j = 0; j < 3; j++) { const r = .55 + ((u + j / 3) % 1) * 1.2, x = Math.cos(a) * r, y = .22 + Math.sin(a) * r * .56; g.globalAlpha = A * (1 - ((u + j / 3) % 1)); poly(g, '#12302e', x - Math.sin(a) * .16, y + Math.cos(a) * .09, x + Math.cos(a) * .2, y + Math.sin(a) * .11, x + Math.sin(a) * .16, y - Math.cos(a) * .09); poly(g, j % 2 ? lite : '#ffd86b', x - Math.sin(a) * .12, y + Math.cos(a) * .065, x + Math.cos(a) * .15, y + Math.sin(a) * .085, x + Math.sin(a) * .12, y - Math.cos(a) * .065); } } }
    else if (kind === 'coin') { if (back) return; for (let i = 0; i < 4; i++) { const u = (t * .6 + i * .25) % 1, x = (i - 1.5) * .26 + Math.sin(t + i) * .04, y = -.7 - u * .8, w = Math.abs(Math.cos(t * 5 + i)); g.globalAlpha = A * (1 - u); g.fillStyle = '#b8862c'; g.beginPath(); g.ellipse(x, y, .13 * w + .02, .13, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd86b'; g.beginPath(); g.ellipse(x, y, .1 * w + .01, .1, 0, 0, TAU); g.fill(); } }
    else if (kind === 'wing') { if (back) return; const f = Math.sin(t * 6) * .12; g.save(); g.translate(0, -.75); g.scale(1.7, 1.7); g.translate(0, .75); for (const s of [-1, 1]) { poly(g, '#1c3a4a', s * .16, -.78, s * .62, -1.02 - f, s * .56, -.84, s * .68, -.8 - f * .5, s * .5, -.68, s * .16, -.66); poly(g, lite, s * .18, -.77, s * .56, -.97 - f, s * .5, -.83, s * .6, -.8 - f * .5, s * .46, -.71, s * .18, -.68); poly(g, col, s * .18, -.72, s * .46, -.76, s * .44, -.71, s * .18, -.68); }  g.restore(); }
    else if (kind === 'arc') { if (back) return; g.globalAlpha = A * .9; for (let i = 0; i < 3; i++) { const q = Math.floor(t * 14) + i * 7, rnd = j => { const x = Math.sin((q + j * 3.3) * 12.9898) * 43758.5453; return x - Math.floor(x); }, a0 = rnd(0) * TAU, pts = []; for (let j = 0; j < 5; j++) { const a = a0 + j * .35, r = .34 + rnd(j + 1) * .2; pts.push(Math.cos(a) * r, -.7 + Math.sin(a) * r * .8); } line(g, col, .06, ...pts); line(g, lite, .022, ...pts); } }
    g.globalAlpha = A;
  }
  // A player's base, three tiles wide and drawn around the middle one. lv 0 is a camp, 5 a citadel. own: the player's color, on roofs and flags.
  function hall(g, lv, own, t) {
    const box = (c, d, x, y, w, h) => { poly(g, c, x - w, y, x + w, y, x + w, y - h, x - w, y - h); poly(g, d, x + w * .3, y, x + w, y, x + w, y - h, x + w * .3, y - h); };
    const roof = (x, y, w, h) => { poly(g, own, x - w, y, x, y - h, x + w, y); poly(g, '#0004', x + w * .15, y, x, y - h, x + w, y); poly(g, '#f8fcfc', x - w * .42, y - h * .58, x, y - h, x + w * .42, y - h * .58, x + w * .16, y - h * .5, x - w * .1, y - h * .6); line(g, '#f8fcfc', .05, x - w, y, x + w, y); };
    const pane = (x, y, z = 1) => { poly(g, '#ffd36b', x - .07 * z, y, x + .07 * z, y, x + .07 * z, y - .16 * z, x, y - .23 * z, x - .07 * z, y - .16 * z); };
    const door = (x, y, z) => { poly(g, '#3a261b', x - .13 * z, y, x + .13 * z, y, x + .13 * z, y - .28 * z, x, y - .4 * z, x - .13 * z, y - .28 * z); };
    const flag = (x, y, h) => { const w = Math.sin(t * 4 + x * 3) * .05; line(g, '#573d27', .045, x, y, x, y - h); poly(g, own, x, y - h, x + .34, y - h + .1 + w, x, y - h + .22); };
    const spire = (x, y, w, h, r) => { box('#9aa5a8', '#75828a', x, y, w, h); for (let i = -1; i < 2; i++) poly(g, '#b4bec0', x + i * w * .72 - w * .22, y - h, x + i * w * .72 + w * .22, y - h, x + i * w * .72 + w * .22, y - h - .1, x + i * w * .72 - w * .22, y - h - .1); pane(x, y - h * .55); if (r) roof(x, y - h - .06, w * 1.3, r); };
    disc(g, '#4f6b7440', .06, .75, 1.45, .5); disc(g, '#b7a58c', 0, .72, 1.36, .46); disc(g, '#c9b89f', -.05, .68, 1.2, .4);
    if (lv === 0) {
      roof(-.1, .6, .85, 1.15); poly(g, '#2a1a12', -.32, .6, .1, .6, -.1, -.02); poly(g, '#3f2a1c', -.1, .6, .1, .6, -.1, -.02); line(g, '#573d27', .05, -.16, -.62, -.04, -.44); line(g, '#573d27', .05, -.04, -.62, -.16, -.44);
      for (const a of [-.16, .16]) line(g, '#6b4c3d', .07, .92 - a, .82, .92 + a, .74); flame(g, .92, .76, .9 + Math.sin(t * 9) * .12);
    } else if (lv === 1) {
      box('#a27c52', '#7a5a44', 0, .62, .95, .62); for (const y of [.14, .3, .46]) line(g, '#6b4c3d', .03, -.95, y, .95, y); roof(0, .06, 1.15, .82); door(0, .62, 1.1); pane(-.55, .42); pane(.55, .42); flag(.86, .1, .95);
    } else if (lv === 2) {
      box('#b5a184', '#8d7a62', 0, .64, 1.08, .78); poly(g, '#8b959c', -1.1, .64, 1.1, .64, 1.1, .46, -1.1, .46); roof(0, -.1, 1.25, .8); box('#b5a184', '#8d7a62', 0, -.5, .26, .55); roof(0, -1, .38, .55); disc(g, GOLD, 0, -.78, .09); door(0, .64, 1.3); for (const x of [-.78, -.42, .42, .78]) pane(x, .36); flag(-1.02, .1, .9);
    } else {
      const k = lv - 3; for (const x of [-1.02, 1.02]) spire(x, .52, .26, 1.25 + k * .22, k ? .55 : 0); if (!k) { flag(-1.02, -.75, .5); flag(1.02, -.75, .5); }
      spire(0, .3, .42 + k * .03, 1.55 + k * .3, .62 + k * .12); box('#a7b1b3', '#7f8c92', 0, .7, 1.02, .68 + k * .04); for (let i = -3; i < 4; i++) poly(g, '#bcc6c8', i * .28 - .09, .03 - k * .04, i * .28 + .09, .03 - k * .04, i * .28 + .09, -.09 - k * .04, i * .28 - .09, -.09 - k * .04);
      door(0, .7, 1.45); poly(g, own, -.62, .06, -.38, .06, -.38, .46, -.5, .36, -.62, .46); poly(g, own, .38, .06, .62, .06, .62, .46, .5, .36, .38, .46);
      if (k) for (const x of [-1.02, 1.02]) flag(x, -1.42 - k * .2, .4);
      if (k > 1) { for (const x of [-.5, .5]) disc(g, GOLD, x, .2, .07); line(g, GOLD, .06, -1.02, .02 - k * .04, 1.02, .02 - k * .04); const z = .16 + Math.sin(t * 3) * .03; for (const a of [0, Math.PI / 2]) line(g, '#fff3b0', .05, Math.cos(a) * z, -2.6 + Math.sin(a) * z, -Math.cos(a) * z, -2.6 - Math.sin(a) * z); disc(g, GOLD, 0, -2.6, .1); }
    }
    if (lv > 1) { g.save(); g.translate(1.12, .78); g.scale(.5, .5); poly(g, '#3b4247', -.3, .1, .3, .1, .2, .22, .12, .22, .12, .32, .24, .4, -.24, .4, -.12, .32, -.12, .22, -.24, .22); flame(g, -.55, .4, .9 + Math.sin(t * 10) * .15); g.restore(); }
    g.save(); g.translate(-1.05, .85); g.scale(.8, .8); pile(g, 2 + lv); g.restore();
  }
  const wing = (g, c, s, t, r) => { const a = Math.sin(t * 11) * .22; poly(g, c, 0, -.05, .22 * s, -.2 - a, r * s, -.05 - a, .3 * s, .05 - a * .4, .1 * s, .1); };
  const legs = (g, c, t, x, y, l) => { for (const s of [-1, 1]) line(g, c, .08, x * s, y, x * s + Math.sin(t * 9) * .07 * s, y + l); };
  const eyes = (g, c, x, y, r = .03) => { disc(g, c, x, y, r); disc(g, c, x + .11, y, r); };
  // Each creep faces right.
  const CREEP = [
    // Frost rat: small and quick, with ice on its back.
    (g, t) => { const r = Math.sin(t * 18) * .05;
      line(g, '#d99a9a', .045, -.2, .08, -.36, .04 + r, -.46, -.08 - r); for (const x of [-.12, .08]) line(g, '#5f6b78', .05, x, .14, x + r * (x < 0 ? 1.5 : -1.5), .24);
      disc(g, '#7f8b99', -.02, .04, .22, .68); disc(g, '#a9b4c0', 0, 0, .17, .6); for (const x of [-.14, -.04, .06]) poly(g, '#e6f6ff', x - .04, -.08, x, -.24, x + .05, -.08);
      disc(g, '#a9b4c0', .17, .02, .11); poly(g, '#a9b4c0', .2, -.04, .34, .05, .2, .1); disc(g, '#e0a8a8', .12, -.1, .06); disc(g, '#c98f8f', .12, -.1, .03); disc(g, '#ffb0b0', .33, .05, .025);
      disc(g, '#d2323a', .22, -.01, .028); line(g, '#e9eef2', .015, .28, .07, .4, .04); line(g, '#e9eef2', .015, .28, .08, .4, .11); },
    // Snow wolf: lean, at a gallop, fangs out.
    (g, t) => { const s = Math.sin(t * 14);
      for (const [x, d] of [[-.22, 1], [-.1, -1], [.1, 1], [.2, -1]]) line(g, d > 0 ? '#6c7f8e' : '#56677a', .07, x, .08, x + s * .12 * d, .3);
      poly(g, '#8ea3b3', -.3, -.02, -.52, -.2 + s * .03, -.44, 0, -.5, .1, -.28, .1); disc(g, '#9fb2c0', -.04, .02, .29, .5); poly(g, '#c2d0da', -.3, -.08, -.1, -.2, .12, -.16, .14, -.04, -.26, 0);
      poly(g, '#e6eef2', 0, .1, .2, .04, .18, .16, .04, .16); poly(g, '#9fb2c0', .08, -.1, .2, -.3, .3, -.16, .5, -.06, .46, .02, .28, .1, .12, .06);
      poly(g, '#7f93a3', .16, -.2, .2, -.36, .27, -.2); poly(g, '#e6eef2', .32, 0, .46, 0, .36, .06); poly(g, '#fff', .36, .03, .39, .1, .42, .03); disc(g, '#ff4a3a', .3, -.1, .03); disc(g, '#1c2530', .49, -.04, .03); },
    // Raider: horned helmet, round shield, axe.
    (g, t) => { const s = Math.sin(t * 9);
      legs(g, '#4a3528', t, .09, .14, .2); poly(g, '#8a3a34', -.2, .2, .2, .2, .17, -.12, -.17, -.12); poly(g, '#a2413a', -.2, .2, .04, .2, .04, -.12, -.17, -.12); line(g, '#5a3a22', .05, -.19, .1, .19, .1);
      disc(g, '#e0b493', .02, -.2, .13); poly(g, '#c98b3a', -.08, -.16, .12, -.16, .02, .02); poly(g, '#7c8a90', -.14, -.22, -.1, -.36, .12, -.36, .17, -.22); line(g, '#a9b6bb', .03, -.12, -.24, .16, -.24);
      line(g, '#efe8d3', .05, -.12, -.3, -.24, -.36, -.26, -.46); line(g, '#efe8d3', .05, .14, -.3, .26, -.36, .28, -.46); disc(g, INK, .02, -.21, .02); disc(g, INK, .1, -.21, .02);
      line(g, '#6b4c3d', .05, .26, .22, .3, -.3 + s * .04); poly(g, '#c9d3d6', .3, -.36 + s * .04, .5, -.4 + s * .04, .52, -.18 + s * .04, .3, -.2 + s * .04);
      disc(g, '#5a3a22', -.2, .04, .17); disc(g, '#d6c9a8', -.2, .04, .14); disc(g, '#a2413a', -.2, .04, .09); disc(g, '#c9d3d6', -.2, .04, .035); },
    // Ice bat: wide scalloped wings, bright eyes.
    (g, t) => { const a = Math.sin(t * 11) * .2;
      for (const s of [-1, 1]) { poly(g, s < 0 ? '#4a6f98' : '#6f97c2', 0, -.04, .2 * s, -.26 - a, .52 * s, -.1 - a, .44 * s, -a * .6, .34 * s, -.04 - a * .5, .28 * s, .08 - a * .3, .16 * s, .02, .1 * s, .12); line(g, '#bfe0ff', .02, .04 * s, -.02, .2 * s, -.24 - a, .5 * s, -.1 - a); }
      disc(g, '#35557c', 0, .02, .14, 1.15); poly(g, '#35557c', -.11, -.06, -.12, -.28, -.02, -.12, .02, -.12, .12, -.28, .11, -.06);
      poly(g, '#9ec4ea', -.07, .02, 0, .1, .07, .02); eyes(g, '#bff4ff', -.055, -.03, .035); poly(g, '#fff', -.04, .07, -.02, .14, 0, .07); poly(g, '#fff', 0, .07, .02, .14, .04, .07); },
    // Brute: plate, spiked shoulders, a studded club.
    (g, t) => { const s = Math.sin(t * 7) * .03;
      legs(g, '#4a4f55', t, .15, .18, .2); disc(g, '#6d5c7e', 0, 0, .32, .95); poly(g, '#8b959c', -.3, -.04, .3, -.04, .24, .26, -.24, .26); poly(g, '#6b757c', .04, -.04, .3, -.04, .24, .26, .04, .26);
      for (const x of [-.14, 0, .14]) disc(g, '#c9d3d6', x - .04, .06, .025); line(g, '#4a4f55', .03, -.28, .14, .28, .14);
      for (const x of [-.33, .33]) { disc(g, '#59636a', x, -.12, .14); disc(g, '#9aa5ab', x - .02, -.15, .09); poly(g, '#e9eef2', x - .04, -.22, x, -.36, x + .04, -.22); }
      disc(g, '#9886aa', .06, -.3, .14); poly(g, '#59636a', -.08, -.34, .06, -.46, .2, -.34, .2, -.3, -.08, -.3); eyes(g, '#ffe96b', .03, -.27, .028); poly(g, '#efe8d3', 0, -.2, .02, -.28, .05, -.2); poly(g, '#efe8d3', .12, -.2, .15, -.28, .17, -.2);
      line(g, '#5a3a22', .09, .4, .2, .46, -.2 + s); disc(g, '#3f2a1c', .47, -.26 + s, .11); for (const a of [0, 2, 4]) disc(g, '#c9d3d6', .47 + Math.cos(a) * .11, -.26 + s + Math.sin(a) * .11, .03); },
    // Shade: a hood with eyes, trailing wisps, one reaching claw.
    (g, t) => { const w = Math.sin(t * 5) * .05, A = g.globalAlpha;
      for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1; g.globalAlpha = A * .45 * (1 - u); disc(g, '#6a5b8c', -.2 - u * .3, .1 + Math.sin(u * 6 + i) * .08, .08 * (1 - u) + .02); } g.globalAlpha = A * .88;
      poly(g, '#3d3354', -.2, -.1, 0, -.42, .2, -.1, .26, .16, .16, .34 + w, .06, .2, -.04, .36 - w, -.14, .2, -.3, .32 + w, -.26, .1); poly(g, '#5a4d78', -.16, -.1, 0, -.38, .06, -.2, -.02, .1, -.2, .14);
      disc(g, '#120e1e', .04, -.14, .13, 1.15); eyes(g, '#8df0ff', -.01, -.15, .035); disc(g, '#fff', 0, -.16, .012); disc(g, '#fff', .11, -.16, .012);
      line(g, '#8f7fb5', .035, .2, 0, .34, -.04 + w, .4, .04 + w); line(g, '#8f7fb5', .03, .34, -.04 + w, .42, -.08 + w); g.globalAlpha = A; },
    // Bone shaman: antlered skull, rune sash, a staff whose light heals.
    (g, t) => { const p = .08 + Math.sin(t * 4) * .02;
      poly(g, '#b9ad8c', -.24, .32, .22, .32, .12, -.14, -.14, -.14); poly(g, '#8f8364', .02, .32, .22, .32, .12, -.14, .02, -.14); poly(g, '#6b3fa0', -.06, -.12, .04, -.12, .1, .32, -.02, .32); for (const y of [0, .12, .24]) disc(g, '#5fe0a0', .02 + y * .15, y, .025);
      disc(g, '#f4eedc', 0, -.24, .14); poly(g, '#f4eedc', -.08, -.16, .08, -.16, .05, -.06, -.05, -.06); eyes(g, '#5fe0a0', -.055, -.25, .035); eyes(g, INK, -.055, -.25, .015); for (const x of [-.04, 0, .04]) line(g, INK, .015, x, -.1, x, -.14);
      for (const s of [-1, 1]) { line(g, '#e9dfc2', .035, s * .08, -.34, s * .2, -.48, s * .16, -.58); line(g, '#e9dfc2', .03, s * .2, -.48, s * .3, -.5); }
      line(g, '#5a3a22', .05, .3, .32, .3, -.36); disc(g, '#2f8f63', .3, -.42, p + .04); disc(g, '#5fe0a0', .3, -.42, p); disc(g, '#eafff4', .28, -.44, p * .4); for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; disc(g, '#5fe0a0', .3 + Math.cos(a) * .16, -.42 + Math.sin(a) * .1, .02); } },
    // Wyvern: a small dragon, ribbed wings, horn and fangs.
    (g, t) => { const a = Math.sin(t * 6.6) * .2;
      poly(g, '#236069', .1, -.04, .26, -.42 - a, -.14, -.5 - a, -.06, -.3 - a * .6, -.12, -.14 - a * .4, .0, -.02); line(g, '#2f7d86', .09, -.14, .08, -.36, .14, -.52, .04); poly(g, '#2f7d86', -.5, .08, -.62, -.04, -.6, .12);
      disc(g, '#2f7d86', 0, .03, .22, .75); disc(g, '#8fd3c8', .02, .1, .15, .5); line(g, '#2f7d86', .11, .12, -.02, .24, -.2); poly(g, '#3a929b', .16, -.3, .3, -.36, .5, -.22, .46, -.16, .24, -.12);
      poly(g, '#e9dfc2', .2, -.32, .14, -.46, .26, -.34); poly(g, '#fff', .38, -.17, .41, -.1, .44, -.17); disc(g, '#ffe96b', .3, -.26, .03); disc(g, INK, .31, -.26, .012);
      poly(g, '#4fb3ba', .02, -.04, .1, -.48 - a, -.4, -.54 - a, -.26, -.32 - a * .6, -.36, -.16 - a * .4, -.14, .02); line(g, '#bff0ee', .02, .02, -.04, .1, -.46 - a, -.38, -.52 - a); line(g, '#bff0ee', .015, .1, -.46 - a, -.26, -.32 - a * .6); line(g, '#bff0ee', .015, .1, -.46 - a, -.34, -.16 - a * .4);
      for (const x of [-.06, .08]) line(g, '#236069', .04, x, .18, x + .04, .28); },
    // Stone golem: snow on its shoulders, moss, and a fire in its cracks.
    (g, t) => { const s = Math.sin(t * 5) * .03, gl = .6 + Math.sin(t * 3) * .4, A = g.globalAlpha;
      poly(g, '#566268', -.24, .14, -.06, .14, -.05, .4 + s, -.27, .4 + s); poly(g, '#465258', .06, .14, .24, .14, .27, .4 - s, .05, .4 - s);
      for (const x of [-.4, .4]) { disc(g, '#6f7d83', x, -.02 + s * x, .17, 1.2); disc(g, '#8a989e', x - .03, -.08 + s * x, .1); disc(g, '#566268', x * 1.08, .2 + s * x, .12); }
      poly(g, '#8a989e', -.36, -.24, .02, -.4, .36, -.22, .28, .22, -.28, .22); poly(g, '#66747a', .06, -.38, .36, -.22, .28, .22, .06, .22); poly(g, '#f2f8fa', -.3, -.26, .02, -.4, .3, -.25, .16, -.24, .04, -.3, -.12, -.22);
      g.globalAlpha = A * gl; line(g, '#ffb347', .035, -.12, -.02, -.04, .06, -.1, .16); line(g, '#ffb347', .03, .1, -.1, .16, .02, .12, .12); g.globalAlpha = A;
      disc(g, '#3a4449', 0, -.14, .15, .6); eyes(g, '#ff8a2a', -.055, -.14, .04); eyes(g, '#ffe9a8', -.055, -.14, .018); disc(g, '#7da36a', -.3, -.2, .06); disc(g, '#7da36a', .26, -.18, .05); },
    // The Winter King: tall, robed and crowned in ice. He does not walk, he glides, with snow turning around him.
    (g, t) => { const s = Math.sin(t * 3) * .03, b = Math.sin(t * 3) * .015, glow = .5 + Math.sin(t * 6) * .5;
      g.save(); g.translate(0, b);
      for (let i = 0; i < 6; i++) { const a = t * 3 + i * 1.047, x = Math.cos(a) * .58, y = .1 + Math.sin(a) * .16; if (Math.sin(a) < 0) disc(g, '#ffffffb0', x, y, .03); } // snow behind him
      poly(g, '#14263f', -.3, -.3, .3, -.3, .5, .34, .44, .46 - s, .3, .38, .16, .48 + s, 0, .4, -.16, .48 - s, -.3, .38, -.44, .46 + s, -.5, .34); // the cloak
      poly(g, '#2f5f8f', -.2, -.3, .2, -.3, .3, .42 + s, -.3, .42 - s); poly(g, '#234a72', .03, -.3, .2, -.3, .3, .42 + s, .03, .42); // the robe
      poly(g, '#eef8fc', -.05, -.24, .05, -.24, .07, .43, -.07, .43); poly(g, '#eef8fc', -.31, .34 - s, .31, .34 + s, .3, .43 + s, -.3, .43 - s); // fur down the front and along the hem
      for (const y of [-.1, .06, .22]) disc(g, '#8fe6ff', 0, y, .025);
      line(g, '#1b3350', .13, -.27, -.2, -.4, .02, -.36, .16); line(g, '#234a72', .13, .27, -.2, .42, -.04); disc(g, '#cfe6f2', -.36, .18, .05); disc(g, '#cfe6f2', .43, -.06, .05); // the arms
      disc(g, '#f4fbff', -.24, -.28, .13, .8); disc(g, '#f4fbff', .24, -.28, .13, .8); disc(g, '#f4fbff', 0, -.26, .2, .5); // a mantle of white fur
      disc(g, '#bcd6e6', 0, -.43, .13); poly(g, '#f4fbff', -.12, -.42, .12, -.42, .08, -.26, 0, -.12, -.08, -.26); eyes(g, '#7df3ff', -.055, -.46, .028); line(g, '#14263f', .025, -.1, -.5, -.02, -.48); line(g, '#14263f', .025, .1, -.5, .02, -.48);
      poly(g, '#dff5fc', -.15, -.52, -.19, -.8, -.09, -.6, -.05, -.74, 0, -.9, .05, -.74, .09, -.6, .19, -.8, .15, -.52); poly(g, '#9fd8ee', 0, -.52, 0, -.9, .05, -.74, .09, -.6, .19, -.8, .15, -.52); line(g, '#ffd86b', .035, -.15, -.53, .15, -.53); // the crown of ice
      line(g, '#0f1d30', .045, .43, .46, .43, -.72); poly(g, '#8fe6ff', .43, -.98, .51, -.82, .43, -.68, .35, -.82); poly(g, '#e9fbff', .43, -.98, .51, -.82, .43, -.82); g.globalAlpha *= .25 + glow * .35; disc(g, '#8fe6ff', .43, -.82, .17); g.globalAlpha /= .25 + glow * .35; // the staff and its crystal
      for (let i = 0; i < 6; i++) { const a = t * 3 + i * 1.047, x = Math.cos(a) * .58, y = .1 + Math.sin(a) * .16; if (Math.sin(a) >= 0) disc(g, '#ffffff', x, y, .035); }
      g.restore(); },
    // The Bone colossus: a giant skeleton with a club. It falls apart into smaller ones.
    (g, t) => { const s = Math.sin(t * 5), B = '#efe8d3', D = '#b9ae8d';
      line(g, D, .09, -.1, .1, -.16 - s * .05, .28, -.14 - s * .08, .46); line(g, B, .09, .1, .1, .16 + s * .05, .28, .14 + s * .08, .46); disc(g, B, -.16 - s * .05, .28, .055); disc(g, B, .16 + s * .05, .28, .055);
      poly(g, B, -.17, .04, .17, .04, .1, .16, -.1, .16); line(g, D, .06, 0, .06, 0, -.3);
      for (const y of [-.24, -.15, -.06]) { line(g, B, .045, -.02, y, -.18, y - .03, -.21, y + .07); line(g, D, .045, .02, y, .18, y - .03, .21, y + .07); }
      line(g, B, .1, -.3, -.3, .3, -.3); disc(g, B, -.3, -.3, .075); disc(g, D, .3, -.3, .075);
      line(g, B, .07, -.3, -.3, -.4, -.06, -.36 + s * .06, .14); disc(g, B, -.36 + s * .06, .16, .05);
      line(g, D, .07, .3, -.3, .42, -.1, .44 - s * .05, .08); line(g, '#d8cfb4', .1, .44 - s * .05, .1, .56 - s * .05, -.42); disc(g, B, .56 - s * .05, -.44, .1); disc(g, B, .5 - s * .05, -.5, .07); // the club: a thigh bone
      disc(g, B, .03, -.47, .15); poly(g, D, -.06, -.4, .14, -.4, .12, -.28, -.04, -.28); for (const x of [-.02, .04, .1]) line(g, '#5d5642', .015, x, -.38, x, -.3);
      disc(g, '#241f17', -.02, -.49, .042); disc(g, '#241f17', .1, -.49, .042); disc(g, '#5fe0a0', -.02, -.49, .018); disc(g, '#5fe0a0', .1, -.49, .018);
      poly(g, B, -.08, -.58, -.2, -.74, -.02, -.62); poly(g, D, .14, -.58, .26, -.74, .08, -.62); },
    // The Rime troll: hunched, long in the arm, ice on its back. It heals.
    (g, t) => { const s = Math.sin(t * 6), K = '#6fa9a0', D = '#4d857d';
      poly(g, D, -.22, .2, -.04, .2, -.04, .44 + s * .03, -.26, .44 + s * .03); poly(g, '#3f6f68', .06, .2, .24, .2, .26, .44 - s * .03, .06, .44 - s * .03);
      line(g, D, .13, -.26, -.14, -.42, .1, -.4 - s * .06, .3); disc(g, D, -.4 - s * .06, .32, .09);
      for (const [x, y, h] of [[-.3, -.2, .2], [-.2, -.3, .26], [-.08, -.36, .22], [.02, -.36, .16]]) poly(g, '#e9fbff', x - .05, y, x - .04, y - h, x + .05, y); // ice along its back
      disc(g, K, -.02, 0, .34, .88); disc(g, '#9ccdc4', .06, .08, .2, .9); disc(g, D, -.2, -.14, .16);
      line(g, K, .13, .26, -.12, .44, .1, .42 + s * .06, .3); disc(g, K, .42 + s * .06, .32, .09);
      disc(g, K, .17, -.27, .16); disc(g, D, .27, -.22, .07); poly(g, '#3f6f68', .04, -.36, .3, -.33, .28, -.28, .05, -.3); eyes(g, '#ffe96b', .13, -.29, .028);
      poly(g, '#fffdf2', .1, -.14, .12, -.26, .16, -.14); poly(g, '#fffdf2', .22, -.14, .25, -.25, .28, -.14); disc(g, D, .03, -.3, .05, 1.4); }];
  const SIZE = [.8, .95, 1, .9, 1.15, 1, 1, 1.15, 1.35, 1.95, 1.45, 1.4];
  function creep(g, k, t) { const s = SIZE[k]; g.save(); g.scale(s, s); CREEP[k](g, t); g.restore(); }

  // Builders, one look per faction, facing right. work: 0 idle, 1 swinging. t: seconds. own: the player's colour, worn as a cloak.
  function builder(g, f, t, work, own, go = 1, load = 0) {
    const b = go ? Math.sin(t * 11) * .07 : 0, a = work ? -1.1 + Math.abs(Math.sin(t * 9)) * 1.5 : -.35; disc(g, '#2f4f5a55', 0, .4, .22, .4);
    for (const s of [-1, 1]) line(g, '#3a2a20', .09, s * .08, .2, s * .08 + b * s, .38);
    poly(g, own, -.24, .3, .16, .3, .13, -.12, -.12, -.12); poly(g, '#0003', -.24, .3, -.02, .3, -.05, -.12, -.12, -.12); poly(g, ['#8d5a3a', '#cfeaf5', '#5b574c', '#5a7d3a', '#b98a35'][f], .02, .26, .17, .26, .14, -.06, .02, -.06);
    if (f === 0) { disc(g, '#e0b493', .04, -.22, .13); poly(g, '#d9692b', -.06, -.2, .17, -.2, .12, .02, .04, .08, -.03, 0); poly(g, '#6e7b80', -.1, -.24, -.06, -.38, .12, -.38, .18, -.24); disc(g, INK, .1, -.22, .018); }
    if (f === 1) { disc(g, '#f0d9c8', .05, -.2, .11); poly(g, '#3f86b5', -.13, -.08, -.12, -.3, .04, -.5, .16, -.28, .06, -.3, -.02, -.08); disc(g, INK, .1, -.2, .018); }
    if (f === 2) { disc(g, '#efe8d3', .05, -.21, .11); poly(g, '#39363f', -.15, -.04, -.14, -.32, .04, -.42, .17, -.3, .04, -.3, -.02, -.06); disc(g, '#1f1b1b', .08, -.22, .03); disc(g, '#1f1b1b', .15, -.22, .022); }
    if (f === 3) { disc(g, '#d9b08c', .05, -.2, .12); poly(g, '#4c7a35', -.12, -.12, -.12, -.3, .04, -.36, .17, -.28, .02, -.26); for (const s of [-1, 1]) line(g, '#8a6239', .035, .03 + s * .06, -.33, .03 + s * .16, -.46, .03 + s * .1, -.56); disc(g, INK, .11, -.2, .018); }
    if (f === 4) { disc(g, '#e0b493', .05, -.2, .12); poly(g, '#6f5128', -.1, -.24, -.08, -.37, .1, -.38, .16, -.25); line(g, '#3b2a14', .035, -.09, -.24, .17, -.24); for (const x of [.06, .14]) { disc(g, GOLD, x, -.26, .045); disc(g, '#7fd8ff', x, -.26, .026); } disc(g, INK, .12, -.18, .016); poly(g, '#8a5a2a', -.02, -.15, .16, -.15, .1, -.08, .02, -.08); }
    if (load) { log(g, .02, -.14 + b * .4); return; }
    g.save(); g.translate(.12, 0); g.rotate(a); line(g, '#6b4c3d', .05, 0, 0, .34, 0); if (f === 1) { poly(g, '#c9ecf8', .3, 0, .4, -.1, .5, 0, .4, .1); } else if (f === 2) { poly(g, '#9aa5a8', .3, -.09, .5, -.05, .5, .05, .3, .09); } else { poly(g, f ? '#a27c52' : '#8b959c', .28, -.12, .42, -.12, .42, .12, .28, .12); } g.restore();
  }
  // A log on the shoulder, and the stack of them at the edge of an area.
  function log(g, x, y, l = .34) { line(g, '#4f3320', .15, x - l, y, x + l, y); line(g, '#8d6241', .1, x - l, y - .015, x + l, y - .015); line(g, '#b98a5e', .03, x - l * .8, y - .045, x + l * .5, y - .045); disc(g, '#e0bb8c', x + l, y, .07); disc(g, '#b98a5e', x + l, y, .035); }
  function pile(g, n) { if (!n) return; disc(g, '#3a567044', .05, .2, .55, .35); const at = [[-.22, .12], [.22, .12], [0, -.02], [-.22, -.02], [.22, -.16], [0, -.16]]; for (let i = 0; i < Math.min(6, n); i++) log(g, at[i][0] * .5, at[i][1] + .02, .36); }
  // What stands on a tile while its tower is being raised, p from 0 to 1.
  function site(g, p, own) { disc(g, '#8b6f58', 0, .3, .4, .45); disc(g, '#a98a6e', 0, .28, .3, .42); for (const s of [-1, 1]) line(g, '#6b4c3d', .05, s * .34, .36, s * .34, .3 - p * .75); if (p > .25) line(g, '#a27c52', .045, -.38, .1, .38, .1); if (p > .6) line(g, '#a27c52', .045, -.38, -.2, .38, -.2); line(g, own, .05, -.34, .3 - p * .75, -.2, .34 - p * .75); }

  function house(g, x, y, s, f) {
    g.save(); g.translate(x, y); g.scale(f ? -s : s, s); disc(g, '#55788455', .1, .34, .8, .3); poly(g, '#7a5a44', -.5, .34, .5, .34, .5, -.12, -.5, -.12); poly(g, '#5f4433', .12, .34, .5, .34, .5, -.12, .12, -.12);
    poly(g, '#f6fbfb', -.64, -.06, 0, -.62, .64, -.06, .5, .02, 0, -.42, -.5, .02); poly(g, '#8a2f2c', -.5, -.04, 0, -.46, .5, -.04); poly(g, '#6d4a37', .24, -.36, .38, -.36, .38, -.7, .24, -.7); poly(g, '#fff', .22, -.7, .4, -.7, .37, -.78, .25, -.78);
    poly(g, '#ffd36b', -.38, .16, -.18, .16, -.18, -.02, -.38, -.02); line(g, '#5f4433', .03, -.28, .16, -.28, -.02); poly(g, '#ffd36b', .22, .16, .4, .16, .4, -.02, .22, -.02); poly(g, '#3a261b', -.08, .34, .1, .34, .1, .02, -.08, .02); g.restore();
  }
  function church(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); disc(g, '#55788455', .1, .5, 1.1, .3); poly(g, '#8b8f8d', -.8, .5, .8, .5, .8, -.2, -.8, -.2); poly(g, '#6f7573', .2, .5, .8, .5, .8, -.2, .2, -.2); poly(g, '#f6fbfb', -.95, -.15, 0, -.95, .95, -.15); poly(g, '#4a5a63', -.75, -.2, 0, -.82, .75, -.2); poly(g, '#8b8f8d', -.24, .5, .24, .5, .24, -1.3, -.24, -1.3); poly(g, '#6f7573', .04, .5, .24, .5, .24, -1.3, .04, -1.3); poly(g, '#4a5a63', -.34, -1.28, 0, -2.2, .34, -1.28); poly(g, '#fff', -.16, -1.76, 0, -2.2, .12, -1.86, 0, -1.7); disc(g, '#ffd36b', 0, -.95, .11); poly(g, '#ffd36b', -.6, .25, -.4, .25, -.4, -.02, -.5, -.1, -.6, -.02); poly(g, '#ffd36b', .4, .25, .6, .25, .6, -.02, .5, -.1, .4, -.02); poly(g, '#3a261b', -.12, .5, .12, .5, .12, .1, 0, 0, -.12, .1); g.restore(); }
  // Where the town stands, in tiles from the exit gate: x, y, size, mirrored. The church comes first.
  const TOWN = [[4.9, 3.6, 1.25], [-6.9, 3.6, .95, 1], [-1.6, 4.5, .95, 1], [1.7, 4.7, 1], [-7.2, 1.9, .9], [7.2, 2, .95, 1], [-4.2, 4.9, .9], [7, 4.6, .9], [-2.9, 2.1, .9], [3, 2.1, .9, 1]];

  function pine(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); poly(g, '#3a567033', -.12, .05, .14, -.04, 1.05, .3, .85, .42); disc(g, '#55788444', .12, .04, .4, .35); poly(g, '#5a4130', -.06, .05, .06, .05, .05, -.2, -.05, -.2);
    for (const [y0, w, h] of [[-.12, .42, .5], [-.42, .33, .45], [-.72, .24, .42]]) { poly(g, '#2f6b5e', -w, y0, w, y0, 0, y0 - h); poly(g, '#1f4f47', 0, y0, w, y0, 0, y0 - h); poly(g, '#f8fcfc', -w * .55, y0 - h * .45, 0, y0 - h, w * .4, y0 - h * .5, w * .1, y0 - h * .38, -w * .15, y0 - h * .52); }
    g.restore();
  }
  function rock_(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); disc(g, '#55788444', .06, .1, .36, .4); poly(g, '#7f9197', -.3, .12, -.24, -.12, -.02, -.24, .22, -.1, .3, .12); poly(g, '#61737a', .04, .12, .06, -.14, .22, -.1, .3, .12); poly(g, '#fff', -.24, -.12, -.02, -.24, .22, -.1, .02, -.08); g.restore(); }

  // Where tree j of a base stands, the nearest pair last.
  // A base with a small yard (b[2]) has its six trees in two short rows right below it.
  const tree = (b, j) => b[2] ? [b[0] + 1 + (j % 2 ? 1 : -1) * (j < 2 ? .6 : 1.9), b[1] + 3.2 + (j === 0 || j === 2 || j === 3 ? .9 : 0)] : [b[0] + 1 + (j % 2 ? 1.95 : -1.95), b[1] + 4 + ((5 - j) >> 1) * 1.15];
  // The whole map at tile size c, with mx by m tiles of country around it: snow rooms, cliffs with pines, gates, and the town below the exit.
  function ground(cv, c, M, mx, m) {
    const g = cv.getContext('2d'), w = cv.width = Math.ceil((M.W + mx * 2) * c), h = cv.height = Math.ceil((M.H + m * 2) * c); let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const at = (x, y) => [(x + .5) * c, (y + .5) * c], rock = (x, y) => x < 0 || y < 0 || x >= M.W || y >= M.H || M.ROCK[y * M.W + x] === 1, [ex, ey] = M.EXIT;
    g.fillStyle = '#a9c0c4'; g.fillRect(0, 0, w, h); g.translate(mx * c, m * c);
    for (let i = 0; i < 260; i++) disc(g, i % 2 ? '#b6cacd' : '#9db6bb', (R() * (M.W + mx * 2) - mx) * c, (R() * (M.H + m * 2) - m) * c, c * (.5 + R() * 1.6), .4);
    // A frozen lake to the east, and mountains behind the gates.
    const lk = at(M.W + m, M.H * .55); disc(g, '#8fb4c2', lk[0], lk[1], c * m * .42, 1.9); disc(g, '#b9dbe6', lk[0], lk[1], c * m * .38, 1.95); for (let i = 0; i < 9; i++) line(g, '#dff2f8', c * .05, lk[0] + (R() - .5) * c * m * .5, lk[1] + (R() - .5) * c * m, lk[0] + (R() - .5) * c * m * .5, lk[1] + (R() - .5) * c * m);
    for (let i = 0, x = -mx; x < M.W + mx; i++, x += 2.2 + R() * 1.8) { const p = at(x, -1.7), z = c * (2.4 + R() * 1.8); poly(g, '#7f98a3', p[0] - z, p[1], p[0], p[1] - z * 1.35, p[0] + z, p[1]); poly(g, '#667f8b', p[0], p[1] - z * 1.35, p[0] + z, p[1], p[0] + z * .15, p[1]); poly(g, '#f8fcfc', p[0] - z * .34, p[1] - z * .9, p[0], p[1] - z * 1.35, p[0] + z * .34, p[1] - z * .9, p[0] + z * .12, p[1] - z * .98, p[0] - z * .08, p[1] - z * .82); }
    // The road from the exit gate into town.
    { const p = at(ex, ey); g.strokeStyle = '#dbe4e3'; g.lineCap = 'round'; g.lineWidth = c * 1.1; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + c * .6, p[1] + c * 2.4, p[0] - c * .2, p[1] + c * 5); g.stroke(); g.lineWidth = c * .6; g.beginPath(); g.moveTo(p[0] - c * 6, p[1] + c * 3.2); g.quadraticCurveTo(p[0], p[1] + c * 2.6, p[0] + c * 6.5, p[1] + c * 3.4); g.stroke(); }
    for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (!rock(x, y)) {
      const r = M.room(x, y); g.fillStyle = r < 0 ? '#d3dedf' : (x + y) % 2 ? '#e2ebec' : '#ebf2f2'; g.fillRect(x * c, y * c, c + .6, c + .6);
    }
    // Wind-blown drifts, patches of bare ice and half-buried stones, so the snow has some body. Kept faint: towers must stand out.
    g.save(); g.beginPath(); for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (!rock(x, y)) g.rect(x * c, y * c, c + .6, c + .6); g.clip();
    for (let i = 0, n = M.W * M.H / 9; i < n; i++) { const x = R() * M.W * c, y = R() * M.H * c, z = c * (.8 + R() * 1.8), t = R(); g.globalAlpha = .5; if (t < .14) { disc(g, '#b9d6e2', x, y, z * .8, .45); disc(g, '#cfe6ee', x - z * .1, y - z * .06, z * .62, .42); line(g, '#eef8fb', c * .03, x - z * .4, y + z * .05, x - z * .05, y - z * .1, x + z * .3, y); } else { g.globalAlpha = .32; disc(g, '#a9bfc8', x + c * .1, y + c * .12, z, .28); disc(g, '#f7fbfb', x, y, z, .28); } }
    for (let i = 0, n = M.W * M.H / 22; i < n; i++) { const x = R() * M.W * c, y = R() * M.H * c, z = c * (.05 + R() * .07); g.globalAlpha = .55; disc(g, '#8fa4ab', x + z * .3, y + z * .4, z * 1.2, .6); disc(g, '#a9babf', x, y, z, .7); disc(g, '#fff', x - z * .1, y - z * .4, z * .7, .4); }
    g.globalAlpha = 1; g.restore();
    // Cliff faces drop a shadow onto the snow below them.
    for (let y = 0; y < M.H; y++) for (let x = 0; x < M.W; x++) if (!rock(x, y)) {
      if (rock(x, y - 1)) { const X = x * c, Y = y * c, f = g.createLinearGradient(0, Y - c * .25, 0, Y + c * .3); f.addColorStop(0, '#93a9b0'); f.addColorStop(1, '#4b626d'); g.fillStyle = f; g.fillRect(X, Y - c * .25, c + .6, c * .55); // a real cliff face, with cracks and icicles
        line(g, '#3c525d', c * .03, X + c * (.2 + R() * .2), Y - c * .2, X + c * (.3 + R() * .2), Y + c * .05, X + c * (.2 + R() * .3), Y + c * .28); line(g, '#a9bdc3', c * .025, X + c * (.6 + R() * .2), Y - c * .18, X + c * (.65 + R() * .2), Y + c * .12);
        for (let i = 0; i < 3; i++) { const u = X + c * (.1 + i * .32 + R() * .12), v = c * (.1 + R() * .2); poly(g, '#e6f5fa', u - c * .05, Y - c * .25, u + c * .05, Y - c * .25, u, Y - c * .25 + v); }
        poly(g, '#f8fcfc', X, Y - c * .42, X + c + .6, Y - c * .42, X + c + .6, Y - c * .2, X + c * .7, Y - c * .26, X + c * .4, Y - c * .19, X, Y - c * .24); const h = g.createLinearGradient(0, Y + c * .3, 0, Y + c * 1.1); h.addColorStop(0, '#3a56707a'); h.addColorStop(1, '#3a567000'); g.fillStyle = h; g.fillRect(X, Y + c * .3, c + .6, c * .8); }
      if (rock(x - 1, y)) { const f = g.createLinearGradient(x * c, 0, x * c + c * .7, 0); f.addColorStop(0, '#3a56708c'); f.addColorStop(1, '#3a567000'); g.fillStyle = f; g.fillRect(x * c, y * c, c * .7, c + .6); g.fillStyle = '#6f8891'; g.fillRect(x * c, y * c, c * .1, c + .6); }
      if (rock(x + 1, y)) { g.fillStyle = '#f8fcfc'; g.fillRect(x * c + c * .93, y * c, c * .07, c + .6); }
      if (rock(x, y + 1)) { g.fillStyle = '#ffffffb0'; g.fillRect(x * c, y * c + c * .9, c + .6, c * .1); }
    }
    // Only the crowded map needs names on the ground: a small sign in the corner of each area.
    if (M.SLOTS.length > 2 && !M.plain) M.ROOMS.forEach(s => { g.fillStyle = s.col; g.globalAlpha = .8; g.font = `800 ${c * .72}px "Alegreya Sans",sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(s.n, (s.x + .15) * c, (s.y + .28) * c); g.globalAlpha = 1; });
    if (M.ROOMS.length > M.SLOTS.length) { const s = M.ROOMS.at(-1); g.save(); g.globalAlpha = .3; g.fillStyle = '#35505a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${c * 2.3}px "Alegreya Sans",sans-serif`; g.fillText('YOU BOTH BUILD HERE', (s.x + s.w / 2) * c, (s.y + s.h / 2) * c, (s.w - 2) * c); g.restore(); } // painted on the ground, so nobody wonders whose it is
    const gate = (x, y, col, hole) => { const p = at(x, y); g.save(); g.translate(p[0], p[1]); g.scale(c, c); disc(g, '#28474a', 0, .05, .78, .72); disc(g, hole, 0, .05, .6, .72);
      for (const s of [-1, 1]) { poly(g, '#7f9197', s * .8 - .15, .36, s * .8 + .15, .36, s * .8 + .11, -.75, s * .8 - .11, -.75); poly(g, '#61737a', s * .8 + .02, .36, s * .8 + .15, .36, s * .8 + .11, -.75, s * .8 + .02, -.75); poly(g, '#fff', s * .8 - .14, -.72, s * .8, -.88, s * .8 + .14, -.72); poly(g, col, s * .8 - .09, -.55, s * .8 + .09, -.55, s * .8 + .09, -.05, s * .8, -.17, s * .8 - .09, -.05); } g.restore(); };
    const busy = [...M.DOORS, M.EXIT, ...M.SPAWNS.map(s => [s.x, s.y])];
    // Bases stand in clearings, each with six trees below it for its woodcutters.
    const yard = (x, y) => M.BASES.some(b => b && Math.abs(x - b[0] - 1) < 2.4 && y > b[1] - 1.5 && y < b[1] + (b[2] ? 5 : 7));
    const town = (x, y) => y >= M.H - .5 && Math.abs(x - ex) < 8.5 && y < ey + 6.2;
    for (let y = -Math.floor(m); y < M.H + m - 1; y++) for (let x = -Math.floor(mx); x < M.W + mx; x++) if (rock(x, y) && !busy.some(b => Math.abs(b[0] - x) < 2 && Math.abs(b[1] - y) < 2) && !town(x, y) && !yard(x, y) && !Gates.taken(M, x, y)) {
      const r = R(), p = at(x + (R() - .5) * .3, y + .28), out = x < 0 || y < 0 || x >= M.W || y >= M.H; if (out && (y < -1 || (x > M.W + m * .45 && Math.abs(y - M.H * .55) < m * .85))) continue;
      if (r < .1) rock_(g, p[0], p[1] - c * .1, c * .95); else if (r < (out ? .72 : .82)) pine(g, p[0], p[1], c * (.6 + R() * (out ? .6 : .28)));
    }
    for (const b of M.BASES) if (b) { const p = at(b[0] + 1, b[1] + (b[2] ? 3.6 : 3.6)); disc(g, '#dbe4e3', p[0], p[1], c * (b[2] ? 2.1 : 1.5), b[2] ? .42 : 1.5); for (let j = 6; j--;) { const q = at(...tree(b, j)); pine(g, q[0], q[1], c * .8); } }
    TOWN.slice().sort((a, b) => a[1] - b[1]).forEach(t => { const p = at(ex + t[0], ey + t[1]); t === TOWN[0] ? church(g, p[0], p[1], c * t[2]) : house(g, p[0], p[1], c * t[2], t[3]); });
    { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .07; g.globalCompositeOperation = 'multiply'; g.fillStyle = g.createPattern(noise(), 'repeat'); g.fillRect(0, 0, w, h); g.restore(); }
    Gates.clear(g, M, c); M.SPAWNS.forEach(s => gate(s.x, s.y, M.SLOTS[s.s].col, '#0b2220')); gate(M.EXIT[0], M.EXIT[1], '#d2323a', '#7d1f26');
  }
  // Turns a flat picture into a rounded one: light from the upper left, shade to the lower right, a grain, and a dark rim.
  let grain = null; function noise() { if (grain) return grain; grain = document.createElement('canvas'); grain.width = grain.height = 128; const q = grain.getContext('2d'), d = q.createImageData(128, 128); let s = 11; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); return grain; }
  function relief(cv, rim = 1) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d'), flat = document.createElement('canvas'); flat.width = w; flat.height = h; const f = flat.getContext('2d'); f.drawImage(cv, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop';
    // Edges facing the light brighten, edges facing away darken: the picture is laid over itself, shifted, as light and as shade.
    const edge = (dx, dy, col, al) => { const m = document.createElement('canvas'); m.width = w; m.height = h; const q = m.getContext('2d'); q.fillStyle = col; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out'; q.drawImage(flat, dx, dy); g.globalAlpha = al; g.drawImage(m, 0, 0); }; const u = w / 46;
    edge(u * 1.6, u * 1.6, '#fff', .3); edge(u * .7, u * .7, '#fff', .4); edge(-u * 2.2, -u * 1.6, '#0a1830', .22); edge(-u, -u * .8, '#0a1830', .32);
    g.globalAlpha = 1; const l = g.createLinearGradient(w * .25, h * .1, w * .75, h * .95); l.addColorStop(0, '#ffffff30'); l.addColorStop(.45, '#ffffff00'); l.addColorStop(1, '#08142c4d'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .1; g.fillStyle = g.createPattern(noise(), 'repeat'); g.fillRect(0, 0, w, h);
    if (rim) { f.globalCompositeOperation = 'source-in'; f.fillStyle = '#0d1c2a'; f.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-over'; g.globalAlpha = rim > 1 ? .9 : .5; const o = Math.max(.6, w / 110) * (rim > 1 ? 1.5 : 1); for (const [x, y] of rim > 1 ? [[o, 0], [-o, 0], [0, o], [0, -o], [o * .7, o * .7], [-o * .7, o * .7], [o * .7, -o * .7], [-o * .7, -o * .7]] : [[o, 0], [-o, 0], [0, o], [0, -o]]) g.drawImage(flat, x, y); } // rim 2: a firm dark outline, for creeps
    g.restore(); return cv;
  }
  function icon(cv, draw, z = 1) { const d = 2, s = cv.width = cv.height = 52 * d, g = cv.getContext('2d'); g.translate(s / 2, s * .58); g.scale(s * .82 * z, s * .82 * z); draw(g); relief(cv, 0); }
  return { hall, tree, crowned, crown, finale, final, dye, flavor, tone, TONE, tower, pile, log, cog, pine, idle, folk, raven, aura, lively, builder, site, hue, TOWN, creep, relief, ground, icon, disc, line, poly, PAL, SIZE };
})();
