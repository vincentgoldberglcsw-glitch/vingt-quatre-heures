export function createRival({track,ground,free,pit,edgeX,edgeZ,spawn,half=1.65,width=.95}){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const q={x:spawn.x,z:spawn.z,y:ground(spawn.x,spawn.z),h:spawn.h,vx:0,vz:0,vy:0,air:0,damage:0,dead:false,age:0,steer:0,hitAt:-100,pitch:0,roll:0};
 let k=track.nearest(q.x,q.z),think=0;
 function harm(n){if(!q.dead){q.damage=clamp(q.damage+n,0,100);if(q.damage>=100){q.dead=true;q.vx=q.vz=q.vy=0;q.air=0;}}}
 function step(dt,p,body){
  dt=clamp(dt,0,.05);q.age+=dt;let hit=false,contact=0;
  const impact=v=>{if(v<1.5||q.age-q.hitAt<.65)return;q.hitAt=q.age;hit=true;harm(Math.min(32,3+v*1.7));};
  if(!q.dead){
   const pd=p?Math.hypot(p.x-q.x,p.z-q.z):1e9,bout=q.age%26,chase=p&&bout>9&&bout<21&&q.age>(q.calm||0)&&pd<90;if(chase&&!q.was)q.taunt=1;q.was=chase;   // about 12 seconds in every 26, and he backs off for a while once he has had his bump
   think-=dt;if(think<=0){k=track.nearest(q.x,q.z);think=.2;}
   const s=track.S[(k+Math.max(3,Math.round(13/track.ds)))%track.N],o=Math.sin(q.age*.8)*3.5;
   let tx=s.x+s.tz*o,tz=s.z-s.tx*o;
   if(chase){const lead=clamp(Math.hypot(p.x-q.x,p.z-q.z)*.28,1,8),side=Math.sin(q.age*1.5)*1.9;tx=p.x+Math.sin(p.h)*lead+Math.cos(p.h)*side;tz=p.z+Math.cos(p.h)*lead-Math.sin(p.h)*side;}
   const err=angle(Math.atan2(tx-q.x,tz-q.z)-q.h),wear=q.damage/100,speed=Math.hypot(q.vx,q.vz),goal=(chase?(pd<9?Math.min(23,Math.hypot(p.vx,p.vz)+3):23):19)*(1-.76*wear)*(1-.48*Math.min(1,Math.abs(err)));
   q.steer=clamp(err*1.65,-1,1);q.h+=clamp(err,-1,1)*dt*(1.8-.65*wear)+Math.sin(q.age*9)*wear*dt*.28;
   const sp=speed+clamp(goal-speed,-10*dt,8*(1-.83*wear)*dt);q.vx=Math.sin(q.h)*sp;q.vz=Math.cos(q.h)*sp;
   const nx=q.x+q.vx*dt,nz=q.z+q.vz*dt;
   if(Math.hypot(nx/edgeX,nz/edgeZ)>.995||!free(nx,nz,Math.hypot(half,width)*.88)){impact(sp);q.vx*=.2;q.vz*=.2;q.h+=dt*2.4;if(hit)q.h+=Math.PI*.43;}else{q.x=nx;q.z=nz;}
   const gy=ground(q.x,q.z);
   if(q.air){q.vy-=22*dt;q.y+=q.vy*dt;q.air+=dt;if(q.y<=gy){impact(Math.max(0,-q.vy-2));q.y=gy;q.vy=0;q.air=0;}}
   else if(sp>11&&gy<q.y-.08){q.air=dt;q.vy=Math.max(-3,(gy-q.y)/dt);q.y+=q.vy*dt;}else{q.y=gy;q.vy=0;}
   if(Math.hypot(q.x-pit.x,q.z-pit.z)<pit.R)harm(100);
   // Engine strain accumulates even in the limp-home stage, never heals.
   harm(dt*(.12+.24*sp/24));
   const f=Math.sin(q.h),g=Math.cos(q.h);
   q.pitch=clamp(Math.atan2(ground(q.x-f*half,q.z-g*half)-ground(q.x+f*half,q.z+g*half),2*half),-.35,.35);
   q.roll=clamp(Math.atan2(ground(q.x-g*width,q.z+f*width)-ground(q.x+g*width,q.z-f*width),2*width),-.35,.35);
  }
  if(p&&body&&Math.abs(p.y-q.y)<Math.max(1,body.height||1.5)){
   const a=[Math.sin(q.h),Math.cos(q.h)],b=[a[1],-a[0]],c=[Math.sin(p.h),Math.cos(p.h)],d=[c[1],-c[0]],dx=p.x+c[0]*(body.center||0)-q.x,dz=p.z+c[1]*(body.center||0)-q.z,dot=(v,w)=>v[0]*w[0]+v[1]*w[1];
   let depth=Infinity,n=null;
   for(const ax of [a,b,c,d]){const s=dx*ax[0]+dz*ax[1],over=half*Math.abs(dot(a,ax))+width*Math.abs(dot(b,ax))+(body.half||2)*Math.abs(dot(c,ax))+(body.width||1)*Math.abs(dot(d,ax))-Math.abs(s);if(over<=0){n=null;break;}if(over<depth){depth=over;n=ax.map(x=>x*(s>=0?1:-1));}}
   if(n){const rel=(q.vx-p.vx)*n[0]+(q.vz-p.vz)*n[1],share=q.dead?1:.7;p.x+=n[0]*(depth+.015)*share;p.z+=n[1]*(depth+.015)*share;if(!q.dead){q.x-=n[0]*(depth+.015)*(1-share);q.z-=n[1]*(depth+.015)*(1-share);}if(rel>0){p.vx+=n[0]*rel*.5;p.vz+=n[1]*rel*.5;if(rel>1.5&&q.was)q.calm=q.age+7;if(!q.dead){q.vx-=n[0]*rel*.45;q.vz-=n[1]*rel*.45;}impact(rel);if(hit)contact=rel;}}
  }
  if(q.dead){q.vx=q.vz=q.vy=0;q.air=0;q.y=ground(q.x,q.z);}
  return {hit,contact};
 }
 return {q,step};
}
