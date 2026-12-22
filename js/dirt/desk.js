// Dylan's Off Road Track: the rental hut beside the start straight. Dylan, eight years old and fair-haired, sits at a trestle desk and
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

  // Open-backed beach rental hut. Repeated timber, leaves and thatch are batched by finish.
  let seed=1526;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const wood=std({color:0x7a5030}),ink=std({color:0x263939}),brass=std({color:0xbd8650,metalness:.68,roughness:.35});
  const blue=[0x77aeb1,0x9dc3bc,0x7daba7,0x649798].map(color=>std({color}));
  const green=[0x42803d,0x658034,0x325a33].map(color=>std({color}));
  const palm=[0x9b6b32,0xb28443,0xd2a75c,0x75482c].map(color=>std({color}));
  const glow=std({color:0xffdd8a,emissive:0xffb342,emissiveIntensity:2.4});
  const parts=new Map();
  function place(geo,m,x,y,z,rx=0,ry=0,rz=0){
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
    if(!parts.has(m))parts.set(m,[]);
    parts.get(m).push(geo.index?geo.toNonIndexed():geo);
  }
  const boardAt=(m,x,y,z,w,h,d,angle=0)=>place(new THREE.BoxGeometry(w,h,d),m,x,y,z,angle);
  function rod(a,b,r,m){
    const A=new V3(...a),B=new V3(...b),D=B.clone().sub(A);
    const geo=new THREE.CylinderGeometry(r,r,D.length(),7);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),D.normalize()));
    place(geo,m,...A.lerp(B,.5).toArray());
  }
  boardAt(wood,0,-.59,0,7.6,1,6.4);
  for(let i=0;i<32;i++)boardAt(blue[i%4],0,-.044,i*.2-3.1,7.6,.086,.194);
  for(const s of [-1,1]){
    for(const z of [-2.3,.93]){
      boardAt(blue[0],s*2.35,1.22,z,.17,2.44,.17);
      for(let i=0;i<6;i++)boardAt(wood,s*2.35,1.83+i*.036,z,.19,.029,.19);
      rod([s*2.35,1.68,z],[s*1.65,2.39,z],.052,wood);
    }
    for(let k=0;k<4;k++)boardAt(blue[k],s*2.34,.09+k*.165,-.7,.11,.15,3.1);
    boardAt(wood,s*2.34,.74,-.7,.24,.11,3.28);
    boardAt(wood,0,2.38,-.7+s*1.65,5.45,.19,.18);
    boardAt(palm[3],0,2.86,-.7+s*1.04,5.8,.13,2.32,s*.37);
    for(let i=0;i<360;i++){
      const x=random()*5.76-2.88,z=random()*1.95;
      rod([x,3.39-z*.4,-.7+s*z],[x+.09*random(),3.01-z*.4-random()*.13,-.7+s*(z+.65)],.048,palm[i%4]);
    }
    // Cushioned side benches and pots of long, tapered leaves.
    boardAt(wood,s*1.83,.22,-.88,.65,.38,1.94);
    boardAt(std({color:0xc95631}),s*1.83,.49,-.88,.71,.17,2);
    for(let j=0;j<2;j++){
      const x=s*(1.27+j*.63),z=.22+j*.69;
      place(new THREE.CylinderGeometry(.23,.15,.42,15),palm[3],x,.21,z);
      for(let k=0;k<28;k++){
        const a=k*2.4,L=.34+random()*.68;
        place(new THREE.ConeGeometry(.062,L,5),green[k%3],x+.14*Math.sin(a),.39+.32*L,z+.14*Math.cos(a),.18+random()*.99,a);
      }
    }
  }
  for(let i=0;i<17;i++){
    const x=-2.32+.29*i,y=1.59+.095*x*x;
    if(i)rod([x-.29,1.59+.095*(x-.29)**2,-1.83],[x,y,-1.83],.009,ink);
    boardAt(ink,x,y-.046,-1.83,.035,.088,.035);
    place(new THREE.SphereGeometry(.044,9,7),glow,x,y-.124,-1.83);
  }
  // The candy is inside clear glass, with separate coloured gummies and curved worms.
  const candy=[0xe33b23,0xfcb424,0x76ad20,0xc91654,0xff8127].map(color=>std({color,roughness:.26}));
  const glass=std({color:0xbfeaff,roughness:.11,transparent:true,opacity:.2,depthWrite:false});
  for(const s of [-1,1]){
    const x=s*.68;
    place(new THREE.CylinderGeometry(.104,.104,.255,26),glass,x,.758,.115);
    for(const y of [.641,.875])place(new THREE.TorusGeometry(.103,.008,6,28),brass,x,y,.115,Math.PI/2);
    place(new THREE.CylinderGeometry(.109,.109,.026,24),brass,x,.896,.115);
    for(let i=0;i<39;i++){
      const a=i*2.4,b=.072*Math.sin(a),z=.115+.072*Math.cos(a),y=.656+i*.0049;
      if(s===1)place(new THREE.TorusGeometry(.024,.009,6,12,3.5),candy[i%5],x+b,y,z,.4,a,-a);
      else for(const [dx,dy,r] of [[0,0,.019],[0,.02,.014],[-.012,.032,.007],[.012,.032,.007]])
        place(new THREE.SphereGeometry(r,6,5),candy[i%5],x+b+dx,y+dy,z);
    }
  }
  for(const [m,geos] of parts){
    add(mergeGeometries(geos),m,0,0,0);
    for(const geo of geos)geo.dispose();
  }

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
  const hd = head('dylan',true); hd.position.set(0, 1.655, .005); boy.add(hd);

  // from the front of the desk, a little to one side and at the height of a standing adult's chest
  const eyeAt = new V3(.31, 1.16, 2.32), lookAt = new V3(0, .93, -.72);
  function cameraAt(camera, t) {
    root.updateMatrixWorld(true);
    // Keep Dylan above the vehicle strip on landscape phones.
    lookAt.y = 2.1;
    eyeAt.set(3.8,3.2,9.5 + Math.max(0,1-camera.aspect)*4);
    camera.position.copy(root.localToWorld(eyeAt.clone().add(new V3(Math.sin(t * .3) * .12, 0, 0)))); camera.up.set(0, 1, 0); camera.lookAt(root.localToWorld(lookAt.clone())); camera.fov = 64; camera.updateProjectionMatrix();
  }
  const busy = t => { hd.rotation.y = Math.sin(t * .5) * .28 * (Math.sin(t * .17) > -.3 ? 1 : .2) + .12; hd.rotation.x = Math.sin(t * .8) * .02; };   // he looks round at you, and about
  return {cameraAt, update: busy, position: root.position};
}
