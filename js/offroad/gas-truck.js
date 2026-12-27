// Medium-duty gas cylinder delivery truck, from the owner's spec sheet "Technical monograph · Plate IX":
// docs/references/images/04/9C420807-7D17-452D-AACD-F8A21A8FBB55.jpg (side, front, rear and plan elevations).
// Dimensions read from that sheet, which is small and only partly legible: overall length 8.22 m, wheelbase 4.80 m,
// width 2.38 m, height 3.30 m. Treat them as PROVISIONAL until the owner confirms the figures.
// The sheet is a pencil drawing: the white cab, galvanised rack, aluminium deck and silver dewars are PROVISIONAL colours.
// Follows the sheet: conventional cab with a sloping hood and a tall grille, single front and dual rear wheels, stake-side
// rack cage with a mesh headboard, 32 upright dewars in four rows with a centre aisle (the plan view), underbed utility
// locker, cylindrical fuel tank under the door, rear step ladder. The grille badge is left plain (no maker's mark).
// +z forward, metres, y=0 ground; +x is the left-hand side. Left-hand drive, as on the sheet's cab interior.
import * as THREE from 'three';
import {PI,V2,phys,makeKit,curve,canvasTex,tyreParts,DETAIL} from './kit.js';

const R=.525,ZF=2.40,ZR=-2.40,ARCH=.64,ZFRONT=3.50,ZTAIL=-4.72;
const mix=(a,b,t)=>a+(b-a)*t;
// cab: half width, front and back as functions of height (front is the windscreen above the cowl)
const cw=curve([[1.00,1.02],[1.90,1.03],[2.40,1.00],[2.70,.96],[2.80,.92],[2.86,.80]]);
const cf=curve([[1.00,1.64],[1.92,1.64],[2.60,1.40],[2.74,1.34],[2.82,1.27],[2.86,1.14]]);
const cr=curve([[1.00,.70],[2.70,.70],[2.80,.74],[2.86,.82]]);
const WIN0=1.95,WIN1=2.60;
function cabPt(y,face,t){const w=cw(y),f=cf(y),r=cr(y),q=Math.min(.16,w*.2,(f-r)*.2),a=w-q;let x,z;
 if(face===0){x=mix(-a,a,t);z=f+.02*(1-(x/Math.max(.001,a))**2);}
 if(face===1){const v=t*PI/2;x=a+q*Math.sin(v);z=f-q+q*Math.cos(v);}
 if(face===2){x=w+.01*Math.sin(PI*t);z=mix(f-q,r+q,t);}
 if(face===3){const v=t*PI/2;x=a+q*Math.cos(v);z=r+q-q*Math.sin(v);}
 if(face===4){x=mix(a,-a,t);z=r;}
 if(face===5){const v=t*PI/2;x=-a-q*Math.sin(v);z=r+q-q*Math.cos(v);}
 if(face===6){x=-w-.01*Math.sin(PI*t);z=mix(r+q,f-q,t);}
 if(face===7){const v=t*PI/2;x=-a-q*Math.cos(v);z=f-q+q*Math.sin(v);}
 return [x,y,z];}
function cabSkin(){const bands=[1.00,1.30,1.60,1.80,WIN0,WIN1,2.68,2.74,2.80,2.84,2.86],ys=[];
 for(let i=0;i<bands.length-1;i++){const a=bands[i],b=bands[i+1],n=Math.max(1,Math.ceil((b-a)/(DETAIL.low?.06:.03)));for(let j=0;j<n;j++)ys.push(mix(a,b,j/n));}ys.push(bands.at(-1));
 const tt=[0,.04,.96,1],N=DETAIL.low?24:44;for(let i=1;i<N;i++)tt.push(i/N);
 const ts=[...new Set(tt)].sort((a,b)=>a-b),L={},tri=(k,...p)=>(L[k]||=[]).push(...p.flat());
 for(let j=0;j<ys.length-1;j++)for(let f=0;f<8;f++)for(let i=0;i<ts.length-1;i++){
  const y=(ys[j]+ys[j+1])/2,t=(ts[i]+ts[i+1])/2,a=cabPt(ys[j],f,ts[i]),b=cabPt(ys[j],f,ts[i+1]),c=cabPt(ys[j+1],f,ts[i+1]),d=cabPt(ys[j+1],f,ts[i]);
  const zm=(a[2]+c[2])/2,front=f===0&&t>.04&&t<.96,corner=(f===1||f===7)&&t<.55,side=(f===2||f===6)&&zm>.84&&zm<cf(y)-.30,back=f===4&&t>.22&&t<.78&&y>2.12&&y<2.50;
  const k=(y>WIN0&&y<WIN1&&(front||corner||side))||back?'glass':'cab';tri(k,a,b,c);tri(k,a,c,d);}
 const y=ys.at(-1);for(let f=0;f<8;f++)for(let i=0;i<ts.length-1;i++)tri('cab',cabPt(y,f,ts[i]),cabPt(y,f,ts[i+1]),[0,y,(cf(y)+cr(y))/2]);
 return L;}
function smooth(P){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();
 const n=g.attributes.normal,p=g.attributes.position,N=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(a=>Math.round(a*1e5)).join(',');
 for(let i=0;i<p.count;i++){const k=key(i),q=N.get(k)||[0,0,0];q[0]+=n.getX(i);q[1]+=n.getY(i);q[2]+=n.getZ(i);N.set(k,q);}
 for(let i=0;i<p.count;i++){const q=N.get(key(i)),l=Math.hypot(...q)||1;n.setXYZ(i,q[0]/l,q[1]/l,q[2]/l);}return g;}
// hood and front fenders as one tilting piece: a side profile with the wheel arch cut out, extruded across, then
// narrowed towards the grille and crowned on top
function hoodGeo(){const s=new THREE.Shape(),P=[[3.40,.66],[3.43,1.20],[3.40,1.50],[3.30,1.58],[2.70,1.71],[2.10,1.82],[1.70,1.88],[1.66,1.88],[1.66,.80]];
 s.moveTo(...P[0]);for(const p of P.slice(1))s.lineTo(...p);
 const c=ZF,rA=ARCH+.02;s.lineTo(c-rA,.80);for(let i=0;i<=24;i++){const a=PI-i*PI/24;s.lineTo(c+rA*Math.cos(a),R+Math.max(.27,rA*Math.sin(a)));}s.lineTo(3.12,.66);s.lineTo(...P[0]);
 const hw=1.10,g=new THREE.ExtrudeGeometry(s,{depth:hw*2-.08,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:DETAIL.low?2:4,curveSegments:24,steps:DETAIL.low?6:12});
 g.rotateY(-PI/2);g.translate(hw-.04,0,0);
 const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=Math.min(1,Math.max(0,(z-1.7)/1.7)),taper=1-.10*k*Math.max(0,(y-.9)/.9);x*=taper;
  if(y>1.3)y+=.06*(1-Math.min(1,(x/hw)**2))*Math.min(1,(y-1.3)/.3);p.setXYZ(i,x,y,z);}
 g.computeVertexNormals();return g;}
function wheel(M,K,dual){const g=new THREE.Group(),w=.28,h=w/2,b=.29,face=h*.86;
 const steel=phys({color:0xc9c9c2,metalness:.55,roughness:.42}),hub=phys({color:0x4a4b46,metalness:.6,roughness:.5});
 const tire=tyreParts([[-h*.75,b],[-h,b+.035],[-h,R-.07],[-h*.85,R-.018],[-h*.57,R],[h*.57,R],[h*.85,R-.018],[h,R-.07],[h,b+.035],[h*.75,b]]);
 const n=DETAIL.low?22:34,ribs=[];for(let i=0;i<n;i++){const a=i*2*PI/n,da=PI/n*.55;for(const [s0,s1] of [[.12,.30],[.34,.47],[.53,.66],[.70,.88]])ribs.push(tire.block([[a-da,s0],[a+da,s0],[a+da,s1],[a-da,s1]],.01));}
 const tread=tire.merge(ribs);
 const offs=dual?[0,-.30]:[0];for(const o of offs){K.add(tire.carcass,M.rubber,o,0,0,g);K.add(tread,M.rubber,o,0,0,g);}
 const lathe=(p,m)=>K.add(new THREE.LatheGeometry(p.map(q=>V2(...q)),DETAIL.low?40:72).rotateZ(-PI/2),m,0,0,0,g);
 lathe([[b,-h],[b,face],[b-.01,face+.014],[b-.03,face+.01],[b-.05,face-.07],[.17,face-.10]],steel);
 const s=new THREE.Shape();s.absarc(0,0,.24,0,PI*2,false);for(let i=0;i<5;i++){const a=i*2*PI/5,p=new THREE.Path();p.absarc(.185*Math.cos(a),.185*Math.sin(a),.04,0,PI*2,true);s.holes.push(p);}
 K.add(new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:12}).rotateY(PI/2),steel,face-.095,0,0,g);
 K.cyl(.12,.13,.05,hub,face-.04,0,0,'x',40,g);K.cyl(.06,.075,.07,dual?M.iron:M.alloy,face+.0,0,0,'x',32,g);
 for(let i=0;i<10;i++){const a=i*PI/5;K.cyl(.014,.014,.03,M.alloy,face-.01,.11*Math.cos(a),.11*Math.sin(a),'x',6,g);}
 return g;}
// one dewar: straight shell, domed shoulder, neck, guard ring on three posts, valve and gauge
function dewarParts(){const body=new THREE.LatheGeometry([[0,0],[.2,0],[.225,.03],[.23,.08],[.23,1.30],[.215,1.40],[.17,1.47],[.09,1.51],[.07,1.53],[.07,1.58],[0,1.58]].map(q=>V2(...q)),DETAIL.low?20:32);
 const ring=new THREE.TorusGeometry(.16,.012,6,DETAIL.low?16:28).rotateX(PI/2).translate(0,1.68,0),post=new THREE.CylinderGeometry(.01,.01,.24,5),posts=[0,1,2].map(i=>post.clone().translate(.155*Math.cos(i*2*PI/3),1.56,.155*Math.sin(i*2*PI/3)));
 const valve=new THREE.CylinderGeometry(.025,.025,.08,8).rotateZ(PI/2).translate(.05,1.62,0),gauge=new THREE.CylinderGeometry(.03,.03,.02,12).rotateX(PI/2).translate(-.02,1.64,.05);
 return {body,fit:[ring,...posts,valve,gauge]};}
export function build(M,opts={}){const K=makeKit(M),{add,box,cyl,tube,torus,lamp,plate}=K;
 const cabM=phys({color:0xe9e8e2,metalness:.15,roughness:.36,clearcoat:.6,clearcoatRoughness:.18});
 const galv=M.galv,deck=phys({color:0xb7b9b4,metalness:.8,roughness:.38}),chrome=phys({color:0xdfe1dd,metalness:1,roughness:.12}),rub=phys({color:0x141515,roughness:.9}),black=phys({color:0x1a1b1b,roughness:.55,metalness:.3});
 const dewarM=phys({color:0xc8ccce,metalness:.88,roughness:.24});
 M.glass.color.set(0x3f4c52);M.glass.opacity=.5;
 const mat={cab:cabM,glass:M.glass};for(const [k,p] of Object.entries(cabSkin()))add(smooth(p),mat[k]);
 add(hoodGeo(),cabM);
 // windscreen, side and rear window rubber
 const ring=(f,t0,t1,y0,y1,o)=>{const P=[];for(let i=0;i<=8;i++)P.push(cabPt(y0,f,mix(t0,t1,i/8)));for(let i=8;i>=0;i--)P.push(cabPt(y1,f,mix(t0,t1,i/8)));return P.map(p=>[p[0]*(1+o/Math.max(.3,Math.abs(p[0]))*(f===0||f===4?0:1)),p[1],p[2]+(f===0?o:f===4?-o:0)]);};
 tube(ring(0,.04,.96,WIN0+.01,WIN1-.01,.014),.014,rub,{closed:true,bend:.05});tube(ring(4,.22,.78,2.13,2.49,.012),.012,rub,{closed:true,bend:.04});
 // grille: tall chrome surround with vertical bars and a plain round badge; bumper with tow receptacles
 const gz=3.45,gFront=(x,y)=>[x,y,gz+.03];
 plate([[-.62,.76,gz],[.62,.76,gz],[.64,1.46,gz-.03],[-.64,1.46,gz-.03]],.04,M.dark,{r:.05,inside:[0,1.1,2.6],out:.02});
 tube([[-.66,.74,gz+.03],[.66,.74,gz+.03],[.68,1.49,gz+.0],[-.68,1.49,gz+.0]],.035,chrome,{closed:true,bend:.08,cap:false});
 for(let i=0;i<13;i++){const x=-.56+i*.0933;tube([[x,.80,gz+.04],[x*1.02,1.43,gz+.01]],.012,chrome,{cap:true});}
 tube([[-.66,1.12,gz+.04],[.66,1.12,gz+.03]],.014,chrome,{cap:false});cyl(.07,.07,.025,chrome,0,1.36,gz+.06,'z',32);cyl(.05,.05,.01,M.dark,0,1.36,gz+.075,'z',32);
 box(2.30,.30,.24,phys({color:0xd4d4ce,metalness:.5,roughness:.35}),0,.56,3.48,.06);box(.95,.08,.03,M.dark,0,.58,3.605,.01);for(const s of [-1,1]){box(.20,.08,.03,M.dark,s*.72,.58,3.605,.01);box(.10,.10,.08,M.iron,s*.45,.40,3.55,.02);}
 // swept headlamps in the fender corners, amber side markers, roof marker lamps
 for(const s of [-1,1]){const L=new THREE.Group();L.position.set(s*.84,1.20,3.47);L.rotation.y=s*.30;K.root.add(L);
  box(.40,.19,.07,M.dark,0,0,0,.045,L);box(.36,.15,.03,M.lens,0,0,.035,.04,L);lamp(.06,s*.07,0,.05,{par:L,bezel:chrome,rings:1});box(.09,.12,.025,M.amber,-s*.14,0,.045,.02,L);
  box(.03,.06,.12,M.amber,s*1.08,1.20,2.95,.01);}
 for(const x of [-.40,-.20,0,.20,.40])box(.10,.05,.06,M.amber,x,2.88,1.10,.015);
 const steer=new THREE.Group();
 for(const s of [-1,1]){
  const side=(y,z,o=.014)=>[s*(cw(y)+o),y,z];
  tube([side(WIN0+.01,.86),side(WIN1-.03,.86),side(WIN1-.03,cf(WIN1)-.30),side(WIN0+.01,cf(WIN0)-.30)],.012,rub,{closed:true,bend:.04});
  tube([side(WIN0+.01,1.18),side(WIN1-.03,1.18)],.012,rub,{cap:false});
  tube([side(1.02,.76),side(2.70,.76),side(2.70,1.28),side(1.92,1.58),side(1.02,1.58),side(1.02,.76)],.004,rub,{bend:.05,cap:false});
  box(.035,.045,.20,black,s*(cw(1.80)+.03),1.80,.96,.015);
  // west-coast mirror on tubular arms, with a convex spot mirror below
  const zA=cf(2.0)-.06;tube([[s*1.03,2.45,zA],[s*1.30,2.45,zA+.05]],.014,chrome,{bend:.04});tube([[s*1.03,1.95,zA],[s*1.30,1.95,zA+.05]],.014,chrome,{bend:.04});
  box(.07,.44,.20,black,s*1.32,2.22,zA+.05,.03);box(.006,.40,.16,chrome,s*1.32,2.22,zA+.155,.004);cyl(.08,.08,.05,black,s*1.32,1.86,zA+.05,'z',24);
  // grab handle beside the door and two steps
  tube([[s*1.05,1.20,.76],[s*1.07,1.25,.74],[s*1.07,2.30,.74],[s*1.05,2.35,.76]],.016,chrome,{bend:.04});
  for(const y of [.48,.82])box(.24,.04,.52,galv,s*.98,y,1.20,.01);
  // inner wheel house behind the hood's arch
  add(new THREE.CylinderGeometry(ARCH,ARCH,.40,DETAIL.low?20:36,1,true,0,PI).rotateZ(PI/2).rotateX(-PI/2),black,s*.86,R,ZF).rotation.x=PI/2;
  // rear duals: black quarter fenders, mud flaps with hangers
  const rf=new THREE.CylinderGeometry(.66,.66,.66,DETAIL.low?16:30,1,true,PI*.12,PI*.76).rotateZ(PI/2);add(rf,black,s*.86,R,ZR);
  box(.62,.62,.018,rub,s*.86,.42,ZR-.74,.006);tube([[s*.60,.78,ZR-.74],[s*1.14,.78,ZR-.74]],.016,chrome,{cap:true});
  // frame rails, springs
  box(.09,.27,8.0,black,s*.43,.86,-.62,.012);
  for(const c of [ZF,ZR])for(let i=0;i<5;i++)tube([[s*.43,.74-i*.02,c-.62],[s*.43,.55-i*.02,c],[s*.43,.74-i*.02,c+.62]],.014,M.iron,{bend:.25,cap:false});
 }
 // fuel tank under the left door, battery box and air tanks on the right
 cyl(.30,.30,1.05,deck,.86,.62,1.18,'z',40);for(const z of [.80,1.56])torus(.302,.012,black,.86,.62,z,'z',undefined,40);cyl(.06,.06,.06,chrome,.86,.95,1.40,'y',20);
 box(.55,.45,.62,black,-.86,.64,1.18,.04);cyl(.14,.14,.95,deck,-.70,.80,-.70,'z',28);
 // the stake-side deck: aluminium floor, galvanised stakes and rails, mesh headboard
 const DZ1=.52,DZ0=-4.55,dl=DZ1-DZ0,dc=(DZ1+DZ0)/2,HW=1.19,FY=1.30;
 box(2.38,.10,dl,deck,0,FY-.05,dc,.015);for(let i=0;i<=10;i++)box(2.34,.08,.08,black,0,FY-.14,DZ1-.1-i*(dl-.2)/10,.01);box(.14,.16,dl,black,.48,FY-.18,dc,.01);box(.14,.16,dl,black,-.48,FY-.18,dc,.01);
 for(const s of [-1,1]){box(.08,.12,dl+.04,galv,s*HW,FY-.02,dc,.015);
  for(let i=0;i<=9;i++){const z=DZ1-.04-i*(dl-.08)/9;box(.06,1.20,.06,galv,s*HW,FY+.60,z,.012);}
  for(const y of [1.62,1.94,2.26])box(.045,.05,dl,galv,s*(HW+.01),y,dc,.012);box(.07,.07,dl+.04,galv,s*HW,2.50,dc,.015);}
 // headboard: tall frame with mesh, reaching the sheet's 3.30 m overall height
 const mesh=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#d8dad4';g.lineWidth=3;for(let i=-w;i<w*2;i+=20){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i,h);g.lineTo(i+h,0);g.stroke();}},{repeat:[5,4]});
 const meshM=new THREE.MeshStandardMaterial({map:mesh,transparent:true,alphaTest:.3,metalness:.7,roughness:.4,side:THREE.DoubleSide});
 add(new THREE.PlaneGeometry(2.30,1.95),meshM,0,FY+1.0,DZ1+.03);
 tube([[-1.19,FY,DZ1+.03],[-1.19,3.28,DZ1+.03],[1.19,3.28,DZ1+.03],[1.19,FY,DZ1+.03]],.035,galv,{bend:.06});for(const x of [-.40,.40])tube([[x,FY,DZ1+.03],[x,3.28,DZ1+.03]],.022,galv,{cap:false});tube([[-1.19,2.30,DZ1+.03],[1.19,2.30,DZ1+.03]],.022,galv,{cap:false});
 // rear gate: two swinging frames with rails, and a step ladder down from the deck on the right
 for(const s of [-1,1]){tube([[s*.03,FY+.02,DZ0-.03],[s*.03,2.50,DZ0-.03],[s*1.17,2.50,DZ0-.03],[s*1.17,FY+.02,DZ0-.03]],.026,galv,{bend:.04});for(const y of [1.62,1.94,2.26])tube([[s*.05,y,DZ0-.03],[s*1.15,y,DZ0-.03]],.018,galv,{cap:false});}
 for(const s of [-1,1])tube([[-.95,.30,DZ0-.12],[-.95,FY-.1,DZ0-.04]].map(p=>[p[0]+(s>0?.42:0),p[1],p[2]]),.022,galv,{cap:false});for(let i=0;i<4;i++){const y=.36+i*.25;box(.44,.03,.10,galv,-.74,y,DZ0-.12+i*.02,.008);}
 // rear crossmember with lamps and a hitch receptacle
 box(2.20,.16,.16,black,0,.88,DZ0-.04,.02);for(const s of [-1,1]){box(.20,.10,.05,M.red,s*.86,.88,DZ0-.13,.02);box(.10,.08,.045,M.amber,s*.62,.88,DZ0-.13,.012);}box(.16,.16,.20,M.iron,0,.70,DZ0-.10,.02);
 // underbed utility locker between the axles (right side, as on the sheet's side elevation)
 box(.62,.50,1.30,galv,-.86,.92,-.55,.03);box(.004,.40,.56,M.iron,-1.17,.94,-.22,.002);box(.004,.40,.56,M.iron,-1.17,.94,-.88,.002);for(const z of [-.22,-.88])box(.03,.05,.10,chrome,-1.18,1.06,z,.01);
 // 32 dewars in four rows (plan view): a group of three behind the headboard, a gap, then five
 const _g1=K.mark();
 const D=dewarParts(),list=[];for(const x of [-.88,-.40,.40,.88]){for(const z of [.18,-.32,-.82])list.push([x,z]);for(let i=0;i<5;i++)list.push([x,-1.70-i*.56]);}
 const cargo=opts.detachableCargo?new THREE.Group():K.root;if(opts.detachableCargo){cargo.name='detach:gas cylinders';K.root.add(cargo);}
 const im=(g,m,tint=false)=>{const e=new THREE.InstancedMesh(g,m,list.length),q=new THREE.Matrix4(),c=new THREE.Color();list.forEach(([x,z],i)=>{q.makeRotationY(i*1.7).scale(new THREE.Vector3(.95+(i%3)*.025,.84+(i%5)*.04,.95+(i%3)*.025)).setPosition(x,FY,z);e.setMatrixAt(i,q);if(tint)e.setColorAt(i,c.set([0xffffff,0xc8d6db,0xdaccc0,0xaab6b6][i%4]));});e.castShadow=true;e.receiveShadow=true;cargo.add(e);};
 im(D.body,dewarM,true);for(const g of D.fit)im(g,chrome);
 // Legible individual cylinder warning labels, repeated on opposite sides.
 const labelTex=canvasTex(1024,256,(g,w,h)=>{g.fillStyle='#e2dbcb';g.fillRect(0,0,w,h);for(let i=0;i<2;i++){const x=i*w/2;g.fillStyle='#b72d23';g.fillRect(x+8,8,w/2-16,h-16);g.strokeStyle='#f5e8cc';g.lineWidth=4;g.strokeRect(x+15,15,w/2-30,h-30);g.fillStyle='#fff6db';g.textAlign='center';g.font='bold 54px Arial';g.fillText('FLAMMABLE',x+w/4,81);g.font='bold 64px Arial';g.fillText('GAS',x+w/4,151);g.font='bold 30px Arial';g.fillText('WARNING • 2',x+w/4,211);}});
 im(new THREE.CylinderGeometry(.2315,.2315,.26,32,1,true).translate(0,1.06,0),new THREE.MeshStandardMaterial({map:labelTex,roughness:.8}));
 // Distinct valve fittings and brushed-metal finish, preserving the approved silver cargo.
 dewarM.roughness=.38; dewarM.metalness=.78;
 K.detach(_g1,'gas cylinders');
 // restraint bars across the dewars
 for(const s of [-1,1])for(const y of [FY+.55,FY+1.15])tube([[s*.64,y,.40],[s*.64,y,-4.40]],.018,galv,{cap:true});
 // class 2 flammable-gas placards, as a hazardous-materials transporter carries them (sheet: "hazardous materials flatbed transporter")
 const placard=(g,w,h)=>{g.clearRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.rotate(PI/4);const d=w*.68;g.fillStyle='#d52a1e';g.fillRect(-d/2,-d/2,d,d);g.strokeStyle='#fff';g.lineWidth=w*.025;g.strokeRect(-d/2+w*.03,-d/2+w*.03,d-w*.06,d-w*.06);g.restore();
  g.fillStyle='#fff';g.beginPath();g.moveTo(w*.5,h*.16);g.bezierCurveTo(w*.62,h*.28,w*.60,h*.36,w*.56,h*.42);g.bezierCurveTo(w*.62,h*.38,w*.64,h*.33,w*.63,h*.29);g.bezierCurveTo(w*.70,h*.40,w*.62,h*.50,w*.5,h*.50);g.bezierCurveTo(w*.38,h*.50,w*.33,h*.40,w*.40,h*.30);g.bezierCurveTo(w*.42,h*.36,w*.45,h*.38,w*.47,h*.40);g.bezierCurveTo(w*.42,h*.30,w*.46,h*.22,w*.5,h*.16);g.fill();
  g.fillRect(w*.33,h*.53,w*.34,h*.012);g.font=`bold ${h*.09}px Arial`;g.textAlign='center';g.fillText('FLAMMABLE GAS',w/2,h*.64);g.font=`bold ${h*.13}px Arial`;g.fillText('2',w/2,h*.83);};
 for(const s of [-1,1])K.label(.30,.30,placard,s*(HW+.045),1.95,-2.20,{ry:s*PI/2});
 K.label(.30,.30,placard,.60,1.95,DZ0-.07,{ry:PI});K.label(.25,.25,placard,.72,.56,3.612,{});
 // axles, driveshaft, differential
 cyl(.07,.07,1.80,M.iron,0,R,ZF,'x',24);cyl(.09,.09,1.62,M.iron,0,R,ZR,'x',24);box(.40,.36,.46,M.iron,0,R,ZR,.08);cyl(.05,.05,4.0,M.iron,0,.62,0,'z',16);
 // cab interior: two buckets, dash with gauges, left-hand-drive wheel
 const seat=phys({color:0x2c2d2e,roughness:.85}),dash=phys({color:0x2b2c2d,roughness:.7});
 for(const x of [.50,-.50]){box(.52,.14,.50,seat,x,1.48,1.00,.06);box(.52,.70,.14,seat,x,1.85,.80,.07);}box(2.00,.30,.40,dash,0,1.80,1.48,.08);
 const gauge=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.strokeStyle='#eee';g.lineWidth=2;for(let i=0;i<27;i++){const a=.75*PI+i*1.5*PI/26;g.beginPath();g.moveTo(64+44*Math.cos(a),64+44*Math.sin(a));g.lineTo(64+54*Math.cos(a),64+54*Math.sin(a));g.stroke();}g.strokeStyle='#e44';g.lineWidth=3;g.beginPath();g.moveTo(64,64);g.lineTo(30,48);g.stroke();});
 const gm=new THREE.MeshStandardMaterial({map:gauge});for(const x of [.38,.62])add(new THREE.CircleGeometry(.065,32),gm,x,1.86,1.275).rotation.y=PI;
 steer.position.set(.50,1.86,1.22);steer.rotation.x=1.0;K.root.add(steer);torus(.21,.018,M.black,0,0,0,'z',steer,64);cyl(.06,.06,.05,M.black,0,0,0,'z',32,steer);for(let i=0;i<3;i++){const a=i*2*PI/3+PI/2;box(.16,.03,.015,M.black,.12*Math.cos(a),.12*Math.sin(a),0,.006,steer).rotation.z=a;}
 const wheels=[];for(const [z,front,track] of [[ZF,true,2.02],[ZR,false,1.86]]){const w=wheel(M,K,!front);for(const s of [-1,1]){const n=w.clone();n.position.set(s*track/2,R,z);if(s<0)n.rotation.y=PI;K.root.add(n);wheels.push({node:n,of:w,front,r:R});}}
 return {root:K.root,wheels,steer,cockpit:{eye:[.50,2.25,.92],look:[.50,2.05,5],fov:70},name:'Gas Cylinder Delivery Truck',sub:'From your spec sheet · provisional dimensions and colours',length:ZFRONT-ZTAIL,height:3.30,centre:1.65,road:false};
}
