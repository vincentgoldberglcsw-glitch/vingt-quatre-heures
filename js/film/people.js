// The people in the storyboard close-ups: sculpted heads (grey swept-back hair, green lenses, the old man's flat cap, the
// white helmet), a seated upper body posed by where the hands are, and gloved hands.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const g = (d, s) => Math.exp(-((d / s) ** 2));
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export const phys = o => new THREE.MeshPhysicalMaterial({ roughness: .6, ...o });
export function mesh(geo, mat, x = 0, y = 0, z = 0, par) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (par) par.add(m); return m; }
export const tube = (pts, r, mat, par, seg = 24, rs = 8) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p))), seg, r, rs), mat, 0, 0, 0, par);

// the skull and face: a point on the head for a unit direction (x to his left, y up, z the way he looks)
const RX = .077, RY = .113, RZ = .097;
function surf(x, y, z, k = 1, face = true) {
  let px = x * RX, py = y * RY, pz = z * RZ; const u = x, v = y, a = Math.abs(u);
  if (v < 0) { px *= 1 - .24 * v * v * -v - .07 * v * v; if (z > 0) pz *= 1 - .05 * v * v; }
  if (z < 0 && v < -.35) { const f = sm(-v, .35, .9); pz *= 1 - .25 * f; px *= 1 - .14 * f; }
  if (face && z > .3) {
    const f = sm(z, .3, .6);
    let d = .0058 * g(v - .21, .065) * g(a - .3, .26) - .0105 * g(a - .35, .15) * g(v - .065, .085);
    const nh = v > .2 || v < -.34 ? 0 : v > -.2 ? lerp(.019, .002, sm(v, -.2, .18)) : .019 * (1 - sm(-v, .22, .31));
    d += nh * g(u, .075 + .05 * sm(-v, .05, .22)) + .0062 * g(a - .13, .062) * g(v + .235, .045);
    d += .0045 * g(v + .405, .032) * g(u, .19) - .0045 * g(v + .458, .013) * g(u, .24) + .0048 * g(v + .515, .033) * g(u, .17) - .002 * g(v + .6, .04) * g(u, .2);
    d += .0085 * g(v + .76, .11) * g(u, .23) + .0045 * g(a - .56, .19) * g(v + .08, .14) - .0028 * g(a - .45, .16) * g(v + .35, .13);
    if (v < -.22 && v > -.6) d -= .0024 * g(a - (.15 - (v + .25) * .42), .028);
    pz += d * f;
  }
  return V3(px * k, py * k, pz * k);
}
function deformed(wd, ht, fn) {
  const geo = new THREE.SphereGeometry(1, wd, ht), P = geo.attributes.position, d = V3();
  for (let i = 0; i < P.count; i++) { d.fromBufferAttribute(P, i).normalize(); const p = fn(d, i); P.setXYZ(i, p.x, p.y, p.z); }
  geo.computeVertexNormals();
  const N = geo.attributes.normal, n = V3(), m = V3(); for (let j = 0; j <= ht; j++) { const a = j * (wd + 1), b = a + wd; n.fromBufferAttribute(N, a).add(m.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); }
  return geo;
}
const hairline = d => lerp(-.5, .17, sm(d.z, -.75, .1)) + sm(d.z, .12, .72) * .53;

export function head(o = {}) {
  const O = { skin: '#a08a7e', hair: '#8d8c8a', hair2: '#c9c7c2', age: .6, glasses: false, hairy: true, brow: '#6a645e', seed: 7, ...o }, r = seeded(O.seed * 977 + 3), root = new THREE.Group();
  const geo = deformed(160, 120, d => surf(d.x, d.y, d.z));
  const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color(), base = new THREE.Color(O.skin), lip = new THREE.Color('#7e5a54'), brow = new THREE.Color(O.brow), stub = new THREE.Color('#746660'), red = new THREE.Color('#96746a'), dark = new THREE.Color('#4a3a34'), hc = new THREE.Color(O.hair), d = V3();
  for (let i = 0; i < P.count; i++) {
    d.fromBufferAttribute(P, i); d.set(d.x / RX, d.y / RY, d.z / RZ).normalize(); const u = d.x, v = d.y, a = Math.abs(u), f = d.z > .3 ? 1 : 0;
    c.copy(base);
    c.lerp(red, .35 * g(u, .11) * g(v + .2, .09) * f + .22 * g(a - .55, .2) * g(v + .15, .15) * f);
    c.lerp(dark, f * (.28 * g(a - .35, .14) * g(v - .08, .07) + .75 * g(v + .458, .011) * g(u, .2) + .35 * g(a - .115, .03) * g(v + .285, .018) + O.age * .3 * g(a - (.16 - (v + .25) * .42), .016) * sm(-v, .22, .3) * (1 - sm(-v, .52, .62))));
    c.lerp(lip, f * .85 * clamp((g(v + .415, .028) + g(v + .51, .035)) * g(u, .17) * 1.3 - .1, 0, 1));
    c.lerp(O.age > .8 ? dark : brow, f * .8 * g(v - .215 + .06 * (a - .3) ** 2 * 4, .028) * g(a - .32, .16));
    c.lerp(stub, sm(-v, .28, .5) * sm(d.z, -.1, .4) * (.22 + r() * .3) * (1 - clamp(g(v + .47, .07) * g(u, .2), 0, 1)));
    if (O.age && f) { let w = 0; for (const y of [.4, .49, .58]) w += g(v - y - .015 * Math.sin(u * 9 + y * 30), .008) * g(u, .32); w += (g(v - .03 + (a - .55) * .35, .007) + g(v - .095 - (a - .55) * .3, .007)) * g(a - .6, .07) + g(a - .07, .012) * g(v - .25, .05) + g(v + .0 + (a - .35) * .2, .012) * g(a - .34, .1) * .7; c.lerp(dark, clamp(w, 0, 1) * O.age * (O.age > .8 ? .8 : .42)); }
    if (O.hairy && d.y > hairline(d) - .05) c.lerp(hc, .75 * sm(d.y - hairline(d), -.05, .05));
    c.multiplyScalar(.93 + r() * .13);
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const skinM = phys({ vertexColors: true, roughness: .56, sheen: .35, sheenColor: new THREE.Color(0x4a423e), sheenRoughness: .5, clearcoat: .08, envMapIntensity: .7 });
  mesh(geo, skinM, 0, 0, 0, root);
  // ears
  const earM = phys({ color: O.skin, roughness: .6 });
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * .0755, -.004, -.012); e.rotation.set(-.18, s * -.32, 0); root.add(e);
    mesh(new THREE.TorusGeometry(.0185, .0052, 10, 26, 5.1), earM, 0, 0, 0, e).rotation.set(0, Math.PI / 2, -1.5);
    mesh(new THREE.SphereGeometry(.019, 16, 12), earM, -s * .003, -.002, 0, e).scale.set(.24, 1.1, .8);
    mesh(new THREE.SphereGeometry(.0065, 12, 8), earM, 0, -.021, .003, e).scale.set(.7, 1.1, 1); }
  // eyes: narrow, under heavy lids
  if (!O.glasses) {
    const white = phys({ color: 0x8a7c76, roughness: .3 }), iris = phys({ color: 0x2c3a40, roughness: .15, clearcoat: 1 }), lidM = phys({ color: new THREE.Color(O.skin).multiplyScalar(.72), roughness: .6 }), lash = phys({ color: 0x2a1d18 });
    for (const s of [-1, 1]) { const dir = V3(s * .35, .065, .93).normalize(), p = surf(dir.x, dir.y, dir.z); const e = new THREE.Group(); e.position.copy(p); e.rotation.y = s * .2; root.add(e);
      mesh(new THREE.SphereGeometry(.011, 20, 14), white, 0, 0, -.0065, e).scale.set(1.15, .46, .82);
      mesh(new THREE.SphereGeometry(.0052, 16, 12), iris, -s * .0008, -.0002, .0012, e).scale.set(1, 1, .45);
      tube([[-.0135, -.0002, -.001], [-.006, .0044, .0033], [.004, .0044, .0034], [.0135, -.0004, -.0012]], .00155, lidM, e, 20, 7);
      tube([[-.012, .0027, .0025], [-.002, .0042, .0046], [.012, .0014, .0016]], .00045, lash, e, 16, 5);
      tube([[-.013, -.0008, -.001], [-.002, -.0048, .0028], [.013, -.001, -.0012]], .00135, lidM, e, 20, 7);
    }
  }
  if (O.hairy) {
    const hm = phys({ color: O.hair, roughness: .55, sheen: .6, sheenColor: new THREE.Color(O.hair2) });
    mesh(deformed(96, 64, q => { const k = sm(q.y - hairline(q), -.01, .1), lift = k * (1.035 + .055 * sm(q.y, .5, .95) + .02 * Math.sin(q.x * 23 + q.z * 7)) + (1 - k) * .94; return surf(q.x, q.y, q.z, lift, false); }), hm, 0, 0, 0, root);
    const sets = [[], []];
    for (let i = 0, made = 0; made < 1100 && i < 9000; i++) {
      const q = V3(r() * 2 - 1, r() * 1.6 - .6, r() * 2 - 1); if (q.length() > 1 || q.length() < .1) continue; q.normalize(); if (q.y < hairline(q) + .025) continue; made++;
      const pts = [], front = sm(q.z, .2, .8);
      for (let k = 0; k < 5; k++) {
        pts.push(surf(q.x, q.y, q.z, 1.045 + .06 * sm(q.y, .45, .95) + .028 * Math.sin(k / 4 * Math.PI) + (r() - .5) * .006, false));
        const flow = V3(q.x * .25 + .08 * front, -.32 + front * .55 * (1 - k / 4), -1); flow.addScaledVector(q, -flow.dot(q)).normalize(); q.addScaledVector(flow, .105).normalize(); if (q.y < hairline(q) - .02) break;
      }
      if (pts.length > 2) sets[r() < .72 ? 0 : 1].push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, .00062 + r() * .0004, 3));
    }
    sets.forEach((s, k) => s.length && mesh(mergeGeometries(s), phys({ color: k ? O.hair2 : O.hair, roughness: .45 }), 0, 0, 0, root));
  }
  if (O.glasses) {
    const lens = phys({ color: 0x1c5a3a, emissive: 0x07241a, roughness: .04, metalness: .35, clearcoat: 1, transparent: true, opacity: .9, envMapIntensity: 1.9 }), frame = phys({ color: 0x0a0908, roughness: .22, metalness: .3, clearcoat: 1 });
    for (const s of [-1, 1]) {
      const sh = new THREE.Shape(); sh.moveTo(-.024, .014); sh.quadraticCurveTo(0, .019, .024, .015); sh.quadraticCurveTo(.029, -.004, .019, -.017); sh.quadraticCurveTo(0, -.024, -.017, -.017); sh.quadraticCurveTo(-.029, -.005, -.024, .014);
      const G = new THREE.Group(); G.position.set(s * .034, .005, .1045); G.rotation.y = s * .27; G.scale.set(s * 1.12, 1.12, 1); root.add(G);
      mesh(new THREE.ShapeGeometry(sh, 24), lens, 0, 0, 0, G).material.side = THREE.DoubleSide;
      tube(sh.getSpacedPoints(40).slice(0, 40).map(p => V3(p.x, p.y, .0006)).concat([V3(sh.getPoint(0).x, sh.getPoint(0).y, .0006)]), .0021, frame, G, 80, 7);
      tube([[s * .055, .018, .097], [s * .075, .018, .066], [s * .083, .015, .02], [s * .085, .01, -.012], [s * .08, -.016, -.03]], .0021, frame, root, 40, 7);
    }
    tube([[-.011, .016, .1085], [0, .0195, .1125], [.011, .016, .1085]], .0018, frame, root);
  }
  root.userData.skin = skinM;
  return root;
}

// a tweed flat cap pulled down over the brow
export function flatCap(color = '#3a3c42') {
  const root = new THREE.Group(), m = phys({ color, roughness: .95, sheen: .5, sheenColor: new THREE.Color(0x777a84) });
  mesh(deformed(64, 40, q => { const top = sm(q.y, -.05, .4), p = surf(q.x, q.y, q.z, 1.13, false); p.x *= 1 + .16 * top; p.z = p.z * (1 + .12 * top) + .012 * top * Math.max(0, q.z); p.y = Math.max(p.y, .036 + .02 * q.z) + (p.y > .05 ? (.1 - p.y) * .18 : 0); if (q.y < .3 + .22 * q.z) p.multiplyScalar(.93); return p; }), m, 0, 0, -.003, root);
  const peak = new THREE.Shape(); peak.moveTo(-.07, 0); peak.quadraticCurveTo(-.06, .052, 0, .056); peak.quadraticCurveTo(.06, .052, .07, 0); peak.quadraticCurveTo(0, .022, -.07, 0);
  const pg = new THREE.ExtrudeGeometry(peak, { depth: .006, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2, curveSegments: 24 }); pg.rotateX(Math.PI / 2);
  mesh(pg, m, 0, .058, .072, root).rotation.x = .2;
  return root;
}
// open-face racing helmet with a white fireproof mask under it
export function helmet(color = '#eeece4', stripe = '#e0612a') {
  const root = new THREE.Group(), shell = phys({ color, roughness: .18, clearcoat: 1, clearcoatRoughness: .05, side: THREE.DoubleSide }), black = phys({ color: 0x111112, roughness: .5 }), cloth = phys({ color: 0xd9d6cc, roughness: .95, side: THREE.DoubleSide });
  const open = (geo, test) => { const P = geo.attributes.position, I = geo.index.array, out = [], d = V3(); for (let i = 0; i < I.length; i += 3) { d.set(0, 0, 0); for (let k = 0; k < 3; k++) { d.x += P.getX(I[i + k]) / 3; d.y += P.getY(I[i + k]) / 3; d.z += P.getZ(I[i + k]) / 3; } d.normalize(); if (test(d)) out.push(I[i], I[i + 1], I[i + 2]); } geo.setIndex(out); return geo; };
  const face = d => d.z > .42 && d.y < .34 - Math.abs(d.x) * .12 && d.y > -.9;
  const s = new THREE.SphereGeometry(1, 128, 96); s.scale(.124, .13, .137);
  mesh(open(s, d => !face(d) && d.y > -.62 + .2 * Math.max(0, -d.z)), shell, 0, .014, -.006, root);
  const band = new THREE.SphereGeometry(1, 24, 96); band.scale(.1255, .1315, .1385);
  mesh(open(band, d => Math.abs(d.x) < .17 && !(d.z > .38 && d.y < .4) && d.y > -.5), phys({ color: stripe, roughness: .2, clearcoat: 1, side: THREE.DoubleSide }), 0, .014, -.006, root);
  const rim = []; for (let i = 0; i <= 40; i++) { const x = -.8 + i / 40 * 1.6, y = .34 - Math.abs(x) * .14, z = Math.sqrt(Math.max(0, 1 - x * x - y * y)); rim.push(V3(x * .125, y * .131 + .014, z * .138 - .006)); }
  tube(rim, .0045, black, root, 60, 8);
  // mask: round the jaw and over the chin, leaving eyes and nose
  mesh(open(deformed(96, 72, q => surf(q.x, q.y, q.z, 1.03)), q => (q.y < -.31 && !(Math.abs(q.x) < .17 && q.y > -.36)) || Math.abs(q.x) > .72 || q.y > .36), cloth, 0, 0, 0, root);
  for (const sd of [-1, 1]) tube([[sd * .098, -.05, .05], [sd * .07, -.1, .055], [0, -.125, .068]], .0055, black, root);
  return root;
}

// a tapered limb between two points, rounded at both ends
export function limb(a, b, ra, rb, mat, par) {
  const A = a.isVector3 ? a : V3(...a), B = b.isVector3 ? b : V3(...b), d = B.clone().sub(A), L = d.length();
  const m = mesh(new THREE.CylinderGeometry(rb, ra, L, 20, 6, true), mat, 0, 0, 0, par);
  const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const t = P.getY(i) / L + .5, x = P.getX(i), z = P.getZ(i), k = 1 + .06 * Math.sin(t * Math.PI) + .035 * Math.sin(t * 31 + x * 90) * Math.sin(t * Math.PI); P.setX(i, x * k); P.setZ(i, z * k); } m.geometry.computeVertexNormals();
  m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
  mesh(new THREE.SphereGeometry(ra, 20, 14), mat, A.x, A.y, A.z, par); mesh(new THREE.SphereGeometry(rb, 20, 14), mat, B.x, B.y, B.z, par);
  return m;
}
// a gloved or bare hand: wrist at the origin, fingers running along +z and curling towards -y, thumb on the -x side (mirror: +x)
export function hand(mat, o = {}) {
  const root = new THREE.Group(), curl = o.curl ?? 1, s = o.mirror ? -1 : 1;
  mesh(new THREE.SphereGeometry(.03, 24, 18), mat, 0, 0, .036, root).scale.set(1.38, .6, 1.4);
  for (let k = 0; k < 4; k++) {
    const x = s * (-.029 + k * .0195), len = [.074, .082, .077, .062][k], c = (o.point === k ? .15 : curl) * 1.25, pts = [V3(x * .8, .002, .05)]; let y = .004, z = .064, a = 0;
    pts.push(V3(x, y, z)); for (let j = 0; j < 3; j++) { a += c * (.42 + j * .22); y -= Math.sin(a) * len / 3; z += Math.cos(a) * len / 3; pts.push(V3(x, y, z)); }
    for (let j = 1; j < pts.length - 1; j++) limb(pts[j], pts[j + 1], .0106 - j * .0009, .0098 - j * .0009, mat, root);
  }
  const t = [V3(s * -.032, -.004, .025), V3(s * -.054, -.012 - curl * .006, .05), V3(s * -.054 + s * curl * .012, -.017 - curl * .022, .072)];
  limb(t[0], t[1], .0145, .0115, mat, root); limb(t[1], t[2], .0115, .0095, mat, root);
  if (o.holes) { const dk = phys({ color: 0x140d08, roughness: .9 }); for (const [x, z] of [[-.02, .05], [0, .047], [.02, .05], [-.01, .033], [.012, .033]]) mesh(new THREE.CircleGeometry(.0038, 12), dk, x, .0186, z, root).rotation.x = -Math.PI / 2; mesh(new THREE.CircleGeometry(.009, 16), dk, 0, .0192, .012, root).rotation.x = -Math.PI / 2; }
  return root;
}
// put a hand so that its wrist is at p, fingers towards dir, back of the hand towards up
export function setHand(h, p, dir, up) {
  const z = V3(...dir).normalize(), y = V3(...up); y.addScaledVector(z, -y.dot(z)).normalize(); const x = y.clone().cross(z);
  h.position.set(...p); h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); return h;
}

// trunk lofted from rings [height above the hips, half width, half depth, forward]
function trunk(rings, mat, par) {
  const N = 40, P = [], I = [];
  rings.forEach(([y, w, d, zc = 0], k) => { for (let j = 0; j <= N; j++) { const f = j / N * Math.PI * 2, s = Math.sin(f), c = Math.cos(f), wr = 1 + .018 * Math.sin(f * 7 + k * 2.3) * (k < 5 ? 1 : 0); P.push(w * wr * Math.sign(s) * Math.abs(s) ** .8, y, zc + d * wr * Math.sign(c) * Math.abs(c) ** .85); } });
  for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < N; j++) { const a = k * (N + 1) + j, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeVertexNormals();
  return mesh(geo, mat, 0, 0, 0, par);
}
// A seated man from the hips up, facing +z. hands: [right, left], each {at, dir, up, elbow, curl}; legs are run forward to the pedals
export function sitter(o) {
  const root = new THREE.Group(), cloth = phys({ color: o.top || '#101012', roughness: .92, sheen: .6, sheenColor: new THREE.Color(o.sheen || '#33343c'), sheenRoughness: .6, side: THREE.DoubleSide }), glove = phys({ color: o.glove || '#5c3a22', roughness: .55, clearcoat: .25 }), legM = phys({ color: o.legs || '#232327', roughness: .9 });
  const body = new THREE.Group(); body.rotation.x = o.lean ?? -.1; root.add(body);
  trunk([[-.02, .15, .1], [.1, .135, .092], [.22, .15, .1, .008], [.33, .178, .11, .012], [.41, .19, .1, .004], [.455, .172, .084], [.485, .12, .07, -.004], [.505, .056, .056, .002]], cloth, body);
  mesh(new THREE.CylinderGeometry(.049, .054, .1, 28, 5, true), cloth, 0, .532, .006, body);
  for (let k = 0; k < 3; k++) mesh(new THREE.TorusGeometry(.05 - k * .0012, .0068, 10, 36), cloth, 0, .548 + k * .014, .006 + k * .001, body).rotation.x = Math.PI / 2 - .12;
  const hd = o.head; if (hd) { hd.position.set(0, .652, .022); hd.rotation.set(o.nod ?? .06, o.turn || 0, o.tilt || 0, 'YXZ'); body.add(hd); mesh(new THREE.CylinderGeometry(.045, .049, .09, 20), hd.userData.skin ? phys({ color: o.skin || '#98847a' }) : cloth, 0, .575, .008, body); }
  body.updateMatrix();
  const toBody = p => V3(...p).applyMatrix4(body.matrix.clone().invert());
  (o.hands || []).forEach((h, i) => { if (!h) return; const s = i ? 1 : -1, sh = V3(s * .175, .425, 0), wr = toBody(h.at), el = toBody(h.elbow);
    limb(sh, el, .062, .045, cloth, body); limb(el, wr, .045, .028, cloth, body);
    mesh(new THREE.CylinderGeometry(.031, .033, .035, 20), glove, wr.x, wr.y, wr.z, body).quaternion.setFromUnitVectors(V3(0, 1, 0), wr.clone().sub(el).normalize());
    root.add(setHand(hand(glove, { curl: h.curl ?? 1, mirror: i === 0, holes: o.holes ?? true, point: h.point }), h.at, h.dir, h.up)); });
  if (o.legs !== false) for (const s of [-1, 1]) { limb([s * .085, 0, 0], [s * .105, .06, .36], .082, .062, legM, root); limb([s * .105, .06, .36], [s * .1, -.18, .62], .06, .045, legM, root); }
  return root;
}
