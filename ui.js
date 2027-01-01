ui: {
  const $ = i => document.getElementById(i), { FACTIONS, CREEPS, MAPS, DIFF } = Sim;
  let { W, H, SLOTS } = Sim; // these follow the chosen map, see useMap()
  const cv = $('cv'), g = cv.getContext('2d'), DT = 1 / 20;
  const store = { get(k) { try { return localStorage.getItem('rimewall.' + k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('rimewall.' + k) : localStorage.setItem('rimewall.' + k, v); } catch { } } };
  const opt = Object.assign({ fac: 0, map: 'nine', path: false, team: true, slot: 1, diff: 'normal', sound: true, music: true, seen: 0 }, JSON.parse(store.get('opt4') || '{}'), { team: true }); opt.v = 8; { const OFF = { shell: 1, ygate: 1 }, fresh = opt.rv !== 2; opt.rv = 2; opt.rules = Object.fromEntries(Object.keys(Sim.RULES).map(k => [k, OFF[k] && (fresh || !opt.rules || opt.rules[k] == null) ? 0 : opt.rules && opt.rules[k] === 0 ? 0 : 1])); } // house rules: on unless switched off. Those in OFF start switched off, also for whoever had them on only because everything used to be on (Marty on the shells: a forced miss on the top row is annoying)
  // A visit always starts on Nine players, alone, with the gates last used. The seat is kept only if it was picked on that map.
  if (!opt.map.startsWith('nine')) { opt.map = 'nine' + (/Plus$|All$/.exec(opt.map) || [''])[0]; opt.slot = 1; } let chose = false, gated = false, byHand = false, byAuto = null; // whether a map was picked by hand since
  const BUILD = +document.documentElement.dataset.build, MADE = 62; // MADE is this file's own version, raised with every release
  // Right after a release a browser can hold the old page with the new scripts, or the other way round. Such a mix is fetched afresh, once.
  if (MADE !== BUILD && /^https?:$/.test(location.protocol)) { let was; try { was = sessionStorage.getItem('rimewall.mix'); sessionStorage.setItem('rimewall.mix', String(MADE)); } catch { was = String(MADE); } if (was !== String(MADE)) { fetch(location.pathname, { cache: 'reload' }).catch(() => { }).then(() => location.reload()); break ui; } }
  const NEWS = 'Wildwood: the Hornet hive always looses all three hornets, and with fewer targets they gang up on one. Neighbors: the side gates open in the fronts, and a kill pays in full only in the first area a creep walks into. A sale can be taken back for six seconds (Y).';
  const ver = n => '0.0.' + n; // shown as 0.0.21 while the game is in testing. The number itself stays whole, so 21 is newer than 20
  // Older versions stay playable under old/<build>/, so a match that was running when a newer one went live can be finished or
  // rejoined after a refresh. OLD: rules version of a kept build, and the build. tools/keep.sh makes the copies.
  const OLD = { 22: 26, 23: 27, 24: 27.1, 25: 29, 26: 30.2, 27: 31, 28: 32, 29: 39, 30: 41.1, 31: 42, 32: 43.1, 33: 44, 34: 45, 35: 46, 36: 47.1, 37: 48, 38: 49, 39: 50.1, 40: 51.2, 41: 52, 42: 53, 43: 54, 44: 55, 45: 56, 46: 57, 47: 58, 48: 59.1, 49: 60, 50: 61 }, KEPT = /\/old\/[\d.]+\/(index\.html)?$/.test(location.pathname), goOld = b => { if (KEPT || !Object.values(OLD).includes(b)) return false; location.replace(`old/${b}/${location.hash}`); return true; };
  $('fresh').innerHTML = KEPT ? `<b>Version ${ver(BUILD)}</b>An older version, kept so that a match in progress can be finished. <a href="../../">Open the current version</a>` : `<b>Version ${ver(BUILD)}</b>New: ${NEWS}`;
  let seat = 7, room = null, lives = 0, S, playing = false, paused = false, speed = 1, view = 0, pick = -1, sel = 0, hover = null, ghost = null, acc = 0, last = 0, clock = 0, drag = null;
  const me = () => S.P[seat], money = n => Math.floor(n).toLocaleString('en-US'), mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

  // How long a match is: each map has its own length, and the host can pick the other one. The choice is kept per map.
  // The dot on the i of the title is a way into the solo campaign, for those who know. Only where the campaign folder exists.
  $('bFire').hidden = KEPT || !/(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname); $('bFire').onclick = e => { e.stopPropagation(); location.href = 'campaign/'; };
  const lenKey = () => { const L = MAPS[opt.map]; return L.base || opt.map; }, levels = () => opt.len?.[lenKey()] || MAPS[opt.map].levels || (MAPS[opt.map].mob ? 30 : 40);
  const tint = o => SLOTS[Sim.owner(S, o)].col; // one colour per player, over everything they run
  const ours = t => Sim.runs(S, t.o, seat); // built by you, in an area you bought, or in one you share
  // Players may type a name. It goes with their color everywhere: nm is the name, or the color where there is none.
  const clean = Net.clean, called = i => S && S.P[i] ? playing && i === seat ? clean(opt.name) : S.P[i].human ? Net.names[i] || '' : '' : '', nm = i => called(i) || SLOTS[i].n, full = i => called(i) ? `${called(i)} (${SLOTS[i].n})` : SLOTS[i].n;
  // Every order goes through act(). Alone or as host it runs now; a guest checks it, then sends it to the host.
  function act(o) {
    if (clip) return '';
    if (Net.role !== 'guest') { const n = S.n, e = Sim.exec(S, seat, o); if (!e) Net.order(n, seat, o); return e; }
    if (o.a === 'build') { const T = FACTIONS[me().fac].towers[o.k]; if (me().gold < T.cost) return 'Not enough gold'; const e = Sim.why(S, me(), o.x, o.y); if (e) return e; }
    if (o.a === 'up') { const t = S.towers.find(t => t.id === o.id), n = t && Sim.upCost(S, t); if (!t || !ours(t)) return 'Not your tower'; if (!n) return 'Fully upgraded'; if (me().gold < n) return 'Not enough gold'; }
    if (o.a === 'buy' && me().gold < Sim.price(S, o.to)) return 'Not enough gold';
    if (o.a === 'town') { const n = Sim.baseCost(S, seat); if (!n) return 'Fully upgraded'; if (me().gold < n) return 'Not enough gold'; }
    if (o.a === 'clean' && !me().may) return 'Too late for that';
    if (o.a === 'give' && me().gold < 1) return 'No gold to give';
    Net.send(o); return '';
  }

  // ---- sound ----
  let ac; const last_ = {};
  function beep(f, d = .08, type = 'triangle', v = .05, to = f) {
    if (!opt.sound || !playing) return; const n = performance.now(); if (n - (last_[f] || 0) < 70) return; last_[f] = n;
    try { ac ||= new AudioContext(); const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(to, ac.currentTime + d); a.gain.setValueAtTime(v, ac.currentTime); a.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(a).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch { }
  }
  let hiss; function thud(v = .2, d = .5, f0 = 150) {
    if (!opt.sound || !playing) return;
    try { ac ||= new AudioContext(); if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const ch = hiss.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
      const t = ac.currentTime, s = ac.createBufferSource(), lp = ac.createBiquadFilter(), a = ac.createGain(), o = ac.createOscillator(), b = ac.createGain(); s.buffer = hiss; lp.type = 'lowpass'; lp.frequency.setValueAtTime(f0 * 8, t); lp.frequency.exponentialRampToValueAtTime(f0 * .5, t + d); a.gain.setValueAtTime(v * .7, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(lp).connect(a).connect(ac.destination); s.start(t); s.stop(t + d);
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .3, t + d); b.gain.setValueAtTime(v, t); b.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(b).connect(ac.destination); o.start(t); o.stop(t + d); } catch { }
  }
  let toastT; function toast(m, bad = 1, ms = 1500) { if (m === 'Not enough gold') { const p = $('purse'); p.classList.remove('short'); void p.offsetWidth; p.classList.add('short'); } const t = $('toast'); t.textContent = m; t.style.background = bad ? '' : '#1b423e'; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); if (bad) beep(150, .12, 'square', .03); }

  function useMap(id, gate) { Sim.use(id, gate); ({ W, H, SLOTS } = Sim); bgc = 0; routeKey = ''; }

  // ---- camera: z is the tile size in pixels, cx and cy the tile in the middle of the view ----
  let MX = 10, spc = 0, zk = 1, zoomT = 0; const MY = 8; // spc: the tile size the kept pictures were drawn for. zk: how much they are stretched to fit the tile size of this moment
  let routeKey = '', c = 20, ox = 0, oy = 0, cam = { z: 0, x: 18, y: 12 }, fit = 20, bg = document.createElement('canvas'), bgc = 0, sprites = {}, dpr = 1;
  const P = (x, y) => [ox + x * c, oy + y * c];
  function layout() {
    const b = $('stage').getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); const w = Math.round(b.width * dpr), h = Math.round(b.height * dpr); if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    fit = Math.min(w / (W + 7), h / (H + 3.9)); camera(); // from the wave waiting above the top wall down to the first houses
  }
  function camera() {
    c = Math.max(fit, Math.min(64 * dpr, cam.z || fit)); const w = cv.width, h = cv.height, hx = w / c / 2, hy = h / c / 2;
    
    // The view may slide past the map's edge, so any corner can be brought to the middle.
    const sx = Math.max(0, W / 2 - hx) + hx * .65, sy = Math.max(0, H / 2 - hy) + hy * .65, mx = (W - 1) / 2, my = (H - 1) / 2;
    cam.x = Math.max(mx - sx, Math.min(mx + sx, cam.x)); cam.y = Math.max(my - sy, Math.min(my + sy, cam.y));
    ox = w / 2 - cam.x * c; oy = h / 2 - cam.y * c; // Every picture is drawn for one tile size. While the wheel turns, the pictures of a moment ago are stretched to fit, and only once
    // the zoom has rested are they drawn afresh, sharp: drawing hundreds of them anew for every step of the wheel made zooming stutter.
    if (!spc) spc = c; else if (Math.abs(spc - c) > .01) zoomT = performance.now(); zk = c / spc;
    // The ground is one big picture. It is painted sharp enough for the zoom, up to a size every graphics card can hold.
    MX = Math.max(10, Math.round((H + 2.4) * 1.05 - W / 2 + 1)); const want = Math.min(c, Math.sqrt(11e6 / ((W + MX * 2) * (H + MY * 2)))); if (!bgc || !zoomT && (want > bgc * 1.02 || want < bgc * .5)) { bgc = want; Art.ground(bg, bgc, Sim, MX, MY); }
    $('bMap').textContent = c > fit * 1.02 || off() ? 'Whole map' : 'My area';
  }
  function goTo(i, zoom) { const s = SLOTS[i]; const b = Sim.BASES[i]; cam.x = s.x + (s.w - 1) / 2 + (b ? b[0] < s.x ? -1.6 : 1.6 : 0); cam.y = s.y + (s.h - 1) / 2 - (s.y === 1 ? 1.4 : 0); if (zoom) cam.z = near(); camera(); }
  // Close enough to build in comfortably, with the neighbours still in view.
  const near = () => Math.max(fit * 1.25, Math.min(cv.width / Math.max(28, SLOTS[Math.min(seat, SLOTS.length - 1)].w + 6), cv.height / 14, 46 * dpr));
  const off = () => Math.abs(cam.x - (W - 1) / 2) > 1 || Math.abs(cam.y - (H - 1) / 2) > 1;
  function whole() { cam.z = 0; cam.x = (W - 1) / 2; cam.y = (H - 1) / 2; camera(); }
  const wide = () => fit >= 26 * dpr;
  function zoomAt(f, px, py) { const x = (px - ox) / c, y = (py - oy) / c, z = Math.max(fit, Math.min(64 * dpr, c * f)); cam.z = z; cam.x = x - (px - cv.width / 2) / z; cam.y = y - (py - cv.height / 2) / z; camera(); }
  function sprite(f, k, lv, o, part = 0, fi = -1) {
    const id = f + '/' + k + '/' + lv + '/' + tint(o) + '/' + part + '/' + fi; if (sprites[id]) return sprites[id];
    const s = document.createElement('canvas'), z = Math.ceil(spc * 2.7); s.width = s.height = z; const q = s.getContext('2d'); q.translate(z / 2, z * .7); q.scale(spc, spc); Art.tower(q, f, k, lv, tint(o), part); Art.relief(s, 2); if (fi >= 0) Art.dye(s, Art.tone(FACTIONS[f].towers[k].fin[fi]), .62, part === 2 ? z : z * .7 + spc * .06); return sprites[id] = s; // a final form is dyed in its own colour; the foot keeps the owner's
  }

  // Creeps are drawn once per step of their walk and kept, which leaves time for the shading. A cycle is 24 pictures.
  function walker(k, t) { const i = Math.floor(mod(t / 2.094) * 24), id = 'c' + k + '/' + i; if (sprites[id]) return sprites[id]; const s = document.createElement('canvas'), z = Math.ceil(spc * 2.4 * Math.max(1, Art.SIZE[k] * .8)); s.width = s.height = z; const q = s.getContext('2d'); q.translate(z / 2, z * .6); q.scale(spc * .82, spc * .82); Art.creep(q, k, i / 24 * 2.094); return sprites[id] = Art.relief(s, 2); }

  // A base has eight pictures, for its fire and flags.
  function manor(lv, own) { const i = calm ? 0 : Math.floor(mod(clock * .64) * 8), id = 'b' + lv + own + i; if (sprites[id]) return sprites[id]; const s = document.createElement('canvas'); s.width = Math.ceil(spc * 4); s.height = Math.ceil(spc * 5); const q = s.getContext('2d'); q.translate(s.width / 2, s.height * .74); q.scale(spc * 1.1, spc * 1.1); Art.hall(q, lv, own, i / 8 * Math.PI / 2); return sprites[id] = Art.relief(s); }

  // ---- time of day and weather, by level: [level, tint, darkness, snowfall, aurora] ----
  const SKY = [[0, [255, 255, 255, 0], 0, .25, 0], [5, [255, 240, 215, .05], 0, .3, 0], [8, [255, 140, 60, .2], .1, .3, 0], [11, [40, 60, 140, .07], .42, .3, 1], [15, [40, 60, 140, .07], .42, .5, .8], [18, [255, 150, 170, .15], .1, .4, 0], [21, [225, 238, 245, .22], .04, 1.6, 0], [24, [50, 60, 110, .1], .36, 1.2, .3], [27, [25, 30, 110, .08], .46, .5, 1], [30, [150, 10, 25, .13], .42, 1.1, .2]];
  let sky = SKY[0].map(v => Array.isArray(v) ? [...v] : v), flakes = null, shade = document.createElement('canvas'), stamp = null; let calm = opt.calm ?? matchMedia('(prefers-reduced-motion:reduce)').matches;
  function weather(dt) {
    const at = playing ? S.level + (S.level && S.level < Sim.len(S) ? 1 - Math.max(0, S.next) / Sim.gap(S) : 0) : 11, L = Math.min(30, at * (playing ? 30 / Sim.len(S) : 1)), i = Math.max(1, SKY.findIndex(k => k[0] >= L)), a = SKY[i - 1], b = SKY[i], f = (L - a[0]) / (b[0] - a[0]), mix = (x, y) => x + (y - x) * f, k = Math.min(1, dt * 1.2);
    for (const j of [2, 3, 4]) sky[j] += (mix(a[j], b[j]) - sky[j]) * k; for (let j = 0; j < 4; j++) sky[1][j] += (mix(a[1][j], b[1][j]) - sky[1][j]) * k;
    if (calm) return; flakes ||= Array.from({ length: 320 }, () => [Math.random(), Math.random(), .4 + Math.random(), Math.random() * 7]);
    for (const q of flakes) { q[0] += (Math.sin(clock * .7 + q[3]) * .012 - .02 - sky[3] * .045) * dt * q[2]; q[1] += (.05 + sky[3] * .06) * dt * q[2]; }
  }
  const mod = v => v - Math.floor(v);
  function glow(q, x, y, r, a) { q.globalAlpha = a; q.drawImage(stamp, x - r, y - r, r * 2, r * 2); }
  // Darkness is a small see-through layer with holes burned in it wherever something gives light.
  function light() {
    const w = cv.width, h = cv.height, [r, gr, b, al] = sky[1], dark = sky[2];
    if (al > .01) { g.fillStyle = `rgba(${r | 0},${gr | 0},${b | 0},${al.toFixed(3)})`; g.fillRect(0, 0, w, h); }
    if (sky[4] > .05 && !calm) for (let i = 0; i < 2; i++) { const x = w * (.3 + i * .42 + Math.sin(clock * .07 + i * 2) * .18), z = w * .24, q = g.createLinearGradient(x - z, 0, x + z, h * .3); q.addColorStop(0, '#50ffb000'); q.addColorStop(.5, i ? '#a070ff' : '#50ffb0'); q.addColorStop(1, '#50ffb000'); g.globalAlpha = sky[4] * (.09 + Math.sin(clock * .5 + i * 3) * .03); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    if (dark > .03) {
      if (!stamp) { stamp = document.createElement('canvas'); stamp.width = stamp.height = 64; const q = stamp.getContext('2d'), z = q.createRadialGradient(32, 32, 0, 32, 32, 32); z.addColorStop(0, '#000'); z.addColorStop(.45, '#0009'); z.addColorStop(1, '#0000'); q.fillStyle = z; q.fillRect(0, 0, 64, 64); }
      const k = 5, sw = Math.ceil(w / k), sh = Math.ceil(h / k); if (shade.width !== sw || shade.height !== sh) { shade.width = sw; shade.height = sh; }
      const q = shade.getContext('2d'), u = c / k, X = x => (ox + x * c) / k, Y = y => (oy + y * c) / k, fl = i => 1 + Math.sin(clock * 7 + i * 2.3) * .04 + Math.sin(clock * 13 + i) * .03;
      q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, sw, sh); q.fillStyle = `rgba(8,14,44,${dark.toFixed(3)})`; q.fillRect(0, 0, sw, sh); q.globalCompositeOperation = 'destination-out';
      const gate = (x, y, i) => glow(q, X(x), Y(y), u * 4 * fl(i), .95); Sim.SPAWNS.forEach((s, i) => gate(s.x, s.y, i)); gate(...Sim.EXIT, 9); for (const [i, t] of Art.TOWN.entries()) glow(q, X(Sim.EXIT[0] + t[0]), Y(Sim.EXIT[1] + t[1]), u * 1.9 * t[2] * fl(i + 4), .9);
      for (const t of S.towers) if (t.lv > 1 || t.k === 4) glow(q, X(t.x), Y(t.y), u * (1 + t.lv * .3 + (t.k === 4 ? .8 : 0)), Math.min(1, .6 + t.lv * .1)); else glow(q, X(t.x), Y(t.y), u * 1.1, .7);
      for (const b of crew) if (b) glow(q, X(b.x), Y(b.y), u * 2.2 * fl(b.x), .8); for (const b of Sim.BASES) if (b) glow(q, X(b[0] + 1), Y(b[1] + 1), u * 3.2 * fl(b[0]), .9); for (const f of S.fx) if (f.f === 'boom' || f.f === 'beam') glow(q, X(f.a ?? f.x), Y(f.b ?? f.y), u * 2, f.l / f.m * .35); for (const k of S.creeps) glow(q, X(k.x), Y(k.y), u * .9, .45);
      g.imageSmoothingEnabled = true; g.drawImage(shade, 0, 0, sw * k, sh * k);
      // Warm light at the torches and windows.
      g.globalCompositeOperation = 'lighter'; const warm = (x, y, z, i) => { const p = P(x, y), R = z * c * fl(i), m = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], R); m.addColorStop(0, `rgba(255,150,60,${(dark * .5).toFixed(3)})`); m.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = m; g.fillRect(p[0] - R, p[1] - R, R * 2, R * 2); }; Sim.SPAWNS.forEach((s, i) => warm(s.x, s.y, 3, i)); warm(...Sim.EXIT, 3, 9); Art.TOWN.forEach((t, i) => warm(Sim.EXIT[0] + t[0], Sim.EXIT[1] + t[1], 1.5, i + 4)); g.globalCompositeOperation = 'source-over';
    }
    if (flakes) { g.fillStyle = '#fff'; const n = Math.min(320, 70 + sky[3] * 160), z = 1.5 * dpr; for (let i = 0; i < n; i++) { const f = flakes[i], x = mod(f[0] - cam.x * .012 * f[2]) * w, y = mod(f[1] - cam.y * .016 * f[2]) * h; g.globalAlpha = .35 + f[2] * .3; g.fillRect(x, y, z * f[2] * 1.4, z * f[2] * 1.4); } g.globalAlpha = 1; }
  }
  // A base has gone up: gold light runs out from it through every tower of its owner, and each one says how much harder it now hits.
  let ranks = [], surges = [];
  function surge() {
    S.P.forEach((p, i) => { const was = ranks[i]; ranks[i] = p.base; const at = Sim.BASES[i]; if (!playing || !at || was == null || p.base !== was + 1) return;
      surges.push({ i, x: at[0] + 1, y: at[1] + 1, t: clock, up: Math.round(Sim.BASE[was + 1].dmg * 100), g: richer(i, was) }); if (crew[i]) crew[i].cheer = 1.6; burst(at[0] + 1, at[1] + 1, '#ffd86b', 30); flares.push({ x: at[0] + 1, y: at[1] + 1, t: clock, col: SLOTS[i].col });
      if (Sim.owner(S, i) === seat) { [330, 440, 554, 660].forEach((f, j) => setTimeout(() => beep(f, .35, 'triangle', .06), j * 110)); } });
    surges = surges.filter(s => clock - s.t < 3 && clock >= s.t);
    for (const s of surges) {
      const a = clock - s.t, all = S.towers.filter(t => Sim.owner(S, t.o) === Sim.owner(S, s.i)), far = Math.max(6, ...all.map(t => Math.hypot(t.x - s.x, t.y - s.y))), front = a / 1.4 * far;
      if (a < 1.4 && !calm) { g.globalAlpha = 1 - a / 1.6; ring(s.x, s.y, front, '#ffd86b'); ring(s.x, s.y, front * .96, '#fff'); g.globalAlpha = 1; }
      if (Sim.owner(S, s.i) === seat) { const q = P(s.x, s.y), y = q[1] + c * (2.6 - Math.min(1, a) * .4); g.globalAlpha = Math.min(1, (3 - a) * 1.5); label(`All your towers now +${s.up}% damage`, q[0], y, '#8a5a00', .62); label(`+${money(s.g)} gold every level`, q[0], y + c * .75, '#8a5a00', .62); g.globalAlpha = 1; }
      const step = Math.ceil(all.length / 60), own = Sim.owner(S, s.i) === seat, lab = new Set(); all.forEach((t, j) => { const u = a - Math.hypot(t.x - s.x, t.y - s.y) / far * 1.4; if (u < 0 || u > 1.5) return; const q = P(t.x, t.y); g.globalAlpha = Math.max(0, 1 - u / .7) * .75; Art.disc(g, '#ffd86b', q[0], q[1] - c * .15, c * (.45 + u * .5)); g.globalAlpha = Math.min(1, (1.5 - u) * 2); if (own && !(j % step) && !lab.has(t.x - 1 + ',' + t.y) && !lab.has(t.x + 1 + ',' + t.y)) { lab.add(t.x + ',' + t.y); label(`+${s.up}%`, q[0], q[1] - c * (.7 + u * .45), '#8a5a00', .5); } /* the number only over your own towers, and never two side by side: a row of them ran together */ g.globalAlpha = 1; });
    }
  }
  function smoke() { if (calm) return; Art.TOWN.forEach((t, i) => { if (!i) return; for (let j = 0; j < 4; j++) { const a = mod(clock * .16 + j / 4 + i * .37), q = P(Sim.EXIT[0] + t[0] + (t[3] ? -.3 : .3) * t[2] - a * .9, Sim.EXIT[1] + t[1] - .8 * t[2] - a * 1.7); g.globalAlpha = (1 - a) * .4; Art.disc(g, '#eef3f1', q[0], q[1], c * (.09 + a * .24)); } }); g.globalAlpha = 1; }

  // ---- builders: one per player. The rules place a tower at once; here its builder walks over and raises it. ----
  let known = new Map(), rising = new Map(), crew = [], puffs = [];
  function foremen(fresh) { known = new Map(S.towers.map(t => [t.id, t.lv])); rising = new Map(); puffs = []; seenHp = new Map(); shotAt.clear(); prints = []; bodies = []; hurtT = 0; ranks = []; surges = []; crew = S.P.map((p, i) => p.lord != null ? null : { x: SLOTS[i].x + SLOTS[i].w / 2, y: SLOTS[i].y + SLOTS[i].h / 2, q: [], w: 0, f: 1 }); }
  function burst(x, y, col, n = 9) { if (puffs.length < 200) for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = .6 + Math.random() * 1.6; puffs.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v - .8, l: .7, col }); } }
  // With nothing to raise, a builder goes home to the base and splits logs. The next tower gets one carried over.
  const rest = i => { const b = Sim.BASES[i]; return b ? [b[0] + (b[0] < SLOTS[i].x ? 2.9 : -.9), b[1] + 1.9] : [SLOTS[i].x + .6, SLOTS[i].y + SLOTS[i].h - 1]; };
  function stroll(b, i, dt) { b.go = b.w = b.load = 0; b.split = 1; const to = rest(i), dx = to[0] - b.x, dy = to[1] - b.y, l = Math.hypot(dx, dy), v = 3.2 * dt; if (l > v) { b.f = dx < 0 ? -1 : 1; b.x += dx / l * v; b.y += dy / l * v; b.go = 1; } else { b.w = 1; b.f = Sim.BASES[i] && Sim.BASES[i][0] < SLOTS[i].x ? -1 : 1; } }
  // Woodcutters. The rules say how far along its trip each one is (Sim.trip), so what you see is what you are paid for:
  // out to a tree, a good while of swinging, and home with a log.
  const swung = new Map();
  function cutters() {
    const out = []; if (!playing) return out; Sim.BASES.forEach((b, i) => {
      for (let j = Sim.cutters(S, i); j--;) {
        const a = Sim.trip(S, i, j), side = j % 2 ? 1 : -1, t = Art.tree(b, j), hx = b[0] + 1 + side * .45, hy = b[1] + 2.5, k = a < .18 ? a / .18 : a < .76 ? 1 : 1 - (a - .76) / .24, chop = a >= .18 && a < .76, load = a >= .76;
        out.push({ i, j, job: 1, key: i * 16 + j, x: hx + (t[0] - side * .75 - hx) * k, y: hy + (t[1] - hy) * k, go: !chop && k > .02, load, w: chop, f: load ? -side : side, sled: load && S.P[i].base > 2 ? Math.min(4, S.P[i].base - 1) : 0 });
      } }); return out;
  }
  function labour(dt) {
    const live = new Set();
    for (const t of S.towers) {
      live.add(t.id); const lv = known.get(t.id); if (lv === t.lv) continue; known.set(t.id, t.lv);
      const o = Sim.owner(S, t.o); crew[o] ||= { x: t.x, y: t.y, q: [], w: 0, f: 1 }; if (!rising.has(t.id)) crew[o].q.push(t); rising.set(t.id, { p: 0, up: lv ? 1 : 0, age: 0 });
    }
    if (known.size > live.size) for (const id of known.keys()) if (!live.has(id)) { known.delete(id); rising.delete(id); }
    crew.forEach((b, i) => {
      if (!b) return; if (S.P[i].lord != null) { crew[i] = null; return; } b.w = 0; b.cheer = Math.max(0, (b.cheer || 0) - dt); if (b.cheer > 0) { b.go = b.load = 0; return; } b.q = b.q.filter(t => rising.has(t.id)); while (b.q.length > 30) rising.delete(b.q.shift().id); const t = b.q[0]; if (!t) { stroll(b, i, dt); return; } // never let a builder fall hopelessly behind
      b.split = 0; const dx = t.x - .7 - b.x, dy = t.y + .12 - b.y, l = Math.hypot(dx, dy), v = (7 + b.q.length * 2.5) * dt; if (Math.abs(dx) > .02) b.f = dx < 0 && l > .3 ? -1 : 1;
      if (l > v) { b.x += dx / l * v; b.y += dy / l * v; b.go = 1; b.load = 1; return; } b.load = 0; b.split = 0; b.x += dx; b.y += dy; b.go = 0; b.f = 1; b.w = 1; const r = rising.get(t.id); r.p += dt / (r.up ? .7 : 1.05) * Math.max(1, b.q.length / 1.5);
      if (r.p >= 1) { rising.delete(t.id); b.q.shift(); const D = Crew.DONE[S.P[t.o].fac]; burst(t.x, t.y, r.up ? Art.hue(S.P[t.o].fac, t.k) : D[0], r.up ? 6 + t.lv * 4 : 7); if (!r.up) burst(t.x, t.y, D[1], 5); if (i === seat && playing) { if (r.up) { beep(440 + t.lv * 110, .14, 'triangle', .04, 660 + t.lv * 165); thud(.05 + t.lv * .012, .18, 150); } else { beep(520, .09, 'triangle', .03, 780); thud(.05, .12, 110); } } if (r.up) { pops.set(t.id, clock); ups.push({ x: t.x, y: t.y, t: clock, lv: t.lv, col: tint(t.o), vn: t.lv === Sim.MAXLV ? Sim.typ(S, t).vn : '' }); } if (r.up && t.lv === Sim.MAXLV) { b.cheer = 1.3; ascend(t); } }
    });
    for (const [id, r] of rising) if ((r.age += dt) > 6) rising.delete(id);
    puffs = puffs.filter(p => { p.x += p.u * dt; p.y += p.v * dt; p.v += 2.4 * dt; return (p.l -= dt) > 0; });
  }

  // ---- small life: tracks in the snow, falling creeps, swirling gates, townsfolk, ravens. Drawing only, the rules never see it. ----
  // A tower has just fired when its reload time jumps up. The rules stop that clock between levels, so it is timed here.
  const shotAt = new Map(); function recoil(o) { let s = shotAt.get(o.id); if (!s) shotAt.set(o.id, s = { cd: o.cd, t: -9 }); if (o.cd > s.cd + .2 && S.creeps.length && clock - s.t > .4) s.t = clock; /* at 3x speed a whole maze would flicker otherwise */ s.cd = o.cd; return Math.max(0, 1 - Math.max(0, clock - s.t) / .25); }
  const DEATH = ['#a9b4c0', '#c2d0da', '#a2413a', '#6f97c2', '#8b959c', '#6a5b8c', '#f4eedc', '#4fb3ba', '#8a989e', '#bfeaff', '#efe8d3', '#5fae9a']; // what flies off each kind when it dies
  let matchNo = 0, clip = null, best = null, snaps = [], marks = [], falls = [];
  // A boss costs several lives and comes at every gate, so the message says how many got through and what one costs.
  function through(k, n) { const q = CREEPS[k], all = `−${n} ${n === 1 ? 'life' : 'lives'}`; if (!q.boss) return `${q.n} got through: ${all}`; const m = n / q.life; return Number.isInteger(m) ? `${q.n}${m > 1 ? ` ×${m}` : ''} got through, ${q.life} lives each: ${all}` : `${q.n} got through: ${all}`; }
  let hurtT = 0, drawn = 0, seenHp = new Map(), prints = [], bodies = [], printT = 0, shake = 0;
  function tracks() {
    if (calm) return; if (Math.abs(clock - printT) > .22) { printT = clock; for (const k of S.creeps) if (!CREEPS[k.k].air && prints.length < 700) prints.push([k.x + Math.sin(k.id * 7 + clock * 8) * .1, k.y + .24, clock, CREEPS[k.k].boss ? 2 : 1]); while (prints.length && clock - prints[0][2] > 5) prints.shift(); }
    g.fillStyle = '#7f9ba3'; for (const [x, y, t, z] of prints) { const q = P(x, y), a = 1 - (clock - t) / 5; if (a <= 0 || a > 1) continue; g.globalAlpha = a * .5; g.beginPath(); g.ellipse(q[0], q[1], c * .06 * z, c * .035 * z, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  // A creep that is gone but was not at the exit has been killed: it topples and sinks into the snow.
  function fallen() {
    for (const [id, v] of seenHp) if (v.n !== drawn) { seenHp.delete(id); if (v.x != null && !clip) { falls.push([S.n, v.x, v.y]); if (falls.length > 300) falls.splice(0, 100); } if (v.x != null && Math.hypot(v.x - Sim.EXIT[0], v.y - Sim.EXIT[1]) > 1.2 && bodies.length < 60) { bodies.push({ ...v, id, t: clock }); if (CREEPS[v.k].boss) { burst(v.x, v.y, '#fff', 26); burst(v.x, v.y, '#f3cf73', 40); shake = 1.2; flares.push({ x: v.x, y: v.y, t: clock, col: '#ffd86b', big: 1 }); thud(.3, 1.3, 58); setTimeout(() => thud(.16, .9, 90), 180); if (playing && !calm) { const e = $('stage'); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); } downBoss(v.k); } } }
    bodies = bodies.filter(b => clock - b.t < .7 && clock >= b.t); if (calm) return;
    // Every kind dies its own way: fliers spin down out of the sky, shades come apart upward, shamans and golems crumble where
    // they stand, brutes go over slowly, the rest tumble. Each throws a few pieces in its own colour, and a ring marks the hit.
    for (const b of bodies) {
      const a = (clock - b.t) / .7, q = P(b.x, b.y), k = b.k, f = CREEPS[k], z = Art.SIZE[k], im = walker(k, 0), col = DEATH[k] || '#cfd8dc', sd = (b.id || 1) * 1.7;
      g.save(); g.translate(q[0], q[1]);
      if (a < .25) { g.globalAlpha = 1 - a / .25; g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, c * .05); g.beginPath(); g.ellipse(0, c * .1, c * (.15 + a * 1.6) * z, c * (.15 + a * 1.6) * z * .5, 0, 0, 7); g.stroke(); }
      g.save(); g.globalAlpha = 1 - a * a;
      if (f.air) { g.translate(0, -c * .55 * (1 - a * a)); g.rotate(a * 5 * (b.id % 2 ? 1 : -1)); g.scale(1 - a * .3, 1 - a * .3); }
      else if (k === 5) { g.globalAlpha = 1 - a; g.translate(0, -c * .5 * a); g.scale(1 - a * .5, 1 + a * .7); }
      else if (k === 6 || k === 8 || k === 10) { g.translate(0, c * .22 * a * z); g.scale(1 + a * .2, 1 - a * .8); }
      else if (k === 4 || k === 11) { g.translate(0, c * .1 * a); g.rotate(Math.min(1, a * 1.5) * Math.min(1, a * 1.5) * 1.45); }
      else { g.translate(0, c * .1 * a); g.rotate(Math.min(1, a * 2.2) * 1.5); g.scale(1, 1 - a * .4); }
      g.drawImage(im, -im.width / 2 * zk, -im.height * .6 * zk, im.width * zk, im.height * zk); g.restore();
      const n = f.boss ? 9 : k === 8 || k === 4 ? 7 : 5;
      for (let i = 0; i < n; i++) { const w = sd + i * 2.4, r = a * (.45 + (i % 3) * .16) * z, x = Math.cos(w) * r * c, y = (k === 5 ? -a * (.5 + i * .12) : Math.sin(w) * r * .4 - Math.sin(a * Math.PI) * (.4 + (i % 2) * .2)) * c, s = c * (.05 + (i % 3) * .018) * Math.min(1.6, z) * (1 - a * .5);
        g.globalAlpha = (1 - a) * (k === 5 ? .6 : 1); g.save(); g.translate(x, y - c * .1); g.rotate(w + a * 6); if (k === 5) Art.disc(g, col, 0, 0, s * 1.6); else { Art.poly(g, '#16302f', -s * 1.3, s, 0, -s * 1.5, s * 1.3, s * .9); Art.poly(g, i % 2 ? col : '#fff', -s, s * .7, 0, -s * 1.1, s, s * .6); } g.restore(); }
      if (k === 6) { g.globalAlpha = 1 - a; Art.disc(g, '#5fe0a0', 0, -c * (.3 + a * .9), c * .09); Art.disc(g, '#eafff4', 0, -c * (.3 + a * .9), c * .04); }
      if (k === 4 || k === 8 || k === 11) { g.globalAlpha = (1 - a) * .5; for (const e of [-1, 1]) Art.disc(g, '#e8f0f2', e * c * (.2 + a * .7) * z, c * .22, c * (.1 + a * .12) * z); }
      g.globalAlpha = 1; g.restore();
    }
  }
  // The last boss of a level is down: say so, with what it cost.
  function downBoss(k) {
    if (!playing || S.creeps.some(c => CREEPS[c.k].boss && c.hp > 0) || S.queue.some(q => CREEPS[q.k].boss)) return;
    // A boss can outlive its level, so the lives are looked up under the level it came with, not the one running now.
    let L = S.level; while (L > 1 && Sim.levelInfo(S, L).k !== k) L--; const lost = S.lost[L] && CREEPS[S.lost[L].k].boss ? S.lost[L].lives : 0, e = $('rise');
    e.innerHTML = `<small>${CREEPS[k].n}</small><strong>Boss down</strong><span>${lost ? `${lost} ${lost === 1 ? 'life' : 'lives'} lost to it` : 'Not one got through'}</span>`; e.style.setProperty('--c', '#ffd86b'); e.className = ''; void e.offsetWidth; e.className = 'on'; clearTimeout(riseT); riseT = setTimeout(() => { e.className = ''; }, 3600);
    [262, 330, 392, 523, 659, 784].forEach((f, j) => setTimeout(() => beep(f, .55, 'triangle', .06), 250 + j * 110));
  }
  function gates() {
    Sim.SPAWNS.forEach((s, i) => { const q = P(s.x, s.y), shut_ = S.level < (s.from || 0), busy = !shut_ && S.queue.some(o => o.i === i); g.save(); g.translate(q[0], q[1]); g.scale(c, c);
      if (shut_) { for (const y of [-.28, 0, .28]) Art.line(g, '#573d27', .2, -.52, y, .52, y); for (const y of [-.28, 0, .28]) Art.line(g, '#8a6239', .13, -.52, y - .02, .52, y - .02); for (const e of [-1, 1]) Art.line(g, '#573d27', .1, e * .3, -.42, e * .3, .42); if (S.level === s.from - 1) { g.globalAlpha = .5 + Math.sin(clock * 6) * .5; Art.disc(g, RED, 0, 0, .16); } }
      else { const n = busy ? 3 : 2, col = s.n ? Sim.ROOMS[SLOTS.length].col : SLOTS[s.s].col; for (let j = 0; j < n; j++) { const a = clock * (busy ? 4 : 1.1) + j * Math.PI * 2 / n; g.strokeStyle = j ? col : '#dff5fc'; g.globalAlpha = busy ? .95 : .55; g.lineWidth = .07; g.beginPath(); g.ellipse(0, .05, .44 - j * .12, (.44 - j * .12) * .72, 0, a, a + 2.2); g.stroke(); } } g.restore(); g.globalAlpha = 1; });
  }
  const baseAt = h => playing ? Sim.BASES.findIndex(b => b && h[0] >= b[0] && h[1] >= b[1] && h[0] < b[0] + 3 && h[1] < b[1] + 3) : -1;
  // Reaching level 6: a flash of light and two rings.
  const once = new WeakSet();
  // What the house rules do on the field. Each is explained in one plain line the first time it happens in a match.
  let said = new Set(), heldT; const first = (k, m) => { if (said.has(k)) return; said.add(k); note(m); toast(m, 0, 6000); };
  const EVENT = {
    held(f) { // a level is over: a stamp when it was held clean, and where the pushback stands
      if (f.n || S.over) return; const e = $('held'), push = S.rules.push && f.p ? `<i>Pushback: creeps +${Math.round(f.p * 100)}%</i>` : '';
      e.innerHTML = `<b>Level ${f.lv} held</b>${f.c > 1 ? `<span>${f.c} in a row</span>` : ''}${push}`; e.className = ''; void e.offsetWidth; e.className = 'on'; clearTimeout(heldT); heldT = setTimeout(() => { e.className = ''; }, 2600);
      beep(660, .12, 'triangle', .03); setTimeout(() => beep(880 + Math.min(8, f.c) * 40, .2, 'triangle', .035), 110);
      if (S.rules.push && f.p > 0) first('push', 'Pushback: every level held without a leak makes the creeps 2% tougher, up to 30%. Losing lives eases them.');
    },
    crack(f) { cracks.push({ x: f.x, y: f.y, t: clock, a: f.a, w: ++cracked <= 4 }); burst(f.x, f.y, '#fff', 8); beep(1900, .07, 'square', .02, 320); thud(.06, .12, 240); first('strike', 'Team strike: towers of two players hit one creep within 3 seconds, and it cracked for a fifth of its health.'); },
    grave(f) { flares.push({ x: f.x, y: f.y, t: clock + .5, col: '#b9c4c9', big: 1 }); first('grave', 'A boss grave: towers within 2.5 tiles of it hit 25% harder for the rest of the match.'); },
    roar(f) { roars.push({ x: f.x, y: f.y, r: f.r, t: clock }); beep(92, .6, 'sawtooth', .06, 48); thud(.12, .5, 70); if (!calm) shake = Math.max(shake, .35); if (f.n) first('roar', 'The Stone golem roars: the towers beside it stop for a moment.'); },
    shell(f) { burst(f.x, f.y, '#bfefff', 14); burst(f.x, f.y, '#fff', 6); beep(1500, .12, 'triangle', .03, 2600); thud(.05, .12, 500); },
    gate(f) { for (const d of [-.7, 0, .7]) burst(f.x + d, f.y + .3, '#dfe7ec', 9); const t = S.towers.find(t => t.x === f.x && t.y === f.y), my = t && Sim.owner(S, t.o) === seat; if (my && !calm) shake = Math.max(shake, .3); thud(my ? .2 : .07, .45, 95); if (my) { beep(160, .25, 'square', .03, 70); for (let i = 0; i < 5; i++) setTimeout(() => beep(620 - i * 40, .04, 'square', .012), i * 45); } },
    guard(f) { roars.push({ x: f.x, y: f.y, r: 3.4, t: clock, col: '#9fe3ff' }); for (const t of [0, 160, 320]) setTimeout(() => beep(196, .5, 'sawtooth', .05, 392), t); first('guard', 'The Winter King calls his guard.'); } };
  let cracks = [], roars = [], cracked = 0;
  function rules_() { // drawn over the towers: cracks, roars, and sleep over the towers a roar has stopped
    cracks = cracks.filter(k => clock - k.t < .6); roars = roars.filter(k => clock - k.t < .8);
    for (const k of cracks) { const a = (clock - k.t) / .6, q = P(k.x, k.y), y = q[1] - (k.a ? .55 : .1) * c; g.globalAlpha = 1 - a; for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4 + .3, r0 = c * (.15 + a * .3), r1 = c * (.45 + a * 1.1) * (i % 2 ? .7 : 1); Art.line(g, i % 2 ? '#ffd86b' : '#fff', c * .09 * (1 - a), q[0] + Math.cos(w) * r0, y + Math.sin(w) * r0, q[0] + Math.cos(w) * r1, y + Math.sin(w) * r1); } if (k.w) label('Team strike', q[0], y - c * (.7 + a * .7), '#8a5a00', .42); g.globalAlpha = 1; }
    for (const k of roars) { const a = (clock - k.t) / .8; g.globalAlpha = (1 - a) * .9; ring(k.x, k.y, k.r * Math.min(1, a * 1.6), k.col || '#ff5a55'); ring(k.x, k.y, k.r * Math.min(1, a * 1.6) * .82, '#fff'); g.globalAlpha = (1 - a) * .18; ring(k.x, k.y, k.r * Math.min(1, a * 1.6), null, k.col || '#ff5a55'); g.globalAlpha = 1; }
    for (const t of S.towers) if (t.zz > S.t) { const q = P(t.x, t.y); g.globalAlpha = .55; Art.disc(g, '#1a2a3a', q[0], q[1] - c * .2, c * .5); g.globalAlpha = 1; for (let i = 0; i < 3; i++) { const w = clock * 3 + i * 2.1; Art.disc(g, i ? '#ffd86b' : '#fff', q[0] + Math.cos(w) * c * .32, q[1] - c * .75 + Math.sin(w) * c * .1, c * .07); } }
  }
  // Golem graves stand on the snow under everything else. Their reach shows while you hold a tower to place, or point at one.
  function graves() {
    if (!S.rules || !S.rules.grave || !S.graves) return; const show = playing && (pick >= 0 || !!sel);
    for (const [x, y] of S.graves) { const q = P(x, y); if (show) { g.setLineDash([c * .25, c * .2]); g.globalAlpha = .8; ring(x, y, Sim.GRAVE_R, '#8a6f2a', '#ffd86b14'); g.setLineDash([]); g.globalAlpha = 1; }
      g.save(); g.translate(q[0], q[1]); g.scale(c, c); g.globalAlpha = .28 + Math.sin(clock * 2 + x) * .08; Art.disc(g, '#ffd86b', 0, .05, .62, .55); g.globalAlpha = 1;
      for (const [sx, sy, r, col] of [[-.2, .12, .2, '#6f7b82'], [.2, .14, .18, '#7d8a91'], [0, .02, .24, '#8b989f'], [-.08, -.2, .17, '#9aa7ae'], [.1, -.3, .13, '#aab6bc'], [0, -.44, .1, '#c3ced3']]) { Art.disc(g, '#3d4a50', sx, sy + .03, r + .025, .8); Art.disc(g, col, sx, sy, r, .8); }
      Art.poly(g, '#ffd86b', 0, -.7, .06, -.6, 0, -.5, -.06, -.6); g.restore(); }
  }
  let ups = []; const pops = new Map(); // an upgrade you can see: the tower jumps, a ring spreads, and its new level rises from it
  function levelUps() { ups = ups.filter(f => clock - f.t < 1.3); for (const f of ups) { const a = (clock - f.t) / 1.3, q = P(f.x, f.y); g.globalAlpha = Math.min(1, (1 - a) * 1.6); ring(f.x, f.y, .45 + a * (1 + f.lv * .28), f.col); ring(f.x, f.y, .3 + a * (.7 + f.lv * .2), '#fff'); if (!f.vn) label('Level ' + f.lv, q[0], q[1] - c * (1.25 + a * .9), f.col, .5); g.globalAlpha = 1; } }
  let flares = []; function flare() { flares = flares.filter(f => clock - f.t < (f.big ? 2 : 1.1) && clock >= f.t); for (const f of flares) { const D = f.big ? 2 : 1.1, a = (clock - f.t) / D, q = P(f.x, f.y), h = c * (f.big ? 12 : 5) * Math.min(1, a * 5), w = f.big ? 1.8 : 1, far = f.big ? 3.2 : 1; g.globalAlpha = (1 - a) * .9; Art.line(g, f.col, c * .7 * w * (1 - a), q[0], q[1], q[0], q[1] - h); Art.line(g, '#fff', c * .3 * w * (1 - a), q[0], q[1], q[0], q[1] - h); ring(f.x, f.y, .4 + a * 2.2 * far, '#ffd86b'); ring(f.x, f.y, .2 + a * 1.4 * far, f.col); if (f.big) { g.globalAlpha = (1 - a) * .6; ring(f.x, f.y, .1 + a * 10, '#fff'); } g.globalAlpha = 1; } }
  // A tower takes its final form: a pillar of light, a wave over the snow, its new name across the screen, and a sound to match.
  let riseT; function ascend(t) {
    const T = Sim.typ(S, t), F = S.P[t.o].fac, col = fcol(F, t.k), who = Sim.owner(S, t.o), mine = who === seat;
    flares.push({ x: t.x, y: t.y, t: clock, col, big: 1 }); burst(t.x, t.y, col, 40); burst(t.x, t.y, '#fff', 20); if (!calm) shake = Math.max(shake, .5); if (!playing || !T.vn) return;
    const e = $('rise'); e.innerHTML = `<small><i style="background:${tint(t.o)}"></i>${mine ? 'Your' : nm(who) + '’s'} ${T.n} became</small><strong>${T.vn}</strong><span>${T.vd}</span>`; e.style.setProperty('--c', col); e.className = ''; void e.offsetWidth; e.className = 'on'; clearTimeout(riseT); riseT = setTimeout(() => { e.className = ''; }, 3600);
    thud(mine ? .22 : .1, .9, 120); [392, 523, 659, 784, 1047, 1319].forEach((f, j) => setTimeout(() => beep(f, .5, 'triangle', mine ? .06 : .025), 120 + j * 80));
  }
  // While you point at a level that flies, or place an anti-air tower: anti-air towers wear a wing, and towers that cannot reach fliers a crossed one.
  function wings(t, T, q) { const z = c * .2, x = q[0] + c * .34, y = q[1] - c * .46, no = !T.air; g.save(); g.translate(x, y); g.scale(z, z); Art.disc(g, '#0b2220', 0, 0, 1.15); Art.disc(g, no ? '#8b9499' : '#4aa8ff', 0, 0, .98); Art.poly(g, '#fff', -.72, .02, -.5, -.42, -.12, -.3, 0, 0, .12, -.3, .5, -.42, .72, .02, .3, -.05, 0, .42, -.3, -.05); if (no) Art.line(g, RED, .3, -.7, .7, .7, -.7); g.restore(); }
  // People in the town: they stroll between the houses, and run about when something gets through.
  const FOLK = ['#a2413a', '#3f7fa8', '#c8962e', '#5fae4e', '#8a5aa8', '#d98a5a', '#6e7b80'];
  function town() {
    if (calm) return; const [ex, ey] = Sim.EXIT, scare = performance.now() - hurtT < 5000 && hurtT > 0;
    FOLK.forEach((col, i) => { const v = (scare ? 1.5 : .32) * (.8 + i * .07), a = clock * v + i * 1.9, x = ex + Math.sin(a) * (2 + i * .75), y = ey + 2.9 + (i % 4) * .62 + Math.sin(a * 1.7) * .25, q = P(x, y); g.save(); g.translate(q[0], q[1]); g.scale(c * .95 * (Math.cos(a) < 0 ? -1 : 1), c * .95); Art.folk(g, col, clock + i, scare); g.restore(); });
    for (let i = 0; i < 4; i++) { const a = mod(clock * .022 + i * .27), q = P(-8 + a * (W + 16), H * (.12 + i * .22) + Math.sin(clock * .5 + i) * 2); g.save(); g.translate(q[0], q[1]); g.scale(c * 1.1, c * 1.1); g.globalAlpha = .75; Art.raven(g, clock + i * 2); g.restore(); } g.globalAlpha = 1;
  }

  // ---- drawing ----
  // What a final choice does, as the look it wears (Art.finale).
  const flavor = Art.flavor, ftop = k => k === 4 ? -1.15 : -.85;
  const fcol = (F, k) => FACTIONS[F].towers[k].el === 'sharp' ? '#ffe08a' : Art.hue(F, k);
  // Fire you can see (Marty: "im hearing burn the ground but im seeing just a bar go down"). Looks only: the rules do not know about it.
  // Whatever a fire tower's ring or blast touches stands in flames for a moment, and the ground it hit burns on.
  const aflame = new Map(), fires = [], lit = new WeakSet(); // creep id -> clock until which it burns; burning ground [x, y, r, from, until, ring]
  function flame(x, y, s, ph) { // one tongue of fire standing on x, y, s pixels tall
    const t = calm ? ph : clock * 10 + ph, sway = Math.sin(t) * s * .16, h = s * (.8 + .2 * Math.sin(t * 1.7 + 1)), w = s * .36;
    const lick = (col, k, lean) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w * k, y); g.quadraticCurveTo(x - w * k * 1.25, y - h * k * .5, x + sway * lean, y - h * k); g.quadraticCurveTo(x + w * k * 1.25, y - h * k * .45, x + w * k, y); g.quadraticCurveTo(x, y + s * .1 * k, x - w * k, y); g.fill(); };
    lick('#d8401c', 1, 1); lick('#ff8a1f', .72, .8); lick('#ffe066', .4, .5);
  }
  function kindle(f) {
    if (lit.has(f)) return; lit.add(f); const T = FACTIONS[f.F].towers[f.k], r = f.r + .35, ring = f.f === 'nova' ? 1 : 0;
    for (const k of S.creeps) if ((T.air || !CREEPS[k.k].air) && Math.hypot(k.x - f.x, k.y - f.y) <= r) aflame.set(k.id, clock + 1.2);
    const old = fires.find(q => q[0] === f.x && q[1] === f.y && q[5] === ring); if (old) { old[4] = clock + (ring ? 1.1 : 1.8); if (!ring) old[3] = clock; } else { fires.push([f.x, f.y, f.r, clock, clock + (ring ? 1.1 : 1.8), ring]); if (fires.length > 80) fires.shift(); }
    if (aflame.size > 900) for (const [id, t] of aflame) if (t < clock) aflame.delete(id);
  }
  function burning() { // the ground a fire tower burns: a glow, a scorch where a shell landed, and flames that flicker and die down
    for (let i = fires.length - 1; i >= 0; i--) {
      const [x, y, r, from, until, ring] = fires[i]; if (clock > until || clock < from - 2) { fires.splice(i, 1); continue; } const q = P(x, y); if (q[0] < -r * c - c || q[1] < -r * c - c || q[0] > cv.width + r * c + c || q[1] > cv.height + r * c + c) continue;
      const a = Math.min(1, (until - clock) / (ring ? .5 : 1.1)), R = r * c, yy = q[1] + c * .1;
      g.globalAlpha = a * (ring ? .16 : .3); Art.disc(g, ring ? '#ff7a1f' : '#3a1c10', q[0], yy, R, .9); g.globalAlpha = a * .22; Art.disc(g, '#ffb347', q[0], yy, R * .6, .9);
      g.globalAlpha = a; const n = Math.min(26, Math.max(6, Math.round(r * r * (ring ? 4.2 : 3.2))));
      for (let j = 0; j < n; j++) { const w = j * 2.399963 + x * 3.1 + y * 1.7, d = R * Math.sqrt((j + .6) / n) * (ring ? 1 : .85), fy = yy + Math.sin(w) * d * .9; if (ring && d < c * .55) continue; flame(q[0] + Math.cos(w) * d, fy, c * (.34 + .2 * ((j * .618) % 1)) * (.6 + .4 * a), w * 5); }
    }
    g.globalAlpha = 1;
  }
  const RED = '#d2323a', elCol = (F, k) => { const e = FACTIONS[F].towers[k].el; return e === 'sharp' ? '#7d8f96' : Sim.EL[e].col; };
  // The stretch of lane a millstone rolls down.
  function strip(x, y, l) { const [ax, ay, dx, dy, n] = l; if (!n) return; const a = P(x + ax, y + ay), b = P(x + ax + dx * (n - 1), y + ay + dy * (n - 1)), h = c * .42; g.fillStyle = '#16302f2e'; g.fillRect(Math.min(a[0], b[0]) - h, Math.min(a[1], b[1]) - h, Math.abs(a[0] - b[0]) + h * 2, Math.abs(a[1] - b[1]) + h * 2); for (let i = 0; i < n; i += 2) { const q = P(x + ax + dx * i, y + ay + dy * i), z = c * .2; Art.poly(g, '#16302f88', q[0] + dx * z, q[1] + dy * z, q[0] - dx * z * .6 + dy * z, q[1] - dy * z * .6 + dx * z, q[0] - dx * z * .6 - dy * z, q[1] - dy * z * .6 - dx * z); } }
  // Stonewrights: rolling stones, shut drawbridges, grit under the walls that grind, and nets over fliers on the ground.
  const rumbled = new WeakSet(); let gritT = 0;
  // What a stone crushed on its way and how many a bridge sent back: counted here for the picture, shown where it ends.
  let rolls = new Map(), shuts = new Map(), chalks = [];
  function chalk(x, y, n, what) { chalks.push({ x, y, t: clock, s: `${n} ${what}`, z: Math.min(.95, .48 + n * .016) }); if (chalks.length > 12) chalks.shift(); }
  function counts() {
    const now = new Map(); for (const h of S.shots) if (h.v) {
      const r = rolls.get(h) || { n: 0, last: 0, o: h.o }, k = h.h.length; if (k > r.last) { r.n += k - r.last; if (!calm) burst(h.x, h.y + .2, '#dfe7ec', Math.min(8, 2 + (k - r.last) * 2)); if (h.o != null && Sim.owner(S, h.o) === seat && clock - crunchT > .07) { crunchT = clock; thud(.07, .12, 170); } } r.last = k; r.x = h.x; r.y = h.y; now.set(h, r); }
    for (const [h, r] of rolls) if (!now.has(h)) { if (!calm) burst(r.x, r.y, '#98a3b0', 14); if (Sim.owner(S, r.o) === seat) { if (playing) thud(.1, .25, 90); if (r.n > 4) chalk(r.x, r.y, r.n, 'hit'); } } rolls = now;
    const open = new Map(); for (const t of S.towers) if (t.sh > S.t) { const q = shuts.get(t.id) || { ids: new Set(), x: t.x, y: t.y, o: t.o }; for (const k of S.creeps) if (k.bk > 0 && k.br && k.br.at(-1) === t.id) q.ids.add(k.id); open.set(t.id, q); }
    for (const [id, q] of shuts) if (!open.has(id)) { if (q.ids.size && Sim.owner(S, q.o) === seat) chalk(q.x, q.y - .6, q.ids.size, 'sent back'); } shuts = open;
    chalks = chalks.filter(t => clock - t.t < 1.5 && clock >= t.t); for (const t of chalks) { const a = (clock - t.t) / 1.5, q = P(t.x, t.y), pop = Math.min(1, a * 9); g.globalAlpha = Math.min(1, (1 - a) * 2.5); label(t.s, q[0], q[1] - c * (.5 + a * .9), '#8a5a00', t.z * (calm ? 1 : 1.35 - .35 * pop)); } g.globalAlpha = 1;
  }
  let crunchT = 0;
  function stones(top6, fin6) {
    for (const h of S.shots) if (h.v) {
      if (!rumbled.has(h)) { rumbled.add(h); if (playing && Sim.owner(S, h.o) === seat) beep(74, .3, 'sawtooth', .018, 48); }
      const q = P(h.x, h.y), lv = top6.has(h.t), fv = fin6.get(h.t), R = c * (fv && fv.m ? .5 : .4), a = (h.x * h.v[0] + h.y * h.v[1]) * 2.4, lie = h.v[0] !== 0; Art.disc(g, '#2f4f5a55', q[0], q[1] + c * .3, R * 1.05, .4);
      for (let i = 1; i < 4 && !calm; i++) { g.globalAlpha = .5 - i * .12; Art.disc(g, '#dfe7ec', q[0] - h.v[0] * i * c * .36, q[1] + c * .28 - h.v[1] * i * c * .36, c * (.1 + i * .05), .7); } g.globalAlpha = 1;
      Art.disc(g, '#2c343d', q[0], q[1], R + c * .05, lie ? 1 : .96); Art.disc(g, fv ? Art.tone(fv) : lv ? '#f3cf73' : '#8d98a6', q[0], q[1], R); Art.disc(g, '#98a3b0', q[0], q[1], R * .82); g.save(); g.translate(q[0], q[1]); g.rotate(lie ? a * h.v[0] : a); for (let i = 0; i < 6; i++) { const w = i * Math.PI / 3; Art.line(g, '#5f6975', c * .045, Math.cos(w) * R * .28, Math.sin(w) * R * .28, Math.cos(w) * R * .74, Math.sin(w) * R * .74); } Art.disc(g, '#3a2a1c', 0, 0, R * .2); g.restore();
    }
    const grit = !calm && clock - gritT > .09; if (grit) gritT = clock;
    for (const t of S.towers) {
      if (t.sh > S.t) { const left = t.sh - S.t, up = Math.min(1, left * 4, 1); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = t.x + dx, y = t.y + dy; if (x < 0 || y < 0 || x >= W || y >= H || S.grid[y * W + x] || Sim.ROCK[y * W + x] === 1) continue; const q = P(x, y), z = c * .44, h = c * .62 * up; Art.poly(g, '#1b242c', q[0] - z, q[1] + c * .36, q[0] + z, q[1] + c * .36, q[0] + z, q[1] + c * .36 - h, q[0] - z, q[1] + c * .36 - h); for (let i = 0; i < 4; i++) { const X = q[0] - z + c * .11 + i * c * .22; Art.line(g, '#8a6239', c * .15, X, q[1] + c * .3, X, q[1] + c * .42 - h); } Art.line(g, '#cfd9dc', c * .06, q[0] - z, q[1] + c * .36 - h * .5, q[0] + z, q[1] + c * .36 - h * .5); } }
      else if (grit && t.gr != null && S.t - t.gr < .2 && (t.id + Math.floor(clock * 11)) % 4 === 0) { const a = Math.random() * 6.3; puffs.push({ x: t.x + Math.cos(a) * .6, y: t.y + .2 + Math.sin(a) * .5, u: Math.cos(a) * .5, v: -.9, l: .3, col: t.lv > 3 ? '#ffd86b' : '#dfe7ec' }); }
    }
  }
  function ring(x, y, r, col, fill) { const p = P(x, y); g.beginPath(); g.arc(p[0], p[1], r * c, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (col) { g.strokeStyle = col; g.lineWidth = Math.max(1.5, c * .05); g.stroke(); } }
  const mineAt = (x, y) => { const r = Sim.room(x, y); return r >= SLOTS.length || r >= 0 && Sim.runs(S, r, seat); };
  let eye = false, routePts = null, whyKey = '', whyVal = '';
  function draw(al) {
    const jolt = shake > 0 && !calm ? [Math.sin(clock * 70) * shake * c * .18, Math.cos(clock * 57) * shake * c * .14] : null; if (shake > 0) shake -= .035; if (jolt) { ox += jolt[0]; oy += jolt[1]; }
    g.fillStyle = '#a9c0c4'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(bg, ox - c / 2 - MX * c, oy - c / 2 - MY * c, (W + MX * 2) * c, (H + MY * 2) * c); smoke(); town();
    // Dots along every route, or along the routes a hovered tower would create.
    const gh = playing && pick >= 0 && hover && mineAt(...hover) ? hover : null, key = S.nid + ':' + S.towers.length + ':' + (gh || '');
    if (key !== routeKey) { routeKey = key; routePts = Sim.routes(S.grid, gh ? gh[0] : -1, gh ? gh[1] : -1); }
    if (routePts && (gh || opt.path || !playing)) { const off = (clock * 1.4) % 1, seen = new Set(); routePts.forEach((r, n) => { g.fillStyle = gh ? '#d2323a4d' : '#4f757e38'; for (let i = 0; i < r.length - 1; i++) { const a = r[i], b = r[i + 1], k = a + '>' + b; if (seen.has(k)) continue; seen.add(k); const q = P(a[0] + (b[0] - a[0]) * off, a[1] + (b[1] - a[1]) * off); g.beginPath(); g.arc(q[0], q[1], c * .08, 0, 7); g.fill(); } }); }
    if (playing) flyLanes();
    if (playing) SLOTS.forEach((s, i) => { const o = Sim.owner(S, i); if (Sim.runs(S, i, seat)) corners(s); if (Sim.common(S, i)) sign(s, Sim.runs(S, i, seat) ? `Shared: ${s.n}` : `Shared by ${S.both.by.map(nm).join(' and ')}`, '#46606a'); else if (S.P[o].human) sign(s, MAPS[S.map].group?.length === 3 ? o === seat ? 'You' : called(o) || 'Friend' : o === seat ? `Yours: ${s.n}` : `${called(o) || 'Friend'}: ${s.n}`, SLOTS[o].col); else if (MAPS[S.map].group?.length === 3) sign(s, s.n, '#46606a'); }); if (playing && common_()) { corners(common_()); sign(common_(), `${common_().n.replace(/^./, c => c.toUpperCase())}: ${trio_() ? 'all three of you' : 'you both'} build here${common_().twice ? ', kills pay double' : common_().split ? ', kills pay everybody' : ''}`, '#46606a'); }
    if (playing) mark();
    const s = S.towers.find(t => t.id === (sel || (hover && !drag ? towerAt(hover) : 0)));
    if (s) { const T = Sim.typ(S, s), own = T.fx === 'grind' || T.fx === 'roll' || T.fx === 'gate'; if (T.fx === 'roll') { if (s.rl) strip(s.x, s.y, s.rl); } else ring(s.x, s.y, T.r + (own ? 0 : (s.lv - 1) * Sim.REACH), RED, '#d2323a1c'); if (eye && s.lv < Sim.MAXLV && !own) { g.setLineDash([c * .3, c * .2]); ring(s.x, s.y, T.r + s.lv * Sim.REACH, '#2f9e4a'); g.setLineDash([]); } if (T.buff) ring(s.x, s.y, 2.01, '#3f8a50'); }
    drawn++; tracks(); graves(); const items = [], air = antiAir(), top6 = new Set(), fin6 = new Map();
    const off = q => q[0] < -c * 2 || q[1] < -c * 2 || q[0] > cv.width + c * 2 || q[1] > cv.height + c * 3; // nothing off the screen is drawn
    // In a room that several people build in, the floor under a tower has its owner's colour: whose tower is whose must be plain.
    if (Sim.ROOMS.length > SLOTS.length) { g.globalAlpha = .5; for (const t of S.towers) if (Sim.room(t.x, t.y) >= SLOTS.length) { const q = P(t.x, t.y); if (off(q)) continue; g.fillStyle = tint(t.o); g.fillRect(q[0] - c * .5, q[1] - c * .5, c, c); } g.globalAlpha = 1; }
    for (const t of S.towers) { const q = P(t.x, t.y); if (!off(q)) items.push([q[1], 0, t]); }
    for (const k of S.creeps) { const x = k.px + (k.x - k.px) * al, y = k.py + (k.y - k.py) * al, q = P(x, y); items.push([q[1] + (CREEPS[k.k].air ? 1e5 : 0), 1, k, q]); }
    crew.forEach((b, i) => { if (b) { b.i = i; items.push([P(b.x, b.y)[1] + c * .1, 2, b]); } }); for (const b of cutters()) items.push([P(b.x, b.y)[1] + c * .1, 2, b]);
    Sim.BASES.forEach((b, i) => { if (b) items.push([P(b[0], b[1])[1] + c * 1.7, 3, i, P(b[0] + 1, b[1] + 1)]); });
    burning(); items.sort((a, b) => a[0] - b[0]);
    for (const [, kind, o, q] of items) {
      if (kind === 2) { const q = P(o.x, o.y), F = S.P[o.i].fac, job = o.job || 0, z = c * (job ? 1.02 : 1.22), cheer = o.cheer > 0, pose = cheer ? 'cheer' : o.load ? 'carry' : o.go ? 'walk' : o.w ? 'work' : 'idle', t = clock + o.i * .37 + (o.j || 0) * .21, p = calm && pose !== 'work' ? 0 : mod(t * (pose === 'work' ? 1.15 : pose === 'walk' || pose === 'carry' ? 1.7 : pose === 'cheer' ? 1.6 : .45));
        if (o.split && o.w) { g.save(); g.translate(q[0] + c * .62 * o.f, q[1] + c * .05); g.scale(c * .9, c * .9); Crew.block(g, p); g.restore(); }
        if (o.sled && o.load) { g.save(); g.translate(q[0] - c * .8 * o.f, q[1] + c * .02); g.scale(c * .9 * o.f, c * .9); Crew.sled(g, o.sled); g.restore(); }
        g.save(); g.translate(q[0], q[1]); g.scale(z * o.f, z); Crew.show(g, F, job, pose, p, tint(o.i), z / zk); /* the kept picture of a moment ago while the wheel turns */ g.restore();
        if (pose === 'work') { const was = o.key ? swung.get(o.key) : o.p0; if (o.key) swung.set(o.key, p); else o.p0 = p; if (was != null && was < Crew.HIT && p >= Crew.HIT && !Crew.casts(F, job)) { if (!calm) burst(o.x + .55 * o.f, o.y - .1, job || o.split ? '#c69a6d' : Crew.DONE[F][0], 4); if (o.i === seat && playing && !job && !o.split) beep(1250 + (Math.floor(clock * 4) % 3) * 90, .05, 'square', .012, 700); } }
        continue; }
      if (kind === 3) { const lv = S.P[o].base, im = manor(lv, tint(o)); g.drawImage(im, q[0] - im.width / 2 * zk, q[1] - im.height * .74 * zk, im.width * zk, im.height * zk); if (playing && !drag && over && baseAt(over) === o) label(`${Sim.common(S, o) ? 'Shared' : Sim.owner(S, o) === seat ? 'Your' : nm(o) + '’s'} base: ${Sim.BASE[lv].n}`, q[0], q[1] + c * 1.75, '#16302f', .5); continue; }
      if (!kind) {
        const r = rising.get(o.id); if (r && !r.up) {
          const q = P(o.x, o.y), F = S.P[o.o].fac; g.save(); g.translate(q[0], q[1]); g.scale(c, c); Crew.raise(g, F, r.p, tint(o.o), clock + o.id, sprite(F, o.k, o.lv, o.o), sprite(F, o.k, o.lv, o.o, 1), sprite(F, o.k, o.lv, o.o, 2)); g.restore(); continue;
        }
        const crown = o.lv === Sim.MAXLV, fin = crown && o.f != null ? FACTIONS[S.P[o.o].fac].towers[o.k].fin[o.f] : null, fk = fin && flavor(fin); if (crown) { top6.add(o.id); if (fin) fin6.set(o.id, fin); const q = P(o.x, o.y); g.save(); g.translate(q[0], q[1]); g.scale(c, c); Art.crowned(g, S.P[o.o].fac, o.k, calm ? 0 : clock + o.id); if (fin) Art.finale(g, fk, fin.multi || 0, calm ? 0 : clock + o.id, fcol(S.P[o.o].fac, o.k), 1, ftop(o.k), Art.tone(fin)); g.restore(); }
        const q = P(o.x, o.y), F = S.P[o.o].fac, im = sprite(F, o.k, o.lv, o.o, 1, fin ? o.f : -1), hat = sprite(F, o.k, o.lv, o.o, 2, fin ? o.f : -1), kick = recoil(o) * (FACTIONS[S.P[o.o].fac].towers[o.k].fx === 'grind' ? .28 : 1), i = o.id, pp = pops.get(i), ps = (pp != null && clock - pp < .5 && !calm ? 1 + Math.sin((clock - pp) / .5 * Math.PI) * .28 : 1) * (fin ? 1.14 : 1); // a final form stands a little taller
        if (ps !== 1) { g.save(); g.translate(q[0], q[1] + c * .2); g.scale(ps, ps); g.translate(-q[0], -q[1] - c * .2); }
        g.drawImage(im, q[0] - im.width / 2 * zk, q[1] - im.height * .7 * zk, im.width * zk, im.height * zk); g.save(); g.translate(q[0], q[1] + c * .1); // the weapon sways, breathes, and jerks back when it fires
        if (!calm) { g.rotate(Math.sin(clock * 1.7 + i) * .05 + kick * .16 * (i % 2 ? 1 : -1)); g.scale(1 + kick * .16, 1 + Math.sin(clock * 2.6 + i * 1.9) * .035 - kick * .2); }
        g.drawImage(hat, -hat.width / 2 * zk, -hat.height * .7 * zk - c * .1, hat.width * zk, hat.height * zk); g.restore();
        g.save(); g.translate(q[0], q[1]); g.scale(c, c); if (!calm && c > 13) Art.idle(g, F, o.k, o.lv, clock, i); if (kick > .3) { g.globalAlpha = kick * .5; const fc = fin ? Art.tone(fin) : elCol(F, o.k), fy = -.42 - o.lv * .03, fr = (.16 + o.lv * .025) * kick; for (let j = 0; j < 4; j++) { const w = j * Math.PI / 4 + i; Art.line(g, fc, .05, Math.cos(w) * fr * 2.2, fy + Math.sin(w) * fr * 2.2, -Math.cos(w) * fr * 2.2, fy - Math.sin(w) * fr * 2.2); } Art.disc(g, fc, 0, fy, fr + .08); Art.disc(g, '#fff', 0, fy, fr * .55); g.globalAlpha = 1; } if (Art.lively(o.k, o.lv)) Art.aura(g, F, o.k, o.lv, clock + i); if (o.gv) { Art.poly(g, '#5b4312', .34, .2, .42, .08, .5, .2, .42, .32); Art.poly(g, '#ffd86b', .36, .2, .42, .11, .48, .2, .42, .29); } if (crown) Art.crown(g, F, o.k, calm ? 0 : clock + i); if (fin) Art.finale(g, fk, fin.multi || 0, calm ? 0 : clock + i, fcol(F, o.k), 0, ftop(o.k), Art.tone(fin)); if (r && r.up && r.p > 0) Crew.tune(g, F, r.p, tint(o.o), clock + i); g.restore(); if (ps !== 1) g.restore(); if (air && ours(o)) { const T = Sim.typ(S, o); if (!T.air || T.am) wings(o, T, q); }
      } else {
        const f = CREEPS[o.k], z = Art.SIZE[o.k], lift = f.air && !(o.gd > 0) ? .55 : 0; const beat = Math.sin(clock * 8 + o.id), hop = f.air ? Math.sin(clock * 3 + o.id) * .08 : Math.abs(beat) * (f.boss ? .05 : .11), v = seenHp.get(o.id) || seenHp.set(o.id, { hp: o.hp, t: -9 }).get(o.id); if (o.hp < v.hp - o.mx * .01) v.t = clock; v.hp = o.hp; v.x = o.x; v.y = o.y; v.k = o.k; v.n = drawn;
        if (off(q)) continue; Art.disc(g, '#2f4f5a40', q[0], q[1] + c * .26 * z, c * .28 * z, .4);
        g.save(); g.translate(q[0], q[1] - (lift + hop) * c); g.scale(c * .82, c * .82); if (o.sz) g.scale(o.sz, o.sz); if ((o.x - o.px) < -.001) g.scale(-1, 1); if (!calm && !f.air) g.rotate(beat * .07); const hit = Math.max(0, 1 - (clock - v.t) / .14); if (hit) g.scale(1 + hit * .12, 1 - hit * .12); { const im = walker(o.k, clock + o.id * .37), z = 1 / (c * .82); g.scale(z, z); g.drawImage(im, -im.width / 2 * zk, -im.height * .6 * zk, im.width * zk, im.height * zk); } g.restore(); if (hit) { g.globalAlpha = hit * .55; Art.disc(g, '#fff', q[0], q[1] - (lift + hop + .08) * c, c * .26 * z); g.globalAlpha = 1; } if (f.air && !calm && clock - v.t < .32) { const s = (clock - v.t) / .32, w = o.id * 1.7 + Math.floor(v.t * 9), fx_ = q[0] + Math.cos(w) * c * .28, fy = q[1] - (lift + hop + .1) * c + Math.sin(w) * c * .2; g.globalAlpha = (1 - s) * .8; Art.disc(g, '#39464d', fx_, fy, c * (.1 + s * .2)); Art.disc(g, '#ffd27a', fx_, fy, c * .09 * (1 - s)); g.globalAlpha = 1; }
        const top = q[1] - (lift + .48 * z) * c, bw = c * .62 * Math.min(1.5, z);
        if (o.sl > 0 && !f.free || o.fz > 0) ring2(q, .3 * z, o.fz > 0 ? '#ffffffcc' : '#58b7e8', lift); if (aflame.get(o.id) > clock) { const fa = Math.min(1, (aflame.get(o.id) - clock) / .35); g.globalAlpha = fa; flame(q[0] - c * .15 * z, q[1] - (lift + .12) * c, c * .46 * z, o.id); flame(q[0] + c * .14 * z, q[1] - (lift + .2) * c, c * .58 * z, o.id * 1.7); g.globalAlpha = 1; } if (o.pt > 0) Art.disc(g, '#7fbf3b', q[0] + bw * .62, top, c * .08); if (o.sh > 0) Art.disc(g, '#7b4b9c', q[0] - bw * .62, top, c * .08);
        if (o.k === 11 && S.rules.trick && o.hp < o.mx && playing) { first('regen', 'The Rime troll heals. Fire and poison stop it.'); if (!(o.pt > 0) && !(o.nh > S.t) && !(o.hr >= Sim.MEND) && !calm) for (let i = 0; i < 3; i++) { const a = mod(clock * .9 + i / 3), x = q[0] + (i - 1) * c * .34, y = top - a * c * .7; g.globalAlpha = 1 - a; Art.line(g, '#5fe0a0', c * .07, x - c * .1, y, x + c * .1, y); Art.line(g, '#5fe0a0', c * .07, x, y - c * .1, x, y + c * .1); } g.globalAlpha = 1; }
        if (o.ug) { if (playing) first('shell', 'A shelled straggler: the last creep from each gate cannot be hurt until it reaches Gray, where its shell breaks.'); const r = c * .42 * z; g.globalAlpha = .55; Art.disc(g, '#bfefff', q[0], q[1] - (lift + .08) * c, r, .92); g.globalAlpha = .9; g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1, c * .05); g.beginPath(); g.ellipse(q[0], q[1] - (lift + .08) * c, r, r * .92, 0, 0, 7); g.stroke(); Art.line(g, '#ffffff', c * .05, q[0] - r * .5, q[1] - (lift + .3) * c, q[0] - r * .2, q[1] - (lift + .42) * c); g.globalAlpha = 1; }
        if (o.part && o.k === 10 && playing) first('split', 'The Bone colossus broke into three smaller ones. Each one through costs 1 life.');
        if (o.gd > 0) { const R = c * .42 * z; g.strokeStyle = '#f0e2c0'; g.lineWidth = Math.max(1, c * .04); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(q[0] + i * R * .42, q[1] - R * .75); g.lineTo(q[0] + i * R * .5, q[1] + R * .7); g.moveTo(q[0] - R, q[1] + i * R * .32); g.lineTo(q[0] + R, q[1] + i * R * .32); g.stroke(); } }
        if (o.hp < o.mx) { g.fillStyle = '#16302f'; g.fillRect(q[0] - bw / 2 - 1, top - c * .05 - 1, bw + 2, c * .1 + 2); g.fillStyle = o.hp > o.mx * .4 ? '#6fbf5a' : RED; g.fillRect(q[0] - bw / 2, top - c * .05, bw * Math.max(0, o.hp / o.mx), c * .1); }
      }
    }
    if (flyTag) { tag([['Fliers go this way', .42]], flyTag[0], flyTag[1], '#2f7de0'); flyTag = null; } /* over the towers, not under them */
    fallen(); gates(); flare(); levelUps(); surge(); rules_(); if (rockets.length) fireworks();
    stones(top6, fin6);
    for (const h of S.shots) { if (h.v) continue; const q = P(h.x, h.y), F = S.P[h.o].fac, T = FACTIONS[F].towers[h.k], big = top6.has(h.t) ? 1.7 : 1, z = c * (T.splash ? .13 : .075) * big, y = q[1] - c * .2; if (T.am && !calm) { const e = P(h.a, h.b), l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, dx = (e[0] - q[0]) / l, dy = (e[1] - q[1]) / l; g.globalAlpha = .3; Art.line(g, '#ffb347', z * 1.5, q[0] - dx * c * .8, y - dy * c * .8, q[0], y); g.globalAlpha = .9; Art.line(g, '#fff3b0', z * .55, q[0] - dx * c * .8, y - dy * c * .8, q[0], y); g.globalAlpha = 1; } if (big > 1) { const e = P(h.a, h.b), l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1; g.globalAlpha = .55; Art.line(g, elCol(F, h.k), z * 1.3, q[0] - (e[0] - q[0]) / l * c * .7, y - (e[1] - q[1]) / l * c * .7, q[0], y); g.globalAlpha = 1; } const fv = fin6.get(h.t); if (!fv) { Art.disc(g, '#ffffffb0', q[0], y, z * 1.33); Art.disc(g, elCol(F, h.k), q[0], y, z); continue; }
      // A final form shoots in its own colour and shape: twin shots, long darts, heavy stars, hooked diamonds, wide rings.
      const tc = Art.tone(fv), fk = flavor(fv), e = P(h.a, h.b), l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, dx = (e[0] - q[0]) / l, dy = (e[1] - q[1]) / l, R = z * 1.25;
      g.globalAlpha = .6; Art.line(g, tc, R * 1.1, q[0] - dx * c * (fk === 'reach' ? 1.5 : .8), y - dy * c * (fk === 'reach' ? 1.5 : .8), q[0], y); g.globalAlpha = 1;
      if (fk === 'orbit') for (const s of [-1, 1]) { Art.disc(g, '#16302f', q[0] - dy * R * 1.1 * s, y + dx * R * 1.1 * s, R * .95); Art.disc(g, tc, q[0] - dy * R * 1.1 * s, y + dx * R * 1.1 * s, R * .7); }
      else if (fk === 'reach') { Art.line(g, '#16302f', R * 1.5, q[0] - dx * R * 2.6, y - dy * R * 2.6, q[0] + dx * R, y + dy * R); Art.line(g, tc, R * .9, q[0] - dx * R * 2.6, y - dy * R * 2.6, q[0] + dx * R, y + dy * R); Art.disc(g, '#fff', q[0] + dx * R, y + dy * R, R * .4); }
      else if (fk === 'power' || fk === 'blade') { const p = [], p2 = []; for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + clock * 6, r = (j % 2 ? .8 : 1.9) * R; p.push(q[0] + Math.cos(a) * r, y + Math.sin(a) * r); p2.push(q[0] + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7); } Art.poly(g, '#16302f', ...p); Art.poly(g, tc, ...p2); Art.disc(g, '#fff', q[0], y, R * .4); }
      else if (fk === 'bind') { Art.poly(g, '#16302f', q[0], y - R * 2, q[0] + R * 1.4, y, q[0], y + R * 2, q[0] - R * 1.4, y); Art.poly(g, tc, q[0], y - R * 1.5, q[0] + R, y, q[0], y + R * 1.5, q[0] - R, y); Art.poly(g, '#fff', q[0], y - R * 1.5, q[0] + R * .3, y, q[0], y + R * .3, q[0] - R, y); }
      else if (fk === 'wide') { Art.disc(g, '#16302f', q[0], y, R * 1.7); Art.disc(g, tc, q[0], y, R * 1.35); Art.disc(g, '#16302f', q[0], y, R * .75); Art.disc(g, '#ffe3a8', q[0], y, R * .45); }
      else { Art.disc(g, '#16302f', q[0], y, R * 1.35); Art.disc(g, tc, q[0], y, R * 1.05); Art.disc(g, '#fff', q[0] - R * .3, y - R * .3, R * .4); } }
    for (const f of S.fx) {
      if (EVENT[f.f] && !once.has(f)) { once.add(f); if (playing) EVENT[f.f](f); }
      if ((f.f === 'sky' || f.air) && !once.has(f)) { once.add(f); if (f.f === 'sky') { const n = f.g * S.P.filter(p => Sim.owner(S, p.id) === seat).length; toast(`Clear skies on level ${f.lv}: no flier got through. +${money(n)} gold`, 0); for (const [t, hz] of [[0, 523], [130, 659], [260, 784], [420, 1047]]) setTimeout(() => beep(hz, .35, 'triangle', .05), t); } else { beep(880, .55, 'sine', .025, 160); setTimeout(() => beep(70, .22, 'sine', .09, 38), 620); } }
      const a = f.l / f.m, q = P(f.x, f.y), col = f.F != null ? elCol(f.F, f.k) : '#fff'; g.globalAlpha = a;
      if (f.f === 'nova') { ring(f.x, f.y, f.r * (1 - a * .6), col); if (f.F != null && FACTIONS[f.F].towers[f.k].el === 'fire') kindle(f); } else if (f.f === 'heal') ring(f.x, f.y, f.r * (1 - a), '#3fbf83');
      else if (f.f === 'boom') { ring(f.x, f.y, f.r * (1 - a * .5), null, col + '66'); if (f.F != null && FACTIONS[f.F].towers[f.k].el === 'fire') kindle(f); }
      else if (f.f === 'beam') { const e = P(f.a, f.b); Art.line(g, col, c * .2 * a, q[0], q[1] - c * .32, e[0], e[1]); Art.line(g, '#fff', c * .07, q[0], q[1] - c * .32, e[0], e[1]); }
      else if (f.f === 'chain') { const e = P(f.a, f.b), n = [q[0], q[1] - c * .2]; for (let i = 1; i < 4; i++) n.push(q[0] + (e[0] - q[0]) * i / 4 + (Math.random() - .5) * c * .4, q[1] + (e[1] - q[1]) * i / 4 + (Math.random() - .5) * c * .4); n.push(...e); Art.line(g, '#c9a100', c * .11, ...n); Art.line(g, '#fffbd0', c * .05, ...n); }
      else if (f.f === 'die' && f.air && !calm) {
        const t = 1 - a, u = Math.min(1, t / .62), gx = f.x + f.vx * 20 * u * .8, gy = f.y + f.vy * 20 * u * .8, e = P(gx, gy), h = .55 * (1 - u * u), z = Art.SIZE[f.k]; g.globalAlpha = 1;
        if (u < 1) { for (let i = 1; i < 6; i++) { const b = Math.max(0, u - i * .07), w = P(f.x + f.vx * 20 * b * .8, f.y + f.vy * 20 * b * .8); g.globalAlpha = .34 - i * .05; Art.disc(g, '#3b4a52', w[0] + Math.sin(i * 2.3 + f.x) * c * .06, w[1] - (.55 * (1 - b * b) + .1 + i * .04) * c, c * (.1 + i * .035)); }
          g.globalAlpha = 1; g.fillStyle = '#0b222038'; g.beginPath(); g.ellipse(e[0], e[1] + c * .22, c * .26 * z * (1 - h * .6), c * .1 * z * (1 - h * .6), 0, 0, 7); g.fill();
          g.save(); g.translate(e[0], e[1] - h * c); g.rotate(u * 5.5 * (f.vx < 0 ? -1 : 1)); const im = walker(f.k, 0); g.scale(1 - u * .15, 1 - u * .15); g.drawImage(im, -im.width / 2 * zk, -im.height * .6 * zk, im.width * zk, im.height * zk); g.restore(); Art.disc(g, '#ff9a3c', e[0], e[1] - h * c, c * .1 * (1 - u)); }
        else { const s = (t - .62) / .38; g.globalAlpha = (1 - s) * .8; for (let i = 0; i < 7; i++) { const w = i * .9 + f.x; Art.disc(g, '#fff', e[0] + Math.cos(w) * s * c * .7, e[1] + c * .15 - Math.abs(Math.sin(w)) * s * c * .45, c * .13 * (1 - s * .5)); } ring(gx, gy + .2, .2 + s * .5, '#ffffffaa'); g.globalAlpha = (1 - s) * .5; g.fillStyle = '#51636b'; g.beginPath(); g.ellipse(e[0], e[1] + c * .22, c * .3 * z, c * .11 * z, 0, 0, 7); g.fill(); }
        g.globalAlpha = a; if (playing && f.o === seat && f.g >= 5) label('+' + f.g, q[0], q[1] - (1 - a) * c * .8 - c * .5, '#8a5a00', .36); }
      else if (f.f === 'die') { for (let i = 0; i < 6; i++) { const w = i * 1.05, d = (1 - a) * .55; Art.disc(g, '#fff', q[0] + Math.cos(w) * d * c, q[1] + Math.sin(w) * d * c, c * .09 * a); } if (playing && f.o === seat && f.g >= 5) label('+' + f.g, q[0], q[1] - (1 - a) * c * .8, '#8a5a00', .36); }
      else if (f.f === 'wood') { if (playing && f.o === seat) label('+' + f.g, q[0], q[1] - .9 * c - (1 - a) * c * .9, '#8a5a00', .5); }
      else if (f.f === 'leak') label('−' + f.g + (f.g > 1 ? ' lives' : ' life'), q[0], q[1] - c - (1 - a) * c * .6, RED, .62);
      g.globalAlpha = 1;
    }
    counts(); for (const p of puffs) { const q = P(p.x, p.y); g.globalAlpha = Math.min(1, p.l * 2); Art.disc(g, p.col, q[0], q[1], c * .07); } g.globalAlpha = 1;
    light(); if (playing) { Gates.draw(g, S, P, c, clock, { calm, speed, walker, zoom: zk, key: clip ? -1 : matchNo }); gateTalk(); showPings(); manyDraw(); } if (jolt) { ox -= jolt[0]; oy -= jolt[1]; } anchor();
    if (foe && foe.id && playing) { const k = S.creeps.find(k => k.id === foe.id); if (k) { const q = P(k.x, k.y - (CREEPS[k.k].air ? .5 : 0)), r = c * Math.max(.5, Art.SIZE[k.k] * .5); g.save(); g.strokeStyle = '#ffe08a'; g.lineWidth = Math.max(2, c * .07); g.setLineDash([c * .28, c * .2]); g.lineDashOffset = -clock * c; g.beginPath(); g.ellipse(q[0], q[1] + r * .35, r, r * .55, 0, 0, 7); g.stroke(); g.restore(); } }
    if (gh) {
      const p = me(), T = FACTIONS[p.fac].towers[pick], wk = routeKey + S.creeps.length + Math.floor(clock * 5); if (wk !== whyKey) { whyKey = wk; whyVal = Sim.why(S, me(), ...hover); }
      const e = whyVal, q = P(...hover); g.fillStyle = e ? '#d2323a77' : p.gold < T.cost ? '#d2a23277' : '#3f8a5077'; g.fillRect(q[0] - c / 2, q[1] - c / 2, c, c); if (!e) { const sp = Sim.spot(S, T, ...hover); if (sp && sp.rl) strip(hover[0], hover[1], sp.rl); else if (T.fx !== 'gate' && T.fx !== 'grind') ring(hover[0], hover[1], T.r, '#16302f66', '#16302f12'); else ring(hover[0], hover[1], T.r, '#16302f66', '#16302f12'); if (sp && (sp.ec || sp.rl)) tag([[sp.ec ? `Lane comes past ${sp.ec[0]} time${sp.ec[0] === 1 ? '' : 's'}` : `Lane: ${sp.rl[4]} tile${sp.rl[4] === 1 ? '' : 's'}`, .36]], q[0], q[1] - c * 1.25, '#16302f'); }
      g.globalAlpha = .75; const im = sprite(p.fac, pick, 1, seat); g.drawImage(im, q[0] - im.width / 2 * zk, q[1] - im.height * .7 * zk, im.width * zk, im.height * zk); g.globalAlpha = 1;
    }
  }
  // Where fliers go: a thin blue line, shown for the last seconds before a flying level and until the last flier is gone,
  // or while you point at a flying level or hold an anti-air tower. In your own areas it says what it is.
  const antiAir = () => playing && (pick >= 0 && hover && FACTIONS[me().fac].towers[pick].am || !!(mouse && mouse.el && mouse.el.closest && mouse.el.closest('.fly')));
  function flying() { // which paths show their line now
    const next = S.level + 1, info = next <= Sim.len(S) && Sim.levelInfo(S, next), soon = info && CREEPS[info.k].air && S.next < 12, ask = antiAir(), out = S.creeps.concat(S.queue).filter(k => CREEPS[k.k].air);
    return Sim.PATHS.map(([i]) => out.some(k => k.i === i || k.ln != null && Sim.PATHS[k.ln][0] === i) || soon && info.from[i] > 0 || ask && Math.max(1, S.level) >= (Sim.SPAWNS[i].from || 0));
  }
  let flyTag = null;
  function flyLanes() {
    const on = flying(), said = new Set(); if (!on.includes(true)) return;
    g.save(); Sim.LANES.forEach((l, n) => { if (!on[n]) return; const s = Sim.SPAWNS[Sim.PATHS[n][0]], pts = [[s.x, s.y], ...l]; g.setLineDash([c * .5, c * .5]); g.lineDashOffset = -clock * c * 1.2; Art.line(g, '#2f7de080', c * .09, ...pts.flatMap(p => P(...p))); g.setLineDash([]);
      for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 3) continue; const q = P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), z = c * .28, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], at = Sim.room(Math.round(m[0]), Math.round(m[1])); if (d > 3.5 && at >= 0 && mineAt(...m.map(Math.round)) && !said.size) { said.add(at); flyTag = [q[0], q[1] - c * .75]; } g.save(); g.translate(q[0], q[1]); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); Art.poly(g, '#2f7de0', z, 0, -z * .7, -z * .8, -z * .3, 0, -z * .7, z * .8); g.restore(); } });
    g.restore();
  }
  // Words on a small plate in the map, centered on x with its foot at y, and never outside the view. lines: [text, size in tiles].
  function tag(lines, x, y, bg, col = '#fff', side = 0) {
    const set = z => { const h = Math.max(12 * dpr, c * z); g.font = `800 ${h}px "Alegreya Sans",sans-serif`; return h; }; let w = 0, h = 0; for (const [t, z] of lines) { const k = set(z); w = Math.max(w, g.measureText(t).width + k); h += k * 1.12; }
    const pad = c * .1; x += side * w / 2; x = Math.max(w / 2 + 4, Math.min(cv.width - w / 2 - 4, x)); y = Math.max(h + pad * 2 + 4, y); g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - h - pad * 2, w, h + pad * 2, c * .12); g.fill(); g.textAlign = 'center'; g.fillStyle = col; let top = y - h - pad; for (const [t, z] of lines) { const k = set(z); g.fillText(t, x, top + k * .9); top += k * 1.12; }
  }
  // Everything a gate has to say stands above it: when it opens, what comes next and how many, and the level as it comes out.
  let outL = 0, outT = -9; const above = s => { const q = P(s.x, s.y); return q[0] > -c * 2 && q[0] < cv.width + c * 2 && q[1] > -c && q[1] < cv.height + c ? [q[0], q[1] - c * .95] : null; };
  function gateTalk() {
    const now = clock - outT < 3.6 && outL ? Sim.levelInfo(S, outL) : null, info = !now && S.level < Sim.len(S) && !S.queue.length && !S.over ? Sim.levelInfo(S, S.level + 1) : null, k = CREEPS[(now || info || { k: 0 }).k];
    Sim.SPAWNS.forEach((s, i) => {
      const n = Math.max((now || info || { from: [] }).from[i] || 0, S.queue.filter(o => o.i === i).length, S.level < Sim.len(S) && !S.over ? Sim.levelInfo(S, S.level + 1).from[i] || 0 : 0) /* as many as stand there now or will in a moment */, [dx, dy] = Gates.out(Sim, s), p = above(s), side = dy ? s.x > W - 8 ? -1 : 1 : 0, rows_ = n < 7 ? 1 : n < 23 ? 2 : 3, across = Math.ceil(n / rows_), clear_ = Math.max(1.2, (across - 1) / 2 * Math.min(.92, 9.4 / across) + .75) /* the plate stands beside the waiting wave, not on it */, at = p && (dy ? [p[0] + side * c * clear_, p[1] + c * 1.22] : dx ? [p[0] + dx * c * 1.4, p[1] - c * .37 * Math.ceil(n / 2)] : p), own = Sim.owner(S, s.s) === seat || !!s.n && Sim.owner(S, seat) === seat;
      if (!at) return;
      if (now && now.from[i]) { g.globalAlpha = Math.min(1, (3.6 - clock + outT) * 2); tag([[outL === Sim.len(S) ? 'The last level' : 'Level ' + outL, .42], [k.n, k.boss ? .95 : .72]], ...at, k.boss ? '#a01e26f0' : own ? '#d2323af0' : '#0b2220e0', '#fff', side); g.globalAlpha = 1; }
      else if (info && info.from[i]) tag([[`${info.from[i]} ${info.from[i] === 1 && k.n.endsWith('s') ? k.n.slice(0, -1) : k.n}`, .5]], ...at, own ? '#d2323aee' : '#0b2220c0', '#fff', side);
      else if (s.from && S.level < s.from) tag([[`Opens at level ${s.from}`, .42]], ...at, '#0b2220d9', own ? '#ffd86b' : '#dfe9e8', side);
    });
  }
  // For the first seconds your areas glow, so nobody has to ask which ones are theirs.
  let markT = -99; function mark() { const a = clock - markT; if (a < 0 || a > 8) return; g.globalAlpha = Math.min(1, 8 - a) * (.2 + Math.sin(a * 5) * .14); g.fillStyle = SLOTS[seat].col; SLOTS.forEach((s, i) => { if (Sim.runs(S, i, seat)) { const q = P(s.x - .5, s.y - .5); g.fillRect(q[0], q[1], s.w * c, s.h * c); } }); g.globalAlpha = 1; }
  // ---- pings: a spot one player points out to the others ----
  let pings = [], aim = false; const aiming = v => { aim = v; $('bPing').setAttribute('aria-pressed', v); cv.style.cursor = v ? 'crosshair' : ''; };
  const ping = (x, y) => { aiming(false); if (playing) Net.ping(Math.round(x * 10) / 10, Math.round(y * 10) / 10); };
  function pinged(who, x, y) { if (!playing || !SLOTS[who] || x < -20 || y < -20 || x > W + 20 || y > H + 20) return; pings = pings.filter(p => clock_() - p.t < 4).slice(-8); pings.push({ who, x, y, t: clock_() }); if (who !== seat) { const at = Sim.room(Math.round(x), Math.round(y)); toast(`${nm(who)} is pointing at ${at >= 0 && at < SLOTS.length ? (Sim.owner(S, at) === seat ? 'your ' : '') + SLOTS[at].n : 'the map'}`, 0); } beep(1320, .5, 'sine', .11, 880); setTimeout(() => beep(1310, .6, 'sine', .09, 870), 200); }
  const clock_ = () => performance.now() / 1000;
  function showPings() {
    for (const p of pings) {
      const a = clock_() - p.t; if (a > 4) continue; const q = P(p.x, p.y), col = SLOTS[p.who].col, m = c * .9, top = 60 * dpr, off = q[0] < 0 || q[1] < 0 || q[0] > cv.width || q[1] > cv.height; g.globalAlpha = Math.min(1, 4 - a);
      if (off) { // point towards it from the edge of the view
        const x = Math.max(m, Math.min(cv.width - m, q[0])), y = Math.max(top, Math.min(cv.height - m, q[1])), r = Math.atan2(q[1] - y, q[0] - x), z = Math.max(20 * dpr, c * .55) * (1 + Math.sin(a * 9) * .15); g.save(); g.translate(x, y); g.rotate(r); for (const [k, n] of [['#fff', 1.25], [col, 1]]) Art.poly(g, k, z * n, 0, -z * .7 * n, z * .75 * n, -z * .3 * n, 0, -z * .7 * n, -z * .75 * n); g.restore(); g.globalAlpha = 1; continue; }
      for (let i = 0; i < 3; i++) { const b = (a * .9 + i / 3) % 1; g.globalAlpha = (1 - b) * Math.min(1, 4 - a); ring(p.x, p.y, 2.6 - b * 2.2, '#fff'); ring(p.x, p.y, 2.5 - b * 2.2, col); }
      g.globalAlpha = Math.min(1, 4 - a); const y = q[1] - c * (.35 + Math.abs(Math.sin(a * 5)) * .3), z = c * .55; for (const [k, n] of [['#fff', 1.25], [col, 1]]) Art.poly(g, k, q[0], y + z * .25 * n, q[0] - z * .6 * n, y - z * .8 * n, q[0] + z * .6 * n, y - z * .8 * n); label(p.who === seat ? 'You' : nm(p.who), q[0], y - z * 1.25, col, .6); g.globalAlpha = 1;
    }
  }
  $('bPing').onclick = () => aiming(!aim);
  // Four small marks around the area you may build in.
  const trio_ = () => MAPS[S.map].group?.length === 3 && !!MAPS[S.map].shared; // the map for three with one room for all
  const common_ = () => Sim.ROOMS[SLOTS.length]; // the room everybody builds in, on the map that has one
  // On the maps for three the plate stands in the wall above the area, clear of doors and gates, so it never lies on a tower.
  function sign(s, t, col) { const neat = MAPS[S.map].group?.length === 3, h = Math.max((neat ? 14 : 16) * dpr, c * .5), q = P(s.x + s.w - .75, s.y - .1);
    if (neat) { g.font = `800 ${h}px "Alegreya Sans",sans-serif`; const w = (g.measureText(t).width + h * .9) / c, free = x => { for (let i = Math.floor(x - w); i <= Math.ceil(x); i++) if (Sim.ROCK[(s.y - 1) * W + i] === 2) return false; return true; }; let x = s.x + s.w - .6; for (let k = 0; k < s.w; k += .5) if (free(s.x + s.w - .6 - k)) { x = s.x + s.w - .6 - k; break; } const z = P(x, s.y - 1); q[0] = z[0]; q[1] = z[1]; }
     g.font = `800 ${h}px "Alegreya Sans",sans-serif`; g.textAlign = 'right'; const w = g.measureText(t).width + h * .9; g.fillStyle = col; g.fillRect(q[0] - w, q[1] - h * .72, w, h * 1.4); g.fillStyle = '#fff'; g.strokeStyle = '#0008'; g.lineWidth = h * .16; g.strokeText(t, q[0] - h * .45, q[1] + h * .33); g.fillText(t, q[0] - h * .45, q[1] + h * .33); }
  function corners(s) { const l = c * .8; for (const [x, y, a, b] of [[0, 0, 1, 1], [s.w, 0, -1, 1], [0, s.h, 1, -1], [s.w, s.h, -1, -1]]) { const q = P(s.x + x - .5, s.y + y - .5); Art.line(g, SLOTS[seat].col, c * .14, q[0] + a * l, q[1] + b * c * .1, q[0] + a * c * .1, q[1] + b * c * .1, q[0] + a * c * .1, q[1] + b * l); } }
  const ring2 = (q, r, col, lift) => { g.strokeStyle = col; g.lineWidth = c * .07; g.beginPath(); g.ellipse(q[0], q[1] + (.24 - lift) * c, r * c, r * c * .4, 0, 0, 7); g.stroke(); };
  function label(t, x, y, col, z) { g.font = `800 ${c * z}px "Alegreya Sans",sans-serif`; g.textAlign = 'center'; g.lineWidth = c * .1; g.strokeStyle = '#ffffffdd'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
  const SIDE = 4; // tiles of woods the small map shows left and right, where the outer bases are
  function mini(m) {
    const q = m.getContext('2d'), z = 8, w = (W + SIDE * 2) * z; if (m.width !== w) { m.width = w; m.height = H * z; }
    q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = '#5d7d80'; q.fillRect(0, 0, w, H * z); q.translate(SIDE * z, 0);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Sim.ROCK[y * W + x] !== 1) { q.fillStyle = '#eef3f1'; q.fillRect(x * z, y * z, z, z); }
    if (playing) SLOTS.forEach((s, i) => { if (Sim.common(S, i)) return; const o = Sim.owner(S, i); q.globalAlpha = S.P[o].human ? .42 : .1; q.fillStyle = SLOTS[o].col; q.fillRect(s.x * z, s.y * z, s.w * z, s.h * z); q.globalAlpha = 1; }); // a person's area wears their color, a computer's hardly any
    Sim.BASES.forEach((b, i) => { if (!b) return; const x = b[0] * z, y = b[1] * z; q.fillStyle = tint(i); q.beginPath(); q.moveTo(x, y + 10); q.lineTo(x + 12, y - 2); q.lineTo(x + 24, y + 10); q.lineTo(x + 24, y + 23); q.lineTo(x, y + 23); q.fill(); q.strokeStyle = '#16302f'; q.lineWidth = 2; q.stroke(); });
    for (const t of S.towers) { q.fillStyle = tint(t.o); q.fillRect(t.x * z + 1, t.y * z + 1, z - 2, z - 2); }
    { const on = playing ? flying() : []; q.strokeStyle = '#2f7de0'; q.lineWidth = 3; q.setLineDash([9, 7]); Sim.LANES.forEach((l, n) => { const s = Sim.SPAWNS[Sim.PATHS[n][0]]; if (!on[n]) return; q.beginPath(); q.moveTo(s.x * z + 4, s.y * z + 4); for (const p of l) q.lineTo(p[0] * z + 4, p[1] * z + 4); q.stroke(); }); q.setLineDash([]); }
    q.fillStyle = '#16302f'; for (const k of S.creeps) { q.beginPath(); q.arc(k.x * z + 4, k.y * z + 4, CREEPS[k.k].boss ? 7 : 4, 0, 7); q.fill(); }
    if (playing) SLOTS.forEach((s, i) => { const o = Sim.owner(S, i); if (!S.P[o].human || Sim.common(S, i)) return; const t = o === seat ? 'You' : called(o) || 'Friend'; let h = w / 240 * 11; const f = () => q.font = `700 ${h}px "Alegreya Sans",sans-serif`; f(); h = Math.max(w / 240 * 9, Math.min(h, h * (s.w * z - 8) / q.measureText(t).width)); f(); q.textAlign = 'left'; q.lineJoin = 'round'; q.lineWidth = 3; q.strokeStyle = '#ffffffb0'; const x = s.x * z + 6, y = s.y * z + h * .95; q.strokeText(t, x, y); q.fillStyle = '#16302f'; q.fillText(t, x, y); }); // who plays where
    if (playing) { q.strokeStyle = SLOTS[seat].col; q.lineWidth = 4; SLOTS.forEach((s, i) => { if (Sim.runs(S, i, seat)) q.strokeRect(s.x * z + 2, s.y * z + 2, s.w * z - 4, s.h * z - 4); }); if (common_()) { const s = common_(); q.strokeRect(s.x * z + 2, s.y * z + 2, s.w * z - 4, s.h * z - 4); } for (const p of pings) { const a = clock_() - p.t; if (a > 4) continue; const b = a * 1.4 % 1; q.lineWidth = 7; q.strokeStyle = '#0b2220'; q.beginPath(); q.arc(p.x * z + 4, p.y * z + 4, 8 + b * 34, 0, 7); q.stroke(); q.lineWidth = 4; q.strokeStyle = SLOTS[p.who].col; q.stroke(); q.fillStyle = SLOTS[p.who].col; q.beginPath(); q.arc(p.x * z + 4, p.y * z + 4, 9, 0, 7); q.fill(); } }
    q.strokeStyle = RED; q.lineWidth = 3; q.strokeRect((-ox / c + .5) * z, (-oy / c + .5) * z, cv.width / c * z, cv.height / c * z);
  }

  // ---- panels ----
  // Damage type badges. The same shape and colour everywhere: towers, creeps, coming levels.
  const SHAPE = { sharp: 'M3 13 11 3l2 0 0 2L5 15z M3 9l4 4', fire: 'M8 1c1 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 1 1 2 2 2 0-3-1-4 1-7z', frost: 'M7 1h2v14H7z M1 7h14v2H1z M3 4l1.300-1.300 8.700 9-1.300 1.300z M12 2.700 13.300 4 4.300 13 3 11.700z', poison: 'M8 1c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z', storm: 'M9 1 3 9h4l-2 6 8-9H9z', shadow: 'M10 1a7 7 0 1 0 5 10A6 6 0 0 1 10 1z' };
  const gem = (e, no) => `<svg class="gem${no ? ' no' : ''}" viewBox="0 0 16 16" style="--e:${Sim.EL[e].col}" role="img" aria-label="${Sim.EL[e].n}"><path d="${SHAPE[e]}"/></svg>`;
  const names = l => l.map(e => `${gem(e)}<b style="color:${Sim.EL[e].col}">${Sim.EL[e].n}</b>`).join(' and ');
  const matchup = k => `<p class="mu">${k.weak.length ? `Weak to ${names(k.weak)}: +${Math.round((Sim.WEAK - 1) * 100)}% damage` : ''}</p>${k.res.length ? `<p class="mu">Resists ${names(k.res)}: half damage</p>` : ''}${k.air ? '<p class="mu"><b>Flies.</b> It ignores your maze, and ground-only towers cannot hit it.</p>' : ''}${k.free ? '<p class="mu"><b>Cannot be slowed.</b></p>' : ''}`;
  // What a tower can shoot at, said the same way everywhere.
  const reach = T => T.pays ? ['bo', 'Does not shoot', 'Nothing. It makes gold'] : !T.air ? ['gr', 'Ground only', 'Ground only, never fliers'] : T.am ? ['ai', `Ground + air ×${T.am}`, `Ground and air, ${T.am}× to air`] : T.fly ? ['bo', 'Ground + air ×½', 'Ground and air, half to air'] : ['bo', 'Ground + air', 'Ground and air'];
  const cost = n => `<span class="c">${n}</span>`;
  function panels() {
    const p = me(), F = FACTIONS[p.fac];
    $('build').querySelector('.row').innerHTML = F.towers.map((t, i) => `<button class="it" data-b="${i}" style="--e:${elCol(p.fac, i)}"><kbd>${i + 1}</kbd>${t.pays ? '' : `<span class="el">${gem(t.el)}</span>`}<span class="vs"></span><canvas></canvas><span class="at ${reach(t)[0]}">${reach(t)[1]}</span><span class="nm">${t.role}<small>${t.n}</small></span>${cost(t.cost)}</button>`).join('');
    $('build').querySelectorAll('canvas').forEach((e, i) => Art.icon(e, q => Art.tower(q, p.fac, i, 2)));
    $('wave').querySelector('.row').innerHTML = '<button id="callW"><span id="callN"></span><b id="callT"></b><span id="callB">Start now <kbd>N</kbd> <span class="c" id="callG"></span></span><span id="callR"></span></button>' + [0, 1, 2, 3, 4].map(() => '<div class="wv"><canvas></canvas><span class="nm"></span><span class="ch"></span></div>').join('');
    $('callW').onclick = () => { if (!playing) return; const e = act({ a: 'call', l: S.level + 1 }); if (!e) { beep(300, .2, 'sawtooth', .03, 180); hud(); } else if (e === 'You have asked already') toast(e, 0, 1800); }; waves();
    $('rows').innerHTML = S.P.map((q, i) => `<button class="p" data-l="${i}" style="--s:${SLOTS[i].col}" title="${SLOTS[i].d} The number after the name is how many creeps are there."><b></b><em></em></button>`).join(''); dps = [];
    $('mini').onpointerdown = e => { const r = $('mini').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * (W + SIDE * 2) - SIDE, y = (e.clientY - r.top) / r.height * H; if (aim || e.altKey) { e.preventDefault(); ping(x - .5, y - .5); return; } if (c <= fit * 1.02) cam.z = near(); cam.x = x; cam.y = y; camera(); };
  }
  const both = () => S.both && S.both.by.includes(seat);
  const gatesOf = o => { const l = Sim.SPAWNS.filter(s => s.from > S.level && Sim.owner(S, s.s) === o); return l.length ? ` <b>${[...new Set(l.map(s => s.n || s.grow ? `${s.n || SLOTS[s.s].n} gets gates of its own at level ${s.from}` : `${SLOTS[s.s].n} gets its own gate at level ${s.from}`))].join(', ')}.</b>` : ''; };
  // Said once, large, at the start and on joining: which colour you are and what you run.
function welcome() {
    if (S.t > 20 || S.level) { const b = $('banner'); b.innerHTML = `<small>You are</small><strong style="color:${SLOTS[seat].col};-webkit-text-stroke:1px #fff">${nm(seat)}</strong><span>${areasText()}</span>`; markT = clock; b.className = 'on'; clearTimeout(bannerT); bannerT = setTimeout(() => { b.className = ''; }, 6000); return; }
    const team = S.P.filter(p => p.human), bots = S.P.filter(p => p.ai).length, e = $('open');
    e.innerHTML = `<h2>${MAPS[S.map].name}</h2><p class="sub">${DIFF[S.diff].name}, ${Sim.len(S)} levels, ${S.lives} lives</p><div class="team">${team.map(p => `<div style="--s:${SLOTS[p.id].col}"><canvas data-u="${p.id}"></canvas><b>${nm(p.id)}</b><span>${SLOTS[p.id].n}, ${FACTIONS[p.fac].name}</span></div>`).join('')}</div><p class="you">${areasText()}</p><strong class="cue">Build now</strong><p class="sub">${bots ? `Computers play the other ${bots === 1 ? 'area' : bots + ' areas'}. ` : ''}The first creeps come <b id="openT"></b></p>`;
    e.querySelectorAll('canvas').forEach(x => { const p = S.P[+x.dataset.u]; x.width = 180; x.height = 180; const g = x.getContext('2d'); g.translate(86, 118); g.scale(118, 118); Crew.show(g, p.fac, 0, 'idle', 0, SLOTS[p.id].col, 118); });
    markT = clock; opened = performance.now(); e.className = 'on'; e.hidden = false;
  }
  const areasText = () => { const l = SLOTS.filter((s, i) => Sim.owner(S, i) === seat).map(s => s.n); return `You build in <b>${l.length === 2 && l[1] === l[0] + ' back' ? l[0] + '</b>, front and back<b>' : l.join(', ').replace(/, ([^,]*)$/, ' and $1')}</b>${both() ? `, and ${trio_() ? 'all three of you' : 'you both'} build in <b>${S.both.g.map(i => SLOTS[i].n).join(', ')}</b>` : ''}.${common_() ? ` You both build in <b>${common_().n}</b>${common_().twice ? ', where every kill pays double' : common_().split ? ', where a kill pays everybody' : ''}.${MAPS[S.map].cross ? ' What gets past your front crosses over to your friend’s back.' : ''}${MAPS[S.map].fade ? ` A kill pays full gold in the first area a creep walks into, ${Math.round(100 - MAPS[S.map].fade * 100)}% in the second and ${Math.round(Math.max(.25, 1 - 2 * MAPS[S.map].fade) * 100)}% in the third.` : ''}` : ''}${gatesOf(seat)}`; };
  // The opening stays for seven seconds, or until its reader builds or clicks. It never blocks a click on the map.
  let opened = 0; function opening() { const e = $('open'); if (e.hidden) return; e.style.visibility = paused ? 'hidden' : ''; if (paused) { opened = performance.now(); return; } $('openT').textContent = `in ${Math.ceil(S.next)} seconds`; if (!playing || S.level || performance.now() - opened > 7000 || S.towers.some(t => t.o === seat)) { e.className = ''; e.hidden = true; } }
  let wv = -1; function waves() { wv = S.level;
    // On the build buttons: how each tower does against the next level.
    const nx = S.level < Sim.len(S) ? Sim.levelInfo(S, S.level + 1).k : -1; document.querySelectorAll('[data-b] .vs').forEach((e, i) => { const T = FACTIONS[me().fac].towers[i], q = CREEPS[nx], v = !q || T.pays ? 1 : q.air && !T.air ? 0 : Sim.versus(T, nx); e.textContent = v > 1 ? 'Strong' : v === 0 ? 'Useless' : v < 1 ? 'Weak' : ''; e.title = 'Against the next level'; e.className = 'vs' + (v > 1 ? ' up' : v < 1 ? ' dn' : ''); });
    document.querySelectorAll('.wv').forEach((e, i) => { const n = S.level + 1 + i, on = n <= Sim.len(S); e.style.visibility = on ? '' : 'hidden'; if (!on) return; const k = Sim.levelInfo(S, n).k; Art.icon(e.firstChild, q => { q.translate(0, -.08); Art.creep(q, k, 0); }, 1.45 / Art.SIZE[k] * (k ? 1 : 1.25)); const q = CREEPS[k]; e.children[1].innerHTML = `<small>${i ? 'Level ' + n : 'NEXT: LEVEL ' + n}</small>${i ? '' : Sim.levelInfo(S, n).n + ' '}${q.n}`; e.classList.toggle('boss', !!q.boss); e.classList.toggle('fly', !!q.air); e.dataset.w = n; e.lastChild.innerHTML = (q.air ? '<i>Flies</i>' : q.boss ? '<i class="bo">Boss</i>' : '') + q.weak.map(e => gem(e)).join('') + q.res.map(e => gem(e, 1)).join(''); }); }
  // ---- level banner ----
  let told = 0, bannerT, lvT = -9e9; function banner() { // the gates themselves announce a level: gateTalk
    outL = S.level; outT = clock; if (CREEPS[Sim.levelInfo(S, S.level).k].boss) { beep(70, 1.6, 'sawtooth', .07, 42); setTimeout(() => beep(98, 1.4, 'sawtooth', .05, 55), 260); for (const t of [0, 420, 840]) setTimeout(() => thud(.22, .5, 62), t); if (!calm) { const e = $('stage'); e.classList.remove('cine'); void e.offsetWidth; e.classList.add('cine'); setTimeout(() => { shake = Math.max(shake, .5); }, 840); } } else if (CREEPS[Sim.levelInfo(S, S.level).k].air) { for (const t of [0, 700, 1400]) setTimeout(() => beep(330, .6, 'sawtooth', .05, 520), t); if (!calm) { $('stage').classList.remove('raid'); void $('stage').offsetWidth; $('stage').classList.add('raid'); } } else { beep(196, .5, 'triangle', .06, 147); setTimeout(() => beep(294, .6, 'triangle', .06, 262), 180); }
    const w = Sim.levelInfo(S, S.level), k = CREEPS[w.k], b = $('banner'); lvT = performance.now(); b.innerHTML = k.air ? `<strong>Air raid</strong><span>Level ${S.level}: ${w.n} ${k.n}, over every maze</span>` : k.boss ? `<small>${S.level === Sim.len(S) ? 'Last level' : 'Level ' + S.level} · boss</small><strong>${k.n}</strong><span>One at every gate. Each one through costs ${k.life} lives</span>${S.rules.trick && Sim.trick(w.k).d ? `<em>${Sim.trick(w.k).d}</em>` : ''}` : `<strong>${S.level === Sim.len(S) ? 'Last level' : 'Level ' + S.level}</strong><span>${w.n} ${k.n}</span>`; b.className = k.air ? 'on lv air' : k.boss ? 'on lv boss' : 'on lv'; clearTimeout(bannerT); bannerT = setTimeout(() => { b.className = 'lv'; }, k.boss ? 3400 : 2200);
  }
  let markGate = [], goldWas = 0;
  // Joining late: keep what the computer built, or swap it for gold.
  let offerKey = ''; function offer() { const m = playing && me().may && S.t < me().may[1] ? S.towers.filter(t => ours(t) && t.id < me().may[0]) : [], n = m.reduce((a, t) => a + t.spent, 0), k = m.length + '/' + n; if (k === offerKey) return; offerKey = k; const e = $('offer'); e.hidden = !m.length || !!no_; if (e.hidden) return; e.innerHTML = `<p>The computer built these ${m.length} towers before you came.</p><button id="oK">Keep them</button><button id="oC" class="prime">Clear them all, ${money(n)} gold back</button>`; $('oK').onclick = () => { no_ = 1; e.hidden = true; }; $('oC').onclick = () => { const r = act({ a: 'clean', f: opt.fac }); if (r) toast(r); else { no_ = 1; e.hidden = true; panels(); hud(); } }; }
  let no_ = 0, fac_ = -1;
  // The next level, always in words at the top: how many of what, whether they fly, and when.
  function coming() { if (!playing || S.over || S.level >= Sim.len(S)) return ''; const w = Sim.levelInfo(S, S.level + 1), k = CREEPS[w.k]; return `<span id="next" class="${k.air ? 'fly' : k.boss ? 'boss' : ''}">Next<b>${w.n} ${k.n}</b>${k.air ? '<i>flying</i>' : k.boss ? '<i>boss</i>' : ''}${S.rules.push && S.push > 0 ? `<u title="Pushback: every level held without a leak makes the creeps 2% tougher, up to 30%. Every life lost eases them by 3%.">+${Math.round(S.push * 100)}%</u>` : ''}<em>${Math.ceil(Math.max(0, S.next))}s</em>${airSoon()}</span>`; }
  // Fliers are announced two and three levels ahead, as a fact and nothing more (Marty: the old map warned a round or two before, "cause it was a common mistake").
  function airSoon() { { const g = [...new Set(Sim.SPAWNS.filter(s => s.from === S.level + 1 && s.from > 1).map(s => s.n || SLOTS[s.s].n))]; if (g.length) return `<span id="airSoon" class="${$('boss').hidden ? '' : 'low'}">Gates open in ${g.join(' and ')} next level</span>`; } for (let n = 2; n <= 3; n++) { const l = S.level + n; if (l <= Sim.len(S) && CREEPS[Sim.levelInfo(S, l).k].air) return `<span id="airSoon" class="${$('boss').hidden ? '' : 'low'}">Fliers in ${n} levels<s>: ${CREEPS[Sim.levelInfo(S, l).k].n}</s></span>`; } return ''; }
  // While a boss walks, a bar at the top holds its name and how much of it is left.
  let bossMax = 0, bossL = -1;
  function bossBar() {
    const e = $('boss'), l = playing && !S.over ? S.creeps.filter(c => CREEPS[c.k].boss && c.hp > 0) : []; if (!l.length) { if (!e.hidden) e.hidden = true; bossL = -1; return; }
    // The bar is about the bosses of the newest boss level, named after the biggest of them. It keeps its place and its size whatever the camera does
    // (Marty, Dec 29: "changing size and moving"); over a top gate in view it only turns see-through, so the wave waiting there still shows.
    const lv = Math.max(...l.map(c => c.l)), m = l.filter(c => c.l === lv), sum = (a, f) => a.reduce((n, c) => n + f(c), 0), now = sum(m, c => c.hp), wait = sum(S.queue.filter(q => CREEPS[q.k].boss && q.l === lv), q => q.hp), full = sum(m, c => c.mx) + wait; if (lv !== bossL) { bossL = lv; bossMax = 0; } bossMax = Math.max(bossMax, full);
    const top = m.reduce((a, c) => c.mx > a.mx ? c : a), k = CREEPS[top.k], n = m.filter(c => c.k === top.k).length, left = now + wait; e.hidden = false; e.innerHTML = `<b>${k.n}${n > 1 ? ` <i>×${n}</i>` : ''}</b><span><u style="width:${Math.max(0, Math.min(100, left / bossMax * 100)).toFixed(1)}%"></u></span><em>${Math.ceil(left / bossMax * 100)}%</em>`;
    { const W_ = cv.width / dpr, wide = e.offsetWidth / 2, xs = P(0, -.4)[1] / dpr < 12 ? [] : Sim.SPAWNS.filter(s => s.y === 0 && S.level + 1 >= (s.from || 0)).map(s => P(s.x, s.y)[0] / dpr); e.classList.toggle('thin', xs.some(g => Math.abs(g - W_ / 2) < wide + 1.2 * c / dpr)); }
  }
  // “Start now” as a vote (house rule 'vote'): the button says who has asked and how many it takes, and the others are told once.
  let polled = '';
  function poll(held) {
    const v = playing && S.vote || [], need = playing ? Sim.votes(S) : 1, open = v.length && v.length < need, sig = open ? S.level + ':' + v.join() : '', left = need - v.length;
    $('callW').classList.toggle('ask', !!open && !v.includes(seat)); if (open && !held) $('callR').textContent = v.includes(seat) ? `you asked · ${v.length} of ${need}` : `${nm(v[0])} asks · ${v.length} of ${need}`;
    if (sig === polled) return; polled = sig; if (!open || clip) return;
    if (v.at(-1) === seat) toast(`Asked for level ${S.level + 1} now. It starts when ${left === 1 ? 'one more player presses' : left + ' more players press'} N`, 0, 3200);
    else if (!v.includes(seat) && S.P[seat] && S.P[seat].human) toast(`${nm(v.at(-1))} asks for level ${S.level + 1} now. Press N to agree`, 0, 3800);
  }
  function hud() {
    { const b = $('bSend3'), w = !!(playing && S && S.rec && S.rec.length > 5); if (b.hidden === w) b.hidden = !w; }
    bossBar();
    const p = me(); if (wv !== S.level) waves();
    if (S.level !== told) { if (playing && S.level > told && S.level) { banner(); if (S.level > 1 && S.level % 3 === 1) Music.next(40); /* a new song every third level */ const k = Sim.SPAWNS.filter(s => s.from === S.level + 1); if (k.length) { const own = k.filter(s => Sim.owner(S, s.s) === seat); setTimeout(() => { toast(own.length && k[0].grow ? `Two small gates open in YOUR area, ${SLOTS[k[0].s].n}, next level` : k[0].n || k[0].grow ? `Two ${k[0].grow ? 'small ' : ''}gates open in ${k[0].n || SLOTS[k[0].s].n} next level` : own.length ? `Creeps will also come in at YOUR ${[...new Set(own.map(s => SLOTS[s.s].n))].join(' and ')} side gate${own.length > 1 ? 's' : ''} next level` : 'Side gates open next level: ' + [...new Set(k.map(s => SLOTS[s.s].n))].join(' and ')); markGate = own.length ? own.map(s => [s.x, s.y]) : []; markGate.forEach(q => pinged(seat, ...q)); }, 3200); } } told = S.level; } { const n = Math.floor(p.gold); $('gold').textContent = money(n); if (n > goldWas && playing) { const e = $('purse'); if (n - goldWas > 4 && !calm) { e.classList.remove('up'); void e.offsetWidth; e.classList.add('up'); } } goldWas = n; } const bonus = n => S.P.reduce((a, p) => a + (Sim.runs(S, p.id, seat) ? Sim.stipend(S, p.id, n) / (Sim.common(S, p.id) ? 2 : 1) : 0), 0); $('inc').textContent = S.level < Sim.len(S) ? `+${Math.round(bonus(S.level + 1))} next level` : 'last level';
    $('score').innerHTML = `${playing ? `<span id="who" style="--s:${SLOTS[seat].col}">${called(seat) || 'You are ' + SLOTS[seat].n}</span>` : ''}<span class="${S.lives <= 10 ? 'low' : ''}">Lives<b>${S.lives}</b></span><span class="${performance.now() - lvT < 2600 ? 'hot' : ''}">Level<b>${S.level}/${Sim.len(S)}</b></span><span class="df" title="Difficulty">${DIFF[S.diff].name}</span><span class="tm">${mmss(S.t)}</span>${coming()}`;
    { const q = $('airSoon'); if (q) { const room = document.querySelector('header nav').getBoundingClientRect().left - $('next').getBoundingClientRect().right - 20; q.classList.toggle('side', room > 135 && (!!q.querySelector('s') || room >= q.scrollWidth + 6)); q.classList.toggle('brief', room > 135 && room < q.scrollWidth + 6); } } // the word about fliers stands beside the box where there is room, else under it
    document.querySelectorAll('[data-b]').forEach((e, i) => { e.classList.toggle('on', pick === i); e.classList.toggle('no', p.gold < FACTIONS[p.fac].towers[i].cost); });
    $('callN').textContent = S.level >= Sim.len(S) ? 'Last level' : `Level ${S.level + 1} in`; $('callT').textContent = S.level >= Sim.len(S) ? '' : Math.ceil(Math.max(0, S.next)) + 's'; $('callB').hidden = S.level >= Sim.len(S); $('callW').style.setProperty('--p', Math.round(100 - Math.max(0, Math.min(1, S.next / Sim.gap(S))) * 100) + '%'); const early = S.level ? Math.round(Math.ceil(Math.max(0, S.next)) * Sim.hurry(S, S.level + 1)) : 0; $("callG").textContent = "+" + early; $('callG').hidden = !early; const stack = S.level && S.level < Sim.len(S) && S.next > 0 && (S.creeps.length || S.queue.length) ? S.rush + 1 : 0; const held = S.level && (S.creeps.length || S.queue.length) ? Sim.locked(S) : 0; $('callR').textContent = held ? `beat level ${held} first` : stack ? `creeps +${Math.round(stack * Sim.RUSH * 100)}% health` : ''; $('callW').classList.toggle('held', !!held); poll(held);
    const inRoom = new Array(Sim.ROOMS.length).fill(0); for (const k of S.creeps) inRoom[k.at]++;
    meter(inRoom);
    if ($('mini').offsetParent) mini($('mini'));
    const v = view >= 0 && Sim.owner(S, view) !== seat ? view : -1, sale = v >= 0 && Sim.buyable(S, seat, v), tk = playing ? 'v' + v + sale : 'demo';
    if ($('tag').dataset.k !== tk) { $('tag').dataset.k = tk; $('tag').hidden = playing && v < 0; $('tag').innerHTML = !playing ? 'Computer team' : v < 0 ? '' : `${nm(v)}, ${FACTIONS[S.P[v].fac].name} ${Sim.common(S, v) ? '' : '<button id="give">Give 50 gold</button>'}${sale ? '<button id="buy"></button>' : ''}`; if ($('buy')) $('buy').onclick = () => { const e = act({ a: 'buy', to: v }); toast(e || `${SLOTS[v].n}’s area, towers and income are yours`, e ? 1 : 0); routeKey = ''; hud(); }; const giveIt = () => { const n = Math.min(50, Math.floor(me().gold)), e = act({ a: 'give', to: v }); toast(e || `Gave ${nm(v)} ${n} gold`, e ? 1 : 0); hud(); }; if ($('give')) $('give').onclick = giveIt; { const gm = $('giveM'), on = playing && v >= 0 && !Sim.common(S, v) && !S.over; gm.hidden = !on; if (on) { gm.textContent = `Give ${nm(v)} 50 gold`; gm.onclick = giveIt; } } }
    if ($('buy') && sale) { const n = Sim.price(S, v); $('buy').textContent = n ? `Take over for ${money(n)} gold` : 'Take over, free'; $('buy').disabled = p.gold < n; }
    opening(); townPanel(); offer(); if (fac_ !== p.fac) { fac_ = p.fac; panels(); } info(); foeCard(); coach(); { const n = playing && !S.over ? S.creeps.length : 0, big = n ? S.creeps.reduce((a, k) => CREEPS[k.k].boss && (!a || k.mx > a.mx) ? k : a, null) : null; Music.mood(!n ? 0 : big ? 2 : 1, { boss: big && big.k, low: S.lives <= Math.max(3, Math.round(DIFF[S.diff].lives * .25)), over: playing && S.over ? (S.over.win ? 1 : -1) : 0 }); } // soft while building, a theme for each boss, a pulse when a quarter of the lives is left
  }
  // ---- tower details: a tip that follows the pointer, and a small card beside the tower you clicked ----
  const towerAt = h => { const id = S.grid[h[1] * W + h[0]]; return id > 0 ? id : 0; };
  const num = n => n < 100 ? String(+n.toFixed(1)) : money(n);
  const turnable = (t, T) => T.fx === 'roll' && Sim.lanes(S, t.x, t.y).length > 1, turn_ = () => { const t = S.towers.find(t => t.id === sel); if (!t || !ours(t) || !turnable(t, Sim.typ(S, t))) return; const e = act({ a: 'aim', id: t.id }); if (e) toast(e); info(); };
  const aims = T => !T.pays && !['grind', 'roll', 'gate'].includes(T.fx);
  // What the maze gives a Stonewright's tower on its spot: a fact about the ground, for the card and while placing.
  const ground = o => o && o.rl ? `The lane beside it is <b>${o.rl[4]}</b> tiles long` : o && o.ec ? `The lane comes past <b>${o.ec[0]}</b> time${o.ec[0] === 1 ? '' : 's'}, with <b>${o.ec[1]}</b> corner${o.ec[1] === 1 ? '' : 's'} in reach` : '';
  function traits(T) {
    const a = [T.fx === 'grind' ? 'Hits every ground creep beside it, all at once' : '', T.fast ? `${T.fast}× damage to rats, wolves, shades and bats on the ground` : '', T.key ? `+${Math.round(T.key * 100)}% damage to rubble walls that touch it` : '', T.echo ? `+${T.echo * 100}% for every further time the lane comes past${T.turns ? `, +${T.echo * 50}% for every corner in reach` : ''}` : '', T.net ? `Holds a flier on the ground for ${T.net}s` : '', T.shut ? `Shut for ${T.shut}s` : '', T.slow ? `Slows ${T.slow * 100}%` : '', T.stun ? `Freezes ${T.stun}s` : '', T.pierce ? 'Never resisted' : '', T.shred ? `Curses for 3s: cursed creeps take ${T.shred * 100}% more from every tower` : '', T.exec ? `${T.exec}× damage below 40% health` : '', T.buff ? `+${Math.round(T.buff * 100)}% damage to neighbours` : '', T.ramp ? `+${T.ramp * 100}% for every hit in a row on the same creep, up to +${T.rampMax * 100}%` : '', T.most ? `You can own ${T.most}` : '', T.multi ? `Hits ${T.multi} creeps` : '', T.splash || T.fx === 'nova' ? 'Area damage' : ''].filter(Boolean);
    return a.length ? `<p class="tr"><span class="k">Special</span>${a.join('. ')}</p>` : '';
  }
  // Numbers now and, when next is set, after the next upgrade.
  function stats(T, lv, b, next) {
    const row = (n, f, u = '') => { const a = f(lv), b = next && f(lv + 1); return `<tr><th>${n}</th><td>${num2(a, n)}${u}</td>${next ? `<td class="up">${num2(b, n)}${u}</td><td class="up">+${num2(b - a, n)}</td>` : ''}</tr>`; }, num2 = (v, n) => n === 'Range' ? v.toFixed(2) : num(v);
    if (T.pays) return `<table>${next ? '<tr><th></th><td>Now</td><td class="up">Next</td><td class="up">Gain</td></tr>' : ''}${row('Gold each level', l => T.pays[l])}</table>`;
    return `<p class="mu hits ${reach(T)[0]}"><span class="k">Attacks</span>${reach(T)[2]}</p><p class="mu"><span class="k">Damage type</span>${gem(T.el)}<b style="color:${Sim.EL[T.el].col}">${Sim.EL[T.el].n}</b></p><table>${next ? '<tr><th></th><td>Now</td><td class="up">Next</td><td class="up">Gain</td></tr>' : ''}${row('Damage', l => Sim.power(T, l) * (1 + b))}${T.poison ? row('Poison', l => T.poison * Sim.LV[l] * (1 + b), '/s') : ''}${T.fx === 'grind' || T.fx === 'roll' || T.fx === 'gate' ? '' : row('Range', l => T.r + (l - 1) * Sim.REACH)}<tr><th>${T.fx === 'grind' ? 'Grinds every' : T.fx === 'gate' ? 'Shuts every' : T.fx === 'roll' ? 'Rolls every' : 'Fires every'}</th><td>${T.cd}s</td></tr></table>`;
  }
  function towerTip(t) {
    const T = Sim.typ(S, t), up = Sim.upCost(S, t), own = ours(t);
    return `<h3>${T.n}, level ${t.lv}${T.vn ? ': ' + T.vn : ''}</h3><p>${t.o === seat ? '' : nm(t.o) + '’s tower. '}${T.d}${T.vn ? ' <b>' + T.vd + '</b>' : ''}</p>${stats(T, t.lv, Sim.boost(S, t), up)}${traits(T)}${t.gv ? `<p class="tr">Beside a golem grave: +${Math.round(Sim.GRAVE * 100)}% damage</p>` : ''}<p class="tr">Dealt ${money(t.dealt)} damage</p>` + (own ? `<p class="${me().gold >= up ? 'ok' : 'bad'}">${up ? t.lv === Sim.MAXLV - 1 && T.fin ? `The last upgrade costs ${money(up)}: ${T.fin[0].n} or ${T.fin[1].n}. Click the tower to pick` : `Upgrade costs ${money(up)}. Press U` : 'Fully upgraded'}</p>` : '');
  }
  let mouse = null, tipKey = ''; // mouse: where the pointer is and what it is over
  function tip() {
    const e = $('tip'); let h = '';
    if (playing && mouse && $('menu').classList.contains('off') && $('end').hidden && $('inv').hidden && !pan) {
      const b = mouse.el && mouse.el.closest('[data-b],[data-w],#callW');
      if (b && b.dataset.b) { const T = FACTIONS[me().fac].towers[b.dataset.b]; h = `<h3>${T.n}</h3><p>${T.d}</p>${stats(T, 1, 0, false)}${traits(T)}<p class="${me().gold >= T.cost ? 'ok' : 'bad'}">Costs ${T.cost}${me().gold >= T.cost ? '' : `, you have ${money(me().gold)}`}</p>`; }
      else if (b && b.dataset.w) { const w = Sim.levelInfo(S, +b.dataset.w), k = CREEPS[w.k]; h = `<h3>Level ${b.dataset.w}: ${k.n}</h3><p>${k.d}</p>${matchup(k)}<p class="tr">${w.n} creeps with ${num(w.hp)} health each</p>`; }
      else if (b) h = `<h3>Send the next level now</h3><p>You get bonus gold for the time you skip. If creeps are still alive, the new ones arrive ${Sim.RUSH * 100}% tougher, and more each time you stack another level.</p>${Sim.votes(S) > 1 ? `<p class="tr">A vote: it starts when ${Sim.votes(S)} people have pressed it</p>` : ''}`;
      else if (mouse.el === cv && hover && !drag && !overCard()) {
        const id = pick >= 0 && performance.now() - mouse.since < 700 ? 0 : towerAt(hover), t = id && id !== sel && S.towers.find(t => t.id === id);
        if (t) h = towerTip(t); else if (pick < 0) { const k = S.creeps.find(k => Math.hypot(k.x - mouse.tx, k.y - (CREEPS[k.k].air ? .5 : 0) - mouse.ty) < .6); if (k) { // the small brother of the page a click opens: name, health, what hurts it, what is on it now
            const s = CREEPS[k.k], st = [k.ug ? 'In a shell of ice' : '', k.sl > 0 && !s.free ? `Slowed by ${Math.round(k.sf * 100)}%` : '', k.pt > 0 ? 'Poisoned' : '', k.sh > 0 ? 'Cursed' : '', k.hl >= Sim.HEALS ? 'Cannot be healed any more' : ''].filter(Boolean);
            h = `<div class="ft"><h3>${s.n}</h3><em>${s.boss ? 'Boss' : s.air ? 'Flier' : s.c > 7 ? 'Swarm' : 'Creep'} · level ${k.l}</em><div class="bar"><i style="width:${(k.mx ? Math.max(0, k.hp) / k.mx * 100 : 0).toFixed(1)}%"></i><span>${num(Math.max(0, k.hp))} of ${num(k.mx)}</span></div><p><b>Weak to</b> ${s.weak.length ? names(s.weak) : 'nothing'}</p><p><b>Resists</b> ${s.res.length ? names(s.res) : 'nothing'}</p>${st.length ? `<p class="on">${st.map(x => `<span>${x}</span>`).join('')}</p>` : ''}<small>Click for more</small></div>`; } }
      }
    }
    if (h !== tipKey) { tipKey = h; e.innerHTML = h; e.hidden = !h; }
    if (h) { const w = e.offsetWidth, z = e.offsetHeight, x = mouse.x + 18 + w > innerWidth ? mouse.x - w - 14 : mouse.x + 18, y = Math.max(6, Math.min(innerHeight - z - 6, mouse.el === cv ? mouse.y + 14 : mouse.y - z - 16)); e.style.transform = `translate(${Math.max(6, x)}px,${y}px)`; }
  }
  // Parts of a tower's card let clicks through to the map; what lies under the card still must not speak up through it.
  const overCard = () => { const r = $('info').getBoundingClientRect(); return r.width > 0 && mouse.x >= r.left && mouse.x <= r.right && mouse.y >= r.top && mouse.y <= r.bottom; };
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') { mouse = null; return; } const [x, y] = pix(e); const tile = at(e).join(), since = mouse && mouse.tile === tile ? mouse.since : performance.now(); mouse = { tile, since, x: e.clientX, y: e.clientY, el: e.target, tx: (x - ox) / c, ty: (y - oy) / c }; tip(); });
  document.addEventListener('pointerleave', () => { mouse = null; tip(); });

  // ---- score meter: ranked bars in player colours, like the damage meters people add to online games ----
  const MODES = [['Damage', p => p.dealt], ['Damage per second', (p, i) => rate(i)], ['Kills', p => p.kills], ['Saves: leaks from others stopped', p => p.saves], ['Got past', p => p.passed], ['Gold', p => p.gold]];
  const short = n => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : money(n);
  let dps = []; // the last ten seconds of damage totals
  const rate = i => { const a = dps[0], t = a ? S.t - a[0] : 0; return t > .5 ? Math.max(0, S.P[i].dealt - a[1][i]) / t : 0; };
  function meter(inRoom) {
    if (dps.length && dps[dps.length - 1][0] > S.t) dps = []; if (!dps.length || S.t - dps[dps.length - 1][0] >= .5) dps.push([S.t, S.P.map(p => p.dealt)]); while (dps.length > 1 && S.t - dps[1][0] >= 10) dps.shift();
    const [name, f] = MODES[opt.mode] || MODES[0], own = i => playing ? Sim.owner(S, i) : i, v = S.P.map(() => 0); S.P.forEach((p, i) => { v[own(i)] += f(p, i); }); const top = Math.max(...v, 1), sum = v.reduce((a, b) => a + b, 0) || 1, heads = new Array(S.P.length).fill(0), rank = v.map((n, i) => [n, i]).filter(([, i]) => own(i) === i).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(a => a[1]);
    inRoom.forEach((n, i) => { if (i < S.P.length) heads[own(i)] += n; }); $('mode').textContent = name; $('sum').textContent = short(v.reduce((a, b) => a + b, 0));
    $('rows').querySelectorAll('[data-l]').forEach((e, i) => {
      const q = S.P[i], at = rank.indexOf(i); e.hidden = at < 0; if (at < 0) return; e.className = 'p' + (playing && i === seat ? ' me' : '') + (heads[i] ? ' hot' : '') + (view === i ? ' look' : ''); e.style.order = at; e.style.setProperty('--w', Math.round(v[i] / top * 100) + '%');
      e.children[0].textContent = `${at + 1}. ${playing && Sim.common(S, i) ? S.both.g.map(j => SLOTS[j].n).join(', ') : nm(i)}` + (!playing ? '' : i === seat ? ' (you)' : Sim.common(S, i) ? ' (you both)' : q.human ? called(i) ? '' : ' (friend)' : ' (computer)') + (heads[i] ? ` · ${heads[i]}` : '');
      { const mk = !playing || !q.human ? null : i === seat ? Rank.mark() : Net.marks[i], key = mk ? mk.join('.') : ''; if (e.dataset.mk !== key) { e.dataset.mk = key; e.children[0].style.backgroundImage = mk ? Rank.uri(mk[0], mk[1], 16) : ''; e.children[0].classList.toggle('mk', !!mk); } }
      e.children[1].textContent = `${short(v[i])}  ${Math.round(v[i] / sum * 100)}%`;
    });
  }
  // The title bar drags the meter anywhere on the map; the arrows change what it ranks.
  const turn = d => { opt.mode = ((opt.mode || 0) + d + MODES.length) % MODES.length; keep(); hud(); };
  $('mPrev').onclick = () => turn(-1); $('mNext').onclick = () => turn(1);
  function putMeter() { const m = $('meter'), s = $('stage').getBoundingClientRect(), [x, y] = opt.at || [10, 10]; m.style.left = Math.max(0, Math.min(s.width - m.offsetWidth, x)) + 'px'; m.style.top = Math.max(0, Math.min(s.height - 40, y)) + 'px'; }
  let grab = null; $('mHead').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; $('mHead').setPointerCapture(e.pointerId); grab = [e.clientX - $('meter').offsetLeft, e.clientY - $('meter').offsetTop]; });
  $('mHead').addEventListener('pointermove', e => { if (grab) { opt.at = [e.clientX - grab[0], e.clientY - grab[1]]; putMeter(); } });
  for (const n of ['pointerup', 'pointercancel']) $('mHead').addEventListener(n, () => { if (grab) { grab = null; keep(); } });

  // ---- chat: Enter opens it, Enter sends, Escape closes. Lines fade, and opening it shows them all again. ----
  // Everything said, plus what happened around it, so the whole match can be pasted somewhere.
  // Kept in the browser too, so a reload loses neither a match's chat nor what was said before it. Lines from before a match have time 0.
  let log = []; try { const k = JSON.parse(store.get('log')); if (k && Date.now() - k.t < 4 * 3600e3 && Array.isArray(k.l)) log = k.l.filter(l => Array.isArray(l) && l.length === 4 && typeof l[3] === 'string'); } catch { }
  const put = l => { log.push(l); store.set('log', JSON.stringify({ t: Date.now(), l: log.slice(-500) })); }, note = m => { if (playing) put([S.level, S.t, '', m]); };
  const pregame = () => log.slice(log.findLastIndex(l => l[1] > 0) + 1); // said since the last match
  // A friend who wrote before typing a name gets it on those lines too, once it is known.
  const signed = who => { const l = Net.looks.filter(p => p.n); return who === 'Friend' && l.length === 1 ? l[0].n : who; }, line = ([l, t, who, m]) => `[${t ? `level ${l}, ${mmss(t)}` : 'before the match'}] ${who ? signed(who) + ': ' : '* '}${m}`;
  // One row per player: everything in the areas they run, added up. Got past is what left their last area.
  function sides() { return S.P.filter(p => Sim.owner(S, p.id) === p.id && (!Sim.common(S, p.id) || p.dealt)).map(p => { const own = S.P.filter(q => Sim.owner(S, q.id) === p.id), sum = k => own.reduce((a, q) => a + q[k], 0); return { id: p.id, n: own.map(q => SLOTS[q.id].n).join(' + '), human: p.human, fac: p.fac, base: p.base, wood: sum('wood'), worth: sum('worth'), got: [0, 1, 2, 3].map(w => own.reduce((a, q) => a + (q.got ? q.got[w] : 0), 0)), presses: S.towers.filter(t => own.some(q => q.id === t.o) && FACTIONS[S.P[t.o].fac].towers[t.k].pays).length, kills: sum('kills'), saves: sum('saves'), dealt: sum('dealt'), passed: own.at(-1).passed }; }).sort((a, b) => b.dealt - a.dealt); }
  // Levels somebody called before their time. Stacked ones come tougher, so a loss should say so.
  function early() { const by = {}; for (const [l, i, s] of S.early) { const b = by[i] ||= { l: [], s: 0 }; b.l.push(l); b.s += s; } const runs = l => l.reduce((a, n) => { const r = a.at(-1); if (r && r[1] === n - 1) r[1] = n; else a.push([n, n]); return a; }, []).map(([a, b]) => a === b ? a : `${a} to ${b}`).join(', '); return Object.entries(by).map(([i, b]) => `${nm(+i)} called ${b.l.length === 1 ? 'level' : b.l.length + ' levels:'} ${runs(b.l)} early and skipped ${mmss(b.s)} of building time.`).join(' '); }
  function logText() {
    const L = MAPS[S.map], end = S.over ? (S.over.win ? `won with ${S.lives} lives left` : `lost on level ${S.level}`) : `level ${S.level}, ${S.lives} lives`;
    return [`Rimewall match report: ${L.name}, ${DIFF[S.diff].name}, ${end}, ${mmss(S.t)}`, ...sides().map(p => `${p.n} (${called(p.id) ? called(p.id) + ', ' : ''}${p.human ? 'person' : Sim.common(S, p.id) ? 'shared' : 'computer'}, ${FACTIONS[p.fac].name}): ${money(p.kills)} kills, ${money(p.saves)} saves, ${money(p.dealt)} damage, ${money(p.passed)} got past${Sim.BASES[p.id] ? `, base ${Sim.BASE[p.base].n}, ${money(p.wood)} gold from wood` : ''}. Gold earned ${money(p.got.reduce((a, b) => a + b, 0))}: kills ${money(p.got[0])}, level pay ${money(p.got[1])}, wood ${money(p.got[2])}, coin presses ${money(p.got[3])}${p.presses ? ` (${p.presses} press${p.presses === 1 ? '' : 'es'} at the end)` : ''}; towers worth ${money(p.worth)}`), ...Object.entries(S.lost).map(([l, r]) => `Level ${l} ${CREEPS[r.k].n}: ${r.lives} lives lost`), ...[early()].filter(Boolean), '', 'Chat and events:', ...log.map(line)].join('\n');
  }
  async function copyLog(b) {
    const t = logText(), was = b.textContent; let ok = true; try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); }
    b.textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => { b.textContent = was; }, 1600);
  }
  function heard(who, text, by) { // who: a seat number, or -1 for a friend who has not picked a colour yet
    const d = document.createElement('div'), b = document.createElement('b'), s = SLOTS[who]; b.textContent = (called(who) || by || (s ? s.n : 'Friend')) + ': '; put([playing ? S.level : 0, playing ? S.t : 0, s && by ? `${by} (${s.n})` : s ? full(who) : by || 'Friend', text]); b.style.color = s ? `color-mix(in srgb, ${s.col} 60%, #fff)` : '#fff'; d.append(b, text); $('lines').append(d);
    while ($('lines').children.length > 60) $('lines').firstChild.remove(); $('lines').scrollTop = 1e6; setTimeout(() => d.classList.add('old'), 14000); beep(740, .07, 'sine', .04);
    if (text.startsWith(TO)) { d.classList.add('wish'); if (Net.role !== 'guest') wish(called(who) || by || (s ? s.n : 'Friend'), text.slice(TO.length)); }
  }
  // ---- telling Claude: anybody in the game can ask for a change, without an account ----
  // It travels as a chat line, so everybody sees it, and the host's computer keeps it for the next playtest that is sent.
  // Written alone, it also waits on the writer's own computer and goes to the host the next time they join one.
  const TO = 'To Claude: ', kept = (k, days) => { try { return JSON.parse(store.get(k)).filter(w => w && typeof w.x === 'string' && Date.now() - w.t < days * 864e5).slice(-20); } catch { return []; } };
  const wishes = () => kept('wish', 3).map(w => `- ${w.by}: ${w.x}`).join('\n');
  function wish(by, x) { const l = kept('wish', 3); if (!l.some(w => w.by === by && w.x === x)) store.set('wish', JSON.stringify([...l, { by, x, t: Date.now() }])); }
  const linked = () => Net.role === 'guest' && Net.linked;
  function owed() { if (!linked() || nameless()) return; const l = kept('owed', 14); if (!l.length) return; store.set('owed', '[]'); l.forEach((w, i) => setTimeout(() => linked() ? Net.chat(TO + w.x) : store.set('owed', JSON.stringify([...kept('owed', 14), w])), i * 800)); }
  function asking(v) { $('askBox').hidden = !v; if (!v) return; $('askName').hidden = !!clean(opt.name); $('askOut').textContent = ''; held.clear(); ($('askName').hidden ? $('askText') : $('askName')).focus(); }
  const askText = () => $('askText').value.replace(/\s+/g, ' ').trim(), signs = () => { if (clean($('askName').value) && !clean(opt.name)) { opt.name = $('myName').value = clean($('askName').value); keep(); Net.pick(); seatChat(); } };
  $('bAsk').onclick = $('bAsk2').onclick = () => asking($('askBox').hidden); $('askX').onclick = () => asking(false);
  for (const i of ['askText', 'askName']) $(i).addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') asking(false); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); i === 'askName' ? $('askText').focus() : $('askGo').click(); } });
  $('askGo').onclick = () => {
    signs(); const x = askText(); if (!x) { $('askText').focus(); return; } const parts = x.match(/.{1,180}(?:\s|$)|.{1,180}/g).map(q => q.trim()).filter(Boolean).slice(0, 5);
    if (!linked()) store.set('owed', JSON.stringify([...kept('owed', 14), ...parts.map(q => ({ x: q, t: Date.now() }))])); parts.forEach((q, i) => setTimeout(() => Net.chat(TO + q), i * 300)); $('askText').value = ''; sendable();
    $('askOut').textContent = linked() ? 'Sent. It goes to Claude with the next playtest from this game.' : 'Saved. It goes to Claude with the next playtest you send, or the next time you join a friend.'; setTimeout(() => { if (!askText()) asking(false); }, 2600);
  };
  $('askCopy').onclick = async () => { signs(); const x = askText(); if (!x) { $('askText').focus(); return; } try { await navigator.clipboard.writeText(`To Claude, from ${clean(opt.name) || 'a player'} (Rimewall ${ver(BUILD)}): ${x}`); $('askOut').textContent = 'Copied. Paste it in Discord.'; } catch { $('askOut').textContent = 'Could not copy. Select the text and press Ctrl+C.'; } };
  function openChat() { held.clear(); $('say').placeholder = together() ? 'Enter: chat' : 'Enter: write a note'; $('chat').classList.add('open'); $('say').focus(); $('lines').scrollTop = 1e6; }
  function closeChat() { $('say').value = ''; if (!playing) return; $('say').blur(); $('chat').classList.remove('open'); }
  $('say').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') closeChat(); if (e.key !== 'Enter' || e.isComposing) return; const t = $('say').value.trim().slice(0, 200); if (nameless()) { if (clean(t)) { opt.name = $('myName').value = clean(t); keep(); Net.pick(); $('say').value = ''; seatChat(); invite(); } return; } if (t) Net.chat(t); closeChat(); });
  // With a friend in the menu, the first thing the chat asks for is a name.
  const nameless = () => lobbied() && !clean(opt.name);
  $('say').addEventListener('blur', () => $('chat').classList.remove('open')); $('say').addEventListener('focus', () => $('chat').classList.add('open'));

  // ---- an enemy's page: click a creep, the wave waiting at a gate or a level in the bottom bar. Facts only. ----
  // foe: { id } follows one creep for as long as it lives; { k, l } is its kind as it comes in level l.
  const LORE = ['They come first because nobody could stop them from coming.', 'You hear the pack long before you see it, and you see it only briefly.', 'Men who chose the Winter King over an empty larder.', 'A wall is something that happens to other creatures.', 'Each one wears the iron of a village that said no.', 'What the cold keeps of those who froze on the road.', 'They sing the dead back onto their feet, and the song carries.', 'Too proud to land, too hungry to turn back.', 'The mountain got up and went for a walk.', 'He has never lost a siege. He has never needed to hurry.', 'Three graves of grudge, held together by habit.', 'Cut it, and the frost closes the wound before the blade is out.'];
  let foe = null, foeKey = '';
  const foeAt = (tx, ty) => { let best = null, bd = 1e9; for (const k of S.creeps) { const d = Math.hypot(k.x - tx, k.y - (CREEPS[k.k].air ? .5 : 0) - ty); if (d < Math.max(.75, Art.SIZE[k.k] * .6) && d < bd) { bd = d; best = k; } } return best; };
  // The wave that waits outside a gate: the same ground gates.js keeps clear for it.
  const waitAt = (tx, ty) => { if (S.level >= Sim.len(S)) return null; const w = Sim.levelInfo(S, S.level + 1); return Sim.SPAWNS.some((s, i) => { if (!w.from[i]) return false; const [dx, dy] = Gates.out(Sim, s); return !dx && !dy ? false : dy ? (ty - s.y) * dy > .4 && (ty - s.y) * dy < 4.5 && Math.abs(tx - s.x) < 6 : Math.abs(ty - s.y) < 3 && (tx - s.x) * dx > .4 && (tx - s.x) * dx < 5; }) ? { k: w.k, l: S.level + 1 } : null; };
  function foeCard() {
    const b = $('foe'), live = foe && foe.id ? S.creeps.find(k => k.id === foe.id) : null; if (foe && foe.id && !live) foe = { k: foe.k, l: foe.l, gone: 1 }; // it fell or got through: its page stays, as the kind it was
    if (!foe || !playing) { if (!b.hidden) { b.hidden = true; foeKey = ''; } foe = null; return; }
    const k = live ? live.k : foe.k, s = CREEPS[k], l = live ? live.l : foe.l, w = Sim.levelInfo(S, Math.max(1, l)), tr = S.rules.trick && s.boss ? Sim.trick(k).d : '', key = [k, l, live ? live.id : foe.gone ? 'gone' : 'kind'].join();
    if (key !== foeKey) {
      foeKey = key; b.hidden = false;
      const kind = s.boss ? 'Boss' : s.air ? 'Flier' : s.c > 7 ? 'Swarm' : 'Creep', trait = [s.heal ? 'Heals the creeps near it. More of them do not heal faster, and a creep can be healed for half its health in all, no more.' : '', s.free ? 'Cannot be slowed or frozen for long.' : '', s.air ? 'Flies over every wall, from one opening to the next.' : '', tr ? tr + '.' : '', !s.heal && !s.free && !s.air && !s.boss ? s.d + '.' : ''].filter(Boolean).join(' ');
      b.innerHTML = `<button id="foeX" aria-label="Close">×</button><div class="hd"><canvas></canvas><div><h3>${s.n}</h3><em>${kind}, level ${l}, ${s.air ? 'in the air' : 'on the ground'}</em></div></div><hr>
        <p><b>Health</b> <span id="foeH"></span></p><div class="bar"><i id="foeB"></i></div>
        <p><b>Speed</b> <span id="foeS"></span></p>
        <p><b>${live ? 'Came with' : 'Comes as'}</b> ${w.n} in the level${(u => u.length > 1 ? `: ${u[0]} at a big gate, ${u[u.length - 1]} at a small one` : w.from.filter(n => n).length > 1 ? `, ${u[0]} a gate` : '')([...new Set(w.from.filter(n => n))].sort((a, b) => b - a))}</p><hr>
        <p><b>Weak to</b> ${s.weak.length ? names(s.weak) + `, +${Math.round((Sim.WEAK - 1) * 100)}% damage` : 'nothing'}</p>
        <p><b>Resists</b> ${s.res.length ? names(s.res) + ', half damage' : 'nothing'}</p><hr>
        <p><b>Trait</b> ${trait}</p>
        <p><b>If it gets through</b> −${s.life || 1} ${(s.life || 1) === 1 ? 'life' : 'lives'}</p>
        <p><b>Pays</b> <span class="c" id="foeG"></span> gold when it falls</p>
        <p id="foeN"></p><hr><p class="lore">${LORE[k] || ''}</p>`;
      Art.icon(b.querySelector('canvas'), q => { q.translate(0, -.08); Art.creep(q, k, 0); }, 1.45 / Art.SIZE[k] * (k ? 1 : 1.25)); $('foeX').onclick = () => { foe = null; foeCard(); };
    }
    const hp = live ? Math.max(0, live.hp) : w.hp, mx = live ? live.mx : w.hp, sp = s.sp * (live ? (live.fast || 1) * (live.sl > 0 && !s.free ? 1 - live.sf : 1) : 1);
    const set = (id, v) => { const e = $(id); if (e.dataset.v !== v) { e.dataset.v = v; e.innerHTML = v; } };
    set('foeH', live ? `${num(hp)} of ${num(mx)}` : foe.gone ? `gone. ${num(mx)} each` : `${num(mx)} each`); $('foeB').style.width = (mx ? hp / mx * 100 : 0) + '%';
    set('foeS', `${+sp.toFixed(1)} tiles a second${live && sp < s.sp - .01 ? `, slowed from ${s.sp}` : ''}`); { const g = live ? live.b : w.gold; set('foeG', g < 10 && Math.abs(g - Math.round(g)) > .04 ? g.toFixed(1) : String(Math.round(g))); }
    set('foeN', live ? [live.ug ? 'In a shell of ice: nothing hurts it before Gray' : '', live.sl > 0 && !s.free ? `Slowed by ${Math.round(live.sf * 100)}%` : '', live.pt > 0 ? 'Poisoned' : '', live.sh > 0 ? `Cursed: takes ${Math.round((live.sa || .25) * 100)}% more damage` : '', live.ck ? 'Cracked by a team strike' : '', live.hl >= Sim.HEALS ? 'Cannot be healed any more' : live.hl > 0 ? `Healed for ${Math.round(live.hl * 100)}% of its health so far, ${Sim.HEALS * 100}% at most` : ''].filter(Boolean).map(x => `<span>${x}</span>`).join('') : '');
  }

  let infoKey = ''; function info() {
    tip(); const t = sel && playing && S.towers.find(t => t.id === sel), b = $('info'); if (!t) { b.hidden = true; infoKey = ''; sel = 0; eye = false; return; }
    const own = ours(t), T = Sim.typ(S, t), up = Sim.upCost(S, t), key = [t.id, t.lv, t.md, String(t.rl), String(t.ec), Sim.boost(S, t), up, sureOf(t) ? 1 : 0].join();
    if (key !== infoKey) {
      infoKey = key; b.hidden = false; const ask = sureOf(t), pick = own && t.lv === Sim.MAXLV - 1 && T.fin;
      // The buttons come first and the card keeps its corner, so nothing below can push them out from under the pointer.
      // Selling is confirmed on the other side of the row, where Aim was, so no number of clicks on one spot can sell a tower.
      b.innerHTML = `<h3>${T.n}${T.vn ? `<em>${T.vn}</em>` : ''}</h3>${T.vn ? `<p class="vd">${T.vd}</p>` : ''}<div class="pips" title="Level ${t.lv} of ${Sim.MAXLV}">${Array.from({ length: Sim.MAXLV }, (_, i) => `<i class="${i < t.lv ? 'on' : ''}"></i>`).join('')}<span>Level ${t.lv}${pick ? '. Last upgrade: pick one' : ''}</span></div>${t.o === seat ? '' : `<p>${nm(t.o)}’s tower</p>`}` + (own ? `<div class="btns${pick ? ' two' : ''}"><button id="iU"></button>${pick ? '<button id="iV"></button>' : ''}${ask ? `<button id="iY">Yes, sell</button><button id="iN">Keep it</button>` : `${turnable(t, T) ? `<button id="iT" title="Turns it to the next straight lane beside it (R)">Rotate <kbd>R</kbd></button>` : aims(T) ? `<button id="iM" title="Which creep it shoots">Aim: ${['first', 'strongest', 'nearest'][t.md]}</button>` : ''}<button id="iS" title="Asks before it sells (X)">Sell for ${money(Sim.refund(t))} <kbd>X</kbd></button><button id="iX" title="Drag a box over your towers and sell them together. It asks first. Key X with no tower chosen">Sell several</button>`}</div>` : '') +
        `<div class="more">${own && up && !pick ? '<div class="ba"><canvas></canvas><span>→</span><canvas></canvas></div>' : ''}${stats(T, t.lv, Sim.boost(S, t), own && up)}${traits(T)}${ground(t) ? `<p class="tr">${ground(t)}</p>` : ''}<p class="tr">Dealt <span id="dealt"></span> damage</p></div>`;
      b.querySelectorAll('.ba canvas').forEach((e, i) => Art.icon(e, q => { q.translate(0, .12); Art.tower(q, S.P[t.o].fac, t.k, t.lv + i, tint(t.o)); }, .74)); eye = false;
      if (own) {
        // Upgrades act on the press, not the release, so a card redrawn in between never swallows one.
        $('iU').onpointerenter = () => { eye = true; }; $('iU').onpointerleave = () => { eye = false; }; $('iU').onpointerdown = e => { if (!e.button) { e.preventDefault(); up_(0); } }; $('iU').onclick = e => { if (!e.detail) up_(0); }; if (pick) { $('iV').onpointerdown = e => { if (!e.button) { e.preventDefault(); up_(1); } }; $('iV').onclick = e => { if (!e.detail) up_(1); }; }
        if (ask) { $('iY').onclick = () => sell_(); $('iN').onclick = () => { sure = null; info(); }; } else { $('iS').onclick = () => sell_(); $('iX').onclick = () => manyOn(true); if ($('iT')) $('iT').onclick = () => turn_(); if (aims(T)) $('iM').onclick = () => { act({ a: 'aim', id: t.id }); info(); }; }
      }
    }
    if (own) { const short = up - Math.floor(me().gold), cost = short > 0 ? `<span class="c">${money(up)}</span>, ${money(short)} short` : `<span class="c">${money(up)}</span>`, two = t.lv === Sim.MAXLV - 1 && T.fin;
      // The last upgrade is a choice of two: each button says what the tower becomes.
      [$('iU'), two && $('iV')].forEach((e, i) => { if (!e) return; const h = !up ? '<b>Fully upgraded</b>' : two ? `<canvas class="fl"></canvas><b>${T.fin[i].n}</b><span class="vd">${T.fin[i].d}</span><span>${cost}</span>` : `<b>Upgrade to level ${t.lv + 1} <kbd>U</kbd></b><span>${cost}</span>`; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; const cv = e.querySelector('.fl'); if (cv) { const z = cv.width = cv.height = 168, q = cv.getContext('2d'); q.translate(z / 2, z * .7); q.scale(48, 48); Art.final(q, S.P[t.o].fac, t.k, i, tint(t.o), 1.3, 48); } } /* the picture of what the tower becomes: a fact, not advice */ e.className = !up ? 'max' : short > 0 ? 'poor' : ''; }); }
    $('dealt').textContent = money(t.dealt); anchor();
  }
  // Keep the card beside its tower while the camera moves. On phones it sits at the bottom instead.
  function anchor() {
    const b = $('info'), t = !b.hidden && S.towers.find(t => t.id === sel); if (!t) return; if (innerWidth <= 620) { b.style.transform = ''; return; }
    const q = P(t.x, t.y), x = q[0] / dpr, y = q[1] / dpr, r = c / dpr, w = b.offsetWidth, h = 470, sw = cv.width / dpr, sh = cv.height / dpr;
    b.style.transform = `translate(${Math.max(6, Math.min(sw - w - 6, x + r + w > sw ? x - r - w : x + r))}px,${Math.max(6, Math.min(sh - h - 6, y - 70))}px)`;
  }
  function up_(f) { const id = sel || (hover ? towerAt(hover) : 0), t = S.towers.find(t => t.id === id); if (!t) return; sure = null; if (!Sim.upCost(S, t)) { hud(); return; } if (f == null && t.lv === Sim.MAXLV - 1 && Sim.typ(S, t).fin) { toast('The last upgrade is a choice of two. Pick one on its card.'); sel = t.id; hud(); return; } const e = act(f == null ? { a: 'up', id: t.id } : { a: 'up', id: t.id, f }); e ? toast(e) : beep(520, .14, 'triangle', .06, 880); hud(); }
  // A sale can be taken back for six seconds: the button says so, and Y presses it.
  let undoT; function undoOn(n) { const b = $('undo'); clearTimeout(undoT); b.hidden = !n; if (!n) return; b.textContent = (n > 1 ? `Take back the ${n} sales` : 'Take back the sale') + ' (Y)'; b.classList.remove('run'); void b.offsetWidth; b.classList.add('run'); undoT = setTimeout(() => { b.hidden = true; }, 6000 / Math.max(1, speed)); }
  $('undo').onclick = () => { if ($('undo').hidden) return; undoOn(0); const e = act({ a: 'back' }); if (e) toast(e); else { toast('The sale is taken back', 0); beep(520, .14, 'triangle', .06, 880); } routeKey = ''; hud(); };
  // Selling asks first. X answers yes to its own question, except right after an upgrade.
  let sure = null; const sureOf = t => sure && sure[0] === t.id && performance.now() - sure[1] < 4000;
  function sell_() { const t = S.towers.find(t => t.id === sel); if (!t || !ours(t)) return;
    if (!sureOf(t)) { sure = [t.id, performance.now()]; info(); setTimeout(() => { if (sel === t.id) info(); }, 4100); return; }
    if (performance.now() - sure[1] < 250) return; burst(t.x, t.y, '#a98a6e', 12); act({ a: 'sell', id: t.id }); sel = 0; sure = null; routeKey = ''; beep(400, .12, 'triangle', .05, 220); undoOn(1); hud(); }
  // ---- your base: one building, one upgrade button ----
  let raised = 0, townKey = '', townOn = false; const showTown = v => { townOn = v; townKey = ''; if (v) sel = 0; hud(); };
  // What the next step gives, against what its owner has now.
  const harder = l => Math.round(((1 + Sim.BASE[l + 1].dmg) / (1 + Sim.BASE[l].dmg) - 1) * 100), richer = (i, l) => Sim.wood(S, i, l + 1) - Sim.wood(S, i, l);
  const price = i => Sim.BASE[i].cost + Sim.BASE[i].each * S.P.filter(p => Sim.owner(S, p.id) === seat).length; // the same sum as the rules' baseCost, for any step
  function townPanel() {
    const p = me(), n = Sim.baseCost(S, seat), l = p.base, B = Sim.BASE, key = [playing, townOn, l, n, n <= p.gold, seat].join(); if (key === townKey) return; townKey = key;
    const b = $('bTown'); b.hidden = !playing; b.className = n && n <= p.gold ? 'can' : ''; b.innerHTML = `<kbd>G</kbd><canvas width="160" height="120"></canvas><span>${n ? `Base <span class="c">${money(n)}</span><small>${l ? `Damage ${Math.round(Sim.BASE[l].dmg * 100)} → ${Math.round(Sim.BASE[l + 1].dmg * 100)}%` : `All towers +${Math.round(Sim.BASE[1].dmg * 100)}%`}</small>` : 'Your base<small>Fully upgraded</small>'}</span>`; { const x = b.querySelector('canvas'), q = x.getContext('2d'); q.translate(80, 86); q.scale(40, 40); Art.hall(q, l, SLOTS[seat].col, 1); Art.relief(x, 0); } b.setAttribute('aria-expanded', townOn);
    const e = $('town'); e.hidden = !townOn || !playing; document.body.classList.toggle('townOn', !e.hidden); if (e.hidden) return;
    const m = B[l + 1], gain = (v, t) => `<li><b>${v}</b><span>${t}</span></li>`;
    e.innerHTML = `<h3><span>Your base</span><button id="tX" aria-label="Close">×</button></h3><div class="hall"><figure><canvas></canvas><figcaption>${B[l].n}</figcaption></figure>${n ? `<b>→</b><figure><canvas></canvas><figcaption>${m.n}</figcaption></figure>` : ''}</div>
      ${n ? `<ul class="gain">${gain(`+${Math.round(B[l + 1].dmg * 100)}%`, l ? `damage, every tower you own (now +${Math.round(B[l].dmg * 100)}%)` : 'damage, every tower you own')}${gain(`+${money(richer(seat, l))}`, 'gold every level')}</ul>` : ''}<table class="steps"><tr><th></th><th>All towers</th><th>Gold a level</th><th>Price</th></tr>${B.map((b, i) => `<tr class="${i === l ? 'cur' : i < l ? 'was' : ''}"><td>${b.n}</td><td>${b.dmg ? `+${Math.round(b.dmg * 100)}%` : '0'}</td><td>${money(Sim.wood(S, seat, i))}</td><td>${i > l ? money(price(i)) : i === l ? 'now' : ''}</td></tr>`).join('')}</table>${n ? `<button id="tU" class="${n <= p.gold ? 'prime' : 'poor'}">Upgrade to ${m.n} <span class="c">${money(n)}</span></button>` : '<p>Fully upgraded</p>'}`;
    e.querySelectorAll('canvas').forEach((x, i) => { x.width = 220; x.height = 220; const q = x.getContext('2d'); q.translate(110, 158); q.scale(52, 52); Art.hall(q, l + i, SLOTS[seat].col, 1); Art.relief(x, 0); });
    $('tX').onclick = () => showTown(false); if (n) $('tU').onclick = () => { if (performance.now() - raised < 700) return; raised = performance.now(); const r = act({ a: 'town', to: l }); if (r) toast(r); else { showTown(false); return; } hud(); };
  }
  $('bTown').onclick = () => showTown(!townOn);
  function coach() {
    const mine = playing ? S.towers.filter(t => t.o === seat) : [], n = mine.length; let m = '';
    if (playing && !S.over && opt.seen < 2) {
      if (n < 4) m = `Your gold is in the yellow box at the bottom left. Your area has ${SLOTS[seat].n.toLowerCase()} marks at its corners${common_() ? `, and ${trio_() ? 'all three of you' : 'you both'} build in ${common_().n}${S.map === 'tri' ? '' : ' at the bottom'}` : ''}. Press 1 to 5 for a tower, then click to build one or drag to build a row, with a gap at one end. Hold Shift to keep building. A right click or Escape cancels. WASD or right-drag moves the camera.`;
      else if (n < 14) m = 'Add a second wall two tiles from the first, with its gap at the other end, so creeps zigzag.';
      else if (S.level < 5 && !mine.some(t => t.k === 3)) m = 'Level 4 is all fliers, and they ignore walls. Anti-air towers hit them hardest.';
      else if (S.level < 8 && !mine.some(t => t.lv > 1)) m = 'Point at a tower to see its numbers. Press U or click it to upgrade. Every level changes how it looks.';
    }
    $('coach').classList.toggle('top', SLOTS[seat].y > H / 2);
    if ($('coach').textContent !== m) $('coach').textContent = m;
  }

  // ---- input: with a tower picked, dragging builds; otherwise dragging moves the map. Two fingers always move and zoom. ----
  const pix = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
  const at = e => { const [x, y] = pix(e); return [Math.round((x - ox) / c), Math.round((y - oy) / c)]; };
  const inside = h => h[0] >= 0 && h[1] >= 0 && h[0] < W && h[1] < H, ptr = new Map(); let over = null, pan = null, pinch = 0; // over: the tile under the mouse, on the map or beside it
  // A refused build says why right at the cursor, where the eyes are. In a drag only running out of gold is said, once.
  let nearT, built = 0, dry = false; function refuse(m) { if (!mouse) { toast(m); return; } if (m === 'Not enough gold') { const p = $('purse'); p.classList.remove('short'); void p.offsetWidth; p.classList.add('short'); } const e = $('near'); e.textContent = m; e.style.transform = `translate(${Math.max(6, Math.min(innerWidth - 220, mouse.x + 16))}px,${Math.max(6, mouse.y - 34)}px)`; e.classList.add('on'); clearTimeout(nearT); nearT = setTimeout(() => e.classList.remove('on'), 1300); beep(150, .12, 'square', .03); }
  function place(h, quiet) { if (S.over) return false; const e = act({ a: 'build', k: pick, x: h[0], y: h[1] }); if (e) { if (!quiet) refuse(e); else if (e === 'Not enough gold' && !dry) { dry = true; refuse(e); } } else { built++; beep(230, .09, 'square', .04, 170); } hud(); return !e; }
  // One step back, the same for Escape and for a right click: the ping, the picked tower, the question before a sale, the base, the chosen tower, the look at another area.
  // ---- selling several at once (Marty: "a drag and pick tower to delete ... if you want a large reset") ----
  // A mode: drag a box over the map and your own towers in it are marked. Nothing is sold until the question in the bar
  // above the towers is answered, and that bar is never under the pointer where the drag ended.
  let many = null; // { ids: towers marked, box: [x0, y0, x1, y1] in tiles while dragging, t: when the question came up }
  const inBox = (t, b) => t.x >= Math.min(b[0], b[2]) - .5 && t.x <= Math.max(b[0], b[2]) + .5 && t.y >= Math.min(b[1], b[3]) - .5 && t.y <= Math.max(b[1], b[3]) + .5;
  function manyBar() {
    const b = $('many'); if (!many || !playing) { b.hidden = true; return; } const l = S.towers.filter(t => many.ids.has(t.id) && ours(t)), n = l.length, gold = l.reduce((a, t) => a + Sim.refund(t), 0); b.hidden = false;
    b.innerHTML = n ? `<b>Sell ${n} tower${n === 1 ? '' : 's'} for ${money(gold)} gold?</b><button id="mY">Yes, sell ${n === 1 ? 'it' : 'them'}</button><button id="mN">Keep ${n === 1 ? 'it' : 'them'}</button><small>Drag again to add more. A click on a marked tower takes it out.</small>` : '<b>Sell several</b><small>Drag a box over your own towers. Nothing is sold before you say yes. Right click or Escape leaves.</small><button id="mN">Leave</button>';
    $('mN').onclick = () => manyOn(false); if (n) $('mY').onclick = () => { if (performance.now() - many.t < 300) return; for (const t of l) { burst(t.x, t.y, '#a98a6e', 8); act({ a: 'sell', id: t.id }); } toast(`Sold ${n} tower${n === 1 ? '' : 's'} for ${money(gold)} gold`, 0); manyOn(false); routeKey = ''; beep(400, .12, 'triangle', .05, 220); undoOn(n); hud(); };
  }
  function manyOn(on) { many = on ? { ids: new Set(), box: null, t: 0 } : null; if (on) { pick = -1; sel = 0; sure = null; foe = null; if (aim) aiming(false); } cv.classList.toggle('many', !!on); manyBar(); infoKey = ''; hud(); }
  function manyDraw() {
    if (!many) return; const b = many.box, l = S.towers.filter(t => ours(t) && (many.ids.has(t.id) || b && inBox(t, b)));
    g.save(); g.lineWidth = Math.max(2, c * .09); g.strokeStyle = '#ff8d8a'; g.fillStyle = '#d2323a40'; for (const t of l) { const q = P(t.x, t.y); g.fillRect(q[0] - c * .46, q[1] - c * .46, c * .92, c * .92); g.strokeRect(q[0] - c * .46, q[1] - c * .46, c * .92, c * .92); }
    if (b) { const q = P(Math.min(b[0], b[2]), Math.min(b[1], b[3])), w = Math.abs(b[2] - b[0]) * c, h = Math.abs(b[3] - b[1]) * c; g.setLineDash([c * .3, c * .2]); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(q[0], q[1], w, h); g.fillStyle = '#ffffff14'; g.fillRect(q[0], q[1], w, h); }
    g.restore();
  }
  function back() { if (many) manyOn(false); else if (aim) aiming(false); else if (pick >= 0) pick = -1; else if (sure) sure = null; else if (townOn) townOn = false; else if (sel) sel = 0; else if (foe) foe = null; else if (view !== -1) view = -1; else return; infoKey = ''; hud(); }
  cv.addEventListener('pointerdown', e => {
    if (playing && !e.button && (aim || e.altKey)) { const [x, y] = pix(e); e.preventDefault(); ping((x - ox) / c, (y - oy) / c); return; }
    if (!playing || e.button > 2) return; try { cv.setPointerCapture(e.pointerId); } catch { } ptr.set(e.pointerId, pix(e));
    if (ptr.size === 2) { drag = null; hover = null; pan = null; const [a, b] = [...ptr.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); return; }
    // Right or middle button: move the camera, whatever is picked. A right click that never moved puts the tower down.
    if (e.button > 0) { drag = null; hover = null; pan = { p: pix(e), moved: 0, right: e.button === 2 }; cv.style.cursor = 'grabbing'; return; }
    if (many) { const [x, y] = pix(e), tx = (x - ox) / c, ty = (y - oy) / c; many.box = [tx, ty, tx, ty]; return; }
    const h = at(e), id = inside(h) && S.grid[h[1] * W + h[0]]; built = 0; dry = false;
    // With a tower picked a click builds and does nothing else: on a tower or a base it says why not, and the tower stays picked.
    if (pick >= 0) { drag = h; hover = h; if (e.pointerType === 'mouse') place(h); else pan = { p: pix(e), tap: h }; return; }
    if (id) { sel = id; pan = { p: pix(e), moved: 1 }; hud(); return; }
    { const b = e.button ? -1 : baseAt(h); if (b >= 0) { if (b === seat) showTown(true); else toast(Sim.common(S, b) ? `The shared base: ${Sim.wood(S, b)} gold a level, split between you` : `${nm(b)}’s base: ${Sim.BASE[S.P[b].base].n}, ${Sim.wood(S, b)} gold a level from wood`, 0); return; } }
    pan = { p: pix(e), moved: 0 };
  });
  cv.addEventListener('pointermove', e => {
    const q = pix(e), h = at(e); over = e.pointerType === 'mouse' ? h : null;
    if (ptr.size === 2 && ptr.has(e.pointerId)) { const o = ptr.get(e.pointerId); ptr.set(e.pointerId, q); const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); cam.x -= (q[0] - o[0]) / 2 / c; cam.y -= (q[1] - o[1]) / 2 / c; if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; return; }
    if (many && many.box) { many.box[2] = (q[0] - ox) / c; many.box[3] = (q[1] - oy) / c; return; }
    if (drag) { hover = inside(h) ? h : null; if (hover && (h[0] !== drag[0] || h[1] !== drag[1])) { if (pan && pan.tap) { place(pan.tap, 1); pan = null; } drag = h; if (!S.grid[h[1] * W + h[0]]) place(h, 1); } return; }
    if (pan) { cam.x -= (q[0] - pan.p[0]) / c; cam.y -= (q[1] - pan.p[1]) / c; if (Math.hypot(q[0] - pan.p[0], q[1] - pan.p[1]) > 3) pan.moved = 1; pan.p = q; camera(); return; }
    if (e.pointerType === 'mouse') hover = inside(h) ? h : null;
  });
  // As in Warcraft 3 the tower is put down once it is built, unless Shift is held (or "Keep building" is on in the options). A finger has no Shift and keeps it.
  const up = e => { if (many && many.box) { const b = many.box, tiny = Math.hypot(b[2] - b[0], b[3] - b[1]) < .35, hit = S.towers.filter(t => ours(t) && inBox(t, tiny ? [Math.round(b[0]), Math.round(b[1]), Math.round(b[0]), Math.round(b[1])].map((v, i) => v + (i < 2 ? .45 : -.45)) : b)); many.box = null; if (e.type === 'pointerup') { if (tiny) for (const t of hit) many.ids.has(t.id) ? many.ids.delete(t.id) : many.ids.add(t.id); else for (const t of hit) many.ids.add(t.id); if (hit.length) many.t = performance.now(); manyBar(); } }
    else if (e.type === 'pointerup' && pan && pan.tap && ptr.size === 1) place(pan.tap); else if (pan && !pan.moved) { if (pan.right) back(); else { const [x, y] = pix(e), tx = (x - ox) / c, ty = (y - oy) / c, k = e.type === 'pointerup' && playing ? foeAt(tx, ty) : null, wt = k || e.type !== 'pointerup' || !playing ? null : waitAt(tx, ty); if (k) foe = { id: k.id, k: k.k, l: k.l }; else if (wt) foe = wt; else if (sel) sel = 0; else foe = null; hud(); } } // a click on a creep or on the waiting wave opens its page; a click on bare ground closes the tower's card first, then the page
    if (e.type === 'pointerup' && drag && built && pick >= 0 && e.pointerType === 'mouse' && !e.shiftKey && !opt.sticky) { pick = -1; hud(); } ptr.delete(e.pointerId); drag = pan = null; cv.style.cursor = ''; pinch = 0; if (e.pointerType !== 'mouse') hover = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!drag) hover = null; });
  cv.addEventListener('wheel', e => { e.preventDefault(); if (playing) zoomAt(Math.exp(-e.deltaY * .0015), ...pix(e)); }, { passive: false });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  const choose = i => { if (!playing) return; if (many) manyOn(false); pick = pick === i ? -1 : i; sel = 0; hud(); };
  $('build').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) choose(+b.dataset.b); });
  $('wave').addEventListener('click', e => { const b = e.target.closest('.wv[data-w]'); if (b && playing) { const l = +b.dataset.w; foe = { k: Sim.levelInfo(S, l).k, l }; hud(); } });
  $('info').addEventListener('contextmenu', e => { e.preventDefault(); back(); });
  $('rows').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b && playing) look(+b.dataset.l); });
  function look(i) { view = i; goTo(i, !wide() || c > fit * 1.02); hud(); }
  $('bMap').onclick = () => { if (c > fit * 1.02 || off()) whole(); else goTo(seat, true); };
  // A pause says so in large letters over the map, and names who pressed it, or a friend takes it for a crash.
  let pauser = -1, wants = {}, asked = null; const setSpeed = v => { speed = v; speedLabel(); };
  // Going faster takes more than half of the people, like the vote on the next level.
  // wants: seat → the speed that player asked for. asked: [seat, speed] of whoever asks for more than the match runs at.
  const who = i => called(i) || nm(i);
  function speedLabel() { const b = $('bSpeed'), a = asked && asked[1] > speed ? asked : null; const all = Object.values(wants), yes = a ? all.filter(x => x >= a[1]).length : 0, need = Math.floor(all.length / 2) + 1; b.textContent = a ? `${speed}× · ${a[1]}×? ${yes}/${need}` : speed + '×'; b.classList.toggle('ask', !!a && a[0] !== seat); b.title = !a ? 'Game speed (F)' : a[0] === seat ? `You asked for ${a[1]}×. It starts when ${need} of you have pressed F.` : `${who(a[0])} asks for ${a[1]}×. Press F to agree.`; }
  function speedWish(w) { const was = asked; asked = null; for (const i in w) if (w[i] > speed && (!asked || w[i] > asked[1])) asked = [+i, w[i]]; speedLabel(); if (asked && asked[0] !== seat && (wants[seat] || 1) < asked[1] && (!was || was[0] !== asked[0] || was[1] !== asked[1])) toast(`${who(asked[0])} asks for ${asked[1]}×. Press F to agree`, 0, 3500); }
  function tally() { if (!playing || Net.role === 'guest') return; if (wants[seat] == null) wants[seat] = together() ? 1 : speed; const w = {}; for (const i of [seat, ...Net.seats()]) w[i] = wants[i] || 1; wants = w; const v = Object.values(w).sort((a, b) => b - a)[Math.floor(Object.keys(w).length / 2)] || 1; /* the speed more than half want, like the vote on the next level; two people still both have to agree */ if (v !== speed) setSpeed(v); speedWish(w); }
  const want = (i, v) => { if (v < speed) for (const j in wants) wants[j] = Math.min(wants[j], v); wants[i] = v; tally(); }; // slowing down settles it: nobody is left asking
  const pause = (v, by = -1) => { paused = v; pauser = v ? by : -1; $('bPause').textContent = v ? 'Play' : 'Pause'; $('bPause').classList.toggle('on', !!v); const e = $('halt'); e.hidden = !v || !playing || S.over || !!clip; if (!v) return; e.innerHTML = `<strong>${hold ? 'Waiting' : 'Paused'}</strong><p>${hold ? 'Your friend is choosing a color. Press here to start without them.' : (SLOTS[by] && together() ? (by === seat ? 'You' : nm(by)) + ' paused the game. ' : '') + 'Press here or Space to play on.'}</p>`; };
  $('halt').onclick = () => $('bPause').click();
  $('bPause').onclick = () => { if (!playing || S.over) return; if (Net.role === 'guest') Net.ask({ p: !paused }); else { if (hold) { hold = false; waived = true; } pause(!paused, seat); Net.flush(true); } };
  $('bSpeed').onclick = () => { const mine = wants[seat] || (together() ? 1 : speed), v = asked && asked[0] !== seat && asked[1] > mine ? asked[1] : mine % 3 + 1; if (Net.role === 'guest') { wants[seat] = v; Net.ask({ sp: v }); } else want(seat, v); if (together() && v > speed && !(asked && asked[0] !== seat && asked[1] >= v)) setTimeout(() => { if (speed < v && (wants[seat] || 1) === v) toast(`Asked for ${v}×. It starts when one more of you presses F`, 0, 2600); }, 250); };
  $('bOpt').onclick = e => { e.stopPropagation(); sendable(); $('opts').hidden = !$('opts').hidden; $('bOpt').setAttribute('aria-expanded', !$('opts').hidden); };
  addEventListener('pointerdown', e => { if (!e.target.closest('#opts,#bOpt')) { $('opts').hidden = true; $('bOpt').setAttribute('aria-expanded', false); } });
  $('bNext').onclick = () => { if (!opt.music) $('bMusic').click(); Music.next(); }; $('bLog').onclick = () => copyLog($('bLog'));
  Music.first(Math.floor(Math.random() * 99)); Music.onsong(n => { $('song').textContent = 'Now playing: ' + n; if (playing) toast('♪ ' + n, 0); });
  const breeze = () => Music.wind(opt.sound && !document.hidden ? .35 + Math.min(1, sky[3]) * .65 : 0);
  // Music and sound effects each have their own picture, and the picture itself changes when one is off: a note or a speaker
  // with a red stroke through it, so the state reads without a word.
  const ICON = (k, on) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${k === 'music' ? '<path d="M9 18V6l10-2v12"/><ellipse cx="6.5" cy="18" rx="2.6" ry="2.1" fill="currentColor"/><ellipse cx="16.5" cy="16" rx="2.6" ry="2.1" fill="currentColor"/>' : `<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/>${on ? '<path d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>' : ''}`}${on ? '' : '<path d="M3.5 3.5l17 17" stroke="#ff5a4f" stroke-width="2.6"/>'}</svg>`;
  const fxSay = () => { $('bSound').setAttribute('aria-pressed', opt.sound); $('bFx').setAttribute('aria-pressed', opt.sound); $('bFx').innerHTML = ICON('fx', opt.sound); $('bFxT').innerHTML = `${ICON('fx', opt.sound)}<span>Sounds: ${opt.sound ? 'on' : 'off'}</span>`; }; fxSay();
  $('bSound').onclick = $('bFx').onclick = $('bFxT').onclick = e => { e.stopPropagation(); opt.sound = !opt.sound; breeze(); fxSay(); keep(); };
  const tune = () => { $('bMusic').setAttribute('aria-pressed', opt.music); $('bNote').setAttribute('aria-pressed', opt.music); $('bNote').innerHTML = ICON('music', opt.music); $('bTune').innerHTML = `${ICON('music', opt.music)}<span>Music: ${opt.music ? 'on' : 'off'}</span>`; }; tune(); // the buttons say what is saved, from the first moment
  $('iVol').value = opt.vol ?? 50; Music.loud($('iVol').value / 100); $('iVol').oninput = () => { opt.vol = +$('iVol').value; Music.loud(opt.vol / 100); keep(); }; $('iVol').onchange = () => $('iVol').blur(); // blur: the arrow keys belong to the map again
  const music = () => { tune(); Music.set(opt.music && !document.hidden); breeze(); };
  $('bMusic').onclick = $('bNote').onclick = $('bTune').onclick = e => { e.stopPropagation(); opt.music = !opt.music; music(); keep(); };
  addEventListener('pointerdown', e => { if (!Music.state.on && opt.music && !e.target.closest('#bMusic,#bNote,#bTune,#bFx,#bFxT')) music(); });
  addEventListener('click', e => { if (opt.music && Music.state.ctx !== 'running') music(); });
  const toggles = () => { $('bPath').setAttribute('aria-pressed', opt.path); $('bTeam').setAttribute('aria-pressed', opt.team); $('meter').hidden = !opt.team; /* the minimap always stays: Marty lost it with the scores */ if (opt.team) putMeter(); };
  const motion = () => $('bCalm').setAttribute('aria-pressed', !calm); $('bCalm').onclick = () => { calm = opt.calm = !calm; motion(); keep(); }; motion();
  $('bPath').onclick = () => { opt.path = !opt.path; toggles(); keep(); }; $('bKeep').setAttribute('aria-pressed', !!opt.sticky); $('bKeep').onclick = () => { opt.sticky = !opt.sticky; $('bKeep').setAttribute('aria-pressed', !!opt.sticky); keep(); }; $('bTeam').onclick = () => { opt.team = !opt.team; toggles(); keep(); hud(); };
  // A match takes the whole screen, unless that is switched off beside the Start button. Escape stays with the game where the browser allows it.
  async function big() { if (opt.fs === false || !document.fullscreenEnabled || document.fullscreenElement) return; try { await document.documentElement.requestFullscreen(); await navigator.keyboard?.lock?.(['Escape']); } catch { } }
  let leftFs = false; document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) { leftFs = false; return; } setTimeout(() => { if (document.hasFocus() && !document.hidden && !document.fullscreenElement) leftFs = true; }, 600); }); // a new tab also ends it, and that is not on purpose
  document.addEventListener('click', e => { if (!leftFs && !e.target.closest?.('#bWide,#bFull,#bSend,#bSend2,#bSend3,#bNew,a,input,textarea')) big(); }, true);
  const fsText = () => { $('bWide').hidden = !document.fullscreenEnabled; $('bWide').textContent = `Matches in full screen: ${opt.fs === false ? 'off' : 'on'}`; $('bWide').title = 'A setting, not what the window is doing now: when on, the game goes to full screen as a match starts.'; $('bWide').setAttribute('aria-pressed', opt.fs !== false); }; $('bWide').onclick = () => { opt.fs = opt.fs === false; fsText(); keep_(); }; const keep_ = () => store.set('opt4', JSON.stringify(opt)); fsText();
  $('bFull').hidden = !document.fullscreenEnabled; $('bFull').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => toast('This browser did not allow full screen')); };
  document.addEventListener('fullscreenchange', () => { $('bFull').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
  $('bMenu').onclick = () => home(); $('bTitle').onclick = () => home(); $('bSetup').onclick = () => setup(true);
  // WASD and the arrow keys slide the camera for as long as they are held.
  const MOVE = { W: [0, -1], A: [-1, 0], S: [0, 1], D: [1, 0], ARROWUP: [0, -1], ARROWLEFT: [-1, 0], ARROWDOWN: [0, 1], ARROWRIGHT: [1, 0] }, held = new Set();
  addEventListener('keyup', e => held.delete(e.key.toUpperCase())); addEventListener('blur', () => held.clear());
  function slide(dt) { if (!held.size || !playing) return; let x = 0, y = 0; for (const k of held) { x += MOVE[k][0]; y += MOVE[k][1]; } const v = Math.min(dt, .1) * cv.width / c * .55; cam.x += x * v; cam.y += y * v; camera(); }
  addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.target.closest('button,input') && $('inv').hidden && $('askBox').hidden && (playing || together())) { e.preventDefault(); openChat(); return; }
    if (clip) { e.preventDefault(); endClip(); return; }
    if (e.key === 'Escape' && !$('end').hidden) { showMap(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !playing) return; const k = e.key.toUpperCase(); if (S.over && !MOVE[k] && k !== 'Z') return;
    if (k >= '1' && k <= '5') choose(+k - 1); else if (k === ' ') { $('bPause').click(); } else if (k === 'F') $('bSpeed').click(); else if (k === 'Z') $('bMap').click(); else if (k === 'M') $('bSound').click(); else if (k === 'U') up_(); else if (k === 'Y') $('undo').click(); else if (k === 'R' && sel && !e.repeat) turn_(); else if (k === 'X' || k === 'DELETE' || k === 'BACKSPACE') { if (!e.repeat) { if (!sel && k === 'X') manyOn(!many); else sell_(); } } else if (k === 'B') $('bMusic').click(); else if (k === 'Q') aiming(!aim); else if (k === 'G') showTown(!townOn); else if (k === 'J') $('bNext').click(); else if (k === 'N') $('callW').click(); else if (k === 'ESCAPE') back();
    else if (MOVE[k]) held.add(k); else if (k === 'P') $('bPath').click(); else if (k === 'T') $('bTeam').click(); else return;
    e.preventDefault();
  });

  // ---- menu, saving, ending ----
  // A clicked button gives the keyboard back, so Enter opens the chat and Space pauses instead of pressing that button again.
  document.addEventListener('click', e => { if (e.detail && playing) e.target.closest?.('button')?.blur(); });
  const keep = () => store.set('opt4', JSON.stringify(opt));
  // Switching maps redraws the position picker and the empty map behind the menu.
  let shown = '', ruleAt = '';
  function pickMap(id) { opt.map = Object.hasOwn(MAPS, id) ? id : 'thirds'; const L = MAPS[opt.map]; if (!L.slots[opt.slot] || shown) opt.slot = L.prefer[0]; menu(); Net.claim(-1); invite(); if (Net.role === 'host') Net.lobby(); } // a friend in the menu sees the map change too
  // The map everybody voted for. A map left behind keeps its gates, for when the vote comes back to it.
  const family = () => { const L = MAPS[opt.map]; return L.of || L.base || opt.map; }, keptMap = {}, polling = () => lobbied() && !!Net.votes && !(room && Net.role === 'guest' && room.on);
  function voted(by) { if (playing) return; const at = family(), k = Net.won(at); if (k && k !== at) { keptMap[at] = opt.map; chose = true; pickMap(keptMap[k] || (k === 'thirds' ? 'thirdsPlus' : k)); if (by) toast(`${by} voted. The map is now ${k === 'thirds' ? 'Three zones each' : MAPS[k].name}`, 0); } else { opts(); Net.lobby(); } }
  const shared_ = () => Net.role === 'guest' && room ? !!room.share : !!opt.share;
  // ---- the setup on one screen: a small picture of every map, and the chosen one large with its seats to click ----
  // How many people a map is made for, and how many are here: the setup marks the maps that suit them and lists those first. A fact, not a choice made for them.
  const FOR = { nine: [1, 2, 3], thirds: [1, 2, 3], duo: [2], side: [2], trio: [1, 3], three: [3], tri: [3] }, people = () => Math.min(3, Net.role === 'host' ? 1 + Net.waiting : Net.role === 'guest' && room && room.names ? Math.max(2, Object.keys(room.names).length) : 1), fits = k => FOR[k] && FOR[k].includes(people()) ? 1 : 0;
  const MAPLINE = { nine: 'The classic: one area each, computers hold the rest.', thirds: 'Three areas each: a whole column or row.', duo: 'For two, in two layouts: a side each two deep, or lanes side by side.', trio: 'Small: three wide rows, one below the other.', tri: 'For three: a road each from the left, top and right, one big middle together.', three: 'For three: a front each, a back under your neighbor, one last room together.' };
  // Where a seat lies on the map, in hundredths of its width and height: the box around all the areas that go with it.
  const seatBox = (L, q) => { const r = q.map(i => L.slots[i]), x0 = Math.min(...r.map(s => s.x)), y0 = Math.min(...r.map(s => s.y)), x1 = Math.max(...r.map(s => s.x + s.w)), y1 = Math.max(...r.map(s => s.y + s.h)); return `--x:${(x0 + RB) / (L.W + 2 * RB) * 100}%;--y:${(y0 + RB) / (L.H + 2 * RB) * 100}%;--w:${(x1 - x0) / (L.W + 2 * RB) * 100}%;--h:${(y1 - y0) / (L.H + 2 * RB) * 100}%`; }, RIM = 1.2, RB = 3; // a rim of woods around the map, so the gates on its edge are whole
  // A map as a picture: woods, the areas, the ways between them, the gates in their colors and the town. big: the seats are buttons on top, so the areas stay plain.
  // The large picture is the match's own ground: the same painter, given the map as the engine would lay it out.
  const likeMap = (L, gate) => {
    const W = L.W, H = L.H, SLOTS = L.slots, ROOMS = L.shared ? [...SLOTS, L.shared] : SLOTS, G = gate && L.gray, Y = G && gate & 2 ? G.yellow : null, SPAWNS = G ? [...L.spawns, ...(gate & 1 ? G.at.map(([x, y, a = G.s]) => ({ s: a, x, y })) : []), ...(Y ? Y.at.map(([x, y]) => ({ s: Y.s, x, y })) : [])] : L.spawns, camp = Y && Y.camp ? { ...L.camp, [Y.s]: Y.camp } : L.camp, ROCK = new Array(W * H).fill(1);
    for (const s of ROOMS) for (let x = 0; x < s.w; x++) for (let y = 0; y < s.h; y++) ROCK[(s.y + y) * W + s.x + x] = 0;
    for (const [x, y] of [...L.doors, L.exit, ...SPAWNS.map(s => [s.x, s.y])]) ROCK[y * W + x] = 2;
    return { W, H, SLOTS, ROOMS, SPAWNS, DOORS: L.doors, EXIT: L.exit, ROCK, plain: 1, BASES: SLOTS.map((s, i) => L.group && !L.group.some(q => q[0] === i) ? null : [s.x + s.w / 2 > W * .6 ? s.x + s.w + 1 : s.x - 4, ...(camp && camp[i] || [s.y + (s.y === 1 ? 4 : 8)])]), room: (x, y) => ROOMS.findIndex(s => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h) };
  };
  let scene = { k: '', cv: null };
  function mapScene(cv, L, rules) {
    const bw = cv.clientWidth || 900, z = Math.min(2, devicePixelRatio || 1), w = Math.round(bw * z), t = w / (L.W + 2 * RB), gate = L.gray && (lenOf() === 30 || L.gray.long) ? (rules && !rules.gate ? 0 : 1) + (rules && rules.ygate && L.gray.yellow ? 2 : 0) : 0, k = [opt.map, gate, w].join();
    if (scene.k !== k) { scene = { k, cv: document.createElement('canvas') }; Art.ground(scene.cv, t, likeMap(L, gate), RB, RB); }
    cv.width = scene.cv.width; cv.height = scene.cv.height; cv.getContext('2d').drawImage(scene.cv, 0, 0);
  }
  const lenOf = () => Net.role === 'guest' && room && room.levels || levels();
  function mapPic(cv, L, big, rules) {
    if (!cv) return; if (big) return mapScene(cv, L, rules); const bw = cv.clientWidth || (big ? 900 : 84), z = Math.min(2, devicePixelRatio || 1), w = cv.width = Math.round(bw * z), hh = cv.height = Math.round(bw * z * (L.H + 2 * RIM) / (L.W + 2 * RIM)), t = w / (L.W + 2 * RIM), g = cv.getContext('2d'), R = (x, y, ww, h2, col) => { g.fillStyle = col; g.fillRect((x - .5) * t, (y - .5) * t, ww * t, h2 * t); };
    g.fillStyle = '#123a36'; g.fillRect(0, 0, w, hh);
    if (big) { g.save(); let r = 7; for (let i = 0; i < L.W * L.H / 5; i++) { r = r * 48271 % 2147483647; const x = r % 1000 / 1000 * w; r = r * 48271 % 2147483647; const y = r % 1000 / 1000 * hh; g.fillStyle = i % 3 ? '#1d5148' : '#2a6a5c'; g.beginPath(); g.moveTo(x, y - t * .5); g.lineTo(x + t * .32, y + t * .3); g.lineTo(x - t * .32, y + t * .3); g.fill(); } g.restore(); }
    g.save(); g.translate(RIM * t, RIM * t);
    for (const [x, y] of L.doors) R(x, y, 1, 1, '#c9d7d8');
    L.slots.forEach(s => { R(s.x, s.y, s.w, s.h, big ? '#e6eef0' : s.col); if (!big) { g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, t * .3); g.strokeRect((s.x - .5) * t, (s.y - .5) * t, s.w * t, s.h * t); } });
    if (L.shared) { R(L.shared.x, L.shared.y, L.shared.w, L.shared.h, big ? '#d3dcdf' : '#8b9499'); if (big) { g.fillStyle = '#48606480'; g.font = `700 ${t * 1.5}px "Alegreya Sans",sans-serif`; g.textAlign = 'center'; g.fillText(L.shared.n[0].toUpperCase() + L.shared.n.slice(1) + (L.group?.length === 3 ? ': for all of you' : ': for both of you'), (L.shared.x + L.shared.w / 2 - .5) * t, (L.shared.y + L.shared.h / 2) * t); } }
    const dot = (x, y, r, col) => { g.beginPath(); g.arc(x * t, y * t, r * t, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(x * t, y * t, r * t * .68, 0, 7); g.fillStyle = col; g.fill(); };
    const k = big ? 1 : 1.9; for (const s of L.spawns) dot(s.x, s.y, (s.pack && s.pack < 1 ? .85 : 1.2) * k, L.slots[s.s] ? L.slots[s.s].col : '#8b9499');
    const short = big ? lenOf() === 30 || L.gray?.long : L.levels === 30; if (L.gray && short && !(rules && !rules.gate)) for (const [x, y, a = L.gray.s] of L.gray.at) dot(x, y, .7 * k, L.slots[a].col); if (L.gray && short && L.gray.yellow && rules && rules.ygate) for (const [x, y] of L.gray.yellow.at) dot(x, y, .7 * k, L.slots[L.gray.yellow.s].col);
    dot(L.exit[0], L.exit[1], 1.3 * k, '#d2323a'); g.restore();
  }
  const facShow = () => { const f = FACTIONS[opt.fac], e = $('facShow'), key = opt.fac + '/' + opt.map + '/' + opt.slot; if (!f || e.dataset.k === key) return; e.dataset.k = key; e.innerHTML = `<figure><canvas id="facBig"></canvas><figcaption><b>${f.name}</b><span>${f.blurb}</span></figcaption></figure><div>${f.towers.map((t, i) => `<span title="${t.d}"><canvas></canvas><b>${t.n}</b><small>${t.pays ? 'Earns gold' : t.role || 'Cheap wall'}</small></span>`).join('')}</div>`; e.querySelectorAll(':scope > div canvas').forEach((c2, i) => Art.icon(c2, q => Art.tower(q, opt.fac, i, 3)));
    // The builder beside the tallest tower of the line, in the color of the seat.
    { const c2 = $('facBig'), d = 2, w = c2.width = 150 * d, h = c2.height = 132 * d, q = c2.getContext('2d'), col = (MAPS[opt.map]?.slots[opt.slot] || {}).col || '#d2323a'; q.save(); q.translate(w * .62, h * .8); q.scale(h * .5, h * .5); Art.disc(q, "#e6eef0", -.2, .22, 1.15, .28); Art.tower(q, opt.fac, 4, 5, col); q.restore(); q.save(); q.translate(w * .2, h * .74); q.scale(h * .55, h * .55); Art.builder(q, opt.fac, 0, 0, col, 0); q.restore(); Art.relief(c2, 2); } };
  const fold = (k, on) => { const m = $('menu'); for (const x of ['r', 'h']) m.classList.toggle(x, x === k && on); $('bRules').setAttribute('aria-expanded', m.classList.contains('r')); $('bHow').setAttribute('aria-expanded', m.classList.contains('h')); };
  $('bRules').onclick = e => { e.stopPropagation(); fold('r', !$('menu').classList.contains('r')); }; $('bHow').onclick = e => { e.stopPropagation(); fold('h', !$('menu').classList.contains('h')); };
  addEventListener('pointerdown', e => { if (!e.target.closest('#ruleBox,#bRules,#bHow,.how')) fold('', false); }); addEventListener('keydown', e => { if (e.key === 'Escape') fold('', false); });
  $('bLook').onclick = () => { opt.classic = !opt.classic; keep(); shown = ''; menu(); }; addEventListener('resize', () => { if (!$('menu').classList.contains('off')) { const L = MAPS[opt.map]; if (L) mapPic($('slotMap'), L, 1, opt.rules); } });
  function opts() {
    const L = MAPS[opt.map] || MAPS[opt.map = 'thirds'], SLOTS = L.slots; if (!L.prefer.includes(opt.slot)) opt.slot = L.prefer[0]; $('menu').classList.toggle('one', !opt.classic); $('bLook').textContent = opt.classic ? 'New setup' : 'Classic setup'; facShow();
    if (shown !== opt.map) { shown = opt.map; $('slots').className = L.base || opt.map; $('slots').style.setProperty('--ar', (L.W + 2 * RB) / (L.H + 2 * RB)); $('slots').innerHTML = '<canvas id="slotMap"></canvas>' + (L.group && L.group.length === 3 && L.shared ? L.group.flatMap(q => q.map(i => `<button data-p="${q[0]}" style="--s:${SLOTS[q[0]].col};${seatBox(L, [i])}">${SLOTS[i].n}</button>`)).join('') : L.group ? L.group.map(q => `<button data-p="${q[0]}" style="--s:${SLOTS[q[0]].col};${seatBox(L, q)}">${(q.every(i => SLOTS[i].col === SLOTS[q[0]].col) ? [q[0]] : q).map(i => SLOTS[i].n).join(L.of ? ', ' : '<br>')}</button>`).join('') : SLOTS.map((s, i) => `<button data-p="${i}" style="--s:${s.col};${seatBox(L, [i])}">${s.n}</button>`).join('')); }
    mapPic($('slotMap'), L, 1, opt.rules);
    $('maps').innerHTML = Object.entries(MAPS).filter(([, m]) => !m.base && !m.of).sort(([a], [b]) => fits(b) - fits(a) || ['tri', 'three'].indexOf(b) - ['tri', 'three'].indexOf(a)) /* what suits the people here first, then Three of us, as Marty wants */.map(([k, m]) => `<button data-m="${k}" class="${(L.of || L.base || opt.map) === k ? 'on2' : ''}"><canvas></canvas><b>${k === 'thirds' ? 'Three zones each' : k === 'duo' ? 'Last Stand or Neighbors' : m.name}</b><small>${MAPLINE[k] || ''}</small><i class="fit${fits(k) ? ' yes' : ''}">${fits(k) ? `Suits ${['', 'one player', 'two players', 'three players'][people()]}` : 'For ' + FOR[k].join(' or ')}</i>${polling() && Net.votes[k] ? `<em>${Net.votes[k].length === 1 ? '1 vote' : Net.votes[k].length + ' votes'}: ${Net.votes[k].join(', ')}</em>` : ''}</button>`).join(''); $('maps').querySelectorAll('button').forEach(e => mapPic(e.firstChild, MAPS[e.dataset.m], 0)); $('mapNote').textContent = L.d + (polling() ? ` Most votes wins, a tie goes to ${Net.role === 'guest' ? hostName() + '’s' : 'your'} pick.` : ''); { const b = MAPS[L.base] || L; const e = $('side3'); e.hidden = !b.plus; if (b.plus) { const ids = [L.base || opt.map, b.plus, b.plus2], at = ids.indexOf(opt.map); e.children[1].innerHTML = ['Top row only', '+ Purple, Orange', '+ Green, Pink'].map((n, i) => `<button data-m="${ids[i]}" class="${i === at ? 'on2' : ''}">${n}</button>`).join(''); e.children[2].textContent = ['Big gates at Red, Blue and Teal only.' + (L.gray && (lenOf() === 30 || L.gray.long) && (Net.role === 'guest' && room ? room.rules : opt.rules)?.gate ? ' Small ones open further back.' : ''), 'Purple and Orange also get a gate of their own, from level 5. Whoever holds it is paid for it.' + (L.gray && (lenOf() === 30 || L.gray.long) && (Net.role === 'guest' && room ? room.rules : opt.rules)?.gate ? ' Small ones open further back.' : ''), `Purple and Orange get a gate from level 5, Green and Pink a ${L.of ? 'gate from level 2' : 'small one from level 7'}. Whoever holds one is paid for it.`][at]; } }
    { const e = $('pair'), at = opt.map; e.hidden = !['duo', 'side'].includes(at); e.children[1].innerHTML = [['duo', 'Last Stand'], ['side', 'Neighbors']].map(([k, n]) => `<button data-m="${k}" class="${k === at ? 'on2' : ''}">${n}</button>`).join(''); }
    { const e = $('split'), at = L.base || opt.map, end = opt.map.slice(at.length); e.hidden = !['thirds', 'rows'].includes(at); e.children[1].innerHTML = [['thirds', 'Columns, top to bottom'], ['rows', 'Rows, side to side']].map(([k, n]) => `<button data-m="${k + (byHand || k === at ? end : k === 'rows' ? 'All' : 'Plus')}" class="${k === at ? 'on2' : ''}">${n}</button>`).join(''); }
    { const e = $('third'), word = L.of ? 'row' : 'column'; e.children[0].textContent = `A ${word} nobody picked`; e.hidden = !(L.group && L.group.length === 3) || !!L.shared; e.children[1].innerHTML = ['Computer plays it', 'You two build it'].map((n, i) => `<button data-h="${i}" class="${i === (shared_() ? 1 : 0) ? 'on2' : ''}">${n}</button>`).join(''); e.children[2].textContent = shared_() ? 'With two players, no computer builds there. You both do, and you split what it earns.' : `A computer builds in every ${word} nobody picked.`; }
    { const guest = Net.role === 'guest' && room && room.levels, n = guest ? room.levels : levels(); $('lens').innerHTML = [30, 40].map(v => `<button data-l="${v}" class="${n === v ? 'on2' : ''}"${guest ? ' disabled' : ''} title="${v === 30 ? 'The whole climb in thirty bigger levels, with bosses at 8, 15, 22 and 30' : 'Forty levels, with bosses at 10, 20, 30 and 40'}">${v} levels</button>`).join(''); }
    { const guest = Net.role === 'guest' && room && room.rules, R = guest ? room.rules : opt.rules; $('rules').innerHTML = Object.entries(Sim.RULES).map(([k, v]) => `<button data-r="${k}" aria-pressed="${R[k] ? 'true' : 'false'}" class="${R[k] ? 'on2' : ''}"${guest ? ' disabled' : ''} title="${v.d}"><i></i><b>${v.n}</b><small>${v.d}</small></button>`).join(''); { const all = Object.keys(Sim.RULES), on = all.filter(k => R[k]).length; $('bRules').innerHTML = `House rules <b>${on} of ${all.length} on</b>${guest ? `<small>picked by ${hostName()}</small>` : ''}`; } $('ruleNote').textContent = ruleAt ? `${Sim.RULES[ruleAt].n} is ${R[ruleAt] ? 'on' : 'off'}. ${Sim.RULES[ruleAt].d}` : guest ? `Picked by ${hostName()}. Point at one to read what it does.` : 'House rules. Click one to switch it on or off; point at one to read what it does.'; }
    $('picked').textContent = [L.name || MAPS[L.base || L.of]?.name || '', L.group ? '' : SLOTS[opt.slot].n, FACTIONS[opt.fac]?.name || '', DIFF[opt.diff]?.name || '', `${Net.role === 'guest' && room && room.levels ? room.levels : levels()} levels`].filter(Boolean).join(' · ');
    document.querySelectorAll('[data-p]').forEach(e => e.classList.toggle('on2', opt.slot === +e.dataset.p)); $('slotNote').textContent = L.notes ? L.notes[opt.slot] : SLOTS[opt.slot].d;
    $('diffs').innerHTML = Object.entries(DIFF).map(([k, d]) => `<button data-d="${k}" class="${(Net.role === 'guest' && room && DIFF[room.diff] ? room.diff : opt.diff) === k ? 'on2' : ''}" title="${d.lives} lives, creeps at ${Math.round(d.hp * 100)}% health">${d.name}</button>`).join('');
    document.querySelectorAll('[data-f]').forEach((e, i) => e.classList.toggle('on2', opt.fac === i)); keep(); Net.pick();
  }
  $('facs').innerHTML = FACTIONS.map((f, i) => `<button data-f="${i}" title="${f.blurb}"><canvas></canvas><b>${f.name}<em></em></b><span>${f.towers.slice(1).map(t => t.role).join(', ')}</span></button>`).join('');
  $('facs').querySelectorAll('canvas').forEach((e, i) => Art.icon(e, q => Art.tower(q, i, 4, 3)));
  // A position at random: one of the free ones, never a friend's, and not the one held now. It is picked at once, so everyone sees it before the start.
  $('bDice').onclick = () => { const free = [...document.querySelectorAll('#slots [data-p]')].filter(e => !e.disabled && !e.dataset.who && +e.dataset.p !== opt.slot).map(e => +e.dataset.p); if (!free.length) return; const was = opt.slot; opt.slot = free[Math.floor(Math.random() * free.length)]; Net.claim(was); opts(); };
  $('menu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.m && polling() && b.closest('#maps')) { Net.vote(d.m); return; } if (Net.role === 'guest' && b.closest('.ro')) return; if (d.m) { if (b.closest('#maps')) Net.vote(d.m); else if (polling()) Net.vote(family()); if (b.closest('#side3')) gated = byHand = true; else chose = true; pickMap(d.m === 'thirds' && b.closest('#maps') && lobbied() && !byHand ? 'thirdsPlus' : d.m); return; } if (d.h) { opt.share = +d.h; opts(); return; } if (d.r) { if (Net.role === 'guest') return; opt.rules[d.r] = opt.rules[d.r] ? 0 : 1; ruleAt = d.r; opts(); if (Net.role === 'host') Net.lobby(); return; } if (d.l) { if (Net.role === 'guest') return; (opt.len ||= {})[lenKey()] = +d.l; keep(); opts(); if (Net.role === 'host') Net.lobby(); return; } if (d.f) opt.fac = +d.f; if (d.p) { const was = opt.slot; opt.slot = +d.p; Net.claim(was); } if (d.d) opt.diff = d.d; if (d.f || d.d || d.p) opts(); });
  function begin(s, play, as) { matchNo++; wants = {}; asked = null; if (clip) { Object.assign(cam, clip.cam); clip = null; $('cap').hidden = true; $('stage').classList.remove('clip'); } best = null; snaps = []; marks = []; falls = []; said = new Set(); cracks = []; roars = []; cracked = 0; if (play) { attract = false; $('menu').classList.remove('title'); document.body.classList.remove('attract'); } no_ = 0; offerKey = ''; goldWas = 0; pings = []; townOn = false; useMap(s.map, s.gate); if (play && s.t < 1) { log = pregame(); $('lines').textContent = ''; } S = s; told = s.level; outT = -9; foremen(); playing = play; weather(99); seat = as ?? s.me; playing = play; view = -1; lives = S.lives; cam.z = 0; cam.x = (W - 1) / 2; cam.y = (H - 1) / 2; pick = play ? 0 : -1; sel = 0; acc = 0; wv = -1; routeKey = ''; pause(false); $('menu').classList.toggle('off', play); $('end').hidden = true; seen = false; endT = 0; rockets = []; $('stage').classList.remove('lost'); $('bScore').hidden = true; held.clear(); panels(); toggles(); seatChat(); $('chat').hidden = !play && !together() && !lobbied(); $('bInvite').hidden = !play || Net.role === 'guest' || !Net.able(); layout(); if (play && (!wide() || SLOTS.length > 3)) goTo(seat, true); hud(); if (play) welcome(); }
  // A match does not begin while a friend is still choosing. The host can press Play to go ahead anyway.
  let hold = false, waived = false;
  // The title screen: a battle between computers plays behind three buttons. The setup opens on a click or when a friend is
  // here, and stays open for the rest of the visit.
  let titled = true, attract = false; try { titled = !sessionStorage.getItem('rimewall.setup'); } catch { }
  const demo = () => { try { return window.DEMO ? Sim.load(window.DEMO) : null; } catch { return null; } };
  // "Main menu" means the title screen, from a match, from the score and from the setup. A guest stays in the friend's room, and so does a host whose friend is in it.
  function home() { if (Net.role !== 'guest') { titled = true; try { sessionStorage.setItem('rimewall.setup', ''); } catch { } } menu(); }
  function setup(open) { if (titled === !open) return; titled = !open; try { sessionStorage.setItem('rimewall.setup', open ? '1' : ''); } catch { } if (!playing) menu(); }
  function holding() {
    if (Net.role !== 'host' || !playing || S.over) return; const choosing = Net.choosing > 0;
    if (choosing && !hold && !waived && !S.level) { hold = true; pause(true); toast('Your friend is choosing a color. The match starts when they are in, or press Play to go ahead', 0); }
    else if (hold && !choosing) { hold = false; pause(false); Net.flush(true); toast('Everyone is in. Build!', 0); }
  }
  // The title battle is a show, not a match: its creeps are made tough enough to be seen deep in the mazes (the toughness
  // finds its own level: up when they fall early, down when they reach the town), and the next level never keeps the field waiting.
  let tough = 150, deep = 0, lv0 = -1, town0 = 0;
  function showtime() {
    if (S.level !== lv0) { if (lv0 >= 0) tough = Math.max(4, Math.min(4000, tough * (S.lives < town0 ? .6 : deep < H * .45 ? 1.7 : deep < H * .7 ? 1.2 : 1))); lv0 = S.level; deep = 0; town0 = S.lives; }
    for (const k of S.creeps) { if (!k.show) { k.show = 1; k.hp *= tough; k.mx *= tough; } if (k.y > deep) deep = k.y; }
    if (S.creeps.length + S.queue.length < 6 && S.next > 1.5 && S.level < Sim.len(S)) S.next = 1.5; S.lives = Math.max(S.lives, 500);
  }
  let driftT = Math.random() * 60; function drift(dt) { // the camera of the title screen floats after the thick of the fight
    driftT += dt; let n = 0, x = 0, y = 0, lead = null; for (const k of S.creeps) if (!CREEPS[k.k].air && (!lead || k.y > lead.y)) lead = k; if (lead) for (const k of S.creeps) if (Math.abs(k.x - lead.x) < 9 && Math.abs(k.y - lead.y) < 8) { n++; x += k.x; y += k.y; }
    const tx = (n ? x / n : (W - 1) / 2) + Math.sin(driftT * .09) * 5 - 5, ty = (n ? y / n : H * .3) + Math.sin(driftT * .06 + 1.3) * 3, k = dt ? Math.min(1, dt * .25) : 1; // a little left of the fight, which leaves the title its room
    cam.z = fit * 2.1; cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; camera(); }
  function menu() {
    const was = playing; if (playing) stash(); sendable();
    if (playing && !S.over) { autosave(); }
    const s = store.get('save' + Sim.V); $('bResume').hidden = !s; { const was = KEPT ? null : Object.entries(OLD).find(([v]) => store.get('save' + v)), e = $('bOld'); e.hidden = !was || !!s; if (was) { e.textContent = `Resume your match from version ${ver(was[1])}`; e.onclick = () => { location.href = `old/${was[1]}/`; }; } } opts(); hold = waived = false;
    const show = titled && !lobbied() && Net.role !== 'guest' && !KEPT ? demo() : null; attract = !!show; if (Net.role !== 'guest') $('bStart').textContent = attract ? 'Play' : 'Start match'; $('bTitle').hidden = attract || lobbied() || Net.role === 'guest' || !!KEPT; $('menu').classList.toggle('title', attract); document.body.classList.toggle('attract', attract);
    begin(show || Sim.create({ map: opt.map, diff: 'easy', demo: 1, rules: opt.rules, levels: levels() }), false); // behind the setup: the empty map, where nothing is built or moves until a match starts
    if (attract) { cam.z = fit * 2.1; drift(0); }
    if (was && Net.role === 'host') Net.claim(-1); invite();
  }
  function autosave() { if (playing && !S.over && !clip && Net.role !== 'guest') store.set('save' + Sim.V, Sim.save(S)); }
  $('bSkip').onclick = () => { if (Net.role === 'host' && !playing) start(1); };
  $('bStart').onclick = () => start(0);
  function start(skip) { if (attract) { setup(true); return; } /* on the title screen it is "Play": it opens the setup, and only "Start match" there begins a match */ if (Net.role === 'host' && !skip && Net.unready.length) { if (playing || !$('end').hidden) menu(); return; } /* somebody is not ready: back to the lobby, where it says who */ if (Net.role !== 'guest') for (const v of Object.keys(OLD)) store.set('save' + v, null); if (Net.role !== 'guest' || Net.linked) big(); if (Net.role === 'guest') { if (!Net.linked) { location.reload(); return; } if (room && !room.on) { room.rdy = !room.rdy; Net.ready_(room.rdy); invite(); return; } Net.hello(opt.slot, opt.fac, opt.name); room = Object.assign(room || {}, { asked: 1 }); invite(); return; } store.set('save' + Sim.V, null); seat = opt.slot; hold = waived = false; attract = false; document.body.classList.remove('attract'); begin(Sim.create({ map: opt.map, slot: opt.slot, diff: opt.diff, fac: opt.fac, rules: opt.rules, levels: levels(), guests: Net.role === 'host' ? Net.guests() : [], share: !!opt.share, seed: Math.floor(Math.random() * 1e9) }), true); waived = Net.role === 'host' && Net.choosing > 0; Net.started(); }
  $('bResume').onclick = () => { big(); let s = null; try { s = Sim.load(store.get('save' + Sim.V)); } catch { } if (s) { const here = Net.role === 'host' ? Net.seats() : []; s.P.forEach(p => { if (p.human && p.id !== s.me && !here.includes(p.id)) Sim.exec(s, p.id, { a: 'leave' }); }); for (const i of here) if (i !== s.me && !s.P[i].human) Sim.exec(s, i, { a: 'take' }); } s ? (begin(s, true), Net.started(), pause(true, seat)) : toast('That save could not be read'); };
  addEventListener('pagehide', autosave); document.addEventListener('visibilitychange', () => { if (Music.state.ctx) music(); if (document.hidden) { autosave(); if (playing && !S.over && !together()) pause(true); } });
  // What cost the most lives, and what to do about it.
  function report() {
    const worst = Object.entries(S.lost).sort((a, b) => b[1].lives - a[1].lives), all = worst.reduce((a, r) => a + r[1].lives, 0); if (!all) return '<p>Nothing got through. Not one life lost.</p>';
    const by = {}; for (const [, r] of worst) by[r.k] = (by[r.k] || 0) + r.lives; const k = CREEPS[Object.entries(by).sort((a, b) => b[1] - a[1])[0][0]];
    const tip = k.air ? 'They fly over every maze, from one opening to the next, the same way the ground creeps go. Only towers near that line can reach them.' : k.boss ? 'One big creep takes a lot of damage before it falls.' : k.free ? 'Slowing does nothing to them.' : k.res.includes('sharp') ? 'Their plating halves Sharp damage.' : ''; // facts only: the score never says what to build
    return `<h3>${S.over.win ? 'What got through' : 'What killed you'}</h3><ul>${worst.slice(0, 8).map(([l, r]) => `<li>Level ${l}, ${CREEPS[r.k].n}: ${r.n} got through, −${r.lives} ${r.lives === 1 ? 'life' : 'lives'}</li>`).join('')}</ul><p><b>${k.n} took the most lives.</b> ${tip} Weak to ${names(k.weak)}.</p>`;
  }
  // Put the score away and look over the final board. The button in the header brings it back.
  // ---- the best play: the three seconds in which one player's towers felled the most, shown again from the end screen ----
  // While a match runs, a copy of it is kept every five seconds. The copy from just before the best three seconds is put aside,
  // and the clip plays that copy forward with the orders given since, which is exactly what happened.
  const SPAN = 60, LEAD = 40, TAIL = 50, esc = s => String(s).replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
  function scout() {
    const n = S.n; if (!snaps.length || n - snaps[snaps.length - 1].n >= 100 || n < snaps[snaps.length - 1].n) { snaps.push({ n, s: Sim.save(S) }); if (snaps.length > 4) snaps.shift(); }
    marks.push([n, S.P.map(p => p.kills), S.P.map(p => p.saves)]); while (marks.length > 2 && n - marks[1][0] >= SPAN) marks.shift();
    const [n0, k0, s0] = marks[0]; if (n - n0 < SPAN || n - n0 > SPAN * 2) return;
    S.P.forEach((p, i) => { const k = p.kills - (k0[i] || 0), sv = p.saves - (s0[i] || 0); if (!p.human || k + sv < 6 || best && (k + sv < best.score || k + sv === best.score && n0 <= best.n1)) return; // as good as the best so far and later in the match: the later one is shown
      const snap = [...snaps].reverse().find(q => q.n <= n0 - LEAD) || snaps[0], mine = falls.filter(f => f[0] >= n0 && f[0] <= n), own = mine.filter(f => { const r = Sim.room(Math.round(f[1]), Math.round(f[2])); return r >= 0 && r < S.P.length && Sim.owner(S, r) === i; }), at = own.length > 2 ? own : mine, mid = a => a.sort((x, y) => x - y)[a.length >> 1], z = SLOTS[i];
      best = { score: k + sv, i, k, sv, n0, n1: n, level: S.level, snap, x: at.length ? mid(at.map(f => f[1])) : z.x + z.w / 2, y: at.length ? mid(at.map(f => f[2])) : z.y + z.h / 2 }; });
  }
  const bestLine = () => best ? `${best.i === seat ? 'You' : who(best.i)}, level ${best.level}: ${best.k} kills in three seconds${best.sv ? `, ${best.sv} of them saves` : ''}` : '';
  function showBest() {
    if (!best || clip || !S.over) return; const s = Sim.load(best.snap.s); if (!s) return; s.fx = [];
    const orders = S.rec.filter(r => r[0] >= s.n && r[0] <= best.n1 + TAIL); clip = { keep: S, cam: { ...cam }, orders, at: 0, end: best.n1 + TAIL }; S = s;
    while (S.n < best.n0 - LEAD && !S.over) roll(); foremen(); acc = 0; cam.x = best.x; cam.y = best.y; cam.z = near(); camera();
    $('end').hidden = true; $('opts').hidden = true; $('stage').classList.add('clip'); const e = $('cap'); e.innerHTML = `<strong>Best play</strong><p>${esc(bestLine())}</p><small>Click or press any key to go back</small>`; e.hidden = false;
  }
  function roll() { while (clip.at < clip.orders.length && clip.orders[clip.at][0] <= S.n) { const o = clip.orders[clip.at++]; Sim.exec(S, o[1], o[2]); } Sim.step(S, DT); }
  function reel(dt) { clock += dt; acc += dt * (S.n >= best.n0 && S.n < best.n1 ? .55 : 1); while (acc >= DT && S.n < clip.end && !S.over) { acc -= DT; roll(); } if (S.n >= clip.end || S.over) { endClip(); return 0; } return Math.min(1, acc / DT); }
  function endClip() { if (!clip) return; S = clip.keep; Object.assign(cam, clip.cam); clip = null; acc = 0; foremen(); lives = S.lives; camera(); $('cap').hidden = true; $('stage').classList.remove('clip'); $('banner').className = ''; $('end').hidden = false; }
  $('stage').addEventListener('pointerdown', e => { if (clip) { e.stopPropagation(); e.preventDefault(); endClip(); } }, true);
  function showMap() { $('end').hidden = true; seen = true; $('bScore').hidden = false; whole(); }
  $('bScore').onclick = () => { $('end').hidden = false; };
  let seen = false, endT = 0, rockets = [], duskT = 0, awarded = null, aw = null;
  // Ranks are for show. The end of a match pays rank points, the menu shows the badge, and a card lists the ladder and the achievements.
  const rankLine = i => `Rank ${i.r} · ${i.name}${i.pr ? ` · ${i.metal}` : ''}`;
  function rankRow(a) {
    if (!a || !a.gain) return ''; const A = a.after, B = a.before, up = A.r > B.r, from = up ? 0 : B.part * 100;
    return `<div class="rk">${Rank.badge(A.r, A.pr, 46)}<div><b>${rankLine(A)}</b>${up ? '<i class="medal">Rank up</i>' : ''}<div class="bar"><u style="--a:${from.toFixed(1)}%;--b:${(A.part * 100).toFixed(1)}%"></u></div><small>+${money(a.gain)} rank points: ${a.parts.filter(p => !a.fresh.some(f => f[1] === p[0])).map(p => `${p[0]} ${money(p[1])}`).join(', ')}</small>${a.fresh.map(f => { const p = a.parts.find(p => p[0] === f[1]); return `<p class="ach"><i class="medal">Achievement</i><b>${f[1]}</b> ${f[2]}${p ? ` <b>+${money(p[1])}</b>` : ''}</p>`; }).join('')}</div></div>`;
  }
  // The rank as a badge over its progress, and the ten achievements as ten lights: lit ones are earned.
  function rankChip() { const i = Rank.info(), has = Rank.state.ach, n = Object.keys(has).length; $('bRank').innerHTML = `${Rank.badge(i.r, i.pr, 34)}<span class="rl"><b>${rankLine(i)}</b><u class="xp" style="--p:${Math.round(i.part * 100)}%"></u></span><span class="pips">${Rank.ACH.map(a => `<i class="${has[a[0]] ? 'has' : ''}"></i>`).join('')}</span><em>${n}/${Rank.ACH.length}<small>achievements</small></em>`; }
  const achLine = () => `Achievements ${Object.keys(Rank.state.ach).length}/${Rank.ACH.length}`;
  function rankCard() {
    const i = Rank.info(), st = Rank.state, can = i.top && i.pr < Rank.MAXP;
    $('rankBox').firstChild.innerHTML = `<div class="rk big2">${Rank.badge(i.r, i.pr, 84)}<div><h3>${rankLine(i)}</h3><div class="bar"><u style="--a:${(i.part * 100).toFixed(1)}%;--b:${(i.part * 100).toFixed(1)}%"></u></div><small>${i.top ? 'Top rank' : `${money(i.at)} of ${money(i.of)} rank points to ${Rank.NAMES[i.r]}`}. Every finished match pays rank points: more for more levels, for a win and for a harder setting.</small></div></div>
      <p class="tr">Ranks are for show. They change nothing in a match. Your friend sees your badge beside your name.</p>
      <div class="ladder">${Rank.NAMES.map((n, k) => `<span class="${k + 1 <= i.r ? 'has' : ''}">${Rank.badge(k + 1, i.pr, 26)}${n}</span>`).join('')}</div>
      <h3>Achievements ${Object.keys(st.ach).length}/${Rank.ACH.length}</h3><ul class="achs">${Rank.ACH.map(([k, n, d]) => `<li class="${st.ach[k] ? 'has' : ''}"><b>${n}</b>${d}${k === 'banners' && !st.ach[k] ? ` (${st.facs.length}/${FACTIONS.length})` : ''}</li>`).join('')}</ul>
      <div class="go">${can ? `<button id="rkUp" class="prime" title="Start the ladder again in ${Rank.METAL[i.pr + 1][0].toLowerCase()}">Prestige: start again in ${Rank.METAL[i.pr + 1][0].toLowerCase()}</button>` : ''}<button id="rkX">Done</button><span class="tr">${i.pr ? `Prestige ${i.pr} of ${Rank.MAXP}. ` : ''}${i.top && !can ? 'Nothing is left to climb.' : i.top ? '' : 'Prestige opens at rank ' + Rank.TOP + '.'}</span></div>`;
    $('rkX').onclick = () => { $('rankBox').hidden = true; }; if (can) $('rkUp').onclick = () => { if (Rank.prestige()) { rankChip(); rankCard(); Net.pick(); [392, 523, 659, 784, 1047, 1319].forEach((f, j) => setTimeout(() => beep(f, .5, 'triangle', .06), j * 90)); } };
  }
  $('bRank').onclick = () => { rankCard(); $('rankBox').hidden = false; }; $('rankBox').onclick = e => { if (e.target === $('rankBox')) $('rankBox').hidden = true; }; rankChip();
  // Fireworks in the players' colors, sized to the screen and not to the zoom.
  function fireworks() {
    rockets = rockets.filter(k => clock - k.t < 1.9); if (!rockets.length) return; const end = Math.max(...rockets.map(k => k.t)) + 1.9;
    g.fillStyle = '#061018'; g.globalAlpha = .55 * Math.min(1, (clock - duskT) / .5, (end - clock) / .5); g.fillRect(0, 0, cv.width, cv.height); g.lineCap = 'round'; // night falls for a moment, so the colors carry
    for (const k of rockets) { const a = clock - k.t;
      if (a < .38) { const p = a / .38, y = cv.height - (cv.height - k.y) * (1 - (1 - p) * (1 - p)); g.globalAlpha = .9; Art.line(g, '#fff', 3, k.x, y, k.x, y + 26 * (1 - p) + 6); continue; }
      const p = (a - .38) / 1.52, e = 1 - Math.pow(1 - p, 3), fade = 1 - p * p;
      for (let i = 0; i < 34; i++) { const an = i / 34 * 6.283 + k.r, d = k.r * (i % 2 ? 1 : .62) * e, x = k.x + Math.cos(an) * d, y = k.y + Math.sin(an) * d + p * p * k.r * .45, x0 = k.x + Math.cos(an) * d * .82, y0 = k.y + Math.sin(an) * d * .82 + p * p * k.r * .36; g.globalAlpha = fade * .35; Art.line(g, k.col, 9 * fade + 2, x0, y0, x, y); g.globalAlpha = fade; Art.line(g, i % 3 ? k.col : '#fff', 3.6 * fade + 1, x0, y0, x, y); }
      if (p < .12) { g.globalAlpha = 1 - p / .12; Art.disc(g, '#fff', k.x, k.y, k.r * .3); }
    } g.globalAlpha = 1; g.lineCap = 'butt';
  }
  // The last creep falls, or the last life goes: the map gets its moment before the report covers it.
  function curtain() {
    const won = S.over.win, e = $('rise'), st = $('stage'); whole(); sel = 0; pick = -1; clearTimeout(riseT);
    e.innerHTML = won ? `<small>All ${Sim.len(S)} levels</small><strong>The wall held</strong><span>${S.lives} ${S.lives === 1 ? 'life' : 'lives'} left · ${mmss(S.t)}</span>` : `<small>Level ${S.level}</small><strong>The wall fell</strong><span>${CREEPS[S.last] ? CREEPS[S.last].n + ' broke through' : ''}</span>`;
    e.style.setProperty('--c', won ? '#ffd86b' : '#d2323a'); e.className = ''; void e.offsetWidth; e.className = 'on'; riseT = setTimeout(() => { e.className = ''; }, 4300);
    if (!won) { st.classList.add('lost'); thud(.3, 1.6, 70); beep(196, 1.8, 'sawtooth', .05, 49); setTimeout(() => beep(147, 2, 'triangle', .06, 55), 500); return; }
    duskT = clock; crew.forEach(b => { if (b) b.cheer = 5; }); if (!calm) { st.classList.remove('cine'); void st.offsetWidth; st.classList.add('cine'); }
    const cols = sides().map(p => tint(p.id));
    for (let i = 0; i < (calm ? 5 : 20); i++) setTimeout(() => { if (!S.over) return; const col = cols[i % cols.length]; rockets.push({ x: cv.width * (.1 + Math.random() * .8), y: cv.height * (.14 + Math.random() * .42), t: clock, col, r: cv.height * (.13 + Math.random() * .1) }); setTimeout(() => thud(.07, .25, 320), 380); beep(1500 + Math.random() * 600, .25, 'sine', .02, 500); }, 200 + i * 190 + Math.random() * 120);
    thud(.25, 1.2, 110); [523, 659, 784, 1047].forEach((f, j) => setTimeout(() => beep(f, .3, 'triangle', .07), j * 140)); setTimeout(() => [523, 659, 784, 1047, 1319].forEach(f => beep(f, 2.2, 'triangle', .045)), 620);
  }
  // Every job gets its credit, not only the front line's.
  const medals = p => [['dealt', 'Most damage'], ['kills', 'Most kills'], ['saves', 'Goalie']].filter(([k]) => p[k] > 0 && p[k] === Math.max(...sides().map(q => q[k]))).map(([, n]) => `<i class="medal">${n}</i>`).join('');
  function finish() { $('bScore').hidden = true;
    const won = S.over.win, e = $('end'); store.set('save' + Sim.V, null); opt.seen++; keep();
    if (awarded !== S) { awarded = S; aw = Rank.award(S, seat); rankChip(); if (aw.after.r > aw.before.r || aw.fresh.length) setTimeout(() => [523, 659, 784, 1047].forEach((f, j) => setTimeout(() => beep(f, .35, 'triangle', .05), j * 110)), 900); }
    // The result first, as three big numbers and the best moment. The table and the full list wait behind one click.
    const me = S.P[seat], all = sides().reduce((n, p) => n + p.kills, 0), gone = Object.entries(S.lost).sort((x, y) => y[1].lives - x[1].lives), tile = (big, small, cls = '') => `<div class="${cls}"><b>${big}</b><small>${small}</small></div>`;
    const tiles = (won ? tile(S.lives, `lives left of ${DIFF[S.diff].lives}`, 'hi') : tile(S.level, `level reached of ${Sim.len(S)}`, 'bad')) + tile(mmss(S.t), 'match time') + (me ? tile(money(me.kills), `your kills of ${money(all)}`) : '');
    const chips = gone.length ? `<div class="chips"><h3>Lives lost</h3>${gone.slice(0, 4).map(([l, r]) => `<span class="chip"><i>−${r.lives}</i>Level ${l}, ${CREEPS[r.k].n}</span>`).join('')}${gone.length > 4 ? `<span class="chip">and ${gone.length - 4} more</span>` : ''}</div>` : '<div class="chips"><h3>Lives lost</h3><span class="chip">Not one. Nothing got through.</span></div>';
    const table = `<table><tr><th>Player</th><th>Damage</th><th>Kills</th><th>Saves</th><th>Got past</th><th title="Gold standing in towers at the end">Towers</th><th title="Gold the woodcutters brought home">Wood</th><th>Base</th></tr>${sides().map(p => `<tr${p.id === seat ? ' class="me"' : ''}><td>${p.human && (p.id === seat ? Rank.mark() : Net.marks[p.id]) ? Rank.badge(...(p.id === seat ? Rank.mark() : Net.marks[p.id]), 16) : ''}<b style="color:color-mix(in srgb,${SLOTS[p.id].col} 65%,#fff)">${called(p.id) ? called(p.id) + ', ' : ''}${p.n}</b>${p.id === seat ? ' (you)' : p.human && !called(p.id) ? ' (friend)' : ''}${medals(p)}</td><td>${money(p.dealt)}</td><td>${money(p.kills)}</td><td>${money(p.saves)}</td><td>${money(p.passed)}</td><td>${money(p.worth)}</td><td>${money(p.wood)}</td><td>${Sim.BASES[p.id] ? Sim.BASE[p.base].n : ''}</td></tr>`).join('')}</table><p class="tr">A save is a kill on a creep that another player let through.</p>`;
    e.innerHTML = `<div class="card e2 ${won ? 'won' : 'fell'}"><div class="eh"><div><h2 class="big">${won ? 'The wall held' : 'The wall fell'}</h2><p class="lede">${won ? `All ${Sim.len(S)} levels held` : `Out of lives on level ${S.level} of ${Sim.len(S)}`} · ${S.map === 'thirds' ? 'Three zones each' : MAPS[S.map].name}, ${DIFF[S.diff].name}${me && medals(me) ? ' ' + medals(me) : ''}</p></div><div class="tiles">${tiles}</div></div>${best ? `<button id="eP" class="bp"><i>▶</i><span><b>Best play</b>${esc(bestLine())}</span></button>` : ''}${rankRow(aw)}${chips}<div class="board">${table}</div><details id="eD"><summary>Details</summary>${early() ? `<p>${early()}</p>` : ''}${report()}</details><div class="go"><button class="prime" id="eA">Play again</button><button id="eM">Main menu</button><button id="eL">Look at the map</button><button id="eR" title="Your rank and all ten achievements. For show only">${achLine()}</button><span class="brk"></span><button id="eS" class="sm" title="Opens GitHub with the chat, the scores and a recording of every build. It is public.">Send playtest to GitHub</button><button id="eC" class="sm">Copy report</button><small id="eK">This match is kept on this computer until the next one ends.</small></div></div>`; $('eR').onclick = () => { rankCard(); $('rankBox').hidden = false; }; if ($('eP')) $('eP').onclick = showBest;
    e.hidden = false; $('eL').onclick = showMap; $('eC').onclick = () => copyLog($('eC')); $('eS').onclick = () => { sendIt(); $('eS').textContent = 'Opened on GitHub ✓'; $('eK').textContent = 'GitHub is open in a new tab with the playtest filled in. Press the green button there and it is sent.'; }; setTimeout(stash); note(S.over.win ? 'The wall held' : 'The wall fell'); if (Net.role === 'guest') { $('eA').remove(); $('eM').textContent = 'Back to the lobby'; $('eM').onclick = () => { room = Object.assign(room || {}, { asked: 1 }); menu(); }; } else { $('eA').onclick = () => start(0); $('eM').onclick = home; }
  }

  // ---- sending a playtest: a public issue on GitHub, filled in here and submitted by the player ----
  // The match itself travels along as its setup and its orders, packed small. tools/replay.js plays it again step by step.
  const ISSUES = 'https://github.com/martypremo-creator/Wintermaul/issues/new';
  async function parcel() {
    const title = `Playtest: ${MAPS[S.map].name}, ${DIFF[S.diff].name}, ${S.over ? (S.over.win ? 'won' : 'lost at level ' + S.level) : 'level ' + S.level}`, text = `Version ${ver(BUILD)}\n${logText()}`; // written now: the menu swaps the match for an empty one while the packing waits
    const ids = { build: 0, up: 1, sell: 2, aim: 3, give: 4, call: 5, buy: 6, take: 7, leave: 8, town: 9, clean: 10, back: 11 }; let was = 0; const r = S.rec.map(([n, i, o]) => { const d = n - was; was = n; return [d, i, ids[o.a], ...(o.a === 'build' ? [o.k, o.x, o.y] : o.id != null ? (o.f != null ? [o.id, o.f] : [o.id]) : o.to != null ? [o.to] : o.f != null ? [o.f] : [])]; });
    const z = new Blob([JSON.stringify({ b: BUILD, v: Sim.V, o: S.o, n: S.n, r, end: [S.level, S.lives, S.P.map(p => p.kills)] })]).stream().pipeThrough(new CompressionStream('deflate-raw')), bytes = new Uint8Array(await new Response(z).arrayBuffer());
    let t = ''; for (const b of bytes) t += String.fromCharCode(b); const code = 'RW1:' + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return { title, text, code };
  }
  const worth = () => playing && S.rec.length > 5; // nothing to learn from a match nobody built in
  async function stash() { if (!worth()) return; try { store.set('last', JSON.stringify(await parcel())); } catch { } sendable(); }
  function sendable() { $('bSend').hidden = $('bSend2').hidden = !worth() && !store.get('last') && !pregame().length && !kept('wish', 3).length; $('bSend3').hidden = !worth(); }
  async function sendIt() {
    let m; try { m = worth() ? await parcel() : JSON.parse(store.get('last')); if (!worth() && (pregame().length || wishes())) { m ||= { title: 'Playtest: chat only', text: `Version ${ver(BUILD)}\nNo match yet.\n\nChat and events:`, code: '' }; if (!S.over) m.text += '\n' + pregame().map(l => m.code ? line(l).replace('[before the match]', '[after the match]') : line(l)).join('\n'); } } catch { toast('This browser cannot pack the match. Use Copy chat and report instead.'); return; } if (!m) return; if (wishes()) m.text = m.text.replace('\n\nChat and events:', `\n\nAsked of Claude in the last three days:\n${wishes()}\n\nChat and events:`);
    // An address holds about 7,500 characters, and a space costs one of them as a plus sign. The recording comes first, because a match without it
    // cannot be played again or coached: older chat lines make room for it, events before anything a player wrote, down to the last KEEP lines.
    // Only a recording that is too long even then is left on the clipboard for whoever wants to paste it.
    const url = (b, t) => `${ISSUES}?title=${encodeURIComponent(t).replace(/%20/g, '+')}&body=${encodeURIComponent(b).replace(/%20/g, '+')}`, rec = m.code ? `Replay:\n\`\`\`\n${m.code}\n\`\`\`` : '', fits = b => url(b, m.title).length <= 7500, KEEP = 12; let b = `${m.text}\n\n${rec}`, whole = fits(b);
    if (!whole) {
      const [head, ...rest] = m.text.split('\n\nChat and events:\n'), all = rest.join('\n\nChat and events:\n').split('\n'); let lines = [...all], cut = 0, has = !!rec;
      const make = () => `${head}\n\nChat and events:\n${lines.join('\n')}${cut ? `\n(${cut} older lines left out)` : ''}\n\n${has ? rec : rec ? 'The recording did not fit. Paste it here if you like (Ctrl+V):\n' : ''}`, drop = () => { const old = lines.findIndex(l => l.includes('] * ')); lines.splice(Math.max(0, old), 1); cut++; };
      while (has && !fits(make()) && lines.length > KEEP) drop();
      if (has && !fits(make())) { has = false; lines = [...all]; cut = 0; while (!fits(make()) && lines.length > 1) drop(); try { await navigator.clipboard.writeText(rec); } catch { } }
      b = make();
    }
    toast('Press the green button on GitHub to send it. Your chat is already in it', 0); const u = url(b, m.title); if (!open(u, '_blank', 'noopener')) { /* noopener always returns null */ }
  }
  $('bSend').onclick = $('bSend2').onclick = $('bSend3').onclick = sendIt;

  // ---- version: the menu names it, and a page that was open or cached during an update finds out ----
  $('ver').textContent = 'Version ' + ver(BUILD);
  async function newer() { if (!/^https?:$/.test(location.protocol)) return; try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }), v = r.ok ? (await r.json()).version : 0; if (v > BUILD) { $('ver').textContent = `Version ${ver(BUILD)}. Version ${ver(v)} is out.`; $('bNew').hidden = false; $('bNew').textContent = 'Get version ' + ver(v); if (playing) toast(`Version ${ver(v)} is out. Reload from the menu after this game.`, 0); else if (attract && !lobbied()) { let was; try { was = sessionStorage.getItem('rimewall.auto'); sessionStorage.setItem('rimewall.auto', String(v)); } catch { was = String(v); } if (was !== String(v)) $('bNew').onclick(); } /* on the title screen nothing can be lost: take the new version at once */ return true; } } catch { } }
  $('bNew').onclick = async () => { try { await fetch(location.pathname, { cache: 'reload' }); } catch { } location.reload(); };
  newer(); let told_ = setInterval(async () => { if (await newer()) clearInterval(told_); }, 300000);

  // ---- playing with a friend ----
  $('myName').value = opt.name || ''; $('myName').oninput = e => { opt.name = clean(e.target.value); keep(); Net.pick(); seatChat(); if (!playing) crowd(); }; $('myName').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); };
  const hostName = () => { const h = room && room.host != null && Net.names[room.host]; return h || 'your friend'; };
  const lobbied = () => !playing && (Net.role === 'guest' ? Net.linked : Net.role === 'host' && Net.waiting > 0);
  // Who is here, at the top of the menu: one card per player with color, builder and whether they are ready.
  function crowd() {
    const on = lobbied(), e = $('crowd'); e.hidden = !on; if (!on) return; const mine = { m: Rank.mark(), n: clean(opt.name) || 'You', f: opt.fac, s: opt.slot, k: Net.role === 'host' ? 2 : room && room.rdy ? 1 : 0, me: 1 }, S_ = MAPS[opt.map].slots;
    e.innerHTML = [mine, ...Net.looks].sort((a, b) => (a.s < 0 ? 99 : a.s) - (b.s < 0 ? 99 : b.s)).map(p => { const s = S_[p.s]; return `<div style="--s:${s ? s.col : '#5b7a7c'}"><b>${p.m ? Rank.badge(p.m[0], p.m[1], 18) : ''}${p.n || 'Your friend'}</b><span>${s ? s.n : 'Choosing a color'}${FACTIONS[p.f] ? ', ' + FACTIONS[p.f].name : ''}</span><i class="${p.k ? 'yes' : ''}">${p.k === 2 ? 'Host' : p.k ? '✓ Ready' : p.old ? 'Old version: has to refresh (F5)' : s ? 'Not ready' : 'Choosing'}</i></div>`; }).join('');
  }
  // Before a match the chat sits in the menu, next to the builders, so everybody can agree on who plays what.
  function seatChat() { const on = lobbied(), at = on ? $('lobby') : document.body, c = $('chat'); $('lobby').hidden = !on; $('menu').classList.toggle('talk', on); if (c.parentNode !== at) { at === document.body ? at.insertBefore(c, $('tip')) : at.append(c); c.classList.toggle('lob', on); $('lines').scrollTop = 1e6; } $('say').placeholder = nameless() ? 'First, type your name here and press Enter' : on ? 'Talk to your friend. Enter sends' : 'Enter: chat'; c.classList.toggle('ask', nameless()); }
  const together = () => Net.role === 'guest' || (Net.role === 'host' && Net.count > 0);
  function invite() {
    if (attract && !playing && (lobbied() || Net.role === 'guest')) { setup(true); return; } // a friend is here: the title makes way for the lobby
    seatChat(); owed(); if (!playing) crowd(); $('chat').hidden = !together() && !playing && !lobbied(); holding(); { const l = Net.looks; document.querySelectorAll('[data-f] em').forEach((e, i) => { e.textContent = lobbied() ? l.filter(q => q.f === i).map(q => q.n || 'Your friend').join(', ') : ''; }); }
    const guest = Net.role === 'guest', b = $('bStart'); $('bFriend').hidden = guest || !Net.able(); $('bInvite').hidden = guest || !playing || !Net.able(); for (const id of ['mapBox', 'diffBox']) { const e = $(id); e.hidden = false; e.classList.toggle('ro', guest); e.querySelector('h3').textContent = (id === 'mapBox' ? polling() ? 'Map: click one to vote' : 'Map' : 'Difficulty') + (guest && !(id === 'mapBox' && polling()) ? `, picked by ${hostName()}` : ''); } $('mapBox').classList.toggle('poll', polling()); $('mapBox').parentNode.classList.toggle('gcol', guest);
    if (Net.role === 'host' && Net.waiting && !playing && (!chose || byAuto === opt.map && Net.waiting > 1 && !picked3)) forTwo();
    { const wait = !guest && !playing && !attract ? Net.unready : [], k = $('bSkip'); k.hidden = !wait.length; k.textContent = `Start without ${wait.length > 1 ? 'them' : wait[0]}`; if (!guest) { b.disabled = wait.length > 0; b.classList.remove('rdy', 'call'); if (!playing && !attract) b.textContent = wait.length ? `Waiting for ${wait.join(' and ')}` : 'Start match'; } }
    if (!guest) { const n = Net.role === 'host' ? Net.waiting : 0, s = Net.role === 'host' ? Net.seats() : []; $('joinNote').hidden = !Net.role; $('joinNote').textContent = s.length ? `${s.map(i => Net.names[i] ? `${Net.names[i]} (${SLOTS[i].n})` : SLOTS[i].n).join(' and ')} ${s.length > 1 ? 'are' : 'is'} in${Net.unready.length ? `. Start match waits until ${s.length > 1 ? 'everybody has' : 'they have'} pressed Ready.` : ' and ready. Press Start match.'}${Net.stale.length ? ` ${Net.stale.join(' and ')} has an older version and has to refresh their page (F5).` : ''}` : Net.stale.length ? `${Net.stale.join(' and ')} has an older version of the game and has to refresh their page (F5).` : n ? 'Your friend is here and choosing a color.' : Net.ready ? 'Your invite link is open. It is the same one as always, so your friend can just reload the page or click it again.' : Net.busy ? 'Another tab of yours has your invite link. Close that tab.' : 'Opening your invite link…'; }
    if (guest) { const m = room || {}; $('bResume').hidden = true; $('bStart').textContent = m.lost ? 'Try again' : m.on ? 'Join the game now' : m.rdy ? '✓ You are ready' : 'Ready'; b.disabled = !m.lost && !Net.linked; b.classList.toggle('rdy', !!m.rdy && !m.on && !m.lost); b.classList.toggle('call', !m.rdy && !m.on && !m.lost && Net.linked && Net.looks.length > 0 && Net.looks.every(l => l.k || l.old));
      $('joinNote').hidden = false; $('joinNote').textContent = m.lost ? m.lost + ' Trying again by itself…' : (!Net.linked ? 'Connecting to your friend…' : m.on ? m.lv <= Sim.FRESH ? 'The game has just started. Pick a color and a builder. What the computer built there turns back into gold for you.' : 'The game is already running. Pick a color and a builder. You can keep what the computer built there, or clear it for all the gold it cost.' : m.rdy ? `${hostName().replace(/^y/, 'Y')} starts the match. Not ready after all? Click the button again.` : Net.looks.length && Net.looks.every(l => l.k || l.old) ? 'Everybody else is ready and waits for you. Press Ready.' : 'Pick a color and a builder, then press Ready. The match waits for you.'); }
    const used = guest && room && room.host != null ? Net.looks.filter(l => l.r).map(l => l.s) : []; // a host may click a friend's place: the two swap
    document.querySelectorAll('[data-p]').forEach(e => { e.disabled = used.includes(+e.dataset.p); const l = lobbied() && Net.looks.find(l => l.r && l.s === +e.dataset.p); e.dataset.who = l ? l.n || 'Your friend' : ''; }); document.querySelectorAll('[data-f]').forEach(e => { e.disabled = false; });
    if (used.includes(opt.slot) && !playing) { opt.slot = (MAPS[opt.map].prefer.find(i => !used.includes(i)) ?? opt.slot); opts(); }
    if (Net.role === 'host') { $('invUrl').value = Net.ready ? Net.url : 'Getting a link…'; const s = Net.seats(); $('invState').textContent = s.length ? `Connected: ${s.map(i => SLOTS[i].n).join(', ')}.` : Net.waiting ? 'Your friend has opened the link and is choosing a color.' : 'Nobody has opened it yet. This link never changes, and it works whenever you have the game open.'; }
  }
  // Two players start on the map made for two, unless the host picked something else by hand. Three zones each comes with its side gates.
  let picked3 = false;
  function forTwo() { const at = MAPS[opt.map].base || opt.map; if (!playing && !picked3 && byAuto === opt.map && Net.waiting > 1) { picked3 = true; byAuto = 'three'; pickMap('three'); return; } /* a third person: the map made for three, unless somebody picked another one */ if (playing || chose && at !== 'thirds' && at !== 'rows') return; const id = !chose ? 'duo' : (at === 'rows' ? 'rows' : 'thirds') + (gated ? opt.map.slice(at.length) : at === 'rows' ? 'All' : 'Plus'); chose = gated = true; if (id !== opt.map) pickMap(id); byAuto = opt.map; }
  $('bFriend').onclick = () => { setup(true); forTwo(); Net.host(); $('inv').hidden = false; invite(); };
  $('bInvite').onclick = () => { Net.host(); $('inv').hidden = false; invite(); };
  $('invClose').onclick = () => { $('inv').hidden = true; };
  $('invCopy').onclick = async () => { $('invUrl').select(); try { await navigator.clipboard.writeText($('invUrl').value); $('invCopy').textContent = 'Copied'; } catch { $('invCopy').textContent = 'Press Ctrl+C'; } setTimeout(() => { $('invCopy').textContent = 'Copy link'; }, 1500); };
  Net.init({
    state: () => clip ? clip.keep : S, seat: () => playing ? seat : opt.slot, playing: () => playing && !S.over && !clip, paused: () => paused, pauser: () => pauser, speed: () => speed, pause: (v, by) => { pause(v, by); Net.flush(true); }, setSpeed, say: toast, changed: () => invite(), map: () => playing ? S.map : opt.map, diff: () => playing ? S.diff : opt.diff, share: () => !!opt.share, rules: () => opt.rules, levels, mark: () => Rank.mark(),
    act(i, o) { const n = S.n, e = Sim.exec(S, i, o); if (!e) Net.order(n, i, o); },
    lobby(m) {
      if (m.b > BUILD && (!playing || S.over)) { let was; try { was = sessionStorage.getItem('rimewall.re'); sessionStorage.setItem('rimewall.re', m.b); } catch { was = m.b; } if (was !== String(m.b)) { $('bNew').onclick(); return; } } // the host has a newer version: get it, once
      const back = playing && !m.on && !S.over, again = room && room.again; if (!playing && m.map !== opt.map && Object.hasOwn(MAPS, m.map)) { opt.map = m.map; if (!again) opt.slot = MAPS[m.map].prefer[0]; menu(); } room = Object.assign(room || {}, m, { lost: '', again: 0 }); if (back) menu();
      if (again || !m.on && !playing && !room.asked) { room.asked = 1; Net.hello(opt.slot, opt.fac, opt.name); } if (!playing) opts(); invite(); }, // whoever has the link open is in: there is no Ready button to forget
    // The host took this place, so the two have swapped.
    moved(i) { if (playing || !MAPS[opt.map].slots[i]) return; const was = opt.slot; opt.slot = i; opts(); if (was !== i) toast(`Your friend took ${MAPS[opt.map].slots[was]?.n || 'that place'}. You now have ${MAPS[opt.map].slots[i].n}`, 0); },
    full(s, as) { if (as != null) { opt.slot = as; begin(s, true, as); $('joinNote').hidden = true; return; } if (!playing) return; if (clip) { s.fx = clip.keep.fx; clip.keep = s; return; } s.fx = S.fx; S = s; },
    sync(p, sp, by, w) { if (p !== paused || by != null && by !== pauser) pause(p, by); if (sp !== speed) setSpeed(sp); if (w && typeof w === 'object') { const ok = {}; for (const i in w) if (SLOTS[i] && [1, 2, 3].includes(w[i])) ok[i] = w[i]; wants = ok; speedWish(ok); } },
    want, wants: () => wants, voted,
    heard, pinged, goOld, build: BUILD, name: () => opt.name, fac: () => opt.fac, lost(m) { const again = playing || room && (room.asked || room.again) ? 1 : 0; if (playing) opt.slot = seat; room = { lost: m, again }; if (playing && !S.over) menu(); invite(); } // again: was in, so goes straight back in
  });

  let noteT = 0, noteDue = 0, hurtL = 0, hudT = 0, saveT = 0;
  function frame(now, hiddenTick) {
    const real = (now - last) / 1000 || 0, dt = Math.min(together() ? 1.5 : .1, (now - last) / 1000 || 0); last = now; let al = 0;
    if (zoomT && performance.now() - zoomT > 170) { zoomT = 0; if (Math.abs(spc - c) > .01) { spc = c; zk = 1; sprites = {}; } camera(); } // the zoom has come to rest
    if (clip) al = reel(dt);
    else if (playing && Net.role === 'guest') { clock += paused ? 0 : dt; if (S.over) Net.follow.acc = 0; else al = Net.follow(S, dt, speed, DT); }
    else { if (S.over && !paused) clock += dt; if (!paused && !S.over) { clock += dt; acc += playing ? dt * speed : attract ? dt : 0; if (attract) showtime(); while (acc >= DT) { acc -= DT; Sim.step(S, DT); } } al = Math.min(1, acc / DT); if (playing) Net.flush(); }
    if (playing && !S.over && !clip) scout();
    if (hiddenTick) return;
    const covered = !playing && !clip && $('menu').classList.contains('one') && !$('menu').classList.contains('title') && !$('menu').classList.contains('off'); // the setup hides the board: drawing it behind a text box only cost frames
    if (!covered) { if (attract && !playing) drift(real); slide(real); if (!paused) labour(dt * (playing ? Math.sqrt(speed) : 1)); weather(real); draw(al); }
    if (clip) { } else if (playing) { if (S.lives < lives) { beep(110, .3, 'sawtooth', .06, 60); if (now - hurtT > 1500) { hurtT = now; hurtL = lives; } noteDue = 1; $('stage').classList.remove('hurt'); void $('stage').offsetWidth; $('stage').classList.add('hurt'); toast(through(S.last, hurtL - S.lives)); } lives = S.lives; if (noteDue && (now - noteT > 4000 || S.over)) { noteDue = 0; noteT = now; note(`${CREEPS[S.last].n} got through, ${S.lives} ${S.lives === 1 ? 'life' : 'lives'} left`); } if (S.over && $('end').hidden && !seen) { if (!endT) { endT = now; curtain(); } else if (now - endT > (S.over.win ? 4400 : 3400)) finish(); } }
    else if (S.over) menu();
    if (now - hudT > 120) { hudT = now; hud(); tally(); } if (now - saveT > 10000) { saveT = now; autosave(); }
    requestAnimationFrame(t => frame(t));
  }
  // Browsers stop drawing hidden tabs, so a shared match is kept going by a timer instead.
  setInterval(() => { if (!document.hidden && opt.sound && Music.state.ctx === 'running') breeze(); }, 4000);
  setInterval(() => { if (document.hidden && playing && together()) frame(performance.now(), true); }, 250);
  const ro = new ResizeObserver(() => { layout(); putMeter(); if (S) draw(1); /* a resized canvas is empty: fill it before the browser shows it */ }); $('bSound').setAttribute('aria-pressed', opt.sound); 
  const boot = d => { menu(); if (d && d.save) { store.set('save' + Sim.V, d.save); $('bResume').hidden = false; $('bResume').click(); } ro.observe($('stage')); document.fonts?.ready.then(() => { bgc = 0; layout(); }); requestAnimationFrame(t => frame(t)); const j = /^#join-([a-z0-9]{6,12})$/.exec(location.hash); if (j) { opt.seen = Math.min(opt.seen, 1); Net.join(j[1]); } else if (Net.able() && Net.known) Net.host(); invite(); }; // whoever has invited a friend before has their link open again at once
  const hot = window.claude?.hot; hot?.snapshot?.(() => playing && !S.over && !clip ? { save: Sim.save(S) } : {});
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  window.__game = { get S() { return S; }, get best() { return best; }, get clip() { return !!clip; }, get ui() { return { foe, pick, sel, aim: !!aim, town: townOn, sure: !!sure, view }; }, act, step(n) { for (let i = 0; i < n; i++) Sim.step(S, DT); hud(); }, look, P: (x, y) => { const p = P(x, y), r = cv.getBoundingClientRect(); return [r.left + p[0] / dpr, r.top + p[1] / dpr]; } };
}
