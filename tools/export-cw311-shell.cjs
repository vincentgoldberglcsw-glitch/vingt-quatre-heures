// Export exact source loft as raw triangles without WebGL. No rendering claims.
const fs=require('fs'),vm=require('vm');
const clean=s=>s.replace(/^import.*$/gm,'').replace(/\bexport /g,'');
const kit=fs.readFileSync('js/offroad/kit.js','utf8');
const pre=`const PI=Math.PI;class Geometry{constructor(){this.attributes={};}setAttribute(k,v){this.attributes[k]=v;return this;}computeVertexNormals(){}}class Attribute{constructor(a,n){this.array=new Float32Array(a);}}const THREE={BufferGeometry:Geometry,Float32BufferAttribute:Attribute};const mergeVertices=g=>g,toCreasedNormals=g=>g;`;
let src=clean(fs.readFileSync(process.argv[2]||'js/offroad/cw311.js','utf8'));
let body=src.slice(0,src.indexOf('// lettering:'));
if(process.argv.includes('--regions')){
 const start=body.indexOf('pick: (id, z, y, x) => {');
 const end=body.indexOf("return 'paint';",start)+"return 'paint';".length;
 body=body.slice(0,start)+"pick: (id, z, y, x) => { return id;"+body.slice(end);
}
const expr=`(()=>{const S=skin();return Object.fromEntries(Object.entries(S.geo).map(([k,g])=>[k,Array.from(g.attributes.position.array)]))})()`;
const result=vm.runInNewContext(pre+'\n'+clean(kit.slice(kit.indexOf('export function curve(')))+'\n'+body+'\n'+expr);
fs.writeFileSync(process.argv[3],JSON.stringify(result));
