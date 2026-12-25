// W100 600 short-wheelbase saloon. First isolated dimensional candidate.
// 5540 x 1950 x 1485 mm, 3200 mm wheelbase; not a photo-registered reconstruction.
import * as THREE from 'three';
import {PI, V2, phys, makeKit, curve, arc2, loft, tyreParts} from './kit.js';
// Opus user-supplied section reconstruction; integrated with existing builder.
const LEN=5.54, WID=1.95, HGT=1.485, WB=3.20, FZ=1.60, RZ=-1.60, TIRE_R=0.36;
const Z_FRONT=LEN/2, Z_REAR=-LEN/2, ARCH_R=0.435, ARCH_CY=TIRE_R;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const halfW=curve([[-2.77,0.885],[-2.62,0.945],[-2.20,0.972],[-1.0,0.975],[0.0,0.975],
  [1.0,0.974],[2.20,0.970],[2.62,0.935],[2.77,0.875]]);
const sillY=curve([[-2.77,0.44],[-2.60,0.33],[-2.25,0.30],[0.0,0.295],[2.30,0.30],
  [2.60,0.34],[2.77,0.42]]);
const beltY=curve([[-2.77,0.860],[-2.55,0.915],[-1.80,0.935],[-0.60,0.930],[0.45,0.915],
  [1.60,0.895],[2.50,0.870],[2.77,0.835]]);
const crownY=curve([[-2.77,0.870],[-2.55,0.950],[-2.00,0.968],[-1.75,0.985],[-1.50,1.300],
  [-1.20,1.455],[-0.60,1.485],[-0.10,1.470],[0.15,1.250],[0.45,0.985],[1.00,0.965],
  [2.00,0.935],[2.55,0.905],[2.77,0.860]]);
const sillGW=curve([[-1.9,0.86],[-1.2,0.855],[0.0,0.855],[0.5,0.86]]);
const roofEW=curve([[-1.9,0.70],[-1.2,0.705],[0.0,0.705],[0.5,0.71]]);
function archY(z){
  let y=0;
  for(const a of [FZ,RZ]){
    const dz=z-a;
    const d=Math.abs(dz);
    if(d<ARCH_R) y=Math.max(y,ARCH_CY+Math.sqrt(ARCH_R*ARCH_R-d*d));
    else if(d<ARCH_R+.035){const t=(d-ARCH_R)/.035; y=Math.max(y,sillY(z)+(ARCH_CY-sillY(z))*(1-t*t*(3-2*t)));}
  }
  return y;
}
function section(z){
  z=clamp(z,Z_REAR,Z_FRONT);
  const w=halfW(z), b=beltY(z), top=crownY(z);
  const t=clamp((top-b-0.06)/0.42,0,1), g=t*t*(3-2*t);
  const arch=archY(z), inArch=arch>0, bot=Math.max(sillY(z),arch);
  const wy=Math.max(0.56,bot+0.03);
  const uy=Math.max(b-0.11,wy+0.03);
  const xs=w-0.075;
  const hp=x=>{const u=Math.min(1,x/xs);return b+0.005+(top-b-0.005)*(1-u*u);};
  const P=(xh,xc,yc)=>[lerp(xh,xc,g),lerp(hp(xh),yc,g)];
  const mid=(p,q,dx,dy)=>[(p[0]+q[0])/2+dx,(p[1]+q[1])/2+dy];
  const edge=clamp((ARCH_R+.035-Math.min(Math.abs(z-FZ),Math.abs(z-RZ)))/.035,0,1);
  const p0=[w-lerp(.075,.015,edge*edge*(3-2*edge)),bot];
  const p1=[w,wy];
  const p2=[w-0.012,uy];
  const p3=[w-0.075,b+0.005];
  const p4=P(w-0.17,sillGW(z),b+0.03);
  const p5=P(0.55*w,roofEW(z),top-0.09);
  const p6=P(0.26*w,0.50,top-0.018);
  const p7=[0,top];
  const c0=[w+0.004,lerp(bot,wy,0.55)];
  const c1=[w+0.006,(wy+uy)/2];
  const c2=[w-0.004,b-0.008];
  const c3=mid(p3,p4,0,0.006);
  const c4=mid(p4,p5,0.035*g,0.012*(1-g));
  const c5=[lerp((p5[0]+p6[0])/2,roofEW(z)-0.04,g),lerp((p5[1]+p6[1])/2+0.012,top-0.012,g)];
  const c6=[p6[0]*0.5,top-0.001];
  return [arc2('low',5,p0,c0,p1),arc2('up',4,p1,c1,p2),arc2('sh',4,p2,c2,p3),arc2('led',2,p3,c3,p4),arc2('side',4,p4,c4,p5),arc2('roofo',4,p5,c5,p6),arc2('roofc',4,p6,c6,p7)];
}
// Existing builder references, registered to the supplied longitudinal curves.
const ZF=FZ,ZR=RZ,R=TIRE_R,NOSE=Z_FRONT-.05,TAIL=Z_REAR+.05,SB=.45,ST=-.10,RB=-1.20,RW=-1.75;
const YB=sillY,YD=beltY,H=crownY,arch=archY;
export function build(M,{paint='black'}={}){
const K=makeKit(M),{add,box,cyl,torus,tube}=K;
const body=phys({color:({black:0x17191b,navy:0x20364a,silver:0xaeb6bc})[paint]??0x17191b,metalness:.23,roughness:.24,clearcoat:1,clearcoatRoughness:.06});
const glass=M.glass.clone();glass.color.set(0x526b76);glass.opacity=.42;glass.side=THREE.DoubleSide;
const zs=[NOSE,TAIL];for(let z=TAIL;z<NOSE;z+=.025)zs.push(z);
for(const z of [SB,ST,RB,RW,-.71,-.65,ZF,ZR,-.6])zs.push(z-.001,z+.001);
for(const c of [ZF,ZR])for(let i=0;i<=40;i++)zs.push(c-(ARCH_R+.035)*Math.cos(i*PI/40));
const S=loft({section,yb:YB,zs,front:.05,rear:.05,wellX:.64,pick:(id,z,y)=>{if(id==='side'&&z<SB-.055&&z>RW+.055&&Math.abs(z+.68)>.03&&y>YD(z)+.045&&y<H(z)-.095)return 'glass';if((id==='roofo'||id==='roofc')&&((z<SB-.02&&z>ST+.015)||(z<RB-.025&&z>RW+.035))&&H(z)-YD(z)>.11)return 'glass';return 'paint';}});
for(const [name,g] of Object.entries(S.geo))add(g,name==='glass'?glass:name==='under'?M.dark:body);
const chr=M.chrome, dark=M.dark, leather=phys({color:0x6d4631,roughness:.72}), bright=phys({color:0xe7e7df,metalness:.3,roughness:.2});
const front=2.77,back=-2.77;
box(.59,.49,.045,chr,0,.745,front-.045,.018);box(.535,.435,.052,dark,0,.745,front-.016,.01);
for(let i=0;i<14;i++)box(.52,.009,.012,chr,0,.546+i*.03,front+.013,.002);
for(const x of [-.13,0,.13])box(.009,.43,.014,chr,x,.745,front+.02,.002);
for(const sd of [-1,1]){
 const x=sd*.665;
 box(.245,.39,.055,chr,x,.765,front-.08,.035);box(.208,.35,.06,dark,x,.765,front-.045,.03);
 for(const y of [.68,.85]){cyl(.084,.084,.028,bright,x,y,front-.003,'z',32);torus(.084,.009,chr,x,y,front+.013,'z');}
 box(.23,.125,.035,M.red,x,.69,back+.04,.015);box(.22,.043,.04,M.amber,x,.77,back+.04,.008);
 tube(Array.from({length:55},(_,i)=>{const z=-2.55+4.95*i/54,y=YD(z)-.045;return [sd*(S.sideX(z,y)+.006),y,z]}),.008,chr,{cap:false,bend:.025});
 for(const z of [.44,-.68,-1.55]){const y0=Math.max(YB(z),arch(z))+.025; if(y0<.91)tube([[sd*(S.sideX(z,y0)+.004),y0,z],[sd*(S.sideX(z,.6)+.004),.6,z],[sd*(S.sideX(z,.93)+.004),.93,z]],.003,dark,{cap:false,bend:.008});}
 for(const z of [-.48,-1.35])box(.025,.026,.15,chr,sd*(S.sideX(z,.89)+.006),.89,z,.009);
 tube(Array.from({length:33},(_,i)=>{const z=RW+.08+(SB-RW-.16)*i/32,y=YD(z)+.045;return [sd*(S.sideX(z,y)+.006),y,z]}),.007,chr,{cap:false,bend:.025});
}
for(const z of [front-.015,back+.015])tube([[-.93,.44,z*.94],[-.84,.43,z],[.84,.43,z],[.93,.44,z*.94]],.04,chr,{bend:.09});
torus(.034,.004,chr,0,1.02,2.68,'z');for(let i=0;i<3;i++){const a=PI/2+i*2*PI/3;tube([[0,1.02,2.68],[.03*Math.cos(a),1.02+.03*Math.sin(a),2.68]],.003,chr,{cap:false});}
box(1.46,.16,1.9,dark,0,.4,-.2,.04);for(const x of [-.39,.39]){box(.56,.16,.56,leather,x,.59,.16,.09);box(.55,.48,.13,leather,x,.8,-.13,.055);}
box(1.46,.18,.56,leather,0,.6,-1.02,.07);box(1.46,.46,.15,leather,0,.82,-1.38,.06);box(1.5,.18,.2,dark,0,.95,.8,.03);
const steer=new THREE.Group();steer.position.set(.38,1.02,.57);steer.rotation.x=.35;K.root.add(steer);torus(.19,.018,M.black,0,0,0,'z',steer);box(.33,.027,.018,chr,0,0,0,.008,steer);
const wheels=[];for(const sd of [-1,1])for(const z of [ZF,ZR]){
const g=new THREE.Group();const rim=.19,hw=.104;const profile=[[-hw*.8,rim],[-hw,R-.055],[-hw*.75,R-.008],[-hw*.45,R],[hw*.45,R],[hw*.75,R-.008],[hw,R-.055],[hw*.8,rim]];
add(new THREE.LatheGeometry(profile.map(p=>V2(p[1],p[0])),48).rotateZ(-PI/2),M.rubber,0,0,0,g);cyl(rim,rim,.18,body,0,0,0,'x',40,g);cyl(.153,.153,.03,chr,.104,0,0,'x',40,g);torus(.168,.009,chr,.111,0,0,'x',g);cyl(.07,.07,.018,body,.124,0,0,'x',32,g);
g.position.set(sd*(z===ZF?.795:.79),R,z);if(sd<0)g.rotation.y=PI;K.root.add(g);wheels.push({node:g,of:g.clone(),front:z===ZF,r:R});}
return {root:K.root,wheels,steer,cockpit:{eye:[.38,1.28,-.05],look:[.38,1.0,3],fov:70},name:'Mercedes-Benz 600 W100',sub:'SWB · Opus section reconstruction',length:5.54,height:1.485,centre:.72,road:true};
}