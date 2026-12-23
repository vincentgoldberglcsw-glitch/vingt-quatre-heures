// Localized front-grille geometry for the two classic-car candidates.
import * as THREE from 'three';
// Split a triangle in XY against a convex opening; interpolate existing smooth normals.
// Only the front cap is processed. Body stations, wheelbase and the rear cap are untouched.
export function clipOpening(poly,opening){
 const area=opening.reduce((s,a,i)=>{const b=opening[(i+1)%opening.length];return s+a[0]*b[1]-a[1]*b[0];},0),sign=area>=0?1:-1;
 const dist=(v,a,b)=>sign*((b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0]));
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const outside=[];let inside=poly;
 for(let j=0;j<opening.length&&inside.length>=3;j++){
   const a=opening[j],b=opening[(j+1)%opening.length],yes=[],no=[];
   for(let i=0;i<inside.length;i++){
     const p=inside[i],q=inside[(i+1)%inside.length],dp=dist(p,a,b),dq=dist(q,a,b),ip=dp>=-1e-10,iq=dq>=-1e-10;
     (ip?yes:no).push(p);if(ip!==iq){const t=Math.max(0,Math.min(1,dp/(dp-dq)));const m=mix(p,q,t);yes.push(m);no.push(m);}
   }
   if(no.length>=3)outside.push(no);inside=yes;
 }
 return {outside,inside:inside.length>=3?inside:[],dist};
}
export function frontGrille(K,cap,paint,dark,edge,frontZ,openings,depth=.034){
 const src=cap.index?cap.toNonIndexed():cap,pa=src.attributes.position,na=src.attributes.normal;
 let polys=[];for(let i=0;i<pa.count;i+=3)polys.push([0,1,2].map(j=>{const k=i+j;return [pa.getX(k),pa.getY(k),pa.getZ(k),na.getX(k),na.getY(k),na.getZ(k)];}));
 const well=[],wall=[];
 for(const opening of openings){const remaining=[];
   for(const poly of polys){if(poly.some(v=>v[2]<frontZ-1e-5)){remaining.push(poly);continue;}
     const {outside,inside}=clipOpening(poly,opening);remaining.push(...outside);if(!inside.length)continue;
     well.push(inside.map(v=>[v[0],v[1],v[2]-depth,...v.slice(3)]));
     for(let j=0;j<inside.length;j++){const a=inside[j],b=inside[(j+1)%inside.length];
       const boundary=opening.some((p,i)=>{const q=opening[(i+1)%opening.length],dx=q[0]-p[0],dy=q[1]-p[1];const f=v=>dx*(v[1]-p[1])-dy*(v[0]-p[0]);return Math.abs(f(a))<1e-8&&Math.abs(f(b))<1e-8;});
       if(boundary&&Math.hypot(a[0]-b[0],a[1]-b[1])>1e-7)wall.push([a,b,[b[0],b[1],b[2]-depth],[a[0],a[1],a[2]-depth]]);
     }
   }polys=remaining;
 }
 const mesh=(pp,mat,normals)=>{const p=[],n=[];for(const poly of pp)for(let j=1;j<poly.length-1;j++){const a=poly[0],b=poly[j],c=poly[j+1];const ab=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),ac=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]);if(ab.cross(ac).lengthSq()<1e-18)continue;for(const v of [a,b,c]){p.push(...v.slice(0,3));if(normals){const nn=new THREE.Vector3(...v.slice(3,6)).normalize();n.push(...nn.toArray());}}}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(normals)geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));else geo.computeVertexNormals();K.add(geo,mat);};
 mesh(polys,paint,true);mesh(well,dark,true);mesh(wall,edge,false);
 if(src!==cap)src.dispose();cap.dispose();
}
