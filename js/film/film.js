// The opening film before each Le Mans race, following the owner's three storyboard pages panel by panel, in their order:
// A, the drive to Le Mans in the grey 911; B, before the race; C, pre-start and engine ignition. Staged in the game's own
// world and in small sets of its own, and photographed like Ektachrome.
// Space skips it (so does any other key, or a tap). game.js hands over the engine (c) and calls tick() while it runs.
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { clone as skinnedClone } from 'three/addons/utils/SkeletonUtils.js';
import { filmShader } from './look.js';
import { makeStudio } from './studio.js';
import { makeSound } from './sound.js';
import { head, helmet, sitter, phys, mesh } from './people.js';
import { porsche, driver, plume, townSet, countrySet, radioSet, switchSet, wideWheel, camera35, pennant } from './props.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const R = (a, b) => a + Math.random() * (b - a);

export function makeFilm(c) {
  const { scene, camera, renderer, composer, grade, at, G, wx } = c;
  const look = new THREE.Vector3(), V = new THREE.Vector3(), W = new THREE.Vector3(), right = new THREE.Vector3();
  const pass = new ShaderPass(filmShader()); pass.enabled = false; composer.addPass(pass);
  const studioGrade = new THREE.ShaderMaterial({ ...filmShader(), depthTest: false, depthWrite: false });
  const studio = makeStudio(renderer, c.swFace, () => [
    c.mk({ base: '#eeeae0', nose: '#eeeae0', edge: '#c4281c', stripe: '#c4281c', num: '25', soot: .2, empty: 1, helmet: '#b3241c', model: 'lh' }),
    c.mk({ base: '#b3201a', band: '#b3201a', num: '6', soot: .25, empty: 1, helmet: '#d8d2c0', rim: 'gold', model: 'f512' }),
    c.mk({ ...c.GULF20, model: 'k', empty: 1 })]);   // its own three cars for the close shot of the noses
  let run = null;

  // ---------------------------------------------------------------- the cast
  let cars = null, extras = [], P = null, SET = null;
  const BRIDGE = 345 * c.SEG, GRID = 150 * c.SEG, PITS = 118 * c.SEG;
  const WRECK = 215 * c.SEG;
  // which sign of lat is the driver's left
  const LEFT = (() => { at(PITS, 0, 0, V); at(PITS, 1, 0, W); const n = W.clone().sub(V); at(PITS + 2, 0, 0, W); const f = W.sub(V); return Math.sign(n.x * f.z - n.z * f.x) || 1; })();
  const heading = s => { at(s + 1, 0, 0, V); at(s - 1, 0, 0, W); return Math.atan2(V.x - W.x, V.z - W.z); };
  // stand a thing on the ground at s along the lap, lat across it, turned face from the way the race runs
  function put(o, s, lat, face = 0, y = 0) { at(s, lat, y, o.position); o.rotation.set(0, heading(s) + face, 0); o.visible = true; o.updateMatrixWorld(); return o; }
  // another figure made from one of the pit crew: new cloth, and if wanted a cap, a camera or a head of his own
  function figure(o) {
    const src = c.CREW[o.i ?? 0], k = skinnedClone(src), a = [], b = []; src.traverse(x => a.push(x)); k.traverse(x => b.push(x));
    const m = x => b[a.indexOf(x)];
    k.legs = src.legs.map(l => { const n = m(l); n.kn = m(l.kn); n.ft = m(l.ft); return n; });
    k.arms = src.arms.map(l => { const n = m(l); n.el = m(l.el); n.hd = m(l.hd); return n; });
    k.tor = m(src.tor); k.chest = m(src.chest); k.head = m(src.head); k.size = src.size.clone().multiplyScalar(o.k || 1);
    k.J = src.J.map(m); k.traverse(x => { x.frustumCulled = false; });
    if (o.top != null) { const skins = []; k.traverse(x => { if (x.isSkinnedMesh) skins.push(x); });
      const cloth = col => new THREE.MeshStandardMaterial({ color: col, roughness: .86 }), top = cloth(o.top), low = cloth(o.low ?? o.top);
      skins.forEach((x, n) => { x.material = n === 1 || n === 2 ? low : top; }); }
    if (o.head) { for (const x of k.head.children) x.visible = false; o.head.position.set(0, .112, 0); k.head.add(o.head); }
    if (o.kepi) { const dk = phys({ color: 0x10142a, roughness: .7 }), g = new THREE.Group(); g.position.set(0, .185, -.005); g.rotation.x = -.08; k.head.add(g);
      mesh(new THREE.CylinderGeometry(.104, .099, .085, 28), dk, 0, .015, 0, g); mesh(new THREE.TorusGeometry(.1, .006, 6, 32), phys({ color: 0xc9a54a, metalness: .8, roughness: .35 }), 0, -.014, 0, g).rotation.x = Math.PI / 2;
      mesh(new THREE.CylinderGeometry(.1, .1, .012, 24, 1, false, -1.1, 2.2), phys({ color: 0x08080a, roughness: .3 }), 0, -.026, .035, g); }
    if (o.band) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.066, .062, .075, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8a21e, roughness: .7, side: THREE.DoubleSide })); t.position.y = -.14; k.arms[1].add(t); }
    if (o.cam) { const q = camera35(); q.position.set(0, .475, .27); k.chest.add(q); }
    k.o = o; k.visible = false; scene.add(k); extras.push(k); return k;
  }
  // pose a figure and stand it there. face: turned from the race direction. y: lift
  function person(r, s, lat, face, mode, t, o = {}) {
    const { legPose, armPose, zeroPose } = c; r.visible = true; r.scale.copy(r.size); zeroPose(r);
    const [L, Rl] = r.legs, [aR, aL] = r.arms, i = o.n ?? extras.indexOf(r), ph = t * (mode === 'walk' || mode === 'push' || mode === 'roll' ? 5.2 : 1.2) + i * 2.1, S = Math.sin(ph); let dep = .92;
    const gait = (a, b) => Math.max(legPose(L, -a * S, b + .55 * Math.max(0, Math.cos(ph))), legPose(Rl, a * S, b + .55 * Math.max(0, -Math.cos(ph))));
    if (mode === 'walk') { dep = gait(.4, .1); armPose(aR, .32 * S, -.12, -.3); armPose(aL, -.32 * S, .12, -.3); r.tor.rotation.x = .05; r.chest.rotation.y = .08 * S; }
    else if (mode === 'push') { dep = gait(.34, .45); r.tor.rotation.x = .62; r.chest.rotation.x = .18; r.head.rotation.x = -.62; armPose(aR, -1.35, -.08, -.18); armPose(aL, -1.35, .08, -.18); }
    else if (mode === 'roll') { dep = gait(.3, .5); r.tor.rotation.x = .72; r.chest.rotation.x = .22; r.head.rotation.x = -.55; armPose(aR, -1.0, -.02, -.3); armPose(aL, -1.25, -.04, -.2); }
    else if (mode === 'lean') { dep = legPose(L, -.35, .55); legPose(Rl, -.1, .3); r.tor.rotation.x = .72 + .03 * S; r.chest.rotation.x = .28; r.head.rotation.x = -.5; armPose(aR, -1.3, -.1, -.5); armPose(aL, -1.1, .15, -.7); }
    else if (mode === 'photo') { dep = Math.max(legPose(L, -.22, .34), legPose(Rl, .14, .1)); r.tor.rotation.x = .1; r.head.rotation.x = .14; r.chest.rotation.y = .06 * S; armPose(aR, -.78, .06, -1.95, -.12); armPose(aL, -.78, -.06, -1.95, .12); }
    else if (mode === 'ears') { dep = Math.max(legPose(L, -.16, .3), legPose(Rl, .08, .12)); r.tor.rotation.x = .2; r.head.rotation.x = .18; armPose(aR, -.55, -.62, -2.5, .25); armPose(aL, -.55, .62, -2.5, -.25); }
    else if (mode === 'flag') { dep = Math.max(legPose(L, -.06, .08), legPose(Rl, .08, .02)); armPose(aR, -1.0, -.28, -.45); armPose(aL, .08, .16, -.2); r.head.rotation.y = -.15; }
    else { dep = Math.max(legPose(L, -.03 * S, .05), legPose(Rl, 0, .02)); r.tor.rotation.z = .03 * S; r.head.rotation.y = .5 * Math.sin(ph * .47); armPose(aR, -.03, -.13, -.22); armPose(aL, mode === 'hips' ? .3 : -.04, mode === 'hips' ? .6 : .13, mode === 'hips' ? -1.1 : -.25); }
    at(s, lat, 0, r.position); r.position.y += (dep - .92) * r.size.y + (o.y || 0); r.rotation.set(0, heading(s) + face, 0);
    return r;
  }
  function cast() {
    if (cars) return;
    const mk = o => { const car = c.mk(o); car.visible = false; return car; }, seat = (car, d) => { car.add(d); return d; };
    const road = porsche(c.shine, 'slate'), blue = porsche(c.shine, 'bleu'); scene.add(road, blue); road.visible = blue.visible = false;
    road.man = seat(road, driver({ nod: .05 }));
    blue.man = seat(blue, driver({ turn: .85, nod: .06 }));
    // the final beat: the same man in his white helmet
    { const h = head({ hair: '#2e1d12', brow: '#2a1a10', age: .65, seed: 5, hairy: false }); h.add(helmet('#eeebe2', '#e0612a'));
      const d = sitter({ head: h, top: '#e6e2d6', sheen: '#ffffff', glove: '#d9d2c0', holes: false, nod: .09, lean: -.06,
        hands: [{ at: [-.14, .31, .31], dir: [.18, .62, .75], up: [-.85, .1, .35], elbow: [-.26, .15, .13] }, { at: [.15, .31, .31], dir: [-.18, .62, .75], up: [.85, .1, .35], elbow: [.27, .15, .13] }] });
      d.position.set(.33, .498, -.2); blue.add(d); blue.racer = d; }
    cars = {
      road, blue,
      c20: mk({ ...c.GULF20, model: 'k' }), c21: mk({ ...c.GULF, num: '21', logos: 'gulf', rim: 'black', model: 'k' }), c22: mk({ ...c.GULF, num: '22', logos: 'gulf', rim: 'black', model: 'k' }),
      c6: mk({ base: '#a8231b', band: '#f3efe2', num: '6', soot: .3, helmet: '#d8d2c0', rim: 'gold', model: 'f512' }),
      c8: mk({ base: '#b3241c', nose: '#f3efe2', edge: '#f3efe2', num: '8', soot: .3, helmet: '#1a1a1a', model: 'f512' }),
      c25: mk({ base: '#eeeae0', nose: '#c4281c', edge: '#c4281c', stripe: '#c4281c', num: '25', soot: .2, helmet: '#b3241c', model: 'lh' }),
      c3: mk({ base: '#1f3358', stripe: '#e6e1d0', pin: '#0e1830', num: '3', soot: .3, helmet: '#e3c94a', model: 'lh' }),
    };
  }
  // the props and extra people, made the first time they are wanted
  function sets() {
    if (P) return; cast();
    // people
    const dark = { top: 0x151a2c, kepi: 1 }, grey = { top: 0x343c46, low: 0x2a313a };
    // grown men's faces for the ones the camera comes close to
    const face = i => head({ hair: ['#2a1f18', '#4a3626', '#17130f', '#6a5c4c', '#35261c', '#7d7a74'][i % 6], age: [.45, .6, .35, .75, .5, .8][i % 6], seed: 11 + i * 7 });
    P = {
      crew: [0, 1, 2, 3].map(i => figure({ i, k: 1, top: [0xa84a16, 0x2b3544, 0xa8a294, 0x6e241c][i], head: face(i) })),
      off: [0, 1, 2, 3].map(i => figure({ ...dark, i: i + 1, band: i % 2 })),
      mech: [0, 1].map(i => figure({ ...grey, i: i + 2, head: face(i + 4) })),
      press: [[0x5a4a30, 0x2c2a28], [0x2a2d33, 0x23242a], [0x8a7a58, 0x34383c], [0x3b4a38, 0x26262a], [0x6a3a2a, 0x2c303a], [0x9a948a, 0x3a3630], [0x26304a, 0x1c1c20], [0x7a5a36, 0x2a2a2c]].map(([top, low], i) => figure({ i: i % 6, top, low, cam: 1 })),
      mill: [[0xb02a1e, 0x23262c], [0x2f4f7a, 0x2a2a2e], [0xd0c8b4, 0x4a4438], [0x30343a, 0x24242a], [0xc8601e, 0x2a3040], [0x56603c, 0x302c28], [0x8c8478, 0x2c2c32], [0x222a48, 0x1e1e24], [0xa8261c, 0x33312c], [0x6c6a66, 0x28282c]].map(([top, low], i) => figure({ i: i % 6, top, low })),
      walker: figure({ i: 1, k: .91, top: 0x0f0f11, low: 0x16161a, head: head({ glasses: true, hair: '#2e1d12', hair2: '#4f3422', brow: '#2a1a10', age: .65, seed: 5 }) }),
      starter: figure({ ...dark, i: 4 }),
      leaner: figure({ i: 3, top: 0x2b3c5c, low: 0x2a3448 }),
      flag: pennant(), wheel: wideWheel(.37, .4), balloon: new THREE.Mesh(new THREE.SphereGeometry(.26, 32, 22), phys({ color: 0x8e1410, roughness: .42, clearcoat: .6 })), lid: new THREE.Group(),
    };
    { const h = c.CREW[0].head; void h; const hm = helmet('#1f3f8a', '#e8e2d2'); hm.traverse(x => { if (x.isMesh && x.material.color.getHex() === 0xd9d6cc) x.visible = false; }); P.helm = hm; }
    scene.add(P.flag, P.wheel, P.balloon, P.helm); for (const k of ['flag', 'wheel', 'balloon', 'helm']) P[k].visible = false;
    P.smoke = plume(scene, { n: 130, color: 0x141216, life: 4, rise: [.25, .95, -.2], spread: .6, from: .4, to: 3.4, op: .92, grow: .3, seed: 22 });
    P.smoke2 = plume(scene, { n: 70, color: 0x3a363e, life: 4.6, rise: [-.55, .8, -.45], spread: 1.1, from: .5, to: 3, op: .6, grow: .75, seed: 27 });
    P.fire = plume(scene, { n: 90, color: 0xff7a1c, life: .9, rise: [-.8, 2.6, 0], spread: 1.5, from: .8, to: 1.6, op: .75, grow: .8, add: true, seed: 31 });
    P.core = plume(scene, { n: 45, color: 0xffd25a, life: .6, rise: [-.5, 1.8, 0], spread: .9, from: .5, to: 1.0, op: .7, grow: .4, add: true, seed: 37 });
    P.soot = plume(scene, { n: 140, color: 0x0e0c0e, life: 3.4, rise: [-1.5, 1.25, 0], spread: 1.1, from: .9, to: 4.6, op: .94, grow: .5, seed: 41 });
    P.haze = plume(scene, { n: 70, color: 0xd4d6da, life: 2.6, rise: [0, .45, -1.1], spread: 1.2, from: .35, to: 2.2, op: .42, grow: .55, seed: 53 });
    for (const k of ['smoke', 'smoke2', 'fire', 'core', 'soot', 'haze']) P[k].visible = false;
  }
  const smokeAt = (k, x, y, z, t) => { const q = P[k]; q.visible = true; q.position.set(x, y, z); q.tick(t); };
  const smokeOn = (k, car, lx, ly, lz, t) => { car.localToWorld(V.set(lx, ly, lz)); smokeAt(k, V.x, V.y, V.z, t); };
  const ownSets = () => SET || (SET = { town: townSet(c.renderer, c.shine), country: countrySet(c.renderer, c.shine), radio: radioSet(studio.env()), switches: switchSet(studio.env()) });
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

  // ---------------------------------------------------------------- the shots, one for each panel
  const cam = (s, lat, h, ls, llat, lh, fov) => { at(s, lat, h, camera.position); at(ls, llat, lh, look); camera.fov = fov; };
  // a camera fixed to a car: from and look in the car's own space (x to its left, z ahead)
  const rig = (car, from, to, fov) => { car.updateMatrixWorld(); car.localToWorld(camera.position.set(...from)); car.localToWorld(look.set(...to)); camera.fov = fov; };
  const shake = a => { const t = run.t; look.x += (Math.sin(t * 37) + Math.sin(t * 61)) * a; look.y += (Math.sin(t * 43) + Math.sin(t * 29)) * a * .7; camera.position.y += Math.sin(t * 53) * a * .12; };
  // the 911 on the road, with its man at the wheel
  function nine(s, lat, v, dt, o = {}) { const a = cars.road; place(a, s, lat * LEFT, v, dt, o); a.roll(v * dt); a.view(!!o.inside); a.man.visible = true; a.man.head.rotation.y = o.turn || 0; return a; }
  // a car standing or being pushed on the pit straight: lat is positive to the left of the race direction
  const park = (k, s, lat, yaw, dt = 0, v = 0) => { const a = cars[k]; place(a, s, lat * LEFT, v, dt, { yaw }); return a; };
  const man = (r, s, lat, face, mode, t, o) => person(r, s, lat * LEFT, face, mode, t, o);
  // people strolling behind a scene: n of them spread between two depths
  const mingle = (s, latA, latB, ds, n, t, seed = 0) => { for (let i = 0; i < n; i++) { const r = P.mill[(i + seed) % P.mill.length], f = (i * .618 + seed * .13) % 1; man(r, s + (f - .5) * ds + ((i % 3) - 1) * t * .25, latA + (latB - latA) * ((i * .381 + .2) % 1), (i % 3 - 1) * 1.7 + .4, i % 3 === 1 ? 'hips' : i % 3 ? 'walk' : 'stand', t, { n: i + seed }); } };
  const wheeled = (t, dt, u, B) => {   // B1 and C1: cars wheeled out into the pit and grid lane
    const s = PITS, v = .8, d = v * t;
    const a = park('c22', s - 9.5 + d, -3.6, .12, dt, v), q = heading(s - 9.5 + d);
    man(P.crew[0], s - 12.2 + d, -3.0, .12, 'push', t); man(P.crew[1], s - 12.1 + d, -4.5, .12, 'push', t); man(P.crew[2], s - 9.3 + d, -2.25, .1, 'lean', t); man(P.crew[3], s - 9 + d, -5.1, .1, 'push', t); void q;
    park('c6', s - 13.5 + d * .5, 1.2, .2); park('c8', s - 23, 1.9, .3); park('c3', s - 21, -3.4, .1); park('c25', s - 31, -2.8, .15); park('c20', s - 39, 1.2, .2);
    man(P.off[0], s - 5.2, -6.6, -.5, 'stand', t); man(P.off[1], s - 6.4, 3.3, .45, 'hips', t); man(P.off[2], s - 15, -6.4, .2, 'stand', t); man(P.starter, s - 18, 4.2, .5, 'stand', t);
    mingle(s - 26, -7, -5.4, 22, 5, t); mingle(s - 22, 3.8, 6.4, 18, 5, t, 5);
    cam(s + (B ? .2 : -.8) - u * 1.2, B ? .2 * LEFT : -.6 * LEFT, B ? 2.5 - u * .3 : 1.75, s - 15, -1.7 * LEFT, .7, B ? 36 : 33); return { focus: a, eng: [] };
  };
  const crowdRound = (k, t, dt, u) => {   // B3 and C3: photographers and the track crowd round the car
    const s = PITS + 30, a = park(k, s - 9, -1.3, .06);
    const SPOT = [[-3.5, -.05, 3.45], [-3.9, -2.95, -2.75], [-5.3, .35, 2.65], [-5.7, -3.45, -2.25], [-7.7, .75, 2.0], [-8.2, -3.75, -1.75], [-3.1, -2.35, -2.95], [-10.4, .55, 1.3]];
    SPOT.forEach(([ds, lat, face], i) => man(P.press[i], s + ds + Math.sin(t * .7 + i) * .05, lat, face, 'photo', t, { y: i === 6 ? -.3 : i < 2 ? -.06 : 0 }));
    mingle(s - 15, -6.4, 3.6, 7, 10, t); man(P.crew[0], s - 13.5, -.4, .2, 'stand', t); man(P.crew[1], s - 13, -2.6, -.3, 'hips', t); man(P.off[0], s - 12.4, 2.6, .5, 'stand', t); man(P.off[1], s - 12.6, -5.4, -.4, 'stand', t);
    cam(s - u * 1.1, -1.35 * LEFT, 1.95 - u * .2, s - 10, -1.3 * LEFT, .82, 33 - u * 2); return { focus: a, eng: [] };
  };
  const LINE = ['c22', 'c6', 'c8', 'c25', 'c3', 'c21', 'c20'];
  const SH = {
    A1: { d: 5.4, cap: 'JUNE 1970 · THE ROAD TO LE MANS', own: 'country', shot: 'drive', eng: () => [[null, 66, .34]] },
    A2: { d: 4.2, own: 'country', shot: 'cab', eng: () => [[null, 60, .24]] },
    A3: { d: 4.4, own: 'town', shot: 'enter', eng: u => [[null, 52 - u * 8, .2]] },
    A4: { d: 4.8, own: 'town', shot: 'smoke', eng: u => [[null, 38 + 22 * Math.sin(u * 20) * (1 - u), .4]] },
    A5: { d: 4.6, own: 'town', shot: 'cab', eng: u => [[null, 33 + Math.sin(u * 40), .16]] },
    A6: { d: 4.4, own: 'radio', close: false, eng: () => [[null, 58, .14]] },
    A7: { d: 4.4, own: 'country', shot: 'turn', eng: () => [[null, 62, .2]] },
    A8: { d: 4.4, own: 'country', shot: 'poplars', eng: u => [[null, 70 + u * 16, .2 + u * .35]] },
    A9: { d: 4.8, wx: 'overcast', hour: 11, exp: 1.45, tick(u, t, dt) {
      const a = nine(BRIDGE - 192 + t * 10, -.9, 11, dt, { inside: true }); rig(a, [.0, 1.15, -.81 + u * .12], [.13, 1.11, 2.4], 41 - u * 5); return { focus: a, eng: [[a, 58 - u * 8, .3]] }; } },
    B1: { d: 4.4, wx: 'overcast', hour: 13.4, exp: 1.15, tick(u, t, dt) { return wheeled(t, dt, u, true); } },
    B2: { d: 3.8, wx: 'overcast', hour: 13.6, exp: 1.2, tick(u, t, dt) {
      const a = nine(BRIDGE - 112 + t * .7, .6, .7, dt, { inside: true, yaw: -1.02 }); mingle(BRIDGE - 101, 5.4, 8.2, 17, 10, t); man(P.off[0], BRIDGE - 108, 4.6, 2.2, 'stand', t);
      rig(a, [-1.75, 1.22, -.5 + u * .12], [.33, 1.11, .2], 31); return { focus: a, eng: [[a, 36, .12]] }; } },
    B3: { d: 3.8, wx: 'overcast', hour: 13.9, exp: 1.15, fl: [.5, 1.35, 1.6, 2.7], tick(u, t, dt) {
      const o = crowdRound('c21', t, dt, u); camera.updateMatrixWorld(); camera.lookAt(look); camera.updateMatrixWorld(); camera.localToWorld(P.balloon.position.set(1.12 - u * .05, .58 + Math.sin(t * 2) * .01, -2.3)); P.balloon.visible = true; return o; } },
    B4: { d: 4.2, wx: 'overcast', hour: 14.2, exp: 1.15, tick(u, t, dt) {
      const s = PITS + 8, a = park('c22', s - 8.5, -3.2, .3);
      smokeOn('smoke', a, -.2, .55, -2.15, t + 7); smokeOn('smoke2', a, -.5, .6, -2.2, t + 9);
      man(P.crew[0], s - 6.6, -6.2, -.9, 'stand', t); man(P.crew[1], s - 8.8, -5.9, -1.2, 'hips', t); man(P.mech[0], s - 4.8, -6.5, -.6, 'lean', t); man(P.crew[2], s - 10.4, 1.4, 2.4, 'stand', t); man(P.crew[3], s - 13.5, .4, 2.9, 'hips', t); man(P.off[0], s - 7.2, 2.2, 1.9, 'stand', t);
      park('c6', s - 21, -1.2, .1); mingle(s - 20, -6.8, 3, 12, 8, t, 2);
      cam(s + .4 - u * 1.1, -.9 * LEFT, 1.7, s - 9, -2.7 * LEFT, 1.15, 35); return { focus: a, eng: [[a, 34 + 26 * Math.max(0, Math.sin(t * 3.7)) ** 8, .4]] }; } },
    B5: { d: 3.4, own: 'radio', close: true, eng: () => [] },
    B6: { d: 2.1, wx: 'overcast', hour: 15, exp: 1.05, fl: [0], tick(u, t, dt) {
      const s = WRECK + t * 3.4, a = park('c20', s, 6.4, .22 - u * .08, dt, 9);
      smokeOn('fire', a, -.1, .8, -1.25, t + 3); smokeOn('core', a, 0, .8, -1.1, t + 2); smokeOn('soot', a, -.1, 1.7, -1.9, t + 5);
      cam(WRECK + 11.5, -1.4 * LEFT, 1.05, s - 1.6, 5.8 * LEFT, 1.5, 36); shake(.05 * (1 - u * .5)); return { focus: a, eng: [] }; } },
    B7: { d: 2.4, black: true },
    B8: { d: 4.0, wx: 'overcast', hour: 14.6, exp: 1.18, tick(u, t, dt) {
      const s = PITS - 20, v = .75, d = s - 6.6 + v * t;
      const q = park('c6', d, -.5 * LEFT, .06, dt, v);   // owner 2026-12-05: no single-seater (it is not in the race): the crew push one of the red cars into place
      man(P.mech[0], d + .35, .85, -.28, 'push', t); man(P.mech[1], d - .9, -1.95, .25, 'push', t); man(P.crew[0], d - 2.8, -.4, .1, 'push', t);
      park('c3', s - 15, -4.6, .1); park('c25', s - 14, 2.6, .3); man(P.off[0], s - 10, -5.8, -.4, 'stand', t); man(P.crew[1], s - 11, 4.2, .8, 'stand', t); mingle(s - 17, -7, 5, 12, 9, t, 4);
      cam(s + 1.5 - u * .5, -.35 * LEFT, 1.5, s - 6.5, -.55 * LEFT, .66, 35); return { focus: q, eng: [] }; } },
    B9: { d: 4.0, wx: 'overcast', hour: 14.8, exp: 1.18, tick(u, t, dt) {
      const s = PITS + 62, v = .85, d = s - 4.6 + v * t;
      const w = put(P.wheel, d, -.55 * LEFT, .5, .37); w.rotation.order = 'YXZ'; w.rotation.x = v * t / .37;
      const f = .5; man(P.mech[0], d - Math.cos(f) * .62 + .08, -.55 - Math.sin(f) * .62 - .22, f + .12, 'roll', t);
      man(P.crew[0], s - 10, -6.6, -.7, 'stand', t); man(P.crew[1], s - 11.5, -5.8, .2, 'lean', t); man(P.mech[1], s - 14, -6.7, 1, 'hips', t); park('c8', s - 17, -4.2, .15); man(P.crew[2], s - 21, 2.2, 2.4, 'walk', t); mingle(s - 22, -7, 4.5, 14, 7, t, 1);
      cam(s - 1.35 - u * .2, .8 * LEFT, .66, d - .5, -.75 * LEFT, .84, 40); return { focus: w, eng: [] }; } },
    C1: { d: 4.2, wx: 'overcast', hour: 15.4, exp: 1.15, tick(u, t, dt) { return wheeled(t + 2.4, dt, u, false); } },
    C2: { d: 4.4, wx: 'overcast', hour: 15.5, exp: 1.15, tick(u, t, dt) {
      LINE.forEach((k, i) => park(k, GRID + 7.4 + i * 4.7, 3.3 - i * .62, 3.78));
      man(P.off[0], GRID + 17, -3.6, 1.2, 'stand', t); man(P.off[1], GRID + 24, -4.8, .6, 'hips', t); man(P.crew[0], GRID + 30, -4.6, 1.8, 'walk', t); man(P.crew[1], GRID + 41, -3.4, 1.4, 'stand', t); mingle(GRID + 30, 6.4, 8.2, 40, 10, t);
      cam(GRID - .6 + u * 1.7, -.2 * LEFT, .56 + u * .05, GRID + 16, .55 * LEFT, 1.45, 37); return { focus: cars.c22, eng: [] }; } },
    C3: { d: 3.8, wx: 'overcast', hour: 15.6, exp: 1.15, fl: [.3, .75, 1.7, 2.25, 2.4, 3.1], tick(u, t, dt) { return crowdRound('c22', t, dt, u); } },
    C4: { d: 4.6, wx: 'overcast', hour: 15.7, exp: 1.2, tick(u, t, dt) {
      const s = PITS + 46, v = .92, d = s - 6.8 + v * t, a = park('c22', s - 6.9, -2.35, .26);
      const m = man(P.walker, d, .15, 0, 'walk', t, { n: 0 });
      c.armPose(m.arms[1], -.06, .24, -.42); m.chest.rotation.y *= .4; m.head.rotation.set(0, 0, 0);
      m.updateMatrixWorld(true); m.arms[1].hd.getWorldPosition(V); P.helm.visible = true; P.helm.position.set(V.x, V.y - .13, V.z); P.helm.rotation.set(0, heading(d) + .9, .25);
      man(P.crew[0], s - 10.5, -5.8, -.4, 'stand', t); man(P.crew[1], s - 12.5, -4.6, .5, 'lean', t); man(P.crew[2], s - 9.8, -6.6, .3, 'hips', t); man(P.off[0], s - 13, 2.8, .5, 'stand', t); man(P.mech[0], s - 11, -6.1, 1.4, 'stand', t);
      park('c6', s - 18, 1.8, .2); mingle(s - 20, -7.2, 5.4, 14, 10, t, 3);
      cam(s + .2 - u * .2, -.1 * LEFT, 1.28, d - .8, -.5 * LEFT, 1.02, 34); return { focus: m, eng: [] }; } },
    C5: { d: 3.8, wx: 'overcast', hour: 15.8, exp: 1.22, b: 3, tick(u, t, dt) {
      const a = cars.blue; place(a, GRID + 14, 1.4 * LEFT, 0, dt, { yaw: .1 }); a.view(true); a.man.visible = true; a.racer.visible = false; a.man.head.rotation.y = .85 + .12 * sm(u, .2, .7);
      mingle(GRID + 9, -7.4, -4.2, 16, 10, t, 1); man(P.off[0], GRID + 12, -3.2, 1.5, 'stand', t); man(P.crew[0], GRID + 8.4, -3.8, .9, 'hips', t);
      rig(a, [2.15 - u * .22, 1.2, .98 - u * .1], [.28, 1.04, -.1], 28); return { focus: a, eng: [] }; } },
    C6: { d: 3.6, own: 'switches', b: 3, eng: u => u > .7 ? [[null, 46 + (u - .7) * 120, .3 * (u - .7) / .3]] : [] },
    C7: { d: 3.8, wx: 'overcast', hour: 15.9, exp: 1.15, b: 4, tick(u, t, dt) {
      const s = GRID - 40, f = man(P.starter, s + 5.6, 1.35, -.06, 'flag', t);
      f.updateMatrixWorld(true); f.arms[0].hd.getWorldPosition(V); P.flag.visible = true; P.flag.position.set(V.x, V.y - .42, V.z); P.flag.rotation.set(0, heading(s) + Math.PI, 0); P.flag.rotateZ(-.62); P.flag.translateY(-.05); P.flag.wave(t);
      man(P.off[0], s + 6.8, -2.0, 2.5, 'stand', t); man(P.off[1], s + 6.1, -2.9, 2.9, 'hips', t); man(P.off[2], s + 8.4, 3.5, -2.2, 'stand', t);
      park('c25', s + 19, .1, Math.PI + .04); park('c8', s + 31, 3.1, 3.85); park('c3', s + 38, 2.5, 3.85); mingle(s + 30, -7.4, -5.4, 34, 10, t, 6);
      cam(s + u * .9, -.35 * LEFT, 1.62, s + 14, -.25 * LEFT, 1.2, 36); return { focus: f, eng: [] }; } },
    C8: { d: 3.9, wx: 'overcast', hour: 16, exp: 1.25, b: 5, tick(u, t, dt) {
      const s = GRID + 14, a = cars.blue; place(a, s, 1.4 * LEFT, 0, dt); a.view(true); a.man.visible = false; a.racer.visible = true;
      a.updateMatrixWorld(); const q = a.localToWorld(new THREE.Vector3(1.25, 0, -.12)); const r = person(P.leaner, s - .12, 1.4 * LEFT, -Math.PI / 2 - .12, 'lean', t); r.position.x = q.x; r.position.z = q.z; r.tor.rotation.x = .86; r.head.rotation.x = -.45;
      mingle(s - 12, -3, 6, 12, 8, t, 4);
      rig(a, [.12, 1.34, 3.05 - u * .75], [.4, 1.05, -.2], 27 - u * 2); return { focus: a, eng: [] }; } },
    C9: { d: 6.0, wx: 'overcast', hour: 16, exp: 1.12, title: true, tick(u, t, dt) {
      const v = 15 * sm(u, .62, 1), s = GRID - 5 + 15 * 6 * .38 * Math.max(0, u - .62) ** 2 / .76, a = park('c22', s, 0, 0, dt, v);
      const rev = 70 + 110 * sm(u, .02, .25) + 45 * Math.max(0, Math.sin(t * 5.3)) ** 3 * (1 - sm(u, .6, .75)) + v * 5;
      exhaust(a, dt, 34, 0xc9ccd0, .3); smokeOn('haze', a, 0, .25, -2.5, t);
      man(P.press[0], GRID - 8.6, 2.25, .2, 'ears', t); man(P.press[5], GRID - 6.4, 3.2, -.5, 'ears', t); man(P.mill[3], GRID - 4.6, -2.7, .35, 'ears', t); man(P.crew[0], GRID - 2.5, -3.6, .9, 'ears', t); man(P.mill[6], GRID - .5, 3.5, -1.1, 'ears', t);
      man(P.off[0], GRID + 1.5, -4.2, 1.2, 'stand', t); man(P.mill[1], GRID + 3, 4.1, -1.3, 'ears', t);
      park('c6', GRID + 8, -2.9, .35); park('c8', GRID + 14, -3.4, .35); park('c3', GRID + 19, 3.2, -.2); mingle(GRID + 16, -7, 6.5, 22, 7, t, 2);
      cam(GRID - 12.4 + u * .5, .05 * LEFT, 1.05, GRID + 2, 0, 1.02, 33); shake(.006 + .012 * sm(u, 0, .3)); return { focus: a, eng: [[a, rev, .95], [cars.c6, rev * .8, .5], [cars.c8, rev * 1.13, .45]] }; } },
    // the title card: an original 1971-style French film poster, over a montage of the race shots cut from the film's own scenes
    D1: { d: 10.5, mont: true },
  };
  // the montage: [shot, where in it to start (0..1), how long the cut lasts]. Quick cuts first, then slower ones behind the poster
  const MONT = [['C9', .8, .45], ['C2', .55, .42], ['C8', .45, .42], ['C3', .35, .4], ['B1', .55, .42], ['C5', .4, .5], ['C9', .62, 1.4], ['C2', .2, 1.4], ['C8', .15, 1.4], ['C4', .4, 1.5], ['C9', .72, 9]];
  const POSTER = 2.5;   // seconds into D1 when the poster comes down over the pictures
  function montage(t) { let a = 0; for (let k = 0; k < MONT.length; k++) { const [id, u0, d] = MONT[k]; if (t < a + d || k === MONT.length - 1) return { k, id, tc: t - a, t: u0 * SH[id].d + (t - a), fast: d < 1 }; a += d; } }
  const SHOTS = Object.keys(SH).map(id => Object.assign(SH[id], { id }));
  let TOTAL = 0; for (const s of SHOTS) { s.t0 = TOTAL; TOTAL += s.d; }
  const T0 = id => SH[id].t0;
  const CUE = { road: 0, van: T0('A4'), cab: T0('A5'), radio: T0('A6'), music: T0('A7') + .5, grid: T0('B1'), set: T0('B5'), fire: T0('B6'), black: T0('B7'), back: T0('B8'), heart: T0('C5'), switches: T0('C6'), silence: T0('C9') - .75, roar: T0('C9'), poster: T0('D1') + POSTER, end: TOTAL, beats: [], flashes: [] };
  for (const s of SHOTS) { for (let k = 0; k < (s.b || 0); k++) { const t = s.t0 + (k + .15) * s.d / s.b; if (t < CUE.silence - .1) CUE.beats.push(t); } for (const f of s.fl || []) CUE.flashes.push(s.t0 + f); }
  // the jolt on a heartbeat: in fast, easing back out
  const jolt = t => { let a = 9; for (const b of CUE.beats) if (b <= t) a = t - b; return a < .05 ? a / .05 : Math.exp(-(a - .05) * 6.5); };

  // ---------------------------------------------------------------- running it
  const hideFilm = () => { if (!P) return; for (const k in cars) cars[k].visible = false; for (const e of extras) e.visible = false; for (const k of ['flag', 'wheel', 'balloon', 'helm', 'smoke', 'smoke2', 'fire', 'core', 'soot', 'haze']) P[k].visible = false; };
  const hideAll = () => { c.flagman(false); hideFilm(); for (const e of c.ents) e.car.visible = false; for (const r of c.runners) r.visible = false; for (const r of c.CREW) r.visible = false; c.hero.visible = false; };
  function enter(s) {
    hideAll(); c.clearFx();
    if (!s.tick) return;
    c.weather(s.wx); run.snap = true;
  }
  const res = new THREE.Vector2();
  // draw panel s at u (0..1), t seconds into it; clock: running time for the grain; push: a jolt towards the subject
  function draw(s, u, t, dt, tm, clock, push) {
    if (s.black) { renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 1); renderer.clear(); return []; }
    if (s.own) { const S = ownSets(), aspect = innerWidth / innerHeight;
      const o = s.shot ? S[s.own].frame(s.shot, u, t, aspect) : s.own === 'radio' ? S.radio.frame(s.close, u, t, aspect) : S.switches.frame(u, t, aspect);
      studio.shoot(o, studioGrade, push); return s.eng(u); }
    const info = s.tick(u, t, dt) || {};
    c.hero.position.copy((info.focus || c.hero).position);   // the sun's shadows follow the hero's place
    c.world(dt, tm, s.hour, camera, look, s.exp || 1.15);
    const zoom = camera.zoom; camera.zoom = zoom * (1 + push); camera.updateProjectionMatrix();
    const g = grade.enabled, p = pass.enabled; grade.enabled = false; pass.enabled = true; pass.uniforms.res.value.copy(renderer.getDrawingBufferSize(res));
    composer.render(); grade.enabled = g; pass.enabled = p; camera.zoom = zoom; camera.updateProjectionMatrix();
    return info.eng;
  }
  const light = (time, fade, flash) => { for (const m of [pass.material, studioGrade]) { m.uniforms.time.value = time; m.uniforms.fade.value = fade; m.uniforms.flash.value = flash; m.uniforms.old.value = 0; } };
  // the game's own picture on the worn print (the countdown to four o'clock)
  function worn(tm) { const u = pass.uniforms, g = grade.enabled; u.time.value = tm; u.fade.value = 1; u.flash.value = 0; u.old.value = 1; u.res.value.copy(renderer.getDrawingBufferSize(res));
    grade.enabled = false; pass.enabled = true; composer.render(); pass.enabled = false; grade.enabled = g; u.old.value = 0; }
  // for the countdown on the grid: one panel of the storyboard as a cut of its own. u: 0..1 through the panel
  let boarded = null;
  function board(id, u, time, dt, tm, push, flash) {
    sets(); const s = SH[id]; if (run) return;
    run = { t: time, snap: true };
    try {
      if (boarded !== id) { boarded = id; hideAll(); }
      light(time, 1, flash || 0); draw(s, clamp(u, 0, 1), u * s.d, dt, tm, time, push || 0);
    } finally { run = null; }
  }
  function unboard() { if (!boarded) return; boarded = null; hideFilm(); for (const e of c.ents) e.car.visible = true; c.hero.visible = true; c.flagman(true); }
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
    if (i !== Q.i) { Q.i = i; Q.mk = -1; enter(s); }
    // the montage plays other shots of the film, cut by cut
    let ds = s, du = u, dt_ = t, m = null;
    if (s.mont) { m = montage(t); ds = SH[m.id]; dt_ = m.t; du = clamp(dt_ / ds.d, 0, 1); if (m.k !== Q.mk) { Q.mk = m.k; enter(ds); } }
    // fades: up from black at the start, out into the black panel and back, silence before the engines, down at the end
    let fade = Math.min(sm(Q.t, .05, 1.2), 1 - sm(Q.t, TOTAL - 1.1, TOTAL - .05));
    if (s.id === 'B6') fade *= 1 - sm(t, s.d - .3, s.d - .02);
    if (s.id === 'B8') fade *= sm(t, 0, .7);
    let flash = 0;
    for (const f of CUE.flashes) if (Q.t >= f) flash = Math.max(flash, (s.id === 'B6' ? .95 : .62) * (1 - sm(Q.t, f, f + (s.id === 'B6' ? .3 : .15))));
    if (m && m.fast) flash = Math.max(flash, .3 * (1 - sm(m.tc, 0, .09)));   // a white pop on each quick cut
    light(Q.t, fade, flash);
    let list = draw(ds, du, dt_, dt, tm, Q.t, ds.b && !m ? .05 * jolt(Q.t) : 0) || [];
    let eng = ds.own ? list.map(([, f, loud]) => [f, loud, 0, .8]) : engines(list, dt);
    if (m) eng = eng.map(([f, l, p, n]) => [f, l * (Q.t < CUE.poster ? .8 : .4), p, n]);   // the engines step back under the poster's music
    Q.snap = false;
    if (Q.snd && Q.hold == null) { const t_ = Q.t; Q.snd.engines(t_ > CUE.silence && t_ < CUE.roar ? [] : eng, t_ < CUE.fire || t_ > CUE.back ? (t_ < CUE.heart ? 1 : t_ < CUE.roar ? .35 : t_ < CUE.poster ? .8 : 1) : 0); }
    // the poster: comes down over the montage, the lettering printed on after it
    const pt = s.mont ? t - POSTER : -1, P_ = Q.poster;
    P_.wrap.style.opacity = pt < 0 ? 0 : sm(pt, 0, .45) * (1 - sm(Q.t, TOTAL - 1.1, TOTAL - .1));
    if (pt >= 0) { P_.card.style.transform = `scale(${1.05 - .05 * sm(pt, 0, .7)})`; P_.title.style.opacity = sm(pt, .6, 1.1); P_.small.style.opacity = sm(pt, 1.2, 1.8); if (P_.w !== P_.card.clientWidth) P_.fit(); }
    const cap = s.cap || ''; if (cap !== Q.cap) { Q.cap = cap; Q.capEl.textContent = cap; }
    Q.capEl.style.opacity = Math.max(0, Math.min(1, (t - .35) * 1.6, (s.d - t) * 2.5));
    Q.titleEl.style.opacity = s.title ? sm(t, 2.4, 3.2) * (1 - sm(t, s.d - .5, s.d - .05)) : 0;
  }

  // the title card: an original portrait poster in the manner of a French film bill of 1971. Cream stock gone a little yellow,
  // fine grain, a faded photographic panel (the montage shows through it), heavy condensed lettering in vermilion with a
  // slightly mis-registered second ink, and a small LE MANS line. Nothing on it is taken from any real poster.
  function makePoster(root) {
    const el = (p, css, txt) => { const d = document.createElement('div'); d.style.cssText = css; if (txt) d.textContent = txt; p.appendChild(d); return d; };
    const paper = '#e7d8b6', ink = '#21160f', red = '#c23a1d';
    const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .22 0 0 0 0 .12 0 0 0 1.1 -.35'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
    const wrap = el(root, 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none');
    const card = el(wrap, `position:relative;height:min(90vh,124vw);aspect-ratio:.7;overflow:hidden;box-shadow:0 0 0 200vmax rgba(10,7,5,.42),0 14px 50px rgba(0,0,0,.7);font-family:Georgia,"Times New Roman",serif;color:${ink}`);
    // the photographic panel: a hole in the paper, through which the montage runs, washed and lifted like an old print
    const win = el(card, `position:absolute;left:6.5%;right:6.5%;top:31.5%;height:51%;box-shadow:0 0 0 200vmax ${paper},inset 0 0 0 1.5px ${ink}`);
    el(win, 'position:absolute;inset:0;background:rgba(238,214,168,.22);mix-blend-mode:screen');
    el(win, 'position:absolute;inset:0;background:rgba(196,140,84,.28);mix-blend-mode:multiply');
    el(win, `position:absolute;inset:0;opacity:.22;mix-blend-mode:multiply;background:radial-gradient(circle,${ink} 32%,transparent 38%) 0 0/3px 3px`);
    el(card, `position:absolute;left:6.5%;right:6.5%;top:3.2%;display:flex;justify-content:space-between;font:italic 400 2.1cqh Georgia,serif;letter-spacing:.12em`, '').innerHTML = '<span>Juin 1970</span><span>La Sarthe</span>';
    const title = el(card, `position:absolute;left:4%;right:4%;top:7.5%;text-align:center;opacity:0;font-family:Haettenschweiler,"Impact","Arial Narrow",sans-serif;font-weight:900;line-height:.86;color:${red};text-shadow:.045em .03em 0 rgba(28,58,92,.55)`);
    const l1 = el(title, 'white-space:nowrap;letter-spacing:.01em', 'VINGT-QUATRE'), l2 = el(title, 'white-space:nowrap;letter-spacing:.04em', 'HEURES');
    const small = el(card, 'position:absolute;left:6.5%;right:6.5%;bottom:3.2%;text-align:center;opacity:0');
    small.innerHTML = `<div style="display:flex;align-items:center;gap:3%;justify-content:center;font:400 4.4cqh/1 Georgia,'Times New Roman',serif;letter-spacing:.42em;padding-left:.42em"><span style="flex:1;height:1.5px;background:${ink}"></span>LE MANS<span style="flex:1;height:1.5px;background:${ink}"></span></div>`
      + `<div style="margin-top:1.6cqh;font:italic 400 1.75cqh Georgia,serif;letter-spacing:.08em;opacity:.85">vingt-quatre heures de jour, de nuit et de pluie</div>`
      + `<div style="margin:1.4cqh auto 0;width:18%;height:.5cqh;background:linear-gradient(90deg,#2b4a86 33%,#efe6d0 33% 66%,${red} 66%)"></div>`;
    // the stock itself: grain, yellowed edges, two old folds and a few foxing spots, printed over everything
    el(card, `position:absolute;inset:0;background:${grain};opacity:.55;mix-blend-mode:multiply`);
    el(card, 'position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(122,78,30,.32)),radial-gradient(circle at 82% 12%,rgba(140,96,40,.16) 0 2.5%,transparent 4%),radial-gradient(circle at 14% 88%,rgba(140,96,40,.14) 0 2%,transparent 3.5%);mix-blend-mode:multiply');
    el(card, 'position:absolute;inset:0;background:linear-gradient(90deg,transparent 49.8%,rgba(255,250,235,.35) 50%,rgba(60,40,20,.12) 50.3%,transparent 50.6%),linear-gradient(transparent 49.8%,rgba(255,250,235,.3) 50%,rgba(60,40,20,.1) 50.3%,transparent 50.6%)');
    card.style.containerType = 'size';
    const P = { wrap, card, title, small, w: 0,
      fit() { P.w = card.clientWidth; for (const [l, k, f] of [[l1, .17, .9], [l2, .3, .68]]) { l.style.fontSize = P.w * k + 'px'; const sw = l.scrollWidth || 1; l.style.fontSize = P.w * k * P.w * f / sw + 'px'; } } };
    return P;
  }

  function start(done) {
    if (run) return; cast();
    const root = document.createElement('div'); root.id = 'teaser';
    root.style.cssText = 'position:fixed;inset:0;z-index:100;cursor:pointer;touch-action:none;color:#f1e4c4;font-family:"Helvetica Neue",Arial,sans-serif;visibility:visible';
    const div = css => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;right:0;text-align:center;text-shadow:0 1px 8px rgba(0,0,0,.85);' + css; root.appendChild(d); return d; };
    const capEl = div('bottom:max(8%,26px);font-weight:700;font-size:clamp(12px,2.1vw,26px);letter-spacing:.32em');
    const titleEl = div('bottom:11%;font:900 clamp(30px,8.4vw,128px)/1 "Arial Narrow","Roboto Condensed",Impact,sans-serif;letter-spacing:.02em;white-space:nowrap;opacity:0');
    titleEl.textContent = 'LE MANS (1971)';
    const poster = makePoster(root);
    const hint = div('top:12px;right:16px;left:auto;font:600 11px Arial;letter-spacing:.14em;opacity:.7'); hint.textContent = matchMedia('(pointer:coarse)').matches ? 'TAP TO SKIP' : 'PRESS SPACE TO SKIP';
    const style = document.createElement('style'); style.textContent = 'body.filming>*:not(canvas):not(#teaser){visibility:hidden!important}body.filming canvas[id]{visibility:hidden!important}'; root.appendChild(style);
    document.body.appendChild(root); document.body.classList.add('filming');
    root.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); });
    root.addEventListener('click', e => { e.stopPropagation(); skip(); });
    c.mute(true); c.setupGrid();
    const old = { weather: G.weather, state: G.state, ratio: composer._pixelRatio };
    G.state = 'film'; composer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    studio.prepare(); sets(); cars.road.view(false);
    run = { t: 0, i: -1, last: performance.now(), born: performance.now(), snd: makeSound(CUE), done, root, capEl, titleEl, poster, mk: -1, cap: null, old, hold: null };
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

  // built ahead while the title screen is up, a piece at a time, so the film starts at once: the cast, each studio set, the props,
  // then every shader the film will use compiled in the background (it used to be all done after Enter, a freeze of twenty seconds)
  let warming = null;
  function warm(fast) {
    return warming || (warming = (async () => {
      const gap = () => new Promise(r => fast ? r() : setTimeout(r, 60)), steps = [cast, ...[0, 1, 2, 3, 4].map(k => () => studio.step(k)), sets, ownSets];
      for (const f of steps) { if (run) return; f(); await gap(); }
      if (run) return;
      // the film's cars, people and props in the game's own world: shown for a moment so their shaders are made, hidden again before anything is drawn
      for (const k in cars) cars[k].visible = true; for (const e of extras) e.visible = true; for (const k of ['flag', 'wheel', 'balloon', 'helm', 'smoke', 'smoke2', 'fire', 'core', 'soot', 'haze']) P[k].visible = true;
      let p = null; const was = renderer.getRenderTarget(); renderer.setRenderTarget(composer.readBuffer);
      try { p = fast || !renderer.compileAsync ? renderer.compile(scene, camera) : renderer.compileAsync(scene, camera); } finally { renderer.setRenderTarget(was); if (!run) hideFilm(); }
      await Promise.race([p, new Promise(r => setTimeout(r, 4000))]); await gap(); if (run) return;
      // then each shot of the film in the game's world staged once and drawn off screen, so the places it goes (far from the grid) and its people are loaded onto the card as well
      { const was = renderer.getRenderTarget(), cp = camera.position.clone(), cq = camera.quaternion.clone(), cu = camera.up.clone(), fov = camera.fov, zoom = camera.zoom;
        const keep = [c.hero, ...c.ents.map(e => e.car), ...c.runners, ...c.CREW].map(o => [o, o.visible]), hp = c.hero.position.clone();
        for (const s of SHOTS) { if (!s.tick || s.own || s.black) continue; if (run) return;
          run = { t: s.d * .5, snap: true };
          try { s.tick(.5, s.d * .5, 0); camera.updateProjectionMatrix(); camera.lookAt(look); renderer.setRenderTarget(composer.readBuffer); renderer.render(scene, camera); }
          catch (e) { void e; }
          finally { run = null; renderer.setRenderTarget(was); hideFilm(); for (const [o, v] of keep) o.visible = v; c.hero.position.copy(hp); c.flag(null); c.flagman(true);
            camera.position.copy(cp); camera.quaternion.copy(cq); camera.up.copy(cu); camera.fov = fov; camera.zoom = zoom; camera.updateProjectionMatrix(); }
          await gap(); } }
      if (run) return;
      const S = ownSets(), a = innerWidth / innerHeight, own = new Set(), more = [];
      for (const s of SHOTS) if (s.own) { const o = s.shot ? S[s.own].frame(s.shot, 0, 0, a) : s.own === 'radio' ? S.radio.frame(s.close, 0, 0, a) : S.switches.frame(0, 0, a); if (!own.has(o.scene)) { own.add(o.scene); more.push(o); } }
      // and the film's own look, laid over the game's picture
      { const q = new THREE.Scene(), was = renderer.getRenderTarget(); q.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pass.material)); q.children[0].frustumCulled = false;
        renderer.setRenderTarget(null); try { renderer.compile(q, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)); } finally { renderer.setRenderTarget(was); } await gap(); }
      await studio.warm(studioGrade, more, fast);
    })().catch(e => console.warn('film warm-up', e)));
  }

  window.TEASER = {
    total: TOTAL, shots: SHOTS, play: start, stop, cars: () => cars, warm,
    // called as the race is started: true if the film is going to play first (it calls go() when it ends or is skipped)
    first(go) {
      const q = new URLSearchParams(location.search); if (run) return true;
      if ((q.has('go') && !q.has('film')) || q.has('auto') || q.has('render')) return false;   // film=1: a go link made by the game's own track choice
      start(go); return true;
    },
    // testing: hold the film still at second t (seek(null) lets it run again)
    seek(t) { if (!run) start(null); run.hold = t; },
  };
  return { tick, studio, studioGrade, worn, board, unboard, get on() { return !!run; } };
}
