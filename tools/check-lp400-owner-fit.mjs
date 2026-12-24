// Owner alignment fail-closed evidence gate. Run: node tools/check-lp400-owner-fit.mjs [evidence.json]
// Actual point coordinates must be sampled from identified 3D surfaces or actual engine render.
// Not a visual quality certification; still require independent image and driving QA.
import fs from 'node:fs';import crypto from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const blob=p=>{const b=fs.readFileSync(p);return crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
const endPath='docs/qa/lp400-owner-front-rear-consolidated.json',roofPath='docs/qa/lp400-owner-roof-window-corrections.json';
const ends=read(endPath),cabin=read(roofPath),expected=[];
for(const [v,d] of Object.entries(ends.views))d.points.forEach((p,i)=>expected.push({id:v+'/'+i,x:p.view_horizontal_mm+p.delta_horizontal_mm,y:p.world_y_mm+p.delta_height_mm}));
for(const v of cabin.regions)v.points.forEach((p,i)=>expected.push({id:v.region+'/'+i,x:p.station_mm_from_front_axle+p.delta_station_mm,y:p.world_y_mm+p.height_delta_mm}));
let e;try{e=read(process.argv[2]||'docs/qa/lp400-actual-engine-fit.json');}catch{console.error('BLOCKED: missing actual-engine evidence for '+expected.length+' owner controls');process.exit(1);}
const fail=[],rows=new Map();for(const p of e.points||[]){if(rows.has(p.id))fail.push('Duplicate '+p.id);rows.set(p.id,p);}
if(e.modelBlob!==blob('js/offroad/lp400.js'))fail.push('Wrong model revision');
if(e.endArchiveBlob!==blob(endPath)||e.cabinArchiveBlob!==blob(roofPath))fail.push('Wrong owner archive revision');
for(const p of expected){const a=rows.get(p.id);if(!a||!Number.isFinite(a.actualX)||!Number.isFinite(a.actualY)||!a.feature){fail.push('Unmeasured '+p.id);continue;}const d=Math.hypot(a.actualX-p.x,a.actualY-p.y);if(d>15)fail.push(p.id+' '+d.toFixed(1)+'mm residual');}
if(fail.length){console.error('BLOCKED:',fail.length,'issues\n'+fail.join('\n'));process.exit(1);}
console.log('Point coverage and provisional 15mm residual gate pass. Independent visual, side-outline and drive checks still required.');
