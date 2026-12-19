// 1966 Cadillac Fleetwood Sixty Special, from the owner's spec sheet and pictures: a long low jet-black four-door with a padded formal roof,
// one-piece curved windshield, stacked quad headlamps, a wide chrome egg-crate grille, upright tail lamps in the fins, rear fender skirts and whitewalls.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, arc2, loft, rnd} from './kit.js';

const ZF = 1.90, ZR = -1.48, NOSE = 2.87, TAIL = -2.91, TR = .37, X = .794;
const W = curve([[-2.91, .97], [-2.6, 1.0], [-1.5, 1.012], [0, 1.005], [1.9, 1.01], [2.6, 1.0], [2.87, .965]]),
  YB = curve([[-2.91, .50], [-2.4, .40], [-2.0, .27], [2.3, .26], [2.6, .34], [2.87, .40]]),
  // the fender crests, running the whole length and lifting into the fins
  T = curve([[-2.91, 1.02], [-2.6, 1.0], [-2.1, .965], [-1.4, .95], [-.5, .955], [.9, .95], [1.9, .915], [2.6, .88], [2.87, .865]]),
  H = curve([[-2.91, .90], [-2.1, .935], [-1.4, .945], [.9, .965], [1.9, .925], [2.6, .875], [2.87, .83]]);
const arch = z => { let y = 0; const d = Math.abs(z - ZF); if (d < .46) y = TR + Math.sqrt(.46 * .46 - d * d); const r = Math.abs(z - ZR); if (r < .47) y = Math.min(.53, TR + Math.sqrt(.47 * .47 - r * r)); return y; };
function section(z) {
  const w = W(z), bo = Math.max(YB(z), arch(z)), t = T(z), mid = Math.max(.63, bo + .05), sill = [w - .07, bo], c = [w, mid], sh = [w - .012, t - .055], top = [w - .055, t], val = [w - .2, Math.min(H(z), t) - .028], m = [w * .45, H(z) - .006], p = [0, H(z)];
  return [arc2('low', 8, sill, [w, bo + (mid - bo) * .3], c), arc2('up', 10, c, [w + .006, (mid + sh[1]) / 2], sh), arc2('sh', 8, sh, [w - .008, t + .004], top), arc2('val', 7, top, [w - .1, t - .004], val), arc2('deck', 9, val, [w * .66, H(z) - .02], m), arc2('mid', 8, m, [w * .2, H(z) + .004], p)];
}

function wheel(M, K) {
  const g = new THREE.Group(), T9 = tyreParts([[-.09, .2], [-.11, .235], [-.116, .3], [-.104, .35], [-.075, .37], [.075, .37], [.104, .35], [.116, .3], [.11, .235], [.09, .2]]);
  K.add(T9.carcass, M.rubber, 0, 0, 0, g);
  const white = phys({color: 0xeeebe0, roughness: .5});
  K.add(new THREE.RingGeometry(.245, .295, 64).rotateY(PI / 2), white, .1185, 0, 0, g);
  K.add(new THREE.LatheGeometry([[.235, .06], [.228, .115], [.215, .125], [.19, .105], [.165, .11], [.15, .128], [.09, .14], [.075, .158], [.001, .163]].map(p => V2(...p)), 64).rotateZ(-PI / 2), M.chrome, 0, 0, 0, g);
  for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; K.box(.008, .012, .045, M.dark, .118, Math.cos(a) * .178, Math.sin(a) * .178, .003, g).rotation.x = a + PI / 2; }
  return g;
}

export function build(M) {
  const K = makeKit(M), {add, box, cyl, torus, tube, label} = K, chr = M.chrome, glass = M.glass.clone(); glass.color.set(0x4a6a6c); glass.opacity = .42;
  const paint = phys({color: 0x07080a, roughness: .12, metalness: .25, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.1}),
    vinyl = phys({color: 0x121213, roughness: .78, map: grain('#d8d8d8', ['rgba(255,255,255,.4)', 'rgba(60,60,60,.4)'], 5000, 1.4, {repeat: [5, 5]})});
  const zs = [NOSE, TAIL]; for (let z = TAIL; z < NOSE; z += .025) zs.push(z);
  for (const [c, r] of [[ZF, .46], [ZR, .47]]) for (let i = 0; i <= 36; i++) zs.push(c - r * Math.cos(i / 36 * PI));
  const S = loft({section, yb: YB, zs, front: .03, rear: .03, wellX: .62, pick: () => 'paint'}), {sideX, noseZ, tailZ} = S;
  for (const k in S.geo) if (S.geo[k]) add(S.geo[k], k === 'under' ? M.dark : paint);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n), L = (a, b, t) => a + (b - a) * t;
  const sheet = (fn, n, m) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { P.push(...fn(i / n[0], j / n[1])); U.push(i / n[0], j / n[1]); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i; I.push(a, a + 1, a + n[0] + 2, a, a + n[0] + 2, a + n[0] + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return add(g, m); };
  const trim = (pts, r = .008, m = chr) => tube(pts, r, m, {bend: .02});

  // ---- the greenhouse: curved one-piece windshield, padded roof, rear window, side glass in chrome frames
  const screen = (u, v) => [u * L(.87, .69, v), L(.965, 1.405, v) + .012 * (1 - u * u) * v, L(1.0, .46, v) - .2 * u ** 4 - .03 * u * u];
  const back = (u, v) => [u * L(.70, .58, v), L(.955, 1.385, v), L(-1.56, -1.05, v) + .11 * u * u];
  const sx = y => L(.915, .69, (y - .965) / .44);
  sheet(screen, [30, 12], glass).castShadow = false; sheet(back, [24, 10], glass).castShadow = false;
  sheet((u, v) => { const x = u * 2 - 1, a = screen(x, 1), b = back(x, 1); return [L(a[0], b[0], v), L(a[1], b[1], v) + .04 * Math.sin(v * PI) * (1 - .5 * x * x), L(a[2], b[2], v)]; }, [30, 20], vinyl);
  const frame = f => { for (const v of [0, 1]) trim(run(-1, 1, 28).map(u => f(u, v))); for (const u of [-1, 1]) trim(run(0, 1, 10).map(v => f(u, v))); };
  frame(screen); frame(back);
  for (const sd of [-1, 1]) {
    const at = (z, y) => [sd * sx(y), y, z];
    // glass between the screen pillar and the sail panel
    sheet((u, v) => { const y = L(.965, 1.385, v); return at(L(L(.79, .27, v), L(-.96, -.76, v), u), y); }, [24, 8], glass).castShadow = false;
    for (const y of [.97, 1.385]) trim(run(0, 1, 20).map(t => at(L(y < 1 ? .79 : .27, y < 1 ? -.96 : -.76, t), y)));
    trim([at(-.22, .97), at(-.25, 1.385)], .026, paint); trim([at(-.22, .97), at(-.25, 1.385)], .008);
    trim([at(.48, .97), at(.45, 1.21)], .006);
    // the wide formal sail panel, and the roof edge that joins it
    sheet((u, v) => { const y = L(.955, 1.385, v), a = at(L(-.96, -.76, v), y), b = back(sd, v); return [L(a[0], b[0], u), L(a[1], b[1], u), L(a[2], b[2], u) - .05 * Math.sin(u * PI)]; }, [10, 10], vinyl);
    sheet((u, v) => { const a = screen(sd, 1), b = back(sd, 1), z = L(a[2], b[2], u), y = L(1.385, L(a[1], b[1], u), v); return [sd * L(sx(1.385), L(.69, .58, u), v), y, z]; }, [20, 3], vinyl);
    trim(run(.27, -.95, 20).map(z => [sd * (sx(1.385) + .004), 1.392, z]), .01);
    // ---- the body side: the long chrome rocker, the fine waist spear, the door shut lines and handles
    trim(run(ZF - .5, ZR + .5, 30).map(z => [sd * (sideX(z, .31) + .006), .31, z]), .022);
    trim(run(2.45, -2.6, 70).map(z => [sd * (sideX(z, .66) + .004), .66, z]), .007);
    for (const z of [.92, -.23, -1.2]) trim(run(.34, .92, 10).map(y => [sd * (sideX(z, y) + .001), y, z]), .0035, M.dark);
    for (const z of [-.08, -1.03]) box(.022, .026, .14, chr, sd * (sideX(z, .84) + .012), .84, z, .008);
    // the fender skirt over the rear wheel, edged in chrome
    trim(run(0, PI, 30).map(t => { const z = ZR - .47 * Math.cos(t), y = Math.max(.27, Math.min(.53, TR + .47 * Math.sin(t))); return [sd * (W(z) - .045), y, z]; }), .008);
    // ---- the face: two lamps stacked in a chrome surround at the end of each wing
    { const x = sd * .845; box(.21, .36, .07, chr, x, .65, NOSE - .025, .05);
      for (const y of [.735, .565]) { torus(.074, .012, chr, x, y, NOSE + .012, 'z', K.root, 40); K.lamp(.066, x, y, NOSE + .008, {rings: 3}); }
      box(.17, .075, .03, M.amber, x, .40, NOSE + .05, .012); }
    // ---- the tail: the fin runs out into an upright blade of chrome with a tall red lens
    { const x = sd * .925, z = TAIL; box(.12, .56, .12, chr, x, .73, z + .025, .045); box(.055, .34, .03, M.red, x, .72, z - .04, .014); box(.012, .34, .034, chr, x, .72, z - .045, .004);
      trim([[sd * .93, 1.0, z - .02], [sd * .94, 1.035, z + .25], [sd * .945, .975, -2.2]], .01); }
    // wipers
    trim([screen(sd * .1, .03), screen(sd * .55, .16)].map(p => [p[0], p[1] + .012, p[2] + .012]), .007, M.black);
  }
  // mirror on the driver's wing, the aerial on the other
  tube([[.99, .95, .86], [1.06, 1.03, .84]], .014, chr); cyl(.058, .044, .07, chr, 1.07, 1.05, .83, 'z', 24);
  cyl(.004, .006, .75, chr, -.82, 1.3, 1.35, 'y', 8);
  // the V and crest on the bonnet nose and on the deck lid
  for (const [y, z, f] of [[.80, NOSE + .012, 1], [.84, TAIL - .012, -1]]) { for (const sd of [-1, 1]) trim([[0, y - .045, z], [sd * .14, y + .012, z]], .009);
    box(.07, .06, .012, chr, 0, y, z + f * .004, .01); box(.045, .034, .008, phys({color: 0x7a1612, roughness: .3}), 0, y, z + f * .013, .006); }
  // ---- the grille: a dark well crossed by fine chrome bars, a heavier bar through the middle
  box(1.44, .30, .03, M.dark, 0, .64, NOSE - .005, .012);
  for (let k = 0; k <= 8; k++) box(1.42, k === 4 ? .022 : .007, .02, chr, 0, .50 + k * .035, NOSE + (k === 4 ? .022 : .016), .003);
  for (let k = -22; k <= 22; k++) box(.006, .28, .012, chr, k * .0322, .64, NOSE + .012, .002);
  for (const sd of [-1, 1]) box(.19, .085, .012, M.lens, sd * .57, .64, NOSE + .032, .008);
  // ---- the bumpers: deep chrome, wrapped round the corners
  const bumper = (z, f, y) => { tube([[-.99, y, z - f * .34], [-.985, y, z - f * .05], [-.8, y, z + f * .07], [0, y, z + f * .09], [.8, y, z + f * .07], [.985, y, z - f * .05], [.99, y, z - f * .34]], .068, chr, {bend: .1}); box(1.7, .07, .07, chr, 0, y - .085, z + f * .01, .025); };
  bumper(NOSE, 1, .415); bumper(TAIL, -1, .50);
  box(1.66, .13, .05, chr, 0, .645, TAIL + .0, .016); box(1.6, .06, .012, M.alloy, 0, .645, TAIL - .028, .004);
  box(.46, .2, .05, chr, 0, .645, TAIL - .012, .02); box(.38, .14, .02, M.dark, 0, .645, TAIL - .036, .008);
  box(.36, .14, .02, chr, 0, .33, NOSE + .1, .01);
  for (const sd of [-1, 1]) { cyl(.04, .04, .22, M.iron, sd * .62, .3, TAIL + .08, 'z', 18); }

  // ---- inside: tufted charcoal benches, a walnut band across the dash, the ribbon speedometer, column shift, left-hand wheel
  const leather = phys({color: 0x2a2a2d, roughness: .6}), walnut = phys({color: 0x4a2410, roughness: .3, clearcoat: 1, map: grain('#c9a080', ['rgba(50,20,6,.55)', 'rgba(255,215,170,.3)'], 900, 2.4, {repeat: [8, 1]})});
  box(1.78, .03, 2.3, M.trim, 0, .38, -.25);
  for (const z of [-.2, -1.08]) { box(1.56, .17, .5, leather, 0, .56, z, .07); const b = new THREE.Group(); b.position.set(0, .76, z - .24); b.rotation.x = -.16; K.root.add(b); box(1.56, .46, .14, leather, 0, 0, 0, .06, b);
    for (let i = -5; i <= 5; i++) box(.008, .34, .006, M.dark, i * .132, -.01, .074, .002, b); }
  box(1.66, .03, .3, M.trim, 0, .93, -1.36, .01);
  box(1.8, .17, .24, M.trim, 0, .87, .78, .06); box(1.7, .07, .03, walnut, 0, .86, .65, .01);
  const speedo = canvasTex(512, 96, g => { g.fillStyle = '#0b0c0c'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#e8e6da'; g.font = '700 30px Arial'; g.textAlign = 'center'; for (let i = 0; i <= 6; i++) g.fillText(String(i * 20), 32 + i * 74, 44); for (let i = 0; i <= 60; i++) g.fillRect(32 + i * 7.4, 58, 2, i % 5 ? 8 : 16); g.fillStyle = '#e0471c'; g.fillRect(70, 52, 6, 34); });
  add(new THREE.PlaneGeometry(.4, .075).rotateY(PI), new THREE.MeshStandardMaterial({map: speedo, roughness: .3}), .45, .86, .63);
  const helm = new THREE.Group(); helm.position.set(.45, .88, .5); helm.rotation.x = .38; K.root.add(helm);
  torus(.205, .017, M.black, 0, 0, 0, 'z', helm, 72); torus(.14, .005, chr, 0, 0, .012, 'z', helm, 48); for (const a of [0, PI]) box(.19, .032, .016, M.black, Math.cos(a) * .1, 0, .01, .005, helm); cyl(.052, .052, .03, chr, 0, 0, .012, 'z', 28, helm);
  tube([[.38, .86, .55], [.22, .92, .5]], .012, chr); add(new THREE.SphereGeometry(.02, 14, 10), M.black, .22, .92, .5);

  const w = wheel(M, K), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * X, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z > 0, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.45, 1.22, -.2], look: [.45, 1.0, 3], fov: 72}, name: 'Cadillac Fleetwood Sixty Special', sub: '1966 · from your spec sheet', length: 5.78, height: 1.44, centre: .7, road: true};
}
