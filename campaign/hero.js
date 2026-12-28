// The hero on the field: Joren in part one, Wren in part two. How they look at every level, and the card in the corner.
// What they do is in sim.js (put there by tools/build.js). Units are tiles, as in art.js. They face right, with the feet at y .4.
const Hero = (() => {
  const { poly, disc, line } = Art, TAU = Math.PI * 2, GOLD = '#f3cf73', INK = '#1b2a2e', $ = i => document.getElementById(i);
  const smooth = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const limb = (g, col, w, ax, ay, bx, by, l, bend) => { const dx = bx - ax, dy = by - ay, d = Math.max(.001, Math.min(Math.hypot(dx, dy), 2 * l - .001)), h = Math.sqrt(l * l - d * d / 4) * bend; line(g, col, w, ax, ay, ax + dx / 2 + dy / d * h, ay + dy / 2 - dx / d * h, bx, by); };
  const NAME = { joren: 'Joren', wren: 'Wren' };

  // ---- the figure. cold: 0 a living person, 1 the King's ----
  // The King's cold comes on by degrees: every color goes a step toward its frozen one.
  const tone = (a, b, k) => { k = Math.min(1, k); if (!k) return a; const p = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }, x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k))})`; };
  function axe(g, lv, cold) {
    const big = lv > 3, s = 1 + lv * .09, blade = tone(lv > 4 ? '#ffd98a' : '#dfe8ea', '#a8e6ff', cold);
    line(g, '#4a3324', .055, -.12, 0, .34 * s, 0); if (lv > 2) line(g, GOLD, .06, .02, 0, .06, 0);
    if (lv > 4) { g.globalAlpha *= .4; disc(g, cold > .5 ? '#5fc7ff' : '#ff8a2f', .3 * s, 0, .24); g.globalAlpha /= .4; }
    for (const d of big ? [1, -1] : [1]) { poly(g, INK, .2 * s, d * .02, .17 * s, d * .22 * s, .3 * s, d * .27 * s, .43 * s, d * .19 * s, .36 * s, d * .02); poly(g, blade, .22 * s, d * .03, .2 * s, d * .2 * s, .3 * s, d * .24 * s, .4 * s, d * .17 * s, .34 * s, d * .03); poly(g, '#ffffff80', .2 * s, d * .2 * s, .3 * s, d * .24 * s, .4 * s, d * .17 * s, .3 * s, d * .19 * s); }
  }
  function bow(g, lv, cold, k) { // k: how far it is drawn
    const w = .34 + lv * .03, col = tone(lv > 2 ? '#c8962e' : '#7a5232', '#6fb8d8', cold), pull = -.05 - k * .2;
    line(g, INK, .085, -.02, -w, .1, -w * .5, .12, 0, .1, w * .5, -.02, w); line(g, col, .05, -.02, -w, .1, -w * .5, .12, 0, .1, w * .5, -.02, w); line(g, '#f4ead2', .018, -.02, -w, pull, 0, -.02, w);
    if (k > .05) { line(g, '#5a4030', .03, pull, 0, .28, 0); poly(g, lv > 1 ? '#ffd98a' : '#e6eef0', .38, 0, .26, -.05, .26, .05); }
  }
  function figure(g, who, lv, pose, p, cold) {
    const W = who === 'wren', a = TAU * p, go = pose === 'walk', hit = pose === 'hit', down = pose === 'down', mix = (x, y) => tone(x, y, cold);
    const skin = mix(W ? '#e2b08d' : '#d9a27e', '#a9c6d4'), hair = mix(W ? '#a4502c' : '#4a3a33', W ? '#7d6a78' : '#8d9aa4'), coat = mix(W ? '#3d6b4d' : lv > 3 ? '#66717a' : '#7a5236', W ? '#38546a' : '#42566a'), cloak = mix(W ? '#2f5a3d' : '#b0302a', W ? '#24465e' : '#1f4a6a'), trim = lv > 4 || W && lv > 2 ? GOLD : '#d8c9a8';
    let bob = go ? -Math.abs(Math.sin(a)) * .05 : pose === 'idle' ? Math.sin(a) * .012 : 0, lean = go ? .1 : 0, ang = -.75;
    if (hit && !W) { ang = p < .45 ? -.75 - smooth(p / .45) * 1.6 : p < .62 ? -2.35 + smooth((p - .45) / .17) * 3 : .65 - smooth((p - .62) / .38) * 1.4; lean = p > .45 ? .16 : -.06; }
    if (down) { bob = .13; lean = .34; }
    disc(g, '#2f4f5a66', 0, .4, .26, .36); const hip = .15 + bob;
    // the cloak hangs behind, longer with every level
    const len = .04 + Math.min(lv, 6) * .035, sway = go ? Math.sin(a) * .03 - .06 : Math.sin(a) * .012;
    { poly(g, cloak, -.15, hip - .36, .04, hip - .38, .02, hip + len, -.12 + sway, hip + len + .05, -.28 + sway, hip + len); poly(g, '#0003', -.15, hip - .36, -.07, hip - .37, -.15 + sway, hip + len + .04, -.28 + sway, hip + len); if (lv > 4) line(g, GOLD, .025, -.28 + sway, hip + len, -.12 + sway, hip + len + .05, .02, hip + len); }
    if (!W && lv > 5) { line(g, '#4a3324', .035, -.16, hip - .1, -.24, hip - .92); poly(g, cloak, -.24, hip - .92, -.6, hip - .86 + sway, -.52, hip - .74, -.6, hip - .62 - sway, -.22, hip - .62); disc(g, GOLD, -.42, hip - .77, .05); }
    for (const i of [0, 1]) { const q = a + i * Math.PI, x = go ? Math.cos(q) * .14 : i ? .1 : -.1, y = .37 - (go ? Math.max(0, Math.sin(q)) * .09 : 0); limb(g, i ? '#4a4038' : '#383029', .095, i ? .05 : -.05, hip, x, y - .02, .13, -1); line(g, lv > 3 && !W ? '#8b979d' : '#2b211b', .095, x - .01, y, x + .07, y); }
    g.save(); g.translate(0, hip); g.rotate(lean); const sh = -.32;
    // far arm: a shield for Joren from level 3, the bow for Wren
    if (!W) { limb(g, coat, .085, -.07, sh, .1, sh + .16, .14, 1); if (lv > 2) { const x = .15, y = sh + .17, r = .15 + lv * .012; disc(g, INK, x, y, r + .025, 1.1); disc(g, lv > 4 ? GOLD : '#8b979d', x, y, r, 1.1); disc(g, cloak, x, y, r * .76, 1.1); poly(g, '#fff6df', x, y - .08, x + .03, y - .02, x + .07, y, x + .03, y + .03, x, y + .09, x - .03, y + .03, x - .07, y, x - .03, y - .02); } }
    poly(g, INK, -.17, .1, .19, .1, .17, sh - .02, .06, sh - .06, -.13, sh - .05, -.17, sh + .02); poly(g, coat, -.15, .09, .17, .09, .15, sh, .05, sh - .04, -.12, sh - .03, -.15, sh + .02); poly(g, '#0000002e', -.15, .09, -.05, .09, -.04, sh - .02, -.12, sh - .03, -.15, sh + .02);
    if (!W && lv > 3) for (let i = 0; i < 3; i++) line(g, '#a9b6bc', .018, -.1, sh + .08 + i * .07, .14, sh + .08 + i * .07); line(g, '#3a261b', .055, -.15, .02, .17, .02); disc(g, trim, .06, .02, .04);
    if (W) { line(g, '#5a3d28', .04, -.12, sh + .02, .12, -.02); if (lv > 1) for (const x of [-.18, -.13]) line(g, '#e6dcc4', .025, x, sh + .1, x - .05, sh - .14); }
    if (lv > 1 && !W) { for (const [x, y] of [[-.14, 0], [-.06, .03], [.03, .035], [.12, .01]]) disc(g, mix('#a08d74', '#b9ccd6'), x, sh + y, .075, .8); } if (lv > 4 && !W) for (const x of [-.16, .16]) { disc(g, INK, x, sh + .01, .105, .85); disc(g, GOLD, x, sh, .085, .85); }
    // the head
    g.save(); g.translate(.03, sh - .15); g.rotate(-lean * .4 + (down ? .3 : 0)); if (W) poly(g, cloak, -.17, .14, -.16, -.1, -.05, -.2, .1, -.17, .06, .02, .08, .14); disc(g, INK, .01, 0, .145); disc(g, skin, .01, 0, .13); disc(g, INK, .075, -.01, .02); if (cold > .5) { disc(g, '#5fc7ff80', .075, -.01, .06); disc(g, '#eafaff', .075, -.01, .028); }
    if (W) { poly(g, hair, -.13, -.02, -.1, -.14, .04, -.17, .13, -.08, .05, -.08, -.04, .02); line(g, hair, .06, -.1, .02, -.13, .14, -.09, .26); if (lv > 3) { line(g, GOLD, .03, -.11, -.07, .12, -.08); } }
    else { poly(g, hair, -.1, .0, .02, .05, .13, .03, .12, .12, .04, .19, -.06, .13); poly(g, hair, -.14, .03, -.14, -.09, -.04, -.17, .1, -.14, .13, -.05, .02, -.07, -.06, -.03); if (lv > 3) { poly(g, '#73818a', -.15, -.03, -.13, -.15, 0, -.21, .12, -.16, .15, -.04); poly(g, '#b4c1c6', -.03, -.04, -.01, -.2, .07, -.18, .07, -.04); line(g, trim, .035, -.15, -.035, .16, -.045); line(g, '#73818a', .03, .11, -.04, .12, .05); } if (lv > 4) for (const s of [-1, 1]) poly(g, '#efe8d3', s * .13 - .03, -.09, s * .13 + .03, -.13, s * .25, -.29); }
    if (cold > 1 && !W) poly(g, '#8fd8ff', -.14, -.13, -.17, -.3, -.07, -.21, 0, -.36, .07, -.21, .17, -.3, .14, -.13); g.restore();
    // near arm and weapon
    if (W) { const k = hit ? p < .5 ? smooth(p / .5) : 0 : 0, hx = .24, hy = sh + .06; limb(g, coat, .08, -.02, sh + .02, hx - .06, hy, .16, 1); g.save(); g.translate(hx, hy); bow(g, lv, cold, down ? 0 : k); g.restore(); limb(g, coat, .08, .02, sh + .03, hx - .14 - k * .2, hy, .14, -1); disc(g, skin, hx - .14 - k * .2, hy, .045); disc(g, skin, hx + .1, hy, .045); }
    else { const hx = .1 + Math.cos(ang) * .17, hy = sh + .1 + Math.sin(ang) * .17; g.save(); g.translate(hx, hy); g.rotate(down ? 1.5 : ang); axe(g, lv, cold); g.restore(); limb(g, coat, .09, .04, sh + .03, hx, hy, .13, 1); disc(g, skin, hx, hy, .055); }
    g.restore();
  }
  const kept = new Map(), FR = 14;
  function show(g, who, lv, pose, p, cold, z) { // painted once per size, shaded like everybody else
    const size = Math.max(24, Math.min(160, Math.ceil(z / 16) * 16)), i = Math.floor((p - Math.floor(p)) * FR), id = [who, lv, pose, i, cold = cold > 1 ? 2 : Math.round(cold * 8) / 8, size].join(); let im = kept.get(id);
    if (!im) { if (kept.size > 400) kept.clear(); im = document.createElement('canvas'); im.width = im.height = Math.ceil(size * 2.4); const q = im.getContext('2d'); q.translate(im.width / 2, im.height * .68); q.scale(size, size); figure(q, who, lv, pose, i / FR, cold); Art.relief(im, 2); kept.set(id, im); }
    g.drawImage(im, -1.2, -1.632, 2.4, 2.4);
  }
  // A portrait of the whole figure for the pages between holds.
  const portrait = (cv, who, lv, cold) => { const g = cv.getContext('2d'); g.save(); g.translate(cv.width * .43, cv.height * .66); g.scale(cv.width * .6, cv.width * .6); show(g, who, lv, 'idle', 0, cold, 160); g.restore(); };

  // ---- on the field ----
  let on = false, mark = null, last = null, face = 1, hits = [], hint = 0; try { hint = +localStorage.getItem('rimewall.lastfire.sent') || 0; } catch { }
  const cold = h => h.c || 0, size = h => 1.4 + Math.min(h.lv, 6) * .05;
  function draw(g, h, q, c, clock, calm) {
    const go = h.go && !h.dn; if (go && Math.abs(h.x - h.px) > .001) face = h.x > h.px ? 1 : -1; else if (h.at) face = h.at[0] >= h.x ? 1 : -1;
    const since = h.sw == null ? 9 : (h.T - h.sw), hit = !go && since < .62, z = c * size(h), hop = h.up ? Math.abs(Math.sin(clock * 9)) * .16 + .35 : 0;
    g.save(); g.globalAlpha = on ? 1 : .8; g.strokeStyle = on ? '#ffd48a' : '#c98a1e'; g.lineWidth = c * (on ? .1 : .06); g.beginPath(); g.ellipse(q[0], q[1] + c * .38, c * .62, c * .3, 0, 0, TAU); g.stroke(); g.restore();
    if (h.sk.horn && !h.dn) { g.save(); g.globalAlpha = .16 + (calm ? 0 : Math.sin(clock * 2) * .05); g.strokeStyle = '#ffc861'; g.lineWidth = c * .06; g.beginPath(); g.arc(q[0], q[1], c * 3, 0, TAU); g.stroke(); g.restore(); }
    g.save(); g.translate(q[0], q[1] - hop * c); g.scale(z * face, z); show(g, h.w, h.lv, h.dn ? 'down' : go ? 'walk' : hit ? 'hit' : 'idle', h.dn ? 0 : go ? clock * 2 : hit ? since / .62 : calm ? 0 : clock * .5, cold(h), z); g.restore();
    top = [q[0], q[1] - (hop + .98 * size(h)) * c];
  }
  // Name and strength, drawn after the night has been laid over the map.
  let top = null; function tag(g, h, c) {
    if (!top) return; const q = top, y = q[1], w = c * 1.05; g.fillStyle = INK; g.fillRect(q[0] - w / 2 - 1.5, y - 1.5, w + 3, c * .14 + 3); g.fillStyle = h.dn ? '#8fd8ff' : h.hp > .35 ? '#ffc861' : '#ff5a45'; g.fillRect(q[0] - w / 2, y, w * (h.dn ? 1 - h.dn / h.rest : h.hp), c * .14);
    g.font = `800 ${Math.max(12, c * .4)}px "Alegreya Sans",sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = c * .1; g.strokeStyle = '#0b1a27'; const t = h.dn ? `${Math.ceil(h.dn)}s` : NAME[h.w]; g.strokeText(t, q[0], y - c * .12); g.fillStyle = '#fff'; g.fillText(t, q[0], y - c * .12);
  }
  // Under everything: where they were sent, and how far they reach while picked.
  function under(g, h, P, c, now) {
    if (on && !h.dn) { const q = P(h.x, h.y); g.fillStyle = '#ffd48a20'; g.strokeStyle = '#ffd48a'; g.lineWidth = c * .05; g.beginPath(); g.arc(q[0], q[1], c * h.r, 0, TAU); g.fill(); g.stroke(); }
    if (mark && now - mark[2] < 900) { const a = (now - mark[2]) / 900, q = P(mark[0], mark[1]); g.save(); g.globalAlpha = 1 - a; g.strokeStyle = '#ffd48a'; g.lineWidth = c * .09; g.beginPath(); g.ellipse(q[0], q[1] + c * .2, c * (.2 + a * .5), c * (.12 + a * .28), 0, 0, TAU); g.stroke(); g.restore(); }
  }
  // What the rules report: a swing, a thrown axe or arrow, a slam, going down and getting up, and a creep thrown back.
  function news(g, f, P, c, a) {
    const q = P(f.x, f.y);
    // The King's help: the cold runs out from under him over the whole field, and everything turns white for a moment.
    if (f.f === 'gift') { g.save(); g.globalAlpha = Math.min(1, a * 1.4) * .34; g.fillStyle = '#bfeaff'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); const r = (1 - a) * c * Sim.W * 1.2; for (const [k, w, col] of [[1, .5, '#5fc7ff'], [.93, .2, '#fff']]) { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = c * w; g.beginPath(); g.arc(q[0], q[1], r * k, 0, TAU); g.stroke(); } for (let i = 0; i < 22; i++) { const w = i * .285 * 1.002, l = r * (.45 + (i * 7 % 5) * .1), x = q[0] + Math.cos(w) * l, y = q[1] + Math.sin(w) * l, s = c * .5 * a; poly(g, '#e6f8ff', x - s * .3, y + s * .4, x, y - s * 1.6, x + s * .3, y + s * .4); } g.restore(); return; }
    if (f.f === 'name') { g.strokeStyle = '#ffd48a'; for (const k of [1, .7, .4]) { g.globalAlpha = a * k; g.lineWidth = c * .12; g.beginPath(); g.arc(q[0], q[1], c * 3 * (1 - a) * k + c * .4, 0, TAU); g.stroke(); } g.globalAlpha = 1; return; }
    if (f.f === 'hew') { g.strokeStyle = '#fff'; g.lineWidth = c * .1 * a; g.beginPath(); g.arc(q[0], q[1] - c * .1, c * .45, -1.2 + (1 - a), .9 + (1 - a)); g.stroke(); }
    else if (f.f === 'dart') { const e = P(f.a, f.b), k = 1 - a, x = q[0] + (e[0] - q[0]) * k, y = q[1] - c * .5 + (e[1] - q[1] + c * .3) * k; if (f.axe) { g.save(); g.translate(x, y); g.rotate(k * 14); g.scale(c * 1.1, c * 1.1); axe(g, 3, 0); g.restore(); } else { const l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, dx = (e[0] - q[0]) / l, dy = (e[1] - q[1]) / l; line(g, '#1b2a2e', c * .13, x - dx * c * .6, y - dy * c * .6, x, y); line(g, '#ffe6b0', c * .07, x - dx * c * .6, y - dy * c * .6, x, y); } }
    else if (f.f === 'slam' || f.f === 'rise' || f.f === 'volley') { g.strokeStyle = f.f === 'rise' ? '#ffd48a' : '#fff'; g.lineWidth = c * .16 * a; g.beginPath(); g.ellipse(q[0], q[1] + c * .2, c * f.r * (1 - a), c * f.r * .7 * (1 - a), 0, 0, TAU); g.stroke(); if (f.f === 'volley') for (let i = 0; i < 9; i++) { const w = i * 2.4, r = f.r * ((i * .37) % 1), x = q[0] + Math.cos(w) * r * c, y = q[1] + Math.sin(w) * r * c * .8; line(g, '#ffe6b0', c * .06, x - c * .15, y - c * (.5 + a * 2), x, y - c * a * 2); } }
  }
  const HEARD = { spot: b => b(520, .18, 'triangle', .04, 660), name: b => { b(294, .5, 'triangle', .07); setTimeout(() => b(440, .7, 'triangle', .06), 200); }, recall: b => b(140, .4, 'sawtooth', .05, 90), gift: b => { b(110, 1.4, 'sawtooth', .08, 40); b(880, 1.2, 'sine', .06, 220); }, hew: b => b(190, .07, 'square', .02, 120), dart: b => b(720, .08, 'triangle', .025, 380), slam: b => b(80, .3, 'sawtooth', .07, 40), down: b => b(200, .7, 'sawtooth', .05, 70), rise: b => { b(392, .15, 'triangle', .05); setTimeout(() => b(587, .3, 'triangle', .05), 130); }, ward: b => b(330, .4, 'triangle', .06, 880), volley: b => b(900, .3, 'triangle', .03, 200) };

  const pick = v => { on = v; card(last); };
  function send(x, y, act) { const e = act({ a: 'hero', x, y }); if (!e) { mark = [x, y, performance.now()]; if (hint < 3) { hint++; try { localStorage.setItem('rimewall.lastfire.sent', hint); } catch { } } } pick(false); return e; }
  const near = (S, x, y) => !!S.hero && Math.hypot(S.hero.x - x, S.hero.y - .35 - y) < .72;
  // The card in the corner: who, how strong, how hurt. A click on it picks them, like a click on the field.
  let told = ''; function card(S) {
    const h = S && S.hero, e = $('hero'); last = S; if (!e) return; if (!h) { if (!e.hidden) { e.hidden = true; told = ''; } return; }
    const n = Holds.LIST.findIndex(q => q.id === S.map), key = [h.w, h.lv, Math.ceil(h.dn), Math.round(h.hp * 25), Math.round(cold(h) * 8), on, hint > 2, S.map, h.kills].join(); if (key === told) return; if (!told.startsWith(h.w + ',' + h.lv + ',') || e.dataset.m !== S.map + cold(h)) { e.dataset.m = S.map + cold(h); e.innerHTML = `${Story.face(h.w, Story.look(h.w, n, 0, cold(h)))}<div><b></b><i><s></s></i><small></small></div>`; } told = key; e.hidden = false; e.className = (on ? 'on' : '') + (h.dn ? ' down' : '');
    e.querySelector('b').textContent = `${NAME[h.w]}, level ${h.lv}`; e.querySelector('s').style.width = (h.dn ? (1 - h.dn / h.rest) : h.hp) * 100 + '%'; e.querySelector('small').textContent = h.dn ? `Back up in ${Math.ceil(h.dn)} s` : on ? 'Click where to go' : hint < 3 ? 'Right click the map to send' : `${h.kills} killed`;
  }
  return { show, draw, tag, under, news, HEARD, send, near, card, portrait, NAME, get on() { return on; }, set on(v) { pick(v); } };
})();
