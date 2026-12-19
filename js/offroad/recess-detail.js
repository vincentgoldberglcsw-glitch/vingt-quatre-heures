// Recess an existing material region without moving its surrounding bodywork.
// Geometry may have duplicated vertices (creased normals); count edges by position.
import * as THREE from 'three';
export function recessWalls(positions, indices, depth) {
  const edges = new Map(), key = p => p.map(x => Math.round(x * 100000)).join(',');
  const point = i => [positions[i*3], positions[i*3+1], positions[i*3+2]];
  const n = indices ? indices.length : positions.length/3;
  for (let i=0;i<n;i+=3) {
    const p=[0,1,2].map(j=>point(indices?indices[i+j]:i+j));
    for(let j=0;j<3;j++) {const a=p[j],b=p[(j+1)%3],ka=key(a),kb=key(b); if(ka===kb)continue;
      const k=ka<kb?ka+'|'+kb:kb+'|'+ka; const e=edges.get(k); if(e)e.count++;else edges.set(k,{a,b,count:1});}
  }
  const out=[];for(const {a,b,count} of edges.values())if(count===1){const c=[b[0],b[1]-depth,b[2]],d=[a[0],a[1]-depth,a[2]];out.push(...a,...b,...c,...a,...c,...d);}
  return out;
}
export function recessRegion(K, geometry, floorMaterial, edgeMaterial, depth) {
  const p=geometry.getAttribute('position').array, indices=geometry.index?.array;
  const walls=recessWalls(p,indices,depth), g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(walls,3));g.computeVertexNormals();
  geometry.translate(0,-depth,0);K.add(geometry,floorMaterial);K.add(g,edgeMaterial);
}
// A thin shaped blade, with an underside and a distinct trailing edge.
export function ventBlade(K, topY, z, halfWidth, chord, lift, material) {
  const P=[],I=[],N=16;
  for(let j=0;j<=N;j++){const x=-halfWidth+2*halfWidth*j/N;
    for(const [dz,dy] of [[-chord/2,lift],[chord/2,lift*.30],[chord/2,lift*.30-.005],[-chord/2,lift-.005]])P.push(x,topY(z+dz,Math.abs(x))+dy,z+dz);
    if(j<N)for(let k=0;k<4;k++){const a=j*4+k,b=j*4+(k+1)%4,c=b+4,d=a+4;I.push(a,b,c,a,c,d);}}
  I.push(0,2,1,0,3,2,N*4,N*4+1,N*4+2,N*4,N*4+2,N*4+3);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();K.add(g,material);
}
