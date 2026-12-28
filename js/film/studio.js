// The two macro sequences, built as real 3D sets and photographed with a shallow lens: a driver's eyes between helmet and
// fire-proof hood, and the rally stopwatch on its board. Units for the face: 1 = about a centimetre.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FILM_VS } from './look.js';
import { buildBigClock, buildFlag, buildNoses } from './sets.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const seeded = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the shape of the face
const EX = 3.15, ER = 1.35, EZ = .2;
const face = (x, y) => 2.6 - x * x / 26 - y * y / 34;
function H(x, y) {
  const ax = Math.abs(x), k = sm(-y, -1.2, 3.8);
  let z = face(x, y)
    + (.08 + 1.35 * k) * Math.exp(-((x / (.62 + .5 * k)) ** 2)) * (1 - .65 * sm(y, .9, 2.4))
    + .5 * Math.exp(-(((y - 1.85 + .018 * (ax - 3) ** 2) / .6) ** 2)) * (1 - .55 * Math.exp(-((x / 1.2) ** 2)))
    - .95 * Math.exp(-((((ax - EX) / 2.15) ** 2) + (((y - .3) / 1.4) ** 2)))
    - .1 * Math.exp(-((((y - 1.02 + .1 * (ax - EX) ** 2) / .13) ** 2))) * Math.exp(-(((ax - EX) / 1.8) ** 4))     // the crease of the upper lid
    - .06 * Math.exp(-((((y + 1.05 - .08 * (ax - EX) ** 2) / .16) ** 2))) * Math.exp(-(((ax - EX) / 1.6) ** 4))  // under the eye
    + .2 * Math.exp(-((((ax - 4.4) / 1.7) ** 2) + (((y + 1.9) / 1.1) ** 2)));                                     // cheekbones
  const r = ER + .15, dx = ax - EX, dy = y - .05, q = r * r - dx * dx - dy * dy * 1.1;
  if (q > -.9) { const b = EZ + (q > 0 ? Math.sqrt(q) : q * .9), s = .2, m = Math.max(s - Math.abs(z - b), 0) / s; z = Math.max(z, b) + m * m * s * .25; }
  return z;
}
// the two edges of the lids, o = how open (0 shut .. 1)
function lids(side, x, o) {
  const u = clamp((x - side * EX) / 1.5, -1, 1), uo = u * side, q = 1 - u * u, c = .06 + .09 * uo - .2 * q;
  return [c + o * .84 * Math.pow(q, .68) * (1 - .17 * uo), c - o * .25 * Math.pow(q, .85) * (1 + .12 * uo)];
}
const LIDGLSL = `uniform float open_;
  vec2 lids_(vec2 p){float side=p.x<0.?-1.:1.,u=clamp((p.x-side*${EX})/1.5,-1.,1.),uo=u*side,q=max(1.-u*u,0.),c=.06+.09*uo-.2*q;
    return vec2(c+open_*.84*pow(q,.68)*(1.-.17*uo),c-open_*.25*pow(q,.85)*(1.+.12*uo));}`;

function sheet(w, h, nx, ny, lift) {
  const g = new THREE.PlaneGeometry(w, h, nx, ny), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, H(p.getX(i), p.getY(i)) + lift);
  g.computeVertexNormals(); return g;
}
function canvasTex(w, h, fn, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const blob = (g, x, y, r, col, a, sy = 1) => { g.save(); g.translate(x, y); g.scale(1, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };

function skinTextures() {
  const W = 2880, Hh = 1920, K = 160, X = x => (x + 9) * K, Y = y => (6 - y) * K;
  const bump = document.createElement('canvas'); bump.width = W; bump.height = Hh; const b = bump.getContext('2d'); b.fillStyle = '#808080'; b.fillRect(0, 0, W, Hh);
  const col = canvasTex(W, Hh, g => {
    const r = seeded(4111), R = (a, c) => a + r() * (c - a);
    g.fillStyle = '#b47e62'; g.fillRect(0, 0, W, Hh);
    const TONES = ['196,128,104', '150,92,68', '208,160,124', '168,84,72', '186,142,106', '122,78,62'];
    for (let i = 0; i < 1500; i++) blob(g, r() * W, r() * Hh, R(14, 120), TONES[r() * 6 | 0], R(.05, .2));
    for (let i = 0; i < 16000; i++) blob(g, r() * W, r() * Hh, R(2, 8), r() < .5 ? '120,60,44' : '224,176,142', R(.08, .22));
    for (let i = 0; i < 52000; i++) { const x = r() * W, y = r() * Hh, s = R(.6, 2.1);
      g.fillStyle = `rgba(86,44,30,${R(.1, .32)})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,224,200,.13)'; g.fillRect(x - s, y + s, s * 1.6, 1);
      b.fillStyle = `rgba(30,30,30,${R(.25, .6)})`; b.beginPath(); b.arc(x, y, s, 0, 7); b.fill(); }
    for (let i = 0; i < 60000; i++) { const x = r() * W, y = r() * Hh, a = R(-.5, .5) + (r() < .5 ? .9 : -.7), l = R(5, 17);   // the fine cross-hatch of skin
      b.strokeStyle = r() < .6 ? 'rgba(45,45,45,.28)' : 'rgba(200,200,200,.2)'; b.lineWidth = 1; b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); b.stroke(); }
    for (let i = 0; i < 90; i++) blob(g, r() * W, r() * Hh, R(2.5, 7), '112,62,38', R(.25, .55));
    const line = (pts, w, a, deep) => { for (const [c, lw, st] of [[g, w, `rgba(92,46,34,${a})`], [b, w * 1.3, `rgba(20,20,20,${deep})`]]) { c.strokeStyle = st; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(pts[0]), Y(pts[1])); c.quadraticCurveTo(X(pts[2]), Y(pts[3]), X(pts[4]), Y(pts[5])); c.stroke(); } };
    for (const s of [-1, 1]) {
      blob(g, X(s * 1.5), Y(.45), 190, '104,56,52', .5, .8); blob(g, X(s * EX), Y(-.85), 260, '128,76,78', .34, .35); blob(g, X(s * EX), Y(1.1), 280, '112,66,50', .34, .34);
      blob(g, X(s * 4.9), Y(-2.2), 380, '176,82,66', .3, .7);
      for (let i = 0; i < 8; i++) { const a = R(-.62, .55), x0 = s * R(4.72, 4.95), y0 = .1 + a * .45, l = R(.45, 1.35); line([x0, y0, x0 + s * l * .5, y0 + a * l * .55 + R(-.08, .08), x0 + s * l, y0 + a * l * 1.1], R(1.5, 3.5), R(.18, .4), R(.35, .75)); }
      for (let i = 0; i < 7; i++) { const d = .66 + i * .135 + R(-.03, .03), w = R(.8, 1.5); line([s * (EX - w), -d * .8, s * (EX + R(-.2, .2)), -d - .28, s * (EX + w * R(.9, 1.2)), -d * .72], R(1.2, 3), R(.12, .3), R(.2, .55)); }
      for (let i = 0; i < 3; i++) line([s * (EX - 1.4), .62 + i * .14, s * EX, 1.15 + i * .17, s * (EX + 1.5), .74 + i * .1], i ? 2 : 6, i ? .16 : .42, i ? .3 : .8);
      blob(g, X(s * 3.2), Y(1.95), 340, '86,56,40', .35, .22);
    }
    for (let i = 0; i < 5; i++) line([-5, 2.75 + i * .42 + R(-.1, .1), R(-1, 1), 3.05 + i * .42, 5, 2.75 + i * .42 + R(-.1, .1)], R(3, 6), .2, .5);
    for (let i = 0; i < 3; i++) line([-.16 + i * .16, 2.35, -.24 + i * .22, 1.8, -.2 + i * .2, 1.35], 3, .2, .45);
  });
  const bt = new THREE.CanvasTexture(bump); bt.anisotropy = 8; return [col, bt];
}

function irisTexture(base, inner) {
  return canvasTex(768, 768, g => {
    const r = seeded(base.length * 977 + parseInt(base.slice(1), 16) % 9973), C = 384, R = 384;
    const q = g.createRadialGradient(C, C, 0, C, C, R); q.addColorStop(.28, inner); q.addColorStop(.52, base); q.addColorStop(.86, base); q.addColorStop(1, '#0b0f12');
    g.fillStyle = q; g.fillRect(0, 0, 768, 768);
    const A = new THREE.Color(base), I = new THREE.Color(inner), c = new THREE.Color();
    for (let i = 0; i < 2600; i++) {
      const a = r() * 6.2832, r0 = R * (.3 + r() * .5), r1 = Math.min(R * .96, r0 + R * (.08 + r() * .4)), light = r();
      c.copy(light < .3 ? I : A).offsetHSL((r() - .5) * .05, 0, light < .55 ? .1 + r() * .24 : -.08 - r() * .18);
      g.strokeStyle = `rgba(${c.r ** .45 * 255 | 0},${c.g ** .45 * 255 | 0},${c.b ** .45 * 255 | 0},${.16 + r() * .38})`; g.lineWidth = .8 + r() * 3;
      g.beginPath(); g.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0); const am = a + (r() - .5) * .16; g.quadraticCurveTo(C + Math.cos(am) * (r0 + r1) / 2, C + Math.sin(am) * (r0 + r1) / 2, C + Math.cos(a + (r() - .5) * .07) * r1, C + Math.sin(a + (r() - .5) * .07) * r1); g.stroke();
    }
    g.strokeStyle = inner; g.globalAlpha = .75; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, rr = R * (.45 + .035 * Math.sin(i * 2.3) + r() * .03); g[i ? 'lineTo' : 'moveTo'](C + Math.cos(a) * rr, C + Math.sin(a) * rr); } g.stroke(); g.globalAlpha = 1;
    for (let i = 0; i < 60; i++) { const a = r() * 6.2832, rr = R * (.5 + r() * .34); blob(g, C + Math.cos(a) * rr, C + Math.sin(a) * rr, 6 + r() * 16, '12,14,16', .5); }
    const l = g.createRadialGradient(C, C, R * .78, C, C, R); l.addColorStop(0, 'rgba(5,8,10,0)'); l.addColorStop(1, 'rgba(5,8,10,.95)'); g.fillStyle = l; g.fillRect(0, 0, 768, 768);
  });
}
function scleraTexture() {
  return canvasTex(1024, 512, g => {
    const r = seeded(811); g.fillStyle = '#d9d0c6'; g.fillRect(0, 0, 1024, 512);
    // the front of a three.js sphere turned to face +z sits at the middle of a quarter of the way across
    const cx = 256, cy = 256;
    for (const s of [-1, 1]) { blob(g, cx + s * 170, cy, 150, '178,96,86', .6); }
    for (let i = 0; i < 70; i++) { const s = r() < .5 ? -1 : 1; let x = cx + s * (165 + r() * 60), y = cy + (r() - .5) * 190, w = .7 + r() * 1.8;
      g.strokeStyle = `rgba(160,52,44,${.18 + r() * .35})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 9; k++) { x -= s * (4 + r() * 9); y += (r() - .5) * 13 + (cy - y) * .03; g.lineTo(x, y); if (Math.abs(x - cx) < 74) break; } g.stroke(); }
  });
}

// a ribbon along a quadratic curve, tapering to nothing
function strand(P, I, N, C, a, b, c, wd, col, segs = 5) {
  const base = P.length / 3, p = V3(), t = V3(), n = V3(), side = V3();
  for (let i = 0; i <= segs; i++) {
    const u = i / segs, v = 1 - u; p.set(0, 0, 0).addScaledVector(a, v * v).addScaledVector(b, 2 * u * v).addScaledVector(c, u * u);
    t.copy(b).sub(a).multiplyScalar(v).addScaledVector(c, u).addScaledVector(b, -u).normalize(); side.set(0, 0, 1).cross(t); if (side.lengthSq() < 1e-4) side.set(1, 0, 0); side.normalize(); n.copy(t).cross(side).normalize(); if (n.z < 0) n.negate();
    const w = wd * (1 - u * .94) / 2;
    P.push(p.x + side.x * w, p.y + side.y * w, p.z + side.z * w, p.x - side.x * w, p.y - side.y * w, p.z - side.z * w); N.push(n.x, n.y, n.z, n.x, n.y, n.z); C.push(col.r, col.g, col.b, col.r, col.g, col.b);
    if (i < segs) { const k = base + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
}
function ribbonGeo(P, I, N, C) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }

function studioEnv(renderer) {
  const s = new THREE.Scene(), dome = new THREE.SphereGeometry(50, 48, 24), p = dome.attributes.position, c = [], col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; if (y > 0) col.setRGB(.42, .5, .62).lerp(new THREE.Color(.1, .17, .34), y); else col.setRGB(.16, .12, .09).lerp(new THREE.Color(.025, .02, .018), -y);
    if (Math.abs(y) < .07) col.multiplyScalar(1.5); c.push(col.r, col.g, col.b); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); s.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (w, h, x, y, z, r, g, b) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(11, 8, -24, 20, 26, 9, 8.6, 8); panel(2.2, 22, 34, 6, 20, 3, 3.6, 4.6); panel(40, 2.5, 0, -6, 44, .75, .65, .5); panel(7, 3, 14, 26, 12, 3.5, 3.2, 2.8); panel(3, 3, -6, 3, 42, 1.4, 1.3, 1.2);
  for (let i = 0; i < 14; i++) panel(1.1, 3 + (i % 4), -33 + i * 5, -2 + (i % 3), 36, .18 + (i % 3) * .5, .2 + (i % 2) * .3, .22 + (i % 5) * .12);   // people and paint along the pit counter, as an eye would mirror them
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .01).texture; pm.dispose(); return t;
}

// ---------------------------------------------------------------- the eyes
const DRIVERS = [
  { iris: '#6c8db0', inner: '#8c9aa0', skin: '#c9c6cc', helm: '#0b0b0d', trim: '#e8e2d2', hood: '#e2ded2', brow: '#3c2616' },
  { iris: '#5c3616', inner: '#8a5a20', skin: '#b0a29c', helm: '#5e0f0c', trim: '#ece6d6', hood: '#d9d4c8', brow: '#17100c' },
  { iris: '#5d7466', inner: '#a07a34', skin: '#cccad0', helm: '#a8a496', trim: '#a81c16', hood: '#cfc8b6', brow: '#5a3c20' },
  { iris: '#5e7f9c', inner: '#7a8a90', skin: '#bcbac2', helm: '#14213f', trim: '#d8a428', hood: '#d2cfc6', brow: '#2a1c12' },
];
function buildEyes(renderer, env) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .46; scene.background = new THREE.Color(0x050507);
  const key = new THREE.DirectionalLight(0xfff0e2, 2.7); key.position.set(-8, 4.5, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9cc0ff, 1.7); rim.position.set(11, 1, 3); scene.add(rim);
  const low = new THREE.DirectionalLight(0xffb070, .35); low.position.set(2, -8, 6); scene.add(low);
  const U = { open_: { value: .9 }, pupil_: { value: 1 } };
  const [skinMap, skinBump] = skinTextures();
  const skin = new THREE.MeshPhysicalMaterial({ map: skinMap, bumpMap: skinBump, bumpScale: 2.4, roughness: .58, sheen: .3, sheenColor: new THREE.Color(0x5a342c), sheenRoughness: .6, clearcoat: .14, clearcoatRoughness: .42, side: THREE.DoubleSide });
  skin.onBeforeCompile = s => {
    s.uniforms.open_ = U.open_;
    s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = 'varying vec3 vP;\n' + LIDGLSL + '\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      {float ax=abs(vP.x)-${EX};if(abs(ax)<1.5){vec2 l=lids_(vP.xy);if(vP.y<l.x&&vP.y>l.y)discard;
        float e=min(abs(vP.y-l.x),abs(vP.y-l.y)),k=1.-smoothstep(1.2,1.5,abs(ax));
        diffuseColor.rgb*=mix(vec3(1.),vec3(1.0,.84,.8),(1.-smoothstep(.02,.16,e))*k);
        diffuseColor.rgb*=1.-.34*(1.-smoothstep(.0,.07,abs(vP.y-l.x)))*k;}}
      diffuseColor.rgb*=mix(1.,.2,smoothstep(.95,2.45,vP.y))*mix(1.,.3,smoothstep(3.7,5.6,abs(vP.x)))*mix(1.,.7,smoothstep(1.35,2.2,-vP.y));`);
  };
  const flesh = new THREE.Mesh(sheet(18, 12, 480, 320, 0), skin); scene.add(flesh);
  // the eyeballs
  const sclera = scleraTexture(), eyes = [];
  const irisU = { value: null };
  const ball = new THREE.MeshPhysicalMaterial({ map: sclera, roughness: .26, clearcoat: .5, clearcoatRoughness: .08, envMapIntensity: .55 });
  ball.onBeforeCompile = s => {
    s.uniforms.open_ = U.open_; s.uniforms.pupil_ = U.pupil_; s.uniforms.iris_ = irisU;
    s.vertexShader = 'varying vec3 vO,vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vO,vW;uniform sampler2D iris_;uniform float pupil_;\n' + LIDGLSL + '\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      {vec3 d=normalize(vO);float a=acos(clamp(d.z,-1.,1.)),IR=.455;
       if(a<IR*1.12){vec2 q=d.xy/sin(IR);float r=length(q),pr=.34*pupil_;float rr=r<pr?r*.3/pr:.3+(r-pr)/(1.-pr)*.7;vec2 st=q/max(r,1e-4)*rr;
         vec3 ic=texture2D(iris_,st*.5+.5).rgb;ic*=1.05+.75*smoothstep(.1,-.7,q.y)*smoothstep(.3,.8,r);
         ic=mix(vec3(.004),ic,smoothstep(pr-.02,pr+.035,r));
         diffuseColor.rgb=mix(ic,diffuseColor.rgb*vec3(.7,.72,.75),smoothstep(.93,1.1,r));}
       vec2 l=lids_(vW.xy);float up=l.x-vW.y,dn=vW.y-l.y,ax=abs(abs(vW.x)-${EX});
       diffuseColor.rgb*=mix(.2,1.,smoothstep(-.02,.42,up))*mix(.62,1.,smoothstep(-.02,.16,dn))*(1.-.5*smoothstep(.7,1.4,ax));}`);
  };
  const cornea = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: .015, ior: 1.42, envMapIntensity: 2.6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const wet = new THREE.MeshPhysicalMaterial({ color: 0x8a5c50, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3a1c18, roughness: .8 });
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * EX, .05, EZ);
    const e = new THREE.Mesh(new THREE.SphereGeometry(ER, 96, 64), ball); g.add(e);
    const cg = new THREE.SphereGeometry(.85, 64, 32, 0, Math.PI * 2, 0, .782); cg.rotateX(Math.PI / 2); const c = new THREE.Mesh(cg, cornea); c.position.z = .622; g.add(c);
    scene.add(g); eyes.push(g);
    const back = new THREE.Mesh(new THREE.CircleGeometry(1.75, 40), dark); back.position.set(s * EX, .05, .3); back.scale.y = .6; scene.add(back);
    const car = new THREE.Mesh(new THREE.SphereGeometry(.125, 20, 14), wet); car.position.set(s * (EX - 1.34), -.04, H(s * (EX - 1.34), -.04) - .1); car.scale.set(1.15, .75, .6); scene.add(car);
  }
  // brows: some nine hundred hairs each
  const browMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, side: THREE.DoubleSide });
  {
    const r = seeded(57), P = [], I = [], N = [], C = [], c = new THREE.Color();
    for (const s of [-1, 1]) for (let i = 0; i < 950; i++) {
      const t = Math.pow(r(), .95), ax = 1.2 + t * 4.1 + (r() - .5) * .25, mid = 1.62 + .62 * Math.sin(Math.min(1, t * 1.25) * 1.9) - .75 * Math.pow(Math.max(0, t - .62) / .38, 2) * .6;
      const th = .34 * (1 - t * .62), y = mid + (r() + r() - 1) * th, a = lerp(1.35, -.28, Math.pow(t, .55)) + (r() - .5) * .45 - (y - mid) * .9, l = .26 + r() * .3;
      const p = (d, lift) => { const x = s * (ax + Math.cos(a) * d), yy = y + Math.sin(a) * d; return V3(x, yy, H(x, yy) + lift); };
      c.setScalar(.65 + r() * .75);
      strand(P, I, N, C, p(0, .01), p(l * .55, .09 + r() * .07), p(l, .05 + r() * .09), .021 + r() * .012, c, 4);
    }
    scene.add(new THREE.Mesh(ribbonGeo(P, I, N, C), browMat));
  }
  // the lids' wet margins and the lashes: rebuilt whenever the eyes move
  const lashMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, side: THREE.DoubleSide });
  const lashes = new THREE.Mesh(new THREE.BufferGeometry(), lashMat), margins = new THREE.Mesh(new THREE.BufferGeometry(), wet); lashes.frustumCulled = margins.frustumCulled = false; scene.add(lashes, margins);
  let built = -1;
  function shapeLids(o) {
    if (Math.abs(o - built) < .004) return; built = o; U.open_.value = o;
    const r = seeded(1971), P = [], I = [], N = [], C = [], c = new THREE.Color(), tubes = [];
    for (const s of [-1, 1]) {
      for (const [which, n, len, wd] of [[0, 150, .5, .026], [1, 80, .24, .019]]) for (let i = 0; i < n; i++) {
        const u = -.9 + 1.86 * (i + r()) / n, x = s * (EX + s * 0 + u * 1.5 * s), uo = u, xx = s * (EX + uo * 1.5), y = lids(s, xx, o)[which] + (which ? -.02 : .025);
        const L = len * (.5 + .5 * sm(uo, -.9, .35)) * (.7 + r() * .6), out = s * (uo * .62 + (r() - .5) * .22), dir = which ? -1 : 1, z = H(xx, y) + .03;
        const a = V3(xx, y, z), b = V3(xx + out * L * .45, y + dir * L * .12, z + L * .62), e = V3(xx + out * L * .95, y + dir * L * (which ? .62 : .52) * (which ? 1 : .35 + .65 * o) - (which ? 0 : (1 - o) * L * .55), z + L * (which ? .62 : .78));
        c.set('#1a100b').multiplyScalar(.6 + r() * .9); strand(P, I, N, C, a, b, e, wd * (.7 + r() * .6), c, 6);
      }
      for (const which of [0, 1]) { const pts = []; for (let k = 0; k <= 36; k++) { const u = -1 + k / 18, x = s * EX + u * 1.5, y = lids(s, x, o)[which]; pts.push(V3(x, y + (which ? -.015 : .015), H(x, y) - .012)); }
        tubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, which ? .032 : .028, 8)); }
    }
    lashes.geometry.dispose(); lashes.geometry = ribbonGeo(P, I, N, C);
    margins.geometry.dispose(); margins.geometry = mergeGeometries(tubes); for (const t of tubes) t.dispose();
  }
  // sweat
  { const r = seeded(33), drop = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: .04, envMapIntensity: 1.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), sg = new THREE.SphereGeometry(1, 14, 10);
    for (let i = 0; i < 90; i++) { const x = (r() - .5) * 10.5, y = r() < .55 ? 1.9 + r() * .9 : -1 - r() * 1.1, s = .018 + r() * r() * .065; const m = new THREE.Mesh(sg, drop); m.position.set(x, y, H(x, y) + s * .15); m.scale.set(s, s * 1.25, s * .75); scene.add(m); } }
  // the white fire-proof mask, pulled up over the nose: fine ribbed cloth, creased, with a rolled hem
  const knit = canvasTex(256, 256, g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); const r = seeded(5);
    for (let x = 0; x < 256; x += 8) { g.fillStyle = 'rgba(225,225,225,.75)'; g.fillRect(x + 1, 0, 3, 256); g.fillStyle = 'rgba(30,30,30,.55)'; g.fillRect(x + 6, 0, 2, 256); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? 'rgba(240,240,240,.5)' : 'rgba(20,20,20,.4)'; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 1.5); } }, false);
  knit.wrapS = knit.wrapT = THREE.RepeatWrapping; knit.repeat.set(9, 6);
  const rib = canvasTex(256, 256, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); const r = seeded(51); for (let x = 0; x < 256; x += 8) { g.fillStyle = 'rgba(86,74,58,.26)'; g.fillRect(x + 5, 0, 3, 256); } for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(110,94,72,${.05 + r() * .17})`; g.fillRect(r() * 256, r() * 256, 1.5 + r() * 3, 1.5 + r() * 2); } });
  rib.wrapS = rib.wrapT = THREE.RepeatWrapping; rib.repeat.copy(knit.repeat);
  const hood = new THREE.MeshStandardMaterial({ color: 0xc9c4b8, map: rib, bumpMap: knit, bumpScale: 6.5, roughness: .93, side: THREE.DoubleSide, envMapIntensity: .55 });
  const hem = x => -1.78 + 1.02 * Math.exp(-((x / 1.35) ** 2)) + .016 * x * x + .05 * Math.sin(x * 1.7);
  const lie = (x, y) => H(x, y) + .34 + .1 * Math.sin(x * 2.3 + y * 1.4) * Math.sin(y * 2.1 - x * .5) * sm(hem(x) - y, .3, 1.6) + .07 * Math.sin((hem(x) - y) * 7 + x * .6) * Math.exp(-(((hem(x) - y - 1.1) / .9) ** 2));
  const cloth = new THREE.PlaneGeometry(13, 1, 300, 110), cp = cloth.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), f = cp.getY(i) + .5, y = lerp(-7, hem(x), f); cp.setXYZ(i, x, y, lie(x, y)); }
  cloth.computeVertexNormals(); scene.add(new THREE.Mesh(cloth, hood));
  const hemPts = d => { const pts = []; for (let i = 0; i <= 80; i++) { const x = -6.5 + i / 80 * 13, y = hem(x) - d; pts.push(V3(x, y, lie(x, y) + .03)); } return new THREE.CatmullRomCurve3(pts); };
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(hemPts(.03), 320, .09, 10), hood), new THREE.Mesh(new THREE.TubeGeometry(hemPts(.34), 320, .028, 6), hood));
  { const thread = new THREE.MeshStandardMaterial({ color: 0x8d8272, roughness: .9 }), dash = new THREE.CylinderGeometry(.017, .017, .13, 5);   // two rows of stitching under the hem, and the seam down over the nose
    for (const d of [.2, .47]) { const c = hemPts(d), Y = V3(0, 1, 0); for (let i = 0; i < 74; i++) { const m = new THREE.Mesh(dash, thread); c.getPointAt((i + .5) / 74, m.position); m.position.z += .012; m.quaternion.setFromUnitVectors(Y, c.getTangentAt((i + .5) / 74)); scene.add(m); } }
    const seam = []; for (let i = 0; i <= 30; i++) { const y = hem(0) - .1 - i / 30 * 4.2; seam.push(V3(0, y, lie(0, y) + .015)); } scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam), 120, .045, 6), hood)); }
  // the helmet: padded black lining round the face, the painted shell outside it, and the edge of the visor across the top
  const cut = (mat, w, extra) => { mat.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = 'varying vec3 vP;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      {vec2 q=vec2(vP.x/${w.a.toFixed(3)},(vP.y-(${w.y.toFixed(3)}))/${w.b.toFixed(3)});float k=pow(pow(abs(q.x),4.)+pow(abs(q.y),4.),.25);if(k<1.)discard;${extra}}`); }; mat.customProgramCacheKey = () => 'cut' + w.a + extra.length; };
  const IN = { a: 5.75, b: 3.9, y: -1.2 }, OUT = { a: 6.8, b: 4.9, y: -1.2 };
  const lining = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, bumpMap: knit, bumpScale: 3, roughness: .92, side: THREE.DoubleSide, envMapIntensity: .25 });
  cut(lining, IN, 'diffuseColor.rgb*=mix(.35,1.,smoothstep(1.,1.12,k));');
  scene.add(new THREE.Mesh(sheet(20, 13, 300, 200, .56), lining));
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x0c0c0e, roughness: .32, clearcoat: 1, clearcoatRoughness: .04, side: THREE.DoubleSide, envMapIntensity: .7 });
  cut(paint, OUT, '');
  scene.add(new THREE.Mesh(sheet(22, 15, 220, 150, 1.0), paint));
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: .45 }), trim = new THREE.MeshPhysicalMaterial({ color: 0xe8e2d2, roughness: .3, clearcoat: 1 });
  const rimPts = (w, lift) => { const pts = []; for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), x = w.a * Math.sign(c) * Math.sqrt(Math.abs(c)), y = w.y + w.b * Math.sign(s) * Math.sqrt(Math.abs(s)); pts.push(V3(x, y, H(x, y) + lift)); } return new THREE.CatmullRomCurve3(pts, true); };
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(rimPts(IN, .58), 480, .2, 12, true), rubber), new THREE.Mesh(new THREE.TubeGeometry(rimPts(OUT, 1.04), 400, .2, 12, true), rubber));
  const brim = x => 2.06 - .01 * x * x, roofZ = (x, y) => 4.0 - x * x / 34 - (y - brim(x)) * .16;
  const band = new THREE.PlaneGeometry(19, 1, 160, 40), bp = band.attributes.position;
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), f = bp.getY(i) + .5, y = brim(x) + f * 6; bp.setXYZ(i, x, y, roofZ(x, y)); }
  band.computeVertexNormals();
  scene.add(new THREE.Mesh(band, new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: .24, clearcoat: 1, clearcoatRoughness: .3, clearcoat: .3, specularIntensity: .22, envMapIntensity: .12, side: THREE.DoubleSide })));
  const edge = (d, lift, rad, mat) => { const pts = []; for (let i = 0; i <= 60; i++) { const x = -9.5 + i / 60 * 19, y = brim(x) + d; pts.push(V3(x, y, roofZ(x, y) + lift)); } scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, rad, 10), mat)); };
  edge(0, 0, .075, new THREE.MeshPhysicalMaterial({ color: 0x0a0a0c, roughness: .12, clearcoat: 1, envMapIntensity: .9 })); edge(1.55, .05, .05, rubber);
  const snap = new THREE.MeshStandardMaterial({ color: 0xb9bcc2, metalness: 1, roughness: .28 });
  for (const x of [-4.9, 5.1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), snap), y = brim(x) + .95; m.position.set(x, y, roofZ(x, y)); m.scale.z = .55; scene.add(m); }
  // the red-and-white tag stitched to the helmet, upper right, as in the still
  for (const [y, w, hh, m] of ((red, white) => [[2.82, .74, .46, red], [2.38, .74, .4, white], [2.82, .44, .08, white], [2.38, .48, .07, rubber]])(new THREE.MeshPhysicalMaterial({ color: 0xb4160f, roughness: .35, clearcoat: 1 }), new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: .6 }))) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, hh, .07), m), x = 4.45 - (y - 2.6) * .14; q.position.set(x, y, roofZ(x, y) + (w < .6 ? .12 : .09)); q.rotation.z = -.12; scene.add(q); }
  // the glint: sun caught on the edge of the visor
  const star = canvasTex(256, 256, g => { blob(g, 128, 128, 46, '255,255,255', 1); blob(g, 128, 128, 120, '150,180,255', .3); blob(g, 150, 150, 34, '190,110,255', .35);
    for (const [a, l, w] of [[0, 124, .045], [1.5708, 70, .05], [.75, 44, .07], [-.8, 52, .07]]) { g.save(); g.translate(128, 128); g.rotate(a); blob(g, 0, 0, l, '235,242,255', .95, w); g.restore(); } });
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true })); glint.position.set(.28, 2.11, 4.3); scene.add(glint);

  const irises = DRIVERS.map(d => irisTexture(d.iris, d.inner));
  const camera = new THREE.PerspectiveCamera(17, 16 / 9, 2, 80);
  let cur = -1;
  // v picks the driver and framing; u runs 0..1 over the shot; t is the film's clock
  function frame(v, u, t, aspect, crash = false) {
    const k = v % 4, d = DRIVERS[k];
    if (k !== cur) { cur = k; irisU.value = irises[k]; skin.color.set(d.skin); paint.color.set(d.helm); trim.color.set(d.trim); hood.color.set(d.hood); browMat.color.set(d.brow); }
    const blink = at => Math.max(0, 1 - Math.abs(t - at) / .09), ph = (t + k * 1.7) % 3.9;
    let o = .73 - .1 * sm(u, .45, .9) + .025 * Math.sin(t * 2.1); o *= 1 - Math.max(0, 1 - Math.abs(ph - 2.2) / .1) * .98;
    if(crash)o=lerp(.66,1.0,sm(u,.15,.8));
    shapeLids(clamp(o, .02, 1));
    // the eyes hunt, settle, then snap to the lens
    const step = Math.floor(t * 1.45 + k * 3), hs = n => (Math.sin(n * 91.7) * 4375.85) % 1, e = sm((t * 1.45 + k * 3) % 1, 0, .09), settle = 1 - sm(u, .55, .62);
    const gx = lerp(hs(step - 1), hs(step), e) * .13 * settle, gy = lerp(hs(step + 38), hs(step + 39), e) * .05 * settle + (Math.sin(t * 31) + Math.sin(t * 47)) * .0012;
    eyes.forEach((g, i) => g.rotation.set(-gy - .015, gx + (i ? -.012 : .012), 0));
    U.pupil_.value = 1.1 - .34 * sm(u, .15, .8) + .02 * Math.sin(t * 9);
    glint.scale.setScalar(1.15 + .35 * Math.sin(t * 5.3) * Math.sin(t * 3.1)); glint.position.x = .28 + .5 * Math.sin(t * .9 + k * 2);
    camera.aspect = aspect;
    const wide = (crash ? 21.2 : [13.6, 11.4, 9, 14][k]) * (1 - (crash?.035:.09) * u), tan = Math.tan(camera.fov * Math.PI / 360), dist = crash ? Math.max(wide / (2*tan*aspect), 11.4/(2*tan)) : wide / (2 * tan * Math.max(aspect, 1.2));
    const side = [0, -.35, .55, 0][k], cx = [.1 - .5 * u, -1.1 + .5 * u, 1.9 - .4 * u, 0][k];
    const sx = Math.sin(t * 1.9) * .025 + Math.sin(t * 17) * .006, sy = Math.sin(t * 1.3) * .03 + Math.sin(t * 23) * .005;
    camera.position.set(crash?sx:cx + side * 3.2 + sx, crash?-.35+sy:.15 + sy - .35, 1.7 + dist); camera.lookAt(crash?0:cx + sx * .5, crash?-.65:.2 + sy * .5, 1.6); camera.updateProjectionMatrix();
    return { scene, camera, focus: camera.position.distanceTo(V3(cx, .1, 1.68)), aperture: crash?.035:.075, exposure: 1.0 };
  }
  return { frame };
}

// ---------------------------------------------------------------- the stopwatch
function buildWatch(renderer, env, swFace) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = .75; scene.background = new THREE.Color(0x050403);
  const key = new THREE.DirectionalLight(0xffe2bc, 2.2); key.position.set(-6, 8, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); key.shadow.bias = -.0002; key.shadow.normalBias = .015; key.shadow.radius = 4; scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc2ff, 1.1); rim.position.set(9, -2, 4); scene.add(rim);
  const add = (geo, mat, x = 0, y = 0, z = 0, par = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const r = seeded(92);
  const brush = canvasTex(1024, 1024, g => { g.fillStyle = '#777'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${r() < .5 ? '210,210,210' : '40,40,40'},${.05 + r() * .18})`; g.lineWidth = .6 + r(); g.beginPath(); const x = r() * 1024, y = r() * 1024; g.arc(x, y, 20 + r() * 260, r() * 6, r() * 6 + .5); g.stroke(); } }, false);
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe4e0d6, metalness: 1, roughness: .2, roughnessMap: brush }), chrome2 = new THREE.MeshStandardMaterial({ color: 0xcfcac0, metalness: 1, roughness: .34 });
  const black = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: .42, metalness: .35 });
  // the board: worn black leather, stitched, with its screws
  const lb = document.createElement('canvas'); lb.width = lb.height = 2048; const b = lb.getContext('2d'); b.fillStyle = '#808080'; b.fillRect(0, 0, 2048, 2048);
  const leather = canvasTex(2048, 2048, g => { g.fillStyle = '#2b1a10'; g.fillRect(0, 0, 2048, 2048);
    for (let i = 0; i < 700; i++) blob(g, r() * 2048, r() * 2048, 30 + r() * 220, r() < .5 ? '92,54,28' : '8,4,2', .08 + r() * .2);
    for (let i = 0; i < 26000; i++) { const x = r() * 2048, y = r() * 2048, s = 3 + r() * 8; b.strokeStyle = 'rgba(15,15,15,.55)'; b.lineWidth = 1.5 + r() * 2; b.beginPath(); b.ellipse(x, y, s, s * (.6 + r() * .5), r() * 3, 0, 4 + r() * 2); b.stroke(); blob(g, x, y, s, '120,78,46', .09); }
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(190,140,96,${.05 + r() * .17})`; g.lineWidth = .8 + r() * 1.4; const x = r() * 2048, y = r() * 2048; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 160, y + (r() - .5) * 60); g.stroke(); }
    for (const y of [300, 1748]) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 16; g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); g.strokeStyle = '#c9a56c'; g.lineWidth = 8; g.setLineDash([34, 24]); g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); g.setLineDash([]); } });
  const bt = new THREE.CanvasTexture(lb); add(new THREE.PlaneGeometry(26, 26), new THREE.MeshStandardMaterial({ map: leather, bumpMap: bt, bumpScale: 3, roughness: .55 }), 0, .8, -1.35).castShadow = false;
  // case, bezel, rehaut
  const lathe = (pts, mat, seg = 160) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); g.rotateX(Math.PI / 2); return add(g, mat); };
  lathe([[0, -1.3], [2.9, -1.3], [3.28, -1.1], [3.43, -.72], [3.44, -.34], [3.34, -.1], [3.4, -.02], [3.4, .06], [3.3, .1]], chrome);
  lathe([[3.31, .08], [3.36, .22], [3.3, .38], [3.16, .47], [3.03, .45], [2.99, .36]], chrome);
  lathe([[2.995, .37], [2.93, .3], [2.91, .12], [2.87, .015]], black);
  lathe([[3.37, -.2], [3.47, -.24], [3.47, -.3], [3.4, -.33]], chrome2);
  // the dial, drawn sharp
  const dial = canvasTex(2048, 2048, g => { g.translate(1024, 1024); swFace(g, 1024 / .855); const q = seeded(7); for (let i = 0; i < 5000; i++) { const a = q() * 6.2832, rr = Math.sqrt(q()) * 1020; g.fillStyle = `rgba(220,200,160,${q() * .07})`; g.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, 1.5 + q() * 2, 1.5 + q() * 2); }
    const age = g.createRadialGradient(0, 0, 650, 0, 0, 1024); age.addColorStop(0, 'rgba(150,100,40,0)'); age.addColorStop(1, 'rgba(150,100,40,.13)'); g.fillStyle = age; g.beginPath(); g.arc(0, 0, 1024, 0, 7); g.fill(); });
  const D = 2.89;
  add(new THREE.CircleGeometry(D, 160), new THREE.MeshStandardMaterial({ map: dial, bumpMap: dial, bumpScale: .5, roughness: .62, envMapIntensity: .45 }), 0, 0, 0).castShadow = false;
  const sub = add(new THREE.TorusGeometry(D * .233, .014, 8, 90), chrome, 0, D * .32, .006); sub.castShadow = false;
  // hands
  const hand = (len, wd, tail, mat, z, par) => { const s = new THREE.Shape(); s.moveTo(-wd / 2, 0); s.lineTo(-wd * .13, len * .93); s.lineTo(0, len); s.lineTo(wd * .13, len * .93); s.lineTo(wd / 2, 0); s.lineTo(wd * .36, -tail * .6); s.absarc(0, -tail, wd * .85, 1.15, 1.99, true); s.lineTo(-wd * .36, -tail * .6); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 24 }); const grp = new THREE.Group(); grp.position.z = z; par.add(grp); add(g, mat, 0, 0, 0, grp); return grp; };
  const red = new THREE.MeshPhysicalMaterial({ color: 0xd8351c, roughness: .35, clearcoat: .8, clearcoatRoughness: .1 }), cream = new THREE.MeshStandardMaterial({ color: 0xe9ddb8, roughness: .45, metalness: .25 });
  const subG = new THREE.Group(); subG.position.set(0, D * .32, 0); scene.add(subG);
  const minute = hand(D * .2, .09, D * .07, cream, .06, subG);
  const cyl = (rt, rb, h, mat, x, y, z, par = scene, seg = 48) => { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.rotateX(Math.PI / 2); return add(g, mat, x, y, z, par); };
  cyl(.05, .065, .1, chrome, 0, D * .32, .07);
  const sweep = hand(D * .955, .15, D * .24, red, .19, scene);
  cyl(.17, .2, .09, chrome, 0, 0, .17); cyl(.085, .13, .1, chrome, 0, 0, .25); cyl(.035, .045, .04, black, 0, 0, .31);
  // crown, pushers and bow
  const knurled = (rad, h, n) => { const g = new THREE.CylinderGeometry(rad, rad, h, n * 2, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z); if (q > rad * .5) { const k = Math.round((Math.atan2(z, x) + Math.PI) / Math.PI * n) % 2 ? 1.03 : .84; p.setX(i, x * k); p.setZ(i, z * k); } } const f = g.toNonIndexed(); f.computeVertexNormals(); return f; };
  const knob = (a, rad, h, stem) => { const g = new THREE.Group(); g.rotation.z = a; scene.add(g); const m = new THREE.Group(); g.add(m); add(new THREE.CylinderGeometry(rad * .45, rad * .55, stem, 32), chrome, 0, 3.32 + stem / 2, -.55, m); add(knurled(rad, h, 22), chrome2, 0, 3.32 + stem + h / 2, -.55, m); add(new THREE.SphereGeometry(rad * .96, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), chrome, 0, 3.32 + stem + h, -.55, m).scale.y = .3; return m; };
  const crown = knob(0, .52, .5, .45), left = knob(.66, .25, .34, .55); knob(-.66, .25, .34, .55);
  add(new THREE.TorusGeometry(1.02, .13, 20, 90, Math.PI * 1.35), chrome, 0, 4.72, -.55).rotation.z = -.55;
  // the clamp that holds it to the board
  for (const s of [-1, 1]) { const x = s * 3.62, strap = add(new THREE.BoxGeometry(1.2, .85, .22), chrome2, x + s * .35, -.9, -1.15); strap.rotation.z = s * .24; const sc = cyl(.24, .26, .2, chrome, x + s * .55, -.85, -1); add(new THREE.BoxGeometry(.4, .06, .05), black, 0, 0, .11, sc).rotation.z = .7 + s; }
  // the crystal: only what it reflects
  const R0 = 9.2, cap = Math.asin(3.0 / R0), cg = new THREE.SphereGeometry(R0, 120, 32, 0, Math.PI * 2, 0, cap); cg.rotateX(Math.PI / 2);
  const glass = add(cg, new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: .03, ior: 1.5, envMapIntensity: .62, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, .44 - R0 * Math.cos(cap)); glass.castShadow = glass.receiveShadow = false;

  const camera = new THREE.PerspectiveCamera(24, 16 / 9, 1, 80);
  const SHOTS = [   // [from, look, to, look, aperture]
    [[-3.6, -1.2, 6.6], [-.9, 1.9, .1], [-1.6, -.6, 6.4], [-.35, 2.15, .1], .13],    // under the sixty, the hand coming
    [[2.6, -4.6, 16.5], [0, .8, 0], [1.1, -3.4, 18.8], [0, .75, 0], .06],            // the whole watch on its board
    [[5.6, 3.1, 8.2], [.1, 4.0, -.4], [3.8, 3.8, 7.4], [0, 4.0, -.4], .14],          // the crown under the lens
    [[3.4, .4, 5.4], [.2, .35, .15], [2.2, -.5, 5.9], [-.1, .55, .15], .15],         // the heart of it
    [[0, -1.7, 21], [0, .78, 0], [0, -.5, 13.2], [0, 1.2, 0], .05],                  // the last count
  ];
  // sec: seconds on the dial; v: framing; u: 0..1 over the shot; press: the crown going down (0..1)
  function frame(v, u, sec, t, aspect, press = 0) {
    const beat = sec * 5, f = beat - Math.floor(beat), tick = (Math.floor(beat) + Math.min(1, f * 4.5) + (f > .22 && f < .4 ? Math.sin((f - .22) / .18 * Math.PI) * .12 : 0)) / 5;   // five beats a second, each with its little rebound
    sweep.rotation.z = -tick / 60 * Math.PI * 2; minute.rotation.z = -(29 + sec / 60) / 30 * Math.PI * 2;
    crown.position.y = -.2 * press; left.position.y = 0;
    const s = SHOTS[v % SHOTS.length], e = sm(u, 0, 1) * .5 + u * .5, L = (a, b2) => V3(lerp(a[0], b2[0], e), lerp(a[1], b2[1], e), lerp(a[2], b2[2], e));
    const p = L(s[0], s[2]), l = L(s[1], s[3]);
    camera.aspect = aspect; if (aspect < 1.5) p.sub(l).multiplyScalar(1.5 / Math.max(.6, aspect)).add(l);
    camera.position.copy(p); camera.position.x += Math.sin(t * 13) * .006; camera.position.y += Math.sin(t * 17) * .005; camera.lookAt(l); camera.updateProjectionMatrix();
    key.position.set(-6 + Math.sin(t * .7) * 2.2, 8, 9);
    return { scene, camera, focus: p.distanceTo(l), aperture: s[4], exposure: .95 };
  }
  return { frame };
}

// ---------------------------------------------------------------- the lens: render the set, blur by distance, develop
export function makeStudio(renderer, swFace, makeCars) {
  let eyes = null, watch = null, clock = null, flag = null, noses = null, env = null, rt = null, out = null;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), size = new THREE.Vector2(); quad.frustumCulled = false; qs.add(quad);
  const dof = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { map: { value: null }, depth: { value: null }, res: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 80 }, focus: { value: 20 }, aperture: { value: .08 }, exposure: { value: 1 }, maxr: { value: .022 }, far2: { value: 1 }, from2: { value: 99 } },
    vertexShader: FILM_VS,
    fragmentShader: `uniform sampler2D map,depth;uniform vec2 res;uniform float near,far,focus,aperture,exposure,maxr,far2,from2;varying vec2 vUv;
      float Z(vec2 u){float d=texture2D(depth,u).x;return near*far/(far-d*(far-near));}
      float coc(float z){return min(abs(1.-focus/z)*aperture*res.y*mix(1.,far2,smoothstep(from2,from2*1.35,z)),res.y*maxr);}
      vec3 aces(vec3 x){x*=exposure;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 px=1./res;float zc=Z(vUv),cs=coc(zc),tot=1.,rad=.6;vec3 col=aces(texture2D(map,vUv).rgb);float mx=res.y*maxr,ang=0.,st=mx*mx/290.;
        for(int i=0;i<150;i++){if(rad>=mx)break;vec2 tc=vUv+vec2(cos(ang),sin(ang))*px*rad;float z=Z(tc),s=coc(z);if(z>zc)s=min(s,cs*2.);
          float m=smoothstep(rad-.5,rad+.5,s);col+=mix(col/tot,aces(texture2D(map,tc).rgb),m);tot+=1.;rad+=st/rad;ang+=2.39996;}
        gl_FragColor=vec4(pow(col/tot,vec3(1./2.2)),1.);}` });
  function targets() {
    renderer.getDrawingBufferSize(size);
    if (rt && rt.width === size.x && rt.height === size.y) return;
    if (rt) { rt.dispose(); out.dispose(); }
    rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(size.x, size.y, THREE.UnsignedIntType) });
    out = new THREE.WebGLRenderTarget(size.x, size.y);
  }
  const ready = () => { if (!env) env = studioEnv(renderer); };
  const E = () => { ready(); return eyes || (eyes = buildEyes(renderer, env)); }, W = () => { ready(); return watch || (watch = buildWatch(renderer, env, swFace)); };
  const K = () => { ready(); return clock || (clock = buildBigClock(env)); }, F = () => { ready(); return flag || (flag = buildFlag(env)); }, N = () => { ready(); return noses || (noses = buildNoses(env, makeCars)); };
  const asp = () => innerWidth / innerHeight;
  // push: the jolt towards the subject on a heartbeat, 0 = none
  function shoot(o, grade, push = 0) {
    targets();
    o.camera.zoom = 1 + push; o.camera.updateProjectionMatrix();
    const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = true;
    renderer.setRenderTarget(rt); renderer.render(o.scene, o.camera);
    const u = dof.uniforms; u.map.value = rt.texture; u.depth.value = rt.depthTexture; u.res.value.copy(size); u.near.value = o.camera.near; u.far.value = o.camera.far; u.focus.value = o.focus; u.aperture.value = o.aperture; u.maxr.value = o.maxr || .022; u.far2.value = o.far2 || 1; u.from2.value = o.from2 || 99; u.exposure.value = o.exposure;
    quad.material = dof; renderer.setRenderTarget(out); renderer.render(qs, qc);
    grade.uniforms.tDiffuse.value = out.texture; grade.uniforms.res.value.copy(size); quad.material = grade; renderer.setRenderTarget(null); renderer.render(qs, qc);
    renderer.shadowMap.autoUpdate = sh;
  }
  return {
    prepare() { E(); W(); K(); F(); N(); },
    // built ahead, one set at a time (k: 0..4); then every set's scene and camera, and the lens and grade passes, for their shaders to be compiled before the film
    step(k) { [E, W, K, F, N][k](); },
    scenes() { const a = asp(); return [E().frame(0, 0, 0, a), W().frame(0, 0, 0, 0, a), K().frame(0, 0, 0, 0, a), F().frame(0, 0, 0, a), N().frame(0, 0, 0, a)]; },
    async warm(grade, more = [], fast) {
      const done = p => Promise.race([p, new Promise(r => setTimeout(r, 4000))]);   // never wait on a compile for ever
      targets(); const go = async (s, c, t) => { const was = renderer.getRenderTarget(); renderer.setRenderTarget(t); let p = null; try { p = fast || !renderer.compileAsync ? renderer.compile(s, c) : renderer.compileAsync(s, c); } finally { renderer.setRenderTarget(was); } await done(p);
        if (t && t === rt) { const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = true; renderer.setRenderTarget(rt); try { renderer.render(s, c); } finally { renderer.shadowMap.autoUpdate = sh; renderer.setRenderTarget(was); } }   // and drawn once, off screen, so its pictures and shadows are loaded too
        if (!fast) await new Promise(r => setTimeout(r, 30)); };
      for (const o of [...this.scenes(), ...more]) await go(o.scene, o.camera, rt);
      const m = quad.material; quad.material = dof; await go(qs, qc, out); quad.material = grade; await go(qs, qc, null); quad.material = m;
    },
    // owner 2026-12-27 (the crash stalled): the crash's eyes alone, built and compiled quietly ahead of time, so the first crash has nothing left to load
    async warmEyes(grade) { if (this.we || !renderer.getContext().getExtension('KHR_parallel_shader_compile')) return; this.we = 1; E(); targets(); const o = E().frame(0, .5, .8, asp(), true), wait = p => p;
      const comp = async (s, c, t) => { const was = renderer.getRenderTarget(); renderer.setRenderTarget(t); let p = null; try { p = renderer.compileAsync ? renderer.compileAsync(s, c) : renderer.compile(s, c); } finally { renderer.setRenderTarget(was); } await wait(p); };
      await comp(o.scene, o.camera, rt); const m = quad.material; quad.material = dof; const a = comp(qs, qc, out); quad.material = m; await a; const was = renderer.getRenderTarget(); renderer.setRenderTarget(rt); try { renderer.render(o.scene, o.camera); } finally { renderer.setRenderTarget(was); } },
    // for the other sets: the studio's reflections, and its lens
    env() { ready(); return env; }, shoot,
    eyes(grade, v, u, t, push) { shoot(E().frame(v, u, t, asp()), grade, push); },
    crashEyes(grade,u,t) { shoot(E().frame(0,u,t,asp(),true),grade,.80*sm(u,.12,1)); },
    watch(grade, v, u, sec, t, press, push) { shoot(W().frame(v, u, sec, t, asp(), press), grade, push); },
    clock(grade, v, u, mins, t, push) { shoot(K().frame(v, u, mins, t, asp()), grade, push); },
    flag(grade, v, u, t, push) { shoot(F().frame(v, u, t, asp()), grade, push); },
    noses(grade, v, u, t, push) { shoot(N().frame(v, u, t, asp()), grade, push); },
  };
}
