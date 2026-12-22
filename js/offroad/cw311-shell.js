import * as THREE from 'three';
// Static asset buffers: the same authored surface used for the exported GLB. The data is 3.7 MB, so it is fetched only when a CW311 is wanted:
// await loadShell() before building one.
let SHELL=null,job=null;
export const shellReady=()=>!!SHELL;
export const loadShell=()=>job||(job=import('./cw311-shell-data.js').then(m=>{SHELL=m.SHELL;},e=>{job=null;throw e;}));
const unpack=(s,Type)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Type(a.buffer);};
let source;
export function bakedCW311(){
  if(!SHELL)throw new Error('CW311 body not loaded: await loadShell() first');
  if(!source)source=Object.fromEntries(Object.entries(SHELL).map(([name,d])=>{
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(unpack(d.p,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(unpack(d.n,Float32Array),3));g.setIndex(new THREE.BufferAttribute(unpack(d.i,Uint32Array),1));g.computeBoundingSphere();return [name,g];
  }));
  return Object.fromEntries(Object.entries(source).map(([name,g])=>[name,g.clone()]));
}
