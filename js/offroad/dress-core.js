// Puts the modelled vehicles (M1, Sherp, LM002) into the game: builds each once at game detail, merges its pieces by material
// so that it draws in a few dozen calls, and hands out copies with turning wheels, brake lamps, a steering wheel and a driver's eye.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {baseMats, DETAIL} from './kit.js';
import {gripHands, periodWheel, rimOf} from '../cockpit.js';
import {racer} from '../figure.js';
import {createCaneMotion,stepCaneMotion} from '../sim/cane-motion.js';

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
const TYRE = {lp400:'PIRELLI',f512m: 'FIRESTONE', o: 'FIRESTONE', lh: 'FIRESTONE', lhs: 'FIRESTONE', f512: 'FIRESTONE', gt40: 'FIRESTONE', k: 'FIRESTONE', lm250: 'DUNLOP', p904: 'DUNLOP', p906: 'DUNLOP', carabo: 'PIRELLI', c9: 'MICHELIN', b507: 'CONTINENTAL', m1: 'PIRELLI', manx: 'BFGOODRICH', cw311: 'PIRELLI', bb: 'PIRELLI', ghibli: 'PIRELLI', bz: 'PIRELLI', f400: 'PIRELLI'};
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
  if (near < -.5 || far > .5) return;   // the probe missed the wheel: leave it as modelled rather than draw a rim metres long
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
function prototype(key, def, paint, env) {
  const id = key + paint + (env.dirtDamage?'|dirtDamage':''); if (CACHE[id]) return CACHE[id];
  const M = baseMats();
  const classic = CLASSIC_FINISH.has(key);
  if (classic) classicFinish(M, key, paint);
  DETAIL.low = true; DETAIL.classic = classic;
  let v; try { v = def.build(M, {paint,dirtDamage:!!env.dirtDamage}); } finally { DETAIL.low = false; DETAIL.classic = false; }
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
  // Separate original cab geometry only for the off-road damage variant. Never change road game prototypes.
  let cab=null;
  const rearEdge=({cane:2.015,gas:.64,greentruck:.69,dump:1.00,firetruck:-.70})[key];
  if(env.dirtDamage&&rearEdge!==undefined){
    const cg=new THREE.Group();v.root.updateMatrixWorld(true);
    for(const o of v.root.children.slice()){
      const b=new THREE.Box3().setFromObject(o);
      if(!b.isEmpty()&&b.min.z>=rearEdge&&b.min.y>=.37&&b.max.y>.68&&b.max.z-b.min.z<5.2){v.root.remove(o);cg.add(o);}
    }
    if(cg.children.length)cab=bake(cg);
  }
  // Keep the animated rear hinges out of the static mesh bake for the off-road Gulf.
  const hinges=[];
  if(key==='gulf'&&env.dirtDamage&&v.pose){
    v.pose(1);const opened={};
    for(const [name,node] of Object.entries(v.nodes))if(/^(rear_door|ramp_)/.test(name))opened[name]=node.rotation.clone();
    v.pose(0);
    for(const [name,node] of Object.entries(v.nodes))if(opened[name]){
      v.root.remove(node);hinges.push({name,group:node,closed:node.rotation.clone(),opened:opened[name]});
    }
  }
  // Preserve the LPI's actual scissor-door hinge instead of baking the door shut.
  const carDoors=[];
  if(key==='lpi800'&&Array.isArray(v.doors))for(const d of v.doors){v.root.remove(d.pivot);const group=bake(d.pivot);group.position.copy(d.pivot.position);group.quaternion.copy(d.pivot.quaternion);carDoors.push({side:d.sd,group});}
  const body = bake(v.root);
  const seen = new Set();
  for (const g of [body, steer, cargo, cab, ...parts.map(p => p.group), ...hinges.map(h=>h.group), ...carDoors.map(d=>d.group), ...wheels.map(w => w.node)]) if (g) g.traverse(o => { if (o.isMesh && !seen.has(o.material)) { seen.add(o.material); env.shine(o.material); } });
  return CACHE[id] = {body, steer, cargo, cab, parts, hinges, carDoors, wheels, M, cockpit: v.cockpit};
}

// the driver's own gloved hands and sleeves on the wheel, shown only from his seat (owner 2026-12-13: the cockpit is not to look empty; 2026-12-14: real hands, not sticks: js/body.js)
// the wheel is the one of the car's period, whatever the model was built with
function driverHands(steer, key, env) {
  if (env.casual || key==='lpi800' || key==='lp400') {
    // Keep each original wheel. Measure the rim before attaching the driver's arms.
    const box = new THREE.Box3();
    steer.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); } });
    const rim = rimOf(key), radius = Math.max(.12, (box.max.x - box.min.x) / 2 - rim);
    const hands = gripHands(radius, {key, rim, env, casual: !!env.casual});
    steer.add(hands);
    return hands;
  }
  const box = new THREE.Box3(); steer.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); } });
  const rim = rimOf(key), r = Math.min(.19, Math.max(.14, (box.max.x - box.min.x) / 2 - rim)), g = gripHands(r, {key, rim, env});
  for (const c of steer.children) c.visible = false;
  steer.add(periodWheel(key, r, env));
  g.visible = false; steer.add(g); return g;
}

export function dressVehicle(key, def, o, env) {
  const P = prototype(key, def, def.paint(o), env), root = new THREE.Group();
  const glass = P.M.glass.clone(), tail = P.M.red.clone(); tail.emissive.set(0x4a0502); tail.emissiveIntensity = 1.8; env.shine(glass); env.shine(tail);
  const copy = g => { const c = g.clone(true); c.traverse(m => { if (m.material === P.M.glass) m.material = glass; else if (m.material === P.M.red) m.material = tail; }); return c; };
  const hinges=(P.hinges||[]).map(h=>{const node=copy(h.group);root.add(node);return {...h,node};});
  function openTransporter(doors,ramps){for(const h of hinges){const t=h.name.startsWith('rear_door')?doors:ramps,e=t*t*(3-2*t);h.node.rotation.set(h.closed.x+(h.opened.x-h.closed.x)*e,h.closed.y+(h.opened.y-h.closed.y)*e,h.closed.z+(h.opened.z-h.closed.z)*e);}}
  const carDoors=(P.carDoors||[]).map(d=>{const node=copy(d.group);root.add(node);return {side:d.side,node};});
  const setDoors=carDoors.length?(left=0,right=left)=>{for(const d of carDoors)d.node.rotation.x=Math.max(0,Math.min(1,d.side>0?left:right))*1.28;}:null;
  root.add(copy(P.body));const cab=P.cab?copy(P.cab):null;if(cab)root.add(cab);let cabGone=false;
  let load=null, motion=null;if(P.cargo){load=new THREE.Group();const c=copy(P.cargo);c.scale.set(.90,1,.95);c.position.set(0,-2.18,1.52*.95);load.add(c);load.position.set(0,2.18,-1.52);root.add(load);motion=createCaneMotion();}
  // the sugarcane load can shed stalks (and the ring nodes tied to them): shed(n) takes up to n off and says where each one was, in the world
  const stalks=[];if(load){const kids=load.children[0].children;for(let i=0;i<kids.length-1;i++){const m=kids[i],nd=kids[i+1];if(m.isInstancedMesh&&nd.isInstancedMesh&&m.geometry.parameters?.height===1&&nd.count===m.count*2)stalks.push({m,nd,alive:Array.from({length:m.count},(_,k)=>k)});}}
  const shedStalks=n=>{const out=[];if(!stalks.length)return out;root.updateMatrixWorld(true);const Z=new THREE.Matrix4().makeScale(0,0,0),im=new THREE.Matrix4();
    for(let k=0;k<n;k++){const pool=stalks.filter(s=>s.alive.length);if(!pool.length)break;const s=pool[Math.random()*pool.length|0],i=s.alive.splice(Math.random()*s.alive.length|0,1)[0];
      s.m.getMatrixAt(i,im);out.push({geo:s.m.geometry,mat:s.m.material,matrix:new THREE.Matrix4().multiplyMatrices(s.m.matrixWorld,im)});
      s.m.setMatrixAt(i,Z);s.nd.setMatrixAt(i*2,Z);s.nd.setMatrixAt(i*2+1,Z);s.m.instanceMatrix.needsUpdate=s.nd.instanceMatrix.needsUpdate=true;}
    return out;};
  // parts that can come off: put on the car as separate pieces; a hard landing takes some off (shed), each flung as one piece with its own tumble
  const hang=[],dews=[];for(const p of P.parts||[]){const g=p.group.clone(true);root.add(g);let ins=null;g.traverse(o=>{if(o.isInstancedMesh)(ins||(ins=[])).push(o);});if(ins)dews.push({g,ins,explosive:p.name==='gas cylinders',alive:Array.from({length:ins[0].count},(_,k)=>k)});else hang.push({g,gone:0});}
  const piece=(g)=>{root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),size=b.getSize(new THREE.Vector3()),n=g.clone(true),pv=new THREE.Group();pv.position.copy(c);
    new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z).multiply(g.matrixWorld).decompose(n.position,n.quaternion,n.scale);pv.add(n);n.traverse(o=>{o.castShadow=true;});g.visible=false;return{obj:pv,r:Math.max(.08,size.y*.5),flat:false};};
  const dewar=(d)=>{root.updateMatrixWorld(true);const i=d.alive.splice(Math.random()*d.alive.length|0,1)[0],im=new THREE.Matrix4(),W=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),pv=new THREE.Group(),box=new THREE.Box3();let first=true;
    for(const m of d.ins){m.getMatrixAt(i,im);W.multiplyMatrices(m.matrixWorld,im);if(first){first=false;W.decompose(pv.position,pv.quaternion,pv.scale);}
      const e=new THREE.Mesh(m.geometry,m.material);if(m.instanceColor){const c=new THREE.Color();m.getColorAt(i,c);e.material=m.material.clone();e.material.color.multiply(c);}e.castShadow=true;pv.add(e);m.geometry.computeBoundingBox();box.union(m.geometry.boundingBox);m.setMatrixAt(i,Z);m.instanceMatrix.needsUpdate=true;}
    const c=box.getCenter(new THREE.Vector3());for(const e of pv.children)e.position.sub(c);pv.position.add(c.clone().multiply(pv.scale).applyQuaternion(pv.quaternion));return{obj:pv,r:Math.max(.12,box.getSize(new THREE.Vector3()).x*.5),flat:true,explosive:d.explosive};};
  // n stalks of the load, some of the gas cylinders, and (on a hard landing) a part or two, as pieces for the game to fling
  const shed=(n,hit=9)=>{const out=stalks.length?shedStalks(n):[];
    const dw=dews.filter(d=>d.alive.length);if(dw.length){const d=dw[Math.random()*dw.length|0];for(let k=0,m=1+Math.round(hit/4);k<m&&d.alive.length;k++)out.push(dewar(d));}
    const pool=hang.filter(h=>!h.gone);for(let k=0,m=hit>7?2:1;k<m&&pool.length&&Math.random()<.85;k++){const h=pool.splice(Math.random()*pool.length|0,1)[0];h.gone=1;out.push(piece(h.g));}
    return out;};
  let spilled=0;
  function spillLoad(hit){if(!load||!env.dirtDamage)return[];const n=Math.min(100,Math.round(hit*5)),out=shedStalks(n);spilled+=out.length;const ratio=Math.max(.06,1-spilled/Math.max(90,stalks.reduce((v,s)=>v+s.m.count,0)*.24));load.scale.y=ratio;load.position.y=1.25+.93*ratio;if(ratio<=.09)load.visible=false;return out;}
  function loseCab(){if(!cab||cabGone)return[];cabGone=true;if(steer){root.updateMatrixWorld(true);cab.attach(steer);}return [piece(cab)];}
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
  const hands = steer && (env.casual || !['p911','greentruck','fleetwood','osceola','swing','cane','fury','dump','gas','gulf'].includes(key)) ? driverHands(steer, key, env) : null;
  // Reuse the livery's period helmet colour for the seated exterior driver on closed cars.
  // Existing authored drivers remain untouched; never display a duplicate or a face mesh.
  const ballHeads=key==='toy'?[]:driver.splice(0);for(const m of ballHeads)m.visible=false;   // owner 2026-12-27: no drivers with plain balls for heads
  if(env.raceDriver&&key!=='toy'&&P.cockpit?.eye){
    // 27 Dec 2026: a real seated driver in place of three stretched balls
    const g=new THREE.Group(),mat=(color,roughness,more)=>new THREE.MeshStandardMaterial({color,roughness,...more,userData:{driver:true}});
    const MT={shell:mat(o.helmet||'#e6e1d0',.24),suit:mat(0xe4dfd2,.86),skin:mat(0xc99474,.62),dark:mat(0x1d1a18,.6),lens:mat(0x39464a,.08,{metalness:.5}),scarf:mat(0x24407a,.9)};
    const w=steer?steer.position.toArray():null;
    for(const [k,geo] of racer(P.cockpit.seat||P.cockpit.eye,w&&Math.abs(w[0]-P.cockpit.eye[0])<.2?w:null)){const mesh=new THREE.Mesh(geo,MT[k]);mesh.castShadow=true;g.add(mesh);driver.push(mesh);}
    root.add(g);
  }
  let inside = false, seated = false;
  const showDriver = () => { for (const m of driver) m.visible = seated && !inside; if (fallback) steer.visible = inside; if (hands) hands.visible = inside; };
  showDriver();
  return {root, wheels, tail, setDoors, spillLoad, loseCab, openTransporter, get cabGone(){return cabGone;}, shed: stalks.length || hang.length || dews.length ? shed : null, motion(dt,ax,ay,speed,roll,pitch,bump){if(!load)return;stepCaneMotion(motion,dt,ax,ay,speed,roll,pitch,bump);root.position.y=motion.bob;load.position.set(motion.x,env.dirtDamage?1.25+.93*load.scale.y:2.18,-1.52+motion.z);load.rotation.set(motion.pitch,0,motion.roll);},lamp: def.lamp, cockpit: P.cockpit,
    seat(on) { if(!on)resetLoad();if (on !== seated) { seated = on; showDriver(); } },   // the driver is in the car only once the race is on
    // each frame: clear glass from the driver's seat, and the steering wheel turns
    view(cock, turn) { if (cock !== inside) { inside = cock; showDriver(); glass.visible = !cock; glass.opacity = cock ? .1 : opacity; glass.userData.k = cock ? .2 : 1; glass.envMapIntensity *= cock ? .2 : 5; } if (steer) steer.rotation.z = turn; }};
}
