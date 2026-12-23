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
  { const N = 7, SEG = 30, SIDES = 9;
    for (let n = 0; n < N; n++) {
      const a = n / N * Math.PI * 2 + rnd() * .3, len = 17 + rnd() * 7, out = 1 + rnd() * .5, r0 = PIT.mouth * 1.4;
      const pts = [[0, 0], [.6, 2.2], [1.2 * out, 4.6], [1.6 * out, 7], [.9 * out, len * .93], [-.8, len]].map(([x, y]) => new V3(x, y * (len / 9), 0));
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = [], C = [], idx = [], c = new THREE.Color(), q = new V3(), t = new V3(), nz = new V3(0, 0, 1), bx = new V3();
      for (let i = 0; i <= SEG; i++) {
        const u = i / SEG; curve.getPointAt(u, q); curve.getTangentAt(u, t); bx.crossVectors(t, nz).normalize();
        const r = (.46 * (1 - u) ** .8 + .06) * (1 + .12 * Math.sin(u * 60) * (1 - u));      // ringed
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
  function update(dt, t, grab) {
    for (const k of tent) { const sway = Math.sin(t * .9 + k.phase) * .08 + Math.sin(t * 2.3 + k.phase * 2) * .025, lean = -.12 + grab * 1.0; k.grp.rotation.z = lean + sway * (1 + grab * 4); k.grp.rotation.x = Math.sin(t * .7 + k.phase * 3) * .06 * (1 - grab); const p=k.mesh.geometry.attributes.position; for(let i=0;i<p.count;i++){const x=k.original[i*3],y=k.original[i*3+1],z=k.original[i*3+2],u=Math.floor(i/9)/30,w=u*u; p.setXYZ(i,x+w*(.65*Math.sin(t*1.8-u*5+k.phase)-grab*2.8*u),y-w*grab*1.2,z+w*(.9*Math.sin(t*1.45-u*4+k.phase)+grab*.7*Math.sin(u*5+k.phase)));}p.needsUpdate=true;k.mesh.geometry.computeVertexNormals();k.mesh.frustumCulled=false; }
  }
  return {update, root};
}
