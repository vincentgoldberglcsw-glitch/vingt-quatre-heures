import assert from 'node:assert/strict';
import {groundTilt} from '../js/wildlife/contact.js';
for(const [sample,yaw,pitch,roll] of [[()=>5,0,0,0],[(x,z)=>z*.2,0,-Math.atan(.2),0],[(x,z)=>x*.2,0,0,Math.atan(.2)],[(x,z)=>x*.2,Math.PI/2,-Math.atan(.2),0],[(x,z)=>x*9+z*9,0,-.35,.30],[()=>NaN,0,0,0]]){const state={pitch:0,roll:0};for(let i=0;i<120;i++)groundTilt(sample,0,0,yaw,.5,.2,1/60,state);assert.ok(Math.abs(state.pitch-pitch)<1e-6);assert.ok(Math.abs(state.roll-roll)<1e-6);}
console.log('Six terrain attitude checks passed');
