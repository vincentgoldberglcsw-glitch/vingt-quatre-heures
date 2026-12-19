const fs=require('fs'),assert=require('assert'),src=fs.readFileSync(process.argv[2],'utf8');
class Vec {constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z})}clone(){return new Vec(this.x,this.y,this.z)}copy(v){Object.assign(this,v);return this}set(x,y,z){Object.assign(this,{x,y,z});return this}lerp(v,k){for(const a of ['x','y','z'])this[a]+=(v[a]-this[a])*k;return this}}
const flagman={position:new Vec(),rotation:{x:0,y:0},cig:{visible:true},visible:true},SHP={F:{t:0},done:1,st:0},G={state:'title',model:'k',shake:0,paused:false},PL={x:7.3,z:0,h:-.55,vx:0,vz:0},hero={M:{CL:4.12,W:[0,0,0,0,.9]}},pe={player:true,s:0,lat:7.3,v:0},ents=[pe],MISC=[],TEST_SPORTS=[],MKEYS=["k"],GRID_A=.55,RW=9.5,SEG=2,S0=0,START_I=0,Nn=Array.from({length:1000},()=>new Vec(1,0,0)),camera={position:new Vec()},CIGS={g:{visible:false}},clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),at=(s,l,y,v)=>v.set(l,y,s),yaw=()=>0,wrapI=i=>(i+1000)%1000,wdiff=x=>x,R=(a,b)=>(a+b)/2;
let bursts=0,smokes=0;const sfxBoing=()=>{},sfxThump=()=>{},say=()=>{},speakFr=()=>{},smokesBurst=()=>{bursts++;CIGS.g.visible=true},smokesTick=()=>{},litSmoke=()=>{smokes++};
const chunk=src.slice(src.indexOf('function flagBump('),src.indexOf("  if(G.state!=='race'){if(G.state==='title'||G.state==='count'){K.done=0"))+'}';
const {resetStarter,starterVisibility,lmTick,flagBump}=eval('(()=>{'+chunk+'\n;return {resetStarter,starterVisibility,lmTick,flagBump}})()');
resetStarter();assert(!flagman.visible);assert(!flagman.cig.visible);
for(const state of ['title','intro','count','film']){G.state=state;pe.v=20;PL.x=5;lmTick(.016,pe);flagBump(1,1);assert(!flagman.visible,state);assert.equal(bursts,0);assert.equal(smokes,0)}
PL.x=7.3;PL.z=0;pe.v=0;G.state='race';resetStarter();lmTick(.016,pe);assert(!flagman.visible);
pe.v=2;lmTick(.016,pe);assert(!flagman.visible,'stationary speed reading cannot reveal');
PL.x-=.3;PL.z+=.5;pe.s=.5;PL.vx=-1;PL.vz=2;lmTick(.016,pe);assert(flagman.visible);assert.equal(bursts,0,'no premature gag');
// Advance along the parked car heading to contact, without steering or scripted teleports.
for(let d=1;d<12&&bursts===0;d+=.1){PL.x=7.3-Math.sin(.55)*d;PL.z=Math.cos(.55)*d;pe.s=PL.z;pe.v=5;PL.vx=-Math.sin(.55)*5;PL.vz=Math.cos(.55)*5;lmTick(.02,pe)}
assert.equal(bursts,1,'ordinary straight launch triggers contact');lmTick(.02,pe);assert.equal(bursts,1,'no duplicate burst');
G.state='title';lmTick(.02,pe);assert(!flagman.visible);assert(!CIGS.g.visible);resetStarter();assert(!SHP.F.revealed);
G.state='race';G.paused=true;pe.v=10;PL.z+=2;lmTick(.02,pe);assert(!flagman.visible);assert.equal(bursts,1);
console.log('PASS: extracted actual starter functions: hidden in title/intro/count/film, stationary/paused race; reveals on forward movement; ordinary straight launch triggers one contact; reset hides props. Mock flat road, not WebGL.');
