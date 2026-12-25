// Porsche 917K (Kurzheck, 1970), from the owner's photos: one lofted skin, wide and very low.
// Deep headlamp bays with two round lamps each in the front wings, a fine mesh grille between two round brake ducts; a bubble cabin with
// the doors cut into its roof; a glazed engine deck over the flat fan and its trumpets; a short tail cut off above the frame, with a
// raised fin at each side; below it the open frame tubes, the lamp units, the gearbox and two exhausts; very wide slick rear tyres.
// The game's liveries (stripes, sweeps, numbers, their own lettering) are painted on it; paint is a name or the livery as JSON.
// Right-hand drive. The 1969 917 and the two long-tails (owner 2026-12-12: as detailed as the K) are this car with the tail drawn out and laid down: livery field tail = 'o', 'lh' or 'lhs'.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd, wavy} from './kit.js';

const ZF = 1.06, ZR = -1.24, NOSE = 2.04, TAIL = -2.08, AR = [.35, .392], TRF = .30, TRR = .33;
const SBC = .98, SBS = .55, ST = .36, RB = -.3;   // screen base (centre, and the pillar foot), screen top, back of the roof

const W = curve([[-2.08, .95], [-1.6, .99], [-1.24, 1.0], [-.7, .93], [-.2, .89], [.4, .90], [1.06, .975], [1.5, .97], [1.8, .92], [2.04, .74]]),
  YB = curve([[-2.08, .555], [-1.73, .55], [-1.66, .2], [-1.55, .14], [1.6, .13], [1.85, .14], [2.04, .17]]),
  YK = curve([[-2.08, .67], [-1.24, .5], [-.4, .4], [.4, .4], [1.06, .45], [2.04, .24]]),
  YW = curve([[-2.08, .76], [-1.6, .70], [-1.24, .70], [-.7, .57], [0, .53], [.6, .55], [1.06, .63], [1.5, .56], [1.8, .44], [2.04, .29]]),
  X6 = curve([[-2.08, .83], [-1.24, .77], [-.6, .74], [.5, .73], [1.06, .73], [1.5, .74], [2.04, .62]]),
  Y6 = curve([[-2.08, .83], [-1.8, .815], [-1.5, .80], [-1.24, .80], [-.8, .725], [-.3, .675], [.3, .66], [.75, .715], [1.06, .75], [1.4, .70], [1.75, .545], [2.04, .33]]),
  X7 = pieces([[SBS, .62], [1.06, .47], [1.5, .43], [2.04, .36]], [[ST, .42], [SBS, .62]], [[RB, .46], [0, .46], [ST, .42]], [[TAIL, .66], [-1.2, .55], [-.7, .54], [RB, .46]]),
  Y7 = pieces([[SBS, .68], [.8, .66], [1.06, .645], [1.5, .55], [2.04, .315]], [[ST, .915], [SBS, .68]], [[RB, .93], [0, .945], [ST, .915]], [[TAIL, .825], [-1.7, .805], [-1.2, .805], [-.7, .855], [RB, .93]]),
  X8 = pieces([[SBC, .34], [2.04, .22]], [[ST, .26], [SBC, .34]], [[RB, .26], [ST, .26]], [[TAIL, .38], [-.7, .36], [RB, .26]]),
  Y8 = pieces([[SBC, .675], [1.2, .61], [1.5, .525], [2.04, .31]], [[ST, .94], [.65, .84], [SBC, .675]], [[RB, .96], [0, .975], [ST, .94]], [[TAIL, .815], [-1.7, .80], [-1.2, .825], [-.7, .885], [RB, .96]]);

const archAt = z => { for (const [c, r, a] of [[ZF, TRF, AR[0]], [ZR, TRR, AR[1]]]) { const d = Math.abs(z - c); if (d < a) return r + Math.sqrt(a * a - d * d) * .97; } return 0; };

function section(z) {
  const w = W(z), a = archAt(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .012, bo + .012), yw = Math.max(YW(z), yc + .022), xw = Math.min(X6(z) + .12, w - .025),
    sill = [w - .08, bo], c = [w, yc], sh = [w - .012, yw - .03], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .025), Math.max(Y6(z), yw + .012)], p7 = [Math.min(X7(z), p6[0] - .015), Y7(z)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y8(z) + .007],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SBS && z > RB;
  return [arc2('low', 8, sill, [w + .004, bo + (yc - bo) * .25], c), arc2('up', 10, c, mid(c, sh, .014), sh), arc2('sh', 7, sh, [w - .02, yw + .01], top),
    arc2('led', 7, top, mid(top, p6, 0, .022), p6), arc2('side', 18, p6, mid(p6, p7, cab ? .05 : 0, cab ? .01 : -.006), p7),
    arc2('roofo', 8, p7, cab ? [p7[0] - (p7[0] - p8[0]) * .25, Math.max(p7[1], p8[1]) + .026] : mid(p7, p8, 0, .004), p8), arc2('roofc', 16, p8, mid(p8, p9, 0, .002), p9)];
}

const WIN = [[.54, .70], [.38, .885], [.06, .915], [-.18, .89], [-.17, .70]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * Math.min(1, x / .62) ** 2.2;
const deckHalf = z => z > -.46 || z < -1.46 ? 0 : .37 * Math.sqrt(Math.max(0, 1 - ((-.5 - z) / .97) ** 2));   // the glazed engine cover: a teardrop, pointed aft

// k: how far the tail behind the rear arches is drawn out; drop: how far the deck falls away to the end of it
const TAILS = {o: {k: 1.55, drop: .13, name: 'Porsche 917', year: '1969'}, lh: {k: 2.7, drop: .17, name: 'Porsche 917LH', year: '1971'}, lhs: {k: 3.15, drop: .13, name: 'Porsche 917LH Aluminium', year: '1970'}}, Z0 = -1.64;
const lerp = (a, b, t) => a + (b - a) * t, clamp01 = t => Math.max(0, Math.min(1, t));
const along = y => NOSE - y / 1024 * (NOSE - TAIL);   // the game's liveries are drawn in units from the nose

function skin(L) {
  const zs = [NOSE, TAIL];
  for (const b of [SBC, SBS, ST, RB, -.46, -1.46]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  for (const [c, a] of [[ZF, AR[0]], [ZR, AR[1]]]) for (let i = 0; i <= 48; i++) zs.push(c - (a + .012) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .02, rear: .01, wellX: .52, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, y, WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && (inScreen(z, x) || x < deckHalf(z))) return 'glass';
    // white front wings running back down the flanks
    if (L.sideF && (id === 'low' || id === 'up' || id === 'sh' || id === 'led') && z > lerp(along(430), along(300), clamp01((y - .15) / .55))) return 'sideF';
    if (L.factoryGreen && z > 1.52 + .20 * clamp01(Math.abs(x)/.62) && Math.abs(x) < .56) return 'factoryGreen';
    if (L.stripe && z > NOSE - .3 - .34 * clamp01(1 - x / .9)) return 'stripe';   // the nose cap
    return 'paint';
  }});
}

const text = (g, word, x, y, size, fg, w) => { g.fillStyle = fg; g.font = `900 ${size}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, x, y, w); };
const roundel = num => canvasTex(256, 256, g => { g.fillStyle = '#f4f2ea'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#141414'; g.font = '900 160px "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 128, 138, 200); });
const tag = (word, bg, fg, w = 256) => canvasTex(w, 80, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, 80); } text(g, word, w / 2, 43, 52, fg, w - 20); });
const gulfDisc = () => canvasTex(256, 256, g => { g.fillStyle = '#1c2f55'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#e0612a'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); text(g, 'Gulf', 128, 134, 78, '#1c2f55'); });
const crest = () => canvasTex(128, 160, g => { g.fillStyle = '#b8943c'; g.beginPath(); g.moveTo(10, 12); g.lineTo(118, 12); g.lineTo(118, 92); g.quadraticCurveTo(112, 135, 64, 150); g.quadraticCurveTo(16, 135, 10, 92); g.closePath(); g.fill();
  g.fillStyle = '#b3241c'; g.fillRect(24, 24, 36, 30); g.fillRect(68, 86, 36, 30); g.fillStyle = '#141414'; g.fillRect(68, 24, 36, 30); g.fillRect(24, 86, 36, 30); g.fillStyle = '#e3b63a'; g.fillRect(46, 50, 36, 40); });
const dialFace = () => canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e4e6da';
  for (let i = 0; i < 33; i++) { const a = PI * .75 + PI * 1.5 * i / 32, b = i % 4 === 0; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * (b ? 86 : 98), 128 + Math.sin(a) * (b ? 86 : 98)); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); } });

// a five-spoke wheel with a centre lock; slick tyres, very wide at the back
function wheel(M, K, rim, spoke, r, wide) {
  const g = new THREE.Group(), h = wide / 2;
  const T = tyreParts([[-h * .74, .2], [-h * .94, .222], [-h, r - .055], [-h * .97, r - .02], [-h * .84, r - .004], [-h * .5, r], [h * .5, r], [h * .84, r - .004], [h * .97, r - .02], [h, r - .055], [h * .94, .222], [h * .74, .2]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 64).rotateZ(-PI / 2), m, 0, 0, 0, g);
  const face = h * .74;
  lathe([[.206, -h * .72], [.194, face - .06], [.206, face], [.202, face + .012], [.186, face + .008], [.172, face - .016], [.164, face - .05]], rim);
  lathe([[.166, face - .085], [.1, face - .095], [.001, face - .095]], M.dark);
  const s = new THREE.Shape(); s.moveTo(-.036, .035); s.lineTo(-.026, .17); s.lineTo(.026, .17); s.lineTo(.036, .035); s.closePath();
  for (let i = 0; i < 5; i++) K.add(new THREE.ExtrudeGeometry(s, {depth: .022, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2}).rotateZ(i / 5 * PI * 2).rotateY(PI / 2), spoke, face - .062, 0, 0, g);
  K.cyl(.062, .07, .045, spoke, face - .04, 0, 0, 'x', 32, g);
  K.cyl(.036, .04, .045, M.chrome, face - .004, 0, 0, 'x', 6, g);
  K.cyl(.018, .018, .02, M.iron, face + .025, 0, 0, 'x', 20, g);
  return g;
}

const PRESET = {factory1969: {base:'#f6f5ee', factoryGreen:'#389b50',num:'917',rim:'black',helmet:'#e6e1d0',logos:'factory1969'}, gulf: {base: '#94c6e4', stripe: '#e0612a', pin: '#1c2f55', num: '20', logos: 'gulf', rim: 'black', helmet: '#1d3a6a'},
  salzburg: {base: '#f03a26', swoop: '#f3efe2', num: '23', logos: 'shell', rim: 'black', helmet: '#e6e1d0'},
  salz25: {base: '#f03a26', swoop: '#f3efe2', num: '25', logos: 'shell', rim: 'black', helmet: '#e6e1d0'},
  gulf22open: {base: '#94c6e4', stripe: '#e0612a', pin: '#1c2f55', num: '22', logos: 'gulf', rim: 'black', helmet: '#1d3a6a', open: 1},
  blanc: {base: '#eae6d8', stripe: '#1f3358', pin: '#b3241c', num: '21', helmet: '#b3241c'}, martini: {base: '#ecebe4', martini: 1, num: '22', helmet: '#14244f'}};

export function build(M, {paint = 'gulf'} = {}) {
  const L = paint[0] === '{' ? JSON.parse(paint) : PRESET[paint] || PRESET.gulf;
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const gloss = color => wavy(phys({color, metalness: .06, roughness: .2, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2}));
  const body = L.bare ? wavy(phys({color: L.base, metalness: .82, roughness: .3, envMapIntensity: 1.25})) : gloss(L.base), alu = phys({color: 0xc4c7c8, metalness: .85, roughness: .34});
  const S = skin(L), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x54666e); glass.opacity = .32;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.under, M.dark);
  if (S.geo.sideF) add(S.geo.sideF, gloss(L.sideF));
  if (S.geo.stripe) add(S.geo.stripe, gloss(L.stripe));
  const factoryGreen=L.factoryGreen ? gloss(L.factoryGreen) : null;
  if(S.geo.factoryGreen && factoryGreen) add(S.geo.factoryGreen,factoryGreen);
  for (const g of [S.geo.glass, S.geo.pane]) add(g, glass).castShadow = false;
  const coverGlass = glass.clone(); coverGlass.color.set(0x8a7a48); coverGlass.opacity = .3;   // the flush covers have yellowed a little with age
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
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .3, metalness: .15, polygonOffset: true, polygonOffsetFactor: -5, depthWrite: false, side: THREE.DoubleSide});
  const onDeck = (m, x, z, w, l) => sheet((u, v) => { const px = x + w * (u - .5), pz = z + l * (.5 - v); return [px, topY(pz, px) + .009, pz]; }, [12, 10], m, 8);
  const onFlank = (m, sd, z, y, w, h) => sheet((u, v) => { const pz = z + sd * w * (.5 - u), py = y + h * (v - .5); return [sd * (sideX(pz, py) + .009), py, pz]; }, [20, 12], m, 8);

  // ---- the painted schemes over the top. A band between two lateral positions (fractions of the half-width) along part of the length, broken at the glass
  const spans = (z0, z1) => [[SBC + .012, NOSE - .03], [RB + .006, ST - .008], [TAIL + .012, RB - .006]].map(([a, b]) => [Math.max(a, z0), Math.min(b, z1)]).filter(([a, b]) => b > a);
  const glassAt = (z, x) => inScreen(z, Math.abs(x)) || Math.abs(x) < deckHalf(z);
  const lay = (la0, la1, m, lift, z0 = TAIL, z1 = NOSE, ro = 3) => { for (const [a, b] of spans(z0, z1)) sheet((u, v) => { const z = a + (b - a) * v, hw = W(z) - .03; let x0 = la0(z) * hw, x1 = la1(z) * hw;
      const h = deckHalf(z) + .012; if (h > .012) { if (x0 >= 0) x0 = Math.max(x0, h), x1 = Math.max(x1, h); else x0 = Math.min(x0, -h), x1 = Math.min(x1, -h); }
      const x = x0 + (x1 - x0) * u; return [x, topY(z, x) + lift, z]; }, [6, Math.max(4, Math.round((b - a) * 40))], m, ro); };
  if (L.stripe) {   // the stripe, flaring over the tail, with its edging
    const zf = TAIL + 4.12 * .18, half = z => lerp(.46, .15, clamp01((z - TAIL) / (zf - TAIL))), main = coat(gloss(L.stripe), -3), pin = coat(gloss(L.pin || L.stripe), -4);
    for (const sd of [-1, 1]) { lay(() => 0, z => sd * half(z), main, .004, TAIL, NOSE - .55); lay(z => sd * half(z), z => sd * (half(z) + .022), pin, .0055, TAIL, NOSE - .62, 4); }
  }
  if (L.swirl) { const m = coat(gloss(L.swirl), -3); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const e = z => .1 + i * .3 + .11 * Math.sin(z * 3.1 + i * 2.1 + sd); lay(z => sd * e(z), z => sd * (e(z) + .1), m, .004 + i * .0005); } }
  if (L.swirl) { const m = coat(gloss(L.swirl), -3); for (const sd of [-1, 1]) for (const [z0, z1] of [[-.86, .68], [-2.05, -1.66]]) for (let i = 0; i < 2; i++) sheet((u, v) => { const z = z0 + (z1 - z0) * u, mid = (z0 > -1.6 && z0 < 1 ? .3 : .6) + i * .17 + .065 * Math.sin(z * 4.3 + i * 2.4), y = mid + .075 * (v - .5) * (1 + .5 * Math.sin(z * 2.7 + i)); return [sd * (sideX(z, y) + .005), y, z]; }, [40, 3], m, 4); }
  if (L.twin) { const m = coat(gloss(L.twin), -3); for (const sd of [-1, 1]) lay(() => sd * .5, () => sd * .6, m, .0045); }
  if (L.martini) ['#14244f', '#3d8fcf', '#c4202a'].forEach((c, i) => { const m = coat(gloss(c), -3), e = z => { const t = clamp01((NOSE - .05 - z) / 1.05); return .2 + .5 * t * t * (3 - 2 * t); };
    for (const sd of [-1, 1]) lay(z => sd * (e(z) + i * .06), z => sd * (e(z) + i * .06 + .052), m, .004 + i * .0006); });
  if (L.swoop) {   // Salzburg: white lobes round the headlamp bays and over the nose corners, thin rakes fanning back over the bonnet, a white sill band down each side
    const m = coat(gloss(L.swoop), -3), t = z => clamp01((1.95 - z) / 1.4);
    for (const sd of [-1, 1]) {
      lay(() => sd * .6, () => sd * 1.0, m, .0045, 1.4, NOSE);
      for (const [a, w] of [[.2, .035], [.3, .03], [.4, .026]]) lay(z => sd * (a + .12 * t(z)), z => sd * (a + w + .12 * t(z)), m, .0045, .5, 1.9);
      sheet((u, v) => { const z = 1.98 - .52 * u, y = .15 + .38 * v; return [sd * (sideX(z, y) + .012), y, z]; }, [14, 8], m, 3);
      for (const [z0, z1] of [[1.97, 1.46], [.68, -.8]]) sheet((u, v) => { const z = z0 + (z1 - z0) * u, y = .15 + .075 * v; return [sd * (sideX(z, y) + .012), y, z]; }, [30, 2], m, 3);
    }
    sheet((u, v) => { const x = -.4 + .8 * u, y = .15 + .06 * v; return [x, y, front(x, y) + .004]; }, [10, 2], m, 3);
  }

  // ---- the nose: the mesh grille, a round brake duct each side, the small slots above, the crest
  { const gx = .34, y0 = .145, y1 = .255;
    sheet((u, v) => { const x = -gx + 2 * gx * u, y = y0 + (y1 - y0) * v; return [x, y, front(x, y) + .005]; }, [20, 6], darkC, 4);
    for (let x = -gx + .02; x < gx; x += .022) line([y0, (y0 + y1) / 2, y1].map(y => [x, y, front(x, y) + .009]), .0013, alu);
    for (let y = y0 + .018; y < y1; y += .022) line(run(-gx + .01, gx - .01, 20).map(x => [x, y, front(x, y) + .01]), .0013, alu);
    tube([...run(-gx, gx, 16).map(x => [x, y0]), ...run(gx, -gx, 16).map(x => [x, y1])].map(([x, y]) => [x, y, front(x, y) + .009]), .008, alu, {closed: true, bend: .014});
    line([[0, y0, front(0, y0) + .014], [0, y1, front(0, y1) + .014]], .006, alu);
    add(new THREE.PlaneGeometry(.05, .063), decal(crest()), 0, .31, front(0, .31) + .012).rotation.x = -.6; }
  for (const sd of [-1, 1]) {
    { const x = sd * .475, y = .2, z = front(x, y); add(new THREE.CircleGeometry(.056, 28), darkC, x, y, z + .006); torus(.06, .011, body, x, y, z + .006, 'z', K.root, 28); }
    { const a = sd * .39, b = sd * .5; sheet((u, v) => { const x = a + (b - a) * u, z = 1.74 + .035 * v; return [x, topY(z, x) + .006, z]; }, [6, 3], darkC, 4); }
    // the headlamp bay: a deep oval let into the face of the wing, two round lamps, a clear cover in its black frame
    { const cx = sd * .72, cz = 1.71, ax = .155, az = .24, at = (t, r, o) => { const c = Math.cos(t), s = Math.sin(t), sq = v => Math.sign(v) * Math.abs(v) ** .8, x = cx + ax * r * sq(c) * (1 - .1 * Math.max(0, s)), z = cz + az * r * sq(s); return [x, topY(z, x) + o, z]; };
      sheet((u, v) => at(u * 2 * PI, v, .006), [40, 8], darkC, 4);
      for (const [dx, z, r] of [[.022, 1.63, .082], [-.038, 1.8, .064]]) { const x = cx + sd * dx, y = topY(z, x), l = K.lamp(r, x, y - .006, z, {rings: 3}); l.rotation.x = -(PI / 2 - .52); torus(r + .004, .005, chr, x, y + .008, z, 'y', K.root, 32).rotation.x = PI / 2 + .52; }
      sheet((u, v) => at(u * 2 * PI, v, .016 + .028 * (1 - v * v)), [40, 8], coverGlass, 5);
      K.rivets(run(0, 2 * PI, 36).slice(1).map(t => at(t, 1.03, .015)), .05, .0055, chr, [0, 1, .2], true);
      tube(run(0, 2 * PI, 48).slice(1).map(t => at(t, 1.02, .013)), .009, M.black, {closed: true, bend: .02}); }
    // filler caps on the wings, the ducts in the deck
    for (const [x, z] of [[sd * .55, .9], [sd * .72, -1.12]]) { const y = topY(z, x); cyl(.052, .052, .014, alu, x, y + .006, z, 'y', 24); cyl(.026, .026, .012, M.iron, x, y + .016, z, 'y', 16); }
    { const x = sd * .6, z = -.82; sheet((u, v) => { const px = x + (u - .5) * .1 * (.2 + .8 * v), pz = z + .08 - .17 * v; return [px, topY(pz, px) + .007, pz]; }, [4, 6], darkC, 7); }
    // the side window in its frame, the pane's split, the screen pillar, the door cut up into the roof
    tube(onSide(sd, run(0, 1, 40).map(t => { const i = Math.min(4, Math.floor(t * 5)), f = t * 5 - i, a = WIN[i], b = WIN[(i + 1) % 5]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }), .004), .009, M.black, {closed: true, bend: .012});
    line(onSide(sd, [[.1, .9], [.08, .71]], .006), .004, chr);
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .006), Y7(z) + .006, z]), .011, body, {bend: .01});
    line(onSide(sd, [[.62, .69], [.62, .52], [.57, .38], [.44, .34], [-.16, .34], [-.24, .42], [-.25, .69]]));
    line(onTop([[sd * .68, .56], [sd * .54, .46], [sd * .4, .34], [sd * .2, .3], [sd * .19, -.2], [sd * .28, -.26], [sd * .46, -.27], [sd * .66, -.25]]));
    box(.008, .014, .08, chr, sd * (sideX(-.1, .55) + .004), .555, -.1, .003);
    // the mirror on the front wing
    { const x = sd * .74, z = .66, y = topY(z, x); tube([[x, y - .02, z], [x + sd * .03, y + .06, z]], .01, M.black); box(.085, .055, .06, M.black, x + sd * .03, y + .085, z, .022); add(new THREE.PlaneGeometry(.066, .04).rotateY(PI), chr, x + sd * .03, y + .085, z - .032); }
    for (const c of [[ZF, TRF, AR[0]], [ZR, TRR, AR[1]]]) tube(run(.04, PI - .04, 40).map(t => { const z = c[0] - c[2] * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .004), p[1] + .004, z]; }), .008, body, {bend: .006});
    // ---- the fin that rises along each side of the tail, and the adjustable flap behind the deck
    { const s = new THREE.Shape(), P = [[-1.28, .76], [-1.62, .86], [-1.92, .985], [-2.09, 1.02], [-2.13, .9], [-2.1, .72]];
      s.moveTo(P[0][0], P[0][1]); for (const [z, y] of P.slice(1)) s.lineTo(z, y); s.closePath();
      add(new THREE.ExtrudeGeometry(s, {depth: .022, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2}).rotateY(-PI / 2), factoryGreen || body, sd * .915 + .011, 0, 0); }
    box(.52, .016, .18, body, sd * .63, .848, -2.04, .006).rotation.x = -.2;
    box(.035, .09, .02, alu, sd * .36, .8, TAIL - .02, .005);
    // under the tail: the lamp units on the frame, the braces, the exhausts
    { const x = sd * .53, y = .485; box(.25, .095, .05, M.black, x, y, TAIL - .01, .008); box(.1, .07, .02, M.amber, x + sd * .056, y, TAIL - .04, .006); box(.1, .07, .02, M.red, x - sd * .056, y, TAIL - .04, .006);
      for (const o of [-1, 1]) { box(.108, .014, .016, chr, x + o * .056, y + .042, TAIL - .036, .003); box(.108, .014, .016, chr, x + o * .056, y - .042, TAIL - .036, .003); } }
    // the spaceframe's triangulation: diagonals and uprights between the rails, each side
    tube([[sd * .66, .52, TAIL + .03], [sd * .38, .14, TAIL + .09]], .012, M.black); tube([[sd * .38, .52, TAIL + .03], [sd * .66, .14, TAIL + .06]], .011, M.black);
    tube([[sd * .38, .52, TAIL + .03], [sd * .38, .14, TAIL + .09]], .012, M.black); tube([[sd * .12, .52, TAIL + .03], [sd * .38, .14, TAIL + .09]], .011, M.black);
    tube([[sd * .66, .52, TAIL + .03], [sd * .2, .14, TAIL + .08]], .014, M.black);
    tube([[sd * .56, .54, TAIL + .06], [sd * .46, .15, TAIL + .1]], .012, M.black);
    tube([[sd * .46, .15, TAIL + .1], [sd * .5, .2, -1.3]], .012, M.black);
    { const x = sd * .24, y = .185; tube([[sd * .14, .36, -1.55], [sd * .24, .25, -1.8], [x, y, TAIL + .06]], .04, M.iron, {bend: .1, cap: false});
      // the megaphone: a bell flaring open behind the pipe, dark inside
      const bell = [[.04, 0], [.043, .03], [.052, .09], [.07, .17], [.082, .21]].map(a => V2(...a)), mp = alu.clone(); mp.side = THREE.DoubleSide;
      add(new THREE.LatheGeometry(bell, 28).rotateX(-PI / 2), mp, x, y, TAIL + .06); add(new THREE.CircleGeometry(.04, 20).rotateY(PI), M.black, x, y, TAIL + .045);
      torus(.082, .004, alu, x, y, TAIL - .15, 'z', K.root, 28); }
    cyl(.07, .07, .24, M.iron, sd * .28, .33, -1.62, 'x', 18);
  }
  // the gearbox and the frame's cross tubes; the black underside of the cut-off tail
  box(1.3, .035, .04, M.black, 0, .14, TAIL + .09, .008); box(1.34, .035, .04, M.black, 0, .525, TAIL + .02, .008);
  box(.3, .22, .42, alu, 0, .28, -1.75, .08); cyl(.085, .085, .05, alu, 0, .28, TAIL + .09, 'z', 24); box(.46, .06, .06, alu, 0, .21, TAIL + .1, .012);
  box(1.7, .03, .03, M.dark, 0, .555, TAIL - .006, .008);
  for (let i = 0; i < 5; i++) box(.32, .235, .012, alu, 0, .28, -1.6 - i * .075, .004);   // the transaxle casing's cooling ribs
  if (!L.tail) K.rivets([[-.15, .39, -1.62], [.15, .39, -1.62], [.15, .39, -1.9], [-.15, .39, -1.9]], .06, .007, alu, [0, 1, 0], true);
  // the bonnet lid, the outlet across it
  line(onTop([...run(-.43, .43, 20).map(x => [x, 1.06]), ...run(1.06, 1.86, 16).map(z => [.43 - .1 * (z - 1.06), z]), ...run(.34, -.34, 20).map(x => [x, 1.88]), ...run(1.86, 1.06, 16).map(z => [-.43 + .1 * (z - 1.06), z])]), .003);
  sheet((u, v) => { const x = -.3 + .6 * u, z = 1.56 + .035 * v; return [x, topY(z, x) + .008, z]; }, [20, 3], darkC, 6);

  // ---- the screen's seal and wipers; the frame of the engine cover; under the glass the flat fan and twelve trumpets
  tube(run(-1, 1, 44).map(u => { const x = u * .62, z = SBC - (SBC - SBS) * Math.abs(u) ** 2.2 + .006; return [x, topY(z, x) + .005, z]; }), .011, M.black, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .42; return [x, topY(ST - .006, x) + .004, ST - .006]; }), .009, M.black, {bend: .01});
  for (const [x0, x1, za, zb] of [[-.02, .34, .93, .78], [-.3, .08, .9, .7]]) line([[x0, topY(SBC + .02, x0) + .012, SBC + .02], [(x0 + x1) / 2, topY(za, x0) + .035, za], [x1, topY(zb, x1) + .03, zb]], .007, M.black);
  { const zz = run(-.46, -1.455, 24), edge = [...zz.map(z => [deckHalf(z) + .004, z]), ...zz.slice(0, -1).reverse().map(z => [-deckHalf(z) - .004, z])];
    tube(onTop(edge, .006), .01, body, {closed: true, bend: .02}); }
  box(.66, .04, .8, M.dark, 0, .66, -.86, .006);
  { const amb = phys({color: 0xa88a3a, transparent: true, opacity: .16, roughness: .08, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false}), zs = run(-.46, -1.455, 24);   // the cover has yellowed
    sheet((u, v) => { const z = -.465 - .99 * v, x = (2 * u - 1) * Math.max(0, deckHalf(z) - .004); return [x, topY(z, x) + .004, z]; }, [10, 24], amb, 6);
    K.rivets([...zs.map(z => [deckHalf(z) + .004, topY(z, deckHalf(z)) + .012, z]), ...zs.slice(0, -1).reverse().map(z => [-deckHalf(z) - .004, topY(z, deckHalf(z)) + .012, z])], .07, .006, chr, [0, 1, 0], true); }
  { const y = .745, z = -.78; torus(.17, .014, alu, 0, y, z, 'y', K.root, 40); cyl(.05, .05, .045, alu, 0, y, z, 'y', 20); for (let i = 0; i < 12; i++) { const b = new THREE.Group(); b.position.set(0, y, z); b.rotation.y = i / 12 * PI * 2; K.root.add(b); box(.035, .008, .12, alu, 0, 0, .105, .002, b).rotation.z = .5; } }
  for (const sd of [-1, 1]) for (let k = 0; k < 6; k++) { const x = sd * (.235 - k * .008), z = -.56 - k * .11; cyl(.036, .026, .085, alu, x, .73, z, 'y', 16); torus(.036, .006, chr, x, .772, z, 'y', K.root, 16); }

  // ---- numbers, and the lettering each scheme already carried
  const factoryNumber=()=>canvasTex(384,256,g=>text(g,L.num,192,130,205,'#171b1b',368));
  const disc = decal(L.factoryGreen ? factoryNumber() : roundel(L.num || '20'));
  if (!L.bare) onDeck(disc, 0, L.factoryGreen ? 1.66 : 1.33, L.factoryGreen ? .68 : .42, L.factoryGreen ? .42 : .36);
  if (!L.bare) for (const sd of [-1, 1]) {
    onFlank(disc, sd, .2, .5, L.factoryGreen ? .62 : .42, .37);
    if(L.factoryGreen) onFlank(decal(tag('PORSCHE',null,'#191b1b',800)),sd,-.06,.20,.95,.06);
    if (L.martini) onFlank(decal(tag('MARTINI RACING TEAM', null, '#14244f', 640)), sd, -.02, .25, .7, .085);
    if (L.logos === 'gulf') onFlank(decal(gulfDisc()), sd, -.5, .47, .17, .17);
    if (L.logos === 'shell') { onFlank(decal(tag('Shell', '#f3efe2', '#c4231a')), sd, 1.58, .3, .28, .09); onFlank(decal(tag('PORSCHE', null, '#f3efe2', 800)), sd, -.06, .285, .95, .095); }
    if (!L.logos && !L.martini) { onFlank(decal(tag('HUILES', '#f2ead2', '#a3301f')), sd, .56, .5, .16, .055); onFlank(decal(tag('PNEUS', '#e3b63a', '#111')), sd, .56, .38, .16, .055); onFlank(decal(tag('BOUGIES', '#1f4f8a', '#f2ead2')), sd, -.55, .48, .17, .055); }
  }
  // period stickers: PORSCHE on the sills, the P1 class box, MOTUL, and the black arrows marking the tow hooks on the nose; only where a livery has not already got its own
  if (!L.bare) {
    const rocker = L.logos === 'gulf' ? '#1c2f55' : !L.logos && !L.martini ? '#f3efe2' : null, p1 = decal(tag('P1', '#f3efe2', '#141414', 128)), motul = decal(tag('MOTUL', '#c4231a', '#f3efe2', 256));
    for (const sd of [-1, 1]) {
      if (rocker) onFlank(decal(tag('PORSCHE', null, rocker, 800)), sd, -.06, .2, .95, .06);
      onFlank(p1, sd, .78, .5, .1, .07);
      if (L.logos !== 'shell') onFlank(motul, sd, -1.0, .42, .2, .05);
    }
    const arrow = decal(canvasTex(64, 64, g => { g.fillStyle = '#141414'; g.beginPath(); g.moveTo(32, 6); g.lineTo(56, 34); g.lineTo(38, 34); g.lineTo(38, 58); g.lineTo(26, 58); g.lineTo(26, 34); g.lineTo(8, 34); g.closePath(); g.fill(); }));
    for (const x of [-.24, .24]) sheet((u, v) => { const px = x + .05 * (u - .5), py = .275 + .05 * (v - .5); return [px, py, front(px, py) + .008]; }, [2, 2], arrow, 8);
  }
  if (L.logos === 'gulf') onDeck(decal(gulfDisc()), 0, 1.72, .14, .13);
  if (L.logos === 'shell') { onDeck(decal(tag('Shell', '#f3efe2', '#c4231a')), 0, 1.71, .28, .09); onDeck(decal(tag('PORSCHE', null, '#f3efe2', 480)), 0, 1.8, .36, .06); }
  if (L.logos && !L.factoryGreen) onDeck(disc, 0, -1.75, .26, .24);
  if (!L.bare) for (const [x, z, t, bg, fg] of [[.74, 1.38, 'HUILES', '#f2ead2', '#a3301f'], [-.74, 1.38, 'PNEUS', '#e3b63a', '#111'], [.76, 1.14, 'BOUGIES', '#1f4f8a', '#f2ead2'], [-.76, 1.14, 'FREINS', '#f2ead2', '#111']]) onDeck(decal(tag(t, bg, fg)), x, z, .17, .055);

  // ---- cockpit, right-hand drive: bare tub, two thin seats, a black switch panel, a small drilled wheel, the wooden gear knob by the door
  const leather = phys({color: 0x1b1a19, roughness: .6, clearcoat: .2}), wood = phys({color: 0xb0712c, roughness: .3, clearcoat: 1});
  const DX = -.28;
  box(1.2, .02, 1.3, M.iron, 0, .18, .25, .005);
  box(.18, .18, 1.0, body, 0, .28, .2, .05);
  box(1.3, .52, .03, leather, 0, .47, -.34, .01);
  for (const sd of [-1, 1]) box(.05, .42, 1.0, leather, sd * .68, .42, .24, .016);
  for (const x of [-.29, .29]) { box(.36, .07, .46, leather, x, .225, .02, .03); const b = new THREE.Group(); b.position.set(x, .44, -.22); b.rotation.x = -.32; K.root.add(b); box(.34, .46, .07, leather, 0, 0, 0, .032, b); for (const s of [-1, 1]) box(.06, .4, .1, leather, s * .15, -.02, .03, .03, b); }
  box(1.25, .1, .14, M.black, 0, .58, .84, .035);
  const dial = new THREE.MeshStandardMaterial({map: dialFace(), roughness: .35});
  for (const [x, r] of [[DX, .055], [DX - .13, .036], [DX + .13, .036]]) { add(new THREE.CircleGeometry(r, 32).rotateY(PI), dial, x, .625, .76); torus(r + .003, .005, alu, x, .625, .759, 'z', K.root, 32); box(.005, r * .8, .003, alu, x + r * .3, .627 + r * .2, .755, .001).rotation.z = -.9; }
  for (let i = 0; i < 6; i++) { cyl(.01, .01, .03, alu, .02 + i * .05, .59, .76, 'z', 10); }
  tube([[-.6, .3, .32], [-.6, .5, .28]], .009, alu); add(new THREE.SphereGeometry(.032, 20, 14), wood, -.6, .53, .274);

  // the driver, seen from outside the car (hidden from the seat by the game, and until the race is on)
  const hide = m => { m.userData.driver = 1; return m; }, suit = hide(phys({color: 0xdcd9cf, roughness: .8})), helmet = hide(gloss(L.helmet || '#e6e1d0')), visor = hide(phys({color: 0x14181c, roughness: .08, metalness: .4}));
  add(new THREE.SphereGeometry(.12, 32, 22).scale(1, 1.02, 1.08), helmet, DX, .755, -.02);
  add(new THREE.SphereGeometry(.122, 32, 12, PI * .2, PI * .6, PI * .38, PI * .2).scale(1, 1.02, 1.08), visor, DX, .755, -.02);
  add(new THREE.SphereGeometry(1, 28, 16).scale(.2, .13, .12), suit, DX, .55, -.06);
  for (const s of [-1, 1]) tube([[DX + s * .17, .58, -.04], [DX + s * .19, .5, .2], [DX + s * .11, .59, .46]], .042, suit, {bend: .04});

  cyl(.022, .026, .26, M.black, DX, .56, .64, 'z', 18).rotation.x = .2;
  const helm = new THREE.Group(); { const w = helm; w.position.set(DX, .61, .51); w.rotation.x = .2; K.root.add(w);
    torus(.14, .017, leather, 0, 0, 0, 'z', w, 72);
    const s = new THREE.Shape(); s.moveTo(.018, -.026); s.lineTo(.132, -.016); s.lineTo(.132, .016); s.lineTo(.018, .026); s.closePath();
    for (const a of [PI * 1.5, .16, PI - .16]) { add(new THREE.ExtrudeGeometry(s, {depth: .005, bevelEnabled: false}).rotateZ(a), M.iron, 0, 0, .004, w); for (const r of [.062, .096]) add(new THREE.CircleGeometry(.008, 12).rotateY(PI), M.dark, Math.cos(a) * r, Math.sin(a) * r, .003, w); }
    cyl(.036, .04, .028, M.black, 0, 0, .002, 'z', 28, w); cyl(.018, .018, .006, alu, 0, 0, -.014, 'z', 20, w); }

  // ---- the long tails: everything behind the rear arches is drawn out, and the deck laid down towards the end of it
  const T = TAILS[L.tail];
  if (T) {
    const zOf = z => z < Z0 ? Z0 + (z - Z0) * T.k : z, yOf = (y, z) => y - T.drop * clamp01((-1.2 - z) / .88) * clamp01((y - .5) / .3);
    K.root.updateMatrixWorld(true);
    const list = []; K.root.traverse(o => { if (o.isMesh && !o.isInstancedMesh) list.push(o); });
    const inv = new THREE.Matrix4(), box3 = new THREE.Box3();
    for (const o of list) {
      if (box3.setFromObject(o).min.z > -1.2) continue;
      const geo = o.geometry.clone().applyMatrix4(o.matrixWorld), a = geo.attributes.position;
      if (o.material.map) { geo.computeBoundingBox(); const zc = (geo.boundingBox.min.z + geo.boundingBox.max.z) / 2, dz = zOf(zc) - zc; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i), yOf(a.getY(i), a.getZ(i)), a.getZ(i) + dz); }   // a number or a sticker moves whole, not stretched
      else for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i), yOf(a.getY(i), a.getZ(i)), zOf(a.getZ(i)));
      geo.computeVertexNormals(); geo.applyMatrix4(inv.copy(o.parent.matrixWorld).invert()); o.geometry = geo; o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);
    }
    const end = zOf(TAIL), top = yOf(.83, TAIL);
    if (T.k > 2) { const skirt = body.clone(); skirt.side = THREE.DoubleSide;   // a long tail is closed in down to the floor, hiding the frame and the gearbox
      for (const sd of [-1, 1]) sheet((u, v) => { const z = Z0 + .06 + (end + .06 - Z0) * u, lo = .17 + .25 * u * u, hi = yOf(.66, Z0 + (z - Z0) / T.k) + .02; return [sd * (.955 - .04 * u - .035 * (1 - v) ** 2), lo + (hi - lo) * v, z]; }, [30, 8], skirt, 2).castShadow = true; }
    if (L.tail === 'lh') box(1.8, .022, .26, body, 0, top + .1, end + .2, .008);
    if (L.tail === 'lhs') box(1.84, .022, .34, body, 0, top + .13, end + .2, .008);   // the blade across the two fins
  }

  // ---- owner 2026-12-20 (917K enhancement): the Gulf No. 22 in the paddock with its rear clamshell lifted on the hinge at the tail,
  // showing the flat-12 under the fan, its exhaust headers and the aluminium spaceframe round it
  if (L.open) {
    const HZ = -.42, hinge = new THREE.Group(); hinge.position.set(0, .83, TAIL + .05); K.root.add(hinge);
    const split = (geo, keep) => { const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = p.count / 3, A = [], B = [];
      const names = Object.keys(g.attributes), take = (dst, t) => names.forEach(k => { const a = g.attributes[k], s = a.itemSize; (dst[k] ||= []).push(...Array.from(a.array.slice(t * 3 * s, t * 3 * s + 3 * s))); });
      const a = {}, b = {}; for (let t = 0; t < n; t++) { const z = (p.getZ(3 * t) + p.getZ(3 * t + 1) + p.getZ(3 * t + 2)) / 3, y = (p.getY(3 * t) + p.getY(3 * t + 1) + p.getY(3 * t + 2)) / 3; take(keep(z, y) ? b : a, t); }
      const mk = o => { const r = new THREE.BufferGeometry(); for (const k of names) r.setAttribute(k, new THREE.Float32BufferAttribute(o[k] || [], g.attributes[k].itemSize)); return r; }; return [mk(a), mk(b)]; };
    const tailPart = (z, y) => z < HZ && y > .42;
    const box3 = new THREE.Box3(), c = new THREE.Vector3();
    for (const o of [...K.root.children]) { if (!o.isMesh || o === hinge) continue;
      if (o.geometry === S.geo.paint || o.geometry === S.geo.cap || o.geometry === S.geo.stripe || o.geometry === S.geo.sideF) {
        const [stay, go] = split(o.geometry, tailPart); o.geometry = stay; stay.computeVertexNormals(); const outer = o.material.clone(); outer.side = THREE.BackSide; const m = new THREE.Mesh(go, outer); go.computeVertexNormals(); m.castShadow = true; m.receiveShadow = true; m.renderOrder = o.renderOrder; K.root.add(m); hinge.attach(m);
        if (o.geometry === stay && o.material === body) { const inner = new THREE.Mesh(go, phys({color: 0x6b6a62, roughness: .85, metalness: 0, side: THREE.FrontSide})); K.root.add(inner); hinge.attach(inner); }   // the bare glass-fibre inside of the clamshell
        continue; }
      box3.setFromObject(o); box3.getCenter(c); if (c.z < HZ && (c.y > .79 || (o.renderOrder >= 3 && c.y > .42))) hinge.attach(o);
      else if (Math.abs(c.y - .66) < .02 && Math.abs(c.z + .86) < .02) o.visible = false;   // the dark plate under the deck glass
    }
    hinge.rotation.x = -.78;
    const frame = phys({color: 0x8a8e92, metalness: .9, roughness: .32}), heat = phys({color: 0x5c4a3e, metalness: .9, roughness: .38, clearcoat: .2}), fin = phys({color: 0xa9adae, metalness: .75, roughness: .45});
    box(.42, .2, .8, alu, 0, .43, -.93, .04);   // crankcase
    for (const sd of [-1, 1]) {
      box(.07, .13, .72, fin, sd * .45, .46, -.9, .02);   // cylinder heads with the cam boxes
      for (let k = 0; k < 6; k++) { const z = -.6 - k * .115; cyl(.052, .052, .2, fin, sd * .32, .46, z, 'x', 18);
        for (let j = 0; j < 6; j++) cyl(.066, .066, .006, fin, sd * (.24 + j * .03), .46, z, 'x', 18);   // the cooling fins
        tube([[sd * .47, .4, z], [sd * .5, .3, z - .02], [sd * .42, .22, z - .06], [sd * .26, .21, -1.4]], .017, heat, {bend: .05}); }
      tube([[sd * .26, .21, -1.4], [sd * .2, .3, -1.5], [sd * .14, .36, -1.55]], .036, heat, {bend: .06});   // into the collector and the existing pipe
      // the upper spaceframe rails and their triangulation round the engine
      tube([[sd * .6, .64, -.42], [sd * .6, .62, -1.1], [sd * .62, .58, -1.6], [sd * .66, .52, TAIL + .03]], .015, frame, {bend: .02});
      tube([[sd * .6, .64, -.42], [sd * .62, .18, -.5]], .014, frame); tube([[sd * .6, .62, -1.1], [sd * .62, .17, -.62]], .013, frame);
      tube([[sd * .6, .62, -1.1], [sd * .58, .17, -1.5]], .013, frame); tube([[sd * .62, .58, -1.6], [sd * .5, .2, -1.3]], .013, frame);
      tube([[sd * .6, .64, -.42], [-sd * .6, .64, -.42]].map(([x, y, z]) => [x, y, z]), .015, frame);
      // the rear coil-over: damper body inside its spring
      { const x = sd * .56, z = ZR + .05; cyl(.022, .022, .34, alu, x, .4, z, 'y', 12);
        tube(Array.from({length: 97}, (_, i) => { const a = i / 96 * PI * 2 * 8; return [x + .045 * Math.cos(a), .26 + i / 96 * .28, z + .045 * Math.sin(a)]; }), .006, phys({color: 0xb8322a, metalness: .4, roughness: .4}), {bend: .002, cap: false}); }
    }
    tube([[-.6, .62, -1.1], [.6, .62, -1.1]], .014, frame); tube([[-.62, .58, -1.6], [.62, .58, -1.6]], .014, frame);
  }

  const black = L.rim === 'black', rim = black ? phys({color: 0x17181a, metalness: .7, roughness: .35, clearcoat: .6}) : phys({color: 0xc9cbca, metalness: .9, roughness: .26}),
    spoke = black ? rim : phys({color: 0x9ea2a4, metalness: .85, roughness: .34});
  const wf = wheel(M, K, rim, spoke, TRF, .28), wr = wheel(M, K, rim, spoke, TRR, .40), wheels = [];
  for (const sd of [-1, 1]) for (const [z, of, r, x] of [[ZF, wf, TRF, .76], [ZR, wr, TRR, .76]]) { const c = of.clone(); c.position.set(sd * x, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of, front: z === ZF, r}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [DX, .815, .02], look: [DX, .56, 2], fov: 76}, name: T ? T.name : 'Porsche 917K', sub: (T ? T.year : '1970') + ' · ' + (paint[0] === '{' ? L.num || '' : paint), length: T ? 4.12 + .44 * (T.k - 1) : 4.12, height: .97, centre: .45, road: true};
}
