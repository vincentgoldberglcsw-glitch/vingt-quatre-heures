// 1969 McLaren M6GT, from the owner's reference contact sheet and spec (the cream MSO car): Bruce McLaren's road coupé on the M6 Can-Am chassis, 3,937 mm long,
// 1,727 mm wide and only 1,041 mm high on a 2,375 mm wheelbase. Tall front wing pontoons with the headlamps under clear covers in their noses, a low bonnet between them
// with a dark exit duct, a wide intake low in the nose, a raked wraparound screen, butterfly doors cut into the roof, chrome fillers and louvres on the wing tops, five
// louvres low ahead of each rear wheel, a window over the engine showing the eight intake trumpets, and a flat tail with horizontal oval lamps either side of the MSO M6GT
// plate. Dark magnesium wheels with polished rims. Inside: right-hand drive, green seats, a black three-spoke wheel, bare aluminium sills, a wooden gear knob.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, curve, arc2, loft, rnd} from './kit.js';

const ZF = 1.1875, ZR = -1.1875, RF = .3195, RR = .323, RIM = .1905, NOSE = 2.07, TAIL = -1.84, XF = .6605, XR = .6605, AF = .36, AR = .37;
const SB = .80, ST = .05, SW = -.48, EW0 = -.66, EW1 = -1.42;   // screen base, screen top, back of the side windows; the engine window

const W = curve([[-1.84, .80], [-1.6, .855], [-1.19, .8635], [-.7, .85], [-.2, .81], [.4, .815], [.9, .84], [1.19, .85], [1.7, .82], [1.95, .74], [2.07, .60]]),
  YB = curve([[-1.84, .26], [-1.6, .2], [-1.2, .16], [0, .14], [1.2, .14], [1.9, .15], [2.07, .2]]),
  YC = curve([[-1.84, .50], [-1.2, .48], [0, .40], [1.2, .40], [1.9, .33], [2.07, .28]]),
  // the crests of the wing pontoons and rear haunches
  YW = curve([[-1.84, .76], [-1.6, .81], [-1.19, .83], [-.8, .80], [-.4, .72], [0, .69], [.5, .70], [1.0, .735], [1.19, .74], [1.6, .70], [1.9, .60], [2.07, .47]]),
  // the valleys: the bonnet between the pontoons, the deck beside the engine window
  YD = curve([[-1.84, .74], [-1.5, .78], [-1.1, .79], [-.7, .76], [-.3, .70], [.3, .66], [.75, .60], [1.1, .555], [1.5, .48], [1.85, .39], [2.07, .32]]),
  // the canopy and engine cover: height on the centre line and half width at the deck
  H = curve([[-1.84, .76], [-1.6, .79], [-1.3, .83], [-.9, .90], [-.55, .985], [-.2, 1.035], [.05, 1.03], [.35, .92], [.6, .76], [.8, .615], [1.0, .565], [2.07, .32]]),
  CW = curve([[-1.84, .36], [-1.4, .42], [-.9, .47], [-.5, .58], [0, .63], [.45, .62], [.75, .56], [.9, .48], [1.2, .45], [1.7, .45], [2.07, .38]]);

// Preserve exact tyre-centred crown and carry the opening smoothly down to the sill.
const opening = (z,c,r,k,hub) => {
  const d=Math.abs(z-c), edge=.045;
  if(d>=r+edge)return 0;
  if(d<r)return hub+Math.sqrt(Math.max(0,r*r-d*d))*k;
  const t=(d-r)/edge; return YB(z)+(hub-YB(z))*(1-t*t*(3-2*t));
};
const arch = z => Math.max(opening(z,ZF,AF,.97,RF),opening(z,ZR,AR,.97,RR));

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YC(z), bo + .015), yw = Math.max(YW(z), yc + .03), deck = Math.min(YD(z), yw - .025), h = Math.max(H(z), deck), rise = h - deck, k = Math.min(1, rise / .12),
    sill = [w - .025, bo], c = [w, yc], sh = [w - .014, yw - .04], top = [w - .09, yw],
    p6 = [Math.min(CW(z), w - .2), deck], p7 = [p6[0] * .9, deck + rise * .6], p8 = [p6[0] * .56, deck + rise * .94], p9 = [0, h + .003],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 8, sill, [w + .002, bo + (yc - bo) * .45], c), arc2('up', 8, c, mid(c, sh, .006), sh), arc2('sh', 8, sh, [w - .016, yw + .002], top),
    arc2('led', 14, top, [p6[0] + .025, top[1] - .01], p6), arc2('side', 14, p6, mid(p6, p7, .025 * k, .005 * k), p7),
    arc2('roofo', 9, p7, mid(p7, p8, .01 * k, .016 * k), p8), arc2('roofc', 10, p8, mid(p8, p9, 0, .012 * k), p9)];
}

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SB, ST, SW, ST - .04, EW0, EW1]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .014) zs.push(z);
  for (const [c, a] of [[ZF, AF], [ZR, AR]]) for (let i = 0; i <= 48; i++) zs.push(c - (a + .004) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .02, rear: .007, wellX: .54, pick: (id, z, y) => {
    if ((id === 'roofo' || id === 'roofc') && z < SB && z > ST) return 'glass'; if (id === 'side' && z < SB - .2 && z > ST) return 'glass';
    if (id === 'side' && z <= ST - .04 && z > SW + .16 * Math.min(1, Math.max(0, (y - YD(z)) / Math.max(.02, (Math.max(H(z), YD(z)) - YD(z)) * .6)))) return 'glass';
    if ((id === 'roofo' || id === 'roofc') && z < EW0 && z > EW1) return 'glass';
    return 'paint';
  }});
}

const text = (g, word, x, y, size, fg, w, style = '900', font = 'Arial') => { g.fillStyle = fg; g.font = `${style} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, x, y, w); };
const word = (str, fg, style = '900', w = 512, font = 'Arial') => canvasTex(w, 96, g => text(g, str, w / 2, 52, 70, fg, w - 16, style, font));
const dialFace = (max, step, label) => canvasTex(256, 256, g => { const c = 128; g.fillStyle = '#0b0b0b'; g.beginPath(); g.arc(c, c, 128, 0, 7); g.fill();
  const at = v => PI * .75 + PI * 1.5 * v / max;
  for (let v = 0; v <= max; v += step / 2) { const a = at(v), b = (v / step) % 1 === 0; g.strokeStyle = '#eeeae0'; g.lineWidth = b ? 4 : 2; g.beginPath(); g.moveTo(c + Math.cos(a) * (b ? 92 : 102), c + Math.sin(a) * (b ? 92 : 102)); g.lineTo(c + Math.cos(a) * 112, c + Math.sin(a) * 112); g.stroke(); }
  g.fillStyle = '#eeeae0'; g.font = '700 20px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let v = 0; v <= max; v += step) { const a = at(v); g.fillText(String(v), c + Math.cos(a) * 72, c + Math.sin(a) * 72); }
  g.font = '600 15px Arial'; g.fillText(label, c, c + 44);
  g.strokeStyle = '#ef6a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(at(0)) * 96, c + Math.sin(at(0)) * 96); g.stroke(); });

// a dark magnesium wheel: five broad spokes in a deep polished rim, a knock-off centre; a wide tyre (no maker's name: the photos don't show one)
function wheel(M, K, mag, polish, r, wide, R) {
  const g = new THREE.Group(), h = wide / 2, face = h * .74;
  const T = tyreParts([[-h * .74, R], [-h * .95, R + .016], [-h, r - .045], [-h * .95, r - .016], [-h * .8, r - .003], [-h * .5, r], [h * .5, r], [h * .8, r - .003], [h * .95, r - .016], [h, r - .045], [h * .95, R + .016], [h * .74, R]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[R + .005, -h * .72], [R - .004, face - .04], [R + .007, face], [R + .002, face + .012], [R - .014, face + .008], [R - .02, face - .02]], polish);
  lathe([[R - .02, face - .02], [R - .024, face - .1], [R * .62, face - .11], [.02, face - .11]], mag);
  for (let i = 0; i < 5; i++) { const s = new THREE.Shape(); s.moveTo(-.03, .04); s.lineTo(-.024, R - .022); s.lineTo(.024, R - .022); s.lineTo(.03, .04); s.closePath();
    K.add(new THREE.ExtrudeGeometry(s, {depth: .03, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 3}).rotateZ(i / 5 * PI * 2 + .3).rotateY(PI / 2), mag, face - .1, 0, 0, g); }
  lathe([[.075, face - .08], [.07, face - .03], [.05, face - .01], [.001, face - .005]], mag);
  K.cyl(.036, .04, .05, polish, face, 0, 0, 'x', 6, g);
  for (let j = 0; j < 3; j++) { const e = new THREE.Group(); e.position.set(face + .01, 0, 0); e.rotation.x = j * PI * 2 / 3; g.add(e); K.box(.018, .022, .07, polish, 0, 0, .05, .008, e); }
  return g;
}

export function build(M, {paint = 'cream'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const col = /^#/.test(paint) ? paint : ({cream: '#f0ebdf', papaya: '#e8701e'})[paint] || '#ece7da';
  const papaya = new THREE.Color(col).r > .8 && new THREE.Color(col).b < .3;
  const body = phys({color: new THREE.Color(col).getHex(), metalness: .05, roughness: .22, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .9});
  const mag = phys({color: 0x26272a, metalness: .6, roughness: .42}), polish = phys({color: 0xd8dadb, metalness: .95, roughness: .14});
  const alu = phys({color: 0xb9bdbf, metalness: .85, roughness: .35}), seatM = phys({color: papaya ? 0x1b1c1e : 0x1c5a46, roughness: .72, sheen: .18, sheenRoughness: .7}), carpet = phys({color: 0x141414, roughness: .95});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x1d262b); glass.opacity = .35; glass.metalness = 0; glass.roughness = .05; glass.clearcoatRoughness = .04;
  add(S.geo.paint, body).userData.m6gtShell=true; add(S.geo.cap, body).userData.m6gtShell=true; add(S.geo.under, M.dark); {const m=add(S.geo.glass, glass);m.castShadow=false;m.userData.m6gtShell=true;}
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0022, m = M.dark) => tube(pts, r, m, {bend: .01, cap: false});
  const onSide = (sd, zy, o = .003) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .003) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .003) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const rear = (x, y) => { let z = TAIL; for (; z < 0; z += .003) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = (m, f = -3) => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = f; c.side = THREE.DoubleSide; return c; };
  const black = coat(M.dark), decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .1, polygonOffset: true, polygonOffsetFactor: -5, depthWrite: false, side: THREE.DoubleSide});
  const onNose = (m, x, y, w, h, o = .006) => sheet((u, v) => { const px = x + w * (u - .5), py = y + h * (v - .5); return [px, py, front(px, py) + o]; }, [20, 6], m, 6);
  const onTail = (m, x, y, w, h, o = .006) => sheet((u, v) => { const px = x - w * (u - .5), py = y + h * (v - .5); return [px, py, rear(px, py) - o]; }, [20, 6], m, 6);
  const rect = (x0, x1, y0, y1, at, m, o = .003) => sheet((u, v) => at(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, o), [16, 4], m, 4);

  // ---- the nose: the wide intake low in the middle, the small McLaren badge above it, the dark exit duct on the bonnet
  rect(-.40, .40, .17, .27, (x, y, o) => [x, y, front(x, y) + o], black);
  tube([[-.40, .17], [.40, .17], [.40, .27], [-.40, .27]].map(([x, y]) => [x, y, front(x, y) + .005]), .004, M.dark, {closed: true, bend: .03});
  onNose(decal(word('McLAREN', '#2a2b2e', '700', 384)), 0, .31, .14, .028, .006);
  sheet((u, v) => { const z = 1.22 + .3 * v, x = (.22 + .04 * v) * (2 * u - 1); return [x, topY(z, x) + .003, z]; }, [12, 6], black, 4);
  for (const sd of [-1, 1]) {
    // ---- the headlamp: a round lamp in the nose of the pontoon under a clear cover shaped to the wing
    { const cx = sd * .64, cy = .45, at = (t, r, o) => { const x = cx + .1 * r * Math.cos(t), y = cy + .075 * r * Math.sin(t); return [x, y, front(x, y) + o]; };
      sheet((u, v) => at(u * 2 * PI, v, .003), [48, 6], black, 4);
      const l = K.lamp(.06, cx, cy, front(Math.abs(cx), cy) + .004, {rings: 3}); l.rotation.y = sd * .2; l.rotation.x = -.35;
      const lensCover = glass.clone(); lensCover.color.set(0xe3e4df); lensCover.opacity = .14; lensCover.roughness = .035;
      sheet((u, v) => at(u * 2 * PI, v, .006 + .04 * (1 - v * v)), [48, 6], lensCover, 5);
      tube(run(0, 2 * PI, 48).slice(1).map(t => at(t, 1.0, .005)), .003, M.dark, {closed: true, bend: .02}); }
    // the indicator under it
    rect(sd * .52, sd * .70, .27, .30, (x, y, o) => [x, y, front(Math.abs(x), y) + o], coat(phys({color: 0xe8901c, emissive: 0x7a3a00, emissiveIntensity: .5, roughness: .2})));
    // louvres on the wing top behind the wheel, the chrome filler ahead of the screen
    for (let i = 0; i < 4; i++) { const z = .96 - i * .04; line(onTop(run(.62, .78, 6).map(x => [sd * x, z]), .003), .006, M.dark); }
    { const x = sd * .66, z = .84; cyl(.04, .04, .016, chr, x, topY(z, Math.abs(x)) + .006, z, 'y', 28); }
    // ---- the butterfly door: its shut lines down the side and over onto the roof
    line(onSide(sd, [[.56, .22], [.56, YD(.56) - .01]])); line(onSide(sd, [[-.50, .22], [-.50, YD(-.5) - .02]])); line(onSide(sd, run(.56, -.50, 20).map(z => [z, .22])));
    line(onTop(run(ST - .02, SW - .02, 14).map(z => [sd * .16, z]), .004));
    // the five louvres low ahead of the rear wheel
    for (let i = 0; i < 5; i++) { const y = .27 + i * .045; sheet((u, v) => { const z = -.60 - .22 * u, yy = y + .02 * v; return [sd * (sideX(z, yy) + .003 - .02 * (1 - v)), yy, z]; }, [10, 2], black, 4); }
    // the wheel-arch edges
    for (const [c, a] of [[ZF, AF], [ZR, AR]]) tube(run(.03, PI - .03, 40).map(t => { const z = c - a * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .002), p[1] + .002, z]; }), .006, body, {bend: .006});
    // the window seals and screen pillar
    line(run(SB, ST, 24).map(z => { const x = sd * Math.min(CW(z), W(z) - .2); return [x, topY(z, Math.abs(x)) + .004, z]; }), .007, M.black);
    { const P = (z, kk) => { const p = section(z)[4].pts, q = p[Math.round(kk * (p.length - 1))]; return [sd * (q[0] + .003), q[1] + .003, z]; };
      tube([...run(ST - .04, SW, 16).map(z => P(z, .04)), ...run(SW + .16, ST - .04, 16).map(z => P(z, .98))], .006, M.black, {closed: true, bend: .01}); }
    // ---- the tail: a horizontal oval lamp in a dark bezel each side, the exhaust below
    { const x = sd * .55, y = .55, z = rear(x, y) - .004; for (const [rx, ry, m, dz] of [[.13, .045, M.black, 0], [.115, .033, phys({color: 0xc8140e, emissive: 0x900800, emissiveIntensity: .9, roughness: .18}), -.006]]) {
        const s = new THREE.Shape(); s.absellipse(0, 0, rx, ry, 0, PI * 2); add(new THREE.ShapeGeometry(s, 32).rotateY(PI), m, x, y, z + dz); } }
    tube([[sd * .3, .2, TAIL + .25], [sd * .3, .2, TAIL - .02]], .03, M.iron, {cap: false}); torus(.03, .005, chr, sd * .3, .2, TAIL - .02, 'z', K.root, 20);
  }
  // the plate, the black valance, the lip along the top of the tail
  onTail(decal(canvasTex(512, 128, g => { g.fillStyle = '#121212'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#b8b8b8'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116); text(g, 'MSO M6GT', 256, 68, 84, '#e8e8e8', 470, '700'); })), 0, .52, .38, .095, .006);
  onTail(coat(phys({color: 0x151515, roughness: .6})), 0, .30, 1.4, .1, .004);
  tube(run(-.78, .78, 40).map(x => [x, topY(TAIL + .02, Math.abs(x)) + .01, TAIL + .015]), .012, body, {bend: .02});

  // ---- the engine under its window: the V8's eight intake trumpets and a dark bay
  box(.7, .02, .72, M.dark, 0, .58, -1.04, .005);
  for (const sd of [-1, 1]) { box(.18, .14, .62, phys({color: 0x55585a, metalness: .6, roughness: .4}), sd * .14, .66, -1.04, .02);
    for (let i = 0; i < 4; i++) { const z = -.82 - i * .145; cyl(.03, .024, .12, chr, sd * .14, .79, z, 'y', 20); torus(.03, .004, chr, sd * .14, .85, z, 'y', K.root, 20); } }

  // the black headliner under the roof
  sheet((u, v) => { const z = SW + .02 + (ST - SW - .06) * v, x = (2 * u - 1) * .85 * CW(z); return [x, topY(z, Math.abs(x)) - .018, z]; }, [16, 12], coat(M.black, 0), 2);
  // ---- cockpit, right-hand drive (the driver at -x): bare aluminium sills, green seats, a black dash full of dials, the three-spoke wheel, the wooden gear knob
  box(1.3, .02, 1.3, carpet, 0, .14, -.05, .005); box(1.3, .5, .03, M.dark, 0, .4, -.62, .01);
  for (const sd of [-1, 1]) box(.12, .22, 1.2, alu, sd * .7, .26, -.02, .01);
  const seat = x => { box(.4, .07, .44, seatM, x, .2, -.2, .03); for (const s of [-1, 1]) box(.05, .12, .42, seatM, x + s * .18, .24, -.2, .02);
    const b = new THREE.Group(); b.position.set(x, .24, -.42); b.rotation.x = -.42; K.root.add(b); box(.4, .5, .07, seatM, 0, .25, 0, .03, b); for (const s of [-1, 1]) box(.05, .42, .1, seatM, s * .18, .23, .04, .02, b); };
  seat(-.3); seat(.3);
  box(1.2, .14, .2, M.dark, 0, .55, .62, .02);
  for (const [x, r, max, step, lab] of [[-.38, .046, 8, 1, 'RPM x1000'], [-.21, .046, 200, 20, 'MPH'], [-.08, .026, 100, 25, 'OIL'], [.0, .026, 120, 40, 'WATER'], [.08, .026, 4, 1, 'FUEL']]) {
    add(new THREE.CircleGeometry(r, 32).rotateY(PI), new THREE.MeshStandardMaterial({map: dialFace(max, step, lab), roughness: .3}), x, .56, .515); torus(r + .003, .004, chr, x, .56, .514, 'z', K.root, 32); }
  for (let i = 0; i < 5; i++) cyl(.004, .004, .03, chr, .14 + i * .04, .52, .51, 'z', 8);
  cyl(.018, .02, .26, M.black, -.3, .54, .36, 'z', 16).rotation.x = .3;
  const helm = new THREE.Group(); helm.position.set(-.3, .56, .24); helm.rotation.x = .3; K.root.add(helm);
  torus(.165, .017, M.black, 0, 0, 0, 'z', helm, 72);
  for (const a of [PI * 1.5, .3, PI - .3]) { const s = new THREE.Group(); s.rotation.z = a; helm.add(s); box(.15, .03, .006, alu, .08, 0, .004, .002, s); for (let i = 0; i < 2; i++) cyl(.006, .006, .008, M.dark, .06 + i * .045, 0, .004, 'z', 10, s); }
  cyl(.04, .04, .03, M.black, 0, 0, .004, 'z', 32, helm); add(new THREE.CircleGeometry(.03, 24).rotateY(PI), decal(word('McLAREN', '#d03a1a', '900', 384)), 0, 0, -.012, helm);
  tube([[-.04, .2, .08], [-.04, .42, .02]], .007, chr, {cap: false}); add(new THREE.SphereGeometry(.024, 16, 12), phys({color: 0x6e3d1e, roughness: .35, clearcoat: .6}), -.04, .44, .015);

  const wf = wheel(M, K, mag, polish, RF, .215, RIM), wr = wheel(M, K, mag, polish, RR, .265, RIM), wheels = [];
  for (const sd of [-1, 1]) for (const [z, of, r, x] of [[ZF, wf, RF, XF], [ZR, wr, RR, XR]]) { const c = of.clone(); c.position.set(sd * x, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of, front: z === ZF, r}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [-.3, .86, -.3], look: [-.3, .7, 3], fov: 76}, name: 'McLaren M6GT', sub: '1969 · ' + (papaya ? 'papaya orange' : 'MSO cream, green seats') + ' · from your reference sheet', length: 3.937, height: 1.041, centre: .48, road: true};
}
