// Sherp amphibious off-roader: matte black riveted facets, enormous low-pressure paddle tyres, roof light bar, front winch.
import * as THREE from 'three';
import {V, V2, PI, phys, grain, makeKit, tyreParts, sidewallText, rnd} from './kit.js';

const TR = .81, WX = .975, ZF = .875, ZR = -.875, RIBS = 30;

function wheel(M, K, rubber) {
  const g = new THREE.Group();
  const T = tyreParts([[-.2, .37], [-.255, .42], [-.298, .52], [-.302, .6], [-.28, .675], [-.23, .722], [-.14, .744], [0, .752], [.14, .744], [.23, .722], [.28, .675], [.302, .6], [.298, .52], [.255, .42], [.2, .37]]);
  K.add(T.carcass, rubber, 0, 0, 0, g);
  const lugs = [], d = PI * 2 / RIBS;
  for (let i = 0; i < RIBS; i++) {
    const a = i * d, w = d * .36, sk = d * .28;
    // one long paddle across the whole tread, running out to a point on each sidewall
    const at = s => a + sk * Math.max(0, 1 - Math.abs(s - .5) * 3.4);       // a shallow arrow
    for (const [s0, s1] of [[.29, .4], [.4, .5], [.5, .6], [.6, .71]]) lugs.push(T.block([[at(s0), s0], [at(s0) + w, s0], [at(s1) + w, s1], [at(s1), s1]], .062, {nu: 3, nv: 4, ch: .1}));
    lugs.push(T.block([[a + w * .38, .195], [a + w * .62, .195], [a + w, .292], [a, .292]], .012, {nu: 2, nv: 5, h1: .06, ch: .06}));
    lugs.push(T.block([[a, .708], [a + w, .708], [a + w * .62, .805], [a + w * .38, .805]], .06, {nu: 2, nv: 5, h1: .012, ch: .06}));
  }
  K.add(T.merge(lugs), rubber, 0, 0, 0, g);
  const rim = phys({color: 0x55574f, metalness: .7, roughness: .46, clearcoat: .3}), cap = phys({color: 0x17181a, metalness: .6, roughness: .35, clearcoat: .5});
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 80).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.385, .18], [.392, .226], [.37, .246], [.345, .248], [.335, .226], [.315, .218], [.3, .236], [.282, .24], [.268, .214], [.235, .19], [.2, .186], [.19, .214], [.165, .22], [.155, .196], [.001, .196]], rim);
  lathe([[.39, -.19], [.33, -.2], [.001, -.19]], cap);
  lathe([[.125, .196], [.12, .25], [.098, .262], [.082, .245], [.07, .245], [.064, .278], [.03, .29], [.001, .292]], cap);
  K.torus(.1, .006, M.iron, .264, 0, 0, 'x', g); K.torus(.34, .004, M.alloy, .249, 0, 0, 'x', g, 80);
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; K.cyl(.017, .017, .012, rim, .245, Math.cos(a) * .358, Math.sin(a) * .358, 'x', 16, g); K.cyl(.0095, .0095, .024, M.alloy, .254, Math.cos(a) * .358, Math.sin(a) * .358, 'x', 6, g); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; K.cyl(.014, .014, .026, M.iron, .207, Math.cos(a) * .147, Math.sin(a) * .147, 'x', 6, g); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; K.cyl(.007, .007, .012, M.alloy, .285, Math.cos(a) * .047, Math.sin(a) * .047, 'x', 6, g); }
  sidewallText(K, g, .5, .62, .318, [['OFF-ROAD', 28], ['SHERP', -52], ['1600×600-25', 180], ['OFF-ROAD', -128]], 'rgba(150,148,138,.75)', .5);
  return g;
}

export function build(M, {paint = '#34363a'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, plate, prism, slab, window: win, rivets, label, offset} = K;
  const scuff = grain('#e8e8e8', ['rgba(255,255,255,.5)', 'rgba(120,120,120,.25)', 'rgba(160,150,135,.2)'], 700, 7);
  const skin = phys({color: paint, metalness: .5, roughness: .5, roughnessMap: scuff, clearcoat: .22, clearcoatRoughness: .35, envMapIntensity: 1.35}),
    frame = phys({color: 0x16171a, metalness: .45, roughness: .4, clearcoat: .3}),
    head = phys({color: 0x2a2c30, metalness: .4, roughness: .55}),
    rubber = M.rubber.clone(); rubber.color.set(0x4a463f); rubber.roughness = .72; rubber.envMapIntensity = .8;
  const seatM = phys({color: 0x34363a, roughness: .75}), strap = phys({color: 0x9e1410, roughness: .7});
  const IN = [0, 1.95, 0];
  // a riveted panel: the plate, the rounded edge strip that joins it to its neighbour, and its rivet line
  const panel = (pts, {holes = [], edge = true, riv = true, inside = IN, m = skin} = {}) => {
    const F = plate(pts, .035, m, {holes, r: .006, hr: .05, bev: .005, inside});
    if (edge) tube(offset(pts, -.006, inside), .0105, m, {closed: true, bend: .012});
    if (riv) { const n = F.n; rivets(offset(K.inset(pts, .042, inside), .001, inside), .092, .0085, frame, [n.x, n.y, n.z], true); }
    return F;
  };
  const zc = y => 1.64 - (y - 1.47) * .227, zk = (x, y) => zc(y) - .78 * (x - .52), zl = (x, y) => 1.64 - (1.47 - y) * .12 - .76 * (x - .52);
  // nose: the centre face with the great windscreen
  { const f = [[-.52, 2.52], [.52, 2.52], [.52, 1.47], [-.52, 1.47]].map(([x, y]) => [x, y, zc(y)]),
      ws = [[-.435, 2.36], [.435, 2.36], [.44, 1.83], [.33, 1.545], [-.33, 1.545], [-.44, 1.83]].map(([x, y]) => [x, y, zc(y)]);
    panel(f, {holes: [ws]}); win(ws, {w: .035, t: .026, out: .012, r: .05, inside: IN, frame});
    rivets(offset(K.inset(ws, -.022, IN), .003, IN), .075, .008, M.iron, [0, .22, 1], true);
    tube([[.27, 2.455, zc(2.455) + .02], [.23, 2.325, zc(2.325) + .045], [-.38, 2.285, zc(2.285) + .045]], .011, M.black, {bend: .02});
    tube([[.2, 2.3, zc(2.3) + .05], [-.4, 2.262, zc(2.262) + .05]], .008, M.dark); cyl(.024, .024, .04, M.black, .27, 2.455, zc(2.455) + .016, 'z', 14);
    for (const x of [-.37, .37]) { box(.075, .05, .025, M.alloy, x, 2.46, zc(2.46) + .012); cyl(.009, .009, .01, M.dark, x, 2.46, zc(2.46) + .027, 'z', 8); }
    box(.14, .025, .028, M.black, 0, 1.505, zc(1.505) + .022);
  }
  // lower centre panel, its latch, and the chin that slopes back under it
  { const z = y => 1.64 - (1.47 - y) * .12;
    panel([[-.3, 1.465, 1.639], [.3, 1.465, 1.639], [.3, 1.09, z(1.09)], [-.3, 1.09, z(1.09)]]);
    box(.13, .18, .02, M.black, .0, 1.31, z(1.31) + .012); box(.085, .12, .012, M.dark, 0, 1.31, z(1.31) + .022); box(.055, .035, .02, M.iron, 0, 1.3, z(1.3) + .03);
    for (const x of [-.18, .18]) cyl(.018, .018, .02, M.black, x, 1.24, z(1.24) + .01, 'z', 12);
    panel([[-.52, 1.09, z(1.09)], [.52, 1.09, z(1.09)], [.46, .74, 1.36], [-.46, .74, 1.36]], {inside: [0, 1.3, 0]});
  }
  for (const sd of [-1, 1]) {
    const x = v => sd * v, Q = pts => pts.map(([px, y]) => [x(px), y, zk(px, y)]), L = (px, y, o = 0) => [x(px), y, zl(px, y) + o];
    // corner facet with its window
    const cw = Q([[.59, 2.37], [.76, 2.37], [.875, 2.27], [.89, 1.72], [.59, 1.69]]);
    panel(Q([[.52, 2.52], [.76, 2.52], [.95, 2.38], [.95, 1.5], [.52, 1.47]]), {holes: [cw]}); win(cw, {w: .028, t: .022, out: .012, r: .04, inside: IN, frame});
    // outer lower panels either side of the latch panel, and the lamp facets
    panel([[x(.3), 1.465, 1.639], [x(.52), 1.468, 1.64], [x(.52), 1.09, 1.594], [x(.3), 1.09, 1.594]]);
    panel([L(.52, 1.468), L(.95, 1.498), L(.86, 1.13), L(.52, 1.095)], {inside: [0, 1.3, 0]});
    const ang = sd * .66, lz = (px, y) => zl(px, y) + .012;
    { const g = new THREE.Group(); g.position.set(x(.71), 1.31, lz(.71, 1.31)); g.rotation.y = ang; K.root.add(g);
      box(.33, .27, .025, frame, 0, 0, 0, .012, g); box(.31, .25, .004, M.dark, 0, 0, .013, .002, g);
      for (const lx of [-.072, .072]) { box(.12, .115, .02, M.chrome, lx, .048, .016, .008, g); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) add(new THREE.CircleGeometry(.0135, 14), M.lens, lx + i * .035, .048 + j * .033, .0272, g); }
      box(.24, .045, .016, M.lens, 0, -.075, .018, .01, g); box(.31, .25, .004, M.glass, 0, 0, .032, .002, g);
      rivets([[0, 0, 0]], 1, .001, M.iron, [0, 0, 1]); }
    // grab handles down the facet edges
    tube([L(.5, 1.45, .012), L(.5, 1.45, .07), [x(.64), 1.17, zl(.64, 1.17) + .07], [x(.64), 1.17, zl(.64, 1.17) + .012]], .018, M.black, {bend: .03});
    // front quarter closing the facets back to the hull
    plate([[x(.95), 1.5, zl(.95, 1.498)], [x(.86), 1.13, zl(.86, 1.13)], [x(.64), 1.1, 1.18], [x(.64), 1.5, 1.18]], .025, skin, {inside: [0, 1.3, 0], r: .004});
    plate([[x(.52), 1.095, 1.594], [x(.86), 1.13, zl(.86, 1.13)], [x(.64), 1.1, 1.18], [x(.47), .76, 1.34]], .025, skin, {inside: [0, 1.4, 0], r: .004});
    // cab side with its two-pane sliding window
    const sw = [[.95, 1.74], [.95, 2.29], [.3, 2.29], [.3, 1.74]].map(([z, y]) => [x(.95), y, z]);
    panel([[x(.95), 1.5, zk(.95, 1.5)], [x(.95), 2.38, zk(.95, 2.38)], [x(.95), 2.38, .2], [x(.95), 1.46, .2]], {holes: [sw]});
    win(sw, {w: .032, t: .024, out: .016, r: .045, inside: IN, frame}); box(.014, .49, .035, frame, x(.958), 2.015, .62);
    box(.02, .03, .1, M.alloy, x(.972), 1.76, .54);
    // roof chamfers, cab and rear body
    panel([[x(.76), 2.52, zk(.76, 2.52)], [x(.95), 2.38, zk(.95, 2.38)], [x(.95), 2.38, .2], [x(.76), 2.52, .2]]);
    const rw = [[-.42, 1.72], [-.42, 2.17], [-.98, 2.17], [-.98, 1.72]].map(([z, y]) => [x(.95), y, z]);
    panel([[x(.95), 1.46, .19], [x(.95), 2.38, .19], [x(.95), 2.29, -1.76], [x(.95), 1.46, -1.76]], {holes: [rw]});
    win(rw, {w: .035, t: .024, out: .016, r: .035, inside: IN, frame}); box(.014, .39, .035, frame, x(.958), 1.945, -.7);
    panel([[x(.95), 2.38, .19], [x(.74), 2.52, .19], [x(.74), 2.43, -1.76], [x(.95), 2.29, -1.76]]);
    // mirrors on their stalks
    tube([[x(.96), 1.74, 1.18], [x(1.12), 1.76, 1.3], [x(1.19), 1.86, 1.3]], .017, M.black, {bend: .06}); tube([[x(.96), 1.98, 1.12], [x(1.19), 1.92, 1.3]], .009, M.black);
    box(.17, .27, .1, M.black, x(1.2), 1.98, 1.3, .038); box(.14, .23, .006, M.chrome, x(1.2), 1.98, 1.248, .003);
    // mudguards: thin black blades over each tyre, tails turned down
    for (const line of [[[1.5, 1.55], [1.3, 1.68], [.5, 1.70], [.24, 1.62], [.05, 1.36]], [[-.07, 1.4], [-.3, 1.64], [-.56, 1.7], [-1.28, 1.69], [-1.6, 1.55], [-1.86, 1.2]]]) {
      prism([...line, ...[...line].reverse().map(([z, y]) => [z, y - .035])], x(.93), x(1.21), frame, {r: .03, bev: .008});
      tube(line.map(([z, y]) => [x(1.215), y - .035, z]), .024, frame, {bend: .1});
      rivets(line.slice(0, -1).map(([z, y]) => [x(1.19), y + .001, z]), .13, .009, M.iron, [0, 1, 0]);
      prism([...line, [line[line.length - 1][0] * .98, 1.5], [line[0][0] * .98, 1.5]], x(.93), x(.95), frame, {r: .01, bev: .003});
    }
    // the engine bay louvres on the hull side, between the tyres
    box(.05, .38, .5, frame, x(.69), 1.27, 0, .012);
    for (let k = 0; k < 9; k++) box(.014, .012, .43, M.iron, x(.722), 1.12 + k * .037, 0, .003);
    for (let k = 0; k < 12; k++) box(.01, .33, .006, M.dark, x(.718), 1.27, -.2 + k * .036, .001);
    // hull flank, floor flange, axle stubs and hub reductions
    rivets([[x(.646), 1.42, 1.1], [x(.646), 1.42, -1.65]], .11, .009, M.iron, [sd, 0, 0]);
    for (const z of [ZF, ZR]) { cyl(.19, .19, .08, M.iron, x(.66), TR, z, 'x'); cyl(.09, .09, .2, M.iron, x(.74), TR, z, 'x'); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; cyl(.012, .012, .02, M.alloy, x(.708), TR + Math.cos(a) * .155, z + Math.sin(a) * .155, 'x', 6); } }
    // rear lamps and grab rail
    box(.1, .22, .03, M.black, x(.78), 1.62, -1.785, .012); box(.07, .09, .02, M.red, x(.78), 1.66, -1.8, .008); box(.07, .06, .02, M.amber, x(.78), 1.565, -1.8, .008);
    tube([[x(.62), 1.66, -1.77], [x(.62), 1.66, -1.85], [x(.62), 2.22, -1.85], [x(.62), 2.22, -1.77]], .018, M.black, {bend: .05});
  }
  // roofs
  panel([[-.52, 2.52, zc(2.52)], [.52, 2.52, zc(2.52)], [.76, 2.52, zk(.76, 2.52)], [.76, 2.52, .2], [-.76, 2.52, .2], [-.76, 2.52, zk(.76, 2.52)]], {m: head});
  panel([[-.74, 2.52, .19], [.74, 2.52, .19], [.74, 2.43, -1.76], [-.74, 2.43, -1.76]], {m: head});
  box(.52, .035, .5, frame, 0, 2.5, -.55, .015).rotation.x = .046;
  // tail: wall, the rear door with its window, hinges and handle
  { const wall = [[-.95, 1.46], [.95, 1.46], [.95, 2.29], [.74, 2.43], [-.74, 2.43], [-.95, 2.29]].map(([x, y]) => [x, y, -1.76]),
      w = [[-.3, 1.9], [.3, 1.9], [.3, 2.24], [-.3, 2.24]].map(([x, y]) => [x, y, -1.76]);
    panel(wall, {holes: [w], inside: IN}); win(w, {w: .03, t: .022, out: .012, r: .05, inside: IN, frame});
    tube([[-.44, 2.33, -1.775], [.44, 2.33, -1.775], [.44, 1.5, -1.775], [-.44, 1.5, -1.775]], .012, frame, {closed: true, bend: .08});
    for (const y of [1.65, 2.15]) cyl(.022, .022, .14, M.iron, .47, y, -1.78, 'y', 12); box(.15, .035, .035, M.alloy, -.3, 1.74, -1.8);
  }
  // floor of the upper body, and the boat hull between the tyres
  box(1.86, .05, 1.35, frame, 0, 1.485, -1.07, .01); box(1.86, .05, 1.0, frame, 0, 1.485, .18, .01); box(1.3, .05, .6, frame, 0, 1.485, .92, .01);
  slab([[-.64, 1.48], [.64, 1.48], [.64, .9], [.47, .7], [-.47, .7], [-.64, .9]], -1.7, 1.2, skin, {r: .05, bev: .03});
  plate([[-.46, .74, 1.36], [.46, .74, 1.36], [.47, .7, 1.19], [-.47, .7, 1.19]], .02, skin, {inside: [0, 1.2, 1], r: .004});
  slab([[-.64, 1.46], [.64, 1.46], [.64, .9], [.47, .7], [-.47, .7], [-.64, .9]], -1.76, -1.7, skin, {r: .04});
  rivets([[-.58, 1.38, -1.765], [.58, 1.38, -1.765], [.58, .93, -1.765], [.43, .76, -1.765], [-.43, .76, -1.765], [-.58, .93, -1.765]], .1, .009, M.iron, [0, 0, -1], true);
  torus(.06, .018, M.iron, 0, .98, -1.8, 'z'); box(.22, .13, .08, M.iron, 0, .86, -1.78);
  tube([[-.42, 1.2, -1.75], [-.42, 1.2, -1.85], [-.42, .82, -1.85]], .04, M.iron);
  // front bumper beam and the winch: drum, wound rope, motor, fairlead, hook and its red strap
  box(1.18, .095, .13, frame, 0, .935, 1.64, .018);
  for (const x of [-.52, -.4, .4, .52]) cyl(.016, .016, .016, M.alloy, x, .935, 1.71, 'z', 8);
  for (const s of [-1, 1]) { box(.12, .19, .17, M.black, s * .2, 1.075, 1.72, .04); cyl(.075, .075, .035, M.iron, s * .135, 1.075, 1.74, 'x');
    plate([[s * .27, .985, 1.76], [s * .38, .985, 1.76], [s * .3, 1.17, 1.72], [s * .27, 1.17, 1.72]], .025, frame, {inside: [0, 1, 0]});
    tube([[s * .5, .98, 1.7], [s * .5, 1.09, 1.74], [s * .39, 1.09, 1.76], [s * .37, .98, 1.75]], .017, M.black, {bend: .03}); }
  cyl(.05, .05, .28, M.dark, 0, 1.07, 1.74, 'x'); for (let k = 0; k < 18; k++) torus(.058, .0075, M.iron, -.12 + k * .0141, 1.07, 1.74, 'x', undefined, 24);
  box(.2, .085, .12, M.black, 0, 1.17, 1.71, .025);
  label(.11, .042, (g, w, h) => { g.fillStyle = '#a81712'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 140px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WARN', w / 2, h / 2, w * .9); }, 0, 1.17, 1.772);
  slab([[-.2, .895], [.2, .895], [.2, .975], [-.2, .975]], 1.73, 1.765, M.iron, {holes: [[[-.12, .92], [.12, .92], [.12, .95], [-.12, .95]]]});
  tube([[.1, 1.05, 1.79], [.19, .93, 1.8], [.22, .9, 1.8]], .011, M.iron, {bend: .03});
  torus(.028, .009, M.chrome, .23, .88, 1.8, 'z'); torus(.034, .011, M.chrome, .245, .83, 1.8, 'z', undefined, 24, PI * 1.5).rotation.z = 2.6;
  { const pts = [[.255, .83, 1.81], [.31, .74, 1.82], [.39, .66, 1.815], [.43, .55, 1.82]];
    for (let i = 0; i < pts.length - 1; i++) { const a = V(...pts[i]), b = V(...pts[i + 1]), d = b.clone().sub(a), e = box(.05, d.length() + .012, .008, strap, ...a.clone().add(b).multiplyScalar(.5).toArray(), .003); e.rotation.z = Math.atan2(-d.x, d.y); }
    label(.2, .036, (g, w, h) => { g.fillStyle = '#eee'; g.font = '900 70px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WARN  WARN', w / 2, h / 2, w * .94); }, .35, .7, 1.828).rotation.z = -.8; }
  // roof: light bar on its feet, and the perforated intake box beside it
  { const y = 2.65, z = 1.24; box(1.0, .1, .085, M.black, .08, y, z, .022);
    for (let k = 0; k < 22; k++) for (const dy of [-.02, .02]) { const px = .08 - .47 + k * .0448; add(new THREE.CircleGeometry(.0175, 14), M.lens, px, y + dy, z + .044); }
    box(.97, .076, .004, M.glass, .08, y, z + .051, .002);
    for (const x of [-.46, -.15, .31, .62]) { box(.035, .085, .04, M.black, x, 2.56, z - .02); box(.09, .015, .09, M.iron, x, 2.528, z - .02); } }
  { const g = new THREE.Group(); g.position.set(-.33, 2.64, .93); K.root.add(g); box(.72, .23, .36, frame, 0, 0, 0, .025, g);
    for (let i = 0; i < 17; i++) for (let j = 0; j < 4; j++) add(new THREE.CircleGeometry(.012, 10), M.dark, -.32 + i * .04, -.062 + j * .042, .1815, g);
    rivets([[-.69, 2.74, 1.113], [.03, 2.74, 1.113]], .12, .008, M.alloy, [0, 0, 1]); }
  box(.5, .1, .5, frame, .34, 2.56, .62, .03);
  cyl(.045, .045, .42, M.black, -.55, 2.66, .5, 'z');
  // cabin, seen through the glass
  for (const x of [-.45, .45]) { box(.4, .13, .42, seatM, x, 1.72, .62, .05); box(.4, .55, .12, seatM, x, 1.99, .37, .055).rotation.x = -.1; box(.22, .14, .08, seatM, x, 2.34, .33, .035); }
  box(1.0, .17, .2, M.trim, 0, 1.58, 1.3, .05);
  for (const x of [.34, .56]) { tube([[x, 1.52, .95], [x, 1.84, 1.05]], .016, M.iron); add(new THREE.SphereGeometry(.035, 16, 12), M.black, x, 1.85, 1.053); }
  for (const x of [.28, .4, .52]) { add(new THREE.CircleGeometry(.04, 20), M.chrome, x, 1.62, 1.198).rotation.y = PI; }
  tube([[-.9, 1.52, .17], [-.9, 2.34, .17], [-.7, 2.47, .17], [.7, 2.47, .17], [.9, 2.34, .17], [.9, 1.52, .17]], .025, M.iron, {bend: .1});
  // tyres
  const w = wheel(M, K, rubber);
  const wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * WX, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(z * .07 + sd * .04); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, name: 'SHERP', sub: 'amphibious off-roader · matte black', length: 4.25, height: 2.76, centre: 1.35,
    cockpit: {eye: [.24, 2.15, .72], fov: 78}};
}
