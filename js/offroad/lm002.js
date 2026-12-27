// Lamborghini LM002 (1986): the V12 pickup. Angular flared arches, lamps in black boxes, the tall bonnet hump, tube guards, the spare on the tail,
// and a leather-and-walnut cockpit. Paint 'red' (cream leather) or 'white' (the desert car, red leather).
import * as THREE from 'three';
import {V, V2, PI, phys, grain, canvasTex, makeKit, tyreParts, rnd, DETAIL} from './kit.js';

const TR = .445, WX = .82, ZF = 1.47, ZR = -1.5;

function wheel(M, K) {
  const g = new THREE.Group();
  const T = tyreParts([[-.12, .235], [-.165, .27], [-.19, .335], [-.182, .385], [-.158, .418], [-.105, .428], [0, .432], [.105, .428], [.158, .418], [.182, .385], [.19, .335], [.165, .27], [.12, .235]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lugs = [], N = 40, d = PI * 2 / N;
  for (let i = 0; i < N; i++) {
    const a = i * d;
    for (const f of [0, 1]) {            // the directional pattern: curved bars sweeping back from the centre to each shoulder
      const S = s => f ? 1 - s : s, o = a + f * d * .5;
      for (const [s0, s1, u0, u1] of [[.485, .4, 0, .55], [.395, .315, .6, 1.4]]) { const q = [[o + u0 * d, S(s0)], [o + (u0 + .6) * d, S(s0)], [o + (u1 + .6) * d, S(s1)], [o + u1 * d, S(s1)]]; lugs.push(T.block(f ? [q[0], q[3], q[2], q[1]] : q, .0115, {nu: 2, nv: 3})); }
      lugs.push(T.block([[o, S(.235)], [o + d * .7, S(.235)], [o + d * .78, S(.3)], [o + d * .08, S(.3)]], .008, {nu: 2, nv: 3}));
    }
    lugs.push(T.block([[a, .492], [a + d * .8, .492], [a + d * .8, .508], [a, .508]], .01, {nu: 2, nv: 1}));
  }
  K.add(T.merge(lugs), M.rubber, 0, 0, 0, g);
  const silver = phys({color: 0xc6c7c0, metalness: .92, roughness: .3, clearcoat: .8}), shade = phys({color: 0x55574f, metalness: .8, roughness: .45});
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.242, -.14], [.222, -.12], [.215, 0], [.205, .08]], shade);
  lathe([[.245, .12], [.253, .138], [.244, .155], [.222, .157], [.213, .145], [.208, .12], [.196, .1]], silver);
  lathe([[.2, .045], [.001, .045]], M.dark);
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Group(); s.rotation.x = i / 8 * PI * 2; g.add(s);
    K.prism([[-.031, .075], [-.05, .205], [.05, .205], [.031, .075]], .085, .128, silver, {r: .006, bev: .01, par: s, holes: [[[-.004, .105], [-.012, .182], [.012, .182], [.004, .105]]], hr: .004});
    K.cyl(.0075, .0075, .012, shade, .115, Math.cos(PI / 8) * .19, Math.sin(PI / 8) * .19, 'x', 6, s);
  }
  lathe([[.095, .07], [.092, .125], [.08, .135], [.056, .135], [.05, .158], [.03, .168], [.001, .17]], silver);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; K.cyl(.0095, .0095, .016, shade, .138, Math.cos(a) * .069, Math.sin(a) * .069, 'x', 6, g); }
  const cap = K.add(new THREE.CircleGeometry(.032, 32), phys({color: 0xc79b34, metalness: 1, roughness: .3}), .1712, 0, 0, g); cap.rotation.y = PI / 2;
  K.add(new THREE.CircleGeometry(.023, 3), M.black, .1722, 0, 0, g).rotation.set(0, PI / 2, -PI / 2);
  return g;
}

export function build(M, {paint = 'red'} = {}) {
  const K = makeKit(M), {add, box: rawBox, cyl: rawCyl, torus: rawTorus, tube: rawTube, plate, prism, slab, window: win, rivets, lamp, label, inset} = K;
  const economical=(f,args,cond)=>{const prev=DETAIL.low;if(cond)DETAIL.low=true;try{return f(...args);}finally{DETAIL.low=prev;}};
  const box=(...a)=>economical(rawBox,a,Math.min(a[0],a[1],a[2])<=.18||(a[7]??.008)<=.02);
  const cyl=(...a)=>economical(rawCyl,a,Math.max(a[0],a[1])<.08);
  const torus=(...a)=>economical(rawTorus,a,a[0]<.1);
  const tube=(...a)=>economical(rawTube,a,a[1]<=.032);
  const white = paint === 'white';
  const body = phys({color: white ? 0xe8e0c6 : 0xd6210a, roughness: .27, metalness: white ? .12 : .25, clearcoat: 1, clearcoatRoughness: .05}),
    blk = phys({color: 0x0e0f10, roughness: .38, metalness: .4, clearcoat: .5}),
    hide = grain('#e4e4e4', ['rgba(255,255,255,.35)', 'rgba(140,140,140,.18)'], 5000, 1.8, {repeat: [2, 2]}),
    leather = phys({color: white ? 0x9c1218 : 0xd8c29a, map: hide, roughness: .48, clearcoat: .35, clearcoatRoughness: .4}),
    carpet = phys({color: white ? 0x3c0709 : 0x4a3c2a, roughness: 1, envMapIntensity: .3}),
    wood = phys({color: 0xffffff, roughness: .25, clearcoat: 1, map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#7a3d18'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = ['rgba(40,16,4,.4)', 'rgba(190,120,60,.32)'][i % 2]; g.lineWidth = .6 + rnd() * 2.4; g.beginPath(); const y = rnd() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd() * 18 - 9, w * .6, y + rnd() * 18 - 9, w, y + rnd() * 12 - 6); g.stroke(); } })}),
    mesh = phys({color: 0x55585a, metalness: .85, roughness: .4});
  // Body sections share the wheel opening and lip landmarks; tyre and axle positions stay fixed.
  const W = .9, line = (pts, r = .0048, o = {bend: .04}) => tube(pts, r, M.dark, o);

  for (const sd of [-1, 1]) {
    const x = v => sd * v, S = (z, y, o = 0) => [x(W + o), y, z];
    // front wing, doors, rear quarter: one deep side with squared arches
    prism([[2.17, .62], [2.19, 1.13], [2.1, 1.19], [.78, 1.31], [.78, .62], [.84, .62], [1.14, 1.02], [1.8, 1.02], [2.05, .62]], x(.66), x(W), body, {r: .018, bev: .016});
    prism([[.77, .6], [.77, 1.31], [-1.18, 1.31], [-1.18, .6]], x(.83), x(W), body, {r: .02, bev: .014});
    prism([[-.98, .6], [-1.18, 1.31], [-2.33, 1.29], [-2.36, 1.22], [-2.36, .60], [-2.14, .60], [-1.82, 1.02], [-1.18, 1.02]], x(.72), x(W), body, {r: .018, bev: .016});
    box(.4, .26, .86, M.dark, x(.52), .88, ZF); box(.4, .26, .86, M.dark, x(.5), .88, ZR);
    // the flared arches: broad angular blades standing proud of the body
    for (const [pts, z0] of [[[[2.05, .62], [1.8, 1.02], [1.14, 1.02], [.84, .6]], ZF], [[[-.98, .6], [-1.18, 1.02], [-1.82, 1.02], [-2.14, .6]], ZR]]) {
      const outer = [[pts[0][0]+.075,pts[0][1]-.012],[pts[1][0]+.045,pts[1][1]+.085],[pts[2][0]-.045,pts[2][1]+.085],[pts[3][0]-.075,pts[3][1]-.012]];
      prism([...pts, ...[...outer].reverse()], x(W-.012),x(1.025),body,{r:.012,bev:.012});
      tube(pts.map(([z, y]) => [x(1.012), y - .012, z]), .017, blk, {bend: .04});
    }
    // sill: the lower crease, black rocker and step tube
    prism([[.82, .52], [.82, .66], [-.99, .66], [-.99, .52]], x(.8), x(.875), body, {r: .012, bev: .012});
    box(.12, .075, 1.78, blk, x(.84), .485, -.085, .02);
    line([S(.76, .745, .003), S(-1.16, .745, .003)], .0035);
    // the black triangular vent behind the front wheel
    plate([S(.86, 1.05, .006), S(.83, 1.235, .006), S(1.06, 1.215, .006)], .012, blk, {inside: [0, 1.1, 1], r: .02});
    for (let k = 0; k < 4; k++) tube([S(.85, 1.1 + k * .034, .012), S(.9 + k * .035, 1.1 + k * .034, .012)], .006, M.dark);
    // door shut lines, black handles, hinges
    for (const [a, b] of [[.74, -.24], [-.255, -1.12]]) line([S(a, 1.305, .002), S(a, .67, .002), S(b, .67, .002), S(b, 1.305, .002)]);
    for (const z of [-.12, -.98]) { box(.016, .06, .16, M.dark, x(W + .002), 1.18, z); box(.03, .03, .13, blk, x(W + .018), 1.19, z); cyl(.012, .012, .008, M.chrome, x(W + .008), 1.14, z + .09, 'x', 12); }
    for (const z of [.75, -.245]) for (const y of [1.2, .84]) box(.016, .075, .035, body, x(W + .007), y, z);
    // glasshouse: raked pillar, two door windows and the quarter light, in a leaning side frame
    const X = y => W - .006 - (y - 1.31) * .17, P = (z, y, o = 0) => [x(X(y) + o), y, z];
    const wins = [[[.62, 1.36], [.265, 1.79], [-.22, 1.79], [-.22, 1.36]], [[-.31, 1.36], [-.31, 1.79], [-.8, 1.79], [-.8, 1.36]], [[-.855, 1.36], [-.855, 1.785], [-.935, 1.785], [-1.1, 1.36]]].map(w => w.map(([z, y]) => P(z, y)));
    plate([P(.765, 1.31), P(.3, 1.85), P(-.99, 1.85), P(-1.18, 1.31)], .05, body, {holes: wins, r: .025, hr: .028, bev: .008, inside: [0, 1.5, -.3]});
    wins.forEach((w, i) => win(w, {w: i === 2 ? .012 : .022, t: .014, out: .006, r: .028, inside: [0, 1.5, -.3], frame: blk}));
    line([P(.7, 1.31, .003), P(.28, 1.825, .003), P(-.245, 1.825, .003), P(-.245, 1.31, .003)], .004);
    // the sail panel running down from the roof to the load bed
    plate([[x(.808), 1.8, -.985], [x(.86), 1.31, -1.165], [x(.86), 1.31, -1.52]], .055, body, {inside: [0, 1.45, -1.2], r: .012});
    torus(.05, .008, M.chrome, x(.868), 1.43, -1.31, 'x'); cyl(.046, .046, .012, blk, x(.862), 1.43, -1.31, 'x');
    // mirrors
    tube([S(.58, 1.35, 0), [x(1.02), 1.37, .6]], .018, blk); box(.19, .12, .09, blk, x(1.08), 1.41, .6, .03); box(.16, .09, .006, M.chrome, x(1.08), 1.41, .552, .003);
    // bed side rails in tube
    tube([[x(.84), 1.3, -1.55], [x(.84), 1.46, -1.62], [x(.84), 1.46, -2.2], [x(.84), 1.3, -2.28]], .022, blk, {bend: .07});
    tube([[x(.84), 1.3, -1.92], [x(.84), 1.46, -1.92]], .018, blk); box(.085, .022, 1.14, blk, x(.855), 1.312, -1.76);
    // markers
    box(.014, .045, .1, M.amber, x(W + .004), 1.14, -2.2, .004); box(.014, .035, .07, M.amber, x(W + .004), 1.07, 2.06, .004);
    // the lamp boxes with their big round headlamps
    box(.31, .3, .05, blk, x(.725), .995, 2.205, .016); box(.26, .25, .012, M.dark, x(.725), .995, 2.228);
    tube([[x(.595), .875, 2.236], [x(.855), .875, 2.236], [x(.855), 1.115, 2.236], [x(.595), 1.115, 2.236]], .009, blk, {closed: true, bend: .03});
    lamp(.095, x(.725), .995, 2.25);
    // front tube guard with the indicator lamps let into it
    tube([[x(0), .8, 2.34], [x(.9), .8, 2.34], [x(.99), .8, 2.18], [x(.97), .8, 2.03]], .028, blk, {bend: .1, cap: false});
    tube([[x(.5), .675, 2.33], [x(.9), .675, 2.33], [x(.975), .78, 2.23]], .026, blk, {bend: .08});
    tube([[x(.5), .66, 2.33], [x(.5), .8, 2.34]], .026, blk);
    box(.34, .095, .08, blk, x(.71), .735, 2.285, .012); box(.2, .055, .016, M.amber, x(.72), .737, 2.331, .006); box(.055, .055, .016, M.lens, x(.585), .737, 2.331, .006);
    // rear lamps, corner guards
    box(.25, .31, .035, blk, x(.72), 1.045, -2.385, .012); box(.215, .13, .022, M.red, x(.72), 1.11, -2.403, .008); box(.14, .11, .022, M.amber, x(.757), .975, -2.403, .008); box(.068, .11, .022, M.lens, x(.647), .975, -2.403, .008);
    for (let k = -3; k <= 3; k++) box(.004, .27, .004, M.dark, x(.72 + k * .029), 1.045, -2.416, .001);
    tube([[x(.4), .74, -2.38], [x(.45), .74, -2.5], [x(.93), .74, -2.5], [x(.95), .74, -2.3]], .028, blk, {bend: .08});
    tube([[x(.5), .74, -2.5], [x(.5), .59, -2.48], [x(.86), .59, -2.48], [x(.86), .74, -2.5]], .022, blk, {bend: .06});
    // springs, wishbones, side frame tube
    for (const z of [ZF, ZR]) { for (const dz of [-.2, .2]) tube([[x(.3), .45, z + dz], [x(.66), TR - .06, z]], .03, M.iron); tube([[x(.5), .5, z], [x(.5), .85, z]], .05, M.iron); cyl(.035, .035, .45, M.iron, x(.45), TR, z, 'x'); cyl(.12, .12, .1, M.iron, x(.63), TR, z, 'x'); }
    tube([[x(.68), .46, 1.0], [x(.68), .4, .7], [x(.68), .4, -.8], [x(.68), .46, -1.1]], .032, M.iron, {bend: .1});
    // door cards: leather, walnut band, armrest
    box(.025, .52, 1.9, leather, x(.808), 1.02, -.23, .012); box(.016, .055, 1.85, wood, x(.79), 1.19, -.23, .006);
    for (const z of [.24, -.72]) { box(.09, .07, .52, leather, x(.76), 1.0, z, .03); tube([[x(.775), 1.07, z + .3], [x(.745), 1.09, z + .27], [x(.745), 1.09, z + .15], [x(.775), 1.07, z + .12]], .014, leather); box(.01, .045, .1, M.dark, x(.793), 1.1, z - .02); }
  }
  // belly, bonnet and its tall hump with the black grating
  box(1.5, .2, 4.2, M.dark, 0, .74, -.1, .06);
  prism([[2.17, 1.09], [2.17, 1.15], [2.09, 1.2], [.78, 1.325], [.78, 1.1]], -.69, .69, body, {r: .02, bev: .016});
  { const hump = (z, w, h) => { const t = (2.08 - z) / 1.3, y = 1.19 + t * .13; return [[-w, y - .03, z], [-w * .72, y + h, z], [w * .72, y + h, z], [w, y - .03, z]]; };
    const secs = [hump(2.06, .27, .005), hump(1.72, .33, .062), hump(1.25, .4, .105), hump(.8, .44, .12)], P = [];
    const tri = (...p) => p.forEach(q => P.push(...q));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = secs[j][i], b = secs[j][i + 1], c = secs[j + 1][i + 1], d = secs[j + 1][i]; tri(a, b, c); tri(a, c, d); }
    const e = secs[3]; tri(e[0], e[1], e[2]); tri(e[0], e[2], e[3]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); add(g, body);
    // The hump's joined panel edges replace projecting decorative tubes.
    const v = new THREE.Group(); v.position.set(0, 1.405, 1.07); v.rotation.x = .135; K.root.add(v);
    box(.46, .012, .4, blk, 0, .006, 0, .004, v); for (let k = 0; k < 9; k++) box(.43, .014, .016, mesh, 0, .016, -.17 + k * .043, .003, v);
    for (const sd of [-1, 1]) { line([[sd * .695, 1.205, 2.1], [sd * .695, 1.33, .8]]); box(.14, .012, .3, blk, sd * .56, 1.294, 1.08, .004).rotation.x = .095; for (let k = 0; k < 7; k++) box(.12, .012, .012, M.dark, sd * .56, 1.305 - k * -.0038 - .012, .96 + k * .04).rotation.x = .095; }
  }
  // nose: woven grille above, the projecting slatted intake below, skid pan, plate
  slab([[-.575, .86], [.575, .86], [.575, 1.15], [-.575, 1.15]], 2.14, 2.2, blk, {holes: [[[-.55, 1.0], [.55, 1.0], [.55, 1.128], [-.55, 1.128]]], r: .014});
  slab([[-.56, .99], [.56, .99], [.56, 1.14], [-.56, 1.14]], 2.13, 2.15, M.dark);
  for (let k = -27; k <= 27; k++) box(.0035, .128, .0035, mesh, k * .02, 1.064, 2.192, .001);
  for (let k = 0; k < 7; k++) box(1.095, .0035, .0035, mesh, 0, 1.008 + k * .019, 2.194, .001);
  slab([[-.36, .82], [.36, .82], [.43, .98], [-.43, .98]], 2.18, 2.27, blk, {r: .04, bev: .018});
  for (let k = 0; k < 4; k++) box(.7 + k * .028, .016, .02, M.dark, 0, .845 + k * .035, 2.272, .006);
  for (const x of [-.18, 0, .18]) box(.014, .14, .016, blk, x, .9, 2.278);
  box(1.0, .17, .1, blk, 0, .72, 2.22, .025); prism([[2.27, .64], [2.28, .68], [1.9, .5], [1.86, .46]], -.5, .5, blk, {r: .012, bev: .006});
  box(.43, .12, .014, M.alloy, 0, .74, 2.382);
  label(.42, .11, (g, w, h) => { g.fillStyle = '#eceee8'; g.fillRect(0, 0, w, h); g.fillStyle = '#11140f'; g.font = '700 96px "Arial Narrow",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BO · LM 002', w / 2, h / 2 + 4, w * .92); }, 0, .74, 2.391);
  { const y = 1.168, z = 2.19; add(new THREE.CircleGeometry(.036, 5), phys({color: 0xc79b34, metalness: 1, roughness: .3}), 0, y, z + .016).rotation.z = PI; add(new THREE.CircleGeometry(.024, 5), M.black, 0, y, z + .018).rotation.z = PI; }
  // windscreen, black surround, two wipers
  { const sc = [[-.894, 1.31, .765], [.894, 1.31, .765], [.806, 1.85, .3], [-.806, 1.85, .3]], hole = [[-.805, 1.372, .712], [.805, 1.372, .712], [.745, 1.797, .346], [-.745, 1.797, .346]];
    plate(sc, .05, body, {holes: [hole], r: .025, hr: .05, bev: .01, inside: [0, 1.4, -.3]});
    win(hole, {w: .028, t: .016, out: .008, r: .05, inside: [0, 1.4, -.3], frame: blk});
    for (const x of [-.34, .24]) { tube([[x, 1.35, .74], [x + .02, 1.39, .712], [x - .4, 1.43, .682]], .008, M.black, {bend: .02}); tube([[x - .08, 1.425, .688], [x - .52, 1.405, .705]], .01, M.dark); } }
  box(1.62, .035, .13, blk, 0, 1.322, .775, .012);
  // roof, cab back wall and its window
  slab([[-.81, 1.815], [.81, 1.815], [.79, 1.85], [.68, 1.872], [-.68, 1.872], [-.79, 1.85]], -.99, .31, body, {r: .02, bev: .014});
  box(.8, .012, .5, blk, 0, 1.874, -.12, .004); box(.74, .008, .44, M.glass, 0, 1.882, -.12, .003);
  { const w = [[-.86, 1.0, -1.18], [.86, 1.0, -1.18], [.86, 1.31, -1.18], [.808, 1.83, -.99], [-.808, 1.83, -.99], [-.86, 1.31, -1.18]], h = [[-.66, 1.42, -1.14], [.66, 1.42, -1.14], [.63, 1.74, -1.023], [-.63, 1.74, -1.023]];
    plate(w, .05, body, {holes: [h], r: .02, hr: .05, bev: .008, inside: [0, 1.5, 0]}); win(h, {w: .024, t: .014, out: .006, r: .05, inside: [0, 1.5, 0], frame: blk}); }
  // load bed, tailgate, lettering, the spare in its covered carrier
  box(1.5, .03, 1.12, blk, 0, .98, -1.76); box(1.44, .31, .06, body, 0, 1.14, -2.32, .016);
  for (const sd of [-1, 1]) box(.24, .17, .62, blk, sd * .62, 1.07, ZR, .035);
  slab([[-.86, .76], [.86, .76], [.86, 1.0], [-.86, 1.0]], -2.36, -2.31, body, {r: .03});
  box(1.44, .025, .08, blk, 0, 1.305, -2.32);
  const script = (txt, size) => (g, w, h) => { g.fillStyle = '#e4e2da'; g.font = `italic 600 ${size}px "Segoe Script","Brush Script MT",cursive`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2, w * .96); };
  label(.3, .07, script('Lamborghini', 90), -.4, 1.19, -2.353, {ry: PI});
  { const sp = wheel(M, K); sp.position.set(.2, 1.02, -2.53); sp.rotation.y = PI / 2; K.root.add(sp);
    cyl(.255, .255, .03, blk, .2, 1.02, -2.71, 'z', 64); torus(.255, .012, blk, .2, 1.02, -2.718, 'z', undefined, 64);
    label(.44, .13, script('Lamborghini', 104), .2, 1.02, -2.73, {ry: PI});
    box(.09, .5, .1, blk, -.27, 1.05, -2.38, .02); for (const y of [.88, 1.22]) cyl(.03, .03, .12, M.iron, -.27, y, -2.43, 'y', 14); }
  box(.9, .14, .14, blk, 0, .72, -2.36, .03);
  for (const x of [-.42, -.55]) { cyl(.04, .04, .3, M.chrome, x, .58, -2.34, 'z'); add(new THREE.CircleGeometry(.032, 20), M.dark, x, .58, -2.492).rotation.y = PI; }
  // ---- cockpit, left-hand drive
  box(1.62, .05, 1.9, carpet, 0, .86, -.24); box(1.62, .5, .04, carpet, 0, 1.08, -1.14);
  box(1.62, .26, .2, leather, 0, 1.17, .66, .07); box(1.64, .075, .26, blk, 0, 1.315, .66, .03);
  // walnut facia with the dials, vents across the passenger side
  box(.66, .19, .03, wood, .42, 1.195, .545, .012);
  const dial = (r, x, y, marks, txt) => { const tex = canvasTex(256, 256, g => { g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#e8e6da'; for (let i = 0; i <= marks * 4; i++) { const a = PI * .75 + i / (marks * 4) * PI * 1.5, l = i % 4 ? 10 : 22; g.lineWidth = i % 4 ? 2 : 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.lineTo(128 + Math.cos(a) * (116 - l), 128 + Math.sin(a) * (116 - l)); g.stroke(); if (!(i % 4) && r > .05) { g.font = '700 20px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i / 4 * (marks > 9 ? 20 : 1), 128 + Math.cos(a) * 74, 128 + Math.sin(a) * 74); } } g.font = '700 18px Arial'; g.textAlign = 'center'; g.fillText(txt, 128, 180); g.strokeStyle = '#e8641c'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); const a = PI * (.9 + rnd() * .7); g.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.stroke(); g.fillStyle = '#333'; g.beginPath(); g.arc(128, 128, 16, 0, 7); g.fill(); });
    add(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({map: tex, roughness: .35, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .35}), x, y, .528).rotation.y = PI; torus(r + .003, .005, M.chrome, x, y, .527); };
  dial(.068, .52, 1.205, 13, 'km/h'); dial(.068, .365, 1.205, 8, 'x1000');
  dial(.033, .665, 1.17, 4, 'OIL'); dial(.033, .255, 1.17, 4, 'FUEL'); dial(.03, .175, 1.24, 4, '°C'); dial(.03, .175, 1.165, 4, 'AMP'); dial(.03, .655, 1.245, 4, 'BAR');
  for (const x of [-.14, -.36, -.58]) { box(.2, .1, .025, blk, x, 1.215, .548, .008); box(.17, .075, .008, M.dark, x, 1.215, .536); for (let k = 0; k < 6; k++) box(.006, .075, .012, M.black, x - .07 + k * .028, 1.215, .532, .001); for (const y of [1.195, 1.235]) box(.17, .006, .012, M.black, x, y, .531, .001); }
  box(.5, .035, .02, wood, -.42, 1.115, .552, .006);
  // the great central tunnel: leather flanks, walnut deck, switches, ashtray lid, gear lever in its gaiter
  box(.46, .32, 1.7, leather, 0, 1.0, -.22, .09); box(.3, .02, .8, wood, 0, 1.165, .02, .006);
  box(.34, .14, .06, leather, 0, 1.2, .52, .025); for (let k = 0; k < 6; k++) box(.035, .022, .016, blk, -.12 + k * .048, 1.2, .485, .004);
  add(new THREE.LatheGeometry([[.085, 0], [.075, .025], [.045, .055], [.052, .075], [.024, .12], [.016, .135]].map(p => V2(...p)), 24), leather, .02, 1.175, .14);
  tube([[.02, 1.3, .14], [.02, 1.38, .12]], .012, M.chrome); add(new THREE.SphereGeometry(.036, 24, 18), blk, .02, 1.4, .115).scale.set(1, 1.1, 1);
  tube([[.17, 1.16, -.12], [.18, 1.28, -.2]], .012, M.black); add(new THREE.CapsuleGeometry(.022, .05, 6, 12), blk, .182, 1.295, -.208).rotation.x = -.55;
  box(.17, .012, .12, M.chrome, -.02, 1.182, -.2, .004); box(.145, .012, .095, M.dark, -.02, 1.186, -.2, .003);
  for (const [x, c] of [[.11, M.amber], [.06, blk], [-.09, blk], [-.14, blk]]) box(.032, .014, .045, c, x, 1.18, -.34, .004);
  // the wheel: leather rim, three drilled black spokes, the gold shield on the boss
  const helm = new THREE.Group(); { const w = helm; w.position.set(.45, 1.22, .36); w.rotation.x = .34; K.root.add(w); torus(.19, .018, blk, 0, 0, 0, 'z', w, 72);
    for (const a of [0, PI, -PI / 2]) { const s = box(.17, .042, .014, blk, Math.cos(a) * .095, Math.sin(a) * .095, 0, .005, w); s.rotation.z = a; for (const t of [.075, .125]) add(new THREE.CircleGeometry(.008, 12), M.dark, Math.cos(a) * t, Math.sin(a) * t, -.0082, w).rotation.y = PI; }
    cyl(.058, .058, .035, blk, 0, 0, -.004, 'z', 32, w); const s = add(new THREE.CircleGeometry(.026, 5), phys({color: 0xc79b34, metalness: 1, roughness: .3}), 0, 0, -.023, w); s.rotation.set(0, PI, PI);
    cyl(.03, .03, .22, M.black, 0, 0, .11, 'z', 20, w); tube([[.02, 0, .12], [.2, .03, .08]], .01, M.black, {par: w}); }
  // seats with stitched ribs and piping, front and rear
  for (const z of [-.2, -.93]) for (const x of [-.49, .49]) {
    box(.48, .15, .46, leather, x, 1.0, z, .065); const b = new THREE.Group(); b.position.set(x, 1.24, z - .24 + (z < -.5 ? .09 : 0)); b.rotation.x = z < -.5 ? -.05 : -.16; K.root.add(b);
    box(.46, .5, .13, leather, 0, 0, 0, .06, b); for (let k = -2; k <= 2; k++) box(.052, .36, .04, leather, k * .058, -.02, .056, .018, b);
    for (const s of [-1, 1]) { box(.08, .44, .1, leather, s * .2, -.02, .05, .036, b); box(.075, .1, .4, leather, x + s * .2, 1.06, z + .02, .035); }
    box(.24, .15, .1, leather, 0, .35, .01, .045, b); }
  box(.15, .05, .035, blk, 0, 1.745, .4, .014); box(.13, .036, .004, M.chrome, 0, 1.745, .381, .002); tube([[0, 1.77, .4], [0, 1.815, .36]], .008, M.black);
  // under the belly: sump guard, transfer box, shafts
  box(.62, .12, .8, M.iron, 0, .6, 1.4, .04); box(.5, .26, .9, M.iron, 0, .62, -.1, .08);
  for (const z of [ZF, ZR]) { add(new THREE.SphereGeometry(.15, 24, 16), M.iron, 0, TR + .08, z); tube([[0, TR + .1, z - Math.sign(z) * .1], [0, .6, .2]], .035, M.black); }

  const w = wheel(M, K);
  const wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * WX, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, name: 'LAMBORGHINI LM002', sub: '1986 · V12 · ' + (white ? 'desert white, red leather' : 'red, cream leather'), length: 5.15, height: 2.05, centre: .98,
    cockpit: {eye: [.45, 1.7, -.38], fov: 74}};
}
