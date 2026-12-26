// The cabin seen from the driver's seat (2026-12-26). Measures the car's own bodywork from above, once, then closes the gap between dashboard and windscreen
// with a trimmed dash top and hangs a cloth lining under a bare roof. The cars themselves are not altered. Also says how high the bonnet is, for the bonnet camera.
import * as T from 'three';
import {skinMat} from './flesh.js';
const S=.03,X0=-.9,NX=61,NZ=130;
let trim=null,cloth=null;
const median=a=>{a=[...a].sort((p,q)=>p-q);return a[a.length>>1];};
export function measure(hero,eye,skip){const Z0=eye[2]-.7,top=new Float32Array(NX*NZ).fill(-9),roof=new Float32Array(NX*NZ).fill(9),all=new Float32Array(NX*NZ).fill(-9),inv=new T.Matrix4(),M=new T.Matrix4(),v=new T.Vector3(),p=[];hero.updateMatrixWorld(true);inv.copy(hero.matrixWorld).invert();
 const see=o=>{if(o===skip||o.visible===false&&o!==hero)return;if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!(o.material.transparent&&o.material.opacity<.95)&&!(o.material.transmission>0)){const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;if(P&&n<900000){M.multiplyMatrices(inv,o.matrixWorld);
   const w=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);w[i*3]=v.x;w[i*3+1]=v.y;w[i*3+2]=v.z;}
   for(let i=0;i+2<n;i+=3){const a=(I?I.getX(i):i)*3,b=(I?I.getX(i+1):i+1)*3,c=(I?I.getX(i+2):i+2)*3,ax=(w[a]-X0)/S,az=(w[a+2]-Z0)/S,bx=(w[b]-X0)/S,bz=(w[b+2]-Z0)/S,cx=(w[c]-X0)/S,cz=(w[c+2]-Z0)/S,x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(NX-1,Math.floor(Math.max(ax,bx,cx))),z0=Math.max(0,Math.ceil(Math.min(az,bz,cz))),z1=Math.min(NZ-1,Math.floor(Math.max(az,bz,cz)));if(x0>x1||z0>z1)continue;const d=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(d)<1e-6)continue;
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const s=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/d,t=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/d;if(s<-1e-4||t<-1e-4||s+t>1.0001)continue;const y=s*w[a+1]+t*w[b+1]+(1-s-t)*w[c+1],k=z*NX+x;if(y<eye[1]-.02&&y>top[k])top[k]=y;if(y>eye[1]+.06&&y<roof[k])roof[k]=y;if(y>all[k])all[k]=y;}}}}
  for(const c of o.children)see(c);};see(hero);return{top,roof,all,Z0};}
function sheet(P,I,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;return o;}
export function cabin(hero,eye,skip,lining=true){trim=trim||skinMat({kind:'skin',size:90,bump:.35,tone:.18,rough:.78,vertexColors:false,color:0x1d1a18,side:T.DoubleSide});cloth=cloth||skinMat({kind:'cloth',size:160,bump:.2,tone:.12,rough:.95,vertexColors:false,color:0xb9b0a0,emissive:0x38332a,side:T.DoubleSide});
 const{top,roof,Z0}=measure(hero,eye,skip),g=new T.Group(),z=j=>Z0+j*S,x=i=>X0+i*S,j1=Math.round(.88/S),col=[];
 for(let i=0;i<NX;i++){let j=j1;const at=q=>top[q*NX+i];while(j<NZ-20&&at(j)<eye[1]-.52)j++;if(j>=NZ-20||z(j)-eye[2]>1.0){col.push(null);continue;}let e=j,h=at(j);while(e<NZ-2&&at(e+1)>h-.05){e++;h=at(e);if(z(e)-eye[2]>1.15)break;}let c=e+1;while(c<NZ&&at(c)<h-.09)c++;col.push(c<NZ&&c-e>1&&(c-e)*S<.95?{e,h,c,y:at(c)}:null);}
 const ok=col.filter((q,i)=>q&&Math.abs(x(i)-eye[0])>.27);if(ok.length>6){const E=median(ok.map(q=>q.e)),H=median(ok.map(q=>q.h)),C=median(ok.map(q=>q.c)),Y=median(ok.map(q=>q.y)),i0=col.findIndex(q=>q),i1=NX-1-[...col].reverse().findIndex(q=>q),P=[],I=[];let n=0;
  for(let i=i0-1;i<=i1+1;i++){const y=Math.min(Y,H+.01)-.014,w=x(i)/.8;for(let k=0;k<=6;k++){const u=k/6,zz=z(E-1)+(z(C+7)-z(E-1))*u;P.push(x(i),H-.004+(y-H)*u*u*(3-2*u)-(k===0?.02:0)-.03*w*w*u,zz);}if(n){const a=n*7;for(let k=1;k<7;k++)I.push(a-7+k-1,a-7+k,a+k-1,a-7+k,a+k,a+k-1);}n++;}
  g.userData.gap=+((C-E)*S).toFixed(2);if(g.userData.gap<.34)g.add(sheet(P,I,trim));}
 {const P=[],I=[],id=new Int32Array(NX*NZ).fill(-1);let n=0;const ends=[];for(let i=12;i<NX-12;i++){let e=0;for(let j=1;j<NZ-1;j++)if(roof[j*NX+i]<eye[1]+.8)e=j;if(e)ends.push(e);}const last=ends.length?median(ends)-3:0;for(let j=1;j<last;j++)for(let i=1;i<NX-1;i++){let s=0,c=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const y=roof[(j+a)*NX+i+b];if(y<eye[1]+.8){s+=y;c++;}}if(c<9||Math.abs(roof[j*NX+i]-s/9)>.02)continue;id[j*NX+i]=n++;P.push(x(i),s/9-.014,z(j));}
  for(let j=1;j<NZ;j++)for(let i=1;i<NX;i++){const a=id[(j-1)*NX+i-1],b=id[(j-1)*NX+i],c=id[j*NX+i-1],d=id[j*NX+i];if(a<0||b<0||c<0||d<0)continue;I.push(a,b,c,b,d,c);}if(lining&&I.length>600){g.add(sheet(P,I,cloth));g.userData.lining=1;}}
 g.traverse(o=>{o.castShadow=false;});return g;}
// top of the bodywork along the middle at a distance ahead of the driver's eye
export function bonnet(hero,eye,zAt,skip){const{all,Z0}=measure(hero,eye,skip);let y=-9;const j=Math.round((zAt-Z0)/S);for(let a=-3;a<=8;a++)for(let i=16;i<=44;i++){const q=all[Math.min(NZ-1,Math.max(0,j+a))*NX+i];if(q>y)y=q;}return y;}
