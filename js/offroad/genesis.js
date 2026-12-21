// Genesis GMR-001 Hypercar (LMH/LMDH prototype, racing no. 10), from the owner's multi-view engineering sheet ("Realm 2 high-fidelity asset").
// Sheet numbers: 4,980 mm long, 2,080 mm wide at the front wheels and 2,000 mm at the rear, 1,120 mm high (to the top of the rear wing), 3,150 mm wheelbase,
// 55 mm ground clearance, 1,071 hp twin-turbo V6 hybrid, carbon monocoque. The sheet gives no tyre size: Michelin Pilot Sport slicks on 18-inch wheels, 31 cm front and 37 cm rear, are assumed.
// The skin is one lofted surface: a low orange nose with slim LED lamps, dive planes and brake-cooling ducts under it; a red centre section with the number 10 on the bonnet;
// a bubble canopy with a twin-intake roof duct; a dorsal shark fin running back to an active rear wing on two swan-neck pillars; a red LED bar across the tail, a rain light,
// a centre exhaust and a venturi diffuser with fences. Ten-spoke black wheels, blue Michelin lettering. +z forward, x across, y up, metres; the tyres touch y = 0.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, sidewallText, curve, arc2, loft, rnd} from './kit.js';

const ZF = 1.51, ZR = -1.64, RF = .355, RR = .365, NOSE = 2.49, TAIL = -2.43, XF = .885, XR = .815, BF = .2286, AF = .43, AR = .44, WF = .31, WR = .37;
const SB = 1.10, ST = .45, SW = -.32;   // screen base, screen top (the roof starts), back of the side windows

const W = curve([[-2.43, .52], [-2.3, .68], [-2.05, .87], [-1.85, .96], [-1.64, 1.0], [-1.3, .96], [-.9, .85], [-.5, .75], [0, .70], [.5, .72], [.9, .86], [1.3, 1.0], [1.51, 1.04], [1.8, 1.0], [2.1, .88], [2.35, .66], [2.49, .36]]),
  YB = curve([[-2.43, .36], [-2.2, .32], [-1.9, .18], [-1.55, .06], [-1.2, .055], [2.0, .055], [2.3, .09], [2.49, .13]]),
  YC = curve([[-2.43, .46], [-2.2, .46], [-1.64, .50], [-.8, .44], [0, .34], [.8, .38], [1.51, .40], [2.1, .30], [2.49, .18]]),
  YW = curve([[-2.43, .76], [-2.0, .83], [-1.64, .86], [-1.0, .80], [-.5, .62], [0, .54], [.5, .56], [.9, .62], [1.2, .70], [1.51, .72], [1.7, .70], [2.0, .60], [2.3, .42], [2.49, .28]]),
  YD = curve([[-2.43, .72], [-2.0, .78], [-1.5, .82], [-1.0, .78], [-.5, .64], [0, .58], [.5, .58], [1.1, .64], [1.5, .62], [2.0, .50], [2.3, .36], [2.49, .26]]),
  H = curve([[-2.43, .74], [-2.2, .80], [-1.7, .86], [-1.2, .90], [-.7, .94], [-.3, .965], [0, .98], [.45, .97], [.75, .90], [1.1, .66], [1.5, .62], [2.0, .50], [2.3, .36], [2.49, .26]]),
  CW = curve([[-2.43, .16], [-2.0, .22], [-1.5, .32], [-1.0, .44], [-.6, .50], [0, .54], [.45, .53], [.8, .50], [1.1, .46], [1.5, .46], [2.49, .20]]);

const arch = z => { const f = Math.abs(z - ZF), r = Math.abs(z - ZR); if (f < AF) return RF + Math.sqrt(AF * AF - f * f) * .98; if (r < AR) return RR + Math.sqrt(AR * AR - r * r) * .98; return 0; };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YC(z), bo + .015), yw = Math.max(YW(z), yc + .03), deck = YD(z), h = Math.max(H(z), deck), rise = h - deck, k = Math.min(1, rise / .12),
    sill = [w - .03, bo], c = [w, yc], sh = [w - .014, yw - .04], top = [w - .085, yw],
    p6 = [Math.min(CW(z), w - .2), deck], p7 = [p6[0] * .87, deck + rise * .62], p8 = [p6[0] * .55, deck + rise * .94], p9 = [0, h + .004],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 8, sill, [w + .002, bo + (yc - bo) * .45], c), arc2('up', 8, c, mid(c, sh, .008), sh), arc2('sh', 7, sh, [w - .02, yw], top),
    arc2('led', 14, top, [(top[0] + p6[0]) / 2, Math.min(top[1], p6[1]) - (top[1] > p6[1] ? 0 : .012)], p6), arc2('side', 14, p6, mid(p6, p7, .03 * k, .006 * k), p7),
    arc2('roofo', 9, p7, mid(p7, p8, .01 * k, .016 * k), p8), arc2('roofc', 10, p8, mid(p8, p9, 0, .014 * k), p9)];
}

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SB, ST, SW, ST - .05]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  for (const [c, a] of [[ZF, AF], [ZR, AR]]) for (let i = 0; i <= 48; i++) zs.push(c - (a + .004) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .01, rear: .004, wellX: .62, pick: (id, z, y, x) => {
    if ((id === 'side' || id === 'roofo' || id === 'roofc') && z < SB && z > ST) return 'glass';
    if (id === 'side' && z <= ST - .05 && z > SW + .2 * Math.min(1, Math.max(0, (y - YD(z)) / Math.max(.02, (Math.max(H(z), YD(z)) - YD(z)) * .62)))) return 'glass';
    if (id === 'low' && y < .21) return 'carbon';
    // the red centre section: the bonnet strip, the doors and the engine cover; orange nose, front wings and slanting orange bars across the rear
    if (z > 1.12) return id === 'led' || id === 'sh' || id === 'up' ? 'orange' : x < CW(z) + .02 && z < 2.25 ? 'red' : 'orange';
    if (z > .62) return 'orange';
    if ((z < -.98 && z > -1.14) || (z < -1.40 && z > -1.52) || z < -1.80) return 'orange';
    return 'red';
  }});
}

const text = (g, word, x, y, size, fg, w, style = '900', font = 'Arial') => { g.fillStyle = fg; g.font = `${style} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, x, y, w); };
const word = (str, fg, style = '900', w = 512, font = 'Arial', stroke) => canvasTex(w, 128, g => { if (stroke) { g.strokeStyle = stroke; g.lineWidth = 14; g.lineJoin = 'round'; g.font = `${style} 96px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(str, w / 2, 66, w - 24); } text(g, str, w / 2, 66, 96, fg, w - 24, style, font); });

// a ten-spoke black wheel: ten single spokes, a deep barrel, a centre-lock nut, the carbon disc behind; Michelin slick with blue lettering
function wheel(M, K, alloy, r, wide, R) {
  const g = new THREE.Group(), h = wide / 2, face = h * .74;
  const T = tyreParts([[-h * .74, R], [-h * .95, R + .015], [-h, r - .042], [-h * .96, r - .015], [-h * .82, r - .003], [-h * .5, r], [h * .5, r], [h * .82, r - .003], [h * .96, r - .015], [h, r - .042], [h * .95, R + .015], [h * .74, R]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  sidewallText(K, g, R + .02, r - .02, h + .001, [['MICHELIN', 0], ['PILOT SPORT', 180]], 'rgba(70,120,235,.92)', .56);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[R + .004, -h * .7], [R - .004, face - .045], [R + .005, face], [R + .001, face + .011], [R - .013, face + .007], [R - .02, face - .025]], alloy);
  lathe([[R - .02, face - .025], [R - .03, -h * .45], [.02, -h * .45]], M.dark);
  K.cyl(R * .8, R * .8, .03, phys({color: 0x2c2e31, metalness: .5, roughness: .4}), face - .115, 0, 0, 'x', 56, g);
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Shape(); s.moveTo(-.017, .05); s.lineTo(-.013, R - .018); s.lineTo(.013, R - .018); s.lineTo(.017, .05); s.closePath();
    K.add(new THREE.ExtrudeGeometry(s, {depth: .022, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2}).rotateZ(i / 10 * PI * 2).rotateY(PI / 2), alloy, face - .05, 0, 0, g);
  }
  K.cyl(.06, .066, .05, alloy, face - .03, 0, 0, 'x', 36, g);
  K.cyl(.034, .038, .045, phys({color: 0x9a9da0, metalness: .9, roughness: .3}), face + .004, 0, 0, 'x', 6, g);
  return g;
}

export function build(M, {paint = 'livery'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const orange = phys({color: 0xff6a12, metalness: .12, roughness: .3, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.0});
  const red = phys({color: 0xe5301f, metalness: .12, roughness: .28, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.0});
  const carbon = phys({color: 0x15161a, metalness: .25, roughness: .42, clearcoat: .5, clearcoatRoughness: .25});
  const alloy = phys({color: 0x1b1c1f, metalness: .6, roughness: .34, clearcoat: .4});
  const led = phys({color: 0xff2410, emissive: 0xff1a08, emissiveIntensity: 1.6, roughness: .25}), ledW = phys({color: 0xf6f4ee, emissive: 0xffffff, emissiveIntensity: .8, roughness: .2});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, glass = M.glass;
  glass.color.set(0x14181c); glass.opacity = .5;
  add(S.geo.orange, orange); add(S.geo.red, red); add(S.geo.carbon, carbon); add(S.geo.cap, orange); add(S.geo.under, M.dark); add(S.geo.glass, glass).castShadow = false;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0024, m = M.dark) => tube(pts, r, m, {bend: .01, cap: false});
  const onSide = (sd, zy, o = .003) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const rear = (x, y) => { let z = TAIL; for (; z < 0; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = (m, f = -3) => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = f; c.side = THREE.DoubleSide; return c; };
  const black = coat(M.dark), mesh = coat(phys({color: 0x0e0f11, metalness: .4, roughness: .55})), cb = coat(carbon);
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .2, polygonOffset: true, polygonOffsetFactor: -5, depthWrite: false, side: THREE.DoubleSide});
  const onFlank = (m, sd, z, y, w, h) => sheet((u, v) => { const pz = z + sd * w * (.5 - u), py = y + h * (v - .5); return [sd * (sideX(pz, py) + .006), py, pz]; }, [20, 6], m, 6);
  const onTopFlat = (m, x, z, w, d, rot = 0) => sheet((u, v) => { const px = x + w * (u - .5), pz = z + d * (.5 - v); return [px, topY(pz, px) + .005, pz]; }, [20, 12], m, 6);
  const onTail = (m, x, y, w, h, o = .006) => sheet((u, v) => { const px = x - w * (u - .5), py = y + h * (v - .5); return [px, py, rear(px, py) - o]; }, [20, 8], m, 6);
  const onNose = (m, x, y, w, h, o = .006) => sheet((u, v) => { const px = x + w * (u - .5), py = y + h * (v - .5); return [px, py, front(px, py) + o]; }, [20, 6], m, 6);

  // ---- the nose: a carbon splitter plank under it (the floor is 55 mm off the ground), a black centre opening, a brake-cooling duct each side, the tow hook
  sheet((u, v) => { const x = -.98 + 1.96 * u, z = NOSE - .01 - 0.62 * v; return [x * (1 - .06 * (1 - v)), .062 + .02 * v * v, z]; }, [30, 6], cb, 3);
  onNose(mesh, 0, .17, .52, .09, .004);
  for (const sd of [-1, 1]) { onNose(mesh, sd * .58, .165, .20, .085, .004); tube([[-.1, .12], [.1, .12], [.1, .21], [-.1, .21]].map(([x, y]) => [sd * .58 + x, y, front(sd * .58 + x, y) + .006]), .0035, carbon, {closed: true, bend: .02}); }
  tube([[-.09, .13, front(-.09, .13) + .004], [-.09, .13, NOSE + .005], [.09, .13, NOSE + .005], [.09, .13, front(.09, .13) + .004]], .008, phys({color: 0xd2491b, metalness: .5, roughness: .4}), {bend: .03});   // the tow hook, a loop standing out from the bumper
  // the dive planes: a carbon wing with an upturned tip on each front corner
  for (const sd of [-1, 1]) {
    sheet((u, v) => { const x = sd * (.80 + .24 * v), z = 2.08 - .40 * u + .10 * v; return [x, .27 + .02 * v + .10 * v * v * v, z]; }, [8, 6], cb, 3);
    sheet((u, v) => { const x = sd * (.98 + .06 * v), z = 2.02 - .34 * u; return [x, .27 + .13 * v + .02, z - .05 * v]; }, [8, 2], cb, 3);
  }
  for (const sd of [-1, 1]) {
    // ---- the lamps: a black bay along the crest of each front wing, a slim white LED blade along it and a lower accent line
    { const bay = (u, v) => { const z = 2.26 - .54 * u, x = sd * (.58 + .22 * v + .10 * Math.sin(u * PI)); return [x, topY(z, x) + .003, z]; };
      sheet((u, v) => bay(u, v), [20, 4], coat(M.iron), 4);
      line(run(0, 1, 18).map(u => { const p = bay(u, .55); return [p[0], p[1] + .008, p[2]]; }), .005, ledW);
      line(run(0, 1, 18).map(u => { const p = bay(u, .15); return [p[0], p[1] + .006, p[2]]; }), .003, ledW); }
    // ---- the door shut lines, the fender louvers behind the front wheel, the rear cooling grille
    line(onSide(sd, [[.82, .58], [.86, .34], [.80, .17], [-.50, .17], [-.56, .38], [-.60, .60]]));
    onFlank(mesh, sd, .93, .55, .26, .07);
    for (let i = 0; i < 5; i++) line(onSide(sd, [[1.05 - i * .05, .50], [1.05 - i * .05, .60]], .005), .0025, carbon);
    onTopFlat(mesh, sd * .62, -1.05, .30, .40);
    for (let i = 0; i < 6; i++) line(run(-.88, -1.22, 6).map(z => [sd * (.47 + i * .05), topY(z, sd * (.47 + i * .05)) + .008, z]).slice(0, 2), .002, carbon);
    // ---- the mirror: a pod on a stalk from the crest of the front wing beside the screen
    { const z = .96, x = sd * .72, y = topY(z, x); tube([[x, y, z], [x + sd * .05, y + .05, z - .02]], .008, carbon, {bend: .02});
      box(.12, .06, .08, orange, x + sd * .1, y + .075, z - .035, .025); box(.1, .045, .004, M.dark, x + sd * .1, y + .075, z - .078, .002); }
    // ---- the tail lamps: an L of red LED at each corner
    { const x = sd * .86, y = .58, z = rear(x, y) - .006; tube([[sd * .90, .72, z + .05], [sd * .90, .50, z + .02], [sd * .52, .50, z + .004]], .012, led, {bend: .04}); }
    // wheel-arch lips
    for (const [c, a] of [[ZF, AF], [ZR, AR]]) tube(run(.03, PI - .03, 40).map(t => { const z = c - a * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .002), p[1] + .002, z]; }), .006, carbon, {bend: .006});
    // the brake-cooling duct inside each front arch, and the carbon disc and caliper behind each wheel
    for (const [z, r, x] of [[ZF, RF, XF], [ZR, RR, XR]]) { cyl(r * .72, r * .72, .028, phys({color: 0x2d2d30, metalness: .6, roughness: .45}), sd * (x - .12), r, z, 'x', 40); box(.07, .13, .2, phys({color: 0xd03a14, metalness: .3, roughness: .4}), sd * (x - .10), r + .09, z + .12, .015); }
  }
  // lettering: the number on the bonnet and each front wing, GENESIS along the red flank and on the screen header
  onTopFlat(decal(word('10', '#ffffff', 'italic 900', 256, 'Arial', '#150b08')), 0, 1.72, .46, .36);
  for (const sd of [-1, 1]) { onFlank(decal(word('10', '#ffffff', 'italic 900', 256, 'Arial', '#150b08')), sd, .84, .40, .34, .17);
    onFlank(decal(word('GENESIS', '#f58220', 'italic 900', 640, 'Arial', '#4a0b05')), sd, -.62, .45, .86, .17); }
  onTopFlat(decal(word('GENESIS', '#f1efe8', '900', 512, 'Arial')), 0, SB - .02, .5, .10);
  // ---- the tail: a black panel, the red LED bar across it, the rain light, the centre exhaust
  onTail(mesh, 0, .58, 1.60, .26, .003);
  line(run(-.80, .80, 24).map(x => [x, .62, rear(x, .62) - .010]), .014, led);
  line(run(-.80, .80, 24).map(x => [x, .54, rear(x, .54) - .010]), .006, led);
  box(.15, .05, .02, led, 0, .30, rear(0, .30) - .012, .008);   // the rain light
  { const z = rear(0, .40); cyl(.052, .06, .10, phys({color: 0x6e6a66, metalness: .85, roughness: .38}), 0, .40, z + .035, 'z', 28); cyl(.044, .044, .02, M.dark, 0, .40, z - .012, 'z', 24); }   // centre exhaust
  // ---- the venturi diffuser: a carbon tray rising under the tail with fences
  { const z0 = -1.60, z1 = TAIL + .02; sheet((u, v) => { const x = -.74 + 1.48 * u, z = z0 + (z1 - z0) * v; return [x * (1 + .04 * v), .06 + .30 * v * v, z]; }, [20, 10], cb, 3);
    for (const x of [-.58, -.30, 0, .30, .58]) { const s = new THREE.Shape(); s.moveTo(-z0, .06); s.lineTo(-z1, .34); s.lineTo(-z1, .06); s.closePath();
      add(new THREE.ExtrudeGeometry(s, {depth: .008, bevelEnabled: false}).rotateY(PI / 2), carbon, x - .004, 0, 0); } }
  // ---- the dorsal shark fin: a thin blade on the centre line from the back of the roof to the wing
  { const z0 = -.18, z1 = -2.30, pts = []; const fh = z => .02 + .15 * Math.sin(PI * Math.min(1, (z0 - z) / (z0 - z1)) ** .8);
    const top = run(z0, z1, 30).map(z => [-z, topY(z, 0) - .02 + fh(z)]), bot = run(z1, z0, 12).map(z => [-z, topY(z, 0) - .02]);
    const s = new THREE.Shape([...top, ...bot].map(p => V2(p[0], p[1])));
    add(new THREE.ExtrudeGeometry(s, {depth: .018, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 1}).rotateY(PI / 2), orange, -.009, 0, 0); }
  // ---- the roof: a twin-intake duct on the centre line, two black mouths facing forward
  { const z0 = .22, z1 = -.34; for (const sx of [-1, 1]) { const cx = sx * .075;
      sheet((u, v) => { const z = z0 + (z1 - z0) * v, x = cx + .06 * (2 * u - 1) * (1 - .2 * v), lift = (.075 - .035 * v) * Math.sin(PI * u) ** .5 * Math.min(1, v * 5); return [x, topY(z, x) + .004 + lift, z]; }, [14, 16], coat(red, 0), 3);
      sheet((u, v) => { const x = cx + .06 * (2 * u - 1), lift = .075 * Math.sin(PI * u) ** .5 * v; return [x, topY(z0, x) + .004 + lift, z0 + .002]; }, [14, 4], black, 5); } }
  // screen seals and a wiper
  for (const z of [SB, ST]) tube(run(-1, 1, 30).map(u => { const x = u * Math.min(CW(z), .56) * .98; return [x, topY(z, x) + .004, z]; }), .007, M.black, {bend: .01});
  // ---- the active rear wing: two swan-neck pillars rising from the tail deck, a main plane at 1,120 mm and an upper flap, with deep endplates
  { const wz = -2.30, wy = 1.12 - .04, span = 1.0;
    sheet((u, v) => { const x = span * (2 * u - 1), ch = v; return [x, wy + .015 * Math.sin(PI * ch) - .03 * ch, wz + .17 - .34 * ch]; }, [24, 8], coat(carbon, -3), 3);
    sheet((u, v) => { const x = (span - .03) * (2 * u - 1), ch = v; return [x, wy - .14 + .03 * Math.sin(PI * ch), wz + .10 - .22 * ch]; }, [24, 6], coat(carbon, -3), 3);
    for (const sd of [-1, 1]) {
      const sh = new THREE.Shape([[.24, .80], [.24, 1.115], [-.19, 1.115], [-.19, .93], [-.06, .80]].map(p => V2(p[0], p[1])));
      add(new THREE.ExtrudeGeometry(sh, {depth: .014, bevelEnabled: true, bevelThickness: .003, bevelSize: .003, bevelSegments: 1}).rotateY(-PI / 2), orange, sd * span + .007, 0, wz);   // endplate
      tube([[sd * .32, topY(-2.15, sd * .32) - .01, -2.12], [sd * .32, .98, -2.26], [sd * .32, wy - .03, wz + .04]], .016, carbon, {bend: .09}); }
    box(1.8, .008, .006, led, 0, wy + .018, wz - .17, .003); }
  // ---- cockpit: a carbon tub, the driver's seat on the centre line, a flat-bottomed wheel with a display, the dash, a gear paddle bar
  box(1.1, .02, 1.5, carbon, 0, .16, .25, .005); box(1.1, .5, .03, carbon, 0, .42, -.40, .01);
  for (const sd of [-1, 1]) box(.05, .30, 1.4, carbon, sd * .50, .32, .30, .015);
  { const m = phys({color: 0x1b1b1e, roughness: .85}); box(.46, .08, .46, m, 0, .27, -.10, .035); const b = new THREE.Group(); b.position.set(0, .28, -.32); b.rotation.x = -.28; K.root.add(b); box(.46, .56, .08, m, 0, .28, 0, .035, b);
    box(.16, .30, .09, m, 0, .62, 0, .04, b);
    for (const s of [-1, 1]) box(.07, .36, .13, m, s * .21, .22, .04, .03, b); box(.012, .5, .004, orange, 0, .28, .042, .001, b); }
  box(1.0, .07, .30, carbon, 0, .60, .78, .02); box(.4, .10, .18, carbon, 0, .64, .62, .03);
  { const tex = canvasTex(256, 96, g => { g.fillStyle = '#04070b'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ff7a1a'; for (let i = 0; i < 12; i++) g.fillRect(14 + i * 19, 12, 14, 12); g.fillStyle = '#9fd2ff'; g.font = '700 40px Arial'; g.textAlign = 'center'; g.fillText('N   1:48.3', 128, 68); });
    add(new THREE.PlaneGeometry(.18, .07).rotateY(PI), new THREE.MeshStandardMaterial({map: tex, roughness: .25, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .3}), 0, .675, .535); }
  const helm = new THREE.Group(); helm.position.set(0, .60, .36); helm.rotation.x = .30; K.root.add(helm);
  // a flat-bottomed wheel: a rounded rectangle rim with two grips and a screen in the middle
  { const sh = new THREE.Shape(), w2 = .15, h2 = .095, r = .04; sh.moveTo(-w2 + r, h2); sh.lineTo(w2 - r, h2); sh.quadraticCurveTo(w2, h2, w2, h2 - r); sh.lineTo(w2, -h2 + r + .02); sh.quadraticCurveTo(w2, -h2, w2 - r, -h2); sh.lineTo(-w2 + r, -h2); sh.quadraticCurveTo(-w2, -h2, -w2, -h2 + r + .02); sh.lineTo(-w2, h2 - r); sh.quadraticCurveTo(-w2, h2, -w2 + r, h2);
    const hole = new THREE.Path(); const iw = w2 - .03, ih = h2 - .03; hole.moveTo(-iw, ih); hole.lineTo(iw, ih); hole.lineTo(iw, -ih); hole.lineTo(-iw, -ih); hole.closePath(); sh.holes.push(hole);
    K.add(new THREE.ExtrudeGeometry(sh, {depth: .03, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2}).translate(0, 0, -.015), M.black, 0, 0, 0, helm);
    box(.2, .1, .012, orange, 0, 0, .01, .006, helm); }
  for (const x of [-.07, 0, .07]) box(.05, .09, .012, M.alloy, x, .30, .88, .004).rotation.x = -.5;

  const wf = wheel(M, K, alloy, RF, WF, BF), wr = wheel(M, K, alloy, RR, WR, BF), wheels = [];
  for (const sd of [-1, 1]) for (const [z, of, r, x] of [[ZF, wf, RF, XF], [ZR, wr, RR, XR]]) { const c = of.clone(); c.position.set(sd * x, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of, front: z === ZF, r}); }
  // the rear wing is part of the overall length and height on the sheet
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [0, .80, -.02], look: [0, .66, 3], fov: 76}, name: 'Genesis GMR-001 Hypercar', sub: '#10 · LMH · from your engineering sheet', length: 4.98, height: 1.12, centre: .55, road: true};
}
