// War drums. Every piece is a recording made ahead (music/*.mp3, written and played by tools/music/score.py) that loops without a
// seam. Which one is heard follows the match: a lute while you build, drums, low strings and horns when creeps are about, a theme
// for each boss, one ending for a win and one for a loss. Pieces change on the beat. Left alone, the music also falls silent at times.
const Music = (() => {
  // When a recording changes, raise the number after ?m= in fetched().
  // len: seconds of the loop, bar: seconds of a bar. Each file holds a quarter second of the loop again before and after it.
  const SONGS = [
    { n: 'The Long Watch', k: 'watch', bar: 2.4, b: 38.4, w: 57.6 },
    { n: 'Hold the Gate', k: 'gate', bar: 2.608696, b: 41.73913, w: 62.608696 },
    { n: 'Iron Road', k: 'road', bar: 2.222222, b: 35.555556, w: 53.333333 },
    { n: 'Ember Hill', k: 'ember', bar: 2.857143, b: 45.714286, w: 68.571429 },
    { n: 'Drums in the Valley', k: 'drum', bar: 2.307692, b: 36.923077, w: 55.384615 }];
  const BOSS = { 8: { n: 'The Stone Golem', k: 'golem', bar: 2.727273, w: 43.636364 }, 10: { n: 'Bone Colossus', k: 'colossus', bar: 1.818182, w: 29.090909 }, 11: { n: 'Rime Troll', k: 'troll', bar: 1.956522, w: 31.304348 }, 9: { n: 'The Winter King', k: 'king', bar: 2.4, w: 38.4 } }; // by creep
  const PAD = .25, LOUD = .6, HOME = ((document.currentScript || {}).src || '').replace(/[^/]*$/, '').replace(/old\/[^/]+\/$/, '') + 'music/'; // an old version under old/ uses the same files
  let ac, out, wind, timer, loud = .5, on = false, breeze = false, told = () => { }, said = '';
  let song = 0, since = 0, cur = null, pulse = 0, rest = 0, over = 0, hush = 0, skip = false; // cur: the piece being played. rest, hush: silent until then
  let want = { m: 0, low: 0, over: 0 }, m = 0, lower = 0, boss = 8; // want: what the match asks for. m: what is being played
  const left = {}, raw = {}, ready = {};
  const fetched = k => raw[k] ||= fetch(HOME + k + '.mp3?m=1').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { setTimeout(() => delete raw[k], 15000); });
  // Sound takes far more room unpacked, so only the last few pieces stay that way.
  function load(k) {
    const r = ready[k]; if (r) { r.at = ac.currentTime; return r.b; }
    const e = ready[k] = { at: ac.currentTime, b: null }; fetched(k).then(a => a ? ac.decodeAudioData(a.slice(0)) : Promise.reject()).then(b => e.b = b).catch(() => { setTimeout(() => delete ready[k], 5000); });
    const all = Object.keys(ready); if (all.length > 4) { const old = all.filter(x => x !== k && !(cur && cur.k === x)).sort((a, b) => ready[a].at - ready[b].at)[0]; delete ready[old]; }
    return null;
  }
  const spot = c => (((ac.currentTime - c.t0) % c.len) + c.len) % c.len;
  function stop(t, fade) { if (!cur) return; const c = cur; cur = null; left[c.k] = (((t - c.t0) % c.len) + c.len) % c.len; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, fade); try { c.s.stop(t + fade * 7); } catch { } }
  function begin(k, b, o, t, rise, from, once) {
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (!once) { s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + o.len; }
    g.gain.setValueAtTime(rise > .1 ? 0 : 1, t); if (rise > .1) g.gain.linearRampToValueAtTime(1, t + rise); s.connect(g).connect(out); s.start(t, once ? 0 : PAD + from);
    cur = { k, s, g, t0: t - from, len: o.len, bar: o.bar, once };
  }
  function goal() { // the piece the match asks for
    const b = m > 1 ? BOSS[boss] || BOSS[8] : null, s = SONGS[song]; return b ? { n: b.n, k: b.k, bar: b.bar, len: b.w } : m ? { n: s.n, k: s.k + '-wave', bar: s.bar, len: s.w } : { n: s.n, k: s.k + '-build', bar: s.bar, len: s.b };
  }
  // The songs come in a different order every time, and none comes back before all the others have played.
  let deck = []; const draw = () => { if (!deck.length) { deck = SONGS.map((_, i) => i).filter(i => i !== song); for (let i = deck.length; i--;) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } } return deck.pop(); };
  function change() { song = draw(); since = ac ? ac.currentTime : 0; rest = 0; }
  function thud(t, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + .12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .4); o.connect(g).connect(out); o.start(t); o.stop(t + .45); }
  function tick() {
    const t = ac.currentTime;
    if (want.over !== over) { over = want.over; if (over) { hush = t + 30; stop(t, .25); m = 0; } else hush = 0; }
    if (over && hush > t) { const k = over > 0 ? 'won' : 'lost'; if (!cur && hush - t > 24) { const b = load(k); if (b) { begin(k, b, { len: 99, bar: 2 }, t + .05, 0, 0, true); hush = t + 20; } } return; }
    // Up at once, down only after a few quiet seconds: between two groups of creeps the field is often empty for a moment.
    if (want.m >= m) { if (want.m > m) { m = want.m; rest = 0; } lower = 0; } else if (!lower) lower = t; else if (t - lower > (m > 1 ? 1.5 : 4)) { m = want.m; lower = 0; }
    if (!since) since = t;
    if (m < 2 && t - since > 200 && cur && spot(cur) % (cur.bar * 8) < .3) change(); // long enough
    if (!m) { // a while without creeps: let the song end, a stretch of wind only, then another one
      if (rest) { if (t < rest) return; change(); } else if (cur && cur.k.endsWith('-build') && t - cur.from > cur.len + cur.bar * 4) { rest = t + 22; stop(t, 1.6); return; }
    }
    const o = goal(), b = load(o.k); if (m < 2) load(SONGS[song].k + (m ? '-build' : '-wave')); // the other half stands ready
    if (cur && cur.k !== o.k && !cur.once && b) { // on the next beat going up, on the next bar going down
      const up = skip || m > (cur.k.endsWith('-build') ? 0 : cur.k.endsWith('-wave') ? 1 : 2), q = up ? cur.bar / 4 : cur.bar, at = t + .06 + (q - ((t + .06 - cur.t0) % q + q) % q) % q; if (at - t > .25) return; skip = false;
      const was = cur; stop(at, m ? .22 : 1.1); enter(o, b, at, m ? 0 : 1.4, was);
    } else if (!cur && b) enter(o, b, t + .08, m ? 0 : 1.5);
    else if (cur && cur.once) stop(t, .4);
    if (cur && want.low && m === 1) { const q = cur.bar / 2; if (pulse < t) pulse = cur.t0 + Math.ceil((t + .05 - cur.t0) / q) * q; if (pulse < t + .3) { thud(pulse, .3); thud(pulse + .24, .2); pulse += q; } } // few lives left: a heart under the drums
  }
  function enter(o, b, at, rise) {
    let from = 0; if (left[o.k] && m < 2) { const part = o.bar * (m ? 8 : 4); from = Math.ceil(left[o.k] / part - .01) * part; if (from > o.len - .1 || m && from > o.bar * 15) from = 0; } // go on where it stopped, at the start of a part
    begin(o.k, b, o, at, rise, from); cur.from = at; if (said !== o.n) told(said = o.n);
  }
  function start() {
    if (ac) return; ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    // Wind: filtered noise that swells and falls.
    const len = ac.sampleRate * 4, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let v = 0; for (let i = 0; i < len; i++) { v = v * .97 + (Math.random() * 2 - 1) * .03; d[i] = v * 6 * Math.min(1, i / 4000, (len - i) / 4000); }
    const src = ac.createBufferSource(), band = ac.createBiquadFilter(), lfo = ac.createOscillator(), amt = ac.createGain(); src.buffer = buf; src.loop = true; band.type = 'bandpass'; band.frequency.value = 420; band.Q.value = .8; lfo.frequency.value = .09; amt.gain.value = 210; lfo.connect(amt).connect(band.frequency); wind = ac.createGain(); wind.gain.value = 0; src.connect(band).connect(wind).connect(ac.destination); src.start(); lfo.start();
  }
  let early = false; // once music is on, the bosses and endings are fetched too, one after the other, so that none comes late
  const ahead = async () => { if (early) return; early = true; for (const k of ['golem', 'won', 'lost', 'colossus', 'troll', 'king']) await fetched(k); };
  return {
    // Browsers only allow sound after a click, so call this from one.
    set(v) {
      on = v; try { if (v) { start(); ac.resume(); out.gain.setTargetAtTime(loud * LOUD, ac.currentTime, .4); if (!timer) { timer = setInterval(tick, 100); tick(); setTimeout(ahead, 6000); } } else { clearInterval(timer); timer = 0; if (out) { out.gain.setTargetAtTime(0, ac.currentTime, .15); stop(ac.currentTime, .3); } } } catch { }
    },
    // The player's own volume, 0 to 1.
    loud(v) { loud = Math.max(0, Math.min(1, v)); if (on && out) out.gain.setTargetAtTime(loud * LOUD, ac.currentTime, .1); },
    // How hard the wind blows, 0 to 1.
    wind(v) { try { if (v) { start(); ac.resume(); } if (wind) wind.gain.setTargetAtTime(v * .16, ac.currentTime, 1.5); breeze = v > 0; } catch { } },
    // Another song. gap: only if this one has had that many seconds.
    next(gap) { if (gap && (!ac || !on || m > 1 || ac.currentTime - since < gap)) return; change(); skip = !gap; },
    first(k) { song = k % SONGS.length; }, onsong(f) { told = f; }, songs: SONGS.map(s => s.n),
    // v: 0 building, 1 creeps about, 2 a boss. boss: which creep it is. low: few lives left. over: 1 won, -1 lost, 0 still playing.
    mood(v, o = {}) { want = { m: Math.min(v, 2), low: o.low ? 1 : 0, over: o.over || 0 }; if (v > 1) boss = o.boss; },
    get state() { return { on, song: SONGS[song].n, playing: cur && cur.k, at: cur && spot(cur), breeze, mood: m, rest: !!rest, ctx: ac && ac.state }; }
  };
})();
