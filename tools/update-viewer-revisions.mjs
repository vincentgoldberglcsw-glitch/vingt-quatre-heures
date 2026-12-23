// Run from the repository root after updating the viewer catalogue and vehicle models.
// No dependencies or changes to the game build process.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const path='car-viewer.html',html=readFileSync(path,'utf8');
const match=(rx)=>{const m=html.match(rx);if(!m)throw new Error('Viewer manifest anchor missing');return JSON.parse(m[1]);};
const cars=match(/const cars=(\[.*?\]);\n/),previous=match(/const revisions=(\{.*?\});\n/);
const donors={"bmwe9":["new-reference.js"],"swing":["new-reference.js"],"cane":["new-reference.js"],"fury":["new-reference.js"],"fleetwood":["cadillacs.js"],"osceola":["cadillacs.js"],"firetruck":["landrover.js"]};
const hash=f=>{const b=readFileSync('js/offroad/'+f);return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
const next=Object.fromEntries(cars.map(c=>[c.id,[c.file,...(donors[c.id]||[])].map(hash).join(':')]));
const recent=cars.filter(c=>next[c.id]!==previous[c.id]).map(c=>c.id);
if(recent.length||Object.keys(previous).some(id=>!next[id])){writeFileSync(path,html.replace(/const revisions=\{.*?\};\n/,'const revisions='+JSON.stringify(next)+';\n').replace(/const recent=\[.*?\];\n/,'const recent='+JSON.stringify(recent)+';\n'));}
console.log(recent.length+' revised or added entries: '+recent.join(', '));
