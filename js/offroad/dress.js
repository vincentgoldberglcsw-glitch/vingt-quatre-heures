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

const CACHE = {};
function prototype(key, paint, env) {
  const id = key + paint; if (CACHE[id]) return CACHE[id];
  DETAIL.low = true; const M = baseMats(), v = OFFROAD[key].build(M, {paint}); DETAIL.low = false;
  v.root.updateMatrixWorld(true);
  const made = new Map(), wheels = v.wheels.map(w => {
    v.root.remove(w.node);
    if (!made.has(w.of)) made.set(w.of, bake(w.of));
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

export function dressOffroad(key, o, env) {
  const def = OFFROAD[key], P = prototype(key, def.paint(o), env), root = new THREE.Group();
  const glass = P.M.glass.clone(), tail = P.M.red.clone(); tail.emissive.set(0x4a0502); tail.emissiveIntensity = 1.8; env.shine(glass); env.shine(tail);
  const copy = g => { const c = g.clone(true); c.traverse(m => { if (m.material === P.M.glass) m.material = glass; else if (m.material === P.M.red) m.material = tail; }); return c; };
  root.add(copy(P.body));
  const driver = []; root.traverse(m => { if (m.material?.userData.driver) driver.push(m); });   // an open car's driver, not seen from his own seat
  let steer = null; if (P.steer) { steer = copy(P.steer); root.add(steer); }
  const wheels = P.wheels.map(w => ({node: copy(w.node), at: w.at, front: w.front, r: w.r})), opacity = glass.opacity;
  let inside = false, seated = false;
  const showDriver = () => { for (const m of driver) m.visible = seated && !inside; };
  showDriver();
  return {root, wheels, tail, lamp: def.lamp, cockpit: P.cockpit,
    seat(on) { if (on !== seated) { seated = on; showDriver(); } },   // the driver is in the car only once the race is on
    // each frame: clear glass from the driver's seat, and the steering wheel turns
    view(cock, turn) { if (cock !== inside) { inside = cock; showDriver(); glass.visible = !cock; glass.opacity = cock ? .1 : opacity; glass.userData.k = cock ? .2 : 1; glass.envMapIntensity *= cock ? .2 : 5; } if (steer) steer.rotation.z = turn; }};
}
