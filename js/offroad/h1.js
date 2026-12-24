// Hummer H1 wagon, lifted: pale sand-silver metallic, black brush guard and roof frame with light bars, mud tyres on black bead-ring wheels.
import * as THREE from 'three';
import {V, V2, PI, phys, grain, makeKit, tyreParts, rnd, DETAIL, dust} from './kit.js';

const TR = .535, WX = .985, ZF = 1.62, ZR = -1.68;

function wheel(M, K) {
  const g = new THREE.Group(); g.userData.wheel = 1;
  const T = tyreParts([[-.12, .3], [-.165, .33], [-.186, .39], [-.178, .45], [-.155, .485], [-.1, .497], [0, .5], [.1, .497], [.155, .485], [.178, .45], [.186, .39], [.165, .33], [.12, .3]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lugs = [], N = 22, d = PI * 2 / N;
  for (let i = 0; i < N; i++) {
    const a = i * d, long = i % 2;
    for (const f of [0, 1]) {                                   // the two halves of the tread, half a pitch apart
      const S = s => f ? 1 - s : s, o = a + f * d * .5;
      const q = (pts, h, opt) => lugs.push(T.block((f ? [pts[1], pts[0], pts[3], pts[2]] : pts).map(([u, s]) => [o + u * d, S(s)]), h, opt));
      q([[.04, long ? .205 : .235], [.62, long ? .205 : .235], [.7, .292], [.1, .292]], .02, {nu: 3, nv: 3});     // side biters
      q([[.05, .303], [.7, .303], [.74, .39], [.12, .39]], .034, {nu: 3, nv: 3});                                  // shoulder block
      q([[.3, .405], [.8, .405], [1.02, .47], [.55, .47]], .031, {nu: 3, nv: 3});                                   // inner row
      q([[.62, .474], [1.06, .474], [.86, .497], [.42, .497]], .029, {nu: 3, nv: 2});                               // centre row, kicked back
      lugs.push(T.block([[o + d * .76, S(.21)], [o + d * .93, S(.21)], [o + d * .95, S(.27)], [o + d * .8, S(.27)]], .008, {nu: 2, nv: 2}));
    }
  }
  K.add(T.merge(lugs), M.rubber, 0, 0, 0, g);
  const gloss = phys({color: 0x0b0b0c, metalness: .7, roughness: .22, clearcoat: .8}), machined = phys({color: 0x9a9c9a, metalness: 1, roughness: .28});
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.31, -.14], [.275, -.12], [.265, -.02], [.255, .02], [.235, .035]], gloss);
  lathe([[.312, .118], [.322, .135], [.31, .152], [.275, .156], [.262, .14], [.258, .12], [.24, .09], [.228, .05]], gloss);
  lathe([[.23, .02], [.001, .0]], M.dark);
  K.torus(.318, .004, machined, .15, 0, 0, 'x', g, 72);
  for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; K.cyl(.0095, .0095, .018, M.chrome, .16, Math.cos(a) * .293, Math.sin(a) * .293, 'x', 8, g); }
  // eight twin-rib spokes dishing in to the hub
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Group(); s.rotation.x = i / 8 * PI * 2; g.add(s);
    K.prism([[-.036, .08], [-.062, .245], [.062, .245], [.036, .08]], .045, .082, gloss, {r: .008, bev: .012, par: s, holes: [[[-.008, .13], [-.017, .215], [.017, .215], [.008, .13]]], hr: .006});
    K.cyl(.008, .008, .012, machined, .088, .108, 0, 'x', 8, s);
  }
  lathe([[.112, .02], [.108, .092], [.092, .1], [.07, .1], [.064, .135], [.045, .148], [.001, .15]], gloss);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2; K.cyl(.012, .012, .024, M.chrome, .106, Math.cos(a) * .088, Math.sin(a) * .088, 'x', 6, g); }
  K.torus(.048, .004, machined, .148, 0, 0, 'x', g);
  return g;
}

// game paints (Dylan's desk): the preview's sand-silver stays the default
const PAINTS = {sand: [0xc9c8b4, .74], green: [0x3b4630, .5], black: [0x111214, .6], white: [0xe6e4dc, .5], orange: [0xc8561e, .55]};
export function build(M, {paint: pk = 'sand'} = {}) {
  const K = makeKit(M), {add, box: rawBox, cyl: rawCyl, torus: rawTorus, tube: rawTube, plate, prism, slab, window: win, rivets, lamp, label, inset} = K;
  const economical=(f,args,cond)=>{const prev=DETAIL.low;if(cond)DETAIL.low=true;try{return f(...args);}finally{DETAIL.low=prev;}};
  const box=(...a)=>economical(rawBox,a,Math.min(a[0],a[1],a[2])<=.18||(a[7]??.008)<=.02);
  const cyl=(...a)=>economical(rawCyl,a,Math.max(a[0],a[1])<.08);
  const torus=(...a)=>economical(rawTorus,a,a[0]<.1);
  const tube=(...a)=>economical(rawTube,a,a[1]<=.042);
  const [pc, pm] = PAINTS[pk] || PAINTS.sand;
  const paint = phys({color: pc, metalness: pm, roughness: .32, clearcoat: 1, clearcoatRoughness: .07}),
    roofM = phys({color: 0x62655f, metalness: .45, roughness: .45, clearcoat: .6}),
    seatM = phys({color: 0x2a2724, roughness: .6}),
    guard = phys({color: 0x0a0a0b, roughness: .36, metalness: .55, clearcoat: .5});
  const bar = (pts, r = .036, o) => tube(pts, r, guard, {bend: .09, ...o});
  const lightbar = (len, x, y, z, n) => { box(len, .095, .085, M.black, x, y, z, .018); for (let k = 0; k < n; k++) for (const dy of [-.019, .019]) { const px = x - len / 2 + len * (k + .5) / n; add(new THREE.CircleGeometry(Math.min(.017, len / n * .42), 14), M.lens, px, y + dy, z + .0445); }
    box(len - .02, .068, .004, M.glass, x, y, z + .05, .002); for (const s of [-1, 1]) cyl(.022, .022, .03, M.black, x + s * (len / 2 + .012), y, z, 'x', 16); for (let k = -3; k <= 3; k++) box(.012, .105, .05, M.black, x + k * len / 8, y, z - .03, .003); };

  const X = (y) => 1.07 - Math.max(0, y - 1.55) * .15;        // the lean of the cab sides
  for (const sd of [-1, 1]) {
    const x = v => sd * v, P = (z, y, o = 0) => [sd * (X(y) + o), y, z];
    // the deep body side with its squared wheel arches
    prism([[2.13, .98], [2.15, 1.32], [2.07, 1.385], [.8, 1.5], [.76, 1.56], [-2.37, 1.56], [-2.4, 1.5], [-2.4, 1.0], [-2.33, .98], [-2.13, 1.19], [-1.24, 1.19], [-.98, .74], [.93, .74], [1.19, 1.19], [2.02, 1.19]], x(.76), x(1.07), paint, {r: .045, bev: .028});
    // The lifted tyres extend past the flat body. Form a real tapered fender return over their measured width, not a floating tube.
    for(const a of [[[2.13,.98],[2.02,1.19],[1.19,1.19],[.93,.74]],[[-.98,.74],[-1.24,1.19],[-2.13,1.19],[-2.33,.98]]]){const outer=a.map(([z,y],i)=>[z+(i===0?.04:i===3?-.04:0),y+(i===1||i===2?.075:.012)]);prism([...a,...outer.reverse()],x(1.065),x(1.205),paint,{r:.012,bev:.012});tube(a.map(([z,y])=>[x(1.195),y+.005,z]),.009,guard,{bend:.03});}
    box(.5, .3, 1.0, M.dark, x(.6), 1.0, ZF); box(.5, .3, 1.0, M.dark, x(.6), 1.0, ZR);
    // glazed upper side: three windows in one pressed panel
    const wins = [[[.62, 1.65], [.485, 2.045], [-.27, 2.045], [-.27, 1.65]], [[-.43, 1.65], [-.43, 2.045], [-1.2, 2.045], [-1.2, 1.65]], [[-1.4, 1.66], [-1.4, 2.03], [-2.2, 2.03], [-2.22, 1.66]]].map(w => w.map(([z, y]) => P(z, y)));
    plate([P(.8, 1.55), P(.615, 2.13), P(-2.34, 2.13), P(-2.37, 1.55)], .06, paint, {holes: wins, r: .03, hr: .06, bev: .012, inside: [0, 1.8, -.8]});
    wins.forEach((w, i) => { win(w.map(p => [p[0], p[1], p[2]]), {w: .028, t: .02, out: .006, r: .06, inside: [0, 1.8, -.8], frame: M.trim}); if (i === 2) tube([P(-1.8, 1.665, .008), P(-1.8, 2.025, .008)], .011, M.black); });
    // doors: shut lines, pressed lower panels, strap hinges, paddle handles, rivets
    for (const [z0, z1, bottom] of [[.72, -.34, .8], [-.36, -1.28, .8]]) {
      tube([P(z0 - .15, 2.095, .004), P(z0, 1.555, .004), [x(1.073), 1.5, z0], [x(1.073), z0 > 0 ? bottom : bottom, z0], [x(1.073), bottom, z1 > -1 ? z1 : -1.02], [x(1.073), 1.2, z1 > -1 ? z1 : -1.26], P(z1, 1.555, .004), P(z1, 2.095, .004)], .005, M.dark, {bend: .06});
      const a = z0 - .13, b = z1 > -1 ? z1 + .1 : -.99;
      tube([[x(1.075), 1.36, a], [x(1.075), .9, a], [x(1.075), .9, b], [x(1.075), 1.22, b - (z1 > -1 ? 0 : .14)], [x(1.075), 1.36, b - (z1 > -1 ? 0 : .14)]], .014, paint, {bend: .08, closed: true});
      for (const y of [1.44, .98]) { box(.022, .05, .17, paint, x(1.085), y, z0 - .06); cyl(.022, .022, .1, M.alloy, x(1.09), y, z0 + .025, 'y', 14); }
      box(.014, .075, .2, M.dark, x(1.073), 1.47, z1 + .17); box(.028, .028, .14, M.black, x(1.088), 1.485, z1 + .17);
    }
    rivets([[x(1.071), 1.535, -2.33], [x(1.071), 1.535, -1.3]], .13, .008, paint, [sd, 0, 0]);
    rivets([[x(1.071), .775, .86], [x(1.071), .775, -.9]], .16, .009, M.alloy, [sd, 0, 0]);
    // sill, rock slider step
    box(.2, .13, 1.86, paint, x(.97), .7, -.03, .02);
    tube([[x(.9), .6, .86], [x(1.16), .58, .74], [x(1.16), .58, -.84], [x(.9), .6, -.96]], .042, guard, {bend: .1});
    for (const z of [.5, -.2, -.65]) tube([[x(.8), .66, z], [x(1.14), .59, z]], .022, guard);
    box(.09, .014, 1.35, M.iron, x(1.15), .623, -.05);
    // side lamps, badge, fuel flap, vent on the front wing
    box(.016, .045, .075, M.amber, x(1.073), 1.28, 2.0); box(.016, .045, .075, M.red, x(1.073), 1.3, -2.31);
    label(.2, .055, (g, w, h) => { g.fillStyle = '#20211e'; g.font = '900 italic 96px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HUMMER', w / 2, h / 2, w * .96); }, x(1.074), 1.31, .98, {ry: sd * PI / 2});
    if (sd > 0) { torus(.065, .008, M.black, 1.074, 1.36, -1.52, 'x'); cyl(.058, .058, .016, M.alloy, 1.07, 1.36, -1.52, 'x'); }
    // mirrors: big black housings on tube arms
    bar([[x(1.07), 1.5, .72], [x(1.31), 1.58, .76], [x(1.31), 1.9, .72], [x(1.0), 1.96, .65]], .017);
    box(.19, .33, .1, M.black, x(1.34), 1.74, .76, .035); box(.16, .27, .006, M.chrome, x(1.34), 1.745, .707, .003);
    // rear lamps and corner posts
    box(.12, .3, .03, M.black, x(.92), 1.28, -2.425, .012); box(.085, .13, .02, M.red, x(.92), 1.345, -2.44, .008); box(.085, .06, .02, M.amber, x(.92), 1.235, -2.44, .008); box(.085, .045, .02, M.lens, x(.92), 1.17, -2.44, .008);

    // the face: recessed headlamp, amber marker on the wing corner, strip lamps
    box(.3, .235, .03, paint, x(.67), 1.14, 2.14, .02); box(.255, .19, .01, M.dark, x(.67), 1.14, 2.158);
    torus(.088, .012, M.black, x(.66), 1.14, 2.19); const l = lamp(.074, x(.66), 1.14, 2.19, {bezel: M.black});
    torus(.05, .005, M.lens, x(.66), 1.14, 2.222);
    box(.19, .105, .055, M.chrome, x(.915), 1.255, 2.14, .03); box(.155, .078, .04, M.amber, x(.915), 1.255, 2.162, .028);
    lightbar(.24, x(.8), .955, 2.185, 6);
    // brush guard: hoops around each lamp, uprights, side returns to the wings
    bar([[x(.52), .78, 2.36], [x(.52), 1.4, 2.36], [x(.99), 1.4, 2.35], [x(1.09), 1.32, 2.23], [x(1.09), .86, 2.23], [x(.99), .78, 2.35], [x(.5), .78, 2.36]]);
    bar([[x(1.07), 1.34, 2.24], [x(1.12), 1.34, 1.99], [x(1.06), 1.32, 1.92]], .028); bar([[x(1.07), .87, 2.24], [x(1.04), .86, 2.0]], .028);
    bar([[x(.52), 1.05, 2.36], [x(1.09), 1.05, 2.26]], .024);
    bar([[x(.2), .74, 2.37], [x(.2), 1.36, 2.37]], .03);
    for (const y of [1.4, .86]) bar([[x(.52), y, 2.35], [x(.5), y, 2.14]], .026);
    // recovery shackles on their tabs, coil springs, dampers, arms
    box(.075, .12, .09, guard, x(.38), .73, 2.28, .015); torus(.062, .018, M.alloy, x(.38), .645, 2.33, 'z', undefined, 32); cyl(.016, .016, .13, M.chrome, x(.38), .705, 2.33, 'x', 12);
    for (const z of [ZF, ZR]) {
      const coil = []; for (let i = 0; i <= 140; i++) { const t = i / 140, a = t * PI * 14; coil.push(V(x(.62) + Math.cos(a) * .075, .53 + t * .43, z + Math.sin(a) * .075)); }
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 168, .015, 8), M.black);
      cyl(.028, .028, .44, M.chrome, x(.62), .75, z, 'y', 14);
      for (const dz of [-.22, .22]) { tube([[x(.34), .6, z + dz * 1.4], [x(.76), TR - .09, z + dz * .15]], .032, M.black); tube([[x(.34), .84, z + dz], [x(.76), TR + .12, z]], .022, M.black); }
      cyl(.04, .04, .45, M.iron, x(.58), TR, z, 'x'); cyl(.13, .13, .1, M.iron, x(.78), TR, z, 'x');
    }
    box(.13, .2, 4.1, M.iron, x(.46), .74, -.1);
    // windscreen pillar frame in black tube, running up from the wing to the roof rack
    bar([[x(1.09), 1.42, .92], [x(1.07), 1.62, .86], [x(.99), 2.25, .66], [x(.8), 2.3, .62]], .03);
    bar([[x(.99), 2.25, .66], [x(.975), 2.265, -.2], [x(.93), 2.19, -.35]], .024);
    bar([[x(.86), 2.18, .58], [x(.86), 2.29, .63]], .018);
    // roof drip rail
    tube([[x(.993), 2.13, .6], [x(.993), 2.13, -2.34]], .014, M.black);
  }
  // inner body between the wings, floor and firewall
  slab([[-.77, .86], [.77, .86], [.77, 1.3], [-.77, 1.3]], 1.0, 2.1, paint, {r: .05});
  box(1.9, .1, 3.1, M.dark, 0, .8, -.8);
  // bonnet: broad, sloping, with the central black louvre panel and rubber catches
  prism([[2.13, 1.25], [2.14, 1.35], [2.07, 1.41], [.78, 1.555], [.78, 1.25]], -.8, .8, paint, {r: .05, bev: .03});
  const slope = Math.atan2(.145, 1.29), hy = z => 1.41 + (2.07 - z) * .1124;
  { const g = new THREE.Group(); g.position.set(0, hy(1.33), 1.33); g.rotation.x = slope; K.root.add(g);
    box(.84, .03, .76, M.black, 0, .006, 0, .012, g); box(.76, .008, .68, M.dark, 0, .022, 0, .003, g);
    for (let k = 0; k < 11; k++) box(.72, .014, .026, M.black, 0, .028, -.3 + k * .06, .005, g).rotation.x = -.3;
    for (const x of [-.18, .18]) box(.02, .022, .69, M.black, x, .03, 0, .006, g); }
  for (const sd of [-1, 1]) { tube([[sd * .805, hy(2.07), 2.07], [sd * .805, hy(.8), .8]], .004, M.dark);
    tube([[sd * .52, hy(2.0) + .004, 2.0], [sd * .5, hy(.9) + .004, .9]], .017, paint);
    box(.06, .03, .13, M.black, sd * .84, hy(1.93) - .03, 1.93); cyl(.025, .025, .03, M.black, sd * .72, hy(.92) + .015, .92);
    bar([[sd * .62, hy(1.8), 1.8], [sd * .62, hy(1.76) + .05, 1.76], [sd * .62, hy(1.62) + .05, 1.62], [sd * .62, hy(1.58), 1.58]], .012); }
  // nose: slotted grille panel, light bar across it, plate
  { const holes = []; for (let k = -3; k <= 3; k++) { const x = k * .125; holes.push([[x - .042, .99], [x + .042, .99], [x + .042, 1.255], [x - .042, 1.255]]); }
    slab([[-.51, .94], [.51, .94], [.51, 1.31], [-.51, 1.31]], 2.115, 2.165, paint, {holes, r: .025, hr: .035});
    slab([[-.48, .96], [.48, .96], [.48, 1.29], [-.48, 1.29]], 2.095, 2.11, M.dark);
    for (let k = 0; k < 7; k++) box(.84, .008, .008, M.iron, 0, 1.0 + k * .041, 2.115, .003); }
  for (const y of [1.4, .78]) bar([[-.54, y, 2.36], [.54, y, 2.36]], .036, {cap: false});
  bar([[-.52, 1.285, 2.38], [.52, 1.285, 2.38]], .02, {cap: false});
  lightbar(.78, 0, 1.13, 2.4, 14);
  box(.33, .175, .012, M.alloy, 0, .91, 2.405);
  label(.32, .165, (g, w, h) => { g.fillStyle = '#dfe6e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d5a4a'; g.font = '700 44px Arial'; g.textAlign = 'center'; g.fillText('CALIFORNIA', w / 2, 52); g.fillStyle = '#16241f'; g.font = '900 120px "Arial Narrow",Arial'; g.fillText('VQH·641', w / 2, 200, w * .92); }, 0, .91, 2.413);
  box(2.04, .17, .17, guard, 0, .79, 2.21, .04);
  slab([[-.62, .55], [.62, .55], [.72, .73], [-.72, .73]], 2.12, 2.17, M.iron, {holes: [-.2, 0, .2].map(x => [[x - .055, .59], [x + .055, .59], [x + .055, .67], [x - .055, .67]])});
  prism([[2.15, .56], [2.17, .59], [1.7, .72], [1.68, .69]], -.55, .55, M.alloy, {r: .01, bev: .006});
  // windscreen: two near-upright panes in a painted frame, wipers hung from the top
  { const sc = [[-1.07, 1.555, .8], [1.07, 1.555, .8], [.985, 2.125, .618], [-.985, 2.125, .618]];
    const hole = sd => [[sd * .06, 1.625, .778], [sd * .96, 1.625, .778], [sd * .895, 2.065, .637], [sd * .06, 2.065, .637]];
    plate(sc, .07, paint, {holes: [hole(1), hole(-1)], r: .03, hr: .055, bev: .014, inside: [0, 1.7, -.5]});
    for (const sd of [-1, 1]) { win(hole(sd), {w: .026, t: .018, out: .008, r: .055, inside: [0, 1.7, -.5], frame: M.black});
      tube([[sd * .42, 2.085, .648], [sd * .42, 2.07, .668], [sd * .6, 1.86, .735]], .009, M.black); tube([[sd * .49, 1.98, .704], [sd * .7, 1.74, .778]], .011, M.dark); cyl(.022, .022, .03, M.black, sd * .42, 2.085, .652, 'z', 12); } }
  box(1.7, .035, .1, M.black, 0, 1.565, .83, .012);
  // roof and its front frame: two light bars and the three amber markers
  slab([[-.995, 2.115], [.995, 2.115], [.97, 2.17], [.82, 2.2], [-.82, 2.2], [-.97, 2.17]], -2.36, .63, roofM, {r: .04, bev: .025});
  for (const x of [-.62, -.31, 0, .31, .62]) tube([[x, 2.203, .35], [x, 2.203, -2.15]], .013, roofM);
  bar([[-.82, 2.3, .62], [.82, 2.3, .62]], .028, {cap: false});
  for (const sd of [-1, 1]) lightbar(.62, sd * .5, 2.235, .7, 11);
  for (const x of [-.11, 0, .11]) { box(.07, .04, .06, M.black, x, 2.215, .68); box(.055, .028, .02, M.amber, x, 2.217, .715, .008); }
  tube([[-.7, 2.2, -1.9], [-.72, 2.85, -2.0]], .005, M.black); cyl(.022, .028, .05, M.black, -.7, 2.22, -1.9);
  // tail: wall, back windows, door lines, spare wheel on its swing carrier, bumper and hitch
  { const wl = [[-1.07, .86, -2.38], [1.07, .86, -2.38], [1.07, 1.56, -2.38], [.985, 2.14, -2.35], [-.985, 2.14, -2.35], [-1.07, 1.56, -2.38]],
      hs = [-1, 1].map(s => [[s * .06, 1.66, -2.377], [s * .9, 1.66, -2.377], [s * .86, 2.03, -2.358], [s * .06, 2.03, -2.358]]);
    plate(wl, .06, paint, {holes: hs, r: .03, hr: .06, bev: .012, inside: [0, 1.5, -1]});
    for (const h of hs) win(h, {w: .028, t: .018, out: .008, r: .055, inside: [0, 1.5, -1], frame: M.trim});
    tube([[-.84, 1.55, -2.384], [.84, 1.55, -2.384], [.84, .95, -2.384], [-.84, .95, -2.384]], .0055, M.dark, {closed: true, bend: .07});
    tube([[0, 1.55, -2.384], [0, .95, -2.384]], .0055, M.dark); box(.15, .04, .035, M.black, -.13, 1.38, -2.4); }
  box(2.08, .19, .2, guard, 0, .76, -2.38, .045);
  for (const sd of [-1, 1]) { box(.4, .016, .17, M.alloy, sd * .72, .862, -2.4); torus(.055, .016, M.alloy, sd * .55, .65, -2.47, 'z'); }
  box(.14, .13, .2, M.iron, 0, .66, -2.46); box(.065, .065, .08, M.dark, 0, .66, -2.56);
  // cabin
  box(.5, .42, 2.0, seatM, 0, 1.02, -.35, .08);
  for (const x of [-.65, .65]) for (const z of [-.02, -.93]) { box(.46, .15, .46, seatM, x, 1.2, z, .06); box(.46, .56, .13, seatM, x, 1.5, z - .27, .06).rotation.x = -.12; box(.22, .15, .09, seatM, x, 1.87, z - .32, .04); }
  box(1.9, .17, .22, M.trim, 0, 1.5, .62, .05);
  const helm = new THREE.Group(); { const w = helm; w.position.set(.62, 1.62, .42); w.rotation.x = .38; K.root.add(w); torus(.2, .022, M.trim, 0, 0, 0, 'z', w, 48); for (const a of [.5, 2.64, 4.71]) box(.2, .035, .015, M.trim, Math.cos(a) * .1, Math.sin(a) * .1, 0, .006, w).rotation.z = a; cyl(.065, .065, .04, M.trim, 0, 0, 0, 'z', 24, w); }
  // under the belly: engine sump, transfer case, differentials, shafts, exhaust
  box(.66, .34, .8, M.iron, 0, .84, 1.5, .08); box(.42, .3, .9, M.iron, 0, .74, .1, .09);
  for (const z of [ZF, ZR]) { add(new THREE.SphereGeometry(.17, 24, 16), M.iron, 0, .67, z); tube([[0, .67, z - Math.sign(z) * .12], [0, .7, .1]], .04, M.black); }
  tube([[-.28, .72, .8], [-.34, .6, -.4], [-.34, .62, -1.2], [-.75, .72, -2.1], [-.78, .68, -2.47]], .045, M.iron, {bend: .2});

  const w = wheel(M, K), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * WX, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  const sp = w.clone(); sp.position.set(-.42, 1.36, -2.62); sp.rotation.y = PI / 2; sp.scale.setScalar(.82); K.root.add(sp);
  bar([[.82, .86, -2.45], [.82, 1.36, -2.43], [-.42, 1.36, -2.43], [-.42, .86, -2.45]], .035);
  dust(K.root, M, {low: .5, high: 1.4});
  return {root: K.root, wheels, steer: helm, name: 'HUMMER H1 WAGON', sub: 'lifted · ' + pk, length: 4.95, height: 2.4, centre: 1.13,
    cockpit: {eye: [.62, 1.98, -.2], look: [.62, 1.75, 3], fov: 74}};
}
