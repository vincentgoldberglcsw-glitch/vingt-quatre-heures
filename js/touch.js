// Touch controls for phones and tablets. They only appear on a touch screen, and only while driving.
// Left thumb: drag left or right anywhere in the left part of the screen to steer (the further, the more lock; let go and the wheel centres).
// Right thumb: the GAS and BRAKE pedals. Small buttons along the top: camera, reverse (hold), back on the road, weather, pause, menu.
// Everything except steering is sent to the game as the same key presses the keyboard makes, so the game handles it exactly as before;
// steering goes through window.TOUCH, which readInput() in game.js reads like an analogue gamepad stick.
// On the menus, the option rows become tappable (left half / right half = the two arrow keys), START and RACE AGAIN are handled in startbtn.js.
(() => {
  const T = window.TOUCH = { active: false, st: 0 };
  const coarse = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const key = (code, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code, bubbles: true }));
  // A rapid second tap must not be released by the previous tap's timer.
  const tapTimers = new Map();
  const tap = code => {
    if (tapTimers.has(code)) clearTimeout(tapTimers.get(code));
    key(code, true);
    tapTimers.set(code, setTimeout(() => {
      tapTimers.delete(code);
      key(code, false);
    }, 80));
  };
  const releaseTaps = () => {
    for (const [code, timer] of tapTimers) {
      clearTimeout(timer);
      key(code, false);
    }
    tapTimers.clear();
  };

  const css = document.createElement('style');
  css.textContent = `
  #tc{position:fixed;inset:0;z-index:6;pointer-events:none;display:none;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  #tc.on{display:block}
  #tc .zone{position:absolute;left:0;top:18vh;bottom:0;width:46vw;pointer-events:auto;touch-action:none}
  #tc .ring{position:absolute;width:132px;height:132px;margin:-66px 0 0 -66px;border-radius:50%;border:2px solid rgba(239,233,214,.35);background:rgba(0,0,0,.18);display:none}
  #tc .knob{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(239,233,214,.55);box-shadow:0 2px 8px rgba(0,0,0,.4)}
  #tc .hint{position:absolute;left:max(4vw,env(safe-area-inset-left));bottom:calc(11vh + env(safe-area-inset-bottom));font-size:11px;letter-spacing:.16em;color:rgba(239,233,214,.6);text-shadow:0 1px 2px #000}
  #tc .ped{position:absolute;pointer-events:auto;touch-action:none;border-radius:18px;border:2px solid rgba(239,233,214,.45);background:rgba(10,10,10,.32);color:#efe9d6;
    display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px;font-size:12px;font-weight:700;letter-spacing:.2em;box-sizing:border-box}
  #tc .ped.dn{background:rgba(233,161,58,.55);border-color:#e9a13a}
  #tc .gas{right:max(3vw,env(safe-area-inset-right));bottom:calc(10vh + env(safe-area-inset-bottom));width:96px;height:46vh;max-height:190px}
  #tc .brk{right:calc(max(3vw,env(safe-area-inset-right)) + 110px);bottom:calc(10vh + env(safe-area-inset-bottom));width:88px;height:30vh;max-height:130px}
  #tc .bar{position:absolute;top:calc(max(3px,env(safe-area-inset-top)));left:50%;transform:translateX(-50%);display:flex;gap:6px;pointer-events:auto}
  #tc .bar button{width:clamp(44px,13vw,58px);height:44px;border-radius:10px;border:1px solid rgba(239,233,214,.4);background:rgba(10,10,10,.4);color:#efe9d6;font:700 10px Arial,sans-serif;letter-spacing:.08em;padding:0;touch-action:none}
  @media(max-width:440px){#tc .gas{width:23vw}#tc .brk{right:29vw;width:21vw}#tc .bar{gap:3px}}
  #tc .bar button.dn{background:rgba(233,161,58,.55)}
  #tcSkip{position:fixed;z-index:6;right:max(4vw,env(safe-area-inset-right));bottom:calc(10vh + env(safe-area-inset-bottom));display:none;padding:12px 18px;border-radius:10px;border:1px solid rgba(239,233,214,.5);background:rgba(10,10,10,.45);color:#efe9d6;font:700 12px Arial,sans-serif;letter-spacing:.2em}
  #tcRot{position:fixed;z-index:30;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:rgba(0,0,0,.86);color:#efe9d6;font:700 15px Arial,sans-serif;letter-spacing:.16em;text-align:center;padding:24px}
  #tcRot i{font-style:normal;font-size:46px;display:block;transform:rotate(90deg)}
  #tcRot button{margin-top:8px;font:12px Arial,sans-serif;letter-spacing:.14em;color:#9a947f;background:none;border:0}
  body.touch #br{bottom:calc(10vh + env(safe-area-inset-bottom) + min(46vh,190px) + 14px)}
  /* On short screens, fit the road dials between the button bar and the gas pedal.
     The lap or distance readout sits in the gap above the shorter brake pedal. */
  @media (max-height: 600px) and (orientation: landscape) {
    body.touch {
      --dial-top: max(8.4vh, calc(max(3px, env(safe-area-inset-top)) + 48px));
      --gas-top: calc(90vh - env(safe-area-inset-bottom) - min(46vh, 190px));
      --dial-width: min(300px, 52vw, calc((var(--gas-top) - var(--dial-top) - 6px) * 432 / 304));
    }
    body.touch #br #gau {
      top: var(--dial-top);
      right: max(1.2vw, env(safe-area-inset-right));
      width: var(--dial-width) !important;
    }
    body.touch .hud#tr {
      top: calc(var(--dial-top) + var(--dial-width) * 304 / 432 + 4px) !important;
      right: calc(max(3vw, env(safe-area-inset-right)) + 102px) !important;
      line-height: 1.35;
    }
  }
  body.touch #bl{display:none!important}
  body.touch .opt,body.touch .go,body.touch .keys,body.touch #res .go{cursor:pointer}
  body.touch .opt{padding:4px 0}
  body.touch{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  body.touch canvas{touch-action:none}`;
  document.head.appendChild(css);

  const tc = document.createElement('div'); tc.id = 'tc';
  tc.innerHTML = `<div class="zone"><div class="ring"><div class="knob"></div></div><div class="hint">DRAG TO STEER</div></div>
    <div class="ped brk" data-k="ArrowDown">BRAKE</div><div class="ped gas" data-k="ArrowUp">GAS</div>
    <div class="bar"><button data-t="KeyC">CAM</button><button data-h="KeyX">REV</button><button data-t="KeyR">ROAD</button><button data-t="KeyT">SKY</button><button data-t="KeyP">PAUSE</button><button data-t="Escape">MENU</button></div>`;
  if (document.documentElement.hasAttribute('data-offroad')) {
    const gear = tc.querySelector('[data-t="KeyT"]'), desk = tc.querySelector('[data-t="Escape"]');
    gear.dataset.t = 'KeyG'; gear.textContent = 'GEAR';
    desk.dataset.t = 'KeyV'; desk.textContent = 'DESK';
  }
  const skip = document.createElement('button'); skip.id = 'tcSkip'; skip.textContent = 'SKIP ►';
  const rot = document.createElement('div'); rot.id = 'tcRot'; rot.innerHTML = '<i>📱</i>TURN YOUR PHONE SIDEWAYS<br>TO DRIVE<button>OR TAP TO CARRY ON UPRIGHT</button>';
  let rotOK = false; rot.onclick = () => { rotOK = true; rot.style.display = 'none'; };
  skip.onclick = () => tap('Enter');

  // steering: the knob follows the thumb sideways from where it first touched
  const zone = tc.querySelector('.zone'), ring = tc.querySelector('.ring'), knob = tc.querySelector('.knob'), hint = tc.querySelector('.hint');
  let sid = null, sx = 0; const RANGE = 64;
  zone.addEventListener('pointerdown', e => { if (sid !== null) return; sid = e.pointerId; sx = e.clientX; try{zone.setPointerCapture(sid);}catch(_){}
    const r = zone.getBoundingClientRect(); ring.style.left = (e.clientX - r.left) + 'px'; ring.style.top = (e.clientY - r.top) + 'px'; ring.style.display = 'block'; knob.style.transform = ''; T.active = true; T.st = 0; hint.style.display = 'none'; e.preventDefault(); });
  zone.addEventListener('pointermove', e => { if (e.pointerId !== sid) return; const d = Math.max(-RANGE, Math.min(RANGE, e.clientX - sx)); knob.style.transform = `translateX(${d}px)`;
    const k = d / RANGE; T.st = -Math.sign(k) * Math.pow(Math.abs(k), 1.25); });   // a gentle curve: fine control near the centre, full lock at the edge
  const sEnd = e => { if (e.pointerId !== sid) return; sid = null; ring.style.display = 'none'; T.active = false; T.st = 0; };
  zone.addEventListener('pointerup', sEnd); zone.addEventListener('pointercancel', sEnd);
  zone.addEventListener('lostpointercapture', sEnd);
  const release = [() => sEnd({pointerId:sid})];

  // pedals and held buttons: key down while pressed, up when released
  const hold = (el, code) => { let id = null;
    el.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try{el.setPointerCapture(id);}catch(_){} el.classList.add('dn'); key(code, true); e.preventDefault(); if (navigator.vibrate) navigator.vibrate(8); });
    const up = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('dn'); key(code, false); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    release.push(() => { if (id !== null) up({pointerId:id}); });
  };
  const reset = () => { releaseTaps(); release.forEach(fn => fn()); };
  addEventListener('blur', reset);
  addEventListener('pagehide', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  for (const p of tc.querySelectorAll('.ped')) hold(p, p.dataset.k);
  for (const b of tc.querySelectorAll('[data-h]')) hold(b, b.dataset.h);
  for (const b of tc.querySelectorAll('[data-t]')) b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 150); tap(b.dataset.t); });

  // menus: tap the option rows (left half = the first key, right half = the second)
  function menus() {
    for (const o of document.querySelectorAll('#title .opt')) {
      const t = o.textContent, pair = t.includes('CAR CLASS') ? ['KeyV', 'KeyV'] : t.includes('COLOURS') ? ['KeyA', 'KeyD'] : t.includes('WEATHER') ? ['ArrowUp', 'ArrowDown'] : t.includes('STEERING') ? ['BracketLeft', 'BracketRight'] : ['ArrowLeft', 'ArrowRight'];
      o.addEventListener('click', e => { const r = o.getBoundingClientRect(); tap(e.clientX < r.left + r.width / 2 ? pair[0] : pair[1]); });
    }
    const k = document.querySelector('#title .keys'); if (k && !document.getElementById('raceStart10')) k.addEventListener('click', () => tap('Escape'));
  }

  function tick() {
    const V = window.VQH, st = V ? V.state : 'title', driving = coarse && V && !V.home && (st === 'race' || st === 'finish');
    if (tc.classList.contains('on') && (!driving || st !== 'race')) reset();
    tc.classList.toggle('on', driving && st === 'race');
    if (!(driving && st === 'race') && T.active) { T.active = false; T.st = 0; sid = null; ring.style.display = 'none'; }
    skip.style.display = coarse && st === 'intro' ? 'block' : 'none';
    rot.style.display = coarse && !rotOK && driving && innerHeight > innerWidth ? 'flex' : 'none';
    requestAnimationFrame(tick);
  }
  addEventListener('DOMContentLoaded', () => {
    document.body.append(tc, skip, rot); menus();
    if (coarse) { document.body.classList.add('touch');   // the menus say TAP, not CLICK
      for (const el of document.querySelectorAll('#show u,#trkH,#card .ck')) el.innerHTML = el.innerHTML.replace(/CLICK/g, 'TAP'); }
    requestAnimationFrame(tick);
  });
})();
