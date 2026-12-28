// Shared building blocks for the desert off-roaders (preview stage): materials, bevelled panels, tubing, rivets, lamps and treaded tyres.
// Frame: z forward, y up, x across; metres; wheels touch y = 0.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries, mergeVertices, toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z), V2 = (x, y) => new THREE.Vector2(x, y), PI = Math.PI;
export const DETAIL = {low: false, classic: false, street: false};   // the game builds a lighter version: the same shapes with fewer segments (the preview page keeps full detail)
const lo = () => DETAIL.low;

export function canvasTex(w, h, fn, {srgb = true, repeat} = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// soft mottling: dust, wear, weave
export function grain(base, spread, n, size, opt = {}) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = size * (.3 + rnd()), c = spread[(rnd() * spread.length) | 0];
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { if (x + dx < -r || x + dx > w + r || y + dy < -r || y + dy > h + r) continue; g.fillStyle = c; g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); } }
  }, opt);
}

export const phys = o => new THREE.MeshPhysicalMaterial({side: THREE.DoubleSide, ...o});
export function baseMats() {
  return {
    glass: phys({color: 0x18262c, metalness: .3, roughness: .03, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .5, depthWrite: false, envMapIntensity: 1.5}),
    chrome: phys({color: 0xe8eae8, metalness: 1, roughness: .1}),
    alloy: phys({color: 0xb6bab8, metalness: .9, roughness: .38}),
    galv: phys({color: 0xaeb1ab, metalness: .75, roughness: .48, map: grain('#d6d8d3', ['rgba(255,255,255,.18)', 'rgba(90,96,92,.14)'], 900, 12, {repeat: [2, 2]})}),
    black: phys({color: 0x0c0d0e, roughness: .42, metalness: .35, clearcoat: .35, clearcoatRoughness: .3}),
    trim: phys({color: 0x141516, roughness: .7}),
    dark: phys({color: 0x050505, roughness: .95, envMapIntensity: .2}),
    iron: phys({color: 0x24261f, roughness: .65, metalness: .6}),
    rubber: phys({color: 0x1d1d1c, roughness: .86, envMapIntensity: .55, map: grain('#c8c6c0', ['rgba(255,250,235,.22)', 'rgba(70,66,60,.22)', 'rgba(150,135,110,.16)'], 2600, 6, {repeat: [2, 3]})}),
    lens: phys({color: 0xf3f1e6, metalness: .55, roughness: .08, clearcoat: 1, emissive: 0xfff2cf, emissiveIntensity: .1}),
    amber: phys({color: 0xe8780c, roughness: .12, clearcoat: 1, emissive: 0x7a3400, emissiveIntensity: .5}),
    red: phys({color: 0x8c0d08, roughness: .14, clearcoat: 1, emissive: 0x2c0200, emissiveIntensity: .6}),
  };
}

// outline with rounded corners, as a Shape (or Path for a hole)
function rounded(pts, r, P = new THREE.Shape()) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const q = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], rr = Math.min(Array.isArray(r) ? r[i] : r, q.distanceTo(a) / 2.05, q.distanceTo(b) / 2.05),
      p1 = q.clone().addScaledVector(a.clone().sub(q).normalize(), rr), p2 = q.clone().addScaledVector(b.clone().sub(q).normalize(), rr);
    if (!i) P.moveTo(p1.x, p1.y); else P.lineTo(p1.x, p1.y);
    P.quadraticCurveTo(q.x, q.y, p2.x, p2.y);
  }
  P.closePath(); return P;
}
function extrude(pts, holes, depth, r, hr, bev) {
  const s = rounded(pts, r);
  for (const h of holes) s.holes.push(rounded(h, hr, new THREE.Path()));
  return new THREE.ExtrudeGeometry(s, {depth: Math.max(.001, depth - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: lo() ? 1 : 3, curveSegments: lo() ? 4 : 10}).translate(0, 0, bev);
}

export function makeKit(M) {
  const root = new THREE.Group();
  const add = (g, m, x = 0, y = 0, z = 0, par = root) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = m !== M.glass; e.receiveShadow = true; if (m === M.glass) e.renderOrder = 2; par.add(e); return e; };
  const box = (w, h, d, m, x, y, z, r = .008, par) => add(new RoundedBoxGeometry(w, h, d, lo() ? (Math.max(w, h, d) < .12 || r < .006 ? 1 : 2) : 3, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), m, x, y, z, par);
  // a cylinder or disc lying along an axis
  const cyl = (r1, r2, len, m, x, y, z, axis = 'y', seg = 32, par) => { if (lo()) { const R = Math.max(r1, r2); seg = Math.min(seg, R < .015 ? (DETAIL.classic ? 10 : 8) : R < .05 ? (DETAIL.classic ? 18 : 14) : R < .2 ? (DETAIL.classic ? 32 : 24) : 40); } const g = new THREE.CylinderGeometry(r1, r2, len, seg); if (axis === 'x') g.rotateZ(-PI / 2); if (axis === 'z') g.rotateX(PI / 2); return add(g, m, x, y, z, par); };
  const torus = (R, r, m, x, y, z, axis = 'z', par, seg = 48, arc) => { const g = new THREE.TorusGeometry(R, r, lo() ? 6 : 10, lo() ? Math.ceil(seg * (DETAIL.classic ? (R < .06 ? .6 : .85) : (R < .06 ? .4 : .7))) : seg, arc); if (axis === 'x') g.rotateY(PI / 2); if (axis === 'y') g.rotateX(PI / 2); return add(g, m, x, y, z, par); };
  // bent tubing: straight runs with a rounded bend at each inner point
  const path = (pts, bend, closed) => {
    const p = pts.map(q => V(...q)), n = p.length, c = new THREE.CurvePath(), ends = [];
    for (let i = 0; i < n; i++) {
      const q = p[i]; if (!closed && (i === 0 || i === n - 1)) { ends.push([q, q, q]); continue; }
      const a = p[(i - 1 + n) % n], b = p[(i + 1) % n], r = Math.min(bend, q.distanceTo(a) / 2.05, q.distanceTo(b) / 2.05);
      ends.push([q.clone().addScaledVector(a.clone().sub(q).normalize(), r), q, q.clone().addScaledVector(b.clone().sub(q).normalize(), r)]);
    }
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) { const A = ends[i], B = ends[(i + 1) % n];
      if (A[0] !== A[2]) c.add(new THREE.QuadraticBezierCurve3(A[0], A[1], A[2]));
      if (A[2].distanceTo(B[0]) > 1e-4) c.add(new THREE.LineCurve3(A[2], B[0])); }
    if (!closed && ends[n - 1][0] !== ends[n - 1][2]) c.add(new THREE.QuadraticBezierCurve3(...ends[n - 1]));
    return c;
  };
  const tube = (pts, r, m, {bend = .06, closed = false, cap = true, par} = {}) => {
    const c = path(pts, bend, closed), len = c.getLength(), e = add(new THREE.TubeGeometry(c, Math.max(8, Math.round(len * (lo() ? 28 : 60))), r, lo() ? (r < .012 ? 5 : 8) : 10, closed), m, 0, 0, 0, par);
    if (cap && !closed) for (const q of [pts[0], pts[pts.length - 1]]) add(new THREE.SphereGeometry(r, lo() ? 8 : 10, lo() ? 5 : 8), m, ...q, par);
    return e;
  };
  // a flat bevelled panel given by its corners in space; it is built inward from the face they describe. Holes (windows) are lists of corners in the same plane.
  const frameOf = (pts, inside) => {
    const p = pts.map(q => V(...q)), n = V(0, 0, 0), c = V(0, 0, 0);
    p.forEach((a, i) => { const b = p[(i + 1) % p.length]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); c.add(a); });
    n.normalize(); c.divideScalar(p.length); if (n.dot(c.clone().sub(V(...inside))) < 0) n.negate();
    let u = V(0, 1, 0).cross(n); if (u.lengthSq() < .01) u = V(1, 0, 0); u.normalize(); const v = n.clone().cross(u).normalize();
    const to2 = q => { const d = V(...q).sub(c); return V2(d.dot(u), d.dot(v)); }, to3 = (x, y, o = 0) => c.clone().addScaledVector(u, x).addScaledVector(v, y).addScaledVector(n, o);
    return {n, c, u, v, to2, to3, basis: new THREE.Matrix4().makeBasis(u, v, n).setPosition(c)};
  };
  const plate = (pts, t, m, {holes = [], r = .02, hr = .03, bev = .006, inside = [0, 1.2, 0], out = 0, par} = {}) => {
    const F = frameOf(pts, inside), g = extrude(pts.map(F.to2), holes.map(h => h.map(F.to2)), t, r, hr, Math.min(bev, t * .45)).translate(0, 0, out - t).applyMatrix4(F.basis);
    add(g, m, 0, 0, 0, par); return F;
  };
  // shrink an outline within its plane (for glass openings and their frames)
  const inset = (pts, d, inside = [0, 1.2, 0]) => {
    const F = frameOf(pts, inside), q = pts.map(F.to2), n = q.length; let area = 0; q.forEach((a, i) => { const b = q[(i + 1) % n]; area += a.x * b.y - b.x * a.y; });
    const s = Math.sign(area), lines = q.map((a, i) => { const dir = q[(i + 1) % n].clone().sub(a).normalize(), nn = V2(-dir.y * s, dir.x * s), dd = Array.isArray(d) ? d[i] : d; return {p: a.clone().addScaledVector(nn, dd), dir}; });
    return lines.map((L, i) => { const K = lines[(i - 1 + n) % n], den = K.dir.x * L.dir.y - K.dir.y * L.dir.x, w = L.p.clone().sub(K.p), t = den ? (w.x * L.dir.y - w.y * L.dir.x) / den : 0, h = K.p.clone().addScaledVector(K.dir, t), P = F.to3(h.x, h.y); return [P.x, P.y, P.z]; });
  };
  const offset = (pts, o, inside = [0, 1.2, 0]) => { const F = frameOf(pts, inside); return pts.map(q => { const P = V(...q).addScaledVector(F.n, o); return [P.x, P.y, P.z]; }); };
  // a window: the frame, the pane just behind it, and a rubber seal
  const window_ = (pts, {frame = M.black, w = .035, t = .022, out = .012, r = .06, inside = [0, 1.2, 0], glass = true, seal = true} = {}) => {
    const hole = inset(pts, w, inside);
    plate(pts, t, frame, {holes: [hole], r, hr: Math.max(.012, r - w * .5), inside, out, bev: .005});
    if (glass) plate(inset(pts, w * .6, inside), .004, M.glass, {r: r * .8, inside, out: out - .014, bev: 0});
    if (seal) tube(offset(inset(pts, w, inside), out - .002, inside), .0055, M.dark, {closed: true, bend: Math.max(.012, r - w * .5)});
  };
  // a side profile in (z, y), extruded across from x0 to x1
  const prism = (zy, x0, x1, m, {holes = [], r = .02, hr = .04, bev = .012, par} = {}) =>
    add(extrude(zy.map(q => V2(...q)), holes.map(h => h.map(q => V2(...q))), Math.abs(x1 - x0), r, hr, bev).rotateY(-PI / 2), m, Math.max(x0, x1), 0, 0, par);
  // a front profile in (x, y), extruded along z from z0 to z1
  const slab = (xy, z0, z1, m, {holes = [], r = .02, hr = .03, bev = .01, par} = {}) =>
    add(extrude(xy.map(q => V2(...q)), holes.map(h => h.map(q => V2(...q))), Math.abs(z1 - z0), r, hr, bev), m, 0, 0, Math.min(z0, z1), par);
  // domed rivets or bolt heads along a run of points
  const dome = new THREE.SphereGeometry(1, lo() ? 6 : 8, lo() ? 2 : 4, 0, PI * 2, 0, PI / 2);
  const rivets = (pts, step, r, m, normal, closed = false) => {
    const list = [], n = V(...normal).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n);
    const count = closed ? pts.length : pts.length - 1;
    for (let i = 0; i < count; i++) { const a = V(...pts[i]), b = V(...pts[(i + 1) % pts.length]), k = Math.max(1, Math.round(a.distanceTo(b) / step)); for (let j = 0; j < k; j++) list.push(a.clone().lerp(b, j / k)); }
    if (!closed) list.push(V(...pts[pts.length - 1]));
    const im = new THREE.InstancedMesh(dome, m, list.length), mat = new THREE.Matrix4();
    list.forEach((p, i) => im.setMatrixAt(i, mat.compose(p, q, V(r, r * .65, r)))); im.castShadow = true; root.add(im); return im;
  };
  // a round lamp facing +z (turn the returned group for other directions)
  const lamp = (R, x, y, z, {bezel = M.chrome, lensM = M.lens, par = root, rings = 3} = {}) => {
    const g = new THREE.Group(); g.position.set(x, y, z); par.add(g);
    const pr = [[.01, -.09], [R * .7, -.085], [R * 1.02, -.04], [R * 1.1, -.006], [R * 1.1, .006]].map(a => V2(...a));
    add(new THREE.LatheGeometry(pr, lo() ? 24 : 36).rotateX(PI / 2), bezel, 0, 0, 0, g);
    torus(R, R * .09, bezel, 0, 0, .008, 'z', g);
    add(new THREE.SphereGeometry(R * .96, lo() ? 24 : 32, lo() ? 8 : 10, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .3), lensM, 0, 0, .004, g);
    for (let k = 1; k <= rings; k++) { const s = k / (rings + 1); torus(R * s, .0016, M.alloy, 0, 0, .004 + R * .29 * Math.sqrt(1 - s * s), 'z', g); }
    return g;
  };
  // a flat label from a canvas, facing +z before rotation
  const label = (w, h, draw, x, y, z, {ry = 0, rx = 0, px = 512, rough = .45, metal = .1, par = root} = {}) => {
    const tex = canvasTex(px, Math.round(px * h / w), draw), m = new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: rough, metalness: metal, polygonOffset: true, polygonOffsetFactor: -2});
    const e = add(new THREE.PlaneGeometry(w, h), m, x, y, z, par); e.rotation.set(rx, ry, 0, 'YXZ'); e.castShadow = false; return e;
  };
  // a run of parts that can come off: mark() before them, detach(mark, name) after; everything added to the root in between moves into one named group
  const mark = () => root.children.length;
  const detach = (n0, name) => { const g = new THREE.Group(); g.name = 'detach:' + name; const kids = root.children.slice(n0); root.add(g); for (const k of kids) g.add(k); return g; };
  return {root, add, box, cyl, torus, tube, plate, prism, slab, inset, offset, window: window_, rivets, lamp, label, frameOf, mark, detach};
}

// ---------- tyres ----------
// profile: [[across, radius]...] from the inner bead round the tread to the outer bead. Tread blocks are given as four corners in (angle, s) where s runs 0..1 along that profile; each follows the carcass.
export function tyreParts(profile) {
  const c = new THREE.SplineCurve(profile.map(p => V2(...p)));
  const at = (a, s, h) => { const t = Math.min(1, Math.max(0, s)), p = c.getPointAt(t), d = c.getTangentAt(t), ax = p.x - d.y * h, r = p.y + d.x * h; return V(ax, r * Math.cos(a), r * Math.sin(a)); };
  const carcass = new THREE.LatheGeometry(c.getSpacedPoints(lo() ? 32 : 64).map(p => V2(p.y, p.x)), lo() ? 72 : 120);
  // LatheGeometry turns about y: lay the axle along x
  carcass.rotateZ(-PI / 2); carcass.computeVertexNormals();
  const block = (q, h, {nu = 4, nv = 6, ch = .16, h1 = h} = {}) => {
    if (lo()) { nu = Math.ceil(nu / 2); nv = Math.ceil(nv / 2); }
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const uv = (u, v) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v), mid = uv(.5, .5);
    const top = (u, v) => { const p = uv(u, v); return at(mid[0] + (p[0] - mid[0]) * (1 - ch), mid[1] + (p[1] - mid[1]) * (1 - ch * .35), h + (h1 - h) * v); };
    const base = (u, v) => { const p = uv(u, v); return at(p[0], p[1], -.006); };
    const P = [], quad = (a, b, cc, d) => { for (const p of [a, b, cc, a, cc, d]) P.push(p.x, p.y, p.z); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) quad(top(i / nu, j / nv), top((i + 1) / nu, j / nv), top((i + 1) / nu, (j + 1) / nv), top(i / nu, (j + 1) / nv));
    for (let i = 0; i < nu; i++) { quad(base(i / nu, 0), base((i + 1) / nu, 0), top((i + 1) / nu, 0), top(i / nu, 0)); quad(top(i / nu, 1), top((i + 1) / nu, 1), base((i + 1) / nu, 1), base(i / nu, 1)); }
    for (let j = 0; j < nv; j++) { quad(top(0, j / nv), top(0, (j + 1) / nv), base(0, (j + 1) / nv), base(0, j / nv)); quad(base(1, j / nv), base(1, (j + 1) / nv), top(1, (j + 1) / nv), top(1, j / nv)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    const U = []; for (let i = 0; i < P.length; i += 3) U.push(P[i] * 2, Math.hypot(P[i + 1], P[i + 2]) * 4 + Math.atan2(P[i + 2], P[i + 1])); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.computeVertexNormals(); return g;
  };
  return {carcass, block, at, merge: list => mergeGeometries(list)};
}

// raised lettering round a sidewall, as a ring that follows the outer face (at = across position)
export function sidewallText(K, group, r0, r1, across, words, colour = 'rgba(150,148,140,.85)', size = .62) {
  const S = 1024, tex = canvasTex(S, S, g => {
    const R = S / 2, rm = R * (r0 + r1) / 2 / r1, fs = R * (r1 - r0) / r1 * size; g.fillStyle = colour; g.font = `900 ${fs}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [txt, deg] of words) { const ws = [...txt].map(ch => g.measureText(ch).width * 1.08), total = ws.reduce((a, b) => a + b, 0); let a = deg * PI / 180 - total / rm / 2;
      [...txt].forEach((ch, i) => { const aa = a + ws[i] / rm / 2; g.save(); g.translate(R + Math.sin(aa) * rm, R - Math.cos(aa) * rm); g.rotate(aa); g.fillText(ch, 0, 0); g.restore(); a += ws[i] / rm; }); }
  });
  const m = new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3});
  const e = K.add(new THREE.RingGeometry(r0, r1, lo() ? 56 : 96), m, across, 0, 0, group); e.rotation.y = PI / 2; e.castShadow = false;
}

// ---------- lofted bodies (the road cars) ----------
// smooth curve through [z,value] keys that never overshoots
export function curve(keys) {
  const k = [...keys].sort((a, b) => a[0] - b[0]), n = k.length, d = k.slice(1).map((p, i) => (p[1] - k[i][1]) / (p[0] - k[i][0])),
    m = k.map((p, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return z => { if (z <= k[0][0]) return k[0][1]; if (z >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (z > k[i + 1][0]) i++; const h = k[i + 1][0] - k[i][0], t = (z - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return k[i][1] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + k[i + 1][1] * (-2 * t3 + 3 * t2) + h * m[i + 1] * (t3 - t2); };
}
// the same, in pieces, so that a corner at a break stays a corner
export const pieces = (...runs) => { const f = runs.map(curve), lo = runs.map(r => Math.min(...r.map(p => p[0]))), order = f.map((_, i) => i).sort((a, b) => lo[b] - lo[a]); return z => f[order.find(i => z >= lo[i] - 1e-9) ?? order[order.length - 1]](z); };
// one stretch of a cross-section: a quadratic from a0 to a1, bent towards c
export const arc2 = (id, n, a0, c, a1) => ({id, pts: Array.from({length: n + 1}, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a0[0] + 2 * u * t * c[0] + t * t * a1[0], u * u * a0[1] + 2 * u * t * c[1] + t * t * a1[1]]; })});
export const inPoly = (z, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && z < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
// section(z) gives runs of [x,y] from the sill up to the centre line. pick(id, z, y, x) names the material of each facet.
// nose and tail are closed by rings that shrink and bulge outward by front / rear metres, so neither end is a flat wall.
export function loft({section, yb, zs, pick, wellX = .52, front = .06, rear = .05, wellInset = 0}) {
  const Z = [...new Set(zs.map(z => +z.toFixed(4)))].sort((a, b) => b - a), S = Z.map(section), lists = {};
  const tri = (k, a, b, c) => (lists[k] ||= []).push(...a, ...b, ...c);
  const half = z => section(z).flatMap(r => r.pts);
  for (let j = 0; j < Z.length - 1; j++) for (const sd of [1, -1]) {
    S[j].forEach((r, ri) => { const r2 = S[j + 1][ri];
      for (let i = 0; i < r.pts.length - 1; i++) {
        const P = (q, z) => [sd * q[0], q[1], z], a = P(r.pts[i], Z[j]), b = P(r.pts[i + 1], Z[j]), c = P(r2.pts[i + 1], Z[j + 1]), d = P(r2.pts[i], Z[j + 1]),
          k = pick(r.id, (Z[j] + Z[j + 1]) / 2, (a[1] + b[1] + c[1] + d[1]) / 4, Math.abs(a[0] + b[0] + c[0] + d[0]) / 4);
        if (sd > 0) { tri(k, a, b, c); tri(k, a, c, d); } else { tri(k, a, c, b); tri(k, a, d, c); }
      } });
    // wheel wells and the belly
    const u = k => { const s = S[k][0].pts[0], y = yb(Z[k]); return [[sd * s[0], s[1], Z[k]], [sd * wellX, Math.max(s[1]-wellInset, y), Z[k]], [sd * wellX, y, Z[k]], [0, y, Z[k]]]; };
    const p = u(j), q = u(j + 1); for (let i = 0; i < 3; i++) { tri('under', p[i], q[i], q[i + 1]); tri('under', p[i], q[i + 1], p[i + 1]); }
  }
  const ends = [[Z[0], front], [Z[Z.length - 1], -rear]].map(([z, depth]) => {
    const p = half(z), ring = [[0, yb(z)], [wellX, yb(z)], ...p], cy = (yb(z) + p[p.length - 1][1]) / 2, N = 12;
    // each ring in is a little smaller and a little smoother than the one outside it, so the section's corners do not show as ripples
    const R = Array.from({length: N + 1}, (_, n) => { const t = n / N, s = Math.cos(t * PI / 2); let q = ring; for (let k = 0; k < n * 5; k++) q = q.map((p, i) => i === 0 || i === q.length - 1 ? p : [(q[i - 1][0] + 2 * p[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * p[1] + q[i + 1][1]) / 4]); return q.map(p => [p[0] * s, cy + (p[1] - cy) * s, z + depth * Math.sin(t * PI / 2)]); });
    for (let n = 0; n < N; n++) for (const sd of [1, -1]) for (let i = 0; i < ring.length - 1; i++) {
      const f = q => [sd * q[0], q[1], q[2]], a = f(R[n][i]), b = f(R[n][i + 1]), c = f(R[n + 1][i + 1]), d = f(R[n + 1][i]);
      if ((sd > 0) === (depth > 0)) { tri('cap', a, b, c); tri('cap', a, c, d); } else { tri('cap', a, c, b); tri('cap', a, d, c); }
    }
    // how far the closed end stands out at a point (x, y) on its face
    return (x, y) => { let s = 0; const dx = Math.abs(x), dy = y - cy; for (let i = 0; i < ring.length - 1; i++) { const a = [ring[i][0], ring[i][1] - cy], b = [ring[i + 1][0], ring[i + 1][1] - cy], ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex; if (!den) continue; const t = (a[0] * ey - a[1] * ex) / den, v = (a[0] * dy - a[1] * dx) / den; if (t > 0 && v >= -1e-6 && v <= 1 + 1e-6) s = Math.max(s, 1 / t); } return z + depth * Math.sqrt(Math.max(0, 1 - Math.min(1, s) ** 2)); };
  });
  const geo = {}; for (const [k, P] of Object.entries(lists)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (k === 'cap') { const m = mergeVertices(g, 2e-4); m.computeVertexNormals(); geo[k] = m; } else geo[k] = toCreasedNormals(g, PI * .21); }
  const sideX = (z, y) => { const p = half(z); let best = null; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (best === null || x > best) best = x; } } return best ?? p[1][0] - .1; };
  const topY = (z, x) => { const p = half(z); x = Math.abs(x); let best = 0; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) best = Math.max(best, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return best || p[p.length - 1][1]; };
  return {geo, sideX, topY, noseZ: ends[0], tailZ: ends[1]};
}

// hand-laid fibreglass: the paint's reflections ripple very slightly, as the panels are never quite true (a small shader nudge to the normals, by position on the body)
export const wavy = m => { m.onBeforeCompile = sh => {
  sh.vertexShader = 'varying vec3 vFg;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFg = position;');
  const ripple = 'vec3 q = vFg * 7.0; vec3 w = vec3(sin(q.y * 1.7 + q.z * 2.3) + sin(q.z * 3.1 - q.x * 1.3), sin(q.z * 1.9 + q.x * 2.7) + sin(q.x * 2.9 + q.y * 1.1), sin(q.x * 2.1 + q.y * 3.3) + sin(q.y * 2.5 - q.z * 1.7)); w = (normalMatrix * w);';
  sh.fragmentShader = 'varying vec3 vFg;\nuniform mat3 normalMatrix;\n' + sh.fragmentShader
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + ripple + '\nnormal = normalize(normal + (w - dot(w, normal) * normal) * .014);')
    .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal = normalize(clearcoatNormal + (w - dot(w, clearcoatNormal) * clearcoatNormal) * .014);\n#endif'); };
  m.customProgramCacheKey = () => 'wavy'; return m; };

// dried mud and desert dust for the off-road vehicles: thickest low down, breaking up into splashes higher, and dulling the shine where it lies.
// Each body part is set into the car's own coordinates first, so the shader can read its height straight from the geometry (also after the game merges the parts).
// low: the height it is solid below; high: where the last specks end. Wheels (userData.wheel) turn, so they are left alone, as are glass and lamps.
export function dust(root, M, {low, high, color = 0xa98a62}) {
  const tint = new THREE.Color(color), made = new Map(), keep = new Set([M.glass, M.red, M.amber, M.lens]), list = [];
  const walk = o => { if (o.userData.wheel) return; if (o.isMesh && !o.isInstancedMesh && !o.children.length && !Array.isArray(o.material) && !o.material.transparent && !keep.has(o.material)) list.push(o); o.children.forEach(walk); };
  root.updateMatrixWorld(true); walk(root);
  const geos = list.map(o => { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    if (o.matrixWorld.determinant() < 0) { if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } }
    return g; });
  list.forEach((o, i) => {
    let m = made.get(o.material);
    if (!m) { m = o.material.clone(); made.set(o.material, m); m.onBeforeCompile = sh => {
      sh.uniforms.dustCol = {value: tint}; sh.uniforms.dustLo = {value: low}; sh.uniforms.dustHi = {value: high};
      sh.vertexShader = 'varying vec3 vD;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = position;');
      sh.fragmentShader = `varying vec3 vD; uniform vec3 dustCol; uniform float dustLo; uniform float dustHi;
        float dh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float dn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(dh(i), dh(i + vec3(1,0,0)), f.x), mix(dh(i + vec3(0,1,0)), dh(i + vec3(1,1,0)), f.x), f.y), mix(mix(dh(i + vec3(0,0,1)), dh(i + vec3(1,0,1)), f.x), mix(dh(i + vec3(0,1,1)), dh(i + vec3(1,1,1)), f.x), f.y), f.z); }
        float dustAt(){ float n = dn(vD * 5.) * .6 + dn(vD * 17.) * .3 + dn(vD * 53.) * .1, h = clamp((vD.y - dustLo) / (dustHi - dustLo), 0., 1.);
          return clamp(smoothstep(h - .3, h + .25, n * .95) * (1. - h * .55) * .72 + .16 * (1. - h) * (1. - h) + .08 * step(.72, dn(vD * 38.)) * (1. - h), 0., .82); }
        ` + sh.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat mud = dustAt(); diffuseColor.rgb = mix(diffuseColor.rgb, dustCol * (.8 + .35 * dn(vD * 31.)), mud);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .96, mud);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - mud;')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= 1. - mud;\n#endif'); };
      m.customProgramCacheKey = () => 'dust' + low + '-' + high; }
    o.geometry = geos[i]; o.material = m; root.add(o); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);   // out of its group, which must not move it again
  });
}

/** How far forward the real bodywork reaches at each point seen from the front: anything laid on the nose sits on the metal instead of near it. */
export function frontMap(geos, fallback, {w = 1.1, h = 1.3, step = .0025, zMin = .2} = {}) {
  const X = Math.ceil(2 * w / step), Y = Math.ceil(h / step), Z = new Float32Array(X * Y).fill(-9);
  for (const g of geos) { const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, at = i => ix ? ix.getX(i) : i;
    for (let t = 0; t < n; t += 3) { const a = at(t), b = at(t + 1), c = at(t + 2), za = p.getZ(a), zb = p.getZ(b), zc = p.getZ(c); if (Math.max(za, zb, zc) < zMin) continue;
      const ax = (p.getX(a) + w) / step, ay = p.getY(a) / step, bx = (p.getX(b) + w) / step, by = p.getY(b) / step, cx = (p.getX(c) + w) / step, cy = p.getY(c) / step, d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(d) < 1e-9) continue;
      for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy))); y <= Math.min(Y - 1, Math.max(ay, by, cy)); y++) for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); x <= Math.min(X - 1, Math.max(ax, bx, cx)); x++) {
        const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d; if (u < -.001 || v < -.001 || u + v > 1.001) continue; const z = u * za + v * zb + (1 - u - v) * zc; if (z > Z[y * X + x]) Z[y * X + x] = z; } } }
  const f = (x, y) => { const px = (x + w) / step, py = y / step, i = Math.floor(px), j = Math.floor(py); if (i < 0 || j < 0 || i > X - 2 || j > Y - 2) return fallback(x, y); const q = j * X + i, a = Z[q], b = Z[q + 1], c = Z[q + X], d = Z[q + X + 1], lo = Math.min(a, b, c, d), u = px - i, v = py - j; if (lo < -8) { const m = Math.max(a, b, c, d); return m < -8 ? fallback(x, y) : m; } return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v; };
  f.normal = (x, y, e = .02) => new THREE.Vector3(-(f(x + e, y) - f(x - e, y)) / (2 * e), -(f(x, y + e) - f(x, y - e)) / (2 * e), 1).normalize();
  return f;
}
/** A faired-in headlamp let into the nose: a black recess with a clean edge, lamps lying on the slope of the wing, a clear cover bulging over them. lamps: [dx, dy, radius]. */
export function fairedLamp(K, M, sheet, front, {sd, x, y, ax, ay, lamps, cover, rivets = 0, tip = 0}) {
  const at = (t, r, o) => { const c = Math.cos(t), s = Math.sin(t), px = sd * (x + ax * r * c * (1 + tip * s)), py = y + ay * r * s, n = front.normal(px, py), z = front(px, py); return [px + n.x * o, py + n.y * o, z + n.z * o]; };
  const ring = (r, o, n = 56) => Array.from({length: n}, (_, i) => at(i / n * Math.PI * 2, r, o)), dark = M.dark.clone(); dark.side = THREE.DoubleSide; dark.polygonOffset = true; dark.polygonOffsetFactor = -2;
  sheet((u, v) => at(u * Math.PI * 2, v, .003), [56, 14], dark, 3);
  for (const [dx, dy, r] of lamps) { const px = sd * (x + dx), py = y + dy, n = front.normal(px, py, .035), g = K.lamp(r, px + n.x * .012, py + n.y * .012, front(px, py) + n.z * .012, {rings: 0}); n.z += .35; n.normalize(); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    const rib = M.lens.clone(); rib.opacity = Math.min(1, (rib.opacity ?? 1)); for (let i = -4; i <= 4; i++) { const q = i / 5 * r * .9, l = Math.sqrt(Math.max(0, r * r * .8 - q * q)); if (l > .01) K.box(.0022, l * 2, .0022, rib, q, 0, .004 + r * .27 * Math.sqrt(Math.max(0, 1 - (q / r) ** 2)) * .92, .0008, g); } }
  sheet((u, v) => at(u * Math.PI * 2, v, .006 + .036 * (1 - v * v)), [56, 14], cover, 6);
  K.tube(ring(1.015, .005), .0065, M.black, {closed: true, bend: .012});
  if (rivets) K.rivets(ring(1.07, .003, rivets).map(p => new THREE.Vector3(...p)), .05, .0045, M.chrome, [0, .4, 1], true);
}
