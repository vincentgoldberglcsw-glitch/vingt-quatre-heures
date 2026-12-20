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
const ZF=1.175,ZR=-1.175,NOSE=2.079,TAIL=-2.079,RF=.2941,RR=.3121;
const AF=RF+.030,AR=RR+.030, FRONT=.006,REAR=.006;
const W=curve([[-2.079,.80],[-1.94,.85],[-1.48,.885],[-1.175,.89],[-.70,.872],[0,.858],[.65,.857],[1.175,.876],[1.55,.856],[1.88,.81],[2.079,.755]]);
const YB=curve([[-2.079,.195],[-1.85,.14],[-1.65,.095],[1.58,.095],[1.9,.14],[2.079,.205]]);
const WAIST=curve([[-2.079,.655],[-1.75,.718],[-1.175,.735],[-.8,.714],[-.25,.66],[.35,.608],[.78,.672],[1.02,.671],[1.175,.661],[1.34,.624],[1.52,.548],[1.85,.407],[2.079,.327]]);
const DECK=curve([[-2.079,.725],[-1.8,.759],[-1.35,.786],[-.98,.805],[-.71,.825],[-.36,.696],[.30,.635],[.8,.644],[1.02,.656],[1.175,.647],[1.34,.610],[1.52,.510],[1.65,.458],[2.079,.33]]);
// The glass/cabin follows its own height and width stations; the wedge shoulders remain separate from it.
const CANOPY=curve([[-2.079,.725],[-1.8,.759],[-1.35,.786],[-1.02,.805],[-.80,.883],[-.64,.971],[-.46,.99],[-.14,.985],[.02,.956],[.27,.866],[.55,.742],[.82,.644],[1.02,.656],[1.175,.647],[1.34,.610],[1.52,.510],[1.65,.458],[2.079,.33]]);
const EDGE=curve([[-2.079,.64],[-1.6,.65],[-1.02,.65],[-.8,.63],[-.6,.54],[-.16,.535],[.02,.56],[.3,.61],[.65,.67],[.82,.68],[1.175,.63],[1.6,.66],[2.079,.63]]);
const seg=n=>Math.max(3,Math.ceil(n*(DETAIL.low?.64:.90)));
const mid=(a,b,dx=0,dy=0)=>[(a[0]+b[0])/2+dx,(a[1]+b[1])/2+dy];
function arch(z){let y=0;for(const [c,r,a] of [[ZF,RF,AF],[ZR,RR,AR]]){const d=Math.abs(z-c);if(d<a)y=Math.max(y,r+Math.sqrt(a*a-d*d));}return y;}
function section(z){
  const w=W(z),base=YB(z),a=arch(z),bo=Math.max(base,a),
    shoulder=Math.max(WAIST(z),bo+.022), xedge=Math.min(EDGE(z),w-.095),
    sill=[w-.048,bo], lower=[w-.007,bo+.009], flank=[w,Math.max(bo+.018,shoulder-.019)], crest=[w-.018,shoulder],
    ledge=[w-.066,shoulder+.008], foot=[Math.min(w-.09,Math.max(xedge+.025,w-.13)),DECK(z)],
    roof=[xedge,CANOPY(z)-.005], crown=[Math.max(.12,xedge-.18),CANOPY(z)-.001],center=[0,CANOPY(z)];
  // Seven small-radius/flat runs preserve Gandini's creases without faceted reflections. The fender shoulder may sit above the centre hood.
  return [arc2('lip',seg(5),sill,mid(sill,lower,.004,-.002),lower),arc2('flank',seg(12),lower,mid(lower,flank,.004),flank),
    arc2('crease',seg(6),flank,[w+.001,shoulder-.006],crest),arc2('ledge',seg(9),crest,mid(crest,ledge,0,.002),ledge),
    arc2('deck',seg(10),ledge,mid(ledge,foot,0,.003),foot),arc2('side',seg(15),foot,mid(foot,roof,.003),roof),
    arc2('roof',seg(10),roof,mid(roof,crown,0,.002),crown),arc2('centre',seg(8),crown,mid(crown,center),center)];
}
const CABSTART=-.90,CABEND=.81,TOPREAR=-.62,TOPFRONT=.02;
const screenEnd=x=>.82-.075*Math.min(1,(x/.69)**2);
function pick(id,z,y,x){
  if(z>1.99 && id!=='lip' && id!=='flank')return 'orange';
  if(id==='lip'||(id==='flank'&&y<.165))return 'sill';
  if(z>TOPFRONT+.012&&z<screenEnd(x)-.012&&['roof','centre'].includes(id))return 'glass';
  if(id==='side'&&z>CABSTART+.018&&z<CABEND-.018){
    const t=(y-DECK(z))/Math.max(.001,CANOPY(z)-.005-DECK(z));
    if(CANOPY(z)-DECK(z)>.045&&t>.07&&t<.93&&z<screenEnd(x)-.026&&z>-.87+Math.max(0,t)*.22)return 'glass';
  }
  if(z<-.94&&z>-1.93&&x<.635&&['side','roof','centre'].includes(id))return 'recess';
  if(z>-.90&&z<TOPREAR-.025&&x<.60&&['roof','centre'].includes(id))return 'glass';
  return 'paint';
}
function skin(){const zs=[NOSE,TAIL];for(let z=TAIL;z<NOSE;z+=DETAIL.low?.028:.018)zs.push(z);for(const b of [CABSTART,CABEND,TOPREAR,TOPFRONT,-.94,-1.93,1.99,-.8,-.64,-.46,.82])zs.push(b-.001,b+.001);
 for(const [c,a] of [[ZF,AF],[ZR,AR]])for(let i=0,n=DETAIL.low?36:56;i<=n;i++)zs.push(c-a*Math.cos(i*PI/n));
 return loft({section,yb:YB,zs,pick,wellX:.43,front:FRONT,rear:REAR});}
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
