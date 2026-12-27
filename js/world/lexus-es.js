// Grandpa's car (owner 2026-12-27): a late-model Lexus four-door, after the ES 350. Built from the published size (4,975 x 1,865 x 1,445 mm, 2,870 mm wheelbase); there is no photo of his own car, so the colour and trim are a guess.
// +z forward, x across, y up, metres; the tyres touch y = 0.
import * as THREE from 'three';
import {V2, PI, phys, baseMats, canvasTex, makeKit, tyreParts, curve, arc2, loft} from '../offroad/kit.js';
const ZF = 1.49, ZR = -1.38, R = .335, NOSE = 2.47, TAIL = -2.45, AF = .385;
const W = curve([[-2.45, .70], [-2.3, .815], [-1.95, .895], [-1.38, .928], [-.6, .915], [.3, .912], [1.0, .92], [1.49, .93], [1.9, .895], [2.2, .81], [2.38, .69], [2.47, .56]]),
  YB = curve([[-2.45, .40], [-2.3, .30], [-1.9, .22], [-1.2, .175], [1.2, .17], [2.1, .19], [2.4, .24], [2.47, .30]]),
  YC = curve([[-2.45, .62], [-1.4, .60], [0, .56], [1.4, .56], [2.2, .50], [2.47, .47]]),
  YD = curve([[-2.45, .99], [-2.2, 1.035], [-1.6, 1.035], [-.8, .985], [0, .95], [.9, .925], [1.5, .895], [2.0, .82], [2.3, .725], [2.47, .635]]),
  H = curve([[-2.45, 1.0], [-2.25, 1.075], [-1.92, 1.105], [-1.62, 1.18], [-1.2, 1.335], [-.8, 1.418], [-.35, 1.445], [.05, 1.44], [.38, 1.395], [.75, 1.215], [1.13, 1.0], [1.5, .955], [2.0, .865], [2.3, .76], [2.47, .66]]),
  CW = curve([[-2.45, .52], [-1.9, .70], [-1.4, .775], [-.6, .80], [.3, .80], [.9, .79], [1.2, .76], [1.8, .68], [2.47, .42]]);
const arch = z => { const f = Math.abs(z - ZF), r = Math.abs(z - ZR), a = Math.min(f, r); return a < AF ? R + Math.sqrt(AF * AF - a * a) * .985 : 0; };
function section(z) {
  const w = W(z), bo = Math.max(YB(z), arch(z)), yc = Math.max(YC(z), bo + .012), d = Math.max(YD(z), yc + .05), h = Math.max(H(z), d + .012), rise = h - d, k = Math.min(1, rise / .3),
    sill = [w - .05, bo], c = [w, yc], sh = [w - .028, d - .085], top = [w - .085, d - .012], p6 = [Math.min(CW(z), w - .1), d], p7 = [p6[0] - .20 * k - .1 * (1 - k), d + rise * (.80 - .1 * (1 - k))], p8 = [p7[0] * .72, d + rise * .965], p9 = [0, h];
  return [arc2('low', 7, sill, [w + .004, bo + (yc - bo) * .5], c), arc2('up', 9, c, [w - .002, (yc + d) / 2 - .02], sh), arc2('sh', 6, sh, [w - .034, d - .02], top), arc2('belt', 4, top, [(top[0] + p6[0]) / 2, d - .004], p6),
    arc2('side', 18, p6, [(p6[0] + p7[0]) / 2 + .028 * k, (p6[1] + p7[1]) / 2 + .01], p7), arc2('roofo', 9, p7, [p7[0] * .92, p7[1] + (p8[1] - p7[1]) * .75], p8), arc2('roofc', 9, p8, [p8[0] * .45, h + .002], p9)];
}
function skin() {
  const zs = []; for (let z = TAIL; z < NOSE; z += .02) zs.push(z); zs.push(NOSE); for (const [a, b] of [[.28, 1.1], [-1.82, -.97]]) for (let z = a; z < b; z += .0065) zs.push(z); for (const c of [ZF, ZR]) for (let i = 0; i <= 40; i++) zs.push(c - (AF + .003) * Math.cos(i / 40 * PI)); for (const b of [.02, -.07, -1.02, -1.6, 1.1]) zs.push(b);
  return loft({section, yb: YB, zs, front: .05, rear: .035, wellX: .58, pick: (id, z, y, x) => {
    const d = YD(z), h = H(z), f = (y - d) / Math.max(.01, h - d), px = Math.min(CW(z), W(z) - .1) - .2;
    if (id === 'side' && z < .92 && z > -1.36 && h - d > .16 && f > .05 && f < .74) { if (z < .02 && z > -.07) return 'black'; if (z < -1.02 && z > -1.07) return 'black'; if (z > .30 && f > (.92 - z) / .62 * .8) return 'paint'; if (z < -1.0 && f > (z + 1.36) / .36 * .72) return 'paint'; return 'glass'; }
    if (id === 'roofo' || id === 'roofc' || (id === 'side' && f > .3)) { if (z < 1.09 && z > .36 && x < px + .05 + (z - .36) * .12) return 'glass'; if (z < -.98 && z > -1.80 && x < px - .02) return 'glass'; }
    if (id === 'low' && y < YB(z) + .045 && z < 1.1 && z > -.98) return 'black';
    return 'paint'; }});
}
function wheel(M, K, alloy) {
  const g = new THREE.Group(), h = .1175, RM = .235, add = (o, m, x = 0) => K.add(o, m, x, 0, 0, g);
  add(tyreParts([[-h * .74, RM], [-h * .96, RM + .014], [-h, R - .04], [-h * .84, R - .004], [-h * .5, R], [h * .5, R], [h * .84, R - .004], [h, R - .04], [h * .96, RM + .014], [h * .74, RM]]).carcass, M.rubber);
  const lathe = (p, m) => add(new THREE.LatheGeometry(p.map(q => V2(...q)), 48).rotateZ(-PI / 2), m);
  lathe([[RM + .003, -h * .7], [RM, h * .62], [RM + .004, h * .82], [RM - .012, h * .8], [RM - .022, h * .55], [RM - .03, -h * .4], [.03, -h * .4]], alloy); K.cyl(.165, .165, .02, M.alloy, h * .1, 0, 0, 'x', 36, g);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const q = new THREE.Shape(); q.moveTo(s * .010 - .013, .045); q.lineTo(s * .043 - .011, RM - .012); q.lineTo(s * .043 + .011, RM - .012); q.lineTo(s * .010 + .013, .045); q.closePath(); add(new THREE.ExtrudeGeometry(q, {depth: .016, bevelEnabled: true, bevelThickness: .004, bevelSize: .003, bevelSegments: 2}).rotateZ(i / 5 * PI * 2).rotateY(PI / 2), alloy, h * .55); }
  K.cyl(.05, .055, .03, alloy, h * .62, 0, 0, 'x', 28, g); K.cyl(.028, .028, .006, M.chrome, h * .62 + .017, 0, 0, 'x', 24, g); return g;
}
export function lexusES(col = 0xe9eae8) {
  const M = baseMats(), K = makeKit(M), {add, box, cyl, tube, torus} = K, S = skin(), {sideX, topY, noseZ, tailZ} = S;
  const paint = phys({color: col, metalness: .12, roughness: .3, clearcoat: .9, clearcoatRoughness: .08, envMapIntensity: .8}), black = phys({color: 0x101113, roughness: .45}), glass = phys({color: 0x11171b, roughness: .06, metalness: .35, envMapIntensity: 1.1}), alloy = phys({color: 0xa9adb1, metalness: .75, roughness: .32}),
    lamp = phys({color: 0xdfe6ea, roughness: .1, metalness: .3, clearcoat: 1}), led = phys({color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .55}), red = phys({color: 0x8c0d10, roughness: .18, clearcoat: 1, emissive: 0x3a0002});
  add(S.geo.paint, paint); add(S.geo.cap, paint); add(S.geo.black, black); add(S.geo.glass, glass); add(S.geo.under, M.dark);
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -4; c.side = THREE.DoubleSide; return c; }, half = z => S.sideX(z, .6);
  const sheet = (fn, a, b, m) => { const P = [], I = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) P.push(...fn(i / a, j / b)); for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = j * (a + 1) + i; I.push(q, q + 1, q + a + 2, q, q + a + 2, q + a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return add(g, coat(m)); };
  const front = (x, y) => { let z = NOSE; for (; z > .5; z -= .006) if (sideX(z, y) >= Math.abs(x)) break; return z < NOSE - .003 ? z : noseZ(x, y); }, rear = (x, y) => { let z = TAIL; for (; z < -.5; z += .006) if (sideX(z, y) >= Math.abs(x)) break; return z > TAIL + .003 ? z : tailZ(x, y); };
  // the spindle grille: wide at the top, pinched at the waist, widest at the foot, with a bright frame and close bars
  const gy0 = .27, gy1 = .665, gw = v => v > .56 ? .25 + (v - .56) * .30 : .25 + (.56 - v) * .42;
  sheet((u, v) => { const y = gy0 + (gy1 - gy0) * v, x = (u - .5) * 2 * gw(v); return [x, y, front(x, y) + .010]; }, 22, 16, black);
  for (let k = 1; k < 13; k++) { const v = k / 13, y = gy0 + (gy1 - gy0) * v, w = gw(v) - .012; tube(Array.from({length: 9}, (_, i) => { const x = (i / 8 - .5) * 2 * w; return [x, y, front(x, y) + .016]; }), .0042, alloy, {bend: .02, cap: false}); }
  tube([...Array.from({length: 11}, (_, i) => [1, i / 10]), ...Array.from({length: 11}, (_, i) => [-1, 1 - i / 10])].map(([s, v]) => { const y = gy0 + (gy1 - gy0) * v, x = s * gw(v); return [x, y, front(x, y) + .016]; }), .0095, M.chrome, {bend: .03, closed: true});
  { const y = .535, z = front(0, y) + .03, b = torus(.052, .0055, M.chrome, 0, y, z); b.scale.set(1.25, .9, 1); tube([[-.022, y + .03, z], [-.03, y - .022, z], [.036, y - .022, z]], .0052, M.chrome, {bend: .012}); }
  for (const s of [-1, 1]) {
    // slim headlamps sweeping back round the corner, an L of light under each; the lower intakes
    const hy = (u, v) => .615 + .055 * u + (v - .5) * (.085 - .035 * u);
    sheet((u, v) => { const x = s * (.40 + .40 * u), y = hy(u, v); return [x + s * .004, y, front(x, y) + .008]; }, 20, 5, black);
    sheet((u, v) => { const x = s * (.42 + .33 * u), y = hy(u, .22 + v * .6); return [x + s * .005, y, front(x, y) + .012]; }, 18, 4, lamp);
    tube([[.41, .565], [.52, .575], [.64, .59], [.74, .615], [.79, .65]].map(([x, y]) => [s * (x + .004), y, front(x, y) + .014]), .0065, led, {bend: .03});
    sheet((u, v) => { const x = s * (.47 + .24 * u), y = .27 + (.05 + .13 * u) * v; return [x, y, front(x, y) + .008]; }, 10, 6, black);
    // tail lamps wrapping round, joined by a thin bar
    sheet((u, v) => { const x = s * (.30 + .47 * u), y = .845 + .03 * u + (v - .5) * (.045 + .075 * u); return [x + s * .003, y, rear(x, y) - .009]; }, 18, 5, red);
    tube([[.60, .20], [.44, .20]].map(([x]) => [s * x, .335, rear(x, .36) + .0]), .022, M.chrome, {bend: .01});
    // chrome round the side windows, door shuts, handles, mirrors
    const at = (z, y, o = .004) => [s * (sideX(z, y) + o), y, z], line = (p, r = .0026, m = M.dark) => tube(p, r, m, {bend: .01, cap: false});
    line([.94, .6, .2, -.2, -.6, -1.0, -1.3].map(z => [s * (Math.min(CW(z), W(z) - .1) + .006), YD(z) + .012, z]), .007, M.chrome);
    for (const z of [.98, -.03]) line([.24, .4, .56, .7, .82, .9].map(y => at(z - (y - .24) * .06, y))); line([[-.98, .9], [-1.0, .8], [-1.0, .74], [-.92, .62], [-.90, .45], [-.90, .26]].map(q => at(...q)));
    line([[.98, .245], [.4, .245], [-.4, .245], [-.9, .255]].map(q => at(...q)));
    for (const z of [.13, -.86]) { const p = at(z, .80, .016); box(.022, .026, .20, paint, ...p, .01); box(.004, .05, .15, black, p[0] - s * .014, p[1], p[2], .002); }
    line([[1.1, .74], [.5, .735], [-.2, .745], [-.9, .775], [-1.7, .83]].map(q => at(...q, .0)), .0045, paint);
    { const g = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), paint); g.scale.set(.105, .068, .075); g.position.set(s * .965, 1.02, .70); g.castShadow = true; K.root.add(g); cyl(.06, .06, .008, M.chrome, s * .965, 1.02, .632, 'z', 24).scale.set(1.45, .9, 1); box(.12, .02, .05, black, s * .86, .97, .72, .008); }
    for (const z of [ZF, ZR]) { const g = wheel(M, K, alloy); K.root.add(g); g.position.set(s * .795, R, z); if (s < 0) g.rotation.y = PI; }
  }
  sheet((u, v) => { const x = (u - .5) * .62, y = .862 + (v - .5) * .014; return [x, y, rear(x, y) - .009]; }, 20, 1, red);
  sheet((u, v) => { const x = (u - .5) * 1.2, y = .31 + v * .1; return [x, y, rear(x, y) - .006]; }, 20, 3, black);
  const plate = (z, y, ry) => K.label(.31, .155, g => { g.fillStyle = '#f3f3ee'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#b3202a'; g.font = 'italic 700 54px Georgia'; g.textAlign = 'center'; g.fillText('California', 256, 62); g.fillStyle = '#1d2c5c'; g.font = '700 118px Arial'; g.fillText('GRNDPA', 256, 190, 470); }, 0, y, z, {ry});
  plate(noseZ(0, .33) + .035, .33, 0); plate(rear(0, .67) - .015, .67, PI);
  // seats just showing through the glass are left out: the windows are dark. A shark-fin aerial and the boot shut line
  { const f = box(.03, .045, .13, paint, 0, topY(-.82, 0) + .016, -.82, .012); f.rotation.x = -.12; }
  tube([[-.62, .93], [-.60, 1.02]].concat([[-.5, 1.06], [0, 1.075], [.5, 1.06], [.60, 1.02], [.62, .93]]).map(([x, y]) => [x, topY(-1.86, x) + .002, -1.86]), .0024, M.dark, {bend: .02, cap: false});
  tube([-.7, -.4, 0, .4, .7].map(x => [x, topY(1.16, x) + .002, 1.16 - Math.abs(x) * .06]), .003, M.dark, {bend: .02, cap: false});
  K.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return K.root;
}
