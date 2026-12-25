// Rapid prototype batch: rough first-pass geometry for owner feedback only.
// Dimensions, color and graphics provisional; no production registration.
import * as T from 'three';
import {makeKit,phys,tyreParts,DETAIL,curve,canvasTex} from './kit.js';
import {buildBase} from './rapid-unimog-base.js';
const dark=()=>phys({color:0x252526,roughness:.76}),metal=()=>phys({color:0x90918b,metalness:.55,roughness:.39});
const paint=c=>phys({color:c,roughness:.40,metalness:.22,clearcoat:.35});
const glass=()=>phys({color:0x38535a,roughness:.16,metalness:.12,transparent:true,opacity:.78,depthWrite:false});
function badge(K,num,x,y,z,w,h,angle=0){const t=canvasTex(256,128,(g,W,H)=>{g.fillStyle='#eee8d9';g.fillRect(0,0,W,H);g.fillStyle='#141416';g.font='bold 92px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(num),W/2,H/2+3);});const m=new T.MeshBasicMaterial({map:t,side:T.DoubleSide});const q=K.add(new T.PlaneGeometry(w,h),m,x,y,z);q.rotation.y=angle;return q;}
function plate(K,pts,m){const v=[];for(let j=1;j<pts.length-1;j++)v.push(...pts[0],...pts[j],...pts[j+1]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return K.add(g,m);}
function shell(K,stations,m,{axles=[],openings=false,n=28}={}){
 const zs=[...new Set([...stations.map(a=>a[0]),...Array.from({length:65},(_,i)=>stations[0][0]+(stations.at(-1)[0]-stations[0][0])*i/64)].map(z=>+z.toFixed(6)))].sort((a,b)=>a-b);
 const funcs=[1,2,3,4].map(i=>curve(stations.map(a=>[a[0],a[i]])));const [width,low,high,edge]=funcs,v=[],ix=[];
 const bottom=z=>{let y=low(z);if(openings)for(const [cz,r] of axles){const d=Math.abs(z-cz),rr=r+.035;if(d<rr)y=Math.max(y,r+Math.sqrt(rr*rr-d*d));}return Math.min(y,edge(z)-.012);};
 for(const z of zs)for(let j=0;j<=n;j++){const t=j/n*2-1,u=Math.abs(t),w=width(z),e=edge(z),h=high(z),b=bottom(z);let x,y;if(u<.70){x=t/.70*w*.91;y=e+(h-e)*Math.pow(1-Math.pow(u/.70,2),.65);}else{const a=(u-.70)/.30;x=Math.sign(t)*w*(.91+.09*Math.sin(Math.PI*a));y=e+(b-e)*a;}v.push(x,y,z);}
 for(let i=0;i<zs.length-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;ix.push(a,b,a+1,b,b+1,a+1);}
 // Close nose and tail with a fan that follows each actual end ring.
 for(const i of [0,zs.length-1]){const c=v.length/3,z=zs[i];v.push(0,low(z),z);for(let j=0;j<n;j++){const a=i*(n+1)+j;ix.push(...(i===0?[c,a+1,a]:[c,a,a+1]));}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return K.add(g,m);
}
function wheels(K,M,axles,{rimColor=0x9c9b94,tractor=false}={}){const out=[];for(const [z,r,track,w,front] of axles){const g=new T.Group(),bead=r*.59,rim=paint(rimColor),rad=r*(tractor?.945:.975);
 const tire=tyreParts([[-w*.72,bead],[-w,bead+(r-bead)*.45],[-w*.91,rad*.96],[-w*.55,rad],[0,rad],[w*.55,rad],[w*.91,rad*.96],[w,bead+(r-bead)*.45],[w*.72,bead]]);
 K.add(tire.carcass,M.rubber,0,0,0,g);const blocks=[],N=tractor?26:42;for(let i=0;i<N;i++)for(let side=0;side<2;side++){const a=i*Math.PI*2/N,d=Math.PI*2/N;const l=side?.51:.08,h=side?.92:.49;blocks.push(tire.block([[a+d*.08,l],[a+d*.45,l+.03],[a+d*.84,h],[a+d*.49,h-.03]],r-rad,{nu:2,nv:2}));}K.add(tire.merge(blocks),M.rubber,0,0,0,g);
 K.cyl(bead,bead,w*1.62,rim,0,0,0,'x',32,g);for(const s of [-1,1]){K.torus(bead*.86,r*.021,metal(),s*w*.82,0,0,'x',g,32);K.cyl(bead*.37,bead*.37,w*.25,rim,s*w*.9,0,0,'x',20,g);for(let i=0;i<6;i++){const a=i*Math.PI/3;K.cyl(r*.022,r*.022,.014,dark(),s*w*.98,bead*.55*Math.cos(a),bead*.55*Math.sin(a),'x',8,g);}}
 for(const s of [-1,1]){const node=g.clone();node.position.set(s*track/2,r,z);K.root.add(node);out.push({node,of:g,front,r});}}
 return out;}
function roundLamp(K,x,y,z,r=.09){K.cyl(r+.014,r+.014,.065,dark(),x,y,z,'z',24);K.cyl(r,r,.018,phys({color:0xf5e8b9,roughness:.22}),x,y,z+.041,'z',24);}
function tractor(M,big){const K=makeKit(M),root=K.root,orange=paint(0xd17a29),blue=paint(0x557c99),iron=dark(),silver=metal(),wb=big?1.92:1.67,f=wb/2,r=-f,R=big?.66:.57,F=big?.34:.31,tr=big?1.38:1.20;
 K.box(.38,.35,wb+.62,blue,0,.57,0,.025);K.cyl(.08,.08,tr,iron,0,F,f,'x',24);K.cyl(.12,.12,tr,blue,0,R,r,'x',24);
 shell(K,[[-.16,.29,.73,1.19,1.12],[.25,.31,.70,1.22,1.13],[.75,.30,.67,1.17,1.10],[f+.29,.25,.66,1.09,1.02]],orange);
 K.box(.44,.40,.055,iron,0,.91,f+.30,.025);for(let i=0;i<7;i++)K.box(.035,.32,.025,silver,-.18+i*.06,.91,f+.335,.004);
 for(const s of [-1,1]){K.box(.055,.30,.51,blue,s*.23,.70,.19,.012);for(let j=0;j<5;j++)K.box(.021,.13,.023,iron,s*.31,.89,.40+j*.055,.003);roundLamp(K,s*.33,1.02,f+.15,.064);
 const n=32,v=[],idx=[];for(let i=0;i<=n;i++){const a=.1+(Math.PI-.2)*i/n;for(const x of [tr/2-.17,tr/2+.18])v.push(s*x,R+(R+.075)*Math.sin(a),r+(R+.075)*Math.cos(a));if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();K.add(g,orange);
 K.box(.27,.06,.46,iron,s*.39,.57,-.27,.012);}
 K.box(.42,.11,.37,iron,0,1.01,r+.16,.05);K.box(.39,.25,.10,iron,0,1.14,r-.01,.04);K.tube([[0,.72,-.12],[0,1.19,-.02],[0,1.28,-.14]],.024,iron);K.torus(.15,.017,iron,0,1.29,-.14,'y');K.cyl(.039,.039,.64,iron,.21,1.44,.37,'y',16);K.cyl(.055,.055,.09,iron,.21,1.80,.37,'y',16);K.box(.46,.18,.17,blue,0,.56,r-.38,.02);
 const ww=wheels(K,M,[[f,F,tr-.14,.105,true],[r,R,tr,.19,false]],{rimColor:0xd17a29,tractor:true});return {root,wheels:ww,name:big?'LAMBORGHINI 2R':'LAMBORGHINI 1R',length:wb+.92,height:1.86,centre:.9,cockpit:{eye:[0,1.48,r+.15],fov:76}};}
export const tractor1=M=>tractor(M,false),tractor2=M=>tractor(M,true);
export function rallyUnimog(M){const v=buildBase(M,{paint:'orange'}),K=makeKit(M);v.root.add(K.root);const silver=metal(),black=dark();for(const s of [-1,1]){badge(K,68,s*.77,1.49,-.10,.42,.29,s*Math.PI/2);K.tube([[s*.66,2.32,-.57],[s*.79,2.5,-.48],[s*.79,2.5,.25],[s*.60,2.32,.43]],.031,black);K.tube([[s*.80,1.54,-2.35],[s*.80,2.11,-2.35],[s*.80,2.11,-.66],[s*.80,1.54,-.66]],.028,black);}
 K.box(1.42,.10,.11,black,0,2.43,.35,.02);for(const x of [-.54,-.18,.18,.54])roundLamp(K,x,2.50,.42,.115);K.tube([[-.82,.87,1.99],[-.82,1.42,2.01],[.82,1.42,2.01],[.82,.87,1.99]],.043,silver);return {...v,name:'UNIMOG RALLY 68',height:2.64};}
function cabin(K,{rear,front,roofR,roofF,bw,tw,baseY,roofY,material,glazing,fastback=false}){const a=(s,z,y,x)=>[s*x,y,z];plate(K,[a(-1,roofR,roofY,tw),a(1,roofR,roofY,tw),a(1,roofF,roofY,tw),a(-1,roofF,roofY,tw)],material);
 plate(K,[a(-1,roofF,roofY,tw),a(1,roofF,roofY,tw),a(1,front,baseY,bw),a(-1,front,baseY,bw)],glazing);plate(K,[a(-1,rear,baseY,bw),a(1,rear,baseY,bw),a(1,roofR,roofY,tw),a(-1,roofR,roofY,tw)],glazing);
 for(const s of [-1,1]){plate(K,[a(s,rear,baseY,bw),a(s,roofR,roofY,tw),a(s,roofF,roofY,tw),a(s,front,baseY,bw)],glazing);for(const [z1,z2] of [[rear,roofR],[front,roofF]])K.tube([a(s,z1,baseY,bw),a(s,z2,roofY,tw)],.022,material);K.tube([a(s,roofR,roofY,tw),a(s,roofF,roofY,tw)],.019,material);if(!fastback)K.tube([a(s,-.16,baseY,bw),a(s,-.16,roofY,tw)],.022,material);}}
export function escort(M){const K=makeKit(M),root=K.root,body=paint(0xa9acab),black=dark(),chrome=metal(),g=glass(),r=.30,zf=1.20,zr=-1.20,track=1.43;
 shell(K,[[-1.99,.68,.37,.79,.73],[-1.78,.78,.34,.88,.79],[-1.20,.83,.33,.88,.79],[-.50,.76,.32,.91,.84],[.55,.76,.32,.93,.86],[1.20,.83,.33,.88,.78],[1.78,.74,.37,.82,.74],[1.99,.69,.40,.76,.71]],body,{axles:[[zf,r],[zr,r]],openings:true});K.box(1.22,.13,2.75,black,0,.37,0,.025);
 cabin(K,{rear:-1.23,front:.79,roofR:-.78,roofF:.29,bw:.67,tw:.55,baseY:.86,roofY:1.34,material:body,glazing:g});K.box(1.34,.18,.055,black,0,.64,1.99,.02);for(const s of [-1,1]){roundLamp(K,s*.49,.71,2.03,.10);roundLamp(K,s*.19,.65,2.10,.094);roundLamp(K,s*.39,.65,2.10,.094);K.box(.24,.085,.06,paint(0xa41516),s*.52,.65,-2.0,.01);badge(K,70,s*.768,.70,-.15,.43,.32,s*Math.PI/2);K.tube([[s*.751,.88,.54],[s*.756,.49,.52],[s*.756,.47,-.56],[s*.753,.88,-.61]],.006,black);K.box(.08,.04,.14,black,s*.78,.79,-.51,.007);}K.box(1.49,.08,.13,chrome,0,.41,2.04,.015);K.box(1.49,.08,.12,chrome,0,.43,-2.04,.015);
 return {root,wheels:wheels(K,M,[[zf,r,track,.115,true],[zr,r,track,.115,false]]),name:'FORD ESCORT RS1600 · 70',length:4.12,height:1.36,centre:.65,cockpit:{eye:[-.32,1.15,.05],fov:76}};}
export function p914(M){const K=makeKit(M),root=K.root,body=paint(0xc71921),black=dark(),g=glass(),silver=metal(),r=.295,zf=1.225,zr=-1.225,track=1.39;
 shell(K,[[-1.98,.68,.32,.69,.65],[-1.70,.78,.31,.73,.68],[-1.225,.80,.30,.76,.72],[-.6,.74,.30,.73,.68],[.55,.74,.30,.72,.67],[1.225,.79,.30,.70,.66],[1.78,.74,.31,.65,.60],[1.98,.68,.34,.59,.56]],body,{axles:[[zf,r],[zr,r]],openings:true});K.box(1.2,.12,2.7,black,0,.32,0,.02);
 // Targa roof, near-vertical rear glass and broad roll-hoop, removable roof panel.
 cabin(K,{rear:-.66,front:.72,roofR:-.54,roofF:.27,bw:.65,tw:.55,baseY:.69,roofY:1.19,material:black,glazing:g,fastback:true});for(const s of [-1,1]){plate(K,[[s*.67,.70,-.87],[s*.58,1.19,-.59],[s*.55,1.19,-.47],[s*.66,.70,-.48]],body);K.box(.27,.024,.31,body,s*.48,.68,1.57,.009);K.box(.22,.065,.05,paint(0xe7912d),s*.58,.54,1.98,.009);K.box(.32,.09,.055,paint(0x98151a),s*.49,.60,-2,.012);K.box(.06,.04,.13,black,s*.75,.67,-.38,.006);}K.box(1.37,.13,.12,black,0,.37,1.98,.018);K.box(1.37,.13,.12,black,0,.39,-1.98,.018);K.box(.74,.025,.53,black,0,.736,-1.02,.004);for(let i=0;i<8;i++)K.box(.65,.009,.021,silver,0,.75,-1.25+i*.059,.002);
 return {root,wheels:wheels(K,M,[[zf,r,track,.12,true],[zr,r,track,.12,false]],{rimColor:0xb0a6a0}),name:'PORSCHE 914 · RED',length:4.08,height:1.20,centre:.59,cockpit:{eye:[-.32,1.00,.05],fov:74}};}
export function stratosZero(M){const K=makeKit(M),root=K.root,body=paint(0x9c6238),black=dark(),g=glass(),r=.285,zf=1.11,zr=-1.11,track=1.53;
 // Long, low continuous wedge; glazing is a separate flat canopy, not a conventional roof.
 shell(K,[[-1.82,.76,.29,.74,.70],[-1.50,.90,.27,.79,.74],[-1.11,.91,.27,.79,.74],[-.48,.86,.24,.70,.66],[.42,.80,.22,.56,.52],[1.11,.79,.21,.42,.37],[1.58,.69,.19,.27,.24],[1.83,.61,.17,.20,.19]],body,{axles:[[zf,r],[zr,r]],openings:true});
 plate(K,[[-.66,.58,.47],[.66,.58,.47],[.48,.83,-.60],[-.48,.83,-.60]],g);plate(K,[[-.48,.83,-.60],[.48,.83,-.60],[.49,.79,-1.0],[-.49,.79,-1.0]],body);
 for(const s of [-1,1]){plate(K,[[s*.80,.52,.47],[s*.66,.58,.47],[s*.48,.83,-.60],[s*.78,.66,-.64]],g);K.tube([[s*.66,.58,.47],[s*.48,.83,-.60]],.012,body);plate(K,[[s*.50,.75,-.99],[s*.75,.74,-1.15],[s*.74,.69,-1.68],[s*.51,.71,-1.48]],black);for(let j=0;j<6;j++)K.box(.13,.011,.026,body,s*.63,.746-j*.005,-1.14-j*.08,.002);}
 K.box(1.22,.043,.065,black,0,.195,1.84,.004);for(const s of [-1,1]){K.box(.51,.034,.021,phys({color:0xf5e9c9,emissive:0x5c4e36,emissiveIntensity:.4}),s*.31,.212,1.87,.002);K.box(.59,.045,.032,paint(0x981013),s*.36,.56,-1.83,.004);}K.box(1.48,.17,.055,black,0,.39,-1.84,.009);
 return {root,wheels:wheels(K,M,[[zf,r,track,.12,true],[zr,r,track,.15,false]],{rimColor:0x484748}),name:'LANCIA STRATOS ZERO · BRONZE',length:3.74,height:.85,centre:.43,cockpit:{eye:[-.25,.63,-.29],fov:76}};}
export const prototypes=[['1 · Lamborghini 1R',tractor1],['2 · Lamborghini 2R',tractor2],['3 · Unimog Rally 68',rallyUnimog],['4 · Ford Escort 70',escort],['5 · Porsche 914',p914],['6 · Lancia Stratos Zero',stratosZero]];
