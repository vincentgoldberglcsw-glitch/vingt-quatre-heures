/* owner 2026-12-19: the Swing-A-Ling button on the Le Mans car card, and its little panel: free drive or an autopilot lap, radio on or off.
   Talks to the game only through window.VQH_SWING (js/game.js). */
(() => {
  const css = `#swingBtn{display:block;width:100%;margin-top:8px;padding:10px 8px;background:#d9b830;color:#15120c;border:2px solid #15120c;font:900 12px "Helvetica Neue",Arial,sans-serif;letter-spacing:.16em;cursor:pointer;box-shadow:0 2px 0 #15120c}
#swingBtn:hover{background:#f0cc3c}#swingBtn small{display:block;font:italic 11px Georgia,serif;letter-spacing:.03em;margin-top:2px}
#swingPanel{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(8,7,5,.62)}#swingPanel[hidden]{display:none}
#swingPanel .sp{width:min(520px,92vw);background:#efe6cc;color:#1d1a15;border:3px solid #15120c;padding:20px 22px;box-shadow:0 10px 40px rgba(0,0,0,.5);font-family:Georgia,serif}
#swingPanel h2{margin:0;font:900 22px "Helvetica Neue",Arial,sans-serif;letter-spacing:.06em;color:#b3261e}#swingPanel .sub{margin:2px 0 14px;font:italic 14px Georgia,serif}
#swingPanel .modes{display:grid;grid-template-columns:1fr 1fr;gap:10px}#swingPanel .modes button{text-align:left;padding:12px;background:#15120c;color:#efe6cc;border:2px solid #15120c;cursor:pointer;font:700 12px "Helvetica Neue",Arial,sans-serif;letter-spacing:.14em}
#swingPanel .modes button span{display:block;margin-top:6px;font:italic 12px Georgia,serif;letter-spacing:0;color:#d8cfb4}#swingPanel .modes button:hover,#swingPanel .modes button:focus-visible{background:#d9b830;color:#15120c;outline:none}#swingPanel .modes button:hover span{color:#3a3122}
#swingPanel .row{display:flex;align-items:center;justify-content:space-between;margin-top:14px;font:700 11px "Helvetica Neue",Arial,sans-serif;letter-spacing:.16em}
#swingRadio{padding:7px 12px;border:2px solid #15120c;background:#d9b830;font:900 11px "Helvetica Neue",Arial,sans-serif;letter-spacing:.16em;cursor:pointer}#swingRadio.off{background:#efe6cc;color:#6d6455}
#swingClose{background:none;border:0;font:700 11px "Helvetica Neue",Arial,sans-serif;letter-spacing:.16em;cursor:pointer;color:#6d6455}#swingPanel .note{margin-top:10px;font:italic 12px Georgia,serif;color:#6d6455}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const panel = document.createElement('div'); panel.id = 'swingPanel'; panel.hidden = true;
  panel.innerHTML = `<div class="sp" role="dialog" aria-label="Swing-A-Ling radio lap"><h2>SWING-A-LING · RADIO LAP</h2><p class="sub">The mobile record shack takes Le Mans, with Alpha Boys School Radio live from Kingston on its sound system.</p>
<div class="modes"><button type="button" data-auto="0">FREE DRIVE<span>You drive the truck round the circuit.</span></button><button type="button" data-auto="1">AUTOPILOT · ONE LAP<span>Sit back: it drives one lap and the view changes by itself.</span></button></div>
<div class="row"><span>RADIO</span><button type="button" id="swingRadio" aria-pressed="true">ON</button><button type="button" id="swingClose">CLOSE · ESC</button></div>
<p class="note">While driving: B turns the radio on or off; C changes the view; Esc goes back. Parked, click the amp's gain knob.</p></div>`;
  let radio = true;
  const setRadio = v => { radio = v; const b = panel.querySelector('#swingRadio'); b.textContent = v ? 'ON' : 'OFF'; b.classList.toggle('off', !v); b.setAttribute('aria-pressed', v); };
  const close = () => { panel.hidden = true; };
  const open = () => { if (!window.VQH_SWING) return; panel.hidden = false; panel.querySelector('.modes button').focus(); };
  panel.addEventListener('click', e => { if (e.target === panel) close(); });
  panel.querySelector('#swingClose').onclick = close;
  panel.querySelector('#swingRadio').onclick = () => setRadio(!radio);
  panel.querySelectorAll('.modes button').forEach(b => b.onclick = () => { const ok = window.VQH_SWING && window.VQH_SWING.start({ auto: b.dataset.auto === '1', radio }); if (ok) close(); });
  addEventListener('keydown', e => { if (panel.hidden) return; e.stopImmediatePropagation(); if (e.key === 'Escape') close(); }, true);
  document.body.appendChild(panel);
  const add = () => { const at = document.getElementById('raceStart10'); if (!at) return setTimeout(add, 400);
    const b = document.createElement('button'); b.id = 'swingBtn'; b.type = 'button'; b.innerHTML = '♫ SWING-A-LING · RADIO LAP<small>Free drive or autopilot, with live reggae radio</small>';
    b.onclick = e => { e.currentTarget.blur(); open(); }; at.parentNode.insertBefore(b, at); };
  add();
})();
