// Lamborghini Countach LP400 "Periscopio" (1974), from the owner's photos of chassis 1120168 in Giallo Fly.
// One lofted skin: a sharp flat wedge with the bonnet running straight on into the windscreen, the pop-up headlamps shut under flat lids, slim
// parking lamps and indicators in the nose and a black grille slot under it; a short roof with the periscope trough down its middle into the
// letterbox rear window between two sails; scissor doors (shut lines only) with a NACA duct cut into each; a boxy airbox on each rear wing;
// slim angular arches with no flares and no wing; a louvred engine lid and a tail of black louvres with the rectangular red and amber lamps.
// "Telephone dial" five-hole alloys on plain tyres. Inside, black leather, a single hooded binnacle and a three-spoke wheel.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .31, ZF = 1.25, ZR = -1.2, NOSE = 2.07, TAIL = -2.07, TRK = .76;
const SBC = .92, SBS = .86, ST = -.05, RB = -.62, RW = -.9, TRO = -.24;   // screen base (centre, and the foot of each pillar), screen top, back of the roof, foot of the rear window, start of the periscope trough

const W = curve([[-2.07, .88], [-1.9, .93], [-1.4, .945], [0, .945], [1.2, .94], [1.7, .92], [1.95, .87], [2.07, .8]]),
  YB = curve([[-2.07, .27], [-1.9, .18], [-1.6, .14], [1.4, .14], [1.8, .16], [1.98, .22], [2.07, .27]]),
  // the waist crease, the widest line on the flank
  YK = curve([[-2.07, .6], [-1.6, .6], [0, .56], [1.0, .53], [1.6, .45], [1.9, .38], [2.07, .32]]),
  // the shoulder: the beltline under the side glass, falling straight to the nose and rising over the rear wings
  YW = curve([[-2.07, .86], [-1.6, .89], [-1.1, .9], [-.8, .86], [-.5, .79], [0, .765], [.6, .735], [1.0, .69], [1.5, .58], [1.9, .46], [2.07, .38]]),
  XW = curve([[-2.07, .82], [-1.8, .89], [0, .9], [1.7, .89], [2.07, .75]]),
  X6 = curve([[-2.07, .76], [-1.8, .84], [-1, .85], [0, .84], [1.5, .84], [2.0, .72], [2.07, .66]]),
  Y6 = curve([[-2.07, .875], [-1.6, .905], [-1.1, .915], [-.8, .875], [-.5, .805], [0, .78], [.6, .75], [1.0, .705], [1.5, .595], [1.9, .475], [2.07, .395]]),
  // the edge of the bonnet, the screen pillar, the roof edge and the top of the sails
  X7 = pieces([[SBS, .74], [1.2, .78], [1.7, .78], [2.0, .7], [2.07, .62]], [[ST, .6], [.4, .66], [SBS, .74]], [[RB, .6], [-.3, .6], [ST, .6]], [[-2.07, .72], [-1.6, .76], [-1.1, .72], [RB, .6]]),
  Y7 = pieces([[SBS, .77], [1.2, .705], [1.6, .6], [1.9, .49], [2.07, .405]], [[ST, 1.045], [.4, .9], [SBS, .77]], [[RB, 1.035], [-.3, 1.045], [ST, 1.045]], [[-2.07, .9], [-1.6, .93], [-1.1, .97], [-.8, 1.01], [RB, 1.035]]),
  // inside it: the bonnet crown, the screen, the roof (and the trough), the sails beside the rear window and the engine lid
  X8 = pieces([[SBC, .3], [1.3, .3], [2.07, .2]], [[ST, .28], [SBC, .3]], [[RB, .27], [ST, .28]], [[-2.07, .5], [-1.3, .42], [RW, .32], [RB, .27]]),
  Y8 = pieces([[SBC, .775], [1.3, .705], [1.7, .58], [2.07, .415]], [[ST, 1.065], [.4, .92], [SBC, .775]], [[RB, 1.062], [-.3, 1.068], [ST, 1.065]], [[-2.07, .895], [-1.7, .92], [-1.3, .95], [RW, 1.0], [-.75, 1.04], [RB, 1.062]]),
  // the centre line: the trough runs from the middle of the roof down into the rear window; the engine lid sits a little below the sails
  Y9 = pieces([[SBC, .779], [1.3, .709], [1.7, .584], [2.07, .419]], [[ST, 1.07], [.4, .924], [SBC, .779]], [[RB, 1.02], [TRO - .06, 1.025], [TRO, 1.07], [ST, 1.07]], [[-2.07, .865], [-1.7, .89], [-1.3, .905], [RW - .04, .915], [RW, .94], [RB, 1.02]]);

// slim, angular arches: a flat top and straight sloping sides, no flare
const arch = z => { for (const c of [ZF, ZR]) { const d = Math.abs(z - c); if (d < .44) { const t = d < .24 ? 0 : (d - .24) / .2; return TR - .02 + .34 * (1 - t * t * (3 - 2 * t) * .98); } } return 0; };

function section(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YK(z), a + .02), yw = Math.max(YW(z), yc + .06), xw = Math.min(XW(z), w - .03),
    sill = [w - .04, bo], c = [w, yc], sh = [w - .03, yw - .03], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), Math.max(Y6(z), yw + .012)],
    p7 = [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SBS && z > RB, tro = z < TRO && z > RW;
  return [arc2('low', 6, sill, [w - .012, bo + (yc - bo) * .5], c), arc2('up', 8, c, mid(c, sh, -.004), sh), arc2('sh', 5, sh, [w - .034, yw - .004], top),
    arc2('led', 5, top, mid(top, p6, 0, .004), p6), arc2('side', 14, p6, mid(p6, p7, cab ? .03 : .008, .004), p7),
    arc2('roofo', 8, p7, [p7[0] - (p7[0] - p8[0]) * .2, Math.max(p7[1], p8[1]) + (cab ? .016 : .003)], p8),
    arc2('roofc', 9, p8, tro ? [p8[0] * .7, p9[1]] : mid(p8, p9, 0, .003), p9)];
}

// the side glass: the door glass up to the roof edge, behind the screen pillar
const WIN = [[.74, .795], [.02, 1.032], [-.52, 1.03], [-.64, .82], [-.62, .795]];
const inScreen = (z, x) => z > ST && z < SBC - (SBC - SBS) * (x / .72) ** 2, inRear = (z, x) => z < RB - .01 && z > RW && x < .27;

function skin() {
  const zs = [NOSE, TAIL];
  for (const b of [SBC, SBS, ST, RB, RW, TRO, TRO - .06]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .016) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - .45 * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .008, rear: .015, wellX: .58, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, y, WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && inScreen(z, x)) return 'glass';
    if (id === 'roofc' && inRear(z, x)) return 'glass';
    return 'paint';
  }});
}

// the rear plate, black on white, and the small "countach" script
const plateTex = () => canvasTex(512, 128, g => { g.fillStyle = '#f2f1ea'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#141414'; g.lineWidth = 6; g.strokeRect(5, 5, 502, 118);
  g.fillStyle = '#141414'; g.font = 'bold 82px "DIN Condensed", "Arial Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MO 197420', 256, 68); });
const scriptTex = () => canvasTex(512, 128, g => { g.fillStyle = '#d8dadb'; g.font = 'italic bold 92px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('countach', 256, 64); });
function dialFace(big) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e8e6dc'; g.lineCap = 'round';
    const n = big ? 41 : 21, a0 = PI * .75, a1 = PI * 2.25; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), b = i % (big ? 5 : 4) === 0, r0 = b ? 86 : 98; g.lineWidth = b ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 14, 0, 7); g.fill(); });
}

// the "telephone dial" alloy: a flat silver face with five big round holes round a raised centre with five studs; on a plain grooved tyre
function wheel(M, K, rim) {
  const g = new THREE.Group();
  const T = tyreParts([[-.1, .18], [-.116, .195], [-.124, .24], [-.121, .28], [-.104, .3], [-.06, .308], [0, .31], [.06, .308], [.104, .3], [.121, .28], [.124, .24], [.116, .195], [.1, .18]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.35, .41], [.43, .49], [.51, .57], [.59, .65]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  // the polished rim lip, the dark barrel seen through the holes
  lathe([[.186, -.1], [.18, .07], [.188, .078], [.187, .088], [.176, .086], [.168, .072], [.16, .045]], rim);
  lathe([[.162, .02], [.12, .016], [.06, .014], [.001, .014]], M.dark);
  const s = new THREE.Shape(); s.absarc(0, 0, .166, 0, PI * 2, false);
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + PI / 10, h = new THREE.Path(); h.absarc(Math.cos(a) * .105, Math.sin(a) * .105, .043, 0, PI * 2, true); s.holes.push(h); }
  const face = new THREE.ExtrudeGeometry(s, {depth: .014, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 2, curveSegments: 16}).rotateY(PI / 2);
  K.add(face, rim, .045, 0, 0, g);
  // the raised centre with its five studs and a small cap
  lathe([[.062, .062], [.056, .07], [.042, .074], [.001, .074]], rim);
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 - PI / 10; K.cyl(.007, .008, .012, M.chrome, .078, Math.sin(a) * .038, Math.cos(a) * .038, 'x', 8, g); }
  K.cyl(.02, .022, .014, M.alloy, .08, 0, 0, 'x', 24, g);
  return g;
}

// paint as photographed: [body, metalness, roughness]
const COL = {giallo: [0xe8b414, .02, .2], rosso: [0xd23c18, .02, .2], blu: [0x2a54b4, .25, .22], argento: [0xb8bcbe, .6, .26]};

export function build(M, {paint = 'giallo'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'giallo';
  const [hex, metal, rough] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x2a3236); glass.opacity = .55;
  add(S.geo.paint, body); add(S.geo.cap, body); if (S.geo.lower) add(S.geo.lower, body); if (S.geo.deck) add(S.geo.deck, body); add(S.geo.under, M.dark);
  for (const g of [S.geo.glass, S.geo.pane]) add(g, glass).castShadow = false;
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const back = (x, y) => { let z = TAIL; for (; z < 0; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -2; return c; };
  const blackC = coat(M.black), darkC = coat(M.dark), amberC = coat(M.amber), redC = coat(M.red), lensC = coat(M.lens);
  const decal = t => new THREE.MeshStandardMaterial({map: t, transparent: true, roughness: .35, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false});
  const plate = new THREE.MeshStandardMaterial({map: plateTex(), roughness: .5}), script = decal(scriptTex());
  const gold = phys({color: 0xc9a030, metalness: .9, roughness: .3});

  // ---- the nose: the grille slot under the leading edge, a black blade below it, the slim lamps in the edge, the shut headlamp lids and the badge
  sheet((u, v) => { const x = (2 * u - 1) * .66, y = .23 + .1 * v; return [x, y, front(x, y) + .004]; }, [36, 5], blackC);
  for (let k = 0; k < 3; k++) { const y = .25 + k * .028; tube(run(-1, 1, 30).map(u => { const x = u * .62; return [x, y, front(x, y) + .008]; }), .004, M.dark, {bend: .01, cap: false}); }
  sheet((u, v) => { const x = (2 * u - 1) * .78, y = .17 + .05 * v; return [x, y, front(x, y) + .006]; }, [36, 2], blackC);
  for (const sd of [-1, 1]) {
    // the parking lamp (clear) and the indicator (amber) set into the top of the leading edge
    sheet((u, v) => { const x = sd * (.36 + .28 * u), z = 1.95 + .07 * v; return [x, topY(z, x) + .003, z]; }, [8, 3], lensC, 4);
    sheet((u, v) => { const x = sd * (.66 + .1 * u), z = 1.95 + .065 * v; return [x, topY(z, x) + .003, z]; }, [4, 3], amberC, 4);
    // the pop-up headlamp lid, shut flush with the bonnet: its outline
    line(onTop(round([[sd * .36, 1.46], [sd * .78, 1.46], [sd * .78, 1.86], [sd * .36, 1.86]], 10), .002));
    // the front lid along the inside of each wing
    line(onTop(run(SBC + .05, 1.42, 16).map(z => [sd * .32, z])));
  }
  line(onTop(run(-.32, .32, 10).map(x => [x, 1.42])));
  { const z = 2.0, y = topY(z, 0); box(.05, .006, .06, gold, 0, y + .004, z, .002).rotation.x = Math.atan((topY(z - .05, 0) - topY(z + .05, 0)) / .1); }

  for (const sd of [-1, 1]) {
    // the side glass in a black frame, the slim horizontal split low in it, the screen pillar in black
    tube(onSide(sd, round(WIN, 8), .003), .007, M.black, {closed: true, bend: .01});
    line(onSide(sd, [[.62, .875], [-.63, .875]], .005), .005, M.black);
    tube(run(SBS, ST, 16).map(z => [sd * (X7(z) + .004), Y7(z) + .004, z]), .01, M.black, {bend: .01});
    // the scissor door: its shut lines, the front edge behind the front wheel and the back edge behind the glass
    line(onSide(sd, [[.79, .79], [.8, .55], [.79, .2], [-.6, .2], [-.62, .5], [-.67, .8]]));
    // the NACA duct cut into the door, widening back into a deep black intake on the rear wing
    sheet((u, v) => { const z = .18 - 1.0 * u, k = u ** .9, y = .655 - k * .17 * v + k * .03; return [sd * (sideX(z, y) + .003), y, z]; }, [20, 4], darkC, 4);
    line(onSide(sd, run(.18, -.82, 20).map(z => { const k = ((.18 - z) / 1.0) ** .9; return [z, .655 + k * .03]; }), .004), .003, M.black);
    // the airbox on the rear wing behind the side window: a body-coloured box with a black mouth facing forward and a black grille outboard
    { const z0 = -.98, x0 = .79, y0 = topY(z0, x0); box(.2, .1, .5, body, sd * x0, y0 + .025, z0, .012);
      sheet((u, v) => [sd * (x0 - .09 + .18 * u), y0 - .01 + .075 * v, z0 + .253], [4, 2], blackC, 4);
      for (let k = 0; k < 4; k++) box(.006, .008, .4, M.black, sd * (x0 + .1), y0 + k * .018, z0 - .01, .002); }
    // louvred vents on the rear wing behind the airbox
    for (let k = 0; k < 5; k++) { const z = -1.36 - k * .07; line(onTop(run(.6, .82, 6).map(x => [sd * x, z]), .003), .009, M.black); }
    // the wheel arch lips
    for (const c of [ZF, ZR]) tube(run(c - .44, c + .44, 40).map(z => { const s = section(z)[0].pts[0]; return [sd * (s[0] + .003), s[1] + .003, z]; }), .005, M.dark, {bend: .006});
    // the small door mirror on its stalk
    { const z = .7, y = .8, x = sideX(z, y); box(.025, .06, .025, M.black, sd * (x - .01), y + .03, z, .006); box(.13, .07, .045, M.black, sd * (x + .04), y + .08, z, .012); }
    // the tail: the rectangular lamps in the black panel, red over amber, at each end
    sheet((u, v) => { const x = sd * (.52 + .32 * u), y = .665 + .085 * v; return [x, y, back(x, y) - .006]; }, [8, 3], redC, 5);
    sheet((u, v) => { const x = sd * (.52 + .32 * u), y = .57 + .085 * v; return [x, y, back(x, y) - .006]; }, [8, 3], amberC, 5);
    // the four pipes under the tail, two each side of the middle
    for (const x0 of [.1, .22]) { const x = sd * x0; cyl(.034, .034, .18, chr, x, .25, TAIL + .07, 'z', 20); add(new THREE.CircleGeometry(.027, 20), M.dark, x, .25, TAIL - .021).rotation.y = PI; }
  }
  // the black tail panel full width, its louvres between the lamps, the plate, the black valance, and the script
  sheet((u, v) => { const x = (2 * u - 1) * .87, y = .55 + .21 * v; return [x, y, back(x, y) - .003]; }, [30, 6], blackC);
  for (let k = 0; k < 6; k++) { const y = .575 + k * .033; tube(run(-1, 1, 20).map(u => { const x = u * .48; return [x, y, back(x, y) - .009]; }), .006, M.dark, {bend: .01, cap: false}); }
  { const y = .44, z = back(0, y); add(new THREE.PlaneGeometry(.38, .095), plate, 0, y, z - .006).rotation.y = PI; }
  sheet((u, v) => { const x = (2 * u - 1) * .8, y = .22 + .12 * v; return [x, y, back(x, y) - .003]; }, [30, 4], blackC);
  { const x = .55, y = .8, z = back(x, y); add(new THREE.PlaneGeometry(.2, .05), script, x, y, z - .005).rotation.y = PI; }
  // the black rubber round the screen and the rear window, the single long wiper
  tube(run(-1, 1, 40).map(u => { const x = u * .72, z = SBC - (SBC - SBS) * u * u + .006; return [x, topY(z, x) + .004, z]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 30).map(u => { const x = u * .58; return [x, topY(ST - .005, x) + .004, ST - .005]; }), .008, M.black, {bend: .01});
  tube(run(-1, 1, 16).map(u => { const x = u * .26; return [x, topY(RW + .004, x) + .004, RW + .004]; }), .006, M.black, {bend: .01});
  line([[-.42, topY(SBC - .03, -.42) + .02, SBC - .03], [.5, topY(SBC - .14, .5) + .02, SBC - .14]], .005, M.black);
  // the engine lid: its shut line and a black louvred panel in the middle
  for (const sd of [-1, 1]) line(onTop(run(RW - .03, -1.95, 16).map(z => [sd * .5, z])));
  sheet((u, v) => { const x = (2 * u - 1) * .42, z = -1.12 - .55 * v; return [x, topY(z, x) + .002, z]; }, [16, 10], blackC);
  for (let k = 0; k < 10; k++) { const z = -1.14 - k * .055; line(onTop(run(-.4, .4, 10).map(x => [x, z]), .006), .008, M.dark); }

  // ---- cockpit: black leather, a wide tunnel, a single hooded binnacle and the black three-spoke wheel
  const leather = phys({color: 0x161616, roughness: .55, clearcoat: .2, map: grain('#d8d8d8', ['rgba(255,255,255,.08)', 'rgba(0,0,0,.15)'], 3000, 2, {repeat: [3, 3]})});
  const carpet = phys({color: 0x1a1a1c, roughness: .97}), crinkle = phys({color: 0x121214, roughness: .75});
  box(1.3, .02, 1.3, carpet, 0, .15, .12, .005); box(.3, .24, 1.1, leather, 0, .27, .1, .05);
  box(.8, .012, .5, crinkle, 0, 1.04, -.34, .005); box(1.36, .5, .05, crinkle, 0, .45, RB + .02, .02);
  for (const sd of [-1, 1]) { box(.04, .56, 1.36, leather, sd * .8, .47, .1, .02); box(.1, .04, .9, crinkle, sd * .76, .73, .05, .015); }
  for (const x of [-.33, .33]) {
    box(.42, .08, .46, leather, x, .22, -.2, .035);
    const b = new THREE.Group(); b.position.set(x, .5, -.46); b.rotation.x = -.38; K.root.add(b); box(.42, .56, .09, leather, 0, 0, 0, .04, b);
    for (let k = 0; k < 5; k++) box(.3, .006, .008, crinkle, 0, -.2 + k * .1, .046, .002, b);
    for (const s of [-1, 1]) box(.07, .5, .14, leather, s * .19, -.02, .04, .035, b);
  }
  box(1.4, .12, .26, crinkle, 0, .56, .64, .04); box(1.36, .05, .3, crinkle, 0, .63, .62, .02);
  { const x = .33, hz = .48; box(.44, .05, .2, leather, x, .77, hz + .06, .02); box(.44, .15, .03, crinkle, x, .69, hz + .12, .01);
    for (const [dx, dy, r, big] of [[-.1, .015, .058, 1], [.1, .015, .058, 1], [-.19, -.03, .028, 0], [.19, -.03, .028, 0]]) { const g = new THREE.Group(); g.position.set(x + dx, .69 + dy, hz + .1); g.rotation.y = PI; g.rotation.x = .12; K.root.add(g);
      add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(big), roughness: .4}), 0, 0, 0, g); torus(r + .003, .004, chr, 0, 0, .002, 'z', g, 36);
      box(.004, r * .8, .002, phys({color: 0xf2efe4, roughness: .5}), 0, r * .35, .003, .001, g).rotation.z = .9 - big * 1.7; } }
  // the gear lever in its open gate on the tunnel
  box(.12, .01, .16, chr, 0, .395, .12, .003); cyl(.007, .008, .2, chr, 0, .49, .12, 'y', 10); add(new THREE.SphereGeometry(.024, 16, 10), M.black, 0, .6, .12);
  for (const [x, w] of [[.22, .05], [.33, .06], [.44, .08]]) { box(w, .07, .012, M.alloy, x, .28, .84, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .35, .88, 'y', 6).rotation.x = .5; }
  const helm = new THREE.Group(); { const w = helm; w.position.set(.33, .6, .32); w.rotation.x = .42; K.root.add(w);
    torus(.17, .013, M.black, 0, 0, 0, 'z', w, 72);
    for (const a of [PI * 1.5, -.12, PI + .12]) { const s = new THREE.Group(); s.rotation.z = a; s.position.z = .012; w.add(s); box(.15, .026, .006, M.alloy, .09, 0, 0, .004, s); }
    cyl(.045, .042, .04, M.black, 0, 0, .025, 'z', 28, w); cyl(.022, .022, .006, gold, 0, 0, .002, 'z', 20, w);
    tube([[0, 0, .03], [0, 0, .33]], .018, M.black, {par: w}); }

  const rim = phys({color: 0xc6c9ca, metalness: .55, roughness: .3, clearcoat: .6});
  const w = wheel(M, K, rim), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.33, .87, -.3], look: [.33, .72, 2], fov: 72}, name: 'Lamborghini Countach LP400', sub: '1974 Periscopio · from your photos · ' + paint, length: 4.14, height: 1.07, centre: .5, road: true};
}
