import assert from 'node:assert/strict';
import fs from 'node:fs';
import {IDS} from '../js/wildlife/ids.js';
import {validate,makeState,advance,impact,STATES} from '../js/wildlife/behavior.js';
const presets=IDS.slice(0,12).map(id=>JSON.parse(fs.readFileSync(new URL('../assets/wildlife/presets/'+id+'.json',import.meta.url))));
assert.equal(presets.length,12);assert.equal(new Set(IDS.slice(0,12)).size,12);
const masses=[4,7,3.5,.4,50,90,80,110,40,85,220,5];
for(let i=0;i<presets.length;i++){
 const p=presets[i];assert(validate(p),p.speciesId);assert.equal(p.massKg,masses[i]);
 const invalid=structuredClone(p);invalid.roadAI.detectCarMeters=-1;assert(!validate(invalid));
 const a=makeState(p);advance(a,p,.05,{distance:2,approaching:true,carSpeed:12,random:()=>.99});assert.equal(a.state,'Alert');
 for(let j=0;j<30&&a.state==='Alert';j++)advance(a,p,.025,{distance:2,approaching:true,carSpeed:12,random:()=>.99});assert.equal(a.state,'React');assert.equal(a.reaction,p.roadAI.reactionType);
 const hit=impact(a,p,{speed:20,side:1,offset:.3,carMass:1300});assert(hit);assert.equal(a.state,'Ragdoll');assert(hit.loss>0&&hit.loss<=.22);assert.equal(impact(a,p,{speed:20}),null);
 advance(a,p,.04);assert(a.blend>=.49&&a.blend<=.51);advance(a,p,.04);assert.equal(a.blend,1);
 for(let j=0;j<500;j++){advance(a,p,.02,{random:()=>.99});assert(STATES.includes(a.state));for(const k of ['height','vertical','velocity','lateral','pitch','roll','spin','blend'])assert(Number.isFinite(a[k]),p.speciesId+':'+k);assert(a.height>=0);}
 assert.notEqual(a.state,'Ragdoll');
}
const get=id=>presets.find(p=>p.speciesId===id),hit=id=>{const p=get(id);return impact(makeState(p),p,{speed:20,offset:.7});};
assert(hit('lowland_tapir').loss>hit('capybara').loss);assert(hit('capybara').loss>hit('brown_rat').loss);assert(hit('capybara').hoodRoll);assert.equal(hit('striped_skunk').event,'spray');
const arm=get('nine_banded_armadillo'),a=makeState(arm);for(let j=0;j<12;j++)advance(a,arm,.025,{distance:2,approaching:true,carSpeed:12,random:()=>.99});assert.equal(a.reaction,'jump_vertical');assert(a.height>0);
const source=fs.readFileSync(new URL('../js/alameda-game.js',import.meta.url),'utf8');assert(source.includes('driveTick(rdt);wildlifeTick(rdt);'));assert(source.includes('VS.u*=1-result.loss'));assert(source.includes('skunkSpray(k)'));
console.log('PASS: 12 validated species presets and exact specified masses; threat transitions, 80 ms impact blend, finite ballistic state, recovery, duplicate-hit rejection, tiered vehicle loss, capybara hood-roll flag, skunk event, armadillo jump, main-loop hooks.');
