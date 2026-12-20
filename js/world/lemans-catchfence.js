// Armco with a chain-link catch fence, from the owner's sheet KIT_ENV_EuroTrack_002 (picture 18, centre right).
//   8 m long x 3.4 m high x 1.2 m deep: a double-rail galvanised Armco (#8C9094, rust #6E4530) bolted through spacer blocks to square wooden posts,
//   a concrete sill with packed dirt on top and a concrete block at one end; behind it steel fence posts every 3.8-4 m, cranked over towards the track at the top,
//   chain-link between them and three barbed strands along the cranks.
// Frame: z along the barrier, +x faces the track, y up, standing on y = 0.
// The game keeps its own instanced Armco and only adds the fence behind it: fenceKit() gives one 4 m span (post, mesh, top rail, strands) for instancing.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {COL, reseed, rr, railTex, wBeamLoop, sweepThin, timberTex, concreteTex, dirtTex, chainTex, std, countTris} from './trackside-common.js';

const POST_X = -.42, CRANK = .55, POST_H = 2.95, MESH_Y0 = .22, MESH_Y1 = 2.9;
let MATS = null;
export function fenceMats() {
  if (MATS) return MATS;
  reseed(41);
  const rail = railTex(), chain = chainTex(), steelT = railTex();
  MATS = {
    rail: std({map: rail, color: 0xf0f0ee, metalness: .2, roughness: .55, envMapIntensity: .45, side: THREE.DoubleSide}),
    steel: std({map: steelT, color: 0xc8cac8, metalness: .35, roughness: .55, envMapIntensity: .5}),
    chain: std({map: chain, color: 0xc4c8c6, metalness: .55, roughness: .45, alphaTest: .42, side: THREE.DoubleSide}),
    wire: std({color: 0x8d908e, metalness: .7, roughness: .4}),
    timber: std({map: timberTex(), color: 0xffffff, roughness: .92}),
    concrete: std({map: concreteTex(), color: 0xb4b0a8, roughness: .95}),
    dirt: std({map: dirtTex(), color: 0xffffff, roughness: 1}),
    bolt: std({color: 0x5b5048, metalness: .6, roughness: .6}),
  };
  return MATS;
}

// one span of fence: the post at z = 0 and the run to z = len (the next post belongs to the next span). barbs: the little twisted points along the strands (left out of the game's instanced version)
export function fenceSpan(len = 4, {barbs = true, seg = 10} = {}) {
  const steel = [], wire = [];
  const tube = (pts, r, s = seg) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0); return new THREE.TubeGeometry(c, Math.max(2, pts.length * 3), r, s, false); };
  const rod = (a, b, r, s = 5) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r, r, L, s, 1, true); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); g.translate(A.x, A.y, A.z); return g; };
  const ck = Math.SQRT1_2 * CRANK, top = [POST_X + ck, POST_H + ck];
  // the post: straight up, a short bend, then the crank over towards the track, closed by a cap
  steel.push(tube([[POST_X, .16, 0], [POST_X, POST_H - .06, 0], [POST_X + .02, POST_H + .02, 0], [top[0], top[1], 0]], .03));
  steel.push(new THREE.CylinderGeometry(.034, .034, .03, seg).translate(top[0], top[1] + .005, 0).rotateZ(0));
  steel.push(new THREE.CylinderGeometry(.06, .07, .02, seg).translate(POST_X, .17, 0));   // base plate collar
  // the top rail through the post heads, and the tension wire along the bottom of the mesh
  steel.push(rod([POST_X + .035, MESH_Y1, 0], [POST_X + .035, MESH_Y1, len], .021, 8));
  wire.push(rod([POST_X + .035, MESH_Y0, 0], [POST_X + .035, MESH_Y0, len], .004, 4));
  for (let y = MESH_Y0 + .38; y < MESH_Y1 - .1; y += .38) wire.push(rod([POST_X + .04, y, 0], [POST_X + .04, y, len], .0028, 4));   // line wires across the mesh face, as in the picture
  // clips holding the mesh to the post
  for (let y = .5; y < MESH_Y1; y += .6) steel.push(new THREE.TorusGeometry(.036, .005, 4, 8).rotateX(Math.PI / 2).translate(POST_X, y, 0));
  // three barbed strands along the crank
  for (const f of [.36, .68, 1]) { const x = POST_X + .02 + (ck - .02) * f, y = POST_H + .02 + (ck - .02) * f - (f === 1 ? .02 : 0);
    wire.push(rod([x, y, 0], [x, y, len], .0028, 4));
    if (barbs) for (let z = .09; z < len; z += .12) { const a = rr(0, 6.283);
      for (const s of [0, Math.PI / 2]) { const dx = Math.cos(a + s) * .022, dy = Math.sin(a + s) * .022; wire.push(rod([x - dx, y - dy, z - .01], [x + dx, y + dy, z + .01], .0016, 3)); } } }
  const mesh = new THREE.PlaneGeometry(len, MESH_Y1 - MESH_Y0); mesh.rotateY(Math.PI / 2); mesh.translate(POST_X + .035, (MESH_Y0 + MESH_Y1) / 2, len / 2);
  const uv = mesh.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / .4, uv.getY(i) * (MESH_Y1 - MESH_Y0) / .4);
  return {steel: mergeGeometries(steel.map(g => g.toNonIndexed())), wire: mergeGeometries(wire.map(g => g.toNonIndexed())), mesh};
}
// a lone end post (closes a run)
export function fencePost(seg = 10) { const s = fenceSpan(.01, {barbs: false, seg}); return s.steel; }

// for the game: one 4 m span as [geometry, material] pairs, to be instanced and stretched along each Armco section
export function fenceKit() {
  const M = fenceMats(), s = fenceSpan(4, {barbs: false, seg: 7});
  return {parts: [[s.steel, M.steel], [s.wire, M.wire], [s.mesh, M.chain]], post: [fencePost(7), M.steel], len: 4, M};
}

// ---------- the whole 8 m piece, for the model preview ----------
export function catchFence({len = 8} = {}) {
  const M = fenceMats(), root = new THREE.Group(), add = (g, m, x = 0, y = 0, z = 0) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = m !== M.chain || true; e.receiveShadow = true; root.add(e); return e; };
  const SILL = .16, z0 = -len / 2;
  // the concrete sill, with a slightly ragged dirt top
  const sill = new THREE.BoxGeometry(1.2, SILL, len); { const uv = sill.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * .5); }
  add(sill, M.concrete, 0, SILL / 2, 0);
  const dirt = new THREE.PlaneGeometry(1.1, len - .08, 6, 24); dirt.rotateX(-Math.PI / 2); { const p = dirt.attributes.position, uv = dirt.attributes.uv; for (let i = 0; i < p.count; i++) { p.setY(i, Math.max(0, .012 + Math.sin(p.getX(i) * 9 + p.getZ(i) * 3.1) * .008 + Math.sin(p.getZ(i) * 7.7) * .006)); uv.setXY(i, uv.getX(i) * 1.1, uv.getY(i) * len / 2); } dirt.computeVertexNormals(); }
  add(dirt, M.dirt, 0, SILL + .001, 0);
  add(new THREE.BoxGeometry(.16, .07, len), M.concrete, .52, SILL + .035, 0);   // kerb lip along the track edge of the sill
  // concrete end block at the start of the rail
  const blk = new THREE.BoxGeometry(.5, 1.0, .55); add(blk, M.concrete, .22, SILL + .5, len / 2 - .42);
  // Armco: two W-beams bolted through spacer blocks to the wooden posts (every 2 m)
  const rz0 = z0 + .45, rz1 = len / 2 - .72, prof = wBeamLoop();
  for (const yc of [.37, .69]) { const g = sweepThin(prof, rz1 - rz0); add(g, M.rail, .28, SILL + yc, rz0); }
  for (let z = rz0 + .35; z < rz1; z += 2) {
    add(new THREE.BoxGeometry(.15, 1.0, .2), M.timber, .1, SILL + .5, z);   // post (silvered softwood)
    add(new THREE.BoxGeometry(.11, .7, .15), M.timber, .225, SILL + .53, z);   // spacer block behind the rails
    for (const yc of [.37, .69]) add(new THREE.CylinderGeometry(.018, .018, .014, 8).rotateZ(Math.PI / 2), M.bolt, .285, SILL + yc, z);   // post bolt through the valley
  }
  for (const z of [rz0 + .04, rz0 + 4.04, rz1 - .04].filter(z => z < rz1)) for (const yc of [.37, .69]) for (const dy of [-.09, .09]) for (const dz of [-.06, .06]) add(new THREE.CylinderGeometry(.011, .011, .012, 6).rotateZ(Math.PI / 2), M.bolt, .3 + (Math.abs(dy) > .05 ? .07 : 0), SILL + yc + dy, z + dz);   // splice bolts on the crests
  // fence: two spans and the closing post
  const sp = Math.min(4, (len - .4) / 2), spans = Math.round((len - .4) / sp);
  for (let k = 0; k < spans; k++) { const s = fenceSpan(sp); const zs = z0 + .2 + k * sp; add(s.steel, M.steel, 0, 0, zs); add(s.wire, M.wire, 0, 0, zs); add(s.mesh, M.chain, 0, 0, zs); }
  add(fencePost(), M.steel, 0, 0, z0 + .2 + spans * sp);
  return root;
}

export function build() {
  const root = catchFence();
  return {root, name: 'ARMCO + CHAIN-LINK CATCH FENCE', sub: 'Le Mans trackside kit · 8 x 3.4 x 1.2 m · ' + countTris(root).toLocaleString() + ' triangles (game span: ' + gameTris() + ' per 4 m)', length: 8.4, height: 3.6, centre: 1.7};
}
export function gameTris() { const k = fenceKit(); let n = 0; for (const [g] of k.parts) n += (g.index ? g.index.count : g.attributes.position.count) / 3; return Math.round(n); }
export {COL};
