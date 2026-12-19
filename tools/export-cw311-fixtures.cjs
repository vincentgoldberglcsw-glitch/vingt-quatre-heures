// Record the exterior fixture locations and sheet meshes from the actual CW311 builder for offline inspection.
const fs=require('fs'),vm=require('vm');const clean=s=>s.replace(/^import.*$/gm,'').replace(/\bexport /g,'');
const pre=`const PI=Math.PI, rnd=()=>.5;
class Vec{constructor(x=0,y=0,z=0){this.set(x,y,z)}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}}
class Group{constructor(){this.children=[];this.position=new Vec();this.rotation=new Vec();}add(o){this.children.push(o);return o;}}
class Geometry{constructor(type='sheet',args=[]){this.type=type;this.args=args;this.attributes={};this.transforms=[];}setAttribute(k,v){this.attributes[k]=v;return this;}setIndex(a){this.index=a;return this;}computeVertexNormals(){}dispose(){}rotateX(a){this.transforms.push(['rx',a]);return this}rotateY(a){this.transforms.push(['ry',a]);return this}rotateZ(a){this.transforms.push(['rz',a]);return this}scale(...a){this.transforms.push(['scale',...a]);return this}}
class Attribute{constructor(a,n){this.array=Array.from(a);}}
class Mat{constructor(o={}){Object.assign(this,o);this.color={set:()=>{},hex:o.color};}clone(){return new Mat(this)}}
const gclass=t=>class extends Geometry{constructor(...a){super(t,a)}};
const THREE={Group,BufferGeometry:Geometry,Float32BufferAttribute:Attribute,MeshStandardMaterial:Mat,PlaneGeometry:gclass('plane'),SphereGeometry:gclass('sphere'),CircleGeometry:gclass('circle')};
const mergeVertices=g=>g,toCreasedNormals=g=>g;const phys=o=>new Mat(o),canvasTex=()=>null;
const V2=(x,y)=>({x,y});const grain=()=>null;const tyreParts=()=>null;
const makeKit=M=>{const root=new Group();const add=(g,m,x=0,y=0,z=0,par=root)=>{let e=new Group();e.geo=g;e.mat=m;e.position.set(x,y,z);par.add(e);return e};return {root,add,box:(w,h,d,m,x,y,z,r,par)=>add(new Geometry('box',[w,h,d,r]),m,x,y,z,par),cyl:(a,b,l,m,x,y,z,axis,seg,par)=>add(new Geometry('cyl',[a,b,l,axis,seg]),m,x,y,z,par),torus:(a,b,m,x,y,z,axis,par,seg)=>add(new Geometry('torus',[a,b,axis,seg]),m,x,y,z,par),tube:(pts,r,m,opt={})=>add(new Geometry('tube',[pts,r,opt.closed]),m,0,0,0,opt.par)}};
const bakedCW311=()=>({paint:new Geometry('skip'),cap:new Geometry('skip'),under:new Geometry('skip'),vent:new Geometry('skip'),glass:new Geometry('skip'),pane:new Geometry('skip')});const recessRegion=()=>{};
const ventBlade=(K,topY,z,w,c,l,m)=>{const pts=[];for(let i=0;i<=32;i++){let x=-w+2*w*i/32;pts.push([x,topY(z,x)+l,z]);}K.tube(pts,c/3,m);};
`;
const kit=fs.readFileSync('js/offroad/kit.js','utf8');let src=clean(fs.readFileSync('js/offroad/cw311.js','utf8'));
// Approximate the actual three tapered emblem spokes with triangular faces for offline diagnostics.
let a=src.indexOf('function star('),b=src.indexOf('// the flat',a);src=src.slice(0,a)+`function star(K,M,r,par){const g=new THREE.Group();par.add(g);K.torus(r,r*.07,M.chrome,0,0,0,'z',g);for(let i=0;i<3;i++){let a=PI/2+i*PI*2/3,k=r*.16;let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([Math.cos(a)*r*.97,Math.sin(a)*r*.97,.005,Math.cos(a+PI/3)*k,Math.sin(a+PI/3)*k,.005,Math.cos(a-PI/3)*k,Math.sin(a-PI/3)*k,.005],3));geo.setIndex([0,1,2]);K.add(geo,M.chrome,0,0,0,g);}return g;}\n`+src.slice(b);
src=src.slice(0,src.indexOf('// ---- cockpit:'))+'return K.root;}';
const expr=`(()=>{const M={};for(const [k,c] of Object.entries({glass:0x26343c,chrome:0xc4c8ce,dark:0x111213,black:0x101112,amber:0xe8780c,red:0xa51e24,lens:0xe3e0d4,alloy:0xb6bab8,iron:0x56595b}))M[k]=phys({color:c});return build(M,{paint:'weiss'})})()`;
const root=vm.runInNewContext(pre+'\n'+clean(kit.slice(kit.indexOf('export function curve(')))+'\n'+src+'\n'+expr);
fs.writeFileSync('/tmp/cw_fixtures.json',JSON.stringify(root));
