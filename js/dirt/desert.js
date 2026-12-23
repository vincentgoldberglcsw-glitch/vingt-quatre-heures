// Red sandstone around the basin, following the four terrain studies in DESERT-PLAN.
// The course and its physics heightfield stay in track.js.
import * as T from 'three';
import {noise, HALF, EDGE_X, EDGE_Z} from './track.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const TAU=Math.PI*2;
export function sandstone(scene){
  let seed=2156;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const strataRelief=washTexture(true);strataRelief.repeat.set(2,2);
  const rock=new T.MeshStandardMaterial({vertexColors:true,bumpMap:strataRelief,bumpScale:1.1,roughness:.96,side:T.DoubleSide});
  const strata=[0x743826,0xb95935,0xc46e49,0xa45336,0xe99463,0x984630,0xd28052,0xc16b42].map(c=>new T.Color(c));
  // Slightly dipping sedimentary bands; different heights of the same bed share a colour.
  function outcrop(x,z,rx,rz,h,shape){
    const geo=new T.BufferGeometry(),verts=[],colors=[],uv=[],indices=[],cols=64,rows=65;
    const phase=rand()*TAU,lean=(rand()-.5)*.35;
    for(let j=0;j<=rows;j++){
      const f=j/rows;
      const profile=shape==='spire'?
        .74+Math.exp(-f*7)*.75-.28*f+.08*Math.cos(f*16+phase):
        shape==='ledge'?1.1-Math.floor(f*4)*.145:Math.sqrt(1-f*f)*1.14;
      const band=shape==='dome'?1:1-.055*Math.pow(.5+.5*Math.cos(j*1.43+phase),5);
      for(let i=0;i<cols;i++){
        const a=i*TAU/cols,u=Math.cos(a),v=Math.sin(a);
        const crack=1-.21*Math.pow(.5+.5*Math.cos(7*a+phase),9);
        const erosion=1-.13*Math.pow(.5+.5*Math.cos(11*a+phase+f*1.2),6)+.05*(noise(u*13+phase,v*13+f*5)-.5);
        const radius=profile*band*(1+.035*Math.sin(a*23+f*8)+.025*Math.sin(f*96+a*4))*(.83+.34*noise(phase+u*2+f,v*2))*crack*erosion*(j===rows?0:1);
        const X=x+rx*(u*radius+lean*f),Z=z+rz*v*radius;
        const y=6+h*f+Math.sin(X*.093+phase)*1.7+Math.cos(Z*.085)*1.65;
        const shade=.65+noise(X*.55,Z*.55+y*.8)*.48+.09*Math.sin(y*3.8+Math.sin(X*.21)*2)+.06*Math.sin(a*41+f*12);
        const c=strata[Math.floor((y+Math.sin(X*.065)*2+Z*.12+80)*.51)%strata.length].clone();
        c.multiplyScalar(shade*band**5*(.62+.38*Math.min(1,f*4)));
        verts.push(X,y,Z);colors.push(c.r,c.g,c.b);uv.push((X+Z*.27)/12,y/8);
        if(j<rows){const n=j*cols+i,m=j*cols+(i+1)%cols;indices.push(n,n+cols,m,m,n+cols,m+cols);}
      }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
    return geo;
  }
  for(let i=0;i<13;i++){
    const a=TAU*i/13, x=Math.cos(a)*(EDGE_X+82),z=Math.sin(a)*(EDGE_Z+79),parts=[];
    const tall=i%3!==2;
    parts.push(outcrop(x,z,51,40,28+rand()*27,tall?'ledge':'dome'));
    if(tall)for(let j=-2;j<=2;j++){
      parts.push(outcrop(x-j*17*Math.sin(a),z+j*17*Math.cos(a),11+rand()*14,15+rand()*9,
        (1.2-Math.abs(j)*.19)*(62+rand()*46),'spire'));
    }
    for(let j=-3;j<=3;j++)parts.push(outcrop(x*.95-j*15*Math.sin(a),z*.96+j*15*Math.cos(a),16+rand()*13,15+rand()*13,10+rand()*18,j%2?'ledge':'dome'));
    const m=new T.Mesh(mergeGeometries(parts),rock);m.name='Sandstone rim '+i;scene.add(m);
    parts.forEach(g=>g.dispose());
  }
}

// Fine wind ripples, grit and scattered angular fragments at tyre scale.
export function washTexture(relief=false){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,512);
  let seed=1127;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const a=x*TAU/512,b=y*TAU/512;
    const ripple=Math.cos(26*b+4*Math.sin(2*a+b)+Math.sin(6*a-3*b));
    const patches=noise(x/44,y/44)*16+noise(x/9+10,y/9)*12;
    const grit=(relief?108:186)+rand()*(relief?52:26)+11*ripple+8*Math.sin(a+2*b)+8*Math.sin(4*a-3*b)+patches;
    pixels.data.set([grit,grit,grit,255],(512*y+x)*4);
  }
  ctx.putImageData(pixels,0,0);
  for(let i=0;i<4800;i++){
    const x=rand()*512,y=rand()*512,r=.35+rand()**6*3;
    ctx.fillStyle='#46231070';ctx.beginPath();ctx.ellipse(x,y,r,r*.73,rand()*3,0,TAU);ctx.fill();
    ctx.fillStyle='#fff4deab';ctx.fillRect(x-r*.6,y-r*.65,r,.7);
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=relief?T.NoColorSpace:T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
  return tex;
}

export function desertLight(scene,track,sun,hemi,sky,dir){
  const select=document.getElementById('light');
  const masts=[],metal=new T.MeshStandardMaterial({color:0x51483f,metalness:.42});
  const lamp=new T.MeshStandardMaterial({color:0xeae1cb,emissive:0xffe4b7,emissiveIntensity:0});
  const poles=[],panels=[];
  for(let k=20;k<track.N;k+=45){
    const p=track.S[k],side=k%2?1:-1,o=side*(HALF+5),x=p.x+p.tz*o,z=p.z-p.tx*o;
    const y=track.ground(x,z);
    poles.push(new T.CylinderGeometry(.11,.17,13,8).translate(x,y+6.4,z));
    const yaw=Math.atan2(-p.tz*side,p.tx*side);
    poles.push(new T.BoxGeometry(3,1.25,.32).rotateX(.59).rotateY(yaw).translate(x,y+13,z));
    for(let i=-2;i<=2;i++)panels.push(new T.BoxGeometry(.48,1,.12).translate(i*.56,0,.17).rotateX(.59).rotateY(yaw).translate(x,y+13,z));
    masts.push({pos:new T.Vector3(x,y+13,z),at:new T.Vector3(p.x,p.y,p.z)});
  }
  scene.add(new T.Mesh(mergeGeometries(poles),metal),new T.Mesh(mergeGeometries(panels),lamp));
  const beams=Array.from({length:3},()=>{
    const l=new T.SpotLight(0xffebcc,0,52,.93,.78,2);scene.add(l,l.target);return l;
  });
  const presets=[
    [0xded6be,0x5387bb,0xffedd0,0xc1dbef,0x84543d,4.2,1.23,.48,.43,.21],
    [0xff9a5f,0x554875,0xffac64,0xd9a6b9,0x935041,2.95,1.05,.32,.12,.36],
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
    for(const m of masts)m.dist=m.at.distanceToSquared(pos);
    masts.sort((a,b)=>a.dist-b.dist);
    beams.forEach((l,j)=>{
      const m=masts[j];l.position.copy(m.pos);l.target.position.copy(m.at);
      l.intensity=dark*3600*(1-T.MathUtils.smoothstep(m.dist,32**2,70**2));
    });
  }
  select.onchange=()=>{elapsed=0;select.blur();};
  return update;
}
