// Places the Le Mans trackside kit (sheet KIT_ENV_EuroTrack_002, batch 1) round the circuit. Called once from lemans-game.js with the circuit's own helpers.
//   catch fence: behind the instanced silver Armco on the outside of the fast corners and through the fast S-bends, one stretched 4 m span per Armco section (instanced, tiled)
//   SHELL Armco: a few sections in the rural gaps of the old rail, lined up with it, where a board faces the oncoming cars
//   camera towers: at corner apexes, on the inside, behind the spectator rows
import * as THREE from 'three';
import {fenceKit} from './lemans-catchfence.js';
import {shellArmcoParts} from './lemans-shell-armco.js';
import {cameraTowerParts} from './lemans-camera-tower.js';

const FENCE_OUT = 1.2;   // metres behind the Armco line (ARMS.OF) to the fence post line
export function placeTrackside(C) {
  const {scene, ARMS, kS, NS, wrapI, off, Nn, lmLand, treePos, LMPLAN, GS0, GS1, PIT0, PIT1, LMBR, LMS0, LMS1, legacyOpen, RW, splitInstanced, bakeStatic} = C;
  const Y = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), d = new THREE.Vector3(), x = new THREE.Vector3(), m = new THREE.Matrix4();
  const out = {fence: 0, shell: 0, towers: 0};

  // ---- catch fence ----
  // an Armco section on the outside (sd = -sign of the curvature) of a bend that is fast: curving, but gently; and both sides through the banked S-bends
  const fast = (i, sd) => { const k = kS[i]; if (i >= LMS0 && i < LMS1) return true; return Math.abs(k) > .0022 && Math.abs(k) < .011 && sd === -Math.sign(k); };
  const spans = [], ends = [];
  for (const s of ARMS.sec) {
    if (!fast(s.i, s.sd)) continue;
    const o = s.sd * (ARMS.OF + FENCE_OUT); off(s.i, o, 0, A); off(wrapI(s.i + 2), o, 0, B);
    d.subVectors(B, A); x.set(d.z, 0, -d.x).normalize();
    const tw = Nn[s.i].clone().multiplyScalar(-s.sd);   // towards the track
    let a = A.clone(), b = B.clone();
    if (x.dot(tw) < 0) x.negate();
    // keep the basis right-handed (x towards the track, y up, z = x cross y): run the span the other way round if need be
    if (new THREE.Vector3().crossVectors(x, Y).dot(d) < 0) { const t = a; a = b; b = t; }
    spans.push([a, b, x.clone()]);
    const q = s.sd > 0 ? 1 : 0, prev = ARMS.map[wrapI(s.i - 1) * 2 + q], next = ARMS.map[wrapI(s.i + 2) * 2 + q];
    const pOk = prev >= 0 && fast(ARMS.sec[prev].i, s.sd), nOk = next >= 0 && fast(ARMS.sec[next].i, s.sd);
    if (!pOk || !nOk) ends.push([A.clone(), B.clone(), x.clone()]);   // close the run with a post at each loose end
  }
  if (spans.length) {
    const K = fenceKit(), ims = K.parts.map(([g, mat]) => new THREE.InstancedMesh(g, mat, spans.length));
    spans.forEach(([a, b, xx], k) => { const z = b.clone().sub(a).multiplyScalar(1 / K.len); m.makeBasis(xx, Y, z).setPosition(a); for (const im of ims) im.setMatrixAt(k, m); });
    const posts = new THREE.InstancedMesh(K.post[0], K.post[1], Math.max(1, ends.length * 2)); let pk = 0;
    for (const [a, b, xx] of ends) for (const p of [a, b]) { m.makeBasis(xx, Y, new THREE.Vector3().crossVectors(xx, Y)).setPosition(p); posts.setMatrixAt(pk++, m); }
    posts.count = pk;
    ims.forEach((im, k) => { im.castShadow = k < 2; im.receiveShadow = true; scene.add(im); });
    posts.castShadow = true; scene.add(posts);
    for (const im of [...ims, posts]) if (im.count) splitInstanced(im, 200);
    out.fence = spans.length;
  }

  // ---- SHELL Armco sections, in the gaps of the old rail ----
  // legacyOpen(i) marks short rural gaps; a section goes in near the start of some of them, on a side with no new Armco, its rail face on the old rail line (RW + .68)
  {
    const parts = shellArmcoParts(), objs = [];
    let lastGap = -999, n = 0;
    for (let i = 0; i < NS && n < 6; i++) {
      if (!legacyOpen(i) || legacyOpen(wrapI(i - 1)) || i - lastGap < 300) continue;
      if (i > GS0 - 30 && i < GS1 + 30 || i > PIT0 - 20 && i < PIT1 + 20 || i > LMBR - 30 && i < LMS1 + 30) continue;
      let sd = n % 2 ? 1 : -1; if (ARMS.map[i * 2 + (sd > 0 ? 1 : 0)] >= 0) sd = -sd; if (ARMS.map[i * 2 + (sd > 0 ? 1 : 0)] >= 0) continue;
      lastGap = i;
      for (const j of [i + 4, i + 7]) {   // two sections end to end (each 4.4 m, about 2.2 track points)
        const g = new THREE.Group(); off(j, sd * (RW + .68 - .2), 0, g.position);
        const tw = Nn[j].clone().multiplyScalar(-sd); g.rotation.y = Math.atan2(-tw.z, tw.x);   // its +x faces the track
        for (const [geo, mat] of parts) { const e = new THREE.Mesh(geo, mat); e.castShadow = e.receiveShadow = true; g.add(e); }
        scene.add(g); objs.push(g);
      }
      n++;
    }
    if (objs.length) bakeStatic(objs, new Set());
    out.shell = objs.length;
  }

  // ---- camera towers at the apexes ----
  {
    const parts = cameraTowerParts(), objs = [], busy = [...treePos.map(([a, b]) => [a, b]), ...LMPLAN.hedge.map(h => [h[0], h[2]])];
    let lc = -999;
    for (let i = 0; i < NS && objs.length < 7; i++) {
      const k = Math.abs(kS[i]), pv = Math.abs(kS[wrapI(i - 1)]);
      if (!(k >= .0035 && pv < .0035 && i - lc > 120)) continue; lc = i;
      if (i > GS0 - 20 && i < GS1 + 20 || i > LMBR - 20 && i < LMS1) continue;
      let ap = i, best = 0; for (let j = i; j < i + 120; j++) { const v = Math.abs(kS[wrapI(j)]); if (v < .002) break; if (v > best) { best = v; ap = wrapI(j); } }
      const sd = Math.sign(kS[ap]);   // the inside of the bend
      let spot = null;
      for (const o of [16, 17.5, 19, 21]) { off(ap, sd * o, 0, A); if (!busy.some(([a, b]) => Math.hypot(a - A.x, b - A.z) < 3.2)) { spot = A.clone(); break; } }
      if (!spot) continue;
      const g = new THREE.Group(); g.position.set(spot.x, lmLand(spot.x, spot.z) || spot.y, spot.z);
      const tw = Nn[ap].clone().multiplyScalar(-sd); g.rotation.y = Math.atan2(-tw.z, tw.x);   // the camera looks over the track
      for (const [geo, mat] of parts) { const e = new THREE.Mesh(geo, mat); e.castShadow = e.receiveShadow = true; g.add(e); }
      scene.add(g); objs.push(g); busy.push([spot.x, spot.z]);
    }
    if (objs.length) bakeStatic(objs, new Set());
    out.towers = objs.length;
  }
  return out;
}
