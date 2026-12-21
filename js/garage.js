/* owner 2026-12-19: the garage. Every car on the Le Mans page, in four groups, with a picture of each.
   Open with G or the GARAGE button on the programme card; arrows move, Enter takes the car, 1–5 or Tab change group, Esc or G closes.
   Talks to the game only through window.VQH_GARAGE (js/game.js). Pictures: assets/inventory/<key>.jpg */
(() => {
  const NOPIC = new Set(['o', 'lh', 't87', 'e24', 'ac']);   // built inside game.js, no preview picture yet
  const css = document.createElement('style');
  css.textContent = `
  #gar{position:fixed;inset:0;z-index:9000;background:rgba(10,8,6,.86);display:none;font-family:Georgia,'Times New Roman',serif;color:#1d1a15}
  #gar.on{display:flex;align-items:center;justify-content:center}
  #gar .sheet{background:#efe6cc;width:min(1180px,94vw);height:min(820px,90vh);display:flex;flex-direction:column;box-shadow:0 0 0 4px #efe6cc,0 0 0 5px #1d1a15,0 20px 60px rgba(0,0,0,.6)}
  #gar header{display:flex;align-items:baseline;justify-content:space-between;padding:16px 22px 8px;border-bottom:3px double #1d1a15}
  #gar h2{margin:0;font:900 24px Georgia;letter-spacing:.08em}
  #gar header button{margin-left:auto;background:none;color:#20180e;border:1px solid;padding:8px;cursor:pointer}
  #gar header span{font:700 10px Arial;letter-spacing:.16em;color:#6b6252}
  #gar nav{display:flex;gap:6px;padding:10px 22px;border-bottom:1px solid #c9bd9c;flex-wrap:wrap}
  #gar nav button{font:700 11px Arial;letter-spacing:.14em;padding:8px 12px;border:1px solid #1d1a15;background:transparent;color:#1d1a15;cursor:pointer}
  #gar nav button.on{background:#1d1a15;color:#efe6cc}
  #gar nav button i{font-style:normal;opacity:.55;margin-right:6px}
  #gar .sub{padding:8px 22px 0;font:italic 14px Georgia;color:#6b6252}
  #gar .grid{flex:1;overflow:auto;padding:12px 22px 22px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;align-content:start}
  #gar .c{background:#f8f2e0;border:1px solid #c9bd9c;cursor:pointer;text-align:left;padding:0;font:inherit;color:inherit;display:flex;flex-direction:column}
  #gar .c .p{aspect-ratio:16/10;background:#2a2620 center/cover no-repeat;display:flex;align-items:center;justify-content:center;color:#cfc4a6;font:italic 18px Georgia;text-align:center;padding:10px;box-sizing:border-box}
  #gar .c .t{padding:7px 9px 9px}
  #gar .c b{display:block;font:700 14px Georgia}
  #gar .c em{font:12px Georgia;color:#6b6252}
  #gar .c small{display:block;font:10px Arial;letter-spacing:.06em;color:#6b6252;margin-top:3px}
  #gar .c:disabled{cursor:not-allowed;opacity:.65}
  #gar .c.sel{outline:3px solid #b3241c;outline-offset:1px}
  #gar .c.cur .t b::after{content:' · DRIVING';font:700 9px Arial;letter-spacing:.14em;color:#b3241c}
  #gar footer{padding:8px 22px;border-top:1px solid #c9bd9c;font:700 10px Arial;letter-spacing:.14em;color:#6b6252}
  #garBtn{cursor:pointer;font:700 13px Arial;padding:10px;border:1px solid #30271d;color:#efe6cc;background:#1d1a15;margin-top:6px;width:100%;letter-spacing:.12em}`;
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'gar';
  box.innerHTML = '<div class="sheet"><header><h2>LE GARAGE</h2><span>24 HEURES DU MANS · 1970</span><button type="button">CLOSE</button></header><nav></nav><div class="sub"></div><div class="grid"></div><footer>◄ ► ▲ ▼ CHOOSE · ENTER TAKE THE CAR · 1–5 OR TAB GROUP · ESC CLOSE</footer></div>';
  document.body.append(box);
  const nav = box.querySelector('nav'), grid = box.querySelector('.grid'), sub = box.querySelector('.sub');
  let groups = [], gi = 0, sel = 0;
  const api = () => window.VQH_GARAGE;
  function cols() { const c = grid.querySelectorAll('.c'); if (c.length < 2) return 1; const y = c[0].offsetTop; let n = 0; for (const e of c) { if (e.offsetTop !== y) break; n++; } return n || 1; }
  function draw() {
    nav.replaceChildren(...groups.map((g, i) => { const b = document.createElement('button'); b.innerHTML = `<i>${i + 1}</i>${g.t} · ${g.cars.length}`; b.className = i === gi ? 'on' : ''; b.onclick = () => { gi = i; sel = 0; draw(); }; return b; }));
    const g = groups[gi]; sub.textContent = g.s; const cur = api().current();
    grid.replaceChildren(...g.cars.map((c, i) => {
      const e = document.createElement('button'); e.className = 'c' + (i === sel ? ' sel' : '') + (c.k === cur ? ' cur' : '');
      e.innerHTML = `<div class="p" style="${NOPIC.has(c.k) ? '' : `background-image:url(assets/inventory/${c.k}.jpg)`}">${NOPIC.has(c.k) ? c.name : ''}</div><div class="t"><b>${c.name.replace(/ · model test/, '')}</b><em>${c.year}</em><small>${c.eng}${c.top ? ' · ' + c.top + ' km/h' : ''}</small></div>`;
      e.disabled = g.id === 'dev'; e.onmouseenter = () => { sel = i; mark(); }; e.onclick = () => take(i); return e;
    }));
    mark();
  }
  function mark() { grid.querySelectorAll('.c').forEach((e, i) => e.classList.toggle('sel', i === sel)); const s = grid.children[sel]; if (s) s.scrollIntoView({block: 'nearest'}); }
  function take(i) { const g = groups[gi]; if(g.id === "dev") return; api().pick(g.id, g.cars[i].k); close(); }
  function open() {
    if (!api() || !api().ready()) return; groups = api().groups(); const cur = api().current();
    gi = Math.max(0, groups.findIndex(g => g.cars.some(c => c.k === cur))); sel = Math.max(0, groups[gi].cars.findIndex(c => c.k === cur));
    box.classList.add('on'); draw();
  }
  function close() { box.classList.remove('on'); }
  box.querySelector('header button').onclick = close;
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => {
    const on = box.classList.contains('on');
    if (!on) { if (e.code === 'KeyG' && !e.repeat && api() && api().ready() && !document.getElementById('garageDialog')?.open) { e.preventDefault(); e.stopImmediatePropagation(); open(); } return; }
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat && !e.code.startsWith('Arrow')) return;
    const n = groups[gi].cars.length, c = cols();
    if (e.code === 'Escape' || e.code === 'KeyG') close();
    else if (e.code === 'ArrowRight') sel = Math.min(n - 1, sel + 1);
    else if (e.code === 'ArrowLeft') sel = Math.max(0, sel - 1);
    else if (e.code === 'ArrowDown') sel = Math.min(n - 1, sel + c);
    else if (e.code === 'ArrowUp') sel = Math.max(0, sel - c);
    else if (e.code === 'Enter' || e.code === 'Space') { take(sel); return; }
    else if (e.code === 'Tab') { gi = (gi + (e.shiftKey ? groups.length - 1 : 1)) % groups.length; sel = 0; draw(); return; }
    else if (/^Digit[1-5]$/.test(e.code)) { gi = +e.code[5] - 1; sel = 0; draw(); return; }
    mark();
  }, true);
  // the button on the programme card
  const add = () => { const at = document.getElementById('garageOpen'); if (!at) return setTimeout(add, 400); const b = document.createElement('button'); b.id = 'garBtn'; b.type = 'button'; b.textContent = 'GARAGE · ALL CARS (G)'; b.onclick = e => { e.currentTarget.blur(); open(); }; at.before(b); };
  add();
  window.__garage = {open, close};
})();
