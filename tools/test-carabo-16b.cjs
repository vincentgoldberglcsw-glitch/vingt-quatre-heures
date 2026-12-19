const PI=Math.PI; const DETAIL={low:process.argv[2]!=="high"};
class Geometry{ constructor(){this.attributes={}} setAttribute(k,v){this.attributes[k]=v;return this} computeVertexNormals(){} }
class Attribute{constructor(a,n){this.array=a;this.itemSize=n;this.count=a.length/n}}
const THREE={BufferGeometry:Geometry,Float32BufferAttribute:Attribute};const mergeVertices=g=>g,toCreasedNormals=g=>g;
function curve(keys) {
  const k = [...keys].sort((a, b) => a[0] - b[0]), n = k.length, d = k.slice(1).map((p, i) => (p[1] - k[i][1]) / (p[0] - k[i][0])),
    m = k.map((p, i) => i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return z => { if (z <= k[0][0]) return k[0][1]; if (z >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (z > k[i + 1][0]) i++; const h = k[i + 1][0] - k[i][0], t = (z - k[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return k[i][1] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + k[i + 1][1] * (-2 * t3 + 3 * t2) + h * m[i + 1] * (t3 - t2); };
}
// the same, in pieces, so that a corner at a break stays a corner
const pieces = (...runs) => { const f = runs.map(curve), lo = runs.map(r => Math.min(...r.map(p => p[0]))), order = f.map((_, i) => i).sort((a, b) => lo[b] - lo[a]); return z => f[order.find(i => z >= lo[i] - 1e-9) ?? order[order.length - 1]](z); };
// one stretch of a cross-section: a quadratic from a0 to a1, bent towards c
const arc2 = (id, n, a0, c, a1) => ({id, pts: Array.from({length: n + 1}, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a0[0] + 2 * u * t * c[0] + t * t * a1[0], u * u * a0[1] + 2 * u * t * c[1] + t * t * a1[1]]; })});
const inPoly = (z, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && z < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
// section(z) gives runs of [x,y] from the sill up to the centre line. pick(id, z, y, x) names the material of each facet.
// nose and tail are closed by rings that shrink and bulge outward by front / rear metres, so neither end is a flat wall.
function loft({section, yb, zs, pick, wellX = .52, front = .06, rear = .05}) {
  const Z = [...new Set(zs.map(z => +z.toFixed(4)))].sort((a, b) => b - a), S = Z.map(section), lists = {};
  const tri = (k, a, b, c) => (lists[k] ||= []).push(...a, ...b, ...c);
  const half = z => section(z).flatMap(r => r.pts);
  for (let j = 0; j < Z.length - 1; j++) for (const sd of [1, -1]) {
    S[j].forEach((r, ri) => { const r2 = S[j + 1][ri];
      for (let i = 0; i < r.pts.length - 1; i++) {
        const P = (q, z) => [sd * q[0], q[1], z], a = P(r.pts[i], Z[j]), b = P(r.pts[i + 1], Z[j]), c = P(r2.pts[i + 1], Z[j + 1]), d = P(r2.pts[i], Z[j + 1]),
          k = pick(r.id, (Z[j] + Z[j + 1]) / 2, (a[1] + b[1] + c[1] + d[1]) / 4, Math.abs(a[0] + b[0] + c[0] + d[0]) / 4);
        if (sd > 0) { tri(k, a, b, c); tri(k, a, c, d); } else { tri(k, a, c, b); tri(k, a, d, c); }
      } });
    // wheel wells and the belly
    const u = k => { const s = S[k][0].pts[0], y = yb(Z[k]); return [[sd * s[0], s[1], Z[k]], [sd * wellX, Math.max(s[1], y), Z[k]], [sd * wellX, y, Z[k]], [0, y, Z[k]]]; };
    const p = u(j), q = u(j + 1); for (let i = 0; i < 3; i++) { tri('under', p[i], q[i], q[i + 1]); tri('under', p[i], q[i + 1], p[i + 1]); }
  }
  const ends = [[Z[0], front], [Z[Z.length - 1], -rear]].map(([z, depth]) => {
    const p = half(z), ring = [[0, yb(z)], [wellX, yb(z)], ...p], cy = (yb(z) + p[p.length - 1][1]) / 2, N = 12;
    // each ring in is a little smaller and a little smoother than the one outside it, so the section's corners do not show as ripples
    const R = Array.from({length: N + 1}, (_, n) => { const t = n / N, s = Math.cos(t * PI / 2); let q = ring; for (let k = 0; k < n * 5; k++) q = q.map((p, i) => i === 0 || i === q.length - 1 ? p : [(q[i - 1][0] + 2 * p[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * p[1] + q[i + 1][1]) / 4]); return q.map(p => [p[0] * s, cy + (p[1] - cy) * s, z + depth * Math.sin(t * PI / 2)]); });
    for (let n = 0; n < N; n++) for (const sd of [1, -1]) for (let i = 0; i < ring.length - 1; i++) {
      const f = q => [sd * q[0], q[1], q[2]], a = f(R[n][i]), b = f(R[n][i + 1]), c = f(R[n + 1][i + 1]), d = f(R[n + 1][i]);
      if ((sd > 0) === (depth > 0)) { tri('cap', a, b, c); tri('cap', a, c, d); } else { tri('cap', a, c, b); tri('cap', a, d, c); }
    }
    // how far the closed end stands out at a point (x, y) on its face
    return (x, y) => { let s = 0; const dx = Math.abs(x), dy = y - cy; for (let i = 0; i < ring.length - 1; i++) { const a = [ring[i][0], ring[i][1] - cy], b = [ring[i + 1][0], ring[i + 1][1] - cy], ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex; if (!den) continue; const t = (a[0] * ey - a[1] * ex) / den, v = (a[0] * dy - a[1] * dx) / den; if (t > 0 && v >= -1e-6 && v <= 1 + 1e-6) s = Math.max(s, 1 / t); } return z + depth * Math.sqrt(Math.max(0, 1 - Math.min(1, s) ** 2)); };
  });
  const geo = {}; for (const [k, P] of Object.entries(lists)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (k === 'cap') { const m = mergeVertices(g, 2e-4); m.computeVertexNormals(); geo[k] = m; } else geo[k] = toCreasedNormals(g, PI * .21); }
  const sideX = (z, y) => { const p = half(z); let best = null; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); if (best === null || x > best) best = x; } } return best ?? p[1][0] - .1; };
  const topY = (z, x) => { const p = half(z); x = Math.abs(x); let best = 0; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) best = Math.max(best, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return best || p[p.length - 1][1]; };
  return {geo, sideX, topY, noseZ: ends[0], tailZ: ends[1]};
}
const fs=require('fs'),vm=require('vm');
const current=fs.readFileSync('js/offroad/carabo.js','utf8');
const cut=current.slice(current.indexOf('const ZF='),current.indexOf('function wheel('));
// Evaluate the exact current model's station functions and geometry instead of a stale copy.
const model=vm.runInNewContext(cut+'\n({skin,arch,W,YB,ZF,ZR,RF,RR,AF,AR})',{PI,DETAIL,curve,arc2,loft});
const {skin,arch,W,YB,ZF,ZR,RF,RR,AF,AR}=model;
const S=skin(), count={}, min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];let total=0;
for(const [name,g] of Object.entries(S.geo)){const p=g.attributes.position.array;count[name]=p.length/9;total+=count[name];for(let i=0;i<p.length;i++){if(!Number.isFinite(p[i]))throw Error('nonfinite');const k=i%3;min[k]=Math.min(min[k],p[i]);max[k]=Math.max(max[k],p[i]);}}
const size=max.map((x,i)=>x-min[i]);if(Math.abs(size[0]-1.78)>.008||Math.abs(size[1]-(.99-.095))>.008||Math.abs(size[2]-4.170)>.002)throw Error('shell bounds '+size);
console.log(JSON.stringify({triangles:total,counts:count,shellMin:min,shellMax:max,shellSize:size,axleSpacing:ZF-ZR,frontTrack:1.35,rearTrack:1.41,nominalGroundClearance:.095,tireRadii:[RF,RR]},null,2));

// Analytic clearance across both tire widths at every longitudinal slice.
for(const [name,c,r,width,track,a] of [['front',ZF,RF,.215,1.35,AF],['rear',ZR,RR,.245,1.41,AR]]){
 let minClear=Infinity,minWell=Infinity;for(let i=0;i<=160;i++){const z=c-r+2*r*i/160;const y=r+Math.sqrt(Math.max(0,r*r-(z-c)**2));for(let j=0;j<=20;j++){const x=track/2-width/2+j*width/20;minClear=Math.min(minClear,S.topY(z,x)-y);}minWell=Math.min(minWell,arch(z)-y);}
 if(minClear<.018||minWell<.029)throw Error(name+' tire clearance '+minClear+' / '+minWell);
 console.log(name+' static minimum upper body clearance '+(minClear*1000).toFixed(1)+' mm; inner well radial vertical clearance '+(minWell*1000).toFixed(1)+' mm');
}

// Clearance above the wheel-well roof, not just the tire itself. The inner liner must not poke through the bonnet.
for(const [name,c,a] of [['front',ZF,AF],['rear',ZR,AR]]){let gap=Infinity;for(let i=1;i<200;i++){const z=c-a+2*a*i/200;for(let j=0;j<=24;j++){const x=.43+(W(z)-.049-.43)*j/24;gap=Math.min(gap,S.topY(z,x)-arch(z));}}if(gap<.008)throw Error(name+' wheel liner/body overlap '+gap);console.log(name+' minimum shell-to-liner clearance '+(gap*1000).toFixed(1)+' mm');}
const g=S.geo.recess, A=g.attributes.position.array,original=A.slice();
const fake={count:A.length/3,getX:i=>A[i*3],getY:i=>A[i*3+1],getZ:i=>A[i*3+2],setY:(i,y)=>A[i*3+1]=y};
g.getAttribute=()=>fake;g.getIndex=()=>null;g.computeBoundingBox=()=>{};g.computeBoundingSphere=()=>{};
Geometry.prototype.setIndex=function(v){this.index=v;return this};
const part=current.slice(current.indexOf('   const pos=g.getAttribute'),current.indexOf('  const m=mats[id]||body'));
const code=part.slice(0,part.lastIndexOf('\n  }'));
let ret;vm.runInNewContext(code,{g,THREE,phys:x=>x,add:r=>{ret=r}});
if(!ret||!ret.index.length)throw Error('missing vent return');
for(let i=0;i<A.length;i+=3){if(Math.abs(A[i+1]-original[i+1]+.04)>1e-6||A[i]!==original[i]||A[i+2]!==original[i+2])throw Error('incorrect vent drop');}
const points=ret.attributes.position.array;for(const x of points)if(!Number.isFinite(x))throw Error('nonfinite wall');
for(const i of ret.index)if(!Number.isInteger(i)||i<0||i>=points.length/3)throw Error('invalid wall index');
let tireGap=Infinity;for(let i=0;i<A.length;i+=3){const [x,y,z]=A.slice(i,i+3);if(Math.abs(z-ZR)<RR&&Math.abs(x)>.705-.245/2&&Math.abs(x)<.705+.245/2)tireGap=Math.min(tireGap,y-(RR+Math.sqrt(RR*RR-(z-ZR)**2)));}
if(tireGap<.020)throw Error('recess tire overlap');
console.log('PASS 40 mm recessed deck; return-wall triangles',ret.index.length/3,'minimum vent floor/tire gap mm',(tireGap*1000).toFixed(1));
