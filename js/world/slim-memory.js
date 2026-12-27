// Phones only: shrink the finished scene so Alameda fits in an iPhone browser tab. Nothing is removed from view.
//  1. shapes with exactly the same numbers (the same car parked in many places) keep one copy between them
//  2. texture positions are dropped from surfaces that have no texture
//  3. surface directions (normals) are kept in 4 bytes, not 12
import * as THREE from 'three';
const MAPS=['map','normalMap','bumpMap','roughnessMap','metalnessMap','alphaMap','emissiveMap','aoMap','lightMap','displacementMap','clearcoatMap','clearcoatNormalMap','clearcoatRoughnessMap','specularMap','transmissionMap','sheenColorMap','sheenRoughnessMap','iridescenceMap','thicknessMap'];
const plainMat=m=>(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshBasicMaterial)&&!Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')&&!MAPS.some(k=>m[k]);
// a shape that is reshaped later needs its directions back at full size
const redo=THREE.BufferGeometry.prototype.computeVertexNormals;
THREE.BufferGeometry.prototype.computeVertexNormals=function(){if(this.attributes.normal?.slim)this.deleteAttribute('normal');return redo.call(this);};
const sig=a=>{const u=new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2);let x=2166136261,y=5381;for(let i=0;i<u.length;i++){x=Math.imul(x^u[i],16777619);y=(Math.imul(y,33)+u[i])|0;}return x+':'+y;};
const same=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i]&&(a[i]===a[i]||b[i]===b[i]))return false;return true;};
export function slimScene(scene,{skip=[],min=300}={}){
 const users=new Map(),out=new Set(),t0=performance.now();let before=0,after=0;for(const s of skip)s?.traverse?.(o=>out.add(o.geometry));
 scene.traverse(o=>{const g=o.geometry;if(!g||!o.isMesh||o.isSkinnedMesh||out.has(g)||!g.attributes?.position)return;let u=users.get(g);if(!u)users.set(g,u=new Set());for(const m of Array.isArray(o.material)?o.material:[o.material])u.add(m);});
 const ok=a=>a&&a.isBufferAttribute&&!a.isInterleavedBufferAttribute&&!a.isInstancedBufferAttribute&&a.usage===THREE.StaticDrawUsage&&a.array instanceof Float32Array&&a.array.byteLength===a.array.buffer.byteLength;
 const bytes=()=>{const seen=new Set();let n=0;for(const g of users.keys())for(const k in g.attributes){const b=(g.attributes[k].data||g.attributes[k]).array.buffer;if(!seen.has(b)){seen.add(b);n+=b.byteLength;}}return n;};before=bytes();
 const packed=new Map(),dropped=new Set();
 for(const [g,mats] of users){if(g.attributes.position.count<min||Object.keys(g.morphAttributes||{}).length)continue;
  if(ok(g.attributes.uv)&&[...mats].every(m=>m&&plainMat(m))){g.deleteAttribute('uv');dropped.add(g);}
  const n=g.attributes.normal;if(ok(n)&&n.itemSize===3&&!n.normalized){let p=packed.get(n.array);if(!p){const s=n.array,d=new Int8Array(n.count*4);for(let i=0,j=0;j<s.length;i+=4,j+=3){const x=s[j],y=s[j+1],z=s[j+2],l=127/(Math.hypot(x,y,z)||1);d[i]=Math.round(x*l);d[i+1]=Math.round(y*l);d[i+2]=Math.round(z*l);}packed.set(s,p=d);}
   const a=new THREE.BufferAttribute(p,4,true);a.slim=true;g.setAttribute('normal',a);}}
 // one copy of identical numbers. Only the numbers are shared: each shape still has its own place on the graphics chip, so removing one never harms another.
 const byLen=new Map();for(const g of users.keys())for(const k of['position','normal','uv']){const a=g.attributes[k];if(!a||!(ok(a)||a.slim)||a.count<min)continue;const key=k+a.array.length;let l=byLen.get(key);if(!l)byLen.set(key,l=[]);l.push(a);}
 for(const l of byLen.values()){if(l.length<2)continue;const seen=new Map(),done=new Map();for(const a of l){let r=done.get(a.array);if(!r){const h=sig(a.array),c=seen.get(h);if(c&&same(c,a.array))r=c;else{seen.set(h,a.array);r=a.array;}done.set(a.array,r);}a.array=r;}}
 after=bytes();return{beforeMB:Math.round(before/1e6),afterMB:Math.round(after/1e6),shapes:users.size,noUV:dropped.size,ms:Math.round(performance.now()-t0)};
}
