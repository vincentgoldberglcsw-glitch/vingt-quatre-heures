// Batch 1 workshop candidate; original module is retained unchanged.
// Audi Concept C (2025), from the owner's spec sheet and pictures: one satin titanium body with a straight shoulder line, the rounded upright front frame with its four rings,
// slim four-part white and red light blades, a slatted deck in place of a rear window, carbon splitter, sills and diffuser, and six-spoke wheels in black and silver.
import * as THREE from 'three';
import {recessRegion,ventBlade} from './recess-detail.js';
import {recessFlanks} from './batch1-detail.js';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, arc2, loft, rnd} from './kit.js';

const ZF = 1.31, ZR = -1.258, NOSE = 2.26, TAIL = -2.26, TR = .355, X = .83;
const W = curve([[-2.26, .86], [-1.95, .96], [-1.26, .985], [-.55, .935], [.45, .93], [1.31, .98], [1.85, .945], [2.1, .87], [2.26, .72]]),
  YB = curve([[-2.26, .42], [-1.95, .27], [-1.7, .19], [1.75, .17], [2.26, .23]]),
  S = curve([[-2.26, .87], [-1.9, .915], [-1.26, .905], [0, .865], [1.31, .83], [1.9, .75], [2.26, .655]]),
  H = curve([[-2.26, .9], [-2.08, .965], [-1.88, .955], [-1.4, 1.075], [-.95, 1.2], [-.5, 1.275], [-.12, 1.285], [.15, 1.25], [.48, 1.11], [.86, .925], [1.3, .875], [1.85, .805], [2.12, .735], [2.26, .675]]),
  X6 = curve([[-2.26, .55], [-1.4, .66], [-.4, .73], [.7, .74], [1.4, .62], [2.26, .42]]),
  X7 = curve([[-2.26, .4], [-1.4, .45], [-.7, .52], [.15, .56], [.86, .66], [1.4, .42], [2.26, .25]]);
const arch = z => { for (const c of [ZF, ZR]) { const d = Math.abs(z - c); if (d < .415) return TR + Math.sqrt(.415 * .415 - d * d); } return 0; };
function section(z) {
  const w = W(z), opening=arch(z), bo = Math.max(YB(z), opening), mid = Math.max(.52, bo + .014),
    shoulder = Math.max(S(z)-.09,mid+.012), s = Math.max(S(z),shoulder+.024), h = Math.max(H(z), s + .012), rise = h - s,
    sill = [w - (opening>YB(z)? .018:.07), bo], c = [w, mid], sh = [w - .006, shoulder], top = [w - .075, s], p6 = [Math.min(X6(z), w - .15), s + .012], p7 = [Math.min(X7(z), w - .2), s + rise * .84], p8 = [p7[0] * .66, h - .008], p9 = [0, h];
  return [arc2('low', 8, sill, [w - .004, bo + (mid - bo) * .25], c), arc2('up', 10, c, [w + .012, (mid + sh[1]) / 2], sh), arc2('sh', 8, sh, [w - .012, s + .006], top),
    arc2('led', 6, top, [(top[0] + p6[0]) / 2, s - .012], p6), arc2('side', 16, p6, [(p6[0] + p7[0]) / 2 + .03, (p6[1] + p7[1]) / 2 + .012], p7), arc2('roofo', 8, p7, [p7[0] - .05, p8[1] + .002], p8), arc2('roofc', 9, p8, [p8[0] * .5, p9[1] + .004], p9)];
}

function wheel(M, K, silver) {
  const g = new THREE.Group(), T = tyreParts([[-.1, .275], [-.128, .295], [-.135, .325], [-.12, .35], [-.09, .355], [.09, .355], [.12, .35], [.135, .325], [.128, .295], [.1, .275]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  K.add(new THREE.CylinderGeometry(.272, .272, .2, 64, 1, true).rotateZ(PI / 2), M.iron, 0, 0, 0, g);
  K.add(new THREE.CircleGeometry(.26, 64).rotateY(PI / 2), M.dark, .03, 0, 0, g);
  K.add(new THREE.RingGeometry(.075,.201,64).rotateY(PI/2),M.alloy,.057,0,0,g);
  K.torus(.197,.003,M.iron,.059,0,0,'x',g,64);
  for(const r of [.13,.165,.19])K.torus(r,.001,M.iron,.059,0,0,'x',g,64);
  K.torus(.268, .012, silver, .122, 0, 0, 'x', g, 72);
  for (let i = 0; i < 6; i++) { const s = new THREE.Group(); s.rotation.x = i / 6 * PI * 2; g.add(s); K.box(.03, .215, .085, M.black, .118, .155, 0, .008, s); K.box(.012, .05, .13, silver, .128, .245, 0, .004, s); K.box(.008, .15, .012, silver, .135, .14, .044, .002, s); }
  K.cyl(.06, .068, .04, M.black, .13, 0, 0, 'x', 32, g); K.torus(.036, .004, silver, .151, 0, 0, 'x', g, 32);
  return g;
}

export function build(M) {
  const K = makeKit(M), {add, box, cyl, torus, tube} = K, glass = M.glass.clone(); glass.color.set(0x1f2a30); glass.opacity = .55;
  const titan = phys({color: 0xc3c4c4, roughness: .3, metalness: .45, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .95}),
    carbon = phys({color: 0x17181a, roughness: .6, metalness: .2, map: grain('#b8b8b8', ['rgba(255,255,255,.5)', 'rgba(0,0,0,.5)'], 2600, 5, {repeat: [4, 4]})}),
    alu = phys({color: 0xcfd1d2, metalness: .95, roughness: .24}),
    led = phys({color: 0xffffff, emissive: 0xeaf4ff, emissiveIntensity: 1.6, roughness: .2}), tail = phys({color: 0x7a0503, emissive: 0xff1b10, emissiveIntensity: 1.1, roughness: .2});
  const zs = [NOSE, TAIL, .86, .2, -.75, -.9, .72,-.84,-.72,-.91,-1.76]; for (let z = TAIL; z < NOSE; z += .018) zs.push(z); for (const c of [ZF, ZR]) for (let i = 0; i <= 40; i++) zs.push(c - .415 * Math.cos(i / 40 * PI));
  const G = loft({section, yb: YB, zs, front: .07, rear: .05, pick: (id, z, y, x) => {
    if (id === 'side' && z > -.72 + (y - .9) * .9 && z < .72 - (y - .9) * 1.3 && y < S(z) + (H(z) - S(z)) * .82) return 'glass';
    if ((id === 'roofo' || id === 'roofc') && z > .17 && z < .84) return 'glass';
    if (['low','up','sh'].includes(id) && z>=-.84 && z<=-.72 && y>.34 && y<.72) return 'intake';
    if (['side','roofo','roofc'].includes(id) && z<-.91 && z> -1.76 && x<.47 && y>S(z)-.015) return 'deck';
    return 'paint';
  }});
  const {sideX, topY, noseZ, tailZ} = G;
  for (const k in G.geo) if (G.geo[k]) {
    if(k==='intake'){recessFlanks(K,G.geo[k],M.dark,carbon,.035);continue;}
    if(k==='deck'){recessRegion(K,G.geo[k],M.dark,carbon,.034);continue;}
    const e = add(G.geo[k], k === 'under' ? M.dark : k === 'glass' ? glass : titan); if (k === 'glass') e.castShadow = false;
  }
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n), L = (a, b, t) => a + (b - a) * t;
  const sheet = (fn, n, m) => { const P = [], U = [], I = []; for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) { P.push(...fn(i / n[0], j / n[1])); U.push(i / n[0], j / n[1]); }
    for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const a = j * (n[0] + 1) + i; I.push(a, a + 1, a + n[0] + 2, a, a + n[0] + 2, a + n[0] + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return add(g, m); };
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});

  // ---- the face: a rounded upright frame, its mesh below a plain panel, the four rings; the light blades; the deep intakes
  const fz = (x, y, o = .012) => noseZ(x, y) + o, frame = [[-.37, .66], [.37, .66], [.41, .61], [.33, .36], [.24, .32], [-.24, .32], [-.33, .36], [-.41, .61]];
  { const s = new THREE.Shape(); s.moveTo(...frame[0]); for (const p of frame.slice(1)) s.lineTo(...p); s.closePath(); const g = new THREE.ShapeGeometry(s), p = g.attributes.position; sheet((u, v) => { const y = L(.32, .66, v), hw = y < .36 ? .26 + (y - .32) * 2 : y < .61 ? .33 + (y - .36) * .32 : .41 - (y - .61) * .8, x = (u * 2 - 1) * hw; return [x, y, fz(x, y, .01)]; }, [30, 14], M.dark);
    tube(frame.flatMap(([x, y], i) => { const [a, b] = frame[(i + 1) % frame.length]; return Array.from({length: 6}, (_, k) => { const px = L(x, a, k / 6), py = L(y, b, k / 6); return [px, py, fz(px, py, .03)]; }); }), .019, titan, {closed: true, bend: .02});
    sheet((u, v) => { const y = L(.485, .645, v), x = (u * 2 - 1) * L(.33, .37, v); return [x, y, fz(x, y, .02)]; }, [20, 4], titan);
    for (let k = -14; k <= 14; k++) box(.0045, .12, .004, M.iron, k * .021, .41, fz(k * .021, .41, .018), .001);
    for (let k = 0; k < 5; k++) box(.56 + k * .025, .0045, .004, M.iron, 0, .355 + k * .026, fz(0, .355 + k * .026, .022), .001);
    for (const x of [-.099, -.033, .033, .099]) torus(.042, .0055, alu, x, .585, fz(x, .585, .034), 'z', K.root, 40); }
  for (const sd of [-1, 1]) {
    const nz = (x, y) => Math.max(noseZ(sd * x, y), NOSE - .3);
    sheet((u, v) => { const x = L(.45, .76, u), y = L(.625, .69, v) + .012 * u; return [sd * x, y, nz(x, y) + .008]; }, [12, 2], M.black);
    for (let k = 0; k < 4; k++) { const x = .50 + k * .072, y = .657 + k * .003; box(.055, .016, .012, led, sd * x, y, nz(x, y) + .016, .005); }
    sheet((u, v) => { const x = L(.5 + .06 * (1 - v), .68, u), y = L(.3, .55, v); return [sd * x, y, nz(x, y) + .008]; }, [8, 8], M.dark);
    // ---- the flank: straight shoulder line, the door shut, mirrors on stalks, the upright intake ahead of the rear wheel, carbon sill
    line(run(ZF + .5, ZR - .65, 60).map(z => [sd * (sideX(z, S(z) - .035) + .002), S(z) - .035, z]), .0035, alu);
    const door=[[.82,.8],[.86,.5],[.76,.3],[-.5,.3],[-.62,.55],[-.6,.86]];
    line(door.flatMap(([z,y],i)=>{if(i===door.length-1)return [[sd*(sideX(z,y)+.003),y,z]];const [b,c]=door[i+1];return run(0,1,16).map(t=>{const zz=L(z,b,t),yy=L(y,c,t);return [sd*(sideX(zz,yy)+.003),yy,zz];});}));
    box(.012, .022, .16, M.dark, sd * (sideX(-.4, .74) + .002), .74, -.4, .006);
    // Side intake is now a cut region of the actual loft, with inward return walls.
    tube([[sd * .86, .9, .66], [sd * .99, .95, .62]], .018, titan); box(.17, .075, .09, titan, sd * 1.04, .965, .6, .03); box(.14, .05, .01, alu, sd * 1.04, .965, .552, .004);
    tube(run(ZF - .43, ZR + .43, 24).map(z => [sd * (W(z) - .045), .21, z]), .052, carbon, {bend: .02});
    for (const [c] of [[ZF], [ZR]]) tube(run(.03, PI - .03, 40).map(t => { const z = c - .415 * Math.cos(t), p = section(z)[0].pts[0]; return [sd * (p[0] + .004), p[1] + .004, z]; }), .012, M.black, {bend: .006});
    // ---- the tail: four slim red blades each side, rising outward
    for (let k = 0; k < 4; k++) { const x = .5 + k * .09, y = .735 + k * .012; box(.075, .02 + k * .004, .02, tail, sd * x, y, tailZ(x, y) - .012, .006); }
    sheet((u, v) => { const x = L(.62, .84, u), y = L(.36, .66, v); return [sd * x, y, Math.min(tailZ(x, y), TAIL + .25) - .008]; }, [8, 10], M.dark);
  }
  box(1.5, .025, .14, carbon, 0, .185, NOSE - .02, .006); box(1.2, .05, .1, carbon, 0, .215, NOSE - .05, .015);
  // the thin full-width red line, the plate, the lamp under the deck, the diffuser with its strakes
  tube(run(-.5, .5, 20).map(x => [x, .775, tailZ(x, .775) - .014]), .007, tail, {bend: .02});
  box(.5, .11, .02, M.alloy, 0, .565, tailZ(0, .565) - .01, .006);
  box(1.5, .2, .2, carbon, 0, .31, TAIL + .07, .05); for (const x of [-.5, -.2, .2, .5]) box(.02, .16, .24, carbon, x, .26, TAIL + .02, .006);
  box(.16, .028, .02, tail, 0, .34, TAIL - .04, .006);
  // ---- the deck: dark beneath, crossed by titanium slats, the small high stop lamp
  for (let k = 0; k < 6; k++) { const z = -.96 - k * .14, hw = .46 - k * .004;
    ventBlade(K,topY,z-.025,hw,.050,.020,titan); }
  box(.22, .016, .02, tail, 0, topY(-1.84, 0) + .03, -1.84, .005);
  // screen surround, wiper, the roof's parting line, bonnet creases
  for (const z of [.17, .84]) line(run(-1, 1, 30).map(u => { const x = u * (z > .5 ? .62 : .5); return [x, topY(z, x) + .004, z]; }), .006, M.black);
  line(run(-1, 1, 30).map(u => { const x = u * .5; return [x, topY(-.6, x) + .004, -.6]; }), .0025);
  line([[.3, topY(.83, .3) + .012, .83], [-.28, topY(.68, -.28) + .016, .68]], .007, M.black);
  for (const sd of [-1, 1]) line(run(2.1, .95, 30).map(z => [sd * L(.36, .56, (2.1 - z) / 1.15), topY(z, sd * L(.36, .56, (2.1 - z) / 1.15)) + .003, z]), .003);

  // ---- the cockpit, left-hand drive: titanium leather seats, the aluminium band across the dash, the screen, the console
  const hide = phys({color: 0x6a6a68, roughness: .65}), weave = phys({color: 0x55565a, roughness: .95, map: grain('#cfcfcf', ['rgba(255,255,255,.4)', 'rgba(40,40,40,.4)'], 5000, 1.4, {repeat: [4, 4]})}), dk = phys({color: 0x1d1e20, roughness: .7});
  box(1.4, .03, 1.6, dk, 0, .24, -.05); box(.2, .2, 1.0, hide, 0, .36, .08, .04); box(.14, .012, .24, glass, 0, .466, .04, .005); for (const z of [.3, .38]) cyl(.022, .022, .03, alu, 0, .47, z, 'y', 20);
  box(1.4, .5, .05, dk, 0, .55, -.72);
  for (const x of [-.37, .37]) { box(.46, .12, .5, hide, x, .34, -.16, .05); box(.24, .02, .42, weave, x, .405, -.14, .006); const b = new THREE.Group(); b.position.set(x, .68, -.5); b.rotation.x = -.3; K.root.add(b); box(.4, .6, .09, hide, 0, 0, 0, .045, b); box(.22, .46, .02, weave, 0, 0, .048, .008, b); for (const s of [-1, 1]) box(.08, .5, .15, hide, s * .2, -.02, .035, .04, b); box(.2, .16, .08, hide, 0, .37, -.02, .035, b); }
  box(1.42, .12, .26, dk, 0, .77, .66, .05); box(1.36, .05, .03, alu, 0, .755, .525, .008); box(1.3, .006, .01, led, 0, .718, .53, .002);
  const screen = canvasTex(512, 256, g => { g.fillStyle = '#07111c'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#6fa8d8'; g.lineWidth = 3; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(60 + k * 40, 220); g.lineTo(230 + k * 8, 60); g.stroke(); } g.fillStyle = '#dfe9f2'; g.font = '300 64px Arial'; g.textAlign = 'center'; g.fillText('0 km/h', 370, 140); });
  add(new THREE.PlaneGeometry(.26, .11).rotateY(PI), new THREE.MeshStandardMaterial({map: screen, emissive: 0xffffff, emissiveMap: screen, emissiveIntensity: .7}), .37, .85, .52);
  const helm = new THREE.Group(); helm.position.set(.37, .76, .42); helm.rotation.x = .32; K.root.add(helm);
  torus(.175, .019, hide, 0, 0, 0, 'z', helm, 72); cyl(.062, .068, .03, dk, 0, 0, .008, 'z', 32, helm); for (const a of [0, PI, -PI / 2]) box(.13, .028, .012, alu, Math.cos(a) * .11, Math.sin(a) * .11, .006, .004, helm).rotation.z = a; for (const x of [-.03, -.01, .01, .03]) torus(.012, .0016, alu, x, 0, -.01, 'z', helm, 20);

  const w = wheel(M, K, alu), wheels = [];
  for (const sd of [-1, 1]) for (const z of [ZF, ZR]) { const c = w.clone(); c.position.set(sd * X, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z > 0, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.37, 1.05, -.3], look: [.37, .85, 3], fov: 76}, name: 'Audi Concept C', sub: '2025 · electric two-seater · from your spec sheet', length: 4.52, height: 1.285, centre: .6, road: true};
}
