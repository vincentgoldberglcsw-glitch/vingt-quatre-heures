// Executes exact loft arithmetic with lightweight geometry and kit stand-ins; NOT Three.js rendering.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const kit=fs.readFileSync('js/offroad/kit.js','utf8');const source=fs.readFileSync('js/offroad/cadillacs.js','utf8').replace(/^import.*$/gm,'').replace(/export function /g,'function ');
const coach=fs.readFileSync('js/offroad/coachwork.js','utf8').replace(/^import.*$/gm,'').replace(/export function /g,'function ');
const pre=`const PI=Math.PI; const DETAIL={low:${process.argv[2]!=='high'}};
class Geometry{constructor(){this.attributes={}}setAttribute(k,v){this.attributes[k]=v;return this}setIndex(v){this.index=v;return this}computeVertexNormals(){}dispose(){} rotateZ(){return this}scale(){return this}}
class Attribute{constructor(a,n){this.array=a;this.itemSize=n;this.count=a.length/n}}
class Group{constructor(){this.position={set:(...a)=>this.xyz=a};this.rotation={};}add(){}clone(){return new Group()}}
class V3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z} clone(){return new V3(this.x,this.y,this.z)} lerp(b,t){this.x+=(b.x-this.x)*t;this.y+=(b.y-this.y)*t;this.z+=(b.z-this.z)*t;return this} normalize(){const n=Math.hypot(this.x,this.y,this.z)||1;this.x/=n;this.y/=n;this.z/=n;return this}addScaledVector(b,t){this.x+=b.x*t;this.y+=b.y*t;this.z+=b.z*t;return this}toArray(){return [this.x,this.y,this.z]}};const THREE={Vector3:V3,BufferGeometry:Geometry,Float32BufferAttribute:Attribute,Group,LatheGeometry:Geometry,SphereGeometry:Geometry};const mergeVertices=g=>g,toCreasedNormals=g=>g;const V2=(...a)=>a;
const phys=o=>o; const canvasTex=()=>({});const tyreParts=()=>({carcass:new Geometry()});let tris=0, parts=0, ranges=[];
const mat=()=>({color:{set(){}},opacity:1});const M=new Proxy({},{get:(o,k)=>o[k]||=mat()});
const makeKit=()=>{const root=new Group();const f=()=>({rotation:{}});return new Proxy({root,add:(g,m,...a)=>{parts++;if(g.attributes.position){const p=g.attributes.position.array;for(const x of p)if(!Number.isFinite(x))throw Error('Non-finite position');tris+=(g.index?g.index.length:p.length/3)/3;}return f();}}, {get:(o,k)=>o[k]||f});};`;
const loft=kit.slice(kit.indexOf('export function curve(')).replace(/export /g,'');
vm.runInNewContext(pre+'\n'+loft+'\n'+coach+'\n'+source+`\nfor(const fn of [fleetwood,osceola]){tris=parts=0;const v=fn(M);if(v.wheels.length!==4)throw Error('wheel count');const zs=v.wheels.map(w=>w.node.xyz[2]);console.log(v.name, 'raw generated shell/fender triangles',tris,'wheelbase',Math.max(...zs)-Math.min(...zs),'geometry add calls',parts);}`,{console});
