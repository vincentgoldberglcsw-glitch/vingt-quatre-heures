import * as THREE from 'three';
// Return walls for a symmetric pair of flank regions, along the local lateral axis.
export function flankWalls(positions,indices,depth){
 const edges=new Map(), key=p=>p.map(x=>Math.round(x*100000)).join(',');
 const pt=i=>Array.from(positions.slice(i*3,i*3+3));
 const n=indices?indices.length:positions.length/3;
 const move=p=>[p[0]-Math.sign(p[0])*depth,p[1],p[2]];
 for(let i=0;i<n;i+=3){const t=[0,1,2].map(j=>pt(indices?indices[i+j]:i+j));for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3],ka=key(a),kb=key(b);if(ka===kb)continue;const k=ka<kb?ka+'|'+kb:kb+'|'+ka;const e=edges.get(k);if(e)e.n++;else edges.set(k,{a,b,n:1});}}
 const walls=[];for(const {a,b,n} of edges.values())if(n===1)walls.push(...a,...b,...move(b),...a,...move(b),...move(a));return walls;
}
export function recessFlanks(K,g,floor,edge,depth){
 const p=g.getAttribute('position'),w=flankWalls(p.array,g.index?.array,depth);
 const wall=new THREE.BufferGeometry();wall.setAttribute('position',new THREE.Float32BufferAttribute(w,3));wall.computeVertexNormals();
 for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)-Math.sign(p.getX(i))*depth);p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();K.add(g,floor);K.add(wall,edge);
}
