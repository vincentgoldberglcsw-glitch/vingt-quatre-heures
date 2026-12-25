// Alameda fictional traffic behavior, isolated pending integration and gameplay QA.
// Road classification follows Alameda's authored zone/bridge indices, not player location.
export function busAggressiveZone(i,Z,zones){
 if(!Number.isFinite(i))return false;
 const inside=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>a&&i>=a&&i<=b;
 if(inside(Z.b0,Z.b1)||inside(Z.rb0,Z.rb1)||inside(Z.gg0,Z.gg1))return true;
 // Explicit freeway zone; omit tunnel, detour junction and city sections.
 return zones[i]===3&&i>Z.tu1+40&&!(i>Z.detour-60&&i<Z.detour+90);
}
export function makeBusState(){return {playerBumps:0,cooldown:0};}
export function stepBusAI(state,{dt,aggressive,normalSpeed,traffic,bus,player,delta,laneLimit}){
 state.cooldown=Math.max(0,state.cooldown-Math.max(0,dt));
 if(!aggressive)return {speed:normalSpeed,lane:bus.lt,target:null,ram:false};
 const usable=o=>o!==bus&&o.act&&!o.fall&&!o.cr&&!o.dead&&!o.sk&&['car','pickup','truck','truck2'].includes(o.kind);
 let target=null,best=Infinity;
 for(const o of traffic){if(!usable(o))continue;const d=delta(o.s-bus.s);if(d<0||d>65)continue;const score=d+Math.abs(o.lat-bus.lat)*4;if(score<best){best=score;target=o;}}
 const playerGap=delta(player.s-bus.s),danger=playerGap>-18&&playerGap<Math.max(40,bus.v*2)&&Math.abs(player.lat-(target?target.lat:bus.lat))<3.2;
 const speed=Math.min(normalSpeed*1.4,normalSpeed+9);
 if(danger)return {speed:Math.min(normalSpeed,Math.max(0,player.v-2)),lane:bus.lt,target:null,ram:false};
 if(!target||state.cooldown>0)return {speed,lane:bus.lt,target:null,ram:false};
 return {speed,lane:Math.max(-laneLimit,Math.min(laneLimit,target.lat)),target,ram:true};
}
export function canBusImpact(state,bus,target,delta,aggressive){
 if(!aggressive||state.cooldown>0||!target||target.fall||target.cr||target.dead)return false;
 const d=delta(target.s-bus.s),limit=(bus.len+target.len)/2+.3;
 return d>=0&&d<=limit&&Math.abs(target.lat-bus.lat)<1.8&&bus.v>target.v+1;
}
export function recordBusImpact(state){state.cooldown=2.5;}
// Optional incidental bump only. No intentional player targeting.
export function allowIncidentalPlayerBump(state,aggressive){
 if(!aggressive||state.playerBumps>=1)return false;
 state.playerBumps++;return true;
}
