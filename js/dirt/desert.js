// Red sandstone around the basin, following the four terrain studies in DESERT-PLAN.
// The course and its physics heightfield stay in track.js.
import * as T from 'three';
import {noise, HALF, EDGE_X, EDGE_Z} from './track.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const TAU=Math.PI*2;
export function sandstone(scene,track,mobile=false,sharedSurface=null){
  let seed=2156;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const rock=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide,bumpMap:(sharedSurface || terrainMaps()).relief,bumpScale:.36,envMapIntensity:.18});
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

// Fine wind ripples, grit and scattered angular fragments at tyre scale.
// Independent colour and height textures at six metres per tile: compacted gravel, broken crust and mineral flecks.
export function terrainMaps(){
 const N=512,can=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c;};
 const colour=can(),height=can(),cg=colour.getContext('2d'),hg=height.getContext('2d');
 const ci=cg.createImageData(N,N),hi=hg.createImageData(N,N);
 let seed=8971;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const a=x*TAU/N,b=y*TAU/N;
  const bed=Math.sin(5*a+2*b+1.6*Math.sin(3*b))+Math.cos(7*b-2*a+Math.sin(3*a));
  const rip=Math.sin(31*b+3*Math.sin(2*a)+2*Math.cos(4*b));
  const grit=(rand()-.5)*27,crust=13*bed+3*rip+grit;
  const k=(y*N+x)*4,v=Math.max(0,Math.min(255,224+crust*.49)),h=Math.max(0,Math.min(255,128+crust));
  ci.data.set([v,v*.982,v*.954,255],k);hi.data.set([h,h,h,255],k);
 }
 cg.putImageData(ci,0,0);hg.putImageData(hi,0,0);
 for(let i=0;i<5400;i++){
  const x=rand()*N,y=rand()*N,r=.45+rand()**7*3.8,a=rand()*TAU;
  for(const dx of [-N,0,N])for(const dy of [-N,0,N]){
   if(x+dx<-5||x+dx>N+5||y+dy<-5||y+dy>N+5)continue;
   cg.fillStyle=i%3?'rgba(91,71,53,.27)':'rgba(255,245,216,.34)';cg.beginPath();cg.ellipse(x+dx,y+dy,r,r*.62,a,0,TAU);cg.fill();
   hg.fillStyle=i%3?'#b4b4b4':'#555555';hg.beginPath();hg.ellipse(x+dx,y+dy,r,r*.62,a,0,TAU);hg.fill();
  }
 }
 const make=(c,srgb)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;};
 return {albedo:make(colour,true),relief:make(height,false)};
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
    [0xded6be,0x5387bb,0xffedd0,0xc1dbef,0x84543d,4.2,1.23,.48,.43,.21],
    [0xd9b49a,0x7e8da9,0xffd5ac,0xc4c9d8,0x99785c,2.8,1.12,.35,.15,.32],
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
    scene.fog.color.copy(sky.hz.value);scene.fog.near=90;scene.fog.far=1020-dark*480;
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
