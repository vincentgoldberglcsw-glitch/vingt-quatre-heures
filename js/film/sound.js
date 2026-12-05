// The film's sound, all synthesised: an original dreamy French waltz (accordion, celesta, strings, bass, brushes in a
// long room) set against live engine voices that follow the cars on screen, plus radio static, crowd, fire, switches and heart.
export function makeSound(T) {   // T: the film's cue times
  let ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + .08, hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.release.value = .2;
  const out = ac.createGain(); out.gain.value = .8; comp.connect(out); out.connect(ac.destination);
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const ir = ac.createBuffer(2, ac.sampleRate * 3.2, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
  const music = ac.createGain(), room = ac.createConvolver(), wet = ac.createGain(), send = ac.createGain(); room.buffer = ir; wet.gain.value = .62; music.connect(comp); music.connect(send); send.connect(room); room.connect(wet); wet.connect(comp);
  // a slow wavering copy: the soft swim of an old record
  { const d = ac.createDelay(.05), l = ac.createOscillator(), a = ac.createGain(), g = ac.createGain(); d.delayTime.value = .019; l.frequency.value = .45; a.gain.value = .0032; l.connect(a); a.connect(d.delayTime); g.gain.value = .45; music.connect(d); d.connect(g); g.connect(comp); g.connect(send); l.start(); }
  const env = (t, dur, vol, a, r, dest) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t0 + t); g.gain.linearRampToValueAtTime(vol, t0 + t + a); g.gain.setValueAtTime(vol, t0 + t + Math.max(a, dur - r)); g.gain.linearRampToValueAtTime(0, t0 + t + Math.max(a + .01, dur)); g.connect(dest); return g; };
  const osc = (t, dur, vol, type, f, o = {}) => { const s = ac.createOscillator(); s.type = type; s.frequency.setValueAtTime(f, t0 + t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t0 + t + dur); if (o.det) s.detune.value = o.det; let n = s;
    if (o.vib) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = 5.4; a.gain.setValueAtTime(0, t0 + t); a.gain.linearRampToValueAtTime(o.vib, t0 + t + Math.min(dur, .5)); l.connect(a); a.connect(s.detune); l.start(t0 + t); l.stop(t0 + t + dur + .1); }
    if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; n.connect(f2); n = f2; }
    if (o.decay) { const g = ac.createGain(); g.gain.setValueAtTime(vol, t0 + t); g.gain.exponentialRampToValueAtTime(.0005, t0 + t + dur); n.connect(g); g.connect(o.dest || music); } else n.connect(env(t, dur, vol, o.a ?? .02, o.r ?? .12, o.dest || music));
    s.start(t0 + t); s.stop(t0 + t + dur + .05); };
  const noise = (t, dur, vol, type, f, o = {}) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0 + t); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t0 + t + dur); fl.Q.value = o.q ?? .7; s.connect(fl); fl.connect(env(t, dur, vol, o.a ?? .05, o.r ?? .2, o.dest || comp)); s.start(t0 + t, Math.random()); s.stop(t0 + t + dur + .05); };

  // ---- the waltz (original): it comes in when the radio's static clears (A7), dies with the crash, returns on the grid
  const BEAT = .6, BAR = BEAT * 3;
  const CH = { F: [41, 57, 60, 64, 67], Dm: [38, 53, 57, 60, 64], Bb: [46, 57, 62, 64, 65], C: [36, 58, 62, 65, 69], Am: [45, 55, 60, 64, 67], Ab: [44, 56, 59, 62, 65], Gm: [43, 58, 62, 65, 69], C9: [36, 58, 62, 64, 70] };
  const PROG = ['F', 'F', 'Dm', 'Dm', 'Bb', 'Bb', 'C', 'C', 'Am', 'Ab', 'Gm', 'C9', 'F', 'Dm', 'Bb', 'C'];
  const MEL = [[], [[0, 1, 72], [1, 1, 76], [2, 1, 79]], [[0, 2.5, 81], [2.5, .5, 79]], [[0, 1, 77], [1, 2, 76]], [[0, .5, 74], [.5, .5, 76], [1, 1, 77], [2, 1, 81]], [[0, 3, 76]], [[0, 1, 74], [1, 1, 70], [2, 1, 74]], [[0, 2, 77], [2, 1, 76]],
    [[0, 1, 76], [1, 1, 79], [2, 1, 84]], [[0, 2, 83], [2, 1, 80]], [[0, 1, 82], [1, 2, 81]], [[0, .5, 79], [.5, .5, 77], [1, 2, 76]], [[0, 3, 81]], [[0, 1.5, 77], [1.5, 1.5, 74]], [[0, 3, 76]], [[0, 3, 74]]];
  const pad = (t, d, notes, v) => { for (const m of notes) for (const det of [-8, 7]) osc(t, d, v, 'sawtooth', hz(m), { det, lp: 950, a: Math.min(.7, d * .4), r: Math.min(.8, d * .4) }); };
  const bell = (t, m, v) => { osc(t, 1.7, v, 'sine', hz(m), { decay: 1 }); osc(t, .6, v * .28, 'sine', hz(m) * 3.01, { decay: 1 }); osc(t, .25, v * .16, 'sine', hz(m) * 5.4, { decay: 1 }); };
  const squeeze = (t, d, m, v) => { for (const det of [-11, 10]) osc(t, d, v, 'sawtooth', hz(m), { det, lp: 2100, a: .08, r: .16, vib: 9 }); osc(t, d, v * .55, 'square', hz(m - 12), { lp: 1300, a: .1, r: .16, vib: 7 }); };
  const waltz = (from, to, first, soft) => {
    for (let n = 0, t = from; t < to - .2; n++, t += BAR) {
      const b = (first + n) % PROG.length, c = CH[PROG[b]], d = Math.min(BAR, to - t);
      pad(t, Math.min(d + .35, to - t), c.slice(1), .009);
      osc(t, Math.min(BEAT * 1.7, d), .11, 'triangle', hz(c[0]), { decay: 1 }); if (d > BEAT * 2.5) osc(t + BEAT * 2, BEAT * .9, .045, 'triangle', hz(c[0] + 7), { decay: 1 });
      const arp = [c[1], c[2], c[3], c[4], c[3], c[2]];
      for (let k = 0; k < 6; k++) if (t + k * BEAT / 2 < to - .3) bell(t + k * BEAT / 2, arp[k] + 12, soft ? .026 : .017);
      for (const k of [1, 2]) if (t + k * BEAT < to - .2) noise(t + k * BEAT, .16, .016, 'highpass', 5200, { a: .03, r: .1, dest: music });
      for (const [at, l, m] of MEL[b]) { const s = t + at * BEAT; if (s >= to - .4) continue; if (soft) bell(s, m + 12, .06); else squeeze(s, Math.min(l * BEAT * .97, to - s), m, b > 7 ? .028 : .024); }
    }
  };
  // the road: a low, grey morning under the engine, and a few slow high notes
  pad(.3, T.radio, [53, 57, 64], .006); [[1.2, 81], [4.6, 76], [8.4, 79], [12.9, 72], [17.6, 77]].forEach(([t, m]) => bell(t, m + 12, .03));
  noise(0, T.radio, .035, 'lowpass', 520, { a: 1.5, r: .4 });
  // the van coughing out its black smoke
  noise(T.van + .5, 3.2, .4, 'lowpass', 190, { to: 80, a: .05, r: 2 }); for (let k = 0; k < 9; k++) noise(T.van + .6 + k * .23 + Math.random() * .08, .11, .5 - k * .04, 'lowpass', 240, { a: .004, r: .08 });
  // the old man draws on his cigarette
  noise(T.cab + 1.6, 1.1, .05, 'bandpass', 2600, { to: 1600, q: 1.4, a: .5, r: .35 }); noise(T.cab + 3.1, 1.2, .035, 'bandpass', 900, { to: 600, q: .8, a: .15, r: .7 });
  // the radio: static and whistles as the knob turns (A6), clearing into the music and a far-off announcer (A7)
  const tune = T.radio + .2, clear = T.music;
  noise(tune, clear - tune + 1.1, .17, 'bandpass', 900, { to: 3900, q: 2, a: .05, r: 1.2 });
  for (let t = tune + .3; t < clear; t += .55 + Math.random() * .35) { osc(t, .45, .04, 'sine', 600 + Math.random() * 2200, { to: 300 + Math.random() * 2400, dest: comp }); noise(t + .2, .12, .2, 'highpass', 2600, { a: .002, r: .08 }); }
  const talk = (a, b, v) => { for (let t = a; t < b; t += .13 + Math.random() * .2) noise(t, .08 + Math.random() * .16, v, 'bandpass', 380 + Math.random() * 1100, { q: 7, a: .02, r: .07 }); };
  talk(clear - .4, clear + 3.2, .09);
  waltz(clear, T.set, 0);
  // the circuit: the crowd and the public address, the cars rolled on their wheels
  noise(T.grid, T.fire - T.grid, .06, 'bandpass', 750, { to: 950, q: .55, a: .8, r: .05 }); talk(T.grid + .5, T.set, .03);
  noise(T.set - .1, T.fire - T.set, .05, 'bandpass', 1800, { to: 2400, q: 3, a: .05, r: .1 }); osc(T.set + .2, 1.8, .025, 'sine', 1900, { to: 700, dest: comp }); talk(T.set + .8, T.fire, .075);
  // the flash of fire, then nothing
  noise(T.fire, 2.0, .75, 'lowpass', 1500, { to: 110, a: .01, r: .5 }); osc(T.fire, 1.7, .4, 'sine', 70, { to: 28, dest: comp }); for (let k = 0; k < 24; k++) noise(T.fire + Math.random() * 1.6, .03, .22 * Math.random(), 'highpass', 2000, { a: .001, r: .02 });
  // back among them: crowd, wheels on concrete, the waltz again
  noise(T.back, T.silence - T.back, .065, 'bandpass', 760, { to: 980, q: .55, a: 1.4, r: .1 }); talk(T.back + 1, T.heart, .028);
  waltz(T.back + .2, T.heart, 4, true);
  for (let t = T.back + .3; t < T.back + 7.6; t += .21) noise(t, .09, .06, 'lowpass', 240, { a: .01, r: .06 });
  // one high unresolved chord, thinning, under the heart; it quickens, then stops dead
  pad(T.heart, T.silence - T.heart, [69, 76, 83], .0065); osc(T.heart, T.silence - T.heart, .03, 'sine', hz(33), { a: 2, r: .05 });
  T.beats.forEach((t, i) => { const gap = (T.beats[i + 1] ?? t + .4) - t, d = Math.min(.19, gap * .44); osc(t, .17, .55, 'sine', 64, { to: 34, a: .006, r: .12, dest: comp }); osc(t + d, .14, .36, 'sine', 54, { to: 33, a: .006, r: .1, dest: comp }); });
  for (const t of T.flashes) { noise(t, .022, .2, 'highpass', 3800, { a: .001, r: .016 }); noise(t + .045, .03, .09, 'bandpass', 1900, { q: 3, a: .001, r: .022 }); }   // shutters
  // the switches, and the starter grinding
  for (const k of [.06, .16, .3, .55]) { const t = T.switches + 3.6 * k + .1; noise(t, .035, .45, 'bandpass', 2600, { q: 3, a: .001, r: .028 }); osc(t, .07, .16, 'square', 180, { to: 90, a: .001, r: .05, dest: comp }); }
  noise(T.switches + 2.35, .75, .1, 'bandpass', 320, { to: 950, q: 6, a: .05, r: .2 });
  // the engines roar
  // (it settles back as the poster comes down)
  const calm = (T.poster ?? T.end) + 1.2;
  noise(T.roar, calm - T.roar, .5, 'lowpass', 260, { to: 1600, a: .08, r: 2.4 }); noise(calm - 1, T.end - calm + 1, .12, 'lowpass', 900, { a: 1.2, r: 1.5 });
  // the waltz comes back softly under the roar, then plays out in full behind the poster
  if (T.poster) { waltz(T.poster - 2 * BAR, T.poster, 14, true); waltz(T.poster, T.end - .2, 0); }
  for (let i = 0; i < 12; i++) { const a = T.roar + Math.random() * .6, f = 42 + Math.random() * 38, d = calm - a - .2; osc(a, .6, .09, 'square', f * .5, { to: f, lp: 500, dest: comp, a: .02 }); osc(a + .25, d - .25, .05, 'sawtooth', f, { to: f * (1.6 + Math.random()), lp: 1500, dest: comp, a: .3, r: 1.2 }); }

  // ---- engines: three live voices
  const shaper = new Float32Array(1024); for (let i = 0; i < 1024; i++) shaper[i] = Math.tanh((i / 512 - 1) * 3.4);
  const voices = [0, 1, 2].map(k => {
    const mix = ac.createGain(), ws = ac.createWaveShaper(), lp = ac.createBiquadFilter(), g = ac.createGain(), pan = ac.createStereoPanner(); ws.curve = shaper; lp.type = 'lowpass'; lp.Q.value = 1.1; g.gain.value = 0;
    const os = [['sawtooth', 1, .34], ['sawtooth', 1.506, .24], ['square', .5, .26], ['sawtooth', 2.99, .12]].map(([ty, m, v]) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = ty; o.frequency.value = 100 * m; o.detune.value = (k - 1) * 9 + m; a.gain.value = v; o.connect(a); a.connect(mix); o.start(); return [o, m]; });
    const rough = ac.createOscillator(), rg = ac.createGain(), am = ac.createGain(); rough.type = 'sawtooth'; rough.frequency.value = 33 + k * 4; rg.gain.value = .22; am.gain.value = .8; rough.connect(rg); rg.connect(am.gain); rough.start();
    const n = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain(); n.buffer = nb; n.loop = true; bp.type = 'bandpass'; bp.Q.value = .8; ng.gain.value = .55; n.connect(bp); bp.connect(ng); ng.connect(mix); n.start();
    mix.connect(ws); ws.connect(am); am.connect(lp); lp.connect(g); g.connect(pan); pan.connect(comp);
    return { os, lp, g, pan, bp };
  });
  return {
    ac, t0,
    now: () => ac.currentTime - t0,
    // list: up to three [pitch Hz, loudness 0..1, pan -1..1, nearness 0..1]
    engines(list, musicLevel) {
      const t = ac.currentTime; music.gain.setTargetAtTime(musicLevel, t, .25);
      voices.forEach((v, i) => { const e = list[i]; if (!e) { v.g.gain.setTargetAtTime(0, t, .03); return; }
        const [f, vol, pan, near] = e; for (const [o, m] of v.os) o.frequency.setTargetAtTime(f * m, t, .035); v.bp.frequency.setTargetAtTime(f * 7, t, .05); v.lp.frequency.setTargetAtTime(350 + 5200 * near * near, t, .04);
        v.g.gain.setTargetAtTime(vol * .62, t, .035); v.pan.pan.setTargetAtTime(pan, t, .05); });
    },
    // fade everything out (the music above all) rather than cut it, then shut down
    close() { const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + .7); setTimeout(() => ac.close().catch(() => {}), 800); },
  };
}
