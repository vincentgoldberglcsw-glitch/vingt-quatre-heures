// What the driver sees of themself: hands, sleeves and steering wheel, each true to its car's period (owner 2026-12-14, after their photos:
// an open-backed leather driving glove with knuckle holes and a wrist strap, a padded racing gauntlet, bare hands on an ivory wheel, a wood-rimmed Ferrari wheel).
// Wheel frame: the rim lies in x-y round the origin, the driver is on the -z side, +x is the driver's left.
import * as THREE from 'three';
import {surface, smin, cone, ellipsoid, blend} from './body.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), V = (x, y, z) => new THREE.Vector3(x, y, z);

// per car: wheel style, badge on the boss, gloves (open | race | bare), their leather, and what is on the arms (suit | jacket | knit | red)
const BLACK = 0x231c18, TAN = 0x8a5430, BROWN = 0x4c2e1c;
const race = (badge, spokes = 'black') => ({wheel: 'leather', spokes, badge, glove: 'open', leather: BLACK, sleeve: 'suit'});
const tourer = (badge, leather = TAN) => ({wheel: 'wood', spokes: 'alloy', badge, glove: 'open', leather, sleeve: 'jacket'});
export const CABIN = {
  k: race('porsche'), o: race('porsche'), lh: race('porsche'), lhs: race('porsche'), f512: race('ferrari', 'alloy'), f512m: race('ferrari', 'alloy'), gt40: race('ford', 'alloy'),
  lm250: tourer('ferrari', BLACK), f400: tourer('ferrari'), ghibli: tourer('maserati', BROWN), bz: tourer('plain'), p904: tourer('porsche', BLACK), p908: race('porsche', 'black'), p906: race('porsche', 'alloy'), stratoszero: {...tourer('plain', BLACK), wheel: 'leather', spokes: 'black'}, gullwing: {wheel: 'ivory', badge: 'mercedes', glove: 'open', leather: BROWN, sleeve: 'jacket'}, modulo: {...tourer('plain', BLACK), wheel: 'leather', spokes: 'black'}, p550: {...tourer('plain', BROWN), wheel: 'ivory'}, vwpickup: {wheel: 'truck', badge: 'plain', glove: 'bare', sleeve: 'knit'}, fiat1100: {...tourer('plain'), wheel: 'ivory'}, enzo: {...tourer('ferrari', BLACK), wheel: 'leather', spokes: 'black'}, miura: {...tourer('plain', BLACK), spokes: 'alloy'}, etype: tourer('plain', BLACK), mclarenf1: {...tourer('plain', BLACK), wheel: 'leather', spokes: 'black'}, mazda787b: {wheel: 'leather', spokes: 'black', glove: 'race', leather: BLACK, sleeve: 'suit'}, w12: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'open', leather: TAN, sleeve: 'jacket'}, birdcage: tourer('maserati', BLACK), sl280: {wheel: 'leather', badge: 'mercedes', glove: 'open', leather: BROWN, sleeve: 'jacket'}, c111: {wheel: 'leather', badge: 'mercedes', glove: 'open', leather: BLACK, sleeve: 'jacket'}, f400a: {wheel: 'leather', badge: 'ferrari', glove: 'open', leather: BLACK, sleeve: 'jacket'}, f40: {wheel: 'leather', badge: 'ferrari', glove: 'open', leather: BLACK, sleeve: 'jacket'}, p4: race('ferrari', 'alloy'), xj13: {...tourer('plain', BLACK), spokes: 'alloy'}, carabo: {...tourer('plain', BLACK), wheel: 'leather', spokes: 'black'}, c9: {wheel: 'leather', spokes: 'black', badge: 'mercedes', glove: 'race', leather: BLACK, sleeve: 'suit'}, p911s: tourer('porsche', BLACK), p911: {...tourer('porsche', BLACK), wheel: 'leather', spokes: 'black'}, cad66: {wheel: 'ivory', badge: 'plain', glove: 'open', leather: BLACK, sleeve: 'jacket'}, phantom: tourer('plain', BLACK), conceptc: {wheel: 'leather', spokes: 'alloy', badge: 'plain', glove: 'open', leather: BLACK, sleeve: 'jacket'}, t50: {wheel: 'leather', spokes: 'alloy', badge: 'plain', glove: 'open', leather: BLACK, sleeve: 'jacket'}, xkss: tourer('plain'), m6gt: race('plain', 'alloy'),
  b507: {wheel: 'ivory', badge: 'bmw', glove: 'open', leather: TAN, sleeve: 'jacket'}, t87: {wheel: 'ivory', badge: 'plain', glove: 'open', leather: BROWN, sleeve: 'jacket'},
  m1: {wheel: 'leather', spokes: 'black', badge: 'bmw', glove: 'open', leather: BLACK, sleeve: 'jacket'}, bb: {wheel: 'leather', spokes: 'black', badge: 'ferrari', glove: 'open', leather: TAN, sleeve: 'jacket'},
  autounion: tourer('plain', BROWN), p918: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'open', leather: 0x141518, sleeve: 'jacket'}, nuvolari: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'open', leather: BLACK, sleeve: 'jacket'}, esprit: tourer('plain', BROWN), db5: tourer('plain', BLACK), dtype: tourer('plain', BLACK), gto: tourer('plain', BLACK), p330: race('ferrari', 'alloy'), chap2d: race('plain', 'black'), m250f: tourer('plain', BLACK), transporter: {wheel: 'truck', badge: 'plain', glove: 'bare', sleeve: 'knit'}, isdera: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'open', leather: BLACK, sleeve: 'jacket'}, xk120: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'open', leather: TAN, sleeve: 'jacket'},
  w100: {wheel: 'ivory', badge: 'mercedes', glove: 'open', leather: BLACK, sleeve: 'jacket'},
  cw311: {wheel: 'leather', spokes: 'black', badge: 'mercedes', glove: 'open', leather: BLACK, sleeve: 'jacket'}, e24: {wheel: 'leather', badge: 'bmw', glove: 'bare', sleeve: 'knit'}, bmwe9: {wheel: 'leather', spokes: 'alloy', badge: 'bmw', glove: 'open', leather: BLACK, sleeve: 'jacket'},
  genesis: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'race', leather: BLACK, sleeve: 'red'},
  ac: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'race', leather: BLACK, sleeve: 'red'}, lm002: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'bare', sleeve: 'knit'},
  toy: {wheel: 'leather', spokes: 'black', badge: 'plain', glove: 'bare', sleeve: 'suit'}, manx: {wheel: 'leather', spokes: 'alloy', badge: 'plain', glove: 'bare', sleeve: 'knit'}, lr: {wheel: 'truck', badge: 'plain', glove: 'bare', sleeve: 'knit'}, h1: {wheel: 'truck', badge: 'plain', glove: 'bare', sleeve: 'knit'}, d130: {wheel: 'truck', badge: 'plain', glove: 'bare', sleeve: 'knit'}, sherp: {wheel: 'truck', badge: 'plain', glove: 'bare', sleeve: 'knit'},
};

// cloth and skin keep a little of their own colour in a dim cabin, or the detail is lost
function lit(m, k = .16) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*' + k.toFixed(3) + ';'); }; m.customProgramCacheKey = () => 'cab' + k; return m; }

// ---------------------------------------------------------------- hands
// one hand closed round a rim of thickness rim. Frame: wrist at the origin, fingers along +z, the back of the hand +y, thumb on -x (mirror for the other hand).
// The rim runs along x through (y = -(rim + .01), z = .08), and each finger's joints are laid on a circle round it, so the fingers really wrap it.
const HANDS = {};
function driveHand(kind, leather, rim, mirror) {
  const id = [kind, leather, rim.toFixed(3), mirror].join(); if (HANDS[id]) return HANDS[id];
  if (mirror) { const g = driveHand(kind, leather, rim, false).clone().scale(-1, 1, 1), ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } return HANDS[id] = g; }
  const X = [-.028, -.0094, .0094, .0274], LEN = [[.038, .026, .022], [.042, .029, .023], [.040, .028, .022], [.033, .022, .020]];
  const RAD = [[.0112, .0099, .0089, .0076], [.0115, .0101, .0090, .0077], [.0111, .0098, .0088, .0075], [.0100, .0087, .0079, .0069]];
  const zc = .08, rho0 = rim + .01, knuckles = [], tips = [], mids = [], creases = [];
  const fingers = X.map((x, f) => {
    const rho = rim + RAD[f][1] - .001, at = (a, out = 0) => [x * (1 + .03 * a), -rho + (rho + out) * Math.cos(a), zc + (rho + out) * Math.sin(a)];
    let a = -.12 - .06 * Math.abs(f - 1.3); const pts = [at(a)];
    LEN[f].forEach(l => { a += 2 * Math.asin(Math.min(.95, l / (2 * rho))) * .93; pts.push(at(Math.min(a, 4.5))); });
    knuckles.push([pts[0][0], pts[0][1] + RAD[f][0], pts[0][2]]);
    const phi = p => Math.atan2(p[2] - zc, p[1] + rho), mid = (i, j, out) => at((phi(pts[i]) + phi(pts[j]) + (phi(pts[j]) < phi(pts[i]) - .01 ? Math.PI * 2 : 0)) / 2, out);
    mids.push(mid(0, 1, RAD[f][1])); tips.push(mid(2, 3, RAD[f][2] * .95)); creases.push([pts[1], RAD[f][1]], [pts[2], RAD[f][2]]);
    return blend([0, 1, 2].map(i => cone(pts[i], pts[i + 1], RAD[f][i], RAD[f][i + 1])), .003);
  });
  const palm = blend([...X.map((x, f) => cone([x * .55, -.001, .008], [x, -.001, knuckles[f][2]], .0172, .0112)), ellipsoid([0, -.005, .038], [.038, .0158, .043]), ellipsoid([-.021, -.009, .030], [.021, .0165, .030])], .012);
  const humps = blend(knuckles.map(k => ellipsoid([k[0], k[1] - .0075, k[2] - .002], [.0082, .0085, .0115])), .002);
  const A = [-.023, -.009, .022], B = [-.043, -rho0 * .45, zc - rho0 - .008], C_ = [-.064, -rho0 * .85, zc - rho0 - .002];
  const thumb = blend([cone(A, B, .018, .0122), cone(B, C_, .0118, .0088)], .004);
  const cuffZ = kind === 'race' ? -.07 : -.012, wrist = cone([0, -.002, cuffZ], [0, -.002, .012], kind === 'race' ? .036 : .0215, .0255);
  const snap = [.012, .0285, -.004];
  const openE = (x, z) => Math.sqrt(((x - .002) / .029) ** 2 + ((z - .034) / .031) ** 2);
  const bump = (v, w) => Math.exp(-((v / w) ** 2));
  const near = (p, x, y, z) => Math.hypot(x - p[0], y - p[1], z - p[2]);
  const shape = (x, y, z) => {
    let d = smin(palm(x, y, z), wrist(x, y, z), .014), f = 1e9; for (const g of fingers) f = Math.min(f, g(x, y, z));
    d = smin(smin(smin(d, f, .0055), thumb(x, y, z), .009), humps(x, y, z), .004);
    if (d > .006) return d;
    if (kind === 'open') {
      if (y > 0 && z < .072) { const e = openE(x, z); d -= .001 * bump(e - 1.1, .09); if (e < .95) d += .001; }   // the hem round the open back
      for (const k of knuckles) { const r = near(k, x, y, z); if (r < .012) d += .0015 * bump(r, .0042) - .0009 * bump(r - .0075, .0016); }
      if (z > -.016 && z < .006) d -= .0017 * bump(Math.abs(z + .005) / .0085, 1) ** .25;   // the strap
      d -= .0022 * bump(near(snap, x, y, z), .0042);
    } else if (kind === 'race') {
      if (y > -.004) for (const k of knuckles) d -= .0022 * bump(near([k[0], k[1] - .002, k[2] - .008], x, y, z), .0075);
      if (z < -.022) d -= .0012 * Math.max(0, Math.sin(z * 900)) * (z < -.045 ? 1 : .3);
      if (z > -.018 && z < .002) d -= .0016;
    } else {
      if (y > .006 && z > .01 && z < .07) for (const k of X) d -= .0006 * bump(x - k * (.45 + z * 7), .0022);   // tendons
      for (const [p, r] of creases) { const q = near([p[0], p[1] + r * .8, p[2]], x, y, z); d -= .0008 * bump(q, .006); }
      for (const t of tips) d += .0004 * bump(near(t, x, y, z) - .0062, .0012);
    }
    return d;
  };
  const SKIN = new THREE.Color(0xc58c6c), FLUSH = new THREE.Color(0xad6656), NAIL = new THREE.Color(0xd9a293), L = new THREE.Color(leather || 0x231c18),
    STITCH = L.clone().lerp(new THREE.Color(0xd8c8a4), .55), METAL = new THREE.Color(0x9a9da2), RED = new THREE.Color(0xb3231a);
  const colour = (x, y, z, C) => {
    const grain = 1 + .07 * Math.sin(x * 2100 + z * 1300) * Math.sin(y * 1700 - z * 900) + .03 * Math.sin((x + y) * 5200 + z * 4100);
    const skin = () => { let k = 0; for (const p of knuckles) k = Math.max(k, bump(near(p, x, y, z), .008)); C.copy(SKIN).lerp(FLUSH, k * .7).multiplyScalar(1 + (grain - 1) * .6); };
    const hide = k => C.copy(L).multiplyScalar(grain * k);
    const dash = Math.sin((x * 1.3 + y + z) * 2400) > -.2;
    if (kind === 'bare') {
      skin();
      for (const t of tips) { const r = near(t, x, y, z); if (r < .0062) C.copy(NAIL); else if (r < .0074) C.multiplyScalar(.82); }
      for (const [p, r] of creases) if (near([p[0], p[1] + r, p[2]], x, y, z) < .0075 && Math.sin(z * 2600 + y * 2600) > .55) C.multiplyScalar(.8);
      if (z < -.022) C.multiplyScalar(.96);
      return;
    }
    hide(1);
    for (let f = 0; f < 3; f++) if (z > .066 && y > -.012 && Math.abs(x - (X[f] + X[f + 1]) / 2) < .0011) hide(.45);   // between the fingers
    if (kind === 'open') {
      if (z < -.024) { skin(); return; }
      if (z < .006) { hide(.85); if ((Math.abs(z + .0125) < .0009 || Math.abs(z - .0022) < .0009) && dash) C.copy(STITCH); }
      else if (y > .002 && z < .072) { const e = openE(x, z); if (e < 1) { skin(); if (e > .9) C.multiplyScalar(.75); return; } if (e < 1.24) hide(1.35); else if (e < 1.33 && dash) C.copy(STITCH); }
      for (const k of knuckles) { const r = near(k, x, y, z); if (r < .0058) { skin(); if (r > .0046) C.multiplyScalar(.7); return; } if (r < .0084) hide(1.45); }
      for (const m of mids) if (near(m, x, y, z) < .0085 && Math.sin(x * 2000) * Math.sin(z * 2000 + y * 2000) > .55) hide(.3);   // punched holes
      if (near(snap, x, y, z) < .0052) C.copy(METAL);
    } else {
      if (z < -.022 && z > -.064) hide(Math.sin(z * 900) > 0 ? 1.5 : .8);   // the knit gauntlet
      if (z < -.064) C.copy(RED);
      if (z > -.018 && z < .002) { hide(1.25); if (x > .014 && y > 0) C.copy(RED); if (Math.abs(z + .015) < .0009 || Math.abs(z + .001) < .0009) C.copy(STITCH); }
      for (const k of knuckles) { const r = near([k[0], k[1] - .002, k[2] - .008], x, y, z); if (r < .0085) hide(1.55); else if (r < .0102 && dash) C.copy(STITCH); }
    }
    if (z > .066) for (const fx of X) if (Math.abs(x - fx - .0062) < .0008 && y > -.02 && dash) C.copy(STITCH);
  };
  const reach = 2 * (rim + .012) + .026;
  return HANDS[id] = surface(shape, [-.085, -reach, cuffZ - .04], [.05, .045, .135], .00195, colour, true);
}

// ---------------------------------------------------------------- arms
// a sleeve of length 1 along +y, radius r0 to r1, creased where cloth bunches near each end
function sleeveGeo(r0, r1, fold) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 40, 70, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), u = p.getY(i) + .5, th = Math.atan2(z, x), w = Math.exp(-((u / .2) ** 2)) + Math.exp(-(((u - .92) / .11) ** 2)) + .25;
    const r = (r0 + (r1 - r0) * u) * (1 + fold * w * Math.sin(u * 62 + 2.6 * Math.sin(th * 2 + u * 9)) * (.6 + .4 * Math.sin(th * 3 - u * 17))); p.setXYZ(i, x * r, u - .5, z * r); }
  const col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const th = Math.atan2(p.getZ(i), p.getX(i)), u = p.getY(i) + .5, k = .9 + .2 * Math.sin(u * 62 + 2.6 * Math.sin(th * 2 + u * 9) + 1.2) * (.5 + .5 * Math.sin(th * 3 - u * 17)); col.set([k, k, k], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
const std = (color, roughness = .8, metalness = 0, k = .14) => lit(new THREE.MeshStandardMaterial({color, roughness, metalness, side: THREE.DoubleSide}), k);
const clothM = (color, roughness) => { const m = std(color, roughness); m.vertexColors = true; return m; };
let MAT = null;
function mats() {
  return MAT || (MAT = {suit: clothM(0xd9d4c4, .9), jacket: clothM(0x2a3142, .92), knit: clothM(0x3b4a5c, .97), tee: clothM(0x151518, .9), red: clothM(0xb8361a, .82), shirt: std(0xf2f0ea, .65, 0, .2), blue: std(0x1f3f8a, .7), dark: std(0x15161a, .9),
    skin: std(0xc58c6c, .62), gold: std(0xd6b466, .28, .9, .1), hand: lit(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: .46, clearcoat: .35, clearcoatRoughness: .55}), .17), flesh: lit(new THREE.MeshStandardMaterial({vertexColors: true, roughness: .6}), .14)});
}

// two hands on a wheel of radius R whose rim is rim thick, with forearms and upper arms. The hands go round with the wheel (up to a comfortable turn, then the rim slides
// through them) while the arms stay joined to the shoulders. Nothing is built until it is first looked at.
export function gripHands(R, {key = 'k', rim = .016, env, casual = false} = {}) {
  const c0 = CABIN[key] || CABIN.k, c = casual ? {...c0, glove: 'bare', sleeve: 'tee'} : c0, g = new THREE.Group(), up = V(0, 1, 0), Z = V(0, 0, 1);
  let arms = null;
  const build = () => {
    const M = mats(), turner = new THREE.Group(); g.add(turner);
    const add = (geo, m, par) => { const o = new THREE.Mesh(geo, m); o.castShadow = false; par.add(o); return o; };
    const white = o => { o.setAttribute('color', new THREE.BufferAttribute(new Float32Array(o.attributes.position.count * 3).fill(1), 3)); return o; };
    const bare = c.glove === 'bare', cloth = M[c.sleeve], fore = sleeveGeo(.046, c.sleeve === 'jacket' ? .037 : .032, c.sleeve === 'knit' ? .13 : .1), upper = sleeveGeo(.062, .047, .11);
    arms = [1, -1].map(s => {
      const th = s > 0 ? .42 : Math.PI - .42, out = V(Math.cos(th), Math.sin(th), 0), tilt = .92;
      const Y = out.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(Z, -Math.sin(tilt)), F = Z.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(out, Math.sin(tilt)), X = V(0, 0, 0).crossVectors(Y, F);
      const roll = .55; F.multiplyScalar(Math.cos(roll)).addScaledVector(X, -s * Math.sin(roll)); X.crossVectors(Y, F);
      const hand = add(driveHand(c.glove, c.leather, rim, s < 0), bare ? M.flesh : M.hand, turner);
      hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, F));
      hand.scale.setScalar(1.12); hand.position.copy(out).multiplyScalar(R).addScaledVector(Y, (rim + .01) * 1.12).addScaledVector(F, -.08 * 1.12);
      const wrist = hand.position.clone().addScaledVector(F, c.glove === 'race' ? -.052 : -.004);
      const part = (geo, m) => add(geo, m, g);
      const tee = c.sleeve === 'tee', a = {s, wrist, dir: F, fore: part(fore, tee ? M.skin : cloth), upper: part(upper, cloth), up2: tee ? part(sleeveGeo(.05, .046, .02), M.skin) : null, elbow: part(white(new THREE.SphereGeometry(.047, 24, 16)), tee ? M.skin : cloth), bits: []};   // owner 2026-12-15: casual in Alameda: a short black T-shirt sleeve, bare forearm
      // from the hand backwards: skin at the wrist, then the cuff the sleeve ends in (distance along the forearm, length)
      const bit = (geo, m, d, len) => { const o = part(geo, m); a.bits.push({o, d, len}); return o; };
      const tube = (r0, r1) => new THREE.CylinderGeometry(r1, r0, 1, 32, 1, true);
      a.sleeveFrom = c.glove === 'race' ? .02 : .042;
      if (c.glove !== 'race') bit(tube(.0262, .0238), M.skin, -.004, .065);
      if (c.sleeve === 'jacket') { bit(tube(.0345, .0335), M.shirt, .045, .034); bit(new THREE.SphereGeometry(.0065, 14, 10), M.gold, .042, 1).userData.side = V(s * .25, 1, -.4).normalize().multiplyScalar(.0355); a.sleeveFrom = .06; }
      else if (c.sleeve === 'suit') { bit(tube(.0345, .034), M.blue, .05, .022); bit(tube(.0352, .0348), M.shirt, .05, .006); }
      else if (c.sleeve === 'red') bit(tube(.035, .034), M.dark, .038, .03);
      else if (c.sleeve === 'tee') { if (env?.casual) a.sleeveFrom = 0; // no cuff between the hand and bare arm
       }
      else bit(tube(.0345, .0325), cloth, .044, .032);
      return a;
    });
    if (env && env.shine) { env.shine(M.hand); }
  };
  const limb = (o, a, b) => { const d = b.clone().sub(a); o.position.copy(a).add(b).multiplyScalar(.5); o.scale.y = d.length(); o.quaternion.setFromUnitVectors(up, d.normalize()); };
  let shown = null;
  const pose = angle => {
    const held = clamp(angle, -.75, .75); g.children[0].rotation.z = held - angle;
    for (const a of arms) {
      const toWheel = p => p.applyAxisAngle(Z, -angle);
      const W = toWheel(a.wrist.clone().applyAxisAngle(Z, held)), E = toWheel(V(a.s * (R + .05), -.25, -.24)), S = toWheel(V(a.s * (R + .13), -.13, -.54));
      const back = E.clone().sub(W).normalize();
      limb(a.fore, E, W.clone().addScaledVector(back, a.sleeveFrom)); if (a.up2) { const m = S.clone().lerp(E, .5); limb(a.upper, S, m); limb(a.up2, m, E); } else limb(a.upper, S, E); a.elbow.position.copy(E);
      for (const b of a.bits) { if (b.o.userData.side) { b.o.position.copy(W).addScaledVector(back, b.d).add(b.o.userData.side); continue; } limb(b.o, W.clone().addScaledVector(back, b.d + b.len / 2), W.clone().addScaledVector(back, b.d - b.len / 2)); }
    }
    shown = angle;
  };
  const base = g.updateMatrixWorld;
  g.updateMatrixWorld = function (force) {
    let seen = true; for (let o = this; o; o = o.parent) if (!o.visible) { seen = false; break; }
    if (seen) { if (!arms) build(); const a = this.parent ? this.parent.rotation.z : 0; if (shown === null || Math.abs(a - shown) > 1e-4) { pose(a); force = true; } }
    base.call(this, force);
  };
  return g;
}

// ---------------------------------------------------------------- the wheel
const tex = draw => { const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const BADGES = {};
function badge(name) {
  return BADGES[name] || (BADGES[name] = tex(g => {
    const disc = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); };
    disc(128, '#b9bcc0'); disc(118, '#141414');
    if (name === 'ferrari') { disc(108, '#f2c814'); g.fillStyle = '#111'; g.font = 'italic 900 118px Georgia'; g.textAlign = 'center'; g.fillText('F', 128, 160); g.fillStyle = '#1c7a3a'; g.fillRect(70, 40, 38, 10); g.fillStyle = '#eee'; g.fillRect(108, 40, 40, 10); g.fillStyle = '#c4231a'; g.fillRect(148, 40, 38, 10); }
    else if (name === 'bmw') { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#f4f4f0' : '#2a7fd0'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 78, i * Math.PI / 2, (i + 1) * Math.PI / 2); g.fill(); } g.fillStyle = '#eee'; g.font = '700 34px Arial'; g.textAlign = 'center'; g.fillText('B M W', 128, 40); }
    else if (name === 'mercedes') { g.strokeStyle = '#d8dade'; g.lineWidth = 11; g.beginPath(); g.arc(128, 128, 88, 0, 7); g.stroke(); g.fillStyle = '#d8dade'; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.094; g.beginPath(); g.moveTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88); g.lineTo(128 + Math.cos(a + 1.57) * 13, 128 + Math.sin(a + 1.57) * 13); g.lineTo(128 + Math.cos(a - 1.57) * 13, 128 + Math.sin(a - 1.57) * 13); g.fill(); } }
    else if (name === 'porsche') { disc(100, '#d8ae3c'); g.fillStyle = '#8c1d18'; for (let i = 0; i < 4; i++) g.fillRect(56, 72 + i * 32, 144, 14); g.fillStyle = '#111'; g.fillRect(100, 92, 56, 72); g.font = '700 26px Arial'; g.textAlign = 'center'; g.fillText('PORSCHE', 128, 58); }
    else if (name === 'ford') { g.fillStyle = '#1d3f8f'; g.beginPath(); g.ellipse(128, 128, 104, 60, 0, 0, 7); g.fill(); g.fillStyle = '#f2f2ee'; g.font = 'italic 700 66px Georgia'; g.textAlign = 'center'; g.fillText('Ford', 128, 150); }
    else if (name === 'maserati') { disc(104, '#e9e6da'); g.strokeStyle = '#17357a'; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 46); g.lineTo(128, 204); g.moveTo(80, 80); g.bezierCurveTo(70, 160, 110, 164, 128, 164); g.bezierCurveTo(146, 164, 186, 160, 176, 80); g.stroke(); }
    else { disc(70, '#2a2a2a'); disc(58, '#161616'); }
  }));
}
// radius R and rim thickness for a style; spoke angles in degrees from the driver's left, anticlockwise
export const rimOf = key => ({wood: .0155, ivory: .012, truck: .016, leather: .0165})[(CABIN[key] || CABIN.k).wheel];
export function periodWheel(key, R, env) {
  const c = CABIN[key] || CABIN.k, g = new THREE.Group(), rim = rimOf(key), style = c.wheel;
  const shine = m => { if (env && env.shine) env.shine(m); return m; };
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = false; g.add(o); return o; };
  // the rim: grained mahogany, ivory plastic, or stitched leather
  const torus = new THREE.TorusGeometry(R, rim, 20, 160), p = torus.attributes.position, col = new Float32Array(p.count * 3), C = new THREE.Color(),
    wood = new THREE.Color(0x7a3c14), dark = new THREE.Color(0x35170a), flat = new THREE.Color(style === 'ivory' ? 0xe9e1c8 : style === 'truck' ? 0x17181a : 0x1b1715);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x), r = Math.hypot(x, y) - R;
    if (style === 'wood') { const k = .5 + .5 * Math.sin(r * 1500 + z * 900 + 3 * Math.sin(a * 7) + Math.sin(a * 23)); C.copy(wood).lerp(dark, k * k * .85); if (Math.abs(((a * 6 / Math.PI + 12) % 1) - .5) < .008) C.multiplyScalar(.5); }
    else if (style === 'leather') C.copy(flat).multiplyScalar(1 + .12 * Math.sin(a * 340 + z * 900) * Math.sin(r * 1900));
    else C.copy(flat);
    col.set([C.r, C.g, C.b], i * 3); }
  torus.setAttribute('color', new THREE.BufferAttribute(col, 3));
  add(torus, shine(lit(new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: style === 'leather' || style === 'truck' ? .55 : .22, clearcoat: style === 'leather' ? .2 : 1, clearcoatRoughness: .12}), .12)));
  const alloy = shine(std(0xd4d6d8, .24, .95, .06)), black = shine(std(0x1a1b1d, .4, .6, .06)), metal = c.spokes === 'alloy' ? alloy : black;
  if (style === 'leather') { const st = std(0xbfae8a, .8), n = 150, geo = new THREE.BoxGeometry(.0016, .0075, .0012), mesh = new THREE.InstancedMesh(geo, st, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.position.set(Math.cos(a) * (R - rim * .72), Math.sin(a) * (R - rim * .72), -rim * .72); o.rotation.set(0, 0, a + Math.PI / 2 + (i % 2 ? .5 : -.5)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); } g.add(mesh); }
  if (style === 'wood') for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; add(new THREE.SphereGeometry(.0022, 10, 8), alloy, Math.cos(a) * R, Math.sin(a) * R, -rim - .0002); }   // the rivets
  // a spoke from the boss to the rim, pierced with holes
  const spoke = (deg, inner, outer, mm, holes) => { const s = new THREE.Shape(), r0 = .03, r1 = R - rim * .55; s.moveTo(r0, -inner); s.lineTo(r1, -outer); s.lineTo(r1, outer); s.lineTo(r0, inner); s.closePath();
    for (let i = 0; i < holes; i++) { const u = (i + .7) / (holes + .4), h = new THREE.Path(), w = inner + (outer - inner) * u; h.absarc(r0 + (r1 - r0) * u, 0, Math.min(w * .58, (r1 - r0) / holes * .36), 0, Math.PI * 2, true); s.holes.push(h); }
    add(new THREE.ExtrudeGeometry(s, {depth: .004, bevelEnabled: true, bevelThickness: .0016, bevelSize: .0016, bevelSegments: 2, curveSegments: 20}), mm, 0, 0, -.001).rotation.z = deg * Math.PI / 180; };
  if (style === 'ivory') { const m = shine(std(0xe9e1c8, .3, 0, .12)); spoke(-12, .014, .01, m, 0); spoke(192, .014, .01, m, 0);
    const ring = add(new THREE.TorusGeometry(R * .62, .0045, 12, 100, Math.PI * 1.34), alloy, 0, 0, -.022); ring.rotation.z = Math.PI * .83; for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.004, .004, .024, 10).rotateX(Math.PI / 2), alloy, s * R * .5, -R * .36, -.01); }
  else if (style === 'truck') { for (const d of [5, 175, 255, 285]) spoke(d, .022, .016, black, 0); }
  else { for (const d of [-8, 188, 270]) spoke(d, .02, .017, metal, key === 'm1' || key === 'cw311' || key === 'ac' || key === 'lm002' ? 0 : 4); }
  // the boss and its badge
  add(new THREE.CylinderGeometry(.036, .042, .022, 40).rotateX(Math.PI / 2), style === 'ivory' ? shine(std(0xe9e1c8, .3, 0, .12)) : black, 0, 0, -.006);
  add(new THREE.TorusGeometry(.0305, .0028, 10, 48), alloy, 0, 0, -.018);
  const face = add(new THREE.CircleGeometry(.029, 40), lit(new THREE.MeshStandardMaterial({map: badge(c.badge), roughness: .3}), .25), 0, 0, -.0182); face.rotation.y = Math.PI;
  return g;
}
