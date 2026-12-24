// Persistent deformation, metres and seconds; no per-frame allocations in the mesh pass.
export function createGantryDamage(X,base,height=8.9){
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const s={hits:0,damage:[0,0],direction:[1,1],target:[0,0],angle:[0,0],cooldown:0,collapsed:false,settled:true};
 function impact(side,normalSpeed,dz){
  if(s.collapsed||s.cooldown>0||normalSpeed<3)return false;
  const i=side<0?0:1;s.hits++;s.cooldown=.8;s.settled=false;
  if(s.damage[i]===0)s.direction[i]=Math.abs(dz)>.1?Math.sign(dz):s.direction[i];
  s.damage[i]+=Math.min(1.35,.8+normalSpeed*.035);
  // Four distinct impacts, regardless of which post was struck.
  if(s.hits>=4){s.collapsed=true;const d=s.direction[i];s.direction=[d,d];s.target=[d*1.48,d*1.48];}
  else for(let j=0;j<2;j++)s.target[j]=s.direction[j]*Math.min(.68,.155*s.damage[j]+.035*s.hits);
  return true;
 }
 function tick(dt){
  s.cooldown=Math.max(0,s.cooldown-dt);
  if(s.settled)return false;
  let moving=false;for(let i=0;i<2;i++){let d=s.target[i]-s.angle[i];if(Math.abs(d)>.001){s.angle[i]+=d*(1-Math.exp(-dt*(s.collapsed?2.6:5)));moving=true;}else s.angle[i]=s.target[i];}
  s.settled=!moving;return true;
 }
 function deform(x,y,z,out){
  const w=clamp((x+X)/(2*X),0,1),b=base[0]*(1-w)+base[1]*w,L=height-b;
  const a0=s.angle[0],a1=s.angle[1],t=clamp((y-b)/L,0,1),a=a0*(1-w)+a1*w;
  // Blend the two support endpoints across the header; add a permanent bowed kink
  // below mid-height, with an anchored foot and an attached top.
  const dy=L*((Math.cos(a0)-1)*(1-w)+(Math.cos(a1)-1)*w)*t;
  const dz=L*(Math.sin(a0)*(1-w)+Math.sin(a1)*w)*t;
  const bow=.42*Math.sin(Math.PI*t)*a;
  const sag=s.collapsed?Math.sin(Math.PI*w)*Math.min(.48,Math.abs(a)*.25)*t:0;
  out.x=x;out.y=y+dy-sag;out.z=z+dz+bow;return out;
 }
 return {s,impact,tick,deform};
}
