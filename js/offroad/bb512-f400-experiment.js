// Ferrari 512 BB (1976), from the owner's photos: one lofted steel-and-aluminium skin, two-tone, the paint over a black lower body.
// A long flat nose with the headlamps hidden under pop-up lids and amber lamps on its leading edge, a black chin spoiler under the grille,
// a very raked screen, a roof that runs back into two sails down to the tail with the black louvred engine lid sunk between them,
// a NACA duct in the black just ahead of each rear wheel, and two round lamps a side in the tail. Five-spoke alloys with a centre nut;
// inside, red leather everywhere and a black three-spoke wheel.
import * as THREE from 'three';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
// Isolated A/B: F400 section handles + owner targets before loft; production unchanged.
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

// Factory 1976 fitment: 215/70 VR15 front, 225/70 VR15 rear; 1500/1563 mm tracks.
const RF=.341, RR=.348, ZF=.98,ZR=-1.52,NOSE=2.165,TAIL=-2.15, TF=.750,TR=.7815;
const WHEELS=[[ZF,RF,TF,.215,true],[ZR,RR,TR,.225,false]];
const SBC = .92, SBS = .5, ST = -.12, RB = -.98, RW = -1.06;   // screen base (centre, and the foot of each pillar), screen top, back of the roof, foot of the rear window

const W = curve([[-2.2, .82], [-2.1, .88], [-1.8, .912], [-1, .915], [0, .905], [1, .912], [1.6, .9], [1.95, .86], [2.1, .79], [2.2, .68]]),
  YB = curve([[-2.2, .22], [-1.9, .16], [-1.6, .13], [1.3, .13], [1.8, .13], [2.1, .115], [2.2, .13]]),
  // the crease round the car, where the paint meets the black lower body (and the widest line)
  YK = curve([[-2.2, .44], [-1.8, .42], [0, .4], [1.6, .42], [2.0, .43], [2.2, .42]]),
  // the shoulder: the top of the front wings, the waist under the side glass, the rear wings rising into the sails
  YW = curve([[-2.2, .84], [-1.9, .86], [-1.5, .84], [-1.1, .78], [-.8, .7], [-.4, .665], [0, .66], [.5, .665], [.9, .68], [1.3, .67], [1.7, .62], [2.0, .53], [2.2, .45]]),
  XW = curve([[-2.2, .76], [-1.8, .85], [-1, .86], [0, .85], [1, .86], [1.7, .84], [2.0, .78], [2.2, .64]]),
  X6 = curve([[-2.2, .72], [-1.5, .8], [-1, .8], [0, .79], [.6, .79], [1.5, .78], [2.0, .7], [2.2, .57]]),
  Y6 = curve([[-2.2, .865], [-1.9, .885], [-1.5, .87], [-1.1, .82], [-.8, .725], [-.4, .69], [0, .685], [.5, .69], [.9, .7], [1.3, .69], [1.7, .64], [2.0, .55], [2.2, .47]]),
  // the edge of the bonnet, the screen pillar, the roof edge and the crest of each sail
  X7 = pieces([[SBS, .66], [.9, .7], [1.5, .72], [2.0, .64], [2.2, .5]], [[ST, .56], [.2, .6], [SBS, .66]], [[RB, .6], [-.5, .58], [ST, .56]], [[-2.2, .7], [-1.8, .73], [-1.4, .71], [RB, .6]]),
  Y7 = pieces([[SBS, .72], [.9, .715], [1.3, .7], [1.7, .65], [2.0, .565], [2.2, .48]], [[ST, 1.06], [.2, .92], [SBS, .72]], [[RB, 1.06], [-.5, 1.07], [ST, 1.06]], [[-2.2, .885], [-1.9, .92], [-1.5, .97], [-1.2, 1.025], [RB, 1.06]]),
  // inside it: the bonnet crown, the screen, the roof, the foot of each sail on the engine lid; and the centre line
  X8 = pieces([[SBC, .3], [1.2, .25], [2.2, .1]], [[ST, .28], [SBC, .3]], [[RB, .28], [ST, .28]], [[-2.2, .5], [-1.5, .5], [RW, .46], [RB, .28]]),
  Y8 = pieces([[SBC, .728], [1.3, .71], [1.7, .66], [2.0, .575], [2.2, .49]], [[ST, 1.095], [.2, .985], [.5, .865], [.8, .758], [SBC, .728]], [[RB, 1.095], [-.5, 1.11], [ST, 1.095]], [[-2.2, .845], [-1.8, .86], [-1.4, .87], [RW, .875], [RB, 1.095]]),
  Y9 = pieces([[SBC, .732], [1.3, .714], [1.7, .665], [2.0, .58], [2.2, .495]], [[ST, 1.11], [.2, 1.0], [.5, .875], [.8, .765], [SBC, .732]], [[RB, 1.11], [-.5, 1.12], [ST, 1.11]], [[-2.2, .85], [-1.8, .862], [-1.3, .872], [RW, .878], [RB, 1.11]]);

// Full-size RM Sotheby's chassis 35409 side photograph: the continuous
// two-tone division is around y=.515-.535 m at the door and rear flank
// after uniform wheel-centre registration. Keep the earlier YK as an
// upper-surface construction constraint so the accepted roof trace stays put.
const PAINT_SEAM=curve([[-2.2,.49],[-2.0,.533],[-1.55,.532],[-.8,.525],[0,.518],[.7,.515],[1.3,.510],[1.75,.505],[2.05,.500],[2.2,.470]]);
const archR = r=>r+.021;
const arch = z => { for (const [c,r] of WHEELS) {const R=archR(r),d=Math.abs(z-c),base=YB(z);if(d<R){const y=r+Math.sqrt(R*R-d*d);return Math.max(base,y);} const reach=Math.sqrt(Math.max(0,R*R-(r-base)**2));if(d>R&&d<R+.025){const t=1-(d-R)/.025;return base+(r-base)*t*t;}}return 0; };

function legacySection(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), oldC = Math.max(YK(z), a + .02), yw = Math.max(YW(z), oldC + .06), yc = Math.max(a+.02,Math.min(PAINT_SEAM(z),yw-.055)), xw = Math.min(XW(z), w - .04),
    sill = [w - .07, bo], c = [w, yc], sh = [w - .012, yw - .05], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), Math.max(Y6(z), yw + .012)],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SBS && z > RB;
  return [arc2('low', 8, sill, [w - .01, bo + (yc - bo) * .5], c), arc2('up', 10, c, mid(c, sh, .006), sh), arc2('sh', 7, sh, [w - .018, yw + .002], top),
    arc2('led', 5, top, mid(top, p6, 0, .008), p6), arc2('side', 16, p6, mid(p6, p7, cab ? .05 : .025, .006), p7),
    arc2('roofo', 8, p7, [p7[0] - (p7[0] - p8[0]) * .2, Math.max(p7[1], p8[1]) + (cab ? .035 : .004)], p8), arc2('roofc', 9, p8, mid(p8, p9, 0, .006), p9)];
}

 
// Transplant the Superamerica seven-panel cross-section handles and sampling.
// Keep the 512's own beltline, greenhouse, flying buttresses, axle/track and tyre dimensions.
function section(z) {
  const w=W(z),a=arch(z),bo=Math.max(YB(z),a),oldC=Math.max(YK(z),a+.02);
  const yw=Math.max(YW(z),oldC+.06),yc=Math.max(a+.02,Math.min(PAINT_SEAM(z),yw-.055));
  const xw=Math.min(XW(z),w-.055),sill=[w-.07,bo],c=[w,yc],sh=[w-.042,Math.max(yw-.065,yc+.016)],top=[xw,yw];
  const p6=[Math.min(X6(z),xw-.03),Math.max(Y6(z),yw+.012)];
  const p7=[Math.min(X7(z),p6[0]-.015),Math.max(Y7(z),p6[1]+.004)];
  const p8=[Math.min(X8(z),p7[0]-.012),Y8(z)],p9=[0,Y9(z)];
  const mid=(p,q,dx=0,dy=0)=>[(p[0]+q[0])/2+dx,(p[1]+q[1])/2+dy];
  return [arc2('low',9,sill,[w-.006,bo+(yc-bo)*.38],c),
    arc2('up',12,c,mid(c,sh,.03),sh),
    arc2('sh',12,sh,[w-.055,yw+.008],top),
    arc2('led',5,top,mid(top,p6,0,.012),p6),
    arc2('side',25,p6,[Math.min(p6[0],Math.max(p7[0],mid(p6,p7,.022,.006)[0])),mid(p6,p7,.022,.006)[1]],p7),
    arc2('roofo',10,p7,[p7[0]-(p7[0]-p8[0])*.28,p8[1]+.005],p8),
    arc2('roofc',11,p8,mid(p8,p9,0,.008),p9)];
}


// Owner-edited RM Sotheby's side profile, 2026-12-24. Millimetres at registered
// photograph stations; x increases front-to-rear, front axle x=18, rear x=439.
// Both photo ends are cropped: hold zero forward of first station; hold final
// correction aft of last station pending full-photo review. No wheel/chassis scale.
const PROFILE_EDITS = [[0,0],[42,8],[83,-51],[100,-40],[150,-2],[195,14],[245,33],[270,34],[295,32],[320,18],[340,4],[350,5],[370,1],[395,-5],[420,-10],[445,-20],[470,-39],[490,-58],[511,-79]];
const profileDelta = curve(PROFILE_EDITS.map(([x,mm])=>[ZF-(x-18)*2.5/421,mm/1000]));
// Vincent's preliminary front-section adjustments, 2026-12-24. Incremental to V5.
// Approximate editor station registration; preserve previous owner controls and wheels.
// Explicit taper outside the front edit region to avoid shifting the cabin.
const PRELIM_FRONT_EDITS = [[-1195,-9],[-1122,-10],[-999,-6],[-838,-9],[-671,-7],[-510,-10],[-372,-8],[-241,0],[-138,-2],[-22,-2],[95,0],[204,9],[328,-1],[452,7]];
function prelimFrontDelta(z) {
  const x=(ZF-z)*1000;
  const a=PRELIM_FRONT_EDITS;
  if(x<a[0][0])return a[0][1]/1000;
  if(x>=500)return 0;
  if(x>a[a.length-1][0])return a[a.length-1][1]*(500-x)/(500-a[a.length-1][0])/1000;
  for(let i=1;i<a.length;i++)if(x<=a[i][0]){
    const [x0,y0]=a[i-1],[x1,y1]=a[i];
    return (y0+(y1-y0)*(x-x0)/(x1-x0))/1000;
  }
  return 0;
}
// Owner's second precision-editor export, baseline 0bae6c31. Exact controls, no averaging.
const OWNER_FINE_EDITS = [[-1195,0],[-1161,0],[-1126,0],[-1091,0],[-1057,0],[-1022,0],[-987,0],[-948,0],[-913,0],[-878,0],[-843,0],[-809,0],[-774,0],[-739,0],[-705,0],[-670,0],[-635,0],[-601,0],[-566,5],[-531,17],[-497,20],[-462,26],[-427,33],[-392,39],[-353,44],[-318,47],[-283,54],[-249,56],[-214,48],[-179,27],[-145,19],[-110,7],[-75,2],[-41,0],[-6,-2],[29,6],[64,8],[98,18],[133,20],[168,13],[207,22],[242,20],[277,48],[311,60],[346,23],[381,34],[415,48],[450,64],[485,63],[500,42],[534,37],[569,36],[604,26],[639,20],[673,15],[708,15],[743,8],[782,2],[817,1],[852,1],[886,0],[921,-1],[956,2],[990,1],[1025,0],[1060,11],[1095,2],[1129,8],[1164,10],[1199,10],[1233,10],[1268,13],[1303,12],[1342,14],[1377,9],[1412,9],[1446,10],[1481,11],[1516,10],[1551,11],[1585,10],[1620,14],[1655,12],[1689,14],[1724,10],[1759,16],[1793,11],[1798,16],[1833,17],[1868,18],[1907,13],[1942,3],[1977,78],[2012,78],[2046,75],[2081,80],[2116,76],[2150,74],[2185,71],[2220,42],[2254,42],[2289,45],[2324,41],[2358,46],[2393,45],[2428,47],[2463,48],[2502,45],[2537,47],[2572,50],[2606,47],[2641,49],[2676,53],[2710,55],[2745,58],[2780,62],[2814,65],[2849,69],[2884,71],[2919,70],[2953,66],[2988,66],[3023,64],[3062,63],[3097,56],[3132,58]];
const fineH=OWNER_FINE_EDITS.slice(1).map((p,i)=>p[0]-OWNER_FINE_EDITS[i][0]);
const fineD=OWNER_FINE_EDITS.slice(1).map((p,i)=>(p[1]-OWNER_FINE_EDITS[i][1])/fineH[i]);
const fineM=OWNER_FINE_EDITS.map((p,i)=>{
 if(i===0||i===OWNER_FINE_EDITS.length-1)return 0;
 const d0=fineD[i-1],d1=fineD[i];if(d0*d1<=0)return 0;
 const h0=fineH[i-1],h1=fineH[i],w1=2*h1+h0,w2=h1+2*h0;
 return (w1+w2)/(w1/d0+w2/d1);
});
function ownerFineDeltaMm(x){
 const a=OWNER_FINE_EDITS,n=a.length;
 if(x<=a[0][0])return a[0][1];if(x>=a[n-1][0])return a[n-1][1];
 let l=0,r=n-1;while(r-l>1){const m=(l+r)>>1;if(x<a[m][0])r=m;else l=m;}
 const h=fineH[l],t=(x-a[l][0])/h,t2=t*t,t3=t2*t;
 return (2*t3-3*t2+1)*a[l][1]+(t3-2*t2+t)*h*fineM[l]+(-2*t3+3*t2)*a[r][1]+(t3-t2)*h*fineM[r];
}
const ownerFineDelta=z=>ownerFineDeltaMm((ZF-z)*1000)/1000;
const topOf=(fn,z)=>Math.max(...fn(Math.max(TAIL,Math.min(NOSE,z))).flatMap(r=>r.pts.map(p=>p[1])));
const profileTop=z=>topOf(section,z);
const legacyTop=z=>topOf(legacySection,z);
// The lower anchor follows the unmodified wheel opening; leave the sill and
// opening fixed. Use the same continuous field for coachwork and attached trim.
function profileAnchor(z, top) {
  let a=.40;
  for(const [c,r] of WHEELS){
    const d=Math.abs(z-c), R=archR(r);
    if(d<R+.045){
      const archY=r+Math.sqrt(Math.max(0,R*R-Math.min(d,R)**2));
      const t=Math.max(0,Math.min(1,(R+.045-d)/.045));
      a=Math.max(a,.40+Math.max(0,archY+.005-.40)*t*t*(3-2*t));
    }
  }
  return Math.min(a,top-.012);
}

// Owner's lower-body control heights, measured in mm aft of the front axle.
// The baseline loft is retained for the previously accepted upper-profile mapping.
const LOWER_EDITS = [[-1185,124],[-1120,115],[-980,139],[-820,151],[-650,146],[-500,151],[-387,151],[387,171],[500,166],[700,171],[950,171],[1200,176],[1450,181],[1700,181],[1950,186],[2106,186],[2894,176],[2960,173],[3040,190],[3130,236]];
const lowerTarget = curve(LOWER_EDITS.map(([x,y])=>[ZF-x/1000,y/1000]));
function lowerDisplacement(z,y,x) {
  const old=YB(z), d=lowerTarget(z)-old;
  // Taper to zero at the beltline. Preserve the wheel opening above its sill join.
  const t=Math.max(0,Math.min(1,(.40-y)/Math.max(.06,.40-old)));
  let w=t*t*(3-2*t);
  for(const [c,r,track,width] of WHEELS){
    const dz=Math.abs(z-c);
    if(Math.abs(x)>track-width/2-.025 && dz<r+.045 && y>old+.012){
      const edge=Math.max(0,Math.min(1,(dz-r+.035)/.08));
      w*=edge*edge*(3-2*edge);
    }
  }
  return d*w;
}

// The uncropped side photo shows the black chin rolls rearward below the
// red leading edge. Do not fit uncertain photographed overall overhangs
// by changing wheelbase or the approved upper longitudinal stations.
const unit=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=unit(v);return v*v*(3-2*v);};
function endReturn(z,y,x){
  const frontBlend=ease((z-1.58)/.60),frontLow=ease((.50-y)/.36);
  const rearBlend=ease((-z-1.92)/.26),rearLow=ease((.50-y)/.30);
  const zShift=-.165*frontBlend*frontLow+.075*rearBlend*rearLow;
  const tuck=.055*frontBlend*frontLow+.025*rearBlend*rearLow;
  return [zShift,Math.sign(x)*tuck*Math.min(1,Math.abs(x)/.70)];
}
// Solve the owner profile in station space before generating the shell.
const stationCache=new Map();
function station(z) {
  const key=Math.round(z*10000);
  if(!stationCache.has(key)){
    const zz=key/10000,top=profileTop(zz);
    stationCache.set(key,[top,profileAnchor(zz,top),legacyTop(zz)-top+profileDelta(zz)+prelimFrontDelta(zz)+ownerFineDelta(zz)]);
  }
  return stationCache.get(key);
}
function targetY(z,y,x){
  const [top,anchor,delta]=station(z);
  const w=unit((y-anchor)/Math.max(.012,top-anchor));
  return y+delta*w*w*(3-2*w)+lowerDisplacement(z,y,x);
}
function correctedSection(z){return section(z).map(r=>({id:r.id,pts:r.pts.map(([x,y])=>[x,targetY(z,y,x)])}));}
function inverseY(z,y,x){
  let a=-.15,b=1.65;
  for(let i=0;i<19;i++){const m=(a+b)/2;if(targetY(z,m,x)<y)a=m;else b=m;}
  return (a+b)/2;
}
export function inspectStations(){
  const stations=OWNER_FINE_EDITS.map(([x])=>ZF-x/1000).filter(z=>z>=TAIL&&z<=NOSE);
  let worst=0;
  for(const z of stations){
    const target=legacyTop(z)+profileDelta(z)+prelimFrontDelta(z)+ownerFineDelta(z);
    const actual=Math.max(...correctedSection(z).flatMap(r=>r.pts.map(p=>p[1])));
    worst=Math.max(worst,Math.abs(target-actual)*1000);
  }
  return {stations:stations.length,maxSectionResidualMm:worst,wheelbase:ZF-ZR};
}
function applyProfile(root,shellMeshes) {
  root.updateMatrixWorld(true);
  const invRoot=root.matrixWorld.clone().invert(), p=new THREE.Vector3(), q=new THREE.Vector3();
  
  root.traverse(o=>{
    if(!o.isMesh||!o.geometry?.attributes.position)return;
    const toRoot=invRoot.clone().multiply(o.matrixWorld), fromRoot=toRoot.clone().invert();
    // A private clone is necessary: mirrored/instanced details may share geometry.
    const g=o.geometry.clone(), a=g.attributes.position;
    for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i).applyMatrix4(toRoot);
      const z=p.z, shell=shellMeshes.has(o);
      // The body already has owner Y targets in its loft. Only the existing
      // front/rear horizontal return remains; trim is mapped once to the same sections.
      const rawY=shell?inverseY(z,p.y,p.x):p.y;
      const [zShift,xShift]=endReturn(z,rawY,p.x);
      const y=shell?p.y:targetY(z,p.y,p.x);
      if(y===p.y&&zShift===0&&xShift===0)continue;
      p.y=y;p.z+=zShift;p.x-=xShift;
      q.copy(p).applyMatrix4(fromRoot);a.setXYZ(i,q.x,q.y,q.z);
    }
    a.needsUpdate=true;
    let out=g;
    if(shellMeshes.has(o)&&!g.index){out=toCreasedNormals(g,PI*.21);if(out!==g)g.dispose();}
    else g.computeVertexNormals();
    out.computeBoundingBox();out.computeBoundingSphere();o.geometry=out;
  });
}

// the side glass, the NACA duct ahead of each rear wheel (in the black)
const WIN = [[.42,.765],[.25,.841],[.04,.930],[-.13,1.017],[-.28,1.041],[-.49,1.041],[-.67,1.033],[-.86,1.018],[-.935,.988],[-.952,.950],[-.927,.901],[-.855,.856],[-.72,.817],[-.55,.788],[-.25,.781],[.10,.776],[.32,.770]];
const NACA = [[-.62, .33], [-.7, .345], [-.86, .37], [-.98, .385], [-1.0, .37], [-1.0, .29], [-.98, .275], [-.86, .29], [-.7, .315]];
const inScreen = (z, x) => z > ST && z < SBC - .42 * (x / .62) ** 2, inRear = z => z < RB && z > RW;

function skin(corrected=false) {
  const zs = [NOSE, TAIL];
  for (const b of [SBC, SBS, ST, RB, RW]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  // Owner knots must be actual rings, not merely interpolated afterwards.
  if(corrected) for(const z of [...OWNER_FINE_EDITS.map(([x])=>ZF-x/1000),...LOWER_EDITS.map(([x])=>ZF-x/1000),...PRELIM_FRONT_EDITS.map(([x])=>ZF-x/1000),...PROFILE_EDITS.map(([x])=>ZF-(x-18)*2.5/421)])if(z>TAIL&&z<NOSE)zs.push(z);
  for (const [c,r] of WHEELS) for (let i=0;i<=64;i++) zs.push(c-(archR(r)+.025)*Math.cos(i/64*PI));
  return loft({section:corrected?correctedSection:section, yb: corrected?z=>lowerTarget(z):YB, zs, front: .035, rear: .05, wellX: .52, pick: (id, z, y, x) => {
    if(corrected)y=inverseY(z,y,x);
    if (id === 'low' || id === 'up') return y<PAINT_SEAM(z)+.002?'lower':'paint';
    if (id === 'side' && inPoly(z, y, WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && inScreen(z, x)) return 'glass';
    if (id === 'roofc' && inRear(z)) return 'glass';
    if (id === 'roofc' && z < RW && z > -2.08 && x < .47) return 'deck';
    return 'paint';
  }});
}

function crest() {   // the shield on the nose and the wheel boss: yellow, a thin tricolour band at the top, no lettering
  return canvasTex(128, 160, g => { const s = new Path2D('M8 8 H120 V86 Q120 140 64 156 Q8 140 8 86 Z'); g.fillStyle = '#f2c81a'; g.fill(s); g.save(); g.clip(s);
    g.fillStyle = '#1a8a3a'; g.fillRect(8, 8, 38, 20); g.fillStyle = '#f4f3ee'; g.fillRect(46, 8, 37, 20); g.fillStyle = '#c4231a'; g.fillRect(83, 8, 37, 20);
    g.fillStyle = '#141414'; g.beginPath(); g.ellipse(64, 92, 20, 34, .2, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#141414'; g.lineWidth = 5; g.stroke(s); });
}
function dialFace(big) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e8e6dc'; g.lineCap = 'round';
    const n = big ? 41 : 21, a0 = PI * .75, a1 = PI * 2.25; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), b = i % (big ? 5 : 4) === 0, r0 = b ? 86 : 98; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    if (big) { g.strokeStyle = '#d8401c'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 105, a0 + (a1 - a0) * .8, a1); g.stroke(); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill(); });
}

// five-spoke cast alloy with a centre-lock nut, on a plain grooved tyre (no writing on it)
function wheel(M, K, rim,r,width) {
  const g = new THREE.Group();
  const h=width/2, bead=.1905;const T=tyreParts([[-h*.84,bead],[-h*.96,.211],[-h,.252],[-h*.97,r-.035],[-h*.84,r-.012],[-h*.55,r-.002],[0,r],[h*.55,r-.002],[h*.84,r-.012],[h*.97,r-.035],[h,.252],[h*.96,.211],[h*.84,bead]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.35, .41], [.43, .49], [.51, .57], [.59, .65]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.196,-h*.84],[.1905,h*.68],[.198,h*.75],[.197,h*.83],[.186,h*.82],[.176,h*.70],[.168,.03]],rim);
  lathe([[.168,-.025],[.12,-.029],[.06,-.031],[.001,-.031]],M.dark);
  const disc=phys({color:0x777b7b,metalness:.72,roughness:.42});K.cyl(.145,.145,.012,disc,-.018,0,0,'x',64,g);
  K.box(.025,.064,.057,phys({color:0x45484a,metalness:.45,roughness:.54}),.002,.107,.052,.009,g);
  // the spoke face: a disc with five rounded windows between the spokes, dished outward towards the hub
  const s = new THREE.Shape(); s.absarc(0, 0, .172, 0, PI * 2, false);
  for (let k = 0; k < 5; k++) { const a0 = k / 5 * PI * 2 + PI / 5, h = new THREE.Path(), r0 = .061, r1 = .161, da = .455;
    h.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0); h.lineTo(Math.cos(a0 - da) * r1, Math.sin(a0 - da) * r1); h.absarc(0, 0, r1, a0 - da, a0 + da, false); h.lineTo(Math.cos(a0) * r0, Math.sin(a0) * r0); s.holes.push(h); }
  const face = new THREE.ExtrudeGeometry(s, {depth: .022, bevelEnabled: true, bevelThickness: .006, bevelSize: .005, bevelSegments: 2, curveSegments: 18}).rotateY(PI / 2);
  K.add(face, rim, .033, 0, 0, g);
  K.cyl(.004,.005,.020,M.iron,.092,.169,.02,'x',10,g);
  lathe([[.075, .06], [.06, .072], [.045, .078], [.001, .078]], rim);
  // the nut: a hexagon with three short ears, and a chrome cap
  K.cyl(.042, .046, .03, M.chrome, .09, 0, 0, 'x', 6, g);
  for (let k = 0; k < 3; k++) { const e = K.box(.014, .085, .012, M.chrome, .095, 0, 0, .004, g); e.rotation.x = k / 3 * PI; }
  K.cyl(.024, .03, .02, M.chrome, .11, 0, 0, 'x', 24, g);
  return g;
}

// paint as photographed: [body, metalness, roughness]
const COL = {rosso: [0xa8121a, .05, .22], argento: [0xbfc3c6, .6, .26], azzurro: [0x9fb4c6, .45, .25]};

export function build(M, {paint = 'rosso'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'rosso';
  const [hex, metal, rough] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough * 0.94, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.45});
  const lower = phys({color:0x202124,metalness:.12,roughness:.36,clearcoat:.7,clearcoatRoughness:.18,envMapIntensity:1.05});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  const shell=skin(true),shellMeshes=new Set();
  const shellAdd=(id,mat)=>{if(!shell.geo[id])return null;const o=add(shell.geo[id],mat);shellMeshes.add(o);return o;};
  // Raw loft is used only to evaluate the original trim attachment coordinates.
  for(const g of Object.values(S.geo))g.dispose();
  glass.color.set(0x34464b);glass.opacity=.61;glass.roughness=.13;
  shellAdd('paint',body);shellAdd('cap',body);shellAdd('lower',lower);shellAdd('deck',M.trim);shellAdd('under',M.dark);
  for(const id of ['glass','pane']){const o=shellAdd(id,glass);if(o)o.castShadow=false;}
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const front = (x, y) => { for (let z = NOSE; z >= 1.94; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) return z < NOSE - .002 ? z : noseZ(x, y); return 1.94; };
  const back = (x, y) => { for (let z = TAIL; z <= -1.94; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) return z > TAIL + .002 ? z : tailZ(x, y); return -1.94; };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -2; return c; };
  const lowerC = coat(lower), darkC = coat(M.dark), amberC = coat(M.amber);

  // ---- the black lower nose and tail: bumper, grille, the panel under the tail lamps
  sheet((u, v) => { const y = .132 + (PAINT_SEAM(2.1) - .132) * v, x = (2 * u - 1) * (.69 + .095 * Math.sin(v * PI / 2)); return [x, y, front(x, y) + .003]; }, [40, 10], lowerC);
  sheet((u, v) => { const y = .195 + (PAINT_SEAM(-2.1) - .195) * v, x = (2 * u - 1) * (.68 + .115 * Math.sin(v * PI / 2)); return [x, y, back(x, y) - .003]; }, [40, 10], lowerC);
  sheet((u,v)=>{const x=(2*u-1)*(.69+.05*Math.sin(v*PI));const y=.49+.244*v;return [x,y,back(x,y)-.006];},[32,12],darkC,3);
  // the grille: a dark mesh with thin horizontal and vertical bars
  sheet((u, v) => { const x = (2*u-1)*(.62+.085*Math.sin(v*PI/2)), y=.245+.208*v; return [x, y, front(x, y) + .006]; }, [24, 4], darkC, 4);
  for(let k=0;k<5;k++){const y=.254+k*.045;tube(run(-1,1,32).map(u=>{const x=u*(.62+.075*k/4);return [x,y,front(x,y)+.009];}),.0025,M.alloy,{bend:.01,cap:false});}
  for(let k=-5;k<=5;k++){const x=k*.115;tube(run(.26,.444,12).map(y=>[x,y,front(x,y)+.009]),.0021,M.alloy,{bend:.008,cap:false});}
  { const y = .372, z = front(0, y); add(new THREE.PlaneGeometry(.045, .055), new THREE.MeshStandardMaterial({map: crest(), transparent: true, roughness: .3, metalness: .3}), 0, y + .045, front(0, y + .045) + .008); }
  // the chin spoiler, a black lip under the nose
  { const pts = run(-1, 1, 30).map(u => { const x = u * .73; return [x, .115, front(x, .14) + .008]; }); tube(pts, .009, M.black, {bend: .04}); }

  for (const sd of [-1, 1]) {
    // the side glass: black frame, the split between door glass and quarter light, the screen pillars in black
    tube(onSide(sd, round(WIN, 8), .003), .008, M.black, {closed: true, bend: .01});
    line(onSide(sd, [[-.56,.789],[-.65,1.034]], .006), .011, M.black);
    line(onSide(sd, [[.15,.777],[.04,.929]], .005), .007, M.black);
    tube(run(SBS, ST, 24).map(z => [sd * (X7(z) + .004), Y7(z) + .004, z]), .007, M.black, {bend: .008});
    // shut lines: the door, the front lid along the wing, the rear clamshell along the crease
    line(onSide(sd, [[.40,.77],[.49,.70],[.52,.61],[.52,.44],[.50,.29],[.46,.23],[.40,.21],[.12,.21],[-.19,.21],[-.36,.22],[-.43,.28],[-.48,.40],[-.51,.56],[-.55,.79]]),.0024);
    line(onTop(run(SBC + .03, 2.1, 30).map(z => [sd * Math.min(.7, X6(z) - .05), z])));
    line(onSide(sd, [[-.995,1.015],[-1.065,.940],[-1.12,.86],[-1.15,.77],[-1.13,.67],[-1.09,.525]]),.0025);
    // the NACA duct in the black lower panel just ahead of the rear wheel, with a lip round its open back
    sheet((u, v) => { const z = -.6 - .4 * u, k = Math.pow(u, .7), y = .32 + (v - .5) * (.03 + .09 * k); return [sd * (sideX(z, y) + .004), y, z]; }, [14, 4], darkC, 4);
    line(onSide(sd, [[-1.0, .275], [-1.0, .385]], .006), .005, M.black);
    // the wheel arch lips
    for (const [c,r] of WHEELS) {const R=archR(r);tube(run(.015,PI-.015,56).map(t=>{const z=c-R*Math.cos(t),p=section(z)[0].pts[0];return [sd*(p[0]+.0015),p[1]+.0015,z];}),.0025,M.dark,{bend:.004});}
    // the door pull, a small chrome lever at the back of the door under the glass
    { const z = -.52, y = .63, x = sideX(z, y); box(.012, .02, .09, chr, sd * (x + .005), y, z, .005); }
    // the door mirror: a body-coloured bullet on a short stalk
    { const z = .4, y = .73, x = sideX(z, y); tube([[sd * x, y, z], [sd * (x + .07), y + .06, z - .02]], .009, M.black); const m = add(new THREE.SphereGeometry(.05, 24, 12).scale(.7, .55, 1.3), body, sd * (x + .09), y + .085, z - .03); add(new THREE.CircleGeometry(.036, 24), M.chrome, sd * (x + .09), y + .085, z - .093).rotation.y = PI; }
    // the pop-up headlamp lids, closed: shut lines round them on the bonnet
    line(onTop([[sd * .4, 1.52], [sd * .76, 1.52], [sd * .78, 1.92], [sd * .4, 1.95], [sd * .4, 1.52]], .003), .003);
    // the amber lamps on the leading edge of the nose, wrapping round the corner, in a chrome edge
    sheet((u,v)=>{const x=sd*(.445+.25*u),y=.448+.038*v;return [x,y,front(x,y)+.008];},[16,6],amberC,4);
    // driving lamps at the ends of the grille
    { const x=sd*.40,y=.353,z=front(x,y);cyl(.042,.042,.017,chr,x,y,z+.007,'z',28);cyl(.033,.033,.016,M.lens,x,y,z+.015,'z',28); }
    // tail: two round lamps a side in chrome rims, a small reversing lamp inboard; four pipes under the tail
    for (const [x0, r] of [[.64, .070], [.47, .070]]) { const x = sd * x0, y = .64, z = back(x, y); cyl(r + .01, r + .01, .03, chr, x, y, z + .006, 'z', 28); add(new THREE.SphereGeometry(r, 24, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .45), M.red, x, y, z - .01); }
    { const x = sd * .34, y = .64, z = back(x, y); cyl(.03, .03, .02, chr, x, y, z + .004, 'z', 20); add(new THREE.CircleGeometry(.024, 20), M.lens, x, y, z - .008).rotation.y = PI; }
    for (const x0 of [.24, .34]) { const x = sd * x0; cyl(.03, .03, .24, chr, x, .21, TAIL + .02, 'z', 20); add(new THREE.CircleGeometry(.024, 20), M.dark, x, .21, TAIL - .101).rotation.y = PI; }
    // wipers, parked
    line([[sd * .1 + .05, topY(SBC - .02, .1) + .02, SBC - .02], [sd * .1 + .5, topY(SBC - .15, .55) + .02, SBC - .14]], .005, M.black);
  }
  // the edge of the screen and rear window in black rubber, the line across the front of the lid, the number plate lamp bar
  tube(run(-1, 1, 40).map(u => { const x = u * .62, z = SBC - .42 * u * u + .006; return [x, topY(z, x) + .004, z]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .54; return [x, topY(ST - .005, x) + .004, ST - .005]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 20).map(u => { const x = u * .42; return [x, topY(RW + .004, x) + .004, RW + .004]; }), .007, M.black, {bend: .01});
  line(onTop(run(-1, 1, 20).map(u => [u * .7, 2.1])));
  { const x = 0, y = .64, z = back(x, y); box(.36, .12, .01, phys({color: 0xece9df, roughness: .5}), x, y, z - .006, .006); }
  // the engine lid: rows of black slats between the sails
  for(let k=0;k<13;k++){const z=-1.14-k*.067;sheet((u,v)=>{const x=-.43+.86*u,zz=z-.034*v;return [x,topY(zz,x)+.003+.006*v,zz];},[24,3],M.black);}

  // Apply the owner's registered profile to body and all existing exterior details before building untouched cockpit and wheels.
  applyProfile(K.root,shellMeshes);
  // ---- cockpit: red leather everywhere, a black hooded binnacle, the open gear gate, the black three-spoke wheel
  const leather = phys({color: 0xa01c16, roughness: .55, sheen: .4, sheenColor: 0xff8070, map: grain('#e6d8d4', ['rgba(255,255,255,.1)', 'rgba(60,0,0,.15)'], 4000, 2, {repeat: [3, 3]})});
  const carpet = phys({color: 0x7e1612, roughness: .97}), crinkle = phys({color: 0x141416, roughness: .75});
  box(1.24,.016,1.3,carpet,0,.201,.12,.005); box(.22,.156,1.0,leather,0,.272,.06,.05);
  box(.8, .012, .74, leather, 0, 1.085, -.5, .005); box(1.36, .55, .05, leather, 0, .45, RB + .02, .02); box(1.36, .03, .22, leather, 0, .74, RB - .09, .01);
  for (const sd of [-1, 1]) { box(.05, .42, 1.0, leather, sd * .74, .44, -.12, .02); box(.08, .05, .7, leather, sd * .74, .66, -.15, .02); for (let k = 0; k < 6; k++) box(.006, .1, .006, crinkle, sd * .714, .5, -.3 - k * .02, .002); }
  for (const x of [-.31, .31]) {
    box(.43,.09,.48,leather,x,.22,-.2,.044);for(let j=0;j<5;j++)tube([[x-.14,.269,-.38+j*.075],[x,.272,-.38+j*.075],[x+.14,.269,-.38+j*.075]],.0015,crinkle,{bend:.008,cap:false});
    const b = new THREE.Group(); b.position.set(x, .52, -.48); b.rotation.x = -.32; K.root.add(b); box(.44, .6, .09, leather, 0, 0, 0, .04, b);
    for (let k = 0; k < 5; k++) box(.3, .006, .008, crinkle, 0, -.2 + k * .1, .046, .002, b);
    for (const s of [-1, 1]) { box(.07, .55, .14, leather, s * .2, -.02, .04, .035, b); box(.07, .1, .44, leather, x + s * .2, .28, -.2, .035).position.set(x + s * .2, .28, -.2); }
  }
  // the dash: red leather top under the screen, a black binnacle with two big dials and four small ones in front of the driver
  box(1.4, .12, .26, leather, 0, .58, .66, .04); box(1.36, .05, .3, leather, 0, .65, .64, .02);
  { const x = .3, hz = .5; box(.46, .05, .16, leather, x, .8, hz + .06, .02); box(.46, .16, .03, crinkle, x, .72, hz + .1, .01);
    for (const [dx, dy, r, big] of [[-.1, .015, .062, 1], [.1, .015, .062, 1], [-.2, -.035, .03, 0], [.2, -.035, .03, 0], [0, -.04, .028, 0]]) { const g = new THREE.Group(); g.position.set(x + dx, .72 + dy, hz + .085); g.rotation.y = PI; g.rotation.x = .12; K.root.add(g);
      add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(big), roughness: .4}), 0, 0, 0, g); torus(r + .003, .004, chr, 0, 0, .002, 'z', g, 36);
      box(.004, r * .8, .002, phys({color: 0xf2efe4, roughness: .5}), 0, r * .35, .003, .001, g).rotation.z = .9 - big * 1.7; } }
  // the centre console: a black plate with switches, and the chrome open gate with its lever
  box(.24, .05, .4, crinkle, 0, .37, .1, .01);
  { const gate = phys({color: 0xd8dad8, metalness: .9, roughness: .2}); box(.12, .008, .16, gate, 0, .398, .05, .004); for (const x of [-.03, 0, .03]) box(.008, .01, .13, M.dark, x, .4, .05, .002);
    cyl(.007, .008, .2, chr, .02, .5, .04, 'y', 10).rotation.z = -.15; add(new THREE.SphereGeometry(.024, 16, 10), M.black, .035, .6, .04); }
  for (let i = 0; i < 6; i++) cyl(.006, .006, .02, chr, -.06 + (i % 3) * .06, .4, -.1 - Math.floor(i / 3) * .05, 'y', 8);
  for (const [x, w] of [[.2, .05], [.31, .06], [.42, .08]]) { box(w, .07, .012, M.alloy, x, .28, .88, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .35, .92, 'y', 6).rotation.x = .5; }
  // the wheel: black leather rim, three black spokes, a yellow boss
  const helm = new THREE.Group(); { const w = helm; w.position.set(.3, .6, .32); w.rotation.x = .38; K.root.add(w);
    torus(.18, .014, M.black, 0, 0, 0, 'z', w, 72);
    for (const a of [PI * 1.5, -.12, PI + .12]) { const s = new THREE.Group(); s.rotation.z = a; s.position.z = .012; w.add(s); box(.16, .028, .006, M.black, .095, 0, 0, .004, s); }
    cyl(.045, .042, .04, M.black, 0, 0, .025, 'z', 28, w); add(new THREE.CircleGeometry(.032, 28), new THREE.MeshStandardMaterial({map: crest(), roughness: .3}), 0, 0, -.0, w).rotation.y = PI;
    tube([[0, 0, .03], [0, 0, .35]], .018, M.black, {par: w}); }

  const rim = phys({color: 0xbfc2c3, metalness: .8, roughness: .3, clearcoat: .6});
  const wheels=[];
  for(const [z,r,track,width,front] of WHEELS){const w=wheel(M,K,rim,r,width);for(const sd of [-1,1]){const c=w.clone();c.position.set(sd*track,r,z);if(sd<0)c.rotation.y=PI;c.rotateX(rnd()*6);K.root.add(c);wheels.push({node:c,of:w,front,r});}}
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.3, .92, -.34], look: [.3, .76, 2], fov: 72}, name: 'Ferrari 512 BB', sub: '1976 · from your photos · ' + paint, length: 4.4, height: 1.12, centre: .5, road: true};
}
