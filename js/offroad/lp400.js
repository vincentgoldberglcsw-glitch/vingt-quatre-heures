// Lamborghini Countach LP400 "Periscopio" (1974), from the owner's photos of chassis 1120168 in Giallo Fly.
// The wedge is defined by selected character creases, not a flat slab. Crowned coachwork and curved shoulders carry the bonnet
// running straight on into the windscreen, the pop-up headlamps shut under flat lids, slim parking lamps and indicators in the nose and a
// black grille slot under it; a short roof with the periscope trough down its middle into the letterbox rear window between two sails;
// scissor doors (shut lines only) with a NACA duct cut into each; a low wedge airbox on each rear wing; slim trapezoid arches with no flares and
// no wing; a louvred engine lid and a tail of black louvres with the rectangular red and amber lamps.
// "Telephone dial" five-hole alloys on plain tyres. Inside, black leather, a single hooded binnacle and a three-spoke wheel.
import * as THREE from 'three';
import {mergeVertices, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, arc2, inPoly, rnd} from './kit.js';

const TR = .32, ZF = 1.25, ZR = -1.2, NOSE = 2.07, TAIL = -2.07, TRK = .76;
// Review candidate: original LP400 Michelin XWX 205/70 R14 front, 215/70 R14 rear.
// Nominal unloaded radii; actual static loaded radii and chassis mounting require photo/mesh QA.
export const STANCE = Object.freeze({front:Object.freeze({width:.205,radius:.3213,track:1.500}),rear:Object.freeze({width:.215,radius:.3283,track:1.520}),rimRadius:.1778});
const SBC = 1.06, SBS = 1.00, ST = .36, RB = -.62, RW = -.9, TRO = -.24;   // screen base (centre, and the foot of each pillar), screen top, back of the roof, foot of the rear window, start of the periscope trough

// Use the same shape-preserving station interpolation as the Superamerica. Preserve knots; only explicit runs define panel breaks.
const KEYS = new Set();
const lin = keys => { keys.forEach(p=>KEYS.add(p[0])); return curve(keys); };
const runs = (...rs) => { const f = rs.map(lin), lo = rs.map(r => Math.min(...r.map(p => p[0]))), order = f.map((_, i) => i).sort((a, b) => lo[b] - lo[a]); return z => f[order.find(i => z >= lo[i] - 1e-9) ?? order[order.length - 1]](z); };

const W = lin([[-2.07, .9], [-1.85, .935], [-1.5, .945], [1.4, .945], [1.85, .91], [2.07, .8]]),
  // the underside: the nose is a thin blade whose chin sweeps back and down under it
  YB = lin([[-2.07, .36], [-1.96, .28], [-1.80, .19], [-1.70, .15], [1.75, .15], [1.98, .17], [2.07, .23]]),
  // the waist crease, the widest line on the flank, from the tip of the nose to the tail
  YK = lin([[-2.07, .64], [-1.76, .64], [-1.20, .60], [-.5, .57], [.8, .55], [1.6, .445], [2.07, .34]]),
  // shoulder crown: retain reference landmarks while easing the longitudinal transitions
  YW = lin([[-2.07, .765], [-1.55, .81], [-1.05, .835], [-.82, .827], [-.58, .81], [0, .773], [SBS, .748], [1.25, .698], [1.6, .574], [1.9, .419], [2.07, .389]]),
  XW = lin([[-2.07, .84], [-1.8, .9], [-1, .91], [0, .89], [.9, .9], [1.6, .915], [2.07, .77]]),
  // the edge of the bonnet, the screen pillar, the roof edge and the top of the sails
  X7 = runs([[SBS, .74], [1.6, .8], [2.07, .72]], [[ST, .6], [SBS, .74]], [[RB, .6], [ST, .6]], [[-2.07, .74], [-1.1, .72], [RB, .6]]),
  Y7 = runs([[SBS, .765], [1.25, .711], [1.6, .593], [1.9, .437], [2.07, .403]], [[ST, 1.045], [SBS, .765]], [[RB, 1.035], [ST, 1.045]], [[-2.07, .779], [-1.6, .855], [-1.1, .91], [RB, 1.035]]),
  // inside it: the bonnet crown, the screen, the roof, the sails beside the rear window and the engine lid
  X8 = runs([[SBC, .3], [1.4, .3], [2.07, .22]], [[ST, .28], [SBC, .3]], [[RB, .27], [ST, .28]], [[-2.07, .52], [-1.3, .46], [RW, .3], [RB, .27]]),
  Y8 = runs([[SBC, .78], [1.25, .718], [1.6, .601], [1.9, .439], [2.07, .405]], [[ST, 1.065], [SBC, .78]], [[RB, 1.062], [ST, 1.065]], [[-2.07, .775], [-1.55, .856], [-1.3, .884], [RW, .935], [RB, 1.062]]),
  // the centre line: the trough runs from the middle of the roof down into the rear window; the engine lid sits a little below the sails
  Y9 = runs([[SBC, .784], [1.25, .721], [1.6, .605], [1.9, .442], [2.07, .407]], [[ST, 1.07], [SBC, .784]], [[RB, 1.02], [TRO - .06, 1.025], [TRO, 1.07], [ST, 1.07]], [[-2.07, .765], [-1.55, .843], [-1.3, .872], [RW, .92], [RB, 1.02]]);

// slim trapezoid arches, tight round the tyres: a flat top and straight sloping sides; the rear one leans, longer on its back edge
const ARCH = [[ZF, .655, .25, .40, .25, .40], [ZR, .672, .27, .46, .17, .40]];   // [centre, top, flat ahead, foot ahead, flat behind, foot behind]
const ARCH_Z = ARCH.flatMap(([c, , a, b, d, e]) => [c + a, c + b, c - d, c - e]);
// Maintain the reference arch character, but prevent the new staggered tires
// from intersecting the body at nominal static position. The 8 mm margin is
// an engineering minimum for this preview, NOT a measured suspension gap.
const arch = z => { for (const [c, top, af, bf, ar, br] of ARCH) { const d=Math.abs(z-c),ab=z>c?bf:br;if(d<ab){const original=YB(z)+(top-YB(z))*Math.sqrt(Math.max(0,1-(d/ab)**(z>c?2.6:2.1)));const spec=c===ZF?STANCE.front:STANCE.rear, rr=spec.radius+.008;const minimum=d<rr?spec.radius+Math.sqrt(rr*rr-d*d):0;return Math.max(original,minimum);}}return 0; };

// a straight run from a to b in n equal steps
const seg = (id, n, a, b) => ({id, pts: Array.from({length: n + 1}, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n])});
const along = (a, b, x) => { const t = (a[0] - x) / (a[0] - b[0]); return [x, a[1] + (b[1] - a[1]) * t]; };

// Provisional recess in the original LP400 NACA footprint; no body rescaling.
const DUCT_IN=.10, DUCT_OUT=-.43, DUCT_LIP=.012, DUCT_DEPTH=.062;
const sat=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=sat(t);return t*t*(3-2*t);};
function ductBand(z){
  const s=sat((DUCT_IN-z)/(DUCT_IN-DUCT_OUT)),k=s**.9;
  const hi=.66+.045*k,lo=hi-.21*k;
  const ramp=z>DUCT_IN||z<DUCT_OUT-DUCT_LIP?0:s*(1-smooth((DUCT_OUT-z)/DUCT_LIP));
  return {hi,lo,ramp,wall:Math.min(.009,(hi-lo)/3)};
}
function ductDepth(z,y){
  const {hi,lo,ramp,wall}=ductBand(z);
  if(wall<=0||ramp<=0||y<=lo||y>=hi)return 0;
  return DUCT_DEPTH*ramp*smooth((y-lo)/wall)*smooth((hi-y)/wall);
}
function ductSegment(id,n,a,b,z,rounding=0){
  const {hi,lo,wall}=ductBand(z),dy=b[1]-a[1];
  const ts=Array.from({length:n+1},(_,i)=>i/n);
  for(const y of [lo,lo+wall/2,lo+wall,(lo+hi)/2,hi-wall,hi-wall/2,hi])
    ts.push(sat((y-a[1])/(dy||1)));
  ts.sort((u,v)=>u-v);
  // Ferrari 400 Superamerica-style section arc, evaluated on the same knot grid.
  // The old clamp created a flat shelf whenever the convex offset exceeded the
  // widest endpoint. Use a bounded quadratic control point instead, so the
  // nose/fender flank turns continuously into the waist without a clipped plateau.
  const loX=Math.min(a[0],b[0]),hiX=Math.max(a[0],b[0]);
  const controlX=Math.min(hiX,(a[0]+b[0])*.5+rounding*2);
  return {id,pts:ts.map(t=>{const y=a[1]+dy*t;const q=1-t;
    const x=q*q*a[0]+2*q*t*controlX+t*t*b[0];return [x-ductDepth(z,y),y];})};
}
function section(z) {
  const thin=smooth((z-1.15)/.22)*(1-smooth((z-1.59)/.10));
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .015-.006*thin), yw = Math.max(YW(z), yc + .04-.028*thin), xw = Math.min(XW(z), w - .02),
    sill = [w - .075, bo], c = [w, yc], sh = [xw, yw], top = [xw - .014, yw + .01], p6 = [xw - .04, yw + .014],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    tro = z < TRO && z > RW;
  // the roof centre: flat out to the trough's edge, then a short wall down into it
  const q1 = tro ? [.17, p8[1]] : along(p8, p9, .17), q2 = tro ? [.13, p9[1]] : along(p8, p9, .13);
  // Curvature resides in each section, before the loft, so surface queries and trim follow it.
  // Keep all boundary landmarks, wheel openings and the deliberate periscope trough.
  const mid=(a,b,dx=0,dy=0)=>[Math.min(Math.max(a[0],b[0]),Math.max(Math.min(a[0],b[0]),(a[0]+b[0])*.5+dx)),Math.min(Math.max(a[1],b[1]),Math.max(Math.min(a[1],b[1]),(a[1]+b[1])*.5+dy))];
  const crown=(id,n,a,b,dx,dy)=>arc2(id,n,a,mid(a,b,dx,dy),b);
  return [ductSegment('low',7,sill,c,z,.028), ductSegment('up',9,c,sh,z,.022), crown('sh',4,sh,top,.005,.0035), crown('led',5,top,p6,.004,.0025), crown('side',10,p6,p7,.018,.007), crown('roofo',8,p7,p8,.012,.008),
    {id: 'roofc', pts: [...(tro?seg('',3,p8,q1):crown('',3,p8,q1,.004,.003)).pts,q2,...(tro?seg('',4,q2,p9):crown('',4,q2,p9,.004,.003)).pts.slice(1)]}];
}

// the side glass: the door glass up to the roof edge, behind the screen pillar
const WIN = [[.92, .785], [.34, 1.032], [-.52, 1.03], [-.64, .82], [-.62, .795]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * (x / .72) ** 2, inRear = (z, x) => z < RB - .01 && z > RW && x < .27;


// Rear lower contour in absolute owner target coordinates, not a shift from floor pixels.
// This is a structural section trial: painted sill and floor regenerated together.
// The side-sill reduction (35 mm) is provisional, based on the owner's visual feedback;
// no numeric side-sill target was supplied for this region.
const OWNER_REAR_LOWER_TARGET=[[-876.3,501],[-823.4,363],[-791.1999999999999,333.1],[-685.4,294],[-588.8,264.1],[-519.8,248],[-443.9,236.5],[-363.4,227.3],[-310.5,229.60000000000002],[-197.79999999999998,227.3],[-82.8,225],[4.6,229.60000000000002],[62.099999999999994,229.60000000000002],[103.49999999999999,229.60000000000002],[197.79999999999998,229.60000000000002],[225.39999999999998,229.60000000000002],[363.4,227.3],[462.29999999999995,229.60000000000002],[508.29999999999995,243.40000000000003],[581.9,257.20000000000005],[644,268.70000000000005],[713,289.40000000000003],[825.6999999999999,340],[853.3,264.1]];
function lowerFloor(z){
 const rear=smooth((-z-1.54)/.23),center=smooth((z+.80)/.20)*(1-smooth((z-.65)/.20));
 return YB(z)+.05405*center+rear*Math.max(0,.24705-YB(z));
}
function slimLowerSection(z,rows){
 const rear=smooth((-z-1.54)/.23),center=smooth((z+.80)/.20)*(1-smooth((z-.65)/.20));
 const floor=YB(z),bo=Math.max(floor,arch(z)),waist=rows[0].pts.at(-1)[1],bottom=rows[0].pts[0];
 const sideTarget=endLinear(OWNER_REAR_LOWER_TARGET,-bottom[0]*1000,1)*.001;
 const lift=.05405*center+rear*Math.max(0,Math.min(waist-.065,sideTarget+.01905)-bo);
 if(lift<=0)return rows;
 for(const row of rows)row.pts=row.pts.map(([x,y])=>{
  const w=sat((waist-y)/Math.max(.02,waist-bo));
  return [Math.max(0,x-.035*center*w),y+lift*w];
 });
 return rows;
}

function skin(rebuildRoof=false,rebuildLower=false) {
  const sec=z=>{const rows=rebuildRoof?roofSection(z):section(z);return rebuildLower?slimLowerSection(z,rows):rows;};
  const zs = [NOSE, TAIL, DUCT_IN, DUCT_OUT, DUCT_OUT-DUCT_LIP/2, DUCT_OUT-DUCT_LIP];
  for (const b of [...KEYS, ...ARCH_Z]) if (b > TAIL + .002 && b < NOSE - .002) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .012) zs.push(z);
  // Insert the exact wheel-registered owner nose stations in the pre-end-map loft grid.
  for(const [station] of [...OWNER_NOSE_UPPER,...OWNER_NOSE_LOWER]){
    if(station>101)continue;const target=ZF-station/1000;let lo=ZF-.102,hi=NOSE;
    if(target<lo||target>endMap(hi).z)continue;
    for(let i=0;i<32;i++){const m=(lo+hi)/2;if(endMap(m).z<target)lo=m;else hi=m;}
    zs.push((lo+hi)/2);
  }
  if(rebuildRoof)for(const [station] of OWNER_ROOF_TARGETS)zs.push(ZF-station/1000);
  return lp400Loft({section:sec, yb: rebuildLower?lowerFloor:YB, zs, front: .006, rear: .01, wellX: .58, outward: true, pick: (id, z, y, x) => {
    if ((id==='low'||id==='up') && ductDepth(z,y)>.012) return 'intake';
    if (id === 'side' && inPoly(z, rebuildRoof?roofOriginalY(z,y):y, WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && inScreen(z, x)) return 'glass';
    if (id === 'roofc' && inRear(z, x)) return 'glass';
    return 'paint';
  }});
}

// the rear plate, black on white, and the small "countach" script
const plateTex = () => canvasTex(512, 128, g => { g.fillStyle = '#f2f1ea'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#141414'; g.lineWidth = 6; g.strokeRect(5, 5, 502, 118);
  g.fillStyle = '#141414'; g.font = 'bold 82px "DIN Condensed", "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MO 197420', 256, 68); });
const scriptTex = () => canvasTex(512, 128, g => { g.fillStyle = '#d8dadb'; g.font = 'italic bold 92px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('countach', 256, 64); });
function dialFace(big) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e8e6dc'; g.lineCap = 'round';
    const n = big ? 41 : 21, a0 = PI * .75, a1 = PI * 2.25; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), b = i % (big ? 5 : 4) === 0, r0 = b ? 86 : 98; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill(); });
}

// the "telephone dial" alloy: a flat silver face with five big round holes round a raised centre with five studs; on a plain grooved tyre
function wheel(M, K, rim, spec) {
  const g = new THREE.Group();
  // Preserve the 14-inch bead/rim; scale only the rubber cross-section. Account for 4 mm tread height.
  const profile = [[-.1, .18], [-.116, .195], [-.124, .24], [-.121, .28], [-.104, .3], [-.06, .308], [0, .31], [.06, .308], [.104, .3], [.121, .28], [.124, .24], [.116, .195], [.1, .18]];
  const T = tyreParts(profile.map(([x,y])=>[x*spec.width/.248,.18+(y-.18)*(spec.radius-.004-.18)/(.31-.18)]));
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.35, .41], [.43, .49], [.51, .57], [.59, .65]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  // the polished rim lip, the dark barrel seen through the holes
  lathe([[.186, -.1], [.18, .07], [.188, .078], [.187, .088], [.176, .086], [.168, .072], [.16, .045]], rim);
  lathe([[.162, .02], [.12, .016], [.06, .014], [.001, .014]], M.dark);
  const s = new THREE.Shape(); s.absarc(0, 0, .166, 0, PI * 2, false);
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + PI / 10, h = new THREE.Path(); h.absarc(Math.cos(a) * .105, Math.sin(a) * .105, .043, 0, PI * 2, true); s.holes.push(h); }
  const face = new THREE.ExtrudeGeometry(s, {depth: .014, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 2, curveSegments: 16}).rotateY(PI / 2);
  K.add(face, rim, .045, 0, 0, g);
  // the raised centre with its five studs and a small cap
  lathe([[.062, .062], [.056, .07], [.042, .074], [.001, .074]], rim);
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 - PI / 10; K.cyl(.007, .008, .012, M.chrome, .078, Math.sin(a) * .038, Math.cos(a) * .038, 'x', 8, g); }
  K.cyl(.02, .022, .014, M.alloy, .08, 0, 0, 'x', 24, g);
  return g;
}

// paint as photographed: [body, metalness, roughness]
const COL = {giallo: [0xf7c600, .02, .18], rosso: [0xd23c18, .02, .2], blu: [0x2a54b4, .25, .22], argento: [0xb8bcbe, .6, .26], verde: [0x354b39,.28,.23], bianco: [0xeeeae0,.02,.21]};

// Reference-dimension candidate: remap only end regions outside the fixed wheel arch
// footprints. Keep axle/steering/cockpit coordinates and central shell unchanged.
// Published front/rear overhangs 0.933/0.757 m (LamboCars LP400 spec).
const endMap = z => {
  const front=z>1.66, start=front?1.66:-1.69, end=front?2.076:-2.08, delta=front?.107:.123;
  const t=Math.max(0,Math.min(1,(z-start)/(end-start)));
  return {z:z+delta*t*t*(3-2*t),slope:1+delta*6*t*(1-t)/(end-start)};
};
function fitEndCoachwork(root) {
  root.updateMatrixWorld(true);
  const point=new THREE.Vector3(), normal=new THREE.Vector3(), inverse=new THREE.Matrix4(), nWorld=new THREE.Matrix3(), nLocal=new THREE.Matrix3();
  root.traverse(o=>{
    if(!o.isMesh || !o.geometry?.attributes.position)return;
    const g=o.geometry; if(!g.boundingBox)g.computeBoundingBox();
    const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.min.z>=-1.69&&b.max.z<=1.66)return;
    const copy=g.clone(),p=copy.attributes.position,n=copy.attributes.normal;
    inverse.copy(o.matrixWorld).invert();nWorld.getNormalMatrix(o.matrixWorld);nLocal.getNormalMatrix(inverse);
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
      const m=endMap(point.z);if(m.z===point.z)continue;
      point.z=m.z;point.applyMatrix4(inverse);p.setXYZ(i,point.x,point.y,point.z);
      if(n){normal.fromBufferAttribute(n,i).applyMatrix3(nWorld);normal.z/=m.slope;normal.applyMatrix3(nLocal).normalize();n.setXYZ(i,normal.x,normal.y,normal.z);}
    }
    p.needsUpdate=true;if(n)n.needsUpdate=true;copy.computeBoundingBox();copy.computeBoundingSphere();o.geometry=copy;
  });
}

// Owner export lp400-owner-outline-and-lower-nose.json, baseline 377546f7.
// Both conflicting station 298 values retained. For this single-valued upper envelope,
// use the cabin-side -7 mm at the shared boundary provisionally; -58 remains unresolved.
// No rear changes: every rear control was zero. No independent axis rescaling.
const OWNER_NOSE_UPPER=[[-938,56],[-882,-9],[-779,0],[-662,-7],[-540,-6],[-418,-3],[-301,3],[-180,16],[-81,14],[-2,4],[101,4],[200,0],[298,-58]];
const OWNER_CABIN_UPPER=[[298,-7],[326,0],[349,1],[373,0],[401,-2],[424,-2],[452,0],[476,0],[499,0],[527,-2],[551,-2],[574,-2],[602,0],[626,0],[649,0],[677,-2],[700,-2],[724,-1],[752,0],[775,0],[799,-4],[827,-2],[850,-1],[874,-3],[902,-1],[925,0],[949,0],[977,0],[1000,0],[1023,0],[1052,0],[1075,0],[1098,0],[1126,0],[1150,0],[1173,0],[1201,0],[1225,0],[1248,0],[1276,0],[1300,0],[1323,0],[1351,0],[1375,0],[1398,0],[1426,0],[1449,0],[1473,1],[1501,3],[1524,2],[1548,0]];
const OWNER_NOSE_LOWER=[[-920,-5],[-895,-5],[-860,-5],[-810,-6],[-750,-5],[-680,-6],[-600,-6],[-520,-5],[-440,-6]];
const ownerUpper=[...OWNER_NOSE_UPPER.slice(0,-1),...OWNER_CABIN_UPPER];
const ownerLower=[...OWNER_NOSE_LOWER,[-405,0]];
// Match signed owner knots with shape-preserving cubic interpolation, not straight segments.
// Keep the existing front-end fade, cabin boundary choice and wheel registration intact.
const noseUpperCurve=curve(ownerUpper.map(([x,y])=>[x,y/1000]));
const noseLowerCurve=curve(ownerLower.map(([x,y])=>[x,y/1000]));
function noseUpperCorrection(x){const w=1-smooth((x-101)/99);return w*noseUpperCurve(x)+(1-w)*ownerInterpolate(ownerUpper,x);}
function ownerInterpolate(a,x){if(x<=a[0][0])return a[0][1]/1000;if(x>=a.at(-1)[0])return a.at(-1)[1]/1000;let i=1;while(a[i][0]<x)i++;const [l,v]=a[i-1],[h,w]=a[i];return (v+(w-v)*(x-l)/(h-l))/1000;}
function ownerOutlineFit(root,exterior,referenceFit,rebuildRoof=false){
  root.updateMatrixWorld(true);
  const point=new THREE.Vector3(),normal=new THREE.Vector3(),inverse=new THREE.Matrix4(),nw=new THREE.Matrix3(),nl=new THREE.Matrix3(),cache=new Map();
  function at(z){const key=Math.round(z*100000);if(cache.has(key))return cache.get(key);const zz=key/100000;let q=zz;if(referenceFit&&(zz>1.66||zz< -1.69)){let l=zz-.14,h=zz+.14;for(let i=0;i<25;i++){const m=(l+h)/2;if(endMap(m).z<zz)l=m;else h=m;}q=(l+h)/2;}q=Math.max(TAIL,Math.min(NOSE,q));const sectionPts=section(q).flatMap(a=>a.pts);const top=Math.max(...sectionPts.map(p=>p[1])),lo=YB(q),anchor=Math.min(top-.008,Math.max(lo+.025,arch(q)+.007,YK(q)));const x=(ZF-zz)*1000,up=x>1548||(rebuildRoof&&x>=195&&x<=1900)?0:noseUpperCorrection(x)*(x< -860?smooth((x+940)/80):1),down=x> -405?0:noseLowerCurve(x);const v={top,lo,anchor,up,down};cache.set(key,v);return v;}
  function delta(y,z){const a=at(z);if(y>=a.anchor)return a.up*sat((y-a.anchor)/Math.max(.008,a.top-a.anchor));return a.down*sat((a.anchor-y)/Math.max(.008,a.anchor-a.lo));}
  for(const o of exterior){if(!o.isMesh||!o.geometry?.attributes.position)continue;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.z<ZF-1.548)continue;const copy=g.clone(),p=copy.attributes.position,n=copy.attributes.normal;inverse.copy(o.matrixWorld).invert();nw.getNormalMatrix(o.matrixWorld);nl.getNormalMatrix(inverse);for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const y=point.y,z=point.z,d=delta(y,z);if(n){const h=.0005,sy=1+(delta(y+h,z)-delta(y-h,z))/(2*h),sz=(delta(y,z+h)-delta(y,z-h))/(2*h);normal.fromBufferAttribute(n,i).applyMatrix3(nw);normal.y/=Math.max(.05,sy);normal.z-=sz*normal.y;normal.applyMatrix3(nl).normalize();n.setXYZ(i,normal.x,normal.y,normal.z);}point.y+=d;point.applyMatrix4(inverse);p.setXYZ(i,point.x,point.y,point.z);}p.needsUpdate=true;if(n)n.needsUpdate=true;copy.computeBoundingBox();copy.computeBoundingSphere();o.geometry=copy;}
}

function lp400Loft({section, yb, zs, pick, wellX = .52, front = .06, rear = .05, wellInset = 0, outward = false}) {
  const Z = [...new Set(zs.map(z => +z.toFixed(4)))].sort((a, b) => b - a), S = Z.map(section), lists = {};
  const tri = (k, a, b, c) => {
    if (outward) {
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      if (nx*nx+ny*ny+nz*nz < 1e-22) return;
    }
    (lists[k] ||= []).push(...a, ...b, ...c);
  };
  const half = z => section(z).flatMap(r => r.pts);
  for (let j = 0; j < Z.length - 1; j++) for (const sd of [1, -1]) {
    S[j].forEach((r, ri) => { const r2 = S[j + 1][ri];
      for (let i = 0; i < r.pts.length - 1; i++) {
        const P = (q, z) => [sd * q[0], q[1], z], a = P(r.pts[i], Z[j]), b = P(r.pts[i + 1], Z[j]), c = P(r2.pts[i + 1], Z[j + 1]), d = P(r2.pts[i], Z[j + 1]),
          k = pick(r.id, (Z[j] + Z[j + 1]) / 2, (a[1] + b[1] + c[1] + d[1]) / 4, Math.abs(a[0] + b[0] + c[0] + d[0]) / 4);
        if ((sd > 0) !== outward) { tri(k, a, b, c); tri(k, a, c, d); } else { tri(k, a, c, b); tri(k, a, d, c); }
      } });
    // wheel wells and the belly
    const u = k => { const s = S[k][0].pts[0], y = yb(Z[k]); return [[sd * s[0], s[1], Z[k]], [sd * wellX, Math.max(s[1]-wellInset, y), Z[k]], [sd * wellX, y, Z[k]], [0, y, Z[k]]]; };
    const p = u(j), q = u(j + 1); for (let i = 0; i < 3; i++) { if(outward && sd>0){tri('under',p[i],q[i+1],q[i]);tri('under',p[i],p[i+1],q[i+1]);}else{tri('under', p[i], q[i], q[i + 1]); tri('under', p[i], q[i + 1], p[i + 1]);} }
  }
  const ends = [[Z[0], front], [Z[Z.length - 1], -rear]].map(([z, depth]) => {
    const p = half(z), ring = [[0, yb(z)], [wellX, yb(z)], ...p], cy = (yb(z) + p[p.length - 1][1]) / 2, N = 12;
    // each ring in is a little smaller and a little smoother than the one outside it, so the section's corners do not show as ripples
    const R = Array.from({length: N + 1}, (_, n) => { const t = n / N, s = Math.cos(t * PI / 2); let q = ring; for (let k = 0; k < n * 5; k++) q = q.map((p, i) => i === 0 || i === q.length - 1 ? p : [(q[i - 1][0] + 2 * p[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * p[1] + q[i + 1][1]) / 4]); return q.map(p => [p[0] * s, cy + (p[1] - cy) * s, z + depth * Math.sin(t * PI / 2)]); });
    for (let n = 0; n < N; n++) for (const sd of [1, -1]) for (let i = 0; i < ring.length - 1; i++) {
      const f = q => [sd * q[0], q[1], q[2]], a = f(R[n][i]), b = f(R[n][i + 1]), c = f(R[n + 1][i + 1]), d = f(R[n + 1][i]);
      if ((sd > 0) === (depth > 0)) { tri('cap', a, b, c); tri('cap', a, c, d); } else { tri('cap', a, c, b); tri('cap', a, d, c); }
    }
    // how far the closed end stands out at a point (x, y) on its face
    return (x, y) => { let s = 0; const dx = Math.abs(x), dy = y - cy; for (let i = 0; i < ring.length - 1; i++) { const a = [ring[i][0], ring[i][1] - cy], b = [ring[i + 1][0], ring[i + 1][1] - cy], ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex; if (!den) continue; const t = (a[0] * ey - a[1] * ex) / den, v = (a[0] * dy - a[1] * dx) / den; if (t > 0 && v >= -1e-6 && v <= 1 + 1e-6) s = Math.max(s, 1 / t); } return z + depth * Math.sqrt(Math.max(0, 1 - Math.min(1, s) ** 2)); };
  });
  const geo = {}; for (const [k, P] of Object.entries(lists)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (k === 'cap') { const m = mergeVertices(g, 2e-4); m.computeVertexNormals(); geo[k] = m; } else geo[k] = toCreasedNormals(g, PI * .21); }
  const sideX = (z, y) => { const p = half(z); let best = null; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (best === null || x > best) best = x; } } return best ?? p[1][0] - .1; };
  const topY = (z, x) => { const p = half(z); x = Math.abs(x); let best = 0; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) best = Math.max(best, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return best || p[p.length - 1][1]; };
  return {geo, sideX, topY, noseZ: ends[0], tailZ: ends[1]};
}


// All submitted control positions retained exactly. Source archives:
// docs/qa/lp400-owner-front-rear-consolidated.json
// docs/qa/lp400-owner-roof-window-corrections.json
const OWNER_ENDS={"front":[["upper",90,267,0,0,null],["lower",90,363,40,-6,null],["upper",125,188,0,0,null],["lower",125,507,74,3,null],["upper",160,139,0,0,null],["lower",160,509,47,3,null],["upper",195,139,0,0,null],["lower",195,509,19,15,null],["upper",230,122,0,0,null],["lower",230,511,2,13,null],["upper",265,112,0,0,null],["lower",265,511,1,15,null],["upper",300,110,0,0,null],["lower",300,511,-3,16,null],["upper",335,108,0,0,null],["lower",335,511,6,10,null],["upper",370,106,0,0,null],["lower",370,511,1,11,null],["upper",405,105,0,0,null],["lower",405,511,2,11,null],["upper",440,104,0,0,null],["lower",440,511,2,11,null],["upper",475,104,0,0,null],["lower",475,511,1,11,null],["upper",510,103,0,0,null],["lower",510,511,6,11,null],["upper",545,104,0,0,null],["lower",545,511,1,10,null],["upper",580,105,0,0,null],["lower",580,511,-2,10,null],["upper",615,105,0,0,null],["lower",615,511,1,10,null],["upper",650,107,0,0,null],["lower",650,511,0,9,null],["upper",685,109,0,0,null],["lower",685,511,3,7,null],["upper",720,111,0,0,null],["lower",720,511,-7,11,null],["upper",755,116,0,0,null],["lower",755,511,3,13,null],["upper",790,142,0,0,null],["lower",790,509,0,12,null],["upper",825,139,0,0,null],["lower",825,509,-13,0,null],["upper",860,139,0,0,null],["lower",860,509,-27,-9,null],["upper",895,188,0,0,null],["lower",895,449,0,0,null],["side",233,116,0,0,null],["side",766,116,0,0,null],["side",133,144,0,0,null],["side",866,144,0,0,null],["side",133,172,0,0,null],["side",866,172,0,0,null],["side",94,200,0,0,null],["side",905,200,0,0,null],["side",98,228,0,0,null],["side",901,228,0,0,null],["side",91,256,0,0,null],["side",908,256,0,0,null],["side",89,284,0,0,null],["side",910,284,0,0,null],["side",89,312,0,0,null],["side",910,312,0,0,null],["side",87,340,0,0,null],["side",912,340,0,0,null],["side",91,368,0,0,null],["side",908,368,0,0,null],["side",94,396,0,0,null],["side",905,396,0,0,null],["side",98,424,0,0,null],["side",901,424,0,0,null],["side",105,452,0,0,null],["side",894,452,0,0,null],["side",113,480,0,0,null],["side",886,480,0,0,null],["side",131,508,0,0,null],["side",868,508,0,0,null]],"rear":[["upper",90,267,16,-8,null],["lower",90,363,29,-8,null],["upper",125,188,-6,25,null],["lower",125,507,17,-92,null],["upper",160,139,-34,69,null],["lower",160,509,-4,-81,null],["upper",195,139,-60,68,null],["lower",195,509,7,-64,null],["upper",230,122,-89,82,null],["lower",230,511,14,-53,null],["upper",265,112,-123,83,null],["lower",265,511,9,-46,null],["upper",300,110,-158,78,null],["lower",300,511,7,-41,null],["upper",335,108,-192,71,null],["lower",335,511,7,-37,null],["upper",370,106,-227,66,null],["lower",370,511,-5,-38,null],["upper",405,105,-250,62,null],["lower",405,511,9,-37,null],["upper",440,104,-215,47,null],["lower",440,511,24,-36,null],["upper",475,104,-198,36,null],["lower",475,511,27,-38,null],["upper",510,103,-226,49,null],["lower",510,511,17,-38,null],["upper",545,104,-250,39,null],["lower",545,511,0,-38,null],["upper",580,105,-277,36,null],["lower",580,511,6,-38,null],["upper",615,105,-284,34,null],["lower",615,511,-17,-38,null],["upper",650,107,-274,30,null],["lower",650,511,8,-37,null],["upper",685,109,-279,28,null],["lower",685,511,16,-38,null],["upper",720,111,-294,25,null],["lower",720,511,1,-44,null],["upper",755,116,-314,23,null],["lower",755,511,-2,-50,null],["upper",790,142,-342,1,null],["lower",790,509,-10,-53,null],["upper",825,139,-263,3,null],["lower",825,509,-15,-62,null],["upper",860,139,-285,-1,null],["lower",860,509,-1,-84,null],["upper",895,188,-262,-49,null],["lower",895,449,-24,9,null],["side",233,116,0,0,null],["side",766,116,0,0,null],["side",133,144,0,0,null],["side",866,144,0,0,null],["side",133,172,0,0,null],["side",866,172,0,0,null],["side",94,200,0,0,null],["side",905,200,0,0,null],["side",98,228,0,0,null],["side",901,228,0,0,null],["side",91,256,0,0,null],["side",908,256,-4,2,null],["side",89,284,0,0,null],["side",910,284,-10,13,null],["side",89,312,0,0,null],["side",910,312,-11,14,null],["side",87,340,0,0,null],["side",912,340,-19,8,null],["side",91,368,0,0,null],["side",908,368,-21,4,null],["side",94,396,0,0,null],["side",905,396,-27,-2,null],["side",98,424,0,0,null],["side",901,424,-35,-5,null],["side",105,452,0,0,null],["side",894,452,-52,-16,null],["side",113,480,0,0,null],["side",886,480,-81,-30,null],["side",131,508,0,0,null],["side",868,508,-109,-48,null],["feature",650,107,0,0,"Rear right upper body"],["feature",685,109,0,0,"Rear right upper body"],["feature",720,111,0,0,"Rear right upper body"],["feature",755,116,0,0,"Rear right upper body"],["feature",790,142,-3,12,"Rear right upper body"],["feature",825,139,0,26,"Rear right upper body"],["feature",860,139,-2,34,"Rear right upper body"],["feature",895,188,-28,-8,"Rear right upper body"]]};
const OWNER_ROOF=[[200,792,16,10],[256,815,5,-4],[312,881,-23,-56],[363,857,-74,18],[420,876,-125,3],[476,899,-150,-19],[532,923,-202,-49],[583,946,-250,-99],[640,970,-233,-97],[696,988,-137,-56],[752,1016,-50,-26],[803,1031,-39,-16],[860,1059,-64,-36],[916,1068,-81,-29],[972,1068,-86,-9],[1023,1068,-137,13],[1080,1068,-177,12],[1136,1068,-231,0],[1192,1068,4,2],[1243,1068,3,2],[1300,1068,3,0],[1356,1068,0,0],[1412,1068,0,0],[1463,1073,1,-4],[1520,1063,-51,5],[1576,1063,-104,9],[1632,1063,-139,9],[1683,1063,-188,3],[1740,1063,-101,-1],[1796,1063,-23,0],[1852,1063,18,0]];
const OWNER_FRONT_CHIN=[[90,363,40,-6],[125,507,74,3],[160,509,47,3],[195,509,19,15],[230,511,2,13],[265,511,1,15],[300,511,-3,16],[335,511,6,10],[370,511,1,11],[405,511,2,11],[440,511,2,11],[475,511,1,11],[510,511,6,11],[545,511,1,10],[580,511,-2,10],[615,511,1,10],[650,511,0,9],[685,511,3,7],[720,511,-7,11],[755,511,3,13],[790,509,0,12],[825,509,-13,0],[860,509,-27,-9],[895,449,0,0]];
const OWNER_REAR_CHIN=[[90,363,29,-8],[125,507,17,-92],[160,509,-4,-81],[195,509,7,-64],[230,511,14,-53],[265,511,9,-46],[300,511,7,-41],[335,511,7,-37],[370,511,-5,-38],[405,511,9,-37],[440,511,24,-36],[475,511,27,-38],[510,511,17,-38],[545,511,0,-38],[580,511,6,-38],[615,511,-17,-38],[650,511,8,-37],[685,511,16,-38],[720,511,1,-44],[755,511,-2,-50],[790,509,-10,-53],[825,509,-15,-62],[860,509,-1,-84],[895,449,-24,9]];
// Monotone reduced roof mapping: two crossed owner target stations cannot be
// applied literally without folding the windscreen and tearing the roof.
// Keep actual submitted points above; use coherent panel displacement.
const ROOF_MAP=[[100,0,0],[200,0,0],[312,-23,-18],[450,-80,-14],[640,-110,-15],[800,-70,-14],[940,-50,-8],[1120,-50,0],[1300,0,0],[1463,0,0],[1650,-38,4],[1852,0,0],[2050,0,0]];

// Owner-defined silhouette in *target* coordinates, not a displacement field.
// Duplicate target stations are explicitly reported; the upper envelope is
// the measurable silhouette. Lower coincident targets remain in the archive.
const OWNER_ROOF_TARGETS=[[216,802],[261,811],[289,875],[295,879],[326,880],[330,874],[333,847],[407,873],[559,932],[702,990],[764,1015],[796,1023],[835,1039],[886,1081],[903,1080],[905,1068],[1196,1070],[1246,1070],[1303,1068],[1356,1068],[1412,1068],[1464,1069],[1469,1068],[1472,1072],[1493,1072],[1495,1066],[1639,1062],[1773,1063],[1870,1063]];
export const ownerRoofTargets=Object.freeze([{"originalStation":200,"originalY":792,"targetStation":216,"targetY":802},{"originalStation":256,"originalY":815,"targetStation":261,"targetY":811},{"originalStation":312,"originalY":881,"targetStation":289,"targetY":825},{"originalStation":363,"originalY":857,"targetStation":289,"targetY":875},{"originalStation":420,"originalY":876,"targetStation":295,"targetY":879},{"originalStation":476,"originalY":899,"targetStation":326,"targetY":880},{"originalStation":532,"originalY":923,"targetStation":330,"targetY":874},{"originalStation":583,"originalY":946,"targetStation":333,"targetY":847},{"originalStation":640,"originalY":970,"targetStation":407,"targetY":873},{"originalStation":696,"originalY":988,"targetStation":559,"targetY":932},{"originalStation":752,"originalY":1016,"targetStation":702,"targetY":990},{"originalStation":803,"originalY":1031,"targetStation":764,"targetY":1015},{"originalStation":860,"originalY":1059,"targetStation":796,"targetY":1023},{"originalStation":916,"originalY":1068,"targetStation":835,"targetY":1039},{"originalStation":972,"originalY":1068,"targetStation":886,"targetY":1059},{"originalStation":1023,"originalY":1068,"targetStation":886,"targetY":1081},{"originalStation":1080,"originalY":1068,"targetStation":903,"targetY":1080},{"originalStation":1136,"originalY":1068,"targetStation":905,"targetY":1068},{"originalStation":1192,"originalY":1068,"targetStation":1196,"targetY":1070},{"originalStation":1243,"originalY":1068,"targetStation":1246,"targetY":1070},{"originalStation":1300,"originalY":1068,"targetStation":1303,"targetY":1068},{"originalStation":1356,"originalY":1068,"targetStation":1356,"targetY":1068},{"originalStation":1412,"originalY":1068,"targetStation":1412,"targetY":1068},{"originalStation":1463,"originalY":1073,"targetStation":1464,"targetY":1069},{"originalStation":1520,"originalY":1063,"targetStation":1469,"targetY":1068},{"originalStation":1576,"originalY":1063,"targetStation":1472,"targetY":1072},{"originalStation":1632,"originalY":1063,"targetStation":1493,"targetY":1072},{"originalStation":1683,"originalY":1063,"targetStation":1495,"targetY":1066},{"originalStation":1740,"originalY":1063,"targetStation":1639,"targetY":1062},{"originalStation":1796,"originalY":1063,"targetStation":1773,"targetY":1063},{"originalStation":1852,"originalY":1063,"targetStation":1870,"targetY":1063}]);
export const ownerRoofConflicts=Object.freeze([{"originalStation":312,"targetStation":289,"targetHeight":825,"upperHeight":875},{"originalStation":972,"targetStation":886,"targetHeight":1059,"upperHeight":1081}]);
function roofTargetY(z,originalTop){
  const x=(ZF-z)*1000,A=OWNER_ROOF_TARGETS,a=A[0],b=A.at(-1);
  if(x<195||x>1900)return originalTop;
  if(x<a[0])return originalTop+(a[1]/1000-originalTop)*smooth((x-195)/(a[0]-195));
  if(x>b[0])return originalTop+(b[1]/1000-originalTop)*smooth((1900-x)/(1900-b[0]));
  let i=1;while(i<A.length-1&&A[i][0]<x)i++;
  const p=A[i-1],q=A[i],h=q[0]-p[0],t=(x-p[0])/h;const slope=(a,b)=>(b[1]-a[1])/(b[0]-a[0]);const tangent=j=>{if(j===0)return slope(A[0],A[1]);if(j===A.length-1)return slope(A[j-1],A[j]);const l=slope(A[j-1],A[j]),r=slope(A[j],A[j+1]);return l*r<=0?0:2*l*r/(l+r);};const m=tangent(i-1),n=tangent(i);return ((2*t*t*t-3*t*t+1)*p[1]+(t*t*t-2*t*t+t)*h*m+(-2*t*t*t+3*t*t)*q[1]+(t*t*t-t*t)*h*n)/1000;
}
function roofSection(z){
  const rows=section(z), all=rows.flatMap(r=>r.pts), top=Math.max(...all.map(p=>p[1]));
  const shoulder=rows.find(r=>r.id==='side').pts[0][1], desired=roofTargetY(z,top);
  if(Math.abs(desired-top)<1e-9)return rows;
  if(desired<=shoulder+.003||top<=shoulder+.003)return rows; // report via actual silhouette audit, never certify silently
  const ratio=(desired-shoulder)/(top-shoulder);
  for(const r of rows)r.pts=r.pts.map(([x,y])=>[x,y>shoulder?shoulder+(y-shoulder)*ratio:y]);
  return rows;
}
function roofMappedY(z,y){
  const rows=section(z),top=Math.max(...rows.flatMap(r=>r.pts).map(p=>p[1])),shoulder=rows.find(r=>r.id==='side').pts[0][1],target=roofTargetY(z,top);
  if(y<=shoulder||top<=shoulder+.003||target<=shoulder+.003)return y;
  return shoulder+(y-shoulder)*(target-shoulder)/(top-shoulder);
}
function roofOriginalY(z,y){
  const rows=section(z),top=Math.max(...rows.flatMap(r=>r.pts).map(p=>p[1])),shoulder=rows.find(r=>r.id==='side').pts[0][1],target=roofTargetY(z,top);
  if(y<=shoulder||top<=shoulder+.003||target<=shoulder+.003)return y;
  return shoulder+(y-shoulder)*(top-shoulder)/(target-shoulder);
}

const ownerEndPx=.0023;
function endLinear(a,x,k){if(x<=a[0][0])return a[0][k];if(x>=a.at(-1)[0])return a.at(-1)[k];let i=1;while(a[i][0]<x)i++;const p=a[i-1],q=a[i];return p[k]+(q[k]-p[k])*(x-p[0])/(q[0]-p[0]);}
function ownerFinalDelta(x,y,z,rebuildRoof=false,rebuildLower=false){
 const station=(ZF-z)*1000,roofWeight=smooth((y-.74)/.25);
 const rz=rebuildRoof?0:-endLinear(ROOF_MAP,station,1)*.001*roofWeight,ry=rebuildRoof?0:endLinear(ROOF_MAP,station,2)*.001*roofWeight;
 const frontW=smooth((z-1.68)/.32)*(1-smooth((y-.19)/.18));
 const u=x/ownerEndPx+500;
 // Front chin target mapped at its original x; use vertical edits, but
 // restrict horizontal contraction to a monotonic, symmetric corner taper.
 const fx=.001*(-Math.sign(x))*75*smooth((Math.abs(x)-.60)/.32)*frontW;
 const fy=-ownerEndPx*endLinear(OWNER_FRONT_CHIN,u,3)*frontW;
 // Rear reference uses opposite screen x. Lower contour is an absolute
 // target, not a shift to every part of the floor or to the wheels.
 const rearW=smooth((-z-1.69)/.32)*(1-smooth((y-.30)/.32));
 const screen=500-x/ownerEndPx,targetY=(.57+(325-(endLinear(OWNER_REAR_CHIN,screen,1)+endLinear(OWNER_REAR_CHIN,screen,3)))*ownerEndPx);
 const by=rebuildLower?0:Math.max(0,Math.min(.11,targetY-y))*rearW;
 const bx=(rebuildLower?0:-Math.sign(x)*.085)*smooth((Math.abs(x)-.60)/.32)*rearW;
 return [fx+bx,fy+by+ry,rz];
}
function ownerFinalFit(root,exterior,rebuildRoof=false,rebuildLower=false){
 root.updateMatrixWorld(true);const p=new THREE.Vector3(),n=new THREE.Vector3(),inv=new THREE.Matrix4(),nw=new THREE.Matrix3(),nl=new THREE.Matrix3();
 for(const o of exterior){if(!o.isMesh||!o.geometry?.attributes.position)continue;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.y<.74&&b.max.z<=1.68&&b.min.z>=-1.69)continue;
 const copy=g.clone(),a=copy.attributes.position,nn=copy.attributes.normal;inv.copy(o.matrixWorld).invert();nw.getNormalMatrix(o.matrixWorld);nl.getNormalMatrix(inv);
 for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const [x,y,z]=[p.x,p.y,p.z],d=ownerFinalDelta(x,y,z,rebuildRoof,rebuildLower);if(!d.some(Boolean))continue;
 if(nn){const h=.0005,dx=ownerFinalDelta(x+h,y,z,rebuildRoof,rebuildLower),ex=ownerFinalDelta(x-h,y,z,rebuildRoof,rebuildLower),dy=ownerFinalDelta(x,y+h,z,rebuildRoof,rebuildLower),ey=ownerFinalDelta(x,y-h,z,rebuildRoof,rebuildLower),dz=ownerFinalDelta(x,y,z+h,rebuildRoof,rebuildLower),ez=ownerFinalDelta(x,y,z-h,rebuildRoof,rebuildLower);const J=new THREE.Matrix3().set(1+(dx[0]-ex[0])/(2*h),(dy[0]-ey[0])/(2*h),(dz[0]-ez[0])/(2*h),(dx[1]-ex[1])/(2*h),1+(dy[1]-ey[1])/(2*h),(dz[1]-ez[1])/(2*h),(dx[2]-ex[2])/(2*h),(dy[2]-ey[2])/(2*h),1+(dz[2]-ez[2])/(2*h));n.fromBufferAttribute(nn,i).applyMatrix3(nw);if(Math.abs(J.determinant())>.08)n.applyMatrix3(J.invert().transpose());n.applyMatrix3(nl).normalize();nn.setXYZ(i,n.x,n.y,n.z);}
 p.x+=d[0];p.y+=d[1];p.z+=d[2];p.applyMatrix4(inv);a.setXYZ(i,p.x,p.y,p.z);}
 a.needsUpdate=true;if(nn)nn.needsUpdate=true;copy.computeBoundingBox();copy.computeBoundingSphere();o.geometry=copy;}
}

// Front trim conforms to the actual tessellated body, not an approximate section
// or an arbitrary Z fallback. All owner transforms are applied subsequently to
// both shell and trim together. Scope: front grille, lower lip, auxiliary lamps.
function frontMeshSurface(geo){
 const tris=[],cache=new Map();
 for(const key of ['paint','cap','lower','deck','under']){
  const g=geo[key];if(!g)continue;
  const p=g.attributes.position,ix=g.index;const n=ix?ix.count:p.count;
  for(let i=0;i<n;i+=3){
   const a=[];for(let j=0;j<3;j++){const q=ix?ix.getX(i+j):i+j;a.push([p.getX(q),p.getY(q),p.getZ(q)]);}
   if(Math.max(...a.map(v=>v[2]))<NOSE-.40||Math.min(...a.map(v=>v[1]))>.36||Math.max(...a.map(v=>v[1]))<.16)continue;
   tris.push(a);
  }
 }
 function slice(y){
  const key=Math.round(y*1e6);if(cache.has(key))return cache.get(key);
  const segments=[];
  for(const a of tris){
   const hits=[];
   for(let j=0;j<3;j++){
    const p=a[j],q=a[(j+1)%3],dy=q[1]-p[1];
    if(Math.abs(dy)<1e-10){if(Math.abs(y-p[1])<1e-8)hits.push([p[0],p[2]],[q[0],q[2]]);continue;}
    const t=(y-p[1])/dy;if(t>=-1e-8&&t<=1+1e-8)hits.push([p[0]+(q[0]-p[0])*t,p[2]+(q[2]-p[2])*t]);
   }
   for(let j=1;j<hits.length;j++){
    let a=hits[0],b=hits[j],min=NOSE-.40;
    if(a[1]<min&&b[1]<min)continue;
    if(a[1]<min){const t=(min-a[1])/(b[1]-a[1]);a=[a[0]+(b[0]-a[0])*t,min];}
    if(b[1]<min){const t=(min-b[1])/(a[1]-b[1]);b=[b[0]+(a[0]-b[0])*t,min];}
    segments.push([a,b]);
   }
  }
  const width=Math.max(0,...segments.flatMap(s=>s.map(p=>Math.abs(p[0]))));
  const value={segments,width};cache.set(key,value);return value;
 }
 function point(x,y,offset=0){
  const {segments,width}=slice(y);
  if(!segments.length)throw Error('LP400: no front body surface at y='+y);
  x=Math.max(-Math.max(0,width-.006),Math.min(Math.max(0,width-.006),x));
  let best=-Infinity,nearest=null,dist=Infinity;
  for(const [a,b] of segments){
   const lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0]),xx=Math.max(lo,Math.min(hi,x)),dx=Math.abs(xx-x);
   const z=Math.abs(b[0]-a[0])<1e-10?Math.max(a[1],b[1]):a[1]+(b[1]-a[1])*(xx-a[0])/(b[0]-a[0]);
   if(dx<1e-7)best=Math.max(best,z);
   if(dx<dist-1e-8||(Math.abs(dx-dist)<1e-8&&z>(nearest?.[1]??-Infinity))){dist=dx;nearest=[xx,z];}
  }
  return Number.isFinite(best)?[x,y,best+offset]:[nearest[0],y,nearest[1]+offset];
 }
 return {point,width:y=>slice(y).width,triangles:tris.length};
}

export function build(M, {paint = 'giallo', referenceFit = true, ownerRoofRebuild = true, ownerLowerRebuild = true} = {}) {
  const rebuildRoof=referenceFit&&ownerRoofRebuild,rebuildLower=referenceFit&&ownerLowerRebuild;
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'giallo';
  const [hex, metal, rough] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2});
  const S = skin(rebuildRoof,rebuildLower), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  // The loft already calculates paint normals at its selective crease threshold.
  // A second 13-degree split was exposing facets across the crowned panels.
  for (const k of ['glass', 'pane']) if (S.geo[k]) S.geo[k] = toCreasedNormals(S.geo[k], .23);
  glass.color.set(0x141b20); glass.opacity = .66;
  for(const name of ['paint','cap','lower','deck'])if(S.geo[name]){const o=add(S.geo[name],body);o.userData.lp400Coachwork=true;}add(S.geo.under,M.dark).userData.lp400Underbody=true;
  for (const [region,g] of [['windscreen-and-rear-glass',S.geo.glass],['side-window',S.geo.pane]]) { const mesh=add(g,glass); mesh.castShadow=false; mesh.userData.ownerAlignmentRegion=region; }
  if(S.geo.intake) add(S.geo.intake,M.dark);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => {const yy=rebuildRoof?roofMappedY(z,y):y;return [sd * (sideX(z, yy) + o), yy, z];});
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const faceWidth=(z,y)=>{let w=-1;const rows=rebuildRoof?roofSection(z):section(z);const p=(rebuildLower?slimLowerSection(z,rows):rows).flatMap(r=>r.pts);for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])w=Math.max(w,a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));}return w;};
  // Same sculpted shell used by the loft, rather than an independent fascia box.
  const frontSurface=frontMeshSurface(S.geo);
  const fasciaX=(u,y,limit)=>(2*u-1)*Math.min(limit,Math.max(0,frontSurface.width(y)-.006));
  const back=(x,y)=>{for(let z=TAIL;z<=TAIL+.32;z+=.004)if(faceWidth(z,y)>=Math.abs(x))return z<TAIL+.002?tailZ(x,y):z;return tailZ(x,y);};
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -2; return c; };
  const blackC = coat(M.black), darkC = coat(M.dark), amberC = coat(M.amber), redC = coat(M.red), lensC = coat(M.lens);
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .35, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false});
  const plate = new THREE.MeshStandardMaterial({map: plateTex(), roughness: .5}), script = decal(scriptTex());
  const gold = phys({color: 0xc9a030, metalness: .9, roughness: .3});

  // ---- the nose: a painted leading edge, under it the black panel with the parking lamps and indicators and the grille between them, a black lower lip; the shut headlamp lids and the badge
  sheet((u, v) => { const y = .24 + .095 * v, x = fasciaX(u,y,.72); return frontSurface.point(x,y,.004); }, [36, 5], blackC);
  for (let k = 0; k < 3; k++) { const y = .275 + k * .028; tube(run(-1, 1, 30).map(u => { const x = u * .34; return frontSurface.point(x,y,.008); }), .004, M.iron, {bend: .01, cap: false}); }
  sheet((u, v) => { const y=.17+.06*v,x=fasciaX(u,y,.76);return frontSurface.point(x,y,.006); }, [36, 2], blackC);
  for (const sd of [-1, 1]) {
    // Rectangular parking/indicator units are inset into the sloping upper nose,
    // separately from the low black grille, as on the photographed chassis.
    const lamp=(u,v)=>{const z=1.925+.116*v,x=sd*(.43+.29*u-.015*v);return [x,topY(z,x),z];};
    sheet((u,v)=>{const [x,y,z]=lamp(u,v);return [x,y+.006,z];},[10,4],blackC,4);
    sheet((u,v)=>{const [x,y,z]=lamp(.055+.89*u,.075+.85*v);return [x,y+.009,z];},[10,4],lensC,5);
    sheet((u,v)=>{const [x,y,z]=lamp(.38+.37*u,.14+.72*v);return [x,y+.012,z];},[5,3],amberC,6);
    // Lower auxiliary lamps sit in the grille panel, inboard of the upper pairs.
    sheet((u,v)=>{const x=sd*(.25+.135*u),y=.265+.058*v;return frontSurface.point(x,y,.012);},[6,3],lensC,4);
    // the pop-up headlamp lid, shut flush with the bonnet: its outline
    line(onTop(round([[sd * .36, 1.46], [sd * .76, 1.46], [sd * .7, 1.9], [sd * .36, 1.9]], 10), .002), .0018);
    // the front lid along the inside of each wing
    line(onTop(run(SBC + .05, 1.42, 16).map(z => [sd * .32, z])), .002);
  }
  line(onTop(run(-.32, .32, 10).map(x => [x, 1.42])), .002);
  { const z = 2.0, y = topY(z, 0); box(.05, .006, .06, gold, 0, y + .004, z, .002).rotation.x = Math.atan((topY(z - .05, 0) - topY(z + .05, 0)) / .1); }

  for (const sd of [-1, 1]) {
    // the side glass in a black frame, the slim horizontal split low in it, the screen pillar in black
    tube(onSide(sd, round(WIN, 8), .003), .007, M.black, {closed: true, bend: .01});
    line(onSide(sd, [[.69, .875], [-.63, .875]], .005), .005, M.black);
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .004), (rebuildRoof?roofMappedY(z,Y7(z)):Y7(z)) + .004, z]), .01, M.black, {bend: .01});
    // the scissor door: its shut lines, the front edge behind the front wheel and the back edge behind the glass
    const doorPath=[[1.0,.76],[.85,.55],[.74,.20],[.04,.20],[-.17,.53],[-.25,.80]];
    // Sample the whole shut line on the sculpted skin; a chord between endpoints
    // crosses inside convex surfaces and leaves misleading broken door seams.
    line(onSide(sd,doorPath.flatMap((a,i)=>i===doorPath.length-1?[a]:run(0,1,Math.max(6,Math.ceil(Math.hypot(doorPath[i+1][0]-a[0],doorPath[i+1][1]-a[1])/.018))).slice(0,-1).map(t=>[a[0]+(doorPath[i+1][0]-a[0])*t,a[1]+(doorPath[i+1][1]-a[1])*t])),.0035));
    // the NACA duct cut into the door, widening back into a deep black intake on the rear wing
    // Intake is part of the continuous skin; no overlapping dark sheet.
    // the airbox on the rear wing behind the side window: a low painted wedge, tallest at its black forward mouth and dying away into the wing
    { const x0 = .76, z0 = -.60, z1 = -1.36, y0 = topY(z0, x0) - .015, y1 = topY(z1, x0) - .012, h = .105, s = new THREE.Shape();
      s.moveTo(z0, y0); s.lineTo(z0 - .05, y0 + h); s.lineTo(z0 - .3, y0 + h - .004); s.lineTo(z1, y1 + .014); s.lineTo(z1, y1 - .03); s.lineTo(z0, y0 - .04);
      add(new THREE.ExtrudeGeometry(s, {depth: .17, bevelEnabled: false}).rotateY(-PI / 2), body, sd * x0 + .085, 0, 0);
      sheet((u, v) => [sd * x0 - .07 + .14 * u, y0 + .006 + (h - .018) * v, z0 - .05 * (.006 + (h - .018) * v) / h + .004], [4, 2], blackC, 4); }
    // louvred vents on the rear wing behind the airbox
    for (let k = 0; k < 5; k++) { const z = -1.36 - k * .07; line(onTop(run(.6, .82, 6).map(x => [sd * x, z]), .003), .009, M.black); }
    // the wheel arch lips
    for (const [c, , , bf, , br] of ARCH) tube(run(c - br + .012, c + bf - .012, 60).map(z => { const s = section(z)[0].pts[0]; return [sd * (s[0] + .003), s[1] + .003, z]; }), .005, M.dark, {bend: .006});
    // the small door mirror on its stalk
    { const z = .94, y = .77, x = sideX(z, y); box(.025, .06, .025, M.black, sd * (x - .01), y + .03, z, .006); box(.13, .07, .045, M.black, sd * (x + .04), y + .08, z, .012); }
    // Exact chassis 1120168 reference: side red lamp clusters, three horizontal lens cells,
    // a painted central panel and a low black valance; no full-width black louvred grille.
    const rearPatch=(poly,m)=>{
      const shape=new THREE.Shape();poly.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
      const g=new THREE.ShapeGeometry(shape),p=g.attributes.position;
      for(let i=0;i<p.count;i++){const x=sd*p.getX(i),y=p.getY(i);p.setXYZ(i,x,y,back(x,y)-.007);}
      g.computeVertexNormals();const mm=m.clone();mm.side=THREE.DoubleSide;return add(g,mm);
    };
    rearPatch([[.35,.765],[.82,.70],[.84,.56],[.41,.505],[.35,.55]],redC);
    for(const [a,b,m] of [[.40,.52,lensC],[.56,.68,redC],[.72,.81,amberC]])sheet((u,v)=>{const x=sd*(a+(b-a)*u),y=.615+.084*v;return [x,y,back(x,y)-.012];},[7,3],m,5);
    // Both exhaust pairs have continuous underbody runs, rather than floating cylinders.
    for(const x0 of [.15,.27]){const x=sd*x0;tube([[x,.28,TAIL+.38],[x,.255,TAIL+.17],[x,.25,TAIL-.015]],.032,M.iron,{bend:.035,cap:false});cyl(.036,.036,.075,chr,x,.25,TAIL+.002,'z',24);add(new THREE.CircleGeometry(.027,24),M.dark,x,.25,TAIL-.038).rotation.y=PI;}
  }
  // Matte-black lower valance spans between the opposing painted rear corners.
  const valanceShape=new THREE.Shape();valanceShape.moveTo(-.52,.38);valanceShape.lineTo(.52,.38);valanceShape.lineTo(.43,.24);valanceShape.lineTo(-.43,.24);valanceShape.closePath();
  const valanceGeo=new THREE.ExtrudeGeometry(valanceShape,{depth:.10,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2});add(valanceGeo,M.black,0,0,TAIL+.015);
  { const y=.435,z=back(0,y);add(new THREE.PlaneGeometry(.38,.095),plate,0,y,z-.006).rotation.y=PI; }
  { const x=.24,y=.65,z=back(x,y);add(new THREE.PlaneGeometry(.2,.045),script,x,y,z-.005).rotation.y=PI; }
  // the black rubber round the screen and the rear window, the single long wiper
  tube(run(-1, 1, 40).map(u => { const x = u * .72, z = SBC - (SBC - SBS) * u * u + .006; return [x, topY(z, x) + .004, z]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .58; return [x, topY(ST - .005, x) + .004, ST - .005]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 16).map(u => { const x = u * .26; return [x, topY(RW + .004, x) + .004, RW + .004]; }), .006, M.black, {bend: .01});
  line([[-.42, topY(SBC - .03, -.42) + .02, SBC - .03], [.5, topY(SBC - .14, .5) + .02, SBC - .14]], .005, M.black);
  // the engine lid: its shut line and a black louvred panel in the middle
  for (const sd of [-1, 1]) line(onTop(run(RW - .03, -1.95, 16).map(z => [sd * .5, z])));
  sheet((u, v) => { const x = (2 * u - 1) * .42, z = -1.12 - .55 * v; return [x, topY(z, x) + .002, z]; }, [16, 10], blackC);
  for (let k = 0; k < 10; k++) { const z = -1.14 - k * .055; line(onTop(run(-.4, .4, 10).map(x => [x, z]), .006), .008, M.dark); }

  const ownerExterior=[]; K.root.traverse(o=>{if(o.isMesh)ownerExterior.push(o);});
  // ---- cockpit: black leather, a wide tunnel, a single hooded binnacle and the black three-spoke wheel
  const leather = phys({color: 0x161616, roughness: .55, clearcoat: .2, map: grain('#d8d8d8', ['rgba(255,255,255,.08)', 'rgba(0,0,0,.15)'], 3000, 2, {repeat: [3, 3]})});
  const carpet = phys({color: 0x1a1a1c, roughness: .97}), crinkle = phys({color: 0x121214, roughness: .75});
  box(1.3, .02, 1.3, carpet, 0, .15, .12, .005); box(.3, .24, 1.1, leather, 0, .27, .1, .05);
  box(.8, .012, .76, crinkle, 0, 1.04, -.09, .005); box(1.36, .5, .05, crinkle, 0, .45, RB + .02, .02);
  for (const sd of [-1, 1]) { box(.04, .56, 1.36, leather, sd * .8, .47, .1, .02); box(.1, .04, .9, crinkle, sd * .76, .73, .05, .015); }
  for (const x of [-.33, .33]) {
    box(.42, .08, .46, leather, x, .22, -.2, .035);
    const b = new THREE.Group(); b.position.set(x, .5, -.46); b.rotation.x = -.38; K.root.add(b); box(.42, .56, .09, leather, 0, 0, 0, .04, b);
    for (let k = 0; k < 5; k++) box(.3, .006, .008, crinkle, 0, -.2 + k * .1, .046, .002, b);
    for (const s of [-1, 1]) box(.07, .5, .14, leather, s * .19, -.02, .04, .035, b);
  }
  box(1.4, .12, .26, crinkle, 0, .56, .64, .04); box(1.36, .05, .3, crinkle, 0, .63, .62, .02);
  { const x = .33, hz = .48; box(.44, .05, .2, leather, x, .77, hz + .06, .02); box(.44, .15, .03, crinkle, x, .69, hz + .12, .01);
    for (const [dx, dy, r, big] of [[-.1, .015, .058, 1], [.1, .015, .058, 1], [-.19, -.03, .028, 0], [.19, -.03, .028, 0]]) { const g = new THREE.Group(); g.position.set(x + dx, .69 + dy, hz + .1); g.rotation.y = PI; g.rotation.x = .12; K.root.add(g);
      add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(big), roughness: .4}), 0, 0, 0, g); torus(r + .003, .004, chr, 0, 0, .002, 'z', g, 36);
      box(.004, r * .8, .002, phys({color: 0xf2efe4, roughness: .5}), 0, r * .35, .003, .001, g).rotation.z = .9 - big * 1.7; } }
  // the gear lever in its open gate on the tunnel
  box(.12, .01, .16, chr, 0, .395, .12, .003); cyl(.007, .008, .2, chr, 0, .49, .12, 'y', 10); add(new THREE.SphereGeometry(.024, 16, 10), M.black, 0, .6, .12);
  for (const [x, w] of [[.22, .05], [.33, .06], [.44, .08]]) { box(w, .07, .012, M.alloy, x, .28, .84, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .35, .88, 'y', 6).rotation.x = .5; }
  const helm = new THREE.Group(); { const w = helm; w.position.set(.33, .6, .32); w.rotation.x = .42; K.root.add(w);
    torus(.17, .013, M.black, 0, 0, 0, 'z', w, 72);
    for (const a of [PI * 1.5, -.12, PI + .12]) { const s = new THREE.Group(); s.rotation.z = a; s.position.z = .012; w.add(s); box(.15, .026, .006, M.alloy, .09, 0, 0, .004, s); }
    cyl(.045, .042, .04, M.black, 0, 0, .025, 'z', 28, w); cyl(.022, .022, .006, gold, 0, 0, .002, 'z', 20, w);
    tube([[0, 0, .03], [0, 0, .33]], .018, M.black, {par: w}); }

  if(referenceFit) fitEndCoachwork(K.root);
  if(referenceFit) {ownerOutlineFit(K.root,ownerExterior,referenceFit,rebuildRoof);ownerFinalFit(K.root,ownerExterior,rebuildRoof,rebuildLower);}
  const rim = phys({color: 0xc6c9ca, metalness: .55, roughness: .3, clearcoat: .6});
  const wheels = [];
  // Isolated visual review only: preserve wheelbase and gameplay radius metadata.
  // Use nominal ground-contact placement as the initial unloaded datum, not a measured ride height.
  for (const [z,front,spec] of [[ZF,true,STANCE.front],[ZR,false,STANCE.rear]]) {
    const w=wheel(M,K,rim,spec);
    for (const sd of [-1,1]) { const c=w.clone(); c.position.set(sd*spec.track/2,spec.radius,z); if(sd<0)c.rotation.y=PI; c.rotateX(rnd()*6); K.root.add(c); wheels.push({node:c,of:w,front,r:TR}); }
  }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.33, .87, -.3], look: [.33, .72, 2], fov: 72}, name: 'Lamborghini Countach LP400', sub: '1974 Periscopio · owner-aligned Periscopio · ' + paint, length: 4.14, height: 1.07, centre: .5, road: true};
}
