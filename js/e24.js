// BMW 6-series coupé (E24, the 1980s 635): the long shark nose with twin round lamps each side of the upright kidneys, thin pillars, the long boot and cross-spoke wheels.
// Everything that is only this car's lives here: the body (one smooth cage with the glass split off), the details, the cabin, the driver's-view dashboard, the wheels and the engine note.

const W = [[-2.5,-2.42,-2.2,-1.7,0,1.25,1.8,2.05,2.2],[.7,.795,.84,.862,.855,.857,.84,.815,.765]],                       // widest half width
  YB = [[-2.5,-2.3,-1.8,1.8,2.05,2.2],[.38,.28,.21,.21,.24,.3]],                                                          // underside
  YW = [[-2.5,0,1.25,2.2],[.69,.69,.675,.62]],                                                                            // the crease along the flank
  YS = [[-2.5,-2.42,-2.2,-1.5,-.5,.64,1.25,1.8,2.12,2.2],[.835,.885,.915,.93,.915,.895,.845,.775,.715,.69]],              // shoulder, below the windows
  YR = [[-2.5,-2.42,-2.0,-1.52,-1.25,-.96,-.62,-.26,.06,.3,.64,1.0,1.5,1.95,2.12,2.2],[.855,.925,.955,.98,1.13,1.285,1.355,1.37,1.34,1.175,.96,.918,.855,.775,.738,.712]],   // centre line
  X7 = [[-2.5,-2.2,-1.52,-1.04,0,.64,1.25,2.2],[.56,.7,.74,.755,.765,.745,.7,.56]],
  Y7 = [[-1.52,-1.04,.64],[.962,.955,.94]],                                                                               // window sill
  X8 = [[-2.5,-2.2,-1.52,-1.25,-.96,-.62,0,.3,.64,1.25,2.2],[.46,.6,.69,.655,.615,.62,.62,.66,.715,.56,.44]],
  Y8 = [[-1.52,-1.25,-.96,-.62,-.26,.06,.3,.64],[.968,1.1,1.235,1.295,1.31,1.282,1.135,.955]];                            // window top
const GL = .07, BK = .045, SB = .64, RB = -1.52;   // glass, black pillar; the screen base and the rear window base
const DOOR = [-.34, .76];

export function shapeE24(M, { THREE, FL, lk917, WZ }) {
  const L = (t, z) => lk917(t[0], t[1], z);
  const arch = z => { let y = 0; for (const zw of WZ) { const d = Math.abs(z - zw); if (d < .4) y = Math.max(y, .31 + Math.sqrt(.16 - d * d)); } return y; };
  const ring = z => {
    const w = L(W, z), yb = L(YB, z), yw = L(YW, z), a = arch(z), ia = a > yb + .02, bo = ia ? a : yb + .1, y4 = Math.max(yw, a + .035),
      y6 = Math.max(L(YS, z), y4 + .045), yr = L(YR, z), fr = z >= SB || z <= RB, x6 = w - .082, x7 = Math.min(x6 - .008, L(X7, z)), x8 = Math.min(x7 - .03, L(X8, z)), x9 = x8 - .045,
      top = x => yr - Math.max(.012, yr - y6) * Math.min(1, (x / x6) ** 2) * .9,
      y7 = fr ? top(x7) : L(Y7, z), y8 = fr ? top(x8) : Math.max(y7 + .008, L(Y8, z)), y9 = fr ? top(x9) : y8 + Math.min(.036, (yr - y8) * .5), x10 = x9 * .55, y10 = fr ? top(x10) : y9 + (yr - y9) * .8;
    const lean = z >= 2.17 ? .28 : z >= 2.12 ? .13 : 0;   // the shark nose: the top of the face stands forward of the bottom
    return [[0, yb], [.5, ia ? a : yb], [ia ? w + .014 : w - .055, bo], [ia ? w + .007 : w - .014, Math.max((bo + yw) / 2, a + .018)], [w, y4], [w - .026, (y4 + y6) / 2 + .016], [x6, y6], [x7, y7], [x8, y8], [x9, y9], [x10, y10], [0, yr]]
      .map(([x, y]) => [x, y, -Math.max(0, .715 - y) * lean]);
  };
  const zs = [2.2,2.17,2.12,2.04,1.95,1.8,1.64,1.5,1.35,1.2,1.05,.9,.76,.64,.56,.44,.3,.18,.06,-.08,-.26,-.34,-.48,-.62,-.78,-.96,-1.04,-1.18,-1.32,-1.48,-1.52,-1.66,-1.82,-2,-2.16,-2.3,-2.4,-2.46,-2.5];
  const side = k => k === 7 || k === 14, roof = k => k >= 9 && k <= 12, cab = v => z => z < SB && z > RB ? v : 0;
  [M.geo, M.facGlass] = FL.cage(zs, ring,
    (k, z) => k < 2 || k > 19 ? .05 : side(k) && z < .56 && z > -1.04 ? (z < -.26 && z > -.34 ? BK : GL) : roof(k) && (z < .6 && z > .06 || z < -.96 && z > -1.48) ? GL : 1,
    () => 1,
    [[2, 2], [20, 2], [4, z => arch(z) ? 1 : 2.2], [18, z => arch(z) ? 1 : 2.2], [6, 1.2], [16, 1.2], [7, cab(1.7)], [15, cab(1.7)], [8, cab(1.2)], [14, cab(1.2)], [9, cab(.8)], [13, cab(.8)]],
    [[SB, [7, 8, 9, 10, 11, 12, 13, 14], 1], [.06, [9, 10, 11, 12], .8], [-.96, [9, 10, 11, 12], .8], [RB, [7, 8, 9, 10, 11, 12, 13, 14], 1]], { capS: 2.4, pick: c => c === GL });
  const a = M.geo.attributes.position.array, b = M.facGlass.attributes.position.array, p = new Float32Array(a.length + b.length); p.set(a); p.set(b, a.length);
  M.skin = new THREE.BufferGeometry(); M.skin.setAttribute('position', new THREE.BufferAttribute(p, 3)); M.skin.computeBoundingSphere();
  M.x8 = z => L(X8, z); M.clip = { body: [[2, 1, DOOR[0]], [2, -1, DOOR[1]], [1, 1, .357], [1, -1, .962]], glass: [[2, 1, DOOR[0]], [2, -1, DOOR[1]]] }; M.dc = (x, z) => x < -(L(X8, z) - .014);   // frameless windows: the door is the panel below the sill line and the side glass, nothing of the pillars or the screen
}

// Details, made once per car model: thin geometry that follows the skin. Whatever sits on the left-hand door is kept apart, so it swings out with the door.
function prep(M, { THREE, FL }) {
  if (M.e24) return M.e24;
  const mesh = new THREE.Mesh(M.skin, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const cast = (o, d) => { rc.set(o, d.normalize()); const h = rc.intersectObject(mesh, false)[0]; return h ? h.point : null; };
  const top = (x, z) => { const h = cast(V(x, 3, z), V(0, -1, 0)); return h ? h.y : .7; },
    front = (x, y) => { const h = cast(V(x, y, 4), V(0, 0, -1)); return h ? h.z : 2.1; },
    back = (x, y) => { const h = cast(V(x, y, -5), V(0, 0, 1)); return h ? h.z : -2.45; },
    side = (sd, y, z) => { const h = cast(V(sd * 3, y, z), V(-sd, 0, 0)); return h ? h.x : sd * .84; };
  // a panel pressed onto the nose or the tail: a grid of points cast onto the skin
  const patch = (x0, x1, y0, y1, off, rear, nx = 28, ny = 8) => {
    const P = [], at = (i, j) => { const x = x0 + (x1 - x0) * i / nx, y = y0 + (y1 - y0) * j / ny; return [x, y, rear ? back(x, y) - off : front(x, y) + off]; };
    const G = Array.from({ length: nx + 1 }, (_, i) => Array.from({ length: ny + 1 }, (_, j) => at(i, j)));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = G[i][j], b = G[i + 1][j], c = G[i + 1][j + 1], d = G[i][j + 1]; for (const q of rear ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) P.push(...q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
  };
  const onDoor = (x, y, z) => z > DOOR[0] && z < DOOR[1] && x < (y > .97 ? -(M.x8(z) - .02) : -.4);
  // bright surrounds: every outside edge of the glass gets a thin bead
  const g = M.facGlass.attributes.position.array, n = M.facGlass.attributes.normal.array, E = new Map(), key = i => `${Math.round(g[i] * 2000)},${Math.round(g[i + 1] * 2000)},${Math.round(g[i + 2] * 2000)}`;
  for (let t = 0; t < g.length; t += 9) for (let j = 0; j < 3; j++) { const i = t + j * 3, k = t + ((j + 1) % 3) * 3, A = key(i), B = key(k), K = A < B ? A + '|' + B : B + '|' + A; const e = E.get(K); if (e) e.n++; else E.set(K, { i, k, n: 1 }); }
  const PB = [[], []], R = .0075;
  for (const e of E.values()) { if (e.n > 1) continue; const A = V(g[e.i] + n[e.i] * .004, g[e.i + 1] + n[e.i + 1] * .004, g[e.i + 2] + n[e.i + 2] * .004), B = V(g[e.k] + n[e.k] * .004, g[e.k + 1] + n[e.k + 1] * .004, g[e.k + 2] + n[e.k + 2] * .004),
    P = PB[onDoor((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2) ? 1 : 0], d = B.clone().sub(A).normalize(), u = V(n[e.i], n[e.i + 1], n[e.i + 2]), v = d.clone().cross(u).normalize(); A.addScaledVector(d, -R * .6); B.addScaledVector(d, R * .6);
    const c = [0, 1, 2, 3, 4].map(q => { const a = q / 5 * 6.2832; return u.clone().multiplyScalar(Math.cos(a) * R).addScaledVector(v, Math.sin(a) * R); });
    for (let q = 0; q < 5; q++) { const o0 = c[q], o1 = c[(q + 1) % 5]; for (const [pt, o] of [[A, o0], [A, o1], [B, o0], [B, o0], [A, o1], [B, o1]]) P.push(pt.x + o.x, pt.y + o.y, pt.z + o.z); } }
  const beads = PB.map(P => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.computeVertexNormals(); return b; });
  // shut lines: the two long doors, the bonnet, the boot lid, the fuel flap
  const cuts = [];
  for (const sd of [-1, 1]) {
    cuts.push(FL.side(sd, .357, DOOR[1], .9, DOOR[1]), FL.side(sd, .357, DOOR[0], .93, DOOR[0]), FL.side(sd, .357, DOOR[1], .357, DOOR[0], 14));
    cuts.push(FL.top(sd * .665, 2.1, sd * .69, .7, 16), FL.top(sd * .62, -1.6, sd * .6, -2.4, 10));
  }
  cuts.push(FL.top(-.665, 2.1, .665, 2.1, 14), FL.top(-.62, -1.6, .62, -1.6, 12), FL.top(-.69, .7, .69, .7, 14));
  cuts.push(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 6.2832; return [3, .8 + Math.sin(a) * .065, -1.74 + Math.cos(a) * .075, -1, 0, 0]; }));
  const seams = FL.seam(M.skin, cuts, .007);
  // the black rubber strip along the flanks with its thin bright insert, and the bright sill
  const strips = [[], []], bright = [[], []];
  for (const sd of [-1, 1]) for (const [z0, z1] of [[2.08, 1.6], [.9, DOOR[1]], [DOOR[1], DOOR[0]], [DOOR[0], -.95], [-1.66, -2.42]]) {
    const k = sd < 0 && z0 === DOOR[1] ? 1 : 0, n = Math.ceil(Math.abs(z1 - z0) * 14);
    strips[k].push(FL.side(sd, .565, z0, .565, z1, n)); bright[k].push(FL.side(sd, .583, z0, .583, z1, n));
    if (z0 <= .9 && z1 >= -.95) bright[k].push(FL.side(sd, .325, z0, .325, z1, n));
  }
  const rubber = strips.map(s => FL.seam(M.skin, s, .055)), trim = bright.map(s => FL.seam(M.skin, s, .011));
  return M.e24 = { top, front, back, side, patch, beads, seams, rubber, trim };
}

const roundelTex = canvas => canvas(128, 128, g => { g.fillStyle = '#101012'; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); for (let q = 0; q < 4; q++) { g.fillStyle = q % 2 ? '#e8e8e2' : '#2f6cb4'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 42, q * Math.PI / 2, (q + 1) * Math.PI / 2); g.fill(); } g.strokeStyle = '#d8dad8'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.stroke(); });

export function dressE24(M, o, { THREE, FL, car, add, body, can, paint, chrome, dark, tailM, std, canvas, env, REFL, zR }) {
  const T = prep(M, { THREE, FL }), V = (x, y, z) => new THREE.Vector3(x, y, z), sh = m => { m.userData.sh = 1; return m; }, PI = Math.PI;
  car.dparts = [];
  const mesh = (g, m, x = 0, y = 0, z = 0, s = false) => sh(add(new THREE.Mesh(g, m), x, y, z, s));
  const door = e => { car.dparts.push(e); return e; };
  const tube = (pts, r, m, seg = 0) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg || pts.length * 8, r, 8), m, 0, 0, 0, true);
  const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  body.userData.sh = can.userData.sh = 1;
  const bright = new THREE.MeshPhysicalMaterial({ color: 0xe6e8e6, metalness: 1, roughness: .12, envMap: env, envMapIntensity: .55, side: THREE.DoubleSide }),
    glass = new THREE.MeshPhysicalMaterial({ color: 0x1e2e33, metalness: .4, roughness: .02, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .5, depthWrite: false, envMap: env, envMapIntensity: .85, side: THREE.DoubleSide }),
    skinned = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, polygonOffset: true, ...o }),
    line = skinned({ color: 0x050505, roughness: .8, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    rubber = skinned({ color: 0x101113, roughness: .6, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    strip = new THREE.MeshPhysicalMaterial({ color: 0xdfe2e0, metalness: 1, roughness: .16, envMap: env, envMapIntensity: .55, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
    black = std({ color: 0x0c0d0e, roughness: .55, side: THREE.DoubleSide }),
    lens = new THREE.MeshPhysicalMaterial({ color: 0xf4f2e8, emissive: 0xffe6b0, emissiveIntensity: .4, roughness: .04, metalness: .55, clearcoat: 1, envMap: env, envMapIntensity: .8 }),
    amber = new THREE.MeshPhysicalMaterial({ color: 0xc86a0c, emissive: 0xc85c06, emissiveIntensity: .22, roughness: .12, clearcoat: 1, envMap: env, envMapIntensity: .4 }),
    white = new THREE.MeshPhysicalMaterial({ color: 0xdcdedc, roughness: .12, metalness: .4, clearcoat: 1, envMap: env, envMapIntensity: .5 });
  for (const m of [bright, glass, strip, lens, amber, white]) REFL.add(m);
  can.material = glass; can.castShadow = false; can.renderOrder = 2;
  mesh(T.beads[0], bright); door(mesh(T.beads[1], bright)); mesh(T.seams, line);
  mesh(T.rubber[0], rubber); door(mesh(T.rubber[1], rubber)); mesh(T.trim[0], strip); door(mesh(T.trim[1], strip));

  // ---- the cabin: headlining seen from inside, then seats, dash, wheel and driver (these ride on the glass, so the driver's-view camera loses them with it)
  mesh(M.geo, std({ color: 0x17181a, roughness: .95, side: THREE.BackSide }));
  const leather = std({ color: 0x232325, roughness: .55 }), piping = std({ color: 0x5a5c60, roughness: .6 }), plastic = std({ color: 0x121214, roughness: .6 }), jacket = std({ color: 0x4a3426, roughness: .75 }), shirt = std({ color: 0xcfd3d8, roughness: .85 }), skin = std({ color: 0xc49474, roughness: .7 }), hair = std({ color: 0x2c1f15, roughness: .9 });
  const inn = (g, m, x, y, z) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); can.add(e); return e; };
  const cap = (r, l, m, x, y, z) => inn(new THREE.CapsuleGeometry(r, l, 8, 18), m, x, y, z);
  inn(new THREE.BoxGeometry(1.38, .04, 2.3), std({ color: 0x151314, roughness: 1 }), 0, .44, -.35);
  for (const [z, xs] of [[-.1, [-.35, .35]], [-.86, [-.34, .34]]]) for (const x of xs) {
    cap(.085, .26, leather, x, .62, z + .08).rotation.z = PI / 2;
    const b = cap(.115, .24, leather, x, .84, z - .17); b.scale.set(1.2, 1, .55); b.rotation.x = -.22;
    for (const sd of [-1, 1]) { const r = cap(.04, .36, leather, x + sd * .17, .83, z - .15); r.rotation.x = -.22; const p = inn(new THREE.BoxGeometry(.008, .36, .008), piping, x + sd * .1, .84, z - .095); p.rotation.x = -.22; }
    const h = cap(.045, .11, leather, x, 1.09, z - .24); h.rotation.z = PI / 2; h.scale.z = .7;
  }
  inn(new THREE.BoxGeometry(1.34, .1, .22), plastic, 0, .88, .53); inn(new THREE.BoxGeometry(.34, .07, .1), plastic, -.35, .94, .48); inn(new THREE.BoxGeometry(.2, .1, .9), plastic, 0, .6, .12);
  inn(new THREE.BoxGeometry(1.3, .035, .36), plastic, 0, .945, -1.38);   // the parcel shelf
  { const wh = new THREE.Group(); wh.position.set(-.35, .93, .34); wh.rotation.x = -.4; can.add(wh); wh.add(new THREE.Mesh(new THREE.TorusGeometry(.17, .018, 12, 40), leather));
    for (const a of [0, PI, -PI / 2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.17, .026, .016), plastic); s.position.set(Math.cos(a) * .085, Math.sin(a) * .085, 0); s.rotation.z = a; wh.add(s); } wh.add(new THREE.Mesh(new THREE.BoxGeometry(.1, .075, .03), leather)); }
  { const x = -.35;
    const t = cap(.125, .2, jacket, x, .86, -.12); t.scale.set(1.2, 1, .75); t.rotation.x = -.14;
    cap(.05, .04, shirt, x, 1.01, -.09); cap(.04, .04, skin, x, 1.075, -.1);
    cap(.074, .045, skin, x, 1.15, -.085).scale.set(.96, 1, 1.02);
    inn(new THREE.SphereGeometry(.086, 22, 14, 0, 6.2832, 0, 1.75), hair, x, 1.166, -.094).rotation.x = -.3;
    inn(new THREE.ConeGeometry(.014, .036, 8), skin, x, 1.14, -.008).rotation.x = PI / 2;
    for (const sd of [-1, 1]) {
      inn(new THREE.SphereGeometry(.016, 8, 6), skin, x + sd * .078, 1.14, -.09).scale.set(.5, 1.2, .9);
      const limb = (a, b, r, m) => { const d = V(...b).sub(V(...a)), e = cap(r, d.length(), m, ...a.map((v, i) => (v + b[i]) / 2)); e.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
      limb([x + sd * .16, .96, -.12], [x + sd * .21, .82, .06], .043, jacket); limb([x + sd * .21, .82, .06], [x + sd * .15, .94, .3], .033, jacket);
      inn(new THREE.SphereGeometry(.033, 12, 10), skin, x + sd * .15, .95, .32);
    } }

  // ---- the face: a black band across the shark nose, two round lamps each side, the upright chrome kidneys between them
  const LEAN = .24, face = (x, y, off) => T.front(x, y) + off;
  mesh(T.patch(-.73, .73, .49, .655, .006, false, 48, 8), black);
  for (const sd of [-1, 1]) {
    for (const [x, r] of [[.615, .074], [.42, .074]]) {
      const y = .573, z = face(sd * x, y, .014), tilt = m => { m.rotation.x = LEAN; return m; };
      tilt(mesh(new THREE.TorusGeometry(r, .009, 10, 40), bright, sd * x, y, z + .012));
      tilt(mesh(new THREE.SphereGeometry(r * .97, 32, 16), lens, sd * x, y, z)).scale.z = .26;
      tilt(mesh(new THREE.TorusGeometry(r * .55, .0018, 6, 32), strip, sd * x, y, z + .024));
      for (let k = -2; k <= 2; k++) tilt(box(.0016, 2 * Math.sqrt(r * r - (k * .022) ** 2) * .9, .0016, strip, sd * x + k * .022, y, z + .0245 - Math.abs(k) * .0018));
    }
    for (let k = 0; k < 6; k++) { const y = .505 + k * .026; tube([.162, .22, .28, .325].map(x => [sd * x, y, face(sd * x, y, .012)]), .0035, strip, 12); }   // the slats between the lamps and the kidneys
    tube([[sd * .16, .657, face(sd * .16, .657, .012)], [sd * .45, .657, face(sd * .45, .657, .012)], [sd * .73, .655, face(sd * .73, .655, .012)]], .006, bright, 30);
    tube([[sd * .16, .49, face(sd * .16, .49, .012)], [sd * .45, .49, face(sd * .45, .49, .012)], [sd * .73, .49, face(sd * .73, .49, .012)]], .005, bright, 30);
    tube([[sd * .73, .49, face(sd * .73, .49, .012)], [sd * .735, .573, face(sd * .735, .573, .012)], [sd * .73, .655, face(sd * .73, .655, .012)]], .006, bright, 14);
    // the kidney: a deep chrome frame standing proud of the nose, with fine upright bars
    const x0 = sd * .012, x1 = sd * .142, xm = (x0 + x1) / 2, y0 = .488, y1 = .688, zf = (x, y) => face(x, y, .034);
    const shape = new THREE.Shape(); shape.moveTo(-.052, -.1); shape.lineTo(.052, -.1); shape.quadraticCurveTo(.066, -.1, .066, -.084); shape.lineTo(.066, .082); shape.quadraticCurveTo(.066, .1, .048, .1); shape.lineTo(-.052, .1); shape.quadraticCurveTo(-.066, .1, -.066, .084); shape.lineTo(-.066, -.084); shape.quadraticCurveTo(-.066, -.1, -.052, -.1);
    const back = mesh(new THREE.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: false }), black, xm, (y0 + y1) / 2, zf(xm, .588) - .062); back.rotation.x = LEAN;
    const rim = shape.getSpacedPoints(48).map(p => new THREE.Vector3(p.x, p.y, 0)), frame = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 96, .0085, 8, true), bright, xm, (y0 + y1) / 2, zf(xm, .588) - .008); frame.rotation.x = LEAN;
    for (let k = -4; k <= 4; k++) { const b = mesh(new THREE.BoxGeometry(.0042, .182, .008), strip, xm + k * .0128, (y0 + y1) / 2, zf(xm, .588) - .01); b.rotation.x = LEAN; }
    box(.02, .012, .02, bright, sd * .52, .72, face(sd * .52, .69, -.02));
  }
  { const y = .708, z = face(0, y, .006); const b = mesh(new THREE.CircleGeometry(.036, 28), std({ map: roundelTex(canvas), roughness: .3, metalness: .3 }), 0, y + .012, z + .002); b.rotation.x = -.75; }
  // bumpers: a wide black rubber blade with a bright top edge, wrapping round the corners
  const bumper = (y, pts) => { tube(pts.map(([x, z]) => [x, y, z]), .043, black, 90); tube(pts.map(([x, z]) => [x, y + .038, z + Math.sign(z) * .012]), .013, bright, 90);
    tube(pts.map(([x, z]) => [x, y - .006, z + Math.sign(z) * .043]), .006, strip, 90); };
  bumper(.416, [[-.835, 1.74], [-.842, 1.96], [-.8, 2.12], [-.66, 2.195], [-.35, 2.225], [0, 2.232], [.35, 2.225], [.66, 2.195], [.8, 2.12], [.842, 1.96], [.835, 1.74]]);
  bumper(.47, [[-.85, -1.76], [-.845, -2.16], [-.79, -2.4], [-.62, -2.5], [-.3, -2.53], [0, -2.535], [.3, -2.53], [.62, -2.5], [.79, -2.4], [.845, -2.16], [.85, -1.76]]);
  // the air dam: a rounded lip in body colour under the front bumper, with its dark intake, the fog lamps and the indicators at the corners
  { const P = [[.805, 1.88], [.785, 2.02], [.7, 2.105], [.45, 2.15], [0, 2.162]], s = new THREE.Shape(); s.moveTo(-.805, 1.8);
    s.splineThru([...P.map(([x, z]) => new THREE.Vector2(-x, z)), ...P.slice(0, 4).reverse().map(([x, z]) => new THREE.Vector2(x, z))]); s.lineTo(.805, 1.8); s.closePath();
    const dam = new THREE.ExtrudeGeometry(s, { depth: .09, bevelEnabled: true, bevelThickness: .022, bevelSize: .018, bevelSegments: 4, curveSegments: 32 }); dam.rotateX(PI / 2); mesh(dam, paint, 0, .358, 0, true);
    tube([[-.34, .298, 2.168], [0, .298, 2.176], [.34, .298, 2.168]], .027, black, 20);
    for (const sd of [-1, 1]) { const f = mesh(new THREE.CylinderGeometry(.036, .036, .03, 24), lens, sd * .5, .305, 2.153); f.rotation.x = PI / 2; f.rotation.z = -sd * .12; mesh(new THREE.TorusGeometry(.038, .0045, 8, 28), strip, sd * .5, .305, 2.169).rotation.y = sd * .12;
      const a = mesh(new THREE.CapsuleGeometry(.017, .07, 6, 12), amber, sd * .72, .31, 2.1); a.rotation.order = 'YXZ'; a.rotation.set(0, sd * .62, PI / 2); }
    tube([[-.8, .245, 1.9], [-.7, .245, 2.1], [-.4, .245, 2.15], [0, .245, 2.163], [.4, .245, 2.15], [.7, .245, 2.1], [.8, .245, 1.9]], .012, black, 60); }
  box(1.3, .14, .12, black, 0, .34, -2.4);
  // ---- the tail: wide lamps (amber, red, white), the plate between them, twin pipes, a rubber lip on the boot
  const tp = (x0, x1, y0, y1, m, off) => mesh(T.patch(x0, x1, y0, y1, off, true, 8, 4), m);
  for (const sd of [-1, 1]) {
    const span = (a, b) => sd < 0 ? [-b, -a] : [a, b];
    tp(...span(.31, .745), .625, .792, black, .006);
    tp(...span(.325, .73), .64, .71, tailM, .012);
    tp(...span(.325, .45), .715, .778, white, .012); tp(...span(.455, .73), .715, .778, amber, .012);
    for (const x of [.45, .59]) tube([[sd * x, .642, T.back(sd * x, .642) - .017], [sd * x, .776, T.back(sd * x, .776) - .017]], .0035, black, 8);
    tube([[sd * .31, .8, T.back(sd * .31, .8) - .012], [sd * .53, .8, T.back(sd * .53, .8) - .012], [sd * .745, .795, T.back(sd * .745, .795) - .012]], .006, bright, 20);
  }
  for (const x of [-.4, -.52]) { const e = mesh(new THREE.CylinderGeometry(.036, .036, .32, 20, 1, true), bright, x, .3, zR + .16, true); e.rotation.x = PI / 2; mesh(new THREE.CircleGeometry(.034, 18), dark, x, .3, zR + .02).rotation.y = PI; }
  const plate = std({ map: canvas(256, 64, (g, w, h) => { g.fillStyle = '#e6e4da'; g.fillRect(0, 0, w, h); g.strokeStyle = '#141414'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#141414'; g.font = '700 42px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M · CS 635', w / 2, h / 2 + 3); }), roughness: .45 });
  { const y = .665, z = T.back(0, y); tp(-.29, .29, .615, .72, black, .005); const p = mesh(new THREE.PlaneGeometry(.5, .092), plate, 0, y, z - .016); p.rotation.y = PI;
    const r = mesh(new THREE.CircleGeometry(.036, 28), std({ map: roundelTex(canvas), roughness: .3, metalness: .3 }), 0, .81, T.back(0, .81) - .012); r.rotation.y = PI; }
  { const z = -2.34; tube([-.7, -.55, -.3, 0, .3, .55, .7].map(x => [x, T.top(x, z) + .012, z]), .017, black, 40); }
  for (const sd of [-1, 1]) {
    // door handles, mirrors, the roof gutters, repeaters on the front wings
    { const z = -.17, y = .82, x = T.side(sd, y, z) + sd * .008; const h = box(.02, .03, .13, bright, x, y, z), k = box(.012, .012, .1, black, x + sd * .008, y, z); if (sd < 0) { door(h); door(k); } }
    { const z = .5, x = T.side(sd, .93, z), st = tube([[x - sd * .01, .93, z], [x + sd * .09, .975, z - .02]], .017, black, 8);
      const h = mesh(new THREE.SphereGeometry(.075, 22, 16), paint, x + sd * .14, 1.005, z - .02, true); h.scale.set(1.15, .72, .62);
      const gl = mesh(new THREE.CircleGeometry(.06, 22), bright, x + sd * .14, 1.005, z - .069); gl.rotation.y = PI; gl.scale.set(1.15, .7, 1);
      if (sd < 0) { door(st); door(h); door(gl); } }
    { const y = .66, z = 1.74, x = T.side(sd, y, z) + sd * .006; const s = mesh(new THREE.SphereGeometry(.022, 14, 10), amber, x, y, z); s.scale.set(.45, .75, 1.7); }
    // wipers
    tube([[sd * .06, T.top(sd * .06, .62) + .02, .62], [sd * .22, T.top(sd * .22, .52) + .024, .52], [sd * .42, T.top(sd * .42, .47) + .022, .47]], .006, black, 14);
    // the dark wheel wells behind the wheels
    for (const z of [1.25, -1.3]) { const a = mesh(new THREE.CircleGeometry(.39, 28, 0, PI), dark, sd * .56, .31, z); a.rotation.y = sd * PI / 2; }
  }
  tube([[.62, T.top(.62, -1.72), -1.72], [.63, 1.5, -1.9]], .004, black, 4);   // the aerial on the rear wing
  box(1.15, .09, 2.1, dark, 0, .27, -.05);
}

// The wheel: a polished lip, thirty fine spokes crossing in pairs over a dark dish, a ring of small nuts and a centre cap.
export function wheelE24(g, h, { THREE, env, REFL, dark, canvas }) {
  if (!wheelE24.m) {
    wheelE24.m = { al: new THREE.MeshStandardMaterial({ color: 0xcfd1cf, metalness: .9, roughness: .26, envMap: env, envMapIntensity: .55 }), lip: new THREE.MeshStandardMaterial({ color: 0xeef0ee, metalness: 1, roughness: .1, envMap: env, envMapIntensity: .6 }), badge: new THREE.MeshStandardMaterial({ map: roundelTex(canvas), roughness: .3, metalness: .3 }) };
    REFL.add(wheelE24.m.al); REFL.add(wheelE24.m.lip);
  }
  const { al, lip, badge } = wheelE24.m;
  const at = (geo, m, y, x = 0, z = 0) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); g.add(e); return e; };
  at(new THREE.CylinderGeometry(.205, .205, .012, 40), dark, h - .072);
  at(new THREE.TorusGeometry(.222, .013, 10, 48).rotateX(Math.PI / 2), lip, h - .004);
  at(new THREE.TorusGeometry(.2, .009, 8, 48).rotateX(Math.PI / 2), al, h - .024);
  for (let i = 0; i < 15; i++) for (const s of [-1, 1]) {
    const a = i / 15 * 6.2832, a0 = a + s * .1, a1 = a + s * .36, x0 = Math.sin(a0) * .064, z0 = Math.cos(a0) * .064, x1 = Math.sin(a1) * .197, z1 = Math.cos(a1) * .197, len = Math.hypot(x1 - x0, z1 - z0);
    const sp = at(new THREE.BoxGeometry(.0105, .014, len), al, h - .03 + (s > 0 ? .002 : -.002), (x0 + x1) / 2, (z0 + z1) / 2); sp.rotation.order = 'YXZ'; sp.rotation.y = Math.atan2(x1 - x0, z1 - z0); sp.rotation.x = .09;
  }
  at(new THREE.CylinderGeometry(.072, .082, .03, 32), al, h - .028);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; at(new THREE.CylinderGeometry(.008, .008, .012, 8), dark, h - .01, Math.sin(a) * .055, Math.cos(a) * .055); }
  at(new THREE.CylinderGeometry(.036, .041, .05, 28), al, h - .012);
  at(new THREE.CircleGeometry(.03, 24).rotateX(-Math.PI / 2), badge, h + .015);
}

// The driver's view: the black dash angled to the driver, four orange-needled dials under one hood, the centre stack, and the three-spoke leather wheel.
export function cockpitE24(interior, { THREE, std, canvas, dial, spin, suit }) {
  const soft = std({ color: 0x17181a, roughness: .72 }), hard = std({ color: 0x0b0c0d, roughness: .5 }), leather = std({ color: 0x1c1d1f, roughness: .48 }), chr = std({ color: 0xcfd1cf, metalness: 1, roughness: .2 });
  const add = (g, m, x, y, z, rx = 0, ry = 0) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.rotation.set(rx, ry, 0); interior.add(e); return e; };
  const box = (w, h, d, m, x, y, z, rx = 0, ry = 0) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z, rx, ry);
  const roll = (r, l, m, x, y, z) => { const e = add(new THREE.CapsuleGeometry(r, l, 8, 18), m, x, y, z); e.rotation.z = Math.PI / 2; return e; };
  box(1.36, .1, .3, soft, 0, .535, .8); box(1.36, .06, .05, soft, 0, .575, .655);
  roll(.024, .5, soft, -.235, .742, .67).scale.z = 1.5;                       // the hood over the instruments
  for (const x of [-.495, .025]) box(.03, .16, .1, soft, x, .665, .68);
  box(.5, .145, .02, hard, -.235, .665, .662);
  const needle = dial(-.305, .672, .645, .058, '×1000', ['0', '1', '2', '3', '4', '5', '6', '7', '8'], .22, 4);
  const d = { spd: dial(-.17, .672, .645, .058, 'km/h', ['0', '100', '200', '300', '400']), temp: dial(-.416, .655, .645, .038, '°C', ['40', '80', '120'], .25),
    fuel: dial(-.056, .655, .645, .038, 'TANK', ['0', '½', '1']), press: dial(.34, .668, .645, .031, 'ÖL bar', ['0', '5', '10']), amp: dial(.42, .668, .645, .031, 'VOLT', ['8', '12', '16']) };
  for (const x of [-.305, -.17]) add(new THREE.TorusGeometry(.061, .0032, 8, 40), chr, x, .672, .643);
  const warn = canvas(256, 40, (g, w, h) => { g.fillStyle = '#080808'; g.fillRect(0, 0, w, h); ['#c8761a', '#2f7a3a', '#2a4a8a', '#a8261a', '#c8761a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(14 + i * 48, 13, 28, 14); }); });
  add(new THREE.PlaneGeometry(.16, .022), new THREE.MeshBasicMaterial({ map: warn, color: 0x9a9a9a }), -.236, .604, .651, 0, Math.PI);
  // the centre stack, turned to the driver: vents, the radio, the check-control lamps, the heater sliders
  const stack = new THREE.Group(); stack.position.set(.14, .64, .655); stack.rotation.y = .2; interior.add(stack);
  const st = (g, m, x, y, z, ry = 0) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.rotation.y = ry; stack.add(e); return e; };
  st(new THREE.BoxGeometry(.27, .16, .03), hard, 0, -.005, 0);
  for (const x of [-.064, .064]) { st(new THREE.BoxGeometry(.112, .042, .008), leather, x, .045, -.018); for (let k = 0; k < 4; k++) st(new THREE.BoxGeometry(.102, .0028, .004), chr, x, .031 + k * .0095, -.023); }
  const radio = canvas(256, 64, (g, w, h) => { g.fillStyle = '#101112'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1204'; g.fillRect(62, 10, 132, 24); g.fillStyle = '#ff9a2a'; g.font = '700 18px monospace'; g.textAlign = 'center'; g.fillText('FM  98.5', 128, 28); g.fillStyle = '#b9bcbe'; for (let i = 0; i < 6; i++) g.fillRect(66 + i * 22, 44, 16, 9); for (const x of [28, 228]) { g.beginPath(); g.arc(x, 32, 14, 0, 7); g.fill(); } });
  st(new THREE.PlaneGeometry(.2, .05), new THREE.MeshBasicMaterial({ map: radio, color: 0xb8b8b8 }), 0, -.012, -.017, Math.PI);
  for (let k = 0; k < 2; k++) { st(new THREE.BoxGeometry(.2, .004, .004), chr, 0, -.052 - k * .018, -.017); st(new THREE.BoxGeometry(.012, .012, .012), leather, -.05 + k * .08, -.052 - k * .018, -.021); }
  box(.16, .085, .014, hard, .38, .668, .662);
  for (let k = 0; k < 5; k++) box(.17, .0035, .005, chr, .6, .645 + k * .012, .655);
  box(.3, .004, .006, chr, .37, .6, .652);
  // the wheel: a thick leather rim, three spokes and a broad centre pad
  spin.add(new THREE.Mesh(new THREE.TorusGeometry(.157, .0175, 14, 48), leather));
  for (const a of [.12, Math.PI - .12, -Math.PI / 2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.15, .03, .012), leather); s.position.set(Math.cos(a) * .078, Math.sin(a) * .078 - .006, .002); s.rotation.z = a; spin.add(s); }
  const pad = new THREE.Mesh(new THREE.CapsuleGeometry(.036, .05, 8, 18), hard); pad.rotation.z = Math.PI / 2; pad.position.set(0, -.008, -.004); pad.scale.z = .45; spin.add(pad);
  const badge = new THREE.Mesh(new THREE.CircleGeometry(.017, 24), new THREE.MeshStandardMaterial({ map: roundelTex(canvas), roughness: .35 })); badge.position.set(0, -.008, -.022); badge.rotation.y = Math.PI; spin.add(badge);
  return { needle, d };
}

// The engine note, on top of the game's four oscillators (which game.js tunes down for this car): a deep, smooth straight six with a hard intake growl as it climbs.
export function soundE24(AC, dest, noise) {
  const out = AC.createGain(); out.gain.value = 0; out.connect(dest);
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 2.2;
  const drive = AC.createWaveShaper(), c = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 255.5 - 1; c[i] = Math.tanh(2.1 * x + .25 * x * x); } drive.curve = c;
  drive.connect(lp); lp.connect(out);
  const osc = [['sawtooth', .5, .4], ['sawtooth', 1.004, .28], ['triangle', 1.5, .22], ['sine', .5, .7], ['sine', 1, .35]].map(([type, m, v]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; g.gain.value = v; o.connect(g); g.connect(drive); o.start(); return [o, m]; });
  const air = AC.createBufferSource(), bp = AC.createBiquadFilter(), ag = AC.createGain(); air.buffer = noise; air.loop = true; bp.type = 'bandpass'; bp.Q.value = 2.4; ag.gain.value = 0; air.connect(bp); bp.connect(ag); ag.connect(out); air.start();
  return (on, rpm, thr) => {
    const t = AC.currentTime, f = rpm / 60 * 3;   // a six fires three times a turn
    for (const [o, m] of osc) o.frequency.setTargetAtTime(Math.max(20, f * m), t, .03);
    lp.frequency.setTargetAtTime(170 + rpm * .075 + thr * 700, t, .05);
    bp.frequency.setTargetAtTime(300 + rpm * .11, t, .06); ag.gain.setTargetAtTime(.02 + .22 * thr * (rpm / 8200), t, .08);
    out.gain.setTargetAtTime(on ? .16 + thr * .21 : 0, t, .07);
  };
}
