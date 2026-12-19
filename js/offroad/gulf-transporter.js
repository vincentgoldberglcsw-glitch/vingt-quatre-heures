// Gulf / JW Automotive race-car transporter, 1970-71: a static paddock prop for Le Mans, from the owner's three pictures (closed; open and clean; open and grimy) and the spec sheet's numbers.
// A Mercedes-style cab-over box van. +z forward, x across (+x is the truck's left, the side all three pictures show), y up, metres; the tyres touch y = 0.
// Sheet: 10.8 x 2.5 x 3.45 m on a 5.1 m wheelbase. The side picture puts the axles 5.85 m apart (front axle 2.25 m back from the nose); the pictures win (CAR-STANDARD 1), noted in the sign-off.
// Hinged nodes: ramp_left_hinge, ramp_right_hinge, crew_door_pivot, locker_flap_01..05, and also rear_door_left_hinge, rear_door_right_hinge, upper_ramp_left_hinge, upper_ramp_right_hinge.
// pose(t) swings them all between closed (0) and open (1); the paddock prop stands open, ramps down.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {V2, PI, phys, canvasTex, makeKit, DETAIL} from './kit.js';
import {weatherMaterial} from './weathering.js';

export const L = 10.8, HW = 1.25, TOP = 3.45, BASE = .34, ZF = L / 2, ZB = -L / 2, AXF = ZF - 2.25, AXR = AXF - 5.85, TR = .5, ARCH = .64;
const FLOOR = 1.15, BH = ZF - 1.6, DECK = 2.38, RC = .12, SIDE_TOP = 3.33, ROLL = .3, FRONT_TOP = 3.15;   // cargo floor, cab bulkhead, upper deck, corner radius, roof roll
const ORANGE = '#D9682B', CREAM = '#E8E4D8', BLUE = '#6FA3C7', INK = '#1b1f27';
const SIDE = [[BASE, 1.31, ORANGE], [1.31, 1.455, CREAM], [1.455, 2.515, BLUE], [2.515, 2.70, CREAM], [2.70, TOP, ORANGE]];
const FRONT = [[BASE, 1.47, ORANGE], [1.47, 1.585, CREAM], [1.585, 2.515, BLUE], [2.515, 2.70, CREAM], [2.70, TOP, ORANGE]];
// openings on the left (+x) side, as [z0, z1, y0, y1]; distances back from the nose are measured off the open side picture
const CREW = [ZF - 5.2, ZF - 4.5, .5, 2.42];
const LOCKERS = [[3.0, 4.15], [5.27, 6.18], [6.27, 7.37], [8.85, 9.72], [9.78, 10.62]].map(([a, b]) => [ZF - b, ZF - a, .47, 1.06]);
const WIN = [ZF - 1.30, ZF - .48, 1.60, 2.45], CABDOOR = [ZF - 1.36, ZF - .36, .42, 2.48];
const DOOR_Y = [1.05, 3.29], OPEN_X = 1.16, OPEN_Y = [FLOOR, 3.25];
const RAMP_L = 3.2, RAMP_W = .42, RAMP_X = .62;
const lo = () => DETAIL.low;
const S = 384;   // texture pixels per metre on the livery
const smooth = t => t * t * (3 - 2 * t);
let sq = 5; const rn = () => (sq = sq * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rn() * (b - a);

// ---------- outlines ----------
const rect = (x0, y0, x1, y1, r = 0, n = 4) => { if (!r) return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const P = [], c = [[x1 - r, y0 + r, -PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, PI / 2], [x0 + r, y0 + r, PI]];
  for (const [cx, cy, a0] of c) for (let i = 0; i <= n; i++) { const a = a0 + i / n * PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return P; };
// an extruded sheet in its own plane (a, b), depth along its third axis; uvf turns (a, b) into texture coordinates
function ext(pts, holes, depth, bev, uvf) {
  const sh = new THREE.Shape(pts.map(p => V2(p[0], p[1])));
  for (const h of holes) sh.holes.push(new THREE.Path(h.map(p => V2(p[0], p[1]))));
  const g = new THREE.ExtrudeGeometry(sh, {depth: Math.max(.001, depth - 2 * bev), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: lo() ? 4 : 8}).translate(0, 0, bev);
  const p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const [a, b] = uvf(p.getX(i), p.getY(i)); u.setXY(i, a, b); }
  return g;
}
const sideUV = sd => (z, y) => [sd > 0 ? (ZF - z) / L : (z - ZB) / L, (y - BASE) / (TOP - BASE)];
const frontUV = (x, y) => [(x + HW) / (2 * HW), (y - BASE) / (TOP - BASE)];
const rearUV = (x, y) => [(HW - x) / (2 * HW), (y - BASE) / (TOP - BASE)];
// a sheet on one side (sd = +1 left, -1 right), drawn as (z, y) points, outer face at x = sd * xo
const sideGeo = (sd, pts, holes, t, xo = HW, bev = .003) => { const f = sideUV(sd); return ext(pts.map(([z, y]) => [sd * z, y]), holes.map(h => h.map(([z, y]) => [sd * z, y])), t, bev, (a, b) => f(sd * a, b)).rotateY(-sd * PI / 2).translate(sd * xo, 0, 0); };
// a sheet across the front (outer face at z = zo, facing forward) or the back (facing back), drawn as (x, y) points
const frontGeo = (pts, holes, t, zo, bev = .003) => ext(pts.map(([x, y]) => [-x, y]), holes.map(h => h.map(([x, y]) => [-x, y])), t, bev, (a, b) => frontUV(-a, b)).rotateY(PI).translate(0, 0, zo);
const rearGeo = (pts, holes, t, zo, bev = .003) => ext(pts, holes, t, bev, rearUV).translate(0, 0, zo);
// project a texture onto any piece by its position in the body (for trim that crosses the stripes)
const project = (g, f) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const [a, b] = f(p.getX(i), p.getY(i), p.getZ(i)); u.setXY(i, a, b); } return g; };

// ---------- the livery ----------
function fitText(g, txt, x0, x1, yc, cap, font, {fill, stroke, lw = 3, spacing = 0} = {}) {
  const px = cap / .72; g.font = font.replace('#', px.toFixed(1) + 'px'); g.letterSpacing = spacing + 'px';
  const w = g.measureText(txt).width; g.save(); g.translate(x0, yc); g.scale((x1 - x0) / w, 1); g.textBaseline = 'middle'; g.textAlign = 'left';
  if (fill) { g.fillStyle = fill; g.fillText(txt, 0, 0); } if (stroke) { g.lineWidth = lw * w / (x1 - x0); g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(txt, 0, 0); }
  g.restore(); g.letterSpacing = '0px';
}
// road film low down, spray fanning back from the wheels, rain streaks down from the seams and stripes: "moderate grime"
function grime(g, w, h, Y, X, arches) {
  let s = 91; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const film = g.createLinearGradient(0, Y(1.0), 0, Y(BASE)); film.addColorStop(0, 'rgba(92,70,46,0)'); film.addColorStop(.5, 'rgba(92,70,46,.22)'); film.addColorStop(1, 'rgba(66,50,33,.55)');
  g.fillStyle = film; g.fillRect(0, Y(1.0), w, Y(BASE) - Y(1.0));
  for (let i = 0; i < 4200; i++) { const x = r() * w, y = Y(BASE + Math.pow(r(), 2.2) * 1.1), rad = .5 + r() * 2.2; g.fillStyle = `rgba(${70 + r() * 40 | 0},${52 + r() * 30 | 0},${34 + r() * 20 | 0},${.05 + r() * .14})`; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
  for (const a of arches) for (let i = 0; i < 900; i++) { const ang = PI * (.15 + r() * .7), d = ARCH * S * (1 + Math.pow(r(), 1.5) * 1.6), x = X(a) + Math.cos(ang) * d * (r() < .7 ? -1 : 1) * (X(a - 1) > X(a) ? -1 : 1), y = Y(TR) - Math.sin(ang) * d * .55;
    g.fillStyle = `rgba(60,46,32,${.03 + r() * .09})`; g.beginPath(); g.ellipse(x, y, 1 + r() * 3, .6 + r() * 1.5, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 240; i++) { const x = r() * w, y = Y(BASE + Math.pow(r(), 3) * .5), a = r() * 6; g.fillStyle = `rgba(${110 + r() * 30 | 0},${52 + r() * 20 | 0},24,${.12 + r() * .22})`; g.beginPath(); g.ellipse(x, y, 1.5 + r() * 5, 1 + r() * 2.5, a, 0, 7); g.fill(); }   // a little rust along the sills
  g.lineCap = 'round';
  for (let i = 0; i < 760; i++) { const x = r() * w, y0 = r() < .45 ? Y(2.515) : r() < .5 ? Y(1.31) : Y(TOP) + r() * (h - Y(TOP)), len = (.08 + Math.pow(r(), 2) * .9) * S;
    const gr = g.createLinearGradient(0, y0, 0, y0 + len); gr.addColorStop(0, `rgba(58,45,32,${.05 + r() * .08})`); gr.addColorStop(1, 'rgba(58,45,32,0)'); g.strokeStyle = gr; g.lineWidth = .6 + r() * 1.8; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (r() - .5) * 3, y0 + len); g.stroke(); }
  for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,250,235,${.02 + r() * .04})`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }   // a few dull scuffs
}
function seam(g, x0, y0, x1, y1, a = .3) { g.strokeStyle = `rgba(36,20,12,${a})`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = `rgba(255,245,225,${a * .35})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 1.6, y0 + 1.6); g.lineTo(x1 + 1.6, y1 + 1.6); g.stroke(); }
function outline(g, x0, y0, x1, y1, r = 10) { g.strokeStyle = 'rgba(28,16,10,.62)'; g.lineWidth = 3; g.beginPath(); g.roundRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), r); g.stroke(); g.strokeStyle = 'rgba(255,240,220,.18)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(Math.min(x0, x1) + 2.5, Math.min(y0, y1) + 2.5, Math.abs(x1 - x0), Math.abs(y1 - y0), r); g.stroke(); }
function jwLogo(g, x, yc, hgt, wid) {   // the outlined "JW" of the pictures: tall, narrow, slightly leaning, drawn as an outline only
  g.save(); g.translate(x, yc); g.transform(1, 0, -.12, 1, 0, 0); g.font = `700 ${hgt / .72}px Arial`; const w = g.measureText('JW').width; g.scale(wid / w, 1); g.textBaseline = 'middle';
  g.lineWidth = 3.2 * w / wid; g.strokeStyle = 'rgba(40,26,18,.92)'; g.lineJoin = 'round'; g.strokeText('JW', 0, 0); g.restore();
}
function sideTex(sd) {
  return canvasTex(Math.round(L * S), Math.round((TOP - BASE) * S), (g, w, h) => {
    const X = f => sd > 0 ? f * S : w - f * S, Z = z => X(ZF - z), Y = y => (TOP - y) * S;
    for (const [a, b, c] of SIDE) { g.fillStyle = c; g.fillRect(0, Y(b), w, Y(a) - Y(b) + 1); }
    // body seams (the sign-writing runs over them) and the skirt and fairing joints
    for (let f = 1.62; f < L - .2; f += 1.36) seam(g, X(f), Y(2.70), X(f), Y(1.31), .14);
    seam(g, 0, Y(2.70), w, Y(2.70), .22); seam(g, 0, Y(1.31) + 2, w, Y(1.31) + 2, .16);
    // JW and the company name on the fairing; PORSCHE-GULF along the blue band (all read left to right on both sides; on the right side the block keeps its place along the body)
    const fx = (a, b) => sd > 0 ? [X(a), X(b)] : [X(b), X(a)];
    { const [a, b] = fx(3.29, 9.07), jw = .93 * S; jwLogo(g, a, Y(3.05), .56 * S, jw); fitText(g, 'AUTOMOTIVE ENGINEERING LIMITED', a + jw + .14 * S, b, Y(3.03), .19 * S, '600 # Arial', {fill: 'rgba(30,22,16,.95)'}); }
    { const [a, b] = fx(1.98, 10.36); fitText(g, 'PORSCHE-GULF', a, b, Y(1.985), .32 * S, '700 # Arial', {fill: INK, spacing: 26}); }
    // cab door, lockers, crew door, a louvred panel on the right side
    outline(g, Z(CABDOOR[0]), Y(CABDOOR[3]), Z(CABDOOR[1]), Y(CABDOOR[2]), 14);
    for (const [z0, z1, y0, y1] of LOCKERS) { outline(g, Z(z0) , Y(y1), Z(z1), Y(y0), 8); for (const f of [.2, .8]) { g.fillStyle = 'rgba(40,30,22,.45)'; g.fillRect(Z(z0 + (z1 - z0) * f) - 9, Y(y0 + .03), 18, 5); } }
    if (sd > 0) outline(g, Z(CREW[0]), Y(CREW[3]), Z(CREW[1]), Y(CREW[2]), 10);
    else { const [z0, z1] = [CREW[0] + .05, CREW[1] - .05]; outline(g, Z(z0), Y(1.0), Z(z1), Y(.55), 8); for (let y = .62; y < .95; y += .045) { g.fillStyle = 'rgba(34,20,12,.55)'; g.fillRect(Math.min(Z(z0), Z(z1)) + 14, Y(y), Math.abs(Z(z1) - Z(z0)) - 28, 5); } }
    grime(g, w, h, Y, Z, [AXF, AXR]);
  }, {});
}
function frontTex() {
  return canvasTex(Math.round(2 * HW * S), Math.round((TOP - BASE) * S), (g, w, h) => {
    const X = x => (x + HW) * S, Y = y => (TOP - y) * S;
    for (const [a, b, c] of FRONT) { g.fillStyle = c; g.fillRect(0, Y(b), w, Y(a) - Y(b) + 1); }
    jwLogo(g, X(-1.0), Y(2.95), .2 * S, .3 * S); fitText(g, 'AUTOMOTIVE ENGINEERING LIMITED', X(-.66), X(.55), Y(2.94), .07 * S, '600 # Arial', {fill: 'rgba(30,22,16,.95)'});
    seam(g, 0, Y(2.70), w, Y(2.70), .2); outline(g, X(-.27), Y(1.44), X(.1), Y(1.2), 8);   // the little service hatch under the screen
    grime(g, w, h, Y, X, []);
  }, {});
}
function rearTex() {
  return canvasTex(Math.round(2 * HW * S), Math.round((TOP - BASE) * S), (g, w, h) => {
    const X = x => (HW - x) * S, Y = y => (TOP - y) * S;
    for (const [a, b, c] of SIDE) { g.fillStyle = c; g.fillRect(0, Y(b), w, Y(a) - Y(b) + 1); }
    seam(g, X(0), Y(DOOR_Y[1]), X(0), Y(DOOR_Y[0]), .5);
    grime(g, w, h, Y, X, []);
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    g.lineCap = 'round'; for (let i = 0; i < 160; i++) { const x = r() * w, y0 = Y(1.02), len = (.05 + r() * .25) * S; g.strokeStyle = `rgba(50,40,30,${.05 + r() * .1})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + len); g.stroke(); }
  }, {});
}
// the rounded front corners: the lower cream stripe climbs from its height on the side to its height on the front
function cornerTex() {
  return canvasTex(64, Math.round((TOP - BASE) * S), (g, w, h) => {
    const Y = y => (TOP - y) * S;
    for (let i = 0; i < w; i++) { const t = smooth(i / (w - 1)); for (let k = 0; k < SIDE.length; k++) { const a = SIDE[k][0] + (FRONT[k][0] - SIDE[k][0]) * t, b = SIDE[k][1] + (FRONT[k][1] - SIDE[k][1]) * t; g.fillStyle = SIDE[k][2]; g.fillRect(i, Y(b), 1, Y(a) - Y(b) + 1); } }
    grime(g, w, h, Y, x => x, []);
  }, {});
}
function treadTex() {   // aluminium tread plate: rows of raised diamonds, two directions
  return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8c8f8f'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) for (const [dx, dy, a] of [[8, 8, .7], [24, 24, -.7]]) { g.save(); g.translate(x + dx, y + dy); g.rotate(a); g.fillStyle = '#e6e8e6'; g.beginPath(); g.ellipse(0, 0, 11, 2.6, 0, 0, 7); g.fill(); g.restore(); } }, {srgb: false, repeat: [1, 1]});
}
function pegTex() {   // perforated hardboard with tools hung on it
  return canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7d6247'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(30,20,12,.55)'; for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) { g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
    let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { const x = 20 + r() * (w - 40), y = 30 + r() * (h - 90), k = r(); g.fillStyle = k < .5 ? '#9a9c9c' : k < .75 ? '#b0262a' : '#1c1c1c';
      if (k < .5) { g.fillRect(x, y, 6, 50 + r() * 40); g.beginPath(); g.arc(x + 3, y, 9, 0, 7); g.fill(); g.fillStyle = '#7d6247'; g.beginPath(); g.arc(x + 3, y - 2, 4, 0, 7); g.fill(); }
      else if (k < .75) { g.fillRect(x, y, 10, 34); g.fillStyle = '#9a9c9c'; g.fillRect(x + 3, y + 34, 4, 36); }
      else { g.fillRect(x, y, 22, 14); g.fillRect(x + 8, y + 14, 6, 40); } } }, {});
}

// ---------- wheels ----------
function wheel(M, K, dual, hubRed) {
  const g = new THREE.Group(), h = .125, b = .27, R = TR, seg = lo() ? 56 : 96;
  const steel = phys({color: 0x121212, roughness: .5, metalness: .45, clearcoat: .25}), red = phys({color: 0xb3221a, roughness: .4, metalness: .2, clearcoat: .6});
  // the carcass is a lathe of the tyre profile, at a resolution the 400k budget affords for six tyres
  const prof = new THREE.SplineCurve([[-h * .8, b], [-h, b + .04], [-h, R - .09], [-h * .93, R - .03], [-h * .62, R - .006], [h * .62, R - .006], [h * .93, R - .03], [h, R - .09], [h, b + .04], [h * .8, b]].map(p => V2(...p)));
  const tyre = {carcass: new THREE.LatheGeometry(prof.getSpacedPoints(lo() ? 28 : 40).map(p => V2(p.y, p.x)), seg).rotateZ(-PI / 2)};
  tyre.carcass.computeVertexNormals();
  const offs = dual ? [-.142, .142] : [0];
  const lathe = (p, m, o) => K.add(new THREE.LatheGeometry(p.map(q => V2(...q)), seg).rotateZ(-PI / 2), m, o, 0, 0, g);
  for (const o of offs) {
    K.add(tyre.carcass, M.rubber, o, 0, 0, g);
    for (const k of [-.078, -.026, .026, .078]) K.torus(R - .008, .012, M.rubber, o + k, 0, 0, 'x', g, lo() ? 48 : 72);   // the ribs of a 9.00-20 rib tread
    const out = dual ? Math.sign(o) : 1;   // the dished disc faces outboard
    lathe([[b + .02, -.115], [b + .006, -.1], [b - .008, -.09], [b - .008, .09], [b + .006, .1], [b + .02, .115]].map(([r, a]) => [r, a * out]), steel, o);
    lathe([[b - .008, .02 * out], [.215, .03 * out], [.17, .05 * out], [.125, .06 * out], [.09, .065 * out], [.001, .067 * out]], steel, o);
    for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + .26, c = K.add(new THREE.CircleGeometry(.036, 18), M.dark, o + .04 * out + .001 * out, Math.cos(a) * .19, Math.sin(a) * .19, g); c.rotation.y = out * PI / 2; }
  }
  const face = dual ? .142 + .067 : .067;
  for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; K.cyl(.015, .015, .03, M.iron, face + .012, Math.cos(a) * .118, Math.sin(a) * .118, 'x', 6, g); }
  if (hubRed) { K.cyl(.062, .078, .05, red, face + .02, 0, 0, 'x', 32, g); K.cyl(.03, .03, .02, M.chrome, face + .05, 0, 0, 'x', 20, g); }
  else { K.cyl(.085, .1, .1, M.iron, face + .04, 0, 0, 'x', 28, g); K.cyl(.05, .05, .03, M.galv, face + .095, 0, 0, 'x', 20, g); }
  return g;
}

export function build(M, opt = {}) {
  const K = makeKit(M), {add, box, cyl, tube, torus, lamp, label} = K, root = K.root;
  const grime = m => weatherMaterial(m, {id: 'gulf-paddock', amount: .52});
  const paint = map => grime(phys({color: 0xffffff, map, roughness: .4, metalness: .04, clearcoat: .55, clearcoatRoughness: .22}));
  const sideM = [1, -1].map(sd => paint(sideTex(sd))), frontM = paint(frontTex()), rearM = paint(rearTex()), cornerM = paint(cornerTex());
  const orange = grime(phys({color: ORANGE, roughness: .5, metalness: .04, clearcoat: .25, clearcoatRoughness: .35, envMapIntensity: .6}));   // the roof: sun-dulled, it would read pink with a full clearcoat under the sky
  const tread = treadTex(), treadM = grime(phys({color: 0xd2d5d3, metalness: .85, roughness: .38, map: tread, bumpMap: tread, bumpScale: 2.2}));
  const alloy = grime(phys({color: 0xbfc3c2, metalness: .8, roughness: .42})), wallM = grime(phys({color: 0xa9aca8, metalness: .55, roughness: .55}));
  const peg = phys({map: pegTex(), roughness: .85}), cab = phys({color: 0x9e2420, roughness: .35, metalness: .3, clearcoat: .5}), grey = phys({color: 0x55595b, roughness: .5, metalness: .4});
  const glow = new THREE.MeshStandardMaterial({color: 0xffe2b0, emissive: 0xffc27a, emissiveIntensity: 2.2, roughness: .4});
  const seatM = phys({color: 0x2a2724, roughness: .7}), dash = phys({color: 0x1a1b1c, roughness: .6, metalness: .2});
  const nodes = {}, pivot = (name, x, y, z, par = root) => { const p = new THREE.Group(); p.name = name; p.position.set(x, y, z); par.add(p); nodes[name] = p; return p; };
  const shift = (g, p) => g.translate(-p.position.x, -p.position.y, -p.position.z);   // geometry built in body coordinates, hung on its hinge
  const treadBox = (w, h, d, x, y, z, par) => { const m = box(w, h, d, treadM, x, y, z, .004, par); project(m.geometry, (a, b, c) => [(a + x) * 3, (c + z) * 3]); return m; };   // diamonds about 4 cm apart

  // ---------- the body skin ----------
  const archPts = (ax, rev) => { const a0 = Math.asin((TR - BASE) / ARCH), P = []; for (let i = 0; i <= 20; i++) { const a = -a0 + (PI + 2 * a0) * i / 20; P.push([ax + Math.cos(a) * ARCH, TR + Math.sin(a) * ARCH]); } return rev ? P.reverse() : P; };
  const rollArc = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; rollArc.push([ZF - ROLL + Math.sin(a) * (SIDE_TOP - FRONT_TOP), FRONT_TOP + Math.cos(a) * (SIDE_TOP - FRONT_TOP)]); }
  const sideOutline = [[ZB, BASE], ...archPts(AXR, true), ...archPts(AXF, true), [ZF - RC, BASE], [ZF - RC, FRONT_TOP], ...rollArc.slice(0, -1).reverse(), [ZB, SIDE_TOP]];
  // (the arches run from the rear of each arch to its front, as the outline runs forward along the sill)
  const z2 = ([z0, z1, y0, y1], r = .02) => rect(z0, y0, z1, y1, r, 3);
  for (const sd of [1, -1]) {
    const holes = [z2(WIN, .07)];
    if (sd > 0) { holes.push(z2(CREW, .03)); for (const l of LOCKERS) holes.push(z2(l, .02)); }
    add(sideGeo(sd, sideOutline, holes, .03), sideM[sd > 0 ? 0 : 1]);
    // the rounded front corner, the wheel-arch edging and the wells behind it
    const cg = new THREE.CylinderGeometry(RC, RC, FRONT_TOP - BASE, lo() ? 6 : 10, 1, true, sd > 0 ? 0 : 1.5 * PI, PI / 2).translate(sd * (HW - RC), (FRONT_TOP + BASE) / 2, ZF - RC);
    add(project(cg, (x, y, z) => [1 - Math.atan2(Math.abs(x) - (HW - RC), z - (ZF - RC)) / (PI / 2), (y - BASE) / (TOP - BASE)]), cornerM);
    for (const ax of [AXF, AXR]) {
      tube(archPts(ax).map(([z, y]) => [sd * (HW + .004), y, z]), .016, M.black, {bend: .02, cap: false});
      const well = new THREE.CylinderGeometry(ARCH - .01, ARCH - .01, HW - .45, lo() ? 16 : 28, 1, true, -.25, PI + .5).rotateZ(PI / 2).translate(sd * (HW + .45) / 2, TR, ax);
      add(well, M.trim);
    }
    // mud flaps behind the rear wheels
    box(.4, .42, .012, M.rubber, sd * .97, .38, AXR - ARCH - .05, .004);
  }
  // the roof: a crowned top with rounded sides that rolls down over the cab front
  {
    const half = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; half.push([HW - RC + Math.cos(a) * RC, SIDE_TOP + Math.sin(a) * RC]); }
    const sec = [...half.map(([x, y]) => [-x, y]).reverse(), [0, TOP], ...half];
    const rings = [], N = lo() ? 6 : 12;
    rings.push(sec.map(([x, y]) => [x, y, ZB]));
    for (let k = 0; k <= N; k++) { const a = k / N * PI / 2; rings.push(sec.map(([x, y]) => { const rho = y - FRONT_TOP; return [x, FRONT_TOP + rho * Math.cos(a), ZF - ROLL + rho * Math.sin(a)]; })); }
    const P = [], U = [], I = [], n = sec.length;
    rings.forEach((ring, j) => ring.forEach(([x, y, z], i) => { P.push(x, y, z); U.push(i / (n - 1), j / (rings.length - 1)); }));
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + n; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    add(g, orange);
    // drip rails along the roof edges, clearance lamps on the front of the roll
    for (const sd of [-1, 1]) { tube([[sd * (HW + .008), SIDE_TOP - .01, ZB + .02], [sd * (HW + .008), SIDE_TOP - .01, ZF - ROLL - .05]], .009, orange); const l = lamp(.035, sd * .92, FRONT_TOP + .13, ZF - .045, {lensM: M.amber, rings: 1}); l.rotation.x = -.55; }
  }
  // the cab front: the split screen in its blue surround, the stripes carried across
  add(frontGeo(rect(-(HW - RC), BASE, HW - RC, FRONT_TOP), [rect(-1.07, 1.63, 1.07, 2.47, .1, 5)], .03, ZF), frontM);
  {
    const gl = M.glass;
    for (const sd of [-1, 1]) { const p = add(new THREE.PlaneGeometry(1.06, .82), gl, sd * .535, 2.05, ZF - .03); }
    box(.07, .86, .05, M.black, 0, 2.05, ZF - .015, .01);   // the centre pillar
    tube(rect(-1.07, 1.63, 1.07, 2.47, .1, 5).map(([x, y]) => [x, y, ZF + .004]), .013, M.dark, {closed: true, bend: .02});
    // wipers, parked low on the screen
    for (const x of [-.62, .3]) { cyl(.02, .02, .04, M.black, x, 1.68, ZF + .01, 'z', 12); tube([[x, 1.68, ZF + .03], [x + .45, 1.95, ZF + .025]], .007, M.black); tube([[x + .2, 1.8, ZF + .035], [x + .68, 2.12, ZF + .03]], .006, M.dark); }
    // grille: a black stadium with two chrome bars and the star
    const gr = rect(-.66, .74, .66, 1.07, .16, 8);
    add(frontGeo(gr, [], .03, ZF + .02), M.black);
    tube(gr.map(([x, y]) => [x, y, ZF + .027]), .012, M.chrome, {closed: true, bend: .05});
    for (const sd of [-1, 1]) box(.42, .028, .02, M.chrome, sd * .32, .905, ZF + .035, .008);
    torus(.085, .009, M.chrome, 0, .905, ZF + .04, 'z', root, 48);
    for (let k = 0; k < 3; k++) { const b = box(.016, .085, .01, M.chrome, 0, .905, ZF + .042, .003); b.geometry.translate(0, .0425, 0); b.position.y = .905; b.rotation.z = k * 2 * PI / 3; }
    cyl(.045, .05, .025, M.chrome, 0, 1.53, ZF + .01, 'z', 32);   // the round badge on the stripe under the screen
    for (const sd of [-1, 1]) { lamp(.085, sd * .87, 1.1, ZF + .02); cyl(.098, .098, .03, orange, sd * .87, 1.1, ZF + .0, 'z', 40);
      box(.09, .05, .04, M.amber, sd * 1.19, 1.45, ZF - .06, .01);
      box(.12, .07, .05, M.chrome, sd * .88, .38, ZF + .03, .01); box(.1, .05, .02, M.lens, sd * .88, .38, ZF + .056, .008); }
    // bumper and the plate
    box(2.36, .21, .12, M.black, 0, .58, ZF + .06, .03);
    label(.52, .11, (g, w, h) => { g.fillStyle = '#0d0d0d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8d6cf'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#eeece4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * .7}px "Arial Narrow",Arial`; g.fillText('375 252', w / 2, h * .54, w * .88); }, 0, .58, ZF + .122, {px: 512});
    // mirrors on their arms
    for (const sd of [-1, 1]) { tube([[sd * (HW - .02), 2.28, ZF - .1], [sd * 1.42, 2.3, ZF + .02], [sd * 1.42, 2.22, ZF + .02]], .013, M.black, {bend: .05}); tube([[sd * (HW - .02), 1.72, ZF - .1], [sd * 1.42, 1.78, ZF + .02], [sd * 1.42, 1.86, ZF + .02]], .013, M.black, {bend: .05});
      box(.11, .34, .05, M.black, sd * 1.42, 2.04, ZF + .02, .02); box(.09, .3, .006, M.chrome, sd * 1.42, 2.04, ZF - .006, .003); }
  }
  // the cab sides: windows with a sliding pane and seal, door handles, hinges, the step
  for (const sd of [1, -1]) {
    const [z0, z1, y0, y1] = WIN, xo = sd * (HW - .03);
    add(new THREE.PlaneGeometry(z1 - z0 - .02, y1 - y0 - .02), M.glass, xo, (y0 + y1) / 2, (z0 + z1) / 2).rotation.y = PI / 2;
    tube(rect(z0, y0, z1, y1, .07, 4).map(([z, y]) => [sd * (HW + .004), y, z]), .011, M.dark, {closed: true, bend: .02});
    box(.03, y1 - y0, .035, M.black, sd * (HW - .01), (y0 + y1) / 2, ZF - .78, .008);
    box(.03, .03, .14, M.chrome, sd * (HW + .012), 1.42, CABDOOR[0] + .12, .01);
    for (const y of [.75, 2.1]) box(.02, .07, .05, M.black, sd * (HW + .01), y, CABDOOR[1] - .02, .006);
    box(.22, .03, .5, M.black, sd * (HW - .06), .55, (CABDOOR[0] + CABDOOR[1]) / 2, .008);   // step plate
  }
  // ---------- the rear: frame, header lamps, lower panel, underrun, lamps and plate ----------
  {
    const outer = [[-HW, BASE], [HW, BASE], [HW, SIDE_TOP], ...Array.from({length: 7}, (_, i) => { const a = i / 6 * PI / 2; return [HW - RC + Math.cos(a) * RC, SIDE_TOP + Math.sin(a) * RC]; }).slice(1), ...Array.from({length: 7}, (_, i) => { const a = PI / 2 + i / 6 * PI / 2; return [-HW + RC + Math.cos(a) * RC, SIDE_TOP + Math.sin(a) * RC]; }).slice(0, -1), [-HW, SIDE_TOP]];
    add(rearGeo(outer, [rect(-OPEN_X, OPEN_Y[0], OPEN_X, OPEN_Y[1], .01)], .03, ZB), rearM);
    for (const x of [-.75, -.32, .32, .75]) lamp(.03, x * (x > 0 ? 1 : 1), 3.37, ZB - .02, {lensM: Math.abs(x) > .5 ? M.red : M.lens, rings: 1}).rotation.y = PI;
    for (const sd of [-1, 1]) {
      box(.2, .13, .05, M.black, sd * .94, .7, ZB - .02, .01); box(.085, .1, .02, M.red, sd * .985, .7, ZB - .046, .006); box(.085, .1, .02, M.amber, sd * .895, .7, ZB - .046, .006);
      tube([[sd * .62, .98, ZB - .1], [sd * .5, .45, ZB - .02]], .02, M.iron);   // the braces of the step bar
    }
    box(2.2, .06, .1, M.iron, 0, .98, ZB - .08, .01);
    box(2.3, .12, .12, M.iron, 0, .4, ZB - .04, .01);
    box(.34, .12, .015, M.black, .94, .55, ZB - .03, .004);
    label(.32, .1, (g, w, h) => { g.fillStyle = '#e8c21c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3320'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#141414'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * .66}px "Arial Narrow",Arial`; g.fillText('375 252', w / 2, h * .55, w * .88); }, .94, .55, ZB - .04, {ry: PI, px: 384});
    { const t = new THREE.Shape([V2(0, .09), V2(-.08, -.05), V2(.08, -.05)]); const tri = add(new THREE.ShapeGeometry(t), M.red, -.94, .52, ZB - .035); tri.rotation.y = PI; }
    box(.12, .1, .2, M.iron, 0, .48, ZB + .02, .02); torus(.04, .014, M.iron, 0, .48, ZB - .1, 'y');   // tow hitch
  }
  // ---------- rear barn doors: livery outside, aluminium inside; hat-section stiffeners, strap hinges, the locking bar ----------
  for (const sd of [1, -1]) {
    const p = pivot(sd > 0 ? 'rear_door_left_hinge' : 'rear_door_right_hinge', sd * (HW + .1), 0, ZB - .04);   // offset strap hinges, so each door folds flat back against the side, as the rear three-quarter pictures show
    const outlineX = sd > 0 ? [[.004, DOOR_Y[0]], [HW, DOOR_Y[0]], [HW, DOOR_Y[1]], [.004, DOOR_Y[1]]] : [[-HW, DOOR_Y[0]], [-.004, DOOR_Y[0]], [-.004, DOOR_Y[1]], [-HW, DOOR_Y[1]]];
    const og = shift(rearGeo(outlineX, [], .035, ZB - .04), p); add(og, rearM, 0, 0, 0, p);
    const ig = shift(new THREE.BoxGeometry(HW - .05, DOOR_Y[1] - DOOR_Y[0] - .05, .006).translate(sd * HW / 2, (DOOR_Y[0] + DOOR_Y[1]) / 2, ZB - .005 + .002), p); add(ig, alloy, 0, 0, 0, p);
    for (const f of [.3, .72]) { const x = sd * HW * f, g = new RoundedBoxGeometry(.12, DOOR_Y[1] - DOOR_Y[0] - .5, .045, 2, .012).translate(x, (DOOR_Y[0] + DOOR_Y[1]) / 2 - .05, ZB - .062); add(shift(project(g, rearUV), p), rearM, 0, 0, 0, p); }
    for (const y of [1.25, 2.3, 3.12]) { add(shift(new THREE.BoxGeometry(.42, .045, .02).translate(sd * (HW - .14), y, ZB - .055), p), M.iron, 0, 0, 0, p); cyl(.018, .018, .09, M.iron, 0, y, -.015, 'y', 10, p); box(.1, .035, .03, M.iron, sd * (HW + .05), y + .06, ZB - .03, .006); }
    // the locking bar up each door
    add(shift(new THREE.CylinderGeometry(.013, .013, DOOR_Y[1] - DOOR_Y[0] - .1, 10).translate(sd * .1, (DOOR_Y[0] + DOOR_Y[1]) / 2, ZB - .07), p), M.galv, 0, 0, 0, p);
    if (sd > 0) add(shift(new THREE.BoxGeometry(.04, .025, .26).rotateY(PI / 2).translate(.22, 1.42, ZB - .08), p), M.galv, 0, 0, 0, p);
    for (let k = 0; k < 9; k++) add(shift(new THREE.SphereGeometry(.007, 6, 4).translate(sd * (.06 + k * .13), DOOR_Y[1] - .06, ZB - .003), p), M.galv, 0, 0, 0, p);
  }
  // ---------- inside the box ----------
  {
    const zi0 = ZB + .02, zi1 = BH, zl = zi1 - zi0, zm = (zi0 + zi1) / 2;
    treadBox(2 * OPEN_X + .06, .05, zl, 0, FLOOR - .025, zm);   // the floor
    for (const sd of [-1, 1]) {
      const wall = (z0, z1, y0, y1) => box(.02, y1 - y0, z1 - z0, wallM, sd * (HW - .035), (y0 + y1) / 2, (z0 + z1) / 2, .004);
      if (sd > 0) { wall(zi0, CREW[0] - .01, FLOOR, TOP - .1); wall(CREW[1] + .01, zi1, FLOOR, TOP - .1); wall(CREW[0] - .01, CREW[1] + .01, CREW[3] + .01, TOP - .1); }   // open at the crew door
      else wall(zi0, zi1, FLOOR, TOP - .1);
      // pegboard with tools on the lower walls, ahead of the crew door
      box(.012, .9, 2.3, peg, sd * (HW - .05), FLOOR + .85, BH - 1.4, .003);
      // racks of spare race wheels standing in slots on the upper deck
      for (let k = 0; k < 5; k++) { const z = ZB + .55 + k * .34, x = sd * .86, yc = DECK + .31;
        cyl(.31, .31, .26, M.rubber, x, yc, z, 'z', lo() ? 24 : 40); cyl(.22, .22, .265, M.alloy, x, yc, z, 'z', lo() ? 18 : 30); cyl(.06, .06, .28, M.dark, x, yc, z, 'z', 12); }
      box(.04, .06, 1.9, M.iron, sd * .62, DECK + .03, ZB + 1.25, .01); box(.04, .06, 1.9, M.iron, sd * 1.12, DECK + .03, ZB + 1.25, .01);
    }
    box(2 * HW - .06, .02, zl, wallM, 0, TOP - .1, zm, .004);   // ceiling
    box(2 * HW - .06, TOP - .1 - FLOOR, .03, wallM, 0, (TOP - .1 + FLOOR) / 2, BH, .004);   // bulkhead
    // the upper deck: tread plate on cross beams
    const dz0 = ZB + .04, dz1 = ZB + 4.8;
    treadBox(2 * OPEN_X - .02, .05, dz1 - dz0, 0, DECK - .025, (dz0 + dz1) / 2);
    for (let z = dz0 + .2; z < dz1; z += .8) box(2 * OPEN_X, .1, .06, M.iron, 0, DECK - .1, z, .005);
    // warm strip lights: two rows under the roof, two under the deck
    for (const sd of [-1, 1]) { for (let z = ZB + .6; z < BH - .4; z += 1.6) box(.05, .025, 1.15, glow, sd * .7, TOP - .125, z, .008);
      for (let z = dz0 + .5; z < dz1 - .4; z += 1.5) box(.05, .025, 1.1, glow, sd * .75, DECK - .17, z, .008); }
    // tool cabinets against the bulkhead and a bench along the right wall
    for (const [x, w] of [[-.75, .7], [.05, .62], [.75, .6]]) { const hgt = x > .5 ? 1.0 : .92, z = BH - .3;
      box(w, hgt, .5, x < 0 ? cab : grey, x, FLOOR + hgt / 2 + .07, z, .015);
      for (let k = 0; k < 6; k++) { const y = FLOOR + .2 + k * (hgt - .1) / 6; box(w - .06, .004, .01, M.dark, x, y, z + .252, .001); box(w * .5, .018, .02, M.chrome, x, y + .06, z + .262, .004); }
      for (const dx of [-.5, .5]) cyl(.035, .035, .03, M.rubber, x + dx * (w - .1), FLOOR + .035, z + .15, 'x', 12); }
    box(.55, .08, 2.2, grey, -(HW - .33), FLOOR + .9, BH - 2.2, .01); box(.5, .82, .04, grey, -(HW - .33), FLOOR + .45, BH - 1.1, .01);
    box(.3, .2, .45, cab, -(HW - .33), FLOOR + 1.04, BH - 2.6, .02);   // a tool box on the bench
    // steps up inside the crew door
    for (let k = 0; k < 2; k++) treadBox(.48 - k * .12, .04, .66, HW - .24 - k * .12, .73 + k * .21, (CREW[0] + CREW[1]) / 2);
    // the lockers' boxes under the floor
    for (const [z0, z1, y0, y1] of LOCKERS) { const zc = (z0 + z1) / 2, w = z1 - z0;
      box(.6, .01, w, wallM, HW - .32, y0 - .005, zc, .002); box(.6, .01, w, wallM, HW - .32, y1 + .005, zc, .002); box(.01, y1 - y0, w, wallM, HW - .62, (y0 + y1) / 2, zc, .002);
      for (const z of [z0, z1]) box(.6, y1 - y0, .01, wallM, HW - .32, (y0 + y1) / 2, z, .002); }
    // and what is in them: spare wheels; extinguishers and cans; tools; jerry cans; hoses and tool trays
    { const [z0, z1] = LOCKERS[0]; for (const f of [.27, .73]) { const z = z0 + (z1 - z0) * f; cyl(.27, .27, .22, M.rubber, HW - .35, .755, z, 'x', 36); cyl(.19, .19, .225, M.alloy, HW - .35, .755, z, 'x', 30); cyl(.05, .05, .23, M.dark, HW - .35, .755, z, 'x', 12); } }
    { const [z0, z1] = LOCKERS[1], red = phys({color: 0xb51d18, roughness: .35, clearcoat: .6}); for (let k = 0; k < 3; k++) { const z = z0 + .14 + k * .16; cyl(.065, .065, .42, red, HW - .2, .69, z, 'y', 20); cyl(.02, .02, .06, M.black, HW - .2, .93, z, 'y', 10); box(.03, .02, .1, M.black, HW - .2, .96, z + .03, .005); }
      for (let k = 0; k < 2; k++) box(.18, .34, .26, k ? phys({color: 0xd0a21a, roughness: .45}) : red, HW - .42, .65, z1 - .2 - k * .3, .02); cyl(.06, .06, .2, phys({color: 0x2c5aa0, roughness: .4}), HW - .2, .58, z1 - .12, 'y', 16); }
    { const [z0, z1] = LOCKERS[2]; box(.42, .2, .5, grey, HW - .3, .58, z0 + .3, .015); box(.34, .14, .36, cab, HW - .28, .55, z1 - .28, .015); for (let k = 0; k < 5; k++) box(.18, .012, .025, M.chrome, HW - .2, .695, z0 + .12 + k * .06, .004); box(.5, .015, .9, wallM, HW - .32, .82, (z0 + z1) / 2, .003); for (let k = 0; k < 4; k++) box(.3, .1, .14, k % 2 ? grey : cab, HW - .3, .885, z0 + .2 + k * .2, .01); }
    { const [z0, z1] = LOCKERS[3]; for (let k = 0; k < 3; k++) box(.17, .34, .25, k === 1 ? phys({color: 0x3a5a2c, roughness: .5}) : phys({color: 0xa32a1c, roughness: .45}), HW - .3, .65, z0 + .17 + k * .27, .02); }
    { const [z0, z1] = LOCKERS[4]; torus(.18, .03, M.rubber, HW - .32, .55, (z0 + z1) / 2, 'y'); torus(.13, .03, M.rubber, HW - .32, .6, (z0 + z1) / 2, 'y'); box(.36, .1, .3, grey, HW - .3, .9, z0 + .2, .01); }
  }
  // ---------- the crew door and the locker flaps (hinged, livery outside) ----------
  {
    const [z0, z1, y0, y1] = CREW, p = pivot('crew_door_pivot', HW + .01, 0, z1 - .006);
    add(shift(sideGeo(1, rect(z0 + .006, y0 + .006, z1 - .006, y1 - .006, .03, 3), [], .035, HW + .006), p), sideM[0], 0, 0, 0, p);
    add(shift(new THREE.BoxGeometry(.006, y1 - y0 - .06, z1 - z0 - .06).translate(HW - .03, (y0 + y1) / 2, (z0 + z1) / 2), p), alloy, 0, 0, 0, p);
    add(shift(new THREE.BoxGeometry(.03, .03, .13).translate(HW + .02, 1.3, z0 + .1), p), M.chrome, 0, 0, 0, p);
    for (const y of [.75, 1.45, 2.15]) cyl(.014, .014, .1, M.iron, 0, y, 0, 'y', 8, p);
    LOCKERS.forEach(([a, b, c, d], k) => { const f = pivot('locker_flap_0' + (k + 1), HW + .012, c + .006, 0);
      add(shift(sideGeo(1, rect(a + .006, c + .006, b - .006, d - .006, .02, 2), [], .03, HW + .008), f), sideM[0], 0, 0, 0, f);
      add(shift(new THREE.BoxGeometry(.004, d - c - .04, b - a - .04).translate(HW - .024, (c + d) / 2, (a + b) / 2), f), alloy, 0, 0, 0, f);
      cyl(.01, .01, b - a - .1, M.iron, 0, 0, (a + b) / 2, 'z', 8, f);
      for (const t of [.2, .8]) add(shift(new THREE.BoxGeometry(.025, .03, .07).translate(HW + .022, d - .06, a + (b - a) * t), f), M.chrome, 0, 0, 0, f); });
  }
  // ---------- the ramps: aluminium tread plate on channel rails, hinged on the step bar, propped near the top ----------
  const rampLegs = [];
  for (const sd of [1, -1]) {
    const p = pivot(sd > 0 ? 'ramp_left_hinge' : 'ramp_right_hinge', sd * RAMP_X, FLOOR + .005, ZB + .03);
    cyl(.025, .025, RAMP_W, M.alloy, 0, 0, 0, 'x', 14, p);
    treadBox(RAMP_W - .04, .025, RAMP_L, 0, -.02, -RAMP_L / 2, p);
    for (const s of [-1, 1]) box(.025, .09, RAMP_L, M.alloy, s * (RAMP_W / 2 - .012), -.05, -RAMP_L / 2, .006, p);
    for (let z = -.4; z > -RAMP_L; z -= .55) box(RAMP_W - .05, .05, .03, M.alloy, 0, -.06, z, .005, p);
    box(RAMP_W, .012, .14, M.alloy, 0, -.03, -RAMP_L + .03, .003, p).rotation.x = .25;   // the toe plate
    const legs = new THREE.Group(); legs.position.set(0, -.08, -1.25); p.add(legs); rampLegs.push(legs);
    for (const s of [-1, 1]) { cyl(.022, .022, 1, M.galv, s * (RAMP_W / 2 - .03), -.5, 0, 'y', 12, legs); box(.1, .012, .1, M.iron, s * (RAMP_W / 2 - .03), -1, 0, .004, legs); }
    box(RAMP_W - .06, .025, .025, M.galv, 0, -.5, 0, .005, legs);
    // the deck's own short ramps, folded down at its rear edge
    const u = pivot(sd > 0 ? 'upper_ramp_left_hinge' : 'upper_ramp_right_hinge', sd * RAMP_X, DECK, ZB + .06);
    treadBox(RAMP_W - .04, .02, .85, 0, -.012, -.425, u); for (const s of [-1, 1]) box(.02, .06, .85, M.alloy, s * (RAMP_W / 2 - .012), -.03, -.425, .005, u);
  }
  // ---------- the cab inside: seats, the big flat wheel on the left, dash and dials, the gear lever ----------
  {
    box(2 * HW - .08, .05, 1.5, M.trim, 0, .78, ZF - .85, .01);
    // the lining: painted steel inside the front and the cab sides (with the window openings), a headlining over the seats
    const lining = phys({color: 0x8d9089, roughness: .55, metalness: .3}), head = phys({color: 0xcfc9b8, roughness: .85});
    add(frontGeo(rect(-(HW - .05), .8, HW - .05, FRONT_TOP - .04), [rect(-1.07, 1.63, 1.07, 2.47, .1, 5)], .012, ZF - .032), lining);
    for (const sd of [1, -1]) add(sideGeo(sd, rect(BH + .03, .8, ZF - RC, FRONT_TOP - .04), [z2(WIN, .07)], .012, HW - .032), lining);
    box(2 * HW - .1, .03, ZF - BH - .1, head, 0, FRONT_TOP - .06, (ZF + BH) / 2, .01);
    box(2 * HW - .08, FLOOR - .78 + .1, .5, M.trim, 0, (FLOOR + .78) / 2, BH + .25, .01);   // the step up to the bulkhead (over the engine)
    box(2.3, .26, .32, dash, 0, 1.48, ZF - .2, .03);
    for (const x of [.42, .6, .78]) { const c = add(new THREE.CircleGeometry(.045, 24), M.dark, x, 1.56, ZF - .355); c.rotation.x = -.6; c.rotation.y = PI; torus(.047, .005, M.chrome, x, 1.56, ZF - .356).rotation.x = -.6; }
    const steer = new THREE.Group(); steer.position.set(.58, 1.58, ZF - .62); steer.rotation.x = -2.09; root.add(steer);
    torus(.24, .014, M.black, 0, 0, 0, 'z', steer, 64); for (const a of [PI / 2, PI * 7 / 6, PI * 11 / 6]) box(.22, .016, .012, M.black, Math.cos(a) * .11, Math.sin(a) * .11, 0, .004, steer).rotation.z = a; cyl(.045, .045, .04, M.black, 0, 0, 0, 'z', 20, steer); cyl(.03, .03, .7, M.black, 0, 0, -.35, 'z', 12, steer);
    for (const [x, w] of [[.58, .55], [-.5, .9]]) { box(w, .16, .5, seatM, x, 1.02, ZF - 1.1, .05); box(w, .6, .12, seatM, x, 1.38, ZF - 1.38, .05).rotation.x = -.12; box(w * .9, .25, .4, M.trim, x, .9, ZF - 1.1, .02); }
    tube([[.12, .8, ZF - .85], [.1, 1.3, ZF - .95]], .012, M.black); add(new THREE.SphereGeometry(.03, 14, 10), M.black, .1, 1.31, ZF - .95);
    box(2 * HW - .1, FLOOR + 1.0 - .9, .03, M.trim, 0, 1.9, BH + .02, .01);
  }
  // ---------- running gear: chassis rails, axles on leaf springs, the exhaust, the wheels ----------
  for (const sd of [-1, 1]) {
    box(.1, .22, ZF - ZB - .5, M.iron, sd * .48, .66, (ZF + ZB) / 2 - .1, .01);
    for (const ax of [AXF, AXR]) for (let k = 0; k < 4; k++) tube([[sd * .62, .56 - k * .02, ax + .7 - k * .1], [sd * .62, .43 - k * .02, ax], [sd * .62, .56 - k * .02, ax - .7 + k * .1]], .01, M.iron, {bend: .4, cap: false});
  }
  box(1.7, .1, .1, M.iron, 0, .45, AXF, .01); cyl(.075, .075, 1.75, M.iron, 0, TR, AXR, 'x', 16); { const s = add(new THREE.SphereGeometry(.18, 20, 14), M.iron, 0, TR, AXR); s.scale.set(1, 1, .8); }
  cyl(.04, .04, 5.5, M.iron, 0, .55, (AXF + AXR) / 2, 'z', 12);
  tube([[-.3, .7, AXF - .8], [-.7, .42, AXF - 1.4], [-.9, .4, AXF - 2.6]], .045, M.iron, {bend: .3});
  box(.7, .3, .9, M.iron, 0, .72, AXF - .2, .05);
  const wheels = [];
  const wf = wheel(M, K, false, true), wr = wheel(M, K, true, false);
  for (const sd of [-1, 1]) for (const [w, z, x] of [[wf, AXF, 1.02], [wr, AXR, .965]]) { const c = w.clone(); c.position.set(sd * x, TR, z); if (sd < 0) c.rotation.y = PI; root.add(c); wheels.push({node: c, of: w, front: z === AXF, r: TR}); }
  wf.removeFromParent(); wr.removeFromParent();

  // ---------- pose: 0 closed and travelling, 1 open in the paddock ----------
  const rampDrop = -Math.asin((FLOOR + .01) / (RAMP_L - .05));
  const pose = t => {
    const e = smooth(Math.min(1, Math.max(0, t)));
    nodes.rear_door_left_hinge.rotation.y = -4.62 * e; nodes.rear_door_right_hinge.rotation.y = 4.62 * e;
    for (const n of ['ramp_left_hinge', 'ramp_right_hinge']) nodes[n].rotation.x = PI + (rampDrop - PI) * e;   // stowed upside down on the floor, swung out and down
    for (const legs of rampLegs) { legs.visible = e > .98; legs.rotation.x = -rampDrop; legs.scale.y = FLOOR + .005 - .08 * Math.cos(rampDrop) + 1.25 * Math.sin(rampDrop); }
    for (const n of ['upper_ramp_left_hinge', 'upper_ramp_right_hinge']) nodes[n].rotation.x = PI / 2 + (-.55 - PI / 2) * e;
    nodes.crew_door_pivot.rotation.y = -1.62 * e;   // hinged at its front edge: from behind you see its bare inside, as in the pictures
    for (let k = 1; k <= 5; k++) nodes['locker_flap_0' + k].rotation.z = -2.0 * e;
  };
  const open = opt.open ?? (opt.paint !== 'closed');
  pose(open ? 1 : 0);
  return {root, nodes, pose, wheels, name: 'GULF · JW AUTOMOTIVE TRANSPORTER', sub: '1970–71 race-car transporter · ' + (open ? 'open in the paddock, ramps down' : 'closed for the road'),
    length: open ? 13.2 : 11.2, height: TOP, centre: 1.7, cockpit: {eye: [.58, 2.12, ZF - 1.05], look: [.4, 1.7, ZF + 6], fov: 70}};
}
