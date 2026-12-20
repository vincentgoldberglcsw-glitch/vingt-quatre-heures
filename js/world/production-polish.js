// ALAMEDA · Production polish 01. Environment-only materials; no vehicle dependencies.
import * as THREE from 'three';
const root = new URL('../../assets/realms-materials/', import.meta.url);
const assets = Object.create(null);
const names = ['asphalt_weathered.png','asphalt_normal.png','garage_plaster.jpg','concrete.png','realm15_canopy.jpg'];
export async function loadPolishMaterials() {
  await Promise.all(names.map(name => new Promise(resolve => {
    const img = new Image(); let done = false;
    const finish = ok => { if(done) return; done = true; clearTimeout(timer); if(ok) assets[name] = img; resolve(); };
    const timer = setTimeout(() => finish(false), 5000);
    img.onload = () => finish(true); img.onerror = () => finish(false); img.src = new URL(name,root).href;
  })));
}
// Add surface microvariation to the original artwork, leaving authored paint and
// windows intact. On leaf cards preserve the original transparent cutout exactly.
export function detail(g,w,h,name,opacity=.45,tilesX=1,tilesY=1,mask=false) {
  const img=assets[name]; if(!img) return;
  let original;
  if(mask)original=g.getImageData(0,0,w,h);
  g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=opacity;
  for(let y=0;y<tilesY;y++)for(let x=0;x<tilesX;x++)g.drawImage(img,x*w/tilesX,y*h/tilesY,w/tilesX,h/tilesY);
  g.restore();
  if(mask){const blended=g.getImageData(0,0,w,h);for(let i=3;i<blended.data.length;i+=4)blended.data[i]=original.data[i];g.putImageData(blended,0,0);}
}
export function donorMap(name,repeatX,repeatY,anisotropy=4,normal=false){
  if(!assets[name]) return null;
  const t=new THREE.Texture(assets[name]);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(8,anisotropy);t.colorSpace=normal?THREE.NoColorSpace:THREE.SRGBColorSpace;t.needsUpdate=true;return t;
}
// Seamless directional wind ripples. Normal detail instead of subdividing a 40 km plane.
export function bayNormal(anisotropy=4){
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),data=ctx.createImageData(256,256),a=data.data;
  const waves=[[3,2,.75],[7,-3,.33],[12,8,.14],[22,-9,.06],[39,21,.025]];
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    let dx=0,dy=0;for(const [kx,ky,amp] of waves){const phase=(x*kx+y*ky)*Math.PI*2/256+kx*.37;const v=Math.cos(phase)*amp;dx+=v*kx*.15;dy+=v*ky*.15;}
    const l=Math.hypot(dx,dy,1),i=(y*256+x)*4;a[i]=128-dx/l*127;a[i+1]=128+dy/l*127;a[i+2]=128+127/l;a[i+3]=255;
  }ctx.putImageData(data,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(900,900);t.anisotropy=Math.min(8,anisotropy);return t;
}
// Shared sculptural relief for the authored monsters. No geometry or event changes.
const creatureMaps=new Map();
export function creatureRelief(kind='shell'){
  if(creatureMaps.has(kind))return creatureMaps.get(kind);
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256),a=im.data;
  const tau=2*Math.PI;for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const u=x*tau/256,v=y*tau/256;
    const warp=Math.sin(u*3+v*2)*.7+Math.sin(v*5-u*2)*.4;
    const ridges=kind==='shell'?Math.cos(v*12+warp)*Math.cos(u*5+Math.sin(v*3)):Math.sin(u*17+warp)*Math.sin(v*13+Math.sin(u*4));
    const fine=Math.sin(u*47+v*31)*Math.cos(v*39-u*29);
    const k=Math.round(128+42*ridges+13*fine+10*Math.sin(u*3-v*4)),i=(y*256+x)*4;
    a[i]=a[i+1]=a[i+2]=k;a[i+3]=255;
  }g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.NoColorSpace;creatureMaps.set(kind,t);return t;
}
