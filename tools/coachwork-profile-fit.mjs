// Offline adapter: evaluate existing builder cross-sections, without loading WebGL or modifying game modules.
// Run: node tools/coachwork-profile-fit.mjs <lpi800|m1|t50|m6gt> [reference.json]
// No reference input => baseline only. JSON uses metres, +Z forward, X lateral, Y up.
// Targets: {source, registered:true, wheelbase, targets:[{id,z,kind:'upper'|'width'|'center',value}], maxDelta:{'H.4':0.015}, ...}
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {fitCoachwork} from './fit-coachwork.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8');
const ids={lpi800:{file:'countach-lpi',wb:2.7,end:'function makeSkin'},m1:{file:'m1',wb:2.56,end:'function skin'},t50:{file:'t50',wb:2.7,end:'function skin'},m6gt:{file:'m6gt',wb:2.375,end:'function skin'}};
const kit=read('js/offroad/kit.js');
const common=kit.slice(kit.indexOf('export function curve('),kit.indexOf('export const inPoly')).replace(/export /g,'');
export function profile(id, overrides={}){
  const meta=ids[id];if(!meta)throw Error('unknown model '+id);
  const raw=read('js/offroad/'+meta.file+'.js');
  let text=raw.slice(0,raw.indexOf(meta.end)).replace(/^import .*$/gm,'').replace(/export /g,'');
  const records={};let current='',seq=0;
  // Instrument only explicit source curve/pieces declarations. The interpolation itself remains unchanged.
  text=text.replace(/\b([A-Z][A-Z0-9]*)\s*=\s*(curve|pieces)\(/g,(_,name,fn)=>name+' = named('+JSON.stringify(name)+','+fn+',');
  const named=(name,fn,...runs)=>{
    const points=runs.map((run,j)=>run.map(([z,v],i)=>{const k=fn.name==='curve'?name+'.'+i:name+'.'+j+'.'+i;records[k]={curve:name,z,value:v};return [z,overrides[k]??v];}));
    return fn(...points);
  };
  const m1=id==='m1';
  // M1's historic builder uses a longitudinal coordinate remap after construction.
  const map=m1?raw.match(/const MAPZ = (\[\[.*?\]\]);/)?.[1]:null;
  if(m1&&!map)throw Error('missing M1 remap');
  const sandbox={PI:Math.PI,named};
  vm.createContext(sandbox);
  const support=m1?'':common;
  vm.runInContext(support+'\n'+text+'\nthis.api={section,front:typeof NOSE!=="undefined"?NOSE:N,tail:typeof TAIL!=="undefined"?TAIL:T,axles:[ZF,ZR]};',sandbox,{timeout:1000});
  const mapping=map?JSON.parse(map.replace(/(?<![\d])\.(?=\d)/g,'0.')):null;
  function inverse(z){if(!mapping)return z;for(let i=0;i<mapping.length-1;i++){const [a,A]=mapping[i],[b,B]=mapping[i+1];if(z<=A&&z>=B)return a+(z-A)*(b-a)/(B-A);}return z;}
  const api=sandbox.api, sectionAt=z=>api.section(inverse(z)).flatMap(r=>r.pts).map(p=>Array.from(p));
  const measure=t=>{const points=sectionAt(t.z);if(t.kind==='upper')return Math.max(...points.map(p=>p[1]));if(t.kind==='width')return 2*Math.max(...points.map(p=>p[0]));if(t.kind==='center')return points.at(-1)[1];throw Error('unknown kind '+t.kind);};
  return {records,measure,sectionAt,front:api.front,tail:api.tail,wheelbase:meta.wb,axles:mapping?[mapping[2][1],mapping[7][1]]:Array.from(api.axles)};
}
export function runFit(id,ref){
  const base=profile(id);if(!ref?.source||ref.registered!==true||Math.abs(ref.wheelbase-base.wheelbase)>.01||!ref.targets?.length)throw Error('registered reference, source and matching wheelbase required');
  const params=Object.fromEntries(Object.entries(base.records).map(([k,v])=>[k,v.value]));
  // Only height/width/canopy curves eligible. All arches, axle locations, bottom/underbody and attachments are frozen.
  const allowed=new Set(id==='m1'?['Y7','Y8','Y9','X7','X8','YS']:['H','CW','DECK','BELT','YW','YD']);
  const maxDelta={};for(const [k,v] of Object.entries(ref.maxDelta??{})){if(!(k in params)||!allowed.has(base.records[k].curve)||!Number.isFinite(v)||v<0||v>.05)throw Error('invalid or unsafe adjustable parameter '+k);maxDelta[k]=v;}
  if(!Object.values(maxDelta).some(v=>v>0))throw Error('explicit adjustable parameters required');
  for(const t of ref.targets)if(!['upper','width','center'].includes(t.kind)||!Number.isFinite(t.value)||t.value<=0||!Number.isFinite(t.z)||t.z<base.tail||t.z>base.front)throw Error('invalid target '+t.id);
  const neighbors=[];for(const name of allowed){const keys=Object.keys(base.records).filter(k=>base.records[k].curve===name).sort((a,b)=>base.records[a].z-base.records[b].z);for(let i=1;i<keys.length;i++)neighbors.push([keys[i-1],keys[i]]);}
  const build=p=>profile(id,p);
  const zlist=Array.from({length:81},(_,i)=>base.tail+(base.front-base.tail)*i/80),baseSections=zlist.map(z=>base.sectionAt(z));
  const validate=p=>{const c=build(p);return zlist.every((z,i)=>{const s=c.sectionAt(z),old=baseSections[i];return s.length===old.length&&s.every(([x,y],j)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=-1e-8&&y>=0&&Math.hypot(x-old[j][0],y-old[j][1])<=.075)&&Math.abs(s[0][1]-old[0][1])<1e-10;});};
  const result=fitCoachwork({params,maxDelta,neighbors,validate,targets:ref.targets.map(t=>({id:t.id,position:[t.value,0,0],mask:[1,0,0]})),weights:Object.fromEntries(ref.targets.map(t=>[t.id,t.weight??1])),measure:p=>{const c=build(p);return ref.targets.map(t=>[c.measure(t),0,0]);},options:ref.options});
  return {...result,source:ref.source,model:id,warning:'Section-only diagnostic. Not rendered geometry, wheel clearance, attachment fit or release certification. No game code changed.'};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
  const id=process.argv[2];if(process.argv[3])console.log(JSON.stringify(runFit(id,JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
  else{const b=profile(id);console.log(JSON.stringify({model:id,axles:b.axles,wheelbase:b.wheelbase,parameters:b.records,baseline:Array.from({length:21},(_,i)=>{const z=b.tail+(b.front-b.tail)*i/20;return {z,upper:b.measure({z,kind:'upper'}),width:b.measure({z,kind:'width'})};})},null,2));}
}
