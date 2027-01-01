// Co-op over a direct browser-to-browser connection (WebRTC, through the free PeerJS broker to find each other).
// The host runs the match. Every machine steps the same rules; the host tells the others which step to reach and which
// orders to apply before which step, and sends the whole state now and then so any drift corrects itself.
const Net = (() => {
  const SITE = 'https://martypremo-creator.github.io/Wintermaul/', PREFIX = 'rimewall-', FULL = 200;
  let peer, link, code = '', role = '', ui, conns = [], log = [], sent = 0, lastFull = 0, target = 0, orders = [];
  const able = () => typeof Peer !== 'undefined' && !(self.claude && self.claude.use);
  const lib = () => window.PEER_OPTIONS || {};
  const put = (c, m) => { try { if (c.open) c.send(JSON.stringify(m)); } catch { } }, all = m => conns.forEach(c => c.in && put(c, m));
  const int = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  // Names come from the network and end up inside the page, so only plain letters, digits and a few signs survive.
  const clean = v => String(v ?? '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 14);
  let told = {}, seen = [], busy = false; const mk = v => Array.isArray(v) && int(v[0], 21) && int(v[1], 11) ? [v[0], v[1]] : null; // a rank badge: rank and prestige, for show
  let toldMk = {}; const marks = () => { if (role !== 'host') return toldMk; const m = {}; for (const c of conns) if (c.seat >= 0 && c.mk) m[c.seat] = c.mk; return m; };
  const card = c => ({ m: c.mk || null, n: c.name || '', f: c.look ? c.look.f : -1, s: c.seat >= 0 ? c.seat : c.look ? c.look.s : -1, r: c.seat >= 0 ? 1 : 0, k: c.rdy ? 1 : 0, old: c.old ? 1 : 0 }); // name, builder, seat, and whether they pressed Ready
  const looks = () => role === 'host' ? conns.map(card) : role === 'guest' && link ? seen : []; // which builder everybody else has picked in the menu
  let shown = ''; function pick() { const k = [clean(ui.name()), ui.fac(), ui.seat(), role === 'host' ? ui.diff() + ui.share() + ui.levels() + JSON.stringify(ui.rules()) : ''].join('/'); if (k === shown) return; if (role === 'host') { shown = k; lobby(); } else if (link && link.open) { shown = k; put(link, { t: 'look', v: Sim.V, slot: ui.seat(), fac: ui.fac(), name: clean(ui.name()), mk: ui.mark() }); } }
  const names = () => { if (role !== 'host') return told; const n = {}; for (const c of conns) if (c.seat >= 0 && c.name) n[c.seat] = c.name; return n; };
  const why = e => ({ 'peer-unavailable': 'That game is not open any more. Ask your friend for a new link.', 'browser-incompatible': 'This browser cannot connect to other players.', network: 'Lost the matchmaking server. Check your connection.' })[e.type] || 'Could not connect (' + e.type + ').';

  // The vote on the map, before a match. Everybody who is here has one vote; most votes is played, and a tie goes to the host's pick.
  let myv = '', polled = null; const mapKey = k => typeof k === 'string' && Object.hasOwn(Sim.MAPS, k) && !Sim.MAPS[k].base && !Sim.MAPS[k].of ? k : '';
  function votes() { if (role === 'guest') return polled; const v = {}; if (myv) v[myv] = [clean(ui.name()) || 'Host']; for (const c of conns) if (c.mv && !c.old) (v[c.mv] ||= []).push(c.name || 'Your friend'); return v; }
  function won(at) { const v = votes(), top = Math.max(0, ...Object.values(v).map(l => l.length)), best = Object.keys(v).filter(k => v[k].length === top); return best.includes(myv) ? myv : best.includes(at) ? at : best[0] || ''; }
  function vote(k) { if (!mapKey(k)) return; if (role === 'guest') { if (link) put(link, { t: 'map', k }); } else { myv = k; if (role === 'host' && conns.length) ui.voted(''); } }

  // ---- host ----
  function lobby() { const S = ui.state(), m = { t: 'lobby', v: Sim.V, b: ui.build, names: { ...names(), [ui.seat()]: clean(ui.name()) }, marks: { ...marks(), [ui.seat()]: ui.mark() }, map: ui.map(), votes: votes(), diff: ui.diff(), share: ui.share(), rules: ui.rules(), levels: ui.levels(), host: ui.seat(), taken: conns.filter(c => c.seat >= 0).map(c => c.seat), on: ui.playing(), lv: ui.playing() ? S.level : 0, fac: ui.playing() ? S.P.map(p => p.fac) : null }; conns.forEach(c => put(c, { ...m, rdy: !!c.rdy, looks: [{ m: ui.mark(), n: clean(ui.name()), f: ui.fac(), s: ui.seat(), r: 1, k: 2 }, ...conns.filter(d => d !== c).map(card)] })); ui.changed(); }
  function full(c) { const S = ui.state(); put(c, { t: 'full', s: Sim.save(S), seat: c.seat, p: ui.paused(), sp: ui.speed() }); c.in = true; }
  function free(want, c) { const S = ui.playing() && ui.state(), used = new Set([ui.seat(), ...(S ? S.P.filter(p => p.lord != null).map(p => p.id) : []), ...conns.filter(d => d !== c && d.seat >= 0).map(d => d.seat)]); if (Sim.MAPS[ui.map()].prefer.includes(want) && !used.has(want)) return want; return Sim.MAPS[ui.map()].prefer.find(i => !used.has(i)) ?? -1; }
  // The host took a place or changed the map: whoever is in the way moves, into the host's old place if that is free.
  function claim(was) {
    if (role !== 'host' || ui.playing()) return; const ok = Sim.MAPS[ui.map()].prefer;
    for (const c of conns) if (c.seat >= 0 && (c.seat === ui.seat() || !ok.includes(c.seat))) { c.seat = free(was, c); if (c.look) c.look.s = c.seat; put(c, { t: 'seat', s: c.seat }); }
    for (const c of conns) if (c.seat < 0 && !c.old && c.name != null) { const s = free(c.look ? c.look.s : -1, c); if (s < 0) continue; c.seat = s; if (c.look) c.look.s = s; put(c, { t: 'seat', s }); ui.say((c.name || 'Your friend') + ' is in as ' + Sim.SLOTS[s].n, 0); } // somebody who found no place on the smaller map
    lobby();
  }
  function host(cb) {
    if (role === 'host') return; role = 'host'; code = mine() || fresh(); open(0);
  }
  // The link stays the same on this computer, so a friend can reuse it after a refresh or an update.
  // It never changes by itself: while another tab holds it, this one waits its turn.
  const mine = () => { try { const c = localStorage.getItem('rimewall.code'); return /^[a-z0-9]{8}$/.test(c) ? c : ''; } catch { return ''; } };
  function fresh() { const c = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); try { localStorage.setItem('rimewall.code', c); } catch { } return c; }
  function open(tries) {
    peer = new Peer(PREFIX + code, lib()); peer.on('open', () => { busy = false; ui.changed(); }); peer.on('disconnected', () => { if (role === 'host') setTimeout(() => { try { peer.reconnect(); } catch { } }, 2000); });
    peer.on('error', e => {
      // Right after a refresh the old page may still hold the link for a moment. Another open tab holds it until it is closed.
      if (e.type === 'unavailable-id') { try { peer.destroy(); } catch { } setTimeout(() => { if (role !== 'host') return; if (tries === 5) { busy = true; ui.changed(); } open(tries + 1); }, tries < 8 ? 1500 : 5000); return; }
      if (e.type !== 'network') ui.say(why(e)); if (['browser-incompatible', 'server-error'].includes(e.type)) stop();
    });
    peer.on('connection', c => {
      if (conns.length >= 8) return c.close(); /* whoever finds no free place on this map waits in the lobby until the host picks a bigger one */ c.seat = -1; c.seen = Date.now(); conns.push(c); c.on('open', lobby);
      c.on('data', raw => {
        c.seen = Date.now(); let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== 'object') return;
        if ((m.t === 'hello' || m.t === 'look') && m.v !== Sim.V && !(m.v == null && Sim.V === 22)) { /* pages older than 0.0.26 do not say which rules they have: 22 is the last they can be on */ c.seat = -1; c.name = clean(m.name); if (!c.old) { c.old = true; setTimeout(() => { if (!conns.includes(c)) return; put(c, { t: 'chat', who: -1, x: 'This game has been updated. Refresh this page (F5) to play.', by: 'Rimewall' }); ui.say((c.name || 'Your friend') + ' has an older version of the game and has to refresh their page (F5)', 0); }, 5000); } lobby(); } // a page in the menu fetches the new version by itself within seconds, so this waits
        else if (m.t === 'hello' && int(m.slot, 9) && int(m.fac, Sim.FACTIONS.length)) { c.seat = free(m.slot, c); c.fac = m.fac; c.name = clean(m.name); c.mk = mk(m.mk); if (ui.playing() && c.seat >= 0) { ui.act(c.seat, { a: 'take', f: m.fac }); flush(true); conns.forEach(d => d === c && full(d)); ui.say((c.name || Sim.SLOTS[c.seat].n) + ' joined', 0); } else if (c.seat >= 0) ui.say((c.name || 'Your friend') + ' is ready as ' + Sim.SLOTS[c.seat].n, 0); lobby(); }
        else if (m.t === 'look' && int(m.fac, Sim.FACTIONS.length)) { c.look = { n: clean(m.name), f: m.fac, s: int(m.slot, 9) ? m.slot : -1 }; c.name = c.look.n; c.mk = mk(m.mk); if (!ui.playing()) { c.fac = m.fac; const was = c.seat; c.seat = free(int(m.slot, 9) ? m.slot : -1, c); if (was < 0 && c.seat >= 0) ui.say((c.name || 'Your friend') + ' is in as ' + Sim.SLOTS[c.seat].n, 0); } lobby(); } // what a friend is looking at in the menu
        else if (m.t === 'order' && c.in && c.seat >= 0 && ui.playing() && m.c && ['build', 'up', 'sell', 'aim', 'give', 'call', 'buy', 'town', 'clean', 'back'].includes(m.c.a)) ui.act(c.seat, m.c);
        else if (m.t === 'chat' && typeof m.x === 'string' && m.x.trim()) { const now = Date.now(); c.said = (c.said || []).filter(t => now - t < 5000); if (c.said.length < 8) { c.said.push(now); tell(c.seat, m.x.trim().slice(0, 200), c.name || ''); } }
        else if (m.t === 'rdy' && !c.old && !ui.playing()) { const on = m.on === true; if (on && !c.rdy) ui.say((c.name || 'Your friend') + ' is ready', 0); c.rdy = on; lobby(); }
        else if (m.t === 'map' && !c.old && mapKey(m.k) && !ui.playing()) { if (c.mv !== m.k) { c.mv = m.k; ui.voted(c.name || 'Your friend'); } }
        else if (m.t === 'ping' && c.in && c.seat >= 0 && Number.isFinite(m.x) && Number.isFinite(m.y)) { const now = Date.now(); c.pung = (c.pung || []).filter(t => now - t < 4000); if (c.pung.length < 6) { c.pung.push(now); point(c.seat, m.x, m.y); } }
        else if (m.t === 'ui' && c.in) { if (typeof m.p === 'boolean') ui.pause(m.p, c.seat); if ([1, 2, 3].includes(m.sp)) ui.want(c.seat, m.sp); }
      });
      const gone = () => { if (!conns.includes(c)) return; conns.splice(conns.indexOf(c), 1); if (c.seat >= 0 && c.in && ui.playing()) { ui.act(c.seat, { a: 'leave' }); ui.say(Sim.SLOTS[c.seat].n + ' left. Click ' + Sim.SLOTS[c.seat].n + ' in the meter to take over for free, or the computer starts building there in a moment.'); } if (c.mv && !ui.playing()) ui.voted(''); lobby(); };
      c.gone = gone; c.on('close', gone); c.on('error', gone);
    });
    ui.changed();
  }
  // Chat. The host shows a line and passes it to everyone; a friend's line goes through the host, which says whose it is.
  function tell(who, x, by = '') { ui.heard(who, x, by); conns.forEach(c => put(c, { t: 'chat', who, x, by })); } // by: a name, for a friend without a color yet
  function chat(x) { if (role === 'host') tell(ui.seat(), x, clean(ui.name())); else if (link) put(link, { t: 'chat', x }); else ui.heard(ui.seat(), x); }
  // Pings travel the same way: a player number and a place on the map.
  function point(who, x, y) { ui.pinged(who, x, y); conns.forEach(c => c.in && put(c, { t: 'ping', who, x, y })); }
  function ping(x, y) { if (role === 'host') point(ui.seat(), x, y); else if (link) put(link, { t: 'ping', x, y }); else ui.pinged(ui.seat(), x, y); }
  function order(n, i, c) { if (role === 'host') log.push([n, i, c]); }
  // Called every frame by the host while a match runs.
  function flush(now) {
    if (role !== 'host' || !conns.some(c => c.in)) { log = []; return; }
    const t = performance.now(), S = ui.state(); if (!now && t - sent < 50 && !log.length) return; sent = t;
    all({ t: 'go', n: S.n, c: log, p: ui.paused(), pb: ui.pauser(), sp: ui.speed(), w: ui.wants() }); log = [];
    if (S.n - lastFull >= FULL || S.n < lastFull) { lastFull = S.n; all({ t: 'full', s: Sim.save(S), p: ui.paused(), sp: ui.speed() }); }
  }
  // Seats of friends who are ready when the host starts a new match.
  // Everybody else who holds a place has to say so before a match starts. The host can go without them: they lose the place and may still join later.
  const unready = () => conns.filter(c => !c.old && c.seat >= 0 && !c.rdy).map(c => c.name || 'Your friend');
  const guests = () => conns.filter(c => { if (!c.rdy) c.seat = -1; return c.seat >= 0; }).map(c => { c.seat = free(c.seat, c); return { slot: c.seat, fac: c.fac }; }).filter(m => m.slot >= 0);
  function started() { if (role !== 'host') return; log = []; lastFull = 0; myv = ''; conns.forEach(c => { c.in = false; c.mv = ''; c.rdy = false; if (c.seat >= 0) full(c); }); lobby(); }

  // ---- guest ----
  function join(id, tries = 0) {
    role = 'guest'; code = id; if (!able()) { ui.lost('This page cannot connect to other players.'); return; }
    let done = 0; const fail = m => { if (done) return; done = 1; try { peer.destroy(); } catch { } link = null; ui.lost(m); if (tries < 240) setTimeout(() => { if (role === 'guest' && code === id) join(id, tries + 1); }, tries < 40 ? 2500 : 8000); }; // a host who reloads is back within seconds
    join.fail = fail; peer = new Peer(lib()); peer.on('error', e => fail(why(e))); const wait = setTimeout(() => fail('Could not reach your friend. Their network or yours may block direct connections.'), 20000);
    peer.on('open', () => { link = peer.connect(PREFIX + id, { reliable: true }); link.on('open', () => { clearTimeout(wait); link.seen = Date.now(); shown = ''; pick(); ui.changed(); });
      link.on('data', raw => {
        link.seen = Date.now(); const m = JSON.parse(raw);
        if (m.t === 'lobby') { polled = null; if (m.votes && typeof m.votes === 'object') { polled = {}; for (const [k, l] of Object.entries(m.votes)) if (mapKey(k) && Array.isArray(l)) polled[k] = l.slice(0, 9).map(clean); } told = {}; for (const [i, n] of Object.entries(m.names || {})) if (int(+i, 9)) told[i] = clean(n); toldMk = {}; for (const [i, v] of Object.entries(m.marks || {})) if (int(+i, 9) && mk(v)) toldMk[i] = mk(v); seen = (Array.isArray(m.looks) ? m.looks : []).filter(l => l && typeof l === 'object').map(l => ({ n: clean(l.n), f: int(l.f, Sim.FACTIONS.length) ? l.f : -1, s: int(l.s, 9) ? l.s : -1, r: l.r ? 1 : 0, k: int(l.k, 3) ? l.k : 0, m: mk(l.m) })); }
        if (m.t === 'lobby') { if (m.v === Sim.V || m.b > ui.build) ui.lobby(m); else if (!(m.on && ui.goOld(m.b))) fail('Your friend has an older version of the game. They have to refresh their page (F5), then this one connects by itself.'); } /* a friend still in a match on an older version: this page moves to that version's kept copy and joins there */
        else if (m.t === 'seat' && int(m.s, 9)) ui.moved(m.s);
        else if (m.t === 'full') { const S = Sim.load(m.s); if (!S) return; orders = orders.filter(o => o[0] >= S.n); target = Math.max(S.n, m.seat != null ? 0 : target); ui.full(S, m.seat); ui.sync(m.p, m.sp); }
        else if (m.t === 'chat' && typeof m.x === 'string') ui.heard(Number.isInteger(m.who) ? m.who : -1, m.x.slice(0, 200), clean(m.by));
        else if (m.t === 'ping' && int(m.who, 9) && Number.isFinite(m.x) && Number.isFinite(m.y)) ui.pinged(m.who, m.x, m.y);
        else if (m.t === 'go') { target = Math.max(target, m.n); orders.push(...m.c); ui.sync(m.p, m.sp, m.pb, m.w); }
      });
      link.on('close', () => fail('Your friend\'s page closed or reloaded. Nothing is lost: this page reconnects by itself when they are back.')); link.on('iceStateChanged', s => { if (s === 'failed') fail('The connection to your friend dropped. This page keeps trying by itself.'); }); });
  }
  // Step the guest's copy towards the step the host has reached, a little faster when it has fallen behind.
  function follow(S, dt, speed, DT) {
    const run = () => { while (orders.length && orders[0][0] <= S.n) { const [, i, c] = orders.shift(); Sim.exec(S, i, c); } };
    run(); const behind = target - S.n; let k = behind > 60 ? Math.min(behind, 240) : 0; follow.acc = (follow.acc || 0) + dt * speed * (behind > 6 ? 1.25 : behind < 2 ? .9 : 1);
    while (follow.acc >= DT) { follow.acc -= DT; k++; } while (k-- > 0 && S.n < target) { Sim.step(S, DT); run(); } if (S.n >= target) follow.acc = Math.min(follow.acc, DT);
    return Math.min(1, follow.acc / DT);
  }
  // Both sides say hello every second. A closed laptop never says goodbye, so silence counts as leaving.
  setInterval(() => {
    const now = Date.now(), beat = { t: 'beat' };
    if (role === 'host') for (const c of [...conns]) { put(c, beat); if (now - c.seen > 9000) { c.close(); c.gone(); } }
    else if (link && link.open) { put(link, beat); if (now - link.seen > 9000) join.fail('The connection to your friend dropped. This page keeps trying by itself.'); }
  }, 1000);
  addEventListener('pagehide', () => { try { peer && peer.destroy(); } catch { } });
  function stop() { role = ''; code = ''; conns = []; try { peer && peer.destroy(); } catch { } peer = null; }
  return {
    init(u) { ui = u; }, able, host, join, chat, ping, order, flush, follow, guests, started, lobby, stop,
    clean, pick, claim, ready_: on => link && put(link, { t: 'rdy', on }), get unready() { return role === 'host' ? unready() : []; }, vote, won, get votes() { return votes(); }, get looks() { return looks(); }, get names() { return names(); }, get marks() { return marks(); }, get busy() { return busy; }, get known() { return !!mine(); },
    hello: (slot, fac, name) => link && put(link, { t: 'hello', v: Sim.V, slot, fac, name: clean(name), mk: ui.mark() }), send: c => link && put(link, { t: 'order', c }), ask: o => link && put(link, { t: 'ui', ...o }),
    get role() { return role; }, get ready() { return !!(peer && peer.open); }, get count() { return conns.filter(c => c.seat >= 0).length; }, get waiting() { return conns.length; }, get choosing() { return conns.filter(c => !c.old && c.seat < 0).length; }, get stale() { return conns.filter(c => c.old).map(c => c.name || 'Your friend'); }, get linked() { return !!(link && link.open); },
    seats: () => conns.filter(c => c.seat >= 0).map(c => c.seat), get target() { return target; },
    get url() { return (location.protocol.startsWith('http') ? location.href.split('#')[0] : SITE) + '#join-' + code; }
  };
})();
