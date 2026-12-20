// Three more macro sets for the heartbeat cuts, photographed by studio.js: the big public clock on its gantry seen from
// below, the starter's silk tricolour, and the noses of two cars on the line with the crowd soft behind them.
import * as THREE from 'three';
import { limb, hand, setHand } from './people.js';
import { handGeo } from '../body.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
function canvasTex(w, h, fn, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const adder = scene => (geo, mat, x = 0, y = 0, z = 0, par = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
function sun(scene, color, k, x, y, z, box) {
  const l = new THREE.DirectionalLight(color, k); l.position.set(x, y, z); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
  Object.assign(l.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: .5, far: 60 }); l.shadow.bias = -.0003; l.shadow.normalBias = .02; l.shadow.radius = 3; scene.add(l); return l;
}
const tube = (pts, r, seg = 60) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V3(...p))), seg, r, 10);
const drift = (camera, t, a) => { camera.position.x += (Math.sin(t * 13) + Math.sin(t * 7.3)) * a; camera.position.y += (Math.sin(t * 17) + Math.sin(t * 5.1)) * a * .8; };

// a packed enclosure of onlookers: only ever seen far out of focus, so shapes and colour are what count
function crowd(scene, { n, x0, x1, z0, z1, y, rise, k = 1, seed = 12 }) {
  const r = seeded(seed), R = (a, b) => a + r() * (b - a), COL = ['#d8d3c6', '#bdb6a6', '#222c48', '#8e2a22', '#a8602c', '#6f747c', '#1a1a1d', '#5e5040', '#46607e', '#a89a78', '#34383c', '#e6e2d8'], SKIN = ['#c98f6f', '#b57a5c', '#dba988', '#8f5f45'], HAIR = ['#241710', '#4a3220', '#8a6a42', '#17110d', '#d8d4cc', '#c4281c', '#1f2c52'];
  const mat = () => new THREE.MeshStandardMaterial({ roughness: .85 }), c = new THREE.Color(), o = new THREE.Object3D();
  const parts = [[new THREE.CapsuleGeometry(.23, .42, 4, 10), 0, 0, COL], [new THREE.SphereGeometry(.125, 12, 10), .62, 0, SKIN], [new THREE.SphereGeometry(.135, 12, 8, 0, 6.2832, 0, 1.5), .66, -.012, HAIR], [new THREE.CapsuleGeometry(.065, .48, 3, 6), .05, 0, COL], [new THREE.CapsuleGeometry(.065, .48, 3, 6), .05, 0, COL]];
  const ms = parts.map(p => { const m = new THREE.InstancedMesh(p[0], mat(), n); m.frustumCulled = false; scene.add(m); return m; });
  for (let i = 0; i < n; i++) {
    const f = r(), x = R(x0, x1), z = lerp(z0, z1, f) + R(-.25, .25), by = y + f * rise + R(-.2, .22), s = k * R(.82, 1.16), coat = COL[r() * COL.length | 0], lean = R(-.12, .12);
    parts.forEach(([, up, fwd, set], j) => {
      const side = j === 3 ? -1 : j === 4 ? 1 : 0; o.position.set(x + (side * .29 - up * lean) * s, by + up * s, z + fwd); o.rotation.set(0, 0, side * .14 + lean); o.scale.set(s, s, s * (j ? 1 : .72)); o.updateMatrix(); ms[j].setMatrixAt(i, o.matrix);
      ms[j].setColorAt(i, c.set(j === 0 || side ? coat : set[r() * set.length | 0]));
    });
  }
}

// an onlooker near enough to read: shirt, tie, white cross-belt, folded or gloved hands, face and cap
function onlooker(scene, o, x, y, z, k = 1, turn = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(k); g.rotation.y = turn; scene.add(g);
  const m = (c, ro = .8) => new THREE.MeshStandardMaterial({ color: c, roughness: ro }), add = adder(scene);
  const top = m(o.top), legs = m(o.legs || '#23262f'), skin = m(o.skin || '#bd8466', .65), white = m('#e8e5dc', .7), black = m('#141416', .45), glove = o.gloves ? white : skin;
  for (const s of [-1, 1]) { limb([s * .11, .94, 0], [s * .12, .06, .01], .105, .062, legs, g); add(new THREE.BoxGeometry(.11, .08, .25), black, s * .12, .04, .06, g); }
  const body = add(new THREE.LatheGeometry([[0, .9], [.17, .91], [.175, 1.02], [.165, 1.1], [.2, 1.3], [.225, 1.42], [.19, 1.51], [.07, 1.56], [0, 1.57]].map(p => new THREE.Vector2(...p)), 28), top, 0, 0, 0, g); body.scale.z = .66;
  add(new THREE.CylinderGeometry(.176, .176, .075, 28), o.belt ? white : black, 0, .99, 0, g).scale.z = .68;
  if (o.tie) add(new THREE.BoxGeometry(.045, .34, .012), black, 0, 1.33, .143, g).rotation.x = .16;
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(.075, .018, .018), white, s * .055, 1.535, .085, g).rotation.z = s * .7;
  if (o.belt) { add(new THREE.BoxGeometry(.04, .66, .014), white, .01, 1.25, .147, g).rotation.set(.07, 0, .52); add(new THREE.BoxGeometry(.13, .15, .07), white, .17, .9, .13, g); }
  if (o.buttons !== false) for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(.011, 8, 6), o.belt ? white : black, -.05, 1.1 + i * .11, .15, g);
  const hands = o.hands || [[-.035, 1.03, .2], [.035, 1.0, .21]];
  hands.forEach((h, i) => { const s = i ? 1 : -1, sh = V3(s * .21, 1.43, 0), el = V3(s * .29, (1.43 + h[1]) / 2 - .06, .04), wr = V3(...h);
    limb(sh, el, .062, .047, top, g); limb(el, wr, .047, .031, o.sleeves ? skin : top, g);
    const hd = hand(glove, { curl: .8, mirror: i === 0 }); setHand(hd, [wr.x, wr.y, wr.z], [-s * .8, -.35, .35], [s * .2, .3, 1]); hd.scale.setScalar(1.15); g.add(hd); });
  limb([0, 1.54, 0], [0, 1.66, .01], .05, .048, skin, g);
  add(new THREE.SphereGeometry(.108, 24, 18), skin, 0, 1.72, .01, g).scale.set(.92, 1.14, 1);
  add(new THREE.SphereGeometry(.022, 10, 8), skin, 0, 1.705, .118, g);
  for (const s of [-1, 1]) { add(new THREE.SphereGeometry(.011, 8, 6), black, s * .035, 1.735, .106, g).scale.set(1.4, .6, .5); add(new THREE.SphereGeometry(.025, 10, 8), skin, s * .103, 1.715, 0, g); }
  add(new THREE.SphereGeometry(.113, 20, 10, 0, 6.2832, 0, 1.25), m(o.hair || '#33231a', .9), 0, 1.735, -.012, g).scale.set(.95, 1.14, 1.04);
  if (o.cap) { add(new THREE.CylinderGeometry(.115, .104, .09, 28), m(o.cap), 0, 1.86, 0, g); add(new THREE.CylinderGeometry(.075, .075, .012, 20, 1, false, -1.57, 3.14), black, 0, 1.815, .075, g).rotation.x = .18; add(new THREE.TorusGeometry(.106, .006, 6, 36), o.band ? m(o.band) : white, 0, 1.825, 0, g).rotation.x = Math.PI / 2; }
  return g;
}
const GENDARME = { top: '#5878ac', tie: 1, belt: 1, gloves: 1, cap: '#1b2340', legs: '#1b2340' };

// ---------------------------------------------------------------- the big clock on its gantry
export function buildBigClock(env) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .62;
  const r = seeded(404), R = (a, b) => a + r() * (b - a);
  const sky = canvasTex(1024, 512, g => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#7f8798'); q.addColorStop(.5, '#a9adbb'); q.addColorStop(1, '#c6c6cd'); g.fillStyle = q; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 512, s = R(30, 150), l = r() < .55; g.save(); g.translate(x, y); g.scale(1, .36); const c = g.createRadialGradient(0, 0, 0, 0, 0, s); c.addColorStop(0, l ? 'rgba(222,222,230,.2)' : 'rgba(96,102,122,.17)'); c.addColorStop(1, 'rgba(160,164,176,0)'); g.fillStyle = c; g.fillRect(-s, -s, s * 2, s * 2); g.restore(); } });
  sky.wrapS = THREE.RepeatWrapping; sky.repeat.set(3, 1);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 24), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, color: 0xe2e2e8 })); scene.add(dome);
  sun(scene, 0xf1f0ff, 1.5, -5, 4, 7, 5); const fill = new THREE.DirectionalLight(0x8a9ac8, .5); fill.position.set(6, -5, 3); scene.add(fill);
  const add = adder(scene);
  const grime = canvasTex(1024, 256, g => { g.fillStyle = '#e4e3e0'; g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(110,104,96,${R(.03, .14)})`; g.fillRect(r() * 1024, r() * 256, R(1, 4), R(6, 40)); }
    for (let i = 0; i < 150; i++) { const x = r() * 1024, y = r() * 256, s = R(1, i < 20 ? 7 : 3.5); g.fillStyle = 'rgba(160,92,44,.35)'; g.beginPath(); g.ellipse(x, y, s * 2.1, s * 1.3, r() * 3, 0, 7); g.fill(); g.fillStyle = `rgba(48,28,18,${R(.5, .95)})`; g.beginPath(); g.ellipse(x, y, s, s * .65, r() * 3, 0, 7); g.fill(); } });
  const white = new THREE.MeshPhysicalMaterial({ map: grime, roughness: .42, clearcoat: .5, clearcoatRoughness: .2 });
  const caseM = new THREE.MeshPhysicalMaterial({ color: 0xd6d7dc, roughness: .45, clearcoat: .4 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0d0d0f, roughness: .45 });
  const rustT = canvasTex(256, 256, g => { g.fillStyle = '#5a4a40'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { g.fillStyle = ['rgba(142,72,30,.5)', 'rgba(40,28,22,.6)', 'rgba(176,160,148,.35)'][r() * 3 | 0]; g.beginPath(); g.arc(r() * 256, r() * 256, R(1, 9), 0, 7); g.fill(); } });
  const rust = new THREE.MeshStandardMaterial({ map: rustT, roughness: .7, metalness: .55 });
  // the gantry
  const beam = new THREE.Group(); beam.position.set(0, 1.6, -.1); beam.rotation.z = -.045; scene.add(beam);
  add(new THREE.CylinderGeometry(.135, .135, 16, 40, 1), white, 0, 0, 0, beam).rotation.z = Math.PI / 2;
  add(tube([[.14, .1, .06], [.14, .22, .08], [.3, .25, .1], [.34, .18, .1]], .028, 30), white, 0, 0, 0, beam);
  for (const s of [-1, 1]) { const x = s * .6;
    add(new THREE.CylinderGeometry(.026, .026, .86, 16), rust, x, 1.47, .08);
    for (const y of [1.77, 1.42, 1.08]) { add(new THREE.CylinderGeometry(.062, .062, .05, 6), rust, x, y, .08); add(new THREE.BoxGeometry(.16, .028, .12), rust, x, y - .038, .06); }
    add(new THREE.SphereGeometry(.033, 12, 8), black, x, 2.0, .08); add(new THREE.CylinderGeometry(.033, .033, .12, 12), black, x, 1.94, .08);
  }
  // the case: a drum with square shoulders that the bolts pass through
  const sh = new THREE.Shape(); sh.moveTo(-.78, 1.36); sh.lineTo(.78, 1.36); sh.lineTo(.82, .98); sh.quadraticCurveTo(.84, .84, 1, .72); sh.absarc(0, 0, 1.235, .62, Math.PI - .62, true); sh.quadraticCurveTo(-.84, .84, -.82, .98); sh.closePath();
  add(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 64 }), caseM, 0, 0, -.28);
  const lathe = (pts, mat) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 128); g.rotateX(Math.PI / 2); return add(g, mat); };
  lathe([[1.17, .02], [1.18, .17], [1.14, .23], [1.07, .245], [1.025, .2], [1.0, .1]], caseM);
  const dial = canvasTex(2048, 2048, g => { g.translate(1024, 1024); const D = 1024; g.fillStyle = '#ebeae4'; g.beginPath(); g.arc(0, 0, D, 0, 7); g.fill();
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(120,110,90,${r() * .07})`; g.beginPath(); g.arc(R(-D, D), R(-D, D), R(2, 12), 0, 7); g.fill(); }
    g.fillStyle = '#101014'; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, s = i % 5 ? 25 : 48; g.save(); g.rotate(a); g.fillRect(-s / 2, -D * .945, s, s); g.restore(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 188px Futura,"Century Gothic","Arial Black",Arial'; g.lineWidth = 6; g.strokeStyle = '#101014';
    for (let n = 1; n <= 12; n++) { const a = n / 12 * 6.2832, x = Math.sin(a) * D * .735, y = -Math.cos(a) * D * .735; g.fillText(n, x, y + 8); g.strokeText(n, x, y + 8); }
    g.font = '700 64px Futura,"Century Gothic",Arial'; g.letterSpacing = '3px'; g.fillText('GOLDBERG WATCHWORKS', 0, -D * .39); g.fillText('BROOKLYN', 0, -D * .305); g.letterSpacing = '8px'; g.font = '700 112px Futura,"Century Gothic",Arial'; g.fillText('LE MANS', 0, D * .37);
    const q = g.createRadialGradient(0, 0, D * .6, 0, 0, D); q.addColorStop(0, 'rgba(40,40,60,0)'); q.addColorStop(1, 'rgba(40,40,60,.2)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, D, 0, 7); g.fill(); });
  add(new THREE.CircleGeometry(1.03, 128), new THREE.MeshStandardMaterial({ map: dial, roughness: .55, envMapIntensity: .5 }), 0, 0, .1);
  const hand = (len, wd, tail, z) => { const s = new THREE.Shape(); s.moveTo(-wd / 2, -tail); s.lineTo(wd / 2, -tail); s.lineTo(wd * .3, len); s.lineTo(-wd * .3, len); s.closePath(); const g = new THREE.Group(); g.position.z = z; scene.add(g); add(new THREE.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false }), black, 0, 0, 0, g); return g; };
  const hour = hand(.6, .095, .17, .13), minute = hand(.92, .068, .22, .155);
  add(new THREE.CylinderGeometry(.062, .062, .09, 32), black, 0, 0, .16).rotation.x = Math.PI / 2;
  const glass = new THREE.SphereGeometry(4.4, 96, 24, 0, 6.2832, 0, Math.asin(1.02 / 4.4)); glass.rotateX(Math.PI / 2);
  const gm = add(glass, new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: .03, envMapIntensity: .45, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, .215 - 4.4 * Math.cos(Math.asin(1.02 / 4.4))); gm.castShadow = gm.receiveShadow = false;
  // cables: the loop of flex over the case, and the long runs across the sky
  add(tube([[-.36, 1.28, .08], [-.34, 1.46, .14], [-.18, 1.49, .15], [.02, 1.36, .15], [.22, 1.31, .15], [.38, 1.37, .13], [.3, 1.44, .08], [.18, 1.5, -.05]], .027, 90), black);
  for (const [x, y] of [[-.34, 1.3], [-.22, 1.27], [-.29, 1.23]]) add(new THREE.SphereGeometry(.045, 12, 8), black, x, y, .06);
  add(tube([[-9, 3.6, -1.4], [-2, 2.63, -1.2], [3, 2.36, -1.1], [9, 2.3, -1]], .022, 80), black);
  add(tube([[-8, 3.9, -2], [-2.6, 1.3, -1], [-1.05, .56, -.4], [-.7, .5, -.3]], .018, 80), black);
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, .5, 120);
  const SH = [   // [from, look, to, look, fov, roll, aperture]
    [[-1.0, -2.5, 6.0], [-.1, .8, 0], [-.7, -2.2, 5.4], [-.05, .78, 0], 29, .05, .02],
    [[1.5, -2.3, 4.3], [.05, .2, 0], [1.15, -2.0, 3.9], [0, .18, 0], 27, -.07, .035],
    [[-.35, -1.5, 3.3], [0, .22, 0], [-.25, -1.3, 3.0], [0, .2, 0], 33, .11, .03],
  ];
  // v: framing; u: 0..1 over the shot; mins: minutes past three on the dial
  function frame(v, u, mins, t, aspect) {
    const s = SH[v % SH.length], L = (a, b) => V3(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)), p = L(s[0], s[2]), l = L(s[1], s[3]);
    minute.rotation.z = -mins / 60 * Math.PI * 2; hour.rotation.z = -(3 + mins / 60) / 12 * Math.PI * 2;
    if (aspect < 1.5) p.sub(l).multiplyScalar(1.5 / Math.max(.6, aspect)).add(l);
    camera.fov = s[4]; camera.aspect = aspect; camera.position.copy(p); drift(camera, t, .003); camera.up.set(Math.sin(s[5]), Math.cos(s[5]), 0); camera.lookAt(l); camera.updateProjectionMatrix();
    return { scene, camera, focus: p.distanceTo(V3(l.x, l.y, .1)), aperture: s[6], exposure: .9 };
  }
  return { frame };
}

// ---------------------------------------------------------------- the silk tricolour
export function buildFlag(env) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .5; scene.background = new THREE.Color(0x6a6d78);
  const add = adder(scene), r = seeded(1789), R = (a, b) => a + r() * (b - a);
  sun(scene, 0xffefd8, 2.5, -4, 7, 9, 9); const back = new THREE.DirectionalLight(0xbcd2ff, 1.1); back.position.set(7, 2, -3); scene.add(back);
  const W = 11, H = 7.4, CW = 2048, CH = Math.round(CW * H / W);
  // the paint of the flag and, alongside it, a map of where the gold thread lies
  const gold = document.createElement('canvas'); gold.width = CW; gold.height = CH; const gg = gold.getContext('2d'); gg.fillStyle = '#000'; gg.fillRect(0, 0, CW, CH);
  const lettering = (g, fill, shade) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '10px';
    const line = (txt, x, y, px, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `700 ${px}px "Times New Roman",Georgia,serif`; if (shade) { g.fillStyle = 'rgba(0,0,10,.55)'; g.fillText(txt, 7, 9); } g.fillStyle = fill(g, px); g.fillText(txt, 0, 0); g.restore(); };
    line('24 HEURES', CW * .262, CH * .24, 172, .035); line('13 & 14', CW * .25, CH * .55, 215, -.02); line('JUIN 1970', CW * .245, CH * .79, 104, .01); };
  const silk = canvasTex(CW, CH, g => {
    const cols = ['#14279c', '#e9e5da', '#c01f1c'], cuts = [0, .52, .77, 1]; cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(CW * cuts[i], 0, CW * (cuts[i + 1] - cuts[i]) + 1, CH); });
    for (let i = 0; i < 5200; i++) { g.fillStyle = r() < .5 ? `rgba(255,255,255,${R(.008, .035)})` : `rgba(0,0,20,${R(.01, .06)})`; g.fillRect(r() * CW, r() * CH, R(30, 220), R(1, 2.5)); }
    for (const x of [.52, .77]) { g.fillStyle = 'rgba(20,20,40,.35)'; g.fillRect(CW * x - 2, 0, 4, CH); }
    lettering(g, (c, px) => { const q = c.createLinearGradient(0, -px / 2, 0, px / 2); q.addColorStop(0, '#fbe7a6'); q.addColorStop(.45, '#d9a840'); q.addColorStop(.62, '#8a5e1c'); q.addColorStop(1, '#e9c468'); return q; }, true);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.restore(); });
  lettering(gg, () => '#fff', false);
  { const g = silk.image.getContext('2d'), m = document.createElement('canvas'); m.width = CW; m.height = CH; const x = m.getContext('2d'); x.drawImage(gold, 0, 0); x.globalCompositeOperation = 'source-in';
    for (let i = -CH; i < CW; i += 9) { x.strokeStyle = 'rgba(70,40,4,.6)'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + CH, CH); x.stroke(); x.strokeStyle = 'rgba(255,244,200,.5)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(i + 4, 0); x.lineTo(i + CH + 4, CH); x.stroke(); }
    g.drawImage(m, 0, 0); silk.needsUpdate = true; }
  const goldT = new THREE.CanvasTexture(gold); goldT.anisotropy = 8;
  const cloth = new THREE.MeshPhysicalMaterial({ map: silk, roughness: .52, metalnessMap: goldT, metalness: .55, bumpMap: goldT, bumpScale: 9, sheen: .5, sheenRoughness: .35, sheenColor: new THREE.Color(0x4458b8), side: THREE.DoubleSide, envMapIntensity: .6 });
  const flag = new THREE.Group(); flag.rotation.z = -.2; scene.add(flag);
  const NX = 150, NY = 100, geo = new THREE.PlaneGeometry(W, H, NX, NY), mesh = add(geo, cloth, 0, 0, 0, flag); mesh.frustumCulled = false;
  // where the cloth is at (u from the staff, v up) at time t
  function at(u, v, t, o) {
    const a = sm(u, 0, .3), z = a * (.62 * Math.sin(u * 10.5 - t * 5.2 + v * 2.6) + .24 * Math.sin(u * 19 + v * 9 - t * 8.1) + .1 * Math.sin(v * 23 - u * 7 + t * 4.3)) * (.45 + .75 * u) + .16 * Math.sin(v * 15 + u * 3) * (1 - u) * sm(u, 0, .07);
    return o.set(-W / 2 + u * W - a * u * .35 * (1 + .3 * Math.sin(t * 2.1 + v * 3)), -H / 2 + v * H - u * u * (1.25 + .18 * Math.sin(t * 3.1)) + a * .13 * Math.sin(u * 8 - t * 4 + v), z);
  }
  const thread = new THREE.MeshStandardMaterial({ color: 0xd8aa46, metalness: .85, roughness: .34 });
  const NF = 300, fringeG = new THREE.CylinderGeometry(.017, .011, .44, 5); fringeG.translate(0, -.22, 0);
  const runs = [[u => [u, 0], NF], [u => [u, 1], NF], [v => [.004, v], 190]], fr = runs.map(([, n]) => { const m = new THREE.InstancedMesh(fringeG, thread, n); m.frustumCulled = false; m.castShadow = true; flag.add(m); return m; });
  const cords = new THREE.Group(); flag.add(cords);
  const o = new THREE.Object3D(), P = V3(), j = Array.from({ length: NF }, () => [R(-.16, .16), R(.8, 1.15), R(0, 6.28)]);
  function wave(t) {
    const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) { at(uv.getX(i), uv.getY(i), t, P); p.setXYZ(i, P.x, P.y, P.z); } p.needsUpdate = true; geo.computeVertexNormals();
    runs.forEach(([f, n], k) => { for (let i = 0; i < n; i++) { const [u, v] = f((i + .5) / n); at(u, v, t, o.position); const q = j[i]; o.rotation.set(.2 * Math.sin(t * 7 + q[2]), 0, k === 0 ? q[0] + .08 * Math.sin(t * 6 + i * .2) : k === 1 ? 2.5 + q[0] : -1.25 + q[0]); const s = k === 0 ? 1 : k === 1 ? .75 : .62; o.scale.set(1, q[1] * s, 1); o.updateMatrix(); fr[k].setMatrixAt(i, o.matrix); } fr[k].instanceMatrix.needsUpdate = true; });
  }
  // the staff, its brass ferrules and the rolled hem round it
  const grain = canvasTex(64, 1024, g => { g.fillStyle = '#9a5526'; g.fillRect(0, 0, 64, 1024); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${r() < .5 ? '60,26,8' : '214,140,70'},${R(.15, .55)})`; g.lineWidth = R(.6, 2.4); const x = r() * 64; g.beginPath(); g.moveTo(x, r() * 1024); g.bezierCurveTo(x + R(-5, 5), r() * 1024, x + R(-5, 5), r() * 1024, x + R(-3, 3), r() * 1024); g.stroke(); } });
  const wood = new THREE.MeshPhysicalMaterial({ map: grain, roughness: .35, clearcoat: .8, clearcoatRoughness: .12 });
  add(new THREE.CylinderGeometry(.15, .15, 16, 24), wood, -W / 2 - .06, -3.2, 0, flag);
  for (const y of [-H / 2 - .14, H / 2 + .14]) add(new THREE.CylinderGeometry(.2, .2, .2, 24), thread, -W / 2 - .06, y, 0, flag);
  add(new THREE.SphereGeometry(.26, 20, 16), thread, -W / 2 - .06, 4.9, 0, flag);
  for (let i = 0; i < 14; i++) add(new THREE.TorusGeometry(.162, .016, 6, 24), thread, -W / 2 - .06, -H / 2 - .26 - i * .035, 0, flag).rotation.x = Math.PI / 2;
  // the starter at the left edge, as in the still: a dark-suited arm and his fist round the staff, the rest of him out of frame
  { const suit = new THREE.MeshStandardMaterial({ color: 0x14151b, roughness: .85 }), cuff = new THREE.MeshStandardMaterial({ color: 0xe6e3da, roughness: .8 }), skin = new THREE.MeshPhysicalMaterial({ color: 0xb47a5e, roughness: .6 }), X = -W / 2 - .06;
    // owner 2026-12-19: the fist is the sculpted hand (js/body.js), fingers wrapped round the staff, not the old tube fingers
    const fist = setHand(new THREE.Mesh(handGeo({ bend: [.62, 1.85, 2.95], thumb: [[-.04, -.035, .06], [-.012, -.05, .086]], glove: false, gap: .12 }), new THREE.MeshPhysicalMaterial({ color: 0xc08a6c, vertexColors: true, roughness: .55, sheen: .3, sheenColor: new THREE.Color(0xffd8c0) })), [X - .53, -2.42, .26], [1, .04, .02], [0, .22, 1]); fist.scale.setScalar(7.6); fist.castShadow = true; flag.add(fist);   // placed so the staff runs through the curl of the fingers
    limb([X - .92, -2.52, .12], [X - .6, -2.46, .12], .27, .25, cuff, flag); limb([X - 2.7, -4.3, .35], [X - .86, -2.54, .12], .5, .3, suit, flag); limb([X - 4.1, -4.75, .3], [X - 2.7, -4.3, .35], .8, .55, suit, flag); limb([X - 4.7, -10, -.1], [X - 4.2, -4.9, .2], 1.9, 1.15, suit, flag); }
  { const q = seeded(813), Q = (a, b) => a + q() * (b - a), TOP = ['#e6e2d6', '#d9661f', '#a52a22', '#2b3558', '#c9c2ae', '#8fa6c4', '#3a3d44', '#e6e2d6'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 17; i++) { const x = -19 + i * 2.35 + Q(-.7, .7) + row * .8; const cap = q() < .55 ? ['#ece9e0', '#ece9e0', '#c63a20', '#e07a1c', '#1b2340'][q() * 5 | 0] : null;
      onlooker(scene, q() < .12 ? GENDARME : { top: TOP[q() * TOP.length | 0], cap, band: cap, tie: q() < .3 }, x, -10.4 + row * 3.1 + Q(-.5, .5), -13 - row * 3.2, 3.1, Q(-.35, .35)); } }
  // far behind: the packed stand, lost in the lens
  crowd(scene, { n: 420, x0: -34, x1: 34, z0: -19, z1: -34, y: -11, rise: 17, k: 3.3, seed: 66 });
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 1, 120);
  const SH = [   // [from, look, to, look, aperture]
    [[-2.7, -1.5, 16.4], [-2.0, -.15, 0], [-2.1, -1.1, 15.1], [-1.6, .0, 0], .042],
    [[1.8, .2, 12.4], [-2.2, .85, .2], [.7, .5, 11.4], [-2.5, 1.05, .2], .048],
  ];
  function frame(v, u, t, aspect) {
    wave(t);
    const s = SH[v % SH.length], L = (a, b) => V3(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)), p = L(s[0], s[2]), l = L(s[1], s[3]);
    if (aspect < 1.5) p.sub(l).multiplyScalar(1.5 / Math.max(.6, aspect)).add(l);
    camera.aspect = aspect; camera.position.copy(p); drift(camera, t, .012); camera.lookAt(l); camera.updateProjectionMatrix();
    return { scene, camera, focus: p.distanceTo(V3(l.x, l.y, .15)), aperture: s[4], exposure: .88, maxr: .036, far2: 2.2, from2: p.distanceTo(l) + 9 };
  }
  return { frame };
}

// ---------------------------------------------------------------- two noses on the line
// a wiper laid on the glass: find the screen by dropping rays on the cabin, then run the arm and blade up its surface
function wiper(car, pivotX, tipX, back, twin) {
  const ray = new THREE.Raycaster(), down = V3(0, -1, 0), glass = car.canopy;
  car.position.set(0, 0, 0); car.rotation.set(0, 0, 0); car.updateMatrixWorld(true);
  const hit = (x, z) => { ray.set(V3(x, 4, z), down); const h = ray.intersectObject(glass, true)[0]; return h ? h.point.y : null; };
  let front = null; for (let z = 2.4; z > -1; z -= .02) if (hit(pivotX, z) != null) { front = z; break; }
  if (front == null) return;
  const mat = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: .38, metalness: .55 });
  const path = (x0, x1, z0, z1, lift) => { const pts = []; for (let k = 0; k <= 10; k++) { const f = k / 10, x = lerp(x0, x1, f), z = lerp(z0, z1, f), y = hit(x, z); if (y != null) pts.push(V3(x, y + lift, z)); } return pts; };
  const lay = (pts, rad) => { if (pts.length < 2) return; const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, rad, 8), mat); m.castShadow = true; car.add(m); };
  const z0 = front - .05, z1 = front - back, X = f => lerp(pivotX, tipX, f), Z = f => lerp(z0, z1, f);
  const run = (f0, f1, dx, lift, rad) => lay(path(X(f0) + dx, X(f1) + dx, Z(f0), Z(f1), lift), rad);
  run(0, .66, 0, .05, .011); if (twin) run(0, .62, .075, .046, .009);   // the arm, doubled on the long-tail
  run(.34, 1.04, .028, .022, .014); run(.42, .96, .045, .036, .006);    // the blade lying along it, and its backing
  const p = path(pivotX, pivotX, z0, z0, .02)[0] || path(pivotX, mx, z0, mz, .02)[0]; if (p) { const b = new THREE.Mesh(new THREE.SphereGeometry(.028, 14, 10), mat); b.position.copy(p); car.add(b); }
}
// a painted panel or sticker wrapped onto the bodywork: a grid dropped onto whatever lies under it, w across and l along the car
function sticker(car, tex, x, z, w, l, lift = .008, glossy = .3) {
  car.position.set(0, 0, 0); car.rotation.set(0, 0, 0); car.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), under = []; car.traverseVisible(m => { if (m.isMesh && !m.userData.sticker) under.push(m); });
  // only the triangles lying under the sticker are tested, straight down (as the raycaster would: the highest surface facing up, or any face of a two-sided part); far quicker than casting at the whole car
  const x0 = x - w / 2, x1 = x + w / 2, z0 = z - l / 2, z1 = z + l / 2, T = [], A = V3(), B = V3(), C = V3(), slow = [];
  for (const m of under) { const g = m.geometry, pos = g.attributes.position; if (m.isInstancedMesh || m.isSkinnedMesh || m.morphTargetInfluences || !pos) { slow.push(m); continue; }
    const idx = g.index, n = idx ? idx.count : pos.count, flip = m.matrixWorld.determinant() < 0;
    const gr = g.groups.length ? g.groups : [{ start: 0, count: n }], dr = g.drawRange, lo = Math.max(0, dr.start), hi = Math.min(n, dr.start + dr.count);
    for (const q of gr) { const mt = Array.isArray(m.material) ? m.material[q.materialIndex] : m.material; if (!mt) continue; const two = mt.side === THREE.DoubleSide, back = mt.side === THREE.BackSide; for (let k = Math.max(lo, q.start), e = Math.min(hi, q.start + q.count); k + 2 < e; k += 3) {
      const ia = idx ? idx.getX(k) : k, ib = idx ? idx.getX(k + 1) : k + 1, ic = idx ? idx.getX(k + 2) : k + 2;
      A.fromBufferAttribute(pos, ia).applyMatrix4(m.matrixWorld); B.fromBufferAttribute(pos, ib).applyMatrix4(m.matrixWorld); C.fromBufferAttribute(pos, ic).applyMatrix4(m.matrixWorld);
      if (Math.max(A.x, B.x, C.x) < x0 || Math.min(A.x, B.x, C.x) > x1 || Math.max(A.z, B.z, C.z) < z0 || Math.min(A.z, B.z, C.z) > z1) continue;
      const d = (B.x - A.x) * (C.z - A.z) - (C.x - A.x) * (B.z - A.z); if (!d) continue;
      if (!two && ((d < 0) !== flip) === back) continue;   // the face points down (or up, for a back-sided part): the ray would pass it by
      T.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z, d); } } }
  const down = (px, pz) => { let y = null;
    for (let k = 0; k < T.length; k += 10) { const d = T[k + 9], u = ((T[k + 3] - px) * (T[k + 8] - pz) - (T[k + 6] - px) * (T[k + 5] - pz)) / d, v = ((T[k + 6] - px) * (T[k + 2] - pz) - (T[k] - px) * (T[k + 8] - pz)) / d, s = 1 - u - v;
      if (u < 0 || v < 0 || s < 0) continue; const h = u * T[k + 1] + v * T[k + 4] + s * T[k + 7]; if (h < 4 && (y == null || h > y)) y = h; }
    if (slow.length) { ray.set(V3(px, 4, pz), V3(0, -1, 0)); const h = ray.intersectObjects(slow, false)[0]; if (h && (y == null || h.point.y > y)) y = h.point.y; }
    return y; };
  const N = 24, P = [], U = [], I = [], Y = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const px = x - w / 2 + i / N * w, pz = z + l / 2 - j / N * l; const h = down(px, pz); const y = h != null && h > .08 ? h : null; Y.push(y); P.push(px, (y || 0) + lift, pz); U.push(i / N, j / N); }
  const ok = (...k) => k.every(n => Y[n] != null) && Math.max(...k.map(n => Y[n])) - Math.min(...k.map(n => Y[n])) < .16;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if (ok(a, b, c)) I.push(a, b, c); if (ok(b, d, c)) I.push(b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, depthWrite: false, roughness: glossy, clearcoat: .8, clearcoatRoughness: .1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 - lift * 500 }));
  m.userData.sticker = true; m.renderOrder = lift * 1000; car.add(m); return m;
}
const round = (g, x, y, w, h, rad) => { g.beginPath(); g.roundRect(x, y, w, h, rad); };
function art() {
  const font = (px, f = 'Arial', wt = 900, it = '') => `${it} ${wt} ${px}px ${f}`, mid = g => { g.textAlign = 'center'; g.textBaseline = 'middle'; };
  return {
    lid: canvasTex(512, 512, g => { g.fillStyle = '#eeebe2'; round(g, 10, 4, 492, 504, 60); g.fill(); g.strokeStyle = 'rgba(40,40,45,.55)'; g.lineWidth = 4; round(g, 44, 118, 424, 330, 34); g.stroke(); mid(g); g.fillStyle = '#111114'; g.font = font(340, '"Century Gothic",Futura,Arial', 700); g.fillText('25', 256, 290, 400); }),
    stripe: canvasTex(128, 512, g => { g.fillStyle = '#b92019'; g.beginPath(); g.moveTo(34, 0); g.lineTo(96, 0); g.lineTo(124, 512); g.lineTo(8, 512); g.fill(); }),
    cat: canvasTex(512, 256, g => { g.fillStyle = '#efece3'; g.beginPath(); g.ellipse(256, 128, 252, 124, 0, 0, 7); g.fill();
      g.fillStyle = '#101014'; g.beginPath(); g.moveTo(80, 36); g.lineTo(116, 70); g.lineTo(166, 68); g.lineTo(204, 32); g.lineTo(214, 138); g.lineTo(70, 138); g.fill(); g.fillStyle = '#f0c61a'; for (const x of [112, 172]) { g.beginPath(); g.ellipse(x, 100, 21, 13, 0, 0, 7); g.fill(); } g.fillStyle = '#101014'; for (const x of [112, 172]) g.fillRect(x - 4, 89, 8, 22);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#101014' : '#fff'; g.fillRect(236 + i * 31, 44 + j * 23 + i * 5, 31, 23); }
      g.fillStyle = '#f0c61a'; g.fillRect(36, 148, 440, 62); mid(g); g.fillStyle = '#16204a'; g.font = font(46); g.fillText('S.E.V. MARCHAL', 256, 182, 420); }),
    lamp: canvasTex(256, 512, g => { g.fillStyle = '#e9e6dc'; round(g, 6, 6, 244, 500, 110); g.fill(); g.fillStyle = '#191b20'; round(g, 24, 28, 208, 456, 96); g.fill();
      for (const [x, y, r] of [[128, 150, 82], [128, 340, 88]]) { const q = g.createRadialGradient(x - r * .25, y - r * .3, 4, x, y, r); q.addColorStop(0, '#fffdf0'); q.addColorStop(.3, '#cfd3d4'); q.addColorStop(.62, '#6d747c'); q.addColorStop(.9, '#d9dcdc'); q.addColorStop(1, '#3a3d42'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,44,52,.4)'; g.lineWidth = 3; for (let i = -r; i < r; i += 15) { g.beginPath(); g.moveTo(x + i, y - Math.sqrt(r * r - i * i)); g.lineTo(x + i, y + Math.sqrt(r * r - i * i)); g.stroke(); } }
      g.fillStyle = 'rgba(210,225,245,.28)'; g.beginPath(); g.moveTo(50, 70); g.quadraticCurveTo(108, 36, 116, 52); g.lineTo(58, 420); g.quadraticCurveTo(34, 300, 50, 70); g.fill(); g.fillStyle = '#eeebe2'; g.save(); g.translate(60, 420); g.rotate(-.5); g.fillRect(-18, -40, 30, 110); g.restore(); }),
    six: canvasTex(512, 512, g => { g.fillStyle = '#f1eee4'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); mid(g); g.fillStyle = '#111114'; g.font = font(330, '"Century Gothic",Futura,Arial', 700); g.fillText('6', 256, 280); }),
    carello: canvasTex(512, 128, g => { g.fillStyle = '#f2c81c'; round(g, 4, 12, 504, 104, 52); g.fill(); mid(g); g.fillStyle = '#121214'; g.font = font(76, 'Arial', 900, 'italic'); g.fillText('CARELLO', 256, 68, 430); }),
    script: canvasTex(512, 128, g => { mid(g); g.fillStyle = '#f4f1e8'; g.font = font(104, '"Times New Roman",Georgia,serif', 700, 'italic'); g.fillText('Firestone', 256, 68, 500); }),
    rect: canvasTex(256, 150, g => { g.fillStyle = '#151517'; round(g, 2, 2, 252, 146, 22); g.fill(); const q = g.createLinearGradient(0, 16, 90, 134); q.addColorStop(0, '#f4f6f2'); q.addColorStop(.5, '#9aa2a6'); q.addColorStop(1, '#dfe2de'); g.fillStyle = q; round(g, 18, 16, 220, 118, 12); g.fill(); g.strokeStyle = 'rgba(50,54,60,.45)'; g.lineWidth = 3; for (let x = 36; x < 236; x += 20) { g.beginPath(); g.moveTo(x, 18); g.lineTo(x, 132); g.stroke(); } }),
    shell: canvasTex(256, 160, g => { g.fillStyle = '#efece3'; round(g, 4, 4, 248, 152, 16); g.fill(); mid(g); g.fillStyle = '#16161a'; g.font = font(104, 'Arial', 900, 'italic'); g.fillText('Shell', 128, 86, 230); }),
  };
}
function dressNoses(a, b) {
  const A = art();
  // take off the stock lamp fairings: the covered twin lamps go in their place
  for (const car of [b]) { const off = []; car.traverse(m => { if (!m.isMesh || m === car.canopy || m.parent !== car) return; m.geometry.computeBoundingBox(); const s = m.geometry.boundingBox.getSize(V3()).multiply(m.scale); if (Math.abs(m.position.x) > .36 && Math.abs(m.position.x) < .78 && m.position.z > 1.25 && Math.max(Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)) < .8) off.push(m); }); for (const m of off) m.visible = false; }
  // the long-tail: red along the fenders, the big 25 on the nose lid, cat-and-chequers on the wings, twin lamps under covers
  // (owner 2026-12-19: the front car is now the Gulf 917K, which keeps its own livery: the 917LH's stickers are not put on)
  // the Ferrari: the big white disc, yellow lamp-maker's stickers on the wings, script across the nose
  sticker(b, A.six, 0, 1.43, .64, .66, .014);
  for (const s of [-1, 1]) { sticker(b, A.carello, s * .55, 1.12, .34, .1, .02); sticker(b, A.lamp, s * .63, 1.7, .22, .46, .014, .05); sticker(b, A.rect, s * .34, 1.98, .17, .1, .02, .05); }
  sticker(b, A.script, 0, 1.87, .46, .13, .018); sticker(b, A.shell, .54, 2.04, .2, .12, .022);
  const rim = new THREE.MeshStandardMaterial({ color: 0x151516, roughness: .5 }), red = new THREE.MeshPhysicalMaterial({ color: 0xc0150f, roughness: .15, clearcoat: 1, emissive: 0x4a0400 });
  const ray = new THREE.Raycaster(), add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.userData.sticker = true; b.add(m); };
  b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.updateMatrixWorld(true);
  // and the red beacon on its roof
  ray.set(V3(0, 4, .42), V3(0, -1, 0)); const top = ray.intersectObject(b.canopy, true)[0];
  if (top) { const y = top.point.y; add(new THREE.CylinderGeometry(.035, .05, .09, 20), rim, 0, y + .035, .42); add(new THREE.CylinderGeometry(.07, .075, .075, 24), red, 0, y + .115, .42); add(new THREE.SphereGeometry(.07, 24, 12, 0, 6.2832, 0, 1.57), red, 0, y + .152, .42); }
}

export function buildNoses(env, makeCars) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .9;
  const add = adder(scene), r = seeded(2506), R = (a, b) => a + r() * (b - a);
  scene.background = new THREE.Color(0x5c6372);
  sun(scene, 0xfff0da, 2.6, -5, 8, 6, 7); const skyL = new THREE.HemisphereLight(0xc4d4f0, 0x4a4038, .8); scene.add(skyL);
  const tar = canvasTex(512, 512, g => { g.fillStyle = '#4a4a4e'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { const v = 30 + r() * 100 | 0; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(r() * 512, r() * 512, R(1, 3.5), R(1, 3.5)); } });
  tar.wrapS = tar.wrapT = THREE.RepeatWrapping; tar.repeat.set(14, 14);
  add(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: tar, bumpMap: tar, bumpScale: 1.5, roughness: .82 })).rotation.x = -Math.PI / 2;
  const [a, b, c] = makeCars();
  for (const car of [a, b, c]) { scene.add(car); car.visible = true; if (car.tail) car.tail.emissiveIntensity = .3; }
  // this close, the little stalks and the stock stub of a wiper read wrongly: take them off, and let the screens mirror more of the sky
  for (const car of [a, b, c]) { const off = [];
    car.traverse(m => { if (!m.isMesh || m === car.canopy) return; m.geometry.computeBoundingBox(); const q = m.geometry.boundingBox, p = m.geometry.parameters || {};
      const knob = /Sphere|Cylinder/.test(m.geometry.type) && Math.abs(m.position.x) > .6 && m.position.y > .6 && m.position.z > .5;   // mirrors on stalks
      if (m.parent === car && (knob || (m.position.y + q.max.y > .98 && m.position.z > .5) || (p.width === .4 && p.height === .012))) off.push(m); });
    for (const m of off) m.visible = false;
    car.canopy.traverse(m => { if (m.isMesh && m.material.transparent) { m.material = m.material.clone(); m.material.opacity = Math.max(m.material.opacity, .86); m.material.envMapIntensity = 1.7; m.material.roughness = .04; } }); }
  wiper(a, .02, -.34, .62, true); wiper(b, .22, -.3, .4, false); wiper(c, .1, -.3, .5, false);
  dressNoses(a, b);
  a.position.set(-.95, 0, .15); a.rotation.y = .06; b.position.set(1.5, 0, -.75); b.rotation.y = -.04; c.position.set(4.0, 0, -1.7); c.rotation.y = -.08;
  for (const car of [a, b, c]) car.traverse(m => { if (m.isMesh && m.material && !m.material.transparent) m.castShadow = m.receiveShadow = true; });
  // the pit counter and the people pressed along it
  const paint = new THREE.MeshStandardMaterial({ color: 0xd9d6cc, roughness: .6 });
  add(new THREE.BoxGeometry(30, .75, .25), paint, 0, .37, -5.6); add(new THREE.BoxGeometry(30, .07, .36), new THREE.MeshStandardMaterial({ color: 0x9a2a22, roughness: .5 }), 0, .78, -5.6);
  crowd(scene, { n: 130, x0: -11, x1: 13, z0: -6, z1: -8.4, y: .72, rise: .95, seed: 31 });
  // the front rank, as in the stills: gendarmes in blue shirts and white gloves, marshals in red, mechanics in white
  { const WHITE = { top: '#e4e1d8', legs: '#d8d5cc', sleeves: 0 }, RED = { top: '#a92018', legs: '#2a2c33' }, ORANGE = { top: '#c8641c' }, SHIRT = { top: '#d9d4c4', sleeves: 1, legs: '#3b4152' }, SUIT = { top: '#262b3c', tie: 1 };
    [[RED, -5.3], [WHITE, -4.65], [SHIRT, -3.95], [WHITE, -3.2], [RED, -2.5], [SUIT, -1.8], [GENDARME, -1.05], [ORANGE, -.35], [SUIT, .4], [GENDARME, 1.05], [GENDARME, 1.75], [WHITE, 2.5], [SUIT, 3.2], [SHIRT, 3.9], [GENDARME, 4.6], [RED, 5.3], [WHITE, 6.05], [SUIT, 6.8]]
      .forEach(([o, x], i) => onlooker(scene, o, x + R(-.1, .1), 0, -4.05 - R(0, .55) - (i % 2) * .25, R(.82, .9), R(-.3, .3))); }
  crowd(scene, { n: 160, x0: -16, x1: 18, z0: -9, z1: -13, y: 1.5, rise: 2, seed: 77 });
  const camera = new THREE.PerspectiveCamera(22, 16 / 9, .3, 80);
  const SH = [   // [from, look, to, look, fov, roll, aperture]
    [[-2.3, 1.86, 6.6], [-.16, .6, .92], [-1.9, 1.78, 6.1], [-.08, .6, .92], 20, .04, .013],
    [[-2.55, 1.95, 5.2], [-.82, .68, .95], [-2.15, 1.85, 4.8], [-.76, .68, .95], 17.5, -.08, .018],
    [[-.75, 1.9, 4.9], [1.4, .62, .15], [-.35, 1.82, 4.5], [1.47, .62, .15], 18, .08, .019],
  ];
  function frame(v, u, t, aspect) {
    const s = SH[v % SH.length], L = (p, q) => V3(lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)), p = L(s[0], s[2]), l = L(s[1], s[3]);
    if (aspect < 1.5) p.sub(l).multiplyScalar(1.5 / Math.max(.6, aspect)).add(l);
    camera.fov = s[4]; camera.aspect = aspect; camera.position.copy(p); drift(camera, t, .002); camera.up.set(Math.sin(s[5]), Math.cos(s[5]), 0); camera.lookAt(l); camera.updateProjectionMatrix();
    return { scene, camera, focus: p.distanceTo(l), aperture: s[6], exposure: .92, maxr: .022, far2: 3.5, from2: p.distanceTo(l) + 2.6 };
  }
  return { frame };
}
