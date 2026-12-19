// Tatra T87 (1938): the streamlined, rear-engined, air-cooled V8 saloon from Czechoslovakia. Everything that is only this car's lives here:
// the body (one smooth cage, like the M1's, with the glass split off), the details, the cabin seen through the glass, the wheels and the engine note.

const W = [[-2.54,-2.45,-2.3,-1.95,-1.3,-.5,.4,1.25,1.78,1.95,2.08,2.16,2.2],[.34,.48,.6,.75,.855,.83,.815,.85,.81,.75,.65,.52,.38]],   // widest half width
  YB = [[-2.54,-2.3,-1.8,1.8,2.08,2.2],[.4,.29,.23,.23,.28,.37]],                                                                      // underside
  YW = [[-2.54,-2.2,-1.3,0,1.25,2,2.2],[.49,.53,.6,.56,.6,.54,.49]],                                                                   // height of the widest line
  YF = [[-2.54,-2.3,-1.95,-1.3,-.7,0,.7,1.25,1.75,2,2.08,2.16,2.2],[.53,.63,.77,.87,.8,.76,.78,.875,.84,.78,.73,.66,.57]],             // wing crowns, front and rear
  YV = [[-2.54,-2.3,-1.95,-1.3,-.9,-.4,.86,1.25,1.75,2,2.08,2.16,2.2],[.545,.66,.79,.835,.85,.86,.86,.815,.785,.74,.705,.655,.585]],   // the valley inside the wings / the shoulder under the windows
  YR = [[-2.54,-2.3,-1.95,-1.6,-1.15,-.66,-.2,.2,.4,.86,1.25,1.75,2,2.08,2.16,2.2],[.57,.75,.98,1.17,1.34,1.45,1.495,1.475,1.43,.995,.955,.89,.82,.77,.71,.63]],   // centre line: nose, bonnet, screen, roof, the long fastback
  X7 = [[-2.54,-2.3,-1.95,-1.3,-.66,.2,.56,.86,1.25,2,2.2],[.12,.31,.47,.62,.72,.735,.72,.69,.5,.35,.22]],
  Y7 = [[-2.54,-2.3,-1.95,-1.3,-.66,.56,.86],[.55,.69,.85,.94,.985,.99,.935]],                                                          // window sill line
  X8 = [[-2.54,-2.3,-1.95,-1.3,-.66,0,.4,.86,1.25,2.2],[.08,.2,.31,.45,.6,.635,.62,.6,.36,.15]],
  Y8 = [[-2.54,-2.3,-1.95,-1.3,-.66,0,.4,.86],[.56,.73,.94,1.18,1.345,1.375,1.325,.965]];                                               // window top / roof edge
const GL = .07, LV = .045, SB = .86;   // glass, louvre bed; SB: the base of the windscreen

export function shapeT87(M, { THREE, FL, lk917, WZ }) {
  const L = (t, z) => lk917(t[0], t[1], z);
  const arch = z => { const d = Math.abs(z - WZ[0]); if (d < .4) return .31 + Math.sqrt(.4 * .4 - d * d); const e = Math.abs(z - WZ[1]); return e < .42 ? .34 + .07 * Math.sqrt(1 - (e / .42) ** 2) : 0; };   // round front arches; the rear wheels sit under spats
  const ring = z => {
    const w = L(W, z), yb = L(YB, z), yw = L(YW, z), a = arch(z), ia = a > yb + .02, bo = ia ? a : yb + .11, y4 = Math.max(yw, a + .035),
      y6 = L(YV, z), y5 = Math.max(L(YF, z), y4 + .03), yr = L(YR, z), fr = z >= SB, x5 = w - Math.min(.085, w * .2), x6 = w - Math.min(.17, w * .34),
      x7 = Math.min(x6 - .012, L(X7, z)), x8 = Math.min(x7 - .03, L(X8, z)), y7 = fr ? y6 + (yr - y6) * .42 : L(Y7, z), y8 = fr ? y6 + (yr - y6) * .76 : L(Y8, z);
    return [[0, yb], [.5, ia ? a : yb], [ia ? w + .012 : w - .06, bo], [w - .012, Math.max((bo + yw) / 2, a + .018)], [w, y4], [x5, y5], [x6, y6], [x7, y7], [x8, y8],
      [x8 * .52, fr ? y6 + (yr - y6) * .93 : y8 + (yr - y8) * .78], [0, yr]];
  };
  const zs = [2.2,2.16,2.08,1.98,1.84,1.65,1.52,1.38,1.25,1.12,.98,.9,.86,.76,.64,.56,.48,.4,.28,.12,-.02,-.12,-.28,-.46,-.66,-.78,-.92,-1.05,-1.15,-1.3,-1.45,-1.6,-1.75,-1.95,-2.12,-2.3,-2.45,-2.54];
  [M.geo, M.facGlass] = FL.cage(zs, ring,
    (k, z) => k < 2 || k > 17 ? .05 : (k === 7 || k === 12) && z < .56 && z > -.66 && !(z < -.02 && z > -.12) ? GL : k >= 8 && k <= 11 && z > .4 && z < SB ? GL : k >= 8 && k <= 11 && z < -1.15 && z > -1.95 ? LV : 1,
    () => 1,
    [[2, 2], [18, 2], [6, .6], [14, .6], [7, z => z < SB && z > -1 ? 1.4 : 0], [13, z => z < SB && z > -1 ? 1.4 : 0], [8, z => z < SB && z > -.8 ? 1 : 0], [12, z => z < SB && z > -.8 ? 1 : 0]],
    [[SB, [7, 8, 9, 10, 11, 12], 1], [.4, [8, 9, 10, 11], 1.2]], { capS: 1.6, pick: c => c === GL });
  // the whole skin (paint and glass together), to lay the details on it
  const a = M.geo.attributes.position.array, b = M.facGlass.attributes.position.array, p = new Float32Array(a.length + b.length); p.set(a); p.set(b, a.length);
  M.skin = new THREE.BufferGeometry(); M.skin.setAttribute('position', new THREE.BufferAttribute(p, 3)); M.skin.computeBoundingSphere();
  M.x8 = z => L(X8, z);
}

// Details, made once per car model: thin geometry that follows the skin.
function prep(M, { THREE, FL }) {
  if (M.t87) return M.t87;
  const mesh = new THREE.Mesh(M.skin, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const cast = (o, d) => { rc.set(o, d.normalize()); const h = rc.intersectObject(mesh, false)[0]; return h ? h.point : null; };
  const top = (x, z) => { const h = cast(V(x, 3, z), V(0, -1, 0)); return h ? h.y : .6; },
    front = (x, y) => { const h = cast(V(x, y, 4), V(0, 0, -1)); return h ? h.z : 2.1; },
    back = (x, y) => { const h = cast(V(x, y, -5), V(0, 0, 1)); return h ? h.z : -2.4; },
    side = (sd, y, z) => { const h = cast(V(sd * 3, y, z), V(-sd, 0, 0)); return h ? h.x : sd * .8; };
  // chrome surrounds: every outside edge of the glass gets a thin bright bead
  const g = M.facGlass.attributes.position.array, n = M.facGlass.attributes.normal.array, E = new Map(), key = i => `${Math.round(g[i] * 2000)},${Math.round(g[i + 1] * 2000)},${Math.round(g[i + 2] * 2000)}`;
  for (let t = 0; t < g.length; t += 9) for (let j = 0; j < 3; j++) { const i = t + j * 3, k = t + ((j + 1) % 3) * 3, A = key(i), B = key(k), K = A < B ? A + '|' + B : B + '|' + A; const e = E.get(K); if (e) e.n++; else E.set(K, { i, k, n: 1 }); }
  const P = [], R = .0085;
  for (const e of E.values()) { if (e.n > 1) continue; const A = V(g[e.i] + n[e.i] * .004, g[e.i + 1] + n[e.i + 1] * .004, g[e.i + 2] + n[e.i + 2] * .004), B = V(g[e.k] + n[e.k] * .004, g[e.k + 1] + n[e.k + 1] * .004, g[e.k + 2] + n[e.k + 2] * .004),
      d = B.clone().sub(A).normalize(), u = V(n[e.i], n[e.i + 1], n[e.i + 2]), v = d.clone().cross(u).normalize(); A.addScaledVector(d, -R * .6); B.addScaledVector(d, R * .6);
    const c = [0, 1, 2, 3, 4].map(q => { const a = q / 5 * 6.2832; return u.clone().multiplyScalar(Math.cos(a) * R).addScaledVector(v, Math.sin(a) * R); });
    for (let q = 0; q < 5; q++) { const o0 = c[q], o1 = c[(q + 1) % 5]; for (const [pt, o] of [[A, o0], [A, o1], [B, o0], [B, o0], [A, o1], [B, o1]]) P.push(pt.x + o.x, pt.y + o.y, pt.z + o.z); } }
  const bead = new THREE.BufferGeometry(); bead.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bead.computeVertexNormals();
  const topLine = (x0, z0, x1, z1, k = 10) => FL.top(x0, z0, x1, z1, k);
  // shut lines: two doors a side, the front lid, the engine lid, and the outline of the rear spats
  const cuts = [];
  for (const sd of [-1, 1]) {
    cuts.push(FL.side(sd, .34, .66, .94, .6), FL.side(sd, .34, -.07, .97, -.07), FL.side(sd, .72, -.8, .97, -.74), FL.side(sd, .34, -.74, .72, -.8, 5), FL.side(sd, .34, .66, .34, -.74, 14));
    cuts.push(Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI; return [sd * 3, .39 + Math.sin(a) * .32, -1.3 + Math.cos(a) * .445, -sd, 0, 0]; }));
    cuts.push(topLine(sd * .4, 1.9, sd * .46, .94), topLine(sd * .5, -1.05, sd * .22, -2.18));
  }
  cuts.push(topLine(-.4, 1.9, .4, 1.9, 8), topLine(-.5, -1.05, .5, -1.05, 10), topLine(-.22, -2.18, .22, -2.18, 6));
  const seams = FL.seam(M.skin, cuts, .008);
  // bright work: the two screen pillars (the screen is in three panes), the waist strip, the sill strip, the bonnet's centre bar
  const bright = [topLine(.31, .87, .325, .41), topLine(-.31, .87, -.325, .41), topLine(0, 2.05, 0, .93, 14)];
  for (const sd of [-1, 1]) bright.push(FL.side(sd, .665, 1.7, .665, .8, 12), FL.side(sd, .665, .78, .665, -.82, 20), FL.side(sd, .335, .8, .335, -.82, 14));
  const trim = FL.seam(M.skin, bright, .018);
  // the louvres over the engine, in body colour, each following the curve of the fastback
  const louvres = [];
  for (let k = 0; k < 8; k++) { const z = -1.2 - k * .1; for (const sd of [-1, 1]) { const w = M.x8(z) - .035; louvres.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map(i => { const x = sd * (.035 + (w - .035) * i / 4); return V(x, top(x, z) + .014, z); })), 18, .016, 10)); } }
  // the dorsal fin down the engine cover
  const fz = [-.72, -.95, -1.2, -1.45, -1.7, -1.95, -2.2, -2.38], fh = [.0, .07, .14, .2, .24, .25, .22, .13], sh = new THREE.Shape(), ys = fz.map(z => top(0, z));
  sh.moveTo(fz[0], ys[0]); const crest = fz.map((z, i) => new THREE.Vector2(z - (i === 7 ? .04 : 0), ys[i] + fh[i])); sh.splineThru(crest.slice(1)); for (let i = 7; i >= 0; i--) sh.lineTo(fz[i], ys[i] - .035); sh.closePath();
  const fin = new THREE.ExtrudeGeometry(sh, { depth: .026, bevelEnabled: true, bevelThickness: .01, bevelSize: .008, bevelSegments: 5, curveSegments: 32 }); fin.translate(0, 0, -.013); fin.rotateY(-Math.PI / 2);
  const finEdge = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crest.map(c => V(0, c.y + .006, c.x))), 64, .009, 12);
  return M.t87 = { top, front, back, side, bead, seams, trim, louvres, fin, finEdge };
}

export function dressT87(M, o, { THREE, FL, car, add, body, can, paint, chrome, dark, tailM, std, canvas, env, REFL, zR }) {
  const T = prep(M, { THREE, FL }), V = (x, y, z) => new THREE.Vector3(x, y, z), sh = m => { m.userData.sh = 1; return m; }, PI = Math.PI;
  const mesh = (g, m, x = 0, y = 0, z = 0, s = false) => sh(add(new THREE.Mesh(g, m), x, y, z, s));
  const tube = (pts, r, m, seg = 0) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), seg || pts.length * 8, r, 8), m, 0, 0, 0, true);
  const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  body.userData.sh = can.userData.sh = 1;
  // brightwork that picks up the studio reflections, and thin glass you can see the cabin through
  const bright = new THREE.MeshPhysicalMaterial({ color: 0xe6e8e6, metalness: 1, roughness: .15, envMap: env, envMapIntensity: .55, side: THREE.DoubleSide }),
    glass = new THREE.MeshPhysicalMaterial({ color: 0x1c2b31, metalness: .35, roughness: .03, clearcoat: 1, clearcoatRoughness: .05, transparent: true, opacity: .46, depthWrite: false, envMap: env, envMapIntensity: .75, side: THREE.DoubleSide }),
    line = std({ color: 0x050505, roughness: .8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    strip = new THREE.MeshPhysicalMaterial({ color: 0xdfe2e0, metalness: 1, roughness: .19, envMap: env, envMapIntensity: .55, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    lens = new THREE.MeshPhysicalMaterial({ color: 0xf6f1de, emissive: 0xffe6b0, emissiveIntensity: .55, roughness: .05, metalness: .3, clearcoat: 1, envMap: env });
  for (const m of [bright, glass, strip, lens]) { m.userData.k = m === glass ? 1.25 : m === lens ? 1.1 : 1.45; REFL.add(m); }
  can.material = glass; can.castShadow = false; can.renderOrder = 2;
  mesh(T.bead, bright); mesh(T.seams, line); mesh(T.trim, strip);
  for (const g of T.louvres) mesh(g, paint, 0, 0, 0, true);
  mesh(T.fin, paint, 0, 0, 0, true); mesh(T.finEdge, bright);

  // ---- the cabin: headlining and door cards seen from inside, then seats, dash, wheel and driver (these ride on the glass, so the driver's-view camera loses them with it)
  mesh(M.geo, std({ color: 0x3a2c20, roughness: .95, side: THREE.BackSide }));
  const leather = std({ color: 0x7a4a2a, roughness: .6 }), walnut = std({ color: 0x4a2814, roughness: .35 }), ivory = std({ color: 0xe6dcc0, roughness: .35 }), suit = std({ color: 0x2c2a28, roughness: .9 }), skin = std({ color: 0xc99a7a, roughness: .75 });
  const inn = (g, m, x, y, z) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); can.add(e); return e; };
  const cap = (r, l, m, x, y, z, sy = 1) => { const e = inn(new THREE.CapsuleGeometry(r, l, 6, 14), m, x, y, z); e.rotation.z = PI / 2; e.scale.x = sy; return e; };
  inn(new THREE.BoxGeometry(1.36, .04, 1.9), std({ color: 0x241c16, roughness: 1 }), 0, .44, -.1);
  for (const [z, w] of [[-.08, .52], [-.72, 1.0]]) {
    for (const x of w > .8 ? [0] : [-.33, .33]) { cap(.09, w, leather, x, .64, z + .1, 1); const back = cap(.1, w, leather, x, .86, z - .12, 1.7); back.rotation.x = -.18; for (let k = -2; k <= 2; k++) inn(new THREE.BoxGeometry(.012, .3, .012), walnut, x + k * w / 5.5, .86, z - .022).rotation.x = -.18; }
  }
  inn(new THREE.BoxGeometry(1.3, .12, .14), walnut, 0, .9, .68); inn(new THREE.BoxGeometry(1.3, .015, .15), bright, 0, .962, .68);
  for (const x of [-.34, -.2, .02]) { const d = inn(new THREE.CircleGeometry(.048, 20), ivory, x, .9, .608); d.rotation.y = PI; const r = inn(new THREE.TorusGeometry(.05, .007, 8, 24), bright, x, .9, .607); r.rotation.y = PI; }
  { const wh = new THREE.Group(); wh.position.set(-.3, .94, .44); wh.rotation.x = -.45; can.add(wh); wh.add(new THREE.Mesh(new THREE.TorusGeometry(.17, .016, 10, 36), ivory));
    for (const a of [0, PI]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.17, .018, .012), bright); s.position.set(Math.cos(a) * .085, 0, 0); wh.add(s); } wh.add(new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), ivory)); }
  { const t = inn(new THREE.CapsuleGeometry(.14, .22, 6, 14), suit, -.31, .88, .02); t.scale.z = .75; t.rotation.x = -.08;
    inn(new THREE.SphereGeometry(.095, 20, 14), skin, -.31, 1.17, .07).scale.set(.92, 1.12, 1);
    const hat = inn(new THREE.SphereGeometry(.108, 20, 10, 0, 6.2832, 0, 1.45), std({ color: 0x4a3a28, roughness: .9 }), -.31, 1.2, .06); hat.scale.set(1, .85, 1.08);
    inn(new THREE.BoxGeometry(.13, .012, .07), suit, -.31, 1.205, .17).rotation.x = .2;
    for (const sd of [-1, 1]) { const a = inn(new THREE.CapsuleGeometry(.038, .34, 4, 8), suit, -.31 + sd * .165, .94, .22); a.rotation.x = 1.22; a.rotation.z = -sd * .06; inn(new THREE.SphereGeometry(.035, 10, 8), skin, -.31 + sd * .15, 1.0, .41); } }

  // Small dashboard switchgear and leather piping on the front seat cushions.
  for(let i=0;i<4;i++){const k=inn(new THREE.CylinderGeometry(.011,.011,.018,12),bright,.16+i*.075,.88,.60);k.rotation.x=PI/2;}
  for(const x of [-.33,.33])for(const sd of [-1,1]){const p=inn(new THREE.CylinderGeometry(.005,.005,.16,8),leather,x+sd*.22,.715,.02);p.rotation.x=PI/2;}

  // ---- the face: three big round lamps across the nose, the badge, the lower air slots
  for (const [x, r] of [[-.5, .105], [0, .115], [.5, .105]]) {
    const y = x ? .665 : .65, z = T.front(x, y), pod = mesh(new THREE.CylinderGeometry(r * 1.08, r * .95, .14, 32), paint, x, y, z - .045, true); pod.rotation.x = PI / 2;
    mesh(new THREE.TorusGeometry(r, .014, 12, 40), bright, x, y, z + .03); mesh(new THREE.SphereGeometry(r * .98, 28, 18), lens, x, y, z + .015).scale.z = .34;
    mesh(new THREE.TorusGeometry(r * .6, .002, 6, 32), strip, x, y, z + .05);
  }
  const badge = std({ map: canvas(128, 128, g => { g.fillStyle = '#9c1a16'; g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.strokeStyle = '#e8e4d8'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 55, 0, 7); g.stroke(); g.fillStyle = '#f2eee0'; g.font = '900 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TATRA', 64, 66, 100); }), roughness: .3, metalness: .3 });
  { const y = .805, z = T.front(0, y); mesh(new THREE.CircleGeometry(.055, 28), badge, 0, y, z + .016).rotation.x = -.5; mesh(new THREE.TorusGeometry(.057, .007, 8, 28), bright, 0, y, z + .017).rotation.x = -.5; }
  for (let k = 0; k < 4; k++) { const y = .49 - k * .03, w = .24 - k * .015; tube([-1, -.5, 0, .5, 1].map(u => [u * w, y, T.front(u * w, y) + .008]), .006, bright); }
  // bumpers with overriders, front and rear
  tube([[-.84, .38, 1.84], [-.68, .38, 2.13], [-.36, .38, 2.27], [0, .38, 2.3], [.36, .38, 2.27], [.68, .38, 2.13], [.84, .38, 1.84]], .034, bright, 60);
  tube([[-.66, .43, -2.24], [-.45, .43, -2.5], [-.2, .43, -2.6], [0, .43, -2.62], [.2, .43, -2.6], [.45, .43, -2.5], [.66, .43, -2.24]], .032, bright, 50);
  for (const sd of [-1, 1]) {
    for (const [x, z] of [[.34, 2.29], [.3, -2.6]]) { mesh(new THREE.CapsuleGeometry(.025, .13, 4, 12), bright, sd * x, .41, z, true); box(.035, .035, .2, dark, sd * x, .36, z - Math.sign(z) * .1); }
    // door handles, hinges' bright caps, the mirrors, the scoops that feed the engine, side lamps on the wings
    for (const z of [.02, -.2]) box(.022, .022, .13, bright, T.side(sd, .84, z) + sd * .012, .84, z);
    { const x = T.side(sd, .93, .74); tube([[x, .93, .74], [x + sd * .08, .99, .72]], .01, bright); const h = mesh(new THREE.SphereGeometry(.055, 18, 12), bright, x + sd * .09, 1.01, .72, true); h.scale.set(1, .85, .55); }
    { const z = -.86, y = 1.1, x = T.side(sd, y, z) - sd * .015, pts = [[.001, -.42], [.018, -.34], [.045, -.2], [.066, -.04], [.074, .06]].map(p => new THREE.Vector2(p[0], p[1]));
      const sc = mesh(new THREE.LatheGeometry(pts, 24).rotateX(PI / 2), paint, x, y, z, true); sc.scale.set(.85, 1.35, 1); sc.rotation.y = sd * .16;
      const m = new THREE.Mesh(new THREE.CircleGeometry(.068, 24), dark); m.position.z = .058; sc.add(m); const r = new THREE.Mesh(new THREE.TorusGeometry(.073, .006, 8, 28), bright); r.position.z = .061; sc.add(r); for (const yy of [-.025, .005, .035]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.12, .006, .006), bright); s.position.set(0, yy, .062); sc.add(s); } }
    { const z = 1.75, x = sd * .66, y = T.top(x, z); const s = mesh(new THREE.SphereGeometry(.03, 14, 10), bright, x, y + .008, z); s.scale.set(.8, .8, 2.2); }
    { const y = .66, x = sd * .43, z = T.back(x, y); const s = mesh(new THREE.SphereGeometry(.045, 18, 12), tailM, x, y, z - .006); s.scale.set(.8, 1.35, .6); const r = mesh(new THREE.TorusGeometry(.046, .007, 8, 28), bright, x, y, z - .022); r.scale.set(.82, 1.36, 1); }
    { const e = mesh(new THREE.CylinderGeometry(.046, .046, .3, 18, 1, true), bright, sd * .2, .305, zR + .15, true); e.rotation.x = PI / 2; mesh(new THREE.CircleGeometry(.044, 18), dark, sd * .2, .305, zR + .015).rotation.y = PI; }
    // two wipers
    tube([[sd * .05, T.top(sd * .05, .84) + .02, .84], [sd * .2, T.top(sd * .2, .76) + .026, .76], [sd * .33, T.top(sd * .33, .7) + .024, .7]], .006, dark);
  }
  const plate = std({ map: canvas(256, 72, (g, w, h) => { g.fillStyle = '#141414'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8d4c8'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#ece8dc'; g.font = '700 42px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P · 87 038', w / 2, h / 2 + 3); }), roughness: .5 });
  { const y = .56, z = T.back(0, y); const p = mesh(new THREE.PlaneGeometry(.46, .13), plate, 0, y, z - .03); p.rotation.y = PI; box(.5, .02, .04, bright, 0, .64, z - .02); }
  // the underside: engine bay shadow and the finned sump hanging below the tail
  box(1.1, .1, 2.2, dark, 0, .26, -.05); box(.62, .1, .4, dark, 0, .25, -1.92); for (let k = 0; k < 6; k++) box(.64, .008, .36, std({ color: 0x5a5c5a, metalness: .8, roughness: .45 }), 0, .205 + k * .018, -1.92);
}

// The wheel: a painted steel disc with a ring of cooling slots, a bright trim ring and the big domed hubcap with its red centre.
export function wheelT87(g, h, rimMat, { THREE, chrome, dark }) {
  const at = (geo, m, y) => { const e = new THREE.Mesh(geo, m); e.position.y = y; g.add(e); return e; };
  at(new THREE.CylinderGeometry(.2, .2, .02, 40), rimMat, h - .07);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, s = at(new THREE.CylinderGeometry(.017, .017, .024, 10), dark, h - .064); s.position.x = Math.sin(a) * .162; s.position.z = Math.cos(a) * .162; s.scale.x = 1.5; s.rotation.y = a; }
  at(new THREE.TorusGeometry(.2, .011, 8, 44).rotateX(Math.PI / 2), chrome, h - .045);
  at(new THREE.TorusGeometry(.128, .009, 8, 40).rotateX(Math.PI / 2), chrome, h - .05);
  at(new THREE.SphereGeometry(.12, 32, 10, 0, 6.2832, 0, 1.2).scale(1, .62, 1), chrome, h - .075);
  at(new THREE.CylinderGeometry(.027, .03, .012, 20), new THREE.MeshStandardMaterial({ color: 0x8e1612, roughness: .3, metalness: .3 }), h + .0);
}

// The engine note, on top of the game's four oscillators (which game.js tunes down for this car): a deep V8 beat that lopes at idle, and the roar of the big cooling fans.
export function soundT87(AC, dest, noise) {
  const out = AC.createGain(); out.gain.value = 0; out.connect(dest);
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.Q.value = 3;
  const drive = AC.createWaveShaper(), c = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 255.5 - 1; c[i] = Math.tanh(2.6 * x); } drive.curve = c;
  const beat = AC.createGain(); beat.gain.value = .75; drive.connect(lp); lp.connect(beat); beat.connect(out);
  const osc = [['sawtooth', .25, .5], ['square', .5, .3], ['sawtooth', .503, .35], ['sine', .25, .8]].map(([type, m, v]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; g.gain.value = v; o.connect(g); g.connect(drive); o.start(); return [o, m]; });
  const lfo = AC.createOscillator(), depth = AC.createGain(); lfo.type = 'triangle'; depth.gain.value = .25; lfo.connect(depth); depth.connect(beat.gain); lfo.start();
  const air = AC.createBufferSource(), bp = AC.createBiquadFilter(), ag = AC.createGain(); air.buffer = noise; air.loop = true; bp.type = 'bandpass'; bp.Q.value = 1.4; ag.gain.value = 0; air.connect(bp); bp.connect(ag); ag.connect(out); air.start();
  return (on, rpm, thr) => {
    const t = AC.currentTime, f = rpm / 60 * 4;   // a V8 fires four times a turn
    for (const [o, m] of osc) o.frequency.setTargetAtTime(Math.max(18, f * m), t, .035);
    lfo.frequency.setTargetAtTime(Math.max(4, rpm / 120), t, .05); depth.gain.setTargetAtTime(.34 - .26 * Math.min(1, rpm / 6000), t, .1);
    lp.frequency.setTargetAtTime(150 + rpm * .05 + thr * 520, t, .05);
    bp.frequency.setTargetAtTime(520 + rpm * .2, t, .08); ag.gain.setTargetAtTime(.04 + .2 * (rpm / 8200) ** 2, t, .1);
    out.gain.setTargetAtTime(on ? .17 + thr * .2 : 0, t, .07);
  };
}
