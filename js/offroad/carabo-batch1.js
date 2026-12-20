// Batch 1 workshop candidate; original module is retained unchanged.
// 10I: Carabo-specific loft, using the original 917's surface construction toolkit.
// metres, +z forward, +y up. Nominal cage 4.170 x 1.780 x .990; wheelbase 2.350.
// The published-in-chat specification is the dimensional target; detailed station positions remain modeling estimates.
import * as THREE from 'three';
import {recessRegion,ventBlade} from './recess-detail.js';
import {V2,PI,phys,makeKit,curve,arc2,loft,tyreParts,canvasTex,sidewallText,DETAIL} from './kit.js';
const ZF=1.175,ZR=-1.175,NOSE=2.079,TAIL=-2.079,RF=.2941,RR=.3121;
const AF=RF+.030,AR=RR+.030, FRONT=.006,REAR=.006;
const W=curve([[-2.079,.80],[-1.94,.85],[-1.48,.885],[-1.175,.89],[-.70,.872],[0,.858],[.65,.857],[1.175,.876],[1.55,.856],[1.88,.81],[2.079,.755]]);
const YB=curve([[-2.079,.195],[-1.85,.14],[-1.65,.095],[1.58,.095],[1.9,.14],[2.079,.205]]);
const WAIST=curve([[-2.079,.655],[-1.75,.718],[-1.175,.735],[-.8,.714],[-.25,.66],[.35,.608],[.78,.672],[1.02,.671],[1.175,.661],[1.34,.624],[1.52,.548],[1.85,.407],[2.079,.327]]);
const DECK=curve([[-2.079,.725],[-1.8,.759],[-1.35,.786],[-.98,.805],[-.71,.825],[-.36,.696],[.30,.635],[.8,.644],[1.02,.656],[1.175,.647],[1.34,.610],[1.52,.510],[1.65,.458],[2.079,.33]]);
// The glass/cabin follows its own height and width stations; the wedge shoulders remain separate from it.
const CANOPY=curve([[-2.079,.725],[-1.8,.759],[-1.35,.786],[-1.02,.805],[-.80,.883],[-.64,.971],[-.46,.99],[-.14,.985],[.02,.956],[.27,.866],[.55,.742],[.82,.644],[1.02,.656],[1.175,.647],[1.34,.610],[1.52,.510],[1.65,.458],[2.079,.33]]);
const EDGE=curve([[-2.079,.64],[-1.6,.65],[-1.02,.65],[-.8,.63],[-.6,.54],[-.16,.535],[.02,.56],[.3,.61],[.65,.67],[.82,.68],[1.175,.63],[1.6,.66],[2.079,.63]]);
const seg=n=>Math.max(3,Math.ceil(n*(DETAIL.low?.64:.90)));
const mid=(a,b,dx=0,dy=0)=>[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy];
function arch(z){let y=0;for(const [c,r,a] of [[ZF,RF,AF],[ZR,RR,AR]]){const d=Math.abs(z-c);if(d<a)y=Math.max(y,r+Math.sqrt(a*a-d*d));}return y;}
function section(z){
  const w=W(z),base=YB(z),a=arch(z),bo=Math.max(base,a),
    shoulder=Math.max(WAIST(z),bo+.022), xedge=Math.min(EDGE(z),w-.095),
    sill=[w-.048,bo], lower=[w-.007,bo+.009], flank=[w,Math.max(bo+.018,shoulder-.019)], crest=[w-.018,shoulder],
    ledge=[w-.066,shoulder+.008], foot=[Math.min(w-.09,Math.max(xedge+.025,w-.13)),DECK(z)],
    roof=[xedge,CANOPY(z)-.005], crown=[Math.max(.12,xedge-.18),CANOPY(z)-.001],center=[0,CANOPY(z)];
  // Seven small-radius/flat runs preserve Gandini's creases without faceted reflections. The fender shoulder may sit above the centre hood.
  return [arc2('lip',seg(5),sill,mid(sill,lower,.004,-.002),lower),arc2('flank',seg(12),lower,mid(lower,flank,.004),flank),
    arc2('crease',seg(6),flank,[w+.001,shoulder-.006],crest),arc2('ledge',seg(9),crest,mid(crest,ledge,0,.002),ledge),
    arc2('deck',seg(10),ledge,mid(ledge,foot,0,.003),foot),arc2('side',seg(15),foot,mid(foot,roof,.003),roof),
    arc2('roof',seg(10),roof,mid(roof,crown,0,.002),crown),arc2('centre',seg(8),crown,mid(crown,center),center)];
}
const CABSTART=-.90,CABEND=.81,TOPREAR=-.62,TOPFRONT=.02;
const screenEnd=x=>.82-.075*Math.min(1,(x/.69)**2);
function pick(id,z,y,x){
  if(z>=1.08 && z<=1.291 && x<.30 && ['roof','centre','side'].includes(id) && Array.from({length:5},(_,i)=>1.08+i*.048).some(a=>z>=a && z<=a+.019))return 'hoodSlot';
  if(z>1.99 && id!=='lip' && id!=='flank')return 'orange';
  if(id==='lip'||(id==='flank'&&y<.165))return 'sill';
  if(z>TOPFRONT+.012&&z<screenEnd(x)-.012&&['roof','centre'].includes(id))return 'glass';
  if(id==='side'&&z>CABSTART+.018&&z<CABEND-.018){
    const t=(y-DECK(z))/Math.max(.001,CANOPY(z)-.005-DECK(z));
    if(CANOPY(z)-DECK(z)>.045&&t>.07&&t<.93&&z<screenEnd(x)-.026&&z>-.87+Math.max(0,t)*.22)return 'glass';
  }
  if(z<-.94&&z>-1.93&&x<.635&&['side','roof','centre'].includes(id))return 'recess';
  if(z>-.90&&z<TOPREAR-.025&&x<.60&&['roof','centre'].includes(id))return 'glass';
  return 'paint';
}
function skin(){const zs=[NOSE,TAIL];for(let i=0;i<5;i++){const z=1.08+i*.048;zs.push(z,z+.019);}for(let z=TAIL;z<NOSE;z+=DETAIL.low?.028:.018)zs.push(z);for(const b of [CABSTART,CABEND,TOPREAR,TOPFRONT,-.94,-1.93,1.99,-.8,-.64,-.46,.82])zs.push(b-.001,b+.001);
 for(const [c,a] of [[ZF,AF],[ZR,AR]])for(let i=0,n=DETAIL.low?36:56;i<=n;i++)zs.push(c-a*Math.cos(i*PI/n));
 return loft({section,yb:YB,zs,pick,wellX:.43,front:FRONT,rear:REAR});}
function wheel(M,K,r,width){
 const g=new THREE.Group(),h=width/2,bead=.1651,face=h*.76;
 const tyre=tyreParts([[-h*.70,bead],[-h*.94,bead+.024],[-h,r-.041],[-h*.95,r-.014],[-h*.79,r-.002],[-h*.55,r],[h*.55,r],[h*.79,r-.002],[h*.95,r-.014],[h,r-.041],[h*.94,bead+.024],[h*.7,bead]]);
 K.add(tyre.carcass,M.rubber,0,0,0,g);
 const rim=phys({color:0xd8dce0,metalness:.95,roughness:.18}),center=phys({color:0x141416,metalness:.45,roughness:.42});
 const lathe=(p,m)=>K.add(new THREE.LatheGeometry(p.map(q=>V2(...q)),64).rotateZ(-PI/2),m,0,0,0,g);
 lathe([[bead,-h*.75],[bead-.009,-h*.68],[bead-.01,face-.055],[bead,face+.016],[bead-.004,face+.021],[bead-.016,face+.012],[bead-.023,face-.006]],rim);
 // True apertures in the dished wheel face, rather than dark cylinders stuck to a solid disc.
 const s=new THREE.Shape();s.absarc(0,0,.143,0,PI*2,false);
 for(let i=0;i<8;i++){const a=i*PI/4,p=new THREE.Path();p.absarc(.100*Math.cos(a),.100*Math.sin(a),.025,0,PI*2,true);s.holes.push(p);}
 const disk=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:16}).rotateY(PI/2);
 K.add(disk,center,face-.046,0,0,g);K.cyl(.057,.057,.022,center,face-.023,0,0,'x',40,g);
 K.cyl(.023,.023,.024,M.chrome,face-.008,0,0,'x',32,g);
 for(let i=0;i<5;i++){const a=i*PI*2/5;K.cyl(.007,.007,.009,M.chrome,face-.009,.040*Math.cos(a),.040*Math.sin(a),'x',12,g);}
 K.cyl(.127,.127,.010,M.alloy,-h*.28,0,0,'x',48,g);
 // Period road tyre: longitudinal grooves indicated by narrow recessed-dark rings near the tread.
 for(const t of [-.52,0,.52])K.torus(r-.001,.0014,M.dark,t*h,0,0,'x',g,72);
 sidewallText(K,g,bead+.024,Math.min(r-.020,bead+.085),h+.001,[['PIRELLI',0],['PIRELLI',180]],'rgba(150,148,140,.70)',.61);
 K.cyl(.004,.005,.021,M.chrome,face+.006,.131,0,'x',12,g);
 return g;
}
export function build(M,{paint='{}'}={}){
 const L=paint.startsWith('{')?JSON.parse(paint):{},K=makeKit(M),{add,box,cyl,tube,torus}=K;
 const body=phys({color:L.base||'#4ba13e',metalness:.65,roughness:.12,clearcoat:1,clearcoatRoughness:.04,iridescence:.18,iridescenceIOR:1.35,iridescenceThicknessRange:[180,290],envMapIntensity:1.25});
 const orange=phys({color:'#ff5a00',metalness:0,roughness:.20,clearcoat:.85});
 const sill=phys({color:'#1a1a1d',metalness:.10,roughness:.70});
 M.glass.color.set('#c8a860');M.glass.metalness=.15;M.glass.roughness=.05;M.glass.opacity=.42;M.glass.ior=1.52;M.glass.side=THREE.DoubleSide;
 // Reuse the original 917's positional normal-perturbation technique, with a
 // smaller amplitude for the Carabo's deliberately straight, crisp show-car surfaces.
 body.onBeforeCompile=sh=>{
   sh.vertexShader='varying vec3 vCarabo;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCarabo = position;');
   const ripple='vec3 q = vCarabo * 9.0; vec3 w = vec3(sin(q.y * 1.7 + q.z * 2.3) + sin(q.z * 3.1 - q.x * 1.3), sin(q.z * 1.9 + q.x * 2.7) + sin(q.x * 2.9 + q.y * 1.1), sin(q.x * 2.1 + q.y * 3.3) + sin(q.y * 2.5 - q.z * 1.7)); w = (normalMatrix * w);';
   sh.fragmentShader='varying vec3 vCarabo;\nuniform mat3 normalMatrix;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+ripple+'\nnormal = normalize(normal + (w - dot(w, normal) * normal) * .003);').replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\nclearcoatNormal = normalize(clearcoatNormal + (w - dot(w, clearcoatNormal) * clearcoatNormal) * .003);');
 };body.customProgramCacheKey=()=> 'carabo-fiberglass-v2';
 const S=skin(), mats={paint:body,cap:body,under:sill,orange,glass:M.glass,recess:M.dark,sill};
 // Lower the actual vent region instead of painting a black patch at deck height.
 // Keep its perimeter in the original loft and join it to the recessed tray with return walls.
 for(const [id,g] of Object.entries(S.geo)){
  if(id==='hoodSlot'){recessRegion(K,g,M.dark,sill,.012);continue;}
  if(id==='recess'){
   const pos=g.getAttribute('position'),idx=g.getIndex(),edges=new Map(),wallP=[],wallI=[],depth=.040;
   const pt=i=>[pos.getX(i),pos.getY(i),pos.getZ(i)];
   const key=p=>p.map(v=>Math.round(v*100000)).join(',');
   const edge=(a,b)=>{const ka=key(a),kb=key(b);if(ka===kb)return;const k=ka<kb?ka+'|'+kb:kb+'|'+ka;const e=edges.get(k);if(e)e.n++;else edges.set(k,{a,b,n:1});};
   for(let i=0;i<(idx?idx.count:pos.count);i+=3){const a=pt(idx?idx.getX(i):i),b=pt(idx?idx.getX(i+1):i+1),c=pt(idx?idx.getX(i+2):i+2);edge(a,b);edge(b,c);edge(c,a);}
   for(const {a,b,n} of edges.values())if(n===1){const j=wallP.length/3;wallP.push(...a,...b,b[0],b[1]-depth,b[2],a[0],a[1]-depth,a[2]);wallI.push(j,j+1,j+2,j,j+2,j+3);}
   for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)-depth);pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   const ret=new THREE.BufferGeometry();ret.setAttribute('position',new THREE.Float32BufferAttribute(wallP,3));ret.setIndex(wallI);ret.computeVertexNormals();
   add(ret,phys({color:0x1a1a1d,roughness:.82,metalness:.16,side:THREE.DoubleSide}));
  }
  const m=mats[id]||body;const o=add(g,m);if(id==='glass')o.castShadow=false;
 }
 // Conform thin details to the skin, with the exact surface coordinates returned by the loft.
 const top=(x,z,off=.003)=>[x,S.topY(z,x)+off,z];
 const flank=(s,z,y,off=.003)=>[s*(S.sideX(z,y)+off),y,z];
 const pathTop=(z0,z1,x,n=32,off=.004)=>Array.from({length:n+1},(_,i)=>top(x,z0+(z1-z0)*i/n,off));
 const panel=(p,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();add(g,m);};
 const faceStrip=(x0,x1,y0,y1,m,front=true)=>{const f=front?S.noseZ:S.tailZ,sgn=front?1:-1,P=[],I=[];for(let i=0;i<=48;i++){const x=x0+(x1-x0)*i/48;for(const y of [y0,y1])P.push(x,y,f(x,y)+sgn*.003);}for(let i=0;i<48;i++){const a=2*i;I.push(...(front?[a,a+2,a+1,a+1,a+2,a+3]:[a,a+1,a+2,a+1,a+3,a+2]));}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,m);};
 // Thin rubber and satin-metal surrounds follow the actual canopy; the glass
 // itself stays part of the shared shell, rather than a box placed on the roof.
 const gasket=phys({color:0x20211b,roughness:.76}),satin=phys({color:0x9b9987,metalness:.78,roughness:.32});
 const run=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));
 const roofEdge=(z)=>Math.min(EDGE(z),W(z)-.095);
 const glassFront=run(-.66,.66,72,x=>{const z=screenEnd(x)-.012;return top(x,z,.003);});
 const glassTop=run(-roofEdge(TOPFRONT+.013),roofEdge(TOPFRONT+.013),56,x=>top(x,TOPFRONT+.013,.003));
 for(const p of [glassFront,glassTop]){tube(p,.004,gasket,{bend:.009,cap:false});tube(p.map(([x,y,z])=>[x,y+.003,z]),.0014,satin,{bend:.009,cap:false});}
 for(const sd of [-1,1]){
   const topLine=run(-.65,.73,64,z=>top(sd*roofEdge(z),z,.004));
   tube(topLine,.0032,gasket,{bend:.006,cap:false});
   const sillLine=run(-.78,.70,56,z=>{const y=DECK(z)+Math.max(.003,(CANOPY(z)-.005-DECK(z))*.07);return flank(sd,z,y,.003);});
   tube(sillLine,.003,gasket,{bend:.007,cap:false});
 }
 // Low-profile windshield wiper parked along the lower edge, on the actual glass.
 for(const sd of [-1,1]){const a=top(sd*.08,.744,.006),b=top(sd*.28,.671,.007),c=top(sd*.49,.676,.008);tube([a,b],.0032,M.black,{bend:.006});tube([b,c],.0038,M.black,{bend:.006});}
 // Orange nose and thin dark chin. Closed concealed headlamp panels follow the bonnet.
 faceStrip(-.733,.733,.266,.325,orange);faceStrip(-.70,.70,.21,.256,sill);
 for(const s of [-1,1]){
   const x=s*.48;for(const xx of [x-.17,x+.17])tube(pathTop(1.72,1.985,xx,16),.0022,M.dark,{cap:false,bend:.006});
   for(const z of [1.72,1.985])tube(Array.from({length:25},(_,i)=>top(x-.17+i*.34/24,z,.004)),.0022,M.dark,{cap:false,bend:.006});
   faceStrip(s>0?.48:-.68,s>0?.68:-.48,.248,.263,M.amber);
 }
 // Hood cooling slots, on the bonnet rather than floating above it.
 for(let i=0;i<5;i++){const z=1.08+i*.048+.0095;ventBlade(K,S.topY,z,.285,.010,.001,sill);}
 // Each engine-deck louver is a folded, closed section. Sample the sculpted deck
 // across its width, so the blade edges do not float above or sink into the body.
 for(let i=0;i<9;i++){
   const z=-1.03-i*.094,w=.604;
   const n=DETAIL.low?14:30, P=[],I=[];
   for(let j=0;j<=n;j++){const x=-w+2*w*j/n;const y0=S.topY(z+.034,x),y1=S.topY(z-.027,x);P.push(x,y0+.006,z+.034,x,y1+.020,z-.027,x,y1+.004,z-.034,x,y0+.002,z+.034);}
   for(let j=0;j<n;j++)for(let k=0;k<4;k++){const a=j*4+k,b=j*4+(k+1)%4,c=(j+1)*4+(k+1)%4,d=(j+1)*4+k;I.push(a,b,c,a,c,d);}
   I.push(0,2,1,0,3,2,n*4,n*4+1,n*4+2,n*4,n*4+2,n*4+3);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,sill);
   tube(run(-w,w,n,x=>[x,S.topY(z-.027,x)+.020,z-.027]),.0014,M.trim,{cap:false});
   // Low-profile mounting tabs and fixings, recessed between each blade and the tray.
   for(const sd of [-1,1]){const x=sd*.57,y=S.topY(z,x);box(.032,.027,.043,sill,x,y-.015,z,.003);cyl(.0045,.0045,.003,satin,x,y+.004,z+.018,'y',12);}

 }
 for(const s of [-1,1]){
   const q=Array.from({length:41},(_,i)=>{const z=-1.91+i*.96/40;return top(s*.638,z,.004);});tube(q,.0038,M.dark,{cap:false,bend:.008});
   // Scissor-door shut lines and lower rocker seam, sampled along the real outer surface.
   const seam=[[.73,WAIST(.73)-.020],[.55,.45],[-.48,.405],[-.78,WAIST(-.78)-.025]];
   const pts=[];for(let j=0;j<seam.length-1;j++)for(let i=0;i<16;i++){const t=i/16,z=seam[j][0]+(seam[j+1][0]-seam[j][0])*t,y=seam[j][1]+(seam[j+1][1]-seam[j][1])*t;pts.push(flank(s,z,y));}pts.push(flank(s,...seam[3]));tube(pts,.0016,M.dark,{cap:false,bend:.009});
   const hinge=Array.from({length:30},(_,i)=>{const z=.75-(.75+.13)*i/29;return top(s*Math.min(.70,EDGE(z)+.010),z,.006);});tube(hinge,.003,M.dark,{cap:false,bend:.006});
   const at=flank(s,-.46,.63,.007);box(.012,.022,.10,M.dark,...at,.004);
   // Wheel-opening edge follows the same analytic arch that cuts the body.
   for(const [c,r,a] of [[ZF,RF,AF],[ZR,RR,AR]]){const p=Array.from({length:49},(_,i)=>{const t=i*PI/48,z=c-a*Math.cos(t),y=r+a*Math.sin(t);return [s*(W(z)-.048),Math.max(YB(z),y)+.003,z];});tube(p,.0024,body,{cap:false,bend:.006});}
 }
 // Rear face and recessed lamp/grille detail, constrained to the nominal tail plane.
 faceStrip(-.70,.70,.37,.61,M.dark,false);faceStrip(-.69,.69,.63,.684,sill,false);
 for(let i=0;i<5;i++)faceStrip(-.67,.67,.392+i*.039,.397+i*.039,M.trim,false);
 for(const s of [-1,1]){const l=s>0?.45:-.67,r=s>0?.67:-.45;faceStrip(l,r,.552,.602,M.red,false);faceStrip(l,r,.525,.547,M.amber,false);for(let i=0;i<5;i++){const x=l+.016+i*(r-l-.03)/4;faceStrip(x,x+.003,.553,.601,M.dark,false);}}
 for(const x of [-.105,.105]){const z=-2.041;cyl(.034,.034,.073,M.chrome,x,.235,z,'z',40);cyl(.027,.027,.003,M.dark,x,.235,z-.038,'z',32);}
 // Tail lens micro-ribs and fine perimeter trim; inset rear identification.
 for(const sd of [-1,1]){const x0=sd>0?.45:-.67,x1=sd>0?.67:-.45;
   for(let i=1;i<12;i++){const x=x0+(x1-x0)*i/12;faceStrip(x,x+.0015,.554,.599,M.red,false);}
   const p=[[x0,.552],[x1,.552],[x1,.602],[x0,.602]].map(([x,y])=>[x,y,S.tailZ(x,y)-.005]);tube(p,.0025,M.black,{closed:true,bend:.006,cap:false});
 }
 K.label(.30,.039,(g,w,h)=>{g.font=`600 ${h*.69}px Arial`;g.fillStyle='#dad5c9';g.textAlign='center';g.textBaseline='middle';g.fillText('C A R A B O',w/2,h/2);},0,.622,S.tailZ(0,.622)-.006,{ry:PI,px:512,metal:.72});
 // Period-specific interior. The dashboard and seat forms are below the actual canopy.
 const cloth=phys({color:0x2a2825,roughness:.82}), leather=phys({color:0x161716,roughness:.63});
 box(1.28,.034,1.43,sill,0,.165,-.06,.012);box(.17,.22,1.03,leather,0,.29,-.08,.038);
 for(const x of [-.31,.31]){
   box(.39,.11,.48,cloth,x,.244,-.23,.054);const back=box(.40,.44,.105,cloth,x,.46,-.46,.053);back.rotation.x=-.27;
   for(const s of [-1,1]){box(.073,.105,.48,leather,x+s*.167,.295,-.23,.032);const b=box(.073,.40,.10,leather,x+s*.17,.46,-.45,.032);b.rotation.x=-.27;}
   for(let i=0;i<6;i++){
     const z=-.422+i*.068;box(.254,.006,.008,leather,x,.302,z,.003);
     for(const sd of [-1,1])box(.007,.006,.060,leather,x+sd*.125,.302,z+.028,.002);
   }
   // Separate stitched backrest insert, reclined with the backrest rather than a flat floating overlay.
   for(let i=0;i<6;i++){
     const y=.302+i*.052,z=-.405+Math.tan(.27)*(y-.46);
     const rib=box(.242,.040,.012,cloth,x,y,z,.005);rib.rotation.x=-.27;
   }
 }
 box(1.22,.10,.26,leather,0,.51,.63,.035);box(.47,.105,.095,sill,-.30,.575,.48,.025);
 // Separate dash brow, glovebox seam, vents and sill trim; keep all below sightline.
 box(.50,.025,.12,leather,-.30,.634,.491,.012);
 box(.36,.058,.012,sill,.33,.522,.493,.006);
 box(.082,.008,.014,M.chrome,.33,.539,.483,.002);tube([[.23,.566,.479],[.23,.579,.466],[.45,.579,.466],[.45,.566,.479]],.004,M.trim,{bend:.008,cap:false});
 for(const x of [-.52,.52]){box(.122,.026,.058,sill,x,.566,.62,.005);for(let i=0;i<5;i++)box(.002,.006,.046,M.trim,x-.044+i*.022,.581,.62,.001);}
 for(const sd of [-1,1]){box(.026,.13,.94,leather,sd*.625,.30,-.06,.012);box(.028,.028,.52,sill,sd*.635,.392,-.02,.008);}
 
 const gaugeTex=canvasTex(256,256,g=>{g.fillStyle='#141615';g.fillRect(0,0,256,256);g.strokeStyle='#e9e4d5';g.lineWidth=3;for(let i=0;i<41;i++){const a=.75*PI+i*1.5*PI/40;g.beginPath();g.moveTo(128+Math.cos(a)*(i%5?96:84),128+Math.sin(a)*(i%5?96:84));g.lineTo(128+Math.cos(a)*114,128+Math.sin(a)*114);g.stroke();}g.fillStyle='#e9e4d5';g.font='17px Arial';g.textAlign='center';g.fillText('VEGLIA',128,184);g.strokeStyle='#f45b35';g.lineWidth=5;g.beginPath();g.moveTo(128,128);g.lineTo(66,81);g.stroke();});
 const gauge=new THREE.MeshStandardMaterial({map:gaugeTex,roughness:.55});
 for(const [x,r] of [[-.43,.055],[-.30,.055],[-.17,.036]]){cyl(r,r,.018,M.chrome,x,.58,.462,'z',40);const d=add(new THREE.CircleGeometry(r-.006,40),gauge,x,.58,.451);d.rotation.y=PI;}
 for(let i=0;i<5;i++){cyl(.008,.008,.015,M.chrome,.08+i*.048,.53,.49,'z',12);box(.018,.025,.006,M.dark,.08+i*.048,.49,.48,.002);}
 const steer=new THREE.Group();steer.position.set(-.31,.545,.27);steer.rotation.x=.28;K.root.add(steer);torus(.145,.014,leather,0,0,0,'z',steer,64);cyl(.04,.04,.027,M.chrome,0,0,0,'z',32,steer);
 for(const a of [0,PI,-PI/2])box(.106,.025,.012,M.alloy,.082*Math.cos(a),.082*Math.sin(a),0,.003,steer).rotation.z=a;
 cyl(.009,.012,.16,M.chrome,0,.44,-.03,'y',24);add(new THREE.SphereGeometry(.026,24,16),leather,0,.52,-.03);
 for(const x of [-.40,-.30,-.20])box(.052,.082,.013,M.alloy,x,.24,.73,.005).rotation.x=-.38;
 // Four rotating hubs, sized from the supplied 215/60 and 245/60 R13 tyres.
 const wheels=[];for(const [z,r,width,track] of [[ZF,RF,.215,1.35],[ZR,RR,.245,1.41]]){const w=wheel(M,K,r,width);for(const s of [-1,1]){const n=w.clone();n.position.set(s*track/2,r,z);if(s<0)n.rotation.y=PI;K.root.add(n);wheels.push({node:n,of:w,front:z>0,r});}}
 return {root:K.root,wheels,steer,cockpit:{eye:[-.31,.825,-.24],look:[-.31,.60,2],fov:74},name:'Alfa Romeo Carabo',sub:'1968 · fender and cockpit refinement / visual test',length:4.170,height:.990,centre:.5,road:true};
}
