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

  // Open-air entry paddock: low timber rails, gravel apron and a freestanding entry sign.
  const wood=std({color:0x7a5530}), gravel=std({color:0x967b60}), rail=std({color:0xb4a58a});
  add(new THREE.BoxGeometry(7.6,1.2,6.4),gravel,0,-.59,0);
  for(const x of [-3.5,3.5]) {
    for(const z of [-2.8,0,2.8]) add(new THREE.BoxGeometry(.13,.85,.13),wood,x,.425,z);
    for(const y of [.32,.68]) add(new THREE.BoxGeometry(.09,.12,5.6),rail,x,y,0);
  }
  for(const x of [-3.5,0,3.5]) add(new THREE.BoxGeometry(.13,.85,.13),wood,x,.425,-2.8);
  for(const y of [.32,.68]) add(new THREE.BoxGeometry(7,.12,.09),rail,0,y,-2.8);
  const sign=document.createElement('canvas'); sign.width=1024;sign.height=256;
  const sx=sign.getContext('2d');sx.fillStyle='#e8d9b5';sx.fillRect(0,0,1024,256);sx.strokeStyle='#7a2a1e';sx.lineWidth=12;sx.strokeRect(12,12,1000,232);sx.fillStyle='#7a2a1e';sx.textAlign='center';sx.font='bold 76px Arial';sx.fillText('DYLAN’S OFF ROAD TRACK',512,110);sx.font='bold 44px Arial';sx.fillText('PADDOCK  •  ENTRIES',512,195);
  const st=new THREE.CanvasTexture(sign);st.colorSpace=THREE.SRGBColorSpace;
  for(const x of [-1.7,1.7])add(new THREE.BoxGeometry(.12,2.5,.12),wood,x,1.25,-2.6);
  add(new THREE.BoxGeometry(3.8,.95,.08),std({map:st}),0,2.05,-2.5);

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
  const eyeAt = new V3(.85, 1.55, 3.8), lookAt = new V3(0, .93, -.72);
  function cameraAt(camera, t) {
    root.updateMatrixWorld(true);
    // Keep Dylan above the vehicle strip on landscape phones.
    lookAt.y = innerHeight < 500 ? .46 : .93;
    camera.position.copy(root.localToWorld(eyeAt.clone().add(new V3(Math.sin(t * .3) * .12, 0, 0)))); camera.up.set(0, 1, 0); camera.lookAt(root.localToWorld(lookAt.clone())); camera.fov = 49; camera.updateProjectionMatrix();
  }
  const busy = t => { hd.rotation.y = Math.sin(t * .5) * .28 * (Math.sin(t * .17) > -.3 ? 1 : .2) + .12; hd.rotation.x = Math.sin(t * .8) * .02; };   // he looks round at you, and about
  return {cameraAt, update: busy, position: {x: cx, z: cz}};
}
