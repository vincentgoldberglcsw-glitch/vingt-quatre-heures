// Two seventies wedges built from clean dimensions on 27 December 2026, replacing the patched LP400 and 512 BB: Lamborghini Countach LP400 and Ferrari 512 BB.
// Sizes are the published ones; the shapes are drawn from general knowledge of the cars, not traced. Metres, +z forward, tyres on y = 0.
import * as THREE from 'three';
import {makeKit} from './kit.js';
import {V, PI, phys, cv, paintM, body, wheel, mount, cabin, fin, rounded, fillP, line} from './studio.js';
const ell = (cx, cy, a, b, n = 36) => Array.from({length: n}, (_, i) => { const t = i / n * PI * 2; return [cx + a * Math.cos(t), cy + b * Math.sin(t)]; });
const tint = (M, c, o) => { const g = M.glass.clone(); g.color.set(c); g.opacity = o; return g; };
const lin = (...k) => z => { if (z >= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (z >= k[i][0]) { const [a, p] = k[i - 1], [b, q] = k[i]; return p + (q - p) * (z - a) / (b - a); } return k[k.length - 1][1]; };
// straight runs with only the corners eased, so panels stay flat and creases stay creases
const crisp = (r, ...k) => { const f = lin(...k); return z => { let a = 0, b = 0; for (let i = -4; i <= 4; i++) { const w = 1 - Math.abs(i) / 5; a += f(z + i / 4 * r) * w; b += w; } return a / b; }; };
const opening = (z, c, y0, up, fore, aft, n) => { const d = z - c, a = Math.abs(d) / (d > 0 ? fore : aft); return a < 1 ? y0 + up * (1 - a ** n) ** (1 / n) : 0; };
const trimArch = (K, T, f, sill, c, fore, aft, r, m) => T.onSide(Array.from({length: 61}, (_, i) => { const t = i / 60 * PI, z = c + (Math.cos(t) > 0 ? fore : aft) * Math.cos(t) * .9995; return [z, Math.max(f(z), sill(z)) + .004]; }), r, m, .0);
const slab = (P, m, K, o = .0) => { const g = new THREE.BufferGeometry(), I = []; for (let i = 1; i < P.length - 1; i++) I.push(0, i, i + 1); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.setIndex(I); const q = g.toNonIndexed(); q.computeVertexNormals(); return K.add(q, m); };

const LP = {rosso: 0xc02a10, giallo: 0xe9b800, blu: 0x2350a8, argento: 0xb4b8ba, verde: 0x3f8a2a, bianco: 0xeeece4, nero: 0x101113};
export function countachLP400(M, {paint = 'rosso'} = {}) {
  const K = makeKit(M), {box, cyl, tube, add} = K, hex = LP[paint] ?? LP.rosso, pm = paintM(hex, {metalness: paint === 'argento' || paint === 'blu' ? .5 : .06, roughness: .27}); pm.side = THREE.DoubleSide;
  const zf = 1.225, zr = -1.225, Rf = .321, Rr = .328, blk = phys({color: 0x0a0a0b, roughness: .55, side: THREE.DoubleSide});
  const arch = z => Math.max(opening(z, zf, .27, .385, .385, .385, 2.25), opening(z, zr, .27, .400, .375, .455, 2.9));
  const sill = crisp(.05, [2.10, .235], [1.9, .165], [1.6, .15], [-1.65, .15], [-1.8, .20], [-2.04, .36]);
  const SCR = rounded([[-.735, .985], [.735, .985], [.545, .185], [-.545, .185]], .035), DOOR = rounded([[.735, .775], [.115, 1.012], [-.42, 1.020], [-.50, .805]], .02), QTR = rounded([[-.575, .812], [-.50, 1.008], [-.62, 1.0], [-.985, .845]], .015);
  const T = body(M, K, {zf, zr, R: Rf, nose: 2.10, tail: -2.04, archR: .38, archFn: arch, flat: .80, bulgeF: .012, bulgeR: .008, tuck: .055, step: .02, paint: pm, high: 1.3, half: 1.05, glass: tint(M, 0x1c2529, .62), wellX: .60,
    W: crisp(.10, [2.10, .82], [1.95, .885], [1.6, .925], [1.225, .932], [.3, .90], [-.4, .905], [-1.225, .945], [-1.75, .935], [-2.04, .885]), sill,
    Yw: crisp(.08, [2.10, .40], [1.6, .47], [.6, .515], [-1.225, .56], [-2.04, .60]),
    yF: crisp(.10, [2.10, .455], [1.62, .612], [1.225, .700], [.85, .725], [.2, .742], [-.5, .778], [-1.0, .825], [-1.35, .848], [-2.04, .800]),
    xF: crisp(.08, [2.10, .76], [1.6, .835], [1.225, .845], [.8, .815], [-.4, .80], [-1.225, .835], [-2.04, .80]),
    yC: crisp(.05, [2.10, .468], [1.5, .650], [1.02, .782], [.60, .915], [.17, 1.048], [-.05, 1.068], [-.46, 1.062], [-.90, .985], [-1.4, .905], [-2.04, .812]),
    xg: crisp(.08, [1.02, .785], [.4, .775], [-.5, .755], [-1.2, .70], [-2.04, .62]), xr: crisp(.06, [1.02, .74], [.17, .555], [-.46, .545], [-1.2, .56], [-2.04, .60]),
    sideWin: [DOOR, QTR], topWin: [SCR],
    flank: g => { fillP(g, [[.40, .560], [-.40, .690], [-.600, .690], [-.655, .560], [-.600, .425], [-.36, .425]], '#070707'); line(g, [[.40, .560], [-.40, .690], [-.600, .690], [-.655, .560], [-.600, .425], [-.36, .425], [.40, .560]], .008, '#55100a'.replace('55100a', '1a1a1a')); line(g, [[.80, .74], [.72, .20], [-.10, .20], [-.56, .80]], .006, '#141414'); fillP(g, [[.78, .15], [.78, .185], [-.80, .185], [-.80, .15]], '#0c0c0c'); },
    top: g => { for (const s of [-1, 1]) { line(g, [[s * .30, 1.50], [s * .70, 1.47], [s * .665, 1.84], [s * .30, 1.86], [s * .30, 1.50]], .006, '#181818'); line(g, [[s * .765, .99], [s * .765, 1.45], [s * .73, 2.08]], .005, '#181818'); }
      line(g, [[-.27, 1.12], [.27, 1.12], [.27, 1.98], [-.27, 1.98], [-.27, 1.12]], .005, '#181818');
      fillP(g, [[-.155, .10], [.155, .10], [.155, -.50], [-.155, -.50]], 'rgba(0,0,0,.42)'); fillP(g, [[-.150, -.33], [.150, -.33], [.150, -.49], [-.150, -.49]], '#060606');   // the periscope trough and its glass
      for (const s of [-1, 1]) { fillP(g, [[s * .07, -1.02], [s * .47, -1.02], [s * .47, -1.60], [s * .07, -1.60]], '#0b0b0b'); line(g, [[s * .05, -.98], [s * .52, -.98], [s * .54, -1.66], [s * .05, -1.66], [s * .05, -.98]], .005, '#181818'); }
      line(g, [[-.56, -1.70], [.56, -1.70], [.54, -1.98], [-.54, -1.98], [-.56, -1.70]], .005, '#181818'); },
    front: g => { fillP(g, [[-.80, .285], [.80, .285], [.775, .415], [-.775, .415]], '#080808'); fillP(g, [[-2, 0], [2, 0], [2, .205], [-2, .205]], '#0b0b0b'); },
    rear: g => { fillP(g, [[-2, 0], [2, 0], [2, .415], [-2, .415]], '#0a0a0a'); }});
  for (const P of [DOOR, QTR]) T.onSide(P, .006, M.black, .002, true); T.onTop(SCR, .008, M.black, .002, true);
  trimArch(K, T, arch, sill, zf, .385, .385, .006, pm); trimArch(K, T, arch, sill, zr, .375, .455, .006, pm);
  for (const sd of [1, -1]) {
    // the shoulder scoops: a raised box behind the quarter window with a black mouth facing forward
    const x0 = sd * .46, x1 = sd * .755, y = (z, x) => T.topY(z, Math.abs(x)) - .012, zA = -.70, zB = -1.40, A = [x0, y(zA, x0), zA], B = [x1, y(zA, x1), zA - .05], At = [x0 * 1.02, A[1] + .055, zA + .015], Bt = [x1 * .985, B[1] + .125, zA - .02], C = [x0, y(zB, x0), zB], D = [x1, y(zB, x1), zB];
    slab([At, Bt, D, C], pm, K); slab([B, D, Bt], pm, K); slab([A, At, C], pm, K); slab([A, B, Bt, At], blk, K); tube([A, At, Bt, B], .007, pm, {bend: .004});
    // engine-cover slats, nose lamps, tail lamps, mirrors
    for (let i = 0; i < 8; i++) { const z = -1.055 - i * .070, b = box(.375, .009, .052, pm, sd * .27, T.topY(z, .27) + .010, z, .003); b.rotation.x = -.34; }
    const fx = (x, yy, o = .006) => T.front(x, yy) + o; box(.205, .078, .022, M.lens, sd * .565, .350, fx(.565, .35), .006); box(.115, .078, .022, M.amber, sd * .735, .350, fx(.735, .35) - .002, .006);
    const zb = T.back(.6, .63); const tl = [[.36, .545], [.815, .545], [.775, .70], [.42, .70]].map(([x, q]) => [sd * x, q]); T.onNose(tl, blk, T.back, .004); box(.13, .105, .022, M.red, sd * .70, .622, zb - .010, .006); box(.10, .105, .022, M.amber, sd * .580, .622, zb - .010, .006); box(.085, .105, .022, M.lens, sd * .482, .622, zb - .010, .006);
    for (const x of [.10, .20]) { cyl(.036, .036, .16, M.chrome, sd * x, .315, -2.02, 'z', 24); cyl(.029, .029, .164, M.dark, sd * x, .315, -2.022, 'z', 24); }
    tube([[sd * .83, .765, .80], [sd * .93, .80, .79]], .010, M.black); box(.12, .075, .06, M.black, sd * .965, .815, .775, .018); box(.05, .016, .012, M.black, sd * (T.sideX(-.32, .735) + .004), .735, -.32, .004);
  }
  for (let i = 0; i < 4; i++) tube([-.44, 0, .44].map(x => [x, .305 + i * .030, T.front(x, .305 + i * .03) + .006]), .0032, M.iron);
  box(1.10, .10, .30, M.dark, 0, .27, -1.86, .02); box(.44, .105, .010, phys({color: 0xd9d9d2, roughness: .5}), 0, .50, T.back(0, .5) - .008, .003);
  K.label(.34, .055, (g, w, h) => { g.fillStyle = '#dcdcd6'; g.font = 'italic 700 ' + h * .8 + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Countach', w / 2, h * .55); }, .50 * -1, .745, T.back(.5, .745) - .006, {ry: PI, rx: 0});
  tube([[-.30, T.topY(1.0, .3) + .018, 1.0], [.02, T.topY(.80, .02) + .022, .80], [.10, T.topY(.56, .1) + .02, .56]], .006, M.black);
  const st = cabin(M, K, {z: -.12, y: .20, hide: 0x7a5a34, x: .36, w: 1.30, dy: .66, dz: .80, wheelR: .18, tilt: .5, seatH: .50});
  const al = phys({color: 0xc6c8c8, metalness: .85, roughness: .3}), W = mount(K, () => wheel(M, K, {R: Rf, w: .205, rim: .186, kind: 'dial', m: al}), {R: Rf, zf, zr, tf: 1.50, tr: 1.56, makeR: () => wheel(M, K, {R: Rf, w: .235, rim: .186, kind: 'dial', m: al})});
  return fin(K, W, st, {cockpit: {eye: [.36, .885, -.12], look: [.36, .76, 3], fov: 72}, name: 'Lamborghini Countach LP400', sub: '1974 · rebuilt from published dimensions', length: 4.14, height: 1.07, centre: .52});
}

const BB = {rosso: 0xa80f12, argento: 0xb2b6b9, azzurro: 0x8fb3cc};
export function boxer512(M, {paint = 'rosso'} = {}) {
  const K = makeKit(M), {box, cyl, tube, torus, add} = K, pm = paintM(BB[paint] ?? BB.rosso, {metalness: paint === 'rosso' ? .08 : .5, roughness: .25}); pm.side = THREE.DoubleSide;
  const zf = 1.25, zr = -1.25, R = .343, BLK = '#111112', hx = '#' + pm.color.getHexString();
  const arch = z => Math.max(opening(z, zf, .29, .405, .395, .395, 2.15), opening(z, zr, .29, .412, .405, .405, 2.15));
  const sill = cv([2.28, .27], [2.1, .20], [1.8, .155], [1.2, .14], [-1.2, .14], [-1.75, .19], [-2.12, .30]);
  const SCR = rounded([[-.70, .93, .05], [.70, .93, .05], [.525, .13, .05], [-.525, .13, .05]], .05), DOOR = rounded([[.66, .80], [.06, 1.055], [-.375, 1.070], [-.39, .815]], .02), QTR = rounded([[-.43, .818], [-.415, 1.066], [-.60, 1.045], [-.80, .93], [-.80, .845]], .03);
  const T = body(M, K, {zf, zr, R, nose: 2.28, tail: -2.12, archR: .395, archFn: arch, flat: .18, soft: .012, bulgeF: .030, bulgeR: .014, tuck: .06, step: .02, paint: pm, artColour: 1, high: 1.35, half: 1.05, glass: tint(M, 0x39464b, .46), wellX: .59,
    W: cv([2.28, .74], [2.15, .82], [1.8, .885], [1.25, .910], [.4, .885], [-.4, .885], [-1.25, .915], [-1.8, .90], [-2.12, .855]), sill, Yw: cv([2.28, .40], [1.8, .47], [1.25, .505], [-1.25, .52], [-2.12, .50]),
    yF: cv([2.28, .455], [2.0, .545], [1.65, .655], [1.25, .735], [.85, .745], [.4, .750], [-.3, .772], [-.8, .825], [-1.25, .868], [-1.7, .855], [-2.12, .800]), xF: cv([2.28, .66], [1.8, .79], [1.25, .815], [.4, .80], [-.4, .80], [-1.25, .815], [-2.12, .77]),
    yC: cv([2.28, .470], [2.0, .565], [1.6, .675], [1.2, .755], [.96, .800], [.6, .930], [.25, 1.055], [.05, 1.100], [-.25, 1.120], [-.55, 1.108], [-.95, 1.030], [-1.4, .945], [-1.8, .872], [-2.12, .815]),
    dip: cv([2.28, 0], [-.50, 0], [-.60, .012], [-.74, .150], [-.95, .135], [-1.4, .070], [-1.8, .018], [-2.0, 0], [-2.12, 0]),
    xg: cv([.96, .775], [.2, .765], [-.6, .755], [-1.2, .73], [-2.0, .68]), xr: cv([.96, .70], [.15, .555], [-.5, .545], [-1.2, .575], [-2.0, .62]), sideWin: [DOOR, QTR], topWin: [SCR],
    flank: g => { g.fillStyle = hx; g.fillRect(-3, 0, 6, 2); fillP(g, [[3, 0], [3, .470], [1.25, .505], [-1.25, .512], [-3, .490], [-3, 0]], BLK); line(g, [[2.3, .462], [1.25, .507], [-1.25, .514], [-2.2, .492]], .010, '#050505'); line(g, [[.72, .76], [.78, .50], [.70, .20], [-.34, .20], [-.46, .42], [-.40, .80]], .006, '#050505'); fillP(g, [[-.42, .355], [-.76, .415], [-.80, .355], [-.76, .295]], '#000'); for (let i = 0; i < 4; i++) line(g, [[-.98 - i * .06, .905], [-1.03 - i * .06, .862]], .012, '#0a0a0a'); },
    top: g => { g.fillStyle = hx; g.fillRect(-2, -3, 4, 6); for (const s of [-1, 1]) line(g, rounded([[s * .34, 1.60], [s * .70, 1.58], [s * .66, 1.95], [s * .34, 1.98]], .03).concat([[s * .34, 1.64]]), .006, '#3a0506'); line(g, [[-.72, 1.02], [.72, 1.02]], .02, '#090909'); line(g, [[-.76, 1.03], [-.70, 2.18]], .005, '#3a0506'); line(g, [[.76, 1.03], [.70, 2.18]], .005, '#3a0506'); fillP(g, [[-.20, 1.16], [.20, 1.16], [.20, 1.30], [-.20, 1.30]], '#0c0c0c');
      fillP(g, [[-.50, -.60], [.50, -.60], [.50, -.76], [-.50, -.76]], '#07090a'); fillP(g, [[-.47, -.80], [.47, -.80], [.52, -1.80], [-.52, -1.80]], '#0d0d0e'); },
    front: g => { g.fillStyle = BLK; g.fillRect(-2, 0, 4, 2); fillP(g, [[-2, .428], [2, .428], [2, 2], [-2, 2]], hx); }, rear: g => { g.fillStyle = hx; g.fillRect(-2, 0, 4, 2); fillP(g, [[-2, 0], [2, 0], [2, .490], [-2, .490]], BLK); fillP(g, rounded([[-.80, .535], [.80, .535], [.77, .735], [-.77, .735]], .02), '#0a0a0b'); }});
  for (const P of [DOOR, QTR]) T.onSide(P, .007, M.black, .002, true); T.onTop(SCR, .009, M.black, .002, true);
  trimArch(K, T, arch, sill, zf, .395, .395, .006, M.black); trimArch(K, T, arch, sill, zr, .405, .405, .006, M.black);
  for (let i = 0; i < 9; i++) { const z = -.87 - i * .105, w = .92 + i * .012; box(w, .012, .080, M.black, 0, T.topY(z, .1) + .020, z, .004).rotation.x = -.22; }
  // full-width grille with the driving lamps behind it, amber corners, chin
  { const y0 = .275, y1 = .405; for (let i = 0; i < 9; i++) { const y = y0 + (y1 - y0) * i / 8; tube([-.62, -.3, 0, .3, .62].map(x => [x, y, T.front(x, y) + .007]), .0036, M.alloy); } for (let i = -9; i <= 9; i++) { const x = i * .066; tube([y0, (y0 + y1) / 2, y1].map(y => [x, y, T.front(x, y) + .006]), .0022, M.alloy); }
    tube([-.72, -.4, 0, .4, .72].map(x => [x, .438, T.front(x, .438) + .004]), .008, M.black); box(1.44, .018, .16, M.black, 0, .215, 2.16, .008); add(new THREE.PlaneGeometry(.055, .035), phys({color: 0xe3b81c, roughness: .4}), 0, .452, T.front(0, .452) + .012); }
  for (const sd of [1, -1]) {
    cyl(.052, .052, .02, M.lens, sd * .46, .340, T.front(.46, .34) + .012, 'z', 28); torus(.053, .005, M.chrome, sd * .46, .340, T.front(.46, .34) + .022, 'z'); box(.12, .060, .03, M.amber, sd * .690, .395, T.front(.69, .395) - .004, .008);
    for (const x of [.42, .625]) { const zb = T.back(x, .635) - .012; cyl(.082, .082, .03, M.red, sd * x, .635, zb, 'z', 40); torus(.083, .006, M.black, sd * x, .635, zb - .016, 'z'); cyl(.028, .028, .034, x < .5 ? M.lens : M.amber, sd * x, .635, zb - .001, 'z', 24); }
    for (const x of [.30, .40]) { cyl(.034, .034, .16, M.chrome, sd * x, .275, -2.06, 'z', 24); cyl(.027, .027, .164, M.dark, sd * x, .275, -2.062, 'z', 24); }
    tube([[sd * .80, .785, .62], [sd * .885, .83, .60]], .009, M.black); box(.10, .075, .10, pm, sd * .915, .845, .59, .03); box(.045, .015, .012, M.chrome, sd * (T.sideX(-.24, .70) + .004), .70, -.24, .004);
  }
  box(1.52, .10, .10, M.black, 0, .425, T.back(0, .425) - .030, .03); box(.44, .105, .010, phys({color: 0xd9d9d2, roughness: .5}), 0, .62, T.back(0, .62) - .010, .003);
  for (const x of [-.36, .08]) tube([[x, T.topY(.97, x) + .018, .97], [x + .36, T.topY(.80, x + .36) + .02, .80]], .006, M.black);
  const st = cabin(M, K, {z: -.16, y: .22, hide: 0x8a1c18, x: .36, w: 1.28, dy: .70, dz: .78, wheelR: .185, tilt: .48, seatH: .52});
  const al = phys({color: 0xc2c4c5, metalness: .85, roughness: .3}), W = mount(K, () => wheel(M, K, {R, w: .215, rim: .200, kind: 'star', m: al}), {R, zf, zr, tf: 1.50, tr: 1.52, makeR: () => wheel(M, K, {R, w: .235, rim: .200, kind: 'star', m: al})});
  return fin(K, W, st, {cockpit: {eye: [.36, .96, -.14], look: [.36, .80, 3], fov: 71}, name: 'Ferrari 512 BB', sub: '1976 · rebuilt from published dimensions', length: 4.40, height: 1.12, centre: .55});
}

const BR = {verde: 0x6f8636, oro: 0xa88a3a, rosso: 0xa5170f};
/** Lamborghini Bravo (Bertone, 1974): one arc from nose to tail, from the owner's three-view picture and the published 3.73 m length and 2.25 m wheelbase. */
export function bravo(M, {paint = 'verde'} = {}) {
  const K = makeKit(M), {box, cyl, tube, add} = K, pm = paintM(BR[paint] ?? BR.verde, {metalness: .42, roughness: .28}); pm.side = THREE.DoubleSide; const zf = 1.125, zr = -1.125, R = .300, blk = phys({color: 0x0b0b0c, roughness: .5, side: THREE.DoubleSide});
  const arch = z => Math.max(opening(z, zf, .25, .375, .365, .365, 2.35), opening(z, zr, .25, .385, .375, .405, 2.7)), sill = crisp(.05, [1.92, .245], [1.75, .185], [1.4, .16], [-1.4, .16], [-1.65, .21], [-1.81, .33]);
  const SCR = rounded([[-.735, .90], [.735, .90], [.56, .075], [-.56, .075]], .03), DOOR = rounded([[.70, .735], [.03, .985], [-.30, .985], [-.40, .765]], .02), QTR = rounded([[-.455, .770], [-.365, .980], [-.56, .955], [-1.02, .835], [-1.00, .795]], .015);
  const T = body(M, K, {zf, zr, R, nose: 1.92, tail: -1.81, archR: .37, archFn: arch, flat: .62, bulgeF: .014, bulgeR: .010, tuck: .05, step: .02, paint: pm, high: 1.25, half: 1.05, glass: tint(M, 0x161c1d, .72), wellX: .60,
    W: crisp(.12, [1.92, .815], [1.7, .880], [1.125, .920], [0, .900], [-1.125, .935], [-1.81, .885]), sill, Yw: crisp(.08, [1.92, .400], [1.4, .470], [.6, .530], [-1.125, .590], [-1.81, .610]),
    yF: crisp(.12, [1.92, .440], [1.5, .575], [1.125, .668], [.75, .705], [0, .735], [-.8, .800], [-1.125, .825], [-1.81, .800]), xF: crisp(.1, [1.92, .755], [1.4, .825], [.8, .815], [-.4, .800], [-1.125, .835], [-1.81, .805]),
    yC: crisp(.07, [1.92, .452], [1.35, .625], [.92, .755], [.50, .900], [.07, 1.015], [-.12, 1.030], [-.38, 1.015], [-.95, .935], [-1.45, .860], [-1.81, .812]), xg: crisp(.08, [.92, .785], [.1, .770], [-.6, .765], [-1.3, .75], [-1.81, .70]), xr: crisp(.08, [.92, .735], [.07, .570], [-.38, .565], [-1.2, .62], [-1.81, .66]),
    sideWin: [DOOR, QTR], topWin: [SCR],
    flank: g => { line(g, [[2.0, .415], [1.45, .478], [.6, .540], [-1.125, .600], [-1.9, .620]], .020, '#0c0c0c'); line(g, [[.80, .705], [.74, .21], [-.20, .21], [-.44, .76]], .006, '#141a0a'); fillP(g, [[.74, .15], [.74, .190], [-.74, .190], [-.74, .15]], '#0c0c0c'); },
    top: g => { for (const s of [-1, 1]) line(g, [[s * .36, 1.20], [s * .72, 1.18], [s * .69, 1.55], [s * .36, 1.58], [s * .36, 1.20]], .006, '#141a0a'); line(g, [[-.79, .94], [.79, .94]], .012, '#0c0c0c'); line(g, [[-.60, -.42], [.60, -.42], [.68, -1.70], [-.68, -1.70], [-.60, -.42]], .006, '#141a0a'); },
    front: g => { fillP(g, [[-.80, .285], [.80, .285], [.785, .395], [-.785, .395]], '#0a0a0a'); fillP(g, [[-2, 0], [2, 0], [2, .200], [-2, .200]], '#0b0b0b'); }, rear: g => { fillP(g, [[-2, 0], [2, 0], [2, .400], [-2, .400]], '#0b0b0b'); fillP(g, [[-.84, .560], [.84, .560], [.82, .715], [-.82, .715]], '#0a0a0a'); }});
  for (const P of [DOOR, QTR]) T.onSide(P, .006, M.black, .002, true); T.onTop(SCR, .008, M.black, .002, true); trimArch(K, T, arch, sill, zf, .365, .365, .009, blk); trimArch(K, T, arch, sill, zr, .375, .405, .009, blk);
  const slats = (z0, z1, n, w0, w1, tilt) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), z = z0 + (z1 - z0) * u, w = w0 + (w1 - w0) * u; box(w, .004, .040, blk, 0, T.topY(z, .15) + .003, z - .030, .001).rotation.x = tilt; box(w, .010, .052, pm, 0, T.topY(z, .15) + .014, z, .004).rotation.x = tilt; } };
  slats(1.56, 1.14, 7, .56, .60, .30); slats(-.50, -1.60, 13, 1.12, 1.30, -.24);
  for (const sd of [1, -1]) { const fx = (x, y) => T.front(x, y); box(.23, .070, .024, M.lens, sd * .575, .340, fx(.575, .34) + .004, .006); box(.075, .070, .024, M.amber, sd * .742, .340, fx(.742, .34) - .002, .006);
    const zb = T.back(.6, .63) - .010; box(.30, .095, .022, M.red, sd * .60, .638, zb, .006); box(.085, .095, .022, M.amber, sd * .800, .638, zb + .004, .006); cyl(.034, .034, .14, M.chrome, sd * .12, .300, -1.80, 'z', 24); cyl(.027, .027, .144, M.dark, sd * .12, .300, -1.802, 'z', 24);
    tube([[sd * .83, .745, .70], [sd * .92, .775, .69]], .009, M.black); box(.11, .068, .055, M.black, sd * .955, .790, .68, .018); box(.055, .015, .012, M.black, sd * (T.sideX(-.24, .70) + .004), .70, -.24, .004); }
  box(.44, .10, .010, phys({color: 0xd9d9d2, roughness: .5}), 0, .480, T.back(0, .48) - .008, .003); tube([[-.34, T.topY(.92, .34) + .016, .92], [.02, T.topY(.74, .02) + .02, .74], [.16, T.topY(.50, .16) + .02, .50]], .006, M.black);
  const st = cabin(M, K, {z: -.10, y: .19, hide: 0x6f5a3a, x: .35, w: 1.28, dy: .63, dz: .74, wheelR: .175, tilt: .5, seatH: .48}), al = phys({color: 0xbfc2c2, metalness: .85, roughness: .32});
  const W = mount(K, () => wheel(M, K, {R, w: .205, rim: .185, kind: 'dial', m: al}), {R, zf, zr, tf: 1.48, tr: 1.52, makeR: () => wheel(M, K, {R, w: .240, rim: .185, kind: 'dial', m: al})});
  return fin(K, W, st, {cockpit: {eye: [.35, .825, -.10], look: [.35, .74, 3], fov: 72}, name: 'Lamborghini Bravo', sub: '1974 · rebuilt from the three-view picture', length: 3.73, height: 1.03, centre: .5});
}

const XK = {brg: 0x0f3a24, blue: 0x1d3f78, silver: 0xaab0b3, red: 0x8e1412, black: 0x0d0e10};
/** Jaguar XKSS (1957): the D-type made road-legal. 3.91 m long, 1.66 m wide, 2.30 m wheelbase. */
export function jaguarXKSS(M, {paint = 'brg'} = {}) {
  const K = makeKit(M), {box, cyl, torus, tube, add} = K, chr = M.chrome, pm = paintM(XK[paint] ?? XK.brg, {metalness: .22, roughness: .24}); pm.side = THREE.DoubleSide; const zf = 1.20, zr = -1.10, R = .335, tan = phys({color: 0xa5683a, roughness: .62, clearcoat: .15});
  const arch = z => Math.max(opening(z, zf, .28, .420, .390, .390, 2.05), opening(z, zr, .28, .405, .395, .395, 2.05)), sill = cv([2.02, .32], [1.85, .235], [1.55, .185], [.6, .165], [-.7, .165], [-1.45, .215], [-1.89, .36]);
  const HOLE = rounded([[-.545, .335], [.545, .335], [.585, -.10], [.520, -.565], [-.520, -.565], [-.585, -.10]], .09);
  const T = body(M, K, {zf, zr, R, nose: 2.02, tail: -1.89, archR: .39, archFn: arch, bulgeF: .085, bulgeR: .075, tuck: .13, soft: .02, step: .02, paint: pm, high: 1.2, half: .95, wellX: .52,
    W: cv([2.02, .40], [1.92, .545], [1.70, .690], [1.20, .800], [.6, .775], [0, .768], [-.6, .790], [-1.10, .822], [-1.5, .740], [-1.76, .590], [-1.89, .42]), sill, Yw: cv([2.02, .420], [1.5, .460], [0, .470], [-1.1, .500], [-1.89, .470]),
    yF: cv([2.02, .500], [1.90, .590], [1.70, .700], [1.45, .785], [1.20, .815], [.85, .790], [.45, .740], [.05, .720], [-.40, .740], [-.80, .800], [-1.10, .835], [-1.45, .785], [-1.72, .660], [-1.89, .540]), xF: cv([2.02, .270], [1.85, .405], [1.55, .530], [1.20, .600], [.5, .630], [-.4, .640], [-1.10, .605], [-1.6, .480], [-1.89, .30]),
    yC: cv([2.02, .505], [1.90, .575], [1.70, .655], [1.40, .735], [1.0, .795], [.55, .825], [.30, .815], [-.2, .790], [-.62, .800], [-1.10, .795], [-1.5, .715], [-1.75, .620], [-1.89, .550]), valley: cv([2.02, 0], [1.75, .022], [1.3, .048], [.8, .022], [.4, 0], [-.7, 0], [-1.1, .022], [-1.6, .008], [-1.89, 0]),
    holes: [HOLE], flank: g => { line(g, [[.62, .80], [.60, .28]], .005, '#06170e'); line(g, [[.28, .74], [.24, .36], [.18, .31], [-.30, .31], [-.40, .40], [-.44, .76]], .006, '#06170e'); for (let i = 0; i < 7; i++) line(g, [[.80 - i * .030, .560], [.785 - i * .030, .445]], .008, '#050b08'); },
    top: g => { line(g, rounded([[-.66, .60], [.66, .60], [.50, 1.60], [.24, 1.90], [-.24, 1.90], [-.50, 1.60]], .1).concat([[-.66, .66]]), .005, '#06170e'); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) line(g, [[s * .20, 1.28 - i * .055], [s * .36, 1.28 - i * .055]], .010, '#050b08'); line(g, rounded([[-.42, -1.02], [.42, -1.02], [.32, -1.62], [-.32, -1.62]], .08).concat([[-.42, -1.06]]), .005, '#06170e'); }});
  T.onTop(HOLE, .013, tan, .004, true); trimArch(K, T, arch, sill, zf, .390, .390, .006, pm); trimArch(K, T, arch, sill, zr, .395, .395, .006, pm);
  // the small low mouth, faired headlamps in the wing fronts, slim bumpers
  const mouth = ell(0, .420, .235, .078, 48); T.onNose(mouth, M.dark, T.front, .006); T.onFace(mouth, .008, chr); cyl(.030, .030, .008, chr, 0, .548, T.front(0, .548) + .004, 'z', 24);
  for (const sd of [1, -1]) { const x = .492, y = .622, z = T.front(x, y) - .012, g = new THREE.Group(); g.position.set(sd * x, y, z); g.rotation.set(-.50, sd * .46, 0); K.root.add(g); add(new THREE.SphereGeometry(.100, 32, 16).scale(1, 1.05, .34), M.dark, 0, 0, .004, g); add(new THREE.SphereGeometry(.078, 28, 14).scale(1, 1, .42), M.lens, 0, 0, .018, g); torus(.100, .007, chr, 0, 0, .012, 'z', g).scale.y = 1.05; const gl = M.glass.clone(); gl.opacity = .22; const c = add(new THREE.SphereGeometry(.102, 32, 16).scale(1, 1.05, .58), gl, 0, 0, .010, g); c.castShadow = false; c.renderOrder = 3;
    cyl(.027, .027, .02, M.lens, sd * .395, .420, T.front(.395, .42) + .006, 'z', 20); torus(.028, .004, chr, sd * .395, .420, T.front(.395, .42) + .016, 'z');
    tube([[sd * .30, .300, T.front(.30, .33) + .035], [sd * .48, .305, T.front(.48, .36) + .040], [sd * .66, .320, 1.72]], .017, chr, {bend: .05}); tube([[sd * .22, .400, T.back(.22, .42) - .030], [sd * .42, .405, T.back(.42, .44) - .032], [sd * .60, .420, -1.70]], .016, chr, {bend: .05}); for (const [x2, z2] of [[.46, 1]]) cyl(.010, .010, .08, chr, sd * x2, .305, T.front(x2, .36) + .01, 'z', 10);
    const zb = T.back(.42, .56); add(new THREE.SphereGeometry(.036, 20, 12).scale(1, 1.25, .7), M.red, sd * .42, .560, zb - .010); torus(.037, .005, chr, sd * .42, .560, zb - .002, 'z').scale.y = 1.25;
    tube([[sd * .700, .800, .30], [sd * .742, .860, .29]], .005, chr); add(new THREE.SphereGeometry(.042, 20, 12).scale(1, .85, .5), chr, sd * .748, .888, .285);
    box(.03, .34, .95, tan, sd * .605, .54, -.12, .012); }
  // the wrap-round screen in its chrome frame
  { const N = 26, P = [], I = [], hi = [], lo = []; for (let i = 0; i <= N; i++) { const a = (i / N * 2 - 1), x = a * .600, z = .455 - .30 * Math.abs(a) ** 2.6, h = .235 - .060 * Math.abs(a) ** 4, y0 = T.topY(z, Math.min(.60, Math.abs(x))) - .004, l = [x, y0, z], t = [x * .965, y0 + h, z - .150]; lo.push(l); hi.push(t); P.push(...l, ...t); if (i < N) { const q = i * 2; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const gm = M.glass.clone(); gm.opacity = .16; gm.side = THREE.DoubleSide; const w = add(g, gm); w.castShadow = false; w.renderOrder = 3; for (const l of [lo, hi, [lo[0], hi[0]], [lo[N], hi[N]]]) tube(l, .0065, chr, {bend: .03}); }
  // the side exhaust in its pierced shield, bonnet straps, luggage rack and folded hood
  { const x = .755, y = .235; tube([[x - .04, y + .03, .72], [x, y, .56], [x + .005, y, -.62], [x - .02, y - .01, -.70]], .038, chr); for (let i = 0; i < 17; i++) box(.006, .030, .034, M.dark, x + .040, y, .48 - i * .064, .002); }
  for (const z of [1.02]) for (const sd of [1, -1]) { const p = [.50, .60, .69].map(x => [sd * x, T.topY(z, x) + .005, z]); tube(p, .011, M.black); box(.030, .014, .038, chr, sd * .60, T.topY(z, .60) + .013, z, .004); }
  for (let i = 0; i < 7; i++) { const x = -.30 + i * .10; tube([[x, T.topY(-1.02, Math.abs(x)) + .055, -1.02], [x, T.topY(-1.25, Math.abs(x)) + .060, -1.25], [x, T.topY(-1.52, Math.abs(x)) + .055, -1.52]], .0055, chr); } for (const z of [-1.02, -1.52]) tube([-.32, 0, .32].map(x => [x, T.topY(z, 0) + .052, z]), .007, chr); for (const x of [-.30, .30]) for (const z of [-1.04, -1.50]) cyl(.005, .005, .06, chr, x, T.topY(z, .3) + .028, z, 'y', 8);
  tube([[-.50, .815, -.60], [-.36, .845, -.70], [0, .855, -.73], [.36, .845, -.70], [.50, .815, -.60]], .048, M.black, {bend: .1}); box(.26, .11, .010, M.black, 0, .47, T.back(0, .47) - .012, .004); add(new THREE.CylinderGeometry(.032, .032, .012, 24), chr, 0, T.topY(-.90, 0) + .006, -.90); for (const x of [-.24, .16]) tube([[x, T.topY(.46, x) + .010, .46], [x + .16, T.topY(.40, x + .16) + .085, .36]], .004, chr);
  const st = cabin(M, K, {z: -.24, y: .25, hide: 0xa5683a, dash: tan, x: .30, w: 1.10, dy: .690, dz: .55, wheelR: .19, tilt: .34, seatH: .44, rim: phys({color: 0x5a3216, roughness: .4, clearcoat: 1})}), al = phys({color: 0xc6c9ca, metalness: .85, roughness: .28});
  const W = mount(K, () => wheel(M, K, {R, w: .165, rim: .215, kind: 'holes', m: al, cap: chr}), {R, zf, zr, tf: 1.27, tr: 1.27});
  return fin(K, W, st, {cockpit: {eye: [.30, .96, -.22], look: [.30, .86, 3], fov: 70}, name: 'Jaguar XKSS', sub: '1957 · rebuilt from published dimensions', length: 3.91, height: 1.05, centre: .52});
}
