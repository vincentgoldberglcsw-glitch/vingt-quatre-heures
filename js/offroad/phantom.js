// Rolls-Royce Phantom II four-door saloon (1929-36), from the owner's spec sheet and pictures: burgundy coachwork under a black roof and black sweeping wings,
// the tall Pantheon radiator with its mascot, great chrome headlamps standing free, a spare wheel in each front wing, running boards, and a black luggage trunk.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, rnd} from './kit.js';

const ZF = 2.0, ZR = -1.81, TR = .43, X = .743;

function wheel(M, K) {
  const g = new THREE.Group(), T = tyreParts([[-.06, .27], [-.08, .31], [-.082, .39], [-.066, .42], [-.035, .43], [.035, .43], [.066, .42], [.082, .39], [.08, .31], [.06, .27]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  // the plain polished disc covers
  K.add(new THREE.LatheGeometry([[.285, .03], [.28, .07], [.255, .078], [.235, .062], [.19, .07], [.11, .098], [.085, .1], [.078, .125], [.05, .135], [.001, .14]].map(p => V2(...p)), 72).rotateZ(-PI / 2), M.chrome, 0, 0, 0, g);
  K.add(new THREE.LatheGeometry([[.285, -.07], [.22, -.05], [.001, -.045]].map(p => V2(...p)), 48).rotateZ(-PI / 2), M.iron, 0, 0, 0, g);
  return g;
}

export function build(M) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K, chr = M.chrome, glass = M.glass.clone(); glass.color.set(0x52686a); glass.opacity = .36;
  const gloss = (color, e = 0) => phys({color, roughness: .14, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: .85, emissive: color, emissiveIntensity: e}),
    wine = gloss(0x4c0a12, 0), black = gloss(0x060607);wine.userData.vqhPhantomPaint=true;black.userData.vqhPhantomPaint=true;wine.roughness=.36;black.roughness=.42;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n), L = (a, b, t) => a + (b - a) * t;
  const shape = (pts, P = new THREE.Shape()) => { P.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? P.quadraticCurveTo(...p) : P.lineTo(...p); P.closePath(); return P; };
  // a side view (z, y) given thickness across the car, from x0 to x0 + d
  const side = (pts, x0, d, m, holes = [], bevel = .012) => { const s = shape(pts); for (const h of holes) s.holes.push(shape(h, new THREE.Path()));
    const g = new THREE.ExtrudeGeometry(s, {depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 24}).translate(0, 0, bevel).rotateY(-PI / 2);
    return add(g, m, x0 + d, 0, 0); };
  const both = (pts, x, d, m, holes, bevel) => { side(pts, x, d, m, holes, bevel); side(pts, -x - d, d, m, holes, bevel); };

  // ---- the chassis and the floor
  for (const sd of [-1, 1]) box(.08, .14, 4.9, M.black, sd * .42, .42, -.05, .02);
  box(1.4, .06, 2.4, M.trim, 0, .53, -.55);
  cyl(.035, .035, 1.4, M.iron, 0, TR, ZF, 'x'); cyl(.06, .06, 1.4, M.iron, 0, TR, ZR, 'x');

  // ---- the long bonnet: two side panels with their louvres and the hinged top, running from the radiator to the scuttle
  const bonnet = shape([[-.36, .56], [-.36, 1.14], [-.33, 1.3, -.17, 1.34], [0, 1.38], [.17, 1.34], [.33, 1.3, .36, 1.14], [.36, .56]]);
  add(new THREE.ExtrudeGeometry(bonnet, {depth: 1.28, bevelEnabled: false, curveSegments: 20}), black, 0, 0, .62);
  for (const sd of [-1, 1]) { side([[.66, .58], [.66, 1.12], [1.9, 1.12], [1.9, .58]], sd * .36 - .006, .012, wine, [], .003);
    for (let k = 0; k < 16; k++) box(.012, .3, .022, black, sd * .37, .84, 1.1 + k * .045, .004);
    box(.018, .018, .07, chr, sd * .375, 1.07, .85, .006); box(.018, .018, .07, chr, sd * .375, 1.07, 1.83, .006); }
  tube([[0, 1.383, .62], [0, 1.383, 1.9]], .01, chr, {cap: false});
  // the scuttle widening to the cabin
  both([[.3, .56], [.3, 1.36], [.66, 1.32], [.66, .56]], .34, .34, wine);
  box(1.36, .07, .36, black, 0, 1.37, .46, .03);

  // ---- the radiator: a tall pointed chrome shell, fine upright slats, the cap and the flying lady
  const face = (w, t) => shape([[-w, .52], [-w, t], [0, t + .11], [w, t], [w, .52]]);
  add(new THREE.ExtrudeGeometry(face(.33, 1.34), {depth: .17, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2}), chr, 0, 0, 1.91);
  add(new THREE.ShapeGeometry(face(.27, 1.24)), M.dark, 0, .03, 2.096);
  for (let k = -12; k <= 12; k++) { const h = .72 + .08 * (1 - Math.abs(k) / 12); box(.008, h, .012, chr, k * .0212, .56 + h / 2, 2.102, .002); }
  box(.014, .84, .02, chr, 0, .98, 2.108, .004);
  cyl(.028, .034, .05, chr, 0, 1.49, 2.0, 'y', 24);
  { const g = new THREE.Group(); g.position.set(0, 1.52, 2.0); K.root.add(g); cyl(.008, .022, .11, chr, 0, .05, .012, 'y', 14, g).rotation.x = .45; add(new THREE.SphereGeometry(.015, 14, 10), chr, 0, .112, .045, g);
    for (const sd of [-1, 1]) add(new THREE.ConeGeometry(.028, .13, 4).scale(1, 1, .18), chr, sd * .034, .08, -.035, g).rotation.set(-1.15, 0, sd * .42); }

  // ---- the lamps: two great chrome bowls on a cross bar, two smaller ones below, and the horn
  tube([[-.56, .84, 2.2], [.56, .84, 2.2]], .02, chr);
  for (const sd of [-1, 1]) {
    add(new THREE.SphereGeometry(.15, 40, 20, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2), chr, sd * .45, 1.0, 2.22); torus(.147, .012, chr, sd * .45, 1.0, 2.225, 'z'); K.lamp(.13, sd * .45, 1.0, 2.228, {rings: 3});
    cyl(.022, .03, .16, chr, sd * .45, .88, 2.2, 'y', 16);
    add(new THREE.SphereGeometry(.072, 28, 14, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2), chr, sd * .34, .66, 2.32); K.lamp(.062, sd * .34, .66, 2.325, {rings: 2});
  }
  add(new THREE.SphereGeometry(.09, 28, 14).scale(1, 1, .55), chr, 0, .66, 2.3); torus(.07, .008, M.black, 0, .66, 2.35, 'z');

  // ---- the wings: each front wing sweeps over its wheel and runs down into the running board; the rear wings arch over the back wheels
  const front = [[2.62, .56], [2.62, .72, 2.55, .79], [2.36, .99, 2.02, .99], [1.62, .99, 1.38, .8], [1.05, .53, .62, .5], [-.98, .5], [-.98, .42], [.66, .42], [1.14, .43, 1.45, .68], [1.68, .91, 2.02, .91], [2.42, .91, 2.54, .6]];
  const rear = [[-.96, .42], [-1.02, .5], [-1.22, .98, -1.8, .98], [-2.36, .97, -2.5, .5], [-2.4, .48], [-2.27, .89, -1.8, .89], [-1.36, .89, -1.17, .42]];
  both(front, .6, .33, black, [], .06); both(rear, .66, .26, black, [], .06);
  for (const sd of [-1, 1]) {
    // the inner valance, the running board with its ribbed mat and bright edge
    side([[.6, .44], [1.1, .5], [1.5, .82], [1.95, .9], [2.45, .72], [2.45, .6], [.6, .42]], sd * .5 - .06, .12, black);
    box(.3, .035, 1.6, M.rubber, sd * .77, .45, -.17, .008); for (let k = -5; k <= 5; k++) box(.01, .008, 1.55, M.black, sd * .77 + k * .024, .47, -.17, .002);
    box(.02, .045, 1.62, chr, sd * .925, .45, -.17, .006);
    // the spare in its well behind the front wheel
    { const s = wheel(M, K); s.position.set(sd * .66, .9, 1.02); s.scale.setScalar(.92); if (sd < 0) s.rotation.y = PI; K.root.add(s); torus(.43, .014, chr, sd * .66, .9, 1.02, 'x', K.root, 56); }
  }

  // ---- the saloon body: burgundy below the waist, black above, two doors a side hung about the middle pillar
  const lower = [[-1.78, .56], [-1.86, .9, -1.82, 1.26], [.34, 1.26], [.34, .56]];
  const upper = [[-1.82, 1.26], [-1.84, 1.62, -1.66, 1.82], [-1.5, 1.9, -1.2, 1.9], [.2, 1.88], [.36, 1.26]];
  const windows = [[[.2, 1.32], [.11, 1.74], [-.44, 1.76], [-.44, 1.32]], [[-.57, 1.32], [-.57, 1.76], [-1.1, 1.76], [-1.2, 1.72, -1.2, 1.32]]];
  both(lower, .68, .06, wine); both(upper, .68, .05, black, windows);
  for (const sd of [-1, 1]) {
    for (const w of windows) { const s = new THREE.ShapeGeometry(shape(w), 12).rotateY(-PI / 2); add(s, glass, sd * .705, 0, 0).castShadow = false;
      tube([...w.map(p => [sd * .734, p[p.length - 1], p[p.length - 2]])], .007, chr, {closed: true, bend: .02}); }
    tube(run(.6, -1.8, 30).map(z => [sd * .745, 1.265, z]), .007, chr, {cap: false});
    for (const z of [.3, -.5, -1.28]) tube([[sd * .742, .58, z], [sd * .742, 1.26, z]], .0035, M.dark, {cap: false});
    for (const z of [-.38, -.62]) box(.022, .022, .09, chr, sd * .755, 1.18, z, .008);
    // the screen pillar and the side lamp at its foot
    tube([[sd * .66, 1.34, .46], [sd * .66, 1.86, .24]], .022, black);
    add(new THREE.SphereGeometry(.042, 20, 14).scale(1, 1, 1.5), chr, sd * .6, 1.43, .5);
    // tail lamps on the rear wings
    cyl(.045, .045, .04, chr, sd * .8, .83, -2.34, 'z', 20); cyl(.033, .033, .012, M.red, sd * .8, .83, -2.364, 'z', 20);
  }
  // roof, with its fabric centre panel
  { const roof = new THREE.BoxGeometry(1.47, .09, 1.66, 24, 3, 24), p = roof.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .735, z = p.getZ(i) / .83; p.setY(i, p.getY(i) + .085 * (1 - x * x) - .03 * z ** 4); } roof.computeVertexNormals(); add(roof, black, 0, 1.855, -.64);
    box(.92, .02, 1.2, phys({color: 0x151516, roughness: .8}), 0, 1.987, -.66, .008); }
  // windscreen, one flat pane in a bright frame with its two wipers
  { const g = new THREE.Group(); g.position.set(0, 1.6, .355); g.rotation.x = -.4; K.root.add(g); add(new THREE.PlaneGeometry(1.26, .5), glass, 0, 0, 0, g).castShadow = false;
    tube([[-.63, -.25, 0], [.63, -.25, 0], [.63, .25, 0], [-.63, .25, 0]], .016, chr, {closed: true, bend: .02, par: g}); for (const x of [-.3, .22]) tube([[x, .23, .016], [x + .2, -.03, .016]], .006, M.black, {par: g}); }
  // the back: burgundy panel and black quarters round the small window
  add(new THREE.ExtrudeGeometry(shape([[-.73, .56], [-.73, 1.26], [.73, 1.26], [.73, .56]]), {depth: .05, bevelEnabled: false}), wine, 0, 0, -1.84);
  { const s = shape([[-.73, 1.26], [-.72, 1.7], [-.66, 1.88, -.45, 1.9], [.45, 1.9], [.66, 1.88, .72, 1.7], [.73, 1.26]]); s.holes.push(shape([[-.34, 1.52], [-.34, 1.72], [.34, 1.72], [.34, 1.52]], new THREE.Path()));
    add(new THREE.ExtrudeGeometry(s, {depth: .05, bevelEnabled: false, curveSegments: 20}), black, 0, 0, -1.83);
    add(new THREE.PlaneGeometry(.68, .2), glass, 0, 1.62, -1.8).castShadow = false; tube([[-.34, 1.52, -1.835], [.34, 1.52, -1.835], [.34, 1.72, -1.835], [-.34, 1.72, -1.835]], .008, chr, {closed: true, bend: .03}); }
  // the trunk on its rack, with straps and corner fittings
  box(1.08, .56, .44, phys({color: 0x0b0b0c, roughness: .5, clearcoat: .4}), 0, .9, -2.08, .05); box(1.1, .02, .46, M.black, 0, 1.03, -2.08, .006);
  for (const x of [-.36, .36]) { box(.035, .09, .012, chr, x, 1.07, -2.307, .004); box(.04, .025, .47, M.black, x, 1.19, -2.08, .006); }
  for (const x of [-.44, .44]) tube([[x, .5, -1.85], [x, .6, -2.32]], .016, chr);
  // bumpers and number plates
  for (const [z, y] of [[2.72, .52], [-2.5, .55]]) { tube([[-.93, y, z - Math.sign(z) * .1], [-.82, y, z], [.82, y, z], [.93, y, z - Math.sign(z) * .1]], .036, chr, {bend: .08}); for (const sd of [-1, 1]) { box(.05, .2, .045, chr, sd * .48, y, z + Math.sign(z) * .03, .018); tube([[sd * .42, .44, z - Math.sign(z) * .35], [sd * .48, y, z]], .02, M.black); }
    box(.46, .12, .02, M.black, 0, y - .1, z, .008); }

  // ---- inside: tan buttoned leather, a burr walnut dashboard with brass-rimmed dials, the thin four-spoke wheel on the right, the tall levers
  const tan = phys({color: 0x9a5724, roughness: .5}), walnut = phys({color: 0x55290f, roughness: .22, clearcoat: 1, map: grain('#c9a080', ['rgba(45,15,4,.6)', 'rgba(255,200,140,.35)'], 1400, 5, {repeat: [3, 2]})}), brass = phys({color: 0xb48a3c, metalness: .9, roughness: .3});
  for (const z of [-.42, -1.32]) { box(1.3, .16, .46, tan, 0, .78, z, .07); box(1.3, .14, .42, M.trim, 0, .62, z, .03); const b = new THREE.Group(); b.position.set(0, 1.11, z - .22); b.rotation.x = -.14; K.root.add(b); box(1.3, .56, .13, tan, 0, 0, 0, .06, b);
    for (let i = -4; i <= 4; i++) for (let j = -1; j <= 1; j++) add(new THREE.SphereGeometry(.009, 8, 6), M.black, i * .13, j * .14, .066, b); }
  box(1.34, .24, .07, walnut, 0, 1.2, .3, .02);
  for (const [x, y, r] of [[-.34, 1.22, .062], [-.18, 1.25, .036], [-.18, 1.16, .036], [-.06, 1.22, .042], [.06, 1.25, .03], [.06, 1.16, .03], [.34, 1.22, .05]]) { add(new THREE.CircleGeometry(r, 28).rotateY(PI), M.lens, x, y, .262); torus(r, .006, brass, x, y, .261, 'z', K.root, 32); box(.003, r * 1.3, .002, M.black, x, y + r * .2, .259, .001).rotation.z = rnd() * 2 - 1; }
  const helm = new THREE.Group(); helm.position.set(-.34, 1.28, .08); helm.rotation.x = .5; K.root.add(helm);
  torus(.23, .014, M.black, 0, 0, 0, 'z', helm, 80); for (let i = 0; i < 4; i++) box(.22, .016, .012, M.black, Math.cos(PI / 4 + i * PI / 2) * .115, Math.sin(PI / 4 + i * PI / 2) * .115, 0, .004, helm).rotation.z = PI / 4 + i * PI / 2;
  cyl(.04, .04, .045, brass, 0, 0, 0, 'z', 24, helm); tube([[0, 0, .02], [0, 0, .3]], .018, M.black, {par: helm});
  for (const [x, h] of [[-.62, .5], [-.56, .42]]) { tube([[x, .56, .02], [x, .56 + h, -.06]], .012, chr); add(new THREE.SphereGeometry(.026, 14, 10), M.black, x, .57 + h, -.062); }

  const w = wheel(M, K), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * X, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z > 0, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [-.34, 1.55, -.3], look: [-.34, 1.3, 3], fov: 72}, name: 'Rolls-Royce Phantom II', sub: '1930s · four-door saloon · from your spec sheet', length: 5.59, height: 1.99, centre: .95, road: true};
}
