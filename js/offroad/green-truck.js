// Green/silver vintage box transport, from the approved JMD 728 front three-quarter concept.
// Source engineering sheet inaccessible: dimensions and hidden rear/interior are provisional,
// NOT claimed historical Pegaso dimensions. +z forward, metres, y=0 ground.
import * as THREE from 'three';
import {PI,V2,phys,makeKit,curve,arc2,loft,tyreParts,canvasTex,DETAIL} from './kit.js';
const ZF=1.88,ZR=-2.06,R=.515,ARCH=.62, WHEELBASE=ZF-ZR;
const cw=curve([[.58,.92],[.70,1.045],[1.02,1.095],[1.43,1.115],[1.67,1.10],[1.78,1.09],[2.30,1.055],[2.43,1.04],[2.53,.98],[2.61,.82],[2.65,.48],[2.66,.018]]);
const cf=curve([[.58,2.98],[.8,3.115],[1.20,3.16],[1.59,3.16],[1.74,3.12],[2.31,2.98],[2.43,2.95],[2.54,2.83],[2.62,2.63],[2.66,2.12]]);
const cr=curve([[.58,.80],[1.1,.76],[1.75,.76],[2.3,.82],[2.43,.86],[2.54,.98],[2.62,1.24],[2.66,2.10]]);
const arch=(z,c)=>Math.abs(z-c)<ARCH?R+Math.sqrt(ARCH*ARCH-(z-c)**2):0;
const mix=(a,b,t)=>a+(b-a)*t;
// Cab rings have four curved corner runs and four gently crowned straight faces.
// Window cutouts are explicit material islands on the same smooth shell, not rectangular stickers.
function cabPt(y,face,t){const w=cw(y),f=cf(y),r=cr(y),q=Math.min(.22,w*.27,(f-r)*.22),a=w-q;let x,z;
 if(face===0){x=mix(-a,a,t);z=f+.040*(1-(x/Math.max(.001,a))**2);}
 if(face===1){const v=t*PI/2;x=a+q*Math.sin(v);z=f-q+q*Math.cos(v);}
 if(face===2){x=w+.012*Math.sin(PI*t);z=mix(f-q,r+q,t);}
 if(face===3){const v=t*PI/2;x=a+q*Math.cos(v);z=r+q-q*Math.sin(v);}
 if(face===4){x=mix(a,-a,t);z=r;}
 if(face===5){const v=t*PI/2;x=-a-q*Math.sin(v);z=r+q-q*Math.cos(v);}
 if(face===6){x=-w-.012*Math.sin(PI*t);z=mix(r+q,f-q,t);}
 if(face===7){const v=t*PI/2;x=-a-q*Math.cos(v);z=f-q+q*Math.sin(v);}
 const cut=(face===2||face===6)?arch(z,ZF):0;
 // open the lower side into the front wheelwell, blending out above the arch.
 const yy=y+(Math.max(0,cut-.58))*Math.max(0,(1.28-y)/.70);
 return [x,yy,z];}
function cabSkin(){const bands=[.58,.66,.74,1.00,1.20,1.40,1.56,1.68,1.735,1.77,1.80,1.84,2.27,2.31,2.35,2.39,2.43,2.49,2.54,2.60,2.64,2.66],ys=[];
 for(let i=0;i<bands.length-1;i++){const a=bands[i],b=bands[i+1],n=Math.max(1,Math.ceil((b-a)/(DETAIL.low?.045:.026)));for(let j=0;j<n;j++)ys.push(mix(a,b,j/n));}ys.push(bands.at(-1));
 const tt=[0,.025,.04,.08,.12,.15,.24,.48,.49,.51,.52,.76,.85,.88,.92,.96,.975,1];
 for(let i=1;i<(DETAIL.low?24:40);i++)tt.push(i/(DETAIL.low?24:40));
 const ts=[...new Set(tt)].sort((a,b)=>a-b),L={};const tri=(k,...p)=>(L[k]||=[]).push(...p.flat());
 for(let j=0;j<ys.length-1;j++)for(let f=0;f<8;f++)for(let i=0;i<ts.length-1;i++){
  const y=(ys[j]+ys[j+1])/2,t=(ts[i]+ts[i+1])/2,edge=y<1.84||y>2.27,round=edge?.08:.04;
  const front=f===0&&t>round&&t<1-round&&(t<.48||t>.52),side=(f===2||f===6)&&t>.10&&t<.90;
  const glass=y>1.80&&y<2.35&&(front||side);const k=glass?'glass':y>1.735?'silver':'green';
  const a=cabPt(ys[j],f,ts[i]),b=cabPt(ys[j],f,ts[i+1]),c=cabPt(ys[j+1],f,ts[i+1]),d=cabPt(ys[j+1],f,ts[i]);tri(k,a,b,c);tri(k,a,c,d);
 }
 const y=ys.at(-1);for(let f=0;f<8;f++)for(let i=0;i<ts.length-1;i++)tri('silver',cabPt(y,f,ts[i]),cabPt(y,f,ts[i+1]),[0,y,(cf(y)+cr(y))/2]);return L;}
const BZ0=-3.49,BZ1=2.99;
const bw=curve([[BZ0,1.105],[-3.32,1.16],[-2.06,1.18],[.8,1.18],[1.4,1.17],[2.65,1.17],[BZ1,1.08]]);
const bb=curve([[BZ0,.68],[-3.3,.65],[.94,.65],[1.09,.76],[1.16,2.80],[1.32,2.80],[BZ1,2.80]]);
const bh=curve([[BZ0,3.44],[-3.25,3.59],[-1.4,3.61],[1.6,3.63],[2.65,3.62],[BZ1,3.48]]);
function cargoSection(z){const w=bw(z),b=Math.max(bb(z),arch(z,ZR)),h=bh(z),s0=Math.max(b+.02,2.02),s1=Math.max(s0+.015,2.42),rt=h-.22;
 // Overcab section begins above the belt, so keep all strip heights monotone.
 const p=[[w-.035,b],[w,b+.035],[w,Math.min(s0,rt-.045)],[w,Math.min(s1,rt-.025)],[w,rt],[w-.065,h-.075],[w-.25,h-.018],[0,h]];
 const ids=['lip','lower','band','upper','crown','roof','top'];return ids.map((id,i)=>{const a=p[i],c=p[i+1],m=[(a[0]+c[0])/2,(a[1]+c[1])/2];if(i===4)m[0]+= .025;if(i===5)m[1]+=.025;return arc2(id,DETAIL.low?5:9,a,m,c);});}
function cargoSkin(){const zs=[BZ0,BZ1,.94,1.09,1.16,1.32];for(let z=BZ0;z<BZ1;z+=DETAIL.low?.075:.045)zs.push(z);for(let i=0;i<=36;i++)zs.push(ZR-ARCH*Math.cos(i*PI/36));return loft({section:cargoSection,yb:bb,zs,pick:(id,z)=>['crown','roof','top'].includes(id)?'silver':id==='band'&&z<1.09?'stripe':'green',wellX:.68,front:.065,rear:.065});}
// Procedural light oxidation. Explicit UVs on both sculpted shells, no solid uniform toy finish.
function weather(){return canvasTex(512,512,(g,w,h)=>{g.fillStyle='#eeeae1';g.fillRect(0,0,w,h);let s=73;const rnd=()=>((s=(s*16807)%2147483647)/2147483647);for(let i=0;i<1000;i++){const x=rnd()*w,y=rnd()*h,r=rnd()*14+1;g.fillStyle=`rgba(74,65,38,${.012+rnd()*.055})`;g.beginPath();g.ellipse(x,y,r,r*(.5+rnd()),0,0,PI*2);g.fill();}for(let i=0;i<180;i++){let x=rnd()*w,y=rnd()*h;g.fillStyle='rgba(91,64,36,.18)';g.fillRect(x,y,1+rnd()*2,2+rnd()*7);}},{repeat:[2,2]});}
function uv(g){const p=g.attributes.position,n=g.attributes.normal,A=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);A.push(Math.abs(n.getZ(i))>.65?x*.6:z*.44,Math.abs(n.getY(i))>.7?z*.35:y*.65);}g.setAttribute('uv',new THREE.Float32BufferAttribute(A,2));return g;}
function wheel(M,K,rear){const g=new THREE.Group(),w=.255,h=w/2,b=.267,face=h*.89;
 const steel=phys({color:0x716e5a,metalness:.65,roughness:.56}),hub=phys({color:0x404137,metalness:.68,roughness:.53});
 const tire=tyreParts([[-h*.75,b],[-h,b+.035],[-h,R-.07],[-h*.85,R-.018],[-h*.57,R],[h*.57,R],[h*.85,R-.018],[h,R-.07],[h,b+.035],[h*.75,b]]);
 K.add(tire.carcass,M.rubber,0,0,0,g);if(rear){const t=K.add(tire.carcass,M.rubber,-.264,0,0,g);}
 const lathe=(p,m)=>K.add(new THREE.LatheGeometry(p.map(q=>V2(...q)),DETAIL.low?40:72).rotateZ(-PI/2),m,0,0,0,g);
 lathe([[b,-h],[b,face],[b-.009,face+.014],[b-.027,face+.012],[b-.04,face-.055],[.19,face-.08]],steel);
 const s=new THREE.Shape();s.absarc(0,0,.233,0,PI*2,false);for(let i=0;i<8;i++){const a=i*PI/4,p=new THREE.Path();p.absarc(.185*Math.cos(a),.185*Math.sin(a),.026,0,PI*2,true);s.holes.push(p);}
 K.add(new THREE.ExtrudeGeometry(s,{depth:.019,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:12}).rotateY(PI/2),steel,face-.074,0,0,g);
 K.cyl(.115,.13,.052,hub,face-.026,0,0,'x',40,g);K.cyl(.055,.065,.048,M.iron,face+.013,0,0,'x',32,g);
 for(let i=0;i<8;i++){const a=i*PI/4;K.cyl(.014,.014,.022,M.alloy,face-.006,.102*Math.cos(a),.102*Math.sin(a),'x',6,g);}
 for(const q of [-.50,0,.50]){K.torus(R-.001,.0022,M.dark,q*h,0,0,'x',g,72);if(rear)K.torus(R-.001,.0022,M.dark,q*h-.264,0,0,'x',g,72);}
 return g;}
export function build(M,{dirtDamage=false}={}){const K=makeKit(M),{add,box,cyl,tube,torus,lamp,label}=K,tex=weather();
 const green=phys({color:0x225b39,metalness:.24,roughness:.43,clearcoat:.50,clearcoatRoughness:.27,map:tex}),silver=phys({color:0xc3c2b8,metalness:.67,roughness:.34,map:tex}),stripe=phys({color:0xd1cbb8,metalness:.39,roughness:.48,map:tex}),rub=phys({color:0x161b18,roughness:.88}),metal=phys({color:0xb8b6a8,metalness:.9,roughness:.29});
 M.glass.color.set(0x52636a);M.glass.opacity=.48;M.glass.roughness=.075;
 const mat={green,silver,stripe,glass:M.glass,cap:green,under:M.iron};
 for(const [k,p] of Object.entries(cabSkin())){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals(); // weld exact vertex positions before computing smooth normals via shared normals by position below
  const n=g.attributes.normal,ps=g.attributes.position,N=new Map();for(let i=0;i<ps.count;i++){const id=[ps.getX(i),ps.getY(i),ps.getZ(i)].map(a=>Math.round(a*100000)).join(','),q=N.get(id)||[0,0,0];q[0]+=n.getX(i);q[1]+=n.getY(i);q[2]+=n.getZ(i);N.set(id,q);}for(let i=0;i<ps.count;i++){const q=N.get([ps.getX(i),ps.getY(i),ps.getZ(i)].map(a=>Math.round(a*100000)).join(',')),l=Math.hypot(...q)||1;n.setXYZ(i,q[0]/l,q[1]/l,q[2]/l);}add(uv(g),mat[k]);}
 const S=cargoSkin();
 // The shared loft converges to a point at each end and can emit zero-area
 // triangles. Drop them here; split the cap so the silver roof wraps its ends.
 for(const [k,src] of Object.entries(S.geo)){
   const g=src.index?src.toNonIndexed():src,p=g.attributes.position,n=g.attributes.normal,parts={};
   for(let i=0;i<p.count;i+=3){const a=new THREE.Vector3().fromBufferAttribute(p,i),b=new THREE.Vector3().fromBufferAttribute(p,i+1),c=new THREE.Vector3().fromBufferAttribute(p,i+2);if(b.clone().sub(a).cross(c.clone().sub(a)).lengthSq()<1e-18)continue;
     if(dirtDamage&&k==='cap'&&Math.max(a.z,b.z,c.z)<BZ0+.12)continue;
     const y=(a.y+b.y+c.y)/3,id=k==='cap'?(y>3.34?'silver':y>=2.02&&y<=2.42?'stripe':'green'):k,q=parts[id]||=( {p:[],n:[]} );
     for(let j=i;j<i+3;j++){q.p.push(p.getX(j),p.getY(j),p.getZ(j));q.n.push(n.getX(j),n.getY(j),n.getZ(j));}}
   for(const [id,q] of Object.entries(parts)){const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));add(uv(out),mat[id]||green);}
   if(g!==src)g.dispose();src.dispose();
 }
 // Rounded split radiator with open horizontal chrome slats and central red badge.
 const F=(x,y,off=.025)=>[x,y,cabPt(y,0,.5+x/(2*Math.max(.1,cw(y)-.22)))[2]+off];
 for(const sign of [-1,1]){
 const out=[[.045,.82],[.40,.82],[.43,.91],[.43,1.46],[.36,1.53],[.045,1.54]].map(([x,y])=>F(x*sign,y,.026));
 K.plate(out,.035,M.dark,{r:.07,bev:.009,inside:[0,1.2,2.0],out:.02});tube(out,.016,metal,{closed:true,bend:.065,cap:false});
 for(let i=0;i<11;i++){const y=.88+i*.056;tube([F(sign*.063,y,.064),F(sign*.395,y,.064)],.0085,metal,{bend:.02,cap:true});}
 const x=sign*.78,y=1.03;lamp(.133,x,y,cf(y)+.036,{bezel:metal,rings:3});lamp(.076,sign*.58,.86,cf(.86)+.048,{bezel:metal,rings:1});
 const zf=cf(1.47)+.040;cyl(.025,.025,.02,metal,sign*.91,1.47,zf,'z',20);
 // windshield surrounds and central divider: on the same curved panel.
 const pts=[[.045,1.80],[.84,1.80],[.84,2.30],[.75,2.35],[.045,2.35]].map(([t,y])=>{const p=cabPt(y,0,sign>0?.5+t*.5:.5-t*.5);p[2]+=.014;return p;});tube(pts,.014,rub,{closed:true,bend:.045});tube(pts.map(p=>[p[0],p[1],p[2]+.011]),.007,metal,{closed:true,bend:.045});
 tube([F(sign*.17,1.82,.047),F(sign*.54,1.84,.049),F(sign*.69,2.18,.048)],.009,M.black,{bend:.03,cap:true});
 const s=sign,side=(y,z,o=.016)=>[s*(cw(y)+o),y,z];
 tube([side(1.72,2.74),side(1.73,1.08),side(1.18,1.05),side(1.12,1.32)],.0045,rub,{bend:.04,cap:false});
 tube([side(1.80,1.17),side(2.33,1.17),side(2.33,2.55),side(1.80,2.67),side(1.80,1.17)],.012,metal,{bend:.045,cap:false});
 tube([side(1.80,1.85),side(2.33,1.85)],.011,metal,{cap:false});box(.044,.035,.16,metal,s*1.14,1.62,1.18,.013);
 tube([side(1.81,2.65),[s*1.27,1.95,2.67],[s*1.32,2.14,2.67]],.014,M.black,{bend:.07});box(.11,.27,.19,M.black,s*1.32,2.17,2.66,.035);box(.065,.22,.009,metal,s*1.32,2.17,2.555,.009);
 // Front and rear arch lips follow the cut shell. Side skirts, silver belt and riveted cargo panels.
 for(const [c,r] of [[ZF,R],[ZR,R]]){const p=Array.from({length:37},(_,i)=>{const t=i*PI/36,z=c-ARCH*Math.cos(t),y=r+ARCH*Math.sin(t);return [s*(c>0?cw(Math.max(.58,y))+.015:bw(z)+.006),Math.max(c>0?.59:.65,y),z];});tube(p,.018,green,{bend:.035,cap:false});}
 for(const y of [2.02,2.42,1.02])tube([[s*1.187,y,-3.31],[s*1.187,y,.96]],.015,metal,{bend:.035,cap:false});
 for(const z of [-3.25,-2.18,-1.08,.02,.92]){tube([[s*(bw(z)+.004),1.13,z],[s*(bw(z)+.004),3.33,z]],.0045,rub,{cap:false});K.rivets([[s*(bw(z)+.007),1.13,z+.022],[s*(bw(z)+.007),3.33,z+.022]],.16,.0045,metal,[s,0,0]);}
 for(const z of [-3.12,.70])box(.020,.25,.34,green,s*1.175,.85,z,.015);
 box(.23,.06,.45,M.iron,s*.91,.53,1.13,.02);
 // heavy steel chassis, suspension and fuel tank visible beneath the coachwork
 box(.13,.23,5.95,M.iron,s*.62,.66,-.10,.018);for(const c of [ZF,ZR])for(let i=0;i<4;i++)tube([[s*.62,.65-i*.025,c-.58],[s*.62,.44-i*.025,c],[s*.62,.65-i*.025,c+.58]],.015,M.iron,{bend:.25,cap:false});
 box(.38,.38,.80,M.iron,s*.78,.50,-.20,.07);box(.025,.66,.36,rub,s*1.00,.62,-2.66,.01);
 }
 tube([F(0,.82,.07),F(0,1.55,.07)],.018,metal,{cap:false});cyl(.071,.071,.026,metal,0,1.19,cf(1.19)+.105,'z',40);cyl(.054,.054,.029,M.red,0,1.19,cf(1.19)+.119,'z',40);
 // Cab front bumper and JMD 728 plate as on reference.
 tube([[-1.04,.72,2.99],[-.85,.72,3.21],[.85,.72,3.21],[1.04,.72,2.99]],.065,green,{bend:.16});tube([[-.98,.735,3.075],[-.83,.735,3.255],[.83,.735,3.255],[.98,.735,3.075]],.023,metal,{bend:.13});
 label(.57,.15,(g,w,h)=>{g.fillStyle='#151716';g.fillRect(0,0,w,h);g.strokeStyle='#c9c7b7';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);g.fillStyle='#e7e4d7';g.textAlign='center';g.textBaseline='middle';g.font=`bold ${h*.72}px Arial`;g.fillText('JMD 728',w/2,h/2);},0,.58,3.24);
 // Provisional rear doors (not visible in supplied reference), recessed seams and hardware.
 const rearZ=BZ0-.070;for(const s of [-1,1]){const x=s*.56;if(dirtDamage){const door=new THREE.Group();door.position.set(s*1.07,0,rearZ);door.rotation.y=s*1.40;K.root.add(door);box(1.04,2.55,.035,green,-s*.52,2.02,0,.035,door);box(1.04,.40,.023,stripe,-s*.52,2.22,-.027,.01,door);box(.15,.12,.045,M.red,s*.91,.72,rearZ-.05,.026);box(.13,.065,.04,M.amber,s*.70,.72,rearZ-.05,.012);continue;}box(1.04,2.55,.035,green,x,2.02,rearZ,.035);box(1.04,.40,.023,stripe,x,2.22,rearZ-.022,.01);tube([[s*.04,.81,rearZ-.027],[s*.04,3.23,rearZ-.027],[s*1.06,3.23,rearZ-.027],[s*1.06,.81,rearZ-.027]],.008,rub,{closed:true,bend:.03});for(const y of [1.01,2.02,3.03])box(.12,.048,.045,metal,s*.97,y,rearZ-.044,.008);tube([[s*.18,.96,rearZ-.06],[s*.18,3.08,rearZ-.06]],.016,metal,{cap:true});box(.22,.035,.045,metal,s*.27,1.35,rearZ-.076,.009);box(.15,.12,.045,M.red,s*.91,.72,rearZ-.05,.026);box(.13,.065,.04,M.amber,s*.70,.72,rearZ-.05,.012);}
 box(2.24,.13,.14,M.iron,0,.57,-3.58,.025);for(const c of [ZF,ZR])cyl(.077,.077,1.65,M.iron,0,R,c,'x',24);box(.30,.30,.42,M.iron,0,R,ZR,.055);box(.035,.035,3.94,M.iron,0,.53,-.09,.01);
 // Cab interior visible through glazing, period gauges, bench seating and steering.
 const seat=phys({color:0x463d2c,roughness:.82}),dash=phys({color:0x263b32,roughness:.58,metalness:.18});
 box(1.94,.08,1.68,M.iron,0,1.13,1.97,.03);box(1.78,.18,.39,seat,0,1.45,1.43,.07);box(1.78,.63,.17,seat,0,1.74,1.23,.09);for(let i=0;i<10;i++)box(.012,.005,.33,M.dark,-.78+i*.173,1.55,1.43,.002);
 box(1.82,.19,.34,dash,0,1.73,2.72,.075);const gauge=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#181a16';g.fillRect(0,0,w,h);g.strokeStyle='#e0d7bd';g.lineWidth=2;for(let i=0;i<31;i++){const a=.7*PI+i*1.6*PI/30;g.beginPath();g.moveTo(64+44*Math.cos(a),64+44*Math.sin(a));g.lineTo(64+53*Math.cos(a),64+53*Math.sin(a));g.stroke();}g.strokeStyle='#d25e32';g.lineWidth=3;g.beginPath();g.moveTo(64,64);g.lineTo(31,40);g.stroke();});const gm=new THREE.MeshStandardMaterial({map:gauge});for(const [x,r] of [[-.62,.065],[-.43,.065],[-.25,.035],[.1,.035]]){cyl(r,r,.02,metal,x,1.78,2.53,'z',32);add(new THREE.CircleGeometry(r-.006,32),gm,x,1.78,2.516).rotation.y=PI;}
 const steer=new THREE.Group();steer.position.set(-.51,1.83,2.30);steer.rotation.x=.72;K.root.add(steer);torus(.19,.018,M.black,0,0,0,'z',steer,64);cyl(.052,.052,.038,metal,0,0,0,'z',32,steer);for(let i=0;i<3;i++){const a=i*2*PI/3;box(.147,.025,.014,metal,.115*Math.cos(a),.115*Math.sin(a),0,.005,steer).rotation.z=a;}
 tube([[0,1.21,1.95],[0,1.51,1.98],[.09,1.69,1.95]],.016,M.iron,{bend:.04});add(new THREE.SphereGeometry(.042,20,12),M.black,.09,1.69,1.95);
 const wheels=[];for(const [z,rear,track] of [[ZF,false,1.82],[ZR,true,1.86]]){const w=wheel(M,K,rear);for(const s of [-1,1]){const n=w.clone();n.position.set(s*track/2,R,z);if(s<0)n.rotation.y=PI;K.root.add(n);wheels.push({node:n,of:w,front:!rear,r:R});}}
 return {root:K.root,wheels,steer,cockpit:{eye:[-.51,2.18,1.60],look:[-.51,1.98,4.8],fov:70},name:'Vintage Green Transport · JMD 728',sub:'Reference-based test asset · provisional scale/rear',length:6.90,height:3.63,centre:1.82,road:false};
}
