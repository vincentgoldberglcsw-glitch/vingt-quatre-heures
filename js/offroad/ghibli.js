// Maserati Ghibli (1967, the SS), from the owner's photos of a red car: one lofted steel skin.
// A very long, low wedge of a nose with a raised scoop down the middle of the bonnet, the pop-up headlamps shut under flat lids,
// a full-width mesh grille in a chrome rim with the trident and two small lamps, louvres behind each front wheel, chrome-framed
// glass, a fastback that runs down to a short tail, a chrome rear bumper wrapped round the corners, amber / red / white tail lamps,
// two pipes under the left side and one aerial on the right wing. Slotted silver alloys on plain tyres.
// Inside, black leather, a grey instrument panel and a wood-rimmed wheel with three drilled spokes.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .335, ZF = 1.405, ZR = -1.145, NOSE = 2.28, TAIL = -2.27, TRK = .755, AR = .39;
const SBC = .7, SBS = .34, ST = -.08, RB = -.95, RW = -1.68;   // screen base (centre, and the foot of each pillar), screen top, back of the roof, foot of the rear window

const W = curve([[-2.27, .82], [-2.18, .86], [-1.9, .89], [-1.2, .905], [0, .89], [1.0, .895], [1.6, .89], [1.95, .87], [2.15, .83], [2.28, .75]]),
  YB = curve([[-2.27, .42], [-2.12, .34], [-1.9, .27], [-1.6, .215], [1.8, .215], [2.0, .235], [2.15, .26], [2.25, .3], [2.28, .355]]),
  YK = curve([[-2.27, .55], [-1.9, .56], [-1, .55], [0, .52], [1, .55], [1.8, .52], [2.28, .44]]),
  // the shoulder: level under the side glass, swelling a little over the rear wheels, falling away along the front wing to the nose
  YW = curve([[-2.27, .73], [-2.0, .80], [-1.6, .865], [-1.25, .885], [-.9, .85], [-.6, .825], [.4, .828], [.7, .825], [1.1, .805], [1.45, .765], [1.75, .69], [2.0, .605], [2.28, .485]]),
  XW = curve([[-2.27, .79], [-2, .825], [-1.4, .84], [0, .835], [1, .835], [1.6, .82], [2.0, .78], [2.28, .69]]),
  X6 = curve([[-2.27, .74], [-2, .775], [-1.4, .775], [-.7, .795], [.4, .795], [1.45, .765], [2.0, .71], [2.28, .64]]),
  Y6 = curve([[-2.27, .752], [-2.0, .825], [-1.6, .895], [-1.25, .91], [-1.05, .89], [-.8, .848], [-.6, .843], [.4, .845], [.7, .843], [1.1, .825], [1.45, .785], [1.75, .71], [2.0, .625], [2.28, .5]]),
  // the crest of the front wing, the screen pillar, the roof edge and the crest of the fastback
  X7 = pieces([[SBS, .74], [.7, .67], [1.2, .65], [2.0, .61], [2.28, .55]], [[ST, .575], [SBS, .74]], [[RB, .565], [-.5, .585], [ST, .575]], [[TAIL, .66], [-2.0, .68], [-1.6, .66], [RB, .565]]),
  Y7 = pieces([[SBS, .866], [.7, .878], [1.1, .862], [1.45, .818], [1.75, .745], [2.0, .66], [2.28, .508]], [[ST, 1.148], [SBS, .866]], [[RB, 1.138], [-.5, 1.165], [ST, 1.148]], [[TAIL, .765], [-2.0, .862], [-1.65, .975], [-1.35, 1.065], [RB, 1.138]]),
  // inside it: the bonnet, the screen, the roof, the rear window and boot lid; and the centre line
  X8 = pieces([[SBC, .32], [1.2, .32], [2.28, .28]], [[ST, .29], [SBC, .36]], [[RB, .28], [ST, .29]], [[TAIL, .46], [-1.7, .5], [RB, .28]]),
  Y8 = pieces([[SBC, .874], [1.1, .858], [1.45, .815], [1.75, .743], [2.0, .665], [2.28, .515]], [[ST, 1.178], [.25, 1.065], [SBC, .874]], [[RB, 1.174], [-.5, 1.196], [ST, 1.178]], [[TAIL, .775], [-2.0, .872], [-1.68, .978], [-1.35, 1.08], [RB, 1.174]]),
  Y9 = pieces([[SBC, .878], [1.1, .862], [1.45, .819], [1.75, .747], [2.0, .668], [2.28, .517]], [[ST, 1.186], [.25, 1.072], [SBC, .878]], [[RB, 1.182], [-.5, 1.204], [ST, 1.186]], [[TAIL, .779], [-2.0, .877], [-1.68, .983], [-1.35, 1.086], [RB, 1.182]]),
  // the height of the scoop above the bonnet
  SC = curve([[.66, .045], [.9, .048], [1.3, .036], [1.6, .016], [1.8, 0]]);

// Batch A: retain the original opening inside its radius. A 25 mm smoothstep
// return removes the discontinuous drop at both arch feet without changing axle or tyre size.
const ARCH_RETURN=.025, ARCHES=[[ZF,AR,.97],[ZR,AR,.97]];
const arch = z => { let y=0; for(const [c,r,k] of ARCHES){const d=Math.abs(z-c);if(d<=r)y=Math.max(y,TR+k*Math.sqrt(Math.max(0,r*r-d*d)));else if(d<r+ARCH_RETURN){const t=1-(d-r)/ARCH_RETURN;y=Math.max(y,TR*t*t*(3-2*t));}}return y; };
const scoop = (z, x) => { if (z < .62 || z > 1.8) return 0; const t = Math.min(1, Math.max(0, (.205 - x) / .075)); return SC(z) * t * t * (3 - 2 * t); };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .02), yw = Math.max(YW(z), yc + .045), xw = Math.min(XW(z), w - .035),
    sill = [w - .06, bo], c = [w, yc], sh = [w - .012, yw - .055], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .025), Math.max(Y6(z), yw + .012)],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SBS && z > RB;
  const roof = arc2('roofc', 16, p8, mid(p8, p9, 0, .005), p9); roof.pts = roof.pts.map(([x, y]) => [x, y + scoop(z, x)]);
  return [arc2('low', 8, sill, [w - .008, bo + (yc - bo) * .45], c), arc2('up', 10, c, mid(c, sh, .012), sh), arc2('sh', 7, sh, [w - .016, yw + .004], top),
    arc2('led', 5, top, mid(top, p6, 0, .008), p6), arc2('side', 18, p6, mid(p6, p7, cab ? .045 : .018, .004), p7),
    arc2('roofo', 8, p7, [p7[0] - (p7[0] - p8[0]) * .22, Math.max(p7[1], p8[1]) + (cab ? .032 : .004)], p8), roof];
}

// the side glass: the quarter light, the door glass and the front vent, in one chrome frame
const WIN = [[.215, .862], [-.09, 1.128], [-.22, 1.142], [-.55, 1.14], [-.82, 1.12], [-1.11, 1.07], [-1.095, .902], [-.72, .858]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * (x / .74) ** 2, inRear = (z, x) => z < RB - .02 && z > RW && x < .5 + .12 * (RB - z) / (RB - RW);

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SBC, SBS, ST, RB, RW]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .022) zs.push(z);
for(const [c,r] of ARCHES){for(let i=0;i<=48;i++){const z=c-r*Math.cos(i/48*PI);zs.push(z);}for(const sign of [-1,1])for(let i=0;i<=5;i++){const z=c+sign*(r+ARCH_RETURN*i/5);zs.push(z);}}
  return loft({section, yb: YB, zs, front: .025, rear: .025, wellX: .53, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, y, WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && (inScreen(z, x) || inRear(z, x))) return 'glass';
    return 'paint';
  }});
}

// the trident: silver, on two short red bars; no lettering
function trident() {
  return canvasTex(256, 256, g => { const fill = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); };
    fill('#dfe2e3', [[128, 8], [150, 62], [138, 58], [137, 172], [119, 172], [118, 58], [106, 62]]);
    for (const s of [-1, 1]) fill('#dfe2e3', [[128 + s * 92, 36], [128 + s * 82, 100], [128 + s * 62, 146], [128 + s * 6, 172], [128 + s * 6, 148], [128 + s * 46, 128], [128 + s * 62, 90], [128 + s * 62, 74], [128 + s * 54, 80]]);
    fill('#dfe2e3', [[60, 176], [196, 176], [184, 196], [72, 196]]);
    g.fillStyle = '#b3241c'; g.fillRect(74, 204, 108, 14); g.fillRect(80, 228, 96, 14);
    g.fillStyle = '#dfe2e3'; g.fillRect(74, 218, 108, 10); g.fillRect(84, 242, 88, 8); });
}
const script = (text, colour = '#e4e6e7') => canvasTex(512, 128, g => { g.fillStyle = colour; g.font = 'italic bold 84px "Brush Script MT", "Segoe Script", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 66, 490); });
function dialFace(big) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#d9ddd2'; g.lineCap = 'round';
    const n = big ? 41 : 17, a0 = PI * .75, a1 = PI * 2.25; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), b = i % (big ? 5 : 4) === 0, r0 = b ? 86 : 98; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    if (big) { g.strokeStyle = '#c4231a'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 106, a0 + (a1 - a0) * .82, a1); g.stroke(); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill(); });
}

// the slotted silver alloy: a broad polished lip, a ring of narrow radial slots, and a flat centre with its studs; on a plain grooved tyre
function wheel(M, K, rim) {
  const g = new THREE.Group();
  const T = tyreParts([[-.088, .22], [-.104, .232], [-.114, .268], [-.111, .304], [-.096, .324], [-.056, .333], [0, .335], [.056, .333], [.096, .324], [.111, .304], [.114, .268], [.104, .232], [.088, .22]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.35, .41], [.43, .49], [.51, .57], [.59, .65]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.224, -.088], [.216, .068], [.225, .082], [.223, .092], [.212, .09], [.202, .078], [.196, .05]], rim);
  lathe([[.196, .03], [.14, .026], [.06, .024], [.001, .024]], M.dark);
  const s = new THREE.Shape(); s.absarc(0, 0, .198, 0, PI * 2, false);
  for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2, h = new THREE.Path(), r0 = .098, r1 = .18, da0 = .095, da1 = .135;
    h.moveTo(Math.cos(a - da0) * r0, Math.sin(a - da0) * r0); h.lineTo(Math.cos(a - da1) * r1, Math.sin(a - da1) * r1); h.absarc(0, 0, r1, a - da1, a + da1, false); h.lineTo(Math.cos(a + da0) * r0, Math.sin(a + da0) * r0); h.closePath(); s.holes.push(h); }
  const face = new THREE.ExtrudeGeometry(s, {depth: .02, bevelEnabled: true, bevelThickness: .005, bevelSize: .004, bevelSegments: 2, curveSegments: 12}).rotateY(PI / 2);
  K.add(face, rim, .05, 0, 0, g);
  lathe([[.082, .072], [.074, .084], [.05, .088], [.001, .088]], rim);
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; K.cyl(.009, .009, .008, M.dark, .09, Math.sin(a) * .048, Math.cos(a) * .048, 'x', 12, g); K.cyl(.006, .007, .012, M.alloy, .093, Math.sin(a) * .048, Math.cos(a) * .048, 'x', 6, g); }
  K.cyl(.018, .022, .02, M.alloy, .095, 0, 0, 'x', 24, g);
  return g;
}

// paint: [body, metalness, roughness]; chiaro is the red in the photos, the others are the colours the car had before
const COL = {chiaro: [0xe31005, 0, .26], rosso: [0xa31a14, .1, .24], verde: [0x98a226, .55, .26], blu: [0x141c3a, .45, .24]};

export function build(M, {paint = 'chiaro'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'chiaro';
  const [hex, metal, rough] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough * 0.91, clearcoat: 1, clearcoatRoughness: 0.075, envMapIntensity: 1.42});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x44525a); glass.opacity = .42;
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
  const darkC = coat(M.dark), blackC = coat(M.black), amberC = coat(M.amber);
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .35, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false, side: THREE.DoubleSide});
  const badge = decal(trident()), steel = phys({color: 0xc8cbcc, metalness: .95, roughness: .28});

  // ---- the nose: the wide mouth with its mesh, the chrome rim round it, the trident and the two small lamps
  const GT = .488, GB = .338, gw = y => .665 + .075 * Math.min(1, (y - GB) / (GT - GB));
  sheet((u, v) => { const y = GB + (GT - GB) * v, x = (2 * u - 1) * gw(y); return [x, y, front(x, y) + .005]; }, [48, 6], darkC, 4);
  { const mesh = [], at = (x, y) => [x, y, front(x, y) + .008];
    for (let k = -30; k <= 30; k++) for (const s of [-1, 1]) { const pts = run(GB + .006, GT - .006, 4).map(y => { const x = k * .048 + s * (y - (GB + GT) / 2) * .9; return Math.abs(x) < gw(y) - .01 ? at(x, y) : null; }).filter(Boolean); if (pts.length > 1) mesh.push(pts); }
    for (const p of mesh) tube(p, .0019, M.alloy, {bend: .004, cap: false}); }
  { const rimPts = [...run(-1, 1, 36).map(u => [u * (gw(GT) - .02), GT]), [gw(GT), GT - .03], [gw(GT) - .035, GB + .045], ...run(1, -1, 36).map(u => [u * (gw(GB) + .015), GB]), [-(gw(GT) - .035), GB + .045], [-gw(GT), GT - .03]];
    tube(rimPts.map(([x, y]) => [x, y, front(x, y) + .012]), .011, chr, {closed: true, bend: .03}); }
  { const y = .418, z = Math.max(front(0, .45), front(0, .39)) + .022; add(new THREE.PlaneGeometry(.135, .135), badge, 0, y, z); }
  for (const sd of [-1, 1]) { const x = sd * .575, y = .395, z = front(x, y); box(.135, .058, .03, chr, x, y, z + .006, .012); box(.118, .042, .02, M.lens, x, y, z + .016, .01); }
  // the painted valance tucked under the mouth, with its lower slot
  const lip = (x, v) => NOSE - .02 - (1 - v) * .025 - .12 * Math.pow(Math.abs(x) / .72, 4);
  sheet((u, v) => { const x = (2 * u - 1) * .72; return [x, .222 + .135 * v, lip(x, v)]; }, [40, 4], body, 3);
  sheet((u, v) => { const x = (2 * u - 1) * .55, t = .3 + .32 * v; return [x, .222 + .135 * t, lip(x, t) + .006]; }, [30, 2], darkC, 4);
  { const z = 2.17, y = topY(z, 0); const d = add(new THREE.CircleGeometry(.024, 24), coat(phys({color: 0x1d3f8c, roughness: .2, clearcoat: 1})), 0, y + .006, z); d.rotation.x = -1.05; torus(.025, .004, chr, 0, y + .006, z, 'z').rotation.x = -1.05; }

  // ---- the bonnet: its shut line, the two headlamp lids ahead of it, the edges of the scoop
  line(onTop(run(SBC + .01, 1.8, 24).map(z => [Math.min(.55, X7(z) - .07), z])));
  line(onTop(run(SBC + .01, 1.8, 24).map(z => [-Math.min(.55, X7(z) - .07), z])));
  line(onTop(run(-.54, .54, 30).map(x => [x, 1.8])), .003);
  for (const sd of [-1, 1]) line(onTop(round([[sd * .36, 1.83], [sd * .7, 1.83], [sd * .68, 2.14], [sd * .36, 2.14]], 12), .002), .003);
  line(onTop(run(-.68, .68, 30).map(x => [x, 2.185])));

  for (const sd of [-1, 1]) {
    // the side glass in its chrome frame, the pillar between door glass and quarter light, the front vent
    tube(onSide(sd, round(WIN, 8), .004), .009, chr, {closed: true, bend: .01});
    line(onSide(sd, run(0, 1, 8).map(t => [-.8 + .08 * t, 1.12 - .262 * t]), .007), .011, chr);
    line(onSide(sd, run(0, 1, 8).map(t => [-.215 + .205 * t, 1.138 - .278 * t]), .007), .007, chr);
    // the screen pillar in chrome, and the bright drip rail along the roof edge
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .006), Y7(z) + .006, z]), .011, chr, {bend: .01});
    tube(run(ST, -1.12, 20).map(z => [sd * (X7(z) + .006), Y7(z) - .006, z]), .006, chr, {bend: .01});
    // the door: its shut lines and the long chrome handle
    line(onSide(sd, [[.37, .846], [.42, .74], [.425, .6], [.41, .4], [.385, .25], [.2, .245], [-.4, .245], [-.62, .255], [-.68, .42], [-.715, .65], [-.725, .845]]));
    { const z = -.6, y = .778, x = sideX(z, y); box(.014, .022, .165, chr, sd * (x + .012), y, z, .006); box(.01, .03, .02, chr, sd * (x + .004), y, z + .06, .003); }
    // five louvres behind the front wheel, shorter toward the bottom
    for (let k = 0; k < 5; k++) { const y = .622 - k * .021; line(onSide(sd, run(.585, 1.085 - k * .012, 12).map(z => [z, y - (z - .585) * .012]), .003), .0062, M.dark); }
    // the amber repeater on the front wing, and the small badge by the louvres
    { const z = 2.04, y = .56, x = sideX(z, y); add(new THREE.SphereGeometry(.026, 16, 10).scale(.5, 1, 1), M.amber, sd * (x + .004), y, z); torus(.028, .004, chr, sd * (x + .004), y, z, 'x'); }
    { const z = .52, y = .575, x = sideX(z, y); box(.006, .034, .024, steel, sd * (x + .003), y, z, .002); }
    // the sill: a black rocker with a bright strip along its top, between the wheels
    { const z0 = ZR + AR + .03, z1 = ZF - AR - .03;
      sheet((u, v) => { const z = z0 + (z1 - z0) * u, y = .178 + .06 * v; return [sd * (sideX(z, .238) + .006 - (1 - v) * .03), y, z]; }, [30, 2], blackC, 4);
      tube(run(z0, z1, 30).map(z => [sd * (sideX(z, .248) + .008), .246, z]), .008, chr, {bend: .01}); }
    // the wheel arch edges, pressed out a little
    for (const c of [ZF, ZR]) tube(run(.04, PI - .04, 40).map(t => { const z = c - AR * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .004), s[1] + .004, z]; }), .008, body, {bend: .006});
    // the crest on the sail behind the quarter light
    { const z = -1.25, y = .99, x = sideX(z, y); torus(.024, .004, chr, sd * (x + .006), y, z, 'x'); add(new THREE.PlaneGeometry(.035, .035), badge, sd * (x + .008), y, z).rotation.y = sd * PI / 2; }
    // tail lamps in bright rims: amber at the corner, red in the middle, white inboard
    { const at = (x, y, o) => [x, y, back(x, y) - o], band = (a, b, m) => sheet((u, v) => at(sd * (a + (b - a) * u), .603 + .108 * v, .012), [6, 4], m, 5);
      band(.43, .515, coat(M.lens)); band(.515, .66, coat(M.red)); band(.66, .77, amberC);
      sheet((u, v) => at(sd * (.53 + .05 * u), .625 + .066 * v, .016), [2, 2], coat(phys({color: 0xb0140c, roughness: .08, clearcoat: 1, emissive: 0x3a0300, emissiveIntensity: .8})), 6);
      for (const x of [.515, .66]) line(run(.603, .711, 6).map(y => at(sd * x, y, .016)), .004, chr);
      tube([...run(.425, .775, 14).map(x => at(sd * x, .714, .014)), ...run(.775, .425, 14).map(x => at(sd * x, .6, .014))], .008, chr, {closed: true, bend: .022}); }
  }
  // the screen and rear window in their bright surrounds
  tube(run(-1, 1, 44).map(u => { const x = u * .74, z = SBC - (SBC - SBS) * u * u + .006; return [x, topY(z, x) + .005, z]; }), .009, chr, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .57; return [x, topY(ST - .004, x) + .004, ST - .004]; }), .008, chr, {bend: .01});
  { const top = run(-1, 1, 24).map(u => [u * .5, RB - .02]), right = run(0, 1, 16).map(t => [.5 + .12 * t, RB - .02 - (RB - .02 - RW) * t]), bottom = run(1, -1, 24).map(u => [u * .62, RW]), left = run(1, 0, 16).map(t => [-.5 - .12 * t, RB - .02 - (RB - .02 - RW) * t]);
    tube(onTop([...top, ...right, ...bottom, ...left], .006), .012, chr, {closed: true, bend: .05}); }
  // two bright wipers, parked
  for (const x0 of [.42, -.14]) { const za = SBC - .06, zb = SBC - .2; line([[x0, topY(SBC + .02, x0) + .012, SBC + .02], [x0 - .06, topY(za, x0 - .06) + .03, za], [x0 - .44, topY(zb, x0 - .44) + .024, zb]], .006, chr); line([[x0 - .08, topY(za + .015, x0 - .08) + .016, za + .015], [x0 - .46, topY(zb + .02, x0 - .46) + .014, zb + .02]], .007, M.black); }
  // the door mirror, a chrome bullet on the left only
  { const z = .3, y = .875, x = X6(z); tube([[x + .01, y - .02, z], [x + .085, y + .045, z - .02]], .012, chr); add(new THREE.SphereGeometry(.056, 24, 14).scale(1, .85, 1.15), chr, x + .105, y + .072, z - .03); add(new THREE.CircleGeometry(.045, 24).scale(1, .85, 1), steel, x + .105, y + .072, z - .097).rotation.y = PI; }

  // ---- the tail: the boot lid, the two scripts, the plate recess, the wrap-round chrome bumper, the pipes and the aerial
  line(onTop([...run(RW - .03, -2.21, 16).map(z => [.62 + (RW - .03 - z) * .17, z]), ...run(.71, -.71, 40).map(x => [x, -2.22]), ...run(-2.21, RW - .03, 16).map(z => [-(.62 + (RW - .03 - z) * .17), z])], .002), .0032);
  line(onTop(run(-.62, .62, 30).map(x => [x, RW - .03])), .003);
  { const y = .66, z = back(0, y); box(.33, .055, .014, M.black, 0, y + .005, z - .012, .005); box(.3, .075, .008, M.trim, 0, .605, back(0, .6) - .008, .003); }
  for (const [x, text, w] of [[.3, 'Maserati', .17], [-.3, 'Ghibli SS', .21]]) { const y = .655, z = back(x, y); add(new THREE.PlaneGeometry(w, w / 4), decal(script(text)), x, y, z - .013).rotation.y = PI; }
  { // the bumper blade follows the body from behind the rear wheel, round the corner and across
    const Y0 = .462, Y1 = .555, ZE = -1.66, x0 = sideX(TAIL + .1, .51), path = [];
    for (const z of run(ZE, TAIL + .14, 14)) path.push([sideX(z, .51) + .028, z]);
    for (const t of run(0, 1, 6).slice(1)) { const x = x0 - .05 * t; path.push([x + .03 - .018 * t, back(x, .51) - .008 - .03 * t]); }
    for (const x of run(x0 - .1, 0, 16)) path.push([x, back(x, .51) - .042]);
    const full = [...path.map(([x, z]) => [x, z]), ...path.slice(0, -1).reverse().map(([x, z]) => [-x, z])], n = full.length - 1;
    sheet((u, v) => { const [x, z] = full[Math.round(u * n)], out = Math.sin(v * PI) * .012, len = Math.hypot(x, Math.min(0, z + 1.7) * 2) || 1; return [x + x / len * out, Y0 + (Y1 - Y0) * v, z + Math.min(0, z + 1.7) * 2 / len * out]; }, [n, 6], chr, 6);
    for (const y of [Y0, Y1]) tube(full.map(([x, z]) => [x, y, z]), .01, chr, {bend: .01});
    for (const sd of [-1, 1]) box(.09, .024, .03, chr, sd * .11, Y1 + .016, back(0, .55) - .04, .006); }
  // the lower tail panel's bright edge, and the two pipes under the left side
  tube(run(-1, 1, 30).map(u => { const x = u * .7; return [x, .464, back(x, .466) - .004]; }), .005, body, {bend: .01});
  for (const [x, len] of [[.62, .3], [.52, .27]]) { const y = .268, z = TAIL + .08; cyl(.037, .037, len, steel, x, y, z, 'z', 24); add(new THREE.CircleGeometry(.03, 24), M.dark, x, y, z - len / 2 - .002).rotation.y = PI; cyl(.05, .05, .3, M.iron, x, y, z + len / 2 + .1, 'z', 20); }
  // the painted valance under the bumper, turned in toward the pipes
  sheet((u, v) => { const x = (2 * u - 1) * .74; return [x, .3 + .17 * v, TAIL + .01 + (1 - v) * (1 - v) * .05 + .12 * Math.pow(Math.abs(x) / .74, 4)]; }, [40, 8], body, 3);
  { const x = -.69, z = -1.98, y = topY(z, x); cyl(.012, .026, .04, chr, x, y + .016, z, 'y', 16); cyl(.0022, .0032, .42, chr, x, y + .24, z, 'y', 8); add(new THREE.SphereGeometry(.007, 8, 6), chr, x, y + .452, z); }
  // the fuel flap on the right sail
  line(onSide(-1, round([[-1.33, .925], [-1.33, .985], [-1.5, .955], [-1.5, .915]], 6), .003), .003);

  // ---- cockpit: black leather, a suede-topped dash over a grey instrument panel, a wide tunnel with the wood-knobbed lever
  const leather = phys({color: 0x17171a, roughness: .42, clearcoat: .3, clearcoatRoughness: .35, map: grain('#d8d8d8', ['rgba(255,255,255,.09)', 'rgba(0,0,0,.18)'], 3200, 2, {repeat: [3, 3]})});
  const carpet = phys({color: 0x141416, roughness: .98}), suede = phys({color: 0x2b2b2f, roughness: .95, map: grain('#d0d0d0', ['rgba(255,255,255,.14)', 'rgba(0,0,0,.2)'], 5000, 1.4, {repeat: [4, 2]})}),
    panel = phys({color: 0x6d6d6a, metalness: .6, roughness: .5}), wood = phys({color: 0x7a3812, roughness: .25, clearcoat: 1, clearcoatRoughness: .08, map: grain('#e8d4c0', ['rgba(80,30,0,.3)', 'rgba(255,190,120,.18)'], 500, 18, {repeat: [6, 1]})}),
    stitch = phys({color: 0x6a6a66, roughness: .8}), ivory = phys({color: 0xf2efe4, roughness: .5});
  box(1.34, .02, 1.6, carpet, 0, .2, -.1, .005);
  box(.26, .25, 1.25, leather, 0, .33, -.08, .06); box(.2, .05, .62, leather, 0, .475, -.28, .02);
  box(.82, .012, .76, carpet, 0, 1.168, -.54, .004);   // the headlining
  box(1.42, .5, .05, leather, 0, .5, -1.02, .02); box(1.36, .03, .5, carpet, 0, .78, -1.29, .01);
  for (const sd of [-1, 1]) { box(.05, .58, 1.52, leather, sd * .755, .54, -.14, .02); box(.09, .05, .62, leather, sd * .715, .64, -.2, .022); box(.02, .02, .14, chr, sd * .722, .72, .06, .006);
    for (let k = 0; k < 9; k++) box(.008, .18, .01, stitch, sd * .729, .47, -.55 + k * .085, .002); }
  for (const x of [-.37, .37]) {
    box(.5, .09, .52, leather, x, .3, -.42, .04);
    for (const s of [-1, 1]) box(.09, .1, .5, leather, x + s * .205, .335, -.42, .045);
    for (let k = 0; k < 6; k++) box(.006, .006, .38, stitch, x - .125 + k * .05, .347, -.4, .002);
    const b = new THREE.Group(); b.position.set(x, .6, -.74); b.rotation.x = -.26; K.root.add(b);
    box(.48, .58, .1, leather, 0, 0, 0, .045, b);
    for (const s of [-1, 1]) box(.09, .52, .14, leather, s * .2, -.03, .035, .045, b);
    for (let k = 0; k < 6; k++) box(.006, .4, .008, stitch, -.125 + k * .05, -.04, .052, .002, b);
    box(.27, .15, .09, leather, 0, .34, .0, .04, b);
  }
  // the dash: a deep suede top with its two round speaker trims, the panel below facing the driver
  box(1.5, .075, .34, suede, 0, .815, .47, .035); box(1.46, .02, .03, leather, 0, .778, .31, .008);
  for (const x of [-.16, .36]) { torus(.05, .007, chr, x, .856, .54, 'y'); cyl(.044, .044, .004, M.dark, x, .854, .54, 'y', 24); }
  box(1.42, .2, .05, leather, 0, .68, .37, .015);
  box(1.5, .46, .04, carpet, 0, .44, .66, .01);   // the bulkhead behind the pedals
  box(.95, .165, .012, panel, .175, .692, .342, .004);
  const face = (x, y, r, big, z = .333) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = PI; K.root.add(g);
    add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(big), roughness: .35}), 0, 0, 0, g); torus(r + .003, .005, chr, 0, 0, .002, 'z', g, 36);
    box(.004, r * .8, .002, ivory, 0, r * .3, .004, .001, g).rotation.z = .9 - big * 1.7; };
  face(.52, .71, .068, 1); face(.25, .718, .068, 1);
  for (let k = 0; k < 5; k++) face(.2 - k * .082, .748, .027, 0);
  for (let k = 0; k < 6; k++) box(.016, .032, .016, M.black, .13 - k * .042, .694, .328, .004);
  for (const x of [.035, -.11]) face(x, .645, .046, 0, .332);
  for (const x of [.385, .1, -.19]) cyl(.011, .011, .02, chr, x, .655, .326, 'z', 12);
  add(new THREE.PlaneGeometry(.2, .05), decal(script('Ghibli')), -.47, .735, .332).rotation.y = PI;
  box(.5, .02, .012, chr, -.47, .695, .34, .004);
  // the tunnel: the radio, the lever in its leather gaiter and chrome collar, the ashtray
  box(.3, .19, .09, panel, 0, .535, .31, .012); box(.19, .045, .012, M.black, 0, .55, .262, .003); for (const x of [-.11, .11]) cyl(.016, .016, .025, chr, x, .55, .26, 'z', 14);
  torus(.058, .008, chr, .02, .46, .08, 'y'); cyl(.022, .05, .09, leather, .02, .505, .08, 'y', 20); cyl(.008, .008, .12, chr, .02, .6, .08, 'y', 10);
  cyl(.03, .02, .06, wood, .02, .675, .08, 'y', 18); add(new THREE.SphereGeometry(.03, 18, 10).scale(1, .5, 1), wood, .02, .705, .08);
  box(.13, .014, .17, steel, 0, .508, -.2, .004); box(.1, .006, .12, M.dark, 0, .516, -.2, .002);
  for (const [x, w] of [[.24, .055], [.36, .065], [.49, .06]]) { box(w, .08, .012, M.trim, x, .3, .5, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .37, .55, 'y', 6).rotation.x = .5; }
  cyl(.028, .032, .22, M.black, .385, .655, .23, 'z', 18).rotation.x = .3;

  // the wheel: a wood rim, three bright spokes drilled with round holes, a black hub
  const helm = new THREE.Group(); { const w = helm; w.position.set(.385, .7, .09); w.rotation.x = .3; K.root.add(w);
    torus(.19, .016, wood, 0, 0, 0, 'z', w, 80);
    const s = new THREE.Shape(); s.moveTo(.02, -.034); s.lineTo(.18, -.019); s.lineTo(.18, .019); s.lineTo(.02, .034); s.closePath();
    for (const [x, r] of [[.075, .012], [.11, .0105], [.143, .009]]) { const h = new THREE.Path(); h.absarc(x, 0, r, 0, PI * 2, true); s.holes.push(h); }
    for (const a of [PI * 1.5, .06, PI - .06]) { const g = new THREE.ExtrudeGeometry(s, {depth: .005, bevelEnabled: false, curveSegments: 10}).rotateZ(a); add(g, steel, 0, 0, .004, w); }
    cyl(.05, .05, .012, steel, 0, 0, .004, 'z', 28, w); cyl(.03, .03, .03, M.black, 0, 0, .006, 'z', 24, w);
    for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; cyl(.004, .004, .006, M.dark, Math.cos(a) * .041, Math.sin(a) * .041, -.003, 'z', 8, w); }
    add(new THREE.PlaneGeometry(.036, .036), badge, 0, 0, -.012, w).rotation.y = PI; }

  const rim = phys({color: 0xc4c7c6, metalness: .7, roughness: .34, clearcoat: .5});
  const w = wheel(M, K, rim), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.385, 1.035, -.5], look: [.385, .83, 2], fov: 72}, name: 'Maserati Ghibli', sub: '1967 · from your photos · ' + paint, length: 4.59, height: 1.18, centre: .5, road: true};
}
