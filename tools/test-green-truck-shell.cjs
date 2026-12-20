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
const ZF=1.88,ZR=-2.06,R=.515,ARCH=.62, WHEELBASE=ZF-ZR;
const cw=curve([[.58,.92],[.70,1.045],[1.02,1.095],[1.43,1.115],[1.67,1.10],[1.78,1.09],[2.30,1.055],[2.43,1.04],[2.53,.98],[2.61,.82],[2.65,.48],[2.66,.018]]);
const cf=curve([[.58,2.98],[.8,3.115],[1.20,3.16],[1.59,3.16],[1.74,3.12],[2.31,2.98],[2.43,2.95],[2.54,2.83],[2.62,2.63],[2.66,2.12]]);
const cr=curve([[.58,.80],[1.1,.76],[1.75,.76],[2.3,.82],[2.43,.86],[2.54,.98],[2.62,1.24],[2.66,2.10]]);
const arch=(z,c)=>Math.abs(z-c)<ARCH?R+Math.sqrt(ARCH*ARCH-(z-c)**2):0;
const mix=(a,b,t)=>a+(b-a)*t;
// Cab rings have four curved corner runs and four gently crowned straight faces.
// Window cutouts are explicit material islands on the same smooth shell, not rectangular stickers.
function cabPt(y,face,t){const w=cw(y),f=cf(y),r=cr(y),q=Math.min(.22,w*.27,(f-r)*.22),a=w-q;let x,z;
 if(face===0){x=mix(-a,a,t);z=f+.040*(1-(x/Math.max(.001,a))**2);}
 if(face===1){const v=t*PI/2;x=a+q*Math.sin(v);z=f-q+q*Math.cos(v);}
 if(face===2){x=w+.012*Math.sin(PI*t);z=mix(f-q,r+q,t);}
 if(face===3){const v=t*PI/2;x=a+q*Math.cos(v);z=r+q-q*Math.sin(v);}
 if(face===4){x=mix(a,-a,t);z=r;}
 if(face===5){const v=t*PI/2;x=-a-q*Math.sin(v);z=r+q-q*Math.cos(v);}
 if(face===6){x=-w-.012*Math.sin(PI*t);z=mix(r+q,f-q,t);}
 if(face===7){const v=t*PI/2;x=-a-q*Math.cos(v);z=f-q+q*Math.sin(v);}
 const cut=(face===2||face===6)?arch(z,ZF):0;
 // open the lower side into the front wheelwell, blending out above the arch.
 const yy=y+(Math.max(0,cut-.58))*Math.max(0,(1.28-y)/.70);
 return [x,yy,z];}
function cabSkin(){const bands=[.58,.66,.74,1.00,1.20,1.40,1.56,1.68,1.735,1.77,1.80,1.84,2.27,2.31,2.35,2.39,2.43,2.49,2.54,2.60,2.64,2.66],ys=[];
 for(let i=0;i<bands.length-1;i++){const a=bands[i],b=bands[i+1],n=Math.max(1,Math.ceil((b-a)/(DETAIL.low?.045:.026)));for(let j=0;j<n;j++)ys.push(mix(a,b,j/n));}ys.push(bands.at(-1));
 const tt=[0,.025,.04,.08,.12,.15,.24,.48,.49,.51,.52,.76,.85,.88,.92,.96,.975,1];
 for(let i=1;i<(DETAIL.low?24:40);i++)tt.push(i/(DETAIL.low?24:40));
 const ts=[...new Set(tt)].sort((a,b)=>a-b),L={};const tri=(k,...p)=>(L[k]||=[]).push(...p.flat());
 for(let j=0;j<ys.length-1;j++)for(let f=0;f<8;f++)for(let i=0;i<ts.length-1;i++){
  const y=(ys[j]+ys[j+1])/2,t=(ts[i]+ts[i+1])/2,edge=y<1.84||y>2.27,round=edge?.08:.04;
  const front=f===0&&t>round&&t<1-round&&(t<.48||t>.52),side=(f===2||f===6)&&t>.10&&t<.90;
  const glass=y>1.80&&y<2.35&&(front||side);const k=glass?'glass':y>1.735?'silver':'green';
  const a=cabPt(ys[j],f,ts[i]),b=cabPt(ys[j],f,ts[i+1]),c=cabPt(ys[j+1],f,ts[i+1]),d=cabPt(ys[j+1],f,ts[i]);tri(k,a,b,c);tri(k,a,c,d);
 }
 const y=ys.at(-1);for(let f=0;f<8;f++)for(let i=0;i<ts.length-1;i++)tri('silver',cabPt(y,f,ts[i]),cabPt(y,f,ts[i+1]),[0,y,(cf(y)+cr(y))/2]);return L;}
const BZ0=-3.49,BZ1=2.99;
const bw=curve([[BZ0,1.105],[-3.32,1.16],[-2.06,1.18],[.8,1.18],[1.4,1.17],[2.65,1.17],[BZ1,1.08]]);
const bb=curve([[BZ0,.68],[-3.3,.65],[.94,.65],[1.09,.76],[1.16,2.80],[1.32,2.80],[BZ1,2.80]]);
const bh=curve([[BZ0,3.44],[-3.25,3.59],[-1.4,3.61],[1.6,3.63],[2.65,3.62],[BZ1,3.48]]);
function cargoSection(z){const w=bw(z),b=Math.max(bb(z),arch(z,ZR)),h=bh(z),s0=Math.max(b+.02,2.02),s1=Math.max(s0+.015,2.42),rt=h-.22;
 // Overcab section begins above the belt, so keep all strip heights monotone.
 const p=[[w-.035,b],[w,b+.035],[w,Math.min(s0,rt-.045)],[w,Math.min(s1,rt-.025)],[w,rt],[w-.065,h-.075],[w-.25,h-.018],[0,h]];
 const ids=['lip','lower','band','upper','crown','roof','top'];return ids.map((id,i)=>{const a=p[i],c=p[i+1],m=[(a[0]+c[0])/2,(a[1]+c[1])/2];if(i===4)m[0]+= .025;if(i===5)m[1]+=.025;return arc2(id,DETAIL.low?5:9,a,m,c);});}
function cargoSkin(){const zs=[BZ0,BZ1,.94,1.09,1.16,1.32];for(let z=BZ0;z<BZ1;z+=DETAIL.low?.075:.045)zs.push(z);for(let i=0;i<=36;i++)zs.push(ZR-ARCH*Math.cos(i*PI/36));return loft({section:cargoSection,yb:bb,zs,pick:(id,z)=>['crown','roof','top'].includes(id)?'silver':id==='band'&&z<1.09?'stripe':'green',wellX:.68,front:.065,rear:.065});}

const sets={cab: Object.fromEntries(Object.entries(cabSkin()).map(([k,p])=>[k,{attributes:{position:{array:p}}}])),cargo:cargoSkin().geo};
let all=[];for(const [name,parts] of Object.entries(sets)){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];let triangles=0,degenerate=0;for(const [mat,g] of Object.entries(parts)){const p=g.attributes.position.array;if(p.length%9)throw Error('not triangles');triangles+=p.length/9;for(let i=0;i<p.length;i++){const x=p[i];if(!Number.isFinite(x))throw Error('nonfinite '+name);min[i%3]=Math.min(min[i%3],x);max[i%3]=Math.max(max[i%3],x);}for(let i=0;i<p.length;i+=9){const a=[p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]],b=[p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]];if(Math.hypot(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])<1e-10)degenerate++;}}all.push({name,triangles,degenerate,min,max});}if(Math.abs(WHEELBASE-3.94)>1e-8)throw Error('axles');if(all[0].max[1]<2.65||all[1].max[1]<3.6)throw Error('envelope');console.log(JSON.stringify({shells:all,wheelbase:WHEELBASE,geometryOnly:true},null,2));