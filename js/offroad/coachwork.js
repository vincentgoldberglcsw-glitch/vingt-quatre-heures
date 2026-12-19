// Reference coachwork surfaces. Corners ordered bottom-left, top-left, top-right, bottom-right.
import * as THREE from 'three';
import {DETAIL} from './kit.js';
export function curvedPane(K,M,corners,{bow=.035,frame=M.chrome,seal=M.dark,r=.008,outward=[0,0,1],edgeBow=true}={}){
 const [a,b,c,d]=corners.map(q=>new THREE.Vector3(...q)),normal=new THREE.Vector3(...outward).normalize(),pos=[],ix=[],n=DETAIL.low?14:32,m=DETAIL.low?8:18;
 const point=(u,v)=>{const q=a.clone().lerp(d,u).lerp(b.clone().lerp(c,u),v);return q.addScaledVector(normal,bow*Math.sin(Math.PI*u)*(edgeBow?(.63+.37*Math.sin(Math.PI*v)):Math.sin(Math.PI*v)));};
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){pos.push(...point(i/n,j/m).toArray());if(i<n&&j<m){const k=j*(n+1)+i;ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();K.add(g,M.glass);
 const path=[];for(let i=0;i<n;i++)path.push(point(i/n,0));for(let i=0;i<m;i++)path.push(point(1,i/m));for(let i=0;i<n;i++)path.push(point(1-i/n,1));for(let i=0;i<m;i++)path.push(point(0,1-i/m));
 K.tube(path.map(q=>q.toArray()),r*1.28,seal,{closed:true,cap:false,bend:.018});K.tube(path.map(q=>q.clone().addScaledVector(normal,r*.64).toArray()),r*.68,frame,{closed:true,cap:false,bend:.018});
 return point;
}
// Closed, rounded rectangular sections with continuously varying width, depth and centre. Used for the Osceola's lower coach body.
export function carriageTub(K,mat,rings,interp){const n=DETAIL.low?48:96,m=DETAIL.low?32:68,pos=[],ix=[];const y0=rings[0][0],y1=rings.at(-1)[0];const ws=interp(rings.map(r=>[r[0],r[1]])),zs0=interp(rings.map(r=>[r[0],r[2]])),zs1=interp(rings.map(r=>[r[0],r[3]]));
 for(let j=0;j<=m;j++){const y=y0+(y1-y0)*j/m,w=ws(y),z0=zs0(y),z1=zs1(y),zc=(z0+z1)/2,depth=(z1-z0)/2;for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;const s=Math.sin(a),c=Math.cos(a),pow=v=>Math.sign(v)*Math.pow(Math.abs(v),.22);pos.push(w*pow(s),y,zc+depth*pow(c));if(j<m&&i<n){const k=j*(n+1)+i;ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();K.add(g,mat);return g;
}
