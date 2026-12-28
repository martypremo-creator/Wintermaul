// The campaign around the holds: the pass with its six fires, the seat on the sled, and what is kept between holds.
const Camp = (() => {
  const $ = i => document.getElementById(i), { LIST, PEOPLE, SKILLS, part, bonus } = Holds, F = Sim.FACTIONS, C = Sim.CREEPS, KEY = 'rimewall.lastfire.run';
  const fresh = () => ({ won: {}, seat: [], maze: {}, ruin: {}, seen: [], word: [], sk: [], heard: {}, log: {}, fac: 0, diff: 'normal', at: 0 });
  let run = fresh(); try { run = { ...run, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { } if (!F[run.fac]) run.fac = 0; if (!Sim.DIFF[run.diff]) run.diff = 'normal';
  // On the game's site there is a way back to it. Anywhere else, a link takes the progress along to the site, in the address.
  // What comes in that way is rebuilt number by number, because an address can hold anything.
  const SITE = 'https://martypremo-creator.github.io/Wintermaul/campaign/', home = /\/campaign\/(index\.html)?$/.test(location.pathname), int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : null;
  const carry = () => SITE + '#run-' + btoa(JSON.stringify(run)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  try {
    const m = /^#run-([\w-]+)$/.exec(location.hash); if (m) {
      const q = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))), r = fresh(); r.fac = int(q.fac, 4) ?? 0; r.at = int(q.at, LIST.length - 1) ?? 0; if (['easy', 'normal', 'hard'].includes(q.diff)) r.diff = q.diff;
      LIST.forEach((h, i) => { const w = q.won && q.won[i], s = q.seat && int(q.seat[i], 1), n = w && int(w.lives, 99); if (n != null) { r.won[i] = { lives: n, got: {}, diff: ['easy', 'normal', 'hard'].includes(w.diff) ? w.diff : 'normal', dark: int(w.dark, 40) || 0, found: int(w.found, 2) || 0 }; C.forEach((c, k) => { const g = w.got && int(w.got[k], 99); if (g) r.won[i].got[k] = g; }); if (s != null) r.seat[i] = s; } const sn = q.seen && int(q.seen[i], 15), wd = q.word && int(q.word[i], 1); if (sn) r.seen[i] = sn; if (wd != null) r.word[i] = wd; const sk = q.sk && int(q.sk[i], 1); if (sk != null) r.sk[i] = sk;
        for (const k of ['maze', 'ruin']) { const z = q[k] && q[k][i]; if (z && int(z.f, 4) != null && int(z.w, 999) != null && typeof z.t === 'string' && z.t.length < 2400 && /^([0-9a-z]{2}[0-4][1-6])*$/.test(z.t)) r[k][i] = { ...(/^[cd]\d+$/.test(z.m) ? { m: z.m } : {}), f: z.f, t: z.t, w: z.w }; } });
      if (q.skip) r.skip = 1; r.names = int(q.names, 3) || 0; if (['rest', 'home', 'alone'].includes(q.end)) r.end = q.end;
      if (Object.keys(r.won).length >= Object.keys(run.won).length) { run = r; localStorage.setItem(KEY, JSON.stringify(run)); } history.replaceState(null, '', location.pathname);
    }
  } catch { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(run)); } catch { } };
  // The next hold opens once the one before it is held and its choice is made. Part two opens after Gray Hold, or when the player skips to it.
  const LAST = [5, 9], opened = i => i === 0 || i === 6 && (!!run.won[5] || !!run.skip) || !!run.won[i - 1] && (!PEOPLE[i - 1] || run.seat[i - 1] != null), front = p => { let i = p ? 6 : 0; while (i < LAST[p] && opened(i + 1)) i++; return i; };
  const one = (n, k) => { const s = C[k].n.replace(/^The /, ''); return n === 1 ? '1 ' + ({ 5: 'Shade', 4: 'Brute', 0: 'Frost rat', 1: 'Snow wolf', 2: 'Raider', 3: 'Ice bat', 6: 'Bone shaman', 7: 'Wyvern' }[k] || s) : `${n} ${s}${C[k].boss ? 's' : ''}`; };
  const list = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1), waiting = () => { const by = {}; for (let i = 0; i < 5; i++) for (const [k, n] of Holds.passed(run, i)) by[k] = (by[k] || 0) + n; return Object.entries(by).map(([k, n]) => [+k, n]); };
  const chosen = (p, other) => PEOPLE.map((q, i) => !q || run.seat[i] == null || part(i) !== p ? null : q[other ? 1 - run.seat[i] : run.seat[i]]).filter(Boolean);

  // ---- the pass, drawn once and lit by how far the player has come ----
  const AT = [[470, 92], [212, 196], [478, 300], [214, 424], [500, 540], [236, 668], [226, 640], [476, 486], [218, 322], [452, 160]]; // part two climbs back up
  function pass(sel) {
    const two = part(sel), mine = AT.map((q, i) => part(i) === two ? q : null), now = front(two), tree = (x, y, z) => `<path d="M${x} ${y - 26 * z}l${9 * z} ${15 * z}h${-4 * z}l${8 * z} ${13 * z}h${-26 * z}l${8 * z} ${-13 * z}h${-4 * z}z" fill="${two ? '#1a1a24' : '#0d2130'}"/><path d="M${x} ${y - 26 * z}l${9 * z} ${15 * z}l${-9 * z} ${-4 * z}l${-9 * z} ${4 * z}z" fill="${two ? '#a2523a' : '#54788c'}"/>`;
    let r = 11; const R = () => (r = r * 16807 % 2147483647) / 2147483647; let wood = '', snow = ''; const near = (x, y) => mine.filter(Boolean).some(([a, b]) => Math.abs(a - x) < 92 && y > b - 74 && y < b + 56);
    const spots = []; for (let i = 0; i < 150; i++) { const x = R() * 700, y = 130 + R() * 660; if (!near(x, y) && !(y > 716 && x > 170 && x < 450)) spots.push([x, y]); } spots.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { wood += tree(x, y, .65 + y / 900); });
    for (let i = 0; i < 90; i++) snow += `<circle cx="${R() * 700}" cy="${R() * 800}" r="${.7 + R() * 1.6}" fill="#e7f4fb" opacity="${.25 + R() * .5}"/>`;
    const down = two ? mine.filter(Boolean).reverse() : mine.filter(Boolean), road = down.map(([x, y], i) => i ? `C${down[i - 1][0]} ${down[i - 1][1] + 62} ${x} ${y - 52} ${x} ${y + 14}` : `M560 20C540 70 ${x} 60 ${x} ${y + 14}`).join('') + `C${down.at(-1)[0]} 730 330 720 340 770`;
    const house = (x, y, z, lit, col) => `<path d="M${x - 24 * z} ${y}v${-24 * z}l${24 * z} ${-21 * z}l${24 * z} ${21 * z}v${24 * z}z" fill="#122433"/><path d="M${x - 29 * z} ${y - 22 * z}L${x} ${y - 48 * z}L${x + 29 * z} ${y - 22 * z}L${x + 22 * z} ${y - 21 * z}L${x} ${y - 39 * z}L${x - 22 * z} ${y - 21 * z}z" fill="#cfe2ec"/><rect x="${x - 15 * z}" y="${y - 19 * z}" width="${9 * z}" height="${11 * z}" fill="${lit}"/><rect x="${x + 6 * z}" y="${y - 19 * z}" width="${9 * z}" height="${11 * z}" fill="${lit}"/>${col ? `<path d="M${x + 17 * z} ${y - 32 * z}v${-30 * z}h${22 * z}l${-6 * z} ${7 * z}l${6 * z} ${7 * z}h${-19 * z}v${16 * z}z" fill="${col}"/>` : ''}`;
    const holds = LIST.map((h, i) => { if (!mine[i]) return ''; const [x, y] = AT[i], held = !!run.won[i], burn = i === now && !held, lit = burn ? '#ffc861' : held ? two && run.won[9] ? '#ffc861' : '#5fc7ff' : opened(i) ? '#ffc861' : '#31475a', open = opened(i);
      return `<g class="hold${sel === i ? ' sel' : ''}${open ? '' : ' far'}" data-h="${i}" ${open ? 'tabindex="0" role="button"' : ''} aria-label="${h.name}${open ? '' : ', not open yet'}">${sel === i && Above.still(i, run, 420) ? `<ellipse cx="${x}" cy="${y - 6}" rx="152" ry="62" fill="#ffd48a" opacity=".22"/>` : ''}${burn ? `<circle class="fire" cx="${x}" cy="${y - 16}" r="96" fill="url(#fire)"/>` : ''}<ellipse cx="${x}" cy="${y + 3}" rx="62" ry="15" fill="#9fbccb" opacity="${held || open ? .55 : .25}"/>${sel === i ? `<ellipse cx="${x}" cy="${y + 3}" rx="70" ry="20" fill="none" stroke="#fff" stroke-width="3"/>` : ''}${(() => { const p = Above.still(i, run, 420); if (!p) return house(x, y, 1.2, lit, h.col) + `<text x="${x}" y="${y + 38}">${h.name}</text>${held ? `<text class="s" x="${x}" y="${y + 56}">Held, ${run.won[i].lives} lives left</text>` : ''}`;
        // Where the player has built, their own hold stands on the slope: every tower, as it was left, still shooting.
        const k = Math.min(262 / p.w, 118 / p.h), W = p.w * k, H = p.h * k, top = y - H + 34; return `<foreignObject x="${x - W / 2}" y="${top}" width="${W}" height="${H}"><canvas data-old="${i}" style="width:100%;height:100%;display:block"></canvas></foreignObject><path d="M${x + W / 2 - 10} ${top + 8}v-34h26l-7 8l7 8h-22v18z" fill="${h.col}"/><text x="${x}" y="${y + 52}">${h.name}</text><text class="s" x="${x}" y="${y + 69}">${held ? `Held, ${run.won[i].lives} lives left` : 'Fell'}</text>`; })()}</g>`; }).join('');
    return `<svg viewBox="0 0 700 800" preserveAspectRatio="xMidYMid slice" aria-label="${two ? 'The Thorn Wood, up to the Warden’s Door' : 'The pass, from Red Hold down to the town'}"><defs><linearGradient id="sky" x2="0" y2="1">${two ? '<stop stop-color="#120b16"/><stop offset=".35" stop-color="#47283a"/><stop offset="1" stop-color="#6b4a50"/>' : '<stop stop-color="#071019"/><stop offset=".35" stop-color="#17324a"/><stop offset="1" stop-color="#3d6176"/>'}</linearGradient><radialGradient id="fire"><stop stop-color="#ffb347" stop-opacity=".85"/><stop offset=".4" stop-color="#ff7a2b" stop-opacity=".32"/><stop offset="1" stop-color="#ff7a2b" stop-opacity="0"/></radialGradient></defs>
      <rect width="700" height="800" fill="url(#sky)"/><circle cx="120" cy="74" r="34" fill="#e9f3f7"/><circle cx="106" cy="66" r="31" fill="#0c1a27"/>
      <path d="M0 170L90 60L150 120L260 10L350 110L450 30L560 130L640 50L700 110V800H0z" fill="${two ? '#3a2a3c' : '#25455a'}"/><path d="M260 10L350 110L300 90L270 120L240 70zM450 30L560 130L500 104L470 130L430 70zM90 60L150 120L110 108L80 130L60 100zM640 50L700 110L660 100L630 120z" fill="#c4dae5" opacity=".8"/>
      <path d="M0 260Q160 170 330 230T700 200V800H0z" fill="${two ? '#46343f' : '#33566b'}"/><path d="M0 430Q190 350 380 410T700 380V800H0z" fill="${two ? '#543e44' : '#3f667b'}"/><path d="M0 620Q220 540 420 600T700 570V800H0z" fill="${two ? '#624a4c' : '#4d778c'}"/>
      <path d="${road}" fill="none" stroke="#b9d0db" stroke-width="13" stroke-linecap="round" opacity=".75"/>${wood}
      ${two ? '' : [[196, 772, .8], [244, 790, .95], [372, 788, .95], [424, 768, .8], [310, 794, 1.25]].map(([x, y, z]) => house(x, y, z, '#ffc861')).join('') + (run.maze[5] || run.ruin[5] ? '' : '<text x="310" y="738" class="town">The town</text>')}${holds}${snow}</svg>`;
  }

  // ---- the three moments that stop the game: the crown, the end of the Thorn Gates, and the end ----
  // run.seen[i] & 2: seen. run.word[i]: what Joren told whoever stayed. run.end: what Wren did with him.
  const saw = i => !!((run.seen[i] || 0) & 8);
  function after(i, then) {
    const l = Story.scene(run, i); if (!l || saw(i)) return then(); const v = Story.view(run), n = i > 5 ? 0 : 5;
    Scene.play(l, { hold: i, on: v.on.slice(0, n).filter(Boolean), off: v.off.slice(0, n).filter(Boolean), cold: Holds.hero(run, Math.min(i, 5)).c, ...(i === 9 ? { pick: e => { run.end = e; keep(); } } : {}) }, () => { run.seen[i] = (run.seen[i] || 0) | 8; if (i === 9 && !v.spare) run.end = 'alone'; keep(); then(); });
  }

  // ---- sending the whole run: a public issue on GitHub, filled in here and submitted by the player ----
  // Every try at every hold in words, and behind it the run itself packed small (LF1: deflated JSON of run), with the layouts.
  const ISSUES = 'https://github.com/martypremo-creator/Wintermaul/issues/new', SAID = ['I’ll come back for you', 'the truth'];
  const pack = async o => { const z = new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw')), bytes = new Uint8Array(await new Response(z).arrayBuffer()); let t = ''; for (const b of bytes) t += String.fromCharCode(b); return 'LF1:' + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  function story() {
    const best = Object.keys(run.won).length, rows = LIST.map((h, i) => { const l = run.log[i] || [], w = run.won[i], z = run.maze[i] || run.ruin[i]; if (!l.length && !w && !z) return ''; const got = Object.entries(w?.got || {}).map(([k, n]) => one(n, +k)), p = PEOPLE[i];
      return [`${i + 1}. ${h.name}: ${w ? `held with ${w.lives} of ${(h.lives || 20) + (bonus(run, i).lives || 0)} lives, ${Sim.DIFF[w.diff || run.diff].name}` : 'not held yet'}`, l.length ? `   Tries: ${l.map(t => `${t.win ? `won, ${t.lives} lives` : 'lost at level ' + t.level}, ${F[t.fac].name}, ${Sim.DIFF[t.diff].name}, ${Math.floor(t.s / 60)}:${String(t.s % 60).padStart(2, '0')}, ${t.idle} gold idle`).join('; ')}` : '', got.length ? `   Got past: ${list(got)}` : '', z ? `   Built: ${Holds.towers(z).length} towers, ${F[z.f].name}: ${[0, 1, 2, 3, 4].map(k => { const n = Holds.towers(z).filter(t => t[2] === k); return n.length ? `${n.length} ${F[z.f].towers[k].n} (level ${Math.max(...n.map(t => t[3]))})` : ''; }).filter(Boolean).join(', ')}. The walk was ${z.w} tiles` : '', p && run.seat[i] != null ? `   Picked: ${p[run.seat[i]].n}${i < 5 ? `. Left behind: ${p[1 - run.seat[i]].n}${run.word[i] != null ? `, told: ${SAID[run.word[i]]}` : ''}` : ''}` : '', w?.dark || w?.found ? `   The King’s help: ${w.dark || 0} times. Carts lifted: ${w.found || 0}` : ''].filter(Boolean).join('\n'); }).filter(Boolean);
    return { title: `Campaign run: ${best} of ${LIST.length} holds held, ${Sim.DIFF[run.diff].name}`, text: `The Last Fire, version ${document.documentElement.dataset.build || document.body.dataset.build || ''}, ${best} of ${LIST.length} holds held. Now at ${LIST[run.at].name}.\n\n${rows.join('\n')}` };
  }
  const sending = () => Object.keys(run.won).length || Object.keys(run.log).length || Object.keys(run.ruin).length ? '<button data-go="send">Send to Claude</button>' : '';
  async function send(b) {
    const { title, text } = story(), asks = Camp.asks?.() || '', url = t => `${ISSUES}?${new URLSearchParams({ title, body: t })}`, head = `${text}${asks ? `\n\nAsked of Claude in the last three days:\n${asks}` : ''}`; let body = head;
    // An address holds about 7,500 characters: the oldest layouts are left out until it fits.
    try { const r = JSON.parse(JSON.stringify(run)); for (let i = -1; i < LIST.length; i++) { if (i >= 0) { delete r.maze[i]; delete r.ruin[i]; delete r.log[i]; } const t = `${head}\n\nRun:\n\`\`\`\n${await pack(r)}\n\`\`\``; if (url(t).length <= 7500) { body = t; break; } } } catch { }
    while (url(body).length > 7500) body = body.slice(0, -200);
    open(url(body), '_blank', 'noopener'); b.textContent = 'Now press Create on GitHub';
  }

  // ---- screens ----
  let sel = null, mode = '';
  const facs = () => `<div class="facs">${F.map((f, i) => `<button data-fac="${i}" class="${run.fac === i ? 'on' : ''}" title="${f.blurb}"><canvas width="96" height="96" data-ic="${i}"></canvas><b>${f.name}</b></button>`).join('')}</div><p class="note">${F[run.fac].blurb}</p>`;
  function paint(box) {
    if (box.id === 'camp') Above.alive(box, run);
    box.querySelectorAll('[data-hero]').forEach(e => { const [w, l, c] = e.dataset.hero.split(','); Hero.portrait(e, w, +l, +c); });
    box.querySelectorAll('[data-ic]').forEach(e => Art.icon(e, q => Art.tower(q, +e.dataset.ic, 4, 3)));
    box.querySelectorAll('[data-cr]').forEach(e => { const k = +e.dataset.cr; Art.icon(e, q => { q.translate(0, -.08); Art.creep(q, k, 0); }, 1.45 / Art.SIZE[k] * (k ? 1 : 1.25)); });
  }
  // free: the player chose to look at the map while somebody still waits for the seat.
  let asked = 0, free = 0; function show() {
    if (!asked++) setTimeout(recall, 300);
    const e = $('camp'); e.hidden = false; if (sel == null || !opened(sel)) sel = opened(run.at) ? run.at : front(part(run.at || 0)); if (mode === 'end') return;
    // Someone still has to be picked: the choice comes back every time until it is made, also after a reload.
    const due = PEOPLE.findIndex((p, i) => p && part(i) === part(sel) && run.won[i] && run.seat[i] == null); e.classList.remove('sub'); if (due >= 0 && !free && !(Camp.kept && Camp.kept())) { sel = due; if (!Scene.on) { e.innerHTML = ''; after(due, () => seat(due)); } return; }
    mode = ''; const h = LIST[sel], two = part(sel), w = two ? [] : waiting(), held = run.won[sel], again = held && sel !== LAST[two], ready = opened(sel + 1) && again, kinds = [...new Set(h.waves.map(v => v[0]))];
    e.innerHTML = `<div class="pass">${pass(sel)}</div><div class="page">
      <h1>${two ? 'The Thorn Gates' : 'The Last Fire'}</h1>${two ? '<p class="note">Part two. This is Captain Wren’s story, and the Warden is coming south.</p>' : !Object.keys(run.won).length ? '<p class="note">Six holds, one road down to the last warm town. You are alone, and you hold each one until morning.</p>' : ''}
      <h2 style="--h:${h.col}">${h.name}</h2><p class="job">${h.job}</p><p class="deed">${h.deed}</p>
      <div class="come">${kinds.map(k => `<figure title="${C[k].d}"><canvas width="88" height="88" data-cr="${k}"></canvas><figcaption>${(k === 9 && h.boss || C[k].n).replace(/^The /, '')}</figcaption></figure>`).join('')}</div>
      <p class="facts"><b>${h.waves.length}</b> levels, <b>${(h.lives || 20) + (bonus(run, sel).lives || 0)}</b> lives. ${two ? '' : sel < 5 ? 'Whatever gets past you here comes back at Gray Hold.' : `${w.length ? `You let through ${list(w.map(([k, n]) => one(n, k)))}. They are here.` : 'Nothing got past you on the way down. Only the people you left are here.'}`}</p>
      ${hero(sel)}${old(sel)}
      ${facs()}<div class="diff" role="group" aria-label="Difficulty">${['easy', 'normal', 'hard'].map(k => `<button data-d="${k}" class="${run.diff === k ? 'on' : ''}">${Sim.DIFF[k].name}</button>`).join('')}</div>
      <div class="go">${due >= 0 && !(Camp.kept && Camp.kept()) ? `<button class="prime" data-go="seat" data-i="${due}">${two ? 'Choose what she keeps' : 'Go to the sled'}</button>` : ''}${Camp.kept && Camp.kept() ? '<button class="prime" data-go="resume">Go back to the hold in progress</button>' : ''}<button class="${Camp.kept && Camp.kept() || due >= 0 ? '' : 'prime'}" data-go="play">${again ? `Defend ${h.name.replace(/^The /, 'the ')} again` : `Defend ${h.name.replace(/^The /, 'the ')}`}</button>${ready ? `<button data-go="next">Go on to ${LIST[sel + 1].name.replace(/^The /, 'the ')}</button>` : ''}${run.won[LAST[two]] ? '<button data-go="end">Read the ending</button>' : ''}${sending()}</div>${sending() ? '<p class="note">“Send to Claude” opens GitHub with your whole run already written. Press the green Create button there. It is public.</p>' : ''}
      ${chosen(two).length ? `<h3>${two ? 'What she still remembers' : `On the sled: ${Holds.sled(run, sel)} people${Holds.dark(run, sel) ? `, and ${Holds.dark(run, sel)} gone to the King` : ''}`}</h3><ul>${chosen(two).map(p => `<li><b>${p.n}.</b> ${p.d}</li>`).join('')}</ul>` : ''}${w.length && sel < 5 ? `<h3>Waiting at Gray Hold</h3><p>${list(w.map(([k, n]) => one(n, k)))}</p>` : ''}
      <button class="quiet" data-go="part">${two ? 'Part one: The Last Fire' : opened(6) ? 'Part two: The Thorn Gates' : 'Skip to part two (it tells you how part one ends)'}</button>
      ${home ? '' : Object.keys(run.won).length ? `<a class="quiet" href="${carry()}">Carry on with this progress on the Rimewall site</a>` : ''}
      ${Object.keys(run.won).length ? '<button class="quiet" data-go="wipe">Start the campaign over</button>' : ''}</div>`; paint(e); bind(e);
  }
  // The hero between holds: how they look now, what they know, and what is still theirs to learn.
  const lesson = i => `<div class="learn"><p><b>${i < 6 ? 'Joren' : 'Wren'} learned something at ${LIST[i].name.replace(/^The /, 'the ')}. Which one?</b></p><div>${SKILLS[i].map((s, n) => `<button data-sk="${i},${n}"><b>${s.n}</b><span>${s.d}</span></button>`).join('')}</div></div>`;
  function hero(i) {
    const h = Holds.hero(run, i), known = SKILLS.map((s, j) => s && run.sk[j] != null && part(j) === part(i) && j < i ? s[run.sk[j]] : null).filter(Boolean), due = SKILLS.findIndex((s, j) => s && part(j) === part(i) && j < i && run.won[j] && run.sk[j] == null);
    return `<div class="who"><canvas width="220" height="250" data-hero="${h.w},${h.lv},${h.c}"></canvas><div><h3>${Hero.NAME[h.w]}, level ${h.lv}</h3>${known.length ? `<ul>${known.map(s => `<li><b>${s.n}.</b> ${s.d}</li>`).join('')}</ul>` : `<p>${h.w === 'joren' ? 'He' : 'She'} fights beside your towers and grows with every hold you win. Right click the map to send ${h.w === 'joren' ? 'him' : 'her'}.</p>`}${due >= 0 ? lesson(due) : ''}</div></div>`;
  }
  // A hold's old maze from above, one square a tower, brighter for a higher level.
  const EL = { sharp: '#b9c8cf', fire: '#ff8a3c', frost: '#7fd6ff', storm: '#ffe066', poison: '#8bd45a', shadow: '#b98cff' };
  const maze = (i, z) => { const h = Holds.geo(i, z), g = (h.ground || []).map((rows, i) => rows ? rows.map((r, y) => [...r].map((q, x) => q === '.' ? '' : `<rect x="${h.slots[i].x + x}" y="${h.slots[i].y + y}" width="1.02" height="1.02" fill="${{ '#': '#3f6a5c', '=': '#2d5a70', '~': '#a9d8e8', _: '#cbbfae' }[q]}"/>`).join('')).join('') : '').join(''); return `<svg class="maze" viewBox="0 0 ${h.W} ${h.H}" aria-hidden="true">${h.slots.map(s => `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="#dce9ef" opacity=".28"/>`).join('')}${g}${h.spawns.map(s => `<circle cx="${s.x + .5}" cy="${s.y + .5}" r=".6" fill="#e0342f"/>`).join('')}<circle cx="${h.exit[0] + .5}" cy="${h.exit[1] + .5}" r=".6" fill="#ffc861"/>${Holds.towers(z).map(([x, y, k, l]) => `<rect x="${x + .06}" y="${y + .06}" width=".88" height=".88" rx=".15" fill="${EL[F[z.f].towers[k].el]}" opacity="${.5 + l / 12}"/>`).join('')}</svg>`; };
  const pc = v => (v * 100).toFixed(1).replace('.0', '') + '%';
  function old(i) {
    const cell = (j, t, y = run.maze[j]) => `<figure>${maze(j, y)}<figcaption>${t}</figcaption></figure>`, dead = run.ruin[i] && !run.won[i] && !LIST[i].stood ? `<h3>What fell here</h3><div class="mazes">${cell(i, 'Your last try. Its footings are still in the ground: building on them costs a quarter less.', run.ruin[i])}</div>` : '';
const up = Holds.wear(run, i), all = up.reduce((a, w) => a + w.p, 0), above = !up.length ? '' : `<h3>Your holds above still shoot</h3><p>Everything that comes here has already lost <b>${pc(all)}</b> of its health to them. What you build here goes on shooting in the holds below.</p>`;
    const u = Holds.UNDER[i]; if (u != null) return `<h3>${LIST[u].name} is under the snow here</h3>${run.maze[u] ? `<div class="mazes">${cell(u, 'Your old maze. Building on its footings costs a quarter less.')}</div>` : '<p>Its old footings are still in the ground. Building on them costs a quarter less.</p>'}` + dead + above;
    return dead + above;
  }
  // After a hold: two people, one seat.
  function seat(i) {
    mode = 'seat'; const two = part(i), e = $('camp'); e.classList.add('sub'); e.hidden = false; $('end').hidden = true;
    e.innerHTML = `<div class="pass dim">${pass(i)}</div><div class="page wide"><h1>${two ? 'One thing she keeps' : 'One seat on the sled'}</h1><p class="tale">${two ? 'The King is going through her memory like a man clearing a house. She can hold on to one of these. He has the other.' : i ? 'The road goes down tonight, and there is room for one more.' : 'The road goes down tonight. There is room on the sled for one more, and whoever stays, stays here.'}</p><div class="two">${PEOPLE[i].map((p, s) => `<button data-seat="${i},${s}">${two ? '' : Story.face(p.id)}<b>${p.n}</b><span>${two ? p.t : '“' + Story.TALK[p.id].ask + '”'}</span><strong>${p.d}</strong></button>`).join('')}</div></div>`; paint(e); bind(e);
  }
  // Whoever stays is told something, and says something back. It is said again when they come in with the creeps.
  function tell(i) {
    if (i > 4) return on(i); const e = $('camp'), q = PEOPLE[i][1 - run.seat[i]]; mode = 'seat';
    e.querySelector('.page').innerHTML = `<h1>${q.n.split(',')[0]} stays</h1><div class="left">${Story.face(q.id)}<div><p class="tale said">What does Joren say?</p><div class="go up">${Story.WORD.map((w, n) => `<button data-word="${i},${n}">“${w}”</button>`).join('')}</div></div></div>`;
  }
  const on = i => { sel = run.at = i + 1; keep(); mode = ''; show(); $('camp').scrollTop = 0; };
  function ending(two) {
    mode = 'end'; $('camp').classList.add('sub'); if (two) {
      const e = $('camp'); e.hidden = false; $('end').hidden = true;
      e.innerHTML = `<div class="pass">${pass(9)}</div><div class="page"><h1>The dark holds</h1><p class="tale">${{ home: 'He never says much. He carries the wood in, every night, for the whole street. Some nights he stands at the edge of the road with a lantern, and Wren goes out and stands there with him.', rest: 'Wren carried the axe down herself. It hangs over the door of the first hold, and people touch it when they go by.' }[run.end] || 'The crown lay on its side by the door. Wren set her heel on it, and all the way up the pass, one after another, the dark holds began to show a light.'}</p><p class="tale">${Holds.sled(run, 6)} people came down the pass on Pell’s sled.${Holds.dark(run, 6) ? ` ${Holds.dark(run, 6)} got off on the way.` : ' Nobody got off on the way.'} The Warden came back for five.</p><h3>What she still remembers</h3><ul>${chosen(1).map(p => `<li><b>${p.n}</b></li>`).join('')}</ul><h3>Buried properly, under their own names</h3><ul>${Holds.saved(run).map(n => `<li>${n}</li>`).join('')}${run.end === 'home' ? '' : '<li>Joren Hale, of Red Hold</li>'}</ul><p class="facts">The Warden’s Door fell with <b>${run.won[9]?.lives ?? 0}</b> lives left, on ${Sim.DIFF[run.won[9]?.diff || run.diff].name}.</p><div class="go"><button class="prime" data-go="map">Back to the wood</button></div></div>`; paint(e); bind(e); return;
    } const e = $('camp'); e.hidden = false; $('end').hidden = true; const w = waiting().reduce((a, [, n]) => a + n, 0);
    e.innerHTML = `<div class="pass">${pass(5)}</div><div class="page"><h1>The Last Fire</h1><p class="tale">The town never knew. The sled came in at first light with ${Holds.sled(run, 6)} people on it${Holds.dark(run, 6) ? `, and room for ${Holds.dark(run, 6)} more` : ''}. Joren Hale put on the King’s crown and went back up the pass, for everyone he had left there.</p><h3>By the fire</h3><ul>${chosen(0).map(p => `<li><b>${p.n}</b></li>`).join('')}</ul><h3>Seen for the last time at Gray Hold</h3><ul>${[...chosen(0, 1).map(p => p.n), 'Hanne, who kept the upper yard'].map(n => `<li>${n}</li>`).join('')}</ul><p class="facts">${w ? `<b>${w}</b> creeps got past you on the way down.` : 'Nothing got past you on the way down.'} Gray Hold stood with <b>${run.won[5]?.lives ?? 0}</b> lives left, on ${Sim.DIFF[run.won[5]?.diff || run.diff].name}.</p><div class="go"><button class="prime" data-go="part">Part two: The Thorn Gates</button><button data-go="map">Back to the pass</button></div></div>`; paint(e); bind(e);
  }
  // What the holds above did, on the page after a hold.
  const big = n => n >= 1e4 ? Math.round(n / 1e3) + 'k' : Math.round(n).toLocaleString('en-US');
  const wore = S => { const l = (S.o.camp?.wear || []).filter(w => S.wore?.[w.i]); return l.length ? `<p class="wore">Damage from your holds above: ${l.map(w => `<b style="--c:${w.c}">${LIST[w.i].name} ${big(S.wore[w.i])}</b>`).join(' ')}</p>` : ''; };
  // The page after a hold, over the map it was fought on.
  function result(S, report, time) {
    const i = Holds.at(S.map), h = LIST[i], won = S.over.win, two = part(i); let better = false;
    if (won) { const old = run.won[i]; better = !old || S.lives >= old.lives; if (better) run.won[i] = { lives: S.lives, got: S.got, diff: S.diff, ...(S.dark ? { dark: S.dark } : {}), ...(S.found ? { found: S.found } : {}) }; if (i === 9 && better) { run.names = S.names || 0; run.seen[9] = 0; } if (better || !run.maze[i]) run.maze[i] = Holds.layout(S); delete run.ruin[i]; } else run.ruin[i] = Holds.layout(S); (run.log[i] ||= []).push({ win: won ? 1 : 0, level: S.level, lives: S.lives, fac: S.P[S.me].fac, diff: S.diff, s: Math.round(S.t), idle: Math.floor(S.P[S.me].gold) }); run.log[i] = run.log[i].slice(-6); keep();
    const past = Object.entries(S.got).map(([k, n]) => one(n, +k));
    const hero = won && SKILLS[i] && Holds.hero(run, i + 1), he = i < 6 ? 'Joren' : 'Wren', sled = i < 6 ? Holds.sled(run, i + 1) : 0;
    return `<div class="card"><h2 class="big">${won ? `${h.name} stands` : `${h.name} fell`}</h2><p class="tr">${won ? `${S.lives} lives left, ${time}.` : `Level ${S.level} of ${Sim.len(S)}, after ${time}.`}${won && i < 6 ? ` ${sled} people on the sled${S.found ? `, ${2 * S.found} of them from under the carts` : ''}${S.dark ? `. ${S.dark} walked away to the King` : ''}.` : ''}</p>${won && !better ? '<p>Your earlier, better hold still counts.</p>' : won ? '' : `<p>${h.stood ? 'Nothing you built is lost for good: his walls stand here again.' : 'The footings of what you built stay in the ground. Building on them costs a quarter less now.'}</p>`}${hero ? `<div class="who"><canvas width="170" height="190" data-hero="${hero.w},${hero.lv},${hero.c}"></canvas><div><p><b>${he} is level ${hero.lv} now.</b></p>${run.sk[i] == null ? lesson(i) : ''}</div></div>` : ''}<div class="go">${won ? `<button class="prime" data-go="${i === LAST[two] ? 'end' : 'seat'}" data-i="${i}">Go on</button><button data-go="retry" data-i="${i}">Hold it again</button>` : `<button class="prime" data-go="retry" data-i="${i}">Try again</button>`}<button data-go="look">Look at the map</button><button data-go="map">Mission map</button></div><div class="post"><button data-go="send">Send this run to Claude</button><span>Opens GitHub with everything written out for you. Press the green Create button there. It is public.</span></div><details><summary>How it went</summary>${won && i < 5 ? `<p>${past.length ? `Past you, and waiting at Gray Hold: ${list(past)}.` : 'Nothing got past you. Nothing from here will be waiting at Gray Hold.'}</p>` : ''}${wore(S)}${won && i !== LAST[two] ? `<p>${h.name} goes on shooting: ${pc(Holds.share(run, i))} off everything that comes to the holds below.</p>` : ''}${report}</details></div>`;
  }
  const start = i => { mode = ''; free = 0; Camp.play(Holds.setup(run, i, run.fac, run.diff)); }, play = i => { run.at = i; keep(); start(i); };
  const toMap = () => { Scene.quit(); mode = ''; free = 1; Camp.menu(); $('camp').scrollTop = 0; };
  { const w = $('ways'); if (!home) w.querySelector('[data-way=title]').remove(); w.onclick = e => { const b = e.target.closest('[data-way]'); if (!b) return; if (b.dataset.way === 'map') toMap(); else location.href = '../'; }; }
  let sure = 0; function bind(box) {
    if (box.dataset.on) return; box.dataset.on = 1; box.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.hold')) { e.preventDefault(); e.target.closest('.hold').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    box.addEventListener('click', e => { const b = e.target.closest('[data-h],[data-fac],[data-d],[data-seat],[data-go],[data-sk],[data-word]'); if (!b) return; const d = b.dataset;
      if (d.h) { if (mode || !opened(+d.h)) return; sel = +d.h; run.at = sel; keep(); show(); } else if (d.go === 'part') { if (mode === 'end') Camp.menu(); mode = ''; const to = part(sel) ? 0 : 1; if (to) run.skip = 1; sel = run.at = front(to); keep(); show(); $('camp').scrollTop = 0; } else if (d.fac) { run.fac = +d.fac; keep(); show(); } else if (d.d) { run.diff = d.d; keep(); show(); }
      else if (d.sk) { const [i, s] = d.sk.split(',').map(Number); run.sk[i] = s; keep(); if (box.id === 'end') b.closest('.learn').innerHTML = `<p><b>${SKILLS[i][s].n}.</b> ${SKILLS[i][s].d}.</p>`; else show(); }
      else if (d.seat) { const [i, s] = d.seat.split(',').map(Number); run.seat[i] = s; keep(); tell(i); } else if (d.word) { const [i, w] = d.word.split(',').map(Number), q = PEOPLE[i][1 - run.seat[i]].id; run.word[i] = w; keep(); box.querySelector('.said').textContent = `“${Story.TALK[q].off[w]}”`; box.querySelector('.go').innerHTML = `<button class="prime" data-go="on" data-i="${i}">Go on</button>`; }
      else if (d.go === 'on') on(+d.i); else if (d.go === 'play') play(sel); else if (d.go === 'retry') play(+d.i); else if (d.go === 'resume') { mode = ''; Camp.resume(); } else if (d.go === 'next') { sel = run.at = sel + 1; keep(); show(); }
      else if (d.go === 'seat') { const i = +d.i; mode = ''; Camp.menu(); if (run.seat[i] == null) after(i, () => seat(i)); else on(i); } else if (d.go === 'end') { const p = part(d.i ? +d.i : sel), go = () => { Camp.menu(); sel = run.at = LAST[p]; keep(); ending(p); }; if (d.i == null) go(); else after(LAST[p], go); } else if (d.go === 'map') toMap(); else if (d.go === 'look') Camp.map(); else if (d.go === 'send') send(b);
      else if (d.go === 'wipe') { if (Date.now() - sure > 4000) { sure = Date.now(); b.textContent = 'Press again to lose all progress'; return; } sure = 0; run = { ...fresh(), fac: run.fac, diff: run.diff }; keep(); Camp.drop(); sel = 0; mode = ''; show(); } });
  }

  // A hold played before mazes were kept: the last one played is still there as a recording, and is played through once more, unseen, to see what stood at the end.
  async function recall() {
    try {
      const m = JSON.parse(localStorage.getItem('rimewall.lastfire.last') || 'null'), c = m && /^RW1:([\w-]+)$/.exec(m.code); if (!c) return;
      const bytes = Uint8Array.from(atob(c[1].replace(/-/g, '+').replace(/_/g, '/')), q => q.charCodeAt(0)), d = JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
      const i = Holds.at(d.o.map); const box = run.won[i] ? run.maze : run.ruin; if (i < 0 || box[i] || d.v !== Sim.V || !$('camp') || $('camp').hidden) return;
      const was = Sim.map; let z; try { const S = Sim.create(d.o), A = ['build', 'up', 'sell', 'aim', 'give', 'call', 'buy', 'take', 'leave', 'town', 'clean', 'hero']; let n = 0, at = 0;
      const L = d.r.map(([dn, p, a, ...v]) => [n += dn, p, a === 0 ? { a: A[a], k: v[0], x: v[1], y: v[2] } : [1, 2, 3].includes(a) ? { a: A[a], id: v[0], ...(v.length > 1 ? { f: v[1] } : {}) } : a === 11 ? { a: A[a], x: v[0], y: v[1] } : [4, 6, 9].includes(a) ? { a: A[a], to: v[0] } : { a: A[a], ...(v.length ? { f: v[0] } : {}) }]);
      while (S.n < d.n && !S.over) { while (at < L.length && L[at][0] <= S.n) { Sim.exec(S, L[at][1], L[at][2]); at++; } Sim.step(S, 1 / 20); }
      if (S.level === d.end[0] && S.lives === d.end[1]) z = Holds.layout(S); } finally { Sim.use(was); } if (z) { box[i] = z; keep(); if (!mode) show(); }
    } catch { }
  }

  // ---- during a hold ----
  // The King's help sits under the hero's card, from the moment he first speaks (Purple Hold, level 3). Its price is on it.
  const offered = S => !!(S && S.hero && S.hero.gift && (Holds.at(S.map) !== 2 || S.level > 2)); let said = '';
  function gift(S) {
    const e = $('gift'), yes = offered(S); if (e.hidden === yes) { e.hidden = !yes; said = ''; } if (!yes) return; const w = Math.ceil(S.hero.cdg - S.t), n = Cast.people(), key = [w > 0 && w, n, S.hero.dn > 0, !S.creeps.length].join(); if (key === said) return; said = key;
    e.className = w > 0 || !n || S.hero.dn > 0 || !S.creeps.length ? 'off' : ''; e.innerHTML = `<b>Ask the King <kbd>C</kbd></b><span>${!n ? 'Nobody is left on the sled' : w > 0 ? `Again in ${w} s` : 'Freezes everything and takes 40% of its health. One of your people walks away.'}</span>`;
  }
  $('gift').onclick = () => { Camp.ask(); $('gift').blur(); };
  const also = w => { const n = (w.more || []).reduce((a, q) => a + q.n, 0), who = (w.more || []).filter(q => q.who).map(q => q.who); return !n ? '' : `<b class="more">+ ${who.length ? list(who) : n + ' returned'}</b>`; };
  const come = w => { const hard = Sim.MAPS[Sim.map].breaks?.includes(w.k) ? `<em class="more">${C[w.k].boss ? 'It knocks down every tower in its way' : 'Each one knocks down a tower in its way'}</em>` : ''; const back = (w.more || []).filter(q => !q.who).map(q => one(q.n, q.k)), who = (w.more || []).filter(q => q.who).map(q => q.who); return hard + (back.length ? `<em class="more">With ${list(back)} that got past you</em>` : '') + (who.length ? `<em class="more">${list(who)} ${who.length > 1 ? 'have' : 'has'} come ${part(Holds.at(Sim.map)) ? 'with the Warden' : 'down after you'}</em>` : ''); };
  setInterval(() => { const S = $('camp').hidden && $('end').hidden && !Scene.on && Camp.live?.() || null; Hero.card(S); gift(S); }, 120);
  const hide = () => { $('camp').hidden = true; mode = ''; };
  return { show, hide, keep, offered, level: () => {}, big, did: f => Cast.did(f), begin: S => { Hero.on = false; Above.start(S, run); Cast.begin(S, run); }, also, come, done: result, bind, paint };
})();
