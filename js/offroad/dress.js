// Puts the modelled vehicles (M1, Sherp, LM002) into the game: builds each once at game detail, merges its pieces by material
// so that it draws in a few dozen calls, and hands out copies with turning wheels, brake lamps, a steering wheel and a driver's eye.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {baseMats, DETAIL} from './kit.js';
import {build as m1} from './m1.js';
import {build as sherp} from './sherp.js';
import {build as lm002} from './lm002.js';
import {build as f400} from './f400.js';
import {build as b507} from './b507.js';
import {build as p911} from './p911.js';
import {build as p904} from './p904.js';
import {build as bb512} from './bb512.js';
import {build as cw311} from './cw311.js';
import {build as d130} from './d130.js';
import {build as lp400} from './lp400.js';
import {build as ghibli} from './ghibli.js';
import {build as bz} from './bz.js';
import {build as lm250} from './lm250.js';
import {build as f512} from './f512.js';
import {build as gt40} from './gt40.js';
import {build as k917} from './k917.js';

// paint: the model's paint option for one of the game's colour choices. lamp: [x, y, z] of the night glow.
const livery = o => JSON.stringify({base: o.base, band: o.band, stripe: o.stripe, pin: o.pin, twin: o.twin, nose: o.nose, edge: o.edge, num: o.num, rim: o.rim, gulf6: o.gulf6, helmet: o.helmet, swoop: o.swoop, sideF: o.sideF, martini: o.martini, logos: o.logos, swirl: o.swirl, bare: o.bare, tail: o.tail});   // the racers carry the whole colour scheme
export const OFFROAD = {
  m1: {build: m1, paint: o => o.twin ? 'procar' : o.base === '#17181a' ? 'noir' : 'orange', lamp: [.62, .5, 1.95]},
  sherp: {build: sherp, paint: o => o.base, lamp: [.71, 1.31, 1.72]},
  lm002: {build: lm002, paint: o => o.base === '#e8e0c6' ? 'white' : 'red', lamp: [.72, 1.0, 2.35]},
  f400: {build: f400, paint: o => o.mp || (o.base === '#5e1418' ? 'rosso' : 'navy'), lamp: [.58, .66, 2.2]},
  p911film: {build: p911, paint: o => o.mp || 'slate', lamp: [.55, .72, 2.05]},   // the storyboard's 911, seen only in the opening film
  b507: {build: b507, paint: o => o.mp || 'navy', lamp: [.57, .65, 2.22]},
  p904: {build: p904, paint: o => o.mp || (o.base === '#c4231a' ? 'red35' : 'silver33'), lamp: [.6, .5, 1.85]},
  bb: {build: bb512, paint: o => o.mp || 'rosso', lamp: [.6, .6, 2.05]},
  cw311: {build: cw311, paint: o => o.mp || 'weiss', lamp: [.56, .5, 1.92]},
  d130: {build: d130, paint: o => o.mp || 'green', lamp: [.6, .88, 2.2]},
  lp400: {build: lp400, paint: o => o.mp || 'rosso', lamp: [.55, .46, 1.98]},
  ghibli: {build: ghibli, paint: o => o.mp || {'#141c36': 'blu', '#a8b02a': 'verde', '#b81f18': 'rosso'}[o.base] || 'chiaro', lamp: [.55, .5, 2.12]},
  bz: {build: bz, paint: o => o.patina ? 'patina' : o.mp || {'#b3201a': 'rosso', '#b8bcbe': 'argento', '#2a4a8a': 'blu'}[o.base] || 'notte', lamp: [.56, .52, 2.12]},
  lm250: {build: lm250, paint: o => o.mp || (o.stripe ? 'stripe' : o.base === '#e8c21e' ? 'giallo' : 'corsa'), lamp: [.6, .55, 1.8]},
  f512: {build: f512, paint: livery, lamp: [.66, .55, 1.82]},
  gt40: {build: gt40, paint: livery, lamp: [.67, .45, 1.8]},
  k: {build: k917, paint: livery, lamp: [.72, .5, 1.88]},
  o: {build: k917, paint: o => livery({...o, tail: 'o'}), lamp: [.72, .5, 1.88]},
  lh: {build: k917, paint: o => livery({...o, tail: 'lh'}), lamp: [.72, .5, 1.88]},
  lhs: {build: k917, paint: o => livery({...o, tail: 'lhs'}), lamp: [.72, .5, 1.88]},
};

const IDENT = new THREE.Matrix4();
// merge every plain mesh under `group` into one mesh per material, in the group's own frame
function bake(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(), sets = new Map(), out = new THREE.Group();
  group.traverse(o => {
    if (!o.isMesh) return;
    const mx = inv.clone().multiply(o.matrixWorld);
    if (o.isInstancedMesh) { const c = o.clone(); mx.decompose(c.position, c.quaternion, c.scale); out.add(c); return; }
    const key = o.material.uuid + o.castShadow + o.renderOrder, set = sets.get(key) || sets.set(key, {o, list: []}).get(key), src = o.geometry, g = new THREE.BufferGeometry(), n = src.attributes.position.count;
    g.setAttribute('position', src.attributes.position.clone());
    g.setAttribute('normal', src.attributes.normal.clone());
    g.setAttribute('uv', src.attributes.uv ? src.attributes.uv.clone() : new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    g.setIndex(src.index ? src.index.clone() : [...Array(n).keys()]);
    if (!mx.equals(IDENT)) { g.applyMatrix4(mx); if (mx.determinant() < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } } }
    set.list.push(g);
  });
  for (const {o, list} of sets.values()) { const m = new THREE.Mesh(mergeGeometries(list), o.material); m.castShadow = o.castShadow; m.receiveShadow = true; m.renderOrder = o.renderOrder; out.add(m); list.forEach(g => g.dispose()); }
  return out;
}

// ---------- wheel detail, added to every road and racing car's wheel before it is baked ----------
// the make moulded into the sidewall, by car; race cars in white paint, road cars in the faint grey of the rubber itself
const TYRE = {o: 'FIRESTONE', lh: 'FIRESTONE', lhs: 'FIRESTONE', f512: 'FIRESTONE', gt40: 'FIRESTONE', k: 'FIRESTONE', lm250: 'DUNLOP', p904: 'DUNLOP', b507: 'CONTINENTAL', m1: 'PIRELLI', cw311: 'PIRELLI', bb: 'PIRELLI', lp400: 'PIRELLI', ghibli: 'PIRELLI', bz: 'PIRELLI', f400: 'PIRELLI'};
const RACE = {k: 1, o: 1, lh: 1, lhs: 1, f512: 1, gt40: 1, lm250: 1, p904: 1};
const WORDS = {};
// a ring of lettering facing +x, reading twice round the tyre
export function tyreLettering(word, r0, r1, race) {
  const id = word + race + r0.toFixed(3) + r1.toFixed(3); if (!WORDS[id]) {
    const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = S / 2, rm = R * (r0 + r1) / 2 / r1, fs = R * (r1 - r0) / r1 * .68;
    g.fillStyle = race ? 'rgba(236,232,218,.95)' : 'rgba(150,147,138,.68)'; g.font = `900 ${fs}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const deg of [0, 180]) { const ws = [...word].map(ch => g.measureText(ch).width * 1.12), total = ws.reduce((a, b) => a + b, 0); let a = deg * Math.PI / 180 - total / rm / 2;
      [...word].forEach((ch, i) => { const at = a + ws[i] / rm / 2; g.save(); g.translate(R + Math.sin(at) * rm, R - Math.cos(at) * rm); g.rotate(at); g.fillText(ch, 0, 0); g.restore(); a += ws[i] / rm; }); }
    g.lineWidth = 3; g.strokeStyle = race ? 'rgba(236,232,218,.45)' : 'rgba(150,148,140,.4)'; for (const q of [r0 + (r1 - r0) * .06, r1 - (r1 - r0) * .06]) { g.beginPath(); g.arc(R, R, R * q / r1, 0, 7); g.stroke(); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    WORDS[id] = {geo: new THREE.RingGeometry(r0, r1, 64).rotateY(Math.PI / 2), mat: new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3})};
  }
  return new THREE.Mesh(WORDS[id].geo, WORDS[id].mat);
}
function wheelDetail(key, paint, wheel, r, M) {
  wheel.updateMatrixWorld(true);
  const inv = wheel.matrixWorld.clone().invert(), p = new THREE.Vector3(); let bead = 9, half = 0, rim = null;
  wheel.traverse(o => {
    if (!o.isMesh) return;
    if (o.material === M.rubber) { const mx = inv.clone().multiply(o.matrixWorld), a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(mx); bead = Math.min(bead, Math.hypot(p.y, p.z)); half = Math.max(half, p.x); } }
    else if (!rim && o.geometry.type === 'LatheGeometry') rim = o.material;
  });
  if (!rim || bead > .3 || half < .05) return;
  // what can be seen looking into the wheel, a hand's breadth out from the hub: the spokes in front, the back of the dish behind
  const ray = new THREE.Raycaster(), dir = new THREE.Vector3(-1, 0, 0); let near = -9, far = 9;
  for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; ray.set(p.set(1, Math.cos(a) * bead * .58, Math.sin(a) * bead * .58), dir); const h = ray.intersectObject(wheel, true)[0]; if (h) { near = Math.max(near, h.point.x); far = Math.min(far, h.point.x); } }
  const add = (geo, m, x = 0, y = 0, z = 0) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); e.castShadow = false; wheel.add(e); return e; };
  const along = g => g.rotateZ(-Math.PI / 2);
  if (near - far > .02) {   // open spokes: a drilled brake disc shows through them
    const disc = new THREE.MeshStandardMaterial({color: 0x8d8a84, metalness: .85, roughness: .42}), bell = new THREE.MeshStandardMaterial({color: 0x34332f, metalness: .7, roughness: .5}), x = far + .007;
    add(along(new THREE.CylinderGeometry(bead * .8, bead * .8, .008, 48)), disc, x);
    add(along(new THREE.CylinderGeometry(bead * .42, bead * .42, .012, 32)), bell, x + .001);
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, q = bead * (i % 2 ? .57 : .69); add(along(new THREE.CylinderGeometry(.0055, .0055, .001, 8)), M.dark, x + .0046, Math.cos(a) * q, Math.sin(a) * q); }
  }
  // a deeper dish: the rim carried out to a proud lip, with a second step inside it
  const lip = half * .95, back = Math.min(half * .6, near);
  const barrel = rim.clone(); barrel.side = THREE.DoubleSide;
  add(along(new THREE.CylinderGeometry(bead + .006, bead - .004, lip - back, 64, 1, true)), barrel, (lip + back) / 2);
  add(new THREE.TorusGeometry(bead + .004, .0075, 10, 64).rotateY(Math.PI / 2), rim, lip);
  add(new THREE.TorusGeometry(bead - .012, .004, 8, 64).rotateY(Math.PI / 2), rim, lip - (lip - back) * .45);
  if (RACE[key]) for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; add(along(new THREE.CylinderGeometry(.0048, .0048, .008, 6)), M.iron, lip + .005, Math.cos(a) * (bead - .004), Math.sin(a) * (bead - .004)); }   // the bolts of a split rim
  add(along(new THREE.CylinderGeometry(.004, .006, .03, 8)), M.chrome, lip, bead * .9, 0);   // valve stem
  const r0 = bead + .022, r1 = Math.min(r - .016, r0 + .075);
  if (r1 - r0 > .035) { const word = key === 'k' && /"logos":"shell"|^salzburg$/.test(paint) ? 'GOODYEAR' : TYRE[key]; const ring = tyreLettering(word, r0, r1, !!RACE[key]); ring.position.x = half + .0015; wheel.add(ring); }
}

const CACHE = {};
function prototype(key, paint, env) {
  const id = key + paint; if (CACHE[id]) return CACHE[id];
  DETAIL.low = true; const M = baseMats(), v = OFFROAD[key].build(M, {paint}); DETAIL.low = false;
  v.root.updateMatrixWorld(true);
  const made = new Map(), wheels = v.wheels.map(w => {
    v.root.remove(w.node);
    if (!made.has(w.of)) { if (TYRE[key]) wheelDetail(key, paint, w.of, w.r, M); made.set(w.of, bake(w.of)); }
    const node = made.get(w.of).clone(); node.quaternion.copy(w.node.quaternion); node.scale.copy(w.node.scale);
    return {node, at: w.node.position.clone(), front: w.front, r: w.r};
  });
  let steer = null;
  if (v.steer) { v.root.remove(v.steer); steer = bake(v.steer); steer.position.copy(v.steer.position); steer.rotation.copy(v.steer.rotation); }
  const body = bake(v.root);
  const seen = new Set();
  for (const g of [body, steer, ...wheels.map(w => w.node)]) if (g) g.traverse(o => { if (o.isMesh && !seen.has(o.material)) { seen.add(o.material); env.shine(o.material); } });
  return CACHE[id] = {body, steer, wheels, M, cockpit: v.cockpit};
}

// the driver's own gloved hands and sleeves on the wheel, shown only from his seat (owner 2026-12-13: the cockpit is not to look empty)
let HANDS = null;
function driverHands(steer) {
  if (!HANDS) HANDS = {suit: new THREE.MeshStandardMaterial({color: 0xdcd9cf, roughness: .85}), glove: new THREE.MeshStandardMaterial({color: 0x5a3a24, roughness: .65}), stripe: new THREE.MeshStandardMaterial({color: 0x1f3f8a, roughness: .7})};
  const box = new THREE.Box3(); steer.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); } });
  const r = Math.min(.2, Math.max(.12, (box.max.x - box.min.x) / 2 - .014)), g = new THREE.Group(), up = new THREE.Vector3(0, 1, 0);
  const add = (geo, m, p) => { const o = new THREE.Mesh(geo, m); o.position.copy(p); g.add(o); return o; };
  const limb = (a, b, r0, r1, m) => { const d = b.clone().sub(a), o = add(new THREE.CylinderGeometry(r1, r0, d.length(), 12), m, a.clone().add(b).multiplyScalar(.5)); o.quaternion.setFromUnitVectors(up, d.normalize()); };
  for (const s of [-1, 1]) {
    const hand = new THREE.Vector3(s * r * .94, r * .3, -.018), wrist = new THREE.Vector3(s * (r + .02), r * .02, -.07), elbow = new THREE.Vector3(s * (r + .12), -.17, -.27), shoulder = new THREE.Vector3(s * (r + .08), -.03, -.56);
    add(new THREE.SphereGeometry(.034, 16, 12), HANDS.glove, hand).scale.set(.9, 1.25, 1);
    for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(.0125, 10, 8), HANDS.glove, new THREE.Vector3(hand.x - s * .02, hand.y - .026 + k * .018, .014));
    add(new THREE.SphereGeometry(.012, 10, 8), HANDS.glove, new THREE.Vector3(hand.x - s * .032, hand.y + .022, -.022));
    limb(wrist, hand, .026, .03, HANDS.glove); limb(elbow, wrist, .046, .03, HANDS.suit); limb(wrist.clone().lerp(elbow, .14), wrist.clone().lerp(elbow, .24), .037, .037, HANDS.stripe);
    add(new THREE.SphereGeometry(.047, 14, 10), HANDS.suit, elbow); limb(shoulder, elbow, .056, .046, HANDS.suit);
  }
  g.visible = false; steer.add(g); return g;
}

export function dressOffroad(key, o, env) {
  const def = OFFROAD[key], P = prototype(key, def.paint(o), env), root = new THREE.Group();
  const glass = P.M.glass.clone(), tail = P.M.red.clone(); tail.emissive.set(0x4a0502); tail.emissiveIntensity = 1.8; env.shine(glass); env.shine(tail);
  const copy = g => { const c = g.clone(true); c.traverse(m => { if (m.material === P.M.glass) m.material = glass; else if (m.material === P.M.red) m.material = tail; }); return c; };
  root.add(copy(P.body));
  const driver = []; root.traverse(m => { if (m.material?.userData.driver) driver.push(m); });   // an open car's driver, not seen from his own seat
  let steer = null; if (P.steer) { steer = copy(P.steer); root.add(steer); }
  const wheels = P.wheels.map(w => ({node: copy(w.node), at: w.at, front: w.front, r: w.r})), opacity = glass.opacity;
  const hands = steer ? driverHands(steer) : null;
  let inside = false, seated = false;
  const showDriver = () => { for (const m of driver) m.visible = seated && !inside; if (hands) hands.visible = inside; };
  showDriver();
  return {root, wheels, tail, lamp: def.lamp, cockpit: P.cockpit,
    seat(on) { if (on !== seated) { seated = on; showDriver(); } },   // the driver is in the car only once the race is on
    // each frame: clear glass from the driver's seat, and the steering wheel turns
    view(cock, turn) { if (cock !== inside) { inside = cock; showDriver(); glass.visible = !cock; glass.opacity = cock ? .1 : opacity; glass.userData.k = cock ? .2 : 1; glass.envMapIntensity *= cock ? .2 : 5; } if (steer) steer.rotation.z = turn; }};
}
