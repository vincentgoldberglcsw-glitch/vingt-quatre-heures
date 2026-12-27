// Alameda's houses, rebuilt (owner 2026-12-27: "the houses are poorly rendered"). Real clapboard and shingles at true size, framed sash windows with curtains,
// proper roofs with thickness and eaves, porches with turned posts or brick piers, bays, turrets, steps and planting. Own random numbers. Local +z faces the street.
import * as THREE from 'three';
import {leafMass} from './leafy.js';
const D2 = THREE.DoubleSide; let K = null;
const cv = (w, h, f, rep = true, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = o => new THREE.MeshStandardMaterial({roughness: .9, ...o});
function kit() {
  if (K) return K; let s = 4211; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const grey = v => { v |= 0; return `rgb(${v},${v},${v})`; };
  // each picture covers 2 m of wall or roof
  const clap = cv(512, 512, (g, w, h) => { const n = 14, q = h / n; for (let i = 0; i < n; i++) { const v = 226 + r() * 18, gr = g.createLinearGradient(0, i * q, 0, (i + 1) * q); gr.addColorStop(0, grey(v - 74)); gr.addColorStop(.14, grey(v - 10)); gr.addColorStop(.9, grey(v)); gr.addColorStop(1, grey(v + 8)); g.fillStyle = gr; g.fillRect(0, i * q, w, q + 1); for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(70,60,48,.05)'; g.fillRect(r() * w, i * q + 4 + r() * (q - 8), 40 + r() * 160, 1); } g.fillStyle = 'rgba(50,44,36,.35)'; g.fillRect(r() * w | 0, i * q + 3, 1.5, q - 3); } });
  const shake = cv(512, 512, (g, w, h) => { const n = 10, q = h / n; g.fillStyle = '#777'; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { let x = -r() * 40; while (x < w) { const a = 26 + r() * 32, v = 188 + r() * 60, dy = r() * 3; g.fillStyle = grey(v); g.fillRect(x + 1, i * q + 3, a - 2, q - 3 - dy); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 1, i * q, a, 4); x += a; } } });
  const roof = cv(512, 512, (g, w, h) => { const n = 14, q = h / n; g.fillStyle = '#6e6e6e'; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { let x = i % 2 ? -32 : 0; while (x < w) { const v = 168 + r() * 74; g.fillStyle = grey(v); g.fillRect(x + 1, i * q + 2, 62, q - 2); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 1, i * q, 63, 3.5); x += 64; } } for (let i = 0; i < 5000; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.1)' : 'rgba(255,255,255,.1)'; g.fillRect(r() * w, r() * h, 1.6, 1.6); } });
  const brick = cv(512, 512, (g, w, h) => { g.fillStyle = '#b9aea0'; g.fillRect(0, 0, w, h); const n = 26, q = h / n; for (let i = 0; i < n; i++) for (let x = i % 2 ? -26 : 0; x < w; x += 52) { const v = r(); g.fillStyle = `rgb(${134 + v * 46 | 0},${66 + v * 30 | 0},${48 + v * 22 | 0})`; g.fillRect(x + 1.5, i * q + 1.5, 49, q - 3); } });
  const tile = cv(512, 512, (g, w, h) => { const c = 16, q = w / c; for (let y = 0; y < 10; y++) for (let x = 0; x < c; x++) { const v = r(), gr = g.createLinearGradient(x * q, 0, (x + 1) * q, 0); const b = [176 + v * 42, 84 + v * 28, 54 + v * 18]; const m = f => `rgb(${b.map(z => z * f | 0)})`; gr.addColorStop(0, m(.42)); gr.addColorStop(.35, m(1.08)); gr.addColorStop(.65, m(1)); gr.addColorStop(1, m(.45)); g.fillStyle = gr; g.fillRect(x * q, y * h / 10, q + 1, h / 10 + 1); g.fillStyle = 'rgba(40,12,4,.5)'; g.fillRect(x * q, y * h / 10, q, 5); } });
  const stucco = cv(512, 512, (g, w, h) => { g.fillStyle = '#eeeeee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 205 + r() * 50; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); } });
  // sash panes: a dim room, a blind or curtains, and the sky in the glass
  const pane = [0, 1, 2, 3].map(k => cv(256, 384, (g, w, h) => { g.fillStyle = ['#46525a', '#5c5648', '#3f4c55', '#565048'][k]; g.fillRect(0, 0, w, h); const c = ['#efe7d4', '#d9d0bb', '#e9e4da', '#cfc6b0'][k];
    if (k === 1) { for (let y = 0; y < h * .55; y += 11) { g.fillStyle = c; g.fillRect(0, y, w, 8); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y + 8, w, 3); } } else for (const sd of [0, 1]) for (let i = 0; i < 6; i++) { const cw = w * (k === 3 ? .4 : .3) / 6, x = sd ? w - (i + 1) * cw : i * cw; const gr = g.createLinearGradient(x, 0, x + cw, 0); gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = c; g.fillRect(x, 0, cw + 1, h); g.fillStyle = gr; g.fillRect(x, 0, cw + 1, h); }
    const s_ = g.createLinearGradient(0, 0, w, h); s_.addColorStop(0, 'rgba(206,224,238,.62)'); s_.addColorStop(.32, 'rgba(190,212,228,.30)'); s_.addColorStop(.34, 'rgba(190,212,228,.08)'); s_.addColorStop(.6, 'rgba(200,220,235,.05)'); s_.addColorStop(.62, 'rgba(200,220,235,.26)'); s_.addColorStop(1, 'rgba(180,200,215,.12)'); g.fillStyle = s_; g.fillRect(0, 0, w, h); }, false));
  const door = cv(256, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const P = (x, y, a, b) => { g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(x, y, a, b); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x + 5, y + 6, a - 8, b - 9); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(x + 14, y + 16, a - 28, b - 30); }; P(28, 270, 92, 206); P(136, 270, 92, 206); const gr = g.createLinearGradient(0, 30, w, 230); gr.addColorStop(0, '#a9bcc6'); gr.addColorStop(.5, '#4d5d66'); gr.addColorStop(1, '#35434b'); g.fillStyle = '#333'; g.fillRect(28, 30, 200, 210); g.fillStyle = gr; g.fillRect(36, 38, 184, 194); }, false);
  const T = {clap, shake, roof, brick, tile, stucco}, C = new Map();
  const tiled = (n, col, x = {}) => { const k = n + col; if (!C.has(k)) { const m = std({map: T[n], color: col, bumpMap: T[n], bumpScale: n === 'stucco' ? .4 : 1.1, ...x}); m.userData.m = 2; C.set(k, m); } return C.get(k); };
  const plain = (col, x = {}) => { const k = 'p' + col + JSON.stringify(x); if (!C.has(k)) C.set(k, std({color: col, ...x})); return C.get(k); };
  const doorM = col => { const k = 'd' + col; if (!C.has(k)) C.set(k, std({map: door, color: col, roughness: .45})); return C.get(k); };
  return K = {T, tiled, plain, doorM, pane: pane.map(m => std({map: m, roughness: .12, metalness: .05, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: .13}))};
}
export const homeKit = kit;
export const paneMat = k => kit().pane[k % 4];
// a builder: boxes and shapes whose pictures are laid on at true size
export function builder(g) {
  const fit = (geo, m) => { if (!m.userData.m) return geo; const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, k = 1 / m.userData.m; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ax > ay && ax > az) u.setXY(i, p.getZ(i) * k, p.getY(i) * k); else if (ay > az) u.setXY(i, p.getX(i) * k, p.getZ(i) * k); else u.setXY(i, p.getX(i) * k, p.getY(i) * k); } return geo; };
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => { const o = new THREE.Mesh(fit(geo, m), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const box = (a, b, c, m, x, y, z, rx, ry, rz, par) => add(new THREE.BoxGeometry(a, b, c), m, x, y, z, rx, ry, rz, par);
  const cyl = (a, b, h, n, m, x, y, z, rx, ry, rz, par) => add(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z, rx, ry, rz, par);
  const lathe = (pts, n, m, x, y, z, par) => add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), n), m, x, y, z, 0, 0, 0, par);
  return {add, box, cyl, lathe};
}
// a pitched roof with thickness, eaves, fascia, ridge and walled gable ends. Ridge along local z (or x)
export function gableRoof(g, {L, D, rise, oh = .55, y = 0, x = 0, z = 0, along = 'z', roof, wall, trim, t = .16, ends = 3, cap = true}) {
  const o = new THREE.Group(), b = builder(o), a = Math.atan2(rise, D / 2), run = D / 2 + oh, sl = run / Math.cos(a), LL = L + oh * 1.3;
  for (const s of [-1, 1]) { b.box(sl, t, LL, roof, s * run / 2, rise - run / 2 * Math.tan(a) + t * .55, 0, 0, 0, -s * a); const fy = rise - run * Math.tan(a); b.box(.07, .2, LL, trim, s * run, fy, 0); b.cyl(.07, .07, LL, 7, trim, s * (run + .08), fy + .06, 0, Math.PI / 2);
    for (const e of [-1, 1]) b.box(sl, .24, .07, trim, s * run / 2, rise - run / 2 * Math.tan(a) - .03, e * LL / 2, 0, 0, -s * a); }
  if (cap) b.box(.3, .1, LL, roof, 0, rise + t * 1.2, 0);
  const sh = new THREE.Shape(); sh.moveTo(-D / 2, 0); sh.lineTo(D / 2, 0); sh.lineTo(0, rise); for (const e of [-1, 1]) if (ends & (e > 0 ? 1 : 2)) b.add(new THREE.ShapeGeometry(sh), wall, 0, 0, e * L / 2, 0, e > 0 ? 0 : Math.PI);
  o.position.set(x, y, z); if (along === 'x') o.rotation.y = Math.PI / 2; g.add(o); return o;
}
// a framed double-hung window; face: rotation about y, set on a wall plane at (x,z)
export function sash(b, k, trim, x, y, z, w, h, ry = 0, n = 0, cap = true) {
  const p = new THREE.Group(), q = builder(p); q.add(new THREE.PlaneGeometry(w, h), k.pane[n % 4], 0, 0, .035);
  for (const s of [-1, 1]) q.box(.13, h + .1, .11, trim, s * (w / 2 + .055), 0, .05); q.box(w + .36, .17, .13, trim, 0, h / 2 + .08, .06); if (cap) q.box(w + .5, .06, .22, trim, 0, h / 2 + .19, .1); q.box(w + .44, .09, .24, trim, 0, -h / 2 - .05, .1); q.box(w + .24, .12, .08, trim, 0, -h / 2 - .15, .05);
  q.box(w, .07, .07, trim, 0, 0, .05); if (w > .7) q.box(.035, h / 2, .04, trim, 0, h / 4, .05); p.position.set(x, y, z); p.rotation.y = ry; b.g.add(p); }
export function buildHome({w, d, h, rise, style, col, num, tower, seed = 1, scale = 1}) {
  let s = (seed * 7919 + 17) % 2147483647 || 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + r() * (b - a), pick = a => a[r() * a.length | 0];
  const k = kit(), g = new THREE.Group(), b = builder(g); b.g = g; const craft = style === 'craft', c0 = new THREE.Color(col); if (craft) c0.lerp(new THREE.Color(0xffffff), .2); const c1 = c0.clone().offsetHSL(rr(-.03, .03), .02, craft ? .09 : -.09);
  const wall = k.tiled('clap', c0.getHex()), wall2 = k.tiled('shake', c1.getHex()), trim = k.plain(craft ? pick([0xf3efe2, 0xe9dfc8]) : 0xf8f5ec, {roughness: .6}), rf = k.tiled('roof', pick([0x8d7f72, 0x7d8086, 0x9a7f6c, 0x7c8a80])), brick = k.tiled('brick', 0xffffff), conc = k.plain(0xb9b4a8), dk = k.plain(0x8a7a68), dr = k.doorM(pick([0x9c3022, 0x2a5a78, 0x35684a, 0xc78a2c, 0x5c2f3c]));
  const b0 = .6, up = h * .53, f = d / 2, top = h + .5; let n = seed;
  b.box(w, h - .1, d, wall, 0, b0 + (h - .1) / 2, 0); b.box(w + .14, b0, d + .14, craft ? brick : conc, 0, b0 / 2, 0); b.box(w + .12, .22, d + .12, trim, 0, b0 + up, 0); b.box(w + .16, .34, d + .16, trim, 0, top - .12, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(.2, h, .2, trim, x * (w / 2 - .06), b0 + h / 2 - .1, z * (f - .06));
  gableRoof(g, {L: d, D: w, rise, y: top, oh: craft ? .95 : .5, roof: rf, wall: wall2, trim});
  // gable end: a window or louvres, and the trim that belongs to the style
  sash(b, k, trim, 0, top + rise * .32, f + .02, .85, Math.min(1.1, rise * .42), 0, n++); 
  if (craft) for (const x of [-.93, -.46, .46, .93]) { const px = x * w / 2, py = top + rise * (1 - Math.abs(x)) - .18; b.box(.14, .14, .85, trim, px, py, f + .42); b.box(.12, .8, .12, trim, px, py - .42, f + .08); b.box(.1, .95, .1, trim, px, py - .36, f + .36, -.82); }
  else { for (let i = 0; i < 13; i++) b.box(.1, .26, .3, trim, -w / 2 + .3 + i * (w - .6) / 12, top - .42, f + .2); for (const q of [-1, 1]) b.box(w * .19, .1, .09, trim, q * w * .09, top + rise * .8, f + .34, 0, 0, -q * .5); b.cyl(.05, .09, 1.1, 8, trim, 0, top + rise + .55, f + .3); b.add(new THREE.SphereGeometry(.13, 8, 6), trim, 0, top + rise + 1.1, f + .3); }
  // sides and back
  for (const q of [-1, 1]) for (const [zz, yy] of [[-.3, 0], [.02, 0], [.3, 0], [-.3, 1], [.24, 1]]) sash(b, k, trim, q * (w / 2 + .01), yy ? b0 + up + (h - up) * .5 : b0 + up * .55, zz * d, .95, yy ? 1.35 : 1.6, q * Math.PI / 2, n++);
  for (const x of [-.3, .05, .33]) for (const yy of [0, 1]) sash(b, k, trim, x * w, yy ? b0 + up + (h - up) * .5 : b0 + up * .55, -f - .01, .95, 1.35, Math.PI, n++);
  // porch
  const pw = w * (craft ? .68 : .6), px = -w * .16, pd = 2.5, pf = f + pd, dx = px - pw * .12, ph = b0 + up - .1; b.box(pw, b0 - .08, pd, craft ? brick : conc, px, b0 / 2 - .04, f + pd / 2); b.box(pw + .2, .1, pd + .15, dk, px, b0, f + pd / 2 + .04);
  b.add(new THREE.PlaneGeometry(1.05, 2.2), dr, dx, b0 + 1.16, f + .06); for (const q of [-1, 1]) b.box(.14, 2.4, .12, trim, dx + q * .6, b0 + 1.2, f + .06); b.box(1.5, .18, .16, trim, dx, b0 + 2.42, f + .07); b.add(new THREE.SphereGeometry(.05, 8, 6), k.plain(0xc8a040, {metalness: .8, roughness: .3}), dx + .4, b0 + 1.05, f + .12); b.box(.95, .03, .6, k.plain(0x6a4a30), dx, b0 + .07, f + .6);
  sash(b, k, trim, px + pw * .24, b0 + up * .53, f + .01, 1.35, 1.6, 0, n++); b.add(new THREE.SphereGeometry(.12, 10, 8), k.plain(0xfff0c4, {emissive: 0xffdc98, emissiveIntensity: .9}), dx - .85, b0 + 2, f + .16);
  const stairs = (x, sw) => { for (let i = 0; i < 3; i++) b.box(sw, .2, .36, conc, x, b0 - .2 * (i + 1) + .05, pf + .2 + i * .34); b.box(sw, .06, 3.2, conc, x, .06, pf + 2.7); };
  const rail = (x0, x1, z, along) => { const L = Math.abs(x1 - x0), m = (x0 + x1) / 2, N = Math.max(2, L / .24 | 0), P = (a, bb, cc, u, y) => along ? b.box(cc, bb, a, trim, z, y, u) : b.box(a, bb, cc, trim, u, y, z); P(L, .08, .11, m, b0 + .98); P(L, .06, .07, m, b0 + .2); for (let i = 1; i < N; i++) P(.045, .74, .045, x0 + (x1 - x0) * i / N, b0 + .59); };
  const L0 = px - pw / 2 + .18, R0 = px + pw / 2 - .18, sx0 = dx - .75, sx1 = dx + .75;
  if (craft) { const xs = [L0 + .12, px + pw * .13, R0 - .12]; for (const x of xs) { b.box(.72, 1.15, .72, brick, x, .55 + b0 / 2, pf - .3); b.box(.86, .1, .86, conc, x, 1.18 + b0 / 2, pf - .3); const t = new THREE.CylinderGeometry(.2, .33, ph - 1.23 - b0 / 2, 4, 1); t.rotateY(Math.PI / 4); b.add(t.toNonIndexed(), trim, x, (ph + 1.23 + b0 / 2) / 2, pf - .3); }
    b.box(pw + .3, .34, .34, trim, px, ph + .14, pf - .3); for (const x of [L0, R0]) b.box(.26, .3, pd, trim, x, ph + .14, f + pd / 2); gableRoof(g, {L: pd + .2, D: pw + .2, rise: 1.15, y: ph + .3, x: px, z: f + pd / 2 - .1, oh: .5, roof: rf, wall: wall2, trim, ends: 1}); rail(xs[1] + .4, xs[2] - .4, pf - .3); rail(f + .1, pf - .6, L0 + .05, 1); rail(f + .1, pf - .6, R0 - .05, 1); stairs(dx, 1.7); }
  else { const prof = [[.12, 0], [.12, .5], [.07, .56], [.1, .66], [.1, 1.5], [.07, 1.58], [.11, 1.68], [.08, 1.76], [.08, ph - b0]]; for (const x of [L0, sx0 - .12, sx1 + .12, R0]) { b.lathe(prof, 9, trim, x, b0, pf - .16); for (const q of [-1, 1]) if (!(x === L0 && q < 0) && !(x === R0 && q > 0)) { b.add(new THREE.TorusGeometry(.42, .045, 5, 9, Math.PI / 2), trim, x + q * .46, ph - .5, pf - .16, 0, 0, q > 0 ? Math.PI / 2 : 0); } }
    b.box(pw + .1, .26, .26, trim, px, ph + .08, pf - .16); for (let x = L0 + .2; x < R0; x += .26) b.box(.05, .24, .05, trim, x, ph - .16, pf - .16); b.box(pw, .05, .06, trim, px, ph - .29, pf - .16); for (const x of [L0, R0]) b.box(.2, .26, pd, trim, x, ph + .08, f + pd / 2);
    const a = .3; b.box(pw + .8, .14, pd + .75, rf, px, ph + .56, f + pd / 2 + .18, a); b.box(pw + .8, .2, .08, trim, px, ph + .56 - Math.sin(a) * (pd + .75) / 2, f + pd / 2 + .18 + Math.cos(a) * (pd + .75) / 2); rail(L0, sx0 - .12, pf - .16); rail(sx1 + .12, R0, pf - .16); rail(f + .1, pf - .2, L0, 1); rail(f + .1, pf - .2, R0, 1); stairs(dx, 1.5); }
  // upstairs front, over the porch
  for (const x of craft ? [-.32, -.05] : [-.34, -.08]) sash(b, k, trim, x * w, b0 + up + (h - up) * .54, f + .01, 1, 1.4, 0, n++);
  // right-hand side of the front: turret, bay, or a broad window
  const bx = w * .33;
  if (tower) { const R = 1.75, tx = w / 2 - 1.1, tz = f - .5, H = h + 1.5; b.add(new THREE.CylinderGeometry(R, R, H, 8, 1).toNonIndexed(), wall, tx, b0 + H / 2, tz, 0, Math.PI / 8); b.add(new THREE.CylinderGeometry(R + .1, R + .1, b0, 8), conc, tx, b0 / 2, tz, 0, Math.PI / 8); for (const y of [b0 + up, b0 + H - .1]) b.add(new THREE.CylinderGeometry(R + .16, R + .1, .3, 8), trim, tx, y, tz, 0, Math.PI / 8);
    for (const y of [b0 + up * .53, b0 + up + (h - up) * .52]) for (const a of [-1, 0, 1, 2]) { const t = a * Math.PI / 4, q = R * Math.cos(Math.PI / 8) + .01; sash(b, k, trim, tx + Math.sin(t) * q, y, tz + Math.cos(t) * q, .72, 1.45, t, n++, false); }
    const cone = new THREE.CylinderGeometry(.02, R + .5, 3.4, 8, 1); b.add(cone.toNonIndexed(), rf, tx, b0 + H + 1.72, tz, 0, Math.PI / 8); b.cyl(.03, .06, 1, 6, trim, tx, b0 + H + 3.8, tz); b.add(new THREE.SphereGeometry(.14, 8, 6), trim, tx, b0 + H + 3.75, tz); }
  else if (!craft) { const W = w * .3, D = 1.05, a = Math.PI / 4, S = new THREE.Shape(); S.moveTo(-W / 2 - D * .75, 0); S.lineTo(-W / 2, -D); S.lineTo(W / 2, -D); S.lineTo(W / 2 + D * .75, 0); const slab = (y, H, m, sc = 1) => { const q = new THREE.ExtrudeGeometry(S, {depth: H, bevelEnabled: false}); q.rotateX(-Math.PI / 2); const o = b.add(q, m, bx - .2, y, f - .02); o.scale.set(sc, 1, sc); };
    slab(.05, b0, conc, 1.04); slab(b0, h - .5, wall); for (const y of [b0 + up - .1, b0 + h - .55]) slab(y, .3, trim, 1.1); slab(b0 + h - .25, .16, rf, 1.16);
    for (const y of [b0 + up * .53, b0 + up + (h - up) * .47]) { sash(b, k, trim, bx - .2, y, f + D, W * .72, 1.6, 0, n++); for (const q of [-1, 1]) sash(b, k, trim, bx - .2 + q * (W / 2 + D * .375), y, f + D / 2, .72, 1.6, q * Math.atan2(D, D * .75), n++, false); } }
  else { sash(b, k, trim, bx + .25, b0 + up * .53, f + .01, w * .17, 1.6, 0, n++); sash(b, k, trim, bx, b0 + up + (h - up) * .54, f + .01, 1.5, 1.4, 0, n++); }
  // chimney
  { const cx = -w * .27, cz = -d * .16, cy = top + rise * .46; b.box(.85, rise + 1.5, .7, brick, cx, cy + .5, cz); b.box(1.05, .16, .9, conc, cx, cy + .5 + (rise + 1.5) / 2, cz); for (const q of [-.2, .2]) b.cyl(.12, .14, .4, 8, k.plain(0xa8583c), cx + q, cy + .75 + (rise + 1.5) / 2, cz); }
  if (num) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(.7, .3), std({map: cv(128, 56, q => { q.fillStyle = '#1c2a4a'; q.fillRect(0, 0, 128, 56); q.fillStyle = '#f4f1e8'; q.font = '900 40px Arial'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(num, 64, 30); }, false)})); pl.position.set(dx + .95, b0 + 1.6, f + .08); g.add(pl); }
  // planting
  const green = [0x4c7a34, 0x5f8a3c, 0x3f6a30, 0x7c8f3a], fl = [0xd8629a, 0xe8c040, 0xc8506a, 0x9a78d0, 0xf0ece0]; const free = [px + pw / 2 + .5, w / 2 + .9]; for (let x = free[0]; x < free[1]; x += rr(.7, 1)) { const q = rr(.42, .75), o = leafMass(pick(green), q, q * .95, q); o.position.set(x, q * .75, f + (tower ? 1.9 : craft ? .75 : 1.75) + rr(0, .25)); g.add(o); if (r() < .5) { const e = leafMass(pick(fl), q * .5, q * .4, q * .5); e.position.copy(o.position); e.position.y += q * .75; e.position.z += q * .35; g.add(e); } }
  if (r() < .55) { const z = f + 6.2; for (let x = -w / 2 - 1.4; x < w / 2 + 1.6; x += .62) { if (Math.abs(x - dx) < 1.15) continue; const o = leafMass(0x66803a, .55, .55, .5); o.position.set(x, .5, z); o.rotation.y = r() * 6; g.add(o); } }
  g.traverse(o => { o.castShadow = o.receiveShadow = true; }); return g;
}
