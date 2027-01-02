import {weatherSign,SIGN_FONT} from './weathered.js';
import {makeSparks} from './sparks.js';
import {boulder, rockMaterial} from './rocks.js';
import {createDesertGrass} from './desert-grass.js';
// Dylan's Off Road Track, stage 2: the desert round the loop, after the owner's storyboard: saguaros, barrel cacti and scrub,
// boulders and rock walls, red-brown ranges, the start/finish truss, sponsor boards, tyre walls, the scorpion on its rocks and a
// crowd by the finish. Everything repeated is instanced, in tiles so that what is behind the camera is not drawn.
import * as THREE from 'three';
import {createGantryDamage} from './gantry-damage.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {limbGeo, trunkGeo, join} from '../people.js';
import {groundTilt} from '../wildlife/contact.js';
import {sweepContact,reboundContact} from './swept-contact.mjs';
import {timberTex} from '../world/trackside-common.js';
import {HALF, PIT, PIT_JUMP, TENT_K, noise, EDGE_X, EDGE_Z, mysteryReserve} from './track.js';
const smallScreenTouch=typeof matchMedia!=='undefined'&&matchMedia('(pointer: coarse)').matches;

export function makeScenery(scene, T, {sunDir, haze, onHit, looseStones = []}) {
  const ground = T.ground, V3 = THREE.Vector3, COL = new THREE.Color();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a), pick = a => a[rnd() * a.length | 0];
  const at = k => T.S[((k % T.N) + T.N) % T.N];
  const side = (k, o) => { const s = at(k); return {x: s.x + s.tz * o, z: s.z - s.tx * o, ry: Math.atan2(s.tx, s.tz)}; };   // o: + is left of travel
  const std = o => new THREE.MeshStandardMaterial({roughness: .9, envMapIntensity: .35, ...o});
  // Share the existing period timber finish across perimeter and sponsor supports.
  const supportGrain=timberTex('#806141'); supportGrain.anisotropy=4;
  const supportWood=std({map:supportGrain,roughness:1});

  // ---------- instancing in tiles ----------
  const dummy = new THREE.Object3D();
  // Small plants retain their roots; nearby contact bends only the touched instances.
  const plantGrid = new Map(), pressedPlants = new Set(), plantCell=4;
  const filmHiddenPlants = new Map(), filmBarrels = [];   // hidden plant -> its own transform
  const plantKey=(x,z)=>Math.floor(x/plantCell)+','+Math.floor(z/plantCell);
  function registerPlants(items){for(const p of items){p.restRx=p.rx||0;p.restRz=p.rz||0;p.restSy=p.sy||1;p.contactR=p.contactR??.35*p.s;const k=plantKey(p.x,p.z);if(!plantGrid.has(k))plantGrid.set(k,[]);plantGrid.get(k).push(p);}}
  function bendPlants(x,z,r,force,dx=0,dz=0){const n=Math.ceil((r+1.2)/plantCell),gx=Math.floor(x/plantCell),gz=Math.floor(z/plantCell);
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const list=plantGrid.get((gx+i)+','+(gz+j));if(!list)continue;
      for(const p of list){const px=p.x-x,pz=p.z-z,d=Math.hypot(px,pz),reach=r+p.contactR;if(d>=reach)continue;
        const press=force*(1-d/reach);if(press<.05||press<(p.press||0)*.8)continue;
        if(!pressedPlants.has(p)&&pressedPlants.size>=180)continue;
        const len=Math.hypot(px,pz),v=Math.hypot(dx,dz),nx=len>.05?px/len:v>.01?dx/v:1,nz=len>.05?pz/len:v>.01?dz/v:0;
        p.press=Math.max(p.press||0,press);p.bendX=nx;p.bendZ=nz;pressedPlants.add(p);
      }
    }
  }
  function recoverPlants(dt){const changed=new Set();for(const p of pressedPlants){p.press*=Math.exp(-Math.min(dt,.1)*1.65);const a=p.press*1.12,c=Math.cos(p.ry),s=Math.sin(p.ry);
      p.rx=p.restRx+(p.bendX*s+p.bendZ*c)*a;p.rz=p.restRz-(p.bendX*c-p.bendZ*s)*a;p.sy=p.restSy*(1-p.press*.38);
      if(p.press<.015){p.rx=p.restRx;p.rz=p.restRz;p.sy=p.restSy;p.press=0;pressedPlants.delete(p);}
      p.mesh.setMatrixAt(p.i,matrixOf(p));changed.add(p.mesh);
    }for(const m of changed)m.instanceMatrix.needsUpdate=true;
  }
  const matrixOf = p => { dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0, 'YXZ'); const s = p.s || 1; dummy.scale.set(s * (p.sx || 1), s * (p.sy || 1), s * (p.sz || 1)); dummy.updateMatrix(); return dummy.matrix; };
  // Only hide small vegetation whose bounding sphere crosses a camera-to-bird sightline.
  // Original instance transforms are restored when either film ends; no scenery reseeding.
  function restoreVultureView(){
    const changed=new Set();
    for(const [p,m] of filmHiddenPlants){p.mesh.setMatrixAt(p.i,m);changed.add(p.mesh);}
    filmHiddenPlants.clear();for(const m of changed)m.instanceMatrix.needsUpdate=true;
  }
  function clearVultureView(ridge,dir){
    restoreVultureView();
    const side=new V3(dir.z,0,-dir.x),center=new V3(),delta=new V3(),point=new V3(),mat=new THREE.Matrix4();
    const origins=[[-8.7,.23,.68],[-8.3,.58,.53],[-4,.4,.65],[-1.5,.58,.72]].map(([d,s,y])=>new V3(ridge.x,ridge.y+y,ridge.z).addScaledVector(dir,d).addScaledVector(side,s));
    const ends=[-1.16,0,1.16].flatMap(s=>[.15,.65,1.25].map(y=>new V3(ridge.x,ridge.y+y,ridge.z).addScaledVector(side,s)));
    const rays=origins.flatMap(a=>ends.map(b=>({a,v:b.clone().sub(a)})));
    const changed=new Set();
    // The low lens sits inside the slope behind the perch, so anything growing on that slope would hang in the sky.
    const slope=p=>(p.x-ridge.x)*dir.x+(p.z-ridge.z)*dir.z<-.5;
    for(const list of [...plantGrid.values(),filmBarrels])for(const p of list){
      if(!p.mesh||Math.hypot(p.x-ridge.x,p.z-ridge.z)>(slope(p)?18:14))continue;
      const g=p.mesh.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)continue;
      p.mesh.getMatrixAt(p.i,mat);
      center.copy(g.boundingSphere.center).applyMatrix4(mat);
      const r=g.boundingSphere.radius*mat.getMaxScaleOnAxis()+.12;
      const hit=slope(p)||rays.some(({a,v})=>{const t=delta.copy(center).sub(a).dot(v)/Math.max(1e-8,v.lengthSq());point.copy(a).addScaledVector(v,Math.max(0,Math.min(1,t)));return center.distanceToSquared(point)<r*r;});
      if(hit){filmHiddenPlants.set(p,mat.clone());mat.makeScale(0,0,0);mat.setPosition(p.x,p.y,p.z);p.mesh.setMatrixAt(p.i,mat);changed.add(p.mesh);}
    }
    for(const m of changed)m.instanceMatrix.needsUpdate=true;
    return filmHiddenPlants.size;
  }
  function scatter(geo, mat, items, {cast = false, cell = 120, reactive = false} = {}) {
    const tiles = new Map();
    for (const p of items) { const k = Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell); if (!tiles.has(k)) tiles.set(k, []); tiles.get(k).push(p); }
    for (const list of tiles.values()) {
      const m = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((p, i) => { m.setMatrixAt(i, matrixOf(p)); if (p.c !== undefined) m.setColorAt(i, COL.set(p.c)); p.mesh = m; p.i = i; });
      m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); m.boundingSphere.radius += 12; scene.add(m);
    }
    if(reactive)registerPlants(items);
  }

  // ---------- what can be bumped into ----------
  const GRID = 8, solid = new Map(), loose = [];
  const key = (x, z) => Math.floor(x / GRID) * 1000 + Math.floor(z / GRID);
  const addSolid = o => { const k = key(o.x, o.z); if (!solid.has(k)) solid.set(k, []); solid.get(k).push(o); return o; };
  const wall = (x, z, r, top = 3) => addSolid({x, z, r, top: ground(x, z) + top});
  // knocked things: parts are {x,y,z,rx,ry,rz,...} instances (or whole objects) that fly and come to rest
  const openGround = (x, z, r) => { const gx=Math.floor(x/GRID),gz=Math.floor(z/GRID);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of solid.get((gx+i)*1000+gz+j)||[])if(Math.hypot(o.x-x,o.z-z)<r+o.r)return false;return true; };
  const knock = (x, z, r, top, parts, drag = .93) => { const o = addSolid({x, z, r, top: ground(x, z) + top, parts, drag, hit: 0}); return o; };

  // is this spot clear of the dirt, the mound and the crowd?
  const crowdSpot = (x, z) => x > -75 && x < 40 && z > 120 && z < 140;
  const tentAt = (() => { const s = at(TENT_K), o = HALF + 8; return {x: s.x + s.tz * o, z: s.z - s.tx * o}; })();
  const paddockAxis=at(TENT_K);
  const tentSpot=(x,z)=>{const dx=x-tentAt.x,dz=z-tentAt.z,along=dx*paddockAxis.tx+dz*paddockAxis.tz,across=dx*paddockAxis.tz-dz*paddockAxis.tx;return Math.hypot(dx,dz)<10||(along>-28&&along<56&&across>-5&&across<51);};
  const runOff = (x, z) => [[-132, 56, 30], [-196, 68, 30], [-150, 138, 32], [-110, 140, 22]].some(([a, b, r]) => Math.hypot(x - a, z - b) < r);   // room to overshoot after the jump and round the bends into the start straight
  const pitApproach=(x,z)=>Math.abs(x-PIT_JUMP.x)<12&&z>-57&&z<6;
  const clear = (x, z, m) => !mysteryReserve(x,z) && !pitApproach(x,z) && !runOff(x, z) && T.dist(x, z) > HALF + m && Math.hypot(x - PIT.x, z - PIT.z) > PIT.R + 6 && !crowdSpot(x, z) && !tentSpot(x, z);

  // The perimeter power network is inside the physical limit so the vehicle can strike its poles.
  const poles=[],spray=makeSparks(scene,ground,smallScreenTouch?420:1100);
  const poleMat=supportWood,metal=std({color:0x777970,metalness:.4,roughness:.85}),insulator=std({color:0x6e482e}),wireMat=new THREE.LineBasicMaterial({color:0x463b32});
  const Npole=44;
  for(let i=0;i<Npole;i++){
    const a=i/Npole*Math.PI*2,x=(EDGE_X-6)*Math.cos(a),z=(EDGE_Z-6)*Math.sin(a),y=ground(x,z),g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
    const equipped=i%5===0,heading=Math.atan2(-Math.sin(a),Math.cos(a)),width=equipped?2.6:0;
    const add=(geo,mat,x,y,z,parent=g)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;};
    for(const u of equipped?[-width/2,width/2]:[0]){add(new THREE.CylinderGeometry(.13,.23,8.5,9),poleMat,u,4.25,0);add(new THREE.BoxGeometry(.32,.19,.33),metal,u,1.3,0);}
    add(new THREE.BoxGeometry(equipped?4.0:3.3,.18,.25),poleMat,0,8.04,0);
    for(const u of [-1.3,0,1.3])for(let j=0;j<3;j++)add(new THREE.CylinderGeometry(.13-j*.016,.15-j*.016,.09,10),insulator,u,8.18+j*.10,0);
    let tr=null;
    if(equipped){
      for(const h of [2.7,5.0,6.8,7.45])add(new THREE.BoxGeometry(2.9,.15,.18),metal,0,h,0);
      for(const side of [-1,1]){const A=new V3(side*1.3,1.55,0),B=new V3(-side*1.3,4.9,0),d=B.clone().sub(A);const m=add(new THREE.CylinderGeometry(.035,.035,d.length(),7),metal,...A.clone().lerp(B,.5).toArray());m.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());}
      tr=new THREE.Group();tr.position.set(0,5.58,0);g.add(tr);
      add(new THREE.BoxGeometry(1.54,1.07,.94),metal,0,0,0,tr);for(let j=0;j<13;j++)add(new THREE.BoxGeometry(.046,.96,.24),metal,-.68+j*.113,0,.54,tr);
      for(const u of [-.53,0,.53]){add(new THREE.CylinderGeometry(.055,.055,.43,8),metal,u,.75,0,tr);for(let j=0;j<4;j++)add(new THREE.CylinderGeometry(.13,.13,.052,10),insulator,u,.59+j*.095,0,tr);const wire=new THREE.CatmullRomCurve3([new V3(u,1.0,0),new V3(u*.85,1.65,.10),new V3(u*1.5,2.35,0)]);add(new THREE.TubeGeometry(wire,10,.018,5,false),poleMat,0,0,0,tr);}
      const cable=new THREE.CatmullRomCurve3([new V3(.56,5.1,0),new V3(.9,3.4,.3),new V3(.28,1.6,.3),new V3(1.14,.15,0)]);add(new THREE.TubeGeometry(cable,20,.035,6,false),metal,0,0,0);
    }
    g.rotation.y=heading;const p={x,z,y,g,tr,heading,t:0,fallen:false,wires:[],solids:[]};poles.push(p);
    for(const u of equipped?[-width/2,width/2]:[0]){
      const solid=wall(x+Math.cos(heading)*u,z-Math.sin(heading)*u,.58,8.5);p.solids.push(solid);
      solid.onImpact=(P,sp)=>{if(p.fallen||sp<2)return false;p.first=true;topple(p,P.vx,P.vz,5);P.vx*=.78;P.vz*=.78;onHit({pole:true},.8);return true;};
    }
  }
  for(let i=0;i<Npole;i++){const p=poles[i],q=poles[(i+1)%Npole];for(const u of [-1.3,0,1.3]){const pts=[];for(let j=0;j<=12;j++){const t=j/12;pts.push(new V3(p.x+(q.x-p.x)*t+u*(Math.cos(p.heading)*(1-t)+Math.cos(q.heading)*t),p.y+(q.y-p.y)*t+8.45-.95*Math.sin(Math.PI*t),p.z+(q.z-p.z)*t-u*(Math.sin(p.heading)*(1-t)+Math.sin(q.heading)*t)));}const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wireMat);scene.add(line);p.wires.push(line);q.wires.push(line);}}
  const arcLight=new THREE.PointLight(0xffb85b,0,72,2);scene.add(arcLight);let flash=0;
  // The fence arcs where you touch it, then the fault runs along the wires both ways, spitting as it goes.
  function fenceShock(x,z,nx,nz,height){const fence=!Number.isFinite(height),y=fence?ground(x,z)+1.1:height;arcLight.position.set(x-nx*1.5,y+.8,z-nz*1.5);flash=1;
    spray.burst(x-nx*.4,y,z-nz*.4,fence?190:110,{dx:-nx*.8,dy:.9,dz:-nz*.8,speed:15,spread:.95,life:1.5});
    spray.jet(x-nx*.3,y+.2,z-nz*.3,1.1,fence?230:110,{dx:-nx*.6,dy:1,dz:-nz*.6,speed:10,spread:.8,life:1.1});
    if(fence){const a=Math.atan2(z/EDGE_Z,x/EDGE_X);for(const s of [-1,1])for(let k=1;k<=5;k++)faults.push({t:k*.13,a:a+s*k*.0125});}}
  const faults=[];
  function topple(p,vx,vz,links){if(p.fallen)return;p.fallen=true;p.t=.001;p.vx=vx;p.vz=vz;p.links=links;for(const q of p.solids)q.hit=1;p.wires.forEach(w=>w.visible=false);const y=p.y+8;spray.burst(p.x,y,p.z,90,{speed:13,spread:1,dy:.3,life:1.6});spray.jet(p.x,y-.4,p.z,.9,120,{speed:8,dy:-.2,spread:1,life:1.4});arcLight.position.set(p.x,y,p.z);flash=1;}
  function powerTick(dt,P){flash=Math.max(0,flash-dt*1.9);arcLight.intensity=flash*900*(.6+.4*Math.random());
    for(let i=faults.length-1;i>=0;i--){const f=faults[i];f.t-=dt;if(f.t>0)continue;faults.splice(i,1);const x=EDGE_X*Math.cos(f.a),z=EDGE_Z*Math.sin(f.a),y=ground(x,z)+1.2;spray.burst(x,y,z,34,{dx:-Math.cos(f.a)*.4,dz:-Math.sin(f.a)*.4,dy:1,speed:9,spread:.8,life:1});arcLight.position.set(x,y+1,z);flash=Math.max(flash,.55);}
    for(let i=0;i<poles.length;i++){const p=poles[i];if(!p.fallen)continue;p.t+=dt;const a=Math.min(1,p.t/1.1),angle=a*a*1.54,d=Math.hypot(p.vx,p.vz)||1;if(p.t<1.4)p.g.rotation.set(p.vz/d*angle,p.heading,-p.vx/d*angle,'XYZ');
      // the surge jumps to the poles on either side
      if(p.links>0&&!p.passed&&p.t>.42){p.passed=true;for(const s of [-1,1]){const q=poles[(i+s+poles.length)%poles.length];if(q.fallen)continue;for(let k=1;k<4;k++){const u=k/4;spray.burst(p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u+7.6,p.z+(q.z-p.z)*u,22,{speed:7,dy:-.1,spread:1,life:1.2});}
        topple(q,(q.x-p.x)*.5+q.x*.12*R(-1,1),(q.z-p.z)*.5+q.z*.12*R(-1,1),p.links-1);}}
      if(p.t>(p.tr?.95:.6)&&!p.boom&&(p.tr||p.links%2===0||p.first)){p.boom=true;p.g.updateMatrixWorld(true);const c=p.tr?p.tr.getWorldPosition(new V3()):p.g.localToWorld(new V3(0,7.4,0));if(p.tr)p.tr.visible=false;arcLight.position.copy(c);flash=1;const near=Math.hypot(c.x-P.x,c.z-P.z)<14;P.sparkThreat={x:c.x,z:c.z,t:5};onHit({transformer:true,blast:c},near?.35:0);spray.burst(c.x,c.y,c.z,p.tr?260:120,{speed:p.tr?24:15,dy:.6,spread:1,life:2.1});}
    }
    spray.tick(dt);if(P.sparkThreat)P.sparkThreat.t-=dt;}
  // A weathered ranch-style fence traces the same ellipse as the playable-world boundary.
  {
    const group=new THREE.Group();group.name='DESERT COURSE PERIMETER';scene.add(group);
    const N=280,posts=[],lines=[],braces=[],markers=[];
    const steel=std({color:0x736b57,metalness:.36,roughness:.84});
    const timber=supportWood;
    for(let i=0;i<N;i++){
      const a=i/N*Math.PI*2,x=EDGE_X*Math.cos(a),z=EDGE_Z*Math.sin(a),y=ground(x,z);
      posts.push({x,y,z,a});
      const h=i%8===0?2.25:1.85;
      const g=new THREE.CylinderGeometry(i%8===0?.105:.052,i%8===0?.14:.075,h,6);
      g.translate(x,y+h/2-.08,z);braces.push(g);
      if(i%8===0){
        const nx=Math.cos(a),nz=Math.sin(a),from=new V3(x,y+.12,z),to=new V3(x+nx*1.05,ground(x+nx*1.05,z+nz*1.05)+.85,z+nz*1.05);
        const d=to.clone().sub(from),b=new THREE.CylinderGeometry(.045,.045,d.length(),6);
        b.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));b.translate(...from.clone().lerp(to,.5).toArray());braces.push(b);
      }
      if(i%4===0){const m=new THREE.BoxGeometry(.18,.24,.08);m.rotateY(Math.atan2(-Math.cos(a),-Math.sin(a)));m.translate(x,y+1.68,z);markers.push(m);}
    }
    // Four continuous wire strands, gently sagging between posts. Lightweight merged geometry.
    for(let i=0;i<N;i++){const a=posts[i],b=posts[(i+1)%N];for(const h of [.45,.88,1.31,1.73]){
      let prev=new V3(a.x,a.y+h,a.z);
      for(let j=1;j<=3;j++){const t=j/3,next=new V3(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+h-.10*Math.sin(Math.PI*t),a.z+(b.z-a.z)*t),d=next.clone().sub(prev),g=new THREE.CylinderGeometry(.018,.018,d.length(),4);
        g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));g.translate(...prev.clone().lerp(next,.5).toArray());lines.push(g);prev=next;}
    }}
    for(const [list,mat] of [[braces,timber],[lines,steel],[markers,std({color:0xe8b754,emissive:0x6a4315,emissiveIntensity:.28})]]){const g=mergeGeometries(list);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;group.add(m);list.forEach(q=>q.dispose());}
    // Warning plaques face inward, at regular intervals; the distant mountains remain unobstructed.
    const cv=document.createElement('canvas');cv.width=512;cv.height=256;const ctx=cv.getContext('2d');
    ctx.fillStyle='#d9b65f';ctx.fillRect(0,0,512,256);ctx.strokeStyle='#392d23';ctx.lineWidth=14;ctx.strokeRect(10,10,492,236);ctx.textAlign='center';ctx.fillStyle='#392d23';ctx.font='bold 48px Arial';ctx.fillText('END OF GAMEPLAY',256,100);ctx.font='bold 46px Arial';ctx.fillText('TURN BACK',256,184);
    const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
    const mat=std({map:tex,side:THREE.DoubleSide,emissive:0x7b5e25,emissiveIntensity:.12});
    const geo=new THREE.PlaneGeometry(5.6,2.8);
    for(let i=0;i<N;i+=7){const p=posts[i],m=new THREE.Mesh(geo,mat);m.position.set(p.x*.999,p.y+2.5,p.z*.999);m.rotation.y=Math.atan2(-p.x,-p.z);group.add(m);}
  }

  // ---------- the desert beyond the basin ----------
  {
    const shape = new THREE.Shape([[-1400, -1400], [1400, -1400], [1400, 1400], [-1400, 1400]].map(p => new THREE.Vector2(...p)));
    shape.holes.push(new THREE.Path([[-EDGE_X-10,-EDGE_Z-10],[-EDGE_X-10,EDGE_Z+10],[EDGE_X+10,EDGE_Z+10],[EDGE_X+10,-EDGE_Z-10]].map(p => new THREE.Vector2(...p))));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2), std({color: 0xbd9265, roughness: 1})); m.position.y = 12.4; scene.add(m);
  }
  const yAt = (x, z) => Math.abs(x) < EDGE_X+11 && Math.abs(z) < EDGE_Z+11 ? ground(x, z) : 12.4;

  // ---------- red-brown ranges ----------
  {
    const fogC = new THREE.Color(haze), sunv = sunDir.clone().normalize();
    const range = (r0, h, col, hz, phase) => {
      const NA = 640, NR = 30, P = [], idx = [];
      for (let i = 0; i <= NA; i++) {
        const a = i / NA * Math.PI * 2, cx = Math.cos(a) * 7 + phase, cz = Math.sin(a) * 7 + phase;
        const peak=.24+noise(cx*.75,cz*.75)*.46+noise(cx*2.4,cz*2.4)*.19+noise(cx*5.6,cz*5.6)*.06;
        for (let j = 0; j < NR; j++) {
          const t=j/(NR-1),gully=(noise(cx*4+t*3,cz*4+t*2+phase)-.5)*Math.sin(Math.PI*t);
          const rad = r0 + t * 130 + gully * 46 - noise(cx * 5, cz * 5) * 40 * (1 - t);
          const rise=Math.pow(Math.sin(Math.PI*t*.88),1.35);
          P.push(Math.cos(a) * rad, 9 + rise * h * peak * (1 + gully * .3), Math.sin(a) * rad);
        }
        if (i < NA) for (let j = 0; j < NR - 1; j++) { const n = i * NR + j; idx.push(n, n + NR, n + 1, n + 1, n + NR, n + NR + 1); }
      }
      const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g0.setIndex(idx);
      const g=g0;g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal, C = [], base = new THREE.Color(col), c = new THREE.Color();
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), lit = Math.abs(n.getX(i) * sunv.x + n.getY(i) * sunv.y + n.getZ(i) * sunv.z), band = noise(y / 6.5, phase) - .5;
        c.copy(base).multiplyScalar(.55 + lit * .75 + band * .3).lerp(fogC, hz + clamp01(1 - (y - 9) / 40) * .4);
        C.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide})));
    };
    range(560,112,0x8d4f36,.05,3);      // red-brown, then violet-brown behind (storyboard, 2027-01-01); the scene's own haze does the rest
    range(860,190,0x6e5566,.16,17);
  }

  // ---------- saguaros ----------
  const SAGE = 0xead2b4;   // takes the lime out of the green: dusty olive, as in the storyboards
  // a ribbed column swept along a path: every other vertex round it is a groove
  function column(pts, r, ribs, segs, tint) {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), fr = curve.computeFrenetFrames(segs, false), len = curve.getLength(), n = ribs * 2;
    const P = [], C = [], idx = [], c = new THREE.Color(), p = new V3();
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, o = curve.getPointAt(u), end = (1 - u) * len / (r * 1.5), dome = end < 1 ? Math.sqrt(Math.max(0, 1 - (1 - end) ** 2)) : 1;
      const rr = r * Math.max(.08, dome) * (1 + Math.sin(u * 17 + r * 40) * .03);
      for (let j = 0; j <= n; j++) {
        const a = j / n * Math.PI * 2, crest = j % 2 === 0, q = rr * (crest ? 1 : .8);
        p.copy(o).addScaledVector(fr.normals[i], Math.cos(a) * q).addScaledVector(fr.binormals[i], Math.sin(a) * q); P.push(p.x, p.y, p.z);
        const flecked = crest && hash(i * 7 + j, ribs + r * 90) > .92;
        c.set(crest ? (flecked ? 0xa2ac69 : tint) : 0x304825).multiplyScalar(.78 + .43 * u);
        if (p.y < 1.3 && hash(j, Math.floor(p.y * 3)) > p.y * .7) c.set(0x6d563a);       // corky old skin at the foot
        C.push(c.r, c.g, c.b);
        if (i < segs && j < n) { const q0 = i * (n + 1) + j; idx.push(q0, q0 + 1, q0 + n + 1, q0 + 1, q0 + n + 2, q0 + n + 1); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function saguaro(v, fine) {
    let s = 101 + v * 977; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const H = 6 + r() * 5, rad = .43 + r() * .14, ribs = fine ? 14 : 8, tint = [0x5c7436, 0x526b34, 0x66793a, 0x4c6638, 0x647434][v % 5];
    const list = [column([new V3(0, -.3, 0), new V3(.05, H * .35, 0), new V3(-.04, H * .7, .03), new V3(0, H, 0)], rad, ribs, fine ? 28 : 9, tint)];
    const arms = v === 4 ? 0 : 1 + (r() * 3.6 | 0); let a = r() * 6;
    for (let k = 0; k < arms; k++) {
      a += 2.2 + r(); const h = H * (.32 + r() * .3), out = .9 + r() * .7, up = Math.min(H - h - .3, 1.4 + r() * 2.8), dx = Math.cos(a), dz = Math.sin(a), ar = rad * (.62 + r() * .14);
      const q = (d, y) => new V3(dx * d, y, dz * d);
      list.push(column([q(0, h), q(out * .75, h + .12), q(out, h + .65), q(out * 1.06, h + up * .62 + .4), q(out * 1.02, h + up + .4)], ar, fine ? 11 : 7, fine ? 20 : 8, tint));
    }
    // Pale areoles with tapered ochre spines on the sunlit rib edges.
    if (fine) {
      const spikes = [], colors = [], faces = [];
      for (const part of list) {
        const pos = part.attributes.position, norm = part.attributes.normal;
        for (let i = 0; i < pos.count; i += 2) {
          if (pos.getY(i) < .65 || hash(i, v) < .58) continue;
          const a = new V3().fromBufferAttribute(pos, i), n = new V3().fromBufferAttribute(norm, i);
          const u = new V3(n.z, 0, -n.x).normalize().multiplyScalar(.024);
          const b = spikes.length / 3;
          for (const pt of [a.clone().add(u), a.clone().sub(u), a.clone().setY(a.y + .048), a.clone().addScaledVector(n, .094).setY(a.y + .057)]) {
            spikes.push(...pt.toArray()); colors.push(.82, .63, .28);
          }
          faces.push(b,b+1,b+3, b+1,b+2,b+3, b+2,b,b+3);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(spikes, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      g.setIndex(faces); g.computeVertexNormals(); list.push(g);
    }
    return mergeGeometries(list);
  }
  {
    const mat = new THREE.MeshStandardMaterial({color: SAGE, vertexColors: true, roughness: .84, flatShading: false, envMapIntensity: .3});
    const near = [0, 1, 2, 3, 4].map(() => []), far = [0, 1, 2, 3, 4].map(() => []), taken = [];
    const plant = (x, z, s) => {
      if (taken.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < 20)) return false;
      const v = rnd() * 5 | 0, p = {x, z, y: yAt(x, z) - .1, ry: R(0, 6.3), s, rz: R(-.03, .03)}; taken.push(p);
      const close = T.dist(x, z) < HALF + 26; (close ? near : far)[v].push(p); if (Math.hypot(x / EDGE_X, z / EDGE_Z) < 1.04) {
        const height = (6 + ((101 + v * 977) * 16807 % 2147483647) / 2147483647 * 5) * s;
        knock(x, z, .52 * s, height, [p], .985).plantHeight = height;
      }
      return true;
    };
    // a few big ones close to the dirt, the forest round the outside, a scattering in the infield
    for (let n = 0, k = 0; n < 45 && k < 3000; k++) { const p = side(rnd() * T.N | 0, pick([-1, 1]) * R(HALF + 5, HALF + 20)); if (clear(p.x, p.z, 4.5) && plant(p.x, p.z, .3+1.35*Math.pow(rnd(),1.4))) n++; }
    for (let n = 0, k = 0; n < 300 && k < 12000; k++) { const a = R(0, 6.283), e = R(.82, 1.5), x = Math.cos(a) * EDGE_X * e, z = Math.sin(a) * EDGE_Z * e; if (clear(x, z, 13) && plant(x, z, .4+1.5*Math.pow(rnd(),1.5))) n++; }
    for (let n = 0, k = 0; n < 115 && k < 7000; k++) { const x = R(-190, 190), z = R(-140, 140); if (clear(x, z, 9) && plant(x, z, .3+1.4*Math.pow(rnd(),1.6))) n++; }
    for (let v = 0; v < 5; v++) { scatter(saguaro(v, true), mat, near[v], {cast: true, cell: 90}); scatter(saguaro(v, false), mat, far[v], {cell: 200}); }
  }

  // ---------- organ pipes, prickly pears, chollas and ocotillos (2026-12-26) ----------
  // Their own random sequence, so that nothing placed before or after them moves.
  {
    let s2=90210;const r=()=>(s2=s2*16807%2147483647)/2147483647,q=(a,b)=>a+r()*(b-a),mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,side:THREE.DoubleSide,envMapIntensity:.25});
    const paintG=(g,f)=>{const p=g.attributes.position,C=[],c=new THREE.Color();for(let i=0;i<p.count;i++){f(c,p.getX(i),p.getY(i),p.getZ(i),i);C.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.deleteAttribute('uv');return g;};
    const organ=v=>{const L=[],n=9+v*4;for(let k=0;k<n;k++){const a=k*2.4,d=.16+Math.sqrt(k/n)*.75,h=(2.6+r()*2.6)*(1-.35*k/n),X=Math.cos(a),Z=Math.sin(a);L.push(column([new V3(X*d*.5,-.2,Z*d*.5),new V3(X*d*1.25,h*.28,Z*d*1.25),new V3(X*d*1.5,h*.65,Z*d*1.5),new V3(X*d*1.55,h,Z*d*1.55)],.17+r()*.05,9,13,[0x617a3e,0x566f3a,0x6c8246][k%3]));}return mergeGeometries(L);};
    const pear=v=>{const L=[],pad=(o,dir,w,n)=>{const g=new THREE.SphereGeometry(1,16,12);g.scale(w*.78,w*1.05,w*.17);g.translate(0,w*.98,0);const b=(n&1?0xa8b45e:0);paintG(g,(c,x,y,z,i)=>{const dot=hash(Math.round(x*9/w),Math.round(y*9/w)+v)>.78;c.set(dot?0xd8c684:[0x6f8f4a,0x7f9a50,0x5f8248][(n+v)%3]).multiplyScalar(.72+.35*y/w/2);});const m=new THREE.Matrix4().compose(o,new THREE.Quaternion().setFromEuler(dir),new V3(1,1,1));g.applyMatrix4(m);L.push(g.index?g:g);if(n>0)for(let k=0,c=n>2?3:2;k<c;k++){const t=(k-(c-1)/2)*.8+q(-.2,.2),p=new V3(Math.sin(t)*w*.7,w*(1.05+Math.cos(t)*.86),0).applyMatrix4(m);pad(p,new THREE.Euler(dir.x+q(-.3,.3),dir.y+q(-.9,.9),dir.z-t*.8),w*q(.72,.9),n-1);}else for(let k=0;k<3;k++){const t=(k-1)*.45,f=new THREE.SphereGeometry(w*.13,8,6);f.scale(.8,1.3,.8);paintG(f,(c,x,y)=>c.set(y>w*.09?0xe8b23c:0xb8324a));f.translate(Math.sin(t)*w*.72,w*(1.03+Math.cos(t)*1.0),0);f.applyMatrix4(m);L.push(f);}};for(let k=0;k<3+v;k++){const a=k*2.2+v;pad(new V3(Math.cos(a)*.3,-.12,Math.sin(a)*.3),new THREE.Euler(q(-.25,.25),a,q(-.35,.35)),q(.34,.46),3-(k>1?1:0));}return mergeGeometries(L);};
    const spiky=(L)=>{for(const part of[...L]){const p=part.attributes.position,n=part.attributes.normal,P=[],C=[],I=[];for(let i=0;i<p.count;i+=1){if(hash(i,5)<.45)continue;const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),b=P.length/3,h=.09+.06*hash(i,9);P.push(x-nz*.012,y,z+nx*.012,x+nz*.012,y,z-nx*.012,x+nx*h,y+ny*h+.02,z+nz*h);for(let k=0;k<3;k++)C.push(.93,.84,.55);I.push(b,b+1,b+2);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();L.push(g);}return mergeGeometries(L);};
    const cholla=v=>{const L=[column([new V3(0,-.15,0),new V3(.05,.6,0),new V3(0,1.3,.03)],.11,8,8,0x6a5a3c)];for(let k=0;k<11;k++){const a=k*2.4,y=.7+k*.07,l=q(.35,.7),X=Math.cos(a),Z=Math.sin(a),e=new V3(X*l,y+l*.75,Z*l);L.push(column([new V3(0,y,0),new V3(X*l*.55,y+l*.25,Z*l*.55),e],.085,7,6,0x9aa85c));for(let j=0;j<2;j++){const b=a+q(-1,1);L.push(column([e.clone(),e.clone().add(new V3(Math.cos(b)*.12,.14,Math.sin(b)*.12)),e.clone().add(new V3(Math.cos(b)*.2,.36,Math.sin(b)*.2))],.075,7,4,0xb4bc70));}}return spiky(L);};
    const ocot=v=>{const L=[];for(let k=0;k<13;k++){const a=k*2.4+q(-.2,.2),h=q(3,4.6),d=q(.5,1.35),X=Math.cos(a),Z=Math.sin(a),pts=[new V3(X*.07,-.1,Z*.07),new V3(X*d*.35,h*.35,Z*d*.35),new V3(X*d*.75,h*.7,Z*d*.75),new V3(X*d*1.15,h,Z*d*1.15)],cv=new THREE.CatmullRomCurve3(pts),g=new THREE.TubeGeometry(cv,18,.026,5,false);paintG(g,(c,x,y)=>c.set(0x6a6248).lerp(new THREE.Color(0x6f8a4a),clamp01(y/h)*.7));L.push(g);const P=[],C=[],I=[];for(let j=0;j<62;j++){const u=.12+j/62*.84,o=cv.getPoint(u),b=j*2.4,w=.05,dx=Math.cos(b),dz=Math.sin(b),m=P.length/3;P.push(o.x-dz*w*.4,o.y,o.z+dx*w*.4,o.x+dz*w*.4,o.y,o.z-dx*w*.4,o.x+dx*w*1.7,o.y+.05,o.z+dz*w*1.7);for(let i=0;i<3;i++)C.push(.24+.06*r(),.36+.1*r(),.13);I.push(m,m+1,m+2);}const t=cv.getPoint(1);for(let j=0;j<16;j++){const b=j*2.4,y=j*.022,m=P.length/3,w=.075*(1-j/20);P.push(t.x,t.y+y,t.z,t.x+Math.cos(b)*w,t.y+y+.04,t.z+Math.sin(b)*w,t.x+Math.cos(b+.8)*w,t.y+y+.07,t.z+Math.sin(b+.8)*w);for(let i=0;i<3;i++)C.push(.78,.16+.06*r(),.07);I.push(m,m+1,m+2);}const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute(P,3));f.setAttribute('color',new THREE.Float32BufferAttribute(C,3));f.setIndex(I);f.computeVertexNormals();L.push(f);}return mergeGeometries(L);};
    const kinds=[[organ,3,34,[.7,1.9],4.4,.95,.98],[pear,3,72,[.7,1.7],1.7,.85,.99],[cholla,2,64,[.8,1.7],1.7,.55,.995],[ocot,2,44,[.7,1.5],3.8,.4,.995]],taken=[];
    for(const[make,vars,count,[lo,hi],H,rad,drag]of kinds){const L=Array.from({length:vars},()=>[]);for(let n=0,k=0;n<count&&k<count*40;k++){const near=k%5<2,p=near?side(r()*T.N|0,(r()<.5?-1:1)*q(HALF+4.5,HALF+22)):{x:q(-205,205),z:q(-155,155)};if(!clear(p.x,p.z,near?4.2:8)||taken.some(t=>(t.x-p.x)**2+(t.z-p.z)**2<16)||!openGround(p.x,p.z,1.2))continue;const s=lo+(hi-lo)*Math.pow(r(),1.6),o={x:p.x,z:p.z,y:yAt(p.x,p.z)-.06,ry:q(0,6.28),s};taken.push(o);L[r()*vars|0].push(o);const c=knock(p.x,p.z,rad*s*.75,H*s,[o],drag);c.plantHeight=H*s;c.kindG=make===organ?'organ':make===pear?'pear':make===cholla?'cholla':'ocot';n++;}
      L.forEach((l,v)=>{if(l.length)scatter(make(v),mat,l,{cast:true,cell:90});});}
  }

  // ---------- barrel cacti, scrub and dry grass ----------
  {
    // barrel: ribbed globe with a red-gold crown of spines
    const ball = column([new V3(0, -.05, 0), new V3(0, .45, 0), new V3(0, .9, 0)], .42, 21, 24, 0x64783e);
    { const p = ball.attributes.position, c = ball.attributes.color, C = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = clamp01(y / .9), f = .72 + Math.sin(u * Math.PI) * .45; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); if (y > .81) c.setXYZ(i, ...C.set(hash(i,71)<.5 ? 0x8e6f35 : 0xc3a65d).toArray()); } ball.computeVertexNormals(); }
    const barrels = [];
    for (let n = 0, k = 0; n < 260 && k < 4000; k++) {
      const close = k % 2, q = close ? side(rnd() * T.N | 0, pick([-1, 1]) * R(HALF + 3.6, HALF + 11)) : {x: R(-200, 200), z: R(-150, 150)};
      if (!clear(q.x, q.z, 3.4)) continue; n++;
      const p = {x: q.x, z: q.z, y: ground(q.x, q.z) - .03, ry: R(0, 6), s: R(.6, 1.35)}; barrels.push(p); filmBarrels.push(p);
      knock(q.x, q.z, .46 * p.s, p.s, [p], .997).plantHeight = .9 * p.s;
    }
    // Fine radial spine clusters follow the rib crests; merged into one shared instanced asset.
    const spines=[],spineColors=[],spineIndices=[],bp=ball.attributes.position,bn=ball.attributes.normal;
    for(let i=0;i<bp.count;i+=2){if(bp.getY(i)<.08||hash(i,39)<.26)continue;const a=new V3().fromBufferAttribute(bp,i),n=new V3().fromBufferAttribute(bn,i).normalize(),u=new V3(n.z,0,-n.x).normalize(),v=new V3().crossVectors(n,u).normalize();if(u.lengthSq()<.1)continue;for(let j=0;j<3;j++){const ang=j*2.094+hash(i,81),tip=a.clone().addScaledVector(n,.055).addScaledVector(u,.045*Math.cos(ang)).addScaledVector(v,.045*Math.sin(ang)),k=spines.length/3;for(const q of [a.clone().addScaledVector(u,.006),a.clone().addScaledVector(u,-.006),tip]){spines.push(q.x,q.y,q.z);spineColors.push(.65,.48,.24);}spineIndices.push(k,k+1,k+2);}}
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(spines,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(spineColors,3));sg.setIndex(spineIndices);sg.computeVertexNormals();
    scatter(mergeGeometries([ball,sg]), new THREE.MeshStandardMaterial({vertexColors:true,roughness:.91,flatShading:false,side:THREE.DoubleSide,envMapIntensity:.17}), barrels, {cast:true,cell:90});

    // scrub: a tangle of twigs hung with small leaves
    const bush = (leaves, size) => {
      const P = [], C = [], c = new THREE.Color(), a = new V3(), b = new V3(), d = new V3(), e = new V3();
      const tri = (p, q, r, col) => { for (const v of [p, q, r]) { P.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); } };
      for (let t = 0; t < 34; t++) {
        const az = R(0, 6.283), el = R(.25, 1.45), len = R(.55, 1), tip = new V3(Math.cos(az) * Math.cos(el) * len, Math.sin(el) * len * .9, Math.sin(az) * Math.cos(el) * len);
        c.set(0x6b5338); d.set(tip.z, 0, -tip.x).setLength(.018); tri(a.copy(d), b.copy(d).negate(), tip, c);
        for (let l = 0; l < leaves; l++) {
          a.copy(tip).multiplyScalar(R(.45, 1.05)); c.setScalar(R(.62, 1.15));
          b.set(R(-1, 1), R(-.6, 1), R(-1, 1)).setLength(size).add(a); e.set(R(-1, 1), R(-.6, 1), R(-1, 1)).setLength(size * .7).add(a); tri(a, b, e, c);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
      const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, P[i * 3] * .5, .85, P[i * 3 + 2] * .5);   // lit like a clump, not like loose flakes
      return g;
    };
    const grass = () => createDesertGrass(R,pick);
    const leafy = std({vertexColors: true, side: THREE.DoubleSide, roughness: 1});
    const spots = (count, m, smin, smax, colours, rimShare) => {
      const out = [];
      for (let k = 0; out.length < count && k < count * 6; k++) {
        const u = rnd(); let q;
        if (u < .45) q = side(rnd() * T.N | 0, pick([-1, 1]) * R(HALF + m, HALF + 24));
        else if (u < 1 - rimShare) q = {x: R(-215, 215), z: R(-165, 165)};
        else { const a = R(0, 6.283), e = R(.85, 1.3); q = {x: Math.cos(a) * EDGE_X * e, z: Math.sin(a) * EDGE_Z * e}; }
        if (T.dist(q.x, q.z) > HALF + m && !crowdSpot(q.x, q.z) && !tentSpot(q.x, q.z) && !pitApproach(q.x,q.z)) out.push({x: q.x, z: q.z, y: yAt(q.x, q.z) - .08, ry: R(0, 6), s: R(smin, smax), c: pick(colours)});
      }
      return out;
    };
    // Extra pockets in the sparse outer basin; reuse the existing instanced meshes.
    // Separate deterministic sequence: original scattering, obstacles and cinematic layout stay intact.
    const stuntPockets=(count,smin,smax,colours,seed0)=>{
      let state=seed0;const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
      const centers=[[-242,-130],[-256,112],[-90,-198],[104,-205],[251,-116],[258,115],[116,195],[-90,204]];
      const out=[];
      for(let k=0;k<count*6&&out.length<count;k++){
        const c=centers[k%centers.length],a=rand()*Math.PI*2,r=8+Math.sqrt(rand())*27,x=c[0]+Math.cos(a)*r,z=c[1]+Math.sin(a)*r;
        if(!clear(x,z,9)||Math.hypot(x/EDGE_X,z/EDGE_Z)>.92||Math.hypot(x-68,z-146)<45)continue;
        const y=yAt(x,z);if(!Number.isFinite(y)||Math.max(Math.abs(yAt(x+1,z)-y),Math.abs(yAt(x,z+1)-y))>.85)continue;
        out.push({x,z,y:y-.08,ry:rand()*Math.PI*2,s:smin+(smax-smin)*rand(),c:colours[Math.floor(rand()*colours.length)]});
      }
      return out;
    };
    scatter(bush(9, .075), leafy, [...spots(2300, 2.6, .7, 1.7, [0x7e8445, 0x8f9461, 0x6d7a3c, 0xa39a66, 0x9a7f4c], .2),...stuntPockets(160,.85,1.7,[0x7e8445,0x8f9461,0x6d7a3c,0xa39a66],24017)], {cell: 90, reactive:true});
    scatter(bush(6, .065), leafy, spots(300, 3.5, 1.4, 2.4, [0x8b7a58, 0xa08a62, 0x75684a], .3), {cell: 120, reactive:true});
    scatter(grass(), leafy, [...spots(3800, 1.6, .7, 1.4, [0xffffff, 0xe8dcc0, 0xfff0d0], .08),...stuntPockets(280,.65,1.4,[0xffffff,0xe8dcc0,0xfff0d0],24019)], {cell: 90, reactive:true});
  }

  // Low prickly pear colonies and spiky agave rosettes, separately instanced.
  {
    const padMat=std({color:0x758a50,roughness:.84}),agaveMat=std({vertexColors:true,side:THREE.DoubleSide,roughness:.86});
    const pads=[];const padGeo=new THREE.SphereGeometry(1,12,8);
    const ap=[],ac=[],ai=[],color=new THREE.Color();
    for(let j=0;j<24;j++){
      const a=j*2.39996,L=.45+(j%5)*.17,w=.065+(j%3)*.02,dx=Math.cos(a),dz=Math.sin(a),h=L*(j%3===0?.9:.43),b=ap.length/3;
      const vertex=(t,side,width,keel,tint)=>{ap.push(dx*L*.95*t-dz*side*w*width,.03+h*t+L*.24*Math.sin(Math.PI*t)+keel,dz*L*.95*t+dx*side*w*width);color.set(tint);ac.push(color.r,color.g,color.b);};
      vertex(0,0,0,0,0x526d4b);
      for(const [t,width] of [[.36,1],[.72,.65]]){vertex(t,-1,width,0,0x779369);vertex(t,0,width,w*.32,0x9baa80);vertex(t,1,width,0,0x667e57);}
      vertex(1,0,0,0,0x8d9470);
      for(const k of [0,2,1,0,3,2,1,2,4,2,5,4,2,3,5,3,6,5,4,5,7,5,6,7])ai.push(b+k);
    }
    const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.Float32BufferAttribute(ap,3));ag.setAttribute('color',new THREE.Float32BufferAttribute(ac,3));ag.setIndex(ai);ag.computeVertexNormals();
    const ags=[];for(let i=0;i<900&&ags.length<180;i++){const q=side(rnd()*T.N|0,pick([-1,1])*R(HALF+4,HALF+29));if(!clear(q.x,q.z,3.5))continue;const y=ground(q.x,q.z);if(ags.length%2===0)for(let k=0;k<7;k++){const a=k*2.4,r=.16+.09*k; pads.push({x:q.x+Math.cos(a)*r,z:q.z+Math.sin(a)*r,y:y+.27+.08*k,ry:a,rz:R(-.65,.65),s:R(.65,1.15),sx:.23,sy:.37,sz:.065});}ags.push({x:q.x,z:q.z,y:y-.03,ry:R(0,6.28),s:R(.45,1.35)});}
    for(const p of pads)p.contactR=.37*p.s;scatter(padGeo,padMat,pads,{cell:90,reactive:true});scatter(ag,agaveMat,ags,{cell:90,reactive:true});
  }
  // Desert mesquite: tapered crooked limbs, bark ridges and individual leaflets, batched per tree.
  {
    const trees=[];
    for(let v=0;v<3;v++){
      const P=[],C=[],col=new THREE.Color();
      function emit(g,color){const p=g.index?g.toNonIndexed().attributes.position:g.attributes.position;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));col.set(color).multiplyScalar(.78+.35*rnd());C.push(col.r,col.g,col.b);}g.dispose();}
      function limb(a,b,r){const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r*.56,r,d.length(),7);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize()));g.translate(...a.clone().lerp(b,.5).toArray());emit(g,0x69513b);}
      const base=new V3(),fork=new V3(.18,1.8,0);limb(base,fork,.23);
      for(let j=0;j<7;j++){const az=j*2.4+v,tip=new V3(Math.cos(az)*1.7,2.5+R(0,1.1),Math.sin(az)*1.7);limb(fork,tip,.10);
        for(let k=0;k<5;k++){const a=tip.clone().lerp(fork,R(.1,.55)),b=tip.clone().add(new V3(R(-.65,.65),R(.15,.65),R(-.65,.65)));limb(a,b,.035);
          for(let n=0;n<32;n++){const q=b.clone().add(new V3(R(-.42,.42),R(-.32,.32),R(-.42,.42))),az=R(0,6.28),dx=Math.cos(az)*.12,dz=Math.sin(az)*.12;col.set(pick([0x71834c,0x89965c,0x52683b]));P.push(q.x-dx,q.y,q.z-dz,q.x+dx,q.y+.025,q.z+dz,q.x-dz*.4,q.y+.09,q.z+dx*.4);for(let i=0;i<3;i++)C.push(col.r,col.g,col.b);}
        }
      }
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();
      const list=[];for(let k=0;k<400&&list.length<18;k++){const q=side(rnd()*T.N|0,pick([-1,1])*R(HALF+14,HALF+32));if(clear(q.x,q.z,12)&&Math.hypot(q.x-PIT.x,q.z-PIT.z)>PIT.R+10)list.push({x:q.x,z:q.z,y:ground(q.x,q.z),ry:R(0,6.28),s:.5+2.1*Math.pow(rnd(),1.7)});}
      scatter(g,std({vertexColors:true,side:THREE.DoubleSide,roughness:.95}),list,{cast:true,cell:90});
      for(const p of list){const o=knock(p.x,p.z,.52*p.s,3.8*p.s,[p],.94);o.treeHeight=3.8*p.s;}
    }
  }

  // ---------- boulders and rock walls ----------
  // Fractured, bedded sandstone blocks (rocks.js), in place of the old faceted lumps.
  const smallScreen=matchMedia('(pointer: coarse)').matches,rockGeo=v=>boulder(3+v*5,{detail:smallScreen?4:7});
  const rockMat=rockMaterial();
  const fractureGeos=[0,1,2,3,4].map(i=>boulder(40+i,{detail:4,planes:5+i%3,sharp:30,beds:2,fresh:.55,squash:.7}));
  const rocks = [[], [], []];
  const rock = (x, z, s, up = .25, hard = true, o = {}) => { const list = rocks[rnd() * 3 | 0], p = {x, z, y: yAt(x, z) + s * up, ry: R(0, 6.3), rx: R(-.2, .2), rz: R(-.2, .2), s, sy: R(.7, 1.15), ...o};
    list.push(p);
    p.radius = s * p.sy * .68;
    const entry = knock(x, z, s * 1.04, s * (up + p.sy), [p], hard ? .78 : .88); entry.breakSpeed=hard?Math.min(12,4+s*1.5):Infinity;
    entry.boulder = true;
    return entry;
  };
  {
    for (let n = 0, k = 0; n < 235 && k < 5000; k++) { const q = n < 60 ? side(rnd() * T.N | 0, pick([-1, 1]) * R(HALF + 6, HALF + 22)) : {x: R(-EDGE_X*.92, EDGE_X*.92), z: R(-EDGE_Z*.92, EDGE_Z*.92)}, s = R(.8, rnd() < .1 ? 3.6 : 2); if (Math.hypot(q.x/EDGE_X,q.z/EDGE_Z)<.94&&clear(q.x, q.z, s + 3.5)) { rock(q.x, q.z, s); n++; } }
    // walls of rock either side of the big crest and the drop beyond it
    const crest = T.nearest(-88, -124);
    for (let k = crest - 40; k <= crest + 55; k += 3) for (const o of [-1, 1]) {
      const q = side(k, o * (HALF + 6.2 + R(-.4, .8))), s = R(1.7, 2.7); if (T.dist(q.x, q.z) < HALF + 4) continue;
      const lower = rock(q.x, q.z, s); const b = side(k + 1, o * (HALF + 8.4)); if (T.dist(b.x, b.z) > HALF + 4) { rock(b.x, b.z, s * R(.9, 1.3), .7, false); lower.upper = rock(q.x, q.z, s * .6, 1.25, false); }
    }
  }

  for (const p of looseStones) {
    const o = knock(p.x,p.z,p.radius,p.radius+.12,[p],.998);
    o.boulder = true; o.gravel = p.radius<.50; o.breakSpeed=o.gravel?0:5.5; if(!o.gravel){o.r=p.radius*1.12;o.top=ground(p.x,p.z)+p.radius+ .14;}
  }

  // ---------- the scorpion ----------
  let bodyHalf=2.5,bodyWidth=1.25,bodyHeight=2.4,bodyCenter=0;
  let previousContactCar=null,lastDebrisContact=-Infinity;
  const contactStats={debris:0};
  const contactShape=()=>({half:bodyHalf,width:bodyWidth,height:bodyHeight,center:bodyCenter});
  const scorpion = {claws: []};
  {
    const shell = new THREE.MeshPhysicalMaterial({color: 0x302a24, roughness: .76, clearcoat: .08, clearcoatRoughness: .78, envMapIntensity: .32});
    const joint = std({color: 0x584536, roughness: .87}), red = new THREE.MeshPhysicalMaterial({color: 0x75402b, roughness: .73, clearcoat: .06, clearcoatRoughness: .8, envMapIntensity: .25});
    const root = new THREE.Group(), walkLegs=[];
    const add = (par, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
    const orb = new THREE.SphereGeometry(1, 24, 16);
    const oval = (par, mat, x, y, z, sx, sy, sz, rx = 0) => { const m = add(par, orb, mat, x, y, z); m.scale.set(sx, sy, sz); m.rotation.x = rx; return m; };
    // a jointed limb: tapered pieces between the points with a knob at each joint
    const limb = (par, pts, radii, mat = shell) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = new V3(...pts[i]), b = new V3(...pts[i + 1]), d = b.clone().sub(a), len = d.length();
        const g = new THREE.LatheGeometry([[0, 0], [.75, .04], [1.12, .35], [1, .7], [.7, .95], [0, 1]].map(([r, y]) => new THREE.Vector2(r * (radii[i] + (radii[i + 1] - radii[i]) * y), y * len)), 12);
        const m = add(par, g, mat); m.position.copy(a); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
        if (i) oval(par, joint, a.x, a.y, a.z, radii[i] * .85, radii[i] * .85, radii[i] * .85);
      }
    };
    oval(root, shell, 0, 1.55, 1.45, 1.15, .55, 1.25);                                    // carapace
    oval(root, shell, 0, 1.95, 1.7, .3, .2, .55);
    for (const s of [-1, 1]) { oval(root, joint, s * .2, 2.12, 1.8, .11, .11, .11); oval(root, joint, s * .7, 1.82, 2.4, .08, .08, .08); limb(root, [[s * .28, 1.35, 2.5], [s * .3, 1.2, 3.05], [s * .18, 1.05, 3.35]], [.24, .17, .05]); }
    for (let i = 0; i < 7; i++) { const w = 1.3 - Math.abs(i - 2.5) * .12; oval(root, shell, 0, 1.55 + Math.sin((i + 1) / 8 * Math.PI) * .18, .35 - i * .42, w, .46, .36, -.12); }   // plates of the back
    oval(root, joint, 0, 1.3, -.6, 1, .32, 1.7);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {                                // eight legs, knees high, feet on the rock
      const z = 1.6 - i * .72, a = 1.05 - i * .72, ca = Math.cos(a), sa = Math.sin(a), q = (d, y) => [s * (.75 + d * ca), y, z + d * sa];
      const hip=q(0,1.3),g=new THREE.Group();g.position.set(...hip);root.add(g);const tip=q(3.45+i*.48,0);walkLegs.push({g,s,i,foot:new V3(...tip.map((v,j)=>v-hip[j]))});
      limb(g, [q(0, 1.3), q(1.3 + i * .12, 2.25 + i * .1), q(2.5 + i * .3, 1.15), q(3.1 + i * .42, .28), q(3.45 + i * .48, 0)].map(p=>p.map((v,j)=>v-hip[j])), [.27, .23, .17, .11, .04]);
    }
    for (const s of [-1, 1]) {                                                            // the pincers
      const g = new THREE.Group(); root.add(g); g.position.set(s * .8, 1.45, 2.1); scorpion.claws.push(g);
      limb(g, [[0, 0, 0], [s * 1.35, .55, .55], [s * 1.75, .35, 2.1], [s * 1.25, .45, 3.0]], [.3, .34, .32, .3]);
      const h = oval(g, shell, s * 1.12, .48, 3.55, .66, .48, 1.0); h.rotation.y = -s * .22;
      limb(g, [[s * 1.35, .46, 4.15], [s * 1.28, .46, 4.95], [s * .88, .42, 5.5], [s * .5, .4, 5.65]], [.28, .2, .11, .015]);
      limb(g, [[s * .72, .42, 4.2], [s * .3, .42, 4.8], [s * .28, .4, 5.3], [s * .42, .4, 5.62]], [.2, .14, .09, .015]);
    }
    // built once, merged by material, and set down several times along the edge of the dirt, each on a low slab of rock
    root.updateMatrixWorld(true);
    const sets = new Map(); root.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (o.matrixWorld.determinant() < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } } g.deleteAttribute('uv'); if (!sets.has(o.material)) sets.set(o.material, []); const part = g.index ? g.toNonIndexed() : g;
      sets.get(o.material).push(part);
    });
    const forms = [...sets].map(([mat, list]) => ({geo: mergeGeometries(list), mat}));
    const escorts=[];for(const side of [-1,1]){const g=new THREE.Group();forms.forEach(f=>g.add(new THREE.Mesh(f.geo,f.mat)));const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0,1.4,-2.4),new V3(0,3,-3),new V3(0,5,-2),new V3(0,5.4,.1),new V3(0,4.6,1.4)]),18,.32,8,false),shell);g.add(tail);g.scale.setScalar(.10);g.visible=false;scene.add(g);escorts.push({g,side,tail});}scorpion.escort=(show,p,h,t)=>{for(const e of escorts){e.g.visible=show;if(!show)continue;const x=p.x+Math.cos(h)*e.side*.95-Math.sin(h)*.45,z=p.z-Math.sin(h)*e.side*.95-Math.cos(h)*.45;e.g.position.set(x,ground(x,z)+Math.abs(Math.sin(t*12+e.side))*.025,z);e.g.rotation.y=h+Math.sin(t*8)*.09;e.tail.rotation.x=Math.sin(t*4)*.09;}};
    const SC = 1.72, spots = [];
    const sk = T.S.map(s => Math.abs(s.k)), signKs = [-96, -64, -30, 34, 66, TENT_K].map(k => (k + T.N) % T.N);
    const busy = k => signKs.some(b => { const d = Math.abs(k - b); return Math.min(d, T.N - d) < 14; }) || [.17, .3, .43, .57, .7, .84].some(f => Math.abs(k - Math.round(f * T.N)) < 12) || Math.min(k, T.N - k) < 36;
    // only where the dirt is straight for 30 m either side (so no overshoot or drift ends against one), and well clear of the ramp, the pit and the start
    const cand = []; for (let k = 0; k < T.N; k++) { let ok = !busy(k) && k > 150 && Math.min(k, T.N - k) >= 36; for (let j = -18; j <= 18 && ok; j += 2) ok = sk[(k + j + T.N) % T.N] < .014; if (ok) cand.push(k); }
    let nSide = 0; for (const k of cand) {
      if (spots.some(p => { const d = Math.abs(p.k - k); return Math.min(d, T.N - d) < 75; })) continue;
      const q = side(k, (nSide % 2 ? -1 : 1) * (HALF + 8.2)); if (T.dist(q.x, q.z) < HALF + 6.5 || Math.hypot(q.x - PIT.x, q.z - PIT.z) < PIT.R + 8 || crowdSpot(q.x, q.z)) continue;
      spots.push({x: q.x, z: q.z, k, ry: q.ry + (nSide % 3 ? 0 : Math.PI) + R(-.12, .12)}); nSide++;
    }
    const mats = forms.map(f => { const m = new THREE.InstancedMesh(f.geo, f.mat, spots.length); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; });
    spots.forEach((p, i) => {
      const y = ground(p.x, p.z); rocks[0].push({x: p.x, z: p.z, y: y + .2, ry: p.ry, s: 1, sx: 5.2, sy: 1.15, sz: 4.6}); wall(p.x,p.z,4.25,1.2);
      const mx = matrixOf({x: p.x, y: y + .75, z: p.z, ry: p.ry, s: SC}); mats.forEach(m => m.setMatrixAt(i, mx));
      // Fixed giant scorpions: include the outstretched feet and pincers as well as the central shell.
      const f=Math.sin(p.ry),g=Math.cos(p.ry);
      const partWall=(x,z,r,h)=>wall(p.x+SC*(x*g+z*f),p.z+SC*(-x*f+z*g),r*SC,h*SC+.75);
      for(const z of [-1.5,0,1.8])partWall(0,z,1.18,2.35);
      for(const sd of [-1,1]){
        for(let k=0;k<4;k++){const a=1.05-k*.72,d=3.45+k*.48;for(const t of [.55,.80,1])partWall(sd*(.75+d*Math.cos(a)*t),1.6-k*.72+d*Math.sin(a)*t,.43,t>.8?1.2:2.3);}
        for(const [x,z] of [[2.1,3.1],[2.45,4.2],[2,5.6],[1.6,7.2]])partWall(sd*x,z,.58,2.25);
      }
    });
    scorpion.spots = spots;
    // Moving scorpions share body meshes. Each articulated tail has six links and a hooked barb.
    const NC = 16, CS = .62, W = HALF + 7, live = [];
    const ease=(a,b,dt,k)=>a+(b-a)*(1-Math.exp(-k*dt));
    const turn=(a,b,dt,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-k*dt));
    function crawlSide(k,o){const n=Math.floor(k),u=k-n,a=side(n,o),b=side(n+1,o);return{x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,ry:a.ry+Math.atan2(Math.sin(b.ry-a.ry),Math.cos(b.ry-a.ry))*u};}
    const extent=new THREE.Box3().setFromObject(root);
    const creatureR=CS*Math.max(Math.abs(extent.min.x),Math.abs(extent.max.x),Math.abs(extent.min.z),Math.abs(extent.max.z))+.35;
    function outside(x,z,P,pad){
      const f=Math.sin(P.h),g=Math.cos(P.h),dx=x-P.x,dz=z-P.z,u=dx*g-dz*f,v=dx*f+dz*g-bodyCenter,W=bodyWidth+pad,L=bodyHalf+pad;
      if(Math.abs(u)>=W||Math.abs(v)>=L)return {x,z,hit:false};
      let a=u,b=v;if(W-Math.abs(u)<L-Math.abs(v))a=(u<0?-1:1)*W;else b=(v<0?-1:1)*L;
      return{x:P.x+a*g+(b+bodyCenter)*f,z:P.z-a*f+(b+bodyCenter)*g,hit:true};
    }
    function tailSafe(p,P,r){if(p.y>P.y+bodyHeight+r||p.y<P.y-r)return p;const q=outside(p.x,p.z,P,r);p.x=q.x;p.z=q.z;return p;}
    function strikeCar(c,P,x,z,force){const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz)||1;const nx=dx/d,nz=dz/d;P.vx=P.vx*.72+nx*force;P.vz=P.vz*.72+nz*force;P.h+=Math.max(-.36,Math.min(.36,(nx*Math.cos(P.h)-nz*Math.sin(P.h))*.30));P.vr=(P.vr||0)+force*.2;onHit({creature:'scorpion'},Math.min(1.6,force*.18));}
    function instances(geometry, material, count) {
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      mesh.castShadow = true; mesh.frustumCulled = false; scene.add(mesh);
      return mesh;
    }
    // Reuse the statue geometry, but separate its eight legs for walking animation.
    const tinted=mat=>{const v=mat.clone();v.color.setHex(0xffffff);return v;};
    const liveShell=tinted(shell),liveJoint=tinted(joint);
    const collect=(obj,local=false,skipLegs=false)=>{const by=new Map(),inv=new THREE.Matrix4().copy(obj.matrixWorld).invert();obj.traverse(o=>{if(!o.isMesh||(skipLegs&&walkLegs.some(l=>o.parent===l.g)))return;let g=o.geometry.clone();g.applyMatrix4(local?new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld):o.matrixWorld);g.deleteAttribute('uv');if(g.index)g=g.toNonIndexed();if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(g);});return [...by].map(([mat,gs])=>({mat,geo:mergeGeometries(gs)}));};
    const cm=collect(root,false,true).map(f=>({mesh:instances(f.geo,f.mat===shell?liveShell:liveJoint,NC),mat:f.mat}));
    const legMeshes=walkLegs.map(l=>({...l,parts:collect(l.g,true).map(f=>({mesh:instances(f.geo,f.mat===shell?liveShell:liveJoint,NC),mat:f.mat}))}));
    const count=NC+spots.length;
    const links=instances(new THREE.SphereGeometry(1,12,8),liveShell,count*6);
    const bulbs=instances(orb,tinted(red),count);
    const barbs=instances(new THREE.ConeGeometry(1,1,10),tinted(red),count);
    // Natural dry chitin: dark charcoal/brown, ochre, and umber, distinct against the red desert.
    const palettes=[[0x302e29,0x645145,0x75402b],[0xbca06e,0x76603e,0x8b5d36],[0x65513d,0x937857,0x6f4732]];
    for(let i=0;i<count;i++){const p=i<NC?palettes[i%3]:[0x302a24,0x584536,0x75402b];if(i<NC){for(const f of [...cm,...legMeshes.flatMap(l=>l.parts)])f.mesh.setColorAt(i,new THREE.Color(f.mat===shell?p[0]:p[1]));}for(let j=0;j<6;j++)links.setColorAt(i*6+j,new THREE.Color(p[0]));bulbs.setColorAt(i,new THREE.Color(p[2]));barbs.setColorAt(i,new THREE.Color(p[2]));}
    for(const mesh of [...cm.map(f=>f.mesh),...legMeshes.flatMap(l=>l.parts.map(f=>f.mesh)),links,bulbs,barbs])if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    const legPose=new THREE.Object3D(),legMatrix=new THREE.Matrix4(),rootInverse=new THREE.Matrix4();
    const footLocal=new V3(),footWorld=new V3(),footTarget=new V3(),footA=new V3(),footB=new V3();
    const footCorrection=new THREE.Quaternion(),footIdentity=new THREE.Quaternion();
    const mist=[],mistPos=new Float32Array(180*3),mistGeo=new THREE.BufferGeometry();
    mistGeo.setAttribute('position',new THREE.BufferAttribute(mistPos,3));
    const mistMat=new THREE.PointsMaterial({color:0xd9d7a1,size:.22,transparent:true,opacity:.34,depthWrite:false});
    if(typeof document!=='undefined'){const cv=document.createElement('canvas');cv.width=cv.height=32;const ctx=cv.getContext('2d');if(ctx){const g=ctx.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,32,32);mistMat.map=new THREE.CanvasTexture(cv);}}
    const mistCloud=new THREE.Points(mistGeo,mistMat);mistCloud.frustumCulled=false;scene.add(mistCloud);mistGeo.setDrawRange(0,0);
    function emitMist(tip,target){const d=target.clone().sub(tip).normalize();for(let j=0;j<24&&mist.length<180;j++){const v=d.clone().multiplyScalar(R(7,10)).add(new V3(R(-.9,.9),R(-.6,.6),R(-.9,.9)));mist.push({p:tip.clone(),v,life:R(.65,1.1)});}}
    function updateMist(dt){for(let i=mist.length-1;i>=0;i--){const p=mist[i];p.life-=dt;if(p.life<=0){mist.splice(i,1);continue;}p.p.addScaledVector(p.v,dt);p.v.multiplyScalar(Math.exp(-1.2*dt));p.v.y-=.7*dt;}mist.forEach((p,i)=>mistPos.set([p.p.x,p.p.y,p.p.z],i*3));mistGeo.attributes.position.needsUpdate=true;mistGeo.setDrawRange(0,mist.length);}
    const axis = new V3(0,1,0), delta = new V3(), bone = new THREE.Object3D();
    function segment(mesh, index, a, b, radius) {
      delta.subVectors(b, a);
      bone.position.lerpVectors(a, b, .5);
      bone.scale.set(radius, delta.length() * (mesh === barbs ? 1 : .64), radius);
      bone.quaternion.setFromUnitVectors(axis, delta.normalize());
      bone.updateMatrix(); mesh.setMatrixAt(index, bone.matrix);
    }
    function sting(c, i, mx, P, dt, scale = 1) {
      const local = (y,z) => new V3(0,y,z).applyMatrix4(mx);
      const fx = Math.sin(P.h), fz = Math.cos(P.h);
      const x = mx.elements[12] - P.x, z = mx.elements[14] - P.z;
      const dx = x*fz-z*fx, dz = x*fx+z*fz;
      // Aim just outside the nearest face of the rotating vehicle footprint.
      const clamp = (v, r) => Math.max(-r, Math.min(v,r));
      const tx = clamp(dx,bodyWidth), tz = bodyCenter+clamp(dz-bodyCenter,bodyHalf);
      const gap = Math.hypot(dx-tx,dz-tz), clearance = .32;
      const k = clearance / Math.max(.001, gap);
      const sx = tx+(dx-tx)*k, sz = tz+(dz-tz)*k;
      const target = new V3(P.x+sx*fz+sz*fx, P.y+1.08, P.z-sx*fx+sz*fz);
      tailSafe(target,P,.27);const base = local(1.55,-2.3), tip = local(4.25,-1.08);
      const high = local(5.6,-2.5), back = local(2.85,-4.3);
      const reach = base.distanceTo(target);c.hitCooldown=Math.max(0,(c.hitCooldown||0)-dt);
      let spray=false;const aim=base.clone().lerp(target,Math.min(1,6.2*scale/Math.max(.01,reach)));
      const attackReach=c.spray?10.5*scale+3:6.2*scale;
      if (!c.fly && !c.crushed && reach < attackReach && Math.abs(P.y-ground(P.x,P.z))<3) {
        c.attackTime = ((c.attackTime || 0) + dt) % 1.15;
        const phase=c.attackTime,raw=phase<.22?0:phase<.42?clamp01((phase-.22)/.20):phase<.54?1:clamp01((1.08-phase)/.54),snap=raw*raw*(3-2*raw);
        if(snap>.88&&!c.hitCooldown&&reach<(c.spray?attackReach:5.8*scale)){c.hitCooldown=c.spray?3.5:2.1;if(c.spray)spray=true;else strikeCar(c,P,mx.elements[12],mx.elements[14],scale>2?8:Math.min(5,3*scale));}

        c.strike=ease(c.strike||0,snap,dt,15);
      } else {c.strike=ease(c.strike||0,0,dt,8);c.attackTime=0;}
      if(!c.fly&&!c.crushed){tip.lerp(aim,c.strike);high.lerp(base.clone().lerp(aim,.75).addScaledVector(axis,1.16*scale),c.strike);back.lerp(base.clone().lerp(aim,.23).addScaledVector(axis,1.65*scale),c.strike);}
      tailSafe(tip,P,.24);tailSafe(high,P,.36);tailSafe(back,P,.36);const bulb = tip.clone().lerp(high,.24);
      bulb.y += .23*scale;tailSafe(bulb,P,.38*scale);
      const curve = new THREE.CubicBezierCurve3(base,back,high,bulb);
      let a = base;
      for(let j=0;j<6;j++){
        const b = tailSafe(curve.getPoint((j+1)/6),P,.38*scale);
        segment(links,i*6+j,a,b,(.212-j*.014)*scale*(c.crushed?.42:1)); a=b;
      }
      segment(bulbs,i,bulb,bulb.clone().lerp(tip,.58),.175*scale*(c.crushed?.42:1));
      segment(barbs,i,bulb,tip,.115*scale*(c.crushed?.42:1));if(spray)emitMist(tip,target);
    }
    const okK = k => { k = ((k % T.N) + T.N) % T.N; return Math.min(k, T.N - k) > 75 && Math.abs(k - (T.N + TENT_K) % T.N) > 25; };
    const newK = avoid => { for (let n = 0; n < 50; n++) { const k = rnd() * T.N | 0; if (!okK(k)) continue; if (avoid) { const q = at(k); if (Math.hypot(q.x - avoid.x, q.z - avoid.z) < 110) continue; } return k; } return T.N >> 1; };
    for(let i=0;i<NC;i++)live.push({k:newK(),o:R(-W,W),dir:pick([-1,1]),v:R(2.6,4.2),wait:R(0,4),size:[.30,.45,.62,.85][i%4],role:i%4,spray:i%3===1,speed:0,along:0,step:0});
    scorpion.tick=(dt,P,t)=>{
      spots.forEach((p,i)=>{const mx=matrixOf({x:p.x,y:ground(p.x,p.z)+.75,z:p.z,ry:p.ry,s:SC});sting(p,NC+i,mx,P,dt,SC/CS);});
      live.forEach((c,i)=>{
        const radius=creatureR*c.size/CS;
        let q=crawlSide(c.k,c.o),x=q.x,z=q.z,y=yAt(x,z),ry=c.heading??q.ry,rx=0,rz=0,sy=1,gait=0;
        const respawn=()=>{c.k=newK(P);c.o=pick([-1,1])*W;c.dir=-Math.sign(c.o);c.wait=R(1,4);c.fly=null;c.crushed=0;c.speed=0;c.along=0;c.heading=undefined;c.strike=0;c.contactPrev=null;c.contactReset=true;};
        if(c.crushed>0){c.crushed-=dt;x=c.deadX;z=c.deadZ;y=yAt(x,z);sy=.15;ry=c.deadH;if(c.crushed<=0)respawn();}
        else if(c.fly){
          const f=c.fly;f.t+=dt;
          if(!f.down){f.vy-=18*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;f.rx+=f.wx*dt;f.rz+=f.wz*dt;const g=yAt(f.x,f.z);if(f.y<g){f.y=g;f.down=f.t;}}
          else {f.rx=turn(f.rx,Math.PI,dt,4);f.rz=ease(f.rz,0,dt,4);if(f.t-f.down>2.5)respawn();}
          x=f.x;y=f.y;z=f.z;ry=f.ry;rx=f.rx;rz=f.rz;
        }else{
          const d=Math.hypot(x-P.x,z-P.z),sp=Math.hypot(P.vx,P.vz);
          c.wait=Math.max(0,c.wait-dt);
          const near=d<26,attack=near&&(c.role===1||c.role===3),avoid=near&&c.role===0;
          if(!near)c.blocked=false;
          if(near&&c.role===2&&Math.abs(c.o)<2&&!c.blocked){c.blocked=true;c.wait=1.5;}
          const left=crawlSide(c.k,c.o-1),right=crawlSide(c.k,c.o+1);
          const bias=Math.hypot(left.x-P.x,left.z-P.z)-Math.hypot(right.x-P.x,right.z-P.z);
          if((attack||avoid)&&Math.abs(bias)>.8){c.dir=(bias>0?1:-1)*(avoid?-1:1);c.wait=0;}
          const ahead=crawlSide(c.k+1,c.o),behind=crawlSide(c.k-1,c.o);
          const longitudinal=Math.hypot(behind.x-P.x,behind.z-P.z)-Math.hypot(ahead.x-P.x,ahead.z-P.z);
          const targetSpeed=c.wait>0?0:c.dir*(attack?Math.min(7.2,3.2+2*d/15):avoid?5:c.v);
          c.want=ease(c.want||0,targetSpeed,dt,3.2);c.speed=ease(c.speed,c.want,dt,5);c.along=ease(c.along,attack?Math.max(-3,Math.min(3,longitudinal*1.5)):0,dt,3);
          c.o+=c.speed*dt;c.k+=c.along*dt/Math.max(.1,T.ds);
          if(Math.abs(c.o)>W){c.o=Math.sign(c.o)*W;c.dir=-Math.sign(c.o);if(!near&&c.wait===0)c.wait=R(1.2,4);if(d>140)respawn();}
          q=crawlSide(c.k,c.o);x=q.x;z=q.z;y=yAt(x,z);
          gait=Math.min(1,Math.hypot(c.speed,c.along)/3);c.step+=dt*Math.hypot(c.speed,c.along)*(c.sr||(c.sr=6.2832*.62/(2*.27*Math.max(.6,Math.hypot(legMeshes[0].foot.x,legMeshes[0].foot.z)*c.size))));
          const vx=Math.cos(q.ry)*c.speed+Math.sin(q.ry)*c.along,vz=-Math.sin(q.ry)*c.speed+Math.cos(q.ry)*c.along;
          let want=Math.hypot(vx,vz)>.1?Math.atan2(vx,vz):ry;
          if(attack&&d<10)want=Math.atan2(P.x-x,P.z-z);
          c.turnTo=turn(c.turnTo??want,want,dt,5);c.heading=turn(c.heading??want,c.turnTo,dt,4);ry=c.heading+Math.sin(c.step)*.045*gait;
          y+=(.5+.5*Math.sin(c.step*2))*gait*.03;c.sway=Math.sin(c.step+.8)*.035*gait;
          const sweep=c.contactPrev&&sweepContact(c.contactPrev,{x,y:y+radius*.45,z},previousContactCar,P,contactShape(),radius+.07,radius*.45);
          const contact=sweep&&Math.abs(sweep.normal.y)<.5?{x:sweep.point.x,z:sweep.point.z,hit:true}:outside(x,z,P,radius+.07);
          if(contact.hit&&Math.abs(P.y-y)<2.7){
            if(sp>3){
              if(c.size<=.45){c.crushed=3;c.deadX=contact.x;c.deadZ=contact.z;c.deadH=ry;sy=.15;onHit({creature:'scorpion'},.12);}
              else{strikeCar(c,P,x,z,Math.min(7,2+sp*.10));c.fly={x:contact.x,y,z:contact.z,vx:P.vx*.42+R(-1,1),vy:2.5+sp*.09,vz:P.vz*.42+R(-1,1),ry,rx:0,rz:0,wx:R(-5,5),wz:R(-5,5),t:0};}
            }
            x=contact.x;z=contact.z;y=yAt(x,z);
            const dx=x-q.x,dz=z-q.z;c.o+=dx*Math.cos(q.ry)-dz*Math.sin(q.ry);c.k+=(dx*Math.sin(q.ry)+dz*Math.cos(q.ry))/Math.max(.1,T.ds);
          }
        }
        // Keep bodies outside the rotating car footprint, including when airborne.
        if(y<P.y+bodyHeight+2&&y+3>P.y){const safe=outside(x,z,P,radius);if(safe.hit){x=safe.x;z=safe.z;if(c.fly){c.fly.x=x;c.fly.z=z;}}}
        if(c.fly&&c.contactPrev){const impact=sweepContact(c.contactPrev,{x,y:y+radius*.45,z},previousContactCar,P,contactShape(),radius,radius*.45);if(impact){const q=reboundContact({x:c.fly.vx,y:c.fly.vy,z:c.fly.vz},{x:P.vx,y:P.vy||0,z:P.vz},impact.normal,.24);x=c.fly.x=impact.point.x;y=c.fly.y=impact.point.y-radius*.45;z=c.fly.z=impact.point.z;c.fly.vx=q.x;c.fly.vy=q.y;c.fly.vz=q.z;}}
        c.contactPrev=c.contactReset?null:{x,y:y+radius*.45,z};c.contactReset=false;
        if(!c.fly&&!c.crushed&&Math.hypot(x-P.x,z-P.z)<55){const tilt=groundTilt(yAt,x,z,ry,Math.max(.12,c.size*1.7),Math.max(.12,c.size*1.4),dt,c.groundTilt||(c.groundTilt={pitch:0,roll:0}));rx=tilt.pitch;rz=tilt.roll+(c.sway||0);if(gait>.1)bendPlants(x,z,Math.max(.3,radius*.65),Math.min(.65,.2+gait*.45));}else if(c.groundTilt){c.groundTilt.pitch=c.groundTilt.roll=0;}
        const mx=matrixOf({x,y,z,ry,rx,rz,s:c.size,sy});cm.forEach(f=>f.mesh.setMatrixAt(i,mx));
        // Plant each foot against its own terrain sample, retaining the existing gait and hip attachment.
        const plantFeet=!c.fly&&!c.crushed&&Math.hypot(x-P.x,z-P.z)<55;
        if(plantFeet)rootInverse.copy(mx).invert();
        for(const l of legMeshes){
          const phase=c.step-l.i*1.35+(l.s>0?Math.PI:0);
          legPose.position.copy(l.g.position);/* owner 2026-12-27: a real walk. Each foot stays put while the body passes over it (62% of its step), then swings forward in one smooth arc; the legs follow each other in a wave */const u=((phase/6.2832)%1+1)%1,st=u<.62,w_=st?0:(u-.62)/.38,fore=st?1-2*u/.62:-1+2*w_*w_*(3-2*w_),lift=st?0:Math.sin(w_*Math.PI);legPose.rotation.set(0,-Math.sign(l.s)*fore*gait*.27,l.s*lift*gait*.16,'YXZ');
          if(plantFeet){
            footLocal.copy(l.foot).applyQuaternion(legPose.quaternion).add(legPose.position);
            footWorld.copy(footLocal).applyMatrix4(mx);
            const targetY=yAt(footWorld.x,footWorld.z)+.015+c.size*.42*lift*gait;
            if(Number.isFinite(targetY)){
              footTarget.copy(footWorld);footTarget.y=targetY;footTarget.applyMatrix4(rootInverse);
              footA.copy(footLocal).sub(legPose.position).normalize();footB.copy(footTarget).sub(legPose.position).normalize();
              if(footB.lengthSq()>.5){footCorrection.setFromUnitVectors(footA,footB);const angle=footCorrection.angleTo(footIdentity);if(angle>.22)footCorrection.slerp(footIdentity,1-.22/angle);legPose.quaternion.premultiply(footCorrection);}
            }
          }
          legPose.updateMatrix();legMatrix.multiplyMatrices(mx,legPose.matrix);for(const f of l.parts)f.mesh.setMatrixAt(i,legMatrix);
        }
        sting(c,i,mx,P,dt,c.size/CS);
      });
      updateMist(dt);[...cm.map(f=>f.mesh),...legMeshes.flatMap(l=>l.parts.map(f=>f.mesh)),links,bulbs,barbs].forEach(m=>{m.instanceMatrix.needsUpdate=true;});
    };
    scorpion.live = live;
  }
  // Breakable boulders inside the outer fence, reachable before the course limit.
  for(let i=0;i<108;i++){
    const a=i/108*Math.PI*2, f=R(.951,.978), x=EDGE_X*f*Math.cos(a), z=EDGE_Z*f*Math.sin(a);
    const o=rock(x,z,R(.85,2.25),.23,true);o.edgeRock=true;
  }
  rocks.forEach((list, v) => scatter(rockGeo(v), rockMat, list, {cast: true, cell: 110}));

  // ---------- tyre walls round the outside of the turns ----------
  {
    const tyres = [];
    const geo = new THREE.TorusGeometry(.41, .2, 16, 48).rotateX(Math.PI / 2); geo.scale(1, 1.05, 1);
    { const p = geo.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const rad=Math.hypot(p.getX(i),p.getZ(i)),a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),outer=rad>.51;const groove=outer&&Math.abs(Math.sin(a*24+y*20))<.22;const dust=.12+.20*hash(Math.floor(a*21),Math.floor(y*50));const v=(groove?.43:rad<.32?.55:.78)+dust;C.push(v*.54,v*.50,v*.44);if(groove){p.setX(i,p.getX(i)*.977);p.setZ(i,p.getZ(i)*.977);} } geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); }
    for (const out of [-1, 1]) {
      let last = null;
      for (let k = 0; k < T.N * 2; k++) {
        const i = k >> 1, a = at(i), b = at(i + 1), f = (k & 1) * .5, bend = a.k;
        if (!(bend * out < 0 && Math.abs(bend) > .011)) continue;                          // the outside of a turn only
        const o = out * (HALF + 2.9), pa = side(i, o), pb = side(i + 1, o), x = pa.x + (pb.x - pa.x) * f, z = pa.z + (pb.z - pa.z) * f;
        if (T.dist(x, z) < HALF + 2 || crowdSpot(x, z) || runOff(x, z)) continue;
        if (last && Math.hypot(x - last.x, z - last.z) < 1.27) continue;
        last = {x, z}; const y = ground(x, z), stack = [0, 1, 2].map(n => ({x: x + R(-.04, .04), z: z + R(-.04, .04), y: y + .19 + n * .41, ry: R(0, 6), c: 0x17161a}));
        tyres.push(...stack); knock(x, z, .62, 1.3, stack, .95);
      }
    }
    geo.computeVertexNormals();scatter(geo, std({vertexColors:true,roughness:.94,envMapIntensity:.22}), tyres, {cast:true,cell:70});
  }

  // ---------- lettering ----------
  function board(w, h, lines, bg, fg, rim = fg, vintage = false) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const x = cv.getContext('2d'), H = cv.height;
    x.fillStyle = bg; x.fillRect(0, 0, 1024, H); x.strokeStyle = rim; x.lineWidth = H * .045; x.strokeRect(H * .07, H * .07, 1024 - H * .14, H * .86);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    const sizes = lines.length > 1 ? [.44, .2] : [.56], ys = lines.length > 1 ? [.39, .72] : [.52];
    lines.forEach((t, i) => { x.font = '900 ' + H * sizes[i] * .94 + 'px ' + SIGN_FONT; x.save(); x.globalAlpha=.4; x.fillStyle='#2a1a10'; x.fillText(t, 512+H*.012, H * ys[i]+H*.016, 1024 - H * .34); x.restore(); x.fillText(t, 512, H * ys[i], 1024 - H * .34); });
    weatherSign(x,1024,H,lines.join('').length*31+Math.round(w*10));
    // Dust and sun-bleached edges only; keep all warnings and approved lettering unobscured.
    for(let n=0;n<48;n++){const u=8+(n*71.7)%1008,v=n%2?H*.025:H*.94;x.fillStyle=n%3?'rgba(196,165,118,.16)':'rgba(42,32,23,.13)';x.fillRect(u,v,2+n%7,Math.max(1,H*.018));}
    // ARC-005/006: original weathered enamel treatment, not a photographic decal.
    if (false) {
      for(let n=0;n<155;n++){const u=5+(n*97.31)%1014,edge=n%4, d=2+(n*13)%Math.max(4,H*.065);
        const px=edge===0?d:edge===1?1024-d:u, py=edge===2?d:edge===3?H-d:(n*71.3)%H;
        x.fillStyle=n%3?'rgba(89,47,29,.33)':'rgba(213,191,156,.48)';
        x.fillRect(px,py,2+n%10,1+n%6);
      }
      for(const u of [H*.10,1024-H*.10])for(const v of [H*.10,H*.90]){
        x.fillStyle='#704733';x.beginPath();x.arc(u,v,H*.024,0,Math.PI*2);x.fill();
        x.fillStyle='#3e3b35';x.beginPath();x.arc(u,v,H*.012,0,Math.PI*2);x.fill();
      }
    }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const g = new THREE.Group(), face = std({map: tex, roughness: .95, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .06});
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + .08, h + .08, .06), std({color: 0x3a302a})); g.add(back);
    for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), face); f.position.z = s * .035; if (s < 0) f.rotation.y = Math.PI; g.add(f); }
    back.castShadow = true; back.receiveShadow=true; return g;
  }
  const steel = std({color: 0x8b8e8e, metalness: .5, roughness: .78, envMapIntensity: .5});
  const bar = (list, a, b, r) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); list.push(g); };

  // ---------- the start and finish arch ----------
  let gantry=null;
  {
    const s = at(0), ry = Math.atan2(s.tx, s.tz), g = new THREE.Group(), parts = [], X = HALF + 2, W = .45, foot=o=>ground(side(0,o).x,side(0,o).z)-s.y-.12, bases=[foot(-X),foot(X)], damage=createGantryDamage(X,bases);
    const truss = (from, to, u, v, bays) => {                                         // a square box girder between two points
      const corners = t => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => from.clone().lerp(to, t).addScaledVector(u, a * W).addScaledVector(v, b * W));
      for (let i = 0; i < bays; i++) { const a = corners(i / bays), b = corners((i + 1) / bays); for (let k = 0; k < 4; k++) { bar(parts, a[k], b[k], .08); bar(parts, a[k], a[(k + 1) % 4], .045); bar(parts, i % 2 ? a[k] : a[(k + 1) % 4], i % 2 ? b[(k + 1) % 4] : b[k], .04); } }
      const e = corners(1); for (let k = 0; k < 4; k++) bar(parts, e[k], e[(k + 1) % 4], .045);
    };
    for (const o of [-X, X]) {
      const base=foot(o);truss(new V3(o, base, 0), new V3(o, 9.4, 0), new V3(1, 0, 0), new V3(0, 0, 1), 9);
      const plate = new THREE.BoxGeometry(1.5, .2, 1.5); plate.translate(o, base + .25, 0); parts.push(plate);
      // Riveted foot plates and reinforced lower gussets, rather than bare tubes.
      for(const dx of [-.55,.55])for(const dz of [-.55,.55]){const bolt=new THREE.CylinderGeometry(.105,.105,.15,6);bolt.translate(o+dx,base+.42,dz);parts.push(bolt);}
      for(const sd of [-1,1]){bar(parts,new V3(o+sd*.66,base+.3,0),new V3(o,base+1.6,0),.11);}
    }
    truss(new V3(-X, 8.9, 0), new V3(X, 8.9, 0), new V3(0, 1, 0), new V3(0, 0, 1), 20);
    const merged=mergeGeometries(parts);parts.forEach(p=>p.dispose());
    const pos=merged.attributes.position,original=Float32Array.from(pos.array),colors=new Float32Array(pos.count*3);
    const clean=new THREE.Color(0x827e72),rust=new THREE.Color(0x79503a),dark=new THREE.Color(0x4e4d46),c=new THREE.Color();
    for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),noise=.5+.5*Math.sin(x*13.1+y*7.7+z*19.3)*Math.sin(y*4.3-z*9.1);c.copy(clean).lerp(rust,Math.min(.88,noise*.7+(y<1.8?.2:0))).lerp(dark,.10+.13*Math.sin(y*21+x*4));colors.set([c.r,c.g,c.b],3*i);}
    merged.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const frame = new THREE.Mesh(merged,std({vertexColors:true,metalness:.58,roughness:.82,envMapIntensity:.45})); frame.castShadow=frame.receiveShadow=true;g.add(frame);
    const sign = board(19, 2.4, ['DYLAN’S OFF ROAD TRACK'], '#30261b', '#f6e9c4', '#b85432',true); sign.position.set(0,7.3,0);g.add(sign);
    const trimMat=std({color:0x645043,metalness:.6,roughness:.78});
    for(const sy of [-1,1]){const edge=new THREE.Mesh(new THREE.BoxGeometry(19.16,.09,.14),trimMat);edge.position.set(0,sy*1.24,0);sign.add(edge);}
    for(const x of [-9.5,-4.75,0,4.75,9.5])for(const y of [-1.13,1.13]){const rivet=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.10,6).rotateX(Math.PI/2),trimMat);rivet.position.set(x,y,0);sign.add(rivet);}
    const moving=[];
    // chequered flags on the posts
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 64; const x = cv.getContext('2d'); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f2eee0'; x.fillRect(i * 16, j * 16, 16, 16); }
    const flagTex = new THREE.CanvasTexture(cv); flagTex.colorSpace = THREE.SRGBColorSpace;
    for (const o of [-X, X]) {
      const geo = new THREE.PlaneGeometry(2.4, 1.6, 12, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3.4) * .18 * (p.getX(i) + 1.2) / 2.4); geo.computeVertexNormals();
      const f = new THREE.Mesh(geo, std({map: flagTex, side: THREE.DoubleSide})); f.position.set(o + 1.25, 10.9, 0); f.castShadow = true; g.add(f);moving.push({node:f,home:f.position.clone()});
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.6, 6), steel); pole.position.set(o, 10.4, 0); g.add(pole);moving.push({node:pole,home:pole.position.clone()});
    }
    g.position.set(s.x,s.y,s.z);g.rotation.y=ry;scene.add(g);g.updateMatrixWorld(true);
    const contacts=[],point=new V3(),a=new V3(),b=new V3(),temp=new V3(),axisX=new V3(),axisY=new V3(),axisZ=new V3(),mat=new THREE.Matrix4();
    const unregister=o=>{const k=key(o.x,o.z),list=solid.get(k);if(list){const i=list.indexOf(o);if(i>=0)list.splice(i,1);if(!list.length)solid.delete(k);}};
    // One grid entry per short physical segment, including the lowered crossbeam.
    // Elevated members do not obstruct a car beneath them.
    function collider(x,y,z,top,bottom,r,sd){
      const o={x,z,r,top,minY:bottom,hit:0,gantry:true};
      o.onImpact=(P,sp,normalSpeed)=>{const localZ=Math.cos(ry)*P.vz+Math.sin(ry)*P.vx;if(damage.impact(sd,normalSpeed??sp,localZ)){o.lastImpact=damage.s.hits;}return false;};
      contacts.push(addSolid(o));
    }
    const worldPoint=(x,y,z,out)=>g.localToWorld(damage.deform(x,y,z,out));
    function refreshContacts(){
      for(const o of contacts)unregister(o);contacts.length=0;
      for(const sd of [-1,1]){const x=sd*X,base=foot(x);for(let j=0;j<6;j++){const lo=base+(8.9-base)*j/6,hi=base+(8.9-base)*(j+1)/6;worldPoint(x,lo,0,a);worldPoint(x,hi,0,b);point.copy(a).lerp(b,.5);collider(point.x,point.y,point.z,Math.max(a.y,b.y)+.55,Math.min(a.y,b.y)-.55,.70+.5*Math.hypot(a.x-b.x,a.z-b.z),sd);}}
      for(let j=0;j<=20;j++){const x=-X+2*X*j/20;worldPoint(x,8.9,0,point);collider(point.x,point.y,point.z,point.y+.60,point.y-.60,.83,x);}
      // Face panel is mounted under the moving header, not an invisible original wall.
      for(let j=0;j<=12;j++){const x=-9.5+19*j/12;point.set(x,0,0).applyQuaternion(sign.quaternion).add(sign.position);g.localToWorld(point);collider(point.x,point.y,point.z,point.y+1.3,point.y-1.3,.82,x);}
    }
    function updateGantry(dt){
      if(!damage.tick(dt))return;
      for(let i=0;i<pos.count;i++){damage.deform(original[3*i],original[3*i+1],original[3*i+2],temp);pos.setXYZ(i,temp.x,temp.y,temp.z);}
      pos.needsUpdate=true;merged.computeVertexNormals();merged.computeBoundingSphere();
      damage.deform(-X,8.9,0,a);damage.deform(X,8.9,0,b);axisX.copy(b).sub(a).normalize();
      const tilt=(damage.s.angle[0]+damage.s.angle[1])*.5;
      axisY.set(0,Math.cos(tilt),Math.sin(tilt));axisZ.crossVectors(axisX,axisY).normalize();axisY.crossVectors(axisZ,axisX).normalize();
      sign.quaternion.setFromRotationMatrix(mat.makeBasis(axisX,axisY,axisZ));sign.position.copy(a).lerp(b,.5).addScaledVector(axisY,-1.6);
      for(const m of moving){damage.deform(m.home.x,m.home.y,m.home.z,m.node.position);m.node.rotation.x=(m.home.x<0?damage.s.angle[0]:damage.s.angle[1]);}
      g.updateMatrixWorld(true);refreshContacts();
    }
    refreshContacts();gantry={damage,update:updateGantry,root:g};
  }

  // Keep upright sign faces at their approved height on level ground, but seat each post
  // independently into the actual height field. Local offsets use the sign's yaw.
  function signFoot(x,z,y,yaw,lx,lz=0){
    return ground(x+Math.cos(yaw)*lx+Math.sin(yaw)*lz,z-Math.sin(yaw)*lx+Math.cos(yaw)*lz)-y;
  }

  // ---------- sponsor boards ----------
  {
    const SPONSORS = [
      [['DEBBIE’S BAKERY', 'BREAD · CAKES · PETIT FOURS'], '#f3e6c8', '#6a1f18'],
      [['SAGUARO TIRE CO.', 'WE PATCH WHILE YOU WAIT'], '#3f5a46', '#ecdcb0'],
      [['SCORPION FUEL', 'STINGS ON THE STRAIGHTS'], '#34302c', '#d9663f'],
      [['RED MESA MOTOR OIL', 'BUILT FOR THE DUST'], '#9a4630', '#f0dfb8'],
      [['COCONUT CRAB COLA', 'ICE COLD AT THE FINISH'], '#3d7078', '#f3e4c0']];
    const post = new THREE.CylinderGeometry(.07, .07, 2.2, 6), wood = supportWood;
    const sign = (k, o, i, turn, big = 2.05) => {
      const q = side(k, o), y = ground(q.x, q.z), [lines, bg, fg] = SPONSORS[i % SPONSORS.length];
      const yaw=q.ry+Math.PI+turn, base=y-.05;
      const feet=[-1,1].map(s=>signFoot(q.x,q.z,base,yaw,s*2.3*big,-.09));
      const lift=Math.max(0,...feet.map(v=>v-.05));
      const g = new THREE.Group(), b = board(5.4 * big, 1.6 * big, lines, bg, fg); b.position.y = 1.75 * big+lift; g.add(b);
      for (const [i,s] of [-1,1].entries()) { const low=feet[i]-.2*big-.05, high=2*big+lift, p=new THREE.Mesh(post,wood); p.position.set(s*2.3*big,(low+high)/2,-.09); p.scale.set(big,(high-low)/2.2,big); p.castShadow=true; g.add(p); }
      g.position.set(q.x,base,q.z); g.rotation.order='YXZ'; g.rotation.y=yaw; scene.add(g);
      knock(q.x, q.z, 1.6 * big, 2.8, [{obj: g, x: q.x, y: y - .05, z: q.z, rx: 0, ry: g.rotation.y, rz: 0, flat: true}], .9);
    };
    // along the start straight, angled to face the driver
    [-96, -64, -30, 34, 66].forEach((k, i) => sign(k, HALF + 4.6, i, .55));
    [34, 68].forEach((k, i) => sign(k, -HALF - 4.8, i + 2, -.55));
    // and here and there round the lap
    [.17, .3, .43, .57, .7, .84].forEach((f, i) => { const k = Math.round(f * T.N); for (const o of [HALF + 5, -HALF - 5]) { const q = side(k, o); if (T.dist(q.x, q.z) > HALF + 4 && Math.hypot(q.x - PIT.x, q.z - PIT.z) > PIT.R + 6) { sign(k, o, i, o > 0 ? .6 : -.6); break; } } });
  }

  // Large warning boards at the approach and around the sand-pit lip.
  {
    const warning=(x,z,yaw,lines)=>{
      const base=ground(x,z),feet=[-2.6,2.6].map(sx=>signFoot(x,z,base,yaw,sx)),lift=Math.max(0,...feet);
      const g=new THREE.Group(),caution=/WARNING|CAUTION/.test(lines[0]),m=board(caution?5.8:7,caution?2.3:2.8,lines,caution?'#d8d1bb':'#a54836',caution?'#29251e':'#f4e7cc',caution?'#795240':'#dec6a2',true);
      m.position.y=3.35+lift;g.add(m);
      for(const [i,sx] of [-2.6,2.6].entries()){const low=feet[i]-.18,high=3.5+lift;const p=new THREE.Mesh(new THREE.CylinderGeometry(.10,.13,high-low,8),steel);p.position.set(sx,(high+low)/2,0);p.castShadow=true;g.add(p);}
      g.position.set(x,base,z);g.rotation.y=yaw;scene.add(g);knock(x,z,1.9,3.7+lift,[{obj:g,x,y:g.position.y,z,rx:0,ry:yaw,rz:0,flat:true}],.97);
    };
    warning(PIT_JUMP.x-11,-52,Math.PI,['DANGER · MONSTER PIT','JUMP AHEAD →']);
    warning(PIT_JUMP.x+11,-34,Math.PI,['WARNING','SINKING SAND']);
    for(const a of [.15,2.25,4.35]){const x=PIT.x+Math.cos(a)*(PIT.R+6),z=PIT.z+Math.sin(a)*(PIT.R+6);warning(x,z,Math.atan2(x-PIT.x,z-PIT.z),['DANGER','DEEP MONSTER PIT']);}
    for(let i=0;i<6;i++){const a=i*Math.PI/3,x=EDGE_X*.80*Math.cos(a),z=EDGE_Z*.80*Math.sin(a);warning(x,z,Math.atan2(-x,-z),['CAUTION','OUTER COURSE LIMIT AHEAD']);}
  }
  // ---------- the crowd by the finish ----------
  {
    function person(v) {
      let s = 31 + v * 613; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, of = a => a[r() * a.length | 0];
      const skin = of([0xc4906c, 0xa9745a, 0xdba882, 0x8a5a3c, 0xb98262]), hair = of([0x2a1e16, 0x5a3f2a, 0x8a6a3c, 0x8d8781, 0x17120f]);
      const shirt = of([0xb3261c, 0x2a5a8c, 0xf1ede2, 0x3e6b42, 0xd9962a, 0x26262a, 0x7a3b6a]), legs = of([0x3b4a66, 0x8f8266, 0x2e2c2a, 0x6a5a44]), shoe = of([0x1c1a1a, 0x5a3a24, 0xd8d4c8]);
      const wide = .9 + r() * .22, shorts = r() < .45, list = [];
      const T_ = [[.90, .140, .09, .11], [1.0, .165, .105, .11], [1.1, .150, .10, .09], [1.22, .165, .118, .10], [1.36, .195, .128, .112], [1.45, .19, .10, .10], [1.50, .10, .07, .07]].map(([y, w, f, b]) => [y, w * wide, f * wide, b * wide]);
      list.push(trunkGeo(T_, i => i < 1 ? legs : i === 1 ? 0x2a2420 : shirt));
      for (const x of [-1, 1]) {
        list.push(limbGeo([[x * .085, .94, 0, .085 * wide], [x * .095, .68, .004, .068], [x * .10, .50, .008, .05], [x * .105, .34, -.012, .054], [x * .11, .09, -.01, .036]], i => shorts && i > 1 ? skin : legs));
        list.push(limbGeo([[x * .11, .06, -.06, .045, .04], [x * .11, .06, .02, .062, .058], [x * .112, .035, .14, .05, .03]], () => shoe, 7));
      }
      const pose = v % 5;                                                                   // arms down, waving, cheering, hands on hips, shading the eyes
      for (const x of [-1, 1]) {
        const up = pose === 2 || (pose === 1 && x > 0), sh = [x * .2 * wide, 1.40, 0];
        const [el, wr] = up ? [[x * .38, 1.55, .02], [x * .42, 1.82, .05]] : pose === 3 ? [[x * .40, 1.17, -.04], [x * .19, 1.01, .03]] : pose === 4 && x < 0 ? [[x * .34, 1.36, .2], [x * .1, 1.62, .15]] : [[x * .27, 1.13, -.01], [x * .29, .87, .04]];
        list.push(limbGeo([[...sh, .06], [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2, el[2] / 2, .048], [...el, .036]], () => shirt, 7));
        list.push(limbGeo([[...el, .037], [(el[0] + wr[0]) / 2, (el[1] + wr[1]) / 2, (el[2] + wr[2]) / 2, .033], [...wr, .022]], () => skin, 7));
        list.push(limbGeo([[...wr, .024], [wr[0] + (wr[0] - el[0]) * .2, wr[1] + (wr[1] - el[1]) * .2, wr[2] + (wr[2] - el[2]) * .2, .036, .018], [wr[0] + (wr[0] - el[0]) * .36, wr[1] + (wr[1] - el[1]) * .36, wr[2] + (wr[2] - el[2]) * .36, .01]], () => skin, 7));
      }
      // head: neck, jaw, cheeks and brow, with a nose, eyes, ears and hair or a hat
      list.push(limbGeo([[0, 1.47, 0, .052], [0, 1.58, .005, .046]], () => skin));
      list.push(trunkGeo([[1.545, .030, .072, .02], [1.57, .058, .088, .05], [1.61, .072, .09, .075], [1.645, .078, .092, .092], [1.68, .078, .096, .098], [1.72, .072, .082, .095], [1.755, .045, .05, .065]], () => skin));
      list.push(limbGeo([[0, 1.665, .088, .011], [0, 1.625, .112, .017], [0, 1.615, .09, .012]], () => skin, 6));
      list.push(limbGeo([[-.026, 1.592, .089, .006], [0, 1.589, .096, .007], [.026, 1.592, .089, .006]], () => 0x8a463c, 5));
      const shades = r() < .4;
      for (const x of [-1, 1]) {
        list.push(limbGeo([[x * .012, 1.657, .094, shades ? .016 : .006], [x * .048, 1.657, .086, shades ? .016 : .006]], () => shades ? 0x101014 : 0x2a1c14, 6));
        list.push(limbGeo([[x * .079, 1.665, 0, .008, .016], [x * .087, 1.64, -.004, .008, .02], [x * .078, 1.615, 0, .006, .012]], () => skin, 6));
      }
      list.push(trunkGeo([[1.63, .070, -.03, .104], [1.69, .086, -.01, .11], [1.73, .083, .075, .108], [1.77, .062, .062, .082], [1.79, .025, .025, .035]], () => hair));
      if (r() < .3) list.push(limbGeo([[0, 1.62, -.07, .07, .05], [0, 1.45, -.09, .06, .035], [0, 1.36, -.085, .025]], () => hair));   // long hair
      const hat = r(), hc = of([0xc9b27a, 0xe8e0cc, 0xa5301f, 0x24384e]);
      if (hat < .35) list.push(trunkGeo([[1.73, .185, .19, .19], [1.745, .175, .18, .18], [1.75, .09, .1, .11], [1.80, .083, .09, .10], [1.825, .05, .055, .065]], () => hc));
      else if (hat < .6) list.push(trunkGeo([[1.73, .088, .10, .112], [1.77, .078, .09, .10], [1.805, .04, .05, .055]], () => hc), limbGeo([[0, 1.735, .08, .075, .008], [0, 1.728, .175, .045, .005]], () => hc, 7));
      return join(list);
    }
    // a wooden stand in three tiers along the outside of the straight, with hay bales in front
    // 2026-12-26: one small stand on posts that reach the ground, a handful of people, and the whole thing comes down together when it is hit
    const wood = supportWood, k0 = -36, k1 = -24, tiers = [[HALF + 5.6, .45], [HALF + 6.7, 1.0], [HALF + 7.8, 1.55]];
    const m = side((k0 + k1) / 2, 0), bays=[], people = Array.from({length: 10}, () => []);let pn=0;
    for(let k=k0;k<k1;k+=4){const a0=side(k,0),a1=side(k+4,0),bayLen=Math.max(1,Math.hypot(a1.x-a0.x,a1.z-a0.z)),q=side(k+2,-HALF-6.7),yaw=q.ry,ux=Math.sin(yaw),uz=Math.cos(yaw);let floor=-1e9;for(const d of[HALF+5,HALF+8.4])for(const e of[k,k+2,k+4]){const c=side(e,-d);floor=Math.max(floor,ground(c.x,c.z));}
      const parts=[],piece=(x,y,z,w,h,d,rx=0,flat=true)=>{const obj=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wood);obj.position.set(x,y,z);obj.rotation.set(rx,yaw,0);obj.castShadow=obj.receiveShadow=true;scene.add(obj);parts.push({obj,x,y,z,ry:yaw,rx,rz:0,flat,radius:Math.min(w,h,d)*.5+.05});};
      for(const[d,h]of tiers){const c=side(k+2,-d);for(let j=0;j<4;j++)piece(c.x+uz*(j-1.5)*.27,floor+h-.04,c.z-ux*(j-1.5)*.27,.25,.07,bayLen*(.985+.02*hash(j,k)));piece(c.x+uz*.55,floor+h-.3,c.z-ux*.55,.05,.42,bayLen);
        for(const e of[-1,1]){const x=c.x+ux*e*(bayLen*.5-.15),z=c.z+uz*e*(bayLen*.5-.15),g0=ground(x,z)-.25,H=floor+h-.08-g0;piece(x,g0+H/2,z,.13,H,.13,0,false);}}
      {const c=side(k+2,-tiers[2][0]-.65),h=tiers[2][1];for(const y of[.55,1.05])piece(c.x,floor+h+y,c.z,.06,.13,bayLen);for(const e of[-1,0,1]){const x=c.x+ux*e*(bayLen*.5-.12),z=c.z+uz*e*(bayLen*.5-.12),g0=ground(x,z)-.25,H=floor+h+1.12-g0;piece(x,g0+H/2,z,.1,H,.1,0,false);}}
      const o=knock(q.x,q.z,Math.max(1.6,bayLen*.55),floor-ground(q.x,q.z)+3.2,parts,.82);bays.push(o);o.crew=[];
      for(const[t,e]of k===k0?[[0,-.2],[2,.25]]:k===k0+4?[[1,-.25],[2,.1],[0,.3]]:[[1,.05],[2,-.3]]){const[d,h]=tiers[t],c=side(k+2,-d),x=c.x+ux*e*bayLen,z=c.z+uz*e*bayLen,p={x,z,y:floor+h,ry:yaw+Math.PI/2+R(-.4,.4),s:R(.93,1.08),radius:.35};people[(pn+=3)%10].push(p);o.crew.push(p);}
    }
    for(const o of bays)o.mates=bays;
    const skinMat = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .85, flatShading: true});
    people.forEach((list, v) => {if(list.length)scatter(person(v), skinMat, list, {cast: true, cell: 200});});
    for(const o of bays)o.parts.push(...o.crew);   // whoever is standing on it tumbles off with the boards
    const bale = new THREE.BoxGeometry(.95, .8, 1.5, 6, 5, 9), p = bale.attributes.position, C = [];
    for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i) + R(-.025, .025), p.getY(i) + R(-.025, .025), p.getZ(i) + R(-.025, .025)); const strap = Math.abs(Math.abs(p.getZ(i)) - .42) < .09; COL.set(strap ? 0x5a4020 : pick([0xd9b45a, 0xc29a44, 0xe6c773, 0xb0893c])); C.push(COL.r, COL.g, COL.b); }
    bale.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); bale.computeVertexNormals();
    const bales = [];
    for (let k = k0 - 4; k <= k1 + 2; k += 1.5) {
      const i = Math.floor(k), a = side(i, -HALF - 3.6), b = side(i + 1, -HALF - 3.6), f = k - i, x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
      bales.push({x, z, y: ground(x, z) + .36, ry: a.ry + R(-.05, .05)});
    }
    // Reuse the same bale mesh, collision and positions; fine straw flecks in a single shared map.
    const hc=document.createElement('canvas');hc.width=256;hc.height=256;const hg=hc.getContext('2d');hg.fillStyle='#dedbd1';hg.fillRect(0,0,256,256);
    for(let j=0;j<1200;j++){const x=(j*47.71)%256,y=(j*91.17)%256;hg.strokeStyle=j%3?'rgba(105,94,72,.19)':'rgba(255,255,250,.25)';hg.lineWidth=.6;hg.beginPath();hg.moveTo(x,y);hg.lineTo(x+1+Math.sin(j)*2,y+3+j%8);hg.stroke();}
    const haySurface=new THREE.CanvasTexture(hc);haySurface.colorSpace=THREE.SRGBColorSpace;
    const baleMat=new THREE.MeshStandardMaterial({vertexColors:true,map:haySurface,roughness:1,flatShading:true});for(const p of bales){const obj=new THREE.Mesh(bale,baleMat);obj.position.set(p.x,p.y,p.z);obj.rotation.y=p.ry;obj.castShadow=true;scene.add(obj);knock(p.x,p.z,.8,1.2,[{...p,obj,rx:0,rz:0,radius:.4}],.91);}
  }

  // ---------- bumping and knocking ----------
  const place = part => { if (part.obj) { part.obj.position.set(part.x, part.y, part.z); part.obj.rotation.set(part.rx, part.ry, part.rz); } else { part.mesh.setMatrixAt(part.i, matrixOf(part)); part.mesh.instanceMatrix.needsUpdate = true; } };
  // Share cut stems and pale cross-sections. Only broken plants need individual meshes.
  const stem = new THREE.CylinderGeometry(.87, 1, 1, 16);
  const stemMats = [std({color:0x56783b}), std({color:0xd9d58d}), std({color:0xc5bc76})];
  const brokenBark=std({color:0x69513b,roughness:1}), brokenCut=std({color:0xc3a173,roughness:1});
  // Vertical support of a capped cylinder at its current XYZ Euler orientation.
  // The projected half-length and radial cross-section both contribute to the ground contact.
  function debrisSupport(p){
    if(!p.cylinderHalf)return p.radius || (p.flat ? .12 : .2);
    const axisY=Math.cos(p.rx||0)*Math.cos(p.rz||0)-Math.sin(p.rx||0)*Math.sin(p.ry||0)*Math.sin(p.rz||0);
    return p.cylinderHalf*Math.abs(axisY)+p.radius*Math.sqrt(Math.max(0,1-axisY*axisY));
  }
  // 2026-12-26: a cactus breaks into ribbed lengths of itself with pale wet flesh at the cuts, plus a spray of pulp; pears shed whole pads, ocotillos their canes
  const chunkGeo=(()=>{const g=column([new V3(0,-.5,0),new V3(.02,0,0),new V3(0,.5,0)],1,12,6,0x5c7436),p=g.attributes.position,c=g.attributes.color,n=25;for(let i=0;i<p.count;i++){const row=i/n|0,y=-.5+row/6,a=(i%n)/24*Math.PI*2,odd=(i%n)%2,q=(odd?.82:1);p.setXYZ(i,Math.cos(a)*q,y,Math.sin(a)*q);const k=.8+.3*hash(i,3);c.setXYZ(i,(odd?.055:.13)*k,(odd?.10:.19)*k,(odd?.025:.045)*k);}g.computeVertexNormals();const cap=s=>{const P=[0,s*.44,0],C=[.72,.76,.40],I=[];for(let j=0;j<=24;j++){const a=j/24*Math.PI*2,q=j%2?.82:1,w=hash(j,s+4)*.10;P.push(Math.cos(a)*q,s*(.5+w),Math.sin(a)*q);C.push(.36,.46,.16);if(j<24)s>0?I.push(0,j+2,j+1):I.push(0,j+1,j+2);}const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));h.setAttribute('color',new THREE.Float32BufferAttribute(C,3));h.setIndex(I);h.computeVertexNormals();return h;};return mergeGeometries([g,cap(1),cap(-1)]);})();
  const chunkMat=std({vertexColors:true,roughness:.7,side:THREE.DoubleSide}),pulpGeo=new THREE.IcosahedronGeometry(1,0),pulpMat=[std({color:0xb9c878,roughness:.35}),std({color:0x5c7a38,roughness:.7})],padGeo=(()=>{const g=new THREE.SphereGeometry(1,14,10);g.scale(.78,1.05,.17);return g;})(),padMat=std({color:0x72904a,roughness:.8}),caneMat=std({color:0x6a6a48});
  function fracture(o){
    const plant=o.parts[0],h=o.plantHeight,kind=o.kindG||(h>2?'tall':'low'),s=plant.s;o.original=plant;
    plant.mesh.setMatrixAt(plant.i,new THREE.Matrix4().makeScale(0,0,0));plant.mesh.instanceMatrix.needsUpdate=true;
    const L=[],add=(geo,m,x,y,z,sx,sy,sz,rad,half,rx=0,ry=0,rz=0)=>{const obj=new THREE.Mesh(geo,m);obj.scale.set(sx,sy,sz);obj.castShadow=true;scene.add(obj);const p={obj,x:plant.x+x,y:plant.y+y,z:plant.z+z,radius:rad,cylinderHalf:half,rx,ry,rz};place(p);L.push(p);};
    if(kind==='tall'){let y=0;const n=Math.min(7,Math.max(4,Math.round(h/1.4)));const cuts=Array.from({length:n},(_,i)=>.7+.6*hash(i,h*9)),sum=cuts.reduce((a,b)=>a+b);cuts.forEach((c,i)=>{const l=c/sum*h,q=s*(.48-.012*i);add(chunkGeo,chunkMat,0,y+l*.5,0,q,l*.97,q,q,l*.49,0,i,0);y+=l;});for(let i=0;i<3;i++){const a=plant.ry+i*2.3,l=h*(.16+.1*hash(i,2)),q=s*.29;add(chunkGeo,chunkMat,Math.cos(a)*s,h*(.45+.1*i),Math.sin(a)*s,q,l,q,q,l*.49,.3,a,.4);}}
    else if(kind==='organ')for(let i=0;i<10;i++){const a=i*2.4,l=h*(.22+.2*hash(i,7)),q=s*.19,d=s*.8*Math.sqrt(i/10);add(chunkGeo,chunkMat,Math.cos(a)*d,l*.5+(i%2)*h*.4,Math.sin(a)*d,q,l,q,q,l*.49,0,a,0);}
    else if(kind==='pear')for(let i=0;i<9;i++){const a=i*2.4,q=s*(.3+.14*hash(i,7));add(padGeo,padMat,Math.cos(a)*s*.5,s*(.4+.13*i),Math.sin(a)*s*.5,q,q,q,q*.5,0,0,a,.4);}
    else if(kind==='ocot')for(let i=0;i<9;i++){const a=i*2.4,l=h*(.35+.3*hash(i,7));add(stem,caneMat,Math.cos(a)*s*.5,h*.45,Math.sin(a)*s*.5,.03*s,l,.03*s,.05,l*.49,.2,a,.3);}
    else for(let i=0;i<6;i++){const a=i*1.047,q=s*(kind==='cholla'?.1:.24);add(chunkGeo,chunkMat,Math.cos(a)*s*.22,h*(.3+.08*i),Math.sin(a)*s*.22,q,q*(kind==='cholla'?4:1.7),q,q,q*.8,.3,a,.4);}
    for(let i=0;i<12;i++){const q=s*(.045+.07*hash(i,11));add(pulpGeo,pulpMat[i&1],(hash(i,1)-.5)*s,h*(.15+.6*hash(i,2)),(hash(i,3)-.5)*s,q,q*.7,q*1.3,q,0,i,i*2,i*3);}
    o.parts=L;
  }
  function fractureTree(o){
    const p=o.parts[0];if(!p?.mesh)return;
    o.original=p;p.mesh.setMatrixAt(p.i,new THREE.Matrix4().makeScale(0,0,0));p.mesh.instanceMatrix.needsUpdate=true;
    const h=o.treeHeight,s=p.s;o.parts=[];
    for(let i=0;i<5;i++){const len=h*(i===0?.48:.27),r=s*(i===0?.18:.075),a=i*2.39996;
      const obj=new THREE.Mesh(new THREE.CylinderGeometry(r*.65,r,len,7),[brokenBark,brokenCut,brokenCut]);obj.castShadow=true;scene.add(obj);
      const part={obj,x:p.x+Math.sin(a)*s*.45,y:p.y+len*.5+h*(i===0?0:.45),z:p.z+Math.cos(a)*s*.45,radius:r,cylinderHalf:len*.5,ownedGeometry:true,rx:i===0?0:.5,ry:a,rz:i===0?0:.65};place(part);o.parts.push(part);
    }
    const canopy=new THREE.Mesh(p.mesh.geometry,p.mesh.material);canopy.scale.setScalar(s*.72);canopy.castShadow=true;scene.add(canopy);
    const top={obj:canopy,x:p.x,y:p.y+h*.25,z:p.z,radius:s*.5,rx:0,ry:p.ry,rz:0};place(top);o.parts.push(top);
  }
  function fractureRock(o,sp){
    const p=o.parts[0];if(!p?.mesh||p.s<.65||o.gravel)return;
    o.original=p;p.mesh.setMatrixAt(p.i,new THREE.Matrix4().makeScale(0,0,0));p.mesh.instanceMatrix.needsUpdate=true;
    // Splits along its joints: a few large blocks that barely leave the spot, then smaller and smaller shards thrown clear.
    const big=2+(sp>9?1:0),count=Math.min(sp>13?15:11,big+4+Math.round(p.s*2.4));
    o.parts=Array.from({length:count},(_,i)=>{
      const main=i<big,s=p.s*(main?R(.40,.56):R(.09,.27)*(1-.3*i/count)),a=i*2.39996+R(-.4,.4),off=p.s*(main?.36:R(.2,.8)),x=p.x+Math.cos(a)*off,z=p.z+Math.sin(a)*off,y=Math.max(ground(x,z)+s*.5,p.y+R(-.1,main?.25:.7)*p.s);
      const obj=new THREE.Mesh(fractureGeos[i%5],rockMat);obj.scale.set(s*R(.85,1.2),s*R(.6,.95),s*R(.8,1.15));obj.castShadow=obj.receiveShadow=true;scene.add(obj);
      return{obj,x,y,z,radius:s*.5,fragmentSize:s,main,out:a,rx:R(-.4,.4),ry:R(0,6.3),rz:R(-.4,.4)};
    });
    onHit?.({rockDust:true,x:p.x,y:p.y,z:p.z,s:p.s},0);
  }
  function hit(o, vx, vz, normalSpeed = Math.hypot(vx,vz)) {
    if (o.hit) return;
    if(o.mates&&!o.busy){for(const m of o.mates)m.busy=1;for(const m of o.mates)if(m!==o)hit(m,vx*.45,vz*.45,normalSpeed*.5);for(const m of o.mates)m.busy=0;}
    if (o.upper) hit(o.upper, vx, vz, normalSpeed);
    // A glancing contact can dislodge a rock, but only the incoming normal speed fractures it.
    if(o.boulder&&!o.gravel&&normalSpeed>=(o.edgeRock?Math.max(4,o.breakSpeed||4):Math.min(8,o.breakSpeed||5)))fractureRock(o,normalSpeed);
    if(o.plantHeight)fracture(o);
    if(o.treeHeight)fractureTree(o);
    o.hit = 1; loose.push(o); o.age = 0;
    const sp = Math.hypot(vx, vz);
    o.parts.forEach((p, n) => {
      p.home ||= [p.x, p.y, p.z, p.rx || 0, p.ry || 0, p.rz || 0];
      p.vx = vx * R(.5, 1.1) + R(-2, 2); p.vz = vz * R(.5, 1.1) + R(-2, 2); p.vy = p.flat ? 1.5 : R(1.5, 3.5) + sp * .1 * (n + 1) * .5;
      if (o.boulder || o.plantHeight || o.treeHeight) {
        const kick = Math.min(16, 4 + sp * .56) / Math.max(.001, sp);
        p.vx = vx * kick + R(-1.6, 1.6); p.vz = vz * kick + R(-1.6, 1.6);
        if(o.boulder) p.y = Math.max(p.y,yAt(p.x,p.z)+p.radius);
        p.vy = R(3, 5) + Math.min(4, sp * .14);
        if(o.boulder&&p.fragmentSize){const heavy=p.main,push=heavy?R(.16,.34):R(.35,.85),burst=heavy?R(.5,1.4):R(1.5,4.5);p.vx=vx*push+Math.cos(p.out)*burst;p.vz=vz*push+Math.sin(p.out)*burst;p.vy=heavy?R(.6,1.6):R(1.6,4.2)+Math.min(3,sp*.09);}
        if (p.mesh) {
          if (!p.mesh.boundingSphere) p.mesh.computeBoundingSphere();
          p.mesh.boundingSphere.radius = Math.max(p.mesh.boundingSphere.radius, 116);
        }
      }
      p.wx = R(-5, 5); p.wz = R(-5, 5); p.live = true;if(p.main){p.wx*=.3;p.wz*=.3;}
      if(o.tip){p.vx=vx*.12;p.vz=vz*.12;p.vy=0;p.wx=vz*.18;p.wz=-vx*.18;p.tipTime=0;p.tipAngle=Math.atan2(vz,vx);}

    });
  }
  // the vehicle is two circles, nose and tail
  function collide(P, car) {
    const w = car.wheels[0].at, half = Math.abs(w.z), r = Math.abs(w.x) + .3, fx = Math.sin(P.h), fz = Math.cos(P.h);
    bodyHalf=car.collisionHalf||half+.94;bodyWidth=car.collisionWidth||r+.1;bodyHeight=car.collisionHeight||2.4;bodyCenter=car.collisionCenter||0;
    const spitch=Math.sin(P.pitch||0), sideTilt=Math.cos(P.pitch||0)*Math.sin(P.roll||0);
    const reach=Math.max(half,bodyHalf-bodyWidth*.7),steps=Math.max(2,Math.ceil(2*reach/Math.max(.6,bodyWidth))); const ends=Array.from({length:steps+1},(_,i)=>bodyCenter-reach+2*reach*i/steps);
    for (const end of ends) {
      const cx = P.x + fx * end, cz = P.z + fz * end, gx = Math.floor(cx / GRID), gz = Math.floor(cz / GRID);
      if(P.y<ground(cx,cz)+1.25&&Math.hypot(P.vx,P.vz)>.35)bendPlants(cx,cz,Math.max(r,bodyWidth),1,P.vx,P.vz);
      const search=Math.ceil((Math.max(r,bodyWidth)+5)/GRID);
      for (let i = -search; i <= search; i++) for (let j = -search; j <= search; j++) {
        const list = solid.get((gx + i) * 1000 + gz + j); if (!list) continue;
        for (const o of list) {
          if (o.hit) continue;
          const dx = P.x + fx * end - o.x, dz = P.z + fz * end - o.z, d = Math.hypot(dx, dz), over = Math.max(r,bodyWidth) + o.r - d;
          if (over <= 0) continue;
          // A tilted vehicle clears an obstacle at the actual nose/tail and contact side,
          // rather than using the centre height for every point of its footprint.
          const localX=Math.max(-bodyWidth,Math.min(bodyWidth,-dx*fz+dz*fx));
          const sectionY=P.y-spitch*end+sideTilt*localX;
          if(sectionY>o.top||o.minY!==undefined&&sectionY+bodyHeight<o.minY)continue;
          const normalSpeed=d>1e-4?Math.max(0,-(P.vx*dx+P.vz*dz)/d):Math.hypot(P.vx,P.vz);
          if(o.onImpact&&o.onImpact(P,Math.hypot(P.vx,P.vz),normalSpeed))continue;
          const sp=Math.hypot(P.vx,P.vz);
          const nx=d>1e-4?dx/d:(sp>1e-4?-P.vx/sp:1),nz=d>1e-4?dz/d:(sp>1e-4?-P.vz/sp:0);
          const impact=Math.max(0,-(P.vx*nx+P.vz*nz));
          if(o.plantHeight||o.treeHeight||o.gravel||(o.boulder&&impact>=.9)){
            if(sp<.01&&o.gravel)continue;
            if(sp>.01){hit(o,P.vx,P.vz,o.boulder?impact:sp);P.vx*=o.drag;P.vz*=o.drag;
              onHit(o,Math.min(o.edgeRock?1.25:.8,sp*.035));
              if(!o.gravel){P.x+=nx*Math.min(over,.75);P.z+=nz*Math.min(over,.75);}continue;}
          }
          if(o.parts&&!o.boulder&&!o.plantHeight&&sp>1){hit(o,P.vx,P.vz);P.vx*=o.drag;P.vz*=o.drag;onHit(o,sp*.03);continue;}
          P.x += nx * over; P.z += nz * over;
          const into = P.vx * nx + P.vz * nz; if (into < 0) { P.vx -= nx * into; P.vz -= nz * into; P.vx *= .965; P.vz *= .965; if (into < -2.5) onHit(o, -into * .08); }   // solid: the speed into it is gone, no rebound, and sliding along it scrapes speed off
        }
      }
    }
  }
  function update(dt, P, t) {
    powerTick(dt,P);
    gantry?.update(dt);
    recoverPlants(dt);
    if (scorpion.tick && P) scorpion.tick(Math.min(dt, .05), P, t);
    for (let n = loose.length - 1; n >= 0; n--) {
      const o = loose[n]; o.age += dt;
      const splits=[];
      for (const p of o.parts) {
        if (!p.live&&o.tip) continue;
        if(o.tip){p.tipTime+=dt;const angle=Math.min(Math.PI/2,p.tipTime*1.9);p.rx=Math.sin(p.tipAngle)*angle;p.rz=-Math.cos(p.tipAngle)*angle;p.y=ground(p.x,p.z)+.03;place(p);if(angle>=Math.PI/2)p.live=false;continue;}
        const old={x:p.x,y:p.y,z:p.z},moving=p.live;
        if(moving){p.vy -= 18 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx = (p.rx || 0) + p.wx * dt; p.rz = (p.rz || 0) + p.wz * dt;}
        if(P&&Math.hypot(p.x-P.x,p.z-P.z)<Math.max(18,bodyHalf+8)){
          const radius=Math.max(.08,p.radius||.18),vertical=Math.max(radius,debrisSupport(p)),horizontal=radius+(p.cylinderHalf?Math.sqrt(Math.max(0,p.cylinderHalf**2-Math.max(0,vertical-radius)**2)):0);
          const hit=sweepContact(old,p,previousContactCar,P,contactShape(),horizontal,vertical);
          if(hit){contactStats.debris++;const q=reboundContact({x:moving?p.vx:0,y:moving?p.vy:0,z:moving?p.vz:0},{x:P.vx,y:P.vy||0,z:P.vz},hit.normal,.23);p.x=hit.point.x;p.y=hit.point.y;p.z=hit.point.z;p.vx=q.x;p.vy=q.y;p.vz=q.z;p.live=true;if(q.impact>2&&t-lastDebrisContact>.22){lastDebrisContact=t;onHit({debris:true},Math.min(.65,q.impact*.035));}}
        }
        if(!p.live)continue;
        if (p.flat) { p.rx = Math.max(-1.5, Math.min(1.5, p.rx)); p.rz *= .9; }
        const floor=yAt(p.x,p.z), g=floor+debrisSupport(p);               // a board goes over flat
        if (p.y < g) { if(o.boulder&&p.fragmentSize>.48&&!p.split&&p.vy<-5&&o.parts.length+splits.length<20){p.split=true;splits.push(p);} p.y = g; p.vy = -p.vy * (o.boulder ? (p.fragmentSize ? .20 : .34) : .25); const k = o.boulder ? (p.fragmentSize ? .52 : .66) : Math.exp(-28 * dt); p.vx *= k; p.vz *= k; p.wx *= .6; p.wz *= .6; if (p.flat) p.rx = p.rx < 0 ? -1.5 : 1.5; else if (o.plantHeight) { p.rx = Math.sign(p.rx || 1) * Math.PI / 2; p.rz = 0; } else if (!o.boulder) { p.rx *= .7; p.rz *= .7; }
          if(p.cylinderHalf)p.y=floor+debrisSupport(p); // re-seat after impact changes the angle
           if (Math.abs(p.vy) < .6 && Math.hypot(p.vx, p.vz) < .3) p.live = false; }
        place(p);
      }
      for(const p of splits){const j=o.parts.indexOf(p);if(j<0)continue;scene.remove(p.obj);o.parts.splice(j,1);for(let i=0;i<2;i++){const s=p.fragmentSize*.68,a=(i?1:-1)*.8,obj=new THREE.Mesh(fractureGeos[i],rockMat);obj.scale.setScalar(s);obj.castShadow=true;scene.add(obj);o.parts.push({obj,x:p.x+a*s,y:p.y+s*.3,z:p.z,radius:s*.57,fragmentSize:s,split:true,rx:p.rx,ry:p.ry,rz:p.rz,vx:p.vx+a*2,vz:p.vz-a*2,vy:Math.max(1.5,p.vy),wx:p.wx,wz:p.wz,live:true});}}
      // set up again once you are well away
      if (o.age > 20 && Math.hypot(P.x - o.x, P.z - o.z) > 80) {
        if (o.original) {
          for (const p of o.parts) {scene.remove(p.obj);if(p.ownedGeometry)p.obj.geometry.dispose();}
          o.parts = [o.original]; place(o.original); o.original = null;
        } else for (const p of o.parts) { [p.x, p.y, p.z, p.rx, p.ry, p.rz] = p.home; p.live = false; place(p); } o.hit = 0; o.tip=false; loose.splice(n, 1); }
    }
    if(P)previousContactCar={x:P.x,y:P.y,z:P.z,h:P.h};
  }
  // free(x, z, r): true when no rock, tyre wall or other solid lies within r metres (used to place the toxic runoff pools on open ground)
  function free(x, z, r) { const n = Math.ceil(r / GRID) + 1, gx = Math.floor(x / GRID), gz = Math.floor(z / GRID);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const list = solid.get((gx + i) * 1000 + gz + j); if (list) for (const o of list) if (!o.gravel && !(o.gantry&&o.minY>ground(x,z)+2.5) && Math.hypot(o.x - x, o.z - z) < r + o.r) return false; }
    return true; }
  // clear(test): takes away for good the loose rocks and plants standing where test(x,z,r) is true (the road to the graveyard)
  function clearWay(test){let n=0;for(const l of solid.values())for(const o of l)if((o.boulder||o.plantHeight||o.treeHeight)&&!o.hit&&test(o.x,o.z,o.r)){o.hit=1;n++;for(const p of o.parts||[])if(p.mesh){p.mesh.setMatrixAt(p.i,new THREE.Matrix4().makeScale(0,0,0));p.mesh.instanceMatrix.needsUpdate=true;}else if(p.obj)p.obj.visible=false;}return n;}
  // The saguaro forest of the storyboards: tall ones in stands beside the dirt and thicker ranks behind them. Planted last, from its own random
  // sequence and only on open ground, so nothing that was already on the course moves. avoid(x,z): true where it must stay open.
  function growForest(avoid, mobile = false) {
    let s3 = 60317; const r = () => (s3 = s3 * 16807 % 2147483647) / 2147483647, q = (a, b) => a + r() * (b - a);
    const mat = new THREE.MeshStandardMaterial({color: SAGE, vertexColors: true, roughness: .84, envMapIntensity: .3}), near = [0, 1, 2, 3, 4].map(() => []), far = [0, 1, 2, 3, 4].map(() => []), all = [];
    const plant = (x, z, s, m, gap, fine) => {
      if (!clear(x, z, m) || avoid(x, z) || !free(x, z, 1.5 + s * .5) || all.some(t => (t.x - x) ** 2 + (t.z - z) ** 2 < gap * gap)) return false;
      const v = r() * 5 | 0, p = {x, z, y: yAt(x, z) - .1, ry: q(0, 6.3), s, rz: q(-.04, .04)}, h = (6 + ((101 + v * 977) * 16807 % 2147483647) / 2147483647 * 5) * s;
      all.push(p); (fine ? near : far)[v].push(p); knock(x, z, .52 * s, h, [p], .985).plantHeight = h; return true;
    };
    for (let n = 0, k = 0; n < (mobile ? 30 : 78) && k < 3000; k++) { const p = side(r() * T.N | 0, (r() < .5 ? -1 : 1) * q(HALF + 5, HALF + 13)); if (plant(p.x, p.z, q(.85, 1.55), 4.6, 6, true)) n++; }
    for (let n = 0, k = 0; n < (mobile ? 60 : 190) && k < 7000; k++) { const p = side(r() * T.N | 0, (r() < .5 ? -1 : 1) * q(HALF + 13, HALF + 48)); if (plant(p.x, p.z, q(.5, 1.5), 9, 5.5, false)) n++; }
    for (let n = 0, k = 0; n < (mobile ? 50 : 230) && k < 7000; k++) { const a = q(0, 6.283), e = Math.sqrt(q(.12, .8)); if (plant(Math.cos(a) * EDGE_X * e, Math.sin(a) * EDGE_Z * e, q(.45, 1.6), 12, 7, false)) n++; }
    for (let v = 0; v < 5; v++) { if (near[v].length) scatter(saguaro(v, true), mat, near[v], {cast: true, cell: 90}); if (far[v].length) scatter(saguaro(v, false), mat, far[v], {cast: !mobile, cell: 130}); }
    return all.length;
  }
  return {collide, update, free, clearWay, growForest, gantryState:()=>gantry?{hits:gantry.damage.s.hits,collapsed:gantry.damage.s.collapsed,angles:[...gantry.damage.s.angle]}:null, ...(typeof location!=='undefined'&&new URLSearchParams(location.search).has('qa-contact')?{contactSnapshot:()=>({debrisContacts:contactStats.debris,parts:loose.flatMap(o=>o.parts.map(p=>({x:p.x,y:p.y,z:p.z,radius:p.radius||.18,live:!!p.live})))})}:{}), bendPlants, clearVultureView, restoreVultureView, fenceShock, parkedSolid:wall, rockContacts:()=>[...solid.values()].flat().filter(o=>o.boulder&&!o.gravel).map(o=>({x:o.x,z:o.z,r:o.r,top:o.top,hit:o.hit,breakSpeed:o.breakSpeed})), escort:scorpion.escort, scorpions: scorpion.spots, crawlers: scorpion.live, powerSites:()=>poles.filter(p=>p.tr).map(p=>({x:p.x,z:p.z,label:'TRANSFORMER',type:'power',done:p.fallen}))};
}

const clamp01 = v => Math.max(0, Math.min(1, v));
const hash = (i, j) => { const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return s - Math.floor(s); };
