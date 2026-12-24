// Optional Alameda route. Own scene; the real selected hero and original vehicle solver are reused.
import * as THREE from 'three';
import {createVehicle,createInput,createEnv,resetVehicle,stepVehicle} from '../sim/vehicle.js';
import {createAnimal,poseAnimal} from '../wildlife/rig.js';
import {makeState} from '../wildlife/behavior.js';
export const END=1000;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
export const roadX=z=>12*Math.sin(z/49)+8*Math.sin(z/111);
export const roadY=z=>-2-23*smooth(z/200)+23*smooth((z-800)/200);
export const roadHeading=z=>Math.atan2((roadX(z+1)-roadX(z-1))/2,1);
export const zoneAt=z=>Math.min(4,Math.max(0,Math.floor(z/200)));
const titles=['THE DESCENT','THE KELP FOREST','SUBMERGED INDUSTRY','CREATURES OF THE DEEP','RETURN TO RICHMOND'];
const colors=[0x377e83,0x245b58,0x3e4a2f,0x142f3b,0x40888d];
export function createUnderwaterRoute({hero,renderer,presets,onExit,readInput,keys,paused,cameraMode,audio}){
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(64,innerWidth/innerHeight,.08,230);scene.background=new THREE.Color(colors[0]);scene.fog=new THREE.FogExp2(colors[0],.026);
 const hemi=new THREE.HemisphereLight(0x9be5d7,0x303521,2.0),sun=new THREE.DirectionalLight(0x9ce5df,2);sun.position.set(-30,80,20);scene.add(hemi,sun);
 const head=new THREE.SpotLight(0xc9f5df,100,32,.48,.55,1.2);scene.add(head,head.target);
 let seed=1129;const rnd=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
 const roadMat=mat(0x465b52,.92),sand=mat(0x777c57),stripe=mat(0xa8b49a),rock=mat(0x46544a),rust=mat(0x794c35),drum=mat(0x807b36),kelpMat=mat(0x315b2f,.73),kelpTip=mat(0x588747,.75);
 function strip(w,y,material){const pos=[],idx=[];for(let z=-12,k=0;z<=END+12;z+=2,k++){for(const s of [-1,1])pos.push(roadX(z)+s*w,roadY(z)+y,z);if(k){const i=k*2;idx.push(i-2,i,i-1,i-1,i,i+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,material);m.material.side=THREE.DoubleSide;scene.add(m);return m;}
 strip(60,-.13,sand);strip(6.8,0,roadMat);
 // Visual pass (2026-12-20): sunlight caustics rippling over the sand, road and rocks; ripple bands in the sand; and slanting
 // shafts of light from the surface. All fade with depth, zone by zone, and nothing here touches the driving.
 const CAUS={value:0},CT={value:0};
 const caustic=(m,ripple)=>{m.onBeforeCompile=sh=>{sh.uniforms.uCaus=CAUS;sh.uniforms.uCT=CT;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vCW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvCW=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCW;uniform float uCaus,uCT;\nfloat cau(vec2 p,float t){vec2 q=p;float c=0.;for(int i=0;i<3;i++){q=vec2(q.x+sin(q.y*.9+t*.7)*.6,q.y+sin(q.x*.8-t*.6)*.6);c+=pow(max(0.,1.-abs(sin(q.x*1.7)*sin(q.y*1.5))*1.6),6.);q*=1.31;}return c;}')
   .replace('#include <color_fragment>','#include <color_fragment>\n'+(ripple?'diffuseColor.rgb*=.9+.1*sin(dot(vCW.xz,vec2(.31,.95))*5.2+sin(vCW.x*.7)*1.6+sin(vCW.z*.23)*2.);':''))
   .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*vec3(.75,1.,.92)*cau(vCW.xz*.55,uCT)*uCaus;\n#include <opaque_fragment>');};m.needsUpdate=true;};
 caustic(sand,true);caustic(roadMat,false);caustic(rock,false);
 const shaftTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.55,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,256);
  const h=g.createLinearGradient(0,0,64,0);h.addColorStop(0,'rgba(0,0,0,1)');h.addColorStop(.3,'rgba(0,0,0,0)');h.addColorStop(.7,'rgba(0,0,0,0)');h.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=h;g.fillRect(0,0,64,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
 const shaftMat=new THREE.MeshBasicMaterial({map:shaftTex,color:0xbff5e6,transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
 const shaftGeo=new THREE.PlaneGeometry(1,1);shaftGeo.translate(0,-.5,0);
 const shafts=[];for(let i=0;i<18;i++){const m=new THREE.Mesh(shaftGeo,shaftMat);m.renderOrder=5;m.userData={o:rnd()*130,x:(rnd()-.5)*46,w:2+rnd()*5,h:38+rnd()*24,ph:rnd()*6.28};scene.add(m);shafts.push(m);}

 const line=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.025,2.6),stripe,125);const dummy=new THREE.Object3D();for(let i=0;i<125;i++){const z=4+i*8;dummy.position.set(roadX(z),roadY(z)+.022,z);dummy.rotation.set(-Math.atan((roadY(z+1)-roadY(z-1))/2),roadHeading(z),0);dummy.updateMatrix();line.setMatrixAt(i,dummy.matrix);}scene.add(line);
 const rocks=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,1),rock,220);for(let i=0;i<rocks.count;i++){const z=rnd()*END,s=rnd()<.5?-1:1,x=roadX(z)+s*(9+rnd()*42);dummy.position.set(x,roadY(z)+.2,z);dummy.scale.set(1+rnd()*4,.5+rnd()*2,1+rnd()*3);dummy.rotation.set(rnd(),rnd()*6,rnd());dummy.updateMatrix();rocks.setMatrixAt(i,dummy.matrix);}scene.add(rocks);dummy.scale.setScalar(1);
 // Reference 11/13: improve the donor kelp silhouette without adding draw calls or changing road physics.
 const kelps=[],bladeGeo=new THREE.PlaneGeometry(.86,4.5,4,16);
 const bp=bladeGeo.attributes.position;
 for(let i=0;i<bp.count;i++){
   const v=(bp.getY(i)+2.25)/4.5,u=bp.getX(i)/.43;
   const taper=.10+.90*Math.pow(Math.max(0,Math.sin(Math.PI*v)),.65);
   bp.setXYZ(i,u*.43*taper*(1+.10*Math.sin(v*25)),bp.getY(i),.32*Math.sin(v*Math.PI*1.4)+.12*u*u*Math.sin(v*9));
 }
 bladeGeo.computeVertexNormals();
 const bladeMat=kelpMat.clone();bladeMat.side=THREE.DoubleSide;
 const stemGeo=new THREE.CylinderGeometry(.065,.095,5,6),stemMat=kelpTip;
 for(let i=0;i<94;i++){
   const z=130+rnd()*280,s=rnd()<.5?-1:1,x=roadX(z)+s*(9.5+rnd()*21.5),g=new THREE.Group();g.position.set(x,roadY(z),z);
   const stem=new THREE.Mesh(stemGeo,stemMat);stem.position.y=2.5;g.add(stem);
   for(let j=0;j<3;j++){const leaf=new THREE.Mesh(bladeGeo,bladeMat);leaf.position.set(Math.sin(j*2)*.22,2.8,Math.cos(j*2)*.22);leaf.rotation.y=j*2.1+i*.71;leaf.rotation.z=(j-1)*.15;leaf.scale.set(.84+.12*((i+j)%4),.85+.12*((i+j)%3),1);g.add(leaf);}
   const h=.65+rnd()*1.1;g.scale.set(.86+h*.21,h*(1+(i%7===0?.25:0)),.86+h*.21);scene.add(g);kelps.push(g);
 }
 // Photo 14: low rocky anemone colonies, instanced to avoid a draw call per tentacle.
 const anemoneBodyMat=mat(0xffffff,.86),anemoneTentacleMat=mat(0xffffff,.74);
 const aBody=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),anemoneBodyMat,24);
 const acurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(.11,.22,0),new THREE.Vector3(.24,.49,.05),new THREE.Vector3(.45,.63,.08),new THREE.Vector3(.67,.64,.03)]);
 const ag=new THREE.TubeGeometry(acurve,9,.075,6,false),ap=ag.attributes.position;
 for(let k=0;k<=9;k++){const p=acurve.getPointAt(k/9),f=1-.76*k/9;for(let j=0;j<=6;j++){let i=k*7+j;ap.setXYZ(i,p.x+(ap.getX(i)-p.x)*f,p.y+(ap.getY(i)-p.y)*f,p.z+(ap.getZ(i)-p.z)*f);}}
 ag.computeVertexNormals();
 const aTentacles=new THREE.InstancedMesh(ag,anemoneTentacleMat,24*18);
 const aColor=[0x96775d,0x8a9c67,0xb78872,0x7b8a79],tColor=[0xb5a68b,0xb0b683,0xc1a28c,0x93b0a0];
 for(let i=0;i<24;i++){const z=151+i*10.2,side=i%2?1:-1,x=roadX(z)+side*(8.6+(i%4)*1.2),h=.34+.12*(i%3),y=roadY(z);
   dummy.position.set(x,y+h*.45,z);dummy.rotation.set(0,0,0);dummy.scale.set(h*1.1,h*.8,h*1.1);dummy.updateMatrix();aBody.setMatrixAt(i,dummy.matrix);aBody.setColorAt(i,new THREE.Color(aColor[i%4]));
   for(let j=0;j<18;j++){const a=j*2.39996,s=.72+.16*((j+i)%4);dummy.position.set(x+Math.cos(a)*h*.35,y+h*.88,z+Math.sin(a)*h*.35);dummy.rotation.set(0,-a,0);dummy.scale.set(s,s,s);dummy.updateMatrix();const n=i*18+j;aTentacles.setMatrixAt(n,dummy.matrix);aTentacles.setColorAt(n,new THREE.Color(tColor[i%4]).multiplyScalar(.88+.03*(j%5)));}
 }
 for(const o of [aBody,aTentacles]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;o.computeBoundingSphere();scene.add(o);}dummy.scale.setScalar(1);dummy.rotation.set(0,0,0);
 const barrelGeo=new THREE.CylinderGeometry(.55,.55,1.4,14),bandsGeo=new THREE.TorusGeometry(.56,.05,6,16);for(let i=0;i<48;i++){const z=410+rnd()*190,s=rnd()<.5?-1:1,g=new THREE.Group(),o=new THREE.Mesh(barrelGeo,i%3?rust:drum);g.add(o);for(const y of [-.45,.45]){const b=new THREE.Mesh(bandsGeo,rock);b.rotation.x=Math.PI/2;b.position.y=y;g.add(b);}g.position.set(roadX(z)+s*(8+rnd()*16),roadY(z)+.65,z);g.rotation.z=rnd()*2;scene.add(g);}
 for(let i=0;i<8;i++){const z=420+i*23,s=i%2?1:-1,g=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,8,20,1,true),rust);g.rotation.z=Math.PI/2;g.position.set(roadX(z)+s*17,roadY(z)+2,z);scene.add(g);}
 const gateMat=new THREE.MeshStandardMaterial({color:0x568d89,emissive:0x225e56,emissiveIntensity:1.6,metalness:.65,roughness:.3});for(const z of [0,END]){const g=new THREE.Mesh(new THREE.TorusGeometry(5.2,.56,12,48),gateMat);g.position.set(roadX(z),roadY(z)+5,z);g.rotation.y=roadHeading(z);scene.add(g);}
 const dots=[];for(let i=0;i<1400;i++){const z=rnd()*END;dots.push(roadX(z)+(rnd()-.5)*100,roadY(z)+rnd()*20,z);}const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(dots,3));const dmat=new THREE.PointsMaterial({color:0xa8d5b9,size:.075,transparent:true,opacity:.5,depthWrite:false});const dust=new THREE.Points(dg,dmat);dust.frustumCulled=false;scene.add(dust);
 const creatures=[],specs=[['SEA_R2_MinkeWhale_03',140,23,9],['SEA_R2_HumpbackWhale_02',275,-36,11],['TOXIC_FISH_ThreeEyePerch_01',210,9,3],['TOXIC_FISH_TwoHeadCarp_02',310,-10,2],['TOXIC_FISH_GlowCatfish_03',440,10,2],['TOXIC_FAUNA_OozeNewt_06',490,-9,.2],['TOXIC_FISH_AccordionEel_07',550,9,1],['SEA_R2_TunaFishSkeleton_06',450,-9,0],['SEA_R2_ManateeSkeleton_04',510,12,0],['SEA_R2_FlatfishSkeleton_07',575,-9,0],['SEA_R2_GiantSquid_01',645,-13,4],['MONSTER_EYEBIPED_02',690,13,0],['MONSTER_BEETLEKAIJU_04',745,-14,0],['MONSTER_CLAYFISH_03',790,14,3],['SEA_R2_GiantWalrus_05',845,-15,0],['FAUNA_R1_CoconutCrab_01',875,9,0]];
 Promise.resolve(presets).then(list=>{if(closed)return;for(const [id,z,x,y] of specs){const p=list?.find(q=>q.speciesId===id);if(!p)continue;try{const r=createAnimal(p);r.group.traverse(o=>{if(o.isMesh)o.castShadow=false;});if(id.startsWith('MONSTER_'))r.group.scale.setScalar(2.1);scene.add(r.group);creatures.push({p,r,a:makeState(p),z,x,y});}catch(e){console.warn('Underwater asset unavailable',id,e);}}}).catch(console.warn);
 // Small background fish use one instanced mesh. No additional animal physics bodies.
 const fish=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,5),mat(0x9fbaa0,.4),72);scene.add(fish);
 const S=createVehicle(),I=createInput(),E=createEnv(),C=hero.M.dyn;resetVehicle(S,C,0);S.z=8;S.x=roadX(8);S.h=roadHeading(8);E.mu.fill(.74);E.rr=4;E.aids=1;
 const parent=hero.parent;scene.add(hero);hero.visible=true;hero.canopy.visible=true;hero.gm?.view(false,0);
 const hud=document.createElement('div');hud.setAttribute('style','position:fixed;z-index:8;left:20px;top:18px;padding:14px 18px;background:#102425cc;color:#e8f0e3;font:14px Arial;letter-spacing:.08em;pointer-events:auto');const text=document.createElement('div'),exit=document.createElement('button');exit.textContent='Return to portal entrance';exit.style.cssText='margin-top:10px;padding:7px;cursor:pointer';hud.append(text,exit);document.body.append(hud);for(const id of ['tl','br','lf','map','bl'])document.getElementById(id)?.classList.add('hide');
 let closed=false,t=0;function finish(complete){if(closed)return;closed=true;parent.add(hero);hud.remove();for(const id of ['tl','br','lf','map','bl'])document.getElementById(id)?.classList.remove('hide');onExit(complete); // release only locally owned environment assets; cached wildlife and hero geometry are shared
 scene.remove(hero);const owned=new Set([shaftMat,roadMat,sand,stripe,rock,rust,drum,kelpMat,kelpTip,bladeMat,gateMat,dmat,anemoneBodyMat,anemoneTentacleMat]);scene.traverse(o=>{if(o.isMesh&&owned.has(o.material))o.geometry?.dispose();});for(const m of owned)m.dispose();dg.dispose();for(const q of creatures)q.r.mesh.skeleton?.dispose();}
 exit.onclick=()=>finish(false);
 function tick(dt){if(closed)return;dt=paused()?0:dt;t+=dt;const [st,thr,brk]=readInput(true);I.st=st;I.thr=thr;I.brk=brk;I.rev=keys.KeyX?1:0;E.grade=(roadY(S.z+1)-roadY(S.z-1))/2;stepVehicle(S,C,I,E,dt);const drag=Math.exp(-dt*.21);S.u=clamp(S.u*drag,-5,19);S.v*=Math.exp(-dt*.65);
 if(keys.KeyR){S.x=roadX(S.z);S.h=roadHeading(S.z);resetVehicle(S,C,0);}
 S.z=clamp(S.z,0,END);const x=roadX(S.z),lat=S.x-x;if(Math.abs(lat)>5.9){S.x=x+Math.sign(lat)*5.9;S.u*=Math.exp(-dt*4);S.v*=.4;const h=roadHeading(S.z);S.h+=Math.atan2(Math.sin(h-S.h),Math.cos(h-S.h))*Math.min(1,dt*2.5);}
 const zone=zoneAt(S.z),blend=smooth((S.z%200)/200);scene.background.setHex(colors[zone]);if(zone<4)scene.background.lerp(new THREE.Color(colors[zone+1]),blend*.7);scene.fog.color.copy(scene.background);scene.fog.density=[.023,.027,.039,.049,.022][zone];hemi.intensity=[2,1.5,1.05,.7,2.2][zone];
 {const k=v=>v[zone]+(zone<4?(v[zone+1]-v[zone])*blend*.7:0);CAUS.value=k([.55,.38,.18,.06,.6]);CT.value=t;shaftMat.opacity=k([.22,.16,.07,.02,.24]);
  for(const m of shafts){const u=m.userData,zz=S.z-15+(((u.o-(S.z-15))%130)+130)%130;m.position.set(roadX(zz)+u.x+Math.sin(t*.15+u.ph)*2,roadY(zz)+u.h*.82,zz);m.scale.set(u.w*(1+.15*Math.sin(t*.4+u.ph)),u.h,1);
   m.rotation.set(0,Math.atan2(camera.position.x-m.position.x,camera.position.z-m.position.z),.28);}}sun.intensity=[2,1.4,.7,.3,2][zone];
 hero.position.set(S.x,roadY(S.z)+.025,S.z);hero.rotation.set(-Math.atan(E.grade*Math.cos(S.h)),S.h,S.roll*.35,'YXZ');hero.updateMatrixWorld(true);let lift=0;for(let n=0;n<(hero.corners||[]).length;n++){const k=hero.corners[n],r=hero.gm?.wheels?.[n]?.r||k.position.y,v=new THREE.Vector3(k.position.x,k.position.y-r,k.position.z).applyMatrix4(hero.matrixWorld);lift=Math.max(lift,roadY(v.z)-v.y+.008);}hero.position.y+=lift;
 for(const w of hero.wheels||[])w.rotation.y+=(w.userData.dir||1)*S.u*dt/.33;for(const k of hero.knuckles||[])k.rotation.y=clamp(S.delta*1.5,-.5,.5);hero.tail.emissiveIntensity=I.brk?7:1.8;
 for(let i=0;i<kelps.length;i++){const k=kelps[i];k.rotation.z=Math.sin(t*.8+i*.7)*.13;k.rotation.x=Math.cos(t*.63+i)*.08;}
 for(const q of creatures){const {p,r,a,z,x,y}=q;r.group.visible=Math.abs(z-S.z)<140;if(!r.group.visible)continue;const moving=!p.impactPhysics.breakApart;const zz=z+(moving?Math.sin(t*.28+z)*5:0);r.group.position.set(roadX(zz)+x+(moving?Math.sin(t*.36+z)*2:0),roadY(zz)+y+(moving&&y>1?Math.sin(t*.6+z)*.7:0),zz);r.group.rotation.y=Math.PI/2+Math.sin(t*.32+z)*.5;a.time=t;a.phase=t*2;poseAnimal(r,a,p,dt);}
 for(let i=0;i<72;i++){const z=90+Math.floor(i/12)*110+Math.sin(t*.7+i)*7,x=roadX(z)+Math.sin(t*.8+i*.7)*12;dummy.position.set(x,roadY(z)+4+(i%5)*.65,z);dummy.rotation.set(0,Math.sin(t+i),0);dummy.scale.set(.15,.19,.42);dummy.updateMatrix();fish.setMatrixAt(i,dummy.matrix);}fish.instanceMatrix.needsUpdate=true;
 const fx=Math.sin(S.h),fz=Math.cos(S.h),close=cameraMode()===1||cameraMode()===2||cameraMode()===5;head.position.set(S.x+fx*2,hero.position.y+.9,S.z+fz*2);head.target.position.set(S.x+fx*20,hero.position.y-.6,S.z+fz*20);const d=Math.max(7,hero.M.CL*1.8);camera.position.set(S.x-fx*(close?-1:d),hero.position.y+(close?1.6:Math.max(3,hero.M.camY||3)),S.z-fz*(close?-1:d));camera.lookAt(S.x+fx*9,hero.position.y+1,S.z+fz*9);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();text.textContent=`UNDERWATER WORLD · ${titles[zone]} · ${Math.round(Math.abs(S.u)*2.23694)} MPH · ${Math.round(S.z/10)}%`;audio?.(S.rpm,S.thr,Math.abs(S.u),S.slip);renderer.render(scene,camera);if(S.z>=END-1)finish(true);
 }
 return {tick,get closed(){return closed;}};
}
