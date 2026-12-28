// The people on the map: the sled and those around it, the things to walk up to, and what everybody says while the player plays.
// What they say is in story.js; what the things do is in the rules (tools/rules.js). Units are tiles, with the feet at y .4.
const Cast = (() => {
  const { poly, disc, line } = Art, TAU = Math.PI * 2, INK = '#1b2a2e', $ = i => document.getElementById(i), LOOK = Story.CAST;
  const mix = (a, b, t) => { const p = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }, x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t))})`; };
  // Somebody without a face of their own: the ones who get down off the sled.
  const PLAIN = ['#a2413a', '#3f7a8a', '#8a6f3a', '#6b5a8c', '#4f8a5a', '#b0763a'].map((coat, i) => ({ skin: '#e0b493', hair: ['#4a3a33', '#c49a55', '#d9dcdd'][i % 3], cut: ['scarf', 'cap', 'bun'][i % 3], cap: mix(coat, '#1b1b1b', .25), coat, child: i % 3 === 0, thin: i % 2 }));
  const looks = id => LOOK[id] || PLAIN[(+String(id).replace(/\D/g, '') || 0) % 6];

  // ---- one person, from the same traits as their portrait ----
  function person(g, id, pose, p, dead) {
    const c = looks(id), T = (v, k = .55) => dead ? mix(v, '#7fb4d2', k) : v, a = TAU * p, go = pose === 'walk', w = c.broad ? .2 : c.thin ? .13 : .16, coat = T(c.coat), dark = mix(c.coat, dead ? '#16303f' : '#14100e', .4), skin = T(c.skin, .65), hair = T(c.hair, .35), cap = T(c.cap || c.hood || c.coat), bob = go ? -Math.abs(Math.sin(a)) * .04 : Math.sin(a) * .008, hip = .17 + bob, sh = -.24 + bob;
    disc(g, '#2f4f5a55', 0, .4, w * 1.5, .36);
    for (const i of [0, 1]) { const q = a + i * Math.PI, x = go ? Math.cos(q) * .11 : i ? .07 : -.07, y = .37 - (go ? Math.max(0, Math.sin(q)) * .06 : 0); line(g, INK, .1, i ? .04 : -.04, hip, x, y); line(g, '#2b211b', .09, x, y, x + .05, y); }
    const skirt = c.cut === 'veil' || c.cut === 'bun' || c.cut === 'scarf' ? .17 : .05; // long skirts and habits
    poly(g, INK, -w - .05, hip + skirt + .03, w + .05, hip + skirt + .03, w + .01, sh - .02, -w - .01, sh - .02); poly(g, coat, -w - .02, hip + skirt, w + .02, hip + skirt, w - .02, sh, -w + .02, sh); poly(g, '#0000002a', -w - .02, hip + skirt, -w * .3, hip + skirt, -w * .3, sh, -w + .02, sh);
    if (c.shawl) poly(g, T(c.shawl), -w - .03, sh + .14, 0, sh + .24, w + .03, sh + .14, w - .02, sh - .02, -w + .02, sh - .02); if (c.fur) for (let i = -2; i < 3; i++) disc(g, T(c.fur), i * w * .42, sh + .02, .06);
    line(g, dark, .045, -w, .06 + bob, w, .06 + bob);
    // the arms: at rest, waving, swinging something that is not an axe, or holding a lantern
    const lamp = id === 'nils', hit = pose === 'hit', wave = pose === 'wave', far = go ? Math.sin(a) * .1 : 0, ax = hit ? Math.cos(-2.2 + Math.min(1, p * 2) * 2.7) * .24 : wave ? .15 : w * .4 + far, ay = hit ? Math.sin(-2.2 + Math.min(1, p * 2) * 2.7) * .24 : wave ? -.26 + Math.sin(a * 3) * .05 : .2;
    line(g, INK, .11, -w * .7, sh + .06, -w * .9 - far, sh + .27); line(g, coat, .08, -w * .7, sh + .06, -w * .9 - far, sh + .27);
    if (hit) { line(g, '#4a3324', .04, w * .5 + ax, sh + .08 + ay, w * .5 + ax * 2.1, sh + .08 + ay * 2.1); }
    line(g, INK, .11, w * .6, sh + .06, w * .5 + ax, sh + .08 + ay); line(g, coat, .08, w * .6, sh + .06, w * .5 + ax, sh + .08 + ay); disc(g, skin, w * .5 + ax, sh + .08 + ay, .04);
    if (lamp && !hit) { const x = w * .5 + ax + .03, y = sh + .16 + ay; disc(g, dead ? '#5fc7ff44' : '#ffb34755', x, y, .2); disc(g, INK, x, y, .065, 1.2); disc(g, dead ? '#bff1ff' : '#ffe08a', x, y, .045, 1.2); }
    if (id === 'pell' && !hit) { line(g, '#4a3324', .035, w * .5 + ax, sh + .1 + ay, w * .5 + ax + .2, sh - .32); }
    // the head
    g.save(); g.translate(.02, sh - .13); const r = c.child ? .135 : .12;
    if (c.cut === 'veil' || c.cut === 'scarf') { disc(g, INK, -.01, .02, r + .06, 1.1); disc(g, cap, -.01, .02, r + .04, 1.1); } if (c.cut === 'braid') { line(g, INK, .1, -.08, 0, -.13, .22); line(g, hair, .065, -.08, 0, -.13, .22); } if (c.cut === 'bun') { disc(g, INK, -.09, -.12, .075); disc(g, hair, -.09, -.12, .055); }
    disc(g, INK, .01, 0, r + .02); disc(g, skin, .01, 0, r);
    if (dead) for (const x of [.03, .1]) { disc(g, '#5fc7ff88', x, -.01, .05); disc(g, '#f2fdff', x, -.01, .024); } else for (const x of [.03, .1]) disc(g, INK, x, -.01, c.wide ? .022 : .017);
    if (c.beard === 'big') poly(g, hair, -.08, .02, .03, .05, .13, .02, .12, .13, .03, .22, -.05, .14); else if (c.beard === 'walrus') line(g, hair, .05, .01, .06, .07, .045, .13, .065); else if (c.beard) poly(g, hair, -.07, .04, .04, .07, .12, .04, .08, .13, 0, .13);
    if (c.cut === 'cap') { poly(g, INK, -.17, -.02, -.15, -.17, 0, -.24, .13, -.17, .17, -.02); poly(g, cap, -.14, -.05, -.13, -.16, 0, -.21, .11, -.16, .14, -.05); line(g, '#efe8d9', .04, -.13, -.04, .14, -.04); }
    else if (c.cut === 'hat') { line(g, INK, .06, -.2, -.08, .2, -.08); poly(g, cap, -.12, -.08, -.09, -.28, .1, -.28, .13, -.08); }
    else if (c.cut === 'veil' || c.cut === 'scarf') { poly(g, cap, -.15, .02, -.13, -.13, .01, -.18, .13, -.12, .15, -.03, .05, -.09, -.06, -.06); if (c.cut === 'veil') line(g, '#dfe5e8', .035, -.08, -.07, .05, -.1, .14, -.05); }
    else if (c.cut !== 'bald') poly(g, hair, -.14, .04, -.15, -.08, -.05, -.17, .09, -.15, .14, -.04, .03, -.08, -.06, -.04);
    g.restore();
  }
  const kept = new Map(), FR = 12, tall = id => looks(id).child ? .76 : 1;
  function show(g, id, pose, p, dead, z) {
    const size = Math.max(24, Math.min(140, Math.ceil(z / 14) * 14)), i = Math.floor((p - Math.floor(p)) * FR), key = [id, pose, i, dead, size].join(); let im = kept.get(key);
    if (!im) { if (kept.size > 500) kept.clear(); im = document.createElement('canvas'); im.width = im.height = Math.ceil(size * 1.9); const q = im.getContext('2d'); q.translate(im.width / 2, im.height * .66); q.scale(size, size); person(q, id, pose, i / FR, dead); Art.relief(im, 2); kept.set(key, im); }
    const k = tall(id); g.save(); g.translate(0, .4 * (1 - k)); g.scale(k, k); g.drawImage(im, -.95, -1.254, 1.9, 1.9); g.restore();
  }

  // ---- who stands where ----
  let S = null, run = null, i = 0, folk = [], sled = null, gone = [], view = null, h = null, at = 0, was = {}, met = new Set(), quake = 0;
  const part = () => i > 5 ? 1 : 0, dir = () => sled ? Math.sign(sled.x - h.exit[0]) : 1;
  function place() {
    const ex = h.exit[0], y = h.H + .05, d = ex + 6 < h.W + 1 ? 1 : -1; folk = []; sled = null; const add = (id, x, yy = y, more = {}) => folk.push({ id, x, y: yy, f: x < ex ? 1 : -1, ...more });
    if (h.hearth) { // the last fire stands in the middle, and everybody who is left stands round it
      sled = { x: 10.3, y: 7.7, d: 1 }; add('pell', 9.3, 9.2); add('wren', 14.8, 7.3); add(view.on[4] === 'nils' ? 'nils' : 'marit', 14.4, 9.1);
    } else if (!part()) {
      sled = { x: ex + d * 4, y: y + .1, d }; add('pell', sled.x + d * 1.8, y); add('wren', ex - d * 1.6); if (i < 5 || view.on[4] === 'nils') add('nils', ex - d * 2.6, y + .15);
      const two = i < 5 ? Holds.PEOPLE[i].map(p => p.id) : ['marit'].filter(id => view.on[4] === id); two.filter(id => id !== 'nils').forEach((id, n) => add(id, ex - d * (3.8 + n * 1.1), y - n * .05));
    } else if (i === 6) { add('corin', ex + 1.7); add('sister', ex - 1.8); } else if (i === 7) add('sister', h.spawns[0].x + 2.4, -.1, { from: 6 }); else if (i === 9) { add('corin', ex + 1.7); }
  }
  const people = () => sled ? Math.max(0, Holds.sled(run, i) + 2 * (S.found || 0) - (S.dark || 0)) : 0;
  const NAMES = { cage: 'Under the cart: 2 people', bell: 'Bell: brings fliers down', bricks: 'Lean on the bricks', sign: 'Turn the sign', lantern: 'Hanne', pyre: 'Feed the fire', winch: 'Turn the winch', stone: 'Quiet the stone', archer: 'Wake the archer' };
  const open = s => S.level >= (s.from || 0) && !(s.cd > S.t) && (s.id === 'cage' || s.id === 'archer' ? !s.done : s.id === 'bricks' ? S.level < 12 && s.left !== 0 && s.st < 9 : s.id === 'winch' ? !s.st && !S.fallen?.includes(s.room) : s.id === 'stone' ? !s.st : s.id === 'pyre' ? s.st < .85 : s.id === 'lantern' ? !S.felled : true);
  function items(P) {
    if (!S) return []; const l = []; const put = (k, o) => { o.q = P(o.x, o.y); o.k = k; l.push(o); };
    if (sled) put('sled', sled); for (const f of folk) if (!f.from || S.level >= f.from && !f.left) put('folk', f); for (const s of S.spots || []) if (s.id !== 'archer' || S.level >= s.from && !s.done) put('spot', { s, x: s.x, y: s.y }); for (const a of S.allies || []) put('ally', { a, x: a.x, y: a.y }); for (const w of gone) put('gone', w); return l;
  }
  const text = (g, t, x, y, c, size, col = '#fff') => { g.font = `800 ${Math.max(12, c * size)}px "Alegreya Sans",sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = Math.max(3, c * .11); g.strokeStyle = '#0b1a27'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  let at_ = [0, 0]; function draw(g, o, q, c, clock, calm) {
    const [x, y] = at_ = q, H = S.hero, face = to => to < o.x ? -1 : 1; g.save(); g.translate(x, y);
    if (o.k === 'sled') { const n = people(), z = c * 1.2; g.save(); g.scale(z * o.d, z); Props.draw(g, 'sled', n, clock, calm); g.restore(); label(g, `${n} on the sled`, 0, -c * .62); }
    else if (o.k === 'folk') {
      const z = c * 1.28, since = H && !H.dn && H.sw != null ? H.T - H.sw - .3 : 9, copy = o.id === 'nils' && since > 0 && since < .6, talk = says?.id === o.id, f = H ? face(H.x) : o.f; g.scale(z * f, z); if (talk && !calm) g.translate(0, -Math.abs(Math.sin(clock * 7)) * .035);
      if (o.id === 'wren') Hero.show(g, 'wren', Math.min(3, 1 + i), 'idle', calm ? 0 : clock * .45, 0, z); else show(g, o.id, copy ? 'hit' : H && H.dn && o.id === 'nils' ? 'wave' : 'idle', copy ? since / .6 : calm ? 0 : clock * .4 + o.x, i === 7 && o.id !== 'sister' ? 1 : 0, z);
    } else if (o.k === 'gone') { // one of them has got up, and walks off into the trees without looking round
      const t = clock - o.t, k = Math.min(1, t / 7), z = c * 1.28, far = o.x0 + (o.x1 - o.x0) * k; o.x = far; o.y = o.y0 + Math.sin(k * 2) * .25; g.globalAlpha = Math.min(1, (7 - t) / 1.6); if (t < 7) { g.scale(z * Math.sign(o.x1 - o.x0), z); show(g, 'gone' + o.n, 'walk', clock * 1.1, 1, z); g.scale(Math.sign(o.x1 - o.x0) / z, 1 / z); at_ = o.q; label(g, Holds.GONE[o.n] || 'One more', 0, -c * 1.12); }
    } else if (o.k === 'ally') { const a = o.a, z = c * 1.28, since = a.sw == null ? 9 : S.t - a.sw; g.scale(z * a.f, z); Hero.show(g, 'wren', 1, since < .4 ? 'hit' : 'idle', since < .4 ? .5 + since : 0, 0, z); }
    else {
      const s = o.s, can = open(s), z = c * 1.15, st = s.id === 'pyre' || s.id === 'sign' || s.id === 'bricks' ? s.st || 0 : s.id === 'bell' ? s.st ? 1 : 0 : s.id === 'lantern' ? S.felled ? 2 : 0 : s.st ? 1 : 0; if (s.st && s.id === 'cage') g.globalAlpha = .75;
      if (can) { g.globalAlpha = .3 + (calm ? 0 : Math.sin(clock * 3) * .12); g.strokeStyle = '#ffd48a'; g.lineWidth = c * .09; g.beginPath(); g.ellipse(0, c * .42, c * .95, c * .42, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      g.save(); g.scale(z, z); Props.draw(g, s.id, st, clock, calm); g.restore(); if (s.id === 'lantern' && !S.felled) { g.save(); g.translate(-c * .85, 0); g.scale(c * 1.28, c * 1.28); show(g, 'hanne', 'wave', calm ? 0 : clock * .35, 0, c * 1.28); g.restore(); }
      if (s.p > 0) { const r = c * .5; g.strokeStyle = '#0b1a27'; g.lineWidth = c * .26; g.beginPath(); g.arc(0, -c * 1.35, r, 0, TAU); g.stroke(); g.strokeStyle = '#ffd48a'; g.lineWidth = c * .16; g.beginPath(); g.arc(0, -c * 1.35, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, s.p)); g.stroke(); }
      const wide = s.x < 0 ? 'left' : s.x > h.W - 1 ? 'right' : '', name = s.id === 'pyre' ? `Fire: towers +${Math.round((s.st || 0) * Sim.PYRE * 100)}%` : s.id === 'bell' && s.st ? 'They are down' : s.id === 'bell' && s.cd > S.t ? `${Math.ceil(s.cd - S.t)} s` : can ? NAMES[s.id] : ''; if (name) label(g, name, 0, c * 1.02, c);
    } g.restore();
  }
  // Two short lines rather than one long one: there is not much room beside the wall.
  let tags = []; const label = (g, t, x, y) => tags.push([t, at_[0] + x, at_[1] + y]), written = (g, t, x, y, c) => { const w = t.split(' '), rows = t.length > 12 && w.length > 1 ? (() => { let best = 1, d = 99; for (let k = 1; k < w.length; k++) { const v = Math.abs(w.slice(0, k).join(' ').length - w.slice(k).join(' ').length); if (v < d) { d = v; best = k; } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; })() : [t]; rows.forEach((r, n) => text(g, r, x, y + n * Math.max(13, c * .42), c, .4, '#ffe9bd')); };
  // Creeps that somebody knows by name. The canvas stands where a creep is drawn, c units to a tile.
  function walk(g, o, c, clock) {
    const z = c * (o.wd ? 1.75 : 1.28), go = !(o.fz > 0) && Math.hypot(o.x - o.px, o.y - o.py) > .0005; g.save(); g.translate(0, -c * .12); g.scale(z, z);
    if (o.wd) Hero.show(g, 'joren', 6, o.fz > 0 ? 'down' : go ? 'walk' : 'hit', go ? clock * 1.3 : 0, 2, z); else { show(g, o.pid, go ? 'walk' : 'idle', clock * 1.2 + o.id * .3, 1, z); } g.restore();
  }
  // The same people while they still wait outside the gate, and the Warden, who waits alone.
  const waiting = (g, b, c, clock) => { const wd = b.k === 9 && h?.boss; if (!b.pid && !wd) return false; walk(g, { pid: b.pid, wd, id: b.id, x: b.go ? 1 : 0, y: 0, px: 0, py: 0 }, c, clock); return true; };
  // A click on a thing, or on whoever stands beside it, sends the hero there: the tile the rules know it by.
  const spotAt = (x, y) => { if (!S || !S.hero) return null; const s = (S.spots || []).find(s => (s.id !== 'archer' || !s.done) && S.level >= (s.from || 0) && Math.abs(s.x - x) < 1.15 && y > s.y - 1.5 && y < s.y + 1.4); return s ? Sim.nearest(s) : null; };

  // ---- what they say: one bubble at a time, over whoever is speaking ----
  let line_ = [], wait = [], says = null, left = 0, e = null, clockWas = 0;
  const heard = (k, max = 1) => { const m = run.heard ||= {}, n = m[k] || 0; if (n >= max) return -1; m[k] = n + 1; Camp.keep(); return n; };
  const boss = () => S.creeps.find(c => c.wd), spot = id => (S.spots || []).find(s => s.id === id);
  // Where somebody is right now, or null when they are not here. 'air' is a voice from nowhere.
  function where(id) {
    if (id === 'king') return 'air'; const H = S.hero; if (H && H.w === id) return [H.x, H.y - .55, 1.3]; const f = folk.find(f => f.id === id && (!f.from || S.level >= f.from)); if (f) return [f.x, f.y, .78 * tall(id)]; const c = S.creeps.find(c => c.pid === id && c.hp > 0); if (c) return [c.x, c.y, 1.1];
    if (id === 'hanne') { const s = spot('lantern'); return s && !S.felled ? [s.x - .85, s.y, .8] : null; } if (id === 'joren' && part()) { const b = boss(); return b ? [b.x, b.y, 1.7] : 'air'; } if (id === 'corin' && S.allies?.length) { const a = S.allies[0]; return [a.x, a.y, .9]; }
    if (sled && view.on.slice(0, i).includes(id)) return [sled.x - sled.d * .3, sled.y, .75]; return null;
  }
  // lines: [who, words]. sure: it waits its turn however long that takes; the rest is dropped when it comes too late.
  function say(lines, sure, now) {
    if (!S || !lines) return; const l = lines.map(q => typeof q === 'function' ? q(view) : q).filter(q => q && q[1] && (LOOK[q[0]] || S.creeps.some(c => c.pid === q[0]))); if (!l.length || !where(l[0][0])) return; if (now) { wait = wait.filter(w => w.sure); if (says) left = 0; line_ = []; wait.unshift({ l, sure: 1, t: S.t, lv: S.level }); return; }
    if (!sure && wait.length > 1) return; wait.push({ l, sure, t: performance.now(), lv: S.level });
  }
  const quiet = () => { says = null; line_ = []; wait = []; left = 0; if (e) { e.className = ''; } };
  function next() {
    if (!$('open').hidden) return;
    while (true) { while (!line_.length) { const w = wait.shift(); if (!w) { says = null; e.className = ''; return; } if (!w.sure && performance.now() - w.t > 15000 || S.level > w.lv + 1) continue; line_ = [...w.l]; line_.sure = w.sure; }
      const [id, words] = line_.shift(); if (!where(id)) continue; says = { id, words }; left = Math.max(2, Math.min(6, 1.15 + words.length * .05)); const cold = id === 'king' || part() && id === 'joren' || S.creeps.some(c => c.pid === id); e.innerHTML = '<b></b><p></p>'; e.firstChild.textContent = LOOK[id]?.n || ''; e.lastChild.textContent = words; e.className = 'on' + (cold ? ' cold' : ''); return; }
  }
  // Called with every picture: moves the bubble along with its speaker.
  function over(g, P, c, clock, dpr) {
    if (!S) return; if (S.hero) Hero.tag(g, S.hero, c); for (const [t, x, y] of tags) written(g, t, x, y, c); tags = []; const dt = Math.min(.5, Math.max(0, clock - clockWas)); clockWas = clock; gone = gone.filter(w => clock - w.t < 7); if (S.over) { if (says) quiet(); return; } watch(); left -= dt; if (left <= 0) next(); if (!says) return;
    const to = where(says.id); if (!to) { left = 0; return; } const air = to === 'air'; e.classList.toggle('air', air); if (air) { e.style.left = e.style.top = ''; return; }
    const [x, y] = P(to[0], to[1] - to[2] * 1.28), r = $('cv').getBoundingClientRect(), w = e.offsetWidth, hh = e.offsetHeight, lx = r.left + x / dpr, ty = r.top + y / dpr - 12, X = Math.max(8, Math.min(innerWidth - w - 8, lx - w / 2)), Y = Math.max(r.top + 6, Math.min(r.bottom - hh - 6, ty - hh)); e.style.left = X + 'px'; e.style.top = Y + 'px'; e.style.setProperty('--tip', Math.max(14, Math.min(w - 14, lx - X)) + 'px');
  }

  const lights = () => { if (!S) return []; const l = []; if (sled) l.push([sled.x + sled.d * 1.2, sled.y - .4, 3.6, .8]); const n = folk.find(f => f.id === 'nils'); for (const f of folk) if (!f.from || S.level >= f.from) l.push([f.x, f.y, f === n ? 2.6 : 1.7, f === n ? .8 : 0]); if (S.hero) l.push([S.hero.x, S.hero.y - .2, 2.6, S.hero.c > .5 ? 0 : .6]); for (const s of S.spots || []) if (S.level >= (s.from || 0) || s.id === 'cage') l.push([s.x, s.y, s.id === 'pyre' ? 2 + 4 * (s.st || 0) : 2.2, s.id === 'pyre' ? .9 : s.id === 'lantern' && !S.felled ? 1 : 0]); for (const w of gone) l.push([w.x, w.y, 2, 0]); return l; };

  // ---- what makes them say it ----
  const PLAY = () => Story.PLAY[i], common = k => { const l = (part() ? Story.ANY2 : Story.ANY)[k], n = l ? heard((part() ? 'w ' : '') + k, l.length) : -1; if (n >= 0) say(l[n]); }, own = k => { const l = PLAY().on[k]; if (!l) return false; const n = heard(i + k, l.length); if (n >= 0) say(l[n], 1); return true; };
  function watch() {
    if (S.level !== at) { const l = at = S.level, a = PLAY().at[l]; was.leak = 0; if (a && heard(i + 'at' + l) >= 0) setTimeout(() => S && !S.over && at === l && say(a, 1), 1400); if (l === 2 && i > 0 && i < 6 && view.on[i - 1] && heard(i + 'seat') >= 0) say([[view.on[i - 1], Story.TALK[view.on[i - 1]].on]], 1); }
    if (S.lives < was.lives) { was.lives = S.lives; if (S.lives <= 6 && !was.low) { was.low = 1; if (!own('low')) common('low'); } else if (!was.leak) { was.leak = 1; if (!own('leak')) common('leak'); } } was.lives = S.lives;
    const H = S.hero; if (H && !part()) { const k = [1, 12, 40][(run.heard?.kill || 0)]; if (k && H.kills >= k) common('kill'); }
    for (const c of S.creeps) if (!met.has(c.id) && c.hp > 0) { if (c.pid || c.wd || Sim.CREEPS[c.k].boss) { if (Math.abs(c.x - c.px) + Math.abs(c.y - c.py) < .001 && c.pid) continue; met.add(c.id); known(c); } }
    if (H && !H.dn && !H.go && !says && !wait.length && S.level > 4 && !part()) { const n = folk.find(f => f.id === 'nils'); if (n && Math.hypot(n.x - H.x, n.y - H.y) < 4) common('alone'); }
  }
  // Somebody who was left behind walks in, or somebody from the sled at the Warden's door.
  function known(c) {
    if (!c.pid) { if (!c.wd && !part()) common('boss'); return; } const t = Story.TALK[c.pid]; if (c.pid === 'hanne') say([['hanne', Story.HANNE], ['joren', 'I know you did.']], 1);
    else if (/^gone/.test(c.pid)) { if (heard('g' + c.pid) >= 0) say([['joren', `${c.who}. ${['I’m sorry.', 'I’m sorry.', 'Not you as well.', 'I remember.'][+c.pid.slice(4) % 4]}`]]); }
    else if (part()) say([[c.pid, t.saved]], 1); else { const n = Holds.PEOPLE.findIndex(p => p && p.some(q => q.id === c.pid)), w = run.word?.[n] ?? 0; if (heard('back' + c.pid) >= 0) say([[c.pid, t.back[w]], ['joren', Story.MEET[0][w]]], 1); else say([['joren', Story.MEET[1][w]]]); }
  }
  // What the rules report while the hold is played (ui.js passes every report on once).
  function did(f) {
    if (!S) return; if (f.f === 'down') common('down'); else if (f.f === 'rise') common('rise'); else if (f.f === 'spot') own(f.id + f.ev); else if (f.f === 'name') say(PLAY().on.name?.[f.n - 1], 1, 1); else if (f.f === 'fall') own('fall'); else if (f.f === 'broke') own('broke');
    else if (f.f === 'recall') { if (f.first) say([Story.RECALL[f.k]], 1); }
    else if (f.f === 'gift') { const n = Holds.dark(run, i) + f.n - 1, d = sled?.d || 1; if (sled) gone.push({ n, t: clockWas, x: sled.x, y: sled.y, x0: sled.x, y0: sled.y + .15, x1: d > 0 ? h.W + 4 : -4 }); say(Story.ANY.dark[Math.min(n, Story.ANY.dark.length - 1)], 1, 1); }
  }
  function begin(s, r) {
    stop(); S = s; run = r; i = Holds.at(s.map); h = Holds.LIST[i]; if (h.was && s.map !== h.id) h = h.was; view = Story.view(run); at = s.level; was = { lives: s.lives }; met = new Set(s.creeps.map(c => c.id)); gone = []; e = $('talk'); place(); quiet(); document.body.classList.toggle('taught', i > 0);
    if (!s.level && heard(i + 'open') >= 0) say(PLAY().open, 1);
  }
  function stop() { S = null; folk = []; sled = null; gone = []; if (e) quiet(); }
  return { begin, stop, items, draw, over, lights, walk, waiting, spotAt, did, show, person, people: () => S ? people() : 0, get on() { return !!says; } };
})();
