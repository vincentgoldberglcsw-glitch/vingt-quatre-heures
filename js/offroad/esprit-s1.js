// Lotus Esprit S1, 1976, preliminary European road car.
// Workshop manual nominal dimensions: L 4.191, W 1.861, H 1.111, WB 2.438, tracks 1.511.
// Body station estimates are NOT owner-calibrated photo targets. +Z forward, metres.
import * as THREE from 'three';
import {PI,DETAIL,phys,makeKit,curve,pieces,arc2,loft} from './kit.js';
const ZF=1.219,ZR=-1.219,N=2.12,T=-2.065,RF=.3143,RR=.3213,TRACK=.7555;
const keys=new Set(), C=p=>{p.forEach(q=>keys.add(q[0]));return curve(p);};
const W=C([[T,.88],[-1.70,.92],[-1.219,.93],[-.55,.925],[.4,.907],[ZF,.915],[1.83,.895],[N,.84]]);
const B=C([[T,.29],[-1.8,.21],[-1.6,.153],[1.5,.153],[1.88,.18],[N,.25]]);
const H=C([[T,.72],[-1.65,.76],[-1.219,.795],[-.70,.81],[0,.755],[.68,.71],[ZF,.665],[1.65,.55],[N,.42]]);
const TOP=pieces([[T,.73],[-1.45,.79],[-.90,.92],[-.57,1.10]], [[-.57,1.10],[-.3,1.111],[.18,1.109]],[[.18,1.109],[.91,.735]],[[.91,.735],[ZF,.68],[1.65,.56],[N,.43]]);
const EDGE=C([[T,.77],[-1.5,.77],[-.90,.65],[-.57,.53],[.18,.52],[.91,.69],[ZF,.74],[N,.78]]);
const arc=(id,n,a,b,dx=0,dy=0)=>arc2(id,n,a,[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy],b);
function arch(z){
 let a=B(z);
 for(const [c,r] of [[ZF,RF],[ZR,RR]]){const d=Math.abs(z-c),rr=r+.035;
 if(d<rr)a=Math.max(a,r+Math.sqrt(rr*rr-d*d));}
 return a;
}
function section(z){
 const w=W(z),lo=arch(z),top=Math.max(TOP(z),lo+.035),h=Math.min(top-.008,Math.max(H(z),lo+.02));
 const s=[w-.055,lo],waist=[w,lo+(h-lo)*.54],sh=[w-.025,h-.008],f=[w-.065,h],
 edge=[Math.min(EDGE(z),f[0]-.025),Math.min(top-.002,h+(top-h)*.93)],inner=[edge[0]*.5,top-.002],center=[0,top];
 return [arc('sill',4,s,waist,.008),arc('flank',5,waist,sh,.006),arc('shoulder',4,sh,f,0,.003),arc('side',6,f,edge,0,.002),arc('roof',5,edge,inner,0,.001),arc('center',5,inner,center,0,.001)];
}
export function inspectStations(){return {wheelbase:ZF-ZR,width:2*W(ZR),height:TOP(-.3),nominalGroundClearance:.153};}
export function build(M,{paint='orange'}={}){
 const K=makeKit(M),{root,add,box,cyl,torus,tube}=K;
 const body=phys({color:paint==='gray'?0x929495:0xe76d16,roughness:.30,metalness:.08,clearcoat:.75});
 const glass=phys({color:0x26363a,metalness:.22,roughness:.18,clearcoat:.65});
 const rubber=phys({color:0x1a1a1b,roughness:.86}),rim=phys({color:0xbec1c3,metalness:.85,roughness:.28});
 const zs=[N,T,...keys,-.90,-.57,.18,.91,-1.45];
 for(let z=T;z<N;z+=DETAIL.low?.035:.018)zs.push(z);
 for(const [c,r] of [[ZF,RF],[ZR,RR]])for(let i=0;i<=24;i++)zs.push(c+(r+.035)*Math.cos(PI*i/24));
 const S=loft({section,yb:B,zs,front:.006,rear:.005,wellX:.57,pick:(id,z,y,x)=>{
  if(id==='side'&&z>-.86&&z<.86&&y>H(z)+.023)return 'glass';
  if((id==='roof'||id==='center')&&z>.18&&z<.91)return 'glass';
  if((id==='roof'||id==='center')&&z> -1.39&&z<-.57)return 'glass';
  return 'paint';
 }});
 for(const [key,g] of Object.entries(S.geo))add(g,key==='glass'?glass:key==='under'?M.dark:body);
 // S1-specific black full-width bumper, shallow snow-shovel air dam, rectangular lighting.
 const black=M.black||rubber;
 box(1.66,.095,.045,black,0,.32,N-.008,.006);
 box(1.52,.075,.14,black,0,.205,N-.09,.009);
 box(.66,.035,.013,black,0,.27,N+.011,.004);
 for(const sd of [-1,1]){
  box(.19,.062,.014,M.amber,sd*.65,.324,N+.018,.004);
  box(.105,.062,.014,M.lens,sd*.48,.324,N+.018,.004);
  // Flush pop-up lid perimeter sampled on actual bonnet.
  const pts=[[.47,1.92],[.77,1.92],[.76,1.60],[.48,1.60],[.47,1.92]].map(([x,z])=>[sd*x,S.topY(z,x)+.002,z]);
  tube(pts,.003,black,{bend:.004,closed:false});
  // Thin black beltline and door shut lines, no later-series side air scoops.
  tube([T+.08,-1.65,-.9,0,.8,1.5,N-.08].map(z=>[sd*(W(z)-.003),arch(z)+(Math.min(TOP(z)-.008,Math.max(H(z),arch(z)+.02))-arch(z))*.54,z]),.009,black,{bend:.03});
  const door=[[-.74,.77],[-.74,.37],[-.63,.24],[.58,.24],[.69,.68]];
  tube(door.map(([z,y])=>[sd*(S.sideX(z,y)+.002),y,z]),.003,black,{bend:.012});
  box(.15,.028,.012,black,sd*(W(-.55)-.002),.70,-.55,.004).rotation.y=PI/2;
  // Period mirror.
  box(.16,.085,.105,body,sd*.99,.78,.71,.02);
  box(.125,.06,.008,glass,sd*.99,.78,.655,.006);
  box(.23,.13,.018,M.red,sd*.66,.55,T-.016,.005);
  box(.12,.13,.018,M.amber,sd*.48,.55,T-.016,.005);
  box(.08,.13,.018,M.lens,sd*.37,.55,T-.016,.005);
 }
 box(1.72,.10,.045,black,0,.36,T-.006,.006);
 box(.37,.105,.017,black,0,.53,T-.017,.005);
 cyl(.035,.035,.18,M.chrome,.58,.235,T+.015,'z',24);
 const wheels=[];
 for(const [z,r,width,front] of [[ZF,RF,.195,true],[ZR,RR,.205,false]])for(const sd of [-1,1]){
  const group=new THREE.Group();root.add(group);group.position.set(sd*TRACK,r,z);
  // Rounded tyre section, dished Wolfrace-style 14-inch alloy and radial slots.
  const profile=[[.1778,-width*.43],[r*.91,-width*.50],[r*.98,-width*.36],[r,-width*.23],[r,width*.23],[r*.98,width*.36],[r*.91,width*.50],[.1778,width*.43],[.1778,-width*.43]];
  const g=new THREE.LatheGeometry(profile.map(([a,b])=>new THREE.Vector2(a,b)),DETAIL.low?32:56);g.rotateZ(-PI/2);
  add(g,rubber,0,0,0,group);
  cyl(.1778,.1778,width*.78,rim,0,0,0,'x',48,group);
  const out=sd*(width*.43+.003);
  cyl(.142,.142,.012,black,out,0,0,'x',40,group);
  for(let i=0;i<8;i++){
   const a=i*PI/4,p=box(.014,.043,.15,rim,out+sd*.008,Math.cos(a)*.09,Math.sin(a)*.09,.008,group);
   p.rotation.x=a+PI/2;
  }
  cyl(.064,.064,.03,rim,out+sd*.013,0,0,'x',32,group);torus(.164,.012,rim,out,0,0,'x',group,48);
  wheels.push({node:group,of:group,front,r});
 }
 return {root,wheels,name:'Lotus Esprit S1',sub:'1976 · first section build · '+paint,length:4.191,height:1.111,centre:.55,road:true,cockpit:{eye:[.32,.96,-.20],look:[.32,.8,2],fov:72}};
}
