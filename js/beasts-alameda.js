// Coconut crabs (Marina Blvd) and mule deer (Marin), modelled after the owner's photos (2026-12-14).
// Every part is a smooth lofted tube painted per vertex, and each moving part is merged into one mesh, so a herd stays cheap to draw.

const rnd = (a, b) => a + Math.random() * (b - a);
const noise = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };


function surfaceDetail(mat, type) {
  const fur = type === 'fur';
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 vAnimalLocal;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAnimalLocal=position;');
    shader.fragmentShader = 'varying vec3 vAnimalLocal;\n' + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 pAnimal=vAnimalLocal*${fur?'vec3(150.,55.,150.)':'vec3(64.,48.,64.)'};
      float fleck=sin(pAnimal.x+sin(pAnimal.z*.71)*2.)*sin(pAnimal.y+sin(pAnimal.x*.37)*1.8);
      float mottling=sin(vAnimalLocal.x*23.+vAnimalLocal.z*17.)*sin(vAnimalLocal.y*19.-vAnimalLocal.z*8.);
      diffuseColor.rgb*=clamp(1.+fleck*${fur?'.10':'.12'}+mottling*.07,.77,1.22);`);
  };
  mat.customProgramCacheKey=()=> 'alameda-01-animal-'+type;
  return mat;
}

function kit(THREE, mergeGeometries) {
  const X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1), C = new THREE.Color();
  // loft(rings, paint, n): rings are [x,y,z,rx,ry] along a path; paint(x,y,z,up) returns a hex colour. up is how far the surface faces the sky (-1..1).
  function loft(rings0, paint, n = 12, sub = 3) {
    const rings = [rings0[0]];   // extra rings in between, so the painted speckles stay fine
    for (let i = 1; i < rings0.length; i++) for (let q = 1; q <= sub; q++) rings.push(rings0[i].map((v, j) => rings0[i - 1][j] + (v - rings0[i - 1][j]) * q / sub));
    const all = [], P = rings.map(r => new THREE.Vector3(r[0], r[1], r[2])), t = new THREE.Vector3(), s = new THREE.Vector3(), u = new THREE.Vector3();
    const first = rings[0], last = rings[rings.length - 1], R = [[...first.slice(0, 3), .001, .001], ...rings, [...last.slice(0, 3), .001, .001]], Q = [P[0], ...P, P[P.length - 1]];
    const pos = [], idx = [];
    for (let i = 0; i < R.length; i++) {
      t.copy(Q[Math.min(i + 1, R.length - 1)]).sub(Q[Math.max(i - 1, 0)]); if (t.lengthSq() < 1e-8) t.copy(P[P.length - 1]).sub(P[0]); t.normalize();
      s.copy(Math.abs(t.dot(X)) > .9 ? Z : X); s.addScaledVector(t, -s.dot(t)).normalize(); u.crossVectors(t, s);
      for (let j = 0; j < n; j++) { const a = j / n * 6.2831853, c = Math.cos(a) * R[i][3], q = Math.sin(a) * R[i][4]; pos.push(Q[i].x + s.x * c + u.x * q, Q[i].y + s.y * c + u.y * q, Q[i].z + s.z * c + u.z * q); }
      if (i) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n, c = i * n + j, d = i * n + (j + 1) % n; idx.push(a, b, c, b, d, c); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nm = g.attributes.normal;
    for (let i = 0; i < nm.count; i++) { C.setHex(paint(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], nm.getY(i))); all.push(C.r, C.g, C.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(all, 3)); return g;
  }
  // a tapering limb from a to b with a little swelling in the middle
  const limb = (a, b, r0, r1, paint, swell = 1.18, n = 11, flat = 1, sub = 3) => loft([0, .12, .45, .8, 1].map(k => {
    const r = (r0 + (r1 - r0) * k) * (k === .45 ? swell : k === .12 || k === .8 ? 1.06 : 1);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r * flat, r];
  }), paint, n, sub);
  const ball = (x, y, z, rx, ry, rz, paint, n = 10) => loft([-.92, -.6, -.2, .2, .6, .92].map(k => { const q = Math.sqrt(1 - k * k); return [x, y, z + rz * k, rx * q, ry * q]; }), paint, n, 2);
  const mesh = (list, mat, par, shadow) => { const m = new THREE.Mesh(mergeGeometries(list, false), mat); m.castShadow = !!shadow; par.add(m); list.forEach(g => g.dispose()); return m; };
  return { loft, limb, ball, mesh };
}

// ---- coconut crabs: about 3 m long (two thirds of the car). Two colourings, as in the photos: blue-violet and orange.
export function crabMaker(THREE, mergeGeometries, std) {
  const K = kit(THREE, mergeGeometries), mat = surfaceDetail(std({ vertexColors: true, roughness: .49, metalness: .05 }),'shell');
  const SCHEMES = [
    { shell: 0x3a1f2c, shell2: 0x5a2a30, spot: 0xd8782a, leg: 0x2c5cae, leg2: 0x6a3a6a, joint: 0xe0863a, claw: 0x8a4a3a, claw2: 0x2e58a0, tip: 0x1a1210, belly: 0xb89a8a, gut: 0x2a1822 },
    { shell: 0xc85a14, shell2: 0xe8861e, spot: 0x5a2008, leg: 0xe07a18, leg2: 0xf0a83a, joint: 0xf4e0b0, claw: 0xe8901c, claw2: 0xc05010, tip: 0x3a1408, belly: 0xf0d8a8, gut: 0x3a2012 }];
  const skin = (c, c2, S, k = .16) => (x, y, z, up) => up < -.55 ? S.belly : noise(Math.round(x / .075), Math.round(y / .075), Math.round(z / .075)) < k ? S.spot : Math.sin(x * 5.1 + z * 4.3) + Math.sin(y * 7.7 - z * 2.9) > .7 ? c2 : c;
  const cache = [];
  function build(S) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const sh = skin(S.shell, S.shell2, S), lg = skin(S.leg, S.leg2, S, .1), cl = skin(S.claw, S.claw2, S, .2), jt = () => S.joint, tip = () => S.tip, B = [];
    // the front shield: long, domed, pinched at the neck groove, narrowing to the face
    B.push(K.loft([[0, .84, -.2, .3, .2], [0, .92, .05, .56, .34], [0, .96, .34, .57, .34], [0, .92, .55, .4, .29], [0, .97, .72, .46, .33], [0, .95, 1.0, .36, .27], [0, .9, 1.2, .2, .17], [0, .88, 1.32, .08, .08]], sh, 28, 5));
    for (const sx of [-1, 1]) B.push(K.ball(sx * .27, .97, .32, .34, .28, .48, sh, 12));   // the two gill domes
    // the abdomen: a big leathery bulb behind, banded, curled under
    B.push(K.loft([[0, .84, -.14, .24, .18], [0, .8, -.42, .56, .4], [0, .72, -.78, .68, .49], [0, .6, -1.12, .62, .48], [0, .42, -1.34, .4, .3], [0, .24, -1.28, .2, .14]], (x, y, z, up) => up < -.4 ? S.belly : Math.abs(Math.sin(z * 9.5)) < .22 && up > .2 ? S.shell2 : noise(Math.round(x / .07), Math.round(y / .07), Math.round(z / .07)) < .12 ? S.spot : S.gut, 28, 5));
    B.push(K.loft([[0, .6, -.2, .34, .16], [0, .56, .4, .42, .2], [0, .66, 1.0, .24, .14]], () => S.belly, 10));
    for (const sx of [-1, 1]) {
      B.push(K.limb([sx * .12, 1.0, 1.18], [sx * .2, 1.14, 1.42], .055, .04, sh), K.ball(sx * .21, 1.15, 1.45, .075, .075, .075, () => 0x08060a));   // eyes on stalks
      // long antennae sweeping up and back, and the short feelers in front of the face
      B.push(K.limb([sx * .1, .95, 1.28], [sx * .42, 1.6, 1.78], .03, .018, () => 0x8a3a22, 1, 5), K.limb([sx * .42, 1.6, 1.78], [sx * .95, 1.9, 1.62], .018, .006, () => 0x8a3a22, 1, 5));
      B.push(K.limb([sx * .05, .86, 1.3], [sx * .09, .68, 1.62], .028, .012, () => S.claw, 1, 5));
      for (let k = 0; k < 5; k++) B.push(K.ball(sx * rnd(.2, .45), 1.28 - k * .025, .05 + k * .17, .035, .04, .045, () => S.spot, 6));
    }
    K.mesh(B, mat, body, true);
    const legs = [];
    // three pairs of walking legs: up to a high knee, down, and out to a dark pointed foot
    for (const sx of [-1, 1]) [[.62, .6, .34], [.18, .05, .38], [-.14, -.6, .34]].forEach(([hz, spread, reach], k) => {
      const L = new THREE.Group(); L.position.set(sx * .36, .76, hz); body.add(L);
      const a = [0, 0, 0], b = [sx * .5, .3, spread * .4], c = [sx * .98, .52, spread * .82], d = [sx * 1.3, -.2, spread * 1.12], e = [sx * (1.3 + reach * .5), -.76, spread * 1.3];
      const hairs=[];for(let q=0;q<34;q++){const u=(q+.5)/34,px=c[0]+(d[0]-c[0])*u,py=c[1]+(d[1]-c[1])*u,pz=c[2]+(d[2]-c[2])*u,an=q*2.39996,yy=Math.sin(an)*.13,zz=Math.cos(an)*.13;hairs.push(K.limb([px+sx*.075,py+yy,pz+zz],[px+sx*(.19+(q%4)*.025),py+yy+.065,pz+zz*1.6],.010,.0018,()=>0x402a1a,1,4));}
      K.mesh([...hairs,K.limb(a, b, .2, .18, lg), K.ball(b[0], b[1], b[2], .19, .19, .19, jt), K.limb(b, c, .2, .17, lg, 1.3, 14, .85), K.ball(c[0], c[1], c[2], .18, .18, .18, jt),
        K.limb(c, d, .175, .12, lg, 1.15, 12, .8), K.ball(d[0], d[1], d[2], .12, .12, .12, jt), K.limb(d, e, .115, .015, (x, y) => y < -.45 ? S.tip : S.leg, 1, 7),
        ...[0, 1, 2, 3].map(q => { const u = .2 + q * .2, px = c[0] + (d[0] - c[0]) * u, py = c[1] + (d[1] - c[1]) * u, pz = c[2] + (d[2] - c[2]) * u; return K.limb([px + sx * .07, py, pz], [px + sx * .2, py + .03, pz], .025, .003, tip, 1, 4); })], mat, L, true);
      legs.push({ g: L, sx, ph: (k + (sx > 0 ? 1 : 0)) % 2 * Math.PI });
    });
    const claws = [];
    // the two great claws: the left one the bigger, held forward with the pincers open
    for (const sx of [-1, 1]) {
      const A = new THREE.Group(), s = sx > 0 ? 1.30 : 1; A.position.set(sx * .28, .72, .82); body.add(A);
      const a = [0, 0, 0], b = [sx * .42, .14, .32], c = [sx * .46, .12, .72], h = [sx * .36, 0, 1.12];
      const G = [K.limb(a, b, .21, .2, cl), K.ball(b[0], b[1], b[2], .22, .22, .22, jt), K.limb(b, c, .22, .22, cl), K.ball(c[0], c[1], c[2], .2, .2, .2, jt),
        K.loft([[c[0], c[1], c[2], .15, .15], [sx * .43, .08, .86, .3 * s, .27 * s], [h[0], h[1], h[2], .34 * s, .29 * s], [sx * .32, -.06, 1.3, .22 * s, .21 * s]], cl, 22, 5),
        K.limb([sx * .24, .02, 1.26], [sx * .18, -.04, 1.72 + (s - 1) * .4], .17 * s, .03, (x, y, z) => z > 1.52 ? S.tip : S.claw, 1.1, 10, .75),
        K.limb([sx * .42, -.14, 1.22], [sx * .24, -.24, 1.68 + (s - 1) * .4], .13 * s, .025, (x, y, z) => z > 1.48 ? S.tip : S.claw2, 1.05, 9, .75)];
      for (let k = 0; k < 26; k++) { const u = rnd(0, 6.283), v = rnd(.86, 1.24); G.push(K.ball(sx * .38 + Math.cos(u) * .31 * s, .04 + Math.abs(Math.sin(u)) * .27 * s, v, .024, .024, .03, () => S.spot, 5)); }
      K.mesh(G, mat, A, true); claws.push({ g: A, sx });
    }
    return { g, body, legs, claws };
  }
  // a fresh crab of colouring v (0 blue, 1 orange); the geometry is shared between crabs of the same colouring
  return v => {
    const src = cache[v] || (cache[v] = build(SCHEMES[v]));
    const g = src.g.clone(true), body = g.children[0], parts = body.children.slice(1);
    return { g, body, legs: src.legs.map((l, k) => ({ g: parts[k], sx: l.sx, ph: l.ph })), claws: src.claws.map((c, k) => ({ g: parts[src.legs.length + k], sx: c.sx })) };
  };
}
// the gait: legs lift and swing by turns, the claws bob
export function crabGait(c, t, k = 1) {
  for (const l of c.legs) { const s = Math.sin(t + l.ph), u = Math.cos(t + l.ph); l.g.rotation.y = s * .26 * k * l.sx; l.g.rotation.z = Math.max(0, u) * .22 * k * l.sx; }
  for (const a of c.claws) { a.g.rotation.x = Math.sin(t * .5 + a.sx) * .1 * k; a.g.rotation.y = Math.sin(t * .31 + a.sx * 2) * .09 * k; }
  c.body.position.y = Math.abs(Math.sin(t)) * .05 * k; c.body.rotation.z = Math.sin(t * .5) * .035 * k;
}

// ---- mule deer: grey-brown, huge dark-rimmed ears, white muzzle, throat and rump, black-tipped tail; bucks carry forked antlers
export function deerMaker(THREE, mergeGeometries, std) {
  const K = kit(THREE, mergeGeometries), mat = surfaceDetail(std({ vertexColors: true, roughness: .88 }),'fur');
  const HIDE = 0x8f7a62, SHADE = 0x86715a, DARK = 0x655242, BELLY = 0xc4ab8a, WHITE = 0xece6da, BLACK = 0x17110d, HOOF = 0x241c16, VELVET = 0x6a4a30;
  const grain = (x, y, z) => noise(Math.round(x / .03), Math.round(y / .03), Math.round(z / .03));
  const coat = (x, y, z, up) => z < -.66 && y > .84 ? WHITE : up < -.5 ? BELLY : up > .82 ? DARK : grain(x, y, z) < .3 ? SHADE : y < .9 && up < -.1 ? BELLY : HIDE;
  const fur = (x, y, z) => grain(x, y, z) < .3 ? SHADE : HIDE;
  const cache = [];
  function build(buck) {
    const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
    K.mesh([
      // barrel: deep chest, tucked waist, round haunches
      K.loft([[0, 1.07, -.78, .1, .14], [0, 1.08, -.66, .23, .27], [0, 1.08, -.46, .27, .31], [0, 1.05, -.16, .25, .28], [0, 1.02, .16, .27, .32], [0, 1.03, .42, .25, .34], [0, 1.08, .6, .18, .27], [0, 1.12, .7, .08, .14]], coat, 18),
      // the tail: white, with a black tip
      K.limb([0, 1.22, -.76], [0, .97, -.87], .055, .039, (x, y) => y < 1.02 ? BLACK : WHITE, 1.1, 8)], mat, b, true);
    // neck and head on their own pivot, so they can lift and turn
    const hd = new THREE.Group(); hd.position.set(0, 1.18, .52); b.add(hd);
    const face = (x, y, z, up) => z > .58 ? BLACK : z > .47 ? WHITE : up < -.4 ? BELLY : y > .63 && z < .42 ? DARK : grain(x, y, z) < .3 ? SHADE : HIDE;
    const H = [
      K.loft([[0, -.08, -.04, .17, .22], [0, .12, .12, .12, .16], [0, .32, .22, .09, .12], [0, .5, .27, .085, .1]], (x, y, z, up) => z > .16 + y * .28 && y < .3 ? WHITE : fur(x, y, z), 14),
      K.loft([[0, .55, .18, .07, .07], [0, .57, .27, .12, .125], [0, .54, .37, .095, .1], [0, .49, .48, .067, .071], [0, .465, .57, .052, .048], [0, .46, .61, .03, .03]], face, 16)];
    for (const sx of [-1, 1]) {
      H.push(K.ball(sx * .095, .585, .35, .028, .028, .032, () => BLACK, 8), K.ball(sx * .085, .615, .34, .04, .014, .045, () => BELLY, 8));
      // the big mule ears: a broad leaf, pale inside, dark at the rim
      const ear = [[sx * .07, .64, .24, .035, .025], [sx * .13, .72, .23, .067, .029], [sx * .21, .82, .22, .084, .026], [sx * .29, .925, .2, .052, .019], [sx * .35, 1.025, .19, .005, .005]];
      H.push(K.loft(ear, (x, y, z) => y > .93 ? BLACK : z > .24 && Math.abs((y - .64) * .72 - (Math.abs(x) - .07)) < .06 ? 0xc9a996 : y > .84 ? DARK : HIDE, 12));
      if (buck) {
        const a = (p, q, r0, r1) => H.push(K.limb(p.map((v, i) => i ? v : v * sx), q.map((v, i) => i ? v : v * sx), r0, r1, (x, y, z) => grain(x, y, z) < .4 ? DARK : VELVET, 1.05, 7));
        a([.05, .66, .27], [.17, .86, .23], .032, .027); a([.17, .86, .23], [.33, 1.04, .26], .027, .022);
        a([.33, 1.04, .26], [.37, 1.24, .34], .022, .01); a([.33, 1.04, .26], [.5, 1.14, .3], .02, .016); a([.5, 1.14, .3], [.55, 1.32, .34], .016, .008); a([.5, 1.14, .3], [.62, 1.2, .38], .014, .008); a([.12, .8, .24], [.1, .97, .34], .018, .008);
      }
    }
    K.mesh(H, mat, hd, true);
    const legs = [];
    for (const [sx, z, hind] of [[-1, .46, 0], [1, .46, 0], [-1, -.54, 1], [1, -.54, 1]]) {
      const L = new THREE.Group(); L.position.set(sx * .15, .98, z); b.add(L);
      const knee = hind ? [0, -.42, -.13] : [0, -.46, .02], foot = hind ? [0, -.91, -.02] : [0, -.91, .02], hock = hind ? [0, -.26, .09] : [0, -.2, 0];
      K.mesh([K.limb([0, .08, 0], hock, hind ? .12 : .095, hind ? .085 : .06, fur, 1.12, 10, .72), K.limb(hock, knee, hind ? .085 : .06, .048, fur, 1.05, 8),
        K.ball(knee[0], knee[1], knee[2], .052, .052, .056, fur, 7), K.limb(knee, foot, .044, .034, (x, y) => y < -.7 ? BELLY : HIDE, 1, 7), K.limb(foot, [0, -.98, foot[2] + .05], .045, .06, () => HOOF, 1, 7)], mat, L, true);
      legs.push({ g: L, hind, sx });
    }
    return { g, b, hd, legs };
  }
  return buck => {
    const v = buck ? 1 : 0, src = cache[v] || (cache[v] = build(buck));
    const g = src.g.clone(true), b = g.children[0], hd = b.children[1];
    return { g, b, hd, legs: src.legs.map((l, k) => ({ g: b.children[2 + k], hind: l.hind, sx: l.sx })) };
  };
}
// bounding: forelegs reach together, hind legs drive together, a small offset between left and right
export function deerGait(d, t, k = 1) {
  for (const l of d.legs) l.g.rotation.x = Math.sin(t + (l.hind ? Math.PI * .85 : 0) + l.sx * .18) * .75 * k;
  d.hd.rotation.x = Math.sin(t + 1.2) * .085 * k;
  d.hd.rotation.z = Math.sin(t*.5+.8)*.032*k;
  d.hd.rotation.y = Math.sin(t*.25)*.04*k;
}
