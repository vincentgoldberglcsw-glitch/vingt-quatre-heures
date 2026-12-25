// W100 600 short-wheelbase saloon. First isolated dimensional candidate.
// 5540 x 1950 x 1485 mm, 3200 mm wheelbase; not a photo-registered reconstruction.
import * as THREE from 'three';
import {PI, V2, phys, makeKit, curve, arc2, loft, tyreParts} from './kit.js';
const ZF=1.6,ZR=-1.6,R=.36,NOSE=2.72,TAIL=-2.72,SB=.96,ST=.49,RB=-1.13,RW=-1.66;
const W=curve([[-2.72,.86],[-2.48,.92],[-1.6,.975],[-.6,.965],[.7,.965],[1.6,.975],[2.4,.94],[2.72,.87]]);
const YB=curve([[-2.72,.46],[-2.3,.28],[-1.6,.25],[1.6,.25],[2.3,.29],[2.72,.44]]);
const YD=curve([[-2.72,.91],[-2.3,.95],[-1.6,.97],[-.9,.99],[.5,1.0],[1.5,.99],[2.4,.96],[2.72,.92]]);
const H=curve([[-2.72,.91],[-1.72,.98],[-1.58,1.03],[-1.13,1.43],[-.65,1.477],[.1,1.48],[.49,1.445],[.96,1.005],[1.5,.99],[2.72,.92]]);
const C=curve([[-2.72,.68],[-1.7,.76],[-1.13,.83],[.49,.83],[.96,.83],[2.72,.68]]);
const arch=z=>{for(const c of [ZF,ZR]){const d=Math.abs(z-c),r=.412;if(d<r)return R+Math.sqrt(r*r-d*d);if(d<r+.04){const t=(d-r)/.04;return YB(z)+(R-YB(z))*(1-t*t*(3-2*t));}}return 0;};
function section(z){
const w=W(z),d=YD(z),b=Math.max(YB(z),arch(z)),h=Math.max(d,H(z)),rise=h-d;
const p0=[w-.095,b],p1=[w,Math.max(.55,b+.012)],p2=[w-.018,Math.max(d-.105,b+.045)],p3=[w-.065,d],p4=[Math.min(C(z),w-.09),d+.003],p5=[p4[0]-.095* Math.min(1,rise/.4),d+rise*.88],p6=[p5[0]*.65,h-.008],p7=[0,h];
const mid=(a,b,dx=0,dy=0)=>[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy];
return [arc2('low',8,p0,mid(p0,p1,.02),p1),arc2('up',8,p1,mid(p1,p2,.005),p2),arc2('sh',7,p2,mid(p2,p3,.012,.01),p3),arc2('led',6,p3,mid(p3,p4,0,.003),p4),arc2('side',12,p4,mid(p4,p5,.015),p5),arc2('roofo',8,p5,mid(p5,p6,.008,.012),p6),arc2('roofc',10,p6,mid(p6,p7,0,.003),p7)];}
export function build(M,{paint='black'}={}){
const K=makeKit(M),{add,box,cyl,torus,tube}=K;
const body=phys({color:({black:0x17191b,navy:0x20364a,silver:0xaeb6bc})[paint]??0x17191b,metalness:.23,roughness:.24,clearcoat:1,clearcoatRoughness:.06});
const glass=M.glass.clone();glass.color.set(0x526b76);glass.opacity=.42;glass.side=THREE.DoubleSide;
const zs=[NOSE,TAIL];for(let z=TAIL;z<NOSE;z+=.025)zs.push(z);
for(const z of [SB,ST,RB,RW,-.29,-.23,ZF,ZR])zs.push(z-.001,z+.001);
for(const c of [ZF,ZR])for(let i=0;i<=40;i++)zs.push(c-.452*Math.cos(i*PI/40));
const S=loft({section,yb:YB,zs,front:.05,rear:.05,wellX:.64,pick:(id,z,y)=>{if(id==='side'&&z<SB-.08&&z>RW+.08&&Math.abs(z+.26)>.03&&y>YD(z)+.035&&y<H(z)-.025)return 'glass';if((id==='roofo'||id==='roofc')&&((z<SB&&z>ST)||(z<RB&&z>RW)))return 'glass';return 'paint';}});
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
 tube([[sd*.85,.93,-2.55],[sd*.94,.94,-1.7],[sd*.935,.95,.8],[sd*.93,.94,2.4]],.008,chr,{cap:false,bend:.05});
 for(const z of [.86,-.25,-1.45]){const y0=Math.max(YB(z),arch(z))+.025; if(y0<.91)tube([[sd*(S.sideX(z,y0)+.004),y0,z],[sd*(S.sideX(z,.6)+.004),.6,z],[sd*(S.sideX(z,.93)+.004),.93,z]],.003,dark,{cap:false,bend:.008});}
 for(const z of [.04,-1.06])box(.025,.026,.15,chr,sd*(S.sideX(z,.89)+.006),.89,z,.009);
 tube([[sd*.82,1.005,.86],[sd*.75,1.36,.49],[sd*.73,1.41,-1.1],[sd*.81,1.01,-1.59]],.009,chr,{cap:false,bend:.04});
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
return {root:K.root,wheels,steer,cockpit:{eye:[.38,1.28,-.05],look:[.38,1.0,3],fov:70},name:'Mercedes-Benz 600 W100',sub:'SWB · initial dimensional candidate',length:5.54,height:1.485,centre:.72,road:true};
}