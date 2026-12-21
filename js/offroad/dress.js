// Puts the modelled vehicles (M1, Sherp, LM002) into the game: builds each once at game detail, merges its pieces by material
// so that it draws in a few dozen calls, and hands out copies with turning wheels, brake lamps, a steering wheel and a driver's eye.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {baseMats, DETAIL} from './kit.js';
import {gripHands, periodWheel, rimOf} from '../cockpit.js';
import {build as m1} from './m1.js';
import {build as sherp} from './sherp.js';
import {build as lm002} from './lm002.js';
import {build as manx} from './manx.js';
import {build as h1} from './h1.js';
import {build as f400} from './f400.js';
import {build as b507} from './b507.js';
import {build as p911} from './p911.js';
import {build as p911film} from './p911-film.js';
import {createCaneMotion,stepCaneMotion} from '../sim/cane-motion.js';
import {build as p904} from './p904.js';
import {build as p906} from './p906.js';
import {build as carabo} from './carabo.js';
import {build as c9} from './c9.js';
import {build as cad66} from './cad66.js';
import {build as phantom} from './phantom.js';
import {build as conceptc} from './conceptc.js';
import {build as bb512} from './bb512.js';
import {build as cw311} from './cw311.js';
import {build as d130} from './d130.js';
import {build as firetruck} from './firetruck.js';
import {build as landrover} from './landrover.js';
import {build as gulf} from './gulf-transporter.js';
import {build as dumpTruck} from './dump-truck.js';
import {build as gasTruck} from './gas-truck.js';
import {fleetwood, osceola} from './cadillacs.js';
import {build as greenTruck} from './green-truck.js';
import {swing,cane,bmwe9,fury} from './new-reference.js';
import {build as ghibli} from './ghibli.js';
import {build as bz} from './bz.js';
import {build as lm250} from './lm250.js';
import {build as f512} from './f512.js';
import {build as f512m} from './f512m.js';
import {build as gt40} from './gt40.js';
import {build as k917} from './k917.js';
import {build as toy} from './toy.js';
import {build as t50} from './t50.js';
import {build as genesis} from './genesis.js';
import {build as xkss} from './xkss.js';
import {build as m6gt} from './m6gt.js';

// paint: the model's paint option for one of the game's colour choices. lamp: [x, y, z] of the night glow.
const livery = o => JSON.stringify({base: o.base, band: o.band, stripe: o.stripe, pin: o.pin, twin: o.twin, nose: o.nose, edge: o.edge, num: o.num, rim: o.rim, gulf6: o.gulf6, helmet: o.helmet, swoop: o.swoop, sideF: o.sideF, martini: o.martini, logos: o.logos, swirl: o.swirl, bare: o.bare, tail: o.tail, filip: o.filip});   // the racers carry the whole colour scheme
export const OFFROAD = {
  t50:{build:t50,paint:()=>'silver',lamp:[.60,.66,1.86]},
  genesis:{build:genesis,paint:()=>'livery',lamp:[.62,.40,2.1]},
  xkss:{build:xkss,paint:o=>o.base||'brg',lamp:[.58,.585,1.86]},
  m6gt:{build:m6gt,paint:o=>o.base||'cream',lamp:[.64,.42,1.98]},
  m1: {build: m1, paint: o => o.twin ? 'procar' : o.base === '#17181a' ? 'noir' : o.base === '#9a9ea2' ? 'silver' : 'orange', lamp: [.62, .5, 1.95]},
  sherp: {build: sherp, paint: o => o.base, lamp: [.71, 1.31, 1.72]},
  h1: {build: h1, paint: o => o.mp || 'sand', lamp: [.7, 1.0, 2.2]},
  manx: {build: manx, paint: o => o.mp || 'tangerine', lamp: [.5, .93, 1.5]},
  lm002: {build: lm002, paint: o => o.base === '#e8e0c6' ? 'white' : 'red', lamp: [.72, 1.0, 2.35]},
  f400: {build: f400, paint: o => o.mp || (o.base === '#5e1418' ? 'rosso' : 'navy'), lamp: [.58, .66, 2.2]},
  p911: {build:p911,paint:o=>o.base==='#f2c21a'?'yellow':o.base==='#e2601e'?'orange':'blue',lamp:[.55,.72,2.05]},
  p911film: {build: p911film, paint: o => o.mp || 'slate', lamp: [.55, .72, 2.05]},   // the storyboard's 911, seen only in the opening film
  b507: {build: b507, paint: o => o.mp || 'navy', lamp: [.57, .65, 2.22]},
  p904: {build: p904, paint: o => o.mp || (o.base === '#c4231a' ? 'red35' : 'olive63'), lamp: [.6, .5, 1.85]},
  p906: {build: p906, paint: o => o.mp || 'white34', lamp: [.6, .5, 1.9]},
  carabo: {build: carabo, paint: () => 'verde', lamp: [.5, .31, 2.04]},
  c9: {build: c9, paint: () => 'silver', lamp: [.68, .55, 2.0]},
  p911s: {build: p911, paint: () => 'classic', lamp: [.55, .7, 1.95]},
  cad66: {build: cad66, paint: () => 'black', lamp: [.84, .65, 2.9]},
  phantom: {build: phantom, paint: () => 'burgundy', lamp: [.45, 1.0, 2.3]},
  conceptc: {build: conceptc, paint: () => 'titanium', lamp: [.6, .66, 2.24]},
  bb: {build: bb512, paint: o => o.mp || 'rosso', lamp: [.6, .6, 2.05]},
  cw311: {build: cw311, paint: o => o.mp || 'weiss', lamp: [.56, .5, 1.92]},
  lr: {build: landrover, paint: o => o.mp || 'green', lamp: [.55, .72, 1.45]},
  gulf: {build: gulf, paint: () => 'gulf', lamp: [.8, 1.0, 5.3]},
  dump: {build: dumpTruck, paint: () => 'green', lamp: [.7, .8, 3.1]},
  gas: {build: gasTruck, paint: () => 'white', lamp: [.8, .9, 4.2]},
  firetruck: {build: firetruck, paint: () => 'brigade', lamp: [.62,.88,1.5]},
  fleetwood: {build:fleetwood,paint:()=> 'jet-black',lamp:[.825,.71,2.86]},
  osceola: {build:osceola,paint:()=> 'forest-green',lamp:[.595,1.20,.39]},
  swing: {build:swing,paint:()=>'reference',lamp:[.52,.72,1.70]},
  cane: {build:cane,paint:()=>'reference',lamp:[.88,1.27,5.12]},
  bmwe9: {build:bmwe9,paint:()=>'reference',lamp:[.65,.62,2.30]},
  fury: {build:fury,paint:()=>'reference',lamp:[.77,.72,2.83]},
  greentruck: {build: greenTruck, paint: () => 'green-silver', lamp: [.78,1.03,3.20]},
  d130: {build: d130, paint: o => o.mp || 'green', lamp: [.6, .88, 2.2]},
  ghibli: {build: ghibli, paint: o => o.mp || {'#141c36': 'blu', '#a8b02a': 'verde', '#b81f18': 'rosso'}[o.base] || 'chiaro', lamp: [.55, .5, 2.12]},
  bz: {build: bz, paint: o => o.patina ? 'patina' : o.mp || {'#b3201a': 'rosso', '#b8bcbe': 'argento', '#2a4a8a': 'blu'}[o.base] || 'notte', lamp: [.56, .52, 2.12]},
  lm250: {build: lm250, paint: o => o.mp || (o.stripe ? 'stripe' : o.base === '#e8c21e' ? 'giallo' : 'corsa'), lamp: [.6, .55, 1.8]},
  f512m: {build: f512m, paint: livery, lamp: [.66, .55, 1.82]},
  f512: {build: f512, paint: livery, lamp: [.66, .55, 1.82]},
  gt40: {build: gt40, paint: livery, lamp: [.67, .45, 1.8]},
  k: {build: k917, paint: livery, lamp: [.72, .5, 1.88]},
  o: {build: k917, paint: o => livery({...o, tail: 'o'}), lamp: [.72, .5, 1.88]},
  lh: {build: k917, paint: o => livery({...o, tail: 'lh'}), lamp: [.72, .5, 1.88]},
  toy: {build: toy, paint: o => o.mp || 'cast', lamp: [.3, .55, 2.0]},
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
const TYRE = {f512m: 'FIRESTONE', o: 'FIRESTONE', lh: 'FIRESTONE', lhs: 'FIRESTONE', f512: 'FIRESTONE', gt40: 'FIRESTONE', k: 'FIRESTONE', lm250: 'DUNLOP', p904: 'DUNLOP', p906: 'DUNLOP', carabo: 'PIRELLI', c9: 'MICHELIN', b507: 'CONTINENTAL', m1: 'PIRELLI', manx: 'BFGOODRICH', cw311: 'PIRELLI', bb: 'PIRELLI', ghibli: 'PIRELLI', bz: 'PIRELLI', f400: 'PIRELLI'};
const RACE = {k: 1, o: 1, lh: 1, lhs: 1, f512: 1, f512m: 1, gt40: 1, lm250: 1, p904: 1, p906: 1, c9: 1};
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
  if (r1 - r0 > .035) { const word = (key === 'k' && /"logos":"shell"|^salzburg$/.test(paint)) || (key === 'f512' && /"filip"|^filip$/.test(paint)) ? 'GOODYEAR' : TYRE[key]; const ring = tyreLettering(word, r0, r1, !!RACE[key]); ring.position.x = half + .0015; wheel.add(ring); }
}

const CLASSIC_FINISH = new Set(['m1','f400','b507','p904','p906','bb','cw311','ghibli','bz','lm250','toy']);
function classicFinish(M, key, paint) {
  // Keep model-specific window tint, paint, patina and racing stripes intact.
  M.chrome.roughness = .145; M.chrome.envMapIntensity = 1.55;
  M.alloy.roughness = .31; M.alloy.envMapIntensity = 1.22;
  M.rubber.roughness = .92; M.rubber.envMapIntensity = .35;
  M.rubber.bumpMap = M.rubber.map; M.rubber.bumpScale = .0012;
  M.lens.roughness = .11; M.lens.clearcoatRoughness = .07;
  M.red.roughness = .17; M.amber.roughness = .16;
  M.trim.roughness = .79;
  if (key !== 'toy') { M.glass.roughness = .055; M.glass.clearcoatRoughness = .045; M.glass.envMapIntensity = 1.35; }
}
const CACHE = {};
function prototype(key, paint, env) {
  const id = key + paint; if (CACHE[id]) return CACHE[id];
  const M = baseMats();
  const classic = CLASSIC_FINISH.has(key);
  if (classic) classicFinish(M, key, paint);
  DETAIL.low = true; DETAIL.classic = classic;
  let v; try { v = OFFROAD[key].build(M, {paint}); } finally { DETAIL.low = false; DETAIL.classic = false; }
  v.root.updateMatrixWorld(true);
  const made = new Map(), wheels = v.wheels.map(w => {
    v.root.remove(w.node);
    if (!made.has(w.of)) { if (TYRE[key] && key !== 'carabo') wheelDetail(key, paint, w.of, w.r, M); made.set(w.of, bake(w.of)); }
    const node = made.get(w.of).clone(); node.quaternion.copy(w.node.quaternion); node.scale.copy(w.node.scale);
    return {node, at: w.node.position.clone(), front: w.front, r: w.r};
  });
  let steer = null;
  if (v.steer) { v.root.remove(v.steer); steer = bake(v.steer); steer.position.copy(v.steer.position); steer.rotation.copy(v.steer.rotation); }
  const cargo = v.cargo ? (v.root.remove(v.cargo),bake(v.cargo)) : null;
  const parts = [];   // runs of parts that can come off (K.detach in the models), each baked on its own, in the car's own coordinates
  for (const c of v.root.children.slice()) if (c.name && c.name.startsWith('detach:')) { v.root.remove(c); parts.push({name: c.name.slice(7), group: bake(c)}); }
  const body = bake(v.root);
  const seen = new Set();
  for (const g of [body, steer, cargo, ...parts.map(p => p.group), ...wheels.map(w => w.node)]) if (g) g.traverse(o => { if (o.isMesh && !seen.has(o.material)) { seen.add(o.material); env.shine(o.material); } });
  return CACHE[id] = {body, steer, cargo, parts, wheels, M, cockpit: v.cockpit};
}

// the driver's own gloved hands and sleeves on the wheel, shown only from his seat (owner 2026-12-13: the cockpit is not to look empty; 2026-12-14: real hands, not sticks: js/body.js)
// the wheel is the one of the car's period, whatever the model was built with
function driverHands(steer, key, env) {
  if (env.casual) {
    // Keep each original wheel. Measure the rim before attaching the driver's arms.
    const box = new THREE.Box3();
    steer.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); } });
    const rim = rimOf(key), radius = Math.max(.12, (box.max.x - box.min.x) / 2 - rim);
    const hands = gripHands(radius, {key, rim, env, casual: true});
    steer.add(hands);
    return hands;
  }
  const box = new THREE.Box3(); steer.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); } });
  const rim = rimOf(key), r = Math.min(.19, Math.max(.14, (box.max.x - box.min.x) / 2 - rim)), g = gripHands(r, {key, rim, env});
  for (const c of steer.children) c.visible = false;
  steer.add(periodWheel(key, r, env));
  g.visible = false; steer.add(g); return g;
}

export function dressOffroad(key, o, env) {
  const def = OFFROAD[key], P = prototype(key, def.paint(o), env), root = new THREE.Group();
  const glass = P.M.glass.clone(), tail = P.M.red.clone(); tail.emissive.set(0x4a0502); tail.emissiveIntensity = 1.8; env.shine(glass); env.shine(tail);
  const copy = g => { const c = g.clone(true); c.traverse(m => { if (m.material === P.M.glass) m.material = glass; else if (m.material === P.M.red) m.material = tail; }); return c; };
  root.add(copy(P.body));
  let load=null, motion=null;if(P.cargo){load=new THREE.Group();const c=copy(P.cargo);c.scale.set(.90,1,.95);c.position.set(0,-2.18,1.52*.95);load.add(c);load.position.set(0,2.18,-1.52);root.add(load);motion=createCaneMotion();}
  // the sugarcane load can shed stalks (and the ring nodes tied to them): shed(n) takes up to n off and says where each one was, in the world
  const stalks=[];if(load){const kids=load.children[0].children;for(let i=0;i<kids.length-1;i++){const m=kids[i],nd=kids[i+1];if(m.isInstancedMesh&&nd.isInstancedMesh&&m.geometry.parameters?.height===1&&nd.count===m.count*2)stalks.push({m,nd,alive:Array.from({length:m.count},(_,k)=>k)});}}
  const shedStalks=n=>{const out=[];if(!stalks.length)return out;root.updateMatrixWorld(true);const Z=new THREE.Matrix4().makeScale(0,0,0),im=new THREE.Matrix4();
    for(let k=0;k<n;k++){const pool=stalks.filter(s=>s.alive.length);if(!pool.length)break;const s=pool[Math.random()*pool.length|0],i=s.alive.splice(Math.random()*s.alive.length|0,1)[0];
      s.m.getMatrixAt(i,im);out.push({geo:s.m.geometry,mat:s.m.material,matrix:new THREE.Matrix4().multiplyMatrices(s.m.matrixWorld,im)});
      s.m.setMatrixAt(i,Z);s.nd.setMatrixAt(i*2,Z);s.nd.setMatrixAt(i*2+1,Z);s.m.instanceMatrix.needsUpdate=s.nd.instanceMatrix.needsUpdate=true;}
    return out;};
  // parts that can come off: put on the car as separate pieces; a hard landing takes some off (shed), each flung as one piece with its own tumble
  const hang=[],dews=[];for(const p of P.parts||[]){const g=p.group.clone(true);root.add(g);let ins=null;g.traverse(o=>{if(o.isInstancedMesh)(ins||(ins=[])).push(o);});if(ins)dews.push({g,ins,alive:Array.from({length:ins[0].count},(_,k)=>k)});else hang.push({g,gone:0});}
  const piece=(g)=>{root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),size=b.getSize(new THREE.Vector3()),n=g.clone(true),pv=new THREE.Group();pv.position.copy(c);
    new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z).multiply(g.matrixWorld).decompose(n.position,n.quaternion,n.scale);pv.add(n);n.traverse(o=>{o.castShadow=true;});g.visible=false;return{obj:pv,r:Math.max(.08,size.y*.5),flat:false};};
  const dewar=(d)=>{root.updateMatrixWorld(true);const i=d.alive.splice(Math.random()*d.alive.length|0,1)[0],im=new THREE.Matrix4(),W=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),pv=new THREE.Group(),box=new THREE.Box3();let first=true;
    for(const m of d.ins){m.getMatrixAt(i,im);W.multiplyMatrices(m.matrixWorld,im);if(first){first=false;W.decompose(pv.position,pv.quaternion,pv.scale);}
      const e=new THREE.Mesh(m.geometry,m.material);e.castShadow=true;pv.add(e);m.geometry.computeBoundingBox();box.union(m.geometry.boundingBox);m.setMatrixAt(i,Z);m.instanceMatrix.needsUpdate=true;}
    const c=box.getCenter(new THREE.Vector3());for(const e of pv.children)e.position.sub(c);pv.position.add(c.clone().multiply(pv.scale).applyQuaternion(pv.quaternion));return{obj:pv,r:Math.max(.12,box.getSize(new THREE.Vector3()).x*.5),flat:true};};
  // n stalks of the load, some of the gas cylinders, and (on a hard landing) a part or two, as pieces for the game to fling
  const shed=(n,hit=9)=>{const out=stalks.length?shedStalks(n):[];
    const dw=dews.filter(d=>d.alive.length);if(dw.length){const d=dw[Math.random()*dw.length|0];for(let k=0,m=1+Math.round(hit/4);k<m&&d.alive.length;k++)out.push(dewar(d));}
    const pool=hang.filter(h=>!h.gone);for(let k=0,m=hit>7?2:1;k<m&&pool.length&&Math.random()<.85;k++){const h=pool.splice(Math.random()*pool.length|0,1)[0];h.gone=1;out.push(piece(h.g));}
    return out;};
  const resetLoad=()=>{if(!load)return;motion=createCaneMotion();root.position.y=0;load.position.set(0,2.18,-1.52);load.rotation.set(0,0,0);};
  const driver = []; root.traverse(m => { if (m.material?.userData.driver) driver.push(m); });   // an open car's driver, not seen from his own seat
  let steer = null; if (P.steer) { steer = copy(P.steer); root.add(steer); }
  // Like Alameda, provide a cockpit-only control for models without a separate wheel.
  const fallback = env.casual && !steer;
  if (fallback) {
    const [x,y,z] = P.cockpit.eye;
    steer = new THREE.Group();
    steer.position.set(x, y - .31, z + .52);
    steer.rotation.x = .35;
    steer.add(periodWheel(key, .165, env));
    root.add(steer);
  }
  const wheels = P.wheels.map(w => ({node: copy(w.node), at: w.at, front: w.front, r: w.r})), opacity = glass.opacity;
  const hands = steer && (env.casual || !['p911','greentruck','fleetwood','osceola','swing','cane','bmwe9','fury','dump','gas','gulf'].includes(key)) ? driverHands(steer, key, env) : null;
  let inside = false, seated = false;
  const showDriver = () => { for (const m of driver) m.visible = seated && !inside; if (fallback) steer.visible = inside; if (hands) hands.visible = inside; };
  showDriver();
  return {root, wheels, tail, shed: stalks.length || hang.length || dews.length ? shed : null, motion(dt,ax,ay,speed,roll,pitch,bump){if(!load)return;stepCaneMotion(motion,dt,ax,ay,speed,roll,pitch,bump);root.position.y=motion.bob;load.position.set(motion.x,2.18,-1.52+motion.z);load.rotation.set(motion.pitch,0,motion.roll);},lamp: def.lamp, cockpit: P.cockpit,
    seat(on) { if(!on)resetLoad();if (on !== seated) { seated = on; showDriver(); } },   // the driver is in the car only once the race is on
    // each frame: clear glass from the driver's seat, and the steering wheel turns
    view(cock, turn) { if (cock !== inside) { inside = cock; showDriver(); glass.visible = !cock; glass.opacity = cock ? .1 : opacity; glass.userData.k = cock ? .2 : 1; glass.envMapIntensity *= cock ? .2 : 5; } if (steer) steer.rotation.z = turn; }};
}
