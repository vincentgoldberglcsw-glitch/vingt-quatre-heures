// Amanita muscaria candidate — Three.js r165.
// Geometry-only, no external images, no gameplay side effects.
// Base height ~1.0 m at scale 1; scale to 1.5–3 m for giant specimens.
import * as THREE from 'three';

const TAU=Math.PI*2;
const V=(x,y)=>new THREE.Vector2(x,y);
const col=(hex)=>new THREE.Color(hex);
function rng(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296;};}
function surface(points,segments=64){return new THREE.LatheGeometry(points.map(p=>V(...p)),segments);}
function material(color,roughness=.82){return new THREE.MeshStandardMaterial({color,roughness,vertexColors:false});}
function mesh(g,m,parent){const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
function paint(g,fn){const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const color=fn(p.getX(i),p.getY(i),p.getZ(i));c.push(color.r,color.g,color.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));}
const cache=new Map();
function makeParts(lod){
 const n=lod==='low'?32:80;
 // Profile runs from underside centre to outer rim, then over the cap to apex.
 const cap=surface([[0,.68],[.08,.681],[.18,.673],[.32,.666],[.43,.663],[.51,.681],[.545,.712],[.54,.741],[.51,.78],[.46,.836],[.39,.895],[.30,.945],[.20,.978],[.10,.994],[0,1]],n);
 const a=cap.attributes.position;
 for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=Math.hypot(x,z),t=Math.atan2(z,x);
 const ripple=(.008*Math.sin(t*7)+.004*Math.sin(t*13+.9))*Math.pow(r/.55,2);
 a.setXYZ(i,x*(1+.018*Math.sin(t*5)),y+ripple,z*(1+.018*Math.sin(t*5)));}
 cap.computeVertexNormals();
 paint(cap,(x,y,z)=>{let r=Math.hypot(x,z),t=Math.atan2(z,x);let cream=col(0xe5d8b4);
 if(y<.695)return cream.multiplyScalar(.92+.07*Math.sin(t*11+r*40));
 let c=col(0x9c2118).lerp(col(0xe5491d),Math.min(1,r/.55)*.84);
 c.lerp(col(0xf09b43),Math.max(0,(r-.46)/.1)*.26);
 return c.multiplyScalar(1+.045*Math.sin(x*81+z*43)*Math.sin(z*67));});
 const capMat=material(0xffffff,.54);capMat.vertexColors=true;
 const stem=surface([[0,0],[.10,.015],[.13,.045],[.135,.09],[.108,.15],[.079,.25],[.071,.43],[.078,.59],[.10,.69],[0,.7]],n);
 paint(stem,(x,y,z)=>col(0xf3e6cf).lerp(col(0x9c7953),Math.max(0,.19-y)*2.5).multiplyScalar(.93+.07*Math.sin(Math.atan2(z,x)*23+y*18)));
 const stemMat=material(0xffffff,.94);stemMat.vertexColors=true;
 const ring=surface([[.075,.54],[.12,.535],[.175,.51],[.185,.47],[.175,.452],[.15,.48],[.10,.49],[.075,.50]],n);
 const creamMat=material(0xe8dbc2,.95);creamMat.side=THREE.DoubleSide;
 // Combined radial fins, alternating full-length and shorter lamellulae.
 const gp=[],gi=[],count=lod==='low'?64:150;
 for(let j=0;j<count;j++){const t=j*TAU/count,inner=j%3===0?.098:(j%3===1?.21:.32),outer=.51;
 const base=gp.length/3;for(let k=0;k<=8;k++){let u=k/8,r=inner+(outer-inner)*u,ang=t+.012*Math.sin(u*Math.PI),y=.664+.016*Math.pow(u,5),depth=.026*Math.sin(Math.PI*u)**.65;
 gp.push(r*Math.cos(ang),y,r*Math.sin(ang),r*Math.cos(ang),y-depth,r*Math.sin(ang));
 if(k<8){let i=base+k*2;gi.push(i,i+1,i+2,i+1,i+3,i+2);}}}
 const gills=new THREE.BufferGeometry();gills.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));gills.setIndex(gi);gills.computeVertexNormals();
 const gillMat=material(0xe5d5b9,.98);gillMat.side=THREE.DoubleSide;
 const wart=new THREE.IcosahedronGeometry(1,lod==='low'?0:1);
 const w=wart.attributes.position;for(let i=0;i<w.count;i++){let x=w.getX(i),y=w.getY(i),z=w.getZ(i);let f=1+.15*Math.sin(x*11+z*7)*Math.cos(y*13);w.setXYZ(i,x*f,y*f,z*f);}wart.computeVertexNormals();
 const wartMat=material(0xe9dfca,.96);
 return {cap,capMat,stem,stemMat,ring,creamMat,gills,gillMat,wart,wartMat};
}
function parts(lod){if(!cache.has(lod))cache.set(lod,makeParts(lod));return cache.get(lod);}
export function createAmanita({seed=1,height=2,lod='high',maturity=1}={}){
 const p=parts(lod),random=rng(seed),g=new THREE.Group();g.name='Amanita muscaria';
 const stem=mesh(p.stem,p.stemMat,g);mesh(p.ring,p.creamMat,g);
 const capGroup=new THREE.Group();g.add(capGroup);
 const cap=mesh(p.cap,p.capMat,capGroup);mesh(p.gills,p.gillMat,capGroup);
 const count=lod==='low'?36:110,spots=new THREE.InstancedMesh(p.wart,p.wartMat,count);
 const o=new THREE.Object3D();let used=0;
 // Rejection sampling on the cap's radial cross-section; non-overlapping irregular veil remnants.
 const profile=[[0,1],[.1,.994],[.2,.978],[.3,.945],[.39,.895],[.46,.836],[.51,.78],[.54,.741]];
 function top(r){for(let i=1;i<profile.length;i++){const a=profile[i-1],b=profile[i];if(r<=b[0])return a[1]+(b[1]-a[1])*(r-a[0])/(b[0]-a[0]);}return .74;}
 const placed=[];
 for(let attempt=0;attempt<count*15&&used<count;attempt++){
 let r=.51*Math.sqrt(random()),t=TAU*random(),x=r*Math.cos(t),z=r*Math.sin(t),s=.009+random()*.016;
 if(placed.some(q=>Math.hypot(q.x-x,q.z-z)<(q.s+s)*1.05))continue;
 placed.push({x,z,s});let y=top(r);let ripple=(.008*Math.sin(t*7)+.004*Math.sin(t*13+.9))*Math.pow(r/.55,2);
 o.position.set(x*(1+.018*Math.sin(t*5)),y+ripple+.002,z*(1+.018*Math.sin(t*5)));
 let normal=new THREE.Vector3(Math.cos(t)*r*.95,1,Math.sin(t)*r*.95).normalize();
 o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);
 o.rotateY(random()*TAU);o.scale.set(s*(.8+random()*.6),s*(.25+random()*.32),s*(.65+random()*.7));o.updateMatrix();
 spots.setMatrixAt(used,o.matrix);spots.setColorAt(used,col(0xf7e9d0).multiplyScalar(.82+random()*.18));used++;
 }
 spots.count=used;spots.instanceMatrix.needsUpdate=true;spots.castShadow=true;spots.receiveShadow=true;capGroup.add(spots);
 let width=.8+.2*Math.max(0,Math.min(1,maturity));capGroup.scale.set(width,1,width);
 // Grounded stem; subtle individual variation without moving the base.
 g.scale.set(height*(.94+random()*.12),height,height*(.94+random()*.12));
 g.rotation.y=random()*TAU;
 g.userData={species:'Amanita muscaria',height,seed,lod};
 return g;
}
export function createAmanitaColony({seed=1,count=5,minHeight=1.5,maxHeight=3,radius=5,lod='low',ground=()=>0}={}){
 const random=rng(seed),group=new THREE.Group();group.name='Amanita colony';const placed=[];
 for(let i=0;i<count;i++){let x,z,h=minHeight+(maxHeight-minHeight)*random();
 for(let k=0;k<50;k++){let a=random()*TAU,r=radius*Math.sqrt(random());x=Math.cos(a)*r;z=Math.sin(a)*r;if(placed.every(q=>Math.hypot(q.x-x,q.z-z)>.48*(q.h+h)))break;}
 if(placed.some(q=>Math.hypot(q.x-x,q.z-z)<.48*(q.h+h)))continue;
 const o=createAmanita({seed:seed+i*7919,height:h,lod,maturity:.65+random()*.35});o.position.set(x,ground(x,z),z);group.add(o);placed.push({x,z,h});}
 return group;
}
