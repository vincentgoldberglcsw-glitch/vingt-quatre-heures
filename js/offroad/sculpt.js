// Sculpted one-piece shapes: describe a form as a distance function f(x, y, z) in metres (negative inside), blend parts together, and mesh
// it as a single smooth skin. For moulded plastic, clay, animals, tree trunks: anything without a constant section to loft.
import * as THREE from 'three';
import {DETAIL} from './kit.js';

const {min, max, abs, hypot, sqrt, floor} = Math;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const mix = (a, b, t) => a + (b - a) * t;
export const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };   // blend two solids with a fillet
export const smax = (a, b, k) => -smin(-a, -b, k);                                                                 // cut or intersect with a rounded edge
export const ball = (x, y, z, cx, cy, cz, rx, ry = rx, rz = rx) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = hypot(a, b, c), g = hypot(a / rx, b / ry, c / rz); return g < 1e-9 ? -min(rx, ry, rz) : k * (k - 1) / g; };
export const box = (x, y, z, cx, cy, cz, hx, hy, hz, r = .01) => { const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r, c = abs(z - cz) - hz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
/** A limb from a to b, radius ra to rb. */
export const limb = (x, y, z, a, b, ra, rb = ra) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)); return hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - mix(ra, rb, t); };
/** Signed distance to a closed outline [[u, v], ...]: a side or front profile. */
export function outline(P) { return (u, v) => { let d = 1e9, s = 1; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], wx = u - P[i][0], wy = v - P[i][1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)), bx = wx - ex * t, by = wy - ey * t; d = min(d, bx * bx + by * by); const a = v >= P[i][1], b = v < P[j][1], c = ex * wy > ey * wx; if (a && b && c || !a && !b && !c) s = -s; } return s * sqrt(d); }; }
/** Straight-line lookup through [position, value] keys. */
export const keys = K => t => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return mix(K[i - 1][1], K[i][1], u * u * (3 - 2 * u)); } return K[K.length - 1][1]; };
const hash = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 2147483647 ^ 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967295; };
/** Smooth noise, 0 to 1. */
export function noise(x, y, z) { const i = floor(x), j = floor(y), k = floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), L = (a, b) => mix(hash(i, a, b), hash(i + 1, a, b), u); return mix(mix(L(j, k), L(j + 1, k), v), mix(L(j, k + 1), L(j + 1, k + 1), v), w); }

/**
 * Mesh the surface f = 0 inside a box (surface nets). Empty space is skipped in blocks.
 * @param {(x: number, y: number, z: number) => number} f
 * @param {{lo: number[], hi: number[], step: number, low?: number, color?: (x: number, y: number, z: number, n: number[]) => number[]}} o
 *   step is the cell size in metres; low is the size used at game detail (default 1.7 x step); color returns linear r, g, b per point
 */
export const sculpt = (f, o) => drain(sculptSteps(f, o));
/** Run a step-by-step build to its end. */
export function drain(g) { let r; do r = g.next(); while (!r.done); return r.value; }
/** The same work in small steps, so a game can build a form over many frames: call next() until done, then take value. */
export function* sculptSteps(f, {lo, hi, step, low = step * 1.7, color}) {
  const h = DETAIL.low ? low : step, N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = N, B = 8, at = (i, j, k) => i + nx * (j + ny * k), D = new Float32Array(nx * ny * nz).fill(1e3), live = [];
  const reach = B * h * .5 * 1.7321 * 1.35;   // blended and stretched forms are not exact distances, so keep a margin
  for (let c = 0; c < nz - 1; c += B) for (let b = 0; b < ny - 1; b += B) for (let a = 0; a < nx - 1; a += B) {
    if (abs(f(lo[0] + (a + B / 2) * h, lo[1] + (b + B / 2) * h, lo[2] + (c + B / 2) * h)) > reach) continue; live.push([a, b, c]); yield;
    for (let k = c; k <= min(c + B, nz - 1); k++) for (let j = b; j <= min(b + B, ny - 1); j++) for (let i = a; i <= min(a + B, nx - 1); i++) { const q = at(i, j, k); if (D[q] === 1e3) D[q] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
  }
  const id = new Map(), P = [], I = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float64Array(8);
  let turn = 0; for (const [a, b, c] of live) { if (++turn % 24 === 0) yield; for (let k = c; k < min(c + B, nz - 1); k++) for (let j = b; j < min(b + B, ny - 1); j++) for (let i = a; i < min(a + B, nx - 1); i++) {
    let m = 0; for (let q = 0; q < 8; q++) { v[q] = D[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) m++; } if (!m || m === 8) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [p, q] of E) if (v[p] < 0 !== v[q] < 0) { const t = v[p] / (v[p] - v[q]); x += mix(p & 1, q & 1, t); y += mix(p >> 1 & 1, q >> 1 & 1, t); z += mix(p >> 2, q >> 2, t); n++; }
    id.set(at(i, j, k), P.length / 3); P.push(lo[0] + (i + x / n) * h, lo[1] + (j + y / n) * h, lo[2] + (k + z / n) * h);
  } }
  const S = [1, nx, nx * ny];
  for (const q of id.keys()) { if (++turn % 4000 === 0) yield; for (let d = 0; d < 3; d++) {
    const s = D[q] < 0; if (s === D[q + S[d]] < 0) continue; const u = S[(d + 1) % 3], w = S[(d + 2) % 3], a = id.get(q), b = id.get(q - u), c = id.get(q - u - w), e = id.get(q - w);
    if (b === undefined || c === undefined || e === undefined) continue; s ? I.push(a, b, c, a, c, e) : I.push(a, c, b, a, e, c);
  } }
  const n = new Float32Array(P.length), uv = new Float32Array(P.length / 3 * 2), C = color && new Float32Array(P.length), e = h * .35;
  for (let i = 0, t = 0; i < P.length; i += 3, t += 2) {
    if (t % 600 === 0) yield; let x = P[i], y = P[i + 1], z = P[i + 2]; const g = () => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
    let G = g(); const d = clamp(f(x, y, z), -h * .4, h * .4); x -= G[0] * d; y -= G[1] * d; z -= G[2] * d; G = g();   // settle each point on the true surface
    P[i] = x; P[i + 1] = y; P[i + 2] = z; n.set(G, i); uv[t] = x + z; uv[t + 1] = y; if (C) C.set(color(x, y, z, G), i);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(n, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (C) geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.setIndex(I); return geo;
}

/** A sticker laid on the skin: P(u, v) gives [y, z] for u, v in 0..1, and the sheet is pressed on from side sd (+1 left, -1 right).
 *  Parts that hang past the edge of the form are trimmed off. */
export function sticker(f, P, sd, {from = 1.2, off = .003, nu = 24, nv = 24} = {}) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, t = g.attributes.uv, miss = new Set();
  for (let i = 0; i < p.count; i++) { const [y, z] = P(t.getX(i), t.getY(i)); let x = from, d = 1; for (let k = 0; k < 90 && x > -from; k++) { d = f(sd * x, y, z); if (d < .0004) break; x -= d * .75; } if (d > .002 || x < 0) { miss.add(i); x = 0; } p.setXYZ(i, sd * (x + off), y, z); }
  const I = [...g.index.array], keep = []; for (let i = 0; i < I.length; i += 3) if (![0, 1, 2].some(k => miss.has(I[i + k]))) keep.push(I[i], I[i + 1], I[i + 2]);
  if (!keep.length) throw Error('sticker: no part of it lands on the form');
  g.setIndex(keep); g.computeVertexNormals(); return g;
}
