// Close red rock beside the course, from the owner's terrain kit (docs/dylan-off-road, 20 Dec 2026):
// hoodoo clusters on rubble with junipers, and slickrock domes to drive over. The rim cliffs stay in desert.js.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rubble} from './rocks.js';
import {noise, HALF, PIT, CLIFF, MYSTERY, EDGE_X, EDGE_Z, DOMES} from './track.js';

const TAU=Math.PI*2, BEDS=[0x8c553c,0xaf7955,0xc18d67,0x986346,0xcd9b73,0x80503d,0xb88762].map(c=>new T.Color(c));
export function makeRedRock(scene,track,scenery,kit,sites=[],mobile=false,keep=[]){
 let seed=7723;const rand=()=>(seed=seed*16807%2147483647)/2147483647,ground=track.ground,c=new T.Color();
 const rock=kit.rock,skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,envMapIntensity:.18}),leaf=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.2,side:T.DoubleSide});
 const bed=(y,shade)=>{const b=y*.9+40,k=Math.floor(b),t=T.MathUtils.smoothstep(b-k,.7,1);return c.copy(BEDS[k%BEDS.length]).lerp(BEDS[(k+1)%BEDS.length],t).multiplyScalar(shade);};
 // One pinnacle: the rim cliffs' own bedded rock at hoodoo scale, roughened where the soft beds have weathered back.
 function pinnacle(x,z,r,h,shape='spire'){const g=kit.outcrop(x,z,r,r*(.8+rand()*.35),h,shape),q=g.attributes.position,col=g.attributes.color,ph=rand()*TAU;
  for(let i=0;i<q.count;i++){const y=q.getY(i),dx=q.getX(i)-x,dz=q.getZ(i)-z,a=Math.atan2(dz,dx),soft=Math.pow(.5+.5*Math.sin(y*2.3+ph+.5*Math.sin(a*2)),4),fine=Math.pow(.5+.5*Math.sin(y*7.1+ph),6),k=1-.17*soft-.05*fine+.10*(noise(a*2.6+ph,y*1.3)-.5);
   q.setX(i,x+dx*k);q.setZ(i,z+dz*k);const v=(1-.30*soft-.16*fine)*(.86+.22*noise(a*5+ph,y*3));col.setXYZ(i,col.getX(i)*v,col.getY(i)*v*.93,col.getZ(i)*v*.86);}
  g.computeVertexNormals();return g;}
 function slab(x,z,s){const g=new T.IcosahedronGeometry(1,1);g.deleteAttribute('uv');g.scale(s*(.8+rand()*.7),s*(.35+rand()*.35),s*(.7+rand()*.5));g.rotateY(rand()*TAU);g.rotateX((rand()-.5)*.4);g.computeVertexNormals();
  const y=ground(x,z)+s*.12,q=g.attributes.position,k=[],u=[];for(let i=0;i<q.count;i++)u.push(q.getX(i)*.4,q.getY(i)*.4);g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.translate(x,y,z);for(let i=0;i<q.count;i++){bed(q.getY(i),.62+.16*rand());k.push(c.r,c.g,c.b);}g.setAttribute('color',new T.Float32BufferAttribute(k,3));return g;}
 // Juniper: a twisted trunk under dense, dark, irregular tufts.
 function juniper(x,z,s){const out=[],y=ground(x,z)-.1,tone=(g,hex,v)=>{const q=g.attributes.position,k=[];for(let i=0;i<q.count;i++){c.setHex(hex).multiplyScalar(v+.35*rand());k.push(c.r,c.g,c.b);}g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.deleteAttribute('uv');return g;};
  const tr=new T.CylinderGeometry(.09*s,.2*s,1.1*s,6).toNonIndexed();tr.rotateZ((rand()-.5)*.5);tr.translate(x,y+.5*s,z);out.push(tone(tr,0x6b5240,.7));
  for(let i=0;i<(mobile?7:15);i++){const a=rand()*TAU,d=rand()*.85*s,t=new T.IcosahedronGeometry((.24+rand()*.24)*s,1),q=t.attributes.position;for(let n=0;n<q.count;n++){const v=.72+.56*noise(q.getX(n)*7+i*9,q.getZ(n)*7+q.getY(n)*5);q.setXYZ(n,q.getX(n)*v,q.getY(n)*v*.85,q.getZ(n)*v);}t.computeVertexNormals();t.translate(x+Math.cos(a)*d,y+(.55+rand()*1.0)*s,z+Math.sin(a)*d);out.push(tone(t,0x3d4a30,.5));}
  return out;}
 const clear=(x,z,r)=>keep.every(k=>Math.hypot(x-k.x,z-k.z)>k.r+r)&&Math.hypot(x/EDGE_X,z/EDGE_Z)<.86&&track.dist(x,z)>HALF+r+1&&Math.hypot(x-PIT.x,z-PIT.z)>PIT.R+r+8&&Math.hypot(x-CLIFF.x,z-CLIFF.z)>48+r&&Math.hypot(x-MYSTERY.x,z-MYSTERY.z)>MYSTERY.radius+r+10&&!(Math.abs(x+12)<96&&z>98&&z<190)&&scenery.free(x,z,r)&&DOMES.every(d=>Math.hypot(x-d.x,z-d.z)>d.r+r)&&sites.every(s=>Math.hypot(x-s.x,z-s.z)>(s.type==='cemetery'?55:r+5));
 const clusters=[];
 for(let tries=0;tries<900&&clusters.length<(mobile?5:9);tries++){
  const s=track.S[Math.floor(rand()*track.N)],side=rand()<.5?-1:1,o=HALF+11+rand()*13,x=s.x+s.tz*o*side,z=s.z-s.tx*o*side;
  if(!clear(x,z,8.5)||clusters.some(q=>Math.hypot(q.x-x,q.z-z)<62))continue;
  const parts=[],n=5+Math.floor(rand()*3);
  for(let i=0;i<n;i++){const a=i/n*TAU+rand()*.6,d=i?2.6+rand()*2.0:0,r=i===0?2.9+rand()*.8:i<3?1.6+rand()*.5:1.0+rand()*.6,h=i===0?8+rand()*3:i<3?6.5+rand()*4.5:3+rand()*3,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;parts.push(pinnacle(X,Z,r,h,i%2?'spire':'mesa').toNonIndexed());scenery.parkedSolid(X,Z,r*1.1,h);}
  for(let i=0;i<(mobile?7:16);i++){const a=rand()*TAU,d=4+rand()*5,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(track.dist(X,Z)>HALF+2)parts.push(slab(X,Z,.25+rand()*rand()*1.1));}
  parts.push(rubble(clusters.length+80,mobile?14:42,i=>{const a=i*2.39996,d=2.5+3.6*Math.sqrt(rand());return [x+Math.cos(a)*d,z+Math.sin(a)*d];},ground,.35,1.5,true));   // the fallen blocks they stand on
  const m=new T.Mesh(mergeGeometries(parts),rock);m.name='Hoodoo cluster';m.castShadow=m.receiveShadow=true;scene.add(m);parts.forEach(g=>g.dispose());
  const green=[];for(let i=0;i<3;i++){const a=rand()*TAU,d=6+rand()*2.2,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(track.dist(X,Z)>HALF+2)green.push(...juniper(X,Z,.8+rand()*.7));}
  if(green.length){const g=new T.Mesh(mergeGeometries(green),leaf);g.castShadow=true;scene.add(g);green.forEach(q=>q.dispose());}
  clusters.push({x,z});}
 // Slickrock: the hump itself is in the height grid (track.js), so wheels ride it exactly; this is its swirled, cross-bedded skin.
 for(const d of DOMES){const rings=mobile?22:44,seg=mobile?40:80,p=[],k=[],ix=[];
  for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){const a=i/seg*TAU,edge=.86+.2*noise(Math.cos(a)*2+d.x,Math.sin(a)*2+d.z),r=j/rings*d.r*edge,x=d.x+Math.cos(a)*r,z=d.z+Math.sin(a)*r,y=ground(x,z),f=j/rings;
   p.push(x,y+.07-.32*T.MathUtils.smoothstep(f,.93,1),z);
   const swirl=y*1.5+2.6*noise(x*.11,z*.11)+.7*noise(x*.5,z*.5)+.4*Math.sin(x*.24+z*.17),b=.5+.5*Math.sin(swirl*TAU*.8);c.copy(BEDS[3]).lerp(BEDS[2],.75*b).multiplyScalar((.72+.2*noise(x*1.9,z*1.9))*(1-.22*Math.pow(1-b,8)));k.push(c.r,c.g,c.b);
   if(j<rings&&i<seg){const n=j*(seg+1)+i,m=n+seg+1;ix.push(n,n+1,m,n+1,m+1,m);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,skin);m.name='Slickrock dome';m.receiveShadow=true;scene.add(m);sites.push({x:d.x,z:d.z,label:'SLICKROCK',type:'jump'});}
 return {clusters,domes:DOMES};
}
