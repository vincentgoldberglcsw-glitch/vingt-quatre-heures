// Green cab-over tipper (dump truck), from the owner's three-view render: docs/references/images/04/303B44BF-A5CC-4A1F-9136-BB9FE04AFAE6.jpg
// No dimensions were supplied. Every size is scaled from that render, taking its tyres as 1.0 m across: about 5.4 m long,
// 2.9 m wheelbase, 2.57 m to the cab roof, 2.35 m wide. ALL PROVISIONAL. Not visible in the render and therefore guessed:
// the cab interior, the underside and the tipping gear.
// Follows the render: rounded cab-over cab with a split windscreen and wrap-round corner panes, double chrome diamond on
// the nose with a cross bar, round headlamps low at the corners, black arch trim, drop-side grey-olive body with six
// ribbed bays and a top-hinged tailgate, single wheels front and rear with black fenders and mud flaps behind.
// +z forward, metres, y=0 ground. +x is the left-hand side; right-hand drive, like JMD 728.
import * as THREE from 'three';
import {PI,V2,phys,makeKit,curve,canvasTex,tyreParts,DETAIL} from './kit.js';

const R=.50,ZF=1.55,ZR=-1.35,ARCH=.60,DZ=-.10; // built about z, then shifted by DZ so the origin sits mid-wheelbase
// cab: half width, front face and back face as functions of height
const cw=curve([[.55,1.13],[1.0,1.14],[1.70,1.13],[2.0,1.11],[2.30,1.08],[2.45,1.04],[2.53,.97],[2.57,.80]]);
const cf=curve([[.55,2.71],[1.0,2.73],[1.70,2.72],[2.30,2.50],[2.42,2.44],[2.52,2.33],[2.57,2.15]]);
const cr=curve([[.55,1.16],[2.30,1.16],[2.45,1.20],[2.53,1.28],[2.57,1.40]]);
const arch=(z,c)=>Math.abs(z-c)<ARCH?R+Math.sqrt(ARCH*ARCH-(z-c)**2):0;
const mix=(a,b,t)=>a+(b-a)*t;
const WIN0=1.74,WIN1=2.30; // glazing band
// A ring of eight faces at each height: crowned front, four rounded corners, two sides, flat back.
function cabPt(y,face,t){const w=cw(y),f=cf(y),r=cr(y),q=Math.min(.22,w*.27,(f-r)*.22),a=w-q;let x,z;
 if(face===0){x=mix(-a,a,t);z=f+.03*(1-(x/Math.max(.001,a))**2);}
 if(face===1){const v=t*PI/2;x=a+q*Math.sin(v);z=f-q+q*Math.cos(v);}
 if(face===2){x=w+.012*Math.sin(PI*t);z=mix(f-q,r+q,t);}
 if(face===3){const v=t*PI/2;x=a+q*Math.cos(v);z=r+q-q*Math.sin(v);}
 if(face===4){x=mix(a,-a,t);z=r;}
 if(face===5){const v=t*PI/2;x=-a-q*Math.sin(v);z=r+q-q*Math.cos(v);}
 if(face===6){x=-w-.012*Math.sin(PI*t);z=mix(r+q,f-q,t);}
 if(face===7){const v=t*PI/2;x=-a-q*Math.cos(v);z=f-q+q*Math.sin(v);}
 // the front wheel sits under the back half of the cab: lift the lower shell over its arch
 const cut=face===0||face===1||face===7?0:arch(z,ZF),yy=y+Math.max(0,cut-.55)*Math.max(0,(1.25-y)/.70);
 return [x,yy,z];}
const sideWin=(y,z)=>z>1.32&&z<cf(y)-Math.min(.22,cw(y)*.27)-.06;
function cabSkin(){const bands=[.55,.70,.85,1.0,1.25,1.50,1.66,WIN0,WIN1,2.36,2.42,2.48,2.53,2.57],ys=[];
 for(let i=0;i<bands.length-1;i++){const a=bands[i],b=bands[i+1],n=Math.max(1,Math.ceil((b-a)/(DETAIL.low?.05:.028)));for(let j=0;j<n;j++)ys.push(mix(a,b,j/n));}ys.push(bands.at(-1));
 const tt=[0,.05,.12,.485,.515,.88,.95,1],N=DETAIL.low?24:44;for(let i=1;i<N;i++)tt.push(i/N);
 const ts=[...new Set(tt)].sort((a,b)=>a-b),L={},tri=(k,...p)=>(L[k]||=[]).push(...p.flat());
 for(let j=0;j<ys.length-1;j++)for(let f=0;f<8;f++)for(let i=0;i<ts.length-1;i++){
  const y=(ys[j]+ys[j+1])/2,t=(ts[i]+ts[i+1])/2,band=y>WIN0&&y<WIN1;
  const a=cabPt(ys[j],f,ts[i]),b=cabPt(ys[j],f,ts[i+1]),c=cabPt(ys[j+1],f,ts[i+1]),d=cabPt(ys[j+1],f,ts[i]);
  const front=f===0&&t>.05&&t<.95&&(t<.485||t>.515),corner=(f===1||f===7)&&t>.12&&t<.88&&y<WIN1-.02,side=(f===2||f===6)&&sideWin(y,(a[2]+c[2])/2);
  const k=band&&(front||corner||side)?'glass':'cab';tri(k,a,b,c);tri(k,a,c,d);}
 const y=ys.at(-1);for(let f=0;f<8;f++)for(let i=0;i<ts.length-1;i++)tri('cab',cabPt(y,f,ts[i]),cabPt(y,f,ts[i+1]),[0,y,(cf(y)+cr(y))/2]);
 return L;}
// one normal per position, so the rounded shell shades smoothly across its facets
function smooth(P){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();
 const n=g.attributes.normal,p=g.attributes.position,N=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(a=>Math.round(a*1e5)).join(',');
 for(let i=0;i<p.count;i++){const k=key(i),q=N.get(k)||[0,0,0];q[0]+=n.getX(i);q[1]+=n.getY(i);q[2]+=n.getZ(i);N.set(k,q);}
 for(let i=0;i<p.count;i++){const q=N.get(key(i)),l=Math.hypot(...q)||1;n.setXYZ(i,q[0]/l,q[1]/l,q[2]/l);}return g;}
function uv(g){const p=g.attributes.position,n=g.attributes.normal,A=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);A.push(Math.abs(n.getZ(i))>.65?x*.6:z*.44,Math.abs(n.getY(i))>.7?z*.35:y*.65);}g.setAttribute('uv',new THREE.Float32BufferAttribute(A,2));return g;}
// worn paint: dust, dull patches and a few rust runs (heavier on the tipper body, which takes the load)
// worn paint: broad soft mottling, fine speckle and a few thin rust runs, kept low in contrast so it reads as age, not pattern
function weather(seed,rust){return canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#eeeae1';g.fillRect(0,0,w,h);let s=seed;const rnd=()=>((s=(s*16807)%2147483647)/2147483647);
 for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,r=30+rnd()*90,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(70,64,44,${.03+rnd()*.035})`);gr.addColorStop(1,'rgba(70,64,44,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
 for(let i=0;i<5000;i++){g.fillStyle=`rgba(60,56,40,${.04+rnd()*.06})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*1.5,1+rnd()*1.5);}
 for(let i=0;i<rust/6;i++){const x=rnd()*w,y=rnd()*h,l=20+rnd()*70,gr=g.createLinearGradient(x,y,x,y+l);gr.addColorStop(0,`rgba(110,64,30,${.10+rnd()*.12})`);gr.addColorStop(1,'rgba(110,64,30,0)');g.fillStyle=gr;g.fillRect(x,y,1+rnd()*1.4,l);}},{repeat:[2,2]});}
function wheel(M,K){const g=new THREE.Group(),w=.26,h=w/2,b=.265,face=h*.88;
 const steel=phys({color:0x1d1f1b,metalness:.55,roughness:.6}),hub=phys({color:0x2a2c27,metalness:.6,roughness:.55});
 const tire=tyreParts([[-h*.75,b],[-h,b+.035],[-h,R-.07],[-h*.85,R-.018],[-h*.57,R],[h*.57,R],[h*.85,R-.018],[h,R-.07],[h,b+.035],[h*.75,b]]);
 K.add(tire.carcass,M.rubber,0,0,0,g);
 // chunky period cross-bar tread
 const n=DETAIL.low?20:30,blocks=[];for(let i=0;i<n;i++){const a=i*2*PI/n,da=PI/n*.62;for(const sd of [-1,1])blocks.push(tire.block([[a-da,sd>0?.36:.12],[a+da,sd>0?.36:.12],[a+da+sd*.02,sd>0?.62:.40],[a-da+sd*.02,sd>0?.62:.40]].map(([u,v])=>[u+(sd>0?da*.5:0),sd>0?v+.02:v+.20]),.012));}
 K.add(tire.merge(blocks),M.rubber,0,0,0,g);
 const lathe=(p,m)=>K.add(new THREE.LatheGeometry(p.map(q=>V2(...q)),DETAIL.low?40:72).rotateZ(-PI/2),m,0,0,0,g);
 lathe([[b,-h],[b,face],[b-.009,face+.014],[b-.027,face+.012],[b-.045,face-.06],[.18,face-.085]],steel);
 const s=new THREE.Shape();s.absarc(0,0,.225,0,PI*2,false);for(let i=0;i<6;i++){const a=i*PI/3+PI/6,p=new THREE.Path();p.absarc(.17*Math.cos(a),.17*Math.sin(a),.03,0,PI*2,true);s.holes.push(p);}
 K.add(new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:12}).rotateY(PI/2),steel,face-.08,0,0,g);
 K.cyl(.11,.125,.05,hub,face-.03,0,0,'x',40,g);K.cyl(.05,.06,.05,M.iron,face+.01,0,0,'x',32,g);
 for(let i=0;i<8;i++){const a=i*PI/4;K.cyl(.013,.013,.024,M.alloy,face-.006,.095*Math.cos(a),.095*Math.sin(a),'x',6,g);}
 return g;}
export function build(M){const K=makeKit(M),{add,box,cyl,tube,torus,lamp,plate}=K;
 const cabM=phys({color:0x2b5034,metalness:.2,roughness:.5,clearcoat:.3,clearcoatRoughness:.4,map:weather(41,90)});
 const bed=phys({color:0x5c6150,metalness:.3,roughness:.72,map:weather(97,420)}),bedIn=phys({color:0x4a4a3f,metalness:.25,roughness:.85,map:weather(13,700)});
 const chrome=phys({color:0xd9dad3,metalness:.95,roughness:.18}),rub=phys({color:0x141614,roughness:.9}),fender=phys({color:0x111311,roughness:.62,metalness:.2});
 M.glass.color.set(0x4c5c60);M.glass.opacity=.46;M.glass.roughness=.07;
 const mat={cab:cabM,glass:M.glass};
 for(const [k,p] of Object.entries(cabSkin()))add(uv(smooth(p)),mat[k]);
 // a point on the front face at (x, y), standing off by o
 const F=(x,y,o=.02)=>{const w=cw(y),q=Math.min(.22,w*.27,(cf(y)-cr(y))*.22),a=w-q,t=Math.min(1,Math.max(0,.5+x/(2*a)));const p=cabPt(y,0,t);return [p[0],p[1],p[2]+o];};
 const outward=(p,o)=>{const zc=(cf(p[1])+cr(p[1]))/2,dx=p[0],dz=p[2]-zc,l=Math.hypot(dx*1.6,dz)||1;return [p[0]+dx*1.6/l*o,p[1],p[2]+dz/l*o];};
 const outline=(face,t0,t1,y0,y1,o,n=8)=>{const P=[];for(let i=0;i<=n;i++)P.push(cabPt(y0,face,mix(t0,t1,i/n)));for(let i=n;i>=0;i--)P.push(cabPt(y1,face,mix(t0,t1,i/n)));return P.map(p=>outward(p,o));};
 // windscreen: two panes split by a centre post, then a wrap-round pane in each front corner, all in black rubber
 for(const [t0,t1] of [[.05,.485],[.515,.95]])tube(outline(0,t0,t1,WIN0+.01,WIN1-.01,.012,6),.012,rub,{closed:true,bend:.04});
 tube([F(0,WIN0,.02),F(0,WIN1,.02)],.016,cabM,{cap:false});
 for(const f of [1,7])tube(outline(f,.12,.88,WIN0+.01,WIN1-.03,.012,5),.011,rub,{closed:true,bend:.03});
 // roof peak over the windscreen
 {const P=[];for(let i=0;i<=16;i++)P.push(outward(cabPt(2.40,0,i/16),.035));for(const f of [1])for(let i=1;i<=6;i++)P.push(outward(cabPt(2.40,f,i/6*.9),.035));for(let i=5;i>=1;i--)P.unshift(outward(cabPt(2.40,7,i/6*.9),.035));tube(P,.03,cabM,{bend:.08});}
 for(const s of [-1,1]){
  const side=(y,z,o=.016)=>[s*(cw(y)+o),y,z];
  // door: shut lines, window frame with a vent pane, handle and hinges
  const zDoor0=1.24,zDoor1=2.44;
  tube([side(1.02,zDoor0),side(2.36,zDoor0),side(2.36,2.30),side(WIN0-.02,zDoor1),side(1.02,zDoor1),side(1.02,zDoor0)],.0045,rub,{bend:.04,cap:false});
  tube([side(WIN0+.01,1.34),side(WIN1-.01,1.34),side(WIN1-.01,cf(WIN1)-.30),side(WIN0+.01,cf(WIN0)-.29)],.006,chrome,{closed:true,bend:.015});
  tube([side(WIN0+.01,2.08),side(WIN1-.01,2.02)],.005,chrome,{cap:false});
  box(.03,.035,.15,chrome,s*(cw(1.62)+.03),1.62,1.42,.012);for(const y of [1.25,2.05])box(.03,.08,.05,chrome,s*(cw(y)+.02),y,zDoor1-.03,.01);
  // mirror on a bent arm from the front corner pillar
  const p0=outward(cabPt(2.12,s>0?1:7,.95),.02);tube([p0,[s*1.30,2.18,p0[2]+.02],[s*1.34,2.26,p0[2]-.02]],.012,M.black,{bend:.06});box(.06,.26,.16,M.black,s*1.35,2.30,p0[2]-.03,.03);box(.006,.22,.12,chrome,s*1.35,2.30,p0[2]-.11,.004);
  // black trim round the front arch, the inner wheel house, and a step behind the door
  const lip=Array.from({length:31},(_,i)=>{const a=i*PI/30,z=ZF-ARCH*Math.cos(a),y=R+ARCH*Math.sin(a);return side(Math.max(.56,y),z,.008).map((v,j)=>j===0?s*(cw(Math.max(.55,y))+.012):v);}).filter(p=>p[1]>.56&&p[2]<cf(.6)-.1);
  tube(lip,.028,fender,{bend:.04,cap:false});
  const wh=new THREE.CylinderGeometry(ARCH+.02,ARCH+.02,.42,DETAIL.low?20:36,1,true,0,PI).rotateZ(PI/2).rotateX(-PI/2);add(wh,fender,s*.88,R,ZF).rotation.x=PI/2;
  // headlamp low at the corner, sidelamp above it, round badge-less indicator on the cab corner
  lamp(.10,s*.84,.67,F(s*.84,.67,.03)[2],{bezel:chrome,rings:2});lamp(.045,s*.92,1.26,F(s*.92,1.26,.02)[2],{bezel:chrome,lensM:M.amber,rings:0});
  // single rear wheel under a black quarter fender with a mud flap
  const rf=new THREE.CylinderGeometry(.62,.62,.36,DETAIL.low?16:30,1,true,PI*.15,PI*.62).rotateZ(PI/2);add(rf,fender,s*.90,R,ZR);
  box(.36,.46,.018,rub,s*.90,.40,ZR-.66,.006);box(.40,.05,.05,fender,s*.90,.66,ZR-.66,.01);
  // chassis rails, springs, tank (left) and tool box (right) between the axles
  box(.10,.24,5.05,M.iron,s*.46,.80,-.02,.015);
  for(const c of [ZF,ZR])for(let i=0;i<4;i++)tube([[s*.46,.68-i*.022,c-.55],[s*.46,.50-i*.022,c],[s*.46,.68-i*.022,c+.55]],.014,M.iron,{bend:.25,cap:false});
  if(s>0){box(.48,.40,.82,phys({color:0x2b2d28,metalness:.5,roughness:.55}),s*.80,.74,.18,.09);cyl(.05,.05,.03,chrome,s*1.05,.92,.42,'x',20);for(const z of [-.12,.48])box(.50,.04,.03,M.iron,s*.80,.95,z,.01);}
  else{box(.42,.34,.70,fender,s*.80,.76,.10,.03);box(.004,.26,.60,M.iron,s*1.01,.76,.10,.002);}
  // ---- tipper body ----
  const BZ1=1.02,BZ0=-2.62,bl=BZ1-BZ0,bc=(BZ1+BZ0)/2;
  box(.05,1.00,bl,bed,s*1.15,1.80,bc,.015);box(.04,.96,bl-.04,bedIn,s*1.115,1.81,bc,.01);
  box(.13,.08,bl+.06,bed,s*1.18,2.27,bc,.025);box(.11,.12,bl+.06,bed,s*1.18,1.34,bc,.03);box(.05,.05,bl,bed,s*1.19,1.62,bc,.015);
  for(let i=0;i<=6;i++){const z=BZ1-.06-i*(bl-.12)/6;box(.06,.92,.075,bed,s*1.20,1.80,z,.018);}
  // front posts, rear corner posts with the tailgate's top hinge and bottom latch
  box(.11,1.12,.11,bed,s*1.17,1.84,BZ1,.02);box(.11,1.02,.10,bed,s*1.17,1.80,BZ0+.01,.02);
  cyl(.035,.035,.10,M.iron,s*1.17,2.27,BZ0-.06,'x',16);box(.05,.12,.08,M.iron,s*1.12,2.24,BZ0-.04,.01);
  tube([[s*1.10,1.38,BZ0-.07],[s*1.24,1.38,BZ0-.07]],.016,M.iron,{cap:true});box(.06,.10,.06,M.iron,s*1.12,1.43,BZ0-.05,.01);
  // subframe under the body
  box(.12,.17,bl-.2,M.iron,s*.46,1.08,bc,.015);
 }
 {const BZ1=1.02,BZ0=-2.62,bl=BZ1-BZ0,bc=(BZ1+BZ0)/2;
  box(2.34,.10,bl,bed,0,1.30,bc,.02);box(2.22,.02,bl-.08,bedIn,0,1.36,bc,.005);
  // headboard with a raised lip over the cab roof line
  box(2.40,1.10,.06,bed,0,1.85,BZ1+.01,.02);box(2.42,.09,.12,bed,0,2.36,BZ1+.02,.025);box(2.30,.05,.05,bed,0,1.70,BZ1+.05,.015);
  for(const x of [-.75,0,.75])box(.07,1.0,.05,bed,x,1.85,BZ1+.05,.015);
  // tailgate, ribbed, hanging from the top hinge
  box(2.30,.94,.05,bed,0,1.80,BZ0-.03,.015);for(const x of [-.78,-.26,.26,.78])box(.07,.88,.05,bed,x,1.80,BZ0-.07,.015);box(2.34,.07,.07,bed,0,2.24,BZ0-.06,.02);box(2.34,.07,.07,bed,0,1.37,BZ0-.06,.02);
  for(let i=0;i<4;i++)box(2.10,.12,.04,M.iron,0,1.15,BZ1-.3-i*(bl-.6)/3,.01);
  // tipping ram ahead of the body, rear pivot
  cyl(.075,.075,.62,M.iron,0,.92,.82,'y',24);cyl(.055,.055,.30,chrome,0,1.33,.82,'y',20);cyl(.045,.045,1.1,M.iron,0,1.10,BZ0+.25,'x',16);
 }
 // cab floor, rear wall closure over the frame, and the bumper
 box(2.10,.06,1.50,M.iron,0,.98,1.90,.02);box(2.10,.40,.04,M.iron,0,.80,1.13,.01);
 box(2.30,.20,.12,fender,0,.44,2.77,.04);box(2.16,.03,.08,chrome,0,.535,2.79,.01);for(const s of [-1,1])box(.08,.12,.10,M.iron,s*.46,.40,2.80,.02);cyl(.035,.035,.12,chrome,0,.31,2.80,'z',16);
 // the nose: a dark diamond with two chrome outlines and a chrome cross bar
 const yc=.90,dia=(hw,hh,o)=>[[0,yc+hh],[hw,yc],[0,yc-hh],[-hw,yc]].map(([x,y])=>F(x,y,o));
 plate(dia(.54,.40,.03),.028,M.dark,{r:.04,bev:.006,inside:[0,1.2,1.5],out:.01});
 tube(dia(.54,.40,.042),.016,chrome,{closed:true,bend:.04,cap:false});
 plate(dia(.32,.24,.05),.012,phys({color:0x22382a,roughness:.5,metalness:.3}),{r:.02,bev:.004,inside:[0,1.2,1.5],out:.01});
 tube(dia(.32,.24,.058),.012,chrome,{closed:true,bend:.03,cap:false});
 tube([F(-.66,yc,.06),F(.66,yc,.06)],.017,chrome,{cap:false});for(const s of [-1,1])add(new THREE.SphereGeometry(.03,16,10),chrome,...F(s*.66,yc,.06));
 cyl(.045,.045,.02,chrome,...F(0,1.62,.035),'z',24);
 // wipers parked along the bottom of the screen
 for(const x of [-.55,.35])tube([F(x,WIN0+.03,.05),F(x+.40,WIN0+.10,.035)],.007,M.black,{cap:true});
 // rear crossmember, lamps and a towing jaw
 box(2.10,.14,.14,M.iron,0,.70,-2.52,.02);for(const s of [-1,1]){box(.16,.10,.05,M.red,s*.82,.70,-2.60,.02);box(.10,.06,.045,M.amber,s*.62,.70,-2.60,.012);}box(.20,.16,.18,M.iron,0,.56,-2.55,.03);
 cyl(.07,.07,1.70,M.iron,0,R,ZF,'x',24);cyl(.08,.08,1.62,M.iron,0,R,ZR,'x',24);box(.32,.32,.40,M.iron,0,R,ZR,.06);box(.06,.06,2.9,M.iron,0,.56,.10,.015);
 // cab interior: bench, dash with gauges, right-hand-drive wheel
 const seat=phys({color:0x3c3528,roughness:.85}),dash=phys({color:0x263228,roughness:.6,metalness:.15});
 box(1.90,.16,.42,seat,0,1.36,1.46,.06);box(1.90,.62,.14,seat,0,1.68,1.24,.08);box(1.96,.20,.32,dash,0,1.62,2.50,.06);
 const gauge=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#16180f';g.fillRect(0,0,w,h);g.strokeStyle='#ddd3b6';g.lineWidth=2;for(let i=0;i<27;i++){const a=.75*PI+i*1.5*PI/26;g.beginPath();g.moveTo(64+44*Math.cos(a),64+44*Math.sin(a));g.lineTo(64+54*Math.cos(a),64+54*Math.sin(a));g.stroke();}g.strokeStyle='#cf5a2e';g.lineWidth=3;g.beginPath();g.moveTo(64,64);g.lineTo(34,44);g.stroke();});
 const gm=new THREE.MeshStandardMaterial({map:gauge});for(const [x,r] of [[-.66,.06],[-.40,.06],[-.20,.035]]){cyl(r,r,.02,chrome,x,1.68,2.34,'z',32);add(new THREE.CircleGeometry(r-.006,32),gm,x,1.68,2.328).rotation.y=PI;}
 const steer=new THREE.Group();steer.position.set(-.52,1.70,2.12);steer.rotation.x=.95;K.root.add(steer);torus(.21,.017,M.black,0,0,0,'z',steer,64);cyl(.05,.05,.04,chrome,0,0,0,'z',32,steer);for(let i=0;i<3;i++){const a=i*2*PI/3+PI/2;box(.16,.024,.014,M.black,.12*Math.cos(a),.12*Math.sin(a),0,.005,steer).rotation.z=a;}
 tube([[.05,1.02,1.88],[.05,1.36,1.92],[.13,1.56,1.90]],.015,M.iron,{bend:.04});add(new THREE.SphereGeometry(.04,20,12),M.black,.13,1.56,1.90);
 const wheels=[];for(const [z,front,track] of [[ZF,true,1.86],[ZR,false,1.80]]){const w=wheel(M,K);for(const s of [-1,1]){const n=w.clone();n.position.set(s*track/2,R,z);if(s<0)n.rotation.y=PI;K.root.add(n);wheels.push({node:n,of:w,front,r:R});}}
 for(const c of K.root.children)c.position.z+=DZ;
 return {root:K.root,wheels,steer,cockpit:{eye:[-.52,2.02,1.55+DZ],look:[-.52,1.86,5+DZ],fov:70},name:'Green Tipper (dump truck)',sub:'From your three-view render · provisional dimensions',length:5.55,height:2.58,centre:1.29,road:false};
}
