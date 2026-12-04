// The opening film before each Le Mans race: moving shots staged in the game's own world and photographed like Ektachrome,
// the road to Le Mans, the pits and the crowd, rain, the drivers' eyes and the stopwatch, the running start, the engines.
// Space skips it (so does any other key, or a tap). game.js hands over the engine (c) and calls tick() while it runs.
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { filmShader } from './look.js';
import { makeStudio } from './studio.js';
import { makeSound } from './sound.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const R = (a, b) => a + Math.random() * (b - a);

export function makeFilm(c) {
  const { scene, camera, renderer, composer, grade, at, G, wx } = c;
  const look = new THREE.Vector3(), V = new THREE.Vector3(), W = new THREE.Vector3(), right = new THREE.Vector3();
  const pass = new ShaderPass(filmShader()); pass.enabled = false; composer.addPass(pass);
  const studioGrade = new THREE.ShaderMaterial({ ...filmShader(), depthTest: false, depthWrite: false });
  const studio = makeStudio(renderer, c.swFace, () => [
    c.mk({ base: '#eeeae0', nose: '#c4281c', edge: '#c4281c', stripe: '#c4281c', num: '25', soot: .2, empty: 1, helmet: '#b3241c', model: 'lh' }),
    c.mk({ base: '#b3201a', band: '#f3efe2', num: '6', soot: .25, empty: 1, helmet: '#d8d2c0', rim: 'gold', model: 'f512' }),
    c.mk({ ...c.GULF20, model: 'k', empty: 1 })]);   // its own three cars for the close shot of the noses
  let run = null, cars = null, extras = null;

  // ---------------------------------------------------------------- the cast
  function cast() {
    if (cars) return;
    const g = c.GULF, mk = o => { const car = c.mk(o); car.visible = false; return car; };
    cars = {
      road: mk({ ...c.LIVS.t87[0], num: '', model: 't87' }),
      c20: mk({ ...c.GULF20, model: 'k' }), c21: mk({ ...g, num: '21', logos: 'gulf', rim: 'black', model: 'k' }), c22: mk({ ...g, num: '22', logos: 'gulf', rim: 'black', model: 'k' }),
      c6: mk({ base: '#a8231b', band: '#f3efe2', num: '6', soot: .6, helmet: '#d8d2c0', rim: 'gold', model: 'f512' }),
      c25: mk({ base: '#eeeae0', nose: '#c4281c', edge: '#c4281c', stripe: '#c4281c', num: '25', soot: .35, helmet: '#b3241c', model: 'lh' }),
      c3: mk({ base: '#1f3358', stripe: '#e6e1d0', pin: '#0e1830', num: '3', soot: .45, helmet: '#e3c94a', model: 'lh' }),
      c44: mk({ base: '#23492f', stripe: '#e3c94a', pin: '#102216', num: '44', soot: .5, helmet: '#e6e1d0', model: 'gt40' }),
      c8: mk({ base: '#b3241c', nose: '#f3efe2', edge: '#f3efe2', num: '8', soot: .7, helmet: '#1a1a1a', model: 'f512' }),
    };
    // wet-weather gear for the crew: orange oilskins and umbrellas
    const oil = new THREE.MeshPhysicalMaterial({ color: 0xe2661a, roughness: .38, clearcoat: .8, clearcoatRoughness: .15, side: THREE.DoubleSide }), navy = new THREE.MeshPhysicalMaterial({ color: 0x1b2440, roughness: .4, clearcoat: .6, side: THREE.DoubleSide }), steel = new THREE.MeshStandardMaterial({ color: 0xb8bcc0, metalness: .8, roughness: .35 }), wood = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: .5 });
    const cape = new THREE.LatheGeometry([[.075, .39], [.19, .32], [.265, .22], [.272, .08], [.235, -.07]].map(p => new THREE.Vector2(p[0], p[1])).reverse(), 22); cape.scale(1, 1, .72);
    const canopy = new THREE.SphereGeometry(.72, 16, 6, 0, Math.PI * 2, 0, .95); canopy.translate(0, -.72 * Math.cos(.95), 0);
    extras = c.CREW.map((r, i) => {
      const k = new THREE.Mesh(cape, oil); k.castShadow = true; r.chest.add(k);
      let u = null; if (i % 3 !== 2) { u = new THREE.Group(); const top = new THREE.Mesh(canopy, i % 3 ? navy : oil); top.position.y = .02; top.castShadow = true; const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .95, 6), steel); rod.position.y = -.2; const grip = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .13, 8), wood); grip.position.y = -.7; u.add(top, rod, grip); u.position.set(-.1, 2.12, .24); r.add(u); }
      return { r, cape: k, umb: u };
    });
  }
  const NR = 2600, rp = new Float32Array(NR * 6), rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xdbe4ee, transparent: true, opacity: .34, depthWrite: false })); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  const drops = Array.from({ length: NR }, () => [R(-11, 11), R(0, 9), R(-11, 11), R(14, 20)]);
  function pour(dt) { camera.getWorldDirection(V); const cx = camera.position.x + V.x * 9, cz = camera.position.z + V.z * 9, y0 = camera.position.y - 1.6; rain.visible = true;
    drops.forEach((d, i) => { d[1] -= d[3] * dt; if (d[1] < 0) d[1] += 9; const x = cx + d[0], y = y0 + d[1], z = cz + d[2]; rp.set([x, y, z, x + .035, y + d[3] * .019, z + .02], i * 6); }); rg.attributes.position.needsUpdate = true; }
  // put a film car on the road at distance s along the lap, lat across it, moving at v
  function place(car, s, lat, v, dt, o = {}) {
    car.visible = true; at(s, lat, 0, car.position); at(s + 1.6, lat, 0, V); at(s - 1.6, lat, 0, W);
    const i = c.wrapI(Math.floor(s / c.SEG)), t = run.t;
    car.rotation.order = 'YXZ';
    car.rotation.set(-Math.atan2(V.y - W.y, 3.2) + Math.sin(t * 9 + lat) * .0022 * (v > 1 ? 1 : 0), Math.atan2(V.x - W.x, V.z - W.z) + (o.yaw || 0), Math.atan(c.BK[i]) + Math.sin(t * 13 + s * .1) * .0028 * (v > 1 ? 1 : 0));
    car.position.y += v > 1 ? Math.sin(t * 31 + lat * 3) * .006 : 0;
    if (v) for (const w of car.wheels) w.rotation.y += w.userData.dir * v * dt / .33;
    car.tail.emissiveIntensity = o.brake ? 7 : 2.4; car.updateMatrixWorld();
  }
  function exhaust(car, dt, rate, col = 0xaab0ba, op = .22) { if (Math.random() > rate * dt) return; car.localToWorld(V.set(R(-.35, .35), .32, car.M.zR - .15)); c.puff(V, R(-.4, .4), R(.2, .9), R(-.4, .4), .35, 2.2, R(.5, 1.3), op, col); }
  const spray = (car, dt, v) => { if (v < 5) return; for (let k = 0; k < 2; k++) if (Math.random() < 30 * dt) { car.localToWorld(V.set((k ? 1 : -1) * .85, .15, -1.9)); c.puff(V, R(-1, 1), R(.5, 1.6), R(-1, 1), .5, 2.6, R(.35, .8), .24, 0xd5dbe0); } };

  // a crew member: stand, walk, lean over the car, crouch at a wheel, or hold an umbrella
  function crew(i, s, lat, face, mode, t) {
    const e = extras[i], r = e.r, { legPose, armPose, zeroPose } = c; r.visible = true; r.scale.copy(r.size); zeroPose(r);
    const [L, Rl] = r.legs, [aR, aL] = r.arms, ph = t * (mode === 'walk' ? 5.6 : 1.3) + i * 2.1, S = Math.sin(ph); let dep = .92, walked = 0;
    if (mode === 'walk') { walked = t * 1.15; dep = Math.max(legPose(L, -.4 * S, .1 + .55 * Math.max(0, Math.cos(ph))), legPose(Rl, .4 * S, .1 + .55 * Math.max(0, -Math.cos(ph)))); armPose(aR, .35 * S, -.12, -.3); armPose(aL, -.35 * S, .12, -.3); r.tor.rotation.x = .06; r.chest.rotation.y = .09 * S; }
    else if (mode === 'lean') { dep = legPose(L, -.35, .55); legPose(Rl, -.1, .3); r.tor.rotation.x = .75 + .05 * S; r.chest.rotation.x = .3; r.head.rotation.x = -.55; armPose(aR, -1.35 + .22 * Math.sin(ph * 4), -.1, -.55); armPose(aL, -1.15 + .15 * Math.cos(ph * 3), .15, -.7); }
    else if (mode === 'crouch') { dep = legPose(L, -1.55, 2.2); legPose(Rl, -.5, 2.05, .2); r.tor.rotation.x = .45; r.head.rotation.set(-.2, .15 * S, 0); armPose(aR, -1.15 + .3 * Math.sin(ph * 5), -.1, -.65); armPose(aL, -.9, .1, -.9); }
    else { dep = Math.max(legPose(L, -.03 * S, .06), legPose(Rl, 0, .02)); r.tor.rotation.set(.03, 0, .035 * S); r.head.rotation.set(0, .55 * Math.sin(ph * .55), 0); armPose(aR, -.05, -.14, -.25); armPose(aL, -.45 - .1 * S, .1, -1.5); }
    if (e.umb && e.umb.visible) { armPose(aL, -.62, -.12, -1.75); e.umb.rotation.set(.06 * Math.sin(ph), 0, .07 * Math.sin(ph * 1.7)); }
    at(s + walked * Math.sign(Math.cos(face)), lat, 0, r.position); r.position.y += (dep - .92) * r.size.y; at(s + 1, lat, 0, V); at(s, lat, 0, W); r.rotation.set(0, Math.atan2(V.x - W.x, V.z - W.z) + face, 0);
  }
  const wet = on => extras.forEach(e => { e.cape.visible = on; if (e.umb) e.umb.visible = on; });

  // ---------------------------------------------------------------- the shots
  const PIT = 2, S0 = c.S0, BAY22 = 111 * c.SEG, BAY20 = 123 * c.SEG, ROAD = 2840, BRIDGE = 215 * c.SEG;
  const cam = (s, lat, h, ls, llat, lh, fov) => { at(s, lat, h, camera.position); at(ls, llat, lh, look); camera.fov = fov; };
  const shake = a => { const t = run.t; look.x += (Math.sin(t * 37) + Math.sin(t * 61)) * a; look.y += (Math.sin(t * 43) + Math.sin(t * 29)) * a * .7; camera.position.y += Math.sin(t * 53) * a * .12; };
  const FIELD = [['c22', 0, -1.9], ['c20', -5, 2.1], ['c21', -11.5, -2.3], ['c6', -15, 1.6], ['c25', -22, -.8], ['c3', -28, 2.4], ['c8', -33, -2.4], ['c44', -40, .6]];
  const SHOTS = [
    { id: 'road', d: 5.6, cap: 'JUNE 1970 · THE ROAD TO LE MANS', wx: 'sun', hour: 8.6, music: 1, car: 'road', tick(u, t, dt) {
      const s = ROAD + t * 24, a = cars.road; place(a, s, 2.2, 24, dt); cam(s - 7.6 + u * 1.6, -.9 + u * .5, 1.2 - u * .25, s + 5, 1.3, .75, 36); exhaust(a, dt, 5, 0xc4c8cc, .12); return { focus: a, eng: [[a, 64, .35]] }; } },
    { id: 'pass', d: 4.2, wx: 'sun', hour: 9.4, music: .9, tick(u, t, dt) {
      const s = ROAD + 300 - 42 + t * 22, a = cars.road; place(a, s, 1.6, 22, dt); at(ROAD + 300, -6.4, .42, camera.position); look.copy(a.position); look.y += .72; camera.fov = lerp(24, 31, sm(u, .35, .85)); return { focus: a, eng: [[a, 68, .6]] }; } },
    { id: 'arrive', d: 4.4, cap: 'CIRCUIT DE LA SARTHE', wx: 'overcast', hour: 10, music: 1, tick(u, t, dt) {
      const s = BRIDGE - 74 + t * 15, a = cars.road; place(a, s, 1.8, 15, dt); cam(s - 11, .2, 2.4 + u * .4, s + 16, 1.2, 1.7 + u * .9, 40); return { focus: a, eng: [[a, 52, .3]] }; } },
    { id: 'roofs', d: 5.4, wx: 'sun', hour: 14.2, music: .85, tick(u, t, dt) {
      const s = BAY22 - 30 + u * 12; cam(s, 1.5 - u * 1.4, 1.5 + u * 1.5, s + 23, -13.4, 5.2 - u * .3, 34);
      const a = cars.c21, sa = BAY22 - 19 + t * 8.5; place(a, sa, -6.9, 8.5, dt); exhaust(a, dt, 9);
      crew(0, BAY22 - 8, -9.1, Math.PI / 2 + .3, 'stand', t); crew(1, BAY22 - 4, -8.6, 0, 'walk', t); crew(2, BAY22 + 7, -9.3, 1.2, 'stand', t); crew(3, BAY22 + 12, -8.4, Math.PI, 'walk', t);
      return { focus: a, eng: [[a, 58, .45]] }; } },
    { id: 'crew', d: 4.2, wx: 'sun', hour: 15.1, music: .85, tick(u, t, dt) {
      const s = BAY22, a = cars.c22; place(a, s, -7.3, 0, dt);
      crew(0, s + 2.7, -7.1, Math.PI + .25, 'lean', t); crew(1, s + .9, -5.95, -Math.PI / 2 - .2, 'crouch', t); crew(2, s - 1.2, -8.8, Math.PI / 2, 'lean', t); crew(3, s - 6.5, -8.9, 0, 'walk', t); crew(4, s - 2.9, -8.1, .7, 'stand', t); crew(5, s + 5.2, -9.4, 1.9, 'stand', t);
      if ((t * 1.3) % 1 < .5) exhaust(a, dt, 16, 0x9ca2ac, .26);
      cam(s + 10.5 - u * 2.2, -2.4 - u * .8, 1.15 - u * .2, s - .3, -7.7, .78, 29); return { focus: a, eng: [[a, 40 + 38 * Math.max(0, Math.sin(t * 4.8)) ** 6, .45]] }; } },
    { id: 'rain', d: 5.4, wx: 'rain', hour: 15, exp: 1.45, music: .8, tick(u, t, dt) {
      const s = BAY20, a = cars.c20; place(a, s, -7.1, 0, dt);
      crew(0, s + 3.1, -8.4, Math.PI * .8, 'stand', t); crew(1, s + .7, -8.55, Math.PI / 2, 'stand', t); crew(2, s - 3, -7.2, .15, 'lean', t); crew(3, s - 1.2, -8.7, 1.7, 'stand', t); crew(4, s - 4.4, -8.3, .5, 'stand', t); crew(5, s - 12, -9, 0, 'walk', t);
      const b = cars.c25, sb = s - 55 + t * 21; place(b, sb, 1.2, 21, dt); spray(b, dt, 21);
      for (let k = 0; k < 3; k++) if (Math.random() < 22 * dt) { at(s + R(-6, 9), R(-8, -1), .03, V); c.puff(V, 0, R(.1, .4), 0, .05, .3, R(.15, .35), .28, 0xdfe5ea); }
      cam(s + 9.6 - u * 3, -2.5 - u * 1.2, .62 + u * .35, s - .2, -7.6, .95, 33); pour(dt); return { focus: a, eng: [[b, 92, .3]] }; } },
    // the heart of it: eyes, clocks, silk and noses, a push-in on every beat, camera flashes, each cut shorter until the last count
    // b: heartbeats in the shot; fl: camera flashes, seconds into the shot
    { id: 'eyes', n: 0, d: 3.0, b: 3, studio: 'eyes', v: 0 },
    { id: 'clock', n: 0, d: 1.92, b: 2, studio: 'clock', v: 0, min: [57, 57.5] },
    { id: 'noses', n: 0, d: 1.84, b: 2, studio: 'noses', v: 0, fl: [0, 1.27] },
    { id: 'watch', n: 0, d: 1.76, b: 2, studio: 'watch', v: 1, sec: [49.8, 51.6] },
    { id: 'flag', n: 0, d: 1.68, b: 2, studio: 'flag', v: 0, fl: [.84] },
    { id: 'eyes', n: 1, d: 1.6, b: 2, studio: 'eyes', v: 1 },
    { id: 'clock', n: 1, d: 1.48, b: 2, studio: 'clock', v: 1, min: [58.2, 58.6], fl: [0] },
    { id: 'watch', n: 1, d: 1.36, b: 2, studio: 'watch', v: 2, sec: [53.2, 54.6], press: .55 },
    { id: 'noses', n: 1, d: 1.24, b: 2, studio: 'noses', v: 1, fl: [0] },
    { id: 'eyes', n: 2, d: 1.14, b: 2, studio: 'eyes', v: 2 },
    { id: 'flag', n: 1, d: 1.04, b: 2, studio: 'flag', v: 1, fl: [.52] },
    { id: 'noses', n: 2, d: .76, b: 1, studio: 'noses', v: 2, fl: [0] },
    { id: 'clock', n: 2, d: .66, b: 1, studio: 'clock', v: 2, min: [59.1, 59.3] },
    { id: 'eyes', n: 3, d: .56, b: 1, studio: 'eyes', v: 3 },
    { id: 'noses', n: 3, d: .48, b: 1, studio: 'noses', v: 0, fl: [0] },
    { id: 'eyes', n: 4, d: .5, b: 1, studio: 'eyes', v: 0 },
    { id: 'watch', n: 2, d: 2.8, b: 7, studio: 'watch', v: 4, sec: [57.2, 60], hold: .3 },
    { id: 'run', d: 3.4, wx: 'overcast', hour: 16, grid: true, tick(u, t, dt) {
      c.runStart(lerp(.02, .52, u), dt); const q = c.ents[3]; cam(q.s - 11.5 + u * 3.5, q.lat - 5.2, 1.35 - u * .3, q.s + 1, q.lat - .9, .85, 40); c.flag(sm(u, 0, .12)); shake(.012); return { focus: c.hero, eng: [] }; } },
    { id: 'doors', d: 3.2, wx: 'overcast', hour: 16, grid: true, tick(u, t, dt) {
      c.runStart(lerp(.55, 1.05, u), dt); const a = c.ents[4].car; a.localToWorld(camera.position.set(-5.2 + u * .8, .75, 4.6 - u * 1.2)); a.localToWorld(look.set(0, .72, -.1)); camera.fov = 38; c.gridSmoke(dt); shake(.01 + .03 * sm(u, .6, .9)); return { focus: a, eng: u > .62 ? [[a, 70 + 90 * sm(u, .62, 1) + 25 * Math.sin(t * 17), .5]] : [] }; } },
    { id: 'field', d: 5.6, wx: 'sun', hour: 16.2, tick(u, t, dt) {
      const v = 38 + 30 * sm(u, .45, 1), d = 38 * t + 30 * Math.max(0, t - 2.5) ** 2 / 6.2, s = ROAD - 60 + d;
      for (const [k, ds, lat] of FIELD) { const a = cars[k]; place(a, s + ds + Math.sin(t * .9 + lat * 2) * 1.1, lat + Math.sin(t * 1.4 + ds) * .16, v, dt); exhaust(a, dt, 7, 0xb6bcc6, .13); }
      const sc = ROAD - 60 + 38 * t + 30 - u * 7; cam(sc, -.5, .66 + u * .1, s - 13, .1, .75, 17 + u * 3); shake(.006 + u * .02);
      return { focus: cars.c22, eng: [[cars.c22, 132 + u * 55, 1], [cars.c20, 118 + u * 62, .9], [cars.c6, 158 + u * 48, .8]] }; } },
    { id: 'low', d: 5.8, wx: 'sun', hour: 16.4, tick(u, t, dt) {
      const v = 68, s = ROAD + 190 + v * t;
      const F = [['c22', 0, -1.2], ['c6', -8.5 + t * .9, 1.9], ['c20', -15 + t * 1.2, -2.2], ['c25', -24 + t * 1.7, .5], ['c21', -34 + t * 2, 2.5]];
      for (const [k, ds, lat] of F) { place(cars[k], s + ds, lat + Math.sin(t * 1.8 + ds) * .08, v, dt); }
      const e = sm(u, .15, .85); cam(s + 3.7 - e * 2.2, 1.25 - e * .35, .44, s - 5.5, -1.55, .62, 46); shake(.018);
      return { focus: cars.c22, eng: [[cars.c22, 196 + Math.sin(t * 2.3) * 5, .95], [cars.c6, 232 + u * 18, .75], [cars.c20, 172 + u * 26, .6]] }; } },
    { id: 'away', d: 4.6, wx: 'sun', hour: 18.1, exp: 1.2, title: true, tick(u, t, dt) {
      const v = 56, s = ROAD + 330 - 48 + v * t;
      const F = [['c22', 12, -1], ['c6', 0, 1.9], ['c20', -14, -1.8], ['c25', -30, 1], ['c21', -52, -.6]];
      for (const [k, ds, lat] of F) { place(cars[k], s + ds, lat, v, dt); exhaust(cars[k], dt, 20, 0xc2c6cc, .16); }
      cam(ROAD + 330, -5.4, .5, ROAD + 352 + u * 16, .3, 1.1, 34); shake(.012 * (1 - u));
      return { focus: cars.c6, eng: [[cars.c6, 205, 1], [cars.c20, 184, .9], [cars.c21, 168, .85]] }; } },
  ];
  let TOTAL = 0; for (const s of SHOTS) { s.t0 = TOTAL; TOTAL += s.d; }
  const first = id => SHOTS.find(s => s.id === id), lastWatch = SHOTS.filter(s => s.id === 'watch').pop(), press = SHOTS.find(s => s.press);
  const CUE = { arrive: first('arrive').t0, roofs: first('roofs').t0, rain: first('rain').t0, eyes: first('eyes').t0, run: first('run').t0, silence: first('run').t0 - .55, fire: first('doors').t0 + 2, field: first('field').t0, title: first('away').t0 + 1.9, end: TOTAL,
    press: press.t0 + press.d * press.press, ticks: SHOTS.filter(s => s.studio).map(s => [s.t0, Math.min(s.t0 + s.d, first('run').t0 - .55), s.studio === 'watch' ? .34 : .05]),
    beats: [], flashes: [] };
  for (const s of SHOTS) { for (let k = 0; k < (s.b || 0); k++) { const t = s.t0 + (s === SHOTS.find(q => q.studio) && !k ? .25 : k * s.d / s.b); if (t < CUE.silence - .12) CUE.beats.push(t); } for (const f of s.fl || []) CUE.flashes.push(s.t0 + f); }
  // the jolt on a heartbeat: in fast, easing back out
  const jolt = t => { let a = 9; for (const b of CUE.beats) if (b <= t) a = t - b; return a < .05 ? a / .05 : Math.exp(-(a - .05) * 6.5); };

  // ---------------------------------------------------------------- running it
  const hideAll = () => { rain.visible = false; c.flagman(false); for (const k in cars) cars[k].visible = false; for (const e of extras) e.r.visible = false; for (const e of c.ents) e.car.visible = false; for (const r of c.runners) r.visible = false; c.hero.visible = false; };
  const pre = { };
  function enter(s) {
    hideAll(); c.clearFx();
    if (s.studio) return;
    c.weather(s.wx);
    if (s.grid) { c.flagman(true); c.setupGrid(); c.hero.visible = true; for (const e of c.ents) e.car.visible = true; G.smkA = null; }
    wet(s.wx === 'rain'); run.snap = true;
    if (s.id === 'doors') { c.runStart(.3, 1); c.runStart(.55, 1); }
  }
  const prev = new Map(), camPrev = new THREE.Vector3();
  function engines(list, dt) {
    const out = [];
    camera.getWorldDirection(V); right.crossVectors(V, camera.up).normalize();
    for (const [car, f, loud] of list || []) {
      W.copy(car.position).sub(camera.position); const d = Math.max(1, W.length()), last = prev.get(car);
      const vr = last == null || run.snap || dt < .001 ? 0 : clamp((d - last) / dt, -95, 95); prev.set(car, d);
      const near = 1 / (1 + Math.pow(d / 15, 1.5));
      out.push([f * 340 / (340 + vr), loud * (.07 + .93 * near), clamp(W.dot(right) / d, -.9, .9), .25 + .75 * Math.sqrt(near)]);
    }
    return out;
  }
  function tick(rdt, tm) {
    const Q = run; if (!Q) return;
    const now = performance.now(); let dt = Math.min(.1, (now - Q.last) / 1000); Q.last = now;
    if (Q.hold == null) { const a = Q.snd; if (a && a.ac.state === 'running') { const t = Math.max(0, a.now()); dt = clamp(t - Q.t, 0, .1); Q.t = t; } else Q.t += dt; } else { Q.t = Q.hold; dt = 1 / 30; }
    if (Q.t >= TOTAL) return stop();
    let i = SHOTS.length - 1; while (i > 0 && Q.t < SHOTS[i].t0) i--;
    const s = SHOTS[i], t = Q.t - s.t0, u = clamp(t / s.d, 0, 1);
    if (i !== Q.i) { Q.i = i; enter(s); }
    // fades: up from black at the start, a breath of black before the start, down at the end; a flash of white on some cuts
    let fade = Math.min(sm(Q.t, .05, 1.2), 1 - sm(Q.t, TOTAL - 1.1, TOTAL - .05));
    if (s.id === 'eyes' && s.n === 0) fade *= sm(t, 0, .55);
    if (s.id === 'rain') fade *= 1 - sm(t, s.d - .35, s.d);
    if (s === lastWatch) fade *= 1 - sm(t, s.d - .12, s.d - .02);
    if (s.id === 'run') fade *= sm(t, .08, .3);
    let flash = s.id === 'field' ? .5 * (1 - sm(t, 0, .16)) : 0;
    for (const f of CUE.flashes) if (Q.t >= f) flash = Math.max(flash, .72 * (1 - sm(Q.t, f, f + .15)));
    for (const m of [pass.material, studioGrade]) { m.uniforms.time.value = Q.t; m.uniforms.fade.value = fade; m.uniforms.flash.value = flash; }
    let eng = [];
    const push = s.studio ? .085 * jolt(Q.t) + .045 * u : 0;
    if (s.studio === 'eyes') studio.eyes(studioGrade, s.v, u, Q.t, push);
    else if (s.studio === 'clock') studio.clock(studioGrade, s.v, u, lerp(s.min[0], s.min[1], u), Q.t, push);
    else if (s.studio === 'flag') studio.flag(studioGrade, s.v, u, Q.t, push);
    else if (s.studio === 'noses') studio.noses(studioGrade, s.v, u, Q.t, push);
    else if (s.studio) { const k = clamp(u / (1 - (s.hold || 0)), 0, 1), sec = lerp(s.sec[0], s.sec[1], s.hold ? k : u), p = s.press ? sm(u, s.press - .08, s.press) * (1 - sm(u, s.press + .08, s.press + .2)) : 0; studio.watch(studioGrade, s.v, u, sec, Q.t, p, push); }
    else {
      const info = s.tick(u, t, dt) || {};
      if (!s.grid) c.hero.position.copy((info.focus || c.hero).position);   // the sun's shadows follow the hero's place
      c.world(dt, tm, s.hour, camera, look, s.exp || 1.15);
      eng = engines(info.eng, dt);
      grade.enabled = false; pass.enabled = true; pass.uniforms.res.value.copy(renderer.getDrawingBufferSize(pre.v || (pre.v = new THREE.Vector2())));
      composer.render(); Q.snap = false;
    }
    if (Q.snd && Q.hold == null) Q.snd.engines(Q.t > CUE.silence && Q.t < CUE.run + .1 ? [] : eng, s.music ?? (s.studio ? .8 : 0 + (s.title ? sm(t, 1.4, 3) : .0)));
    const cap = s.title ? '' : s.cap || ''; if (cap !== Q.cap) { Q.cap = cap; Q.capEl.textContent = cap; }
    Q.capEl.style.opacity = Math.max(0, Math.min(1, (t - .35) * 1.6, (s.d - t) * 2.5));
    Q.titleEl.style.opacity = s.title ? sm(t, 1.9, 3) * (1 - sm(Q.t, TOTAL - .7, TOTAL - .1)) : 0;
  }

  function start(done) {
    if (run) return; cast();
    const root = document.createElement('div'); root.id = 'teaser';
    root.style.cssText = 'position:fixed;inset:0;z-index:100;cursor:pointer;touch-action:none;color:#f1e4c4;font-family:"Helvetica Neue",Arial,sans-serif;visibility:visible';
    const div = css => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;right:0;text-align:center;text-shadow:0 1px 8px rgba(0,0,0,.85);' + css; root.appendChild(d); return d; };
    const capEl = div('bottom:max(8%,26px);font-weight:700;font-size:clamp(12px,2.1vw,26px);letter-spacing:.32em');
    const titleEl = div('top:30%;font-family:Georgia,"Times New Roman",serif;font-size:clamp(26px,6vw,84px);letter-spacing:.14em;opacity:0');
    titleEl.innerHTML = 'LES 24 HEURES<br>DU MANS<div style="font:700 clamp(11px,1.5vw,18px) Arial;letter-spacing:.6em;margin-top:1.4em">JUIN 1970</div>';
    const hint = div('top:12px;right:16px;left:auto;font:600 11px Arial;letter-spacing:.14em;opacity:.7'); hint.textContent = matchMedia('(pointer:coarse)').matches ? 'TAP TO SKIP' : 'PRESS SPACE TO SKIP';
    const style = document.createElement('style'); style.textContent = 'body.filming>*:not(canvas):not(#teaser){visibility:hidden!important}body.filming canvas[id]{visibility:hidden!important}'; root.appendChild(style);
    document.body.appendChild(root); document.body.classList.add('filming');
    root.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); });
    root.addEventListener('click', e => { e.stopPropagation(); skip(); });
    c.mute(true); c.setupGrid();
    const old = { weather: G.weather, state: G.state, ratio: composer._pixelRatio };
    G.state = 'film'; composer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    studio.prepare();
    run = { t: 0, i: -1, last: performance.now(), born: performance.now(), snd: makeSound(CUE), done, root, capEl, titleEl, cap: null, old, hold: null };
  }
  function skip() { if (run && performance.now() - run.born > 600) stop(); }
  function stop() {
    const Q = run; if (!Q) return; run = null;
    hideAll(); c.clearFx(); Q.root.remove(); document.body.classList.remove('filming'); Q.snd && Q.snd.close();
    pass.enabled = false; grade.enabled = true; composer.setPixelRatio(Q.old.ratio);
    c.flag(null); c.flagman(true); G.state = Q.old.state; c.weather(Q.old.weather); G.smkA = null; c.setupGrid(); c.hero.visible = true; c.mute(false);
    if (Q.done) Q.done(); else c.title();
  }
  // while the film runs, the keyboard belongs to it: any fresh key press skips, and the game hears nothing
  for (const type of ['keydown', 'keyup']) addEventListener(type, e => { if (!run) return; e.preventDefault(); e.stopImmediatePropagation(); if (type === 'keydown' && !e.repeat) skip(); }, true);
  const b = document.getElementById('teaserBtn'); if (b) b.onclick = e => { e.stopPropagation(); b.blur(); start(null); };

  window.TEASER = {
    total: TOTAL, shots: SHOTS, play: start, stop, cars: () => cars,
    // called as the race is started: true if the film is going to play first (it calls go() when it ends or is skipped)
    first(go) {
      const q = new URLSearchParams(location.search); if (run) return true;
      if ((q.has('go') && !q.has('film')) || q.has('auto') || q.has('render')) return false;   // film=1: a go link made by the game's own track choice
      start(go); return true;
    },
    // testing: hold the film still at second t (seek(null) lets it run again)
    seek(t) { if (!run) start(null); run.hold = t; },
  };
  return { tick, studio, studioGrade, get on() { return !!run; } };
}
