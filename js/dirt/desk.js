// Dylan's Off Road Track: the entry tent beside the start straight. Dylan, eight years old and fair-haired, sits at a trestle desk and
// asks which vehicle you want. He is built like the crowd (faceted, jointed, sculpted head from people.js), sized for a child of about 1.3 m.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {head, limbGeo, trunkGeo, join} from '../people.js';
import {HALF, TENT_K} from './track.js';

export function makeDesk(scene, T, ground) {
  const V3 = THREE.Vector3, s0 = T.S[((TENT_K % T.N) + T.N) % T.N];
  const off = HALF + 8, cx = s0.x + s0.tz * off, cz = s0.z - s0.tx * off;           // to the left of the straight
  const ry = Math.atan2(-s0.tz, s0.tx);                                              // the open front faces the dirt
  const std = o => new THREE.MeshStandardMaterial({roughness: .9, envMapIntensity: .3, ...o});
  const root = new THREE.Group(); scene.add(root);
  let gy = -1e9; for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3], [0, 0]]) { const x = cx + Math.cos(ry) * a + Math.sin(ry) * b, z = cz - Math.sin(ry) * a + Math.cos(ry) * b; gy = Math.max(gy, ground(x, z)); }
  root.position.set(cx, gy + .05, cz); root.rotation.y = ry;
  const add = (geo, mat, x, y, z, par = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };

  // fabric: cream and olive stripes, like an old army-surplus marquee
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 8; { const x = cv.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#d9cba4' : '#6b6a3c'; x.fillRect(i * 16, 0, 16, 8); } }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 1);
  const cloth = std({map: tex, side: THREE.DoubleSide, roughness: 1}), wood = std({color: 0x7a5530}), dark = std({color: 0x2c2118});
  const W = 2.9, D0 = -2.5, D1 = 2.3, EAVE = 2.15, RIDGE = 3.2;
  // roof and walls
  const quad = (a, b, c, d) => { const g = new THREE.BufferGeometry(), p = [...a, ...b, ...c, ...a, ...c, ...d], uv = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
  for (const sx of [-1, 1]) {
    add(quad([sx * W, EAVE, D0], [0, RIDGE, D0], [0, RIDGE, D1 + .5], [sx * W, EAVE, D1 + .5]), cloth, 0, 0, 0);                    // roof, overhanging the front
    add(quad([sx * W, 0, D1], [sx * W, 0, D0], [sx * W, EAVE, D0], [sx * W, EAVE, D1]), cloth, 0, 0, 0);                              // side walls
  }
  add(quad([-W, 0, D0], [W, 0, D0], [W, EAVE, D0], [-W, EAVE, D0]), cloth, 0, 0, 0);                                                  // back wall
  add(new THREE.BufferGeometry().setFromPoints([new V3(-W, EAVE, D0), new V3(W, EAVE, D0), new V3(0, RIDGE, D0)]).setIndex([0, 1, 2]), cloth, 0, 0, 0).geometry.computeVertexNormals();
  add(quad([-W, EAVE - .35, D1 + .5], [W, EAVE - .35, D1 + .5], [W, EAVE, D1 + .5], [-W, EAVE, D1 + .5]), cloth, 0, 0, 0);          // the front valance
  for (const [x, z] of [[-W, D1], [W, D1], [-W, D0], [W, D0]]) add(new THREE.CylinderGeometry(.045, .045, EAVE + .1, 8), wood, x, EAVE / 2, z);
  add(new THREE.CylinderGeometry(.05, .05, RIDGE, 8), wood, 0, RIDGE / 2, D0);
  add(new THREE.CylinderGeometry(.04, .04, W * 2, 8).rotateZ(Math.PI / 2), wood, 0, RIDGE - .02, 0).scale.z = 1;
  // guy ropes to pegs
  for (const [x, z] of [[-W, D1 + .5], [W, D1 + .5], [-W, D0 - .4], [W, D0 - .4]]) { const sx = Math.sign(x), a = new V3(x, EAVE, z > 0 ? D1 : D0), b = new V3(x + sx * 1.6, .05, z + Math.sign(z - (D0 + D1) / 2) * 1.4), d = b.clone().sub(a); const r = add(new THREE.CylinderGeometry(.012, .012, d.length(), 4), dark, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); r.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); r.castShadow = false; }
  // floor: a plinth of beaten earth under a worn red rug
  add(new THREE.BoxGeometry(W * 2 + .4, 1.2, D1 - D0 + 1), std({color: 0xa97c55, roughness: 1}), 0, -.55, (D0 + D1) / 2 + .2);
  add(new THREE.BoxGeometry(W * 1.6, .02, 3.4), std({color: 0x7a2a22, roughness: 1}), 0, .07, -.15);

  // the desk: a trestle table with a front board lettered for the entry
  const board = document.createElement('canvas'); board.width = 512; board.height = 128; { const x = board.getContext('2d'); x.fillStyle = '#efe3c0'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#7a2a1e'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 112); x.fillStyle = '#7a2a1e'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 50px "Franklin Gothic Medium","Arial Narrow",Arial,sans-serif'; x.fillText('ENTRIES', 256, 46); x.font = '700 26px "Franklin Gothic Medium","Arial Narrow",Arial,sans-serif'; x.fillText('DYLAN’S OFF ROAD TRACK', 256, 92); }
  const btex = new THREE.CanvasTexture(board); btex.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.BoxGeometry(1.9, .05, .8), wood, 0, .6, -.1);
  add(new THREE.BoxGeometry(1.9, .5, .03), std({map: btex}), 0, .33, .29);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(.05, .58, .7), wood, sx * .9, .3, -.1);
  add(new THREE.BoxGeometry(.36, .005, .26), std({color: 0xf1ead4}), -.5, .63, -.05).rotation.y = .12;             // an entry sheet
  add(new THREE.BoxGeometry(.3, .01, .22), std({color: 0xe7dfc5}), .45, .63, .02).rotation.y = -.2;
  add(new THREE.CylinderGeometry(.04, .035, .09, 10), std({color: 0x3c4a5a}), .78, .67, -.3);                    // a pen cup
  const chair = std({color: 0x5a4a38}); add(new THREE.BoxGeometry(.42, .04, .4), chair, 0, .29, -.76); add(new THREE.BoxGeometry(.42, .5, .03), chair, 0, .55, -.97);
  for (const [x, z] of [[-.18, -.6], [.18, -.6], [-.18, -.93], [.18, -.93]]) add(new THREE.CylinderGeometry(.02, .02, .3, 6), chair, x, .15, z);

  // Dylan: the crowd's build at 0.77 of an adult's, seated, fair hair, a red shirt and khaki shorts
  const skin = 0xc4906c, shirt = 0xb3261c, shorts = 0x9c8a62, shoe = 0xe0dccf, sock = 0xe9e5da, wide = .86;
  const T_ = [[.90, .140, .09, .11], [1.0, .165, .105, .11], [1.1, .150, .10, .09], [1.22, .165, .118, .10], [1.36, .195, .128, .112], [1.45, .19, .10, .10], [1.50, .10, .07, .07]].map(([y, w, f, b]) => [y, w * wide, f * wide, b * wide]);
  const list = [trunkGeo(T_, i => i < 1 ? shorts : i === 1 ? 0x3a3026 : shirt)];
  for (const x of [-1, 1]) {
    list.push(limbGeo([[x * .085, .94, 0, .085 * wide], [x * .095, .92, .22, .07], [x * .10, .90, .42, .052]], () => shorts));                                      // thigh, forward
    list.push(limbGeo([[x * .10, .90, .42, .05], [x * .10, .70, .45, .04], [x * .10, .56, .46, .03]], i => i ? sock : skin));                                       // shin down
    list.push(limbGeo([[x * .10, .53, .40, .04, .04], [x * .10, .50, .48, .05, .05], [x * .10, .485, .59, .04, .028]], () => shoe, 7));
    const sh = [x * .2 * wide, 1.40, 0], el = [x * .27, 1.13, .13], wr = [x * .15, 1.29, .50];
    list.push(limbGeo([[...sh, .06], [(sh[0] + el[0]) / 2, (sh[1] + el[1]) / 2, el[2] / 2, .048], [...el, .036]], () => shirt, 7));
    list.push(limbGeo([[...el, .037], [(el[0] + wr[0]) / 2, (el[1] + wr[1]) / 2, (el[2] + wr[2]) / 2, .031], [...wr, .021]], () => skin, 7));
    list.push(limbGeo([[...wr, .024], [wr[0] - x * .01, wr[1] - .005, wr[2] + .06, .03, .014], [wr[0] - x * .02, wr[1] - .01, wr[2] + .12, .008, .008]], () => skin, 7));
  }
  list.push(limbGeo([[0, 1.47, 0, .046], [0, 1.58, .005, .04]], () => skin));
  const boy = new THREE.Group(); boy.scale.setScalar(.77); boy.position.set(0, -.373, -.76); root.add(boy);
  const body = new THREE.Mesh(join(list), new THREE.MeshStandardMaterial({vertexColors: true, roughness: .85, flatShading: true})); body.castShadow = true; boy.add(body);
  const hd = head('dylan'); hd.position.set(0, 1.655, .005); boy.add(hd);

  // from the front of the desk, a little to one side and at the height of a standing adult's chest
  const eyeAt = new V3(.75, 1.38, 2.7), lookAt = new V3(0, .93, -.72);
  function cameraAt(camera, t) {
    root.updateMatrixWorld(true);
    // Keep Dylan above the vehicle strip on landscape phones.
    lookAt.y = innerHeight < 500 ? .46 : .93;
    camera.position.copy(root.localToWorld(eyeAt.clone().add(new V3(Math.sin(t * .3) * .12, 0, 0)))); camera.up.set(0, 1, 0); camera.lookAt(root.localToWorld(lookAt.clone())); camera.fov = 40; camera.updateProjectionMatrix();
  }
  const busy = t => { hd.rotation.y = Math.sin(t * .5) * .28 * (Math.sin(t * .17) > -.3 ? 1 : .2) + .12; hd.rotation.x = Math.sin(t * .8) * .02; };   // he looks round at you, and about
  return {cameraAt, update: busy, position: {x: cx, z: cz}};
}
