// Bigfoot riding laps of Dylan's track on his toy trike: he follows the course, takes the jumps, gets knocked about and rides on.
import * as THREE from 'three';
import {buildSteps} from '../offroad/bigfoottrike.js';
import {baseMats, DETAIL} from '../offroad/kit.js';
import {outsideVehicle} from './burger-cargo.js';

const SLICE = 4, TOP = 13, G = 20;   // ms of building per frame; m/s; m/s2
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), turn = a => Math.atan2(Math.sin(a), Math.cos(a));

/** @param {{scene, T, ground, bump, say}} g the scene, track, ground height, and the game's own knock and message */
export function bigfootRider({scene, T, ground, bump, say}) {
  const root = new THREE.Group(), b = {root, x: 0, z: 0, y: 0, h: 0, v: 0, vy: 0, kx: 0, kz: 0, spin: 0, lean: 0, pitch: 0, wait: 0, t: 0, hits: 0, laps: 0, ready: false};
  root.rotation.order = 'YXZ'; root.visible = false; scene.add(root);
  let work = null, failed = false, wheels = [];
  function make(P) {
    const was = DETAIL.low; DETAIL.low = true;
    try {
      work ||= buildSteps(baseMats()); const end = performance.now() + SLICE; let r;
      do r = work.next(); while (!r.done && performance.now() < end);
      if (!r.done) return;
      root.add(r.value.root); wheels = r.value.wheels; work = null;
      const k = (T.nearest(P.x, P.z) + 90) % T.N, s = T.S[k]; Object.assign(b, {x: s.x, z: s.z, y: ground(s.x, s.z), h: Math.atan2(s.tx, s.tz), ready: true}); root.visible = true;
    } catch (e) { failed = true; root.visible = false; console.warn('Bigfoot left out:', e); } finally { DETAIL.low = was; }
  }
  b.tick = (dt, P, car, open) => {
    if (failed) return; if (!b.ready) return make(P);
    b.t += dt; b.wait = Math.max(0, b.wait - dt);
    const k = T.nearest(b.x, b.z), a = T.S[(k + 9) % T.N], lat = Math.sin(b.t * .35) * 6, air = b.y > ground(b.x, b.z) + .12;
    const want = turn(Math.atan2(a.x + a.tz * lat - b.x, a.z - a.tx * lat - b.z) - b.h), steer = air ? 0 : clamp(want * 2.4, -1.5, 1.5);
    b.h = turn(b.h + (steer + b.spin) * dt); b.spin *= Math.exp(-2.2 * dt);
    if (!air) b.v += clamp(TOP * (1 - .45 * Math.min(1, Math.abs(want))) - b.v, -8 * dt, 5 * dt);
    const drag = Math.exp(-(air ? .8 : 2.6) * dt); b.kx *= drag; b.kz *= drag;
    b.x += (Math.sin(b.h) * b.v + b.kx) * dt; b.z += (Math.cos(b.h) * b.v + b.kz) * dt;
    const g = ground(b.x, b.z), y0 = b.y; b.vy -= G * dt; b.y += b.vy * dt;
    if (b.y <= g) { b.y = g; b.vy = clamp((g - y0) / dt, -9, 9); if (b.vy < 0) b.vy = 0; }                        // riding up a ramp carries him off the end of it
    if (open && !P.air && car) {
      const q = outsideVehicle(P, car, b.x, b.z, .75, b.y), dx = q.x - b.x, dz = q.z - b.z, d = Math.hypot(dx, dz);
      if (q.hit && d > 1e-4) {
        const nx = dx / d, nz = dz / d, rv = (P.vx - Math.sin(b.h) * b.v - b.kx) * nx + (P.vz - Math.cos(b.h) * b.v - b.kz) * nz; b.x = q.x; b.z = q.z;
        if (rv > 0) { const give = car.V.truck ? .06 : .2; const push = Math.min(15, rv * 1.1); b.kx += nx * push; b.kz += nz * push; P.vx -= nx * rv * give; P.vz -= nz * rv * give;
          if (rv > 2 && !b.wait) { b.wait = .8; b.hits++; b.vy = clamp(2 + rv * .22, 2, 7); b.y += .15; b.spin = clamp((nx * Math.cos(b.h) - nz * Math.sin(b.h)) * rv * .5, -5, 5); bump(Math.min(.6, rv * .03)); say('BIGFOOT!'); } }
      }
    }
    const f = Math.sin(b.h), c = Math.cos(b.h), slope = Math.atan((ground(b.x + f, b.z + c) - ground(b.x - f, b.z - c)) / 2), side = Math.atan((ground(b.x + c * .4, b.z - f * .4) - ground(b.x - c * .4, b.z + f * .4)) / .8);
    b.pitch += ((air ? clamp(-b.vy * .04, -.35, .35) : -slope) - b.pitch) * Math.min(1, dt * (air ? 3 : 14)); b.lean += ((air ? 0 : side - steer * b.v * .012) - b.lean) * Math.min(1, dt * 8);
    root.position.set(b.x, b.y, b.z); root.rotation.set(b.pitch, b.h, b.lean);
    for (const w of wheels) w.node.rotation.x += b.v * dt / w.r;
  };
  return b;
}
