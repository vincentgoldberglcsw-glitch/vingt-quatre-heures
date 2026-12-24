// Land Rover Defender 130 Tdi double cab, built from the owner's street photos (Brooklyn, 7 Dec 2026): an expedition truck with a brushed-aluminium canopy on the bed.
// Flat riveted panels in dark green with a white cab roof, chequer plate on the wing tops and sills, black arch flares, a snorkel up the left screen pillar, a black
// A-frame bull bar with two big spot lamps, round headlamps with the small lamps beside them, a split screen with the vents under it, square mirrors on arms; a black
// rack over the cab and a tubular cage over the canopy carrying a hard-shell roof-top tent, hard cases and a soft bag; the spare in a black cover on the tail, upright
// lamp clusters and mud flaps; plain black steel wheels on chunky all-terrain tyres. Right-hand drive, grey cloth seats, a flat dash and a big four-spoke wheel.
// The plates are invented and the owner's sticker is left off. Paint 'green' (white roof, as photographed), 'sand' or 'white'.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, rnd} from './kit.js';

const TR = .4, WX = .745, ZF = 1.45, ZR = -1.78, W = .83;
// body, roof
const COL = {green: [0x1b3426, 0xe8e5da], sand: [0xb19c74, 0xe8e5da], white: [0xe6e5de, 0xe6e5de], silver: [0xa7abb0, 0xc9ccd0], slate: [0x3f464e, 0xc9ccd0]};
// a Defender arch: a flattened half-round from the front foot over to the rear foot
const arch = (zc, hw, h, y0, n = 16) => Array.from({length: n + 1}, (_, i) => { const t = i / n * PI, c = Math.cos(t), s = Math.sin(t); return [zc + hw * Math.sign(c) * Math.abs(c) ** .82, y0 + h * s ** .72]; });

function wheel(M, K, steel) {
  const g = new THREE.Group();
  const T = tyreParts([[-.09, .215], [-.11, .25], [-.12, .3], [-.117, .352], [-.103, .383], [-.065, .397], [0, .4], [.065, .397], [.103, .383], [.117, .352], [.12, .3], [.11, .25], [.09, .215]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  // all-terrain tread: two staggered rows of big blocks across the crown, notched shoulder blocks that wrap over the edge
  const lugs = [], N = 34, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d;
    for (const [s0, s1, o, w] of [[.31, .485, 0, .72], [.515, .69, .5, .72], [.2, .3, .45, .62], [.7, .8, .05, .62]]) lugs.push(T.block([[a + o * d, s0], [a + (o + w) * d, s0], [a + (o + w) * d, s1], [a + o * d, s1]], s0 < .3 || s0 > .69 ? .012 : .015, {nu: 3, nv: 3, ch: .12})); }
  K.add(T.merge(lugs), M.rubber, 0, 0, 0, g);
  // the pressed steel wheel: a deep well, a flat dish with a ring of small holes, the studs and a raised centre
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 64).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.214, -.09], [.204, -.08], [.197, 0], [.203, .07], [.216, .078], [.216, .088], [.2, .09], [.188, .074], [.182, .045], [.165, .036], [.14, .046], [.11, .058], [.09, .06], [.001, .06]], steel);
  for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + .2; K.add(new THREE.CircleGeometry(.016, 16), M.dark, .0425, Math.cos(a) * .153, Math.sin(a) * .153, g).rotation.y = PI / 2; }
  lathe([[.078, .06], [.074, .09], [.058, .104], [.025, .11], [.001, .111]], steel);
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; K.cyl(.012, .012, .03, M.iron, .075, Math.cos(a) * .102, Math.sin(a) * .102, 'x', 6, g); }
  return g;
}

// diamond chequer plate, as a colour map and a bump map
const chqTex = (rx, ry, srgb = true) => canvasTex(64, 64, g => { g.fillStyle = srgb ? '#8c8f8e' : '#202020'; g.fillRect(0, 0, 64, 64);
  for (const [x, y, a] of [[16, 16, .6], [48, 48, .6], [48, 16, -.6], [16, 48, -.6]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = srgb ? '#e4e6e4' : '#f0f0f0'; g.beginPath(); g.ellipse(0, 0, 11, 3, 0, 0, 7); g.fill(); g.restore(); } }, {srgb, repeat: [rx, ry]});
const plateTex = (yellow, txt) => (g, w, h) => { g.fillStyle = yellow ? '#f2c514' : '#f4f3ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1a1a'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#141414'; g.font = `bold ${h * .6}px "Arial Narrow", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h * .54); };

export function build(M, {paint = 'green'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, plate, prism, slab, rivets, lamp, label} = K;
  if (!COL[paint]) paint = 'green';
  const [hex, rh] = COL[paint];
  const body = phys({color: hex, roughness: .3, metalness: paint === 'green' ? .35 : .1, clearcoat: .85, clearcoatRoughness: .14}),
    roof = phys({color: rh, roughness: .34, metalness: .05, clearcoat: .6, clearcoatRoughness: .2}),
    flare = phys({color: 0x151616, roughness: .8, envMapIntensity: .4}),
    satin = phys({color: 0x101112, roughness: .52, metalness: .35}),
    shell = phys({color: 0x0f1011, roughness: .25, metalness: .2, clearcoat: .7}),
    case_ = phys({color: 0x161718, roughness: .7, map: grain('#d0d0d0', ['rgba(255,255,255,.12)', 'rgba(0,0,0,.18)'], 3000, 1.5, {repeat: [2, 2]})}),
    bag = phys({color: 0x55575a, roughness: .95, sheen: .4, sheenColor: 0x8a8c90}),
    grey = phys({color: 0x6e7172, roughness: .45, metalness: .5}),
    chq = (rx, ry) => phys({color: 0xd0d3d2, metalness: .8, roughness: .34, map: chqTex(rx, ry), bumpMap: chqTex(rx, ry, false), bumpScale: 2}),
    alu = phys({color: 0xd2d4d2, metalness: .78, roughness: .4, map: canvasTex(256, 256, g => { g.fillStyle = '#c4c7c5'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { g.strokeStyle = rnd() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(60,64,62,.06)'; g.lineWidth = .5 + rnd() * .6; const y = rnd() * 256; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + rnd() * 2 - 1); g.stroke(); } }, {repeat: [2, 1]})});
  const line = (pts, r = .0035, m = M.dark) => tube(pts, r, m, {bend: .02, cap: false});
  // the side of the cab: upright up to the waist, then leaning in to the roof
  const sx = y => y <= 1.32 ? W : W - .13709677419 * (y - 1.32);

  for (const sd of [-1, 1]) {
    const x = v => sd * v, on = (zy, o = .003) => zy.map(([z, y]) => [x(sx(y) + o), y, z]);
    // front wing: flat top, flat face, the arch cut square into it
    prism([[2.16, .62], [2.16, 1.14], [.94, 1.14], [.94, .62], ...arch(ZF, .46, .36, .62).reverse()], x(.44), x(W), body, {r: .09, bev: .045});
    box(.38, .3, .95, M.dark, x(.6), .82, ZF);
    // the cab below the waist, the bed side behind it with its arch
    prism([[.94, .55], [.94, 1.32], [-.98, 1.32], [-.98, .55]], x(.74), x(W), body, {r: .06, bev: .03});
    prism([[-.98, .62], [-.98, 1.31], [-2.7, 1.31], [-2.7, .62], ...arch(ZR, .5, .36, .62).reverse()], x(.74), x(W), body, {r: .07, bev: .035});
    box(.36, .3, 1.0, M.dark, x(.6), .82, ZR); box(.06, .035, 1.72, body, x(.81), 1.33, -1.84, .012);
    // the black flares round both arches
    for (const [zc, hw] of [[ZF, .46], [ZR, .5]]) prism([...arch(zc, hw + .1, .44, .62), ...arch(zc, hw, .36, .62).reverse()], x(W-.015),x(W+.065),flare,{r:.018,bev:.014});
    // above the waist: one panel leaning in, the door glass let into it
    const hole = (z0, z1, zt) => [[z0, 1.42], [zt, 1.85], [z1, 1.85], [z1, 1.42]].map(([z, y]) => [x(sx(y)), y, z]);
    const holes = [hole(.84, .1, .8), hole(-.06, -.74, -.06)];
    plate([[x(sx(1.32)), 1.32, .945], [x(sx(1.94)), 1.94, .865], [x(sx(1.94)), 1.94, -.98], [x(sx(1.32)), 1.32, -.98]], .03, body, {holes, r: .06, hr: .07, bev: .012});
    for (const h of holes) { plate(h.map(p => [p[0] - x(.012), p[1], p[2]]), .004, M.glass, {r: .07, bev: 0}); tube(h.map(p => [p[0] + x(.002), p[1], p[2]]), .007, M.dark, {closed: true, bend: .07}); }
    box(.035, .03, 1.93, body, x(.815), 1.33, -.02, .01);   // the ledge at the waist
    { const b = box(.012, .075, 1.86, roof, x(sx(1.905) + .006), 1.905, -.07, .004); b.rotation.z = sd * .1; }   // the white band between the door glass and the roof
    // shut lines of the four doors, their hinges and handles
    line(on([[.935, .56], [.935, 1.32]]).concat(on([[.935, 1.32], [.86, 1.93]], .0))); line(on([[.035, .56], [.035, 1.32]]).concat(on([[.035, 1.32], [.035, 1.93]], 0)));
    line(on([[.0, .56], [.0, 1.32]]).concat(on([[0, 1.32], [0, 1.93]], 0))); line(on([[-.8, .56], [-.8, 1.32]]).concat(on([[-.8, 1.32], [-.8, 1.93]], 0)));
    line(on([[.935, .565], [-.8, .565]]));
    for (const z of [.91, -.025]) for (const y of [.8, 1.18]) { box(.025, .07, .06, satin, x(W + .012), y, z, .008); cyl(.012, .012, .085, satin, x(W + .022), y, z + .02, 'y', 10); }
    for (const z of [.12, -.72]) { box(.02, .035, .12, M.alloy, x(W + .01), 1.2, z, .01); box(.012, .025, .03, M.black, x(W + .02), 1.2, z + .04, .005); }
    // chequer plate along the sill and over the top of the wing, with rivets
    box(.04, .11, 1.92, chq(24, 1), x(W + .02), .6, -.02, .006); rivets([[x(W + .041), .6, .92], [x(W + .041), .6, -.96]], .16, .006, M.alloy, [sd, 0, 0]);
    box(.36, .008, .95, chq(4, 10), x(.635), 1.146, 1.5, .003); rivets([[x(.47), 1.152, 1.96], [x(.47), 1.152, 1.04]], .12, .005, M.alloy, [0, 1, 0]); rivets([[x(.8), 1.152, 1.96], [x(.8), 1.152, 1.04]], .12, .005, M.alloy, [0, 1, 0]);
    rivets([[x(W + .002), 1.28, -1.02], [x(W + .002), 1.28, -2.66]], .09, .006, body, [sd, 0, 0]); rivets([[x(W + .002), 1.27, -2.67], [x(W + .002), .66, -2.67]], .08, .006, body, [sd, 0, 0]);
    rivets([[x(W + .002), 1.1, .97], [x(W + .002), .68, .97]], .07, .006, body, [sd, 0, 0]);
    line([[x(W + .003), 1.17, -1.02], [x(W + .003), 1.17, -2.68]], .003, M.dark);   // the swage along the bed side
    // the headlamp in its grey surround on the wing face, the side lamp and indicator outboard of it
    box(.33, .3, .02, grey, x(.635), .88, 2.165, .09);
    { const g = lamp(.088, x(.6), .88, 2.172, {bezel: M.chrome}); g.scale.z = .6; }
    lamp(.028, x(.75), .95, 2.172, {rings: 0}); lamp(.028, x(.75), .8, 2.172, {lensM: M.amber, rings: 0});
    for (let k = 0; k < 3; k++) box(.05, .008, .01, M.dark, x(.75), .855 + k * .016, 2.178, .002);
    // the badge on the wing ahead of the door: a small flag block, 130 and Tdi
    label(.16, .3, (g, w, h) => { const s = w * .52, o = (w - s) / 2; g.fillStyle = '#f2f1ec'; g.fillRect(o, 4, s, s); g.strokeStyle = '#121212'; g.lineWidth = s * .09;
      g.beginPath(); g.moveTo(o, 4); g.lineTo(o + s, 4 + s); g.moveTo(o + s, 4); g.lineTo(o, 4 + s); g.stroke(); g.lineWidth = s * .16; g.beginPath(); g.moveTo(o + s / 2, 4); g.lineTo(o + s / 2, 4 + s); g.moveTo(o, 4 + s / 2); g.lineTo(o + s, 4 + s / 2); g.stroke();
      g.fillStyle = '#f2f1ec'; g.textAlign = 'center'; g.font = `bold ${w * .34}px Arial`; g.fillText('130', w / 2, s + w * .42); g.font = `${w * .2}px Arial`; g.fillText('Tdi', w / 2, h - 10); }, x(W + .004), 1.0, 1.05, {ry: sd * PI / 2, px: 256});
    // the square mirrors on their arms from the front door
    tube([[x(W + .01), 1.42, .86], [x(.93), 1.5, .84], [x(.95), 1.55, .82]], .012, satin, {bend: .04});
    box(.045, .22, .17, satin, x(.99), 1.6, .82, .045); box(.004, .19, .14, M.chrome, x(.99), 1.6, .8, .002).position.z = .79;
    // mud flaps behind each wheel
    box(.26, .3, .012, flare, x(.7), .42, ZF - .6, .004); box(.3, .4, .012, flare, x(.7), .4, ZR - .6, .004);
    // the tail: the end of the bed side with its upright lamp cluster
    box(.1, .36, .03, M.black, x(.77), .92, -2.712, .012);
    for (const [y, m] of [[1.04, M.red], [.92, M.amber], [.8, M.red]]) { const g = lamp(.035, x(.77), y, -2.73, {lensM: m, rings: 0, bezel: M.black}); g.rotation.y = PI; }
  }

  // ---- the nose: the black grille between the wings, the bonnet over it with DEFENDER on its lip, bumper, bull bar, spot lamps and plate
  box(.88, .5, .06, M.dark, 0, .87, 2.12, .01);
  for (let k = 0; k < 9; k++) box(.84, .022, .03, satin, 0, .67 + k * .05, 2.15, .005);
  box(.9, .04, .04, grey, 0, 1.115, 2.155, .01);
  slab([[-.46, 1.11], [.46, 1.11], [.45, 1.18], [.38, 1.225], [.2, 1.245], [-.2, 1.245], [-.38, 1.225], [-.45, 1.18]], .96, 2.16, body, {r: .06, bev: .035});
  label(.5, .045, (g, w, h) => { g.fillStyle = '#b8bbbb'; g.font = `bold ${h * .86}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '6px'; g.fillText('DEFENDER', w / 2, h / 2 + 1); }, 0, 1.15, 2.2);
  box(1.78, .17, .14, satin, 0, .52, 2.24, .05); box(1.2, .14, .2, M.iron, 0, .44, 2.1, .02);
  label(.44, .1, plateTex(false, 'L130 VQH'), -.26, .52, 2.312, {px: 520});
  const _m1 = K.mark();
  // the A-frame bull bar: two posts flaring out to the bumper, a top rail, and the spot lamps on it
  for (const s of [-1, 1]) { tube([[s * .62, .48, 2.33], [s * .45, .62, 2.36], [s * .43, 1.14, 2.36]], .045, satin, {bend: .16}); box(.08, .2, .14, satin, s * .45, .52, 2.3, .015);
    const g = lamp(.1, s * .21, .99, 2.4, {bezel: M.chrome, rings: 2}); cyl(.1, .085, .1, M.black, 0, 0, -.06, 'z', 32, g); tube([[0, -.1, -.03], [0, -.16, -.04]], .015, satin, {par: g});
    for (const a of [0, PI / 2]) { const b = box(.19, .008, .006, M.black, 0, 0, .03, .002, g); b.rotation.z = a + PI / 4; } }
  tube([[-.43, 1.14, 2.36], [.43, 1.14, 2.36]], .045, satin, {cap: false}); box(.88, .05, .05, satin, 0, .84, 2.35, .01);
  K.detach(_m1, 'bull bar');
  // the scuttle under the screen with its two vent flaps, the split screen in its body-coloured frame, wipers
  box(1.6, .65, .05, body, 0, .9, .955, .01); box(1.62, .14, .08, body, 0, 1.29, .975, .015);
  for (const s of [-1, 1]) { box(.34, .07, .02, flare, s * .36, 1.29, 1.02, .008); for (let k = 0; k < 4; k++) box(.3, .006, .01, M.dark, s * .36, 1.27 + k * .013, 1.032, .001); }
  { const zy = y => .941 - (y - 1.35) * .076 / .58, hw = y => sx(y);
    const panes = [-1, 1].map(s => [[s * .035, 1.42], [s * (hw(1.42) - .06), 1.42], [s * (hw(1.86) - .06), 1.86], [s * .035, 1.86]].map(([x, y]) => [x, y, zy(y)]));
    plate([[-hw(1.35),1.35,zy(1.35)],[hw(1.35),1.35,zy(1.35)],[hw(1.93),1.93,zy(1.93)],[-hw(1.93),1.93,zy(1.93)]], .035, body, {holes: panes, r: .07, hr: .06, bev: .012, inside: [0, 1.5, 0]});
    for (const p of panes) { plate(p.map(q => [q[0], q[1], q[2] - .015]), .004, M.glass, {r: .06, bev: 0, inside: [0, 1.5, 0]}); tube(p.map(q => [q[0], q[1], q[2] + .004]), .006, M.dark, {closed: true, bend: .06}); }
    for (const s of [-1, 1]) { const x0 = s * (s < 0 ? .7 : .12); line([[x0, 1.44, zy(1.44) + .03], [x0 + .5, 1.47, zy(1.47) + .03]], .006, M.black); tube([[x0, 1.36, zy(1.36) + .04], [x0, 1.44, zy(1.44) + .03]], .008, M.black, {cap: false}); } }
  const _m2 = K.mark();
  // the snorkel: out of the left wing, up the screen pillar to a ram head above the roof
  { const s = 1; tube([[s * .86, 1.02, 1.02], [s * .87, 1.3, .99], [s * .86, 1.95, .88], [s * .86, 2.13, .86]], .048, satin, {bend: .1});
    for (let k = 0; k < 8; k++) torus(.05, .006, M.black, s * .866, 1.06 + k * .03, 1.01 - k * .003, 'y', undefined, 20);
    for (const y of [1.5, 1.8]) box(.04, .03, .08, satin, s * .815, y, .955 - (y - 1.35) * .18, .008);
    box(.13, .12, .17, satin, s * .86, 2.17, .87, .03); box(.11, .1, .01, M.dark, s * .86, 2.17, .957, .004); }

  K.detach(_m2, 'snorkel');
  // ---- the cab roof in white with its gutters, the cab back, the bed's tail and the plate
  slab([[-.775, 1.925], [.775, 1.925], [.76, 1.98], [.69, 2.025], [.45, 2.055], [-.45, 2.055], [-.69, 2.025], [-.76, 1.98]], -.99, .88, roof, {r: .07, bev: .045});   // a crowned roof, rounded into its sides
  for (const s of [-1, 1]) line([[s * .755, 1.935, .87], [s * .755, 1.935, -1.0]], .008, roof);
  box(1.6, 1.4, .04, body, 0, 1.25, -.985, .01);
  box(1.5, .64, .04, body, 0, .95, -2.69, .012); box(1.52, .04, .07, body, 0, 1.29, -2.69, .01);
  box(1.6, .15, .14, satin, 0, .52, -2.74, .045); cyl(.03, .03, .14, M.iron, 0, .5, -2.84, 'z', 12);
  label(.44, .1, plateTex(true, 'L130 VQH'), -.3, .75, -2.716, {ry: PI, px: 520});

  // ---- the canopy: brushed aluminium, rounded along the top, seams down its sides and a door in its back
  slab([[-.79, 1.31], [.79, 1.31], [.79, 1.77], [.765, 1.865], [.7, 1.93], [.56, 1.965], [-.56, 1.965], [-.7, 1.93], [-.765, 1.865], [-.79, 1.77]], -2.66, -1.03, alu, {r: .06, bev: .045});
  for (const s of [-1, 1]) { for (const z of [-1.58, -2.12]) line([[s * .792, 1.32, z], [s * .792, 1.85, z]], .004, M.alloy); line([[s * .8, 1.33, -1.04], [s * .8, 1.33, -2.65]], .01, M.black); }
  tube([[-.7, 1.35, -2.665], [.7, 1.35, -2.665], [.7, 1.88, -2.665], [-.7, 1.88, -2.665]], .006, M.dark, {closed: true, bend: .04});
  for (const s of [-1, 1]) box(.08, .03, .02, M.black, s * .5, 1.5, -2.672, .006);
  const _m3 = K.mark();
  // the spare in its black cover, on a frame off the tail, with the green oval
  { const g = new THREE.Group(); g.position.set(.34, 1.18, -2.93); K.root.add(g);
    cyl(.405, .405, .2, M.black, 0, 0, 0, 'z', 48, g); torus(.39, .03, M.black, 0, 0, -.1, 'z', g, 48);
    const c = add(new THREE.CircleGeometry(.39, 48), M.black, 0, 0, -.1, g); c.rotation.y = PI;
    label(.2, .1, (q, w, h) => { q.fillStyle = '#1d5a2e'; q.beginPath(); q.ellipse(w / 2, h / 2, w / 2 - 3, h / 2 - 3, 0, 0, 7); q.fill(); q.strokeStyle = '#e8e4d4'; q.lineWidth = 4; q.stroke(); q.fillStyle = '#f2efe2'; q.font = `bold ${h * .28}px Arial`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('LAND ROVER', w / 2, h / 2 + 1); }, -.17, .17, -.103, {ry: PI, px: 256, par: g});
    box(.16, .16, .2, satin, 0, 0, .18, .02, g); }

  K.detach(_m3, 'spare wheel');
  const _m4 = K.mark();
  // ---- the cage over the canopy and the rack over the cab, and what they carry
  const zs = [-1.06, -1.85, -2.66];
  for (const s of [-1, 1]) { for (const z of [-1.45, -2.26]) tube([[s * .84, 1.66, z], [s * .84, 1.31, z]], .016, satin, {cap: false}); for (const y of [1.66, 1.93]) tube([[s * .84, y, -1.06], [s * .84, y, -2.66]], .019, satin, {cap: false}); }
  for (const z of zs) tube([[-.84, 1.31, z], [-.84, 2.12, z], [.84, 2.12, z], [.84, 1.31, z]], .022, satin, {bend: .24, cap: false});   // bent hoops
  for (const s of [-1, 1]) { tube([[s * .72, 2.08, .82], [s * .72, 2.08, -1.06]], .016, satin, {cap: false}); for (const z of [.78, .2, -.4, -.95]) box(.05, .1, .04, satin, s * .74, 2.03, z, .008); }
  for (let k = 0; k < 9; k++) box(1.44, .018, .04, satin, 0, 2.08, .78 - k * .22, .006);
  // the roof-top tent: a long black hard shell on the cage, ribbed lid, clamps along its sides
  box(1.5, .22, 2.05, shell, 0, 2.24, -1.78, .11);
  for (const x of [-.45, -.15, .15, .45]) box(.08, .015, 1.9, shell, x, 2.345, -1.78, .006);
  for (const s of [-1, 1]) for (const z of [-1.1, -2.46]) box(.03, .08, .05, M.alloy, s * .755, 2.2, z, .006);
  label(.34, .06, (g, w, h) => { g.fillStyle = '#e6e6e2'; g.fillRect(0, 0, w, h); g.fillStyle = '#121212'; g.font = `bold ${h * .7}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ROOF TENT', w / 2, h / 2 + 1); }, .76, 2.24, -1.3, {ry: PI / 2, px: 256});
  // two hard cases on the cab rack, with latches and a label, and the soft bag behind them
  for (const [w, h, d, x, z] of [[.66, .3, .46, .12, .45], [.5, .27, .4, -.36, -.12]]) { box(w, h, d, case_, x, 2.09 + h / 2, z, .08);
    for (const s of [-1, 1]) box(.07, .06, .02, M.black, x + s * w * .28, 2.09 + h * .6, z + d / 2 + .006, .008);
    box(.14, .04, .004, phys({color: 0xd8d8d2, roughness: .5}), x, 2.09 + h * .8, z + d / 2 + .003, .002); }
  box(.95, .2, .36, bag, -.05, 2.19, -.72, .1); for (const s of [-1, 1]) box(.03, .205, .37, M.black, s * .3, 2.19, -.72, .006);

  K.detach(_m4, 'roof tent and cases');
  // ---- underneath: chassis rails, axles, diffs
  for (const s of [-1, 1]) box(.1, .16, 4.9, satin, s * .43, .52, -.25, .01);
  for (const z of [ZF, ZR]) { cyl(.06, .06, 1.42, M.iron, 0, TR, z, 'x', 14); add(new THREE.SphereGeometry(.15, 20, 14), M.iron, .15, TR, z); }
  box(1.5, .06, 3.3, M.dark, 0, .6, -.9, .01);

  // ---- inside: grey cloth seats, a flat dash with a hooded pair of dials before the driver (right-hand drive), gear levers, the big four-spoke wheel
  const cloth = phys({color: 0x62656a, roughness: .9, sheen: .5, sheenColor: 0x9a9da2, map: grain('#d4d4d4', ['rgba(255,255,255,.12)', 'rgba(0,0,0,.16)'], 4000, 2, {repeat: [3, 3]})}),
    dashM = phys({color: 0x2a2c2e, roughness: .75}), mat = phys({color: 0x18191a, roughness: .95});
  box(1.56, .03, 1.9, mat, 0, .74, -.03, .005);
  for (const x of [-.4, .4]) { box(.5, .14, .5, cloth, x, .97, .05, .05); const b = new THREE.Group(); b.position.set(x, 1.3, -.2); b.rotation.x = -.14; K.root.add(b);
    box(.5, .6, .13, cloth, 0, 0, 0, .05, b); box(.28, .17, .1, cloth, 0, .4, -.01, .04, b); }
  box(1.4, .14, .48, cloth, 0, .99, -.64, .05); box(1.4, .55, .13, cloth, 0, 1.32, -.88, .05);
  box(.26, .28, .52, dashM, 0, .9, .05, .04);
  box(1.58, .14, .3, dashM, 0, 1.26, .8, .02); box(1.5, .4, .08, dashM, 0, 1.0, .9, .02);
  box(.38, .15, .16, dashM, -.4, 1.38, .76, .03);
  for (const dx of [-.08, .08]) { const tex = canvasTex(128, 128, g => { g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#e8e6da'; for (let i = 0; i <= 20; i++) { const a = PI * .75 + i / 20 * PI * 1.5; g.lineWidth = i % 5 ? 1.5 : 3.5; g.beginPath(); g.moveTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.lineTo(64 + Math.cos(a) * (i % 5 ? 50 : 44), 64 + Math.sin(a) * (i % 5 ? 50 : 44)); g.stroke(); } g.strokeStyle = '#e8641c'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 - 40, 64 + 20); g.stroke(); });
    add(new THREE.CircleGeometry(.055, 32), new THREE.MeshStandardMaterial({map: tex, roughness: .4, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .3}), -.4 + dx, 1.38, .678).rotation.y = PI; }
  for (const [x, l] of [[-.05, .36], [.07, .3]]) { tube([[x, .92, .4], [x + .02, .92 + l, .3]], .01, M.black); add(new THREE.SphereGeometry(.025, 14, 10), M.black, x + .02, .92 + l, .3); }
  const helm = new THREE.Group(); { const w = helm; w.position.set(-.4, 1.45, .56); w.rotation.x = .5; K.root.add(w); torus(.2, .016, M.black, 0, 0, 0, 'z', w, 72);
    for (const a of [PI / 4, 3 * PI / 4, -PI / 4, -3 * PI / 4]) { const s = box(.19, .028, .01, M.black, Math.cos(a) * .1, Math.sin(a) * .1, 0, .004, w); s.rotation.z = a; }
    cyl(.06, .06, .04, M.black, 0, 0, -.005, 'z', 28, w); cyl(.026, .03, .3, M.black, 0, 0, .16, 'z', 16, w); }

  const steel = phys({color: 0x0d0e0f, roughness: .5, metalness: .4, clearcoat: .3});
  const w = wheel(M, K, steel), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * WX, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  // the tyre inside the spare's cover is not drawn; the cover is the whole of it
  return {root: K.root, wheels, steer: helm, name: 'LAND ROVER DEFENDER 130', sub: '1996 · 2.5 Tdi · from your photos · ' + paint, length: 5.4, height: 2.4, centre: 1.15,
    cockpit: {eye: [-.4, 1.74, -.08], look: [-.4, 1.5, 3], fov: 74}};
}
