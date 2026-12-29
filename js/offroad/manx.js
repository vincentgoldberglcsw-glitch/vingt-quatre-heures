// Meyers Manx, rebuilt from nothing 2026-12-29 from photographs of three real cars (true side, straight front and rear, quarters, cockpit, wheels): a thin metal-flake shell
// swooping over the wheels, a textured black tub under it, lamps on stalks, bare flat-four behind. Dylan's livery and bonnet art are the owner's and are unchanged.
// Axles stay at z = +1 / -1 as before, so the driving on Dylan's track is the same.
import * as THREE from 'three';
import {V, V2, PI, phys, canvasTex, grain, makeKit, tyreParts, rnd} from './kit.js';
const DRESS = {tangerine: {c: 0xc44a0c}, yellow: {c: 0xd8a010}, lime: {c: 0x5cd80c}, blue: {c: 0x1450a8}, purple: {c: 0x8a0f55, steel: 1}, orange: {c: 0xc85a1c, steel: 1, flake: 0}, dylan: {c: 0xffffff}, aged: {c: 0x8a5a3a, aged: 1, steel: 1, flake: 0}};
const ZF = 1, ZR = -1, WXF = .70, WXR = .715, RF = .312, RR = .345;

// smooth surface through a net of control points: rows run along the car, columns across it
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function net(N, nu, nv, mirror, rev) {
  const R = N.length - 1, C = N[0].length - 1, at = (i, j, k) => { i = Math.max(0, Math.min(R, i)); if (mirror && j < 0) return (k ? 1 : -1) * N[i][-j][k]; return N[i][Math.max(0, Math.min(C, j))][k]; };
  const pt = (u, v) => { const i = Math.min(R - 1, Math.floor(u)), j = Math.min(C - 1, Math.floor(v)), s = u - i, t = v - j;
    return [0, 1, 2].map(k => { const q = [-1, 0, 1, 2].map(a => cat(at(i + a, j - 1, k), at(i + a, j, k), at(i + a, j + 1, k), at(i + a, j + 2, k), t)); return cat(...q, s); }); };
  const n = R * nu, m = C * nv, p = [], uv = [], ix = [];
  for (let a = 0; a <= n; a++) for (let b = 0; b <= m; b++) { const q = pt(a / nu, b / nv); p.push(...q); uv.push(.5 + q[0] / 1.7, .5 + (q[2] + Math.max(-1, Math.min(1, q[2] / .5)) * (.9 - q[1])) / 1.7); if (a < n && b < m) { const k = a * (m + 1) + b; ix.push(...(rev ? [k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2] : [k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); g.userData.pt = pt; return g;
}
function flipX(g) { const q = g.clone(); q.scale(-1, 1, 1); const a = q.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } q.computeVertexNormals(); return q; }
// panels meet without a visible join: shared edges take the mean normal
function weld(gs) { const map = new Map(); for (const g of gs) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2000)).join(); (map.get(k) ?? map.set(k, []).get(k)).push([n, i]); } }
  for (const l of map.values()) if (l.length > 1) { const s = V(0, 0, 0), v = V(0, 0, 0), f = V(0, 0, 0).fromBufferAttribute(...l[0]); for (const [n, i] of l) { v.fromBufferAttribute(n, i); if (v.dot(f) > .4) s.add(v); } s.normalize(); for (const [n, i] of l) { v.fromBufferAttribute(n, i); if (v.dot(f) > .4) n.setXYZ(i, s.x, s.y, s.z); } } }

function wheel(M, K, r, w, D) {
  const g = new THREE.Group(), b = .205, lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 56).rotateZ(-PI / 2), m, 0, 0, 0, g);
  const rub = phys({color: 0x151515, roughness: .82, envMapIntensity: .5});
  const T = tyreParts([[-w * .74, b], [-w * .95, b + (r - b) * .3], [-w, b + (r - b) * .62], [-w * .93, r - .026], [-w * .80, r - .009], [0, r - .004], [w * .80, r - .009], [w * .93, r - .026], [w, b + (r - b) * .62], [w * .95, b + (r - b) * .3], [w * .74, b]]);
  K.add(T.carcass, rub, 0, 0, 0, g);
  const L = [], N = 60, d = PI * 2 / N; for (let i = 0; i < N; i++) for (const [s0, s1, o] of [[.17, .33, 0], [.36, .49, .4], [.51, .64, 0], [.67, .83, .4]]) L.push(T.block([[(i + o) * d + d * .1, s0], [(i + o) * d + d * .86, s0], [(i + o) * d + d * .86, s1], [(i + o) * d + d * .1, s1]], .006, {nu: 1, nv: 2}));
  K.add(T.merge(L), rub, 0, 0, 0, g);
  const f = w * .80;                                                                   // the outer face of the rim
  const pol = D.aged ? phys({color: 0x8a867c, metalness: .5, roughness: .55, side: 2}) : phys({color: 0xd9dbda, metalness: 1, roughness: .16, side: 2}), grey = phys({color: 0x6f7376, metalness: .6, roughness: .38, clearcoat: .5, side: 2}), dark = phys({color: 0x090909, roughness: .9, side: 2});
  if (D.steel) {                                                                       // painted steel wheel and its chrome dome
    const wh = phys({color: D.aged ? 0xa59c86 : 0xd6d3c8, roughness: D.aged ? .7 : .3, clearcoat: D.aged ? 0 : .7, side: 2});
    lathe([[b + .006, f - .004], [b + .004, f + .006], [b - .012, f], [b - .02, f - .022], [b - .05, f - .032], [b - .062, f - .022], [b - .085, f - .02], [.09, f - .024], [.001, f - .024]], wh);
    lathe([[.098, f - .022], [.092, f - .008], [.072, f + .010], [.04, f + .022], [.001, f + .026]], D.aged ? pol : M.chrome); return g;
  }
  lathe([[b + .007, f - .006], [b + .006, f + .004], [b - .006, f + .003], [b - .012, f - .012], [b - .018, f - .035], [b - .042, f - .042], [b - .046, f - .055], [b - .03, f - .09]], pol);
  lathe([[b - .02, f - .085], [.07, f - .10], [.001, f - .10]], dark);
  for (let i = 0; i < 5; i++) { const p = [], ix = [], n = 12, m = 10; for (let a = 0; a <= n; a++) { const t = a / n, rr = .040 + t * (b - .082), hw = .026 - .009 * Math.sin(PI * Math.min(1, t * 1.25)) + .010 * Math.max(0, t - .7) / .3, cx = f - .030 - .020 * t - .012 * t * t + .010 * Math.sin(PI * t); for (let c = 0; c <= m; c++) { const h = PI * c / m; p.push(cx - .022 + .024 * Math.pow(Math.sin(h), .6), rr, Math.cos(h) * hw); if (a < n && c < m) { const k = a * (m + 1) + c; ix.push(k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2); } } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); q.computeVertexNormals(); K.add(q, grey, 0, 0, 0, g).rotation.x = i / 5 * PI * 2;
    const a = (i + .5) / 5 * PI * 2; K.cyl(.009, .009, .022, M.chrome, f - .030, Math.cos(a) * .052, Math.sin(a) * .052, 'x', 6, g); }
  lathe([[.068, f - .05], [.066, f - .038], [.040, f - .034], [.036, f - .016], [.030, f - .008], [.001, f - .005]], pol);
  // gold raised lettering, my own maker's name
  const txt = canvasTex(1024, 1024, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#b98d3c'; c.font = '800 62px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; const rad = 512 * (b + (r - b) * .52) / r; for (const [s, a0] of [['ALAMEDA', 0], ['BEACH T/A', PI]]) for (let k = 0; k < s.length; k++) { const a = a0 + (k - (s.length - 1) / 2) * .150; c.save(); c.translate(512 + Math.sin(a) * rad, 512 - Math.cos(a) * rad); c.rotate(a); c.fillText(s[k], 0, 0); c.restore(); } });
  const pr = new THREE.RingGeometry(b + .02, r - .03, 72, 3), pa = pr.attributes.position; for (let i = 0; i < pa.count; i++) { const q = (Math.hypot(pa.getX(i), pa.getY(i)) - b) / (r - b); pa.setZ(i, w * (q < .3 ? .74 + .21 * q / .3 : q < .62 ? .95 + .05 * (q - .3) / .32 : 1 - .07 * (q - .62) / .3) + .0035); } const uvs = pr.attributes.uv; for (let i = 0; i < pa.count; i++) uvs.setXY(i, .5 + pa.getX(i) / r / 2, .5 + pa.getY(i) / r / 2); pr.rotateY(PI / 2); pr.computeVertexNormals();
  K.add(pr, phys({map: txt, transparent: true, alphaTest: .4, roughness: .7}), 0, 0, 0, g); return g;
}

export function build(M, {paint = 'tangerine'} = {}) {
  const D = DRESS[paint] ?? DRESS.tangerine, K = makeKit(M), {add, box, cyl, torus, tube, label} = K, dylan = paint === 'dylan', chr = D.aged ? phys({color: 0x8d8778, metalness: .55, roughness: .55}) : M.chrome;
  const wrap=dylan?canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#19b6d5';g.fillRect(0,0,w,h);
    for(let k=-1;k<9;k++){g.beginPath();for(let i=0;i<=64;i++){const x=i*w/64,y=k*74+12*Math.sin(i*.17+k*.8)+5*Math.sin(i*.71);if(i===0)g.moveTo(x,y);else g.lineTo(x,y);}for(let i=64;i>=0;i--){g.lineTo(i*w/64,k*74+35+12*Math.sin(i*.17+k*.8)+5*Math.sin(i*.71));}g.closePath();g.fillStyle='#121217';g.fill();g.strokeStyle='#c62b2c';g.lineWidth=4;g.stroke();}
  }):null;
  if (wrap) { wrap.wrapS = wrap.wrapT = THREE.RepeatWrapping; wrap.repeat.set(1, 1.55); wrap.anisotropy = 8; }
  const flake = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#cccccc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4200; i++) { const q = rnd(); g.fillStyle = q > .55 ? 'rgba(255,255,255,' + (.35 + rnd() * .65) + ')' : 'rgba(60,60,60,.35)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }); flake.wrapS = flake.wrapT = THREE.RepeatWrapping; flake.repeat.set(2.4, 2.4);
  const worn = D.aged ? canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#d9d2c6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 130, q = g.createRadialGradient(x, y, 0, x, y, r), c = rnd() > .5 ? '255,246,230' : '96,70,52'; q.addColorStop(0, `rgba(${c},.16)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 2600; i++) { g.fillStyle = rnd() > .4 ? 'rgba(70,46,30,.30)' : 'rgba(255,250,240,.35)'; const a = rnd() * 2.4 + .6; g.fillRect(rnd() * w, rnd() * h, a, a); } }) : null;
  const body = phys({color: D.c, map: wrap ?? worn ?? (D.flake === 0 ? null : flake), roughness: D.aged ? .8 : .28, metalness: D.aged || dylan ? 0 : .22, clearcoat: D.aged ? .03 : 1, clearcoatRoughness: .05, envMapIntensity: D.aged ? .45 : 1.05});
  const under = phys({color: 0x0a0a0a, roughness: .9, envMapIntensity: .25, side: THREE.BackSide}), inner = body.clone(); inner.side = THREE.DoubleSide; if (wrap) { inner.map = null; inner.color.set(0x19a0bb); }
  const spray = phys({color: 0x111112, roughness: .62, envMapIntensity: .55, bumpMap: grain('#555555', ['rgba(255,255,255,.8)', 'rgba(0,0,0,.6)'], 5200, 2.2, {repeat: [3, 3]}), bumpScale: 2.2, side: 2}), blk = phys({color: 0x0c0c0c, roughness: .55, side: 2}), vinyl = phys({color: D.aged ? 0x2b2620 : 0x111112, roughness: .46, clearcoat: D.aged ? 0 : .35, clearcoatRoughness: .4}), mat = phys({color: 0x131313, roughness: 1, envMapIntensity: .2, side: 2});

  // ---- the shell
  const cowl = [[.50, .800, .47], [.595, .716, .47], [.660, .690, .47], [.672, .640, .47], [.668, .580, .47]], bulk = [[.555, .908, -.60], [.640, .896, -.60], [.692, .868, -.60], [.712, .810, -.60], [.712, .745, -.60]];
  const FRONT = [
    [[0, .872, .47], [.20, .868, .47], [.40, .845, .47], ...cowl],
    [[0, .848, .68], [.20, .842, .68], [.375, .812, .68], [.47, .770, .68], [.60, .760, .68], [.682, .742, .68], [.704, .712, .68], [.700, .672, .68]],
    [[0, .806, .90], [.20, .796, .90], [.355, .762, .90], [.46, .757, .90], [.60, .792, .90], [.692, .785, .90], [.722, .768, .90], [.720, .742, .90]],
    [[0, .748, 1.06], [.19, .737, 1.06], [.34, .705, 1.06], [.45, .725, 1.06], [.60, .790, 1.06], [.70, .786, 1.06], [.734, .772, 1.06], [.733, .748, 1.06]],
    [[0, .682, 1.165], [.185, .671, 1.165], [.325, .640, 1.165], [.425, .672, 1.170], [.56, .748, 1.175], [.675, .772, 1.175], [.725, .763, 1.175], [.732, .748, 1.170]],
    [[0, .606, 1.232], [.18, .596, 1.230], [.31, .570, 1.224], [.385, .588, 1.216], [.46, .628, 1.210], [.53, .662, 1.204], [.565, .672, 1.200], [.575, .664, 1.194]],
    [[0, .515, 1.268], [.17, .508, 1.266], [.285, .490, 1.258], [.330, .490, 1.252], [.355, .492, 1.248], [.372, .492, 1.244], [.380, .490, 1.238], [.381, .486, 1.230]],
    [[0, .425, 1.268], [.15, .420, 1.264], [.26, .410, 1.254], [.300, .408, 1.248], [.318, .407, 1.242], [.328, .406, 1.236], [.332, .405, 1.230], [.332, .404, 1.222]],
    [[0, .340, 1.240], [.13, .342, 1.236], [.23, .348, 1.228], [.262, .350, 1.222], [.276, .351, 1.216], [.284, .352, 1.210], [.288, .353, 1.204], [.288, .354, 1.196]]];
  const MID = [cowl,
    [[.50, .700, .25], [.555, .694, .25], [.632, .676, .25], [.648, .630, .25], [.643, .574, .25]],
    [[.50, .706, 0], [.555, .704, 0], [.636, .688, 0], [.655, .648, 0], [.650, .604, 0]],
    [[.505, .738, -.25], [.562, .736, -.25], [.650, .718, -.25], [.670, .676, -.25], [.666, .637, -.25]],
    [[.515, .800, -.46], [.580, .796, -.46], [.668, .774, -.46], [.690, .728, -.46], [.688, .682, -.46]],
    bulk];
  const REAR = [
    [[0, .912, -.60], [.20, .912, -.60], [.40, .911, -.60], ...bulk],
    [[0, .934, -.80], [.20, .934, -.80], [.40, .934, -.80], [.56, .930, -.80], [.67, .912, -.80], [.745, .885, -.80], [.775, .848, -.80], [.774, .806, -.80]],
    [[0, .940, -1.0], [.20, .940, -1.0], [.40, .940, -1.0], [.57, .935, -1.0], [.69, .915, -1.0], [.772, .888, -1.0], [.803, .856, -1.0], [.802, .822, -1.0]],
    [[0, .940, -1.15], [.20, .940, -1.15], [.40, .940, -1.15], [.57, .934, -1.155], [.69, .912, -1.16], [.775, .884, -1.16], [.806, .852, -1.16], [.804, .822, -1.15]],
    [[0, .928, -1.225], [.20, .928, -1.225], [.39, .926, -1.23], [.55, .915, -1.24], [.67, .890, -1.24], [.755, .862, -1.23], [.790, .834, -1.215], [.794, .814, -1.20]],
    [[0, .880, -1.270], [.20, .878, -1.270], [.345, .868, -1.285], [.50, .850, -1.305], [.62, .832, -1.300], [.710, .818, -1.280], [.752, .806, -1.258], [.768, .796, -1.235]],
    [[0, .834, -1.292], [.22, .826, -1.296], [.300, .800, -1.330], [.435, .784, -1.358], [.56, .782, -1.345], [.655, .784, -1.312], [.705, .782, -1.282], [.728, .780, -1.255]],
    [[0, .822, -1.290], [.255, .806, -1.298], [.285, .748, -1.368], [.400, .728, -1.396], [.52, .738, -1.380], [.610, .754, -1.340], [.665, .766, -1.300], [.692, .770, -1.270]]];
  const f0 = net(FRONT, 14, 7, true, true), m0 = net(MID, 16, 7), r0 = net(REAR, 12, 7, true), f1 = flipX(f0), m1 = flipX(m0), r1 = flipX(r0), G = [f0, f1, m0, m1, r0, r1]; weld(G);
  for (const g of G) { const mesh = add(g, body); mesh.userData.manxShell = true; add(g, under).castShadow = false; }
  // the raised rib along the deck, the hooded scoop over the engine, black edge trim
  for (const s of [1, -1]) tube([[s * .43, .944, -.66], [s * .43, .952, -.8], [s * .43, .950, -1.12], [s * .42, .934, -1.21]], .012, body, {bend: .08});
  { const p = [], ix = []; for (let a = 0; a <= 10; a++) for (let b = 0; b <= 16; b++) { const t = a / 10, h = PI * b / 16, w = .165 * (1 - .15 * t); p.push(Math.cos(h) * w, .868 - .020 * t + Math.sin(h) * .040 * (.35 + .65 * t), -1.262 - .052 * t); if (a < 10 && b < 16) { const k = a * 17 + b; ix.push(k, k + 17, k + 1, k + 1, k + 17, k + 18); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); q.setIndex(ix); q.computeVertexNormals(); add(q, inner);
    tube(Array.from({length: 17}, (_, b) => [Math.cos(PI * b / 16) * .140, .848 + Math.sin(PI * b / 16) * .040, -1.315]), .005, blk, {bend: .01}); }
  if (dylan) { const art = new THREE.TextureLoader().load('data:image/webp;base64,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'); art.colorSpace = THREE.SRGBColorSpace;
    // the owner's bonnet picture, laid on the new bonnet
    const p = [], uv = [], ix = []; for (let a = 0; a <= 28; a++) for (let b = 0; b <= 24; b++) { const u = .55 + 2.75 * a / 28, v = b / 12 - 1, q = f0.userData.pt(u, Math.abs(v) * 1.75); p.push(q[0] * (v < 0 ? -1 : 1), q[1] + .004, q[2] + .003); uv.push(b / 24, 1 - a / 28); if (a < 28 && b < 24) { const k = a * 25 + b; ix.push(k, k + 25, k + 1, k + 1, k + 25, k + 26); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals();
    add(q, phys({map: art, color: 0xffffff, roughness: .28, clearcoat: 1, side: 2, polygonOffset: true, polygonOffsetFactor: -2})); }

  // ---- the black tub, its floor and the painted inside of the shell
  const quad = (A, m, par) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return add(g, m, 0, 0, 0, par); };
  for (const s of [1, -1]) {
    quad([[s * .52, .315, .66], [s * .52, .315, -.535], [s * .565, .72, -.60], [s * .565, .66, .50]], spray); quad([[s * .52, .315, .66], [s * .565, .66, .50], [s * .565, .72, .62], [s * .53, .70, .72]], spray);
    quad([[s * .49, .33, .47], [s * .49, .33, -.52], [s * .505, .705, -.57], [s * .505, .70, .47]], inner); quad([[s * .505, .70, -.20], [s * .505, .70, -.575], [s * .555, .905, -.595], [s * .515, .80, -.46]], inner);
    quad([[s * .52, .315, -.535], [s * .42, .36, -.60], [s * .44, .92, -.62], [s * .70, .84, -.60]], spray);            // front wall of the rear wheel well
    quad([[s * .42, .36, -.60], [s * .33, .55, -1.24], [s * .40, .92, -1.22], [s * .44, .92, -.62]], spray);
    quad([[s * .53, .315, .66], [s * .33, .34, .70], [s * .36, .74, .72], [s * .68, .72, .66]], spray); quad([[s * .33, .34, .70], [s * .29, .37, 1.20], [s * .33, .60, 1.17], [s * .36, .77, .72]], spray);
    tube([[s * .525, .315, .66], [s * .525, .315, -.535]], .014, blk);
  }
  box(1.03, .03, 1.24, mat, 0, .315, .05); box(.62, .10, .5, blk, 0, .34, .9, .02); box(.98, .40, .02, mat, 0, .52, .62); box(1.0, .28, .02, inner, 0, .765, -.585); box(1.12, .60, .02, spray, 0, .62, -.625);
  // dash: painted, hung from the cowl
  { const p = [], ix = []; for (let a = 0; a <= 8; a++) for (let b = 0; b <= 24; b++) { const t = a / 8, x = (b / 12 - 1) * (.50 - .03 * t), c = 1 - (x / .5) ** 4; p.push(x, .80 + .068 * c - t * .125 * (.6 + .4 * c), .468 - .055 * Math.sin(PI * Math.min(1, t * 1.4) / 2) - .01 * t); if (a < 8 && b < 24) { const k = a * 25 + b; ix.push(k, k + 1, k + 25, k + 1, k + 26, k + 25); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); q.setIndex(ix); q.computeVertexNormals(); add(q, inner); }
  tube([[-.47, .845, .450], [-.25, .872, .450], [.25, .872, .450], [.47, .845, .450]], .011, blk, {bend: .1});
  const face = (r, x, y, z, draw) => { const t = canvasTex(256, 256, draw), m = add(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({map: t, roughness: .4}), x, y, z); m.rotation.y = PI; torus(r + .003, .005, chr, x, y, z); return m; };
  face(.052, .075, .795, .398, g => { g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6d6a62'; g.beginPath(); g.arc(128, 128, 60, 0, 7); g.fill(); g.fillStyle = g.strokeStyle = '#e6e4d8'; g.font = '700 24px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 9; i++) { const a = PI * .72 + (i - 1) / 8 * PI * 1.56; g.fillText(i * 10, 128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.lineWidth = 3; g.beginPath(); g.moveTo(128 + Math.cos(a) * 74, 128 + Math.sin(a) * 74); g.lineTo(128 + Math.cos(a) * 64, 128 + Math.sin(a) * 64); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(76, 178); g.stroke(); g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill(); });
  box(.045, .055, .012, chr, -.035, .800, .402, .006); label(.036, .046, (g, w, h) => { g.fillStyle = '#101214'; g.fillRect(0, 0, w, h); g.strokeStyle = '#eee'; g.lineWidth = 9; g.beginPath(); g.moveTo(w * .5, h * .8); g.lineTo(w * .62, h * .25); g.stroke(); }, -.035, .800, .3945, {ry: PI});
  for (const [x, y, c] of [[.005, .825, 0], [.0, .765, 1], [-.075, .755, 0]]) c ? cyl(.012, .012, .014, chr, x, y, .398, 'z', 16) : cyl(.012, .009, .030, phys({color: 0xe0d9bd, roughness: .4}), x, y, .392, 'z', 16); cyl(.007, .007, .012, M.red, -.085, .825, .400, 'z', 12);
  label(.085, .036, (g, w, h) => { g.fillStyle = '#cfcfca'; g.fillRect(0, 0, w, h); g.fillStyle = '#15171a'; g.font = '700 ' + h * .32 + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MANX', w / 2, h * .34); g.fillText('ALAMEDA', w / 2, h * .70); }, -.17, .795, .397, {ry: PI});

  // ---- windscreen: polished hoop from the door sills over the glass
  const wb = [.565, .700, .505], wt = [.500, 1.236, .240], lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), g0 = lerp(wb, wt, .33);
  const refl = s => p => [s * p[0], p[1], p[2]]; tube([wb, wt, refl(-1)(wt), refl(-1)(wb)], .0155, chr, {bend: .085});
  tube([[g0[0], g0[1], g0[2]], [-g0[0], g0[1], g0[2]]], .012, blk); quad([refl(-1)(g0), g0, lerp(wb, wt, .985), refl(-1)(lerp(wb, wt, .985))], M.glass).renderOrder = 2;
  for (const [x, s] of [[.20, 1], [-.17, 1]]) { cyl(.010, .010, .03, chr, x, .886, .43, 'y', 10); tube([[x, .895, .425], [x + s * .13, 1.00, .372]], .0035, chr); tube([[x + s * .04, .955, .392], [x + s * .20, 1.035, .350]], .0045, blk); }
  tube([[0, 1.226, .245], [0, 1.185, .215]], .005, chr); box(.125, .050, .018, chr, 0, 1.165, .205, .008); { const m = quad([[-.054, 1.147, .1945], [.054, 1.147, .1945], [.054, 1.183, .1945], [-.054, 1.183, .1945]], phys({color: 0x9fb0b8, metalness: 1, roughness: .08, side: 2})); m.castShadow = false; }
  for (const s of [1, -1]) { const p = lerp(wb, wt, .80); tube([[s * p[0], p[1], p[2]], [s * .575, 1.165, .265], [s * .625, 1.115, .225]], .006, chr, {bend: .02}); const g = new THREE.Group(); g.position.set(s * .635, 1.090, .215); g.rotation.y = s * -.25; K.root.add(g); box(.062, .092, .022, blk, 0, 0, 0, .010, g); box(.054, .084, .004, phys({color: 0x9fb0b8, metalness: 1, roughness: .08}), 0, 0, -.012, .002, g); }
  // ---- roll bar
  tube([[.505, .90, -.635], [.480, 1.275, -.715], [-.480, 1.275, -.715], [-.505, .90, -.635]], .023, chr, {bend: .10}); for (const s of [1, -1]) cyl(.045, .045, .010, chr, s * .505, .928, -.645, 'y', 20);

  // ---- lamps on their stalks, amber pods, badge, front bar
  const lens = phys({color: 0xdfe6e8, metalness: .35, roughness: .12, clearcoat: 1, map: canvasTex(256, 256, (g, w, h) => { const q = g.createRadialGradient(128, 128, 8, 128, 128, 128); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#aeb8bc'); q.addColorStop(1, '#5d666a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(50,60,66,.45)'; g.lineWidth = 2; for (let x = 0; x < 256; x += 11) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (const y of [80, 128, 176]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } })});
  for (const s of [1, -1]) {
    const g = new THREE.Group(); g.position.set(s * .437, .832, 1.115); K.root.add(g);
    add(new THREE.LatheGeometry([[.001, -.115], [.030, -.110], [.058, -.088], [.078, -.050], [.087, -.005], [.088, .050], [.092, .056], [.092, .070], [.080, .074]].map(p => V2(...p)), 44).rotateX(PI / 2), D.aged ? blk : chr, 0, 0, 0, g); add(new THREE.SphereGeometry(.16, 36, 10, 0, PI * 2, 0, .53).rotateX(PI / 2), lens, 0, 0, -.068, g);
    cyl(.014, .018, .06, chr, 0, -.105, 0, 'y', 14, g); cyl(.030, .034, .012, blk, 0, -.128, 0, 'y', 18, g);
    cyl(.036, .038, .012, chr, s * .635, .796, 1.045, 'y', 24); cyl(.026, .034, .030, M.amber, s * .635, .816, 1.045, 'y', 24);
    // rear lamps: tall ovals in dark teardrop pods, sunk into the tail
    const o = new THREE.Group(); o.position.set(s * .585, .848, -1.302); o.rotation.set(-.42, PI - s * .20, 0, 'YXZ'); K.root.add(o); const E = (w, h, d, m, y, z) => add(new THREE.SphereGeometry(1, 30, 16).scale(w, h, d), m, 0, y, z, o);
    E(.062, .098, .034, blk, .016, -.004); E(.050, .078, .040, chr, 0, .008); 
    for (const [m, a, b] of [[M.amber, 0, .40], [M.red, .40, 1]]) add(new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, PI * a, PI * (b - a)).scale(.043, .070, .046), m, 0, 0, .014, o);
  }
  if (!dylan) cyl(.016, .020, .022, chr, 0, .790, .985, 'y', 18); if (!dylan) torus(.022, .005, chr, 0, .783, .985, 'y');
  { const g = new THREE.Group(); g.position.set(0, .588, 1.248); g.rotation.x = -.42; K.root.add(g); label(.075, .098, (c, w, h) => { c.fillStyle = '#0b0b0c'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * .62); c.quadraticCurveTo(w * .9, h * .95, w / 2, h); c.quadraticCurveTo(w * .1, h * .95, 0, h * .62); c.fill(); c.strokeStyle = '#8b8d8f'; c.lineWidth = w * .035; c.stroke(); c.fillStyle = '#a9abad'; c.font = '800 ' + w * .25 + 'px Arial'; c.textAlign = 'center'; c.fillText('MANX', w / 2, h * .40); }, 0, 0, .002, {par: g}); }
  tube([[-.300, .400, 1.305], [-.215, .555, 1.385], [.215, .555, 1.385], [.300, .400, 1.305]], .014, chr, {bend: .055}); tube([[-.305, .395, 1.303], [.305, .395, 1.303]], .013, chr); for (const s of [1, -1]) tube([[s * .27, .40, 1.31], [s * .24, .37, 1.02]], .012, blk);
  label(.115, .045, (g, w, h) => { g.fillStyle = '#0c0c0d'; g.font = 'italic 900 ' + h * .95 + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('manx', w / 2, h / 2, w * .96); }, .435, .842, -1.322, {ry: PI - .10, rx: -.35});

  // ---- running gear
  for (const y of [.30, .385]) cyl(.030, .030, .84, M.iron, 0, y, 1.0, 'x', 16);
  for (const s of [1, -1]) { for (const y of [.30, .385]) tube([[s * .42, y, 1.0], [s * .53, y - .015, .94]], .018, M.iron); cyl(.026, .026, .24, M.iron, s * .47, .47, .97, 'y', 14); for (let k = 0; k < 7; k++) torus(.036, .006, blk, s * .47, .40 + k * .025, .97, 'y'); tube([[0, .33, 1.09], [s * .52, .31, 1.09]], .009, M.iron); cyl(.10, .10, .05, M.iron, s * .575, RF, 1.0, 'x', 24);
    tube([[s * .12, .345, -1.0], [s * .56, RR, -1.0]], .038, M.iron); cyl(.050, .050, .12, blk, s * .20, .345, -1.0, 'x', 18); box(.03, .07, .46, M.iron, s * .47, .335, -.78, .01); cyl(.026, .026, .26, M.iron, s * .47, .50, -1.03, 'y', 14); cyl(.115, .115, .06, M.iron, s * .575, RR, -1.0, 'x', 24); }
  // ---- the engine: flat-four, fan shroud, single carburettor and its ribbed filter, dynamo pulley, four-into-one exhaust
  const al = phys({color: 0x9a9c9b, metalness: .75, roughness: .42}), dk = phys({color: 0x26282a, metalness: .5, roughness: .5});
  box(.30, .22, .30, al, 0, .40, -1.16, .03); cyl(.115, .14, .20, al, 0, .37, -.93, 'z', 28); cyl(.155, .155, .13, blk, -.02, .60, -1.10, 'z', 36); box(.52, .17, .13, blk, -.02, .56, -1.10, .04);
  for (const s of [1, -1]) { for (const z of [-1.10, -1.24]) for (let k = 0; k < 7; k++) cyl(.062, .062, .006, al, s * (.17 + k * .018), .385, z, 'x', 24); box(.045, .13, .27, al, s * .315, .385, -1.17, .015); box(.05, .10, .25, D.aged ? dk : chr, s * .355, .375, -1.17, .02); tube([[0, .655, -1.21], [s * .10, .655, -1.21], [s * .29, .50, -1.20]], .019, al, {bend: .05}); }
  box(.085, .085, .085, al, 0, .690, -1.21, .012); box(.155, .010, .10, D.aged ? dk : chr, 0, .775, -1.21, .004); box(.155, .010, .10, D.aged ? dk : chr, 0, .728, -1.21, .004); for (let k = 0; k < 13; k++) box(.006, .040, .088, al, -.069 + k * .0115, .752, -1.21);
  cyl(.045, .045, .11, dk, -.10, .610, -1.22, 'z', 24); cyl(.062, .062, .012, al, -.10, .610, -1.29, 'z', 32); cyl(.026, .026, .022, chr, -.10, .610, -1.30, 'z', 20); cyl(.078, .078, .018, al, 0, .395, -1.335, 'z', 36); for (let k = 0; k < 6; k++) cyl(.013, .013, .020, dk, Math.cos(k * PI / 3) * .048, .395 + Math.sin(k * PI / 3) * .048, -1.336, 'z', 12); torus(.060, .006, blk, -.10, .610, -1.294, 'z'); tube([[-.158, .60, -1.294], [-.075, .385, -1.336]], .006, blk); tube([[-.045, .625, -1.294], [.075, .41, -1.336]], .006, blk);
  cyl(.032, .032, .10, dk, .12, .600, -1.27, 'y', 20); cyl(.042, .036, .035, phys({color: 0x3a1a12, roughness: .5}), .12, .665, -1.27, 'y', 20); for (let k = 0; k < 4; k++) tube([[.105 + k * .010, .685, -1.27], [.16 + k * .02, .70, -1.25], [k % 2 ? .32 : -.30, .45, -1.12 - (k > 1 ? .12 : 0)]], .0045, blk, {bend: .06});
  const ex = D.aged ? phys({color: 0x5a4030, metalness: .3, roughness: .75}) : phys({color: 0xc9ccce, metalness: 1, roughness: .2});
  tube([[.36, .34, -1.10], [.52, .36, -1.18], [.50, .44, -1.48], [.10, .46, -1.52], [-.02, .52, -1.50]], .021, ex, {bend: .06}); tube([[-.36, .34, -1.10], [-.52, .35, -1.18], [-.50, .40, -1.50], [.02, .40, -1.55], [.06, .47, -1.52], [-.02, .52, -1.50]], .021, ex, {bend: .05});
  tube([[.30, .33, -1.24], [.40, .34, -1.30], [.36, .355, -1.55], [-.02, .355, -1.57], [.02, .45, -1.53], [-.04, .52, -1.50]], .021, ex, {bend: .05}); tube([[-.30, .33, -1.24], [-.42, .34, -1.34], [-.34, .44, -1.53], [-.10, .53, -1.50]], .021, ex, {bend: .05});
  cyl(.040, .040, .06, ex, -.085, .52, -1.50, 'x', 24); { const g = new THREE.Group(); g.position.set(-.27, .505, -1.50); g.rotation.z = .10; K.root.add(g); cyl(.052, .052, .32, ex, 0, 0, 0, 'x', 32, g); } tube([[-.42, .49, -1.50], [-.53, .475, -1.505], [-.62, .43, -1.54]], .030, ex, {bend: .05});
  tube([[-.28, .47, -1.36], [-.30, .60, -1.47], [-.22, .66, -1.50], [.22, .66, -1.50], [.30, .60, -1.47], [.28, .47, -1.36]], .015, chr, {bend: .05});

  // ---- seats, floor lever, wheel
  const DX = .27; for (const x of [DX, -DX]) { const g = new THREE.Group(); g.position.set(x, .40, -.10); K.root.add(g); box(.40, .10, .42, vinyl, 0, 0, 0, .045, g).rotation.x = -.10; for (const s of [1, -1]) box(.055, .10, .40, vinyl, s * .185, .035, 0, .025, g).rotation.x = -.10; for (let k = -4; k <= 4; k++) box(.030, .014, .34, vinyl, k * .034, .052, .01, .006, g).rotation.x = -.10;
    const b = new THREE.Group(); b.position.set(0, .22, -.22); b.rotation.x = -.26; g.add(b); box(.40, .46, .075, vinyl, 0, 0, 0, .037, b); for (const s of [1, -1]) box(.045, .38, .07, vinyl, s * .185, -.03, .035, .022, b); for (let k = -4; k <= 4; k++) box(.030, .28, .014, vinyl, k * .034, -.05, .036, .006, b); }
  box(.94, .11, .26, vinyl, 0, .56, -.45, .04).rotation.x = -.15; { const b = new THREE.Group(); b.position.set(0, .75, -.555); b.rotation.x = -.22; K.root.add(b); box(.94, .34, .07, vinyl, 0, 0, 0, .034, b); for (let k = -13; k <= 13; k++) box(.028, .24, .012, vinyl, k * .033, 0, .034, .005, b); }
  box(.13, .09, .95, mat, 0, .355, -.02, .035); tube([[0, .40, .13], [0, .60, .06]], .007, chr); add(new THREE.SphereGeometry(.025, 20, 14), M.black, 0, .615, .055); tube([[0, .41, -.08], [0, .50, -.20]], .009, chr); cyl(.010, .010, .012, M.red, 0, .507, -.207, 'y', 12); for (const x of [.36, .28]) box(.045, .06, .012, blk, x, .43, .53, .004).rotation.x = -.4; box(.045, .13, .012, blk, .19, .40, .52, .004).rotation.x = -.6;
  const helm = new THREE.Group(); helm.position.set(DX, .850, .135); helm.rotation.x = .42; K.root.add(helm); torus(.172, .0145, M.black, 0, 0, 0, 'z', helm, 56);
  for (const a of [0, PI, -PI / 2]) { const s = box(.150, .030, .006, chr, Math.cos(a) * .088, Math.sin(a) * .088, .004, .002, helm); s.rotation.z = a; for (const t of [.062, .092, .120]) add(new THREE.CircleGeometry(.0085, 14).rotateY(PI), M.dark, Math.cos(a) * t, Math.sin(a) * t, -.001, helm); }
  cyl(.034, .034, .024, chr, 0, 0, -.004, 'z', 28, helm); cyl(.024, .024, .006, blk, 0, 0, -.019, 'z', 24, helm); { const c = new THREE.Group(); c.position.set(DX, .850, .135); c.rotation.x = .42; K.root.add(c); cyl(.020, .020, .34, blk, 0, 0, .18, 'z', 16, c); cyl(.030, .030, .09, phys({color: 0xcfc8b0, roughness: .45}), 0, 0, .06, 'z', 20, c); }
  // ---- the driver, seen from outside only
  const hide = m => { m.userData.driver = 1; return m; }, suit = hide(phys({color: 0x2f3a46, roughness: .85})), helmet = hide(phys({color: 0xd8d2c0, roughness: .3, clearcoat: 1})), visor = hide(phys({color: 0x14181c, roughness: .08, metalness: .4}));
  add(new THREE.SphereGeometry(.105, 28, 20).scale(1, 1.02, 1.08), helmet, DX, 1.06, -.20); add(new THREE.SphereGeometry(.107, 28, 10, PI * .2, PI * .6, PI * .38, PI * .2).scale(1, 1.02, 1.08), visor, DX, 1.06, -.20); add(new THREE.SphereGeometry(1, 24, 14).scale(.19, .26, .12), suit, DX, .76, -.25); for (const s of [-1, 1]) tube([[DX + s * .17, .88, -.24], [DX + s * .20, .76, -.05], [DX + s * .14, .87, .10]], .040, suit, {bend: .04});

  const wheels = [], WF = wheel(M, K, RF, .100, D), WR = wheel(M, K, RR, .128, D);
  for (const sd of [-1, 1]) for (const [z, wx, w, r] of [[ZF, WXF, WF, RF], [ZR, WXR, WR, RR]]) { const c = w.clone(); c.position.set(sd * wx, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r}); }
  return {root: K.root, wheels, steer: helm, name: 'MEYERS MANX', sub: 'VW flat-4 · fibreglass shell · ' + paint, length: 3.0, height: 1.3, centre: .6, cockpit: {eye: [DX, 1.03, -.19], fov: 76}};
}
