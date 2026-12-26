// VEH_ALM_BigfootTrike_001: the owner's yellow toy trike with Bigfoot aboard. NEW: in Alameda's traffic (js/world/toy-traffic.js) and riding laps at Dylan's (js/dirt/bigfoot.js); not a car you can choose.
// Built from one photo (assets/archive/bigfoot-trike.jpg). Not visible there, so proposed: rear wheels, tail end, underside, left badge.
import * as THREE from 'three';
import {PI, phys, makeKit, tyreParts, canvasTex} from './kit.js';
import {sculptSteps, drain, sticker, smin, smax, ball, box, limb, outline, keys, noise, clamp, mix} from './sculpt.js';

const {abs, max, min, hypot} = Math, AX = 1.14, TR = .25, RZ = -.98, RX = .3, RR = .19;
const lin = hex => new THREE.Color(hex).toArray();

// ---------- the yellow moulding ----------
const hullW = keys([[-1.5, .14], [-1.2, .25], [-.6, .37], [-.1, .425], [.3, .385], [.65, .265], [.95, .17], [1.3, .16]]), deck = keys([[-1.5, .5], [-1, .52], [-.4, .33], [.1, .33], [.22, .385], [.5, .39], [.95, .4]]), keel = keys([[-1.5, .4], [-1.1, .2], [-.6, .1], [0, .07], [.6, .08], [1, .11]]);
const fin = outline([[.27, .955], [.33, .965], [.6, .79], [.86, .6], [1.0, .44], [.95, .2], [.3, .2], [.36, .56], [.375, .7], [.33, .84]]);
const tower = outline([[-.37, 1.05], [-.45, 1.075], [-.9, 1.11], [-1.0, .97], [-.95, .86], [-1.12, .75], [-1.5, .62], [-1.46, .42], [-1.0, .25], [-.33, .25]]);
const arm = outline([[.7, .46], [.93, .44], [1.24, .345], [1.255, .325], [1.2, .16], [1.15, .15], [.92, .115], [.7, .11]]);
const POD = {x: .455, y: .415, r: .145, z0: -1.46, z1: -.33};
const mouth = (y, z) => z - (POD.z1 - .02 + (POD.y - y) * -.34);         // the pod's opening leans back towards the bottom
const bucket = (ax, y, z) => smin(box(ax, y, z, 0, .77, -.36, .215, .33, .125, .07), box(ax, y, z, 0, .47, -.17, .215, .135, .2, .07), .05);
function yellow(X, y, z) {
  const x = abs(X), t = clamp((y - keel(z)) / .28), w = hullW(z) * mix(.8, 1, t);
  let d = smax(smax(x - w, keel(z) - y, .09), smax(y - deck(z), max(z - 1.0, -1.5 - z), .05), .05);
  // central fin: a sharp ridge at the top, spreading down to the deck, with a flat sloping face
  const ridge = .965 - .6 * max(0, z - .33), fw = .036 + .07 * clamp((z - .32) / .4) + .17 * clamp((ridge + .02 - y) / .5);
  d = smin(d, smax(fin(z, y), x - fw, .03), .035);
  d = smin(d, smax(tower(z, y), x - mix(.325, .205, clamp((y - .3) / .8)) * mix(1, .9, clamp((-.9 - z) / .5)), .045), .06);
  // side pods, hollow at the front
  const pr = POD.r * mix(.72, 1, clamp((z - POD.z0) / .4)), rr = hypot(x - POD.x, y - POD.y), pod = smax(rr - pr, max(POD.z0 - z, mouth(y, z)), z < -1.2 ? .12 : .015);
  d = smin(d, pod, .09); d = smax(d, -max(rr - .12, -.72 - z), .008);
  // fork arms either side of the wheel, with a pierced boss on each
  d = smin(d, smax(arm(z, y), abs(x - .128) - .032, .012), .05);
  d = max(d, -box(x, y, z, 0, .3, 1.2, .094, .5, .315, .02));
  d = smax(d, -(bucket(x, y, z) - .02), .01);
  return max(d, -max(hypot(y - RR, z - RZ) - RR - .03, abs(x - RX) - .075, y - .37));
}

// ---------- the brown seat shell ----------
const seatSide = outline([[-.4, 1.03], [-.345, 1.03], [-.325, .5], [-.27, .405], [-.05, .365], [.12, .375], [.15, .34], [.12, .3], [-.4, .3]]);
const seatShape = (X, y, z) => { const x = abs(X), w = mix(.345, .225, clamp((y - .3) / .75)); return smax(min(smax(seatSide(z, y), x - w, .02), smax(bucket(x, y, z) - .034, max(min(z + .345, y - .36), y - 1.02), .015)), -bucket(x, y, z), .012); };

// ---------- Bigfoot ----------
const J = {hip: [.105, .5, -.14], knee: [.2, .6, .3], heel: [.225, .37, .7], ball: [.235, .5, .81], toe: [.24, .625, .89], sho: [.187, 1.07, -.17], elb: [.3, .8, -.1], wri: [.2, .87, .2], hand: [.145, .905, .31]};
// sculpted fur: ridges that run along (a, b are across, l is along)
const lay = (a, b, l) => { const w = noise(a * 8, b * 8, l * 6) * 2.6; return 1 - abs(noise(a * 58 + w, b * 58, l * 8 + w) * 2 - 1) - .5 + (noise(a * 105, b * 105 + w, l * 15) - .5) * .7; };
const strand = (x, y, z, s) => { const t = clamp((z + .03) / .09) * clamp((1.0 - y) / .06); return s * (t <= 0 ? lay(x, z, y) : t >= 1 ? lay(x, y - z * .25, z) : mix(lay(x, z, y), lay(x, y - z * .25, z), t)); };
function figure(X, y, z) {
  const x = abs(X);
  let d = smin(ball(x, y, z, 0, .86, -.17, .192, .3, .135), ball(x, y, z, 0, .55, -.17, .185, .15, .16), .1);
  d = smin(d, limb(x, y, z, [0, 1.09, -.17], J.sho, .095, .08), .05);
  d = smin(d, limb(x, y, z, J.hip, J.knee, .118, .085), .05); d = smin(d, limb(x, y, z, J.knee, J.heel, .083, .052), .04);
  d = smin(d, limb(x, y, z, J.heel, J.ball, .055, .056), .04); d = smin(d, min(limb(x, y, z, [.205, J.ball[1], J.ball[2]], [.2, J.toe[1] + .012, J.toe[2]], .044, .03), limb(x, y, z, [.265, J.ball[1], J.ball[2]], [.276, J.toe[1] - .012, J.toe[2] - .012], .04, .027), limb(x, y, z, [.235, J.ball[1], J.ball[2]], J.toe, .046, .03)), .035);
  let a = limb(x, y, z, J.sho, J.elb, .082, .066); a = smin(a, limb(x, y, z, J.elb, J.wri, .068, .048), .035); a = smin(a, box(x, y, z, ...J.hand, .045, .042, .062, .025), .03); d = smin(d, a, .012);
  let h = ball(x, y, z, 0, 1.335, -.13, .128, .165, .15); h = smin(h, ball(x, y, z, 0, 1.17, -.17, .138, .13, .125), .06);           // skull and the hair falling to the shoulders
  h = smin(h, limb(x, y, z, [0, 1.24, -.035], [0, 1.08, -.005], .088, .035), .05);                                                  // beard
  h = smax(h, -ball(x, y, z, 0, 1.33, .045, .07, .08, .05), .02);                                                                // the face sits inside the hair
  d = smin(d, h, .022);
  const hand = clamp((hypot(x - J.hand[0], y - J.hand[1], z - J.hand[2]) - .06) / .05), foot = clamp((z - .68) / .06);
  if (d < .04) { d += strand(x + (X > 0 ? 3 : 0), y, z, .0105) * min(hand, 1 - foot * .85);
    if (z > .8 && y > .585) d += .008 * abs(Math.sin((x - .19) * 105)) ** 6;                                                         // toes
    if (hand < .5) d += .0045 * abs(Math.sin((z - .25) * 100)) ** 8; }                                                              // knuckles
  return d;
}
function face(x, y, z) {
  const X = abs(x); let d = ball(X, y, z, 0, 1.325, -.06, .085, .105, .092);
  d = smin(d, limb(X, y, z, [0, 1.352, .024], [0, 1.312, .047], .009, .0145), .014); d = smin(d, ball(X, y, z, .013, 1.307, .036, .008), .008);     // nose
  d = smin(d, limb(X, y, z, [.012, 1.371, .029], [.05, 1.374, .008], .0085, .007), .012); d = smin(d, ball(X, y, z, .042, 1.32, .008, .02, .016, .018), .02);   // brow, cheek
  d = smax(d, -ball(X, y, z, .031, 1.351, .033, .016, .009, .012), .008); d = smin(d, ball(X, y, z, .031, 1.351, .013, .013), .002);                  // eyes
  d = smin(d, limb(X, y, z, [0, 1.268, .035], [.02, 1.266, .03], .0065, .005), .006);                                                               // lower lip
  return smin(d, limb(X, y, z, [.006, 1.291, .035], [.045, 1.268, .012], .0105, .012) + (noise(x * 190, y * 60, z * 190) - .5) * .006, .005);        // moustache
}
const SKIN = lin('#b5743f'), WARM = lin('#8f4a26'), HAIR = lin('#4b3b31'), DARK = lin('#17110e'), WHITE = lin('#e9e4d8'), LIP = lin('#a8794c');
function faceColour(x, y, z) {
  const X = abs(x), e = hypot((X - .031) / .013, (y - 1.351) / .0055), pu = hypot(X - .030, y - 1.351);
  if (pu < .0058) return pu < .0018 && x > 0 ? WHITE : DARK; if (e < 1) return WHITE; if (e < 1.5) return WARM.map(c => c * .35);
  if (y > 1.366 && y < 1.381 && X > .008 && X < .058 && z > 0) return HAIR.map(c => c * .4);
  if (y < 1.262 || (y < 1.3 - X * .42 && y > 1.274 - X * .1) || y > 1.402 || X > .069) return HAIR;
  if (y < 1.274 && X < .024) return y > 1.2715 ? DARK : LIP;
  const t = clamp((X - .02) / .045) * .8; return SKIN.map((c, i) => mix(c, WARM[i], t));
}

// ---------- the badge ----------
const badge = () => canvasTex(768, 1024, (g, w, h) => {
  const cx = w * .5, R = w * .41, cy = w * .5, dome = (r, base) => { g.beginPath(); g.moveTo(cx - r, base); g.lineTo(cx - r, cy); g.arc(cx, cy, r, PI, 0); g.lineTo(cx + r, base); g.closePath(); };
  g.clearRect(0, 0, w, h); g.fillStyle = '#d9cfba'; dome(w * .485, h * .985); g.fill();
  g.fillStyle = '#1a1512'; dome(R, h * .75); g.fill(); g.fillStyle = '#b3301f'; dome(R * .955, h * .75); g.fill(); g.fillStyle = '#1d1613'; dome(R * .84, h * .76); g.fill();
  const f = g.createRadialGradient(cx, h * .42, 6, cx, h * .42, w * .17); f.addColorStop(0, '#e09a4a'); f.addColorStop(.62, '#a9602a'); f.addColorStop(1, 'rgba(60,34,20,0)'); g.fillStyle = f; g.beginPath(); g.ellipse(cx, h * .42, w * .13, h * .11, 0, 0, 7); g.fill();
  g.fillStyle = '#1d1613'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * w * .052, h * .405, w * .032, h * .014, s * .12, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + s * w * .05, h * .483, w * .062, h * .022, s * .45, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(cx, h * .345, w * .13, h * .03, 0, 0, 7); g.fill(); g.fillStyle = '#c98a45'; g.beginPath(); g.ellipse(cx, h * .52, w * .03, h * .012, 0, 0, 7); g.fill();
  g.save(); g.translate(cx, h * .84); g.scale(.74, 1.22); g.font = '900 178px Arial'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = '#1a1512'; g.strokeText('BIGFOOT', 0, 0); g.fillStyle = '#efe7d3'; g.fillText('BIGFOOT', 0, 0); g.restore();
  g.fillStyle = 'rgba(40,32,28,.8)'; for (let i = 0; i < 44; i++) g.fillRect(w * .1 + i * w * .0182, h * .905, w * (.007 + .006 * ((i * 7) % 3) / 2), h * .009);   // the maker's small print, too small to read in the photo
});

function wheel(K, M, r, w, rim, open) {
  const g = new THREE.Group(), k = r / .265, T = tyreParts([[-w * .3, .165 * k], [-w * .46, .185 * k], [-w * .5, .212 * k], [-w * .42, .243 * k], [-w * .22, .26 * k], [0, r], [w * .22, .26 * k], [w * .42, .243 * k], [w * .5, .212 * k], [w * .46, .185 * k], [w * .3, .165 * k]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const pr = open ? [[.012, -.2], [.04, -.2], [.05, -.1], [.15, -.06], [.163, -.36], [.176, -.42], [.18, -.3], [.18, .3], [.176, .42], [.163, .36], [.15, .06], [.05, .1], [.04, .2], [.012, .2]] : [[.001, -.3], [.12, -.28], [.17, -.4], [.18, -.3], [.18, .3], [.17, .4], [.12, .28], [.001, .3]];
  K.add(new THREE.LatheGeometry(pr.map(([q, a]) => new THREE.Vector2(q * k, a * w)), 72).rotateZ(-PI / 2), rim, 0, 0, 0, g); return g;
}

/** @param {object} M baseMats() @param {{rider?: boolean}} [o] rider: false leaves Bigfoot off */
export const build = (M, o) => drain(buildSteps(M, o));
/** build() in small steps: next() until done, then value. The game uses this so that nothing freezes while the trike is made. */
export function* buildSteps(M, {rider = true} = {}) {
  const K = makeKit(M), body = phys({color: 0xe0b600, roughness: .36, clearcoat: .35, clearcoatRoughness: .3}), brown = phys({color: 0x78380f, roughness: .34, clearcoat: .3, clearcoatRoughness: .3}), rubber = phys({color: 0x19191a, roughness: .62}), silver = phys({color: 0xd4d6d6, metalness: 1, roughness: .2});
  K.add(yield* sculptSteps(yellow, {lo: [-.68, .05, -1.56], hi: [.68, 1.2, 1.36], step: .0125}), body);
  K.add(yield* sculptSteps(seatShape, {lo: [-.35, .25, -.56], hi: [.35, 1.12, .18], step: .012}), brown);
  // badge: bottom edge runs level with the body, top is domed; both sides
  const art = phys({map: badge(), roughness: .6, transparent: true, alphaTest: .4, polygonOffset: true, polygonOffsetFactor: -2});
  for (const sd of [-1, 1]) K.add(sticker(yellow, (u, v) => { const a = sd < 0 ? u : 1 - u; return [mix(.64, 1.03, v) - .045 * a * (1 - v), mix(mix(-.95, -.885, v), mix(-.49, -.46, v), a)]; }, sd), art).castShadow = false;
  yield;
  // silver cones inside the pods
  for (const sd of [-1, 1]) { const c = K.add(new THREE.LatheGeometry([[.001, .115], [.012, .108], [.066, .02], [.074, 0], [.098, -.012], [.104, -.03], [.104, -.12], [.001, -.125]].map(p => new THREE.Vector2(...p)), 56).rotateX(PI / 2), silver, sd * POD.x, POD.y - .01, -.465); c.receiveShadow = true;
    K.cyl(.12, .12, .01, M.dark, sd * POD.x, POD.y, -.7, 'z', 40); }
  K.tube([[0, .957, .345], [0, .791, .6], [0, .622, .83]], .0035, brown, {bend: .02});   // the moulding seam down the fin
  // pierced axle bosses on the fork
  for (const sd of [-1, 1]) { K.add(new THREE.LatheGeometry([[.03, -.05], [.03, .03], [.034, .036], [.052, .036], [.058, .03], [.06, -.05]].map(p => new THREE.Vector2(...p)), 48).rotateZ(-sd * PI / 2), body, sd * .165, TR, AX); K.cyl(.031, .031, .008, M.dark, sd * .163, TR, AX, 'x', 32); }
  // grips
  K.cyl(.017, .017, .388, body, 0, .905, .31, 'x', 24);
  if (rider) {
    const fur = phys({color: 0x4a3c34, roughness: .5, clearcoat: .25, clearcoatRoughness: .45}), skin = phys({vertexColors: true, roughness: .5});
    const g = new THREE.Group(); g.name = 'rider'; K.root.add(g);
    K.add(yield* sculptSteps(figure, {lo: [-.42, .3, -.38], hi: [.42, 1.54, .94], step: .0088, low: .0145}), fur, 0, 0, 0, g);
    K.add(yield* sculptSteps(face, {lo: [-.082, 1.235, -.02], hi: [.082, 1.425, .075], step: .0024, low: .004, color: faceColour}), skin, 0, 0, 0, g);
  }
  const wheels = [], put = (of, x, y, z, front) => { const n = of.clone(); n.position.set(x, y, z); K.root.add(n); wheels.push({node: n, of, front, r: y}); };
  put(wheel(K, {rubber}, TR, .125, body, true), 0, TR, AX, true);
  const back = wheel(K, {rubber}, RR, .1, body, false); put(back, RX, RR, RZ, false); put(back, -RX, RR, RZ, false);
  return {root: K.root, wheels, name: 'BIGFOOT TRIKE', sub: 'yellow toy three-wheeler', length: 2.89, height: 1.5, centre: .72, cockpit: {eye: [0, 1.36, .08], look: [0, .9, 3], fov: 74}};
}
