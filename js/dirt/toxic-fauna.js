import * as THREE from 'three';
import {outsideVehicle} from './burger-cargo.js';
import {loadPresets,makeState,advance,impact} from '../wildlife/behavior.js';
import {createAnimal,poseAnimal} from '../wildlife/rig.js';
import {groundTilt} from '../wildlife/contact.js';
import {HALF} from './track.js';
// Optional additions to the existing track; the original sand pit, height grid and cars stay intact.
export function makeToxicFauna(scene,T,scenery){const root=new THREE.Group();scene.add(root);const entries=[];let time=0;
 // Runoff water: a level, slightly glossy sheet with a sickly green cast, and a darker wet-mud rim around it.
 const water=new THREE.MeshStandardMaterial({color:0x4f5a26,emissive:0x1b2a06,emissiveIntensity:.35,roughness:.16,metalness:.25,transparent:true,opacity:.88,side:THREE.DoubleSide});
 const mud=new THREE.MeshStandardMaterial({color:0x6e5a3c,roughness:.95,transparent:true,opacity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide});
 // Each pool goes on open, nearly level ground beside the course: clear of the dirt, the tyre walls, rocks and the scorpion.
 const R0=4.7,ring=(cx,cz,r,a)=>r*(1+.12*Math.sin(a*3)+.08*Math.cos(a*7)),awayFromTrack=(x,z,m)=>{for(let k=0;k<T.N;k+=3){const q=T.S[k];if(Math.hypot(q.x-x,q.z-z)<m)return false;}return true;};
 const pick=(f,side0)=>{const k0=Math.floor(T.N*f);
  for(let dk=0;dk<=60;dk+=4)for(const sgn of[1,-1])for(const side of[side0,-side0])for(let o=18;o<=34;o+=2){const s=T.S[(k0+sgn*dk+T.N)%T.N],x=s.x+s.tz*o*side,z=s.z-s.tx*o*side;
   if(!awayFromTrack(x,z,HALF+R0+3))continue;if(scenery&&scenery.free&&!scenery.free(x,z,R0+3))continue;
   let lo=Infinity,hi=-Infinity;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,y=T.ground(x+Math.cos(a)*(R0+1),z+Math.sin(a)*(R0+1));lo=Math.min(lo,y);hi=Math.max(hi,y);}
   if(hi-lo<.5)return{x,z,y:T.ground(x,z),lo,hi,s,side};}
  const s=T.S[k0],x=s.x+s.tz*22*side0,z=s.z-s.tx*22*side0,y=T.ground(x,z);return{x,z,y,lo:y,hi:y,s,side:side0};};
 const sites=[[.36,-1],[.62,1],[.74,-1]].map(([f,sd])=>pick(f,sd));
 // Sample the actual irregular pool boundary, not a circular proxy.
 const surface=(site,x,z)=>{const dx=x-site.x,dz=z-site.z;return Math.max(T.ground(x,z),Math.hypot(dx,dz)<=ring(site.x,site.z,R0,Math.atan2(dz,dx))?site.level-.04:-Infinity);};
 for(const site of sites){
  const level=Math.min(site.y,(site.lo+site.hi)/2)+.07;site.level=level;   // a level water line: the shore follows the ground wherever it rises above it
  const wg=new THREE.BufferGeometry(),wp=[site.x,level,site.z],wi=[],mg=new THREE.BufferGeometry(),mp=[],mi=[];
  for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,r=ring(site.x,site.z,R0,a),c=Math.cos(a),sn=Math.sin(a);wp.push(site.x+c*r,level,site.z+sn*r);if(i)wi.push(0,i+1,i);
   for(const rr of[r-.25,r+.7]){const x=site.x+c*rr,z=site.z+sn*rr;mp.push(x,Math.max(T.ground(x,z),level-.02)+.03,z);}if(i){const b=(i-1)*2;mi.push(b,b+2,b+1,b+1,b+2,b+3);}}
  wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.setIndex(wi);wg.computeVertexNormals();const wm=new THREE.Mesh(wg,water);wm.receiveShadow=true;root.add(wm);
  mg.setAttribute('position',new THREE.Float32BufferAttribute(mp,3));mg.setIndex(mi);mg.computeVertexNormals();const mm=new THREE.Mesh(mg,mud);mm.receiveShadow=true;root.add(mm);}
 // Rusted drums at the edge of each pool: two standing on the ground, one lying on its side half in the water.
 // Reuse the existing final-encounters Rafe-derived weathered drum design, preserving pool placements and overall size.
 const barrel=new THREE.CylinderGeometry(.42,.42,1.1,24),band=new THREE.MeshStandardMaterial({color:0x5c3a22,roughness:.88,metalness:.24}),hoop=new THREE.TorusGeometry(.42,.018,6,24).rotateX(Math.PI/2),cap=new THREE.CylinderGeometry(.085,.085,.025,16);
 const drumMats=[0,1,2].map(i=>{const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');
 c.fillStyle=['#315a83','#a62a24','#252321'][i];c.fillRect(0,0,512,256);
 if(i===1){c.fillStyle='#d9d1b6';c.fillRect(0,80,512,98);}if(i===2){c.fillStyle='#b66a30';c.fillRect(0,83,512,86);}
 c.textAlign='center';c.fillStyle=i===1?'#32281f':'#e9d8a4';c.font='bold 31px Arial';c.fillText(i===2?'CRITTER DED':'MOTOR OIL',256,55);c.font='bold 21px Arial';c.fillText(i===2?'POISON':'KEEP CLEAR',256,211);
 c.beginPath();c.moveTo(256,78);c.lineTo(303,158);c.lineTo(209,158);c.closePath();c.fillStyle='#dcb14c';c.fill();c.fillStyle='#28211d';c.font='bold 45px Arial';c.fillText('!',256,145);
 let seed=330+i;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<2200;j++){const x=rnd()*512,y=rnd()*256;c.fillStyle=j%3?'rgba(117,59,33,.36)':'rgba(195,159,105,.28)';c.fillRect(x,y,1+rnd()*7,1+rnd()*4);}
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:tex,roughness:.88,metalness:.20});});
 const drum=i=>{const g=new THREE.Group(),b=new THREE.Mesh(barrel,[drumMats[i%3],band,band]);b.castShadow=true;g.add(b);for(const y of[-.53,-.20,.20,.53]){const h=new THREE.Mesh(hoop,band);h.position.y=y;g.add(h);}const lid=new THREE.Mesh(cap,band);lid.position.set(.17,.55,.09);g.add(lid);return g;};
 for(const site of sites)for(let i=0;i<3;i++){const a=i*2.1+.4,r=i===2?R0-.2:R0+1.4,x=site.x+Math.cos(a)*r,z=site.z+Math.sin(a)*r,m=drum(i);
  if(i===2){m.rotation.set(0,a,Math.PI/2);m.position.set(x,Math.max(T.ground(x,z),site.level)+.3,z);}else{m.rotation.y=a;m.position.set(x,T.ground(x,z)+.53,z);}root.add(m);}
 loadPresets().then(list=>{for(const [i,p] of list.filter(q=>q.realm==='TOXIC').entries()){const site=sites[i%sites.length],r=createAnimal(p),a=makeState(p);const angle=i*2.39996,x=site.x+Math.cos(angle)*3.2,z=site.z+Math.sin(angle)*3.2;r.group.position.set(x,T.ground(x,z),z);r.group.visible=false;root.add(r.group);entries.push({p,r,a,site,x,z,heading:angle,tilt:{pitch:0,roll:0}});}}).catch(e=>console.warn('Dylan toxic wildlife unavailable',e));
 return {sites,tick(dt,P,enabled,car){root.visible=enabled;if(!enabled)return;time+=dt;for(const q of entries){const {p,r,a,site}=q,dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz),v=Math.hypot(P.vx,P.vz);r.group.visible=d<90;if(!r.group.visible)continue;const approaching=dx*P.vx+dz*P.vz>0;advance(a,p,dt,{distance:d,approaching,carSpeed:v,side:1,verge:5,crossOffset:0});const angle=Math.atan2(dx,dz),oldX=q.x,oldZ=q.z;if(a.state==='Ragdoll'||a.state==='React'){q.x+=Math.sin(angle)*a.velocity*dt+Math.cos(angle)*a.lateral*dt;q.z+=Math.cos(angle)*a.velocity*dt-Math.sin(angle)*a.lateral*dt;}else{q.x+=Math.sin(time*.7+q.z*.12)*p.moveSpeed.walk*dt*.25;q.z+=Math.cos(time*.7+q.x*.12)*p.moveSpeed.walk*dt*.25;}if(Math.hypot(q.x-site.x,q.z-site.z)>11&&a.state!=='Ragdoll'){q.x=site.x;q.z=site.z;}
 // Use the actual vehicle footprint; nearby or separating contacts must not trigger a new impact.
 const pad=Math.max(.25,p.body.length*.65,p.body.width*.65),safe=outsideVehicle(P,car,q.x,q.z,pad,surface(site,q.x,q.z)+a.height);
 if(safe.hit){const nx=safe.x-q.x,nz=safe.z-q.z,len=Math.hypot(nx,nz),normalSpeed=len>1e-6?Math.max(0,(P.vx*nx+P.vz*nz)/len):0;
   if(normalSpeed>=1.5){const h=impact(a,p,{speed:normalSpeed,carMass:1400,offset:Math.sin(angle-P.h)});if(h){P.vx*=1-h.loss;P.vz*=1-h.loss;P.h+=h.yaw;}}
   q.x=safe.x;q.z=safe.z;
 }
 const mx=q.x-oldX,mz=q.z-oldZ,rag=a.state==='Ragdoll';
 if(!rag&&Math.hypot(mx,mz)>.0001){const target=Math.atan2(mx,mz);q.heading+=Math.atan2(Math.sin(target-q.heading),Math.cos(target-q.heading))*(1-Math.exp(-Math.min(.05,dt)*7));}
 const tilt=rag?{pitch:0,roll:0}:groundTilt((x,z)=>surface(site,x,z),q.x,q.z,q.heading,p.body.length*.42,p.body.width*.45,dt,q.tilt);
 if(rag)q.tilt.pitch=q.tilt.roll=0;
 r.group.position.set(q.x,surface(site,q.x,q.z)+a.height,q.z);r.group.rotation.set(a.pitch+tilt.pitch,q.heading,a.roll+tilt.roll,'YXZ');poseAnimal(r,a,p,dt);}}};}
