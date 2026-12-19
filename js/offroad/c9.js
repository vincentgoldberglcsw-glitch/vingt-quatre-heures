// Sauber-Mercedes C9 No. 62 (1989), from the owner's reference sheet and pictures: the Group C "Silver Arrow". A broad flat silver body 4.8 m long and 1.07 m high, a teardrop
// canopy set on a flat deck between low wings, covered twin headlamps, three black openings across the nose, louvres on the front wings, long black ducts in the doors, rear
// wheels half sunk under the deck, a wide black rear wing on two struts with AEG end plates, yellow mirrors, dark spoked wheels with red centre nuts. Right-hand drive.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, curve, arc2, loft, rnd} from './kit.js';

const ZF = 1.28, ZR = -1.42, NOSE = 2.36, TAIL = -2.30, TRF = .32, TRR = .355, XF = .80, XR = .77;
const SB = .98, ST = .34, SW = -.36;   // screen base, screen top (start of the roof), back of the side windows

const W = curve([[-2.30, .95], [-1.9, .99], [-1.42, .99], [-.8, .95], [-.1, .93], [.7, .94], [1.28, .99], [1.9, .985], [2.2, .95], [2.36, .86]]),
  YB = curve([[-2.30, .42], [-2.0, .36], [-1.8, .13], [1.6, .07], [2.36, .09]]),
  YC = curve([[-2.30, .52], [-1.42, .50], [0, .42], [1.28, .44], [2.0, .32], [2.36, .22]]),
  // the crests of the wings, down the outside
  YW = curve([[-2.30, .76], [-1.9, .79], [-1.42, .79], [-.8, .74], [-.1, .69], [.6, .68], [1.0, .71], [1.3, .72], [1.7, .66], [2.0, .55], [2.2, .45], [2.36, .33]]),
  // the deck between them
  YD = curve([[-2.30, .72], [-1.9, .75], [-1.2, .76], [-.3, .70], [.6, .66], [1.0, .645], [1.4, .575], [1.9, .485], [2.2, .41], [2.36, .32]]),
  // the canopy: its height on the centre line and its half width at the deck
  H = curve([[-2.30, .72], [-1.4, .775], [-.95, .84], [-.55, .985], [-.1, 1.065], [.3, 1.045], [.62, .90], [1.0, .65], [1.4, .575], [2.36, .32]]),
  CW = curve([[-2.30, .20], [-1.3, .25], [-.8, .42], [-.3, .57], [.3, .58], [.7, .52], [1.0, .30], [1.2, .2], [2.36, .2]]);

const arch = z => { const f = Math.abs(z - ZF), r = Math.abs(z - ZR); if (f < .40) return TRF + Math.sqrt(.16 - f * f) * .97; if (r < .43) return Math.min(.625, TRR + Math.sqrt(.185 - r * r)); return 0; };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YC(z), bo + .015), yw = Math.max(YW(z), yc + .02), deck = YD(z), h = Math.max(H(z), deck), rise = h - deck,
    sill = [w - .025, bo], c = [w, yc], sh = [w - .012, yw - .035], top = [w - .09, yw],
    p6 = [Math.min(CW(z), w - .2), deck], p7 = [p6[0] * .86, deck + rise * .66], p8 = [p6[0] * .52, deck + rise * .95], p9 = [0, h + .004],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 8, sill, [w + .004, bo + (yc - bo) * .5], c), arc2('up', 8, c, mid(c, sh, .006), sh), arc2('sh', 7, sh, [w - .018, yw], top),
    arc2('led', 14, top, [(top[0] + p6[0]) / 2, Math.min(top[1], p6[1]) - (top[1] > p6[1] ? 0 : .01)], p6), arc2('side', 12, p6, mid(p6, p7, .02, .004), p7),
    arc2('roofo', 8, p7, mid(p7, p8, .006, .012), p8), arc2('roofc', 10, p8, mid(p8, p9, 0, .012), p9)];
}

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SB, ST, SW, ST - .05]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  for (const [c, a] of [[ZF, .40], [ZR, .43]]) for (let i = 0; i <= 48; i++) zs.push(c - (a + .004) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .035, rear: .012, wellX: .56, pick: (id, z) => {
    if ((id === 'side' || id === 'roofo' || id === 'roofc') && z < SB && z > ST) return 'glass';
    if (id === 'side' && z <= ST - .05 && z > SW) return 'glass';
    return 'paint';
  }});
}

const text = (g, word, x, y, size, fg, w, style = '900') => { g.fillStyle = fg; g.font = `${style} ${size}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, x, y, w); };
const word = (str, fg = '#101114', style = '900', w = 512, bg = null) => canvasTex(w, 96, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, 96); } text(g, str, w / 2, 52, 74, fg, w - 16, style); });
const plate = num => canvasTex(256, 256, g => { g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, 256, 256); text(g, num, 128, 140, 190, '#101114', 226); });
// the three-pointed star in its ring
const star = () => canvasTex(256, 256, g => { g.strokeStyle = '#15171a'; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.fillStyle = '#15171a';
  for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * PI * 2 / 3; g.beginPath(); g.moveTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.lineTo(128 + Math.cos(a + PI / 2) * 15, 128 + Math.sin(a + PI / 2) * 15); g.lineTo(128 + Math.cos(a - PI / 2) * 15, 128 + Math.sin(a - PI / 2) * 15); g.fill(); } });
const dialFace = () => canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e4e6da';
  for (let i = 0; i < 33; i++) { const a = PI * .75 + PI * 1.5 * i / 32, b = i % 4 === 0; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * (b ? 86 : 98), 128 + Math.sin(a) * (b ? 86 : 98)); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } });

// a dark magnesium wheel: six forked spokes in a deep rim, a red centre-lock nut; a wide slick
function wheel(M, K, mag, red, r, wide) {
  const g = new THREE.Group(), h = wide / 2, R = r - .09;
  const T = tyreParts([[-h * .74, R], [-h * .94, R + .016], [-h, r - .045], [-h * .97, r - .018], [-h * .84, r - .004], [-h * .5, r], [h * .5, r], [h * .84, r - .004], [h * .97, r - .018], [h, r - .045], [h * .94, R + .016], [h * .74, R]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 64).rotateZ(-PI / 2), m, 0, 0, 0, g);
  const face = h * .74;
  lathe([[R + .006, -h * .72], [R - .006, face - .05], [R + .006, face], [R + .002, face + .012], [R - .016, face + .008], [R - .03, face - .02], [R - .036, face - .07]], mag);
  lathe([[R - .034, face - .11], [.1, face - .12], [.001, face - .12]], M.dark);
  const s = new THREE.Shape(); s.moveTo(-.024, .04); s.lineTo(-.014, R - .025); s.lineTo(.014, R - .025); s.lineTo(.024, .04); s.closePath();
  for (let i = 0; i < 6; i++) for (const off of [-.13, .13]) K.add(new THREE.ExtrudeGeometry(s, {depth: .016, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 2}).scale(.62, 1, 1).rotateZ(i / 6 * PI * 2 + off).rotateY(PI / 2), mag, face - .058, 0, 0, g);
  K.cyl(.07, .078, .05, mag, face - .036, 0, 0, 'x', 32, g);
  K.cyl(.036, .04, .06, red, face + .004, 0, 0, 'x', 6, g);
  K.cyl(.016, .016, .02, M.chrome, face + .04, 0, 0, 'x', 16, g);
  return g;
}

export function build(M) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const silver = phys({color: 0xd2d4d8, metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .95});
  const carbon = phys({color: 0x18181a, metalness: .15, roughness: .62}), red = phys({color: 0xc01820, metalness: .85, roughness: .28}), yellow = phys({color: 0xf2d21a, roughness: .3, clearcoat: 1});
  const mag = phys({color: 0x2a2c2f, metalness: .7, roughness: .38});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x202225); glass.opacity = .62;
  add(S.geo.paint, silver); add(S.geo.cap, silver); add(S.geo.under, M.dark); add(S.geo.glass, glass).castShadow = false;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0026, m = M.dark) => tube(pts, r, m, {bend: .01, cap: false});
  const onSide = (sd, zy, o = .003) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .003) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = (m, f = -3) => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = f; c.side = THREE.DoubleSide; return c; };
  const black = coat(M.dark), decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .1, polygonOffset: true, polygonOffsetFactor: -5, depthWrite: false, side: THREE.DoubleSide});
  // decals: on a flank (read from that side), on top (read from behind), on the nose face (read from ahead)
  const onFlank = (m, sd, z, y, w, h) => sheet((u, v) => { const pz = z + sd * w * (.5 - u), py = y + h * (v - .5); return [sd * (sideX(pz, py) + .008), py, pz]; }, [20, 8], m, 6);
  const onDeck = (m, x, z, w, l, ry = 0) => sheet((u, v) => { const a = w * (.5 - u), b = l * (.5 - v), px = x + a * Math.cos(ry) + b * Math.sin(ry), pz = z - a * Math.sin(ry) + b * Math.cos(ry); return [px, topY(pz, px) + .008, pz]; }, [14, 10], m, 6);
  const onNose = (m, x, y, w, h) => sheet((u, v) => { const px = x + w * (u - .5), py = y + h * (v - .5); return [px, py, front(px, py) + .008]; }, [20, 6], m, 6);

  // ---- the nose: three black openings low across it, the splitter lip, the lettering above, the star on top
  for (const [x0, x1] of [[-.74, -.46], [-.34, .34], [.46, .74]]) sheet((u, v) => { const x = x0 + (x1 - x0) * u, y = .115 + .085 * v; return [x, y, front(x, y) + .005]; }, [20, 4], black, 4);
  sheet((u, v) => { const x = -.84 + 1.68 * u, z = front(x, .1) - .1 + .16 * v; return [x * (1 - .02 * v), .068, z]; }, [30, 2], coat(carbon), 3);
  onNose(decal(word('AEG', '#101114', '900', 256)), -.14, .27, .38, .115);
  onNose(decal(word('Castrol', '#101114', 'italic 900', 320)), .22, .295, .26, .064);
  onNose(decal(word('MICHELIN', '#101114', '900', 384)), .26, .23, .34, .066);
  onNose(decal(word('AEG', '#101114', '900', 256)), -.66, .26, .28, .09);
  onDeck(decal(star()), 0, 1.98, .16, .18);

  for (const sd of [-1, 1]) {
    // ---- headlamps: two round lamps side by side under a clear cover in a dark bay on the face of each wing
    { const cx = sd * .68, cz = 1.99, at = (t, r, o) => { const c = Math.cos(t), s = Math.sin(t), sq = v => Math.sign(v) * Math.abs(v) ** .6, x = cx + .17 * r * sq(c), z = cz + .14 * r * sq(s); return [x, topY(z, x) + o, z]; };
      sheet((u, v) => at(u * 2 * PI, v, .005), [40, 6], coat(M.iron), 4);
      for (const dx of [-.072, .072]) { const x = cx + dx, z = cz + .03, l = K.lamp(.064, x, topY(z, x) + .028, z, {rings: 2}); l.rotation.x = -1.0; }
      sheet((u, v) => at(u * 2 * PI, v, .04 + .05 * (1 - v * v)), [40, 8], glass.clone(), 5).material.opacity = .12;
      tube(run(0, 2 * PI, 48).slice(1).map(t => at(t, 1.03, .012)), .007, silver, {closed: true, bend: .02}); }
    // the louvres in the outer front corner of each wing
    for (let k = 0; k < 7; k++) { const z = 1.56 - k * .045; line(onTop(run(.62, .86, 8).map(x => [sd * x, z]), .006), .009, black); }
    // ---- the door: its long black duct, the shut lines, the number panel with the square intake behind it
    { const P = [[.42, .50], [-.34, .56], [-.42, .41]]; sheet((u, v) => { const a = P[0], b = [P[1][0] + (P[2][0] - P[1][0]) * v, P[1][1] + (P[2][1] - P[1][1]) * v], z = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; return [sd * (sideX(z, y) + .005), y, z]; }, [20, 8], black, 4); }
    onFlank(decal(plate('62')), sd, -.71, .46, .25, .25);
    sheet((u, v) => { const z = -.875 - .12 * u, y = .36 + .2 * v; return [sd * (sideX(z, y) + .005), y, z]; }, [6, 6], black, 4);
    line(onSide(sd, [[.62, .64], [.66, .40], [.56, .22], [-.52, .22], [-.56, .5], [-.5, .68]]));
    line(onTop(run(ST - .04, SW, 8).map(z => [sd * CW(z) * .5, z])));
    line(onSide(sd, [[.82, .2], [.82, .66]]));
    for (const z of [.78, -.62, -1.05]) line(onTop(run(CW(z) + .03, .9, 14).map(x => [sd * x, z])));
    // sill: the black skirt under the doors with its lettering above
    sheet((u, v) => { const z = -.95 + 1.8 * u, y = .085 + .085 * v; return [sd * (sideX(z, y) + .004), y, z]; }, [40, 2], coat(silver), 3);
    line(onSide(sd, run(-.95, .85, 30).map(z => [z, .175])));
    onFlank(decal(word('Castrol', '#101114', 'italic 900', 320)), sd, -.2, .26, .24, .065);
    onFlank(decal(word('WARSTEINER', '#101114', '700', 512)), sd, .22, .26, .3, .045);
    onFlank(decal(word('MERCEDES-BENZ', '#101114', '700', 640)), sd, -.95, .715, .52, .058);
    onFlank(decal(word('MICHELIN', '#101114', '900', 384)), sd, -2.02, .66, .34, .07);
    onFlank(decal(word('AEG', '#101114', '900', 256)), sd, 2.03, .25, .2, .07);
    onDeck(decal(word('Team Sauber Mercedes', '#15171a', 'italic 700', 768)), sd * .62, -.2, .5, .055, sd * PI / 2);
    // the black NACA scoop on the deck behind the canopy
    sheet((u, v) => { const z = -.9 - .42 * u, x = sd * (.55 + (v - .5) * (.03 + .13 * u)); return [x, topY(z, x) + .006, z]; }, [8, 4], black, 5);
    // ---- the mirror: a yellow cap on a black stalk at the foot of the screen pillar
    { const x = sd * .66, z = .55, y = topY(z, x); tube([[x - sd * .06, y - .01, z], [x + sd * .03, y + .1, z]], .012, M.black); box(.13, .07, .08, yellow, x + sd * .05, y + .13, z, .026); add(new THREE.PlaneGeometry(.1, .048).rotateY(PI), chr, x + sd * .05, y + .13, z - .042); }
    // screen pillars and window seals
    line([...run(SB, ST, 20).map(z => { const x = sd * Math.min(CW(z), W(z) - .2); return [x, topY(z, x) + .006, z]; })], .007, M.black);
    { const P = (z, k) => { const p = section(z)[4].pts, q = p[Math.round(k * (p.length - 1))]; return [sd * (q[0] + .003), q[1] + .003, z]; };
      tube([...run(ST - .05, SW, 14).map(z => P(z, .05)), ...run(SW, ST - .05, 14).map(z => P(z, .98))], .007, M.black, {closed: true, bend: .01}); }
    // the wheel arch lips
    for (const [c, a] of [[ZF, .40], [ZR, .43]]) tube(run(.04, PI - .04, 40).map(t => { const z = c - a * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .003), p[1] + .003, z]; }), .008, silver, {bend: .006});
    // ---- the tail: round red lamps high in the corners
    { const x = sd * .76, y = .64, z = tailZ(x, y); cyl(.075, .075, .03, M.black, x, y, z - .006, 'z', 32); add(new THREE.SphereGeometry(.056, 28, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .45), M.red, x, y, z - .02); torus(.058, .006, chr, x, y, z - .024, 'z', K.root, 32); }
  }
  // the numbers on the front wing and the small badge on the tail
  onDeck(decal(plate('62')), -.62, 1.68, .24, .24, PI);
  // screen seals, the single wiper, the roof aerial
  for (const z of [SB, ST]) tube(run(-1, 1, 30).map(u => { const x = u * Math.min(CW(z), .56) * .98; return [x, topY(z, x) + .005, z]; }), .008, M.black, {bend: .01});
  line(onTop([[.02, SB - .02], [-.16, .74], [-.3, .56]], .02), .008, M.black);
  cyl(.004, .006, .24, M.black, .08, H(-.1) + .11, -.1, 'y', 8).rotation.x = -.16;

  // ---- the open back below the body: the black cavity, the gearbox, the frame, the diffuser and the two pipes
  box(1.32, .22, .03, M.black, 0, .40, TAIL + .004, .008);
  box(.34, .22, .5, phys({color: 0x6e7174, metalness: .6, roughness: .45}), 0, .31, TAIL + .18, .06);
  for (const sd of [-1, 1]) {
    tube([[sd * .62, .50, TAIL - .01], [sd * .18, .22, TAIL - .03]], .016, carbon); tube([[sd * .62, .22, TAIL - .01], [sd * .18, .46, TAIL - .03]], .014, carbon);
    cyl(.052, .052, .3, M.iron, sd * .36, .34, TAIL + .02, 'z', 22); add(new THREE.CircleGeometry(.042, 20).rotateY(PI), M.dark, sd * .36, .34, TAIL - .132); torus(.052, .006, chr, sd * .36, .34, TAIL - .13, 'z', K.root, 24);
    for (const x of [.16, .42, .66]) box(.014, .15, .5, carbon, sd * x, .16, TAIL + .12, .003);
  }
  box(1.5, .025, .5, carbon, 0, .235, TAIL + .14, .006).rotation.x = .2;
  // ---- the rear wing: a wide black blade on two silver struts, silver end plates lettered AEG
  { const z = -2.34, y = 1.0;
    box(1.82, .034, .34, carbon, 0, y, z, .014).rotation.x = -.14;
    box(1.82, .03, .012, carbon, 0, y + .044, z - .172, .004);
    for (const sd of [-1, 1]) {
      const s = new THREE.Shape(), P = [[-2.12, .935], [-2.54, .935], [-2.54, 1.08], [-2.2, 1.08]]; s.moveTo(...P[0]); for (const p of P.slice(1)) s.lineTo(...p); s.closePath();
      add(new THREE.ExtrudeGeometry(s, {depth: .022, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 1}).rotateY(-PI / 2), silver, sd * .925 + .011, 0, 0);
      const t = add(new THREE.PlaneGeometry(.27, .09), decal(word('AEG', '#101114', '900', 256)), sd * .944, 1.008, z - .02); t.rotation.y = sd * PI / 2;
      tube([[sd * .13, .42, TAIL - .02], [sd * .13, .76, -2.38], [sd * .13, y - .02, -2.30]], .022, silver, {bend: .04});
      tube([[sd * .13, .60, -2.30], [sd * .13, y - .02, -2.42]], .014, silver);
    } }

  // ---- cockpit, right-hand drive: the tube cage, a black dash full of dials, the small wheel, a black bucket seat with red belts
  const cloth = phys({color: 0x17171a, roughness: .9}), cage = phys({color: 0x55585c, metalness: .8, roughness: .35}), DX = -.26;
  box(1.2, .02, 1.3, carbon, 0, .16, .2, .005); box(.18, .22, 1.1, carbon, 0, .28, .15, .05); box(1.2, .5, .03, carbon, 0, .44, -.5, .01);
  for (const sd of [-1, 1]) {
    box(.04, .34, 1.1, carbon, sd * .66, .36, .12, .015);
    tube([[sd * .6, .2, -.42], [sd * .46, .93, -.36], [sd * .34, .98, .12], [sd * .42, .66, .86]], .018, cage, {bend: .08});
    tube([[sd * .6, .22, -.4], [sd * .6, .5, .2], [sd * .52, .6, .72]], .015, cage);
  }
  tube([[-.46, .93, -.36], [.46, .93, -.36]], .018, cage); tube([[-.6, .24, -.42], [.46, .9, -.36]], .014, cage);
  box(.4, .08, .46, cloth, DX, .23, -.08, .035); { const b = new THREE.Group(); b.position.set(DX, .46, -.34); b.rotation.x = -.45; K.root.add(b); box(.4, .5, .08, cloth, 0, 0, 0, .035, b); for (const s of [-1, 1]) { box(.07, .42, .13, cloth, s * .19, -.02, .035, .03, b); box(.05, .4, .012, red, s * .08, .03, .05, .003, b); } }
  for (const s of [-1, 1]) box(.05, .012, .26, red, DX + s * .07, .278, -.1, .003);
  box(1.02, .16, .12, carbon, 0, .56, .62, .03);
  const dial = new THREE.MeshStandardMaterial({map: dialFace(), roughness: .35});
  for (const [x, r] of [[DX, .052], [DX - .11, .034], [DX + .11, .034], [.04, .026], [.11, .026], [.18, .026]]) { add(new THREE.CircleGeometry(r, 32).rotateY(PI), dial, x, .60, .555); torus(r + .003, .004, chr, x, .60, .554, 'z', K.root, 32); box(.004, r * .8, .002, yellow, x + r * .3, .602 + r * .2, .55, .001).rotation.z = -.9; }
  for (let i = 0; i < 6; i++) cyl(.008, .008, .022, chr, .02 + i * .05, .53, .555, 'z', 10);
  cyl(.022, .026, .26, M.black, DX, .55, .5, 'z', 18).rotation.x = .2;
  const helm = new THREE.Group(); { const w = helm; w.position.set(DX, .6, .37); w.rotation.x = .24; K.root.add(w);
    torus(.138, .02, M.black, 0, 0, 0, 'z', w, 72); box(.02, .03, .03, yellow, 0, .138, 0, .004, w);
    for (const a of [PI * 1.5, .1, PI - .1]) { const s = new THREE.Group(); s.rotation.z = a; w.add(s); box(.12, .034, .006, mag, .07, 0, .004, .003, s); }
    box(.1, .075, .03, M.black, 0, 0, .006, .012, w); for (const [x, y] of [[-.028, .016], [.028, .016], [-.028, -.018], [.028, -.018]]) cyl(.009, .009, .012, x < 0 ? red : yellow, x, y, -.014, 'z', 12, w); }
  // the driver, seen from outside the car (hidden from the seat by the game)
  const hide = m => { m.userData.driver = 1; return m; }, suit = hide(phys({color: 0xdcd9cf, roughness: .8})), helmet = hide(phys({color: 0xe6e1d0, roughness: .2, clearcoat: 1})), visor = hide(phys({color: 0x14181c, roughness: .08, metalness: .4}));
  add(new THREE.SphereGeometry(.115, 32, 22).scale(1, 1.02, 1.08), helmet, DX, .815, -.12);
  add(new THREE.SphereGeometry(.117, 32, 12, PI * .2, PI * .6, PI * .38, PI * .2).scale(1, 1.02, 1.08), visor, DX, .815, -.12);
  add(new THREE.SphereGeometry(1, 28, 16).scale(.2, .14, .12), suit, DX, .59, -.18);
  for (const s of [-1, 1]) tube([[DX + s * .16, .62, -.14], [DX + s * .18, .5, .1], [DX + s * .11, .59, .34]], .042, suit, {bend: .04});

  const wf = wheel(M, K, mag, red, TRF, .30), wr = wheel(M, K, mag, red, TRR, .37), wheels = [];
  for (const sd of [-1, 1]) for (const [z, of, r, x] of [[ZF, wf, TRF, XF], [ZR, wr, TRR, XR]]) { const c = of.clone(); c.position.set(sd * x, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of, front: z === ZF, r}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [DX, .86, -.12], look: [DX, .66, 2], fov: 76}, name: 'Sauber-Mercedes C9', sub: '1989 · No. 62 · from your reference sheet', length: 4.8, height: 1.07, centre: .48, road: true};
}
