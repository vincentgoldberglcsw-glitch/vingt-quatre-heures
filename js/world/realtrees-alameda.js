// Three real trees from the owner's photos (2026-12-14), for the Alameda and Richmond streets:
//   yucca   - a giant yucca by a driveway: a swollen, rooted base, several leaning trunks, bare limbs each ending in a spiky rosette
//   cypress - an old Monterey cypress: one tall pale trunk that forks high up, flat tiers of dark foliage
//   redwood - a huge many-stemmed conifer in a park: five great trunks curving up from one furrowed base, on bare mulch
// Each is built once, in metres, standing on y = 0, and drawn as instances.
import * as THREE from 'three';
import {plantFoliage} from './lemans-foliage.js';
import {mergeGeometries, mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

// its own seeded numbers, so nothing else in the world moves
let seed = 1;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const rr = (a, b) => a + rnd() * (b - a);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function tex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// furrowed bark (up and down), or ringed with old leaf scars (the yucca)
const barkTex = (base, dark, light, rings) => tex(128, 256, g => {
  g.fillStyle = base; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = rnd() < .55 ? dark : light;
    const x = rnd() * 128, y = rnd() * 256;
    if (rings) g.fillRect(x, y, rr(6, 26), rr(1, 3)); else g.fillRect(x, y, rr(1, 4), rr(14, 70));
  }
  // Irregular recessed fissures and lighter edges, independent of the placement RNG.
  if(!rings){for(let i=0;i<27;i++){const x=(i*43.71)%128,phase=i*2.399;g.beginPath();g.moveTo(x,-4);
    for(let y=0;y<=264;y+=8)g.lineTo(x+2.2*Math.sin(y*.033+phase)+1.2*Math.sin(y*.121+phase),y);
    g.strokeStyle='rgba(24,18,12,.28)';g.lineWidth=1.6;g.stroke();g.save();g.translate(1.4,0);g.strokeStyle='rgba(227,216,188,.15)';g.lineWidth=.6;g.stroke();g.restore();}}
}, true);
// a spray of small needles, white-ish so the vertex colour sets the green
const sprayTex = () => tex(128, 128, g => {
  g.lineCap = 'round';
  for (let i = 0; i < 230; i++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 52, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d * .8, t = a + rr(-.9, .9), l = rr(6, 13), v = rr(150, 255) | 0;
    g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = rr(2, 3.6);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke();
  }
});

// a tapering, slightly fluted limb along a curve through pts; r0 at the foot, r1 at the tip
function limb(pts, r0, r1, {sides = 9, segs = 14, flute = .08, flare = 0} = {}) {
  const c = new THREE.CatmullRomCurve3(pts), F = c.computeFrenetFrames(segs, false), L = c.getLength(), pos = [], uv = [], idx = [], ph = rnd() * 6;
  const P = V(0, 0, 0), reps = Math.max(1, Math.round(r0 * 5));
  for (let i = 0; i <= segs; i++) {
    const u = i / segs; c.getPointAt(u, P);
    const r = r0 + (r1 - r0) * u + flare * Math.max(0, 1 - u * 5) ** 2;
    for (let j = 0; j <= sides; j++) {
      const a = j / sides * Math.PI * 2, k = r * (1 + flute * Math.sin(a * 5 + ph + u * 2) + flute * .6 * Math.sin(a * 9 - u * 5));
      const n = F.normals[i], b = F.binormals[i], ca = Math.cos(a) * k, sa = Math.sin(a) * k;
      pos.push(P.x + n.x * ca + b.x * sa, P.y + n.y * ca + b.y * sa, P.z + n.z * ca + b.z * sa);
      uv.push(j / sides * reps, u * L / 2.4);
    }
  }
  const w = sides + 1;
  for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) { const a = i * w + j; idx.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// roots spreading out over the ground from the foot of a trunk
const roots = (n, reach, r, high) => Array.from({length: n}, (_, i) => {
  const a = i / n * 6.283 + rr(-.3, .3), l = reach * rr(.7, 1.15), x = Math.cos(a), z = Math.sin(a);
  return limb([V(x * r * .3, high, z * r * .3), V(x * l * .55, high * .28, z * l * .55), V(x * l, -.12, z * l)], r * rr(.3, .42), .05, {sides: 7, segs: 7});
});

// a clump of foliage: small cards filling a flattened ellipsoid, lit as one soft mass
function clump(out, c, rx, ry, rz, n, size, hue) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, y = rr(-1, 1), k = Math.sqrt(1 - y * y * .8) * rr(.3, 1);
    const p = V(c.x + Math.cos(a) * k * rx, c.y + y * ry, c.z + Math.sin(a) * k * rz);
    const g = new THREE.PlaneGeometry(1, 1), s = size * rr(.75, 1.25);
    q.setFromEuler(e.set(-Math.PI / 2 + rr(-.9, .9), rnd() * 6.283, rr(-.5, .5), 'YXZ'));
    g.applyMatrix4(m.compose(p, q, V(s, s, 1)));
    const nrm = V((p.x - c.x) / rx, (p.y - c.y) / ry + .7, (p.z - c.z) / rz).normalize();
    col.setHSL(hue[0] + rr(-.02, .02), hue[1], hue[2] * (.75 + (y + 1) * .28) + rr(-.025, .025), THREE.SRGBColorSpace);
    const N = g.attributes.normal, C = new Float32Array(N.count * 3);
    for (let k2 = 0; k2 < N.count; k2++) { N.setXYZ(k2, nrm.x, nrm.y, nrm.z); col.toArray(C, k2 * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    out.push(g);
  }
}

// a yucca head: sword leaves bursting out from one point, the old ones hanging brown underneath
function rosette(out, at, size) {
  const col = new THREE.Color(), up = V(0, 1, 0);
  for (let i = 0; i < 110; i++) {
    const dead = i >= 94, a = rnd() * 6.283, el = dead ? rr(-1.45, -.8) : Math.asin(rr(-.35, 1));
    const d = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
    const side = V(0, 0, 0).crossVectors(d, up).normalize(); if (!side.lengthSq()) side.set(1, 0, 0);
    const L = size * rr(.72, 1.13) * (dead ? .82 : 1), w = .045 * size;
    const p1 = at.clone().addScaledVector(d, L * .55), p2 = at.clone().addScaledVector(d, L); p2.y -= L * (dead ? .17 : .22 * (1 - Math.max(0, d.y)));
    const P = [at.clone().addScaledVector(side, w * .5), at.clone().addScaledVector(side, -w * .5), p1.clone().addScaledVector(side, w), p1.clone().addScaledVector(side, -w), p2];
    if (dead) col.setHSL(.09, .35, rr(.3, .45)); else col.setHSL(rr(.19, .25), rr(.5, .65), rr(.26, .46) + (d.y > .5 ? .06 : 0));
    const pos = [], C = [];
    for (const k of [0, 1, 3, 0, 3, 2, 2, 3, 4]) { pos.push(P[k].x, P[k].y, P[k].z); const s = k < 2 ? .6 : k === 4 ? 1.25 : 1; C.push(col.r * s, col.g * s, col.b * s); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
    out.push(g);
  }
}

// bare ground under the tree, ragged at the edge
function mulch(r, color) {
  const g = new THREE.CircleGeometry(r, 40), p = g.attributes.position;
  for (let i = 1; i < p.count; i++) { const k = 1 + rr(-.12, .12); p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
  g.rotateX(-Math.PI / 2); g.translate(0, .045, 0);
  return [g, new THREE.MeshStandardMaterial({color, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})];
}

const std = o => new THREE.MeshStandardMaterial(Object.assign({roughness: 1}, o));
const leafMat = map => std({map, alphaTest: .4, side: THREE.DoubleSide, vertexColors: true, emissive: 0x0c140a});

export function buildRealTrees() {
  seed = 20261214;
  const spray = sprayTex();

  // ---- the yucca (about 9 m)
  const yw = [], yl = [];
  yw.push(limb([V(0, -.3, 0), V(0, .5, 0), V(.05, 1.3, 0)], 1.02, .53, {sides: 12, segs: 8, flute: .14, flare: .63}), ...roots(9, 2.3, .95, .55));
  const stem = (pts, r0, r1, head) => { const P = pts.map(p => V(...p)); yw.push(limb(P, r0, r1, {flute: .05})); if (head) rosette(yl, P[P.length - 1], head); };
  stem([[-.3, .6, 0], [-.8, 2.4, .1], [-.9, 4.4, 0], [-1.3, 6, .2]], .48, .2);
  stem([[.3, .6, 0], [.9, 2.2, -.1], [1.7, 3.8, 0], [2.3, 5.4, -.2]], .4, .18);
  stem([[0, .9, -.2], [.1, 3, -.5], [-.2, 5.4, -.4], [.2, 7.4, -.6]], .3, .12, 1.15);
  stem([[-.9, 4.2, 0], [-2, 5.2, .3], [-2.6, 6.6, .4]], .2, .09, 1.2);
  stem([[-1.3, 6, .2], [-1.6, 7.2, .1], [-1.4, 8.4, .2]], .19, .09, 1.1);
  stem([[-1.3, 6, .2], [-.5, 6.9, .7], [-.4, 7.7, 1]], .13, .08, 1);
  stem([[2.3, 5.4, -.2], [2.2, 6.8, -.5], [2.6, 8, -.4]], .17, .09, 1.15);
  stem([[2.3, 5.4, -.2], [3.1, 6.2, .2], [3.5, 7, .4]], .13, .08, 1);
  stem([[1.7, 3.8, 0], [1.1, 5, .7], [1.3, 6.3, 1]], .15, .08, .95);
  stem([[-.9, 3.4, 0], [-2, 3.9, -.4], [-2.9, 5, -.6]], .16, .08, 1.05);
  stem([[1.6, 3.6, 0], [2.9, 4.2, -.1], [3.2, 4.4, -.1]], .2, .17);   // a sawn-off limb

  // ---- the Monterey cypress (about 24 m)
  const cw = [], cl = [];
  cw.push(limb([V(0, -.4, 0), V(.1, 4, 0), V(.35, 8.5, .1), V(.2, 12.5, 0)], .92, .6, {sides: 12, flare: .45}), ...roots(6, 2.2, .9, .5));
  const bough = (pts, r0) => { const P = pts.map(p => V(...p)); cw.push(limb(P, r0, .07, {sides: 7})); return P[P.length - 1]; };
  bough([[.2, 12, 0], [-.3, 16, .1], [-.1, 20, -.2], [-.5, 23, 0]], .52);
  bough([[.2, 11.5, 0], [1.3, 14.5, .3], [1.7, 18, .2], [2.6, 21, .5]], .36);
  bough([[.3, 9, .1], [-1.8, 11.2, .4], [-4, 11.8, .6], [-6.4, 11, .8]], .24);   // the long low bare arm
  const pads = [[-.5, 23.6, 0, 3.6], [2.4, 22, .6, 3.2], [-3.6, 21.2, .4, 3.4], [.8, 20.4, -2.6, 3], [4.8, 19, -.2, 3.1], [-1.4, 18.8, 2.6, 3.2], [-5.4, 18, -.8, 3],
    [2.6, 17, 2.4, 2.8], [-2.2, 16.4, -2.8, 2.7], [5.4, 15.4, 1, 2.6], [-6, 14.8, 1, 2.4], [3, 14, -2.2, 2.3], [-3.6, 13.4, 1.8, 2.1], [-7, 11.4, .9, 1.5], [1.4, 21.6, 1.8, 2.4]];
  for (const [x, y, z, r] of pads) {
    if (y < 23 && r > 2) { const fy = Math.max(10.5, y - rr(2.5, 4)); bough([[.2, fy, 0], [x * .45, fy + (y - fy) * .65, z * .45], [x * .9, y - .2, z * .9]], .17); }
    clump(cl, V(x, y, z), r * 1.08, r * .27, r * .95, Math.round(r * 34), 1.25, [.27, .38, .29]);
  }

  // ---- the many-stemmed redwood (about 19 m)
  const rw = [], rl = [];
  rw.push(limb([V(0, -.4, 0), V(0, 1, 0), V(0, 2.2, 0)], 1.83, 1.13, {sides: 18, segs: 8, flute: .20, flare: .76}), ...roots(10, 3.6, 1.7, .9));
  const trunk = (pts, r0, r1) => { const P = pts.map(p => V(...p)); rw.push(limb(P, r0, r1, {sides: 11, segs: 18, flute: .11})); };
  trunk([[-.9, .8, .2], [-2.9, 3.4, .6], [-3.5, 7.5, .7], [-3.3, 11.5, .4], [-4.2, 15.5, .6]], .78, .14);
  trunk([[-.4, 1, -.5], [-.9, 4, -1.3], [-1, 9, -1.4], [-.6, 14, -1.6], [-.9, 17.5, -1.5]], .82, .14);
  trunk([[.3, 1, .3], [.5, 5, .8], [.3, 10, .9], [.7, 14.5, .7], [.4, 19, .8]], .72, .12);
  trunk([[.9, .9, -.2], [2.2, 3.2, -.5], [2.5, 7, -.4], [2.9, 11, -.8], [3.2, 16, -.7]], .74, .14);
  trunk([[1.2, .8, .2], [3.6, 2.8, .9], [4.6, 6, 1.2], [5.2, 10, 1], [6.4, 13.5, 1.4]], .62, .12);
  trunk([[-2.9, 3.8, .6], [-1, 6.5, 1.8], [1.4, 8.2, 2.4], [3.8, 9, 3]], .26, .06);   // the limb that crosses in front
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, y = 10.0 + i / 26 * 9.5 + rr(-.8, .8), d = (1 - (i / 26) * .6) * rr(3.4, 6.6), x = Math.cos(a) * d, z = Math.sin(a) * d, r = rr(2, 3.2);
    if (i % 2 === 0) rw.push(limb([V(x * .25, y - 1.6, z * .25), V(x * .65, y - .2, z * .65), V(x, y - .4, z)], .18, .04, {sides: 6, segs: 8}));
    clump(rl, V(x, y, z), r * .93, r * .42, r * .93, Math.round(r * 30), 1.3, [.3, .36, .25]);
  }
  clump(rl, V(0, 19.4, 0), 2.4, 1.6, 2.4, 80, 1.2, [.3, .36, .27]);

  // ---- the pollarded sycamore (London plane) of the arched streets, about 12 m: a thick pale knobbed trunk, heavy limbs, winter twigs, a few brown leaves. +x leans over the road
  const pw = [], pl = [];
  const knob = (at, r) => { const g = new THREE.SphereGeometry(r, 8, 6); g.scale(1, rr(.8, 1.15), 1); g.translate(at.x, at.y, at.z); g.deleteAttribute('uv'); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2).map(() => rnd() * .4), 2)); pw.push(g); };
  const arm = (pts, r0, r1, depth) => {
    const P = pts.map(p => p.isVector3 ? p : V(...p)); pw.push(limb(P, r0, r1, {sides: depth ? 5 : 8, segs: depth ? 6 : 12, flute: .1}));
    const end = P[P.length - 1], dir = end.clone().sub(P[P.length - 2]).normalize();
    knob(end, r1 * 1.5);
    if (depth === 2) { clump(pl, end, .9, .6, .9, 5, .5, [.085, .66, .42]); return; }
    for (let i = 0; i < 4; i++) {
      const from = i < 3 ? end : P[P.length - 2], L = rr(1.2, 2.5) * (depth ? .7 : 1);
      const d = dir.clone().add(V(rr(-.9, .9), rr(-.1, .9), rr(-.9, .9))).normalize(), m = from.clone().addScaledVector(d, L * .5).add(V(rr(-.25, .25), 0, rr(-.25, .25))), e = from.clone().addScaledVector(d, L); e.y += L * .18;
      arm([from, m, e], r1 * (depth ? .7 : .75), depth ? .022 : .065, depth + 1);
    }
  };
  pw.push(limb([V(0, -.3, 0), V(.05, 1.3, 0), V(.1, 2.9, 0)], .5, .42, {sides: 12, flare: .25, flute: .11}));
  knob(V(.1, 2.9, 0), .56); knob(V(-.2, 1.9, .2), .26);
  arm([[.1, 2.7, 0], [1.3, 4.4, .2], [2.7, 6.2, .3], [4.6, 7.2, .2]], .3, .13, 0);
  arm([[.1, 2.8, 0], [.6, 5, -.8], [1.9, 7.4, -1.7], [3.2, 9.2, -2]], .28, .11, 0);
  arm([[.1, 2.8, 0], [-.5, 5, .7], [-.3, 7.6, 1.6], [.6, 10, 2]], .27, .11, 0);
  arm([[.1, 2.7, 0], [-1.3, 4.6, -.4], [-2.4, 6.4, -.9], [-2.9, 8.4, -1]], .25, .1, 0);

  // ---- the sweetgum in its autumn colours, about 13 m: a straight furrowed trunk and a tall oval of star leaves
  const gw = [];
  gw.push(limb([V(0, -.3, 0), V(.05, 3, 0), V(-.05, 7, .05), V(0, 11.5, 0)], .3, .07, {flare: .18}));
  const star = tex(128, 128, g => {
    for (let i = 0; i < 26; i++) {
      const x = rr(20, 108), y = rr(20, 108), r = rr(11, 19), t = rnd() * 6, v = rr(175, 255) | 0;
      g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = t + k * Math.PI / 5, q = k % 2 ? r * .42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
      g.fill();
    }
  });
  const crowns = [[], [], []], HUE = [[.01, .82, .45], [.07, .92, .5], [.13, .9, .5]];
  for (let i = 0; i < 20; i++) {
    const u = i / 20, a = i * 2.4, y = 3.8 + u * 8, d = Math.sin(.35 + u * 2.6) * rr(1.6, 3), x = Math.cos(a) * d, z = Math.sin(a) * d, r = rr(1.1, 1.7) * (1 - u * .25), at = rnd();
    gw.push(limb([V(0, y - 1.2, 0), V(x * .5, y - .4, z * .5), V(x, y, z)], .09, .02, {sides: 5, segs: 5}));
    crowns.forEach((out, k) => clump(out, V(x, y, z), r, r * .75, r, Math.round(r * 30), .85, HUE[at < .7 ? k : (k + 1) % 3]));
  }
  crowns.forEach(out => clump(out, V(0, 12.2, 0), 1.1, 1.2, 1.1, 34, .8, HUE[0]));

  // ---- the old park tree, about 15 m: a huge knotted grey trunk, a great limb reaching out low, and dark foliage hanging in curtains
  const ow = [], ol = [];
  ow.push(limb([V(0, -.4, 0), V(-.1, 1.5, 0), V(.1, 3, 0), V(0, 4.4, 0)], 1.25, .95, {sides: 18, flute: .2, flare: .6}), ...roots(8, 2.8, 1.2, .7));
  for (const [x, y, z, r] of [[.9, 3.3, .5, .55], [-.95, 2, .3, .48], [.3, 1.4, 1.05, .42], [-.4, 4, -.75, .55], [.7, 4.4, -.4, .5], [-.8, .9, -.8, .5]]) {
    const g = new THREE.IcosahedronGeometry(r, 2); g.scale(1, rr(.8, 1.4), 1); g.translate(x, y, z); ow.push(g.index ? g : mergeVertices(g));
  }
  const big = (pts, r0, r1) => ow.push(limb(pts.map(p => V(...p)), r0, r1, {sides: 12, flute: .15}));
  big([[0, 3.6, 0], [-1.6, 6, .3], [-3.6, 7.4, .5], [-6.4, 8.2, .4]], .72, .14);
  big([[.2, 4, 0], [.6, 7, -.6], [0, 10, -.9], [.4, 13.4, -.8]], .7, .12);
  big([[.2, 3.8, 0], [1.8, 6.4, .5], [2.6, 9.4, .7], [3.8, 11.8, .6]], .56, .11);
  big([[.6, 2.5, .2], [2.4, 3, .8], [4.2, 3.3, 1], [5.8, 4.4, 1.1]], .55, .2);   // the low limb
  big([[0, 4.2, 0], [-.4, 6.6, 1.4], [-1.4, 9, 2.6], [-2, 11, 3]], .42, .09);
  for (const [x, y, z, r] of [[-6.4, 8.6, .4, 2.4], [-4, 9.6, 1.6, 2.2], [.4, 14, -.8, 2.8], [-2.2, 12.2, -1.4, 2.4], [3.8, 12.2, .6, 2.6], [5.4, 9.4, 1.6, 2.2], [1.8, 11.4, 2.4, 2.3], [-2, 11.4, 3, 2.2], [1.2, 11, -3, 2.4], [6, 5.6, 1.2, 1.3], [-3, 8.4, -2, 1.9]]) {
    clump(ol, V(x, y, z), r, r * .55, r, Math.round(r * 30), 1.25, [.26, .42, .28]);
    for (let k = 0; k < r * 4; k++) { const hx = x + rr(-r, r) * .85, hz = z + rr(-r, r) * .85; clump(ol, V(hx, y - r * .5 - rr(.2, 1.3), hz), .3, rr(.6, 1.2), .3, 6, .65, [.26, .44, .3]); }
  }

  const one = l => mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g));
  const planeBark = std({map: barkTex('#c9b79a', 'rgba(128,104,78,.5)', 'rgba(236,226,204,.6)', true)}), gumBark = std({map: barkTex('#6e6254', 'rgba(36,28,20,.55)', 'rgba(150,138,118,.45)')});
  const gum = k => ({r: .5, parts: [null, [one(gw), gumBark], [one(crowns[k]), leafMat(star)]]});
  return {
    yucca: {r: 1.5, parts: [mulch(3, 0x8a6e52), [one(yw), std({map: barkTex('#7a6a54', 'rgba(52,40,28,.6)', 'rgba(176,160,128,.45)', true)})], [one(yl), std({vertexColors: true, side: THREE.DoubleSide, roughness: .75, emissive: 0x101a06})]]},
    cypress: {r: 1.3, parts: [mulch(2.8, 0x7a624a), [one(cw), std({map: barkTex('#a39b8e', 'rgba(82,74,64,.55)', 'rgba(214,208,196,.45)')})], [one(cl), leafMat(spray)]]},
    redwood: {r: 2.4, parts: [mulch(5.2, 0x8d7356), [one(rw), std({map: barkTex('#5c4030', 'rgba(30,18,12,.65)', 'rgba(150,112,88,.4)')})], [one(rl), leafMat(spray)]]},
    plane: {r: .7, parts: [null, [one(pw), planeBark], [one(pl), leafMat(star)]]},
    gumRed: gum(0), gumOrange: gum(1), gumGold: gum(2),
    oldtree: {r: 2.2, parts: [mulch(4.2, 0x6a5240), [one(ow), std({map: barkTex('#8d8a82', 'rgba(54,50,44,.6)', 'rgba(176,172,160,.45)')})], [one(ol), leafMat(spray)]]},
  };
}

// what already stands on the ground (called before the scenery is merged): the footprint of everything small enough to be a building, a fence or a prop
export function footprints(objs) {
  const out = [], b = new THREE.Box3();
  for (const o of objs) {
    o.updateMatrixWorld(true); b.setFromObject(o);
    if (b.isEmpty() || b.max.x - b.min.x > 60 || b.max.z - b.min.z > 60 || b.max.y - b.min.y < .5) continue;
    out.push([b.min.x, b.max.x, b.min.z, b.max.z, b.min.y, b.max.y]);
  }
  return out;
}

// plant them: rows of sycamores down San Antonio and sweetgums down Central, the rest in the gaps between the houses of Alameda and Richmond
export function plantRealTrees(w) {
  const {scene, Z, NS, P, XW, off, yaw, m, OBST, boxes, generic} = w;
  const kinds = buildRealTrees(), spots = Object.fromEntries(Object.keys(kinds).map(k => [k, []])), v = V(0, 0, 0);
  const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
  const clear = (x, y, z, r) => !boxes.some(([x0, x1, z0, z1, y0, y1]) => x + r > x0 && x - r < x1 && z + r > z0 && z - r < z1 && y1 > y + .4 && y0 < y + 4);
  const Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const dropGeneric = ti => { for (const [im, n] of generic) { for (let q = 0; q < n; q++) im.setMatrixAt(ti * n + q, Z0); im.instanceMatrix.needsUpdate = true; } };
  const plant = (kind, x, y, z, ry, s) => { spots[kind].push([x, y, z, ry, s]); OBST.push({x, z, r: kinds[kind].r * .7 * s}); };

  // the two avenues take the place of the plain street trees: same spot by the kerb, and one more between where there is room
  const avenue = (a, b, pick, size = 1, gaps = 0) => {
    const found = [];
    for (let k = OBST.length - 1; k >= 0; k--) {
      const o = OBST[k]; if (o.ti === undefined) continue;
      let at = -1, best = 400; for (let j = a; j < b; j += 2) { const d = (P[j].x - o.x0) ** 2 + (P[j].z - o.z) ** 2; if (d < best) { best = d; at = j; } }
      if (at < 0) continue;
      dropGeneric(o.ti); OBST.splice(k, 1); found.push({x: o.x0, z: o.z, i: at}); o.x = 1e9;
    }
    for (const {x, z, i} of found) {
      const side = (x - P[i].x) * w.Nn[i].x + (z - P[i].z) * w.Nn[i].z > 0 ? 1 : -1;
      for (const j of [i, i + m(9)]) {
        off(j, side * (10.6 + XW[j]), 0, v);
        if (j !== i && (!clear(v.x, v.y, v.z, 1) || !w.farFromRoad(v.x, v.z, 10) || w.curved(j))) continue;
        // +x of the model turned towards the road
        if (gaps && hash(j * 3 + side, 71) < gaps) continue;
        plant(pick(j, side), v.x, v.y, v.z, Math.atan2(side * w.Nn[j].z, -side * w.Nn[j].x) + (gaps ? (hash(j, 5) - .5) * 1.6 : 0), size * (gaps ? .72 + hash(j, side) * .55 : .9 + hash(j, side) * .2));
      }
    }
  };
  avenue(Math.max(0, Z.start - m(80)), Z.central - m(25), () => 'plane');
  avenue(Z.central + m(12), Z.wind - m(20), (j, sd) => ['gumRed', 'gumOrange', 'gumGold', 'gumRed', 'gumOrange'][(Math.floor(j / 9) + (sd > 0 ? 2 : 0)) % 5]);

  // owner 2026-12-27: the wide street on the way out and the street home still had the plain early trees
  avenue(Z.wind - m(20), Z.wilma + m(8), (j, sd) => ['plane', 'gumGold', 'plane', 'gumRed', 'plane'][(Math.floor(j / 9) + (sd > 0 ? 2 : 0)) % 5], .92);
  if (Z.wt0 > 0) avenue(Z.wt0, NS, (j, sd) => ['plane', 'plane', 'gumOrange', 'plane', 'gumGold'][(Math.floor(j / 9) + (sd > 0 ? 1 : 0)) % 5], .92);

  // San Francisco (2026-12-26): real sycamores, sweetgums and cypresses in place of the cartoon street trees, unevenly spaced and sized
  if (Z.hyde > 0) { avenue(Z.b1, Z.hyde + m(20), (j, sd) => ['plane', 'gumGold', 'plane', 'gumOrange'][Math.floor(hash(j, sd) * 4)], .8, .2);
    avenue(Z.hyde + m(20), Z.marina + m(30), (j, sd) => ['plane', 'gumRed', 'plane', 'cypress', 'gumGold', 'plane'][Math.floor(hash(j, sd + 2) * 6)], .72, .25); }

  // the big ones: each kind looks for gaps of its own, well apart from one another
  const placed = [];
  const scatter = (lists, want, ranges, gap, salt, infill = false) => {
    const c = [];
    for (let i = 0; i < NS; i += 3) if (ranges(i)) for (const sd of [-1, 1]) for (const lat of [13.5, 17, 22, 29]) c.push([hash(i * sd + salt, lat), i, sd, lat]);
    c.sort((a, b) => a[0] - b[0]);
    let n = 0;
    for (const [h, i, sd, lat] of c) {
      if (n >= want) break;
      const kind = lists[n % lists.length], r = kinds[kind].r;
      off(i, sd * (lat + XW[i]), 0, v);
      if (w.curved(i) || Math.abs(i - Z.start) < m(32) || (sd > 0 && Math.abs(i - Z.shane) < m(70))) continue;
      if (placed.some(([x, z]) => (x - v.x) ** 2 + (z - v.z) ** 2 < gap * gap) || w.lotHas(v.x, v.z) || !w.farFromRoad(v.x, v.z, lat - 2) || !clear(v.x, v.y, v.z, r + .6)) continue;
      // Infill adds only to genuinely open gaps; do not remove an existing tree or occupy a solid obstacle.
      if (infill && OBST.some(o => (o.x - v.x) ** 2 + (o.z - v.z) ** 2 < (Math.max(3, o.r || 2.5) + r + 1.5) ** 2)) continue;
      if (!infill) w.treePos.forEach(([x, z], ti) => { if ((x - v.x) ** 2 + (z - v.z) ** 2 < 49) { dropGeneric(ti); for (let k = OBST.length - 1; k >= 0; k--) if (OBST[k].ti === ti) { OBST[k].x = 1e9; OBST.splice(k, 1); } } });
      placed.push([v.x, v.z]); plant(kind, v.x, v.y, v.z, h * 977 % 6.283, (infill ? .72 : .85) + hash(i, lat + salt) * (infill ? .24 : .3)); n++;
    }
  };
  if (w.extra) w.extra({plant, hash, clear, v});
  const rich = i => i > Z.rb1 + m(60) && i < Z.i80 - m(60);
  const alameda = i => !rich(i) && w.zoneArr[i] === 1 && (i < Z.tu0 - m(90) || i >= NS - m(170));
  // ARC-012: reuse branched old-tree and coloured foliage donors in empty areas.
  scatter(['oldtree', 'gumRed', 'cypress', 'gumOrange', 'yucca', 'redwood'], 32, alameda, 29, 1);
  scatter(['yucca', 'cypress', 'redwood'], 14, rich, 30, 2);
  // Small, irregularly spaced additions in verified gaps, using the same collidable tree donors.
  scatter(['oldtree', 'gumOrange', 'yucca', 'cypress', 'gumRed'], 16, alameda, 14, 37, true);
  scatter(['yucca', 'cypress', 'oldtree'], 10, rich, 16, 51, true);

  // Owner-approved 7d64dc40 foliage: bounded, deterministic garden/park-edge
  // infill only. Preserve existing street-tree knockdown and all planted donors.
  const approved={pine:[],young:[],broad:[],hedge:[]}, anchors=[];
  const mobile=typeof navigator!=='undefined'&&(/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
  const limit=mobile?18:36;
  let planted=0;
  for(let i=0;i<NS;i+=3){
    if(!alameda(i)&&!rich(i))continue;
    if(w.curved(i)||Math.abs(i-Z.start)<m(45)||Math.abs(i-Z.shane)<m(75))continue;
    for(const sd of [-1,1])anchors.push([hash(i*sd+803,sd*17),i,sd]);
  }
  anchors.sort((a,b)=>a[0]-b[0]);
  const centers=[];
  const occupied=(x,z,r)=>OBST.some(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)&&Math.hypot(o.x-x,o.z-z)<r+Math.max(.35,o.r||.5)+.7);
  for(const [h,i,sd] of anchors){
    if(planted>=limit)break;
    const base=rich(i)?24:15.8;
    off(i,sd*(base+XW[i]),0,v);
    if(centers.some(([x,z])=>Math.hypot(x-v.x,z-v.z)<28)||w.lotHas(v.x,v.z)||!w.farFromRoad(v.x,v.z,base-2))continue;
    const center=[v.x,v.z];let n=0;
    for(let j=0;j<3&&planted<limit;j++){
      const k=i+m((j-1)*(3.5+hash(i,j+3)*2.1));
      if(k<0||k>=NS||w.curved(k)||(!alameda(k)&&!rich(k)))continue;
      const kind=rich(k)?(j===0?'pine':j===1?'young':'hedge'):(j===0?'broad':'hedge');
      const scale=kind==='pine'?.53+hash(k,3)*.20:kind==='young'?.58+hash(k,4)*.24:kind==='broad'?.82+hash(k,5)*.33:.48+hash(k,6)*.26;
      const lat=base+hash(k,j+21)*4;
      off(k,sd*(lat+XW[k]),0,v);
      const radius=({pine:2.5,young:1.7,broad:2.1,hedge:1.7})[kind]*scale;
      if(!Number.isFinite(v.x+v.y+v.z)||w.lotHas(v.x,v.z)||!w.farFromRoad(v.x,v.z,Math.max(10,lat-2))||!clear(v.x,v.y,v.z,radius+.5)||occupied(v.x,v.z,radius))continue;
      const yaw=hash(k,j+43)*Math.PI*2;
      approved[kind].push([v.x,v.y,v.z,yaw,scale]);
      if(kind==='hedge'){
        // Three overlapping soft collision discs follow the actual long axis.
        for(const d of [-.85,0,.85])OBST.push({x:v.x+Math.cos(yaw)*d*scale,z:v.z-Math.sin(yaw)*d*scale,r:.68*scale,soft:1});
      }else OBST.push({x:v.x,z:v.z,r:Math.max(.32,scale*.55)});
      planted++;n++;
    }
    if(n)centers.push(center);
  }
  if(planted){const g=new THREE.Group();g.name='approved-foliage-infill';scene.add(g);const kit=plantFoliage(g,approved,{cell:150});if(typeof location!=='undefined'&&new URLSearchParams(location.search).has('qa-infill')){g.userData.infillQA={count:kit.count,limit,items:Object.entries(approved).flatMap(([kind,list])=>list.map(([x,y,z,yaw,scale])=>({kind,x,y,z,yaw,scale,clear:clear(x,y,z,({pine:2.5,young:1.7,broad:2.1,hedge:1.7})[kind]*scale+.5),roadClear:w.farFromRoad(x,z,10),lotClear:!w.lotHas(x,z),collider:OBST.some(o=>Math.hypot(o.x-x,o.z-z)<.001&&o.r>0)})))}};}

  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V(0, 1, 0), S = V(1, 1, 1);
  for (const [kind, list] of Object.entries(spots)) {
    if (!list.length) continue;
    for (const part of kinds[kind].parts) {
      if (!part) continue;
      const [geo, mat] = part, im = new THREE.InstancedMesh(geo, mat, list.length), flat = geo.type === 'CircleGeometry';
      list.forEach(([x, y, z, ry, s], k) => im.setMatrixAt(k, M.compose(v.set(x, y, z), Q.setFromAxisAngle(Y, ry), S.set(s, s, s))));
      im.castShadow = !flat; im.receiveShadow = true; scene.add(im); w.split(im);
    }
  }
  return spots;
}
