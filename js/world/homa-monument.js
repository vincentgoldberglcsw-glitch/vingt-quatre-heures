// The colossal Homa griffin monument, after the owner's sheet "01. Colossal Griffin (Homa) Monument - hero perspective
// (48 m)" (2026-12-21): a weathered limestone griffin sitting up like a lion on a stepped concrete plinth, with an
// eagle's hooked, open beak, a big round eye, a hood of mane down the back of its neck, folded wings carved on its
// flanks, and steel stairs and platforms climbing the plinth. Metres, y = 0 at the ground, facing +z. homaMonument(h)
// scales it to h metres overall (48 by default). Built once, merged into one mesh per material.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function hash(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k;
  const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), u), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v),
    L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}

// weathered stone: pale limestone, rain streaks running down, darker grime low down, cracks and patches
function stoneTex(base, seed) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let n = 0; n < 900; n++) { const x = r() * 512, y = r() * 512, rad = 2 + r() * 22, a = r() * .09; g.fillStyle = r() < .55 ? `rgba(40,34,26,${a})` : `rgba(255,250,236,${a})`; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
  for (let n = 0; n < 160; n++) { const x = r() * 512, y = r() * 512, len = 30 + r() * 200, w = 1 + r() * 5; const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(48,42,34,.22)'); gr.addColorStop(1, 'rgba(48,42,34,0)'); g.fillStyle = gr; g.fillRect(x, y, w, len); }
  g.strokeStyle = 'rgba(30,26,20,.55)'; for (let n = 0; n < 26; n++) { let x = r() * 512, y = r() * 512; g.lineWidth = .6 + r() * 1.4; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 8; q++) { x += (r() - .5) * 26; y += r() * 18; g.lineTo(x, y); } g.stroke(); }
  for (let n = 0; n < 7000; n++) { const v = r() * 60 | 0; g.fillStyle = `rgba(${v},${v},${v},.08)`; g.fillRect(r() * 512, r() * 512, 1.5, 1.5); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function homaMonument(height = 48) {
  const parts = {stone: [], conc: [], steel: [], dark: []};
  const put = (k, geo) => { geo = geo.index ? geo.toNonIndexed() : geo; geo.deleteAttribute('uv2'); if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2)); parts[k].push(geo); return geo; };
  // chiselled: push each vertex in or out a little along its normal, in world space, so the carving is never a perfect primitive
  const chisel = (geo, amp, freq = .55) => { const p = geo.attributes.position, nrm = geo.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = (vnoise(x * freq, y * freq, z * freq) - .5) * 2 * amp + (vnoise(x * freq * 4, y * freq * 4, z * freq * 4) - .5) * amp * .5; p.setXYZ(i, x + nrm.getX(i) * d, y + nrm.getY(i) * d, z + nrm.getZ(i) * d); } geo.computeVertexNormals(); return geo; };
  const blob = (k, c, r, rot = [0, 0, 0], amp = .16, seg = [30, 22]) => { const g = new THREE.SphereGeometry(1, seg[0], seg[1]); g.scale(...r); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot, 'YXZ'))); g.translate(...c); chisel(g, amp); return put(k, g); };
  const box = (k, w, h, d, x, y, z, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateY(ry); g.translate(x, y, z); return put(k, g); };
  // a frustum: a box whose top face is pulled in to wt x dt
  const frustum = (k, wb, db, wt, dt, h, y) => { const g = new THREE.BoxGeometry(1, 1, 1, 1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * (top ? wt : wb), y + (p.getY(i) + .5) * h, p.getZ(i) * (top ? dt : db)); } g.computeVertexNormals(); return put(k, g); };
  // a limb: tapered, slightly chiselled tube between two points
  const limb = (k, a, b, ra, rb, amp = .12) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(rb, ra, d.length(), 22, 6); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); chisel(g, amp); return put(k, g); };
  // a chain of blobs along points (beak, crest, tail)
  const chain = (k, pts, radii, sx = 1, amp = .08) => pts.forEach((p, i) => { const r = radii[i]; blob(k, p, [r * sx, r, r * 1.15], [0, 0, 0], amp, [22, 16]); if (i) { const a = V(...pts[i - 1]), b = V(...p); limb(k, a, b, radii[i - 1] * .92 * Math.min(1, sx + .1), r * .92 * Math.min(1, sx + .1), amp * .5); } });

  // a loft: elliptical sections along a spine (pts), half-widths rx and half-heights ry, closed at the start and drawn to a point at the end
  const loft = (k, pts, rx, ry, amp = .03) => { const N = 22, pos = [], idx = [], P_ = pts.map(p => V(...p));
    for (let i = 0; i < P_.length; i++) { const t = (i < P_.length - 1 ? P_[i + 1].clone().sub(P_[i]) : P_[i].clone().sub(P_[i - 1])).normalize(), side = V(1, 0, 0), up = t.clone().cross(side).negate().normalize();
      for (let j = 0; j < N; j++) { const a = j / N * Math.PI * 2; const q = P_[i].clone().addScaledVector(side, Math.cos(a) * rx[i]).addScaledVector(up, Math.sin(a) * ry[i]); pos.push(q.x, q.y, q.z); } }
    for (let i = 0; i < P_.length - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
    const c0 = pos.length / 3; pos.push(...P_[0].toArray()); for (let j = 0; j < N; j++) idx.push(c0, j, (j + 1) % N);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); chisel(g, amp); return put(k, g); };

  // ---------- the plinth (0 - 19.5 m) ----------
  frustum('conc', 36, 28, 33, 25, 3, 0);                          // footing, battered
  frustum('conc', 31, 23, 28, 20.5, 7.5, 3);                      // first stage
  box('conc', 29.5, .8, 22, 0, 10.9, 0);                          // its cornice
  box('conc', 24, 7.8, 17.5, 0, 15.2, 0);                         // second stage
  box('conc', 26.5, 1.4, 19.5, 0, 19.8, 0);                       // the cap slab the griffin sits on
  for (const x of [-11.5, 11.5]) for (const z of [-8, 8]) box('conc', 2.2, 7.8, 2.2, x, 15.2, z);   // corner piers
  for (const [x, w] of [[-6.5, 2.6], [6.5, 2.6]]) { box('dark', w, 3.4, .5, x, 4.9, 11.35); box('conc', w + .9, .5, .9, x, 6.8, 11.4); }   // doors in the front of the first stage
  box('dark', 2.2, 3, .5, 0, 13.1, 8.9);                          // and one higher up
  for (let i = 0; i < 9; i++) box('conc', .35, 7.8, .5, -10 + i * 2.5, 15.2, 8.9);   // pilasters on the face

  // ---------- steel stairs and platforms up the left side and the front ----------
  const rail = (x0, y0, z0, x1, y1, z1) => { limb('steel', V(x0, y0 + 1.05, z0), V(x1, y1 + 1.05, z1), .045, .045, 0); for (let t = 0; t <= 1.001; t += .5) limb('steel', V(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t), V(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 1.05, z0 + (z1 - z0) * t), .04, .04, 0); };
  const platform = (x, y, z, w, d) => { box('steel', w, .18, d, x, y, z); rail(x - w / 2, y, z + d / 2, x + w / 2, y, z + d / 2); rail(x - w / 2, y, z - d / 2, x - w / 2, y, z + d / 2); rail(x + w / 2, y, z - d / 2, x + w / 2, y, z + d / 2); };
  const flight = (x0, y0, z0, x1, y1, z1, w = 1.2) => { const a = V(x0, y0, z0), b = V(x1, y1, z1), d = b.clone().sub(a), L = d.length(), g = new THREE.BoxGeometry(w, .2, L); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize())); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); put('steel', g); const n = Math.round(Math.abs(y1 - y0) / .22); for (let i = 1; i < n; i++) { const t = i / n; box('steel', w, .06, .3, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + .1, z0 + (z1 - z0) * t); } for (const s of [-1, 1]) { const ox = Math.abs(d.x) > Math.abs(d.z) ? 0 : s * w / 2, oz = Math.abs(d.x) > Math.abs(d.z) ? s * w / 2 : 0; rail(x0 + ox, y0, z0 + oz, x1 + ox, y1, z1 + oz); } };
  // left side: a zigzag from the ground to the cap
  const LX = -13.6;
  flight(LX - 1.2, 0, 9, LX - 1.2, 4.2, 1); platform(LX - 1.2, 4.2, -.2, 2.6, 2.4);
  flight(LX, 4.2, -1.2, LX, 9, 7.5); platform(LX - .3, 9, 8.6, 3.2, 2.4);
  flight(-12.9, 11.3, 7.2, -12.9, 15.4, -1); platform(-12.9, 15.4, -2.2, 2.6, 2.4);
  flight(-13.1, 15.4, -3.4, -13.1, 19.1, 5); platform(-12.6, 19.1, 6.2, 3.6, 2.4);
  for (const [x, z] of [[LX - 1.2, -1.3], [LX - .3, 9.7], [-12.9, -3.3], [-12.6, 7.3]]) limb('steel', V(x, 0, z), V(x, 19, z).setY(x === LX - 1.2 ? 4.1 : x === LX - .3 ? 8.9 : z < 0 ? 15.3 : 19), .09, .09, 0);
  // front: a balcony across the second stage, and a cage ladder
  platform(3, 11.3, 10.1, 12, 2.2); for (const x of [-2.6, 8.6]) limb('steel', V(x, 3, 10.9), V(x, 11.2, 10.9), .1, .1, 0);
  for (let y = 11.5; y < 19.3; y += .45) box('steel', .7, .05, .05, 9.4, y, 9.2); for (const x of [9.05, 9.75]) limb('steel', V(x, 11.3, 9.2), V(x, 19.6, 9.2), .04, .04, 0);
  for (let y = 13; y < 19.3; y += 1.2) { const g = new THREE.TorusGeometry(.55, .03, 4, 16, Math.PI); g.rotateZ(Math.PI); g.translate(9.4, y, 9.75); put('steel', g); }

  // ---------- the griffin (from 20.5 m) ----------
  const Y = 20.5;
  // haunches and hind legs, folded under like a seated lion
  for (const s of [-1, 1]) {
    blob('stone', [s * 5.3, Y + 4.6, -3.4], [4.4, 4.9, 6.4], [.1, 0, s * .12], .2);
    blob('stone', [s * 6.2, Y + 1.3, 1.6], [2.3, 1.4, 4.2], [0, s * -.08, 0], .12);               // the hind foot, flat on the slab
    for (let t = 0; t < 3; t++) blob('stone', [s * (5.4 + t * .8), Y + 1.1, 5.4 + (t === 1 ? .3 : 0)], [.6, .75, .9], [0, 0, 0], .06, [14, 10]);
  }
  blob('stone', [0, Y + 6.8, -1.6], [6.4, 6.6, 7.4], [-.25, 0, 0], .22);                         // body
  blob('stone', [0, Y + 10.5, 2.6], [5.6, 7, 5], [-.42, 0, 0], .2);                              // chest, up and forward
  blob('stone', [0, Y + 8.6, 4.4], [4.2, 4.2, 3.4], [0, 0, 0], .16);                             // breast, feathered
  // the front legs, straight, paws over the front of the slab
  for (const s of [-1, 1]) {
    limb('stone', V(s * 3.4, Y + 9, 3.4), V(s * 3.3, Y + 4.5, 5.5), 2.1, 1.6, .14);
    limb('stone', V(s * 3.3, Y + 4.5, 5.5), V(s * 3.2, Y + 1, 6.6), 1.6, 1.4, .12);
    blob('stone', [s * 3.2, Y + .95, 7.7], [2, 1.15, 2.6], [0, 0, 0], .1);
    for (let t = -1; t <= 1; t++) blob('stone', [s * 3.2 + t * 1.05, Y + .8, 9.6], [.55, .65, 1], [0, 0, 0], .05, [14, 10]);   // toes, and claws hooked over the edge
    for (let t = -1; t <= 1; t++) limb('stone', V(s * 3.2 + t * 1.05, Y + .7, 10.4), V(s * 3.2 + t * 1.05, Y - .4, 10.7), .28, .07, .01);
  }
  // folded wings carved on the flanks: three tiers of long feathers sweeping back and down
  for (const s of [-1, 1]) {
    blob('stone', [s * 6.1, Y + 10.2, -.6], [1.3, 3.6, 6], [.42, s * .12, 0], .12);
    for (let tier = 0; tier < 3; tier++) for (let f = 0; f < 6 - tier; f++) {
      const z = 3 - f * 1.5 - tier * 1.2, y = Y + 9.8 - tier * 2.2 - f * .5;
      blob('stone', [s * (6.3 + tier * .2), y, z - 1.8], [.45, .6, 3 + tier * .5], [.35 + tier * .1, s * .1, 0], .05, [14, 10]);
    }
  }
  // the tail, curled round the right haunch on the slab
  chain('stone', [[4.5, Y + .9, -9], [8, Y + .9, -7.8], [9.6, Y + .9, -4.2], [9.2, Y + 1, -.6], [8.4, Y + 1.4, 1.8]], [1.3, 1.05, .85, .7, .9], 1, .06);
  // neck, leaning a little back, and the hood of mane down behind it
  loft('stone', [[0, Y + 11, 1.2], [0, Y + 14, 1.9], [0, Y + 17, 2.8], [0, Y + 19.6, 3.8], [0, Y + 21.6, 4.6], [0, Y + 23, 4.8]], [4.8, 4.3, 3.8, 3.5, 3.2, .5], [4.6, 4.1, 3.6, 3.3, 3, .5], .18);   // the neck, swelling into the chest and the skull
  chain('stone', [[0, Y + 24.6, 2.8], [0, Y + 23.8, .6], [0, Y + 21.4, -1], [0, Y + 18, -1.6], [0, Y + 14.6, -1.8]], [2.6, 2.8, 2.7, 2.5, 2.4], .95, .14);
  for (let i = 0; i < 7; i++) { const t = i / 6; blob('stone', [0, Y + 24.2 - t * 9.5, 1.6 - Math.sin(t * 2.2) * 3.4], [.55, 1.7, 1.2], [-.4 - t * .6, 0, 0], .05, [14, 10]); }   // the ridge of the mane
  // the head: a rounded skull, brow ridges, and a big round eye each side
  blob('stone', [0, Y + 22.2, 4.6], [3.4, 3.5, 4], [-.1, 0, 0], .1);
  blob('stone', [0, Y + 24.6, 3.6], [2.4, 1.8, 2.8], [0, 0, 0], .08);                             // crown
  limb('stone', V(0, Y + 25.6, 4.6), V(0, Y + 27.4, 3.4), .55, .1, .02);                         // the little horn on top
  for (const s of [-1, 1]) {
    blob('stone', [s * 2.35, Y + 23.6, 6.3], [1.1, .55, 1.6], [0, s * .3, 0], .04, [16, 10]);    // brow
    const ring = new THREE.TorusGeometry(1.05, .26, 10, 28); ring.rotateY(s * (Math.PI / 2 - .55)); ring.translate(s * 2.75, Y + 22.7, 6.35); put('stone', ring);
    blob('stone', [s * 2.8, Y + 22.7, 6.4], [.55, .9, .9], [0, s * (.55 - Math.PI / 2) + Math.PI / 2, 0], .02, [20, 14]);
    blob('dark', [s * 3.26, Y + 22.72, 6.62], [.12, .34, .34], [0, s * .55, 0], 0, [12, 8]);        // the drilled pupil
  }
  // the beak: a deep hooked upper bill and a shorter lower bill, open, the mouth dark behind
  loft('stone', [[0, Y + 21.6, 6.6], [0, Y + 22.3, 8.4], [0, Y + 22.3, 10], [0, Y + 21.6, 11.4], [0, Y + 20.4, 12.2], [0, Y + 19.1, 12.1], [0, Y + 18.4, 11.5]],
    [2.15, 1.75, 1.35, .95, .6, .32, .06], [1.9, 1.5, 1.2, .95, .65, .35, .06]);
  loft('stone', [[0, Y + 19.9, 7], [0, Y + 19.3, 8.8], [0, Y + 19, 10], [0, Y + 19.1, 10.7]], [1.7, 1.25, .75, .08], [.95, .7, .45, .06]);
  blob('dark', [0, Y + 20.3, 8.6], [1.3, .75, 1.6], [0, 0, 0], 0, [16, 10]);
  for (const s of [-1, 1]) { blob('stone', [s * 1.9, Y + 20.7, 7.6], [.5, .75, 1.3], [0, 0, 0], .02, [14, 10]);
    const cere = new THREE.TorusGeometry(1.9, .22, 8, 20, Math.PI); cere.rotateY(Math.PI / 2); cere.rotateX(-.25); cere.translate(0, Y + 21.8, 7.6); if (s > 0) put('stone', cere); }   // the cere, a carved band where bill meets face

  // ---------- materials, merged ----------
  const stoneM = new THREE.MeshStandardMaterial({color: 0xe2ddd2, map: stoneTex('#b3aea4', 11), roughness: .93, metalness: 0});
  stoneM.map.repeat.set(2, 2);
  const concM = new THREE.MeshStandardMaterial({color: 0xc2c0ba, map: stoneTex('#8c8a84', 23), roughness: .96});
  const steelM = new THREE.MeshStandardMaterial({color: 0x34383b, roughness: .55, metalness: .7});
  const darkM = new THREE.MeshStandardMaterial({color: 0x161412, roughness: 1});
  const mats = {stone: stoneM, conc: concM, steel: steelM, dark: darkM};
  const root = new THREE.Group(); root.name = 'homa-monument';
  for (const k in parts) { if (!parts[k].length) continue; const m = new THREE.Mesh(mergeGeometries(parts[k]), mats[k]); m.castShadow = true; m.receiveShadow = true; root.add(m); }
  root.scale.setScalar(height / 48);
  return root;
}
