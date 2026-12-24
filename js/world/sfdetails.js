// San Francisco details, after the owner's photos (2026-12-14): the Golden Gate's towers, arch and fort, the boats on the bay,
// Hyde Street's trees, parked cars and crosswalks, and the white red-roofed buildings, palms and pier along the Marina.
// Scenery only: nothing here changes the road, its length or its slopes. Its own seeded numbers, so nothing else on the loop moves.
import * as THREE from 'three';
import {timberTex} from './trackside-common.js';

const WATER = -45;

function kit(w) {
  let s = w.seed || 9173;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
  const box = (par, sx, sy, sz, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const cyl = (par, r0, r1, h, n, m, x, y, z) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), m); o.position.set(x, y, z); o.castShadow = true; par.add(o); return o; };
  const bar = (par, a, b, t, m) => { const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.BoxGeometry(t, t, d.length()), m); o.position.copy(a).addScaledVector(d, .5); o.lookAt(b); o.castShadow = true; par.add(o); return o; };
  return {rnd, rr, box, cyl, bar, V: (x, y, z) => new THREE.Vector3(x, y, z)};
}

// a white motor cruiser or a sloop, bows along +z
function boat(k, std, sail) {
  const g = new THREE.Group(), white = std({color: 0xf2f1ea, roughness: .5}), dark = std({color: 0x22364f, roughness: .4}), {box, cyl} = k;
  const L = sail ? 11 : 30, B = sail ? 3 : 8, s = new THREE.Shape();
  s.moveTo(-B / 2, L / 2); s.lineTo(B / 2, L / 2); s.quadraticCurveTo(B / 2, -L * .15, 0, -L / 2); s.quadraticCurveTo(-B / 2, -L * .15, -B / 2, L / 2);
  const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: sail ? 1.1 : 2.4, bevelEnabled: false}), white); hull.rotation.x = Math.PI / 2; hull.position.y = sail ? 1 : 2.4; g.add(hull);
  if (sail) {
    cyl(g, .08, .1, 14, 6, white, 0, 7.6, .6);
    for (const [z0, z1, top] of [[.5, -4.6, 14.4], [.8, 5.2, 11]]) {
      const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.8, z0, 0, 1.8, z1, 0, top, .6], 3)); tg.computeVertexNormals();
      g.add(new THREE.Mesh(tg, std({color: 0xfaf8f0, roughness: .8, side: THREE.DoubleSide})));
    }
  } else {
    box(g, 7.2, 2.6, 19, white, 0, 3.7, 2); box(g, 7.3, .9, 17, dark, 0, 3.9, 2);
    box(g, 6, 2.3, 12, white, 0, 6.1, 3); box(g, 6.1, .8, 10.5, dark, 0, 6.3, 3);
    box(g, 4, 1.8, 4, white, 0, 8.1, 0); box(g, 4.1, .7, 3.4, dark, 0, 8.4, 0); cyl(g, .1, .14, 4, 6, white, 0, 11, 1);
    box(g, 8.1, .35, 28, dark, 0, .5, 1);
  }
  return g;
}

export function goldenGate(w) {
  const {scene, Z, P, Nn, XW, H, off, yaw, std, canvas, TH} = w, k = kit(w), {box, cyl, bar, V, rr} = k;
  // Existing owner-photo bridge: subdued painted steel and shared concrete finish; no shape or route changes.
  const patina = canvas(128,256,(c,W,h)=>{c.fillStyle='#e9e9e9';c.fillRect(0,0,W,h);for(let n=0;n<72;n++){const x=(n*47.31)%W,y=(n*93.13)%h;const z=c.createLinearGradient(x,y,x,y+30);z.addColorStop(0,'rgba(58,55,48,.12)');z.addColorStop(1,'rgba(58,55,48,0)');c.fillStyle=z;c.fillRect(x,y,1+n%4,30);}for(let n=0;n<160;n++){c.fillStyle=n%2?'rgba(255,255,255,.15)':'rgba(50,46,40,.12)';c.fillRect((n*37.11)%W,(n*73.7)%h,1+n%2,1);}});
  const red = std({color: 0xc0392b, roughness: .66, metalness: .38, map:patina}), shade = std({color: 0x8e2a20, roughness: .72, metalness: .32, map:patina}), conc = std({color: 0xbdb6a6, roughness: .95, map:patina});
  const a = Z.gg0, n = Z.gg1 - Z.gg0, at = f => a + Math.round(n * f), stand = i => { const g = new THREE.Group(); g.position.copy(P[i]); g.rotation.y = yaw(i); scene.add(g); return g; };

  // the two great towers: fluted crossbeams, stepped caps, X bracing below the deck and an oval concrete fender at the water
  for (const i of [at(.18), at(.82)]) {
    const g = stand(i), x = 10.3 + XW[i], sea = WATER - H[i];
    for (const y of [.34, .59, .81, 1]) {
      for (const z of [-1.85, 1.85]) for (let u = -x + 3; u <= x - 3; u += 1.5) box(g, .55, 3.6, .35, shade, u, TH * y, z);
      for (const sd of [-1, 1]) for (const [dx, dy] of [[2.8, -3.6], [4.2, -3]]) box(g, 1.4, 1.2, 3, red, sd * (x - dx), TH * y + dy, 0);   // the stepped corners under each beam
    }
    const y0 = sea + 9, y1 = -7, mid = (y0 + y1) / 2;
    for (const [lo, hi] of [[y0, mid], [mid, y1]]) { for (const s of [-1, 1]) bar(g, V(-x * s, lo, 0), V(x * s, hi, 0), 1.3, red); box(g, x * 2, 1.4, 1.8, red, 0, hi, 0); }
    const f = cyl(g, 1, 1, 6, 40, conc, 0, sea + 2, 0); f.scale.set(x + 12, 1, 13);
    for (const sd of [-1, 1]) box(g, 8, 6, 10, conc, sd * x, sea + 7, 0);
  }

  // the steel arch over the old fort at the city end, between two tall concrete pylons
  const i0 = at(.02), i1 = at(.105), N = 14;
  for (const sd of [-1, 1]) {
    let prev = null;
    for (let q = 0; q <= N; q++) {
      const u = q / N, i = Math.round(i0 + (i1 - i0) * u), lat = sd * (9 + XW[i]), sea = WATER - H[i], rise = sea + 8 + (-10 - sea - 8) * (1 - (2 * u - 1) ** 2);
      const lo = off(i, lat, rise, new THREE.Vector3()), hi = off(i, lat, -6.2, new THREE.Vector3()), up = lo.clone(); up.y += 4.5;
      bar(scene, lo, hi, .55, red); bar(scene, lo, up, .9, red);
      if (prev) { bar(scene, prev.lo, lo, 1.3, red); bar(scene, prev.up, up, .7, red); bar(scene, prev.lo, up, .35, red); bar(scene, prev.lo, hi, .35, red); }
      prev = {lo, up};
    }
  }
  for (const i of [i0 - 3, i1 + 3]) {
    const g = stand(i), sea = WATER - H[i];
    for (const sd of [-1, 1]) {
      const x = sd * (12.8 + XW[i]);
      box(g, 3.6, 8 - sea, 8, conc, x, (8 + sea) / 2, 0); box(g, 3, 4, 6.4, conc, x, 10, 0); box(g, 2.3, 3, 4.6, conc, x, 13.5, 0);
      for (const z of [-4.05, 4.05]) for (const dx of [-.8, .8]) box(g, .4, 14, .2, std({color: 0x9c9588, roughness: .9}), x + dx, -4, z);
    }
  }
  // the brick fort under the arch: three storeys of arched openings round a courtyard
  {
    const i = Math.round((i0 + i1) / 2), g = stand(i), sea = WATER - H[i], len = Math.max(30, (i1 - i0) * w.SEG * .55);
    const tex = canvas(256, 128, (c, W, h) => { c.fillStyle = '#9a5a42'; c.fillRect(0, 0, W, h); c.fillStyle = 'rgba(60,30,20,.35)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, W, 1); c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, W, 8);
      for (let r = 0; r < 3; r++) for (let q = 0; q < 8; q++) { const x = 10 + q * 31, y = 26 + r * 34; c.fillStyle = '#d8cdb4'; c.beginPath(); c.arc(x + 8, y, 10, Math.PI, 0); c.fill(); c.fillStyle = '#241612'; c.beginPath(); c.arc(x + 8, y, 7, Math.PI, 0); c.fill(); c.fillRect(x + 1, y, 14, 15); } });
    const brick = std({map: tex, roughness: .95});
    box(g, 50, 3, len + 8, conc, 0, sea + 1, 0);
    for (const sd of [-1, 1]) { box(g, 7, 13, len, brick, sd * 18.5, sea + 9, 0); box(g, 30, 13, 7, brick, 0, sea + 9, sd * (len / 2 - 3.5)); }
    cyl(g, 1.6, 2, 6, 10, std({color: 0xf0eee6}), 18.5, sea + 18.5, 0); cyl(g, 2, 2, 1, 10, std({color: 0x2a2a2a}), 18.5, sea + 22, 0);
  }
  // a ferry and sailing boats out on the bay
  for (const [f, lat, sail] of [[.12, -150, 0], [.3, 180, 1], [.42, -240, 1], [.55, 120, 1], [.64, -130, 0], [.74, 260, 1], [.9, -190, 1], [.06, 210, 1]]) {
    const i = at(f), b = boat(k, std, sail); off(i, lat, 0, b.position); b.position.y = WATER - .3; b.rotation.y = yaw(i) + rr(-1.4, 1.4); if (sail) b.scale.setScalar(1.7); scene.add(b);
  }
}

export function sfStreets(w) {
  const {scene, Z, P, Nn, XW, H, off, yaw, m, std, canvas, ribbon, OBST, PKC, farFromRoad, SEG} = w, k = kit(w), {box, cyl, bar, V, rr, rnd} = k;
  const D2 = THREE.DoubleSide, white = std({color: 0xe9e7df, roughness: .7}), yellow = std({color: 0xe0b020, roughness: .7}), pole = std({color: 0x4a5250, roughness: .82, metalness: .4});
  const crest = i => i > Z.hyde + m(340) && i < Z.hyde + m(445), slope = i => (H[i + 3] - H[i - 3]) / (6 * SEG);

  // ---- Hyde Street: crosswalks and street signs at the cross streets, a double yellow line
  const streets = ['UNION ST', 'GREEN ST', 'VALLEJO ST', 'BROADWAY', 'LOMBARD ST', 'CHESTNUT ST', 'BAY ST'], cross = [];
  {
    const lo = Z.hyde + m(55), hi = Z.marina - m(75);
    for (let q = 0; q < streets.length; q++) cross.push(Math.round(lo + (hi - lo) * q / (streets.length - 1)));
    cross.forEach((i, q) => {
      for (let o = -5.6; o <= 5.6; o += 1.4) ribbon(o - .3, o + .3, .045, .045, white, 1, i, i + m(3.6));
      const tex = canvas(256, 64, (c, W, h) => { c.fillStyle = '#1f6b46'; c.fillRect(0, 0, W, h); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(3, 3, W - 6, h - 6); c.fillStyle = '#fff'; c.font = '700 34px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(streets[q], W / 2, h / 2 + 2, W - 20); for(let n=0;n<22;n++){c.fillStyle=n%2?'rgba(255,255,255,.16)':'rgba(30,37,30,.16)';c.fillRect(7+(n*31)%242,n%2?6:56,2+n%3,1);} });
      const g = new THREE.Group(), sd = q % 2 ? 1 : -1; off(i, sd * (9.3 + XW[i]), 0, g.position); g.rotation.y = yaw(i); scene.add(g);
      cyl(g, .09, .11, 5, 8, pole, 0, 2.5, 0); const face = new THREE.MeshBasicMaterial({map: tex, color: 0xd8d8d8});
      for (const z of [-.04, .04]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .6), face); p.position.set(-sd * 1.1, 4.7, z); p.rotation.y = z < 0 ? Math.PI : 0; g.add(p); }
    });
    for (const o of [-.14, .14]) ribbon(o - .05, o + .05, .035, .035, yellow, 3, Z.hyde + m(20), Z.marina - m(45));
  }

  // ---- parked cars at both kerbs, following the hill
  {
    let n = 0;
    for (const sd of [-1, 1]) for (let i = Z.hyde + m(24); i < Z.marina - m(55); i += m(6.4)) {
      if (rnd() > .62 || cross.some(c => i > c - m(5) && i < c + m(9))) continue;
      const g = new THREE.Group(); g.userData.plain = 'car'; off(i, sd * (7.65 + XW[i]), 0, g.position);
      g.rotation.order = 'YXZ'; g.rotation.y = yaw(i) + (sd > 0 ? Math.PI : 0); g.rotation.x = (sd > 0 ? 1 : -1) * Math.atan(slope(i));
      scene.add(g); PKC.push(g); OBST.push({x: g.position.x, z: g.position.z, pc: g, hx: g.position.x, hz: g.position.z, vx: 0, vz: 0, w: 0}); n++;
    }
  }

  // ---- full green street trees along the pavements
  {
    const leaf = canvas(128, 128, (c, W, h) => { c.clearRect(0, 0, W, h); const C = ['#4f7a2a', '#66923a', '#3d6222', '#7ba446', '#557f30'];
      for (let q = 0; q < 260; q++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 56; c.fillStyle = C[q % 5]; c.beginPath(); c.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 8, 4.5, rnd() * 3, 0, 7); c.fill(); } });
    const lm = std({map: leaf, alphaTest: .45, side: D2, roughness: .9}), bark = std({color: 0x5a4a38, roughness: 1});
    const spots = [];
    for (const sd of [-1, 1]) for (let i = Z.hyde + m(34); i < Z.marina - m(45); i += m(11)) { if (crest(i) || rnd() > .8 || cross.some(c => i > c - m(3) && i < c + m(7))) continue; spots.push([i, sd]); }
    const crown = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.2, 2.2), lm, spots.length * 34), trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .2, 3.4, 7), bark, spots.length);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(1, 1, 1), p = V(0, 0, 0); let c = 0;
    spots.forEach(([i, sd], t) => {
      off(i, sd * (9.75 + XW[i]), 0, p); M.makeTranslation(p.x, p.y + 1.7, p.z); trunk.setMatrixAt(t, M); OBST.push({x: p.x, z: p.z, r: .3});
      const cx = p.x, cy = p.y + 4.7, cz = p.z, size = rr(.85, 1.15);
      for (let q = 0; q < 34; q++) { const a = rnd() * 6.283, u = rr(-1, 1), r = Math.sqrt(1 - u * u) * rr(.4, 1) * 2 * size; p.set(cx + Math.cos(a) * r, cy + u * 1.7 * size, cz + Math.sin(a) * r);
        E.set(rr(-1, 1), rr(0, 6.3), rr(-1, 1)); M.compose(p, Q.setFromEuler(E), S.setScalar(rr(.75, 1.15) * size)); crown.setMatrixAt(c++, M); }
    });
    crown.count = c; crown.castShadow = trunk.castShadow = true; crown.frustumCulled = trunk.frustumCulled = false; scene.add(trunk, crown);
  }

  // ---- the Marina: long white Spanish-style buildings with red tile roofs behind the field, palms in front of them
  const front = canvas(512, 128, (c, W, h) => { c.fillStyle = '#f1ede0'; c.fillRect(0, 0, W, h); c.fillStyle = '#b5482e'; c.fillRect(0, 0, W, 7);
    for (let q = 0; q < 10; q++) { const x = 14 + q * 50; c.fillStyle = '#2b3a46'; c.fillRect(x, 26, 24, 30); c.beginPath(); c.arc(x + 12, 90, 13, Math.PI, 0); c.fill(); c.fillRect(x - 1, 90, 26, 32); c.fillStyle = '#f1ede0'; c.fillRect(x + 11, 26, 2, 30); } });
  const wall = std({map: front, roughness: .94, bumpMap:front, bumpScale:.015}), plain = std({color: 0xf1ede0, roughness: .9}), tile = std({color: 0xb0432a, roughness: .85}), trunkM = std({color: 0x7a6248, roughness: 1}), frond = std({color: 0x3f6a2c, roughness: .9, side: D2});
  const roof = (g, W, L, h, y) => { const s = new THREE.Shape(); s.moveTo(-W / 2 - .6, 0); s.lineTo(W / 2 + .6, 0); s.lineTo(0, h); s.closePath(); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: L + 1, bevelEnabled: false}), tile); o.position.set(0, y, -L / 2 - .5); o.castShadow = true; g.add(o); };
  for (let i = Z.marina + m(170), q = 0; i < Z.gg0 - m(360); i += m(62), q++) {
    const lat = 112 + XW[i] + (q % 3) * 12, g = new THREE.Group(); off(i, lat, 0, g.position); if (!farFromRoad(g.position.x, g.position.z, 70)) continue; g.rotation.y = yaw(i); scene.add(g);
    const L = rr(30, 44), h = rr(7, 10);
    box(g, 13, h, L, [wall, wall, plain, plain, plain, plain], 0, h / 2, 0); roof(g, 13, L, 3.6, h);
    if (q % 2 === 0) { box(g, 9, h + 5, 9, plain, -2, (h + 5) / 2, L * .28); const c = new THREE.Mesh(new THREE.ConeGeometry(7, 4, 4), tile); c.position.set(-2, h + 7, L * .28); c.rotation.y = Math.PI / 4; g.add(c); }
  }
  for (let i = Z.marina + m(160), q = 0; i < Z.gg0 - m(360); i += m(23), q++) {
    const g = new THREE.Group(); off(i, 98 + XW[i] + rr(-2, 2), 0, g.position); if (!farFromRoad(g.position.x, g.position.z, 60)) continue; scene.add(g);
    const h = rr(8, 12); cyl(g, .22, .36, h, 8, trunkM, 0, h / 2, 0);
    for (let f = 0; f < 11; f++) { const a = f * 6.283 / 11 + q, mid = V(Math.cos(a) * 1.8, h + .8, Math.sin(a) * 1.8), end = V(Math.cos(a) * 3.7, h - .7, Math.sin(a) * 3.7);
      for (const [p0, p1, wd] of [[V(0, h, 0), mid, .75], [mid, end, .5]]) { const d = p1.clone().sub(p0), o = new THREE.Mesh(new THREE.BoxGeometry(wd, .07, d.length()), frond); o.position.copy(p0).addScaledVector(d, .5); o.lookAt(p1); g.add(o); } }
  }
  // ---- a wooden pier running out from the sea wall, and sailing boats off the shore
  {
    const i = Z.marina + m(520), g = new THREE.Group(), wood = std({color: 0x6e5a44, roughness: 1}), grain=timberTex('#6e5a44'), support=std({map:grain,roughness:1}), x0 = -(w.edgeAt[i] + 1.5);
    off(i, 0, 0, g.position); g.rotation.y = yaw(i); scene.add(g);
    box(g, 90, .35, 4, wood, x0 - 45, 1.7, 0); box(g, 8, .35, 26, wood, x0 - 94, 1.7, 0);
    for (let u = 4; u < 90; u += 7) for (const z of [-1.8, 1.8]) cyl(g, .2, .2, 5, 8, support, x0 - u, -.6, z);
    for (let u = 2; u <= 90; u += 3) for (const z of [-1.9, 1.9]) box(g, .12, 1, .12, support, x0 - u, 2.3, z);
    for (const z of [-1.9, 1.9]) box(g, 88, .1, .12, wood, x0 - 45, 2.8, z);
    for (const [d, lat] of [[230, -70], [330, -130], [470, -55], [640, -100], [790, -160], [900, -60]]) { const j = Z.marina + m(d); if (j > Z.gg0 - m(360)) continue; const b = boat(k, std, 1); off(j, lat, 0, b.position); b.position.y = .2; b.rotation.y = yaw(j) + rr(-1.4, 1.4); scene.add(b); }
  }
  // ---- Angel Island behind Alcatraz, and Alcatraz's windows, trees and water tower legs
  {
    const ax = -6420 + w.SFCUT, az = -7350, hill = std({color: 0x66703f, roughness: 1}), tan = std({color: 0x8a7a50, roughness: 1});
    for (const [dx, dz, sx, sy, sz, mm] of [[-60, -950, 520, 130, 220, tan], [180, -900, 300, 95, 180, hill], [-330, -880, 260, 70, 150, hill]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), mm); o.scale.set(sx, sy, sz); o.position.set(ax + dx, WATER - 6, az + dz); scene.add(o); }
    const g = new THREE.Group(); scene.add(g); const dark = std({color: 0x3a3a36, roughness: .8}), green = std({color: 0x3f5a2c, roughness: 1});
    const c = Math.cos(.3), s = Math.sin(.3);
    for (let u = -42; u <= 42; u += 4) for (const y of [-7, -2]) { const o = box(g, 1.6, 2.6, .3, dark, ax - 6 + c * u + s * 11.2, y, az - s * u + c * 11.2); o.rotation.y = .3; }
    for (let q = 0; q < 70; q++) { const a = rnd() * 6.283, r = rr(.62, .92), o = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(4, 9), 0), green); o.position.set(ax + Math.cos(a) * 160 * r, -45 + 40 * Math.sqrt(1 - r * r), az + Math.sin(a) * 95 * r); o.scale.y = .7; g.add(o); }
    for (const x of [-3, 3]) for (const z of [-3, 3]) box(g, .5, 22, .5, dark, ax - 44 + x, 0, az + 20 + z);
  }
}
