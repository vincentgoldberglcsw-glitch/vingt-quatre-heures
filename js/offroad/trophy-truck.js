// "Speed Vegas", the Class 1 trophy truck of the owner's storyboard (playable roster, vehicle 01).
// The Beast, vehicle 04 and the unlimited racer, is the same truck in charcoal and acid green with red wheels and a seven-lamp roof bar: build(M, {paint: 'beast'}).
// Built from those drawings: a wide-arched race pickup, black and gold, on 40 inch tyres with long-travel suspension and two spares in the bed.
// The drawing gives no figures: every dimension here is provisional, taken from the usual size of the class (124 in wheelbase, 92 in wide).
// The drawing's small sponsor marks cannot be read, so they carry the names already painted on the signs round Dylan's track.
import * as T from 'three';
import {makeKit, phys, tyreParts, canvasTex, dust, DETAIL, curve, arc2, loft} from './kit.js';

const ZF = 1.60, ZR = -1.55, R = .535, HALF = .93, ARCH = .71, AY = .56;
const SLATE = '#2c3134', ACID = '#74d42a', GOLD = '#e9b220', COAL = '#26282b', INK = '#0d0e10';

// ---------- the paint: one sheet, in metres, holding both sides, the top of the nose, the front, the tail and the roof ----------
const PX = 400, SHEET = [2048, 2560];
const CELL = {left: [0, 0], right: [0, 620], top: [0, 1250], front: [960, 1250], tail: [960, 1700], roof: [0, 2040]};
const SIDE = {z1: 2.5, y1: 1.98};                                       // the nose end of a side cell, and its top edge
const uvAt = (cell, x, y) => [(CELL[cell][0] + x * PX) / SHEET[0], 1 - (CELL[cell][1] + y * PX) / SHEET[1]];
function paintSheet(beast) {
  return canvasTex(...SHEET, g => {
    g.fillStyle = beast ? SLATE : GOLD; g.fillRect(0, 0, ...SHEET);
    const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const text = (s, x, y, size, fill, {font = '"Arial Black", Arial, sans-serif', rot = 0, skew = 0, line, lw = .03, width, style = '900'} = {}) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.transform(1, 0, skew, 1, 0, 0); g.scale(.01, .01); g.font = `${style} ${size * 100}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (width) { const w = g.measureText(s).width / 100; g.scale(width / w, 1); }
      if (line) { g.strokeStyle = line; g.lineWidth = lw * 100; g.strokeText(s, 0, 0); } g.fillStyle = fill; g.fillText(s, 0, 0); g.restore(); };
    const cell = (k, w, h, fn) => { g.save(); g.beginPath(); g.rect(CELL[k][0], CELL[k][1], w * PX, h * PX); g.clip(); g.translate(...CELL[k]); g.scale(PX, PX); fn(); g.restore(); };
    if (beast) { beastSheet(g, {poly, text, cell}); return; }
    // A side, nose at the left as drawn. X = metres back from the nose end, Y = metres down. The right-hand side is the same drawing turned round, with its words still readable.
    for (const k of ['left', 'right']) cell(k, 4.95, 1.54, () => {
      const turn = k === 'right', at = x => turn ? 4.95 - x : x, pp = (c, ...p) => poly(c, ...p.map(([x, y]) => [at(x), y])), sg = turn ? -1 : 1;
      pp(COAL, [2.62, 1.6], [3.34, .50], [5, .30], [5, 1.6]);                                     // the charcoal tail, cut on the slant through the door
      pp('#6f6552', [1.35, 1.24], [3.55, 1.20], [3.55, 1.6], [1.35, 1.6]);                        // the sandblasted rocker
      pp(COAL, [1.3, 1.36], [3.6, 1.33], [3.6, 1.6], [1.3, 1.6]);
      for (const [a, b, h] of [[2.10, .92, .055], [2.62, .80, .07], [2.94, .92, .05], [3.10, 1.06, .045]]) pp(INK, [a, b + .22], [a + .92, b - .28], [a + .74, b - .28 + h * 2.4], [a + .1, b + .22]);   // claw marks
      for (const [a, b, h] of [[2.98, .84, .05], [3.18, .98, .06], [3.36, 1.10, .04]]) pp(GOLD, [a, b + .20], [a + .78, b - .24], [a + .62, b - .24 + h * 2.4], [a + .09, b + .20]);
      pp('#c9882a', [3.3, 1.12], [3.86, .78], [3.74, .88], [3.38, 1.12]);
      pp(INK, [1.45, .86], [1.95, .60], [1.84, .72], [1.53, .88]);
      const rot = -.17 * sg, X = at(2.22);
      text('SPEED', X + .03 * sg, .80, .27, '#f6f4ec', {rot, skew: -.16 * 1, line: INK, lw: .10, width: .78});
      text('VEGAS', X + .05 * sg, 1.055, .33, GOLD, {rot, skew: -.16, line: INK, lw: .10, width: .92});
      text('SAGUARO TIRE CO.', at(1.02), .655, .065, '#2b2418', {font: 'Arial', style: '900', rot: .05 * sg, width: .46});
      text('SCORPION FUEL', at(4.12), .655, .12, '#f2efe6', {style: 'italic 900', rot: -.02 * sg, width: .66});
      text('RED MESA', at(4.72), .80, .095, '#d8412c', {style: 'italic 900', rot: -.9 * sg, width: .34});
      text('RED MESA MOTOR OIL', at(3.05), 1.285, .05, '#efe9da', {font: 'Arial', style: '900', width: .42});
    });
    cell('top', 2.35, 1.95, () => {                                                              // seen from above, nose at the bottom
      poly(COAL, [.72, 0], [1.63, 0], [1.44, 1.95], [.91, 1.95]); poly(INK, [.655, 0], [.70, 0], [.895, 1.95], [.87, 1.95]); poly(INK, [1.695, 0], [1.65, 0], [1.455, 1.95], [1.48, 1.95]);
      text('SCORPION FUEL', 1.175, .44, .15, GOLD, {style: 'italic 900', width: .62});
    });
    cell('front', 2.35, 1.1, () => { poly(COAL, [.90, 0], [1.45, 0], [1.45, .3], [.90, .3]); g.fillStyle = COAL; g.fillRect(0, .62, 2.4, .6); g.fillStyle = INK; g.beginPath(); g.roundRect ? g.roundRect(.615, .345, 1.12, .29, .09) : g.rect(.63, .36, 1.09, .26); g.fill(); });
    cell('tail', 2.35, .84, () => { g.fillStyle = COAL; g.fillRect(0, 0, 2.4, 1); text('SPEED VEGAS', 1.175, .36, .2, GOLD, {style: 'italic 900', width: 1.15}); });
    cell('roof', 1.6, 1.25, () => { poly(COAL, [.36, 0], [1.24, 0], [1.24, 1.3], [.36, 1.3]); text('24', .8, .74, .62, '#f6f4ec', {style: 'italic 900', line: INK, lw: .05}); });
  });
}
// The Beast: torn lettering, a green band round the rear arch, scratches across the nose
function beastSheet(g, {poly, text, cell}) {
  const MOSS = '#4f8a35', BLOOD = '#c3271d', DEEP = '#1c2022';
  // a claw mark: a long sliver, thick in the middle
  const claw = (c, x0, y0, x1, y1, w) => { const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, mx = x0 + (x1 - x0) * .4, my = y0 + (y1 - y0) * .4; poly(c, [x0, y0], [mx + nx / l * w, my + ny / l * w], [x1, y1], [mx - nx / l * w, my - ny / l * w]); };
  // letters cut from straight slashes, each stroke thick at the top and torn to a point (the drawing's brush hand)
  const L = {
    B: [[0, 0, .05, 1.12, .17], [.02, .02, .56, .16, .13], [.56, .12, .10, .50, .12], [.08, .46, .64, .68, .13], [.64, .62, .0, 1.02, .13]],
    E: [[.04, .0, .02, 1.06, .17], [.02, .03, .66, -.05, .13], [.04, .50, .54, .42, .12], [.0, .97, .66, .86, .14]],
    A: [[.34, -.04, -.04, 1.14, .16], [.30, -.02, .62, 1.06, .17], [.10, .66, .56, .58, .11]],
    S: [[.62, -.02, .06, .20, .15], [.06, .12, .56, .60, .16], [.60, .52, -.06, 1.04, .16]],
    T: [[-.04, .06, .78, -.10, .15], [.36, .0, .24, 1.22, .17]],
  };
  const torn = (word, x, y, h, c, step = .74) => [...word].forEach((ch, i) => { for (const [a, b, d, e, w] of L[ch]) { const X = x + (i * step + a) * h, Y = y + b * h, X1 = x + (i * step + d) * h, Y1 = y + e * h, nx = -(Y1 - Y), ny = X1 - X, l = Math.hypot(nx, ny), k = w * h * .5;
    poly(c, [X + nx / l * k, Y + ny / l * k], [X + (X1 - X) * .7 + nx / l * k * .9, Y + (Y1 - Y) * .7 + ny / l * k * .9], [X1, Y1], [X + (X1 - X) * .8 - nx / l * k * .6, Y + (Y1 - Y) * .8 - ny / l * k * .6], [X - nx / l * k, Y - ny / l * k]); } });
  for (const k of ['left', 'right']) cell(k, 4.95, 1.54, () => {
    const turn = k === 'right', at = x => turn ? 4.95 - x : x, sg = turn ? -1 : 1, mark = (c, x0, y0, x1, y1, w) => claw(c, at(x0), y0, at(x1), y1, w), pp = (c, ...p) => poly(c, ...p.map(([x, y]) => [at(x), y]));
    pp(DEEP, [1.2, 1.17], [3.7, 1.13], [3.7, 1.6], [1.2, 1.6]); pp(MOSS, [1.72, 1.335], [3.6, 1.30], [3.6, 1.40], [1.72, 1.43]);
    pp(BLOOD, [1.85, 1.24], [2.52, 1.225], [2.44, 1.30], [1.80, 1.315]); text('RED MESA', at(2.69), 1.265, .062, '#d8412c', {style: 'italic 900', width: .32});
    text('SCORPION', at(3.06), 1.257, .075, ACID, {style: 'italic 900', width: .36});
    // the green band over the rear wheel
    g.strokeStyle = MOSS; g.lineWidth = .10; g.beginPath(); g.ellipse(at(SIDE.z1 - ZR), SIDE.y1 - AY, .675, .655, 0, Math.PI, Math.PI * 2); g.stroke();
    // the name, climbing towards the tail
    g.save(); g.translate(at(2.38), turn ? 1.0 : .955); g.rotate(-.13 * sg); g.transform(1, 0, -.17, 1, 0, 0); torn('BEAST', -.60, -.235, .40, '#14300a', .76); torn('BEAST', -.615, -.25, .40, ACID, .76); text('THE', -.40, turn ? -.30 : -.325, .115, ACID, {style: 'italic 900', width: .30}); g.restore();
    for (const i of [0, 1, 2]) mark(MOSS, 1.50 + i * .07, .80 + i * .03, 1.60 + i * .06, 1.10 + i * .01, .011);
    text('SAGUARO TIRE CO.', at(1.02), .655, .065, '#e9ebe6', {style: '900', rot: .05 * sg, width: .46});
    text('CRAB COLA', at(4.08), .632, .105, ACID, {style: 'italic 900', rot: -.02 * sg, width: .60});
    for (const i of [0, 1, 2]) mark(ACID, 4.48 + i * .09, .58, 4.40 + i * .09, .80, .011);
  });
  cell('top', 2.35, 1.95, () => {
    poly(DEEP, [.72, 0], [1.63, 0], [1.44, 1.95], [.91, 1.95]);
    for (const [x0, y0, x1, y1, w] of [[.60, 1.30, 1.02, .34, .045], [.78, 1.42, 1.22, .30, .055], [.99, 1.46, 1.42, .34, .05], [1.22, 1.40, 1.60, .46, .04]]) claw(MOSS, x0, y0, x1, y1, w);
    text('THE BEAST', 1.175, .42, .17, ACID, {style: 'italic 900', width: .74});
  });
  cell('front', 2.35, 1.1, () => { g.fillStyle = COAL; g.fillRect(0, .62, 2.4, .6); g.fillStyle = INK; g.beginPath(); g.roundRect ? g.roundRect(.615, .345, 1.12, .29, .09) : g.rect(.63, .36, 1.09, .26); g.fill(); });
  cell('tail', 2.35, .84, () => { g.save(); g.transform(1, 0, -.15, 1, .06, 0); torn('BEAST', .55, .20, .34, ACID, .82); g.restore(); });
  cell('roof', 1.6, 1.25, () => { poly(DEEP, [.30, 0], [1.30, 0], [1.30, 1.3], [.30, 1.3]); for (const i of [0, 1, 2, 3]) claw(ACID, .40 + i * .19, 1.08, .60 + i * .19, .34, .035); });
}
// lays the sheet on a piece of bodywork: sides from the side, the rest from above, ahead or behind
function dress(geo, how) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, U = [];
  for (let i = 0; i < p.count; i += 3) {
    const sx = p.getX(i) + p.getX(i + 1) + p.getX(i + 2), sz = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), k = how === 'side' ? (sx > 0 ? 'left' : 'right') : how === 'end' ? (sz > 0 ? 'front' : 'tail') : how;
    for (let j = i; j < i + 3; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j);
      U.push(...(k === 'left' ? uvAt(k, SIDE.z1 - z, SIDE.y1 - y) : k === 'right' ? uvAt(k, 4.95 - (SIDE.z1 - z), SIDE.y1 - y) : k === 'top' ? uvAt(k, 1.175 + x, z - .62) : k === 'roof' ? uvAt(k, .8 - x, .32 - z) : k === 'front' ? uvAt(k, 1.175 + x, 1.52 - y) : uvAt(k, 1.175 - x, 1.50 - y))); }
  }
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g;
}

export function build(M, {paint: scheme = 'speedvegas'} = {}) {
  const beast = scheme === 'beast', accent = beast ? ACID : GOLD;
  const full = !DETAIL.low, K = makeKit(M), {root, box, cyl, torus, tube} = K;
  const paint = phys({map: paintSheet(beast), metalness: .12, roughness: beast ? .46 : .34, clearcoat: .7, clearcoatRoughness: .2});
  const coal = phys({color: 0x1b1d1f, roughness: .62, metalness: .15}), liner = phys({color: 0x0b0b0c, roughness: .92}), cage = phys({color: 0x8b9093, metalness: .75, roughness: .34}), steel = phys({color: 0x4b5053, metalness: .75, roughness: .4}),
    gold = phys({color: beast ? 0xb3150f : 0xd79c1c, metalness: .7, roughness: .3}), spring = phys({color: beast ? 0xb81c12 : 0xd8a11a, metalness: .3, roughness: .4}), shaft = phys({color: 0xd5d8d8, metalness: 1, roughness: .16}), rim = phys({color: beast ? 0x8f120d : 0x17191b, metalness: .6, roughness: .42}),
    spot = phys({color: 0xd8401c, roughness: .15, clearcoat: 1, emissive: 0xa82408, emissiveIntensity: .7}), fabric = phys({color: 0x191a1c, roughness: .95});
  const strut = (a, b, r, m, seg = 12) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), e = cyl(r, r, d.length(), m, A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2, 'y', seg); e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return e; };

  // ---------- bodywork: one skin from nose to tail ----------
  const W = curve([[-2.38, .93], [-2.1, 1.03], [ZR, 1.135], [-1.12, 1.09], [-.80, .965], [-.55, .925], [.35, .915], [.72, .955], [1.06, 1.08], [ZF, 1.14], [2.0, 1.075], [2.24, .97], [2.40, .82]]);
  const TOP = curve([[-2.38, 1.34], [-2.1, 1.40], [ZR, 1.425], [-1.0, 1.405], [-.6, 1.395], [.72, 1.395], [1.1, 1.40], [ZF, 1.385], [2.0, 1.315], [2.24, 1.245], [2.40, 1.18]]);
  const MID = curve([[-2.38, 1.34], [-.6, 1.40], [.72, 1.475], [1.1, 1.465], [ZF, 1.415], [2.0, 1.335], [2.24, 1.265], [2.40, 1.195]]);
  const SILL = curve([[-2.38, .86], [-2.0, .70], [-1.0, .50], [.9, .50], [1.9, .64], [2.40, .80]]);
  const arch = z => { let y = 0; for (const c of [ZF, ZR]) { const d = Math.abs(z - c) / (c === ZF ? ARCH : .63); if (d < 1) y = AY + (c === ZF ? .635 : .60) * Math.pow(1 - d * d * d, .46); } return y; };
  const bot = z => Math.max(SILL(z), arch(z)), n = full ? 14 : 8;
  const section = z => { const w = W(z), b = bot(z), t = TOP(z), c = MID(z), h = t - b;
    return [arc2('side', n, [w * (b > .9 ? 1.005 : .955), b], [w * 1.02, b + h * .5], [w * .975, t - Math.min(.085, h * .4)]), arc2('side', 5, [w * .975, t - Math.min(.085, h * .4)], [w * .955, t - .004], [w * .86, t]), arc2('deck', n, [w * .86, t], [w * .5, t + (c - t) * .55], [0, c])]; };
  const zs = [-2.38, -1.0, -.6, .72, 2.40]; for (let i = 0; i <= (full ? 96 : 52); i++) zs.push(-2.38 + 4.78 * i / (full ? 96 : 52));
  for (const [c, r] of [[ZF, ARCH], [ZR, .63]]) for (let i = 0; i <= (full ? 22 : 14); i++) { const a = Math.PI * i / (full ? 22 : 14); zs.push(Math.min(2.4, c + r * Math.cos(a) * .9995)); }
  const body = loft({section, yb: z => z < -.95 || z > .95 ? .66 : .47, zs, wellX: .44, front: .075, rear: .05, pick: (id, z) => id !== 'deck' ? 'side' : z > .72 ? 'top' : 'open'});
  for (const [k, g] of Object.entries(body.geo)) { if (k === 'open') g.dispose(); else if (k === 'under') K.add(g, liner); else K.add(dress(g, k === 'cap' ? 'end' : k), paint); }
  const sx = (z, y, o = .004) => body.sideX(z, y) + o;

  for (const s of [-1, 1]) {
    // rolled black lips round the arches, door and bed seams, the vent behind the front wheel
    for (const [c, r] of [[ZF, ARCH], [ZR, .63]]) { const p = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * i / 26, z = c + r * Math.cos(a) * .998; if (z < 2.36) p.push([s * (W(z) * (bot(z) > .9 ? 1.005 : .955) - .004), bot(z), z]); } tube(p, .014, coal, {bend: .02}); }
    const seam = p => tube(p.map(([z, y]) => [s * sx(z, y, .001), y, z]), .0045, liner, {bend: .02});
    seam([[.68, 1.36], [.69, 1.1], [.66, .8], [.60, .54]]); seam([[-.60, 1.36], [-.60, 1.1], [-.60, .8], [-.58, .54]]);
    seam([[1.12, 1.30], [1.0, 1.335], [.72, 1.34]]);
    box(.02, .035, .13, liner, s * sx(-.42, 1.24, .0), 1.24, -.42, .012);
    for (let i = 0; i < 3; i++) cyl(.032, .032, .012, liner, s * sx(.28 - i * .32, .60, -.002), .60, .28 - i * .32, 'x', 16);
    // nerf bar under the door
    tube([[s * .62, .50, .74], [s * .93, .46, .60], [s * .94, .46, -.62], [s * .62, .50, -.78]], .03, coal);
  }

  // ---------- the cab: thick painted pillars with open windows, a crowned roof ----------
  const A = [.80, 1.385, .80], B = [.665, 1.905, .16], C = [.665, 1.90, -.66], D = [.80, 1.385, -1.0], on = (s, p) => [s * p[0], p[1], p[2]], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const side = (z, y) => { const t = (y - 1.385) / (1.905 - 1.385); return [.80 + (.665 - .80) * t, y, z]; };
  for (const s of [-1, 1]) {
    const k0 = K.mark(), win = [[.60, 1.435], [.115, 1.835], [-.30, 1.835], [-.34, 1.435]], qtr = [[-.43, 1.445], [-.40, 1.83], [-.60, 1.83], [-.86, 1.445]], H = w => w.map(([z, y]) => on(s, side(z, y)));
    K.plate([A, B, C, D].map(p => on(s, p)), .035, paint, {holes: [H(win), H(qtr)], r: [.03, .09, .10, .03], hr: .05, bev: .010, inside: [0, 1.5, 0]});
    for (const e of root.children.slice(k0)) e.geometry = dress(e.geometry, 'side');
    tube(H(win), .008, liner, {closed: true, bend: .05}); tube(H(qtr), .008, liner, {closed: true, bend: .04});
    K.plate(H(qtr), .006, coal, {r: .04, bev: .001, inside: [0, 1.5, 0], out: -.014});
    K.label(.17, .30, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#eee9dc'; g.textAlign = 'center'; for (const [i, t] of ['SAGUARO', 'RED MESA', 'SCORPION', 'DYLAN’S'].entries()) { g.font = `900 ${w * .17}px Arial`; g.fillText(t, w / 2, h * (.15 + i * .22)); g.fillRect(w * .12, h * (.18 + i * .22), w * .76, 5); } }, s * (side(0, 1.635)[0] - .003), 1.635, -.56, {ry: s * Math.PI / 2, px: 256}).rotation.set(0, s * Math.PI / 2, 0);
    // window net
    for (let i = 0; i < 6; i++) { const y = 1.47 + i * .065; strut(on(s, [side(0, y)[0] - .05, y, -.31]), on(s, [side(0, y)[0] - .05, y, -.06]), .006, fabric, 6); } for (let i = 0; i < 4; i++) strut(on(s, [side(0, 1.45)[0] - .05, 1.45, -.30 + i * .08]), on(s, [side(0, 1.82)[0] - .05, 1.82, -.29 + i * .075]), .006, fabric, 6);
    // mirrors
    strut(on(s, [.79, 1.47, .62]), on(s, [.90, 1.52, .62]), .010, coal); box(.055, .12, .10, coal, s * .93, 1.55, .61, .025);
  }
  const rw = curve([[-.74, .60], [-.58, .682], [.08, .682], [.24, .645]]), rh = curve([[-.74, 1.915], [-.5, 1.948], [.02, 1.95], [.24, 1.915]]);
  const roof = loft({section: z => { const w = rw(z), h = rh(z); return [arc2('roof', 6, [w - .02, h - .062], [w + .012, h - .035], [w - .035, h - .012]), arc2('roof', 14, [w - .035, h - .012], [w * .6, h + .012], [0, h + .012])]; }, yb: z => rh(z) - .062, zs: Array.from({length: 27}, (_, i) => -.74 + .98 * i / 26), wellX: .3, front: .03, rear: .03, pick: () => 'roof'});
  for (const [k, g] of Object.entries(roof.geo)) K.add(k === 'under' ? g : dress(g, 'roof'), k === 'under' ? liner : paint);
  // screen: a thin pane with the sun strip across its top, and a cowl at its foot
  const at = (x, t) => { const p = mix(A, B, t); return [x * p[0], p[1], p[2] - .012]; };
  K.plate([at(-.97, .03), at(.97, .03), at(.97, .97), at(-.97, .97)], .004, M.glass, {r: .03, bev: 0, inside: [0, 1.5, -.5]});
  K.plate([at(-.985, .76), at(.985, .76), at(.985, .985), at(-.985, .985)], .008, coal, {r: .01, bev: .001, inside: [0, 1.5, -.5], out: .010});
  { const a = Math.atan2(.64, .52), p = mix(A, B, .835), e = K.label(.95, .10, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f4f1e8'; g.font = `italic 900 ${h * .8}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DYLAN’S OFF ROAD', w / 2, h * .54, w * .96); }, 0, p[1] + .010, p[2] + .006, {px: 1024}); e.rotation.set(-a, 0, 0); }
  box(1.50, .05, .10, coal, 0, 1.425, .80, .02);
  // hood: two heat vents and quick-release pins
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const z = 1.02 + i * .085, e = box(.25, .010, .05, liner, s * .47, body.topY(z, .47) + .004, z, .004); e.rotation.x = .22; } cyl(.018, .018, .02, steel, s * .55, body.topY(2.12, .55) + .006, 2.12, 'y', 12); }

  // ---------- the face ----------
  const nose = (x, y) => body.noseZ(x, y);
  { const o = [[-.50, .91], [.50, .91], [.54, 1.03], [.49, 1.155], [-.49, 1.155], [-.54, 1.03]], z = nose(0, 1.03) - .03;
    K.slab(o.map(([x, y]) => [x * 1.06, 1.033 + (y - 1.033) * 1.16]), z - .05, z + .052, coal, {holes: [o], r: .07, hr: .055, bev: .012});
    K.slab(o, z - .06, z + .004, liner, {r: .05, bev: .003});
    for (let i = 0; i < 3; i++) box(1.0, .022, .03, coal, 0, .965 + i * .068, z + .022, .008);
    for (const s of [-1, 1]) K.lamp(.062, s * .255, 1.033, z + .052, {bezel: coal, lensM: spot, rings: 2}); }
  for (const s of [-1, 1]) {                                                                      // headlamps: a stepped dark housing, two lenses, an amber corner
    const g = new T.Group(); g.position.set(s * .735, 1.035, nose(.735, 1.035) - .015); g.rotation.y = s * .50; root.add(g);
    box(.31, .215, .07, coal, 0, 0, 0, .025, g); box(.235, .062, .03, M.lens, -s * .012, .058, .030, .012, g); box(.15, .045, .03, M.lens, -s * .05, -.060, .030, .010, g); box(.235, .010, .034, liner, -s * .012, .018, .030, .003, g); box(.05, .17, .032, M.amber, s * .128, 0, .026, .010, g);
  }
  // bumper: a deep black blade wrapped round the corners, and the skid plate running back under it
  { const plan = new T.CatmullRomCurve3([[1.06, 2.02], [.99, 2.22], [.80, 2.42], [.45, 2.525], [0, 2.55], [-.45, 2.525], [-.80, 2.42], [-.99, 2.22], [-1.06, 2.02]].map(([x, z]) => new T.Vector3(x, 0, z))), N = full ? 64 : 36, prof = [[-.07, .655], [-.012, .665], [0, .70], [.012, .78], [.006, .865], [-.014, .89], [-.08, .895]], P = [], ix = [], p = new T.Vector3(), t = new T.Vector3();
    for (let i = 0; i <= N; i++) { plan.getPointAt(i / N, p); plan.getTangentAt(i / N, t); const nx = -t.z, nz = t.x, sg = nx * p.x + nz * (p.z - 1.5) > 0 ? 1 : -1; for (const [o, y] of prof) P.push(p.x + nx * sg * o, y + .03 * Math.abs(p.x) ** 2, p.z + nz * sg * o); }
    for (let i = 0; i < N; i++) for (let j = 0; j < prof.length - 1; j++) { const a = i * prof.length + j, b = a + prof.length; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); K.add(g, coal);
    K.label(.66, .13, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = accent; c.font = `italic 900 ${h * .8}px "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(beast ? 'THE BEAST' : 'SPEED VEGAS', w / 2, h * .54, w * .96); }, 0, .785, 2.568, {px: 768});
    K.plate([[-.36, .68, 2.50], [.36, .68, 2.50], [.30, .40, 1.98], [-.30, .40, 1.98]], .012, steel, {r: .03, inside: [0, 1.2, 1.5]}); }
  box(.62, .03, 2.9, steel, 0, .415, .53, .012); box(.80, .16, 3.0, liner, 0, .52, .1, .03);

  // ---------- inside: tub, dash, two seats, the cage ----------
  box(1.50, .05, 1.75, liner, 0, .60, -.12, .01); box(1.50, .84, .04, liner, 0, .98, -.98, .01); box(1.50, .80, .05, liner, 0, .98, .78, .01); for (const s of [-1, 1]) box(.03, .76, 1.7, liner, s * .80, .98, -.12, .01);
  box(1.46, .22, .30, coal, 0, 1.28, .56, .05); box(.44, .15, .03, liner, .40, 1.31, .405, .02); box(.34, .17, .03, liner, -.10, 1.30, .405, .02);
  for (let i = 0; i < 3; i++) { cyl(.034, .034, .012, steel, .27 + i * .13, 1.315, .385, 'z', 18); cyl(.028, .028, .014, liner, .27 + i * .13, 1.315, .383, 'z', 18); }
const helm = new T.Group(); helm.position.set(.40, 1.27, .27); helm.rotation.x = .30; root.add(helm); helm.userData.wheel = true;
  torus(.165, .017, fabric, 0, 0, 0, 'z', helm, 40); cyl(.022, .022, .20, steel, 0, 0, .11, 'z', 14, helm); cyl(.05, .05, .02, coal, 0, 0, 0, 'z', 18, helm); for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * 2.094, e = box(.022, .13, .008, steel, Math.cos(a) * .085, Math.sin(a) * .085, 0, .003, helm); e.rotation.z = a - Math.PI / 2; }
  for (const x of [-.40, .40]) { box(.48, .14, .50, fabric, x, .80, -.12, .06); const b = box(.48, .74, .12, fabric, x, 1.14, -.42, .05); b.rotation.x = -.14; for (const s of [-1, 1]) { box(.06, .24, .42, fabric, x + s * .23, .90, -.12, .03); box(.07, .34, .16, fabric, x + s * .22, 1.22, -.36, .03); box(.045, .50, .008, spring, x + s * .08, 1.16, -.335, .003).rotation.x = -.14; } box(.28, .22, .11, fabric, x, 1.56, -.49, .045); }
  const r = .024; for (const s of [-1, 1]) {
    tube([[s * .74, .62, .70], [s * .75, 1.38, .74], [s * .61, 1.86, .13], [s * .61, 1.865, -.60], [s * .70, 1.38, -.90], [s * .62, 1.30, -1.75], [s * .50, .80, -2.22]], r, cage, {bend: .09});
    tube([[s * .61, 1.865, -.60], [s * .68, .64, -.88]], r, cage); tube([[s * .60, 1.84, -.58], [s * .58, 1.50, -1.20], [s * .60, 1.02, -2.0]], r, cage, {bend: .1});
    tube([[s * .05, 1.43, .76], [s * .33, 1.86, .15]], .018, cage); tube([[s * .76, .70, .60], [s * .72, 1.05, -.86]], r, cage);
  }
  for (const [y, z, w] of [[1.86, .13, .61], [1.865, -.60, .61], [1.38, -.90, .70], [1.30, -1.75, .62]]) strut([-w, y, z], [w, y, z], r, cage); strut([-.61, 1.86, -.60], [.68, .68, -.88], r * .9, cage);

  // The Beast's roof bar: seven round lamps in one black housing over the screen
  if (beast) { const glow = phys({color: 0xf6f3e6, metalness: .4, roughness: .1, clearcoat: 1, emissive: 0xfff0cc, emissiveIntensity: 1.5}), y = 2.035, z = .215;
    box(1.30, .175, .10, coal, 0, y, z, .045); box(1.24, .012, .115, liner, 0, y + .084, z, .005); for (let i = 0; i < 7; i++) K.lamp(.066, (i - 3) * .174, y, z + .058, {bezel: coal, lensM: glow, rings: 2});
    for (const s of [-1, 1]) { box(.05, .13, .12, coal, s * .52, 1.965, z - .05, .012); strut([s * .52, 2.06, z - .05], [s * .50, 1.955, -.22], .013, coal); } }

  // ---------- the bed: liner, two spares strapped down, tall rear shocks ----------
  for (const s of [-1, 1]) { K.plate([[s * .84, 1.37, -1.02], [s * .90, 1.38, -2.33], [s * .90, 1.06, -2.33], [s * .84, 1.06, -1.02]], .01, liner, {r: .01, bev: .002}); box(.07, .03, 1.28, coal, s * .875, 1.395, -1.68, .012); } box(1.74, .03, 1.34, liner, 0, 1.10, -1.68, .008); box(1.72, .30, .03, liner, 0, 1.22, -2.35, .008);
  for (const s of [-1, 1]) for (const dz of [0, .17]) { const a = [s * .47, 1.56, -1.20 - dz * .5], b = [s * .69, .52, ZR + .16 - dz * 1.9], m = mix(a, b, .52); strut(a, m, .047, dz ? gold : shaft, 18); strut(m, b, .020, shaft); cyl(.055, .055, .05, steel, ...a, 'x', 16); strut([a[0] - s * .03, a[1] - .08, a[2] + .085], mix(a, b, .45), .026, steel); }
  box(.30, .17, .10, M.red, .30, 1.60, -1.04, .03); box(.22, .17, .06, coal, -.34, 1.60, -1.04, .03);

  // ---------- running gear ----------
  for (const s of [-1, 1]) {
    for (const [y0, y1, rr] of [[.53, .42, .030], [.80, .64, .022]]) { tube([[s * .34, y0, ZF + .30], [s * .74, y1, ZF + .03]], rr, steel); tube([[s * .34, y0, ZF - .34], [s * .74, y1, ZF - .03]], rr, steel); } K.plate([[s * .36, .552, ZF + .28], [s * .72, .446, ZF + .05], [s * .72, .446, ZF - .05], [s * .36, .552, ZF - .32]], .012, steel, {r: .02});
    box(.10, .34, .12, steel, s * .76, .53, ZF, .03); strut([s * .2, .56, ZF], [s * .76, R, ZF], .024, shaft); strut([s * .3, .60, ZF - .16], [s * .76, .52, ZF - .14], .014, shaft);
    for (const dz of [-.11, .11]) { const a = [s * .50, 1.22, ZF + dz * .8], b = [s * .665, .50, ZF + dz], m = mix(a, b, .5); strut(a, m, .044, dz > 0 ? gold : steel, 18); strut(m, b, .019, shaft);
      if (dz > 0) { const q = [], A3 = new T.Vector3(...a), d = new T.Vector3(...b).sub(A3), u = new T.Vector3(0, 0, 1).cross(d).normalize(), v = d.clone().normalize().cross(u), N = full ? 120 : 70; for (let i = 0; i <= N; i++) { const th = i / N * Math.PI * 2 * 8; q.push(A3.clone().addScaledVector(d, .08 + .84 * i / N).addScaledVector(u, .062 * Math.cos(th)).addScaledVector(v, .062 * Math.sin(th))); } K.add(new T.TubeGeometry(new T.CatmullRomCurve3(q), N * 2, .009, 6), spring); } }
    tube([[s * .48, .52, -.52], [s * .60, .47, -1.05], [s * .68, .46, ZR + .02]], .040, steel, {bend: .1}); strut([s * .20, .74, -.70], [s * .15, .70, ZR], .022, steel);
    const w = box(.018, .42, .46, liner, s * .90, .60, -2.17, .01); w.rotation.x = -.20;                                                      // mudflap
  }
  strut([-.78, R, ZR], [.78, R, ZR], .062, steel, 18); { const e = new T.SphereGeometry(.185, 22, 16); e.scale(.85, 1, 1); K.add(e, steel, 0, R, ZR); } strut([0, .52, ZR + .1], [0, .56, -.4], .036, shaft, 14);
  tube([[-.80, .86, -2.38], [-.74, .70, -2.50], [.74, .70, -2.50], [.80, .86, -2.38]], .034, coal, {bend: .1}); for (const s of [-1, 1]) { strut([s * .42, .70, -2.50], [s * .40, 1.02, -2.40], .026, coal); tube([[s * .30, .66, -.9], [s * .36, .70, -1.9], [s * .40, .74, -2.46]], .042, steel); torus(.042, .006, shaft, s * .40, .74, -2.462, 'z', root, 20); }
  for (const s of [-1, 1]) { const g = new T.Group(); g.position.set(s * .86, 1.20, body.tailZ(.80, 1.2) - .012); g.rotation.y = s * -.28; root.add(g); box(.12, .22, .05, coal, 0, 0, 0, .02, g); box(.085, .15, .03, M.red, 0, .018, -.022, .012, g); box(.085, .03, .03, M.lens, 0, -.08, -.022, .008, g); }
  K.tube([[0, 1.95, -.52], [.03, 2.42, -.60]], .005, liner);

  // ---------- tyres: 40 x 13.5, staggered blocks that run down the shoulder; gold beadlocks ----------
  const tyre = tyreParts([[-.115, .235], [-.165, .262], [-.183, .345], [-.176, .425], [-.145, .470], [-.07, .486], [0, .488], [.07, .486], [.145, .470], [.176, .425], [.183, .345], [.165, .262], [.115, .235]]);
  const blocks = [], NB = 26; for (let i = 0; i < NB; i++) { const a = i / NB * Math.PI * 2, d = Math.PI * 2 / NB;
    for (const [o, s0, s1, w, k] of [[0, .455, .545, .70, .10], [.5, .365, .450, .72, -.12], [.5, .550, .635, .72, .12], [0, .255, .360, .76, .08], [0, .640, .745, .76, -.08]]) { const b = a + o * d, e = b + w * d; blocks.push(tyre.block([[b, s0], [e, s0 + .012], [e + k * d, s1], [b + k * d, s1 - .012]], .019, {nu: 2, nv: 2, ch: .2})); } }
  const tread = tyre.merge(blocks);
  function wheel() {
    const g = new T.Group(); g.userData.wheel = true; root.add(g); K.add(tyre.carcass, M.rubber, 0, 0, 0, g); K.add(tread, M.rubber, 0, 0, 0, g);
    cyl(.222, .222, .24, rim, 0, 0, 0, 'x', 40, g); cyl(.212, .212, .02, liner, .122, 0, 0, 'x', 32, g);
    torus(.226, .020, gold, .142, 0, 0, 'x', g, 56); cyl(.066, .078, .07, rim, .142, 0, 0, 'x', 24, g); cyl(.036, .036, .03, shaft, .182, 0, 0, 'x', 18, g);
    for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, e = box(.034, .150, .046, rim, .140, .135 * Math.cos(a), .135 * Math.sin(a), .010, g); e.rotation.x = a; cyl(.009, .009, .014, shaft, .180, .056 * Math.cos(a + .39), .056 * Math.sin(a + .39), 'x', 8, g); }
    for (let j = 0; j < 20; j++) { const a = j * Math.PI / 10; cyl(.0085, .0085, .012, shaft, .163, .226 * Math.cos(a), .226 * Math.sin(a), 'x', 8, g); }
    return g;
  }
  const one = wheel(), wheels = []; root.remove(one);
  for (const z of [ZF, ZR]) for (const s of [-1, 1]) { const node = one.clone(); if (s < 0) node.rotation.y = Math.PI; node.position.set(s * HALF, R, z); node.scale.setScalar(1.055); root.add(node); wheels.push({node, of: one, front: z === ZF, r: R}); }
  for (const [x, y, z, a] of [[0, 1.27, -1.74, .05], [0, 1.50, -1.80, .15]]) { const w = one.clone(); w.scale.setScalar(.86); w.rotation.set(-a, 0, Math.PI / 2, 'YXZ'); w.position.set(x, y, z); root.add(w); }
  dust(root, M, {low: .22, high: 1.02, color: 0xb07a50});
  return {root, wheels, steer: helm, name: beast ? 'THE BEAST' : 'SPEED VEGAS', sub: (beast ? 'Unlimited racer' : 'Class 1 trophy truck') + ' · provisional', length: 5.05, height: beast ? 2.13 : 1.97, centre: .9, cockpit: {eye: [.40, 1.60, -.22], fov: 76, hood: 1.66}};
}
