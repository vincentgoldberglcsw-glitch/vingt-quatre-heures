// iguana-geometry.js — Phase 1: continuous iguana geometry (Three.js r165)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = t => t * t * (3 - 2 * t);
const gauss = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const spow = (v, e) => Math.sign(v) * Math.abs(v) ** e;

export const IGUANA_REGIONS = { BODY: 0, CREST: 1, FL: 2, FR: 3, HL: 4, HR: 5 };

function sampleKeys(keys, s) {
  if (s <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], t = smooth((s - a[0]) / (b[0] - a[0]));
    return a.slice(1).map((v, j) => v + (b[j + 1] - v) * t);
  }
  return keys[keys.length - 1].slice(1);
}

const BASE_SPINE = [[0.80,0.125,0],[0.70,0.13,0],[0.62,0.125,0],[0.50,0.12,0],[0.30,0.12,0],[0.12,0.11,0],
  [-0.10,0.085,0.02],[-0.35,0.05,0.06],[-0.60,0.03,0.04],[-0.85,0.02,-0.04],[-1.0,0.015,-0.1]];

// profile keys: [s, halfWidth, halfHeight, superellipse exponent]
export const IGUANA_VARIANTS = {
  terrestrial: {
    spine: BASE_SPINE,
    profile: [[0,.004,.004,2],[.012,.02,.017,2.1],[.04,.032,.03,2.2],[.075,.045,.042,2.2],[.10,.052,.048,2.1],
      [.13,.042,.046,2],[.18,.06,.06,2.1],[.26,.082,.068,2.2],[.33,.068,.058,2.1],[.39,.042,.042,2],
      [.6,.022,.024,2],[.85,.009,.01,2],[1,.0015,.0015,2]],
    crest: { h: 0.032, count: 62, s0: 0.1, s1: 0.8, env: [[.1,0],[.16,1],[.2,1],[.35,.55],[.6,.25],[.8,0]] },
    dewlap: 0.07, jowl: 0.012, brow: 0.006, limbScale: 1, toeLen: 1,
  },
  marine: {
    spine: BASE_SPINE.map(([x, y, z], i) => [x, y * 0.92, z * (i > 5 ? 1.6 : 1)]),
    profile: [[0,.006,.006,2],[.01,.032,.026,2.3],[.035,.045,.038,2.4],[.07,.056,.046,2.3],[.10,.058,.05,2.2],
      [.13,.05,.05,2.1],[.18,.07,.065,2.2],[.26,.095,.072,2.3],[.33,.075,.062,2.2],[.39,.04,.05,2],
      [.6,.018,.04,1.9],[.85,.008,.02,2],[1,.002,.003,2]],
    crest: { h: 0.018, count: 80, s0: 0.08, s1: 0.9, env: [[.08,0],[.13,1],[.3,.9],[.5,.8],[.75,.5],[.9,0]] },
    dewlap: 0.008, jowl: 0.006, brow: 0.01, limbScale: 1.1, toeLen: 1.25,
  },
};

function bodyFrame(curve, v, s) {
  const C = curve.getPointAt(s), T = curve.getTangentAt(s);
  const side = T.clone().cross(Y).normalize(), up = side.clone().cross(T).normalize();
  const [w, h, n] = sampleKeys(v.profile, s);
  return { C, T, side, up, w, h, n };
}

function loft(rings, poles, alongs, region) {
  const n = rings[0].length, pos = [], al = [], idx = [];
  rings.forEach((r, i) => r.forEach(p => { pos.push(p.x, p.y, p.z); al.push(alongs[i]); }));
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = (i + 1) * n + j, c = i * n + (j + 1) % n, d = (i + 1) * n + (j + 1) % n;
    idx.push(a, b, c, b, d, c);
  }
  const cap = (p, ri, flip, av) => {
    const k = pos.length / 3; pos.push(p.x, p.y, p.z); al.push(av);
    for (let j = 0; j < n; j++) { const a = ri * n + j, c = ri * n + (j + 1) % n; flip ? idx.push(k, c, a) : idx.push(k, a, c); }
  };
  cap(poles[0], 0, false, alongs[0]); cap(poles[1], rings.length - 1, true, alongs[alongs.length - 1]);
  const g = new THREE.BufferGeometry(), count = pos.length / 3;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(al, 1));
  g.setAttribute('region', new THREE.Float32BufferAttribute(new Float32Array(count).fill(region), 1));
  g.setIndex(idx);
  return g;
}

function bodyPoint(v, s, th, f) {
  const c = Math.cos(th), sn = Math.sin(th), e = 2 / f.n;
  let x = f.w * spow(c, e), y = f.h * spow(sn, e);
  const head = 1 - smooth(clamp((s - 0.07) / 0.04));
  if (y < 0) y *= 1 - 0.15 * (1 - head);                                   // flattened belly
  const groove = 1 - 0.1 * head * gauss(sn, -0.2, 0.1) * smooth(clamp(s / 0.02)); // mouth line
  x *= groove; y *= groove;
  x += Math.sign(c) * Math.abs(c) * (v.brow * gauss(s, 0.055, 0.018) * gauss(sn, 0.5, 0.2)
     + v.jowl * gauss(s, 0.095, 0.02) * gauss(sn, -0.25, 0.35));           // brow ridge, subtympanic jowl
  const dm = gauss(s, 0.115, 0.035) * Math.max(0, -sn) ** 4;              // dewlap fold
  y -= v.dewlap * dm; x *= 1 - 0.6 * gauss(s, 0.115, 0.035) * Math.max(0, -sn) ** 2 * clamp(v.dewlap * 15);
  return f.C.clone().addScaledVector(f.side, x).addScaledVector(f.up, y);
}

function buildBody(curve, v, d) {
  const rings = [], al = [];
  for (let i = 0; i <= d.body; i++) {
    const s = i / d.body, f = bodyFrame(curve, v, s), ring = [];
    for (let j = 0; j < d.radial; j++) ring.push(bodyPoint(v, s, (j / d.radial) * Math.PI * 2, f));
    rings.push(ring); al.push(s);
  }
  const f0 = bodyFrame(curve, v, 0), f1 = bodyFrame(curve, v, 1);
  return loft(rings, [f0.C.clone().addScaledVector(f0.T, -0.004), f1.C.clone().addScaledVector(f1.T, 0.002)], al, 0);
}

function buildCrest(curve, v, d) {
  const { h: H, count, s0, s1, env } = v.crest, M = Math.round((s1 - s0) * count * d.crestRes);
  const rings = [], al = [];
  for (let i = 0; i <= M; i++) {
    const s = s0 + (s1 - s0) * (i / M), f = bodyFrame(curve, v, s);
    const fr = (s * count) % 1, tri = 1 - Math.abs(2 * fr - 1);
    const ht = H * sampleKeys(env, s)[0] * (0.15 + 0.85 * tri ** 1.5), tb = 0.0015 + 0.12 * ht;
    const base = f.C.clone().addScaledVector(f.up, f.h * 0.88);
    rings.push([
      base.clone().addScaledVector(f.side, tb),
      base.clone().addScaledVector(f.up, f.h * 0.12 + ht).addScaledVector(f.T, ht * 0.35),
      base.clone().addScaledVector(f.side, -tb),
      f.C.clone().addScaledVector(f.up, f.h * 0.7),
    ]);
    al.push(s);
  }
  const ctr = r => r.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / r.length);
  return loft(rings, [ctr(rings[0]), ctr(rings[M])], al, 1);
}

function tube(curve, radiusKeys, segs, radial, region, flat = 1) {
  const rings = [], al = [];
  let up = null;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, C = curve.getPointAt(u), T = curve.getTangentAt(u);
    if (!up) up = T.clone().cross(Math.abs(T.y) > 0.95 ? X : Y).normalize().cross(T).normalize();
    else up.addScaledVector(T, -up.dot(T)).normalize();                     // parallel transport
    const side = T.clone().cross(up), r = sampleKeys(radiusKeys, u)[0], ring = [];
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      ring.push(C.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r * flat));
    }
    rings.push(ring); al.push(u);
  }
  const r0 = sampleKeys(radiusKeys, 0)[0], r1 = sampleKeys(radiusKeys, 1)[0];
  return loft(rings, [curve.getPointAt(0).addScaledVector(curve.getTangentAt(0), -r0 * 0.6),
    curve.getPointAt(1).addScaledVector(curve.getTangentAt(1), r1 * 0.6)], al, region);
}

// limb control: [alongOffset, widthMul, lateralAdd, y, yIsAbsolute]
const LIMBS = {
  front: { s: 0.18, pts: [[0,.4,0,-.2,0],[.015,1,.07,-.35,0],[-.01,1,.085,.024,1],[-.03,1,.095,.009,1]],
    r: [[0,.024],[.15,.019],[.45,.014],[.55,.015],[.85,.009],[1,.007]],
    toes: { ang: [-.3,.1,.45,.8,1.3], len: [.45,.7,.9,1,.65] } },
  hind: { s: 0.33, pts: [[0,.4,0,-.15,0],[-.035,1,.11,-.3,0],[.02,1,.13,.026,1],[.045,1,.14,.009,1]],
    r: [[0,.034],[.15,.028],[.4,.02],[.5,.017],[.85,.01],[1,.008]],
    toes: { ang: [-.1,.3,.6,.9,1.6], len: [.4,.65,.9,1.25,.7] } },
};

function limbControlPoints(curve, v, def, sign) {
  const f = bodyFrame(curve, v, def.s), k = v.limbScale;
  return def.pts.map(([a, bw, badd, yv, abs]) => {
    const p = f.C.clone().addScaledVector(f.T, a * k).addScaledVector(f.side, sign * (f.w * bw + badd * k));
    p.y = abs ? yv : f.C.y + f.h * yv;
    return p;
  });
}

function buildLimb(curve, v, def, sign, region, d) {
  const pts = limbControlPoints(curve, v, def, sign), k = v.limbScale;
  const parts = [tube(new THREE.CatmullRomCurve3(pts, false, 'centripetal'),
    def.r.map(([u, r]) => [u, r * k]), d.limb, d.limbRadial, region)];
  const f = bodyFrame(curve, v, def.s), palm = pts[pts.length - 1];
  const fwd = f.T.clone().negate().setY(0).normalize(), out = f.side.clone().multiplyScalar(sign).setY(0).normalize();
  def.toes.ang.forEach((ang, i) => {
    const dir = fwd.clone().multiplyScalar(Math.cos(ang)).addScaledVector(out, Math.sin(ang)).normalize();
    const L = 0.04 * v.toeLen * k * def.toes.len[i], p0 = palm.clone().addScaledVector(dir, 0.004);
    const p1 = p0.clone().addScaledVector(dir, L * 0.5); p1.y += 0.004;
    const p2 = p0.clone().addScaledVector(dir, L); p2.y = 0.003;
    parts.push(tube(new THREE.CatmullRomCurve3([p0, p1, p2]), [[0,.0045*k],[.6,.003*k],[1,.0008*k]], d.toe, 8, region, 0.75));
  });
  return parts;
}

const cache = new Map();
const DEFAULT_DETAIL = { body: 180, radial: 48, crestRes: 6, limb: 24, limbRadial: 16, toe: 8 };

/** Returns a shared, indexed BufferGeometry (clone before mutating). Attributes: position, normal, along, region. */
export function createIguanaGeometry(variant = 'terrestrial', detail = {}) {
  const d = { ...DEFAULT_DETAIL, ...detail }, key = variant + JSON.stringify(d);
  if (cache.has(key)) return cache.get(key);
  const v = IGUANA_VARIANTS[variant];
  if (!v) throw new Error(`Unknown iguana variant: ${variant}`);
  const curve = new THREE.CatmullRomCurve3(v.spine.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const R = IGUANA_REGIONS;
  const parts = [buildBody(curve, v, d), buildCrest(curve, v, d),
    ...buildLimb(curve, v, LIMBS.front, 1, R.FL, d), ...buildLimb(curve, v, LIMBS.front, -1, R.FR, d),
    ...buildLimb(curve, v, LIMBS.hind, 1, R.HL, d), ...buildLimb(curve, v, LIMBS.hind, -1, R.HR, d)];
  const geo = mergeGeometries(parts, false);
  parts.forEach(p => p.dispose());
  geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
  geo.userData = { variant, skeleton: getIguanaSkeleton(variant) };
  cache.set(key, geo);
  return geo;
}

/** Bone anchor positions for later rigging (spine chain + limb chains). */
export function getIguanaSkeleton(variant = 'terrestrial') {
  const v = IGUANA_VARIANTS[variant];
  const curve = new THREE.CatmullRomCurve3(v.spine.map(p => new THREE.Vector3(...p)), false, 'centripetal');
  const spineS = [0, .05, .1, .14, .18, .26, .33, .4, .5, .6, .7, .8, .9, 1];
  const spine = spineS.map((s, i) => ({ name: `spine${i}`, s, position: curve.getPointAt(s) }));
  const jf = bodyFrame(curve, v, 0.09);
  const jaw = { name: 'jaw', position: jf.C.clone().addScaledVector(jf.up, -jf.h * 0.2) };
  const names = ['root', 'upper', 'lower', 'foot'];
  const limb = (def, sign) => limbControlPoints(curve, v, def, sign).map((p, i) => ({ name: names[i], position: p }));
  return { spine, jaw, limbs: { FL: limb(LIMBS.front, 1), FR: limb(LIMBS.front, -1), HL: limb(LIMBS.hind, 1), HR: limb(LIMBS.hind, -1) } };
}

export function disposeIguanaGeometryCache() { cache.forEach(g => g.dispose()); cache.clear(); }
