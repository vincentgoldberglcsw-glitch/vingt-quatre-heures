// ENV_NEW_MillionDollarGraveyard_01 — staged candidate, NOT visually benchmarked.
// Reuse game-detail vehicle prototypes; no changes to selectable cars or driving physics.
import * as THREE from 'three';
import {dressOffroad} from '../offroad/dress.js';
import {canvasTex} from '../offroad/kit.js';
import {createAnimal,poseAnimal} from '../wildlife/rig.js';
import {createWinged,poseWinged} from '../wildlife/avian.js';
import {noise} from './track.js';
export const GRAVEYARD={x:-91,z:25,r:41,entry:Math.PI/2};
const TAU=2*Math.PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function createGraveyard({scene,T,scenery,makeManx,camera}){
 const root=new THREE.Group();root.name='ENV_NEW_MillionDollarGraveyard_01';scene.add(root);
 const {x:cx,z:cz,r,entry}=GRAVEYARD,ground=T.ground;
 const at=(a,rad=r)=>{const x=cx+Math.cos(a)*rad,z=cz+Math.sin(a)*rad;return V(x,ground(x,z),z);};
 const std=o=>new THREE.MeshStandardMaterial({roughness:.95,...o});
 let seed=237;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const texture=(base,palette,count=2600)=>canvasTex(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let j=0;j<count;j++){g.fillStyle=palette[j%palette.length];const x=rnd()*w,y=rnd()*h;g.fillRect(x,y,1+rnd()*12,1+rnd()*9);}});
 const sandMap=texture('#c49b70',['#ac805c','#d6b38d','#97704d','#d1ab80']);
 const roadMat=std({map:sandMap,vertexColors:true,side:THREE.DoubleSide});
 const p=[],uv=[],c=[],idx=[];const n=180,m=8;
 for(let i=0;i<=n;i++){const a=entry+i/n*TAU;for(let j=0;j<=m;j++){const rad=r+(j/m-.5)*6.5,b=at(a,rad);p.push(b.x,b.y+.035,b.z);uv.push(b.x/3,b.z/3);const rut=Math.exp(-Math.pow((Math.abs(j/m-.5)-.23)*17,2));const k=1-.23*rut-.08*Math.abs(j/m-.5)+.08*noise(b.x,b.z);c.push(k,k,k);if(i<n&&j<m){const h=i*(m+1)+j;idx.push(h,h+1,h+m+1,h+1,h+m+2,h+m+1);}}}
 sandMap.wrapS=sandMap.wrapT=THREE.RepeatWrapping;
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.setIndex(idx);geo.computeVertexNormals();const road=new THREE.Mesh(geo,roadMat);road.receiveShadow=true;root.add(road);
 // A dirt spur connects the loop to the nearest existing main-course segment.
 const gate=at(entry),k=T.nearest(gate.x,gate.z),q=T.S[k],sp=[],su=[],sc=[],si=[];
 const dx=q.x-gate.x,dz=q.z-gate.z,len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len;
 for(let i=0;i<=48;i++){const f=i/48;for(const s of [-1,1]){const x=gate.x+dx*f+nx*s*2.7,z=gate.z+dz*f+nz*s*2.7;sp.push(x,ground(x,z)+.04,z);su.push(x/3,z/3);sc.push(.92,.92,.92);}if(i<48){const h=i*2;si.push(h,h+1,h+2,h+1,h+3,h+2);}}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));sg.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));sg.setIndex(si);sg.computeVertexNormals();const spur=new THREE.Mesh(sg,roadMat);spur.receiveShadow=true;root.add(spur);
 const timber=std({map:texture('#75513a',['#4b352a','#986f48','#a5815c','#654630']),color:0xffffff});
 const iron=std({map:texture('#60463a',['#9a4b25','#b77942','#482b25','#745848']),metalness:.12});
 function box(parent,w,h,d,mat,x,y,z){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;parent.add(b);return b;}
 const arch=new THREE.Group();arch.position.copy(gate);arch.rotation.y=Math.atan2(-Math.sin(entry),Math.cos(entry));root.add(arch);
 for(const s of [-1,1]){box(arch,.26,4.8,.3,timber,s*4.15,2.4,0);const b=box(arch,.22,2.0,.22,timber,s*3.5,3.45,0);b.rotation.z=-s*.72;}
 box(arch,9.5,.26,.28,timber,0,4.4,0);box(arch,8.5,1.65,.16,iron,0,4.3,0);
 const signMap=canvasTex(1024,256,(g,w,h)=>{g.fillStyle='#514c43';g.fillRect(0,0,w,h);g.strokeStyle='#a96d42';g.lineWidth=14;g.strokeRect(8,8,w-16,h-16);g.textAlign='center';g.fillStyle='#e8d8b1';g.font='900 61px Georgia';g.fillText('THE MILLION DOLLAR',512,82);g.font='900 105px Georgia';g.fillText('GRAVEYARD',512,190);for(let i=0;i<1300;i++){g.fillStyle=['#6d432c55','#bb875255','#39342c55'][i%3];g.fillRect(rnd()*w,rnd()*h,1+rnd()*9,1+rnd()*5);}});
 const sign=std({map:signMap,side:THREE.DoubleSide});for(const z of [-.09,.09]){const m=new THREE.Mesh(new THREE.PlaneGeometry(8.35,1.55),sign);m.position.set(0,4.3,z);if(z<0)m.rotation.y=Math.PI;arch.add(m);}
 const sub=canvasTex(1024,96,(g,w,h)=>{g.fillStyle='#6c4835';g.fillRect(0,0,w,h);g.fillStyle='#f4e5c5';g.font='bold 45px Arial';g.textAlign='center';g.fillText('OFF-ROAD TOUR LOOP · ENTER AT OWN RISK',512,62);});
 const sm=new THREE.Mesh(new THREE.PlaneGeometry(6.9,.58),std({map:sub,side:THREE.DoubleSide}));sm.position.set(0,3.08,-.12);arch.add(sm);
 // Each wreck has local material copies. Preserve the originals and their recognizable silhouette.
 const maps=[texture('#b8ab92',['#98754d','#874c34','#d5bb94','#a18a70']),texture('#92735a',['#884222','#bc7940','#51382b','#c09c73']),texture('#85583f',['#4d3028','#a9532d','#c58e50','#735b48'])];
 const specs=[['t50',0],['carabo',0],['c9',0],['k',0,{base:'#d4c3a5',num:'20'}],['m1',1],['b507',1],['cad66',1],['lr',2],['fury',2],['greentruck',2],['gulf',2]];
 // Low-cost tumbleweeds: irregular woody networks with bifurcating stems, not solid balls.
 const weeds=[],twigMat=new THREE.LineBasicMaterial({color:0x866544,transparent:true,opacity:.93});
 for(let i=0;i<5;i++){
   const lines=[];const add=(a,b)=>lines.push(...a.toArray(),...b.toArray());const size=.32+rnd()*.25;
   for(let j=0;j<45;j++){const az=rnd()*TAU,u=rnd()*2-1,r0=size*(.6+rnd()*.4),v=V(Math.cos(az)*Math.sqrt(1-u*u),u,Math.sin(az)*Math.sqrt(1-u*u)),a=v.clone().multiplyScalar(r0*.14),b=v.clone().multiplyScalar(r0*.55).add(V((rnd()-.5)*.13,(rnd()-.5)*.13,(rnd()-.5)*.13)),c=v.clone().multiplyScalar(r0);add(a,b);add(b,c);for(let k=0;k<3;k++){const f=.4+rnd()*.5,d=b.clone().lerp(c,f),e=d.clone().add(V((rnd()-.5)*.38,(rnd()-.5)*.38,(rnd()-.5)*.38));add(d,e);const h=e.clone().add(V((rnd()-.5)*.15,(rnd()-.5)*.15,(rnd()-.5)*.15));add(e,h);}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lines,3));const w=new THREE.LineSegments(g,twigMat);root.add(w);weeds.push({w,size,a:entry+.6+i*1.05,phase:rnd()*TAU});
 }
 const dustMap=canvasTex(64,64,(g,w,h)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(.45,'rgba(255,255,255,.23)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h);});
 const dusty=new THREE.BufferGeometry(),dustPos=new Float32Array(90*3),dustSeeds=Array.from({length:90},()=>({a:rnd()*TAU,d:rnd()*12-6,h:rnd()*2.8,v:.12+rnd()*.2}));dusty.setAttribute('position',new THREE.BufferAttribute(dustPos,3));const dustCloud=new THREE.Points(dusty,new THREE.PointsMaterial({map:dustMap,color:0xc6a47b,size:3.2,transparent:true,opacity:.24,depthWrite:false}));dustCloud.frustumCulled=false;root.add(dustCloud);
 function atmosphere(t,dt){for(const a of weeds){const d=a.a+.13*Math.sin(t*.22+a.phase),b=at(d,r+1.3+2.5*Math.sin(t*.17+a.phase));a.w.position.set(b.x,b.y+a.size*.85,b.z);a.w.rotation.x+=dt*(1.4+Math.sin(t+a.phase)*.5);a.w.rotation.z+=dt*1.2;}
   for(let i=0;i<dustSeeds.length;i++){const d=dustSeeds[i],a=d.a+t*d.v*.08,b=at(a,r+d.d+Math.sin(t*.22+d.a)*2);dustPos.set([b.x,b.y+.2+d.h,b.z],i*3);}dusty.attributes.position.needsUpdate=true;}
 const wrecks=[],critters=[],birds=[];
 // Local dry thunderstorm. One inexpensive line mesh and one flash light; no rain or physics changes.
 let stormTime=0,nextStrike=8,flashAge=99;
 const boltGeo=new THREE.BufferGeometry(),boltMat=new THREE.LineBasicMaterial({color:0xdde8ff,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false});
 const bolt=new THREE.LineSegments(boltGeo,boltMat);bolt.visible=false;bolt.frustumCulled=false;root.add(bolt);
 const stormLight=new THREE.PointLight(0xc4d7ff,0,180,1.25);root.add(stormLight);
 function strike(){
   flashAge=0;nextStrike=stormTime+17+rnd()*12;
   const a=entry+Math.PI*.35+rnd()*Math.PI*1.1,x=cx+Math.cos(a)*210,z=cz+Math.sin(a)*210,y=ground(x,z),segments=[];
   let prev=V(x,y+132,z);
   for(let i=1;i<=13;i++){const pt=V(x+(rnd()-.5)*21,y+132*(1-i/13),z+(rnd()-.5)*16);segments.push(...prev.toArray(),...pt.toArray());if(i===4||i===7){const q=pt.clone().add(V((rnd()-.5)*28,-18,(rnd()-.5)*22)),q2=q.clone().add(V((rnd()-.5)*16,-14,(rnd()-.5)*12));segments.push(...pt.toArray(),...q.toArray(),...q.toArray(),...q2.toArray());}prev=pt;}
   boltGeo.setAttribute('position',new THREE.Float32BufferAttribute(segments,3));stormLight.position.set(cx+Math.cos(a)*45,ground(cx,cz)+35,cz+Math.sin(a)*45);
   for(const [i,b] of birds.entries()){const origin=b.rig.group.position.clone(),direction=V(origin.x-cx,0,origin.z-cz).normalize();if(direction.lengthSq()<.1)direction.set(1,0,0);const far=origin.clone().addScaledVector(direction,85+i*7);far.y=Math.max(origin.y+30,ground(far.x,far.z)+26);b.fright={age:0,delay:i*.13,origin,far};if(b.prey){b.prey.carried=false;b.prey.g.visible=true;b.prey=null;}b.caught=false;}
 }
 function resetStorm(){stormTime=0;nextStrike=8;flashAge=99;bolt.visible=false;stormLight.intensity=0;for(const b of birds){b.fright=null;}}
 function storm(dt){stormTime+=dt;if(stormTime>=nextStrike)strike();flashAge+=dt;
   const pulse=(center,width)=>Math.max(0,1-Math.abs(flashAge-center)/width);
   const flash=Math.max(pulse(.08,.105),.66*pulse(.30,.085),.34*pulse(.48,.075));
   bolt.visible=flash>.08;boltMat.opacity=flash;stormLight.intensity=flash*3400;return flash;
 }
 function frightFlight(b,dt,t){if(!b.fright)return false;const f=b.fright,g=b.rig.group;f.age+=dt;const age=Math.max(0,f.age-f.delay);
   if(age>=17){b.fright=null;return false;}
   const old=g.position.clone(),u=clamp(age/4.8,0,1),v=clamp((age-11)/6,0,1);
   if(age<4.8){g.position.copy(f.origin).lerp(f.far,u);g.position.y+=Math.sin(Math.PI*u)*5;}
   else if(age<11){g.position.copy(f.far).add(V(Math.sin(age*.8)*3,Math.sin(age*.9)*1.5,Math.cos(age*.8)*3));}
   else{g.position.copy(f.far).lerp(b.perch,v*v*(3-2*v));g.position.y+=Math.sin(Math.PI*v)*9;}
   g.position.y=Math.max(g.position.y,ground(g.position.x,g.position.z)+.12);const delta=g.position.clone().sub(old);if(delta.lengthSq()>.00001)g.rotation.set(-.12,Math.atan2(delta.x,delta.z),0);
   poseWinged(b.rig,{flying:true,height:5,state:'Flight',blend:0,flightPhase:t*10+b.phase,phase:t,time:t},b.p,dt);return true;
 }
 let built=false,building=null;
 async function prepare(){if(built)return;if(building)return building;building=(async()=>{
   for(let i=0;i<specs.length;i++){const [key,zone,opt={}]=specs[i],D=dressOffroad(key,opt,{shine(){},casual:false});const g=new THREE.Group();g.add(D.root);D.seat(false);for(const w of D.wheels){w.node.position.copy(w.at);g.add(w.node);}
    const mats=new Map();g.traverse(o=>{if(!o.isMesh)return;const old=o.material;if(!old||Array.isArray(old))return;let mat=mats.get(old);if(!mat){mat=old.clone();if(mat.color){const rust=new THREE.Color(zone===0?0x9d7f62:zone===1?0x825138:0x67412f);mat.color.lerp(rust,[.24,.57,.83][zone]);}if(!old.transparent&&old.color?.getHex()>0x252525){mat.map=maps[zone];mat.roughness=.97;mat.metalness=.12;if('clearcoat'in mat)mat.clearcoat=0;}else if(old.transparent){mat.opacity=zone===2?.13:.38;mat.roughness=.86;}mats.set(old,mat);}o.material=mat;o.castShadow=true;o.receiveShadow=true;});
    const start=[.23,Math.PI/2+.16,Math.PI*7/6+.16][zone],span=[1.12,1.75,2.15][zone],j=zone===0?i:zone===1?i-4:i-7,count=zone===1?3:4,a=entry+start+span*j/(count-1),b=at(a,r+8.5+(i%2)*2);g.position.copy(b);g.position.y-=[.18,.6,1.15][zone];g.rotation.set([.22,.78,1.17][zone],a+Math.PI/2,(i%2?1:-1)*(.1+zone*.12),'YXZ');root.add(g);wrecks.push({a,g,zone});scenery.parkedSolid(b.x,b.z,2.1,4);if(i===8){const stack=g.clone(true);stack.rotation.set(.1,a+Math.PI/2,-.12);stack.position.y+=2.8;stack.position.x+=.35;root.add(stack);}await new Promise(requestAnimationFrame);
   }
   for(let i=0;i<4;i++){const g=scenery.makeGraveyardScorpion?.();if(g){root.add(g);critters.push({g,a:entry+.6+i*1.45,kind:'scorpion'});}}
   try{const response=await fetch(new URL('../../assets/wildlife/presets/FAUNA_R1_GiantMillipede_04.json',import.meta.url));if(response.ok){const p=await response.json();for(let i=0;i<4;i++){const rig=createAnimal(p);rig.group.scale.setScalar(.42);root.add(rig.group);critters.push({g:rig.group,rig,p,a:entry+1.15+i*1.45,kind:'millipede'});}}}catch(e){console.warn('Graveyard insect asset unavailable',e);}
   try{const res=await fetch(new URL('../../assets/wildlife/presets/BIRD_R1_CorbeauxVulture_10.json',import.meta.url));if(res.ok){const p=await res.json();for(let i=0;i<3;i++){const rig=createWinged(p),wreck=wrecks[1+i*3],b=new THREE.Box3().setFromObject(wreck.g),perch=b.getCenter(V());perch.y=b.max.y+.03;rig.group.position.copy(perch);root.add(rig.group);birds.push({rig,p,perch,phase:i*9,prey:null,caught:false});}}}catch(e){console.warn('Graveyard vulture asset unavailable',e);}
   built=true;
 })();try{await building;}finally{building=null;}}
 const shots=[{name:'WIDE · ENTRY',fov:62,side:-7,back:11,height:4.2},{name:'TELEPHOTO · RARE EXOTICS',fov:24,side:10,back:8,height:2.4},{name:'WIDE · CLASSICS',fov:58,side:-12,back:7,height:7.5},{name:'TELEPHOTO · HEAVY DECAY',fov:20,side:10,back:8,height:2.2},{name:'WIDE · EXIT',fov:65,side:-8,back:14,height:6}];
 let manx=null,elapsed=0,speed=1,active=false,initial=true,shotIndex=0;const total=TAU/.11,eye=V(),look=V(),smoothLook=V();
 function start(){if(!built)throw Error('Graveyard not prepared');manx=makeManx();manx.root.visible=true;elapsed=0;speed=1;active=true;initial=true;}
 function stop(){active=false;manx=null;}
 function tick(dt,t){if(!active)return null;elapsed=Math.min(total,elapsed+dt*speed);const progress=elapsed/total,a=entry+.11*elapsed,pos=at(a),heading=Math.atan2(-Math.sin(a),Math.cos(a));manx.root.position.copy(pos);manx.root.rotation.set(0,heading,0);for(const w of manx.wheels)w.spin.rotation.x-=dt*speed*r*.11/w.r;
   shotIndex=progress<.13?0:progress<.31?1:progress<.60?2:progress<.88?3:4;const s=shots[shotIndex],f=V(Math.sin(heading),0,Math.cos(heading)),side=V(Math.cos(heading),0,-Math.sin(heading));
   eye.copy(pos).addScaledVector(f,-s.back).addScaledVector(side,s.side);eye.y=Math.max(pos.y,ground(eye.x,eye.z))+s.height;
   if(shotIndex===1||shotIndex===3){const w=wrecks.filter(w=>w.zone===(shotIndex===1?0:2)).sort((a,b)=>a.g.position.distanceTo(pos)-b.g.position.distanceTo(pos))[0];look.copy(w?.g.position||pos);look.y+=1.2;}else{look.copy(pos).addScaledVector(f,shotIndex===0?5:3);look.y+=1.6;}
   const blend=initial?1:1-Math.exp(-dt*3.6*Math.sqrt(speed));camera.position.lerp(eye,blend);smoothLook.lerp(look,blend);camera.fov+= (s.fov-camera.fov)*blend;camera.up.set(0,1,0);camera.lookAt(smoothLook);camera.updateProjectionMatrix();initial=false;
   return {pos,done:elapsed>=total,shot:s.name,progress,speed};
 }
 function wildlife(dt,t,pos){atmosphere(t,dt);for(const c of critters){if(c.carried)continue;const b=at(c.a+.018*Math.sin(t*.6+c.a),r+5.6+.25*Math.sin(t+c.a));if(pos&&Math.hypot(pos.x-b.x,pos.z-b.z)<2){const dx=b.x-pos.x,dz=b.z-pos.z,l=Math.max(.01,Math.hypot(dx,dz));b.x+=dx/l*1.4;b.z+=dz/l*1.4;b.y=ground(b.x,b.z);}c.g.position.copy(b);c.g.rotation.y=c.a+t*.1;if(c.rig)poseAnimal(c.rig,{state:'Walk',blend:0,velocity:.12,lateral:0,phase:t*15+c.a,time:t},c.p,dt);}for(const b of birds){if(frightFlight(b,dt,t))continue;const t0=(t+b.phase)%32,g=b.rig.group,prev=g.position.clone();let flying=false;if(t0<12){g.position.copy(b.perch);g.rotation.set(0,b.phase*.2,0);if(b.prey){b.prey.carried=false;b.prey.g.visible=true;b.prey=null;}b.caught=false;}else{flying=true;if(!b.prey)b.prey=critters.find(c=>c.kind==='millipede'&&!c.carried);const prey=b.prey,preyPos=prey?prey.g.position:at(entry+1.1,r+6);if(t0<18){const u=clamp((t0-12)/6,0,1);g.position.copy(b.perch).lerp(preyPos,u);g.position.y+=Math.sin(Math.PI*u)*8+.18*u;}else if(t0<26){if(prey&&!b.caught){b.caught=true;prey.carried=true;b.catchPoint=prey.g.position.clone();}const u=(t0-18)/8,origin=b.catchPoint||preyPos;g.position.copy(origin).add(V(u*15,.18+u*12,-u*9));if(prey&&b.caught){prey.g.position.copy(g.position).add(V(0,-.11,0));prey.g.rotation.set(0,g.rotation.y,.25);if(u>.94)prey.g.visible=false;}}else{if(prey){prey.g.visible=false;prey.carried=true;}const u=(t0-26)/6;g.position.lerp(b.perch,Math.min(1,dt*2+u*.12));}g.position.y=Math.max(g.position.y,ground(g.position.x,g.position.z)+.12);const d=g.position.clone().sub(prev);if(d.lengthSq()>.00001)g.rotation.set(-.08,Math.atan2(d.x,d.z),0);}
 poseWinged(b.rig,{flying,height:flying?5:0,state:flying?'Flight':'Idle',blend:0,flightPhase:t*6+b.phase,phase:t,time:t},b.p,dt);}}
 function reveal(t,bird){const u=clamp(t/6,0,1),smooth=u*u*(3-2*u),start=bird||V(cx-75,ground(cx-75,cz)+35,cz-20);const end=gate.clone().add(V(11,7,14));const p=start.clone().lerp(end,smooth);p.y=Math.max(p.y,ground(p.x,p.z)+3);camera.position.copy(p);const target=V(cx,ground(cx,cz)+1.6,cz).lerp(gate.clone().add(V(-4,1.7,0)),smooth);camera.up.set(0,1,0);camera.lookAt(target);camera.fov=48+14*smooth;camera.updateProjectionMatrix();}
 return {prepare,start,stop,tick,wildlife,reveal,storm,resetStorm,heading:Math.atan2(-Math.sin(entry),Math.cos(entry)),setSpeed(n){if([1,2,4,12].includes(n))speed=n;},get active(){return active;},site:gate};
}
