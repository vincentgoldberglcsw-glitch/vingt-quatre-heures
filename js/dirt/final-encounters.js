import {weatherSign,SIGN_FONT,rutTexture} from './weathered.js';
import {boulder, rockMaterial} from './rocks.js';
import * as THREE from 'three';
import {desertCloud} from './mushroom-cloud.js';
import {outsideVehicle} from './burger-cargo.js';
import {createAnimal,poseAnimal} from '../wildlife/rig.js';
import {groundTilt} from '../wildlife/contact.js';
import {HALF,PIT,CLIFF,JUMPS,PIT_JUMP,MYSTERY} from './track.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
export function finalEncounters(scene,T,scenery,makeWreck,fling,blast,launch,impact,cliff,rumble){
 const ground=T.ground,root=new THREE.Group();scene.add(root);
 const sites=[],snakes=[],millis=[],wrecks=[],crates=[],bones=[];
 let wildlifeAlarm=null;
 const alertWildlife=(x,z,r=35)=>{wildlifeAlarm={x,z,r,t:4};};
// Small, shared prop texture bake adapted from the owner's Sonnet weathering batch.
 // Keep vehicle paints, decals, glass, geometry and gameplay unchanged. Only UV-mapped scenery uses these maps.
 function propWeather(kind,color,seed,old){
   try{
     const n=typeof navigator!=='undefined'&&(/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)||navigator.maxTouchPoints>1)?128:256;
     const lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{let u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u);};
     const noise=(s,fx,fy,oct=4)=>{const out=new Float32Array(n*n);let amp=1,total=0;
       const random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
       for(let o=0;o<oct;o++){const px=fx<<o,py=fy<<o,g=Float32Array.from({length:px*py},random);
         for(let y=0;y<n;y++){const v=y*py/n,j=v|0,t=v-j,wy=t*t*(3-2*t),a=j*px,b=(j+1)%py*px;
           for(let x=0;x<n;x++){const u=x*px/n,i=u|0,q=u-i,wx=q*q*(3-2*q),k=(i+1)%px;out[y*n+x]+=amp*lerp(lerp(g[a+i],g[a+k],wx),lerp(g[b+i],g[b+k],wx),wy);}}
         total+=amp;amp*=.5;}
       for(let i=0;i<out.length;i++)out[i]/=total;return out;};
     const a=noise(seed,4,4),b=noise(seed+11,kind==='wood'?2:14,kind==='wood'?42:14),c=noise(seed+27,6,6);
     const C=new Uint8ClampedArray(n*n*4),P=new Uint8ClampedArray(n*n*4),H=new Uint8ClampedArray(n*n*4),rgb=[color>>16&255,color>>8&255,color&255];
     for(let i=0;i<a.length;i++){let rough,metal,height,wear,shade,target;
       if(kind==='rust'){wear=sm(.31,.65,.7*a[i]+.3*c[i]);shade=.68+.65*b[i];target=[145,66,33];rough=lerp(.66,.97,wear);metal=lerp(.38,.04,wear);height=.38+.32*b[i]-.18*wear;}
       else if(kind==='wood'){const grain=.55*b[i]+.45*(.5+.5*Math.sin((i/n|0)/n*32*Math.PI+7*a[i]));wear=.38*sm(.3,.7,c[i]);shade=.67+.56*grain;target=[145,133,111];rough=.88+.09*wear;metal=0;height=.32+.37*grain;}
       else{wear=sm(.49,.68,c[i])*.78;shade=.82+.32*a[i];target=[126,69,39];rough=lerp(.7,.96,wear);metal=lerp(.25,.045,wear);height=.55-.27*wear+.12*b[i];}
       const k=i*4;for(let j=0;j<3;j++){C[k+j]=lerp(rgb[j],target[j],wear)*shade;H[k+j]=height*255;}
       C[k+3]=H[k+3]=P[k+3]=255;P[k]=255;P[k+1]=rough*255;P[k+2]=metal*255;
     }
     const make=(data,srgb)=>{const cv=document.createElement('canvas');cv.width=cv.height=n;const ctx=cv.getContext('2d');if(!ctx)throw Error('canvas unavailable');const im=ctx.createImageData(n,n);im.data.set(data);ctx.putImageData(im,0,0);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=n===128?2:4;return tex;};
     const packed=make(P,false);return new THREE.MeshStandardMaterial({map:make(C,true),roughnessMap:packed,metalnessMap:packed,bumpMap:make(H,false),roughness:1,metalness:1,bumpScale:kind==='rust'?.035:kind==='wood'?.014:.018});
   }catch(e){console.warn('Prop weathering fallback',kind,e);return old;}
 }

 const spot=(f,side,offset=HALF+3)=>{for(let n=0;n<30;n++){const a=T.S[(Math.floor(f*T.N)+n*3)%T.N],x=a.x+a.tz*offset*side,z=a.z-a.tx*offset*side;if(Math.hypot(x-PIT.x,z-PIT.z)>PIT.R+9&&scenery.free(x,z,2)&&Math.hypot(x/228,z/178)<.91)return{x,z,y:ground(x,z),ry:Math.atan2(a.tx,a.tz)};}const a=T.S[Math.floor(f*T.N)],x=a.x+a.tz*side*8,z=a.z-a.tx*side*8;return{x,z,y:ground(x,z),ry:Math.atan2(a.tx,a.tz)};};
 for(const [i,j] of JUMPS.entries()){const p=T.S[Math.floor(j.f*T.N)%T.N];sites.push({x:p.x,z:p.z,label:j.label||(i===0?'BIG ASCENT':'JUMP '+i),type:'jump',height:j.h});}
 sites.push({x:PIT_JUMP.x,z:PIT_JUMP.z,label:'PIT RAMP',type:'jump'});
 const ivory=new THREE.MeshStandardMaterial({color:0xcdbb96,roughness:.94}),dark=new THREE.MeshStandardMaterial({color:0x493b2b,roughness:1}),orb=new THREE.SphereGeometry(1,12,9);
 function bone(g,a,b,r){const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(r*.82,r,d.length(),8),ivory);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());g.add(m);for(const q of [a,b])ell(g,q,r*1.35,r*1.15,r*1.25);}
 function ell(g,p,x,y,z,mat=ivory){const m=new THREE.Mesh(orb,mat);m.position.copy(p);m.scale.set(x,y,z);g.add(m);return m;}
 for(const [i,f] of [.09,.16,.22,.31,.36,.46,.52,.60,.64,.72,.79,.88,.94].entries()){
   const p=spot(f,i%2?1:-1,HALF+5),g=new THREE.Group();
   for(let j=0;j<12;j++){const z=-1.4+j*.20;ell(g,V(0,.42,z),.12,.10,.12);if(j<9)for(const side of [-1,1])g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.42,z),V(side*.43,.31,z-.08),V(side*.51,.14,z-.10),V(side*.24,.06,z-.11)]),9,.035,6,false),ivory));}
   ell(g,V(0,.16,1.18),.30,.25,.36);ell(g,V(0,.10,1.57),.17,.13,.30);
   for(const side of [-1,1]){ell(g,V(side*.23,.24,1.28),.11,.115,.11,dark);if(i%2===0)g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(side*.24,.33,1.13),V(side*.48,.42,1.05),V(side*.68,.54,.95),V(side*.76,.76,.88)]),12,.047,8,false),ivory));bone(g,V(side*.6,.09,-.7),V(side*1.06,.09,-.08),.058);bone(g,V(side*.92,.08,-1.1),V(side*1.45,.08,-1.5),.047);}
   g.position.set(p.x,p.y-.02,p.z);g.rotation.y=R(0,TAU);g.scale.setScalar(i%2?.55:1);root.add(g);bones.push({g,p});sites.push({...p,label:'SKELETON',type:'minor'});
 }
 const wreckPalette=[];let wreckPlain=null;
 const wreckTwo=new Map();
 function ageWreck(rig,i){if(!wreckPalette.length){for(const [j,col] of [0x714531,0x93684b,0x4d392e].entries())wreckPalette.push(propWeather('rust',col,51+j*29,new THREE.MeshStandardMaterial({color:col,roughness:.98})));wreckPlain=new THREE.MeshStandardMaterial({color:0x70503d,roughness:.96,metalness:.08});}let n=0;rig.root.traverse(o=>{if(!o.isMesh||!o.material)return;if(Array.isArray(o.material))return;if(o.material.transparent&&o.material.opacity<.9){o.visible=false;return;}if(o.material.color&&o.material.color.getHex()>0x252525){const was=o.material;/* the rebuilt cars are one two-sided skin with the windows cut out of its picture: rust that skin itself */if(was.map&&was.alphaTest>0){const m=was.clone();const src=was.map.image;if(src&&src.width){const cv=document.createElement('canvas');cv.width=src.width>>1;cv.height=src.height>>1;const c=cv.getContext('2d');c.drawImage(src,0,0,cv.width,cv.height);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(118,70,42,.72)';c.fillRect(0,0,cv.width,cv.height);for(let j=0;j<420;j++){const x=R(0,cv.width),y=R(0,cv.height),r=R(6,70),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,['rgba(156,78,38,.5)','rgba(66,38,28,.5)','rgba(176,112,66,.4)'][j%3]);g.addColorStop(1,'rgba(110,60,36,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=was.map.wrapS;t.wrapT=was.map.wrapT;t.flipY=was.map.flipY;m.map=t;}m.color.setHex(0xe6d8cc);m.roughness=.98;m.metalness=.05;m.envMapIntensity=.25;if('clearcoat'in m)m.clearcoat=0;o.material=m;return;}o.material=o.geometry?.attributes?.uv?wreckPalette[(i+(n++%3))%3]:wreckPlain;if(was.side===THREE.DoubleSide)o.material=wreckTwo.get(o.material)||(()=>{const m=o.material.clone();m.side=THREE.DoubleSide;if(o.material.onBeforeCompile)m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey;wreckTwo.set(o.material,m);return m;})();}});}
 for(const [i,f] of [.19,.43,.72].entries()){
   const p=spot(f,i%2?1:-1,HALF+2),rig=makeWreck(['lr','fury','greentruck'][i]);if(!rig)continue;
   const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle=['#756d52','#70574a','#777951'][i];c.fillRect(0,0,256,256);
   for(let j=0;j<1500;j++){c.fillStyle=['#6a3826','#a05a32','#472d24','#bb8050','#5c5140'][j%5];c.fillRect(R(0,256),R(0,256),R(1,12),R(1,17));}
   const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(3,2);
   const rust=new THREE.MeshStandardMaterial({map,color:0xb5a28c,roughness:.98,metalness:.12});
   ageWreck(rig,i);
   rig.root.position.set(p.x,p.y-.24-i*.045,p.z);rig.root.rotation.set(.045,p.ry+R(.5,1.7),i%2?.16:-.10);wrecks.push({rig,p});sites.push({...p,label:'WRECK',type:'minor'});
 }
 const wood=propWeather('wood',0x976c40,31,new THREE.MeshStandardMaterial({color:0x976c40,roughness:1})),strap=new THREE.MeshStandardMaterial({color:0x47372a,roughness:.8});
 function signTexture(lines){const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const ctx=cv.getContext('2d');ctx.fillStyle='#b93b22';ctx.fillRect(0,0,512,256);ctx.strokeStyle='#f9d4a0';ctx.lineWidth=12;ctx.strokeRect(12,12,488,232);ctx.textAlign='center';ctx.fillStyle='#fff0c7';ctx.scale(2,2);ctx.fillStyle='#8e3f2a';ctx.fillRect(0,0,512,256);ctx.strokeStyle='#e2c391';ctx.lineWidth=9;ctx.strokeRect(14,14,484,228);ctx.fillStyle='#f0dfb4';ctx.font='900 '+(lines[0].length>9?50:92)+'px '+SIGN_FONT;ctx.fillText(lines[0],256,116,450);ctx.font='900 34px '+SIGN_FONT;ctx.fillText(lines[1],256,200,450);ctx.setTransform(1,0,0,1,0,0);weatherSign(ctx,1024,512,lines.join('').length*17+3);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:tex,roughness:.85,side:THREE.DoubleSide});}
 // Desert cemetery: irregular stone-covered graves, aged wooden crosses and weathered markers.
 const grave=(()=>{let p=null;for(const f of [.57,.66,.32,.76]){const a=T.S[Math.floor(f*T.N)];for(const side of [-1,1])for(const d of [28,35,42]){const x=a.x+a.tz*d*side,z=a.z-a.tx*d*side;if(!p&&Math.hypot(x/228,z/178)<.83&&T.dist(x,z)>HALF+12&&scenery.free(x,z,10)&&Math.hypot(x-PIT.x,z-PIT.z)>35)p={x,z,y:ground(x,z),ry:Math.atan2(a.tx,a.tz)};}}return p||spot(.58,1,HALF+22);})();
 const cemetery=new THREE.Group();cemetery.position.set(grave.x,grave.y,grave.z);cemetery.rotation.y=grave.ry;root.add(cemetery);
 const grain=document.createElement('canvas');grain.width=128;grain.height=512;const gc=grain.getContext('2d');gc.fillStyle='#694b32';gc.fillRect(0,0,128,512);for(let i=0;i<220;i++){gc.strokeStyle=i%2?'#49352477':'#a17d5877';gc.lineWidth=R(.5,2.2);const x=R(0,128),y=R(0,512);gc.beginPath();gc.moveTo(x,y);gc.lineTo(x+R(-4,4),y+R(40,300));gc.stroke();}
 const gt=new THREE.CanvasTexture(grain);gt.colorSpace=THREE.SRGBColorSpace;const aged=new THREE.MeshStandardMaterial({map:gt,roughness:1}),stone=new THREE.MeshStandardMaterial({color:0x8e8776,roughness:1,flatShading:true}),pebble=new THREE.IcosahedronGeometry(1,0);
 const gm=new THREE.InstancedMesh(pebble,stone,28*18),o=new THREE.Object3D();let n=0;cemetery.add(gm);
 const localY=(x,z)=>{cemetery.updateMatrixWorld(true);const w=cemetery.localToWorld(V(x,0,z));return ground(w.x,w.z)-grave.y;};
 for(let i=0;i<28;i++){const x=(i%7-3)*2.3+R(-.35,.35),z=(Math.floor(i/7)-1.5)*3.25+R(-.4,.4),g=new THREE.Group();g.position.set(x,localY(x,z),z);g.rotation.set(R(-.07,.07),R(-.23,.23),R(-.10,.10));cemetery.add(g);
  const box=(w,h,d,x,y,z,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m);};const h=R(.65,1.6);
  if(i%3===0){box(.14,h,.11,0,h/2,0,aged);box(.78,.14,.11,0,h*.72,0,aged);}
  else{const shape=new THREE.Shape();shape.moveTo(-.26,0);shape.lineTo(.26,0);shape.lineTo(.26,h*.77);shape.quadraticCurveTo(0,h*1.12,-.26,h*.77);shape.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:true,bevelThickness:.028,bevelSize:.025,bevelSegments:1,steps:1}),i%4?aged:stone);g.add(m);}
  for(let j=0;j<18;j++){const a=j/18*TAU,xx=x+Math.cos(a)*R(.55,.77),zz=z-1.05+Math.sin(a)*R(.92,1.13);o.position.set(xx,localY(xx,zz)+.07,zz);o.scale.set(R(.09,.21),R(.05,.13),R(.10,.23));o.rotation.set(R(0,6),R(0,6),R(0,6));o.updateMatrix();gm.setMatrixAt(n++,o.matrix);}
 }
 gm.instanceMatrix.needsUpdate=true;sites.push({...grave,label:'CAR GRAVEYARD',type:'cemetery'});
 // Give the cemetery a real approach, readable sign and resting places for the existing avian rigs.
 const road=T.S[T.nearest(grave.x,grave.z)],dx=grave.x-road.x,dz=grave.z-road.z,dd=Math.max(1,Math.hypot(dx,dz));
 const approach={x:road.x,z:road.z},signX=road.x+dx/dd*(HALF+3)+road.tx*11,signZ=road.z+dz/dd*(HALF+3)+road.tz*11;
 const cemeterySign=new THREE.Group();cemeterySign.position.set(signX,ground(signX,signZ),signZ);cemeterySign.rotation.y=Math.atan2(road.tx,road.tz);
 // Use two independently readable faces so the arrow never mirrors on the reverse approach.
 const graveTurn=(dx*road.tz-dz*road.tx)>=0?'→':'←';
 const reverseTurn=graveTurn==='→'?'←':'→';
 const boardGeo=new THREE.PlaneGeometry(8.4,3.0);
 for(const [arrow,back] of [[graveTurn,false],[reverseTurn,true]]){
   const mat=signTexture(['CAR GRAVEYARD',arrow==='→'?'ENTRANCE →':'← ENTRANCE']);mat.side=THREE.FrontSide;
   const board=new THREE.Mesh(boardGeo,mat);board.position.set(0,3.65,back?-.055:.055);if(back)board.rotation.y=Math.PI;cemeterySign.add(board);
 }
 for(const x of [-3.3,3.3]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.10,.14,4.1,8),aged);post.position.set(x,2.05,0);cemeterySign.add(post);}root.add(cemeterySign);
 // 2026-12-26: a rutted track turns off the course under an old timber gateway and runs to the car graveyard, with leaning fence posts either side
 {const n={x:dx/dd,z:dz/dd},t={x:road.tx,z:road.tz},L=Math.max(12,dd-HALF+4),pt=(u,l=0)=>{const s=HALF-3+u*L,b=0;return{x:road.x+n.x*s+t.x*(b+l),z:road.z+n.z*s+t.z*(b+l)};},P=[],U=[],I=[],N=Math.ceil(L/1.2);
  for(let i=0;i<=N;i++)for(let j=0;j<=6;j++){const u=i/N,w=(j/6-.5)*(7+7*Math.pow(1-u,6)),q=pt(u,w);P.push(q.x,ground(q.x,q.z)+.045,q.z);U.push(j/6,u*L/8);if(i&&j){const a=i*7+j;I.push(a-8,a-1,a,a-8,a,a-7);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:rutTexture(),transparent:true,depthWrite:false,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;root.add(m);
  const way=Array.from({length:41},(_,i)=>pt(i/40));scenery.clearWay?.((x,z,r)=>T.dist(x,z)>HALF-1&&way.some(q=>Math.hypot(q.x-x,q.z-z)<4.4+r*.9));
  const pole=(x,y0,z,h,r,lean=0)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.8,r,h,8),aged);o.position.set(x,y0+h/2,z);o.rotation.set(lean,x*3,lean*.7);o.castShadow=true;root.add(o);return o;};
  for(let u=.14;u<.98;u+=2.6/L)for(const s of[-1,1]){const q=pt(u,s*(4.6+.4*Math.sin(u*40)));if(T.dist(q.x,q.z)<HALF+1.5||Math.sin(u*97+s)>.86)continue;pole(q.x,ground(q.x,q.z)-.2,q.z,1.35+.3*Math.sin(u*61+s),.075,.1*Math.sin(u*53+s*2));}
  let gu=.16;while(gu<.6&&T.dist(pt(gu).x,pt(gu).z)<HALF+2.5)gu+=.02;const c=pt(gu),e=pt(gu+.02),yaw=Math.atan2(e.x-c.x,e.z-c.z),X={x:Math.cos(yaw),z:-Math.sin(yaw)},gy=ground(c.x,c.z);
  for(const s of[-1,1]){const x=c.x+X.x*s*6.2,z=c.z+X.z*s*6.2,y=ground(x,z);pole(x,y-.3,z,5.6+gy-y,.2,.02*s);const o=scenery.parkedSolid(x,z,.3,5.2);}
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.17,.2,13.8,9),aged);beam.rotation.set(0,yaw,Math.PI/2+.025,'YXZ');beam.position.set(c.x,gy+5.1,c.z);beam.castShadow=true;root.add(beam);
  for(const b of[0,1]){const mt=signTexture(['CAR GRAVEYARD','NO RETURNS']);mt.side=THREE.FrontSide;const o=new THREE.Mesh(new THREE.PlaneGeometry(6.4,2.0),mt);o.position.set(c.x-Math.sin(yaw)*(b?-.05:.05),gy+4.0,c.z-Math.cos(yaw)*(b?-.05:.05));o.rotation.y=yaw+(b?0:Math.PI);root.add(o);}
 }
 const perches=[];
 // Automobile graveyard: rows of abandoned cars around a clear central driving aisle.
 // Reuse existing donor meshes and materials; never modify playable car prototypes.
 const yardCars=[],yardKeys=['carabo','lp400','bb','fury','lr','fury','manx','greentruck','lr','fury'];
 const candidates=[];
 const away=V(dx/dd,0,dz/dd),cross=V(away.z,0,-away.x);
 for(const depth of [12,19,26,34,42,50,58])for(const lateral of [-11,11,-19,19,-27,27]){
   const x=grave.x+away.x*depth+cross.x*lateral,z=grave.z+away.z*depth+cross.z*lateral;
   if(Math.hypot(x/228,z/178)>.97||T.dist(x,z)<HALF+5||Math.hypot(x-PIT.x,z-PIT.z)<PIT.R+10||!scenery.free(x,z,3))continue;
   const y=ground(x,z),slope=Math.max(Math.abs(ground(x+2,z)-y),Math.abs(ground(x,z+2)-y));
   if(slope>2.4)continue;candidates.push({x,z,y,lateral,depth});
 }
 for(const [i,key] of yardKeys.entries()){
   const j=candidates.findIndex(p=>yardCars.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>6.7));if(j<0)break;
   const at=candidates.splice(j,1)[0],rig=makeWreck(key);if(!rig)continue;
   const p={...at,ry:Math.atan2(away.x,away.z)+Math.PI*(at.lateral>0?.5:-.5)+Math.sin(i*2.6)*.19};
   ageWreck(rig,i+1);rig.root.position.set(p.x,p.y-.20-(i%3)*.09,p.z);
   rig.root.rotation.set(.045*Math.sin(i),p.ry,(i%2?.11:-.10));root.add(rig.root);rig.root.updateMatrixWorld(true);
   const bounds=new THREE.Box3().setFromObject(rig.root),center=bounds.getCenter(V());
   if(Number.isFinite(bounds.max.y)&&perches.length<3)perches.push({x:center.x,y:bounds.max.y+.015,z:center.z,rig});
   const w={rig,p,done:false};wrecks.push(w);yardCars.push(p);sites.push({...p,label:'GRAVEYARD WRECK',type:'minor'});
   const radius=Math.min(2.2,Math.max(1.1,(rig.collisionWidth||1.0)+.25)),half=Math.min(3.3,rig.collisionHalf||2),solids=[];
   for(const a of [-half*.55,half*.55])solids.push(scenery.parkedSolid(p.x+Math.sin(p.ry)*a,p.z+Math.cos(p.ry)*a,radius,Math.max(1.1,rig.collisionHeight||1.4)));
   w.solids=solids;
   for(const o of solids)o.onImpact=(P,speed)=>{if(w.done)return true;if(speed<1.5)return false;w.done=true;for(const s of solids)s.hit=1;debris(rig.root,P.vx,P.vz,48);rig.root.visible=false;impact(.8);P.vx*=.92;P.vz*=.92;return true;};
 }
 // The film and map point at the wreck rows, not the human grave markers.
 const yard=yardCars.length?{x:yardCars.reduce((s,p)=>s+p.x,0)/yardCars.length,z:yardCars.reduce((s,p)=>s+p.z,0)/yardCars.length}:grave;
 yard.y=ground(yard.x,yard.z);
 const graveMap=sites.find(p=>p.type==='cemetery');Object.assign(graveMap,{x:yard.x,z:yard.z,y:yard.y});
 const perchStone=rockMaterial();
 // Fallback perches on visible stones, also used in the ridge establishing shot.
 let ridge=null;
 for(let k=0;k<32;k++){const a=k/32*TAU;for(const r of [36,48,60]){const x=grave.x+Math.cos(a)*r,z=grave.z+Math.sin(a)*r;if(Math.hypot(x/228,z/178)>.94||T.dist(x,z)<HALF+4)continue;const y=ground(x,z);if(!ridge||y>ridge.y)ridge={x,y,z};}}
 ridge=ridge||{x:grave.x+dx/dd*25,z:grave.z+dz/dd*25,y:ground(grave.x+dx/dd*25,grave.z+dz/dd*25)};
 const rock=new THREE.Mesh(boulder(27,{detail:11,planes:12,sharp:20,beds:4}),perchStone);rock.scale.set(2.6,1.02,1.9);rock.castShadow=rock.receiveShadow=true;rock.position.set(ridge.x,ridge.y+.35,ridge.z);root.add(rock);ridge={...ridge,y:ridge.y+1.05};
 perches.unshift({...ridge});
 for(let i=0;perches.length<3;i++){const a=cemetery.localToWorld(V(i? -9:9,0,i?3:-3));perches.push({x:a.x,y:ground(a.x,a.z)+.08,z:a.z});}
 // Lightweight rolling thorn skeletons, shared geometry, no extra texture downloads.
 const weedVertices=[];let seed=71;const rn=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<42;i++){const a=rn()*TAU,b=Math.acos(2*rn()-1),r=.38+rn()*.25;const end=V(Math.cos(a)*Math.sin(b)*r,Math.cos(b)*r,Math.sin(a)*Math.sin(b)*r),mid=end.clone().multiplyScalar(.46).add(V((rn()-.5)*.15,(rn()-.5)*.15,(rn()-.5)*.15));weedVertices.push(0,0,0,...mid.toArray(),...mid.toArray(),...end.toArray());for(let j=0;j<2;j++){const tip=mid.clone().lerp(end,.65).add(V((rn()-.5)*.27,(rn()-.5)*.27,(rn()-.5)*.27));weedVertices.push(...mid.toArray(),...tip.toArray());}}
 const weedGeo=new THREE.BufferGeometry();weedGeo.setAttribute('position',new THREE.Float32BufferAttribute(weedVertices,3));const weedMat=new THREE.LineBasicMaterial({color:0x9c7951,transparent:true,opacity:.82});
 const weeds=Array.from({length:5},(_,i)=>{const m=new THREE.LineSegments(weedGeo,weedMat);m.scale.setScalar(.7+i*.15);root.add(m);return m;});
 function cemeteryWind(t){weeds.forEach((m,i)=>{const x=grave.x+((t*(1.25+i*.15)+i*7)%38)-19,z=grave.z+Math.sin(i*2.2+t*.2)*8+i-2;m.position.set(x,ground(x,z)+.5*m.scale.x,z);m.rotation.set(t*.23+i,t*.4,-t*(2+i*.15));});}
 cemeteryWind(0);
 const firstDepth=yardCars.length?Math.min(...yardCars.map(p=>p.depth)):12,lastDepth=yardCars.length?Math.max(...yardCars.map(p=>p.depth)):34;
 const aisle={start:V(grave.x+away.x*Math.max(9,firstDepth-3),0,grave.z+away.z*Math.max(9,firstDepth-3)),end:V(grave.x+away.x*Math.min(lastDepth+3,firstDepth+16),0,grave.z+away.z*Math.min(lastDepth+3,firstDepth+16)),dir:away.clone()};
 const cemeteryScene={grave:yard,approach,ridge,perches,wind:cemeteryWind,yardCars,aisle};
 // Oversized fictional roadside game props, sculpted exterior only.
 const bombProps=[],bombGreen=propWeather('paint',0x49583a,47,new THREE.MeshStandardMaterial({color:0x49583a,roughness:.78,metalness:.26})),finGreen=bombGreen.clone();finGreen.color.setHex(0xd3d3c9);
 for(const [i,name] of ['FAT MAN','LITTLE BOY'].entries()){
   const p=spot(i?.68:.33,i?1:-1,HALF+5),g=new THREE.Group(),wide=i?1.62:2.7,h=i?7.7:6.6;
   const profile=[[0,-h*.54],[wide*.38,-h*.51],[wide*.78,-h*.39],[wide*.98,-h*.17],[wide,.08*h],[wide*.91,.29*h],[wide*.65,.46*h],[wide*.32,.55*h],[0,.56*h]].map(([x,y])=>new THREE.Vector2(x,y));
   const m=new THREE.Mesh(new THREE.LatheGeometry(profile,40),bombGreen);m.castShadow=true;g.add(m);
   const top=h*.46;
   for(let j=0;j<4;j++){const fin=new THREE.Mesh(new THREE.BoxGeometry(wide*.07,h*.25,wide*.86),finGreen);const a=j*Math.PI/2;fin.position.set(Math.sin(a)*wide*.58,top+h*.085,Math.cos(a)*wide*.58);fin.rotation.y=a;g.add(fin);}
   const frame=new THREE.Mesh(new THREE.BoxGeometry(wide*1.6,.16,wide*1.6),finGreen);frame.position.y=top+h*.20;g.add(frame);
   const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const c=cv.getContext('2d');c.clearRect(0,0,1024,512);c.textAlign='center';c.fillStyle='#f7f3e1';c.font='bold 170px Arial';c.fillText('US ARMY',512,204);c.font='bold 148px Arial';c.fillText(name,512,386);
   const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;const labelmat=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
   // White lettering curved around both sides of the green shell.
   for(let j=0;j<2;j++){const decal=new THREE.Mesh(new THREE.CylinderGeometry(wide*.985,wide*1.008,h*.24,24,1,true,-.78,1.56),labelmat);decal.position.y=h*.13;decal.rotation.y=p.ry+j*Math.PI;g.add(decal);}
   g.position.set(p.x,p.y-.12,p.z);g.rotation.y=p.ry;root.add(g);
   bombProps.push({p,g,name,r:wide,cloud:desertCloud(scene),done:false});sites.push({...p,label:name});
 }
 let cloudView=null;
 function bombTick(dt,P,enabled,car){
   for(const b of bombProps){b.cloud?.tick(dt);if(!enabled||b.done)continue;
     const dx=P.x-b.p.x,dz=P.z-b.p.z,d=Math.hypot(dx,dz),sp=Math.hypot(P.vx,P.vz);
     if(d>b.r+(car?.collisionHalf||2.5)||Math.abs(P.y-b.p.y)>4||sp<1.4)continue;
     b.done=true;b.g.visible=false;const origin=V(b.p.x,b.p.y+.1,b.p.z);(b.cloud??=desertCloud(scene)).start(origin.x,origin.y,origin.z,2.35);alertWildlife(origin.x,origin.z,42);blast(origin);impact(1.2);cloudView={x:origin.x,y:origin.y,z:origin.z,t:6.0};
   }
   if(cloudView){cloudView.t-=dt;if(cloudView.t<=0)cloudView=null;}
 }
 // The former registration shack now stands empty beside the course, in separately breakable planks.
 const shackSite=spot(.87,-1,HALF+9),shack=new THREE.Group();
 const timberCanvas=document.createElement('canvas');timberCanvas.width=512;timberCanvas.height=64;const tg=timberCanvas.getContext('2d');tg.fillStyle='#9b8a72';tg.fillRect(0,0,512,64);
 for(let i=0;i<180;i++){tg.strokeStyle=i%2?'rgba(62,43,29,.25)':'rgba(225,211,184,.25)';tg.lineWidth=R(.5,1.6);const x=R(0,512),y=R(0,64);tg.beginPath();tg.moveTo(x,y);tg.lineTo(x+R(25,400),y+R(-2,2));tg.stroke();}
 const woodMap=new THREE.CanvasTexture(timberCanvas);woodMap.colorSpace=THREE.SRGBColorSpace;
 const boards=[0xc2ae93,0x998773,0xaf9d84,0x857662].map((color,i)=>propWeather('wood',color,91+i*13,new THREE.MeshStandardMaterial({map:woodMap,color,roughness:1})));
 const roof=propWeather('rust',0x9a8874,101,new THREE.MeshStandardMaterial({color:0x9a8874,roughness:.88,metalness:.25})),beam=propWeather('wood',0x68513a,103,new THREE.MeshStandardMaterial({color:0x68513a,roughness:1}));
 function plank(x,y,z,w,h,d,mat,rx=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.x=rx;m.castShadow=m.receiveShadow=true;shack.add(m);}
 for(let i=0;i<19;i++)plank(0,-.025,i*.2-1.8,5.8,.05,.194,boards[i%4]);
 for(const x of [-2.65,2.65])for(const z of [-1.65,1.65])plank(x,1.35,z,.16,2.7,.16,beam);
 for(let j=0;j<15;j++){const y=.13+j*.166;if(j>=4&&j<=12){plank(-1.33,y,-1.72,2.7,.155,.095,boards[j%4]);plank(2.28,y,-1.72,.84,.155,.095,boards[(j+1)%4]);}else plank(0,y,-1.72,5.4,.155,.095,boards[j%4]);for(const x of [-2.69,2.69])plank(x,y,-.83,.095,.155,1.65,boards[(j+1)%4]);}
 for(let j=0;j<25;j++)if(j!==4&&j!==18)plank((j-12)*.244,2.68+.09*Math.cos(j*2.4),-.05,.248,.075,4.25,roof,-.065);
 // Patch the existing wooden facade, keeping every board individually breakable.
 for(let j=0;j<15;j++){if(j===5||j===9)continue;plank(-1.6,.13+j*.166,1.72,1.95,.153,.095,boards[j%4]);plank(1.6,.13+j*.166,1.72,1.95,.153,.095,boards[(j+2)%4]);}
 const shackAd=new THREE.Mesh(new THREE.PlaneGeometry(1.65,.88),signTexture(['MOTOR OIL','SERVICE']));shackAd.position.set(-1.65,1.57,1.775);shack.add(shackAd);
 for(const x of [-2.58,2.58]){const brace=new THREE.Mesh(new THREE.BoxGeometry(.12,2.36,.1),beam);brace.position.set(x,1.25,1.78);brace.rotation.z=x<0?-.19:.19;shack.add(brace);}
 plank(0,2.37,1.7,5.55,.19,.15,beam);shack.position.set(shackSite.x,shackSite.y,shackSite.z);shack.rotation.y=shackSite.ry;root.add(shack);sites.push({...shackSite,label:'OLD SHACK'});let shackBroken=false;
 // Hidden survey outpost: reuse the existing weathered shack, wreck and prop materials.
 const mystery=new THREE.Group();mystery.name='Mystery Area / western survey station';root.add(mystery);
 const mysterySite={x:MYSTERY.x,z:MYSTERY.z,y:ground(MYSTERY.x,MYSTERY.z)};
 function solidRuins(g,p,scale=1){
   const solids=[],yaw=g.rotation.y;let broken=false;
   for(const a of [-1.65,0,1.65]){const x=p.x+a*scale*Math.cos(yaw),z=p.z-a*scale*Math.sin(yaw);solids.push(scenery.parkedSolid(x,z,1.55*scale,2.8*scale));}
   for(const o of solids)o.onImpact=(P,speed)=>{if(broken)return true;if(speed<2)return false;broken=true;for(const q of solids)q.hit=1;debris(g,P.vx,P.vz,45);g.visible=false;impact(.7);P.vx*=.9;P.vz*=.9;return true;};
 }
 function mkMysteryShack(x,z,yaw,scale=1){const g=shack.clone(true),p={x,z,y:ground(x,z)};g.position.set(x,p.y,z);g.rotation.y=yaw;g.scale.setScalar(scale);mystery.add(g);solidRuins(g,p,scale);return g;}
 mkMysteryShack(MYSTERY.x-9,MYSTERY.z+9,.4);
 const leanTo=mkMysteryShack(MYSTERY.x+11,MYSTERY.z-9,2.35,.78);leanTo.rotation.z=.13;
 const oldWreck=wrecks[0]?.rig?.root;
 if(oldWreck){const g=oldWreck.clone(true),p={x:MYSTERY.x+11,z:MYSTERY.z+8,y:ground(MYSTERY.x+11,MYSTERY.z+8)};g.position.set(p.x,p.y-.12,p.z);g.rotation.set(.02,-.9,.12);mystery.add(g);solidRuins(g,p,.85);}
 function marker(x,z,lines,yaw){const g=new THREE.Group(),mat=signTexture(lines),b=new THREE.Mesh(new THREE.PlaneGeometry(2.8,1.4),mat);b.position.y=2.1;g.add(b);for(const a of [-1.1,1.1]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,2.5,7),aged);post.position.set(a,1.25,0);g.add(post);scenery.parkedSolid(x+Math.cos(yaw)*a,z-Math.sin(yaw)*a,.1,2.5);}g.position.set(x,ground(x,z),z);g.rotation.y=yaw;mystery.add(g);}
 marker(MYSTERY.entryX-8,MYSTERY.entryZ+9,['SURVEY 07','ROAD CLOSED'],Math.PI/2);
 marker(MYSTERY.x+4,MYSTERY.z+14,['STATION 07','NO SIGNAL'],-Math.PI/2);
 const hatchMat=propWeather('rust',0x514940,81,new THREE.MeshStandardMaterial({color:0x514940,roughness:.94,metalness:.25}));
 const hatch=new THREE.Group(),hx=MYSTERY.x-3,hz=MYSTERY.z-5;hatch.position.set(hx,ground(hx,hz),hz);mystery.add(hatch);
 const lid=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.9,.24,40),hatchMat);lid.position.y=.08;lid.receiveShadow=true;hatch.add(lid);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(2.55,.09,8,40).rotateX(-Math.PI/2),hatchMat);rim.position.y=.25;hatch.add(rim);
 const signalMat=new THREE.MeshStandardMaterial({color:0x69281c,emissive:0xff6a28,emissiveIntensity:0,roughness:.45});
 const signal=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),signalMat);signal.position.set(0,.23,0);hatch.add(signal);
 let mysteryFound=false;
 function mysteryTick(P,t){const dist=Math.hypot(P.x-MYSTERY.x,P.z-MYSTERY.z);if(!mysteryFound&&dist<MYSTERY.radius){mysteryFound=true;sites.push({...mysterySite,label:'MYSTERY AREA',type:'mystery'});}signalMat.emissiveIntensity=dist<42?(.2+.8*Math.pow(Math.max(0,Math.sin(t*2.8)),6)):0;}
 // Industrial warning placards: red DANGER header, worn off-white enamel, hazard-specific symbols.
 function hazardFace(kind){
   const cv=document.createElement('canvas');cv.width=768;cv.height=576;const c=cv.getContext('2d');
   c.fillStyle='#e9e3d1';c.fillRect(0,0,768,576);c.strokeStyle='#38352e';c.lineWidth=8;c.strokeRect(9,9,750,558);
   c.textAlign='center';c.textBaseline='middle';
   const header=(y,word)=>{c.fillStyle='#a52a24';c.fillRect(17,y,734,80);c.fillStyle='#f6ce48';c.beginPath();c.moveTo(50,y+64);c.lineTo(82,y+11);c.lineTo(114,y+64);c.closePath();c.fill();c.fillStyle='#23201c';c.font='bold 44px Arial';c.fillText('!',82,y+46);c.fillStyle='#fff7e7';c.font='bold 58px Arial';c.fillText(word,426,y+43);};
   const textPair=kind==='toxic'?[['MAY CAUSE DAMAGE','TO ORGANS'],['ES TÓXICO PARA','CIERTOS ÓRGANOS']]:kind==='electric'?[['HIGH VOLTAGE','KEEP OUT'],['ALTO VOLTAJE','NO ENTRAR']]:[['EXPLOSIVE MATERIAL','KEEP CLEAR'],['MATERIAL EXPLOSIVO','MANTÉNGASE ALEJADO']];
   for(let n=0;n<2;n++){const y=17+n*271;header(y,n?'PELIGRO':'DANGER');const cy=y+161;
     c.save();c.translate(111,cy);c.rotate(Math.PI/4);c.fillStyle='#f7f2e5';c.fillRect(-47,-47,94,94);c.strokeStyle='#b32a24';c.lineWidth=9;c.strokeRect(-47,-47,94,94);c.restore();
     c.fillStyle='#262522';c.strokeStyle='#262522';c.lineWidth=5;
     if(kind==='toxic'){c.beginPath();c.arc(111,cy-32,11,0,TAU);c.fill();c.beginPath();c.moveTo(87,cy+35);c.lineTo(87,cy+5);c.quadraticCurveTo(111,cy-29,135,cy+5);c.lineTo(135,cy+35);c.closePath();c.fill();c.fillStyle='#f7f2e5';c.beginPath();for(let j=0;j<16;j++){const a=j*Math.PI/8,r=j%2?5:15,x=111+Math.cos(a)*r,z=cy+4+Math.sin(a)*r;j?c.lineTo(x,z):c.moveTo(x,z);}c.closePath();c.fill();}
     else if(kind==='electric'){c.beginPath();[[117,cy-38],[91,cy+3],[111,cy+3],[101,cy+38],[139,cy-12],[118,cy-12]].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
     else{c.beginPath();c.arc(98,cy+18,12,0,TAU);c.fill();for(let j=0;j<8;j++){const a=-1.7+j*.35;c.beginPath();c.moveTo(98+Math.cos(a)*14,cy+18+Math.sin(a)*14);c.lineTo(98+Math.cos(a)*42,cy+18+Math.sin(a)*42);c.stroke();}}
     c.fillStyle='#25241f';c.font='bold 39px Arial';textPair[n].forEach((s,i)=>c.fillText(s,465,y+132+i*51,540));}
   let k=9127+kind.length;const rand=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296);
   for(let j=0;j<1100;j++){const x=rand()*768,y=rand()*576;if(Math.min(x,768-x,y,576-y)>24&&rand()>.05)continue;c.fillStyle=j%3?'rgba(103,62,35,.23)':'rgba(198,177,139,.26)';c.fillRect(x,y,1+rand()*5,1+rand()*3);}
   const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return new THREE.MeshStandardMaterial({map:tex,roughness:.86,side:THREE.DoubleSide});
 }
 const hazardMats=Object.fromEntries(['electric','toxic','explosive'].map(k=>[k,hazardFace(k)]));
 function hazardPost(p,kind){const g=new THREE.Group(),panel=new THREE.Mesh(new THREE.BoxGeometry(2.8,2.1,.075),[strap,strap,strap,strap,hazardMats[kind],hazardMats[kind]]);panel.position.y=2.05;g.add(panel);for(const x of [-.86,.86]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,2.7,7),aged);post.position.set(x,1.35,0);g.add(post);}g.position.set(p.x,ground(p.x,p.z),p.z);g.rotation.y=p.ry;root.add(g);for(const x of [-.86,.86]){const o=scenery.parkedSolid(p.x+x*Math.cos(p.ry),p.z-x*Math.sin(p.ry),.11,2.7);o.onImpact=(P,speed)=>{if(speed<2)return false;if(g.visible){debris(g,P.vx,P.vz,5);g.visible=false;impact(.2);}o.hit=1;return true;};}}
 for(const [i,k] of ['electric','toxic','explosive','toxic','explosive'].entries()){let placed=false;for(let j=0;j<14&&!placed;j++){const p=spot(([.12,.29,.40,.61,.82][i]+j*.009)%1,i%2?1:-1,HALF+5+j*.35);if(T.dist(p.x,p.z)>HALF+2&&scenery.free(p.x,p.z,2)){hazardPost(p,k);placed=true;}}}

 // Weathered roadside motel signs, independently placed beside the route.
 function motelFace(style){
  const cv=document.createElement('canvas');cv.width=768;cv.height=512;const ctx=cv.getContext('2d');
  ctx.clearRect(0,0,768,512);const star=(x,y,r)=>{ctx.beginPath();for(let j=0;j<16;j++){const a=j*Math.PI/8,rr=j%2?r*.22:r;const u=x+Math.cos(a)*rr,v=y+Math.sin(a)*rr;j?ctx.lineTo(u,v):ctx.moveTo(u,v);}ctx.closePath();ctx.fill();};
  const outline=()=>{ctx.lineWidth=10;ctx.strokeStyle='#705642';ctx.stroke();};
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(style===0){
    ctx.fillStyle='#5c9e99';ctx.beginPath();ctx.moveTo(27,78);ctx.lineTo(624,22);ctx.lineTo(741,177);ctx.lineTo(694,341);ctx.lineTo(44,374);ctx.closePath();ctx.fill();outline();
    ctx.fillStyle='#eee0be';ctx.beginPath();ctx.moveTo(72,142);ctx.lineTo(654,95);ctx.lineTo(688,295);ctx.lineTo(89,332);ctx.closePath();ctx.fill();outline();
    ctx.fillStyle='#96362d';ctx.font='italic bold 80px Georgia';ctx.save();ctx.translate(371,182);ctx.rotate(-.07);ctx.fillText('Desert Sands',0,0,560);ctx.restore();ctx.font='bold 59px Arial';ctx.fillText('MOTOR HOTEL',378,264,540);ctx.fillStyle='#d8bb67';star(640,74,65);
    ctx.fillStyle='#a94d37';ctx.beginPath();ctx.moveTo(170,389);ctx.lineTo(591,389);ctx.lineTo(591,350);ctx.lineTo(733,423);ctx.lineTo(591,493);ctx.lineTo(591,456);ctx.lineTo(170,456);ctx.closePath();ctx.fill();outline();ctx.fillStyle='#f1deb7';ctx.font='bold 36px Arial';ctx.fillText('VACANCY',386,422);
  }else{
    ctx.fillStyle='#ddd0ae';ctx.beginPath();ctx.moveTo(109,22);ctx.lineTo(656,22);ctx.lineTo(742,135);ctx.lineTo(655,246);ctx.lineTo(110,246);ctx.lineTo(24,135);ctx.closePath();ctx.fill();outline();ctx.fillStyle='#793d35';ctx.font='bold 78px Georgia';ctx.fillText('DESERT AIR',384,88,650);ctx.font='bold 39px Arial';ctx.fillText('MOTOR COURT',384,172);
    ctx.fillStyle='#366a73';ctx.beginPath();ctx.moveTo(105,272);ctx.lineTo(663,272);ctx.lineTo(663,477);ctx.lineTo(105,477);ctx.closePath();ctx.fill();outline();ctx.fillStyle='#eedfba';ctx.font='bold 110px Arial';ctx.fillText('MOTEL',384,356,520);ctx.font='bold 27px Arial';ctx.fillText('AIR CONDITIONED  •  VACANCY',384,438,530);
  }
  let seed=style+128;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);ctx.globalCompositeOperation='source-atop';for(let i=0;i<1800;i++){ctx.fillStyle=i%3?'rgba(94,50,29,.19)':'rgba(240,218,179,.20)';ctx.fillRect(rand()*768,rand()*512,1+rand()*8,1+rand()*4);}ctx.globalCompositeOperation='source-over';
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return new THREE.MeshStandardMaterial({map:tex,roughness:.86,side:THREE.DoubleSide,alphaTest:.45});
 }
 const motelDonors=[];
 for(const [i,f] of [.18,.56,.88].entries()){for(let j=0;j<18;j++){const p=spot((f+j*.008)%1,i%2?1:-1,HALF+7+j*.3);if(T.dist(p.x,p.z)<=HALF+2||!scenery.free(p.x,p.z,3))continue;
  const g=new THREE.Group();g.position.set(p.x,ground(p.x,p.z),p.z);g.rotation.y=p.ry;root.add(g);
  const mat=motelFace(i%2),panel=new THREE.Mesh(new THREE.PlaneGeometry(5.4,3.6),mat);panel.position.y=4.35;g.add(panel);const back=new THREE.Mesh(new THREE.PlaneGeometry(5.4,3.6),mat);back.rotation.y=Math.PI;back.position.set(0,4.35,-.09);g.add(back);
  for(const x of [-1.55,1.55]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.095,.15,5.8,8),aged);m.position.set(x,2.9,0);g.add(m);const o=scenery.parkedSolid(p.x+x*Math.cos(p.ry),p.z-x*Math.sin(p.ry),.15,5.8);o.onImpact=(P,sp)=>{if(sp<2)return false;if(g.visible){debris(g,P.vx,P.vz,5);g.visible=false;impact(.2);}o.hit=1;return true;};}
  motelDonors.push(g);break;
 }}
 // Reuse the Rafe drum's cylindrical body, rolled hoops and poison label layout;
 // the blue / red-white / black-orange skins are weathered versions of that prop.
 const drumProps=[],drumGeo=new THREE.CylinderGeometry(.47,.47,1.36,24),drumCap=new THREE.CylinderGeometry(.45,.45,.035,24),drumRing=new THREE.TorusGeometry(.472,.022,6,24).rotateX(Math.PI/2);
 const drumEnd=propWeather('rust',0x383635,108,new THREE.MeshStandardMaterial({color:0x383635,roughness:.9}));
 function drumSkin(i){const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d');c.fillStyle=['#315a83','#a62a24','#252321'][i];c.fillRect(0,0,512,256);
 if(i===1){c.fillStyle='#d9d1b6';c.fillRect(0,80,512,98);}if(i===2){c.fillStyle='#b66a30';c.fillRect(0,83,512,86);}
 const cx=256,cy=128;c.fillStyle=i===1?'#32281f':'#e9d8a4';c.textAlign='center';c.font='bold 31px Arial';c.fillText(i===2?'CRITTER DED':'MOTOR OIL',cx,55);c.font='bold 21px Arial';c.fillText(i===2?'POISON':'KEEP CLEAR',cx,211);
 c.beginPath();c.moveTo(cx,78);c.lineTo(cx+47,158);c.lineTo(cx-47,158);c.closePath();c.fillStyle='#dcb14c';c.fill();c.fillStyle='#28211d';c.font='bold 45px Arial';c.fillText('!',cx,145);
 let seed=330+i;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);for(let j=0;j<2200;j++){const x=rnd()*512,y=rnd()*256;c.fillStyle=j%3?'rgba(117,59,33,.36)':'rgba(195,159,105,.28)';c.fillRect(x,y,1+rnd()*7,1+rnd()*4);}const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:tex,roughness:.88,metalness:.20});}
 const drumMats=[0,1,2].map(drumSkin);
 function addDrum(p,i){const g=new THREE.Group(),body=new THREE.Mesh(drumGeo,[drumMats[i%3],drumEnd,drumEnd]);body.position.y=.68;body.castShadow=true;g.add(body);for(const y of [.04,.43,.94,1.32]){const m=new THREE.Mesh(drumRing,drumEnd);m.position.y=y;g.add(m);}const cap=new THREE.Mesh(drumCap,drumEnd);cap.scale.set(.25,1,.25);cap.position.set(.19,1.37,.1);g.add(cap);g.position.set(p.x,p.y,p.z);g.rotation.y=p.ry;root.add(g);drumProps.push({g,p,done:false});}
 for(const [i,f] of [.11,.25,.47,.63,.81,.94].entries()){const p=spot(f,i%2?1:-1,HALF+3.6);if(T.dist(p.x,p.z)>HALF+1&&scenery.free(p.x,p.z,1.3))addDrum(p,i);}
 for(let i=0;i<3;i++){const x=MYSTERY.x-5+i*1.5,z=MYSTERY.z+11;addDrum({x,z,y:ground(x,z),ry:i*1.7},i);}
 function drumTick(P,car,speed){for(const d of drumProps){if(d.done||speed<1.5||Math.abs(P.y-d.p.y)>2.3)continue;const fx=Math.sin(P.h),fz=Math.cos(P.h),dx=d.p.x-P.x,dz=d.p.z-P.z,along=dx*fx+dz*fz,across=dx*fz-dz*fx;if(Math.abs(along)>(car?.collisionHalf||2)+.52||Math.abs(across)>(car?.collisionWidth||1)+.52)continue;d.done=true;debris(d.g,P.vx,P.vz,7);d.g.visible=false;alertWildlife(d.p.x,d.p.z,26);blast(V(d.p.x,d.p.y+.55,d.p.z));impact(.55);}}
 // Reuse the industrial sign assembly for a faded Sinclair-style roadside dinosaur enamel sign.
 const sinclairSite=spot(.76,-1,HALF+9),fuelSign=new THREE.Group();
 {const cv=document.createElement('canvas');cv.width=768;cv.height=512;const c=cv.getContext('2d');c.fillStyle='#e6dfba';c.fillRect(0,0,768,512);c.strokeStyle='#9a3029';c.lineWidth=18;c.strokeRect(15,15,738,482);c.fillStyle='#9a3029';c.font='bold 92px Georgia';c.textAlign='center';c.fillText('SINCLAIR',384,106);
 // The familiar long-necked green sauropod silhouette, painted rather than a new mesh asset.
 c.fillStyle='#325f38';c.beginPath();c.moveTo(115,336);c.bezierCurveTo(164,305,190,255,269,250);c.bezierCurveTo(340,238,397,249,434,262);c.bezierCurveTo(490,230,504,156,535,141);c.bezierCurveTo(558,129,599,138,606,159);c.lineTo(571,177);c.bezierCurveTo(554,184,546,267,511,303);c.lineTo(489,375);c.lineTo(463,375);c.lineTo(459,313);c.lineTo(391,319);c.lineTo(381,378);c.lineTo(351,378);c.lineTo(345,323);c.lineTo(268,316);c.lineTo(255,376);c.lineTo(225,376);c.lineTo(230,308);c.bezierCurveTo(191,304,164,335,115,336);c.closePath();c.fill();c.fillStyle='#325f38';c.font='bold 41px Arial';c.fillText('GASOLINE',384,451);
 let seed=712;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);for(let j=0;j<1600;j++){let x=rnd()*768,y=rnd()*512;if(Math.min(x,y,768-x,512-y)>35&&rnd()>.14)continue;c.fillStyle='rgba(116,63,35,.34)';c.fillRect(x,y,2+rnd()*7,1+rnd()*6);}const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const face=new THREE.MeshStandardMaterial({map:tex,roughness:.87,side:THREE.DoubleSide});const panel=new THREE.Mesh(new THREE.BoxGeometry(5.4,3.6,.10),[strap,strap,strap,strap,face,face]);panel.position.y=5.2;fuelSign.add(panel);for(const x of [-2.1,2.1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.10,.13,5.2,9),strap);p.position.set(x,2.6,0);fuelSign.add(p);}fuelSign.position.set(sinclairSite.x,sinclairSite.y,sinclairSite.z);fuelSign.rotation.y=sinclairSite.ry;root.add(fuelSign);solidRuins(fuelSign,sinclairSite,.8);sites.push({...sinclairSite,label:'OLD FUEL SIGN',type:'landmark'});}
 const label=signTexture(['TNT','DANGER']);
 for(const [i,f] of [.15,.82].entries()){
   const p=spot(f,i?1:-1,8),g=new THREE.Group();const box=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.15,1.1),[wood,wood,wood,wood,label,label]);box.position.y=.575;g.add(box);
   for(const x of [-.64,.64]){const m=new THREE.Mesh(new THREE.BoxGeometry(.10,1.19,1.14),strap);m.position.set(x,.575,0);g.add(m);}g.position.set(p.x,p.y,p.z);g.rotation.y=p.ry;root.add(g);crates.push({g,p});sites.push({...p,label:'TNT'});
 }
 // Cliff warning at the right turn; loose sandstone forms a visibly unstable lip.
 const ledge=new THREE.Group(),rockMat=new THREE.MeshStandardMaterial({color:0xa95d39,roughness:1,flatShading:true});
 for(let i=0;i<28;i++){const x=68+R(-6,6),z=146+R(-1.3,1.3),m=new THREE.Mesh(boulder(i,{detail:3,planes:7,beds:3}),perchStone);m.scale.setScalar(R(.35,1.05)*1.1);(m.s0=m.scale.x);m.position.set(x,ground(x,z)+R(.1,.8),z);m.scale.multiply(new THREE.Vector3(R(.8,1.5),R(.6,1.1),R(.8,1.4)));ledge.add(m);}root.add(ledge);
 for(const [x,z,lines] of [[56,116,['DANGER','CLIFF AHEAD']],[78,120,['CLIFF EDGE','KEEP BACK']],[63,132,['DANGER','STEEP DROP']],[78,141,['DANGER','UNSTABLE ROCK']]]){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.PlaneGeometry(8,3.8),signTexture(lines));b.position.y=3.8;g.add(b);for(const a of [-3.2,3.2]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.10,.13,4.4,7),wood);m.position.set(a,2.2,0);g.add(m);}g.position.set(x,ground(x,z),z);g.rotation.y=Math.PI;root.add(g);}
 sites.push({x:CLIFF.x,z:CLIFF.z,label:'DANGER CLIFF',type:'cliff',radius:CLIFF.radius});let cliffDone=false,cliffPull=false,crumble=0;const slideGeo=[0,1,2,3].map(i=>boulder(50+i,{detail:3,planes:6,sharp:26,beds:3,fresh:.3}));
 // Adapt Alameda's pale/black bands and tongue to a continuous slithering terrestrial body.
 for(const [i,f] of [].entries()){
   const p=spot(f,i%2?1:-1,HALF+1),N=48,S=10,pos=new Float32Array((N+1)*S*3),cols=[],idx=[],c=new THREE.Color();
   for(let j=0;j<=N;j++)for(let k=0;k<S;k++){c.set(j%9<3?0xd8cf8a:0x191816).multiplyScalar(.78+.22*Math.sin(k/S*Math.PI));cols.push(c.r,c.g,c.b);if(j<N){const a=j*S+k,b=j*S+(k+1)%S;idx.push(a,b,a+S,b,b+S,a+S);}}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setIndex(idx);
   const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.48,side:THREE.DoubleSide}));m.frustumCulled=false;m.castShadow=true;root.add(m);
   const head=new THREE.Group();ell(head,V(),.34,.24,.57,new THREE.MeshStandardMaterial({color:0x222019,roughness:.4}));for(const side of [-1,1]){ell(head,V(side*.29,.10,.21),.07,.075,.09,new THREE.MeshStandardMaterial({color:0xe9c75b}));ell(head,V(side*.336,.11,.24),.019,.064,.03,dark);}
   const tongue=new THREE.Group(),red=new THREE.MeshStandardMaterial({color:0x9b2527});for(const side of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.022,.018,.36),red);m.position.set(side*.065,-.07,.68);m.rotation.y=side*.27;tongue.add(m);}head.add(tongue);root.add(head);
   snakes.push({p,m,head,tongue,x:p.x,z:p.z,h:p.ry,phase:i*2,cd:0});sites.push({...p,label:'SNAKE'});
 }
 // Embedded copies of the existing wildlife presets avoid network-dependent spawning.
 const millipedePreset={"speciesId":"FAUNA_R1_GiantMillipede_04","name":"Giant millipede","realm":"R1","category":"FAUNA","bodyClass":"segmented_spline_chain","meshRigProfile":"segmented_spline_chain","massKg":0.08,"body":{"length":0.46,"height":0.07,"width":0.07,"tailLength":0.02,"headReach":0.25,"legFraction":0.3,"coat":"201915","light":"38251e","accent":"9a5334","style":"millipede","specialRig":"millipede","segments":24},"moveSpeed":{"walk":0.12,"sprint":0.34},"spawn":{"zones":["r1_damp_undergrowth","r1_forest_edge"],"timeOfDay":["day","dusk","night"],"groupSize":[1,2]},"roadAI":{"detectCarMeters":4,"reactionType":"freeze","reactionDelaySec":0.25,"headlightFreezeChance":0.05},"impactPhysics":{"breakImpulse":0.1,"upwardLiftFactor":0.08,"spineStiffness":0.95,"vehicleMassTransfer":0,"onHitEvent":"spiral_coil","jointLimitDeg":18,"tier":"light","coilOnImpact":true},"rigTuning":{"referenceRow":4,"referenceViews":["side","front_three_quarter","dorsal"],"boneScale":{"torsoM":0.46,"legM":0.021,"tailM":0.02},"capsuleRadiiM":{"torso":0.0322,"head":0.0161,"leg":0.0053,"tail":0.0063},"jointLimitsDeg":{"spine":18,"neck":18,"leg":18,"tail":18}}};
 const iguanaPreset={"speciesId":"FAUNA_R1_RoadsideIguana_03","name":"Roadside iguana","realm":"R1","category":"FAUNA","bodyClass":"sprawl_lizard_small","meshRigProfile":"sprawl_lizard_small","massKg":1.8,"body":{"length":0.36,"height":0.18,"width":0.15,"tailLength":0.48,"headReach":0.25,"legFraction":0.3,"coat":"6b7940","light":"a7a45e","accent":"40512f","style":"iguana","specialRig":"iguana"},"moveSpeed":{"walk":0.75,"sprint":4.2},"spawn":{"zones":["r1_drainage_edge","r1_village_edge","r1_coastal_verge"],"timeOfDay":["day","dusk","night"],"groupSize":[1,3]},"roadAI":{"detectCarMeters":10,"reactionType":"flee","reactionDelaySec":0.18,"headlightFreezeChance":0.05},"impactPhysics":{"breakImpulse":5,"upwardLiftFactor":0.19,"spineStiffness":0.6,"vehicleMassTransfer":0.003,"onHitEvent":"tail_curl","jointLimitDeg":55,"tier":"light"},"rigTuning":{"referenceRow":3,"referenceViews":["side","front_three_quarter","dorsal"],"boneScale":{"torsoM":0.36,"legM":0.054,"tailM":0.48},"capsuleRadiiM":{"torso":0.069,"head":0.0345,"leg":0.0112,"tail":0.0135},"jointLimitsDeg":{"spine":55,"neck":55,"leg":55,"tail":55}}};
 const lizards=[];
 const spawnQueue=[];
 function queueGround(p,collection,count,giant){
   for(let i=0;i<count;i++)spawnQueue.push({p,collection,i,giant});
 }
 // Millipedes and snakes live in crawlers.js (owner 2026-12-26: fewer, slower, squashable; snakes burst out of their holes).
 queueGround(iguanaPreset,lizards,22,false);
 function spawnNext(limit=2){
   for(let n=0;n<limit&&spawnQueue.length;n++){const {p,collection,i,giant}=spawnQueue.shift();
     try{const hill=giant==='hill',f=(.045+i*.61803398875)%1,j=JUMPS[0],s=T.S[(Math.floor(j.f*T.N)-Math.round((j.run-3)*(1-i/23)/T.ds)+T.N*2)%T.N],off=(i%2?1:-1)*(2+(i%5)*2.1),site=hill?{x:s.x+s.tz*off,z:s.z-s.tx*off}:giant&&i>=36?{x:214*Math.cos(i/12*TAU),z:165*Math.sin(i/12*TAU)}:spot(f,i%2?1:-1,i%3===0?HALF*.55:HALF+1+(i%3)*2);
       const rig=createAnimal(p),scale=hill?R(8.5,13):giant?R(4.5,7.3):R(1.15,1.75);rig.group.scale.setScalar(scale);
       const x=site.x+R(-1.4,1.4),z=site.z+R(-1.4,1.4);rig.group.position.set(x,ground(x,z)+.03,z);root.add(rig.group);
       collection.push({p,rig,site,x,z,h:R(0,TAU),phase:R(0,TAU),coil:0,whirl:null,cool:0,baseScale:scale,giant});
     }catch(e){console.warn('Wildlife spawn error:',p.name,e);}
   }
 }
 function debris(group,vx,vz,count=30){group.updateMatrixWorld(true);const parts=[];group.traverse(o=>{if(o.isMesh&&o.visible&&!o.isInstancedMesh&&parts.length<count){const b=new THREE.Box3().setFromObject(o),c=b.getCenter(V()),size=b.getSize(V()),obj=new THREE.Group(),m=o.clone(false);obj.position.copy(c);new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z).multiply(o.matrixWorld).decompose(m.position,m.quaternion,m.scale);obj.add(m);parts.push({obj,r:Math.max(.06,Math.min(.6,size.y*.3)),flat:false});}});fling(parts,vx,vz,1.3);}
 // Taller versions of Alameda's wandering dust devils: widening rotating columns, no forced reset.
 const dustCanvas=document.createElement('canvas');dustCanvas.width=dustCanvas.height=128;const dc=dustCanvas.getContext('2d'),grad=dc.createRadialGradient(64,64,2,64,64,63);grad.addColorStop(0,'rgba(255,255,255,.80)');grad.addColorStop(.35,'rgba(255,255,255,.48)');grad.addColorStop(1,'rgba(255,255,255,0)');dc.fillStyle=grad;dc.fillRect(0,0,128,128);const dustMap=new THREE.CanvasTexture(dustCanvas);
 const funnels=[.12,.32,.48,.64,.83,.96].map((f,i)=>{const N=i%2?120:240,pos=new Float32Array(N*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const mat=new THREE.PointsMaterial({color:0xc9a06b,map:dustMap,size:2.7,transparent:true,opacity:.31,depthWrite:false,blending:THREE.NormalBlending});const m=new THREE.Points(g,mat);m.frustumCulled=false;root.add(m);const seeds=Array.from({length:N},()=>({h:Math.random(),a:R(0,TAU),r:R(.35,1.05),w:R(.65,1.5)}));return{f,i,m,g,seeds,x:0,z:0,active:false};});
 let dustCooldown=0,updraft=0;
 function windTick(dt,P,t,enabled){
  dustCooldown=Math.max(0,dustCooldown-dt);
  if(!enabled){updraft=0;for(const d of funnels)d.m.visible=false;return;}
  for(const d of funnels){const cycle=(t+d.i*13)%34,duty=Math.min(1,cycle/3,(24-cycle)/3);d.active=duty>0;d.m.visible=d.active;if(!d.active)continue;
    const k=(Math.floor((d.f+.016*Math.sin(t*.11+d.i))*T.N)+T.N)%T.N,q=T.S[k],side=Math.sin(t*.17+d.i*2.3)*12;d.x=q.x+q.tz*side;d.z=q.z-q.tx*side;
    const y=ground(d.x,d.z),h=(d.i%2?9:25)+4*Math.sin(t*.23+d.i),attr=d.g.attributes.position;d.m.material.opacity=.32*duty;
    for(let j=0;j<d.seeds.length;j++){const b=d.seeds[j],u=(b.h+t*.052*b.w)%1,a=b.a+t*(2.9-u*1.7)*b.w,r=(1.1+u*(d.i%2?3.4:6.8))*b.r;attr.setXYZ(j,d.x+Math.cos(a)*r+u*u*3,y+.35+u*h,d.z+Math.sin(a)*r+u*u*1.8);}
    attr.needsUpdate=true;const dx=d.x-P.x,dz=d.z-P.z,dist=Math.hypot(dx,dz);
    if(dist<6.0&&Math.abs(P.y-y)<3.5){P.vx+=dx*dt*.8+Math.sin(t*11)*dt*3;P.vz+=dz*dt*.8+Math.cos(t*11)*dt*3;P.vr+=Math.sin(t*18)*dt*2;if(d.i%2===0&&!dustCooldown&&!P.air&&Math.random()<dt*1.3){dustCooldown=28;updraft=.85;P.air=.2;P.vy=20;P.dustBounce=true;impact(.75);}}
  }
  if(updraft>0){updraft-=dt;P.air=Math.max(P.air,.2);P.vy=Math.min(22,P.vy+33*dt);P.vr+=Math.sin(t*15)*dt*3;}
 }
 // Reuse existing props in optional, sparse outer-basin pockets. Never use the road fallback.
 const extraSites=[];
 function extraSpot(cx,cz,r){
   for(let i=0;i<24;i++){
     const a=i*2.39996323,d=i?4+Math.floor(i/4)*3:0,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
     if(Math.hypot(x/390,z/300)>.88||T.dist(x,z)<HALF+12||Math.hypot(x-PIT.x,z-PIT.z)<PIT.R+20||Math.hypot(x-CLIFF.x,z-CLIFF.z)<50||Math.hypot(x-MYSTERY.x,z-MYSTERY.z)<60||Math.hypot(x-grave.x,z-grave.z)<65||!scenery.free(x,z,r)||[...sites,...extraSites].some(p=>Math.hypot(x-p.x,z-p.z)<r+5))continue;
     const y=ground(x,z);
     if(!Number.isFinite(y)||Math.max(Math.abs(ground(x+2,z)-y),Math.abs(ground(x,z+2)-y),Math.abs(ground(x-2,z)-y),Math.abs(ground(x,z-2)-y))>1.25)continue;
     const p={x,z,y,ry:a};extraSites.push(p);return p;
   }
   return null;
 }
 for(const [i,c] of [[-240,-112],[235,-104],[-90,-199]].entries()){
   const p=extraSpot(...c,5),donor=bombProps[i%2];if(!p||!donor)continue;
   const g=donor.g.clone(true);g.position.set(p.x,p.y-.12,p.z);g.rotation.y=p.ry;root.add(g);
   bombProps.push({p,g,name:donor.name,r:donor.r,cloud:null,done:false});sites.push({...p,label:donor.name});
 }
 for(const [i,c] of [[-235,105],[228,91],[104,-190],[-109,195]].entries()){
   const p=extraSpot(...c,3),donor=crates[i%2];if(!p||!donor)continue;
   const g=donor.g.clone(true);g.position.set(p.x,p.y,p.z);g.rotation.y=p.ry;root.add(g);crates.push({p,g});sites.push({...p,label:'TNT'});
 }
 for(const [i,c] of [[-256,-72],[245,-46],[56,-205]].entries()){
   const p=extraSpot(...c,4);if(!p)continue;
   for(let k=0;k<3;k++){const x=p.x+(k-1)*2.1,z=p.z;if(scenery.free(x,z,1.1))addDrum({x,z,y:ground(x,z),ry:p.ry+k*.3},i+k);}
   sites.push({...p,label:'OIL DRUMS',type:'minor'});
 }
 for(const c of [[-235,62],[230,57]]){
   const p=extraSpot(...c,6);if(!p)continue;const g=shack.clone(true);g.position.set(p.x,p.y,p.z);g.rotation.y=p.ry;root.add(g);solidRuins(g,p);sites.push({...p,label:'OLD SHACK'});
 }
 for(const [i,c] of [[-220,-167],[216,151]].entries()){
   const p=extraSpot(...c,4),donor=motelDonors[i%motelDonors.length];if(!p||!donor)continue;
   const g=donor.clone(true);g.position.set(p.x,p.y,p.z);g.rotation.y=p.ry;root.add(g);
   const solids=[-1.55,1.55].map(a=>scenery.parkedSolid(p.x+a*Math.cos(p.ry),p.z-a*Math.sin(p.ry),.15,5.8));
   for(const o of solids)o.onImpact=(P,sp)=>{if(sp<2)return false;if(g.visible){debris(g,P.vx,P.vz,5);g.visible=false;impact(.2);}for(const q of solids)q.hit=1;return true;};
   sites.push({...p,label:'MOTEL SIGN',type:'minor'});
 }
 for(const c of [[-214,172],[211,-151]]){
   const p=extraSpot(...c,5),donor=wrecks[0]?.rig?.root;if(!p||!donor)continue;
   const g=donor.clone(true);g.position.set(p.x,p.y-.12,p.z);g.rotation.set(.02,p.ry,.08);root.add(g);solidRuins(g,p,.9);sites.push({...p,label:'RUSTED WRECK',type:'minor'});
 }
 // Existing sign assembly, placed off the road toward the actual wreck-yard center.
 for(const d of [HALF+6,HALF+13]){
   const x=road.x+dx/dd*d,z=road.z+dz/dd*d;
   if(scenery.free(x,z,2)&&T.dist(x,z)>HALF+2)marker(x,z,['GRAVEYARD','THIS WAY'],Math.atan2(road.tx,road.tz));
 }
 return {sites,cemeteryScene,prepare:spawnNext,creatureSites:()=>[...millis,...lizards].map(a=>({x:a.x,z:a.z,label:a.giant?'MILLIPEDE':'IGUANA',type:'creature'})),get cliffPull(){return cliffPull;},get cliffDone(){return cliffDone;},windSites:()=>funnels.filter(d=>d.active).map(d=>({x:d.x,z:d.z,label:'DUST DEVIL',type:'wind'})),cloudView:()=>cloudView,tick(dt,P,enabled,t,car){bombTick(dt,P,enabled,car);windTick(dt,P,t,enabled);if(!enabled)return;if(wildlifeAlarm){wildlifeAlarm.t-=dt;if(wildlifeAlarm.t<=0)wildlifeAlarm=null;}spawnNext(2);const speed=Math.hypot(P.vx,P.vz);mysteryTick(P,t);drumTick(P,car,speed);
   if(!shackBroken&&speed>2&&Math.hypot(P.x-shackSite.x,P.z-shackSite.z)<8&&Math.abs(P.y-shackSite.y)<3){const dx=P.x-shackSite.x,dz=P.z-shackSite.z,c=Math.cos(shack.rotation.y),sn=Math.sin(shack.rotation.y),x=dx*c-dz*sn,z=dx*sn+dz*c;if(Math.abs(x)<2.9+(car?.collisionWidth||1.3)&&Math.abs(z)<2.1+(car?.collisionHalf||2)){shackBroken=true;debris(shack,P.vx,P.vz,96);shack.visible=false;impact(1.05);P.vx*=.88;P.vz*=.88;}}
   for(const w of wrecks){if(w.done||Math.hypot(P.x-w.p.x,P.z-w.p.z)>3.2||Math.abs(P.y-w.p.y)>2||speed<2)continue;w.done=true;for(const s of w.solids||[])s.hit=1;debris(w.rig.root,P.vx,P.vz,52);w.rig.root.visible=false;impact(.85);}
   for(const b of bones){if(!b.done&&speed>2&&Math.hypot(P.x-b.p.x,P.z-b.p.z)<1.6&&Math.abs(P.y-b.p.y)<1.5){b.done=true;debris(b.g,P.vx,P.vz,35);b.g.visible=false;}}
   for(const c of crates){if(!c.done&&speed>1&&Math.hypot(P.x-c.p.x,P.z-c.p.z)<2.5&&Math.abs(P.y-c.p.y)<2){c.done=true;c.g.visible=false;blast(V(c.p.x,c.p.y+.5,c.p.z));launch();return;}}
   // Drive out along the bluff and the rock starts to give: cracks and falling stones first, then the whole lip lets go under you. Nothing pulls you in; back off in time and it holds.
   if(!cliffDone){const on=Math.abs(P.x-CLIFF.x)<15&&P.z>CLIFF.lipZ-17&&P.z<CLIFF.lipZ+3&&Math.abs(P.y-ground(P.x,P.z))<3;
     crumble=on?crumble+dt:Math.max(0,crumble-dt*.6);
     if(on){if(crumble<dt*1.5)rumble?.(.5,'THE GROUND IS CRACKING!');if(Math.random()<dt*(6+crumble*16)){rumble?.(.18+crumble*.22);const x=P.x+R(-5,5),z=CLIFF.lipZ+R(-2.5,.5),r=R(.2,.75),o=new THREE.Group(),m=new THREE.Mesh(slideGeo[Math.floor(R(0,4))],perchStone);m.scale.set(r,r*.7,r);o.add(m);o.position.set(x,ground(x,z)+r*.4,z);fling([{obj:o,r:r*.5,flat:false}],0,R(9,15),.45);}
       if((crumble>1.5&&P.z>CLIFF.lipZ-9)||P.z>CLIFF.lipZ-3){cliffDone=true;const slab=[];for(let k=0;k<26;k++){const r=R(.4,1.9),o=new THREE.Group(),m=new THREE.Mesh(slideGeo[k%4],perchStone),x=P.x+R(-8,8),z=CLIFF.lipZ+R(-9,1);m.scale.set(r,r*.65,r*R(.8,1.2));m.castShadow=true;o.add(m);o.position.set(x,ground(x,z)+R(0,.5),z);slab.push({obj:o,r:r*.5,flat:false});}fling(slab,0,14,.6);ledge.visible=false;cliff();return;}
     }
   }
   for(const s of snakes){const d=Math.hypot(P.x-s.x,P.z-s.z),active=d<16;s.cd=Math.max(0,s.cd-dt);let prey=null,preyDist=12;if(!active&&!s.squash){for(const a of lizards){if(a.whirl||a.coil||Math.hypot(a.x-s.p.x,a.z-s.p.z)>24)continue;const dist=Math.hypot(a.x-s.x,a.z-s.z);if(dist<preyDist){prey=a;preyDist=dist;}}}const alarm=wildlifeAlarm&&Math.hypot(s.x-wildlifeAlarm.x,s.z-wildlifeAlarm.z)<wildlifeAlarm.r?wildlifeAlarm:null;let want=alarm?Math.atan2(s.x-alarm.x,s.z-alarm.z):active?Math.atan2(P.x+Math.sin(P.h)*5+Math.cos(P.h)*Math.sin(t*.7+s.phase)*6-s.x,P.z+Math.cos(P.h)*5-Math.sin(P.h)*Math.sin(t*.7+s.phase)*6-s.z):prey?Math.atan2(prey.x-s.x,prey.z-s.z):s.p.ry+Math.sin(t*.4+s.phase)*1.2;s.h+=Math.atan2(Math.sin(want-s.h),Math.cos(want-s.h))*Math.min(1,dt*3);const v=alarm?3.6:active?(d>3?6.2:1.1):prey?2.8:1.6;s.x+=Math.sin(s.h)*v*dt;s.z+=Math.cos(s.h)*v*dt;if(Math.hypot(s.x-s.p.x,s.z-s.p.z)>28){s.x=s.p.x;s.z=s.p.z;}const bodySafe=outsideVehicle(P,car,s.x,s.z,.55,ground(s.x,s.z)+.5);s.x=bodySafe.x;s.z=bodySafe.z;if(bodySafe.hit&&speed>4){s.squash=2.4;s.cd=3;impact(.45);}s.squash=Math.max(0,(s.squash||0)-dt);const strike=active&&d<6?Math.max(0,Math.sin(t*4+s.phase))**4:0,fx=Math.sin(s.h),fz=Math.cos(s.h),hx=s.x+fx*strike*Math.max(0,Math.min(1.7,d-3.4)),hz=s.z+fz*strike*Math.max(0,Math.min(1.7,d-3.4)),h=active?1.05+strike*.55:.29;
      const headSafe=outsideVehicle(P,car,hx,hz,.68,ground(hx,hz)+h);const arr=s.m.geometry.attributes.position;for(let j=0;j<=48;j++){const u=j/48,back=u*8,w=Math.sin(t*5-u*16+s.phase)*.68*Math.min(1,u*8),x=headSafe.x-fx*back+fz*w,z=headSafe.z-fz*back-fx*w,y=ground(x,z)+.23+h*Math.exp(-u*12),r=.34*(1-u)**.55+.025,safe=outsideVehicle(P,car,x,z,r+.12,y);if(j%6===0&&d<60&&!s.squash)scenery.bendPlants(safe.x,safe.z,r+.42,.72,fx,fz);for(let k=0;k<10;k++){const a=k/10*TAU;arr.setXYZ(j*10+k,safe.x+fz*Math.cos(a)*r,(s.squash?ground(safe.x,safe.z)+.065+(y-ground(x,z)+Math.sin(a)*r)*.12:y+Math.sin(a)*r),safe.z-fx*Math.cos(a)*r);}}arr.needsUpdate=true;s.m.geometry.computeVertexNormals();s.head.position.set(headSafe.x,ground(headSafe.x,headSafe.z)+.23+h,headSafe.z);s.head.rotation.y=s.h;s.head.scale.y=s.squash?.14:1;if(s.squash)s.head.position.y=ground(headSafe.x,headSafe.z)+.12;s.tongue.visible=Math.sin(t*13)>0;if(strike>.8&&d<5&&!s.cd&&Math.abs(P.y-ground(s.x,s.z))<2){s.cd=1.5;P.vx+=fx*3;P.vz+=fz*3;impact(.8);}
   }
   // The small whirlwinds pick up the actual moving wildlife, spin it aloft, and release it safely.
   for(const a of [...millis,...lizards]){
     a.cool=Math.max(0,a.cool-dt);
     if(a.whirl){
       const w=a.whirl;w.t+=dt;const d=w.d;
       if(w.t<2.2&&d.active){w.angle+=dt*4;const lift=Math.min(1,w.t/.9),r=1.1+lift*1.8;a.x=d.x+Math.cos(w.angle)*r;a.z=d.z+Math.sin(w.angle)*r;const y=ground(d.x,d.z)+.4+lift*(a.giant?5:7);const safe=outsideVehicle(P,car,a.x,a.z,.4,y);a.x=safe.x;a.z=safe.z;a.rig.group.position.set(a.x,y,a.z);a.rig.group.rotation.set(Math.sin(w.t*5)*.6,w.angle+1.57,w.t*2);poseAnimal(a.rig,{state:'Walk',blend:0,velocity:3,lateral:0,phase:t*22+a.phase,time:t},a.p,dt);continue;}
       if(!w.fall){w.fall=true;w.y=a.rig.group.position.y;w.vy=1;w.vx=Math.cos(w.angle)*4;w.vz=Math.sin(w.angle)*4;}
       w.vy-=18*dt;w.y+=w.vy*dt;a.x+=w.vx*dt;a.z+=w.vz*dt;const safe=outsideVehicle(P,car,a.x,a.z,.4,w.y);a.x=safe.x;a.z=safe.z;
       if(w.y>ground(a.x,a.z)+.05){a.rig.group.position.set(a.x,w.y,a.z);a.rig.group.rotation.x+=dt*3;continue;}
       a.whirl=null;a.cool=9;if(a.giant){a.walkV=0;a.pitch=0;}a.rig.group.rotation.set(0,a.h,0);
     }
     if(!a.cool){const d=funnels.find(d=>d.active&&Math.hypot(a.x-d.x,a.z-d.z)<(d.i%2?4.6:6.4));if(d){a.whirl={d,t:0,angle:Math.atan2(a.z-d.z,a.x-d.x)};continue;}}
     const d=Math.hypot(a.x-P.x,a.z-P.z);a.coil=Math.max(0,a.coil-dt);
     const blastThreat=wildlifeAlarm&&Math.hypot(a.x-wildlifeAlarm.x,a.z-wildlifeAlarm.z)<wildlifeAlarm.r?wildlifeAlarm:null;
     const threat=blastThreat||P.sparkThreat,scared=threat?.t>0&&Math.hypot(a.x-threat.x,a.z-threat.z)<(threat.r||35);
     let predator=null,predatorDist=8;for(const s of snakes){if(s.squash)continue;const dist=Math.hypot(a.x-s.x,a.z-s.z);if(dist<predatorDist){predator=s;predatorDist=dist;}}
     const fleeing=d<(a.giant?8:15)||!!predator,escapeX=predator&&predatorDist<d?predator.x:P.x,escapeZ=predator&&predatorDist<d?predator.z:P.z;
     if(a.giant){
       // Off-road millipede patch: native rig speed is in unscaled metres. Use a persistent gait phase, as Alameda does.
       const homeDist=Math.hypot(a.x-a.site.x,a.z-a.site.z);if(homeDist>23)a.returning=true;else if(homeDist<12)a.returning=false;const home=!!a.returning;
       let want=scared?Math.atan2(a.x-threat.x,a.z-threat.z):fleeing?Math.atan2(a.x-escapeX,a.z-escapeZ):home?Math.atan2(a.site.x-a.x,a.site.z-a.z):a.phase+Math.sin(t*.23+a.phase)*.8;
       // Steer around nearby millipedes rather than overlapping their segmented bodies.
       if(d<65&&!a.coil){let sx=0,sz=0;for(const other of millis){if(other===a||other.whirl)continue;const dx=a.x-other.x,dz=a.z-other.z,dist=Math.hypot(dx,dz),gap=Math.min(3,Math.max(.35,(a.p.body.length*a.baseScale+other.p.body.length*other.baseScale)*.42));if(dist>1e-5&&dist<gap){const w=1-dist/gap;sx+=dx/dist*w;sz+=dz/dist*w;}}want=Math.atan2(Math.sin(want)+sx*.65,Math.cos(want)+sz*.65);}
       const angle=Math.atan2(Math.sin(want-a.h),Math.cos(want-a.h));
       a.h+=Math.max(-1.5*dt,Math.min(1.5*dt,angle*(1-Math.exp(-2.4*dt))));
       const target=a.coil?0:scared?3.5:fleeing?2.1:.85;
       a.walkV=(a.walkV||0)+(target-(a.walkV||0))*(1-Math.exp(-3.6*dt));
       a.x+=Math.sin(a.h)*a.walkV*dt;a.z+=Math.cos(a.h)*a.walkV*dt;
       const safe=outsideVehicle(P,car,a.x,a.z,a.p.body.length*a.baseScale*.6,ground(a.x,a.z)+.15);
       a.x=safe.x;a.z=safe.z;if(safe.hit&&speed>2&&!a.coil){a.coil=1.8;a.walkV=0;}
       const native=a.walkV/a.baseScale,gait=Math.min(1,native/a.p.moveSpeed.sprint);
       a.gaitPhase=(a.gaitPhase??a.phase)+dt*gait*12;
       a.coilBlend=(a.coilBlend||0)+((a.coil>0?1:0)-(a.coilBlend||0))*(1-Math.exp(-5*dt));
       const h=ground(a.x,a.z),r=a.p.body.length*a.baseScale*.32,fx=Math.sin(a.h),fz=Math.cos(a.h);
       const tilt=groundTilt(ground,a.x,a.z,a.h,r,a.p.body.width*a.baseScale*.45,dt,a.groundTilt||(a.groundTilt={pitch:0,roll:0}));a.pitch=tilt.pitch;
       a.rig.group.position.set(a.x,h+.03,a.z);a.rig.group.rotation.set(a.pitch,a.h,tilt.roll,'YXZ');
       if(d<55&&a.walkV>.1&&!a.coil)for(const j of [-1,0,1])scenery.bendPlants(a.x+fx*r*j,a.z+fz*r*j,Math.max(.3,a.p.body.width*a.baseScale*.55),.45,fx,fz);
       if(d<65){poseAnimal(a.rig,{state:'Walk',blend:0,velocity:native,lateral:0,phase:a.gaitPhase,time:t},a.p,dt);
         // Avoid accumulated joint rotations in the 24-link chain; a gentle travelling wave, plus a deliberate impact coil.
         const {m,bones}=a.rig;
         for(const [j,k] of m.chain.entries()){bones[k].rotation.y=(1-a.coilBlend)*Math.sin(a.gaitPhase*.4-j*.47)*gait*.025+a.coilBlend*.22;bones[k].rotation.x=0;}
         for(const l of m.legs){bones[l.u].rotation.y*=1-a.coilBlend;bones[l.l].rotation.x*=1-a.coilBlend;}
         a.rig.mesh.skeleton.update();
       }
       continue;
     }
     const want=scared?Math.atan2(a.x-threat.x,a.z-threat.z):fleeing?Math.atan2(a.x-escapeX,a.z-escapeZ):a.phase+Math.sin(t*.6+a.phase);
     a.h+=Math.atan2(Math.sin(want-a.h),Math.cos(want-a.h))*Math.min(1,dt*(a.giant?5:9));
     const v=a.coil?0:scared?6.5:fleeing?(a.giant?2.5:7.5):(a.giant?.85:1.8);
     a.x+=Math.sin(a.h)*v*dt;a.z+=Math.cos(a.h)*v*dt;if(!scared&&!fleeing&&Math.hypot(a.x-a.site.x,a.z-a.site.z)>24){a.h=Math.atan2(a.site.x-a.x,a.site.z-a.z);}
     const safe=outsideVehicle(P,car,a.x,a.z,(a.p.body.length+(a.giant?0:a.p.body.tailLength*.4))*a.baseScale*.6,ground(a.x,a.z)+.15);a.x=safe.x;a.z=safe.z;
     if(safe.hit&&speed>2){a.coil=1.8;if(!a.giant){a.h+=Math.PI*.7;a.coil=.25;}}
     a.rig.group.position.set(a.x,ground(a.x,a.z)+.03,a.z);const tilt=groundTilt(ground,a.x,a.z,a.h,a.p.body.length*a.baseScale*.3,a.p.body.width*a.baseScale*.4,dt,a.groundTilt||(a.groundTilt={pitch:0,roll:0}));a.rig.group.rotation.set(tilt.pitch,a.h,tilt.roll,'YXZ');
     if(d<55&&v>.1&&!a.coil)scenery.bendPlants(a.x,a.z,Math.max(.22,a.p.body.width*a.baseScale*.55),.35,Math.sin(a.h),Math.cos(a.h));
     if(d<65||a.whirl)poseAnimal(a.rig,{state:a.coil&&a.giant?'Ragdoll':'Walk',blend:a.coil&&a.giant?1:0,velocity:v,lateral:0,phase:t*(a.giant?18:25)+a.phase,time:t},a.p,dt);
   }
 }};
}