(()=>{
// Drive-to-Le-Mans animatic, built from the owner's three storyboard sheets (sheetA, sheetC, sheetP, 2000x1116 each).
// Two styles share one shot list: STYLE 'pan' (slow Ken Burns pans and dissolves) and STYLE 'cut' (moving cuts with smoke,
// radio static, shake, black and flash). Panels the owner marked wrong are left out; where the story needs one, a card says so.
'use strict';
const W = 1920, H = 1080, BAR = 120;                    // letterbox bars: 2.39-ish picture
const IMG = {A: 'assets/intro-film/sheetA.webp', C: 'assets/intro-film/sheetC.webp', P: 'assets/intro-film/sheetP.webp'};
// panel boxes on each sheet [x0, y0, x1, y1], inset a few pixels inside the black borders
const COLS = {A: [[57, 649], [705, 1298], [1353, 1946]], C: [[73, 666], [708, 1305], [1345, 1941]], P: [[73, 666], [708, 1305], [1346, 1941]]};
const ROWS = {A: [[69, 344], [404, 703], [764, 1061]], C: [[77, 376], [427, 722], [771, 1068]], P: [[77, 330], [384, 681], [771, 1068]]};
const box = (s, n) => { const c = (n - 1) % 3, r = Math.floor((n - 1) / 3); return [COLS[s][c][0], ROWS[s][r][0], COLS[s][c][1], ROWS[s][r][1]]; };

// z0/z1 zoom, (x0,y0)->(x1,y1) centre of view inside the panel (0..1). fx: overlay effect. snd: sound cue.
const SHOTS = [
  {s: 'A', n: 1, d: 6.5, z0: 1.05, z1: 1.25, x0: .62, y0: .55, x1: .52, y1: .58, cap: 'The road to Le Mans', fx: 'drive', snd: 'road'},
  {s: 'A', n: 2, d: 5.0, z0: 1.15, z1: 1.3, x0: .42, y0: .45, x1: .36, y1: .4, fx: 'drive', snd: 'road'},
  {s: 'A', n: 3, d: 5.5, z0: 1.0, z1: 1.35, x0: .55, y0: .55, x1: .68, y1: .62, cap: 'A quiet town', fx: 'drive', snd: 'road'},
  {s: 'A', n: 4, d: 5.5, z0: 1.2, z1: 1.05, x0: .35, y0: .5, x1: .5, y1: .5, fx: 'smoke', snd: 'diesel'},
  {s: 'A', n: 5, d: 5.0, z0: 1.1, z1: 1.35, x0: .45, y0: .48, x1: .5, y1: .45, fx: 'cig', snd: 'diesel'},   // the Frenchman in the van, smoking (owner: this is the panel)
  {s: 'P', n: 5, d: 5.5, z0: 1.05, z1: 1.55, x0: .5, y0: .5, x1: .52, y1: .44, fx: 'radio', snd: 'radio'},
  {s: 'A', n: 7, d: 5.5, z0: 1.2, z1: 1.35, x0: .32, y0: .45, x1: .3, y1: .42, cap: 'Le Mans 8 km', fx: 'drive', snd: 'music'},
  {s: 'A', n: 8, d: 5.0, z0: 1.0, z1: 1.3, x0: .5, y0: .55, x1: .42, y1: .6, fx: 'drive', snd: 'music'},
  {s: 'A', n: 9, d: 6.0, z0: 1.0, z1: 1.45, x0: .5, y0: .5, x1: .63, y1: .3, fx: 'drive', snd: 'music'},
  {black: 1, d: 1.4},
  {s: 'P', n: 9, d: 4.0, z0: 1.25, z1: 1.05, x0: .42, y0: .55, x1: .5, y1: .5, cap: 'Le Mans, 13 June', snd: 'crowd'},
  {s: 'C', n: 1, d: 5.5, z0: 1.0, z1: 1.2, x0: .4, y0: .55, x1: .55, y1: .5, snd: 'crowd'},
  {s: 'C', n: 2, d: 5.0, z0: 1.2, z1: 1.0, x0: .3, y0: .55, x1: .5, y1: .45, snd: 'crowd'},
  {s: 'C', n: 3, d: 4.5, z0: 1.05, z1: 1.25, x0: .5, y0: .5, x1: .62, y1: .5, fx: 'flash', snd: 'crowd'},
  {s: 'C', n: 6, d: 4.0, z0: 1.1, z1: 1.45, x0: .55, y0: .5, x1: .68, y1: .45, snd: 'hush'},
  {s: 'C', n: 7, d: 4.5, z0: 1.15, z1: 1.3, x0: .45, y0: .45, x1: .4, y1: .42, snd: 'hush'},
  {s: 'C', n: 9, d: 5.0, z0: 1.3, z1: 1.45, x0: .5, y0: .3, x1: .5, y1: .34, fx: 'roar', snd: 'roar', title: 1},
];

function load(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); }
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- sound: all synthesised, nothing copyrighted
function makeAudio() {
  const AC = new (window.AudioContext || window.webkitAudioContext)(), out = AC.createGain(); out.gain.value = .8; out.connect(AC.destination);
  const nb = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const noise = (type, f, q) => { const s = AC.createBufferSource(); s.buffer = nb; s.loop = true; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 1; const g = AC.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(out); s.start(); return {g, fl}; };
  const osc = (type, f) => { const o = AC.createOscillator(); o.type = type; o.frequency.value = f; const g = AC.createGain(); g.gain.value = 0; o.connect(g).connect(out); o.start(); return {o, g}; };
  const road = noise('lowpass', 320), wind = noise('bandpass', 900, .6), engine = osc('sawtooth', 52), engF = AC.createBiquadFilter();
  engine.o.disconnect(); engF.type = 'lowpass'; engF.frequency.value = 260; engine.o.connect(engF).connect(engine.g);
  const diesel = osc('square', 31), static_ = noise('bandpass', 2600, .5), crowd = noise('bandpass', 700, .4), roar = osc('sawtooth', 70), roarN = noise('lowpass', 900);
  // a soft period chanson-ish phrase for the radio (simple organ and bass, an original tune)
  const mel = osc('triangle', 440), bass = osc('sine', 110), MEL = [0, 3, 7, 10, 12, 10, 7, 3, 5, 8, 12, 15, 12, 8, 5, 3], BAS = [0, 0, 5, 5, 7, 7, 3, 3];
  const set = (n, v, k = .4) => n.g.gain.setTargetAtTime(v, AC.currentTime, k);
  let cue = '';
  return {
    AC,
    cue(c) { if (c === cue) return; cue = c;
      set(road, c === 'road' || c === 'radio' || c === 'music' ? .16 : 0); set(wind, c === 'road' || c === 'music' ? .05 : 0); set(engine, ['road', 'radio', 'music', 'diesel'].includes(c) ? .05 : 0);
      set(diesel, c === 'diesel' ? .05 : 0); set(static_, c === 'radio' ? .12 : 0, .15); set(crowd, c === 'crowd' ? .14 : c === 'hush' ? .03 : 0, .8);
      set(roar, c === 'roar' ? .09 : 0, .25); set(roarN, c === 'roar' ? .22 : 0, .25); },
    tick(t, shotT, c) {   // music on the radio once the static clears; the engine note wanders a little
      const now = AC.currentTime, on = c === 'music' || (c === 'radio' && shotT > 3.2);
      if (c === 'radio') static_.g.gain.setTargetAtTime(shotT > 3.2 ? .02 : .12 * (.6 + .4 * Math.sin(t * 9)), now, .05);
      const step = Math.max(0, Math.floor(t * 3.2)), base = 220 * Math.pow(2, 2 / 12);
      mel.o.frequency.setTargetAtTime(base * Math.pow(2, MEL[step % MEL.length] / 12), now, .02); bass.o.frequency.setTargetAtTime(base / 2 * Math.pow(2, BAS[Math.floor(step / 2) % BAS.length] / 12), now, .03);
      mel.g.gain.setTargetAtTime(on ? .035 * (.6 + .4 * ((t * 3.2) % 1 < .7)) : 0, now, .05); bass.g.gain.setTargetAtTime(on ? .05 : 0, now, .1);
      engine.o.frequency.setTargetAtTime(50 + Math.sin(t * .7) * 6, now, .3); if (c === 'roar') roar.o.frequency.setTargetAtTime(70 + shotT * 40, now, .2);
    },
    stop() { out.gain.setTargetAtTime(0, AC.currentTime, .5); },
  };
}

// ---------------------------------------------------------------- the player
async function animatic(STYLE, onDone) {
  const cv = document.getElementById('ifCv'), g = cv.getContext('2d'); cv.width = W; cv.height = H;
  const sheets = {}; for (const k in IMG) sheets[k] = await load(IMG[k]);
  const cut = STYLE === 'cut';
  // in the cut style the shots run quicker and have their own moves
  const shots = SHOTS.map(s => ({...s, d: cut ? s.d * (s.card ? .9 : .72) : s.d}));
  let T = 0; for (const s of shots) { s.t0 = T; T += s.d; } const TOTAL = T + (cut ? 3.5 : 4.5);
  const smoke = [], wisps = [], grainC = document.createElement('canvas'); grainC.width = 480; grainC.height = 270;
  const grainG = grainC.getContext('2d'), grainD = grainG.createImageData(480, 270);
  const drawGrain = a => { const p = grainD.data; for (let i = 0; i < p.length; i += 4) { const v = Math.random() * 255; p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = a; } grainG.putImageData(grainD, 0, 0); g.save(); g.globalCompositeOperation = 'overlay'; g.drawImage(grainC, 0, 0, W, H); g.restore(); };

  function panel(s, u, alpha, extraZ = 1, sx = 0, sy = 0) {
    const [x0, y0, x1, y1] = box(s.s, s.n), pw = x1 - x0, ph = y1 - y0, img = sheets[s.s], k = cut ? (u < .5 ? u * 1.25 : .625 + (u - .5) * .75) : ease(u);
    const z = lerp(s.z0, s.z1, k) * extraZ, vw = pw / z, vh = Math.min(ph, vw * (H - 2 * BAR) / W) / (vw * (H - 2 * BAR) / W > ph ? 1 : 1);
    const vh2 = vw * (H - 2 * BAR) / W, useH = Math.min(vh2, ph), useW = useH * W / (H - 2 * BAR);
    let cx = x0 + pw * lerp(s.x0, s.x1, k), cy = y0 + ph * lerp(s.y0, s.y1, k);
    cx = clamp(cx, x0 + useW / 2, x1 - useW / 2); cy = clamp(cy, y0 + useH / 2, y1 - useH / 2);
    g.globalAlpha = alpha; g.drawImage(img, cx - useW / 2, cy - useH / 2, useW, useH, sx, BAR + sy, W, H - 2 * BAR); g.globalAlpha = 1;
  }
  function card(s, u, a) {
    g.globalAlpha = a; g.fillStyle = '#0d0f11'; g.fillRect(0, BAR, W, H - 2 * BAR);
    g.strokeStyle = 'rgba(230,220,200,.35)'; g.setLineDash([18, 14]); g.lineWidth = 3; g.strokeRect(220, BAR + 90, W - 440, H - 2 * BAR - 180); g.setLineDash([]);
    g.fillStyle = '#e8dcc0'; g.textAlign = 'center'; g.font = '600 54px "DIN Condensed","Oswald","Arial Narrow",sans-serif'; g.fillText(s.card, W / 2, H / 2 - 30);
    g.font = '32px Georgia,serif'; g.fillStyle = 'rgba(232,220,192,.8)'; wrap(s.sub, W / 2, H / 2 + 40, 1200, 44); g.globalAlpha = 1;
  }
  function wrap(t, x, y, mw, lh) { const w = t.split(' '); let line = '', yy = y; for (const word of w) { const test = line ? line + ' ' + word : word; if (g.measureText(test).width > mw) { g.fillText(line, x, yy); line = word; yy += lh; } else line = test; } g.fillText(line, x, yy); }

  function fx(s, u, t) {
    if (s.fx === 'smoke' || (cut && s.card && s.snd === 'diesel')) {   // thick black diesel smoke rolling across the van shot
      if (Math.random() < .6) smoke.push({x: W * (.4 + Math.random() * .05), y: H * (.63 + Math.random() * .04), r: 18 + Math.random() * 26, vx: 70 + Math.random() * 90, vy: -30 - Math.random() * 50, a: .35, life: 0});
    }
    if (s.fx === 'radio') {   // the tuning needle sweeps across the Blaupunkt dial, static lines, then it settles on the station
      const [x0, y0, x1, y1] = box('P', 5), k = ease(clamp(u * 1.35, 0, 1)), z = lerp(s.z0, s.z1, cut ? u : ease(u));
      const tune = u < .6 ? .18 + .6 * Math.abs(Math.sin(u * 7)) * (1 - u) + u * .5 : .62;
      g.save(); g.globalAlpha = .9; g.strokeStyle = '#ff5a2a'; g.lineWidth = 5 * z; const nx = W * (.5 + (tune - .5) * .42 * z), ny = H / 2 - 40 * z;
      g.beginPath(); g.moveTo(nx, ny - 70 * z); g.lineTo(nx, ny + 70 * z); g.stroke(); g.restore();
      if (u < .62) { g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 30; i++) g.fillRect(0, BAR + Math.random() * (H - 2 * BAR), W, 1 + Math.random() * 3); }
    }
    if (s.fx === 'flash' && cut && Math.random() < .07) { g.fillStyle = 'rgba(255,250,235,.55)'; g.fillRect(0, BAR, W, H - 2 * BAR); }
    if (s.fx === 'roar') { g.fillStyle = `rgba(255,170,90,${.06 + .05 * Math.sin(t * 30)})`; g.fillRect(0, BAR, W, H - 2 * BAR); }
  }
  function particles(dt) {
    for (let i = smoke.length - 1; i >= 0; i--) { const p = smoke[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += 60 * dt; p.a = .35 * (1 - p.life / 3);
      if (p.a <= 0) { smoke.splice(i, 1); continue; } const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, `rgba(18,18,20,${p.a})`); gr.addColorStop(1, 'rgba(18,18,20,0)'); g.fillStyle = gr; g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
  }

  let audio = null, start = 0, last = 0, playing = false;
  const btn = cv.parentElement?.querySelector('#ifPlay');if(!btn||!cv.isConnected)return;
  btn.onclick = () => { if (playing) return; audio = audio || makeAudio(); audio.AC.resume(); start = performance.now(); last = start; playing = true; btn.style.display = 'none'; smoke.length = 0; requestAnimationFrame(frame); };
  // a still of the first panel behind the play button
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); panel(shots[0], 0, 1);

  function frame(now) {
    const t = Math.max(0, (now - start) / 1000), dt = Math.min(.05, (now - last) / 1000); last = now;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    let i = shots.findIndex(s => t >= s.t0 && t < s.t0 + s.d); if (i < 0) i = shots.length - 1; if (i !== frame.last) { frame.last = i; smoke.length = 0; }
    const s = shots[i], u = clamp((t - s.t0) / s.d, 0, 1), XF = cut ? .12 : 1.1;
    const shake = cut && (s.fx === 'roar' || s.fx === 'drive') ? (s.fx === 'roar' ? 10 : 2.2) : (s.fx === 'roar' ? 4 : 0);
    const sx = shake * (Math.random() - .5), sy = shake * (Math.random() - .5);
    const draw = (s, u, a) => { if (s.black) return; if (s.card) card(s, u, a); else panel(s, u, a, cut && s.fx === 'radio' ? 1 + .25 * u : 1, sx, sy); };
    draw(s, u, 1);
    const n = shots[i + 1]; if (n && t > s.t0 + s.d - XF && !n.black && !s.black) draw(n, 0, clamp((t - (s.t0 + s.d - XF)) / XF, 0, 1));   // dissolve into the next shot
    if (!s.black) fx(s, u, t); particles(dt);
    // fades in and out of black around the black beat and at the very start
    let fade = 0; if (t < 1.2) fade = 1 - t / 1.2; if (s.black) fade = 1; const pb = shots[i - 1]; if (pb && pb.black && u < .25) fade = Math.max(fade, 1 - u / .25);
    if (n && n.black) fade = Math.max(fade, clamp((u - .8) / .2, 0, 1));
    if (cut && i > 0 && t - s.t0 < .09 && !s.black && !pb.black) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, BAR, W, H - 2 * BAR); }   // a hard cut, slightly flashed
    if (fade > 0) { g.fillStyle = `rgba(0,0,0,${fade})`; g.fillRect(0, 0, W, H); }
    // captions, period typeface, lower left
    if (s.cap && !s.black) { const a = clamp(Math.min(u * 4, (1 - u) * 4), 0, 1); g.globalAlpha = a * .92; g.fillStyle = '#f1e6c8'; g.textAlign = 'left'; g.font = 'italic 44px Georgia,serif'; g.fillText(s.cap, 150, H - BAR - 60); g.globalAlpha = 1; }
    // the ending: title, then the hand-off to the game
    if (t > TOTAL - (cut ? 3.5 : 4.5) - .2) { const k = clamp((t - (TOTAL - (cut ? 3.5 : 4.5))) / .6, 0, 1); g.fillStyle = `rgba(0,0,0,${k})`; g.fillRect(0, 0, W, H);
      if (k > .5) { g.globalAlpha = clamp((k - .5) * 2, 0, 1); g.fillStyle = '#f1e6c8'; g.textAlign = 'center'; g.font = '700 120px "DIN Condensed","Oswald","Arial Narrow",sans-serif'; g.fillText('VINGT-QUATRE HEURES', W / 2, H / 2);
        g.font = '36px Georgia,serif'; g.fillText('LE MANS · 1970', W / 2, H / 2 + 70); if ((t * 1.5) % 1 < .6) { g.font = '30px "Arial Narrow",sans-serif'; g.fillText('PRESS START', W / 2, H / 2 + 170); } g.globalAlpha = 1; } }
    g.fillStyle = '#000'; g.fillRect(0, 0, W, BAR); g.fillRect(0, H - BAR, W, BAR);
    drawGrain(cut ? 34 : 22);
    // a soft vignette
    const vg = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    if (audio) { audio.cue(s.black ? '' : s.snd || ''); audio.tick(t, t - s.t0, s.snd); }
    if (0) `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} / ${Math.floor(TOTAL / 60)}:${String(Math.floor(TOTAL % 60)).padStart(2, '0')}`;
    if (!cv.isConnected) {playing=false;audio?.stop();return;} if (t < TOTAL + 2) requestAnimationFrame(frame); else { playing = false; audio.stop(); onDone && onDone(); }
  }
  window.ANIM = {seek(sec) { start = performance.now() - sec * 1000; }, shots, TOTAL};
}

// ---- the Le Mans game's opening (owner 2026-12-19: version 2 plays first, then the title page). Once per visit; Skip or Esc ends it.
(function () {
  const q = new URLSearchParams(location.search);
  let seen = false; try { seen = sessionStorage.getItem('vqh-intro-film') === '1'; } catch (e) {}
  if (!window.__playOptionalFilm && (seen || q.has('go') || q.has('auto') || q.has('render') || q.has('nofilm'))) return; window.__playOptionalFilm=false;
  const ov = document.createElement('div'); ov.id = 'introFilm';
  ov.innerHTML = '<style>#introFilm{position:fixed;inset:0;z-index:9999;background:#000;display:flex;align-items:center;justify-content:center;transition:opacity .9s}#introFilm canvas{width:100vw;height:56.25vw;max-height:100vh;max-width:177.78vh}' +
    '#introFilm button{position:absolute;font:600 24px "Arial Narrow",Arial,sans-serif;letter-spacing:3px;background:rgba(0,0,0,.6);color:#f1e6c8;border:2px solid #f1e6c8;padding:16px 36px;cursor:pointer}#ifPlay{left:50%;top:50%;transform:translate(-50%,-50%)}#ifSkip{right:24px;bottom:22px;font-size:14px!important;padding:8px 16px!important;opacity:.7}</style>' +
    '<canvas id="ifCv"></canvas><button id="ifPlay">▶ PLAY THE OPENING (sound on)</button><button id="ifSkip">SKIP ›</button>';
  let gone = false;
  const done = () => { if (gone) return; gone = true; try { sessionStorage.setItem('vqh-intro-film', '1'); } catch (e) {}
    removeEventListener('keydown', key, true); ov.style.opacity = '0'; setTimeout(() => ov.remove(), 950); window.dispatchEvent(new Event('vqh-intro-done')); };
  const key = e => { if (gone) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.code === 'Escape' || e.code === 'KeyS') done(); else if (e.code === 'Enter' || e.code === 'Space') document.getElementById('ifPlay').click(); };
  addEventListener('keydown', key, true);
  function start() { document.getElementById('ifSkip').onclick = e => { e.stopPropagation(); done(); }; ov.addEventListener('pointerdown', e => e.stopPropagation()); animatic('cut', done).catch(e=>{console.warn('Optional opening unavailable',e);done();}); }
  const mount = () => { document.body.appendChild(ov); start(); };
  if (document.body) mount(); else addEventListener("DOMContentLoaded", mount);
})();

})();