// 1957 XKSS: open D-type derived roadster. Unique cross-sections for fender crowns,
// low bonnet, cockpit cut-out and long rounded tail. No closed-coupe roof geometry.
import * as THREE from 'three';
import {PI,phys,curve,arc2,loft,makeKit} from './kit.js';
import {clearTyre,mid,nseg,stations,arch,finishShell,patch,outline,oval,run,mount,seat,steering,gauge,mesh} from './sports-detail.js';
const ZF=1.15,ZR=-1.15,R=.335,NOSE=1.905,TAIL=-1.905,AX=[[ZF,R+.027,R],[ZR,R+.027,R]];
const W=curve([[-1.975,.51],[-1.8,.65],[-1.45,.797],[-1.15,.83],[-.78,.795],[-.37,.71],[.2,.70],[.58,.75],[1.15,.83],[1.55,.79],[1.8,.70],[1.975,.56]]);
const B=curve([[-1.975,.36],[-1.65,.24],[-1.23,.19],[-.6,.15],[.55,.15],[1.25,.17],[1.68,.23],[1.975,.30]]);
const F=curve([[-1.975,.55],[-1.7,.66],[-1.15,.865],[-.75,.825],[-.4,.70],[.10,.69],[.58,.74],[1.15,.87],[1.52,.79],[1.8,.66],[1.975,.51]]);
const D=curve([[-1.975,.55],[-1.6,.60],[-1.15,.68],[-.82,.70],[-.45,.67],[.12,.69],[.55,.75],[.95,.735],[1.3,.68],[1.65,.58],[1.975,.49]]);
const EDGE=curve([[-1.975,.25],[-1.2,.42],[-.72,.51],[-.52,.53],[.25,.53],[.45,.49],[.7,.43],[1.4,.38],[1.975,.25]]);
const O0=-.72,O1=.38;
function section(z){const w=W(z),b=Math.max(B(z),arch(z,AX)),f=Math.max(F(z),b+.03),d=D(z),e=Math.min(w-.14,EDGE(z));const a=[w-.075,b],p=[w,Math.max(b+.015,f-.19)],q=[w-.035,f-.055],c=[w-.15,f],r=[Math.max(e+.02,w-.30),f-.026],v=[e,d],t=[e*.48,d+.008],h=[0,d+.012];return clearTyre([arc2('lower',nseg(12),a,[w+.006,b+.035],p),arc2('flank',nseg(12),p,[w+.007,f-.10],q),arc2('crown',nseg(14),q,[w-.065,f],c),arc2('inside',nseg(12),c,mid(c,r,0,.004),r),arc2('deck',nseg(12),r,mid(r,v,0,-.025),v),arc2('cockpit',nseg(16),v,mid(v,t,0,.004),t),arc2('centre',nseg(10),t,mid(t,h),h)],z,[[ZF,R,.50],[ZR,R,.50]]);}
function skin(){return loft({section,yb:B,zs:stations(TAIL,NOSE,AX,[O0,O1,.55]),wellInset:.014,wellX:.50,front:.090,rear:.090,pick:(id,z,y,x)=>z>O0&&z<O1&&['cockpit','centre'].includes(id)?'opening':'paint'});}
export function build(M){const K=makeKit(M),{add,box,cyl,torus,tube}=K,S=skin(),body=phys({color:0x111214,metalness:.21,roughness:.20,clearcoat:1,clearcoatRoughness:.065,envMapIntensity:1.4}),leather=phys({color:0x29211a,roughness:.72}),rub=phys({color:0x171819,roughness:.85});M.glass.opacity=.24;M.glass.color.set(0x879da0);finishShell(K,S,M,body);const top=(x,z,o)=>[x,S.topY(z,x)+o,z],front=(x,y,o)=>[x,y,S.noseZ(x,y)+o],rear=(x,y,o)=>[x,y,S.tailZ(x,y)-o];
 patch(K,oval(0,.405,.37,.085),top,M.black,{off:.003}); // cowl crease ahead of windshield
 // Open cockpit with inner tub, two leather buckets and continuous curved windscreen.
 box(.99,.055,1.03,rub,0,.25,-.18,.035);for(const s of [-1,1]){box(.10,.32,.91,leather,s*.48,.48,-.15,.045);seat(K,leather,s*.255,.32,-.31,.38,.43);}
 const rim=[];for(let i=0;i<48;i++){const z=O0+(O1-O0)*i/47;rim.push([EDGE(z),S.topY(z,EDGE(z))+.006,z]);}for(let i=47;i>=0;i--){const z=O0+(O1-O0)*i/47;rim.push([-EDGE(z),S.topY(z,EDGE(z))+.006,z]);}tube(rim,.010,leather,{closed:true,bend:.05,cap:false});
 const wind=(u,v)=>{const x=u*(.53-.065*v),z=.43-.115*u*u-.105*v,y=.705+.407*v-.065*u*u*v;return [x,y,z];},P=[],I=[],nx=56,ny=12;for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)P.push(wind(-1+2*i/nx,j/ny));for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=i*(ny+1)+j,b=a+ny+1;I.push(a,b,a+1,a+1,b,b+1);}mesh(K,P,I,M.glass);for(const v of [0,1])tube(run(-1,1,64,u=>wind(u,v)),.008,M.chrome,{cap:false});for(const u of [-1,1])tube(run(0,1,24,v=>wind(u,v)),.009,M.chrome,{cap:false});
 for(const s of [-1,1]){
  const lens=oval(s*.555,1.71,.14,.22,s*-.018);patch(K,lens,top,M.dark,{off:.003});outline(K,lens,top,M.chrome,.004,.006);const light=oval(s*.555,1.78,.092,.11);patch(K,light,top,M.lens,{off:.010});outline(K,light,top,M.chrome,.003,.011);
  tube(run(.31,.68,25,t=>front(s*t,.395+.028*(t-.31),.014)),.016,M.chrome,{cap:true});
  const rr=oval(s*.58,.47,.055,.073);patch(K,rr,rear,M.red,{off:.009});outline(K,rr,rear,M.chrome,.003,.011);tube(run(.37,.65,26,t=>rear(s*t,.35,.018)),.015,M.chrome);
  const line=run(-.69,.38,50,z=>[s*(S.sideX(z,.55)+.003),.55,z]);tube(line,.0022,M.dark,{cap:false});
 }
 const mouth=oval(0,.455,.29,.095);patch(K,mouth,front,M.dark,{off:.005});outline(K,mouth,front,M.chrome,.004,.008);for(let i=-10;i<=10;i++){const x=i*.023;const h=.082*Math.sqrt(1-(x/.29)**2);tube([front(x,.455-h,.009),front(x,.455+h,.009)],.002,M.iron,{cap:false});}
 // Visible side-exit exhaust, luggage rack and folded hood behind the seats.
 tube([[-.64,.21,.64],[-.72,.19,.30],[-.745,.19,-.75],[-.71,.20,-1.0]],.034,M.chrome,{bend:.08});for(let i=0;i<8;i++)box(.024,.03,.16,M.alloy,-.75,.25,-.54+i*.105,.006);
 box(.83,.085,.27,rub,0,.72,-.83,.035);for(const s of [-1,1])tube([[s*.25,.72,-1.02],[s*.25,.77,-1.10],[s*.25,.77,-1.56],[s*.25,.64,-1.62]],.009,M.chrome,{bend:.025});for(let i=0;i<4;i++)tube([[-.25,.77,-1.13-i*.125],[.25,.77,-1.13-i*.125]],.006,M.chrome,{cap:false});
 box(.93,.13,.13,body,0,.63,.31,.025);for(const [x,r,w] of [[.235,.068,'MPH'],[.40,.056,'RPM'],[.04,.038,'OIL'],[-.07,.038,'TEMP']])gauge(K,M,x,.66,.23,r,w);cyl(.009,.009,.17,M.chrome,.02,.40,-.02);add(new THREE.SphereGeometry(.021,24,16),M.black,.02,.49,-.02);const steer=steering(K,M,.255,.56,.17,true),wheels=mount(K,M,[[ZF,R,.185,1.27,.2032],[ZR,R,.185,1.219,.2032]],'xkss');return {root:K.root,wheels,steer,cockpit:{eye:[.255,.94,-.22],look:[.255,.67,2],fov:73},name:'Jaguar XKSS',sub:'1957 · black · reference-based candidate',length:3.990,height:1.120,centre:.50,road:true};}
