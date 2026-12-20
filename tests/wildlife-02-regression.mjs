import assert from 'node:assert/strict';
import fs from 'node:fs';
import {IDS} from '../js/wildlife/ids.js';
import {validate,makeState,advance,impact} from '../js/wildlife/behavior.js';
const ps=IDS.slice(0,22).map(id=>JSON.parse(fs.readFileSync(new URL('../assets/wildlife/presets/'+id+'.json',import.meta.url))));
assert.equal(ps.length,22);assert.equal(new Set(IDS.slice(0,22)).size,22);assert(ps.every(validate));
const big=ps.slice(12);assert.deepEqual(big.map(p=>p.massKg),[320,800,650,250,300,680,600,620,550,950]);
for(const p of big){
 const s=makeState(p);for(let i=0;i<40;i++)advance(s,p,.025,{distance:2,approaching:true,carSpeed:12,random:()=>.99});assert.equal(s.state,'React');assert.equal(s.reaction,p.roadAI.reactionType);
 const h=impact(s,p,{speed:20,carMass:950,offset:.7});assert(h&&h.mega);assert(h.loss>0&&h.loss<.72);assert(Math.abs(h.loss*950*20-h.impulse)<1e-6);assert(h.yaw>0&&h.hoodPitch>0);assert.equal(h.hoodRoll,p.impactPhysics.hoodPivot);
 assert.equal(impact(s,p,{speed:20}),null);advance(s,p,.04);assert.equal(s.blend,.5);advance(s,p,.04);assert.equal(s.blend,1);
 for(let i=0;i<600;i++){advance(s,p,.025,{random:()=>.99});for(const k of ['height','velocity','vertical','pitch','roll','spin','blend'])assert(Number.isFinite(s[k]));assert(s.height>=0);}
 assert.notEqual(s.state,'Ragdoll');
 if(p.body.hornSpan>0){const t=makeState(p),result=impact(t,p,{speed:25,carMass:1300,hornSide:1,hornOnly:true});assert(result?.hornSnap);assert.deepEqual(t.hornBroken,[1]);assert(!result.hoodRoll);}
}
const get=id=>ps.find(p=>p.speciesId===id), hit=(id,carMass)=>{const p=get(id);return impact(makeState(p),p,{speed:20,carMass});};
assert(hit('gaur',950).loss>hit('gaur',18000).loss);assert(hit('gaur',950).loss>hit('brown_rat',950).loss);
const p=get('ankole_watusi');assert.equal(p.impactPhysics.breakImpulse,140);assert.equal(p.impactPhysics.vehicleMassTransfer,.48);assert.equal(p.spawn.groupSize[1],5);assert.equal(p.impactPhysics.hornSnapMultiplier,1.4);
const low=impact(makeState(p),p,{speed:1.6,carMass:1300,hornSide:1,hornOnly:true});assert(!low||!low.hornSnap);
const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');assert(IDS.every(id=>sw.includes(id+'.json')));
console.log('PASS: all 22 presets, large animal masses, threat transitions, impact momentum mapping, mass scaling, joint blend timing, recovery, horn detachment threshold, Ankole preset, service-worker inventory.');
