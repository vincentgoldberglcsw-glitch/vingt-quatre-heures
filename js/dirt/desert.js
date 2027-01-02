// Red sandstone around the basin, following the four terrain studies in DESERT-PLAN.
// The course and its physics heightfield stay in track.js.
import * as T from 'three';
import {noise, HALF, EDGE_X, EDGE_Z} from './track.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const TAU=Math.PI*2;
export function sandstone(scene,track,mobile=false,sharedSurface=null){
  let seed=2156;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const rock=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide,bumpMap:(sharedSurface || terrainMaps(mobile)).relief,bumpScale:.36,envMapIntensity:.18});
  const strata=[0x8c553c,0xaf7955,0xc18d67,0x986346,0xcd9b73,0x80503d,0xb88762,0x9d6c50].map(c=>new T.Color(c));
  // Slightly dipping sedimentary bands; different heights of the same bed share a colour.
  function outcrop(x,z,rx,rz,h,shape){
    const geo=new T.BufferGeometry(),verts=[],colors=[],indices=[],uv=[],cols=mobile?32:48,rows=mobile?32:56;
    const phase=rand()*TAU,lean=(rand()-.5)*.35;
    for(let j=0;j<=rows;j++){
      const f=j/rows;
      const profile=shape==='spire'?
        .62+Math.exp(-f*4.5)*.84-.21*f+.065*Math.cos(f*12+phase):
        shape==='mesa'?1.18-.17*f-.29*T.MathUtils.smoothstep(f,.10,.34)-.04*T.MathUtils.smoothstep(f,.78,.90):
        shape==='ledge'?1.13-.33*f-.19*T.MathUtils.smoothstep(f,.12,.32)-.15*T.MathUtils.smoothstep(f,.55,.72)+.025*Math.sin(f*22+phase):Math.sqrt(Math.max(0,1-f*f))*1.14;
      const band=1-.055*Math.pow(.5+.5*Math.cos(f*47+phase),5)-.04*Math.pow(.5+.5*Math.cos(f*23+phase),8);
      for(let i=0;i<cols;i++){
        const a=i*TAU/cols,u=Math.cos(a),v=Math.sin(a);
        const crack=1-.19*Math.pow(.5+.5*Math.cos(7*a+phase+f*.65),8)-.085*Math.pow(.5+.5*Math.cos(13*a-phase+f*.9),12);
        const radius=profile*band*(1+.035*Math.sin(a*23+f*8)+.025*Math.sin(f*96+a*4))*(.83+.34*noise(phase+u*2+f,v*2))*crack*Math.sqrt(Math.max(0,1-Math.pow(f,shape==='mesa'?42:14)));
        const X=x+rx*(u*radius+lean*f),Z=z+rz*v*radius;
        const base=track.ground(x,z)-Math.min(3.5,h*.1)+(track.ground(X,Z)-track.ground(x,z))*(1-f);const y=base+h*f+Math.sin(X*.093+phase)*1.1*f+Math.cos(Z*.085)*1.2*f;
        const shade=.65+noise(X*.55,Z*.55+y*.8)*.48+.09*Math.sin(y*3.8+Math.sin(X*.21)*2)+.06*Math.sin(a*41+f*12);
        const bed=(y+Math.sin(X*.032)*1.5+Z*.075+180)*.16,k=Math.floor(bed),t=bed-k;const c=strata[((k%strata.length)+strata.length)%strata.length].clone().lerp(strata[((k+1)%strata.length+strata.length)%strata.length],T.MathUtils.smoothstep(t,.72,1));
        c.multiplyScalar(shade*band**5*(.62+.38*Math.min(1,f*4)));
        verts.push(X,y,Z);colors.push(c.r,c.g,c.b);uv.push((a*rx)/6,y/6);
        if(j<rows){const n=j*cols+i,m=j*cols+(i+1)%cols;indices.push(n,n+cols,m,m,n+cols,m+cols);}
      }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
    return geo;
  }
  for(let i=0;i<13;i++){
    const a=TAU*i/13, x=Math.cos(a)*(EDGE_X+105),z=Math.sin(a)*(EDGE_Z+105),parts=[];
    const tall=i%4!==2, isolated=i%4===0;
    parts.push(outcrop(x,z,51,40,28+rand()*27,tall?'ledge':'dome'));
    if(tall)for(let j=isolated?-1:-2;j<=(isolated?1:2);j++){
      parts.push(outcrop(x-j*17*Math.sin(a),z+j*17*Math.cos(a),11+rand()*14,15+rand()*9,
        (1.12-Math.abs(j)*.16)*(48+rand()*42),j===0&&isolated?'mesa':j===0&&i%2===0?'ledge':'spire'));
    }
    for(let j=-3;j<=3;j++)parts.push(outcrop(x*.91-j*15*Math.sin(a),z*.92+j*15*Math.cos(a),16+rand()*13,15+rand()*13,10+rand()*18,j%2?'ledge':'dome'));
    const m=new T.Mesh(mergeGeometries(parts),rock);m.name='Sandstone rim '+i;scene.add(m);
    parts.forEach(g=>g.dispose());
  }
  return {outcrop,rock,strata};   // the same rock, for the hoodoos beside the course (redrock.js)
}

// Fine windblown sand and a stony hardpan, both six metres to the tile, from repeating value noise.
export function terrainMaps(small=false){
 const N=small?512:1024,can=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c;};
 let seed=8971;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const lattice=n=>{const a=Float32Array.from({length:n*n},rand);return(u,v)=>{const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const p=((j%n)+n)%n*n,q=(((j+1)%n)+n)%n*n,m=((i%n)+n)%n,k=(((i+1)%n)+n)%n;return (a[p+m]*(1-f)+a[p+k]*f)*(1-g)+(a[q+m]*(1-f)+a[q+k]*f)*g;};};
 const L=[5,11,23,47,96,190].map(lattice),sand=can(),relief=can(),hard=can(),sg=sand.getContext('2d'),rg=relief.getContext('2d'),hg=hard.getContext('2d');
 const S=sg.createImageData(N,N),R=rg.createImageData(N,N),H=hg.createImageData(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,k=(y*N+x)*4,a=L[0](u,v),b=L[1](u,v),c=L[2](u,v),d=L[3](u,v),e=L[4](u,v),f=L[5](u,v),g=rand()-.5;
  // Soft, broken wind ripples that fade in and out rather than running corduroy across the whole desert.
  const rip=Math.sin(TAU*(13*v+2*u)+5.2*a+3.1*b)*T.MathUtils.smoothstep(b*.6+a*.4,.46,.72),t=.42*(c-.5)+.34*(d-.5)+.26*(e-.5)+.22*(f-.5);
  const l=214+26*(a-.5)+44*t+7*rip+15*g;S.data.set([l,l*.978,l*.94,255],k);
  const h=128+92*t+15*rip+22*g;R.data.set([h,h,h,255],k);
  const crack=Math.pow(1-Math.abs(2*c-1),16)*.7+Math.pow(1-Math.abs(2*b-1),26)*.6,q=1+.42*(a-.5)+.50*(d-.5)+.38*(f-.5)+.16*g-.30*crack;
  H.data.set([158*q,113*q,82*q,255],k);}
 sg.putImageData(S,0,0);rg.putImageData(R,0,0);hg.putImageData(H,0,0);
 // Angular grit with a lit edge and a shadow: a scatter on the sand, a pavement on the hardpan.
 const chip=(g,x,y,r,col,lit)=>{const n=5+Math.floor(rand()*3),a0=rand()*TAU,q=Array.from({length:n},(_,i)=>{const a=a0+i/n*TAU,s=r*(.62+rand()*.5);return[Math.cos(a)*s,Math.sin(a)*s*.8];});
  for(const dx of[-N,0,N])for(const dy of[-N,0,N]){const X=x+dx,Y=y+dy;if(X<-9||X>N+9||Y<-9||Y>N+9)continue;const path=(ox,oy)=>{g.beginPath();q.forEach((p,i)=>i?g.lineTo(X+p[0]+ox,Y+p[1]+oy):g.moveTo(X+p[0]+ox,Y+p[1]+oy));g.closePath();g.fill();};
   g.fillStyle='rgba(48,28,17,.42)';path(r*.22,r*.30);g.fillStyle=col;path(0,0);if(r>1.6){g.fillStyle=lit;g.beginPath();g.ellipse(X-r*.2,Y-r*.24,r*.42,r*.26,a0,0,TAU);g.fill();}}};
 const m=N/1024,tones=['#8d5c42','#a97655','#74503c','#b98d6a','#96694c','#6b4635'];
 for(let i=0;i<2600;i++)chip(sg,rand()*N,rand()*N,(.6+rand()**8*3.4)*m,i%3?'rgba(120,92,68,.5)':'rgba(236,220,190,.5)','rgba(255,246,226,.25)');
 for(let i=0;i<9000;i++)chip(hg,rand()*N,rand()*N,(.8+rand()**5*8)*m,tones[i%6],'rgba(232,190,150,.30)');
 const make=(c,srgb)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;};
 return {albedo:make(sand,true),relief:make(relief,false),hard:make(hard,true)};
}
// Sand lies in drifts over stony red ground. The course keeps its packed dirt (attribute road = 1).
export function dressGround(mat,tex){
 mat.onBeforeCompile=s=>{s.uniforms.hardMap={value:tex.hard};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float road;attribute float lane;varying float vRoad;varying float vLane;varying vec3 vLand;varying vec3 vUpN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRoad=road;vLane=lane;vLand=position;vUpN=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D hardMap;varying float vRoad;varying float vLane;varying vec3 vLand;varying vec3 vUpN;
float lh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}`)
  .replace('#include <map_fragment>',`vec2 lu=vMapUv;mat2 turn=mat2(.8,.6,-.6,.8);
vec3 fine=texture2D(map,lu).rgb,broad=texture2D(map,turn*lu*.21).rgb;vec3 sandy=vColor*fine*(.45+.85*broad.g);
vec3 stony=mix(texture2D(hardMap,lu).rgb,texture2D(hardMap,turn*lu*.37+.4).rgb,.42)*1.22;
vec2 w=vLand.xz;float drift=.50*ln(w*.034+7.)+.30*ln(w*.11)+.20*ln(w*.52);float grit=ln(w*3.1);
float bare=smoothstep(.40,.53,drift+(grit-.5)*.10)*(1.-vRoad);
float lum=dot(vColor,vec3(.33));stony*=.62+.95*lum;
vec3 land=mix(sandy,stony,bare*.94);
// Tyre tracks: pairs of wandering ruts along the dirt, dark and damp in the bottom with a pale shoulder thrown up beside them.
float roll=ln(w*.021+3.)*5.-2.5,rutted=0.,ridge=0.;
for(int i=0;i<5;i++){float fi=float(i),lineAt=-7.6+fi*3.7+roll*(.35+.28*fi)+1.3*(ln(w*.06+fi*17.)-.5);
 float a=abs(abs(vLane-lineAt)-.82),worn=smoothstep(.34,.78,ln(w*.045+fi*31.))*(.55+.45*ln(w*.9+fi*5.));
 rutted=max(rutted,(1.-smoothstep(.04,.24,a+(grit-.5)*.10))*worn);ridge=max(ridge,(1.-smoothstep(.0,.13,abs(a-.33)))*worn);}
float onDirt=1.-smoothstep(11.5,13.5,abs(vLane));
land*=1.-onDirt*rutted*(.20+.16*grit);land*=1.+onDirt*ridge*.15;
// Cut banks and jump faces: rain rills down the slope and the red beds showing through.
float steep=smoothstep(.10,.42,1.-normalize(vUpN).y);
float rill=ln(vec2((w.x+w.y)*.9,vLand.y*.16))*.6+ln(vec2((w.x-w.y)*2.1+9.,vLand.y*.3))*.4,bed=.5+.5*sin(vLand.y*2.3+2.2*ln(w*.12));
land*=mix(vec3(1.),mix(vec3(.60,.47,.40),vec3(1.14,.98,.88),smoothstep(.30,.68,rill))*(.90+.16*bed),steep*.85);
diffuseColor.rgb*=land;`)
  .replace('#include <color_fragment>','');};
 return mat;
}
export function washTexture(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,512);
  let seed=1127;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const a=x*TAU/512,b=y*TAU/512;
    const ripple=Math.cos(26*b+4*Math.sin(2*a+b)+Math.sin(6*a-3*b));
    const grit=203+rand()*38+11*ripple+8*Math.sin(a+2*b)+8*Math.sin(4*a-3*b);
    pixels.data.set([grit,grit,grit,255],(512*y+x)*4);
  }
  ctx.putImageData(pixels,0,0);
  for(let i=0;i<4800;i++){
    const x=rand()*512,y=rand()*512,r=.35+rand()**6*3;
    ctx.fillStyle='#46231070';ctx.beginPath();ctx.ellipse(x,y,r,r*.73,rand()*3,0,TAU);ctx.fill();
    ctx.fillStyle='#fff4deab';ctx.fillRect(x-r*.6,y-r*.65,r,.7);
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
  return tex;
}

export function desertLight(scene,track,sun,hemi,sky,dir){
  const select=document.getElementById('light');
  const masts=[],metal=new T.MeshStandardMaterial({color:0x51483f,metalness:.42});
  const lamp=new T.MeshStandardMaterial({color:0xeae1cb,emissive:0xffe4b7,emissiveIntensity:0});
  const fallAxis=new T.Vector3(), up=new T.Vector3(0,1,0);
  for(let k=20;k<track.N;k+=45){
    const p=track.S[k],side=k%2?1:-1,o=side*(HALF+5),x=p.x+p.tz*o,z=p.z-p.tx*o;
    const y=track.ground(x,z);
    const g=new T.Group();g.position.set(x,y,z);scene.add(g);const yaw=Math.atan2(-p.tz*side,p.tx*side);
    const mesh=(geo,mat)=>{const m=new T.Mesh(geo,mat);m.castShadow=true;g.add(m);return m;};
    mesh(new T.CylinderGeometry(.11,.17,13,8).translate(0,6.4,0),metal);
    mesh(new T.BoxGeometry(3,1.25,.32).rotateX(.59).rotateY(yaw).translate(0,13,0),metal);
    for(let i=-2;i<=2;i++)mesh(new T.BoxGeometry(.48,1,.12).translate(i*.56,0,.17).rotateX(.59).rotateY(yaw).translate(0,13,0),lamp);
    masts.push({x,y,z,g,t:0,fallen:false,axis:new T.Vector3(),pos:new T.Vector3(x,y+13,z),at:new T.Vector3(p.x,p.y,p.z)});
  }
  const attachCollisions=scenery=>{for(const m of masts){const o=scenery.parkedSolid(m.x,m.z,.42,13);o.onImpact=(P,sp)=>{if(m.fallen)return true;if(sp<1.8)return false;const d=Math.hypot(P.vx,P.vz)||1;m.axis.set(P.vz/d,0,-P.vx/d);m.fallen=true;o.hit=1;P.vx*=.82;P.vz*=.82;return true;};}};
  const beams=Array.from({length:3},()=>{
    const l=new T.SpotLight(0xffebcc,0,52,.93,.78,2);scene.add(l,l.target);return l;
  });
  const presets=[
    [0xecd9b8,0x6ba3d6,0xffdca6,0xc9dcec,0x9a5f3e,4.6,1.12,.48,.37,.07],
    [0xf0ab78,0x6c7199,0xffb679,0xc3b9cf,0x8f5a42,3.0,.98,.33,.13,.24],
    [0x334260,0x080f24,0x98bafd,0x7e96d3,0x424c6e,.45,.58,.1,.6,.09]
  ];
  const blend=new T.Color();let elapsed=0;
  function update(dt,pos){
    elapsed+=dt;
    const phase=select.value==='cycle'?1-Math.cos(TAU*elapsed/180):['day','dusk','night'].indexOf(select.value);
    const i=phase<1?0:1,f=phase-i,A=presets[i],B=presets[i+1];
    const mix=k=>A[k]+(B[k]-A[k])*f;
    const color=(dest,k)=>dest.setHex(A[k]).lerp(blend.setHex(B[k]),f);
    color(sky.hz.value,0);color(sky.zn.value,1);color(sun.color,2);color(hemi.color,3);color(hemi.groundColor,4);
    const dark=T.MathUtils.smoothstep(phase,1,1.95);
    sky.dayk.value=1-dark;sky.night.value=dark;sky.dk.value=dark;sky.cov.value=mix(9);
    scene.fog.color.copy(sky.hz.value);scene.fog.near=90;scene.fog.far=1250-dark*710;
    sun.intensity=mix(5);hemi.intensity=mix(6);scene.environmentIntensity=mix(7);
    dir.set(.5,mix(8),-.45).normalize();
    lamp.emissiveIntensity=dark*4;
    for(const m of masts){if(m.fallen){m.t=Math.min(1.15,m.t+dt);m.g.quaternion.setFromAxisAngle(m.axis,Math.min(Math.PI*.49,m.t*m.t*1.2));m.pos.set(0,13,0).applyQuaternion(m.g.quaternion).add(m.g.position);}m.dist=m.fallen?Infinity:m.at.distanceToSquared(pos);}
    masts.sort((a,b)=>a.dist-b.dist);
    beams.forEach((l,j)=>{
      const m=masts[j];l.position.copy(m.pos);l.target.position.copy(m.at);
      l.intensity=m.fallen?0:dark*3600*(1-T.MathUtils.smoothstep(m.dist,32**2,70**2));
    });
  }
  select.onchange=()=>{elapsed=0;select.blur();};
  update.attachCollisions=attachCollisions;return update;
}
