// VEH_Porsche962C_White_01 — owner screenshot-derived NEW candidate.
// Specific chassis not established; 4.8 x 2.0 x 1.08 m nominal envelope, 2.77 m nominal wheelbase.
// Reuses C9/917K shared loft, tyre and component toolkit; no edits to donors or physics.
import * as THREE from 'three';
import {V2,PI,phys,makeKit,tyreParts,sidewallText,curve,arc2,loft,DETAIL} from './kit.js';
const ZF=1.51,ZR=-1.26,N=2.37,T=-2.38,RF=.315,RR=.353,XF=.817,XR=.774;
const W=curve([[T,.91],[-2.05,.96],[-1.26,.99],[-.72,.96],[0,.94],[.75,.94],[ZF,.99],[1.88,.975],[2.18,.91],[N,.84]]);
const B=curve([[T,.63],[-2.03,.56],[-1.75,.15],[-1.55,.085],[1.8,.085],[N,.12]]);
const F=curve([[T,.76],[-2.04,.74],[-1.26,.80],[-.75,.69],[.35,.62],[.92,.68],[ZF,.735],[1.78,.69],[2.03,.50],[2.22,.34],[N,.22]]);
const D=curve([[T,.73],[-1.5,.71],[-.7,.65],[.4,.60],[.94,.57],[1.51,.47],[1.95,.31],[N,.20]]);
const H=curve([[T,.73],[-1.45,.76],[-.88,.86],[-.40,1.015],[.02,1.065],[.38,1.04],[.58,.965],[.91,.73],[1.12,.565],[1.51,.48],[N,.20]]);
const C=curve([[T,.29],[-1.35,.28],[-.75,.43],[-.4,.53],[.25,.54],[.65,.46],[1.02,.38],[1.30,.30],[N,.19]]);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),run=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const arch=z=>{let y=0;for(const [a,r,h] of [[ZF,.347,RF],[ZR,.391,RR]]){const d=Math.abs(z-a);if(d<r)y=Math.max(y,h+Math.sqrt(r*r-d*d));}return y;};
const lampF=z=>clamp((z-1.76)/.12,0,1)*clamp((2.31-z)/.10,0,1);
const doorZ=z=>z>-.34&&z<.76;
function section(z){
 const w=W(z),b=Math.max(B(z),arch(z)),f=Math.max(F(z),b+.025),d=D(z),h=Math.max(H(z),d),c=Math.min(C(z),w-.22), rise=h-d;
 const p0=[w-.018,b],p1=[w,Math.max(b+.012,f-.085)],p2=[w-.035,f],p3=[w-.115,f-.004],
 p4=[Math.max(c+.07,w-.37),Math.min(f,d+.035)],p5=[c,d],p6=[c*.84,d+rise*.68],p7=[c*.45,d+rise*.96],p8=[0,h];
 const a=(id,n,p,q,k=[(p[0]+q[0])/2,(p[1]+q[1])/2])=>arc2(id,DETAIL.low?Math.max(2,Math.ceil(n/2)):n,p,k,q);
 const led=a('lamp',12,p3,p4);for(let i=0;i<led.pts.length;i++){const s=i/(led.pts.length-1);led.pts[i][1]-=.075*lampF(z)*Math.sin(PI*s);}
 return [a('low',6,p0,p1,[w+.001,(p0[1]+p1[1])/2]),a('up',6,p1,p2,[w,p2[1]]),a('sh',5,p2,p3,[w-.07,f+.008]),led,a('deck',8,p4,p5),a('side',10,p5,p6,[p5[0]+.008,d+rise*.4]),a('roofo',8,p6,p7),a('roofc',8,p7,p8,[p7[0]*.4,h+.006])];
}
function skin(){
 const zs=[N,T];for(const z of [-.34,.38,.76,1.12,1.76,2.31])zs.push(z-.001,z+.001);
 for(let z=T;z<N;z+=DETAIL.low?.045:.022)zs.push(z);
 for(const [c,a] of [[ZF,.347],[ZR,.391]])for(let i=0;i<=32;i++)zs.push(c-a*Math.cos(i*PI/32));
 return loft({section,yb:B,zs,front:.025,rear:.012,wellX:.53,pick:(id,z,y,x)=>{
  if(id==='lamp'&&z>1.76&&z<2.31)return 'lamp';
  const g=(z>.38&&z<1.12&&['side','roofo','roofc'].includes(id))||(z>-.34&&z<.38&&id==='side'&&y>.77);
  const door=doorZ(z)&&['low','up','sh','deck','side','roofo'].includes(id)&&!(z>.38&&['side','roofo'].includes(id));
  return door?(g?'doorGlass':'doorPaint'):(g?'glass':'paint');
 }});
}
function split(g,sign,pivot){
 const src=g.index?g.toNonIndexed():g,p=src.attributes.position,n=src.attributes.normal,ps=[],ns=[];
 for(let i=0;i<p.count;i+=3){if((p.getX(i)+p.getX(i+1)+p.getX(i+2))*sign<0)continue;for(let j=0;j<3;j++){const k=i+j;ps.push(p.getX(k)-pivot[0],p.getY(k)-pivot[1],p.getZ(k)-pivot[2]);if(n)ns.push(n.getX(k),n.getY(k),n.getZ(k));}}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));if(n)out.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));else out.computeVertexNormals();if(src!==g)src.dispose();return out;
}
function wheel(K,M,r,width,mag,red,rubber){
 const g=new THREE.Group(),h=width/2,R=r-.09,face=h*.88;
 const t=tyreParts([[-h*.74,R],[-h*.94,R+.016],[-h,r-.035],[-h*.87,r-.009],[-h*.58,r],[h*.58,r],[h*.87,r-.009],[h,r-.035],[h*.94,R+.016],[h*.74,R]]);
 K.add(t.carcass,rubber,0,0,0,g);
 const lathe=(p,m)=>K.add(new THREE.LatheGeometry(p.map(a=>V2(...a)),DETAIL.low?36:64).rotateZ(-PI/2),m,0,0,0,g);
 lathe([[R+.009,-h*.77],[R+.009,face],[R-.006,face+.004],[R-.019,face-.024],[R-.027,face-.085]],mag);
 K.cyl(R*.78,R*.78,.015,M.alloy,face-.075,0,0,'x',DETAIL.low?24:40,g);
 const sh=new THREE.Shape();sh.moveTo(-.032,.038);sh.lineTo(-.035,R-.019);sh.lineTo(.034,R-.019);sh.lineTo(.032,.038);sh.closePath();
 for(let i=0;i<5;i++)K.add(new THREE.ExtrudeGeometry(sh,{depth:.023,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:1}).rotateZ(i*PI*2/5).rotateY(PI/2),mag,face-.041,0,0,g);
 K.cyl(.062,.065,.045,mag,face-.025,0,0,'x',24,g);K.cyl(.035,.036,.035,M.alloy,face+.006,0,0,'x',8,g);
 K.box(.011,.046,.008,red,face+.027,0,0,.001,g).rotation.x=.65;
 sidewallText(K,g,r-.072,r-.009,h*.96,[['AVON',25]],'#d0cfca',.70);
 return g;
}
export function build(M){
 const K=makeKit(M),{root,add,box,cyl,tube,torus}=K;
 const white=phys({color:0xf5f5f0,metalness:.035,roughness:.23,clearcoat:1,clearcoatRoughness:.08});
 const carbon=phys({color:0x111416,roughness:.68,metalness:.08}),mag=phys({color:0x45515c,metalness:.76,roughness:.31}),red=phys({color:0xc22124,roughness:.58}),rubber=phys({color:0x18191a,roughness:.84});
 const glass=phys({color:0x24313a,metalness:0,roughness:.065,clearcoat:.9,transparent:true,opacity:.40,depthWrite:false});
 const cloth=phys({color:0x17191a,roughness:.96}),alu=phys({color:0xb8babd,metalness:.83,roughness:.36});
 const S=skin(),doors=[];for(const [k,m] of [['paint',white],['cap',white],['under',carbon],['lamp',carbon],['glass',glass]])if(S.geo[k])add(S.geo[k],m).castShadow=k!=='glass';
 for(const sd of [-1,1]){const p=[sd*.23,1.015,.18],g=new THREE.Group();g.name='door:'+sd;g.position.set(...p);root.add(g);doors.push(g);for(const [k,m] of [['doorPaint',white],['doorGlass',glass]])if(S.geo[k])add(split(S.geo[k],sd,p),m,0,0,0,g).castShadow=k!=='doorGlass';}
 for(const k of ['doorPaint','doorGlass'])S.geo[k]?.dispose();
 const line=(p,r=.0025,m=carbon,par=root)=>tube(p,r,m,{bend:.006,cap:false,par});
 const top=(x,z,o=.004)=>[x,S.topY(z,x)+o,z];
 const side=(sd,z,y,o=.004)=>[sd*(S.sideX(z,y)+o),y,z];
 const label=(w,h,txt,x,y,z,opt={})=>K.label(w,h,(g,W,H)=>{g.fillStyle=opt.bg||'#f5f5f0';g.fillRect(0,0,W,H);g.fillStyle=opt.fg||'#161719';g.font='bold '+Math.floor(H*.78)+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2,W*.96);},x,y,z,opt);
 // Front wing lamp recesses, round reflectors, lower brake ducts and splitter.
 box(1.86,.018,.20,white,0,.081,2.30,.006);
 for(const sd of [-1,1]){
  for(const dx of [-.070,.070]){const x=sd*.72+dx,z=2.12;const l=K.lamp(.061,x,S.topY(z,x)+.013,z,{rings:2});l.rotation.x=-.67;}
  box(.22,.095,.035,carbon,sd*.70,.151,2.37,.012);
  box(.024,.044,.065,M.amber,sd*.952,.38,.91,.004);
  // Side shut lines, duct mesh, bare alloy exhaust access panel and flange.
  for(const z of [-.75,.82])line(run(.15,.54,12).map(y=>side(sd,z,y)));
  const z=-.84,y=.60,x=sd*(S.sideX(z,y)+.006);
  const panel=box(.025,.198,.29,alu,x,y,z,.014);box(.027,.158,.247,carbon,x+sd*.014,y,z,.011);
  for(let i=0;i<(DETAIL.low?6:11);i++){const dz=-.105+i*.21/((DETAIL.low?6:11)-1);box(.009,.145,.0025,alu,x+sd*.032,y,z+dz,.001);}
  const ex=sd*(S.sideX(-.85,.31)+.006);box(.026,.27,.33,alu,ex,.29,-.82,.006);cyl(.066,.066,.023,carbon,ex+sd*.022,.32,-.84,'x',28);torus(.065,.006,M.iron,ex+sd*.035,.32,-.84,'x',root,24);
  for(const q of [[-.95,.18],[-.69,.18],[-.95,.39],[-.69,.39]])cyl(.004,.004,.006,M.chrome,ex+sd*.021,q[1],q[0],'x',8);
  const cap=top(sd*.36,-.51,.009);const fuel=cyl(.064,.064,.014,alu,...cap,'y',32);torus(.05,.004,M.chrome,cap[0],cap[1]+.009,cap[2],'y',root,24);
  for(let i=0;i<6;i++)cyl(.004,.004,.008,M.iron,cap[0]+.053*Math.cos(i*PI/3),cap[1]+.01,cap[2]+.053*Math.sin(i*PI/3),'y',8);
  const mx=sd*.61,my=.91,mz=.56;tube([[sd*.51,.83,.58],[mx,my,mz]],.011,carbon);box(.13,.07,.085,carbon,mx,my,mz,.014);add(new THREE.PlaneGeometry(.105,.048).rotateY(PI),M.chrome,mx,my,mz-.044);
 }
 // Screen header lettering mapped onto curved body surface.
 const header=label(.68,.078,'PORSCHE',0,1.024,.40,{px:512,rx:-.87});
 line([top(-.06,1.02,.018),top(.08,.83,.023),top(.19,.62,.018)],.007);
 cyl(.0025,.004,.31,carbon,.07,1.22,-.20,'y',8);
 // White rear wing: tall swept endplates and a separate aerofoil with triangular struts.
 const tailShape=new THREE.Shape();tailShape.moveTo(-2.38,.72);tailShape.lineTo(-2.38,1.075);tailShape.lineTo(-1.94,1.075);tailShape.quadraticCurveTo(-1.61,.94,-1.31,.79);tailShape.lineTo(-1.58,.59);tailShape.closePath();
 for(const sd of [-1,1]){
  add(new THREE.ExtrudeGeometry(tailShape,{depth:.022,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1}).rotateY(-PI/2),white,sd*.974+.011,0,0);
  tube([[sd*.44,.73,-2.22],[sd*.35,1.035,-2.17],[sd*.25,.73,-1.97]],.013,alu);
  box(.13,.065,.038,M.red,sd*.78,.669,-2.39,.005);box(.046,.065,.039,M.amber,sd*.87,.669,-2.39,.004);
 }
 const airfoil=new THREE.Shape();airfoil.moveTo(-2.36,1.049);airfoil.quadraticCurveTo(-2.15,1.085,-1.93,1.059);airfoil.quadraticCurveTo(-2.14,1.012,-2.36,1.049);
 add(new THREE.ExtrudeGeometry(airfoil,{depth:1.91,bevelEnabled:false,curveSegments:18}).rotateY(-PI/2),white,.955,0,0);
 // Open rear subframe and diffuser; a real negative-space frame, not a flat solid tail panel.
 box(1.54,.038,.58,carbon,0,.19,-2.12,.008).rotation.x=.12;
 box(1.53,.045,.035,alu,0,.59,-2.39,.006);box(1.53,.04,.035,carbon,0,.27,-2.39,.005);
 for(const sd of [-1,1]){
  box(.036,.37,.04,carbon,sd*.76,.43,-2.39,.003);
  for(const x of [.21,.53,.73])box(.017,.23,.48,carbon,sd*x,.17,-2.15,.002);
  tube([[sd*.74,.59,-2.39],[sd*.19,.29,-2.33]],.018,alu);tube([[sd*.74,.29,-2.39],[sd*.19,.57,-2.33]],.014,carbon);
 }
 box(.32,.23,.47,alu,0,.37,-2.09,.03);torus(.038,.009,red,0,.37,-2.415,'z',root,24);
 box(.10,.052,.024,M.red,0,.613,-2.41,.003);
 // Right hand drive, exposed aluminium tub, black suede MOMO wheel and red harness.
 const DX=-.27;
 box(1.15,.035,1.24,alu,0,.16,.20,.006);box(1.16,.52,.03,carbon,0,.44,-.48,.008);
 for(const sd of [-1,1]){box(.10,.24,1.10,alu,sd*.56,.30,.06,.012);tube([[sd*.55,.22,-.42],[sd*.42,.94,-.36],[sd*.34,.97,.19],[sd*.48,.66,.74]],.017,carbon);}
 box(.40,.075,.44,cloth,DX,.235,-.08,.028);const seat=new THREE.Group();seat.position.set(DX,.47,-.34);seat.rotation.x=-.35;root.add(seat);
 box(.39,.48,.09,cloth,0,0,0,.035,seat);
 for(const s of [-1,1]){box(.065,.43,.15,cloth,s*.18,-.025,.04,.025,seat);box(.047,.38,.012,red,s*.075,.03,.054,.003,seat);box(.047,.014,.24,red,DX+s*.09,.278,-.06,.003);}
 box(.056,.025,.065,alu,DX,.286,.04,.008);
 box(1.03,.16,.12,carbon,0,.59,.63,.022);
 const dialM=phys({color:0x172019,roughness:.7});for(const [x,r] of [[DX-.13,.035],[DX+.15,.046],[.13,.035],[.32,.034]]){cyl(r,r,.012,dialM,x,.61,.56,'z',24);torus(r,.002,alu,x,.61,.551,'z',root,24);for(let i=0;i<8;i++){const a=i*PI/4;box(.003,.007,.003,white,x+Math.sin(a)*r*.76,.61+Math.cos(a)*r*.76,.545,.001).rotation.z=-a;}}
 for(const x of [-.28,.03]){box(.105,.04,.008,carbon,x,.625,.545,.003);box(.087,.019,.008,phys({color:0x63852b,emissive:0x3e6e11,emissiveIntensity:.35}),x,.628,.539,.001);}
 box(.12,.055,.016,phys({color:0x236fbd,roughness:.5}),.26,.637,.545,.004);box(.081,.032,.01,carbon,.26,.637,.535,.003);
 for(let i=0;i<7;i++)cyl(.008,.008,.015,i%3===0?M.red:M.chrome,.02+i*.068,.554,.55,'z',10);
 const steer=new THREE.Group();steer.position.set(DX,.61,.365);steer.rotation.x=.22;root.add(steer);
 torus(.139,.019,cloth,0,0,0,'z',steer,DETAIL.low?32:64);
 for(const a of [PI*1.5,.04,PI-.04]){const g=new THREE.Group();g.rotation.z=a;steer.add(g);box(.12,.040,.008,carbon,.07,0,0,.003,g);}
 box(.10,.084,.018,carbon,0,0,0,.006,steer);
 for(let i=0;i<6;i++)cyl(.005,.005,.006,alu,.033*Math.cos(i*PI/3),.033*Math.sin(i*PI/3),-.012,'z',10,steer);
 label(.043,.014,'momo',0,-.074,-.012,{fg:'#d9c554',bg:'#111213',px:128,ry:PI,par:steer});
 const gx=-.49;box(.12,.09,.22,alu,gx,.32,.13,.012);tube([[gx,.34,.13],[gx,.52,.21]],.012,alu);box(.045,.055,.048,cloth,gx,.53,.21,.015);
 cyl(.069,.069,.29,phys({color:0xbd201d,roughness:.4,metalness:.2}),.28,.245,-.02,'z',24);for(const z of [-.10,.07])torus(.071,.005,alu,.28,.245,z,'z',root,24);
 for(const x of [DX-.065,DX+.065])box(.047,.095,.018,alu,x,.26,.73,.004).rotation.x=-.3;
 const wf=wheel(K,M,RF,.30,mag,red,rubber),wr=wheel(K,M,RR,.405,mag,red,rubber),wheels=[];
 for(const sd of [-1,1])for(const [z,g,r,x] of [[ZF,wf,RF,XF],[ZR,wr,RR,XR]]){const node=g.clone();node.position.set(sd*x,r,z);if(sd<0)node.rotation.y=PI;root.add(node);wheels.push({node,of:g,front:z===ZF,r});}
 root.name='VEH_Porsche962C_White_01';
 return {root,wheels,steer,doors,setDoors(open){doors.forEach((g,i)=>g.rotation.z=(i===0?-1:1)*(open?1.13:0));},cockpit:{eye:[DX,.86,-.12],look:[DX,.65,2],fov:76},name:'Porsche 962C — Pure White',sub:'Group C · reference candidate',length:4.8,height:1.08,centre:.48,road:true};
}
