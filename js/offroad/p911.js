// Porsche 911 Carrera RS 2.7 (1973), built from the owner's photos (preview stage). One lofted skin: torpedo front wings with the bonnet
// lying between them, the unbroken fastback roof and the swelling rear haunches; ducktail, side script and tail lettering added on top.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd, DETAIL} from './kit.js';

const TR = .318, ZF = 1.22, ZR = -1.05, RA = .383, NOSE = 2.05, TAIL = -1.98;

// Complete new station cage for the long-bonnet 911: front wings and rear haunches
// are formed in the continuous seven-panel shell, not attached as torpedo tubes.
// Initial shape targets are provisional; wheel-centre photo residuals remain pending.
const keys=new Set(),sc=p=>{p.forEach(k=>keys.add(k[0]));return curve(p);};
const W=sc([[TAIL,.722],[-1.84,.775],[-1.55,.817],[ZR,.835],[-.72,.820],[-.30,.786],[.27,.781],[.72,.786],[ZF,.803],[1.58,.796],[1.85,.775],[NOSE,.719]]);
const YB=sc([[TAIL,.384],[-1.72,.304],[-1.45,.243],[-.47,.236],[.53,.236],[1.65,.245],[1.9,.282],[NOSE,.343]]);
const YW=sc([[TAIL,.731],[-1.85,.791],[-1.58,.858],[ZR,.925],[-.68,.912],[-.26,.873],[.40,.875],[.72,.899],[ZF,.920],[1.55,.904],[1.78,.873],[1.96,.811],[NOSE,.778]]);
const XW=sc([[TAIL,.56],[-1.5,.666],[ZR,.704],[-.55,.735],[.40,.714],[.78,.663],[ZF,.606],[1.68,.591],[NOSE,.565]]);
const X6=sc([[TAIL,.43],[-1.45,.52],[-1.2,.60],[-.8,.682],[.35,.686],[.66,.652],[.85,.49],[1.2,.445],[1.65,.414],[NOSE,.391]]);
const Y6=sc([[TAIL,.737],[-1.78,.812],[-1.5,.869],[-1.20,.912],[-.75,.901],[.35,.895],[.66,.900],[.86,.827],[1.2,.754],[1.55,.716],[1.82,.683],[NOSE,.642]]);
const X7=sc([[TAIL,.34],[-1.58,.42],[-1.22,.485],[-.87,.523],[-.48,.557],[-.12,.565],[.13,.56],[.66,.620],[.89,.375],[1.55,.278],[NOSE,.25]]);
const Y7=sc([[TAIL,.745],[-1.8,.82],[-1.5,.914],[-1.22,1.005],[-.91,1.168],[-.62,1.249],[-.29,1.282],[.13,1.267],[.38,1.123],[.66,.912],[.90,.804],[1.22,.744],[1.55,.707],[1.83,.675],[NOSE,.641]]);
const X8=sc([[TAIL,.18],[-1.22,.30],[-.64,.37],[-.18,.39],[.13,.37],[.62,.38],[.90,.21],[NOSE,.13]]);
const Y9=sc([[TAIL,.751],[-1.80,.845],[-1.52,.943],[-1.22,1.045],[-.91,1.205],[-.62,1.295],[-.28,1.335],[.03,1.329],[.19,1.303],[.38,1.165],[.66,.928],[.90,.824],[1.22,.755],[1.55,.717],[1.83,.685],[NOSE,.650]]);
const Y8=z=>Y9(z)-Math.min(.028,Math.max(.004,(Y9(z)-Y6(z))*.075));
const arch=z=>{for(const c of [ZF,ZR]){const d=Math.abs(z-c);if(d<RA)return TR+Math.sqrt(RA*RA-d*d)*.99;}return 0;};
function section(z){
 const w=W(z),a=arch(z),bo=Math.max(YB(z),a),wing=Math.max(YW(z),a+.095),n=DETAIL.low?.58:1;
 const p0=[w-.048,bo],p1=[w,Math.max(bo+.022,.545)],p2=[w-.025,Math.max(p1[1]+.020,wing-.092)],
 p3=[Math.min(XW(z),w-.050),wing],p4=[Math.min(X6(z),p3[0]-.025),Y6(z)],
 p5=[Math.min(X7(z),p4[0]-.020),Y7(z)],p6=[Math.min(X8(z),p5[0]-.020),Y8(z)],p7=[0,Y9(z)];
 const mid=(p,q,dx=0,dy=0)=>[(p[0]+q[0])/2+dx,(p[1]+q[1])/2+dy];
 const cabin=Math.max(0,Math.min(1,(Y9(z)-Y6(z))/.32));
 // Rounded fender crown with a concave inside transition into the lower luggage lid.
 // In the cabin region the same arcs become the continuous side glass and roof.
 return [
 arc2('low',Math.ceil(10*n),p0,[w-.003,bo+(p1[1]-bo)*.31],p1),
 arc2('up',Math.ceil(13*n),p1,mid(p1,p2,.023),p2),
 arc2('sh',Math.ceil(13*n),p2,[p3[0]+(p2[0]-p3[0])*.69,wing],p3),
 arc2('led',Math.ceil(12*n),p3,[p3[0]-(p3[0]-p4[0])*.62,wing-.004],p4),
 arc2('side',Math.ceil(20*n),p4,mid(p4,p5,.014*cabin,.009*cabin),p5),
 arc2('roofo',Math.ceil(11*n),p5,[p5[0]-(p5[0]-p6[0])*.38,p6[1]-.005],p6),
 arc2('roofc',Math.ceil(11*n),p6,[p6[0]*.49,p7[1]],p7)];
}

const WIN = [[.59, .917], [.17, 1.215], [.07, 1.245], [-.18, 1.255], [-.39, 1.242], [-.405, .915]], QUARTER = [[-.465, .918], [-.468, 1.232], [-.62, 1.212], [-.82, 1.135], [-1.0, 1.0], [-1.02, .955], [-.95, .932]];
const SCREEN = x => [.665 - .09 * (x / .66) ** 2, .15 - .05 * (x / .55) ** 2], REAR = x => [-.64 - .045 * (x / .5) ** 2, -1.18 + .07 * (x / .5) ** 2];

function skin() {
  const zs = [...keys,NOSE, TAIL, .13, .15, .66, .68, -.62, -1.22, -1.27, -1.6];
  for (let z = TAIL; z < NOSE; z += (DETAIL.low?.027:.014)) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - RA * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .055, rear: .05, pick: (id, z, y, x) => {
    if (id === 'side' && (inPoly(z, y, WIN) || inPoly(z, y, QUARTER))) return 'glass';
    if (id === 'roofo' || id === 'roofc') { const s = SCREEN(x), r = REAR(x); if (z < s[0] && z > s[1]) return 'glass'; if (z < r[0] && z > r[1] && x < .5) return 'glass'; }
    if (id === 'roofc' && z < -1.27 && z > -1.6 && x < .34) return 'grille';
    return 'paint';
  }});
}

// a decal laid over a curved face: at(u, v) gives the point, u across the picture and v up it
function decal(K, at, w, h, draw, nu = 80, nv = 8, px = 2048) {
  const P = [], U = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const u = (i + a) / nu, v = (j + b) / nv; P.push(...at(u, v)); U.push(u, v); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  const e = K.add(g, new THREE.MeshStandardMaterial({map: canvasTex(px, Math.round(px * h / w), draw), transparent: true, depthWrite: false, roughness: .3, metalness: .05, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3}), 0, 0, 0);
  e.castShadow = false; return e;
}
// the long, joined-up Carrera signature, drawn stroke by stroke into the box x, y, w, h
function signature(g, x, y, w, h) {
  const p = new Path2D(), X = v => x + (v - 40) / 745 * w, Y = v => y + v / 175 * h, M = (a, b) => p.moveTo(X(a), Y(b)), L = (a, b) => p.lineTo(X(a), Y(b)), C = (a, b, c, d, e, f) => p.bezierCurveTo(X(a), Y(b), X(c), Y(d), X(e), Y(f));
  M(178, 4); L(148, 44); M(166, 62); C(186, 20, 110, 18, 72, 62); C(30, 108, 36, 168, 92, 166); C(130, 164, 160, 146, 186, 122);
  M(266, 92); C(244, 68, 192, 96, 190, 136); C(190, 178, 246, 166, 262, 112); M(272, 80); L(253, 142); C(247, 168, 276, 168, 295, 138);
  for (const [o, b] of [[0, 138], [90, 140], [270, 138]]) { M(295 + o, b); L(320 + o, 80); C(317 + o, 102, 346 + o, 98, 370 + o, 84); L(350 + o, 140); C(344 + o, 168, 368 + o, 168, 385 + o, 140); }
  M(475, 140); C(530, 130, 564, 100, 546, 83); C(526, 68, 488, 96, 485, 132); C(482, 174, 536, 172, 565, 138);
  M(731, 92); C(709, 68, 657, 96, 655, 136); C(655, 178, 711, 166, 727, 112); M(737, 80); L(718, 142); C(710, 172, 748, 170, 785, 132);
  g.lineCap = g.lineJoin = 'round'; return p;
}

// forged five-leaf alloy: painted centre, polished deep rim, on a chevron-tread radial
function wheel(M, K, accent, half) {
  const g = new THREE.Group();
  const T = tyreParts([[-.74, .205], [-.9, .222], [-1.06, .262], [-1.0, .29], [-.86, .307], [-.55, .313], [0, .315], [.55, .313], [.86, .307], [1.0, .29], [1.06, .262], [.9, .222], [.74, .205]].map(([a, r]) => [a * half, r]));
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lugs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1, k] of [[.31, .385, .9], [.4, .49, -.9], [.51, .6, .9], [.615, .69, -.9]]) lugs.push(T.block([[a, s0], [a + d * .66, s0], [a + d * (.66 + k), s1], [a + d * k, s1]], .0045, {nu: 3, nv: 1, ch: .07})); }
  K.add(T.merge(lugs), M.rubber, 0, 0, 0, g);
  const polished = phys({color: 0xd9dcda, metalness: .95, roughness: .24, clearcoat: .5}), leaf = phys({color: accent, metalness: .1, roughness: .3, clearcoat: .8});
  const x0 = half - .012, lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 96).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.207, -half * .8], [.198, x0 - .02], [.212, x0 - .004], [.213, x0 + .008], [.202, x0 + .009], [.19, x0 - .004], [.168, x0 - .026], [.16, x0 - .03]], polished);
  const s = new THREE.Shape(); s.absarc(0, 0, .163, 0, PI * 2, false);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, p = new THREE.Path(), at = (r, t) => [Math.cos(a + t) * r, Math.sin(a + t) * r];
    p.moveTo(...at(.064, -.17)); p.quadraticCurveTo(...at(.1, -.27), ...at(.135, -.36)); p.quadraticCurveTo(...at(.158, 0), ...at(.135, .36)); p.quadraticCurveTo(...at(.1, .27), ...at(.064, .17)); p.quadraticCurveTo(...at(.052, 0), ...at(.064, -.17)); s.holes.push(p); }
  K.add(new THREE.ExtrudeGeometry(s, {depth: .016, bevelEnabled: true, bevelThickness: .007, bevelSize: .005, bevelOffset: -.005, bevelSegments: 3, curveSegments: 20}).rotateY(PI / 2), leaf, x0 - .042, 0, 0, g);
  lathe([[.064, x0 - .02], [.056, x0 - .012], [.04, x0 - .012], [.036, x0 + .006], [.026, x0 + .014], [.001, x0 + .016]], polished);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + PI / 5; K.cyl(.0095, .0095, .016, M.black, x0 - .008, Math.cos(a) * .05, Math.sin(a) * .05, 'x', 12, g); }
  K.add(new THREE.CircleGeometry(.158, 48), M.dark, x0 - .06, 0, 0, g).rotation.y = PI / 2; K.torus(.105, .018, M.iron, x0 - .056, 0, 0, 'x', g);
  return g;
}

// the black-and-white houndstooth of the early seats
const houndstooth = () => { const t = canvasTex(256, 256, (g, w) => { const s = w / 32; g.fillStyle = '#d9d6cd'; g.fillRect(0, 0, w, w); g.fillStyle = '#1b1b1d';
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const a = x % 8 < 4, b = y % 8 < 4; if (a && b || a !== b && (x + y) % 4 < 2) g.fillRect(x * s, y * s, s, s); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; };

export function build(M, {paint = 'blue'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, label} = K;
  const ACC = {blue: [0x0b6fd6, '#0b6fd6'], red: [0xe23c14, '#e23c14'], black: [0x101112, '#121314'], slate: [0x2b2e33, '#c9cdd0'], bleu: [0x2b2e33, '#d8d4c8'], classic: [0x8f9293, '#e8e6e0']};
  // slate and bleu are the film's plain cars (the storyboard's 911): no side band, no ducktail
  const old = paint === 'classic', plain = old || paint === 'slate' || paint === 'bleu', tint = old ? 0x8e1418 : paint === 'slate' ? 0x4d5866 : paint === 'bleu' ? 0x8db6d4 : 0xfbf9f1;
  if (!ACC[paint]) paint = 'blue';
  const [accent, css] = ACC[paint], body = phys({color: tint, roughness: .32, metalness: paint === 'slate' ? .45 : .08, clearcoat: .78, clearcoatRoughness: .13, envMapIntensity: old ? .7 : 1.15, emissive: 0x000000, emissiveIntensity: 0}),
    rubber = phys({color: 0x101112, roughness: .5, clearcoat: .4}), glass = M.glass, chr = M.chrome;
  const S = skin(), {sideX, topY, noseZ, tailZ} = S;
  glass.color.set(0x38505a); glass.opacity = .46;
  add(S.geo.paint, body); add(S.geo.cap, body); add(S.geo.glass, glass).castShadow = false; add(S.geo.grille, M.dark); add(S.geo.under, M.dark);
  const seam = phys({color: 0x6e6e6a, roughness: .7});
  const line = (pts, r = .0025, m = seam) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const mesh = (P, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return add(g, m); };
  const sheet = (rows, m) => { const P = []; for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < rows[i].length - 1; k++) P.push(...rows[i][k], ...rows[i][k + 1], ...rows[i + 1][k + 1], ...rows[i][k], ...rows[i + 1][k + 1], ...rows[i + 1][k]); return mesh(P, m); };

  for (const sd of [-1, 1]) {
    // side glass: bright frames, black pillar, the quarter-vent post
    for (const w of [WIN, QUARTER]) tube(onSide(sd, round(w), .003), .0085, chr, {closed: true, bend: .006});
    tube(onSide(sd, run(0, 1, 8).map(t => [-.436, .915 + t * .325]), .002), .019, rubber, {bend: .01});
    line(onSide(sd, run(0, 1, 10).map(t => [.325 - t * .06, .92 + t * .31]), .004), .006, chr);
    // gutter along the roof, screen pillar
    tube(run(.64, -.62, 60).map(z => [sd * (X7(z) + .008), Y7(z) + .003, z]), .0052, chr, {bend: .01});
    // arch lips
    for (const c of [ZF, ZR]) tube(run(.02, PI - .02, 48).map(t => { const z = c - RA * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .004), s[1] + .004, z]; }), .0095, body, {bend: .006});
    // sill: bright strip over a black rocker
    tube(run(ZF - .41, ZR + .41, 30).map(z => [sd * (sideX(z, .283) + .002), .283, z]), .0105, M.alloy, {bend: .02});
    tube(run(ZF - .42, ZR + .42, 20).map(z => [sd * (W(z) - .085), .222, z]), .03, rubber, {bend: .02});
    // the side band with the name cut out of it
    if (!plain) { const a = ZF - .385, b = ZR + .385;
      decal(K, (u, v) => { const z = sd > 0 ? a + (b - a) * u : b + (a - b) * u, y = .335 + v * .2; return [sd * (sideX(z, y) + .0045), y, z]; }, a - b, .2, (g, w, h) => {
        g.fillStyle = css; g.fillRect(0, h * .43, w, h * .46);
        const s = signature(g, w * .13, h * .06, w * .74, h * .75), pen = (c, t) => { g.strokeStyle = c; g.lineWidth = h * t; g.stroke(s); };
        pen(css, .2); pen('#f6f4ec', .085); }, 90, 10); }
    // door shut line, handle, lock
    line(onSide(sd, [[.64, .887], [.655, .75], [.665, .55], [.65, .37], [.6, .315], [.3, .305], [-.3, .305], [-.42, .32], [-.465, .4], [-.48, .6], [-.47, .78], [-.45, .895]]));
    { const y = .79, z = -.33, x = sideX(z, y); box(.014, .036, .15, M.dark, sd * (x + .001), y, z, .006); tube([[sd * (x + .004), y, z + .068], [sd * (x + .026), y + .002, z + .045], [sd * (x + .026), y + .002, z - .062]], .0095, chr, {bend: .02}); cyl(.01, .01, .008, chr, sd * (x + .008), y - .004, z - .088, 'x', 16); }
    // door mirror, driver's side
    if (sd > 0) { const z = .52, y = .915, x = sideX(.52, .89); tube([[x - .01, .885, z], [x + .05, .945, z - .012]], .014, chr); const g = new THREE.Group(); g.position.set(x + .085, y + .062, z - .015); g.rotation.y = .12; K.root.add(g); box(.15, .095, .095, chr, 0, 0, 0, .045, g); box(.13, .074, .004, M.alloy, 0, 0, -.049, .002, g); }
    // front wing: the torpedo that carries the headlamp
    { const x = sd * .562, y = .769, z = 2.031, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = -.27; K.root.add(g);
      add(new THREE.LatheGeometry([[.118, -.068], [.122, -.035], [.121, -.007], [.112, .016]].map(p => V2(...p)), 56).rotateX(PI / 2), body, 0, 0, 0, g);
      torus(.106, .0095, chr, 0, 0, .019, 'z', g, 64); K.lamp(.095, 0, 0, .012, {par: g, rings: 2});
      for (let k = -4; k <= 4; k++) box(.0018, .178 * Math.cos(k * .34), .002, M.alloy, k * .0195, 0, .012 + .029 * Math.cos(k * .34), .001, g);
      for (const a of [-PI / 2 - .5, -PI / 2 + .5, PI / 2]) cyl(.005, .005, .006, M.alloy, Math.cos(a) * .115, Math.sin(a) * .115, .018, 'z', 8, g); }
    // indicator units and horn grilles above the bumper
    { const y = .478, front = (x, o) => noseZ(x, y) + o;
      for (const [x0, x1, m] of [[.555, .665, M.amber], [.47, .548, M.lens]]) { const x = (x0 + x1) / 2, z = front(x1, .012); box(x1 - x0, .062, .075, m, sd * x, y, z - .025, .012); }
      const z = front(.46, .008); box(.19, .062, .05, M.dark, sd * .365, y, z - .015, .008); for (let k = -2; k <= 2; k++) box(.185, .0055, .006, rubber, sd * .365, y + k * .012, z + .011, .001); }
    // rear lamps: amber outboard, red inboard, in a bright frame; red reflectors under the bumper
    { const y = .62, back = x => Math.min(tailZ(x, y), tailZ(x, .66)) - .012;
      box(.31, .098, .07, chr, sd * .525, y, back(.62) + .028, .016); box(.17, .078, .03, M.amber, sd * .592, y, back(.62) - .004, .01); box(.115, .078, .03, M.red, sd * .445, y, back(.62) - .004, .01);
      box(.12, .05, .025, M.red, sd * .5, .43, tailZ(.5, .43) - .035, .008); }
    // bumper guards: bright uprights with a black rubber face
    { const x = sd * .365, y = .49, z = tailZ(x, y) - .072; box(.075, .235, .07, chr, x, y + .02, z, .025); box(.045, .22, .03, rubber, x, y + .02, z - .032, .014); }
    // wipers
    line([[sd * .22 + .12, topY(.65, .3) + .018, .645], [sd * .22 - .24, topY(.53, .3) + .022, .525]], .0065, rubber);
    cyl(.012, .012, .035, rubber, sd * .22 + .14, topY(.68, .33) + .008, .68, 'y', 12);
    // bonnet shut lines, along the foot of each wing
    line(onTop(run(2.03, .76, 44).map(z => [sd * (X6(z) - .008), z])), .003);
  }
  // fuel filler flap on the left front wing
  line(onTop(run(0, PI * 2, 30).map(t => [.635 + Math.cos(t) * .058, .8 + Math.sin(t) * .075]), .0015), .0022);
  // screen and rear window seals with their bright inserts
  for (const [fn, hw, k] of [[SCREEN, .625, 0], [SCREEN, .535, 1], [REAR, .495, 0], [REAR, .495, 1]]) { const pts = run(-1, 1, 36).map(u => { const x = u * hw, z = fn(x)[k]; return [x, topY(z, x) + .003, z]; }); tube(pts, .0085, rubber, {bend: .01}); line(pts.map(([x, y, z]) => [x, y + .007, z]), .0035, chr); }
  for (const sd of [-1, 1]) tube(run(0, 1, 18).map(t => { const x = sd * .497, a = REAR(x), z = a[0] + (a[1] - a[0]) * t; return [x, topY(z, x) + .003, z]; }), .011, rubber, {bend: .01});
  { const y = topY(.1, 0); box(.17, .055, .03, rubber, 0, y - .08, .07, .02); }
  // cowl intake, bonnet crest, bonnet nose line
  { const z = .79, pts = run(-.25, .25, 12).map(x => [x, topY(z, x) + .002, z]); tube(pts, .011, M.dark, {bend: .02}); }
  line(onTop(run(-.36, .36, 16).map(x => [x, 2.015]), .002), .0027);
  { const z = 1.82, g = new THREE.Group(); g.position.set(0, topY(z, 0) + .006, z); g.rotation.x = -PI / 2 + .34; K.root.add(g);
    label(.062, .08, (c, w, h) => { const path = () => { c.beginPath(); c.moveTo(w * .08, h * .06); c.lineTo(w * .92, h * .06); c.quadraticCurveTo(w * .94, h * .7, w * .5, h * .96); c.quadraticCurveTo(w * .06, h * .7, w * .08, h * .06); c.closePath(); };
      path(); c.fillStyle = '#c8a24a'; c.fill(); c.save(); path(); c.clip(); c.fillStyle = '#7a1612'; for (let i = 0; i < 6; i += 2) { c.fillRect(0, h * (.06 + i * .15), w / 2, h * .15); c.fillRect(w / 2, h * (.51 + i * .15), w / 2, h * .15); } c.fillStyle = '#c8a24a'; c.fillRect(w * .34, h * .3, w * .32, h * .38); c.fillStyle = '#15120c'; c.font = `900 ${h * .26}px Arial`; c.textAlign = 'center'; c.fillText('♞', w / 2, h * .57); c.restore(); path(); c.lineWidth = w * .05; c.strokeStyle = '#e6c874'; c.stroke(); }, 0, 0, .002, {par: g, px: 256, metal: .6, rough: .3}); }
  // front bumper: painted, with a black rubber blade, and the deep spoiler under it
  const nose = (y, o, k = 1) => { const half = sd => [[sd * (W(1.64) - .02) * k, y, 1.64], [sd * (W(1.86) + .002) * k, y, 1.86], [sd * (W(2.0) - .004) * k, y, 2.015 + o], [sd * .6 * k, y, noseZ(.6, .4) + o], [sd * .4, y, noseZ(.4, .4) + o + .012], [sd * .16, y, noseZ(.16, .4) + o + .018]]; return [...half(-1), [0, y, noseZ(0, .4) + o + .02], ...half(1).reverse()]; };
  tube(nose(.395, .012), .043, body, {bend: .09}); tube(nose(.405, .052), old ? .016 : .0135, old ? chr : rubber, {bend: .09}); line(nose(old ? .388 : .418, .062), old ? .007 : .003, old ? rubber : chr);
  if (old) for (const sd of [-1, 1]) { const x = sd * .36, z = noseZ(x, .4) + .085; box(.062, .215, .055, chr, x, .43, z, .024); box(.036, .19, .022, rubber, x, .43, z + .034, .01); }
  { const path = (y, o, k) => new THREE.CatmullRomCurve3(nose(y, o, k).map(p => new THREE.Vector3(...p)), false, 'centripetal').getPoints(90).map(v => [v.x, v.y, v.z]);
    if (old) sheet([path(.38, .028, 1), path(.3, -.04, .96)], body); else { sheet([path(.38, .028, 1), path(.31, -.005, .975), path(.245, .008, .985), path(.205, .016, .99)], body); sheet([path(.205, .016, .99), path(.2, -.12, .93)], rubber); tube(path(.205, .016, .99), .012, body, {bend: .02}); } }
  box(.52, .1, .02, body, 0, .285, noseZ(0, .4) + .022, .008);
  // rear bumper and valance
  const tail = (y, o) => { const half = sd => [[sd * (sideX(-1.5, y) - .004), y, -1.5], [sd * (sideX(-1.75, y) + .014), y, -1.75], [sd * (sideX(-1.94, y) + .016), y, -1.945], [sd * .6, y, tailZ(.6, y) - o], [sd * .35, y, tailZ(.35, y) - o]]; return [...half(-1), [0, y, tailZ(0, y) - o], ...half(1).reverse()]; };
  tube(tail(.495, .028), .045, body, {bend: .1}); tube(tail(.5, .066).slice(0, 4), .0145, old ? chr : rubber, {bend: .08}); tube(tail(.5, .066).slice(-4), .0145, old ? chr : rubber, {bend: .08});
  box(.62, .17, .03, body, 0, .49, tailZ(0, .49) - .035, .012);
  box(1.1, .07, .2, M.dark, 0, .32, -1.86, .025);
  // ducktail: a lip drawn up off the engine lid, with its own black edge underneath
  if (paint === 'bleu') { const o = phys({color: 0xe0612a, roughness: .28, clearcoat: 1}); for (const [a, b] of [[-.65, .16], [.72, 2.0]]) sheet(run(a, b, 44).map(z => run(-.09, .09, 6).map(x => [x, topY(z, x) + .005, z])), o); }
  if (!plain) { const half = [[-1.615, 0], [-1.72, .02], [-1.83, .072], [-1.93, .14], [-2.0, .172], [-2.025, .15], [-2.02, .09], [-1.995, .015], [-1.975, -.03]];
    const rows = half.map(([z, lift], i) => run(-1, 1, 40).map(u => { const edge = Math.abs(u) ** 6, hw = i < 5 ? .5 + .12 * Math.min(1, (-1.615 - z) / .39) : .62 - (i - 5) * .008, x = u * hw, zz = z + edge * .07, base = topY(Math.max(TAIL, zz), x), flat = Y9(Math.max(TAIL, z));
      return [x, i < 1 ? base + .002 : base + (flat - base) * .45 * (1 - edge) + lift * (1 - edge * .45), zz]; }));
    sheet(rows, body);
    for (const sd of [0, 40]) { const side = rows.map(r => r[sd]); const P = []; for (let i = 0; i < side.length - 1; i++) { const a = side[i], b = side[i + 1], c = [b[0], topY(Math.max(TAIL, b[2]), b[0]) - .02, b[2]], d = [a[0], topY(Math.max(TAIL, a[2]), a[0]) - .02, a[2]]; P.push(...a, ...b, ...c, ...a, ...c, ...d); } mesh(P, body); }
    tube(rows[4], .0105, body, {bend: .01});
    // the script on its rear face
    const lo = rows[7], hi = rows[5];
    decal(K, (u, v) => { const k = Math.round(6 + (1 - u) * 11), a = lo[k], b = hi[k]; return [a[0], a[1] + (b[1] - a[1]) * (.12 + v * .74), a[2] + (b[2] - a[2]) * (.12 + v * .74) - .008]; }, .3, .075, (g, w, h) => { const c = paint === 'red' ? css : '#111214', s = signature(g, w * .02, h * .1, w * .68, h * .72); g.strokeStyle = g.fillStyle = c; g.lineWidth = h * .085; g.stroke(s); g.font = `900 italic ${h * .46}px Arial`; g.textBaseline = 'middle'; g.fillText('RS', w * .75, h * .56, w * .24); }, 11, 3, 1024); }
  // tail lettering in its band
  decal(K, (u, v) => { const x = .56 - u * 1.12, y = .69 + v * .062; return [x, y, tailZ(x, y) - .007]; }, 1.12, .062, (g, w, h) => {
    g.fillStyle = css; g.fillRect(0, h * .22, w * .065, h * .56); g.fillRect(w * .935, h * .22, w * .065, h * .56);
    g.font = `900 ${h * .96}px "Arial Black",Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
    [...'PORSCHE'].forEach((ch, i) => { g.save(); g.translate(w * (.14 + i * .12), h * .54); g.scale(1.45, 1); g.fillText(ch, 0, 0); g.restore(); });
    g.globalCompositeOperation = 'destination-out'; g.fillRect(w * .08, h * .46, w * .84, h * .09); }, 90, 6);
  // engine lid grille slats and badge, lid shut line
  for (let k = -8; k <= 8; k++) line(onTop(run(-1.285, -1.585, 10).map(z => [k * .039, z]), .005), .0075, old ? M.alloy : rubber);
  line(onTop(run(-.34, .34, 16).map(x => [x, -1.435]), .012), .006, rubber);
  line(onTop([[-.35, -1.265], [.35, -1.265]], .005), .005, rubber); line(onTop([[-.35, -1.605], [.35, -1.605]], .005), .005, rubber);
  for (const sd of [-1, 1]) line(onTop(run(-1.23, -1.66, 16).map(z => [sd * .43, z])), .003);
  { const z = tailZ(0, .6) - .004; torus(.036, .0045, M.alloy, 0, .595, z, 'z'); for (const sd of [-1, 1]) line([[sd * .036, .595, z], [sd * .17, .595, tailZ(.17, .595) - .004]], .004, M.alloy); }
  // exhaust, left side
  cyl(.042, .042, .2, chr, .5, .285, -1.96, 'z'); add(new THREE.CircleGeometry(.035, 24), M.dark, .5, .285, -2.062).rotation.y = PI; cyl(.1, .1, .75, M.iron, 0, .34, -1.74, 'x');
  const plate = t => (g, w, h) => { g.fillStyle = '#101112'; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.strokeStyle = '#e8e8e2'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#eceae2'; g.font = '700 78px "Arial Narrow",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4, w * .86); };
  if (!old) label(.4, .09, plate(plain ? 'S – W 3795' : 'S · VQ 273'), 0, .49, tailZ(0, .49) - .054, {ry: PI});
  // cabin: black dash with five dials, deep three-spoke wheel, bucket seats
  const cloth = old ? phys({color: 0xffffff, roughness: .95, map: houndstooth()}) : phys({color: 0x222325, roughness: .95, map: grain('#cfcfcf', ['rgba(255,255,255,.4)', 'rgba(40,40,40,.4)'], 6000, 1.6, {repeat: [3, 3]})}), wood = phys({color: 0x6a3416, roughness: .28, clearcoat: 1, map: grain('#c9a080', ['rgba(60,25,8,.5)', 'rgba(255,220,180,.35)'], 900, 2.4, {repeat: [6, 1]})});
  if (old) { box(1.24, .1, .02, wood, 0, .775, .375, .006); box(.3, .055, .025, M.dark, -.2, .775, .366, .006); for (const x of [-.31, -.09]) cyl(.016, .016, .03, chr, x, .775, .35, 'z', 16); }
  box(1.3, .04, 1.05, M.trim, 0, .37, .08); box(1.04, .04, .4, M.trim, 0, .37, -.55); box(1.04, .5, .05, M.trim, 0, .64, -.74);
  box(1.28, .15, .24, M.trim, 0, .79, .5, .06);
  for (const [x, r] of [[.33, .062], [.19, .05], [.47, .05], [.06, .042], [.58, .036]]) { add(new THREE.CircleGeometry(r, 28), M.dark, x, .815, .374).rotation.y = PI; torus(r + .002, .004, chr, x, .815, .373); }
  { const w = new THREE.Group(); w.position.set(.33, .825, .22); w.rotation.x = .34; K.root.add(w); torus(old ? .195 : .175, old ? .015 : .018, old ? wood : rubber, 0, 0, 0, 'z', w, 72); for (const a of old ? [-.12, PI + .12, -PI / 2 - .5, -PI / 2 + .5] : [0, PI, -PI / 2]) box(.17, old ? .022 : .03, .012, old ? M.alloy : rubber, Math.cos(a) * .09, Math.sin(a) * .09, .012, .004, w).rotation.z = a; cyl(.058, .064, .035, rubber, 0, 0, .01, 'z', 32, w); tube([[0, 0, .03], [0, 0, .17]], .022, M.black, {par: w}); }
  box(.17, .13, .85, M.trim, 0, .45, -.05, .05); cyl(.009, .009, .17, M.black, 0, .57, .05); add(new THREE.SphereGeometry(.026, 18, 12), M.black, 0, .665, .05);
  for (const x of [-.33, .33]) { box(.46, .12, .46, cloth, x, .47, -.16, .06); const b = new THREE.Group(); b.position.set(x, .76, -.44); b.rotation.x = -.22; K.root.add(b); box(.36, .52, .09, cloth, 0, 0, 0, .045, b); for (const s of [-1, 1]) box(.085, .48, .14, M.trim, s * .2, -.01, .025, .042, b); box(.22, .15, .08, M.trim, 0, .33, -.02, .035, b); }
  cyl(.025, .025, 1.2, M.iron, 0, .3, ZF, 'x'); box(.5, .22, .6, M.iron, 0, .38, -1.35, .08);
  const fit = old ? [.97, 1, 2.211 / (ZF - ZR)] : [1, 1, 1]; // 1964 SWB axle registration: 2211 mm; remaining body envelope needs photo QA
  if (old) for (const c of K.root.children) { c.position.x *= fit[0]; c.position.z *= fit[2]; c.scale.x *= fit[0]; c.scale.z *= fit[2]; }
  // 1964 pre-Fuchs steel wheels: reuse existing tire profile; separate stamped rim, vents and hubcap.
  function earlyWheel() {
    const g = new THREE.Group(), half = .083, T = tyreParts([[-.74,.1905],[-.9,.215],[-1,.26],[-.90,.296],[-.60,.310],[0,.318],[.60,.310],[.90,.296],[1,.26],[.9,.215],[.74,.1905]].map(([a,r])=>[a*half,r]));
    add(T.carcass,M.rubber,0,0,0,g);
    const steel=phys({color:0xa7a9a7,metalness:.80,roughness:.32}), outer=half-.009;
    const lathe=(p,m)=>add(new THREE.LatheGeometry(p.map(a=>V2(...a)),64).rotateZ(-PI/2),m,0,0,0,g);
    lathe([[.1905,-half*.82],[.1905,outer],[.195,outer+.008],[.183,outer+.012],[.164,outer-.015],[.145,outer-.025],[.105,outer-.016],[.001,outer-.016]],steel);
    for(let i=0;i<10;i++){const a=i*2*PI/10;cyl(.013,.013,.004,M.dark,outer-.012,.142*Math.cos(a),.142*Math.sin(a),'x',20,g);}
    lathe([[.115,outer-.006],[.109,outer+.014],[.082,outer+.032],[.038,outer+.039],[.001,outer+.041]],chr);
    return g;
  }
  const fw = old ? earlyWheel() : wheel(M, K, accent, .094), rw = old ? fw : wheel(M, K, accent, .11), wheels = [];
  for (const sd of [-1, 1]) for (const [z, w, x] of [[ZF, fw, old ? .681 : .69], [ZR, rw, old ? .681 : .708]]) { const c = w.clone(); c.position.set(sd * x * fit[0], TR, z * fit[2]); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z > 0, r: TR}); }
  return {root: K.root, wheels, cockpit: old ? {eye: [.32, 1.08, -.2]} : null, name: old ? 'Porsche 911' : 'Porsche 911 Carrera RS 2.7', sub: old ? '1964 · 2.0 short wheelbase' : '1973 · from your photos · white with ' + (paint === 'red' ? 'orange-red' : paint), length: old ? 4.16 : 4.35, height: 1.32, centre: .55, road: true};
}
