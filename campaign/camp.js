// The campaign around the holds: the pass with its six fires, the seat on the sled, and what is kept between holds.
const Camp = (() => {
  const $ = i => document.getElementById(i), { LIST, PEOPLE } = Holds, F = Sim.FACTIONS, C = Sim.CREEPS, KEY = 'rimewall.lastfire.run';
  const fresh = () => ({ won: {}, seat: [], tries: [], fac: 0, diff: 'normal', at: 0 });
  let run = fresh(); try { run = { ...run, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { } if (!F[run.fac]) run.fac = 0; if (!Sim.DIFF[run.diff]) run.diff = 'normal';
  // On the game's site there is a way back to it. Anywhere else, a link takes the progress along to the site, in the address.
  // What comes in that way is rebuilt number by number, because an address can hold anything.
  const SITE = 'https://martypremo-creator.github.io/Wintermaul/campaign/', home = /\/campaign\/(index\.html)?$/.test(location.pathname), int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : null;
  const carry = () => SITE + '#run-' + btoa(JSON.stringify(run)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  try {
    const m = /^#run-([\w-]+)$/.exec(location.hash); if (m) {
      const q = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))), r = fresh(); r.fac = int(q.fac, 4) ?? 0; r.at = int(q.at, LIST.length - 1) ?? 0; if (['easy', 'normal', 'hard'].includes(q.diff)) r.diff = q.diff;
      LIST.forEach((h, i) => { const w = q.won && q.won[i], s = q.seat && int(q.seat[i], 1), n = w && int(w.lives, 99); if (n != null) { r.won[i] = { lives: n, got: {}, diff: ['easy', 'normal', 'hard'].includes(w.diff) ? w.diff : 'normal' }; C.forEach((c, k) => { const g = w.got && int(w.got[k], 99); if (g) r.won[i].got[k] = g; }); if (s != null) r.seat[i] = s; } });
      if (Object.keys(r.won).length >= Object.keys(run.won).length) { run = r; localStorage.setItem(KEY, JSON.stringify(run)); } history.replaceState(null, '', location.pathname);
    }
  } catch { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(run)); } catch { } };
  // The next hold opens once the one before it is held and its seat on the sled is taken.
  const opened = i => i === 0 || !!run.won[i - 1] && run.seat[i - 1] != null, done = () => !!run.won[5], front = () => { let i = 0; while (i < 5 && opened(i + 1)) i++; return i; };
  const one = (n, k) => { const s = C[k].n.replace(/^The /, ''); return n === 1 ? '1 ' + ({ 5: 'Shade', 4: 'Brute', 0: 'Frost rat', 1: 'Snow wolf', 2: 'Raider', 3: 'Ice bat', 6: 'Bone shaman', 7: 'Wyvern' }[k] || s) : `${n} ${s}${C[k].boss ? 's' : ''}`; };
  const list = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1), waiting = () => { const by = {}; for (let i = 0; i < 5; i++) for (const [k, n] of Holds.passed(run, i)) by[k] = (by[k] || 0) + n; return Object.entries(by).map(([k, n]) => [+k, n]); };
  const riders = () => run.seat.map((s, i) => s == null ? null : PEOPLE[i][s]).filter(Boolean), left = () => run.seat.map((s, i) => s == null ? null : PEOPLE[i][1 - s]).filter(Boolean);

  // ---- the pass, drawn once and lit by how far the player has come ----
  const AT = [[430, 118], [214, 214], [470, 318], [250, 424], [448, 536], [300, 652]];
  function pass(sel) {
    const now = front(), tree = (x, y, z) => `<path d="M${x} ${y - 26 * z}l${9 * z} ${15 * z}h${-4 * z}l${8 * z} ${13 * z}h${-26 * z}l${8 * z} ${-13 * z}h${-4 * z}z" fill="#0d2130"/><path d="M${x} ${y - 26 * z}l${9 * z} ${15 * z}l${-9 * z} ${-4 * z}l${-9 * z} ${4 * z}z" fill="#54788c"/>`;
    let r = 11; const R = () => (r = r * 16807 % 2147483647) / 2147483647; let wood = '', snow = ''; const near = (x, y) => AT.some(([a, b]) => Math.abs(a - x) < 92 && y > b - 74 && y < b + 56);
    const spots = []; for (let i = 0; i < 150; i++) { const x = R() * 700, y = 130 + R() * 660; if (!near(x, y) && !(y > 716 && x > 170 && x < 450)) spots.push([x, y]); } spots.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { wood += tree(x, y, .65 + y / 900); });
    for (let i = 0; i < 90; i++) snow += `<circle cx="${R() * 700}" cy="${R() * 800}" r="${.7 + R() * 1.6}" fill="#e7f4fb" opacity="${.25 + R() * .5}"/>`;
    const road = AT.map(([x, y], i) => i ? `C${AT[i - 1][0]} ${AT[i - 1][1] + 62} ${x} ${y - 52} ${x} ${y + 14}` : `M560 20C540 70 ${x} 60 ${x} ${y + 14}`).join('') + 'C300 700 310 720 310 760';
    const house = (x, y, z, lit, col) => `<path d="M${x - 24 * z} ${y}v${-24 * z}l${24 * z} ${-21 * z}l${24 * z} ${21 * z}v${24 * z}z" fill="#122433"/><path d="M${x - 29 * z} ${y - 22 * z}L${x} ${y - 48 * z}L${x + 29 * z} ${y - 22 * z}L${x + 22 * z} ${y - 21 * z}L${x} ${y - 39 * z}L${x - 22 * z} ${y - 21 * z}z" fill="#cfe2ec"/><rect x="${x - 15 * z}" y="${y - 19 * z}" width="${9 * z}" height="${11 * z}" fill="${lit}"/><rect x="${x + 6 * z}" y="${y - 19 * z}" width="${9 * z}" height="${11 * z}" fill="${lit}"/>${col ? `<path d="M${x + 17 * z} ${y - 32 * z}v${-30 * z}h${22 * z}l${-6 * z} ${7 * z}l${6 * z} ${7 * z}h${-19 * z}v${16 * z}z" fill="${col}"/>` : ''}`;
    const holds = LIST.map((h, i) => { const [x, y] = AT[i], held = !!run.won[i], burn = i === now && !held, lit = burn ? '#ffc861' : held ? '#5fc7ff' : opened(i) ? '#ffc861' : '#31475a', open = opened(i);
      return `<g class="hold${sel === i ? ' sel' : ''}${open ? '' : ' far'}" data-h="${i}" ${open ? 'tabindex="0" role="button"' : ''} aria-label="${h.name}${open ? '' : ', not open yet'}">${burn ? `<circle class="fire" cx="${x}" cy="${y - 16}" r="96" fill="url(#fire)"/>` : ''}<ellipse cx="${x}" cy="${y + 3}" rx="62" ry="15" fill="#9fbccb" opacity="${held || open ? .55 : .25}"/>${sel === i ? `<ellipse cx="${x}" cy="${y + 3}" rx="70" ry="20" fill="none" stroke="#fff" stroke-width="3"/>` : ''}${house(x, y, 1.2, lit, h.col)}<text x="${x}" y="${y + 38}">${h.name}</text>${held ? `<text class="s" x="${x}" y="${y + 56}">Held, ${run.won[i].lives} lives left</text>` : ''}</g>`; }).join('');
    return `<svg viewBox="0 0 700 800" preserveAspectRatio="xMidYMid slice" aria-label="The pass, from Red Hold down to the town"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#071019"/><stop offset=".35" stop-color="#17324a"/><stop offset="1" stop-color="#3d6176"/></linearGradient><radialGradient id="fire"><stop stop-color="#ffb347" stop-opacity=".85"/><stop offset=".4" stop-color="#ff7a2b" stop-opacity=".32"/><stop offset="1" stop-color="#ff7a2b" stop-opacity="0"/></radialGradient></defs>
      <rect width="700" height="800" fill="url(#sky)"/><circle cx="120" cy="74" r="34" fill="#e9f3f7"/><circle cx="106" cy="66" r="31" fill="#0c1a27"/>
      <path d="M0 170L90 60L150 120L260 10L350 110L450 30L560 130L640 50L700 110V800H0z" fill="#25455a"/><path d="M260 10L350 110L300 90L270 120L240 70zM450 30L560 130L500 104L470 130L430 70zM90 60L150 120L110 108L80 130L60 100zM640 50L700 110L660 100L630 120z" fill="#c4dae5" opacity=".8"/>
      <path d="M0 260Q160 170 330 230T700 200V800H0z" fill="#33566b"/><path d="M0 430Q190 350 380 410T700 380V800H0z" fill="#3f667b"/><path d="M0 620Q220 540 420 600T700 570V800H0z" fill="#4d778c"/>
      <path d="${road}" fill="none" stroke="#b9d0db" stroke-width="13" stroke-linecap="round" opacity=".75"/>${wood}
      ${[[196, 772, .8], [244, 790, .95], [372, 788, .95], [424, 768, .8], [310, 794, 1.25]].map(([x, y, z]) => house(x, y, z, '#ffc861')).join('')}<text x="310" y="738" class="town">The town</text>${holds}${snow}</svg>`;
  }

  // ---- screens ----
  let sel = null, mode = '';
  const facs = () => `<div class="facs">${F.map((f, i) => `<button data-fac="${i}" class="${run.fac === i ? 'on' : ''}" title="${f.blurb}"><canvas width="96" height="96" data-ic="${i}"></canvas><b>${f.name}</b></button>`).join('')}</div><p class="note">${F[run.fac].blurb}</p>`;
  function paint(box) {
    box.querySelectorAll('[data-ic]').forEach(e => Art.icon(e, q => Art.tower(q, +e.dataset.ic, 4, 3)));
    box.querySelectorAll('[data-cr]').forEach(e => { const k = +e.dataset.cr; Art.icon(e, q => { q.translate(0, -.08); Art.creep(q, k, 0); }, 1.45 / Art.SIZE[k] * (k ? 1 : 1.25)); });
    box.querySelectorAll('[data-who]').forEach(e => { const [i, s] = e.dataset.who.split(',').map(Number), p = PEOPLE[i][s], g = e.getContext('2d'); g.translate(110, 176); g.scale(150, 150); Crew.show(g, [0, 3, 2, 1, 4][i], p.job, 'idle', 0, LIST[i].col, 150); });
  }
  function show() {
    const e = $('camp'); e.hidden = false; $('verse').className = ''; if (sel == null || !opened(sel)) sel = Math.min(run.at || 0, front()); if (mode === 'end') return;
    // Someone still has to be picked: the sled comes back every time until it is done, also after a reload.
    const due = PEOPLE.findIndex((p, i) => p && run.won[i] && run.seat[i] == null); if (due >= 0 && !(Camp.kept && Camp.kept())) { seat(due); return; }
    mode = ''; const h = LIST[sel], w = waiting(), held = run.won[sel], again = held && sel < 5, kinds = [...new Set(h.waves.map(v => v[0]))];
    e.innerHTML = `<div class="pass">${pass(sel)}</div><div class="page">
      <h1>The Last Fire</h1>${!Object.keys(run.won).length ? '<p class="note">Six holds, one road down to the last warm town. You are alone, and you hold each one until morning.</p>' : ''}
      <h2 style="--h:${h.col}">${h.name}</h2><p class="tale">${held ? h.won : h.tale}</p><p class="job">${h.job}</p>
      <div class="come">${kinds.map(k => `<figure title="${C[k].d}"><canvas width="88" height="88" data-cr="${k}"></canvas><figcaption>${C[k].n.replace(/^The /, '')}</figcaption></figure>`).join('')}</div>
      <p class="facts"><b>${h.waves.length}</b> levels, <b>${(h.lives || 20) + (sel > 3 && run.seat[3] === 0 ? 6 : 0)}</b> lives. ${sel < 5 ? 'Whatever gets past you here comes back at Gray Hold.' : `${w.length ? `You let through ${list(w.map(([k, n]) => one(n, k)))}. They are here.` : 'Nothing got past you on the way down. Only the people you left are here.'}`}</p>
      ${facs()}<div class="diff" role="group" aria-label="Difficulty">${['easy', 'normal', 'hard'].map(k => `<button data-d="${k}" class="${run.diff === k ? 'on' : ''}">${Sim.DIFF[k].name}</button>`).join('')}</div>
      <div class="go">${Camp.kept && Camp.kept() ? '<button class="prime" data-go="resume">Go back to the hold in progress</button>' : ''}<button class="${Camp.kept && Camp.kept() ? '' : 'prime'}" data-go="play">${again ? `Defend ${h.name} again` : `Defend ${h.name}`}</button>${again && opened(sel + 1) ? `<button data-go="next">Go down to ${LIST[sel + 1].name}</button>` : ''}${done() ? '<button data-go="end">Read the ending</button>' : ''}</div>
      ${riders().length ? `<h3>On the sled</h3><ul>${riders().map(p => `<li><b>${p.n}.</b> ${p.d}</li>`).join('')}</ul>` : ''}${w.length && sel < 5 ? `<h3>Waiting at Gray Hold</h3><p>${list(w.map(([k, n]) => one(n, k)))}</p>` : ''}
      ${home ? '<a class="quiet" href="../">Back to Rimewall</a>' : Object.keys(run.won).length ? `<a class="quiet" href="${carry()}">Carry on with this progress on the Rimewall site</a>` : ''}
      ${Object.keys(run.won).length ? '<button class="quiet" data-go="wipe">Start the campaign over</button>' : ''}</div>`; paint(e); bind(e);
  }
  // After a hold: two people, one seat.
  function seat(i) {
    mode = 'seat'; const e = $('camp'); e.hidden = false; $('end').hidden = true;
    e.innerHTML = `<div class="pass dim">${pass(i)}</div><div class="page wide"><h1>One seat on the sled</h1><p class="tale">${i ? 'The road goes down tonight, and there is room for one more.' : 'The road goes down tonight. There is room on the sled for one more, and whoever stays, stays here.'}</p><div class="two">${PEOPLE[i].map((p, s) => `<button data-seat="${i},${s}"><canvas width="220" height="220" data-who="${i},${s}"></canvas><b>${p.n}</b><span>${p.t}</span><strong>${p.d}</strong></button>`).join('')}</div></div>`; paint(e); bind(e);
  }
  function ending() {
    mode = 'end'; const e = $('camp'); e.hidden = false; $('end').hidden = true; const w = waiting().reduce((a, [, n]) => a + n, 0);
    e.innerHTML = `<div class="pass">${pass(5)}</div><div class="page"><h1>The Last Fire</h1><p class="tale">${LIST[5].won}</p><h3>By the fire</h3><ul>${riders().map(p => `<li><b>${p.n}</b></li>`).join('')}</ul><h3>Seen for the last time at Gray Hold</h3><ul>${[...left().map(p => p.n), 'Hanne, who kept the upper yard'].map(n => `<li>${n}</li>`).join('')}</ul><p class="facts">${w ? `<b>${w}</b> creeps got past you on the way down.` : 'Nothing got past you on the way down.'} Gray Hold stood with <b>${run.won[5]?.lives ?? 0}</b> lives left, on ${Sim.DIFF[run.won[5]?.diff || run.diff].name}.</p><div class="go"><button class="prime" data-go="map">Back to the pass</button><button data-go="wipe">Start the campaign over</button></div></div>`; paint(e); bind(e);
  }
  // The page after a hold, over the map it was fought on.
  function result(S, report, time) {
    const i = LIST.findIndex(h => h.id === S.map), h = LIST[i], won = S.over.win; let better = false;
    if (won) { const old = run.won[i]; better = !old || S.lives >= old.lives; if (better) run.won[i] = { lives: S.lives, got: S.got, diff: S.diff }; keep(); }
    const past = Object.entries(S.got).map(([k, n]) => one(n, +k));
    return `<div class="card"><h2 class="big">${won ? `${h.name} stands` : `${h.name} fell`}</h2><p class="lede">${won ? h.won : i === 5 ? 'They walk past you without looking, down toward the lights.' : 'The door comes in. The sled is already moving, and somebody on it is calling your name.'}</p><p class="tr">${won ? `All ${Sim.len(S)} levels, ${S.lives} lives left, ${time}.` : `Level ${S.level} of ${Sim.len(S)}, after ${time}.`}</p>${won && i < 5 ? `<p><b>${past.length ? `Past you, and waiting at Gray Hold: ${list(past)}.` : 'Nothing got past you. Nothing from here will be waiting at Gray Hold.'}</b>${better ? '' : ' Your earlier, better hold still counts.'}</p>` : ''}${report}<div class="go">${won ? `<button class="prime" data-go="${i === 5 ? 'end' : 'seat'}" data-i="${i}">${i === 5 ? 'Go down to the town' : run.seat[i] == null ? 'Go to the sled' : 'Go on'}</button><button data-go="retry" data-i="${i}">Hold it again</button>` : `<button class="prime" data-go="retry" data-i="${i}">Try again</button><button data-go="map">Back to the pass</button>`}<button data-go="look">Look at the map</button></div></div>`;
  }
  const play = i => { run.at = i; keep(); mode = ''; Camp.play(Holds.setup(run, i, run.fac, run.diff)); };
  let sure = 0; function bind(box) {
    if (box.dataset.on) return; box.dataset.on = 1; box.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.hold')) { e.preventDefault(); e.target.closest('.hold').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    box.addEventListener('click', e => { const b = e.target.closest('[data-h],[data-fac],[data-d],[data-seat],[data-go]'); if (!b) return; const d = b.dataset;
      if (d.h) { if (mode || !opened(+d.h)) return; sel = +d.h; run.at = sel; keep(); show(); } else if (d.fac) { run.fac = +d.fac; keep(); show(); } else if (d.d) { run.diff = d.d; keep(); show(); }
      else if (d.seat) { const [i, s] = d.seat.split(',').map(Number); run.seat[i] = s; sel = run.at = i + 1; keep(); mode = ''; show(); $('camp').scrollTop = 0; }
      else if (d.go === 'play') play(sel); else if (d.go === 'retry') play(+d.i); else if (d.go === 'resume') { mode = ''; Camp.resume(); } else if (d.go === 'next') { sel = run.at = sel + 1; keep(); show(); }
      else if (d.go === 'seat') { const i = +d.i; mode = ''; Camp.menu(); if (run.seat[i] == null) seat(i); else { sel = run.at = i + 1; keep(); show(); } } else if (d.go === 'end') { Camp.menu(); ending(); } else if (d.go === 'map') { mode = ''; Camp.menu(); } else if (d.go === 'look') Camp.map();
      else if (d.go === 'wipe') { if (Date.now() - sure > 4000) { sure = Date.now(); b.textContent = 'Press again to lose all progress'; return; } sure = 0; run = { ...fresh(), fac: run.fac, diff: run.diff }; keep(); Camp.drop(); sel = 0; mode = ''; show(); } });
  }

  // ---- during a hold ----
  let t; const verse = (m, ms = 7500) => { const e = $('verse'); e.textContent = m; e.className = 'on'; clearTimeout(t); t = setTimeout(() => { e.className = ''; }, ms); };
  function level(S) { const h = LIST.find(h => h.id === S.map); if (h && h.verse && h.verse[0] === S.level) setTimeout(() => verse(h.verse[1] + (h.fell ? ' ' + h.fell : ''), h.fell ? 10000 : 7500), 2300); }
  const also = w => { const n = (w.more || []).reduce((a, q) => a + q.n, 0), who = (w.more || []).filter(q => q.who).map(q => q.who); return !n ? '' : `<b class="more">+ ${who.length ? list(who) : n + ' returned'}</b>`; };
  const come = w => { const back = (w.more || []).filter(q => !q.who).map(q => one(q.n, q.k)), who = (w.more || []).filter(q => q.who).map(q => q.who); return (back.length ? `<em class="more">With ${list(back)} that got past you</em>` : '') + (who.length ? `<em class="more">${list(who)} ${who.length > 1 ? 'have' : 'has'} come down after you</em>` : ''); };
  const hide = () => { $('camp').hidden = true; $('verse').className = ''; mode = ''; };
  return { show, hide, level, also, come, done: result, bind };
})();
