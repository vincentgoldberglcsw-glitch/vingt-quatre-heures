// The owner's family in Alameda, as film puppets (js/film-puppets.js) fitted to the figures the game already animates.
import * as T from 'three';
import {marionette, game, FINE, CAST} from './film-puppets.js';
game();
const DOWN = new T.Vector3(0, -1, 0), v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const MOULD = 1.62, HIP = .87, WAIST = .92;   // the puppet's own head mould size, hip joint and waist heights
const move = (from, to) => { for (const c of [...from.children]) to.add(c); return to; };

/** A little light of their own colour, so faces still read in the shade of a house or under a car roof. */
const LIFT = .3, lit = g => { g.traverse(o => { const m = o.material; if (!o.isMesh || m.userData.lift) return; m.userData.lift = LIFT; const own = m.onBeforeCompile, key = own.toString(); m.onBeforeCompile = (h, r) => { own.call(m, h, r); h.fragmentShader = h.fragmentShader.replace('#include <lights_fragment_begin>', `totalEmissiveRadiance += diffuseColor.rgb * ${LIFT.toFixed(2)};\n#include <lights_fragment_begin>`); }; m.customProgramCacheKey = () => key + LIFT; m.needsUpdate = true; }); return g; };
/** Film-quality build of one figure; everyone else stays at game detail. */
const fully = make => { const was = {...FINE}; Object.assign(FINE, {step: 1, hair: 1, wide: 1, sub: 1, round: 1, len: 1}); try { return make(); } finally { Object.assign(FINE, was); } };
const build = (name, bare = false, fine = false) => { const make = () => marionette(name, 'rig', {rigged: true, bare}); if (fine) return fully(make); const q = make(); lit(q.root); lit(q.head); for (const j of Object.values(q.joints)) lit(j); return q; };
const built = {}, copy = name => (built[name] || (built[name] = build(name).head)).clone(true);

/** A head alone, life size, with the eyes a little above the origin like the portraits it replaces. */
export function filmHead(name) { const g = new T.Group(), h = copy(name), k = h.scale.x; h.quaternion.identity(); h.scale.multiplyScalar(1 / (MOULD * k)); h.position.set(0, -.105 * h.scale.y * MOULD + .02, 0); g.add(h); g.userData.film = name; return g; }

/** The scale that makes a figure built at a given hip height life size. */
export const lifeSize = (name, hip) => HIP * CAST[name].tall[1] / hip;

/** A whole figure with its hips at a given height: legs [right, left], a torso group, arms (each with a forearm group in userData.f) and a head. */
export function figure(name, hip = .88, {splay = .14, bend = .36, bare = false, fine = false} = {}) {
  const q = build(name, bare, fine), J = q.joints, tall = J.hi0.position.y / HIP, f = hip / J.hi0.position.y, G = new T.Group();
  const legs = [1, 0].map(i => { const l = new T.Group(), inner = new T.Group(); l.position.copy(J['hi' + i].position).multiplyScalar(f); inner.scale.setScalar(f); inner.add(J['hi' + i]); J['hi' + i].position.set(0, 0, 0); l.add(inner); G.add(l); return l; });
  const tor = new T.Group(); tor.position.y = hip; G.add(tor);
  const arms = [1, 0].map(i => {
    const s = i ? -1 : 1, up = J['sh' + i], fo = J['el' + i], a = new T.Group(), A = new T.Group(), F = new T.Group(), B = new T.Group(), len = -fo.position.y * f;
    a.position.copy(up.position).multiplyScalar(f); a.position.y -= hip; tor.add(a); fo.removeFromParent();
    A.scale.setScalar(f); A.rotation.z = s * splay; up.position.set(0, 0, 0); A.add(up); a.add(A);
    F.position.set(Math.sin(splay) * len * s, -Math.cos(splay) * len, 0); a.add(F); fo.position.set(0, 0, 0); fo.quaternion.copy(up.quaternion); B.scale.setScalar(f); B.rotation.set(-bend, 0, s * splay * .4); B.add(fo); F.add(B); a.userData.f = F; return a;
  });
  const body = new T.Group(), head = new T.Group(); body.scale.setScalar(f); body.position.y = -hip;
  head.position.copy(q.head.position).multiplyScalar(f); head.position.y -= hip; q.head.position.set(0, 0, 0); q.head.scale.multiplyScalar(f); head.add(q.head); tor.add(head); move(q.root, body); tor.add(body);
  G.userData = {legs, tor, arms, head}; return {G, legs, tor, arms, head, f, tall};
}

/** Grandpa for the porch at Shane Drive, with a mouth that opens when he talks. */
export function grandpa() {
  const {G, legs, tor, arms, head} = figure('grandpa', .9), k = head.children[0].scale, mouth = new T.Mesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({color: 0x2c0d0c, roughness: .8}));
  mouth.position.set(0, (.105 - .0725) * MOULD * k.y, .0925 * MOULD * k.z); mouth.scale.set(.03, .0035, .008); mouth.visible = false; head.add(mouth); G.scale.setScalar(HIP * CAST.grandpa.tall[1] / .9); G.userData = {legs, tor, arms, head, mouth}; return G;
}

/** Rafe, built into the figure that carries the sprayer: the game's own fists stay on the pump. */
export function dressFilmRafe(b, legs, arms) {
  const q = build('rafe', true), J = q.joints, f = 1.02 / J.hi0.position.y;
  legs.forEach((l, n) => { const h = J['hi' + (n ? 0 : 1)], w = new T.Group(); l.position.set(h.position.x * f, 1.02, 0); h.position.set(0, 0, 0); w.scale.setScalar(f); w.add(h); l.add(w); });
  arms.forEach((a, n) => {
    const i = n ? 0 : 1, up = J['sh' + i], fo = J['el' + i], U = new T.Group(), F = new T.Group(), u = new T.Group(), w = new T.Group(), len = -fo.position.y * f, fore = .235 * f * J.hi0.scale.y * (q.head.userData.tall || 1.26);
    a.position.copy(up.position).multiplyScalar(f); fo.removeFromParent(); up.position.set(0, 0, 0); fo.position.set(0, 0, 0); fo.quaternion.copy(up.quaternion);
    u.scale.set(f, f * .31 / len, f); w.scale.set(f, f * .285 / fore, f); u.add(up); w.add(fo); U.add(u); F.add(w); a.add(U, F);
  });
  const body = new T.Group(); body.scale.setScalar(f); move(q.root, body); b.add(body);
}

/** Everyone who can drive, for the start screen. */
export const DRIVERS = [['dylan', 'Dylan'], ['owner_tee', 'You'], ['debbie', 'Debbie'], ['rafe', 'Rafe'], ['oliver', 'Oliver'], ['theo', 'Theo'], ['grandpa', 'Grandpa']];

/** Any of the family at the wheel, life size: the eyes sit at the origin. g.grip(x, y, z, r) puts both hands on the sides of a wheel at that point. */
export function driverAtWheel(name = 'dylan') {
  const SEAT = .7, ROOF = .195, tall = CAST[name].tall[1], {G, legs, tor, arms, head} = figure(name, HIP * tall, {splay: 0, bend: 0}), g = new T.Group(); for (const l of legs) l.removeFromParent();
  G.updateMatrixWorld(true); const eye = head.getWorldPosition(v3()); eye.y += .104 * MOULD * head.children[0].scale.y; G.position.set(0, -eye.y, -eye.z - .01); g.add(G);
  const long = eye.y - HIP * tall; if (long > SEAT) { const k = SEAT / long; g.scale.setScalar(k); }   // a tall driver still has to fit between the seat and the roof
  g.updateMatrixWorld(true); const top = new T.Box3().setFromObject(head, true).max.y, sink = Math.max(0, top - ROOF) / g.scale.y; G.position.y -= sink;   // nobody's hair through the roof
  const rest = arms.map(a => ({u: a.userData.f.position.length(), sa: a.children[0].scale.y, sf: a.userData.f.children[0].scale.y})), l = .3 * head.children[0].scale.x;
  g.grip = (x = 0, y = -.28, z = .36, r = .13) => arms.forEach((a, n) => {
    const s = n ? 1 : -1, F = a.userData.f, q = rest[n], at = v3().copy(a.position).add(tor.position).add(G.position), w = v3(x + s * r, y + .02, z - .015).sub(at);
    const reach = Math.max(1, w.length() * 1.03 / (q.u + l)), U = q.u * reach, L = l * reach; a.children[0].scale.y = q.sa * reach; F.children[0].scale.y = q.sf * reach;   // sleeves long enough for his hands to reach the rim
    const d = Math.min(w.length(), U + L - .002), dir = w.clone().normalize(), pole = v3(s, -.8, -.2); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const along = (U * U - L * L + d * d) / (2 * d), out = Math.sqrt(Math.max(0, U * U - along * along)), e = dir.clone().multiplyScalar(along).addScaledVector(pole, out);
    a.children[0].quaternion.setFromUnitVectors(DOWN, e.clone().normalize()); F.position.copy(e); F.quaternion.setFromUnitVectors(DOWN, w.clone().sub(e).normalize());
  });
  /** Find the steering wheel of the car he sits in: a ring of the right size, ahead of him and below his eyes. */
  g.findWheel = car => {
    let best = null; car.updateWorldMatrix(true, true); const inv = g.matrixWorld.clone().invert(), own = new Set(); g.traverse(o => own.add(o));
    car.traverse(o => { const r = o.isMesh && !own.has(o) && o.geometry.parameters?.tube && o.geometry.parameters.radius; if (!(r > .12 && r < .24)) return; const p = o.getWorldPosition(v3()).applyMatrix4(inv); if (Math.abs(p.x) < .15 && p.y < -.05 && p.y > -.6 && p.z > .2 && p.z < .85 && (!best || p.z < best.z)) best = {x: p.x, y: p.y, z: p.z, r}; });
    best ? g.grip(best.x, best.y, best.z, best.r) : g.grip(); return best;
  };
  g.grip(); g.head = head; g.name = 'driver'; g.userData.driver = name; return g;
}
