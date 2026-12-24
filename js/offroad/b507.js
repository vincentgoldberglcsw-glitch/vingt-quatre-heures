// BMW 507 (1957) with its hardtop on (preview stage). One lofted skin: long low bonnet between raised wings, the dip at the door,
// the swelling rear haunch and a falling tail; the glass and the side vents are cut from the same surface so they sit flush.
import * as THREE from 'three';
import {frontGrille} from './classic-grille.js';
import {V2, PI, phys, grain, canvasTex, makeKit, tyreParts, curve, pieces, arc2, inPoly, loft, rnd} from './kit.js';

const TR = .342, ZF = 1.36, ZR = -1.12, RA = .378, NOSE = 2.17, TAIL = -2.17;
// BMW Historic Motor Club: 1445 / 1425 mm track; keep 2480 mm wheelbase.
const XF = .7225, XR = .7125;

const W = curve([[-2.17, .6], [-2.07, .69], [-1.85, .765], [-1.5, .81], [-1.12, .825], [-.65, .8], [0, .79], [.6, .8], [1.0, .815], [1.36, .825], [1.75, .8], [2.0, .76], [2.17, .7]]),
  YB = curve([[-2.17, .42], [-1.9, .31], [-1.5, .235], [1.7, .235], [2.0, .27], [2.17, .33]]),
  // wing crest: height and distance out
  YW = curve([[-2.17, .67], [-2.0, .765], [-1.75, .845], [-1.35, .9], [-1.0, .893], [-.62, .848], [-.2, .838], [.2, .868], [.7, .866], [1.36, .872], [1.75, .838], [2.0, .795], [2.17, .732]]),
  XW = curve([[-2.17, .47], [-2.0, .57], [-1.5, .675], [-1.1, .705], [-.6, .73], [0, .73], [.6, .685], [1.36, .665], [1.8, .635], [2.17, .565]]),
  // inner foot of the wing, which is also the window sill
  X6 = curve([[-2.17, .37], [-2.0, .47], [-1.5, .565], [-1.12, .62], [-.85, .68], [0, .68], [.2, .665], [.6, .545], [1.36, .525], [1.8, .49], [2.17, .41]]),
  Y6 = curve([[-2.17, .665], [-2.0, .757], [-1.75, .826], [-1.35, .868], [-1.12, .887], [-.8, .888], [0, .878], [.2, .895], [.6, .84], [1.36, .842], [1.8, .798], [2.17, .72]]),
  // roof edge, crown and centre line; the corners are the screen and rear window
  X7 = pieces([[-2.17, .3], [-1.5, .46], [-1.18, .54]], [[-1.18, .54], [-.88, .548]], [[-.88, .548], [-.5, .575], [-.19, .552]], [[-.19, .552], [.16, .65]], [[.16, .65], [.5, .44], [1.36, .4], [2.17, .26]]),
  Y7 = pieces([[-2.17, .662], [-2.0, .755], [-1.75, .822], [-1.35, .875], [-1.18, .9]], [[-1.18, .9], [-.88, 1.168]], [[-.88, 1.168], [-.5, 1.205], [-.19, 1.18]], [[-.19, 1.18], [.16, .912]], [[.16, .912], [.6, .868], [1.36, .848], [1.8, .792], [2.17, .712]]),
  X8 = pieces([[-2.17, .17], [-1.2, .34]], [[-1.2, .34], [-.88, .36]], [[-.88, .36], [-.19, .38]], [[-.19, .38], [.16, .45]], [[.16, .45], [.5, .25], [2.17, .14]]),
  Y8 = pieces([[-2.17, .667], [-2.0, .758], [-1.75, .828], [-1.35, .89], [-1.2, .915]], [[-1.2, .915], [-.86, 1.222]], [[-.86, 1.222], [-.5, 1.256], [-.19, 1.226]], [[-.19, 1.226], [.19, .93]], [[.19, .93], [.6, .915], [1.36, .88], [1.8, .815], [2.17, .716]]),
  Y9 = pieces([[-2.17, .668], [-2.0, .76], [-1.75, .83], [-1.35, .895], [-1.22, .92]], [[-1.22, .92], [-.84, 1.242]], [[-.84, 1.242], [-.5, 1.272], [-.18, 1.248]], [[-.18, 1.248], [.23, .934]], [[.23, .934], [.6, .925], [1.36, .89], [1.8, .822], [2.17, .72]]);

const arch = z => { for (const c of [ZF, ZR]) { const d = Math.abs(z - c); if (d < RA) return TR + Math.sqrt(RA * RA - d * d) * .99; } return 0; };

// open = the roadster: between the scuttle and the rear deck the top is dropped to the sills, and left out of the skin
function section(z, open) {
  const w = W(z), a = arch(z), bo = Math.max(YB(z), a), yw = Math.max(YW(z), a + .075), yc = Math.max(.55 - Math.max(0, -z - 1.5) * .1, a + .028), xw = Math.min(XW(z), w - .055),
    sill = [w - .065, bo], c = [w, yc], sh = [w - .04, Math.max(yw - .055, yc + .02)], top = [xw, yw],
    p6 = [Math.min(X6(z), xw - .03), Math.min(Y6(z) + Math.max(0, yw - YW(z)), yw + .02)],
    flat = open && z < .19 && z > -1.2,
    p7 = flat ? [p6[0] - .035, p6[1] - .006] : [Math.min(X7(z), p6[0] - .015), Math.max(Y7(z), a + .08)], p8 = flat ? [p6[0] * .6, p6[1] + .004] : [X8(z), Y8(z)], p9 = [0, flat ? p6[1] + .008 : Y9(z)],
    mid = (p, q, dx = 0, dy = 0) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
  return [arc2('low', 9, sill, [w - .004, bo + (yc - bo) * .38], c), arc2('up', 12, c, mid(c, sh, .03), sh), arc2('sh', 9, sh, [w - .052, yw + .006], top),
    arc2('led', 5, top, mid(top, p6, 0, .012), p6), arc2('side', 20, p6, [Math.min(p6[0],Math.max(p7[0],mid(p6,p7,.022,.006)[0])),mid(p6,p7,.022,.006)[1]], p7), arc2('roofo', 8, p7, [p7[0] - (p7[0] - p8[0]) * .28, p8[1] + .004], p8), arc2('roofc', 9, p8, mid(p8, p9, 0, .008), p9)];
}

const WIN = [[.05, .91], [-.17, 1.105], [-.25, 1.14], [-.36, 1.163], [-.6, 1.158], [-.69, 1.11], [-.715, .99], [-.7, .905]];
const WIN2 = [[-.765, .91], [-.765, 1.128], [-.84, 1.138], [-.93, 1.075], [-.99, .985], [-.955, .915]];
// the side vent behind the front wheel
const VENT = [[.945, .622], [.935, .735], [.885, .757], [.5, .747], [.455, .712], [.458, .628], [.5, .603], [.9, .603]];
const SCREEN = x => [.2 - .1 * (x / .62) ** 2, -.15 - .035 * (x / .55) ** 2], REAR = x => [-.915 - .02 * (x / .5) ** 2, -1.17 + .07 * (x / .52) ** 2];

function skin(open) {
  const zs = [NOSE, TAIL, .16, -.19, -.88, -1.18, -1.2, .019, .021, -.899, -.901, .23, -.18, -.84, -1.22];
  for (let z = TAIL; z < NOSE; z += .017) zs.push(z);
  for (const c of [ZF, ZR]) for (let i = 0; i <= 48; i++) zs.push(c - RA * Math.cos(i / 48 * PI));
  return loft({section: z => section(z, open), yb: YB, zs, front: .085, rear: .07, pick: (id, z, y, x) => {
    if (open && (id === 'side' || id === 'roofo' || id === 'roofc') && z < .02 && z > -.9) return 'skip';
    if (!open && id === 'side' && (inPoly(z, y, WIN) || inPoly(z, y, WIN2))) return 'pane';
    if (id === 'roofo' || id === 'roofc') { const s = SCREEN(x), r = REAR(x); if ((z < s[0] && z > s[1]) || (!open && z < r[0] && z > r[1])) return 'glass'; }
    if ((id === 'low' || id === 'up' || id === 'sh') && inPoly(z, y, VENT)) return 'vent';
    return 'paint';
  }});
}

// The 507's long flank intake has a genuine recessed well, not a black patch
// on the painted skin. Preserve the loft boundary and move only the intake floor.
function flankVent(K,g,well,edge,depth=.026){
  const p=g.attributes.position, ix=g.index, edges=new Map(), wall=[];
  const get=i=>[p.getX(i),p.getY(i),p.getZ(i)], key=v=>v.map(x=>Math.round(x*100000)).join(',');
  const inset=v=>[v[0]-Math.sign(v[0])*depth,v[1],v[2]];
  for(let i=0,n=ix?ix.count:p.count;i<n;i+=3){
    const t=[0,1,2].map(j=>get(ix?ix.getX(i+j):i+j));
    for(let j=0;j<3;j++){const a=t[j],b=t[(j+1)%3],ka=key(a),kb=key(b);if(ka===kb)continue;
      const k=ka<kb?ka+'|'+kb:kb+'|'+ka,e=edges.get(k);if(e)e.n++;else edges.set(k,{a,b,n:1});}
  }
  for(const {a,b,n} of edges.values())if(n===1){const c=inset(b),d=inset(a);wall.push(...a,...b,...c,...a,...c,...d);}
  for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)-Math.sign(p.getX(i))*depth);
  p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();
  K.add(g,well);
  if(wall.length){const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.Float32BufferAttribute(wall,3));w.computeVertexNormals();K.add(w,edge);}
}

// BMW Classic gives 4380 mm overall length. The constructed bumper-to-bumper
// envelope was 4633 mm. Shorten only the nose and tail beyond the wheel arches,
// retaining the wheel centers, arch circles, cockpit and central body stations.
function fitOverhangs(root){
  const frontStart=ZF+RA, rearStart=ZR-RA;
  root.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(root,true),frontEnd=bounds.max.z,rearEnd=bounds.min.z;
  // Retain the previous 1900 mm combined overhang allocation; the near-side photo foreshortens the bumper endpoints.
  const fs=(ZF+.838-frontStart)/(frontEnd-frontStart);
  const rs=(rearStart-(ZR-1.062))/(rearStart-rearEnd);
  const map=z=>z>frontStart?frontStart+(z-frontStart)*fs:z<rearStart?rearStart+(z-rearStart)*rs:z;
  root.updateMatrixWorld(true);
  const v=new THREE.Vector3(),inverse=new THREE.Matrix4();
  root.traverse(o=>{
    if(!o.isMesh)return;const src=o.geometry, p=src.attributes.position;if(!p)return;
    let affected=false;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.z>frontStart||v.z<rearStart){affected=true;break;}}
    if(!affected)return;
    const g=src.clone(),q=g.attributes.position,n=g.attributes.normal;inverse.copy(o.matrixWorld).invert();
    const toWorld=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),toLocal=new THREE.Matrix3().getNormalMatrix(inverse),nv=new THREE.Vector3();
    for(let i=0;i<q.count;i++){
      v.fromBufferAttribute(q,i).applyMatrix4(o.matrixWorld);const factor=v.z>frontStart?fs:v.z<rearStart?rs:1;
      v.z=map(v.z);v.applyMatrix4(inverse);q.setXYZ(i,v.x,v.y,v.z);
      if(n&&factor!==1){nv.fromBufferAttribute(n,i).applyMatrix3(toWorld);nv.z/=factor;nv.applyMatrix3(toLocal).normalize();n.setXYZ(i,nv.x,nv.y,nv.z);}
    }
    q.needsUpdate=true;if(n)n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();o.geometry=g;
  });
}

// Roadster-only contour correction from the wheel-registered MotorTrend side photo.
// The reference is near-side, not a factory orthographic drawing. Keep the
// wheel openings, lower chassis, track and wheelbase unchanged.
const roadsterDrop=curve([[-2.20,.09],[-2.0,.09],[-1.8,.058],[-1.6,.055],[-1.4,.051],[-1.2,.056],[-1.0,.061],[-.8,.050],[-.6,.044],[-.4,.070],[-.2,.068],[0,.067],[.2,.060],[.4,.043],[.6,.044],[.8,.043],[1.0,.032],[1.2,.037],[1.4,.032],[1.6,.038],[1.8,.054],[2.0,.072],[2.20,.072]]);
function fitRoadsterProfile(root){
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const map=(x,y,z)=>{
    const isScreen=z>-.245&&z<.28&&y>.91;
    const screenBlend=isScreen?smooth((y-.91)/.22):0;
    const zShift=screenBlend**1.65*(.038+.087*(1-smooth(Math.abs(x)/.57)));
    // Preserve the rolled wheel opening at its actual rim; corrections rise
    // smoothly above it to the outer wing/deck, rather than shrinking tyres.
    let base=.36;
    const ay=arch(z);if(ay>0)base+=Math.max(0,ay+.008-base)*smooth((Math.abs(x)-.48)/.16);
    const weight=smooth((y-base)/Math.max(.095,.90-base));
    const drop=roadsterDrop(z)*weight*(1-.33*screenBlend);
    // End taper fits the photographed coachwork while preserving bumper tips and axle positions.
    const endWeight=smooth((y-.43)/.18);
    const endShift=(z>0?-0.09*smooth((z-1.76)/.36):0.14*smooth((-z-1.76)/.36))*endWeight;
    const screenShift=isScreen?-0.027*smooth((y-.91)/.085)*(1-smooth((y-1.055)/.13)):0;
    const edgeShift=0.012*smooth((y-.97)/.12)*smooth((-.05-z)/.10)*smooth((z+.245)/.06); return [x,y-drop,z+zShift+endShift+screenShift+edgeShift];
  };
  root.updateMatrixWorld(true);
  const p=new THREE.Vector3(),nv=new THREE.Vector3(),inverse=new THREE.Matrix4(),j=new THREE.Matrix3();
  root.traverse(o=>{
    if(!o.isMesh)return;const src=o.geometry,a=src.attributes.position;if(!a)return;
    let affected=false;for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(p.y>.36){affected=true;break;}}
    if(!affected)return;
    const g=src.clone(),q=g.attributes.position,n=g.attributes.normal;inverse.copy(o.matrixWorld).invert();
    const toWorld=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),toLocal=new THREE.Matrix3().getNormalMatrix(inverse),eps=.0001;
    for(let i=0;i<q.count;i++){
      p.fromBufferAttribute(q,i).applyMatrix4(o.matrixWorld);const {x,y,z}=p,f=map(x,y,z);
      if(n&&y>.36){const a=map(x+eps,y,z),b=map(x,y+eps,z),c=map(x,y,z+eps);
        j.set((a[0]-f[0])/eps,(b[0]-f[0])/eps,(c[0]-f[0])/eps,(a[1]-f[1])/eps,(b[1]-f[1])/eps,(c[1]-f[1])/eps,(a[2]-f[2])/eps,(b[2]-f[2])/eps,(c[2]-f[2])/eps);
        if(Math.abs(j.determinant())>.01){j.invert().transpose();nv.fromBufferAttribute(n,i).applyMatrix3(toWorld).applyMatrix3(j).applyMatrix3(toLocal).normalize();n.setXYZ(i,nv.x,nv.y,nv.z);}}
      p.set(...f).applyMatrix4(inverse);q.setXYZ(i,p.x,p.y,p.z);
    }
    q.needsUpdate=true;if(n)n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();o.geometry=g;
  });
}

let RT = null;
function roundel() {
  if (RT) return RT;
  const t = canvasTex(256, 256, g => { g.fillStyle = '#101214'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill();
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#f2f3ee' : '#1c6fb5'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 82, i * PI / 2 - PI, i * PI / 2 - PI / 2); g.fill(); }
    g.fillStyle = '#eef0ea'; g.font = '700 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['B', -.72], ['M', 0], ['W', .72]].forEach(([ch, a]) => { g.save(); g.translate(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); g.rotate(a); g.fillText(ch, 0, 0); g.restore(); }); });
  return RT = new THREE.MeshStandardMaterial({map: t, roughness: .25, metalness: .25});
}

// disc wheel with four long curved slots, bright rim ring and the broad domed cap, on a narrow 6.00-16 with a zig-zag tread
function wheel(M, K, disc) {
  const g = new THREE.Group();
  const T = tyreParts([[-.062, .218], [-.082, .238], [-.098, .275], [-.092, .308], [-.075, .329], [-.045, .3365], [0, .3385], [.045, .3365], [.075, .329], [.092, .308], [.098, .275], [.082, .238], [.062, .218]]);
  K.add(T.carcass, M.rubber, 0, 0, 0, g);
  const ribs = [], N = 76, d = PI * 2 / N;
  for (let i = 0; i < N; i++) { const a = i * d; for (const [s0, s1, k] of [[.32, .385, .5], [.4, .455, -.5], [.47, .53, .5], [.545, .6, -.5], [.615, .68, .5]]) ribs.push(T.block([[a, s0], [a + d * .8, s0], [a + d * (.8 + k), s1], [a + d * k, s1]], .0045, {nu: 2, nv: 1, ch: .08})); }
  K.add(T.merge(ribs), M.rubber, 0, 0, 0, g);
  const lathe = (pts, m) => K.add(new THREE.LatheGeometry(pts.map(p => V2(p[0], p[1])), 96).rotateZ(-PI / 2), m, 0, 0, 0, g);
  lathe([[.222, -.062], [.214, .052], [.228, .068], [.229, .077], [.218, .079], [.208, .068], [.2, .05], [.19, .056]], disc);
  // Four open rounded arc slots in a pressed disc, instead of concentric black rings.
  lathe([[.19,.056],[.178,.067],[.174,.071]],disc);
  lathe([[.136,.077],[.12,.07]],disc);
  const slotFace=[],slotWall=[],n=96;
  const pt=(r,x,a)=>[x,r*Math.cos(a),r*Math.sin(a)];
  const tri=(arr,a,b,c,d)=>arr.push(...a,...b,...c,...a,...c,...d);
  const radii=a=>{const q=((a+PI/4)%(PI/2)+PI/2)%(PI/2)-PI/4;const u=Math.abs(q)/.43;return u<1?.5*.038*Math.sqrt(Math.max(0,1-u*u)):0;};
  const depth=r=>.077-(r-.136)*(.006/.038);
  for(let i=0;i<n;i++){const a=i*2*PI/n,b=(i+1)*2*PI/n,ha=radii(a),hb=radii(b),lo=.155;
    for(const [r0,r1,s0,s1] of [[.136,lo-ha,.136,lo-hb],[lo+ha,.174,lo+hb,.174]]){
      tri(slotFace,pt(r0,depth(r0),a),pt(r1,depth(r1),a),pt(s1,depth(s1),b),pt(s0,depth(s0),b));
    }
    if(ha>0||hb>0)for(const sign of [-1,1]){const p=lo+sign*ha,q=lo+sign*hb;tri(slotWall,pt(p,depth(p),a),pt(q,depth(q),b),pt(q,.061,b),pt(p,.061,a));}
  }
  for(const [p,m] of [[slotFace,disc],[slotWall,M.iron]]){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.computeVertexNormals();K.add(geo,m,0,0,0,g);}
  K.add(new THREE.CircleGeometry(.174,64),M.dark,.045,0,0,g).rotation.y=PI/2;
  lathe([[.216, .069], [.208, .083], [.196, .083], [.188, .068], [.188, .056]], M.chrome);
  lathe([[.122, .069], [.115, .082], [.106, .086], [.098, .083], [.088, .092], [.068, .106], [.045, .115], [.02, .119], [.001, .12]], M.chrome);
  K.add(new THREE.CircleGeometry(.035, 36), roundel(), .1213, 0, 0, g).rotation.y = PI / 2;
  // Correct the overly projecting cap, not the tread, rim or track.
  g.updateMatrixWorld(true);
  const q=new THREE.Vector3(), inv=new THREE.Matrix4();
  for(const o of g.children.slice(-2)){if(!o.isMesh)continue;const p=o.geometry.attributes.position;let needs=false;
    for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(q.x>.086){needs=true;break;}}
    if(!needs)continue;const geo=o.geometry.clone(),a=geo.attributes.position,n=geo.attributes.normal;inv.copy(o.matrixWorld).invert();
    const toWorld=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),toLocal=new THREE.Matrix3().getNormalMatrix(inv),nv=new THREE.Vector3(),factor=.0155/.0353;
    for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(q.x>.086){q.x=.086+(q.x-.086)*factor;if(n){nv.fromBufferAttribute(n,i).applyMatrix3(toWorld);nv.x/=factor;nv.applyMatrix3(toLocal).normalize();n.setXYZ(i,nv.x,nv.y,nv.z);}}q.applyMatrix4(inv);a.setXYZ(i,q.x,q.y,q.z);}
    a.needsUpdate=true;if(n)n.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();o.geometry=geo;
  }
  return g;
}

// paint, and the body that colour was photographed on: [hex, metalness, roughness, roadster?, body-colour wheels?]
const COL = {navy: [0x172d66, .45, .25, true], turquoise: [0x0cb09a, .08, .24, true, true], silver: [0xd2e2ea, .42, .3, false], white: [0xeeebdf, .03, .24, false], red: [0xb3140f, .05, .22, true]};

export function build(M, {paint = 'navy'} = {}) {
  const K = makeKit(M), {add, box, cyl, torus, tube, label} = K;
  if (!COL[paint]) paint = 'navy';
  const [hex, metal, rough, open, painted] = COL[paint], body = phys({color: hex, metalness: metal * .82, roughness: Math.max(.44,rough + .20), clearcoat: .22, clearcoatRoughness: .36, envMapIntensity: .82});
  // Age the original paint gently: broad uneven oxidation, not rust or dirt.
  // Object-space variation keeps the finish independent of the loft's UV layout.
  body.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 v507Paint;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n v507Paint = position;');
    shader.fragmentShader = 'varying vec3 v507Paint;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n float patina507 = 0.5 + 0.5*sin(v507Paint.z*17.0+sin(v507Paint.x*13.0)*1.3+sin(v507Paint.y*19.0))*sin(v507Paint.x*23.0+v507Paint.y*11.0);\n diffuseColor.rgb *= mix(0.92,1.0,patina507);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + (1.0-patina507)*0.095,0.0,1.0);');
  };
  body.customProgramCacheKey = () => 'b507-aged-factory-paint-v1';
  const glass = M.glass, S = skin(open), shut = open ? skin(false) : S, {sideX, topY, noseZ, tailZ} = S, chr = M.chrome;
  glass.color.set(0x66797c); glass.opacity = .30; glass.metalness=0; glass.roughness=.045; glass.clearcoatRoughness=.035;
  add(S.geo.paint, body); flankVent(K,S.geo.vent,M.dark,M.iron); add(S.geo.under, M.dark);
  if (!open) for (const g of [S.geo.glass, S.geo.pane]) add(g, glass).castShadow = false;
  else {   // the windscreen alone, taken from the closed shape
    const p = shut.geo.glass.attributes.position.array, P = []; for (let i = 0; i < p.length; i += 9) if (p[i + 2] > -.4) for (let k = 0; k < 9; k++) P.push(p[i + k]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); add(g, glass).castShadow = false; }
  const line = (pts, r = .0028, m = M.dark) => tube(pts, r, m, {bend: .012, cap: false});
  const onSide = (sd, zy, o = .002) => zy.map(([z, y]) => [sd * (sideX(z, y) + o), y, z]);
  const onTop = (xz, o = .002) => xz.map(([x, z]) => [x, topY(z, x) + o, z]);
  const run = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + (b - a) * i / n);
  const round = (P, k = 10) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return Array.from({length: k}, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); });
  const badge = (r, p, rx, ry = 0) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.set(rx, ry, 0, 'YXZ'); K.root.add(g); add(new THREE.CircleGeometry(r, 40), roundel(), 0, 0, .003, g); torus(r + .001, r * .09, chr, 0, 0, .002, 'z', g); };
  const hide = phys({color: 0x8e130f, roughness: .55, clearcoat: .3, map: grain('#dcd6d2', ['rgba(255,255,255,.22)', 'rgba(90,60,55,.2)'], 5000, 1.8, {repeat: [3, 3]})}), ivory = phys({color: 0xe9dfc4, roughness: .28, clearcoat: .8});
  hide.bumpMap=hide.map;hide.bumpScale=.0012;hide.sheen=.18;hide.sheenRoughness=.72;
  const pod = (R, x, y, z, m, seg = 40) => { const g = new THREE.LatheGeometry([[R * .8, -.11], [R, -.06], [R * 1.04, 0], [R * .96, .012]].map(p => V2(...p)), seg).rotateX(PI / 2); add(g, m, x, y, z); };

  for (const sd of [-1, 1]) {
    // screen pillar
    tube(run(.16, -.19, 16).map(z => [sd * (X7(z) + .006), Y7(z) + .006, z]), .0125, chr, {bend: .01});
    if (!open) {   // hardtop: two side windows, drip rail and the seam where it meets the body
      for (const w of [WIN, WIN2]) tube(onSide(sd, round(w), .003), .0085, chr, {closed: true, bend: .006});
      tube(run(-.19, -.88, 24).map(z => [sd * (X7(z) + .004), Y7(z) + .001, z]), .0055, chr, {bend: .01});
      tube(run(.14, -1.18, 44).map(z => [sd * (X6(z) + .004), Y6(z) + .004, z]), .0055, chr, {bend: .01});
    } else {   // open: leather roll round the cockpit, trimmed inner doors
      tube(run(.02, -.9, 30).map(z => { const p = section(z, true).find(r => r.id === 'side').pts[0]; return [sd * (p[0] - .012), p[1] + .004, z]; }), .02, hide, {bend: .02});
      box(.025, .47, .72, hide, sd * .64, .615, -.32, .012);
    }
    // arch lips: the body edge rolled over
    for (const c of [ZF, ZR]) tube(run(.02, PI - .02, 48).map(t => { const z = c - RA * Math.cos(t), s = section(z)[0].pts[0]; return [sd * (s[0] + .004), s[1] + .004, z]; }), .0085, body, {bend: .006});
    tube(run(ZF - .44, ZR + .44, 20).map(z => [sd * (W(z) - .09), .222, z]), .026, M.black, {bend: .02});
    // the long side vent: bright surround, raked fins, a bar, and the roundel at its rear end
    tube(onSide(sd, round(VENT, 8), .004), .01, chr, {closed: true, bend: .012});
    for (let z = .575; z < .915; z += .046) line(onSide(sd, run(0, 1, 6).map(t => [z + t * .028, .612 + t * .132]), -.008), .0085, chr);
    line(onSide(sd, run(.93, .56, 16).map(z => [z, .673]), .004), .0065, chr);
    badge(.05, [sd * (sideX(.525, .675) + .014), .675, .525], 0, sd * PI / 2);
    // door: shut line, long handle up by the sill, lock
    line(onSide(sd, [[.37, .85], [.395, .72], [.4, .55], [.39, .39], [.35, .325], [.22, .315], [-.45, .315], [-.58, .325], [-.64, .38], [-.69, .5], [-.72, .65], [-.74, .8], [-.745, .868]]));
    { const y = .815, z = -.6, x = sideX(z, y); for (const dz of [-.05, .05]) cyl(.009, .012, .022, chr, sd * (x + .007), y, z + dz, 'x', 14); tube([[sd * (x + .021), y, z + .085], [sd * (x + .025), y, z - .06]], .011, chr); cyl(.01, .01, .008, chr, sd * (sideX(z - .02, .76) + .002), .76, z - .02, 'x', 16); }
    // bonnet shut lines
    line(onTop(run(2.02, .27, 40).map(z => [sd * (X6(z) - .045), z])), .003);
    // round mirrors out on the wings
    { const z = .55, x = XW(z) - .015, y = topY(z, x); tube([[sd * x, y - .005, z], [sd * (x + .012), y + .07, z - .012]], .008, chr); const g = new THREE.Group(); g.position.set(sd * (x + .014), y + .1, z - .015); K.root.add(g); add(new THREE.SphereGeometry(.047, 28, 16, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1.15, .92, 1.1), chr, 0, 0, 0, g); add(new THREE.CircleGeometry(.045, 32).scale(1.15, .92, 1), chr, 0, 0, -.001, g); }
    // headlamps standing proud in their pods at the wing fronts
    { const x = sd * .565, y = .648, z = noseZ(x, y) + .016; pod(.118, x, y, z - .014, body); torus(.112, .0075, chr, x, y, z, 'z', undefined, 64); K.lamp(.102, x, y, z - .004, {rings: 2});
      for (let k = -3; k <= 3; k++) box(.0022, .19 * Math.cos(k * .36), .003, M.alloy, x + k * .026, y, z + .018 * Math.cos(k * .4) - .001, .001); }
    // small white lamps beneath, beside the grille
    { const x = sd * .56, y = .478, z = noseZ(x, y); cyl(.04, .04, .06, chr, x, y, z - .006, 'z', 32); add(new THREE.SphereGeometry(.035, 24, 10, 0, PI * 2, 0, PI / 2).rotateX(PI / 2).scale(1, 1, .75), ivory, x, y, z + .022); }
    // overriders on the front bumper, with their irons
    { const y = .371, x = sd * .3, z = noseZ(x, y) + .084; box(.046, .105, .044, chr, x, y + .021, z, .02); box(.013, .068, .009, M.black, x, y + .018, z + .022, .004); tube([[x, y, z - .04], [sd * .3, y - .03, 1.92]], .016, M.iron); }
    // wide oval tail lamps: red inboard, amber outboard
    { const x = sd * .43, y = .605, z = tailZ(x, y); box(.178, .078, .05, chr, x, y, z - .004, .037); box(.078, .052, .024, M.red, x - sd * .038, y, z - .027, .012); box(.07, .052, .024, M.amber, x + sd * .042, y, z - .027, .012); }
    // twin tail pipes, together on the left
    { const x = sd < 0 ? .12 : .23; cyl(.027, .027, .22, chr, x, .285, -2.09, 'z'); tube([[x, .285, -2.0], [x, .33, -1.8]], .024, M.iron); add(new THREE.CircleGeometry(.022, 24), M.dark, x, .285, -2.202).rotation.y = PI; }
    // wipers
    line([[sd * .2 + .1, topY(.2, .22) + .018, .19], [sd * .2 - .2, shut.topY(.09, .26) + .022, .092]], .006, chr);
    cyl(.012, .012, .03, chr, sd * .2 + .12, topY(.215, .24) + .006, .215, 'y', 12);
  }
  // windscreen surround (and the rear window's, under the hardtop)
  for (const [fn, hw, k, r] of [[SCREEN, .63, 0, .0115], [SCREEN, .545, 1, .013], ...(open ? [] : [[REAR, .52, 0, .0085], [REAR, .52, 1, .0085]])]) tube(run(-1, 1, 36).map(u => { const x = u * hw, z = fn(x)[k]; return [x, shut.topY(z, x) + .003, z]; }), r, chr, {bend: .01});
  if (!open) for (const sd of [-1, 1]) tube(run(0, 1, 14).map(t => { const x = sd * .52, a = REAR(x), z = a[0] + (a[1] - a[0]) * t; return [x, topY(z, x) + .003, z]; }), .0085, chr, {bend: .01});
  if (open) { // rear-view mirror on its stalk, and the folded hood lying on the deck
    const y = shut.topY(-.15, 0); tube([[0, y, -.155], [0, y - .06, -.165]], .006, chr); box(.15, .052, .025, chr, 0, y - .08, -.17, .018);
    const cloth = phys({color: 0x14161b, roughness: .92});
    tube([[-.6, .9, -.93], [-.45, .925, -1.0], [.45, .925, -1.0], [.6, .9, -.93]], .05, cloth, {bend: .12}); box(1.06, .05, .2, cloth, 0, .915, -1.07, .025);
  }
  // bonnet: the raised centre and its little bright air slot
  for (const sd of [-1, 1]) line(onTop(run(2.06, .3, 40).map(z => [sd * (.07 + (2.06 - z) * .09), z]), .001), .0045, body);
  line(onTop(run(2.05, 1.36, 20).map(z => [0, z]), .002), .0045, chr);
  for (const x of [-.026, 0, .026]) line(onTop(run(1.34, 1.14, 8).map(z => [x, z]), .006), .0075, chr);
  // the two grille openings, wide and low with rounded ends, laid onto the curve of the nose
  const kid = sd => [[.028, .388], [.05, .368], [.2, .36], [.35, .368], [.44, .398], [.478, .45], [.462, .502], [.39, .532], [.24, .545], [.07, .54], [.034, .522]].map(([x, y]) => [sd * x, y]);
  const onNose = (x, y, o) => [x, y, noseZ(x, y) + o];
  frontGrille(K,S.geo.cap,body,M.dark,M.iron,NOSE,[-1,1].map(kid),.036);
  for (const sd of [-1, 1]) {
    const P = kid(sd), cuts = (v, i) => { const xs = []; for (let n = 0; n < P.length; n++) { const a = P[n].map(Math.abs), b = P[(n + 1) % P.length].map(Math.abs), j = 1 - i; if ((a[i] - v) * (b[i] - v) < 0) xs.push(a[j] + (b[j] - a[j]) * (v - a[i]) / (b[i] - a[i])); } return xs.length > 1 ? [Math.min(...xs), Math.max(...xs)] : null; };
    tube(P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return run(0, .875, 7).map(t => onNose(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, .013)); }), .0135, chr, {closed: true, bend: .008});
    for (let y = .382; y < .535; y += .019) { const c = cuts(y, 1); if (c) tube(run(c[0] + .006, c[1] - .008, 12).map(x => onNose(sd * x, y, -.012)), .0036, chr, {bend: .005}); }
    for (let x = .095; x < .45; x += .062) { const c = cuts(x, 0); if (c) tube(run(c[0] + .006, c[1] - .006, 8).map(y => onNose(sd * x, y, -.010)), .0028, chr, {bend: .005}); }
  }
  badge(.046, onNose(0, .612, .008), -.2);
  // front bumper: one bright blade right across and round the corners
  { const y = .368, half = sd => [[sd * (W(1.84) - .006), y + .012, 1.84], [sd * (W(2.03) + .008), y + .006, 2.04], [sd * .64, y, noseZ(.64, y) + .045], [sd * .45, y, noseZ(.45, y) + .068], [sd * .2, y, noseZ(.2, y) + .075]];
    tube([...half(-1), [0, y, noseZ(0, y) + .078], ...half(1).reverse()], .022, chr, {bend: .12}); }
  // rear bumper, likewise in one piece
  { const y = .395, half = sd => [[sd * (sideX(-1.76, y) + .012), y, -1.76], [sd * (sideX(-1.98, y) + .024), y, -1.98], [sd * .62, y, tailZ(.55, y) - .04], [sd * .38, y, tailZ(.38, y) - .062]];
    tube([...half(-1), [0, y, tailZ(0, y) - .068], ...half(1).reverse()], .021, chr, {bend: .13}); for (const x of [-.38, .38]) tube([[x, y, tailZ(x, y) - .05], [x, y - .02, -2.0]], .014, M.iron); }
  // boot: lid line, roundel, handle bar, lamp strip, filler flap
  line(onTop([[-.4, -1.31], [.4, -1.31]], .002)); for (const sd of [-1, 1]) line(onTop(run(-1.31, -1.99, 24).map(z => [sd * (.4 - Math.max(0, -z - 1.75) * .25), z])));
  line(onTop(run(-1, 1, 20).map(u => [u * .34, -1.99])));
  badge(.04, [0, topY(-1.92, 0) + .006, -1.92], -PI / 2 - .4, PI);
  { const z = tailZ(0, .7) - .01; box(.27, .028, .03, chr, 0, .705, z, .012); box(.09, .016, .04, chr, 0, .683, z - .004, .008); box(.2, .022, .028, chr, 0, .55, tailZ(0, .55) - .006, .01); }
  line(onSide(1, round([[-1.5, .77], [-1.62, .77], [-1.62, .66], [-1.5, .66]], 6), .002), .003);
  const plate = t => (g, w, h) => { g.fillStyle = '#101112'; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.strokeStyle = '#e8e8e2'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#eceae2'; g.font = '700 78px "Arial Narrow",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4, w * .86); };
  { const z = tailZ(0, .36) - .03; box(.4, .095, .012, M.black, 0, .365, z + .008, .004); label(.38, .082, plate('M · VQ 507'), 0, .365, z, {ry: PI}); }
  { const z = noseZ(0, .235) + .03; box(.4, .09, .012, M.black, 0, .245, z, .004); label(.38, .082, plate('M · VQ 507'), 0, .245, z + .008); }
  box(1.0, .09, .06, M.dark, 0, .27, NOSE - .09, .02);
  // cabin: red leather, a painted dash with two dials and the ivory wheel with its horn ring
  box(1.28, .04, .9, M.trim, 0, .36, -.23); box(1.02, .04, .3, M.trim, 0, .36, -.8); box(1.02, .5, .05, hide, 0, .61, -.93);
  box(1.28, .12, .2, body, 0, .79, .07, .05); box(1.26, .06, .06, hide, 0, .855, -.01, .028);
  for (const [x, r] of [[.38, .062], [.22, .045]]) { add(new THREE.CircleGeometry(r, 32), M.dark, x, .79, -.033).rotation.y = PI; torus(r + .002, .005, chr, x, .79, -.034); line([[x, .79, -.037], [x - r * .55, .79 + r * .5, -.037]], .003, ivory); }
  const helm = new THREE.Group(); { const w = helm; w.position.set(.34, .83, -.17); w.rotation.x = .38; K.root.add(w); torus(.19, .0125, ivory, 0, 0, 0, 'z', w, 72); torus(.12, .006, chr, 0, 0, -.018, 'z', w, 64); for (const a of [-.15, PI + .15]) tube([[0, 0, .01], [Math.cos(a) * .187, Math.sin(a) * .187, 0]], .012, ivory, {par: w}); cyl(.042, .048, .04, ivory, 0, 0, -.01, 'z', 32, w); add(new THREE.CircleGeometry(.021, 28), roundel(), 0, 0, -.032, w).rotation.y = PI; tube([[0, 0, .02], [0, 0, .24]], .019, M.black, {par: w}); }
  box(.17, .15, .8, hide, 0, .45, -.4, .05); cyl(.009, .009, .15, chr, 0, .59, -.22); add(new THREE.SphereGeometry(.024, 18, 12), ivory, 0, .675, -.22);
  for (const x of [-.34, .34]) { box(.45, .13, .46, hide, x, .46, -.5, .06); const b = new THREE.Group(); b.position.set(x, .72, -.76); b.rotation.x = -.2; K.root.add(b); box(.44, .44, .1, hide, 0, 0, 0, .05, b); for (let k = -3; k <= 3; k++) tube([[k * .047, -.18, .052], [k * .047, .17, .052]], .011, hide, {par: b}); }
  // under the car: tank, silencer, gearbox and the front axle
  box(.8, .18, .36, M.iron, 0, .4, -1.72, .07); cyl(.07, .07, .7, M.iron, -.3, .25, -.3, 'z'); box(.3, .16, .5, M.iron, 0, .3, .5, .06); cyl(.025, .025, 1.3, M.iron, 0, .31, ZF, 'x');
  fitOverhangs(K.root);
  if(open) fitRoadsterProfile(K.root);
  const w = wheel(M, K, painted ? body : phys({color: 0xd5d8d6, metalness: .9, roughness: .18, clearcoat: .6}));
  const wheels = [];
  for (const sd of [-1, 1]) for (const [z, x] of [[ZF, XF], [ZR, XR]]) { const c = w.clone(); c.position.set(sd * x, TR, z); if (sd < 0) c.rotation.y = PI; c.rotateX(rnd() * 6); K.root.add(c); wheels.push({node: c, of: w, front: z === ZF, r: TR}); }
  return {root: K.root, wheels, steer: helm, cockpit: {eye: [.34, 1.13, -.55], look: [.34,.88,2.2], fov: 70}, name: 'BMW 507', sub: '1957 ' + (open ? 'roadster' : 'with its hardtop') + ' · from your photos · ' + paint, length: 4.5, height: 1.3, centre: .55, road: true};
}
