// Sculpting kit: a creature or a figure is described by overlapping muscles and bones (ellipsoids and tapered limbs) that melt into one another,
// and comes back as a single smooth skin, coloured per vertex. The skin's fine relief (hide, scales, cloth) is computed in the shader, so it stays sharp up close.
import * as T from 'three';

const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const hash=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295;};
export function noise3(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 const L=(a,b,t)=>a+(b-a)*t,q=(a,b)=>L(hash(i,j+a,k+b),hash(i+1,j+a,k+b),u);return L(L(q(0,0),q(1,0),v),L(q(0,1),q(1,1),v),w);}
export const fbm=(x,y,z,n=3)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*noise3(x,y,z);t+=a;a*=.5;x=x*2.03+7.1;y=y*2.03+3.7;z=z*2.03+1.9;}return s/t;};

// ball(c,r,{rot,col,k,cut}) and limb(a,b,ra,rb,{flat:[sx,sy,sz],...}); col is a hex colour, k the softness of the join, cut:true carves instead of adding
export const ball=(c,r,o={})=>({t:0,c,r:typeof r==='number'?[r,r,r]:r,...o});
export const limb=(a,b,ra,rb=ra,o={})=>({t:1,a,b,ra,rb,...o});
export const mirror=(...p)=>p.flatMap(q=>{const f=v=>[-v[0],v[1],v[2]],m={...q};if(q.t===0){m.c=f(q.c);if(q.rot)m.rot=[q.rot[0],-q.rot[1],-q.rot[2]];}else{m.a=f(q.a);m.b=f(q.b);}return[q,m];});

function prep(p,k0){const C=new T.Color(p.col??0xffffff),q={...p,k:p.k??k0,C:[C.r,C.g,C.b],own:p.col!==undefined};
 if(p.t===0){q.R=Math.max(...p.r);if(p.rot){const m=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...p.rot))).transpose();q.m=m.elements;}q.lo=p.c.map(v=>v-q.R);q.hi=p.c.map(v=>v+q.R);}
 else{const f=p.flat||[1,1,1];q.f=f.map(v=>1/v);q.fm=Math.min(...f);q.d=p.b.map((v,i)=>(v-p.a[i])/f[i]);q.L2=q.d[0]**2+q.d[1]**2+q.d[2]**2||1e-9;const R=Math.max(p.ra,p.rb)*Math.max(...f);q.lo=p.a.map((v,i)=>Math.min(v,p.b[i])-R);q.hi=p.a.map((v,i)=>Math.max(v,p.b[i])+R);}
 return q;}
function dist(q,x,y,z){
 if(q.t===0){let a=x-q.c[0],b=y-q.c[1],c=z-q.c[2];if(q.m){const m=q.m,u=m[0]*a+m[3]*b+m[6]*c,v=m[1]*a+m[4]*b+m[7]*c,w=m[2]*a+m[5]*b+m[8]*c;a=u;b=v;c=w;}
  const r=q.r,k0=Math.hypot(a/r[0],b/r[1],c/r[2]);if(k0<1e-6)return-Math.min(r[0],r[1],r[2]);const k1=Math.hypot(a/(r[0]*r[0]),b/(r[1]*r[1]),c/(r[2]*r[2]));return k0*(k0-1)/k1;}
 const a=(x-q.a[0])*q.f[0],b=(y-q.a[1])*q.f[1],c=(z-q.a[2])*q.f[2],t=clamp((a*q.d[0]+b*q.d[1]+c*q.d[2])/q.L2,0,1);return(Math.hypot(a-q.d[0]*t,b-q.d[1]*t,c-q.d[2]*t)-(q.ra+(q.rb-q.ra)*t))*q.fm;}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};

// paint(p,n)->[r,g,b] colours every part that has no col of its own (markings, a pale belly, dirt)
export function flesh(prims,{h=.04,k=.08,paint=null,relief=0,reliefScale=6,index=true}={}){
 const Q=prims.map(p=>prep(p,k)),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const q of Q)if(!q.cut)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],q.lo[i]);hi[i]=Math.max(hi[i],q.hi[i]);}
 const pad=h*2.5,n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i]+2*pad)/h)+1),o=lo.map(v=>v-pad),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz).fill(1e3);
 for(const q of Q){const m=q.k+h*2,a=[0,1,2].map(i=>clamp(Math.floor((q.lo[i]-m-o[i])/h),0,n[i]-1)),b=[0,1,2].map(i=>clamp(Math.ceil((q.hi[i]+m-o[i])/h),0,n[i]-1));
  for(let z=a[2];z<=b[2];z++)for(let y=a[1];y<=b[1];y++){let e=(z*ny+y)*nx+a[0];for(let x=a[0];x<=b[0];x++,e++){const d=dist(q,o[0]+x*h,o[1]+y*h,o[2]+z*h);F[e]=q.cut?-smin(-F[e],d,q.k):F[e]>900?Math.min(F[e],d):smin(F[e],d,q.k);}}}
 const near=(x,y,z)=>Q.filter(q=>{const m=q.k+h*2;return x>q.lo[0]-m&&x<q.hi[0]+m&&y>q.lo[1]-m&&y<q.hi[1]+m&&z>q.lo[2]-m&&z<q.hi[2]+m;});
 const at=(L,x,y,z)=>{let d=1e3;for(const q of L){const e=dist(q,x,y,z);d=q.cut?-smin(-d,e,q.k):d>900?e:smin(d,e,q.k);}if(relief)d-=typeof relief==='function'?relief(x,y,z):relief*(fbm(x*reliefScale,y*reliefScale,z*reliefScale)-.5);return d;};
 const id=new Int32Array(nx*ny*nz).fill(-1),P=[],N=[],C=[],I=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],g8=new Float64Array(8);
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const e=(z*ny+y)*nx+x;let s=0;for(let c=0;c<8;c++){const v=F[e+(c&1)+(c>>1&1)*nx+(c>>2)*nx*ny];g8[c]=v;if(v<0)s++;}if(s===0||s===8)continue;
  let px=0,py=0,pz=0,m=0;for(const[a,b]of E){if((g8[a]<0)===(g8[b]<0))continue;const t=g8[a]/(g8[a]-g8[b]);px+=(a&1)+((b&1)-(a&1))*t;py+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;pz+=(a>>2)+((b>>2)-(a>>2))*t;m++;}
  let X=o[0]+(x+px/m)*h,Y=o[1]+(y+py/m)*h,Zz=o[2]+(z+pz/m)*h;const L=near(X,Y,Zz);let gx,gy,gz;const w=h*.35;
  for(let r=0;r<2;r++){const d=at(L,X,Y,Zz);gx=at(L,X+w,Y,Zz)-d;gy=at(L,X,Y+w,Zz)-d;gz=at(L,X,Y,Zz+w)-d;const l=Math.hypot(gx,gy,gz)||1;if(r<1){const u=clamp(d/(l/w),-h*.7,h*.7);X-=gx/l*u;Y-=gy/l*u;Zz-=gz/l*u;}gx/=l;gy/=l;gz/=l;}
  let r=0,g=0,b=0,W=0,W0=0;for(const q of L){const v=dist(q,X,Y,Zz),u=q.cut?(q.col===undefined?0:Math.exp(-Math.abs(v)/(q.ck||h*.7))*3):Math.exp(-Math.max(0,v+.0001)/(q.ck||q.k*.22+1e-4))*(q.w||1);W+=u;if(paint&&!q.own){W0+=u;continue;}r+=q.C[0]*u;g+=q.C[1]*u;b+=q.C[2]*u;}
  let c=W>1e-9?[r/W,g/W,b/W]:[0,0,0];if(paint){const q=paint([X,Y,Zz],[gx,gy,gz]),f=W>1e-9?W0/W:1;c=c.map((v,i)=>v+q[i]*f);}id[e]=P.length/3;P.push(X,Y,Zz);N.push(gx,gy,gz);C.push(...c);}
 const sx=1,sy=nx,sz=nx*ny,quad=(a,b,c,d,f)=>{const A=id[a],B=id[b],D=id[c],G=id[d];if(A<0||B<0||D<0||G<0)return;f?I.push(A,B,D,A,D,G):I.push(A,D,B,A,G,D);};
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const e=(z*ny+y)*nx+x,s=F[e]<0;
  if(s!==F[e+sx]<0)quad(e-sy-sz,e-sz,e,e-sy,s);if(s!==F[e+sy]<0)quad(e-sx-sz,e-sx,e,e-sz,s);if(s!==F[e+sz]<0)quad(e-sx-sy,e-sy,e,e-sx,s);}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));
 const U=new Float32Array(P.length/3*2);for(let i=0;i<U.length/2;i++){U[i*2]=P[i*3]+P[i*3+2];U[i*2+1]=P[i*3+1];}G.setAttribute('uv',new T.BufferAttribute(U,2));G.setIndex(I);G.computeBoundingSphere();G.computeBoundingBox();return index?G:G.toNonIndexed();}

// A tapered tube through points, for horns, tails and whiskers. pts: [x,y,z,radius]; colour(u)->hex
export function horn(pts,colour=()=>0xd8cba8,{seg=28,sides=12,ridges=0}={}){
 const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],p[2]))),F=cv.computeFrenetFrames(seg,false),P=[],N=[],C=[],I=[],U=[],c=new T.Color(),v=new T.Vector3(),w=new T.Vector3();
 for(let i=0;i<=seg;i++){const t=i/seg;cv.getPoint(t,v);const f=t*(pts.length-1),a=Math.min(pts.length-2,Math.floor(f)),R=pts[a][3]+(pts[a+1][3]-pts[a][3])*(f-a);c.set(colour(t));
  for(let j=0;j<=sides;j++){const q=j/sides*Math.PI*2,r=R*(1+ridges*Math.sin(t*90)*(1-t)*.5);w.copy(F.normals[i]).multiplyScalar(Math.cos(q)).addScaledVector(F.binormals[i],Math.sin(q));P.push(v.x+w.x*r,v.y+w.y*r,v.z+w.z*r);N.push(w.x,w.y,w.z);const s=.9+.2*noise3(i*.6,j*1.1,3);C.push(c.r*s,c.g*s,c.b*s);U.push(j/sides,t);
   if(i<seg&&j<sides){const k=i*(sides+1)+j;I.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1);}}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);return G;}

// Skins. kind: 'hide' short lying hair, 'scale' reptile scales, 'cloth' a weave, 'skin' fine pores, 'chitin' insect shell. size: how fine; the pattern lives in the creature's own space.
export const GL=`
 float fh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float fn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float cell(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int k=-1;k<=1;k++){vec3 g=vec3(k,y,z),o=vec3(fh(i+g),fh(i+g+7.3),fh(i+g+3.1))*.55+.2;float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return clamp((b-a)*2.6,0.,1.);}
`,KIND={
 hide:'.6*fn(vP*vec3(1.,.42,.3)*S)+.4*fn(vP*vec3(2.1,.8,.6)*S+9.)',
 wool:'.55*fn(vP*S)+.45*fn(vP*S*2.3)',
 scale:'cell(vP*S)',
 skin:'.5*fn(vP*S)+.5*fn(vP*S*2.7+4.)',
 cloth:'.62*fn(vP*S*.12)+.19*(.5+.5*sin(vP.y*S*2.4))+.19*(.5+.5*sin((vP.x+vP.z)*S*2.4))',
 chitin:'fn(vP*S*.6)*.7+.3*fn(vP*S*2.)',
 hair:'.6*fn(vP*vec3(1.,.16,.16)*S)+.4*fn(vP*vec3(2.3,.3,.3)*S)'};
export function skinMat({kind='hide',size=60,bump=.5,tone=.35,rough=.85,clear=0,...o}={}){
 const M=clear?new T.MeshPhysicalMaterial({vertexColors:true,roughness:rough,clearcoat:clear,clearcoatRoughness:.35,...o}):new T.MeshStandardMaterial({vertexColors:true,roughness:rough,...o});
 M.onBeforeCompile=s=>{s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vP=position;');
  s.fragmentShader='varying vec3 vP;\n'+GL+`float ht(vec3 vP){float S=${size.toFixed(2)};return ${KIND[kind]};}\n`+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>\n float fFar=clamp(1.-length(fwidth(vP))*${(size*(kind==='scale'?.95:.55)).toFixed(2)},0.,1.),hC=ht(vP);diffuseColor.rgb*=mix(1.,mix(${(1-tone).toFixed(3)},${(1+tone*.55).toFixed(3)},hC),fFar);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n if(fFar>.02){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(hC),hy=dFdy(hC);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);float us=length(dx)/max(length(dFdx(vP)),1e-9);vec3 gd=sign(dt)*(hx*r1+hy*r2)*us;normal=normalize(abs(dt)*normal-gd*${(bump/size*2.2).toFixed(5)}*fFar);}`);};
 M.customProgramCacheKey=()=>['flesh',kind,size,bump,tone,clear?1:0].join();return M;}
// distance to the surface of a set of shapes, for seating hair and glasses on it
export function field(prims,k0=.08){const Q=prims.map(p=>prep(p,k0));return(x,y,z)=>{let d=1e3;for(const q of Q){const e=dist(q,x,y,z);d=q.cut?-smin(-d,e,q.k):d>900?e:smin(d,e,q.k);}return d;};}
// many geometries (indexed or not) into one, keeping position, normal and colour
export function weld(list){const P=[],N=[],C=[];for(let g of list){if(g.index)g=g.toNonIndexed();P.push(g.attributes.position.array);N.push(g.attributes.normal.array);C.push(g.attributes.color.array);}
 const cat=(L)=>{const o=new Float32Array(L.reduce((s,a)=>s+a.length,0));let k=0;for(const a of L){o.set(a,k);k+=a.length;}return new T.BufferAttribute(o,3);},g=new T.BufferGeometry();g.setAttribute('position',cat(P));g.setAttribute('normal',cat(N));g.setAttribute('color',cat(C));return g;}
