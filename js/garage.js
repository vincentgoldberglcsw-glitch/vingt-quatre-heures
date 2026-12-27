/* owner 2026-12-27, from the agreed plan: choose a race first, then a car. Race posters on the first sheet, that race's cars on the second.
   Opens by itself on the title page, and with G or CHANGE RACE. Arrows move, Enter chooses, Esc goes back.
   Talks to the game only through window.VQH_GARAGE (js/lemans-game.js). Pictures: assets/inventory/<key>.jpg */
(() => {
  const NOPIC = new Set(['o', 'lh', 'e24', 'ac', 'dump', 'gulf', 'gas', 'scg']);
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
  #gar .r{position:relative;border:0;padding:0;cursor:pointer;overflow:hidden;color:#fff;text-align:left;font:inherit;background:#222}
  #gar .r .i{position:absolute;inset:34% 0 0;background:center/cover no-repeat}
  #gar .r .i::after{content:'';position:absolute;inset:0;background:linear-gradient(var(--c),transparent 45%,transparent 60%,rgba(0,0,0,.72))}
  #gar .r .n{position:absolute;left:12px;right:12px;top:10px;display:flex;justify-content:space-between;font:700 11px Arial;letter-spacing:.08em}
  #gar .r b{position:absolute;left:12px;right:10px;top:30px;font:900 20px/1 'Arial Black',Arial,sans-serif;letter-spacing:-.02em}
  #gar .r em{position:absolute;left:12px;right:12px;bottom:12px;font:italic 14px/1.25 Georgia}
  #gar .r.sel{outline:4px solid #b3241c;outline-offset:2px}
  #gar.races .grid{grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:minmax(230px,calc((min(820px,90vh) - 190px)/2));gap:14px;padding-top:14px}@media(max-width:1000px){#gar.races .grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));grid-auto-rows:230px}}#gar header h2{margin-right:14px}#gar.races nav{display:none}
  #gar .sub{padding:8px 22px 0;font:italic 14px Georgia;color:#6b6252}
  #gar .grid{flex:1;overflow:auto;padding:12px 22px 22px;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;align-content:start}
  #gar .c{background:#f8f2e0;border:1px solid #c9bd9c;cursor:pointer;text-align:left;padding:0;font:inherit;color:inherit;display:flex;flex-direction:column}
  #gar .c .p{aspect-ratio:16/10;background:#2a2620 center/cover no-repeat;display:flex;align-items:center;justify-content:center;color:#cfc4a6;font:italic 18px Georgia;text-align:center;padding:10px;box-sizing:border-box}
  #gar .c .t{padding:7px 9px 9px}
  #gar .c b{display:block;font:700 14px Georgia}
  #gar .c em{font:12px Georgia;color:#6b6252}
  #gar .c small{display:block;font:10px Arial;letter-spacing:.06em;color:#6b6252;margin-top:3px}
  #gar .c:disabled{cursor:not-allowed;opacity:.65}
  #gar .c.sel{outline:3px solid #b3241c;outline-offset:1px}
  #gar .c.cur .t b::after{content:' · DRIVING';font:700 9px Arial;letter-spacing:.14em;color:#b3241c}
  #gar footer{padding:8px 22px;border-top:1px solid #c9bd9c;font:700 10px Arial;letter-spacing:.14em;color:#6b6252}`;
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'gar';
  box.innerHTML = '<div class="sheet"><header><h2></h2><span></span><button type="button">CLOSE</button></header><nav></nav><div class="sub"></div><div class="grid"></div><footer></footer></div>';
  document.body.append(box);
  const $ = q => box.querySelector(q), nav = $('nav'), grid = $('.grid'), sub = $('.sub');
  let groups = [], step = 0, gi = 0, sel = 0;   // step 0: the race; step 1: the car
  const api = () => window.VQH_GARAGE, items = () => step ? groups[gi].cars : groups;
  const pic = k => NOPIC.has(k) ? '' : `background-image:url(assets/inventory/${k}.jpg)`;
  function cols() { const c = grid.children; if (c.length < 2) return 1; const y = c[0].offsetTop; let n = 0; for (const e of c) { if (e.offsetTop !== y) break; n++; } return n || 1; }
  function draw() {
    box.classList.toggle('races', !step); const g = groups[gi], cur = api().current();
    $('h2').textContent = step ? g.t : 'CHOOSE YOUR RACE'; $('header span').textContent = step ? '2 · CHOOSE YOUR CAR' : '1 · THE PROGRAMME';
    sub.textContent = step ? g.s + (g.rivals ? ` · ${g.rivals} rivals` : '') : 'Pick a race, then the car you will take.';
    $('footer').textContent = step ? 'ARROWS CHOOSE · ENTER TAKE THE CAR · ESC BACK TO THE RACES' : 'ARROWS CHOOSE · ENTER SEE THE CARS · ESC CLOSE';
    if (step) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '◄ ALL RACES'; b.onclick = back; nav.replaceChildren(b); }
    grid.replaceChildren(...items().map((c, i) => {
      const e = document.createElement('button'); e.type = 'button';
      if (!step) { e.className = 'r'; e.style.cssText = `background:${c.c};--c:${c.c}`; e.innerHTML = `<div class="i" style="${pic(c.art)}"></div><div class="n"><span>${c.id === 'free' || c.id === 'dev' ? '' : i + 1}</span><span>${c.night ? 'NIGHT · ' : ''}${c.cars.length} CAR${c.cars.length > 1 ? 'S' : ''}</span></div><b>${c.t}</b><em>${c.s}</em>`; }
      else { e.className = 'c' + (c.k === cur ? ' cur' : ''); e.innerHTML = `<div class="p" style="${pic(c.k)}">${NOPIC.has(c.k) ? c.name : ''}</div><div class="t"><b>${c.name.replace(/ · model test/, '')}</b><em>${c.year}</em><small>${[c.eng, c.top ? c.top + ' mph' : ''].filter(Boolean).join(' · ')}</small></div>`; e.disabled = g.id === 'dev'; }
      e.onmouseenter = () => { sel = i; mark(); }; e.onclick = () => take(i); return e;
    }));
    grid.scrollTop = 0; mark();
  }
  function mark() { [...grid.children].forEach((e, i) => e.classList.toggle('sel', i === sel)); grid.children[sel]?.scrollIntoView({block: 'nearest'}); }
  function take(i) {
    if (!step) { gi = i; step = 1; sel = Math.max(0, groups[gi].cars.findIndex(c => c.k === api().current())); draw(); return; }
    const g = groups[gi]; if (g.id === 'dev') return; api().pick(g.id, g.cars[i].k); close();
  }
  function back() { step = 0; sel = gi; draw(); }
  function open() {
    if (!api() || !api().ready()) return; groups = api().groups(); step = 0; gi = Math.max(0, groups.findIndex(g => g.id === api().race())); sel = gi;
    box.classList.add('on'); draw();
  }
  function close() { box.classList.remove('on'); }
  $('header button').onclick = close;
  box.addEventListener('click', e => { if (e.target === box) close(); });
  addEventListener('keydown', e => {
    const on = box.classList.contains('on');
    if (!on) { if (e.code === 'KeyG' && !e.repeat && api() && api().ready() && !document.getElementById('garageDialog')?.open) { e.preventDefault(); e.stopImmediatePropagation(); open(); } return; }
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat && !e.code.startsWith('Arrow')) return;
    const n = items().length, c = cols();
    if (e.code === 'KeyG') close();
    else if (e.code === 'Escape' || e.code === 'Backspace') { if (step) back(); else close(); return; }
    else if (e.code === 'ArrowRight') sel = Math.min(n - 1, sel + 1);
    else if (e.code === 'ArrowLeft') sel = Math.max(0, sel - 1);
    else if (e.code === 'ArrowDown') sel = Math.min(n - 1, sel + c);
    else if (e.code === 'ArrowUp') sel = Math.max(0, sel - c);
    else if (e.code === 'Enter' || e.code === 'Space') { take(sel); return; }
    mark();
  }, true);
  // the first thing on the title page, unless a car was already chosen (coming back from a race) or the page was opened to do something else
  const Q = new URLSearchParams(location.search);
  if (!['model', 'auto', 'go', 'render', 'demo', 'a', 'cinematic'].some(k => Q.has(k))) { const t = setInterval(() => { if (api()?.ready() && !document.body.classList.contains('opening10b')) { clearInterval(t); open(); } }, 250); }
  window.__garage = {open, close};
})();
