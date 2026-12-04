// The one-minute film before each Le Mans race, made from the owner's storyboard panels (assets/teaser/).
// Slow pans and cross-fades, drifting smoke, a hunting radio and an original tune, then the engines. Space skips it (so does any other key, or a tap).
// It plays every time a race is started; the button on the Le Mans title card plays it again.
// It has its own canvas and its own audio, so nothing in the game itself is touched.
(() => {
  // [picture, seconds, caption, zoom from, zoom to, pan x from, pan x to, extra]
  const S = [
    ['a1', 4.6, 'JUNE 1970 · THE ROAD TO LE MANS', 1.00, 1.14, -.4, .3],
    ['a2', 3.4, '', 1.12, 1.02, .4, -.1],
    ['a3', 3.4, '', 1.00, 1.13, -.5, .1],
    ['a4', 3.4, '', 1.06, 1.18, .3, -.3, 'smoke'],
    ['a5', 3.2, '', 1.02, 1.14, 0, 0, 'smoke'],
    ['a6', 3.6, '', 1.00, 1.22, 0, .7, 'tune'],
    ['a7', 3.6, 'MANS · 8 KM', 1.16, 1.02, -.5, .3],
    ['a8', 3.0, '', 1.00, 1.14, 0, -.2],
    ['a9', 3.6, '', 1.00, 1.25, 0, .1],
    ['c2', 3.4, 'CIRCUIT DE LA SARTHE', 1.14, 1.02, -.7, .5],
    ['c3', 3.0, '', 1.00, 1.14, .3, -.1, 'flash'],
    ['b8', 2.8, '', 1.08, 1.00, -.4, .4],
    ['b9', 2.8, '', 1.00, 1.14, .5, 0],
    ['b5', 2.4, '', 1.00, 1.10, 0, 0],
    ['b6', 1.1, '', 1.10, 1.30, 0, 0, 'fire'],
    ['', 1.8, '', 1, 1, 0, 0],
    ['c6', 3.2, '', 1.02, 1.18, -.3, .3, 'switch'],
    ['c7', 3.0, '', 1.14, 1.02, 0, .3],
    ['c9', 5.4, '', 1.00, 1.08, 0, 0, 'roar'],
  ];
  const T0 = []; let TOTAL = 0; for (const s of S) { T0.push(TOTAL); TOTAL += s[1]; }
  const FADE = .55;
  const at = n => T0[S.findIndex(s => s[0] === n)];
  const img = {};
  const load = () => { for (const s of S) if (s[0] && !img[s[0]]) { const i = new Image(); i.src = 'assets/teaser/' + s[0] + '.jpg'; img[s[0]] = i; } };
  let run = null;

  // ---- sound: all made here. The tune is an original little minor-key organ piece.
  function sound() {
    let ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    if (ac.state === 'suspended') ac.resume();
    const out = ac.createGain(); out.gain.value = .55; out.connect(ac.destination);
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = ac.currentTime + .1;
    const env = (t, dur, vol, a, r) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t0 + t); g.gain.linearRampToValueAtTime(vol, t0 + t + a); g.gain.setValueAtTime(vol, t0 + t + Math.max(a, dur - r)); g.gain.linearRampToValueAtTime(0, t0 + t + dur); g.connect(out); return g; };
    const noise = (t, dur, vol, type, f, q, f2, a = .05, r = .2) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0 + t); if (f2) fl.frequency.linearRampToValueAtTime(f2, t0 + t + dur); fl.Q.value = q; s.connect(fl); fl.connect(env(t, dur, vol, a, r)); s.start(t0 + t); s.stop(t0 + t + dur + .05); };
    const osc = (t, dur, vol, type, f, f2, cut, a = .02, r = .12) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0 + t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + t + dur); let n = o; if (cut) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); n = fl; } n.connect(env(t, dur, vol, a, r)); o.start(t0 + t); o.stop(t0 + t + dur + .05); };
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    // the flat six on the road
    const tR = at('a6');
    for (const [f, v] of [[52, .11], [78.5, .06], [105, .035]]) { osc(0, tR, v, 'sawtooth', f, f * 1.35, 420, 1.2, 1); osc(at('a7'), at('c2') - at('a7'), v * .5, 'sawtooth', f * 1.3, f * 1.05, 360, .5, 1.5); }
    noise(0, tR, .05, 'lowpass', 500, .7, 800, 1, 1);
    noise(at('a4'), 3, .22, 'lowpass', 180, 1, 90, .1, 1.5);   // the van coughing out its smoke
    // the radio hunting for a station: static and whistles
    noise(tR + .2, 3.2, .16, 'bandpass', 900, 2, 3800, .05, 1);
    osc(tR + .5, .8, .035, 'sine', 2400, 600); osc(tR + 1.6, .9, .03, 'sine', 500, 1900); noise(tR + 2.1, .25, .22, 'highpass', 2500, .5);
    // the station comes in: a waltz in A minor
    const beat = .42, start = tR + 2.8, end = at('b6') - .1;
    const chords = [[45, 57, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [40, 56, 59, 64]];
    const tune = [76, 0, 72, 74, 76, 81, 77, 0, 72, 74, 72, 69, 74, 0, 77, 76, 74, 69, 71, 0, 68, 71, 76, 74];
    for (let k = 0; start + k * beat < end; k++) {
      const t = start + k * beat, c = chords[Math.floor(k / 6) % 4], q = k % 3, d = Math.min(beat, end - t);
      if (q === 0) osc(t, d * .9, .13, 'triangle', hz(c[0]));
      else for (const m of c.slice(1)) osc(t, d * .55, .022, 'square', hz(m), 0, 1300);
      const m = tune[k % tune.length];
      if (m) { const l = Math.min(tune[(k + 1) % tune.length] ? beat : beat * 2, end - t); osc(t, l, .05, 'sawtooth', hz(m), 0, 2000, .06, .15); osc(t, l, .035, 'square', hz(m) * 1.006, 0, 1700, .08, .15); }
    }
    // the crowd at the circuit
    noise(at('c2'), at('b6') - at('c2'), .09, 'bandpass', 700, .6, 950, 1.5, .3);
    for (let k = 0; k < 7; k++) noise(at('c3') + k * .37 + Math.random() * .2, .05, .14, 'highpass', 4000, 1, 0, .005, .04);   // camera shutters
    // the flash of fire to come, then nothing
    noise(at('b6'), 1.15, .6, 'lowpass', 1400, .8, 120, .01, .5); osc(at('b6'), 1.1, .35, 'sine', 70, 30);
    // heartbeat in the dark and into the cockpit; switches; the flag
    for (let t = at('b6') + 1.5; t < at('c9') - .3; t += .86) { osc(t, .16, .3, 'sine', 62, 38, 0, .01, .1); osc(t + .22, .14, .2, 'sine', 56, 36, 0, .01, .1); }
    for (const dt of [.7, 1.4, 2.1]) { noise(at('c6') + dt, .05, .35, 'bandpass', 2600, 3, 0, .002, .04); osc(at('c6') + dt, .07, .12, 'square', 180, 90); }
    noise(at('c6') + 2.4, .7, .06, 'bandpass', 300, 6, 900);   // the starter
    // the engines
    const e = at('c9'), L = S[S.length - 1][1];
    for (const [f, v] of [[55, .16], [83, .12], [111, .08], [167, .045]]) osc(e, L, v, 'sawtooth', f, f * 2.6, 1500, .25, 1.4);
    noise(e, L, .3, 'lowpass', 300, .7, 2200, .2, 1.4);
    return ac;
  }

  function play(done) {
    if (run) return; load();
    const root = document.createElement('div'); root.id = 'teaser';
    root.style.cssText = 'position:fixed;inset:0;z-index:100;background:#000;cursor:pointer;touch-action:none';
    const cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block'; root.appendChild(cv); document.body.appendChild(root);
    const x = cv.getContext('2d');
    const grain = document.createElement('canvas'); grain.width = grain.height = 160; { const g = grain.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
    const R = run = { t: 0, last: performance.now(), born: performance.now(), ac: sound(), raf: 0, done, root };
    const picture = (k, u, alpha) => {
      const s = S[k], im = img[s[0]]; if (!s[0] || !im || !im.complete || !im.naturalWidth) return;
      const W = cv.width, H = cv.height, e = u * u * (3 - 2 * u), z = s[3] + (s[4] - s[3]) * e, px = s[5] + (s[6] - s[5]) * e;
      // the whole panel stays in view (letterboxed); the zoom and pan move inside that frame
      const fit = Math.min(W / im.naturalWidth, H * .86 / im.naturalHeight), fw = im.naturalWidth * fit, fh = im.naturalHeight * fit, fx = (W - fw) / 2, fy = (H - fh) / 2;
      const sh = s[7] === 'roar' ? (Math.random() - .5) * fh * .012 * Math.min(1, u * 2) : 0;
      x.save(); x.beginPath(); x.rect(fx, fy, fw, fh); x.clip(); x.globalAlpha = alpha;
      const w = fw * z, h = fh * z; x.drawImage(im, fx - (w - fw) / 2 * (1 + px) + sh, fy - (h - fh) / 2 + sh, w, h);
      if (s[7] === 'smoke' || s[7] === 'roar') for (let i = 0; i < 16; i++) {
        const p = (u * .8 + i / 16) % 1, cx = fx + fw * ((i * .377 + u * .25) % 1), cy = fy + fh * (1.05 - p * .8), r = fh * (.08 + p * .26), col = s[7] === 'roar' ? '205,205,200' : '30,28,28';
        const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${col},${.28 * (1 - p) * alpha})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
      if (s[7] === 'fire') { x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(255,110,20,${.18 + Math.random() * .22})`; x.fillRect(fx, fy, fw, fh); }
      if (s[7] === 'flash') for (const q of [.22, .47, .55, .81]) if (u > q && u < q + .05) { x.fillStyle = `rgba(255,255,255,${(q + .05 - u) * 12})`; x.fillRect(fx, fy, fw, fh); }
      if (s[7] === 'tune' && u < .8) for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .07})`; x.fillRect(fx, fy + Math.random() * fh, fw, 1 + Math.random() * 2); }
      x.restore();
    };
    const frame = now => {
      if (run !== R) return;
      R.t += Math.min(.1, (now - R.last) / 1000); R.last = now;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      let k = S.length - 1; while (k > 0 && R.t < T0[k]) k--;
      const lt = R.t - T0[k], d = S[k][1], u = Math.min(1, lt / d), cut = S[k][7] === 'fire' || !S[k][0];
      const a = cut ? 1 : Math.min(1, lt / FADE);
      if (a < 1 && k > 0 && S[k - 1][0] && S[k - 1][7] !== 'fire') picture(k - 1, 1, 1 - a * .6);
      picture(k, u, a);
      // film grain, a little flicker, darkened edges
      x.save(); x.globalAlpha = .06; x.translate(-Math.random() * 160, -Math.random() * 160); x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(0, 0, W + 160, H + 160); x.restore();
      const v = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
      x.fillStyle = `rgba(0,0,0,${Math.random() * .035})`; x.fillRect(0, 0, W, H);
      x.textAlign = 'center'; x.textBaseline = 'middle';
      if (S[k][2]) { x.globalAlpha = Math.max(0, Math.min(1, lt - .3, d - lt)); x.font = `700 ${Math.round(Math.min(W / 30, H / 26))}px "Helvetica Neue",Arial,sans-serif`; x.fillStyle = '#000'; x.fillText(S[k][2], W / 2 + 2, H * .96 + 2); x.fillStyle = '#efe0b8'; x.fillText(S[k][2], W / 2, H * .96); }
      x.globalAlpha = .8; x.textAlign = 'right'; x.font = `600 ${Math.round(Math.max(11, H / 55))}px Arial`; x.fillStyle = '#efe9d6'; x.fillText(matchMedia('(pointer:coarse)').matches ? 'TAP TO SKIP' : 'PRESS SPACE TO SKIP', W - 16, Math.max(14, H * .035)); x.globalAlpha = 1;
      const out = TOTAL - R.t; if (out < .9) { x.fillStyle = `rgba(0,0,0,${Math.min(1, 1 - out / .9)})`; x.fillRect(0, 0, W, H); }
      if (R.t >= TOTAL) return stop();
      R.raf = requestAnimationFrame(frame);
    };
    R.draw = frame; R.raf = requestAnimationFrame(frame);
    root.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); });
    root.addEventListener('click', e => { e.stopPropagation(); skip(); });
  }
  function skip() { if (run && performance.now() - run.born > 600) stop(); }
  function stop() { const R = run; if (!R) return; run = null; cancelAnimationFrame(R.raf); R.root.remove(); if (R.ac) R.ac.close().catch(() => {}); if (R.done) R.done(); }
  // while the film runs, the keyboard belongs to it: any fresh key press skips, and the game hears nothing
  for (const type of ['keydown', 'keyup']) addEventListener(type, e => { if (!run) return; e.preventDefault(); e.stopImmediatePropagation(); if (type === 'keydown' && !e.repeat) skip(); }, true);

  window.TEASER = {
    total: TOTAL, play, stop,
    // called as the race is started: true if the film is going to play first (it calls go() when it ends or is skipped)
    first(go) {
      const q = new URLSearchParams(location.search); if (run) return true;
      if ((q.has('go') && !q.has('film')) || q.has('auto') || q.has('render')) return false;   // film=1: a go link made by the game's own track choice
      play(go); return true;
    },
    seek(t) { if (run) { run.t = t; run.draw(performance.now()); } },
  };
  addEventListener('DOMContentLoaded', () => { const b = document.getElementById('teaserBtn'); if (b) b.onclick = e => { e.stopPropagation(); b.blur(); play(null); }; load(); });
})();
