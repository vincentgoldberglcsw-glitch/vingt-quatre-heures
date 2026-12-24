import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createAnimal,poseAnimal} from '../wildlife/rig.js';
import {groundTilt} from '../wildlife/contact.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a);
let geometry,material;
function burgerGeometry(){
 if(geometry)return geometry;
 const parts=[],C=new THREE.Color();
 function add(g,col){const q=g.index?g.toNonIndexed():g;const p=q.attributes.position,cs=[];C.set(col);for(let i=0;i<p.count;i++){const f=.91+.09*Math.sin(p.getX(i)*231+p.getY(i)*171+p.getZ(i)*113);cs.push(C.r*f,C.g*f,C.b*f);}q.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));q.deleteAttribute('uv');parts.push(q);}
 const lathe=(points,col)=>add(new THREE.LatheGeometry(points.map(([x,y])=>new THREE.Vector2(x,y)),12),col);
 lathe([[0,-.08],[.12,-.08],[.156,-.065],[.164,-.042],[.154,-.022],[0,-.02]],0xc9914c);
 lathe([[0,-.025],[.151,-.025],[.16,-.016],[.158,.012],[.15,.021],[0,.021]],0x54331f);
 const cheese=new THREE.BoxGeometry(.235,.009,.235);cheese.rotateY(.32);cheese.translate(0,.021,0);add(cheese,0xe6ae27);
 lathe([[0,.025],[.157,.025],[.159,.04],[0,.04]],0xc43b25);
 const lettuce=new THREE.BufferGeometry(),ps=[],ix=[];for(let k=0;k<=24;k++){const a=k/24*Math.PI*2,r=.166+.008*Math.sin(k*2.7);ps.push(0,.038,0,Math.cos(a)*r,.037+.008*Math.sin(k*2.3),Math.sin(a)*r);if(k)ix.push(k*2-2,k*2-1,k*2+1);}lettuce.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));lettuce.setIndex(ix);lettuce.computeVertexNormals();add(lettuce,0x6c9634);
 lathe([[0,.045],[.163,.045],[.165,.065],[.15,.093],[.117,.115],[.067,.128],[0,.132]],0xc68535);
 for(let k=0;k<12;k++){const a=k*2.39996,r=.118*Math.sqrt((k+.5)/12),g=new THREE.SphereGeometry(1,5,3);g.scale(.012,.003,.005);g.rotateY(a);g.translate(Math.cos(a)*r,.132-.036*(r/.118)**2,Math.sin(a)*r);add(g,0xf1d49c);}
 geometry=mergeGeometries(parts);parts.forEach(p=>p.dispose());geometry.computeBoundingSphere();material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide});return geometry;
}
// Oriented, height-aware vehicle clearance, usable by every ground creature.
export function outsideVehicle(P,car,x,z,r=.2,y=P.y){
 if(!car||y>P.y+car.collisionHeight+r||y<P.y-r)return{x,z,hit:false};
 const f=Math.sin(P.h),g=Math.cos(P.h),dx=x-P.x,dz=z-P.z,u=dx*g-dz*f,v=dx*f+dz*g-(car.collisionCenter||0),W=(car.collisionWidth||1.3)+r,L=(car.collisionHalf||2.5)+r;
 if(Math.abs(u)>=W||Math.abs(v)>=L)return{x,z,hit:false};
 let a=u,b=v;if(W-Math.abs(u)<L-Math.abs(v))a=(u<0?-1:1)*W;else b=(v<0?-1:1)*L;
 return{x:P.x+a*g+(b+(car.collisionCenter||0))*f,z:P.z-a*f+(b+(car.collisionCenter||0))*g,hit:true};
}
export function makeBurgerSystem(scene,ground){
 burgerGeometry();const loose=[],critters=[],capacity=320,mat=new THREE.Matrix4(),rot=new THREE.Quaternion(),scale=V(1,1,1),hidden=new THREE.Matrix4().makeScale(0,0,0);
 const batch=new THREE.InstancedMesh(geometry,material,capacity);batch.count=0;batch.frustumCulled=false;batch.castShadow=true;scene.add(batch);
 const presets=[];let lastSpill=0,clock=0;
 for(const name of ['raccoon','virginia_opossum','brown_rat','striped_skunk'])fetch(new URL('../../assets/wildlife/presets/'+name+'.json',import.meta.url)).then(r=>{if(!r.ok)throw Error(name);return r.json();}).then(p=>presets.push(p)).catch(e=>console.warn(e));
 function load(parent){
   const points=[];for(let iy=0;iy<9;iy++)for(let iz=0;iz<11;iz++)for(let ix=0;ix<5;ix++){const x=(ix-2)*.355+R(-.012,.012),y=1.13+iy*.235+R(-.012,.012),z=-3.31+iz*.357+R(-.014,.014);points.push({p:V(x,y,z),a:R(0,6.28)});}
   const im=new THREE.InstancedMesh(geometry,material,points.length);im.castShadow=true;im.frustumCulled=false;parent.add(im);for(const [i,q] of points.entries())im.setMatrixAt(i,mat.compose(q.p,rot.setFromAxisAngle(V(0,1,0),q.a),scale));im.instanceMatrix.needsUpdate=true;
   const order=points.map((q,i)=>i).sort((i,j)=>points[j].p.y-points[i].p.y||points[i].p.z-points[j].p.z);
   return {spill(hit,P){parent.updateWorldMatrix(true,false);const n=Math.min(order.length,Math.round(18+hit*7));for(let i=0;i<n;i++){const idx=order.shift(),q=points[idx],p=q.p.clone().applyMatrix4(parent.matrixWorld);im.setMatrixAt(idx,hidden);if(loose.length>=capacity)loose.shift();loose.push({p,v:V(P.vx*.48+R(-6,6),R(3,9)+hit*.15,P.vz*.48+R(-6,6)),q:rot.setFromAxisAngle(V(0,1,0),q.a).clone(),w:V(R(-8,8),R(-8,8),R(-8,8)),b:0,rest:false,carried:false});}im.instanceMatrix.needsUpdate=true;if(n){lastSpill=clock;spawn(P);}return n;}};
 }
 function spawn(P){for(let i=0;i<Math.min(6-critters.length,presets.length+2);i++){const p=presets[i%presets.length];if(!p)break;const r=createAnimal(p),a=R(0,6.28),dist=R(10,16),x=P.x+Math.cos(a)*dist,z=P.z+Math.sin(a)*dist;r.group.position.set(x,ground(x,z),z);scene.add(r.group);critters.push({r,p,x,z,h:0,phase:0,state:'seek',age:0});}}
 function clear(){loose.length=0;for(const c of critters)scene.remove(c.r.group);critters.length=0;batch.count=0;}
 function tick(dt,P,car){
   clock+=dt;for(const l of loose){if(l.rest||l.carried||l.gone)continue;l.v.y-=18*dt;l.p.addScaledVector(l.v,dt);const a=l.w.length()*dt;if(a>0)l.q.premultiply(new THREE.Quaternion().setFromAxisAngle(l.w.clone().normalize(),a));const y=ground(l.p.x,l.p.z)+.10;if(l.p.y<y){l.p.y=y;l.b++;if(l.b>3||Math.abs(l.v.y)<2){l.rest=true;l.q.setFromAxisAngle(V(0,1,0),R(0,6.28));}else{l.v.y*=-.30;l.v.x*=.64;l.v.z*=.64;l.w.multiplyScalar(.5);}}}
   if(loose.some(l=>l.rest&&!l.gone&&!l.carried)&&critters.length<2&&clock-lastSpill<10)spawn(P);
   for(let i=critters.length-1;i>=0;i--){const c=critters[i];c.age+=dt;const dcar=Math.hypot(c.x-P.x,c.z-P.z);let target=c.target;
     if(c.state==='seek'&&(!target||target.carried||target.gone||!loose.includes(target)||critters.some(other=>other!==c&&other.state==='seek'&&other.target===target&&other.age>c.age))){target=null;let best=40;for(const l of loose){if(!l.rest||l.carried||l.gone||critters.some(other=>other!==c&&other.state==='seek'&&other.target===l))continue;const d=Math.hypot(c.x-l.p.x,c.z-l.p.z);if(d<best){best=d;target=l;}}c.target=target;}
     if(c.state==='seek'&&target&&Math.hypot(c.x-target.p.x,c.z-target.p.z)<.55){target.carried=true;c.state='flee';c.age=0;c.food=target;}
     const flee=c.state==='flee'||dcar<3.3;let goal=flee?Math.atan2(c.x-P.x,c.z-P.z):target?Math.atan2(target.p.x-c.x,target.p.z-c.z):c.h;
     // Local separation lets scavengers approach distinct food without walking through one another.
     let sx=0,sz=0;for(const other of critters){if(other===c)continue;const dx=c.x-other.x,dz=c.z-other.z,d=Math.hypot(dx,dz),space=Math.max(.35,(c.p.body.width+other.p.body.width)*.75);if(d>1e-5&&d<space){const w=1-d/space;sx+=dx/d*w;sz+=dz/d*w;}}
     goal=Math.atan2(Math.sin(goal)+sx*.8,Math.cos(goal)+sz*.8);
     c.h+=Math.atan2(Math.sin(goal-c.h),Math.cos(goal-c.h))*Math.min(1,dt*8);const sp=flee?Math.min(6,c.p.moveSpeed.sprint*1.4):target?Math.max(1.2,c.p.moveSpeed.walk*1.5):0;
     c.x+=Math.sin(c.h)*sp*dt;c.z+=Math.cos(c.h)*sp*dt;const safe=outsideVehicle(P,car,c.x,c.z,Math.max(.35,c.p.body.length*.6),ground(c.x,c.z));c.x=safe.x;c.z=safe.z;
     const tilt=groundTilt(ground,c.x,c.z,c.h,c.p.body.length*.42,c.p.body.width*.45,dt,c.tilt||(c.tilt={pitch:0,roll:0}));c.r.group.position.set(c.x,ground(c.x,c.z),c.z);c.r.group.rotation.set(tilt.pitch,c.h,tilt.roll,'YXZ');c.phase+=dt*sp*7;poseAnimal(c.r,{state:'Walk',blend:0,velocity:sp,lateral:0,phase:c.phase,time:clock},c.p,dt);
     if(c.food){c.food.p.set(c.x+Math.sin(c.h)*c.p.body.length*.48,ground(c.x,c.z)+c.p.body.height*.58,c.z+Math.cos(c.h)*c.p.body.length*.48);c.food.q.setFromAxisAngle(V(0,1,0),c.h);}
     if(c.age>19||c.state==='flee'&&c.age>6){if(c.food)c.food.gone=true;scene.remove(c.r.group);critters.splice(i,1);}
   }
   let i=0;for(const l of loose){if(l.gone)continue;batch.setMatrixAt(i++,mat.compose(l.p,l.q,scale));}batch.count=i;batch.instanceMatrix.needsUpdate=true;
 }
 return {load,tick,clear};
}