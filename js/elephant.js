// The tinplate circus elephant on a brass scooter, from the owner's turntable photos: a lithographed silver elephant (black line-work, red and yellow
// chest blanket and head piece) sitting upright on a brass scooter with a single front wheel and two rear wheels, hands on the bars, trunk straight up
// balancing a red / yellow / blue beach ball on a spindle with three yellow tassels, and a wind-up key standing out of the left side.
// makeTinElephant(THREE) -> {g, tick(t, speed)}: speed is the ground speed in m/s so that the wheels and the key turn with it (0 = parked).
export function makeTinElephant(THREE) {
  const PI = Math.PI, g = new THREE.Group();
  const M = (o) => new THREE.MeshStandardMaterial(o);
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  // the lithographed skin: pale silver tin with a faint pressed pattern and dark hatching, like the toy
  const skinT = tex(256, 256, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d8dadd'); gr.addColorStop(.5, '#aeb2b8'); gr.addColorStop(1, '#cfd2d6'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(40,40,46,.55)'; x.lineWidth = 1.2;
    for (let i = 0; i < 90; i++) { const a = (i * 97) % w, b = (i * 53) % h; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 8, b + 6, a + 4, b + 16); x.stroke(); }
  });
  skinT.wrapS = skinT.wrapT = THREE.RepeatWrapping;
  const skin = M({ map: skinT, color: 0xffffff, metalness: .75, roughness: .32 }),
    red = M({ color: 0xc8261e, metalness: .45, roughness: .35 }),
    yel = M({ color: 0xe8b82a, metalness: .5, roughness: .35 }),
    blue = M({ color: 0x2f7fb8, metalness: .45, roughness: .35 }),
    brass = M({ color: 0xb08a38, metalness: .9, roughness: .3 }),
    black = M({ color: 0x141414, metalness: .1, roughness: .8 }),
    steel = M({ color: 0xa8aaae, metalness: .95, roughness: .28 }),
    ink = M({ color: 0x1b1b20, roughness: .6 }),
    tassel = M({ color: 0xf2c418, roughness: .7 });
  const add = (geo, mat, x, y, z, par = g) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); par.add(o); return o; };
  const ell = (sx, sy, sz, ws = 24, hs = 16) => new THREE.SphereGeometry(1, ws, hs).scale(sx, sy, sz);

  // ---- the brass scooter (the elephant faces +z)
  const sc = new THREE.Group(); g.add(sc);
  const deck = add(ell(.5, .07, .95, 28, 10), brass, 0, .34, -.12, sc);   // the pressed brass deck, rounded at both ends
  add(new THREE.TorusGeometry(.5, .012, 6, 40).scale(1, 1.9, 1).rotateX(PI / 2), steel, 0, .335, -.12, sc);   // (a rim round the deck)
  add(ell(.3, .1, .3, 18, 10), brass, 0, .3, -.62, sc);   // the cowl over the rear axle
  const col = new THREE.Group(); col.position.set(0, .34, .7); col.rotation.x = -.42; sc.add(col);   // the raked steering column
  add(new THREE.CylinderGeometry(.03, .03, 1.15, 10), brass, 0, .575, 0, col);
  add(new THREE.CylinderGeometry(.025, .025, .72, 8).rotateZ(PI / 2), steel, 0, 1.15, 0, col);   // handlebar
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.042, .042, .12, 10).rotateZ(PI / 2), black, s * .38, 1.15, 0, col);   // grips
  // front fork + single front wheel
  const fwheel = new THREE.Group(); fwheel.position.set(0, -.28, .18); col.add(fwheel);
  const mkWheel = (R, W) => { const w = new THREE.Group();
    add(new THREE.CylinderGeometry(R, R, W, 28).rotateZ(PI / 2), black, 0, 0, 0, w);   // the knobby rubber tyre
    for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; const kn = add(new THREE.BoxGeometry(W * 1.08, R * .16, R * .2), black, 0, Math.cos(a) * R, Math.sin(a) * R, w); kn.rotation.x = -a; }
    add(new THREE.CylinderGeometry(R * .5, R * .5, W * 1.06, 20).rotateZ(PI / 2), steel, 0, 0, 0, w); return w; };
  const fw = mkWheel(.17, .1); fwheel.add(fw);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.018, .018, .98, 6), brass, s * .075, .46, -.06, fwheel).rotation.x = .12;
  // rear axle and two big wheels
  const rw = [];
  add(new THREE.CylinderGeometry(.02, .02, 1.3, 8).rotateZ(PI / 2), steel, 0, .24, -.62, sc);
  for (const s of [-1, 1]) { const w = mkWheel(.24, .14); w.position.set(s * .64, .24, -.62); sc.add(w); rw.push(w); }
  // the wind-up key on the left side: a stem and a flat butterfly
  const key = new THREE.Group(); key.position.set(-.78, .42, -.2); sc.add(key);
  add(new THREE.CylinderGeometry(.02, .02, .42, 8).rotateZ(PI / 2), steel, -.2, 0, 0, key);
  const kb = new THREE.Shape(); kb.moveTo(0, 0); kb.bezierCurveTo(.07, .1, .22, .22, .26, .05); kb.lineTo(.26, -.05); kb.bezierCurveTo(.22, -.22, .07, -.1, 0, 0);
  const kg = new THREE.ExtrudeGeometry(kb, { depth: .02, bevelEnabled: false }).rotateY(PI / 2); add(kg, steel, -.42, 0, -.01, key);

  // ---- the elephant, sitting on the deck
  const el = new THREE.Group(); el.position.set(0, .4, -.05); g.add(el);
  add(ell(.36, .5, .4), skin, 0, .5, -.12, el);   // body, upright
  add(ell(.4, .22, .42, 24, 12), skin, 0, .22, .02, el);   // lap
  add(ell(.3, .3, .06, 20, 10), red, 0, .58, .3, el).rotation.x = .1;   // the red chest blanket
  add(new THREE.TorusGeometry(.3, .014, 6, 30), yel, 0, .58, .325, el).scale.set(1, 1.0, 1);
  add(new THREE.TorusGeometry(.36, .02, 6, 30).rotateX(PI / 2), yel, 0, .78, -.1, el).scale.set(1.05, 1, 1.1);   // yellow collar band
  // thighs and shins folded forward; round feet resting on the deck
  for (const s of [-1, 1]) {
    const th = add(ell(.12, .12, .34, 14, 10), skin, s * .2, .22, .35, el); th.rotation.x = .1;
    add(ell(.12, .1, .14, 12, 8), skin, s * .2, .14, .64, el);
    // arm out to the bars: shoulder, forearm
    const up = add(ell(.09, .09, .3, 12, 8), skin, s * .34, .72, .26, el); up.rotation.set(.9, s * .15, 0);
    add(ell(.075, .075, .24, 12, 8), skin, s * .36, .62, .55, el).rotation.x = .35;
    add(ell(.07, .06, .07, 10, 8), skin, s * .37, .56, .7, el);
  }
  // head, big flat ears with red lining, eyes, tusks of nothing: the toy has a printed face
  const hd = new THREE.Group(); hd.position.set(0, 1.12, .02); el.add(hd);
  add(ell(.26, .28, .28), skin, 0, 0, 0, hd);
  add(ell(.2, .14, .2, 16, 10), red, 0, .17, .08, hd);   // red head-piece
  add(new THREE.TorusGeometry(.2, .012, 6, 24), yel, 0, .15, .1, hd).rotation.x = PI / 2.4;
  for (const s of [-1, 1]) {
    const ear = new THREE.Group(); ear.position.set(s * .24, .04, -.04); ear.rotation.y = s * .5; hd.add(ear);
    add(ell(.04, .3, .27, 16, 12), skin, s * .06, 0, 0, ear);
    add(ell(.02, .22, .2, 14, 10), red, s * .09, -.01, .01, ear);
    add(ell(.04, .04, .02, 8, 6), ink, s * .12, .08, .24, hd);   // eye
  }
  // trunk: a tapering column straight up, ridged, with a cupped tip under the ball
  const trunk = new THREE.Group(); trunk.position.set(0, .06, .22); hd.add(trunk);
  const TH = 1.55; const tg = new THREE.CylinderGeometry(.08, .17, TH, 20, 14, true); const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), r = 1 + .08 * Math.sin(y * 38); tp.setX(i, tp.getX(i) * r); tp.setZ(i, tp.getZ(i) * r); } tg.computeVertexNormals();
  add(tg, skin, 0, TH / 2, 0, trunk);
  add(ell(.1, .07, .1, 12, 8), skin, 0, TH, 0, trunk);
  add(new THREE.CylinderGeometry(.012, .012, .38, 6), steel, 0, TH + .1, 0, trunk);   // spindle

  // ---- the ball on the spindle: six gores of red, yellow and blue, wobbling about its tilted axis
  const ballPivot = new THREE.Group(); ballPivot.position.set(0, TH + .42, 0); trunk.add(ballPivot);
  const ball = new THREE.Group(); ball.rotation.z = .22; ballPivot.add(ball);
  const gm = [red, yel, blue, red, yel, blue], BR = .3;
  for (let k = 0; k < 6; k++) ball.add(new THREE.Mesh(new THREE.SphereGeometry(BR, 14, 14, k * PI / 3, PI / 3), gm[k]).translateY(0));
  for (const y of [-1, 1]) add(new THREE.CylinderGeometry(.035, .035, .02, 10), steel, 0, y * BR, 0, ball);   // the metal caps at the poles
  // three yellow tassels hung from the ball's rim, flaring out as it spins
  const tas = [];
  for (let k = 0; k < 3; k++) {
    const a = k / 3 * PI * 2, p = new THREE.Group(); p.position.set(Math.cos(a) * BR * .9, -.03, Math.sin(a) * BR * .9); p.rotation.y = -a; ballPivot.add(p);
    const t = new THREE.Group(); p.add(t);
    add(new THREE.SphereGeometry(.025, 8, 6), tassel, 0, 0, 0, t);
    add(new THREE.ConeGeometry(.07, .5, 10), tassel, 0, -.26, 0, t);
    for (let q = 0; q < 12; q++) { const f = add(new THREE.CylinderGeometry(.005, .003, .62, 3), tassel, (q - 5.5) * .008, -.78, (q % 2 - .5) * .02, t); }
    tas.push({ t, a, ph: k * 2.1 });
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });

  // speed in m/s of the toy (unscaled units are the same as the world scale before the group is enlarged by the caller: the caller passes the world speed / scale)
  let roll = 0, lt = null;
  const o = { g, tick(t, sp = 0) {
    const dt = lt == null ? 0 : Math.min(.1, t - lt); lt = t; roll += sp * dt;   // sp: toy-units per second; wheels roll by the distance covered
    fw.rotation.x = roll / .17; for (const w of rw) w.rotation.x = roll / .24;
    ballPivot.rotation.y = t * 3.2; ball.rotation.x = Math.sin(t * 2.1) * .14; ball.rotation.z = .22 + Math.cos(t * 1.7) * .08;   // slightly off-axis wobble
    ballPivot.position.y = TH + .42 + Math.sin(t * 6) * .004;
    const fl = 1 + Math.sin(t * 2.6) * .15;
    for (const q of tas) { const sw = .45 + .2 * Math.sin(t * 3 + q.ph); q.t.rotation.z = sw * fl; q.t.rotation.x = Math.sin(t * 2.3 + q.ph) * .12; }   // flaring outward with a pendulum sway
    key.rotation.x = -t * (.7 + Math.abs(sp) * .8);   // the key winds slowly round
    return o;
  }, wheels: { fw, rw, key } };
  return o;
}
