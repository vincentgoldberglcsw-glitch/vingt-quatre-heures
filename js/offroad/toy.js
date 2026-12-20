// The cast-iron toy racer, from the owner's turntable photos: a solid iron streamliner like a miniature land-speed car. A long rounded nose with a ribbed
// brass-painted grille at each side of a centre ridge, rows of domed bumps along the bonnet, one open cockpit with a red-helmeted driver in a blue jacket,
// leaf-shaped fenders standing out beside the wheels, a tall back-swept shark fin for a tail, and big bare iron wheels with eight round cut-outs on plain axles.
import * as THREE from 'three';
import {PI, phys, grain, makeKit, curve, rnd} from './kit.js';

const ZF = 1.2, ZR = -1.15, WX = .86, WR = .46, WHALF = .06, NOSE = 2.0, TAIL = -2.0;
const sm = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// half-width, top and belly of the hull along its length
const W = curve([[-2.0, .05], [-1.9, .16], [-1.6, .3], [-1.0, .4], [0, .43], [1.0, .43], [1.5, .4], [1.8, .3], [1.93, .17], [2.0, .05]]),
  YT = curve([[-2.0, .5], [-1.8, .6], [-1.2, .75], [-.7, .83], [-.2, .8], [.4, .82], [1.0, .8], [1.6, .74], [1.9, .62], [2.0, .5]]),
  YB = curve([[-2.0, .42], [-1.8, .32], [-1.0, .27], [1.0, .27], [1.8, .3], [2.0, .4]]);
const NEXP = 2.7;   // squareness of the section: a flat-sided iron casting
const GAP = 2.0, gap = z => GAP * sm((.55 - z) / .2) * sm((z + .8) / .2);   // the cockpit: how much of the top arc of each section is left open
const ring = (z, u) => { const g = gap(z), th = PI / 2 - g / 2 - (2 * PI - g) * u, c = Math.cos(th), s = Math.sin(th), w = W(z), yc = (YT(z) + YB(z)) / 2, h = (YT(z) - YB(z)) / 2, e = 2 / NEXP;
  return [w * Math.sign(c) * Math.abs(c) ** e, yc + h * Math.sign(s) * Math.abs(s) ** e, z]; };
const surf = (z, x) => { const w = W(z), yc = (YT(z) + YB(z)) / 2, h = (YT(z) - YB(z)) / 2; return yc + h * Math.max(0, 1 - (Math.abs(x) / w) ** NEXP) ** (1 / NEXP); };

function hull() {
  const zs = []; for (let z = TAIL; z <= NOSE + 1e-6; z += .03) zs.push(z); for (const e of [.55, .35, -.6, -.8]) for (let d = -.2; d <= .2; d += .02) zs.push(e + d);
  zs.sort((a, b) => a - b); const N = 36, P = [], U = [], I = [];
  zs.forEach((z, j) => { for (let i = 0; i <= N; i++) { P.push(...ring(z, i / N)); U.push(i / N * 3, j * .06); } });
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 2, d = a + N + 1; I.push(a, b, c, a, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  // make sure the faces look outwards (a vertex on the right flank half way along must point to +x)
  const j = zs.findIndex(z => z > -1.2), vi = j * (N + 1) + Math.round(N * .25), nx = g.attributes.normal.getX(vi), px = g.attributes.position.getX(vi);
  if (nx * px < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.computeVertexNormals(); }
  return g;
}

// one cast wheel lying along x: a plain disc with eight round cut-outs, a raised rim and a boss
function wheel(M, K, iron, brass) {
  const g = new THREE.Group(), sh = new THREE.Shape(); sh.absarc(0, 0, WR, 0, PI * 2);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * .285, Math.sin(a) * .285, .082, 0, PI * 2, true); sh.holes.push(h); }
  const h0 = new THREE.Path(); h0.absarc(0, 0, .05, 0, PI * 2, true); sh.holes.push(h0);
  K.add(new THREE.ExtrudeGeometry(sh, {depth: WHALF * 1.6, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2, curveSegments: 28}).translate(0, 0, -WHALF * .8).rotateY(PI / 2), iron, 0, 0, 0, g);
  K.torus(WR - .012, .026, iron, WHALF * .8 + .004, 0, 0, 'x', g, 56); K.torus(WR - .012, .026, iron, -WHALF * .8 - .004, 0, 0, 'x', g, 56);
  K.torus(.12, .02, iron, WHALF * .8 + .004, 0, 0, 'x', g, 32);
  K.cyl(.075, .075, WHALF * 3.4, brass, 0, 0, 0, 'x', 24, g);   // the boss, where the paint is left
  K.cyl(.035, .035, WHALF * 4.2, M.iron, 0, 0, 0, 'x', 12, g);
  return g;
}

export function build(M, {paint = 'cast'} = {}) {
  const K = makeKit(M), {add, box, cyl, tube} = K;
  const red = paint === 'red';
  const pit = grain('#9a9a96', ['rgba(255,255,255,.16)', 'rgba(0,0,0,.34)', 'rgba(150,120,80,.1)'], 7000, 1.6, {repeat: [3, 3]});
  const iron = phys({color: red ? 0x9a1b14 : 0x5a5d62, roughness: red ? .38 : .56, metalness: red ? .15 : .62, map: pit, bumpMap: pit, bumpScale: .003, clearcoat: red ? 1 : .15, clearcoatRoughness: .3, envMapIntensity: 1.2}),
    wheelIron = phys({color: 0x4a4d51, roughness: .56, metalness: .62, map: pit, bumpMap: pit, bumpScale: .002, envMapIntensity: 1.2}),
    brass = phys({color: 0xa88a48, roughness: .4, metalness: .75, map: pit}),
    cream = phys({color: 0xcdbf8c, roughness: .55, metalness: .25, map: pit}),
    floor = phys({color: 0x15161a, roughness: .8, metalness: .5});

  // ---- the hull
  add(hull(), iron);
  // the rolled lip round the cockpit opening, and the ridge down the middle
  for (const u of [0, 1]) { const pts = []; for (let z = .6; z >= -.85; z -= .05) { const p = ring(z, u); pts.push([p[0], p[1] + .004, p[2]]); } tube(pts, .02, iron, {bend: .04, cap: true}); }
  tube(Array.from({length: 14}, (_, i) => { const z = 1.97 - i * .1; return [0, surf(z, 0) + .012, z]; }), .03, iron, {bend: .05});
  tube(Array.from({length: 6}, (_, i) => { const z = -.84 - i * .06; return [0, surf(z, 0) + .012, z]; }), .03, iron, {bend: .05});
  // rows of domed bumps down the bonnet
  for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const z = 1.56 - k * .27, x = sd * .2, e = add(new THREE.SphereGeometry(1, 16, 10).scale(.07, .035, .1), iron, x, surf(z, x) + .008, z); e.rotation.x = -.12 + k * .03; }
  // the grille panels either side of the nose ridge: brass ribs between iron bars
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 6; k++) { const x = sd * (.075 + k * .035); let z = NOSE; for (; z > 1.5; z -= .01) if (W(z) >= Math.abs(x) + .02) break; const y0 = YB(z) + .07, y1 = surf(z, x) - .06;
      box(.015, Math.max(.05, y1 - y0), .025, cream, x, (y0 + y1) / 2, z - .004, .006).rotation.x = -.2; }
    box(.045, .14, .03, iron, sd * .3, .44, 1.86, .01);
  }
  cyl(.04, .04, .03, iron, 0, .46, NOSE - .02, 'z', 16);   // the nose boss

  // ---- the tail fin and the leaf fenders, all flat castings
  K.prism([[-.45, .8], [-.9, .86], [-1.4, 1.1], [-1.85, 1.5], [-2.16, 1.7], [-2.04, 1.4], [-1.96, 1.1], [-2.1, .72], [-2.12, .52], [-1.9, .5], [-1.3, .55], [-.7, .62]], -.035, .035, iron, {r: .015, bev: .012});
  K.prism([[-2.0, .44], [-2.26, .56], [-2.1, .62], [-1.85, .55]], -.03, .03, iron, {r: .01, bev: .01});
  for (const sd of [-1, 1]) {
    const x0 = sd * .39, x1 = sd * .5;
    K.prism([[1.0, .5], [.7, .66], [.1, .6], [-.3, .42], [.2, .3], [.8, .3]], x0, x1, iron, {r: .015, bev: .012});          // beside the cockpit, behind the front wheel
    K.prism([[-.75, .55], [-1.2, .74], [-1.95, .66], [-2.12, .5], [-1.6, .34], [-1.0, .34]], sd * .37, sd * .52, iron, {r: .015, bev: .012});   // over and behind the rear wheel
    K.prism([[1.65, .46], [1.4, .56], [1.0, .5], [1.35, .34]], sd * .35, sd * .45, iron, {r: .012, bev: .01});            // the little ear behind the nose
    // axle stubs and brackets under the hull
    for (const z of [ZF, ZR]) { cyl(.03, .03, WX - .3, M.iron, sd * (.3 + (WX - .3) / 2), WR, z, 'x', 10); box(.1, .12, .12, iron, sd * .38, WR, z, .02); }
  }
  for (const sd of [-1, 1]) add(new THREE.SphereGeometry(.04, 12, 8), M.red, sd * .1, .5, TAIL - .08);   // two red lamp studs low on the tail

  // ---- the cockpit: a dark floor, a seat back, the painted driver and a small wheel
  box(.62, .03, 1.0, floor, 0, .36, -.15, .01); box(.5, .3, .05, floor, 0, .52, -.62, .02); box(.5, .05, .4, floor, 0, .42, -.3, .02);
  const hide = m => { m.userData.driver = 1; return m; };
  const jacket = hide(phys({color: 0x1d2f6a, roughness: .55, metalness: .1})), helmet = hide(phys({color: 0xb3150e, roughness: .3, metalness: .1, clearcoat: 1})),
    skin = hide(phys({color: 0xcf9f7c, roughness: .55})), band = hide(phys({color: 0x15161a, roughness: .3}));
  const DZ = -.3;
  add(new THREE.SphereGeometry(1, 20, 14).scale(.2, .28, .15), jacket, 0, .72, DZ);
  add(new THREE.SphereGeometry(.125, 24, 18).scale(1, 1.05, 1.05), helmet, 0, 1.0, DZ + .03);
  add(new THREE.SphereGeometry(.11, 20, 14, PI * .78, PI * .44, PI * .3, PI * .45).scale(1, 1.05, 1.05), skin, 0, 1.0, DZ + .045);
  add(new THREE.SphereGeometry(.113, 20, 8, PI * .72, PI * .56, PI * .34, PI * .1).scale(1, 1.05, 1.05), band, 0, 1.0, DZ + .045);
  const helm = new THREE.Group(); helm.position.set(0, .88, .2); helm.rotation.x = .55; K.root.add(helm);
  K.torus(.17, .013, M.black, 0, 0, 0, 'z', helm, 56);
  for (const a of [0, PI, -PI / 2]) { const s = box(.15, .025, .008, M.black, Math.cos(a) * .085, Math.sin(a) * .085, 0, .003, helm); s.rotation.z = a; }
  K.cyl(.02, .02, .3, M.black, 0, .72, .1, 'z', 10).rotation.x = .55;
  for (const sd of [-1, 1]) tube([[sd * .19, .86, DZ - .02], [sd * .21, .8, DZ + .25], [sd * .15, .84, .18]], .035, jacket, {bend: .05});

  const wheels = [], w = wheel(M, K, wheelIron, brass);
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * WX, WR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: WR}); }
  return {root: K.root, wheels, steer: helm, name: 'CAST-IRON RACER', sub: 'solid iron · from your photos · ' + paint, length: 4.4, height: 1.7, centre: .3,
    cockpit: {eye: [0, 1.08, DZ - .02], fov: 74}};
}
