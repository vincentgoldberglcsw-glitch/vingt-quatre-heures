// The studio cars: bodies lofted from outlines traced off the owner's side pictures. z forward, y up, x across, metres, wheels touch y = 0.
// Paint lines, two-tone edges and window openings are drawn as flat artwork and projected square-on, so their edges stay sharp however the body curves.
import * as THREE from 'three';
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {V, V2, PI, phys, makeKit, curve, arc2, loft} from './kit.js';
export {V, V2, PI, phys, curve};
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = t => (t = cl(t, 0, 1), t * t * (3 - 2 * t));
export const cv = (...k) => curve(k), flat = v => () => v;
export const paintM = (color, o = {}) => phys({color, metalness: .25, roughness: .26, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2, ...o});

// flat artwork in metres: a..b across, c..d up
function art(a, b, c, d, px, draw, bg) {
  const k = px / (b - a), cn = document.createElement('canvas'); cn.width = px; cn.height = Math.round((d - c) * k); const g = cn.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, cn.width, cn.height); g.setTransform(k, 0, 0, -k, -a * k, d * k); g.lineJoin = g.lineCap = 'round'; draw(g);
  const t = new THREE.CanvasTexture(cn); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
// closed outline through points; r rounds the corners
export function rounded(P, r = .03, n = 6) {
  const o = []; P.forEach((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], q = p[2] ?? r, u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), s = Math.min(q, lu * .48), t = Math.min(q, lv * .48),
    A = [p[0] + u[0] / lu * s, p[1] + u[1] / lu * s], B = [p[0] + v[0] / lv * t, p[1] + v[1] / lv * t]; for (let k = 0; k <= n; k++) { const e = k / n, w = 1 - e; o.push([w * w * A[0] + 2 * w * e * p[0] + e * e * B[0], w * w * A[1] + 2 * w * e * p[1] + e * e * B[1]]); } }); return o;
}
export const fillP = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); };
export const line = (g, P, w = .006, c = '#0b0b0c') => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };

/* the body. s: zf zr R nose tail W sill Yw yF xF yC xg xr dip valley archR archY, colour, and artwork:
   side windows [outline (z,y)], top windows [outline (x,z)], flank(g,sd), top(g), front(g), rear(g), frontWin, rearWin (x,y) */
export function body(M, K, s) {
  const {add} = K, AR = s.archR, AY = s.archY ?? s.R, wells = s.wells ?? [s.zf, s.zr];
  const arch = s.archFn || (z => { let y = 0; for (const c of wells) { const d = Math.abs(z - c); if (d < AR) y = Math.max(y, AY + Math.sqrt(AR * AR - d * d)); } return y; });
  const section = z => {
    const w = s.W(z), a = arch(z), bo = Math.max(s.sill(z), a), yF = Math.max(s.yF(z), bo + .03), yw = cl(s.Yw(z), bo + .012, yF - .015), xF = Math.min(s.xF(z), w - .012), top = s.yC(z), dip = s.dip ? s.dip(z) : 0, val = s.valley ? s.valley(z) : 0,
      g = s.xg ? sm((top - yF - .05) / .26) : 0, hp = x => { const u = Math.min(1, x / xF); return top - dip * (1 - g) + (yF - top + dip * (1 - g)) * u ** 2.4 - val * 4 * u * u * (1 - u * u); }, xg = s.xg ? Math.min(s.xg(z), xF - .008) : 0, xr = s.xr ? s.xr(z) : 0,
      P = (f, x, y) => [mix(xF * f, x, g), mix(hp(xF * f), y, g)], p1 = [w, yw], p3 = [xF, yF], p4 = P(.84, xg, yF + .018), p5 = P(.56, xr, top - .055), p6 = P(.28, xr * .62, top - .012 - dip), p7 = [0, top - dip],
      m = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], hm = (f, h) => mix(hp(xF * f), h, g);
    return [arc2('low', 7, [w - (s.tuck ?? .05) * (a > s.sill(z) ? .3 : 1), bo], [w, mix(bo, yw, .5)], p1), arc2('up', 14, p1, [mix(w, (p1[0] + p3[0]) / 2, s.flat ?? 0), mix(yF - (s.soft ?? 0), (p1[1] + p3[1]) / 2, s.flat ?? 0)], p3), arc2('deck', 6, p3, [m(p3, p4)[0], hm(.92, m(p3, p4)[1])], p4),
      arc2(g > .35 ? 'side' : 'deck', 16, p4, [m(p4, p5)[0] + .03 * g, hm(.70, m(p4, p5)[1])], p5), arc2('deck', 8, p5, [mix(m(p5, p6)[0], xr * .93, g), hm(.42, top - .004)], p6), arc2('deck', 10, p6, [p6[0] / 2, hm(.14, top - dip)], p7)];
  };
  const zs = [s.nose, s.tail]; for (let z = s.tail; z < s.nose; z += s.step ?? .024) zs.push(z); for (const c of wells) for (let i = 0; i <= 36; i++) zs.push(c - (AR + .004) * Math.cos(i / 36 * PI)); for (const b of s.breaks || []) zs.push(b - .001, b + .001);
  const S = loft({section, yb: s.sill, zs: zs.filter(z => z <= s.nose && z >= s.tail), front: s.bulgeF ?? .05, rear: s.bulgeR ?? .04, wellX: s.wellX ?? s.W(s.zf) - .3, pick: (id, z, y, x) => s.gone?.(id, z, y, x) ? 'gone' : id === 'deck' ? 'top' : 'flank'});
  const pm = s.paint, B = [s.tail - .12, s.nose + .12, 0, s.high ?? 1.6], HX = s.half ?? 1.05, wsd = s.sideWin || [], wtp = s.topWin || [];
  const both = !!s.text, glass = s.glass ?? M.glass;
  // cut one projected piece: paint with the holes knocked out, and glass filling exactly those holes
  const piece = (geo, ua, uv, box, draw, wins, px, m0, holes) => {   // holes: openings with no glass in them (an open cockpit)
    const p = geo.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = (p[ua](i) - box[0]) / (box[1] - box[0]); u[i * 2 + 1] = (p[uv](i) - box[2]) / (box[3] - box[2]); } geo.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    const m = (m0 || pm).clone(); if (draw) m.map = art(...box, px, draw, '#fff'); if (s.artColour && draw) m.color.set(0xffffff);
    const cut = wins.concat(holes || []); if (cut.length) { m.alphaMap = art(...box, px, g => cut.forEach(P => fillP(g, P, '#000')), '#fff'); m.alphaTest = .5; m.alphaMap.colorSpace = THREE.NoColorSpace; }
    add(geo, m);
    if (wins.length) { const q = glass.clone(); q.alphaMap = art(...box, px, g => wins.forEach(P => fillP(g, P, '#fff')), '#000'); q.alphaMap.colorSpace = THREE.NoColorSpace; q.alphaTest = .02; const e = add(geo, q); e.castShadow = false; e.renderOrder = 2; }
  };
  const half = (geo, f) => { const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, P = [], N = []; for (let i = 0; i < p.count; i += 3) if (f((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3)) for (let j = i; j < i + 3; j++) { P.push(p.getX(j), p.getY(j), p.getZ(j)); N.push(n.getX(j), n.getY(j), n.getZ(j)); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; };
  if (both) for (const sd of [1, -1]) piece(half(S.geo.flank, x => x * sd > 0), 'getZ', 'getY', B, g => s.flank(g, sd), wsd, 2048); else piece(S.geo.flank, 'getZ', 'getY', B, s.flank, wsd, 3072);
  piece(S.geo.top, 'getX', 'getZ', [-HX, HX, B[0], B[1]], s.top, wtp, 1536, s.topPaint, s.holes);
  piece(half(S.geo.cap, (x, z) => z > 0), 'getX', 'getY', [-HX, HX, 0, B[3]], s.front, s.frontWin || [], 1024); piece(half(S.geo.cap, (x, z) => z < 0), 'getX', 'getY', [-HX, HX, 0, B[3]], s.rear, s.rearWin || [], 1024);
  add(S.geo.under, M.dark);
  const front = (x, y) => { let z = s.nose; for (; z > 0; z -= .004) if (S.sideX(z, y) >= Math.abs(x) && s.sill(z) <= y && s.yC(z) >= y) break; return z < s.nose - .003 ? z : S.noseZ(x, y); };
  const back = (x, y) => { let z = s.tail; for (; z < 0; z += .004) if (S.sideX(z, y) >= Math.abs(x) && s.sill(z) <= y && s.yC(z) >= y) break; return z > s.tail + .003 ? z : S.tailZ(x, y); };
  const T = {sideX: S.sideX, topY: S.topY, front, back, arch,
    onSide: (zy, r, m, o = .002, closed = false) => { for (const sd of [1, -1]) K.tube(zy.map(([z, y]) => [sd * (S.sideX(z, y) + o), y, z]), r, m, {closed, cap: !closed, bend: .02}); },
    onTop: (xz, r, m, o = .002, closed = false) => K.tube(xz.map(([x, z]) => [x, S.topY(z, x) + o, z]), r, m, {closed, cap: !closed, bend: .02}),
    onFace: (xy, r, m, f = front, o = .003, closed = true) => K.tube(xy.map(([x, y]) => [x, y, f(x, y) + (f === front ? o : -o)]), r, m, {closed, cap: !closed, bend: .02}),
    // a panel laid on the nose or tail: outline (x,y)
    onNose: (P, m, f = front, o = .004) => { const sh = new THREE.Shape(P.map(p => V2(p[0], p[1]))), g = new TessellateModifier(.035, 7).modify(new THREE.ShapeGeometry(sh)), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, f(p.getX(i), p.getY(i)) + (f === front ? o : -o)); g.computeVertexNormals(); return add(g, m); },
    lip: (r = .006, m = pm) => { for (const c of wells) T.onSide(Array.from({length: 33}, (_, i) => { const a = i / 32 * PI, y = AY + (AR + .006) * Math.sin(a), z = c + (AR + .012) * Math.cos(a); return [z, Math.max(y, s.sill(z) + .01)]; }).filter(p => p[1] > AY + .02), r, m, -.001); }};
  return T;
}
/* a wing standing proud of the body, open underneath, with its wheel arch cut out */
export function wing(K, m, {z0, z1, top, out, inn, bot, cz, ar = 0, ay = .35, e = .62, side = [1, -1], n = 120, ns = 34}) {
  for (const sd of side) { const P = [], I = []; for (let i = 0; i <= n; i++) { const z = mix(z0, z1, i / n), t = top(z), b = bot(z), xo = out(z), xi = inn(z), d = Math.abs(z - (cz ?? 99)), ay_ = d < ar ? ay + Math.sqrt(ar * ar - d * d) : 0;
      for (let j = 0; j <= ns; j++) { const a = j / ns * PI, c = Math.cos(a), x = (xo + xi) / 2 + (xo - xi) / 2 * Math.sign(c) * Math.abs(c) ** e, y = b + Math.max(0, t - b) * Math.sin(a) ** e; P.push(sd * x, Math.max(y, Math.min(ay_, t - .004)), z); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < ns; j++) { const a = i * (ns + 1) + j, b = a + ns + 1; sd > 0 === z1 > z0 ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); K.add(g, m); }
}
export const merge = l => mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); return q; }));
export const rodG = (a, b, r0, r1 = r0, sd = 8) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), sd); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };
/* wheels, outer face towards +x */
export function wheel(M, K, {R, w = .2, rim, kind, m = M.alloy, cap = M.chrome, band, hub}) {
  const g = new THREE.Group(), h = w / 2, L = (pts, mm, n = 64) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[1], p[0])), n).rotateZ(-PI / 2), mm, 0, 0, 0, g), s = R - rim, at = (r, a, x) => V(x, r * Math.cos(a), r * Math.sin(a));
  L([[-h * .72, rim - .005], [-h * .9, rim + s * .1], [-h, rim + s * .45], [-h * .93, rim + s * .8], [-h * .74, R - .006], [-h * .4, R], [h * .4, R], [h * .74, R - .006], [h * .93, rim + s * .8], [h, rim + s * .45], [h * .9, rim + s * .1], [h * .72, rim - .005]], M.rubber, 80);
  for (const x of [-.45, -.15, .15, .45]) K.torus(R + .0005, .0022, M.dark, x * h, 0, 0, 'x', g, 72);
  if (band) L([[h * .985 + .003, rim + s * .28], [h + .003, rim + s * .5], [h * .97 + .003, rim + s * .68]], phys({color: band, roughness: .6}));
  const lip = mm => L([[h * .45, rim - .035], [h * .66, rim - .022], [h * .78, rim - .012], [h * .84, rim + .004], [h * .74, rim + .008]], mm), barrel = mm => L([[-h * .8, rim], [h * .5, rim - .03]], mm);
  if (kind === 'wire') { barrel(M.alloy); lip(m); const q = [], N = 24; for (let i = 0; i < N; i++) for (const d of [-1, 1]) { const a = i / N * PI * 2; q.push(rodG(at(rim - .024, a, h * .42), at(.036, a + d * 1.0, h * .78), .0021, .0021, 5), rodG(at(rim - .024, a + .13, -h * .1), at(.046, a + .13 + d * .9, h * .1), .0021, .0021, 5)); } K.add(merge(q), m, 0, 0, 0, g); K.cyl(.05, .042, h * .9, m, h * .42, 0, 0, 'x', 28, g); K.cyl(.03, .036, .03, cap, h * .95, 0, 0, 'x', 24, g); for (let k = 0; k < 2; k++) K.box(.012, .12, .018, cap, h * .98, 0, 0, .005, g); K.cyl(rim * .8, rim * .8, .03, M.iron, -h * .3, 0, 0, 'x', 40, g); }
  else if (kind === 'wood') { L([[-h * .7, rim], [-h * .7, rim - .045], [h * .7, rim - .045], [h * .7, rim]], m); const q = []; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; q.push(rodG(at(.06, a, 0), at(rim - .04, a, 0), .026, .017, 10)); } K.add(merge(q), m, 0, 0, 0, g); K.cyl(.085, .085, .07, m, 0, 0, 0, 'x', 28, g); K.cyl(.05, .062, .13, hub ?? cap, .06, 0, 0, 'x', 20, g); for (let i = 0; i < 12; i++) { const p = at(rim - .022, i / 12 * PI * 2 + .26, h * .7); K.cyl(.007, .007, .02, cap, p.x, p.y, p.z, 'x', 8, g); } }
  else if (kind === 'cap') { barrel(m); lip(m); L([[h * .50, rim - .03], [h * .40, rim * .8], [h * .52, rim * .72], [h * .52, .01]], m); L([[h * .56, rim * .74], [h * .86, rim * .68], [h * 1.0, rim * .5], [h * 1.06, rim * .3], [h * 1.02, rim * .24], [h * 1.14, .001]], cap); }
  else if (kind === 'dial') { barrel(m); lip(m); const S = new THREE.Shape(); S.absarc(0, 0, rim - .026, 0, PI * 2); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + PI / 2, p = new THREE.Path(); p.absarc(Math.cos(a) * rim * .60, Math.sin(a) * rim * .60, rim * .175, 0, PI * 2, true); S.holes.push(p); } K.add(new THREE.ExtrudeGeometry(S, {depth: .022, bevelEnabled: true, bevelSize: .006, bevelThickness: .007, bevelSegments: 3, curveSegments: 28}).rotateY(PI / 2), m, h * .48, 0, 0, g); K.cyl(rim * .9, rim * .9, .01, M.dark, h * .15, 0, 0, 'x', 40, g); K.cyl(rim * .20, rim * .27, .035, m, h * .62, 0, 0, 'x', 32, g); K.cyl(rim * .12, rim * .12, .012, M.black, h * .82, 0, 0, 'x', 24, g); }
  else if (kind === 'holes') { barrel(m); lip(m); const S = new THREE.Shape(); S.absarc(0, 0, rim - .028, 0, PI * 2); const n = 12; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, p = new THREE.Path(); p.absarc(Math.cos(a) * rim * .74, Math.sin(a) * rim * .74, rim * .115, 0, PI * 2, true); S.holes.push(p); } K.add(new THREE.ExtrudeGeometry(S, {depth: .014, bevelEnabled: true, bevelSize: .003, bevelThickness: .004, bevelSegments: 2, curveSegments: 20}).rotateY(PI / 2), m, h * .5, 0, 0, g); K.cyl(rim * .9, rim * .9, .01, M.dark, h * .3, 0, 0, 'x', 40, g); L([[h * .66, rim * .56], [h * .92, rim * .52], [h * 1.02, rim * .36], [h * 1.06, .001]], cap); K.torus(rim * .3, .004, M.alloy, h * 1.04, 0, 0, 'x', g); }
  else { barrel(M.dark); lip(kind === 'fuchs' ? M.alloy : m); K.cyl(rim * .86, rim * .86, .02, M.iron, -h * .1, 0, 0, 'x', 48, g); const n = kind === 'slots' ? 10 : 5, S = new THREE.Shape(); S.absarc(0, 0, rim - .02, 0, PI * 2);
    const hole = (a, d0, d1, r0, r1) => { const p = new THREE.Path(), c = (r, t) => [Math.cos(t) * r, Math.sin(t) * r]; p.moveTo(...c(r0, a - d0)); p.lineTo(...c(r1, a - d1)); p.absarc(0, 0, r1, a - d1, a + d1, false); p.lineTo(...c(r0, a + d0)); p.closePath(); S.holes.push(p); };
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2; if (kind === 'slots') hole(a, .10, .17, rim * .50, rim * .80); else if (kind === 'fuchs') hole(a, .13, .30, rim * .36, rim * .84); else { hole(a, .30, .36, rim * .34, rim * .87); hole(a + PI / 5, .045, .15, rim * .36, rim * .87); } }
    K.add(new THREE.ExtrudeGeometry(S, {depth: .02, bevelEnabled: true, bevelSize: .004, bevelThickness: .006, bevelSegments: 2, curveSegments: 14}).rotateY(PI / 2), m, h * .5, 0, 0, g); K.cyl(rim * .2, rim * .26, .03, kind === 'slots' ? m : kind === 'fuchs' ? M.alloy : M.dark, h * .72, 0, 0, 'x', 28, g); if (kind === 'split') for (const y of [.5]) K.box(.03, .10, .05, M.amber, 0, rim * .72, .0, .01, g); }
  return g;
}
export function mount(K, make, {R, zf, zr, tf, tr = tf, makeR = make, Rr = R}) { const out = [], a = make(), b = makeR(); for (const z of [zf, zr]) for (const sd of [1, -1]) { const g = (z === zf ? a : b).clone(true), n = new THREE.Group(); n.add(g); n.position.set(sd * (z === zf ? tf : tr) / 2, z === zf ? R : Rr, z); if (sd < 0) n.rotation.y = PI; n.userData.wheel = true; K.root.add(n); out.push({node: n, of: z === zf ? a : b, front: z === zf, r: z === zf ? R : Rr}); } return out; }
/* a cabin: floor, seats, dash, wheel. x: driver's side (+ is the car's left) */
export function cabin(M, K, {z, y = .28, hide = 0x7a1512, dash = M.black, x = .36, w = 1.3, dz = .62, dy = .80, rows = [0], bench, seatH = .55, wheelR = .19, rim = M.black, tilt = .42, back = true}) {
  const lea = phys({color: hide, roughness: .62, clearcoat: .15}), dk = phys({color: hide, roughness: .8}); K.box(w, .04, 2.0, M.dark, 0, y - .06, z - .1, .02);
  rows.forEach((o, k) => { for (const sx of bench || k ? [0] : [x, -x]) { const sw = bench || k ? w * .92 : .48; K.box(sw, .15, .50, lea, sx, y + .08, z + o, .06); const b = K.box(sw, seatH, .13, lea, sx, y + .08 + seatH / 2, z + o - .30, .06); b.rotation.x = -.2; for (let i = -3; i <= 3; i++) K.box(sw / 11, seatH * .72, .02, dk, sx + i * sw / 8, y + .10 + seatH / 2, z + o - .222, .008).rotation.x = -.2; } });
  K.box(w, .17, .22, dash, 0, dy, z + dz, .06); for (const [dx, r] of [[-.09, .048], [.09, .048], [.24, .03], [-.24, .03]]) { K.cyl(r, r, .012, M.dark, x + dx, dy + .02, z + dz - .115, 'z', 24); K.torus(r, .005, M.chrome, x + dx, dy + .02, z + dz - .122, 'z'); }
  const st = new THREE.Group(); st.position.set(x, dy + .03, z + dz - .26); st.rotation.x = tilt; K.root.add(st); K.torus(wheelR, .012, rim, 0, 0, 0, 'z', st); for (let i = 0; i < 3; i++) { const a = PI / 2 + i * PI * 2 / 3 + PI; const q = K.box(wheelR, .02, .005, M.alloy, Math.cos(a) * wheelR / 2, Math.sin(a) * wheelR / 2, 0, .002, st); q.rotation.z = a; } K.cyl(.035, .035, .03, M.black, 0, 0, 0, 'z', 20, st); K.tube([[x, dy + .03, z + dz - .24], [x, dy - .1, z + dz + .1]], .018, M.black);
  K.tube([[0, y, z + .30], [.0, y + .26, z + .26]], .007, M.chrome); K.add(new THREE.SphereGeometry(.022, 14, 10), M.black, 0, y + .27, z + .26); if (back) K.box(w, .5, .04, dk, 0, y + .25, z + Math.min(...rows) - .5, .02); return st;
}
export const fin = (K, wheels, steer, o) => ({root: K.root, wheels, steer, road: true, ...o});
