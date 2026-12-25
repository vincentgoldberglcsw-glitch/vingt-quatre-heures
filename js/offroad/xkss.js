// 1957 Jaguar XKSS, from the owner's reference contact sheet and spec: the road-going D-type, 3,990 mm long, 1,660 mm wide and 1,120 mm to the top of the screen on a
// 2,300 mm wheelbase. Front wings that rise over the wheels and carry the round headlamps under clear fairings, a low bonnet with a central bulge between them, an oval
// mouth with thin chrome bumper blades either side, a wraparound chrome-framed screen with side screens, both doors, tan leather inside with a wood-rimmed wheel on the
// right, the hood folded behind the seats, a chrome luggage rack on the tail, high rear haunches with small round tail lamps, and the exhaust along the left sill under a
// drilled chrome guard. Dunlop perforated alloy disc wheels with three-eared knock-offs on 6.50 x 16 Dunlop racing tyres.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, makeKit, tyreParts, sidewallText, curve, arc2, loft, rnd} from './kit.js';

const ZF = 1.15, ZR = -1.15, RT = .36, RIM = .203, NOSE = 2.06, TAIL = -1.89, XF = .635, XR = .6095, AF = .40, AR = .41;
const SC0 = .26, SC1 = -.64;   // the cockpit opening: from the scuttle back to the bulkhead behind the seats

const W = curve([[-1.89, .52], [-1.72, .72], [-1.45, .81], [-1.15, .83], [-.75, .80], [-.3, .775], [.2, .775], [.7, .795], [1.15, .825], [1.55, .79], [1.85, .69], [2.0, .56], [2.06, .44]]),
  YB = curve([[-1.89, .34], [-1.7, .24], [-1.4, .2], [0, .18], [1.4, .18], [1.85, .2], [2.06, .27]]),
  YC = curve([[-1.89, .46], [-1.15, .50], [-.3, .43], [.5, .43], [1.15, .48], [1.85, .40], [2.06, .33]]),
  // the crests of the wings and haunches (the door tops between them)
  YW = curve([[-1.89, .56], [-1.7, .72], [-1.4, .83], [-1.15, .855], [-.85, .815], [-.5, .755], [-.1, .725], [.3, .735], [.7, .77], [1.15, .80], [1.5, .78], [1.75, .70], [1.93, .58], [2.06, .42]]),
  // the valleys between the wings and the middle: the bonnet sides in front, the deck beside the tail behind
  YD = curve([[-1.89, .52], [-1.6, .66], [-1.2, .74], [-.8, .74], [-.3, .70], [.3, .72], [.7, .735], [1.1, .75], [1.5, .68], [1.8, .56], [2.06, .40]]),
  // the middle: the bonnet bulge, the scuttle, the rear deck; its height on the centre line and half width
  H = curve([[-1.89, .54], [-1.65, .70], [-1.3, .79], [-.9, .80], [-.5, .77], [.1, .76], [.45, .80], [.8, .795], [1.2, .76], [1.55, .69], [1.85, .58], [2.06, .41]]),
  CW = curve([[-1.89, .26], [-1.5, .40], [-1.0, .44], [-.5, .44], [.2, .44], [.6, .40], [.9, .30], [1.3, .26], [1.7, .22], [2.06, .16]]);

const arch = z => { const f = Math.abs(z - ZF), r = Math.abs(z - ZR); if (f < AF) return RT + Math.sqrt(AF * AF - f * f) * .97; if (r < AR) return RT + Math.sqrt(AR * AR - r * r) * .97; return 0; };

function section(z) {
  // Keep the wing shoulder above the side belt even at the arch crown. The previous fixed 50 mm shoulder drop folded the side panel back down over the front wheel.
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YC(z), bo + .015), yw = Math.max(YW(z), yc + .045), deck = Math.min(YD(z), yw - .005), h = Math.max(H(z), deck), rise = h - deck, k = Math.min(1, rise / .06),
    sill = [w - .03, bo], c = [w, yc], sh = [w - .02, Math.max(yc + .012, yw - .05)], top = [w - .1, yw],
    p6 = [Math.min(CW(z) + .08, w - .2), deck], p7 = [Math.min(CW(z), w - .26), deck + rise * .55], p8 = [p7[0] * .55, deck + rise * .95], p9 = [0, h],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 9, sill, [w + .004, bo + (yc - bo) * .45], c), arc2('up', 9, c, mid(c, sh, .012), sh), arc2('sh', 9, sh, [w - .035, yw], top),
    arc2('led', 12, top, [(top[0] + p6[0]) / 2, Math.min(top[1], p6[1]) - .008], p6), arc2('side', 8, p6, mid(p6, p7, -.004 * k, .002), p7),
    arc2('roofo', 9, p7, mid(p7, p8, .01 * k, .012 * k), p8), arc2('roofc', 10, p8, mid(p8, p9, 0, .006 * k), p9)];
}

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SC0, SC1]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .014) zs.push(z);
  for (const [c, a] of [[ZF, AF], [ZR, AR]]) for (let i = 0; i <= 48; i++) zs.push(c - (a + .004) * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .025, rear: .015, wellX: .50, pick: (id, z) => (z < SC0 && z > SC1 && id !== 'low' && id !== 'up' && id !== 'sh') ? 'opening' : 'paint'});
}

const text = (g, word, x, y, size, fg, w, style = '900', font = 'Arial') => { g.fillStyle = fg; g.font = `${style} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, x, y, w); };
// a Smiths dial: white figures on black, chrome bezel added in the model
const dialFace = (max, step, label) => canvasTex(256, 256, g => { const c = 128; g.fillStyle = '#0b0b0a'; g.beginPath(); g.arc(c, c, 128, 0, 7); g.fill();
  const at = v => PI * .75 + PI * 1.5 * v / max;
  for (let v = 0; v <= max; v += step / 2) { const a = at(v), b = (v / step) % 1 === 0; g.strokeStyle = '#ece6d4'; g.lineWidth = b ? 4 : 2; g.beginPath(); g.moveTo(c + Math.cos(a) * (b ? 92 : 102), c + Math.sin(a) * (b ? 92 : 102)); g.lineTo(c + Math.cos(a) * 112, c + Math.sin(a) * 112); g.stroke(); }
  g.fillStyle = '#ece6d4'; g.font = '700 20px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let v = 0; v <= max; v += step) { const a = at(v); g.fillText(String(v), c + Math.cos(a) * 72, c + Math.sin(a) * 72); }
  g.font = '600 15px Arial'; g.fillText('SMITHS', c, c - 36); g.fillText(label, c, c + 44);
  g.strokeStyle = '#f0ebdc'; g.lineWidth = 5; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(at(0)) * 96, c + Math.sin(at(0)) * 96); g.stroke(); });

// a Dunlop light-alloy disc wheel: a flat disc pierced with a ring of slots, a deep rim, a three-eared knock-off; tall rounded Dunlop racing tyre
function wheel(M, K, alloy, r, wide, R) {
  const g = new THREE.Group(), h = wide / 2, face = h * .62;
  const T = tyreParts([[-h * .78, R], [-h * .97, R + .03], [-h * 1.04, R + .085], [-h, r - .05], [-h * .86, r - .016], [-h * .55, r], [h * .55, r], [h * .86, r - .016], [h, r - .05], [h * 1.04, R + .085], [h * .97, R + .03], [h * .78, R]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  sidewallText(K, g, R + .03, r - .03, h * 1.03, [['DUNLOP', 0], ['RACING', 180]], 'rgba(150,148,140,.75)', .5);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[R + .006, -h * .76], [R - .004, face - .03], [R + .007, face + .004], [R + .002, face + .014], [R - .012, face + .01], [R - .02, face - .02]], alloy);
  lathe([[R - .02, face - .02], [R - .03, -h * .5], [.02, -h * .5]], M.dark);
  // the disc with its slots, set back a little from the rim edge
  const s = new THREE.Shape(); s.absarc(0, 0, R - .016, 0, PI * 2, false);
  for (let j = 0; j < 12; j++) { const a = j * PI / 6, p = new THREE.Path(), cx = R * .74 * Math.cos(a), cy = R * .74 * Math.sin(a); p.absellipse(cx, cy, .019, .03, 0, PI * 2, true, a); s.holes.push(p); }
  K.add(new THREE.ExtrudeGeometry(s, {depth: .006, bevelEnabled: true, bevelThickness: .003, bevelSize: .002, bevelSegments: 2, curveSegments: 24}).rotateY(PI / 2), alloy, face - .03, 0, 0, g);
  // the centre: a domed boss, the hub and the knock-off with three ears
  lathe([[R * .56, face - .028], [R * .42, face - .012], [R * .26, face + .008], [.06, face + .016], [.001, face + .016]], alloy);
  K.cyl(.048, .052, .06, M.chrome, face + .03, 0, 0, 'x', 24, g);
  for (let j = 0; j < 3; j++) { const e = new THREE.Group(); e.position.set(face + .05, 0, 0); e.rotation.x = j * PI * 2 / 3; g.add(e); K.box(.022, .028, .11, M.chrome, 0, 0, .07, .01, e); }
  K.cyl(.03, .03, .012, M.chrome, face + .068, 0, 0, 'x', 20, g);
  return g;
}

export function build(M, {paint = 'brg'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  const col = /^#/.test(paint) ? paint : ({brg: '#163322', black: '#0d0e10', blue: '#151f3e'})[paint] || '#163322';
  const body = phys({color: new THREE.Color(col).getHex(), metalness: .04, roughness: .22, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.1});
  const alloy = phys({color: 0xc9ccce, metalness: .85, roughness: .28}), tan = phys({color: 0x9c6a3e, roughness: .62, sheen: .25, sheenRoughness: .72, sheenColor: new THREE.Color(0xd8a878)});
  const wood = phys({color: 0x7d4a24, roughness: .3, clearcoat: .7}), hood = phys({color: 0x141414, roughness: .92});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0xb8c6cc); glass.opacity = .22; glass.metalness = 0; glass.roughness = .045; glass.clearcoatRoughness = .035;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.under, M.dark);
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
  const black = coat(M.dark), inner = coat(tan, 0), bodyIn = coat(body, 0);
  // the top edge of the body side at z (the crest of the wing or door top)
  const crest = z => section(z)[2].pts.at(-1);

  // ---- the nose: the oval mouth, the small badge above it, thin chrome blades curving round each side below the lamps
  { const cy = .36, rx = .25, ry = .115; sheet((u, v) => { const t = u * 2 * PI, x = rx * v * Math.cos(t), y = cy + ry * v * Math.sin(t); return [x, y, front(x, y) + .003]; }, [48, 6], black, 4);
    tube(run(0, 2 * PI, 60).slice(1).map(t => { const x = (rx + .006) * Math.cos(t), y = cy + (ry + .006) * Math.sin(t); return [x, y, front(x, y) + .002]; }), .004, body, {closed: true, bend: .02});
    { const b = add(new THREE.CircleGeometry(.026, 24), chr, 0, cy + ry + .045, front(0, cy + ry + .045) + .006); b.rotation.x = -.5; } }
  for (const sd of [-1, 1]) {
    tube(run(.28, .74, 16).map(x => { const y = .30 - .05 * ((x - .28) / .46) ** 2; return [sd * x, y, front(x, y) + .028]; }), .014, chr, {bend: .02});
    // the side lamp under the headlamp
    { const x = sd * .52, y = .40, z = front(.52, .40); const l = K.lamp(.028, x, y, z - .005, {rings: 1}); l.rotation.y = sd * .5; }
    // ---- the headlamp: a round lamp set into the front of the wing under a clear fairing that follows the wing
    { const cx = sd * .58, cy = .585, at = (t, r, o) => { const x = cx + .118 * r * Math.cos(t), y = cy + .108 * r * Math.sin(t); return [x, y, front(x, y) + o]; };
      sheet((u, v) => at(u * 2 * PI, v, .003), [48, 6], black, 4);
      const l = K.lamp(.08, cx, cy, front(Math.abs(cx), cy) + .004, {rings: 3}); l.rotation.y = sd * .3; l.rotation.x = -.35;
      const lensCover = glass.clone(); lensCover.color.set(0xe1e4e3); lensCover.opacity = .16; lensCover.roughness = .035;
      sheet((u, v) => at(u * 2 * PI, v, .006 + .05 * (1 - v * v)), [48, 6], lensCover, 5);
      tube(run(0, 2 * PI, 48).slice(1).map(t => at(t, 1.0, .006)), .005, chr, {closed: true, bend: .02}); }
    // the bonnet's shut line round the front wing, behind the wheel and across the scuttle
    line(onSide(sd, [[.62, crest(.62)[1] - .01], [.60, .5], [.64, .25], [.66, .19]]));
    line(onTop(run(.6, 0, 12).map(x => [sd * x, .62])));
    // the door: its shut lines, the chrome-framed side screen
    line(onSide(sd, [[.18, crest(.18)[1] - .01], [.16, .22], [-.52, .22], [-.55, crest(-.55)[1] - .01]]));
    { const top = z => { const p = crest(z); return [sd * (p[0] - .01), p[1] + .004, z]; }, zs = run(.22, -.12, 10), P = zs.map(top), Q = zs.map((z, i) => { const p = P[i]; return [p[0] - sd * .02, p[1] + .23 - .1 * (i / 10) ** 2, z]; });
      sheet((u, v) => { const a = P[Math.round(u * 10)], b = Q[Math.round(u * 10)]; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2]]; }, [10, 2], glass.clone(), 5).material.opacity = .14;
      tube([...P, ...Q.slice().reverse()], .005, chr, {closed: true, bend: .02}); }
    // the cockpit's padded edge along the door top
    tube(run(SC0 - .01, SC1 + .01, 24).map(z => { const p = crest(z); return [sd * (p[0] - .015), p[1] + .006, z]; }), .014, tan, {bend: .02});
    // the wheel-arch edges
    for (const [c, a] of [[ZF, AF], [ZR, AR]]) tube(run(.03, PI - .03, 40).map(t => { const z = c - a * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .002), p[1] + .002, z]; }), .007, body, {bend: .006});
    // ---- the tail: a small round lamp on a chrome plinth at the back of each haunch, a thin chrome blade below it
    { const x = sd * .52, y = .58, z = rear(x, y); cyl(.042, .036, .05, chr, x, y, z - .012, 'z', 24); add(new THREE.SphereGeometry(.034, 24, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2), M.red, x, y, z - .036); }
    tube(run(.22, .62, 14).map(x => { const y = .36 - .03 * ((x - .22) / .4) ** 2; return [sd * x, y, rear(x, y) - .026]; }), .013, chr, {bend: .02});
  }
  // the fuel filler on the left of the tail
  { const x = .30, z = -1.62; cyl(.055, .055, .02, chr, x, topY(z, x) + .008, z, 'y', 32); }

  // ---- the exhaust along the left sill (the car's left is +x): a drilled chrome guard, the pipe turning out ahead of the rear wheel
  { const y = .25, z0 = .42, z1 = -.66, x = sideX(-.1, y) + .045;
    cyl(.052, .052, z0 - z1, chr, x, y, (z0 + z1) / 2, 'z', 32);
    for (const z of [z0, z1]) add(new THREE.SphereGeometry(.052, 24, 12), chr, x, y, z).scale.z = .4;
    for (let i = 0; i < 22; i++) for (const a of [-.55, -.2, .15]) { const z = z0 - .06 - i * (z0 - z1 - .12) / 21; add(new THREE.CircleGeometry(.007, 10).rotateY(PI / 2), M.dark, x + .053 * Math.cos(a) + .001, y + .053 * Math.sin(a), z).rotation.z = a; }
    tube([[x - .01, y, z1 - .02], [x + .01, y - .03, z1 - .16]], .03, M.iron, {cap: false}); torus(.03, .005, chr, x + .01, y - .03, z1 - .16, 'z', K.root, 20); }

  // ---- the screen: wraparound glass in a chrome frame, two pillars, the mirror on top, two wipers
  { const xb = u => .66 * u, zb = u => .36 - .24 * u ** 4, yb = u => topY(zb(u), xb(u)) + .004, P = u => [xb(u), yb(u), zb(u)], Q = u => [.97 * xb(u), 1.12 - .03 * u * u, zb(u) - .17 + .05 * u * u];
    sheet((u, v) => { const a = P(2 * u - 1), b = Q(2 * u - 1); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]; }, [36, 4], glass.clone(), 5).material.opacity = .2;
    tube(run(-1, 1, 36).map(Q), .008, chr, {bend: .02}); tube(run(-1, 1, 36).map(P), .006, chr, {bend: .02});
    for (const u of [-1, 1]) tube([P(u), Q(u)], .009, chr, {cap: false});
    tube([[0, 1.11, .2], [0, 1.08, .17]], .006, chr, {cap: false}); box(.15, .05, .02, chr, 0, 1.06, .16, .01);
    for (const x of [-.32, .12]) line([[x, yb(x / .66) + .012, zb(x / .66) - .01], [x + .2, yb((x + .2) / .66) + .03, zb((x + .2) / .66) - .03]], .004, M.black); }

  // ---- the cockpit: tan side panels, the bulkhead, black floor mats, two tan buckets, the black dash with Smiths dials, the wood-rimmed wheel on the right (-x)
  for (const sd of [-1, 1]) sheet((u, v) => { const z = SC0 + (SC1 - SC0) * u, p = crest(z), x = p[0] - .035, y = p[1] - (p[1] - .2) * v; return [sd * x, y, z]; }, [24, 4], inner, 2);
  sheet((u, v) => { const x = -.74 + 1.48 * u, y0 = Math.max(YD(SC1), crest(SC1)[1]); return [x, y0 - (y0 - .2) * v, SC1 + .004]; }, [20, 4], inner, 2);
  box(1.42, .02, .9, M.dark, 0, .2, -.2, .005);
  const seat = x => { box(.42, .09, .44, tan, x, .28, -.3, .04); for (const s of [-1, 1]) box(.06, .14, .42, tan, x + s * .18, .32, -.3, .025);
    const b = new THREE.Group(); b.position.set(x, .32, -.52); b.rotation.x = -.22; K.root.add(b); box(.42, .5, .08, tan, 0, .25, 0, .04, b); for (let i = 0; i < 5; i++) box(.004, .44, .004, phys({color: 0x6f4a2b, roughness: .7}), -.16 + i * .08, .25, .042, .001, b); };
  seat(-.30); seat(.30);
  sheet((u, v) => { const x = -.72 + 1.44 * u, y0 = topY(SC0, x); return [x, y0 - (y0 - .48) * v, SC0 - .004]; }, [24, 4], coat(phys({color: 0x121212, roughness: .55})), 2);
  for (const [x, r, max, step, lab] of [[-.40, .052, 160, 20, 'MPH'], [-.20, .052, 6, 1, 'RPM x1000'], [0, .028, 100, 25, 'OIL'], [.09, .028, 100, 25, 'WATER'], [.18, .028, 4, 1, 'FUEL']]) {
    add(new THREE.CircleGeometry(r, 32).rotateY(PI), new THREE.MeshStandardMaterial({map: dialFace(max, step, lab), roughness: .3}), x, .64, SC0 - .01); torus(r + .003, .004, chr, x, .64, SC0 - .011, 'z', K.root, 32); }
  for (let i = 0; i < 6; i++) cyl(.007, .007, .02, chr, -.05 + i * .045, .56, SC0 - .012, 'z', 10);
  cyl(.02, .022, .3, M.black, -.30, .64, .14, 'z', 16).rotation.x = .3;
  const helm = new THREE.Group(); helm.position.set(-.30, .68, .02); helm.rotation.x = .32; K.root.add(helm);
  torus(.19, .014, wood, 0, 0, 0, 'z', helm, 72);
  for (const a of [PI * 1.5, .15, PI - .15]) { const s = new THREE.Group(); s.rotation.z = a; helm.add(s); box(.17, .028, .006, alloy, .09, 0, .004, .002, s); for (let i = 0; i < 3; i++) cyl(.006, .006, .008, M.dark, .05 + i * .04, 0, .004, 'z', 10, s); }
  cyl(.04, .04, .03, M.black, 0, 0, .004, 'z', 32, helm); add(new THREE.CircleGeometry(.03, 24).rotateY(PI), chr, 0, 0, -.012, helm);
  // the gear lever in the middle in a tan boot, the handbrake beside it
  box(.16, .1, .4, tan, 0, .26, -.05, .03); tube([[0, .31, 0], [0, .47, -.04]], .007, chr, {cap: false}); add(new THREE.SphereGeometry(.022, 16, 12), M.black, 0, .48, -.045);
  tube([[.07, .31, -.12], [.07, .38, .0]], .008, chr, {cap: false});

  // ---- behind the seats: the hood folded on the deck, the chrome luggage rack on the tail
  { const z = -.80; for (const sd of [-1, 1]) cyl(.075, .075, .02, hood, sd * .6, topY(z, .6) + .06, z, 'x', 24);
    const g = new THREE.CapsuleGeometry(.075, 1.1, 8, 24).rotateZ(PI / 2).scale(1, .8, 1.25); add(g, hood, 0, topY(z, 0) + .045, z); tube(run(-.62, .62, 20).map(x => [x, topY(z, 0) + .11, z + .06]), .004, tan, {bend: .02}); }
  { const z0 = -1.08, z1 = -1.62, hw = .40, y = z => topY(z, 0) + .045;
    tube([[-hw, y(z0), z0], [hw, y(z0), z0], [hw, y(z1), z1], [-hw, y(z1), z1]], .009, chr, {closed: true, bend: .05});
    for (let i = 0; i < 7; i++) { const x = -hw + .05 + i * (2 * hw - .1) / 6; tube(run(z0, z1, 6).map(z => [x, y(z) + .004, z]), .006, chr, {cap: false, bend: .02}); }
    for (const [x, z] of [[-hw, z0], [hw, z0], [-hw, z1], [hw, z1]]) tube([[x, y(z), z], [x, topY(z, Math.abs(x)) + .004, z]], .007, chr, {cap: false}); }

  const wf = wheel(M, K, alloy, RT, .165, RIM), wr = wheel(M, K, alloy, RT, .185, RIM), wheels = [];
  for (const sd of [-1, 1]) for (const [z, of, x] of [[ZF, wf, XF], [ZR, wr, XR]]) { const c = of.clone(); c.position.set(sd * x, RT, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of, front: z === ZF, r: RT}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [-.30, .99, -.36], look: [-.30, .82, 3], fov: 76}, name: 'Jaguar XKSS', sub: '1957 · ' + ({'#163322': 'British racing green', '#0d0e10': 'black', '#151f3e': 'dark blue'})[col] + ' · from your reference sheet', length: 3.99, height: 1.12, centre: .5, road: true};
}
