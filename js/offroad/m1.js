// R1: factory road-car tyre section widths and tracks; owner longitudinal registration unchanged.
// Correct outward winding, reduce convex flank bulge, register arch lips to loft edge.
// BMW M1 (1978), rebuilt from the owner's photos (preview stage). The body is one lofted skin: key curves along the car drive a fine cross-section,
// creases stay sharp where the real car has them, and the glass is cut from the same surface so it sits flush.
import * as THREE from 'three';
import {recessRegion,ventBlade} from './recess-detail.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {V, V2, PI, phys, grain, makeKit, tyreParts, rnd} from './kit.js';

const TR = .322, ZF = .95, ZR = -1.55, RA = .385, NOSE = 2.17, TAIL = -2.17;

// smooth curve through [z,value] keys that never overshoots
function curve(keys) {
  const k = [...keys].sort((a, b) => a[0] - b[0]), n = k.length, d = k.slice(1).map((p, i) => (p[1] - k[i][1]) / (p[0] - k[i][0])),
    m = k.map((p, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return z => { if (z <= k[0][0]) return k[0][1]; if (z >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (z > k[i + 1][0]) i++; const h = k[i + 1][0] - k[i][0], t = (z - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return k[i][1] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + k[i + 1][1] * (-2 * t3 + 3 * t2) + h * m[i + 1] * (t3 - t2); };
}
// the same, in pieces, so that a corner at a break stays a corner
const pieces = (...runs) => { const f = runs.map(curve), lo = runs.map(r => Math.min(...r.map(p => p[0]))), order = f.map((_, i) => i).sort((a, b) => lo[b] - lo[a]); return z => f[order.find(i => z >= lo[i] - 1e-9) ?? order[order.length - 1]](z); };

const W = curve([[-2.17, .845], [-2.05, .89], [-1.55, .901], [-.8, .895], [0, .893], [.95, .901], [1.5, .89], [1.9, .868], [2.08, .842], [2.17, .810]]),
  YB = curve([[-2.17, .39], [-2.0, .29], [-1.7, .235], [1.4, .235], [1.8, .27], [2.17, .365]]),
  YS = curve([[-2.17, .75], [-2.0, .81], [-1.55, .835], [-1.0, .815], [-.4, .795], [.37, .805], [.95, .790], [1.45, .725], [1.8, .670], [2.05, .625], [2.17, .600]]),
  // window base / wing shoulder
  X6 = curve([[-2.17, .72], [-1.8, .75], [-1.0, .775], [.37, .775], [1.0, .76], [1.8, .72], [2.17, .66]]),
  // roof edge and buttress top
  X7raw = pieces([[-2.17, .66], [-1.8, .665], [-1.3, .65], [-.8, .612], [-.01, .6]], [[-.01, .6], [.37, .71]], [[.37, .71], [.7, .6], [1.5, .55], [2.17, .5]]),
  Y7raw = pieces([[-2.17, .775], [-2.05, .815], [-1.83, .858], [-1.34, .968], [-.8, 1.098], [-.4, 1.115], [-.01, 1.092]], [[-.01, 1.092], [.18, .965], [.37, .825]], [[.37, .825], [.83, .793], [1.13, .755], [1.7, .675], [2.05, .622], [2.17, .600]]),
  X8 = curve([[-2.17, .43], [-1.0, .44], [-.4, .47], [.37, .5], [1.0, .38], [2.17, .3]]),
  Y8raw = pieces([[-2.17, .775], [-1.97, .815], [-1.8, .835], [-1.3, .905], [-1.0, .96]], [[-1.0, .96], [-.78, 1.112]], [[-.78, 1.112], [-.4, 1.129], [-.01, 1.115]], [[-.01, 1.115], [.18, .99], [.37, .845]], [[.37, .845], [.83, .800], [1.13, .760], [1.7, .679], [2.05, .625], [2.17, .602]]),
  Y9raw = pieces([[-2.17, .775], [-1.97, .815], [-1.8, .84], [-1.3, .915], [-1.0, .965]], [[-1.0, .965], [-.78, 1.117]], [[-.78, 1.117], [-.4, 1.134], [-.01, 1.126]], [[-.01, 1.126], [.18, 1.0], [.37, .855]], [[.37, .855], [.83, .804], [1.13, .763], [1.7, .681], [2.05, .627], [2.17, .604]]);

// Keep the owner-registered screen endpoints, but interpolate the glass rails in FINAL longitudinal coordinates.
// This removes the kink introduced when the photo-built mesh was stretched to the blueprint.
const screenRail = raw => z => { if (z <= -.01 || z >= .37) return raw(z); const t = (fz(z)-fz(-.01))/(fz(.37)-fz(-.01)); return raw(-.01)*(1-t)+raw(.37)*t; };
const X7=screenRail(X7raw), Y7=screenRail(Y7raw), Y8=screenRail(Y8raw), Y9=screenRail(Y9raw);
const arch = z => { for (const c of [ZF, ZR]) { const d = Math.abs(z - c); if (d < RA) return TR + Math.sqrt(RA * RA - d * d); } return 0; };
const STRIP = z => .545 - Math.max(0, z - 1.6) * .16;
const flare = z => { let f = 0; for (const c of [ZF, ZR]) f += .009 * Math.exp(-(((z - c) / .34) ** 2)); return f; };

// the half section at z: runs of points from the sill up and over to the centre line; each run is tagged so glass can be picked out of it
function section(z) {
  const w = W(z), yb = YB(z), a = arch(z), bo = Math.max(yb, a), yc = Math.max(STRIP(z), a + .018), ys = Math.max(YS(z), yc + .045), f = flare(z),
    p6 = [X6(z), Math.max(YS(z) + .008, ys + .006)], p7 = [Math.min(X7(z), p6[0] - .02), Math.max(Y7(z), a + .07)], p8 = [X8(z), Y8(z)], p9 = [0, Y9(z)];
  const run = (id, n, a0, c, a1) => ({id, pts: Array.from({length: n + 1}, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a0[0] + 2 * u * t * c[0] + t * t * a1[0], u * u * a0[1] + 2 * u * t * c[1] + t * t * a1[1]]; })});
  const mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  const sill = [w - .045 + f * .5, bo], c = [w + f, yc], sh = [w - .018 + f, ys - .03], top = [w - .07 + f * .4, ys + .004];
  return [run('low', 7, sill, [w + .006 + f, bo + (yc - bo) * .35], c), run('up', 7, c, mid(c, sh, .009), sh), run('sh', 5, sh, [w - .016 + f, ys + .008], top),
    run('led', 3, top, mid(top, p6, 0, .006), p6), run('side', 18, p6, mid(p6, p7, .003, .003), p7), run('roofo', 8, p7, [p7[0] - (p7[0] - p8[0]) * .3, p8[1] + .002], p8), run('roofc', 8, p8, mid(p8, p9, 0, .006), p9)];
}
const half = z => section(z).flatMap(r => r.pts);
export const sideX = (z, y) => { const p = half(z); let best = null; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (best === null || x > best) best = x; } } return best ?? W(z) - .1; };
export const topY = (z, x) => { const p = half(z); let best = 0; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) best = Math.max(best, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return best || Y9(z); };

// side windows in (z, y): the door glass and the pointed quarter light
const WIN1 = [[.265, .825], [-.085, 1.062], [-.2, 1.075], [-.655, 1.073], [-.655, .822]], WIN2 = [[-.72, .824], [-.72, 1.068], [-.86, 1.052], [-1.22, .925], [-1.13, .835]];
const inPoly = (z, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && z < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };

function skin() {
  const zs = new Set([NOSE, TAIL, .37, .35, -.01, .02, -.78, -.8, -1.0, -.985, -1.86]);
  for (let z = TAIL; z < NOSE; z += .023) zs.add(+z.toFixed(3));
  for (const c of [ZF, ZR]) for (let i = 0; i <= 36; i++) zs.add(+(c - RA * Math.cos(i / 36 * PI)).toFixed(4));
  const Z = [...zs].sort((a, b) => b - a), S = Z.map(section), paint = [], glass = [], black = [], under = [], vent = [];
  const tri = (list, a, b, c) => list.push(...a, ...b, ...c);
  for (let j = 0; j < Z.length - 1; j++) for (const sd of [1, -1]) {
    S[j].forEach((r, ri) => { const r2 = S[j + 1][ri];
      for (let i = 0; i < r.pts.length - 1; i++) {
        const P = (q, z) => [sd * q[0], q[1], z], a = P(r.pts[i], Z[j]), b = P(r.pts[i + 1], Z[j]), c = P(r2.pts[i + 1], Z[j + 1]), d = P(r2.pts[i], Z[j + 1]),
          mz = (Z[j] + Z[j + 1]) / 2, my = (a[1] + b[1] + c[1] + d[1]) / 4; let list = paint;
        if (r.id === 'side') { if (inPoly(mz, my, WIN1) || inPoly(mz, my, WIN2)) list = glass; else if ([WIN1,WIN2].some(P => [-.007,.007].some(d => inPoly(mz+d,my,P)||inPoly(mz,my+d,P)))) list = black; }
        if ((r.id === 'roofo' || r.id === 'roofc') && mz < .352 && mz > .018) list = glass;
        if (r.id === 'roofc' && mz < -.785 && mz > -.998) list = glass;
        if (r.id === 'roofc' && mz <= -1.0 && mz > -1.86) list = vent;
        if (sd > 0) { tri(list, a, c, b); tri(list, a, d, c); } else { tri(list, a, b, c); tri(list, a, c, d); }
      } });
    // wheel wells and the belly
    const u = (k) => { const s = S[k][0].pts[0], yb = YB(Z[k]); return [[sd * s[0], s[1], Z[k]], [sd * .56, Math.max(s[1], yb), Z[k]], [sd * .56, yb, Z[k]], [0, yb, Z[k]]]; };
    const p = u(j), q = u(j + 1); for (let i = 0; i < 3; i++) { if (sd > 0) { tri(under, p[i], q[i + 1], q[i]); tri(under, p[i], p[i + 1], q[i + 1]); } else { tri(under, p[i], q[i], q[i + 1]); tri(under, p[i], q[i + 1], p[i + 1]); } }
  }
  for (const [z, list] of [[NOSE, paint], [TAIL, paint]]) {   // close the two ends
    const p = half(z), o = [0, (YB(z) + p[p.length - 1][1]) / 2, z];
    for (const sd of [1, -1]) { const ring = [[0, YB(z)], [.56, YB(z)], ...p]; for (let i = 0; i < ring.length - 1; i++) { const a = [sd * ring[i][0], ring[i][1], z], b = [sd * ring[i + 1][0], ring[i + 1][1], z]; if ((z === NOSE) === (sd > 0)) tri(list, o, a, b); else tri(list, o, b, a); } }
  }
  const geo = P => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return toCreasedNormals(g, PI * .21); };
  return {paint: geo(paint), glass: geo(glass), black: geo(black), under: geo(under), vent: geo(vent)};
}

function wheel(M, K, wide) {
  const g = new THREE.Group();
  const T = tyreParts([[-.088, .2], [-.112, .225], [-.126, .265], [-.12, .293], [-.104, .309], [-.07, .314], [0, .316], [.07, .314], [.104, .309], [.12, .293], [.126, .265], [.112, .225], [.088, .2]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lugs = [], N = 40, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d;
    for (const [s0, s1, k] of [[.34, .405, .5], [.42, .485, 0], [.515, .58, 0], [.595, .66, -.5]]) lugs.push(T.block([[a, s0], [a + d * .84, s0], [a + d * (.84 + k), s1], [a + d * k, s1]], .006, {nu: 2, nv: 1, ch: .08}));
    for (const [s0, s1] of [[.285, .33], [.67, .715]]) lugs.push(T.block([[a, s0], [a + d * .7, s0], [a + d * .8, s1], [a + d * .1, s1]], .0055, {nu: 2, nv: 2})); }
  K.add(T.merge(lugs), M.rubber, 0, 0, 0, g);
  const silver = phys({color: 0xcdd3d8, metalness: .72, roughness: .34, clearcoat: .7}), hub = phys({color: 0x17181a, metalness: .6, roughness: .35, clearcoat: .5});
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 64).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.2, -.09], [.196, .09], [.208, .108], [.209, .118], [.198, .12], [.19, .108], [.186, .1], [.182, .09], [.17, .092], [.12, .102], [.075, .104], [.07, .096], [.001, .096]], silver);
  // five fans of cooling slots
  for (let k = 0; k < 5; k++) { const s = new THREE.Group(); s.rotation.x = k / 5 * PI * 2; g.add(s);
    for (let j = -2; j <= 2; j++) { const t = j * .02, len = .084 - Math.abs(j) * .01; const b = K.box(.006, len, .0135, M.dark, .1035 - .004, .132, 0, .004, s); b.position.set(.0985, Math.cos(t / .13) * .128, Math.sin(t / .13) * .128); b.rotation.x = t / .13; } }
  lathe([[.068, .096], [.064, .11], [.045, .114], [.04, .124], [.02, .128], [.001, .129]], hub);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; K.cyl(.008, .008, .014, silver, .115, Math.cos(a) * .052, Math.sin(a) * .052, 'x', 6, g); }
  K.add(new THREE.CircleGeometry(.019, 32), phys({color: 0x1565a8, roughness: .3}), .1297, 0, 0, g).rotation.y = PI / 2; K.torus(.021, .0028, silver, .1295, 0, 0, 'x', g);
  return g;
}

export function build(M, {paint = 'orange'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, slab, prism, label} = K;
  const COL = {orange: 0xff5408, red: 0xe0120c, white: 0xefeee8, procar: 0xefeee8, noir: 0x141518, silver: 0x9a9ea2}, glow = paint === 'orange' || paint === 'red';
  const body = phys({color: COL[paint] ?? COL.orange, roughness: paint === 'silver' ? .3 : 0.226, metalness: paint === 'silver' ? .55 : .04, clearcoat: 1, clearcoatRoughness: 0.065, envMapIntensity: 1.4, emissive: 0x000000, emissiveIntensity: 0}),
    blk = phys({color: 0x0c0d0e, roughness: .52, metalness: .06, clearcoat: .18}),
    glass = M.glass, mats = skin();
  if (paint === 'procar') procarStripes(body);
  glass.color.set(0x25353a); glass.opacity = .48; glass.metalness = 0; glass.roughness = .055; glass.clearcoatRoughness = .045;
  add(mats.paint, body); add(mats.glass, glass).castShadow = false; add(mats.black, blk); add(mats.under, M.dark);
  recessRegion(K,mats.vent,M.dark,blk,.025);
  const line = (pts, r = .0036, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, Math.abs(x)) + o, z]);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  for (const sd of [-1, 1]) {
    // window surrounds, belt seal, B pillar
    for (const w of [WIN1, WIN2]) { const pts = []; w.forEach((p, i) => { const q = w[(i + 1) % w.length]; for (let k = 0; k < 10; k++) pts.push([p[0] + (q[0] - p[0]) * k / 10, p[1] + (q[1] - p[1]) * k / 10]); }); tube(onSide(sd, pts, .002), .0065, blk, {closed: true, bend: .006}); }
    line(onSide(sd, run(.2, -.65, 18).map(z => [z, .945 + (.2 - z) * .0]).slice(7, 8).concat([[-.24, .83]]), .004), .0001);
    tube(run(.37, -.01, 14).map(z => [sd * (X7(z) + .006), Y7(z) + .004, z]), .008, blk, {bend: .01});
    tube(run(-.01, -.78, 22).map(z => [sd * (X7(z) + .004), Y7(z) + .002, z]), .006, blk, {bend: .01});
    // the black rubbing strip with its bright insert, broken at the arches
    for (const [a, b] of [[2.168, ZF + .43], [ZF - .43, ZR + .43], [ZR - .43, TAIL + .002]]) { const zs = run(a, b, Math.ceil((a - b) * 24));
      tube(zs.map(z => [sd * (sideX(z, STRIP(z)) - .001), STRIP(z), z]), .017, blk, {bend: .01});
      line(zs.map(z => [sd * (sideX(z, STRIP(z)) + .0165), STRIP(z), z]), .0035, M.alloy); }
    // arch lips, sill
    for (const c of [ZF, ZR]) tube(run(0, PI, 40).map(t => { const z = c - RA * Math.cos(t), y = TR + RA * Math.sin(t); return [sd * (W(z) - .045 + flare(z) * .5 + .004), Math.max(YB(z), y), z]; }), .008, body, {bend: .008});
    tube(run(ZF - .41, ZR + .41, 30).map(z => [sd * (W(z) - .052), .224, z]), .026, blk, {bend: .02});
    // door: shut lines, handle, lock; filler cap; side repeaters
    line(onSide(sd, run(.255, .805, 1) && [[.265, .81], [.33, .74], [.335, .6]])); line(onSide(sd, [[.335, .6], [.34, .45], [.31, .33], [.25, .285], [.0, .278], [-.35, .278], [-.62, .28], [-.665, .33], [-.675, .45], [-.675, .56], [-.67, .7], [-.665, .815]]));
    const hy = .715; box(.012, .03, .145, M.dark, sd * (sideX(-.53, hy) + .001), hy, -.53); box(.018, .014, .12, blk, sd * (sideX(-.53, hy) + .008), hy + .006, -.53);
    cyl(.012, .012, .006, M.chrome, sd * (sideX(-.58, .665) + .002), .665, -.58, 'x', 16);
    { const y = .75, z = -.93; cyl(.047, .047, .012, blk, sideX(z, y) + .002, y, z, 'x'); torus(.047, .005, M.alloy, sideX(z, y) + .008, y, z, 'x'); }
    for (const [z, y] of [[1.88, .49], [-1.97, .66]]) box(.012, .032, .085, M.amber, sd * (sideX(z, y) + .001), y, z, .005);
    // the black vents let into the flying buttresses
    for (let k = 0; k < 9; k++) { const z = -1.27 - k * .07, y0 = Y7(z) - .085, y1 = Y7(z) - .042; tube([[z + .055, y0], [z + .033, (y0 + y1) / 2], [z + .005, y1]].map(([zz, y]) => [sd * (sideX(zz, y) + .002), y, zz]), .009, blk, {bend: .006}); }
    // BMW roundels on the tail deck
    { const x = sd * .56, z = -2.0, g = new THREE.Group(); g.position.set(x, topY(z, .56) + .004, z); g.rotation.x = -PI / 2 - .33; K.root.add(g); add(new THREE.CircleGeometry(.04, 32), roundel(), 0, 0, .001, g); torus(.041, .0035, M.chrome, 0, 0, .001, 'z', g); }
    // mirrors
    { const z = .17, x = sideX(z, .83); tube([[sd * (x - .01), .835, z], [sd * (x + .07), .875, z - .01]], .017, blk); const h = box(.17, .1, .105, blk, sd * (x + .13), .905, z - .015, .04); h.rotation.y = -sd * .12; box(.145, .075, .005, phys({color: 0x9aa6b0, metalness: 1, roughness: .06}), sd * (x + .126), .905, z - .071, .002); }
    // bonnet: lamp lids, panel gaps, the little cowl vents
    line(onTop([[sd * .37, 1.52], [sd * .66, 1.52], [sd * .65, 1.82], [sd * .37, 1.82], [sd * .37, 1.52]]), .003);
    line(onTop(run(2.05, .47, 30).map(z => [sd * (.7 - Math.max(0, z - 1.8) * .25), z])), .0034);
    line(onTop(run(1.95, .5, 26).map(z => [sd * (.17 + (1.95 - z) * .07), z]), .001), .0022, body);
    for (let k = 0; k < 3; k++) line(onTop([[sd * (.55 + k * .028), .64], [sd * (.6 + k * .028), .47]], .003), .007, blk);
    // nose: amber and clear lamp units, the long slatted intakes
    box(.255, .09, .014, blk, sd * .6, .46, NOSE + .001, .006);
    box(.13, .066, .008, M.lens, sd * .555, .46, NOSE + .008, .003); box(.085, .066, .008, M.amber, sd * .672, .46, NOSE + .008, .003);
    for (let k = -3; k <= 3; k++) box(.0025, .062, .004, M.alloy, sd * (.555 + k * .017), .46, NOSE + .0125, .001);
    box(.3, .09, .012, M.dark, sd * .31, .46, NOSE + .002, .006); for (let k = -2; k <= 2; k++) box(.29, .0075, .014, blk, sd * .31, .46 + k * .019, NOSE + .01, .003);
    // the kidneys
    slab([[sd * .016, .405], [sd * .13, .405], [sd * .13, .53], [sd * .105, .55], [sd * .016, .55]], NOSE - .005, NOSE + .022, blk, {holes: [[[sd * .029, .418], [sd * .117, .418], [sd * .117, .524], [sd * .099, .537], [sd * .029, .537]]], r: .02, hr: .016, bev: .006});
    for (let k = 0; k < 4; k++) box(.006, .115, .008, blk, sd * (.042 + k * .021), .478, NOSE + .008, .002);
    box(.1, .125, .004, M.dark, sd * .073, .478, NOSE + .002);
    // tail lamps in ribbed lenses
    box(.4, .15, .03, blk, sd * .575, .665, TAIL - .006, .014);
    box(.235, .122, .022, M.red, sd * .5, .665, TAIL - .018, .008); box(.13, .062, .022, M.amber, sd * .69, .695, TAIL - .018, .008); box(.13, .056, .022, M.red, sd * .69, .632, TAIL - .018, .008);
    for (let k = -3; k <= 3; k++) box(.385, .0028, .004, M.dark, sd * .575, .665 + k * .0175, TAIL - .03, .001);
    // exhausts: the pair together on the left, as the blueprint's rear view
    if (sd > 0) for (const x of [.6, .7]) { cyl(.04, .04, .15, M.chrome, x, .262, TAIL + .075, 'z'); add(new THREE.CircleGeometry(.034, 24), M.dark, x, .262, TAIL - .002).rotation.y = PI; }
    // wipers
    line([[sd * .12 - .06, topY(.39, .18) + .02, .395], [sd * .12 - .36, topY(.31, .42) + .016, .31]], .008, blk);
  }
  // front chin: the black lip under the nose, and the bumper strips wrapping the corners
  const plan = (z0, y, o) => { const p = []; for (const sd of [-1, 1]) { const part = [[sd * (W(1.72) - .02), 1.72], [sd * (W(1.95) - .012), 1.95], [sd * (W(2.1) - .02), 2.12 + o], [sd * (W(NOSE) - .12), NOSE + o], [sd * .35, NOSE + o + .012]]; p.push(...(sd < 0 ? part : part.reverse()).map(([x, z]) => [x, y, z])); } return p; };
  tube(plan(0, .345, -.012), .010, blk, {bend: .08});
  { const hi = plan(0, .335, -.015), lo = plan(0, .205, -.05).map(([x, y, z]) => [x * .965, y, z]), P = []; for (let i = 0; i < hi.length - 1; i++) for (const p of [hi[i], lo[i], lo[i + 1], hi[i], lo[i + 1], hi[i + 1]]) P.push(...p); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); add(g, blk); tube(lo, .014, blk, {bend: .08}); }
  box(1.34, .075, .05, M.dark, 0, .3, NOSE - .085, .012);
  tube([[-.85, .5, -1.98], [-.83, .5, -2.15], [-.72, .5, -2.205], [.72, .5, -2.205], [.83, .5, -2.15], [.85, .5, -1.98]], .042, blk, {bend: .09});
  box(1.5, .13, .06, blk, 0, .39, -2.15, .02);
  box(.52, .15, .014, blk, 0, .665, TAIL - .008, .006);
  const plate = t => (g, w, h) => { g.fillStyle = '#e9ebe4'; g.beginPath(); g.roundRect(0, 0, w, h, 10); g.fill(); g.fillStyle = '#15170f'; g.font = '700 84px "Arial Narrow",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4, w * .9); };
  label(.46, .11, plate('M · VQ 1978'), 0, .665, TAIL - .018, {ry: PI});
  label(.13, .045, (g, w, h) => { g.fillStyle = '#141414'; g.font = '900 italic 130px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M1', w / 2, h / 2); }, .0, topY(-2.04, 0) + .004, -2.04, {rx: -PI / 2 - .3, ry: PI});
  // engine cover: louvres across the deck
  for (let k = 0; k < 11; k++) { const z = -1.05 - k * .075; ventBlade(K,topY,z,Math.min(.41,X8(z)-.008),.042,.014,blk); }
  for (const sd of [-1, 1]) tube(run(-1.0, -1.86, 24).map(z => [sd * X8(z), Y8(z) + .008, z]), .011, body, {bend: .01});
  // screen surrounds, roof aerial, bonnet badge
  for (const z of [.358, .012]) tube(run(-1, 1, 24).map(u => { const x = u * (X7(z) - .004); return [x, topY(z, Math.abs(x)) + .003, z]; }), .01, blk, {bend: .01});
  for (const z of [-.79, -.995]) tube(run(-1, 1, 14).map(u => { const x = u * X8(z); return [x, topY(z, Math.abs(x)) + .003, z]; }), .009, blk, {bend: .01});
  tube([[.28, topY(-.06, .28), -.06], [.33, 1.47, -.28]], .0035, M.black); cyl(.016, .022, .03, M.black, .28, topY(-.06, .28) + .012, -.06);
  { const z = 2.02, g = new THREE.Group(); g.position.set(0, topY(z, 0) + .005, z); g.rotation.x = -PI / 2 + .32; K.root.add(g); add(new THREE.CircleGeometry(.046, 40), roundel(), 0, 0, .001, g); torus(.047, .004, M.chrome, 0, 0, .001, 'z', g); }
  // cabin: black dash and binnacle, three-spoke wheel, grey cloth seats with black bolsters
  const cloth = phys({color: 0x8d8f8c, roughness: .95, map: grain('#d0d0d0', ['rgba(255,255,255,.4)', 'rgba(60,60,60,.35)'], 6000, 1.6, {repeat: [3, 3]})}), trim = M.trim;
  cloth.bumpMap = cloth.map; cloth.bumpScale = .0015;
  box(1.5, .04, 1.4, M.trim, 0, .36, -.22); box(1.52, .5, .05, M.trim, 0, .6, -.93);
  box(1.46, .13, .3, trim, 0, .72, .27, .05); box(.46, .12, .2, trim, .36, .8, .2, .045);
  for (const x of [.28, .44]) { add(new THREE.CircleGeometry(.048, 28), face(x > .4 ? 'km/h' : 'x1000', x > .4 ? 14 : 9), x, .8, .098).rotation.y = PI; torus(.049, .004, M.chrome, x, .8, .097); }
  box(.24, .2, 1.2, trim, 0, .48, -.18, .06); cyl(.01, .01, .13, M.black, -.02, .63, -.12); add(new THREE.SphereGeometry(.027, 18, 12), M.black, -.02, .71, -.12);
  const helm = new THREE.Group(); { const w = helm; w.position.set(.38, .76, .0); w.rotation.x = .36; K.root.add(w); torus(.168, .017, blk, 0, 0, 0, 'z', w, 64); for (const a of [0, PI, -PI / 2]) box(.15, .034, .012, blk, Math.cos(a) * .083, Math.sin(a) * .083, 0, .004, w).rotation.z = a; cyl(.045, .045, .03, blk, 0, 0, 0, 'z', 28, w); add(new THREE.CircleGeometry(.018, 24), roundel(), 0, 0, -.017, w).rotation.y = PI; }
  for (const x of [-.38, .38]) { box(.46, .11, .46, cloth, x, .45, -.4, .05); const b = new THREE.Group(); b.position.set(x, .68, -.69); b.rotation.x = -.24; K.root.add(b); box(.36, .46, .09, cloth, 0, 0, 0, .04, b); for (const s of [-1, 1]) { box(.09, .44, .15, trim, s * .205, 0, .02, .045, b); box(.09, .13, .44, trim, x + s * .215, .48, -.4, .04); } box(.22, .13, .08, trim, 0, .29, -.01, .035, b); }
  // Period black door cards, recessed switchgear and horizontal air registers.
  for(const s of [-1,1]){box(.032,.27,.76,trim,s*.70,.61,-.12,.022);box(.062,.066,.36,blk,s*.67,.66,-.18,.017);tube([[s*.68,.72,.08],[s*.64,.72,-.04],[s*.68,.69,-.11]],.009,M.alloy,{bend:.018,cap:false});}
  for(const x of [-.36,-.12,.055]){box(.135,.055,.016,blk,x,.734,.112,.006);for(let j=0;j<5;j++)box(.118,.004,.007,M.iron,x,.714+j*.009,.101,.001);}
  for(const [x,label] of [[.08,'OIL'],[-.04,'TEMP']]){add(new THREE.CircleGeometry(.025,28),face(label,5),x,.72,.105).rotation.y=PI;torus(.026,.003,M.alloy,x,.72,.103);}
  // Centre console and pedal trim complement the existing analogue binnacle.
  for(let i=0;i<3;i++)box(.032,.009,.047,M.black,-.065+i*.065,.584,.16,.003);
  for(const x of [.28,.38,.48])box(.05,.08,.012,M.alloy,x,.46,.53,.003).rotation.x=-.4;

  // the black headliner under the roof
  { const P = [], U = [], I = [], nx = 16, nz = 14; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const z = -.02 - .74 * j / nz, x = (2 * i / nx - 1) * (X7(z) - .06); P.push(x, topY(z, Math.abs(x)) - .022, z); U.push(i / nx, j / nz); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const hm = M.trim.clone(); hm.side = THREE.DoubleSide; add(g, hm).castShadow = false; }
  // under the tail: gearbox and silencer
  box(.7, .2, .42, M.iron, 0, .38, -1.8, .07);
  // the three slanted slots in the bonnet on the driver's right, as the blueprint's top view
  { const sh = (x0, x1, z0, z1, o, m) => { const P = [], I = []; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 8; i++) { const x = x0 + (x1 - x0) * i / 8, z = z0 + (z1 - z0) * j / 4; P.push(x, topY(z, Math.abs(x)) + o, z); } for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const a = j * 9 + i; I.push(a, a + 10, a + 1, a, a + 9, a + 10); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); add(g, m); };
    // the centred recessed vent in the bonnet with its four slots (the owner's reference sheet); its outline
    sh(-.17, .17, 1.36, 1.64, .0015, Object.assign(M.dark.clone(), {polygonOffset: true, polygonOffsetFactor: -3})); line(onTop([[-.17, 1.36], [.17, 1.36], [.17, 1.64], [-.17, 1.64], [-.17, 1.36]], .003), .004, blk);
    for (let k = 0; k < 4; k++) { const x = -.105 + k * .07; line(onTop([[x - .015, 1.61], [x + .015, 1.39]], .004), .011, blk); }
    // the small slots on each rear corner of the roof
    for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const z = -.83 - k * .03; line(onTop([[sd * .3, z], [sd * .41, z]], .003), .006, blk); } }

  // ---- fit to the owner's blueprint: the body was first drawn from photos with the front overhang too long, the wheelbase short and the cabin too far back.
  // Every part is moved along the car to the blueprint (axles at 1.18 and -1.38: 2,560 mm; screen base at .76, roof front at .12); the arches move whole, so they stay round.
  K.root.updateMatrixWorld(true);
  const keep = new Set(); helm.traverse(o => keep.add(o));
  const parts = []; K.root.traverse(o => { if (o.isMesh && !keep.has(o)) parts.push(o); });
  for (const m of parts) {
    let g = m.geometry.clone().applyMatrix4(m.matrixWorld); g.computeBoundingBox();
    const b = g.boundingBox, cz = (b.min.z + b.max.z) / 2, p = g.attributes.position;
    if (b.max.z - b.min.z > .3) { for (let i = 0; i < p.count; i++) p.setZ(i, fz(p.getZ(i))); if (g.index) g.computeVertexNormals(); else g = toCreasedNormals(g, PI * .21); }
    else g.translate(0, 0, fz(cz) - cz);
    m.geometry = g; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); K.root.add(m);
  }
  helm.position.z = fz(helm.position.z);

  const fw = wheel(M, K, false), rw = wheel(M, K, true);
  const wheels = [];
  for (const sd of [-1, 1]) for (const [z, w, x, s] of [[fz(ZF), fw, .775, .205 / .252], [fz(ZR), rw, .788, .225 / .252]]) { const c = w.clone(); c.position.set(sd * x, TR, z); c.scale.x = s; if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: w === fw, r: TR}); }
  // the silver pinstripe along each side of the black car
  if (paint === 'noir') for (const sd of [-1, 1]) for (const [a, b] of [[2.1, -2.1]]) line(onSide(sd, run(a, b, 90).map(z => [z, STRIP(z) + .052]), .002), .0045, M.alloy);
  return {root: K.root, wheels, steer: helm, name: 'BMW M1', sub: '1978 · nose / glazing R2 · ' + paint, length: 4.36, height: 1.14, centre: .55, road: true,
    cockpit: {eye: [.38, 1.02, fz(-.3)], look:[.38,.92,10], fov: 72}};
}
// old z (the photo build) to blueprint z: matched points, straight between them
const MAPZ = [[2.17, 2.17], [1.335, 1.565], [.95, 1.18], [.565, .795], [.37, .76], [-.01, .12], [-1.165, -.995], [-1.55, -1.38], [-1.935, -1.765], [-2.17, -2.17]];
function fz(z) { if (z >= MAPZ[0][0]) return z; for (let i = 0; i < MAPZ.length - 1; i++) { const [a, A] = MAPZ[i], [b, B] = MAPZ[i + 1]; if (z >= b) return A + (z - a) * (B - A) / (b - a); } return z; }
let RT = null;
function roundel() {
  if (RT) return RT; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#101214'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#f2f3ee' : '#1c6fb5'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 82, i * PI / 2 - PI, i * PI / 2 - PI / 2); g.fill(); }
  g.fillStyle = '#eef0ea'; g.font = '900 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['B', -.72], ['M', 0], ['W', .72]].forEach(([ch, a]) => { g.save(); g.translate(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); g.rotate(a); g.fillText(ch, 0, 0); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return RT = new THREE.MeshStandardMaterial({map: t, roughness: .3, metalness: .2});
}
// the Procar scheme: blue, red and violet stripes in pairs down the whole length, painted in the shader so that they follow the skin exactly
function procarStripes(m) {
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vCar;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCar = position;');
    s.fragmentShader = 'varying vec3 vCar;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float x = abs(vCar.x); if (vCar.y > .5) {
    if (x > .055 && x < .165) diffuseColor.rgb = vec3(.014, .16, .64);
    else if (x > .185 && x < .23) diffuseColor.rgb = vec3(.58, .03, .02);
    else if (x > .245 && x < .262) diffuseColor.rgb = vec3(.04, .02, .2); } }`);
  };
  m.customProgramCacheKey = () => 'procar';
}
// an instrument face: white figures on black, with its orange needle
function face(unit, marks) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#e8e6da'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i <= (marks - 1) * 4; i++) { const a = PI * .75 + i / ((marks - 1) * 4) * PI * 1.5, l = i % 4 ? 10 : 22; g.lineWidth = i % 4 ? 2 : 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); g.lineTo(128 + Math.cos(a) * (118 - l), 128 + Math.sin(a) * (118 - l)); g.stroke();
    if (!(i % 4)) { g.fillStyle = '#e8e6da'; g.font = '700 19px Arial'; g.fillText(i / 4 * (marks > 10 ? 20 : 1), 128 + Math.cos(a) * 77, 128 + Math.sin(a) * 77); } }
  g.font = '700 18px Arial'; g.fillText(unit, 128, 184); g.strokeStyle = '#ee6a1c'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 - 66, 128 + 66); g.stroke(); g.fillStyle = '#2c2c2c'; g.beginPath(); g.arc(128, 128, 17, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({map: t, roughness: .3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .3, side: THREE.DoubleSide});
}
