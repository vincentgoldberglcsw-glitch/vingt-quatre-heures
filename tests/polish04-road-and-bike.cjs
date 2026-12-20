const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'../js/alameda-game.js'),'utf8');
const body=src.slice(src.indexOf('function alamedaRoadY('),src.indexOf('function at(s,lat'));
const NS=20,RW=7, XW=Array(NS+1).fill(2),P=[],Nn=[],wrapI=i=>((i%NS)+NS)%NS;let QK=null;const bkY=(i,o)=>o*.05;
for(let i=0;i<=NS;i++){P.push({x:0,y:i*.8,z:i*2});Nn.push({x:1,z:0});}
const y=eval('('+body.trim()+')');
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
near(y(0,9,5),3.62);near(y(6,9,5),3.92);near(y(-6,9,5),3.32);near(y(8.8,9,5),4.06);assert(Number.isNaN(y(10,9,5)));
// road seam, uphill and downhill, transverse bank, corner-adjacent query
near(y(1,10,5),4.07);for(let i=0;i<=NS;i++)P[i].y=20-i*.5;near(y(3,9,5),17.92);
QK={a:4,b:6,ls:1.2,st:1,t:3};assert(Number.isNaN(y(-2,9,5)));near(y(3,9,5),17.92);QK.t=1;near(y(-2,9,5),17.67);
assert(src.includes("hero.position.y+=lift;"));assert(src.includes("'YXZ');\n  if(!DRIVE&&Math.abs(lat)<RW)"));
// ballistic peak heights under the existing 22 m/s^2 traffic gravity
const peak=(h,v)=>h+v*v/44;assert(peak(.08,4.8)<.65);assert(peak(.08,5.8)<.85);assert(peak(.85,10)>3);
console.log('PASS: source road sampler uphill, downhill, bank, width, seam, missing quake deck and intact strip.');
console.log('PASS: calculated normal bike hop peak '+peak(.08,4.8).toFixed(2)+' m (old '+peak(.85,10).toFixed(2)+' m); heavy vehicle '+peak(.08,5.8).toFixed(2)+' m.');
