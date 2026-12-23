// Alfa Romeo Carabo (Bertone, 1968), from the owner's reference pictures: one lofted skin in a single flat wedge from the nose lip to the roof. Metallic beetle green over a black
// lower body, an orange band round the nose, four long slots in the front lid, a huge bronze-tinted screen, scissor doors (shut lines), black stepped slats over the mid engine,
// a tall black mesh tail with orange lamps at its corners, and dished black wheels with polished rims. Left-hand drive, green ribbed seats. 2.0-litre V8.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, curve, arc2, inPoly, loft, rnd, wavy} from './kit.js';

const TR = .31, ZF = 1.22, ZR = -1.13, NOSE = 2.08, TAIL = -2.09, TRK = .76;
const SB = .84, ST = .02, RB = -.55, DECK = -.66;   // screen base and top, back of the roof, start of the slats

const W = curve([[-2.09, .83], [-1.6, .875], [-1.13, .89], [-.6, .875], [0, .87], [.7, .875], [1.22, .885], [1.7, .85], [2.08, .76]]),
  YB = curve([[-2.09, .34], [-1.75, .27], [-1.5, .16], [1.5, .15], [1.85, .2], [2.08, .3]]),
  // the crease along the flank, where the green of the body meets the panel above
  YC = curve([[-2.09, .50], [-1.7, .50], [-.75, .46], [-.4, .40], [.6, .39], [1.7, .39], [1.9, .345], [2.08, .33]]),
  // the shoulder: one straight line rising from the nose lip to the tail
  YW = curve([[-2.09, .76], [-1.6, .775], [-1.13, .775], [-.5, .735], [0, .70], [.84, .685], [1.22, .645], [1.7, .53], [2.08, .405]]);
const Y7 = curve([[-2.09, .775], [-1.5, .845], [-1.0, .91], [RB, .958], [-.3, .975], [ST, .965], [.4, .86], [SB, .73], [1.22, .665], [1.7, .545], [2.08, .41]]),
  X7 = curve([[-2.09, .66], [-1.0, .56], [RB, .50], [ST, .48], [SB, .62], [1.22, .56], [2.08, .46]]);

const arch = z => { for (const [c,R] of [[ZF,.339],[ZR,.351]]) {const d=Math.abs(z-c);if(d<R){const a=TR+Math.sqrt(R*R-d*d)*.97;return c===ZR?Math.min(.646,a):a;}if(d<R+.035){const u=1-(d-R)/.035;return YB(z)+(TR-YB(z))*u*u;}}return 0;};

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YC(z), a + (z > 0 ? .012 : .045), bo + .012), yw = Math.max(YW(z), yc + .018),
    sill = [w - .06, bo], c = [w, yc], sh = [w - .03, yw - .012], top = [w - .11, yw],
    x7 = Math.min(X7(z), w - .14), p6 = [Math.min(w - .15, x7 + .16), yw + .004], p7 = [x7, Math.max(Y7(z), yw + .006)], p8 = [x7 * .6, p7[1] + .018], p9 = [0, p7[1] + .024],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 8, sill, [w - .004, bo + (yc - bo) * .5], c), arc2('up', 8, c, mid(c, sh, .004), sh), arc2('sh', 4, sh, [w - .045, yw + .001], top),
    arc2('led', 4, top, mid(top, p6, 0, .004), p6), arc2('side', 16, p6, mid(p6, p7, .012, 0), p7), arc2('roofo', 8, p7, mid(p7, p8, 0, .006), p8), arc2('roofc', 9, p8, mid(p8, p9, 0, .002), p9)];
}

// the door glass: a long sharp-cornered shape running back under the roof edge
const WIN = [[.70, .715], [.02, .945], [-.40, .935], [-.52, .80], [-.36, .722]];

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SB, ST, RB, DECK, 2.0]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .014) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - .378 * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .025, rear: .012, wellX: .55, pick: (id, z, y) => {
    if (id === 'side' && inPoly(z, y, WIN)) return 'glass';
    if ((id === 'roofo' || id === 'roofc') && z < SB && z > ST) return 'glass';
    if (id === 'low' && y < .245) return 'black';
    if (z > 2.0 && y > .345) return 'orange';
    return 'paint';
  }});
}

// the badge on the nose: a red cross and a green serpent on white, in a dark blue ring
const badge = () => canvasTex(256, 256, g => { const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); }; disc(126, '#c9a23a'); disc(118, '#14286a'); disc(84, '#f2efe4');
  g.fillStyle = '#b3241c'; g.fillRect(74, 68, 26, 120); g.fillRect(52, 112, 70, 26); g.strokeStyle = '#1a7a3a'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(170, 66); g.bezierCurveTo(130, 96, 200, 118, 162, 140); g.bezierCurveTo(134, 158, 180, 172, 158, 192); g.stroke(); });
const dialFace = () => canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e4e6da';
  for (let i = 0; i < 33; i++) { const a = PI * .75 + PI * 1.5 * i / 32, b = i % 4 === 0; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * (b ? 86 : 98), 128 + Math.sin(a) * (b ? 86 : 98)); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } });

// a dished black wheel with a ring of small slots inside a broad polished rim, five nuts round a black cap
function wheel(M, K, black, rim) {
  const g = new THREE.Group();
  const T = tyreParts([[-.1, .2], [-.116, .22], [-.126, .252], [-.122, .284], [-.1, .304], [-.056, .31], [0, TR], [.056, .31], [.1, .304], [.122, .284], [.126, .252], [.116, .22], [.1, .2]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.36, .43], [.46, .54], [.57, .64]]) ribs.push(T.block([[a, s0], [a + d * .88, s0], [a + d * .88, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.207, -.105], [.198, .07], [.212, .092], [.208, .103], [.19, .102], [.17, .086], [.152, .078]], rim);
  lathe([[.152,-.016],[.10,-.025],[.001,-.025]],M.dark);
  K.cyl(.139,.139,.012,phys({color:0x666969,metalness:.75,roughness:.48}),-.012,0,0,'x',48,g);
  const face=new THREE.Shape();face.absarc(0,0,.158,0,PI*2,false);for(let i=0;i<16;i++){const a=i*PI/8,p=new THREE.Path();p.absellipse(Math.cos(a)*.128,Math.sin(a)*.128,.009,.018,0,PI*2,true,a-PI/2);face.holes.push(p);}K.add(new THREE.ExtrudeGeometry(face,{depth:.009,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:1,curveSegments:12}).rotateY(PI/2),black,.061,0,0,g);
  lathe([[.080,.072],[.065,.092],[.045,.098],[.001,.1]],black);
  K.cyl(.004,.005,.017,M.iron,.109,.183,.018,'x',10,g);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; K.cyl(.01, .012, .022, rim, .1, Math.cos(a) * .05, Math.sin(a) * .05, 'x', 6, g); }
  return g;
}

export function build(M) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const body = phys({color: 0x91bd43, metalness: .31, roughness: .22, clearcoat: 1, clearcoatRoughness: .085, envMapIntensity: 1.4, iridescence:.18,iridescenceIOR:1.3,iridescenceThicknessRange:[110,260]});
  const black = phys({color: 0x141517, roughness: .45, clearcoat: .35}), orange = phys({color: 0xf2641a, roughness: .25, clearcoat: 1});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0xb39a55); glass.opacity=.40; glass.metalness=0; glass.roughness=.085; glass.clearcoatRoughness=.06;glass.envMapIntensity=1.2;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.under, M.dark); add(S.geo.black, black); add(S.geo.orange, orange);
  add(S.geo.glass, glass).castShadow = false;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .01, cap: false});
  const onSide = (sd, zy, o = .003) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .003) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -3; c.side = THREE.DoubleSide; return c; };
  const darkC = coat(M.dark), slatM = coat(black), bright = phys({color: 0xc6caca, metalness: .7, roughness: .3});

  // ---- the front lid: two pairs of long slots, each with a raised green lip along its outer side; the lid's shut line; the badge
  for (const sd of [-1, 1]) {
    for (const x0 of [.055, .175]) { const x = sd * x0, hw = .034;
      sheet((u, v) => { const px = x + hw * (2 * u - 1), z = 1.0 + .48 * v; return [px, topY(z, px) + .004, z]; }, [3, 16], darkC, 4);
      tube(run(1.0, 1.48, 14).map(z => [x + sd * (hw + .008), topY(z, x + sd * hw) + .008, z]), .007, body, {bend: .01}); }
    line(onTop(run(SB + .05, 1.95, 30).map(z => [sd * (X7(z) - .015), z])));
    // screen pillar, the door glass frame and its split, the scissor door's shut line
    tube(run(SB, ST, 20).map(z => [sd * (X7(z) + .003), Y7(z) + .004, z]), .012, body, {bend: .01});
    tube(onSide(sd, round(WIN, 10)), .009, black, {closed: true, bend: .008});
    line(onSide(sd, [[.82, .70], [.66, .42], [.56, .22], [.46, .19], [-.44, .19], [-.56, .26], [-.60, .5], [-.56, .80], [-.45, .94]]), .0032);
    line(onTop(run(ST, -.48, 10).map(z => [sd * .2, z])), .003);
    // the flank crease, the filler cap and the door button
    line(onSide(sd, run(-.6, .76, 30).map(z => [z, YC(z)]), .002), .0024);
    cyl(.012, .012, .012, chr, sd * (sideX(-.4, .66) + .002), .66, -.4, 'x', 16);
    // wheel arch lips in black, squared off
    for(const [c,R] of [[ZF,.339],[ZR,.351]])tube(run(.015,PI-.015,56).map(t=>{const z=c-R*Math.cos(t),p=section(z)[0].pts[0];return [sd*(p[0]+.002),p[1]+.002,z];}),.0035,black,{bend:.005});
    // slim lamps under the nose lip and the amber marker at each corner
    { const x = sd * .5, y = .305, z = front(x, y); box(.2, .032, .03, M.lens, x, y, z - .006, .008); }
    { const z = 1.94, y = .34; box(.012, .028, .07, M.amber, sd * (sideX(z, y) + .002), y, z, .004); }
    // the mirror by the screen pillar
    { const z = .62, x = sd * (sideX(z, .71) + .01); tube([[x - sd * .03, .70, z], [x + sd * .05, .73, z]], .009, black); box(.075, .045, .05, black, x + sd * .08, .745, z, .012); }
  }
  // the orange band carried round the lip, and the black chin below it
  sheet((u, v) => { const x = (2 * u - 1) * .72, y = .347 + .045 * v; return [x, y, front(x, y) + .005]; }, [40, 3], coat(orange), 4);
  sheet((u, v) => { const x = (2 * u - 1) * .72, y = .25 + .097 * v; return [x, y, front(x, y) + .004]; }, [40, 4], slatM, 3);
  { const z = 1.84; add(new THREE.CircleGeometry(.042, 32).rotateX(-PI / 2), new THREE.MeshStandardMaterial({map: badge(), roughness: .3, metalness: .4, polygonOffset: true, polygonOffsetFactor: -4}), 0, topY(z, 0) + .008, z).rotation.x = .28; }
  // screen seals and the single wiper
  for (const [z, hw] of [[SB + .006, .6], [ST - .006, .46]]) tube(run(-1, 1, 24).map(u => { const x = u * Math.min(hw, X7(z)); return [x, topY(z, x) + .004, z]; }), .008, black, {bend: .01});
  line([[.02, topY(SB + .02, 0) + .012, SB + .02], [-.2, topY(.66, -.2) + .016, .66], [-.44, topY(.6, -.44) + .016, .6]], .006, black);

  // ---- the engine deck: black slats stepped one over the next, each coming to a slight point aft
  for (let k = 0; k < 8; k++) { const z0 = DECK - k * .172, z1 = z0 - .158;
    sheet((u, v) => { const s = 2 * u - 1, z = z0 + (z1 - z0) * v - .03 * (1 - Math.abs(s)), x = s * (X7(z) + .07); return [x, topY(z, x) + .004 + .02 * v, z]; }, [24, 4], slatM, 4);
    sheet((u, v) => { const s = 2 * u - 1, z = z1 - .03 * (1 - Math.abs(s)), x = s * (X7(z) + .07); return [x, topY(z, x) + .003 + .022 * v, z]; }, [24, 1], darkC, 4); }
  line(onTop(run(-.5, .5, 20).map(x => [x, RB - .04])), .004);

  // ---- the tail: a tall black mesh panel in a frame, orange lamps stacked at its corners, five dark boxes under it, the pipes and the frame below
  { const z = TAIL - .016;
    box(1.5, .3, .02, M.black, 0, .58, z + .008, .008);
    for (let x = -.66; x <= .661; x += .044) box(.008, .27, .012, M.iron, x, .585, z - .006, .001);
    for (let y = .47; y <= .71; y += .04) box(1.36, .008, .012, M.iron, 0, y, z - .007, .001);
    tube([[-.69, .445, z - .008], [.69, .445, z - .008], [.69, .728, z - .008], [-.69, .728, z - .008]], .012, black, {closed: true, bend: .03});
    for (const sd of [-1, 1]) for (const y of [.65, .545, .45]) box(.085, .075, .03, orange, sd * .755, y, z, .01);
    for (let i = -2; i <= 2; i++) { box(.19, .065, .035, black, i * .24, .39, z + .008, .012); box(.12, .025, .01, i % 2 ? M.red : M.dark, i * .24, .39, z - .012, .003); }
    for (const sd of [-1, 1]) for (const x0 of [.2, .29]) { cyl(.033, .033, .3, M.iron, sd * x0, .27, TAIL + .1, 'z', 20); add(new THREE.CircleGeometry(.025, 18).rotateY(PI), M.dark, sd * x0, .27, TAIL - .052); torus(.033, .005, chr, sd * x0, .27, TAIL - .05, 'z', K.root, 24); }
    box(.3, .14, .36, bright, 0, .28, TAIL + .24, .05); box(1.2, .03, .04, M.black, 0, .33, TAIL + .08, .008); }

  // ---- cockpit, left-hand drive: green ribbed leather seats and door trim, a black dash with a brushed panel, two dials, a three-spoke wheel, the gear lever
  const leather = phys({color: 0x1f5a36, roughness: .58, clearcoat: .16, sheen: .2, sheenRoughness: .7}), trim = phys({color: 0x17181a, roughness: .75}), DX = .3;
  box(1.3, .02, 1.3, M.dark, 0, .2, .06, .005); box(.2, .2, 1.0, trim, 0, .3, .05, .05); box(1.36, .5, .05, leather, 0, .46, RB - .03, .02);
  for (const sd of [-1, 1]) { box(.04, .36, .9, leather, sd * .72, .43, 0, .015); box(.06, .06, .5, trim, sd * .69, .46, .02, .02); }
  for (const x of [-.34, .34]) {
    box(.42, .07, .46, trim, x, .245, -.14, .03); for (let i = -2; i <= 2; i++) box(.056, .045, .42, leather, x + i * .064, .29, -.14, .02);
    const b = new THREE.Group(); b.position.set(x, .53, -.39); b.rotation.x = -.42; K.root.add(b); box(.42, .56, .08, trim, 0, 0, 0, .035, b); for (let i = -2; i <= 2; i++) box(.056, .46, .05, leather, i * .064, -.02, .048, .02, b); box(.2, .12, .07, trim, 0, .32, .01, .03, b);
  }
  box(1.4, .13, .22, trim, 0, .6, .7, .035); box(.66, .09, .012, bright, DX - .06, .61, .585, .004);
  const dial = new THREE.MeshStandardMaterial({map: dialFace(), roughness: .35});
  for (const x of [DX - .085, DX + .085]) { add(new THREE.CircleGeometry(.062, 32).rotateY(PI), dial, x, .65, .575); torus(.065, .006, chr, x, .65, .574, 'z', K.root, 32); box(.005, .05, .003, orange, x + .016, .665, .57, .001).rotation.z = -.9; }
  for (let i = 0; i < 4; i++) cyl(.01, .01, .025, M.black, -.04 - i * .09, .61, .575, 'z', 12);
  cyl(.008, .009, .2, chr, 0, .48, .1, 'y', 10).rotation.x = -.2; add(new THREE.SphereGeometry(.026, 16, 10), M.black, 0, .585, .08);
  const helm = new THREE.Group(); { const w = helm; w.position.set(DX, .6, .42); w.rotation.x = .26; K.root.add(w);
    torus(.165, .019, trim, 0, 0, 0, 'z', w, 72);
    for (const a of [PI * 1.5, .12, PI - .12]) { const s = new THREE.Group(); s.rotation.z = a; w.add(s); box(.15, .032, .006, bright, .085, 0, .004, .003, s); for (const d of [.055, .09, .125]) add(new THREE.CircleGeometry(.008, 12).rotateY(PI), M.dark, d, 0, 0, s); }
    cyl(.04, .044, .035, M.black, 0, 0, .008, 'z', 28, w); tube([[0, 0, .03], [0, -.01, .26]], .02, M.black, {par: w}); }
  // the driver, seen from outside the car (hidden from the seat by the game)
  const hide = m => { m.userData.driver = 1; return m; }, suit = hide(phys({color: 0xdcd9cf, roughness: .8})), helmet = hide(phys({color: 0xe6e1d0, roughness: .2, clearcoat: 1})), visor = hide(phys({color: 0x14181c, roughness: .08, metalness: .4}));
  add(new THREE.SphereGeometry(.115, 32, 22).scale(1, 1.02, 1.08), helmet, DX, .8, -.2);
  add(new THREE.SphereGeometry(.117, 32, 12, PI * .2, PI * .6, PI * .38, PI * .2).scale(1, 1.02, 1.08), visor, DX, .8, -.2);
  add(new THREE.SphereGeometry(1, 28, 16).scale(.2, .15, .12), suit, DX, .57, -.24);
  for (const s of [-1, 1]) tube([[DX + s * .16, .6, -.2], [DX + s * .19, .5, .08], [DX + s * .12, .6, .39]], .042, suit, {bend: .04});

  const rim = phys({color:0xc6cacc,metalness:.88,roughness:.24}),disc=phys({color:0x282b2b,metalness:.45,roughness:.36});
  const w = wheel(M, K, disc, rim), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [DX, .84, -.2], look: [DX, .66, 2], fov: 74}, name: 'Alfa Romeo Carabo', sub: '1968 · from your reference pictures', length: 4.17, height: .99, centre: .48, road: true};
}
