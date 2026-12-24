import * as THREE from 'three';
// Original Alameda gas station/tanker mushroom cloud, adapted for the desert.
// Immutable geometry is shared across independent events; material, timing and transform stay per cloud.
const geometryCache=new Map();
function sharedGeometry(key,build){if(!geometryCache.has(key))geometryCache.set(key,build());return geometryCache.get(key);}
export function desertCloud(scene){const R=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sst=(v,a,b)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};const TNK={v:new THREE.Vector3()},G={shake:0},boom=new THREE.PointLight(0xffa04c,0,250,2);scene.add(boom);
function tnkCloudBuild(){const lump=(geo,a)=>{const p=geo.attributes.position,nm=geo.attributes.normal,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=Math.sin(x*3.7+y*1.3)*Math.sin(y*4.1-z*2.2)*Math.sin(z*3.3+x*2.9)+.5*Math.sin(x*7.9-z*6.1+y*5.3);
      p.setXYZ(i,x+nm.getX(i)*a*n,y+nm.getY(i)*a*n,z+nm.getZ(i)*a*n);const v=.68+.32*clamp(n*.8+.5,0,1);c.push(v,v,v);}geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return geo;},
    mk=(geo,vc=true)=>{const o=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:vc,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));o.visible=false;o.frustumCulled=false;scene.add(o);return o;};
  const M=TNK.mc={on:0,t:0,c:new THREE.Color(),cs:[0xfff2a8,0xffa030,0xd8461a,0x6a2214,0x2c2826].map(h=>new THREE.Color(h))};
  M.fb=mk(sharedGeometry('fb',()=>lump(new THREE.SphereGeometry(1,28,18),.16)));M.cap=mk(sharedGeometry('cap',()=>lump(new THREE.SphereGeometry(1,28,18),.15)));
  M.roll=mk(sharedGeometry('roll',()=>lump(new THREE.TorusGeometry(1,.5,16,36).rotateX(Math.PI/2),.13)));M.glow=mk(sharedGeometry('glow',()=>lump(new THREE.TorusGeometry(1,.42,12,30).rotateX(Math.PI/2),.12)));
  M.stem=mk(sharedGeometry('stem',()=>lump(new THREE.CylinderGeometry(.7,1,1,18,8,true).translate(0,.5,0),.1)));M.surge=mk(sharedGeometry('surge',()=>lump(new THREE.TorusGeometry(1,.35,10,36).rotateX(Math.PI/2),.2)));
  M.shock=mk(sharedGeometry('shock',()=>new THREE.RingGeometry(.9,1,80).rotateX(-Math.PI/2)),false);M.shock.material.color.setHex(0xfff4dc);M.surge.material.color.setHex(0xb8b2a8);
  M.all=[M.fb,M.cap,M.roll,M.glow,M.stem,M.surge,M.shock];
  /* owner 2026-12-05: more detail - 22 billows rolling round the cap (up the outside, in over the top, down the inside), 10 rising up the stem and 12 in the base surge; as it dies each is carried off on the wind on its own, spreading and thinning */
  const lg=sharedGeometry('billow',()=>lump(new THREE.IcosahedronGeometry(1,3),.2));M.lb=[];for(let k=0;k<44;k++){const o=mk(lg);o.rotation.set(R(0,6.3),R(0,6.3),0);M.lb.push({o,k:k<22?0:k<32?1:2,a:k<22?k/22*6.283+R(-.12,.12):k<32?R(0,6.283):(k-32)/12*6.283+R(-.2,.2),ph:R(0,6.283),f:(k-22)/10,s:R(.75,1.25),sh:R(.2,1)});M.all.push(o);}}
function tnkHeat(m,k){const M=TNK.mc,s=M.cs,f=clamp(k,0,.999)*4,i=Math.floor(f);m.color.copy(s[i]).lerp(s[i+1],f-i);}   // hot yellow > orange > deep red > dark smoke as k goes 0 > 1
function tnkCloud(rdt){const M=TNK.mc,W=M.base??TNK.wat,S=M.sc||1,V=TNK.v;M.t+=rdt*1.7;const u=M.t;if(u>74){tnkCloudOff();return;}
  const D=sst(u,18,60),fo=1-sst(u,28,70),dr=Math.max(0,u-5)*(1.3+1.6*D),x=M.x+Math.cos(M.wd)*dr,z=M.z+Math.sin(M.wd)*dr,   // fades and drifts off with the wind
    H=W+S*(20+120*(1-Math.exp(-u/3.2))+.7*u),rc=S*(14+42*sst(u,.3,9)+.6*u),rw=S*(5+9*sst(u,.4,6)+.12*u);
  const fb=M.fb;fb.visible=u<11;if(fb.visible){fb.position.set(x,H,z);fb.scale.setScalar(Math.min(8+50*sst(u,0,.7),rc*.85));fb.rotation.y=u*.2;tnkHeat(fb.material,.12+.75*sst(u,1,10));fb.material.opacity=1-sst(u,8,11);}
  const cp=M.cap;cp.visible=u>.35;if(cp.visible){cp.position.set(x,H+rc*.12,z);cp.scale.set(rc*(1+.55*D),rc*.62*(1-.4*D),rc*(1+.55*D));cp.rotation.y=u*.05;tnkHeat(cp.material,sst(u,.4,9));cp.material.opacity=.95*sst(u,.35,.9)*fo;}
  const rl=M.roll;rl.visible=u>.5;if(rl.visible){rl.position.set(x,H-rc*.18,z);rl.scale.set(rc*.95*(1+.6*D),rc*.8*(1-.3*D),rc*.95*(1+.6*D));rl.rotation.y=-u*.08;tnkHeat(rl.material,sst(u,.6,10.5));rl.material.opacity=.95*sst(u,.5,1.1)*fo;}
  const gl=M.glow;gl.visible=u>.6&&u<26;if(gl.visible){gl.position.set(x,H-rc*.36,z);gl.scale.set(rc*.72,rc*.55,rc*.72);gl.rotation.y=u*.11;tnkHeat(gl.material,.12+.62*sst(u,2,18));gl.material.opacity=.9*sst(u,.6,1.2)*(1-sst(u,16,26));}   // the hot underside of the cap, glowing longest
  const st=M.stem;st.visible=u>.3&&u<42;if(st.visible){const top=H-rc*.3,ox=x-M.x,oz=z-M.z;st.position.set(M.x,W,M.z);st.scale.set(rw,Math.max(1,top-W),rw);st.rotation.set(oz/(top-W+1),u*.1,-ox/(top-W+1));tnkHeat(st.material,sst(u,.3,7));st.material.opacity=.9*sst(u,.3,.8)*(1-sst(u,14,42));}
  const sg=M.surge;sg.visible=u>.4&&u<46;if(sg.visible){const r=S*(14+130*(1-Math.exp(-u/4)))*(1+.5*D);sg.position.set(M.x,W+r*.12,M.z);sg.scale.set(r,r*.45,r);sg.rotation.y=u*.06;sg.material.opacity=.55*sst(u,.4,1.8)*(1-sst(u,10,46));}   // the base surge rolling out over the water
  const sh=M.shock;sh.visible=u<3;if(sh.visible){sh.position.set(M.x,W+.6,M.z);sh.scale.setScalar(S*(12+320*u));sh.material.opacity=.85*(1-u/3);}
  if(u<9){boom.position.set(x,Math.min(H,W+60),z);boom.distance=250;boom.intensity=Math.max(boom.intensity,5500*(1-sst(u,0,8)));}else if(!M.ld){M.ld=1;boom.distance=140;}   // a strong orange light over the water and sky, dying away
  if(u<4)G.shake=Math.max(G.shake,.35*M.near*(1-u/4));
  for(const L of M.lb){const o=L.o,m=o.material,sh=D*(30+L.sh*70),wx=Math.cos(M.wd)*sh+Math.cos(L.a*3)*D*L.sh*30,wz=Math.sin(M.wd)*sh+Math.sin(L.a*3)*D*L.sh*30;let px,py,pz,sc,op,hk=-1;
    if(L.k===0){const phi=L.ph+u*.32*(1-.7*D),R0=rc*.7*(1+.8*D),rt=rc*.34*(1+.4*D),rr=R0+rt*Math.cos(phi);px=x+Math.cos(L.a)*rr;pz=z+Math.sin(L.a)*rr;py=H-rc*.05+rt*Math.sin(phi)*.75*(1-.4*D);sc=rc*L.s*.36*(1+.5*D);op=u<.5?0:.92*sst(u,.5,1.4)*fo;hk=sst(u,.6,11);}
    else if(L.k===1){const top=H-rc*.3,f=(L.f+u*.025)%1;px=M.x+(x-M.x)*f+Math.cos(L.a)*rw*.55;pz=M.z+(z-M.z)*f+Math.sin(L.a)*rw*.55;py=W+(top-W)*f;sc=rw*L.s*1.05*(1+.8*D);op=.85*sst(u,.4,1)*(1-sst(u,12,44))*Math.min(1,f*6);hk=sst(u,.3,8);}
    else{const r=S*(14+130*(1-Math.exp(-u/4)))*(1+.5*D),b=L.a+u*.02;px=M.x+Math.cos(b)*r;pz=M.z+Math.sin(b)*r;py=W+r*.06;sc=r*.16*L.s*(1+.6*D);op=.5*sst(u,.5,2)*(1-sst(u,10,48));m.color.setHex(0xb8b2a8);}
    o.visible=op>.01;if(!o.visible)continue;o.position.set(px+wx,py+D*L.sh*25,pz+wz);o.scale.set(sc,sc*(L.k===2?.6:.85),sc);if(hk>=0)tnkHeat(m,hk);m.opacity=op;}
}
function tnkCloudOff(){const M=TNK.mc;if(!M)return;M.on=0;for(const o of M.all)o.visible=false;if(!M.ld){M.ld=1;boom.distance=140;}}
return {start(x,y,z,scale=.55){if(!TNK.mc)tnkCloudBuild();const M=TNK.mc;Object.assign(M,{on:1,t:0,ld:0,pa:0,near:1,x,z,base:y,sc:scale,wd:R(0,6.283)});for(const o of M.all)o.visible=false;},tick(dt){boom.intensity*=Math.exp(-dt*2);if(TNK.mc?.on)tnkCloud(dt);},stop(){tnkCloudOff();boom.intensity=0;}};}