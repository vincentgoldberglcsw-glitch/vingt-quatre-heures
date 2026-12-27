// Visionary plants: psilocybe mushrooms, hemp, tree daturas and morning glories, as larger-than-life roadside scenery.
// Species and colour forms follow the owner's field-guide plates (Dec 2026). Shared by Alameda and Four Realms.
// Geometry and one drawn leaf atlas only: no image files. Each plant is ONE mesh with ONE shared material (one draw call).
// createPlant({kind, variety, seed, height}) returns a Mesh standing on y = 0, in metres.
import * as THREE from 'three';
const TAU=Math.PI*2,{sin,cos,sqrt,max,min,abs,PI}=Math;
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h),lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const UP=v3(0,1,0);
function rng(s){let a=(s>>>0)||1;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}

export const VARIETIES={
 psilocybe:['cubensis','zapotecorum','nigripes','mexicana','mazatecorum'],
 hemp:['female','male'],
 datura:['white','golden','peach','pink','red'],
 morningglory:['blue','white','pink','striped','star','rivea'],
};

// ---------- atlas: 4 cells of 512. 0 plain white, 1 hemp leaf, 2 heart leaf, 3 ovate leaf. Stem of each leaf at the bottom middle.
let MAT=null;
function atlas(){
 const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,512,512);
 const veins=(path,len,n,sp,x=0)=>{g.strokeStyle='rgba(255,255,235,.75)';g.lineCap='round';g.lineWidth=5;g.beginPath();g.moveTo(x,0);g.lineTo(x,-len*.96);g.stroke();g.lineWidth=2.4;for(let i=1;i<n;i++){const y=-len*i/n*.92;for(const s of[-1,1]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*sp*.5,y-len*.05,x+s*sp,y-len*.15);g.stroke();}}};
 // hemp: seven toothed leaflets from one point
 g.save();g.translate(512+256,390);
 [[0,350,1],[.5,315,.95],[-.5,315,.95],[1.02,250,.85],[-1.02,250,.85],[1.62,150,.62],[-1.62,150,.62]].reverse().forEach(([a,L,w])=>{g.save();g.rotate(a);
  const W=33*w,N=15,sh=t=>W*Math.pow(sin(PI*Math.pow(t,.82)),.9);
  g.beginPath();g.moveTo(0,0);for(const s of[1,-1]){for(let i=0;i<N;i++){const k=s>0?i:N-1-i,t=(k+.5)/N;if(s>0){g.lineTo(sh(t)*.80,-L*(t-.012));g.lineTo(sh(t)*1.14+1,-L*(t+.045));}else{g.lineTo(-sh(t)*1.14-1,-L*(t+.045));g.lineTo(-sh(t)*.80,-L*(t-.012));}}if(s>0)g.lineTo(0,-L);}g.closePath();
  const gr=g.createLinearGradient(-W,0,W,0);gr.addColorStop(0,'#b9b9b9');gr.addColorStop(.49,'#dedede');gr.addColorStop(.51,'#a5a5a5');gr.addColorStop(1,'#cfcfcf');g.fillStyle=gr;g.fill();g.clip();veins(0,L,11,W);g.restore();});
 g.strokeStyle='#ddd';g.lineWidth=8;g.beginPath();g.moveTo(0,0);g.lineTo(0,118);g.stroke();g.restore();
 // heart leaf
 g.save();g.translate(256,1024-70);g.beginPath();g.moveTo(0,-40);g.bezierCurveTo(60,40,235,5,222,-150);g.bezierCurveTo(212,-270,60,-330,0,-425);g.bezierCurveTo(-60,-330,-212,-270,-222,-150);g.bezierCurveTo(-235,5,-60,40,0,-40);
 g.save();let gr=g.createRadialGradient(0,-150,20,0,-190,260);gr.addColorStop(0,'#cfcfcf');gr.addColorStop(1,'#a9a9a9');g.fillStyle=gr;g.fill();g.clip();g.translate(0,-40);
 g.strokeStyle='rgba(255,255,235,.8)';g.lineWidth=6;for(const[x,y]of[[0,-385],[120,-240],[-120,-240],[200,-120],[-200,-120],[150,10],[-150,10]]){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(x*.6,y*.4,x,y);g.stroke();}g.restore();
 g.strokeStyle='#ddd';g.lineWidth=9;g.beginPath();g.moveTo(0,-40);g.lineTo(0,70);g.stroke();g.restore();
 // ovate leaf
 g.save();g.translate(768,1024-60);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(175,-40,165,-270,0,-440);g.bezierCurveTo(-165,-270,-175,-40,0,0);g.save();gr=g.createLinearGradient(-140,0,140,0);gr.addColorStop(0,'#a6a6a6');gr.addColorStop(.49,'#d2d2d2');gr.addColorStop(.51,'#9d9d9d');gr.addColorStop(1,'#c4c4c4');g.fillStyle=gr;g.fill();g.clip();veins(0,440,9,130);g.restore();g.strokeStyle='#ddd';g.lineWidth=9;g.beginPath();g.moveTo(0,0);g.lineTo(0,60);g.stroke();g.restore();
 // spread the leaf colour under the transparent pixels, so the edges do not turn black at a distance
 const im=g.getImageData(0,0,1024,1024),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<250){if(d[i+3]<8)d[i]=d[i+1]=d[i+2]=178;else for(let k=0;k<3;k++)d[i+k]=max(d[i+k],165);}
 const t=new THREE.DataTexture(new Uint8Array(d.buffer),1024,1024,THREE.RGBAFormat);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t;}
export function plantMaterial(){if(!MAT){MAT=new THREE.MeshStandardMaterial({map:atlas(),vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,roughness:.72,metalness:0});MAT.name='visionary plants';
 // thin leaves and petals keep their own upward light on both sides, instead of going black when seen from behind
 MAT.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''));};MAT.customProgramCacheKey=()=>'visionary-plants-1';}return MAT;}
const WHITE=[.25,.25];   // middle of the plain cell

// ---------- one growing mesh
class Build{
 constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];}
 vert(p,n,u,c){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.u.push(u[0],u[1]);this.c.push(c.r,c.g,c.b);return this.p.length/3-1;}
 // a grid of points f(i,j) with colours; normals from the finished surface
 grid(rows,cols,f,col){const P=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)P.push(f(i/rows,j/cols));const w=cols+1,at=(i,j)=>P[max(0,min(rows,i))*w+(j+cols)%cols],b=this.p.length/3,n=v3(),a=v3(),q=v3();
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){a.subVectors(at(i+1,j),at(i-1,j));q.subVectors(at(i,j+1),at(i,j-1));n.crossVectors(a,q);if(n.lengthSq()<1e-14)n.copy(UP);else n.normalize();this.vert(P[i*w+j],n,WHITE,col(i/rows,j/cols,P[i*w+j]));}
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const k=b+i*w+j;this.i.push(k,k+w,k+1,k+1,k+w,k+w+1);}}
 tube(pts,r,col,seg=8,sides=7){const c=pts.length>2?new THREE.CatmullRomCurve3(pts):new THREE.LineCurve3(...pts),F=c.computeFrenetFrames(seg,false),R=typeof r==='function'?r:()=>r,o=[];for(let i=0;i<=seg;i++)o.push(c.getPointAt(i/seg));
  this.grid(seg,sides,(s,t)=>{const i=Math.round(s*seg),a=-t*TAU,k=R(s,a);return o[i].clone().addScaledVector(F.normals[i],k*cos(a)).addScaledVector(F.binormals[i],k*sin(a));},col);return c;}
 // a leaf card: stem end at p, growing along dir, face toward up; bent in the middle so it is never a flat board
 leaf(cell,p,dir,up,len,wid,col,droop=.25){const d=dir.clone().normalize(),s=v3().crossVectors(d,up);if(s.lengthSq()<1e-6)s.set(1,0,0);s.normalize();const n=v3().crossVectors(s,d).normalize(),u0=cell%2*.5+.006,v0=cell>1?.5:0,b=this.p.length/3,m=n.clone().lerp(UP,.45).normalize();
  for(let k=0;k<3;k++){const t=k/2,q=p.clone().addScaledVector(d,len*t).addScaledVector(n,-droop*len*t*t);for(const e of[-1,0,1]){const x=q.clone().addScaledVector(s,e*wid*.5).addScaledVector(n,abs(e)*wid*.12),nn=m.clone().addScaledVector(s,-e*.25).normalize();this.vert(x,nn,[u0+(e+1)/2*.488,v0+.494-t*.488],col);}}
  for(let k=0;k<2;k++)for(let e=0;e<2;e++){const a=b+k*3+e;this.i.push(a,a+1,a+3,a+1,a+4,a+3);}}
 blob(p,rx,ry,rz,col,rows=4,cols=6,rot=0){this.grid(rows,cols,(s,t)=>{const a=t*TAU+rot,y=cos(s*PI),k=sqrt(max(0,1-y*y));return v3(p.x+rx*k*cos(a),p.y+ry*y,p.z+rz*k*sin(a));},(s,t,q)=>col(s,t,q));}
 grass(q,n,r,h,k0=1,c0=0x3f5a1e,c1=0x7f9640){const a0=C(c0),a1=C(c1);for(let k=0;k<n;k++){const a=q()*TAU,d=r*sqrt(q()),x=d*cos(a),z=d*sin(a),H=h*(.5+q()*.7),b=q()*TAU,w=(.018+.016*H)*k0,l=H*.45*q(),i=this.p.length/3,nn=v3(cos(b)*.3,1,sin(b)*.3).normalize(),mid=a0.clone().lerp(a1,.5);
  this.vert(v3(x-w*sin(b),-.06,z+w*cos(b)),nn,WHITE,a0);this.vert(v3(x+w*sin(b),-.06,z-w*cos(b)),nn,WHITE,a0);this.vert(v3(x+l*.3*cos(b)-w*.7*sin(b),H*.6,z+l*.3*sin(b)+w*.7*cos(b)),nn,WHITE,mid);this.vert(v3(x+l*.3*cos(b)+w*.7*sin(b),H*.6,z+l*.3*sin(b)-w*.7*cos(b)),nn,WHITE,mid);this.vert(v3(x+l*cos(b),H,z+l*sin(b)),nn,WHITE,a1);
  this.i.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4);}}
 geometry(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g;}
}

// ---------- mushrooms. cap: [radius, height] from the crown to the rim, in cap radii
const SHROOM={
 cubensis:{cap:[[0,.46],[.12,.43],[.3,.40],[.55,.33],[.78,.20],[.94,.05],[1,-.08],[.97,-.13]],R:.40,stem:.062,bulb:1.5,wave:.035,lobes:5,bend:.10,ring:1,col:[0x8a4a14,0xc98a35,0xe9cd92],stemc:[0xd8bd8a,0xf4ead2,0xf1e4c6],gill:0x4a3038,umbo:.05,flecks:0},
 zapotecorum:{cap:[[0,.95],[.06,.88],[.2,.70],[.42,.50],[.66,.30],[.86,.12],[1,-.06],[.99,-.12]],R:.36,stem:.036,bulb:1.2,wave:.11,lobes:4,bend:.26,ring:0,col:[0xc87426,0xdcbb4e,0x5d8a72],stemc:[0x46544a,0x858a6c,0xcfcaae],gill:0x3a2a30,umbo:.0,streak:1},
 nigripes:{cap:[[0,.34],[.15,.335],[.38,.30],[.62,.23],[.82,.12],[.95,-.02],[1,-.16],[.97,-.20]],R:.44,stem:.052,bulb:1.35,wave:.10,lobes:6,bend:.12,ring:0,col:[0xf0f1f4,0xcfd2da,0xa3a7b4],stemc:[0xefe0b0,0x3d4c7c,0x31406e],gill:0x55464c,umbo:0,streak:1},
 mexicana:{cap:[[0,1.05],[.07,1.0],[.2,.90],[.42,.72],[.65,.48],[.84,.22],[.97,-.02],[1,-.12]],R:.25,stem:.024,bulb:1.1,wave:.02,lobes:7,bend:.10,ring:0,col:[0xc87c48,0xa9603a,0xd8a877],stemc:[0xb26a4e,0xcf8f70,0xe0b391],gill:0x4b2f2a,umbo:.08,flutes:1},
 mazatecorum:{cap:[[0,.60],[.12,.58],[.32,.50],[.55,.36],[.76,.19],[.92,.02],[1,-.12],[.97,-.17]],R:.42,stem:.066,bulb:1.15,wave:.08,lobes:5,bend:.08,ring:0,col:[0xf6ecc4,0xe6d59a,0x93502a],stemc:[0xe9ddb0,0xeee6c4,0xd6cf9c],gill:0x5a3b34,umbo:0,drip:1,stain:1},
};
function mushroom(B,q,S,x,z,H,young,mobile){
 const cols=mobile?28:40,R=S.R*H*(young?.42:1)*(.88+q()*.2),r=S.stem*H*(young?1.15:1),a=q()*TAU,b=S.bend*H*(.5+q()*.7),out=Math.atan2(z,x)+(q()-.5),top=v3(x+cos(out)*b,H*(1-S.cap[0][1]*S.R*.55),z+sin(out)*b);
 const pts=[v3(x,-.08,z),v3(x+cos(a)*b*.28,H*.24,z+sin(a)*b*.28),v3(lerp(x,top.x,.45)-cos(a)*b*.3,H*.52,lerp(z,top.z,.45)-sin(a)*b*.3),top];
 const s0=C(S.stemc[0]),s1=C(S.stemc[1]),s2=C(S.stemc[2]),blue=C(0x2f6f9e),ph=q()*6;
 const curve=B.tube(pts,(s,t)=>r*(1+(S.bulb-1)*(1-sst(0,.28,s))-.12*sin(PI*s))*(1+.05*sin(t*5+s*9)),(s,t)=>{const c=s<.35?s0.clone().lerp(s1,s/.35):s1.clone().lerp(s2,(s-.35)/.65);if(S.stain){const k=sst(.55,.9,sin(s*17+ph)*sin(t*TAU*2+s*5+ph)*.5+.5)*(1-s)*.8;c.lerp(blue,k);}return c.multiplyScalar(.93+.07*sin(t*TAU*9+s*4));},12,mobile?8:12);
 // the cap sits square to the stem, with a little tilt of its own
 const T_=curve.getTangentAt(1).lerp(UP,.55).normalize(),Q=new THREE.Quaternion().setFromUnitVectors(UP,T_),L=S.cap.length-1,sq=young?1.45:1,ph2=q()*TAU;
 const wv=(k,t)=>S.wave*(young?.2:1)*k*k*k*(sin(t*TAU*S.lobes+ph2)+.5*sin(t*TAU*(S.lobes*2-1)+ph2*2)),place=(x_,y_,z_)=>v3(x_*R,y_*R*sq,z_*R).applyQuaternion(Q).add(top);
 const prof=k=>{const f=k*L,i=min(L-1,Math.floor(f)),m=f-i,A=S.cap[max(0,i-1)],P0=S.cap[i],P1=S.cap[i+1],D=S.cap[min(L,i+2)],cr=j=>{const a0=P0[j],a1=P1[j],m0=(a1-A[j])/2,m1=(D[j]-a0)/2;return(2*m**3-3*m*m+1)*a0+(m**3-2*m*m+m)*m0+(-2*m**3+3*m*m)*a1+(m**3-m*m)*m1;};return[max(0,cr(0)),cr(1)];};
 const c0=C(S.col[0]),c1=C(S.col[1]),c2=C(S.col[2]),bl=C(0x2c5f78),y0=S.cap[L][1];
 B.grid(mobile?10:14,cols,(s,t)=>{const[rr_,yy]=prof(s),an=-t*TAU,w=wv(rr_,t),fl=S.flutes?1+.028*rr_*(((t*cols)|0)%2?1:-1)*sst(.25,.8,rr_):1;return place(rr_*fl*(1+w*.5)*cos(an),yy+w+S.umbo*max(0,1-rr_*7),rr_*fl*(1+w*.5)*sin(an));},
  (s,t)=>{const k=prof(s)[0];let c=k<.5?c0.clone().lerp(c1,sst(.06,.5,k)):c1.clone().lerp(c2,sst(.5,1,k));if(S.drip){const e=.76+.09*sin(t*TAU*7+ph2)+.07*sin(t*TAU*13+ph);c=c0.clone().lerp(c1,k*.9).lerp(c2,sst(e-.05,e+.05,k));}if(S.streak)c.lerp(bl,.30*sst(.5,1,k)*(.5+.5*sin(t*TAU*9+ph)));return c.multiplyScalar(.93+.07*sin(t*TAU*23+k*6)+(S.flutes?.12*(((t*cols)|0)%2?1:-1)*sst(.3,.9,k):0));});
 // gills: alternating light and dark blades, drawn from the rim up to the stem
 const gl=C(S.gill),gd=gl.clone().multiplyScalar(.45),gn=cols*2;
 B.grid(3,gn,(s,t)=>{const k=lerp(.965,r/R*.8,s),an=-t*TAU,w=wv(.965,t)*(1-s),e=((t*gn)|0)%2?0:.035*sin(PI*min(1,s*1.1));return place(k*(1+w*.5)*cos(an),y0+.015+w+(young?.1:.20)*Math.pow(s,.7)-e,k*(1+w*.5)*sin(an));},(s,t)=>(((t*gn+.5)|0)%2?gd:gl).clone().multiplyScalar(1.25-.4*s));
 if(S.ring&&!young){const p=curve.getPointAt(.74),cr=C(0xf0e3c4),dk=C(0x8c6a55);B.grid(3,18,(s,t)=>{const an=-t*TAU,k=r*(1+s*1.3),j=.10*s*s*r*6*(.6+.4*sin(t*TAU*4+ph)+.25*sin(t*TAU*9));return v3(p.x+k*cos(an),p.y+r*.35*(1-s)-j,p.z+k*sin(an));},(s)=>cr.clone().lerp(dk,s*.45));}
}
function psilocybe(B,q,variety,mobile){const S=SHROOM[variety]||SHROOM.cubensis,slim=variety==='mexicana',n=slim?6:5,done=[];
 // a clump: the tall one near the middle, the rest round it, one still a button
 for(let k=0;k<n;k++){const H=k===0?1:[.82,.66,.9,.36,.5][k-1]*(.94+q()*.12),need=S.R*.72;let x=0,z=0;if(k)for(let j=0;j<60;j++){const a=k*2.399+q()*1.1,d=lerp(need*.8,need*2.3,q());x=cos(a)*d;z=sin(a)*d;if(done.every(o=>Math.hypot(o[0]-x,o[1]-z)>need*(abs(o[2]-H)>.25?.62:1.0)))break;}
  done.push([x,z,H]);mushroom(B,q,S,x,z,H,k===4,mobile);}
 B.blob(v3(0,-.09,0),.62,.13,.55,(s,t)=>C(0x5b4427).multiplyScalar(.8+.3*sin(t*31+s*9)**2),5,14);B.grass(q,mobile?70:120,.78,.30);}

// ---------- hemp
function hemp(B,q,variety,mobile){
 const male=variety==='male',H=1,st=C(0x6f8a3c),gA=C(male?0x6d9136:0x4f8a35),gB=C(male?0x8fa948:0x74a842),old=C(0xd08a35),N=male?9:10;
 const main=B.tube([v3(0,-.04,0),v3(.012,.3,.01),v3(-.01,.65,0),v3(.008,male?.98:.93,.004)],s=>.0135*(1-.72*s),(s)=>st.clone().multiplyScalar(.8+.3*s),12,7);
 const lf=(p,a,len,tilt,t)=>{const d=v3(cos(a)*cos(tilt),sin(tilt),sin(a)*cos(tilt)),fu=v3(cos(a)*.75+(q()-.5)*.7,.75,sin(a)*.75+(q()-.5)*.7),c=gA.clone().lerp(gB,q()*.7+.3*t);if(male&&q()<.05)c.lerp(old,.85);B.leaf(1,p,d,fu,len*1.35,len*1.38,c.multiplyScalar(.85+q()*.3),.22+q()*.25);};
 const bud=(p,h,w)=>{const n=max(4,Math.round(h/.012));for(let k=0;k<n;k++){const t=k/n,a=k*2.399+q(),d=w*(1-t*.75)*.55,e=w*(.62-.32*t),pp=v3(p.x+cos(a)*d,p.y+h*t,p.z+sin(a)*d),pale=C(0x8fb552).lerp(C(0xc3d27a),q()*.7),hair=C(0xc9742c);B.blob(pp,e,e*1.35,e,(s,u)=>s<.2&&k%3===0?hair:pale.clone().multiplyScalar(.72+.36*(1-s)),mobile?3:4,5,q()*3);}
  for(let k=0;k<3;k++)lf(v3(p.x,p.y+h*(.15+.25*k),p.z),q()*TAU,.075+.03*q(),.5,1);};
 const panicle=(p,h)=>{const e=v3(p.x+(q()-.5)*h*.5,p.y+h,p.z+(q()-.5)*h*.5);B.tube([p,e],.0025,()=>gB,2,4);const n=mobile?9:14;for(let k=0;k<n;k++){const t=(k+.6)/n,a=k*2.399,d=h*.22*(1-t*.7),pp=p.clone().lerp(e,t).add(v3(cos(a)*d,-.004,sin(a)*d)),r=.0062+.004*q(),c=C(0xc9d17a).lerp(C(0xe6df9a),q());B.blob(pp,r,r*1.5,r,(s)=>c.clone().multiplyScalar(.75+.3*(1-s)),2,5,q()*3);}};
 for(let k=0;k<N;k++){const t=(k+1.2)/(N+1.2),h=t*(male?.94:.9),p=main.getPointAt(min(1,t*.96)),base=k*PI/2+q()*.3;
  for(const s of[0,PI]){const a=base+s,L=(male?.20:.27)*(1-t*.72)*(.85+q()*.3)*(t<.18?.7:1),e=v3(p.x+cos(a)*L,p.y+L*(male?.95:.72),p.z+sin(a)*L),m=v3(p.x+cos(a)*L*.55,p.y+L*.28,p.z+sin(a)*L*.55);
   const br=B.tube([p,m,e],u=>.0058*(1-.6*u)*(1.2-t*.5),()=>st,5,5);
   lf(p,a+.35,(.20-.09*t)*(.9+q()*.2),-.2,t);for(const u of mobile?[.5,.95]:[.38,.66,.95])for(const w of[-1,1])lf(br.getPointAt(u),a+w*(.55+q()*.5),(.155-.07*t)*(.8+q()*.4),.2-q()*.75,t);
   if(male){for(const u of[.55,.8,1])panicle(br.getPointAt(u),.075+.03*q());}else bud(e.clone().add(v3(0,-.01,0)),.06+.04*q(),.021);}}
 const tip=main.getPointAt(1);if(male){for(let k=0;k<4;k++)panicle(tip.clone().add(v3(0,-.05*k,0)),.09);}else bud(tip.clone().add(v3(0,-.05,0)),.15,.032);
 B.grass(q,mobile?26:46,.13,.085,.3);}

// ---------- tree daturas (brugmansia). Flower colours: base, middle, rim
const TRUMPET={white:[0xdfe3b4,0xf6f3e4,0xffffff],golden:[0xc9c45a,0xf0b63a,0xe8921e],peach:[0xe9c878,0xf3b070,0xf09a62],pink:[0xf3e6b8,0xf2b6c4,0xe67f9f],red:[0xb9b648,0xf0c23a,0xc92a1a]};
function trumpet(B,q,p,dir,L,variety,mobile){const K=TRUMPET[variety]||TRUMPET.white,c0=C(K[0]),c1=C(K[1]),c2=C(K[2]),tube=variety==='red',Q=new THREE.Quaternion().setFromUnitVectors(v3(0,-1,0),dir.clone().normalize()),spin=q()*TAU,cols=mobile?20:30;
 const at=(r,y,a)=>v3(r*cos(a)*L,y*L,r*sin(a)*L).applyQuaternion(Q).add(p),cal=C(0x7f9a45);
 B.grid(4,8,(s,t)=>at([.012,.045,.062,.058,.075][Math.round(s*4)],-.40*s,-t*TAU),(s)=>cal.clone().multiplyScalar(.75+.35*s));
 // narrow throat, long flare, then a rim that rolls back into five points
 const RR=tube?[.045,.052,.065,.082,.10,.125,.165,.19]:[.045,.052,.068,.095,.135,.19,.27,.33],YY=[-.34,-.50,-.66,-.80,-.91,-.98,-1.0,-.94];
 B.grid(7,cols,(s,t)=>{const i=Math.round(s*7),a=-t*TAU,five=Math.pow(abs(cos((t*5)*PI)),3),k=i>=5?(i-4)/3:0;return at(RR[i]*(1+k*(five*.36-.12))*(1+.02*sin(t*TAU*10)),YY[i]+(i===7?five*.13:0),a+spin);},
  (s,t)=>{const c=s<.55?c0.clone().lerp(c1,s/.55):c1.clone().lerp(c2,(s-.55)/.45),rib=Math.pow(abs(cos(t*5*PI)),14);return c.multiplyScalar(.90+.10*(1-rib)+(s>.9?.04:0));});}
function datura(B,q,variety,mobile){
 const bark=C(0xb39c78),bk2=C(0x8f8860),g1=C(0x477a33),g2=C(0x7fa646),tips=[];
 const wood=(s,t)=>bark.clone().lerp(bk2,.5+.5*sin(t*TAU*3+s*13)).multiplyScalar(.9+.1*sin(s*40));
 for(let k=0;k<3;k++){const a=k*2.2+q()*.6,h=.40+.10*q(),e=v3(cos(a)*.13,h,sin(a)*.13);B.tube([v3(cos(a)*.022,-.04,sin(a)*.022),v3(cos(a)*.045,h*.5,sin(a)*.045),e],s=>.026*(1-.42*s),wood,7,8);
  for(let j=0;j<3;j++){const b=a+(j-1)*.95+(q()-.5)*.3,r=.20+.10*q(),f=v3(e.x+cos(b)*r,h+.20+.15*q(),e.z+sin(b)*r),m=e.clone().lerp(f,.5).add(v3(0,.035,0));B.tube([e,m,f],s=>.0145*(1-.5*s),wood,5,6);tips.push([f,b]);
   for(const w of[-.6,.65]){const g=v3(f.x+cos(b+w)*.12,f.y+.03+.05*q(),f.z+sin(b+w)*.12);B.tube([f,g],.006,()=>g2,2,5);tips.push([g,b+w]);}}}
 for(const[p,b]of tips){for(let k=0;k<(mobile?7:9);k++){const a=k*2.399+q(),up=.55-1.0*q(),len=.115+.075*q(),d=v3(cos(a),up,sin(a)),c=g1.clone().lerp(g2,q()*.8);B.leaf(3,p.clone().add(v3((q()-.5)*.03,(q()-.2)*.05,(q()-.5)*.03)),d,UP,len,len*.62,c.multiplyScalar(.85+q()*.3),.45);}}
 const n=mobile?20:26;for(let k=0;k<n;k++){const[p,b]=tips[k%tips.length],a=b+(q()-.5)*2.4,o=v3(p.x+cos(a)*(.035+.05*q()),p.y-.02-.04*q(),p.z+sin(a)*(.035+.05*q()));B.tube([p,v3(o.x,p.y+.006,o.z),o],.0032,()=>g2,4,4);trumpet(B,q,o,v3(cos(a)*.28,-1,sin(a)*.28),(variety==='red'?.19:.215)*(.85+q()*.3),variety,mobile);}
 B.grass(q,mobile?34:60,.17,.07,.24);}

// ---------- morning glories: a tumbling heap over an old stump and rails
const FUNNEL={blue:[0xfff2b0,0xd8e8ff,0x2a6fd8],white:[0xffe99a,0xffffff,0xf5f6fb],pink:[0xfff0b0,0xffe3ee,0xe777ad],striped:[0xffc54a,0xffffff,0x3d6fd0],star:[0xe88a3a,0xdcebff,0xb9d6fb],rivea:[0xd9c84e,0xfdf9e2,0xfffdf0]};
function funnel(B,q,p,dir,R,variety,mobile){const K=FUNNEL[variety]||FUNNEL.blue,c0=C(K[0]),c1=C(K[1]),c2=C(K[2]),deep=C(0x2d55b8),Q=new THREE.Quaternion().setFromUnitVectors(UP,dir.clone().normalize()),ph=q()*9,small=variety==='rivea',cols=small?15:mobile?20:30;
 const at=(r,y,a)=>v3(r*cos(a)*R,y*R,r*sin(a)*R).applyQuaternion(Q).add(p);
 const RR=[.09,.12,.20,.42,.76,1],YY=[-.95,-.5,-.18,.02,.10,.09];
 B.grid(5,cols,(s,t)=>{const i=Math.round(s*5),five=cos(t*5*TAU);return at(RR[i]*(1+(i>3?.035*five*(small?3:1):0)),YY[i]+(i===5?.02*five:0),-t*TAU);},(s,t)=>{let c=s<.42?c0.clone().lerp(c1,sst(.2,.42,s)):c1.clone().lerp(c2,sst(.42,.85,s));
  const ray=Math.pow(abs(cos(t*5*PI)),variety==='star'?7:22);if(variety==='star'&&s>.5)c.lerp(deep,ray*.9);else if(variety==='striped'&&s>.45){c=c1.clone().lerp(c2,sst(-.15,.5,sin(t*TAU*13+ph)+.7*sin(t*TAU*29+ph*2)));}else if(s>.45)c.lerp(c1,ray*.75);return c.multiplyScalar(.94+.06*s);});}
function morningglory(B,q,variety,mobile){
 const wood=(s,t)=>C(0xb3a48c).lerp(C(0x7d705c),.5+.5*sin(t*TAU*4+s*21)),vine=C(0x7d7a3a),g1=C(0x4d7f2c),g2=C(0x8aad45),small=variety==='rivea',mix=['blue','white','pink','striped','star'];
 // the old split-rail panel it climbs: 1 high, 2.1 wide, along x
 for(const x of[-.98,0,.98])B.tube([v3(x,-.12,0),v3(x+.012,1.0+.06*q(),.01)],s=>.055*(1+.1*sin(s*9)),wood,4,7);for(const[y,d]of[[.36,.03],[.74,-.03]])for(const s of[-1,1])B.tube([v3(s*1.06,y+.02*q(),d),v3(s*.5,y+.025*q()-.01,d*.6),v3(-s*.03,y,d)],.036,wood,4,6);
 const R=(x)=>.17+.11*sin(x*2.9+1)+.07*sin(x*6.1),topY=x=>.92+.13*sin(x*3.3+.6)+.08*sin(x*7);
 for(let k=0;k<(mobile?8:14);k++){let x=lerp(-1,1,q()),pts=[v3(x,-.02,(q()-.5)*.16)];for(let j=1;j<6;j++){x=max(-1.1,min(1.1,x+(q()-.5)*.55));const a=j*1.7+k;pts.push(v3(x,topY(x)*j/5.3,sin(a)*.11));}B.tube(pts,.0085,()=>vine,18,4);}
 const spot=()=>{const x=lerp(-1.12,1.12,q()),u=q(),y=topY(x)*(.06+.98*Math.pow(u,.8)),sd=q()<.5?-1:1,over=sst(.72,1,y/topY(x)),z=sd*R(x)*(1-.8*over)*(.85+.3*q());return[v3(x,y+over*.06,z),v3((q()-.5)*.7,.25+over*.35,sd*(1-.3*over)).normalize()];};
 for(let k=0;k<(mobile?210:330);k++){const[p,n]=spot(),a=q()*TAU,d=v3(cos(a),-.8*q()-.05,.35*sin(a)).normalize(),len=.13+.075*q();p.addScaledVector(n,-.02);B.leaf(2,p,d,n,len,len*.98,g1.clone().lerp(g2,q()*q()).multiplyScalar(.72+.4*q()),.18);}
 const N=small?(mobile?60:90):(mobile?34:46),done=[];for(let k=0;k<N;k++){let s;for(let j=0;j<20;j++){s=spot();if(done.every(o=>o.distanceTo(s[0])>(small?.07:.17)))break;}done.push(s[0]);const v=variety==='mixed'?mix[(q()*5)|0]:variety;funnel(B,q,s[0].clone().addScaledVector(s[1],small?.05:.085),s[1],(small?.045:.105)*(.85+q()*.3),v,mobile);}
 B.grass(q,mobile?70:120,1.1,.2,.55);}

const MAKE={psilocybe,hemp,datura,morningglory},cache=new Map();
export const HEIGHTS={psilocybe:2,hemp:3,datura:4,morningglory:1.7};
export function createPlant({kind='psilocybe',variety,seed=1,height,mobile=false}={}){
 if(!MAKE[kind])throw new Error('unknown plant '+kind);variety=variety||VARIETIES[kind][0];const key=[kind,variety,seed,mobile].join();
 let g=cache.get(key);if(!g){const B=new Build();MAKE[kind](B,rng(seed*7919+17),variety,mobile);g=B.geometry();g.computeBoundingBox();const h=g.boundingBox.max.y;if(kind!=='morningglory')g.scale(1/h,1/h,1/h);g.computeBoundingSphere();cache.set(key,g);}
 const m=new THREE.Mesh(g,plantMaterial());m.scale.setScalar(height||HEIGHTS[kind]);m.castShadow=m.receiveShadow=true;m.name=`${kind} ${variety}`;m.userData={kind,variety,seed,triangles:g.index.count/3};return m;}
// Four Realms' placed-asset entry point
export function build(_materials,options={}){const root=new THREE.Group();root.add(createPlant(options));return{root};}
