// Lamborghini Countach LP400 "Periscopio" (1974), from the owner's photos of chassis 1120168 in Giallo Fly.
// The skin is flat panels meeting at hard creases, like the real car's beaten-aluminium-and-steel shell: a sharp flat wedge with the bonnet
// running straight on into the windscreen, the pop-up headlamps shut under flat lids, slim parking lamps and indicators in the nose and a
// black grille slot under it; a short roof with the periscope trough down its middle into the letterbox rear window between two sails;
// scissor doors (shut lines only) with a NACA duct cut into each; a low wedge airbox on each rear wing; slim trapezoid arches with no flares and
// no wing; a louvred engine lid and a tail of black louvres with the rectangular red and amber lamps.
// "Telephone dial" five-hole alloys on plain tyres. Inside, black leather, a single hooded binnacle and a three-spoke wheel.
import * as THREE from 'three';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, inPoly, loft, rnd} from './kit.js';

const TR = .32, ZF = 1.25, ZR = -1.2, NOSE = 2.07, TAIL = -2.07, TRK = .76;
const SBC = 1.06, SBS = 1.00, ST = .36, RB = -.62, RW = -.9, TRO = -.24;   // screen base (centre, and the foot of each pillar), screen top, back of the roof, foot of the rear window, start of the periscope trough

// every line along the body is straight between its keys, so each panel is flat and every key is a crease
const KEYS = new Set();
const lin = keys => { const k = [...keys].sort((a, b) => a[0] - b[0]); k.forEach(p => KEYS.add(p[0]));
  return z => { if (z <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (z <= k[i + 1][0]) return k[i][1] + (k[i + 1][1] - k[i][1]) * (z - k[i][0]) / (k[i + 1][0] - k[i][0]); return k[k.length - 1][1]; }; };
const runs = (...rs) => { const f = rs.map(lin), lo = rs.map(r => Math.min(...r.map(p => p[0]))), order = f.map((_, i) => i).sort((a, b) => lo[b] - lo[a]); return z => f[order.find(i => z >= lo[i] - 1e-9) ?? order[order.length - 1]](z); };

const W = lin([[-2.07, .9], [-1.85, .935], [-1.5, .945], [1.4, .945], [1.85, .91], [2.07, .8]]),
  // the underside: the nose is a thin blade whose chin sweeps back and down under it
  YB = lin([[-2.07, .36], [-1.96, .28], [-1.80, .19], [-1.70, .15], [1.75, .15], [1.98, .17], [2.07, .23]]),
  // the waist crease, the widest line on the flank, from the tip of the nose to the tail
  YK = lin([[-2.07, .64], [-1.76, .64], [-1.20, .60], [-.5, .57], [.8, .55], [1.6, .445], [2.07, .34]]),
  // the shoulder: falling dead straight from the screen pillar to the nose, the beltline under the side glass, kicking up over the rear wings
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
const arch = z => { for (const [c, top, af, bf, ar, br] of ARCH) { const d = Math.abs(z - c), at = z > c ? af : ar, ab = z > c ? bf : br; if (d < ab) return YB(z) + (top - YB(z)) * Math.sqrt(Math.max(0, 1 - (d / ab) ** (z > c ? 2.6 : 2.1))); } return 0; };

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
  return {id,pts:ts.map(t=>{const y=a[1]+dy*t;return [a[0]+(b[0]-a[0])*t+rounding*Math.sin(Math.PI*t)**2-ductDepth(z,y),y];})};
}
function section(z) {
  const thin=smooth((z-1.15)/.22)*(1-smooth((z-1.59)/.10));
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .015-.006*thin), yw = Math.max(YW(z), yc + .04-.028*thin), xw = Math.min(XW(z), w - .02),
    sill = [w - .075, bo], c = [w, yc], sh = [xw, yw], top = [xw - .014, yw + .01], p6 = [xw - .04, yw + .014],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    tro = z < TRO && z > RW;
  // the roof centre: flat out to the trough's edge, then a short wall down into it
  const q1 = tro ? [.17, p8[1]] : along(p8, p9, .17), q2 = tro ? [.13, p9[1]] : along(p8, p9, .13);
  return [ductSegment('low',7,sill,c,z,.012), ductSegment('up',9,c,sh,z,.009), seg('sh', 1, sh, top), seg('led', 1, top, p6), seg('side', 10, p6, p7), seg('roofo', 8, p7, p8),
    {id: 'roofc', pts: [...seg('', 3, p8, q1).pts, q2, ...seg('', 4, q2, p9).pts.slice(1)]}];
}

// the side glass: the door glass up to the roof edge, behind the screen pillar
const WIN = [[.92, .785], [.34, 1.032], [-.52, 1.03], [-.64, .82], [-.62, .795]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * (x / .72) ** 2, inRear = (z, x) => z < RB - .01 && z > RW && x < .27;

function skin() {
  const zs = [NOSE, TAIL, DUCT_IN, DUCT_OUT, DUCT_OUT-DUCT_LIP/2, DUCT_OUT-DUCT_LIP];
  for (const b of [...KEYS, ...ARCH_Z]) if (b > TAIL + .002 && b < NOSE - .002) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  return loft({section, yb: YB, zs, front: .006, rear: .01, wellX: .58, outward: true, pick: (id, z, y, x) => {
    if ((id==='low'||id==='up') && ductDepth(z,y)>.012) return 'intake';
    if (id === 'side' && inPoly(z, y, WIN)) return 'pane';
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
function wheel(M, K, rim) {
  const g = new THREE.Group();
  const T = tyreParts([[-.1, .18], [-.116, .195], [-.124, .24], [-.121, .28], [-.104, .3], [-.06, .308], [0, .31], [.06, .308], [.104, .3], [.121, .28], [.124, .24], [.116, .195], [.1, .18]]);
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
const COL = {giallo: [0xf7c600, .02, .18], rosso: [0xd23c18, .02, .2], blu: [0x2a54b4, .25, .22], argento: [0xb8bcbe, .6, .26]};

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
function ownerInterpolate(a,x){if(x<=a[0][0])return a[0][1]/1000;if(x>=a.at(-1)[0])return a.at(-1)[1]/1000;let i=1;while(a[i][0]<x)i++;const [l,v]=a[i-1],[h,w]=a[i];return (v+(w-v)*(x-l)/(h-l))/1000;}
function ownerOutlineFit(root,exterior,referenceFit){
  root.updateMatrixWorld(true);
  const point=new THREE.Vector3(),normal=new THREE.Vector3(),inverse=new THREE.Matrix4(),nw=new THREE.Matrix3(),nl=new THREE.Matrix3(),cache=new Map();
  function at(z){const key=Math.round(z*100000);if(cache.has(key))return cache.get(key);const zz=key/100000;let q=zz;if(referenceFit&&(zz>1.66||zz< -1.69)){let l=zz-.14,h=zz+.14;for(let i=0;i<25;i++){const m=(l+h)/2;if(endMap(m).z<zz)l=m;else h=m;}q=(l+h)/2;}q=Math.max(TAIL,Math.min(NOSE,q));const sectionPts=section(q).flatMap(a=>a.pts);const top=Math.max(...sectionPts.map(p=>p[1])),lo=YB(q),anchor=Math.min(top-.008,Math.max(lo+.025,arch(q)+.007,YK(q)));const x=(ZF-zz)*1000,up=x>1548?0:ownerInterpolate(ownerUpper,x),down=x> -405?0:ownerInterpolate(ownerLower,x);const v={top,lo,anchor,up,down};cache.set(key,v);return v;}
  function delta(y,z){const a=at(z);if(y>=a.anchor)return a.up*sat((y-a.anchor)/Math.max(.008,a.top-a.anchor));return a.down*sat((a.anchor-y)/Math.max(.008,a.anchor-a.lo));}
  for(const o of exterior){if(!o.isMesh||!o.geometry?.attributes.position)continue;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.z<ZF-1.548)continue;const copy=g.clone(),p=copy.attributes.position,n=copy.attributes.normal;inverse.copy(o.matrixWorld).invert();nw.getNormalMatrix(o.matrixWorld);nl.getNormalMatrix(inverse);for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const y=point.y,z=point.z,d=delta(y,z);if(n){const h=.0005,sy=1+(delta(y+h,z)-delta(y-h,z))/(2*h),sz=(delta(y,z+h)-delta(y,z-h))/(2*h);normal.fromBufferAttribute(n,i).applyMatrix3(nw);normal.y/=Math.max(.05,sy);normal.z-=sz*normal.y;normal.applyMatrix3(nl).normalize();n.setXYZ(i,normal.x,normal.y,normal.z);}point.y+=d;point.applyMatrix4(inverse);p.setXYZ(i,point.x,point.y,point.z);}p.needsUpdate=true;if(n)n.needsUpdate=true;copy.computeBoundingBox();copy.computeBoundingSphere();o.geometry=copy;}
}
export function build(M, {paint = 'giallo', referenceFit = true} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'giallo';
  const [hex, metal, rough] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  // light breaks hard wherever two panels meet at more than a few degrees
  for (const k of ['paint', 'glass', 'pane']) if (S.geo[k]) S.geo[k] = toCreasedNormals(S.geo[k], .23);
  glass.color.set(0x141b20); glass.opacity = .66;
  add(S.geo.paint, body); add(S.geo.cap, body); if (S.geo.lower) add(S.geo.lower, body); if (S.geo.deck) add(S.geo.deck, body); add(S.geo.under, M.dark);
  for (const [region,g] of [['windscreen-and-rear-glass',S.geo.glass],['side-window',S.geo.pane]]) { const mesh=add(g,glass); mesh.castShadow=false; mesh.userData.ownerAlignmentRegion=region; }
  if(S.geo.intake) add(S.geo.intake,M.dark);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const faceWidth=(z,y)=>{let w=0;const p=section(z).flatMap(r=>r.pts);for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]];if((a[1]-y)*(b[1]-y)<=0&&a[1]!==b[1])w=Math.max(w,a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));}return w;};
  const front=(x,y)=>{for(let z=NOSE;z>=NOSE-.4;z-=.004)if(faceWidth(z,y)>=Math.abs(x))return z>NOSE-.002?noseZ(x,y):z;return noseZ(x,y);};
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
  sheet((u, v) => { const x = (2 * u - 1) * .72, y = .24 + .095 * v; return [x, y, front(x, y) + .004]; }, [36, 5], blackC);
  for (let k = 0; k < 3; k++) { const y = .275 + k * .028; tube(run(-1, 1, 30).map(u => { const x = u * .34; return [x, y, front(x, y) + .008]; }), .004, M.iron, {bend: .01, cap: false}); }
  sheet((u, v) => { const y=.17+.06*v,x=(2*u-1)*.76;return [x,y,front(x,y)+.006]; }, [36, 2], blackC);
  for (const sd of [-1, 1]) {
    // Rectangular parking/indicator units are inset into the sloping upper nose,
    // separately from the low black grille, as on the photographed chassis.
    const lamp=(u,v)=>{const z=1.925+.116*v,x=sd*(.43+.29*u-.015*v);return [x,topY(z,x),z];};
    sheet((u,v)=>{const [x,y,z]=lamp(u,v);return [x,y+.006,z];},[10,4],blackC,4);
    sheet((u,v)=>{const [x,y,z]=lamp(.055+.89*u,.075+.85*v);return [x,y+.009,z];},[10,4],lensC,5);
    sheet((u,v)=>{const [x,y,z]=lamp(.38+.37*u,.14+.72*v);return [x,y+.012,z];},[5,3],amberC,6);
    // Lower auxiliary lamps sit in the grille panel, inboard of the upper pairs.
    sheet((u,v)=>{const x=sd*(.25+.135*u),y=.265+.058*v;return [x,y,front(x,y)+.012];},[6,3],lensC,4);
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
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .004), Y7(z) + .004, z]), .01, M.black, {bend: .01});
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
  if(referenceFit) ownerOutlineFit(K.root,ownerExterior,referenceFit);
  const rim = phys({color: 0xc6c9ca, metalness: .55, roughness: .3, clearcoat: .6});
  const w = wheel(M, K, rim), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.33, .87, -.3], look: [.33, .72, 2], fov: 72}, name: 'Lamborghini Countach LP400', sub: '1974 Periscopio · whole-profile candidate · ' + paint, length: 4.14, height: 1.07, centre: .5, road: true};
}
