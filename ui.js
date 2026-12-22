{
  const $ = i => document.getElementById(i), { W, H, MID, FACTIONS, SENDS, DIFF } = Sim;
  const cv = $('cv'), g = cv.getContext('2d'), DT = 1 / 20, SK = 'QWERTASDFG';
  const store = { get(k) { try { return localStorage.getItem('rimewall.' + k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('rimewall.' + k) : localStorage.setItem('rimewall.' + k, v); } catch { } } };
  const opt = Object.assign({ fac: 0, mode: '1', diff: 'normal', sound: true, seen: 0 }, JSON.parse(store.get('opt') || '{}'));
  let S, playing = false, paused = false, speed = 1, view = 0, pick = -1, sel = 0, hover = null, ghost = null, acc = 0, last = 0, clock = 0, drag = null, coachAt = 0, floats = [];
  const me = () => S.P[0], money = n => Math.floor(n).toLocaleString('en-US'), mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

  // ---- sound ----
  let ac; const last_ = {};
  function beep(f, d = .08, type = 'triangle', v = .05, to = f) {
    if (!opt.sound || !playing) return; const n = performance.now(); if (n - (last_[f] || 0) < 70) return; last_[f] = n;
    try { ac ||= new AudioContext(); const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(to, ac.currentTime + d); a.gain.setValueAtTime(v, ac.currentTime); a.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(a).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch { }
  }
  let toastT; function toast(m, bad = 1) { const t = $('toast'); t.textContent = m; t.style.background = bad ? '' : '#1b423e'; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1500); if (bad) beep(150, .12, 'square', .03); }

  // ---- board geometry ----
  let c = 30, ox = 0, oy = 0, port = false, bg = document.createElement('canvas'), sprites = {};
  const P = (x, y) => port ? [ox + y * c, oy + x * c] : [ox + x * c, oy + y * c];
  const inv = (px, py) => { const a = Math.round((px - ox) / c), b = Math.round((py - oy) / c); return port ? [b, a] : [a, b]; };
  function layout() {
    const r = $('stage').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w || !h) return;
    port = h > w * 1.05; const A = port ? H : W, B = port ? W : H;
    c = Math.min(w / (A + (port ? .5 : 3)), h / (B + (port ? 3 : 1.3))); ox = (w - (A - 1) * c) / 2; oy = (h - (B - 1) * c) / 2 + (port ? 0 : c * .05);
    cv.width = bg.width = w; cv.height = bg.height = h; sprites = {}; Art.ground(bg, P, c, W, H, port);
  }
  function sprite(f, k, lv) {
    const id = f + '/' + k + '/' + lv; if (sprites[id]) return sprites[id];
    const s = document.createElement('canvas'), z = Math.ceil(c * 1.7); s.width = s.height = z; const q = s.getContext('2d'); q.translate(z / 2, z * .6); q.scale(c, c); Art.tower(q, f, k, lv); return sprites[id] = s;
  }

  // ---- drawing ----
  const RED = '#d2323a', shotCol = ['#ff7a2f', '#4fb4dd', '#7fbf3b', '#4c9a3f'], beamCol = ['#ffb02e', '#7fd4f5', '#8fe03f', '#ffe96b'];
  function ring(x, y, r, col, fill) { const p = P(x, y); g.beginPath(); g.arc(p[0], p[1], r * c, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (col) { g.strokeStyle = col; g.lineWidth = Math.max(1.5, c * .05); g.stroke(); } }
  let routeKey = '', routePts = null;
  function draw(al) {
    const p = S.P[view], mine = view === 0 && playing; g.drawImage(bg, 0, 0);
    // Footprints along the current path, or the path a hovered tower would create.
    const gh = mine && pick >= 0 && hover && !ghost ? hover : null, key = view + ':' + p.towers.length + ':' + (p.towers.at(-1)?.id) + ':' + (gh || '');
    if (key !== routeKey) { routeKey = key; routePts = gh ? Sim.route(p.grid, gh[0], gh[1]) : Sim.route(p.grid, -1, -1); }
    if (routePts) { g.fillStyle = gh ? '#d2323acc' : '#8fb0b6'; const off = (clock * 1.4) % 1; for (let i = 0; i < routePts.length - 1; i++) { const a = routePts[i], b = routePts[i + 1], q = P(a[0] + (b[0] - a[0]) * off, a[1] + (b[1] - a[1]) * off); g.beginPath(); g.arc(q[0], q[1], c * (gh ? .1 : .075), 0, 7); g.fill(); } }
    const s = sel && view === 0 && me().towers.find(t => t.id === sel);
    if (s) { const T = Sim.typ(p, s); ring(s.x, s.y, T.r + (s.lv - 1) * .08, RED, '#d2323a1c'); if (T.buff) ring(s.x, s.y, 2.01, '#3f8a50'); }
    const items = [];
    for (const t of p.towers) items.push([P(t.x, t.y)[1], 0, t]);
    for (const k of p.creeps) { const x = k.px + (k.x - k.px) * al, y = k.py + (k.y - k.py) * al, q = P(x, y); items.push([q[1] + (SENDS[k.k].air ? 1e5 : 0), 1, k, q]); }
    items.sort((a, b) => a[0] - b[0]);
    for (const [, kind, o, q] of items) {
      if (!kind) {
        const q = P(o.x, o.y), im = sprite(p.fac, o.k, o.lv), T = Sim.typ(p, o), kick = Math.max(0, o.cd / T.cd - .82) * .5; g.drawImage(im, q[0] - im.width / 2, q[1] - im.height * .6 + kick * c * .4);
      } else {
        const f = SENDS[o.k], z = Art.SIZE[o.k], lift = f.air ? .55 : 0; const hop = f.air ? 0 : Math.abs(Math.sin(clock * 8 + o.id)) * .06;
        Art.disc(g, '#2f4f5a40', q[0], q[1] + c * .26 * z, c * .28 * z, .4);
        g.save(); g.translate(q[0], q[1] - (lift + hop) * c); g.scale(c * .82, c * .82); if ((port ? o.y - o.py : o.x - o.px) < -.001) g.scale(-1, 1); Art.creep(g, o.k, clock + o.id * .37); g.restore();
        const top = q[1] - (lift + .48 * z) * c, bw = c * .62 * Math.min(1.5, z);
        if (o.sl > 0 && !f.free || o.fz > 0) ring2(q, .3 * z, o.fz > 0 ? '#ffffffcc' : '#58b7e8', lift); if (o.pt > 0) Art.disc(g, '#7fbf3b', q[0] + bw * .62, top, c * .08); if (o.sh > 0) Art.disc(g, '#7b4b9c', q[0] - bw * .62, top, c * .08);
        if (o.hp < o.mx) { g.fillStyle = '#16302f'; g.fillRect(q[0] - bw / 2 - 1, top - c * .05 - 1, bw + 2, c * .1 + 2); g.fillStyle = o.hp > o.mx * .4 ? '#6fbf5a' : RED; g.fillRect(q[0] - bw / 2, top - c * .05, bw * Math.max(0, o.hp / o.mx), c * .1); }
      }
    }
    for (const h of p.shots) { const q = P(h.x, h.y), T = FACTIONS[p.fac].towers[h.k]; Art.disc(g, '#ffffffb0', q[0], q[1] - c * .2, c * (T.splash ? .17 : .1)); Art.disc(g, shotCol[p.fac], q[0], q[1] - c * .2, c * (T.splash ? .13 : .075)); }
    for (const f of p.fx) {
      const a = f.l / f.m, q = P(f.x, f.y), col = beamCol[p.fac]; g.globalAlpha = a;
      if (f.f === 'nova') ring(f.x, f.y, f.r * (1 - a * .6), col); else if (f.f === 'heal') ring(f.x, f.y, f.r * (1 - a), '#3fbf83');
      else if (f.f === 'boom') { ring(f.x, f.y, f.r * (1 - a * .5), null, shotCol[p.fac] + '66'); }
      else if (f.f === 'beam') { const e = P(f.a, f.b); Art.line(g, col, c * .2 * a, q[0], q[1] - c * .32, e[0], e[1]); Art.line(g, '#fff', c * .07, q[0], q[1] - c * .32, e[0], e[1]); }
      else if (f.f === 'chain') { const e = P(f.a, f.b), n = [q[0], q[1] - c * .2]; for (let i = 1; i < 4; i++) n.push(q[0] + (e[0] - q[0]) * i / 4 + (Math.random() - .5) * c * .4, q[1] + (e[1] - q[1]) * i / 4 + (Math.random() - .5) * c * .4); n.push(...e); Art.line(g, '#c9a100', c * .11, ...n); Art.line(g, '#fffbd0', c * .05, ...n); }
      else if (f.f === 'die') { for (let i = 0; i < 6; i++) { const w = i * 1.05, d = (1 - a) * .55; Art.disc(g, '#fff', q[0] + Math.cos(w) * d * c, q[1] + Math.sin(w) * d * c, c * .09 * a); } if (mine) label('+' + f.g, q[0], q[1] - (1 - a) * c * .8, '#8a5a00', .36); }
      else if (f.f === 'leak') label('−' + f.g + (f.g > 1 ? ' lives' : ' life'), port ? q[0] : q[0] - c * .5, q[1] - c - (1 - a) * c * .6, RED, .62);
      g.globalAlpha = 1;
    }
    if (mine && pick >= 0 && hover) {
      const T = FACTIONS[p.fac].towers[pick], e = Sim.why(p, ...hover), poor = p.gold < T.cost, q = P(...hover);
      g.fillStyle = e ? '#d2323a77' : poor ? '#d2a23277' : '#3f8a5077'; g.fillRect(q[0] - c / 2, q[1] - c / 2, c, c); if (!e) ring(hover[0], hover[1], T.r, '#16302f66', '#16302f12');
      g.globalAlpha = .75; const im = sprite(p.fac, pick, 1); g.drawImage(im, q[0] - im.width / 2, q[1] - im.height * .6); g.globalAlpha = 1;
    }
  }
  const ring2 = (q, r, col, lift) => { g.strokeStyle = col; g.lineWidth = c * .07; g.beginPath(); g.ellipse(q[0], q[1] + (.24 - lift) * c, r * c, r * c * .4, 0, 0, 7); g.stroke(); };
  function label(t, x, y, col, z) { g.font = `800 ${c * z}px "Alegreya Sans",sans-serif`; g.textAlign = 'center'; g.lineWidth = c * .1; g.strokeStyle = '#ffffffdd'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }
  function mini(cv, p) {
    const q = cv.getContext('2d'), z = 8; if (cv.width !== W * z) { cv.width = W * z; cv.height = H * z; }
    q.fillStyle = '#e6eeec'; q.fillRect(0, 0, W * z, H * z);
    for (const t of p.towers) { q.fillStyle = t.k ? Art.PAL[p.fac][3] === '#e9fbff' ? '#3f9cc9' : Art.PAL[p.fac][3] : Art.PAL[p.fac][1]; q.fillRect(t.x * z + 1, t.y * z + 1, z - 1, z - 1); if (t.lv > 2) { q.fillStyle = '#fff'; q.fillRect(t.x * z + 3, t.y * z + 3, 3, 3); } }
    q.fillStyle = RED; for (const k of p.creeps) if (k.x > 0) { q.beginPath(); q.arc(k.x * z + 4, k.y * z + 4, k.k > 7 ? 5 : 3, 0, 7); q.fill(); }
  }

  // ---- panels ----
  const cost = n => `<span class="c">${n}</span>`;
  function panels() {
    const p = me(), F = FACTIONS[p.fac], solo = S.mode === 'solo';
    $('build').querySelector('.row').innerHTML = F.towers.map((t, i) => `<button class="it" data-b="${i}" title="${t.n}. ${t.d}"><kbd>${i + 1}</kbd><canvas></canvas><span class="nm">${t.n}</span>${cost(t.cost)}</button>`).join('');
    $('build').querySelectorAll('canvas').forEach((e, i) => Art.icon(e, q => Art.tower(q, p.fac, i, 1)));
    $('sh').textContent = solo ? 'Coming waves' : 'Send creeps'; $('tSend').textContent = solo ? 'Waves' : 'Send creeps';
    $('send').querySelector('.row').innerHTML = solo ? '<button class="it" id="callW"><span class="nm">Call next wave now</span><span class="c" id="callG"></span></button>' + [0, 1, 2, 3, 4].map(() => '<div class="it wv"><canvas></canvas><span class="nm"></span></div>').join('') :
      SENDS.map((s, i) => `<button class="it" data-s="${i}" title="${s.n}: ${s.c} creeps. ${s.d}. Adds ${s.inc} income."><kbd>${SK[i]}</kbd><em>+${s.inc}</em><canvas></canvas><span class="nm">${s.n}</span>${cost(s.cost)}<i class="stock"></i><span class="lock"></span></button>`).join('');
    if (solo) { $('callW').onclick = () => { if (!S.over) { Sim.callWave(S); waves(); beep(300, .2, 'sawtooth', .03, 180); } }; waves(); }
    else $('send').querySelectorAll('canvas').forEach((e, i) => Art.icon(e, q => { q.translate(0, -.08); Art.creep(q, i, 0); }, 1.45 / Art.SIZE[i] * (i ? 1 : 1.25)));
    $('lanes').innerHTML = S.P.map(q => `<button class="l" data-l="${q.id}"><div><b></b><small></small></div><canvas></canvas></button>`).join('');
    $('lanes').querySelectorAll('b').forEach((b, i) => b.textContent = S.P[i].name);
  }
  let wv = -1; function waves() { wv = S.wave; document.querySelectorAll('.wv').forEach((e, i) => { const n = S.wave + 1 + i, on = n <= Sim.WAVES; e.style.visibility = on ? '' : 'hidden'; if (!on) return; const w = Sim.waveInfo(n); Art.icon(e.firstChild, q => { q.translate(0, -.08); Art.creep(q, w.k, 0); }, 1.45 / Art.SIZE[w.k] * (w.k ? 1 : 1.25)); e.lastChild.textContent = `${n}: ${SENDS[w.k].n}`; e.title = SENDS[w.k].d; }); }
  function hud() {
    const p = me(), solo = S.mode === 'solo';
    $('gold').textContent = money(p.gold); $('inc').textContent = '+' + money(p.inc); $('paybar').firstChild.style.width = S.pay / Sim.PAY * 100 + '%';
    $('score').innerHTML = `<span>${S.P.filter(q => q.team === 0).length > 1 ? 'Our lives' : 'Lives'}<b>${S.lives[0]}</b></span>` + (solo ? `<span>Wave<b>${S.wave}/${Sim.WAVES}</b></span>` : `<span class="them">${S.P.length > 2 ? 'Their lives' : 'Rival'}<b>${S.lives[1]}</b></span>`) + `<span>${mmss(S.t)}</span>`;
    document.querySelectorAll('[data-b]').forEach((e, i) => { e.classList.toggle('on', pick === i); e.classList.toggle('no', p.gold < FACTIONS[p.fac].towers[i].cost); });
    document.querySelectorAll('[data-s]').forEach((e, i) => { const s = SENDS[i], lock = S.t < s.at; e.classList.toggle('no', !lock && (p.gold < s.cost || p.stock[i] < 1)); const l = e.lastChild; l.style.display = lock ? '' : 'none'; l.textContent = mmss(Math.max(0, s.at - S.t)); e.querySelector('.stock').style.width = p.stock[i] / Sim.STOCK * 100 + '%'; });
    if (solo) { if (wv !== S.wave) waves(); if ($('callG')) $('callG').textContent = S.wave >= Sim.WAVES ? 'last wave' : S.wave ? `+${Math.ceil(Math.max(0, S.nextWave)) * (1 + Math.floor((S.wave + 1) / 3))}` : `in ${Math.ceil(S.nextWave)}s`; }
    $('tgt').textContent = solo ? 'bonus gold for calling early' : S.t > Sim.DEEP ? `at ${S.P[p.target].name}. Deep winter: creeps ×${Sim.hpMul(S).toFixed(1)} health` : `at ${S.P[p.target].name}${S.P.length > 2 ? ' (pick a rival lane to change)' : ''}`;
    document.querySelectorAll('[data-l]').forEach((e, i) => {
      const q = S.P[i]; e.classList.toggle('view', view === i); e.classList.toggle('aim', !solo && p.target === i && view !== i); const k = q.creeps.length;
      const sm = e.querySelector('small'); sm.textContent = k ? k + ' creeps' : q.team === 0 ? 'clear' : '+' + money(q.inc); sm.classList.toggle('hit', k > 7); if (e.lastChild.offsetParent) mini(e.lastChild, q);
    });
    $('tag').textContent = !playing ? 'Computer players' : view === 0 ? `Your lane, ${FACTIONS[p.fac].name}` : `${S.P[view].name}, ${FACTIONS[S.P[view].fac].name}`;
    info(); coach();
  }
  let infoKey = ''; function info() {
    const p = me(), t = sel && view === 0 && playing && p.towers.find(t => t.id === sel), b = $('info');
    const T = t ? Sim.typ(p, t) : pick >= 0 && playing && view === 0 && !matchMedia('(max-width:980px)').matches ? FACTIONS[p.fac].towers[pick] : null;
    if (!T) { b.hidden = true; infoKey = ''; if (sel && !t && view === 0) sel = 0; return; }
    const lv = t ? t.lv : 1, d = T.dmg * Sim.LV[lv] * (1 + (t ? t.b : 0)), up = t ? Sim.upCost(p, t) : 0, key = [t ? t.id : 'p' + pick, lv, t && t.md, t && t.b, t && p.gold >= up].join();
    if (key !== infoKey) {
      infoKey = key; b.hidden = false; const f = n => n < 100 ? +n.toFixed(1) : money(n);
      b.innerHTML = `<h3>${T.n}${t ? ', level ' + lv : ''}</h3><p>${T.d}</p><div class="st"><span>Damage <b>${f(d)}</b></span><span>Every <b>${T.cd}s</b></span><span>Range <b>${(T.r + (lv - 1) * .08).toFixed(1)}</b></span>${T.poison ? `<span>Poison <b>${f(T.poison * Sim.LV[lv])}/s</b></span>` : ''}${t ? '<span>Dealt <b id="dealt"></b></span>' : ''}</div>` +
        (t ? `<div class="btns"><button id="iU" ${up && p.gold >= up ? '' : 'disabled'}>${up ? 'Upgrade ' + money(up) + ' (U)' : 'Fully upgraded'}</button><button id="iM" title="Which creep it shoots">Aim: ${['first', 'strongest', 'nearest'][t.md]}</button><button id="iS">Sell ${money(Sim.refund(t))} (X)</button></div>` : '');
      if (t) { $('iU').onclick = up_; $('iS').onclick = sell_; $('iM').onclick = () => { t.md = (t.md + 1) % 3; info(); }; }
    }
    if (t && $('dealt')) $('dealt').textContent = money(t.dealt);
  }
  function up_() { const t = me().towers.find(t => t.id === sel); if (!t) return; const e = Sim.upgrade(me(), t); e ? toast(e) : beep(520, .14, 'triangle', .06, 880); hud(); }
  function sell_() { const t = me().towers.find(t => t.id === sel); if (!t) return; Sim.sell(me(), t); sel = 0; routeKey = ''; beep(400, .12, 'triangle', .05, 220); hud(); }
  function coach() {
    const p = me(), n = p.towers.length; let m = '';
    if (playing && !S.over && opt.seen < 3 && view === 0) {
      if (n < 4) m = 'Pick a tower below, then click or drag across the snow to build a wall. Leave a gap: the red dots show the new path.';
      else if (S.mode !== 'solo' && !p.sent) m = 'Good. Now send a pack of Frost rats. Each pack you send raises your income for good.';
      else if (n < 16) m = 'Build a second wall with its gap at the opposite end, so creeps have to zigzag.';
      else if (S.t < 200 && !p.towers.some(t => t.k === 3)) m = 'Fliers come later and ignore walls. Place your anti-air tower (4) near the middle row.';
    }
    if ($('coach').textContent !== m) $('coach').textContent = m;
  }

  // ---- input ----
  const at = e => { const r = cv.getBoundingClientRect(), z = cv.width / r.width; return inv((e.clientX - r.left) * z, (e.clientY - r.top) * z); };
  const inside = h => h[0] >= 0 && h[1] >= 0 && h[0] < W && h[1] < H;
  function place(h, quiet) { const p = me(); if (S.over) return; const e = Sim.build(S, p, pick, h[0], h[1]); if (e) { if (!quiet) toast(e); } else { beep(230, .09, 'square', .04, 170); routeKey = ''; } hud(); }
  cv.addEventListener('pointerdown', e => {
    if (!playing || e.button) return; const h = at(e); if (view !== 0 || !inside(h)) { sel = 0; return; }
    const id = me().grid[h[1] * W + h[0]];
    if (id) { sel = id; pick = -1; hud(); return; }
    if (pick < 0) { sel = 0; hud(); return; }
    try { cv.setPointerCapture(e.pointerId); } catch { } drag = h; hover = h; place(h);
  });
  cv.addEventListener('pointermove', e => { const h = at(e); hover = inside(h) ? h : null; if (drag && hover && (h[0] !== drag[0] || h[1] !== drag[1])) { drag = h; if (!me().grid[h[1] * W + h[0]]) place(h, 1); } });
  const up = e => { drag = null; if (e.pointerType !== 'mouse') hover = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!drag) hover = null; });
  cv.addEventListener('contextmenu', e => { e.preventDefault(); pick = -1; sel = 0; hud(); });
  const choose = i => { if (!playing) return; pick = pick === i ? -1 : i; sel = 0; view = 0; hud(); };
  function buy(i) { if (!playing || S.over) return; const e = Sim.send(S, me(), i); e ? toast(e) : beep(200, .16, 'sawtooth', .035, 120); hud(); }
  $('build').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) choose(+b.dataset.b); });
  $('send').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) buy(+b.dataset.s); });
  $('lanes').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; look(+b.dataset.l); });
  function look(i) { if (!S.P[i]) return; view = i; if (playing && S.P[i].team !== 0) me().target = i; routeKey = ''; hud(); }
  const tab = s => { $('dock').className = s; $('tBuild').classList.toggle('on', s === 'b'); $('tSend').classList.toggle('on', s === 's'); layout(); };
  $('tBuild').onclick = () => tab('b'); $('tSend').onclick = () => tab('s');
  const pause = v => { paused = v; $('bPause').textContent = v ? 'Play' : 'Pause'; };
  $('bPause').onclick = () => playing && pause(!paused);
  $('bSpeed').onclick = () => { speed = speed === 3 ? 1 : speed + 1; $('bSpeed').textContent = speed + '×'; };
  $('bSound').onclick = () => { opt.sound = !opt.sound; $('bSound').setAttribute('aria-pressed', opt.sound); keep(); };
  $('bMenu').onclick = () => menu();
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !playing) return; const k = e.key.toUpperCase(), i = SK.indexOf(k);
    if (k >= '1' && k <= '5') choose(+k - 1); else if (k.length === 1 && i >= 0 && S.mode !== 'solo') buy(i); else if (k === ' ') { if (S.over) return; pause(!paused); } else if (k === 'TAB') $('bSpeed').click(); else if (k === 'M') $('bSound').click(); else if (k === 'U') up_(); else if (k === 'X') sell_(); else if (k === 'ESCAPE') { pick = -1; sel = 0; view = 0; routeKey = ''; hud(); } else if (k === 'N' && S.mode === 'solo') $('callW').click(); else return;
    e.preventDefault();
  });

  // ---- menu, saving, ending ----
  const keep = () => store.set('opt', JSON.stringify(opt));
  const MODES = [['solo', 'Alone', 'No rivals. Hold your lane through 30 waves, with a boss every tenth.'], ['1', '1 v 1', 'You against one computer rival.'], ['2', '2 v 2', 'You and a computer ally against two rivals. Each side shares its lives.'], ['3', '3 v 3', 'The full six lanes. Two allies with you, three rivals against.']];
  function opts() {
    $('modes').innerHTML = MODES.map(m => `<button data-m="${m[0]}" class="${opt.mode === m[0] ? 'on2' : ''}">${m[1]}</button>`).join(''); $('modeNote').textContent = MODES.find(m => m[0] === opt.mode)[2];
    $('diffs').innerHTML = Object.entries(DIFF).map(([k, d]) => `<button data-d="${k}" class="${opt.diff === k ? 'on2' : ''}" ${opt.mode === 'solo' ? 'disabled style="opacity:.45"' : ''} title="Rivals earn ${Math.round(d.eco * 100)}% of normal income">${d.name}</button>`).join('');
    document.querySelectorAll('[data-f]').forEach((e, i) => e.classList.toggle('on2', opt.fac === i)); keep();
  }
  $('facs').innerHTML = FACTIONS.map((f, i) => `<button data-f="${i}"><canvas></canvas><b>${f.name}</b><span>${f.blurb}</span></button>`).join('');
  $('facs').querySelectorAll('canvas').forEach((e, i) => Art.icon(e, q => Art.tower(q, i, 4, 3)));
  $('menu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.f) opt.fac = +d.f; if (d.m) opt.mode = d.m; if (d.d) opt.diff = d.d; if (d.f || d.m || d.d) opts(); });
  function begin(s, play) { S = s; playing = play; view = 0; pick = play ? 0 : -1; sel = 0; acc = 0; wv = -1; routeKey = ''; pause(false); $('menu').classList.toggle('off', play); $('end').hidden = true; panels(); hud(); layout(); }
  function menu() {
    if (playing && !S.over) { autosave(); }
    const s = store.get('save'); $('bResume').hidden = !s; opts(); const d = Sim.create({ mode: '1', diff: 'hard', seed: 5 + Math.floor(Math.random() * 900), demo: 1 });
    for (let i = 0; i < 20 * 130; i++) Sim.step(d, DT); begin(d, false);
  }
  function autosave() { if (playing && !S.over) store.set('save', Sim.save(S)); }
  $('bStart').onclick = () => { store.set('save', null); begin(Sim.create({ mode: opt.mode, diff: opt.diff, fac: opt.fac, seed: Math.floor(Math.random() * 1e9) }), true); };
  $('bResume').onclick = () => { let s = null; try { s = Sim.load(store.get('save')); } catch { } s ? (begin(s, true), pause(true), toast('Paused. Press Play when ready.', 0)) : toast('That save could not be read'); };
  addEventListener('pagehide', autosave); document.addEventListener('visibilitychange', () => { if (document.hidden) { autosave(); if (playing && !S.over) pause(true); } });
  function finish() {
    const won = S.over.win === 0, e = $('end'); store.set('save', null); if (won) opt.seen = 3; else opt.seen++; keep();
    e.innerHTML = `<div class="card"><h2 class="big">${won ? 'The wall held' : 'The wall fell'}</h2><p class="lede">${S.mode === 'solo' ? `You ${won ? 'survived all' : 'reached wave'} ${S.wave}${won ? ' waves' : ''}` : won ? 'Your rivals ran out of lives' : 'Your side ran out of lives'} after ${mmss(S.t)}.</p><table><tr><th>Lane</th><th>Kills</th><th>Let through</th><th>Sent</th><th>Income</th></tr>${S.P.map(p => `<tr><td>${p.name}</td><td>${money(p.kills)}</td><td>${p.leaks}</td><td>${money(p.sent)}</td><td>${money(p.inc)}</td></tr>`).join('')}</table><div class="go"><button class="prime" id="eA">Play again</button><button id="eM">Menu</button></div></div>`;
    e.hidden = false; $('eA').onclick = $('bStart').onclick; $('eM').onclick = menu; beep(won ? 440 : 220, .7, 'triangle', .08, won ? 880 : 90);
  }

  let hudT = 0, saveT = 0, lives = 0;
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
    if (!paused && !S.over) { clock += dt; acc += dt * (playing ? speed : 1); while (acc >= DT) { acc -= DT; Sim.step(S, DT); } }
    draw(Math.min(1, acc / DT));
    if (playing) { if (S.lives[0] < lives) beep(110, .3, 'sawtooth', .06, 60); lives = S.lives[0]; if (S.over && $('end').hidden) finish(); }
    else if (S.over) menu();
    if (now - hudT > 120) { hudT = now; hud(); } if (now - saveT > 10000) { saveT = now; autosave(); }
    requestAnimationFrame(frame);
  }
  const ro = new ResizeObserver(layout); $('bSound').setAttribute('aria-pressed', opt.sound); $('dock').className = 'b';
  const boot = d => { menu(); if (d && d.save) { store.set('save', d.save); $('bResume').hidden = false; $('bResume').click(); } ro.observe($('stage')); requestAnimationFrame(frame); };
  const hot = window.claude?.hot; hot?.snapshot?.(() => playing && !S.over ? { save: Sim.save(S) } : {});
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  window.__game = { get S() { return S; }, step(n) { for (let i = 0; i < n; i++) Sim.step(S, DT); hud(); }, look };
}
