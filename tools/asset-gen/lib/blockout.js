// Shared blockout builder for NEW assets. It gives code something with the right size, wheels, bones and sockets to work with
// until the real model exists. BLOCKOUT: this is never final art, and the gate refuses it.
import * as THREE from 'three';

// a rounded solid that fills its w x h x l box exactly
function solid(w, h, l, e = .55) {
  const g = new THREE.SphereGeometry(1, 40, 24), p = g.attributes.position, f = v => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * l / 2);
  g.computeVertexNormals(); return g;
}

/**
 * @param {object} S the asset's data block (see any stub)
 * @returns {{root: THREE.Group, wheels: object[], bones: Object<string, THREE.Bone>, sockets: Object<string, THREE.Object3D>, name: string, sub: string, length: number, height: number, centre: number, cockpit?: object, blockout: true}}
 */
export function blockout(S) {
  const root = new THREE.Group(), bones = {}, sockets = {}, world = {}, wheels = []; root.name = S.id;
  const mats = S.materials.map(m => new THREE.MeshStandardMaterial({name: m.name, color: m.hex, roughness: m.rough, metalness: m.metal, side: THREE.DoubleSide}));
  const add = (g, m, x, y, z, to = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  for (const [name, parent, at] of S.bones) {
    const b = new THREE.Bone(), from = parent ? world[parent] : [0, 0, 0]; b.name = name; world[name] = at;
    b.position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]); (parent ? bones[parent] : root).add(b); bones[name] = b;
  }
  for (const s of S.sockets) {
    const o = new THREE.Object3D(), from = world[s.parent]; o.name = 'socket_' + s.name; o.userData.clearance = s.clearance;
    o.position.set(s.pos[0] - from[0], s.pos[1] - from[1], s.pos[2] - from[2]); o.rotation.set(...s.rot.map(THREE.MathUtils.degToRad)); bones[s.parent].add(o); sockets[s.name] = o;
  }
  const {w, h, l} = S.size, lift = S.wheels.length ? S.wheels[0].r * .5 : 0;
  if (S.kind === 'CHR') {   // a segment along each bone, stretched to the exact envelope
    const body = new THREE.Group(); root.add(body);
    for (const [name, parent, at] of S.bones) if (parent && parent !== 'root') {
      const a = new THREE.Vector3(...world[parent]), b = new THREE.Vector3(...at), len = a.distanceTo(b), r = /hips|spine|chest/.test(parent) && /spine|chest|neck/.test(name) ? w * .22 : w * .085;
      const o = add(new THREE.CapsuleGeometry(r, len, 6, 16), mats[0], 0, 0, 0, body); o.position.copy(a).lerp(b, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
    }
    add(solid(w * .42, h * .17, l * .7, .9), mats[1 % mats.length], 0, h * .915, 0, body);
    body.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(body, true), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    body.scale.set(w / sz.x, h / sz.y, l / sz.z); body.position.set(-c.x * body.scale.x, -bb.min.y * body.scale.y, -c.z * body.scale.z);
  } else add(solid(w, h - lift, l), mats[0], 0, lift + (h - lift) / 2, 0);
  const rubber = new THREE.MeshStandardMaterial({color: 0x1c1b19, roughness: .9});
  for (const q of S.wheels) {
    const node = new THREE.Group(), of = new THREE.Group(); node.position.set(q.x, q.y, q.z);
    for (const g of [node, of]) add(new THREE.CylinderGeometry(q.r, q.r, q.w, 40).rotateZ(Math.PI / 2), rubber, 0, 0, 0, g);
    root.add(node); wheels.push({node, of, front: q.front, r: q.r});
  }
  const eye = S.sockets.find(s => s.name === 'driver_eye')?.pos;
  return {root, wheels, bones, sockets, name: S.title.toUpperCase(), sub: 'BLOCKOUT, not final art', length: l, height: h, centre: h / 2, ...(eye && {cockpit: {eye, fov: 70}}), blockout: true};
}
