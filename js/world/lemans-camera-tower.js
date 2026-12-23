// Scaffold camera tower, from the owner's sheet KIT_ENV_EuroTrack_002 (picture 18, right).
//   3.2 x 7.8 x 3.2 m: tube-and-coupler scaffold (#64686B) on base plates on a concrete pad, ledgers at each lift, X braces on every face, a steel ladder up one side,
//   a timber deck (#726554) at 4.9 m with toe boards and a two-rail guard, the standards carried on up to a canvas roof, and a film camera on a wooden tripod at the front corner.
// Frame: x towards the track (the camera looks along +x), y up, standing on y = 0.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {COL, reseed, rnd, rr, tex, railTex, plankTex, timberTex, concreteTex, std, countTris} from './trackside-common.js';

export const SIZE = {w: 3.2, h: 7.8, d: 3.2};
const B = 1.15, DECK = 4.9, ROOF = 7.73, LIFTS = [.35, 1.85, 3.35, DECK - .06];

const canvasTex = () => tex(512, 512, (g, w, h) => {
  g.fillStyle = '#b7ad94'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = rnd() < .5 ? 'rgba(80,70,52,.08)' : 'rgba(240,232,210,.08)'; g.fillRect(0, rnd() * h, w, rr(1, 3)); g.fillRect(rnd() * w, 0, rr(1, 3), h); }   // weave
  for (let i = 0; i < 18; i++) { const x = rnd() * w, y = rnd() * h, r = rr(20, 90), grd = g.createRadialGradient(x, y, 3, x, y, r); grd.addColorStop(0, 'rgba(90,76,52,.28)'); grd.addColorStop(1, 'rgba(90,76,52,0)'); g.fillStyle = grd; g.fillRect(x - r, y - r, 2 * r, 2 * r); }   // water stains
  g.fillStyle = 'rgba(70,58,40,.5)'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);   // dirty hems
  for (let x = 20; x < w; x += 60) { g.fillStyle = 'rgba(60,56,50,.9)'; g.beginPath(); g.arc(x, 14, 4, 0, 7); g.fill(); }   // eyelets
}, {repeat: true});

let MATS = null;
export function towerMats() {
  if (MATS) return MATS;
  reseed(73);
  MATS = {
    tube: std({map: railTex(), color: 0xd0d0d0, metalness: .35, roughness: .55, envMapIntensity: .55}),
    clamp: std({color: 0x5c5f60, metalness: .45, roughness: .5}),
    deck: std({map: plankTex(), color: 0xffffff, roughness: .9}),
    board: std({map: timberTex(COL.deck), color: 0xffffff, roughness: .9}),
    canvas: std({map: canvasTex(), color: 0xffffff, roughness: .95, side: THREE.DoubleSide}),
    concrete: std({map: concreteTex(), color: 0xb4b0a8, roughness: .95}),
    leg: std({map: timberTex('#7a5a3a'), color: 0xffffff, roughness: .7}),
    camera: std({color: 0x1d1e1f, metalness: .35, roughness: .45}),
    brass: std({color: 0x8d7a4a, metalness: .8, roughness: .35}),
    lens: std({color: 0x0d1418, metalness: .6, roughness: .1}),
  };
  return MATS;
}

export function cameraTowerParts() {
  const M = towerMats(), lists = new Map(), put = (g, m) => { g = g.index ? g.toNonIndexed() : g; if (!lists.has(m)) lists.set(m, []); lists.get(m).push(g); return g; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0);
  const rod = (a, b, r, m = M.tube, s = 8) => { const A = V(...a), Bv = V(...b), L = A.distanceTo(Bv), g = new THREE.CylinderGeometry(r, r, L, s, 1, false); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, Bv.clone().sub(A).normalize())); g.translate(A.x, A.y, A.z);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * L * .5, uv.getX(i) * .1); return put(g, m); };
  const box = (w, h, d, m, x, y, z, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return put(g, m); };
  const T = .024;   // 48 mm scaffold tube
  const C = [[-B, -B], [B, -B], [B, B], [-B, B]];
  // pad, base plates and screw jacks
  const pad = new THREE.BoxGeometry(SIZE.w, .2, SIZE.d); pad.translate(0, .1, 0); put(pad, M.concrete);
  for (const [x, z] of C) { box(.15, .008, .15, M.clamp, x, .204, z); rod([x, .2, z], [x, .3, z], .019, M.clamp, 6); }
  // standards, from the jacks to the roof
  for (const [x, z] of C) rod([x, .3, z], [x, ROOF + .04, z], T);
  // ledgers round each lift, with a coupler at every joint
  const coupler = (x, y, z) => box(.075, .09, .075, M.clamp, x, y, z);
  for (const y of LIFTS) for (let k = 0; k < 4; k++) { const [x0, z0] = C[k], [x1, z1] = C[(k + 1) % 4], o = k % 2 ? .05 : -.05;
    rod([x0 + (x1 - x0) * -.05, y + o, z0 + (z1 - z0) * -.05], [x1 + (x1 - x0) * .05, y + o, z1 + (z1 - z0) * .05], T); coupler(x0, y + o, z0); }
  // X braces in every lift on every face, set just outside the ledgers
  for (let l = 0; l < 3; l++) { const y0 = LIFTS[l] + .1, y1 = LIFTS[l + 1] - .1;
    for (let k = 0; k < 4; k++) { const [x0, z0] = C[k], [x1, z1] = C[(k + 1) % 4], nx = (x0 + x1) / 2, nz = (z0 + z1) / 2, ox = Math.sign(nx) * .055, oz = Math.sign(nz) * .055;
      rod([x0 + ox, y0, z0 + oz], [x1 + ox, y1, z1 + oz], T); rod([x1 + ox * 1.9, y0, z1 + oz * 1.9], [x0 + ox * 1.9, y1, z0 + oz * 1.9], T);
      for (const [x, y, z] of [[x0, y0, z0], [x1, y1, z1], [x1, y0, z1], [x0, y1, z0]]) coupler(x + ox * 1.3, y, z + oz * 1.3); } }
  // transoms under the deck and the deck itself, overhanging the standards, with toe boards
  for (const z of [-B, -B / 3, B / 3, B]) rod([-1.45, DECK - .02, z], [1.45, DECK - .02, z], T);
  const dk = new THREE.BoxGeometry(2.95, .05, 2.95); { const uv = dk.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.5, uv.getY(i) * 1.5); } dk.translate(0, DECK + .025, 0); put(dk, M.deck);
  const HD = 1.47; for (const [w, d, x, z] of [[2.95, .03, 0, -HD], [2.95, .03, 0, HD], [.03, 2.95, -HD, 0], [.03, 2.95, HD, 0]]) box(w, .22, d, M.board, x, DECK + .16, z);
  // guard: two rails on posts at the deck corners and mid-sides, open where the ladder comes up (+z side, near +x)
  const GP = [[-1.42, -1.42], [0, -1.42], [1.42, -1.42], [1.42, 0], [1.42, 1.42], [0, 1.42], [-1.42, 1.42], [-1.42, 0]];
  for (const [x, z] of GP) rod([x, DECK + .05, z], [x, DECK + 1.08, z], T);
  for (const y of [DECK + .55, DECK + 1.05]) for (let k = 0; k < GP.length; k++) { const a = GP[k], b = GP[(k + 1) % GP.length];
    if (a[1] === 1.42 && b[1] === 1.42 && a[0] > 0) continue;   // the ladder gap
    rod([a[0], y, a[1]], [b[0], y, b[1]], T); }
  // a chain across the ladder gap
  for (let i = 0; i < 14; i++) { const t = i / 13, x = 1.42 - t * 1.42, y = DECK + 1.0 - Math.sin(t * Math.PI) * .12; box(.03, .012, .02, M.clamp, x, y, 1.42); }
  // steel ladder on the +z face, foot on the pad, stiles carried a metre above the deck
  const LX0 = .48, LX1 = .92, LZ = B + .14, top = DECK + 1.05;
  for (const x of [LX0, LX1]) rod([x, .2, LZ + .25], [x, top, LZ], .022, M.tube, 7);
  for (let y = .45; y < DECK; y += .28) { const f = (y - .2) / (top - .2), z = LZ + .25 * (1 - f); rod([LX0, y, z], [LX1, y, z], .014, M.tube, 6); }
  for (const y of [1.6, 3.2, DECK - .1]) { const f = (y - .2) / (top - .2), z = LZ + .25 * (1 - f); rod([LX0, y, z], [LX0, y, B], .016, M.clamp, 6); rod([LX1, y, z], [LX1, y, B], .016, M.clamp, 6); }   // ties back to the scaffold
  // roof: a tube frame on the standards' heads, and a canvas sheet laced to it, sagging a little between, with a short valance all round
  for (let k = 0; k < 4; k++) { const [x0, z0] = C[k], [x1, z1] = C[(k + 1) % 4]; rod([x0 * 1.2, ROOF, z0 * 1.2], [x1 * 1.2, ROOF, z1 * 1.2], T); }
  rod([-B * 1.2, ROOF, 0], [B * 1.2, ROOF, 0], T);
  const cv = new THREE.PlaneGeometry(B * 2.5, B * 2.5, 12, 12); cv.rotateX(-Math.PI / 2);
  { const p = cv.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), sag = .06 * Math.sin(Math.PI * (x / (B * 2.5) + .5)) * Math.abs(Math.sin(Math.PI * (z / (B * 1.25)))); p.setY(i, ROOF + .03 - sag + rr(-.006, .006)); } cv.computeVertexNormals(); }
  put(cv, M.canvas);
  const VAL = .24; for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const g = new THREE.PlaneGeometry(B * 2.5, VAL, 10, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6) * .012);
    g.rotateY(sx ? Math.PI / 2 : 0); g.translate(sx * B * 1.25, ROOF + .03 - VAL / 2, sz * B * 1.25); g.computeVertexNormals(); put(g, M.canvas); }
  for (const [x, z] of C) for (const [dx, dz] of [[.1, 0], [0, .1]]) rod([x * 1.25, ROOF + .02, z * 1.25], [x * 1.2 + dx * Math.sign(x), ROOF - .35, z * 1.2 + dz * Math.sign(z)], .005, M.clamp, 4);   // tie-downs
  // the film camera on its tripod, at the front corner, looking out over the track
  const cx = .78, cz = -.62, base = DECK + .05, head = base + 1.38;
  for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + .4, fx = cx + Math.cos(a) * .55, fz = cz + Math.sin(a) * .55;
    rod([fx, base, fz], [cx, head - .06, cz], .022, M.leg, 6); rod([fx, base, fz], [fx + (cx - fx) * .04, base + .06, fz + (cz - fz) * .04], .026, M.clamp, 6);
    rod([cx + (fx - cx) * .62, base + .5, cz + (fz - cz) * .62], [cx, base + .55, cz], .008, M.clamp, 4); }   // spreader
  rod([cx, head - .08, cz], [cx, head, cz], .06, M.clamp, 12);   // head
  box(.34, .22, .17, M.camera, cx, head + .13, cz);   // body (it faces +x)
  box(.06, .12, .14, M.camera, cx - .2, head + .13, cz);   // motor at the back
  for (const dx of [-.075, .075]) { const g = new THREE.CylinderGeometry(.13, .13, .085, 24); g.rotateX(Math.PI / 2); g.translate(cx + dx, head + .3, cz); put(g, M.camera); }   // the twin-lobe film magazine on top
  box(.06, .06, .08, M.camera, cx, head + .245, cz);
  rod([cx + .17, head + .12, cz], [cx + .3, head + .12, cz], .042, M.lens, 16); rod([cx + .17, head + .12, cz], [cx + .2, head + .12, cz], .05, M.brass, 16);   // lens and its focus ring
  box(.02, .15, .19, M.camera, cx + .34, head + .12, cz);   // matte box
  rod([cx - .12, head + .2, cz + .1], [cx - .26, head + .22, cz + .1], .02, M.camera, 10);   // viewfinder and its eyecup
  rod([cx - .14, head + .08, cz], [cx - .65, head - .05, cz], .012, M.leg, 6);   // pan bar
  // a coil of cable and a film can on the deck
  for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(.18 - i * .012, .009, 5, 18); g.rotateX(Math.PI / 2); g.translate(-.6, base + .012 + i * .016, .7); put(g, M.camera); }
  { const g = new THREE.CylinderGeometry(.19, .19, .06, 20); g.translate(-.9, base + .03, -.8); put(g, M.brass); }
  const parts = []; for (const [m, gs] of lists) parts.push([mergeGeometries(gs), m]);
  return parts;
}
export function cameraTower() { const root = new THREE.Group(); for (const [g, m] of cameraTowerParts()) { const e = new THREE.Mesh(g, m); e.castShadow = e.receiveShadow = true; root.add(e); } return root; }

export function build() {
  const root = cameraTower();
  return {root, name: 'SCAFFOLD CAMERA TOWER', sub: 'Le Mans trackside kit · 3.2 x 7.8 x 3.2 m · ' + countTris(root).toLocaleString() + ' triangles', length: SIZE.d, height: SIZE.h, centre: 3.9};
}
