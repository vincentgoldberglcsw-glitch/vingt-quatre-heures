// Bigfoot on his toy trike, driving about in Alameda's traffic. The normal traffic code steers him, spaces him and handles every bump
// (kind 'car'); this file builds the model a little at a time, puts him on the road at set places, leans him over and makes him roar.
import {buildSteps} from '../offroad/bigfoottrike.js';

const SLICE = 4;   // milliseconds of building per frame

/**
 * @param {object} g from the game: THREE, scene, TRAF, OBST, materials() and detail (the car kit's), roar(volume), say(title, line, seconds),
 *   spots [[road index, speed in m/s]], wdiff(delta) = signed distance around the loop, dist(index) = distance along road, lane(index) = sideways position
 */
export function toyTrikes({THREE, scene, TRAF, OBST, materials, detail, roar, say, spots, wdiff, dist, lane}) {
  const met = spots.map(() => 0), list = [771, 772].map(n => {
    const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); g.wh = []; g.visible = false; scene.add(g);
    const t = {g, tilt, len: 2.9, r: 1.3, vb: 9, kind: 'car', toy: 1, n, extra: true, tox: false, s: 0, lat: 0, lt: 0, v: 0, act: false, fall: null, ob: {x: 1e9, z: 1e9, r: 1.3, soft: 1}};
    TRAF.push(t); OBST.push(t.ob); return t;
  });
  let work = null, ready = false, failed = false;
  function make() {
    const was = detail.low; detail.low = true;
    try {
      work ||= buildSteps(materials()); const end = performance.now() + SLICE; let r;
      do r = work.next(); while (!r.done && performance.now() < end);
      if (!r.done) return;
      const model = r.value; work = null;
      list.forEach((t, k) => { const root = k ? model.root.clone(true) : model.root, at = model.wheels.map(w => model.root.children.indexOf(w.node)); t.tilt.add(root); t.g.wh = at.map((c, q) => { const w = root.children[c]; w.userData.r = model.wheels[q].r; return w; }); });
      ready = true;
    } catch (e) { failed = true; console.warn('Bigfoot trike left out:', e); } finally { detail.low = was; }
  }
  return {list, spots, get ready() { return ready; },
    tick(dt, pe) {
      if (failed) return; if (!ready) return make();
      // The grid can replace the player object when a new drive starts.
      const ahead = s => wdiff(s - pe.s);
      spots.forEach(([i, speed], k) => {
        const s = dist(i), d = ahead(s); if (Math.abs(d) > 700) met[k] = 0;
        if (met[k] || d < 60 || d > 380) return;
        const t = list.find(t => !t.act && !t.fall && !t.cr); if (!t) return; const lat = lane(i);
        if (TRAF.some(o => o !== t && o.act && Math.abs(ahead(o.s) - d) < 14 && Math.abs(o.lat - lat) < 2.4)) return;   // wait for a gap: nobody is moved out of his way
        met[k] = 1; Object.assign(t, {act: true, qf: true, s, lt: lat, lat, vb: speed, v: speed, err: true, em: 1, emc: 1, emT: 2, et: 3, ep: 0, wo: 0, dead: 0, stop: 0, sk: 0, lw: 0, hit: 0, kv: 0, hy: 0, hvy: 0, spr: 0, spa: 0, was: lat, bump: 0, bt: 0, wob: 0, rt: 0, rk: 0, fz: 0, swv: null});
        t.tilt.rotation.z = 0; t.g.visible = true; t.g.rotation.z = 0; t.g.scale.set(1, 1, 1); for (const w of t.g.wh) w.visible = true;
      });
      for (const t of list) {
        if (!t.act) continue;
        // Return distant riders to the normal traffic pool after a jump or detour.
        const distance = ahead(t.s);
        if (distance < -90 || distance > 1000) t.qf = false;
        const side = dt > 0 ? (t.lat + (t.wo || 0) - t.was) / dt : 0; t.was = t.lat + (t.wo || 0);
        t.tilt.rotation.z += (Math.max(-.2, Math.min(.2, side * .07)) - t.tilt.rotation.z) * Math.min(1, dt * 6);
        if (t.bt > 0 && !t.bump) { roar(.8); say('BIGFOOT !', 'HE WANTS HIS ROAD BACK', 1.8); } t.bump = t.bt > 0 ? 1 : 0;
      }
    }};
}
