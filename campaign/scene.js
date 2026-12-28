// Plays a scene: a picture of the hold, whoever is speaking, and one line at a time. A click, space or enter goes on; Esc skips it.
const Scene = (() => {
  const $ = i => document.getElementById(i), { CAST, face } = Story; let go = null, end = null;
  // The hold at night. The sled fills with those who were picked, and those who were not stand among the trees and look on.
  function stage(i, on, off) {
    const h = Holds.LIST[i], two = i > 5; let r = 31 + i * 7; const R = () => (r = r * 16807 % 2147483647) / 2147483647; let far = '', near = '', snow = '';
    const tree = (x, y, z, a, b) => `<path d="M${x} ${y - 120 * z}l${26 * z} ${46 * z}h${-10 * z}l${22 * z} ${38 * z}h${-12 * z}l${20 * z} ${36 * z}h${-92 * z}l${20 * z} ${-36 * z}h${-12 * z}l${22 * z} ${-38 * z}h${-10 * z}z" fill="${a}"/><path d="M${x} ${y - 120 * z}l${26 * z} ${46 * z}l${-26 * z} ${-12 * z}l${-26 * z} ${12 * z}z" fill="${b}"/>`;
    for (let n = 0; n < 26; n++) far += tree(R() * 1600, 560 + R() * 24, .7 + R() * .5, two ? '#241c28' : '#142c3d', two ? '#5a3231' : '#2f5266'); for (const [x, z] of [[40, 2.3], [190, 1.7], [1430, 1.9], [1570, 2.5]]) near += tree(x, 760, z, '#07131d', two ? '#3a2226' : '#1b3547');
    for (let n = 0; n < 70; n++) snow += `<circle cx="${(R() * 1600).toFixed()}" cy="${(R() * 900).toFixed()}" r="${(1 + R() * 2.6).toFixed(1)}" style="--d:${(6 + R() * 9).toFixed(1)}s;--w:${(-R() * 14).toFixed(1)}s"/>`;
    const man = (x, y, z, fill, eye, small) => { const k = small ? z * .72 : z; return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-19 0Q-22 -44 -9 -54Q-15 -80 0 -82Q15 -80 9 -54Q22 -44 19 0z" fill="${fill}"/>${eye ? '<circle cx="-4" cy="-66" r="2.3" fill="#c9f4ff"/><circle cx="4" cy="-66" r="2.3" fill="#c9f4ff"/><ellipse cy="-66" rx="13" ry="8" fill="#5fc7ff" opacity=".3"/>' : ''}</g>`; };
    const lit = i === 9 || i === 7 ? '#5fc7ff' : '#ffc861', house = `<g transform="translate(800 610)"><path d="M-170 0v-120L0 -230L170 -120V0z" fill="#0e2130"/><path d="M-200 -108L0 -246L200 -108L172 -102L0 -212L-172 -102z" fill="${two ? '#b9a7a6' : '#c3d8e3'}"/><rect x="-116" y="-96" width="52" height="54" fill="${lit}"/><rect x="64" y="-96" width="52" height="54" fill="${lit}"/><path d="M-90 -96v54M-116 -69h52M90 -96v54M64 -69h52" stroke="#0e2130" stroke-width="5"/><path d="M-34 0v-84q34 -26 68 0V0z" fill="#050d14"/><path d="M128 -168v-110h78l-20 26l20 26h-66v58z" fill="${h.col}"/></g><ellipse cx="800" cy="620" rx="330" ry="40" fill="${lit}" opacity=".16"/>`;
    const woods = off.map((id, n) => man([250, 1350, 360, 1240, 150][n], [604, 606, 598, 599, 612][n], .95, '#0b1b27', 1, id === 'nils')).join('');
    const sled = two ? '' : `<g class="sled" transform="translate(800 728) scale(1.15)">${[-104, -76, -46].map(x => man(x, -26, .5, '#0a1722', 0)).join('')}${on.map((id, n) => man(-6 + n * 31, -24, .82, '#132a3b', 0, id === 'nils')).join('')}<path d="M-140 -34h300l-14 26h-272z" fill="#4a3324"/><path d="M-158 8q-24 0 -20 -22M-158 8h318q34 -4 30 -38" stroke="#7b5a3e" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-100 -8v14M0 -8v14M100 -8v14" stroke="#7b5a3e" stroke-width="7"/><circle cx="172" cy="-52" r="9" fill="#ffd48a"/><circle cx="172" cy="-52" r="44" fill="#ffb347" opacity=".22"/></g>`;
    return `<svg class="stage" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="nt" x2="0" y2="1"><stop stop-color="${two ? '#0f0812' : '#040c15'}"/><stop offset="1" stop-color="${two ? '#553242' : '#24506a'}"/></linearGradient></defs><rect width="1600" height="900" fill="url(#nt)"/><circle cx="1240" cy="150" r="52" fill="#e4f0f5"/><circle cx="1262" cy="138" r="47" fill="${two ? '#170d18' : '#081623'}"/><path d="M0 470L190 250L330 390L560 170L770 400L980 220L1180 420L1390 240L1600 430V900H0z" fill="${two ? '#2d1f2f' : '#17384d'}"/><path d="M560 170L770 400L650 330L570 390L480 300zM190 250L330 390L240 350L150 380zM980 220L1180 420L1060 360L960 400zM1390 240L1600 430L1480 380L1360 410z" fill="${two ? '#8d7a86' : '#86a9bb'}" opacity=".55"/><path d="M0 560Q400 520 800 565T1600 550V900H0z" fill="${two ? '#54424a' : '#5d8699'}"/>${far}${woods}${house}<path d="M0 640Q420 600 800 650T1600 635V900H0z" fill="${two ? '#6d5a5f' : '#7fa5b6'}"/>${sled}${near}<g class="fall" fill="#eef8fc">${snow}</g></svg>`;
  }
  // lines: [who, words, dead] or ['ALT', [[label, lines, value], ...], who]. pick(value) hears what was chosen.
  function play(lines, { hold, on = [], off = [], pick } = {}, done) {
    const box = $('scene'), hero = hold > 5 ? 'wren' : 'joren', rest = [...lines]; let other = '', dead = 0, me = -1; const seen = new Set();
    box.innerHTML = `${stage(hold, on, off)}<div class="who l"></div><div class="who r"></div><button class="skip">Skip</button><div class="say" role="status"><b></b><p></p><div class="alts"></div><i>Click or press space</i></div>`; box.hidden = false; box.className = '';
    const [l, r] = box.querySelectorAll('.who'), name = box.querySelector('.say b'), words = box.querySelector('.say p'), alts = box.querySelector('.alts');
    const show = (id, d) => { if (id === hero) { if (me !== d) { l.innerHTML = face(id, Story.look(id, hold, d)); me = d; } } else if (id && (id !== other || d !== dead)) { r.innerHTML = face(id, Story.look(id, hold, d)); r.classList.remove('in'); void r.offsetWidth; r.classList.add('in'); other = id; dead = d; } l.classList.toggle('on', id === hero); r.classList.toggle('on', !!id && id !== hero); r.hidden = !other; };
    const close = () => { if (!go) return; go = end = null; box.hidden = true; box.innerHTML = ''; done && done(); };
    go = () => {
      if (alts.children.length) return; const q = rest.shift(); if (!q) return close();
      if (q[0] === 'ALT') { if (q[2]) show(q[2], 0); name.textContent = CAST[hero].n; words.textContent = ''; box.classList.remove('told'); q[1].forEach(([t, more, v]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = e => { e.stopPropagation(); alts.textContent = ''; if (v != null && pick) pick(v); rest.unshift(...more); go(); }; alts.append(b); }); alts.firstChild.focus({ preventScroll: true }); return; }
      const [id, t, d] = q; show(id, d || 0); name.textContent = id ? CAST[id].n : ''; words.textContent = t; box.classList.toggle('told', !id); words.style.animation = 'none'; void words.offsetWidth; words.style.animation = '';
    };
    // Skipping goes past the talk, never past a choice that is remembered.
    end = () => { const k = pick ? rest.findIndex(q => q[0] === 'ALT') : -1; if (alts.children.length && pick) return; if (k >= 0) { rest.splice(0, k); alts.textContent = ''; go(); } else close(); };
    box.querySelector('.skip').onclick = e => { e.stopPropagation(); end && end(); }; box.onclick = () => go && go(); go();
  }
  addEventListener('keydown', e => { if (!go) return; if (e.target.closest && e.target.closest('.alts,.skip') && (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab')) { e.stopImmediatePropagation(); return; } if (/^F\d+$/.test(e.key) || e.ctrlKey || e.metaKey) return; e.stopImmediatePropagation(); if (e.key === 'Tab') return; e.preventDefault(); if (e.repeat) return; if (e.key === 'Escape') end(); else if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) go(); }, true);

  // ---- during a hold: a face and one line beside the map, gone by itself ----
  let t, busy = 0, wait = []; const hush = () => { clearTimeout(t); wait = []; busy = 0; $('bark').className = ''; };
  function bark(id, words, hold, dead) {
    if (busy) { if (wait.length < 2) wait.push([id, words, hold, dead]); return; } busy = 1; const e = $('bark');
    e.innerHTML = `${face(id, Story.look(id, hold, dead))}<div><b>${CAST[id].n}</b><p></p></div>`; e.querySelector('p').textContent = words; e.className = 'on'; t = setTimeout(() => { e.className = ''; t = setTimeout(() => { busy = 0; const q = wait.shift(); if (q) bark(...q); }, 600); }, 3200 + words.length * 45);
  }
  const quit = () => { if (!go) return; go = end = null; $('scene').hidden = true; $('scene').innerHTML = ''; };
  return { play, quit, bark, hush, get on() { return !!go; } };
})();
