// Porsche 904 Carrera GTS (1964), from the owner's photos: one lofted glass-fibre skin. A low pointed nose with the headlamps under
// teardrop covers in the wing fronts, a steep wrap screen, a short roof the doors cut into, and two long sail panels running from the
// roof to a cut-off tail, with the engine deck sunk between them. Steel disc wheels, a wood-rimmed wheel, three hooded dials, blue velour seats.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .315, ZF = 1.095, ZR = -1.205, NOSE = 2.03, TAIL = -2.03, TRK = .655;
const SB = .8, ST = .27, RB = -.45, RW = -.62;   // screen base and top, the back of the roof, the foot of the rear window

const W = curve([[-2.03, .53], [-1.95, .64], [-1.8, .72], [-1.5, .77], [-1.2, .775], [-.8, .765], [-.4, .75], [0, .745], [.4, .75], [.8, .765], [1.1, .77], [1.45, .76], [1.7, .72], [1.88, .63], [1.97, .52], [2.03, .4]]),
  YB = curve([[-2.03, .3], [-1.8, .24], [-1.55, .17], [-.8, .125], [.75, .125], [1.3, .17], [1.5, .22], [1.75, .26], [1.95, .29], [2.03, .33]]),
  YC = curve([[-2.03, .46], [-1.9, .45], [-1.5, .42], [0, .4], [1.5, .4], [1.9, .38], [2.03, .37]]),
  // the crest: the top of the front wings, the waist along the doors, the top of the rear wings
  YW = curve([[-2.03, .725], [-1.9, .74], [-1.6, .745], [-1.2, .735], [-.8, .71], [-.4, .695], [0, .69], [.4, .69], [.8, .7], [.95, .705], [1.2, .7], [1.5, .68], [1.75, .63], [1.88, .57], [1.97, .5], [2.03, .43]]),
  XW = curve([[-2.03, .55], [-1.9, .63], [-1.5, .69], [-1.0, .71], [-.5, .72], [0, .715], [.5, .71], [.85, .68], [1.1, .67], [1.5, .66], [1.8, .6], [1.95, .48], [2.03, .32]]),
  // inside the crest: the valley beside the bonnet, the window sill, the foot of the sail panels
  X6 = curve([[-2.03, .5], [-1.9, .57], [-1.5, .62], [-1.0, .64], [-.6, .66], [-.45, .68], [0, .675], [.6, .66], [.8, .56], [.95, .48], [1.1, .44], [1.5, .42], [1.8, .37], [1.95, .3], [2.03, .2]]),
  Y6 = curve([[-2.03, .7], [-1.9, .71], [-1.5, .72], [-1.0, .73], [-.6, .725], [-.4, .71], [0, .705], [.6, .705], [.8, .7], [.95, .675], [1.2, .66], [1.5, .64], [1.7, .6], [1.85, .55], [1.95, .49], [2.03, .425]]),
  // the edge of the roof and the crest of each sail; inside it, the foot of the sail on the engine deck; the centre line
  X7 = pieces([[SB, .545], [1.2, .38], [1.7, .3], [2.03, .15]], [[ST, .42], [.55, .51], [SB, .56]], [[RB, .42], [0, .41], [ST, .42]], [[-2.03, .56], [-1.9, .58], [-1.4, .55], [-.9, .48], [RB, .42]]),
  Y7 = pieces([[SB, .7], [1.1, .675], [1.4, .655], [1.7, .6], [1.9, .5], [2.03, .42]], [[ST, 1.0], [.55, .86], [SB, .705]], [[RB, 1.0], [0, 1.01], [ST, 1.0]], [[-2.03, .725], [-1.77, .738], [-1.43, .76], [-1.09, .82], [-.75, .93], [-.6, .97], [RB, 1.0]]),
  X8 = pieces([[SB, .3], [1.2, .2], [2.03, .07]], [[ST, .24], [SB, .3]], [[RB, .24], [ST, .24]], [[-2.03, .44], [-1.5, .44], [-1.0, .4], [RW, .34], [RB, .24]]),
  Y8 = pieces([[SB, .715], [1.1, .68], [1.4, .665], [1.7, .605], [1.9, .505], [2.03, .425]], [[ST, 1.045], [.55, .875], [SB, .715]], [[RB, 1.045], [0, 1.055], [ST, 1.045]], [[-2.03, .705], [-1.9, .71], [-1.5, .725], [-1.0, .775], [RW, .83], [RB, 1.045]]),
  Y9 = pieces([[SB, .72], [1.1, .68], [1.4, .665], [1.7, .61], [1.9, .51], [2.03, .425]], [[ST, 1.06], [.55, .885], [SB, .72]], [[RB, 1.06], [0, 1.07], [ST, 1.06]], [[-2.03, .71], [-1.9, .715], [-1.5, .73], [-1.0, .78], [RW, .835], [RB, 1.06]]);

// Preserve tyre-centred crown and carry the opening smoothly down to the sill.
// Rear opening crown clears the actual .3155 m tyre envelope; keep lip and skin matched.
const opening = (z,c,r,k,hub) => {
  const d=Math.abs(z-c), edge=.045;
  if(d>=r+edge)return 0;
  if(d<r)return hub+Math.sqrt(Math.max(0,r*r-d*d))*k;
  const t=(d-r)/edge; return YB(z)+(hub-YB(z))*(1-t*t*(3-2*t));
};
const arch = z => Math.max(opening(z,ZF,.36,1,TR),opening(z,ZR,.37,.95,TR));

function rawSection(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YC(z), a + .03), yw = Math.max(YW(z), a + .06), xw = Math.min(XW(z), w - .05),
    sill = [w - .06, bo], c = [w, yc], sh = [w - .035, Math.max(yw - .075, yc + .02)], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), z > SB ? Math.min(Y6(z),yw-.022) : Math.max(Y6(z),yw-.04)],
    p7 = [Math.min(X7(z), p6[0] - .015), z > SB ? Y7(z) : Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SB && z > RB;
  return [arc2('low', 9, sill, [w - .003, bo + (yc - bo) * .4], c), arc2('up', 12, c, mid(c, sh, .025), sh), arc2('sh', 11, sh, [w - .04, yw + .004], top),
    arc2('led', 5, top, mid(top, p6, 0, .01), p6), arc2('side', 22, p6, mid(p6, p7, cab ? .05 : .03, .006), p7),
    arc2('roofo', 10, p7, [p7[0] - (p7[0] - p8[0]) * .15, Math.max(p7[1], p8[1]) + (cab ? .04 : .006)], p8), arc2('roofc', 11, p8, mid(p8, p9, 0, .006), p9)];
}

// Owner's Porsche Newsroom #33 side photo, Dec 25, 2026. Hand-digitized upper silhouette.
// Uniform scale: photographed hubs x=296,915, model wheelbase 2.300 m.
// Ground datum y=927 px; approximate manual picks, not a calibrated orthographic survey.
const OWNER_PROFILE_PX = [[55,812],[100,785],[150,765],[200,747],[250,733],[300,728],[350,730],[380,720],[420,700],[460,681],[500,660],[530,650],[570,648],[620,647],[670,650],[710,655],[750,666],[800,682],[850,700],[900,714],[950,720],[1000,726],[1050,732],[1100,737],[1120,740]];
const ownerZ = x => ZF - (x - 296) * (ZF-ZR)/619;
const ownerY = y => (927-y)*(ZF-ZR)/619;
const OWNER_FINAL = [[-880,441],[-846,465],[-739,524],[-576,590],[-412,651],[-257,697],[-108,730],[6,739],[130,735],[458,842],[595,912],[703,968],[776,1001],[844,1020],[917,1032],[1046,1035],[1294,1040],[1700,967],[1849,919],[2051,846],[2239,793],[2359,778],[2584,752],[2850,723],[2905,716],[2977,706]];
const ownerTop = curve(OWNER_FINAL.map(([s,y])=>[ZF-s/1000,y/1000]));
const profileCache = new Map();
function profileAt(z, raw) {
  if (profileCache.has(z)) return profileCache.get(z);
  const top = Math.max(...(raw || rawSection(z)).flatMap(r=>r.pts.map(p=>p[1])));
  // Keep wheel openings, lower body, and cockpit waist fixed. Distribute the
  // signed crown correction through the upper panel sections before lofting.
  const waist = .40 + .30*Math.max(0,1-Math.max(0,Math.abs(z+.05)-.4)/.5);
  const anchor = Math.min(top-.018, Math.max(waist,arch(z)+.012));
  const target = Math.max(anchor+.012,ownerTop(z));
  const f = {anchor,scale:(target-anchor)/(top-anchor)};
  if(profileCache.size>=4096)profileCache.clear();
  profileCache.set(z,f);
  return f;
}
function profileY(z,y) {
  const {anchor,scale}=profileAt(z);
  return y<=anchor?y:anchor+(y-anchor)*scale;
}
function unprofileY(z,y) {
  const {anchor,scale}=profileAt(z);
  return y<=anchor?y:anchor+(y-anchor)/scale;
}
function section(z) {
  const raw=rawSection(z), {anchor,scale}=profileAt(z,raw);
  return raw.map(r=>({...r,pts:r.pts.map(([x,y])=>[x,y<=anchor?y:anchor+(y-anchor)*scale])}));
}

// the door glass, the slot behind the door, and the teardrop lamp covers seen from the side
const WIN = [[.74, .72], [.36, .965], [-.31, .975], [-.335, .955], [-.335, .72]];
const VENT = [[-.45, .7], [-.45, .87], [-.47, .885], [-.49, .86], [-.49, .7]];
const COVER = [[2.04, .4], [1.96, .47], [1.86, .54], [1.74, .6], [1.6, .645], [1.48, .665], [1.48, .64], [1.6, .6], [1.74, .55], [1.86, .49], [1.96, .43]];
const inScreen = z => z < SB && z > ST, inRear = z => z < RB && z > RW;

function skin() {
  const zs = [NOSE, TAIL, ...OWNER_FINAL.map(([s])=>ZF-s/1000).filter(z=>z>TAIL && z<NOSE)];
  for (const b of [SB, ST, RB, RW]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .013) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - .37 * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .07, rear: .09, wellX: .5, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, unprofileY(z,y), WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && inScreen(z)) return 'glass';
    if (id === 'roofc' && inRear(z)) return 'glass';
    if (inPoly(z, unprofileY(z,y), VENT)) return 'vent';
    if (z > 1.5 && ((x - .6) / .15) ** 2 + ((unprofileY(z,y) - .5) / .13) ** 2 < 1) return 'cover';
    return 'paint';
  }});
}

// race numbers: a white disc with black figures
function roundel(num) {
  return canvasTex(512, 512, g => { g.fillStyle = '#f4f3ee'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = '#121212'; g.font = '700 270px "Helvetica Neue",Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 256, 270, 420); });
}
// the little crest on the nose and the wheel boss: a gold shield quartered red and black, no lettering
function crest() {
  return canvasTex(128, 160, g => { const s = new Path2D('M8 8 H120 V86 Q120 140 64 156 Q8 140 8 86 Z'); g.fillStyle = '#c9a23a'; g.fill(s); g.save(); g.clip(s);
    g.fillStyle = '#b01c14'; g.fillRect(14, 50, 46, 30); g.fillRect(68, 100, 46, 40); g.fillStyle = '#111'; g.fillRect(68, 50, 46, 30); g.fillRect(14, 100, 46, 40);
    g.fillStyle = '#e8c860'; g.fillRect(14, 14, 100, 30); g.restore(); g.strokeStyle = '#7a5a14'; g.lineWidth = 5; g.stroke(s); });
}
function dialFace(kind) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e8e6dc'; g.lineCap = 'round';
    const n = kind === 0 ? 41 : 21, a0 = PI * .75, a1 = PI * 2.25; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), big = i % (kind === 0 ? 5 : 4) === 0, r0 = big ? 88 : 98; g.lineWidth = big ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    if (kind === 0) { g.strokeStyle = '#c8281e'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 105, a0 + (a1 - a0) * .82, a1); g.stroke(); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 16, 0, 7); g.fill(); });
}

// steel disc wheel: a dished disc with a ring of slots, five nuts round a small cap, on a plain grooved racing tyre (no writing on it)
function wheel(M, K, disc) {
  const g = new THREE.Group();
  const T = tyreParts([[-.072, .198], [-.086, .214], [-.094, .25], [-.09, .283], [-.077, .303], [-.046, .313], [0, .3155], [.046, .313], [.077, .303], [.09, .283], [.094, .25], [.086, .214], [.072, .198]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.34, .405], [.425, .49], [.51, .575], [.595, .66]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.204, -.072], [.197, .052], [.208, .066], [.207, .077], [.196, .075], [.186, .06], [.178, .046]], disc);
  lathe([[.178, .046], [.16, .05], [.125, .056], [.09, .062], [.06, .067], [.052, .068]], disc);
  lathe([[.052, .068], [.046, .078], [.034, .086], [.016, .09], [.001, .091]], M.black);
  lathe([[.014, .0905], [.008, .094], [.001, .095]], M.chrome);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, s = K.add(new THREE.CircleGeometry(.0105, 18).scale(1, 2.1, 1), M.dark, .0585, Math.cos(a) * .148, Math.sin(a) * .148, g); s.rotation.set(-a, PI / 2, 0, 'XYZ'); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; K.cyl(.0095, .011, .018, M.chrome, .072, Math.cos(a) * .062, Math.sin(a) * .062, 'x', 6, g); }
  return g;
}

// paint as photographed: [body, metalness, roughness, wheel colour, number, stripe?]
const COL = {silver33: [0xc6cacd, .55, .26, 0xeeede6, '33'], red35: [0xd0190f, .04, .2, 0xc9ccce, '35'], silver98: [0xc2c6c9, .55, .26, 0xc9ccce, '98', true], olive63: [0xa1ab44, .25, .28, 0x141414, '63', false, true]};

export function build(M, {paint = 'olive63'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'olive63';
  const [hex, metal, rough, rimHex, num, striped, olive] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough * 1.07, clearcoat: 1, clearcoatRoughness: 0.085, envMapIntensity: 1.38});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x5d6d72); glass.opacity = .32;
  const cover = phys({color: 0x2a3438, metalness: .3, roughness: .04, clearcoat: 1, transparent: true, opacity: .45, depthWrite: false, envMapIntensity: 1.6});
  add(S.geo.paint, body).userData.p904Shell=true; add(S.geo.cap, body).userData.p904Shell=true; add(S.geo.vent, M.dark).userData.p904Shell=true; add(S.geo.under, M.dark);
  for (const g of [S.geo.glass, S.geo.pane]) {const m=add(g,glass);m.userData.p904Shell=true;m.castShadow=false;}
  { const e = add(S.geo.cover, cover); e.userData.p904Shell=true; e.castShadow = false; e.renderOrder = 2; }
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => {const yy=profileY(z,y);return [sd * (sideX(z, yy) + o), yy, z];});
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  // the first point of the skin met from the front (or from the back) at (x, y)
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const back = (x, y) => { let z = TAIL; for (; z < 0; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  // a sheet laid on the skin: on top (x across, z along), on a side (z along, y up), or on the nose (x across, y up)
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const decal = tex => new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: .3, metalness: .05, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false});
  const flat = hex => phys({color: hex, roughness: .28, clearcoat: 1, clearcoatRoughness: .05, polygonOffset: true, polygonOffsetFactor: -2});

  // ---- numbers: on both doors and on the bonnet
  const nm = decal(roundel(num));
  for (const sd of [-1, 1]) { const zc = .12, yc = .47, r = .2; sheet((u, v) => { const z = zc + (sd > 0 ? 1 - 2 * u : 2 * u - 1) * r, y = yc + (2 * v - 1) * r; return [sd * (sideX(z, y) + .004), y, z]; }, [16, 16], nm); }
  if (!olive) { const zc = 1.42, r = .19; sheet((u, v) => { const x = (2 * u - 1) * r * 1.25, z = zc - (2 * v - 1) * r; return [x, topY(z, x) + .004, z]; }, [16, 16], nm); }
  // ---- the blue and red stripe of No. 98, left of centre from nose to tail, over the roof and the engine deck
  if (striped) for (const [x0, x1, c] of [[-.25, -.19, 0x1d3f8c], [-.19, -.175, 0xeeede6], [-.175, -.115, 0xb3201a]])
    for (const [z0, z1] of [[NOSE - .02, SB + .01], [ST - .01, RB + .01], [RW - .01, TAIL + .03]]) sheet((u, v) => { const x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * v; return [x, topY(z, x) + .003, z]; }, [2, Math.ceil((z0 - z1) / .03)], flat(c));

  // ---- olive 63: silver bonnet and nose, silver sills, a silver stripe down the engine deck, black 7 roundels, PORSCHE in spaced capitals
  if (olive) {
    const sil = phys({color: 0xdadddd, metalness: .12, roughness: .34, clearcoat: 1, clearcoatRoughness: .05, polygonOffset: true, polygonOffsetFactor: -2});
    const z0 = NOSE - .015, z1 = SB + .1, hw = z => Math.max(.2, X6(z) - .025);
    sheet((u, v) => { const z = z0 + (z1 - z0) * v, x = (2 * u - 1) * hw(z); return [x, topY(z, x) + .003, z]; }, [14, 40], sil);
    sheet((u, v) => { const x = (2 * u - 1) * .54, y = .2 + .3 * v; return [x, y, front(x, y) + .004]; }, [16, 8], sil);
    for (const sd of [-1, 1]) sheet((u, v) => { const z = ZR + .42 + (ZF - .42 - ZR - .42) * u, y = YB(z) + .012 + (.285 - YB(z) - .012) * v; return [sd * (sideX(z, y) + .003), y, z]; }, [24, 3], sil);
    sheet((u, v) => { const z = RW - .01 + (TAIL + .03 - RW + .01) * v, x = (2 * u - 1) * .1; return [x, topY(z, x) + .003, z]; }, [3, 30], sil);
    const seven = decal(canvasTex(256, 256, g => { g.fillStyle = '#1b1c1d'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#c9cdcf'; g.font = 'italic 300 190px "Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('7', 134, 138); }));
    { const zc = 1.5, r = .2; sheet((u, v) => { const x = (2 * u - 1) * r, z = zc - (2 * v - 1) * r; return [x, topY(z, x) + .005, z]; }, [16, 16], seven); }
    for (const sd of [-1, 1]) { const zc = -.58, yc = .5, r = .065; sheet((u, v) => { const z = zc + (sd > 0 ? 1 - 2 * u : 2 * u - 1) * r, y = yc + (2 * v - 1) * r; return [sd * (sideX(z, y) + .004), y, z]; }, [8, 8], seven); }
    { const zc = -1.3, r = .13; sheet((u, v) => { const x = .3 + (2 * u - 1) * r, z = zc - (2 * v - 1) * r; return [x, topY(z, x) + .004, z]; }, [10, 10], nm); }
    const word = decal(canvasTex(1024, 96, g => { g.fillStyle = '#2a2c2e'; g.font = '500 70px "Helvetica Neue",Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '26px'; g.fillText('PORSCHE', 512, 52); }));
    for (const sd of [-1, 1]) { const zc = .12, L = .34, yc = .185, h = .028; sheet((u, v) => { const z = zc + (sd > 0 ? 1 - 2 * u : 2 * u - 1) * L, y = yc + (2 * v - 1) * h; return [sd * (sideX(z, y) + .004), y, z]; }, [20, 2], word); }
    sheet((u, v) => { const x = (2 * u - 1) * .36, y = .335 + (2 * v - 1) * .03; return [-x, y, front(x, y) + .006]; }, [16, 2], word);
  }

  for (const sd of [-1, 1]) {
    // screen pillars and the black frame round the door glass, with its sliding pane's rail
    tube(run(SB, ST, 16).map(z => [sd * (X7(z) + .004), profileY(z,Y7(z)) + .004, z]), .011, chr, {bend: .01});
    tube(onSide(sd, round(WIN, 8), .003), .0085, M.black, {closed: true, bend: .01});
    line(onSide(sd, run(.25, -.32, 12).map(z => [z, .725 + .0]), .006), .004, M.alloy);
    line(onSide(sd, [[.0, .73], [.0, .965]], .006), .006, M.black);
    // shut lines: the door (cut into the roof), the front lid, the rear clamshell
    line(onSide(sd, [[.58, .7], [.53, .55], [.49, .4], [.475, .25], [.47, .15], [.4, .135], [-.38, .135], [-.415, .15], [-.42, .4], [-.42, .7], [-.42, .9], [-.43, .995]]));
    line(onTop([[sd * .47, -.43], [sd * .4, -.43], [sd * .3, -.4], [sd * .3, .2], [sd * .4, ST + .01]]));
    line(onTop(run(SB + .02, 1.98, 30).map(z => [sd * Math.min(.46, X6(z) - .02), z])));
    line(onSide(sd, run(-.44, -1.2, 10).map(z => [z, .17])));
    // the wheel arch lips, rolled over
    for (const [c, R, k] of [[ZF, .36, 1], [ZR, .37, .95]]) tube(run(.03, PI - .03, 40).map(t => { const z = c - R * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .003), s[1] + .003, z]; }), .008, body, {bend: .006});
    // door pull and lock, near the back of the door
    { const z = -.33, y = .6, x = sideX(z, y); box(.012, .018, .075, chr, sd * (x + .006), y, z, .005); cyl(.011, .011, .01, chr, sd * (x + .004), y - .05, z + .01, 'x', 14); }
    // headlamp behind its cover, in a black bowl
    { const x = sd * .6, y = .5, z = front(x, y) - .06, l = K.lamp(.082, x, y, z, {rings: 2}); l.rotation.set(-.35, sd * .25, 0);
      const cup = add(new THREE.SphereGeometry(.13, 24, 12, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1.05, 1.25, .6), M.dark, x, y + .01, z - .01); cup.rotation.set(-.35, sd * .25, 0);
      tube(run(0, PI * 2, 40).map(t => { const xx = sd * (.6 + .15 * Math.cos(t)), yy = .5 + .13 * Math.sin(t); return [xx, yy, front(xx, yy) + .004]; }), .005, M.black, {closed: true, bend: .006}); }
    // round amber indicators low on the nose, and the black air intakes beside the middle one
    { const x = sd * .6, y = .27, z = front(x, y); cyl(.042, .042, .03, chr, x, y, z - .006, 'z', 28); add(new THREE.SphereGeometry(.038, 24, 10, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .6), M.amber, x, y, z + .006); }
    sheet((u, v) => { const x = sd * (.33 + .17 * u), y = .19 + .085 * v; return [x, y, front(x, y) + .004]; }, [6, 3], M.dark);
    // round chrome mirror on the left wing
    if (sd > 0) { const z = 1.05, x = .6, y = topY(z, x); tube([[x, y - .004, z], [x + .01, y + .06, z - .01]], .007, chr); const g = new THREE.Group(); g.position.set(x + .012, y + .09, z - .012); K.root.add(g); add(new THREE.SphereGeometry(.042, 24, 12, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1, 1, 1.4), chr, 0, 0, 0, g); add(new THREE.CircleGeometry(.04, 28), M.chrome, 0, 0, -.001, g).rotation.y = PI; }
    // tail: a round red lamp at each corner and a smaller one inboard; reflector below
    { for (const [x0, r] of [[.56, .046], [.4, .036]]) { const x = sd * x0, y = .6, z = back(x, y); cyl(r + .008, r + .008, .03, chr, x, y, z + .008, 'z', 28); add(new THREE.SphereGeometry(r, 24, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .5), M.red, x, y, z - .006); } }
    // the wipers, parked to the left
    line([[sd * .05 + .02, topY(SB, .1) + .018, SB - .015], [sd * .05 + .4, topY(SB, .45) + .02, SB - .04]], .005, M.black);
    cyl(.01, .01, .025, chr, sd * .05 + .02, topY(SB + .01, .05) + .006, SB + .01, 'y', 10);
  }
  // windscreen and rear window surrounds, and the line across the back of the roof where the clamshell opens
  for (const [z, hw] of [[SB + .004, .54], [ST - .004, .46]]) tube(run(-1, 1, 30).map(u => { const x = u * hw; return [x, topY(z, x) + .003, z]; }), .009, chr, {bend: .01});
  for (const [z, hw] of [[RB - .006, .27], [RW + .006, .35]]) tube(run(-1, 1, 20).map(u => { const x = u * hw; return [x, topY(z, x) + .003, z]; }), .007, M.black, {bend: .01});
  line(onTop(run(-1, 1, 20).map(u => [u * .3, RB + .012])));
  // front lid: front edge, fuel filler, the crest
  line(onTop(run(-1, 1, 20).map(u => [u * .44, 1.98])));
  { const x = -.3, z = .95, y = topY(z, x); cyl(.04, .044, .014, chr, x, y + .004, z, 'y', 28); box(.05, .008, .012, chr, x, y + .014, z, .003); }
  { const y = .37, z = front(0, y); add(new THREE.PlaneGeometry(.04, .05), new THREE.MeshStandardMaterial({map: crest(), transparent: true, roughness: .3, metalness: .4}), 0, y, z + .006).rotation.x = -.5; }
  // the long low intake under the nose
  sheet((u, v) => { const x = (2 * u - 1) * .29, y = .17 + .065 * v; return [x, y, front(x, y) + .004]; }, [10, 3], M.dark);
  tube(run(-1, 1, 24).map(u => { const x = u * .3, y = .24; return [x, y, front(x, y) + .006]; }), .005, M.black, {bend: .01});
  // engine lid: rows of louvres between the sails, and the lip along the tail
  for (let k = 0; k < 7; k++) { const z = -1.15 - k * .085; for (const sd of [-1, 1]) line(onTop(run(.06, .3, 6).map(x => [sd * x, z]), .004), .009, M.dark); }
  tube(run(-1, 1, 30).map(u => { const x = u * .5, y = topY(TAIL + .015, x); return [x, y + .006, TAIL + .02]; }), .012, body, {bend: .02});
  // twin tail pipes under the tail, and the black lower panel
  for (const x of [-.12, -.02]) { cyl(.032, .032, .26, chr, x, .3, TAIL - .02, 'z', 20); add(new THREE.CircleGeometry(.026, 20), M.dark, x, .3, TAIL - .151).rotation.y = PI; }


  // ---- cockpit: floor mats, blue velour buckets, the black dash with three hooded dials, the wood-rimmed wheel
  const velour = phys({color: 0x1f5878, roughness: .95, sheen: 1, sheenColor: 0x6fa6c4, sheenRoughness: .6, map: grain('#cfd8dc', ['rgba(255,255,255,.12)', 'rgba(20,40,60,.18)'], 4000, 2, {repeat: [3, 3]})});
  const crinkle = phys({color: 0x16171a, roughness: .78, map: grain('#bfc0c2', ['rgba(255,255,255,.15)', 'rgba(0,0,0,.2)'], 6000, 1.2, {repeat: [4, 4]})});
  const shell = phys({color: 0x6e7174, roughness: .7}), mat = phys({color: 0xcdbb92, roughness: .95}), wood = phys({color: 0x8a5426, roughness: .3, clearcoat: 1, clearcoatRoughness: .1, map: grain('#e0b07a', ['rgba(120,60,20,.35)', 'rgba(250,220,170,.25)'], 900, 6, {repeat: [6, 1]})});
  box(1.26, .02, 1.25, mat, 0, .145, .14, .005); box(.2, .16, 1.0, shell, 0, .22, .08, .04);
  box(.7, .012, .72, M.trim, 0, .995, -.09, .005); box(1.3, .5, .05, shell, 0, .4, RB - .02, .02); box(1.3, .03, .25, shell, 0, .66, RB - .12, .01);
  for (const sd of [-1, 1]) { box(.04, .4, .75, shell, sd * .7, .38, -.02, .02); }
  for (const x of [-.3, .3]) {
    box(.42, .07, .46, velour, x, .2, -.12, .03);
    const b = new THREE.Group(); b.position.set(x, .5, -.36); b.rotation.x = -.38; K.root.add(b); box(.42, .62, .08, velour, 0, 0, 0, .035, b);
    for (const s of [-1, 1]) { box(.06, .55, .13, velour, s * .2, -.02, .035, .03, b); box(.06, .09, .4, velour, x + s * .2 - x, 0, 0, .03).position.set(x + s * .2, .25, -.12); }
  }
  // the dash: a black crinkle panel under the screen, a hood over the three dials in front of the driver, switches and knobs
  box(1.3, .11, .2, crinkle, 0, .62, .66, .03); box(1.26, .04, .26, crinkle, 0, .68, .7, .015);
  { const x = .3, hz = .53; box(.4, .04, .17, crinkle, x, .775, hz + .055, .02); box(.4, .15, .03, crinkle, x, .7, hz + .1, .01);
    for (const [dx, r, k] of [[-.12, .046, 1], [0, .056, 0], [.12, .046, 1]]) { const g = new THREE.Group(); g.position.set(x + dx, .705, hz + .075); g.rotation.y = PI; g.rotation.x = .12; K.root.add(g);
      add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(k), roughness: .4}), 0, 0, 0, g); torus(r + .003, .005, chr, 0, 0, .002, 'z', g, 36);
      add(new THREE.CircleGeometry(r + .002, 36), phys({color: 0xffffff, transparent: true, opacity: .12, roughness: .02, depthWrite: false}), 0, 0, .006, g);
      box(.004, r * .8, .002, phys({color: 0xf2efe4, roughness: .5}), 0, r * .35, .003, .001, g).rotation.z = .9 - k * 1.7; } }
  for (let i = 0; i < 5; i++) cyl(.009, .009, .025, chr, -.02 - i * .07, .61, .55, 'z', 10);
  cyl(.014, .014, .02, M.black, .05, .6, .55, 'z', 12);
  // pedals and the gear lever between the seats
  for (const [x, w] of [[.2, .05], [.31, .06], [.42, .08]]) { box(w, .07, .012, M.alloy, x, .27, .82, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .34, .86, 'y', 6).rotation.x = .5; }
  cyl(.008, .009, .23, chr, 0, .4, .02, 'y', 10).rotation.x = -.15; add(new THREE.SphereGeometry(.022, 16, 10), M.black, 0, .515, .0);
  // the wheel: wood rim, three drilled alloy spokes, black boss with the crest
  // Textured pedal faces and a compact period switch panel.
  for(const [x,w] of [[.2,.05],[.31,.06],[.42,.08]])for(let i=0;i<3;i++)box(w*.76,.004,.004,M.dark,x,.265+i*.014,.809-i*.006,.001).rotation.x=-.5;
  for(let i=0;i<3;i++)cyl(.005,.005,.007,M.amber,-.07-i*.055,.65,.549,'z',10);

  const helm = new THREE.Group(); { const w = helm; w.position.set(.3, .52, .33); w.rotation.x = .28; K.root.add(w);
    torus(.19, .013, wood, 0, 0, 0, 'z', w, 72);
    for (const a of [PI * 1.5, -.08, PI + .08]) { const s = new THREE.Group(); s.rotation.z = a; s.position.z = .012; w.add(s); box(.17, .03, .005, M.alloy, .1, 0, 0, .004, s); for (const d of [.07, .11, .15]) add(new THREE.CircleGeometry(.006, 10), M.dark, d, 0, -.003, s).rotation.y = PI; }
    cyl(.05, .046, .04, M.black, 0, 0, .025, 'z', 28, w); add(new THREE.PlaneGeometry(.04, .05), new THREE.MeshStandardMaterial({map: crest(), transparent: true, roughness: .3}), 0, 0, .0, w).rotation.y = PI;
    tube([[0, 0, .03], [0, 0, .35]], .018, M.black, {par: w}); }

  const disc = olive ? phys({color: rimHex, metalness: .2, roughness: .45, clearcoat: .5}) : phys({color: rimHex, metalness: rimHex === 0xeeede6 ? .05 : .7, roughness: rimHex === 0xeeede6 ? .3 : .25, clearcoat: .8});
  const w = wheel(M, K, disc), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.3, .86, -.2], look: [.3, .72, 2], fov: 72}, name: 'Porsche 904 Carrera GTS', sub: '1964 · from your photos · ' + paint, length: 4.09, height: 1.07, centre: .5, road: true};
}
