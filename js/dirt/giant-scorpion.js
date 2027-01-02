// Dylan's Off Road Track: the colossal scorpion of the owner's storyboards. It stands on a heap of sandstone on the rim of the monster pit,
// one pincer out over the hole, with its tail arched forward above the racing line. (Owner 2027-01-01: "scorpion above the pit".)
// Model space: +z is the head, y = 0 the top of the rock heap, one unit = S metres.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {HALF, PIT, noise} from './track.js';
import {boulder, rockMaterial} from './rocks.js';

const V3 = T.Vector3, TAU = Math.PI * 2, S = 3.9, RISE = 7.5, HEAP = 14.5;
export const SCORPION = {x: -12, z: 11, r: HEAP + 5};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeGiantScorpion(scene, track, {solid, mobile = false} = {}) {
  const ground = track.ground, {x: cx, z: cz} = SCORPION;
  const near = track.S[track.nearest(cx, cz)], yaw = Math.atan2(near.x - cx, near.z - cz), co = Math.cos(yaw), si = Math.sin(yaw);
  const base = ground(cx, cz) + RISE;
  let seed = 4021; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a);
  // the heap: a dome that dies away at its foot, and never fills the pit
  const dome = (x, z) => RISE * Math.pow(Math.max(0, 1 - (Math.hypot(x - cx, z - cz) / HEAP) ** 2), .62);
  const inPit = (x, z, m = 0) => Math.hypot(x - PIT.x, z - PIT.z) < PIT.R + m;

  // ---------- the rocks ----------
  {
    const bank = [0, 1, 2, 3, 4, 5].map(i => boulder(140 + i, {detail: mobile ? 3 : 5, planes: 10, sharp: 24, beds: 4})), parts = [];
    const lay = (x, z, s, y) => { const g = bank[rnd() * 6 | 0].clone(); g.scale(s * R(.9, 1.35), s * R(.75, 1.05), s * R(.9, 1.3)); g.rotateZ(R(-.22, .22)); g.rotateY(R(0, TAU)); g.translate(x, y, z); parts.push(g); };
    for (const [n, r0, r1, s0, s1] of [[1, 0, .1, 6.6, 6.8], [6, 4.8, 5.8, 4.2, 5.0], [12, 8.4, 10, 3.0, 4.2], [20, 11.4, 14.2, 1.6, 3.0], [mobile ? 14 : 44, 13, 19, .35, 1.4]])
      for (let i = 0; i < n; i++) {
        const a = (i + R(-.3, .3)) / n * TAU, r = R(r0, r1), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, s = R(s0, s1);
        if (inPit(x, z, 1) || track.dist(x, z) < HALF + s + 1) continue;
        lay(x, z, s, ground(x, z) + Math.max(s * .25, dome(x, z) - s * .72));
      }
    const m = new T.Mesh(mergeGeometries(parts), rockMaterial()); m.name = 'Scorpion rocks'; m.castShadow = m.receiveShadow = true; scene.add(m); parts.forEach(g => g.dispose());
    for (const [n, r] of [[1, 0], [6, 5], [13, 9.6]]) for (let i = 0; i < n; i++) { const a = i / n * TAU, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!inPit(x, z, 1)) solid?.(x, z, r ? 2.9 : 3.5, Math.max(2.2, dome(x, z) + 1)); }
  }

  // ---------- the shell ----------
  const root = new T.Group(); root.name = 'Giant scorpion'; root.position.set(cx, base, cz); root.rotation.y = yaw; root.scale.setScalar(S); scene.add(root);
  const shell = new T.MeshStandardMaterial({vertexColors: true, roughness: .46, metalness: .12, envMapIntensity: .8});
  const gloss = new T.MeshStandardMaterial({color: 0x0a0807, roughness: .12, envMapIntensity: 1});
  const fine = mobile ? .55 : 1, n = v => Math.max(6, Math.round(v * fine));
  const DARK = 0x23262c, MID = 0x3a3c42, JOINT = 0x5b4436, RED = 0x6e1f16, DUST = new T.Color(0x9a6c48), c = new T.Color(), q3 = new V3();
  // colour: the plate colour, mottled, paler on its ridges, with red dust lying on whatever faces the sky
  function tint(g, hex, dust = .34) {
    g.computeVertexNormals(); const p = g.attributes.position, nn = g.attributes.normal, C = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), m = noise(x * 7 + 40, z * 7 + y * 5 + 40), f = noise(x * 23 + 9, z * 23 + y * 19 + 9);
      c.set(hex).multiplyScalar(.72 + .42 * m + .26 * (f - .5)).lerp(DUST, dust * clamp(nn.getY(i), 0, 1) ** 2 * (.25 + .9 * m)); C.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g;
  }
  // one plate: a flattened bead with raised keels running fore and aft, a lipped rear edge and a fine warty grain
  function plate(rx, ry, rz, {keels = 3, lift = .07, flare = .1, grain = .012, seg = 34} = {}) {
    const g = new T.SphereGeometry(1, n(seg), n(seg * .6)), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(x, y), top = clamp(y, 0, 1);
      const keel = keels ? Math.pow(.5 + .5 * Math.cos(a * keels * 2), 9) * lift * top * (1 - z * z) : 0, edge = 1 + flare * Math.exp(-(((z + .62) / .16) ** 2)) * (1 - .6 * Math.abs(y));
      const w = (1 + keel + grain * (noise(x * 15 + 30, z * 15 + y * 11 + 30) - .5) * 4) * edge;
      p.setXYZ(i, Math.sign(x) * Math.pow(Math.abs(x), .88) * rx * w, Math.sign(y) * Math.pow(Math.abs(y), .9) * ry * w, z * rz);
    }
    return g;
  }
  // a limb piece: swollen past the joint, ridged, narrowing to the next
  function bone(a, b, r0, r1, sides = 14) {
    const d = b.clone().sub(a), len = d.length(), prof = [[0, .5], [.05, .86], [.17, 1.1], [.4, 1.04], [.72, .92], [.92, 1.04], [1, .6]];
    const g = new T.LatheGeometry(prof.map(([t, k]) => new T.Vector2((r0 + (r1 - r0) * t) * k, t * len)), n(sides)), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + .09 * Math.pow(.5 + .5 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 4), 6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return g;
  }
  const knob = (at, r) => new T.SphereGeometry(r, n(14), n(10)).translate(at.x, at.y, at.z);
  // a curved, pointed finger with a row of teeth along its inner edge
  function finger(pts, r0, inner) {
    const curve = new T.CatmullRomCurve3(pts), N = n(26), g = new T.TubeGeometry(curve, N, 1, n(12), false), p = g.attributes.position, per = n(12) + 1, out = [g];
    for (let i = 0; i <= N; i++) { const u = i / N, o = curve.getPointAt(u), r = r0 * Math.pow(1 - u, .7) + .012; for (let j = 0; j < per; j++) { const k = i * per + j; q3.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, q3.x, q3.y, q3.z); } }
    for (let i = 1; i < 9; i++) { const u = i / 10, o = curve.getPointAt(u), r = r0 * Math.pow(1 - u, .7); out.push(new T.SphereGeometry(r * .34, 7, 5).translate(o.x + inner * r * .88, o.y, o.z)); }
    return out;
  }
  const parts = [], add = (g, hex, dust) => parts.push(tint(g, hex, dust));

  // head shield, eyes and jaws
  { const g = plate(1.12, .5, 1.22, {keels: 4, lift: .05, flare: .05}), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0) { const k = 1 - .26 * (z / 1.22) ** 2; p.setX(i, p.getX(i) * k); } } g.rotateX(.06); g.translate(0, 1.56, 1.52); add(g, DARK); }
  add(plate(.34, .2, .5, {keels: 1}).translate(0, 2.0, 1.75), MID);
  const eyes = []; for (const s of [-1, 1]) { eyes.push(new T.SphereGeometry(.115, 14, 10).translate(s * .2, 2.16, 1.95)); for (let k = 0; k < 3; k++) eyes.push(new T.SphereGeometry(.06, 10, 8).translate(s * (.74 - k * .05), 1.78 - k * .03, 2.28 + k * .13)); }
  for (const s of [-1, 1]) { add(bone(new V3(s * .27, 1.38, 2.4), new V3(s * .33, 1.24, 3.0), .25, .21), MID); for (const g of finger([new V3(s * .36, 1.22, 2.95), new V3(s * .36, 1.13, 3.2), new V3(s * .18, 1.02, 3.42)], .11, -s)) add(g, JOINT); }
  // the back: seven overlapping plates, then the soft belly
  for (let i = 0; i < 7; i++) { const w = [1.24, 1.34, 1.38, 1.36, 1.26, 1.1, .86][i]; add(plate(w, .5 + .05 * Math.sin(i / 6 * Math.PI), .42, {flare: .13}).rotateX(-.16).translate(0, 1.55 + Math.sin((i + 1) / 8 * Math.PI) * .17, .42 - i * .46), i % 2 ? 0x282b31 : DARK); }
  add(plate(1.02, .34, 1.9, {keels: 0}).translate(0, 1.24, -.55), JOINT, 0);

  // ---------- legs: each foot finds its own rock or sand ----------
  const world = (x, y, z) => new V3(cx + S * (x * co + z * si), base + S * y, cz + S * (-x * si + z * co));
  const local = (X, Y, Z) => { const dx = (X - cx) / S, dz = (Z - cz) / S; return new V3(dx * co - dz * si, (Y - base) / S, dx * si + dz * co); };
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = 1.0 - i * .66, hip = new V3(s * .8, 1.34, 1.55 - i * .68); let d = 2.9 + i * .28, w;
    for (let k = 0; k < 14; k++, d -= .14) { w = world(hip.x + s * d * Math.cos(a), 0, hip.z + d * Math.sin(a)); if (!inPit(w.x, w.z, 1.2) && track.dist(w.x, w.z) > HALF + 2) break; }
    { const px = w.x - PIT.x, pz = w.z - PIT.z, pd = Math.hypot(px, pz); if (pd < PIT.R + 1.4) { w.x = PIT.x + px / pd * (PIT.R + 1.4); w.z = PIT.z + pz / pd * (PIT.R + 1.4); } }   // never down the hole: on its lip
    const foot = local(w.x, ground(w.x, w.z) + dome(w.x, w.z) * .86 + .1, w.z), at = (t, y) => new V3(hip.x + (foot.x - hip.x) * t, y, hip.z + (foot.z - hip.z) * t);
    const pts = [hip, at(.2, 1.62 + i * .05), at(.5, 2.45 + i * .1), at(.78, foot.y * .45 + 1.05), at(.93, foot.y * .8 + .32), foot], rad = [.25, .27, .2, .145, .1, .025];
    for (let j = 0; j < 5; j++) { add(bone(pts[j], pts[j + 1], rad[j], rad[j + 1]), j % 2 ? 0x2c2f35 : DARK); if (j) add(knob(pts[j], rad[j] * .92), JOINT); }
  }

  // ---------- pincers: one held out over the pit, one cocked ----------
  const claws = [];
  const right = local(PIT.x, base, PIT.z).x > 0 ? 1 : -1;                        // the side the pit is on
  for (const s of [-1, 1]) {
    const over = s === right, sh = new V3(s * .82, 1.5, 2.2), el = new V3(s * (over ? 2.25 : 2.0), over ? 2.15 : 1.95, 2.55), wr = new V3(s * (over ? 2.85 : 2.1), over ? 1.95 : 1.75, over ? 3.35 : 3.5);
    for (const [a, b, r0, r1] of [[sh, new V3(s * 1.35, 1.75, 2.15), .32, .32], [new V3(s * 1.35, 1.75, 2.15), el, .33, .36], [el, wr, .38, .33]]) { add(bone(a, b, r0, r1, 18), DARK); add(knob(b, r1 * .9), JOINT); }
    const g = new T.Group(); g.position.copy(wr); g.rotation.set(over ? .18 : .06, s * (over ? .34 : -.12), -s * .22); g.scale.setScalar(1.12); root.add(g);
    const hand = []; hand.push(tint(plate(.6, .5, .95, {keels: 4, lift: .12, flare: 0, grain: .02}).translate(s * .08, 0, .8), 0x262930));
    for (const f of finger([new V3(s * .34, 0, 1.4), new V3(s * .46, .05, 2.05), new V3(s * .3, .07, 2.65), new V3(s * .0, .05, 2.98)], .25, -s)) hand.push(tint(f, DARK));
    const fixed = new T.Mesh(mergeGeometries(hand), shell); fixed.castShadow = true; g.add(fixed);
    const thumb = new T.Group(); thumb.position.set(-s * .26, 0, 1.45); g.add(thumb);
    const t = new T.Mesh(mergeGeometries(finger([new V3(0, 0, -.1), new V3(-s * .2, .03, .5), new V3(-s * .13, .05, 1.05), new V3(s * .12, .04, 1.42)], .2, s).map(f => tint(f, MID))), shell); t.castShadow = true; thumb.add(t); claws.push({g, thumb, s, rx: g.rotation.x, over});
  }
  const body = new T.Mesh(mergeGeometries(parts), shell); body.castShadow = body.receiveShadow = true; root.add(body); parts.forEach(g => g.dispose());
  root.add(new T.Mesh(mergeGeometries(eyes), gloss));

  // ---------- the tail: six links, the red bulb and its barb, set along a curve that sways, and turns to follow a car below ----------
  const LINKS = 7, tail = [], RAD = [.68, .64, .60, .57, .54, .51, .47];
  const link = new T.Mesh(tint(plate(1, 1, .62, {keels: 4, lift: .3, flare: .2, grain: .03, seg: 44}), DARK), shell), neck = new T.Mesh(tint(new T.SphereGeometry(1, n(18), n(12)), JOINT, 0), shell);
  for (let i = 0; i < LINKS; i++) { const a = link.clone(), b = neck.clone(); a.castShadow = b.castShadow = true; root.add(a, b); tail.push({a, b}); }
  const sting = new T.Group(); root.add(sting);
  { const bulb = plate(.5, .47, .78, {keels: 4, lift: .16, flare: 0, grain: .05, seg: 44}), m = new T.Mesh(mergeGeometries([tint(bulb, RED, .3), ...[tint((() => { const cv = new T.CatmullRomCurve3([new V3(0, 0, .6), new V3(0, .05, 1.0), new V3(0, -.12, 1.42), new V3(0, -.52, 1.7)]), N = n(24), g = new T.TubeGeometry(cv, N, 1, n(12), false), p = g.attributes.position, per = n(12) + 1; for (let i = 0; i <= N; i++) { const u = i / N, o = cv.getPointAt(u), r = .27 * Math.pow(1 - u, .8) + .008; for (let j = 0; j < per; j++) { const k = i * per + j; q3.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, q3.x, q3.y, q3.z); } } return g; })(), 0x3b1510, 0)]]), shell); m.castShadow = true; sting.add(m); }

  const P0 = new V3(0, 1.62, -2.5), pts = [P0, new V3(), new V3(), new V3(), new V3(), new V3()], curve = new T.CatmullRomCurve3(pts, false, 'centripetal'), A = new V3(), B = new V3(), Z = new V3(0, 0, 1), dir = new V3(), side = new V3(), up = new V3(), M = new T.Matrix4();
  const aim = {x: 0, reach: 1, low: 0}, tip = new V3(); let snap = 0;
  const orient = (o, d) => { side.crossVectors(Math.abs(d.y) > .999 ? Z : new V3(0, 1, 0), d).normalize(); up.crossVectors(d, side); o.quaternion.setFromRotationMatrix(M.makeBasis(side, up, d)); };
  // P: the car, or null. hold: 1 draws the tail back (the pit monster is throwing somebody past it)
  function update(dt, t, P, hold = 0) {
    let want = Math.sin(t * .42) * 1.5 + Math.sin(t * 1.07) * .35, low = 0;
    if (P && !hold) { const p = local(P.x, P.y, P.z), f = clamp(1 - Math.hypot(P.x - tip.x, P.z - tip.z) / 48, 0, 1); want += (clamp(p.x, -3.2, 3.2) - want) * Math.min(1, f * 1.8); low = f; }
    const e = 1 - Math.exp(-dt * 1.9); aim.x += (want - aim.x) * e; aim.low += (low - aim.low) * e; aim.reach += ((hold ? .25 : 1) - aim.reach) * (1 - Math.exp(-dt * (hold ? 5 : 1.2)));
    const w = aim.x, k = aim.reach, bob = Math.sin(t * .8) * .12, whip = Math.sin(t * .42 - .7) * .35;
    pts[1].set(w * .05 + whip * .2, 2.5, -4.05); pts[2].set(w * .16 + whip, 4.35 + bob, -4.5); pts[3].set(w * .4 + whip * .6, 6.1 + bob, -2.7); pts[4].set(w * .72, 6.55 + bob - aim.low * .25, .2 + 1.0 * k); pts[5].set(w, 5.7 + bob - aim.low * .9, 1.2 + 3.1 * k);
    curve.updateArcLengths(); curve.getPointAt(0, A);
    for (let i = 0; i < LINKS; i++) {
      curve.getPointAt((i + 1) / LINKS, B); dir.subVectors(B, A); const len = dir.length(); dir.normalize(); const {a, b} = tail[i], r = RAD[i];
      a.position.lerpVectors(A, B, .5); a.scale.set(r, r * .94, len * .86); orient(a, dir); b.position.copy(B); b.scale.setScalar(r * .74); A.copy(B);
    }
    dir.set(-w * .05, -.72 - .25 * aim.low, .7).normalize(); sting.position.copy(B).addScaledVector(dir, .62); orient(sting, dir); sting.scale.setScalar(1.08);
    tip.copy(world(sting.position.x, sting.position.y, sting.position.z));
    snap = Math.max(0, Math.sin(t * .55) ** 9) * Math.abs(Math.sin(t * 7));
    for (const q of claws) { q.g.rotation.x = q.rx + Math.sin(t * .6 + q.s) * .06; q.thumb.rotation.y = -q.s * (.24 + .1 * Math.sin(t * .9 + q.s * 2) - .3 * snap * (q.over ? 1 : .4)); }
  }
  update(0, 0, null);
  return {root, update, tip, ...SCORPION};
}
