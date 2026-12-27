// The hill's giant millipedes and the snakes in their burrows.
// Millipedes: every plate follows the exact path its head took, so the body slinks round its own curves. Run one over and it bursts.
// Snakes: nothing to see but a dark hole in a rocky mound, until you come close.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {HALF, JUMPS,PIT} from './track.js';
import {boulder, rockMaterial} from './rocks.js';

const TAU=Math.PI*2, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), R=(a,b)=>a+Math.random()*(b-a), sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
const paint=(g,f)=>{const p=g.attributes.position,C=[],c=new T.Color();for(let i=0;i<p.count;i++){f(c,p.getX(i),p.getY(i),p.getZ(i));C.push(c.r,c.g,c.b);}g.setAttribute('color',new T.Float32BufferAttribute(C,3));if(g.attributes.uv)g.deleteAttribute('uv');return g.index?g.toNonIndexed():g;};

export function makeMillipedes(scene,track,{ground,puff,squish,mobile=false}){
 const SEG=mobile?26:36,GAP=.19,spots=[];
 // four on the first climb, a few more spread round the course, all beside the driving line rather than carpeting it
 const j=JUMPS[0],k0=Math.floor(j.f*track.N);for(let i=0;i<4;i++){const s=track.S[(k0-Math.round((j.run-4)*(1-i/4)/track.ds)+track.N*2)%track.N],o=(i%2?1:-1)*(HALF-2.5+i*1.2);spots.push([s.x+s.tz*o,s.z-s.tx*o]);}
 for(let i=0;i<(mobile?3:6);i++){const s=track.S[Math.floor(((.16+i*.147)%1)*track.N)],o=(i%2?1:-1)*(HALF+1.5+i%3);spots.push([s.x+s.tz*o,s.z-s.tx*o]);}
 const n=spots.length,shell=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.34,clearcoat:.75,clearcoatRoughness:.25,envMapIntensity:.9}),hornM=new T.MeshStandardMaterial({vertexColors:true,roughness:.5});
 // one ring: a domed, polished back plate with a raised rear lip and a paler belly
 const ring=new T.SphereGeometry(1,20,14);{const p=ring.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const lip=Math.exp(-(((z+.45)/.22)**2)),r=Math.hypot(x,y)||1,w=Math.pow(1-Math.pow(Math.abs(z),5),.5)/Math.sqrt(Math.max(.02,1-z*z));x*=Math.min(3,w)*(1+.11*lip);y*=Math.min(3,w)*(1+.11*lip)*(y<0?.62:.92);p.setXYZ(i,x*.29,y*.29,z*.155);}ring.computeVertexNormals();}
 const plate=paint(ring,(c,x,y,z)=>{const lip=Math.exp(-(((z+.07)/.035)**2)),belly=sm(.0,-.13,y);c.setHex(0x1d1210).lerp(new T.Color(0x5a2414),.55*lip+.18*Math.abs(Math.sin(x*22))).lerp(new T.Color(0xb0683a),belly*.75);});
 const legG=paint(mergeGeometries([(()=>{const g=new T.CylinderGeometry(.021,.028,.20,5);g.translate(0,.10,0);g.rotateZ(-1.15);return g;})(),(()=>{const g=new T.CylinderGeometry(.007,.021,.26,5);g.translate(0,-.13,0);g.rotateZ(.30);g.translate(.182,.082,0);return g;})()]),(c,x)=>c.setHex(0x8a3f1f).lerp(new T.Color(0xe0a05c),sm(.14,.28,x)));
 const plates=new T.InstancedMesh(plate,shell,n*SEG),legs=new T.InstancedMesh(legG,hornM,n*SEG*4);for(const m of[plates,legs]){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);}
 const headG=mergeGeometries([paint((()=>{const g=new T.SphereGeometry(.25,20,14);g.scale(1.02,.82,.95);return g;})(),(c,x,y,z)=>c.setHex(0x2a1712).lerp(new T.Color(0x7a3a20),sm(.05,.24,z))),
  ...[-1,1].flatMap(s=>[paint(new T.SphereGeometry(.045,10,8).translate(s*.15,.10,.15),c=>c.setHex(0x050505)),paint((()=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3([V(s*.09,.08,.2),V(s*.20,.20,.38),V(s*.34,.14,.60),V(s*.40,-.02,.70)]),12,.018,6);return g;})(),c=>c.setHex(0xa85a30)),paint((()=>{const g=new T.ConeGeometry(.035,.15,6);g.rotateX(1.9);g.rotateY(-s*.5);g.translate(s*.08,-.08,.25);return g;})(),c=>c.setHex(0x3a1a10))])]);
 const gooMat=new T.MeshPhysicalMaterial({color:0x4f9a12,emissive:0x1d5a02,emissiveIntensity:.40,roughness:.10,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide}),drops=[],pools=[];
 const dropG=new T.SphereGeometry(1,8,6);
 const list=spots.map(([x,z],i)=>{const head=new T.Mesh(headG,shell);head.castShadow=true;scene.add(head);const a={x,z,x0:x,z0:z,h:R(0,TAU),turn:R(0,9),size:i<4?R(1.15,1.5):R(.85,1.25),v:0,trail:[],head,i,dead:0,flat:new Float32Array(SEG),gait:R(0,9)};
  for(let k=0;k<SEG*3+8;k++)a.trail.push([x-Math.sin(a.h)*k*.075*a.size,z-Math.cos(a.h)*k*.075*a.size]);return a;});
 const M=new T.Matrix4(),Q=new T.Quaternion(),S=V(),P3=V(),fwd=V(),up=V(),right=V(),B=new T.Matrix4(),L=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0);
 // A wet, rounded puddle: swollen in the middle, thin at the rim, with fat lobes where it ran.
 function pool(x,z,r){const N=44,K=4,v=[],ix=[],ph=R(0,9),ph2=R(0,9);for(let k=0;k<=K;k++)for(let i=0;i<N;i++){const a=i/N*TAU,lobe=.80+.13*Math.sin(a*2+ph)+.10*Math.sin(a*3+ph2)+.07*Math.sin(a*5+ph*2),f=k/K,q=r*lobe*f,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;v.push(X,ground(X,Z)+.018+.075*Math.min(1,r)*Math.sqrt(Math.max(0,1-f*f)),Z);}
  for(let k=0;k<K;k++)for(let i=0;i<N;i++){const a=k*N+i,b=k*N+(i+1)%N;ix.push(a,b,a+N,b,b+N,a+N);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,gooMat);m.receiveShadow=true;scene.add(m);pools.push(m);if(pools.length>46){const o=pools.shift();scene.remove(o);o.geometry.dispose();}}
 function splat(x,y,z,vx,vz,n){for(let i=0;i<n;i++){const m=new T.Mesh(dropG,gooMat),r=R(.04,.16),a=R(0,TAU),v=R(1,5.5);m.scale.setScalar(r);m.position.set(x,y,z);scene.add(m);drops.push({m,r,vx:vx*.35+Math.cos(a)*v,vy:R(2,7),vz:vz*.35+Math.sin(a)*v});}while(drops.length>150){const d=drops.shift();scene.remove(d.m);}}
 let clock=0;
 function tick(dt,P,car,on){clock+=dt;const speed=Math.hypot(P.vx,P.vz),fx=Math.sin(P.h),fz=Math.cos(P.h),hw=(car?.collisionWidth||1.1)+.15,hl=(car?.collisionHalf||2.3);
  for(const a of list){const far=Math.hypot(a.x-P.x,a.z-P.z);if(far>95&&a.placed)continue;a.placed=true;
   if(!a.dead){ // an unhurried wander: long, lazy curves, turning for home when it strays
    a.v+=((.42+.16*Math.sin(clock*.31+a.turn))*a.size-a.v)*(1-Math.exp(-dt*1.2));const home=Math.hypot(a.x-a.x0,a.z-a.z0),back=Math.atan2(a.x0-a.x,a.z0-a.z)-a.h;
    a.h+=dt*(.34*Math.sin(clock*.38+a.turn)+.26*Math.sin(clock*.83+a.turn*2.1)+sm(9,17,home)*.9*Math.sin(back));
    a.x+=Math.sin(a.h)*a.v*dt;a.z+=Math.cos(a.h)*a.v*dt;const t=a.trail[0];if(Math.hypot(a.x-t[0],a.z-t[1])>.07*a.size){a.trail.unshift([a.x,a.z]);a.trail.length=SEG*3+8;}
    a.gait+=dt*a.v*7/a.size;}
   else a.dead+=dt;
   // walk back along the trail, one plate every GAP
   let q=0,px=a.x,pz=a.z,left=0;const need=GAP*a.size;let hit=-1;
   for(let k=0;k<SEG;k++){const id=a.i*SEG+k;let d=k?need:.16*a.size;while(q<a.trail.length-1){const t=a.trail[q],l=Math.hypot(t[0]-px,t[1]-pz);if(l>=d){const u=d/l;px+=(t[0]-px)*u;pz+=(t[1]-pz)*u;d=0;break;}d-=l;px=t[0];pz=t[1];q++;}
    const t=a.trail[Math.max(0,q-2)],b=a.trail[Math.min(a.trail.length-1,q+2)];fwd.set(t[0]-b[0],0,t[1]-b[1]);if(fwd.lengthSq()<1e-6)fwd.set(Math.sin(a.h),0,Math.cos(a.h));fwd.normalize();
    const e=.35,y=ground(px,pz);up.set(ground(px-e,pz)-ground(px+e,pz),2*e,ground(px,pz-e)-ground(px,pz+e)).normalize();fwd.addScaledVector(up,-fwd.dot(up)).normalize();right.crossVectors(up,fwd);
    const f=a.flat[k]=a.dead?Math.min(1,a.flat[k]+Math.max(0,a.dead-Math.abs(k-a.at)*.018)*dt*14):0,taper=a.size*(k>SEG-7?.55+.45*(SEG-1-k)/6:k<2?.92:1);
    B.makeBasis(right,up,fwd);Q.setFromRotationMatrix(B);const lift=.26*taper*(1-f*.84)+(a.dead?0:.012*Math.sin(a.gait*2-k*.6));P3.set(px,y,pz).addScaledVector(up,lift);
    S.set(taper*(1+f*.62),taper*(1-f*.86),a.size*(1+f*.3));plates.setMatrixAt(id,M.compose(P3,Q,S));
    for(let l=0;l<4;l++){const s=l&1?1:-1,z=(l>1?.045:-.045)*a.size,w=Math.sin(a.gait*2.2-k*.55-(l>1?.4:0)+(s>0?.35:0)),c=1-f;
     L.makeRotationFromEuler(new T.Euler(0,w*.42*c,(Math.max(0,Math.cos(a.gait*2.2-k*.55))*.22)*c+f*.9));if(s<0)L.premultiply(new T.Matrix4().makeRotationY(Math.PI));L.setPosition(s*.17*taper,-.10*taper*(1-f),z);L.scale(S.setScalar(taper));legs.setMatrixAt(id*4+l,M.compose(P3,Q,S.set(1,1-f*.75,1)).multiply(L));}
    if(!a.dead&&on&&far<14){const dx=px-P.x,dz=pz-P.z,al=dx*fx+dz*fz,ac=dx*fz-dz*fx;if(Math.abs(al)<hl&&Math.abs(ac)<hw&&P.y-y<.7&&speed>1.2)hit=k;}
    if(!k){a.head.position.copy(P3).addScaledVector(fwd,.16*a.size*(1-f));a.head.quaternion.copy(Q).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),a.dead?0:.22*Math.sin(clock*1.3+a.turn)));a.head.scale.set(a.size*(1+f*.5),a.size*(1-f*.85),a.size);if(f)a.head.position.y=y+.06;}
    if(hit===k&&!a.dead){a.pend=[px,y,pz];}
   }
   if(hit>=0&&!a.dead){a.dead=1e-3;a.at=hit;const[x,y,z]=a.pend;splat(x,y+.25,z,P.vx,P.vz,mobile?18:42);for(let i=0;i<12;i++)puff?.(x+R(-.4,.4),y+.3,z+R(-.4,.4),R(-3,3),R(-3,3),R(.6,1.3),R(.35,.8),.75,i%2?0x8fe02a:0x5fae12);
     for(let k=0;k<SEG;k+=4){const t=a.trail[Math.min(a.trail.length-1,k*3)];pool(t[0]+R(-.2,.2),t[1]+R(-.2,.2),R(.45,1.05)*a.size);}squish?.(x,z);}
   // it doesn't come back until you are well away
   if(a.dead>18&&far>60){a.dead=0;a.flat.fill(0);a.x=a.x0;a.z=a.z0;a.trail=a.trail.map((_,k)=>[a.x-Math.sin(a.h)*k*.075*a.size,a.z-Math.cos(a.h)*k*.075*a.size]);}
  }
  plates.instanceMatrix.needsUpdate=legs.instanceMatrix.needsUpdate=true;
  for(let i=drops.length-1;i>=0;i--){const d=drops[i],p=d.m.position;d.vy-=17*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;if(p.y<ground(p.x,p.z)+.03){if(d.r>.09)pool(p.x,p.z,d.r*R(2,3.4));scene.remove(d.m);drops.splice(i,1);}}
 }
 return {tick,list};
}

export function makeBurrows(scene,track,scenery,{ground,puff,bump,say,swarm,mobile=false,sites=[]}){
 const snakes=[],rockM=rockMaterial(),black=new T.MeshBasicMaterial({color:0x040302,side:T.DoubleSide});
 const N=mobile?44:72,SD=mobile?10:16,LEN=17;
 const skin=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.42,clearcoat:.35,clearcoatRoughness:.4,envMapIntensity:.6});
 for(const [i,f] of [.10,.235,.47,.655,.86].entries()){
  let at=null;for(let q=0;q<140&&!at;q++){const s=track.S[(Math.floor(f*track.N)+q*2)%track.N],side=(q+i)%2?1:-1,o=side*(HALF+7.5+q%5),x=s.x+s.tz*o,z=s.z-s.tx*o;const fl=q<100?1.3:2.4,g0=ground(x,z);if(Math.hypot(x-PIT.x,z-PIT.z)<PIT.R+16||![4,8,11].every(k=>Math.abs(ground(x-s.tz*side*k,z+s.tx*side*k)-g0)<fl))continue;   // on the level, so the snake lies along the ground
   if(track.dist(x,z)>HALF+6&&scenery.free(x,z,4.5)&&sites.every(p=>Math.hypot(p.x-x,p.z-z)>(p.radius||8)+5))at={x,z,yaw:Math.atan2(-s.tz*side,s.tx*side),s};}
  if(!at)continue;
  // the hill: heaped rock with a mouth facing the course
  const fx=Math.sin(at.yaw),fz=Math.cos(at.yaw),rx=fz,rz=-fx,parts=[],put=(a,b,y,sx,sy,sz,seed,ry=0)=>{const g=boulder(seed,{detail:mobile?4:7,planes:10});g.scale(sx,sy,sz);g.rotateY(at.yaw+ry);const X=at.x+rx*a+fx*b,Z=at.z+rz*a+fz*b;g.computeBoundingSphere();g.translate(X,ground(X,Z)+y,Z);parts.push(g);home.push([X,ground(X,Z)+y,Z]);},home=[],mo={},hits=[];
  put(0,-3.2,.8,4.2,3.0,3.0,120+i);put(-2.5,-.3,.5,1.7,2.3,2.2,130+i);put(2.5,-.4,.5,1.8,2.1,2.3,140+i);put(0,-.5,2.75,2.9,.95,2.0,150+i);put(-3.6,-2.2,.2,2.1,1.5,2.4,160+i,.6);put(3.7,-2.4,.2,2.2,1.6,2.2,170+i,-.5);for(let k=0;k<7;k++)put(R(-4,4),R(.8,2.4),.05,R(.3,.7),R(.25,.5),R(.3,.7),180+k);
  const mound=new T.Mesh(mergeGeometries(parts),rockM);mound.castShadow=mound.receiveShadow=true;scene.add(mound);Object.assign(mo,{mound,parts,home,hits,dead:0,bits:[]});
  const hole=new T.Mesh(new T.CircleGeometry(1.35,28),black);hole.scale.set(1,1.05,1);hole.position.set(at.x-fx*.35,ground(at.x,at.z)+1.05,at.z-fz*.35);hole.rotation.y=at.yaw;scene.add(hole);
  for(const[a,b,r]of[[0,-3,3.4],[-2.7,-.6,1.5],[2.7,-.6,1.5]]){const o=scenery.parkedSolid(at.x+rx*a+fx*b,at.z+rz*a+fz*b,r,4);if(o){hits.push(o);o.onImpact=(P,sp,ns)=>{if(mo.dead||ns<3.5)return mo.dead;shatter(mo,P,sp);return true;};}}mo.hole=hole;mo.x=at.x;mo.z=at.z;
  // body: diamonds down the back, pale belly
  const pos=new Float32Array((N+1)*(SD+1)*3),cols=[],ix=[],c=new T.Color(),pal=[[0x7a5a34,0x2b1c10,0xd8bd84],[0x6c6a3a,0x1f2413,0xd6cf92],[0x8a4a2c,0x2a120b,0xe0b98a]][i%3].map(h=>new T.Color(h));
  for(let a=0;a<=N;a++)for(let b=0;b<=SD;b++){const w=b/SD*2-1,u=a/N*34,d=Math.abs((u%2+2)%2-1)+Math.abs(w)*2.1,belly=sm(.72,.86,Math.abs(w)),scale=.86+.22*((a*7+b*3)%2);c.copy(pal[0]).lerp(pal[1],d<.92?.92:d<1.12?-.0:0);if(d>=.92&&d<1.14)c.copy(pal[2]);c.multiplyScalar(scale).lerp(pal[2],belly);cols.push(c.r,c.g,c.b);if(a<N&&b<SD){const n=a*(SD+1)+b;ix.push(n,n+SD+1,n+1,n+1,n+SD+1,n+SD+2);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(ix);const body=new T.Mesh(g,skin);body.frustumCulled=false;body.castShadow=true;scene.add(body);
  // head: broad jaw, brow ridges, slit eyes, open mouth with fangs
  const head=new T.Group(),skull=new T.SphereGeometry(1,28,20);{const p=skull.attributes.position;for(let k=0;k<p.count;k++){let x=p.getX(k),y=p.getY(k),z=p.getZ(k);const w=.62+.42*Math.exp(-(((z+.25)/.5)**2))-.26*sm(.2,1,z);y=y>0?y*(.44+.10*Math.exp(-(((z-.1)/.35)**2))):y*.16;p.setXYZ(k,x*w,y,z*1.25);}skull.computeVertexNormals();}
  const top=new T.Mesh(paint(skull,(q,x,y,z)=>{q.copy(pal[0]).lerp(pal[1],.55*Math.max(0,Math.sin(z*5+Math.abs(x)*6))).lerp(pal[2],y<-.02?.8:0);}),skin);top.castShadow=true;head.add(top);
  const jaw=new T.Group(),jg=new T.SphereGeometry(1,22,12);jg.scale(.66,.17,1.08);const jm=new T.Mesh(paint(jg,(q,x,y)=>q.copy(pal[2]).lerp(new T.Color(0x9a2f2a),y>.02?.9:0)),skin);jm.position.set(0,-.06,.92);jaw.position.set(0,-.10,-.85);jaw.add(jm);head.add(jaw);
  const palate=new T.Mesh(new T.SphereGeometry(1,16,8).scale(.52,.06,.95),new T.MeshStandardMaterial({color:0xa83a35,roughness:.4}));palate.position.set(0,-.13,.1);head.add(palate);
  const gold=new T.MeshPhysicalMaterial({color:0xf0b52c,emissive:0x6a3c00,emissiveIntensity:.5,roughness:.15,clearcoat:1}),ink=new T.MeshBasicMaterial({color:0x050505}),bone=new T.MeshStandardMaterial({color:0xf2ead2,roughness:.3}),red=new T.MeshStandardMaterial({color:0x8a1420,roughness:.4});
  for(const s of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(.15,16,12),gold);e.position.set(s*.50,.27,.42);head.add(e);const sl=new T.Mesh(new T.SphereGeometry(.10,10,8).scale(.28,1.15,.7),ink);sl.position.set(s*.615,.29,.46);head.add(sl);const b=new T.Mesh(new T.SphereGeometry(1,12,8).scale(.2,.09,.32),top.material);b.geometry=paint(b.geometry,q=>q.copy(pal[1]));b.position.set(s*.46,.41,.38);b.rotation.z=-s*.35;head.add(b);const fg=new T.ConeGeometry(.055,.5,8);fg.rotateX(Math.PI-.25);const f1=new T.Mesh(fg,bone);f1.position.set(s*.26,-.33,.86);head.add(f1);}
  const tongue=new T.Group();{const m=new T.Mesh(new T.CylinderGeometry(.028,.04,.9,6).rotateX(Math.PI/2),red);m.position.z=.45;tongue.add(m);for(const s of[-1,1]){const t=new T.Mesh(new T.ConeGeometry(.022,.42,5).rotateX(Math.PI/2),red);t.position.set(s*.07,0,1.06);t.rotation.y=s*.34;tongue.add(t);}}tongue.position.set(0,-.12,.7);head.add(tongue);
  head.scale.setScalar(.78);head.visible=body.visible=false;scene.add(head);
  sites.push({x:at.x,z:at.z,label:'SNAKE',type:'creature'});
  snakes.push({mo,at,fx,fz,rx,rz,y:ground(at.x,at.z),body,head,jaw,tongue,e:0,state:'hide',t:0,cool:0,phase:i*2,aim:0,big:1+.12*(i%3)});
 }
 // owner 2026-12-27: the mound is only heaped rock. Hit it and the pieces it was built from fly apart, roll and settle; the snake bolts, and the insects under it come out
 function shatter(mo,P,sp){mo.dead=1;mo.mound.visible=mo.hole.visible=false;for(const o of mo.hits)o.hit=1;P.vx*=.62;P.vz*=.62;bump?.(.8);const l=Math.hypot(P.vx,P.vz)||1;
  mo.parts.forEach((g,i)=>{const[X,Y,Z]=mo.home[i],q=g.clone();q.translate(-X,-Y,-Z);q.computeBoundingBox();const m=new T.Mesh(q,rockM);m.position.set(X,Y,Z);m.castShadow=m.receiveShadow=true;scene.add(m);const b=q.boundingBox,r=Math.min(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)*.42,k=1/(.6+r*.55),ox=X-P.x,oz=Z-P.z,ol=Math.hypot(ox,oz)||1;mo.bits.push({m,r,vx:(P.vx*.75+ox/ol*R(2,5))*k+R(-1,1),vz:(P.vz*.75+oz/ol*R(2,5))*k+R(-1,1),vy:R(3,7)*k+Math.min(4,sp*.12),wx:R(-3,3)*k,wz:R(-3,3)*k,t:0});});
  for(let i=0;i<34;i++)puff?.(mo.x+R(-3,3),ground(mo.x,mo.z)+R(.3,2.5),mo.z+R(-3,3),P.vx*.2+R(-3,3),P.vz*.2+R(-3,3),R(1,3.5),R(1,2.2),.6,0xb98a66);swarm?.(mo.x,mo.z);}
 function rubble(mo,dt){for(const b of mo.bits){if(b.done)continue;b.t+=dt;const q=b.m.position;b.vy-=17*dt;q.x+=b.vx*dt;q.y+=b.vy*dt;q.z+=b.vz*dt;b.m.rotation.x+=b.wx*dt;b.m.rotation.z+=b.wz*dt;const y=ground(q.x,q.z)+b.r*.7;if(q.y<y){q.y=y;if(b.vy<-3)puff?.(q.x,y-b.r*.6,q.z,0,0,.8,b.r*.8,.5,0xb98a66);b.vy=b.vy<-2.5?-b.vy*.24:0;const f=Math.exp(-dt*2.6);b.vx*=f;b.vz*=f;b.wx=b.wx*f+b.vz/Math.max(.5,b.r)*(1-f);b.wz=b.wz*f-b.vx/Math.max(.5,b.r)*(1-f);if(Math.hypot(b.vx,b.vz)<.25&&b.vy===0||b.t>9)b.done=1;}}}
 const p=V(),tg=V(),nn=V(),bb=V(),pts=Array.from({length:N+1},()=>V()),UP=V(0,1,0);
 function tick(dt,P,on,t){for(const s of snakes){const dx=P.x-s.at.x,dz=P.z-s.at.z,d=Math.hypot(dx,dz),front=dx*s.fx+dz*s.fz;s.cool-=dt;s.t+=dt;if(s.mo.dead){rubble(s.mo,dt);if(s.state!=='hide'&&s.state!=='back'){s.state='back';s.t=0;}}
   if(s.state==='hide'){if(on&&!s.mo.dead&&s.cool<=0&&front>1&&d<17){s.state='burst';s.t=0;s.body.visible=s.head.visible=true;s.aim=Math.max(-1,Math.min(1,(dx*s.rx+dz*s.rz)/Math.max(4,front)));bump?.(.0);say?.('SNAKE!');for(let i=0;i<22;i++)puff?.(s.at.x+s.fx*R(0,1.5)+R(-1,1),s.y+R(.2,1.6),s.at.z+s.fz*R(0,1.5)+R(-1,1),s.fx*R(1,7)+R(-2,2),s.fz*R(1,7)+R(-2,2),R(1,2.2),R(.7,1.5),.5,0xb98a66);}else continue;}
   const out=s.state==='burst'?Math.min(1,s.t/.55):s.state==='sway'?1:Math.max(0,1-s.t/2.4);s.e=out*out*(3-2*out);
   if(s.state==='burst'&&s.t>.55){s.state='sway';s.t=0;}else if(s.state==='sway'&&(s.t>7||d>34)){s.state='back';s.t=0;}else if(s.state==='back'&&s.t>2.4){s.state='hide';s.cool=14;s.body.visible=s.head.visible=false;continue;}
   const want=Math.max(-1.1,Math.min(1.1,(dx*s.rx+dz*s.rz)/Math.max(3,front)));s.aim+=(want-s.aim)*(1-Math.exp(-dt*2.6));
   const beat=s.state==='sway'?Math.max(0,Math.sin(s.t*2.1-1.2))**10:s.state==='burst'?Math.sin(out*Math.PI)*.9:0,reach=(6.2+2.7*beat)*s.big*s.e,rear=(2.9-1.5*beat)*s.big*s.e;
   // centre line: out of the hole, along the ground in moving bends, then up into the raised neck
   for(let k=0;k<=N;k++){const u=k/N,a=-1.6+(reach+1.6)*(u<.62?u/.62*.9:.9+.1*Math.sin((u-.62)/.38*Math.PI*.5)+(u-.62)*.10),neck=sm(.55,.95,u),wave=(1-neck*.75)*sm(0,.25,u)*1.05*Math.sin(u*9.5-t*2.6+s.phase)+neck*.45*Math.sin(t*1.7+s.phase),side=s.aim*Math.max(0,a)*.75+wave*s.e;
    const X=s.at.x+s.fx*a+s.rx*side,Z=s.at.z+s.fz*a+s.rz*side,base=u<.12?s.y+.75*(1-u/.12):0;pts[k].set(X,Math.max(ground(X,Z)+.36*s.big,base)+rear*Math.pow(neck,1.8)*(1+.06*Math.sin(t*2.2)),Z);}
   const arr=s.body.geometry.attributes.position.array;
   for(let k=0;k<=N;k++){const u=k/N;tg.subVectors(pts[Math.min(N,k+1)],pts[Math.max(0,k-1)]).normalize();bb.crossVectors(UP,tg);if(bb.lengthSq()<1e-4)bb.set(1,0,0);bb.normalize();nn.crossVectors(tg,bb);const r=.44*s.big*(1-.34*sm(.78,.96,u))*(1+.05*Math.sin(u*30-t*2));for(let b=0;b<=SD;b++){const w=b/SD*TAU-Math.PI,n=(k*(SD+1)+b)*3,cs=Math.cos(w),sn=Math.sin(w);arr[n]=pts[k].x+(nn.x*cs*.86+bb.x*sn)*r;arr[n+1]=pts[k].y+(nn.y*cs*.86+bb.y*sn)*r;arr[n+2]=pts[k].z+(nn.z*cs*.86+bb.z*sn)*r;}}
   s.body.geometry.attributes.position.needsUpdate=true;s.body.geometry.computeVertexNormals();
   const h=pts[N];s.head.position.copy(h);p.set(P.x,P.y+1.1,P.z);if(s.state==='back')p.copy(h).addScaledVector(tg,5);s.head.up.set(0,1,0);s.head.lookAt(p);s.head.scale.setScalar(.8*s.big);s.head.translateZ(.55);
   const gape=.18+.75*beat+(s.state==='burst'?.5:0);s.jaw.rotation.x=gape;s.head.rotateX(-gape*.28);s.tongue.scale.z=beat>.2?.2:.5+.5*Math.max(0,Math.sin(t*9+s.phase));s.tongue.rotation.x=.25*Math.sin(t*23);
   if(on&&s.state!=='back'){const hx=s.head.position.x-P.x,hz=s.head.position.z-P.z,l=Math.hypot(hx,hz);if(l<2.9&&beat>.35&&!s.bit){s.bit=true;P.vx-=hx/l*5;P.vz-=hz/l*5;bump?.(.45);say?.('BITTEN!');}if(beat<.1)s.bit=false;
    // drive into the body and it recoils into the hole
    if(s.state==='sway'&&s.t>.6)for(let k=8;k<N*.6;k+=5)if(Math.hypot(pts[k].x-P.x,pts[k].z-P.z)<1.5&&Math.hypot(P.vx,P.vz)>5){P.vx*=.8;P.vz*=.8;bump?.(.35);s.state='back';s.t=0;break;}}
  }}
 return {tick,snakes};
}
