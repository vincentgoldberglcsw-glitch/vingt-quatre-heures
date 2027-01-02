// Dylan's Off Road Track: the ground. A kidney-shaped dirt loop after the owner's storyboard, with deep dips, crests to
// jump, whoops and banked turns. The whole ground is one height grid, used both for the mesh and for the wheels.
import * as THREE from 'three';

export const HALF = 13;                      // half the width of the dirt
export const PIT = {x: 14, z: 6, R: 22, mouth: 5.2, floor: -26};   // the sand pit in the middle of the course
// The northbound kicker points straight into the sand funnel; the regular line bends left around it.
export const PIT_JUMP={x:14,z:-30,half:8};
export const TENT_K = -12;                    // the entry tent stands beside the start straight at this point along the track
export const CLIFF={x:68,z:146,radius:30,lipZ:146,landingZ:163};
// Peak heights are the owner's; the run-ups and landings are longer so a jump lands on a slope (graveyard-jumps review, 25 Dec 2026).
export const JUMPS=[{f:.085,h:30,run:78,drop:52,label:'BIG ASCENT'},{f:.24,h:10.8,run:44,flat:9,drop:24,label:'TABLETOP'},{f:.39,h:5.8,run:39,drop:14,label:'LOW SWEEP'},{f:.515,h:12.6,run:52,drop:28,label:'STUNT KICKER'},{f:.69,h:5.6,run:24,drop:14,label:'ROLLING HILL'},{f:.93,h:12.8,run:44,drop:28,label:'LONG JUMP'}];
// Slickrock domes in the open desert, off the racing line: smooth humps to drive over (skinned in redrock.js).
export const DOMES=[{x:120,z:28,r:23,h:5.2,base:1.6},{x:-102,z:-164,r:25,h:6.4,base:3.6},{x:198,z:-56,r:25,h:5.6,base:1.4},{x:204,z:64,r:25,h:7.2,base:1.8}];
// owner 2026-12-27: something in the empty stretches (built in playground.js): a mud pit, a field of geysers and a yard of things to hit.
export const BOG={x:-48,z:232,r:25,level:-.75};
export const GEYSERS=[{x:24,z:-222,r:3.4,h:26,kick:27},{x:-14,z:-240,r:2.6,h:17,kick:20},{x:60,z:-238,r:2.6,h:18,kick:21},{x:44,z:-196,r:2.2,h:13,kick:17},{x:-6,z:-202,r:2.2,h:14,kick:17}];
export const YARD={x:200,z:184,r:34,y:-.4};
export const RAMP_F = .085;                   // where the big climb ends and the ground falls away (a fraction of the lap)
export const EDGE_X=400, EDGE_Z=310;
const X0 = -412.5, Z0 = -325, CELL = 1.25, NX = 661, NZ = 521;

// Optional western badlands encounter. Race centerline and terrain grid spacing stay unchanged.
export const MYSTERY={x:-325,z:-68,radius:31,entryX:-212,entryZ:-42};
export function mysteryTrail(x,z){
  const u=Math.max(0,Math.min(1,(-x-212)/113)),center=-42-26*u+7*Math.sin(Math.PI*u);
  const fade=Math.max(0,Math.min(1,(-x-204)/18,(x+351)/12));
  return {u,center,lateral:z-center,weight:fade*Math.exp(-Math.pow((z-center)/7,2))};
}
export function mysteryReserve(x,z){const a=mysteryTrail(x,z);return Math.hypot(x-MYSTERY.x,z-MYSTERY.z)<MYSTERY.radius+5||(x<-204&&x>-352&&Math.abs(a.lateral)<12);}

// [x, z, height]: once round, starting on the straight and heading +x
const CTRL = [[0, 112, 0], [70, 114, 0], [134, 92, 1], [168, 40, -5], [146, -14, 3], [158, -76, 6], [112, -118, 0],
  [58, -92, -6.5], [25, -53, -1], [14, -30, 0], [7, -16, 0], [-22, -32, 0], [-40, -80, 1], [-88, -124, 7.5], [-142, -102, -3.5], [-176, -40, 0], [-170, 12, 3],
  [-186, 64, 1], [-162, 108, -1], [-122, 126, -1.5], [-70, 117, 0]];

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}

export function makeTrack() {
  const flat = new THREE.CatmullRomCurve3(CTRL.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  const high = new THREE.CatmullRomCurve3(CTRL.map(([x, z, h]) => new THREE.Vector3(x, h * 1.4, z)), true, 'centripetal');
  const N = 900, S = [];
  for (let i = 0; i < N; i++) { const u = i / N, t = flat.getUtoTmapping(u), p = flat.getPoint(t); S.push({x: p.x, z: p.z, y: high.getPoint(t).y}); }
  const length = flat.getLength(), ds = length / N, at = i => S[(i + N) % N];
  for (let i = 0; i < N; i++) { const a = at(i - 1), b = at(i + 1), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); S[i].tx = dx / l; S[i].tz = dz / l; }
  // curvature (positive = turning left), eased along the track, gives the banking and the berms
  const raw = S.map((s, i) => { const a = at(i - 4), b = at(i + 4), d = Math.atan2(b.tx, b.tz) - Math.atan2(a.tx, a.tz); return Math.atan2(Math.sin(d), Math.cos(d)) / (8 * ds); });
  S.forEach((s, i) => { let c = 0; for (let k = -10; k <= 10; k++) c += raw[(i + k + N) % N]; s.k = c / 21; });
  // jumps: a ramp that ends sharply; whoops: a run of humps
  const along = (i, f) => { let d = i * ds - f * length; if (d > length / 2) d -= length; if (d < -length / 2) d += length; return d; };
  S.forEach((s, i) => {
    for(const {f,h,run,drop,flat=0} of JUMPS){const d=along(i,f);if(d>-run&&d<=0){const u=1+d/run;s.y+=h*(.45*Math.pow(u,2.1)+.55*smooth(0,1,u));}else if(d>0&&d<=flat)s.y+=h;else if(d>flat&&d<flat+drop)s.y+=h*(1-smooth(0,drop,d-flat));}
    const w = along(i, .8); if (w > -28 && w < 28) s.y += .45 * Math.sin(w / 8 * Math.PI * 2) * smooth(28, 18, Math.abs(w));
  });

  const H = new Float32Array(NX * NZ), D = new Float32Array(NX * NZ), I = new Int16Array(NX * NZ);
  const best = new Float32Array(NX * NZ).fill(1e9);
  const REACH = 40, R = Math.ceil(REACH / CELL);
  for (let k = 0; k < N; k++) {
    const s = S[k], ci = Math.round((s.x - X0) / CELL), cj = Math.round((s.z - Z0) / CELL);
    for (let j = Math.max(0, cj - R); j <= Math.min(NZ - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(NX - 1, ci + R); i++) {
      const x = X0 + i * CELL - s.x, z = Z0 + j * CELL - s.z, q = x * x + z * z, n = j * NX + i;
      if (q < best[n]) { best[n] = q; I[n] = k; }
    }
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const n = j * NX + i, x = X0 + i * CELL, z = Z0 + j * CELL;
    let h = noise(x / 34, z / 34) * 3.2 + noise(x / 11, z / 11) * .8 - 1.6;                                     // the open desert
    { const r = Math.hypot(x - PIT.x, z - PIT.z), u = Math.min(1, r / PIT.R);                                  // a funnel of sand: shallow at the rim, steeper to the mouth
      h += (-.6 - h) * (1 - smooth(PIT.R + 3, PIT.R + 16, r)) + PIT.floor * Math.pow(1 - u, 1.7) * (r < PIT.R ? 1 : 0) + .7 * Math.exp(-(((r - PIT.R - 1.5) / 2.2) ** 2)); }
    h += smooth(.82, 1.05, Math.hypot(x / (EDGE_X+4), z / (EDGE_Z+4))) * 14;                                                  // the rim of the basin holds you in
    let d = 99;
    if (best[n] < 1e9) {
      const s = S[I[n]], rx = x - s.x, rz = z - s.z, lat = rx * s.tz - rz * s.tx;                                // + = left of travel
      d = Math.sqrt(best[n]);
      const lc = Math.max(-HALF, Math.min(HALF, lat)), tilt = Math.max(-.2, Math.min(.2, s.k * 7));
      // Wind-packed washboard, worn wheel channels and irregular sand ridges.
      // Taper away from launch lips, the start grid and the monster ramp.
      const k=I[n],arc=k*ds;
      let rough=1-smooth(0,1,Math.max(0,1-Math.abs(along(k,0))/38));
      for(const j of JUMPS){const q=along(k,j.f);rough*=smooth(j.drop+(j.flat||0)+4,j.drop+(j.flat||0)+19,Math.abs(q));}
      rough*=smooth(14,30,Math.hypot(x-PIT_JUMP.x,z-PIT_JUMP.z));
      const washboard=.16*Math.sin(arc*.83+lat*.18+2*noise(x/15,z/15))+.09*Math.sin(arc*1.37+lat*.36);
      const channels=-.115*Math.exp(-Math.pow((Math.abs(lat)-1.25)/.64,2))-.10*Math.exp(-Math.pow((Math.abs(lat)-5.1)/.9,2));
      const irregular=(noise(x/4.1,z/4.1)-.5)*.48+(noise(x/2.6,z/2.6)-.5)*.18;
      const road=s.y-lc*tilt+rough*(.30*washboard+.6*channels+.30*irregular);   // calmer surface, same course and jumps (owner 2026-12-26: too bumpy)
      h = road + (h - road) * smooth(HALF, HALF + 17, d);
      const outside = lat * s.k < 0 ? smooth(.008, .025, Math.abs(s.k)) : 0;                                     // a berm round the outside of the turns
      h += outside * 1.7 * Math.exp(-(((d - HALF - 1.6) / 1.7) ** 2));
    }
    // Broad alluvial fans and eroded ribs in the OPEN desert, not on the approved course.
    const roadFade=smooth(HALF+8,HALF+24,d);
    const paddockFade=smooth(0,18,Math.max(Math.abs(x+12)-88,Math.abs(z-143)-38));
    const pitFade=smooth(34,48,Math.hypot(x-PIT.x,z-PIT.z));
    const cliffFade=smooth(25,45,Math.hypot(x-CLIFF.x,z-CLIFF.z));
    const runoffFade=Math.min(...[[-132,56,30],[-196,68,30],[-150,138,32],[-110,140,22]].map(([a,b,r])=>smooth(r,r+15,Math.hypot(x-a,z-b))));
    const edgeFade=1-smooth(.85,1.02,Math.hypot(x/EDGE_X,z/EDGE_Z));
    const mask=roadFade*paddockFade*pitFade*cliffFade*runoffFade*edgeFade;
    if(mask>0){
      const a=x*.034+z*.015,b=z*.038-x*.012;
      const broad=noise(a,b),rib=1-Math.abs(2*noise(a*1.8+3,b*.8+7)-1);
      const wash=Math.abs(Math.sin((x+.42*z)/13+3*noise(x/51,z/48)));
      h+=mask*(5.4*Math.pow(broad,1.8)+2.2*rib*rib-1.2-1.8*Math.pow(1-wash,7)+.72*(noise(x/4.6,z/4.6)-.5));
    }
    // Sand accumulates in irregular low drifts on the road shoulders and open basin.
    // Preserve clear display pads, hazardous landmarks and the original jump geometry.
    const driftMask=smooth(HALF-1,HALF+9,d)*paddockFade*pitFade*cliffFade*runoffFade*edgeFade;
    if(driftMask>0){const wind=x*.16+z*.085+2.8*noise(x/22,z/22),crest=.5+.5*Math.sin(wind);
      h+=driftMask*(.76*Math.pow(crest,3)*( .35+.65*noise(x/13,z/13))+.55*(noise(x/6.5,z/6.5)-.5)+.23*(noise(x/3.2,z/3.2)-.5));}
    // Shape the pit last, so road blending can never fill its funnel. The main road grazes the lip.
    const pr=Math.hypot(x-PIT.x,z-PIT.z);
    const crater=-.65+PIT.floor*Math.pow(Math.max(0,1-pr/PIT.R),1.12);
    h=h+(crater-h)*(1-smooth(PIT.R-1,PIT.R+3,pr));
    const jx=Math.abs(x-PIT_JUMP.x),jz=z-PIT_JUMP.z;
    const width=1-smooth(PIT_JUMP.half-2,PIT_JUMP.half+2,jx);
    if(jz>=-20&&jz<=6){const ramp=jz<=0?5.6*Math.pow((jz+20)/20,1.6):5.6*(1-smooth(0,6,jz));h+=ramp*width;}
    // Localized sandstone escarpment outside the start straight. Approach climbs, far face drops sharply.
    const cliffWidth=1-smooth(9,20,Math.abs(x-CLIFF.x)),cliffAlong=smooth(118,142,z)*(1-smooth(169,177,z));
    h+=cliffWidth*cliffAlong*(z<147?24:24-50*smooth(147,152,z));
    // A graded, driveable wash through wind-cut ridges to a secluded basin.
    if(x<-204&&x>-370){
      const a=mysteryTrail(x,z),fade=smooth(204,226,-x)*(1-smooth(338,368,-x));
      const bowl=1-smooth(17,34,Math.hypot(x-MYSTERY.x,z-MYSTERY.z));
      const ridge=fade*(1-bowl)*Math.exp(-Math.pow((Math.abs(a.lateral)-23)/9,2))*(5+noise(x/15,z/17)*8);
      h+=ridge;h+=(.35+1.25*Math.sin(a.u*Math.PI)-h)*a.weight;
      h+=(-.35+noise(x/17,z/17)*.45-h)*bowl;
    }
    for(const q of DOMES){const r=Math.hypot(x-q.x,z-q.z)/q.r;if(r<1){const w=1-smooth(0,1,r);h+=(q.base+q.h*w-h)*smooth(0,.35,1-r)+.35*w*Math.sin(x*.32+z*.21);}}
    {const q=Math.hypot(x-BOG.x,z-BOG.z),w=1-smooth(BOG.r+4,BOG.r+20,q);if(w>0)h+=(.45-h)*w;if(q<BOG.r+4)h+=(BOG.level-.45-.15*noise(x/5,z/5)-h)*(1-smooth(BOG.r-5,BOG.r+3,q));}
    for(const g of GEYSERS){const q=Math.hypot(x-g.x,z-g.z);if(q<g.r*4)h+=(3.4+.7*Math.exp(-((q-g.r*1.5)**2)/3)-h)*(1-smooth(g.r*2,g.r*4,q));}
    {const q=Math.hypot(x-YARD.x,z-YARD.z);if(q<YARD.r+20)h+=(YARD.y-h)*(1-smooth(YARD.r+2,YARD.r+20,q));}
    H[n] = h; D[n] = d;
  }

  const bil = (A, x, z) => {
    const fx = Math.min(NX - 1.001, Math.max(0, (x - X0) / CELL)), fz = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / CELL));
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, n = j * NX + i;
    return (A[n] * (1 - u) + A[n + 1] * u) * (1 - v) + (A[n + NX] * (1 - u) + A[n + NX + 1] * u) * v;
  };
  const nearest = (x, z) => { let k = 0, q = 1e12; for (let i = 0; i < N; i++) { const d = (S[i].x - x) ** 2 + (S[i].z - z) ** 2; if (d < q) { q = d; k = i; } } return k; };
  return {S, N, length, ds, ground: (x, z) => bil(H, x, z), dist: (x, z) => bil(D, x, z), nearest, grid: {H, D, I, X0, Z0, CELL, NX, NZ}};
}
