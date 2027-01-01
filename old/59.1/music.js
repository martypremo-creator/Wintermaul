// The score is generated as you play, a sixteenth note at a time. Every song has a hook (a), an answer to it (b), its own beat,
// bass line and instruments. How much of it is heard follows the match: soft while you build, the whole band when creeps are
// about, a theme for each boss, and a pulse on top when few lives are left.
// Notes are scale degrees in hex: 0 is the key note, 7 the octave. In a tune, '.' is a rest and '-' holds the note before it.
const Music = (() => {
  let ac, out, mus, echo, lp, hall, bed, noise, wind, timer, loud = .5, song = 0, step = 0, when = 0, on = false, breeze = false, told = () => { };
  let want = { m: 0, boss: 0, low: 0, crowd: 0 }, now = { m: 0, low: 0, crowd: 0 }, hit = 0; // want: what the match asks for. now: what is being played, taken over on a beat
  const MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], MAJOR = [0, 2, 4, 5, 7, 9, 11], PHRYG = [0, 1, 3, 5, 7, 8, 10], HARM = [0, 2, 3, 5, 7, 8, 11], MIXO = [0, 2, 4, 5, 7, 9, 10];
  // a, b: four bars each. ca, cb: the chord under each bar. k, s, h: kick, snare and hat. bass: 0 root, 4 fifth, 7 octave.
  const SONGS = [
    { n: 'Gate Crashers', key: 57, scale: MINOR, bpm: 140, lead: 'pulse', arp: 1, ca: [0, 5, 2, 6], cb: [3, 5, 0, 4], k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'x.xxx.xxx.xxx.xx', bass: '0..0..7.0..0..7.',
      a: ['7..7..9.b..a9-7-', 'c..b..a.9-..7-8-', '9..9..b.d..c-b9-', '8..a..8.6-------'], b: ['a---c-b-a---7---', 'c---b-a-9---a---', 'b-9-7-9-b-9-7-4-', '8---9-8-6-------'] },
    { n: 'Gold Fever', key: 60, scale: MAJOR, bpm: 122, lead: 'mallet', arp: 2, ca: [0, 5, 3, 4], cb: [3, 4, 2, 5], k: 'x.....x...x..x..', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.xx', bass: '0.0...4.7..7.4..',
      a: ['7.7.b...9.7.9.b.', 'c...9...7-5-7---', 'a.a.c...e.c.a.7.', 'b...8...6-8-b---'], b: ['e--c--a-c---a---', 'd--b--8-b---8---', 'b--9--b-d---b---', 'c-b-9-7-9-------'] },
    { n: 'Switchback', key: 62, scale: DORIAN, bpm: 148, lead: 'saw', arp: 1, ca: [0, 6, 3, 0], cb: [2, 3, 4, 0], k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', bass: '..00..00..00..07',
      a: ['7-9b.b9b.7-9-b--', '8-ad.dad.6-8-a--', 'a-ce.eca.7-a-c--', 'b-9-7-4-7-------'], b: ['9...b.9.d...b.9.', 'a...c.a.e...c.a.', 'b...d.b.f...d.b.', 'e-d-b-9-7-------'] },
    { n: 'Overclock', key: 64, scale: MINOR, bpm: 158, lead: 'chip', arp: 3, ca: [0, 0, 5, 6], cb: [3, 6, 2, 5], k: 'x.....x.x.....x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', bass: '0070007000700074',
      a: ['7b9b7b9b7b9bcb9b', '7b9b7b9bdcb9b9-.', '7c9c7c9c7c9cecb9', '8a6a8a6ada8a9-8-'], b: ['a-----c---b---a-', '8-----a---9---8-', 'b-----d---c---b-', 'c---b---9---8---'] },
    { n: 'Night Shift', key: 54, scale: MINOR, bpm: 98, lead: 'glide', arp: 2, ca: [0, 3, 0, 4], cb: [5, 6, 2, 3], k: 'x......x..x.....', s: '....x.......x..x', h: 'x.xxx.x.x.xxx.x.', bass: '0..0..0...7.4.0.',
      a: ['....7-9-b---9-7-', 'a---....c-b-a---', '....9-b-d---b-9-', '8---6---4-------'], b: ['c---9---e---c---', 'd---a---8---a---', 'b---d-b-9---b---', 'a-------c---a---'] },
    { n: 'Loose Cannons', key: 55, scale: MIXO, bpm: 134, lead: 'saw', arp: 1, ca: [0, 6, 3, 0], cb: [3, 3, 0, 4], k: 'x..x....x.xx....', s: '....x.......x...', h: 'x..xx..xx..xx..x', bass: '0..07..00..07.4.',
      a: ['7-.7b-.79-.97---', '8-.8a-.8d-.a8---', 'a-.ac-.ae-.ca---', 'b-9-8-7-4-6-7---'], b: ['c--c--a-7---a-c-', 'e--e--c-a---c-e-', 'd--b--9-7---9-b-', '8-b-d-f---------'] },
    { n: 'Long Odds', key: 53, scale: HARM, bpm: 118, lead: 'pulse', arp: 2, ca: [0, 4, 4, 0], cb: [3, 0, 4, 0], k: 'x.....x.x.......', s: '......x.....x.x.', h: 'x.x.x.x.x.x.x.x.', bass: '0.....4.7...4...',
      a: ['7--9b---b-a-9-7-', '8--6b---8-9-8-6-', '8--bd---d-b-8-6-', '7--9b-9-7-------'], b: ['a-c-e---c-a-c---', '9-b-e---b-9-b---', '8-b-d---b-8-6---', '7-4-7-9-7-------'] },
    { n: 'All Hands', key: 58, scale: MAJOR, bpm: 144, lead: 'chip', arp: 3, ca: [0, 4, 5, 3], cb: [3, 4, 0, 5], k: 'x...x...x...x.x.', s: '....x.......x...', h: '..x...x...x...xx', bass: '0.7.0.7.0.7.0.74',
      a: ['b---9-b-e---d-b-', 'd---b-d-f---d---', 'c---9-c-e---c-9-', 'a-c-e-c-a-------'], b: ['a-a-c-a-e-c-a-c-', 'b-b-d-b-f-d-b-d-', 'e---d---b---9---', 'c---b---9-------'] },
    // one theme for each boss, in the order of WHO below
    { n: 'Rockfall', boss: 1, key: 57, scale: PHRYG, bpm: 108, lead: 'saw', arp: 1, ca: [0, 1, 0, 1], cb: [3, 1, 3, 0], k: 'x..x......x.x...', s: '........x......x', h: 'x...x...x...x...', bass: '0..00...0..00.7.',
      a: ['7---7-8-7---4---', '8---8-a-8---5---', '7-7-9-7-b-9-7-4-', 'c---a---8-------'], b: ['a---c---a-9-8-7-', '8---a---c---8---', 'e---c---a---c---', 'b---9---7-------'] },
    { n: 'Rattlebones', boss: 1, key: 59, scale: MINOR, bpm: 156, lead: 'mallet', arp: 3, ca: [0, 0, 3, 4], cb: [5, 6, 0, 0], k: 'x.x...x.x.x...x.', s: '....x..x.x..x...', h: 'xxxxxxxxxxxxxxxx', bass: '0.0.7.0.0.0.7.4.',
      a: ['7.7.b.7.7.a.9.7.', '7.7.b.7.d.c.b.9.', 'a.a.e.a.a.c.a.7.', 'b.b.d.b.8.b.d.f.'], b: ['c-----9-c-----e-', 'd-----a-d-----f-', 'e---d---b---9---', 'b-9-7-9-7-------'] },
    { n: 'Back on Its Feet', boss: 1, key: 61, scale: DORIAN, bpm: 128, lead: 'pulse', arp: 1, ca: [0, 2, 3, 4], cb: [0, 6, 0, 3], k: 'x...x...x...x...', s: '....x.......x.xx', h: '..xx..xx..xx..xx', bass: '0.000.000.000.70',
      a: ['7-9-7-b-7-9-b---', '9-b-9-d-9-b-d---', 'a-c-a-e-a-c-e---', 'b-d-b-f-d-b-8---'], b: ['e---e-d-b-----9-', 'd---d-c-a-----8-', 'b---b-9-7-----9-', 'a---c---a-------'] },
    { n: 'Crown Breaker', boss: 1, key: 60, scale: HARM, bpm: 150, lead: 'saw', arp: 3, ca: [0, 5, 3, 4], cb: [3, 0, 5, 4], k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'x.xxx.xxx.xxx.xx', bass: '0.070.070.070.74',
      a: ['b---9-7-b---e---', 'c---9-7-c---e---', 'a---7-a-c-b-a---', 'b---8-6-b---d---'], b: ['e-c-a-c-e---c---', 'e-b-9-b-e---b---', 'c-9-7-9-c-e-c-9-', 'd---b---8---6---'] }];
  const FIRST = SONGS.findIndex(s => s.boss), WHO = { 8: FIRST, 10: FIRST + 1, 11: FIRST + 2, 9: FIRST + 3 }; // golem, colossus, troll, king
  // How a song runs, four bars at a time: i without the tune, a hook, b answer, c a break, 2 the hook with a second voice.
  // Half of it is without a tune: matches are long, and with the full band all the time it was too much (Marty, with three players).
  const FORM = 'iaciibci', BFORM = 'aibicabi';
  const hz = m => 440 * 2 ** ((m - 69) / 12), pitch = (s, d) => s.key + 12 * Math.floor(d / 7) + s.scale[((d % 7) + 7) % 7];
  let narrow;

  function tone(f, t, d, v, type = 'triangle', a = .006, o_ = {}) {
    const o = ac.createOscillator(), g = ac.createGain(); if (type === 'narrow') o.setPeriodicWave(narrow); else o.type = type; o.frequency.setValueAtTime(o_.from || f, t); if (o_.from) o.frequency.exponentialRampToValueAtTime(f, t + .07); if (o_.off) o.detune.value = o_.off;
    if (o_.shake && d > .25) { const l = ac.createOscillator(), k = ac.createGain(); l.frequency.value = 5.6; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(f * o_.shake, t + .3); l.connect(k).connect(o.frequency); l.start(t); l.stop(t + d + .05); }
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (o_.hold) g.gain.setValueAtTime(v * .8, t + Math.max(a, d * .75)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(o_.to || mus); if (o_.wet) g.connect(echo); o.start(t); o.stop(t + d + .05);
  }
  const VOICE = {
    pulse: (f, t, d, v) => { tone(f, t, d + .06, .03 * v, 'narrow', .012, { hold: 1, shake: .006, wet: 1 }); tone(f, t, d + .16, .034 * v, 'triangle', .005, { hold: 1, off: 9 }); },
    chip: (f, t, d, v) => { tone(f, t, d + .08, .016 * v, 'square', .006, { hold: 1, shake: .007, wet: 1 }); tone(f, t, d + .2, .042 * v, 'triangle', .006, { wet: 1 }); },
    saw: (f, t, d, v) => { tone(f, t, d + .08, .025 * v, 'sawtooth', .025, { hold: 1, off: -7, wet: 1, shake: .005 }); tone(f, t, d + .08, .025 * v, 'sawtooth', .025, { hold: 1, off: 7 }); },
    mallet: (f, t, d, v) => { tone(f, t, .42, .09 * v, 'sine', .003, { wet: 1 }); tone(f * 4, t, .09, .03 * v, 'sine', .002); tone(f, t, .2, .03 * v, 'square', .003); },
    glide: (f, t, d, v, from) => { tone(f, t, d + .12, .055 * v, 'triangle', .02, { hold: 1, shake: .008, wet: 1, from }); tone(f, t, d + .1, .015 * v, 'narrow', .02, { hold: 1, from }); },
    soft: (f, t, d, v) => { tone(f, t, d + 1.6, .05 * v, 'sine', .03, { wet: 1 }); tone(f, t, d + .7, .022 * v, 'triangle', .05, { wet: 1, off: 5 }); tone(f * 3, t, .5, .004 * v, 'sine', .01, { wet: 1 }); }
  };
  const boom = (t, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(44, t + .11); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .26); o.connect(g).connect(out); o.start(t); o.stop(t + .3); };
  function hiss(t, d, v, type, f, q = .7) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .02); }
  const snare = (t, v) => { hiss(t, .17, v * .8, 'bandpass', 2100); tone(190, t, .11, v * .6, 'triangle', .002, { to: out }); }, hat = (t, v, open) => hiss(t, open ? .2 : .045, v, 'highpass', 8200), crash = t => { hiss(t, 1.3, .035, 'highpass', 5200); boom(t, .2); }, tom = (t, f, v) => tone(f, t, .22, v, 'sine', .002, { to: out, from: f * 1.7 });

  const swell = (t, d) => { const o = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); o.buffer = noise; o.loop = true; f.type = 'bandpass'; f.Q.value = 2.5; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(900, t + d * .5); f.frequency.linearRampToValueAtTime(240, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.05, t + d * .5); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(f).connect(g); g.connect(out); g.connect(hall); o.start(t); o.stop(t + d + .05); }; // air that rises and falls
  let lastF = 0;
  function play(i, t) {
    const s = SONGS[song], e = 15 / tempo(s), form = s.boss ? BFORM : FORM, b = i % 16, bar = Math.floor(i / 16), sec = form[Math.floor(bar / 4) % form.length], q = bar % 4;
    if (b % 4 === 0) { // the band takes over what the match asks for on the next beat, with a crash when a fight begins
      const m = Math.min(want.m, 2), up = m > now.m || hit; hit = 0; now = { m, low: want.low, crowd: want.crowd }; lp.frequency.setTargetAtTime(m > 1 ? 3800 : m ? 2900 : 1900, t, up ? .5 : 1.2); if (up) crash(t);
    }
    const calm = !now.m, big = now.m > 1, chords = sec === 'b' ? s.cb : s.ca, tune = sec === 'b' ? s.b : s.a, root = chords[q], chord = [root, root + 2, root + 4], fill = q === 3 && b >= 12;
    // beat
    if (!calm) {
      const rest = sec === 'c' && !big; if (s.k[b] === 'x' && !fill || b === 0) boom(t, rest ? .09 : big ? .2 : .14);
      if (fill) { if (big || Math.floor(bar / 4) % 2) tom(t, [220, 180, 145, 110][b - 12], .1); } else if (s.s[b] === 'x' && !rest) snare(t, (b % 4 ? .03 : .09) * (big ? 1.5 : 1));
      if (s.h[b] === 'x' && (big || b % 2 === 0)) hat(t, (big ? .025 : .015) * (b % 4 === 2 ? 1.25 : 1), b === 14 && q % 2);
    } else if (b === 0 && q % 2 === 0) tom(t, 52, .13); // building: a far heartbeat, no drums
    // the bed: wide, slow chords and a low drone under everything, always there, so a wave grows out of it
    if (b === 0) { const low = s.key - (s.key > 58 ? 12 : 0), span = e * 16, v = 1; for (const d of [...chord, root + 6]) for (const off of [-9, 8]) tone(hz(pitch(s, d) - s.key + low), t, span * 1.5, (d === root + 6 ? .008 : .02) * v, 'sawtooth', span * .45, { to: bed, off }); tone(hz(low - 12 + s.scale[0]), t, span * 1.3, .05 * v, 'sine', span * .3, { to: bed }); if (q === 1 && calm) swell(t, span * 1.6); if (q === 2 && (calm || sec === 'c')) tone(hz(pitch(s, root + 4) - s.key + low + 12), t + e * 6, span * .9, .012, 'triangle', span * .4, { to: bed, shake: .004, wet: 1 }); }
    // bass
    if (calm) { if (b === 0) tone(hz(pitch(s, root) - (s.key > 58 ? 24 : 12)), t, e * 15, .05, 'sine', .12, { hold: 1 }); }
    else if (s.bass[b] !== '.') { const f = hz(pitch(s, root + +s.bass[b]) - (s.key > 58 ? 36 : 24)); if (big) tone(f, t, e * 1.5, .025, 'sawtooth', .004); tone(f, t, e * 1.7, .055, 'triangle', .008); }
    // chords: long while you build, short stabs off the beat in a fight
    if (big && b === 6) for (const d of chord) tone(hz(pitch(s, d) - (s.key > 58 ? 12 : 0)), t, calm ? e * 15.5 : e * 1.6, calm ? .016 : .018, calm ? 'triangle' : 'sawtooth', calm ? .25 : .005, calm ? {} : { off: d * 3 });
    // arpeggio
    const roll = [[0, 1, 2, 3], [0, 2, 1, 2], [0, 1, 2, 3, 2, 1, 2, 3]][s.arp - 1]; if (calm ? b % 4 === 2 && q % 2 && sec !== 'a' : sec !== 'i' && b % 2 === 0) { const d = roll[(calm ? b / 2 : b) % roll.length]; tone(hz(pitch(s, d === 3 ? root + 7 : chord[d]) + (s.key > 58 ? 0 : 12)), t, calm ? 1.2 : .14, calm ? .014 : .008, calm ? 'triangle' : 'narrow', .005, { wet: 1 }); }
    // tune
    const ch = tune[q][b]; if (ch !== '.' && ch !== '-' && sec !== 'i' && !(sec === 'c' && calm)) {
      let h = 1; while (tune[q][b + h] === '-') h++; const d = parseInt(ch, 16), f = hz(pitch(s, d)), v = sec === 'c' ? .55 : big ? 1.1 : .9;
      if (!calm || (h > 1 || b % 8 === 0) && sec !== '2') VOICE[calm ? 'soft' : s.lead](calm && s.key > 58 ? f / 2 : f, t, h * e, calm ? .9 : v, lastF || f); if (!calm && (sec === '2')) VOICE[s.lead](hz(pitch(s, d - 2)), t, h * e, .9, lastF || f); if (!calm && now.m > 1 && sec === '2') tone(f * 2, t, h * e, .02, 'square', .004); lastF = f;
    }
    // few lives left: a pulse that will not let go
    if (now.low && !calm) { if (b % 2 === 0) tone(hz(pitch(s, 7) + 12 + (b % 8 === 6 ? 1 : 0)), t, .07, .008, 'triangle', .002); if (b === 0 || b === 3) tom(t, 58, .2); }
  }
  const tempo = s => s.bpm * .8 * (now.low && now.m ? 1.06 : 1), length = s => 16 * 4 * 8 * 2;
  function change(k) { song = k; step = 0; since = ac ? ac.currentTime : 0; if (SONGS[k].boss) hit = 1; when = Math.max(when, ac ? ac.currentTime + .1 : 0); told(SONGS[k].n); }
  // The songs come in a different order every time, and none comes back before all the others have played.
  let deck = [], since = 0; const draw = () => { if (!deck.length) { deck = SONGS.map((_, i) => i).filter(i => i < FIRST && i !== song); for (let i = deck.length; i--;) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } } return deck.pop(); };
  function next(gap) { if (gap && (!ac || !on || SONGS[song].boss || ac.currentTime - since < gap)) return; change(draw()); } // gap: seconds the song must have had
  function pick() {
    const at = want.m > 1 ? WHO[want.boss] ?? FIRST : -1; if (at >= 0) { if (song !== at) change(at); }
    else if (SONGS[song].boss && step % 16 === 0 || step >= length(SONGS[song])) change(draw());
  }
  function tick() { if (when < ac.currentTime) when = ac.currentTime + .08; pick(); while (when < ac.currentTime + .35) { play(step++, when); when += 15 / tempo(SONGS[song]); } }
  function wire(c) {
    ac = c; out = ac.createGain(); mus = ac.createGain(); echo = ac.createGain(); lp = ac.createBiquadFilter(); const glue = ac.createDynamicsCompressor(), dl = ac.createDelay(1), fb = ac.createGain(), back = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 2100; glue.threshold.value = -16; glue.ratio.value = 4; glue.attack.value = .004; glue.release.value = .16; dl.delayTime.value = .41; fb.gain.value = .42; back.gain.value = .5;
    mus.connect(lp).connect(out); echo.connect(dl); dl.connect(fb).connect(dl); dl.connect(back).connect(lp); out.connect(glue).connect(ac.destination);
    hall = ac.createConvolver(); bed = ac.createGain(); const air = ac.createBiquadFilter(), slow = ac.createOscillator(), far = ac.createGain(), wet = ac.createGain(), n = Math.floor(ac.sampleRate * 3.6), ir = ac.createBuffer(2, n, ac.sampleRate); // the hall: noise that dies away and darkens
    for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); let v = 0; for (let i = 0; i < n; i++) { const p = i / n, k = .55 * (1 - p) ** 2 + .03; v += (Math.random() * 2 - 1 - v) * k; x[i] = v * (1 - p) ** 2.6 * Math.min(1, i / 500); } }
    hall.buffer = ir; wet.gain.value = .8; air.type = 'lowpass'; air.frequency.value = 850; air.Q.value = .9; slow.frequency.value = .06; far.gain.value = 380; slow.connect(far).connect(air.frequency); slow.start(); bed.connect(air); air.connect(out); air.connect(hall); echo.connect(hall); hall.connect(wet).connect(out);
    narrow = ac.createPeriodicWave(new Float32Array(24), Float32Array.from({ length: 24 }, (_, n) => n ? 2 / (n * Math.PI) * Math.sin(n * Math.PI * .25) : 0)); // a quarter pulse, the lead of many an old console
    noise = ac.createBuffer(1, ac.sampleRate * 2.5, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function start() {
    if (ac) return; wire(new AudioContext()); out.gain.value = 0;
    // Wind: filtered noise that swells and falls.
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let v = 0; for (let i = 0; i < len; i++) { v = v * .97 + (Math.random() * 2 - 1) * .03; d[i] = v * 6 * Math.min(1, i / 4000, (len - i) / 4000); }
    const src = ac.createBufferSource(), band = ac.createBiquadFilter(), lfo = ac.createOscillator(), amt = ac.createGain(); src.buffer = buf; src.loop = true; band.type = 'bandpass'; band.frequency.value = 420; band.Q.value = .8; lfo.frequency.value = .09; amt.gain.value = 210; lfo.connect(amt).connect(band.frequency); wind = ac.createGain(); wind.gain.value = 0; src.connect(band).connect(wind).connect(ac.destination); src.start(); lfo.start();
  }
  const ask = (m, o = {}) => { want = { m: Math.min(m, 2), boss: o.boss || 0, low: o.low ? 1 : 0, crowd: o.crowd ? 1 : 0 }; };
  return {
    // Browsers only allow sound after a click, so call this from one.
    set(v) {
      on = v; try { if (v) { start(); ac.resume(); out.gain.setTargetAtTime(loud * 1.3, ac.currentTime, .4); if (!timer) { timer = setInterval(tick, 100); told(SONGS[song].n); } } else { clearInterval(timer); timer = 0; if (out) out.gain.setTargetAtTime(0, ac.currentTime, .15); } } catch { }
    },
    // The player's own volume, 0 to 1.
    loud(v) { loud = Math.max(0, Math.min(1, v)); if (on && out) out.gain.setTargetAtTime(loud * 1.3, ac.currentTime, .1); },
    // How hard the wind blows, 0 to 1.
    wind(v) { try { if (v) { start(); ac.resume(); } if (wind) wind.gain.setTargetAtTime(v * .16, ac.currentTime, 1.5); breeze = v > 0; } catch { } },
    next, first(k) { song = k % FIRST; step = 0; }, onsong(f) { told = f; }, songs: SONGS.map(s => s.n), all: SONGS,
    // m: 0 building, 1 creeps about, 2 a boss. boss: which creep it is. low: few lives left. crowd: a great many creeps.
    mood: ask,
    // For checks: a song into a buffer. plan: [second, mood, options] in order.
    async render(k, secs, plan) { const c = new OfflineAudioContext(1, secs * 32000, 32000); wire(c); out.gain.value = loud * 1.3; song = k; now = { m: 0 }; hit = 0; let t = .05, i = +(plan[0][3] || 0); while (t < secs - .5) { for (const p of plan) if (p[0] <= t) ask(p[1], p[2]); play(i++, t); t += 15 / tempo(SONGS[song]); } return c.startRendering(); },
    get state() { return { on, step, song: SONGS[song].n, breeze, mood: now, ctx: ac && ac.state }; }
  };
})();
