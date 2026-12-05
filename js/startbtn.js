// owner 2026-12-04: a push-to-start button for the start screens, modelled on the switch panel of the owner's Porsche 917
// cockpit photos: black crackle-painted panel, a toggle switch, white label plates, a round black push button, a red tag.
// The button and the "Enter to start" line both send an ordinary Enter press, so the game does exactly what the key does.
(() => {
  const enter = () => { for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code: 'Enter', key: 'Enter', bubbles: true })); };
  const W = 272, H = 84, S = 2, BX = 126, BY = 42;   // panel size and the push button's centre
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
    // the toggle switch: hex nut, threaded bush, and a bat lever thrown up, with its label
    const tx = 46, ty = 38; shadow(g, 1); g.fillStyle = chrome(g, tx, ty, 13); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047 + .3; g[k ? 'lineTo' : 'moveTo'](tx + Math.cos(a) * 12.5, ty + Math.sin(a) * 12.5); } g.closePath(); g.fill(); shadow(g, 0);
    disc(g, tx, ty, 8.5, '#3b3c3e'); disc(g, tx, ty, 7.4, chrome(g, tx, ty, -7.4)); disc(g, tx, ty, 4.6, '#141414');
    shadow(g, 1); g.fillStyle = grad(g, tx - 5, 0, tx + 6, 0, ['#6c6e70', '#f6f5ee', '#a5a6a3', '#4d4f52']); g.beginPath(); g.moveTo(tx - 2.6, ty); g.lineTo(tx - 4.6, ty - 21); g.quadraticCurveTo(tx - 1, ty - 28, tx + 3.6, ty - 22); g.lineTo(tx + 2.8, ty); g.closePath(); g.fill(); shadow(g, 0);
    plate(g, tx, 66, 46, 12, 'ZÜNDUNG', 8.5, -.025);
    // the seat of the push button: a drilled recess and a knurled chrome collar
    disc(g, BX, BY, 31, 'rgba(0,0,0,.55)'); shadow(g, 1); disc(g, BX, BY, 28, chrome(g, BX, BY, 28)); shadow(g, 0);
    for (let k = 0; k < 80; k++) { const a = k / 80 * 6.2832; g.strokeStyle = k % 2 ? 'rgba(20,20,22,.55)' : 'rgba(255,255,255,.4)'; g.lineWidth = .8; g.beginPath(); g.moveTo(BX + Math.cos(a) * 24.5, BY + Math.sin(a) * 24.5); g.lineTo(BX + Math.cos(a) * 28, BY + Math.sin(a) * 28); g.stroke(); }
    disc(g, BX, BY, 23.5, chrome(g, BX, BY, -23.5)); disc(g, BX, BY, 21, '#030303');
    plate(g, 197, 34, 68, 25, 'START', 18, .014); plate(g, 197, 62, 46, 11, 'ENTER', 8.5, -.018);
    // the red pull tag on its eye
    g.strokeStyle = '#b9bab6'; g.lineWidth = 1.6; g.beginPath(); g.arc(247, 23, 4.5, 0, 7); g.stroke(); disc(g, 247, 18, 3.2, chrome(g, 247, 18, 3.2));
    g.save(); g.translate(247, 28); g.rotate(-.07); shadow(g, 1); g.fillStyle = grad(g, -7, 0, 7, 0, ['#d63a2c', '#b01f16', '#7e130e']); g.beginPath(); g.roundRect(-7, -2, 14, 38, 2.5); g.fill(); shadow(g, 0); disc(g, 0, 2.5, 2, '#1a0504');
    g.fillStyle = '#f1e9da'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 7px Arial'; g.translate(0, 20); g.rotate(-1.5708); g.fillText('NOT AUS', 0, .5); g.restore();
    return c; }
  // the cap: black, slightly domed, polished by fifty years of thumbs
  function cap() { const R = 20, [c, g] = canvas(R * 2, R * 2); const q = g.createRadialGradient(R - 6, R - 8, 1, R, R, R);
    for (const [p, col] of [[0, '#77777a'], [.22, '#3a3a3d'], [.62, '#151517'], [.9, '#060607'], [1, '#2c2c2f']]) q.addColorStop(p, col); disc(g, R, R, R - .5, q);
    for (let i = 0; i < 260; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * (R - 2); g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.3)'; g.fillRect(R + Math.cos(a) * r, R + Math.sin(a) * r, .8, .8); }
    g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; g.beginPath(); g.arc(R, R, 13.5, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.arc(R, R, 17.5, 3.5, 4.6); g.stroke(); return c; }

  const css = document.createElement('style');
  css.textContent = `.sbtn{display:block;position:relative;width:${W}px;height:${H}px;margin:10px 0 2px;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;touch-action:manipulation;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6))}
  .sbtn canvas{position:absolute;display:block}.sbtn .pn{left:0;top:0;width:${W}px;height:${H}px}.sbtn .cp{left:${BX - 20}px;top:${BY - 20}px;width:40px;height:40px;transition:transform .06s;filter:drop-shadow(1px 3px 2px rgba(0,0,0,.8))}
  .sbtn:hover .cp{filter:drop-shadow(1px 3px 2px rgba(0,0,0,.8)) brightness(1.3)}.sbtn:active .cp,.sbtn.dn .cp{transform:translateY(1.5px) scale(.94);filter:none}.sbtn:focus-visible{outline:2px solid #e9a13a}
  #title .go,#res .go,#trkH{cursor:pointer}#title .go:hover,#res .go:hover,#trkH:hover{filter:brightness(1.3)}
  #title .go{margin-top:12px}#sbHome{display:none}#title.home #sbHome{display:block}#title:not(.home) #sbHome,#title.home #sbTitle{display:none}
  #res .sbtn{margin-top:8px}
  #title:not(.lm):not(.home) #sbTitle,#title.home #sbHome{position:fixed;right:3vw;bottom:11vh;margin:0}
  @media (max-height:820px){.sbtn{zoom:.82;margin-top:6px}}
  @media (max-height:520px){.sbtn{zoom:.72}}`;
  document.head.appendChild(css);

  function add(after, id, label, line) { if (!after) return; sd = 917; const b = document.createElement('button'); b.type = 'button'; b.className = 'sbtn'; b.id = id; b.tabIndex = -1; b.setAttribute('aria-label', label);
    const p = panel(), k = cap(); p.className = 'pn'; k.className = 'cp'; b.append(p, k); after.after(b);
    const press = () => { b.blur(); b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 120); enter(); };   // blurred first, so a later Enter key cannot press it a second time
    b.addEventListener('click', press); if (line) line.addEventListener('click', press); }
  const go = document.querySelector('#title .go'), rgo = document.querySelector('#res .go');
  add(go, 'sbTitle', 'Start', go);
  add(document.getElementById('trk'), 'sbHome', 'Confirm', document.getElementById('trkH'));
  add(rgo, 'sbRes', 'Start again', rgo);
})();
