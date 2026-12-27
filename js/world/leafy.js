// Owner 2026-12-27: no more ball-shaped trees and bushes. Every plain green ball standing in the world is swapped, where it stands and at its own size, for a mass of real leaves.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
let seed = 77; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
let kit = null;
function build() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 150; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 104, v = rr(120, 255) | 0; g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.rotate(a + rr(-1, 1)); g.fillStyle = `rgb(${v},${v},${v * .9 | 0})`; g.beginPath(); g.ellipse(0, 0, rr(10, 18), rr(4, 7.5), 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke(); g.restore(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const mass = (n, size) => { const l = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, k = rr(.62, .98), s = Math.sqrt(1 - y * y), p = new THREE.Vector3(Math.cos(a) * s * k, y * k, Math.sin(a) * s * k), w = size * rr(.75, 1.25), o = new THREE.PlaneGeometry(1, 1);
      q.setFromEuler(e.set(rr(-1.3, 1.3), rnd() * 6.283, rr(-1, 1), 'YXZ')); o.applyMatrix4(m.compose(p, q, new THREE.Vector3(w, w, 1))); const N = o.attributes.normal, u = p.clone().setY(p.y + .35).normalize(); for (let j = 0; j < 4; j++) N.setXYZ(j, u.x, u.y, u.z); l.push(o.toNonIndexed()); }
    return mergeGeometries(l); };
  kit = {map, small: [mass(46, .78), mass(46, .84)], big: [mass(150, .5), mass(150, .54)], mats: new Map()};
}
const tint = col => { const k = col.getHex(); let m = kit.mats.get(k); if (!m) { m = new THREE.MeshStandardMaterial({map: kit.map, alphaTest: .42, side: THREE.DoubleSide, roughness: .95, color: col.clone().multiplyScalar(1.45), emissive: col.clone().multiplyScalar(.07)}); kit.mats.set(k, m); } return m; };
export function leafyUp(roots) {
  if (!kit) build(); let n = 0; const S = new THREE.Vector3();
  for (const r of roots) r.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.geometry.type !== 'IcosahedronGeometry' || Array.isArray(o.material) || !o.material.color || o.material.transparent) return;
    const c = o.material.color; if (!(c.g > c.r * 1.08 && c.g > c.b * 1.3)) return;
    const R = o.geometry.parameters.radius || 1; o.getWorldScale(S); const big = Math.max(S.x, S.z) * R > 1.3;
    o.geometry = kit[big ? 'big' : 'small'][n++ % 2]; o.material = tint(c); o.scale.multiplyScalar(R * (big ? .98 : 1.05)); o.castShadow = o.receiveShadow = true; });
  return n;
}
// one ready-made bush of leaves in any colour, sx by sy by sz (half sizes, metres)
export function leafMass(hex, sx, sy, sz, big = false) { if (!kit) build(); const o = new THREE.Mesh(kit[big ? 'big' : 'small'][rnd() * 2 | 0], tint(new THREE.Color(hex))); o.scale.set(sx, sy, sz); o.castShadow = o.receiveShadow = true; return o; }
