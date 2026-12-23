import {fitCoachwork} from './fit-coachwork.mjs';
const assert=(v,m)=>{if(!v)throw Error(m)};
function test(fit){
  let calls=0;const a=fit({params:{nose:.4,roof:1.2,tail:.6,wheelbase:2.7},targets:[{id:'nose',position:[0,.43,0]},{id:'roof',position:[0,1.15,0]},{id:'tail',position:[0,.64,0]}],measure:p=>[[0,p.nose,0],[0,p.roof,0],[0,p.tail,0]],maxDelta:.1,locked:['wheelbase'],bounds:{nose:[.39,.45],roof:[1.1,1.25],tail:[.58,.65]},validate:p=>{calls++;assert(p.nose>=.39-1e-12&&p.nose<=.45+1e-12&&p.roof>=1.1-1e-12&&p.roof<=1.25+1e-12&&p.tail>=.58-1e-12&&p.tail<=.65+1e-12,'bounds violated during measurement');return p.wheelbase===2.7}});
  assert(a.ok&&a.after.mean<.0001&&a.params.wheelbase===2.7,'basic fit failed');
  const b=fit({params:{x:0},targets:[{id:'a',position:[1,0,0]}],measure:p=>[[p.x,0,0]],maxDelta:{x:.05},validate:p=>p.x<=.04});
  assert(b.ok&&b.params.x<=.04&&b.params.x>.03,'bounded validation');
  const c=fit({params:{x:0},targets:[{id:'a',position:[1,0,0]}],measure:p=>[[p.x,0,0]],maxDelta:.1,bounds:{x:[.1,.2]}});assert(!c.ok,'invalid bounds');
  const d=fit({params:{x:1},targets:[{id:'a',position:[0,1,0],mask:[0,1,0]}],measure:p=>[[p.x,p.x,0]],maxDelta:.1});assert(d.ok&&d.accepted===0,'masked axis');
  return {a:{before:a.before,after:a.after,locked:a.params.wheelbase,calls},b:{x:b.params.x},c:c.reason,d:d.accepted};
}
console.log(JSON.stringify(test(fitCoachwork),null,2));
