import {advanceMarine,impactMarine,validateMarine} from './marine-physics.js';
import {IDS} from './ids.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const STORAGE='alameda-wildlife-presets-v1';
export const STATES=Object.freeze(['Forage','CrossRoad','Alert','React','Ragdoll']);
export const validId=id=>typeof id==='string'&&(/^[a-z][a-z0-9_]*$/.test(id)||/^(?:FAUNA|BIRD|VFX)_R1_[A-Za-z0-9]+_\d{2}$/.test(id)||/^SEA_R2_[A-Za-z0-9]+_\d{2}$/.test(id)||/^(?:INSECT|MONSTER)_[A-Za-z0-9]+_\d{2}$/.test(id)||/^TOXIC_(?:FISH|FAUNA)_[A-Za-z0-9]+_\d{2}$/.test(id));
export const realmZone=z=>typeof z==='string'&&(/^r[12]_[a-z0-9_]+$/.test(z)||['toxic_lake','dylan_toxic_pool','industrial_outflow','flooded_culvert','storm_drain','canal_road','monster_workshop','surreal_town_strip','night_overpass'].includes(z));
export const matchesRealm=(p,z)=>p.realm==='R1'?typeof z==='string'&&z.startsWith('r1_'):p.realm==='SEA_R2'?typeof z==='string'&&z.startsWith('r2_'):p.realm==='TOXIC'||p.realm==='MONSTER'?p.spawn.zones.includes(z):!realmZone(z);
const reactions=['freeze','flee','charge','jump_vertical','warn','cross','hold_ground','rear','stampede','heavy_flap_climb','flock_scatter'];
const EXTRA_ZONES=['industrial_outflow','flooded_culvert','storm_drain','toxic_lake','canal_road','underwater_portal','surreal_town_strip','night_overpass'];
const EXTRA_EVENTS=['toxic_slime_glow_burst','wet_skid','neon_splash','slime_splash','ooze_puff','vinyl_bounce'];

function validateCustom(p){const n=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b,b=p.body,m=p.moveSpeed,r=p.roadAI,i=p.impactPhysics,s=p.spawn;return validId(p.speciesId)&&['TOXIC','MONSTER'].includes(p.realm)&&['toxic','monster'].includes(b.customRig)&&['perch','carp','catfish','frog','bass','newt','eel','mutantcrab','squirrel','snail','spider','mosquito','eyebiped','clayfish','beetlekaiju'].includes(b.style)&&['length','height','width','tailLength'].every(k=>n(b[k],.001,10))&&['coat','light','accent'].every(k=>/^[a-f0-9]{6}$/i.test(b[k]))&&n(p.massKg,.000001,1500)&&n(m?.walk,0,20)&&n(m?.sprint,m.walk,25)&&(m.swim===undefined||n(m.swim,0,25))&&reactions.includes(r?.reactionType)&&n(r.detectCarMeters,0,80)&&n(r.reactionDelaySec,0,3)&&n(r.headlightFreezeChance,0,1)&&n(i?.breakImpulse,.0000001,1000)&&n(i.upwardLiftFactor,0,1)&&n(i.spineStiffness,0,1)&&n(i.vehicleMassTransfer,0,1)&&n(i.jointLimitDeg,5,85)&&typeof i.onHitEvent==='string'&&['light','medium','heavy','megafauna'].includes(i.tier)&&Array.isArray(s?.zones)&&s.zones.length&&s.zones.every(realmZone)&&Array.isArray(s.timeOfDay)&&s.timeOfDay.length&&s.timeOfDay.every(x=>['dawn','day','dusk','night'].includes(x))&&Array.isArray(s.groupSize)&&s.groupSize.length===2&&s.groupSize.every(x=>Number.isInteger(x)&&n(x,1,8))&&s.groupSize[0]<=s.groupSize[1];}

export function validate(p){
 if(p?.realm==='SEA_R2')return validateMarine(p);
 if(p?.body?.customRig)return validateCustom(p);
 const n=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 if(!p||!validId(p.speciesId)||!n(p.massKg,p.body?.style==='flies'?.0001:.01,1200)||!n(p.moveSpeed?.walk,.1,10)||!n(p.moveSpeed?.sprint,p.moveSpeed.walk,20)||!reactions.includes(p.roadAI?.reactionType)||!n(p.roadAI?.detectCarMeters,2,80)||!n(p.roadAI?.reactionDelaySec,0,3)||!n(p.roadAI?.headlightFreezeChance,0,1)||!n(p.impactPhysics?.breakImpulse,p.realm==='R1'?.0001:.1,1000)||!n(p.impactPhysics?.upwardLiftFactor,0,1)||!n(p.impactPhysics?.spineStiffness,0,1)||!n(p.impactPhysics?.jointLimitDeg,5,85)||!['none','spray','heavy_hood_dent','feather_burst','feather_burst_coastal','shell_clack','tail_whip','tail_curl','spiral_coil','chain_flick','swarm_scatter','hood_roll',...EXTRA_EVENTS].includes(p.impactPhysics?.onHitEvent)||!['light','medium','heavy','megafauna'].includes(p.impactPhysics?.tier))return false;
 const b=p.body,sp=p.spawn;if(b?.winged&&(!n(b.wingspan,.05,4)||!n(p.moveSpeed.cruiseFlight,0,25)||!n(p.moveSpeed.takeoffRun,0,10)||!n(p.impactPhysics.vehicleMassTransfer,0,1)))return false;if(b?.megafauna&&(!n(b.hornSpan,0,3)||!n(b.hornRise,0,1.5)||!n(p.impactPhysics.vehicleMassTransfer,0,1)||!n(p.impactPhysics.hornSnapMultiplier,1,3)||typeof p.impactPhysics.hoodPivot!=='boolean'||p.impactPhysics.tier!=='megafauna'))return false;return b&&['length','height','width','tailLength'].every(k=>n(b[k],.01,5))&&n(b.headReach,.1,.7)&&n(b.legFraction,.15,.65)&&['coat','light','accent'].every(k=>/^[0-9a-f]{6}$/i.test(b[k]))&&typeof b.style==='string'&&Array.isArray(sp?.zones)&&sp.zones.length>0&&sp.zones.every(x=>p.realm==='R1'?typeof x==='string'&&/^r1_[a-z0-9_]+$/.test(x):['town','park_edge','forest','rural_edge','pasture_road','coastal_highway','harbor_pier','tunnel'].includes(x))&&Array.isArray(sp.timeOfDay)&&sp.timeOfDay.length>0&&sp.timeOfDay.every(x=>['dawn','day','dusk','night'].includes(x))&&Array.isArray(sp.groupSize)&&sp.groupSize.length===2&&sp.groupSize.every(x=>Number.isInteger(x)&&x>=1&&x<=8)&&sp.groupSize[0]<=sp.groupSize[1];
}
export async function loadPresets({overrides=true}={}){
 let ids=IDS;try{const r=await fetch(new URL('../../assets/wildlife/manifest.json',import.meta.url),{cache:'no-cache'});if(r.ok){const m=await r.json();if(Array.isArray(m.species)&&m.species.length&&m.species.every(validId))ids=[...new Set(m.species)];}}catch{}
 const results=await Promise.all(ids.map(async id=>{const r=await fetch(new URL('../../assets/wildlife/presets/'+id+'.json',import.meta.url),{cache:'no-cache'});if(!r.ok)throw Error('Missing wildlife preset: '+id);const p=await r.json();if(p.speciesId!==id||!validate(p))throw Error('Invalid wildlife preset: '+id);return p;}));
 if(overrides)try{const o=JSON.parse(localStorage.getItem(STORAGE)||'{}');for(let i=0;i<results.length;i++){const p=results[i],q=o[p.speciesId];if(q?.speciesId===p.speciesId&&validate(q)&&q.body.style===p.body.style)results[i]=q;}}catch(e){}return results;
}
export function makeState(p,side=1){return {state:'Forage',time:0,side,phase:0,heading:0,velocity:0,lateral:0,vertical:0,height:0,spin:0,pitch:0,roll:0,blend:0,cooldown:0,reaction:p.roadAI.reactionType,warning:false,landed:false,rear:0,hornBroken:[]};}
export function advance(a,p,dt,{distance=100,approaching=false,carSpeed=0,side=1,verge=7,crossOffset=0,random=Math.random}={}){
 if(p.body.marineRig)return advanceMarine(a,p,dt,{distance,approaching,carSpeed,side,verge,crossOffset,random});
 dt=clamp(dt,0,.05);a.time+=dt;a.cooldown=Math.max(0,a.cooldown-dt);a.warning=false;a.flightPhase=(a.flightPhase||0)+dt*9;a.rear=Math.max(0,(a.rear||0)-dt*2);
 const change=s=>{a.state=s;a.time=0;};
 if(a.state==='Ragdoll'){
  a.flying=false;
  a.blend=clamp(a.blend+dt/.08,0,1);a.vertical-=9.81*dt;a.height+=a.vertical*dt;a.pitch+=a.spin*dt;a.roll+=a.spin*.65*dt;
  if(a.height<=0){a.height=0;if(!a.landed&&a.vertical< -1.1){a.vertical=-a.vertical*(['armadillo','crab'].includes(p.body.style)?.42:.15);a.landed=true;}else a.vertical=0;a.velocity*=Math.exp(-5*dt);a.lateral*=Math.exp(-5*dt);a.spin*=Math.exp(-4*dt);}
  if(a.time>1.5&&a.height===0&&Math.hypot(a.velocity,a.lateral)<.25){change('React');a.reaction='flee';a.blend=0;a.pitch=a.roll=a.spin=0;a.cooldown=2;}
  return a;
 }
 if(!a.flying&&(a.height>0||a.vertical>0)){a.vertical-=9.81*dt;a.height=Math.max(0,a.height+a.vertical*dt);if(a.height===0)a.vertical=0;}
 const threat=approaching&&carSpeed>1&&distance<p.roadAI.detectCarMeters&&a.cooldown===0;
 if(p.body.style==='flies'){a.velocity=a.lateral=0;if(threat){a.state='React';a.time=0;}else if(a.time>1.1){a.state='Forage';}return a;}
 if((a.state==='Forage'||a.state==='CrossRoad')&&threat){change('Alert');a.reaction=random()<p.roadAI.headlightFreezeChance?'freeze':p.roadAI.reactionType;}
 if(a.state==='Forage'){
  a.velocity=p.moveSpeed.walk*.5;a.lateral=0;if(a.time>2.2&&random()<dt*.7){change('CrossRoad');a.side=side||1;}
 }else if(a.state==='CrossRoad'){
  a.velocity=p.moveSpeed.walk*.25;a.lateral=-a.side*p.moveSpeed.walk;if(crossOffset*a.side< -verge){a.side=-a.side;change('Forage');a.lateral=0;}
 }else if(a.state==='Alert'){
  a.velocity=a.lateral=0;if(a.time>=p.roadAI.reactionDelaySec){change('React');if(a.reaction==='jump_vertical')a.vertical=3;}
 }else if(a.state==='React'){
  const sp=p.moveSpeed.sprint;switch(a.reaction){case'heavy_flap_climb':case'flock_scatter':a.velocity=sp*.45;a.lateral=side*sp*.8;break;case'hold_ground':case'freeze':a.velocity=a.lateral=0;break;case'rear':a.velocity=a.lateral=0;a.rear=clamp(a.time*3,0,1);a.warning=true;break;case'stampede':a.velocity=sp*.45;a.lateral=-a.side*sp*.85;break;case'warn':a.velocity=0;a.lateral=0;a.warning=true;break;case'charge':a.velocity=-sp*.8;a.lateral=-side*sp*.6;break;case'jump_vertical':a.velocity=0;a.lateral=0;break;case'cross':a.velocity=p.moveSpeed.walk*.2;a.lateral=-a.side*p.moveSpeed.walk;break;default:a.velocity=sp*.55;a.lateral=side*sp*.8;}
  if(a.time>2.2||(!threat&&a.time>.65)){change('Forage');a.cooldown=1.5;}
 }
 if(p.body.winged){const flight=p.moveSpeed.cruiseFlight>0&&a.state==='React'&&['flee','heavy_flap_climb','flock_scatter'].includes(a.reaction);if(flight&&a.time<.12&&!a.flying){a.velocity=p.moveSpeed.takeoffRun*.65;a.lateral=side*p.moveSpeed.takeoffRun*.55;}else if(flight){a.flying=true;a.vertical=0;a.height=Math.min(p.body.style==='bat'?3:5,a.height+dt*(p.body.style==='pelican'?1.35:2.4));a.velocity=p.moveSpeed.cruiseFlight*.45;a.lateral=side*p.moveSpeed.cruiseFlight*.75;}else if(a.flying){a.height=Math.max(0,a.height-dt*1.3);a.vertical=0;if(a.height===0)a.flying=false;}}
 a.phase+=Math.hypot(a.velocity,a.lateral)*dt/Math.max(.09,p.body.length)*8;return a;
}
export function impact(a,p,{speed,forward=1,side=1,offset=0,carMass=1300,hornOnly=false,hornSide=null}){
 if(p.body.marineRig)return impactMarine(a,p,{speed,forward,side,offset,carMass,hornOnly,hornSide});
 if(a.state==='Ragdoll'||a.cooldown>0||Math.abs(speed)<1.5)return null;
 if(p.body.style==='mosquito'){a.state='React';a.time=0;a.reaction='flee';return {loss:0,yaw:0,event:'airflow_scatter',impulse:0,hoodRoll:false,hornSnap:false,mega:false,hoodPitch:0};}
 if(p.impactPhysics.particleOnly){a.state='React';a.time=0;return {loss:0,yaw:0,event:'swarm_scatter',impulse:0,hoodRoll:false,hornSnap:false,mega:false,hoodPitch:0};}
 const v=clamp(Math.abs(speed),0,85),m=p.massKg,mega=!!p.body.megafauna,cm=Math.max(100,carMass),transfer=p.impactPhysics.vehicleMassTransfer??.62,impulse=mega?(m*cm/(m+cm))*v*transfer*(hornOnly?.30:1):m*v*.65;
 if(impulse<p.impactPhysics.breakImpulse){a.state='React';a.time=0;a.reaction='flee';a.cooldown=.5;return null;}
 const lift=clamp(v*p.impactPhysics.upwardLiftFactor,0.25,p.impactPhysics.tier==='light'?5:p.impactPhysics.tier==='medium'?3:1.6), style=p.body.style, spinFactor=style==='skunk'?.42:style==='raccoon'?1.35:style==='anteater'?1.2:['armadillo','crab'].includes(style)?.62:style==='centipede'?1.35:1;
 Object.assign(a,{state:'Ragdoll',time:0,blend:0,landed:false,flying:false,height:Math.max(.03,a.height),vertical:lift,velocity:Math.sign(forward||1)*clamp(v*(p.impactPhysics.tier==='light'?.44:.2),.7,12),lateral:Math.sign(side||1)*clamp(v*.14,.4,4),spin:Math.sign(side||1)*clamp(v/(Math.sqrt(m)+1)*.75*spinFactor,.5,7),pitch:0,roll:0});
 const loss=p.body.customRig?clamp(m/(cm+m)*transfer,0,.6):p.realm==='R1'&&!mega&&!p.body.winged?clamp(m/(cm+m)*transfer,0,.22):p.body.winged?clamp(m/(cm+m)*(p.impactPhysics.vehicleMassTransfer??0),0,.03):mega?clamp(impulse/(cm*v),0,.72):clamp(m/(Math.max(500,carMass)+m)*.9,.0002,.22);
 const hornSnap=(mega||style==='goat')&&hornSide!==null&&impulse>p.impactPhysics.breakImpulse*p.impactPhysics.hornSnapMultiplier;if(hornSnap&&!a.hornBroken.includes(hornSide))a.hornBroken.push(hornSide);
 if(mega){a.velocity=Math.sign(forward||1)*clamp(impulse/m,0,8);a.lateral=Math.sign(side||1)*clamp(impulse/m*.23,.1,3);a.vertical=hornOnly?.12:Math.min(lift,.95);a.spin*=.35;}
 return{loss,yaw:clamp(offset*loss*(mega?1.25:.6),mega?-.45:-.15,mega?.45:.15),event:p.impactPhysics.onHitEvent,impulse,hoodRoll:!hornOnly&&((style==='capybara'||style==='goat')&&v>4&&v<26||mega&&p.impactPhysics.hoodPivot&&v>5),hornSnap,hornSide,mega,hornOnly,hoodPitch:mega?clamp(loss*.25,0,.16):0};
}
