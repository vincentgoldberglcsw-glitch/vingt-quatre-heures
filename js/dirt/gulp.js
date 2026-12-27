// Dylan's Off Road Track: the sound of the sand pit taking a vehicle: a rush of sand, a deep groan falling away, three dull crunches.
export function gulp(AC, thump) {
  if (!AC) return;
  const t = AC.currentTime, n = Math.floor(AC.sampleRate * 2.6), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = AC.createBufferSource(), lp = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = buf; lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(90, t + 2.2);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .25); g.gain.exponentialRampToValueAtTime(.001, t + 2.4);
  src.connect(lp); lp.connect(g); g.connect(AC.destination); src.start(t);
  const o = AC.createOscillator(), o2 = AC.createOscillator(), og = AC.createGain(), f = AC.createBiquadFilter();
  o.type = 'sawtooth'; o2.type = 'square'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(24, t + 2.2); o2.frequency.setValueAtTime(47, t); o2.frequency.exponentialRampToValueAtTime(12, t + 2.2);
  f.type = 'lowpass'; f.frequency.value = 260; og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.32, t + .4); og.gain.exponentialRampToValueAtTime(.001, t + 2.5);
  o.connect(f); o2.connect(f); f.connect(og); og.connect(AC.destination); o.start(t); o2.start(t); o.stop(t + 2.6); o2.stop(t + 2.6);
  [.7, 1.15, 1.7].forEach(s => setTimeout(() => thump(1.6), s * 1000));
}

// ...and giving it back: a rising retch, then a great wet belch and a rush of air
export function spit(AC, thump) {
  if (!AC) return;
  const t = AC.currentTime, n = Math.floor(AC.sampleRate * 1.6), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = AC.createBufferSource(), bp = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = .8; bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2600, t + .25); bp.frequency.exponentialRampToValueAtTime(500, t + 1.5);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .04); g.gain.exponentialRampToValueAtTime(.001, t + 1.5);
  src.connect(bp); bp.connect(g); g.connect(AC.destination); src.start(t);
  const o = AC.createOscillator(), w = AC.createOscillator(), wg = AC.createGain(), f = AC.createBiquadFilter(), og = AC.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(58, t); o.frequency.linearRampToValueAtTime(112, t + .18); o.frequency.exponentialRampToValueAtTime(46, t + 1); w.frequency.value = 23; wg.gain.value = 22; w.connect(wg); wg.connect(o.frequency);
  f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1100, t + .2); f.frequency.exponentialRampToValueAtTime(240, t + 1); og.gain.setValueAtTime(.0001, t); og.gain.exponentialRampToValueAtTime(.45, t + .05); og.gain.exponentialRampToValueAtTime(.001, t + 1.05);
  o.connect(f); f.connect(og); og.connect(AC.destination); o.start(t); w.start(t); o.stop(t + 1.1); w.stop(t + 1.1); thump(1.8);
}
