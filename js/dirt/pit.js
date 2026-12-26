// Dylan's Off Road Track: the sand-pit monster in the middle of the course. A funnel of sand (the ground itself, in track.js) running down to
// a ringed, toothed mouth, with tentacles that sway above it and close over whatever is swallowed. An original design.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PIT} from './track.js';

export function makePit(scene, ground) {
  const V3 = THREE.Vector3, floor = ground(PIT.x, PIT.z);
  const root = new THREE.Group(); root.position.set(PIT.x, 0, PIT.z); scene.add(root);
  const yAt = r => ground(PIT.x + r, PIT.z);                                   // the funnel is round, so any one radius will do
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hide = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .46, flatShading: false, envMapIntensity: .7});

  // the throat: black, so that what goes down is lost
  { const m = new THREE.Mesh(new THREE.CircleGeometry(PIT.mouth * .75, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: 0x050302})); m.position.y = floor + .15; root.add(m); }
  // a collar of leathery lips round the mouth, in lobes
  { const P = [], C = [], idx = [], c = new THREE.Color(), N = 28, ROWS = 5;
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2, t = j / (ROWS - 1), lobe = 1 + Math.sin(a * 7) * .08, r = (PIT.mouth * .62 + t * (PIT.mouth * 1.25)) * lobe, y = yAt(r) + .5 * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - t * .3) + (j === 0 ? -.3 : 0);
      P.push(Math.cos(a) * r, y, Math.sin(a) * r); c.set(j < 2 ? 0x3a2418 : 0x6b4a32).lerp(c.clone().set(0x8a6a48), rnd() * .35); C.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, d = (j + 1) * N + i, e = (j + 1) * N + (i + 1) % N; idx.push(a, d, b, b, d, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .7, flatShading: true, side: THREE.DoubleSide})); m.castShadow = m.receiveShadow = true; root.add(m); }
  // teeth: two rings of curved cones, leaning in over the throat
  { const list = [], tooth = (r, a, h, rad, lean) => {
      const g = new THREE.ConeGeometry(rad, h, 7, 4, true); const p = g.attributes.position, col = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + h / 2) / h; p.setX(i, p.getX(i) - Math.pow(k, 2) * h * .18); c.set(0xd9d0b4).lerp(c.clone().set(0x6a5a3e), 1 - Math.min(1, k * 3)); if (k > .85) c.set(0xe8e2cc); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.translate(0, h / 2, 0);
      g.rotateZ(lean); g.rotateY(-a); g.translate(Math.cos(a) * r, yAt(r) + .25, Math.sin(a) * r); list.push(g.index ? g.toNonIndexed() : g); };
    for (let i = 0; i < 18; i++) tooth(PIT.mouth * 1.15, i / 18 * Math.PI * 2 + rnd() * .1, 2.1 + rnd() * .9, .36 + rnd() * .1, .5 + rnd() * .15);
    for (let i = 0; i < 12; i++) tooth(PIT.mouth * .8, (i + .5) / 12 * Math.PI * 2, 1.4 + rnd() * .6, .26, .75);
    for (const g of list) g.deleteAttribute('uv');
    const m = new THREE.Mesh(mergeGeometries(list), new THREE.MeshStandardMaterial({vertexColors: true, roughness: .55, flatShading: true, side: THREE.DoubleSide, envMapIntensity: .6})); m.castShadow = true; root.add(m); }

  // tentacles: tapering, ringed arms that rise from the lips and arch over the mouth
  const tent = [];
  { const N = 7, SEG = 48, SIDES = 14; tent.sides = SIDES; tent.seg = SEG;
    for (let n = 0; n < N; n++) {
      const a = n / N * Math.PI * 2 + rnd() * .3, len = 17 + rnd() * 7, out = 1 + rnd() * .5, r0 = PIT.mouth * 1.4;
      const pts = [[0, 0], [.6, 2.2], [1.2 * out, 4.6], [1.6 * out, 7], [.9 * out, len * .93], [-.8, len]].map(([x, y]) => new V3(x, y * (len / 9), 0));
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = [], C = [], idx = [], c = new THREE.Color(), q = new V3(), t = new V3(), nz = new V3(0, 0, 1), bx = new V3();
      for (let i = 0; i <= SEG; i++) {
        const u = i / SEG; curve.getPointAt(u, q); curve.getTangentAt(u, t); bx.crossVectors(t, nz).normalize();
        const r = (.79 * (1 - u) ** .72 + .095) * (1 + .12 * Math.sin(u * 60) * (1 - u));      // ringed
        for (let j = 0; j < SIDES; j++) { const b = j / SIDES * Math.PI * 2, s = Math.cos(b), z = Math.sin(b);
          P.push(q.x + bx.x * s * r, q.y + bx.y * s * r, z * r); c.set(0x4a3626).lerp(c.clone().set(0x9a7e58), (z > .3 ? 0 : .55) * (.4 + u * .6) * (i % 3 ? .6 : 1)); if (u > .93) c.set(0x7a5a46); C.push(c.r, c.g, c.b); }
        if (i < SEG) for (let j = 0; j < SIDES; j++) { const a0 = i * SIDES + j, b0 = i * SIDES + (j + 1) % SIDES; idx.push(a0, a0 + SIDES, b0, b0, a0 + SIDES, b0 + SIDES); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, hide); m.castShadow = true; const grp = new THREE.Group(); grp.add(m);
      grp.position.set(Math.cos(a) * r0, yAt(r0) - .2, Math.sin(a) * r0); grp.rotation.y = -a; root.add(grp); tent.push({grp, mesh:m, original:g.attributes.position.array.slice(), phase: rnd() * 6.3, base: 0});
    }
  }
  // grab: 0 asleep and swaying, 1 closed over the mouth
  function update(dt, t, grab, vehicle, car) {
    const near=vehicle?Math.hypot(vehicle.x-PIT.x,vehicle.z-PIT.z):Infinity;
    const reach=vehicle?Math.max(grab,THREE.MathUtils.smoothstep(PIT.R*1.55-near,0,PIT.R*.55)*.7):0;
    for (let n=0;n<tent.length;n++) {
      const k=tent[n], p=k.mesh.geometry.attributes.position, a=-k.grp.rotation.y;
      k.grp.rotation.set(0,-a,0);
      const dx=vehicle?vehicle.x-PIT.x-k.grp.position.x:0,dz=vehicle?vehicle.z-PIT.z-k.grp.position.z:0;
      const angle=Math.atan2(dz,dx), align=Math.max(0,Math.cos(angle-a)), active=reach*(.2+.8*align);
      const target=vehicle?new V3(vehicle.x,vehicle.y+Math.min(1.4,(car?.collisionHeight||1.5)*.7),vehicle.z):new V3();
      if(vehicle){root.updateMatrixWorld(true);k.grp.worldToLocal(target);}
      const width=Math.max(1.25,(car?.collisionWidth||1.25)+.22),half=Math.max(1.8,(car?.collisionHalf||2)+.18);
      for(let i=0;i<p.count;i++){const x=k.original[i*3],y=k.original[i*3+1],z=k.original[i*3+2],u=Math.floor(i/tent.sides)/tent.seg,w=Math.pow(u,1.35);
        // Slow swells roll from root to tip, with a quicker ripple on top and the tip curling over: never the same twice.
        const s1=t*1.15+k.phase,wave=(3.4*Math.sin(s1-u*5.2)+1.5*Math.sin(t*1.9-u*10.5+k.phase*2.3)+.6*Math.sin(t*3.1-u*19+k.phase))*w,
          curl=(3.1*Math.cos(s1*.83-u*4.6+1.1)+1.4*Math.sin(t*1.6-u*9.2+k.phase*1.7)+.5*Math.cos(t*2.8-u*17))*w,dip=-(1.6*(1+Math.sin(s1*.7-u*3))+.9*Math.sin(t*1.4-u*8+k.phase))*w*u;
        let xx=x+wave, yy=y+dip, zz=z+curl;
        if(active>.01){const q=THREE.MathUtils.smoothstep(u,.22,.70)*active,theta=(u-.62)*Math.PI*3.1+n*.63,ring=Math.max(0,(u-.58)/.42),cx=target.x+Math.cos(theta)*width,cz=target.z+Math.sin(theta)*half,cy=target.y+.45*Math.sin(theta*.8);
          const tx=THREE.MathUtils.lerp(target.x*.65,cx,ring),tz=THREE.MathUtils.lerp(target.z*.65,cz,ring);
          xx=THREE.MathUtils.lerp(xx,tx+(x-.6)*.13,q); yy=THREE.MathUtils.lerp(yy,cy+(y%1)*.15,q); zz=THREE.MathUtils.lerp(zz,tz+z*.5,q);}
        p.setXYZ(i,xx,yy,zz);
      }
      p.needsUpdate=true;k.mesh.geometry.computeVertexNormals();k.mesh.frustumCulled=false;
    }
  }
  return {update, root};
}
