// Everything on the storyboard that the game did not already own: the grey 911, the silver corrugated van, the French town,
// the road's poplars and signs, the radio, the ignition switches, the single-seater, the wide wheel, smoke and fire.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { dressOffroad } from '../offroad/dress.js';
import { V3, phys, mesh, tube, head, flatCap, sitter, hand, setHand, limb } from './people.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rbox = (w, h, d, r, m, x, y, z, par) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), m, x, y, z, par);
const box = (w, h, d, m, x, y, z, par) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z, par);
const cyl = (r1, r2, len, m, x, y, z, par, axis, seg = 36) => { const g = new THREE.CylinderGeometry(r1, r2, len, seg); if (axis === 'x') g.rotateZ(Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); return mesh(g, m, x, y, z, par); };
const flat = (w, h, tex, x, y, z, par, o = {}) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .8, ...o }), x, y, z, par);

// ---------------------------------------------------------------- the Porsche, from the game's own modelled 911
export function porsche(shine, paint = 'slate') {
  const D = dressOffroad('p911film', { mp: paint }, { shine }), root = new THREE.Group(), spin = [];
  root.add(D.root);
  for (const w of D.wheels) { const hold = new THREE.Group(); hold.position.copy(w.at); hold.add(w.node); root.add(hold); spin.push([hold, w.r]); }
  root.wheels = []; root.tail = D.tail; root.M = { zR: -1.98 };
  root.roll = d => { for (const [h, r] of spin) h.rotation.x += d / r; };
  root.view = inside => D.view(inside, 0);
  return root;
}
// the man at its wheel: grey hair swept back, dark green lenses, black roll-neck, tan driving gloves
export function driver(o = {}) {
  const hd = o.head || head({ glasses: true, hair: '#2e1d12', hair2: '#4f3422', brow: '#2a1a10', age: .65, seed: 5 });   // owner 2026-12-05: dark brown hair, and a shorter man
  const s = sitter({ head: hd, top: '#0e0e10', turn: o.turn || 0, nod: o.nod, legs: o.legs,
    hands: [{ at: [-.14, .31, .31], dir: [.18, .62, .75], up: [-.85, .1, .35], elbow: [-.26, .15, .13] }, { at: [.15, .31, .31], dir: [-.18, .62, .75], up: [.85, .1, .35], elbow: [.27, .15, .13] }] });
  s.position.set(.33, .498, -.2); s.head = hd; return s;
}

// ---------------------------------------------------------------- drifting smoke: soft sprites that loop, the same at any held second
let PUFF = null;
function puffTex() {
  if (PUFF) return PUFF; const r = seeded(91);
  return PUFF = canvasTex(256, 256, g => { for (let i = 0; i < 170; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 88, x = 128 + Math.cos(a) * q, y = 128 + Math.sin(a) * q, s = 9 + r() * 25, l = Math.max(40, Math.min(255, (y < 128 ? 225 : 130) + (r() - .5) * 150)) | 0, k = g.createRadialGradient(x, y - s * .25, 0, x, y, s); k.addColorStop(0, `rgba(${l},${l},${l},.62)`); k.addColorStop(.65, `rgba(${l * .8 | 0},${l * .8 | 0},${l * .8 | 0},.34)`); k.addColorStop(1, `rgba(${l},${l},${l},0)`); g.fillStyle = k; g.fillRect(x - s, y - s, s * 2, s * 2); } });
}
export function plume(parent, o) {
  const O = { n: 60, color: 0x16141a, life: 3, rise: [0, 1, 0], spread: .3, from: .3, to: 1.6, op: .9, grow: .6, add: false, seed: 3, ...o }, r = seeded(O.seed * 131 + 7), root = new THREE.Group();
  const list = Array.from({ length: O.n }, (_, i) => {
    const m = new THREE.SpriteMaterial({ map: puffTex(), color: O.color, transparent: true, depthWrite: false, opacity: 0, rotation: (r() - .5) * .9, blending: O.add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !O.add });
    const s = new THREE.Sprite(m); s.renderOrder = 5; root.add(s); return { s, ph: (i + r() * .6) / O.n, v: [r() - .5, r() - .5, r() - .5], j: [r() - .5, r() - .5, r() - .5], k: .75 + r() * .55, sp: r() - .5 };
  });
  parent.add(root);
  root.tick = t => { for (const p of list) { const a = (t / O.life + p.ph) % 1, age = a * O.life, e = (1 - Math.exp(-a * 2.2)) / .89;
    p.s.position.set(p.j[0] * O.spread + O.rise[0] * e * O.life + p.v[0] * O.grow * age, p.j[1] * O.spread * .6 + O.rise[1] * e * O.life + p.v[1] * O.grow * age * .6, p.j[2] * O.spread + O.rise[2] * e * O.life + p.v[2] * O.grow * age);
    const z = lerp(O.from, O.to, e) * p.k; p.s.scale.set(z, z, 1); p.s.material.opacity = O.op * Math.min(1, a * 9) * (1 - a) ** .8; p.s.material.rotation += p.sp * .004; } };
  root.tick(0); return root;
}

// ---------------------------------------------------------------- the silver corrugated van
export function van() {
  const root = new THREE.Group(), r = seeded(1948);
  const tin = canvasTex(512, 512, g => { g.fillStyle = '#a9adae'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2200; i++) { g.fillStyle = r() < .5 ? `rgba(70,64,54,${r() * .09})` : `rgba(230,234,236,${r() * .08})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 4 + r() * 30); } });
  const body = phys({ map: tin, metalness: .55, roughness: .45 }), glass = phys({ color: 0x182028, roughness: .06, metalness: .4, clearcoat: 1 }), black = phys({ color: 0x121213, roughness: .8 }), chrome = phys({ color: 0xd8dcdc, metalness: 1, roughness: .2 }), lens = phys({ color: 0xf2eed8, roughness: .1, metalness: .4, emissive: 0xfff0c0, emissiveIntensity: .55 });
  const side = new THREE.Shape(); side.moveTo(-2.15, .52); side.lineTo(-2.15, 2.1); side.quadraticCurveTo(-2.12, 2.3, -1.85, 2.31); side.lineTo(1.12, 2.31); side.quadraticCurveTo(1.38, 2.28, 1.46, 2.08); side.lineTo(1.68, 1.46); side.quadraticCurveTo(1.74, 1.34, 1.9, 1.3); side.quadraticCurveTo(2.2, 1.2, 2.23, .92); side.lineTo(2.23, .52); side.closePath();
  const g = new THREE.ExtrudeGeometry(side, { depth: 1.74, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelOffset: -.06, bevelSegments: 4, curveSegments: 18 }); g.rotateY(-Math.PI / 2); g.translate(.87, 0, 0);
  { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .4, uv.getY(i) * .4); } tin.wrapS = tin.wrapT = THREE.RepeatWrapping;
  mesh(g, body, 0, 0, 0, root);
  for (const sd of [-1, 1]) {
    for (let z = -2.02; z < .62; z += .135) rbox(.03, 1.56, .045, .014, body, sd * .933, 1.36, z, root);
    for (const y of [.6, 2.17]) rbox(.035, .055, 2.74, .015, body, sd * .934, y, -.7, root);
    const win = new THREE.Shape(); win.moveTo(.76, 1.44); win.lineTo(1.54, 1.44); win.lineTo(1.37, 2.02); win.quadraticCurveTo(1.33, 2.1, 1.23, 2.1); win.lineTo(.76, 2.1); win.closePath();
    const wg = new THREE.ShapeGeometry(win); wg.rotateY(-Math.PI / 2); mesh(wg, glass, sd * .936, 0, 0, root).material.side = THREE.DoubleSide;
    tube(win.getPoints(8).concat([win.getPoint(0)]).map(p => V3(sd * .94, p.y, p.x)), .018, black, root, 80, 6);
    tube([[sd * .94, .62, .7], [sd * .94, 2.14, .7]], .008, black, root);
    tube([[sd * .94, .62, 1.62], [sd * .94, 1.38, 1.64]], .008, black, root);
    // front wing, wheel arches and wheels
    for (const z of [1.55, -1.35]) { mesh(new THREE.TorusGeometry(.43, .055, 10, 40, Math.PI), body, sd * .91, .38, z, root).rotation.y = Math.PI / 2;
      cyl(.35, .35, .2, black, sd * .86, .35, z, root, 'x'); mesh(new THREE.TorusGeometry(.28, .07, 14, 40), black, sd * .9, .35, z, root).rotation.y = Math.PI / 2; cyl(.2, .2, .05, body, sd * .965, .35, z, root, 'x'); mesh(new THREE.SphereGeometry(.09, 24, 16), chrome, sd * .98, .35, z, root).scale.x = .55; }
    // lamps on their stalks beside the nose
    mesh(new THREE.SphereGeometry(.135, 28, 20), body, sd * .66, 1.0, 2.18, root).scale.z = .8;
    mesh(new THREE.TorusGeometry(.108, .014, 10, 32), chrome, sd * .66, 1.0, 2.285, root);
    mesh(new THREE.CircleGeometry(.106, 32), lens, sd * .66, 1.0, 2.29, root);
    // windscreen halves
    const ws = box(.7, .5, .02, glass, sd * .385, 1.76, 1.605, root); ws.rotation.x = -.34;
    for (const dy of [-.26, .26]) { const e = box(.74, .035, .035, black, sd * .385, 1.76 + dy * Math.cos(.34), 1.615 - dy * Math.sin(.34), root); e.rotation.x = -.34; }
    tube([[sd * .93, 1.75, 1.36], [sd * 1.08, 1.74, 1.55]], .012, black, root); rbox(.05, .24, .14, .02, black, sd * 1.1, 1.74, 1.57, root);
  }
  for (let y = .6; y < 1.12; y += .075) rbox(.8, .035, .03, .012, black, 0, y, 2.235, root);
  rbox(1.7, .13, .1, .03, black, 0, .5, 2.24, root); rbox(1.74, .13, .1, .03, black, 0, .5, -2.17, root);
  for (let x = -.78; x <= .8; x += .13) rbox(.04, 1.5, .03, .012, body, x, 1.36, -2.19, root);
  flat(.46, .11, canvasTex(460, 110, c => { c.fillStyle = '#0e0e0e'; c.fillRect(0, 0, 460, 110); c.fillStyle = '#e8e4d4'; c.font = '700 70px "Arial Narrow",Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('418 KB 72', 230, 58); }), 0, .72, 2.275, root);
  return root;
}

// ---------------------------------------------------------------- signs
export function noEntry() {
  const g = new THREE.Group(), steel = phys({ color: 0x8b9093, metalness: .8, roughness: .4 });
  cyl(.035, .035, 2.4, steel, 0, 1.2, 0, g);
  const face = canvasTex(512, 512, c => { c.fillStyle = '#e8e4da'; c.beginPath(); c.arc(256, 256, 256, 0, 7); c.fill(); c.fillStyle = '#b4151a'; c.beginPath(); c.arc(256, 256, 238, 0, 7); c.fill(); c.fillStyle = '#efece2'; c.fillRect(86, 214, 340, 84); });
  mesh(new THREE.CircleGeometry(.36, 48), new THREE.MeshStandardMaterial({ map: face, roughness: .35 }), 0, 2.45, .045, g);
  cyl(.36, .36, .03, steel, 0, 2.45, .025, g, 'z', 48);
  return g;
}
const words = (w, h, bg, ink, lines) => canvasTex(w, h, c => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, x, y, px] of lines) { c.font = `700 ${px}px "Helvetica Neue",Arial`; c.fillText(t, x, y, w * .92); } });
export function roadSign() {
  const g = new THREE.Group(), steel = phys({ color: 0x9a9d9c, metalness: .5, roughness: .5 }), white = phys({ color: 0xd9d6cb, roughness: .6 });
  for (const x of [-.9, .6]) cyl(.05, .05, 1.8, white, x, .9, -.05, g);
  const sh = new THREE.Shape(); sh.moveTo(-1.35, -.3); sh.lineTo(1.05, -.3); sh.lineTo(1.4, 0); sh.lineTo(1.05, .3); sh.lineTo(-1.35, .3); sh.closePath();
  mesh(new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false }), white, 0, 1.75, -.03, g);
  const t = words(1024, 256, '#e4e1d6', '#14161a', [['LE MANS  8 KM', 512, 138, 150]]);
  flat(2.3, .56, t, -.12, 1.75, .028, g); const b = flat(2.3, .56, t, -.12, 1.75, -.036, g); b.rotation.y = Math.PI;
  const n = words(256, 128, '#c05a1c', '#f1ede0', [['N 138', 128, 68, 74]]); flat(.55, .27, n, -.5, 2.22, .02, g);
  return g;
}

// ---------------------------------------------------------------- houses
function facade(w, h, o, r) {
  const px = 110;
  return canvasTex(Math.round(w * px), Math.round(h * px), (c, W, H) => {
    c.fillStyle = o.wall; c.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 160; i++) { c.fillStyle = r() < .5 ? `rgba(60,48,36,${r() * .09})` : `rgba(255,250,236,${r() * .08})`; c.fillRect(r() * W, r() * H, 1 + r() * 5, 1 + r() * 9); }
    for (let i = 0; i < w * 3; i++) { const x = r() * W, k = c.createLinearGradient(0, 0, 0, H * .5); k.addColorStop(0, 'rgba(50,42,34,.22)'); k.addColorStop(1, 'rgba(50,42,34,0)'); c.fillStyle = k; c.fillRect(x, 0, 3 + r() * 12, H * (.2 + r() * .4)); }
    const damp = c.createLinearGradient(0, H, 0, H - px * 1.1); damp.addColorStop(0, 'rgba(48,40,30,.5)'); damp.addColorStop(1, 'rgba(48,40,30,0)'); c.fillStyle = damp; c.fillRect(0, H - px * 1.1, W, px * 1.1);
    const cols = Math.max(1, Math.floor(w / 1.7)), cw = W / cols, win = (x, y, ww, wh, door) => {
      c.fillStyle = '#c9c2b0'; c.fillRect(x - ww / 2 - 7, y - 9, ww + 14, wh + 16);
      if (door) { c.fillStyle = o.door; c.fillRect(x - ww / 2, y, ww, wh); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3; c.strokeRect(x - ww * .38, y + 14, ww * .76, wh * .36); c.strokeRect(x - ww * .38, y + wh * .52, ww * .76, wh * .4); return; }
      const k = c.createLinearGradient(x - ww / 2, y, x + ww / 2, y + wh); k.addColorStop(0, '#16191f'); k.addColorStop(.55, '#333c48'); k.addColorStop(1, '#101216'); c.fillStyle = k; c.fillRect(x - ww / 2, y, ww, wh);
      c.fillStyle = '#d8d4c6'; c.fillRect(x - 2, y, 4, wh); for (let j = 1; j < 3; j++) c.fillRect(x - ww / 2, y + wh * j / 3, ww, 3); c.strokeStyle = '#d8d4c6'; c.lineWidth = 4; c.strokeRect(x - ww / 2, y, ww, wh);
      if (o.shut) for (const s of [-1, 1]) { const sx = x + s * (ww * .5 + ww * .27 + 6); c.fillStyle = o.shut; c.fillRect(sx - ww * .24, y - 2, ww * .48, wh + 4); c.fillStyle = 'rgba(0,0,0,.28)'; for (let yy = y + 5; yy < y + wh - 5; yy += 9) c.fillRect(sx - ww * .2, yy, ww * .4, 3); }
      c.fillStyle = 'rgba(40,32,24,.4)'; c.fillRect(x - ww / 2 - 10, y + wh + 7, ww + 20, 6);
    };
    const floors = Math.floor((h - .3) / 1.9);
    for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) { const x = cw * (i + .5), ww = Math.min(cw * .42, px * .85); if (!f && i === (o.doorAt ?? 0) % cols) win(x, H - px * 2.15, ww * 1.12, px * 2.15, true); else win(x, H - px * (f * 1.9 + 1.75), ww, px * 1.2); }
    c.fillStyle = '#b8b09c'; c.fillRect(0, 0, W, 14); if (o.sign) { c.fillStyle = o.signBg || '#4c1c18'; c.fillRect(W * .06, H - px * 2.75, W * .88, px * .44); c.fillStyle = '#e8dcc0'; c.font = `700 ${px * .3}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sign, W / 2, H - px * 2.52, W * .82); }
  });
}
let SLATE = null;
// a house w wide along z, d deep, h to the eaves, its front facing +x
export function house(w, d, h, o, seed) {
  const r = seeded(seed * 313 + 11), g = new THREE.Group();
  SLATE || (SLATE = canvasTex(512, 256, c => { c.fillStyle = '#474a52'; c.fillRect(0, 0, 512, 256); const q = seeded(5); for (let y = 0; y < 256; y += 16) for (let x = (y / 16 % 2) * 12; x < 512; x += 24) { const l = 52 + q() * 38 | 0; c.fillStyle = `rgb(${l},${l + 3},${l + 12})`; c.fillRect(x, y, 22, 15); } }));
  const wall = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.wall), roughness: .92 }), front = new THREE.MeshStandardMaterial({ map: facade(w, h, o, r), roughness: .9 }), end = new THREE.MeshStandardMaterial({ map: facade(d, h, { ...o, sign: null, doorAt: 99 }, r), roughness: .9 });
  mesh(new THREE.BoxGeometry(d, h, w), [front, wall, wall, wall, end, end], 0, h / 2, 0, g);
  const rise = 1.5, sh = new THREE.Shape(); sh.moveTo(-d / 2 - .22, 0); sh.lineTo(0, rise); sh.lineTo(d / 2 + .22, 0); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: w + .1, bevelEnabled: false }); { const uv = rg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .3, uv.getY(i) * .5); }
  SLATE.wrapS = SLATE.wrapT = THREE.RepeatWrapping;
  mesh(rg, [wall, new THREE.MeshStandardMaterial({ map: SLATE, roughness: .7, metalness: .1 })], 0, h, -w / 2 - .05, g);
  const brick = new THREE.MeshStandardMaterial({ color: 0x7d5546, roughness: .9 }), pot = new THREE.MeshStandardMaterial({ color: 0xa65f40, roughness: .8 });
  for (const z of [-w * .38, w * .3]) { box(.42, 1.15, .62, brick, -d * .12, h + 1.25, z, g); for (const dz of [-.15, .15]) cyl(.075, .09, .26, pot, -d * .12, h + 1.94, z + dz, g); }
  box(.09, .09, w, phys({ color: 0x55585c, metalness: .5, roughness: .5 }), d / 2 + .15, h - .02, 0, g); cyl(.045, .045, h, phys({ color: 0x55585c, metalness: .5, roughness: .5 }), d / 2 + .07, h / 2, w / 2 - .12, g);
  return g;
}

function skyDome(top, mid, low, seed) {
  const r = seeded(seed), t = canvasTex(1024, 512, c => { const q = c.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, top); q.addColorStop(.42, mid); q.addColorStop(.52, low); q.addColorStop(1, low); c.fillStyle = q; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 420; i++) { const x = r() * 1024, y = r() * 270, s = 20 + r() * 110, l = r() < .55; c.save(); c.translate(x, y); c.scale(1, .24); const k = c.createRadialGradient(0, 0, 0, 0, 0, s); k.addColorStop(0, l ? 'rgba(226,226,234,.2)' : 'rgba(108,116,140,.2)'); k.addColorStop(1, 'rgba(160,165,180,0)'); c.fillStyle = k; c.fillRect(-s, -s, s * 2, s * 2); c.restore(); } });
  return new THREE.Mesh(new THREE.SphereGeometry(90, 48, 32), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }));
}
// ---------------------------------------------------------------- the French town (its street runs along z; the town lies ahead at -z)
export function townSet(renderer, shine) {
  const scene = new THREE.Scene(), r = seeded(1970), R = (a, b) => a + r() * (b - a);
  const dome = skyDome('#6f7d9a', '#a9b0c0', '#cfcbc8', 12); scene.add(dome);
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.add(skyDome('#7d8aa8', '#c2c8d6', '#5c564e', 4)); scene.environment = pm.fromScene(es, .02).texture; pm.dispose(); scene.environmentIntensity = .75;
  scene.fog = new THREE.Fog(0xaeb2be, 32, 110);
  const hemi = new THREE.HemisphereLight(0xcdd8f0, 0x4c443a, .8); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xf4ead8, 1.5); sun.position.set(7, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 50 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(sun);
  const grit = (base, n, seed) => { const q = seeded(seed), t = canvasTex(512, 512, c => { c.fillStyle = base; c.fillRect(0, 0, 512, 512); for (let i = 0; i < n; i++) { const v = q() < .5 ? 20 : 190; c.fillStyle = `rgba(${v},${v},${v},${q() * .17})`; c.fillRect(q() * 512, q() * 512, 1 + q() * 3, 1 + q() * 3); } for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(15,15,18,.2)'; c.lineWidth = 1 + q() * 2; c.beginPath(); let x = q() * 512, y = q() * 512; c.moveTo(x, y); for (let j = 0; j < 5; j++) c.lineTo(x += q() * 60 - 30, y += q() * 60 - 10); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const ground = (w, l, tex, x, y, z, rep, rough) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(w / rep, l / rep); const m = mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.2, roughness: rough }), x, y, z, scene); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };
  ground(120, 150, grit('#6b665c', 9000, 8), 0, -.02, -40, 6, 1);
  ground(7.4, 130, grit('#4c4c52', 14000, 9), 0, 0, -35, 4, .62);
  const kerb = new THREE.MeshStandardMaterial({ color: 0xb7b0a2, roughness: .85 }), paving = grit('#8d867a', 6000, 21), red = new THREE.MeshStandardMaterial({ map: grit('#9c5c4a', 6000, 33), roughness: .9 });
  // the side street on the left where the van waits opens at z = -4 .. -13
  for (const [x, z0, z1] of [[-4.7, -4, 14], [-4.7, -70, -13], [4.7, -70, 14]]) { ground(1.9, z1 - z0, paving, x, .115, (z0 + z1) / 2, 2.2, .9); box(.16, .13, z1 - z0, kerb, x > 0 ? 3.76 : -3.76, .065, (z0 + z1) / 2, scene); }
  const side = ground(9, 9, grit('#4c4c52', 5000, 9), -8.2, .004, -8.5, 4, .65);
  mesh(new THREE.PlaneGeometry(1.7, 9), red, -4.6, .008, -8.5, scene).rotation.x = -Math.PI / 2;
  for (let z = 12; z > -66; z -= 5.5) { const l = mesh(new THREE.PlaneGeometry(.12, 2.2), new THREE.MeshStandardMaterial({ color: 0xd5d2c6, roughness: .8 }), 0, .006, z, scene); l.rotation.x = -Math.PI / 2; }
  const WALL = ['#c9bda0', '#b8ac98', '#d4c8aa', '#a89c8a', '#c4b494', '#9e968c', '#cfc2a8'], SHUT = ['#6d7c86', '#c8c4b6', '#5b6a58', '#8a4a3a', null], DOOR = ['#4a3426', '#2e3c46', '#5a2a22'];
  let k = 0; const put = (x, z, w, h, d, o, rot) => { const hs = house(w, d, h, o, ++k); hs.position.set(x, 0, z); hs.rotation.y = rot; scene.add(hs); return hs; };
  const opt = (extra = {}) => ({ wall: WALL[r() * WALL.length | 0], shut: SHUT[r() * SHUT.length | 0], door: DOOR[r() * 3 | 0], doorAt: r() * 3 | 0, ...extra });
  for (const s of [-1, 1]) { let z = s < 0 ? -13 : 4, i = 0; if (s < 0) { put(-8, 2, 9, 6.2, 5, opt({ wall: '#c9bda0', shut: '#c8c4b6' }), 0); put(-8, 12, 10, 5, 5, opt(), 0); }
    while (z > -62) { const w = R(4.4, 7.5), h = R(4.2, 6.4); put(s * 8.2, z - w / 2, w, h, 5, opt(i === (s > 0 ? 2 : 1) ? { sign: s > 0 ? 'BAR - TABAC' : 'BOULANGERIE', signBg: s > 0 ? '#7a1f18' : '#23402e' } : {}), s < 0 ? 0 : Math.PI); z -= w + .12; i++; } }
  put(-15.5, -9, 10, 6, 5, opt({ wall: '#cdbf9f', shut: '#6d7c86' }), 0);
  // the end of the street bends away behind a far row
  for (const [x, w, h] of [[-9, 8, 6.4], [-1, 7.6, 5], [7, 8, 7]]) put(x, -66, w, h, 5, opt(), -Math.PI / 2);
  const wire = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: .7 }), post = new THREE.MeshStandardMaterial({ color: 0x5b4a3a, roughness: .9 });
  for (const [x, z] of [[-5.4, -15], [5.4, -6], [-5.4, -34], [5.4, -28], [5.4, -52]]) { cyl(.09, .12, 7.4, post, x, 3.7, z, scene); box(.9, .07, .07, post, x, 7.1, z, scene); }
  for (const dx of [-.35, .35]) for (const [a, b] of [[[-5.4, -15], [5.4, -28]], [[5.4, -6], [-5.4, -15]], [[5.4, -28], [-5.4, -34]], [[-5.4, -34], [5.4, -52]]]) tube([[a[0] + dx, 7.15, a[1]], [(a[0] + b[0]) / 2 + dx, 6.75, (a[1] + b[1]) / 2], [b[0] + dx, 7.15, b[1]]], .012, wire, scene, 30, 4);

  const car = porsche(shine); scene.add(car);
  const truck = van(); scene.add(truck);
  const sign = noEntry(); scene.add(sign);
  const smoke = new THREE.Group(); scene.add(smoke);
  const black = [plume(smoke, { n: 150, color: 0x1c1a20, life: 3.4, rise: [.62, .52, -.1], spread: .45, from: .3, to: 1.9, op: .96, grow: .42, seed: 4 }),
    plume(smoke, { n: 60, color: 0x565058, life: 4.2, rise: [.7, .6, .05], spread: .9, from: .4, to: 2.2, op: .55, grow: .5, seed: 8 })];
  // the old man in the van's cab: flat cap, grey, a cigarette, the smoke rolling past outside
  const man = new THREE.Group(); scene.add(man);
  const hd = head({ hair: '#8f8c88', hair2: '#cac6c0', age: 1, skin: '#9d8a80', brow: '#8a8580', seed: 31 }); hd.add(flatCap('#3b3e46'));
  const cig = new THREE.Group(); cig.position.set(-.004, -.052, .095); cig.rotation.set(.16, -1.25, 0); hd.add(cig);
  cyl(.0042, .0042, .07, phys({ color: 0xe9e5da, roughness: .8 }), 0, 0, .036, cig, 'z', 12); cyl(.0044, .0044, .006, new THREE.MeshStandardMaterial({ color: 0x331008, emissive: 0xff5a14, emissiveIntensity: 1.6 }), 0, 0, .073, cig, 'z', 12);
  const mouth = V3(-.004, -.052, .095), tip = V3(0, 0, .045).applyEuler(cig.rotation).add(mouth);
  const s = sitter({ head: hd, top: '#2a2c34', sheen: '#555a68', skin: '#958278', glove: '#988478', holes: false, legs: false, nod: .08, turn: .1,
    hands: [{ at: [-.155, .505, .135], dir: [.58, .8, .06], up: [-.35, .2, .92], elbow: [-.22, .23, .14], curl: .55 }, { at: [.17, .2, .3], dir: [-.2, .2, 1], up: [0, 1, 0], elbow: [.26, .14, .08] }] });
  man.add(s); s.children.forEach(o => { if (o.type === 'Group' && o.children.length > 12 && o.position.y > .3) o.scale.setScalar(.84); });
  const wisp = plume(man, { n: 46, color: 0xc2ccdc, life: 3.2, rise: [-.075, .115, .01], spread: .006, from: .012, to: .12, op: .45, grow: .026, seed: 17 });
  const cab = new THREE.Group(); man.add(cab);
  const paint = phys({ color: 0x5c646c, metalness: .5, roughness: .5 }), rubber = phys({ color: 0x0b0b0c, roughness: .6 });
  const bar = (a, b, rad, m = paint) => tube([a, b], rad, m, cab, 8, 10);
  bar([-.6, .3, .42], [-.42, .98, .3], .035); bar([-.42, .98, .3], [.62, .98, .3], .045); bar([.5, .27, .42], [.62, .98, .3], .03); bar([-.8, .26, .42], [.8, .26, .42], .05); bar([-.8, .3, .42], [.8, .3, .42], .014, rubber); bar([-.6, .1, -.24], [-.6, 1, -.24], .05);
  box(1.8, .5, .08, paint, 0, .0, .45, cab); box(1.9, .08, 1.1, paint, 0, 1.06, -.05, cab); box(1.9, 1.2, .06, phys({ color: 0x20242a, roughness: .9 }), 0, .5, -.62, cab).visible = false;
  const fill = new THREE.PointLight(0xe8e4ee, 1.1, 2.6); fill.position.set(-1.05, .85, .3); man.add(fill);
  s.position.set(0, 0, 0); wisp.position.copy(tip).applyEuler(hd.rotation).add(V3(0, .652, .022));
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, .06, 200);

  // shot: 'enter' (A3), 'smoke' (A4), 'cab' (A5)
  function frame(shot, u, t, aspect) {
    const e = u * u * (3 - 2 * u);
    man.visible = shot === 'cab'; sign.visible = shot === 'enter'; smoke.visible = shot !== 'enter';
    let focus, ap, fov;
    if (shot === 'enter') {
      truck.position.set(-6.5, 0, -9); truck.rotation.y = Math.PI * .08; car.position.set(.9, 0, lerp(-10.5, -3.2, e)); car.rotation.y = -.1; car.roll(.09);
      sign.position.set(2.12, -.1, 2.9); sign.rotation.y = -.12; sign.scale.setScalar(1.05);
      camera.position.set(.1 - .25 * e, 1.75, 8.2 - .5 * e); camera.lookAt(-.25, 1.38, -6); fov = 34; focus = camera.position.distanceTo(car.position); ap = .006;
    } else if (shot === 'smoke') {
      truck.position.set(lerp(-3.0, -4.1, e), 0, -3.2 + .3 * e); truck.rotation.y = -1.36; car.position.set(3.0, 0, lerp(-12.5, -7.2, e)); car.rotation.y = -.3; car.roll(.07);
      smoke.position.set(truck.position.x + 2.25, .6, truck.position.z + .35); for (const q of black) q.tick(t + 6);
      camera.position.set(.1 + .2 * e, 1.5, 7.3 - .7 * e); camera.lookAt(-.45, 1.45, -4); fov = 39; focus = 11; ap = .006;
    } else {
      truck.position.set(0, -20, 0); car.position.set(3.4, 0, -22); car.rotation.y = -.2;
      man.position.set(-.4, .86, -2); man.rotation.y = .34; smoke.position.set(-2.9, .5, -5.3); for (const q of black) q.tick(t + 9); wisp.tick(t + 4);
      const c = man.localToWorld(V3(lerp(-.22, -.15, e), .72, lerp(1.12, .96, e))); camera.position.copy(c); camera.lookAt(man.localToWorld(V3(-.02, .605, 0))); fov = 29; focus = c.distanceTo(man.localToWorld(V3(0, .66, .12))); ap = .018;
    }
    if (aspect < 1.5) fov = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 1.6 / Math.max(.7, aspect)) * 180 / Math.PI;
    camera.fov = fov; camera.aspect = aspect; camera.position.y += Math.sin(t * 23) * .002; camera.updateProjectionMatrix();
    return { scene, camera, focus, aperture: ap, exposure: shot === 'cab' ? 1.0 : .95, maxr: .018 };
  }
  return { frame };
}

// ---------------------------------------------------------------- the radio and the ignition switches (their own small sets)
function benchScene(env, seed) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .55; scene.background = new THREE.Color(0x07080a);
  const key = new THREE.DirectionalLight(0xdfe8ff, 2.1); key.position.set(-2, 4, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: .5, far: 12 }); key.shadow.bias = -.0004; key.shadow.radius = 4; scene.add(key);
  const low = new THREE.DirectionalLight(0xffa860, .55); low.position.set(3, -1, 2); scene.add(low);
  return scene;
}
const vinyl = (base, seed) => { const r = seeded(seed), t = canvasTex(512, 512, c => { c.fillStyle = base; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 16000; i++) { c.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.14)'; c.beginPath(); c.arc(r() * 512, r() * 512, .8 + r() * 1.6, 0, 7); c.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: t, bumpScale: 1.4, roughness: .62, clearcoat: .1 }); };
const dialTex = (label, max, seed) => canvasTex(512, 512, c => { c.translate(256, 256); c.fillStyle = '#0c0d0e'; c.beginPath(); c.arc(0, 0, 256, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#d9d6c8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 40px Arial';
  for (let i = 0; i <= 40; i++) { const a = Math.PI * .75 + i / 40 * Math.PI * 1.5, big = i % 5 === 0; c.lineWidth = big ? 7 : 3; c.beginPath(); c.moveTo(Math.cos(a) * 232, Math.sin(a) * 232); c.lineTo(Math.cos(a) * (big ? 196 : 212), Math.sin(a) * (big ? 196 : 212)); c.stroke(); if (big) c.fillText(String(Math.round(i / 40 * max)), Math.cos(a) * 158, Math.sin(a) * 158); }
  c.font = '700 30px Arial'; c.fillText(label, 0, 92); });
function gauge(par, x, y, z, r, label, max, ang) {
  const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); const chrome = phys({ color: 0xc8ccce, metalness: 1, roughness: .16 });
  mesh(new THREE.CircleGeometry(r, 56), new THREE.MeshStandardMaterial({ map: dialTex(label, max), roughness: .5 }), 0, 0, .006, g);
  mesh(new THREE.TorusGeometry(r * 1.05, r * .075, 14, 64), chrome, 0, 0, .012, g);
  const n = new THREE.Group(); n.position.z = .016; n.rotation.z = ang; g.add(n); box(r * .035, r * .82, .003, new THREE.MeshStandardMaterial({ color: 0xe8641e, emissive: 0x7a2c08 }), 0, r * .32, 0, n); mesh(new THREE.SphereGeometry(r * .11, 20, 14), phys({ color: 0x0b0b0c, roughness: .3 }), 0, 0, .004, g);
  return n;
}
const knob = (par, x, y, z, r) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); const chrome = phys({ color: 0xd0d3d4, metalness: 1, roughness: .2 }), black = phys({ color: 0x0c0c0d, roughness: .35, clearcoat: .6 });
  cyl(r * 1.45, r * 1.55, r * .35, chrome, 0, 0, 0, g, 'z'); cyl(r, r * 1.12, r * 1.2, black, 0, 0, r * .7, g, 'z'); cyl(r * .62, r * .62, r * .12, chrome, 0, 0, r * 1.34, g, 'z');
  for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; box(r * .07, r * .07, r * 1.05, black, Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06, r * .68, g); } return g; };
const dialStrip = () => canvasTex(1536, 600, c => {
  c.fillStyle = '#17110c'; c.fillRect(0, 0, 1536, 600); const k = c.createLinearGradient(0, 0, 0, 600); k.addColorStop(0, 'rgba(255,180,90,.2)'); k.addColorStop(.5, 'rgba(255,190,110,.06)'); k.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = k; c.fillRect(0, 0, 1536, 600);
  c.fillStyle = c.strokeStyle = '#ead9b4'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = '700 64px "Helvetica Neue",Arial'; c.fillText('BLAUPUNKT  Frankfurt TR De Luxe', 768, 66);
  const row = (name, y, marks) => { c.font = '700 54px Arial'; c.fillText(name, 92, y); c.fillText(name === 'FM' ? 'AM' : name, 1452, y); c.lineWidth = 3; c.beginPath(); c.moveTo(180, y + 4); c.lineTo(1370, y + 4); c.stroke(); c.font = '600 34px Arial';
    marks.forEach((m, i) => c.fillText(m, 220 + i * 1110 / (marks.length - 1), y - 34)); for (let i = 0; i <= 80; i++) c.fillRect(190 + i * 14.6, y + 8, 2, i % 5 ? 14 : 26); };
  row('AM', 180, ['53', '60', '70', '80', '100', '120', '140', '160']); row('FM', 300, ['88', '90', '92', '95', '98', '101', '104']); row('LW', 408, ['15', '18', '21', '24', '27', '30']); });
export function radioSet(env) {
  const scene = benchScene(env), dash = vinyl('#1a1d21', 71), chrome = phys({ color: 0xcfd3d4, metalness: 1, roughness: .18 }), black = phys({ color: 0x0b0b0c, roughness: .4 });
  mesh(new THREE.PlaneGeometry(4, 2.4), dash, 0, 0, -.06, scene);
  const unit = new THREE.Group(); scene.add(unit);
  rbox(.62, .29, .07, .02, chrome, 0, 0, -.025, unit); rbox(.59, .262, .08, .016, black, 0, 0, -.015, unit);
  const dial = dialStrip(); mesh(new THREE.PlaneGeometry(.45, .176), new THREE.MeshStandardMaterial({ map: dial, emissive: 0xffffff, emissiveMap: dial, emissiveIntensity: .75, roughness: .4 }), 0, .033, .027, unit);
  rbox(.47, .008, .012, .003, chrome, 0, .125, .028, unit); rbox(.47, .008, .012, .003, chrome, 0, -.058, .028, unit); for (const s of [-1, 1]) rbox(.008, .19, .012, .003, chrome, s * .232, .033, .028, unit);
  const needle = box(.0035, .15, .004, new THREE.MeshStandardMaterial({ color: 0xd8321c, emissive: 0xc02a10, emissiveIntensity: 1.2 }), 0, .022, .034, unit);
  ['AFN', 'M', 'F', 'FM', 'S', 'B'].forEach((n, i) => { const x = -.165 + i * .066; rbox(.056, .04, .035, .006, chrome, x, -.095, .02, unit); flat(.046, .028, canvasTex(128, 80, c => { c.fillStyle = i ? '#17181a' : '#7a2014'; c.fillRect(0, 0, 128, 80); c.fillStyle = '#e8e2ce'; c.font = '700 46px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 43, 116); }), x, -.095, .039, unit); });
  const kl = knob(unit, -.39, .01, .0, .052), kr = knob(unit, .39, .01, .0, .052);
  rbox(1.7, .025, .06, .008, chrome, 0, .205, -.03, scene); rbox(1.7, .03, .06, .008, black, 0, -.2, -.03, scene);
  // the tuning shot: wood-rimmed wheel and dials to the left, a gloved hand on the right-hand knob
  const cock = new THREE.Group(); scene.add(cock);
  const grain = canvasTex(1024, 64, c => { c.fillStyle = '#7a4a24'; c.fillRect(0, 0, 1024, 64); const q = seeded(44); for (let i = 0; i < 700; i++) { c.strokeStyle = q() < .6 ? 'rgba(52,26,10,.45)' : 'rgba(190,134,76,.4)'; c.lineWidth = .6 + q() * 2; const y = q() * 64; c.beginPath(); c.moveTo(q() * 1024, y); c.bezierCurveTo(q() * 1024, y + q() * 8 - 4, q() * 1024, y + q() * 8 - 4, q() * 1024, y); c.stroke(); } });
  grain.wrapS = THREE.RepeatWrapping; grain.repeat.set(2, 1);
  const wheel = new THREE.Group(); wheel.position.set(-.98, -.14, .24); wheel.rotation.set(-.14, .1, 0); cock.add(wheel);
  mesh(new THREE.TorusGeometry(.56, .033, 20, 150), phys({ map: grain, roughness: .22, clearcoat: 1, clearcoatRoughness: .05 }), 0, 0, 0, wheel);
  for (const a of [.12, -.85]) { const m = box(.5, .075, .018, phys({ color: 0x9ba0a2, metalness: .9, roughness: .35 }), Math.cos(a) * .28, Math.sin(a) * .28, -.03, wheel); m.rotation.z = a; for (let i = 0; i < 3; i++) { const h = mesh(new THREE.CircleGeometry(.019, 20), black, Math.cos(a) * (.19 + i * .1), Math.sin(a) * (.19 + i * .1), -.019, wheel); h.castShadow = false; } }
  cyl(.13, .15, .08, black, 0, 0, -.03, wheel, 'z');
  gauge(cock, -.92, .13, -.04, .155, 'TEMP', 150, .7); const rev = gauge(cock, -.55, .17, -.04, .185, 'U/min x100', 80, .9); gauge(cock, -.2 - .46, -.22, -.045, .1, 'OIL', 10, -.4);
  const leather = phys({ color: 0x7a5230, roughness: .5, clearcoat: .3 }), jumper = phys({ color: 0x121215, roughness: .95, sheen: .6, sheenColor: new THREE.Color(0x34353e) });
  const grip = new THREE.Group(); cock.add(grip);
  const h = hand(leather, { mirror: true, curl: .62, holes: true }); h.scale.setScalar(1.35); setHand(h, [.53, -.115, .17], [-.72, .56, -.28], [.1, .35, 1]); grip.add(h);
  limb([.545, -.128, .178], [.66, -.215, .24], .044, .047, leather, grip); limb([.65, -.205, .236], [1.15, -.52, .5], .057, .085, jumper, grip);
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, .05, 20);
  // close: the radio alone, square on (B5); otherwise the hand tuning it, pushing in (A6)
  function frame(close, u, t, aspect) {
    const e = u * u * (3 - 2 * u); cock.visible = !close;
    needle.position.x = close ? .06 + .004 * Math.sin(t * 2) : -.16 + .25 * e + .035 * Math.sin(t * 5.3) * (1 - e);
    kr.rotation.z = -needle.position.x * 14; kl.rotation.z = .5; rev.rotation.z = .85 + .05 * Math.sin(t * 9) + .02 * Math.sin(t * 23);
    grip.rotation.z = close ? 0 : .01 * Math.sin(t * 5.3) * (1 - e);
    const p = close ? V3(0, 0, lerp(1.4, 1.24, e)) : V3(lerp(-.2, .08, e), lerp(.1, .03, e), lerp(2.25, 1.42, e)), l = close ? V3(0, 0, 0) : V3(lerp(-.22, .13, e), lerp(-.02, .0, e), 0);
    if (aspect < 1.6) p.sub(l).multiplyScalar(1.6 / Math.max(.6, aspect)).add(l);
    camera.aspect = aspect; camera.position.copy(p); camera.position.x += Math.sin(t * 19) * .0016; camera.position.y += Math.sin(t * 27) * .0014; camera.lookAt(l); camera.updateProjectionMatrix();
    return { scene, camera, focus: p.distanceTo(V3(l.x, l.y, .04)), aperture: close ? .012 : .028, exposure: 1.0 };
  }
  return { frame };
}
export function switchSet(env) {
  const scene = benchScene(env), panel = vinyl('#23262a', 12), red = phys({ color: 0x9c1e14, roughness: .22, clearcoat: 1 }), chrome = phys({ color: 0xcfd2d4, metalness: 1, roughness: .2 }), black = phys({ color: 0x0a0a0b, roughness: .5 });
  mesh(new THREE.PlaneGeometry(4, 1.3), panel, 0, -.33, -.05, scene);
  const cowl = new THREE.Shape(); cowl.moveTo(-2, .24); cowl.quadraticCurveTo(-.4, .45, .4, .4); cowl.quadraticCurveTo(1.2, .35, 2, .1); cowl.lineTo(2, 1.2); cowl.lineTo(-2, 1.2); cowl.closePath();
  mesh(new THREE.ExtrudeGeometry(cowl, { depth: .22, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 40 }), red, 0, 0, -.12, scene);
  tube([[-2, .215, .09], [-.4, .425, .1], [.4, .375, .1], [2, .075, .09]], .022, black, scene, 60, 10);
  const sw = [];
  [-.58, -.3, -.02, .26].forEach((x, i) => {
    const y = -.04 + .012 * i;
    cyl(.07, .075, .018, chrome, x, y, -.038, scene, 'z'); cyl(.048, .05, .026, chrome, x, y, -.026, scene, 'z', 6);
    const lever = new THREE.Group(); lever.position.set(x, y, -.012); scene.add(lever);
    limb([0, 0, 0], [0, 0, .075], .017, .015, chrome, lever); limb([0, 0, .068], [0, 0, .165], .027, .03, red, lever); sw.push(lever);
    for (let k = 0; k < 2; k++) cyl(.009, .009, .012, chrome, x - .1 + k * .2, y + .125, -.042, scene, 'z', 14);
    flat(.12, .045, words(240, 90, '#c9c5b6', '#141414', [[['FUEL 1', 'FUEL 2', 'IGNITION', 'PUMP'][i], 120, 48, 42]]), x, y - .14, -.045, scene);
  });
  const t1 = gauge(scene, .66, -.03, -.045, .17, 'U/min x100', 100, 2.2); gauge(scene, 1.05, -.07, -.047, .13, 'OIL', 10, 1.4);
  const glove = phys({ color: 0xe4ded0, roughness: .75, sheen: .5 }), suit = phys({ color: 0x9fc4dc, roughness: .9, sheen: .4 });
  const grip = new THREE.Group(); scene.add(grip);
  const h = hand(glove, { mirror: true, curl: .72, holes: false, point: 0 }); h.scale.setScalar(1.75); grip.add(h);
  const arm = new THREE.Group(); grip.add(arm);
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, .05, 20);
  const wrist = V3(.43, -.075, .31), dir = V3(-.92, .18, -.36);
  setHand(h, wrist.toArray(), dir.toArray(), [.1, .75, .66]);
  limb(wrist.clone().addScaledVector(dir, -.02).toArray(), [.66, -.14, .4], .056, .062, glove, arm); limb([.65, -.138, .396], [1.5, -.4, .74], .074, .12, suit, arm);
  mesh(new THREE.TorusGeometry(.063, .008, 10, 30), phys({ color: 0x8c8678, roughness: .8 }), .648, -.137, .395, arm).quaternion.setFromUnitVectors(V3(0, 0, 1), V3(.9, -.26, .34).normalize());
  function frame(u, t, aspect) {
    const e = u * u * (3 - 2 * u), flick = k => { const x = clamp((u - k) / .06, 0, 1); return lerp(.42, -.38, x * x * (3 - 2 * x)); };
    sw.forEach((l, i) => l.rotation.x = flick([.06, .16, .3, .55][i]));
    const reach = Math.sin(Math.PI * clamp((u - .42) / .3, 0, 1)); grip.position.set(lerp(.1, 0, clamp(u / .45, 0, 1)), -.03 * reach, -.025 * reach);
    t1.rotation.z = 2.2 - 1.7 * clamp((u - .7) / .3, 0, 1) - .06 * Math.sin(t * 31) * clamp((u - .68) * 8, 0, 1);
    const p = V3(lerp(-.06, .08, e), lerp(.1, .06, e), lerp(2.05, 1.72, e)), l = V3(.1, .0, 0);
    if (aspect < 1.6) p.sub(l).multiplyScalar(1.6 / Math.max(.6, aspect)).add(l);
    camera.aspect = aspect; camera.position.copy(p); camera.position.x += Math.sin(t * 29) * .002 * clamp((u - .7) * 5, 0, 1); camera.lookAt(l); camera.updateProjectionMatrix();
    return { scene, camera, focus: p.distanceTo(V3(.12, 0, .1)), aperture: .03, exposure: 1.0 };
  }
  return { frame };
}

// ---------------------------------------------------------------- on the grid: the single-seater, a spare wide wheel, cameras, the officials' flag
export function wideWheel(r = .36, w = .38) {
  const g = new THREE.Group(), rubber = phys({ color: 0x151516, roughness: .78 }), alloy = phys({ color: 0x8f9396, metalness: .85, roughness: .38 }), dk = phys({ color: 0x232528, metalness: .6, roughness: .55 }), h = w / 2;
  const L = pts => { const q = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 72); q.rotateZ(-Math.PI / 2); return q; };
  mesh(L([[r * .64, -h * .86], [r * .78, -h * .98], [r * .92, -h], [r * .985, -h * .9], [r, -h * .72], [r, h * .72], [r * .985, h * .9], [r * .92, h], [r * .78, h * .98], [r * .64, h * .86]]), rubber, 0, 0, 0, g);
  for (const s of [-1, 1]) { const q = new THREE.Group(); q.scale.x = s; g.add(q);
    mesh(L([[r * .66, h * .86], [r * .63, h * .9], [r * .59, h * .84], [r * .55, h * .5]]), alloy, 0, 0, 0, q);
    mesh(new THREE.CircleGeometry(r * .56, 48), dk, h * .5, 0, 0, q).rotation.y = Math.PI / 2;
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, m = box(.025, r * .4, r * .1, alloy, h * .56, Math.cos(a) * r * .33, Math.sin(a) * r * .33, q); m.rotation.x = a; }
    cyl(r * .17, r * .2, .07, alloy, h * .6, 0, 0, q, 'x'); cyl(r * .08, r * .08, .06, dk, h * .82, 0, 0, q, 'x', 6); }
  for (const x of [-.5, -.17, .17, .5]) mesh(new THREE.TorusGeometry(r * 1.001, .0035, 6, 90), phys({ color: 0x070707, roughness: .9 }), x * h, 0, 0, g).rotation.y = Math.PI / 2;
  return g;
}
export function singleSeater() {
  const g = new THREE.Group(), blue = phys({ color: 0x2c4b5c, roughness: .3, metalness: .25, clearcoat: 1 }), white = phys({ color: 0xe8e4d8, roughness: .35 }), steel = phys({ color: 0xaaaeb0, metalness: .9, roughness: .35 }), black = phys({ color: 0x0c0c0d, roughness: .7 }), orange = phys({ color: 0xd8641f, roughness: .3, clearcoat: 1 });
  const prof = [[.001, 1.98], [.11, 1.96], [.2, 1.82], [.27, 1.4], [.33, .8], [.38, .15], [.39, -.5], [.34, -1.1], [.22, -1.55], [.12, -1.72], [.001, -1.74]];
  const bg = new THREE.LatheGeometry(prof.slice().reverse().map(p => new THREE.Vector2(p[0], p[1])), 56); bg.rotateX(Math.PI / 2); bg.scale(1, .72, 1); mesh(bg, blue, 0, .46, 0, g);
  mesh(new THREE.TorusGeometry(.115, .022, 10, 40), black, 0, .46, 1.935, g).scale.y = .72; mesh(new THREE.CircleGeometry(.11, 32), black, 0, .46, 1.93, g).scale.y = .72;
  const dot = mesh(new THREE.CircleGeometry(.17, 40), white, 0, .722, .98, g); dot.rotation.x = -Math.PI / 2 + .085;
  tube([[0, .715, 1.72], [0, .735, 1.3]], .018, orange, g);
  mesh(new THREE.TorusGeometry(.24, .02, 10, 48), black, 0, .73, -.2, g).rotation.x = Math.PI / 2;
  const screen = mesh(new THREE.SphereGeometry(.28, 32, 10, Math.PI * 1.18, Math.PI * .64, 1.05, .45), phys({ color: 0x9ab4c4, transparent: true, opacity: .38, roughness: .05, side: THREE.DoubleSide }), 0, .64, -.14, g);
  mesh(new THREE.SphereGeometry(.145, 32, 24), white, 0, .95, -.28, g); mesh(new THREE.SphereGeometry(.147, 32, 12, Math.PI * .2, Math.PI * .6, 1.2, .5), black, 0, .95, -.28, g);
  limb([0, .62, -.28], [0, .84, -.28], .2, .09, phys({ color: 0xd8d4c8, roughness: .9 }), g);
  for (const s of [-1, 1]) {
    for (const [z, r, w, x] of [[1.12, .31, .27, .72], [-1.12, .36, .42, .76]]) { const wh = wideWheel(r, w); wh.position.set(s * x, r, z); g.add(wh);
      for (const [y, dz] of [[r + .07, .22], [r - .08, .22], [r + .07, -.22], [r - .08, -.22]]) tube([[s * .2, y + .08, z + dz], [s * (x - w / 2), y, z]], .017, steel, g, 4, 8); }
    tube([[s * .26, .5, -1.0], [s * .27, .36, -1.75], [s * .26, .4, -2.05]], .045, steel, g, 24, 14);
    cyl(.012, .012, .13, steel, s * .36, .78, .12, g); rbox(.09, .06, .05, .02, blue, s * .36, .87, .12, g);
  }
  mesh(new THREE.TorusGeometry(.2, .022, 10, 40, Math.PI), steel, 0, .72, -.52, g);
  rbox(.34, .3, .5, .06, phys({ color: 0x55585a, metalness: .8, roughness: .5 }), 0, .45, -1.72, g);
  return g;
}
export function camera35() {
  const g = new THREE.Group(), black = phys({ color: 0x0d0d0e, roughness: .55 }), chrome = phys({ color: 0xcfd2d3, metalness: 1, roughness: .25 });
  rbox(.15, .09, .055, .012, black, 0, 0, 0, g); rbox(.152, .022, .057, .008, chrome, 0, .052, 0, g); rbox(.045, .035, .04, .006, chrome, 0, .075, 0, g);
  cyl(.036, .038, .06, black, .005, -.004, .055, g, 'z'); cyl(.031, .031, .012, chrome, .005, -.004, .09, g, 'z'); mesh(new THREE.CircleGeometry(.025, 24), phys({ color: 0x14283c, roughness: .05, metalness: .5 }), .005, -.004, .097, g);
  return g;
}
export function pennant() {
  const g = new THREE.Group(), wood = phys({ color: 0x6a4222, roughness: .4, clearcoat: .6 }), gilt = phys({ color: 0xc9a04a, metalness: .9, roughness: .3 });
  cyl(.018, .018, 1.75, wood, 0, .875, 0, g); mesh(new THREE.SphereGeometry(.035, 16, 12), gilt, 0, 1.77, 0, g);
  const W = 1.15, H = .8, t = canvasTex(768, 534, c => { ['#20347c', '#e8e4da', '#b4221c'].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 256, 0, 257, 534); }); });
  const geo = new THREE.PlaneGeometry(W, H, 40, 24), m = mesh(geo, phys({ map: t, roughness: .55, sheen: .5, side: THREE.DoubleSide }), 0, 0, 0, g); m.frustumCulled = false;
  const base = geo.attributes.position.array.slice();
  g.wave = s => { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const u = (base[i * 3] + W / 2) / W, v = (base[i * 3 + 1] + H / 2) / H; P.setXYZ(i, u * W * .97, 1.72 - H + v * H - u * u * .34, Math.sin(u * 8.5 - s * 4.6 + v * 2) * .085 * u + Math.sin(u * 15 + v * 5 - s * 6.7) * .025 * u); } P.needsUpdate = true; geo.computeVertexNormals(); };
  g.wave(0); return g;
}
// a poplar: a tall spindle of leaf cards on a short trunk
let LEAF = null;
export function poplar(h, seed) {
  const r = seeded(seed * 71 + 5), g = new THREE.Group();
  LEAF || (LEAF = canvasTex(256, 256, c => { const q = seeded(63); for (let i = 0; i < 330; i++) { const a = q() * 6.3, d = Math.sqrt(q()) * 112, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d; c.fillStyle = `rgb(${34 + q() * 40 | 0},${54 + q() * 52 | 0},${30 + q() * 24 | 0})`; c.save(); c.translate(x, y); c.rotate(q() * 6); c.beginPath(); c.ellipse(0, 0, 11, 6, 0, 0, 7); c.fill(); c.restore(); } }));
  const m = new THREE.MeshStandardMaterial({ map: LEAF, alphaTest: .45, side: THREE.DoubleSide, roughness: .95 }), geo = new THREE.PlaneGeometry(1, 1), n = 520, I = new THREE.InstancedMesh(geo, m, n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const f = (i + r()) / n, w = Math.sin(Math.PI * Math.min(.98, .08 + f * .9)) ** .7 * h * .115, a = r() * 6.3, d = Math.sqrt(r()) * w; o.position.set(Math.cos(a) * d, h * (.1 + .9 * f), Math.sin(a) * d); o.rotation.set((r() - .5) * 1.2, r() * 6.3, (r() - .5) * 1.2); o.scale.setScalar(h * (.07 + r() * .05)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setScalar(.65 + r() * .55)); }
  I.castShadow = true; I.frustumCulled = false; g.add(I);
  cyl(h * .012, h * .022, h * .5, new THREE.MeshStandardMaterial({ color: 0x4c4034, roughness: .95 }), 0, h * .25, 0, g);
  return g;
}
export function martini() {
  const g = house(7.5, 5, 5.2, { wall: '#bfae8e', shut: '#6d6a62', door: '#4a3426', doorAt: 2 }, 61);
  const board = (w, h, t, x, y, z) => { const m = flat(w, h, t, x, y, z, g); m.rotation.y = Math.PI / 2; };
  board(4.6, 1.15, words(1024, 256, '#16181c', '#e8e4d6', [['MARTINI', 512, 138, 190]]), 2.53, 3.95, -.4);
  board(2.2, .5, words(512, 128, '#d8d2c0', '#9c1c16', [['VINS  ·  CAFÉ', 256, 68, 70]]), 2.54, 2.55, 1.4);
  return g;
}

// ---------------------------------------------------------------- the country road (A1, A2, A7, A8): narrow, flat fields, hedgerows, poplars
export function countrySet(renderer, shine) {
  const scene = new THREE.Scene(), r = seeded(1971), R = (a, b) => a + r() * (b - a);
  scene.add(skyDome('#7886a4', '#b2b9c8', '#c9c8c8', 23));
  const dome = scene.children[0];
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.add(skyDome('#7d8aa8', '#c2c8d6', '#514c40', 6)); scene.environment = pm.fromScene(es, .02).texture; pm.dispose(); scene.environmentIntensity = .8;
  scene.fog = new THREE.Fog(0xafb5c0, 30, 190);
  scene.add(new THREE.HemisphereLight(0xcdd8f0, 0x4a4630, .9));
  const sun = new THREE.DirectionalLight(0xf6ecdc, 1.35); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(sun, sun.target);
  const speck = (base, spread, n, w, h, seed) => { const q = seeded(seed), t = canvasTex(512, 512, c => { c.fillStyle = base; c.fillRect(0, 0, 512, 512); for (let i = 0; i < n; i++) { c.fillStyle = spread[q() * spread.length | 0]; c.fillRect(q() * 512, q() * 512, 1 + q() * w, 1 + q() * h); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const strip = (x0, x1, z0, z1, tex, rep, y, rough = 1) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) / rep, (z1 - z0) / rep); const m = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.1, roughness: rough }), (x0 + x1) / 2, y, (z0 + z1) / 2, scene); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };
  const grass = speck('#4d5a33', ['#6a7642', '#38452a', '#7d7a4c', '#55663a'], 16000, 2, 7, 3), tar = speck('#47484e', ['rgba(255,255,255,.1)', 'rgba(0,0,0,.18)', 'rgba(130,130,140,.2)'], 15000, 3, 3, 7);
  strip(-260, 260, -150, 850, grass, 5, -.02);
  [['#7c744e', -90, -16, 20, 150], ['#5a4a3a', 16, 80, -30, 90], ['#6f7a3e', -70, -22, 160, 330], ['#8a7d52', 24, 110, 100, 260], ['#54462f', -60, -14, 340, 470]].forEach(([col, a, b, c, d], i) => strip(a, b, c, d, speck(col, ['rgba(0,0,0,.22)', 'rgba(255,240,190,.14)'], 9000, 2, 26, 30 + i), 7, -.005 + i * .0004));
  strip(-4.6, 4.6, -150, 850, speck('#6e6858', ['#8b836c', '#4d4a3c', '#6a6e46'], 12000, 3, 4, 11), 3, .001);
  strip(-3.5, 3.5, -150, 850, tar, 3.5, .006, .5);
  const paint = new THREE.MeshStandardMaterial({ color: 0xd9d6ca, roughness: .7 });
  for (let z = -140; z < 840; z += 7) { const l = mesh(new THREE.PlaneGeometry(.13, 3), paint, 0, .012, z, scene); l.rotation.x = -Math.PI / 2; l.castShadow = false; }
  // grass tufts along both verges
  { const t = canvasTex(128, 128, c => { const q = seeded(77); for (let i = 0; i < 70; i++) { c.strokeStyle = `rgb(${70 + q() * 70 | 0},${88 + q() * 60 | 0},${40 + q() * 30 | 0})`; c.lineWidth = 1.5 + q() * 2; const x = 14 + q() * 100; c.beginPath(); c.moveTo(x, 128); c.quadraticCurveTo(x + q() * 20 - 10, 80, x + q() * 44 - 22, 20 + q() * 70); c.stroke(); } });
    const n = 2600, I = new THREE.InstancedMesh(new THREE.PlaneGeometry(.7, .42), new THREE.MeshStandardMaterial({ map: t, alphaTest: .4, side: THREE.DoubleSide, roughness: 1 }), n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; o.position.set(s * (4.0 + r() ** 2 * 5), .16, R(-60, 640)); o.rotation.y = r() * 3.14; o.scale.setScalar(R(.5, 1.25)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.frustumCulled = false; I.receiveShadow = true; scene.add(I); }
  // round-headed trees and hedges, in clumps across the fields and a far line on the horizon
  const clumps = []; { const t = canvasTex(256, 256, c => { const q = seeded(15); for (let i = 0; i < 420; i++) { const a = q() * 6.3, d = Math.sqrt(q()) * 114; c.fillStyle = `rgb(${36 + q() * 38 | 0},${52 + q() * 46 | 0},${32 + q() * 24 | 0})`; c.beginPath(); c.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 10, 6, q() * 6, 0, 7); c.fill(); } });
    const add = (x, z, w, h, base, n = 70) => { for (let i = 0; i < n; i++) { const u = r() * 6.283, v = Math.acos(R(-1, 1)), k = Math.cbrt(r()); clumps.push([x + Math.cos(u) * Math.sin(v) * k * w, base + h + Math.cos(v) * k * h, z + Math.sin(u) * Math.sin(v) * k * w, w * R(.42, .7)]); } };
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; add(s * R(26, 90), R(-20, 620), R(2.4, 4.6), R(1.8, 3.4), .8); }
    add(-24, 62, 4.8, 3.6, 1.2, 180); add(-15, 88, 3.4, 3, 1, 120); add(11, 78, 3, 2.4, .9, 100);
    for (let z = -40; z < 420; z += 2.6) add(8.6 + R(-.3, .3), z, 1.05, .6, .0, 11);   // the hedge on the right of the road
    for (let x = -150; x < 150; x += 5) { add(x, 175 + R(-8, 8), 3.4, 2.4, 0, 22); add(x * 1.4, 640 + R(-12, 12), 5, 3.4, 0, 22); }
    const I = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: 1 }), clumps.length), o = new THREE.Object3D(), c = new THREE.Color();
    clumps.forEach(([x, y, z, s], i) => { if (Math.abs(x) < 7 && y < 4) y = -9; o.position.set(x, y, z); o.rotation.set(R(-.7, .7), r() * 6.3, R(-.7, .7)); o.scale.setScalar(s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setScalar(R(.6, 1.2))); }); I.frustumCulled = false; scene.add(I); }
  // the village the 911 passes at A2: houses on the driver's side, lamps lit
  for (let k = 0; k < 10; k++) { const h = house(5 + (k % 3) * 1.3, 4.5, 3.6 + (k % 2) * 1.5, { wall: ['#bfb29a', '#a89c88', '#cdc0a4'][k % 3], shut: ['#6d7c86', '#c8c4b6', null][k % 3], door: '#4a3426', doorAt: k }, 80 + k); h.position.set(15 + (k % 3) * 2.5, 0, 196 + k * 9.2); h.rotation.y = Math.PI; scene.add(h);
    if (k % 2) mesh(new THREE.PlaneGeometry(.55, .75), new THREE.MeshBasicMaterial({ color: 0xffc66a, fog: false }), 15 + (k % 3) * 2.5 - 2.28, 1.45, 196 + k * 9.2 + .9, scene).rotation.y = -Math.PI / 2; }
  // A7: the sign. A8: the row of poplars, the house with MARTINI on it, a crossing barrier further on
  const sign = roadSign(); sign.position.set(5.4, -.12, 373.5); sign.rotation.y = Math.PI + .25; sign.scale.setScalar(1.1); scene.add(sign);
  for (let k = 0; k < 17; k++) { const p = poplar(10.5 + (k % 4) * .8, k + 3); p.position.set(-10.5 - (k % 3) * .7, 0, 508 - k * 3.6); scene.add(p); }
  const m = martini(); m.position.set(9.0, 0, 477); m.rotation.y = Math.PI + .9; scene.add(m);
  for (let k = 0; k < 7; k++) mesh(new THREE.BoxGeometry(.42, .75, .14), new THREE.MeshStandardMaterial({ color: k % 2 ? 0xe8e4d8 : 0xa82418, roughness: .6 }), -4.4 - k * .42, .55, 478, scene);
  { const rail = new THREE.MeshStandardMaterial({ color: 0x9aa0a2, metalness: .7, roughness: .45 }); mesh(new THREE.BoxGeometry(.07, .28, 40), rail, -4.5, .62, 520, scene); for (let z = 500; z <= 540; z += 4) mesh(new THREE.BoxGeometry(.09, .7, .09), rail, -4.56, .35, z, scene); }
  const car = porsche(shine); scene.add(car); const man = driver({ nod: .05 }); car.add(man);
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, .08, 400);
  const rig = (from, to) => { car.updateMatrixWorld(); camera.position.copy(car.localToWorld(V3(...from))); return car.localToWorld(V3(...to)); };
  function frame(shot, u, t, aspect) {
    const e = u * u * (3 - 2 * u); let l, fov, ap = .005, v = 14, turn = 0, inside = false, x = -1.7, z;
    if (shot === 'drive') { z = 6 + t * 14; } else if (shot === 'cab') { z = 204 + t * 13; inside = true; v = 13; } else if (shot === 'turn') { z = 357 + t * 2.2; inside = true; v = 12; turn = -1.18 * clamp((u - .1) / .35, 0, 1); } else { z = 472 + t * 3.6; v = 14; x = -1.4; }
    car.position.set(x, Math.sin(t * 29) * .004, z); car.rotation.set(0, 0, Math.sin(t * 13) * .002); car.view(inside); car.roll(v / 60); man.head.rotation.y = turn;
    if (shot === 'drive') { l = rig([2.55 - .5 * e, 1.52 - .1 * e, -6.4 + .5 * e], [1.15, .72, 2.8]); fov = 31; }
    else if (shot === 'cab') { l = rig([-.64 + .07 * e, 1.185, .17 - .06 * e], [.33, 1.045, .09]); fov = 43; ap = .01; }
    else if (shot === 'turn') { l = rig([-.6, 1.2, -.46 + .07 * e], [.33, 1.085, .2]); fov = 40; ap = .005; }
    else { camera.position.set(.6, 1.35, 498.5); l = V3(-.4, 2.15, 475); fov = 36; }
    const focus = shot === 'cab' || shot === 'turn' ? 1.05 : camera.position.distanceTo(car.position);
    if (aspect < 1.5) fov = 2 * Math.atan(Math.tan(fov * Math.PI / 360) * 1.6 / Math.max(.7, aspect)) * 180 / Math.PI;
    camera.fov = fov; camera.aspect = aspect; camera.position.y += Math.sin(t * 31) * .002; camera.lookAt(l); camera.updateProjectionMatrix();
    dome.position.set(0, 0, z); sun.position.set(car.position.x - 6, 14, z + 5); sun.target.position.copy(car.position); sun.target.updateMatrixWorld();
    return { scene, camera, focus, aperture: ap, exposure: .98, maxr: .016 };
  }
  return { frame };
}
