// The score is generated as you play: a slow winter tune at rest, drums while creeps are on the map, heavier on boss levels.
const Music = (() => {
  let ac, out, timer, step = 0, when = 0, mood = 0, on = false;
  const BPM = 80, S16 = 60 / BPM / 4, hz = m => 440 * 2 ** ((m - 69) / 12);
  // Eight bars in D minor: chord notes, bass first (MIDI numbers).
  const BARS = [[38, 57, 62, 65], [38, 57, 62, 65], [34, 58, 62, 65], [34, 58, 62, 65], [41, 57, 60, 65], [36, 55, 60, 64], [43, 58, 62, 67], [45, 57, 61, 64]];
  const TUNE = [[74, , , , 77, , 76, , 74, , , , 69, , , ,], [72, , 74, , , , , , 69, , , , , , , ,], [70, , , , 74, , 77, , 81, , , , 79, , 77, ,], [77, , , , 74, , , , , , , , , , , ,], [81, , , , 79, , 77, , 72, , , , 77, , , ,], [76, , , , 72, , , , 67, , , , , , , ,], [70, , 72, , 74, , , , 79, , , , 77, , 74, ,], [73, , , , 76, , , , 81, , , , , , , ,]];
  function note(f, t, d, v, type = 'triangle', a = .01) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05);
  }
  function drum(t, v, f = 95) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(38, t + .18); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .32); o.connect(g).connect(out); o.start(t); o.stop(t + .4); }
  function play(i, t) {
    const pass = Math.floor(i / 128), bar = Math.floor(i / 16) % 8, s = i % 16, ch = BARS[bar];
    if (s === 0) { for (const n of ch.slice(1)) note(hz(n), t, S16 * 17, .035, 'triangle', .9); note(hz(ch[0]), t, S16 * 15, .11, 'sine', .08); if (mood === 2) note(hz(ch[0] - 0) * 1.005, t, S16 * 15, .028, 'sawtooth', .3); }
    if (s % 2 === 0 && (pass % 2 || mood)) note(hz(ch[1 + [0, 1, 2, 1][(s / 2) % 4]] + 12), t, .5, .018);
    // The tune rests every third time round so it does not wear thin.
    const m = TUNE[bar][s]; if (m && pass % 3 !== 2) { note(hz(m), t, 1.5, .055); note(hz(m) * 2, t, .5, .012, 'sine'); }
    if (mood === 1 && (s === 0 || s === 10)) drum(t, .2); if (mood === 2 && [0, 3, 6, 8, 11, 14].includes(s)) drum(t, s % 8 ? .17 : .3, s % 8 ? 120 : 95);
  }
  function tick() { if (when < ac.currentTime) when = ac.currentTime + .08; while (when < ac.currentTime + .35) { play(step++, when); when += S16; } }
  return {
    // Browsers only allow sound after a click, so call this from one.
    set(v) {
      on = v; if (!v) { clearInterval(timer); timer = 0; if (out) out.gain.setTargetAtTime(0, ac.currentTime, .15); return; }
      try {
        if (!ac) { ac = new AudioContext(); out = ac.createGain(); const lp = ac.createBiquadFilter(), echo = ac.createDelay(1), fb = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 2600; echo.delayTime.value = S16 * 3; fb.gain.value = .32; out.connect(lp).connect(ac.destination); lp.connect(echo).connect(fb).connect(echo); fb.connect(ac.destination); }
        ac.resume(); out.gain.setTargetAtTime(.8, ac.currentTime, .4); if (!timer) timer = setInterval(tick, 100);
      } catch { }
    },
    mood(m) { mood = m; },
    get state() { return { on, step, ctx: ac && ac.state }; }
  };
})();
