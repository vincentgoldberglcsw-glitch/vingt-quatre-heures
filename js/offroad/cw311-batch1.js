// Batch 1 workshop candidate; original module is retained unchanged.
// Mercedes-Benz CW311 (1978), the mid-engined wedge Eberhard Schulz built for the AMG V8, from the owner's photos (the later Isdera Imperator 108i only for shape, tail and wheels).
// One lofted white skin: a low wedge nose with a black mesh grille carrying a big three-pointed star, twin round lamps sunk into each side of the nose and an amber
// lamp at each corner, a very raked screen, gullwing doors cut into the roof, a periscope mirror pod on the roof, an intake behind each door and black-and-yellow
// louvres low on the flank, "bb" letters on the flanks, nose and tail, a flat engine lid that hinges up at the back, a full-width ribbed tail-lamp bar and a round pipe;
// flat white "turbine" wheels with five holes on plain tyres. Inside, dark cloth seats and a black three-spoke wheel.
import * as THREE from 'three';
import {bakedCW311} from './cw311-shell.js';
export {loadShell as ready} from './cw311-shell.js';
import {recessRegion,ventBlade} from './recess-detail.js';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .32, ZF = 1.2, ZR = -1.3, NOSE = 2.1, TAIL = -2.1, TRK = .775;
const SBC = .95, SBS = .74, ST = -.05, RB = -.62, RW = -1.06;   // screen base (centre, and the foot of each pillar), screen top, back of the roof, foot of the rear window

const W = curve([[-2.1, .86], [-1.9, .9], [-1.4, .92], [0, .92], [1.2, .92], [1.7, .9], [1.95, .86], [2.1, .78]]),
  YB = curve([[-2.1, .24], [-1.9, .17], [-1.6, .14], [1.4, .14], [1.85, .15], [2.1, .19]]),
  // the widest line, low on the flank
  YK = curve([[-2.1, .44], [-1.6, .43], [0, .42], [1.6, .41], [2.1, .38]]),
  // the shoulder: a low waist under the side glass that falls to the nose and lifts over the engine
  YW = curve([[-2.1, .8], [-1.7, .82], [-1.3, .8], [-1.0, .77], [-.6, .74], [0, .725], [.6, .7], [1.1, .705], [1.6, .625], [1.95, .52], [2.1, .46]]),
  XW = curve([[-2.1, .8], [-1.8, .88], [0, .885], [1.7, .87], [2.1, .72]]),
  X6 = curve([[-2.1, .74], [-1.8, .82], [-1, .82], [0, .8], [.6, .8], [1.5, .8], [2.0, .7], [2.1, .6]]),
  Y6 = curve([[-2.1, .82], [-1.7, .84], [-1.3, .82], [-1.0, .79], [-.6, .76], [0, .745], [.6, .72], [1.1, .718], [1.6, .645], [1.95, .54], [2.1, .48]]),
  // the edge of the bonnet, the screen pillar, the roof edge and the edge of the engine lid
  X7 = pieces([[SBS, .72], [1.0, .76], [1.6, .76], [2.0, .68], [2.1, .58]], [[ST, .6], [.35, .65], [SBS, .72]], [[RB, .62], [-.5, .6], [ST, .6]], [[-2.1, .72], [-1.7, .76], [-1.25, .72], [RB, .62]]),
  Y7 = pieces([[SBS, .735], [1.0, .7], [1.5, .645], [1.9, .56], [2.1, .495]], [[ST, 1.07], [.35, .92], [SBS, .735]], [[RB, 1.065], [-.5, 1.085], [ST, 1.07]], [[-2.1, .87], [-1.7, .9], [-1.3, .95], [-1.0, 1.0], [RB, 1.065]]),
  // inside it: the bonnet crown, the screen, the roof, the engine lid; and the centre line
  X8 = pieces([[SBC, .3], [1.3, .3], [2.1, .15]], [[ST, .28], [SBC, .3]], [[RB, .28], [ST, .28]], [[-2.1, .5], [-1.5, .52], [RW, .48], [RB, .28]]),
  Y8 = pieces([[SBC, .735], [1.25, .7], [1.6, .65], [1.9, .58], [2.1, .51]], [[ST, 1.1], [.25, 1.0], [.55, .875], [.8, .79], [SBC, .735]], [[RB, 1.1], [-.5, 1.12], [ST, 1.1]], [[-2.1, .885], [-1.7, .905], [-1.4, .92], [RW, .93], [RB, 1.1]]),
  Y9 = pieces([[SBC, .739], [1.25, .704], [1.6, .655], [1.9, .585], [2.1, .515]], [[ST, 1.115], [.25, 1.015], [.55, .885], [.8, .797], [SBC, .739]], [[RB, 1.115], [-.5, 1.13], [ST, 1.115]], [[-2.1, .89], [-1.7, .91], [-1.4, .925], [RW, .934], [RB, 1.115]]);

const arch = z => { for (const [c, R] of [[ZF, .36], [ZR, .37]]) { const d = Math.abs(z - c); if (d < R) return TR + Math.sqrt(R * R - d * d) * .97; } return 0; };

function section(z) {
  // Body control rails, independent of wheel opening. The arch removes the lower flank,
  // rather than pushing the entire fender, shoulder and bonnet upward.
  const w = W(z), opening = arch(z), bo = Math.max(YB(z), opening);
  const shoulder = Math.max(YW(z), opening + .023), xw = Math.min(XW(z), w - .032);
  const crown = Math.max(Y6(z), shoulder + .012);
  const yc = Math.max(bo + .007, Math.min(shoulder - .012, YK(z)));
  const taper = Math.max(0,(-z-1.45)/.65)*.09 + Math.max(0,(z-1.75)/.35)*.035;
  const sill = [w - (opening > YB(z) ? .012 : .075) - taper, bo];
  const c = [w - taper*.42, yc], sh = [w - .009, shoulder - .007], top = [xw, shoulder];
  const p6 = [Math.min(X6(z), xw - .022), crown];
  const p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), crown + .004)];
  const p8 = [Math.min(X8(z), p7[0] - .012), Math.max(Y8(z), p7[1] - .012)];
  const p9 = [0, Math.max(Y9(z), p8[1] - .006)];
  const mid = (p,q,dx=0,dy=0) => [(p[0]+q[0])/2+dx,(p[1]+q[1])/2+dy];
  const cab = z < SBS && z > RB;
  // The original CW311 has a deep sculpted rocker duct, not a flat slab door.
  const duct=arc2('low',16,sill,[w-.037-taper*.7,(bo+yc)/2],c);
  const clamp=v=>Math.max(0,Math.min(1,v));
  const a=clamp((.69-z)/.93), end=clamp((z+.61)/.08);
  if(opening<.21)for(const p of duct.pts){const t=clamp((p[1]-.195)/.075)*clamp((.405-p[1])/.036);p[0]-=.105*a*end*t;}
  return [duct,
    arc2('up',10,c,mid(c,sh,.002),sh),
    arc2('sh',9,sh,[w-.014,shoulder],top),
    arc2('led',5,top,mid(top,p6,0,.004),p6),
    arc2('side',20,p6,mid(p6,p7,cab?.027:.012,.002),p7),
    arc2('roofo',10,p7,[p7[0]-(p7[0]-p8[0])*.36,(p7[1]+p8[1])/2+(cab?.012:.003)],p8),
    arc2('roofc',11,p8,mid(p8,p9,0,.002),p9)];
}

// the side glass: the door glass and a small quarter light behind it, in one dark band
const WIN = [[.66,.755],[.48,.87],[-.02,1.045],[-.40,1.045],[-.50,.79],[-.46,.755]], QUARTER=[[-.59,1.03],[-.70,.995],[-.98,.885],[-.84,.795],[-.64,.86]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * (x / .7) ** 2, inRear = z => z < RB && z > RW;

function skin(lookupOnly = false) {
  const zs = [NOSE, TAIL, -1.96, -1.57];
  for (const b of [SBC, SBS, ST, RB, RW,.69,-.53,-.61]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .024) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - .385 * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs: lookupOnly ? [TAIL,NOSE] : zs.filter(z => z >= TAIL && z <= NOSE), front: .03, rear: .03, wellX: .54, pick: (id, z, y, x) => {
    if (id === 'side' && (inPoly(z, y, WIN) || inPoly(z,y,QUARTER))) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && inScreen(z, x)) return 'glass';
    if (id === 'roofc' && inRear(z) && x < .5) return 'glass';
    if ((id === 'roofo' || id === 'roofc') && z < -1.57 && z > -1.96 && x < .51) return 'vent';
    return 'paint';
  }});
}

// lettering: the lower-case "bb" in heavy black, and the 1978 German plate, black on white
const bbTex = () => canvasTex(256, 128, g => { g.fillStyle = '#121212'; g.font = 'bold 118px Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('bb', 128, 70); });
const plateTex = () => canvasTex(520, 110, g => { g.fillStyle = '#f2f1ea'; g.fillRect(0, 0, 520, 110); g.strokeStyle = '#141414'; g.lineWidth = 6; g.strokeRect(5, 5, 510, 100);
  g.fillStyle = '#141414'; g.font = 'bold 76px "DIN Condensed", "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('F·CW 311', 260, 60); });
function dialFace(big) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e8e6dc'; g.lineCap = 'round';
    const n = big ? 41 : 21, a0 = PI * .75, a1 = PI * 2.25; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), b = i % (big ? 5 : 4) === 0, r0 = b ? 86 : 98; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill(); });
}

// the three-pointed star in its ring, facing +z, centred on the group
function star(K, M, r, par) {
  const {torus, add} = K, g = new THREE.Group(); par.add(g);
  torus(r, r * .07, M.chrome, 0, 0, 0, 'z', g, 48);
  // three long tapered points, meeting at a small boss
  for (let i = 0; i < 3; i++) { const a = PI / 2 + i * PI * 2 / 3, k = r * .16, s = new THREE.Shape(); s.moveTo(Math.cos(a) * r * .97, Math.sin(a) * r * .97); s.lineTo(Math.cos(a + PI / 3) * k, Math.sin(a + PI / 3) * k); s.lineTo(Math.cos(a - PI / 3) * k, Math.sin(a - PI / 3) * k); s.closePath();
    add(new THREE.ExtrudeGeometry(s, {depth: r * .05, bevelEnabled: true, bevelThickness: r * .03, bevelSize: r * .02, bevelSegments: 2}), M.chrome, 0, 0, -r * .03, g); }
  K.cyl(r * .17, r * .17, r * .1, M.chrome, 0, 0, 0, 'z', 16, g);
  return g;
}

// the flat "turbine" wheel, painted white: a dished face with five round holes, a ring of short slots round the rim, a silver cap; on a plain grooved tyre
function wheel(M, K, rim) {
  const g = new THREE.Group();
  const T = tyreParts([[-.1, .19], [-.116, .205], [-.124, .25], [-.121, .29], [-.104, .31], [-.06, .318], [0, .32], [.06, .318], [.104, .31], [.121, .29], [.124, .25], [.116, .205], [.1, .19]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.35, .41], [.43, .49], [.51, .57], [.59, .65]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.196, -.1], [.19, .075], [.198, .083], [.197, .092], [.186, .09], [.178, .076], [.17, .05]], rim);
  lathe([[.17, .03], [.12, .026], [.06, .024], [.001, .024]], M.dark);
  const s = new THREE.Shape(); s.absarc(0, 0, .176, 0, PI * 2, false);
  // Original period turbine: solid dished center with peripheral cooling slots.
  for (let k = 0; k < 20; k++) { const a = k / 20 * PI * 2, h = new THREE.Path(), r0 = .135, r1 = .169, da = .091;
    h.moveTo(Math.cos(a - da) * r0, Math.sin(a - da) * r0); h.lineTo(Math.cos(a + da) * r0, Math.sin(a + da) * r0); h.lineTo(Math.cos(a + da) * r1, Math.sin(a + da) * r1); h.lineTo(Math.cos(a - da) * r1, Math.sin(a - da) * r1); s.holes.push(h); }
  const face = new THREE.ExtrudeGeometry(s, {depth: .016, bevelEnabled: true, bevelThickness: .005, bevelSize: .004, bevelSegments: 2, curveSegments: 14}).rotateY(PI / 2);
  K.add(face, rim, .05, 0, 0, g);
  lathe([[.066, .07], [.05, .082], [.03, .088], [.001, .09]], rim);
  K.cyl(.036, .04, .018, rim, .095, 0, 0, 'x', 48, g); const emblem=star(K,M,.024,g); emblem.rotation.y=PI/2; emblem.position.x=.105;
  return g;
}

// paint as photographed: [body, metalness, roughness]
const COL = {weiss: [0xeceae2, .02, .2], silber: [0xc0c4c6, .6, .26]};

export function build(M, {paint = 'weiss'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'weiss';
  const [hex, metal, rough] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough * 0.95, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.4});
  const S = skin(true), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  for(const g of Object.values(S.geo))g.dispose(); S.geo = bakedCW311();
  glass.color.set(0x455b68); glass.opacity = .43;
  add(S.geo.paint, body); add(S.geo.cap, body); if (S.geo.lower) add(S.geo.lower, body); if (S.geo.deck) add(S.geo.deck, body); add(S.geo.under, M.dark);
  if(S.geo.vent)recessRegion(K,S.geo.vent,M.dark,M.black,.025);
  if(S.geo.lamp)recessRegion(K,S.geo.lamp,chr,chr,.045);
  for (const g of [S.geo.glass, S.geo.pane]) add(g, glass).castShadow = false;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const back = (x, y) => { let z = TAIL; for (; z < 0; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -2; return c; };
  const blackC = coat(M.black), darkC = coat(M.dark), amberC = coat(M.amber), redC = coat(M.red);
  const decal = t => { const m = new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .35, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false}); return m; };
  const bb = decal(bbTex()), plate = new THREE.MeshStandardMaterial({map: plateTex(), roughness: .5});
  const yellow = phys({color: 0xf0c018, roughness: .35, clearcoat: .5});

  const lampCover = phys({color:0xf4f4ec, metalness:0, roughness:.085, transparent:true, opacity:.23, depthWrite:false, clearcoat:1});
  const reflector = phys({color:0xe5e7e5, metalness:.98, roughness:.16});
  // ---- the nose: a black bumper band, the mesh grille with the star, the plate above it, the twin lamps sunk into the nose and an amber lamp at each corner
  sheet((u, v) => { const y = .245 + .172 * v, x = (2*u-1)*(.69+.055*Math.sin(Math.PI*v/2)); return [x, y, front(x, y) + .003]; }, [40, 10], blackC);
  { const mesh = phys({color: 0x111213, roughness: .6, metalness: .3, map: canvasTex(64, 64, g => { g.fillStyle = '#5a5c5e'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#060606'; for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x += 8) g.fillRect(x + 1, y + 1 + (x % 16 ? 4 : 0) % 8, 6, 5); }, {repeat: [26, 4]}), polygonOffset: true, polygonOffsetFactor: -3});
    sheet((u, v) => { const y=.255+.152*v,x=(2*u-1)*(.63+.04*Math.sin(Math.PI*v/2)); return [x, y, front(x, y) + .006]; }, [30, 6], mesh, 4); }
  tube(run(-1, 1, 30).map(u => { const x = u * .63, y = .33; return [x, y, front(x, y) + .009]; }), .005, chr, {bend: .01, cap: false});
  { const y = .33, s = star(K, M, .105, K.root); s.position.set(0, y, front(0, y) + .02); }
  { const y = .445, z = front(0, y); add(new THREE.PlaneGeometry(.46, .095), plate, 0, y, z + .006).rotation.x = -.5; }
  for (const sd of [-1, 1]) {
    // the corner lamps: amber, wrapping round the corner of the nose at the top of the bumper band
    sheet((u, v) => { const y=.26+.14*v,x=sd*(.60+(.105+.025*v)*u); return [x, y, front(x, y) + .008]; }, [8, 3], amberC, 4);
    // the headlamps: two round lamps a side in a black recess cut into the leading edge of the nose
    for (const x0 of [.47, .65]) { const x = sd * x0, z = 1.89, y = topY(z, x) - .039, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = -1.00; K.root.add(g);
      // The lamp well remains open: parabola-like inner reflector and a thin clear cover.
      const profile = Array.from({length:13},(_,i)=>{const r=.049*i/12;return V2(r,-.019+.034*(r/.049)**2);});
      add(new THREE.LatheGeometry(profile,48).rotateX(PI/2),reflector,0,0,0,g);
      torus(.052,.004,M.black,0,0,.015,'z',g,48);
      torus(.048,.0022,chr,0,0,.017,'z',g,48);
      add(new THREE.SphereGeometry(.009,16,12),M.lens,0,0,-.003,g);
      const lens=add(new THREE.SphereGeometry(.0475,40,16,0,PI*2,0,PI/2).rotateX(PI/2).scale(1,1,.15),lampCover,0,0,.017,g);
      lens.castShadow=false; lens.renderOrder=3; }
  }

  for (const sd of [-1, 1]) {
    // the side glass in a black frame, the split between door glass and quarter light, the screen pillar in black
    tube(onSide(sd, round(WIN, 8), .003), .008, M.black, {closed: true, bend: .01});
    tube(onSide(sd,round(QUARTER,10),.004),.006,M.black,{closed:true,bend:.008});
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .004), Y7(z) + .004, z]), .011, M.black, {bend: .01});
    // the gullwing door: its shut line down the flank, and along the roof to the hinge beside the centre line
    line(onSide(sd, round([[.74,.72],[.78,.55],[.69,.41],[-.49,.41],[-.56,.55],[-.56,.78]],14), .004), .0022);
    line(onTop(run(ST + .02, RB - .02, 16).map(z => [sd * .17, z])));
    line(onTop(run(.17, .58, 8).map(x => [sd * x, ST + .02])));
    // the front lid along the wing, and the engine lid, hinged at the back, round the deck
    line(onTop(run(SBC + .04, 1.75, 24).map(z => [sd * Math.min(.66, X7(z) - .07), z])));
    line(onTop(run(RW - .03, -2.0, 16).map(z => [sd * .62, z])));
    // The two original yellow ducts have rounded, hollow ends and sit just behind the sculpted rocker.
    for(const y of [.24,.31]){
      const z=-.82, x=sd*(sideX(z,y)+.009);
      cyl(.026,.032,.24,yellow,x,y,z,'z',32);
      cyl(.019,.019,.005,M.dark,x,y,z-.123,'z',32);
      torus(.023,.003,yellow,x,y,z-.126,'z',K.root,32);
    }
    // "bb" on the bottom of each door
    { const z = -.66, y = .47, x = sideX(z, y); add(new THREE.PlaneGeometry(.24, .12), bb, sd * (x + .005), y, z).rotation.y = sd * PI / 2; }
    // the wheel arch lips
    for (const [c, R] of [[ZF, .36], [ZR, .37]]) tube(run(.03, PI - .03, 40).map(t => { const z = c - R * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .003), s[1] + .003, z]; }), .006, M.dark, {bend: .006});
    // the door pull: a small flush chrome handle under the glass
    { const z = -.45, y = .6, x = sideX(z, y); box(.01, .02, .08, chr, sd * (x + .004), y, z, .005); }
    // the tail: the full-width ribbed lamp bar, red within, amber at the outer ends
    sheet((u, v) => { const x = sd * (.12 + .74 * u), y = .6 + .13 * v; return [x, y, back(x, y) - .004]; }, [16, 4], redC, 4);
    sheet((u, v) => { const x = sd * (.66 + .2 * u), y = .6 + .13 * v; return [x, y, back(x, y) - .007]; }, [6, 4], amberC, 5);
    // the round pipe under the tail on the left
    if (sd < 0) { const x = sd * .38; cyl(.045, .045, .2, chr, x, .24, TAIL + .05, 'z', 24); add(new THREE.CircleGeometry(.036, 24), M.dark, x, .24, TAIL - .051).rotation.y = PI; }
  }
  // the ribs across the lamp bar, the plate in its middle, a black valance under the tail and "bb" on the right of the tail
  for (let k = 0; k <= 6; k++) { const y = .6 + k * .13 / 6; tube(run(-1, 1, 30).map(u => { const x = u * .86; return [x, y, back(x, y) - .011]; }), .0032, M.black, {bend: .01, cap: false}); }
  { const y = .665, z = back(0, y); box(.5, .12, .02, M.black, 0, y, z - .004, .006); add(new THREE.PlaneGeometry(.46, .095), plate, 0, y, z - .016).rotation.y = PI; }
  sheet((u, v) => { const x = (2 * u - 1) * (.53+.075*v), y = .25 + .075 * v; return [x, y, back(x, y) - .003]; }, [30, 6], blackC);
  sheet((u,v)=>{const x=(2*u-1)*(.49+.065*v),y=.365+.065*v;return [x,y,back(x,y)-.005];},[28,5],blackC);
  for(const y of [.285,.395])for(let j=-4;j<=4;j++){const x=j*.105;box(.012,.055,.013,M.iron,x,y,back(x,y)-.009,.002);}
  { const x = .62, y = .79, z = back(x, y); add(new THREE.PlaneGeometry(.13, .065), bb, x, y, z - .005).rotation.y = PI; }
  // "bb" on the nose, the edge of the screen and rear window in black rubber, one wiper parked
  { const z = 1.06, x=.31, y = topY(z, x) + .006, m = add(new THREE.PlaneGeometry(.16, .08), bb, x, y, z); m.rotation.x = -PI / 2 + .2; }
  tube(run(-1, 1, 40).map(u => { const x = u * .7, z = SBC - (SBC - SBS) * u * u + .006; return [x, topY(z, x) + .004, z]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .56; return [x, topY(ST - .005, x) + .004, ST - .005]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 20).map(u => { const x = u * .48; return [x, topY(RW + .004, x) + .004, RW + .004]; }), .007, M.black, {bend: .01});
  line([[-.05, topY(SBC - .03, 0) + .02, SBC - .03], [.5, topY(SBC - .16, .5) + .02, SBC - .17]], .005, M.black);
  // the engine lid: two rows of black slats at its back edge for the V8 to breathe
  for (let k = 0; k < 6; k++) { const z = -1.62 - k * .06; ventBlade(K,topY,z,.48,.035,.010,M.black); }
  // the periscope: a white pod on a short neck on the roof, its mirror glass looking back
  { const z = -.2, y = topY(z, 0); box(.05, .07, .07, body, 0, y + .03, z, .015); box(.17, .085, .19, body, 0, y + .095, z - .02, .03); box(.137,.060,.009,M.black,0,y+.095,z-.115,.008); add(new THREE.PlaneGeometry(.125, .049), reflector, 0, y + .095, z - .121).rotation.y = PI; }

  // ---- cockpit: dark cloth seats, black trim, a hooded binnacle and the black three-spoke wheel with the star on its boss
  const cloth = phys({color: 0x26272a, roughness: .9, sheen: .5, sheenColor: 0x6a6c70, map: grain('#d8d8d8', ['rgba(255,255,255,.1)', 'rgba(0,0,0,.15)'], 4000, 2, {repeat: [3, 3]})});
  const carpet = phys({color: 0x1a1a1c, roughness: .97}), crinkle = phys({color: 0x141416, roughness: .75});
  box(1.3, .02, 1.3, carpet, 0, .15, .12, .005); box(.22, .2, 1.0, crinkle, 0, .25, .06, .05);
  box(.8, .012, .74, crinkle, 0, 1.095, -.5, .005); box(1.36, .55, .05, crinkle, 0, .45, RB + .02, .02);
  for (const sd of [-1, 1]) { box(.05, .42, 1.0, crinkle, sd * .74, .44, -.12, .02); box(.08, .05, .7, crinkle, sd * .74, .66, -.15, .02); }
  for (const x of [-.31, .31]) {
    box(.44, .08, .48, cloth, x, .22, -.2, .035);
    const b = new THREE.Group(); b.position.set(x, .52, -.48); b.rotation.x = -.32; K.root.add(b); box(.44, .6, .09, cloth, 0, 0, 0, .04, b);
    for (let k = 0; k < 5; k++) box(.3, .006, .008, crinkle, 0, -.2 + k * .1, .046, .002, b);
    for (const s of [-1, 1]) { box(.07, .55, .14, cloth, s * .2, -.02, .04, .035, b); box(.07, .1, .44, cloth, x + s * .2, .28, -.2, .035).position.set(x + s * .2, .28, -.2); }
  }
  box(1.4, .12, .26, crinkle, 0, .58, .62, .04); box(1.36, .05, .3, crinkle, 0, .65, .6, .02);
  { const x = .3, hz = .46; box(.46, .05, .16, crinkle, x, .79, hz + .06, .02); box(.46, .16, .03, crinkle, x, .71, hz + .1, .01);
    for (const [dx, dy, r, big] of [[-.1, .015, .062, 1], [.1, .015, .062, 1], [-.2, -.035, .03, 0], [.2, -.035, .03, 0]]) { const g = new THREE.Group(); g.position.set(x + dx, .71 + dy, hz + .085); g.rotation.y = PI; g.rotation.x = .12; K.root.add(g);
      add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(big), roughness: .4}), 0, 0, 0, g); torus(r + .003, .004, chr, 0, 0, .002, 'z', g, 36);
      box(.004, r * .8, .002, phys({color: 0xf2efe4, roughness: .5}), 0, r * .35, .003, .001, g).rotation.z = .9 - big * 1.7; } }
  box(.24, .05, .4, crinkle, 0, .37, .1, .01);
  cyl(.007, .008, .2, chr, .02, .5, .04, 'y', 10).rotation.z = -.15; add(new THREE.SphereGeometry(.024, 16, 10), M.black, .035, .6, .04);
  for (const [x, w] of [[.2, .05], [.31, .06], [.42, .08]]) { box(w, .07, .012, M.alloy, x, .28, .84, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .35, .88, 'y', 6).rotation.x = .5; }
  // Fine centre-console trim and period analogue control knobs.
  box(.20,.006,.28,M.alloy,0,.398,.1,.003);
  for(let i=0;i<3;i++)box(.014,.012,.044,M.black,-.065+i*.065,.408,.18,.003);
  for(let i=0;i<3;i++)cyl(.011,.011,.018,chr,-.12-i*.065,.58,.48,'z',12);

  const helm = new THREE.Group(); { const w = helm; w.position.set(.3, .6, .3); w.rotation.x = .38; K.root.add(w);
    torus(.18, .014, M.black, 0, 0, 0, 'z', w, 72);
    for (const a of [PI * 1.5, -.12, PI + .12]) { const s = new THREE.Group(); s.rotation.z = a; s.position.z = .012; w.add(s); box(.16, .028, .006, M.black, .095, 0, 0, .004, s); }
    cyl(.05, .046, .04, M.black, 0, 0, .025, 'z', 28, w); const s = star(K, M, .03, w); s.position.z = -.002; s.rotation.y = PI;
    tube([[0, 0, .03], [0, 0, .35]], .018, M.black, {par: w}); }

  const rim = phys({color: 0xeeede6, metalness: .1, roughness: .3, clearcoat: .8});
  const w = wheel(M, K, rim), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.3, .92, -.32], look: [.3, .76, 2], fov: 72}, name: 'Mercedes-Benz CW311', sub: '1978 · from your photos · ' + paint, length: 4.2, height: 1.13, centre: .5, road: true};
}
