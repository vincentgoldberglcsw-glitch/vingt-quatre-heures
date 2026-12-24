// Pure gameplay contact math. Sweeps a moving object relative to a moving car's
// yaw-oriented envelope. Conservative expanded box; no triangle/rigid-body claim.
export function sweepContact(a,b,prev,car,shape,r=.2,ry=r){
 const finite=v=>Number.isFinite(v),valid=p=>p&&[p.x,p.y,p.z,p.h].every(finite);
 if(!valid(car)||![a.x,a.y,a.z,b.x,b.y,b.z,r,ry,shape.half,shape.width,shape.height,shape.center].every(finite)||r<0||ry<0)return null;
 if(!valid(prev)||Math.hypot(car.x-prev.x,car.y-prev.y,car.z-prev.z)>30)prev=car;
 const local=(p,c)=>{const dx=p.x-c.x,dz=p.z-c.z,s=Math.sin(c.h),co=Math.cos(c.h);return [dx*co-dz*s,p.y-c.y,dx*s+dz*co-shape.center];};
 const A=local(a,prev),B=local(b,car),lo=[-shape.width-r,-ry,-shape.half-r],hi=[shape.width+r,shape.height+ry,shape.half+r];
 const inside=p=>p.every((v,k)=>v>lo[k]+1e-7&&v<hi[k]-1e-7);
 const world=(q)=>{const s=Math.sin(car.h),c=Math.cos(car.h),z=q[2]+shape.center;return {x:car.x+q[0]*c+z*s,y:car.y+q[1],z:car.z-q[0]*s+z*c};};
 let axis=-1,sign=0,t=0,Q;
 if(inside(A)){
  if(!inside(B))return null; // an already overlapping object is leaving, not entering
  Q=B.slice();let best=Infinity;for(let k=0;k<3;k++){for(const side of [-1,1]){const d=side<0?B[k]-lo[k]:hi[k]-B[k];if(d<best){best=d;axis=k;sign=side;}}}
 }else{
  let enter=0,exit=1;
  for(let k=0;k<3;k++){const v=B[k]-A[k];if(Math.abs(v)<1e-9){if(A[k]<lo[k]||A[k]>hi[k])return null;continue;}
   const u=(lo[k]-A[k])/v,w=(hi[k]-A[k])/v,near=Math.min(u,w),far=Math.max(u,w);
   if(near>=enter){enter=near;axis=k;sign=v>0?-1:1;}exit=Math.min(exit,far);if(enter>exit)return null;
  }
  if(axis<0||enter<0||enter>1)return null;t=enter;Q=A.map((v,k)=>v+(B[k]-v)*t);
 }
 Q[axis]=(sign<0?lo[axis]:hi[axis])+sign*.012;
 const n=[0,0,0];n[axis]=sign;const s=Math.sin(car.h),c=Math.cos(car.h);
 return {t,point:world(Q),normal:{x:n[0]*c+n[2]*s,y:n[1],z:-n[0]*s+n[2]*c}};
}
export function reboundContact(velocity,carVelocity,n,restitution=.28){
 const rel={x:velocity.x-carVelocity.x,y:velocity.y-carVelocity.y,z:velocity.z-carVelocity.z};
 const inward=rel.x*n.x+rel.y*n.y+rel.z*n.z;
 const impulse=Math.max(0,-inward)*(1+restitution);
 return {x:velocity.x+n.x*impulse,y:velocity.y+n.y*impulse,z:velocity.z+n.z*impulse,impact:Math.max(0,-inward)};
}
