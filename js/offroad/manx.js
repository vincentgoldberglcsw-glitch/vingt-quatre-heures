// Meyers Manx dune buggy, built from the owner's reference sheet: a short fibreglass tub in metal-flake tangerine over a gloss-black lower skirt,
// open to the sky, chrome windscreen frame and roll bar, twin round lamps on the fenders, the bare air-cooled flat-4 across the tail with a merged stinger exhaust,
// Torq Thrust mags (narrow in front, wide behind) and two ribbed black bucket seats.
import * as THREE from 'three';
import {V2, PI, phys, canvasTex, grain, makeKit, tyreParts, rnd, curve} from './kit.js';

const ZF = 1.0, ZR = -1.0, WXF = .68, WXR = .74, RF = .33, RR = .385;

// one Torq Thrust wheel and its radial tyre, lying along x. r is the tyre radius, w its half-width.
function wheel(M, K, r, w, bead) {
  const g = new THREE.Group(), s = r / RR;
  const T = tyreParts([[-w * .72, bead], [-w * .93, bead + (r - bead) * .35], [-w, bead + (r - bead) * .72], [-w * .93, r - .035 * s], [-w * .62, r - .008], [0, r], [w * .62, r - .008], [w * .93, r - .035 * s], [w, bead + (r - bead) * .72], [w * .93, bead + (r - bead) * .35], [w * .72, bead]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const lugs = [], N = 56, d = PI * 2 / N;                                  // a radial's blocky tread: two rows of blocks with a groove between
  for (let i = 0; i < N; i++) { const a = i * d;
    for (const [s0, s1] of [[.18, .43], [.57, .82]]) lugs.push(T.block([[a + d * .08, s0], [a + d * .78, s0], [a + d * .78, s1], [a + d * .08, s1]], .008, {nu: 2, nv: 3})); }
  K.add(T.merge(lugs), M.rubber, 0, 0, 0, g);
  const shade = phys({color: 0x4a4c4e, metalness: .85, roughness: .4}), lip = phys({color: 0xe2e4e2, metalness: 1, roughness: .12, clearcoat: .5});
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 64).rotateZ(-PI / 2), m, 0, 0, 0, g);
  const o = w * .78;
  lathe([[o + .005, bead + .005], [o - .005, bead + .022], [o - .06, bead + .012], [o - .09, bead - .02]], lip);      // the polished lip
  lathe([[o - .02, bead - .02], [o - .06, bead - .035], [o - .1, bead - .055], [.001, bead - .06]], shade);           // the gunmetal dish
  for (let i = 0; i < 5; i++) { const sp = new THREE.Group(); sp.rotation.x = i / 5 * PI * 2; g.add(sp);             // five swept spokes
    K.prism([[-.026, .045], [-.036, bead - .02], [.036, bead - .02], [.026, .045]], o - .07, o - .02, shade, {r: .005, bev: .008, par: sp});
    K.cyl(.006, .006, .012, lip, o - .018, bead * .74, 0, 'x', 6, sp); }
  lathe([[.062, o - .08], [.06, o - .03], [.045, o - .012], [.001, o - .006]], lip);                                  // the centre cap
  return g;
}

export function build(M, {paint = 'tangerine'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, plate, prism, slab, lamp, label} = K;
  const hex = {tangerine: 0xd9540c, yellow: 0xe6b414, lime: 0x6fa818, blue: 0x1c62b8}[paint] || 0xd9540c;
  const flake = grain('#f2f2f2', ['rgba(255,235,190,.55)', 'rgba(120,50,10,.25)', 'rgba(255,255,255,.35)'], 3400, 1.6, {repeat: [3, 3]});
  const dylan=paint==='dylan';
  const wrap=dylan?canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#19b6d5';g.fillRect(0,0,w,h);
    for(let k=-1;k<9;k++){g.beginPath();for(let i=0;i<=64;i++){const x=i*w/64,y=k*74+12*Math.sin(i*.17+k*.8)+5*Math.sin(i*.71);if(i===0)g.moveTo(x,y);else g.lineTo(x,y);}for(let i=64;i>=0;i--){g.lineTo(i*w/64,k*74+35+12*Math.sin(i*.17+k*.8)+5*Math.sin(i*.71));}g.closePath();g.fillStyle='#121217';g.fill();g.strokeStyle='#c62b2c';g.lineWidth=4;g.stroke();}
  }):null;
  const body = phys({color: dylan?0xffffff:hex,map:wrap, roughness: .22, metalness: .35, roughnessMap: flake, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.5}),
    blk = phys({color: 0x0b0b0c, roughness: .3, metalness: .3, clearcoat: 1, clearcoatRoughness: .08}),
    vinyl = phys({color: 0x121212, roughness: .5, clearcoat: .35, clearcoatRoughness: .4}),
    mat = phys({color: 0x1a1a1a, roughness: 1, envMapIntensity: .2}),
    cream = phys({color: 0xe0d6b4, roughness: .55});
  const arch = (cz, cy, r, n = 14, from = PI, to = 0) => Array.from({length: n + 1}, (_, i) => { const a = from + (to - from) * i / n; return [cz + Math.cos(a) * r, cy + Math.sin(a) * r]; });

  // ---- the tub's side, with its two arches; the black skirt below the doorless opening
  // Geometry-first fit: supplementary 1968 Manx #0731 side photograph (Petrolicious / RM Sotheby's), 512px preview, mirrored and axle registered. Approximate side-rim landmarks, not a calibrated whole-car silhouette. Preserve existing axle/physics positions.
  const nose=1.405,tail=-1.54,cowl=.49,rearDeck=-.65;
  // Absolute signed owner surface targets, from matching source blob 96710d7d.
  const OWNER_TOP=[[1.335,0.55],[1.315,0.606],[1.263,0.67],[1.207,0.712],[1.169,0.746],[1.121,0.786],[1.026,0.802],[0.873,0.824],[0.682,0.863],[0.458,0.725],[0.328,0.737],[0.221,0.748],[0.131,0.751],[0.014,0.756],[-0.067,0.763],[-0.607,0.923],[-0.673,0.965],[-0.776,0.999],[-0.963,1.014],[-1.149,1.012],[-1.289,0.997],[-1.391,0.971],[-1.491,0.916]];
  const OWNER_FRONT_ARCH=[[1.197,0.613],[1.163,0.652],[1.107,0.681],[0.993,0.7],[0.858,0.667],[0.738,0.582],[0.675,0.492]];
  const OWNER_REAR_ARCH=[[-0.569,0.538],[-0.624,0.645],[-0.747,0.766],[-0.897,0.834],[-0.999,0.842],[-1.167,0.813],[-1.321,0.71],[-1.402,0.6]];
  const topEnvelope=curve([[tail,.87],...OWNER_TOP,[nose,.48]]);
  // Deck and cockpit lip share their upper envelope, not a second displacement.
  const domeAt=z=>z>=cowl?.025+.035*Math.pow(Math.sin(Math.PI*Math.min(1,(z-cowl)/(nose-cowl))),2):.025;
  const crown=z=>topEnvelope(z)-domeAt(z);
  const half=z=>.59+.17*Math.exp(-Math.pow((z-1.0)/.48,2))+.21*Math.exp(-Math.pow((z+1.0)/.47,2))-.10*Math.exp(-Math.pow((z-nose)/.18,2));
  const frontOpening=curve([[.59,.303],...OWNER_FRONT_ARCH,[1.37,.303]]);
  const rearOpening=curve([[tail,.303],...OWNER_REAR_ARCH,[-.50,.303]]);
  const tyreTop=(z,cz,r)=>{const q=Math.abs(z-cz),rad=r+.014;return q<rad?r+Math.sqrt(rad*rad-q*q):0;};
  const lower=z=>Math.max(.303,z>=.59&&z<=1.37?frontOpening(z):0,z<=-.50?rearOpening(z):0,tyreTop(z,ZF,RF),tyreTop(z,ZR,RR));
  // Explicit endpoints avoid floating-point exclusion of the final ring.
  const shellStations=(a,b,n)=>[a,b,...Array.from({length:n-1},(_,i)=>a+(b-a)*(i+1)/n),...OWNER_TOP.map(p=>p[0]),...OWNER_FRONT_ARCH.map(p=>p[0]),...OWNER_REAR_ARCH.map(p=>p[0]),.59,1.37,-.50].filter(z=>z>=a&&z<=b).sort((a,b)=>a-b).filter((z,i,all)=>i===0||z-all[i-1]>1e-10).map(z=>(z-a)/(b-a));
  function skin(n,m,fn,material=body,flip=false,stations=null){const p=[],uv=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=stations?stations[i]:i/n,v=j/m;p.push(...fn(u,v));uv.push(v,u);if(i<n&&j<m){const k=i*(m+1)+j;ix.push(...(flip?[k,k+1,k+m+1,k+1,k+m+2,k+m+1]:[k,k+m+1,k+1,k+1,k+m+1,k+m+2]));}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();const mesh=add(geo,material,0,0,0);if(material===body)mesh.userData.manxShell=true;return mesh;}
  // Shape-preserving shoulder transition: identical section endpoints and arch clearance,
  // with a horizontal tangent at the shared deck/cockpit seam. Retains open Manx tub.
  const shoulderT=t=>{if(t<=.65)return t;const q=(t-.65)/.35;return .65+.35*(q+q*q-q*q*q);};
  const shoulder=(z,t,sd)=>[sd*(half(z)-.065+.065*Math.sin(t*Math.PI)),lower(z)+(crown(z)-lower(z))*shoulderT(t),z];
  const deck=(z,t)=>{const x=(t*2-1)*(half(z)-.065),edge=Math.abs(t*2-1);return [x,crown(z)+domeAt(z)*Math.pow(1-edge*edge,2),z];};
  // Common longitudinal rings for every adjoining shell panel. This removes
  // T-junctions without moving the signed owner landmarks or changing the axles.
  const fs=shellStations(cowl,nose,96),rs=shellStations(tail,rearDeck,80),cs=shellStations(rearDeck,cowl,80);
  const absolute=(a,b,us)=>us.map(u=>a+(b-a)*u);
  const sideZ=[...absolute(tail,rearDeck,rs),...absolute(rearDeck,cowl,cs).slice(1),...absolute(cowl,nose,fs).slice(1)];
  const ss=sideZ.map(z=>(z-tail)/(nose-tail));
  // At the shared horizontal shoulder tangent, all three skins have the
  // same analytic surface normal. Keep the separate UV layouts and materials.
  function seamNormals(mesh,stations,a,b,m,columns){
    const normal=mesh.geometry.getAttribute('normal');
    for(let i=0;i<stations.length;i++){
      const z=a+(b-a)*stations[i],lo=Math.max(tail,z-.00005),hi=Math.min(nose,z+.00005);
      const slope=(crown(hi)-crown(lo))/(hi-lo),length=Math.hypot(1,slope);
      for(const j of columns)normal.setXYZ(i*(m+1)+j,0,1/length,-slope/length);
    }
    normal.needsUpdate=true;
  }
  seamNormals(skin(fs.length-1,28,(u,v)=>deck(cowl+(nose-cowl)*u,v),body,false,fs),fs,cowl,nose,28,[0,28]);
  seamNormals(skin(rs.length-1,28,(u,v)=>deck(tail+(rearDeck-tail)*u,v),body,false,rs),rs,tail,rearDeck,28,[0,28]);
  for(const sd of [-1,1]){
    seamNormals(skin(ss.length-1,22,(u,v)=>shoulder(tail+(nose-tail)*u,v,sd),body,sd>0,ss),ss,tail,nose,22,[22]);
    // Rolled lip around the open cockpit, joining the molded fenders.
    seamNormals(skin(cs.length-1,12,(u,v)=>{const z=rearDeck+u*(cowl-rearDeck);return [sd*(half(z)-.065-.10*v),crown(z)+domeAt(z)*Math.pow(Math.sin(Math.PI*v),2),z];},body,sd>0,cs),cs,rearDeck,cowl,12,[0]);
  }
  // End caps share their perimeter exactly with the shoulder and deck; the rear
  // remains open below the original engine aperture at y=.76.
  const capPoint=(z,t,v,bulge=0)=>{const edge=shoulder(z,t,1),w=2*v-1;return [w*edge[0],edge[1]+(deck(z,v)[1]-crown(z))*shoulderT(t),z+bulge*Math.sin(Math.PI*t)*(1-w*w)];};
  const tailT=(()=>{let a=0,b=1;for(let i=0;i<32;i++){const t=(a+b)/2;if(shoulder(tail,t,1)[1]<.76)a=t;else b=t;}return(a+b)/2;})();
  skin(20,28,(u,v)=>capPoint(nose,u,v,.012),body,true);
  skin(16,28,(u,v)=>capPoint(tail,tailT+(1-tailT)*u,v));
  for (const sd of [-1, 1]) {
    const x = v => sd * v;
    // Side skin and integrated arches are sampled above.
    skin(40,8,(u,v)=>{const z=-.50+1.04*u,lo=lower(z),hi=Math.min(crown(z),.47),t=v*Math.max(0,hi-lo)/Math.max(.001,crown(z)-lo);const p=shoulder(z,t,sd);p[0]+=sd*.002;return p;},blk,sd>0);                                 // the gloss-black sill between the arches
    // Front return is the continuous molded tub, not a detached block.
    // flared lips on the arches, standing proud of the side
    for(const [a,b] of [[.59,1.37],[tail,-.50]]){const zs=shellStations(a,b,100).map(u=>a+(b-a)*u);tube(zs.map(z=>[x(half(z)-.065),lower(z),z]),.006,body,{bend:.009,cap:false});}
    // lamps on the fender crowns, amber pod beside
    const hl = lamp(.07, x(.5), .855, 1.17); hl.rotation.x = -.1;
    box(.1, .055, .07, M.amber, x(.60), .815, 1.13, .02);
    // mirror on the windscreen post
    tube([[x(.58), .93, .42], [x(.68), 1.02, .36]], .008, M.chrome); cyl(.05, .05, .018, M.chrome, x(.7), 1.03, .35, 'z', 20);
    // seat belt latch, orange and chrome
    box(.03, .02, .12, M.amber, x(.14), .5, -.02, .005);
    // suspension, swing arms and the tubes of the beam
    for (const [z, ax] of [[ZF, WXF], [ZR, WXR]]) { tube([[x(.3), .38, z], [x(ax - .05), .3, z]], .026, M.iron); cyl(.03, .03, .26, M.iron, x(ax - .12), .42, z, 'y', 12); }
  }
  // ---- front deck, cowl, floor, tail
  box(1.15,.04,2.3,mat,0,.31,-.1);
  if(dylan){
    // Cropped graphic from the owner's supplied skateboard reference; UV-conforming bonnet decal.
    const art=new THREE.TextureLoader().load('data:image/webp;base64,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');
    art.colorSpace=THREE.SRGBColorSpace;
    skin(28,22,(u,v)=>{const p=deck(.62+.62*u,.20+.60*v);p[1]+=.003;return p;},phys({map:art,color:0xffffff,roughness:.28,clearcoat:1,polygonOffset:true,polygonOffsetFactor:-1}));
  }
  // nose: shield emblem, skid hoop and front tubing
  cyl(.04, .04, .012, M.chrome, 0, .585, 1.365, 'z', 6).rotation.x = PI / 2;
  tube([[-.4,.52,1.32],[-.4,.42,1.50],[.4,.42,1.50],[.4,.52,1.32]], .017, M.chrome, {bend: .08});
  tube([[-.4,.44,1.48],[-.34,.34,1.16]], .014, M.chrome); tube([[.4,.44,1.48],[.34,.34,1.16]], .014, M.chrome);
  // ---- windscreen: chrome frame, clear glass, wipers, rear-view mirror
  const sc = [[-.56,.775,.49],[.56,.775,.49],[.56,1.29,.25],[-.56,1.29,.25]];
  plate(sc, .006, M.glass, {inside: [0, .95, -1], r: .01, bev: 0});
  tube([sc[0],sc[3],sc[2],sc[1]], .014, M.chrome, {bend: .05});
  // Single uninterrupted windshield pane.
  for (const x of [-.32, .2]) tube([[x, .83, .39], [x + .3, .95, .36]], .006, M.black);
  box(.14, .05, .04, M.dark, 0, 1.12, .27, .01);
  // ---- roll bar behind the seats, braced down to the tail
  tube([[-.56,.90,-.63],[-.56,1.35,-.77],[.56,1.35,-.77],[.56,.90,-.63]], .018, M.chrome, {bend: .13});
  tube([[-.56,1.32,-.77],[-.5,.98,-1.1]], .014, M.chrome); tube([[.56,1.32,-.77],[.5,.98,-1.1]], .014, M.chrome);
  // ---- seats: ribbed black vinyl buckets with a rear bench pad
  const helm = new THREE.Group(), DX = .3;
  for (const x of [-DX, DX]) {
    box(.42, .11, .44, vinyl, x, .43, -.06, .045);
    const b = new THREE.Group(); b.position.set(x, .72, -.3); b.rotation.x = -.18; K.root.add(b);
    box(.42, .5, .1, vinyl, 0, 0, 0, .045, b); for (let k = -3; k <= 3; k++) box(.04, .4, .03, vinyl, k * .052, 0, .05, .014, b);
    box(.28, .12, .09, vinyl, 0, .3, .01, .04, b);
  }
  box(1.24, .1, .36, vinyl, 0, .52, -.78, .04);
  // dash: the cream instrument panel with the speedometer, fuel gauge, switches and the Manx plaque
  const dial = (r, x, y, max, txt) => { const tex = canvasTex(256, 256, g => { g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#e8e6da'; for (let i = 0; i <= max / 10; i++) { const a = PI * .75 + i / (max / 10) * PI * 1.5, l = i % 2 ? 10 : 22; g.lineWidth = i % 2 ? 2 : 5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.lineTo(128 + Math.cos(a) * (116 - l), 128 + Math.sin(a) * (116 - l)); g.stroke(); } g.font = '700 22px Arial'; g.textAlign = 'center'; g.fillText(txt, 128, 190); g.strokeStyle = '#e8e8e0'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); const a = PI * (.9 + rnd() * .7); g.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.stroke(); });
    add(new THREE.CircleGeometry(r, 36), new THREE.MeshStandardMaterial({map: tex, roughness: .35}), x, y, .338).rotation.y = PI; torus(r + .004, .005, M.chrome, x, y, .337); };
  box(.62, .1, .02, cream, 0, .865, .335, .006);
  dial(.04, .2, .865, 120, 'MPH'); box(.07, .07, .01, M.dark, .08, .865, .325, .003); box(.025, .025, .02, M.chrome, -.06, .865, .325, .004);
  box(.1, .045, .006, M.chrome, -.2, .865, .325, .002);
  label(.1, .035, (g, w, h) => { g.fillStyle = '#c8c6bc'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = '700 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MEYERS MANX', w / 2, h / 2, w * .94); }, -.2, .866, .323, {ry: PI});
  // steering wheel: black rim, slotted chrome spokes, blue-and-chrome horn button
  helm.position.set(DX, .86, .16); helm.rotation.x = .4; K.root.add(helm);
  torus(.19, .017, M.black, 0, 0, 0, 'z', helm, 64);
  for (const a of [0, PI, -PI / 2]) { const s = box(.17, .03, .008, M.chrome, Math.cos(a) * .095, Math.sin(a) * .095, 0, .003, helm); s.rotation.z = a; for (const t of [.07, .115, .15]) add(new THREE.CircleGeometry(.008, 10).rotateY(PI), M.dark, Math.cos(a) * t, Math.sin(a) * t, -.005, helm); }
  cyl(.034, .034, .02, M.chrome, 0, 0, -.006, 'z', 24, helm); cyl(.022, .022, .006, new THREE.MeshStandardMaterial({color: 0x1d4fa0, roughness: .3}), 0, 0, -.018, 'z', 20, helm);
  cyl(.022, .026, .36, M.black, DX, .68, .28, 'z', 14).rotation.x = .4;
  // gear lever and handbrake up the tunnel
  box(.16, .08, .9, mat, 0, .4, -.1, .02);
  tube([[.0, .42, .12], [.0, .62, .06]], .008, M.chrome); add(new THREE.SphereGeometry(.026, 16, 12), M.black, 0, .64, .055);
  tube([[.07, .42, -.18], [.08, .58, -.28]], .007, M.chrome);
  // ---- the engine: bare flat-4 across the tail, finned heads, chrome air cleaner, merged stinger exhaust to the right
  box(.5, .22, .32, M.alloy, 0, .5, -1.28, .02);
  for (const x of [-1, 1]) for (const z of [-1.2, -1.38]) { cyl(.075, .075, .22, M.iron, x * .33, .52, z, 'x', 16); for (let k = 0; k < 5; k++) cyl(.1, .1, .008, M.alloy, x * (.25 + k * .045), .52, z, 'x', 16); cyl(.085, .085, .1, M.alloy, x * .46, .52, z, 'x', 16); }
  box(.38, .07, .22, M.chrome, 0, .68, -1.3, .02); box(.3, .02, .16, M.dark, 0, .72, -1.3);
  cyl(.06, .06, .12, M.alloy, .02, .62, -1.2, 'y', 14); cyl(.09, .09, .02, M.chrome, -.0, .72, -1.5, 'z', 18);
  tube([[-.42, .46, -1.24], [-.46, .36, -1.5], [-.2, .32, -1.6], [.3, .34, -1.6]], .032, M.chrome, {bend: .12});
  tube([[.42, .46, -1.24], [.46, .38, -1.5], [.3, .34, -1.6]], .028, M.chrome, {bend: .12});
  tube([[.3, .34, -1.6], [.52, .4, -1.64]], .045, M.chrome); cyl(.065, .045, .2, M.chrome, .6, .42, -1.66, 'z', 20);
  // taillights, oval chrome bezels amber above red
  for (const sd of [-1, 1]) { cyl(.065, .065, .018, M.chrome, sd * .55, .84, -1.545, 'z', 20); box(.09, .045, .014, M.red, sd * .55, .826, -1.556, .008); box(.09, .026, .014, M.amber, sd * .55, .862, -1.556, .006); }
  label(.2, .05, (g, w, h) => { g.fillStyle = '#0c0c0c'; g.font = 'italic 700 72px "Brush Script MT",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MANX', w / 2, h / 2, w * .9); }, -.25, .84, -1.56, {ry: PI});
  // ---- the driver, seen from outside only (hidden from his own seat): helmet, suit, arms to the wheel
  const hide = m => { m.userData.driver = 1; return m; }, suit = hide(phys({color: 0x2f3a46, roughness: .85})), helmet = hide(phys({color: 0xe6e1d0, roughness: .25, clearcoat: 1})), visor = hide(phys({color: 0x14181c, roughness: .08, metalness: .4}));
  add(new THREE.SphereGeometry(.1, 28, 20).scale(1, 1.02, 1.08), helmet, DX, 1.08, -.18);
  add(new THREE.SphereGeometry(.102, 28, 10, PI * .2, PI * .6, PI * .38, PI * .2).scale(1, 1.02, 1.08), visor, DX, 1.08, -.18);
  add(new THREE.SphereGeometry(1, 24, 14).scale(.2, .26, .13), suit, DX, .82, -.28);
  for (const s of [-1, 1]) tube([[DX + s * .18, .9, -.26], [DX + s * .2, .83, -.04], [DX + s * .15, .86, .12]], .04, suit, {bend: .04});

  const wheels = [];
  const WF = wheel(M, K, RF, .1, .2), WR = wheel(M, K, RR, .15, .2);
  for (const sd of [-1, 1]) for (const [z, wx, w, r] of [[ZF, WXF, WF, RF], [ZR, WXR, WR, RR]]) { const c = w.clone(); c.position.set(sd * wx, r, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r}); }
  return {root: K.root, wheels, steer: helm, name: 'MEYERS MANX', sub: 'VW flat-4 · fibreglass tub · ' + paint, length: 3.3, height: 1.3, centre: .6,
    cockpit: {eye: [DX, 1.02, -.18], fov: 76}};
}
