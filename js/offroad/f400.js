// Ferrari 400 Superamerica coupé aerodinamico (1962), built from the owner's photos (preview stage): exposed lamps, the wide egg-crate mouth
// with its driving lamps, a long bonnet with a scoop, the fastback running down to a rounded tail, wire wheels and a tan cabin with a wood wheel.
import * as THREE from 'three';
import {frontGrille} from './classic-grille.js';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .338, ZF = 1.31, ZR = -1.29, RA = .402, NOSE = 2.18, TAIL = -2.3;
// Series II long-wheelbase reference: 1395/1387 mm tracks; coachbuilt width remains unverified.
const XF=.6975, XR=.6935;

const W0 = curve([[-2.3, .54], [-2.15, .655], [-1.95, .74], [-1.6, .805], [-1.29, .835], [-.8, .81], [0, .798], [.7, .802], [1.31, .815], [1.75, .795], [2.0, .75], [2.18, .69]]),
  YB = curve([[-2.3, .43], [-2.05, .33], [-1.7, .25], [1.7, .235], [2.0, .27], [2.18, .33]]),
  YW = curve([[-2.3, .625], [-2.2, .7], [-1.95, .79], [-1.6, .868], [-1.29, .9], [-.9, .885], [-.4, .875], [.1, .885], [.5, .888], [1.0, .878], [1.31, .872], [1.7, .838], [2.0, .79], [2.18, .73]]),
  XW0 = curve([[-2.3, .38], [-2.05, .52], [-1.7, .64], [-1.29, .705], [-.6, .73], [.2, .72], [.7, .66], [1.31, .62], [1.9, .6], [2.18, .55]]),
  X60 = curve([[-2.3, .32], [-2.05, .43], [-1.7, .52], [-1.45, .56], [-1.18, .66], [-.6, .69], [.2, .68], [.4, .65], [.65, .45], [1.4, .41], [2.18, .38]]),
  Y6 = curve([[-2.3, .63], [-2.2, .705], [-1.95, .795], [-1.6, .875], [-1.3, .915], [-.9, .915], [.4, .91], [.65, .866], [1.0, .845], [1.4, .825], [1.7, .792], [2.0, .748], [2.18, .705]]),
  X7 = pieces([[-2.3, .24], [-1.9, .36], [-1.55, .46]], [[-1.55, .46], [-1.2, .5], [-.85, .54], [-.45, .56], [-.1, .545]], [[-.1, .545], [.4, .645]], [[.4, .645], [.65, .36], [1.4, .33], [2.18, .25]]),
  Y7 = pieces([[-2.3, .63], [-2.2, .708], [-1.95, .805], [-1.55, .91]], [[-1.55, .91], [-1.2, 1.09], [-.85, 1.205], [-.45, 1.25], [-.1, 1.228]], [[-.1, 1.228], [.4, .93]], [[.4, .93], [.65, .872], [1.0, .852], [1.4, .825], [1.7, .782], [2.0, .735], [2.18, .695]]),
  X8 = curve([[-2.3, .13], [-1.55, .32], [-.85, .36], [-.1, .38], [.4, .44], [.65, .22], [2.18, .13]]),
  Y8 = pieces([[-2.3, .64], [-2.2, .72], [-1.95, .822], [-1.55, .935]], [[-1.55, .935], [-1.2, 1.132], [-.85, 1.255], [-.45, 1.297], [-.1, 1.268]], [[-.1, 1.268], [.4, .945]], [[.4, .945], [.65, .915], [1.0, .89], [1.4, .855], [1.7, .805], [2.0, .75], [2.18, .707]]),
  Y9 = pieces([[-2.3, .645], [-2.2, .725], [-1.95, .83], [-1.55, .944]], [[-1.55, .944], [-1.2, 1.147], [-.85, 1.27], [-.45, 1.313], [-.1, 1.283]], [[-.1, 1.283], [.43, .95]], [[.43, .95], [.65, .922], [1.0, .898], [1.4, .862], [1.7, .812], [2.0, .757], [2.18, .712]]);

// Series II Aero reference width 1770–1780 mm, not a confirmed exact chassis.
// Broaden the wing/side envelope in station space; retain axle centers, cabin crown and nose/tail
// endpoints so trim follows the original sideX/topY and the grille shape is preserved.
const widen=curve([[TAIL,0],[-2.15,.012],[-1.8,.036],[ZR,.050],[-.75,.049],[0,.045],[.7,.045],[ZF,.050],[1.8,.032],[2.03,.012],[NOSE,0]]);
const W=z=>W0(z)+widen(z), XW=z=>XW0(z)+widen(z)*.74, X6=z=>X60(z)+widen(z)*.24;
const arch = z => { for (const c of [ZF, ZR]) { const d = Math.abs(z - c); if (d < RA) return TR + Math.sqrt(RA * RA - d * d) * .99; } return 0; };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yw = Math.max(YW(z), a + .075), yc = Math.max(.555 - Math.max(0, -z - 1.6) * .08, a + .028), xw = Math.min(XW(z), w - .055),
    sill = [w - .07, bo], c = [w, yc], sh = [w - .042, Math.max(yw - .065, yc + .016)], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), Math.min(Y6(z) + Math.max(0, yw - YW(z)), yw + .022)],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), a + .075)], p8 = [X8(z), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 9, sill, [w - .006, bo + (yc - bo) * .38], c), arc2('up', 12, c, mid(c, sh, .03), sh), arc2('sh', 12, sh, [w - .055, yw + .008], top),
    arc2('led', 5, top, mid(top, p6, 0, .012), p6), arc2('side', 25, p6, [Math.min(p6[0],Math.max(p7[0],mid(p6,p7,.022,.006)[0])),mid(p6,p7,.022,.006)[1]], p7), arc2('roofo', 10, p7, [p7[0] - (p7[0] - p8[0]) * .28, p8[1] + .005], p8), arc2('roofc', 11, p8, mid(p8, p9, 0, .008), p9)];
}

const WIN = [[.315, .932], [-.11, 1.195], [-.3, 1.222], [-.575, 1.215], [-.615, .932]], QUARTER = [[-.685, .934], [-.665, 1.21], [-.85, 1.17], [-1.03, 1.09], [-1.19, .978], [-1.12, .944]];
const SCREEN = x => [.41 - .095 * (x / .64) ** 2, -.115 - .045 * (x / .54) ** 2], REAR = x => [-.8 - .05 * (x / .5) ** 2, -1.52 + .12 * (x / .52) ** 2];

function skin() {
  const zs = [NOSE, TAIL, .4, .43, -.1, -.85, -1.55];
  for (let z = TAIL; z < NOSE; z += .013) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - RA * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .065, rear: .07, pick: (id, z, y, x) => {
    if (id === 'side' && (inPoly(z, y, WIN) || inPoly(z, y, QUARTER))) return 'glass';
    if (id === 'roofo' || id === 'roofc') { const s = SCREEN(x), r = REAR(x); if (z < s[0] && z > s[1]) return 'glass'; if (z < r[0] && z > r[1] && x < .52) return 'glass'; }
    return 'paint';
  }});
}

const shield = (g, w, h) => { const path = () => { g.beginPath(); g.moveTo(w * .1, h * .05); g.lineTo(w * .9, h * .05); g.lineTo(w * .9, h * .62); g.quadraticCurveTo(w * .82, h * .9, w * .5, h * .97); g.quadraticCurveTo(w * .18, h * .9, w * .1, h * .62); g.closePath(); };
  path(); g.fillStyle = '#f2cf1e'; g.fill(); g.fillStyle = '#1d8a3c'; g.fillRect(w * .12, h * .07, w * .26, h * .06); g.fillStyle = '#c8261a'; g.fillRect(w * .62, h * .07, w * .26, h * .06); g.fillStyle = '#121212'; g.font = `900 ${h * .62}px "Segoe UI Symbol",Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♞', w / 2, h * .46); g.font = `900 ${h * .17}px Arial`; g.fillText('S  F', w / 2, h * .82); };

// Borrani wire wheel: polished rim, two dishes of crossed spokes, and the three-eared knock-off
function wheel(M, K) {
  const g = new THREE.Group();
  const T = tyreParts([[-.064, .214], [-.086, .232], [-.102, .272], [-.096, .305], [-.078, .325], [-.048, .3325], [0, .3345], [.048, .3325], [.078, .325], [.096, .305], [.102, .272], [.086, .232], [.064, .214]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 80, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1, k] of [[.33, .39, .4], [.405, .46, -.4], [.475, .525, 0], [.54, .595, .4], [.61, .67, -.4]]) ribs.push(T.block([[a, s0], [a + d * .88, s0], [a + d * (.88 + k), s1], [a + d * k, s1]], .004, {nu: 2, nv: 1, ch: .06})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const polished = phys({color: 0xe2e4e2, metalness: 1, roughness: .16}), spoke = phys({color: 0xd4d6d4, metalness: .95, roughness: .26});
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 96).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.218, -.064], [.205, -.05], [.188, -.035], [.185, .03], [.2, .058], [.218, .068], [.224, .08], [.214, .084], [.2, .074], [.184, .062], [.172, .045], [.17, .02]], polished);
  const spokes = [], rod = (a, b, r) => { const d = b.clone().sub(a), c = new THREE.CylinderGeometry(r, r, d.length(), 5, 1, true); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); c.translate(...a.clone().add(b).multiplyScalar(.5).toArray()); spokes.push(c); };
  const at = (x, r, a) => new THREE.Vector3(x, Math.cos(a) * r, Math.sin(a) * r);
  for (const [n, x0, r0, x1, tw, off] of [[24, .075, .045, .038, .75, 0], [24, .075, .045, .038, -.75, .13], [24, -.005, .07, .015, .45, .06], [24, -.005, .07, .015, -.45, .19]]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + off; const hub=at(x0,r0,a),rim=at(x1,.179,a+tw);rod(hub,rim,.0020);const nipple=rim.clone().lerp(hub,.075);rod(rim,nipple,.0033); }
  K.add(T.merge(spokes), spoke, 0, 0, 0, g);
  lathe([[.08, -.02], [.074, .0], [.05, .02], [.048, .07], [.052, .078], [.038, .084], [.03, .1], [.014, .112], [.001, .114]], polished);
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2, e = K.box(.012, .062, .017, polished, .098, Math.cos(a) * .042, Math.sin(a) * .042, .008, g); e.rotation.x = a; }
  K.add(new THREE.CircleGeometry(.015, 24), phys({color: 0xf2cf1e, roughness: .3}), .1148, 0, 0, g).rotation.y = PI / 2;
  K.add(new THREE.CircleGeometry(.16, 48), M.dark, -.04, 0, 0, g).rotation.y = PI / 2; K.torus(.13, .022, M.iron, -.025, 0, 0, 'x', g);
  return g;
}

export function build(M, {paint = 'navy'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, label} = K;
  const COL = {navy: [0x182c60, .48, .22], rosso: [0x9c0f12, .12, .22], silver: [0xc3c8ca, .75, .26]};
  if (!COL[paint]) paint = 'navy';
  const [hex, metal, rough] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough * 0.94, clearcoat: 1, clearcoatRoughness: 0.065, envMapIntensity: 1.48}),
    chr = M.chrome, glass = M.glass, S = skin(), {sideX, topY, noseZ, tailZ} = S;
  glass.color.set(0x55696b); glass.opacity = .30; glass.metalness=0;glass.roughness=.045;glass.clearcoatRoughness=.035;
  add(S.geo.paint, body); add(S.geo.glass, glass).castShadow = false; add(S.geo.under, M.dark);
  const seam = phys({color: 0x04060c, roughness: .6}), line = (pts, r = .0027, m = seam) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const mesh = (P, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return add(g, m); };
  const onNose = (x, y, o) => [x, y, noseZ(x, y) + o], onTail = (x, y, o) => [x, y, tailZ(x, y) - o];
  const dome = (r, x, y, z, m, flat = .5, back = false) => add(new THREE.SphereGeometry(r, 32, 12, 0, PI * 2, 0, PI / 2).rotateX(back ? -PI / 2 : PI / 2).scale(1, 1, flat), m, x, y, z);

  for (const sd of [-1, 1]) {
    for (const w of [WIN, QUARTER]) tube(onSide(sd, round(w), .003), .0078, chr, {closed: true, bend: .006});
    tube(run(.39, -.1, 20).map(z => [sd * (X7(z) + .006), Y7(z) + .005, z]), .0095, chr, {bend: .01});
    tube(run(-.1, -.86, 30).map(z => [sd * (X7(z) + .006), Y7(z) + .002, z]), .0048, chr, {bend: .01});
    line(onSide(sd, run(0, 1, 8).map(t => [.15 - t * .075, .932 + t * .15]), .004), .004, chr);
    // arch lips, the bright waist moulding, sill strip over a black belly
    for (const c of [ZF, ZR]) tube(run(.02, PI - .02, 48).map(t => { const z = c - RA * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .004), s[1] + .004, z]; }), .0085, body, {bend: .006});
    line(onSide(sd, run(ZF - .43, ZR + .43, 50).map(z => [z, .6]), .004), .0078, chr);
    tube(run(ZF - .42, ZR + .42, 30).map(z => [sd * (sideX(z, .285) + .002), .285, z]), .0075, chr, {bend: .02});
    tube(run(ZF - .43, ZR + .43, 20).map(z => [sd * (W(z) - .095), .222, z]), .03, M.black, {bend: .02});
    // the slanted louvres in the front wing, and the coachbuilder's badge below
    for (let k = 0; k < 8; k++) { const z = .9 - k * .043; line(onSide(sd, run(0, 1, 6).map(t => [z - t * .05, .668 + t * .1]), .003), .0085, M.dark); }
    label(.13, .062, (g, w, h) => { g.fillStyle = '#dfe2e0'; g.font = `700 ${h * .62}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♛', w / 2, h * .32); g.font = `700 ${h * .3}px Georgia`; g.fillText('pininfarina', w / 2, h * .8, w * .95); }, sd * (sideX(.72, .47) + .006), .47, .72, {ry: sd * PI / 2, metal: .8, rough: .25});
    // door: shut line, handle, lock; indicator on the wing
    line(onSide(sd, [[.44, .88], [.455, .75], [.46, .55], [.45, .39], [.41, .325], [.2, .315], [-.45, .315], [-.58, .33], [-.64, .41], [-.65, .6], [-.645, .8], [-.63, .91]]));
    { const y = .8, z = -.5, x = sideX(z, y); box(.01, .028, .13, M.dark, sd * x, y, z, .004); tube([[sd * (x + .004), y, z + .06], [sd * (x + .024), y + .002, z + .035], [sd * (x + .024), y + .002, z - .058]], .0085, chr, {bend: .02}); cyl(.009, .009, .008, chr, sd * (sideX(z - .09, .765) + .003), .765, z - .09, 'x', 16); }
    { const z = 1.72, y = .66, x = sideX(z, y); box(.014, .026, .06, M.amber, sd * (x + .003), y, z, .008); box(.01, .034, .07, chr, sd * x, y, z, .008); }
    if (sd > 0) { const z = .34, x = sideX(z, .89); tube([[x - .01, .895, z], [x + .045, .95, z - .015]], .012, chr); const g = new THREE.Group(); g.position.set(x + .06, .975, z - .02); K.root.add(g); add(new THREE.SphereGeometry(.05, 28, 16, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1.1, .9, 1.25), chr, 0, 0, 0, g); add(new THREE.CircleGeometry(.048, 32).scale(1.1, .9, 1), M.alloy, 0, 0, -.001, g); }
    // headlamps in the wing fronts, with the small round lamps under them
    { const x = sd * .562, y = .668, z = noseZ(x, y) + .05; add(new THREE.LatheGeometry([[.07, -.16], [.103, -.08], [.112, 0], [.104, .012]].map(p => V2(...p)), 48).rotateX(PI / 2), body, x, y, z - .014); torus(.098, .0105, chr, x, y, z, 'z', undefined, 64); K.lamp(.089, x, y, z - .006, {rings: 2});
      for (let k = -3; k <= 3; k++) box(.0018, .165 * Math.cos(k * .38), .002, M.alloy, x + k * .022, y, z + .027 * Math.cos(k * .42) - .001, .001); }
    { const x = sd * .625, y = .495, z = noseZ(x, y); cyl(.034, .034, .05, chr, x, y, z - .006, 'z', 28); dome(.028, x, y, z + .019, M.lens, .6); }
    // wipers
    line([[sd * .22 + .12, topY(.39, .3) + .018, .385], [sd * .22 - .24, topY(.28, .3) + .022, .28]], .0055, chr);
    cyl(.011, .011, .03, chr, sd * .22 + .14, topY(.42, .34) + .006, .42, 'y', 12);
    line(onTop(run(2.1, .5, 44).map(z => [sd * (X6(z) - .035), z])), .0028);
  }
  // screen and rear window surrounds
  for (const [fn, hw, k] of [[SCREEN, .628, 0], [SCREEN, .536, 1], [REAR, .512, 0], [REAR, .512, 1]]) tube(run(-1, 1, 36).map(u => { const x = u * hw, z = fn(x)[k]; return [x, topY(z, x) + .003, z]; }), .0085, chr, {bend: .01});
  for (const sd of [-1, 1]) tube(run(0, 1, 18).map(t => { const x = sd * .517, a = REAR(x), z = a[0] + (a[1] - a[0]) * t; return [x, topY(z, x) + .003, z]; }), .0082, chr, {bend: .01});
  // bonnet scoop: low and wide, rising to an open mouth
  { const rows = run(.52, 1.12, 20).map(z => { const t = (z - .52) / .6, lift = .062 * Math.min(1, t * 1.5) ** 1.3, hw = .15 + .075 * t; return run(-1, 1, 24).map(u => { const x = u * hw; return [x, topY(z, x) + .001 + lift * Math.max(0, 1 - Math.abs(u) ** 4), z]; }); });
    const P = []; for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < 24; k++) P.push(...rows[i][k], ...rows[i][k + 1], ...rows[i + 1][k + 1], ...rows[i][k], ...rows[i + 1][k + 1], ...rows[i + 1][k]); mesh(P, body);
    const lip = rows[rows.length - 1], Q = []; for (let k = 0; k < 24; k++) { const a = lip[k], b = lip[k + 1], c = [b[0], topY(1.12, b[0]), 1.115], d = [a[0], topY(1.12, a[0]), 1.115]; Q.push(a[0], a[1], 1.115, b[0], b[1], 1.115, ...c, a[0], a[1], 1.115, ...c, ...d); } mesh(Q, M.dark); tube(lip, .006, body, {bend: .01}); }
  line(onTop(run(-.42, .42, 18).map(x => [x, 2.09]), .002), .0027);
  // the badge on the nose
  label(.05, .068, shield, 0, topY(1.9, 0) + .004, 1.9, {rx: -PI / 2 + .2, px: 256});
  // the mouth: a wide rounded rectangle laid on the nose, egg-crate inside, a driving lamp at each end, the horse in the middle
  { const hw = y => .5 - Math.max(0, Math.abs(y - .488) - .062) * 1.4;
    const opening=[[ -hw(.388),.388],[hw(.388),.388],[.5,.426],[.5,.55],[hw(.588),.588],[-hw(.588),.588],[-.5,.55],[-.5,.426]];
    frontGrille(K,S.geo.cap,body,M.dark,M.iron,NOSE,[opening],.040);
    const edge = [...run(-1, 1, 40).map(u => onNose(u * hw(.388), .388, .012)), ...run(.388, .588, 8).map(y => onNose(hw(y), y, .012)), ...run(1, -1, 40).map(u => onNose(u * hw(.588), .588, .012)), ...run(.588, .388, 8).map(y => onNose(-hw(y), y, .012))];
    tube(edge, .0105, chr, {closed: true, bend: .006});
    for (const y of run(.42, .556, 4)) tube(run(-1, 1, 36).map(u => onNose(u * (hw(y) - .01), y, -.014)), .0032, M.alloy, {bend: .004});
    for (const x of run(-.45, .45, 20)) tube(run(.394, .582, 8).map(y => onNose(x, y, -.012)), .0028, M.alloy, {bend: .004});
    for (const sd of [-1, 1]) { const x = sd * .405, y = .488, z = noseZ(x, y) + .035; cyl(.083, .083, .06, chr, x, y, z - .022, 'z', 40); torus(.074, .008, chr, x, y, z + .01, 'z', undefined, 48); dome(.071, x, y, z + .008, M.lens, .38); }
    label(.075, .095, (g, w, h) => { g.fillStyle = '#e6e9e7'; g.font = `900 ${h * .9}px "Segoe UI Symbol",Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♞', w / 2, h / 2); }, 0, .49, noseZ(0, .49) + .024, {px: 256, metal: .9, rough: .2}); }
  // slim front bumper, the valance slots under it
  { const y = .345, half = sd => [[sd * (W(1.86) - .004), y + .008, 1.86], [sd * (W(2.05) + .006), y + .004, 2.06], [sd * .62, y, noseZ(.62, y) + .045], [sd * .42, y, noseZ(.42, y) + .062], [sd * .2, y, noseZ(.2, y) + .068]];
    tube([...half(-1), [0, y, noseZ(0, y) + .07], ...half(1).reverse()], .0255, chr, {bend: .12}); }
  for (const sd of [-1, 1]) box(.27, .036, .03, M.dark, sd * .19, .27, noseZ(.19, .27) + .004, .014);
  // rear: boot lid line, script, filler flap, the two half bumpers carrying the lamps, plate, four pipes
  line(onTop([[-.36, -1.62], [.36, -1.62]], .002)); for (const sd of [-1, 1]) line(onTop(run(-1.62, -2.16, 24).map(z => [sd * (.36 - Math.max(0, -z - 1.9) * .35), z])));
  line(onTop(run(-1, 1, 20).map(u => [u * .27, -2.16])));
  label(.3, .06, (g, w, h) => { g.fillStyle = '#e4e7e5'; g.font = `italic 700 ${h * .72}px "Segoe Script","Brush Script MT",cursive`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Superamerica', w / 2, h / 2, w * .96); }, 0, topY(-2.04, 0) + .004, -2.04, {rx: -PI / 2 - .38, ry: PI, metal: .8, rough: .2});
  line(onTop(run(0, PI * 2, 30).map(t => [.46 + Math.cos(t) * .068, -1.68 + Math.sin(t) * .078]), .0015), .0026, chr);
  for (const sd of [-1, 1]) {
    const y = .515, p = [[sd * (sideX(-1.86, y) + .012), y, -1.86], [sd * (sideX(-2.1, y) + .022), y, -2.1], [sd * (W(-2.28) - .02), y, -2.3], [sd * .45, y, tailZ(.4, y) - .055], [sd * .2, y, tailZ(.2, y) - .055]];
    tube(p, .036, chr, {bend: .13});
    for (const [x, r, m] of [[.455, .037, M.amber], [.355, .042, M.red]]) { const z = tailZ(x, .52) - .1; cyl(r + .01, r + .016, .075, chr, sd * x, y, z + .03, 'z', 32); torus(r + .003, .006, chr, sd * x, y, z - .008, 'z', undefined, 32); dome(r, sd * x, y, z - .008, m, .5, true); }
    for (const dx of [0, .085]) { const x = sd * (.4 + dx); cyl(.029, .029, .24, chr, x, .275, TAIL + .045, 'z'); add(new THREE.CircleGeometry(.023, 24), M.dark, x, .275, TAIL - .076).rotation.y = PI; tube([[x, .275, TAIL + .16], [sd * .4, .3, -1.8]], .026, M.iron); }
  }
  const plate = t => (g, w, h) => { g.fillStyle = '#101112'; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.strokeStyle = '#e8e8e2'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#eceae2'; g.font = '700 78px "Arial Narrow",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4, w * .86); };
  { const z = tailZ(0, .49) - .025; box(.34, .14, .02, M.black, 0, .49, z + .01, .006); label(.32, .085, plate('VQ · 400'), 0, .49, z - .002, {ry: PI}); }
  { const z = noseZ(0, .3) + .09; label(.34, .08, plate('VQ · 400'), 0, .27, z - .02); }
  box(1.0, .09, .08, M.dark, 0, .28, NOSE - .09, .02); box(.9, .1, .3, M.iron, 0, .33, -2.0, .05);
  // cabin: tan hide, black dash with two big dials and the cluster, wood-rim wheel on three alloy spokes
  const hide = phys({color: 0xb4762f, roughness: .52, clearcoat: .3, map: grain('#ded8d0', ['rgba(255,250,240,.22)', 'rgba(110,80,50,.2)'], 5000, 1.8, {repeat: [3, 3]})}),
    wood = phys({color: 0x8a4a18, roughness: .22, clearcoat: 1, map: grain('#d8c4a8', ['rgba(255,225,180,.35)', 'rgba(70,35,10,.4)'], 1400, 5, {repeat: [6, 1]})}), dash = phys({color: 0x0e0f10, roughness: .6});
  hide.bumpMap=hide.map;hide.bumpScale=.0012;hide.sheen=.2;hide.sheenRoughness=.72;wood.bumpMap=wood.map;wood.bumpScale=.00035;
  box(1.28, .04, 1.1, phys({color: 0x10162a, roughness: .95}), 0, .36, -.2); box(1.04, .04, .4, hide, 0, .37, -.85); box(1.06, .52, .05, hide, 0, .63, -1.0);
  for (const sd of [-1, 1]) { box(.025, .54, .92, hide, sd * .655, .63, -.2, .012); box(.07, .05, .5, hide, sd * .62, .72, -.2, .022); tube([[sd * .638, .82, -.05], [sd * .62, .82, -.16]], .008, chr); cyl(.018, .018, .02, chr, sd * .635, .7, .1, 'x', 16); }
  box(1.3, .15, .24, dash, 0, .83, .24, .06); box(1.28, .12, .1, dash, 0, .72, .2, .03);
  const dial = (x, y, r, z) => { add(new THREE.CircleGeometry(r, 32), M.dark, x, y, z).rotation.y = PI; torus(r + .002, .0045, chr, x, y, z - .001); line([[x, y, z - .004], [x - r * .5, y + r * .55, z - .004]], .0024, M.lens); for (let k = 0; k < 9; k++) { const a = -.5 + k * .52; line([[x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, z - .003], [x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92, z - .003]], .0015, M.lens); } };
  dial(.45, .84, .07, .117); dial(.24, .84, .07, .117);
  for (const [x, y] of [[.07, .82], [-.02, .82], [-.11, .82], [.025, .74], [-.065, .74]]) dial(x, y, .033, .117);
  const helm = new THREE.Group(); { const w = helm; w.position.set(.35, .855, -.06); w.rotation.x = .36; K.root.add(w); torus(.185, .0165, wood, 0, 0, 0, 'z', w, 80); torus(.168, .004, M.alloy, 0, 0, .006, 'z', w, 64);
    for (const a of [.06, PI - .06, -PI / 2]) { const s = box(.15, .026, .007, M.alloy, Math.cos(a) * .098, Math.sin(a) * .098, .005, .003, w); s.rotation.z = a; }
    cyl(.05, .056, .03, M.alloy, 0, 0, .008, 'z', 32, w); label(.066, .066, (g, W2) => { g.fillStyle = '#f2cf1e'; g.beginPath(); g.arc(W2 / 2, W2 / 2, W2 / 2, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = `900 ${W2 * .78}px "Segoe UI Symbol",Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♞', W2 / 2, W2 * .52); }, 0, 0, -.009, {ry: PI, px: 256, par: w}); tube([[0, 0, .025], [0, 0, .24]], .019, M.black, {par: w}); }
  box(.2, .22, .85, hide, 0, .49, -.28, .06); box(.075, .05, .12, M.alloy, 0, .62, -.42, .014); tube([[0, .6, -.05], [.015, .76, -.14]], .008, chr); add(new THREE.SphereGeometry(.025, 18, 12), wood, .015, .775, -.147);
  for (const x of [-.37, .37]) { box(.45, .13, .48, hide, x, .5, -.47, .062); const b = new THREE.Group(); b.position.set(x, .77, -.76); b.rotation.x = -.22; K.root.add(b); box(.43, .45, .1, hide, 0, 0, 0, .05, b); for (let k = -4; k <= 4; k++) { tube([[k * .036, -.17, .05], [k * .036, .17, .05]], .01, hide, {par: b}); tube([[x + k * .036, .565, -.65], [x + k * .036, .565, -.3]], .01, hide); } }
  // Fine seat piping and period switchgear.
  for(const x of [-.37,.37])for(const sd of [-1,1])tube([[x+sd*.19,.56,-.67],[x+sd*.21,.56,-.47],[x+sd*.18,.56,-.26]],.004,hide,{bend:.035,cap:false});
  for(let i=0;i<3;i++)cyl(.008,.008,.015,chr,-.20-i*.055,.75,.116,'z',12);

  // axles and silencers
  cyl(.03, .03, 1.2, M.iron, 0, .31, ZF, 'x'); cyl(.045, .045, 1.2, M.iron, 0, TR, ZR, 'x'); for (const x of [-.3, .3]) cyl(.07, .07, .7, M.iron, x, .28, -.5, 'z');
  { const y = topY(-.14, 0); tube([[0, y - .005, -.14], [0, y - .055, -.15]], .005, chr); box(.16, .05, .025, chr, 0, y - .075, -.155, .018); }
  const w = wheel(M, K);
  const wheels = [];
  for (const sd of [-1, 1]) for (const [z, x] of [[ZF, XF], [ZR, XR]]) { const c = w.clone(); c.position.set(sd * x, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, name: 'Ferrari 400 Superamerica', sub: '1962 coupé aerodinamico · from your photos · ' + paint, length: 4.65, height: 1.35, centre: .55, road: true,
    cockpit: {eye: [.34, 1.15, -.52], look: [.34,.88,2.2], fov: 70}};
}
