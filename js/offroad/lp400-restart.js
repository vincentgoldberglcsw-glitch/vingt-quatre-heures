// Lamborghini Countach LP400, restarted from nothing (owner 2026-12-28). Measured from a side photo of a 1977 car, a front photo, and the owner's own traced outlines;
// the published size is 4,140 x 1,890 x 1,070 mm on a 2,450 mm wheelbase. Each fold in the bodywork is a true edge between two smooth panels.
import * as THREE from 'three';
import {makeKit, phys, rnd} from './kit.js';
import {paintM, cabin, fin, mount, cv as smooth} from './studio.js';

const PAINT = {rosso: 0xb41206, giallo: 0xf0bc08, verde: 0x3f8f35, arancio: 0xdf5a0c, bianco: 0xe9e8e2, nero: 0x0c0c0e, blu: 0x1c3f86, argento: 0xb4b8bb};
const cv = K => smooth(...K), poly = K => { const P = [...K].sort((a, b) => a[0] - b[0]); return z => { if (z <= P[0][0]) return P[0][1]; for (let i = 0; i < P.length - 1; i++) if (z <= P[i + 1][0]) { const t = (z - P[i][0]) / (P[i + 1][0] - P[i][0]); return P[i][1] + (P[i + 1][1] - P[i][1]) * t; } return P[P.length - 1][1]; }; };
const range = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n), PI = Math.PI;

export function countachRestart(M, {paint = 'rosso'} = {}) {
  const K = makeKit(M), {box, cyl, tube, add} = K, hex = PAINT[paint] ?? PAINT.rosso, DS = THREE.DoubleSide, pm = paintM(hex, {metalness: paint === 'argento' || paint === 'blu' ? .45 : .04, roughness: .32, envMapIntensity: .62, clearcoat: .8}); pm.side = DS;
  const blk = phys({color: 0x070708, roughness: .8, envMapIntensity: .3, side: DS}), well = new THREE.MeshStandardMaterial({color: 0x060606, roughness: 1, side: DS}), pane = phys({color: 0x1b2428, roughness: .05, metalness: 0, transparent: true, opacity: .52, side: DS, depthWrite: false});
  // artwork in metres: white takes the paint colour, so one drawing serves every colour
  const art = (draw, W = 4.4, H = 2.2, hole) => { const c = document.createElement('canvas'); c.width = W * 800; c.height = H * 800; const q = c.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); q.setTransform(800, 0, 0, -800, W * 400, H * 400); q.lineJoin = q.lineCap = 'round'; draw(q); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
  const mapped = (t, base = pm, o = {}) => { const m = base.clone(); m.map = t; Object.assign(m, o); return m; };
  const P = (q, pts, f, s, lw = .006) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); if (f) { q.closePath(); q.fillStyle = f; q.fill(); } if (s) { if (f) q.closePath(); q.strokeStyle = s; q.lineWidth = lw; q.stroke(); } };
  const y6 = a => a.map(p => [p[0], p[1] - .6]), LN = '#2a2a2a';
  const DUCT = [[.06, .628], [-.02, .640], [-.22, .672], [-.36, .712], [-.45, .716], [-.462, .705], [-.462, .535], [-.45, .526], [-.33, .532], [-.24, .560], [-.12, .596]];
  const sideM = mapped(art(q => { P(q, y6(DUCT), '#0b0b0c', '#1a1a1a', .008); P(q, y6([[-.03, .632], [-.24, .655], [-.36, .690], [-.36, .600], [-.25, .600]]), '#1d1d1f'); P(q, y6([[.93, .725], [.72, .352], [0, .347], [-.20, .575]]), null, LN); P(q, y6([[-.225, .675], [-.262, .80]]), null, LN); P(q, y6([[.72, .352], [.86, .352]]), null, LN); P(q, y6([[0, .347], [-.775, .35]]), null, '#6a6a6a', .004); }));
  const DOOR = [[.865, .772], [.30, 1.030], [-.232, 1.036], [-.205, .803]], QTR = [[-.285, 1.030], [-.615, 1.006], [-.615, .826], [-.268, .812]];
  const cabT = art(q => { for (const a of [DOOR, QTR]) P(q, y6(a), '#0d0d0e', '#0d0d0e', .024); q.globalCompositeOperation = 'destination-out'; for (const a of [DOOR, QTR]) P(q, y6(a), '#000'); q.globalCompositeOperation = 'source-over'; P(q, y6([[.44, .785], [.30, 1.030]]), null, '#0d0d0e', .016); P(q, y6([[.42, .895], [-.215, .915]]), null, '#0d0d0e', .009); });
  const cabM = mapped(cabT, pm, {alphaTest: .5});
  const topM = mapped(art(q => { for (const d of [1, -1]) { P(q, [[1.80, d * .495], [1.80, d * .795], [1.60, d * .83], [1.60, d * .488], [1.80, d * .495]], null, LN); P(q, [[2.07, d * .492], [1.05, d * .345]], null, LN); P(q, [[-1.31, d * .43], [-1.31, d * .77], [-1.75, d * .77], [-1.75, d * .43]], '#0c0c0d'); }
    P(q, [[1.05, -.345], [1.05, .345]], null, LN); P(q, [[-.80, -.40], [-1.86, -.40], [-1.86, .40], [-.80, .40]], null, LN); }));

  const nose = 2.075, tail = -1.945, zf = 1.225, zr = -1.225;
  const L = {
    A: [cv([[2.08, .76], [1.6, .82], [1.2, .86], [.6, .83], [-.6, .84], [-1.2, .87], [-1.95, .78]]), cv([[2.08, .195], [1.6, .17], [.9, .135], [-.9, .14], [-1.6, .29], [-1.95, .32]])],
    B: [cv([[2.08, .80], [1.8, .85], [1.5, .90], [1.2, .935], [.7, .905], [0, .905], [-.7, .925], [-1.2, .945], [-1.7, .92], [-1.95, .88]]), cv([[2.08, .245], [1.7, .31], [1.2, .35], [-1.2, .35], [-1.95, .42]])],
    C: [cv([[2.08, .785], [1.8, .825], [1.5, .855], [1.2, .87], [.8, .855], [.4, .84], [-.4, .845], [-.8, .855], [-1.2, .875], [-1.7, .865], [-1.95, .84]]), cv([[2.08, .322], [2.0, .377], [1.775, .507], [1.545, .625], [1.317, .708], [1.09, .742], [.85, .742], [.3, .755], [-.3, .78], [-.7, .80], [-1.1, .815], [-1.5, .80], [-1.95, .765]])],
    D: [cv([[2.08, .492], [1.6, .48], [1.15, .475], [1.0, .56], [.85, .74], [.6, .80], [-.6, .80], [-.9, .76], [-1.95, .72]]), cv([[2.08, .335], [2.0, .396], [1.775, .532], [1.545, .655], [1.317, .742], [1.09, .782], [.85, .775], [.3, .775], [-.3, .80], [-.7, .84], [-1.1, .90], [-1.345, .905], [-1.77, .845], [-1.95, .795]])],
    E: [cv([[2.08, .47], [1.6, .41], [1.05, .345], [.8, .3], [-.6, .36], [-1.95, .40]]), cv([[2.08, .334], [2.0, .392], [1.775, .515], [1.545, .620], [1.317, .695], [1.05, .748], [.8, .75], [-.55, .82], [-.75, .90], [-1.1, .912], [-1.345, .905], [-1.77, .845], [-1.95, .795]])],
    F: [() => 0, cv([[2.08, .337], [2.0, .398], [1.775, .522], [1.545, .627], [1.317, .702], [1.05, .755], [.8, .76], [-.55, .82], [-.75, .885], [-1.345, .885], [-1.77, .838], [-1.95, .792]])]};
  const aF = cv([[.838, .0], [.846, .20], [.895, .36], [.965, .485], [1.05, .572], [1.14, .615], [1.24, .626], [1.33, .610], [1.42, .555], [1.50, .455], [1.555, .33], [1.585, .19], [1.592, 0]]), aR = cv([[-1.655, 0], [-1.65, .24], [-1.615, .42], [-1.55, .54], [-1.46, .620], [-1.35, .655], [-1.24, .660], [-1.12, .635], [-.98, .570], [-.87, .490], [-.80, .410], [-.778, .355], [-.776, 0]]);
  const arch = z => z > .838 && z < 1.592 ? aF(z) : z < -.776 && z > -1.655 ? aR(z) : 0, tailZ = poly([[.28, -1.60], [.45, -1.79], [.56, -1.90], [.70, -1.945], [2, -1.945]]);
  let zs = range(nose, tail, 402); for (const z of [.838, .846, 1.585, 1.592, -.776, -.778, -1.65, -1.655]) zs.push(z - .001, z + .001); zs = [...new Set(zs.map(z => +z.toFixed(4)))].filter(z => z >= tail && z <= nose).sort((a, b) => b - a);
  const panel = (Z, f, n, mat, uv, sides = [1, -1]) => { for (const sd of sides) { const pos = [], idx = [], t = []; for (const z of Z) for (let i = 0; i <= n; i++) { const p = f(z, i / n); pos.push(sd * p[0], p[1], p[2] ?? z); const u = uv ? uv(p, z, i / n) : [0, 0]; t.push(u[0], u[1]); } const W = n + 1; for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; sd > 0 ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); G.setIndex(idx); G.computeVertexNormals(); add(G, mat, 0, 0, 0); } };
  const at = (k, z) => [L[k][0](z), L[k][1](z)], uS = (p, z) => [(p[2] ?? z) / 4.4 + .5, (p[1] - .6) / 2.2 + .5], uT = (p, z) => [(p[2] ?? z) / 4.4 + .5, Math.abs(p[0]) / 2.2 + .5];
  const flank = (lo, hi, bulge, out = 0) => (z, t) => { const a = at(lo, z), b = at(hi, z), bot = Math.min(Math.max(a[1], arch(z)), b[1]), y = bot + (b[1] - bot) * t, s = (y - a[1]) / Math.max(.001, b[1] - a[1]); return [a[0] + (b[0] - a[0]) * s + bulge * 4 * s * (1 - s) + out, y, Math.max(z, tailZ(y))]; };
  const AB = flank('A', 'B', .004), BC = flank('B', 'C', .026), over = (a, b, c, up = 0) => (z, t) => { const p = at(a, z), q = at(b, z); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + c * 4 * t * (1 - t) + up, z]; };
  panel(zs, AB, 10, sideM, uS); panel(zs, BC, 26, sideM, uS); panel(zs, over('C', 'D', .012), 14, topM, uT);
  for (const Z of [zs.filter(z => z >= .93), zs.filter(z => z <= -.655)]) { panel(Z, over('D', 'E', 0), 8, topM, uT); panel(Z, over('E', 'F', .004), 12, topM, uT); }
  // the sill runs back under the front edge of the rear arch
  panel(range(-.775, -.90, 10), (z, t) => { const u = (-.775 - z) / .125, x = at('A', z)[0]; return [x + .062 * t * (1 - u) + .002, .14 + .212 * (1 - u) * t, z]; }, 6, pm);
  // rolled wheel-arch lips, liners and inner walls
  for (const [a, b, lo] of [[1.590, .840, .17], [-.7765, -1.6545, .33]]) { const Z = range(a, b, 90).filter(z => arch(z) > lo), edge = z => { const y = arch(z), B = at('B', z); return [y < B[1] ? AB(z, 0)[0] : BC(z, 0)[0], y]; };
    panel(Z, (z, t) => { const e = edge(z); return [e[0] - .001 - (e[0] - .59) * t, e[1] + .002, z]; }, 2, well); panel(Z, (z, t) => [.592, .17 + (arch(z) - .17) * t, z], 1, well); }
  for (const [z, y] of [[-.779, .40], [.842, .30], [1.586, .24], [-1.648, .36]]) panel([0, 1], (i, t) => { const q = z === -.779 ? .47 : Math.min(arch(z) || y, y), b = L.A[1](z) + .01; return [.585 + (at('A', z)[0] - .592) * t, i ? b : Math.max(q, b + .01), z]; }, 1, well);
  box(1.16, .05, 3.0, well, 0, .165, .05, .01);

  // nose: a painted chin with two ducts, and the black mesh band with its lamps
  const rows = (z, fs) => { const R = []; fs.forEach(([f, n]) => { for (let i = R.length ? 1 : 0; i <= n; i++) R.push(f(z, i / n)); }); return R; }, close = (R, mat, dz = 0) => panel(R.map((_, i) => i), (i, t) => [R[i][0] * t, R[i][1], R[i][2] + dz], 1, mat);
  close(rows(nose, [[AB, 6]]), pm); close(rows(nose, [[BC, 12], [over('C', 'D', .012), 6]]), blk); panel(range(nose, 1.995, 8), flank('B', 'C', .026, .004), 12, blk); close(rows(tail, [[AB, 10], [BC, 20], [over('C', 'D', .012), 10]]), pm);
  const mesh = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const q = c.getContext('2d'); q.fillStyle = '#121213'; q.fillRect(0, 0, 512, 96); q.fillStyle = '#000'; q.strokeStyle = '#2d2d30'; q.lineWidth = 2; for (let j = 0; j < 4; j++) for (let i = 0; i < 26; i++) { const x = i * 20 + (j % 2) * 10, y = j * 24 + 12; q.beginPath(); q.moveTo(x - 7, y); q.lineTo(x, y - 9); q.lineTo(x + 7, y); q.lineTo(x, y + 9); q.closePath(); q.fill(); q.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return phys({map: t, roughness: .7}); })();
  const ribbed = (amber) => { const c = document.createElement('canvas'); c.width = 512; c.height = 192; const q = c.getContext('2d'); q.fillStyle = '#c9ced0'; q.fillRect(0, 0, 512, 192); if (amber) { q.fillStyle = '#e07a1c'; q.fillRect(110, 48, 200, 96); q.fillStyle = '#9aa1a4'; q.fillRect(310, 48, 90, 96); } for (let x = 0; x < 512; x += 9) { q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(x, 0, 3, 192); q.fillStyle = 'rgba(40,46,50,.28)'; q.fillRect(x + 5, 0, 2, 192); } q.strokeStyle = '#0b0b0c'; q.lineWidth = 16; q.strokeRect(0, 0, 512, 192); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return phys({map: t, roughness: .12, clearcoat: 1, side: DS}); };
  const lampM = ribbed(true), fogM = ribbed(false);
  for (const sd of [1, -1]) { add(new THREE.PlaneGeometry(.30, .052), mesh, sd * .605, .285, nose + .004); add(new THREE.PlaneGeometry(.155, .058), fogM, sd * .365, .285, nose + .006); box(.23, .034, .012, blk, sd * .60, .219, nose + .001, .008); box(.028, .034, .05, M.amber, sd * .872, .43, 1.80, .006); }
  box(1.60, .014, .022, blk, 0, .322, nose + .004, .006);
  panel(range(1.965, 1.835, 10), (z, t) => over('C', 'D', .012, .004)(z, .03 + .93 * t), 10, lampM, (p, z, t) => [t, (1.965 - z) / .13]);
  { const y = L.F[1](1.99) + .006, S = new THREE.Shape([[-.021, .024], [.021, .024], [.019, -.006], [0, -.026], [-.019, -.006]].map(p => new THREE.Vector2(...p))), b = add(new THREE.ShapeGeometry(S), phys({color: 0x0b0b0b, roughness: .3}), 0, y, 1.99); b.rotation.x = -1.0; b.scale.setScalar(1.15); const c = add(new THREE.ShapeGeometry(S), phys({color: 0xc99a2a, metalness: .8, roughness: .3}), 0, y - .002, 1.99); c.rotation.x = -1.0; c.scale.setScalar(1.4); }

  // greenhouse: one flat raked screen, flat leaning sides, flat roof with its shallow rear-view trough
  const S0 = 1.02, S1 = .30, sy = z => .752 + (S0 - z) * .4365, rT = cv([[.30, 1.066], [-.1, 1.072], [-.66, 1.064]]), rx = poly([[-.66, .515], [.30, .50], [.93, .755], [1.02, .755]]), belt = z => L.D[1](z) - .012, roof = z => z >= S1 ? sy(z) : rT(z), Zg = range(S0, S1, 72), Zr = range(S1, -.66, 48), Zc = [...Zg.filter(z => z <= .93), ...Zr.slice(1)];
  panel(Zg, (z, t) => [(rx(z) - .030) * (1 - t), sy(z) + .004 + .008 * (1 - (1 - t) ** 2), z], 16, pane); panel(Zg, (z, t) => [rx(z) - .034 * t, sy(z) + .003 * t, z], 3, pm); panel(Zg, (z, t) => [rx(z) - .030 - .014 * t, sy(z) + .006, z], 1, blk); panel([S1 + .03, S1], (z, t) => [rx(z) * (1 - t), sy(z) + .009, z], 8, blk); panel([S0, S0 - .035], (z, t) => [rx(z) * (1 - t), sy(z) + .008, z], 8, blk);
  panel(Zr, (z, t) => [rx(z) * (1 - t), rT(z) - .012 * (1 - t) ** 4 + (t > .7 ? -.014 * Math.min(1, (t - .7) / .04) : 0), z], 40, pm);
  panel(range(S1 - .005, -.65, 24), (z, t) => [(rx(z) - .012) * (1 - t), rT(z) - .030, z], 8, well);   // dark headlining
  const sidePane = (off) => (z, t) => { const b = Math.min(belt(z), roof(z) - .001); return [.803 + (rx(z) - .803) * t + .012 * 4 * t * (1 - t) - off, b + (roof(z) - .010 * (z < S1 ? 1 : 0) - b) * t, z]; };
  panel(Zc, sidePane(0), 16, cabM, uS); panel(Zc.filter(z => z < .86 && z > -.62), (z, t) => sidePane(.007)(z, .04 + .84 * t), 10, pane);
  panel(range(.93, -.64, 20), (z, t) => [.775, .2 + (belt(z) - .2) * t, z], 1, phys({color: 0x15110f, roughness: .8, side: DS})); panel([0, 1], (i, t) => [.515 * (1 - t), i ? .80 : 1.056, i ? -.72 : -.66], 2, blk);
  panel(range(1.02, .86, 4), (z, t) => [.78 * (1 - t), .745, z], 2, blk);

  // the intake boxes behind the windows, slatted at the mouth
  const bT = poly([[-.60, 1.075], [-.66, 1.074], [-1.08, .985], [-1.12, .90]]), bI = .47, bO = poly([[-1.12, .80], [-.60, .775]]), Zb = range(-.60, -1.12, 40);
  panel(Zb, (z, t) => [bI + (bO(z) - bI) * (1 - t), bT(z) - .055 * (1 - t) ** 1.6, z], 10, pm); panel(Zb, (z, t) => [bO(z) + .03 * (1 - t), .80 + (bT(z) - .055 - .80) * t, z], 6, pm); panel(Zb, (z, t) => [bI, .80 + (bT(z) - .80) * t, z], 4, pm); panel([0, 1], (i, t) => [bI + .012 + (bO(-.62) - bI - .024) * t, i ? .83 : 1.062 - .05 * t ** 1.6, -.622], 8, well);
  for (const sd of [1, -1]) { for (let i = 0; i < 6; i++) box(.285, .006, .03, blk, sd * .622, .865 + i * .030, -.612, .002).rotation.set(.5, 0, sd * -.10);
    for (let i = 0; i < 10; i++) { const z = -1.335 - i * .044; box(.325, .008, .036, blk, sd * .60, L.D[1](z) + .003, z, .002).rotation.x = -.30; }
    // tail: recessed lamp cluster in three colours, mesh beneath, twin pipes
    const zl = tail - .004; box(.50, .150, .010, blk, sd * .545, .640, zl, .012); box(.165, .095, .014, M.red, sd * .690, .642, zl - .006, .006); box(.135, .095, .014, M.amber, sd * .530, .642, zl - .006, .006); box(.095, .095, .014, M.lens, sd * .405, .642, zl - .006, .006);
    for (const x of [.085, .185]) { cyl(.034, .034, .17, M.chrome, sd * x, .335, -1.86, 'z', 28); cyl(.027, .027, .174, M.dark, sd * x, .335, -1.862, 'z', 24); } }
  box(1.18, .10, .22, blk, 0, .305, -1.70, .02); box(.46, .110, .010, phys({color: 0xd8d8d2, roughness: .5}), 0, .640, tail - .006, .003);
  // mirror on the driver's side, one long wiper
  tube([[.78, .785, .79], [.835, .81, .78]], .009, blk); { const m = cyl(.030, .052, .10, blk, .865, .825, .765, 'z', 24); m.scale.set(1.15, .85, 1); }
  tube([[-.32, sy(1.0) + .03, 1.0], [-.05, sy(.93) + .03, .93], [.30, sy(.90) + .028, .90]], .006, blk); tube([[-.02, sy(.915) + .022, .915], [.62, sy(.93) + .018, .93]], .0045, blk);

  // Campagnolo wheels: a silver dish with fifteen slots round the rim and five bolts
  const al = phys({color: 0xc3c6c8, metalness: .7, roughness: .34}), lathe = (pts, m, g, n = 72) => add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[1], p[0])), n).rotateZ(-PI / 2), m, 0, 0, 0, g);
  const make = (R, w) => { const g = new THREE.Group(), h = w / 2, r = .196, s = R - r; lathe([[-h * .72, r - .004], [-h, r + s * .4], [-h * .95, r + s * .78], [-h * .76, R - .006], [-h * .4, R], [h * .4, R], [h * .76, R - .006], [h * .95, r + s * .78], [h, r + s * .4], [h * .80, r - .004]], M.rubber, g, 88); for (const x of [-.45, -.15, .15, .45]) K.torus(R + .0005, .0022, M.dark, x * h, 0, 0, 'x', g, 72);
    lathe([[-h * .7, r], [h * .3, r - .02], [h * .70, r - .024], [h * .90, r - .012], [h * .92, r - .002], [h * .84, r + .004]], al, g);
    const S = new THREE.Shape(); S.absarc(0, 0, r - .020, 0, PI * 2); for (let i = 0; i < 15; i++) { const a = i / 15 * PI * 2, q = new THREE.Path(), c = (d, t) => [Math.cos(t) * d, Math.sin(t) * d]; q.moveTo(...c(.118, a - .150)); q.lineTo(...c(.150, a - .158)); q.absarc(0, 0, .150, a - .158, a + .158, false); q.lineTo(...c(.118, a + .150)); q.closePath(); S.holes.push(q); }
    add(new THREE.ExtrudeGeometry(S, {depth: .012, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2, curveSegments: 60}).rotateY(PI / 2), al, h * .58, 0, 0, g); K.cyl(r * .92, r * .92, .01, M.dark, h * .38, 0, 0, 'x', 48, g); lathe([[h * .72, .108], [h * .80, .100], [h * .80, .034], [h * .98, .030], [h * 1.0, .001]], al, g);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; K.cyl(.0105, .0105, .022, M.chrome, h * .84, Math.cos(a) * .062, Math.sin(a) * .062, 'x', 12, g); } K.cyl(.012, .012, .004, M.black, h * 1.0, 0, 0, 'x', 16, g); return g; };
  const st = cabin(M, K, {z: -.12, y: .20, hide: 0x8a5a2e, x: .36, w: 1.30, dy: .66, dz: .80, wheelR: .18, tilt: .5, seatH: .50}), W = mount(K, () => make(.321, .205), {R: .321, zf, zr, tf: 1.50, tr: 1.56, makeR: () => make(.328, .235)});
  return fin(K, W, st, {cockpit: {eye: [.36, .885, -.12], look: [.36, .76, 3], fov: 72}, name: 'Lamborghini Countach LP400', sub: '1974 · restarted from photographs', length: 4.14, height: 1.07, centre: .52});
}
