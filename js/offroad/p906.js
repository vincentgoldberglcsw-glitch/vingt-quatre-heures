// Porsche 906 Carrera 6 (1966), from the owner's reference sheet: one lofted glass-fibre skin. A low pointed nose with pontoon front wings, each carrying two stacked
// headlamps behind a flush clear cover, a long raked wrap screen, a low roof the gullwing doors hinge from, and a long tapering tail with an amber perspex engine cover
// over the flat-six. Ventilated steel wheels on high-profile Dunlop racing tyres. White with a red nose panel and red sills (No. 34, yellow wheels) or No. 14 on bare silver wheels.
import * as THREE from 'three';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .3155, ZF = 1.15, ZR = -1.15, NOSE = 1.99, TAIL = -1.973, TRK = .69;
const SB = .578, ST = .126, RB = -.404, RW = -.963;   // screen base and top, the back of the roof, the foot of the rear window

const W = curve([[-2.05, .56], [-1.97, .66], [-1.8, .75], [-1.5, .795], [-1.15, .815], [-.8, .81], [-.4, .8], [0, .8], [.4, .8], [.8, .81], [1.15, .82], [1.45, .8], [1.7, .74], [1.88, .64], [1.98, .52], [2.05, .4]]),
  YB_BASE = curve([[-2.05,.22],[-1.90,.17],[-1.65,.15],[-1.55,.14],[-.78,.104],[.75,.104],[1.5,.13],[1.75,.16],[1.99,.19],[2.05,.22]]),
  YC = curve([[-2.05, .44], [-1.9, .43], [-1.5, .41], [0, .39], [1.5, .39], [1.9, .37], [2.05, .36]]),
  // the crest: the top of the front wings, the waist along the doors, the top of the rear wings
  YW = curve([[-2.05, .7], [-1.9, .72], [-1.6, .74], [-1.2, .745], [-.8, .7], [-.4, .68], [0, .67], [.4, .67], [.8, .69], [.95, .7], [1.2, .745], [1.5, .7], [1.75, .62], [1.9, .56], [2.0, .5], [2.05, .44]]),
  XW = curve([[-2.05, .5], [-1.9, .62], [-1.5, .74], [-1.0, .76], [-.5, .77], [0, .77], [.5, .76], [.85, .74], [1.1, .74], [1.5, .7], [1.8, .62], [1.95, .5], [2.05, .34]]),
  // inside the crest: the valley beside the bonnet, the window sill, the foot of the rear fender
  X6 = curve([[-2.05, .4], [-1.9, .5], [-1.5, .62], [-1.0, .66], [-.6, .69], [-.45, .7], [0, .7], [.6, .69], [.85, .66], [1.1, .58], [1.5, .54], [1.8, .46], [1.95, .36], [2.05, .24]]),
  Y6 = curve([[-2.05, .66], [-1.9, .68], [-1.5, .7], [-1.0, .72], [-.6, .715], [0, .68], [.6, .68], [.85, .68], [1.1, .665], [1.5, .625], [1.75, .575], [1.9, .52], [2.05, .44]]),
  // the edge of the roof (and the bonnet crown, the cover edge); inside it; the centre line
  X7 = pieces([[SB, .56], [1.1, .44], [1.5, .4], [1.9, .28], [2.05, .18]], [[ST, .46], [.55, .5], [SB, .56]], [[RB, .45], [0, .46], [ST, .46]], [[-2.05, .5], [-1.7, .5], [-1.3, .5], [-.9, .47], [RB, .45]]),
  Y7 = pieces([[SB, .68], [1.1, .675], [1.4, .655], [1.7, .6], [1.9, .53], [2.05, .44]], [[ST, .955], [.55, .815], [SB, .68]], [[RB, .955], [0, .965], [ST, .955]], [[-2.05, .76], [-1.7, .78], [-1.3, .81], [-1.0, .85], [-.8, .9], [RB, .955]]),
  X8 = pieces([[SB, .3], [1.2, .24], [2.05, .1]], [[ST, .28], [SB, .3]], [[RB, .28], [ST, .28]], [[-2.05, .34], [-1.5, .34], [-1.0, .3], [RW, .28], [RB, .28]]),
  Y8 = pieces([[SB, .685], [1.1, .68], [1.4, .66], [1.7, .605], [1.9, .535], [2.05, .445]], [[ST, .97], [.55, .83], [SB, .685]], [[RB, .97], [0, .975], [ST, .97]], [[-2.05, .79], [-1.7, .82], [-1.3, .85], [-1.0, .89], [RW, .935], [RB, .97]]),
  Y9 = pieces([[SB, .69], [1.1, .684], [1.4, .664], [1.7, .61], [1.9, .54], [2.05, .45]], [[ST, .975], [.55, .835], [SB, .69]], [[RB, .975], [0, .98], [ST, .975]], [[-2.05, .795], [-1.7, .825], [-1.3, .855], [-1.0, .895], [RW, .94], [RB, .975]]);

// Owner export 4: seven absolute sill stations. No correction to the circular wheel openings.
const OWNER_SILL_TARGETS = [[397,115],[617,118],[845,120],[1096,122],[1334,122],[1593,125],[1866,128]];
const sillZ = mm => ZF-mm/1000;
const ownerSill = curve([[sillZ(360),YB_BASE(sillZ(360))],...OWNER_SILL_TARGETS.map(([mm,y])=>[sillZ(mm),y/1000]),[sillZ(1890),YB_BASE(sillZ(1890))]]);
const YB = z => z<=sillZ(360)&&z>=sillZ(1890) ? ownerSill(z) : YB_BASE(z);

// Preserve exact tyre-centred crown and carry the opening smoothly down to the sill.
const opening = (z,c,r,k,hub) => {
  const d=Math.abs(z-c), edge=(c===ZF&&z<ZF)?.037:.045;
  if(d>=r+edge)return 0;
  if(d<r)return hub+Math.sqrt(Math.max(0,r*r-d*d))*k;
  const t=(d-r)/edge; return YB(z)+(hub-YB(z))*(1-t*t*(3-2*t));
};
const arch = z => Math.max(opening(z,ZF,.36,.97,TR),opening(z,ZR,.37,.97,TR));

function rawSection(z) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yc = Math.max(YC(z), a + .03), yw = Math.max(YW(z), a + .06), xw = Math.min(XW(z), w - .05),
    sill = [w - .06, bo], c = [w, yc], sh = [w - .03, Math.max(yw - .07, yc + .02)], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), Math.min(yw - .015, Y6(z))],
    p7 = [Math.min(X7(z), p6[0] - .015), z > SB ? Y7(z) : Math.max(Y7(z), p6[1] + .004)], p8 = [Math.min(X8(z), p7[0] - .012), Y8(z)], p9 = [0, Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy], cab = z < SB && z > RB;
  return [arc2('low', 9, sill, [w - .003, bo + (yc - bo) * .4], c), arc2('up', 12, c, mid(c, sh, .02), sh), arc2('sh', 11, sh, [w - .035, yw + .004], top),
    arc2('led', 5, top, mid(top, p6, 0, .008), p6), arc2('side', 22, p6, mid(p6, p7, cab ? .05 : .03, .006), p7),
    arc2('roofo', 10, p7, [p7[0] - (p7[0] - p8[0]) * .15, Math.max(p7[1], p8[1]) + (cab ? .035 : .006)], p8), arc2('roofc', 11, p8, mid(p8, p9, 0, .006), p9)];
}

// Owner photo #16 (1179 x 429). Hubs picked at (275,319) and (918,319).
// Uniform scale only; body landmarks manually picked. Wheel centres are unchanged.
const OWNER_PROFILE_PX = [[22,338],[40,329],[65,321],[90,303],[120,273],[150,248],[180,229],[210,214],[240,205],[275,200],[310,202],[350,207],[390,215],[420,211],[450,192],[480,175],[510,162],[540,149],[565,145],[610,143],[660,142],[705,142],[727,145],[738,160],[748,190],[760,199],[800,200],[850,198],[900,198],[930,200],[965,205],[1000,214],[1040,226],[1080,237],[1100,233],[1135,229],[1148,231]];
const ownerZ = x => ZF - (x-275)*(ZF-ZR)/643;
const ownerY = y => TR+(319-y)*(ZF-ZR)/643;
const ownerTop = curve(OWNER_PROFILE_PX.map(([x,y])=>[ownerZ(x),ownerY(y)]));
// Owner export 3: all 26 absolute upper targets, station mm aft of front axle, height above ground.
// Last rear target is forward of the existing tail extremity: retain untouched lower-body envelope,
// and continue the upper curve to the existing tail closure without moving the wheels.
const OWNER_UPPER_TARGETS = [[-653,373],[-583,439],[-473,536],[-283,651],[-76,720],[164,739],[377,728],[446,723],[486,723],[526,742],[534,744],[572,746],[717,815],[890,901],[1024,938],[1459,955],[1554,979],[1601,953],[1753,952],[1921,940],[2113,914],[2237,882],[2347,845],[2451,794],[2554,746],[2639,693]];
const noseStationZ = mm=>ZF-mm/1000;
const ownerEditedTop = curve([[NOSE,ownerTop(NOSE)],...OWNER_UPPER_TARGETS.map(([mm,y])=>[noseStationZ(mm),y/1000]),[TAIL,ownerTop(TAIL)]]);
const desiredTop = z => ownerEditedTop(z);
const profileCache = new Map();
function profileAt(z,raw) {
  if(profileCache.has(z))return profileCache.get(z);
  const top=Math.max(...(raw||rawSection(z)).flatMap(r=>r.pts.map(p=>p[1])));
  const anchor=Math.min(top-.008,Math.max(YB(z),arch(z), (z<SB && z>RB) ? .63 : 0));
  const target=Math.max(anchor+.008,desiredTop(z));
  const f={anchor,scale:(target-anchor)/(top-anchor)};
  if(profileCache.size>=4096)profileCache.clear();profileCache.set(z,f);return f;
}
function profileY(z,y){const {anchor,scale}=profileAt(z);return y<=anchor?y:anchor+(y-anchor)*scale;}
function unprofileY(z,y){const {anchor,scale}=profileAt(z);return y<=anchor?y:anchor+(y-anchor)/scale;}
function section(z){const raw=rawSection(z),{anchor,scale}=profileAt(z,raw);return raw.map(r=>({...r,pts:r.pts.map(([x,y])=>[x,y<=anchor?y:anchor+(y-anchor)*scale])}));}

// the door glass with its quarter light behind
const WIN = [[.505, .695], [.144, .945], [-.345, .95], [-.382, .9], [-.382, .695]];
const inScreen = z => z < SB && z > ST, inRear = z => z < RB && z > RW, COVER_Z = -1.62;

function skin() {
  const zs = [NOSE, TAIL, ...OWNER_SILL_TARGETS.map(([mm])=>sillZ(mm)), sillZ(360), sillZ(1890), ...OWNER_UPPER_TARGETS.map(([mm])=>noseStationZ(mm)), ...OWNER_PROFILE_PX.map(([x])=>ownerZ(x)).filter(z=>z>TAIL && z<NOSE)];
  for (const b of [SB, ST, RB, RW, COVER_Z]) zs.push(b - .001, b + .001);
  for (let z = TAIL; z < NOSE; z += .013) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - .37 * Math.cos(i / 48 * PI));
  return loft({section, yb: YB, zs, front: .065, rear: .003, wellX: .5, pick: (id, z, y, x) => {
    if (id === 'side' && inPoly(z, unprofileY(z,y), WIN)) return 'pane';
    if ((id === 'roofo' || id === 'roofc') && inScreen(z)) return 'glass';
    if (id === 'roofc' && inRear(z)) return 'glass';
    if ((id === 'roofo' || id === 'roofc') && z < RW - .01 && z > COVER_Z && x < .49) return 'cover';
    if (z > 1.5 && ((x - .6) / .125) ** 2 + ((unprofileY(z,y) - .5) / .16) ** 2 < 1) return 'lens';
    return 'paint';
  }});
}

// race numbers and lettering
const roundel = num => canvasTex(512, 512, g => { g.fillStyle = '#f4f3ee'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = '#121212'; g.font = '700 270px "Helvetica Neue",Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 256, 270, 420); });
const figures = num => canvasTex(512, 256, g => { g.fillStyle = '#141414'; g.font = '700 250px "Helvetica Neue",Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 256, 134, 440); });
const crest = () => canvasTex(128, 160, g => { const s = new Path2D('M8 8 H120 V86 Q120 140 64 156 Q8 140 8 86 Z'); g.fillStyle = '#c9a23a'; g.fill(s); g.save(); g.clip(s);
  g.fillStyle = '#b01c14'; g.fillRect(14, 50, 46, 30); g.fillRect(68, 100, 46, 40); g.fillStyle = '#111'; g.fillRect(68, 50, 46, 30); g.fillRect(14, 100, 46, 40);
  g.fillStyle = '#e8c860'; g.fillRect(14, 14, 100, 30); g.restore(); g.strokeStyle = '#7a5a14'; g.lineWidth = 5; g.stroke(s); });
const sticker = (w, h, draw) => canvasTex(w, h, draw);
const bannerTex = () => sticker(768, 128, g => { g.fillStyle = '#f0c020'; g.fillRect(0, 0, 768, 128); g.fillStyle = '#b8201a'; for (const x of [40, 728]) { g.beginPath(); g.moveTo(x - 26, 24); g.lineTo(x, 64); g.lineTo(x - 26, 104); g.lineTo(x - 12, 64); g.fill(); }
  g.fillStyle = '#161616'; g.font = '800 96px "Helvetica Neue",Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FUNEL', 384, 70); });
const p1Tex = () => sticker(128, 128, g => { g.fillStyle = '#d0201a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f4f3ee'; g.font = '800 82px "Helvetica Neue",Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P1', 64, 70); });
const wordTex = (txt, col, px = 70, ls = 22) => sticker(1024, 96, g => { g.fillStyle = col; g.font = `600 ${px}px "Helvetica Neue",Helvetica,Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = ls + 'px'; g.fillText(txt, 512, 52); });
const pillTex = (txt, bg, fg) => sticker(256, 96, g => { g.fillStyle = bg; g.beginPath(); g.roundRect(4, 8, 248, 80, 40); g.fill(); g.fillStyle = fg; g.font = '800 54px "Helvetica Neue",Helvetica,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 52, 220); });
const dotsTex = () => sticker(512, 128, g => { for (const x of [86, 256, 426]) { g.fillStyle = '#161616'; g.beginPath(); g.arc(x, 64, 54, 0, 7); g.fill(); g.fillStyle = '#f4f3ee'; g.beginPath(); g.arc(x, 64, 36, 0, 7); g.fill(); g.fillStyle = '#161616'; g.beginPath(); g.arc(x, 64, 18, 0, 7); g.fill(); } });
const arrowTex = col => sticker(64, 128, g => { g.fillStyle = col; g.beginPath(); g.moveTo(32, 6); g.lineTo(60, 60); g.lineTo(38, 60); g.lineTo(38, 122); g.lineTo(26, 122); g.lineTo(26, 60); g.lineTo(4, 60); g.fill(); });

function dialFace(kind) {
  return canvasTex(256, 256, g => { g.fillStyle = '#0d0e0f'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.strokeStyle = '#e8e6dc'; g.lineCap = 'round';
    const n = kind === 0 ? 41 : 21, a0 = PI * .75, a1 = PI * 2.25; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), big = i % (kind === 0 ? 5 : 4) === 0, r0 = big ? 88 : 98; g.lineWidth = big ? 6 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
    if (kind === 0) { g.strokeStyle = '#c8281e'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 105, a0 + (a1 - a0) * .82, a1); g.stroke(); }
    g.fillStyle = '#2a2b2c'; g.beginPath(); g.arc(128, 128, 16, 0, 7); g.fill(); });
}

// ventilated steel wheel: a dished disc with a ring of oval slots, five nuts round a small cap, on a high-profile racing tyre with a tread of ribs and grooves
function wheel(M, K, disc) {
  const g = new THREE.Group();
  const T = tyreParts([[-.1, .2], [-.112, .218], [-.12, .255], [-.116, .285], [-.098, .306], [-.056, .314], [0, .3155], [.056, .314], [.098, .306], [.116, .285], [.12, .255], [.112, .218], [.1, .2]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 64, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1] of [[.34, .4], [.42, .49], [.51, .58], [.6, .66]]) ribs.push(T.block([[a, s0], [a + d * .9, s0], [a + d * .9, s1], [a, s1]], .004, {nu: 2, nv: 1, ch: .05})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 72).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.206, -.1], [.199, .066], [.21, .08], [.209, .09], [.198, .088], [.188, .072], [.18, .056]], disc);
  lathe([[.18, .056], [.16, .06], [.125, .066], [.09, .072], [.06, .077], [.05, .078]], disc);
  lathe([[.05, .078], [.044, .088], [.032, .096], [.016, .1], [.001, .101]], disc);
  lathe([[.014, .1005], [.008, .104], [.001, .105]], M.chrome);
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, s = K.add(new THREE.CircleGeometry(.0105, 18).scale(1, 2.2, 1), M.dark, .0685, Math.cos(a) * .148, Math.sin(a) * .148, g); s.rotation.set(-a, PI / 2, 0, 'XYZ'); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; K.cyl(.0095, .011, .02, M.chrome, .082, Math.cos(a) * .066, Math.sin(a) * .066, 'x', 6, g); }
  return g;
}

// paint as photographed: [body, metalness, roughness, wheel colour, number, wheel metal, No. 34 dress]
const COL = {white34: [0xfaf8f0, .02, .22, 0xe2b81a, '34', .15, true], white14: [0xfaf8f0, .02, .22, 0xc9ccce, '14', .75, false]};

export function build(M, {paint = 'white34'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K;
  if (!COL[paint]) paint = 'white34';
  const [hex, metal, rough, rimHex, num, rimMetal, dressed] = COL[paint], body = phys({color: hex, metalness: metal, roughness: rough * 1.06, clearcoat: 1, clearcoatRoughness: 0.09, envMapIntensity: 1.14});
  const S = skin(), {sideX, topY, noseZ, tailZ} = S, chr = M.chrome, glass = M.glass;
  glass.color.set(0x4a5a60); glass.opacity = .38;
  // the amber perspex engine cover, yellowed with age, the flat-six showing under it
  const cover = phys({color: 0xd9b866, metalness: .05, roughness: .08, clearcoat: 1, transparent: true, opacity: .62, depthWrite: false, envMapIntensity: 1.5});
  add(S.geo.paint, body).userData.p906Shell=true; add(S.geo.cap, body).userData.p906Shell=true; add(S.geo.under, M.dark);
  for (const g of [S.geo.glass, S.geo.pane]) {const m=add(g, glass);m.castShadow=false;m.userData.p906Shell=true;}
  { const e = add(S.geo.cover, cover); e.userData.p906Shell=true; e.castShadow = false; e.renderOrder = 2; }
  { const e = add(S.geo.lens, phys({color: 0x9a9a80, transparent: true, opacity: .2, roughness: .03, clearcoat: 1, depthWrite: false, envMapIntensity: 1.6})); e.userData.p906Shell=true; e.castShadow = false; e.renderOrder = 3; }
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z,y])=>{const yy=profileY(z,y);return [sd*(sideX(z,yy)+o),yy,z];});
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const front = (x, y) => { let z = NOSE; for (; z > 0; z -= .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z < NOSE - .002 ? z : noseZ(x, y); };
  const back = (x, y) => { let z = TAIL; for (; z < 0; z += .004) if (sideX(z, y) >= Math.abs(x) && YB(z) <= y) break; return z > TAIL + .002 ? z : tailZ(x, y); };
  const sheet = (fn, n, m, ro = 3) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { const u = i / n[0], v = j / n[1]; P.push(...fn(u, v)); U.push(u, v); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i, b = a + 1, c = a + n[0] + 2, d = a + n[0] + 1; I.push(a, b, c, a, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const e = add(g, m); e.castShadow = false; e.renderOrder = ro; return e; };
  const decal = tex => new THREE.MeshStandardMaterial({map: tex, transparent: true, roughness: .3, metalness: .05, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false});
  const flat = col => phys({color: col, roughness: .3, clearcoat: 1, clearcoatRoughness: .05, polygonOffset: true, polygonOffsetFactor: -2});
  const coat = m => { const c = m.clone(); c.polygonOffset = true; c.polygonOffsetFactor = -2; return c; };
  // a decal on a flank: centre (zc, yc), half-sizes (hz, hy); u runs forwards on the left and backwards on the right so that lettering reads the same way on both sides
  const flank = (sd, tex, zc, yc, hz, hy, n = [12, 6]) => sheet((u, v) => { const z = zc + (sd > 0 ? 1 - 2 * u : 2 * u - 1) * hz, y = yc + (2 * v - 1) * hy; return [sd * (sideX(z, y) + .004), y, z]; }, n, tex);
  const topDecal = (tex, xc, zc, hx, hz, n = [12, 12]) => sheet((u, v) => { const x = xc + (2 * u - 1) * hx, z = zc - (2 * v - 1) * hz; return [x, topY(z, x) + .004, z]; }, n, tex);

  // ---- No. 34's livery: red nose panel and sills, the yellow FUNEL band, numbers, class boxes and sponsor stickers
  const red = flat(0xc8201a);
  if (dressed) {
    sheet((u, v) => { const z0 = NOSE - .015, z1 = 1.56, z = z0 + (z1 - z0) * v, x = (2 * u - 1) * Math.min(.38, X7(z) + .1); return [x, topY(z, x) + .003, z]; }, [14, 14], red);
    sheet((u, v) => { const x = (2 * u - 1) * .38, y = .17 + .26 * v; return [x, y, front(x, y) + .004]; }, [16, 8], red);
    topDecal(decal(bannerTex()), 0, 1.44, .34, .052, [10, 3]);
    for (const sd of [-1, 1]) sheet((u, v) => { const z = ZR + .42 + (ZF - .42 - ZR - .42) * u, y = YB(z) + .012 + (.285 - YB(z) - .012) * v; return [sd * (sideX(z, y) + .003), y, z]; }, [24, 3], red);
  }
  if (!dressed) for (const sd of [-1, 1]) sheet((u, v) => { const z = ZR + .42 + (ZF - .42 - ZR - .42) * u, y = YB(z) + .012 + (.285 - YB(z) - .012) * v; return [sd * (sideX(z, y) + .003), y, z]; }, [24, 3], flat(0x1d3f8c));
  // the roundel on the nose and the figures on the doors
  { const zc = 1.67, r = .16; sheet((u, v) => { const x = (2 * u - 1) * r * 1.2, z = zc - (2 * v - 1) * r; return [x, topY(z, x) + .005, z]; }, [16, 16], decal(roundel(num))); }
  for (const sd of [-1, 1]) flank(sd, decal(figures(num)), .08, .53, .17, .085);
  // PORSCHE along the sills; P1 class box and sponsor stickers on the flank and the front wing
  const word = decal(wordTex('PORSCHE', dressed ? '#f4f3ee' : '#2a2c2e', 66, 26));
  for (const sd of [-1, 1]) { flank(sd, word, -.1, .19, .42, .024, [20, 2]); flank(sd, decal(p1Tex()), -.66, .74, .05, .05, [4, 4]); }
  if (dressed) for (const sd of [-1, 1]) { flank(sd, decal(pillTex('MOTUL', '#f4f3ee', '#c8201a')), .6, .5, .13, .05, [8, 3]); flank(sd, decal(pillTex('SHELL', '#f0c020', '#c8201a')), .72, .62, .11, .042, [8, 3]);
    flank(sd, decal(dotsTex()), -.18, .62, .16, .04, [12, 3]); }
  // the small black tow-hook arrows beside the nose intake
  for (const sd of [-1, 1]) { const x0 = sd * .3, y0 = .26; sheet((u, v) => { const x = x0 + (u - .5) * .034, y = y0 + (v - .5) * .07; return [x, y, front(x, y) + .006]; }, [2, 2], decal(arrowTex('#161616'))); }

  for (const sd of [-1, 1]) {
    // screen pillars in black, the black frame round the door glass and its split
    tube(run(SB, ST, 16).map(z => [sd * (X7(z) + .004), profileY(z,Y7(z)) + .004, z]), .011, M.black, {bend: .01});
    tube(onSide(sd, round(WIN, 8), .003), .0085, M.black, {closed: true, bend: .01});
    line(onSide(sd, [[-.12, .7], [-.12, .94]], .005), .005, M.black);
    // the gullwing door: shut line down the flank, round the sill and up to the roof, and along the roof to the hinge beside the centre line
    line(onSide(sd, [[.78, .69], [.72, .55], [.58, .4], [.5, .25], [.46, .17], [.38, .14], [-.4, .14], [-.46, .17], [-.5, .3], [-.5, .69]]));
    line(onTop(run(ST + .02, RB - .02, 16).map(z => [sd * .18, z])));
    line(onTop(run(.18, X7(ST) - .02, 8).map(x => [sd * x, ST + .02])));
    // front lid shut line along the wing, and the rear deck's along the fender
    line(onTop(run(SB + .04, 1.86, 30).map(z => [sd * Math.min(.4, X7(z) - .02), z])));
    line(onTop(run(RW - .03, TAIL+.015, 16).map(z => [sd * .5, z])));
    // the wheel arch lips, rolled over
    for (const [c, R] of [[ZF, .36], [ZR, .37]]) tube(run(.03, PI - .03, 40).map(t => { const z = c - R * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .003), s[1] + .003, z]; }), .008, body, {bend: .006});
    // door pull and lock
    { const z = -.34, y = .64, x = sideX(z, y); box(.012, .018, .075, chr, sd * (x + .006), y, z, .005); cyl(.011, .011, .01, chr, sd * (x + .004), y - .045, z + .01, 'x', 14); }
    // the headlamps: a black bowl in the front of each wing under a flush clear cover with a riveted frame, two lamps stacked in it
    { const x = sd * .6, zc = front(x, .5) - .02, ay = .5;
      const cup = add(new THREE.SphereGeometry(.15, 24, 12, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(.85, 1.35, .6), M.dark, x, ay, zc - .02); cup.rotation.set(-.3, sd * .3, 0);
      for (const dy of [.055, -.055]) { const l = K.lamp(.052, x, ay + dy, zc - .05, {rings: 2}); l.rotation.set(-.3, sd * .3, 0); }
    }
    // the small amber indicator low on each wing
    { const x = sd * .62, y = .3, z = front(x, y); cyl(.034, .034, .026, chr, x, y, z - .004, 'z', 22); add(new THREE.SphereGeometry(.03, 20, 8, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .6), M.amber, x, y, z + .006); }
    // the black brake-cooling slot under each side of the nose
    sheet((u, v) => { const x = sd * (.44 + .16 * u), y = .19 + .05 * v; return [x, y, front(x, y) + .004]; }, [6, 2], M.dark);
    // round mirror on each front wing
    { const z = 1.02, x = sd * .66, y = topY(z, x); tube([[x, y - .004, z], [x + sd * .01, y + .05, z - .01]], .006, chr); const g = new THREE.Group(); g.position.set(x + sd * .012, y + .075, z - .012); K.root.add(g); add(new THREE.SphereGeometry(.036, 24, 12, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1, .8, 1.3), chr, 0, 0, 0, g); }
    // tail: a round red lamp at each corner and a reflector inboard, a black lower panel
    { const x = sd * .5, y = .58, z = back(x, y); cyl(.056, .056, .03, chr, x, y, z + .008, 'z', 28); add(new THREE.SphereGeometry(.05, 24, 10, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2).scale(1, 1, .5), M.red, x, y, z - .006);
      const x2 = sd * .3, y2 = .46, z2 = back(x2, y2); box(.05, .025, .01, M.red, x2, y2, z2 - .004, .004); }
  }
  // the screen and rear window surrounds; the little scoop on the roof; the single wiper parked at the centre
  tube(run(-1, 1, 30).map(u => { const x = u * .54, z = SB + .004; return [x, topY(z, x) + .003, z]; }), .009, chr, {bend: .01});
  for (const [z, hw] of [[ST - .004, .46], [RB - .006, .44], [RW + .006, .4]]) tube(run(-1, 1, 20).map(u => { const x = u * hw; return [x, topY(z, x) + .003, z]; }), .007, M.black, {bend: .01});
  { const z = .02, y = topY(z, 0); box(.12, .035, .18, body, 0, y + .012, z, .014); box(.08, .02, .06, M.black, 0, y + .026, z + .06, .006); }
  { const y = topY(SB - .01, 0), px = 0, z0 = SB - .015; cyl(.01, .01, .025, chr, px, y + .004, z0, 'y', 10);
    line([[px, topY(z0, 0) + .014, z0], [-.5, topY(SB - .12, -.5) + .02, SB - .12]], .005, M.black); }
  // front lid: front edge and the crest on the nose between the red panel and the intake
  line(onTop(run(-1, 1, 20).map(u => [u * .34, NOSE-.02])));
  // the central nose intake with its red outline
  { const y0 = .2, h = .08; sheet((u, v) => { const x = (2 * u - 1) * .22, y = y0 + h * v; return [x, y, front(x, y) + .005]; }, [12, 3], M.dark);
    tube(run(0, 1, 24).map(u => { const x = (2 * u - 1) * .23, y = y0 + h + .004; return [x, y, front(x, y) + .008]; }), .005, dressed ? coat(M.red) : M.black, {bend: .01, cap: false});
    tube(run(0, 1, 24).map(u => { const x = (2 * u - 1) * .23, y = y0 - .004; return [x, y, front(x, y) + .008]; }), .005, dressed ? coat(M.red) : M.black, {bend: .01, cap: false}); }
  { const y = .37, z = front(0, y); add(new THREE.PlaneGeometry(.04, .05), new THREE.MeshStandardMaterial({map: crest(), transparent: true, roughness: .3, metalness: .4}), 0, y, z + .006).rotation.x = -.5; }

  // ---- the flat-six under the amber cover: a dark tub, the engine block, two rows of intake stacks, and louvre ribs on the cover
  { const tub = phys({color: 0xcdbb92, roughness: .95});
    box(.78, .02, .86, tub, 0, .5, -1.16, .005);
    box(.5, .16, .5, phys({color: 0x2a2b2c, metalness: .6, roughness: .45}), 0, .58, -1.18, .03);
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const z = -1.0 - k * .15, x = sd * .17; cyl(.034, .04, .1, chr, x, .655, z, 'y', 16); cyl(.026, .026, .012, M.dark, x, .710, z, 'y', 14); }
    // Visible ignition leads and a ribbed central engine casing below the glazing.
    for(const sd of [-1,1])for(let k=0;k<3;k++)tube([[sd*.06,.68,-1.34],[sd*.12,.68,-1.0-k*.15],[sd*.21,.64,-1.0-k*.15]],.005,M.black,{bend:.025,cap:false});
    for(let k=0;k<5;k++)box(.43,.014,.018,M.alloy,0,.66,-1.43+k*.065,.002);
    box(.12, .08, .3, M.alloy, 0, .66, -1.3, .02);
    for (let k = 0; k < 8; k++) { const z = -.82 - k * .1; for (const sd of [-1, 1]) line(onTop(run(.04, .44, 6).map(x => [sd * x, z]), .005), .0042, phys({color: 0x6a5a30, roughness: .4})); } }
  // twin megaphone tail pipes, the exposed rear: a black valance, the transaxle casing and the rear links under the tail
  for (const x of [-.14, .14]) { cyl(.04, .04, .18, chr, x, .26, TAIL + .07, 'z', 20); add(new THREE.CircleGeometry(.032, 20), M.dark, x, .26, TAIL - .02).rotation.y = PI; }
  box(.34, .14, .3, phys({color: 0x6e7174, metalness: .6, roughness: .5}), 0, .24, TAIL + .24, .03);
  tube([[-.34, .2, TAIL + .36], [-.62, .26, TAIL + .16]], .012, M.dark); tube([[.34, .2, TAIL + .36], [.62, .26, TAIL + .16]], .012, M.dark);

  // ---- cockpit: floor, black cloth bucket seats, a black crinkle dash with three hooded dials and the three-spoke wheel
  const velour = phys({color: 0x2a2b2e, roughness: .95, sheen: 1, sheenColor: 0x8a8b90, sheenRoughness: .6, map: grain('#cfd0d4', ['rgba(255,255,255,.12)', 'rgba(20,20,30,.2)'], 4000, 2, {repeat: [3, 3]})});
  const crinkle = phys({color: 0x16171a, roughness: .78, map: grain('#bfc0c2', ['rgba(255,255,255,.15)', 'rgba(0,0,0,.2)'], 6000, 1.2, {repeat: [4, 4]})});
  const shell = phys({color: 0x6e7174, roughness: .7}), mat = phys({color: 0x8a8678, roughness: .95});
  box(1.22, .02, 1.2, mat, 0, .145, .12, .005); box(.2, .16, .96, shell, 0, .22, .06, .04);
  box(.56, .012, .39, M.trim, 0, .91, -.135, .005); box(1.3, .5, .05, shell, 0, .42, RB - .02, .02);
  for (const sd of [-1, 1]) box(.04, .4, .75, shell, sd * .7, .4, -.02, .02);
  for (const x of [-.3, .3]) {
    box(.42, .07, .46, velour, x, .2, -.14, .03);
    const b = new THREE.Group(); b.position.set(x, .5, -.38); b.rotation.x = -.38; K.root.add(b); box(.42, .6, .08, velour, 0, 0, 0, .035, b);
    for (const s of [-1, 1]) { box(.06, .54, .13, velour, s * .2, -.02, .035, .03, b); box(.06, .09, .4, velour, 0, 0, 0, .03).position.set(x + s * .2, .25, -.14); }
  }
  box(1.3, .1, .2, crinkle, 0, .59, .49, .03); box(1.26, .04, .26, crinkle, 0, .65, .5, .015);
  { const x = .3, hz = .39; box(.4, .04, .17, crinkle, x, .775, hz + .055, .02); box(.4, .15, .03, crinkle, x, .7, hz + .1, .01);
    for (const [dx, r, k] of [[-.12, .046, 1], [0, .056, 0], [.12, .046, 1]]) { const g = new THREE.Group(); g.position.set(x + dx, .705, hz + .075); g.rotation.y = PI; g.rotation.x = .12; K.root.add(g);
      add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: dialFace(k), roughness: .4}), 0, 0, 0, g); torus(r + .003, .005, chr, 0, 0, .002, 'z', g, 36);
      add(new THREE.CircleGeometry(r,36),phys({color:0xffffff,transparent:true,opacity:.10,roughness:.03,depthWrite:false}),0,0,.006,g);
      box(.004, r * .8, .002, phys({color: 0xf2efe4, roughness: .5}), 0, r * .35, .003, .001, g).rotation.z = .9 - k * 1.7; } }
  for (let i = 0; i < 5; i++) cyl(.009, .009, .025, chr, -.02 - i * .07, .61, .55, 'z', 10);
  for (const [x, w] of [[.2, .05], [.31, .06], [.42, .08]]) { box(w, .07, .012, M.alloy, x, .27, .82, .004).rotation.x = -.5; cyl(.008, .008, .2, M.iron, x, .34, .86, 'y', 6).rotation.x = .5; }
  cyl(.008, .009, .23, chr, 0, .4, .02, 'y', 10).rotation.x = -.15; add(new THREE.SphereGeometry(.022, 16, 10), M.black, 0, .515, .0);
  // Textured pedal faces and a compact period switch panel.
  for(const [x,w] of [[.2,.05],[.31,.06],[.42,.08]])for(let i=0;i<3;i++)box(w*.76,.004,.004,M.dark,x,.265+i*.014,.809-i*.006,.001).rotation.x=-.5;
  for(let i=0;i<3;i++)cyl(.005,.005,.007,M.amber,-.07-i*.055,.65,.549,'z',10);

  const helm = new THREE.Group(); { const w = helm; w.position.set(.3, .52, .33); w.rotation.x = .28; K.root.add(w);
    torus(.18, .014, M.black, 0, 0, 0, 'z', w, 72);
    for (const a of [PI * 1.5, -.08, PI + .08]) { const s = new THREE.Group(); s.rotation.z = a; s.position.z = .012; w.add(s); box(.16, .03, .005, M.alloy, .095, 0, 0, .004, s); for (const d of [.06, .1, .14]) add(new THREE.CircleGeometry(.006, 10), M.dark, d, 0, -.003, s).rotation.y = PI; }
    cyl(.048, .044, .04, M.black, 0, 0, .025, 'z', 28, w); add(new THREE.PlaneGeometry(.04, .05), new THREE.MeshStandardMaterial({map: crest(), transparent: true, roughness: .3}), 0, 0, .0, w).rotation.y = PI;
    tube([[0, 0, .03], [0, 0, .35]], .018, M.black, {par: w}); }

  const disc = phys({color: rimHex, metalness: rimMetal, roughness: rimMetal > .5 ? .25 : .32, clearcoat: .8});
  const w = wheel(M, K, disc), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * TRK, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.3, .84, -.22], look: [.3, .7, 2], fov: 72}, name: 'Porsche 906 Carrera 6', sub: '1966 · from your reference sheet · ' + paint, length: 4.1, height: .98, centre: .5, road: true};
}
