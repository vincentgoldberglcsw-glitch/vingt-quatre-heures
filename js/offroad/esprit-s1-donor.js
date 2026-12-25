// Lotus Esprit S1, 1976, preliminary European road car.
// Workshop manual nominal dimensions: L 4.191, W 1.861, H 1.111, WB 2.438, tracks 1.511.
// Body station estimates are NOT owner-calibrated photo targets. +Z forward, metres.
import * as THREE from 'three';
import {V2,PI,DETAIL,phys,makeKit,curve,pieces,arc2,loft,tyreParts,canvasTex} from './kit.js';
const ZF=1.219,ZR=-1.219,N=2.12,T=-2.065,RF=.3143,RR=.3213,TRACK=.7555;
const keys=new Set(), C=p=>{p.forEach(q=>keys.add(q[0]));return curve(p);};
const W=C([[T,.88],[-1.70,.92],[-1.219,.93],[-.55,.925],[.4,.907],[ZF,.915],[1.83,.895],[N,.84]]);
const B=C([[T,.29],[-1.8,.21],[-1.6,.153],[1.5,.153],[1.88,.18],[N,.25]]);
// Approximate visual landmarks from orange S1 side photographs, normalized to axle centers; not a calibrated residual.
const H=C([[T,.69],[-1.75,.72],[-1.219,.77],[-.75,.745],[-.35,.745],[.30,.745],[.93,.73],[ZF,.70],[1.65,.56],[N,.44]]);
const DECK=C([[T,.70],[-1.55,.76],[-.75,.745],[.30,.745],[.93,.73],[ZF,.705],[1.65,.57],[N,.445]]);
const TOP=pieces([[T,.71],[-1.45,.82],[-.9,.96],[-.38,1.105]], [[-.38,1.105],[-.12,1.111],[.29,1.108]],[[.29,1.108],[.95,.740]],[[.95,.740],[ZF,.708],[1.65,.57],[N,.45]]);
const EDGE=C([[T,.77],[-1.5,.75],[-.90,.65],[-.38,.55],[.29,.55],[.95,.70],[ZF,.74],[N,.78]]);
const mid=(a,b,dx=0,dy=0)=>[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy];
const arc=(id,n,a,b,dx=0,dy=0)=>arc2(id,n,a,[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy],b);
function arch(z){
 let a=B(z);
 for(const [c,r] of [[ZF,RF],[ZR,RR]]){const d=Math.abs(z-c),rr=r+.027,edge=rr+.027;
 // Preserve 27 mm radial clearance; the short skirt transition begins outside the tyre envelope.
 if(d<edge){const inner=rr-.008;const y=d<inner?r+Math.sqrt(rr*rr-d*d):(()=>{const t=(d-inner)/(edge-inner);return B(z)+(r+Math.sqrt(rr*rr-inner*inner)-B(z))*(1-t*t*(3-2*t));})();a=Math.max(a,y);}}
 return a;
}
// Actual seven-arc architecture from approved Bravo/F400, with S1-specific datum and creases.
function section(z){
 const w=W(z),bo=arch(z),h=Math.max(TOP(z),bo+.035);
 const yw=Math.min(h-.003,Math.max(H(z),bo+.020)),yc=Math.max(bo+.006,Math.min(yw-.008,bo+(yw-bo)*.48));
 const xw=Math.min(w-.028,Math.max(EDGE(z)+.065,w-.065));
 const nose=THREE.MathUtils.smoothstep(z,1.43,N);
 const sill=[w-.070+.025*nose,bo],c=[w,yc],sh=[w-.042+.012*nose,Math.max(yc+.003,yw-.023+.010*nose)],top=[xw,yw];
 const p6=[Math.min(xw-.018,Math.max(EDGE(z)+.024,w-.105)),Math.min(h-.004,Math.max(DECK(z),bo+.018))];
 const p7=[Math.min(EDGE(z),p6[0]-.015),Math.max(p6[1],h-.004)],p8=[Math.max(.08,p7[0]*.48),h-.001],p9=[0,h];
 return [arc2('low',DETAIL.low?3:9,sill,[w-.006,bo+(yc-bo)*.38],c),arc2('up',DETAIL.low?5:12,c,mid(c,sh,.03*(1-.75*nose)),sh),arc2('sh',DETAIL.low?5:12,sh,[w-.055+.010*nose,yw+.008*(1-nose)],top),arc2('led',DETAIL.low?3:5,top,mid(top,p6,0,.012*(1-nose)),p6),arc2('side',DETAIL.low?11:25,p6,[Math.min(p6[0],Math.max(p7[0],mid(p6,p7,.022,.006)[0])),mid(p6,p7,.022,.006)[1]],p7),arc2('roofo',DETAIL.low?4:10,p7,[p7[0]-(p7[0]-p8[0])*.28,Math.min(h,p8[1]+.005)],p8),arc2('roofc',DETAIL.low?4:11,p8,mid(p8,p9,0,Math.min(.008,(h-p8[1])*.5)),p9)];
}
const screenEnd=x=>.95-.04*Math.min(1,(x/.70)**2);
function pick(id,z,y,x){
 if(z>.29+.005&&z<screenEnd(x)-.005&&['roofo','roofc'].includes(id))return 'glass';
 if(id==='side'&&z>-.72&&z<screenEnd(x)-.02){const t=(y-DECK(z))/Math.max(.001,TOP(z)-DECK(z));if(TOP(z)-DECK(z)>.05&&t>.06&&t<.94)return 'glass';}
 if(z<-.39&&z>-1.63&&x<.55&&['roofo','roofc'].includes(id))return 'glass';
 return 'paint';
}
function evenZ(zs,keep,gap){const K=keep.map(k=>+k.toFixed(4)),out=[...K];for(const z of [...new Set(zs.map(v=>+v.toFixed(4)))].sort((a,b)=>a-b))if(out.every(k=>Math.abs(k-z)>=gap))out.push(z);return out;}

export function inspectStations(){return {wheelbase:ZF-ZR,width:2*W(ZR),height:TOP(-.3),nominalGroundClearance:.153};}
function wheel(M,K,r,width){const g=new THREE.Group(),h=width/2,bead=.1778,face=h*.74;
 const tyre=tyreParts([[-h*.70,bead],[-h*.94,bead+.024],[-h,r-.042],[-h*.95,r-.014],[-h*.79,r-.002],[-h*.55,r],[h*.55,r],[h*.79,r-.002],[h*.95,r-.014],[h,r-.042],[h*.94,bead+.024],[h*.7,bead]]);
 K.add(tyre.carcass,M.rubber,0,0,0,g);for(const t of [-.5,0,.5])K.torus(r-.001,.0015,M.dark,t*h,0,0,'x',g,72);
 const rim=phys({color:0xc9ccce,metalness:.92,roughness:.24}),lathe=(p,m)=>K.add(new THREE.LatheGeometry(p.map(q=>V2(...q)),(DETAIL.low?40:64)).rotateZ(-PI/2),m,0,0,0,g);
 lathe([[bead,-h*.75],[bead-.01,-h*.65],[bead-.01,face-.05],[bead,face+.012],[bead-.005,face+.018],[bead-.02,face+.006],[bead-.03,face-.02]],rim);
 // dished face with five round holes, as in the references
 const s=new THREE.Shape();s.absarc(0,0,.152,0,PI*2,false);for(let i=0;i<5;i++){const a=i*2*PI/5+PI/2,p=new THREE.Path();p.absellipse(.108*Math.cos(a),.108*Math.sin(a),.035,.023,0,PI*2,true,a+PI/2);s.holes.push(p);}
 K.add(new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:20}).rotateY(PI/2),rim,face-.05,0,0,g);
 K.add(new THREE.LatheGeometry([[.062,0],[.058,.01],[.03,.024],[0,.026]].map(q=>V2(...q)),40).rotateZ(-PI/2),rim,face-.036,0,0,g);
 K.cyl(.032,.032,.02,M.dark,face-.004,0,0,'x',24,g);for(let i=0;i<5;i++){const a=i*2*PI/5;K.cyl(.007,.007,.012,M.chrome,face-.006,.05*Math.cos(a),.05*Math.sin(a),'x',10,g);}
 K.cyl(.14,.14,.01,M.dark,-h*.3,0,0,'x',40,g);
 return g;}

export function build(M,{paint='orange'}={}){
 const K=makeKit(M),{root,add,box,cyl,torus,tube}=K;
 const body=phys({color:paint==='gray'?0x929495:0xe76d16,roughness:.30,metalness:.08,clearcoat:.75});
 const glass=phys({color:0x26363a,metalness:.12,roughness:.10,clearcoat:.65,transparent:true,opacity:.72,depthWrite:false});
 const rubber=phys({color:0x1a1a1b,roughness:.86}),rim=phys({color:0xbec1c3,metalness:.85,roughness:.28});
 const zs=[],keep=[N,T,...keys,-.72,-.38,.29,.95,-1.63].filter(z=>z>=T&&z<=N);
 for(const b of [-.72,-.38,.29,.95,-1.63])keep.push(b-.001,b+.001);
 for(let z=T;z<N;z+=DETAIL.low?.028:.016)zs.push(z);
 for(const [c,r] of [[ZF,RF],[ZR,RR]]){for(let i=0;i<=36;i++)zs.push(c+(r+.054)*Math.cos(PI*i/36));for(const sd of [-1,1])for(const d of [r+.019,r+.027,r+.040,r+.054])keep.push(c+sd*d);}
 const S=loft({section,yb:B,zs:evenZ(zs.filter(z=>z>=T&&z<=N),keep,DETAIL.low?.012:.008),front:.006,rear:.005,wellX:.57,wellInset:.05,pick});
 for(const [key,g] of Object.entries(S.geo))add(g,key==='glass'?glass:key==='under'?M.dark:body);
 const top=(x,z,o=.003)=>[x,S.topY(z,x)+o,z],flankP=(sd,z,y,o=.003)=>[sd*(S.sideX(z,y)+o),y,z],run=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));
 const gasket=M.black;
 tube(run(-.65,.65,48,x=>top(x,screenEnd(x)-.006)),.005,gasket,{bend:.006,cap:false});
 tube(run(-.54,.54,36,x=>top(x,.296)),.005,gasket,{bend:.006,cap:false});
 for(const sd of [-1,1]){
  const edge=z=>Math.min(EDGE(z),W(z)-.11);
  tube(run(-.72,screenEnd(.65)-.02,50,z=>top(sd*edge(z),z,.004)),.0045,gasket,{bend:.008,cap:false});
  tube(run(-.72,.9,50,z=>flankP(sd,z,DECK(z)+.012,.002)),.0045,gasket,{bend:.008,cap:false});
  for(const z of [-.38,.29])tube(run(DECK(z)+.018,TOP(z)-.012,18,y=>flankP(sd,z,y,.003)),.009,gasket,{bend:.004,cap:false});
 }
 // S1-specific black full-width bumper, shallow snow-shovel air dam, rectangular lighting.
 const black=M.black||rubber;
 box(1.66,.095,.045,black,0,.32,N-.008,.006);
 box(1.52,.065,.18,body,0,.192,N-.09,.009);
 box(.82,.044,.015,black,0,.236,N-.007,.004);
 box(.66,.035,.013,black,0,.27,N+.011,.004);
 for(const sd of [-1,1]){
  box(.19,.062,.014,M.amber,sd*.65,.324,N+.018,.004);
  box(.105,.062,.014,M.lens,sd*.48,.324,N+.018,.004);
  // Flush pop-up lid perimeter sampled on actual bonnet.
  const corners=[[.47,1.92],[.77,1.92],[.76,1.60],[.48,1.60],[.47,1.92]];
  const pts=corners.slice(0,-1).flatMap(([x,z],i)=>run(0,1,8,t=>{const [nx,nz]=corners[i+1],xx=x+(nx-x)*t,zz=z+(nz-z)*t;return top(sd*xx,zz,.002);}).slice(i?1:0));
  tube(pts,.0022,black,{bend:.002,closed:false});
  // Thin black beltline and door shut lines, no later-series side air scoops.
  for(const [lo,hi] of [[T+.06,ZR-.39],[ZR+.39,ZF-.39],[ZF+.39,N-.06]])tube(run(lo,hi,40,z=>flankP(sd,z,Math.max(B(z)+.025,Math.min(.56,H(z)-.055)),.002)),.0038,black,{bend:.005,cap:false});
  const door=[[-.55,.74],[-.55,.37],[-.47,.25],[.75,.25],[.86,.72]];
  const shut=door.slice(0,-1).flatMap(([z,y],i)=>run(0,1,12,t=>{const [nz,ny]=door[i+1],zz=z+(nz-z)*t,yy=Math.max(B(zz)+.012,Math.min(y+(ny-y)*t,H(zz)-.015));return flankP(sd,zz,yy,.002);}).slice(i?1:0));
  tube(shut,.0022,black,{bend:.007});
  box(.014,.060,.12,M.chrome,...flankP(sd,-.40,.67,.004),.004);
  box(.015,.032,.057,black,...flankP(sd,-.40,.67,.013),.002);
  // Period mirror.
  const mp=top(sd*.69,.83,.004);tube([mp,[mp[0]+sd*.08,mp[1]+.055,mp[2]-.02]],.008,black,{bend:.015});box(.13,.055,.07,black,mp[0]+sd*.12,mp[1]+.06,mp[2]-.03,.016);
  box(.23,.13,.018,M.red,sd*.66,.55,T-.016,.005);
  box(.12,.13,.018,M.amber,sd*.48,.55,T-.016,.005);
  box(.08,.13,.018,M.lens,sd*.37,.55,T-.016,.005);
 }
 box(1.72,.10,.045,black,0,.36,T-.006,.006);
 box(.37,.105,.017,black,0,.53,T-.017,.005);
 cyl(.035,.035,.18,M.chrome,.58,.235,T+.015,'z',24);
 // interior: two low buckets, console, dash with gauges, left-hand-drive wheel
 const sill=M.black,cloth=phys({color:0x365046,roughness:.85}),leather=phys({color:0x181918,roughness:.6,sheen:.18,sheenRoughness:.7});
 box(1.30,.03,1.20,sill,0,.17,-.05,.01);box(.18,.20,.95,leather,0,.28,-.05,.04);
 for(const x of [-.33,.33]){box(.42,.10,.48,cloth,x,.24,-.20,.05);const b=box(.42,.46,.10,cloth,x,.47,-.44,.05);b.rotation.x=-.42;}
 box(1.30,.10,.30,leather,0,.52,.42,.04);
 const gt=canvasTex(256,256,g=>{g.fillStyle='#121313';g.fillRect(0,0,256,256);g.strokeStyle='#e8e4d6';g.lineWidth=3;for(let i=0;i<41;i++){const a=.75*PI+i*1.5*PI/40;g.beginPath();g.moveTo(128+Math.cos(a)*(i%5?96:84),128+Math.sin(a)*(i%5?96:84));g.lineTo(128+Math.cos(a)*114,128+Math.sin(a)*114);g.stroke();}g.strokeStyle='#f06030';g.lineWidth=5;g.beginPath();g.moveTo(128,128);g.lineTo(66,84);g.stroke();});
 const gm=new THREE.MeshStandardMaterial({map:gt,roughness:.5});for(const [x,r] of [[.42,.05],[.26,.05]]){cyl(r,r,.016,M.chrome,x,.585,.30,'z',40);add(new THREE.CircleGeometry(r-.006,40),gm,x,.585,.291).rotation.y=PI;}
 const steer=new THREE.Group();steer.position.set(.33,.56,.18);steer.rotation.x=.35;K.root.add(steer);torus(.17,.014,leather,0,0,0,'z',steer,64);cyl(.04,.04,.03,M.chrome,0,0,0,'z',32,steer);for(const a of [0,PI,-PI/2])box(.13,.022,.012,M.alloy,.09*Math.cos(a),.09*Math.sin(a),0,.003,steer).rotation.z=a;
 cyl(.009,.012,.15,M.chrome,0,.44,0,'y',20);add(new THREE.SphereGeometry(.026,20,14),leather,0,.52,0);
 const wheels=[];for(const [z,r,width] of [[ZF,RF,.195],[ZR,RR,.205]]){const w=wheel(M,K,r,width);for(const sd of [-1,1]){const n=w.clone();n.position.set(sd*TRACK,r,z);if(sd<0)n.rotation.y=PI;root.add(n);wheels.push({node:n,of:w,front:z>0,r});}}
 return {root,wheels,steer,name:'Lotus Esprit S1',sub:'1976 · Bravo/F400 donor section rebuild · '+paint,length:4.191,height:1.111,centre:.55,road:true,cockpit:{eye:[.32,.96,-.20],look:[.32,.8,2],fov:72}};
}
