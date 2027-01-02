// The two buggies of the owner's storyboard, on one tube frame: the lightweight Baja buggy (vehicle 02, creased yellow panels on a black cage)
// and the tube-frame sand rail (vehicle 03, its orange frame on show with a few white panels, and paddle tyres behind).
// Built from those drawings, which give no figures: every dimension is provisional, taken from the usual size of a two-seat buggy (116 in wheelbase).
import * as T from 'three';
import {makeKit, phys, tyreParts, dust, DETAIL, curve} from './kit.js';

const ZF = 1.55, ZR = -1.40, RF = .42, RR = .455, HF = .875, HR = .86;

export function build(M, {paint = 'baja'} = {}) {
  const rail = paint === 'rail', full = !DETAIL.low, K = makeKit(M), {root, box, cyl, torus, tube} = K;
  const skin = phys(rail ? {color: 0xe9e8e2, roughness: .36, metalness: .1, clearcoat: .5} : {color: 0xf0b81c, roughness: .32, metalness: .08, clearcoat: .8, clearcoatRoughness: .2});
  const trim = phys(rail ? {color: 0xd9541a, roughness: .35, clearcoat: .6} : {color: 0xd59a10, roughness: .38, clearcoat: .6});
  const frame = phys(rail ? {color: 0xdb5117, metalness: .15, roughness: .34, clearcoat: .7} : {color: 0x191b1d, metalness: .35, roughness: .42, clearcoat: .3});
  const black = phys({color: 0x141516, roughness: .7}), dark = phys({color: 0x090909, roughness: .95}), steel = phys({color: 0x565b5e, metalness: .75, roughness: .38}), alu = phys({color: 0xb9bdbe, metalness: .85, roughness: .34}), shaft = phys({color: 0xdadddd, metalness: 1, roughness: .15}),
    spring = phys({color: rail ? 0xc9cccd : 0x2c2f32, metalness: .6, roughness: .35}), cloth = phys({color: 0x202123, roughness: .95}), belt = phys({color: rail ? 0xc24a18 : 0xb3241a, roughness: .9});
  const strut = (a, b, r, m, seg = 12) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), e = cyl(r, r, d.length(), m, A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2, 'y', seg); e.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return e; };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), both = fn => { for (const s of [-1, 1]) fn(s, (x, y, z) => [s * x, y, z]); };
  // a sheet given by a function of (u, v), smooth inside and hard at its edges
  const sheet = (fn, m, nu = 16, nv = 4, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => {
    if (full) { nu *= 2; nv *= 2; } const P = [], I = [];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) P.push(...fn(u0 + (u1 - u0) * i / nu, v0 + (v1 - v0) * j / nv));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return K.add(g, m); };

  // ---------- the lines of the body, nose to seat back ----------
  const wb = curve([[-.86, .50], [.1, .50], [.62, .45], [1.2, .31], [1.74, .21]]), yb = curve([[-.86, .36], [.62, .36], [1.2, .42], [1.74, .54]]);
  const wm = curve([[-.86, .725], [-.1, .755], [.62, .67], [1.2, .44], [1.74, .275]]), ym = curve([[-.86, .80], [.62, .80], [1.2, .78], [1.74, .71]]);
  const wt = curve([[-.86, .715], [-.1, .735], [.62, .61], [1.2, .385], [1.74, .25]]), yt = curve([[-.86, 1.04], [-.1, 1.02], [.62, 1.10], [1.2, .985], [1.74, .835]]);
  const low = s => (u, v) => { const z = 1.74 - 2.60 * u; return [s * (wb(z) + (wm(z) - wb(z)) * v), yb(z) + (ym(z) - yb(z)) * v, z]; };
  const high = s => (u, v) => { const z = 1.74 - 2.60 * u; return [s * (wm(z) + (wt(z) - wm(z)) * v), ym(z) + (yt(z) - ym(z)) * v, z]; };
  const hood = o => (u, v) => { const z = 1.74 - 1.12 * u, x = v * 2 - 1; return [x * wt(z), yt(z) + .055 * (1 - Math.abs(x) ** 2.4) * (.35 + .65 * u) + o, z]; };
  const U = z => (1.74 - z) / 2.60;
  sheet(hood(0), skin, 14, 12); sheet((u, v) => { const a = hood(-.012)(1, v), d = u * .10; return [a[0], a[1] - d * .8, a[2] - d * .2]; }, black, 1, 12);
  // the nose: a blunt face, a number block, and the bright skid plate sweeping under
  sheet((u, v) => { const x = (v * 2 - 1) * (.275 - .03 * Math.abs(u * 2 - 1)); return [x, .70 + .135 * u, 1.742 + .03 * (1 - (v * 2 - 1) ** 2)]; }, rail ? trim : skin, 3, 8);
  sheet((u, v) => { const x = (v * 2 - 1) * (.262 - .05 * u); return [x, .715 - .33 * u, 1.765 + .02 * (1 - (v * 2 - 1) ** 2) - .44 * u * u]; }, alu, 8, 6);
  box(.27, .085, .03, rail ? alu : skin, 0, .765, 1.775, .012);
  box(.92, .025, 2.05, steel, 0, .365, -.16, .01);
  both((s, p) => {
    if (!rail) { sheet(low(s), skin, 22, 4); sheet(high(s), skin, 22, 4); sheet((u, v) => { const a = high(s)(u, 1); return [a[0] - s * .03 * v, a[1] - .01 * v, a[2]]; }, skin, 22, 1, U(.62), 1);
      // the folded door: a flatter facet raised off the side, with its diagonal crease
      const off = (f, o) => (u, v) => { const a = f(u, v); return [a[0] + s * o, a[1], a[2]]; }, A = U(.12), B = U(-.80);
      sheet((u, v) => { const a = A + (B - A) * (u * (1 - (1 - v) * .0)), t = A + (B - A) * (u + (1 - u) * (1 - v) * .62); return off(low(s), .008 + .034 * v * (1 - Math.abs(u - .5) * .5))(t, .04 + .94 * v); }, trim, 14, 4);
      const L = (z, f, v, o = .006) => off(f, o)(U(z), v); for (const q of [[L(.40, low(s), .0), L(.34, low(s), .9), L(.42, high(s), .98)], [L(-.80, low(s), .04), L(-.80, low(s), 1), L(-.80, high(s), .96)]]) tube(q, .005, dark, {bend: .03}); tube([L(.12, low(s), .98, .010), L(-.45, low(s), .05, .010)], .004, dark); cyl(.026, .026, .012, trim, ...L(.72, high(s), .35, .0), 'x', 14); }
    else { const hp = curve([[-.88, .86], [-.55, .66], [-.15, .48], [.25, .58], [.70, .90], [1.0, .99], [1.5, .99]]);
      sheet((u, v) => { const z = 1.36 - 2.24 * u - .16 * (1 - v) * (1 - u), a = low(s)(U(z), v * hp(z)); return [a[0] + s * .012 * Math.sin(v * Math.PI), a[1], a[2]]; }, skin, 30, 6);
      tube([1.3, 1.0, .7, .45, .25, .05, -.15, -.35, -.55, -.86].map(z => low(s)(U(z), hp(z))), .009, frame, {bend: .05});
      sheet(low(s), dark, 8, 3, 0, U(1.20)); sheet((u, v) => { const z = 1.5 - u * (1.5 - .267 - .333 * v), a = high(s)(U(z), v); return [a[0] - s * .022, a[1], a[2]]; }, dark, 14, 3);
      sheet((u, v) => { const z = .90 - u * .633, a = low(s)(U(z), hp(z) + (1 - hp(z)) * v); return [a[0] - s * .022, a[1], a[2]]; }, dark, 10, 2);
      sheet((u, v) => { const t = U(.50 - 1.26 * u), a = low(s)(t, .05 + .16 * v); return [a[0] + s * .022, a[1], a[2]]; }, trim, 10, 1);                            // orange flash along the sill
      sheet((u, v) => { const w = .95 - .32 * u + .17 * v * (1 - u * .4); return hood(.005)(.12 + .86 * u, s > 0 ? w - .12 : 1.12 - w); }, trim, 10, 2); }
    // shock towers: a hoop either side of the nose
    tube([p(.34, .96, 1.44), p(.44, 1.20, 1.36), p(.50, 1.22, 1.28), p(.46, 1.0, 1.10)], .021, frame, {bend: .07});
  });

  // ---------- the cage ----------
  const r = .023; both((s, p) => {
    tube([p(.60, 1.09, .64), p(.53, 1.735, .14), p(.535, 1.765, -.74), p(.70, 1.05, -.90), p(.50, .37, -.90)], r, frame, {bend: .09});
    tube([p(.20, .55, 1.74), p(.26, .82, 1.74), p(.385, .985, 1.2), p(.612, 1.10, .62), p(.738, 1.025, -.1), p(.715, 1.05, -.90), p(.47, 1.10, -1.72), p(.36, 1.09, -2.10)], r, frame, {bend: .05});
    tube([p(.20, .55, 1.74), p(.31, .415, 1.2), p(.455, .355, .62), p(.505, .355, -.90), p(.40, .46, -1.60), p(.33, .74, -1.98), p(.36, 1.09, -2.10)], r, frame, {bend: .07});
    tube([p(.535, 1.755, -.70), p(.44, 1.36, -1.50), p(.33, 1.29, -1.98), p(.36, 1.09, -2.10)], r, frame, {bend: .09});
    strut(p(.53, 1.74, .08), p(.742, 1.025, -.34), r * .95, frame); strut(p(.535, 1.76, -.60), p(.57, 1.16, -1.22), r * .85, frame); strut(p(.70, 1.05, -.90), p(.44, 1.36, -1.50), r * .85, frame); strut(p(.505, .36, -.90), p(.47, 1.09, -1.66), r * .85, frame);
    if (rail) { strut(p(.612, 1.10, .60), p(.515, .38, -.20), r * .9, frame); strut(p(.742, 1.025, -.34), p(.515, .38, -.20), r * .9, frame); strut(p(.715, 1.045, -.86), p(.515, .38, -.24), r * .9, frame); strut(p(.455, .36, .62), p(.612, 1.10, .60), r * .9, frame); strut(p(.455, .36, .62), p(.385, .985, 1.2), r * .9, frame); strut(p(.742, 1.025, -.34), p(.505, .36, -.86), r * .9, frame); }
    // mirror, nose lamp, bumper leg
    strut(p(.58, 1.24, .53), p(.72, 1.30, .54), .009, frame); { const m = cyl(.062, .062, .035, black, s * .755, 1.315, .54, 'z', 24); cyl(.052, .052, .006, shaft, s * .755, 1.315, .520, 'z', 24); }
    K.lamp(.050, s * .325, .735, 1.765, {bezel: black, rings: 2}); strut(p(.25, .80, 1.74), p(.34, .90, 1.90), .016, frame); strut(p(.24, .60, 1.73), p(.30, .895, 1.89), .014, frame);
  });
  tube([[-.66, .93, 1.64], [-.58, .905, 1.86], [-.3, .90, 1.925], [.3, .90, 1.925], [.58, .905, 1.86], [.66, .93, 1.64]], .025, frame, {bend: .1});
  for (const [x, y, z] of [[.53, 1.735, .14], [.535, 1.765, -.74], [.612, 1.095, .62], [.70, 1.05, -.90], [.44, 1.36, -1.50], [.36, 1.09, -2.10], [.33, .74, -1.98], [.505, .36, -.90]]) strut([-x, y, z], [x, y, z], r, frame);
  strut([-.535, 1.76, -.74], [.70, 1.05, -.90], r * .85, frame); strut([.53, 1.735, .12], [-.53, 1.76, -.70], r * .8, frame);
  // roof: one thin crowned panel with a turned-down peak
  sheet((u, v) => { const x = v * 2 - 1, z = .235 - 1.0 * u, lip = Math.max(0, 1 - u / .10); return [x * (.525 + .015 * u - .012 * lip), 1.772 + .030 * u - .012 * u * u + .022 * (1 - x * x) - .085 * lip * lip, z]; }, skin, 18, 10);
  if (rail) for (const s of [-1, 1]) sheet((u, v) => { const x = s * (.50 - .15 * v * (1 - u)), z = .12 - .82 * u; return [x, 1.772 + .030 * u + .022 * (1 - (x / .53) ** 2) + .006, z]; }, trim, 10, 2);

  // ---------- inside ----------
  box(.98, .03, 1.60, dark, 0, .40, -.10, .006); box(1.02, .62, .03, dark, 0, .70, -.90, .01); box(1.10, .19, .22, black, 0, 1.00, .50, .05); box(.30, .12, .02, dark, .30, 1.035, .385, .02); for (let i = 0; i < 3; i++) { cyl(.030, .030, .012, alu, .21 + i * .09, 1.035, .372, 'z', 16); cyl(.024, .024, .014, dark, .21 + i * .09, 1.035, .370, 'z', 16); } for (let i = 0; i < 5; i++) cyl(.010, .010, .02, belt, -.34 + i * .06, 1.03, .382, 'z', 8);
  const helm = new T.Group(); helm.position.set(.30, 1.055, .24); helm.rotation.x = .34; helm.userData.wheel = true; root.add(helm); torus(.155, .016, cloth, 0, 0, 0, 'z', helm, 40); cyl(.02, .02, .18, steel, 0, 0, .10, 'z', 12, helm); cyl(.045, .045, .02, black, 0, 0, 0, 'z', 18, helm); for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * 2.094, e = box(.02, .12, .008, steel, Math.cos(a) * .08, Math.sin(a) * .08, 0, .003, helm); e.rotation.z = a - Math.PI / 2; }
  for (const x of [-.30, .30]) { box(.42, .13, .48, cloth, x, .60, -.16, .05); const b = box(.42, .70, .11, cloth, x, .96, -.50, .05); b.rotation.x = -.20; const h = box(.27, .24, .11, cloth, x, 1.38, -.60, .05); h.rotation.x = -.12; for (const s of [-1, 1]) { box(.055, .20, .40, cloth, x + s * .20, .68, -.16, .025); const w = box(.06, .36, .15, cloth, x + s * .19, 1.04, -.44, .03); w.rotation.x = -.20; const q = box(.042, .50, .008, belt, x + s * .075, .99, -.435, .003); q.rotation.x = -.20; } cyl(.032, .032, .014, steel, x, .76, -.37, 'z', 14); }
  strut([0, .40, .05], [.02, .78, -.02], .011, shaft); { const e = new T.SphereGeometry(.028, 12, 8); K.add(e, black, .02, .79, -.02); } for (const x of [.20, .30, .40]) box(.055, .09, .015, steel, x, .60, .62, .008);
  // a net across the back of the cabin
  for (let i = 0; i < 9; i++) strut([-.48 + i * .12, 1.70, -.76], [-.56 + i * .14, 1.10, -.89], .0045, cloth, 5); for (let i = 0; i < 5; i++) { const t = i / 4; strut([-.50 - .08 * t, 1.68 - .56 * t, -.765 - .12 * t], [.50 + .08 * t, 1.68 - .56 * t, -.765 - .12 * t], .0045, cloth, 5); }

  // ---------- the engine, hung out behind the seats ----------
  box(.36, .36, .46, steel, 0, .68, -1.22, .04); box(.30, .26, .40, alu, 0, .58, -1.62, .06); for (const s of [-1, 1]) { const b = box(.16, .17, .44, alu, s * .20, .88, -1.22, .025); b.rotation.z = -s * .62; const c = box(.10, .05, .42, rail ? trim : black, s * .265, .97, -1.22, .018); c.rotation.z = -s * .62; for (let i = 0; i < 4; i++) tube([[s * .28, .84, -1.06 - i * .11], [s * .40, .74, -1.10 - i * .11], [s * .40, .68, -1.48], [s * .32, .86, -1.86]], .019, alu, {bend: .07}); cyl(.055, .055, .34, alu, s * .30, .90, -2.02, 'z', 22); cyl(.044, .044, .006, dark, s * .30, .90, -2.193, 'z', 18); }
  box(.26, .09, .36, black, 0, 1.02, -1.22, .03); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) cyl(.026, .032, .12, alu, s * .065, 1.11, -1.08 - i * .095, 'y', 14); cyl(.12, .12, .05, black, 0, .70, -.965, 'z', 24);
  // tail pod: the pointed fairing over the gearbox
  const pod = (s, o = 0) => (u, v) => { const z = -1.52 - .66 * u, w = .36 - .10 * u * u, a = v * Math.PI * .5; return [s * (w * Math.pow(Math.cos(a), .55) + o), 1.115 + (.215 - .115 * u * u) * Math.pow(Math.sin(a), .8) + o * .5, z]; };
  both(s => { sheet(pod(s), skin, 10, 8); sheet((u, v) => { const a = pod(s)(u, 0); return [a[0] * (1 - .28 * v), a[1] - .17 * v * (1 - .55 * u), a[2]]; }, rail ? skin : trim, 10, 2); sheet((u, v) => { const a = pod(s)(1, v); return [a[0] * (1 - u), a[1] - (a[1] - 1.115) * 0, a[2] - .02 * u]; }, rail ? trim : skin, 3, 8); box(.11, .035, .02, M.red, s * .15, 1.145, -2.195, .008); });
  if (rail) both((s, p) => strut(p(.36, 1.12, -1.54), p(.27, 1.12, -2.19), .018, frame));

  // ---------- running gear ----------
  const coil = (a, b, R, turns, m, t0, t1) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), u = new T.Vector3(0, 0, 1).cross(d).normalize(), v = d.clone().normalize().cross(u), N = full ? 130 : 76, q = []; for (let i = 0; i <= N; i++) { const th = i / N * Math.PI * 2 * turns; q.push(A.clone().addScaledVector(d, t0 + (t1 - t0) * i / N).addScaledVector(u, R * Math.cos(th)).addScaledVector(v, R * Math.sin(th))); } K.add(new T.TubeGeometry(new T.CatmullRomCurve3(q), N * 2, .0085, 6), m); };
  both((s, p) => {
    // front: two long wishbones, a coil-over standing up past the nose with its reservoir beside it
    const hub = s * (HF - .135); for (const [x, y, z0, z1, y1, rr] of [[.215, .535, 1.58, 1.20, .35, .021], [.245, .70, 1.72, 1.24, .53, .018]]) { strut([s * x, y, z0], [hub, y1, ZF + .03], rr, rail && rr > .02 ? frame : black); cyl(.034, .034, .07, steel, s * x, y, z0, 'z', 14); cyl(.034, .034, .07, steel, s * (x + .09), rr > .02 ? .425 : y - .02, z1, 'z', 14); strut([s * (x + .09), rr > .02 ? .425 : y - .02, z1], [hub, y1, ZF - .03], rr, rail && rr > .02 ? frame : black); }
    box(.07, .26, .09, steel, hub, RF + .02, ZF, .02); cyl(.11, .11, .016, steel, hub + s * .03, RF, ZF, 'x', 28); strut([s * .22, .56, ZF - .15], [hub, .46, ZF - .12], .012, shaft);
    const a = p(.475, 1.17, 1.32), b = p(.66, .44, 1.50), m = mix(a, b, .5); strut(a, m, .034, alu, 16); strut(m, b, .015, shaft); coil(a, b, .052, 9, spring, .06, .86); cyl(.045, .045, .04, black, ...a, 'x', 14); strut(p(.56, 1.13, 1.33), p(.63, .86, 1.40), .027, shaft, 14);
    // rear: a boxed trailing arm, two tall shocks leaning on the cage, and the drive shaft
    const arm = [[.45, .47, -.80], [.52, .36, -.80], [.70, .36, ZR - .06], [.70, .52, ZR - .04], [.66, .52, ZR + .16]]; K.plate(arm.map(q => p(...q)), .055, rail ? alu : steel, {r: .03, inside: [0, .44, -1.1]}); strut(p(.44, .40, -.84), p(.58, .40, -.78), .035, black);
    for (const [dz, R] of [[0, .036], [.13, .042]]) { const A = p(.63, 1.38, -.96 - dz * .6), B = p(.70, .50, -1.22 - dz * 1.5), Q = mix(A, B, .55); strut(A, Q, R, dz ? alu : black, 16); strut(Q, B, .017, shaft); cyl(.040, .040, .05, black, ...A, 'x', 14); if (!dz) coil(A, B, .054, 10, spring, .05, .90); } strut(p(.70, 1.05, -.90), p(.63, 1.40, -.96), r * .85, frame); strut(p(.44, 1.36, -1.50), p(.63, 1.40, -1.03), r * .85, frame);
    strut(p(.10, .56, -1.62), p(HR - .12, RR, ZR), .022, shaft); cyl(.055, .055, .09, black, s * .17, .55, -1.60, 'x', 16); box(.07, .20, .12, steel, s * (HR - .15), RR, ZR, .02);
  });

  // ---------- wheels: ribbed fronts, blocks or paddles behind, bright steel rims ----------
  const rimOn = (g, R, w) => { const e = w / 2, lathe = (q, m) => { const o = new T.LatheGeometry(q.map(p => new T.Vector2(...p)), full ? 72 : 44); o.rotateZ(-Math.PI / 2); m = m.clone(); m.side = T.DoubleSide; return K.add(o, m, 0, 0, 0, g); };
    // the lathe's axis runs along the axle, outboard positive: lip, deep barrel, drilled face, hub dome; then the plain back
    lathe([[R + .012, e - .004], [R + .010, e + .010], [R - .004, e + .012], [R * .93, e - .006], [R * .875, e - .062], [R * .80, e - .070], [R * .50, e - .050], [R * .42, e - .022], [R * .30, e - .014], [.001, e - .012]], alu);
    lathe([[R + .012, -e + .004], [R + .010, -e - .008], [R * .95, -e - .006], [R * .90, -e + .07], [R * .86, e - .09], [.001, e - .09]], steel);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, h = cyl(R * .082, R * .082, .010, dark, e - .057, R * .655 * Math.cos(a), R * .655 * Math.sin(a), 'x', 16, g); void h; }
    cyl(.034, .038, .05, black, e + .008, 0, 0, 'x', 20, g); for (let i = 0; i < 5; i++) { const a = i * 1.2566; cyl(.009, .009, .016, shaft, e - .008, .062 * Math.cos(a), .062 * Math.sin(a), 'x', 8, g); } };
  const front = new T.Group(), back = new T.Group(); for (const g of [front, back]) { g.userData.wheel = true; root.add(g); }
  { const t = tyreParts([[-.085, .215], [-.118, .245], [-.130, .315], [-.116, .378], [-.075, .402], [0, .410], [.075, .402], [.116, .378], [.130, .315], [.118, .245], [.085, .215]]); K.add(t.carcass, M.rubber, 0, 0, 0, front);
    for (const [x, R, w] of [[0, RF, .030], [-.043, RF - .002, .030], [.043, RF - .002, .030], [-.084, RF - .013, .026], [.084, RF - .013, .026]]) { const g = new T.LatheGeometry([[R - .016, -w / 2], [R - .002, -w / 2 + .003], [R, 0], [R - .002, w / 2 - .003], [R - .016, w / 2]].map(q => new T.Vector2(...q)), full ? 96 : 56); g.rotateZ(-Math.PI / 2); K.add(g, M.rubber, x, 0, 0, front); } rimOn(front, .215, .19); }
  { const H = rail ? .034 : .020, c = RR - H, t = tyreParts([[-.125, .215], [-.168, .245], [-.184, .325], [-.170, c - .042], [-.120, c - .012], [0, c], [.120, c - .012], [.170, c - .042], [.184, .325], [.168, .245], [.125, .215]]), L = [], D = Math.PI * 2; K.add(t.carcass, M.rubber, 0, 0, 0, back);
    if (rail) for (let i = 0; i < 16; i++) { const a = i / 16 * D, w = .075; L.push(t.block([[a + .13, .27], [a + .13 + w, .27], [a + w, .5], [a, .5]], H, {nu: 1, nv: 6, ch: .1}), t.block([[a, .5], [a + w, .5], [a + .13 + w, .73], [a + .13, .73]], H, {nu: 1, nv: 6, ch: .1})); }
    else for (let i = 0; i < 24; i++) { const d = D / 24; for (const [o, s0, s1, w, k] of [[0, .46, .54, .62, 0], [.5, .37, .455, .66, -.14], [.5, .545, .63, .66, .14], [0, .275, .365, .6, .1], [0, .635, .725, .6, -.1]]) { const a = (i + o) * d; L.push(t.block([[a, s0], [a + w * d, s0 + .01], [a + (w + k) * d, s1], [a + k * d, s1 - .01]], H, {nu: 2, nv: 2, ch: .2})); } }
    K.add(t.merge(L), M.rubber, 0, 0, 0, back); rimOn(back, .215, .27); }
  root.remove(front, back); const wheels = [];
  for (const [of, z, h, R] of [[front, ZF, HF, RF], [back, ZR, HR, RR]]) for (const s of [-1, 1]) { const node = of.clone(); if (s < 0) node.rotation.y = Math.PI; node.position.set(s * h, R, z); root.add(node); wheels.push({node, of, front: z === ZF, r: R}); }
  dust(root, M, {low: .18, high: .86, color: 0xb07a50});
  return {root, wheels, steer: helm, name: rail ? 'SAND RAIL' : 'BAJA BUGGY', sub: (rail ? 'Tube frame, paddle tyres' : 'Lightweight desert buggy') + ' · provisional', length: 4.15, height: 1.80, centre: .8, cockpit: {eye: [.30, 1.40, -.30], fov: 76, hood: 1.34}};
}
