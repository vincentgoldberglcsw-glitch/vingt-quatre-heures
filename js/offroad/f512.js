// Ferrari 512 S (1970), from the owner's photos: the closed berlinetta (owner 2026-12-12: not the open car). One lofted skin with the cockpit cut out of it, roofed over.
// A low wide nose between two tall front wings, each with a covered headlamp; a glazed lamp box in the middle with a pair of slots either
// side; a deep wraparound screen with a mirror on top and two more on the wings; high haunches opening forward in black intakes behind the
// doors; a flat engine deck, a tail lip and a swept fin at each corner; a bright lower sill; gold five-spoke wheels, very wide at the back.
// The game's liveries (white bands, coloured stripe or nose, race numbers) are painted on it; paint is a name or the livery as JSON.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, curve, arc2, loft, rnd, wavy} from './kit.js';

const ZF = 1.2, ZR = -1.2, NOSE = 1.98, TAIL = -2.04, AR = [.372, .405], TRF = .31, TRR = .34;

const W = curve([[-2.04, .93], [-1.7, .99], [-1.2, 1.0], [-.6, .93], [0, .90], [.7, .93], [1.2, .99], [1.6, .97], [1.82, .91], [1.98, .76]]),
  YB = curve([[-2.04, .36], [-1.72, .3], [-1.55, .17], [1.6, .15], [1.98, .18]]),
  YK = curve([[-2.04, .52], [-1.2, .5], [-.4, .4], [.4, .4], [1.2, .46], [1.98, .27]]),
  YW = curve([[-2.04, .72], [-1.2, .73], [-.6, .62], [0, .57], [.6, .58], [1.2, .66], [1.6, .55], [1.82, .43], [1.98, .32]]),
  X6 = curve([[-2.04, .80], [-1.2, .78], [-.4, .74], [.5, .74], [1.2, .72], [1.6, .70], [1.98, .58]]),
  Y6 = curve([[-2.04, .83], [-1.8, .79], [-1.55, .79], [-1.2, .815], [-.75, .80], [-.66, .775], [-.57, .665], [-.3, .645], [0, .635], [.5, .66], [.9, .735], [1.2, .755], [1.5, .69], [1.75, .555], [1.98, .37]]),
  X7 = curve([[-2.04, .64], [-1.2, .55], [-.4, .57], [.6, .57], [1.2, .44], [1.98, .36]]),
  Y7 = curve([[-2.04, .73], [-1.5, .72], [-1.2, .735], [-.45, .68], [0, .635], [.5, .64], [.9, .655], [1.2, .63], [1.5, .565], [1.75, .47], [1.98, .345]]),
  X8 = curve([[-2.04, .36], [-.4, .34], [.6, .34], [1.2, .26], [1.98, .22]]),
  Y8 = curve([[-2.04, .73], [-1.5, .72], [-1.0, .735], [-.45, .71], [0, .66], [.5, .685], [.9, .665], [1.2, .625], [1.5, .555], [1.75, .462], [1.98, .342]]);

const archAt = z => { for (const [c, r, a] of [[ZF, TRF, AR[0]], [ZR, TRR, AR[1]]]) { const d = Math.abs(z - c); if (d < a) return r + Math.sqrt(a * a - d * d) * .97; } return 0; };

function section(z) {
  const w = W(z), a = archAt(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .015), yw = Math.max(YW(z), yc + .022), xw = Math.min(X6(z) + .11, w - .025),
    sill = [w - .075, bo], c = [w, yc], sh = [w - .012, yw - .03], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), Math.max(Y6(z), yw + .012)], p7 = [Math.min(X7(z), p6[0] - .02), Y7(z)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y8(z) + .006],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 9, sill, [w + .004, bo + (yc - bo) * .25], c), arc2('up', 10, c, mid(c, sh, .012), sh), arc2('sh', 7, sh, [w - .02, yw + .01], top),
    arc2('led', 7, top, mid(top, p6, .004, .02), p6), arc2('side', 16, p6, mid(p6, p7, -.01, .004), p7), arc2('roofo', 8, p7, mid(p7, p8, 0, .004), p8), arc2('roofc', 14, p8, mid(p8, p9, 0, .002), p9)];
}

// the foot of the screen, curving back from the middle of the car round to the doors
const SB = x => .80 - .46 * Math.min(1, Math.abs(x) / .58) ** 2.4;
const inHole = (z, x) => x < .58 && z > -.34 && z < SB(x) - .015;

function skin(L) {
  const zs = [NOSE, TAIL], cuts = [-.34, 1.76, .26, .48, 1.5, 1.66, -.84, .84];
  for (const b of cuts) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  for (const [c, a] of [[ZF, AR[0]], [ZR, AR[1]]]) for (let i = 0; i <= 48; i++) zs.push(c - (a + .012) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .02, rear: .012, wellX: .55, pick: (id, z, y, x) => {
    if ((id === 'roofc' || id === 'roofo' || id === 'side') && inHole(z, x)) return 'hole';
    if (id === 'low' && z > -.84 && z < .84) return 'sill';
    if (L.filip && (z > 1.83 || (y < .375 && z > -1.22 && (id === 'low' || id === 'up' || z > 1.5)))) return 'nose';   // No. 15: the white nose tip and lower flanks
    if (L.nose && z > 1.76) return 'nose';
    if (L.band && ((z > .26 && z < .48) || (z > 1.5 && z < 1.66))) return 'band';
    if (L.stripe && z > 1.76) return 'stripe';
    return 'paint';
  }});
}

const roundel = num => canvasTex(256, 256, g => { g.fillStyle = '#f4f2ea'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#141414'; g.font = '900 160px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 128, 138, 200); });
const tag = (word, bg, fg) => canvasTex(256, 80, g => { g.fillStyle = bg; g.fillRect(0, 0, 256, 80); g.fillStyle = fg; g.font = '900 52px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 128, 43, 236); });
// the shield: yellow with a thin tricolour band, no lettering
const crest = () => canvasTex(128, 160, g => { g.fillStyle = '#f2c81a'; g.fillRect(8, 8, 112, 144); g.fillStyle = '#1a8a3a'; g.fillRect(8, 8, 38, 18); g.fillStyle = '#f4f3ee'; g.fillRect(46, 8, 37, 18); g.fillStyle = '#c4231a'; g.fillRect(83, 8, 37, 18);
  g.fillStyle = '#141414'; g.beginPath(); g.ellipse(64, 92, 20, 40, .22, 0, 7); g.fill(); g.strokeStyle = '#2a2418'; g.lineWidth = 6; g.strokeRect(5, 5, 118, 150); });
const dialFace = () => canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e4e6da';
  for (let i = 0; i < 33; i++) { const a = PI * .75 + PI * 1.5 * i / 32, b = i % 4 === 0; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * (b ? 86 : 98), 128 + Math.sin(a) * (b ? 86 : 98)); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } });

// a five-spoke racing wheel, the spokes running into the rim as a star, with a centre lock nut; wide treaded-shoulder tyres
function wheel(M, K, rim, r, wide) {
  const g = new THREE.Group(), h = wide / 2, k = r / .32;
  const T = tyreParts([[-h * .72, .215], [-h * .93, .235], [-h, r - .06], [-h * .96, r - .022], [-h * .76, r - .004], [-h * .3, r], [h * .3, r], [h * .76, r - .004], [h * .96, r - .022], [h, r - .06], [h * .93, .235], [h * .72, .215]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.38, .44], [.46, .495], [.505, .54], [.56, .62]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 64).rotateZ(-PI / 2), m, 0, 0, 0, g);
  const face = h * .72;
  lathe([[.222, -h * .7], [.21, face - .05], [.222, face], [.218, face + .014], [.2, face + .01], [.186, face - .016], [.175, face - .05]], rim);
  lathe([[.176, face - .08], [.1, face - .09], [.001, face - .09]], M.dark);
  const s = new THREE.Shape(); s.moveTo(-.052, .03); s.lineTo(-.024, .18); s.lineTo(.024, .18); s.lineTo(.052, .03); s.closePath();
  for (let i = 0; i < 5; i++) K.add(new THREE.ExtrudeGeometry(s, {depth: .024, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2}).rotateZ(i / 5 * PI * 2).rotateY(PI / 2), rim, face - .062, 0, 0, g);
  K.cyl(.066, .072, .05, rim, face - .038, 0, 0, 'x', 32, g);
  K.cyl(.034, .04, .05, M.chrome, face, 0, 0, 'x', 6, g);
  K.cyl(.018, .018, .02, M.iron, face + .03, 0, 0, 'x', 20, g);
  return g;
}

const PRESET = {filip: {base: '#c40b13', nose: '#f2f3f0', edge: '#f2f3f0', num: '15', rim: 'gold', filip: 1},
  rosso: {base: '#c4231a', band: '#f3efe2', num: '7', rim: 'gold'}, giallo: {base: '#e3b92e', stripe: '#b3241c', pin: '#3a0c08', num: '9', rim: 'gold'}, blu: {base: '#b81f18', band: '#1f3f8a', nose: '#f3efe2', num: '11', rim: 'gold'}};

export function build(M, {paint = 'rosso'} = {}) {
  const L = paint[0] === '{' ? JSON.parse(paint) : PRESET[paint] || PRESET.rosso;
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const gloss = color => wavy(phys({color, emissive: color, emissiveIntensity: .14, metalness: 0, roughness: .2, clearcoat: .7, clearcoatRoughness: .05, envMapIntensity: .65}));
  const body = gloss(L.base), bright = phys({color: 0xc6caca, metalness: .65, roughness: .34});
  const S = skin(L), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x66787e); glass.opacity = .28;
  add(S.geo.paint, body); if (L.filip) { const c = S.geo.cap.index ? S.geo.cap.toNonIndexed() : S.geo.cap, p = c.attributes.position, half = front => { const P = []; for (let i = 0; i < p.count; i += 3) if ((p.getZ(i) > 0) === front) for (let j = i; j < i + 3; j++) P.push(p.getX(j), p.getY(j), p.getZ(j)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; }; add(half(true), gloss(L.nose)); add(half(false), body); } else add(S.geo.cap, body);   // No. 15: white nose face, red tail add(S.geo.under, M.dark);
  if (S.geo.sill) add(S.geo.sill, L.edge ? gloss(L.edge) : bright);
  for (const [id, col] of [['nose', L.nose], ['band', L.band], ['stripe', L.stripe]]) if (S.geo[id]) add(S.geo[id], gloss(col));
  const coverGlass = glass.clone(); coverGlass.color.set(0x8a7a48); coverGlass.opacity = .3;
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = (m, f = -2) => { m.polygonOffset = true; m.polygonOffsetFactor = f; return m; };
  const darkC = coat(M.dark.clone());
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .15, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false, side: THREE.DoubleSide});
  // a decal lying on the top of the body, read from behind the car, and one on a flank, read from that side
  const onDeck = (m, x, z, w, l) => sheet((u, v) => { const px = x + w * (u - .5), pz = z + l * (.5 - v); return [px, topY(pz, px) + .007, pz]; }, [12, 10], m, 6);
  const onFlank = (m, sd, z, y, w, h) => sheet((u, v) => { const pz = z + sd * w * (.5 - u), py = y + h * (v - .5); return [sd * (sideX(pz, py) + .011), py, pz]; }, [48, 12], m, 6);

  // ---- the coloured stripe down the middle, flaring over the tail, with its thin edging
  if (L.stripe) {
    const half = z => .15 + .31 * Math.max(0, Math.min(1, (-1.3 - z) / .7)), pin = coat(gloss(L.pin || L.stripe), -3), main = coat(gloss(L.stripe), -2);
    for (const [z0, z1] of [[.8, 1.775], [TAIL + .01, -.355]]) {
      sheet((u, v) => { const z = z0 + (z1 - z0) * v, x = half(z) * (2 * u - 1); return [x, topY(z, x) + .004, z]; }, [16, 70], main, 3);
      for (const sd of [-1, 1]) sheet((u, v) => { const z = z0 + (z1 - z0) * v, x = sd * (half(z) + .022 * u); return [x, topY(z, x) + .005, z]; }, [2, 70], pin, 4);
    }
  }

  // ---- the nose: the glazed lamp box, two slots each side of it, the shield
  { const y = .285, z = front(0, y);
    box(.36, .12, .05, M.dark, 0, y, z - .012, .016);
    for (const x of [-.085, .085]) add(new THREE.CircleGeometry(.045, 24), M.lens, x, y, z + .0145);
    add(new THREE.PlaneGeometry(.345, .108), glass, 0, y, z + .019).castShadow = false;
    tube([[-.18, y - .062, z + .014], [.18, y - .062, z + .014], [.18, y + .062, z + .008], [-.18, y + .062, z + .008]], .007, bright, {closed: true, bend: .02}); }
  for (const sd of [-1, 1]) for (const [y, x0, x1] of [[.245, .25, .56], [.31, .25, .53]]) sheet((u, v) => { const x = sd * (x0 + (x1 - x0) * u), py = y - .019 + .038 * v; return [x, py, front(x, py) + .006]; }, [14, 3], darkC, 4);
  { const y = .36, z = front(0, y) + .006; add(new THREE.PlaneGeometry(.052, .065), decal(crest()), 0, y, z).rotation.x = -.5; }

  for (const sd of [-1, 1]) {
    // the covered headlamp on the face of the wing: a dark bay, two round lamps, a clear cover and its bright rim
    { const cx = sd * .675, cz = 1.67, ax = .135, az = .2, at = (t, r, o) => { const c = Math.cos(t), s = Math.sin(t), sq = v => Math.sign(v) * Math.abs(v) ** .72, x = cx + ax * r * sq(c) * (1 - .12 * Math.max(0, s)), z = cz + az * r * sq(s); return [x, topY(z, x) + o, z]; };
      sheet((u, v) => at(u * 2 * PI, v, .006), [40, 8], coat(M.iron.clone()), 4);
      for (const [dx, z, r] of [[0, 1.74, .068], [-.015, 1.6, .05]]) { const x = cx + sd * dx, l = K.lamp(r, x, topY(z, x) - .004, z, {rings: 3}); l.rotation.x = -(PI / 2 - .5); }
      sheet((u, v) => at(u * 2 * PI, v, .014 + .035 * (1 - v * v)), [40, 8], coverGlass, 5);
      K.rivets(run(0, 2 * PI, 34).slice(1).map(t => at(t, 1.03, .015)), .05, .0055, chr, [0, 1, .2], true);
      tube(run(0, 2 * PI, 48).slice(1).map(t => at(t, 1.02, .012)), .008, chr, {closed: true, bend: .02}); }
    // the two small air slots on the front deck
    sheet((u, v) => { const x = sd * (.12 + .11 * u), z = .93 + .085 * v; return [x, topY(z, x) + .005, z]; }, [6, 4], darkC, 4);
    // the mirrors: tall stalks on the front wings (No. 15 carries only a small black one by each door)
    if (L.filip) { const x = sd * .7, z = .3, y = topY(z, x); tube([[x, y - .02, z], [x + sd * .05, y + .05, z]], .009, M.black); box(.09, .055, .05, M.black, x + sd * .06, y + .075, z, .02); }
    else { const x = sd * .74, z = .86, y = topY(z, x);
      tube([[x, y - .02, z + .02], [x, y + .17, z - .02]], .016, body);
      add(new THREE.SphereGeometry(1, 24, 14).scale(.07, .048, .085), body, x, y + .2, z - .02);
      add(new THREE.CircleGeometry(1, 20).scale(.052, .034, 1).rotateY(PI), chr, x, y + .2, z - .1); }
    // the intake at the front of each haunch: a wide black mouth with a rolled lip
    { const x = sd * .76, y = .725, z = -.625;
      box(.25, .105, .1, M.dark, x, y, z - .045, .03);
      tube([[x - .132, y - .058, z + .01], [x + .132, y - .058, z + .01], [x + .128, y + .06, z - .012], [x - .128, y + .06, z - .012]], .014, body, {closed: true, bend: .04}); }
    // the door: shut line, handle, the filler cap on the haunch and the louvres behind the rear wheel
    line(onSide(sd, [[.5, .645], [.53, .5], [.5, .37], [.4, .32], [-.3, .32], [-.4, .37], [-.44, .5], [-.44, .63]]));
    box(.008, .02, .09, chr, sd * (sideX(-.26, .57) + .004), .57, -.26, .003);
    { const x = sd * .7, z = -.92; cyl(.055, .055, .026, chr, x, topY(z, x) + .006, z, 'y', 28); cyl(.022, .022, .014, M.iron, x, topY(z, x) + .022, z, 'y', 16); }
    for (let k = 0; k < 4; k++) line(onSide(sd, [[-1.7 - k * .055, .66], [-1.74 - k * .055, .56]], .003), .007);
    // the rivets along the bright sill, and the exhaust stub in it
    if (!L.filip) for (let z = -.78; z <= .8; z += .11) add(new THREE.SphereGeometry(.007, 8, 6), M.iron, sd * (sideX(z, .345) + .002), .345, z);
    cyl(.036, .036, .1, chr, sd * (sideX(-.45, .23) - .03), .23, -.45, 'x', 24); add(new THREE.CircleGeometry(.027, 20).rotateY(sd * PI / 2), M.dark, sd * (sideX(-.45, .23) + .021), .23, -.45);
    for (const c of [[ZF, TRF, AR[0]], [ZR, TRR, AR[1]]]) tube(run(.04, PI - .04, 40).map(t => { const z = c[0] - c[2] * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .004), p[1] + .004, z]; }), .008, body, {bend: .006});
    // ---- the swept fin at each corner of the tail
    { const s = new THREE.Shape(), P = [[-1.42, .74], [-1.66, .80], [-1.86, .875], [-2.0, .985], [-2.11, .99], [-2.07, .86], [-2.04, .74]];
      s.moveTo(P[0][0], P[0][1]); for (const [z, y] of P.slice(1)) s.lineTo(z, y); s.closePath();
      add(new THREE.ExtrudeGeometry(s, {depth: .024, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2}).rotateY(-PI / 2), body, sd * .875 + .012, 0, 0); }
    // tail lamps in bright rims, and the two exhaust pipes each side of the middle
    { const x = sd * .7, y = .6, z = tailZ(x, y); cyl(.066, .066, .03, chr, x, y, z - .006, 'z', 32);
      add(new THREE.SphereGeometry(.056, 28, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .45), M.red, x, y, z - .02);
      if (L.filip) { box(.27, .155, .02, M.black, x - sd * .065, y, z - .002, .02); const x2 = x - sd * .13; cyl(.056, .056, .03, chr, x2, y, z - .016, 'z', 28); add(new THREE.SphereGeometry(.048, 24, 8, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .45), M.amber, x2, y, z - .03); cyl(.064, .064, .012, chr, x, y, z - .016, 'z', 28); add(new THREE.SphereGeometry(.054, 24, 8, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .5), M.red, x, y, z - .022); } }
    // the mesh panel under the lip, the megaphone pipes and the spaceframe below, open to the air
    { const x0 = sd * .03, x1 = sd * .47, z = TAIL - .012, mesh = (a, b) => line([a, b], .0022, M.iron);
      box(.5, .15, .012, M.black, sd * .25, .635, TAIL + .004, .004);
      for (let i = 1; i < 16; i++) { const x = x0 + (x1 - x0) * i / 16; mesh([x, .565, z], [x, .705, z]); }
      for (let y = .585; y < .7; y += .024) mesh([x0, y, z], [x1, y, z]);
      tube([[x0, .56, z], [x1, .56, z], [x1, .71, z], [x0, .71, z]], .008, M.black, {closed: true, bend: .02}); }
    for (const x0 of [.14, .25]) { const x = sd * x0, y = x0 > .2 ? .255 : .3; tube([[sd * .12, .42, -1.55], [x, y + .02, -1.82], [x, y, TAIL + .06]], .033, M.iron, {bend: .1, cap: false});
      const bell = [[.033, 0], [.036, .03], [.042, .09], [.052, .17]].map(a => V2(...a)), mp = bright.clone(); mp.side = THREE.DoubleSide;
      add(new THREE.LatheGeometry(bell, 24).rotateX(-PI / 2), mp, x, y, TAIL + .06); add(new THREE.CircleGeometry(.031, 18).rotateY(PI), M.black, x, y, TAIL + .045); }
    tube([[sd * .66, .47, TAIL + .05], [sd * .36, .17, TAIL + .11]], .012, M.black); tube([[sd * .36, .47, TAIL + .05], [sd * .66, .17, TAIL + .11]], .011, M.black);
    tube([[sd * .36, .47, TAIL + .05], [sd * .36, .17, TAIL + .11]], .012, M.black); tube([[sd * .36, .17, TAIL + .11], [sd * .5, .24, -1.45]], .012, M.black);
  }
  // the open back: a dark panel under the deck, the gearbox and the lip across the top
  box(1.4, .035, .04, M.black, 0, .17, TAIL + .11, .008); box(1.4, .035, .04, M.black, 0, .47, TAIL + .05, .008);
  box(.28, .2, .42, bright, 0, .3, -1.78, .07); for (let i = 0; i < 5; i++) box(.3, .215, .012, bright, 0, .3, -1.64 - i * .072, .004);   // the finned transaxle
  cyl(.08, .08, .05, M.iron, 0, .3, TAIL + .09, 'z', 24);
  { const z = TAIL - .01; box(1.73, .022, .16, body, 0, .775, z + .02, .006).rotation.x = -.34; }
  // the engine cover: a low ridge down the deck with its row of cooling slots
  const skinSide = body.clone(); skinSide.side = THREE.DoubleSide;
  // the engine window: the V12's two banks of intake trumpets under a riveted, faintly yellowed cover
  box(.56, .012, .56, M.black, 0, .737, -1.31, .004); box(.14, .03, .5, bright, 0, .745, -1.31, .012);
  for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) { const x = sd * .17, z = -1.09 - k * .11; cyl(.032, .024, .03, bright, x, .75, z, 'y', 18); torus(.032, .005, chr, x, .766, z, 'y', K.root, 18); tube([[x, .744, z], [sd * .05, .752, z]], .012, M.iron); }
  { const c = [[-.3, -1.01], [.3, -1.01], [.3, -1.61], [-.3, -1.61]];
    sheet((u, v) => [-.3 + .6 * u, .778, -1.01 - .6 * v], [2, 2], coverGlass, 7);
    tube(c.map(([x, z]) => [x, .778, z]), .012, body, {closed: true, bend: .04}); K.rivets(c.map(([x, z]) => [x, .79, z]), .07, .006, chr, [0, 1, 0], true);
    c.forEach(([x, z], i) => { const [a, b] = c[(i + 1) % 4]; sheet((u, v) => [x + (a - x) * u, .715 + .063 * v, z + (b - z) * u], [2, 2], skinSide, 3); }); }
  line(onTop(run(-.56, .56, 24).map(x => [x, 1.12])), .003);

  // ---- the cabin, after the owner's pictures: one smooth low bubble. The screen wraps right round the front, the roof runs back over the seats and the painted
  // sails fall away into the engine deck; a window in each door and a small one between the sails
  { const H = curve([[-.98, .735], [-.8, .80], [-.62, .87], [-.42, .935], [-.2, .962], [.05, .968], [.26, .94], [.46, .875], [.66, .755], [.82, .665]]),
      B = curve([[-.98, .40], [-.8, .50], [-.6, .56], [-.34, .585], [.2, .59], [.36, .575], [.55, .47], [.7, .32], [.82, .06]]),
      T = curve([[-.98, .22], [-.62, .31], [-.3, .39], [.1, .41], [.3, .37], [.55, .25], [.82, .03]]);
    const at = (z, t, o = 0) => { const b = B(z), yb = topY(z, b) - .006, h = Math.max(H(z), topY(z, 0) + .012), tx = Math.min(T(z), b - .02),
        q = (p, c, r, k) => [0, 1].map(i => (1 - k) * (1 - k) * p[i] + 2 * (1 - k) * k * c[i] + k * k * r[i]),
        p = t < .7 ? q([b, yb], [b - .025, yb + (h - yb) * .8], [tx, h - .014], t / .7) : q([tx, h - .014], [tx * .55, h + .014], [0, h + .014], (t - .7) / .3);
      return [p[0], p[1] + o, z]; };
    const skinM = body.clone(); skinM.side = THREE.DoubleSide;
    // the pillars rake: the screen's trailing edge and the window's rear edge lean in towards the roof, as in the side view
    const F = t => .34 - .24 * t, R = t => -.44 + .12 * t, val = (q, t) => typeof q === 'function' ? q(t) : q;
    const patch = (z0, z1, t0, t1, m, ro = 3) => { for (const sd of [-1, 1]) { const e = sheet((u, v) => { const t = t0 + (t1 - t0) * v, a = val(z0, t), [x, y, z] = at(a + (val(z1, t) - a) * u, t); return [sd * x, y, z]; }, [24, 20], m, ro); if (m === skinM) e.castShadow = true; } };
    patch(F, .82, 0, 1, glass, 7);                                     // the wraparound screen
    patch(t => F(t) - .03, F, 0, 1, skinM);
    patch(R, t => F(t) - .03, 0, .1, skinM); patch(R, t => F(t) - .03, .1, .68, glass, 7); patch(R, t => F(t) - .03, .68, 1, skinM);   // door, window, roof
    patch(t => R(t) - .08, R, 0, 1, skinM);
    patch(-.74, t => R(t) - .08, 0, .66, skinM); patch(-.74, t => R(t) - .08, .66, 1, glass, 7);   // the sails and the rear window
    patch(-.98, -.74, 0, 1, skinM);
    const rim = (pts, r = .007, m = M.black) => tube(pts, r, m, {bend: .012, cap: false});
    for (const sd of [-1, 1]) { const P = (z, t) => { const [x, y, zz] = at(z, t, .004); return [sd * x, y, zz]; };
      rim(run(0, 1, 30).map(t => P(F(t), t)), .008);
      rim([...run(F(.68) - .03, R(.68), 20).map(z => P(z, .68)), ...run(.68, .1, 12).map(t => P(R(t), t)), ...run(R(.1), F(.1) - .03, 20).map(z => P(z, .1)), ...run(.1, .68, 12).map(t => P(F(t) - .03, t))]);
      rim([...run(R(.66) - .08, -.74, 10).map(z => P(z, .66)), ...run(.66, 1, 8).map(t => P(-.74, t))]); rim(run(.66, 1, 8).map(t => P(R(t) - .08, t)));
      rim(run(.20, .80, 24).map(z => P(z, .004)), .009);   // the foot of the screen
    }
    rim(run(.02, .98, 20).map(v => { const [x, y, z] = at(.66 - .30 * v, .25 + .5 * Math.sin(v * 1.4), .012); return [x * (1 - 1.2 * v * .35), y, z]; }), .006);   // the wiper
  }

  // ---- numbers, shields and the livery's own small panels
  const disc = decal(roundel(L.num || '7'));
  onDeck(disc, 0, 1.31, .38, .34);
  for (const sd of [-1, 1]) {
    onFlank(disc, sd, -.02, .485, L.filip ? .42 : .34, L.filip ? .37 : .31);
    if (L.band === '#f3efe2') onFlank(decal(crest()), sd, .66, .56, .085, .11);
    if (!L.filip) { onFlank(decal(tag('HUILES', '#f2ead2', '#a3301f')), sd, .34, .54, .16, .055);
    onFlank(decal(tag('PNEUS', '#e3b63a', '#111')), sd, .34, .44, .16, .055);
    onFlank(decal(tag('BOUGIES', '#1f4f8a', '#f2ead2')), sd, -.62, .5, .17, .055); }
  }
  if (!L.filip) for (const [x, z, t, bg, fg] of [[.66, 1.02, 'HUILES', '#f2ead2', '#a3301f'], [-.66, 1.02, 'PNEUS', '#e3b63a', '#111'], [.66, .66, 'BOUGIES', '#1f4f8a', '#f2ead2'], [-.66, .66, 'FREINS', '#f2ead2', '#111']]) onDeck(decal(tag(t, bg, fg)), x, z, .17, .055);

  // ---- cockpit, right-hand drive: bare black tub, two thin seats, a small leather wheel, three dials, the roll hoop
  const suit = phys({color: 0xdcd9cf, roughness: .8}), leather = phys({color: 0x1b1a19, roughness: .6, clearcoat: .2});
  const DX = -.28;
  box(1.14, .02, 1.2, M.dark, 0, .2, .2, .005);
  box(.16, .24, .9, body, 0, .32, .1, .06);
  box(1.14, .5, .03, leather, 0, .45, -.345, .01);
  for (const sd of [-1, 1]) box(.03, .42, .86, leather, sd * .565, .41, 0, .01);
  for (const x of [-.3, .3]) { box(.36, .07, .44, leather, x, .245, -.08, .03); const b = new THREE.Group(); b.position.set(x, .46, -.3); b.rotation.x = -.22; K.root.add(b); box(.36, .44, .07, leather, 0, 0, 0, .032, b); for (const s of [-1, 1]) box(.06, .38, .1, leather, s * .16, -.02, .03, .03, b); }
  box(1.04, .09, .14, M.black, 0, .6, .6, .035);
  const dial = new THREE.MeshStandardMaterial({map: dialFace(), roughness: .35});
  for (const [x, r] of [[DX, .055], [DX + .12, .036], [DX - .12, .036]]) { add(new THREE.CircleGeometry(r, 32).rotateY(PI), dial, x, .648, .525); torus(r + .003, .005, chr, x, .648, .524, 'z', K.root, 32); box(.005, r * .8, .003, suit, x + r * .3, .65 + r * .2, .52, .001).rotation.z = -.9; }
  tube([[-.02, .44, .12], [-.04, .56, .1]], .008, chr); add(new THREE.SphereGeometry(.025, 18, 12), bright, -.042, .575, .098);
  for (const x of [-.46, -.08]) tube([[x, .44, -.33], [x, .85, -.34]], .022, bright);
  tube([[-.46, .85, -.34], [-.4, .89, -.343], [-.14, .89, -.343], [-.08, .85, -.34]], .022, bright, {bend: .03});
  
  if (L.filip) {   // Scuderia Filipinetti No. 15, after the owner's reference sheet
    const pic = (w, h, draw) => decal(canvasTex(w, h, draw)), word = (g, t, x, y, px, fg, w) => { g.fillStyle = fg; g.font = `900 ${px}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, w); };
    const script = pic(1024, 96, g => word(g, 'SCUDERIA FILIPINETTI', 512, 52, 72, '#f4f3ee', 1010));
    const badge = pic(128, 128, g => { g.fillStyle = '#f4f2ea'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); word(g, '512', 64, 68, 56, '#141414', 108); });
    const trico = pic(256, 192, g => { g.fillStyle = '#f4f2ea'; g.beginPath(); g.moveTo(8, 30); g.quadraticCurveTo(128, -14, 248, 30); g.quadraticCurveTo(232, 150, 128, 188); g.quadraticCurveTo(24, 150, 8, 30); g.fill(); word(g, 'TRICO', 128, 82, 76, '#c4231a', 212); });
    const goodyear = pic(256, 160, g => { g.fillStyle = '#f2c81a'; g.beginPath(); g.moveTo(4, 80); g.lineTo(128, 6); g.lineTo(252, 80); g.lineTo(128, 154); g.closePath(); g.fill(); word(g, 'GOOD YEAR', 128, 84, 34, '#14244f', 196); });
    const strip = pic(256, 64, g => { g.fillStyle = '#f2c81a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#141414'; g.fillRect(16, 22, 224, 20); });
    const blue = pic(256, 80, g => { g.fillStyle = '#1668b8'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#f4f3ee'; g.fillRect(14, 20, 228, 12); g.fillRect(40, 48, 176, 12); });
    const flag = pic(128, 144, g => { g.fillStyle = '#f2c81a'; g.fillRect(0, 0, 128, 144); g.fillStyle = '#1a8a3a'; g.fillRect(10, 10, 108, 80); g.fillStyle = '#1668b8'; g.beginPath(); g.arc(64, 50, 28, 0, 7); g.fill(); });
    for (const sd of [-1, 1]) {
      onFlank(script, sd, -1.13, .752, .8, .074); onFlank(badge, sd, -.66, .655, .09, .09);
      onFlank(trico, sd, .62, .585, .27, .19); onFlank(goodyear, sd, -1.73, .62, .26, .14);
      onFlank(blue, sd, 1.66, .29, .24, .075); onFlank(flag, sd, -.54, .47, .09, .1); onDeck(strip, sd * .7, 1.02, .2, .055);
    }
    onDeck(disc, .55, -1.66, .36, .32);
    for (const sd of [-1, 1]) for (let k = 0; k < 6; k++) { const z = 1.32 - k * .032; line(onTop(run(.66, .8, 6).map(x => [sd * x, z]), .006), .006, darkC); }
    { const z = .3; sheet((u, v) => { const x = -.2 + .4 * u, zz = z - .045 * v; return [x, Math.max(topY(zz, x), .945 - .9 * (zz - .26) * .5) + .019, zz]; }, [10, 2], strip, 8); }
  }
  // the compact red intake scoop on the roof, at the top of the screen, its mouth facing forward
  { const y = 1.0, z = .14; box(.05, .05, .06, body, 0, y - .02, z, .012); cyl(.05, .05, .09, body, 0, y + .035, z, 'z', 24); add(new THREE.CircleGeometry(.04, 20), M.black, 0, y + .035, z + .047); torus(.043, .006, chr, 0, y + .035, z + .046, 'z', K.root, 24); }
  // cockpit details: bare aluminium dash panel with its switches, the gear gate, red belts, the diagonal of the cage
  box(.62, .11, .012, bright, .18, .6, .524, .004);
  for (let i = 0; i < 8; i++) cyl(.009, .009, .03, M.iron, -.04 + i * .065, .6 + (i % 2) * .02, .51, 'z', 10);
  box(.09, .012, .12, bright, -.03, .44, .12, .003); for (const x of [-.052, -.03, -.008]) box(.006, .004, .08, M.black, x, .448, .12, .001);
  for (const s of [-1, 1]) tube([[DX + s * .09, .29, -.02], [DX + s * .08, .5, -.24], [DX + s * .08, .66, -.29]], .012, M.red);
  tube([[-.46, .44, -.33], [-.08, .85, -.34]], .014, bright);

  // the driver, seen from outside the car (hidden from the seat by the game)
  const helmet = gloss(L.helmet || '#e6e1d0'), hide = m => { m.userData.driver = 1; return m; };
  hide(helmet); hide(suit); const visor = hide(phys({color: 0x14181c, roughness: .08, metalness: .4}));
  add(new THREE.SphereGeometry(.13, 32, 22).scale(1, 1.04, 1.1), helmet, DX, .805, -.14);
  add(new THREE.SphereGeometry(.132, 32, 12, PI * .2, PI * .6, PI * .38, PI * .2).scale(1, 1.04, 1.1), visor, DX, .805, -.14);
  add(new THREE.SphereGeometry(1, 28, 16).scale(.21, .17, .13), suit, DX, .575, -.17);
  for (const s of [-1, 1]) tube([[DX + s * .17, .63, -.15], [DX + s * .2, .54, .04], [DX + s * .12, .62, .22]], .045, suit, {bend: .04});

  cyl(.022, .026, .28, M.black, DX, .59, .41, 'z', 18).rotation.x = .2;
  const helm = new THREE.Group(); { const w = helm; w.position.set(DX, .645, .27); w.rotation.x = .2; K.root.add(w);
    torus(.145, .017, leather, 0, 0, 0, 'z', w, 72);
    const s = new THREE.Shape(); s.moveTo(.018, -.022); s.lineTo(.138, -.013); s.lineTo(.138, .013); s.lineTo(.018, .022); s.closePath();
    for (const a of [PI * 1.5, .16, PI - .16]) add(new THREE.ExtrudeGeometry(s, {depth: .005, bevelEnabled: false}).rotateZ(a), bright, 0, 0, .004, w);
    cyl(.038, .042, .028, M.black, 0, 0, .002, 'z', 28, w); }

  const rim = L.rim === 'gold' ? phys({color: 0xbf9a3e, metalness: .92, roughness: .28, clearcoat: .5}) : phys({color: 0xb9bcbc, metalness: .9, roughness: .3});
  const wf = wheel(M, K, rim, TRF, .25), wr = wheel(M, K, rim, TRR, .34), wheels = [];
  for (const sd of [-1, 1]) for (const [z, of, r, x] of [[ZF, wf, TRF, .79], [ZR, wr, TRR, .775]]) { const c = of.clone(); c.position.set(sd * x, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of, front: z === ZF, r}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [DX, .865, -.14], look: [DX, .66, 2], fov: 74}, name: 'Ferrari 512 S', sub: '1970 · from your photos · ' + (paint[0] === '{' ? L.num : paint), length: 4.1, height: 1.0, centre: .45, road: true};
}
