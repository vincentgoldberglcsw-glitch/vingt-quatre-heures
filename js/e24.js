// BMW 633 CSi (E24 6-series coupé), after the owner's photos: dark graphite metallic, the long low shark nose with twin round lamps each side of the upright kidneys, amber corner lamps, deep black bumpers, thin pillars, lattice alloys, a grey-beige leather cabin.
// Everything that is only this car's lives here: the body (one smooth cage with the glass split off), the details, the cabin, the driver's-view dashboard, the wheels and the engine note.

const W = [[-2.5,-2.42,-2.2,-1.7,0,1.25,1.8,2.05,2.2],[.71,.8,.842,.862,.855,.857,.842,.82,.775]],                         // widest half width
  YB = [[-2.5,-2.3,-1.8,1.8,2.05,2.2],[.37,.28,.22,.22,.27,.34]],                                                          // underside
  YW = [[-2.5,0,1.25,2.2],[.63,.64,.64,.6]],                                                                               // the crease along the flank
  YS = [[-2.5,-2.42,-2.2,-1.5,-.5,.64,1.25,1.8,2.12,2.2],[.775,.82,.857,.872,.862,.85,.815,.765,.718,.695]],               // shoulder, below the windows
  YR = [[-2.5,-2.42,-2.0,-1.52,-1.25,-.96,-.62,-.26,.06,.3,.64,1.0,1.5,1.95,2.12,2.2],[.8,.862,.89,.915,1.07,1.232,1.305,1.322,1.29,1.13,.91,.872,.822,.765,.737,.715]],   // centre line
  X7 = [[-2.5,-2.2,-1.52,-1.04,0,.64,1.25,2.2],[.56,.7,.745,.76,.765,.745,.7,.56]],
  Y7 = [[-1.52,-1.04,.64],[.908,.902,.892]],                                                                               // window sill
  X8 = [[-2.5,-2.2,-1.52,-1.25,-.96,-.62,0,.3,.64,1.25,2.2],[.46,.6,.69,.655,.615,.615,.615,.655,.715,.56,.44]],
  Y8 = [[-1.52,-1.25,-.96,-.62,-.26,.06,.3,.64],[.918,1.062,1.19,1.252,1.265,1.236,1.092,.903]];                           // window top
const GL = .07, BK = .045, SB = .64, RB = -1.52;   // glass, black pillar; the screen base and the rear window base
const DOOR = [-.47, .66];
// the overhangs, measured off the side view: shorter beyond the wheel arches than the cage is drawn in
const wz = z => z > 1.65 ? 1.65 + (z - 1.65) * .84 : z < -1.7 ? -1.7 + (z + 1.7) * .85 : z;

export function shapeE24(M, { THREE, FL, lk917, WZ }) {
  const L = (t, z) => lk917(t[0], t[1], z);
  const arch = z => { let y = 0; for (const zw of WZ) { const d = Math.abs(z - zw); if (d < .4) y = Math.max(y, .31 + Math.sqrt(.16 - d * d)); } return y; };
  const ring = z => {
    const w = L(W, z), yb = L(YB, z), yw = L(YW, z), a = arch(z), ia = a > yb + .02, bo = ia ? a : yb + .09, y4 = Math.max(yw, a + .035),
      y6 = Math.max(L(YS, z), y4 + .045), yr = L(YR, z), fr = z >= SB || z <= RB, x6 = w - .082, x7 = Math.min(x6 - .008, L(X7, z)), x8 = Math.min(x7 - .03, L(X8, z)), x9 = x8 - .045,
      top = x => yr - Math.max(.012, yr - y6) * Math.min(1, (x / x6) ** 2) * .9,
      y7 = fr ? top(x7) : L(Y7, z), y8 = fr ? top(x8) : Math.max(y7 + .008, L(Y8, z)), y9 = fr ? top(x9) : y8 + Math.min(.036, (yr - y8) * .5), x10 = x9 * .55, y10 = fr ? top(x10) : y9 + (yr - y9) * .8;
    const lean = z >= 2.17 ? .28 : z >= 2.12 ? .13 : 0;   // the shark nose: the top of the face stands forward of the bottom
    return [[0, yb], [.5, ia ? a : yb], [ia ? w + .018 : w - .05, bo], [ia ? w + .01 : w - .012, Math.max((bo + yw) / 2, a + .018)], [w, y4], [w - .024, (y4 + y6) / 2 + .014], [x6, y6], [x7, y7], [x8, y8], [x9, y9], [x10, y10], [0, yr]]
      .map(([x, y], k) => [x, y, wz(z) - z - Math.max(0, .715 - y) * lean + (Math.abs(z + 1.2) < .001 && k === 7 ? .075 : 0)]);   // the last: the rear quarter window's forward kink at its foot
  };
  const zs = [2.2,2.17,2.12,2.04,1.95,1.8,1.64,1.5,1.35,1.2,1.05,.9,.76,.64,.56,.44,.3,.18,.06,-.08,-.26,-.44,-.52,-.62,-.78,-.96,-1.08,-1.2,-1.32,-1.48,-1.52,-1.66,-1.82,-2,-2.16,-2.3,-2.4,-2.46,-2.5];
  const side = k => k === 7 || k === 14, roof = k => k >= 9 && k <= 12, cab = v => z => z < SB && z > RB ? v : 0;
  [M.geo, M.facGlass] = FL.cage(zs, ring,
    (k, z) => k < 2 || k > 19 ? .05 : side(k) && z < .56 && z > -1.2 ? (z < -.44 && z > -.52 ? BK : GL) : roof(k) && (z < .6 && z > .06 || z < -.96 && z > -1.48) ? GL : 1,
    () => 1,
    [[2, 2], [20, 2], [4, z => arch(z) ? 1 : 2.2], [18, z => arch(z) ? 1 : 2.2], [6, 1.2], [16, 1.2], [7, cab(1.7)], [15, cab(1.7)], [8, cab(1.2)], [14, cab(1.2)], [9, cab(.8)], [13, cab(.8)]],
    [[SB, [7, 8, 9, 10, 11, 12, 13, 14], 1], [.06, [9, 10, 11, 12], .8], [-.96, [9, 10, 11, 12], .8], [RB, [7, 8, 9, 10, 11, 12, 13, 14], 1]], { capS: 2.4, pick: c => c === GL });
  const a = M.geo.attributes.position.array, b = M.facGlass.attributes.position.array, p = new Float32Array(a.length + b.length); p.set(a); p.set(b, a.length);
  M.skin = new THREE.BufferGeometry(); M.skin.setAttribute('position', new THREE.BufferAttribute(p, 3)); M.skin.computeBoundingSphere();
  M.x8 = z => L(X8, z); M.clip = { body: [[2, 1, DOOR[0]], [2, -1, DOOR[1]], [1, 1, .33], [1, -1, .912]], glass: [[2, 1, DOOR[0]], [2, -1, DOOR[1]]] }; M.dc = (x, z) => x < -(L(X8, z) - .014);   // frameless windows: the door is the panel below the sill line and the side glass, nothing of the pillars or the screen
}

// Load-time speed-up (2026-12-20): the details below are pressed onto the skin with a few thousand axis-aligned rays. A plain
// Raycaster tests every triangle of the skin for every ray (about 11 s of a 70 s load). This gives the same nearest hit, through
// the same THREE.Ray.intersectTriangle test, but only against the triangles whose footprint covers the ray: same geometry, faster.
function skinCaster(skin, THREE) {
  const p = skin.attributes.position.array, nt = p.length / 9, grids = [], C = .04, ray = new THREE.Ray(), A = new THREE.Vector3(), B = new THREE.Vector3(), Cc = new THREE.Vector3(), hit = new THREE.Vector3();
  const grid = ax => { if (grids[ax]) return grids[ax]; const u = (ax + 1) % 3, v = (ax + 2) % 3, m = new Map();
    for (let t = 0; t < nt; t++) { const o = t * 9; let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
      for (let k = 0; k < 3; k++) { const a = p[o + k * 3 + u], b = p[o + k * 3 + v]; if (a < u0) u0 = a; if (a > u1) u1 = a; if (b < v0) v0 = b; if (b > v1) v1 = b; }
      for (let i = Math.floor(u0 / C); i <= Math.floor(u1 / C); i++) for (let j = Math.floor(v0 / C); j <= Math.floor(v1 / C); j++) { const k = i * 100003 + j; let l = m.get(k); if (!l) m.set(k, l = []); l.push(t); } }
    return grids[ax] = { u, v, m }; };
  return (o, d) => { d.normalize(); const ax = Math.abs(d.x) > .999 ? 0 : Math.abs(d.y) > .999 ? 1 : Math.abs(d.z) > .999 ? 2 : -1;
    const g = grid(ax < 0 ? 1 : ax), list = ax < 0 ? null : g.m.get(Math.floor(o.getComponent(g.u) / C) * 100003 + Math.floor(o.getComponent(g.v) / C));
    ray.set(o, d); let best = null, bd = Infinity;
    const test = t => { const q = t * 9; A.fromArray(p, q); B.fromArray(p, q + 3); Cc.fromArray(p, q + 6); if (ray.intersectTriangle(A, B, Cc, false, hit)) { const dd = o.distanceTo(hit); if (dd < bd) { bd = dd; best = hit.clone(); } } };
    if (ax < 0) for (let t = 0; t < nt; t++) test(t); else if (list) for (const t of list) test(t);
    return best; };
}

// Details, made once per car model: thin geometry that follows the skin. Whatever sits on the left-hand door is kept apart, so it swings out with the door.
function prep(M, { THREE, FL }) {
  if (M.e24) return M.e24;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), cast = skinCaster(M.skin, THREE);   // nearest hit on the skin, as a double-sided Raycaster would give it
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
  const onDoor = (x, y, z) => z > DOOR[0] && z < DOOR[1] && x < (y > .915 ? -(M.x8(z) - .02) : -.4);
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
    cuts.push(FL.side(sd, .33, DOOR[1], .86, DOOR[1] + .01), FL.side(sd, .33, DOOR[0], .88, DOOR[0]), FL.side(sd, .33, DOOR[1], .33, DOOR[0], 14));
    cuts.push(FL.top(sd * .665, 2.02, sd * .69, .7, 16), FL.top(sd * .62, -1.6, sd * .6, -2.3, 10));
  }
  cuts.push(FL.top(-.665, 2.02, .665, 2.02, 14), FL.top(-.62, -1.6, .62, -1.6, 12), FL.top(-.69, .7, .69, .7, 14));
  cuts.push(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 6.2832; return [3, .74 + Math.sin(a) * .06, -1.78 + Math.cos(a) * .07, -1, 0, 0]; }));
  const seams = FL.seam(M.skin, cuts, .007);
  // the side moulding between the wheels (black with a thin bright insert), the bright sill trim and the fine bright line along the crease
  const strips = [[], []], bright = [[], []];
  for (const sd of [-1, 1]) for (const [z0, z1] of [[.88, DOOR[1]], [DOOR[1], DOOR[0]], [DOOR[0], -.93]]) {
    const k = sd < 0 && z0 === DOOR[1] ? 1 : 0, n = Math.ceil(Math.abs(z1 - z0) * 14);
    strips[k].push(FL.side(sd, .465, z0, .465, z1, n)); bright[k].push(FL.side(sd, .466, z0, .466, z1, n), FL.side(sd, .298, z0, .298, z1, n));
  }
  for (const sd of [-1, 1]) for (const [z0, z1] of [[1.9, DOOR[1]], [DOOR[1], DOOR[0]], [DOOR[0], -2.2]]) bright[sd < 0 && z0 === DOOR[1] ? 1 : 0].push(FL.side(sd, .69, z0, .69, z1, Math.ceil(Math.abs(z1 - z0) * 10)));
  const rubber = strips.map(s => FL.seam(M.skin, s, .032)), trim = bright.map(s => FL.seam(M.skin, s, .008));
  // a panel pressed onto a flank
  const flank = (sd, z0, z1, y0, y1, off, nx = 10, ny = 6) => {
    const P = [], at = (i, j) => { const z = z0 + (z1 - z0) * i / nx, y = y0 + (y1 - y0) * j / ny; return [side(sd, y, z) + sd * off, y, z]; };
    const G = Array.from({ length: nx + 1 }, (_, i) => Array.from({ length: ny + 1 }, (_, j) => at(i, j)));
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = G[i][j], b = G[i + 1][j], c = G[i + 1][j + 1], d = G[i][j + 1]; for (const q of sd > 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) P.push(...q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
  };
  return M.e24 = { top, front, back, side, patch, flank, beads, seams, rubber, trim };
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
  const bright = new THREE.MeshPhysicalMaterial({ color: 0xe6e8e6, metalness: 1, roughness: .15, envMap: env, envMapIntensity: .55, side: THREE.DoubleSide }),
    glass = new THREE.MeshPhysicalMaterial({ color: 0x25363a, metalness: .4, roughness: .02, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: .42, depthWrite: false, envMap: env, envMapIntensity: .85, side: THREE.DoubleSide }),
    skinned = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, polygonOffset: true, ...o }),
    line = skinned({ color: 0x030303, roughness: .8, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    rubber = skinned({ color: 0x0d0e0f, roughness: .55, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    strip = new THREE.MeshPhysicalMaterial({ color: 0xdfe2e0, metalness: 1, roughness: .19, envMap: env, envMapIntensity: .55, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
    black = std({ color: 0x08090a, roughness: .6, side: THREE.DoubleSide }),
    blade = std({ color: 0x141517, roughness: .5, metalness: .15 }),
    lens = new THREE.MeshPhysicalMaterial({ color: 0xd9dcd8, emissive: 0xffe6b0, emissiveIntensity: .22, roughness: .04, metalness: .7, clearcoat: 1, envMap: env, envMapIntensity: .8 }),
    amber = new THREE.MeshPhysicalMaterial({ color: 0xc87a10, emissive: 0xc86a06, emissiveIntensity: .22, roughness: .12, clearcoat: 1, envMap: env, envMapIntensity: .4, side: THREE.DoubleSide }),
    white = new THREE.MeshPhysicalMaterial({ color: 0xcfd2d2, roughness: .12, metalness: .4, clearcoat: 1, envMap: env, envMapIntensity: .5 }),
    red = new THREE.MeshPhysicalMaterial({ color: 0x5c0504, emissive: 0x6e0402, emissiveIntensity: .45, roughness: .12, clearcoat: 1, envMap: env, envMapIntensity: .3, side: THREE.DoubleSide });
  for (const m of [bright, glass, strip, lens, amber, white]) { m.userData.k = m === glass ? 1.25 : m === bright || m === strip ? 1.45 : 1.1; REFL.add(m); }
  can.material = glass; can.castShadow = false; can.renderOrder = 2;
  mesh(T.beads[0], bright); door(mesh(T.beads[1], bright)); mesh(T.seams, line);
  mesh(T.rubber[0], rubber); door(mesh(T.rubber[1], rubber)); mesh(T.trim[0], strip); door(mesh(T.trim[1], strip));

  // ---- the cabin, as photographed: grey-beige leather with ribbed seat panels and headrests, a black dash and wheel (these ride on the glass, so the driver's-view camera loses them with it)
  mesh(M.geo, std({ color: 0x827660, roughness: .95, side: THREE.BackSide }));
  const leather = std({ color: 0x9c8e70, roughness: .55 }), rib = std({ color: 0x7e7158, roughness: .7 }), plastic = std({ color: 0x111113, roughness: .6 }), wheelM = std({ color: 0x161617, roughness: .45 }), jacket = std({ color: 0x3a2a22, roughness: .75 }), shirt = std({ color: 0xcfd3d8, roughness: .85 }), skin = std({ color: 0xc49474, roughness: .7 }), hair = std({ color: 0x2c1f15, roughness: .9 });
  const inn = (g, m, x, y, z) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); can.add(e); return e; };
  const cap = (r, l, m, x, y, z) => inn(new THREE.CapsuleGeometry(r, l, 8, 18), m, x, y, z);
  inn(new THREE.BoxGeometry(1.38, .04, 2.3), std({ color: 0x4a4234, roughness: 1 }), 0, .43, -.35);
  for (const [z, xs, head] of [[-.12, [-.35, .35], true], [-.9, [-.34, .34], false]]) for (const x of xs) {
    cap(.08, .28, leather, x, .59, z + .1).rotation.z = PI / 2;
    for (let k = 0; k < 5; k++) inn(new THREE.BoxGeometry(.25, .012, .016), rib, x, .668, z + .03 + k * .035);
    const b = cap(.11, .24, leather, x, .79, z - .15); b.scale.set(1.22, 1, .55); b.rotation.x = -.22;
    for (const sd of [-1, 1]) { const r = cap(.042, .34, leather, x + sd * .165, .78, z - .13); r.rotation.x = -.22; }
    for (let k = 0; k < 7; k++) { const y = .68 + k * .042; inn(new THREE.BoxGeometry(.22, .009, .012), rib, x, y, z - .085 - (y - .79) * .22).rotation.x = -.22; }
    if (head) { for (const sd of [-1, 1]) inn(new THREE.CylinderGeometry(.006, .006, .08, 8), bright, x + sd * .05, .985, z - .2); const h = cap(.048, .12, leather, x, 1.055, z - .21); h.rotation.z = PI / 2; h.scale.z = .75; }
    else cap(.05, .24, leather, x, .94, z - .2).rotation.z = PI / 2;
  }
  inn(new THREE.BoxGeometry(1.34, .1, .22), plastic, 0, .825, .53); inn(new THREE.BoxGeometry(.34, .06, .1), plastic, -.35, .88, .48); inn(new THREE.BoxGeometry(.2, .1, .9), leather, 0, .56, .12);
  inn(new THREE.BoxGeometry(1.3, .03, .36), leather, 0, .882, -1.38);   // the parcel shelf
  { const wh = new THREE.Group(); wh.position.set(-.35, .865, .34); wh.rotation.x = -.4; can.add(wh); wh.add(new THREE.Mesh(new THREE.TorusGeometry(.17, .019, 12, 40), wheelM));
    for (const a of [0, PI, -PI / 2]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.17, .026, .016), wheelM); s.position.set(Math.cos(a) * .085, Math.sin(a) * .085, 0); s.rotation.z = a; wh.add(s); } wh.add(new THREE.Mesh(new THREE.BoxGeometry(.1, .075, .03), plastic)); }
  { const x = -.35;
    const t = cap(.122, .19, jacket, x, .81, -.14); t.scale.set(1.2, 1, .75); t.rotation.x = -.14;
    cap(.048, .04, shirt, x, .955, -.11); cap(.039, .04, skin, x, 1.015, -.12);
    cap(.072, .042, skin, x, 1.087, -.105).scale.set(.96, 1, 1.02);
    inn(new THREE.SphereGeometry(.083, 22, 14, 0, 6.2832, 0, 1.75), hair, x, 1.103, -.114).rotation.x = -.3;
    inn(new THREE.ConeGeometry(.014, .034, 8), skin, x, 1.078, -.03).rotation.x = PI / 2;
    for (const sd of [-1, 1]) {
      inn(new THREE.SphereGeometry(.016, 8, 6), skin, x + sd * .075, 1.078, -.11).scale.set(.5, 1.2, .9);
      const limb = (a, b, r, m) => { const d = V(...b).sub(V(...a)), e = cap(r, d.length(), m, ...a.map((v, i) => (v + b[i]) / 2)); e.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
      limb([x + sd * .16, .91, -.14], [x + sd * .21, .77, .05], .042, jacket); limb([x + sd * .21, .77, .05], [x + sd * .15, .875, .3], .032, jacket);
      inn(new THREE.SphereGeometry(.032, 12, 10), skin, x + sd * .15, .885, .32);
    } }

  // ---- the face: the black grilles each side with two round lamps in each, the upright chrome kidneys between, big amber lamps wrapping round the corners
  const LEAN = .22, face = (x, y, off) => T.front(x, y) + off, tilt = m => { m.rotation.x = LEAN; return m; };
  mesh(T.patch(-.655, .655, .527, .678, .006, false, 48, 8), black);
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 8; k++) { const y = .537 + k * .019; tube([.15, .28, .42, .54, .65].map(x => [sd * x, y, face(sd * x, y, .009)]), .0021, std({ color: 0x4a4d50, metalness: .7, roughness: .4 }), 14); }
    for (const x of [.545, .365]) {
      const r = .064, y = .603, z = face(sd * x, y, .017);
      tilt(mesh(new THREE.CircleGeometry(r * 1.17, 36), black, sd * x, y, z - .004));
      tilt(mesh(new THREE.TorusGeometry(r, .0075, 10, 40), bright, sd * x, y, z + .01));
      tilt(mesh(new THREE.SphereGeometry(r * .96, 32, 16), lens, sd * x, y, z)).scale.z = .26;
      tilt(mesh(new THREE.TorusGeometry(r * .5, .0016, 6, 32), strip, sd * x, y, z + .021));
    }
    // the amber corner lamp, on the face and carried round onto the wing
    mesh(T.patch(sd < 0 ? -.765 : .66, sd < 0 ? -.66 : .765, .535, .672, .012, false, 10, 6), amber);
    mesh(T.flank(sd, wz(2.13), wz(1.93), .54, .668, .008), amber);
    for (const y of [.682, .525]) tube([.15, .3, .45, .6, .655, .72, .765].map(x => [sd * x, y, face(sd * x, y, .012)]), .0048, bright, 30);
    // the kidney: a tall chrome frame standing proud of the nose, with fine upright bars
    const xm = sd * .071, ym = .589;
    const shape = new THREE.Shape(); shape.moveTo(-.043, -.1); shape.lineTo(.043, -.1); shape.quadraticCurveTo(.058, -.1, .058, -.082); shape.lineTo(.058, .08); shape.quadraticCurveTo(.058, .102, .038, .102); shape.lineTo(-.043, .102); shape.quadraticCurveTo(-.058, .102, -.058, .082); shape.lineTo(-.058, -.082); shape.quadraticCurveTo(-.058, -.1, -.043, -.1);
    const zf = face(xm, ym, .036);
    tilt(mesh(new THREE.ExtrudeGeometry(shape, { depth: .055, bevelEnabled: false }), black, xm, ym, zf - .067));
    const rim = shape.getSpacedPoints(48).map(p => new THREE.Vector3(p.x, p.y, 0));
    tilt(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 96, .0095, 8, true), bright, xm, ym, zf - .01));
    for (let k = -2; k <= 2; k++) tilt(mesh(new THREE.BoxGeometry(.0032, .186, .008), strip, xm + k * .0185, ym, zf - .011));
  }
  { const y = .712, z = T.front(0, y); const b = mesh(new THREE.CircleGeometry(.034, 28), std({ map: roundelTex(canvas), roughness: .3, metalness: .3 }), 0, y + .016, z - .004); b.rotation.x = -.9; }
  // ---- the deep black bumpers: a tall blade from wheel arch to wheel arch round each end, with a bright strip along it
  const bumper = (P, y0, h, end) => {
    const half = P.map(([x, z]) => new THREE.Vector2(x, z)), mir = P.slice(0, -1).reverse().map(([x, z]) => new THREE.Vector2(-x, z)), s = new THREE.Shape(), zin = P[0][1];
    s.moveTo(.77, zin); s.lineTo(half[0].x, zin); s.splineThru([...half.slice(1), ...mir]); s.lineTo(-.77, zin); s.lineTo(-.77, zin + end * .22); s.lineTo(.77, zin + end * .22); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .022, bevelSize: .016, bevelSegments: 4, curveSegments: 40 }); g.rotateX(PI / 2); mesh(g, blade, 0, y0 + h, 0, true);
    const run = (y, r, off, m) => tube([...P, ...P.slice(0, -1).reverse().map(([x, z]) => [-x, z])].map(([x, z]) => [x + Math.sign(x) * off, y, z + end * off * (Math.abs(x) < .8 ? 1 : 0)]), r, m, 120);
    run(y0 + h * .68, .011, .018, bright); run(y0 + h * .1, .006, .018, blade);
  };
  bumper([[.866, 1.66], [.873, 1.82], [.855, 1.95], [.79, 2.055], [.65, 2.115], [.35, 2.145], [0, 2.155]], .35, .13, 1);
  bumper([[.868, -1.73], [.872, -1.95], [.865, -2.16], [.815, -2.3], [.68, -2.385], [.35, -2.42], [0, -2.43]], .34, .14, -1);
  for (const sd of [-1, 1]) {
    box(.012, .042, .1, amber, sd * .892, .405, 1.8);
    box(.012, .05, .085, tailM, sd * .89, .41, -1.86);
    for (let k = 0; k < 3; k++) box(.01, .12, .012, dark, sd * .888, .41, -2.0 - k * .028);
  }
  // under the nose: a dark valance with its intake
  box(1.3, .1, .2, paint, 0, .31, 1.95); box(.8, .05, .02, black, 0, .305, 2.056);
  box(1.35, .12, .16, black, 0, .33, -2.24);
  // ---- the tail: wide lamps (amber outside, red, white inside below), the black recess with the plate between them, twin pipes on the right as photographed
  const tp = (x0, x1, y0, y1, m, off) => mesh(T.patch(x0, x1, y0, y1, off, true, 10, 5), m);
  for (const sd of [-1, 1]) {
    const span = (a, b) => sd < 0 ? [-b, -a] : [a, b];
    tp(...span(.305, .755), .557, .715, black, .006);
    tp(...span(.575, .74), .57, .702, amber, .012);
    tp(...span(.455, .57), .57, .702, red, .012);
    tp(...span(.32, .45), .636, .702, red, .012); tp(...span(.32, .45), .57, .631, white, .012);
    for (const y of [.551, .721]) tube([.3, .45, .6, .7, .758].map(x => [sd * x, y, T.back(sd * x, y) - .012]), .0055, bright, 24);
    tube([.557, .636, .721].map(y => [sd * .758, y, T.back(sd * .758, y) - .012]), .0055, bright, 12);
  }
  tp(-.298, .298, .553, .72, black, .006);
  const plate = std({ map: canvas(256, 96, (g, w, h) => { g.fillStyle = '#121214'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9ccca'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#dde0de'; g.font = '700 44px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M · CS 633', w / 2, h / 2 + 3); }), roughness: .45 });
  { const y = .625, p = mesh(new THREE.PlaneGeometry(.34, .125), plate, 0, y, T.back(0, y) - .018); p.rotation.y = PI;
    const r = mesh(new THREE.CircleGeometry(.042, 28), std({ map: roundelTex(canvas), roughness: .3, metalness: .3 }), 0, .766, T.back(0, .766) - .012); r.rotation.y = PI; mesh(new THREE.TorusGeometry(.043, .004, 8, 32), bright, 0, .766, r.position.z); }
  { const script = std({ map: canvas(256, 48, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#eef0ee'; g.font = 'italic 700 36px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('633 CSi', w / 2, h / 2 + 2); }), transparent: true, roughness: .25, metalness: .6 });
    const y = .765, x = -.52, p = mesh(new THREE.PlaneGeometry(.22, .041), script, x, y, T.back(x, y) - .012); p.rotation.y = PI; }
  for (const x of [-.38, -.49]) { const e = mesh(new THREE.CylinderGeometry(.041, .041, .34, 22, 1, true), bright, x, .262, -2.39, true); e.rotation.x = PI / 2; mesh(new THREE.CircleGeometry(.039, 20), dark, x, .262, -2.545).rotation.y = PI; mesh(new THREE.TorusGeometry(.041, .004, 8, 28), bright, x, .262, -2.56); }
  for (const sd of [-1, 1]) {
    // door handles, the squared chrome-faced mirrors, repeaters
    { const z = -.31, y = .745, x = T.side(sd, y, z) + sd * .008; const h = box(.02, .032, .15, bright, x, y, z), k = box(.012, .012, .11, black, x + sd * .009, y, z); if (sd < 0) { door(h); door(k); } }
    { const z = .47, y = .945, x = T.side(sd, .868, z), st = tube([[x - sd * .01, .868, z], [x + sd * .08, .915, z - .01]], .017, black, 8);
      const rr = (w, h, d) => { const s = new THREE.Shape(), r = .026; s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .012, bevelSize: .008, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return g; };
      const h = mesh(rr(.17, .088, .055), bright, x + sd * .15, y, z - .01, true), gl = mesh(rr(.15, .07, .004), std({ color: 0x1a2226, metalness: .9, roughness: .06, envMap: env }), x + sd * .15, y, z - .056);
      if (sd < 0) { door(st); door(h); door(gl); } }
    { const y = .6, z = 1.72, x = T.side(sd, y, z) + sd * .006; const s = mesh(new THREE.SphereGeometry(.016, 14, 10), amber, x, y, z); s.scale.set(.45, .8, 1.8); }
    // wipers
    tube([[sd * .06, T.top(sd * .06, .62) + .02, .62], [sd * .22, T.top(sd * .22, .52) + .024, .52], [sd * .42, T.top(sd * .42, .47) + .022, .47]], .006, black, 14);
    // the dark wheel wells behind the wheels, and the lip round each arch
    for (const zw of [1.25, -1.3]) { const a = mesh(new THREE.CircleGeometry(.39, 28, 0, PI), dark, sd * .56, .31, zw); a.rotation.y = sd * PI / 2;
      tube(Array.from({ length: 15 }, (_, i) => { const q = .22 + i / 14 * (PI - .44), z = zw + Math.cos(q) * .425, y = .31 + Math.sin(q) * .425; return [T.side(sd, y, z) - sd * .002, y, z]; }), .013, paint, 40); }
  }
  box(1.15, .09, 2.1, dark, 0, .27, -.05);
}

// The wheel, as photographed: a silver alloy with a broad lip and a fine cross-lattice of small slots round a bolted centre with its badge.
export function wheelE24(g, h, { THREE, env, REFL, dark, canvas }) {
  if (!wheelE24.m) {
    const face = canvas(512, 512, (c) => {
      const R = 256, P = (r, a) => [R + Math.cos(a) * r, R + Math.sin(a) * r], quad = pts => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
      c.fillStyle = '#bdbfbc'; c.beginPath(); c.arc(R, R, 256, 0, 7); c.fill();
      c.fillStyle = '#17181a';
      const N = 20, s = 6.2832 / N;
      for (let i = 0; i < N; i++) { const a = i * s;
        quad([P(234, a + s * .14), P(234, a + s * .86), P(204, a + s * .72), P(204, a + s * .28)]);
        quad([P(197, a - s * .2), P(180, a + s * .24), P(160, a + s * .06), P(178, a - s * .36)]); quad([P(197, a + s * .2), P(178, a + s * .36), P(160, a - s * .06), P(180, a - s * .24)]);
        quad([P(153, a + s * .2), P(153, a + s * .8), P(127, a + s * .66), P(127, a + s * .34)]); }
      c.strokeStyle = '#8f918e'; c.lineWidth = 5; for (const r of [122, 246]) { c.beginPath(); c.arc(R, R, r, 0, 7); c.stroke(); }
      for (let i = 0; i < 5; i++) { c.fillStyle = '#3a3c3e'; c.beginPath(); c.arc(...P(86, i * 1.2566), 15, 0, 7); c.fill(); c.fillStyle = '#aeb0ad'; c.beginPath(); c.arc(...P(86, i * 1.2566), 8, 0, 7); c.fill(); }
    });
    wheelE24.m = { face: new THREE.MeshStandardMaterial({ map: face, metalness: .55, roughness: .34, envMap: env, envMapIntensity: .5 }), al: new THREE.MeshStandardMaterial({ color: 0xcfd1cf, metalness: .9, roughness: .26, envMap: env, envMapIntensity: .55 }), lip: new THREE.MeshStandardMaterial({ color: 0xe4e6e3, metalness: 1, roughness: .16, envMap: env, envMapIntensity: .6 }), badge: new THREE.MeshStandardMaterial({ map: roundelTex(canvas), roughness: .3, metalness: .3 }) };
    for (const k of ['face', 'al', 'lip']) REFL.add(wheelE24.m[k]);
  }
  const { face, al, lip, badge } = wheelE24.m;
  const at = (geo, m, y) => { const e = new THREE.Mesh(geo, m); e.position.y = y; g.add(e); return e; };
  at(new THREE.CircleGeometry(.218, 56).rotateX(-Math.PI / 2), face, h - .022);
  at(new THREE.TorusGeometry(.222, .012, 10, 56).rotateX(Math.PI / 2), lip, h - .012);
  at(new THREE.CylinderGeometry(.045, .052, .05, 28), al, h - .018);
  at(new THREE.CircleGeometry(.032, 24).rotateX(-Math.PI / 2), badge, h + .0085);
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
