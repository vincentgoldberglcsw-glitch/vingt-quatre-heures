// Le Mans foliage kit, from the owner's reference picture (2026-12-19): the tall maritime / Scots pine of the Sarthe woods, a young pine, a scrub hedge and a grassy chunk of spectator bank.
//   tall pine   ~16 m: a long bare trunk with a few dead twigs, orange-brown bark going warm higher up, a wide, flat-topped crown in tiers (bark #6E4F3A, needles #2C3B24)
//   young pine  ~10 m: a slim, slightly bent trunk, whorls of layered branches from about 3.5 m (needles #4B5E38)
//   scrub hedge ~4 x 1.6 x 2.2 m: a low, lumpy mass of small-leaved scrub on a bare soil base (#55633B)
//   spectator berm ~5 x 1.1 x 3 m: a grassy bank with one cut face of bare soil (grass #5F703F, soil #9B8669)
// Each is built once, in metres, standing on y = 0, at two levels of detail, and drawn as instances in 150 m tiles; one hidden object switches each tile's detail by its distance from the camera.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// its own seeded numbers, so nothing else in the world moves
let seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const COL = {bark: '#6E4F3A', pine: '#2C3B24', young: '#4B5E38', hedge: '#55633B', grass: '#5F703F', soil: '#9B8669'};

function tex(w, h, draw, {srgb = true, repeat = false} = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// pine bark: deep fissures between grey-brown plates low down, turning to thin, flaking orange bark up in the crown (v runs up the trunk)
const barkTex = () => tex(128, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, h, 0, 0); grd.addColorStop(0, COL.bark); grd.addColorStop(.55, COL.bark); grd.addColorStop(.72, '#8a5634'); grd.addColorStop(1, '#b06a3c');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const y = rnd() * h, low = y / h > .4, x = rnd() * w;
    if (low) { g.fillStyle = rnd() < .55 ? 'rgba(30,20,14,.55)' : 'rgba(150,128,104,.28)'; const ww=rr(1,3),hh=rr(8,40);g.beginPath();g.moveTo(x,y);g.lineTo(x+ww,y+hh*.18);g.lineTo(x+ww*.6,y+hh);g.lineTo(x-ww*.35,y+hh*.72);g.closePath();g.fill(); }
    else { g.fillStyle = rnd() < .5 ? 'rgba(200,120,70,.35)' : 'rgba(70,40,25,.3)'; g.fillRect(x, y, rr(3, 9), rr(2, 6)); } }
}, {repeat: true});
// a spray of pine needles in bundles, pale grey so the material colour sets the green
const needleTex = () => tex(256, 256, (g, w, h) => {
  g.lineCap = 'round';
  for (let k = 0; k < 13; k++) { const cx = rr(36, 220), cy = rr(36, 220), tw = rr(-.6, .6) - Math.PI / 2;   // a twig, and starbursts of paired needles along its end
    g.strokeStyle = 'rgba(70,52,36,.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - Math.cos(tw) * 34, cy - Math.sin(tw) * 34); g.lineTo(cx, cy); g.stroke();
    for (let i = 0; i < 64; i++) { const t = rnd(), sx = cx - Math.cos(tw) * 28 * t, sy = cy - Math.sin(tw) * 28 * t, a = tw + rr(-2.3, 2.3), l = rr(16, 30) * (1 - t * .35), v = rr(110, 255) | 0;
      g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = rr(.9, 1.6); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); g.stroke(); } }
});
// small leathery leaves on twigs (the scrub: gorse, broom, bramble and young oak along the verges)
const leafTex = () => tex(256, 256, (g, w, h) => {
  for (let k = 0; k < 9; k++) { const x0 = rr(30, 226), y0 = rr(30, 226); g.strokeStyle = 'rgba(70,58,40,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + rr(-40, 40), y0 + rr(20, 50)); g.stroke(); }
  for (let i = 0; i < 520; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 118, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, v = rr(110, 255) | 0, s = rr(4, 8);
    g.save(); g.translate(x, y); g.rotate(rnd() * 6.3); g.fillStyle = `rgb(${v},${v},${v * .92 | 0})`; g.beginPath(); g.ellipse(0, 0, s, s * .45, 0, 0, 7); g.fill(); g.restore(); }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(4, 12), 0, 7); g.fill(); }
});
// grass blades with a few seed heads
const grassTex = () => tex(128, 128, (g, w, h) => {
  for (let i = 0; i < 90; i++) { const x = rr(6, 122), t = rr(-24, 24), hh = rr(36, 120), v = rr(120, 255) | 0;
    g.strokeStyle = `rgb(${v},${v},${v * .85 | 0})`; g.lineWidth = rr(1.1, 2.4); g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + t * .2, h - hh * .6, x + t, h - hh); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = '#e6dcb4'; g.beginPath(); g.ellipse(rr(15, 115), rr(10, 40), 2, 6, rr(-.5, .5), 0, 7); g.fill(); }
});
// bare soil: sandy loam with grit and small stones, and a litter of fallen needles (for under the pines)
const soilTex = () => tex(256, 256, (g, w, h) => { g.fillStyle = COL.soil; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = rnd(); g.fillStyle = v < .4 ? 'rgba(90,72,52,.35)' : v < .8 ? 'rgba(200,184,150,.28)' : 'rgba(60,48,36,.5)'; g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(.6, 2.6), 0, 7); g.fill(); } }, {repeat: true});
const litterTex = () => tex(256, 256, (g, w, h) => {
  const grd = g.createRadialGradient(128, 128, 20, 128, 128, 128); grd.addColorStop(0, 'rgba(84,62,42,.95)'); grd.addColorStop(.7, 'rgba(92,70,48,.8)'); grd.addColorStop(1, 'rgba(92,70,48,0)'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.lineCap = 'round'; for (let i = 0; i < 1400; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 110, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, b = rnd() * 6.3, l = rr(4, 10), v = rnd();
    g.strokeStyle = v < .5 ? 'rgba(160,112,70,.8)' : v < .8 ? 'rgba(90,64,42,.8)' : 'rgba(96,104,60,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); }
});

// ---------- geometry ----------
// a tapering limb along a curve; uv runs round it and up it (v0..v1 of the bark texture)
function limb(pts, r0, r1, {sides = 8, segs = 10, v0 = 0, v1 = 1, flare = 0} = {}) {
  const c = new THREE.CatmullRomCurve3(pts), F = c.computeFrenetFrames(segs, false), pos = [], uv = [], idx = [], P = V(0, 0, 0);
  for (let i = 0; i <= segs; i++) { const u = i / segs; c.getPointAt(u, P); const r = r0 + (r1 - r0) * u + flare * Math.max(0, 1 - u * 6) ** 2;
    for (let j = 0; j <= sides; j++) { const a = j / sides * Math.PI * 2, k = r * (1 + .07 * Math.sin(a * 5 + u * 3)), n = F.normals[i], b = F.binormals[i];
      pos.push(P.x + (n.x * Math.cos(a) + b.x * Math.sin(a)) * k, P.y + (n.y * Math.cos(a) + b.y * Math.sin(a)) * k, P.z + (n.z * Math.cos(a) + b.z * Math.sin(a)) * k); uv.push(j / sides * Math.max(1, Math.round(r0 * 8)), v0 + (v1 - v0) * u); } }
  for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}
// a tuft: three crossed cards round a point; their normals lean out from the crown's middle so the mass shades as one
function tufts(list, centre, {flat = .55} = {}) {
  const geos = [];
  for (const [p, s, tilt] of list) for (let k = 0; k < 3; k++) {
    const g = new THREE.PlaneGeometry(s, s * rr(.75, 1)); g.rotateX(-Math.PI / 2 * (k === 0 ? flat + rr(-.2, .2) : rr(0, .25))); g.rotateY(k * Math.PI / 3 + rr(0, 1)); g.rotateZ(tilt * rr(-.4, .4));
    g.translate(p.x, p.y, p.z);
    const n = g.attributes.normal, q = g.attributes.position; for (let i = 0; i < q.count; i++) { const d = V(q.getX(i) - centre.x, (q.getY(i) - centre.y) * 1.4 + .6 * Math.abs(q.getY(i) - centre.y + 1), q.getZ(i) - centre.z).normalize(); n.setXYZ(i, d.x, d.y + .35, d.z); }
    geos.push(g.toNonIndexed());
  }
  return mergeGeometries(geos);
}
const pad = (out, c, rx, ry, rz, n, s) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()); out.push([V(c.x + Math.cos(a) * d * rx, c.y + rr(-1, 1) * ry * (1 - d * .5), c.z + Math.sin(a) * d * rz), s * rr(.8, 1.2), 1]); } };

function tallPine() {
  const bark = [], spots = [], top = 16, lean = V(rr(-.4, .4), 0, rr(-.4, .4));
  const trunkPts = [V(0, 0, 0), V(.08, 3.5, .04), V(lean.x * .4, 7.5, lean.z * .4 - .06), V(lean.x * .8 + .1, 11.5, lean.z * .8), V(lean.x + .05, 15.3, lean.z)];
  const trunkC = new THREE.CatmullRomCurve3(trunkPts), at = h => trunkC.getPointAt(Math.min(1, h / 15.3));
  bark.push(limb(trunkPts, .3, .07, {sides: 10, segs: 16, flare: .16}));
  // dead twigs on the bare trunk
  for (let i = 0; i < 9; i++) { const h = rr(3.5, 9), p = at(h), a = rnd() * 6.283, l = rr(.35, 1.1); bark.push(limb([p, V(p.x + Math.cos(a) * l * .5, p.y - l * .05, p.z + Math.sin(a) * l * .5), V(p.x + Math.cos(a) * l, p.y - rr(-.1, .3), p.z + Math.sin(a) * l)], .035, .008, {sides: 4, segs: 3, v0: .6, v1: .62})); }
  // the crown: main limbs out and up to tiers of flat pads, the top tier widest
  const tiers = [[10.1, 1.8, 2], [11.5, 2.7, 3], [12.8, 3.5, 4], [14.0, 4.0, 5], [15.0, 3.9, 4]]; // mature maritime pine: high, open irregular crown
  for (const [h, reach, n] of tiers) for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rr(-.5, .5), p = at(h), r = reach * rr(.7, 1.05), end = V(p.x + Math.cos(a) * r, Math.min(top - .5, h + r * rr(.25, .5)), p.z + Math.sin(a) * r);
    const mid = V(p.x + Math.cos(a) * r * .5, h + r * .1, p.z + Math.sin(a) * r * .5);
    bark.push(limb([p, mid, end], .11 * (1 - h / 22), .03, {sides: 5, segs: 5, v0: .75, v1: .95}));
    for (let k = 0; k < 2; k++) { const b = a + rr(-1, 1), q = mid.clone().lerp(end, rr(.2, .8)), l = rr(.8, 1.6); bark.push(limb([q, V(q.x + Math.cos(b) * l, q.y + rr(.1, .5), q.z + Math.sin(b) * l)], .028, .01, {sides: 4, segs: 2, v0: .9, v1: .95})); }
    pad(spots, V(end.x, end.y + .25, end.z), r * .48 + .65, .43, r * .48 + .65, Math.round(10 + r * 4), 1.25);
    pad(spots, V(mid.x * .6 + end.x * .4, mid.y + .5, mid.z * .6 + end.z * .4), 1.0, .4, 1.0, 5, 1.05);
  }
  pad(spots, V(lean.x, top - .45, lean.z), 2.8, .42, 2.8, 26, 1.35);   // the flat top
  return {bark: mergeGeometries(bark), leaf: tufts(spots, V(lean.x, 13, lean.z), {flat: .8}), height: top, crown: 4.6};
}
function youngPine() {
  const bark = [], spots = [], top = 10, lean = V(rr(-.35, .35), 0, rr(-.35, .35));
  const trunkPts = [V(0, 0, 0), V(-.05, 2.5, .03), V(lean.x * .5 + .08, 5.5, lean.z * .5), V(lean.x, 9.7, lean.z)];
  const trunkC = new THREE.CatmullRomCurve3(trunkPts), at = h => trunkC.getPointAt(Math.min(1, h / 9.7));
  bark.push(limb(trunkPts, .16, .035, {sides: 8, segs: 12, flare: .08, v0: .1, v1: .8}));
  for (let i = 0; i < 4; i++) { const h = rr(1.5, 3.2), p = at(h), a = rnd() * 6.283; bark.push(limb([p, V(p.x + Math.cos(a) * .5, p.y + .05, p.z + Math.sin(a) * .5)], .025, .006, {sides: 4, segs: 2, v0: .5, v1: .52})); }
  for (let h = 3.6; h < 9.6; h += rr(.75, 1.0)) { const f = (h - 3.6) / 6, reach = 2.45 * (1 - f * .84) + .24, n = 3 + (rnd() * 3 | 0), a0 = rnd() * 6.283;
    for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + rr(-.4, .4), p = at(h), r = reach * rr(.6, 1.1), end = V(p.x + Math.cos(a) * r, h + r * rr(.15, .4), p.z + Math.sin(a) * r), mid = p.clone().lerp(end, .5); mid.y -= .08;
      bark.push(limb([p, mid, end], .05 * (1 - f * .6), .015, {sides: 4, segs: 4, v0: .8, v1: .9}));
      pad(spots, V(end.x * .8 + p.x * .2, end.y + .15, end.z * .8 + p.z * .2), r * .48 + .37, .32, r * .48 + .37, Math.round(6 + r * 3), 1.0); } }
  pad(spots, V(lean.x, top - .3, lean.z), .5, .35, .5, 4, .9);
  return {bark: mergeGeometries(bark), leaf: tufts(spots, V(lean.x, 6.5, lean.z), {flat: .7}), height: top, crown: 2.7};
}
// Reuse the same bark/leaf-card, curved-limb and crown-pad system for broadleaf
// trees. Separate broadleaf geometry preserves the mixed Sarthe woodland and orchard rows.
function broadleaf(){
  const bark=[],spots=[],h=5.4;
  const trunk=[V(0,0,0),V(.06,.85,-.05),V(-.08,1.65,.04),V(.08,2.7,0),V(.12,4.55,.14)];
  bark.push(limb(trunk,.20,.045,{sides:9,segs:12,flare:.12}));
  for(let i=0;i<9;i++){
    const a=i*2.39996+rr(-.25,.25),tier=i%3,base=V(.02,1.4+tier*.65,0),reach=(2.0-tier*.30)*rr(.8,1.15);
    const mid=V(Math.cos(a)*reach*.48,base.y+.58,Math.sin(a)*reach*.48);
    const end=V(Math.cos(a)*reach,base.y+1.15+rr(0,.55),Math.sin(a)*reach);
    bark.push(limb([base,mid,end],.075-tier*.012,.016,{sides:6,segs:6}));
    for(let j=0;j<3;j++){
      const d=a+(j-1)*.65,tip=V(end.x+Math.cos(d)*.65,end.y+rr(.3,.8),end.z+Math.sin(d)*.65);
      bark.push(limb([mid.clone().lerp(end,.65),end,tip],.025,.007,{sides:4,segs:3}));
      pad(spots,tip,.86,.50,.86,10,.86);
    }
  }
  pad(spots,V(.1,4.8,.1),1.1,.55,1.1,20,.95);
  return {bark:mergeGeometries(bark),leaf:tufts(spots,V(0,3.4,0),{flat:.35}),height:h};
}
// a low ellipsoid of cards round a few twiggy stems, on a mound of bare soil
function scrub() {
  const bark = [], spots = [], blobs = [[-1.1, .7, .1, 1.0, .65, .9], [.2, .8, -.2, 1.2, .75, 1.0], [1.2, .62, .25, .9, .55, .8], [-.3, .55, .6, 1.1, .5, .6], [.6, .5, -.7, .9, .45, .5]];
  for (const [x, y, z, rx, ry, rz] of blobs) { for (let i = 0; i < 5; i++) { const a = rnd() * 6.3, p = V(x + rr(-.3, .3), .15, z + rr(-.3, .3)); bark.push(limb([p, V(p.x + Math.cos(a) * .3, y, p.z + Math.sin(a) * .3), V(p.x + Math.cos(a) * rx * .8, y + ry * .6, p.z + Math.sin(a) * rz * .8)], .03, .008, {sides: 4, segs: 3, v0: .5, v1: .55})); }
    for (let i = 0; i < 46; i++) { const u = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)); if (u.lengthSq() > 1) { i--; continue; } const k = Math.pow(u.length(), .4) / (u.length() || 1); spots.push([V(x + u.x * k * rx, y + u.y * k * ry, z + u.z * k * rz), rr(.55, .85), 2]); } }
  const core = new THREE.IcosahedronGeometry(1, 1); core.scale(1.7, .55, .85); core.translate(0, .62, 0);
  return {bark: mergeGeometries(bark), leaf: tufts(spots, V(0, .3, 0), {flat: .3}), core, height: 1.6};
}
// the soil base: a flattened, lumpy disc
function mound(rx, rz, h, n = 20) {
  const g = new THREE.CircleGeometry(1, n, 0, Math.PI * 2); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z), a = Math.atan2(z, x), w = 1 + .08 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 9); p.setXYZ(i, x * rx * w, h * (1 - d * d) * (d < 1 ? 1 : 0) + .01, z * rz * w); }
  g.computeVertexNormals(); return g;
}
// the bank: a grassy top falling away on three sides, the fourth (x = -2.5) cut straight down to show the soil
function berm(nx = 26, nz = 14) {
  const W = 5, D = 3, H = 1.1, hgt = (x, z) => { const ex = Math.min(1, (W / 2 - x) / 1.4), ez = Math.min(1, (D / 2 - Math.abs(z)) / .9); return H * Math.sqrt(Math.max(0, ex)) * Math.sqrt(Math.max(0, ez)) * (1 + .05 * Math.sin(x * 3.1 + z * 2.2) + .04 * Math.sin(z * 5.3 - x)); };
  const top = new THREE.PlaneGeometry(W, D, nx, nz); top.rotateX(-Math.PI / 2);
  const p = top.attributes.position, col = [], gc = new THREE.Color(COL.grass), sc = new THREE.Color(COL.soil);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = hgt(x, z); p.setY(i, y); const bare = Math.max(0, Math.sin(x * 2.3 + z * 3.7) * Math.sin(z * 1.9 - x * .7)) * .6 + (y < .12 ? .5 : 0); const c = gc.clone().lerp(sc, Math.min(1, bare)); const v=.94+.075*Math.sin(x*1.63+z*.71)+.045*Math.sin(z*4.1-x*2.7);c.multiplyScalar(v);col.push(c.r, c.g, c.b); }
  top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); top.computeVertexNormals();
  // the cut face at the -x end, from the bank's profile down to the ground
  const face = [], fuv = []; for (let j = 0; j < nz; j++) { const z0 = -D / 2 + D * j / nz, z1 = z0 + D / nz, x = -W / 2, y0 = hgt(x, z0), y1 = hgt(x, z1);
    face.push(x, 0, z0, x, y0, z0, x, y1, z1, x, 0, z0, x, y1, z1, x, 0, z1); fuv.push(z0 / 2, 0, z0 / 2, y0 / 2, z1 / 2, y1 / 2, z0 / 2, 0, z1 / 2, y1 / 2, z1 / 2, 0); }
  const cut = new THREE.BufferGeometry(); cut.setAttribute('position', new THREE.Float32BufferAttribute(face, 3)); cut.setAttribute('uv', new THREE.Float32BufferAttribute(fuv, 2)); cut.computeVertexNormals();
  const grass = []; for (let i = 0; i < 70; i++) { const x = rr(-2.3, 2.3), z = rr(-1.3, 1.3), y = hgt(x, z); if (y < .15) continue; grass.push([V(x, y + .12, z), rr(.35, .55), 0]); }
  const gg = []; for (const [q, s] of grass) for (let k = 0; k < 2; k++) { const g = new THREE.PlaneGeometry(s * 1.4, s).translate(0, s / 2 - .12, 0); g.rotateY(k * Math.PI / 2 + rr(0, 1.5)); g.translate(q.x, q.y, q.z); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); gg.push(g); }
  return {top, cut, tufts: mergeGeometries(gg), height: H};
}

// ---------- the kit: materials and both levels of detail for each kind ----------
let KIT = null;
export function foliageKit() {
  if (KIT) return KIT;
  seed = 11;
  const std = o => new THREE.MeshStandardMaterial({roughness: .95, ...o});
  const barkT = barkTex(), needleT = needleTex(), leafT = leafTex(), grassT = grassTex(), soilT = soilTex(), litterT = litterTex();
  const M = {
    bark: std({map: barkT, bumpMap: barkT, bumpScale: .025, color: 0xffffff}),
    pine: std({map: needleT, color: COL.pine, alphaTest: .45, side: THREE.DoubleSide, roughness: .85}),
    young: std({map: needleT, color: COL.young, alphaTest: .45, side: THREE.DoubleSide, roughness: .85}),
    hedge: std({map: leafT, color: COL.hedge, alphaTest: .45, side: THREE.DoubleSide, roughness: .8}),
    hedgeCore: std({color: new THREE.Color(COL.hedge).multiplyScalar(.62)}),
    grassTop: std({vertexColors: true, map: soilT, color: 0xffffff}),
    soil: std({map: soilT, color: 0xffffff}),
    tuft: std({map: grassT, color: COL.grass, alphaTest: .4, side: THREE.DoubleSide}),
    litter: std({map: litterT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}),
  };
  // the soil texture is pale enough that it only mottles the grass colours
  M.grassTop.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + 'diffuseColor.rgb = vColor * (.7 + .3 * dot(texture2D(map, vMapUv).rgb, vec3(.333)) / .24);'); };
  for (const m of Object.values(M)) m.userData.vqhWear = 'foliage';   // the car-wear shader is not for plants
  // Low-detail foliage: asymmetrical, layered crown volumes rather than a single crossed-card slab.
  // Same two instanced parts per tree; deterministic offsets do not consume the kit RNG.
  const crownCards = (clusters) => {
    const cards = [];
    for (const [x,y,z,rx,ry,rz,phase] of clusters) {
      for (let k=0;k<4;k++) {
        const a=phase+k*Math.PI/4;
        const r=Math.hypot(rx*Math.cos(a),rz*Math.sin(a));
        const g=new THREE.PlaneGeometry(2*r,2*ry);
        g.rotateY(a);g.translate(x,y,z);cards.push(g);
      }
      const cap=new THREE.PlaneGeometry(2*rx,2*rz);
      cap.rotateX(-Math.PI/2);cap.translate(x,y+ry*.38,z);cards.push(cap);
    }
    return mergeGeometries(cards);
  };
  const farTree = (h, crownY, crownR, thick, flatTop, isBroad=false) => {
    const t=new THREE.CylinderGeometry(thick*.3,thick,h*.97,5,1,true).translate(0,h*.485,0);
    const r=crownR;
    const clusters=isBroad ? [
      [-r*.29,crownY-r*.09,r*.13,r*.72,r*.58,r*.72,.18],
      [r*.32,crownY+r*.03,-r*.18,r*.65,r*.63,r*.72,.62],
      [r*.01,crownY+r*.25,r*.05,r*.70,r*.48,r*.67,1.02]
    ] : flatTop ? [
      [-r*.24,crownY-r*.17,r*.09,r*.73,r*.35,r*.76,.12],
      [r*.25,crownY+r*.01,-r*.16,r*.73,r*.40,r*.70,.54],
      [0,crownY+r*.20,r*.06,r*.69,r*.30,r*.65,.96]
    ] : [
      [0,crownY-r*.73,0,r*1.04,r*.45,r*.96,.14],
      [r*.08,crownY-r*.05,-r*.06,r*.76,r*.51,r*.72,.52],
      [-r*.04,crownY+r*.78,r*.04,r*.45,r*.57,r*.43,.92]
    ];
    return {bark:t,leaf:crownCards(clusters)};
  };
  // A low scrub bank at distance: actual alpha-tested leaf clusters, not an opaque enlarged ico sphere.
  const farHedge=crownCards([
    [-1.07,.65,.12,1.02,.58,.80,.21],
    [.05,.78,-.13,1.14,.68,.91,.68],
    [1.13,.60,.15,.91,.53,.76,1.07]
  ]);
  const tall = tallPine(), young = youngPine(), hedge = scrub(), bank = berm(), lowBank = berm(8, 5);
  const ftall = farTree(16, 13.9, 4.3, .3, true), fyoung = farTree(10, 6.5, 2.2, .16, false);
  const broad=broadleaf(), fbroad=farTree(5.4,3.65,2.45,.20,false,true);
  M.broad=std({map:leafT,color:0x49613a,alphaTest:.43,side:THREE.DoubleSide,roughness:.9});
  M.broad.userData.vqhWear='foliage';
  const litter = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2).translate(0, .03, 0);
  KIT = {M, kinds: {
    pine: {near: 170, lod: [[[tall.bark, M.bark], [tall.leaf, M.pine], [litter.clone().scale(2.5, 1, 2.5), M.litter]], [[ftall.bark, M.bark], [ftall.leaf, M.pine]]]},
    young: {near: 120, lod: [[[young.bark, M.bark], [young.leaf, M.young], [litter.clone().scale(1.7, 1, 1.7), M.litter]], [[fyoung.bark, M.bark], [fyoung.leaf, M.young]]]},
    broad: {near: 115, lod: [[[broad.bark,M.bark],[broad.leaf,M.broad]],[[fbroad.bark,M.bark],[fbroad.leaf,M.broad]]]},
    hedge: {near: 90, lod: [[[hedge.bark, M.bark], [hedge.leaf, M.hedge], [hedge.core, M.hedgeCore], [mound(2.15, 1.25, .18), M.soil]], [[farHedge, M.hedge], [mound(2.15, 1.25, .18, 10), M.soil]]]},
    berm: {near: 110, lod: [[[bank.top, M.grassTop], [bank.cut, M.soil], [bank.tufts, M.tuft]], [[lowBank.top, M.grassTop], [lowBank.cut, M.soil]]]},
  }};
  return KIT;
}
export const triangles = g => (g.index ? g.index.count : g.attributes.position.count) / 3;

// ---------- planting: instances in tiles, near and far versions switched by distance ----------
// list items: [x, y, z, yaw, scale]. Returns {objects, count, update(camera)}.
export function plantFoliage(scene, plan, {cell = 150} = {}) {
  const {kinds} = foliageKit(), tiles = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
  let n = 0;
  for (const [kind, list] of Object.entries(plan)) { if (!list?.length) continue; const K = kinds[kind], groups = new Map();
    for (const it of list) { const key = Math.floor(it[0] / cell) + ',' + Math.floor(it[2] / cell); let g = groups.get(key); if (!g) groups.set(key, g = []); g.push(it); }
    for (const items of groups.values()) { const t = {near: K.near, centre: new THREE.Vector3(), levels: []}; for (const it of items) t.centre.add(p.set(it[0], it[1], it[2])); t.centre.divideScalar(items.length);
      K.lod.forEach((parts, L) => { const ims = parts.map(([geo, mat]) => { const im = new THREE.InstancedMesh(geo, mat, items.length);
          items.forEach((it, i) => { q.setFromAxisAngle(Y, it[3] || 0); const k = it[4] || 1; im.setMatrixAt(i, m4.compose(p.set(it[0], it[1], it[2]), q, s.set(k, k, k))); if (!mat.transparent) { const v = 1 + ((Math.sin(it[0] * 12.9898 + it[2] * 78.233) * 43758.5453 % 1 + 1) % 1 - .5) * .24; im.setColorAt(i, c.setRGB(v, v, v * .96)); } });
          im.castShadow = !mat.transparent; im.receiveShadow = true; im.computeBoundingSphere(); im.visible = L === 1; scene.add(im); return im; });
        t.levels.push(ims); });
      tiles.push(t); n += items.length; } }
  // a hidden, always-drawn object: before each frame it shows each tile near or far by its distance from the camera that is drawing
  const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)), new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false, depthTest: false}));
  probe.frustumCulled = false; probe.renderOrder = -1e9;
  const update = cam => { const cp = cam.position; for (const t of tiles) { const near = cp.distanceTo(t.centre) < t.near + 75; if (t.levels[0][0].visible === near) continue; for (const im of t.levels[0]) im.visible = near; for (const im of t.levels[1]) im.visible = !near; } };
  probe.onBeforeRender = (r, sc, cam) => { if (cam.isPerspectiveCamera) update(cam); };
  scene.add(probe);
  return {count: n, tiles, update, probe};
}

// ---------- model preview: the four laid out in a row, as in the reference picture ----------
export function build() {
  const root = new THREE.Group(), {kinds} = foliageKit();
  const place = (kind, z, ry = 0, L = 0) => { const g = new THREE.Group(); g.position.z = z; g.rotation.y = ry; for (const [geo, mat] of kinds[kind].lod[L]) { const m = new THREE.Mesh(geo, mat); m.castShadow = !mat.transparent; m.receiveShadow = true; g.add(m); } root.add(g); return g; };
  place('pine', 9.5); place('young', 1.8, .6); place('hedge', -4.6, Math.PI / 2); place('berm', -10.8, Math.PI / 2);
  let tris = []; for (const [k, K] of Object.entries(kinds)) tris.push(k + ' ' + K.lod.map(parts => Math.round(parts.reduce((a, [g]) => a + triangles(g), 0))).join('/'));
  return {root, name: 'LE MANS FOLIAGE KIT', sub: 'tall pine · young pine · scrub hedge · spectator bank — triangles near/far: ' + tris.join(', '), length: 26, height: 16.5, centre: 7.5};
}
