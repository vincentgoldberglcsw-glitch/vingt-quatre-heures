// BMW 507 (1957) with its hardtop on (preview stage). One lofted skin: long low bonnet between raised wings, the dip at the door,
// the swelling rear haunch and a falling tail; the glass and the side vents are cut from the same surface so they sit flush.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, sidewallText, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .342, ZF = 1.36, ZR = -1.12, RA = .405, NOSE = 2.17, TAIL = -2.17;

const W = curve([[-2.17, .6], [-2.07, .69], [-1.85, .765], [-1.5, .81], [-1.12, .825], [-.65, .8], [0, .79], [.6, .8], [1.0, .815], [1.36, .825], [1.75, .8], [2.0, .76], [2.17, .7]]),
  YB = curve([[-2.17, .42], [-1.9, .31], [-1.5, .235], [1.7, .235], [2.0, .27], [2.17, .33]]),
  // wing crest: height and distance out
  YW = curve([[-2.17, .67], [-2.0, .765], [-1.75, .845], [-1.35, .9], [-1.0, .893], [-.62, .848], [-.2, .838], [.2, .868], [.7, .866], [1.36, .872], [1.75, .838], [2.0, .795], [2.17, .732]]),
  XW = curve([[-2.17, .47], [-2.0, .57], [-1.5, .675], [-1.1, .705], [-.6, .73], [0, .73], [.6, .685], [1.36, .665], [1.8, .635], [2.17, .565]]),
  // inner foot of the wing, which is also the window sill
  X6 = curve([[-2.17, .37], [-2.0, .47], [-1.5, .565], [-1.12, .62], [-.85, .68], [0, .68], [.2, .665], [.6, .545], [1.36, .525], [1.8, .49], [2.17, .41]]),
  Y6 = curve([[-2.17, .665], [-2.0, .757], [-1.75, .826], [-1.35, .868], [-1.12, .887], [-.8, .888], [0, .878], [.2, .895], [.6, .84], [1.36, .842], [1.8, .798], [2.17, .72]]),
  // roof edge, crown and centre line; the corners are the screen and rear window
  X7 = pieces([[-2.17, .3], [-1.5, .46], [-1.1, .54]], [[-1.1, .54], [-.8, .548]], [[-.8, .548], [-.5, .575], [-.19, .552]], [[-.19, .552], [.16, .65]], [[.16, .65], [.5, .44], [1.36, .4], [2.17, .26]]),
  Y7 = pieces([[-2.17, .662], [-2.0, .755], [-1.75, .822], [-1.35, .875], [-1.1, .9]], [[-1.1, .9], [-.8, 1.168]], [[-.8, 1.168], [-.5, 1.205], [-.19, 1.18]], [[-.19, 1.18], [.16, .912]], [[.16, .912], [.6, .868], [1.36, .848], [1.8, .792], [2.17, .712]]),
  X8 = pieces([[-2.17, .17], [-1.12, .34]], [[-1.12, .34], [-.8, .36]], [[-.8, .36], [-.19, .38]], [[-.19, .38], [.16, .45]], [[.16, .45], [.5, .25], [2.17, .14]]),
  Y8 = pieces([[-2.17, .667], [-2.0, .758], [-1.75, .828], [-1.35, .89], [-1.12, .924]], [[-1.12, .924], [-.78, 1.226]], [[-.78, 1.226], [-.5, 1.256], [-.19, 1.226]], [[-.19, 1.226], [.19, .93]], [[.19, .93], [.6, .915], [1.36, .88], [1.8, .815], [2.17, .716]]),
  Y9 = pieces([[-2.17, .668], [-2.0, .76], [-1.75, .83], [-1.35, .895], [-1.14, .928]], [[-1.14, .928], [-.76, 1.246]], [[-.76, 1.246], [-.5, 1.272], [-.18, 1.248]], [[-.18, 1.248], [.23, .934]], [[.23, .934], [.6, .925], [1.36, .89], [1.8, .822], [2.17, .72]]);

const arch = z => { for (const c of [ZF, ZR]) { const d = Math.abs(z - c); if (d < RA) return TR + Math.sqrt(RA * RA - d * d) * .99; } return 0; };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yw = Math.max(YW(z), a + .075), yc = Math.max(.55 - Math.max(0, -z - 1.5) * .1, a + .028), xw = Math.min(XW(z), w - .055),
    sill = [w - .065, bo], c = [w, yc], sh = [w - .04, Math.max(yw - .055, yc + .02)], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), Math.min(Y6(z) + Math.max(0, yw - YW(z)), yw + .02)],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), a + .08)], p8 = [X8(z), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 9, sill, [w - .004, bo + (yc - bo) * .38], c), arc2('up', 12, c, mid(c, sh, .03), sh), arc2('sh', 9, sh, [w - .052, yw + .006], top),
    arc2('led', 5, top, mid(top, p6, 0, .012), p6), arc2('side', 20, p6, mid(p6, p7, .022, .006), p7), arc2('roofo', 8, p7, [p7[0] - (p7[0] - p8[0]) * .28, p8[1] + .004], p8), arc2('roofc', 9, p8, mid(p8, p9, 0, .008), p9)];
}

const WIN = [[.05, .91], [-.17, 1.105], [-.25, 1.14], [-.36, 1.163], [-.6, 1.158], [-.69, 1.11], [-.715, .99], [-.7, .905]];
// the side vent behind the front wheel
const VENT = [[.86, .505], [.9, .6], [.87, .705], [.62, .72], [.54, .66], [.53, .545], [.6, .505]];
const SCREEN = x => [.2 - .1 * (x / .62) ** 2, -.15 - .035 * (x / .55) ** 2], REAR = x => [-.835 - .02 * (x / .5) ** 2, -1.09 + .07 * (x / .52) ** 2];

function skin() {
  const zs = [NOSE, TAIL, .16, -.19, -.8, -1.1, -1.12, .23, -.18, -.76, -1.14];
  for (let z = TAIL; z < NOSE; z += .017) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - RA * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .085, rear: .07, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, y, WIN)) return 'glass';
    if (id === 'roofo' || id === 'roofc') { const s = SCREEN(x), r = REAR(x); if ((z < s[0] && z > s[1]) || (z < r[0] && z > r[1])) return 'glass'; }
    if ((id === 'low' || id === 'up' || id === 'sh') && inPoly(z, y, VENT)) return 'vent';
    return 'paint';
  }});
}

let RT = null;
function roundel() {
  if (RT) return RT;
  const t = canvasTex(256, 256, g => { g.fillStyle = '#101214'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#f2f3ee' : '#1c6fb5'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 82, i * PI / 2 - PI, i * PI / 2 - PI / 2); g.fill(); }
    g.fillStyle = '#eef0ea'; g.font = '700 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['B', -.72], ['M', 0], ['W', .72]].forEach(([ch, a]) => { g.save(); g.translate(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); g.rotate(a); g.fillText(ch, 0, 0); g.restore(); }); });
  return RT = new THREE.MeshStandardMaterial({map: t, roughness: .25, metalness: .25});
}

// pressed steel disc wheel, ring of slots, trim ring and the big domed cap, on a narrow ribbed 6.00-16
function wheel(M, K) {
  const g = new THREE.Group();
  const T = tyreParts([[-.062, .218], [-.082, .238], [-.098, .275], [-.092, .308], [-.075, .329], [-.045, .3365], [0, .3385], [.045, .3365], [.075, .329], [.092, .308], [.098, .275], [.082, .238], [.062, .218]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 90, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1, k] of [[.345, .39, .35], [.405, .455, -.35], [.475, .525, 0], [.545, .595, .35], [.61, .655, -.35]]) ribs.push(T.block([[a, s0], [a + d * .93, s0], [a + d * (.93 + k), s1], [a + d * k, s1]], .0036, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const disc = phys({color: 0xc3c6c4, metalness: .75, roughness: .32, clearcoat: .6});
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 96).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.222, -.062], [.214, .052], [.228, .068], [.229, .077], [.218, .079], [.208, .068], [.2, .05], [.185, .05]], disc);
  lathe([[.186, .05], [.15, .066], [.128, .072], [.12, .07]], disc);
  lathe([[.216, .069], [.206, .082], [.19, .082], [.18, .068], [.178, .052]], M.chrome);
  lathe([[.128, .069], [.122, .084], [.108, .09], [.1, .088], [.092, .095], [.07, .108], [.045, .117], [.02, .121], [.001, .122]], M.chrome);
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, s = K.box(.008, .02, .045, M.dark, .062, Math.cos(a) * .162, Math.sin(a) * .162, .004, g); s.rotation.x = a; s.rotation.order = 'XZY'; s.rotation.z = -.4; }
  K.add(new THREE.CircleGeometry(.034, 36), roundel(), .1232, 0, 0, g).rotation.y = PI / 2;
  sidewallText(K, g, .246, .3, .0985, [['CONTINENTAL', 0], ['6.00 H 16', 180]], 'rgba(130,127,120,.7)', .36);
  return g;
}

export function build(M, {paint = 'silver'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, slab, label} = K;
  const COL = {silver: [0xc9ccca, .6, .28], graphite: [0x3d434a, .7, .28], white: [0xeeebdf, .03, .24], red: [0xb3140f, .05, .22], blue: [0x24446e, .55, .26]};
  const [hex, metal, rough] = COL[paint] ?? COL.silver, body = phys({color: hex, metalness: metal, roughness: rough, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.3});
  const glass = M.glass, S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome;
  glass.color.set(0x5d7276); glass.opacity = .4;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.glass, glass).castShadow = false; add(S.geo.vent, M.dark); add(S.geo.under, M.dark);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const badge = (r, p, rx, ry = 0) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(rx, ry, 0, 'YXZ'); K.root.add(g); add(new THREE.CircleGeometry(r, 40), roundel(), 0, 0, .003, g); torus(r + .001, r * .09, chr, 0, 0, .002, 'z', g); };

  for (const sd of [-1, 1]) {
    // side windows and their bright frames
    tube(onSide(sd, round(WIN), .003), .0085, chr, {closed: true, bend: .006});
    // screen pillar and drip rail
    tube(run(.16, -.19, 16).map(z => [sd * (X7(z) + .006), Y7(z) + .006, z]), .0115, chr, {bend: .01});
    tube(run(-.19, -.8, 22).map(z => [sd * (X7(z) + .004), Y7(z) + .001, z]), .0055, chr, {bend: .01});
    // the hardtop's lower edge and the cockpit rim
    tube(run(.14, -1.1, 40).map(z => [sd * (X6(z) + .004), Y6(z) + .004, z]), .0055, chr, {bend: .01});
    // arch lips: the body edge rolled over
    for (const c of [ZF, ZR]) tube(run(.02, PI - .02, 48).map(t => { const z = c - RA * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .004), s[1] + .004, z]; }), .0085, body, {bend: .006});
    // bright sill strip between the wheels
    tube(run(ZF - .43, ZR + .43, 30).map(z => [sd * (sideX(z, .285) + .004), .285, z]), .011, chr, {bend: .02});
    tube(run(ZF - .44, ZR + .44, 20).map(z => [sd * (W(z) - .09), .222, z]), .026, M.black, {bend: .02});
    // the vent: surround, the chrome bar with the roundel on it, and two fine slats
    tube(onSide(sd, round(VENT, 8), .003), .0075, chr, {closed: true, bend: .012});
    line(onSide(sd, run(.893, .535, 20).map(z => [z, .61]), .007), .011, chr);
    for (const y of [.555, .665]) line(onSide(sd, run(.87, .56, 16).map(z => [z, y]), .002), .0035, chr);
    badge(.036, [sd * (sideX(.715, .61) + .016), .61, .715], 0, sd * PI / 2);
    // door: shut line, handle, lock; sill of the window
    line(onSide(sd, [[.43, .85], [.455, .72], [.46, .55], [.45, .39], [.41, .325], [.28, .315], [-.45, .315], [-.58, .325], [-.64, .38], [-.69, .5], [-.72, .65], [-.74, .8], [-.745, .868]]));
    { const y = .77, z = -.57, x = sideX(z, y); for (const dz of [-.052, .052]) cyl(.009, .012, .024, chr, sd * (x + .008), y, z + dz, 'x', 14); tube([[sd * (x + .024), y, z + .075], [sd * (x + .027), y, z - .06]], .0095, chr); cyl(.011, .011, .008, chr, sd * (sideX(z + .02, .72) + .002), .72, z + .02, 'x', 16); }
    // bonnet shut lines
    line(onTop(run(2.02, .27, 40).map(z => [sd * (X6(z) - .045), z])), .003);
    // wing mirror, driver's side
    if (sd > 0) { const z = .82, x = XW(z) - .01, y = topY(z, x); tube([[x, y - .005, z], [x + .012, y + .075, z - .012]], .008, chr); const g = new THREE.Group(); g.position.set(x + .014, y + .105, z - .015); K.root.add(g); add(new THREE.SphereGeometry(.047, 28, 16, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1.15, .92, 1.1), chr, 0, 0, 0, g); add(new THREE.CircleGeometry(.045, 32).scale(1.15, .92, 1), chr, 0, 0, -.001, g); }
    // headlamps set into the wing fronts
    { const x = sd * .545, y = .632, z = noseZ(x, y + .02); K.lamp(.096, x, y, z + .006); torus(.112, .0075, chr, x, y, z + .004, 'z', undefined, 64); }
    // little indicator lamps under them
    { const x = sd * .6, y = .458, z = noseZ(x, y); cyl(.043, .043, .06, chr, x, y, z - .008, 'z', 32); add(new THREE.SphereGeometry(.035, 24, 10, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .5), M.amber, x, y, z + .022); }
    // front bumper: a slim chrome blade round each corner, with an upright overrider
    { const y = .355, p = [[sd * (W(1.84) - .012), y, 1.84], [sd * (W(2.03) - .002), y, 2.04], [sd * .63, y, noseZ(.63, y) + .035], [sd * .46, y, noseZ(.46, y) + .06], [sd * .26, y, noseZ(.26, y) + .06]];
      tube(p, .026, chr, {bend: .12}); const z = noseZ(.5, y) + .088; box(.045, .17, .045, chr, sd * .5, y + .03, z, .022); box(.012, .13, .01, M.black, sd * .5, y + .03, z + .024, .004); tube([[sd * .5, y, z - .02], [sd * .47, y - .02, 1.95]], .014, M.iron); }
    // rear bumper
    { const y = .47, p = [[sd * (sideX(-1.74, y) + .012), y, -1.74], [sd * (sideX(-1.98, y) + .024), y, -1.98], [sd * .62, y, tailZ(.55, y) - .035], [sd * .4, y, tailZ(.4, y) - .06], [sd * .19, y, tailZ(.19, y) - .06]];
      tube(p, .027, chr, {bend: .13}); const z = tailZ(.38, y) - .09; box(.045, .16, .045, chr, sd * .38, y + .02, z, .022); tube([[sd * .38, y, z + .02], [sd * .36, y - .02, -2.02]], .014, M.iron); }
    // tail lamps: small upright pods on the wing ends
    { const x = sd * .46, y = .64, z = tailZ(x, y); const a = box(.082, .15, .045, chr, x, y, z - .004, .035); const l = box(.058, .076, .03, M.red, x, y - .026, z - .024, .014); const o = box(.058, .046, .03, M.amber, x, y + .04, z - .024, .014); }
    // exhaust, left side only
    if (sd > 0) { cyl(.031, .031, .24, chr, .45, .29, -2.07, 'z'); tube([[.45, .29, -1.96], [.45, .33, -1.8]], .027, M.iron); add(new THREE.CircleGeometry(.026, 24), M.dark, .45, .29, -2.192).rotation.y = PI; }
    // wipers
    line([[sd * .2 + .1, topY(.2, .22) + .018, .19], [sd * .2 - .2, topY(.09, .26) + .02, .092]], .006, chr);
    cyl(.012, .012, .03, chr, sd * .2 + .12, topY(.215, .24) + .006, .215, 'y', 12);
  }
  // windscreen and rear window surrounds
  for (const [fn, hw, k, r] of [[SCREEN, .63, 0, .0105], [SCREEN, .545, 1, .0095], [REAR, .52, 0, .0085], [REAR, .52, 1, .0085]]) tube(run(-1, 1, 36).map(u => { const x = u * hw, z = fn(x)[k]; return [x, topY(z, x) + .003, z]; }), r, chr, {bend: .01});
  for (const sd of [-1, 1]) tube(run(0, 1, 14).map(t => { const x = sd * .52, a = REAR(x), z = a[0] + (a[1] - a[0]) * t; return [x, topY(z, x) + .003, z]; }), .0085, chr, {bend: .01});
  // bonnet: the centre swage
  for (const sd of [-1, 1]) line(onTop(run(2.04, .3, 40).map(z => [sd * (.06 + (2.04 - z) * .07), z]), .001), .004, body);
  // the kidneys: two wide, low openings that rise to meet at the pointed centre; laid onto the curve of the nose
  const kid = sd => [[.022, .358], [.2, .352], [.38, .365], [.47, .4], [.485, .43], [.45, .462], [.32, .485], [.18, .515], [.1, .56], [.06, .578], [.025, .565]].map(([x, y]) => [sd * x, y]);
  const front = NOSE + .09, onNose = (x, y, o) => [x, y, noseZ(x, y) + o];
  for (const sd of [-1, 1]) {
    const P = kid(sd), cuts = y => { const xs = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] - y) * (b[1] - y) < 0) xs.push(Math.abs(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]))); } return xs.length > 1 ? [Math.min(...xs), Math.max(...xs)] : null; };
    const T = [], rows = run(.3525, .5775, 40).map(y => [y, cuts(y)]).filter(r => r[1]), at = (r, t) => onNose(sd * (r[1][0] + (r[1][1] - r[1][0]) * t), r[0], .006);
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < 16; k++) { const a = at(rows[i], k / 16), b = at(rows[i], (k + 1) / 16), c = at(rows[i + 1], (k + 1) / 16), d = at(rows[i + 1], k / 16); T.push(...a, ...b, ...c, ...a, ...c, ...d); }
    const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); gm.computeVertexNormals(); add(gm, M.dark);
    const edge = P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return run(0, .875, 7).map(t => onNose(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, .012)); });
    tube(edge, .0115, chr, {closed: true, bend: .008});
    // horizontal bars, each cut to the width of the opening at its height
    for (let y = .376; y < .565; y += .021) { const c = cuts(y); if (c && c[1] - c[0] > .03) tube(run(c[0] + .006, c[1] - .008, 12).map(x => onNose(sd * x, y, .014)), .004, chr, {bend: .005}); }
  }
  box(.024, .22, .04, body, 0, .465, front - .018, .01); tube([[0, .36, front + .004], [0, .585, front + .002]], .0065, chr);
  badge(.044, [0, .641, noseZ(0, .641) + .006], -.2);
  // tail: boot lid, badge, lettering, plate, filler cap
  line(onTop([[-.4, -1.28], [.4, -1.28]], .002)); for (const sd of [-1, 1]) line(onTop(run(-1.28, -1.99, 24).map(z => [sd * (.4 - Math.max(0, -z - 1.75) * .25), z])));
  line(onTop(run(-1, 1, 20).map(u => [u * .34, -1.99])));
  badge(.04, [0, topY(-1.9, 0) + .006, -1.9], -PI / 2 - .4, PI);
  box(.15, .02, .03, chr, 0, topY(-1.99, 0) + .012, -1.975, .008);
  cyl(.045, .05, .018, chr, .44, topY(-1.45, .44) + .007, -1.45);
  const plate = t => (g, w, h) => { g.fillStyle = '#101112'; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.strokeStyle = '#e8e8e2'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#eceae2'; g.font = '700 78px "Arial Narrow",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4, w * .86); };
  { const z = tailZ(0, .6) - .016; box(.5, .13, .016, M.black, 0, .6, z + .008, .006); label(.47, .11, plate('M · VQ 507'), 0, .6, z - .003, {ry: PI}); box(.14, .025, .035, chr, 0, .682, z + .004, .01); }
  { const z = noseZ(0, .27) + .02; box(.44, .1, .012, M.black, 0, .27, z, .006); label(.42, .09, plate('M · VQ 507'), 0, .27, z + .008); }
  // dark mouth behind the lower valance
  box(1.0, .09, .06, M.dark, 0, .27, NOSE - .09, .02);
  // cabin: tan leather, a painted dash with two dials and the ivory wheel with its horn ring
  const hide = phys({color: 0x9a5a2e, roughness: .62, clearcoat: .25, map: grain('#d8d4d0', ['rgba(255,255,255,.25)', 'rgba(90,70,55,.2)'], 5000, 1.8, {repeat: [3, 3]})}), ivory = phys({color: 0xe9dfc4, roughness: .28, clearcoat: .8});
  box(1.34, .04, 1.2, M.trim, 0, .36, -.36); box(1.36, .5, .05, M.trim, 0, .61, -.96);
  box(1.3, .12, .2, body, 0, .8, .07, .05); box(1.28, .06, .06, hide, 0, .865, -.01, .028);
  for (const [x, r] of [[.38, .062], [.22, .045]]) { add(new THREE.CircleGeometry(r, 32), M.dark, x, .8, -.033).rotation.y = PI; torus(r + .002, .005, chr, x, .8, -.034); line([[x, .8, -.037], [x - r * .55, .8 + r * .5, -.037]], .003, ivory); }
  { const w = new THREE.Group(); w.position.set(.34, .83, -.17); w.rotation.x = .38; K.root.add(w); torus(.185, .0125, ivory, 0, 0, 0, 'z', w, 72); torus(.12, .006, chr, 0, 0, -.018, 'z', w, 64); for (const a of [-.15, PI + .15]) tube([[0, 0, .01], [Math.cos(a) * .182, Math.sin(a) * .182, 0]], .012, ivory, {par: w}); cyl(.042, .048, .04, ivory, 0, 0, -.01, 'z', 32, w); add(new THREE.CircleGeometry(.021, 28), roundel(), 0, 0, -.032, w).rotation.y = PI; tube([[0, 0, .02], [0, 0, .24]], .019, M.black, {par: w}); }
  box(.17, .15, .8, hide, 0, .45, -.4, .05); cyl(.009, .009, .15, chr, 0, .59, -.22); add(new THREE.SphereGeometry(.024, 18, 12), ivory, 0, .675, -.22);
  for (const x of [-.34, .34]) { box(.45, .13, .46, hide, x, .46, -.5, .06); const b = new THREE.Group(); b.position.set(x, .72, -.77); b.rotation.x = -.2; K.root.add(b); box(.44, .44, .1, hide, 0, 0, 0, .05, b); for (let k = -3; k <= 3; k++) tube([[k * .047, -.18, .052], [k * .047, .17, .052]], .011, hide, {par: b}); }
  // under the tail: tank and silencer
  box(.8, .18, .36, M.iron, 0, .4, -1.72, .07);
  const w = wheel(M, K);
  for (const sd of [-1, 1]) for (const [z, x] of [[ZF, .708], [ZR, .7]]) { const c = w.clone(); c.position.set(sd * x, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); }
  return {root: K.root, name: 'BMW 507', sub: '1957 roadster with its hardtop · ' + paint, length: 4.5, height: 1.3, centre: .55, road: true, paint};
}
