// Dedicated T.50 profile; z forward, metres. Original Four Realms yellow.
import * as THREE from 'three';
import {PI,phys,curve,arc2,loft,makeKit} from './kit.js';
import {clearTyre,mid,nseg,stations,arch,finishShell,patch,outline,oval,run,bar,mount,seat,steering,gauge} from './sports-detail.js';
const ZF=1.35,ZR=-1.35,RF=.32355,RR=.3425,NOSE=2.156,TAIL=-2.12,AX=[[ZF,RF+.023,RF],[ZR,RR+.025,RR]];
// Independent fore/aft curves: narrow nose, raised front fenders, waist, rear haunches,
// forward cabin, ram-air spine and the descending engine cover.
const W=curve([[-2.12,.76],[-1.95,.87],[-1.65,.92],[-1.35,.925],[-.98,.902],[-.5,.82],[0,.79],[.65,.81],[1.05,.885],[1.35,.924],[1.7,.875],[2.02,.79],[2.156,.62]]);
const B=curve([[-2.12,.22],[-1.85,.16],[-1.45,.14],[0,.14],[1.45,.12],[2.02,.14],[2.156,.19]]);
const H=curve([[-2.12,.65],[-1.8,.735],[-1.35,.83],[-.95,.817],[-.45,.76],[.10,.71],[.63,.695],[1.02,.72],[1.35,.735],[1.65,.63],[1.90,.49],[2.156,.365]]);
const D=curve([[-2.12,.63],[-1.8,.665],[-1.35,.72],[-.94,.76],[-.45,.77],[.1,.73],[.63,.65],[1.02,.65],[1.35,.62],[1.65,.54],[1.9,.44],[2.156,.37]]);
const C=curve([[-2.12,.65],[-1.85,.73],[-1.45,.80],[-1.10,.95],[-.73,1.095],[-.35,1.152],[.05,1.14],[.36,1.05],[.65,.89],[.93,.72],[1.08,.65],[1.35,.62],[1.65,.54],[1.9,.44],[2.156,.37]]);
const R=curve([[-2.12,.38],[-1.45,.46],[-1.1,.50],[-.73,.55],[-.35,.535],[.05,.51],[.36,.49],[.65,.49],[.93,.56],[1.35,.48],[2.156,.39]]);
function section(z){
 const w=W(z),b=Math.max(B(z),arch(z,AX)),h=Math.max(H(z),b+.028),d=D(z),r=Math.min(w-.30,R(z)),uX=Math.min(w-.19,r+.18);
 const a=[w-.028,b],p=[w-.001,Math.max(b+.012,h-.112)],q=[w-.028,h],s=[w-.12,h-.033],u=[uX,d],v=[r,Math.max(d,C(z)-.028)],t=[r*.62,Math.max(d,C(z)-.005)],c=[0,Math.max(d,C(z))];
 return clearTyre([arc2('lip',nseg(6),a,mid(a,p,.011),p),arc2('wing',nseg(14),p,[w+.001,h-.015],q),arc2('shoulder',nseg(12),q,[w-.067,h+.003],s),arc2('deck',nseg(10),s,[uX+.032,d+.004],u),arc2('sideglass',nseg(18),u,mid(u,v,.035,.01),v),arc2('roof',nseg(14),v,mid(v,t,.004,.01),t),arc2('spine',nseg(10),t,mid(t,c,0,.002),c)],z,[[ZF,RF,.595],[ZR,RR,.595]]);
}
function skin(){return loft({section,yb:B,zs:stations(TAIL,NOSE,AX,[-1.52,-1.04,-.70,-.20,.34,.96]),wellInset:.014,wellX:.595,front:.020,rear:.017,pick:(id,z,y,x)=>{
 if(id==='sideglass'&&z>-.98&&z<.83&&C(z)-D(z)>.14&&y>D(z)+.027&&y<C(z)-.035)return 'glass';
 if(['roof','spine'].includes(id)&&z>.25&&z<.99)return 'glass';
 if(['roof','spine'].includes(id)&&z>-1.38&&z<.25)return x>.043?'glass':'carbon';
 if(['lip','wing'].includes(id)&&z>.30&&z<.87&&y<.46&&y>.22)return 'carbon';
 return 'paint';}});}
export function build(M,{paint='yellow'}={}){const K=makeKit(M),{add,box,cyl,torus,tube}=K,S=skin();const body=phys({color:0xf9b91b,metalness:.42,roughness:.17,clearcoat:1,clearcoatRoughness:.055,envMapIntensity:1.35}),carbon=phys({color:0x151618,metalness:.23,roughness:.3,clearcoat:.5});M.glass.color.set(0x26363c);M.glass.opacity=.35;finishShell(K,S,M,body,{carbon});const top=(x,z,o)=>[x,S.topY(z,x)+o,z],front=(x,y,o)=>[x,y,S.noseZ(x,y)+o],rear=(x,y,o)=>[x,y,S.tailZ(x,y)-o],side=(s,z,y,o)=>[s*(S.sideX(z,y)+o),y,z];
 for(const sd of [-1,1]){
  // Tapered, swept lamp assemblies conform to the front fender, rather than floating above it.
  const P=oval(sd*.64,1.69,.132,.28,sd*-.025);patch(K,P,top,M.black,{off:.004});outline(K,P,top,M.alloy,.002,.007);
  for(const [x,z,r] of [[sd*.65,1.76,.067],[sd*.608,1.61,.055]]){const Q=oval(x,z,r,r*.85);patch(K,Q,top,M.lens,{off:.009});outline(K,Q,top,M.chrome,.003,.010);}
  patch(K,oval(sd*.45,.25,.20,.047),front,M.dark,{off:.006});outline(K,oval(sd*.45,.25,.20,.047),front,carbon,.002,.008);
  const door=run(-.86,.64,48,z=>side(sd,z,H(z)-.14,.004));tube(door,.0022,M.dark,{cap:false});
  const win=run(-.83,.67,40,z=>side(sd,z,D(z)+.045,.004));tube(win,.0035,carbon,{cap:false});
  box(.10,.034,.093,carbon,sd*.89,.71,.48,.018); // compact camera pod, not mirror
  // Carbon tail fascia, circular LED lamp and exhaust flanking the central fan.
  patch(K,[[sd*.23,.30],[sd*.77,.30],[sd*.82,.42],[sd*.78,.63],[sd*.25,.65]],rear,carbon,{off:.006});
  const x=sd*.68,y=.595,z=S.tailZ(x,y)-.025;torus(.068,.009,M.red,x,y,z,'z');torus(.079,.003,M.dark,x,y,z+.004,'z');cyl(.055,.055,.018,M.dark,x,y,z,'z',48);
  const ex=sd*.31,ey=.48,ez=S.tailZ(ex,ey)-.023;torus(.045,.006,M.chrome,ex,ey,ez,'z');cyl(.039,.039,.024,M.dark,ex,ey,ez,'z',48);
  // Mesh ribs on the carbon tail are shallow details on the fascia.
  for(let i=0;i<9;i++){const x0=sd*(.40+i*.031);tube([rear(x0,.34,.010),rear(x0,.445,.010)],.0016,M.iron,{cap:false});}for(let i=0;i<4;i++)tube([rear(sd*.39,.35+i*.025,.010),rear(sd*.69,.35+i*.025,.010)],.0016,M.iron,{cap:false});
  const A=run(.26,.74,28,x=>top(sd*x,-1.92,.009));tube(A,.008,carbon,{cap:false});
  for(let i=0;i<3;i++)box(.012,.15,.12,carbon,sd*(.23+i*.19),.27,-2.04,.004);
 }
 // 400 mm fan opening. Hollow shroud, stator and individually swept rotor blades.
 const fy=.62,fz=-2.147;torus(.222,.018,carbon,0,fy,fz,'z',undefined,96);torus(.202,.004,M.alloy,0,fy,fz-.007,'z',undefined,96);cyl(.201,.201,.004,M.dark,0,fy,-2.140,'z',72);
 const blade=phys({color:0x65696a,metalness:.52,roughness:.33});for(let i=0;i<11;i++){const a=i*2*PI/11,P=[],I=[];for(let j=0;j<=8;j++){const t=j/8,r=.062+.137*t,b=a+.45*t;for(const e of [-1,1]){const ang=b+e*(.15-.09*t);P.push([r*Math.cos(ang),fy+r*Math.sin(ang),fz-.009+.006*t*e]);}if(j<8){const k=j*2;I.push(k,k+2,k+1,k+1,k+2,k+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));g.setIndex(I);g.computeVertexNormals();add(g,blade);}cyl(.064,.058,.034,carbon,0,fy,fz-.006,'z',56);cyl(.024,.024,.012,M.lens,0,fy,fz-.024,'z',32);
 const leather=phys({color:0x262729,roughness:.72});seat(K,leather,0,.37,.18,.39,.47);for(const s of [-1,1])seat(K,leather,s*.45,.32,-.32,.33,.43);box(1.21,.10,.26,carbon,0,.67,.66,.05);box(.30,.15,.10,M.black,0,.75,.58,.04);gauge(K,M,0,.775,.515,.064,'RPM');for(const s of [-1,1])box(.10,.061,.019,M.dark,s*.43,.72,.51,.009);box(.10,.14,.30,carbon,.22,.42,.15,.016);cyl(.014,.014,.14,M.alloy,.22,.55,.15);add(new THREE.SphereGeometry(.024,24,16),M.alloy,.22,.63,.15);
 const steer=steering(K,M,0,.60,.50),wheels=mount(K,M,[[ZF,RF,.235,1.586,.2413],[ZR,RR,.295,1.525,.254]],'t50');return {root:K.root,wheels,steer,cockpit:{eye:[0,.99,.12],look:[0,.76,2],fov:74},name:'Gordon Murray T.50',sub:'Yellow · reference-based candidate',length:4.352,height:1.152,centre:.55,road:true};}
