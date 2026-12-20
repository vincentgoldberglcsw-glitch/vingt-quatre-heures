// Bizzarrini 5300 GT Strada (1965), from the owner's photos of a navy blue car: one lofted skin.
// Very low and very long in the nose, the two front wings standing higher than the bonnet between them, a pair of round headlamps
// under an oval cover sunk in the front of each wing, two black slots and a chrome blade below; three bright strips down the front of
// each door and a gill of upright slots behind each front wheel; a huge wraparound rear window running down to a short tail cut off
// square, with two round lamps, a chrome bumper in two halves and four pipes; an open duct in each flank behind the rear wheels.
// Slotted silver alloys with a knock-off nut. Inside, black leather, a burr-walnut instrument panel and a wood-rimmed wheel.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .33, ZF = 1.12, ZR = -1.33, NOSE = 2.19, TAIL = -2.17, TRK = .73, AR = .385;
const SBC = .44, SBS = .08, ST = -.3, RB = -.84, RW = -1.7;   // screen base (centre, and the foot of each pillar), screen top, back of the roof, foot of the rear window

const W = curve([[-2.17, .77], [-2.05, .825], [-1.7, .865], [-1.33, .875], [-.8, .845], [0, .835], [.7, .85], [1.12, .865], [1.6, .85], [1.95, .815], [2.1, .77], [2.19, .7]]),
  YB = curve([[-2.17, .38], [-2.0, .28], [-1.75, .2], [1.7, .185], [1.95, .2], [2.1, .235], [2.19, .3]]),
  YK = curve([[-2.17, .55], [-1.7, .54], [-.4, .46], [.4, .46], [1.12, .52], [2.19, .45]]),
  // the shoulder: low through the doors, swelling over the rear wheels and, a little less, over the front ones
  YW = curve([[-2.17, .69], [-1.9, .75], [-1.33, .82], [-.9, .755], [-.4, .73], [.3, .73], [.7, .73], [1.12, .755], [1.6, .68], [2.0, .575], [2.19, .49]]),
  XW = curve([[-2.17, .74], [-1.9, .79], [-1.33, .82], [-.4, .795], [.7, .795], [1.12, .805], [2.0, .745], [2.19, .63]]),
  X6 = curve([[-2.17, .69], [-1.9, .735], [-1.33, .755], [-.4, .75], [.7, .755], [1.12, .755], [2.0, .695], [2.19, .59]]),
  Y6 = curve([[-2.17, .71], [-1.9, .775], [-1.5, .84], [-1.33, .85], [-1.0, .80], [-.75, .775], [.2, .772], [.7, .775], [1.12, .80], [1.6, .72], [2.0, .605], [2.19, .515]]),
  // the crest of the front wing, the screen pillar, the roof edge and the crest of the rear haunch
  X7 = pieces([[SBS, .70], [.45, .66], [.9, .62], [1.5, .62], [2.0, .59], [2.19, .5]], [[ST, .545], [SBS, .70]], [[RB, .53], [-.55, .55], [ST, .545]], [[TAIL, .62], [-1.75, .66], [-1.3, .61], [RB, .53]]),
  Y7 = pieces([[SBS, .80], [.45, .815], [.8, .83], [1.12, .842], [1.6, .762], [2.0, .645], [2.19, .535]], [[ST, 1.068], [SBS, .80]], [[RB, 1.068], [-.55, 1.09], [ST, 1.068]], [[TAIL, .742], [-1.95, .828], [-1.65, .9], [-1.3, .96], [RB, 1.068]]),
  // inside it: the bonnet, lower than the wings, the screen, the roof, the rear window and boot lid; and the centre line
  X8 = pieces([[SBC, .36], [1.2, .3], [2.19, .24]], [[ST, .28], [SBC, .36]], [[RB, .28], [ST, .28]], [[TAIL, .46], [-1.7, .5], [RB, .28]]),
  Y8 = pieces([[SBC, .815], [.8, .785], [1.3, .728], [1.8, .64], [2.19, .515]], [[ST, 1.098], [.05, 1.0], [SBC, .815]], [[RB, 1.098], [-.55, 1.115], [ST, 1.098]], [[TAIL, .755], [-1.95, .85], [-1.7, .895], [-1.3, .985], [RB, 1.098]]),
  Y9 = pieces([[SBC, .822], [.8, .796], [1.3, .74], [1.8, .648], [2.19, .518]], [[ST, 1.108], [.05, 1.012], [SBC, .822]], [[RB, 1.108], [-.55, 1.124], [ST, 1.108]], [[TAIL, .762], [-1.95, .86], [-1.7, .905], [-1.3, .995], [RB, 1.108]]);

const arch = z => { for (const c of [ZF, ZR]) { const d = Math.abs(z - c); if (d < AR) return TR + Math.sqrt(AR * AR - d * d) * .97; } return 0; };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .02), yw = Math.max(YW(z), yc + .04), xw = Math.min(XW(z), w - .035),
    sill = [w - .065, bo], c = [w, yc], sh = [w - .012, yw - .05], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .025), Math.max(Y6(z), yw + .012)],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SBS && z > RB;
  return [arc2('low', 8, sill, [w - .004, bo + (yc - bo) * .4], c), arc2('up', 10, c, mid(c, sh, .016), sh), arc2('sh', 9, sh, [w - .016, yw + .006], top),
    arc2('led', 5, top, mid(top, p6, 0, .008), p6), arc2('side', 22, p6, mid(p6, p7, cab ? .045 : .03, cab ? .004 : .016), p7),
    arc2('roofo', 10, p7, [p7[0] - (p7[0] - p8[0]) * .2, cab ? Math.max(p7[1], p8[1]) + .03 : p7[1] * .45 + p8[1] * .55], p8), arc2('roofc', 20, p8, mid(p8, p9, 0, .005), p9)];
}

const WIN = [[.01, .80], [-.31, 1.042], [-.45, 1.058], [-.72, 1.055], [-.83, 1.0], [-.85, .80]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * (x / .7) ** 2, inRear = (z, x) => z < RB - .02 && z > RW && x < .53 + .06 * (RB - z) / (RB - RW);

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SBC, SBS, ST, RB, RW]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .013) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - (AR + .012) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .03, rear: .02, wellX: .52, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, y, WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && (inScreen(z, x) || inRear(z, x))) return 'glass';
    return 'paint';
  }});
}

const script = text => canvasTex(512, 128, g => { g.fillStyle = '#e4e6e7'; g.font = 'italic bold 80px "Brush Script MT", "Segoe Script", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 66, 490); });
function dialFace(big) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#d9ddd2'; g.lineCap = 'round';
    const n = big ? 41 : 9, a0 = big ? PI * .75 : PI * 1.15, a1 = big ? PI * 2.25 : PI * 1.85; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), b = i % (big ? 5 : 4) === 0, r0 = b ? 86 : 98; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill(); });
}
// burr walnut: warm brown with dark knots and pale swirls
const walnut = () => canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#6e3413'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * rnd() * 16; g.fillStyle = ['rgba(30,10,2,.45)', 'rgba(170,92,34,.35)', 'rgba(214,140,60,.22)', 'rgba(55,20,5,.3)'][(rnd() * 4) | 0]; g.beginPath(); g.ellipse(x, y, r, r * (.4 + rnd() * .6), rnd() * PI, 0, 7); g.fill(); } });
// the barn find's paint: faded red gone pale in patches, darker blotches, rust and dust
const patina = () => canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#b8402e'; g.fillRect(0, 0, w, h);
  const blot = (n, r0, r1, cols) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = r0 + rnd() * (r1 - r0), c = cols[(rnd() * cols.length) | 0]; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
  blot(70, 30, 110, ['rgba(222,148,128,.6)', 'rgba(210,120,100,.5)', 'rgba(120,30,22,.45)']); blot(120, 4, 16, ['rgba(110,54,20,.9)', 'rgba(140,78,32,.8)']); blot(1400, 1, 3, ['rgba(80,40,16,.85)', 'rgba(216,200,170,.5)']); });

// the slotted silver alloy: polished lip, long and short radial slots by turns, a raised centre and a three-eared knock-off; on a plain grooved tyre
function wheel(M, K, rim) {
  const g = new THREE.Group();
  const T = tyreParts([[-.09, .215], [-.106, .228], [-.117, .262], [-.114, .3], [-.098, .32], [-.058, .328], [0, .33], [.058, .328], [.098, .32], [.114, .3], [.117, .262], [.106, .228], [.09, .215]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.35, .41], [.43, .49], [.51, .57], [.59, .65]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.219, -.09], [.21, .07], [.22, .083], [.218, .093], [.205, .091], [.194, .075], [.188, .045]], rim);
  lathe([[.188, .024], [.13, .02], [.06, .018], [.001, .018]], M.dark);
  const s = new THREE.Shape(); s.absarc(0, 0, .19, 0, PI * 2, false);
  for (let k = 0; k < 18; k++) { const a = k / 18 * PI * 2, h = new THREE.Path(), r0 = k % 2 ? .12 : .086, r1 = .172, da0 = .07, da1 = .105;
    h.moveTo(Math.cos(a - da0) * r0, Math.sin(a - da0) * r0); h.lineTo(Math.cos(a - da1) * r1, Math.sin(a - da1) * r1); h.absarc(0, 0, r1, a - da1, a + da1, false); h.lineTo(Math.cos(a + da0) * r0, Math.sin(a + da0) * r0); h.closePath(); s.holes.push(h); }
  K.add(new THREE.ExtrudeGeometry(s, {depth: .018, bevelEnabled: true, bevelThickness: .005, bevelSize: .003, bevelSegments: 2, curveSegments: 10}).rotateY(PI / 2), rim, .046, 0, 0, g);
  lathe([[.07, .066], [.062, .08], [.04, .086], [.001, .086]], rim);
  K.cyl(.032, .04, .034, M.chrome, .1, 0, 0, 'x', 24, g);
  for (let k = 0; k < 3; k++) { const e = new THREE.Group(); e.rotation.x = k / 3 * PI * 2; g.add(e); K.box(.014, .062, .018, M.chrome, .1, .055, 0, .005, e); }
  K.cyl(.02, .026, .016, M.chrome, .122, 0, 0, 'x', 24, g);
  return g;
}

// paint: [body, metalness, roughness]
const COL = {notte: [0x1a2866, .42, .2], rosso: [0xb3140c, .05, .22], argento: [0xb8bcbe, .65, .28], blu: [0x24468c, .35, .22], patina: [0xffffff, .05, .72]};

export function build(M, {paint = 'notte'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'notte';
  const [hex, metal, rough] = COL[paint], old = paint === 'patina';
  const body = phys({color: hex, metalness: metal, roughness: rough, clearcoat: old ? .1 : 1, clearcoatRoughness: old ? .6 : .075, envMapIntensity: old ? .6 : 1.43, map: old ? patina() : null});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  if (old) for (const g of [S.geo.paint, S.geo.cap]) { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getZ(i) / 4.4 + .5; uv[i * 2 + 1] = p.getY(i) * .55 + p.getX(i) * .31 + .3; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); body.map.wrapS = body.map.wrapT = THREE.RepeatWrapping; }
  glass.color.set(0x56666c); glass.opacity = .38;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.under, M.dark);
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
  const darkC = coat(M.dark), amberC = coat(M.amber);
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .35, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false, side: THREE.DoubleSide});
  const steel = phys({color: 0xc8cbcc, metalness: .95, roughness: .28});

  // ---- the nose: a pair of round lamps in an oval bowl sunk in the front of each wing, under a clear cover with a bright rim
  for (const sd of [-1, 1]) {
    const x = sd * .565, y = .537, z = Math.max(front(x, y), front(x - sd * .1, y)) - .058;
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(-.42, sd * .24, sd * .12); K.root.add(g);
    add(new THREE.CircleGeometry(1, 40).scale(.165, .098, 1), steel, 0, 0, .012, g);
    for (const s of [-1, 1]) K.lamp(.062, s * .072, -.004 * s * sd, .022, {par: g, rings: 2});
    add(new THREE.SphereGeometry(1, 36, 12, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(.172, .104, .075), glass, 0, 0, .016, g).castShadow = false;
    tube(run(0, 2 * PI, 40).slice(1).map(t => [Math.cos(t) * .175, Math.sin(t) * .107, .022]), .011, chr, {closed: true, bend: .02, par: g});
    // the slim lamp under it: amber at the outer end, clear inboard
    { const x2 = sd * .6, y2 = .375, z2 = front(x2, y2); box(.15, .038, .03, chr, x2, y2, z2 - .002, .012); box(.085, .028, .02, M.lens, x2 - sd * .028, y2, z2 + .01, .008); box(.045, .028, .02, M.amber, x2 + sd * .042, y2, z2 + .008, .008); }
  }
  // the two black slots between the lamps, the little badge, and the chrome blade round the front
  for (const sd of [-1, 1]) sheet((u, v) => { const x = sd * (.04 + .28 * u), y = .425 + .058 * v; return [x, y, front(x, y) + .005]; }, [16, 3], darkC, 4);
  { const y = .5, z = front(0, y) + .008; add(new THREE.CircleGeometry(.022, 24), coat(phys({color: 0xa8281c, roughness: .25, clearcoat: 1})), 0, y, z); torus(.023, .004, chr, 0, y, z, 'z'); }
  { const pts = run(-1, 1, 40).map(u => { const x = u * .5; return [x, .382, front(x, .382) + .035]; }); tube(pts, .027, chr, {bend: .03}); }
  // the lower opening with its mesh
  sheet((u, v) => { const x = (2 * u - 1) * .52, y = .25 + .075 * v; return [x, y, front(x, y) + .004]; }, [30, 4], darkC, 4);
  for (let k = -12; k <= 12; k++) line(run(.255, .32, 3).map(y => [k * .04, y, front(k * .04, y) + .007]), .0016, M.iron);

  // ---- the bonnet: its long shut line and the pair of shallow slots near its front
  for (const sd of [-1, 1]) { line(onTop(run(SBC + .02, 1.78, 30).map(z => [sd * Math.min(.45, X7(z) - .12), z]))); line(onTop(run(1.34, 1.62, 8).map(z => [sd * (.11 + (1.62 - z) * .14), z]), .004), .009, M.black); }
  line(onTop(run(-.45, .45, 20).map(x => [x, 1.78])), .003);
  // the engine-room lid over the tail, and the two bright mesh strips beside the foot of the rear window
  line(onTop([...run(RW - .02, -2.13, 14).map(z => [.56, z]), ...run(.56, -.56, 30).map(x => [x, -2.14]), ...run(-2.13, RW - .02, 14).map(z => [-.56, z])], .002), .0032);
  for (const sd of [-1, 1]) line(onTop(run(0, 1, 10).map(t => [sd * (.57 - .02 * t), -1.46 - .28 * t]), .006), .012, chr);

  for (const sd of [-1, 1]) {
    // the side glass in its chrome frame with the front vent, the screen pillar, the drip rail
    tube(onSide(sd, round(WIN, 8), .004), .01, chr, {closed: true, bend: .01});
    line(onSide(sd, run(0, 1, 8).map(t => [-.21 - .02 * t, .96 - .16 * t]), .007), .007, chr);
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .006), Y7(z) + .006, z]), .011, chr, {bend: .01});
    // the door: shut line with its round lower back corner, and the lock button
    line(onSide(sd, [[.14, .772], [.15, .55], [.11, .34], [-.2, .33], [-.6, .34], [-.76, .39], [-.84, .5], [-.88, .65], [-.89, .772]]));
    { const z = -.82, y = .7; add(new THREE.SphereGeometry(.018, 16, 10).scale(.6, 1, 1), chr, sd * (sideX(z, y) + .006), y, z); }
    // three bright strips falling down the front of the door from the wing
    for (let k = 0; k < 3; k++) { const z0 = .22 + k * .048; line(onSide(sd, run(0, 1, 14).map(t => [z0 + .06 * t * t - .03 * t, .78 - .27 * t]), .004), .0085, k === 1 ? steel : chr); }
    // the gill behind the front wheel: a black panel with upright slots
    sheet((u, v) => { const z = .37 + .3 * u, y = .31 + .16 * v; return [sd * (sideX(z, y) + .004), y, z]; }, [20, 6], darkC, 4);
    for (let k = 1; k < 5; k++) { const z = .37 + k * .06; line(onSide(sd, run(.315, .465, 5).map(y => [z, y]), .008), .011, body); }
    // the repeater on the front wing
    { const z = 1.66, y = .56, x = sideX(z, y); add(new THREE.SphereGeometry(1, 16, 10).scale(.012, .018, .05), amberC, sd * (x + .004), y, z); }
    // the open duct in the flank behind the rear wheel
    sheet((u, v) => { const z = -1.79 - .22 * u, y = .39 + (.22 - .05 * u) * v; return [sd * (sideX(z, y) + .005), y, z]; }, [14, 8], darkC, 4);
    line(onSide(sd, round([[-1.79, .39], [-1.79, .61], [-2.01, .56], [-2.01, .39]], 6), .006), .007, M.black);
    // the alloy cover along the foot of the body, between the wheels
    { const z0 = ZR + AR + .03, z1 = ZF - AR - .03;
      tube(run(z0, z1, 30).map(z => [sd * (sideX(z, .235) - .004), .2, z]), .03, steel, {bend: .02});
      line(run(z0, z1, 30).map(z => [sd * (sideX(z, .25) + .004), .255, z]), .008, M.black); }
    // the wheel arch edges
    for (const c of [ZF, ZR]) tube(run(.04, PI - .04, 40).map(t => { const z = c - AR * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .004), s[1] + .004, z]; }), .007, body, {bend: .006});
    // the script on the sail
    { const z = -1.02, y = .93, x = sideX(z, y); const e = add(new THREE.PlaneGeometry(.17, .0425), decal(script('GT Strada')), sd * (x + .012), y, z); e.rotation.set(0, sd * PI / 2, 0); e.rotateX(-.42); }
    // the chrome bullet mirrors
    { const z = .02, y = .815, x = X6(z); tube([[sd * x, y - .02, z], [sd * (x + .08), y + .04, z - .01]], .01, chr); add(new THREE.SphereGeometry(.052, 24, 14).scale(1, .9, 1.25), chr, sd * (x + .1), y + .068, z - .01); add(new THREE.CircleGeometry(.042, 24).scale(1, .9, 1), steel, sd * (x + .1), y + .068, z - .08).rotation.y = PI; }
    // the tail: a round lamp, orange with a red heart, in a bright rim
    { const x = sd * .57, y = .6, z = back(x, y); cyl(.086, .086, .03, chr, x, y, z - .002, 'z', 36);
      add(new THREE.SphereGeometry(.076, 32, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .35), M.amber, x, y, z - .016);
      add(new THREE.SphereGeometry(.034, 24, 8, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .8), M.red, x, y, z - .024); }
    { const x = sd * .12, y = .645, z = back(x, y); add(new THREE.SphereGeometry(.022, 16, 10).scale(1, 1, .7), chr, x, y, z - .006); }
    // half of the bumper: from the plate, round the corner and along the side to the duct
    { const path = run(.21, .66, 16).map(x => [sd * x, .46, back(x, .46) - .04]);
      for (const z of [-2.1, -2.04, -1.98]) path.push([sd * (sideX(z, .46) + .022), .46, z]);
      tube(path, .032, chr, {bend: .05}); }
    // two pipes each side, one out of an oval silencer
    { const y = .235, z = TAIL + .12; add(new THREE.SphereGeometry(1, 24, 12).scale(.14, .065, .2), M.iron, sd * .5, y, z + .14);
      cyl(.036, .036, .24, M.iron, sd * .53, y, z - .03, 'z', 20); add(new THREE.CircleGeometry(.027, 20), M.dark, sd * .53, y, z - .152).rotation.y = PI;
      cyl(.028, .028, .2, steel, sd * .68, y + .03, z + .03, 'z', 20); add(new THREE.CircleGeometry(.02, 20), M.dark, sd * .68, y + .03, z - .072).rotation.y = PI; }
  }
  // the painted valance turned in under the bumper, and the blank plate between its halves
  sheet((u, v) => { const x = (2 * u - 1) * .72; return [x, .33 + .15 * v, TAIL + .012 + (1 - v) * (1 - v) * .05 + .12 * Math.pow(Math.abs(x) / .72, 4)]; }, [40, 8], body, 3);
  { const y = .42, z = back(0, y); box(.36, .15, .012, steel, 0, y, z - .045, .012); for (const sd of [-1, 1]) box(.02, .06, .02, M.black, sd * .13, y + .09, z - .03, .004); }
  // the screen and the rear window in their bright surrounds
  tube(run(-1, 1, 44).map(u => { const x = u * .7, z = SBC - (SBC - SBS) * u * u + .006; return [x, topY(z, x) + .005, z]; }), .009, chr, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .54; return [x, topY(ST - .004, x) + .004, ST - .004]; }), .008, chr, {bend: .01});
  { const top = run(-1, 1, 24).map(u => [u * .53, RB - .02]), right = run(0, 1, 16).map(t => [.53 + .06 * t, RB - .02 - (RB - .02 - RW) * t]), bottom = run(1, -1, 24).map(u => [u * .59, RW]), left = run(1, 0, 16).map(t => [-.53 - .06 * t, RB - .02 - (RB - .02 - RW) * t]);
    tube(onTop([...top, ...right, ...bottom, ...left], .006), .012, chr, {closed: true, bend: .06}); }
  // two bright wipers, parked
  for (const x0 of [.4, -.12]) { const za = SBC - .05, zb = SBC - .18; line([[x0, topY(SBC + .03, x0) + .012, SBC + .03], [x0 - .05, topY(za, x0 - .05) + .03, za], [x0 - .42, topY(zb, x0 - .42) + .024, zb]], .006, chr); line([[x0 - .08, topY(za + .012, x0 - .08) + .016, za + .012], [x0 - .44, topY(zb + .02, x0 - .44) + .014, zb + .02]], .007, M.black); }

  // ---- cockpit: black leather, the burr-walnut panel with its dials and toggles, vents below it, the chrome-knobbed lever
  const leather = phys({color: 0x17171a, roughness: .45, clearcoat: .25, clearcoatRoughness: .35, map: grain('#d8d8d8', ['rgba(255,255,255,.09)', 'rgba(0,0,0,.18)'], 3200, 2, {repeat: [3, 3]})});
  const carpet = phys({color: 0x121214, roughness: .98}), burr = phys({color: 0xffffff, map: walnut(), roughness: .25, clearcoat: 1, clearcoatRoughness: .08}),
    wood = phys({color: 0x8a4416, roughness: .22, clearcoat: 1, clearcoatRoughness: .08}), cream = phys({color: 0xbfb6a4, roughness: .9}), stitch = phys({color: 0x55555a, roughness: .8}), ivory = phys({color: 0xf2efe4, roughness: .5});
  box(1.32, .02, 1.7, carpet, 0, .19, -.25, .005);
  box(.28, .24, 1.3, leather, 0, .32, -.22, .06);
  box(.8, .012, .52, cream, 0, 1.078, -.56, .004);   // the headlining
  box(1.36, .48, .05, leather, 0, .46, -1.1, .02); box(1.3, .03, .5, carpet, 0, .72, -1.36, .01);
  box(1.46, .42, .04, carpet, 0, .4, .46, .01);
  for (const sd of [-1, 1]) { box(.05, .5, 1.3, leather, sd * .73, .49, -.32, .02); box(.09, .05, .6, leather, sd * .69, .62, -.36, .022); tube([[sd * .66, .66, -.22], [sd * .655, .675, -.3], [sd * .66, .66, -.4]], .01, chr);
    add(new THREE.CircleGeometry(.09, 32).scale(1.3, .8, 1), M.dark, sd * .704, .38, -.05).rotation.y = -sd * PI / 2; }
  for (const x of [-.37, .37]) {
    box(.46, .09, .5, leather, x, .28, -.62, .04);
    for (const s of [-1, 1]) box(.08, .1, .48, leather, x + s * .19, .315, -.62, .045);
    for (let k = 0; k < 6; k++) box(.006, .006, .36, stitch, x - .11 + k * .044, .327, -.6, .002);
    const b = new THREE.Group(); b.position.set(x, .55, -.92); b.rotation.x = -.26; K.root.add(b);
    box(.44, .54, .1, leather, 0, 0, 0, .045, b);
    for (const s of [-1, 1]) box(.085, .48, .13, leather, s * .185, -.03, .032, .042, b);
    for (let k = 0; k < 6; k++) box(.006, .36, .008, stitch, -.11 + k * .044, -.03, .052, .002, b);
  }
  // the crash pad over the panel, the walnut facing the driver
  box(1.46, .07, .26, leather, 0, .79, .3, .032);
  box(1.42, .2, .05, leather, 0, .66, .26, .015);
  box(1.18, .15, .012, burr, -.04, .685, .229, .004);
  const face = (x, y, r, big) => { const g = new THREE.Group(); g.position.set(x, y, .22); g.rotation.y = PI; K.root.add(g);
    add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(big), roughness: .35}), 0, 0, 0, g); torus(r + .003, .005, chr, 0, 0, .002, 'z', g, 36);
    box(.004, r * .8, .002, ivory, 0, r * .3, .004, .001, g).rotation.z = .9 - big * 1.7; };
  face(.45, .695, .058, 1); face(.315, .695, .058, 1);
  for (let k = 0; k < 4; k++) face(.12 - k * .13, .708, .044, 0);
  for (let k = 0; k < 6; k++) { const x = .17 - k * .088; cyl(.007, .009, .045, chr, x, .628, .21, 'z', 10).rotation.x = PI / 2 - .5; add(new THREE.SphereGeometry(.011, 10, 8), chr, x, .638, .19); }
  cyl(.014, .014, .012, chr, .22, .66, .22, 'z', 16);
  // the centre stack: two chrome-barred vents and their knobs, then the lever and the fly-off brake
  box(.5, .2, .06, leather, -.04, .5, .25, .02);
  for (const x of [.07, -.15]) { box(.19, .08, .012, M.dark, x, .525, .217, .004); for (let k = 0; k < 5; k++) box(.18, .006, .01, steel, x, .497 + k * .014, .209, .002); box(.012, .09, .014, chr, x - .1, .525, .208, .003); }
  for (const x of [.02, -.1]) box(.05, .05, .02, chr, x, .435, .218, .008);
  cyl(.022, .046, .09, leather, .02, .47, -.14, 'y', 20); cyl(.008, .008, .1, chr, .02, .55, -.14, 'y', 10); add(new THREE.SphereGeometry(.03, 20, 14), chr, .02, .61, -.14);
  tube([[-.06, .45, -.22], [-.06, .58, -.34], [-.06, .63, -.4]], .018, M.black);
  for (const [x, w] of [[.23, .05], [.34, .06], [.47, .055]]) { box(w, .08, .012, M.alloy, x, .29, .3, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .36, .35, 'y', 6).rotation.x = .5; }
  cyl(.026, .03, .22, M.black, .37, .622, .13, 'z', 18).rotation.x = .3;

  // the wheel: a wood rim on three bright spokes, each with a long slot
  const helm = new THREE.Group(); { const w = helm; w.position.set(.37, .668, .0); w.rotation.x = .3; K.root.add(w);
    torus(.182, .015, wood, 0, 0, 0, 'z', w, 80);
    const s = new THREE.Shape(); s.moveTo(.02, -.03); s.lineTo(.172, -.018); s.lineTo(.172, .018); s.lineTo(.02, .03); s.closePath();
    { const h = new THREE.Path(); h.moveTo(.066, -.007); h.lineTo(.148, -.005); h.absarc(.148, 0, .005, -PI / 2, PI / 2, false); h.lineTo(.066, .007); h.absarc(.066, 0, .007, PI / 2, PI * 1.5, false); s.holes.push(h); }
    for (const a of [PI * 1.5, .1, PI - .1]) add(new THREE.ExtrudeGeometry(s, {depth: .005, bevelEnabled: false, curveSegments: 10}).rotateZ(a), steel, 0, 0, .004, w);
    cyl(.046, .046, .012, steel, 0, 0, .004, 'z', 28, w); cyl(.03, .026, .03, chr, 0, 0, -.006, 'z', 24, w); cyl(.012, .012, .006, M.black, 0, 0, -.024, 'z', 16, w); }

  const rim = phys({color: 0xc6c9c8, metalness: .75, roughness: .32, clearcoat: .5});
  const w = wheel(M, K, rim), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  // Subtle bright seat belt hardware, independent of existing barn-find body finish.
  for(const x of [-.37,.37]){box(.055,.018,.085,M.alloy,x*.5,.37,-.5,.005);box(.035,.019,.028,M.dark,x*.5,.38,-.5,.004);}

  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.37, .975, -.6], look: [.37, .76, 2], fov: 72}, name: 'Bizzarrini 5300 Strada', sub: '1965 · from your photos · ' + paint, length: 4.37, height: 1.12, centre: .48, road: true};
}
