// Shared parts for the Le Mans trackside kit (owner's sheet KIT_ENV_EuroTrack_002): W-beam Armco rail, galvanised steel with rust, weathered timber, track-side concrete, chain-link.
// Frame: metres, y up. A rail runs along z; +x is the face towards the track.
import * as THREE from 'three';

export const COL = {armco: '#8C9094', rust: '#6E4530', scaffold: '#64686B', deck: '#726554'};
let seed = 23;
export const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
export const reseed = s => { seed = s; };

export function tex(w, h, draw, {srgb = true, repeat = false} = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const speck = (g, w, h, n, cols, r0, r1) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(rnd() * cols.length) | 0]; g.beginPath(); g.arc(rnd() * w, rnd() * h, rr(r0, r1), 0, 7); g.fill(); } };

// galvanised rail steel, dulled, with rust bleeding from the bolt lines and the lower edge (u: along the rail, 2 m per repeat; v: round the profile, 0 top .. 1 bottom)
export const railTex = () => tex(512, 128, (g, w, h) => {
  g.fillStyle = COL.armco; g.fillRect(0, 0, w, h);
  speck(g, w, h, 1800, ['rgba(255,255,255,.07)', 'rgba(40,44,48,.09)', 'rgba(170,174,170,.12)'], .6, 3);
  for (let i = 0; i < 90; i++) { const x = rnd() * w; g.fillStyle = 'rgba(60,62,64,.06)'; g.fillRect(x, 0, rr(2, 12), h); }   // roller marks
  for (const bx of [w * .02, w * .5, w * .98]) {   // bolt splices: rust runs down from each
    for (const by of [h * .3, h * .7]) { const grd = g.createLinearGradient(0, by, 0, by + h * .45); grd.addColorStop(0, 'rgba(110,69,48,.4)'); grd.addColorStop(1, 'rgba(110,69,48,0)'); g.fillStyle = grd; g.fillRect(bx - 6, by, 12 + rnd() * 5, h * .45); } }
  for (let i = 0; i < 90; i++) { const x = rnd() * w, y = h * rr(.8, 1), r = rr(2, 8); g.fillStyle = `rgba(${96 + rnd() * 30 | 0},${58 + rnd() * 16 | 0},${38 + rnd() * 10 | 0},${rr(.15, .5)})`; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h * .7; g.strokeStyle = 'rgba(110,69,48,.35)'; g.lineWidth = rr(1, 2.5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y + rr(8, 30)); g.stroke(); }
  for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(70,52,36,.25)'; g.fillRect(rnd() * w, h * rr(.85, .95), rr(20, 60), rr(3, 8)); }   // road grime along the bottom
  for(const y of [h*.12,h*.47,h*.83]){const z=g.createLinearGradient(0,y-7,0,y+7);z.addColorStop(0,'rgba(245,245,238,0)');z.addColorStop(.45,'rgba(245,245,238,.11)');z.addColorStop(1,'rgba(40,44,48,0)');g.fillStyle=z;g.fillRect(0,y-7,w,14);}
}, {repeat: true});

// a W-beam (two forward crests, flanges and middle valley at the back): its outline as a closed loop in (x, y), thickness t
export function wBeamLoop(H = .31, D = .083, t = .004, n = 28) {
  const c = [];
  for (let i = 0; i <= n; i++) { const s = i / n, y = H / 2 - s * H, x = D * (1 - Math.cos(4 * Math.PI * s)) / 2; c.push([x, y]); }
  // flange lips turned back at top and bottom
  c.unshift([-.012, H / 2 + .006]); c.push([-.012, -H / 2 - .006]);
  const off = c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); return [p[0] - dy / L * t, p[1] + dx / L * t]; });
  return {outer: c, inner: off};
}
// sweep a thin profile (outer and inner run) along z from 0 to len, with uv u = z / 2 m, v = run along the profile; the two ends are left open (a 4 mm edge)
export function sweepThin(prof, len, {uScale = .5} = {}) {
  const {outer, inner} = prof, pos = [], nor = [], uv = [], idx = [];
  const runs = [[outer, 1], [inner, -1]];
  for (const [run, sg] of runs) {
    let acc = 0; const base = pos.length / 3, n = run.length;
    for (let i = 0; i < n; i++) {
      if (i) acc += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]);
      const a = run[Math.max(0, i - 1)], b = run[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = dy / L * sg, ny = -dx / L * sg;
      for (const z of [0, len]) { pos.push(run[i][0], run[i][1], z); nor.push(nx, ny, 0); uv.push(z * uScale, 1 - acc / .42); }
    }
    for (let i = 0; i < n - 1; i++) { const a = base + i * 2, b = a + 2; if (sg > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  // close the two long edges (top and bottom lips)
  const nO = outer.length, nI = inner.length, bI = nO * 2;
  for (const [o, i] of [[0, 0], [nO - 1, nI - 1]]) { const a = o * 2, b = bI + i * 2; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  // wind every triangle to face the way its normals point (double-sided materials flip the lighting of back faces)
  for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]].map(k => new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2])), f = b.sub(a).cross(c.sub(a)), k = idx[t];
    if (f.x * nor[k * 3] + f.y * nor[k * 3 + 1] + f.z * nor[k * 3 + 2] < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

// weathered softwood post: grey silvered timber with dark checks and a darker, damp foot (v up the post)
export const timberTex = (base = '#6f6352') => tex(128, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { const x = rnd() * w; g.fillStyle = rnd() < .5 ? 'rgba(40,32,24,.28)' : 'rgba(190,180,160,.16)'; g.fillRect(x, 0, rr(.6, 2.2), h); }
  for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h; g.fillStyle = 'rgba(26,20,14,.55)'; g.fillRect(x, y, rr(1, 2.5), rr(20, 90)); }   // checks
  for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(55,40,28,.5)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rr(3, 7), rr(5, 11), 0, 0, 7); g.fill(); }   // knots
  // Fine split grain and end wear, deterministic so the shared scenery seed is unchanged.
  for(let j=0;j<36;j++){const x=(j*37.37)%w,y=(j*89.17)%h;g.strokeStyle=j%3?'rgba(30,23,17,.20)':'rgba(214,194,165,.15)';g.lineWidth=.65;g.beginPath();g.moveTo(x,y);g.lineTo(x+.9*Math.sin(j),Math.min(h,y+12+j%27));g.stroke();}
  const grd = g.createLinearGradient(0, h, 0, h * .7); grd.addColorStop(0, 'rgba(38,30,22,.75)'); grd.addColorStop(1, 'rgba(38,30,22,0)'); g.fillStyle = grd; g.fillRect(0, h * .7, w, h * .3);
}, {repeat: true});
// deck planks seen from above, boards running along u (with gaps between)
export const plankTex = (base = COL.deck) => tex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const nb = 8, bw = h / nb;
  for (let b = 0; b < nb; b++) { const y = b * bw, sh = rr(-18, 18) | 0; g.fillStyle = `rgba(${sh > 0 ? 255 : 0},${sh > 0 ? 240 : 0},${sh > 0 ? 220 : 0},${Math.abs(sh) / 140})`; g.fillRect(0, y, w, bw);
    for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < .5 ? 'rgba(40,32,22,.22)' : 'rgba(200,186,160,.12)'; g.fillRect(0, y + rnd() * bw, w, rr(.6, 1.6)); }
    g.fillStyle = 'rgba(20,16,12,.85)'; g.fillRect(0, y, w, 2.2);
    const j = rnd() * w; g.fillRect(j, y, 2, bw); for (const k of [j - 6, j + 6]) { g.fillStyle = 'rgba(30,30,30,.8)'; g.beginPath(); g.arc(k, y + bw * .3, 1.6, 0, 7); g.arc(k, y + bw * .7, 1.6, 0, 7); g.fill(); } }
  speck(g, w, h, 500, ['rgba(60,50,36,.25)', 'rgba(150,140,120,.15)'], .5, 2);
  for(let b=0;b<nb;b++){const y=b*bw;g.fillStyle='rgba(223,207,181,.13)';g.fillRect(0,y+2,w,1.3);g.fillStyle='rgba(37,30,24,.13)';g.fillRect(0,y+bw-2,w,1.5);}
}, {repeat: true});
// old track concrete: grey, stained, small aggregate and a few cracks
export const concreteTex = () => tex(512, 512, (g, w, h) => {
  g.fillStyle = '#9a978f'; g.fillRect(0, 0, w, h);
  speck(g, w, h, 5000, ['rgba(70,68,64,.22)', 'rgba(200,198,190,.2)', 'rgba(120,110,96,.18)'], .5, 2.2);
  for (let i = 0; i < 14; i++) { const x = rnd() * w, y = rnd() * h, r = rr(30, 90), grd = g.createRadialGradient(x, y, 2, x, y, r); grd.addColorStop(0, 'rgba(70,64,56,.22)'); grd.addColorStop(1, 'rgba(70,64,56,0)'); g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for(let j=0;j<21;j++){const x=(j*67.39)%w,y=(j*89.7)%h;const z=g.createLinearGradient(x,y,x,y+48);z.addColorStop(0,'rgba(67,62,50,.12)');z.addColorStop(1,'rgba(67,62,50,0)');g.fillStyle=z;g.fillRect(x,y,2+j%5,48);}
  g.strokeStyle = 'rgba(40,38,34,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { let x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rr(-14, 14); y += rr(4, 16); g.lineTo(x, y); } g.stroke(); }
}, {repeat: true});
// packed dirt and gravel on top of the sill
export const dirtTex = () => tex(512, 256, (g, w, h) => {
  g.fillStyle = '#7d6a50'; g.fillRect(0, 0, w, h);
  speck(g, w, h, 4200, ['rgba(160,140,108,.45)', 'rgba(60,48,34,.4)', 'rgba(200,190,170,.35)', 'rgba(110,100,84,.5)'], .6, 3.2);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(96,104,60,.35)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rr(3, 12), rr(2, 6), rnd() * 3, 0, 7); g.fill(); }   // weeds
}, {repeat: true});

// galvanised chain-link, 50 mm diamonds: one tile covers 0.4 x 0.4 m. Wire pale grey (material colour tints), clear between.
export const chainTex = () => {
  const t = tex(256, 256, (g, w, h) => {
    const n = 8, s = w / n; g.lineCap = 'round';
    for (const [col, lw] of [['rgba(90,92,92,1)', 2.6], ['rgba(215,218,214,1)', 1.6]]) {
      g.strokeStyle = col; g.lineWidth = lw;
      for (let k = -n; k <= n * 2; k++) {   // zig-zag wires running up, interlocked with their neighbours
        g.beginPath(); for (let j = 0; j <= n * 2; j++) { const y = j * s / 2, x = k * s + (j % 2 ? s / 2 : 0); if (!j) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
        g.beginPath(); for (let j = 0; j <= n * 2; j++) { const y = j * s / 2, x = k * s + (j % 2 ? -s / 2 : 0) + s; if (!j) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
      }
    }
  }, {repeat: true});
  t.colorSpace = THREE.SRGBColorSpace; return t;
};

export const std = o => { const m = new THREE.MeshStandardMaterial({roughness: .8, ...o}); m.userData.vqhWear = 'foliage'; return m; };   // the car-wear shader is not for these (they carry their own weathering)
export const triangles = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
export function countTris(root) { let n = 0; root.traverse(o => { if (o.isMesh) n += triangles(o.geometry) * (o.isInstancedMesh ? o.count : 1); }); return Math.round(n); }
