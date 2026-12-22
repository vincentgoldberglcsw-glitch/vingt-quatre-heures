// Run in a fresh Node process to exercise the first visit before the CW311 is cached.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {vehicleSelection} from '../js/vehicle-selection.js';
import {classic, racing} from '../js/vehicle-access.js';
import {bakedCW311, shellReady} from '../js/offroad/cw311-shell.js';
import {bigfootRider} from '../js/dirt/bigfoot.js';
import {makeTrack, HALF} from '../js/dirt/track.js';
import {baseMats, DETAIL} from '../js/offroad/kit.js';
import {toyTrikes} from '../js/world/toy-traffic.js';

const state = {state: 'title', ready: true};
const applied = [];
const apply = (model, group) => {
  if (group === classic) assert.ok(bakedCW311().paint.isBufferGeometry);
  applied.push(model);
};
const button = {textContent:'Start'};
const menu = vehicleSelection(state, false, apply, assert.fail, button);
const bay = vehicleSelection(state, true, apply, assert.fail);
assert.equal(menu.prepare('k', racing), null);
assert.equal(bay.prepare('t87', classic), null);
assert.equal(shellReady(), false);
menu.pick('t87', classic);
assert.equal(state.ready, false);
assert.equal(button.disabled, true);
assert.deepEqual(applied, []);
menu.pick('k', racing);
assert.equal(state.ready, true);
menu.pick('t87', classic);
menu.pick('m1', classic);
await menu.prepare('t87', classic);
assert.deepEqual(applied, ['k', 'm1']);
assert.equal(state.ready, true);
assert.equal(menu.pending, null);
assert.equal(button.disabled, false);
assert.equal(button.textContent, 'Start');
menu.pick('cw311', classic);
assert.equal(applied.at(-1), 'cw311');
console.log('PASS cold grid, free drive, superseded picks and cached CW311');

// Geometry, placement and movement only. The badge and material canvases
// are painted in the browser, so skip drawing their pixels in Node.
const ctx = new Proxy({}, {get: () => () => ctx});
globalThis.document = {createElement: () => ({getContext: () => ctx})};
const scene = new THREE.Scene();
const T = makeTrack(), P = {x: T.S[0].x, z: T.S[0].z};
const dt = 1 / 60;
function build(obj, step) {
  for (let i = 0; i < 5000 && !obj.ready; i++) {
    step();
    assert.equal(DETAIL.low, false);
  }
  assert.ok(obj.ready);
}
let impacts = 0;
const b = bigfootRider({scene, T, ground:T.ground, bump:()=>impacts++, say:()=>{}});
build(b, () => b.tick(dt,P,null,false));
assert.ok(b.root.visible && b.root.position.x === b.x);
let prev = T.nearest(b.x,b.z), progress = 0, jumps = 0, lastAir = 0;
for (let i = 0; i < 60*180 && progress < T.N; i++) {
  b.tick(dt,P,null,false);
  const k = T.nearest(b.x,b.z);
  progress += (k - prev + T.N * 1.5) % T.N - T.N / 2;
  prev = k;
  assert.ok(T.dist(b.x,b.z) < HALF);
  if (lastAir > .3 && !b.air) jumps++;
  lastAir = b.air;
}
assert.ok(progress >= T.N && jumps > 0);
const a = T.S[0];
Object.assign(b,{x:a.x,z:a.z,y:T.ground(a.x,a.z),h:0,v:0,vy:0,air:0});
Object.assign(P,{y:b.y,z:b.z-2,h:0,vx:0,vz:20});
b.tick(dt,P,{V:{},collisionHeight:2},true);
assert.equal(impacts,1);
assert.ok(b.air && b.vy > 0 && P.vz < 20);
for(let i=0;i<180;i++) b.tick(dt,P,null,false);
assert.ok(!b.air && b.v > 0 && Number.isFinite(b.y));
console.log('PASS off-road lap,', jumps, 'landings, contact and recovery');

let roars = 0;
const TRAF = [], OBST = [];
const tr = toyTrikes({THREE,scene,TRAF,OBST,materials:baseMats,detail:DETAIL,
  roar:()=>roars++, say:()=>{}, spots:[[150,9],[3000,21]],
  wdiff:s=>s, dist:i=>i, lane:()=>-3});
build(tr, () => tr.tick(dt,{s:0}));
const blocker = {act:true,s:151,lat:-3};
TRAF.push(blocker);
tr.tick(dt,{s:0});
assert.ok(!tr.list.some(t=>t.act));
blocker.act=false;
tr.tick(dt,{s:0});
const [first,second] = tr.list;
assert.ok(first.act && first.g.visible && first.g.wh.length===3);
first.bt=.7;
tr.tick(dt,{s:0});
tr.tick(dt,{s:0});
assert.equal(roars,1);
tr.tick(dt,{s:2800});
assert.ok(!first.qf && second.act && second.s===3000);
tr.tick(dt,{s:0});
assert.equal(second.qf,false);
console.log('PASS Alameda traffic gaps, bump response and jumping between locations');
