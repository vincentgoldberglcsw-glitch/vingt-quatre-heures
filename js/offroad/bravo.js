// Lamborghini Bravo (Bertone, 1974), from the owner's references: the olive-green three-view render
// docs/references/images/05/FFEB00BC-8550-4C3D-BDFA-ECCABF65E473.jpg and the scene "Olive Green Concept Car on Misty Mountain Road.jpg".
// The owner's archive gives no dimensions. Overall size uses the car's published figures (length 3.78 m, width 1.88 m,
// height 1.035 m, wheelbase 2.25 m): PROVISIONAL. Station heights and widths are read from the renders and are estimates.
// Follows the references: flat low wedge, olive-green metallic, louvred panel in the bonnet between two concealed-headlamp
// covers, black nose slot with corner lamps, very raked screen, black louvred C-pillar and engine deck, black tail panel,
// five-hole dished alloy wheels. Built with the shared loft, like the Carabo. +z forward, metres, y=0 ground.
import * as THREE from 'three';
import {V2,PI,phys,makeKit,curve,arc2,loft,tyreParts,canvasTex,DETAIL} from './kit.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
// Geometry candidate: keep 2250 mm axle baseline; nominal tyres 195/50R15 and 275/40R15.
// Source: RM Sotheby's 2011 Bertone sale; LamboCars P114 spec (track/tyres). Side photograph is near-side, not calibrated.
const ZF=1.125,ZR=-1.125,NOSE=1.925,TAIL=-1.855,RF=.288,RR=.3005,AF=RF+.032,AR=RR+.035;
// LP400 lesson: preserve every hard station, use piecewise straight longitudinal lines.
const KEYS=new Set();const linear=pts=>{const k=[...pts].sort((a,b)=>a[0]-b[0]);k.forEach(p=>KEYS.add(p[0]));return z=>{if(z<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(z<=k[i][0])return k[i-1][1]+(k[i][1]-k[i-1][1])*(z-k[i-1][0])/(k[i][0]-k[i-1][0]);return k.at(-1)[1];};};
// Superamerica-style shape-preserving longitudinal guide curves. Keep the roof/screen design breaks explicit.
const sculpt=pts=>{pts.forEach(p=>KEYS.add(p[0]));return curve(pts);};
const W=sculpt([[TAIL,.86],[-1.6,.925],[-1.125,.94],[-.5,.928],[.3,.918],[1.125,.922],[1.6,.885],[NOSE,.80]]);
const YB0=sculpt([[TAIL,.24],[-1.62,.17],[-1.35,.125],[.95,.125],[1.40,.145],[1.70,.185],[NOSE,.225]]);
const WAIST0=sculpt([[TAIL,.68],[-1.42,.72],[-.82,.74],[-.42,.735],[.30,.72],[.92,.70],[1.125,.68],[1.40,.64],[1.67,.54],[NOSE,.445]]); // fender tops stand over the front wheels
const DECK0=sculpt([[TAIL,.68],[-1.42,.735],[-.82,.75],[-.42,.735],[.30,.72],[.92,.705],[1.125,.685],[1.40,.635],[1.67,.535],[NOSE,.45]]);
const CANOPY0=linear([[TAIL,.685],[-1.60,.745],[-.98,.88],[-.46,1.015],[-.31,1.035],[.27,1.035],[1.17,.704],[1.40,.635],[1.67,.535],[NOSE,.455]]);
const EDGE=sculpt([[TAIL,.80],[-1.25,.75],[-.70,.65],[-.46,.60],[.27,.59],[1.17,.71],[1.45,.70],[1.70,.74],[NOSE,.80]]); // bonnet recessed between the raised front fenders
const SCREEN0=.27,SCREEN1=1.17,SIDE0=-.44,SIDE1=1.10,PILLAR0=-.93;
const REAR_ARCH=sculpt([[-1.54,YB0(-1.54)],[-1.48,.32],[-1.40,.51],[-1.31,.605],[-1.18,.638],[-1.02,.59],[-.88,.49],[-.73,YB0(-.73)]]);
const seg=n=>Math.max(3,Math.ceil(n*(DETAIL.low?.64:.9)));
const mid=(a,b,dx=0,dy=0)=>[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy];
const sat=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=sat(t);return t*t*(3-2*t);};
// Superamerica architecture transplant. Owner absolute station targets precede lofting.
// Unresolved rear controls appear to cross a recess; preserved in full, not used as the outer envelope pending review.
export const OWNER_UPPER_RAW=Object.freeze([[-724,480],[-681,497],[-638,513],[-597,528],[-556,542],[-513,559],[-470,576],[-427,591],[-384,606],[-341,621],[-298,636],[-257,646],[-216,656],[-173,668],[-130,679],[-87,692],[-44,705],[-1,719],[42,733],[83,747],[124,761],[167,779],[210,797],[230,803],[249,809],[249,809],[281,822],[313,834],[346,845],[378,856],[413,869],[447,882],[479,893],[511,903],[544,916],[576,929],[609,942],[641,955],[673,966],[705,977],[738,990],[770,1002],[802,1015],[834,1028],[867,1033],[899,1037],[931,1037],[963,1037],[996,1037],[1028,1037],[1063,1037],[1097,1037],[1130,1037],[1162,1037],[1194,1037],[1226,1037],[1259,1037],[1291,1037],[1323,1037],[1355,1037],[1388,1037],[1420,1037],[1452,1033],[1484,1028],[1517,1024],[1549,1020],[1582,1013],[1614,1007],[1646,876],[1678,744],[1689,744],[1700,744],[1700,744],[1732,744],[1764,744],[1797,746],[1829,748],[1861,841],[1893,933],[1926,924],[1958,916],[1993,907],[2027,899],[2060,890],[2092,882],[2124,876],[2156,869],[2189,860],[2221,852],[2253,846],[2285,839],[2318,832],[2350,826],[2382,820],[2414,813],[2447,804],[2479,796],[2512,789],[2544,783],[2576,777],[2608,770],[2643,761],[2677,753],[2710,746],[2742,740],[2774,734],[2806,727],[2839,718],[2871,710],[2903,704],[2935,697]]);
export const OWNER_LOWER_RAW=Object.freeze([[-724,274],[-681,253],[-638,231],[-597,221],[-556,210],[-513,196],[-470,181],[-398,288],[-326,394],[-312,418],[-299,441],[-285,459],[-272,476],[-240,502],[-209,528],[-172,548],[-137,562],[-96,574],[-57,579],[-15,581],[24,578],[69,570],[110,555],[161,529],[207,491],[249,490],[273,410],[305,340],[312,316],[382,221],[447,128],[479,128],[511,128],[544,128],[576,128],[609,128],[641,128],[673,128],[705,128],[738,128],[770,128],[802,128],[834,128],[867,128],[899,128],[931,128],[963,128],[996,128],[1028,128],[1063,128],[1097,128],[1130,128],[1162,128],[1194,128],[1226,128],[1259,128],[1291,128],[1323,128],[1355,128],[1388,128],[1420,128],[1452,128],[1484,128],[1517,128],[1549,128],[1582,128],[1614,128],[1646,128],[1678,128],[1689,128],[1700,128],[1700,128],[1732,128],[1764,128],[1797,128],[1829,128],[1861,178],[1893,227],[1926,332],[1958,434],[1993,486],[2027,537],[2060,563],[2092,589],[2124,602],[2156,615],[2189,622],[2221,628],[2253,632],[2285,636],[2318,634],[2350,632],[2382,624],[2414,615],[2447,587],[2479,559],[2512,511],[2544,464],[2576,387],[2608,309],[2643,235],[2677,163],[2710,170],[2742,176],[2774,185],[2806,193],[2839,204],[2871,214],[2903,223],[2935,232]]);
export const UNRESOLVED_REAR_UPPER=Object.freeze([[1646,876],[1678,744],[1689,744],[1700,744],[1732,744],[1764,744],[1797,746],[1829,748],[1861,841]]);
const toZ=points=>points.map(([s,y])=>[ZF-s/1000,y/1000]);
const CANOPY=sculpt([[TAIL,.685],...toZ([[-724,480],[-681,497],[-638,513],[-597,528],[-556,542],[-513,559],[-470,576],[-427,591],[-384,606],[-341,621],[-298,636],[-257,646],[-216,656],[-173,668],[-130,679],[-87,692],[-44,705],[-1,719],[42,733],[83,747],[124,761],[167,779],[210,797],[230,803],[249,809],[281,822],[313,834],[346,845],[378,856],[413,869],[447,882],[479,893],[511,903],[544,916],[576,929],[609,942],[641,955],[673,966],[705,977],[738,990],[770,1002],[802,1015],[834,1028],[867,1033],[899,1037],[931,1037],[963,1037],[996,1037],[1028,1037],[1063,1037],[1097,1037],[1130,1037],[1162,1037],[1194,1037],[1226,1037],[1259,1037],[1291,1037],[1323,1037],[1355,1037],[1388,1037],[1420,1037],[1452,1033],[1484,1028],[1517,1024],[1549,1020],[1582,1013],[1614,1007],[1893,933],[1926,924],[1958,916],[1993,907],[2027,899],[2060,890],[2092,882],[2124,876],[2156,869],[2189,860],[2221,852],[2253,846],[2285,839],[2318,832],[2350,826],[2382,820],[2414,813],[2447,804],[2479,796],[2512,789],[2544,783],[2576,777],[2608,770],[2643,761],[2677,753],[2710,746],[2742,740],[2774,734],[2806,727],[2839,718],[2871,710],[2903,704],[2935,697]]),[NOSE,.455]]);
const YB=sculpt([[TAIL,.24],...toZ([[-724,274],[-681,253],[-638,231],[-597,221],[-556,210],[-513,196],[-470,181],[447,128],[1829,128],[2677,163],[2710,170],[2742,176],[2774,185],[2806,193],[2839,204],[2871,214],[2903,223],[2935,232]]),[NOSE,.225]]);
const deckDelta=z=>Math.max(-.10,Math.min(.06,CANOPY(z)-CANOPY0(z)));
const DECK=z=>Math.min(CANOPY(z)-.014,DECK0(z)+deckDelta(z)*(z>1.17?1:z<-.93?.35:.15));
const WAIST=z=>Math.min(CANOPY(z)-.012,WAIST0(z)+deckDelta(z)*(z>1.17?1:z<-.93?.30:.12));
const ownerFrontArch=sculpt([[1.54,YB(1.54)],...toZ([[-398,288],[-326,394],[-312,418],[-299,441],[-285,459],[-272,476],[-240,502],[-209,528],[-172,548],[-137,562],[-96,574],[-57,579],[-15,581],[24,578],[69,570],[110,555],[161,529],[207,491],[249,490],[273,410],[305,340],[312,316],[382,221]]),[.70,YB(.70)]]);
const ownerRearArch=sculpt([[-1.56,YB(-1.56)],...toZ([[1861,178],[1893,227],[1926,332],[1958,434],[1993,486],[2027,537],[2060,563],[2092,589],[2124,602],[2156,615],[2189,622],[2221,628],[2253,632],[2285,636],[2318,634],[2350,632],[2382,624],[2414,615],[2447,587],[2479,559],[2512,511],[2544,464],[2576,387],[2608,309],[2643,235]]),[-.70,YB(-.70)]]);
function arch(z){const d=Math.abs(z-ZF),dr=Math.abs(z-ZR);
 const safe=(d,r)=>d<r+.008?r+Math.sqrt((r+.008)**2-d*d):0;
 return Math.max(z>=.70&&z<=1.54?ownerFrontArch(z):0,z>=-1.56&&z<=-.70?ownerRearArch(z):0,safe(d,RF),safe(dr,RR));}
// Actual seven-arc panel construction copied from f400.js with Bravo-specific section landmarks.
function section(z){
 const w=W(z),a=arch(z),bo=Math.max(YB(z),a),h=CANOPY(z);
 const yw=Math.min(h-.003,Math.max(WAIST(z),a+.020)),yc=Math.max(bo+.006,Math.min(yw-.008,bo+(yw-bo)*.48));
 const xw=Math.min(w-.028,Math.max(EDGE(z)+.065,w-.065));
 const sill=[w-.070,bo],c=[w,yc],sh=[w-.042,Math.max(yc+.003,yw-.023)],top=[xw,yw];
 const p6=[Math.min(xw-.018,Math.max(EDGE(z)+.024,w-.105)),Math.min(h-.004,Math.max(DECK(z),bo+.018))];
 const p7=[Math.min(EDGE(z),p6[0]-.015),Math.max(p6[1],h-.004)],p8=[Math.max(.08,p7[0]*.48),h-.001],p9=[0,h];
  return [arc2('low', DETAIL.low?3:9, sill, [w - .006, bo + (yc - bo) * .38], c), arc2('up', DETAIL.low?5:12, c, mid(c, sh, .03), sh), arc2('sh', DETAIL.low?5:12, sh, [w - .055, yw + .008], top),
    arc2('led', DETAIL.low?3:5, top, mid(top, p6, 0, .012), p6), arc2('side', DETAIL.low?11:25, p6, [Math.min(p6[0],Math.max(p7[0],mid(p6,p7,.022,.006)[0])),mid(p6,p7,.022,.006)[1]], p7), arc2('roofo', DETAIL.low?4:10, p7, [p7[0] - (p7[0] - p8[0]) * .28, Math.min(h,p8[1] + .005)], p8), arc2('roofc', DETAIL.low?4:11, p8, mid(p8, p9, 0, Math.min(.008,(h-p8[1])*.5)), p9)];
}
const screenEnd=x=>SCREEN1-.08*Math.min(1,(x/.72)**2);
function pick(id,z,y,x){
 if((id==='low'||id==='up')&&y<.17)return 'sill';
 if(z>SCREEN0+.01&&z<screenEnd(x)-.01&&['roofo','roofc'].includes(id))return 'glass';
 if(id==='side'&&z>SIDE0&&z<SIDE1){const t=(y-DECK(z))/Math.max(.001,CANOPY(z)-.004-DECK(z));if(CANOPY(z)-DECK(z)>.05&&t>.08&&t<.94&&z<screenEnd(x)-.03)return 'glass';}
 if(id==='side'&&z>PILLAR0&&z<SIDE0-.02&&CANOPY(z)-DECK(z)>.05)return 'recess';
 if(z<-.50&&z>-1.62&&x<.60&&['roofo','roofc'].includes(id))return 'recess';
 return 'paint';}
// thin out the stations: rings closer than gap to a kept one leave sliver faces that streak in reflections. keep[] always stay (material edges).
function evenZ(zs,keep,gap){const K=keep.map(k=>+k.toFixed(4)),out=[...K];for(const z of [...new Set(zs.map(v=>+v.toFixed(4)))].sort((a,b)=>a-b))if(out.every(k=>Math.abs(k-z)>=gap))out.push(z);return out;}
function skin(){const zs=[];for(let z=TAIL;z<NOSE;z+=DETAIL.low?.028:.016)zs.push(z);
 const keep=[NOSE,TAIL,...KEYS].filter(z=>z>=TAIL&&z<=NOSE);for(const b of [SCREEN0,SCREEN1,SIDE0,SIDE1,PILLAR0,-.50,-1.62])keep.push(b-.001,b+.001);
 for(const [c,a] of [[ZF,AF],[ZR,AR]])for(let i=0,n=DETAIL.low?36:56;i<=n;i++)zs.push(c-a*Math.cos(i*PI/n));
 return loft({zs:evenZ(zs,keep,DETAIL.low?.012:.008),section,yb:YB,pick,wellX:.60,wellInset:.05,front:.008,rear:.008});} // inner well wall sits under the fender tops: the bonnet between them is lower than the arches
function wheel(M,K,r,width){const g=new THREE.Group(),h=width/2,bead=.1905,face=h*.74;
 const tyre=tyreParts([[-h*.70,bead],[-h*.94,bead+.024],[-h,r-.042],[-h*.95,r-.014],[-h*.79,r-.002],[-h*.55,r],[h*.55,r],[h*.79,r-.002],[h*.95,r-.014],[h,r-.042],[h*.94,bead+.024],[h*.7,bead]]);
 K.add(tyre.carcass,M.rubber,0,0,0,g);for(const t of [-.5,0,.5])K.torus(r-.001,.0015,M.dark,t*h,0,0,'x',g,72);
 const rim=phys({color:0xc9ccce,metalness:.92,roughness:.24}),lathe=(p,m)=>K.add(new THREE.LatheGeometry(p.map(q=>V2(...q)),64).rotateZ(-PI/2),m,0,0,0,g);
 lathe([[bead,-h*.75],[bead-.01,-h*.65],[bead-.01,face-.05],[bead,face+.012],[bead-.005,face+.018],[bead-.02,face+.006],[bead-.03,face-.02]],rim);
 // dished face with five round holes, as in the references
 const s=new THREE.Shape();s.absarc(0,0,.152,0,PI*2,false);for(let i=0;i<5;i++){const a=i*2*PI/5+PI/2,p=new THREE.Path();p.absarc(.098*Math.cos(a),.098*Math.sin(a),.036,0,PI*2,true);s.holes.push(p);}
 K.add(new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,curveSegments:20}).rotateY(PI/2),rim,face-.05,0,0,g);
 K.add(new THREE.LatheGeometry([[.062,0],[.058,.01],[.03,.024],[0,.026]].map(q=>V2(...q)),40).rotateZ(-PI/2),rim,face-.036,0,0,g);
 K.cyl(.032,.032,.02,M.dark,face-.004,0,0,'x',24,g);for(let i=0;i<5;i++){const a=i*2*PI/5;K.cyl(.007,.007,.012,M.chrome,face-.006,.05*Math.cos(a),.05*Math.sin(a),'x',10,g);}
 K.cyl(.14,.14,.01,M.dark,-h*.3,0,0,'x',40,g);
 return g;}
export function build(M,{paint}={}){
 const K=makeKit(M),{add,box,cyl,tube,torus}=K;
 const body=phys({color:paint||'#76844a',metalness:.48,roughness:.24,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.2});
 const sill=phys({color:'#18191a',metalness:.1,roughness:.7}),satin=phys({color:0x96978f,metalness:.8,roughness:.3});
 M.glass.color.set('#3a4a4a');M.glass.metalness=0;M.glass.roughness=.045;M.glass.clearcoatRoughness=.035;M.glass.opacity=.44;M.glass.side=THREE.DoubleSide;
 const S=skin(),mats={paint:body,cap:body,under:sill,glass:M.glass,recess:M.dark,sill};
 // Retain the Superamerica's shared loft shading; no additional crease pass.
 for(const [id,g0] of Object.entries(S.geo)){const g=g0;const o=add(g,mats[id]||body);if(id==='glass')o.castShadow=false;}
 const top=(x,z,o=.003)=>[x,S.topY(z,x)+o,z],flankP=(s,z,y,o=.003)=>[s*(S.sideX(z,y)+o),y,z],run=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(a+(b-a)*i/n));
 const panel=(p,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();add(g,m);};
 const faceStrip=(x0,x1,y0,y1,m,front=true,off=.003)=>{const f=front?S.noseZ:S.tailZ,sg=front?1:-1,P=[],I=[];for(let i=0;i<=40;i++){const x=x0+(x1-x0)*i/40;for(const y of [y0,y1])P.push(x,y,f(x,y)+sg*off);}for(let i=0;i<40;i++){const a=2*i;I.push(...(front?[a,a+2,a+1,a+1,a+2,a+3]:[a,a+1,a+2,a+1,a+3,a+2]));}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,m);};
 // black surrounds on the screen and the cabin sides
 const gasket=phys({color:0x161716,roughness:.75});
 tube(run(-.70,.70,60,x=>top(x,screenEnd(x)-.01,.003)),.005,gasket,{bend:.01,cap:false});tube(run(-EDGE(SCREEN0+.01)+.01,EDGE(SCREEN0+.01)-.01,40,x=>top(x,SCREEN0+.012,.003)),.005,gasket,{bend:.01,cap:false});
 for(const sd of [-1,1]){const roofEdge=z=>Math.min(EDGE(z),W(z)-.07);
  tube(run(PILLAR0,screenEnd(.70)-.01,60,z=>top(sd*roofEdge(z),z,.004)),.006,gasket,{bend:.008,cap:false});
  tube(run(PILLAR0+.02,screenEnd(.70)-.02,50,z=>flankP(sd,z,DECK(z)+.012,.002)).map(p=>[p[0]*.985,p[1],p[2]]),.005,gasket,{bend:.008,cap:false});
  // louvres in the black C-pillar
  for(let i=0;i<6;i++){const z=PILLAR0+.04+i*.055;tube(run(DECK(z)+.03,CANOPY(z)-.03,6,y=>{const x=Math.min(EDGE(z),W(z)-.07)+(W(z)-.065-Math.min(EDGE(z),W(z)-.07))*(1-(y-DECK(z))/Math.max(.01,CANOPY(z)-DECK(z)));return [sd*(x+.006),y,z];}),.006,sill,{cap:false,bend:.01});}
  // door shut lines, handle, the thin side line at the arch tops, mirror
  const seam=[[.71,WAIST(.71)-.01],[.70,Math.max(.25,YB(.70)+.035)],[-.20,Math.max(.25,YB(-.20)+.035)],[-.20,WAIST(-.20)-.01]];const pts=[];for(let j=0;j<3;j++)for(let i=0;i<14;i++){const t=i/14;pts.push(flankP(sd,seam[j][0]+(seam[j+1][0]-seam[j][0])*t,seam[j][1]+(seam[j+1][1]-seam[j][1])*t));}pts.push(flankP(sd,...seam[3]));tube(pts,.0018,M.dark,{cap:false,bend:.008});
  tube(run(-.78,.78,40,z=>flankP(sd,z,.47-.035*z,.002)),.0025,M.dark,{cap:false,bend:.01});
  box(.012,.02,.09,M.dark,...flankP(sd,-.30,WAIST(-.30)-.05,.006),.004);
  const mz=.50,mp=top(sd*Math.min(EDGE(mz),W(mz)-.07),mz,.01);tube([mp,[mp[0]+sd*.08,mp[1]+.04,mp[2]-.02]],.008,M.dark,{bend:.02});box(.10,.05,.035,body,mp[0]+sd*.12,mp[1]+.05,mp[2]-.03,.015);
  // arch edges, following the analytic arch that cuts the body
  for(const [c,r,a] of [[ZF,RF,AF],[ZR,RR,AR]]){const p=Array.from({length:65},(_,i)=>{const t=i*PI/64,z=c===ZR?-1.54+(.81*i/64):c-(a+.045)*Math.cos(t),s=section(z)[0].pts[0];return [sd*(s[0]+.003),s[1]+.003,z];});tube(p,.003,body,{cap:false,bend:.006});}
  // concealed headlamp covers: outlined rectangles in the bonnet
  const hx=sd*.42,hw=.13;for(const xx of [hx-hw,hx+hw])tube(run(1.18,1.62,16,z=>top(xx,z,.004)),.002,M.dark,{cap:false,bend:.006});for(const z of [1.18,1.62])tube(run(hx-hw,hx+hw,16,x=>top(x,z,.004)),.002,M.dark,{cap:false,bend:.006});
  // nose: corner lamps either end of the black slot
  faceStrip(sd>0?.50:-.74,sd>0?.74:-.50,.29,.335,M.lens,true,.006);faceStrip(sd>0?.74:-.79,sd>0?.79:-.74,.29,.335,M.amber,true,.006);
 }
 // louvred bonnet panel: dark slots between the headlamp covers
 for(let i=0;i<9;i++){const z=1.12+i*.05;panel([top(-.22,z,.003),top(.22,z,.003),top(.22,z+.022,.003),top(-.22,z+.022,.003)],M.dark);}
 tube([top(-.25,1.09),top(.25,1.09),top(.25,1.58),top(-.25,1.58)],.003,M.dark,{closed:true,bend:.01,cap:false});
 // nose slot and chin, wipers
 faceStrip(-.49,.49,.285,.34,M.dark);faceStrip(-.80,.80,.215,.25,sill);
 for(const sd of [-1,1]){const a=top(sd*.06,SCREEN1-.03,.006),b=top(sd*.48,SCREEN1-.06,.006);tube([a,b],.004,M.black,{bend:.01});}
 // engine-deck louvres: folded blades across the recessed rear deck
 for(let i=0;i<14;i++){const z=-.56-i*.075,w=.57,n=DETAIL.low?12:24,P=[],I=[];
  for(let j=0;j<=n;j++){const x=-w+2*w*j/n,y0=S.topY(z+.028,x),y1=S.topY(z-.024,x);P.push(x,y0+.004,z+.028,x,y1+.018,z-.024,x,y1+.003,z-.03,x,y0+.001,z+.028);}
  for(let j=0;j<n;j++)for(let k=0;k<4;k++){const a=j*4+k,b=j*4+(k+1)%4,c=(j+1)*4+(k+1)%4,d=(j+1)*4+k;I.push(a,b,c,a,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();add(g,sill);}
 // black tail panel with rectangular lamps, twin exhausts
 faceStrip(-.78,.78,.34,.62,M.dark,false,.008);faceStrip(-.80,.80,.24,.30,sill,false,.008);
 for(const sd of [-1,1]){const x0=sd>0?.42:-.74,x1=sd>0?.74:-.42;faceStrip(x0,x1,.50,.58,M.red,false,.016);faceStrip(x0,x1,.43,.48,M.amber,false,.016);for(let i=1;i<8;i++){const x=x0+(x1-x0)*i/8;faceStrip(x,x+.004,.50,.58,M.dark,false,.022);}}
 for(const x of [-.14,.14]){cyl(.035,.035,.08,M.chrome,x,.25,TAIL-.01,'z',32);cyl(.027,.027,.004,M.dark,x,.25,TAIL-.05,'z',24);}
 // interior: two low buckets, console, dash with gauges, left-hand-drive wheel
 const cloth=phys({color:0x2b2a27,roughness:.85}),leather=phys({color:0x181918,roughness:.6,sheen:.18,sheenRoughness:.7});
 box(1.30,.03,1.20,sill,0,.17,-.05,.01);box(.18,.20,.95,leather,0,.28,-.05,.04);
 for(const x of [-.33,.33]){box(.42,.10,.48,cloth,x,.24,-.20,.05);const b=box(.42,.46,.10,cloth,x,.47,-.44,.05);b.rotation.x=-.42;}
 box(1.30,.10,.30,leather,0,.52,.42,.04);
 const gt=canvasTex(256,256,g=>{g.fillStyle='#121313';g.fillRect(0,0,256,256);g.strokeStyle='#e8e4d6';g.lineWidth=3;for(let i=0;i<41;i++){const a=.75*PI+i*1.5*PI/40;g.beginPath();g.moveTo(128+Math.cos(a)*(i%5?96:84),128+Math.sin(a)*(i%5?96:84));g.lineTo(128+Math.cos(a)*114,128+Math.sin(a)*114);g.stroke();}g.strokeStyle='#f06030';g.lineWidth=5;g.beginPath();g.moveTo(128,128);g.lineTo(66,84);g.stroke();});
 const gm=new THREE.MeshStandardMaterial({map:gt,roughness:.5});for(const [x,r] of [[.42,.05],[.26,.05]]){cyl(r,r,.016,M.chrome,x,.585,.30,'z',40);add(new THREE.CircleGeometry(r-.006,40),gm,x,.585,.291).rotation.y=PI;}
 const steer=new THREE.Group();steer.position.set(.33,.56,.18);steer.rotation.x=.35;K.root.add(steer);torus(.17,.014,leather,0,0,0,'z',steer,64);cyl(.04,.04,.03,M.chrome,0,0,0,'z',32,steer);for(const a of [0,PI,-PI/2])box(.13,.022,.012,M.alloy,.09*Math.cos(a),.09*Math.sin(a),0,.003,steer).rotation.z=a;
 cyl(.009,.012,.15,M.chrome,0,.44,0,'y',20);add(new THREE.SphereGeometry(.026,20,14),leather,0,.52,0);
 const wheels=[];for(const [z,r,width,track] of [[ZF,RF,.195,1.472],[ZR,RR,.275,1.539]]){const w=wheel(M,K,r,width);for(const s of [-1,1]){const n=w.clone();n.position.set(s*track/2,r,z);if(s<0)n.rotation.y=PI;K.root.add(n);wheels.push({node:n,of:w,front:z>0,r});}}
 return {root:K.root,wheels,steer,cockpit:{eye:[.33,.86,-.22],look:[.33,.62,2],fov:74},name:'Lamborghini Bravo',sub:'1974 Bertone · Superamerica coachwork',length:NOSE-TAIL,height:1.035,centre:.52,road:true};
}
