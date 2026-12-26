// Broken sandstone after the owner's terrain kit: bedded, fractured blocks, shards for when they shatter,
// and the natural ledges the paddock vehicles are parked on.
import * as T from 'three';
import {mergeVertices, mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {noise} from './track.js';

const TAU=Math.PI*2, c=new T.Color(), v=new T.Vector3();
export const BEDS=[0x8b5941,0xab7657,0xbd8b6a,0x966249,0xc79a77,0x7e4f3b,0xb07f60,0x9d6b50].map(h=>new T.Color(h));
const rng=s=>{let n=(s*7919+13)%2147483647||1;return()=>(n=n*16807%2147483647)/2147483647;};
const fract=x=>x-Math.floor(x), h1=x=>fract(Math.sin(x*127.1+3.7)*43758.5453);
export function bedColour(y,shade=1){const b=y+400,k=Math.floor(b);return c.copy(BEDS[k%8]).lerp(BEDS[(k+1)%8],T.MathUtils.smoothstep(b-k,.72,1)).multiplyScalar(shade);}

// Weathered sandstone surface: sand grain, thin bedding lines, hairline cracks and pits, as colour and as relief.
let surf=null;
export function rockSurface(){
 if(surf)return surf;const N=512,mk=()=>{const q=document.createElement('canvas');q.width=q.height=N;return q;},A=mk(),B=mk(),a=A.getContext('2d'),b=B.getContext('2d'),I=a.createImageData(N,N),J=b.createImageData(N,N),r=rng(5);
 const lat=n=>{const t=Float32Array.from({length:n*n},r);return(u,v)=>{const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const p=j%n*n,q=(j+1)%n*n,m=i%n,k=(i+1)%n;return(t[p+m]*(1-f)+t[p+k]*f)*(1-g)+(t[q+m]*(1-f)+t[q+k]*f)*g;};};
 const L=[6,17,41,97,210].map(lat);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,w=y/N,n0=L[0](u,w),n1=L[1](u,w),n2=L[2](u,w),n3=L[3](u,w),n4=L[4](u,w),k=(y*N+x)*4;
  const line=Math.pow(.5+.5*Math.sin(TAU*(17*w+1.1*n0+.35*n1)),6),crack=Math.pow(1-Math.abs(2*n1-1),30),pit=Math.max(0,n3-.72)*2.6;
  const l=218+38*(n1-.5)+46*(n2-.5)+44*(n3-.5)+40*(n4-.5)-13*line-34*crack-60*pit,h=140+60*(n2-.5)+76*(n3-.5)+54*(n4-.5)-20*line-62*crack-95*pit;
  I.data.set([l,l*.985,l*.97,255],k);J.data.set([h,h,h,255],k);}
 a.putImageData(I,0,0);b.putImageData(J,0,0);const t=(q,s)=>{const m=new T.CanvasTexture(q);if(s)m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=8;return m;};
 return surf={map:t(A,true),relief:t(B,false)};
}
export const rockMaterial=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.97,envMapIntensity:.18,map:rockSurface().map,bumpMap:rockSurface().relief,bumpScale:1.25,...o});

// A block bounded by a handful of fracture planes, stepped along its beds. fresh: pale, newly broken faces.
export function boulder(seed,{detail=6,planes=11,sharp=26,beds=5,fresh=0,squash=.82}={}){
 const r=rng(seed),P=[];
 for(let i=0;i<planes;i++){const y=1-2*(i+.5)/planes,a=i*2.39996+r()*1.1,q=Math.sqrt(1-y*y);P.push([new T.Vector3(Math.cos(a)*q+(r()-.5)*.35,y*.75+(r()-.5)*.3,Math.sin(a)*q+(r()-.5)*.35).normalize(),.66+r()*.27]);}
 P.push([new T.Vector3((r()-.5)*.35,1,(r()-.5)*.35).normalize(),.60+r()*.16],[new T.Vector3((r()-.5)*.3,-1,(r()-.5)*.3).normalize(),.72]);
 let g=new T.IcosahedronGeometry(1,detail);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);
 const p=g.attributes.position,C=[],U=[],off=Array.from({length:32},()=>(r()-.5)*.10),ph=r()*9,tilt=(r()-.5)*.3;
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).normalize();let s=0;for(const [n,d] of P){const t=v.dot(n)/d;if(t>0)s+=Math.pow(t,sharp);}
  v.multiplyScalar(Math.pow(s,-1/sharp));
  const b=(v.y+v.x*tilt+2)*beds+.35*noise(v.x*2+ph,v.z*2),k=Math.floor(b),f=b-k,seam=Math.pow(Math.abs(f-.5)*2,7),side=1-Math.min(1,Math.pow(Math.abs(v.y)/.62,6));
  const rough=(noise(v.x*3.1+ph,v.z*3.1+v.y*2.7)-.5)*.13+(noise(v.z*8+ph,v.x*8+v.y*7)-.5)*.07,w=1+rough+side*(off[k%32]-.10*seam);
  p.setXYZ(i,v.x*w,(v.y*squash)*(1+rough),v.z*w);
  const grime=.80+.34*noise(v.x*4+ph,v.z*4+v.y*5)-.30*seam*side+.10*Math.max(0,v.y);
  bedColour(b*.8+seed*1.7,grime);if(fresh)c.lerp(new T.Color(0xd9a27a),fresh*(.35+.5*noise(v.x*5+seed,v.y*5+v.z*3)));
  C.push(c.r,c.g,c.b);U.push(v.x*.55+v.z*.36,v.y*.75+v.z*.25);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g;
}

// A natural rock shelf for one vehicle: flat where the tyres stand, ragged and stepped at the rim, with fallen blocks at its foot.
export function ledge(at,w,l,top,yaw,ground,seed,mobile=false){
 const co=Math.cos(yaw),si=Math.sin(yaw),N=mobile?72:132,rows=mobile?12:20,P=[],C=[],U=[],I=[],r=rng(seed+31),ph=r()*50;
 const W=(x,z)=>[at.x+co*x+si*z,at.z-si*x+co*z];
 const put=(x,y,z,shade,mix=0,swirl=0)=>{const [X,Z]=W(x,z);P.push(X,y,Z);bedColour(swirl||y*2.1+Math.sin(X*.13)*.5+seed,shade);if(mix)c.lerp(new T.Color(0xc79d72),mix);C.push(c.r,c.g,c.b);U.push(swirl?X/3:(x+z)/3,swirl?Z/3:y/2.2);};
 const rings=[0,.3,.6,.85,1],per=N+1;
 const rim=a=>{const u=Math.cos(a),q=Math.sin(a),R=Math.pow(Math.pow(Math.abs(u)/(w+.05),7)+Math.pow(Math.abs(q)/(l+.05),7),-1/7),[X,Z]=W(u*R,q*R);
  const bite=.16+.55*noise(X*.55+ph,Z*.55)+.30*noise(X*1.9,Z*1.9+ph)-.34*Math.pow(.5+.5*Math.cos(a*9+ph+2*noise(X*.4,Z*.4)),14);return [u,q,R,Math.max(0,bite)];};
 for(const k of rings)for(let i=0;i<=N;i++){const [u,q,R,b]=rim(i/N*TAU),e=(R+b)*k,x=u*e,z=q*e,[X,Z]=W(x,z),s=noise(X*.5,Z*.5);
  put(x,top-.012-.05*T.MathUtils.smoothstep(k,.86,1)*noise(X*2,Z*2),z,.93+.18*noise(X*1.4,Z*1.4),.16+.42*T.MathUtils.smoothstep(noise(X*.35+9,Z*.35),.45,.75),400*0+2+3.1*s+.6*noise(X*1.5,Z*1.5)+.001);}
 for(let j=1;j<=rows;j++)for(let i=0;i<=N;i++){const a=i/N*TAU,[u,q,R,b]=rim(a),t=j/rows;
  const probe=R+b+.5,[gx,gz]=W(u*probe,q*probe),floor=ground(gx,gz)-.35,h=Math.max(.3,top-floor),y=top-h*t;
  const bed=y*2.1+.25*noise(u*3+ph,q*3),k=Math.floor(bed+400),f=fract(bed),seam=Math.pow(Math.abs(f-.5)*2,6);
  const step=.24*h1(k+seed)*Math.min(1,t*4)+.42*t*t*Math.min(1.6,h)+.09*h1(k*3.3+Math.floor(a*7+h1(k)*5));
  const joint=.20*Math.pow(.5+.5*Math.cos(a*17+ph+k*1.3),20)*Math.min(1,t*5);
  const e=R+b+step-joint-.09*seam*Math.min(1,t*5)+(noise(a*9+ph,y*3)-.5)*.10;
  put(u*e,y,q*e,(.74+.30*noise(a*11,y*2.6))*(1-.34*seam)*(1-1.6*joint)*(1-.22*t));}
 const all=rings.length+rows;for(let j=0;j<all-1;j++)for(let i=0;i<N;i++){const n=j*per+i,m=n+per;I.push(n,n+1,m,n+1,m+1,m);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const nrm=g.attributes.normal;for(let j=0;j<all;j++){const A=j*per,B=A+N,x=nrm.getX(A)+nrm.getX(B),y=nrm.getY(A)+nrm.getY(B),z=nrm.getZ(A)+nrm.getZ(B),d=Math.hypot(x,y,z)||1;nrm.setXYZ(A,x/d,y/d,z/d);nrm.setXYZ(B,x/d,y/d,z/d);}
 return mergeGeometries([g,rubble(seed+5,mobile?9:22,()=>{const a=r()*TAU,[u,q,R,b]=rim(a),e=R+b+.35+r()*r()*1.5;return W(u*e,q*e);},ground,.10,.46)]);
}
// Fallen blocks, big ones first. where() gives a ground position.
const bank=[];
export function rubble(seed,n,where,ground,lo,hi,flat=false){
 if(!bank.length)for(let i=0;i<5;i++)bank.push(boulder(60+i,{detail:3,planes:7,sharp:22,beds:3}));
 const r=rng(seed),out=[];for(let i=0;i<n;i++){const [x,z]=where(i),s=lo+(hi-lo)*Math.pow(r(),2.4),g=bank[Math.floor(r()*5)].clone();
  g.scale(s*(.8+r()*.6),s*(.6+r()*.45),s*(.8+r()*.5));g.rotateZ((r()-.5)*.6);g.rotateY(r()*TAU);g.translate(x,ground(x,z)+s*.22,z);out.push(g);}
 const m=mergeGeometries(out);out.forEach(g=>g.dispose());return flat?m.toNonIndexed():m;
}
