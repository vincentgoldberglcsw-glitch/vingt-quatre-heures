// Vehicles knocked off their stands: heavy bodies that tumble a short way, come to rest on a side, wheels or roof, and can be hit again.
import * as T from 'three';
export function makeWrecks(scene,ground,{puff,bump,onRest}={}){
 const list=[],R=(a,b)=>a+Math.random()*(b-a),q=new T.Quaternion(),ax=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),up=new T.Vector3(0,1,0),n=new T.Vector3(),m4=new T.Matrix4();
 const slope=(x,z)=>n.set(ground(x-1.2,z)-ground(x+1.2,z),2.4,ground(x,z-1.2)-ground(x,z+1.2)).normalize();
 // obj stands at its own origin on the ground; box is its bounds in its own frame
 function add(obj,box,vx,vz,o={}){
  const c=box.getCenter(new T.Vector3()),h=box.getSize(new T.Vector3()).multiplyScalar(.5),g=new T.Group();
  obj.updateMatrixWorld(true);g.position.copy(c.clone().applyMatrix4(obj.matrixWorld));g.quaternion.copy(obj.quaternion);scene.add(g);obj.position.copy(c).negate();obj.quaternion.identity();g.add(obj);obj.visible=true;
  const w={g,h,mass:Math.max(.6,Math.min(3.2,h.x*h.y*h.z/2.1)),vx:0,vy:0,vz:0,w:new T.Vector3(),rest:true,cool:0,...o};list.push(w);kick(w,vx,vz);return w;}
 // Heavy things move less. A hard hit lifts and rolls it, a nudge only shoves it.
 function kick(w,vx,vz){const sp=Math.hypot(vx,vz)||1,k=Math.min(15,2+sp*.62)/w.mass**.55;w.vx=vx/sp*k;w.vz=vz/sp*k;w.cool=.45;w.rest=false;
  if(sp>8){w.vy=Math.min(6.5,1.5+sp*.17)/w.mass**.4;const s=Math.min(4.2,.7+sp*.10)/w.mass**.35;w.w.set(vz/sp*s+R(-.5,.5),R(-1,1),-vx/sp*s+R(-.5,.5));}else{w.vy=0;w.w.set(0,R(-.8,.8),0);}}
 const axes=w=>{X.set(1,0,0).applyQuaternion(w.g.quaternion);Y.set(0,1,0).applyQuaternion(w.g.quaternion);Z.set(0,0,1).applyQuaternion(w.g.quaternion);};
 const reach=w=>{axes(w);return Math.abs(X.y)*w.h.x+Math.abs(Y.y)*w.h.y+Math.abs(Z.y)*w.h.z;};
 // the resting pose: whichever of its faces is nearest the ground lies flat on it
 function lie(w,k){axes(w);const f=[X,Y,Z].map((a,i)=>({a:a.clone(),i,y:a.y})).sort((a,b)=>Math.abs(b.y)-Math.abs(a.y));let t=f[0];if(t.i===2&&Math.abs(f[1].y)>.12)t=f[1];
  const a=t.a.multiplyScalar(Math.sign(t.y)||1);q.setFromUnitVectors(a,slope(w.g.position.x,w.g.position.z));w.g.quaternion.slerp(q.multiply(w.g.quaternion),k);return a.dot(n);}
 function tick(dt){for(const w of list){w.cool-=dt;if(w.rest)continue;const p=w.g.position;
   w.vy-=17*dt;p.x+=w.vx*dt;p.y+=w.vy*dt;p.z+=w.vz*dt;const s=w.w.length();if(s>1e-3)w.g.quaternion.premultiply(q.setFromAxisAngle(ax.copy(w.w).divideScalar(s),s*dt));
   const f=ground(p.x,p.z)+reach(w);
   if(p.y<=f+.02){const hit=-w.vy;p.y=f;w.vy=hit>4?hit*.16:0;const sp=Math.hypot(w.vx,w.vz),d=Math.max(0,sp-13*dt);w.vx*=d/(sp||1);w.vz*=d/(sp||1);w.w.multiplyScalar(Math.exp(-dt*5));
    if(hit>3)for(let i=0;i<7;i++)puff?.(p.x+R(-w.h.x,w.h.x),ground(p.x,p.z)+.2,p.z+R(-w.h.z,w.h.z),R(-2,2),R(-2,2),R(1,2.2),R(.8,1.6),.4);
    else if(sp>4&&Math.random()<dt*20)puff?.(p.x,ground(p.x,p.z)+.2,p.z,R(-1,1),R(-1,1),R(.8,1.5),R(.6,1.1),.3);
    const flat=lie(w,1-Math.exp(-dt*7));p.y=ground(p.x,p.z)+reach(w);
    if(d<.15&&w.w.length()<.25&&flat>.9995){w.rest=true;w.vx=w.vy=w.vz=0;lie(w,1);seat(w);onRest?.(w);}}
  }}
 // sit on the high points under its footprint, never above the ground and never through it
 function seat(w){axes(w);const p=w.g.position,k=[[X,w.h.x],[Y,w.h.y],[Z,w.h.z]].sort((a,b)=>Math.abs(b[0].y)-Math.abs(a[0].y));let y=-1e9;for(const u of[-.7,0,.7])for(const v of[-.7,0,.7]){const dx=k[1][0].x*k[1][1]*u+k[2][0].x*k[2][1]*v,dy=k[1][0].y*k[1][1]*u+k[2][0].y*k[2][1]*v,dz=k[1][0].z*k[1][1]*u+k[2][0].z*k[2][1]*v;y=Math.max(y,ground(p.x+dx,p.z+dz)-dy);}p.y=y+k[0][1]*Math.abs(k[0][0].y)-.04;}
 // P against every wreck: three circles along the car against the wreck's box
 function collide(P,car){const L=car.collisionHalf||2.2,r=(car.collisionWidth||1.05),fx=Math.sin(P.h),fz=Math.cos(P.h);
  for(const w of list){const p=w.g.position,big=Math.max(w.h.x,w.h.y,w.h.z);if(Math.hypot(P.x-p.x,P.z-p.z)>big+L+r+1||P.y>p.y+big||P.y<p.y-big-3)continue;axes(w);
   const top=p.y+Math.abs(X.y)*w.h.x+Math.abs(Y.y)*w.h.y+Math.abs(Z.y)*w.h.z;if(P.y>top-.1)continue;
   for(const e of[L-r*.6,0,-L+r*.6]){const cx=P.x+fx*e-p.x,cz=P.z+fz*e-p.z;let bx=0,bz=0;for(const[a,h]of[[X,w.h.x],[Y,w.h.y],[Z,w.h.z]]){const l=a.x*a.x+a.z*a.z;if(l<.05)continue;const t=Math.max(-h,Math.min(h,(cx*a.x+cz*a.z)/l));bx+=a.x*t;bz+=a.z*t;}
    let nx=cx-bx,nz=cz-bz,d=Math.hypot(nx,nz);if(d>=r)continue;if(d<1e-4){nx=cx||1;nz=cz;d=Math.hypot(nx,nz);nx/=d;nz/=d;d=0;}else{nx/=d;nz/=d;}
    P.x+=nx*(r-d);P.z+=nz*(r-d);const into=-(P.vx*nx+P.vz*nz);if(into>0){if(into>1.2&&w.cool<=0){kick(w,-nx*into+P.vx*.25,-nz*into+P.vz*.25);bump?.(Math.min(.6,into*.03));w.onHit?.(into);}const keep=.45;P.vx+=nx*into*keep;P.vz+=nz*into*keep;}
   }}}
 function clear(){for(const w of list)scene.remove(w.g);list.length=0;}
 return {add,tick,collide,clear,list};
}
