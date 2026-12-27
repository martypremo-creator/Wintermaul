// The score is generated as you play. Each song has its own key, pulse and instruments; the last two are kept for bosses.
// Notes are scale degrees: 0 is the key note, 7 the octave. In a tune, '.' is a rest and '-' holds the note before it.
const Music = (() => {
  let ac, out, wind, timer, song = 0, step = 0, when = 0, mood = 0, on = false, breeze = false, told = () => { };
  const MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], MAJOR = [0, 2, 4, 5, 7, 9, 11], LYDIAN = [0, 2, 4, 6, 7, 9, 11], PHRYG = [0, 1, 3, 5, 7, 8, 10], HARM = [0, 2, 3, 5, 7, 8, 11], MIXO = [0, 2, 4, 5, 7, 9, 10];
  // beats: eighths in a bar. chords: one root per bar. lead, pad, bass: instruments. drum: which eighths are struck when creeps are about.
  const SONGS = [
    { n: 'First Snow', key: 50, scale: MINOR, bpm: 80, beats: 8, chords: [0, 0, 5, 5, 2, 6, 3, 4], lead: 'pluck', pad: 1, arp: 1, drum: [0, 5], tune: ['7-9876-4', '6-7-4---', '5-7-9-b-', 'a-9-7---', 'b-a-9-6-', '8-6-4---', '5678a-9-', '8-b-----'] },
    { n: 'Lantern Road', key: 55, scale: MAJOR, bpm: 104, beats: 6, chords: [0, 3, 0, 4, 5, 3, 1, 4, 0, 3, 5, 2, 3, 0, 4, 0], lead: 'pluck', pad: 1, arp: 2, drum: [0, 3], tune: ['4-7-87', '9-8-7-', '7-4-2-', '4-----', '5-7-98', '7-5-3-', '5-4-3-', '4-----', '4-7-87', 'a-9-8-', '9-7-5-', '6---4-', '5-7-9-', '7-4-2-', '6-7-8-', '7-----'] },
    { n: 'The Long Dark', key: 52, scale: MINOR, bpm: 58, beats: 8, chords: [0, 5, 3, 0, 5, 6, 4, 0], lead: 'bell', pad: 2, arp: 0, drum: [0], tune: ['7-----4-', '........', '5---7---', '4-------', '9-----8-', '6-------', '8-7-6---', '........'] },
    { n: 'Hammer and Pine', key: 57, scale: DORIAN, bpm: 132, beats: 6, chords: [0, 0, 3, 3, 0, 6, 3, 0], lead: 'fiddle', pad: 0, arp: 2, drum: [0, 2, 3, 5], tune: ['7879b9', '7-4-4-', '5789a8', 'a-8-7-', '7879b9', '8-6-45', '678986', '7---4-'] },
    { n: 'Aurora', key: 60, scale: LYDIAN, bpm: 72, beats: 8, chords: [0, 1, 5, 4, 0, 1, 3, 4], lead: 'glass', pad: 2, arp: 3, drum: [0, 4], tune: ['9---b---', 'a-----8-', '7---9---', '8-------', 'b---d---', 'c---a---', '9-8-7---', '8-------'] },
    { n: 'Wolves at the Gate', key: 50, scale: PHRYG, bpm: 116, beats: 8, chords: [0, 0, 1, 0, 5, 3, 1, 0], lead: 'horn', pad: 1, arp: 1, drum: [0, 3, 6], tune: ['7--8--7-', '4---5-4-', '8--9--8-', '7-------', '9--a--9-', '7---5---', '8-7-5-4-', '7-------'] },
    { n: 'Sleigh Bells', key: 57, scale: MAJOR, bpm: 144, beats: 8, chords: [0, 3, 4, 0, 5, 3, 4, 0], lead: 'marimba', pad: 1, arp: 1, drum: [0, 3, 4, 6], tune: ['7-9-b-97', 'a-c-a-75', '8-b-8-64', '7-9-7---', '9-7-9-c-', 'a-7-a-c-', 'b-8-6-8-', '7-------'] },
    { n: 'Smoke over the Pass', key: 52, scale: HARM, bpm: 88, beats: 6, chords: [0, 0, 3, 0, 4, 4, 0, 0], lead: 'fiddle', pad: 1, arp: 0, drum: [0, 3, 5], tune: ['7-9-b-', 'b-a987', 'a-c-a-', '9-8-7-', '8-b-8-', '6-8-4-', '7-9-87', '7-----'] },
    { n: 'Cold Harbor', key: 55, scale: MIXO, bpm: 96, beats: 8, chords: [0, 6, 3, 0, 0, 6, 3, 4], lead: 'flute', pad: 2, arp: 1, drum: [0, 4, 7], tune: ['7--8--9-', 'a-8-6---', 'a--9--7-', '7-------', 'b--a--9-', '8-a-6---', '7-5-3-5-', '4---6-8-'] },
    { n: 'Midwinter Dance', key: 50, scale: DORIAN, bpm: 152, beats: 6, chords: [0, 6, 0, 4, 0, 6, 4, 0], lead: 'marimba', pad: 0, arp: 2, drum: [0, 2, 3], tune: ['7-97b9', 'a-86-8', '9-b-97', '8-6-4-', 'b-b9b9', 'a-a8a8', '8b8686', '7---7-'] },
    { n: 'Under the Ice', key: 57, scale: MINOR, bpm: 66, beats: 8, chords: [0, 3, 5, 6, 0, 3, 4, 0], lead: 'flute', pad: 2, arp: 3, drum: [0, 6], tune: ['b-----9-', 'a---c---', '9---7---', '8-------', '7-9-b---', 'a---7---', '8---6---', '7-------'] },
    { n: 'Drums of the North', key: 48, scale: MINOR, bpm: 126, beats: 8, chords: [0, 0, 6, 6, 5, 5, 6, 0], lead: 'horn', pad: 1, arp: 0, drum: [0, 2, 3, 4, 6, 7], tune: ['7-7-4-7-', '9-9-7---', '8-8-6-8-', 'a---8---', '9-9-7-5-', '7---9---', '8-a-d-a-', 'b---7---'] },
    { n: 'Stone on Stone', key: 45, scale: PHRYG, bpm: 92, beats: 8, chords: [0, 1, 0, 1, 3, 1, 0, 0], lead: 'horn', pad: 3, arp: 0, drum: [0, 2, 4, 5], boss: 1, tune: ['7---b---', 'a---8---', '7-7-9---', '8-------', 'a---c---', 'a-8-5---', '9-8-7-4-', '7-------'] },
    { n: 'The Winter King', key: 48, scale: MINOR, bpm: 100, beats: 8, chords: [0, 0, 5, 6, 0, 0, 3, 4], lead: 'horn', pad: 3, arp: 1, drum: [0, 1, 3, 4, 6], boss: 1, tune: ['7---7-9-', '8---4---', '9---9-c-', 'b---8---', '7-9-b-e-', 'd---b---', 'a-9-8-7-', '6---8---'] }];
  const KING = SONGS.length - 1, BOSS = KING - 1, hz = m => 440 * 2 ** ((m - 69) / 12), pitch = (s, d) => s.key + 12 * Math.floor(d / 7) + s.scale[((d % 7) + 7) % 7];

  function tone(f, t, d, v, type = 'triangle', a = .01, bend = 0) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    if (bend) { const l = ac.createOscillator(), k = ac.createGain(); l.frequency.value = 5.2; k.gain.value = f * bend; l.connect(k).connect(o.frequency); l.start(t + .15); l.stop(t + d + .05); }
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05);
  }
  const VOICE = {
    pluck: (f, t, d) => { tone(f, t, Math.max(.7, d * 1.3), .06); tone(f * 2, t, .4, .014, 'sine'); },
    bell: (f, t, d) => { tone(f, t, d + 1.8, .05, 'sine'); tone(f * 2.76, t, 1.1, .012, 'sine'); tone(f * 5.4, t, .35, .004, 'sine'); },
    glass: (f, t, d) => { tone(f, t, d + 1.2, .038, 'sine', .06); tone(f * 2, t + .03, d + .8, .014, 'triangle', .05); },
    fiddle: (f, t, d) => { tone(f, t, Math.max(.22, d), .022, 'sawtooth', .04, .006); tone(f, t, Math.max(.22, d), .03, 'triangle', .03, .006); },
    marimba: (f, t, d) => { tone(f, t, .5, .075, 'sine', .004); tone(f * 4, t, .12, .02, 'sine', .003); tone(f / 2, t, .3, .02, 'triangle', .004); },
    flute: (f, t, d) => { tone(f, t, d + .15, .05, 'sine', .07, .004); tone(f * 2, t, d, .009, 'triangle', .09, .004); },
    horn: (f, t, d) => { tone(f / 2, t, d + .25, .034, 'sawtooth', .07, .003); tone(f, t, d + .2, .034, 'triangle', .06, .003); }
  };
  function drum(t, v, f = 95) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(38, t + .18); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .32); o.connect(g).connect(out); o.start(t); o.stop(t + .4); }

  function play(i, t) {
    const s = SONGS[song], e = 30 / s.bpm, n = s.tune.length, bar = Math.floor(i / s.beats) % n, pass = Math.floor(i / s.beats / n), b = i % s.beats, root = s.chords[bar], chord = [root, root + 2, root + 4], len = e * s.beats;
    if (b === 0) {
      if (s.pad) for (const d of chord) { tone(hz(pitch(s, d)), t, len * 1.08, .03, 'triangle', len * .3); if (s.pad > 1) tone(hz(pitch(s, d)) * 1.004, t, len * 1.08, s.pad > 2 ? .016 : .009, 'sawtooth', len * .35); }
      tone(hz(pitch(s, root) - 12), t, len * .95, .1, 'sine', .05);
    }
    // The accompaniment joins on the second time round, or as soon as there is a fight.
    if (s.arp && (pass % 2 || mood)) { const order = [[0, 1, 2, 1], [0, 2, 1], [0, 1, 2, 3, 2, 1]][s.arp - 1], d = order[b % order.length]; tone(hz(pitch(s, d === 3 ? root + 7 : chord[d]) + 12), t, .45, .016, s.arp === 3 ? 'sine' : 'triangle'); }
    // The tune rests on the third time round, and comes back an octave up on the fourth.
    const ch = s.tune[bar][b]; if (ch !== '.' && ch !== '-' && pass % 4 !== 2) { let h = 1; while (s.tune[bar][b + h] === '-') h++; const d = parseInt(ch, 16); VOICE[s.lead](hz(pitch(s, d) + (pass % 4 === 3 && s.key < 56 ? 12 : 0)), t, h * e); }
    if (mood && s.drum.includes(b)) drum(t, b ? .15 : .27, b ? 120 : 92);
  }
  const length = s => s.beats * s.tune.length * (s.tune.length > 8 ? 3 : 4);
  function change(k) { song = k; step = 0; since = ac ? ac.currentTime : 0; when = Math.max(when, ac ? ac.currentTime + .5 : 0); told(SONGS[k].n); }
  // The songs come in a different order every time, and none comes back before all the others have played.
  let deck = [], since = 0; const draw = () => { if (!deck.length) { deck = SONGS.map((_, i) => i).filter(i => i < BOSS && i !== song); for (let i = deck.length; i--;) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } } return deck.pop(); };
  function next(gap) { if (gap && (!ac || !on || SONGS[song].boss || ac.currentTime - since < gap)) return; change(draw()); } // gap: seconds the song must have had
  function tick() {
    if (when < ac.currentTime) when = ac.currentTime + .08;
    if (mood > 1 && song !== (mood === 3 ? KING : BOSS)) change(mood === 3 ? KING : BOSS); else if (mood < 2 && SONGS[song].boss && step % SONGS[song].beats === 0) change(draw());
    else if (mood < 2 && step >= length(SONGS[song])) change(draw());
    while (when < ac.currentTime + .35) { play(step++, when); when += 30 / SONGS[song].bpm; }
  }
  function start() {
    if (ac) return; ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0;
    const lp = ac.createBiquadFilter(), echo = ac.createDelay(1), fb = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 2800; echo.delayTime.value = .42; fb.gain.value = .32; out.connect(lp).connect(ac.destination); lp.connect(echo).connect(fb).connect(echo); fb.connect(ac.destination);
    // Wind: filtered noise that swells and falls.
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let v = 0; for (let i = 0; i < len; i++) { v = v * .97 + (Math.random() * 2 - 1) * .03; d[i] = v * 6 * Math.min(1, i / 4000, (len - i) / 4000); }
    const src = ac.createBufferSource(), band = ac.createBiquadFilter(), lfo = ac.createOscillator(), amt = ac.createGain(); src.buffer = buf; src.loop = true; band.type = 'bandpass'; band.frequency.value = 420; band.Q.value = .8; lfo.frequency.value = .09; amt.gain.value = 210; lfo.connect(amt).connect(band.frequency); wind = ac.createGain(); wind.gain.value = 0; src.connect(band).connect(wind).connect(ac.destination); src.start(); lfo.start();
  }
  return {
    // Browsers only allow sound after a click, so call this from one.
    set(v) {
      on = v; try { if (v) { start(); ac.resume(); out.gain.setTargetAtTime(.8, ac.currentTime, .4); if (!timer) { timer = setInterval(tick, 100); told(SONGS[song].n); } } else { clearInterval(timer); timer = 0; if (out) out.gain.setTargetAtTime(0, ac.currentTime, .15); } } catch { }
    },
    // How hard the wind blows, 0 to 1.
    wind(v) { try { if (v) { start(); ac.resume(); } if (wind) wind.gain.setTargetAtTime(v * .16, ac.currentTime, 1.5); breeze = v > 0; } catch { } },
    next, mood(m) { mood = m; }, first(k) { song = k % BOSS; step = 0; }, onsong(f) { told = f; }, songs: SONGS.map(s => s.n),
    get state() { return { on, step, song: SONGS[song].n, breeze, ctx: ac && ac.state }; }
  };
})();
