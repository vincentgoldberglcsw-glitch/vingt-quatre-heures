// People's bodies and hands as single continuous surfaces (owner 2026-12-14: no more figures made of tubes and balls, "like a toy").
// A shape is a distance function: rounded cones and ellipsoids, blended where flesh and cloth run into each other; surface() turns it into a mesh.
// The man is 5'7" (1.70 m), of the owner's own build from their full-length photo. Frame: feet on y = 0, facing +z, his left at +x.
import * as THREE from 'three';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// polynomial smooth minimum: the two shapes run into each other over about k metres
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
// a cone with rounded ends from a (radius ra) to b (radius rb)
function cone(a, b, ra, rb) {
  const ax = a[0], ay = a[1], az = a[2], dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, L = dx * dx + dy * dy + dz * dz || 1;
  return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az, t = clamp((px * dx + py * dy + pz * dz) / L, 0, 1); return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t); };
}
function ellipsoid(c, r) {
  return (x, y, z) => { const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2], k0 = Math.hypot(px, py, pz), k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]); return k1 ? k0 * (k0 - 1) / k1 : -Math.min(...r); };
}
const blend = (list, k) => (x, y, z) => { let d = 1e9; for (const f of list) d = smin(d, f(x, y, z), k); return d; };

// surface nets: one vertex in every cell the surface passes through, a quad across every grid edge whose ends are on opposite sides
export function surface(f, min, max, h, colour) {
  const nx = Math.ceil((max[0] - min[0]) / h) + 1, ny = Math.ceil((max[1] - min[1]) / h) + 1, nz = Math.ceil((max[2] - min[2]) / h) + 1;
  const V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[at(i, j, k)] = f(min[0] + i * h, min[1] + j * h, min[2] + k * h);
  const cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], col = [], idx = [], C = new THREE.Color(1, 1, 1), e = h * .5, c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let neg = 0; for (let n = 0; n < 8; n++) { c[n] = V[at(i + (n & 1), j + (n >> 1 & 1), k + (n >> 2))]; if (c[n] < 0) neg++; }
    if (!neg || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (let n = 0; n < 8; n++) for (const bit of [1, 2, 4]) { if (n & bit) continue; const a = c[n], b = c[n | bit]; if ((a < 0) === (b < 0)) continue;
      const t = a / (a - b); sx += (n & 1) + (bit === 1 ? t : 0); sy += (n >> 1 & 1) + (bit === 2 ? t : 0); sz += (n >> 2) + (bit === 4 ? t : 0); m++; }
    const x = min[0] + (i + sx / m) * h, y = min[1] + (j + sy / m) * h, z = min[2] + (k + sz / m) * h;
    let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    cell[at(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(gx, gy, gz); C.setRGB(1, 1, 1); if (colour) colour(x, y, z, C, gx, gy, gz); col.push(C.r, C.g, C.b);
  }
  const step = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const p = at(i, j, k);
    for (let a = 0; a < 3; a++) {
      const inside = V[p] < 0; if (inside === (V[p + step[a]] < 0)) continue;
      const u = step[(a + 1) % 3], v = step[(a + 2) % 3], q = [cell[p - u - v], cell[p - v], cell[p], cell[p - u]];
      if (q.includes(-1)) continue;
      if (inside) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}

// ---------------------------------------------------------------- the man
// cross-sections of the trunk: [height, half width, depth in front, depth behind]
const TRUNK = [[.80, .138, .080, .092], [.86, .168, .095, .122], [.93, .164, .100, .116], [1.00, .150, .103, .094], [1.08, .146, .110, .088], [1.18, .155, .110, .100], [1.27, .170, .116, .108],
  [1.335, .182, .108, .106], [1.385, .176, .086, .094], [1.42, .136, .066, .076], [1.452, .072, .052, .060]];
function trunk(x, y, z) {
  const y0 = TRUNK[0][0], y1 = TRUNK[TRUNK.length - 1][0], cy = clamp(y, y0, y1); let i = 1; while (i < TRUNK.length - 1 && cy > TRUNK[i][0]) i++;
  const a = TRUNK[i - 1], b = TRUNK[i], t = (cy - a[0]) / (b[0] - a[0]), w = a[1] + (b[1] - a[1]) * t, d = z > 0 ? a[2] + (b[2] - a[2]) * t : a[3] + (b[3] - a[3]) * t;
  const q = (Math.abs(x / w) ** 2.4 + Math.abs(z / d) ** 2.4) ** (1 / 2.4), r = (q - 1) * Math.min(w, d), out = Math.abs(y - cy);
  return out ? Math.hypot(Math.max(r, 0), out) + Math.min(r, 0) : r;
}
export const SHOULDER = [-.198, 1.35, -.006], WRIST_L = [.270, .84, .014];
// the whole figure but the head and hands; rightArm false leaves the arm that is posed each frame
export function manShape() {
  const legs = [-1, 1].map(s => blend([cone([s * .083, .90, -.004], [s * .098, .50, .006], .083, .056), cone([s * .098, .50, .006], [s * .110, .105, -.012], .054, .040),
    ellipsoid([s * .104, .37, -.022], [.050, .105, .052]), ellipsoid([s * .074, .865, -.052], [.086, .092, .078])], .028));
  const delt = [-1, 1].map(s => blend([ellipsoid([s * .184, 1.348, -.006], [.058, .072, .064]), cone([s * .035, 1.438, -.012], [s * .165, 1.385, -.01], .048, .044)], .03));
  const armL = blend([cone([.196, 1.352, -.006], [.246, 1.085, -.030], .052, .038), cone([.246, 1.085, -.030], [WRIST_L[0], WRIST_L[1], WRIST_L[2]], .042, .028)], .016);
  const fold = (x, y, z) => { const g = (c, w) => Math.exp(-(((y - c) / w) ** 2)); return .0013 * Math.sin(y * 120 + x * 38 + Math.sin(x * 31 + z * 27) * 2.2) * (g(1.05, .035) * .6 + g(.50, .05) * (z < .02 ? 1.3 : .7) + g(.14, .045) * 1.4 + g(1.09, .04) * (Math.abs(x) > .2 ? 1 : 0)); };
  return (x, y, z) => {
    let d = trunk(x, y, z);
    if (y < 1.02) d = smin(d, Math.min(legs[0](x, y, z), legs[1](x, y, z)), .030);
    if (y > 1.2) d = smin(d, Math.min(delt[0](x, y, z), delt[1](x, y, z)), .034);
    if (x > .12 && y > .78) d = smin(d, armL(x, y, z), .020);
    return d + fold(x, y, z);
  };
}
export function manGeo(shape, colour) { return surface(shape, [-.3, .06, -.19], [.31, 1.47, .17], .0075, colour); }
// a point on the figure's surface at a height, coming in from the side th (0 = straight in front), with the outward direction
export function onBody(shape, y, th, axis = [0, 0]) {
  const s = Math.sin(th), c = Math.cos(th); let r = .42; while (r > 0 && shape(axis[0] + s * r, y, axis[1] + c * r) > 0) r -= .004;
  let lo = r, hi = r + .004; for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; if (shape(axis[0] + s * m, y, axis[1] + c * m) > 0) hi = m; else lo = m; }
  const p = new THREE.Vector3(axis[0] + s * hi, y, axis[1] + c * hi), e = .004;
  const n = new THREE.Vector3(shape(p.x + e, y, p.z) - shape(p.x - e, y, p.z), shape(p.x, y + e, p.z) - shape(p.x, y - e, p.z), shape(p.x, y, p.z + e) - shape(p.x, y, p.z - e)).normalize();
  return {p, n};
}
// a sleeve segment one metre long along y (-0.5 at the start), to be stretched between two joints: radius by fraction, with creases near both ends
export function sleeve(r0, rm, r1, creases = 1) {
  const pts = [new THREE.Vector2(.001, -.5)];
  for (let i = 0; i <= 40; i++) { const t = i / 40, r = (t < .35 ? r0 + (rm - r0) * (t / .35) : rm + (r1 - rm) * ((t - .35) / .65)) + creases * .0024 * Math.sin(t * 46) * (Math.exp(-(((t - .06) / .09) ** 2)) + Math.exp(-(((t - .93) / .09) ** 2))); pts.push(new THREE.Vector2(r, t - .5)); }
  pts.push(new THREE.Vector2(.001, .5));
  return new THREE.LatheGeometry(pts, 28);
}
// the elbow between a shoulder and a hand: upper arm l1, forearm l2, bent towards the pole
export function elbow(S, H, l1, l2, pole, out = new THREE.Vector3()) {
  const d = new THREE.Vector3().subVectors(H, S), L = clamp(d.length(), Math.abs(l1 - l2) + .001, l1 + l2 - .001); d.normalize();
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return out.copy(S).addScaledVector(d, a).addScaledVector(p, h);
}

// ---------------------------------------------------------------- hands
// Wrist at the origin, fingers running along +z and bending towards -y, the back of the hand +y, the thumb on the -x side (mirror: +x).
// bend: the angle of each finger's three bones from the line of the hand; glove: seams, knuckle holes and a wrist strap
const HANDS = {};
export function handGeo({bend = [.25, .55, .75], thumb = [[-.047, -.014, .052], [-.058, -.022, .082]], mirror = false, glove = true} = {}) {
  const id = JSON.stringify([bend, thumb, mirror, glove]); if (HANDS[id]) return HANDS[id];
  const X = [-.0275, -.0092, .0094, .0272], LEN = [[.036, .025, .022], [.040, .028, .023], [.038, .027, .022], [.030, .021, .020]], R = [[.0105, .0098, .0088, .0078], [.0108, .0100, .0090, .0080], [.0105, .0097, .0088, .0078], [.0094, .0087, .0079, .0071]];
  const joints = [], fingers = X.map((x, f) => { let p = [x, 0, .083 - Math.abs(f - 1.3) * .004]; const parts = [];
    LEN[f].forEach((l, i) => { const a = bend[i] * (1 + f * .04), q = [p[0] + x * .04, p[1] - Math.sin(a) * l, p[2] + Math.cos(a) * l]; parts.push(cone(p, q, R[f][i], R[f][i + 1])); joints.push([p, R[f][i]]); p = q; });
    return blend(parts, .0035); });
  const palm = blend([...X.map((x, f) => cone([x * .55, 0, .006], [x, .001, .083 - Math.abs(f - 1.3) * .004], .0165, .0112)), ellipsoid([0, -.005, .038], [.037, .0155, .042]), ellipsoid([-.020, -.008, .030], [.020, .015, .028])], .012);
  const A = [-.024, -.008, .022], th = blend([cone(A, thumb[0], .0175, .0118), cone(thumb[0], thumb[1], .0112, .0086)], .004);
  const wrist = cone([0, 0, -.028], [0, 0, .012], .029, .0285);
  const shape = (x, y, z) => { if (mirror) x = -x; let d = smin(palm(x, y, z), wrist(x, y, z), .014); let f = 1e9; for (const g of fingers) f = Math.min(f, g(x, y, z)); return smin(smin(d, f, .006), th(x, y, z), .009); };
  const colour = (x, y, z, C, gx, gy) => { if (mirror) x = -x;
    let k = 1 + .05 * Math.sin(x * 900 + z * 500) * Math.sin(y * 700 - z * 300);   // grain
    for (const [p, r] of joints) { const d = Math.hypot(x - p[0], z - p[2]); if (d < r * 1.5 && Math.abs(y - p[1]) < r * 2 && Math.abs(z - p[2]) < .0022) k *= .72; }   // the creases at the joints
    if (glove) {
      if (gy > .2 && z > .066 && z < .1) for (const fx of X) if (Math.hypot(x - fx, z - .079) < .0058) k *= .34;   // knuckle holes
      if (gy > .5 && z > .012 && z < .062) for (const sx of [-.018, 0, .018]) if (Math.abs(x - sx * (.6 + z * 6)) < .0017) k *= .62;   // the three seams on the back
      if (z < -.006 && z > -.017) k *= .55;   // wrist strap
    } else if (z > .1 && gy > .55) k *= 1.08;
    C.setRGB(k, k, k); };
  const s = mirror ? -1 : 1;
  return HANDS[id] = surface(shape, [s > 0 ? -.085 : -.056, -.075, -.062], [s > 0 ? .056 : .085, .04, .18], .0026, colour);
}
// two hands closed round a steering wheel of radius R (in the wheel's own frame: its plane is x-y, the driver on the -z side), with forearms and upper arms
export function gripHands(R, {glove, sleeveMat, cuffMat, bare = false, rim = .016}) {
  const g = new THREE.Group(), up = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  const add = (geo, m, par = g) => { const o = new THREE.Mesh(geo, m); o.castShadow = false; par.add(o); return o; };
  const limb = (a, b, geo, m) => { const d = b.clone().sub(a), o = add(geo, m); o.position.copy(a).add(b).multiplyScalar(.5); o.scale.y = d.length(); o.quaternion.setFromUnitVectors(up, d.normalize()); return o; };
  const fore = sleeve(.043, .041, .030), upper = sleeve(.056, .052, .043);
  for (const s of [-1, 1]) {
    const th = s > 0 ? .3 : Math.PI - .3, out = new THREE.Vector3(Math.cos(th), Math.sin(th), 0), P = out.clone().multiplyScalar(R);
    const geo = handGeo({bend: [1.05, 2.2, 3.15], thumb: [[-.040, -.030, .052], [-.031, -.050, .068]], mirror: s < 0, glove: !bare});
    const hand = add(geo, glove), X = new THREE.Vector3().crossVectors(out, Z);
    hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, out, Z));
    hand.position.copy(P).addScaledVector(out, .012 + rim).addScaledVector(Z, -.082);
    const wrist = hand.position.clone().addScaledVector(Z, -.012), el = new THREE.Vector3(s * (R + .12), -.19, -.27), sh = new THREE.Vector3(s * (R + .07), -.04, -.55);
    limb(el, wrist, fore, sleeveMat);
    if (cuffMat) limb(wrist.clone().lerp(el, .12), wrist.clone().lerp(el, .17), new THREE.CylinderGeometry(.0338, .0338, 1, 24, 1, true), cuffMat);
    add(new THREE.SphereGeometry(.043, 20, 14), sleeveMat).position.copy(el);
    limb(sh, el, upper, sleeveMat);
  }
  return g;
}
