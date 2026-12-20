// SHELL Armco section, from the owner's sheet KIT_ENV_EuroTrack_002 (picture 17, left).
//   A three-rail galvanised Armco (#8C9094, rust #6E4530) on square wooden posts and a low concrete slab, with an enamelled sheet-steel board across the upper two rails:
//   yellow, a thin red border, SHELL in red at each end, and in the middle a red square with the yellow shell emblem and SHELL across it. Worn, chipped and rust-spotted.
//   About 4.4 m long x 1.2 m high x 0.75 m deep (the sheet gives no size; taken from the picture against the 1.2 m posts' proportion).
// Frame: z along the barrier, +x faces the track, y up, on y = 0.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {reseed, rnd, rr, tex, railTex, wBeamLoop, sweepThin, timberTex, concreteTex, dirtTex, std, countTris} from './trackside-common.js';

export const SIZE = {len: 4.4, height: 1.2, depth: .75};
const YEL = '#e8b81f', RED = '#c8281e';

// the shell emblem: a scallop with a scalloped top edge, ribs fanning from the hinge and two small ears at the base
function pecten(g, cx, cy, s, fill, line) {
  const ribs = 7, top = cy - s * .5, base = cy + s * .42, R = s * .52;
  g.beginPath(); g.moveTo(cx - s * .16, base);
  g.lineTo(cx - s * .2, base - s * .07); g.lineTo(cx - s * .36, base - s * .1);   // left ear
  for (let i = 0; i <= ribs; i++) { const a = Math.PI * (1.05 + i / ribs * .9), a2 = Math.PI * (1.05 + (i + .5) / ribs * .9), x = cx + Math.cos(a) * R, y = cy + s * .3 + Math.sin(a) * R * 1.05;
    if (i === 0) g.lineTo(x, y); else g.quadraticCurveTo(cx + Math.cos(a - .9 * Math.PI / ribs / 2) * R * 1.09, cy + s * .3 + Math.sin(a - .9 * Math.PI / ribs / 2) * R * 1.14, x, y); void a2; }
  g.lineTo(cx + s * .36, base - s * .1); g.lineTo(cx + s * .2, base - s * .07); g.lineTo(cx + s * .16, base); g.closePath();
  g.fillStyle = fill; g.fill(); g.lineWidth = s * .035; g.strokeStyle = line; g.stroke();
  g.save(); g.clip(); g.lineWidth = s * .03; g.strokeStyle = line;
  for (let i = 0; i <= ribs; i++) { const a = Math.PI * (1.05 + i / ribs * .9); g.beginPath(); g.moveTo(cx, base - s * .04); g.lineTo(cx + Math.cos(a) * R * 1.2, cy + s * .3 + Math.sin(a) * R * 1.25); g.stroke(); }
  g.restore(); void top;
}
const boardTex = () => tex(2048, 280, (g, w, h) => {
  g.fillStyle = YEL; g.fillRect(0, 0, w, h);
  g.strokeStyle = RED; g.lineWidth = 9; g.strokeRect(14, 14, w - 28, h - 28);
  const sq = h * 1.06, x0 = w / 2 - sq / 2;
  g.fillStyle = RED; g.fillRect(x0, 0, sq, h);
  pecten(g, w / 2, h * .48, h * .78, YEL, RED);
  g.fillStyle = RED; g.font = `900 ${h * .17}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SHELL', w / 2, h * .67);
  g.font = `900 ${h * .64}px Arial Black, Arial`; g.textBaseline = 'alphabetic';
  for (const cx of [x0 / 2 + 6, w - x0 / 2 - 6]) { g.save(); g.translate(cx, h * .76); g.scale(.98, 1); g.fillText('SHELL', 0, 0, x0 - 70); g.restore(); }
  // forty years of weather: faded patches, scratches, chipped enamel with rust in it, a dirty lower edge
  for (let i = 0; i < 30; i++) { const x = rnd() * w, y = rnd() * h, r = rr(20, 120), grd = g.createRadialGradient(x, y, 2, x, y, r); grd.addColorStop(0, 'rgba(240,230,200,.16)'); grd.addColorStop(1, 'rgba(240,230,200,0)'); g.fillStyle = grd; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${rnd() < .5 ? '250,240,220' : '70,50,30'},${rr(.1, .3)})`; g.lineWidth = rr(.6, 1.6); const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-40, 40), y + rr(-6, 6)); g.stroke(); }
  for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() < .5 ? rr(0, 26) : rnd() < .6 ? rr(h - 30, h) : rnd() * h, r = rr(2, 9);
    g.fillStyle = 'rgba(214,210,196,.9)'; g.beginPath(); g.ellipse(x, y, r * 1.4, r, rnd() * 3, 0, 7); g.fill();
    g.fillStyle = `rgba(110,69,48,${rr(.5, .9)})`; g.beginPath(); g.ellipse(x, y, r * .8, r * .55, rnd() * 3, 0, 7); g.fill();
    if (rnd() < .4) { const grd = g.createLinearGradient(0, y, 0, y + rr(20, 60)); grd.addColorStop(0, 'rgba(110,69,48,.5)'); grd.addColorStop(1, 'rgba(110,69,48,0)'); g.fillStyle = grd; g.fillRect(x - 2, y, rr(2, 5), 60); } }
  const grd = g.createLinearGradient(0, h, 0, h * .6); grd.addColorStop(0, 'rgba(90,70,48,.4)'); grd.addColorStop(1, 'rgba(90,70,48,0)'); g.fillStyle = grd; g.fillRect(0, h * .6, w, h * .4);
});

let MATS = null;
export function shellMats() {
  if (MATS) return MATS;
  reseed(57);
  MATS = {
    rail: std({map: railTex(), color: 0xf0f0ee, metalness: .2, roughness: .55, envMapIntensity: .45, side: THREE.DoubleSide}),
    board: std({map: boardTex(), roughness: .5, metalness: .1}),
    boardBack: std({color: 0x7c7a72, metalness: .4, roughness: .6, map: railTex()}),
    timber: std({map: timberTex('#665a4a'), color: 0xffffff, roughness: .92}),
    concrete: std({map: concreteTex(), color: 0xb4b0a8, roughness: .95}),
    dirt: std({map: dirtTex(), color: 0xffffff, roughness: 1}),
    bolt: std({color: 0x5b5048, metalness: .6, roughness: .6}),
  };
  return MATS;
}

// the whole section; parts are merged per material so the game can draw it as a handful of instanced meshes
export function shellArmcoParts() {
  const M = shellMats(), L = SIZE.len, lists = new Map(), put = (g, m, x = 0, y = 0, z = 0) => { g = g.index ? g.toNonIndexed() : g; g.translate(x, y, z); if (!lists.has(m)) lists.set(m, []); lists.get(m).push(g); };
  const SL = .12, z0 = -L / 2;
  const slab = new THREE.BoxGeometry(.75, SL, L + .5); { const uv = slab.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.4, uv.getY(i) * .4); } put(slab, M.concrete, 0, SL / 2, 0);
  const dirt = new THREE.PlaneGeometry(.66, L + .4, 4, 16); dirt.rotateX(-Math.PI / 2); { const p = dirt.attributes.position, uv = dirt.attributes.uv; for (let i = 0; i < p.count; i++) { p.setY(i, Math.max(0, .01 + Math.sin(p.getX(i) * 11 + p.getZ(i) * 2.7) * .007)); uv.setXY(i, uv.getX(i) * .7, uv.getY(i) * (L + .4) / 2); } dirt.computeVertexNormals(); }
  put(dirt, M.dirt, 0, SL + .001, 0);
  // three W-beams, the posts (every 1.9 m, standing a hand above the top rail) and their spacer blocks
  const prof = wBeamLoop(), RY = [.3, .6, .9];
  for (const y of RY) put(sweepThin(prof, L), M.rail, .2, SL + y, z0);
  for (const z of [z0 + .3, 0, L / 2 - .3]) {
    put(new THREE.BoxGeometry(.15, 1.18, .15), M.timber, -.02, SL + .59, z);
    put(new THREE.BoxGeometry(.1, .98, .13), M.timber, .1, SL + .6, z);
    for (const y of RY) put(new THREE.CylinderGeometry(.018, .018, .016, 8).rotateZ(Math.PI / 2), M.bolt, .21, SL + y, z);
  }
  // the board: an enamelled steel sheet with a folded edge, held to the crests of the top two rails by four straps
  const BW = 3.45, BH = .5, BY = SL + .75, BX = .3;
  const face = new THREE.PlaneGeometry(BW, BH); face.rotateY(Math.PI / 2); put(face, M.board, BX + .012, BY, 0);
  const back = new THREE.BoxGeometry(.012, BH + .012, BW + .012); put(back, M.boardBack, BX + .004, BY, 0);
  for (const dz of [-1.4, -.5, .5, 1.4]) for (const dy of [-.17, .17]) put(new THREE.CylinderGeometry(.009, .009, .012, 6).rotateZ(Math.PI / 2), M.bolt, BX + .018, BY + dy, dz);
  const parts = []; for (const [m, gs] of lists) parts.push([mergeGeometries(gs), m]);
  return parts;
}
export function shellArmco() { const root = new THREE.Group(); for (const [g, m] of shellArmcoParts()) { const e = new THREE.Mesh(g, m); e.castShadow = e.receiveShadow = true; root.add(e); } return root; }

export function build() {
  const root = shellArmco();
  return {root, name: 'SHELL ARMCO SECTION', sub: 'Le Mans trackside kit · ' + SIZE.len + ' x ' + SIZE.height + ' x ' + SIZE.depth + ' m · ' + countTris(root).toLocaleString() + ' triangles', length: 5, height: 1.3, centre: .6};
}
