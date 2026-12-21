// Land Rover Series I long-wheelbase pickup in Cheshire County Fire Brigade red, built from the owner's photo (preview stage):
// red cab with grey trim, olive canvas tilt over the load bed, spare on the bonnet, blue beacon, red wheels and the folding rack ahead of the bumper.
import * as THREE from 'three';
import {V, PI, phys, grain, makeKit, rnd} from './kit.js';
import {wheel} from './landrover.js';

const TR = .39, WX = .645, ZF = 1.016, ZR = -1.7, TAIL = -2.6, CAB = -.64;

export function build(M) {
  const K = makeKit(M), {add, box, cyl, torus, tube, plate, prism, slab, window: win, rivets, lamp, label} = K;
  const red = phys({color: 0xc4130c, roughness: .26, metalness: .08, clearcoat: 1, clearcoatRoughness: .08}),
    inner = phys({color: 0x8c1710, roughness: .6, metalness: .1}),
    grey = phys({color: 0xb7bab6, roughness: .42, metalness: .55, clearcoat: .4}),
    weave = grain('#d6cfae', ['rgba(240,235,205,.14)', 'rgba(45,45,25,.16)', 'rgba(110,105,70,.2)'], 5200, 3.2, {repeat: [3, 3]}),
    canvasM = phys({color: 0xbdb48c, map: weave, bumpMap: weave, bumpScale: .6, roughness: .94, envMapIntensity: .75}),
    seatM = phys({color: 0x171815, roughness: .6}), gold = '#e6c25a';
  const W = .775, range = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  for (const sd of [-1, 1]) {
    const x = v => sd * v;
    // front wing
    prism([[1.49, .63], [1.5, .98], [1.44, 1.045], [.52, 1.05], [.52, .66], [.6, .66], [.69, .87], [.8, .935], [1.22, .935], [1.33, .87], [1.43, .63]], x(.47), x(W), red, {r: .035, bev: .022});
    tube([[x(W), .65, .605], [x(W), .875, .695], [x(W), .94, .805], [x(W), .94, 1.22], [x(W), .875, 1.33], [x(W), .64, 1.425]], .014, red, {bend: .05});
    // bulkhead side, the deep cab door, and the narrow panel behind it
    prism([[.52, .62], [.52, 1.2], [.43, 1.2], [.43, .62]], x(.70), x(.755), red, {bev: .008});
    prism([[.42, .625], [.42, 1.218], [-.38, 1.218], [-.38, .625]], x(.715), x(.764), red, {r: .035, bev: .01});
    tube([[x(.765), 1.214, .428], [x(.765), .618, .428], [x(.765), .618, -.388], [x(.765), 1.214, -.388]], .0045, M.dark, {bend: .035});
    prism([[-.395, .62], [-.395, 1.72], [CAB, 1.72], [CAB, .62]], x(.70), x(.758), red, {r: .02, bev: .01});
    box(.012, 1.08, .036, grey, x(.763), 1.17, -.585, .005);
    box(.012, .028, .8, grey, x(.768), .995, .02, .005); box(.014, .036, .8, grey, x(.766), 1.222, .02, .006);
    // door window in its grey frame, with the sliding pane, the drip rail over it
    win([[x(.752), 1.235, .425], [x(.746), 1.7, .385], [x(.746), 1.7, -.37], [x(.752), 1.235, -.37]], {frame: grey, w: .048, t: .026, r: .05, inside: [0, 1.4, 0]});
    box(.012, .38, .022, grey, x(.748), 1.47, .0);
    tube([[x(.762), 1.725, .46], [x(.762), 1.728, CAB]], .011, grey);
    // external door hinges and handle
    for (const y of [1.12, .76]) { box(.014, .036, .17, grey, x(.774), y, .36); cyl(.017, .017, .065, grey, x(.777), y, .438, 'y'); }
    box(.05, .06, .05, M.black, x(.766), 1.07, -.3, .012); box(.016, .018, .09, grey, x(.795), 1.07, -.28);
    // the brigade lettering and the county crest
    const words = (lines, w, h, y) => label(w, h, (g, cw, ch) => { g.fillStyle = gold; g.strokeStyle = '#2a1405'; g.lineWidth = 3; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = ch / lines.length; g.font = `700 ${s * .8}px "Arial Narrow",Arial`; lines.forEach((t, i) => { g.strokeText(t, cw / 2, s * (i + .54), cw * .96); g.fillText(t, cw / 2, s * (i + .54), cw * .96); }); }, x(.7665), y, .0, {ry: sd * PI / 2, px: 768, metal: .4});
    words(['STALYBRIDGE'], .56, .092, 1.108); words(['CHESHIRE COUNTY', 'FIRE BRIGADE'], .62, .17, .725);
    label(.15, .17, (g, w, h) => { const shield = () => { g.beginPath(); g.moveTo(w * .24, h * .3); g.lineTo(w * .76, h * .3); g.quadraticCurveTo(w * .78, h * .74, w * .5, h * .9); g.quadraticCurveTo(w * .22, h * .74, w * .24, h * .3); g.closePath(); };
      g.fillStyle = '#d8b24a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * (.5 + s * .34), h * .55, w * .09, h * .3, s * .35, 0, 7); g.fill(); } g.beginPath(); g.ellipse(w / 2, h * .17, w * .2, h * .11, 0, 0, 7); g.fill(); g.fillRect(w * .14, h * .9, w * .72, h * .08);
      shield(); g.fillStyle = '#2c5ea8'; g.fill(); g.lineWidth = w * .045; g.strokeStyle = '#e8cf7a'; g.stroke(); g.fillStyle = '#e8e4d4'; g.fillRect(w * .46, h * .33, w * .08, h * .5); g.fillRect(w * .27, h * .46, w * .46, h * .09); g.fillStyle = '#b3180f'; g.beginPath(); g.arc(w / 2, h * .505, w * .07, 0, 7); g.fill(); }, x(.7665), .885, .0, {ry: sd * PI / 2, px: 384, metal: .35});
    // mirrors, wing side lamps, windscreen pillars and hinges
    box(.045, .53, .05, grey, x(.725), 1.455, .475).rotation.x = -.08;
    box(.05, .09, .03, grey, x(.73), 1.22, .515);
    tube([[x(.74), 1.34, .49], [x(.9), 1.37, .55], [x(.9), 1.47, .55]], .009, M.black);
    { const h = new THREE.Group(); h.position.set(x(.9), 1.53, .55); h.rotation.y = -sd * .2; K.root.add(h); cyl(.072, .045, .05, red, 0, 0, .01, 'z', 32, h); add(new THREE.CircleGeometry(.067, 32), M.chrome, 0, 0, -.017, h).rotation.y = PI; torus(.07, .006, M.chrome, 0, 0, -.016, 'z', h); }
    { const l = lamp(.04, x(.63), 1.1, .56); box(.07, .05, .07, red, x(.63), 1.065, .535); l.position.z = .575; }
    // load bed side with its rear arch, capping rail, cleats and rivets
    prism([[CAB - .015, .66], [CAB - .015, 1.19], [TAIL, 1.19], [TAIL, .68], [-2.17, .68], [-2.06, .87], [-1.93, .945], [-1.47, .945], [-1.34, .875], [-1.23, .66]], x(.70), x(.755), red, {r: .025, bev: .01});
    tube([[x(.76), .665, -1.225], [x(.765), .878, -1.332], [x(.765), .95, -1.47], [x(.765), .95, -1.93], [x(.765), .878, -2.065], [x(.76), .68, -2.178]], .013, red, {bend: .05});
    box(.075, .028, TAIL * -1 + CAB, red, x(.732), 1.2, (CAB + TAIL) / 2); box(.022, .52, .06, red, x(.758), .935, TAIL + .03);
    rivets([[x(.757), 1.14, CAB - .06], [x(.757), 1.14, TAIL + .07]], .085, .007, red, [sd, 0, 0]);
    rivets([[x(.757), 1.1, CAB - .04], [x(.757), .7, CAB - .04]], .08, .007, red, [sd, 0, 0]);
    rivets([[x(.722), 1.052, 1.42], [x(.722), 1.052, .56]], .11, .006, red, [0, 1, 0]);
    // sill, step, springs, chassis, dumb irons, rear lamps
    box(.1, .1, .98, M.iron, x(.66), .56, -.1); box(.2, .025, .42, M.black, x(.72), .47, .05);
    for (const zz of [ZF, ZR]) for (let k = 0; k < 4; k++) tube([[x(.43), .47 - k * .017, zz + .46 - k * .09], [x(.43), .34 - k * .017, zz], [x(.43), .47 - k * .017, zz - .46 + k * .09]], .008, M.iron, {bend: .3, cap: false});
    prism([[1.4, .6], [1.62, .6], [1.68, .55], [1.64, .49], [1.4, .49]], x(.4), x(.47), M.iron, {r: .035});
    box(.07, .12, 4.0, M.iron, x(.43), .55, -.55);
    box(.07, .16, .09, M.iron, x(.5), .55, TAIL - .02); cyl(.016, .016, .08, M.black, x(.66), .66, TAIL - .02, 'z');
    { const z = TAIL - .015; for (const [y, m] of [[1.07, M.red], [.93, M.amber]]) { cyl(.042, .042, .035, M.black, x(.66), y, z, 'z'); add(new THREE.SphereGeometry(.032, 18, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2), m, x(.66), y, z - .018); torus(.037, .004, M.chrome, x(.66), y, z - .019); } }
    // the rack ahead of the bumper: five bars a side on posts, braced back to the dumb irons
    const rx = x(.7);
    for (let k = 0; k < 5; k++) tube([[rx, 1.13 + k * .072, 1.55], [rx, 1.13 + k * .072, 2.24]], .0105, grey);
    for (const z of [1.55, 1.9, 2.24]) tube([[rx, 1.12, z], [rx, 1.43, z]], .0135, grey);
    tube([[rx, 1.12, 2.22], [x(.56), .9, 1.86], [x(.45), .57, 1.68]], .017, grey, {bend: .1}); tube([[rx, 1.12, 1.57], [x(.52), 1.02, 1.5]], .014, grey);
    box(.1, .12, .07, red, x(.64), .66, 1.7, .018); add(new THREE.SphereGeometry(.026, 16, 10), M.amber, x(.64), .745, 1.7);
  }
  for (let k = 0; k < 5; k++) tube([[-.7, 1.13 + k * .072, 2.24], [.7, 1.13 + k * .072, 2.24]], .0105, grey);
  for (const x of [-.35, 0, .35]) { tube([[x, 1.12, 2.24], [x, 1.43, 2.24]], .012, grey); tube([[x, 1.12, 1.6], [x, 1.12, 2.24]], .011, grey); }
  // bulkhead, scuttle, vents, bonnet
  slab([[-.745, .62], [.745, .62], [.745, 1.2], [-.745, 1.2]], .43, .5, red, {r: .03});
  box(1.5, .03, .1, red, 0, 1.208, .475);
  for (const x of [-.42, -.14, .14, .42]) box(.2, .045, .012, red, x, 1.15, .502, .005);
  prism([[1.48, .98], [1.48, 1.09], [1.43, 1.125], [.52, 1.17], [.52, .98]], -.47, .47, red, {r: .04, bev: .035});
  tube([[-.475, 1.052, 1.46], [-.475, 1.052, .53]], .0045, M.dark); tube([[.475, 1.052, 1.46], [.475, 1.052, .53]], .0045, M.dark);
  // grille panel: red surround, dark radiator, woven wire, the lamps set through it
  slab([[-.47, .62], [.47, .62], [.47, 1.0], [.38, 1.085], [-.38, 1.085], [-.47, 1.0]], 1.43, 1.475, red, {holes: [[[-.4, .68], [.4, .68], [.4, 1.0], [.35, 1.035], [-.35, 1.035], [-.4, 1.0]]], r: .03});
  slab([[-.42, .67], [.42, .67], [.42, 1.05], [-.42, 1.05]], 1.40, 1.42, M.dark);
  for (let k = 0; k < 16; k++) box(.006, .38, .006, M.alloy, -.375 + k * .05, .857, 1.488, .002);
  for (let k = 0; k < 9; k++) box(.80, .006, .006, M.alloy, 0, .685 + k * .043, 1.493, .002);
  tube([[-.405, .675, 1.49], [.405, .675, 1.49], [.405, 1.0, 1.49], [.352, 1.043, 1.49], [-.352, 1.043, 1.49], [-.405, 1.0, 1.49]], .012, M.chrome, {closed: true, bend: .03});
  for (const sd of [-1, 1]) { torus(.122, .014, M.chrome, sd * .235, .875, 1.5); lamp(.1, sd * .235, .875, 1.515); }
  label(.27, .125, (g, w, h) => { g.fillStyle = '#0c0d0b'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 36); g.fill(); g.fillStyle = '#d9b62c'; g.font = '900 italic 82px Arial'; g.textAlign = 'center'; g.fillText('LAND —', w * .45, h * .42); g.fillText('— ROVER', w * .55, h * .84); }, -.625, .81, 1.505);
  const plateDraw = lines => (g, w, h) => { g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#cfcdc4'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#eeece4'; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = h / lines.length; g.font = `900 ${s * .72}px "Arial Narrow",Arial`; lines.forEach((t, i) => g.fillText(t, w / 2, s * (i + .52), w * .9)); };
  box(.44, .13, .014, M.black, 0, .665, 1.722); label(.43, .12, plateDraw(['VQH 999']), 0, .665, 1.731);
  box(1.66, .095, .065, M.black, 0, .535, 1.68, .012);
  for (const x of [-.435, -.17, .17, .435]) cyl(.012, .012, .012, M.iron, x, .535, 1.718, 'z', 8);
  // a bell on the bumper, the brigade's warning
  const _f1 = K.mark();
  { const g = new THREE.LatheGeometry([[.001, .1], [.03, .095], [.055, .07], [.062, .02], [.082, -.02]].map(p => new THREE.Vector2(...p)), 36); add(g, M.chrome, .54, .8, 1.64); cyl(.012, .012, .09, M.black, .54, .9, 1.64); tube([[.54, .93, 1.64], [.54, .93, 1.52]], .012, M.black); }
  K.detach(_f1, 'bell');
  // windscreen
  for (const sd of [-1, 1]) { win([[0, 1.225, .495], [sd * .705, 1.225, .495], [sd * .705, 1.7, .455], [0, 1.7, .455]], {frame: grey, w: .034, t: .028, r: .025, inside: [0, 1.4, 0]});
    cyl(.016, .016, .035, M.black, sd * .36, 1.655, .49, 'z', 12); tube([[sd * .36, 1.655, .505], [sd * .22, 1.46, .525]], .006, M.black); tube([[sd * .275, 1.545, .525], [sd * .12, 1.37, .535]], .007, M.dark); }
  // cab roof: a domed red steel top, and the back wall with its window
  const skin = (zs, y0, top, m, w = 0) => {
    const h = top - 1.93, half = [[.768, y0], [.768, (y0 + 1.72) / 2], [.763, 1.72], [.738, 1.8 + h * .6], [.65, 1.868 + h], [.42, 1.91 + h], [0, top]];
    const c = new THREE.CatmullRomCurve3([...half.map(p => V(-p[0], p[1], 0)), ...half.slice(0, -1).reverse().map(p => V(p[0], p[1], 0))], false, 'catmullrom', .35), pts = c.getSpacedPoints(90), P = [], U = [], I = [];
    zs.forEach((z, j) => pts.forEach((p, i) => { const t = i / 90, side = Math.abs(p.x) > .7 && p.y < 1.72 ? 1 : .45, k = w * side * (.007 * Math.sin(z * 23 + t * 40) + .005 * Math.sin(z * 57 - t * 90) + (j % 7 === 3 ? -.007 : 0) + .004 * Math.sin(p.y * 31 + z * 9));
      P.push(p.x * (1 + k), p.y + k * (1 - side) * 1.5, z); U.push(t * 2, z); }));
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < 90; i++) { const a = j * 91 + i, b = a + 91; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); add(g, m);
    return c;
  };
  const roof = skin(range(.485, CAB, 12), 1.7, 1.9, red);
  for (const z of [.488, CAB]) tube(roof.getSpacedPoints(60).map(p => [p.x * 1.002, p.y, z]), .014, red, {bend: .02});
  const arch = [[-.74, 1.7], [-.73, 1.79], [-.63, 1.842], [-.41, 1.882], [0, 1.897]];
  slab([[-.745, .66], [.745, .66], [.745, 1.7], ...arch.slice(1).map(([x, y]) => [-x, y]), ...arch.slice(1, -1).reverse(), [-.745, 1.7]], CAB, CAB + .03, red, {holes: [[[-.45, 1.33], [.45, 1.33], [.45, 1.62], [-.45, 1.62]]], r: .015, hr: .06, bev: .004});
  slab([[-.45, 1.33], [.45, 1.33], [.45, 1.62], [-.45, 1.62]], CAB + .012, CAB + .016, M.glass, {bev: 0, r: .06});
  // blue beacon on the roof
  const _f2 = K.mark();
  cyl(.075, .085, .035, M.chrome, .43, 1.9, .27); { const blue = phys({color: 0x1450d8, roughness: .08, clearcoat: 1, transparent: true, opacity: .88, emissive: 0x0a2c9a, emissiveIntensity: .7}); cyl(.058, .062, .08, blue, .43, 1.955, .27); add(new THREE.SphereGeometry(.058, 24, 12, 0, PI * 2, 0, PI / 2), blue, .43, 1.995, .27); torus(.062, .005, M.chrome, .43, 1.918, .27, 'y'); }
  K.detach(_f2, 'beacon');
  // the olive canvas tilt over the load bed, closed at the back, laced down along the sides
  const tilt = skin(range(CAB - .02, TAIL + .02, 40), 1.205, 1.965, canvasM, 1);
  for (const z of [CAB - .02, TAIL + .02]) tube(tilt.getSpacedPoints(60).map(p => [p.x * 1.004, p.y + .002, z]), .011, canvasM, {bend: .02});
  slab([[-.755, 1.205], [.755, 1.205], [.755, 1.72], [.72, 1.83], [.62, 1.897], [.4, 1.938], [0, 1.955], [-.4, 1.938], [-.62, 1.897], [-.72, 1.83], [-.755, 1.72]], TAIL + .02, TAIL + .034, canvasM, {r: .02, bev: 0});
  for (const sd of [-1, 1]) {
    tube([[sd * .778, 1.25, CAB - .04], [sd * .778, 1.25, TAIL + .04]], .007, canvasM);
    for (let z = CAB - .14; z > TAIL + .1; z -= .23) { box(.012, .1, .022, M.trim, sd * .78, 1.225, z); torus(.013, .0035, M.galv, sd * .789, 1.255, z, 'x', undefined, 16); }
    tube([[sd * .776, 1.8, CAB - .12], [sd * .778, 1.55, -.9], [sd * .778, 1.28, -.93]], .006, canvasM, {bend: .12});
    tube([[sd * .773, 1.74, -1.0], [sd * .776, 1.76, -1.7], [sd * .773, 1.73, -2.5]], .0045, canvasM, {bend: .2});
    for (const y of [1.45, 1.66]) torus(.014, .004, M.galv, sd * .779, y, -.9, 'x', undefined, 16);
    for (const x of [.3, .66]) { box(.035, .62, .012, M.trim, sd * x, 1.5, TAIL + .012); box(.05, .035, .018, M.galv, sd * x, 1.24, TAIL + .008); }
  }
  // load bed floor and wheel boxes, tailgate with hinges and chains
  box(1.42, .03, -TAIL + CAB, inner, 0, .75, (CAB + TAIL) / 2);
  for (const sd of [-1, 1]) box(.24, .21, .78, inner, sd * .59, .87, ZR, .03);
  box(1.36, .44, .045, red, 0, .955, TAIL + .015, .012); box(1.42, .035, .065, red, 0, 1.19, TAIL + .015);
  tube([[-.64, 1.14, TAIL - .01], [.64, 1.14, TAIL - .01], [.64, .775, TAIL - .01], [-.64, .775, TAIL - .01]], .0045, M.dark, {closed: true, bend: .02});
  for (const x of [-.3, .3]) { box(.05, .27, .016, red, x, .87, TAIL - .014); cyl(.016, .016, .13, grey, x, .735, TAIL - .016, 'x'); }
  box(.27, .25, .014, M.black, -.46, .88, TAIL - .02); label(.255, .235, plateDraw(['VQH', '999']), -.46, .88, TAIL - .03, {ry: PI});
  for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) torus(.017, .0035, M.galv, sd * (.685 + .006 * Math.sin(k)), 1.14 - k * .028, TAIL - .025 - .02 * Math.sin(k / 8 * PI), k % 2 ? 'x' : 'z', undefined, 12);
  box(1.4, .09, .06, M.iron, 0, .57, TAIL - .02); box(.22, .17, .025, M.iron, 0, .56, TAIL - .065); torus(.032, .011, M.iron, 0, .56, TAIL - .13, 'y');
  // underneath
  box(.6, .25, .7, M.iron, 0, .7, 1.0, .06); box(.34, .22, .8, M.iron, 0, .54, .2, .08);
  for (const z of [ZF, ZR]) { cyl(.045, .045, 1.2, M.iron, 0, TR, z, 'x'); add(new THREE.SphereGeometry(.135, 24, 16), M.iron, .17, TR, z).scale.set(1, 1, .85); tube([[.14, TR + .02, z - Math.sign(z) * .1], [0, .52, z > 0 ? .2 : -.3]], .03, M.iron); }
  tube([[.22, .5, .6], [.3, .44, -.6], [.3, .46, -1.9], [.5, .52, -2.1], [.5, .5, TAIL - .09]], .03, M.iron, {bend: .15});
  cyl(.075, .075, .6, M.iron, .3, .45, -.8, 'z'); box(.2, .24, .56, M.black, -.62, .54, -.55, .03); box(.2, .24, .45, M.black, .62, .54, -.05, .03);
  // cab: seats, dash and its dials, right-hand wheel, levers
  box(1.4, .03, 1.05, M.trim, 0, .66, -.1);
  for (const x of [-.42, 0, .42]) { box(.36, .12, .38, seatM, x, .9, -.28, .05); box(.36, .38, .09, seatM, x, 1.15, -.52, .04).rotation.x = -.1; }
  box(1.36, .13, .07, inner, 0, 1.12, .39, .02);
  for (const x of [-.09, .07]) { add(new THREE.CircleGeometry(.055, 28), M.dark, x, 1.12, .352).rotation.y = PI; torus(.056, .006, M.chrome, x, 1.12, .351); }
  const steer = new THREE.Group(); { const w = steer; w.position.set(-.4, 1.25, .17); w.rotation.x = .4; K.root.add(w); torus(.205, .016, M.black, 0, 0, 0, 'z', w, 64); for (const a of [0, 1.571, 3.1416, 4.712]) box(.2, .016, .012, M.black, Math.cos(a) * .1, Math.sin(a) * .1, 0, .004, w).rotation.z = a; cyl(.045, .045, .03, M.black, 0, 0, 0, 'z', 24, w); cyl(.016, .016, .4, M.black, 0, 0, .2, 'z', 12, w); }
  for (const x of [-.12, .06]) { tube([[x, .72, .08], [x - .03, 1.05, 0]], .011, M.black); add(new THREE.SphereGeometry(.027, 16, 12), M.black, x - .03, 1.06, 0); }
  // red wheels, and the spare lying on the bonnet
  const w = wheel(M, K, red);
  const wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * WX, TR, z); if (sd < 0) c.rotation.y = PI; K.root.add(c); wheels.push({node:c,of:w,front:z===ZF,r:TR}); }
  const _f3 = K.mark();
  const sp = w.clone(); sp.position.set(0, 1.255, .955); sp.rotation.set(.045, 0, PI / 2); sp.scale.setScalar(.95); K.root.add(sp);
  cyl(.03, .03, .05, M.iron, 0, 1.372, .955, 'y');
  K.detach(_f3, 'spare wheel');
  // Local body and wheel pivots must share the same origin when baked into the driving rig.
  return {root: K.root, wheels, steer, cockpit:{eye:[-.40,1.55,-.27],look:[-.40,1.32,2],fov:70}, name: 'LAND ROVER SERIES I · FIRE BRIGADE', sub: 'long wheelbase pickup · from your photo', length: 4.9, height: 2.05, centre: .98};
}
