// Owner 2026-12-27: the steel works brought up to the freeway, and the empty left side before the tube filled in.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;};
const grime=(g,w,h,r,n,cols)=>{for(let k=0;k<n;k++){const x=r()*w,y=r()*h,l=8+r()*h*.3,q=g.createLinearGradient(0,y,0,y+l),c=cols[r()*cols.length|0];q.addColorStop(0,`rgba(${c},${.12+r()*.4})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(x,y,1+r()*9,l);}};
const corrugated=(base,seed)=>cv(512,512,(g,w,h)=>{const r=rng(seed);g.fillStyle=base;g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){const q=g.createLinearGradient(x,0,x+16,0);q.addColorStop(0,'rgba(0,0,0,.42)');q.addColorStop(.5,'rgba(255,240,220,.16)');q.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=q;g.fillRect(x,0,16,h);}
 for(let y=0;y<h;y+=128){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,y,w,3);for(let x=8;x<w;x+=32){g.fillStyle='rgba(30,18,12,.8)';g.fillRect(x,y+7,3,3);}}grime(g,w,h,r,150,['92,44,20','60,30,16','30,24,20','150,92,52']);});
const brickMap=()=>cv(512,512,(g,w,h)=>{const r=rng(5);g.fillStyle='#57483f';g.fillRect(0,0,w,h);for(let y=0,k=0;y<h;y+=16,k++)for(let x=-32;x<w;x+=32){const v=r();g.fillStyle=`rgb(${112+v*48|0},${52+v*24|0},${38+v*18|0})`;g.fillRect(x+(k%2?16:0)+1,y+1,30,14);}grime(g,w,h,r,60,['30,22,18','205,190,170']);});
// boxes and tubes gathered by material, so the whole works is a handful of draws
class Kit{constructor(){this.m=new Map();}add(mat,g){g=g.index?g.toNonIndexed():g;for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g);return g;}
 box(mat,w,h,d,x,y,z,rx=0,ry=0,rz=0,tile=5){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<u.count;i++){const a=Math.abs(n.getX(i))>.5?d:w,b=Math.abs(n.getY(i))>.5?d:h;u.setXY(i,u.getX(i)*a/tile,u.getY(i)*b/tile);}return this.add(mat,g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1))));}
 tube(mat,a,b,r,r2=r,s=14){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r2,r,L,s,1),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(1,Math.round(r*6.28/5)),u.getY(i)*L/5);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));const c=A.add(B).multiplyScalar(.5);return this.add(mat,g.translate(c.x,c.y,c.z));}
 out(par,shadow=true){for(const[m,L]of this.m){const o=new T.Mesh(mergeGeometries(L,false),m);o.castShadow=shadow&&!m.isMeshBasicMaterial;o.receiveShadow=true;par.add(o);for(const g of L)g.dispose();}return par;}}
const S=(o)=>new T.MeshStandardMaterial({roughness:.9,metalness:.12,...o});
// The melt shop and blast furnace. Local +x faces the road, z runs along it.
export function steelFront(){const g=new T.Group(),k=new Kit(),r=rng(880),rust=S({map:corrugated('#8a5638',1)}),red=S({map:corrugated('#74402c',2)}),grey=S({map:corrugated('#7f8583',3)}),steel=S({color:0x3f3a36,metalness:.45,roughness:.7}),pipe=S({color:0x7d4e34,metalness:.3,roughness:.75}),pale=S({color:0x9a9488,metalness:.25}),dark=S({color:0x161311}),rail=S({color:0xb8962e,roughness:.7}),conc=S({color:0x8b867c}),hot=new T.MeshBasicMaterial({color:0xff8a2a}),white=new T.MeshBasicMaterial({color:0xffe2a0}),glow=new T.MeshBasicMaterial({color:0xff9a40});
 const L=150,D=30,H=21,B=10;
 k.box(conc,D+4,1.2,L+6,0,.2,0);                                       // plinth
 k.box(dark,.4,H,L,-D/2,H/2,0);                                          // the back wall, in shadow
 for(let z=-L/2;z<=L/2;z+=B){for(const x of[-D/2+.6,D/2-.6]){k.box(steel,.75,H,.22,x,H/2,z);k.box(steel,.22,H,.75,x-.32,H/2,z);k.box(steel,.22,H,.75,x+.32,H/2,z);}k.box(steel,D,.6,.4,0,H,z);for(let q=0;q<6;q++){const x=-D/2+q*5,y=q%2?H+3.6:H;k.tube(steel,[x,y,z],[x+5,q%2?H:H+3.6,z],.14,.14,6);}k.box(steel,D-4,.4,.35,0,H+3.6,z);}
 for(const x of[-D/2+1.6,D/2-1.6])k.box(steel,.7,1.3,L,x,14.2,0);                          // crane rails
 for(let z=-L/2;z<L/2;z+=B){const c=z+B/2,m=r()<.55?rust:red,gone=r();                                // road side: open bays below, sheeting and a lit clerestory above
  if(gone>.12)k.box(m,.16,6.2,B-.3,D/2+.1,12.4,c,0,0,gone>.86?.09:0);k.box(grey,.14,1.6,B-.3,D/2+.1,16.3,c);for(let q=0;q<5;q++)if(r()<.82)k.box(r()<.7?glow:dark,.1,2.5,1.65,D/2+.12,18.6,c-B/2+1.1+q*1.95);k.box(steel,.24,.24,B,D/2+.2,17.2,c);k.box(steel,.24,.24,B,D/2+.2,20,c);
  if(r()<.4)k.box(m,.16,9,B*.48,D/2+.1,4.8,c-B*.25);                                                  // a sliding door left half shut
  k.box(m,D*.52,.18,B+.1,-D*.25,H+2.6,c,0,0,.24);k.box(m,D*.52,.18,B+.1,D*.25,H+2.6,c,0,0,-.24);     // roof
  if((z+L/2)%20<1){k.box(red,7,3,B*1.3,0,H+6,c);k.box(glow,7.1,.9,B*1.1,0,H+6.2,c);k.box(rust,8.4,.2,B*1.45,0,H+7.6,c);}}
 // inside, where you can see it from the road: arc furnaces, ladles on the crane, glowing slabs on the roller table
 for(const z of[-52,-16,34]){k.tube(steel,[-3,1,z],[-3,8,z],5,5.3,24);k.tube(pipe,[-3,8,z],[-3,9.6,z],5.4,3.2,24);k.box(hot,.4,3,3.4,2.4,4.6,z);k.box(white,.5,1.7,2,2.5,4.4,z);for(const q of[-1,0,1])k.tube(dark,[-3+q*.9,9.4,z+q*.7],[-3+q*.9,15,z+q*.7],.35,.35,8);k.tube(steel,[-3,5.4,z],[-3,6.1,z],5.5,5.5,24);k.tube(pipe,[-7,9,z],[-9,H+9,z],1.2,1.2,12);}
 for(const z of[8,56]){k.box(rail,D-4,1.7,1.3,0,15.4,z-2);k.box(rail,D-4,1.7,1.3,0,15.4,z+2);k.box(steel,4,1.4,5.6,4,16.8,z);for(const s of[-1,1])k.tube(steel,[4,15,z+s*1.7],[4,9.6,z+s*1.7],.12,.12,6);k.tube(pipe,[4,5.6,z],[4,9.4,z],1.7,2.2,20);k.tube(white,[4,9.35,z],[4,9.5,z],2,2,20);}
 for(let z=-L/2+3;z<L/2-2;z+=1.5)k.tube(steel,[7.6,1.5,z],[12.4,1.5,z],.32,.32,8);for(let z=-66;z<70;z+=17)k.box(r()<.5?hot:white,2.6,.55,7.5,10,2.1,z);
 // catwalk, ladders and pipe bridge on the road face
 k.box(steel,1.6,.14,L,D/2+1.1,9,0);for(const y of[9.55,10.1])k.box(rail,.07,.07,L,D/2+1.85,y,0);for(let z=-L/2;z<=L/2;z+=2.5)k.box(rail,.07,1.1,.07,D/2+1.85,9.55,z);
 for(const z of[-45,15,65]){for(const s of[-.3,.3])k.box(rail,.06,9,.06,D/2+2,4.6,z+s);for(let y=.6;y<9;y+=.45)k.box(rail,.05,.05,.6,D/2+2,y,z);}
 for(const[x,y,q]of[[D/2+3.6,7.2,.75],[D/2+5,7,.42],[D/2+3.4,8.7,.3]]){k.tube(pipe,[x,y,-L/2-20],[x,y,L/2+46],q);for(let z=-L/2-16;z<L/2+46;z+=12)k.tube(pale,[x,y,z],[x,y,z+.35],q*1.35);}
 for(let z=-L/2-14;z<L/2+46;z+=16){for(const x of[D/2+2.8,D/2+5.6])k.box(steel,.3,7,.3,x,3.4,z);k.box(steel,3.6,.3,.4,D/2+4.2,6.4,z);}
 // four tall stacks with bands and warning paint
 const tops=[];for(const[x,z,h]of[[-22,-60,62],[-22,-34,70],[-22,-6,58],[-22,26,66]]){k.tube(rust,[x,0,z],[x,h,z],3,1.9,24);for(let y=9;y<h;y+=9)k.tube(steel,[x,y,z],[x,y+.4,z],3.15-y/h*1.1,3.15-y/h*1.1,24);k.tube(pale,[x,h-6,z],[x,h-3,z],2.12,2.06,24);k.tube(dark,[x,h,z],[x,h+.2,z],1.8,1.8,24);for(const s of[-.25,.25])k.box(steel,.06,h,.06,x+2.75,h/2,z+s,0,0,.017);tops.push([x,h,z]);}
 // the blast furnace beside the shop: belly, bosh, ring main, downcomer, skip bridge, three domed stoves
 {const z=L/2+26,x=-2;k.box(conc,24,3,22,x,1.2,z);k.tube(steel,[x,2.6,z],[x,7,z],6.2,5.4,28);k.tube(rust,[x,7,z],[x,12,z],5.4,7.4,28);k.tube(red,[x,12,z],[x,33,z],7.4,4.6,28);k.tube(steel,[x,33,z],[x,38,z],4.6,3.1,28);for(let y=13;y<33;y+=4){const q=7.4-(y-12)/21*2.8+.15;k.tube(steel,[x,y,z],[x,y+.35,z],q,q,28);}
  k.add(pipe,new T.TorusGeometry(8.6,.8,12,40).rotateX(Math.PI/2).translate(x,9.6,z));for(let q=0;q<12;q++){const a=q/12*6.283;k.tube(pipe,[x+Math.cos(a)*8.4,9.3,z+Math.sin(a)*8.4],[x+Math.cos(a)*5.6,6.2,z+Math.sin(a)*5.6],.28,.28,8);}for(const a of[-.5,.3,1.1])k.box(white,1,1.5,1.5,x+Math.cos(a)*5.7,4.4,z+Math.sin(a)*5.7,0,-a);
  for(const s of[-1,1])for(const t of[-1,1]){k.box(steel,.6,40,.6,x+s*9,20,z+t*9);}for(let y=8;y<=40;y+=8){for(const s of[-1,1]){k.box(steel,18,.4,.4,x,y,z+s*9);k.box(steel,.4,.4,18,x+s*9,y,z);if(y<40)k.tube(steel,[x-9,y,z+s*9],[x+9,y+8,z+s*9],.16,.16,6);k.box(rail,18,.06,.06,x,y+1.1,z+s*9);}}
  k.tube(pipe,[x,38,z],[x,45,z],1.4);k.tube(pipe,[x,44,z],[x-17,20,z+6],1.4);k.tube(pale,[x-17,4,z+6],[x-17,20,z+6],4,4,24);k.tube(pale,[x-17,0,z+6],[x-17,4,z+6],1,4,24);
  const sk=new T.Vector3(0,37.5,-33),sl=sk.length();for(const s of[-1.3,1.3])k.tube(steel,[x+s+7,2,z+37],[x+s,39,z+3],.35,.35,8);for(let q=0;q<16;q++){const u=q/16,y=2+37*u,zz=z+37-34*u,xx=x+7-7*u;k.box(steel,2.8,.15,.3,xx,y,zz);if(q%2)k.tube(steel,[xx,y,zz],[xx,Math.max(0,y-6),zz],.12,.12,6);}k.box(red,2.6,1.6,3,x+3.2,23,z+18.5,.83);
  for(let q=0;q<3;q++){const zz=z-8+q*10,xx=x-32;k.tube(q%2?red:rust,[xx,0,zz],[xx,29,zz],4,4,24);k.add(q%2?red:rust,new T.SphereGeometry(4,24,10,0,6.2832,0,1.5708).translate(xx,29,zz));for(const y of[7,14,21,28])k.tube(steel,[xx,y,zz],[xx,y+.3,zz],4.12,4.12,24);k.tube(pipe,[xx+4,26,zz],[xx+9,26,zz],.8);}k.tube(pipe,[x-23,26,z-8],[x-23,26,z+12],.9);tops.push([x,46,z]);}
 // yard: slag pots, coils, scrap and a fence at the road edge
 for(let q=0;q<9;q++){const z=-66+q*15+r()*4,x=D/2+9;k.tube(steel,[x,1.5,z-.7],[x,1.5,z+.7],1.25,1.25,20);k.tube(dark,[x,1.5,z-.72],[x,1.5,z+.72],.5,.5,12);}
 for(let z=-L/2;z<L/2+44;z+=4)k.box(steel,.09,2.5,.09,D/2+13,1.2,z);for(const y of[.5,1.5,2.4])k.box(steel,.05,.05,L+44,D/2+13,y,22);
 const sg=cv(1024,150,(x,w,h)=>{x.fillStyle='#2b1c15';x.fillRect(0,0,w,h);x.fillStyle='#dcc39a';x.font='900 104px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText('BAYSIDE STEEL WORKS',w/2,h/2+4,980);grime(x,w,h,r,70,['80,40,20','20,14,10']);});
 const p=new T.PlaneGeometry(44,6.4);p.rotateY(Math.PI/2);p.translate(D/2+.6,13.2,-8);k.add(S({map:sg,emissive:0x5a3a1a,emissiveMap:sg,emissiveIntensity:.5}),p);
 k.out(g);g.userData={tops,hot,white,glow};return g;}
// The left bank before the tube: brick cannery sheds with lit windows, loading docks, a water tower, crates, and shrubs
export function tubeSide(len=190){const g=new T.Group(),k=new Kit(),r=rng(77),bm=brickMap(),brick=S({map:bm}),bk2=S({map:bm,color:0xcdb7a0}),roof=S({map:corrugated('#6d7370',9)}),trim=S({color:0xb9ab92}),steel=S({color:0x34383a,metalness:.4}),wood=S({color:0x7a5c3c}),dark=S({color:0x14171a,roughness:.3}),lit=new T.MeshBasicMaterial({color:0xf2c27a}),door=S({map:corrugated('#3f6a68',12)}),asph=S({color:0x55544f});
 k.box(asph,16,.12,len,-9,.03,0);let z=-len/2+4,n=0;
 while(z<len/2-26){const L=30+r()*14,h=9+r()*4,D=18,c=z+L/2,m=n%2?bk2:brick,x=9;k.box(m,D,h,L,x,h/2,c);k.box(trim,D+.5,.5,L+.5,x,h,c);k.box(trim,.3,.4,L,x-D/2-.1,4.7,c);
  const N=Math.round(L/6);for(let q=0;q<N;q++){const zz=z+(q+.5)*L/N;k.box(m,.5,h,.7,x-D/2-.2,h/2,zz-L/N/2);k.box(trim,.24,2.9,3.1,x-D/2-.02,6.6,zz);k.box(r()<.5?lit:dark,.2,2.5,2.7,x-D/2-.1,6.6,zz);for(const s of[-.9,0,.9])k.box(steel,.1,2.5,.08,x-D/2-.24,6.6,zz+s);for(const s of[-.6,.4])k.box(steel,.1,.08,2.7,x-D/2-.24,6.6+s,zz);
   if(q%2){k.box(door,.2,3.6,3.6,x-D/2-.1,1.9,zz);k.box(steel,2.6,.14,4.4,x-D/2-1.3,4.3,zz,0,0,.12);}else if(r()<.6){for(let u=0;u<3;u++)k.box(wood,1.2,1.1,1.2,x-D/2-1.4-(u%2)*.2,.6+(u===2?1.1:0),zz-.7+u%2*1.35);}}
  for(let q=0;q<L-3;q+=7){k.box(roof,D,.2,5.2,x,h+1.7,z+q+3.6,-.62);k.box(q%14?lit:dark,D-.6,2.6,.12,x,h+1.5,z+q+6.2);}
  k.tube(steel,[x+4,h,c],[x+4,h+5,c],.5);z+=L+(n===1?14:5);n++;}
 {const x=5,c=len/2-14;for(const a of[-1,1])for(const b of[-1,1])k.tube(steel,[x+a*3.4,0,c+b*3.4],[x+a*2.2,15,c+b*2.2],.22);for(let y=3;y<15;y+=4)for(const s of[-1,1]){k.tube(steel,[x-3,y,c+s*3],[x+3,y+3.4,c+s*2.8],.08,.08,6);k.tube(steel,[x+s*3,y,c-3],[x+s*2.8,y+3.4,c+3],.08,.08,6);}k.tube(wood,[x,15,c],[x,22,c],3.9,3.7,28);for(let y=15.6;y<22;y+=1.2)k.tube(steel,[x,y,c],[x,y+.12,c],3.96,3.96,28);k.tube(roof,[x,22,c],[x,25,c],4.3,.1,28);}
 k.out(g);return g;}
// hanging chevron light: one arrow head pointing along +x
export function chevron(mat,s=1){const h=new T.Shape();h.moveTo(-.7,-1);h.lineTo(-.1,-1);h.lineTo(.8,0);h.lineTo(-.1,1);h.lineTo(-.7,1);h.lineTo(.2,0);h.closePath();const m=new T.Mesh(new T.ShapeGeometry(h),mat);m.scale.setScalar(s);return m;}
