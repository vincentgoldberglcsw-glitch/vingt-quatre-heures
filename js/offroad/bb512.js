// Ferrari 512 BB (1976), from the owner's photos: one lofted steel-and-aluminium skin, two-tone, the paint over a black lower body.
// A long flat nose with the headlamps hidden under pop-up lids and amber lamps on its leading edge, a black chin spoiler under the grille,
// a very raked screen, a roof that runs back into two sails down to the tail with the black louvred engine lid sunk between them,
// a NACA duct in the black just ahead of each rear wheel, and two round lamps a side in the tail. Five-spoke alloys with a centre nut;
// inside, red leather everywhere and a black three-spoke wheel.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

// Geometry-first reconstruction, 2026-12-24: coordinated nose, shoulders, glazing and roof stations fitted to the provisional registered 1978 profile. Peak height retained; reference perspective unresolved. Full render QA pending.
// Factory 1976 fitment: 215/70 VR15 front, 225/70 VR15 rear; 1500/1563 mm tracks.
const RF=.341, RR=.348, ZF=.98,ZR=-1.52,NOSE=2.165,TAIL=-2.15, TF=.750,TR=.7815;
const WHEELS=[[ZF,RF,TF,.215,true],[ZR,RR,TR,.225,false]];
const SBC = .70, SBS = .45, ST = -.19, RB = -.84, RW = -1.12;   // screen base (centre, and the foot of each pillar), screen top, back of the roof, foot of the rear window

const W = curve([[-2.2, .82], [-2.1, .88], [-1.8, .912], [-1, .915], [0, .905], [1, .912], [1.6, .9], [1.95, .86], [2.1, .79], [2.2, .68]]),
  YB = curve([[-2.2, .22], [-1.9, .16], [-1.6, .13], [1.3, .13], [1.8, .13], [2.1, .115], [2.2, .13]]),
  // the crease round the car, where the paint meets the black lower body (and the widest line)
  YK = curve([[-2.2, .44], [-1.8, .42], [0, .4], [1.6,.42],[1.965,.36],[2.2,.36]]),
  // the shoulder: the top of the front wings, the waist under the side glass, the rear wings rising into the sails
  YW = curve([[-2.2, .82], [-1.9, .85], [-1.5, .84], [-1.1, .78], [-.8, .70], [-.4, .665], [0, .66], [.45, .665], [.7, .70], [.98, .735], [1.3, .69], [1.7,.565],[1.965,.405],[2.2,.405]]),
  XW = curve([[-2.2, .76], [-1.8, .85], [-1, .86], [0, .85], [1, .86], [1.7, .84], [2.0, .78], [2.2, .64]]),
  X6 = curve([[-2.2, .72], [-1.5, .8], [-1, .8], [0, .79], [.6, .79], [1.5, .78], [2.0, .7], [2.2, .57]]),
  Y6 = curve([[-2.2, .84], [-1.9, .87], [-1.5, .87], [-1.1, .82], [-.8, .725], [-.4, .69], [0, .685], [.45, .69], [.7, .72], [.98, .775], [1.3, .725], [1.7,.59],[1.965,.418],[2.2,.418]]),
  // the edge of the bonnet, the screen pillar, the roof edge and the crest of each sail
  X7 = pieces([[SBS,.65],[.98,.70],[1.5,.72],[2.0,.64],[2.2,.5]], [[ST,.50],[.10,.55],[SBS,.65]], [[RB,.50],[-.50,.52],[ST,.50]], [[-2.2,.70],[-1.8,.73],[-1.4,.69],[RB,.50]]),
  Y7 = pieces([[SBS,.735],[.65,.785],[.98,.775],[1.31,.735],[1.74,.59],[1.965,.423],[2.2,.421]], [[ST,1.045],[.02,1.012],[.273,.88],[SBS,.735]], [[RB,1.045],[-.65,1.08],[-.42,1.075],[ST,1.045]], [[-2.2,.85],[-1.85,.90],[-1.52,.95],[-1.19,1.00],[-.912,1.045],[RB,1.045]]),
  // inside it: the bonnet crown, the screen, the roof, the foot of each sail on the engine lid; and the centre line
  X8 = pieces([[SBC,.30],[1.2,.25],[2.2,.10]], [[ST,.24],[SBC,.30]], [[RB,.24],[ST,.24]], [[-2.2,.50],[-1.5,.50],[RW,.43],[RB,.24]]),
  Y8 = pieces([[SBC,.788],[.98,.765],[1.31,.735],[1.74,.59],[1.965,.432],[2.2,.429]], [[ST,1.095],[0,1.06],[.273,.91],[.475,.746],[.653,.787],[SBC,.788]], [[RB,1.078],[-.65,1.109],[-.42,1.106],[ST,1.095]], [[-2.2,.825],[-1.8,.85],[-1.4,.87],[RW,.89],[-.912,1.048],[RB,1.078]]),
  Y9 = pieces([[SBC,.793],[.98,.77],[1.31,.74],[1.74,.595],[1.965,.437],[2.2,.434]], [[ST,1.11],[0,1.073],[.273,.922],[.475,.748],[.653,.792],[SBC,.793]], [[RB,1.092],[-.65,1.119],[-.42,1.12],[ST,1.11]], [[-2.2,.83],[-1.8,.852],[-1.4,.872],[RW,.895],[-.912,1.053],[RB,1.092]]);

const archR = r=>r+.021;
const arch = z => { for (const [c,r] of WHEELS) {const R=archR(r),d=Math.abs(z-c),base=YB(z);if(d<=R){const y=r+Math.sqrt(Math.max(0,R*R-d*d));return Math.max(base,y);} if(d>R&&d<R+.025){const t=1-(d-R)/.025;return base+(r-base)*t*t;}}return 0; };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), bo + .018), yw = Math.max(YW(z), yc + .06), xw = Math.min(XW(z), w - .04),
    archBlend = THREE.MathUtils.smoothstep(bo-YB(z), 0, .12),
    // Pull the visible arch lip out towards the actual tyre shoulder, not the inset rocker.
    sill = [w - (.07-.045*archBlend), bo], c = [w, yc], sh = [w - .012, yw - .05], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), Math.max(Y6(z), yw + .012)],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SBS && z > RB;
  return [arc2('low', 8, sill, [w - .01, bo + (yc - bo) * .5], c), arc2('up', 10, c, mid(c, sh, .006), sh), arc2('sh', 7, sh, [w - .018, yw + .002], top),
    arc2('led', 5, top, mid(top, p6, 0, .008), p6), arc2('side', 16, p6, mid(p6, p7, cab ? .05 : .025, .006), p7),
    arc2('roofo', 8, p7, [p7[0] - (p7[0] - p8[0]) * .32, p7[1]+(p8[1]-p7[1])*.35+(cab ? .010 : .002)], p8), arc2('roofc', 9, p8, mid(p8, p9, 0, .006), p9)];
}

// the side glass, the NACA duct ahead of each rear wheel (in the black)
const WIN = [[.43,.715],[-.19,1.035],[-.55,1.058],[-.83,1.005],[-1.01,.755],[-.92,.715]];
const NACA = [[-.62, .33], [-.7, .345], [-.86, .37], [-.98, .385], [-1.0, .37], [-1.0, .29], [-.98, .275], [-.86, .29], [-.7, .315]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC-SBS) * (x / .62) ** 2, inRear = z => z < RB && z > RW;

function skin() {
  const keep = [NOSE, TAIL];
  for (const b of [SBC, SBS, ST, RB, RW]) keep.push(b - .001, b + .001);
  const zs = [];
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  for (const [c,r] of WHEELS) for (let i=0;i<=64;i++) zs.push(c-(archR(r)+.025)*Math.cos(i/64*PI));
  // Keep exact glazing boundaries while suppressing near-coincident loft rings.
  const stations=[...keep];for(const z of zs.sort((a,b)=>a-b))if(z>TAIL&&z<NOSE&&stations.every(k=>Math.abs(k-z)>=.005))stations.push(z);
  return loft({section, yb: YB, zs:stations, front: .035, rear: .05, wellX: .52, wellInset:.045, pick: (id, z, y, x) => {
    if (id === 'low') return y<YK(z)+.002?'lower':'paint';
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
  glass.color.set(0x36434a);glass.opacity=.47;glass.roughness=.08;glass.metalness=0;glass.depthWrite=false;glass.transparent=true;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.lower, lower); add(S.geo.deck, M.trim); add(S.geo.under, M.dark);
  for (const g of [S.geo.glass, S.geo.pane]) add(g, glass).castShadow = false;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  // Limit projection to the actual end sections: sideX's fallback is intended for trim,
  // not a face search, and can otherwise project the bumper back into a wheel arch.
  const faceWidth = (z, y) => {
    const p=section(z).flatMap(r=>r.pts);let w=0;
    for(let i=0;i<p.length-1;i++){const [a,b]=[p[i],p[i+1]];if((a[1]-y)*(b[1]-y)<=0 && a[1]!==b[1])w=Math.max(w,a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]));}
    return w;
  };
  const front = (x,y) => {for(let z=NOSE;z>=NOSE-.24;z-=.004){if(faceWidth(z,y)>=Math.abs(x))return z>NOSE-.002?noseZ(x,y):z;}return noseZ(x,y);};
  const back = (x,y) => {for(let z=TAIL;z<=TAIL+.24;z+=.004){if(faceWidth(z,y)>=Math.abs(x))return z<TAIL+.002?tailZ(x,y):z;}return tailZ(x,y);};
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -2; return c; };
  const lowerC = coat(lower), darkC = coat(M.dark), amberC = coat(M.amber);

  // ---- the black lower nose and tail: bumper, grille, the panel under the tail lamps
  sheet((u, v) => { const y = YB(NOSE)+.004+(YK(NOSE)-YB(NOSE)-.004)*v, x=(2*u-1)*faceWidth(NOSE,y)*.98; return [x,y,noseZ(x,y)+.003]; }, [40, 10], lowerC);
  sheet((u, v) => { const y=YB(TAIL)+.004+(YK(TAIL)-YB(TAIL)-.004)*v, x=(2*u-1)*faceWidth(TAIL,y)*.98; return [x,y,tailZ(x,y)-.003]; }, [40, 10], lowerC);
  // the grille: a dark mesh with thin horizontal bars, between the driving lamps
  sheet((u, v) => { const x = (2 * u - 1) * .52, y = .2 + .17 * v; return [x, y, front(x, y) + .006]; }, [24, 4], darkC, 4);
  for (let k = 0; k < 5; k++) { const y = .215 + k * .035; tube(run(-1, 1, 24).map(u => { const x = u * .52; return [x, y, front(x, y) + .009]; }), .0035, M.alloy, {bend: .01, cap: false}); }
  { const y = .372, z = front(0, y); add(new THREE.PlaneGeometry(.045, .055), new THREE.MeshStandardMaterial({map: crest(), transparent: true, roughness: .3, metalness: .3}), 0, y + .045, front(0, y + .045) + .008); }
  // the chin spoiler, a black lip under the nose
  { const pts = run(-1, 1, 30).map(u => { const x=u*faceWidth(NOSE,.14)*.98; return [x,.115,noseZ(x,.14)+.015]; }); tube(pts, .018, M.black, {bend: .04}); }

  for (const sd of [-1, 1]) {
    // the side glass: black frame, the split between door glass and quarter light, the screen pillars in black
    tube(onSide(sd, round(WIN, 8), .003), .008, M.black, {closed: true, bend: .01});
    line(onSide(sd, [[-.56,.718],[-.56,1.052]], .004), .006, M.black);
    tube(run(SBS, ST, 32).map(z => {const x=sd*Math.min(X7(z),X6(z)-.045);return [x,topY(z,x)+.004,z];}), .008, M.black, {bend: .01});
    // shut lines: the door, the front lid along the wing, the rear clamshell along the crease
    const door=[[.47,.7],[.47,.4],[.46,.2],[.44,.16],[-.6,.16],[-.62,.2],[-.62,.4],[-.6,.7]];
    line(onSide(sd,door.flatMap((a,i)=>i===door.length-1?[a]:run(0,1,12).slice(0,-1).map(t=>[a[0]+(door[i+1][0]-a[0])*t,a[1]+(door[i+1][1]-a[1])*t]))));
    line(onTop(run(SBC + .03, 2.1, 30).map(z => [sd * Math.min(.7, X6(z) - .05), z])));
    line(onSide(sd, run(-1.0, -2.15, 14).map(z => [z, YK(z) + .03])));
    // the NACA duct in the black lower panel just ahead of the rear wheel, with a lip round its open back
    sheet((u, v) => { const z = -.6 - .4 * u, k = Math.pow(u, .7), y = .32 + (v - .5) * (.03 + .09 * k); return [sd * (sideX(z, y) + .004), y, z]; }, [14, 4], darkC, 4);
    line(onSide(sd, [[-1.0, .275], [-1.0, .385]], .006), .005, M.black);
    // the wheel arch lips
    for (const [c,r] of WHEELS) {const R=archR(r);tube(run(.015,PI-.015,56).map(t=>{const z=c-R*Math.cos(t),p=section(z)[0].pts[0];return [sd*(p[0]+.0015),p[1]+.0015,z];}),.0025,body,{bend:.004});}
    // the door pull, a small chrome lever at the back of the door under the glass
    { const z = -.52, y = .63, x = sideX(z, y); box(.012, .02, .09, chr, sd * (x + .005), y, z, .005); }
    // the door mirror: a body-coloured bullet on a short stalk
    { const z = .4, y = .73, x = sideX(z, y); tube([[sd * x, y, z], [sd * (x + .07), y + .06, z - .02]], .009, M.black); const m = add(new THREE.SphereGeometry(.05, 24, 12).scale(.7, .55, 1.3), body, sd * (x + .09), y + .085, z - .03); add(new THREE.CircleGeometry(.036, 24), M.chrome, sd * (x + .09), y + .085, z - .093).rotation.y = PI; }
    // the pop-up headlamp lids, closed: shut lines round them on the bonnet
    line(onTop(round([[sd*.4,1.52],[sd*.76,1.52],[sd*.78,1.92],[sd*.4,1.95]],12).concat([[sd*.4,1.52]]),.003),.0022);
    // the amber lamps on the leading edge of the nose, wrapping round the corner, in a chrome edge
    sheet((u, v) => { const z=1.97+.18*v-.05*u*u, edge=Math.max(...section(z).flatMap(r=>r.pts.map(p=>p[0])))-.028, x=sd*(.44+(Math.min(.80,edge)-.44)*u); return [x,topY(z,x)+.004,z]; }, [10, 4], amberC, 4);
    // driving lamps at the ends of the grille
    { const x = sd * .66, y = .29, z = front(x, y); box(.17, .07, .03, chr, x, y, z - .004, .012); box(.155, .056, .02, M.lens, x, y, z + .006, .01); }
    // tail: two round lamps a side in chrome rims, a small reversing lamp inboard; four pipes under the tail
    for (const [x0, r] of [[.64, .062], [.47, .062]]) { const x = sd * x0, y = .64, z = back(x, y); cyl(r + .01, r + .01, .03, chr, x, y, z + .006, 'z', 28); add(new THREE.SphereGeometry(r, 24, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .45), M.red, x, y, z - .01); }
    { const x = sd * .34, y = .64, z = back(x, y); cyl(.03, .03, .02, chr, x, y, z + .004, 'z', 20); add(new THREE.CircleGeometry(.024, 20), M.lens, x, y, z - .008).rotation.y = PI; }
    for (const x0 of [.24, .34]) { const x = sd * x0; cyl(.03, .03, .19, chr, x, .21, TAIL + .02, 'z', 20); add(new THREE.CircleGeometry(.024, 20), M.dark, x, .21, TAIL - .076).rotation.y = PI; }
    // wipers, parked
    line([[sd * .1 + .05, topY(SBC - .02, .1) + .02, SBC - .02], [sd * .1 + .5, topY(SBC - .15, .55) + .02, SBC - .14]], .005, M.black);
  }
  // the edge of the screen and rear window in black rubber, the line across the front of the lid, the number plate lamp bar
  tube(run(-1, 1, 40).map(u => { const x = u * .62, z = SBC - (SBC-SBS) * u * u + .006; return [x, topY(z, x) + .004, z]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .54; return [x, topY(ST - .005, x) + .004, ST - .005]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 20).map(u => { const x = u * .42; return [x, topY(RW + .004, x) + .004, RW + .004]; }), .007, M.black, {bend: .01});
  line(onTop(run(-1, 1, 20).map(u => [u * .7, 2.1])));
  { const x = 0, y = .64, z = back(x, y); box(.36, .12, .01, phys({color: 0xece9df, roughness: .5}), x, y, z - .006, .006); }
  // the engine lid: rows of black slats between the sails
  for(let k=0;k<13;k++){const z=-1.14-k*.067;sheet((u,v)=>{const x=-.43+.86*u,zz=z-.034*v;return [x,topY(zz,x)+.003+.011*v,zz];},[24,3],M.black);
    sheet((u,v)=>{const x=-.43+.86*u,zz=z-.034;return [x,topY(zz,x)+.003+.011*(1-v),zz-.002*v];},[24,1],M.trim);}

  // ---- cockpit: red leather everywhere, a black hooded binnacle, the open gear gate, the black three-spoke wheel
  const leather = phys({color: 0xa01c16, roughness: .55, sheen: .4, sheenColor: 0xff8070, map: grain('#e6d8d4', ['rgba(255,255,255,.1)', 'rgba(60,0,0,.15)'], 4000, 2, {repeat: [3, 3]})});
  const carpet = phys({color: 0x7e1612, roughness: .97}), crinkle = phys({color: 0x141416, roughness: .75});
  box(1.3, .02, 1.3, carpet, 0, .15, .12, .005); box(.22, .2, 1.0, leather, 0, .25, .06, .05);
  sheet((u,v)=>{const x=(u-.5)*.78,z=-.76+.49*v;return [x,topY(z,x)-.024,z];},[16,16],leather,1); box(1.36, .55, .05, leather, 0, .45, RB + .02, .02); box(1.36, .03, .22, leather, 0, .74, RB - .09, .01);
  for (const sd of [-1, 1]) { box(.05, .42, 1.0, leather, sd * .74, .44, -.12, .02); box(.08, .05, .7, leather, sd * .74, .66, -.15, .02); for (let k = 0; k < 6; k++) box(.006, .1, .006, crinkle, sd * .714, .5, -.3 - k * .02, .002); }
  for (const x of [-.31, .31]) {
    box(.43,.09,.48,leather,x,.22,-.2,.044);for(let j=0;j<5;j++)tube([[x-.14,.269,-.38+j*.075],[x,.272,-.38+j*.075],[x+.14,.269,-.38+j*.075]],.0015,crinkle,{bend:.008,cap:false});
    const b = new THREE.Group(); b.position.set(x, .52, -.48); b.rotation.x = -.32; K.root.add(b); box(.44, .6, .09, leather, 0, 0, 0, .04, b);
    for (let k = 0; k < 5; k++) box(.3, .006, .008, crinkle, 0, -.2 + k * .1, .046, .002, b);
    for (const s of [-1, 1]) { box(.07, .55, .14, leather, s * .2, -.02, .04, .035, b); box(.07, .1, .44, leather, x + s * .2, .28, -.2, .035).position.set(x + s * .2, .28, -.2); }
  }
  // the dash: red leather top under the screen, a black binnacle with two big dials and four small ones in front of the driver
  box(1.4, .12, .26, leather, 0, .58, .66, .04); box(1.36, .05, .3, leather, 0, .65, .64, .02);
  { const x = .3, hz = .5; box(.46, .05, .16, leather, x, .72, hz + .06, .02); box(.46, .16, .03, crinkle, x, .64, hz + .1, .01);
    for (const [dx, dy, r, big] of [[-.1, .015, .062, 1], [.1, .015, .062, 1], [-.2, -.035, .03, 0], [.2, -.035, .03, 0], [0, -.04, .028, 0]]) { const g = new THREE.Group(); g.position.set(x + dx, .64 + dy, hz + .085); g.rotation.y = PI; g.rotation.x = .12; K.root.add(g);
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
