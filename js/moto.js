// The game's motorcycles, after the mid-seventies Ducati 750 Super Sport: cream with sea-green, a half fairing and clear screen, a sea-green tube frame,
// wire wheels, the L-twin with its finned barrels, long chrome silencers, and a rider tucked in behind it all.
// One bike is built once (its parts merged by material) and then copied, so every motorbike on the road shares the same geometry. Nose is +z, wheels sit at z ±.72.

let PROTO = null;

function build({ THREE, mergeGeometries, env, REFL }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
  const std = o => new THREE.MeshStandardMaterial(o);
  const gloss = color => new THREE.MeshPhysicalMaterial({ color, roughness: .26, clearcoat: 1, clearcoatRoughness: .05, envMap: env, envMapIntensity: .4, side: THREE.DoubleSide });
  const M = {
    cream: gloss(0xe3d9ba), green: gloss(0x3f9484), helm: gloss(0xe3d9ba), helmS: gloss(0x3f9484),
    chrome: std({ color: 0xe8eae8, metalness: 1, roughness: .13, envMap: env, envMapIntensity: .6 }),
    alloy: std({ color: 0xaeb0ac, metalness: .85, roughness: .38, envMap: env, envMapIntensity: .4 }),
    black: std({ color: 0x101112, roughness: .6, side: THREE.DoubleSide }), tyre: std({ color: 0x0e0e0f, roughness: .92 }),
    screen: new THREE.MeshPhysicalMaterial({ color: 0xbfd6d8, roughness: .03, metalness: .1, clearcoat: 1, transparent: true, opacity: .26, depthWrite: false, envMap: env, envMapIntensity: .9, side: THREE.DoubleSide }),
    lens: std({ color: 0xf4efda, emissive: 0xffe6b0, emissiveIntensity: .6, roughness: .1, metalness: .3 }),
    red: std({ color: 0x7a0e08, emissive: 0xff2a12, emissiveIntensity: .8, roughness: .3 }),
    jacket: std({ color: 0x26211e, roughness: .62 }), jeans: std({ color: 0x232a36, roughness: .85 }), leather: std({ color: 0x17120f, roughness: .55, side: THREE.DoubleSide }),
    visor: std({ color: 0x0b0f12, roughness: .05, metalness: .7, envMap: env, envMapIntensity: .8 }),
  };
  for (const k of ['cream', 'green', 'helm', 'helmS', 'chrome', 'alloy', 'screen', 'visor']) REFL.add(M[k]);

  const bag = () => new Map();
  const put = (B, key, geo) => { if (geo.index) geo = geo.toNonIndexed(); for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k); if (!B.has(key)) B.set(key, []); B.get(key).push(geo); };
  const group = B => { const g = new THREE.Group(); for (const [key, list] of B) { const m = new THREE.Mesh(mergeGeometries(list, false), M[key]); m.castShadow = key !== 'screen'; m.name = key; if (key === 'screen') m.renderOrder = 2; g.add(m); } return g; };
  const B = bag();
  const at = (key, geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, into = B) => { geo.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz))); put(into, key, geo); };
  // a tapered round bar from a to b
  const bar = (key, a, b, r0, r1 = r0, caps = false, into = B) => {
    const A = V(...a), d = V(...b).sub(A), L = d.length(), geo = new THREE.CylinderGeometry(r1, r0, L, 14, 1, !caps ? false : true);
    geo.applyMatrix4(new THREE.Matrix4().compose(A.clone().addScaledVector(d, .5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))); put(into, key, geo);
    if (caps) { at(key, new THREE.SphereGeometry(r0, 14, 10), ...a, 0, 0, 0, 1, 1, 1, into); at(key, new THREE.SphereGeometry(r1, 14, 10), ...b, 0, 0, 0, 1, 1, 1, into); }
  };
  const tube = (key, pts, r, seg = 28) => put(B, key, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 10));
  // a smooth shell lofted through cross-sections [z, [[x, y] ...]] (right half, mirrored); band(j) names the material of each strip across it
  const loft = (secs, band, nz = 22, nr = 6) => {
    const rows = secs.map(([z, h]) => { const full = [...h.slice(1).reverse().map(([x, y]) => [-x, y]), ...h];   /* from the left-hand lower edge over the top to the right */ return new THREE.CatmullRomCurve3(full.map(([x, y]) => V(x, y, z)), false, 'centripetal'); });
    const n = secs[0][1].length * 2 - 1, NR = (n - 1) * nr, ring = rows.map(c => c.getPoints(NR));
    const along = Array.from({ length: NR + 1 }, (_, j) => new THREE.CatmullRomCurve3(ring.map(r => r[j]), false, 'centripetal').getPoints(nz));
    const idx = [], pos = [];
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= nz; i++) pos.push(along[j][i].x, along[j][i].y, along[j][i].z);
    const out = new Map();
    for (let j = 0; j < NR; j++) { const k = band(secs[0][1].length - 1 - (Math.min(j, NR - 1 - j) + .5) / nr); if (!out.has(k)) out.set(k, []); for (let i = 0; i < nz; i++) { const a = j * (nz + 1) + i, b = a + nz + 1; out.get(k).push(a, a + 1, b, b, a + 1, b + 1); } }
    const whole = new THREE.BufferGeometry(); whole.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    for (const l of out.values()) idx.push(...l); whole.setIndex(idx); whole.computeVertexNormals();
    for (const [key, list] of out) { const g = whole.clone(); g.setIndex(list); put(B, key, g.toNonIndexed()); }
  };

  // ---- the half fairing: a rounded cream nose round the lamp and the top of the engine, a sea-green sweep along each side
  loft([
    [.79, [[.002, .865], [.07, .855], [.115, .81], [.115, .735], [.07, .695]]],
    [.72, [[.002, .935], [.12, .915], [.18, .83], [.175, .69], [.11, .625]]],
    [.58, [[.002, .985], [.16, .955], [.225, .84], [.22, .62], [.15, .5]]],
    [.42, [[.002, .99], [.175, .955], [.245, .83], [.24, .6], [.17, .45]]],
    [.28, [[.11, .955], [.205, .92], [.25, .8], [.235, .62], [.18, .5]]],
  ], j => j >= 1.75 && j < 2.75 ? 'green' : j >= 3.7 ? 'black' : 'cream');
  loft([[.7, [[.002, 1.075], [.055, 1.06], [.095, .99], [.115, .925]]], [.6, [[.002, 1.15], [.08, 1.128], [.13, 1.045], [.15, .96]]], [.5, [[.002, 1.17], [.085, 1.148], [.14, 1.06], [.165, .975]]]], () => 'screen', 10);
  tube('black', [[-.115, .93, .71], [-.07, .945, .735], [0, .952, .74], [.07, .945, .735], [.115, .93, .71]], .007);
  at('lens', new THREE.SphereGeometry(.082, 24, 16), 0, .782, .778, 0, 0, 0, 1, 1, .35);
  at('chrome', new THREE.TorusGeometry(.086, .009, 10, 32), 0, .782, .79);
  // ---- the long tank, the seat and the tail hump
  loft([[.4, [[.002, .975], [.08, .96], [.11, .9], [.095, .82]]], [.24, [[.002, 1.015], [.11, .99], [.15, .9], [.115, .79]]], [.06, [[.002, .985], [.105, .96], [.14, .88], [.105, .78]]], [-.13, [[.002, .875], [.06, .865], [.085, .83], [.075, .77]]]],
    j => j < .55 ? 'green' : j < .75 ? 'chrome' : 'cream');
  at('chrome', new THREE.CylinderGeometry(.04, .042, .016, 24), 0, 1.016, .22, .06);
  loft([[-.11, [[.002, .852], [.06, .848], [.085, .82], [.08, .78]]], [-.3, [[.002, .832], [.085, .825], [.115, .795], [.105, .755]]], [-.53, [[.002, .845], [.085, .838], [.11, .81], [.1, .765]]]], () => 'leather', 10);
  loft([[-.5, [[.002, .93], [.075, .91], [.115, .84], [.105, .755]]], [-.64, [[.002, .945], [.075, .92], [.112, .845], [.095, .755]]], [-.8, [[.002, .895], [.045, .88], [.07, .84], [.06, .785]]], [-.86, [[.002, .845], [.012, .84], [.018, .82], [.014, .805]]]],
    j => j < .5 ? 'green' : 'cream', 14);
  at('red', new THREE.SphereGeometry(.034, 14, 10), 0, .79, -.845, 0, 0, 0, 1.4, .8, .7);
  at('chrome', new THREE.BoxGeometry(.13, .012, .05), 0, .748, -.86);
  at('black', new THREE.BoxGeometry(.14, .1, .008), 0, .69, -.885, -.15);
  // ---- the frame in sea-green tube, the swing arm, the two rear dampers with their bright springs
  for (const s of [-1, 1]) {
    tube('green', [[s * .035, .92, .46], [s * .085, .83, .2], [s * .095, .74, -.1], [s * .09, .75, -.45], [s * .075, .77, -.74]], .017);
    tube('green', [[s * .035, .88, .47], [s * .09, .62, .36], [s * .11, .4, .24], [s * .11, .27, .0], [s * .11, .34, -.2]], .017);
    tube('green', [[s * .095, .74, -.1], [s * .115, .52, -.19], [s * .11, .34, -.2]], .018);
    bar('alloy', [s * .1, .42, -.19], [s * .105, .33, -.72], .026, .02);
    bar('chrome', [s * .13, .36, -.69], [s * .125, .74, -.53], .014);
    for (let k = 0; k < 9; k++) { const u = .3 + k * .068; at('chrome', new THREE.TorusGeometry(.033, .0065, 6, 18), s * (.13 - .005 * u), .36 + .38 * u, -.69 + .16 * u, PI / 2 + .4); }
    // front fork: chrome stanchions into alloy sliders, the clip-on bars with their grips and levers
    bar('chrome', [s * .088, .62, .59], [s * .088, .98, .43], .02);
    bar('alloy', [s * .09, .31, .73], [s * .09, .66, .573], .031, .027);
    bar('black', [s * .1, .95, .445], [s * .285, .925, .385], .014);
    bar('leather', [s * .22, .935, .405], [s * .315, .92, .375], .022);
    tube('chrome', [[s * .2, .945, .43], [s * .26, .94, .445], [s * .31, .93, .43]], .005, 10);
    // footrests and the controls beside them
    bar('alloy', [s * .1, .43, -.2], [s * .23, .42, -.22], .014);
    tube('black', [[s * .08, .93, .46], [s * .09, .8, .56], [s * .08, .62, .64]], .005, 14);
  }
  bar('black', [-.09, .945, .45], [.09, .945, .45], .028);
  for (const x of [-.05, .05]) { at('black', new THREE.CylinderGeometry(.037, .037, .045, 20), x, 1.0, .49, -.9); at('lens', new THREE.CircleGeometry(.031, 20), x, 1.018, .467, -2.47); }
  // front mudguard, in cream, and its stays
  at('cream', new THREE.TorusGeometry(.355, .022, 8, 28, 1.75), 0, .33, .72, 0, -PI / 2, .62, 1, 1, 2.9);
  at('green', new THREE.TorusGeometry(.378, .006, 6, 28, 1.75), 0, .33, .72, 0, -PI / 2, .62, 1, 1, 2.2);
  // ---- the engine: round alloy cases, the front barrel lying forward and the rear one upright, both deeply finned
  at('alloy', new THREE.SphereGeometry(.15, 28, 18), 0, .41, .01, 0, 0, 0, .72, .85, 1.25);
  for (const s of [-1, 1]) {
    at('alloy', new THREE.CylinderGeometry(.112, .122, .045, 32), s * .112, .42, .06, 0, 0, PI / 2);
    at('chrome', new THREE.CylinderGeometry(.06, .075, .018, 28), s * .138, .42, .06, 0, 0, PI / 2);
    at('alloy', new THREE.CylinderGeometry(.075, .082, .04, 28), s * .115, .39, -.11, 0, 0, PI / 2);
    at('black', new THREE.CylinderGeometry(.036, .03, .09, 16), s * .075, .6, -.17, PI / 2 - .2); at('chrome', new THREE.SphereGeometry(.037, 16, 10), s * .075, .591, -.126);
  }
  // the side panels under the seat with their sea-green flash, the black airbox between them, and the bevel-drive cover on each case
  at('black', new THREE.CapsuleGeometry(.072, .13, 8, 18), 0, .66, -.29, PI / 2 - .12);
  for (const s of [-1, 1]) {
    at('cream', new THREE.SphereGeometry(.1, 24, 16), s * .082, .665, -.29, -.1, 0, 0, .22, .85, 1.35);
    at('green', new THREE.BoxGeometry(.006, .03, .2), s * .105, .675, -.29, -.1);
    at('chrome', new THREE.TorusGeometry(.09, .005, 6, 32), s * .136, .42, .06, 0, PI / 2);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; at('chrome', new THREE.SphereGeometry(.0075, 8, 6), s * .137, .42 + Math.sin(a) * .1, .06 + Math.cos(a) * .1); }
  }
  const barrel = (a, b) => { bar('alloy', a, b, .056); const A = V(...a), d = V(...b).sub(A), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), e = new THREE.Euler().setFromQuaternion(q);
    for (let k = 0; k < 9; k++) { const p = A.clone().addScaledVector(d, .08 + k * .088); at('alloy', new THREE.CylinderGeometry(.098 - k * .0012, .098 - k * .0012, .008, 24), p.x, p.y, p.z, e.x, e.y, e.z, 1.05, 1, 1); }
    const p = A.clone().addScaledVector(d, .96); at('alloy', new THREE.CylinderGeometry(.062, .075, .075, 24), p.x, p.y, p.z, e.x, e.y, e.z); };
  barrel([0, .45, .1], [0, .56, .42]); barrel([0, .47, -.01], [0, .77, -.12]);
  bar('chrome', [.075, .43, .1], [.075, .54, .39], .012); bar('chrome', [.07, .45, -.0], [.07, .74, -.11], .012);
  // ---- the exhausts: a chrome header from each head, down under the engine, into a long tapering silencer on each side
  for (const s of [-1, 1]) {
    tube('chrome', s > 0 ? [[.03, .55, .47], [.12, .47, .52], [.16, .32, .4], [.17, .26, .12], [.18, .28, -.2], [.19, .31, -.38]] : [[-.04, .76, -.19], [-.12, .68, -.24], [-.16, .5, -.2], [-.17, .34, -.22], [-.18, .3, -.3], [-.19, .31, -.38]], .027, 44);
    bar('chrome', [s * .19, .31, -.37], [s * .2, .35, -.62], .027, .052);
    bar('chrome', [s * .2, .35, -.62], [s * .215, .43, -1.04], .052, .056);
    at('black', new THREE.CircleGeometry(.036, 18), s * .216, .434, -1.062, PI + .19);
    at('chrome', new THREE.TorusGeometry(.046, .011, 8, 28), s * .215, .431, -1.047, .19);
  }

  // ---- the rider: tucked in, hands on the clip-ons, knees to the tank, a full-face helmet
  const limb = (key, a, b, r0, r1) => bar(key, a, b, r0, r1, true);
  for (const s of [-1, 1]) {
    limb('jeans', [s * .095, .93, -.37], [s * .185, .84, .05], .084, .06);        // thigh
    limb('jeans', [s * .185, .84, .05], [s * .195, .5, -.2], .06, .042);          // shin
    limb('leather', [s * .195, .56, -.157], [s * .2, .47, -.22], .052, .049);     // boot
    limb('leather', [s * .2, .47, -.22], [s * .215, .455, -.1], .046, .035);
    limb('jacket', [s * .16, 1.27, -.005], [s * .265, 1.08, .13], .068, .047);    // upper arm
    limb('jacket', [s * .265, 1.08, .13], [s * .26, .955, .34], .046, .031);      // forearm
    limb('leather', [s * .26, .955, .34], [s * .265, .94, .4], .033, .029);       // glove
  }
  at('jeans', new THREE.SphereGeometry(.11, 22, 16), 0, .945, -.37, 0, 0, 0, 1.3, .85, 1.05);
  limb('jacket', [0, .975, -.34], [0, 1.1, -.22], .122, .125);
  at('jacket', new THREE.CapsuleGeometry(.13, .17, 8, 22), 0, 1.185, -.11, .86, 0, 0, 1.3, 1, .86);
  limb('jacket', [-.11, 1.275, -.015], [.11, 1.275, -.015], .078, .078);
  at('leather', new THREE.CylinderGeometry(.127, .127, .035, 24), 0, .995, -.33, .72, 0, 0, 1.12, 1, .96);
  limb('jacket', [0, 1.3, .02], [0, 1.36, .07], .058, .05);
  at('helm', new THREE.SphereGeometry(.138, 32, 22), 0, 1.412, .108, .12, 0, 0, .96, 1, 1.1);
  at('visor', new THREE.SphereGeometry(.1405, 32, 12, PI / 2 - 1.15, 2.3, 1.28, .5), 0, 1.412, .108, .16, 0, 0, .96, 1, 1.1);
  at('helmS', new THREE.SphereGeometry(.1398, 12, 24, 0, PI * 2, 0, 1.2), 0, 1.412, .108, .12, 0, 0, .22, 1.003, 1.103);
  at('leather', new THREE.TorusGeometry(.082, .014, 8, 28), 0, 1.322, .085, PI / 2 + .25, 0, 0, 1, 1.1, 1);
  const bike = group(B);

  // ---- the wheels: a fat tyre, a polished alloy rim, crossed wire spokes, the hub, and twin discs on the front
  const wheel = front => {
    const W = bag(), tr = front ? .05 : .064;
    const ring = (key, r, t, x = 0, sx = 1, seg = 48) => at(key, new THREE.TorusGeometry(r, t, 12, seg), x, 0, 0, 0, PI / 2, 0, 1, 1, sx, W);
    ring('tyre', .33 - tr, tr, 0, front ? .95 : 1.12);
    ring('chrome', .226, .012, .022); ring('chrome', .226, .012, -.022); ring('alloy', .218, .014);
    at('alloy', new THREE.CylinderGeometry(.045, .045, .15, 20), 0, 0, 0, 0, 0, PI / 2, 1, 1, 1, W);
    at('chrome', new THREE.CylinderGeometry(.016, .016, .21, 12), 0, 0, 0, 0, 0, PI / 2, 1, 1, 1, W);
    for (let i = 0; i < 36; i++) { const s = i % 2 ? 1 : -1, a = i / 36 * PI * 2, b = a + (i % 4 < 2 ? .75 : -.75); bar('chrome', [s * .062, Math.sin(b) * .045, Math.cos(b) * .045], [s * .006, Math.sin(a) * .218, Math.cos(a) * .218], .0027, .0027, false, W); }
    for (const s of front ? [-1, 1] : [1]) {
      const d = new THREE.RingGeometry(.075, .14, 40); at('alloy', d, s * .068, 0, 0, 0, s * PI / 2, 0, 1, 1, 1, W);
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; bar('black', [s * .067, 0, 0], [s * .067, Math.sin(a) * .08, Math.cos(a) * .08], .009, .009, false, W); }
    }
    return group(W);
  };
  return { bike, front: wheel(true), rear: wheel(false), M };
}

// A fresh motorbike for the traffic: g (with g.wh, the two wheels that turn), built as copies of the one prototype. jacket: the rider's jacket colour.
// look (optional): other colours by part - cream/green (the bike's paint and its stripe), helm/helmS (helmet and its stripe), leather (boots, gloves, seat), jeans (legs)
export function makeMoto(ctx, jacket, look) {
  const P = PROTO || (PROTO = build(ctx)), g = new ctx.THREE.Group(), bike = P.bike.clone();
  const coat = P.coats || (P.coats = new Map());
  if (!coat.has(jacket)) coat.set(jacket, new ctx.THREE.MeshStandardMaterial({ color: jacket, roughness: .62 }));
  const paint = (name, col) => { const k = name + ':' + col; if (!coat.has(k)) { const m = P.M[name].clone(); m.color.setHex(col); if (ctx.REFL && m.envMap) ctx.REFL.add(m); coat.set(k, m); } return coat.get(k); };
  for (const m of bike.children) if (m.name === 'jacket') m.material = coat.get(jacket); else if (look && look[m.name] != null) m.material = paint(m.name, look[m.name]);
  g.add(bike); g.wh = [];
  for (const [src, z] of [[P.front, .72], [P.rear, -.72]]) { const w = src.clone(); w.position.set(0, .33, z); w.userData = { r: .33 }; g.add(w); g.wh.push(w); }
  // Traffic instances must keep all solid surfaces in the opaque depth-writing pass.
  // Only the separately named windscreen is allowed to blend.
  g.traverse(o => {
    if (!o.isMesh || o.name === 'screen') return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      if (m.transparent || m.opacity !== 1 || !m.depthWrite || !m.depthTest || (m.transmission || 0) > 0) {
        m.transparent = false; m.opacity = 1; m.depthWrite = true; m.depthTest = true;
        if ('transmission' in m) m.transmission = 0;
        m.needsUpdate = true;
      }
    }
  });
  return g;
}
