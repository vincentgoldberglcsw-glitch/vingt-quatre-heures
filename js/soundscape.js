// The sound of Alameda (owner 2026-12-27): engines, places, and animals and people. Everything is made here in code; there are no recordings.
// Every function takes the audio context, so the same code also runs in an offline context for tests and previews.
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, R = (a, b) => a + Math.random() * (b - a);
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const level = (d, rms) => { let e = 0; for (const v of d) e += v * v; const k = rms / Math.sqrt(e / d.length || 1); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k); return d; };
const toBuffer = (AC, d) => { const b = AC.createBuffer(1, d.length, AC.sampleRate); b.getChannelData(0).set(d); return b; };

/* ---------------------------------------------------------------- engines
   Each cylinder fires in its turn. A shot of gas rings the exhaust at its own fixed notes, whatever the revs, so three loops are made
   (low, middle, high revs) and blended, each only stretched a little. n: cylinders; bank: which pipe each firing goes down; p: the pipe's notes in Hz;
   d: how long it rings, s; rough: difference between cylinders; hiss: combustion noise; clack: diesel knock; bright: how far it opens with throttle. */
const EVEN = n => Array.from({length: n}, (_, i) => i / n);
const TYPE = {
  flat12: {n: 12, bank: [0, 1], p: [165, 410, 930, 1750], d: .011, rough: .16, hiss: .35, bright: 1.35},
  v12: {n: 12, bank: [0, 1], p: [150, 360, 780, 1500], d: .012, rough: .11, hiss: .25, bright: 1.25},
  v8x: {n: 8, bank: [0, 1, 0, 0, 1, 0, 1, 1], p: [72, 148, 310, 640], d: .024, rough: .2, hiss: .3, bright: .85, split: .34},
  v8f: {n: 8, bank: [0, 1], p: [130, 330, 720, 1450], d: .013, rough: .12, hiss: .3, bright: 1.2},
  v8t: {n: 8, bank: [0, 1, 0, 0, 1, 0, 1, 1], p: [84, 180, 390, 760], d: .018, rough: .14, hiss: .4, bright: .8, split: .2, turbo: .05},
  v6t: {n: 6, bank: [0, 1], p: [110, 250, 560, 1150], d: .015, rough: .16, hiss: .4, bright: .95, turbo: .06},
  f6: {n: 6, bank: [0, 1], p: [120, 285, 610, 1320], d: .015, rough: .2, hiss: .45, bright: 1.1},
  i6: {n: 6, bank: [0], p: [98, 215, 470, 980], d: .018, rough: .1, hiss: .2, bright: .95},
  i6q: {n: 6, bank: [0], p: [62, 120, 240, 420], d: .02, rough: .06, hiss: .12, bright: .5},
  f4: {n: 4, bank: [0, 1], at: [0, .235, .5, .735], p: [92, 205, 430, 900], d: .02, rough: .24, hiss: .5, bright: .9},
  i4: {n: 4, bank: [0], p: [88, 190, 400, 820], d: .021, rough: .15, hiss: .3, bright: .8},
  r4: {n: 8, bank: [0], p: [240, 590, 1240, 2350], d: .0085, rough: .06, hiss: .5, bright: 1.6},   // four rotors: eight even beats where a V8 has them uneven
  one: {n: 1, bank: [0], p: [58, 122, 260, 480], d: .045, rough: .1, hiss: .4, bright: .6},
  d6: {n: 6, bank: [0], p: [48, 104, 215, 460], d: .028, rough: .16, hiss: .35, bright: .6, clack: .5, turbo: .035},
  d4: {n: 4, bank: [0], p: [64, 138, 290, 620], d: .024, rough: .18, hiss: .35, bright: .65, clack: .6},
};
export const ENGINE = {k: 'flat12', lhs: 'flat12', lh: 'flat12', o: 'flat12', f512: 'v12', f512m: 'v12', lm250: 'v12', gt40: 'v8x', p908: 'flat12', p906: 'f6', p904: 'f4', c9: 'v8t',
  f400: 'v12', lp400: 'v12', bz: 'v8x', carabo: 'v8f', xj13: 'v12', p4: 'v12', f40: 'v8t', f400a: 'v12', c111: 'r4', sl280: 'i6', birdcage: 'v12', w12: 'v12', mazda787b: 'r4', mclarenf1: 'v12', etype: 'i6', miura: 'v12', enzo: 'v12', fiat1100: 'i4', vwpickup: 'f4', p550: 'f4', modulo: 'v12', gullwing: 'i6', stratoszero: 'v8f', phantom: 'i6q', ghibli: 'v8f', m1: 'i6', cw311: 'v8x', isdera: 'v8x', gto: 'v12', p330: 'v12', chap2d: 'v8x', p918: 'v8x', autounion: 'v12', nuvolari: 'v8f', m250f: 'i6', dtype: 'i6', bb: 'flat12', b507: 'v8x', p911: 'f6', p911s: 'f6', cad66: 'v8x', w100: 'v8x', xk120: 'i6', db5: 'i6', esprit: 'i4', fleetwood: 'v8x', bmwe9: 'i6', osceola: 'one',
  lpi800: 'v12', t50: 'v12', genesis: 'v6t', xkss: 'i6', m6gt: 'v8x', ac: 'v8f', lm002: 'v12', d130: 'd4', lr: 'i4', firetruck: 'i4', greentruck: 'd4', swing: 'f4', cane: 'd6', transporter: 'd6', manx: 'f4', fury: 'v8x', bravo: 'v8f', sherp: 'd4', conceptc: 'ev'};

/** One loop of the engine at a steady speed. */
export function engineLoop(AC, type, rpm, seed = 1) {
  const E = TYPE[type], sr = AC.sampleRate, rnd = seeded(seed * 977 + Math.round(rpm)), cyc = 120 / rpm, cycles = Math.max(8, Math.round(1.1 / cyc)), N = Math.round(cycles * cyc * sr), d = new Float32Array(N);
  const at = E.at || EVEN(E.n), own = at.map(() => 1 + (rnd() - .5) * 2 * E.rough), late = at.map(() => (rnd() - .5) * .012 / E.n * 4), len = Math.min(N, Math.ceil(E.d * 5 * sr));
  // the ring of one shot, for each bank
  const ring = [0, 1].map(b => { const o = new Float32Array(len); E.p.forEach((f0, k) => { const f = f0 * (b ? 1.06 : 1), g = [1, .8, .42, .2][k] * (k ? 1 : 1.15), dk = E.d * [1.5, 1, .6, .35][k], ph = k * .9; for (let i = 0; i < len; i++) { const t = i / sr; o[i] += g * Math.sin(TAU * f * t + ph * Math.min(1, t * 900)) * Math.exp(-t / dk); } }); const a = Math.max(1, sr * .0004); for (let i = 0; i < len; i++) o[i] *= Math.min(1, i / a); return o; });
  for (let c = 0; c < cycles; c++) for (let k = 0; k < at.length; k++) {
    const b = E.bank[k % E.bank.length], amp = own[k] * (1 + (rnd() - .5) * .14) * (E.split && b ? 1 - E.split : 1), i0 = Math.round((c + at[k] + late[k] + (rnd() - .5) * .0015) * cyc * sr), w = ring[b]; let n = 0;
    for (let i = 0; i < len; i++) { const j = ((i0 + i) % N + N) % N, t = i / sr; n += (rnd() * 2 - 1 - n) * .45; d[j] += amp * (w[i] + n * E.hiss * Math.exp(-t / (E.d * .45)) * (i < 20 ? i / 20 : 1)); if (E.clack && i < sr * .012) d[j] += E.clack * amp * Math.sin(TAU * 1750 * t) * Math.exp(-t / .0022); }
  }
  let m = 0; for (const v of d) m += v; m /= N; for (let i = 0; i < N; i++) d[i] -= m;
  return toBuffer(AC, level(d, .24));
}

/** The engine of the car being driven. set(model, idle, redline) changes car; update(on, rpm, throttle, volume) runs every frame. */
export function engineVoice(AC, dest) {
  const out = AC.createGain(), lp = AC.createBiquadFilter(), body = AC.createBiquadFilter(), sh = AC.createWaveShaper(), pre = AC.createGain(), cv = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cv[i] = Math.tanh(2.2 * x + .18) - Math.tanh(.18); } sh.curve = cv; pre.gain.value = .5; out.gain.value = 0;
  lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = .8; body.type = 'peaking'; body.frequency.value = 130; body.Q.value = .8; body.gain.value = 4;
  pre.connect(sh); sh.connect(lp); const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; lp.connect(body); body.connect(hp); hp.connect(out); out.connect(dest);
  const whine = AC.createOscillator(), wg = AC.createGain(), w2 = AC.createOscillator(); whine.type = 'sine'; w2.type = 'triangle'; whine.frequency.value = 900; w2.frequency.value = 450; wg.gain.value = 0; whine.connect(wg); w2.connect(wg); wg.connect(dest); whine.start(); w2.start();
  const cache = {}; let cur = null, spool = 0, last = 0;
  const drop = l => { l.g.gain.setTargetAtTime(0, AC.currentTime, .05); l.s.stop(AC.currentTime + .4); };
  return {
    out, get type() { return cur?.type; },
    set(model, idle = 900, red = 6500) {
      const type = ENGINE[model] || 'i6', key = model + idle + red; if (cur?.key === key) return; if (cur) cur.l.forEach(drop); cur = {key, type, l: []}; if (type === 'ev') return;
      const lo = idle * 1.1, hi = red * .84, ref = [lo, Math.sqrt(lo * hi), hi], bufs = cache[key] ||= ref.map((r, i) => engineLoop(AC, type, r, i + 1));
      cur.l = ref.map((r, i) => { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = bufs[i]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(pre); s.start(); return {s, g, r}; }); cur.red = red;
    },
    update(on, rpm, thr, vol = 1) {
      if (!cur) return; const t = AC.currentTime, E = TYPE[cur.type], x = clamp(rpm / (cur.red || 9000), 0, 1.1), dt = clamp(t - last, 0, .1); last = t; spool += (thr * x - spool) * Math.min(1, dt * 2.2);
      if (cur.type === 'ev') { out.gain.setTargetAtTime(0, t, .05); const f = 180 + rpm * .16; whine.frequency.setTargetAtTime(f * 2.01, t, .04); w2.frequency.setTargetAtTime(f, t, .04); wg.gain.setTargetAtTime(on ? (.012 + thr * .03) * vol : 0, t, .07); return; }
      const L = cur.l, u = Math.log(Math.max(1, rpm)), a = L.map(l => Math.log(l.r)), p = u < a[1] ? clamp((u - a[0]) / (a[1] - a[0]), 0, 1) : 1 + clamp((u - a[1]) / (a[2] - a[1]), 0, 1);
      L.forEach((l, i) => { l.s.playbackRate.setTargetAtTime(clamp(rpm / l.r, .2, 6), t, .025); l.g.gain.setTargetAtTime(Math.cos(clamp(Math.abs(p - i), 0, 1) * Math.PI / 2), t, .04); });
      pre.gain.setTargetAtTime(.34 + thr * .5, t, .05); lp.frequency.setTargetAtTime((320 + x * 2300 + thr * (900 + x * 3800)) * E.bright, t, .05);   // off the throttle it closes up and goes quiet
      out.gain.setTargetAtTime(on ? (.13 + thr * .17 + x * .06) * vol : 0, t, .06);
      wg.gain.setTargetAtTime(on && E.turbo ? E.turbo * spool * spool * vol : 0, t, .08); whine.frequency.setTargetAtTime(2200 + spool * 6200, t, .08); w2.frequency.setTargetAtTime(1100 + spool * 3100, t, .08);
    },
  };
}

/* ---------------------------------------------------------------- places */
function noiseLoop(AC, sec, lo, hi, swell = 0, rate = .2) {   // filtered noise that joins up with itself; swell: slow rise and fall
  const sr = AC.sampleRate, N = Math.round(sec * sr), F = Math.round(sr * .5), o = new Float32Array(N + F), kl = 1 - Math.exp(-TAU * lo / sr), kh = 1 - Math.exp(-TAU * hi / sr); let a = 0, b = 0, c = 0; const turns = Math.max(1, Math.round(sec * rate));
  for (let i = 0; i < N + F; i++) { const w = Math.random() * 2 - 1; a += (w - a) * kh; b += (a - b) * kh; c += (b - c) * kl; const s = Math.sin(TAU * turns * i / N) * .6 + Math.sin(TAU * (turns * 2 + 1) * i / N + 1) * .4; o[i] = (b - c) * (1 + swell * s); }
  const d = o.slice(0, N); for (let i = 0; i < F; i++) { const k = i / F; d[i] = o[i] * Math.sqrt(k) + o[N + i] * Math.sqrt(1 - k); } return toBuffer(AC, level(d, .16));
}
const BED = {leaves: [7, 900, 5200, .55, .3], air: [9, 90, 480, .6, .22], water: [11, 160, 1500, .75, .18], hum: [8, 40, 210, .2, .12], cars: [13, 180, 900, .8, .3], cave: [6, 35, 170, .15, .16], deep: [10, 25, 150, .5, .1], insects: [5, 4200, 7800, .5, 1.2]};
const MIX = {town: {leaves: .1, air: .05}, return: {leaves: .1, air: .05}, city: {hum: .22, cars: .09, air: .03}, freeway: {hum: .14, cars: .2}, bridge: {water: .13, air: .15}, tunnel: {cave: .3}, forest: {leaves: .16, air: .06}, hills: {air: .1, leaves: .04, insects: .022}, deep: {deep: .36}};
const EVENTS = {town: [['song', 2.6], ['dove', 13], ['dog', 24], ['chime', 31]], return: [['song', 2.6], ['dove', 13], ['dog', 24]], city: [['beep', 12], ['tram', 21], ['song', 15]], freeway: [['pass', 4.2]], tunnel: [['drip', 2.4]], forest: [['song', 2.2], ['peck', 12], ['thrush', 7]], hills: [['hawk', 19], ['song', 6]], deep: [['whale', 14], ['bubbles', 5]], bridge: [['joint', 0]]};

/** What is around the car. tick(dt, zone, {on, speed, under}) runs every frame. */
export function placeSound(AC, dest) {
  const bus = AC.createGain(), hall = AC.createGain(), dl = AC.createDelay(1), fb = AC.createGain(); bus.gain.value = 1; bus.connect(dest); hall.gain.value = 0; bus.connect(hall); hall.connect(dl); dl.delayTime.value = .19; fb.gain.value = .45; dl.connect(fb); fb.connect(dl); dl.connect(dest);
  const bed = {}, need = k => bed[k] ||= (() => { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = noiseLoop(AC, ...BED[k]); s.loop = true; g.gain.value = 0; s.connect(g); g.connect(bus); s.start(0, Math.random() * 3); return g; })();
  const road = AC.createBufferSource(), rf = AC.createBiquadFilter(), rg = AC.createGain(); road.buffer = noiseLoop(AC, 4, 60, 900); road.loop = true; rf.type = 'lowpass'; rf.frequency.value = 300; rg.gain.value = 0; road.connect(rf); rf.connect(rg); rg.connect(bus); road.start();
  const wait = {}; let joint = 0, zone = '';
  return {
    get zone() { return zone; },
    tick(dt, z, {on = true, speed = 0, under = false} = {}) {
      const t = AC.currentTime, v = Math.abs(speed); zone = under ? 'deep' : MIX[z] ? z : 'town'; const mix = MIX[zone], cover = 1 - .55 * clamp(v / 45, 0, 1);   // the car itself drowns the birds at speed
      for (const k of Object.keys(mix)) need(k); for (const k in bed) bed[k].gain.setTargetAtTime(on ? (mix[k] || 0) * (zone === 'tunnel' || zone === 'deep' ? 1 : cover) : 0, t, .9);
      rf.frequency.setTargetAtTime(180 + v * 24 * (zone === 'bridge' ? 1.35 : 1), t, .1); rg.gain.setTargetAtTime(on && !under ? clamp(v / 60, 0, 1) ** 1.3 * (zone === 'tunnel' ? .42 : zone === 'bridge' ? .34 : .26) : 0, t, .12); hall.gain.setTargetAtTime(zone === 'tunnel' ? .5 : 0, t, .3);
      if (!on) return;
      if (zone === 'bridge') { joint += v * dt; if (joint > 15) { joint = 0; thud(AC, bus, clamp(v / 40, .1, 1) * .3); } }   // the car's wheels over the joints in the deck
      for (const [k, every] of EVENTS[zone] || []) { if (!every) continue; wait[k] = (wait[k] ?? R(.2, every)) - dt; if (wait[k] <= 0) { wait[k] = every * R(.5, 1.5); CALL[k](AC, bus, cover); } }
    },
  };
}
function thud(AC, dest, v) { const t = AC.currentTime; for (const o of [0, .055]) sing(AC, dest, {t: t + o, f: 88, to: 46, dur: .09, vol: v, type: 'sine', a: .003}); }

/* ---------------------------------------------------------------- voices */
/** One sung note: pitch glide, optional trill, wobble and mouth shape. */
function sing(AC, dest, {t = AC.currentTime, f = 440, to = f, mid, dur = .2, vol = .1, type = 'sine', a = .012, pan = 0, fm = 0, fr = 0, form, q = 7, lp}) {
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (mid) { o.frequency.exponentialRampToValueAtTime(mid, t + dur * .45); } o.frequency.exponentialRampToValueAtTime(to, t + dur);
  if (fm) { const m = AC.createOscillator(), mg = AC.createGain(); m.frequency.value = fr; mg.gain.value = fm; m.connect(mg); mg.connect(o.frequency); m.start(t); m.stop(t + dur + .05); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(a, dur * .4)); g.gain.setValueAtTime(vol, t + dur * .55); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(g);
  const p = AC.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(dest);
  if (form) for (const [ff, k] of form) { const b = AC.createBiquadFilter(), bg = AC.createGain(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = q; bg.gain.value = k; g.connect(b); b.connect(bg); bg.connect(p); } else if (lp) { const b = AC.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = lp; g.connect(b); b.connect(p); } else g.connect(p);
  o.start(t); o.stop(t + dur + .05);
}
function puff(AC, dest, {t = AC.currentTime, dur = .2, vol = .2, f = 2000, to = f, q = 1, type = 'bandpass', a = .01, pan = 0}) {
  const N = Math.ceil(dur * AC.sampleRate), b = AC.createBuffer(1, N, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), p = AC.createStereoPanner(); s.buffer = b; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(a, dur * .5)); g.gain.exponentialRampToValueAtTime(.0004, t + dur); p.pan.value = clamp(pan, -1, 1); s.connect(fl); fl.connect(g); g.connect(p); p.connect(dest); s.start(t);
}
const AH = [[720, 1], [1180, .55], [2600, .18]], OH = [[460, 1], [820, .5], [2500, .1]], MM = [[270, 1], [900, .12]], EH = [[560, 1], [1750, .5], [2550, .22]];
const CALL = {
  song(AC, d, k = 1) { const pan = R(-.8, .8), v = .06 * k, kind = Math.random() * 4 | 0; let t = AC.currentTime + .02;
    if (kind === 0) { const f = R(3100, 4100); for (let i = 0, n = 3 + (Math.random() * 4 | 0); i < n; i++) { sing(AC, d, {t, f, mid: f * 1.28, to: f * .9, dur: .1, vol: v, pan}); t += .15; } }   // robin
    else if (kind === 1) { const f = R(4200, 5200); for (let i = 0; i < 2; i++) { sing(AC, d, {t, f, to: f * .98, dur: .28, vol: v * .8, pan}); t += .33; } sing(AC, d, {t, f: f * .8, to: f * .78, dur: .55, vol: v * .8, fm: 260, fr: 27, pan}); }   // sparrow: two notes and a trill
    else if (kind === 2) { const f = R(2400, 3000); sing(AC, d, {t, f: f * 1.25, to: f * 1.2, dur: .3, vol: v, pan}); sing(AC, d, {t: t + .36, f, to: f * .97, dur: .42, vol: v, pan}); }   // chickadee
    else { const f = R(3600, 4800); for (let i = 0; i < 9; i++) { sing(AC, d, {t, f: f * R(.75, 1.3), to: f * R(.75, 1.3), dur: R(.05, .09), vol: v * .8, pan}); t += R(.07, .1); } } },   // finch
  thrush(AC, d, k = 1) { const f = R(1900, 2500), pan = R(-.9, .9), t = AC.currentTime + .02; for (let i = 0; i < 6; i++) sing(AC, d, {t: t + i * .13, f: f * (1 + i * .11), to: f * (1.12 + i * .13), dur: .12, vol: .04 * k, fm: 120, fr: 40, pan}); },
  dove(AC, d, k = 1) { const pan = R(-.7, .7), t = AC.currentTime + .02; [[0, 470, 620, .5], [.62, 500, 480, .42], [1.2, 490, 470, .42], [1.78, 485, 460, .45]].forEach(([o, f, to, l], i) => sing(AC, d, {t: t + o, f, mid: i ? 0 : to, to: i ? to : 480, dur: l, vol: .05 * k, a: .08, pan})); },
  dog(AC, d, k = 1) { const pan = R(-.9, .9), f = R(260, 380), t = AC.currentTime + .02; for (let i = 0, n = 2 + (Math.random() * 2 | 0); i < n; i++) { sing(AC, d, {t: t + i * R(.32, .4), f: f * .8, mid: f * 1.35, to: f * .7, dur: .15, vol: .16 * k, type: 'sawtooth', form: AH, q: 4, pan}); puff(AC, d, {t: t + i * .36, dur: .09, vol: .03 * k, f: 1300, pan}); } },
  chime(AC, d, k = 1) { const pan = R(-.8, .8); let t = AC.currentTime + .02; for (let i = 0; i < 5; i++) { const f = [1047, 1175, 1397, 1568, 1760][Math.random() * 5 | 0]; sing(AC, d, {t, f, dur: 1.8, vol: .016 * k, a: .002, pan}); sing(AC, d, {t, f: f * 2.76, dur: .7, vol: .006 * k, a: .002, pan}); t += R(.12, .5); } },
  beep(AC, d, k = 1) { const pan = R(-.9, .9), f = R(330, 420), t = AC.currentTime + .02, n = Math.random() < .5 ? 1 : 2; for (let i = 0; i < n; i++) for (const m of [1, 1.26]) sing(AC, d, {t: t + i * .28, f: f * m, dur: n > 1 ? .18 : .45, vol: .03 * k, type: 'sawtooth', lp: 1300, pan}); },
  tram(AC, d, k = 1) { const pan = R(-.8, .8), t = AC.currentTime + .02; for (let i = 0; i < 4; i++) for (const [m, v, l] of [[1, .035, .8], [2.4, .02, .4], [5.1, .008, .2]]) sing(AC, d, {t: t + [0, .2, .55, .75][i], f: 1180 * m, dur: l, vol: v * k, a: .002, pan}); },
  pass(AC, d, k = 1) { const s = Math.random() < .5 ? -1 : 1, t = AC.currentTime + .02, l = R(1.6, 2.6); puff(AC, d, {t, dur: l, vol: .1 * k, f: R(700, 1100), to: 260, q: .6, a: l * .4, pan: s * .75}); if (Math.random() < .4) sing(AC, d, {t, f: 96, to: 72, dur: l, vol: .05 * k, a: l * .4, type: 'sawtooth', lp: 380, pan: s * .75}); },
  drip(AC, d) { const f = R(900, 1700); sing(AC, d, {f, to: f * 1.7, dur: .07, vol: .035, a: .002, pan: R(-.9, .9)}); },
  peck(AC, d, k = 1) { const pan = R(-.9, .9), t = AC.currentTime + .02; for (let i = 0; i < 14; i++) puff(AC, d, {t: t + i * .052, dur: .03, vol: .11 * k * (1 - i / 22), f: 1050, q: 5, a: .001, pan}); },
  hawk(AC, d, k = 1) { sing(AC, d, {t: AC.currentTime + .02, f: 2300, mid: 3000, to: 1700, dur: 1.5, vol: .05 * k, a: .06, type: 'sawtooth', form: [[2900, 1], [4200, .4]], q: 5, fm: 60, fr: 70, pan: R(-.8, .8)}); },
  whale(AC, d) { const f = R(110, 190), t = AC.currentTime + .02, pan = R(-.8, .8); sing(AC, d, {t, f, mid: f * 1.8, to: f * 1.2, dur: 3.2, vol: .1, a: .7, fm: 4, fr: 5, pan}); sing(AC, d, {t: t + .2, f: f * 2, mid: f * 3.5, to: f * 2.4, dur: 2.8, vol: .025, a: .7, pan}); },
  bubbles(AC, d) { let t = AC.currentTime + .02; const pan = R(-.6, .6); for (let i = 0; i < 9; i++) { const f = R(300, 800); sing(AC, d, {t, f, to: f * 2.1, dur: R(.05, .1), vol: .05, a: .004, pan}); t += R(.03, .13); } },
};
/** Animals and people the game calls by name. o: {vol, pan}. */
export const VOICE = {
  gobble(AC, d, {vol = 1, pan = 0} = {}) { vol *= 1.15; let t = AC.currentTime + .01; const n = 9 + (Math.random() * 5 | 0), f0 = R(480, 560); for (let i = 0; i < n; i++) { const u = i / n, f = f0 * (1 + .5 * Math.sin(u * Math.PI)) * R(.95, 1.05), l = .062; sing(AC, d, {t, f: f * 1.25, to: f * .7, dur: l, vol: .85 * vol * (1 - u * .5), type: 'sawtooth', a: .004, form: [[980, 1], [1750, .8], [3100, .3]], q: 3.5, pan}); if (i % 2) puff(AC, d, {t, dur: .03, vol: .09 * vol, f: 1600, pan}); t += l * R(.92, 1.12); } },
  squeak(AC, d, {vol = 1, pan = 0} = {}) { vol *= 2.4; const f = R(1700, 2600), t = AC.currentTime + .005; for (let i = 0, n = 1 + (Math.random() * 3 | 0); i < n; i++) sing(AC, d, {t: t + i * .1, f, mid: f * 1.7, to: f * .85, dur: .085, vol: .09 * vol, type: 'triangle', fm: 130, fr: 95, pan}); },
  hiss(AC, d, {vol = 1, pan = 0} = {}) { vol *= 2.6; const t = AC.currentTime + .005; puff(AC, d, {t, dur: .75, vol: .32 * vol, f: 3300, to: 5200, q: .9, a: .06, pan}); puff(AC, d, {t: t + .5, dur: .6, vol: .2 * vol, f: 4600, to: 2600, q: .9, a: .05, pan}); },
  quack(AC, d, {vol = 1, pan = 0, n = 1} = {}) { vol *= 2; let t = AC.currentTime + .01; for (let i = 0; i < n; i++) { const f = R(250, 300); sing(AC, d, {t, f: f * 1.15, to: f * .8, dur: .17, vol: .4 * vol, type: 'sawtooth', a: .008, form: [[1150, 1], [2300, .7], [3300, .25]], q: 4, pan}); t += R(.2, .32); } },
  bleat(AC, d, {vol = 1, pan = 0} = {}) { vol *= 1.6; sing(AC, d, {f: 390, to: 330, dur: .55, vol: .3 * vol, type: 'sawtooth', a: .03, fm: 34, fr: 13, form: EH, q: 5, pan}); },
  gull(AC, d, {vol = 1, pan = R(-.8, .8)} = {}) { vol *= 3; let t = AC.currentTime + .01; const n = 3 + (Math.random() * 4 | 0), f = R(900, 1150); for (let i = 0; i < n; i++) { const l = i ? .22 : .5; sing(AC, d, {t, f: f * .85, mid: f * 1.35, to: f * .8, dur: l, vol: .1 * vol * (1 - i / (n * 1.6)), type: 'sawtooth', a: .03, form: [[1900, 1], [3200, .5]], q: 4, pan}); t += l + .06; } },
  /** Grandpa's chuckle, Debbie's hum, Rafe's shout: no words. */
  chuckle(AC, d, {vol = 1, pan = 0} = {}) { vol *= 2; const t = AC.currentTime + .02; for (let i = 0; i < 6; i++) { const f = 148 - i * 6; sing(AC, d, {t: t + i * .19, f: f * 1.18, to: f * .86, dur: .13, vol: .6 * vol * (1 - i * .1), type: 'sawtooth', a: .02, form: AH, q: 5, pan}); puff(AC, d, {t: t + i * .19 - .015, dur: .07, vol: .05 * vol, f: 1500, pan}); } },
  hum(AC, d, {vol = 1, pan = 0} = {}) { const t = AC.currentTime + .02; [[0, 262, .3], [.32, 330, .28], [.62, 392, .55]].forEach(([o, f, l]) => sing(AC, d, {t: t + o, f: f * .98, to: f, dur: l, vol: .5 * vol, type: 'sawtooth', a: .06, fm: 3, fr: 5.4, form: MM, q: 4, pan})); },
  hey(AC, d, {vol = 1, pan = 0} = {}) { vol *= 1.9; const t = AC.currentTime + .02; puff(AC, d, {t, dur: .09, vol: .1 * vol, f: 1800, pan}); sing(AC, d, {t: t + .05, f: 125, mid: 190, to: 118, dur: .38, vol: .75 * vol, type: 'sawtooth', a: .03, form: EH, q: 5, pan}); },
};
/** Rafe's hand-pumped sprayer: a squeaky stroke, then a long wet hiss. update(on, volume, pan) runs every frame. */
export function sprayer(AC, dest) {
  let next = 0; return (on, vol, pan = 0) => { vol *= 2; const t = AC.currentTime; if (!on || vol < .02) { next = 0; return; } if (next < t) next = t + .02; if (next > t + .12) return;
    puff(AC, dest, {t: next, dur: .1, vol: .08 * vol, f: 700, to: 1500, q: 4, a: .02, pan}); sing(AC, dest, {t: next, f: 640, to: 980, dur: .09, vol: .025 * vol, type: 'triangle', pan}); puff(AC, dest, {t: next + .1, dur: .72, vol: .4 * vol, f: 5200, to: 3000, q: .7, a: .03, pan}); next += .9; };
}
export const PLACE_CALL = CALL;
