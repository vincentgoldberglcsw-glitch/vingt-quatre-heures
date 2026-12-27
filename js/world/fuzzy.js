// The Fuzzy Caterpillar (owner 2026-12-27: far fuzzier, a bigger head, he smacks the car forward as it goes by, and he should look like a Japanese kaiju). Our own monster:
// a shaggy dark-green giant with bony plates down his back, stag horns, tusks, a roaring mouth, burning eyes and clawed fists.
import * as THREE from 'three';
const R = (a, b) => a + Math.random() * (b - a), std = o => new THREE.MeshStandardMaterial(Object.assign({roughness: .9}, o));
const M = (g, m, p, s, par) => { const q = new THREE.Mesh(g, m); if (p) q.position.set(...p); if (s) q.scale.set(...s); q.castShadow = true; par.add(q); return q; };
// one bent, tapering hair, dark at the root and pale at the tip
function hairGeo() { const P = [], C = [], I = [], n = 3; for (let j = 0; j <= n; j++) { const u = j / n, w = .0125 * (1 - u * .85), z = u * u * .42; for (const s of [-1, 1]) { P.push(s * w, u, z); const k = .42 + .75 * u; C.push(k, k, k); } }
  for (let j = 0; j < n; j++) { const a = j * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 1, 0); return g; }   // lit like the coat underneath, not like separate cards
const HAIR = hairGeo(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), p = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), s = new THREE.Vector3(), m4 = new THREE.Matrix4(), col = new THREE.Color();
let coat;
/** fur over an ellipsoid: n hairs, length len, colour picked by direction; skip(dir) leaves bare skin */
function fur(par, rx, ry, rz, n, len, tint, skip) { coat = coat || std({vertexColors: true, side: THREE.DoubleSide, roughness: .85}); const im = new THREE.InstancedMesh(HAIR, coat, n); let k = 0;
  for (let t = 0; t < n * 6 && k < n; t++) { v.set(R(-1, 1), R(-1, 1), R(-1, 1)); const l = v.length(); if (l > 1 || l < .1) continue; v.divideScalar(l); if (skip && skip(v)) continue;
    p.set(v.x * rx * .97, v.y * ry * .97, v.z * rz * .97); col.setHSL(...tint(v)); v.x += R(-.38, .38); v.y += R(-.5, .16); v.z += R(-.42, .2); v.normalize(); q.setFromUnitVectors(up, v).multiply(q2.setFromAxisAngle(up, R(0, 6.28)));
    const L = len * R(.6, 1.35); im.setMatrixAt(k, m4.compose(p, q, s.set(L * 1.5 + .3, L, L))); im.setColorAt(k++, col); }
  im.count = k; im.receiveShadow = true; par.add(im); return im; }

// a curved, tapering horn, tusk or claw through the given points
function spike(par, mat, pts, r0) { const cv = new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), n = 22, m = 12, g = new THREE.TubeGeometry(cv, n, r0, m), P = g.attributes.position, c = new THREE.Vector3(); for (let i = 0; i <= n; i++) { const u = i / n, k = Math.pow(1 - u, .75) * (1 + .05 * Math.sin(u * 60)); cv.getPointAt(u, c); for (let j = 0; j <= m; j++) { const a = i * (m + 1) + j; P.setXYZ(a, c.x + (P.getX(a) - c.x) * k, c.y + (P.getY(a) - c.y) * k, c.z + (P.getZ(a) - c.z) * k); } } g.computeVertexNormals(); return M(g, mat, null, null, par); }
// the plates down his back: jagged leaves of bone with an ember edge
let PLATE; const plateGeo = () => { if (PLATE) return PLATE; const sh = new THREE.Shape(); [[-.5, 0], [-.62, .3], [-.36, .42], [-.42, .72], [-.14, .8], [0, 1.25], [.16, .82], [.44, .7], [.36, .42], [.6, .28], [.5, 0]].forEach((a, i) => i ? sh.lineTo(...a) : sh.moveTo(...a)); return PLATE = new THREE.ExtrudeGeometry(sh, {depth: .06, bevelEnabled: true, bevelSize: .06, bevelThickness: .09, bevelSegments: 2}).translate(0, 0, -.03).rotateY(Math.PI / 2); };
let BONE, EMBER;
function plates(o, rx, ry, k) { BONE = BONE || std({color: 0x59616a, roughness: .55, flatShading: true}); EMBER = EMBER || std({color: 0xff8a2a, emissive: 0xff5a10, emissiveIntensity: 1.1, roughness: .5}); const H = rx * 1.05 * k; for (const [x, h, a] of [[0, 1, 0], [-.5, .55, .5], [.5, .55, -.5]]) { const b = new THREE.Group(); b.position.set(x * rx, ry * (x ? .74 : .9), -rx * .1); b.rotation.z = a; b.scale.set(h * H, h * H, h * H * .85); const e = M(plateGeo(), EMBER, [0, .03, 0], [.45, 1.09, 1.1], b); e.castShadow = false; M(plateGeo(), BONE, null, null, b); o.add(b); } }

export function fuzzyCaterpillar() {
  const segs = [], N = 14, sp = .8, skinA = std({color: 0x2f5a1c}), skinB = std({color: 0x24481a}), foot = std({color: 0x3c2a18, roughness: .55}), black = std({color: 0x050505, roughness: .06, metalness: .2}), shine = std({color: 0xffffff, emissive: 0xffffff, roughness: .1}), horn = std({color: 0xcdb88c, roughness: .42}), tooth = std({color: 0xf6eed6, roughness: .25}), gum = std({color: 0x5a1016, roughness: .35}), hide = std({color: 0x4b5a34, roughness: .75}), claw = std({color: 0x1b1713, roughness: .25}), ball = new THREE.SphereGeometry(1, 32, 22);
  for (let k = 0; k < N; k++) { const o = new THREE.Group(), r = k ? .98 * (1 - .42 * Math.max(0, (k - 8) / 6)) : 1.62;
    if (k) { M(ball, k % 2 ? skinA : skinB, null, [r, r * .94, r * .82], o);
      fur(o, r, r * .94, r * .82, 1500, r * .2, () => [R(.24, .29), .6, R(.12, .22)]); fur(o, r, r * .94, r * .82, 1900, r * .5, d => { const band = k % 3 === 0; return d.y < -.35 ? [.13, .45, R(.42, .62)] : d.y > .72 ? [R(.05, .1), .95, R(.38, .55)] : band ? [R(.3, .36), .6, R(.1, .18)] : [R(.22, .28), R(.6, .8), R(.2, .36)]; });
      plates(o, r, r * .94, k < 8 ? 1 : 1 - (k - 7) * .11);
      for (const x of [-1, 1]) { const lg = M(new THREE.CapsuleGeometry(r * .13, r * .3, 4, 12), skinB, [x * r * .55, -r * .8, 0], null, o); lg.rotation.z = x * .25; M(ball, foot, [x * r * .62, -r * 1.02, .05], [r * .17, r * .1, r * .22], o); } }
    else { const face = d => d.z > 0 && (d.x / .66) ** 2 + ((d.y + .2) / .62) ** 2 < 1;
      M(ball, skinA, null, [r, r * .92, r * .9], o); M(ball, hide, [0, -r * .14, r * .16], [r * .8, r * .7, r * .8], o);
      fur(o, r, r * .92, r * .9, 6500, r * .15, () => [R(.24, .29), .6, R(.12, .22)], face); fur(o, r, r * .92, r * .9, 7500, r * .36, d => d.y > .5 ? [R(.05, .1), .95, R(.4, .56)] : [R(.22, .28), R(.6, .8), R(.2, .38)], face);
      { const f = fur(o, r * .8, r * .7, r * .8, 4200, r * .06, () => [R(.18, .24), .4, R(.2, .36)], d => !(d.z > .3) || d.y < -.12 && Math.abs(d.x) < .62); f.position.set(0, -r * .14, r * .16); }
      // the mouth: wide open, dark inside, a ring of teeth, two great tusks from the lower jaw and a tongue
      const mo = new THREE.Group(); mo.position.set(0, -r * .42, r * .78); mo.rotation.x = .18; o.add(mo); M(ball, gum, null, [r * .47, r * .27, r * .2], mo); M(ball, black, [0, 0, r * .07], [r * .4, r * .21, r * .15], mo); M(ball, std({color: 0xb0302c, roughness: .3}), [0, -r * .12, r * .12], [r * .2, r * .06, r * .16], mo);
      { const lip = new THREE.TorusGeometry(1, .13, 12, 48); M(lip, hide, [0, 0, r * .1], [r * .43, r * .245, r * .4], mo); }
      const cone = new THREE.ConeGeometry(1, 1, 14); for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, x = u * r * .33, a = Math.sqrt(1 - (u * .8) ** 2); const big = Math.abs(i - 4) === 2; const t = M(cone, tooth, [x, r * .2 * a - r * (big ? .07 : .045), r * .17 - Math.abs(u) * r * .05], [r * .036, r * (big ? .19 : .11), r * .036], mo); t.rotation.x = Math.PI; }
      for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; M(cone, tooth, [u * r * .28, -r * .2 * Math.sqrt(1 - (u * .8) ** 2) + r * .04, r * .17 - Math.abs(u) * r * .05], [r * .032, r * .09, r * .032], mo); }
      for (const x of [-1, 1]) spike(mo, tooth, [[x * r * .37, -r * .12, r * .12], [x * r * .5, 0, r * .28], [x * r * .5, r * .24, r * .36], [x * r * .42, r * .42, r * .34]], r * .06);
      for (const x of [-1, 1]) M(ball, black, [x * r * .07, -r * .1, r * .945], [r * .028, r * .02, r * .02], o); M(ball, hide, [0, -r * .08, r * .88], [r * .2, r * .1, r * .1], o);
      for (const x of [-1, 1]) { const e = new THREE.Group(); e.position.set(x * r * .36, r * .13, r * .82); e.rotation.y = x * .32; o.add(e);
        M(ball, claw, null, [r * .23, r * .2, r * .11], e); M(ball, std({color: 0xffc02a, emissive: 0xff8a08, emissiveIntensity: .85, roughness: .15}), [0, 0, r * .035], [r * .19, r * .165, r * .105], e); M(ball, black, [-x * r * .02, 0, r * .125], [r * .034, r * .125, r * .035], e); M(ball, shine, [-r * .06, r * .06, r * .132], [r * .022, r * .022, r * .012], e);
        const br = M(ball, hide, [0, r * .13, r * .06], [r * .27, r * .085, r * .15], e); br.rotation.z = x * .42;   // a heavy, angry brow
        fur(br, 1, 1, 1, 260, .5, () => [R(.05, .1), .9, R(.35, .5)], d => d.y < .1);
        for (let i = 0; i < 3; i++) spike(o, horn, [[x * r * (.84 - i * .02), -r * (.1 + i * .22), r * .3], [x * r * (1.12 - i * .04), -r * (.12 + i * .24), r * .22], [x * r * (1.32 - i * .1), -r * (.02 + i * .22), r * .05]], r * .06);
        const h = new THREE.Group(), pts = [[0, 0, 0], [x * .42, .5, .05], [x * .95, .95, .25], [x * 1.12, 1.65, .5], [x * .82, 2.25, .6]]; h.position.set(x * r * .4, r * .66, r * .1); spike(h, horn, pts, .2); spike(h, horn, [[x * .78, .8, .18], [x * 1.4, 1.0, .3], [x * 1.62, 1.45, .4]], .11); o.add(h); o.userData['horn' + (x > 0 ? 1 : 0)] = h; }
      spike(o, horn, [[0, r * .62, r * .62], [0, r * .95, r * .82], [0, r * 1.22, r * .84]], r * .1); plates(o, r, r * .92, 1.05); }
    if (k === 1) { o.userData.arms = [-1, 1].map(x => { const a = new THREE.Group(); a.position.set(x * r * .8, r * .1, .25); const up_ = new THREE.Group(); up_.position.z = .75; a.add(up_); M(ball, skinA, null, [.3, .3, .85], up_); fur(up_, .3, .3, .85, 1300, .3, () => [R(.22, .28), .7, R(.2, .36)]);
        const pw = new THREE.Group(); pw.position.z = 1.75; a.add(pw); M(ball, hide, null, [.52, .56, .5], pw); fur(pw, .52, .56, .5, 1500, .22, d => [R(.05, .1), .9, R(.32, .5)], d => d.z > .55); for (const u of [-1, 0, 1]) { M(ball, hide, [u * .28, .24, .4], [.16, .2, .22], pw); spike(pw, claw, [[u * .3, .3, .52], [u * .34, .34, .8], [u * .34, .12, 1.06]], .1); } a.rotation.set(.7, x * .3, 0); o.add(a); return a; }); }
    segs.push({o, r}); }
  return {segs, sp};
}
