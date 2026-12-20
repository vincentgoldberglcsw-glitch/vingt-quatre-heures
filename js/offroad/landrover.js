// Land Rover Series I, 80 inch (1950): bronze green panels, canvas tilt, spare on the bonnet, lamps behind the mesh, galvanised cappings and bumper.
import * as THREE from 'three';
import {V, V2, PI, phys, grain, makeKit, tyreParts, rnd, dust} from './kit.js';

const TR = .39, WX = .645, ZF = 1.016, ZR = -1.016;

export function wheel(M, K, green) {
  const g = new THREE.Group(); g.userData.wheel = 1;
  const T = tyreParts([[-.062, .215], [-.088, .25], [-.098, .3], [-.087, .342], [-.068, .365], [-.03, .37], [.03, .37], [.068, .365], [.087, .342], [.098, .3], [.088, .25], [.062, .215]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lugs = [], N = 30;
  for (let i = 0; i < N; i++) {
    const a = i / N * PI * 2, d = PI * 2 / N;
    for (const [s0, s1, k, sk] of [[.285, .47, 0, 1], [.53, .715, .5, -1]]) {      // two offset rows of angled bars reaching over the shoulders
      const o = a + k * d;
      lugs.push(T.block([[o, s0], [o + d * .6, s0], [o + d * (.6 + .3 * sk), s1], [o + d * .3 * sk, s1]], .019, {nu: 3, nv: 4}));
    }
    lugs.push(T.block([[a + d * .05, .475], [a + d * .55, .475], [a + d * .75, .525], [a + d * .25, .525]], .017, {nu: 3, nv: 2}));
    for (const [s0, s1] of [[.235, .28], [.72, .765]]) lugs.push(T.block([[a + .02, s0], [a + d * .62, s0], [a + d * .62, s1], [a + .02, s1]], .012, {nu: 3, nv: 2}));
  }
  K.add(T.merge(lugs), M.rubber, 0, 0, 0, g);
  // pressed steel wheel: deep well, raised dish with five slots, studs and the domed hub
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 64).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.222, -.075], [.205, -.065], [.2, .02], [.205, .062], [.228, .07], [.228, .08], [.205, .082], [.188, .066], [.183, .02], [.165, .012], [.15, .026], [.12, .046], [.092, .05], [.088, .042], [.001, .042]], green);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, s = K.add(new THREE.CircleGeometry(.021, 20), M.dark, .0335, Math.cos(a) * .138, Math.sin(a) * .138, g); s.rotation.set(0, PI / 2, 0); s.rotateY(-.62 * 0); s.position.x = .0385;
    K.torus(.022, .004, green, .0395, Math.cos(a) * .138, Math.sin(a) * .138, 'x', g, 20); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .93; K.cyl(.012, .012, .024, M.iron, .062, Math.cos(a) * .105, Math.sin(a) * .105, 'x', 6, g); K.cyl(.017, .017, .005, green, .052, Math.cos(a) * .105, Math.sin(a) * .105, 'x', 16, g); }
  lathe([[.07, .042], [.066, .085], [.05, .1], [.02, .108], [.001, .11]], green);
  K.torus(.068, .005, M.iron, .052, 0, 0, 'x', g);
  return g;
}

const PAINTS = {green: 0x35542f, red: 0x8a1c16, grey: 0xaeb2ae};   // bronze green (the 1950 original), poppy red, light grey
export function build(M, {paint: pk = 'green'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, plate, prism, slab, window: win, rivets, lamp, label} = K;
  const green = phys({color: PAINTS[pk] || PAINTS.green, roughness: .32, metalness: .2, clearcoat: .9, clearcoatRoughness: .16}),
    inner = phys({color: 0x36543a, roughness: .6, metalness: .1}),
    weave = grain('#c0ab84', ['rgba(255,240,205,.14)', 'rgba(60,48,30,.14)', 'rgba(120,105,75,.2)'], 5200, 3.2, {repeat: [3, 3]}),
    canvasM = phys({color: 0xf2ead8, map: weave, bumpMap: weave, bumpScale: .6, roughness: .93, envMapIntensity: .55}),
    seatM = phys({color: 0x26352a, roughness: .62});
  const W = .775;
  for (const sd of [-1, 1]) {
    const x = v => sd * v;
    // front wing: flat top, rounded nose, square-shouldered arch
    prism([[1.49, .63], [1.5, .98], [1.44, 1.045], [.52, 1.05], [.52, .66], [.6, .66], [.69, .87], [.8, .935], [1.22, .935], [1.33, .87], [1.43, .63]], x(.47), x(W), green, {r: .035, bev: .022});
    tube([[x(W), .65, .605], [x(W), .875, .695], [x(W), .94, .805], [x(W), .94, 1.22], [x(W), .875, 1.33], [x(W), .64, 1.425]], .014, green, {bend: .05});
    // bulkhead side, door and rear tub
    prism([[.52, .66], [.52, 1.2], [.43, 1.2], [.43, .66]], x(.70), x(.755), green, {bev: .008});
    prism([[.42, .675], [.42, 1.172], [-.36, 1.172], [-.36, .675]], x(.715), x(.762), green, {r: .035, bev: .01});
    prism([[-.375, .66], [-.375, 1.172], [-1.6, 1.172], [-1.6, .7], [-1.45, .7], [-1.36, .88], [-1.23, .94], [-.81, .94], [-.69, .875], [-.6, .66]], x(.70), x(.755), green, {r: .025, bev: .01});
    tube([[x(.76), .665, -.595], [x(.765), .878, -.685], [x(.765), .945, -.806], [x(.765), .945, -1.233], [x(.765), .884, -1.365], [x(.76), .7, -1.455]], .013, green, {bend: .05});
    // shut lines, galvanised cappings, rivets, sill
    tube([[x(.763), 1.168, .428], [x(.763), .668, .428], [x(.763), .668, -.368], [x(.763), 1.168, -.368]], .0045, M.dark, {bend: .035});
    box(.07, .022, .79, M.galv, x(.738), 1.185, .03); box(.075, .026, 1.23, M.galv, x(.73), 1.186, -.99);
    box(.022, .5, .06, M.galv, x(.758), .93, -1.585);
    rivets([[x(.757), 1.13, -.42], [x(.757), 1.13, -1.55]], .085, .007, M.alloy, [sd, 0, 0]);
    rivets([[x(.757), 1.1, -.405], [x(.757), .7, -.405]], .08, .007, M.alloy, [sd, 0, 0]);
    rivets([[x(.722), 1.052, 1.42], [x(.722), 1.052, .56]], .11, .006, green, [0, 1, 0]);
    for (const y of [1.08, .79]) { box(.014, .034, .15, M.galv, x(.77), y, .37); cyl(.017, .017, .06, M.galv, x(.774), y, .435, 'y'); for (const z of [.34, .39]) cyl(.007, .007, .008, M.iron, x(.78), y, z, 'x', 8); }
    box(.016, .02, .1, M.galv, x(.772), 1.1, -.27); cyl(.012, .012, .03, M.galv, x(.775), 1.1, -.32, 'x');
    box(.1, .1, .96, M.iron, x(.66), .6, .03); box(.2, .025, .5, M.galv, x(.71), .52, .05);                      // sill and step
    // side screen over the door: a galvanised frame with two sliding panes
    for (const [z0, z1] of [[.43, .045], [.035, -.35]]) win([[x(.745), 1.2, z0], [x(.74), 1.67, z0 - (z0 > .2 ? .035 : 0)], [x(.74), 1.67, z1], [x(.745), 1.2, z1]], {frame: M.galv, w: .028, t: .018, r: .04, inside: [0, 1.4, 0]});
    // windscreen pillars, hinge plates, round mirrors on their arms, wing side lamps
    box(.045, .53, .05, M.galv, x(.725), 1.45, .475).rotation.x = -.08;
    box(.05, .09, .03, M.galv, x(.73), 1.22, .515); cyl(.016, .016, .02, M.iron, x(.73), 1.235, .535, 'z', 10);
    tube([[x(.74), 1.42, .48], [x(.89), 1.45, .52], [x(.89), 1.56, .52]], .009, M.black);
    { const h = new THREE.Group(); h.position.set(x(.89), 1.62, .52); h.rotation.y = -sd * .2; K.root.add(h); cyl(.075, .045, .05, M.black, 0, 0, .01, 'z', 32, h); add(new THREE.CircleGeometry(.07, 32), M.chrome, 0, 0, -.017, h).rotation.y = PI; torus(.073, .006, M.chrome, 0, 0, -.016, 'z', h); }
    { const l = lamp(.038, x(.63), 1.1, .56, {bezel: M.galv}); box(.07, .05, .07, green, x(.63), 1.065, .535); l.position.z = .575; }
    // front springs, rear springs, dumb irons with their eyes
    for (const zz of [ZF, ZR]) for (let k = 0; k < 4; k++) tube([[x(.43), .47 - k * .017, zz + .46 - k * .09], [x(.43), .34 - k * .017, zz], [x(.43), .47 - k * .017, zz - .46 + k * .09]], .008, M.iron, {bend: .3, cap: false});
    prism([[1.4, .6], [1.62, .6], [1.68, .55], [1.64, .49], [1.4, .49]], x(.4), x(.47), M.iron, {r: .035});
    cyl(.022, .022, .1, M.black, x(.435), .52, 1.645, 'x');
    box(.07, .12, 2.9, M.iron, x(.43), .55, -.02);
    box(.07, .16, .09, M.iron, x(.5), .55, -1.63); cyl(.016, .016, .08, M.black, x(.66), .66, -1.63, 'z');
    // rear lamps
    { const z = -1.625, y = sd > 0 ? 1.06 : .76; cyl(.042, .042, .04, M.black, x(.66), y, z, 'z'); add(new THREE.SphereGeometry(.032, 18, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2), M.red, x(.66), y, z - .02); torus(.037, .004, M.chrome, x(.66), y, z - .022); }
  }
  // bulkhead, scuttle and its vent flaps
  slab([[-.745, .66], [.745, .66], [.745, 1.2], [-.745, 1.2]], .43, .5, green, {r: .03});
  box(1.5, .025, .1, M.galv, 0, 1.208, .475);
  for (const x of [-.42, -.14, .14, .42]) box(.2, .045, .012, green, x, 1.15, .502, .005);
  // bonnet, with its raised centre and hinge line
  prism([[1.48, .98], [1.48, 1.09], [1.43, 1.125], [.52, 1.17], [.52, .98]], -.47, .47, green, {r: .04, bev: .035});
  tube([[-.475, 1.052, 1.46], [-.475, 1.052, .53]], .0045, M.dark); tube([[.475, 1.052, 1.46], [.475, 1.052, .53]], .0045, M.dark);
  for (const x of [-.3, .3]) box(.12, .014, .05, M.galv, x, 1.17, .55);
  // grille panel: green surround, dark radiator, woven wire, the two lamps set through it
  const gp = [[-.47, .62], [.47, .62], [.47, 1.0], [.38, 1.085], [-.38, 1.085], [-.47, 1.0]];
  slab(gp, 1.43, 1.475, green, {holes: [[[-.4, .68], [.4, .68], [.4, 1.0], [.35, 1.035], [-.35, 1.035], [-.4, 1.0]]], r: .03});
  slab([[-.42, .67], [.42, .67], [.42, 1.05], [-.42, 1.05]], 1.40, 1.42, M.dark);
  for (let k = 0; k < 16; k++) { const x = -.375 + k * .05; box(.006, .38, .006, M.alloy, x, .857, 1.488, .002); }
  for (let k = 0; k < 9; k++) { const y = .685 + k * .043; box(.80, .006, .006, M.alloy, 0, y, 1.493, .002); }
  tube([[-.405, .675, 1.49], [.405, .675, 1.49], [.405, 1.0, 1.49], [.352, 1.043, 1.49], [-.352, 1.043, 1.49], [-.405, 1.0, 1.49]], .012, M.alloy, {closed: true, bend: .03});
  for (const sd of [-1, 1]) { torus(.122, .014, M.galv, sd * .235, .875, 1.5); lamp(.1, sd * .235, .875, 1.515); }
  rivets([[-.44, .645, 1.477], [.44, .645, 1.477]], .11, .007, M.alloy, [0, 0, 1]);
  // badge on the near wing, number plate, bumper
  label(.27, .125, (g, w, h) => { g.fillStyle = '#0c0d0b'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 36); g.fill(); g.fillStyle = '#d9b62c'; g.font = '900 italic 82px Arial'; g.textAlign = 'center'; g.fillText('LAND —', w * .45, h * .42); g.fillText('— ROVER', w * .55, h * .84); }, -.625, .81, 1.505);
  const plateDraw = lines => (g, w, h) => { g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#cfcdc4'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#eeece4'; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = h / lines.length; g.font = `900 ${s * .72}px "Arial Narrow",Arial`; lines.forEach((t, i) => g.fillText(t, w / 2, s * (i + .52), w * .9)); };
  box(.44, .13, .014, M.black, 0, .665, 1.56); label(.43, .12, plateDraw(['VQH 902']), 0, .665, 1.569);
  box(1.66, .088, .06, M.galv, 0, .535, 1.68, .012);
  for (const x of [-.435, -.17, .17, .435]) cyl(.012, .012, .012, M.iron, x, .535, 1.714, 'z', 8);
  cyl(.03, .03, .8, M.iron, 0, .56, 1.52, 'x');
  // windscreen: two flat panes in a galvanised frame, wipers worked from the top rail
  for (const sd of [-1, 1]) { win([[0, 1.225, .495], [sd * .705, 1.225, .495], [sd * .705, 1.695, .455], [0, 1.695, .455]], {frame: M.galv, w: .033, t: .028, r: .025, inside: [0, 1.4, 0]});
    cyl(.016, .016, .035, M.black, sd * .36, 1.655, .49, 'z', 12); tube([[sd * .36, 1.655, .505], [sd * .22, 1.46, .525]], .006, M.black); tube([[sd * .275, 1.545, .525], [sd * .12, 1.37, .535]], .007, M.dark); }
  box(1.46, .04, .055, M.galv, 0, 1.71, .45);
  // the canvas tilt: cab roof, closed sides over the load bed, open at the back, wrinkled like real duck
  const sheet = (zs, y0, k = 1) => {
    const half = [[.768, y0], [.768, (y0 + 1.71) / 2], [.762, 1.71], [.735, 1.8], [.65, 1.87], [.42, 1.91], [0, 1.93]];
    const curve = new THREE.CatmullRomCurve3([...half.map(p => V(-p[0], p[1], 0)), ...half.slice(0, -1).reverse().map(p => V(p[0], p[1], 0))], false, 'catmullrom', .35);
    const pts = curve.getSpacedPoints(90), P = [], U = [], I = [], nz = zs.length;
    zs.forEach((z, j) => pts.forEach((p, i) => {
      const t = i / 90, side = Math.abs(p.x) > .7 && p.y < 1.72 ? 1 : .45, w = k * side * (.006 * Math.sin(z * 23 + t * 40) + .004 * Math.sin(z * 57 - t * 90) + (j % 6 === 3 ? -.006 : 0) + .004 * Math.sin(p.y * 31 + z * 9));
      P.push(p.x * (1 + w), p.y + w * (1 - side) * 1.5, z); U.push(t * 2, z); }));
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < 90; i++) { const a = j * 91 + i, b = a + 91; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); add(g, canvasM);
    return curve;
  };
  const range = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  sheet(range(.51, -.365, 16), 1.675, .7);
  const rear = sheet(range(-.365, -1.62, 26), 1.185);
  for (const z of [.515, -.365, -1.62]) tube(rear.getSpacedPoints(60).filter(p => z < -.3 || p.y > 1.68).map(p => [p.x * 1.003, p.y + .002, z]), .009, canvasM, {bend: .02});
  slab([[-.73, 1.705], [.73, 1.705], [.72, 1.8], [.62, 1.866], [.4, 1.906], [0, 1.924], [-.4, 1.906], [-.62, 1.866], [-.72, 1.8]], .492, .504, canvasM, {r: .02, bev: 0});
  for (const sd of [-1, 1]) {
    tube([[sd * .778, 1.215, -.38], [sd * .778, 1.215, -1.6]], .011, canvasM);
    for (let z = -.5; z > -1.6; z -= .27) { box(.012, .075, .03, M.trim, sd * .778, 1.2, z); torus(.012, .003, M.galv, sd * .787, 1.215, z, 'x', undefined, 16); }
    tube([[sd * .773, 1.7, -.38], [sd * .773, 1.68, -.9], [sd * .773, 1.2, -.96]], .0045, canvasM, {bend: .1});
    // the rear flaps, folded back against the corners, and their straps
    const f = [[sd * .74, 1.2, -1.625], [sd * .6, 1.2, -1.635], [sd * .645, 1.5, -1.64], [sd * .56, 1.8, -1.625], [sd * .73, 1.76, -1.625]];
    plate(f, .014, canvasM, {inside: [0, 1.5, 0], r: .05});
    for (const y of [1.38, 1.62]) box(.12, .025, .012, M.trim, sd * .685, y, -1.645);
  }
  { const roll = []; for (let i = 0; i <= 24; i++) { const x = -.66 + i * .055; roll.push([x, 1.795 + .085 * (1 - (x / .66) ** 2) + .005 * Math.sin(i * 2.1), -1.63]); }
    tube(roll, .042, canvasM, {bend: .03}); for (const x of [-.42, 0, .42]) torus(.047, .006, M.trim, x, 1.795 + .085 * (1 - (x / .66) ** 2), -1.63, 'x'); }
  // the hoops under the canvas
  for (const z of [-.42, -1.0, -1.57]) tube([[-.715, 1.18, z], [-.715, 1.75, z], [-.55, 1.86, z], [0, 1.9, z], [.55, 1.86, z], [.715, 1.75, z], [.715, 1.18, z]], .015, M.iron, {bend: .15});
  for (const sd of [-1, 1]) tube([[sd * .715, 1.7, -.42], [sd * .715, 1.7, -1.57]], .012, M.iron);
  // load bed: floor, front board, wheel boxes
  box(1.42, .03, 1.22, M.galv, 0, .75, -.99); box(1.42, .42, .035, inner, 0, .97, -.385);
  for (const sd of [-1, 1]) box(.24, .21, .66, inner, sd * .59, .87, ZR, .03);
  // tailgate with its lettering, hinges, pins and chains
  box(1.36, .43, .045, green, 0, .945, -1.605, .012); box(1.42, .035, .065, M.galv, 0, 1.17, -1.605);
  tube([[-.64, 1.13, -1.63], [.64, 1.13, -1.63], [.64, .77, -1.63], [-.64, .77, -1.63]], .0045, M.dark, {closed: true, bend: .02});
  for (const x of [-.3, .3]) { box(.05, .27, .016, green, x, .86, -1.634); cyl(.016, .016, .13, M.galv, x, .725, -1.636, 'x'); }
  for (const [x, t] of [[.36, 'LAND'], [-.12, 'ROVER']]) label(.36, .11, (g, w, h) => { g.fillStyle = '#d9b62c'; g.font = '900 104px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h * .46, w * .94); g.fillRect(w * .12, h * .87, w * .76, 9); }, x, 1.02, -1.631, {ry: PI});
  box(.27, .25, .014, M.black, -.5, .83, -1.648); label(.255, .235, plateDraw(['VQH', '902']), -.5, .83, -1.658, {ry: PI});
  for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) torus(.017, .0035, M.galv, sd * (.685 + .006 * Math.sin(k)), 1.13 - k * .028, -1.645 - .02 * Math.sin(k / 8 * PI), k % 2 ? 'x' : 'z', undefined, 12);
  slab([[-.52, .47], [.52, .47], [.56, .66], [-.56, .66]], -1.65, -1.6, inner, {holes: [-.36, -.18, .18, .36].map(x => [[x - .03, .535], [x + .03, .535], [x + .03, .59], [x - .03, .59]])});
  box(.22, .17, .025, M.iron, 0, .56, -1.665); cyl(.028, .028, .07, M.iron, 0, .56, -1.7, 'z'); torus(.032, .011, M.iron, 0, .56, -1.745, 'y');
  // under the body: engine, gearbox, axles with their differentials, prop shafts, exhaust, fuel tank
  box(.6, .25, .7, M.iron, 0, .7, 1.0, .06); box(.34, .22, .8, M.iron, 0, .54, .2, .08);
  for (const z of [ZF, ZR]) { cyl(.045, .045, 1.2, M.iron, 0, TR, z, 'x'); add(new THREE.SphereGeometry(.135, 24, 16), M.iron, .17, TR, z).scale.set(1, 1, .85); torus(.12, .012, M.black, .17, TR, z - Math.sign(z) * .06); tube([[.14, TR + .02, z - Math.sign(z) * .1], [0, .52, .2]], .03, M.iron); }
  tube([[.22, .5, .6], [.3, .44, -.3], [.3, .46, -1.2], [.5, .52, -1.35], [.5, .5, -1.72]], .03, M.iron, {bend: .15});
  cyl(.075, .075, .55, M.iron, .3, .45, -.5, 'z'); box(.4, .2, .5, M.black, -.5, .6, -.35, .03);
  // cabin: seats, dash with its dials, right-hand wheel, levers
  box(1.4, .03, .85, M.trim, 0, .7, .03);
  for (const x of [-.42, 0, .42]) { box(.36, .12, .36, seatM, x, .9, -.1, .05); box(.36, .34, .09, seatM, x, 1.13, -.3, .04).rotation.x = -.1; }
  box(1.36, .12, .07, inner, 0, 1.12, .39, .02);
  for (const x of [-.09, .07]) { add(new THREE.CircleGeometry(.055, 28), M.dark, x, 1.12, .352).rotation.y = PI; torus(.056, .006, M.chrome, x, 1.12, .351); }
  const helm = new THREE.Group(); { const w = helm; w.position.set(-.4, 1.235, .24); w.rotation.x = .4; K.root.add(w); torus(.205, .016, M.black, 0, 0, 0, 'z', w, 64); for (const a of [0, 1.571, 3.1416, 4.712]) box(.2, .016, .012, M.black, Math.cos(a) * .1, Math.sin(a) * .1, 0, .004, w).rotation.z = a; cyl(.045, .045, .03, M.black, 0, 0, 0, 'z', 24, w); cyl(.016, .016, .4, M.black, 0, 0, .2, 'z', 12, w); }
  for (const x of [-.12, .06]) { tube([[x, .72, .12], [x - .03, 1.05, .04]], .011, M.black); add(new THREE.SphereGeometry(.027, 16, 12), M.black, x - .03, 1.06, .04); }
  // wheels, and the spare lying on the bonnet in its clamp
  const w = wheel(M, K, green), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * WX, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  const sp = w.clone(); sp.position.set(0, 1.255, .955); sp.rotation.z = PI / 2; sp.rotateY(0); sp.scale.setScalar(.95); sp.rotation.x = .045; K.root.add(sp);
  cyl(.03, .03, .05, M.iron, 0, 1.372, .955, 'y');
  dust(K.root, M, {low: .38, high: 1.15});
  return {root: K.root, wheels, steer: helm, name: 'LAND ROVER SERIES I', sub: '80 inch · 1950', length: 3.4, height: 1.93, centre: .95,
    cockpit: {eye: [-.4, 1.62, -.05], look: [-.4, 1.4, 3], fov: 74}};
}
