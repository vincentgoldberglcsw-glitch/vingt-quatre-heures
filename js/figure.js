// People for the middle distance: the Le Mans spectators and the racing driver seen in a car. 27 December 2026.
// Sculpted from tapered limbs and oval sections instead of capsules and balls. Units are metres, +z is the way the person faces.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const skin = (rings, n, close = true) => { // rings of points, joined into one smooth tube with closed ends
  const P = [], I = [], m = rings.length; for (const r of rings) for (const p of r) P.push(...p);
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n; I.push(a, c, b, b, c, d); }
  if (close) for (const [j, f] of [[0, 1], [m - 1, 0]]) { const c = P.length / 3, r = rings[j]; P.push(...[0, 1, 2].map(k => r.reduce((s, p) => s + p[k], 0) / n)); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; f ? I.push(c, a, b) : I.push(c, b, a); } }
  // faces must look outwards whichever way the rings were wound: measure the enclosed volume and turn them if it is negative
  let vol = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3]; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); }
  if (vol < 0) for (let k = 0; k < I.length; k += 3) [I[k + 1], I[k + 2]] = [I[k + 2], I[k + 1]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g; };
// a limb through points [x, y, z, radius, (flatten)]
export const limb = (pts, n = 9, sub = 3) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'), N = (pts.length - 1) * sub, R = [];
  for (let k = 0; k <= N; k++) { const u = k / N, q = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i, s = f * f * (3 - 2 * f), r = pts[i][3] + (pts[i + 1][3] - pts[i][3]) * s, p = c.getPoint(q / (pts.length - 1)), t = c.getTangent(q / (pts.length - 1)), a = V(1, 0, 0); if (Math.abs(t.x) > .9) a.set(0, 0, 1); a.addScaledVector(t, -a.dot(t)).normalize(); const b = t.clone().cross(a);
    R.push(Array.from({length: n}, (_, j) => { const w = j / n * Math.PI * 2; return p.clone().addScaledVector(a, Math.cos(w) * r).addScaledVector(b, -Math.sin(w) * r).toArray(); })); }
  return skin(R, n); };
// stacked ovals [y, half-width, half-depth, forward offset, squareness]
export const stack = (rows, n = 14, tilt = 0, at = [0, 0, 0]) => { const g = skin(rows.map(([y, w, d, z = 0, sq = 1]) => Array.from({length: n}, (_, i) => { const a = -i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [w * Math.sign(c) * Math.abs(c) ** sq, y, z + d * Math.sign(s) * Math.abs(s) ** sq]; })), n); if (tilt) g.rotateX(tilt); return g.translate(...at); };
const join = l => mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
const egg = (x, y, z, a, b, c, n = 10) => new THREE.SphereGeometry(1, n, Math.max(6, n - 2)).scale(a, b, c).translate(x, y, z);

// the head: skull, jaw, neck, nose and ears; hair with a hairline; brows, eyes and mouth. Origin at the base of the neck
const headParts = (turn = 0, nod = 0, style = 0) => {
  const S = [stack([[-.03, .058, .056, -.012], [.04, .050, .052, -.006], [.075, .049, .056, .004]], 10), stack([[.066, .030, .034, .046], [.078, .046, .056, .030], [.100, .060, .078, .014], [.135, .069, .090, .006], [.175, .074, .097, 0], [.215, .074, .096, -.004], [.250, .063, .082, -.008], [.274, .038, .050, -.010]], 14),
    stack([[.122, .013, .010, .100], [.140, .011, .011, .100], [.168, .006, .006, .094]], 6), ...[1, -1].map(s => egg(s * .074, .148, -.006, .010, .024, .015, 6))];
  const hair = [stack([[.140 - style * .06, .077, .058, -.052], [.180, .081, .082, -.026], [.220, .080, .101, -.010], [.258, .070, .088, -.012], [.287, .042, .054, -.014]], 14)];
  const D = [...[1, -1].flatMap(s => [egg(s * .029, .168, .0925, .0085, .0058, .005, 6), egg(s * .030, .187, .0935, .017, .0034, .005, 6)]), egg(0, .099, .0905, .020, .0036, .004, 6)];
  return [S, hair, D].map(l => l.map(g => g.rotateX(nod).rotateY(turn))); };
const place = (l, p) => l.map(g => g.translate(...p));
const hand = (x, y, z, s = 1) => egg(x, y, z, .033 * s, .046 * s, .030 * s, 8);
const shoe = (x, y, z, up = 0) => { const g = stack([[0, .040, .115, .045, .8], [.030, .042, .112, .040, .85], [.062, .036, .070, .008], [.085, .034, .044, -.012]], 10); if (up) g.rotateX(up); return g.translate(x, y, z); };
const TORSO = [[0, .150, .102, 0], [.10, .148, .100, .004], [.20, .146, .102, .008], [.32, .166, .112, .008], [.42, .186, .112, 0], [.485, .182, .096, -.006], [.525, .120, .078, -.010], [.555, .062, .058, -.010]];
/** One pose as five geometries: coat, trousers, skin, hair and shoes, eyes. */
function pose({hip, lean = 0, legs, arms, turn = 0, nod = 0, style = 0, shirt = 0}) {
  const coat = [stack(TORSO, 14, lean, hip)], tr = [stack([[-.085, .148, .110, 0], [-.02, .158, .112, 0], [.045, .150, .104, 0]], 12, lean * .3, hip)], sk = [], hr = [], ey = [];
  const up = (y, z = 0) => [hip[0], hip[1] + y * Math.cos(lean) - z * Math.sin(lean), hip[2] + y * Math.sin(lean) + z * Math.cos(lean)];
  for (const s of [1, -1]) { const L = legs[s > 0 ? 0 : 1], A = arms[s > 0 ? 0 : 1], sh = up(.462, -.004);
    tr.push(limb([[s * .080, hip[1] - .02, hip[2], .088], [s * L[0][0], L[0][1], L[0][2], .062], [s * L[1][0], L[1][1] + .06, L[1][2], .046]], 9, 4)); hr.push(shoe(s * L[1][0], L[1][1], L[1][2], L[2] || 0));
    coat.push(limb([[s * .118, sh[1] + .012, sh[2], .052], [s * .186, sh[1] - .022, sh[2], .060], [s * A[0][0], A[0][1], A[0][2], .043], ...(shirt ? [] : [[s * A[1][0], A[1][1], A[1][2], .033]])], 9, 3)); if (shirt) sk.push(limb([[s * A[0][0], A[0][1], A[0][2], .036], [s * A[1][0], A[1][1], A[1][2], .025]], 8, 3));
    const d = V(A[1][0] - A[0][0], A[1][1] - A[0][1], A[1][2] - A[0][2]).normalize(); sk.push(hand(s * (A[1][0] + d.x * .035), A[1][1] + d.y * .035, A[1][2] + d.z * .035)); }
  const [S, H, D] = headParts(turn, nod, style), nk = up(.565, .004); sk.push(...place(S, nk)); hr.push(...place(H, nk)); ey.push(...place(D, nk)); return [coat, tr, sk, hr, ey].map(join); }
export const CROWD = {
  stand: () => pose({hip: [0, .92, 0], legs: [[[.092, .50, .012], [.105, 0, -.01]], [[.088, .50, .018], [.115, 0, .03]]], arms: [[[.262, 1.10, -.03], [.262, .87, .06]], [[.262, 1.10, -.03], [.255, .86, .07]]]}),
  stand2: () => pose({hip: [0, .92, 0], legs: [[[.10, .50, .03], [.14, 0, .02]], [[.085, .50, 0], [.09, 0, -.03]]], arms: [[[.315, 1.13, -.05], [.185, .965, .06]], [[.235, 1.18, .13], [.115, 1.36, .24]]], turn: .25, style: 1, shirt: 1}),
  sit: () => pose({hip: [0, .13, 0], lean: .10, legs: [[[.115, .115, .44], [.115, -.385, .43]], [[.125, .115, .43], [.14, -.385, .47]]], arms: [[[.245, .33, .05], [.125, .20, .28]], [[.245, .33, .05], [.12, .20, .29]]]}),
  sit2: () => pose({hip: [0, .13, 0], lean: .38, legs: [[[.17, .115, .43], [.15, -.385, .42]], [[.17, .115, .43], [.18, -.385, .40]]], arms: [[[.23, .27, .30], [.045, .33, .47]], [[.23, .27, .30], [.045, .34, .47]]], nod: -.22, style: 1, shirt: 1}),
  lean: () => pose({hip: [0, .90, -.08], lean: .72, legs: [[[.095, .49, -.02], [.11, 0, -.05]], [[.095, .49, -.06], [.12, 0, -.09]]], arms: [[[.27, 1.02, .34], [.17, .80, .50]], [[.27, 1.02, .34], [.17, .80, .50]]], nod: -.42})};

/** The racing driver as seen in a car: open-face helmet, goggles, scarf, overalls, and arms that reach the wheel.
 *  eye: his eye point; wheel: the steering wheel's centre, or null; r: its radius. Returns [part, geometry] pairs. */
export function racer(eye, wheel, r = .18) {
  const [x, y, z] = eye, nk = [x, y - .168, z - .092], O = {suit: [], skin: [], shell: [], dark: [], lens: [], scarf: []};
  const [S] = headParts(0, 0); O.skin.push(...place(S, nk)); const h = (yy, w, d, o) => [yy, w, d, o];
  O.shell.push(stack([h(.128, .092, .070, -.052), h(.165, .099, .094, -.030), h(.196, .102, .108, -.014), h(.232, .099, .116, -.006), h(.268, .086, .100, -.008), h(.296, .058, .066, -.012), h(.308, .022, .025, -.014)], 20).translate(...nk));
  O.dark.push(stack([[.199, .1035, .110, -.012], [.211, .1035, .116, -.008]], 20).translate(...nk), new THREE.TorusGeometry(.030, .006, 6, 16).translate(nk[0] + .034, nk[1] + .167, nk[2] + .106), new THREE.TorusGeometry(.030, .006, 6, 16).translate(nk[0] - .034, nk[1] + .167, nk[2] + .106), egg(nk[0], nk[1] + .10, nk[2] + .092, .019, .004, .004, 6));
  for (const s of [1, -1]) O.lens.push(egg(nk[0] + s * .034, nk[1] + .167, nk[2] + .104, .029, .024, .010, 10));
  O.scarf.push(stack([[-.035, .078, .074, -.004], [-.005, .072, .070, 0], [.028, .062, .062, 0]], 12).translate(...nk));
  O.suit.push(stack(TORSO.map(q => [q[0] - .565, q[1] * 1.03, q[2] * 1.06, q[3]]), 16, -.16).translate(nk[0], nk[1], nk[2] + .01));
  const w = wheel || [x, y - .34, z + .42], reach = Math.min(w[2] - .012, nk[2] + .60);
  for (const s of [1, -1]) { const hx = w[0] + s * r * .93, hy = w[1] + r * .30, ex = nk[0] + s * .262, ey = (nk[1] - .11 + hy) / 2 - .085, ez = (nk[2] + reach) / 2 - .03; O.suit.push(limb([[nk[0] + s * .120, nk[1] - .090, nk[2] - .012, .056], [nk[0] + s * .192, nk[1] - .118, nk[2], .064], [ex, ey, ez, .048], [hx, hy - .012, reach - .055, .034]], 10, 4)); O.dark.push(egg(hx, hy, reach - .010, .036, .044, .036, 10)); }
  return Object.entries(O).map(([k, l]) => [k, join(l)]); }
