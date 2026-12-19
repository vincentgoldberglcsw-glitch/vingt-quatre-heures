/* owner 2026-12-19: the Swing-A-Ling's sound system. Self-contained so the whole truck can travel to other games (the tropical realm).
   attachSoundRig(THREE, truck, opts): the plywood speaker cabinet with the slotted amp on top (as the owner's reference picture), standing
     beside the parked truck, with a cable back to it. The amp has jewel lamps and a gain knob that turns 270 degrees when the radio comes on.
     Returns {group, knob, hit, setOn(on), tick(dt)}. Hide group while driving (the rig is packed into the back of the truck).
   SwingRadio({context}): Alpha Boys School Radio, live. With an AudioContext the stream goes through a bass shelf (+7.5 dB at 90 Hz) and a
     soft limiter; if the station's CORS ever fails it falls back to plain playback. States: off, loading, on, error. */
import * as THREE_NS from 'three';

export const STREAM_URL = 'https://alphaboys-live.streamguys1.com/alphaboys.mp3';
export const STATION = 'ALPHA BOYS SCHOOL RADIO';

function label(THREE, w, h, draw, px = 256) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'); draw(g, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function plyTexture(THREE) {   // birch ply face: soft grain, a few knots and scuffs
  return label(THREE, 1, 1, (g, w, h) => {
    g.fillStyle = '#8c6c48'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const y = Math.random() * h, a = .05 + Math.random() * .08; g.strokeStyle = `rgba(${Math.random() < .5 ? '70,48,28' : '170,135,95'},${a})`; g.lineWidth = .6 + Math.random() * 1.6;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * .02 + i) * 3); g.stroke(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(40,28,18,${.05 + Math.random() * .1})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 18, 2 + Math.random() * 7, Math.random() * 3, 0, 7); g.fill(); }
  }, 256);
}

export function attachSoundRig(THREE, truck, opts = {}) {
  THREE = THREE || THREE_NS;
  const at = opts.at || new THREE.Vector3(1.22, 0, -1.42), rotY = opts.rotY ?? (Math.PI / 2 - .38), plug = opts.plug || new THREE.Vector3(.75, .86, -1.7);
  const G = new THREE.Group(); G.name = 'extra_speaker_rig'; G.position.copy(at); G.rotation.y = rotY;
  const std = (c, r, m, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...x });
  const plyMap = plyTexture(THREE), ply = std(0x9c7a58, .84, 0, { map: plyMap }), grain = std(0xc9a77a, .9, 0), dust = std(0x1d1814, .95, 0),
    cone = std(0x16130f, .88, 0), surround = std(0x0c0b0a, .7, 0), cap = std(0x2a2622, .5, .1), chrome = std(0xd8dade, .22, .95),
    chassis = std(0x1c1d1f, .6, .55), face = std(0x262729, .45, .6), cable = std(0x111111, .55, 0);
  const box = (w, h, d, m, x, y, z, p = G) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  // cabinet: 0.56 x 1.00 x 0.46 m, ply faces with lighter end-grain edges
  const CW = .56, CH = 1.0, CD = .46;
  box(CW, CH, CD, ply, 0, CH / 2 + .02, 0);
  for (const sx of [-1, 1]) box(.012, CH, .012, grain, sx * (CW / 2 - .002), CH / 2 + .02, CD / 2 - .002);
  for (const sy of [0, 1]) box(CW, .012, .012, grain, 0, .02 + sy * CH, CD / 2 - .002);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.05, .02, .05, dust, sx * (CW / 2 - .04), .01, sz * (CD / 2 - .04));   // feet
  // two drivers: dark dusty recess, rubber surround, paper cone, dust cap
  const lathe = (pts, m, y) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 40), m); o.rotation.x = Math.PI / 2; o.position.set(0, y, CD / 2); G.add(o); return o; };
  for (const y of [.30, .74]) {
    const r = .185;
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + .03, 40), dust); ring.position.set(0, y, CD / 2 + .001); G.add(ring);
    lathe([[r, .0], [r - .006, .012], [r - .022, .012], [r - .03, .0]], surround, y);
    lathe([[r - .03, .0], [.11, -.04], [.05, -.075], [.0, -.08]], cone, y);
    lathe([[.052, -.072], [.035, -.055], [.0, -.05]], cap, y);
  }
  // the amp on top: 0.46 x 0.15 x 0.30, vents on the lid, a chrome bezel, jewel lamps, small knobs and the gain knob
  const amp = new THREE.Group(); amp.position.set(0, CH + .02, -.02); G.add(amp);
  const AW = .46, AH = .15, AD = .30;
  box(AW, AH, AD, chassis, 0, AH / 2, 0, amp);
  box(AW - .02, AH - .03, .006, face, 0, AH / 2, AD / 2 + .002, amp);
  for (const y of [.006, AH - .006]) box(AW + .01, .012, AD + .01, chrome, 0, y, 0, amp);
  for (let i = 0; i < 9; i++) box(.006, .004, AD * .7, dust, -.16 + i * .04, AH + .001, -.01, amp);
  const lamps = [];
  for (let i = 0; i < 7; i++) { const red = i === 0 || i === 6, m = std(red ? 0x4a110c : 0x5c3408, .2, .1, { emissive: red ? 0xff4500 : 0xff8c00, emissiveIntensity: 0 });
    const l = new THREE.Mesh(new THREE.SphereGeometry(.009, 12, 8), m); l.scale.z = .6; l.position.set(-.15 + i * .05, AH - .035, AD / 2 + .006); amp.add(l);
    const bz = new THREE.Mesh(new THREE.TorusGeometry(.011, .0025, 6, 16), chrome); bz.position.copy(l.position); amp.add(bz); lamps.push({ m, red }); }
  for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.011, .013, .014, 16), chrome); k.rotation.x = Math.PI / 2; k.position.set(-.16 + i * .045, .05, AD / 2 + .01); amp.add(k); }
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(.11, .022), new THREE.MeshStandardMaterial({ roughness: .5, metalness: .3, map: label(THREE, .11, .022, (g, w, h) => {
    g.fillStyle = '#c9a23a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1712'; g.font = `bold ${h * .62}px Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SWING · SOUND', w / 2, h * .54); }) }));
  plate.position.set(.05, .05, AD / 2 + .004); amp.add(plate);
  // the gain knob: chrome skirt, black cap with a white pointer; 0 deg off, 270 deg on
  const knob = new THREE.Group(); knob.name = 'amp_gain_knob'; knob.position.set(.17, .065, AD / 2 + .004); amp.add(knob);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.03, .034, .012, 28), chrome); skirt.rotation.x = Math.PI / 2; skirt.position.z = .006; knob.add(skirt);
  const capK = new THREE.Mesh(new THREE.CylinderGeometry(.022, .025, .026, 28), std(0x111214, .4, .2)); capK.rotation.x = Math.PI / 2; capK.position.z = .02; knob.add(capK);
  const ptr = new THREE.Mesh(new THREE.BoxGeometry(.004, .018, .003), std(0xf2eee2, .4, 0, { emissive: 0xffd9a0, emissiveIntensity: 0 })); ptr.position.set(0, .011, .034); knob.add(ptr);
  const KOFF = 2.356, KON = KOFF - 4.712; knob.rotation.z = KOFF;
  const ledM = std(0x3b150e, .35, .2, { emissive: 0xff4500, emissiveIntensity: .15 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(.006, 10, 8), ledM); led.position.set(.17, .115, AD / 2 + .006); amp.add(led);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(.16, .12, .12), new THREE.MeshBasicMaterial({ visible: false })); hit.name = 'amp_gain_hit'; hit.position.set(.17, .07, AD / 2 + .03); amp.add(hit);
  // cable: out of the back of the amp, down the cabinet, slack along the ground and up into the truck's back room
  G.updateMatrixWorld(true); const inv = new THREE.Matrix4().makeRotationY(-rotY), p = plug.clone().sub(at).applyMatrix4(inv);
  const pts = [[0, CH + .09, -AD / 2 - .07], [-.02, CH * .6, -CD / 2 - .05], [0, .03, -CD / 2 - .12], [p.x * .35, .015, p.z * .35 - .1], [p.x * .75, .02, p.z * .75], [p.x, .4, p.z], [p.x, p.y, p.z]].map(a => new THREE.Vector3(...a));
  const cab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .007, 6, false), cable); cab.castShadow = true; G.add(cab);
  truck.add(G);
  let on = false, k = 0;
  return {
    group: G, knob, hit,
    setOn(v) { on = !!v; },
    tick(dt, err) {
      k += (on ? 1 : -1) * dt * 2.2; k = Math.min(1, Math.max(0, k)); const e = k * k * (3 - 2 * k);
      knob.rotation.z = KOFF + (KON - KOFF) * e;
      for (const l of lamps) { l.m.emissiveIntensity = e * (l.red ? 2.2 : 1.7) * (.9 + .1 * Math.sin(performance.now() * .004 + l.red * 2)); l.m.color.setHex(e > .3 ? (l.red ? 0xff5a26 : 0xffb347) : (l.red ? 0x4a110c : 0x5c3408)); }
      ptr.material.emissiveIntensity = e * .8; ledM.emissiveIntensity = err ? .6 + .4 * Math.sin(performance.now() * .012) : .15 + e * 2;
    },
  };
}

export class SwingRadio {
  constructor({ context = null, output = null, onstate = null } = {}) { this.ctx = context; this.out = output; this.onstate = onstate; this.state = 'off'; this.el = null; this.node = null; this.cors = true; }
  get on() { return this.state === 'on' || this.state === 'loading'; }
  _set(s, msg) { this.state = s; if (this.onstate) this.onstate(s, msg || ''); }
  _chain() {   // bass shelf and a gentle limiter, so the boost never crackles
    const c = this.ctx, src = c.createMediaElementSource(this.el), shelf = c.createBiquadFilter(), lim = c.createDynamicsCompressor(), out = c.createGain();
    shelf.type = 'lowshelf'; shelf.frequency.value = 90; shelf.gain.value = 7.5;
    lim.threshold.value = -14; lim.knee.value = 10; lim.ratio.value = 4; lim.attack.value = .004; lim.release.value = .2; out.gain.value = .9;
    src.connect(shelf); shelf.connect(lim); lim.connect(out); out.connect(this.out || c.destination); this.node = src;
  }
  _click() {   // the mechanical click and a breath of mains hum as the valves warm
    const c = this.ctx; if (!c) return; const t = c.currentTime, n = c.createBuffer(1, c.sampleRate * .03, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * .004));
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = n; g.gain.value = .5; s.connect(g); g.connect(c.destination); s.start(t);
    const o = c.createOscillator(), h = c.createGain(); o.frequency.value = 50; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(.05, t + .08); h.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
    o.connect(h); h.connect(c.destination); o.start(t); o.stop(t + 1.2);
  }
  _make() {
    const el = new Audio(); el.preload = 'none'; if (this.ctx && this.cors) el.crossOrigin = 'anonymous';
    el.addEventListener('playing', () => this._set('on'));
    el.addEventListener('error', () => { if (this.state === 'off') return; if (this.cors && this.ctx) { this.cors = false; this._reset(); this.start(true); } else this._set('error', 'STREAM OFFLINE'); });
    this.el = el; if (this.ctx && this.cors) { try { this._chain(); } catch (_) { this.cors = false; } }
  }
  _reset() { if (this.el) { this.el.pause(); this.el.removeAttribute('src'); this.el.load(); } this.el = null; this.node = null; }
  async start(retry) {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (!retry) this._click();
    if (!this.el) this._make();
    this._set('loading'); this.el.src = STREAM_URL;
    try { await this.el.play(); } catch (e) { if (this.state !== 'off' && !(this.cors && this.ctx)) this._set('error', 'STREAM OFFLINE'); }
  }
  stop() { if (this.state === 'off') return; this._click(); this._set('off'); if (this.el) { this.el.pause(); this.el.removeAttribute('src'); this.el.load(); } }
  toggle() { if (this.on) this.stop(); else this.start(); return this.on; }
}
