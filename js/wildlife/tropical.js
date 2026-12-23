import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp} from './behavior.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=x=>new THREE.Color('#'+x), cache=new Map();
const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65});
function build(p){
 const {length:L,height:H,width:W,tailLength:T,style}=p.body,coat=C(p.body.coat),light=C(p.body.light),accent=C(p.body.accent),dark=C('201a18'),ivory=C('d0ad81');
 const defs=[],parts=[],legs=[],chain=[],claws=[];
 function bone(name,parent,x,y,z){const i=defs.length;defs.push({name,parent,pos:V(x,y,z)});return i;}
 const root=bone('root',-1,0,0,0), torso=bone('torso',root,0,H*.55,0);
 function add(g,id,c){const a=g.attributes.position,colors=[],idx=[],weights=[];for(let i=0;i<a.count;i++){const cc=typeof c==='function'?c(a.getX(i),a.getY(i),a.getZ(i)):c;colors.push(cc.r,cc.g,cc.b);idx.push(id,0,0,0);weights.push(1,0,0,0);}g.deleteAttribute('uv');g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(idx,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));parts.push(g);}
 function ell(x,y,z,rx,ry,rz,id,c){const g=new THREE.SphereGeometry(1,16,10);g.scale(rx,ry,rz);g.translate(x,y,z);add(g,id,c);}
 function tube(A,B,r0,r1,id,c,n=9){const d=B.clone().sub(A);if(d.length()<1e-7)return;const g=new THREE.CylinderGeometry(r1,r0,d.length(),n,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(...A.clone().lerp(B,.5).toArray());add(g,id,c);}
 function limb(name,par,A,B,D,r,s,phase){const u=bone(name+'_upper',par,...A.toArray()),l=bone(name+'_lower',u,...B.toArray());tube(A,B,r,r*.65,u,coat);ell(...B.toArray(),r*.73,r*.73,r*.73,l,accent);tube(B,D,r*.65,r*.18,l,light);legs.push({u,l,s,phase});return l;}
 function eyes(x,y,z,r,id){for(const s of [-1,1]){ell(s*x,y,z,r,r,r,id,light);ell(s*(x+r*.65),y+r*.1,z+r*.25,r*.48,r*.55,r*.48,id,dark);}}
 if(style==='crab'){
  ell(0,H*.62,-L*.11,W*.36,H*.29,L*.39,torso,coat);ell(0,H*.62,L*.19,W*.30,H*.24,L*.25,torso,light);ell(0,H*.52,-L*.38,W*.23,H*.20,L*.16,torso,accent);
  for(const s of [-1,1]){for(let i=0;i<4;i++){const z=L*(.18-i*.18),A=V(s*W*.27,H*.52,z),B=V(s*W*(.52+i*.035),H*.65,z-L*.08),D=V(s*W*(.64+i*.025),H*.06,z-L*.15);limb('walk_'+s+'_'+i,torso,A,B,D,W*.075,s,i*1.4);}
   const A=V(s*W*.20,H*.58,L*.28),B=V(s*W*.48,H*.44,L*.45),D=V(s*W*.51,H*.32,L*.60),k=limb('claw_'+s,torso,A,B,D,W*.12,s,0);ell(...D.toArray(),W*(s<0?.19:.15),H*.18,L*.17,k,coat);const j=bone('pincer_'+s,k,D.x,D.y,D.z+L*.08);tube(D,V(D.x-s*W*.07,D.y-H*.08,D.z+L*.23),W*.075,W*.012,k,light);tube(V(D.x+s*W*.07,D.y,D.z+L*.03),V(D.x-s*W*.035,D.y-H*.03,D.z+L*.24),W*.065,W*.008,j,light);claws.push({j,s});
   tube(V(s*W*.12,H*.78,L*.34),V(s*W*.18,H*.99,L*.55),W*.014,W*.008,torso,accent);ell(s*W*.18,H*.99,L*.55,W*.035,W*.035,W*.035,torso,dark);for(let i=0;i<2;i++)tube(V(s*W*.11,H*.75,L*.36),V(s*W*(.32+i*.15),H*(.9+i*.12),L*(.78+i*.14)),W*.008,W*.002,torso,light);
  }
  for(let i=0;i<85;i++){const q=i*2.39996,x=Math.sin(q)*W*.29,z=Math.cos(q*.7)*L*.32,y=H*(.79+.08*Math.sin(q));tube(V(x,y,z),V(x*1.14,y+H*.10,z+.012),W*.003,W*.0005,torso,accent,4);}
 }else if(style==='iguana'){
  ell(0,H*.48,-L*.09,W*.48,H*.30,L*.43,torso,coat);ell(0,H*.54,L*.24,W*.32,H*.24,L*.25,torso,coat);const head=bone('head',torso,0,H*.65,L*.36);ell(0,H*.65,L*.43,W*.31,H*.22,L*.23,head,light);ell(0,H*.49,L*.48,W*.19,H*.18,L*.10,head,light);// Species landmarks: defined jaw, throat dewlap, tympanum and subtympanic plate.
  const cheek=light.clone().lerp(coat,.35),edge=accent.clone().lerp(dark,.35);
  for(const s of [-1,1]){
    ell(s*W*.24,H*.65,L*.39,W*.045,H*.065,L*.045,head,edge);
    ell(s*W*.285,H*.56,L*.40,W*.028,H*.092,L*.066,head,cheek);
    ell(s*W*.25,H*.735,L*.48,W*.069,W*.060,W*.065,head,accent);
    ell(s*W*.285,H*.735,L*.48,W*.044,W*.045,W*.048,head,ivory);
    ell(s*W*.316,H*.735,L*.485,W*.019,W*.035,W*.028,head,dark);
    ell(s*W*.18,H*.69,L*.615,W*.024,W*.018,W*.022,head,dark);
    tube(V(s*W*.27,H*.555,L*.36),V(s*W*.25,H*.56,L*.49),W*.007,W*.007,head,edge,5);
    tube(V(s*W*.25,H*.56,L*.49),V(s*W*.15,H*.57,L*.615),W*.007,W*.004,head,edge,5);
  }
  ell(0,H*.38,L*.365,W*.052,H*.20,L*.19,head,light.clone().lerp(accent,.32));
  for(const s of [-1,1])for(let i=0;i<2;i++){const z=L*(i?-.29:.23),A=V(s*W*.29,H*.45,z),B=V(s*W*.60,H*.30,z+L*(i?-.13:.06)),D=V(s*W*.74,H*.055,z+L*.06);const k=limb('leg_'+s+'_'+i,torso,A,B,D,W*.10,s,i*Math.PI+(s>0?Math.PI:0));for(let j=0;j<5;j++){const a=(j-2)*.31,len=W*(.21+.055*(2-Math.abs(j-2))),base=D.clone().add(V(s*W*.022,0,(j-2)*W*.035)),end=base.clone().add(V(s*len*Math.cos(a),-H*.027,len*Math.sin(a)+L*.045));const mid=base.clone().lerp(end,.62);mid.y=H*.039;tube(base,mid,W*.016,W*.010,k,coat,6);tube(mid,end,W*.010,W*.004,k,accent,5);tube(end,end.clone().add(V(s*W*.025,-H*.018,W*.012)),W*.006,W*.001,k,ivory,5);}}
  let A=V(0,H*.44,-L*.42),parent=torso;for(let i=0;i<12;i++){const t=(i+1)/12,B=V(0,H*.44*(1-t)+H*.06*t,-L*.42-T*t),id=bone('tail_'+i,parent,...A.toArray());tube(A,B,W*.28*(1-i/12)**1.2,Math.max(.001,W*.28*(1-t)**1.2),id,i%3===1?accent:coat,12);
   if(i<4){const r=W*.28*(1-i/12)**1.2;for(let j=0;j<3;j++){const q=A.clone().lerp(B,(j+.4)/3);q.y+=r*(1-(j+.4)/36);tube(q,q.clone().add(V(0,H*.09*(1-i/4),-L*.021)),W*.020,W*.001,id,light,5);}}chain.push(id);parent=id;A=B;}
  for(let i=0;i<23;i++){const t=i/22,z=L*(.32-.76*t),y=H*(.73+.06*Math.sin(t*Math.PI));const spine=new THREE.BufferGeometry(),w=W*.027,h=H*.18*(1-t*.7);spine.setAttribute('position',new THREE.Float32BufferAttribute([-w,y,z+L*.019,w,y,z+L*.019,w,y,z-L*.026,-w,y,z-L*.026,0,y+h,z-L*.027],3));spine.setIndex([0,4,1,1,4,2,2,4,3,3,4,0,0,1,2,0,2,3]);spine.computeVertexNormals();add(spine,torso,light.clone().lerp(accent,t*.28));}
  for(let i=0;i<105;i++){const t=i/104,ang=i*2.39996,x=Math.sin(ang)*W*.47,z=L*(t*.72-.36),y=H*.48+Math.cos(ang)*H*.25;ell(x,y,z,W*.024,H*.018,W*.025,torso,i%5===0?light:coat);}
 }else{
  const n=p.body.segments||16,milli=style==='millipede',step=L/n,y=H*.55;let parent=torso;
  for(let i=0;i<n;i++){const z=L*.5-step*(i+.5),id=bone('segment_'+i,parent,0,y,z);chain.push(id);parent=id;if(milli&&i>0){
   // Overlapping cylindrical armor rings, not a chain of separate spherical beads.
   const taper=i===n-1?.78:i===1?.90:1,rx=W*.48*taper,ry=H*.35*taper;
   const profile=[ [.79,-.56],[.91,-.46],[1,-.30],[1,.18],[.98,.36],[.87,.53],[.79,.60] ].map(([r,h])=>new THREE.Vector2(r,h*step));
   const shell=new THREE.LatheGeometry(profile,14).rotateX(Math.PI/2);shell.scale(rx,ry,1);shell.translate(0,y,z);
   add(shell,id,(x,yy,zz)=>coat.clone().lerp(light,Math.max(0,1-Math.abs((zz-z)/step-.29)*7)*.42+.05*Math.sin(i*1.7)**2).multiplyScalar(.86+.18*Math.max(0,(yy-y)/ry)));
   for(const s of [-1,1])ell(s*rx*.94,y+ry*.08,z+step*.10,W*.025,H*.021,step*.075,id,dark);
  }else ell(0,y,z,W*(milli?.39:.48),H*(milli?.30:.35),step*.64,id,milli?coat:i%2?coat:light);
  if(i===0){eyes(W*.24,y+H*.12,z+step*.22,W*(milli?.038:.07),id);for(const s of [-1,1])tube(V(s*W*.2,y,z+step*.3),V(s*W*.75,y+H*.13,z+step*2.1),W*.035,W*.005,id,accent,6);}else for(const s of [-1,1])for(let j=0;j<(milli?2:1);j++){const zz=z+(j-.5)*step*.45,A=V(s*W*.32,y-H*.12,zz),B=V(s*W*(milli?.63:.95),H*.40,zz-step*.2),D=V(s*W*(milli?.65:1.18),H*.025,zz-step*.6);limb('leg_'+i+'_'+s+'_'+j,id,A,B,D,W*(milli?.038:.053),s,i*.67+j*.55+(milli&&s>0?Math.PI:0));}}
 }
 const geo=mergeGeometries(parts,false);parts.forEach(x=>x.dispose());if(!geo)throw Error('Tropical mesh merge failed');geo.computeBoundingBox();geo.computeBoundingSphere();return{geo,defs,legs,chain,claws};
}
function swarm(p){const n=p.body.particleCount||72,positions=[],seeds=[];for(let i=0;i<n;i++){const a=i*2.39996,r=.12+.23*((i*17%73)/73);positions.push(Math.cos(a)*r,.18+.45*((i*23%71)/71),Math.sin(a)*r);seeds.push(i*.371);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('seed',new THREE.Float32BufferAttribute(seeds,1));const mat=new THREE.ShaderMaterial({uniforms:{time:{value:0},scatter:{value:0}},transparent:true,depthWrite:false,vertexShader:`attribute float seed;uniform float time,scatter;varying float vSeed;void main(){vSeed=seed;vec3 p=position;float a=time*(2.0+fract(seed))+seed*8.0;p.xz+=vec2(cos(a),sin(a))*(.12+scatter*.8);p.y+=sin(a*2.1)*.12+scatter*.25;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(8.0/max(.1,-mv.z),1.5,8.0);}`,fragmentShader:`varying float vSeed;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.24)discard;gl_FragColor=vec4(.08,.20+.06*sin(vSeed),.16,.92);}`});const mesh=new THREE.Points(geo,mat),group=new THREE.Group();mesh.frustumCulled=false;group.add(mesh);return{group,mesh,bones:[],horns:[],particle:true};}
export function createTropical(p){if(p.body.style==='flies')return swarm(p);let m=cache.get(JSON.stringify(p.body));if(!m){m=build(p);cache.set(JSON.stringify(p.body),m);}const bones=m.defs.map(d=>{const b=new THREE.Bone();b.name=d.name;return b;});m.defs.forEach((d,i)=>{bones[i].position.copy(d.pos);if(d.parent>=0){bones[i].position.sub(m.defs[d.parent].pos);bones[d.parent].add(bones[i]);}});const mesh=new THREE.SkinnedMesh(m.geo,material),group=new THREE.Group();mesh.add(bones[0]);group.add(mesh);group.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.frustumCulled=false;mesh.castShadow=true;return{group,mesh,bones,m,horns:[]};}
export function poseTropical(r,a,p,dt){if(r.particle){r.mesh.material.uniforms.time.value+=dt;const target=['React','Ragdoll','Alert'].includes(a.state)?1:0;r.mesh.material.uniforms.scatter.value+=(target-r.mesh.material.uniforms.scatter.value)*Math.min(1,dt*6);return;}const {m,bones}=r,w=a.state==='Ragdoll'?a.blend:0,style=p.body.style,spd=clamp(Math.hypot(a.velocity,a.lateral)/p.moveSpeed.sprint,0,1),lim=p.impactPhysics.jointLimitDeg*Math.PI/180;for(const l of m.legs){const q=a.phase+l.phase;const active=Math.sin(q)*spd*.35; bones[l.u].rotation.y=active*(1-w)+Math.sin(a.time*8+l.phase)*w*lim*.5;bones[l.l].rotation.x=Math.max(0,-Math.sin(q))*spd*.4+w*.5;}for(const [i,k] of m.chain.entries()){const wave=Math.sin(a.phase*.45-i*.55)*spd*.14;const hit=style==='millipede'?Math.min(.60,a.time*3)*w:style==='centipede'?Math.sin(a.time*11-i*.5)*w*.65:Math.sin(a.time*8-i*.65)*w*.65;bones[k].rotation.y=clamp(wave*(1-w)+hit,-lim,lim);bones[k].rotation.x=style==='millipede'?w*.13:0;}for(const c of m.claws)bones[c.j].rotation.y=c.s*(.15+Math.sin(a.time*3)*.12);r.mesh.skeleton.update();}
