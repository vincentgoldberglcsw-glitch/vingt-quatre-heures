// Ferrari 250 LM (1964), from the owner's photos of a red car: one lofted aluminium skin.
// A small mid-engined berlinetta. Rounded front wings standing above the bonnet, each with a long teardrop cover over its headlamp,
// an oval mesh mouth with a lamp and a brake duct each side, two little clear scoops on the bonnet lid; a wraparound screen with one long wiper;
// a roof that runs back as two buttresses either side of an upright rear window set deep between them; high rounded rear haunches with a
// round-mouthed intake at the front of each; a tail with a lip, round lamps, mesh panels and two pairs of black pipes. Borrani wire wheels.
// Right-hand drive: white trim, blue seats, black crackle dash and a wood-rimmed wheel on three bright spokes.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .32, ZF = 1.16, ZR = -1.24, NOSE = 2.02, TAIL = -2.03, TRK = .715, AR = .372;
const SBC = .95, SBS = .5, ST = .2, RB = -.55, RW = -.7, BE = -1.08;   // screen base (centre, and the foot of each pillar), screen top, top and foot of the rear window, end of the buttresses

const W = curve([[-2.03, .775], [-1.9, .82], [-1.6, .85], [-1.24, .855], [-.7, .80], [-.2, .775], [.5, .79], [1.16, .845], [1.6, .83], [1.85, .775], [2.02, .63]]),
  YB = curve([[-2.03, .27], [-1.9, .215], [-1.65, .17], [1.6, .16], [1.8, .185], [1.92, .215], [2.02, .25]]),
  YK = curve([[-2.03, .5], [-1.24, .52], [-.4, .45], [.4, .45], [1.16, .5], [2.02, .39]]),
  YW = curve([[-2.03, .66], [-1.9, .65], [-1.5, .755], [-1.24, .81], [-.7, .745], [-.2, .725], [.5, .735], [.9, .755], [1.16, .755], [1.45, .675], [1.7, .575], [2.02, .435]]),
  // the crest of the wings and haunches, level under the side glass
  X6 = curve([[-2.03, .70], [-1.7, .69], [-1.2, .665], [-.8, .70], [-.55, .735], [.5, .735], [.9, .67], [1.16, .645], [1.7, .61], [2.02, .47]]),
  Y6 = curve([[-2.03, .722], [-1.95, .705], [-1.75, .742], [-1.45, .842], [-1.22, .902], [-1.05, .896], [-.8, .852], [-.55, .802], [.45, .80], [.7, .812], [.95, .825], [1.16, .828], [1.45, .755], [1.7, .645], [1.9, .545], [2.02, .462]]),
  XW = z => X6(z) + .065,
  // inboard of the crest: the engine lid, the buttresses, the roof edge, the screen pillar and the inner edge of the front wing
  X7 = pieces([[SBS, .665], [.9, .53], [1.7, .49], [2.02, .38]], [[ST, .485], [SBS, .665]], [[RB, .505], [ST, .485]], [[BE, .49], [RB, .505]], [[TAIL, .53], [-1.6, .5], [BE, .49]]),
  Y7 = pieces([[SBS, .815], [.7, .818], [.95, .80], [1.16, .778], [1.45, .69], [1.7, .598], [1.9, .515], [2.02, .448]], [[ST, 1.062], [SBS, .815]], [[RB, 1.07], [-.1, 1.085], [ST, 1.062]], [[BE, .875], [-.98, .985], [-.85, 1.025], [RB, 1.07]], [[TAIL, .724], [-1.95, .70], [-1.75, .728], [-1.45, .808], [-1.2, .858], [BE, .875]]),
  X8 = pieces([[SBC, .34], [1.16, .32], [2.02, .23]], [[ST, .28], [SBC, .34]], [[RB, .29], [ST, .28]], [[RW, .35], [RB, .29]], [[TAIL, .37], [RW, .35]]),
  Y8 = pieces([[SBC, .808], [1.16, .742], [1.45, .668], [1.7, .59], [1.9, .515], [2.02, .45]], [[ST, 1.10], [.6, .975], [SBC, .808]], [[RB, 1.108], [-.1, 1.122], [ST, 1.10]], [[RW, .855], [RB, 1.108]], [[TAIL, .722], [-1.95, .688], [-1.75, .708], [-1.45, .775], [-1.2, .828], [-1.0, .845], [RW, .855]]),
  Y9 = pieces([[SBC, .815], [1.16, .748], [1.45, .674], [1.7, .596], [1.9, .52], [2.02, .454]], [[ST, 1.11], [.6, .985], [SBC, .815]], [[RB, 1.118], [-.1, 1.132], [ST, 1.11]], [[RW, .862], [RB, 1.118]], [[TAIL, .724], [-1.95, .692], [-1.75, .713], [-1.45, .78], [-1.2, .833], [-1.0, .852], [RW, .862]]);

const arch = z => { for (const c of [ZF, ZR]) { const d = Math.abs(z - c); if (d < AR) return TR + Math.sqrt(AR * AR - d * d) * .97; } return 0; };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .015), yw = Math.max(YW(z), yc + .03), xw = Math.min(XW(z), w - .025),
    sill = [w - .09, bo], c = [w, yc], sh = [w - .014, yw - .045], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .025), Math.max(Y6(z), yw + .012)],
    p7 = [Math.min(X7(z), p6[0] - .015), Y7(z)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SBS && z > RB, butt = z <= RB && z > BE;
  return [arc2('low', 8, sill, [w + .002, bo + (yc - bo) * .28], c), arc2('up', 10, c, mid(c, sh, .02), sh), arc2('sh', 9, sh, [w - .02, yw + .012], top),
    arc2('led', 5, top, mid(top, p6, 0, .016), p6), arc2('side', 22, p6, mid(p6, p7, cab ? .04 : .012, cab ? .004 : .014), p7),
    arc2('roofo', 10, p7, cab ? [p7[0] - (p7[0] - p8[0]) * .22, Math.max(p7[1], p8[1]) + .03] : butt ? [p7[0] - (p7[0] - p8[0]) * .7, p7[1]] : mid(p7, p8, 0, .004), p8), arc2('roofc', 20, p8, mid(p8, p9, 0, .003), p9)];
}

const WIN = [[.235, .815], [.075, 1.01], [-.04, 1.035], [-.37, 1.022], [-.325, .815]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * (x / .665) ** 2, inRear = (z, x) => z < RB - .02 && z > RW + .012 && x < .34;

function skin(stripe) {
  const zs = [NOSE, TAIL];
  for (const b of [SBC, SBS, ST, RB, RW, BE]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .013) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - (AR + .012) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .02, rear: .012, wellX: .5, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, y, WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && (inScreen(z, x) || inRear(z, x))) return 'glass';
    if (stripe && (id === 'roofc' || id === 'roofo') && x < .17) return x < .13 ? 'stripe' : 'pin';
    return 'paint';
  }});
}

// the shield: yellow with a thin tricolour band, no lettering
const crest = () => canvasTex(128, 160, g => { g.fillStyle = '#f2c81a'; g.fillRect(8, 8, 112, 144); g.fillStyle = '#1a8a3a'; g.fillRect(8, 8, 38, 18); g.fillStyle = '#f4f3ee'; g.fillRect(46, 8, 37, 18); g.fillStyle = '#c4231a'; g.fillRect(83, 8, 37, 18);
  g.fillStyle = '#141414'; g.beginPath(); g.ellipse(64, 92, 20, 40, .22, 0, 7); g.fill(); g.strokeStyle = '#d9dcdc'; g.lineWidth = 9; g.strokeRect(5, 5, 118, 150); });
const roundel = num => canvasTex(256, 256, g => { g.fillStyle = '#f1efe6'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#141414'; g.font = '900 150px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 128, 138, 210); });
function dialFace(big, word) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#e4e6da'; g.lineCap = 'round';
    const n = big ? 41 : 9, a0 = big ? PI * .75 : PI * 1.15, a1 = big ? PI * 2.25 : PI * 1.85; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), b = i % (big ? 5 : 4) === 0, r0 = b ? 86 : 98; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    if (word) { g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.fillText(word, 128, 184); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill(); });
}

// Borrani wire wheel: a polished alloy rim, two sets of crossed spokes down to a deep hub, a two-eared knock-off; on a plain grooved tyre
function wheel(M, K, rim) {
  const g = new THREE.Group();
  const T = tyreParts([[-.08, .212], [-.096, .226], [-.108, .258], [-.105, .292], [-.09, .312], [-.052, .319], [0, .32], [.052, .319], [.09, .312], [.105, .292], [.108, .258], [.096, .226], [.08, .212]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.36, .42], [.44, .495], [.505, .56], [.58, .64]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.216, -.08], [.206, .062], [.218, .076], [.216, .09], [.202, .088], [.19, .07], [.178, .05], [.168, .02]], rim);
  lathe([[.17, -.02], [.12, -.03], [.001, -.03]], M.dark);
  lathe([[.085, -.02], [.075, .012], [.042, .06], [.036, .088], [.001, .09]], rim);
  const spokes = [], v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), pt = (x, r, a) => new THREE.Vector3(x, r * Math.cos(a), r * Math.sin(a));
  for (const [n, hx, hr, rx, lean, off] of [[28, .072, .042, .05, .75, 0], [28, .01, .078, .018, -.55, .1]]) for (let i = 0; i < n; i++) {
    const a = i / n * PI * 2 + off, A = pt(hx, hr, a), B = pt(rx, .184, a + (i % 2 ? lean : -lean) * .6); v.subVectors(B, A);
    const s = new THREE.CylinderGeometry(.0032, .0032, v.length(), 5); s.applyQuaternion(q.setFromUnitVectors(up, v.clone().normalize())); s.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); spokes.push(s); }
  K.add(T.merge(spokes), M.alloy, 0, 0, 0, g);
  K.cyl(.028, .034, .03, M.chrome, .1, 0, 0, 'x', 8, g);
  for (const s of [-1, 1]) K.box(.012, .05, .022, M.chrome, .1, s * .045, 0, .005, g);
  K.cyl(.016, .022, .016, M.chrome, .122, 0, 0, 'x', 20, g);
  return g;
}

const COL = {rosso: 0xca0f08, corsa: 0xb3101a, stripe: 0xb3101a, giallo: 0xe8c21e};

export function build(M, {paint = 'rosso'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'rosso';
  const body = phys({color: COL[paint], metalness: .08, roughness: 0.224, clearcoat: 1, clearcoatRoughness: 0.085, envMapIntensity: 1.35});
  const S = skin(paint === 'stripe'), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x56666c); glass.opacity = .36;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.under, M.dark);
  if (S.geo.stripe) add(S.geo.stripe, phys({color: 0x1f3f8a, roughness: .22, clearcoat: 1}));
  if (S.geo.pin) add(S.geo.pin, phys({color: 0xf3efe2, roughness: .25, clearcoat: 1}));
  for (const g of [S.geo.glass, S.geo.pane]) add(g, glass).castShadow = false;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const back = (x, y) => { let z = TAIL; for (; z < 0; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -2; return c; };
  const darkC = coat(M.dark), steelC = coat(phys({color: 0x9da2a4, metalness: .9, roughness: .3}));
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .2, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false, side: THREE.DoubleSide});
  const badge = decal(crest()), meshM = phys({color: 0x7a0806, roughness: .4, metalness: .4});
  const oval = (cx, cy, a, b, e = 2) => run(0, 2 * PI, 48).slice(1).map(t => [cx + a * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** (2 / e), cy + b * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** (2 / e)]);
  // a panel filled with crossed wires, its outline given by half-width, half-height and squareness, on the front or back face
  const mesh = (face, dz, cx, cy, a, b, e, wire, rim) => {
    const at = (x, y, o) => [x, y, face(x, y) + dz * o];
    sheet((u, v) => { const t = v * 2 - 1, hw = a * Math.max(0, 1 - Math.abs(t) ** e) ** (1 / e), x = cx + (u * 2 - 1) * hw; return at(x, cy + t * b * .98, .004); }, [20, 12], darkC, 4);
    for (let k = -40; k <= 40; k++) for (const s of [-1, 1]) { const pts = run(cy - b, cy + b, 6).map(y => { const x = cx + k * .03 + s * (y - cy) * .9; return Math.abs((x - cx) / a) ** e + Math.abs((y - cy) / b) ** e < .96 ? at(x, y, .007) : null; }).filter(Boolean); if (pts.length > 1) tube(pts, .0014, wire, {bend: .003, cap: false}); }
    if (rim) tube(oval(cx, cy, a, b, e).map(([x, y]) => at(x, y, .012)), rim[0], rim[1], {closed: true, bend: .02}); };

  // ---- the nose: the oval mouth, a lamp behind glass and an upright duct each side of it, the shield
  mesh(front, 1, 0, .326, .46, .068, 2.6, M.alloy, [.01, chr]);
  { const y = .462, z = front(0, y) + .006; add(new THREE.PlaneGeometry(.052, .066), badge, 0, y, z).rotation.x = -.35; }
  for (const sd of [-1, 1]) {
    sheet((u, v) => { const x = sd * (.515 + .028 * u), y = .268 + .11 * v; return [x, y, front(x, y) + .005]; }, [3, 8], darkC, 4);
    { const c = [sd * .655, .362]; mesh(front, 1, c[0], c[1], .085, .046, 3, M.iron, [.008, chr]); const x = c[0] - sd * .025, z = front(x, c[1]); add(new THREE.CircleGeometry(.032, 24), M.lens, x, c[1], z + .022); }
    // the headlamp: a long teardrop cover let into the wing, the round lamp at its upper end, a bright rim
    { const cx = sd * .615, cz = 1.69, ax = .12, az = .25, at = (t, r, o) => { const c = Math.cos(t), s = Math.sin(t), x = cx + ax * r * c * (1 - .18 * Math.max(0, s)), z = cz + az * r * s; return [x, topY(z, x) + o, z]; };
      sheet((u, v) => at(u * 2 * PI, v, .006), [40, 8], steelC, 4);
      { const z = 1.63, y = topY(z, cx); const l = K.lamp(.082, cx, y + .006, z, {rings: 3}); l.rotation.x = -(PI / 2 - .44); }
      sheet((u, v) => at(u * 2 * PI, v, .012 + .05 * (1 - v * v)), [40, 8], glass, 5);
      tube(run(0, 2 * PI, 48).slice(1).map(t => at(t, 1.02, .012)), .009, chr, {closed: true, bend: .02}); }
    // the amber repeater on the outside of the wing
    { const z = 1.52, y = .6, x = sideX(z, y); add(new THREE.SphereGeometry(1, 16, 10).scale(.012, .018, .05), M.amber, sd * (x + .004), y, z); }
    // the bonnet vents: little clear scoops, open toward the screen
    { const x = sd * .25, z = 1.14, y = topY(z, x); const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = .24; K.root.add(g);
      add(new THREE.CircleGeometry(1, 24).scale(.062, .085, 1).rotateX(-PI / 2), M.dark, 0, .004, 0, g);
      add(new THREE.SphereGeometry(1, 24, 10, 0, PI * 2, 0, PI / 2).scale(.07, .038, .1), glass, 0, .002, 0, g).castShadow = false;
      tube(run(-.2, PI + .2, 24).map(t => [.07 * Math.cos(t), .006, .1 * Math.sin(t)]), .006, chr, {par: g, bend: .01}); }
    line(onTop(run(1.0, 1.66, 24).map(z => [sd * (.425 - .03 * ((z - 1) / .66) ** 2), z])), .003);
  }
  line(onTop(run(-.425, .425, 30).map(x => [x, 1.0])), .003); line(onTop(run(-.395, .395, 30).map(x => [x, 1.66])), .003);

  for (const sd of [-1, 1]) {
    // the side glass in its black seal, the split in the sliding pane, the bright surround of the screen pillar
    tube(onSide(sd, round(WIN, 8), .004), .012, M.black, {closed: true, bend: .012});
    line(onSide(sd, run(0, 1, 6).map(t => [-.1 - .02 * t, 1.03 - .215 * t]), .007), .004, chr);
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .006), Y7(z) + .006, z]), .011, chr, {bend: .01});
    // the door: shut line with its rounded lower back, the push button
    line(onSide(sd, [[.56, .79], [.585, .6], [.57, .42], [.5, .31], [.2, .3], [-.02, .31], [-.14, .37], [-.25, .5], [-.34, .66], [-.37, .79]]));
    line(onSide(sd, [[.28, 1.06], [.25, .83]], .001), .002);
    { const z = -.28, y = .71; add(new THREE.SphereGeometry(.018, 16, 10).scale(.55, 1, 1), chr, sd * (sideX(z, y) + .006), y, z); }
    // the engine clamshell's shut line, running down from the roof and back to the arch
    line(onSide(sd, [[-.43, .795], [-.5, .7], [-.6, .66], [-.8, .645], [-.93, .65]]));
    // the small maker's strip low on the front wing
    { const z = .66, y = .325, x = sideX(z, y); box(.006, .018, .14, chr, sd * (x + .003), y, z, .002); }
    // the intake at the front of each haunch: the hump opens forward in a round mouth with a rolled lip
    { const x = sd * .648, y = .858, z = -.868;
      add(new THREE.CylinderGeometry(1, .8, .14, 36, 1, true).rotateX(PI / 2).scale(.09, .078, 1), body, x, y, z - .07);
      add(new THREE.TorusGeometry(1, .11, 10, 40).scale(.087, .075, .09), body, x, y, z);
      add(new THREE.CircleGeometry(1, 36).scale(.082, .07, 1), M.black, x, y, z - .012); }
    // the slot low on the flank ahead of the rear wheel, and the wheel arch edges
    line(onSide(sd, [[-.72, .52], [-.74, .4]], .004), .009, M.dark);
    for (const c of [ZF, ZR]) tube(run(.04, PI - .04, 40).map(t => { const z = c - AR * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .004), s[1] + .004, z]; }), .007, body, {bend: .006});
    // ---- the tail: a round lamp at each end, a mesh panel inboard of it, the two black pipes under each side
    { const x = sd * .625, y = .552, z = back(x, y); cyl(.074, .074, .03, chr, x, y, z - .002, 'z', 36);
      add(new THREE.SphereGeometry(.064, 32, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .45), M.amber, x, y, z - .016);
      add(new THREE.SphereGeometry(.026, 24, 8, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .9), M.red, x, y, z - .032); }
    mesh(back, -1, sd * .335, .552, .15, .085, 6, meshM, [.007, body]);
    for (const x0 of [.4, .47]) { const x = sd * x0, y = .175; cyl(.027, .027, .42, M.iron, x, y, TAIL + .1, 'z', 16); add(new THREE.CircleGeometry(.019, 16), M.dark, x, y, TAIL - .111).rotation.y = PI; }
  }
  mesh(back, -1, 0, .34, .47, .056, 3, meshM, [.006, body]);
  line(run(-1, 1, 40).map(u => { const x = u * .73; return [x, .43, back(x, .43) - .003]; }), .0035);
  { const y = .665, z = back(0, y) - .016; tube([[-.14, y - .004, z], [-.1, y, z - .008], [.1, y, z - .008], [.14, y - .004, z]], .013, chr, {bend: .03}); }
  // the lip across the top of the tail
  tube(run(-1, 1, 40).map(u => { const x = u * .69; return [x, topY(TAIL + .012, x) + .012, TAIL + .002]; }), .016, body, {bend: .02});
  // the engine lid between the buttresses
  line(onTop(run(-.34, .34, 20).map(x => [x, -1.12])), .003);

  // the screen in its bright surround, the seal round the rear window, one long wiper and the two studs on the scuttle
  tube(run(-1, 1, 44).map(u => { const x = u * .665, z = SBC - (SBC - SBS) * u * u + .006; return [x, topY(z, x) + .005, z]; }), .01, chr, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .48; return [x, topY(ST - .004, x) + .004, ST - .004]; }), .008, chr, {bend: .01});
  { const za = RB - .022, zb = RW + .014, side = t => za + (zb - za) * t;
    tube(onTop([...run(-1, 1, 16).map(u => [u * .34, za]), ...run(0, 1, 8).map(t => [.34, side(t)]), ...run(1, -1, 16).map(u => [u * .34, zb]), ...run(1, 0, 8).map(t => [-.34, side(t)])], .006), .011, M.black, {closed: true, bend: .03}); }
  { const za = SBC - .05, zb = SBC - .19; line([[-.02, topY(SBC + .03, .02) + .014, SBC + .03], [.06, topY(za, .06) + .035, za], [.44, topY(zb, .44) + .026, zb]], .007, chr); line([[.04, topY(za + .012, .04) + .02, za + .012], [.46, topY(zb + .02, .46) + .016, zb + .02]], .008, M.black); }
  for (const x of [-.14, .1]) add(new THREE.SphereGeometry(.012, 12, 8), chr, x, topY(SBC + .04, x) + .012, SBC + .04);

  // the racing schemes carry their number in white discs, on each door and on the nose
  if (paint !== 'rosso') {
    const disc = decal(roundel({corsa: '21', stripe: '26', giallo: '24'}[paint]));
    for (const sd of [-1, 1]) sheet((u, v) => { const z = .1 + sd * .2 * (.5 - u), y = .36 + .4 * v; return [sd * (sideX(z, y) + .006), y, z]; }, [14, 14], disc, 6);
    sheet((u, v) => { const x = -.17 + .34 * u, z = 1.66 - .34 * v; return [x, topY(z, x) + .007, z]; }, [14, 14], disc, 6);
  }

  // ---- cockpit, right-hand drive: white trim, blue pleated seats, a black crackle dash with a hooded nest of dials
  const white = phys({color: 0xd9d6cc, roughness: .6}), blue = phys({color: 0x1246c8, roughness: .55, clearcoat: .15, map: grain('#e4e4e8', ['rgba(255,255,255,.1)', 'rgba(0,0,40,.14)'], 3000, 2, {repeat: [3, 3]})}),
    crackle = phys({color: 0x17181a, roughness: .8, map: grain('#b8b8b8', ['rgba(255,255,255,.3)', 'rgba(0,0,0,.35)'], 6000, 1.6, {repeat: [4, 2]})}),
    carpet = phys({color: 0x111113, roughness: .98}), wood = phys({color: 0x6e2a10, roughness: .2, clearcoat: 1, clearcoatRoughness: .06}), alu = phys({color: 0xc6c9ca, metalness: .95, roughness: .34}),
    yellow = phys({color: 0xf2c81a, roughness: .3, clearcoat: 1}), ivory = phys({color: 0xf2efe4, roughness: .5});
  const DX = -.3;   // the driver sits on the right
  box(1.24, .02, 1.5, carpet, 0, .2, .1, .005);
  box(.16, .2, 1.1, white, 0, .3, .05, .05);
  box(1.3, .56, .04, white, 0, .5, -.56, .012);   // the bulkhead under the rear window
  box(1.36, .42, .04, carpet, 0, .42, .92, .01);
  for (const sd of [-1, 1]) { box(.04, .48, 1.2, white, sd * .69, .53, .02, .016); box(.06, .5, .34, white, sd * .66, .46, .62, .03); box(.02, .02, .16, chr, sd * .664, .66, .02, .006); }
  for (const x of [-.31, .31]) {
    box(.42, .08, .48, blue, x, .25, -.16, .036);
    for (const s of [-1, 1]) box(.075, .1, .46, blue, x + s * .175, .29, -.16, .04);
    for (let k = 0; k < 6; k++) box(.022, .012, .38, blue, x - .1 + k * .04, .296, -.14, .006);
    const b = new THREE.Group(); b.position.set(x, .52, -.44); b.rotation.x = -.2; K.root.add(b);
    box(.4, .5, .08, blue, 0, 0, 0, .036, b);
    for (const s of [-1, 1]) box(.07, .44, .11, blue, s * .17, -.02, .028, .034, b);
    for (let k = 0; k < 6; k++) box(.022, .36, .012, blue, -.1 + k * .04, -.02, .044, .006, b);
  }
  // the dash: black pad following the screen, white below, the binnacle hooding the dials
  box(1.36, .085, .18, crackle, 0, .745, .7, .03); box(1.3, .03, .16, carpet, 0, .71, .8, .008);
  box(.62, .2, .04, white, .36, .6, .67, .012); box(.62, .07, .03, M.black, DX + .06, .665, .66, .008);
  for (let k = 0; k < 6; k++) cyl(.012, .012, .03, chr, DX + .28 - k * .045, .665, .64, 'z', 14);
  add(new THREE.SphereGeometry(1, 28, 10, 0, PI * 2, 0, PI / 2).scale(.2, .11, .09), crackle, DX, .765, .7);
  const face = (x, y, z, r, big, word) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = PI; K.root.add(g);
    add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(big, word), roughness: .35}), 0, 0, 0, g); torus(r + .003, .005, chr, 0, 0, .002, 'z', g, 36);
    box(.004, r * .8, .002, ivory, 0, r * .3, .004, .001, g).rotation.z = .9 - big * 1.7; };
  face(DX, .805, .6, .058, 1); face(DX + .115, .792, .605, .032, 0); face(DX - .115, .792, .605, .032, 0);
  box(.2, .11, .014, M.black, -.56, .63, .655, .03); face(-.515, .632, .645, .04, 0, 'BENZINA'); face(-.605, .632, .645, .04, 0, 'BENZINA');
  // the gear lever in its bright gate beside the driver
  box(.1, .02, .12, alu, -.02, .405, .14, .004); tube([[-.02, .41, .14], [-.03, .5, .13], [-.04, .575, .11]], .008, chr); cyl(.008, .016, .05, alu, -.04, .595, .108, 'y', 14); add(new THREE.SphereGeometry(.028, 20, 14), alu, -.042, .632, .105);
  for (const [x, w] of [[-.16, .045], [-.27, .05], [-.4, .045]]) { box(w, .08, .012, alu, x, .3, .74, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .37, .79, 'y', 6).rotation.x = .5; }
  cyl(.026, .03, .24, M.black, DX, .672, .53, 'z', 18).rotation.x = .28;

  // the wheel: a slender wood rim on three engine-turned spokes, a chrome boss with the yellow disc
  const helm = new THREE.Group(); { const w = helm; w.position.set(DX, .708, .41); w.rotation.x = .28; K.root.add(w);
    torus(.192, .014, wood, 0, 0, 0, 'z', w, 80);
    const s = new THREE.Shape(); s.moveTo(.02, -.026); s.lineTo(.182, -.015); s.lineTo(.182, .015); s.lineTo(.02, .026); s.closePath();
    for (const a of [PI * 1.5, .16, PI - .16]) add(new THREE.ExtrudeGeometry(s, {depth: .005, bevelEnabled: false}).rotateZ(a), alu, 0, 0, .004, w);
    cyl(.052, .056, .03, chr, 0, 0, .002, 'z', 32, w); cyl(.038, .038, .006, M.black, 0, 0, -.016, 'z', 28, w); cyl(.028, .028, .004, yellow, 0, 0, -.021, 'z', 28, w);
    add(new THREE.CircleGeometry(1, 16).scale(.007, .017, 1), M.black, 0, 0, -.0236, w).rotation.set(0, PI, -.25); }

  const rim = phys({color: 0xc9cbca, metalness: .9, roughness: .25, clearcoat: .5});
  const w = wheel(M, K, rim), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  // Compact metal fasteners on the existing centre tunnel.
  for(let i=0;i<3;i++)cyl(.009,.009,.008,M.alloy,.045,.405,-.12+i*.12,'y',12);

  return {root: K.root, wheels, steer: helm, cockpit: {eye: [DX, 1.0, -.18], look: [DX, .8, 2], fov: 72}, name: 'Ferrari 250 LM', sub: '1964 · from your photos · ' + paint, length: 4.09, height: 1.13, centre: .48, road: true};
}
