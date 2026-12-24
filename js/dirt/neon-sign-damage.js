import * as THREE from 'three';
// Sign-only rigid assemblies; no changes to general vehicle debris or collision.
export function makeNeonDamage({scene,root,ground,puff,bump,shock,audio,safe=false}){
 const V=THREE.Vector3, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 let seed=829,damage=0,clock=0,stage=0,contact=false,collapseAt=Infinity,bursts=0,dir=new V(0,0,1),hitVel=new V(),lastImpact=-10;
 const base=root.position.clone(),yaw=root.rotation.y;
 const groups=new Map(),bodies=[],glass=[],events=[];
 const box=new THREE.Box3(),p=new V(),q=new V(),normal=new V(),iv=new V(),rot=new THREE.Quaternion(),axis=new V(),inv=new THREE.Matrix4();
 const flash=new THREE.PointLight(0xff9a55,0,9,2);scene.add(flash);let flashT=0;
 const hinge=new THREE.Group();hinge.position.y=.49;root.add(hinge);
 for(const child of [...root.children]){
  if(child===hinge)continue;
  const key=child.userData.neonPart||'pedestal';
  if(key==='foot')continue;
  let g=groups.get(key);
  if(!g){g=new THREE.Group();g.name='neon-'+key;hinge.add(g);groups.set(key,g);}
  child.position.y-=hinge.position.y;g.add(child);
 }
 root.updateMatrixWorld(true);
 const neonMeshes=[];for(const g of groups.values())g.traverse(m=>{if(m.isMesh&&!Array.isArray(m.material)&&m.material.emissiveIntensity>1){m.material=m.material.clone();neonMeshes.push(m);}});
 // Interior hardware lives behind the face; revealed when assemblies separate.
 const hardware=new THREE.Group();hardware.name='neon-electronics';hinge.add(hardware);
 const iron=new THREE.MeshStandardMaterial({color:0x343b38,metalness:.75,roughness:.6});
 const copper=new THREE.MeshStandardMaterial({color:0x9d502b,metalness:.8,roughness:.42});
 for(let i=0;i<3;i++){
  const t=new THREE.Mesh(new THREE.BoxGeometry(.28,.39,.24),iron);
  t.position.set(-.8+i*.48,2.45,-.09);hardware.add(t);
  for(let j=0;j<3;j++){
   const w=new THREE.Mesh(new THREE.TorusGeometry(.095,.025,6,12),copper);
   w.position.set(t.position.x,t.position.y-.1+j*.10,.05);hardware.add(w);
  }
 }
 hardware.visible=false;
 groups.set('electronics',hardware);
 const shardGeo=new THREE.TetrahedronGeometry(1,0);
 const shardMats=[0xd2f8dd,0xff8a4e,0x68aaa5].map(color=>new THREE.MeshStandardMaterial({color,metalness:.1,roughness:.24,transparent:true,opacity:.82}));
 const shardMesh=shardMats.map(m=>new THREE.InstancedMesh(shardGeo,m,safe?16:28));
 for(const m of shardMesh){m.count=0;m.frustumCulled=false;scene.add(m);}
 const dummy=new THREE.Object3D();
 function world(x,y,z=0){return root.localToWorld(new V(x,y,z));}
 function dustAt(at,n,scale=1){for(let i=0;i<n;i++)puff(at.x+(rand()-.5)*1.4,ground(at.x,at.z)+.14,at.z+(rand()-.5)*1.4,(rand()-.5)*4,(rand()-.5)*4,(.55+rand())*scale,.65+rand(),.35,0xb79a76);}
 function electrical(at){
  bursts++;flash.position.copy(at);flashT=.18;
  shock?.(at,dir);audio?.('electric',.65);
  for(let i=0;i<(safe?9:15)&&glass.length<(safe?48:84);i++){
   const a=rand()*Math.PI*2,r=2+rand()*7;
   glass.push({p:at.clone(),v:new V(Math.cos(a)*r,1+rand()*5,Math.sin(a)*r),s:.025+rand()*.06,t:rand()*6,k:i%3,rest:false});
  }
 }
 function detach(key,force=1){
  const g=groups.get(key);if(!g||g.userData.detached)return;
  g.userData.detached=true;g.visible=true;g.updateWorldMatrix(true,true);
  // Center pivot on actual world bounds, preserve world transform of all children.
  box.setFromObject(g);const center=box.getCenter(new V()),size=box.getSize(new V());
  const pivot=new THREE.Group();pivot.name='wreck-'+key;pivot.position.copy(center);scene.add(pivot);pivot.attach(g);
  const half=size.multiplyScalar(.5);
  // Sample geometry bounds in the world-aligned pivot frame at release.
  const support=[];pivot.updateMatrixWorld(true);
  g.traverse(m=>{if(!m.isMesh||!m.geometry)return;m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox;if(!bb)return;
   for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){
    support.push(pivot.worldToLocal(m.localToWorld(new V(x,y,z))));
   }
  });
  const mass=key==='arrow'?95:key==='pedestal'?150:key==='electronics'?22:key==='top'?110:65;
  const speed=clamp(hitVel.length()*.12*force,.35,3.8)*Math.sqrt(80/mass);
  bodies.push({pivot,key,mass,support,half,v:dir.clone().multiplyScalar(speed).add(new V((rand()-.5)*.8,.15+rand()*.55,(rand()-.5)*.8)),w:new V(dir.z*.48,(rand()-.5)*.65,-dir.x*.48).multiplyScalar(Math.sqrt(80/mass)),rest:false,bounces:0});
 }
 function fail(){
  if(stage>=2)return;stage=2;collapseAt=clock;hardware.visible=true;
  const schedule=[['arrow',.09],['star',.18],['top',.26],['middle',.39],['bottom',.52],['electronics',.63],['pedestal',.78]];
  for(const [key,t] of schedule)events.push({at:clock+t,run:()=>detach(key,key==='arrow'?1.25:1)});
  const points=[[2.8,5.05,.16],[-1.15,5.1,.29],[1.5,4.6,.29],[0,2.7,.3],[-.35,3.0,0]];
  points.forEach((a,i)=>events.push({at:clock+.06+i*.14,run:()=>{electrical(world(...a));const live=neonMeshes.filter(m=>m.visible);for(let j=0;j<Math.ceil(live.length*.37);j++){const m=live[j];if(m){m.visible=false;m.material.emissiveIntensity=0;}}}}));
  events.push({at:clock+.92,run:()=>{for(const m of neonMeshes){m.visible=false;m.material.emissiveIntensity=0;}stage=3;}});
 }
 function collide(P,car,dt){
  if(!car||stage>=2)return;
  const w=car.wheels?.[0]?.at;if(!w)return;
  const half=car.collisionHalf||Math.abs(w.z)+.94,width=car.collisionWidth||Math.abs(w.x)+.4,center=car.collisionCenter||0;
  if(Math.hypot(P.x-base.x,P.z-base.z)>half+width+7){contact=false;return;}
  if(P.y>base.y+2.8){contact=false;return;}
  root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();
  const fx=Math.sin(P.h),fz=Math.cos(P.h),reach=Math.max(0,half-width*.65),n=Math.max(2,Math.ceil(2*reach/Math.max(.5,width)));
  let overlap=0,lnx=0,lnz=0;
  // Sample the current and previous fixed-step footprints against the actual pedestal rectangle.
  for(let k=0;k<=n;k++)for(const prev of [0,1]){
   const end=center-reach+2*reach*k/n;
   p.set(P.x+fx*end-P.vx*dt*prev,P.y,P.z+fz*end-P.vz*dt*prev).applyMatrix4(inv);
   const cx=clamp(p.x,-1.57,.91),cz=clamp(p.z,-.28,.38);
   let dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz),o=width-d;
   if(d<.0001){const faces=[[p.x+1.57,-1,0],[.91-p.x,1,0],[p.z+.28,0,-1],[.38-p.z,0,1]].sort((a,b)=>a[0]-b[0]);o=width+faces[0][0];dx=faces[0][1];dz=faces[0][2];d=1;}
   if(o>overlap){overlap=o;lnx=dx/d;lnz=dz/d;}
  }
  if(overlap<=0){contact=false;return;}
  normal.set(lnx,0,lnz).applyAxisAngle(new V(0,1,0),yaw);
  const speed=Math.max(0,-(P.vx*normal.x+P.vz*normal.z));
  if(!contact&&speed>1.8&&clock-lastImpact>.35){
   contact=true;lastImpact=clock;hitVel.set(P.vx,0,P.vz);dir.copy(normal).negate();
   damage+=Math.min(1.2,(speed/9)**2*.72);stage=1;
   dustAt(base,safe?7:12);bump(Math.min(.72,speed*.045));audio?.('metal',clamp(speed/12,.2,.85));
   electrical(world(-.4,2.7,.25));
   if(damage>=.85||speed>=11)fail();
  }
  if(stage<2){P.x+=normal.x*Math.min(overlap,.8);P.z+=normal.z*Math.min(overlap,.8);P.vx+=normal.x*speed*1.04;P.vz+=normal.z*speed*1.04;}
  else {P.vx+=normal.x*speed*.32;P.vz+=normal.z*speed*.32;}
 }
 function tick(dt){
  clock+=dt;if(stage===0)return;
  if(stage===1||stage===2){
   const a=stage===2?clamp((clock-collapseAt)*1.15,0,.88):Math.min(.35,damage*.35);
   hinge.rotation.x+=((dir.z*a)-hinge.rotation.x)*(1-Math.exp(-dt*5));
   hinge.rotation.z+=((-dir.x*a)-hinge.rotation.z)*(1-Math.exp(-dt*5));
  }
  for(let i=events.length-1;i>=0;i--)if(events[i].at<=clock){const e=events.splice(i,1)[0];e.run();}
  flashT=Math.max(0,flashT-dt);flash.intensity=flashT*80;
  for(const b of bodies){
   if(b.rest)continue;
   b.v.y-=9.81*dt;b.pivot.position.addScaledVector(b.v,dt);
   const spin=b.w.length();if(spin>1e-5){axis.copy(b.w).normalize();rot.setFromAxisAngle(axis,spin*dt);b.pivot.quaternion.premultiply(rot);}
   let penetration=0;
   for(const s of b.support){q.copy(s).applyQuaternion(b.pivot.quaternion).add(b.pivot.position);penetration=Math.max(penetration,ground(q.x,q.z)+.035-q.y);}
   if(penetration>0){
    b.pivot.position.y+=penetration;
    if(b.v.y<-.6){if(b.bounces===0){dustAt(b.pivot.position,safe?4:7,1.1);audio?.('metal',.35);}b.bounces++;b.v.y*=-.12;}
    else b.v.y=0;
    b.v.x*=Math.exp(-dt*9);b.v.z*=Math.exp(-dt*9);b.w.multiplyScalar(Math.exp(-dt*7));
    if(b.v.length()<.23&&b.w.length()<.18){b.rest=true;}
   }
  }
  const counts=[0,0,0];
  for(const g of glass){
   if(!g.rest){g.v.y-=12*dt;g.p.addScaledVector(g.v,dt);g.t+=dt*6;const h=ground(g.p.x,g.p.z)+g.s*.3;if(g.p.y<h){g.p.y=h;g.v.y*=-.25;g.v.x*=.58;g.v.z*=.58;if(g.v.length()<.7)g.rest=true;}}
   dummy.position.copy(g.p);dummy.scale.setScalar(g.s);dummy.rotation.set(g.t,g.t*.7,g.t*1.2);dummy.updateMatrix();
   shardMesh[g.k].setMatrixAt(counts[g.k]++,dummy.matrix);
  }
  shardMesh.forEach((m,i)=>{m.count=counts[i];m.instanceMatrix.needsUpdate=true;});
  if(stage===3&&bodies.every(b=>b.rest))stage=4;
 }
 return {collide,tick,position:base.clone(),state:()=>({stage,damage,bursts,metal:bodies.length,glass:glass.length,settled:bodies.filter(b=>b.rest).length,colliders:stage<2?1:0})};
}
