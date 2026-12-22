// Works out where a photo was taken from: points on the model (metres) matched to pixels in the photo. Damped least squares, no libraries.
/** Camera values: [x, y, z, yaw, pitch, roll, focal length in pixels / 1000]. */
export function project(c, [X, Y, Z], w, h) {
  const [px, py, pz, a, b, r, f] = c, F = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], R0 = [-Math.cos(a), 0, Math.sin(a)];
  const U0 = [R0[1] * F[2] - R0[2] * F[1], R0[2] * F[0] - R0[0] * F[2], R0[0] * F[1] - R0[1] * F[0]], C = Math.cos(r), S = Math.sin(r), R = R0.map((v, i) => C * v + S * U0[i]), U = R0.map((v, i) => C * U0[i] - S * v);
  const d = [X - px, Y - py, Z - pz], dot = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], z = Math.max(dot(F), .01);
  return [w / 2 + f * 1000 * dot(R) / z, h / 2 - f * 1000 * dot(U) / z];
}
function linear(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) { x[i] = M[i][n]; for (let j = i + 1; j < n; j++) x[i] -= M[i][j] * x[j]; x[i] /= M[i][i]; } return x; }
/** @param {{at: number[], px: number[]}[]} pts at least 6, spread out in depth */
export function solve(pts, w, h) {
  if (pts.length < 6) throw Error('match.points needs at least 6 landmarks');
  const mid = [0, 1, 2].map(i => pts.reduce((s, p) => s + p.at[i], 0) / pts.length), size = Math.max(...pts.map(p => Math.hypot(...p.at.map((v, i) => v - mid[i])))), f0 = 1.4 * Math.max(w, h) / 1000;
  const err = c => [...pts.flatMap(p => { const q = project(c, p.at, w, h); return [q[0] - p.px[0], q[1] - p.px[1]].map(e => e / Math.sqrt(1 + Math.abs(e) / 12)); }), (Math.log(Math.abs(c[6]) / f0)) * 6, c[5] * 20], sum = e => e.reduce((s, v) => s + v * v, 0);
  let best = null;
  for (let k = 0; k < 16; k++) for (const el of [.1, .5]) {
    const a = k * Math.PI / 8, D = size * 3.4; let c = [mid[0] + Math.sin(a) * D * Math.cos(el), mid[1] + Math.sin(el) * D, mid[2] + Math.cos(a) * D * Math.cos(el), a + Math.PI, -el, 0, f0], e = err(c), s = sum(e), l = .01;
    for (let it = 0; it < 120 && l < 1e9; it++) {
      const J = c.map((v, i) => { const q = [...c], d = 1e-5 * Math.max(1, Math.abs(v)); q[i] += d; return err(q).map((x, j) => (x - e[j]) / d); }), A = J.map((r, i) => J.map((t, j) => r.reduce((m, v, q) => m + v * t[q], 0) * (i === j ? 1 + l : 1))), g = J.map(r => -r.reduce((m, v, q) => m + v * e[q], 0));
      const x = linear(A, g), q = c.map((v, i) => v + x[i]), E = err(q), t = sum(E); if (t < s && q[6] > .1) { const done = s - t < 1e-9 * s; c = q; e = E; s = t; l = Math.max(l / 4, 1e-9); if (done) break; } else l *= 5;
    }
    if (!best || s < best.s) best = {c, s};
  }
  const each = pts.map(p => { const q = project(best.c, p.at, w, h); return {name: p.name, off_px: Math.round(Math.hypot(q[0] - p.px[0], q[1] - p.px[1]) * 10) / 10}; });
  return {camera: best.c, points: each, mean_px: each.reduce((m, p) => m + p.off_px, 0) / each.length};
}
