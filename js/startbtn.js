// owner 2026-12-04: a push-to-start button for the start screens, modelled on the switch panel of the owner's Porsche 917
// cockpit photos: black crackle-painted panel, white label plates, and (owner 2026-12-05) one big red enamel push button in a chrome collar.
// The button and the "Enter to start" line both send an ordinary Enter press, so the game does exactly what the key does.
(() => {
  const enter = () => { for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code: 'Enter', key: 'Enter', bubbles: true })); };
  const W = 228, H = 98, S = 2, BX = 54, BY = 49;   // panel size and the push button's centre
  let sd = 917; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w * S; c.height = h * S; const g = c.getContext('2d'); g.scale(S, S); return [c, g]; };
  const disc = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const grad = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const chrome = (g, x, y, r) => grad(g, x - r, y - r, x + r, y + r, ['#f4f4ef', '#8b8d8f', '#d9dad5', '#4a4c4f', '#a9aaa6']);
  const shadow = (g, on) => { g.shadowColor = on ? 'rgba(0,0,0,.75)' : 'transparent'; g.shadowBlur = on ? 7 : 0; g.shadowOffsetX = on ? 2.5 : 0; g.shadowOffsetY = on ? 4 : 0; };
  function screw(g, x, y) { disc(g, x, y, 3.4, '#050505'); disc(g, x, y, 2.7, chrome(g, x, y, 2.7)); const a = rnd() * 3.14, c = Math.cos(a) * 2.1, s = Math.sin(a) * 2.1; g.strokeStyle = '#2b2c2e'; g.lineWidth = .8; g.beginPath(); g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); g.stroke(); }
  // a stuck-on white label plate, yellowed and a little crooked
  function plate(g, x, y, w, h, text, size, tilt) { g.save(); g.translate(x, y); g.rotate(tilt); shadow(g, 1); g.shadowBlur = 2; g.shadowOffsetX = .6; g.shadowOffsetY = 1;
    g.fillStyle = grad(g, 0, -h / 2, 0, h / 2, ['#eeebe0', '#d6d1c0']); g.fillRect(-w / 2, -h / 2, w, h); shadow(g, 0);
    for (let i = 0; i < w * h / 7; i++) { g.fillStyle = 'rgba(90,70,40,' + (rnd() * .16).toFixed(2) + ')'; g.fillRect(-w / 2 + rnd() * w, -h / 2 + rnd() * h, .7, .7); }
    g.fillStyle = '#151412'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + size + 'px "Arial Narrow",Arial,sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '1px'; g.fillText(text, .5, .5, w - 4); g.restore(); }
  function panel() { const [c, g] = canvas(W, H);
    g.fillStyle = '#121213'; g.beginPath(); g.roundRect(1, 1, W - 2, H - 2, 5); g.fill(); g.save(); g.clip();
    for (let i = 0; i < 5200; i++) { const x = rnd() * W, y = rnd() * H; g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.055)' : 'rgba(0,0,0,.4)'; g.fillRect(x, y, .5 + rnd() * 1.1, .5 + rnd() * 1.1); }
    g.fillStyle = grad(g, 0, 0, W * .4, H, ['rgba(255,255,255,.13)', 'rgba(255,255,255,.02)', 'rgba(0,0,0,.3)']); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H, a = rnd() * 6.3, l = 3 + rnd() * 14; g.strokeStyle = 'rgba(200,196,186,' + (.06 + rnd() * .12).toFixed(2) + ')'; g.lineWidth = .4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.restore(); g.strokeStyle = 'rgba(210,208,200,.38)'; g.lineWidth = 1; g.beginPath(); g.roundRect(1.5, 1.5, W - 3, H - 3, 5); g.stroke();
    for (const x of [9, W - 9]) for (const y of [9, H - 9]) screw(g, x, y);
    // the seat of the push button: a drilled recess and a knurled chrome collar
    disc(g, BX, BY, 41, 'rgba(0,0,0,.6)'); shadow(g, 1); disc(g, BX, BY, 38, chrome(g, BX, BY, 38)); shadow(g, 0);
    for (let k = 0; k < 110; k++) { const a = k / 110 * 6.2832; g.strokeStyle = k % 2 ? 'rgba(20,20,22,.55)' : 'rgba(255,255,255,.4)'; g.lineWidth = .8; g.beginPath(); g.moveTo(BX + Math.cos(a) * 33.5, BY + Math.sin(a) * 33.5); g.lineTo(BX + Math.cos(a) * 38, BY + Math.sin(a) * 38); g.stroke(); }
    disc(g, BX, BY, 32.5, chrome(g, BX, BY, -32.5)); disc(g, BX, BY, 29.5, '#030303');
    plate(g, 158, 39, 104, 30, 'START', 22, .012); plate(g, 158, 71, 78, 13, 'ENTER  ↵', 9.5, -.015);
    return c; }
  // the cap: glossy red enamel, slightly domed, a window's reflection across the top and the enamel worn thin at the rim
  function cap() { const R = 28, [c, g] = canvas(R * 2, R * 2); const q = g.createRadialGradient(R - 8, R - 10, 1, R, R, R);
    for (const [p, col] of [[0, '#ff9a80'], [.16, '#e8432c'], [.55, '#b81d12'], [.86, '#6e0c07'], [1, '#3a0503']]) q.addColorStop(p, col); disc(g, R, R, R - .5, q);
    for (let i = 0; i < 360; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * (R - 2); g.fillStyle = rnd() < .5 ? 'rgba(255,220,200,.06)' : 'rgba(40,0,0,.22)'; g.fillRect(R + Math.cos(a) * r, R + Math.sin(a) * r, .8, .8); }
    g.strokeStyle = 'rgba(60,0,0,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(R, R, 20, 0, 7); g.stroke();
    g.save(); g.beginPath(); g.ellipse(R - 2, R - 11, 15, 8, -.25, 0, 7); g.clip(); g.fillStyle = grad(g, 0, R - 19, 0, R - 4, ['rgba(255,255,255,.55)', 'rgba(255,255,255,0)']); g.fillRect(0, 0, R * 2, R * 2); g.restore();
    g.strokeStyle = 'rgba(255,235,220,.5)'; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.arc(R, R, 25, 3.4, 4.7); g.stroke(); return c; }

  const css = document.createElement('style');
  css.textContent = `.sbtn{display:block;position:relative;width:${W}px;height:${H}px;margin:12px 0 4px;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6))}
  .sbtn canvas,.sbtn .ins{position:absolute;display:block}.sbtn .pn{left:0;top:0;width:${W}px;height:${H}px}
  .sbtn .cp,.sbtn .ins{left:${BX - 28}px;top:${BY - 28}px;width:56px;height:56px;border-radius:50%;transition:transform .07s,filter .2s,opacity .07s}
  .sbtn .cp{filter:drop-shadow(1px 4px 3px rgba(0,0,0,.85))}.sbtn .ins{pointer-events:none;opacity:0;box-shadow:inset 0 5px 9px rgba(0,0,0,.75),inset 0 0 0 2px rgba(20,0,0,.45)}
  .sbtn:hover .cp{filter:drop-shadow(1px 4px 3px rgba(0,0,0,.85)) drop-shadow(0 0 9px rgba(255,74,40,.7)) brightness(1.08)}
  .sbtn:active .cp,.sbtn.dn .cp,.sbtn:active .ins,.sbtn.dn .ins{transform:translateY(3px) scale(.95)}.sbtn:active .cp,.sbtn.dn .cp{filter:brightness(.7)}.sbtn:active .ins,.sbtn.dn .ins{opacity:1}
  .sbtn:focus-visible{outline:2px solid #e9a13a}
  #res .go,#trkH{cursor:pointer}#res .go:hover,#trkH:hover{filter:brightness(1.3)}
  #title .go{display:none}#sbHome{display:none}#title.home #sbHome{display:block}#title:not(.home) #sbHome,#title.home #sbTitle{display:none}
  #title #teaserBtn{background:none;border:0;padding:4px 0;font-size:10px;opacity:.55}#title #teaserBtn:hover{opacity:1;color:#efe9d6;text-decoration:underline}
  #res .sbtn{margin-top:8px}
  #title:not(.lm):not(.home) #sbTitle,#title.home #sbHome{position:fixed;right:3vw;bottom:11vh;margin:0}
  @media (max-height:820px){.sbtn{zoom:.86;margin-top:8px}}
  @media (max-height:520px){.sbtn{zoom:.72}}`;
  document.head.appendChild(css);

  // a short mechanical clack as the button bottoms out
  let ac = null;
  function clack() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + .01, out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination);
    const n = ac.createBuffer(1, ac.sampleRate * .04, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 7);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = n; f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 1.4; s.connect(f); f.connect(out); s.start(t);
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(65, t + .06); g.gain.setValueAtTime(.4, t); g.gain.exponentialRampToValueAtTime(.001, t + .08); o.connect(g); g.connect(out); o.start(t); o.stop(t + .1); } catch (e) {} }

  const btns = [];
  function add(after, id, label, line) { if (!after) return; sd = 917; const b = document.createElement('button'); b.type = 'button'; b.className = 'sbtn'; b.id = id; b.tabIndex = -1; b.setAttribute('aria-label', label);
    const p = panel(), k = cap(), ins = document.createElement('i'); p.className = 'pn'; k.className = 'cp'; ins.className = 'ins'; b.append(p, k, ins); after.after(b); btns.push(b);
    // pressed in first, with its clack, then the start: an ordinary Enter press. Blurred, so a later Enter key cannot press it again
    const press = () => { if (b.busy) return; b.busy = 1; b.blur(); b.classList.add('dn'); clack(); setTimeout(() => { b.classList.remove('dn'); b.busy = 0; enter(); }, 160); };
    // owner 2026-12-12: it fires as the button goes down (a click was lost if the finger or mouse moved a little before letting go); a click with no pointer (keyboard) still works
    b.addEventListener('pointerdown', e => { if (e.button === 0) press(); }); b.addEventListener('click', e => { if (!e.detail) press(); }); if (line) line.addEventListener('click', press); }
  const go = document.querySelector('#title .go'), rgo = document.querySelector('#res .go');
  add(go, 'sbTitle', 'Start', go);
  add(document.getElementById('trk'), 'sbHome', 'Confirm', document.getElementById('trkH'));
  add(rgo, 'sbRes', 'Start again', rgo);
  // the real Enter key presses the button on screen too
  addEventListener('keydown', e => { if (e.code !== 'Enter' || !e.isTrusted || e.repeat) return; for (const b of btns) if (b.offsetParent) { b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 160); } }, true);
})();
