// Gordon Murray Automotive T.50 (2022), from the owner's reference contact sheet and spec: a low silver three-seater 4,352 mm long, 1,850 mm wide and 1,164 mm high on a
// 2,700 mm wheelbase. A bubble canopy set forward on a flat deck between raised front wings, slim twin-projector lamps on the wing tops, dihedral doors with a deep
// intake ahead of each rear wheel, a ram-air scoop on the roof, rear haunches either side of a narrow spine, and the tail: a 400 mm fan in the middle of a black mesh
// panel between two ring lamps, a red T.50 script and a deep diffuser below. Gunmetal forged wheels (five pairs of spokes), Michelin tyres, 235/35 R19 and 295/30 R20.
// Inside: the driver sits in the middle with a passenger set back on each side; a blue dash with one big round rev counter between two small screens, a plain round
// wheel, an exposed gear lever on the right.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, sidewallText, curve, arc2, loft, rnd} from './kit.js';

const ZF = 1.35, ZR = -1.35, RF = .3236, RR = .3425, NOSE = 2.15, TAIL = -2.17, XF = .793, XR = .7625, BF = .2413, BR = .254, AF = .35, AR = .37;
const SB = .98, ST = .22, SW = -.62;   // screen base, screen top (the roof starts), back of the side windows

const W = curve([[-2.17, .80], [-2.05, .87], [-1.8, .915], [-1.35, .925], [-.95, .915], [-.55, .885], [-.1, .875], [.4, .88], [.9, .895], [1.35, .905], [1.75, .885], [1.98, .83], [2.1, .75], [2.15, .64]]),
  YB = curve([[-2.17, .30], [-2.0, .25], [-1.78, .15], [-1.35, .14], [0, .13], [1.35, .13], [1.9, .12], [2.15, .15]]),
  // the widest line down the flank
  YC = curve([[-2.17, .52], [-1.35, .50], [-.6, .44], [0, .40], [1.35, .44], [1.95, .34], [2.15, .26]]),
  // the crests of the wings
  YW = curve([[-2.17, .78], [-1.95, .84], [-1.5, .87], [-1.2, .865], [-.8, .80], [-.4, .72], [0, .68], [.5, .665], [1.0, .69], [1.35, .70], [1.7, .665], [1.95, .55], [2.08, .45], [2.15, .39]]),
  // the deck between the wings and the canopy (bonnet in front, beside the spine behind)
  YD = curve([[-2.17, .74], [-1.9, .77], [-1.4, .80], [-1.0, .80], [-.6, .74], [-.2, .69], [.3, .67], [.8, .67], [1.0, .67], [1.35, .655], [1.7, .56], [1.95, .46], [2.15, .36]]),
  // the canopy and spine: height on the centre line, half width at the deck
  H = curve([[-2.17, .78], [-1.9, .82], [-1.5, .875], [-1.1, .95], [-.75, 1.04], [-.45, 1.10], [-.1, 1.115], [.22, 1.08], [.5, .98], [.75, .85], [.98, .685], [1.2, .66], [2.15, .36]]),
  CW = curve([[-2.17, .24], [-1.6, .26], [-1.1, .32], [-.75, .48], [-.45, .61], [0, .66], [.45, .65], [.8, .60], [1.0, .50], [1.2, .3], [2.15, .2]]);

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
  return loft({section, yb: YB, zs, front: .03, rear: .004, wellX: .60, pick: (id, z, y) => {
    if ((id === 'side' || id === 'roofo' || id === 'roofc') && z < SB && z > ST) return 'glass';
    if (id === 'side' && z <= ST - .05 && z > SW + .2 * Math.min(1, Math.max(0, (y - YD(z)) / Math.max(.02, (Math.max(H(z), YD(z)) - YD(z)) * .62)))) return 'glass';
    return 'paint';
  }});
}

const text = (g, word, x, y, size, fg, w, style = '900', font = 'Arial') => { g.fillStyle = fg; g.font = `${style} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, x, y, w); };
const word = (str, fg, style = '900', w = 512, font = 'Arial') => canvasTex(w, 96, g => text(g, str, w / 2, 52, 70, fg, w - 16, style, font));
// the rev counter: white figures 0-12 on black, a red sector from 11, the needle at rest
const dialFace = () => canvasTex(512, 512, g => { const c = 256; g.fillStyle = '#08090a'; g.beginPath(); g.arc(c, c, 256, 0, 7); g.fill();
  const at = v => PI * .75 + PI * 1.5 * v / 12;
  g.strokeStyle = '#c4231c'; g.lineWidth = 16; g.beginPath(); g.arc(c, c, 214, at(11), at(12)); g.stroke();
  for (let i = 0; i <= 48; i++) { const a = at(i / 4), b = i % 4 === 0; g.strokeStyle = i >= 44 ? '#e0372c' : '#eceae2'; g.lineWidth = b ? 8 : 3; g.beginPath(); g.moveTo(c + Math.cos(a) * (b ? 182 : 200), c + Math.sin(a) * (b ? 182 : 200)); g.lineTo(c + Math.cos(a) * 226, c + Math.sin(a) * 226); g.stroke(); }
  g.fillStyle = '#eceae2'; g.font = '700 44px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i <= 12; i++) { const a = at(i); g.fillText(String(i), c + Math.cos(a) * 146, c + Math.sin(a) * 146); }
  g.font = '600 26px Arial'; g.fillText('x1000 r/min', c, c + 92); g.fillStyle = '#d8d4c8'; g.font = '700 30px Arial'; g.fillText('GMA', c, c - 80);
  g.strokeStyle = '#f2efe6'; g.lineWidth = 9; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(at(0)) * 200, c + Math.sin(at(0)) * 200); g.stroke(); g.fillStyle = '#1a1b1d'; g.beginPath(); g.arc(c, c, 26, 0, 7); g.fill(); });
// the small screens: a dark display with a few figures
const screen = left => canvasTex(256, 128, g => { g.fillStyle = '#05070a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#9fd2ff'; g.font = '700 46px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (left) { g.fillText('35', 150, 58); g.font = '600 18px Arial'; g.fillText('MPH', 150, 98); g.fillStyle = '#e8b13a'; g.fillRect(36, 34, 40, 60); } else { g.fillText('N', 96, 58); g.font = '600 18px Arial'; g.fillText('90°C   OIL', 150, 100); } });

// a forged wheel: five pairs of spokes that meet at the hub, a centre-lock nut, a deep barrel, the disc behind; Michelin tyre
function wheel(M, K, alloy, r, wide, R) {
  const g = new THREE.Group(), h = wide / 2, face = h * .72;
  const T = tyreParts([[-h * .74, R], [-h * .95, R + .015], [-h, r - .042], [-h * .96, r - .015], [-h * .82, r - .003], [-h * .5, r], [h * .5, r], [h * .82, r - .003], [h * .96, r - .015], [h, r - .042], [h * .95, R + .015], [h * .74, R]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  sidewallText(K, g, R + .018, r - .02, h + .001, [['MICHELIN', 0], ['PILOT SPORT 4S', 180]], 'rgba(150,148,140,.8)', .5);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[R + .004, -h * .7], [R - .004, face - .045], [R + .005, face], [R + .001, face + .011], [R - .013, face + .007], [R - .02, face - .025]], alloy);
  lathe([[R - .02, face - .025], [R - .03, -h * .45], [.02, -h * .45]], M.dark);
  K.cyl(R * .82, R * .82, .028, M.iron, face - .115, 0, 0, 'x', 56, g);
  K.cyl(R * .5, R * .5, .03, phys({color: 0x6d7072, metalness: .7, roughness: .4}), face - .09, 0, 0, 'x', 40, g);
  for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) {
    const s = new THREE.Shape(); s.moveTo(-.016, .045); s.lineTo(sd * .052 - .012, R - .018); s.lineTo(sd * .052 + .012, R - .018); s.lineTo(.016, .045); s.closePath();
    K.add(new THREE.ExtrudeGeometry(s, {depth: .02, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2}).rotateZ(i / 5 * PI * 2).rotateY(PI / 2), alloy, face - .05, 0, 0, g);
  }
  K.cyl(.058, .064, .05, alloy, face - .03, 0, 0, 'x', 36, g);
  K.cyl(.034, .038, .045, phys({color: 0xbfc2c4, metalness: .9, roughness: .25}), face + .004, 0, 0, 'x', 6, g);
  K.cyl(.014, .014, .02, M.chrome, face + .03, 0, 0, 'x', 16, g);
  return g;
}

export function build(M, {paint = 'silver'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const silver = phys({color: 0xbcc0c4, metalness: .55, roughness: .27, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.0});
  const carbon = phys({color: 0x1a1b1d, metalness: .2, roughness: .45, clearcoat: .6, clearcoatRoughness: .2});
  const alloy = phys({color: 0x4a4d51, metalness: .75, roughness: .3});
  const orange = paint === 'orange';
  const blue = phys({color: 0x1f4a8c, roughness: .92}), charcoal = phys({color: 0x2b2c2f, roughness: .9}), seatM = orange ? phys({color: 0xd2601c, roughness: .85}) : charcoal, accent = phys({color: 0xe07a1e, roughness: .6});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x1c2228); glass.opacity = .48;
  add(S.geo.paint, silver); add(S.geo.cap, silver); add(S.geo.under, M.dark); add(S.geo.glass, glass).castShadow = false;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0024, m = M.dark) => tube(pts, r, m, {bend: .01, cap: false});
  const onSide = (sd, zy, o = .003) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .003) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const rear = (x, y) => { let z = TAIL; for (; z < 0; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = (m, f = -3) => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = f; c.side = THREE.DoubleSide; return c; };
  const black = coat(M.dark), mesh = coat(phys({color: 0x111214, metalness: .4, roughness: .55})), wire = phys({color: 0x2a2c2e, metalness: .6, roughness: .4});
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .2, polygonOffset: true, polygonOffsetFactor: -5, depthWrite: false, side: THREE.DoubleSide});
  const onFlank = (m, sd, z, y, w, h) => sheet((u, v) => { const pz = z + sd * w * (.5 - u), py = y + h * (v - .5); return [sd * (sideX(pz, py) + .006), py, pz]; }, [20, 6], m, 6);
  const onNose = (m, x, y, w, h, o = .006) => sheet((u, v) => { const px = x + w * (u - .5), py = y + h * (v - .5); return [px, py, front(px, py) + o]; }, [20, 6], m, 6);
  const onTail = (m, x, y, w, h, o = .006) => sheet((u, v) => { const px = x - w * (u - .5), py = y + h * (v - .5); return [px, py, rear(px, py) - o]; }, [20, 8], m, 6);

  // ---- the nose: a black opening across the bottom in three parts, the carbon splitter under it, the small GMA badge on the bonnet tip
  for (const [x0, x1, y0, y1] of [[-.80, -.42, .14, .25], [-.30, .30, .14, .22], [.42, .80, .14, .25]]) {
    sheet((u, v) => { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * v; return [x, y, front(x, y) + .004]; }, [20, 4], mesh, 4);
    tube([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [x, y, front(x, y) + .006]), .004, carbon, {closed: true, bend: .02});
  }
  sheet((u, v) => { const x = -.86 + 1.72 * u, z = front(x, .12) - .12 + .17 * v; return [x * (1 - .03 * v), .095, z]; }, [30, 2], coat(carbon), 3);
  onNose(decal(word('GMA', '#e8eaec', '900', 256)), 0, .31, .09, .034, .008);

  for (const sd of [-1, 1]) {
    // ---- headlamps: a slim black bay along the top of each wing, swept back from the corner, with two round projectors and an LED line along its inner edge
    { const cx = sd * .60, cz = 1.86, at = (t, r, o) => { const c = Math.cos(t), s = Math.sin(t), sq = v => Math.sign(v) * Math.abs(v) ** .7, x = cx + .085 * r * sq(c) + sd * .05 * r * sq(s), z = cz + .2 * r * sq(s); return [x, topY(z, x) + o, z]; };
      sheet((u, v) => at(u * 2 * PI, v, .004), [48, 6], coat(M.iron), 4);
      for (const dz of [.085, -.06]) { const z = cz + dz, x = cx + sd * .05 * dz / .2, l = K.lamp(.045, x, topY(z, x) + .02, z, {rings: 2}); l.rotation.x = -1.05; }
      line(run(-.8, .8, 16).map(t => at(PI + t, .78, .008)), .0035, phys({color: 0xf6f4ee, emissive: 0xffffff, emissiveIntensity: .5, roughness: .2}));
      sheet((u, v) => at(u * 2 * PI, v, .014 + .02 * (1 - v * v)), [48, 6], glass.clone(), 5).material.opacity = .14;
      tube(run(0, 2 * PI, 48).slice(1).map(t => at(t, 1.02, .006)), .0035, M.dark, {closed: true, bend: .02}); }
    // ---- the door: shut lines, the deep scoop cut into its rear that runs into the intake ahead of the rear wheel
    line(onSide(sd, [[.80, .66], [.84, .40], [.78, .17], [-.50, .17], [-.56, .40], [-.60, .66]]));
    line(onTop(run(ST - .05, SW, 10).map(z => [sd * Math.min(CW(z), W(z) - .2) * .99, z])));
    { const P = [[-.62, .56], [-.97, .55], [-.97, .30], [-.66, .30]];
      sheet((u, v) => { const k = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), t = k - i, a = P[i], b = P[i + 1], z = a[0] + (b[0] - a[0]) * t, y0 = a[1] + (b[1] - a[1]) * t, cy = .43, y = y0 + (cy - y0) * v; return [sd * (sideX(z, y) + .003 - .05 * Math.sin(v * PI / 2)), y, z]; }, [40, 6], black, 4);
      line(onSide(sd, run(.70, -.62, 24).map(z => [z, .50 + .06 * Math.max(0, (-z - .1) / .52)])), .003, M.dark);
      tube([...P, P[0]].map(([z, y]) => [sd * (sideX(z, y) + .004), y, z]), .006, carbon, {closed: true, bend: .05}); }
    // the sill: a carbon blade under the doors
    sheet((u, v) => { const z = -.98 + 1.98 * u, y = .13 + .07 * v; return [sd * (sideX(z, y) + .004), y, z]; }, [40, 2], coat(carbon), 3);
    // the small Gordon Murray script behind the front wheel
    onFlank(decal(word('GORDON MURRAY', '#d9dcdf', 'italic 700', 512)), sd, .80, .34, .26, .03);
    // ---- the mirror: a silver cap on a slim stalk from the top of the door
    { const z = .64, y0 = YD(z) - .005, x0 = sd * (sideX(z, y0) - .02); tube([[x0, y0, z], [x0 + sd * .07, y0 + .07, z - .02], [x0 + sd * .11, y0 + .09, z - .04]], .009, silver, {bend: .03});
      box(.12, .065, .085, silver, x0 + sd * .15, y0 + .10, z - .05, .028); add(new THREE.PlaneGeometry(.10, .048).rotateY(PI), chr, x0 + sd * .15, y0 + .10, z - .094); }
    // the screen pillar and the window seals
    line(run(SB, ST, 24).map(z => { const x = sd * Math.min(CW(z), W(z) - .2); return [x, topY(z, x) + .004, z]; }), .008, M.black);
    { const P = (z, k) => { const p = section(z)[4].pts, q = p[Math.round(k * (p.length - 1))]; return [sd * (q[0] + .003), q[1] + .003, z]; };
      tube([...run(ST - .05, SW, 16).map(z => P(z, .04)), ...run(SW + .2, ST - .05, 16).map(z => P(z, .98))], .0065, M.black, {closed: true, bend: .01}); }
    // the wheel arch lips
    for (const [c, a] of [[ZF, AF], [ZR, AR]]) tube(run(.03, PI - .03, 40).map(t => { const z = c - a * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .002), p[1] + .002, z]; }), .006, silver, {bend: .006});
    // ---- the tail: a ring lamp high in each corner, a smaller red lamp low down
    { const x = sd * .66, y = .62, z = rear(x, y) - .006; cyl(.098, .098, .02, M.black, x, y, z + .004, 'z', 48);
      torus(.078, .011, phys({color: 0xd8160e, emissive: 0xc00800, emissiveIntensity: 1.1, roughness: .2}), x, y, z - .006, 'z', K.root, 56);
      torus(.096, .004, M.dark, x, y, z - .004, 'z', K.root, 56); cyl(.06, .06, .006, phys({color: 0x18090a, roughness: .3}), x, y, z - .002, 'z', 40); }
    { const x = sd * .62, y = .30, z = rear(x, y) - .004; cyl(.024, .024, .012, M.red, x, y, z, 'z', 24); }
  }
  // the black mesh panel across the tail
  onTail(mesh, 0, .53, 1.52, .30, .003);
  for (let i = 0; i <= 18; i++) { const x = -.74 + i * 1.48 / 18; line([[x, .38, rear(x, .38) - .007], [x, .68, rear(x, .68) - .007]], .002, wire); }
  for (let i = 0; i <= 6; i++) { const y = .38 + i * .05; line(run(-.74, .74, 20).map(x => [x, y, rear(x, y) - .007]), .002, wire); }
  // the fan: a 400 mm duct with a carbon ring, the stator and swept blades
  { const fy = .53, fz = rear(0, fy) - .01, bladeM = new THREE.MeshStandardMaterial({color: 0x3c3f42, metalness: .55, roughness: .35, side: THREE.DoubleSide});
    torus(.212, .018, carbon, 0, fy, fz, 'z', K.root, 96); torus(.198, .004, M.alloy, 0, fy, fz - .008, 'z', K.root, 96);
    cyl(.2, .2, .1, M.dark, 0, fy, fz + .05, 'z', 64);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; box(.012, .19, .012, carbon, Math.cos(a) * .1, fy + Math.sin(a) * .1, fz - .004, .003).rotation.z = a - PI / 2; }
    for (let i = 0; i < 11; i++) { const a0 = i * 2 * PI / 11, P = [], I = [];
      for (let j = 0; j <= 8; j++) { const t = j / 8, r = .062 + .13 * t, b = a0 + .5 * t; for (const e of [-1, 1]) { const ang = b + e * (.13 - .07 * t); P.push(r * Math.cos(ang), fy + r * Math.sin(ang), fz + .02 + .012 * e); } if (j < 8) { const k = j * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); add(g, bladeM); }
    cyl(.058, .064, .05, alloy, 0, fy, fz + .01, 'z', 36); cyl(.03, .03, .01, M.chrome, 0, fy, fz - .016, 'z', 24); }
  // the red T.50 script on the right of the mesh, the GMA plate low in the middle
  onTail(decal(word('T.50', '#e0241c', 'italic 900', 256)), -.42, .735, .14, .05, .006);
  onTail(decal(canvasTex(256, 96, g => { g.fillStyle = '#e6e8ea'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#16171a'; g.fillRect(6, 6, 244, 84); text(g, 'GMA', 128, 52, 62, '#e6e8ea', 230); })), 0, .32, .16, .06, .006);
  // the active spoiler flaps along the top of the tail
  for (const sd of [-1, 1]) sheet((u, v) => { const x = sd * (.12 + .58 * u), z = -2.02 - .12 * v; return [x, topY(z, x) + .006 + .01 * v, z]; }, [14, 2], coat(carbon), 4);
  line(run(-.7, .7, 30).map(x => [x, topY(-2.02, x) + .007, -2.02]), .002, M.dark);
  // ---- the diffuser: a carbon tray rising under the tail with five fences
  { const z0 = -1.6, z1 = TAIL + .01; box(1.56, .02, .1, carbon, 0, .1, z0, .006);
    sheet((u, v) => { const x = -.80 + 1.6 * u, z = z0 + (z1 - z0) * v; return [x, .1 + .19 * v * v, z]; }, [20, 10], coat(carbon), 3);
    for (const x of [-.6, -.32, 0, .32, .6]) { const s = new THREE.Shape(); s.moveTo(0, .1); s.lineTo(-(z1 - z0), .1); s.lineTo(-(z1 - z0), .30); s.lineTo(-.15, .12); s.closePath();
      add(new THREE.ExtrudeGeometry(s, {depth: .008, bevelEnabled: false}).rotateY(PI / 2), carbon, x - .004, 0, z0); } }
  // ---- the roof scoop: a low silver hood on the centre line with a black mouth facing forward
  { const z0 = -.28, z1 = -.92, hw = .13;
    sheet((u, v) => { const z = z0 + (z1 - z0) * v, x = hw * (2 * u - 1) * (1 - .25 * v), lift = (.05 - .018 * v) * Math.sin(PI * u) ** .5 * Math.min(1, v * 5); return [x, topY(z, x) + .004 + lift, z]; }, [16, 20], coat(silver, 0), 3);
    sheet((u, v) => { const x = hw * (2 * u - 1), lift = .05 * Math.sin(PI * u) ** .5 * v; return [x, topY(z0, x) + .004 + lift, z0 + .002]; }, [16, 4], black, 5); }
  // screen seals, the single wiper
  for (const z of [SB, ST]) tube(run(-1, 1, 30).map(u => { const x = u * Math.min(CW(z), .64) * .98; return [x, topY(z, x) + .004, z]; }), .007, M.black, {bend: .01});
  line(onTop([[.22, SB - .03], [0, .78], [-.24, .62]], .02), .007, M.black);

  // ---- cockpit: the tub, three seats (the driver's in the middle, the passengers set back each side), the blue dash, the rev counter between two screens, the gear lever
  box(1.3, .02, 1.6, carbon, 0, .15, .1, .005); box(1.3, .52, .03, carbon, 0, .42, -.66, .01);
  for (const sd of [-1, 1]) box(.05, .3, 1.5, carbon, sd * .66, .32, .05, .015);
  const seat = (x, z, wide, m, back = .58) => { box(wide, .09, .44, m, x, .22, z, .04); for (const s of [-1, 1]) box(.06, .14, .42, m, x + s * (wide / 2 - .03), .26, z, .025);
    const b = new THREE.Group(); b.position.set(x, .26, z - .22); b.rotation.x = -.32; K.root.add(b); box(wide, back, .08, m, 0, back / 2, 0, .035, b); for (const s of [-1, 1]) box(.07, back * .8, .13, m, s * (wide / 2 - .035), back * .42, .04, .03, b);
    box(.012, back * .9, .004, accent, 0, back * .46, .042, .001, b); return b; };
  seat(0, .02, .42, seatM); for (const s of [-1, 1]) seat(s * .45, -.32, .36, charcoal, .5);
  box(1.24, .07, .34, blue, 0, .615, .70, .02); box(.46, .1, .15, blue, 0, .67, .56, .03);
  const dial = new THREE.MeshStandardMaterial({map: dialFace(), roughness: .3});
  add(new THREE.CircleGeometry(.07, 48).rotateY(PI), dial, 0, .70, .483); torus(.072, .006, M.alloy, 0, .70, .482, 'z', K.root, 48);
  for (const s of [-1, 1]) { const tex = screen(s < 0), sc = new THREE.MeshStandardMaterial({map: tex, roughness: .25, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .25});
    box(.1, .062, .012, M.black, s * .15, .675, .482, .004); add(new THREE.PlaneGeometry(.088, .05).rotateY(PI), sc, s * .15, .675, .4755);
    // the mirror screens at each end of the dash
    box(.12, .065, .02, M.black, s * .54, .68, .62, .006); add(new THREE.PlaneGeometry(.105, .052).rotateY(PI), sc, s * .54, .68, .609); }
  cyl(.017, .02, .2, M.black, 0, .6, .45, 'z', 18).rotation.x = .26;
  const helm = new THREE.Group(); helm.position.set(0, .60, .33); helm.rotation.x = .26; K.root.add(helm);
  torus(.165, .016, M.black, 0, 0, 0, 'z', helm, 72);
  for (const a of [PI * 1.5, .25, PI - .25]) { const s = new THREE.Group(); s.rotation.z = a; helm.add(s); box(.13, .03, .01, alloy, .085, 0, .004, .004, s); }
  cyl(.05, .05, .03, M.black, 0, 0, .006, 'z', 36, helm); add(new THREE.CircleGeometry(.03, 24).rotateY(PI), decal(word('GMA', '#d8dadc', '900', 256)), 0, 0, -.01, helm);
  // the gear lever: a tall polished rod with a round knob over an open gate, on the driver's right
  { const x = -.22, z = .30; box(.1, .05, .22, alloy, x, .4, z, .01); for (let i = 0; i < 3; i++) box(.004, .006, .1, M.dark, x - .03 + i * .03, .428, z, .001);
    tube([[x, .42, z], [x, .62, z - .03]], .008, M.chrome, {cap: false}); add(new THREE.SphereGeometry(.024, 20, 14), M.chrome, x, .64, z - .034);
    box(.016, .02, .03, phys({color: 0xc41a14, roughness: .35}), x - .02, .58, z - .02, .004); }
  // the pedals: three machined alloy pads
  for (const x of [-.09, 0, .09]) { box(.05, .09, .012, M.alloy, x, .3, .86, .004).rotation.x = -.5; tube([[x, .32, .87], [x, .5, .9]], .006, phys({color: 0xb08a3c, metalness: .8, roughness: .35}), {cap: false}); }

  const wf = wheel(M, K, alloy, RF, .235, BF), wr = wheel(M, K, alloy, RR, .295, BR), wheels = [];
  for (const sd of [-1, 1]) for (const [z, of, r, x] of [[ZF, wf, RF, XF], [ZR, wr, RR, XR]]) { const c = of.clone(); c.position.set(sd * x, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of, front: z === ZF, r}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [0, .95, -.12], look: [0, .78, 3], fov: 76}, name: 'Gordon Murray T.50', sub: '2022 · ' + (orange ? 'orange seats' : 'blue interior') + ' · from your reference sheet', length: 4.352, height: 1.164, centre: .55, road: true};
}
