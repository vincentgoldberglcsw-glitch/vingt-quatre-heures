// 1969 M6GT, cream-white Four Realms variant. Distinct Can-Am-derived body loft.
import * as THREE from 'three';
import {PI,phys,curve,arc2,loft,makeKit} from './kit.js';
import {clearTyre,mid,nseg,stations,arch,finishShell,patch,outline,oval,run,mount,seat,steering,gauge} from './sports-detail.js';
const ZF=1.225,ZR=-1.225,RF=.302,RR=.328,NOSE=2.037,TAIL=-2.037,AX=[[ZF,RF+.024,RF],[ZR,RR+.026,RR]];
const W=curve([[-2.037,.84],[-1.82,.88],[-1.45,.927],[-1.225,.927],[-.88,.906],[-.49,.845],[.04,.805],[.6,.84],[1.02,.905],[1.225,.917],[1.58,.895],[1.86,.84],[2.037,.78]]);
const B=curve([[-2.037,.24],[-1.82,.14],[-1.3,.12],[1.3,.12],[1.86,.15],[2.037,.20]]);
const F=curve([[-2.037,.52],[-1.8,.62],[-1.45,.75],[-1.225,.79],[-.78,.735],[-.36,.67],[.22,.64],[.73,.70],[1.225,.785],[1.53,.72],[1.83,.56],[2.037,.42]]);
const D=curve([[-2.037,.53],[-1.78,.57],[-1.225,.63],[-.75,.68],[-.34,.64],[.25,.62],[.7,.60],[1.225,.61],[1.55,.50],[1.82,.42],[2.037,.37]]);
const C=curve([[-2.037,.53],[-1.8,.56],[-1.35,.66],[-.98,.76],[-.62,.91],[-.35,1.005],[-.16,1.016],[.15,1.008],[.37,.93],[.59,.79],[.82,.64],[1.225,.61],[1.55,.50],[1.82,.42],[2.037,.37]]);
const E=curve([[-2.037,.41],[-1.3,.46],[-.98,.47],[-.62,.48],[-.35,.47],[-.16,.47],[.15,.48],[.37,.51],[.59,.54],[.82,.57],[1.225,.53],[2.037,.45]]);
function section(z){
 const w=W(z),b=Math.max(B(z),arch(z,AX)),f=Math.max(F(z),b+.023),d=D(z),e=Math.min(w-.28,E(z)),a=[w-.07,b],p=[w-.001,Math.max(b+.015,f-.15)],q=[w-.018,f-.05],r=[w-.135,f],s=[Math.max(e+.14,w-.235),Math.max(d,f-.085)],t=[e+.12,d],u=[e-.055,Math.max(d,C(z)-.026)],v=[e*.57,Math.max(d,C(z)-.007)],c=[0,Math.max(d,C(z))];
 return clearTyre([arc2('lip',nseg(7),a,[w-.014,b+.007],p),arc2('wing',nseg(14),p,[w+.001,f-.065],q),arc2('crown',nseg(14),q,[w-.035,f+.002],r),arc2('inner',nseg(12),r,mid(r,s,0,-.022),s),arc2('sill',nseg(9),s,[t[0]+.007,d+.002],t),arc2('screenSide',nseg(16),t,[e+.08,(d+u[1])/2],u),arc2('roofOuter',nseg(15),u,mid(u,v,.004,.007),v),arc2('roof',nseg(12),v,mid(v,c,0,.004),c)],z,[[ZF,RF,.52],[ZR,RR,.52]]);
}
function skin(){return loft({section,yb:B,zs:stations(TAIL,NOSE,AX,[-1.57,-1.14,-.58,-.35,.22,.78]),wellInset:.014,wellX:.52,front:.020,rear:.020,pick:(id,z,y,x)=>{
 if(id==='screenSide'&&z>-.55&&z<.73&&C(z)-D(z)>.10&&y>D(z)+.019&&y<C(z)-.039)return 'glass';
 if(['roofOuter','roof'].includes(id)&&z>.24&&z<.81)return 'glass';
 if(['roofOuter','roof'].includes(id)&&z>-1.58&&z<-.54&&x<.42&&C(z)>.57)return 'glass';
 return 'paint';}});}
export function build(M){const K=makeKit(M),{add,box,cyl,torus,tube}=K,S=skin(),body=phys({color:0xe9e1ce,metalness:.10,roughness:.20,clearcoat:1,clearcoatRoughness:.075,envMapIntensity:1.35}),trim=phys({color:0x1b1d1e,roughness:.62}),leather=phys({color:0x183c32,roughness:.69});M.glass.color.set(0x34444a);M.glass.opacity=.33;finishShell(K,S,M,body);const top=(x,z,o)=>[x,S.topY(z,x)+o,z],front=(x,y,o)=>[x,y,S.noseZ(x,y)+o],rear=(x,y,o)=>[x,y,S.tailZ(x,y)-o],side=(s,z,y,o)=>[s*(S.sideX(z,y)+o),y,z];
 for(const sd of [-1,1]){
  // Individual clear-covered period lamps and the flush manually raised headlight flap seam.
  const lens=oval(sd*.65,1.80,.126,.19,sd*.018);patch(K,lens,top,M.black,{off:.003});outline(K,lens,top,M.dark,.004,.005);patch(K,oval(sd*.65,1.79,.091,.13),top,M.lens,{off:.009});
  const flap=oval(sd*.65,1.47,.15,.19);outline(K,flap,top,M.dark,.0017,.004);
  for(let i=0;i<3;i++){const z=1.15-i*.071;patch(K,[[sd*.56,z-.022],[sd*.78,z-.022],[sd*.77,z+.010],[sd*.57,z+.010]],top,M.dark,{off:.004});}
  // Door and low mid-engine radiator intake follow the curved flank.
  tube(run(-.60,.60,48,z=>side(sd,z,D(z)-.11,.005)),.0021,M.dark,{cap:false});
  const sp=(z,y,o)=>side(sd,z,y,o);patch(K,[[-1.02,.36],[-.62,.32],[-.37,.43],[-.67,.57],[-.98,.55]],sp,M.dark,{off:.005});outline(K,[[-1.02,.36],[-.62,.32],[-.37,.43],[-.67,.57],[-.98,.55]],sp,trim,.004,.007);for(let i=0;i<4;i++)tube([sp(-.98,.38+i*.044,.010),sp(-.60,.38+i*.044,.010)],.003,M.alloy,{cap:false});
  tube(run(-.56,.70,40,z=>top(sd*E(z),z,.006)),.004,trim,{cap:false});
  const r=oval(sd*.68,.43,.10,.042);patch(K,r,rear,M.red,{off:.007});outline(K,r,rear,M.chrome,.003,.009);const x=sd*.30,y=.35,z=S.tailZ(x,y)-.018;torus(.045,.006,M.chrome,x,y,z,'z');cyl(.038,.038,.024,M.dark,x,y,z,'z',48);
 }
 // Broad centre radiator opening and mesh; two nostril vents above the nose.
 const mouth=[[-.40,.245],[-.36,.205],[.36,.205],[.40,.245],[.37,.36],[-.37,.36]];patch(K,mouth,front,M.dark,{off:.004});outline(K,mouth,front,M.alloy,.0025,.007);for(let i=-12;i<=12;i++){const x=i*.029; tube([front(x,.23,.010),front(x,.34,.010)],.0018,M.iron,{cap:false});}for(let i=0;i<4;i++)tube([front(-.35,.245+i*.025,.011),front(.35,.245+i*.025,.011)],.0015,M.iron,{cap:false});
 for(const s of [-1,1])patch(K,[[s*.11,.99],[s*.30,.99],[s*.28,1.19],[s*.10,1.19]],top,M.dark,{off:.004});
 // Visible intake trumpets below the glazed engine cover, low rear deck and period cockpit.
 box(.60,.20,.68,M.iron,0,.43,-1.12,.045);for(const s of [-1,1])for(let i=0;i<4;i++){const z=-.85-i*.14;cyl(.031,.026,.13,M.chrome,s*.17,.59,z,'y',36);torus(.031,.004,M.chrome,s*.17,.655,z,'y');}
 const roofEdge=run(-.58,.23,36,z=>top(.018,z,.005));tube(roofEdge,.004,body,{cap:false});for(const z of [-1.52,-.56,.24,.80])tube(run(-E(z)*.91,E(z)*.91,48,x=>top(x,z,.005)),.0035,trim,{cap:false});
 seat(K,leather,.245,.29,-.20,.36,.43);seat(K,leather,-.245,.29,-.20,.36,.43);box(.91,.11,.24,M.black,0,.58,.58,.032);for(const [x,r,w] of [[.19,.065,'RPM'],[.36,.053,'MPH'],[.04,.036,'OIL'],[-.08,.036,'TEMP']])gauge(K,M,x,.63,.454,r,w);box(.11,.10,.33,trim,.02,.31,.04,.013);cyl(.01,.01,.17,M.chrome,.02,.41,.06);add(new THREE.SphereGeometry(.023,24,16),M.black,.02,.50,.06);const steer=steering(K,M,.245,.53,.37),wheels=mount(K,M,[[ZF,RF,.225,1.35,.1905],[ZR,RR,.28,1.35,.1905]],'m6');return {root:K.root,wheels,steer,cockpit:{eye:[.245,.87,-.14],look:[.245,.61,2],fov:72},name:'McLaren M6GT',sub:'1969 · cream · reference-based candidate',length:4.114,height:1.016,centre:.48,road:true};}
