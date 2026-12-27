// Furry guests (owner 2026-12-27): sculpted animals that sit up on their haunches, for Debbie's bakery, the hamburger stand and the tea party.
// Every coat is real strands laid over a sculpted body, coloured by where it grows. guest(kind) gives {g, head, arms, tail, h}: origin on the ground, facing +z, metres.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), {abs, max, min, sin, cos, hypot, exp, PI} = Math;
let DN = 1;   // coat density: 1 close to, less for a crowd
let sd = 1; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, ss = (x, a, b) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const C = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const coat = new T.MeshStandardMaterial({vertexColors: true, roughness: .92, side: T.DoubleSide});
coat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace(/normal \*= faceDirection;/g, '')); };
const wet = new T.MeshPhysicalMaterial({color: 0x0b0908, roughness: .12, clearcoat: 1, clearcoatRoughness: .05}), nose = new T.MeshPhysicalMaterial({color: 0x17110f, roughness: .34, clearcoat: .6}), pinkNose = new T.MeshPhysicalMaterial({color: 0xc98a86, roughness: .4, clearcoat: .5}), glint = new T.MeshBasicMaterial({color: 0xffffff}), claw = new T.MeshStandardMaterial({color: 0x2a221c, roughness: .4});
const iris = {}, irisMat = c => iris[c] || (iris[c] = new T.MeshPhysicalMaterial({color: c, roughness: .15, clearcoat: 1}));

// distance to a soft blend of tapered capsules: [ax,ay,az, bx,by,bz, ra, rb]
const field = (P, k) => (x, y, z) => { let s = 0; for (const [ax, ay, az, bx, by, bz, ra, rb] of P) { const ex = bx - ax, ey = by - ay, ez = bz - az, L = ex * ex + ey * ey + ez * ez || 1e-9, t = max(0, min(1, ((x - ax) * ex + (y - ay) * ey + (z - az) * ez) / L)); s += exp(-(hypot(x - ax - ex * t, y - ay - ey * t, z - az - ez * t) - ra - (rb - ra) * t) / k); } return -k * Math.log(s + 1e-30); };
// a closed skin round a centre, then strands: o.len(p,n), o.lay(p,n) the way the hair lies, o.col(p,n)
function pelt(P, c, o) {
  const f = field(P, o.k || .02), G = new T.SphereGeometry(1, DN < 1 ? Math.ceil((o.w || 40) * .5) : o.w || 40, DN < 1 ? Math.ceil((o.h || 28) * .5) : o.h || 28), p = G.attributes.position, N = G.attributes.normal, n = p.count, col = new Float32Array(n * 3), e = .003, q = V(), m = V();
  for (let i = 0; i < n; i++) {
    const dx = p.getX(i), dy = p.getY(i), dz = p.getZ(i); let a = 0, b = o.R || .5, st = b / 26, r = b; while (r > 0 && f(c[0] + dx * r, c[1] + dy * r, c[2] + dz * r) > 0) r -= st; a = max(0, r); b = r + st;
    for (let j = 0; j < 9; j++) { const h = (a + b) / 2; f(c[0] + dx * h, c[1] + dy * h, c[2] + dz * h) > 0 ? b = h : a = h; }
    q.set(c[0] + dx * a, c[1] + dy * a, c[2] + dz * a); m.set(f(q.x + e, q.y, q.z) - f(q.x - e, q.y, q.z), f(q.x, q.y + e, q.z) - f(q.x, q.y - e, q.z), f(q.x, q.y, q.z + e) - f(q.x, q.y, q.z - e)).normalize();
    p.setXYZ(i, q.x, q.y, q.z); N.setXYZ(i, m.x, m.y, m.z); const k = o.col(q, m); col.set([k[0] * .8, k[1] * .8, k[2] * .8], i * 3);
  }
  G.setAttribute('color', new T.BufferAttribute(col, 3)); G.deleteAttribute('uv');
  return hair(G.toNonIndexed(), o);
}
function hair(S, o) {
  const p = S.attributes.position, N = S.attributes.normal, tri = p.count / 3, area = new Float32Array(tri), A = V(), B = V(), D = V(), n = V(), g = V(), s = V(); let tot = 0;
  for (let t = 0; t < tri; t++) { A.fromBufferAttribute(p, t * 3); B.fromBufferAttribute(p, t * 3 + 1).sub(A); D.fromBufferAttribute(p, t * 3 + 2).sub(A); tot += B.cross(D).length(); area[t] = tot; }
  const M = Math.round((o.n || 2000) * DN), P = [], Q = [], K = []; let t = 0;
  for (let i = 0; i < M; i++) {
    const w = (i + rn()) / M * tot; while (t < tri - 1 && area[t] < w) t++;
    let u = rn(), v = rn(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const r = 1 - u - v;
    A.set(0, 0, 0); n.set(0, 0, 0); for (const [k, q] of [[0, r], [1, u], [2, v]]) { A.addScaledVector(B.fromBufferAttribute(p, t * 3 + k), q); n.addScaledVector(D.fromBufferAttribute(N, t * 3 + k), q); } n.normalize();
    const L = o.len(A, n) * (.7 + rn() * .6); if (L < .002) continue; const c = o.col(A, n), j = .82 + rn() * .36;
    const l = o.lay ? o.lay(A, n) : [0, -1, 0]; g.set(l[0] + (rn() - .5) * .5, l[1] + (rn() - .5) * .5, l[2] + (rn() - .5) * .5); g.addScaledVector(n, -g.dot(n)).normalize().multiplyScalar(.95).addScaledVector(n, o.up ?? .38).normalize();
    s.crossVectors(g, n).normalize().multiplyScalar((o.wd || .0034) * Math.pow(DN, -.42)); const T_ = D.copy(A).addScaledVector(g, L), b = A.addScaledVector(n, -.003);
    P.push(b.x - s.x, b.y - s.y, b.z - s.z, b.x + s.x, b.y + s.y, b.z + s.z, T_.x, T_.y, T_.z); for (let k = 0; k < 3; k++) Q.push(n.x, n.y, n.z); K.push(c[0] * j * .74, c[1] * j * .74, c[2] * j * .74, c[0] * j * .74, c[1] * j * .74, c[2] * j * .74, min(1, c[0] * j * 1.12), min(1, c[1] * j * 1.12), min(1, c[2] * j * 1.12));
  }
  const H = new T.BufferGeometry(); H.setAttribute('position', new T.Float32BufferAttribute(P, 3)); H.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); H.setAttribute('color', new T.Float32BufferAttribute(K, 3));
  return mergeGeometries([S, H], false);
}
// a cupped ear: w wide, h tall, tip 0 round .. 1 pointed
function ear(w, h, tip, out, inn, fur) {
  const P = [], N = [], K = [], I = [], U = 10, W = 10, at = (u, v) => { const k = tip ? Math.pow(1 - v, .75) * (1 - tip * .25) + .02 : Math.sqrt(max(0, 1 - v * v)) * .98 + .02; const base = .8 + .2 * ss(v, 0, .3), x = u * w * k * base; return [x, v * h, -.3 * w * (1 - u * u) * (1 - v * .6)]; };
  for (const face of [0, 1]) for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { const u = i / U * 2 - 1, v = j / W, q = at(u, v), e = 1 - max(abs(u), v * .9), c = face ? mix(out, inn, ss(e, .04, .3)) : out; P.push(q[0], q[1], q[2] + (face ? .002 : -.004)); const n = V(u * -.5 * (face ? 1 : -1), .1, face ? 1 : -1).normalize(); N.push(n.x, n.y, n.z); K.push(...c); }
  for (let f = 0; f < 2; f++) for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = f * (U + 1) * (W + 1) + j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; f ? I.push(a, b, d, a, d, c) : I.push(a, d, b, a, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I);
  return hair(g.toNonIndexed(), {n: 520, len: () => fur, wd: .0022, up: .25, lay: () => [0, 1, 0], col: (p, n) => n.z > 0 && p.y < h * .75 && abs(p.x) < w * .5 ? mix(inn, out, .35) : out});
}
// kinds: s size, b belly girth, sn snout length, sr snout width, ear [w,h,tip,spread,tilt], tl tail [length,girth,hair], fl coat length, f(part,p,n) colour
const BK = C(0x17130f), WH = C(0xeae3d6), PK = C(0xc79184);
const KIND = {
  raccoon: {s: 1, b: 1.05, sn: .075, sr: .03, ear: [.036, .055, 0, .062, .35], tl: [.42, .05, .05], fl: .034, eye: 0x2a1609, f: (q, p) => { const g = mix(C(0x5f574d), C(0x8d8375), rn() * .7); if (q === 'head') { const m = exp(-((abs(p.x) - .052) ** 2) / .0009 - ((p.y - .004 + abs(p.x) * .25) ** 2) / .0006); let c = mix(g, WH, ss(p.y, .02, .045) * ss(p.z, .02, .06) * ss(.075 - p.y, 0, .03)); c = mix(c, WH, ss(p.z, .085, .11)); c = mix(c, BK, max(m * ss(p.z, .02, .05), exp(-(p.x * p.x) / .00012) * ss(p.y, .0, .03) * ss(p.z, .03, .07))); return c; } if (q === 'tail') return (p.w * 6.2 % 1) < .42 || p.w > .93 ? BK : mix(C(0x9a8f7e), WH, .15); if (q === 'paw') return mix(BK, C(0x4a423a), .5); return mix(g, C(0xa59a88), ss(p.z, .05, .15) * .8); }},
  possum: {s: .86, b: 1, sn: .115, sr: .02, ear: [.034, .05, 0, .056, .3], tl: [.44, .018, 0], fl: .04, eye: 0x140c08, pink: 1, earIn: 0x2a2020, earOut: 0x2a2224, f: (q, p) => { if (q === 'tail') return mix(C(0xb58d80), BK, .6 * ss(.22 - p.w, 0, .12)); if (q === 'paw') return PK; if (q === 'head') { let c = mix(WH, C(0xd8cdbd), rn()); return mix(c, C(0x4a413c), exp(-((abs(p.x) - .036) ** 2) / .00016 - ((p.y - .012) ** 2) / .0003) * .85); } return mix(C(0x85807a), rn() < .35 ? WH : C(0x3c3836), .45 + rn() * .3); }},
  skunk: {s: .84, b: 1.05, sn: .062, sr: .026, ear: [.026, .03, 0, .06, .4], tl: [.44, .085, .11], fl: .046, eye: 0x120b07, f: (q, p) => { const s = q === 'head' ? exp(-(p.x * p.x) / .00022) * ss(p.y, .02, .05) + (p.z < -.03 && p.y > .02 ? 1 : 0) : q === 'body' ? ss(-p.z, .02, .06) * exp(-((abs(p.x) - .055) ** 2) / .0011) + (p.y > .5 && p.z < 0 ? 1 : 0) : q === 'tail' ? (rn() < .42 ? 1 : 0) : 0; return mix(mix(BK, C(0x0c0a0a), rn()), WH, min(1, s)); }},
  fox: {s: 1.14, b: .86, sn: .125, sr: .021, ear: [.043, .095, 1, .055, .22], tl: [.52, .075, .085], fl: .04, eye: 0x9a5a14, earOut: 0x1a1310, f: (q, p) => { const o = mix(C(0xa8501c), C(0xc96a28), rn()); if (q === 'head') return mix(o, WH, max(ss(-p.y, .012, .04), ss(p.z, .05, .12) * ss(.022 - p.y, 0, .02) * ss(abs(p.x), .012, .03))); if (q === 'tail') return mix(o, WH, ss(p.w, .76, .86)); if (q === 'paw' || q === 'arm') return mix(o, BK, ss(p.z, .02, .09)); if (q === 'leg') return mix(o, BK, ss(p.z, .12, .2)); return mix(o, WH, ss(p.z, .07, .12) * ss(.085 - abs(p.x), 0, .04)); }},
  cat: {s: .88, b: .88, sn: .035, sr: .034, ear: [.04, .07, 1, .058, .28], tl: [.46, .026, .024], fl: .022, eye: 0x7f9a2c, pink: 1, slit: 1, f: (q, p) => { const o = mix(C(0xb9773a), C(0xcf9150), rn()), st = q === 'tail' ? (p.w * 9 % 1) < .4 : sin((q === 'head' ? abs(p.x) * 210 : p.y * 72) + sin(p.x * 40) * 1.1) > .35; let c = st ? mix(o, C(0x7d4218), .8) : o; if (q === 'head') return mix(c, WH, ss(p.z, .07, .1) * ss(.02 - p.y, 0, .02)); if (q === 'paw') return WH; if (q === 'body') return mix(c, WH, ss(p.z, .09, .14) * ss(.07 - abs(p.x), 0, .03)); return c; }},
  corgi: {s: 1.08, b: 1.06, sn: .092, sr: .034, ear: [.045, .095, .8, .062, .3], tl: [.1, .05, .04], fl: .03, eye: 0x2c170a, f: (q, p) => { const o = mix(C(0xb8763a), C(0xcf9454), rn()); if (q === 'head') return mix(o, WH, max(exp(-(p.x * p.x) / .00022) * ss(p.z, .02, .05), ss(p.z, .1, .13), ss(-p.y, .03, .05))); if (q === 'paw' || q === 'arm') return mix(o, WH, .92); if (q === 'body') return mix(o, WH, ss(p.z, .04, .1)); return q === 'leg' ? mix(o, WH, ss(p.z, .1, .17)) : o; }},
  rabbit: {s: .78, b: 1.08, sn: .032, sr: .036, ear: [.032, .19, .3, .034, .1], tl: [.05, .05, .045], fl: .027, eye: 0x20120a, pink: 1, f: (q, p) => { const o = mix(C(0x7d674f), C(0xa58c6e), rn()); if (q === 'tail') return WH; if (q === 'head') return mix(o, WH, max(exp(-((abs(p.x) - .07) ** 2 + (p.y - .012) ** 2) / .0009) * .7, ss(p.z, .085, .11), ss(-p.y, .035, .06))); return mix(o, WH, q === 'body' ? ss(p.z, .09, .15) : 0); }},
  bear: {s: 1.62, b: 1.16, sn: .078, sr: .038, ear: [.036, .042, 0, .072, .3], tl: [.05, .03, .02], fl: .036, eye: 0x20110a, f: (q, p) => { const o = mix(C(0x2c1c12), C(0x4a3020), rn()); if (q === 'head') return mix(o, C(0xa27a50), ss(p.z, .075, .11)); return mix(o, C(0xc2a070), q === 'body' ? exp(-((p.y - .43 - abs(p.x) * .5) ** 2) / .0005) * ss(p.z, .05, .09) * .7 : 0); }}
};
export const GUESTS = Object.keys(KIND);
const cache = {};
function build(kind) {
  const K = KIND[kind]; sd = 91 + kind.length * 977 + kind.charCodeAt(1); const G = new T.Group(), mesh = (g, m, p = G) => { const o = new T.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }, b = K.b, fl = K.fl;
  const lay = (p, n) => [p.x * .6, -1, -.15];
  mesh(pelt([[0, .15, -.02, 0, .27, .0, .15 * b, .148 * b], [0, .27, .0, 0, .43, .02, .14 * b, .1], [0, .43, .02, 0, .55, .035, .1, .07], [-.075, .43, .03, .075, .43, .03, .055, .055]], [0, .29, 0], {k: .03, n: 7600, R: .36, w: 44, h: 34, len: p => fl * (p.y > .46 ? 1.1 : 1), lay, col: (p, n) => K.f('body', p, n)}), coat);
  for (const s of [-1, 1]) {   // folded back leg with its long foot forward
    const L = pelt([[s * .1, .15, .0, s * .13, .1, .12, .095, .062], [s * .13, .07, .12, s * .125, .036, .12, .05, .034], [s * .125, .036, .1, s * .14, .03, .235, .033, .034]], [s * .125, .08, .1], {k: .016, n: 2300, R: .24, w: 34, h: 22, len: p => p.z > .17 ? fl * .3 : fl * .8, lay: p => [s * .3, -.5, .6], col: (p, n) => K.f(p.z > .16 ? 'paw' : 'leg', p, n)}); mesh(L, coat);
    for (let t = -1; t < 2; t++) { const c = mesh(new T.ConeGeometry(.0052, .022, 6).rotateX(PI / 2 + .35), claw); c.position.set(s * .14 + t * .017, .02, .268); }
  }
  const arms = []; for (const s of [-1, 1]) { const A = new T.Group(); A.position.set(s * .095, .435, .05); G.add(A);
    mesh(pelt([[0, 0, 0, s * .022, -.115, .035, .046, .035], [s * .022, -.115, .035, -s * .03, -.055, .135, .034, .024], [-s * .03, -.055, .135, -s * .038, -.045, .158, .027, .026]], [s * .018, -.105, .04], {k: .012, n: 1700, R: .22, w: 30, h: 22, len: p => p.z > .125 ? fl * .25 : fl * .62, lay: p => p.y < -.09 || p.z < .03 ? [0, -1, .2] : [-s * .4, .4, 1], col: (p, n) => K.f(p.z > .125 ? 'paw' : 'arm', p, n)}), coat, A);
    for (let t = -1; t < 2; t++) { const c = mesh(new T.ConeGeometry(.0036, .017, 6).rotateX(PI / 2 + .5), claw, A); c.position.set(-s * .038 + t * .012, -.05, .185); }
    arms.push(A); }
  const H = new T.Group(); H.position.set(0, .625, .045); G.add(H); const sn = K.sn, sr = K.sr;
  mesh(pelt([[0, .008, -.012, 0, .008, -.011, .088, .088], [-.042, -.022, .018, .042, -.022, .018, .056, .056], [0, -.022, .045, 0, -.03, .075 + sn, .05, sr], [-.024, -.034, .062, .024, -.034, .062, .03, .03]], [0, -.008, .01], {k: .014, n: 5200, R: .3, w: 52, h: 38, wd: .0024, len: p => fl * (p.z > .085 ? .16 : p.z > .05 ? .32 : .62 + .5 * ss(abs(p.x), .06, .09)), lay: p => [p.x * 9, p.y * 5 - .1, -1], up: .22, col: (p, n) => K.f('head', p, n)}), coat, H);
  const ns = mesh(new T.SphereGeometry(1, 18, 12).scale(sr * .62, sr * .48, sr * .42), K.pink ? pinkNose : nose, H); ns.position.set(0, -.03 + sr * .55, .075 + sn + sr * .72);
  { const m = mesh(new T.TorusGeometry(sr * .62, .0016, 5, 16, PI * .9).rotateZ(PI + .15), claw, H); m.position.set(0, -.026 - sr * .12, .075 + sn + sr * .74); }
  const f = field([[0, .008, -.012, 0, .008, -.011, .088, .088], [-.042, -.022, .018, .042, -.022, .018, .056, .056], [0, -.022, .045, 0, -.03, .075 + sn, .05, sr]], .014);
  for (const s of [-1, 1]) {
    const d = V(s * .5, .17, .85).normalize(); let r = .2; while (f(d.x * r, d.y * r + .008, d.z * r) > 0) r -= .001; const E = new T.Group(); E.position.set(d.x * r, d.y * r + .008, d.z * r).addScaledVector(d, -.0055); E.lookAt(V(s * .62, .12, 1).multiplyScalar(3)); H.add(E);
    mesh(new T.SphereGeometry(.0155, 20, 14), wet, E); if (K.slit || kind === 'fox') { const i = mesh(new T.SphereGeometry(.0152, 20, 14, 0, PI * 2, 0, .82).rotateX(PI / 2), irisMat(K.eye), E); i.position.z = .0009; const p = mesh(new T.SphereGeometry(.0154, 14, 10, 0, PI * 2, 0, .42).rotateX(PI / 2), wet, E); p.position.z = .0014; if (K.slit) p.scale.x = .45; }
    const l = new T.Mesh(new T.SphereGeometry(.003, 8, 6), glint); l.position.set(-.004, .006, .0138); E.add(l);
    const lid = mesh(new T.TorusGeometry(.0148, .0032, 6, 22), claw, E); lid.position.z = .0035;
    const [w, h, tip, sp, tilt] = K.ear, e = mesh(ear(w, h, tip, K.earOut ? C(K.earOut) : K.f('head', V(s * .05, .1, -.05), V(0, 1, 0)), K.earIn ? C(K.earIn) : PK, fl * .5), coat, H); e.position.set(s * sp, kind === 'rabbit' ? .075 : .058, -.012); e.rotation.set(-.12, s * .35, -s * tilt); (H.userData.ears || (H.userData.ears = [])).push(e);
    const W = []; for (let k = 0; k < 6; k++) { const a = -.35 + k * .14, L = .07 + rn() * .025, o = V(s * sr * .8, -.03 + (k % 3) * .006, .06 + sn * .8 + sr * .3); W.push(o, V(o.x + s * L * cos(a), o.y + L * sin(a) * .5, o.z - .01 + rn() * .02)); } const wl = new T.LineSegments(new T.BufferGeometry().setFromPoints(W), whisk); H.add(wl);
  }
  const [tl, tg, th] = K.tl, tail = new T.Group(); tail.position.set(0, .07, -.13); G.add(tail);
  { const pts = tl < .15 ? [V(0, 0, 0), V(0, .03, -tl * .6), V(0, .06, -tl)] : [V(0, 0, 0), V(.08, -.03, -.1), V(.2, -.045 + tg * .6, -.08), V(.27, -.045 + tg * .8, .05), V(.25, .0 + tg * .8, .05 + tl * .3)], cv = new T.CatmullRomCurve3(pts), g = new T.TubeGeometry(cv, 34, 1, 14, false), p = g.attributes.position, N = g.attributes.normal, col = [], W = [];
    for (let i = 0; i <= 34; i++) { const u = i / 34, r = th ? tg * (.45 + .75 * sin(PI * min(1, u * .9 + .08))) * (u > .97 ? .3 : 1) : tg * (1.05 - .85 * u); for (let j = 0; j <= 14; j++) { const k = i * 15 + j, c = cv.getPointAt(u); p.setXYZ(k, c.x + N.getX(k) * r, c.y + N.getY(k) * r, c.z + N.getZ(k) * r); const q = V(c.x, c.y, c.z); q.w = u; const kk = K.f('tail', q, N); col.push(kk[0] * .8, kk[1] * .8, kk[2] * .8); } }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.deleteAttribute('uv'); const S = g.toNonIndexed(), near = q => { let b = 9, w = 0; for (let k = 0; k <= 40; k++) { const d = cvp[k].distanceToSquared(q); if (d < b) { b = d; w = k / 40; } } return w; }, cvp = cv.getSpacedPoints(40);
    mesh(th ? hair(S, {n: th > .06 ? 5200 : 3000, wd: .004, len: () => th, up: .5, lay: p => { const w = near(p), t = cv.getTangentAt(w); return [t.x, t.y, t.z]; }, col: p => { const q = V(p.x, p.y, p.z); q.w = near(p); return K.f('tail', q); }}) : S, coat, tail); }
  G.scale.setScalar(K.s); const out = new T.Group(); out.add(G); return out;
}
const whisk = new T.LineBasicMaterial({color: 0xd8d2c4, transparent: true, opacity: .55});
// the crowd version: a thinner coat, and every joint drawn as one piece per material
function lite(kind, dn) {
  DN = dn; let g; try { g = build(kind); } finally { DN = 1; } const G = g.children[0], inv = new T.Matrix4(), m = new T.Matrix4(); g.updateMatrixWorld(true);
  const bones = G.children.filter(c => c.isGroup), done = new Set(bones);
  const bake = (b, skip) => { const by = new Map(); inv.copy(b.matrixWorld).invert(); const walk = o => { if (o !== b && skip && done.has(o)) return; if (o.isMesh && o.material !== claw && o.material !== glint) { let q = o.geometry; q = q.index ? q.toNonIndexed() : q.clone(); q.deleteAttribute('uv'); q.applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)); (by.get(o.material) || by.set(o.material, []).get(o.material)).push(q); } o.children.forEach(walk); }; walk(b); for (const c of [...b.children]) if (!(skip && done.has(c))) b.remove(c); for (const [mt, l] of by) { const o = new T.Mesh(l.length > 1 ? mergeGeometries(l) : l[0], mt); o.castShadow = o.receiveShadow = mt === coat; b.add(o); } };
  for (const b of bones) { bake(b); b.userData = {}; } bake(G, true); return g; }
export function guest(kind, dn = 1) { const id = dn < 1 ? kind + dn : kind, g = (cache[id] || (cache[id] = dn < 1 ? lite(kind, dn) : build(kind))).clone(true), G = g.children[0], gs = G.children.filter(c => c.isGroup); return {g, kind, body: G, arms: [gs[0], gs[1]], head: gs[2], tail: gs[3], h: .72 * KIND[kind].s, s: KIND[kind].s}; }

// a proper little hamburger: seeded bun, lettuce, tomato, cheese, patty. r = radius
let BGR; export function smallBurger(r = .06) {
  if (!BGR) { const g = BGR = new T.Group(), M = (c, k = .7) => new T.MeshStandardMaterial({color: c, roughness: k}), L = (p, m, y) => { const o = new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 30), m); o.position.y = y; o.castShadow = true; g.add(o); return o; }, bun = M(0xc27a32, .5);
    L([[0, 0], [.9, 0], [1, .1], [.98, .26], [0, .28]], bun, -.62); L([[0, 0], [1, 0], [1.06, .1], [1, .24], [0, .25]], M(0x4a2413, .85), -.33);
    const ch = new T.Mesh(new T.BoxGeometry(1.72, .04, 1.72), M(0xf0a41c, .45)); ch.position.y = -.06; ch.rotation.y = .5; g.add(ch); L([[0, 0], [.9, 0], [.93, .05], [.9, .1], [0, .1]], M(0xc23322, .35), -.03);
    const le = new T.TorusGeometry(.94, .12, 6, 60), p = le.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); p.setZ(i, p.getZ(i) * .5 + sin(a * 13) * .09); } le.rotateX(PI / 2); const lo = new T.Mesh(le, M(0x6fa336, .6)); lo.material.side = T.DoubleSide; lo.position.y = .12; g.add(lo);
    L([[1, 0], [1.04, .1], [.96, .32], [.72, .52], [.36, .63], [0, .66]], bun, .16); const se = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5).scale(.035, .02, .055), M(0xf3e2b8, .6), 44), m4 = new T.Matrix4(), q4 = new T.Quaternion(), X = V(0, 1, 0); sd = 71; for (let k = 0; k < 44; k++) { const a = rn() * 6.283, t = Math.sqrt(rn()) * .82, y = .16 + .66 * Math.sqrt(max(0, 1 - (t / 1.04) ** 2.4)); m4.compose(V(cos(a) * t, y, sin(a) * t), q4.setFromAxisAngle(X, rn() * 6), V(1, 1, 1)); se.setMatrixAt(k, m4); } g.add(se); }
  const g = BGR.clone(true); g.scale.setScalar(r); return g; }
// life: d = {look:Vector3|null (world), eat, wave}; t seconds, ph a number of its own
const W_ = V(); export function guestTick(a, t, d = {}) {
  const p = a.ph || 0, hd = a.head, br = sin(t * 2.1 + p); a.body.scale.set(a.s * (1 + br * .006), a.s * (1 + br * .004), a.s * (1 + br * .01));
  let yaw = sin(t * .5 + p) * .22, pit = sin(t * .37 + p * 2) * .06; if (d.look) { W_.copy(d.look); a.g.worldToLocal(W_); yaw = max(-1.05, min(1.05, Math.atan2(W_.x, W_.z))) * .85 + yaw * .15; pit = -max(-.3, min(.75, Math.atan2(W_.y - hd.position.y * a.s, hypot(W_.x, W_.z)))) + pit * .3; }
  const bite = d.eat ? max(0, sin(t * 1.3 + p)) ** 2 : 0, chew = d.eat ? sin(t * 9 + p) * .03 * (1 - bite) : 0; if (d.eat) { yaw *= .3; pit = .12 + bite * .16 + chew; }
  hd.rotation.x += (pit - hd.rotation.x) * .12; hd.rotation.y += (yaw - hd.rotation.y) * .1; hd.rotation.z = sin(t * .43 + p * 1.7) * .07;
  for (const [i, s] of [[0, -1], [1, 1]]) { const A = a.arms[i]; A.rotation.x = d.eat ? -.5 - bite * .38 : -.12 + sin(t * 1.1 + p + i) * .06; A.rotation.y = d.eat ? s * .02 : 0; }
  a.tail.rotation.y = sin(t * (a.kind === 'corgi' ? 11 : 1.4) + p) * (a.kind === 'corgi' ? .5 : .08); }

// a heap of the ones Rafe's spray got: on their backs, paws up, crosses for eyes. list: [kind, x, y, z, rx, ry, rz, scale]. Instanced, so a big heap costs little to draw
export function guestHeap(list, xm) {
  const out = new T.Group(), by = {}, m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Matrix4();
  for (const l of list) (by[l[0]] || (by[l[0]] = [])).push(l);
  for (const k in by) { const a = guest(k, .09); a.arms[0].rotation.set(-1.1, 0, -.3); a.arms[1].rotation.set(-.8, 0, .4); a.head.rotation.x = -.35; a.g.updateMatrixWorld(true); const Ms = by[k].map(l => new T.Matrix4().compose(V(l[1], l[2], l[3]), q.setFromEuler(e.set(l[4], l[5], l[6], 'YXZ')).clone(), V(l[7], l[7], l[7])));
    a.g.traverse(o => { if (!o.isMesh) return; const I = new T.InstancedMesh(o.geometry, o.material, Ms.length); Ms.forEach((M, i) => I.setMatrixAt(i, one.multiplyMatrices(M, o.matrixWorld))); I.castShadow = I.receiveShadow = true; I.computeBoundingSphere(); out.add(I); });
    if (xm) for (const M of Ms) for (const s of [-1, 1]) { const x = new T.Sprite(xm); x.position.set(s * .055, .022, .115).applyMatrix4(a.head.matrixWorld).applyMatrix4(M); x.scale.setScalar(.085 * by[k][0][7]); out.add(x); } }
  return out;
}
