// Dylan's Off Road Track: the sand-pit monster in the middle of the course. A funnel of sand (the ground itself, in track.js) running down to
// a ringed, toothed mouth, with tentacles that sway above it and close over whatever is swallowed. An original design.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PIT} from './track.js';

export function makePit(scene, ground) {
  const V3 = THREE.Vector3, floor = ground(PIT.x, PIT.z);
  const root = new THREE.Group(); root.position.set(PIT.x, 0, PIT.z); scene.add(root);
  const yAt = r => ground(PIT.x + r, PIT.z);                                   // the funnel is round, so any one radius will do
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hide = new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.43,clearcoat:.28,clearcoatRoughness:.33,envMapIntensity:.75,side:THREE.DoubleSide});

  // the throat: black, so that what goes down is lost
  { const m = new THREE.Mesh(new THREE.CircleGeometry(PIT.mouth * .62, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: 0x050302})); m.position.y = floor + .15; root.add(m); }
  // a collar of leathery lips round the mouth, in lobes
  { const P = [], C = [], idx = [], c = new THREE.Color(), N = 28, ROWS = 5;
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2, t = j / (ROWS - 1), lobe = 1 + Math.sin(a * 7) * .08, r = (PIT.mouth * .62 + t * (PIT.mouth * 1.25)) * lobe, y = yAt(r) + .5 * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - t * .3) + (j === 0 ? -.3 : 0);
      P.push(Math.cos(a) * r, y, Math.sin(a) * r); c.set(j < 2 ? 0x3a2418 : 0x6b4a32).lerp(c.clone().set(0x8a6a48), rnd() * .35); C.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, d = (j + 1) * N + i, e = (j + 1) * N + (i + 1) % N; idx.push(a, d, b, b, d, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .7, flatShading: true, side: THREE.DoubleSide})); m.castShadow = m.receiveShadow = true; root.add(m); }
  // teeth: two rings of curved cones, leaning in over the throat
  { const list = [], tooth = (r, a, h, rad, lean) => {
      const g = new THREE.ConeGeometry(rad, h, 7, 4, true); const p = g.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + h / 2) / h; p.setX(i, p.getX(i) - Math.pow(k, 2) * h * .18); c.set(0xd9d0b4).lerp(c.clone().set(0x6a5a3e), 1 - Math.min(1, k * 3)); if (k > .85) c.set(0xe8e2cc); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.translate(0, h / 2, 0);
      g.rotateZ(lean); g.rotateY(-a); g.translate(Math.cos(a) * r, yAt(r) + .25, Math.sin(a) * r); list.push(g.index ? g.toNonIndexed() : g); };
    for (let i = 0; i < 18; i++) tooth(PIT.mouth * 1.15, i / 18 * Math.PI * 2 + rnd() * .1, 2.1 + rnd() * .9, .36 + rnd() * .1, .5 + rnd() * .15);
    for (let i = 0; i < 12; i++) tooth(PIT.mouth * .8, (i + .5) / 12 * Math.PI * 2, 1.4 + rnd() * .6, .26, .75);
    for (const g of list) g.deleteAttribute('uv');
    const m = new THREE.Mesh(mergeGeometries(list), new THREE.MeshStandardMaterial({vertexColors: true, roughness: .55, flatShading: true, side: THREE.DoubleSide, envMapIntensity: .6})); m.castShadow = true; root.add(m); }

  // Seven independently animated, tapered muscular tubes. All buffers are reused.
  const tent=[], SEG=40, SIDES=14, TAU=Math.PI*2;
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const c=new THREE.Color(), light=new THREE.Color(0xa38360), dark=new THREE.Color(0x473126);
  const points=Array.from({length:SEG+1},()=>new V3());
  const tangent=new V3(),normal=new V3(),binormal=new V3(),nextNormal=new V3();
  const worldTarget=new V3(),basePoint=new V3(),radial=new V3(),side=new V3(),contact=new V3();
  for(let n=0;n<7;n++){
    const a=n/7*TAU+rnd()*.18,r0=PIT.mouth*1.4, len=8+rnd()*3.5;
    const pos=new Float32Array((SEG+1)*SIDES*3),cols=new Float32Array(pos.length),idx=[];
    for(let i=0;i<=SEG;i++)for(let j=0;j<SIDES;j++){
      const u=i/SEG,b=j/SIDES*TAU,k=(i*SIDES+j)*3;
      c.copy(dark).lerp(light,.32+.22*Math.cos(b)+.09*Math.cos(u*TAU*12)+.07*Math.sin(b*3+u*30+n));
      c.lerp(light,u*.19);cols.set([c.r,c.g,c.b],k);
      if(i<SEG){const q=i*SIDES+j,w=i*SIDES+(j+1)%SIDES;idx.push(q,q+SIDES,w,w,q+SIDES,w+SIDES);}
    }
    // Close both ends: the lower cap is buried in the lip.
    for(let j=1;j<SIDES-1;j++){idx.push(0,j+1,j);const k=SEG*SIDES;idx.push(k,k+j,k+j+1);}
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color',new THREE.BufferAttribute(cols,3));g.setIndex(idx);
    const mesh=new THREE.Mesh(g,hide);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);
    tent.push({a,len,r0,mesh,pos,phase:rnd()*TAU,reach:0,focus:new V3(Math.cos(a)*r0,yAt(r0),Math.sin(a)*r0)});
  }
  // target is optional: the desk/idle caller keeps its previous API.
  function update(dt,t,grab,target=null,vehicle=null){
    dt=clamp(Number.isFinite(dt)?dt:0,0,.1);grab=clamp(grab);
    const valid=target&&Number.isFinite(target.x)&&Number.isFinite(target.y)&&Number.isFinite(target.z);
    const dx=valid?target.x-PIT.x:0,dz=valid?target.z-PIT.z:0,dist=Math.hypot(dx,dz);
    const heading=valid&&Number.isFinite(target.h)?target.h:0;
    const fw=Math.max(.65,Math.min(3.4,vehicle?.collisionHalf||2)),ww=Math.max(.55,Math.min(2.2,vehicle?.collisionWidth||1.1));
    const near=valid?ease((PIT.R+8-dist)/5):0;
    const bodyCenter=vehicle?.collisionCenter||0,bodyHeight=Math.max(.9,vehicle?.collisionHeight||2.4);
    const ax=Math.cos(heading),az=-Math.sin(heading),fx=Math.sin(heading),fz=Math.cos(heading);
    for(const k of tent){
      const {a,len,r0,phase,mesh,pos}=k,cos=Math.cos(a),sin=Math.sin(a);
      radial.set(cos,0,sin);side.set(-sin,0,cos);basePoint.set(cos*r0,yAt(r0)-.32,sin*r0);
      const align=dist>.1?(cos*dx+sin*dz)/dist:1;
      const preference=ease((align+.12)/.82),want=valid?Math.max(near,grab)*(.12+.88*preference):0;
      k.reach+=(want-k.reach)*(1-Math.exp(-dt*(want>k.reach?3.5:2.2)));
      // Target the outside of the vehicle envelope; opposite arms stay curled over the throat.
      if(valid){
        const vx=basePoint.x-dx,vz=basePoint.z-dz,sgn=(vx*ax+vz*az)>=0?1:-1;
        const fore=bodyCenter+clamp((vx*fx+vz*fz-bodyCenter)/(fw||1),-.8,.8)*fw;
        worldTarget.set(dx+sgn*ax*(ww+.24)+fx*fore,target.y+Math.min(1.15,bodyHeight*.55),dz+sgn*az*(ww+.24)+fz*fore);
      }else worldTarget.copy(basePoint).addScaledVector(radial,-2).add(new V3(0,len*.75,0));
      k.focus.lerp(worldTarget,1-Math.exp(-dt*7));
      contact.copy(k.focus);
      const ex=contact.x-basePoint.x,ez=contact.z-basePoint.z,span=Math.hypot(ex,ez);
      const lift=Math.min(7.5,3.1+span*.19),reach=k.reach;
      for(let i=0;i<=SEG;i++){
        const u=i/SEG,tip=u*u,arc=Math.sin(Math.PI*u),wave=Math.sin(t*1.55-u*5.7+phase),wave2=Math.sin(t*.96-u*7+phase*1.7);
        // Rest pose arches out then curls back over the mouth, with traveling waves.
        const out=2.2*Math.sin(u*Math.PI)-2.7*tip+wave*.62*tip;
        const idleY=len*(u-.17*u*u*u)+.55*wave2*tip;
        const idleX=basePoint.x+cos*out-sin*wave2*tip*.9,idleZ=basePoint.z+sin*out+cos*wave2*tip*.9;
        // A smooth reach over the funnel, with an independently curling final section.
        const progress=u*u*(3-2*u),curl=Math.sin(Math.PI*clamp((u-.63)/.37))*.8;
        const tx=basePoint.x+ex*progress-sin*(wave*.7*arc+curl),
              tz=basePoint.z+ez*progress+cos*(wave*.7*arc+curl);
        let ty=basePoint.y+(contact.y-basePoint.y)*progress+lift*arc+.38*wave2*arc;
        if(u<.78&&u>.07)ty=Math.max(ty,ground(PIT.x+tx,PIT.z+tz)+.25);
        const point=points[i].set(idleX+(tx-idleX)*reach,basePoint.y+idleY+(ty-basePoint.y-idleY)*reach,idleZ+(tz-idleZ)*reach);
        // Keep the reaching skin outside the rotating vehicle envelope where possible.
        // This is a visual contact constraint, not an extra gameplay force.
        if(valid&&reach>.25&&u>.12&&point.y>target.y-.15&&point.y<target.y+bodyHeight+.15){
          const rx=point.x-dx,rz=point.z-dz,lat=rx*ax+rz*az,lon=rx*fx+rz*fz-bodyCenter;
          const margin=.12+.55*Math.pow(1-u,.78),w=ww+margin,l=fw+margin;
          if(Math.abs(lat)<w&&Math.abs(lon)<l){
            if(w-Math.abs(lat)<l-Math.abs(lon)){const delta=(lat>=0?w:-w)-lat;point.x+=ax*delta;point.z+=az*delta;}
            else{const delta=(lon>=0?l:-l)-lon;point.x+=fx*delta;point.z+=fz*delta;}
          }
        }
      }
      // Parallel-transported cross-sections keep the skin coherent through bends.
      normal.copy(radial);
      for(let i=0;i<=SEG;i++){
        const u=i/SEG,p=points[i];
        tangent.subVectors(points[Math.min(SEG,i+1)],points[Math.max(0,i-1)]).normalize();
        if(tangent.lengthSq()<.1)tangent.set(0,1,0);
        nextNormal.copy(normal).addScaledVector(tangent,-normal.dot(tangent));
        if(nextNormal.lengthSq()<.01){nextNormal.copy(side).addScaledVector(tangent,-side.dot(tangent));}
        if(nextNormal.lengthSq()<.01){nextNormal.set(0,1,0).addScaledVector(tangent,-tangent.y);}
        normal.copy(nextNormal).normalize();binormal.crossVectors(normal,tangent).normalize();
        const radius=(.55*Math.pow(1-u,.78)+.036)*(1+.12*Math.cos(u*TAU*14-phase)*(1-u))*(1+.08*reach*Math.sin(u*9-t*2+phase));
        for(let j=0;j<SIDES;j++){
          const b=j/SIDES*TAU,rr=radius*(1+.05*Math.sin(3*b+u*24+phase)),x=Math.cos(b)*rr,z=Math.sin(b)*rr*.87,k0=(i*SIDES+j)*3;
          pos[k0]=p.x+normal.x*x+binormal.x*z;pos[k0+1]=p.y+normal.y*x+binormal.y*z;pos[k0+2]=p.z+normal.z*x+binormal.z*z;
        }
      }
      mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.computeVertexNormals();
    }
  }
  update(0,0,0);
  return {update,root};
}
