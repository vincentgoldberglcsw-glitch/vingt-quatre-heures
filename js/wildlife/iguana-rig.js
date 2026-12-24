import * as THREE from 'three';
import {createIguanaGeometry, getIguanaSkeleton, IGUANA_REGIONS as R}
  from './iguana-geometry.js';

const cache = new Map();
const LIMBS = ['FL', 'FR', 'HL', 'HR'];
const DETAIL = {
  mobile: {body:72, radial:20, crestRes:4, limb:10, limbRadial:8, toe:4},
  desktop: {body:120, radial:32, crestRes:5, limb:16, limbRadial:12, toe:6}
};
const nearest = (list, z) => list.reduce((a, v, i) =>
  Math.abs(v-z) < Math.abs(list[a]-z) ? i : a, 0);

function prepare(variant, small, mobile) {
  const key = `${variant}:${small}:${mobile}`;
  if (cache.has(key)) return cache.get(key);
  const geo = createIguanaGeometry(variant, DETAIL[mobile?'mobile':'desktop']).clone();
  geo.rotateY(-Math.PI/2); // +X source -> +Z legacy heading
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  const center = (box.min.z + box.max.z)/2;
  const scale = (small?1.45:2.4)/(box.max.z-box.min.z);
  const ground = box.min.y;
  geo.translate(0,-ground,-center).scale(scale,scale,scale);
  const map = p => new THREE.Vector3(-p.z,p.y-ground,p.x-center).multiplyScalar(scale);
  const sk = getIguanaSkeleton(variant);
  const zs = sk.spine.map(n => map(n.position).z);
  const anchors = LIMBS.map(name => map(sk.limbs[name][0].position));
  const parents = anchors.map(p => nearest(zs,p.z));
  const pos = geo.attributes.position, reg = geo.attributes.region;
  const ids = new Uint16Array(pos.count*4), weights = new Float32Array(pos.count*4);
  for (let i=0;i<pos.count;i++) {
    const j=i*4, z=pos.getZ(i), region=Math.round(reg.getX(i));
    const limb = LIMBS.findIndex(name => R[name]===region);
    if (limb>=0) {
      const anchor=anchors[limb], d=Math.hypot(pos.getX(i)-anchor.x,pos.getY(i)-anchor.y,z-anchor.z);
      const t=THREE.MathUtils.smoothstep(d,0.015*scale,0.055*scale);
      ids[j]=parents[limb]; ids[j+1]=zs.length+limb;
      weights[j]=1-t; weights[j+1]=t;
      continue;
    }
    let a=0;
    while(a<zs.length-2 && z<zs[a+1]) a++;
    const b=a+1, t=THREE.MathUtils.clamp((zs[a]-z)/Math.max(1e-6,zs[a]-zs[b]),0,1);
    ids[j]=a; ids[j+1]=b; weights[j]=1-t; weights[j+1]=t;
  }
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ids,4));
  geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  const material=new THREE.MeshStandardMaterial({
    color:variant==='marine'?0x45443f:0x548449, roughness:.78
  });
  const result={geo,zs,anchors,parents,material};
  cache.set(key,result);
  return result;
}

// Each animal owns its skeleton; immutable geometry/material are shared.
export function makeIguanaRig({marine=false,small=false,mobile=false,material=null}={}) {
  const {geo,zs,anchors,parents,material:defaultMat}=prepare(marine?'marine':'terrestrial',small,mobile);
  const g=new THREE.Group(), b=new THREE.Group();
  g.add(b);
  const mesh=new THREE.SkinnedMesh(geo,material||defaultMat);
  b.add(mesh);
  const segs=zs.map((z,i)=>{
    const bone=new THREE.Bone(); bone.name=`spine${i}`; bone.position.z=z;
    mesh.add(bone); // independent pivots: legacy code writes absolute x/y
    return {g:bone,z};
  });
  const legs=anchors.map((p,i)=>{
    const bone=new THREE.Bone(), parent=segs[parents[i]].g;
    bone.name=LIMBS[i]; bone.position.copy(p).sub(parent.position);
    parent.add(bone);
    return {g:bone,s:Math.sign(p.x)||1,f:i<2?1:-1};
  });
  const skeleton=new THREE.Skeleton([...segs,...legs].map(n=>n.g));
  mesh.updateMatrixWorld(true);
  mesh.bind(skeleton);
  mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.boundingSphere=geo.boundingSphere.clone();
  mesh.boundingSphere.radius+=small?.45:.75;
  g.visible=false;
  return {g,b,segs,legs,mesh};
}
