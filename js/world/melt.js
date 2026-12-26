// Takes a creature that was put together from separate balls, tubes, cones and rings and melts each moving part into one smooth skin (2026-12-26).
// The design, the proportions and the pivots stay exactly as they were; limbs also get a joint that bends in the shader and trails behind the movement.
import * as T from 'three';
import {flesh,skinMat} from './flesh.js';
const CACHE=new Map(),V=new T.Vector3(),W=new T.Vector3(),M4=new T.Matrix4(),Q=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler();
const EMPTY=new T.BufferGeometry();EMPTY.setAttribute('position',new T.Float32BufferAttribute([],3));
function shapes(o,k,soft,cone=[.8,.12]){const g=o.geometry,p=g.parameters||{},out=[],col=o.material.color.getHex(),K=soft(col)??k,at=(x,y,z,m)=>{V.set(x,y,z).applyMatrix4(m);return[V.x,V.y,V.z];};
 const one=(m)=>{if(g.type==='SphereGeometry'){if(p.thetaLength<3||p.phiLength<6)return false;m.decompose(W,Q,S);E.setFromQuaternion(Q);out.push({t:0,c:[W.x,W.y,W.z],r:[p.radius*Math.abs(S.x),p.radius*Math.abs(S.y),p.radius*Math.abs(S.z)],rot:[E.x,E.y,E.z],col,k:K});return true;}
  if(g.type==='CylinderGeometry'||g.type==='ConeGeometry'){const rt=g.type==='ConeGeometry'?p.radius*cone[1]:p.radiusTop,rb=g.type==='ConeGeometry'?p.radius*cone[0]:p.radiusBottom,s=m.getMaxScaleOnAxis();out.push({t:1,a:at(0,-p.height/2,0,m),b:at(0,p.height/2,0,m),ra:rb*s,rb:rt*s,col,k:K});return true;}
  if(g.type==='TorusGeometry'){const n=Math.max(5,Math.ceil(p.arc*3.2)),s=m.getMaxScaleOnAxis();let a=null;for(let i=0;i<=n;i++){const q=i/n*p.arc,b=at(Math.cos(q)*p.radius,Math.sin(q)*p.radius,0,m);if(a)out.push({t:1,a,b,ra:p.tube*s,rb:p.tube*s,col,k:K*.6});a=b;}return true;}
  if(g.type==='TubeGeometry'){const n=12,q=p.path.getPoints(n);for(let i=0;i<n;i++)out.push({t:1,a:at(q[i].x,q[i].y,q[i].z,m),b:at(q[i+1].x,q[i+1].y,q[i+1].z,m),ra:p.radius,rb:p.radius,col,k:.03});return true;}
  return false;};
 o.updateMatrix();if(o.isInstancedMesh){const m=new T.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);one(M4.multiplyMatrices(o.matrix,m).clone());}return out;}return one(o.matrix)?out:null;}
function bendable(o,y0,y1,z0){const mk=()=>{const M=skinMat(o),old=M.onBeforeCompile,b=M.userData.bend={value:new T.Vector4(0,y0,y1,z0)};delete b.toJSON;
  M.onBeforeCompile=s=>{old(s);s.uniforms.uBend=b;s.vertexShader='uniform vec4 uBend;\nfloat bQ(float y){float q=clamp((y-uBend.y)/(uBend.z-uBend.y),0.,1.);return q*q*(3.-2.*q);}\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   float bA=uBend.x*bQ(position.y),bS=sin(bA),bC=cos(bA);objectNormal.yz=vec2(objectNormal.y*bC-objectNormal.z*bS,objectNormal.y*bS+objectNormal.z*bC);`)
   .replace(' vP=position;',` vP=position;{float yM=.5*(uBend.y+uBend.z),bA2=uBend.x*bQ(position.y),s2=sin(bA2),c2=cos(bA2);vec2 q=transformed.yz-vec2(yM,uBend.w);transformed.yz=vec2(yM,uBend.w)+vec2(q.x*c2-q.y*s2,q.x*s2+q.y*c2);}`);};
  const key=M.customProgramCacheKey;M.customProgramCacheKey=()=>key()+'|bend';M.clone=()=>{const n=mk();n.color.copy(M.color);n.fog=M.fog;n.emissive.copy(M.emissive);return n;};return M;};return mk();}
// melt(root,name,{h,k,skin,skip(material),limbs:Map(group -> {y0,y1,z,rest,gain,knee}),soft(colour)->softness})
export function melt(root,name,{h=.06,k=.16,skin={},keep=()=>false,limbs=new Map(),soft=()=>undefined,fine=new Map(),cone}={}){const groups=[],feet=new Set();root.traverse(o=>{if(o.ft)feet.add(o.ft);if(!o.isMesh)groups.push(o);});let n=0;
 for(const g of groups){const L=g.children.filter(o=>o.isMesh&&!keep(o)&&o.material.color&&!o.material.map);if(!L.length)continue;const list=[],used=[];for(const o of L){const s=shapes(o,k,soft,cone);if(s){list.push(...s);used.push(o);}}if(!list.length)continue;
  const key=name+'|'+n++;let geo=CACHE.get(key);if(!geo){geo=flesh(list,{h:fine.get(g)||h,k});CACHE.set(key,geo);}
  const j=limbs.get(g),mat=j?bendable(skin,j.y0,j.y1,j.z||0):skinMat(skin),m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=used[0].frustumCulled;
  if(!j)mat.clone=()=>{const c=skinMat(skin);c.color.copy(mat.color);c.fog=mat.fog;return c;};
  for(const o of used)if(feet.has(o))o.geometry=EMPTY;else g.remove(o);
  if(j){let last=null,t0=0,v=0,a=j.rest||0;const P=j.pivot||g;m.onBeforeRender=()=>{const t=performance.now()/1000,dt=Math.min(.1,t-t0);if(dt<.002)return;t0=t;const r=P.rotation.x;if(last!==null){const w=(r-last)/Math.max(dt,.008);v+=(w-v)*Math.min(1,dt*7);}last=r;
    const goal=j.knee?(j.rest||0)+Math.max(0,-v)*j.gain:(j.rest||0)+T.MathUtils.clamp(-v*j.gain,-.6,.6)+Math.sin(t*1.3+(j.ph||0))*.06;a+=(T.MathUtils.clamp(goal,-1.25,1.25)-a)*Math.min(1,dt*8);const b=m.material.userData.bend;if(b)b.value.x=a;};}
  g.add(m);}
 return root;}
