// Walking that grips the ground (owner 2026-12-27: Rafe looked as if he was skating). The step is driven by how far the figure really travels:
// a planted foot stays where it is while the body passes over it, then lifts, bends at the knee and swings through.
import * as T from 'three';
const {sin, cos, PI, min, max, abs, sqrt, acos, atan2} = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), ss = (x, a, b) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const KNEE = .5, ANKLE = .905;   // down the leg, as a share of hip height

const JN = new WeakMap(), GT = new WeakMap();   // kept off userData, which three copies as text when a figure is cloned
/** Give a one-piece leg (hip at the group's origin, sole at -h) a knee and an ankle. */
export function joint(leg, h) {
  if (JN.has(leg)) return JN.get(leg);
  leg.updateWorldMatrix(true, true); const inv = leg.matrixWorld.clone().invert(), list = [], v = new T.Vector3(), M = new T.Matrix4(); leg.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) list.push(o); });
  const hip = new T.Bone(), kn = new T.Bone(), an = new T.Bone(); kn.position.y = -h * KNEE; an.position.y = -h * (ANKLE - KNEE); leg.add(hip); hip.add(kn); kn.add(an); leg.updateWorldMatrix(true, true); const sk = new T.Skeleton([hip, kn, an]);
  for (const o of list) {
    const p = o.geometry.attributes.position, n = p.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4); M.multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i < n; i++) { const y = -v.fromBufferAttribute(p, i).applyMatrix4(M).y / h, a = ss(y, KNEE - .085, KNEE + .085), b = ss(y, ANKLE - .035, ANKLE + .035); I[i * 4 + 1] = 1; I[i * 4 + 2] = 2; W[i * 4] = 1 - a; W[i * 4 + 1] = a * (1 - b); W[i * 4 + 2] = a * b; }
    const g = new T.BufferGeometry(); g.setIndex(o.geometry.index); for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]); g.groups = o.geometry.groups; g.setAttribute('skinIndex', new T.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4));
    const s = new T.SkinnedMesh(g, o.material); s.position.copy(o.position); s.quaternion.copy(o.quaternion); s.scale.copy(o.scale); s.castShadow = o.castShadow; s.receiveShadow = o.receiveShadow; s.renderOrder = o.renderOrder; s.visible = o.visible; Object.assign(s.userData, o.userData); s.frustumCulled = false;
    for (const c of [...o.children]) s.add(c); o.parent.add(s); o.removeFromParent(); s.updateWorldMatrix(true, false); s.bind(sk, s.matrixWorld);
  }
  const j = {kn, an}; JN.set(leg, j); return j;
}
/** After root.clone(true): give the copy its own joints instead of the original's. */
export function ownJoints(src, copy) {
  const map = new Map(), walk = (a, b) => { map.set(a, b); a.children.forEach((c, i) => b.children[i] && walk(c, b.children[i])); }; walk(src, copy);
  src.traverse(o => { const c = map.get(o); if (!c) return; if (o.isSkinnedMesh) c.bind(new T.Skeleton(o.skeleton.bones.map(b => map.get(b)), o.skeleton.boneInverses), o.bindMatrix); const j = JN.get(o); if (j) JN.set(c, {kn: map.get(j.kn), an: map.get(j.an)}); });
  return copy;
}

const W = new T.Vector3(), S = new T.Vector3(), Q = new T.Quaternion(), D = new T.Vector3(), I4 = new T.Quaternion();
/** One frame of walking. node: the thing that travels. rig: {legs, knees?, ankles?, hip, bob?, side?}. Returns {ph, a, run, w}: phase, how much of a walk (0..1), how much of a run, the swing. */
export function step(node, rig, t, {turn = 1, off = 0, cad = 1} = {}) {
  let s = GT.get(node); if (!s) GT.set(node, s = {ph: off, v: 0, dx: 0, dz: 1, a: 0, run: 0}); const dt = t - (s.t ?? t); node.updateWorldMatrix(true, false); node.matrixWorld.decompose(W, Q, S); const k = S.y || 1;
  if (s.p && dt > 0) {
    D.copy(W).sub(s.p); D.y = 0; const d = D.length() / k; if (d < 1.2) { const e = min(1, dt * 9), sp = d / max(dt, .004); s.v += (min(sp, 7) - s.v) * e; if (d > .0004) { D.normalize().applyQuaternion(I4.copy(Q).invert()); s.dx += (D.x - s.dx) * e; s.dz += (D.z - s.dz) * e; } s.go = d; } else { s.go = 0; }
  } else s.go = 0;
  if (!s.p) s.p = new T.Vector3(); s.p.copy(W); s.t = t;
  const h = rig.hip, v = s.v / h, run = ss(v, 2, 3.4), S_ = h * mix(cl(.95 + .42 * v, .7, 1.65), cl(.75 + .5 * v, 1.6, 2.75), run) / cad, duty = mix(.62, .4, run), a = ss(s.v, .04, .4); s.a = a; s.run = run; s.ph = (s.ph + s.go / S_) % 1;
  const dl = Math.hypot(s.dx, s.dz) || 1, ux = s.dx / dl, uz = s.dz / dl, th = h * KNEE, sh = h * (ANKLE - KNEE), foot = h * (1 - ANKLE), drop = h * (mix(.028, .075, run) + .012 * cos(s.ph * 4 * PI + (run > .5 ? PI : 0))) * a, hy = h - drop - foot;
  rig.legs.forEach((L, n) => {
    const p = (s.ph + n * .5) % 1, half = S_ * duty / 2; let z, y = 0, heel;
    if (p < duty) { const u = p / duty; z = half * (1 - 2 * u); heel = u > .62 ? ss(u, .62, 1) * mix(.55, .7, run) : -.22 * (1 - ss(u, 0, .2)) * (1 - run); y = heel > 0 ? heel * h * .085 : 0; }   // planted: straight back at exactly the speed he travels; the heel peels up at the end
    else { const u = (p - duty) / (1 - duty), e = u - sin(u * 2 * PI) / (2 * PI) * .75; z = half * (2 * e - 1); y = h * (mix(.075, .3, run) * sin(u * PI) ** 1.3 * (1.35 - .7 * u)) + (1 - ss(u, 0, .4)) * .05 * h; heel = mix(.6, 1.05, run) * (1 - ss(u, .05, .75)) - .22 * ss(u, .7, 1) * (1 - run); }
    z *= a; y *= a; heel *= a; const fz = z * uz, fx = z * ux * turn, dy = hy - y, len = min(th + sh - .002 * h, Math.hypot(fz, dy, fx)), kn = PI - acos(cl((th * th + sh * sh - len * len) / (2 * th * sh), -1, 1)), lean = atan2(fz, dy), up = acos(cl((th * th + len * len - sh * sh) / (2 * th * len), -1, 1));
    L.rotation.set(-(lean + up), 0, atan2(fx, dy)); const K = rig.knees ? rig.knees[n] : joint(L, h).kn, A = rig.knees ? null : joint(L, h).an; K.rotation.x = kn; if (A) A.rotation.x = -(kn - lean - up) + heel;   // the sole stays level while it is down
  });
  for (const q of rig.bob ? [rig.bob] : [...rig.legs, rig.tor]) if (q) { q.userData.y0 ??= q.position.y; q.position.y = q.userData.y0 - drop; }
  s.drop = drop; s.w = sin(s.ph * 2 * PI); s.c = cos(s.ph * 2 * PI); return s;
}
/** The rest of the body going with the legs: hips dip, shoulders counter-turn, arms swing from the shoulder and give at the elbow. arms are [right, left] with a forearm in userData.f. */
export function sway(s, {tor, arms, head, free = [1, 1], lean = 1}) {
  const {a, run, c, w} = s; if (tor) { tor.rotation.y = c * .1 * a * (1 + run); tor.rotation.z = w * .025 * a; tor.rotation.x = (.03 + run * .16) * a * lean; } if (head) { head.rotation.y = -c * .07 * a; head.rotation.x = -(.02 + run * .1) * a; }
  if (arms) arms.forEach((m, n) => { if (!free[n]) return; const q = n ? -1 : 1, sw = c * q * (.42 + run * .35) * a; m.rotation.set(sw, 0, 0); if (m.userData.f) m.userData.f.rotation.set(-(.12 + run * 1.1 + max(0, -sw) * .6) * a, 0, 0); });
}
