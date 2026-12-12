// Ford GT40, from the owner's photos: one lofted skin, very low.
// Flush trapezoid headlamp covers on the wings with a covered driving lamp under each; a wide open radiator mouth between two slot ducts;
// the raised bonnet lid with its wide outlet and two small ducts; doors cut into the roof, the roof bubble over the driver; deep intakes
// behind the doors; a glazed engine deck with two humps; a stubby kicked-up tail with two round lamps a side, riveted mesh panels and two
// big exhausts through the middle; dished alloy wheels with a three-eared nut. Right-hand drive.
// The game's liveries (stripes, race numbers) are painted on it; paint is a name or the livery as JSON.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const ZF = 1.2, ZR = -1.21, NOSE = 1.98, TAIL = -1.9, AR = [.372, .405], TRF = .31, TRR = .345;
const SBC = .76, SBS = .48, ST = .17, RB = -.5;   // screen base (centre, and the pillar foot), screen top, back of the roof

const W = curve([[-1.9, .85], [-1.7, .885], [-1.2, .9], [-.7, .86], [-.2, .84], [.5, .845], [1.2, .89], [1.6, .875], [1.84, .83], [1.98, .72]]),
  YB = curve([[-1.9, .27], [-1.76, .2], [-1.55, .13], [1.6, .125], [1.85, .14], [1.98, .17]]),
  YK = curve([[-1.9, .5], [-1.2, .5], [-.4, .4], [.4, .4], [1.2, .45], [1.98, .27]]),
  YW = curve([[-1.9, .62], [-1.6, .63], [-1.2, .70], [-.7, .62], [-.2, .57], [.5, .57], [1.2, .62], [1.6, .53], [1.85, .42], [1.98, .32]]),
  X6 = curve([[-1.9, .73], [-1.2, .68], [-.6, .70], [-.45, .72], [.5, .72], [.9, .68], [1.2, .66], [1.6, .68], [1.98, .56]]),
  Y6 = curve([[-1.9, .70], [-1.6, .73], [-1.2, .80], [-.8, .795], [-.5, .725], [.45, .69], [.75, .70], [1.2, .745], [1.5, .665], [1.75, .55], [1.98, .36]]),
  X7 = pieces([[SBS, .66], [.9, .52], [1.6, .48], [1.98, .36]], [[ST, .47], [SBS, .66]], [[RB, .49], [ST, .47]], [[TAIL, .52], [-1.2, .47], [RB, .49]]),
  Y7 = pieces([[SBS, .69], [.75, .675], [1.2, .655], [1.6, .575], [1.98, .35]], [[ST, .925], [SBS, .69]], [[RB, .915], [-.15, .945], [ST, .925]], [[TAIL, .70], [-1.5, .755], [-1.0, .835], [-.65, .87], [RB, .915]]),
  X8 = pieces([[SBC, .36], [1.2, .34], [1.98, .22]], [[ST, .28], [SBC, .36]], [[RB, .30], [ST, .28]], [[TAIL, .36], [RB, .30]]),
  Y8 = pieces([[SBC, .695], [1.2, .635], [1.6, .545], [1.98, .345]], [[ST, .965], [.5, .835], [SBC, .695]], [[RB, .95], [-.15, .985], [ST, .965]], [[TAIL, .70], [-1.5, .765], [-1.0, .85], [-.65, .89], [RB, .95]]);

const archAt = z => { for (const [c, r, a] of [[ZF, TRF, AR[0]], [ZR, TRR, AR[1]]]) { const d = Math.abs(z - c); if (d < a) return r + Math.sqrt(a * a - d * d) * .97; } return 0; };

function section(z) {
  const w = W(z), a = archAt(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .012), yw = Math.max(YW(z), yc + .022), xw = Math.min(X6(z) + .1, w - .025),
    sill = [w - .08, bo], c = [w, yc], sh = [w - .012, yw - .03], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .025), Math.max(Y6(z), yw + .012)], p7 = [Math.min(X7(z), p6[0] - .015), Y7(z)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y8(z) + .007],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SBS && z > RB;
  return [arc2('low', 8, sill, [w + .004, bo + (yc - bo) * .25], c), arc2('up', 10, c, mid(c, sh, .014), sh), arc2('sh', 7, sh, [w - .02, yw + .01], top),
    arc2('led', 6, top, mid(top, p6, 0, .018), p6), arc2('side', 18, p6, mid(p6, p7, cab ? .035 : 0, cab ? .004 : .008), p7),
    arc2('roofo', 8, p7, cab ? [p7[0] - (p7[0] - p8[0]) * .22, Math.max(p7[1], p8[1]) + .028] : mid(p7, p8, 0, .004), p8), arc2('roofc', 16, p8, mid(p8, p9, 0, .002), p9)];
}

const WIN = [[.41, .70], [.15, .9], [0, .918], [-.38, .895], [-.37, .70]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * Math.min(1, x / .66) ** 2, inDeck = (z, x) => z < -.6 && z > -1.04 && x < .34;

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SBC, SBS, ST, RB, -.6, -1.04]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  for (const [c, a] of [[ZF, AR[0]], [ZR, AR[1]]]) for (let i = 0; i <= 48; i++) zs.push(c - (a + .012) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .02, rear: .012, wellX: .52, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, y, WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && (inScreen(z, x) || inDeck(z, x))) return 'glass';
    return 'paint';
  }});
}

const roundel = num => canvasTex(256, 256, g => { g.fillStyle = '#f4f2ea'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#141414'; g.font = '900 160px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 128, 138, 200); });
const tag = (word, bg, fg) => canvasTex(256, 80, g => { g.fillStyle = bg; g.fillRect(0, 0, 256, 80); g.fillStyle = fg; g.font = '900 52px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 128, 43, 236); });
const gulfDisc = () => canvasTex(256, 256, g => { g.fillStyle = '#1c2f55'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#e0612a'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.fillStyle = '#1c2f55'; g.font = '900 78px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Gulf', 128, 134); });
const dialFace = () => canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e4e6da';
  for (let i = 0; i < 33; i++) { const a = PI * .75 + PI * 1.5 * i / 32, b = i % 4 === 0; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * (b ? 86 : 98), 128 + Math.sin(a) * (b ? 86 : 98)); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } });

// a dished alloy wheel: polished lip, a slotted centre, a three-eared nut; wide tyres
function wheel(M, K, rim, centre, nut, r, wide) {
  const g = new THREE.Group(), h = wide / 2;
  const T = tyreParts([[-h * .72, .208], [-h * .93, .228], [-h, r - .06], [-h * .96, r - .022], [-h * .76, r - .004], [-h * .3, r], [h * .3, r], [h * .76, r - .004], [h * .96, r - .022], [h, r - .06], [h * .93, .228], [h * .72, .208]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.38, .44], [.46, .495], [.505, .54], [.56, .62]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 64).rotateZ(-PI / 2), m, 0, 0, 0, g);
  const face = h * .72;
  lathe([[.214, -h * .7], [.2, face - .08], [.214, face], [.21, face + .014], [.193, face + .01], [.172, face - .02], [.158, face - .055]], rim);
  lathe([[.16, face - .055], [.12, face - .048], [.06, face - .03], [.001, face - .03]], centre);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, s = new THREE.Shape(); s.moveTo(-.013, .082); s.lineTo(-.024, .136); s.quadraticCurveTo(0, .15, .024, .136); s.lineTo(.013, .082); s.closePath();
    K.add(new THREE.ShapeGeometry(s).rotateZ(a).rotateY(PI / 2), M.dark, face - .028 - .014, 0, 0, g); }
  K.cyl(.05, .056, .03, centre, face - .02, 0, 0, 'x', 28, g);
  K.cyl(.028, .032, .05, nut, face + .008, 0, 0, 'x', 20, g);
  for (let i = 0; i < 3; i++) { const e = new THREE.Group(); e.rotation.x = i / 3 * PI * 2; g.add(e); K.box(.016, .075, .022, nut, face + .012, .055, 0, .006, e); }
  K.cyl(.015, .015, .012, M.dark, face + .036, 0, 0, 'x', 16, g);
  return g;
}

const PRESET = {white: {base: '#ece8dc', twin: '#1f3f8a', num: '2', helmet: '#1f3f8a'}, black: {base: '#1c1d1f', stripe: '#b9bcc0', pin: '#55585c', num: '1', helmet: '#b9bcc0'},
  gulf: {base: '#a9cbdd', stripe: '#e0612a', pin: '#1c2f55', num: '6', gulf6: 1, helmet: '#1d3a6a'}, green: {base: '#23492f', stripe: '#e3c94a', pin: '#102216', num: '44'}};

export function build(M, {paint = 'gulf'} = {}) {
  const L = paint[0] === '{' ? JSON.parse(paint) : PRESET[paint] || PRESET.gulf;
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const gloss = color => phys({color, metalness: .06, roughness: .2, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2});
  const body = gloss(L.base), alu = phys({color: 0xc4c7c8, metalness: .85, roughness: .34});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x5a6c74); glass.opacity = .34;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.under, M.dark);
  for (const g of [S.geo.glass, S.geo.pane]) add(g, glass).castShadow = false;
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const back = (x, y) => { let z = TAIL; for (; z < 0; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = (m, f = -2) => { m.polygonOffset = true; m.polygonOffsetFactor = f; return m; };
  const darkC = coat(M.dark.clone());
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .15, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false, side: THREE.DoubleSide});
  // a decal lying on the top of the body, read from the front, and one on a flank
  const onDeck = (m, x, z, w, l) => sheet((u, v) => { const px = x + w * (u - .5), pz = z + l * (.5 - v); return [px, topY(pz, px) + .008, pz]; }, [12, 10], m, 8);
  const onFlank = (m, sd, z, y, w, h) => sheet((u, v) => { const pz = z + sd * w * (.5 - u), py = y + h * (v - .5); return [sd * (sideX(pz, py) + .008), py, pz]; }, [14, 14], m, 8);
  const rect = (face, dz, x0, x1, y0, y1, m, o = .004) => sheet((u, v) => { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * v; return [x, y, face(x, y) + dz * o]; }, [16, 6], m, 4);
  const frame = (face, dz, x0, x1, y0, y1, r, m, o = .008) => tube([...run(0, 1, 10).map(u => [x0 + (x1 - x0) * u, y0]), ...run(0, 1, 6).map(v => [x1, y0 + (y1 - y0) * v]), ...run(1, 0, 10).map(u => [x0 + (x1 - x0) * u, y1]), ...run(1, 0, 6).map(v => [x0, y0 + (y1 - y0) * v])]
    .map(([x, y]) => [x, y, face(x, y) + dz * o]), r, m, {closed: true, bend: .012});

  // ---- stripes over the top: a single one with its edging, or twins; broken at the screen and the deck glass
  { const spans = [[SBC + .012, NOSE - .045], [RB + .005, ST - .008], [TAIL + .012, -1.055]];
    const lay = (x0, x1, col, lift, ro) => { const m = coat(gloss(col), -ro); for (const [z0, z1] of spans) sheet((u, v) => { const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * v; return [x, topY(z, x) + lift, z]; }, [8, 60], m, ro); };
    if (L.stripe) { lay(-.15, .15, L.stripe, .004, 3); for (const sd of [-1, 1]) lay(sd * .15, sd * .172, L.pin || L.stripe, .0055, 4); }
    if (L.twin) for (const sd of [-1, 1]) lay(sd * .12, sd * .21, L.twin, .004, 3);
    // the Gulf car's orange runs round the tip of the nose
    if (L.gulf6) rect(front, 1, -.58, .58, .352, .392, coat(gloss(L.stripe), -3), .005);
  }

  // ---- the nose: the open radiator mouth with its core and bar, a slot duct each side, the covered driving lamps at the corners
  rect(front, 1, -.43, .43, .165, .33, darkC);
  for (let y = .185; y < .32; y += .02) line(run(-.4, .4, 24).map(x => [x, y, front(x, y) + .007]), .0022, M.iron);
  for (let x = -.38; x <= .39; x += .04) line([.175, .25, .322].map(y => [x, y, front(x, y) + .007]), .0016, M.iron);
  line(run(-.42, .42, 24).map(x => [x, .235, front(x, .235) + .016]), .012, M.black);
  frame(front, 1, -.435, .435, .162, .335, .012, body);
  for (const sd of [-1, 1]) {
    rect(front, 1, Math.min(sd * .485, sd * .56), Math.max(sd * .485, sd * .56), .175, .32, darkC);
    frame(front, 1, Math.min(sd * .48, sd * .565), Math.max(sd * .48, sd * .565), .17, .325, .009, body);
    const a = Math.min(sd * .62, sd * .75), b = Math.max(sd * .62, sd * .75);
    rect(front, 1, a, b, .2, .34, darkC);
    { const x = sd * .665, y = .265; add(new THREE.CircleGeometry(.047, 28), M.lens, x, y, front(x, y) + .012); torus(.05, .006, chr, x, y, front(x, y) + .014, 'z', K.root, 28); add(new THREE.CircleGeometry(.013, 14), M.amber, sd * .728, .3, front(sd * .728, .3) + .012); }
    rect(front, 1, a, b, .2, .34, glass, .03);
    frame(front, 1, a, b, .2, .34, .006, M.black, .032);
    // the headlamp cover: a flush trapezoid on the wing, wider at the back, the lamp under it, a black surround with its screws
    { const at = (u, v, o) => { const z = 1.82 - .36 * v, x0 = .555 + .02 * v, x1 = .755 + .085 * v, x = sd * (x0 + (x1 - x0) * u); return [x, topY(z, x) + o, z]; };
      sheet((u, v) => at(u, v, .006), [12, 12], darkC, 4);
      { const z = 1.67, x = sd * .675, y = topY(z, x); const l = K.lamp(.07, x, y - .004, z, {rings: 3}); l.rotation.x = -(PI / 2 - .48); box(.13, .012, .1, alu, x, y - .012, z, .004).rotation.x = .48; }
      sheet((u, v) => at(u, v, .014 + .022 * Math.sin(PI * u) * Math.sin(PI * v)), [12, 12], glass, 5);
      const edge = [...run(0, 1, 8).map(u => [u, 0]), ...run(0, 1, 8).map(v => [1, v]), ...run(1, 0, 8).map(u => [u, 1]), ...run(1, 0, 8).map(v => [0, v])];
      tube(edge.map(([u, v]) => at(u, v, .014)), .008, M.black, {closed: true, bend: .012});
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1], [.5, 0], [.5, 1], [0, .5], [1, .5]]) add(new THREE.SphereGeometry(.006, 8, 6), chr, ...at(u, v, .021)); }
    // the small triangular ducts in the wings, and the pins of the bonnet lid
    { const x = sd * .505, z = 1.1; sheet((u, v) => { const px = x + sd * (u - .5) * .1 * (1 - v), pz = z - .05 + .11 * v; return [px, topY(pz, px) + .006, pz]; }, [4, 6], darkC, 4); }
    add(new THREE.SphereGeometry(.014, 12, 8), chr, ...onTop([[sd * .4, 1.62]], .006)[0]);
  }
  // the bonnet lid, its wide outlet and the lip behind it
  line(onTop([...run(-.42, .42, 20).map(x => [x, .93]), ...run(.93, 1.74, 16).map(z => [.42 - .04 * (z - .93), z]), ...run(.38, -.38, 20).map(x => [x, 1.75]), ...run(1.74, .93, 16).map(z => [-.42 + .04 * (z - .93), z])]), .003);
  sheet((u, v) => { const x = -.34 + .68 * u, z = 1.4 + .085 * v; return [x, topY(z, x) + .007, z]; }, [20, 4], darkC, 6);
  tube(onTop(run(-.34, .34, 20).map(x => [x, 1.392]), .007), .008, body, {bend: .02});

  for (const sd of [-1, 1]) {
    // the side window in its frame, the sliding pane's split, the screen pillar
    tube(onSide(sd, run(0, 1, 40).map(t => { const i = Math.min(4, Math.floor(t * 5)), f = t * 5 - i, a = WIN[i], b = WIN[(i + 1) % 5]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }), .004), .009, M.black, {closed: true, bend: .012});
    line(onSide(sd, [[-.12, .9], [-.14, .71]], .006), .004, chr);
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .006), Y7(z) + .006, z]), .012, body, {bend: .01});
    // the door, cut up into the roof
    line(onSide(sd, [[.53, .69], [.55, .55], [.53, .4], [.45, .34], [-.3, .34], [-.38, .42], [-.43, .7]]));
    line([...onTop([[sd * .66, .47], [sd * .5, .35], [sd * .33, .2], [sd * .27, .1], [sd * .27, -.34], [sd * .34, -.42], [sd * .48, -.44], [sd * .62, -.43]])]);
    box(.008, .016, .09, chr, sd * (sideX(-.3, .57) + .004), .575, -.3, .003); add(new THREE.SphereGeometry(.012, 12, 8), chr, sd * (sideX(-.33, .47) + .004), .47, -.33);
    // the deep intake behind the door
    { sheet((u, v) => { const y = .46 + .29 * v, z = -.50 - (.13 + .06 * Math.sin(PI * v)) * u; return [sd * (sideX(z, y) + .004), y, z]; }, [8, 12], darkC, 4);
      tube(onSide(sd, run(0, 1, 16).map(t => [-.50 - .02 * Math.sin(PI * t), .46 + .29 * t]), .008), .011, body, {bend: .012});
      for (const y of [.54, .62, .69]) line(onSide(sd, [[-.51, y], [-.63, y]], .009), .003, M.iron); }
    // the door mirror
    { const z = .44, x = sd * (X6(z) + .1); tube([[sd * (X6(z) - .02), Y6(z) - .02, z], [x, Y6(z) + .07, z]], .012, M.black);
      box(.1, .062, .07, M.black, x, Y6(z) + .09, z, .02); add(new THREE.PlaneGeometry(.082, .046).rotateY(PI), chr, x, Y6(z) + .09, z - .037); }
    // filler clip, and the arch edges
    { const z = .72, y = .42; box(.01, .085, .018, alu, sd * (sideX(z, y) + .004), y, z, .004); }
    for (const c of [[ZF, TRF, AR[0]], [ZR, TRR, AR[1]]]) tube(run(.04, PI - .04, 40).map(t => { const z = c[0] - c[2] * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .004), p[1] + .004, z]; }), .008, body, {bend: .006});
    // ---- the tail: a riveted mesh panel, two round lamps, one big exhaust
    { const a = Math.min(sd * .2, sd * .645), b = Math.max(sd * .2, sd * .645);
      rect(back, -1, a, b, .29, .52, darkC);
      for (let k = -20; k <= 20; k++) for (const s of [-1, 1]) { const pts = run(.3, .51, 6).map(y => { const x = (a + b) / 2 + k * .034 + s * (y - .405) * 1.4; return x > a + .008 && x < b - .008 ? [x, y, back(x, y) - .008] : null; }).filter(Boolean); if (pts.length > 1) tube(pts, .0024, alu, {bend: .003, cap: false}); }
      frame(back, -1, a, b, .29, .52, .011, alu, .012);
      for (const x of [a, (a + b) / 2, b]) for (const y of [.29, .52]) add(new THREE.SphereGeometry(.007, 8, 6), M.iron, x, y, back(x, y) - .025); }
    for (const y of [.5, .36]) { const x = sd * .74, z = back(x, y); cyl(.056, .056, .03, chr, x, y, z - .004, 'z', 32); add(new THREE.SphereGeometry(.047, 28, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .45), M.red, x, y, z - .018); }
    { const x = sd * .085, y = .335; cyl(.052, .052, .4, M.iron, x, y, TAIL + .09, 'z', 24); add(new THREE.CircleGeometry(.043, 20).rotateY(PI), M.dark, x, y, TAIL - .111); torus(.047, .005, M.iron, x, y, TAIL - .11, 'z', K.root, 24); }
  }
  // between the panels: the open back, the gearbox and the frame below
  rect(back, -1, -.19, .19, .28, .52, darkC, .003);
  box(.3, .2, .2, M.iron, 0, .2, TAIL + .13, .05); box(.66, .035, .05, M.black, 0, .2, TAIL + .03, .008); for (const sd of [-1, 1]) box(.04, .14, .05, M.black, sd * .2, .2, TAIL + .03, .008);
  // the lip across the kicked-up tail, with its row of fasteners
  tube(run(-1, 1, 40).map(u => { const x = u * .76; return [x, topY(TAIL + .012, x) + .012, TAIL + .002]; }), .018, body, {bend: .02});
  for (let x = -.6; x <= .61; x += .24) add(new THREE.SphereGeometry(.011, 10, 6), chr, x, .59, back(x, .59) - .006);

  // the engine deck: the glazed cover's frame, the engine under it, two humps and the louvre block
  tube(onTop([...run(-.34, .34, 14).map(x => [x, -.6]), ...run(-.6, -1.04, 12).map(z => [.34, z]), ...run(.34, -.34, 14).map(x => [x, -1.04]), ...run(-1.04, -.6, 12).map(z => [-.34, z])], .006), .011, body, {closed: true, bend: .02});
  box(.56, .1, .42, M.iron, 0, .68, -.82, .03); for (const x of [-.14, .14]) for (let k = 0; k < 4; k++) cyl(.038, .046, .09, alu, x, .76, -.68 - k * .095, 'y', 16);
  for (const sd of [-1, 1]) { const x = sd * .37, z = -1.2; add(new THREE.SphereGeometry(1, 28, 14).scale(.075, .075, .19), body, x, topY(z, x) - .012, z); add(new THREE.CircleGeometry(1, 20).scale(.042, .03, 1), M.dark, x, topY(z, x) + .022, z + .182); }
  for (let i = -1; i <= 1; i++) for (let k = 0; k < 3; k++) { const x = i * .085, z = -1.34 - k * .07; box(.062, .01, .048, M.dark, x, topY(z, x) + .007, z, .003).rotation.x = -.19; }

  // the screen's seal, the long wipers, the roof bubble over the driver
  tube(run(-1, 1, 44).map(u => { const x = u * .66, z = SBC - (SBC - SBS) * u * u + .006; return [x, topY(z, x) + .005, z]; }), .011, M.black, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .46; return [x, topY(ST - .006, x) + .004, ST - .006]; }), .009, M.black, {bend: .01});
  { const za = SBC - .05, zb = SBC - .2; line([[-.02, topY(SBC + .03, .02) + .014, SBC + .03], [.05, topY(za, .05) + .034, za], [.36, topY(zb, .36) + .028, zb]], .007, M.black); line([[.03, topY(za + .012, .03) + .018, za + .012], [.38, topY(zb + .02, .38) + .016, zb + .02]], .008, M.black); }
  { const x = -.3, z = -.16; add(new THREE.SphereGeometry(1, 32, 12, 0, PI * 2, 0, PI / 2).scale(.15, .065, .19), body, x, topY(z, x) - .014, z); }

  // ---- numbers, and the livery's own small panels
  const disc = decal(roundel(L.num || '6'));
  onDeck(disc, 0, 1.12, .4, .34);
  for (const sd of [-1, 1]) {
    onFlank(disc, sd, .02, .5, .36, .33);
    onFlank(decal(tag('HUILES', '#f2ead2', '#a3301f')), sd, .34, .54, .15, .052);
    onFlank(decal(tag('PNEUS', '#e3b63a', '#111')), sd, .34, .44, .15, .052);
    onFlank(decal(tag('BOUGIES', '#1f4f8a', '#f2ead2')), sd, -.34, .48, .15, .052);
  }
  for (const [x, z, t, bg, fg] of [[.55, .96, 'HUILES', '#f2ead2', '#a3301f'], [-.55, .96, 'PNEUS', '#e3b63a', '#111'], [.68, 1.3, 'BOUGIES', '#1f4f8a', '#f2ead2'], [-.68, 1.3, 'FREINS', '#f2ead2', '#111']]) onDeck(decal(tag(t, bg, fg)), x, z, .15, .05);
  if (L.gulf6) { onDeck(disc, -.45, -1.55, .3, .28); for (const sd of [-1, 1]) onFlank(decal(gulfDisc()), sd, .72, .56, .14, .14); }

  // ---- cockpit, right-hand drive: black tub, ventilated seats, three dials, a small wheel, the gear lever by the door sill
  const leather = phys({color: 0x1b1a19, roughness: .6, clearcoat: .2});
  const DX = -.29;
  box(1.2, .02, 1.3, M.dark, 0, .2, .05, .005);
  box(.18, .2, .95, body, 0, .3, .02, .06);
  box(1.3, .56, .03, leather, 0, .48, -.5, .01);
  for (const sd of [-1, 1]) box(.05, .44, 1.0, leather, sd * .68, .46, .03, .016);
  for (const x of [-.3, .3]) { box(.38, .07, .46, leather, x, .245, -.14, .03); const b = new THREE.Group(); b.position.set(x, .46, -.39); b.rotation.x = -.28; K.root.add(b); box(.36, .46, .07, leather, 0, 0, 0, .032, b); for (const s of [-1, 1]) box(.06, .4, .1, leather, s * .16, -.02, .03, .03, b);
    for (let k = 0; k < 4; k++) for (const s of [-.04, .04]) add(new THREE.CircleGeometry(.013, 12), alu, s, -.13 + k * .08, .037, b); }
  box(1.3, .08, .16, M.black, 0, .62, .6, .035);
  const dial = new THREE.MeshStandardMaterial({map: dialFace(), roughness: .35});
  for (const [x, r] of [[DX, .052], [DX + .12, .036], [DX - .12, .036], [.02, .036], [.11, .036]]) { add(new THREE.CircleGeometry(r, 32).rotateY(PI), dial, x, .67, .515); torus(r + .003, .005, chr, x, .67, .514, 'z', K.root, 32); box(.005, r * .8, .003, alu, x + r * .3, .672 + r * .2, .51, .001).rotation.z = -.9; }
  tube([[-.6, .34, .1], [-.6, .5, .08]], .008, chr); add(new THREE.SphereGeometry(.027, 18, 12), M.black, -.6, .52, .078);

  // the driver, seen from outside the car (hidden from the seat by the game, and until the race is on)
  const hide = m => { m.userData.driver = 1; return m; }, suit = hide(phys({color: 0xdcd9cf, roughness: .8})), helmet = hide(gloss(L.helmet || '#e6e1d0')), visor = hide(phys({color: 0x14181c, roughness: .08, metalness: .4}));
  add(new THREE.SphereGeometry(.12, 32, 22).scale(1, 1.02, 1.08), helmet, DX, .775, -.19);
  add(new THREE.SphereGeometry(.122, 32, 12, PI * .2, PI * .6, PI * .38, PI * .2).scale(1, 1.02, 1.08), visor, DX, .775, -.19);
  add(new THREE.SphereGeometry(1, 28, 16).scale(.2, .14, .12), suit, DX, .575, -.23);
  for (const s of [-1, 1]) tube([[DX + s * .17, .6, -.21], [DX + s * .19, .52, .02], [DX + s * .11, .62, .24]], .042, suit, {bend: .04});

  cyl(.022, .026, .26, M.black, DX, .61, .42, 'z', 18).rotation.x = .2;
  const helm = new THREE.Group(); { const w = helm; w.position.set(DX, .66, .29); w.rotation.x = .2; K.root.add(w);
    torus(.14, .016, leather, 0, 0, 0, 'z', w, 72);
    const s = new THREE.Shape(); s.moveTo(.018, -.022); s.lineTo(.133, -.013); s.lineTo(.133, .013); s.lineTo(.018, .022); s.closePath();
    for (const a of [PI * 1.5, .16, PI - .16]) add(new THREE.ExtrudeGeometry(s, {depth: .005, bevelEnabled: false}).rotateZ(a), alu, 0, 0, .004, w);
    cyl(.036, .04, .028, M.black, 0, 0, .002, 'z', 28, w); }

  const rim = phys({color: 0xc9cbca, metalness: .9, roughness: .24, clearcoat: .5}), centre = L.gulf6 ? gloss(0xd85a20) : phys({color: 0x62676a, metalness: .8, roughness: .36}), nut = gloss(0xa81410);
  const wf = wheel(M, K, rim, centre, nut, TRF, .24), wr = wheel(M, K, rim, centre, nut, TRR, .31), wheels = [];
  for (const sd of [-1, 1]) for (const [z, of, r, x] of [[ZF, wf, TRF, .71], [ZR, wr, TRR, .69]]) { const c = of.clone(); c.position.set(sd * x, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of, front: z === ZF, r}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [DX, .845, -.14], look: [DX, .62, 2], fov: 74}, name: 'Ford GT40', sub: 'from your photos · ' + (paint[0] === '{' ? L.num : paint), length: 3.9, height: 1.0, centre: .45, road: true};
}
